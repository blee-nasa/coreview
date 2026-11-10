import { useEffect, useState, type FormEvent } from "react";
import { useLocation, useSearchParams } from "react-router";
import { Archive, ChevronLeft, ChevronRight, RotateCcw, Search, X } from "lucide-react";
import { Button } from "@components/Button";
import { Card } from "@components/Card";
import { DocumentTable, DocumentTableSkeleton, type DocumentField } from "@components/DocumentTable";
import { Select } from "@components/Select";
import { TextField } from "@components/TextField";
import { useCache, useSessionExpiration, useToasts } from "@contexts";
import { getDocumentArchive, HttpError, type DocumentArchive } from "@services";

import ARCHIVE_PAGE_CONFIG from "./ArchivePage.json";
import "./ArchivePage.css";

const ARCHIVE_COPY = ARCHIVE_PAGE_CONFIG.ARCHIVE;
const FILTERS_COPY = ARCHIVE_COPY.FILTERS;
const PAGINATION_COPY = ARCHIVE_COPY.PAGINATION;
const ARCHIVE_CACHE_KEY = "archive";

const ARCHIVE_CONFIG = {
  title: ARCHIVE_COPY.TITLE,
  icon: Archive,
  emptyMessage: ARCHIVE_COPY.EMPTY_MESSAGE,
};

const ARCHIVE_FIELDS: DocumentField[] = ["title", "authors", "category", "subject", "contact", "completedOn", "file"];
const FILTER_KEYS = ["title", "author", "year", "subjectId", "category", "contactId"] as const;

type FilterKey = typeof FILTER_KEYS[number];
type Filters = Record<FilterKey, string>;

interface LoadedArchive {
  query: string;
  data: DocumentArchive;
}

const filtersFrom = (params: URLSearchParams): Filters =>
  Object.fromEntries(FILTER_KEYS.map((key) => [key, params.get(key) ?? ""])) as Filters;

const archiveQuery = (params: URLSearchParams) =>
  new URLSearchParams([...FILTER_KEYS, "page"].flatMap((key) => {
    const value = params.get(key)?.trim();
    return value ? [[key, value]] : [];
  })).toString();

export const ArchivePage = () => {
  const cache = useCache();
  const { key: navigationKey } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToast } = useToasts();
  const expireSession = useSessionExpiration();
  const query = archiveQuery(searchParams);
  const [archive, setArchive] = useState<LoadedArchive | null>(() => {
    const data = cache.get<DocumentArchive>(`${ARCHIVE_CACHE_KEY}?${query}`);
    return data ? { query, data } : null;
  });
  const [draft, setDraft] = useState<Filters>(() => filtersFrom(searchParams));
  const [attempt, setAttempt] = useState(0);
  const results = archive?.query === query ? archive.data : null;
  const options = archive?.data.filters;

  useEffect(() => {
    setDraft(filtersFrom(new URLSearchParams(query)));
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();
    let dismissErrorToast: (() => void) | undefined;
    const cached = cache.get<DocumentArchive>(`${ARCHIVE_CACHE_KEY}?${query}`);
    if (cached) setArchive({ query, data: cached });
    getDocumentArchive(query, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setArchive({ query, data });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error instanceof HttpError && error.status === 401) {
          expireSession();
          return;
        }
        if (cached) return;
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
      });
    return () => {
      controller.abort();
      dismissErrorToast?.();
    };
  }, [cache, query, attempt, addToast, navigationKey, expireSession]);

  useEffect(() => {
    if (archive) cache.set(`${ARCHIVE_CACHE_KEY}?${archive.query}`, archive.data);
  }, [cache, archive]);

  const updateDraft = (key: FilterKey) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { value } = event.target;
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearchParams(archiveQuery(new URLSearchParams(Object.entries(draft))));
  };

  const clear = () => {
    setDraft(filtersFrom(new URLSearchParams()));
    setSearchParams({});
  };

  const goToPage = (page: number) => {
    const params = new URLSearchParams(query);
    if (page > 1) params.set("page", String(page));
    else params.delete("page");
    setSearchParams(params);
  };

  const rangeStart = results ? (results.page - 1) * results.perPage + 1 : 0;
  const rangeEnd = results ? rangeStart + results.documents.length - 1 : 0;

  return (
    <div className="ArchivePage">
      <section aria-labelledby="archive-title">
        <h1 id="archive-title">
          <ARCHIVE_CONFIG.icon className="headingIcon" aria-hidden="true" />
          <span>{ARCHIVE_CONFIG.title}</span>
          {results && <span className="count">{results.totalCount}</span>}
        </h1>
        <Card className="filters">
          <form role="search" aria-label={FILTERS_COPY.LABEL} onSubmit={search}>
            <TextField label={FILTERS_COPY.TITLE} name="title" value={draft.title} onChange={updateDraft("title")} />
            <TextField label={FILTERS_COPY.AUTHOR} name="author" value={draft.author} onChange={updateDraft("author")} />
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
              <Button type="submit">
                <Search size={16} aria-hidden="true" />
                {FILTERS_COPY.SEARCH}
              </Button>
              <Button variant="secondary" onClick={clear}>
                <X size={16} aria-hidden="true" />
                {FILTERS_COPY.CLEAR}
              </Button>
            </div>
          </form>
        </Card>
        {!results ? (
          <Card>
            <DocumentTableSkeleton fields={ARCHIVE_FIELDS} rows={5} />
          </Card>
        ) : results.documents.length > 0 ? (
          <>
            <Card>
              <DocumentTable docs={results.documents} fields={ARCHIVE_FIELDS} />
            </Card>
            <nav className="pagination" aria-label={PAGINATION_COPY.LABEL}>
              <p>
                {PAGINATION_COPY.RANGE
                  .replace("{start}", String(rangeStart))
                  .replace("{end}", String(rangeEnd))
                  .replace("{total}", String(results.totalCount))}
              </p>
              {results.totalPages > 1 && (
                <div className="pageButtons">
                  <Button variant="secondary" disabled={results.page <= 1} onClick={() => goToPage(results.page - 1)}>
                    <ChevronLeft size={16} aria-hidden="true" />
                    {PAGINATION_COPY.PREVIOUS}
                  </Button>
                  <Button variant="secondary" disabled={results.page >= results.totalPages} onClick={() => goToPage(results.page + 1)}>
                    {PAGINATION_COPY.NEXT}
                    <ChevronRight size={16} aria-hidden="true" />
                  </Button>
                </div>
              )}
            </nav>
          </>
        ) : (
          <Card className="emptyMessage">
            <div className="emptyContent">
              <ARCHIVE_CONFIG.icon className="emptyIcon" aria-hidden="true" />
              <p>{ARCHIVE_CONFIG.emptyMessage}</p>
            </div>
          </Card>
        )}
      </section>
    </div>
  );
};
