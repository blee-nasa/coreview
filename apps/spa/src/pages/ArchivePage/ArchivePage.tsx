import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { Archive, RotateCcw, X } from "lucide-react";
import { Button } from "@components/Button";
import { Card } from "@components/Card";
import { DELETE_DOCUMENT_COPY, DeleteDocumentModal } from "@components/DeleteDocumentModal";
import { DocumentTable, DocumentTableSkeleton, type DeletableDocument, type DocumentField } from "@components/DocumentTable";
import { Select } from "@components/Select";
import { TextField } from "@components/TextField";
import { useCache, useSessionExpiration, useToasts } from "@contexts";
import { deleteDocument, getDocumentArchive, HttpError, type DocumentArchive } from "@services";

import ARCHIVE_PAGE_CONFIG from "./ArchivePage.json";
import "./ArchivePage.css";

const ARCHIVE_COPY = ARCHIVE_PAGE_CONFIG.ARCHIVE;
const FILTERS_COPY = ARCHIVE_COPY.FILTERS;
const ARCHIVE_CACHE_KEY = "archive";
const STORED_ARCHIVE_CACHE_KEY = "archive:loaded";

const ARCHIVE_CONFIG = {
  title: ARCHIVE_COPY.TITLE,
  icon: Archive,
  emptyMessage: ARCHIVE_COPY.EMPTY_MESSAGE,
};

const ARCHIVE_FIELDS: DocumentField[] = ["title", "authors", "category", "subject", "contact", "completedOn", "file", "form", "delete"];
const FILTER_KEYS = ["scope", "title", "author", "year", "subjectId", "category", "contactId"] as const;

type FilterKey = typeof FILTER_KEYS[number];
type Filters = Record<FilterKey, string>;

interface LoadedArchive {
  query: string;
  data: DocumentArchive;
}

const filtersFrom = (params: URLSearchParams): Filters =>
  Object.fromEntries(FILTER_KEYS.map((key) => [key, params.get(key) ?? ""])) as Filters;

const archiveQuery = (params: URLSearchParams) =>
  new URLSearchParams(FILTER_KEYS.flatMap((key) => {
    const value = params.get(key)?.trim();
    return value ? [[key, value]] : [];
  })).toString();

