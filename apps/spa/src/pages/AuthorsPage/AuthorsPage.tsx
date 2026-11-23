import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import Fuse from "fuse.js";
import { Check, LoaderCircle, Trash2, TriangleAlert, type LucideIcon } from "lucide-react";
import { Card } from "@components/Card";
import { ConfirmDialog } from "@components/ConfirmDialog";
import { EditableCell } from "@components/EditableCell";
import { IconButton } from "@components/IconButton";
import { SearchField } from "@components/SearchField";
import { Skeleton } from "@components/Skeleton";
import { Tooltip } from "@components/Tooltip";
import { useCache, useDebouncedValue, useDialogAction, useLoadFailure, useSessionExpiration, useToasts } from "@contexts";
import {
  cx, deleteManagedAuthor, getManagedAuthors, isUnauthorized, updateManagedAuthor, withErrorDetail,
  type ManagedAuthor, type ManagedAuthorList,
} from "@services";
import COPY from "./AuthorsPage.json";
import "./AuthorsPage.css";

const CACHE_KEY = "managedAuthors";
const SEARCH_DEBOUNCE_MS = 300;
const SKELETON_ROWS = 8;
const COLUMNS = COPY.TABLE.COLUMNS;

const TEXT_FIELDS = [
  { field: "name", label: COLUMNS.NAME },
  { field: "email", label: COLUMNS.EMAIL },
  { field: "phone", label: COLUMNS.PHONE },
  { field: "affiliation", label: COLUMNS.AFFILIATION },
] as const;

type EditableField = (typeof TEXT_FIELDS)[number]["field"];
type Drafts = Record<number, Partial<Record<EditableField, string>>>;
type RowStatus = "saving" | "saved" | "error";
type DeleteBlocker = NonNullable<ManagedAuthor["deleteBlocker"]>;

const STATUS_ICONS: Record<RowStatus, LucideIcon> = { saving: LoaderCircle, saved: Check, error: TriangleAlert };

const withName = (template: string, name: string) => template.replace("{name}", name);
const blockerMessage = (blocker: DeleteBlocker) =>
  COPY.DELETE.BLOCKERS[blocker.toUpperCase() as Uppercase<DeleteBlocker>];

const withDraft = (drafts: Drafts, id: number, field: EditableField, value?: string): Drafts => {
  const { [field]: _replaced, ...rest } = drafts[id] ?? {};
  return { ...drafts, [id]: value === undefined ? rest : { ...rest, [field]: value } };
};

const createAuthorIndex = (authors: ManagedAuthor[]) => new Fuse(authors, {
  keys: ["name", "email", "phone", "affiliation", { name: "documentId", getFn: ({ documentId }) => String(documentId) }],
  ignoreLocation: true,
  threshold: 0.35,
  minMatchCharLength: 1,
});

