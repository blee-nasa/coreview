import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router";
import Fuse from "fuse.js";
import { Check, LoaderCircle, ShieldCheck, Trash2, TriangleAlert, type LucideIcon } from "lucide-react";
import { Card } from "@components/Card";
import { ConfirmDialog } from "@components/ConfirmDialog";
import { EditableCell } from "@components/EditableCell";
import { IconButton } from "@components/IconButton";
import { SearchField } from "@components/SearchField";
import { Skeleton } from "@components/Skeleton";
import { Tooltip } from "@components/Tooltip";
import {
  useCache, useDebouncedValue, useDialogAction, useLoadFailure, useMediaQuery, useSession, useSessionExpiration, useSetSession, useToasts,
} from "@contexts";
import {
  cx, deleteManagedUser, formatDateTime, formatRelativeTime, getManagedUsers, isUnauthorized, updateManagedUser, withErrorDetail,
  type ManagedUser, type ManagedUserList,
} from "@services";
import { PermissionsDialog, type Permissions } from "./PermissionsDialog";
import COPY from "./UsersPage.json";
import "./UsersPage.css";

const CACHE_KEY = "managedUsers";
const SEARCH_DEBOUNCE_MS = 300;
const SINGLE_ROW_QUERY = "(min-width: 80rem)";
const SKELETON_ROWS = 8;
const COLUMNS = COPY.TABLE.COLUMNS;

const TEXT_FIELDS = [
  { field: "name", label: COLUMNS.NAME },
  { field: "email", label: COLUMNS.EMAIL },
  { field: "phone", label: COLUMNS.PHONE },
  { field: "affiliation", label: COLUMNS.AFFILIATION },
  { field: "org", label: COLUMNS.ORG },
] as const;

type EditableField = (typeof TEXT_FIELDS)[number]["field"];
type Drafts = Record<number, Partial<Record<EditableField, string>>>;
type RowStatus = "saving" | "saved" | "error";
type DeleteBlocker = NonNullable<ManagedUser["deleteBlocker"]>;

const STATUS_ICONS: Record<RowStatus, LucideIcon> = { saving: LoaderCircle, saved: Check, error: TriangleAlert };

const withName = (template: string, name: string) => template.replace("{name}", name);
const blockerMessage = (blocker: DeleteBlocker) =>
  COPY.DELETE.BLOCKERS[blocker.toUpperCase() as Uppercase<DeleteBlocker>];

const textField = (name: EditableField) => TEXT_FIELDS.find(({ field }) => field === name)!;

const withDraft = (drafts: Drafts, id: number, field: EditableField, value?: string): Drafts => {
  const { [field]: _replaced, ...rest } = drafts[id] ?? {};
  return { ...drafts, [id]: value === undefined ? rest : { ...rest, [field]: value } };
};

const createUserIndex = (users: ManagedUser[]) => new Fuse(users, {
  keys: ["name", "email", "phone", "affiliation", "org"],
  ignoreLocation: true,
  threshold: 0.35,
  minMatchCharLength: 2,
});