export const ArchivePage = () => {
  const cache = useCache();
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToast } = useToasts();
  const expireSession = useSessionExpiration();
  const handleSessionExpiration = useEffectEvent(() => expireSession());
  const urlQuery = archiveQuery(searchParams);
  const draft = filtersFrom(searchParams);
  const [query, setQuery] = useState(urlQuery);
  const [archive, setArchive] = useState<LoadedArchive | null>(() => {
    const data = cache.get<DocumentArchive>(`${ARCHIVE_CACHE_KEY}?${query}`);
    return data ? { query, data } : null;
  });
  const [storedArchive, setStoredArchive] = useState<DocumentArchive | null>(() =>
    cache.get<DocumentArchive>(STORED_ARCHIVE_CACHE_KEY) ?? archive?.data ?? null);
  const [attempt, setAttempt] = useState(0);
  const [request, setRequest] = useState({ query, page: 1 });
  const [pending, setPending] = useState(true);
  const [failed, setFailed] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<DeletableDocument | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const scrollContainer = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const page = request.query === query ? request.page : 1;
  const source = storedArchive ?? archive?.data;
  const options = archive?.data.filters ?? source?.filters;
  const activeFilters = filtersFrom(new URLSearchParams(query));
  const confirmedResults = archive?.query === query
    ? archive.data
    : cache.get<DocumentArchive>(`${ARCHIVE_CACHE_KEY}?${query}`);
  const localDocuments = source?.documents.filter((document) =>
    (!activeFilters.scope || document.relation === activeFilters.scope) &&
    (!activeFilters.title || document.title.toLowerCase().includes(activeFilters.title.toLowerCase())) &&
    (!activeFilters.author || document.authors.some((author) => author.name?.toLowerCase().includes(activeFilters.author.toLowerCase()))) &&
    (!activeFilters.year || document.submittedOn.slice(0, 4) === activeFilters.year) &&
    (!activeFilters.subjectId || String(document.subjectId) === activeFilters.subjectId) &&
    (!activeFilters.category || document.category === activeFilters.category) &&
    (!activeFilters.contactId || String(document.contactId) === activeFilters.contactId));
  const results = confirmedResults ?? (source && localDocuments ? {
    ...source,
    documents: localDocuments,
    totalCount: localDocuments.length,
  } : null);
  const highlights = {
    title: activeFilters.title,
    authors: activeFilters.author,
    category: activeFilters.category,
    subject: options?.subjects.find((subject) => String(subject.id) === activeFilters.subjectId)?.name ?? "",
    contact: options?.contacts.find((contact) => String(contact.id) === activeFilters.contactId)?.name ?? "",
  };

  useEffect(() => {
    setRequest({ query, page: 1 });
    scrollContainer.current?.scrollTo(0, 0);
  }, [query]);

  useEffect(() => {
    const timeout = window.setTimeout(() => setQuery(urlQuery), 300);
    return () => window.clearTimeout(timeout);
  }, [urlQuery]);

  useEffect(() => {
    const controller = new AbortController();
    let dismissErrorToast: (() => void) | undefined;
    const cached = cache.get<DocumentArchive>(`${ARCHIVE_CACHE_KEY}?${query}`);
    if (page === 1 && cached) setArchive({ query, data: cached });
    setPending(true);
    setFailed(false);
    const load = async () => {
      const params = new URLSearchParams(query);
      params.set("page", String(page));
      let data = await getDocumentArchive(params.toString(), controller.signal);
      if (page === 1 && cached) {
        const pages = Math.min(cached.page, data.totalPages);
        for (let nextPage = 2; nextPage <= pages; nextPage += 1) {
          params.set("page", String(nextPage));
          const next = await getDocumentArchive(params.toString(), controller.signal);
          data = { ...next, documents: [...data.documents, ...next.documents] };
        }
      }
      return data;
    };
    load()
      .then((data) => {
        if (controller.signal.aborted) return;
        setArchive((current) => {
          const documents = page > 1 && current?.query === query
            ? [...current.data.documents, ...data.documents]
            : data.documents;
          return { query, data: { ...data, documents: [...new Map(documents.map((document) => [document.id, document])).values()] } };
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error instanceof HttpError && error.status === 401) {
          handleSessionExpiration();
          return;
        }
        setFailed(!(page === 1 && cached));
        if (page === 1 && cached) return;
        dismissErrorToast = addToast("error", ARCHIVE_COPY.LOAD_ERROR, {
          persistent: true,
          actions: (
            <Button variant="secondary" onClick={() => {
              dismissErrorToast?.();
              setAttempt((current) => current + 1);
            }}>
              <RotateCcw size={16} aria-hidden="true" />
              {ARCHIVE_COPY.RETRY}
            </Button>
          ),
        });
      })
      .finally(() => {
        if (!controller.signal.aborted) setPending(false);
      });
    return () => {
      controller.abort();
      dismissErrorToast?.();
    };
  }, [cache, query, page, attempt, addToast]);

  useEffect(() => {
    if (!archive) return;
    cache.set(`${ARCHIVE_CACHE_KEY}?${archive.query}`, archive.data);
    setStoredArchive((current) => ({
      ...archive.data,
      documents: [...new Map([...(current?.documents ?? []), ...archive.data.documents]
        .map((document) => [document.id, document])).values()],
    }));
  }, [cache, archive]);

  useEffect(() => {
    if (storedArchive) cache.set(STORED_ARCHIVE_CACHE_KEY, storedArchive);
  }, [cache, storedArchive]);

  useEffect(() => {
    if (pending || failed || archive?.query !== query || !results || results.page >= results.totalPages || !sentinel.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setPending(true);
      setRequest({ query, page: results.page + 1 });
    }, { root: scrollContainer.current, rootMargin: "0px 0px 160px 0px" });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [pending, failed, results, query, archive?.query]);

  const updateDraft = (key: FilterKey) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { value } = event.target;
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      next.delete("page");
      return next;
    }, { replace: key === "title" || key === "author" });
  };

  const clear = () => {
    setSearchParams({});
  };

  const handleDelete = async () => {
    const csrfToken = archive?.data.csrfToken ?? source?.csrfToken;
    if (!documentToDelete || !csrfToken || deletingId !== null) return;
    const { id } = documentToDelete;
    setDeletingId(id);
    setDeleteError(null);
    try {
      await deleteDocument(id, csrfToken);
      const without = (data: DocumentArchive) => data.documents.some((document) => document.id === id)
        ? { ...data, documents: data.documents.filter((document) => document.id !== id), totalCount: data.totalCount - 1 }
        : data;
      setArchive((current) => current && { ...current, data: without(current.data) });
      setStoredArchive((current) => current && without(current));
      setDocumentToDelete(null);
    } catch (failure) {
      setDeleteError(failure instanceof Error ? failure.message : DELETE_DOCUMENT_COPY.ERROR);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="ArchivePage">
      {documentToDelete && (
        <DeleteDocumentModal
          title={documentToDelete.title}
          busy={deletingId !== null}
          error={deleteError}
          onConfirm={handleDelete}
          onCancel={() => setDocumentToDelete(null)}
        />
      )}
      <section aria-labelledby="archive-title">
        <h1 id="archive-title">
          <ARCHIVE_CONFIG.icon className="headingIcon" aria-hidden="true" />
          <span>{ARCHIVE_CONFIG.title}</span>
          {results && <span className="count">{results.totalCount}</span>}
        </h1>
        <Card className="filters">
          <form role="search" aria-label={FILTERS_COPY.LABEL} onSubmit={(event) => event.preventDefault()}>
            <Select
              label={FILTERS_COPY.SCOPE}
              name="scope"
              placeholder={FILTERS_COPY.ALL_SCOPES}
              options={[
                { value: "mine", label: FILTERS_COPY.SCOPE_MINE },
                ...(options?.canManage || draft.scope === "managed" ? [{ value: "managed", label: FILTERS_COPY.SCOPE_MANAGED }] : []),
              ]}
              value={draft.scope}
              loading={!options}
              onChange={updateDraft("scope")}
            />
            <TextField label={FILTERS_COPY.TITLE} name="title" value={draft.title} placeholder={FILTERS_COPY.TITLE_PLACEHOLDER} onChange={updateDraft("title")} />
            <TextField label={FILTERS_COPY.AUTHOR} name="author" value={draft.author} placeholder={FILTERS_COPY.AUTHOR_PLACEHOLDER} onChange={updateDraft("author")} />
            <Select
              label={FILTERS_COPY.YEAR}
              name="year"
              placeholder={FILTERS_COPY.ALL_YEARS}
              options={options?.years.map((year) => ({ value: String(year), label: String(year) })) ?? []}
              value={draft.year}
              loading={!options}
              onChange={updateDraft("year")}
            />
            <Select
              label={FILTERS_COPY.SUBJECT}
              name="subjectId"
              placeholder={FILTERS_COPY.ALL_SUBJECTS}
              options={options?.subjects.map((subject) => ({ value: String(subject.id), label: subject.name })) ?? []}
              value={draft.subjectId}
              loading={!options}
              onChange={updateDraft("subjectId")}
            />
            <Select
              label={FILTERS_COPY.CATEGORY}
              name="category"
              placeholder={FILTERS_COPY.ALL_CATEGORIES}
              options={options?.documentTypes ?? []}
              value={draft.category}
              loading={!options}
              onChange={updateDraft("category")}
            />
            <Select
              label={FILTERS_COPY.CONTACT}
              name="contactId"
              placeholder={FILTERS_COPY.ALL_CONTACTS}
              options={options?.contacts.map((contact) => ({ value: String(contact.id), label: contact.name ?? "" })) ?? []}
              value={draft.contactId}
              loading={!options}
              onChange={updateDraft("contactId")}
            />
            <div className="formActions">
              <Button variant="secondary" onClick={clear}>
                <X size={16} aria-hidden="true" />
                {FILTERS_COPY.CLEAR}
              </Button>
            </div>
          </form>
        </Card>
        <Card className="resultsFrame">
          <div className="results" ref={scrollContainer} role="region" aria-label={ARCHIVE_COPY.RESULTS_LABEL} tabIndex={0} aria-busy={pending}>
            {!results ? (
              <DocumentTableSkeleton fields={ARCHIVE_FIELDS} rows={5} />
            ) : results.documents.length > 0 ? (
              <>
                <DocumentTable
                  docs={results.documents}
                  fields={ARCHIVE_FIELDS}
                  highlights={highlights}
                  onDelete={(document) => {
                    setDeleteError(null);
                    setDocumentToDelete(document);
                  }}
                  deletingId={deletingId}
                />
                <div className="sentinel" ref={sentinel}>
                  {pending && <DocumentTableSkeleton fields={ARCHIVE_FIELDS} rows={3} />}
                </div>
              </>
            ) : (
              <div className="emptyContent">
                <ARCHIVE_CONFIG.icon className="emptyIcon" aria-hidden="true" />
                <p>{ARCHIVE_CONFIG.emptyMessage}</p>
              </div>
            )}
          </div>
        </Card>
      </section>
    </div>
  );
};