export const AuthorsPage = () => {
  const cache = useCache();
  const expireSession = useSessionExpiration();
  const { addToast } = useToasts();
  const { key: navigationKey } = useLocation();
  const { attempt, reportLoadFailure } = useLoadFailure(COPY.LOAD_ERROR, COPY.RETRY);
  const [list, setList] = useState<ManagedAuthorList | null>(() => cache.get<ManagedAuthorList>(CACHE_KEY) ?? null);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS);
  const [drafts, setDrafts] = useState<Drafts>({});
  const [failedFields, setFailedFields] = useState<Record<number, EditableField[]>>({});
  const [pendingSaves, setPendingSaves] = useState<Record<number, number>>({});
  const [savedIds, setSavedIds] = useState<ReadonlySet<number>>(() => new Set());
  const [announcement, setAnnouncement] = useState("");
  const saveQueues = useRef(new Map<number, Promise<void>>());
  const deletion = useDialogAction<ManagedAuthor>(COPY.DELETE.DIALOG.ERROR);

  const index = useMemo(() => createAuthorIndex(list?.authors ?? []), [list]);
  const matches = useMemo(() => {
    const trimmed = debouncedQuery.trim();
    return trimmed ? new Set(index.search(trimmed).map(({ item }) => item.id)) : null;
  }, [index, debouncedQuery]);
  const visibleAuthors = list && (matches ? list.authors.filter(({ id }) => matches.has(id)) : list.authors);

  useEffect(() => {
    const controller = new AbortController();
    let dismissErrorToast: (() => void) | undefined;
    getManagedAuthors(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setList(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) dismissErrorToast = reportLoadFailure(error);
      });
    return () => {
      controller.abort();
      dismissErrorToast?.();
    };
  }, [attempt, navigationKey, reportLoadFailure]);

  useEffect(() => {
    if (list) cache.set(CACHE_KEY, list);
  }, [cache, list]);

  const rowStatus = (id: number): RowStatus | undefined => {
    if (pendingSaves[id]) return "saving";
    if (failedFields[id]?.length) return "error";
    return savedIds.has(id) ? "saved" : undefined;
  };

  const replaceAuthor = (saved: ManagedAuthor) =>
    setList((current) => current && { ...current, authors: current.authors.map((existing) => existing.id === saved.id ? saved : existing) });

  const save = (author: ManagedAuthor, field: EditableField, value: string) => {
    if (!list) return;
    const { id, name } = author;
    const { csrfToken } = list;
    setFailedFields((current) => ({ ...current, [id]: (current[id] ?? []).filter((failed) => failed !== field) }));
    if (!pendingSaves[id] && value === (author[field] ?? "")) {
      setDrafts((current) => withDraft(current, id, field));
      return;
    }
    setDrafts((current) => withDraft(current, id, field, value));
    setPendingSaves((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
    setAnnouncement(withName(COPY.STATUS.SAVING, name));

    const request = (saveQueues.current.get(id) ?? Promise.resolve()).then(async () => {
      try {
        const { author: saved } = await updateManagedAuthor(id, { [field]: value }, csrfToken);
        replaceAuthor(saved);
        setDrafts((current) => current[id]?.[field] === value ? withDraft(current, id, field) : current);
        setSavedIds((current) => new Set(current).add(id));
        setAnnouncement(withName(COPY.STATUS.SAVED, saved.name));
      } catch (error) {
        if (isUnauthorized(error)) {
          expireSession();
          return;
        }
        setFailedFields((current) => ({ ...current, [id]: [...(current[id] ?? []), field] }));
        setAnnouncement("");
        addToast("error", withErrorDetail(withName(COPY.STATUS.SAVE_ERROR, name), error));
      } finally {
        setPendingSaves((current) => ({ ...current, [id]: current[id] - 1 }));
      }
    });
    saveQueues.current.set(id, request);
  };

  const confirmDelete = () => {
    if (!list) return;
    deletion.run(async (author) => {
      await deleteManagedAuthor(author.id, list.csrfToken);
      setList((current) => {
        if (!current) return current;
        const authors = current.authors.filter(({ id }) => id !== author.id);
        const coauthors = authors.filter(({ documentId }) => documentId === author.documentId);
        const soleId = coauthors.length === 1 ? coauthors[0].id : undefined;
        return {
          ...current,
          authors: authors.map((other) => other.id === soleId ? { ...other, deleteBlocker: "only_author" as const } : other),
        };
      });
      addToast("success", withName(COPY.DELETE.SUCCESS, author.name));
    });
  };

  const textCell = (author: ManagedAuthor | null, field: EditableField, label: string) => {
    if (!author) return <EditableCell key={field} className={field} label={label} value="" loading onSave={() => { }} />;
    return (
      <EditableCell
        key={field}
        className={field}
        label={withName(COPY.TABLE.CELL_LABEL.replace("{field}", label), author.name)}
        value={drafts[author.id]?.[field] ?? author[field] ?? ""}
        isValid={failedFields[author.id]?.includes(field) ? false : undefined}
        onSave={(value) => save(author, field, value)}
      />
    );
  };

  const actionsCell = (author: ManagedAuthor) => {
    const status = rowStatus(author.id);
    const StatusIcon = status && STATUS_ICONS[status];
    const deleting = deletion.busy && deletion.target?.id === author.id;
    const deleteLabel = withName(COPY.DELETE.LABEL, author.name);
    return (
      <td className="rowActions">
        <span className={cx("rowStatus", status)} aria-hidden="true">
          {StatusIcon && <StatusIcon size={16} />}
        </span>
        {author.deleteBlocker ? (
          <Tooltip message={blockerMessage(author.deleteBlocker)}>
            <IconButton icon={Trash2} label={deleteLabel} variant="destructive" disabled />
          </Tooltip>
        ) : (
          <IconButton icon={Trash2} label={deleteLabel} variant="destructive" disabled={deleting} onClick={() => deletion.open(author)} />
        )}
      </td>
    );
  };

  const renderAuthor = (author: ManagedAuthor | null, key: number) => (
    <tr key={key} aria-hidden={!author || undefined} aria-busy={(author && rowStatus(author.id) === "saving") || undefined}>
      <td className="document">
        {author ? (
          <Link to={`/documents/${author.documentId}`} aria-label={COPY.TABLE.DOCUMENT_LINK.replace("{id}", String(author.documentId))}>
            {author.documentId}
          </Link>
        ) : <Skeleton width="2.5rem" />}
      </td>
      {TEXT_FIELDS.map(({ field, label }) => textCell(author, field, label))}
      {author ? actionsCell(author) : <td className="rowActions" />}
    </tr>
  );

  return (
    <div className="AuthorsPage">
      <h1>{COPY.TITLE}</h1>
      <div className="toolbar">
        <SearchField
          label={COPY.SEARCH.LABEL}
          placeholder={COPY.SEARCH.PLACEHOLDER}
          clearLabel={COPY.SEARCH.CLEAR}
          value={query}
          onChange={setQuery}
          loading={!list}
        />
        <span className="visuallyHidden" role="status">
          {list && matches && COPY.SEARCH.RESULT_COUNT.replace("{count}", String(matches.size))}
        </span>
      </div>
      <Card className="tableCard">
        <table aria-busy={!list || undefined}>
          <caption className="visuallyHidden">{COPY.TABLE.CAPTION}</caption>
          <colgroup>
            <col className="document" />
            {TEXT_FIELDS.map(({ field }) => <col key={field} className={field} />)}
            <col className="rowActions" />
          </colgroup>
          <thead>
            <tr>
              <th className="document">{COLUMNS.DOCUMENT}</th>
              {TEXT_FIELDS.map(({ field, label }) => <th key={field} className={field}>{label}</th>)}
              <th className="rowActions"><span className="visuallyHidden">{COLUMNS.ACTIONS}</span></th>
            </tr>
          </thead>
          <tbody>
            {!visibleAuthors && Array.from({ length: SKELETON_ROWS }, (_, row) => renderAuthor(null, row))}
            {visibleAuthors?.length === 0 && (
              <tr>
                <td className="emptyMessage" colSpan={TEXT_FIELDS.length + 2}>{matches ? COPY.SEARCH.NO_MATCHES : COPY.TABLE.EMPTY}</td>
              </tr>
            )}
            {visibleAuthors?.map((author) => renderAuthor(author, author.id))}
          </tbody>
        </table>
      </Card>
      <span className="visuallyHidden" role="status">{announcement}</span>
      {deletion.target && (
        <ConfirmDialog
          title={COPY.DELETE.DIALOG.TITLE}
          confirmLabel={COPY.DELETE.DIALOG.CONFIRM}
          cancelLabel={COPY.DELETE.DIALOG.CANCEL}
          busyLabel={COPY.DELETE.DIALOG.BUSY}
          busy={deletion.busy}
          error={deletion.error}
          reserveErrorSpace
          errorPlaceholder={COPY.DELETE.DIALOG.ERROR}
          onCancel={deletion.close}
          onConfirm={confirmDelete}
        >
          <p>
            {COPY.DELETE.DIALOG.DESCRIPTION_PREFIX}
            <strong>{deletion.target.name}</strong>
            {COPY.DELETE.DIALOG.DESCRIPTION_MIDDLE}
            <strong>{deletion.target.documentId}</strong>
            {COPY.DELETE.DIALOG.DESCRIPTION_SUFFIX}
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
};