export const UsersPage = () => {
  const cache = useCache();
  const session = useSession();
  const setSession = useSetSession();
  const expireSession = useSessionExpiration();
  const { addToast } = useToasts();
  const { key: navigationKey } = useLocation();
  const { attempt, reportLoadFailure } = useLoadFailure(COPY.LOAD_ERROR, COPY.RETRY);
  const [list, setList] = useState<ManagedUserList | null>(() => cache.get<ManagedUserList>(CACHE_KEY) ?? null);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS);
  const [drafts, setDrafts] = useState<Drafts>({});
  const [failedFields, setFailedFields] = useState<Record<number, EditableField[]>>({});
  const [pendingSaves, setPendingSaves] = useState<Record<number, number>>({});
  const [savedIds, setSavedIds] = useState<ReadonlySet<number>>(() => new Set());
  const [announcement, setAnnouncement] = useState("");
  const saveQueues = useRef(new Map<number, Promise<void>>());
  const deletion = useDialogAction<ManagedUser>(COPY.DELETE.DIALOG.ERROR);
  const permissionsAction = useDialogAction<ManagedUser>(COPY.PERMISSIONS.ERROR);
  const singleRow = useMediaQuery(SINGLE_ROW_QUERY);

  const index = useMemo(() => createUserIndex(list?.users ?? []), [list]);
  const matches = useMemo(() => {
    const trimmed = debouncedQuery.trim();
    return trimmed ? new Set(index.search(trimmed).map(({ item }) => item.id)) : null;
  }, [index, debouncedQuery]);
  const visibleUsers = list && (matches ? list.users.filter(({ id }) => matches.has(id)) : list.users);

  useEffect(() => {
    const controller = new AbortController();
    let dismissErrorToast: (() => void) | undefined;
    getManagedUsers(controller.signal)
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

  const replaceUser = (saved: ManagedUser) =>
    setList((current) => current && { ...current, users: current.users.map((existing) => existing.id === saved.id ? saved : existing) });

  const save = (user: ManagedUser, field: EditableField, value: string) => {
    if (!list) return;
    const { id, name } = user;
    const { csrfToken } = list;
    setFailedFields((current) => ({ ...current, [id]: (current[id] ?? []).filter((failed) => failed !== field) }));
    if (!pendingSaves[id] && value === (user[field] ?? "")) {
      setDrafts((current) => withDraft(current, id, field));
      return;
    }
    setDrafts((current) => withDraft(current, id, field, value));
    setPendingSaves((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
    setAnnouncement(withName(COPY.STATUS.SAVING, name));

    const request = (saveQueues.current.get(id) ?? Promise.resolve()).then(async () => {
      try {
        const { user: saved } = await updateManagedUser(id, { [field]: value }, csrfToken);
        replaceUser(saved);
        setDrafts((current) => current[id]?.[field] === value ? withDraft(current, id, field) : current);
        setSavedIds((current) => new Set(current).add(id));
        setAnnouncement(withName(COPY.STATUS.SAVED, saved.name));
        if (session && session.id === id && saved.name !== session.name) setSession({ ...session, name: saved.name });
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

  const savePermissions = (permissions: Permissions) => {
    if (!list) return;
    permissionsAction.run(async (user) => {
      const { user: saved } = await updateManagedUser(user.id, permissions, list.csrfToken);
      replaceUser(saved);
      addToast("success", withName(COPY.PERMISSIONS.SUCCESS, saved.name));
    });
  };

  const confirmDelete = () => {
    if (!list) return;
    deletion.run(async (user) => {
      await deleteManagedUser(user.id, list.csrfToken);
      setList((current) => current && { ...current, users: current.users.filter(({ id }) => id !== user.id) });
      addToast("success", withName(COPY.DELETE.SUCCESS, user.name));
    });
  };

  const textCell = (user: ManagedUser | null, field: EditableField) => {
    const { label } = textField(field);
    if (!user) return <EditableCell key={field} className={field} label={label} value="" loading onSave={() => { }} />;
    return (
      <EditableCell
        key={field}
        className={field}
        label={withName(COPY.TABLE.CELL_LABEL.replace("{field}", label), user.name)}
        value={drafts[user.id]?.[field] ?? user[field] ?? ""}
        isValid={failedFields[user.id]?.includes(field) ? false : undefined}
        onSave={(value) => save(user, field, value)}
      />
    );
  };

  const lastSeen = ({ lastSeen: seen }: ManagedUser) => seen
    ? <time dateTime={seen} title={formatDateTime(seen)}>{formatRelativeTime(seen)}</time>
    : <span className="never">{COPY.TABLE.NEVER_SEEN}</span>;

  const actionsCell = (user: ManagedUser | null, rowSpan?: number) => {
    if (!user) return <td className="rowActions" rowSpan={rowSpan} />;
    const status = rowStatus(user.id);
    const StatusIcon = status && STATUS_ICONS[status];
    const deleting = deletion.busy && deletion.target?.id === user.id;
    const deleteLabel = withName(COPY.DELETE.LABEL, user.name);
    return (
      <td className="rowActions" rowSpan={rowSpan}>
        <span className={cx("rowStatus", status)} aria-hidden="true">
          {StatusIcon && <StatusIcon size={16} />}
        </span>
        <IconButton icon={ShieldCheck} label={withName(COPY.PERMISSIONS.LABEL, user.name)} onClick={() => permissionsAction.open(user)} />
        {user.deleteBlocker ? (
          <Tooltip message={blockerMessage(user.deleteBlocker)}>
            <IconButton icon={Trash2} label={deleteLabel} variant="destructive" disabled />
          </Tooltip>
        ) : (
          <IconButton icon={Trash2} label={deleteLabel} variant="destructive" disabled={deleting} onClick={() => deletion.open(user)} />
        )}
      </td>
    );
  };

  const renderUser = (user: ManagedUser | null, key: number) => {
    const busy = (user && rowStatus(user.id) === "saving") || undefined;
    return (
      <tbody key={key} className={cx("user", user && !user.active && "inactive")} aria-hidden={!user || undefined}>
        {singleRow ? (
          <tr aria-busy={busy}>
            {TEXT_FIELDS.map(({ field }) => textCell(user, field))}
            <td className="signInCount">{user ? user.signInCount : <Skeleton width="1.5rem" />}</td>
            <td className="lastSeen">{user ? lastSeen(user) : <Skeleton width="5rem" />}</td>
            {actionsCell(user)}
          </tr>
        ) : (
          <>
            <tr aria-busy={busy}>
              {textCell(user, "name")}
              {textCell(user, "email")}
              {textCell(user, "phone")}
              {actionsCell(user, 2)}
            </tr>
            <tr aria-busy={busy}>
              {textCell(user, "affiliation")}
              {textCell(user, "org")}
              <td className="activity">
                {user ? (
                  <>
                    {lastSeen(user)}
                    <span className="signIns">{COPY.TABLE.SIGN_IN_SUMMARY.replace("{count}", String(user.signInCount))}</span>
                  </>
                ) : <Skeleton width="8rem" />}
              </td>
            </tr>
          </>
        )}
      </tbody>
    );
  };

  const columnCount = singleRow ? TEXT_FIELDS.length + 3 : 4;
  const actionsHeader = (rowSpan?: number) => (
    <th className="rowActions" rowSpan={rowSpan}><span className="visuallyHidden">{COLUMNS.ACTIONS}</span></th>
  );
  const header = (field: EditableField) => <th key={field} className={field}>{textField(field).label}</th>;

  return (
    <div className="UsersPage">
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
        <table className={singleRow ? "singleRow" : "twoRow"} aria-busy={!list || undefined}>
          <caption className="visuallyHidden">{COPY.TABLE.CAPTION}</caption>
          {singleRow ? (
            <colgroup>
              {TEXT_FIELDS.map(({ field }) => <col key={field} className={field} />)}
              <col className="signInCount" />
              <col className="lastSeen" />
              <col className="rowActions" />
            </colgroup>
          ) : (
            <colgroup>
              <col className="first" />
              <col className="second" />
              <col className="third" />
              <col className="rowActions" />
            </colgroup>
          )}
          <thead>
            {singleRow ? (
              <tr>
                {TEXT_FIELDS.map(({ field }) => header(field))}
                <th className="signInCount">{COLUMNS.SIGN_IN_COUNT}</th>
                <th className="lastSeen">{COLUMNS.LAST_SEEN}</th>
                {actionsHeader()}
              </tr>
            ) : (
              <>
                <tr>
                  {header("name")}
                  {header("email")}
                  {header("phone")}
                  {actionsHeader(2)}
                </tr>
                <tr>
                  {header("affiliation")}
                  {header("org")}
                  <th className="activity">{COLUMNS.ACTIVITY}</th>
                </tr>
              </>
            )}
          </thead>
          {!visibleUsers && Array.from({ length: SKELETON_ROWS }, (_, row) => renderUser(null, row))}
          {visibleUsers?.length === 0 && (
            <tbody>
              <tr>
                <td className="emptyMessage" colSpan={columnCount}>{matches ? COPY.SEARCH.NO_MATCHES : COPY.TABLE.EMPTY}</td>
              </tr>
            </tbody>
          )}
          {visibleUsers?.map((user) => renderUser(user, user.id))}
        </table>
      </Card>
      <span className="visuallyHidden" role="status">{announcement}</span>
      {permissionsAction.target && (
        <PermissionsDialog
          user={permissionsAction.target}
          isSelf={session?.id === permissionsAction.target.id}
          busy={permissionsAction.busy}
          error={permissionsAction.error}
          onSave={savePermissions}
          onCancel={permissionsAction.close}
        />
      )}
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
            {COPY.DELETE.DIALOG.DESCRIPTION_SUFFIX}
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
};
