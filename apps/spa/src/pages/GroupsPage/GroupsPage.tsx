import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useLocation } from "react-router";
import { Check, LoaderCircle, Plus, Trash2, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { Button } from "@components/Button";
import { Card } from "@components/Card";
import { ConfirmDialog } from "@components/ConfirmDialog";
import { EditableCell } from "@components/EditableCell";
import { IconButton } from "@components/IconButton";
import { MessageSlot } from "@components/MessageSlot";
import { Notice } from "@components/Notice";
import { Select, type SelectOption } from "@components/Select";
import { Skeleton } from "@components/Skeleton";
import { TextField } from "@components/TextField";
import { Tooltip } from "@components/Tooltip";
import { useCache, useDialogAction, useLoadFailure, useSessionExpiration, useToasts } from "@contexts";
import {
  createGroup, cx, deleteGroup, errorMessage, getManagedGroups, isUnauthorized, longestText, updateGroup, withErrorDetail,
  type ManagedGroup, type ManagedGroupList,
} from "@services";
import COPY from "./GroupsPage.json";
import "./GroupsPage.css";

const CACHE_KEY = "managedGroups";
const SKELETON_ROWS = 4;
const COLUMN_COUNT = 4;
const COLUMNS = COPY.TABLE.COLUMNS;
const ADD_MESSAGE_PLACEHOLDER = longestText(COPY.ADD.REQUIRED, COPY.ADD.ERROR);

interface GroupValues {
  name: string;
  subjectId: number;
  leaderIds: number[];
}

type EditableField = keyof GroupValues;
type Drafts = Record<number, Partial<GroupValues>>;
type RowStatus = "saving" | "saved" | "error";
type DeleteBlocker = NonNullable<ManagedGroup["deleteBlocker"]>;

const STATUS_ICONS: Record<RowStatus, LucideIcon> = { saving: LoaderCircle, saved: Check, error: TriangleAlert };

const withName = (template: string, name: string) => template.replace("{name}", name);
const blockerMessage = (blocker: DeleteBlocker) =>
  COPY.DELETE.BLOCKERS[blocker.toUpperCase() as Uppercase<DeleteBlocker>];

const savedValues = (group: ManagedGroup): GroupValues => ({
  name: group.name,
  subjectId: group.subjectId,
  leaderIds: group.leaders.map(({ id }) => id),
});

const sameValue = (a: GroupValues[EditableField] | undefined, b: GroupValues[EditableField]) =>
  Array.isArray(a) && Array.isArray(b) ? a.join() === b.join() : a === b;

const withDraft = (drafts: Drafts, id: number, field: EditableField, value?: GroupValues[EditableField]): Drafts => {
  const { [field]: _replaced, ...rest } = drafts[id] ?? {};
  return { ...drafts, [id]: value === undefined ? rest : { ...rest, [field]: value } };
};

export const GroupsPage = () => {
  const cache = useCache();
  const expireSession = useSessionExpiration();
  const { addToast } = useToasts();
  const { key: navigationKey } = useLocation();
  const { attempt, reportLoadFailure } = useLoadFailure(COPY.LOAD_ERROR, COPY.RETRY);
  const [list, setList] = useState<ManagedGroupList | null>(() => cache.get<ManagedGroupList>(CACHE_KEY) ?? null);
  const [drafts, setDrafts] = useState<Drafts>({});
  const [failedFields, setFailedFields] = useState<Record<number, EditableField[]>>({});
  const [pendingSaves, setPendingSaves] = useState<Record<number, number>>({});
  const [savedIds, setSavedIds] = useState<ReadonlySet<number>>(() => new Set());
  const [announcement, setAnnouncement] = useState("");
  const [newGroup, setNewGroup] = useState({ name: "", subjectId: "", leaderId: "" });
  const [addAttempted, setAddAttempted] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");
  const saveQueues = useRef(new Map<number, Promise<void>>());
  const deletion = useDialogAction<ManagedGroup>(COPY.DELETE.DIALOG.ERROR);

  useEffect(() => {
    const controller = new AbortController();
    let dismissErrorToast: (() => void) | undefined;
    getManagedGroups(controller.signal)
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

  const userNames = useMemo(() => new Map(list?.users.map(({ id, name }) => [id, name])), [list]);
  const leaderOptions = useMemo<SelectOption[]>(() => (list?.users ?? [])
    .filter(({ active }) => active)
    .map(({ id, name, email }) => ({ value: String(id), label: name, searchTerms: [email] })), [list]);

  const valuesOf = (group: ManagedGroup): GroupValues => ({ ...savedValues(group), ...drafts[group.id] });
  const leaderName = (group: ManagedGroup, id: number) =>
    userNames.get(id) ?? group.leaders.find((leader) => leader.id === id)?.name ?? "";

  const rowStatus = (id: number): RowStatus | undefined => {
    if (pendingSaves[id]) return "saving";
    if (failedFields[id]?.length) return "error";
    return savedIds.has(id) ? "saved" : undefined;
  };

  const save = <F extends EditableField>(group: ManagedGroup, field: F, value: GroupValues[F]) => {
    if (!list) return;
    const { id, name } = group;
    const { csrfToken } = list;
    setFailedFields((current) => ({ ...current, [id]: (current[id] ?? []).filter((failed) => failed !== field) }));
    if (!pendingSaves[id] && sameValue(value, savedValues(group)[field])) {
      setDrafts((current) => withDraft(current, id, field));
      return;
    }
    setDrafts((current) => withDraft(current, id, field, value));
    setPendingSaves((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
    setAnnouncement(withName(COPY.STATUS.SAVING, name));

    const request = (saveQueues.current.get(id) ?? Promise.resolve()).then(async () => {
      try {
        const { group: saved } = await updateGroup(id, { [field]: value }, csrfToken);
        setList((current) => current && {
          ...current,
          groups: current.groups.map((existing) => existing.id === saved.id ? saved : existing),
        });
        setDrafts((current) => sameValue(current[id]?.[field], value) ? withDraft(current, id, field) : current);
        setSavedIds((current) => new Set(current).add(id));
        setAnnouncement(withName(COPY.STATUS.SAVED, saved.name));
      } catch (error) {
        if (isUnauthorized(error)) {
          expireSession();
          return;
        }
        if (field !== "name") setDrafts((current) => sameValue(current[id]?.[field], value) ? withDraft(current, id, field) : current);
        setFailedFields((current) => ({ ...current, [id]: [...(current[id] ?? []), field] }));
        setAnnouncement("");
        addToast("error", withErrorDetail(withName(COPY.STATUS.SAVE_ERROR, name), error));
      } finally {
        setPendingSaves((current) => ({ ...current, [id]: current[id] - 1 }));
      }
    });
    saveQueues.current.set(id, request);
  };

  const subjectOptions = (group: ManagedGroup | null): SelectOption[] => {
    const usedBy = new Map((list?.groups ?? [])
      .filter(({ id }) => id !== group?.id)
      .map((other) => [valuesOf(other).subjectId, valuesOf(other).name]));
    return (list?.subjects ?? []).map(({ id, name }) => {
      const owner = usedBy.get(id);
      return { value: String(id), label: name, disabled: owner !== undefined, note: owner && withName(COPY.SUBJECT.USED_BY, owner) };
    });
  };

  const addGroup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!list || adding) return;
    const name = newGroup.name.trim();
    setAddAttempted(true);
    if (!name || !newGroup.subjectId || !newGroup.leaderId) {
      setAddError(COPY.ADD.REQUIRED);
      return;
    }
    setAdding(true);
    setAddError("");
    try {
      const { group } = await createGroup(
        { name, subjectId: Number(newGroup.subjectId), leaderIds: [Number(newGroup.leaderId)] },
        list.csrfToken,
      );
      setList((current) => current && {
        ...current,
        groups: [...current.groups, group].sort((a, b) => a.name.localeCompare(b.name)),
      });
      setNewGroup({ name: "", subjectId: "", leaderId: "" });
      setAddAttempted(false);
      addToast("success", withName(COPY.ADD.SUCCESS, group.name));
    } catch (error) {
      if (isUnauthorized(error)) expireSession();
      else setAddError(errorMessage(error, COPY.ADD.ERROR));
    } finally {
      setAdding(false);
    }
  };

  const updateNewGroup = (field: keyof typeof newGroup, value: string) => {
    setNewGroup((current) => ({ ...current, [field]: value }));
    setAddError("");
  };

  const confirmDelete = () => {
    if (!list) return;
    deletion.run(async (group) => {
      await deleteGroup(group.id, list.csrfToken);
      setList((current) => current && { ...current, groups: current.groups.filter(({ id }) => id !== group.id) });
      addToast("success", withName(COPY.DELETE.SUCCESS, group.name));
    });
  };

  const cellLabel = (field: string, group: ManagedGroup) => withName(COPY.TABLE.CELL_LABEL.replace("{field}", field), group.name);
  const failed = (group: ManagedGroup, field: EditableField) => failedFields[group.id]?.includes(field) ? false : undefined;

  const leadersCell = (group: ManagedGroup, leaderIds: number[]) => {
    const onlyLeader = leaderIds.length === 1;
    return (
      <td className="leaders">
        <ul>
          {leaderIds.map((leaderId) => {
            const leader = leaderName(group, leaderId);
            const removeLabel = COPY.LEADERS.REMOVE.replace("{leader}", leader).replace("{name}", group.name);
            const inactive = list?.users.find(({ id }) => id === leaderId)?.active === false;
            return (
              <li key={leaderId} className={cx("leader", inactive && "inactive")}>
                <span className="leaderName" title={inactive ? COPY.LEADERS.INACTIVE : undefined}>{leader}</span>
                {onlyLeader ? (
                  <Tooltip message={COPY.LEADERS.LAST_LEADER}>
                    <IconButton icon={X} label={removeLabel} disabled />
                  </Tooltip>
                ) : (
                  <IconButton icon={X} label={removeLabel} onClick={() => save(group, "leaderIds", leaderIds.filter((id) => id !== leaderId))} />
                )}
              </li>
            );
          })}
        </ul>
        <div className="addLeader">
          <Plus size={14} aria-hidden="true" />
          <Select
            label={withName(COPY.LEADERS.ADD_LABEL, group.name)}
            value=""
            placeholder={COPY.LEADERS.ADD}
            options={leaderOptions.filter(({ value }) => !leaderIds.includes(Number(value)))}
            searchable
            searchLabel={COPY.LEADERS.SEARCH}
            noResultsMessage={COPY.LEADERS.NO_MATCHES}
            onChange={(value) => value && save(group, "leaderIds", [...leaderIds, Number(value)])}
          />
        </div>
      </td>
    );
  };

  const actionsCell = (group: ManagedGroup) => {
    const status = rowStatus(group.id);
    const StatusIcon = status && STATUS_ICONS[status];
    const deleting = deletion.busy && deletion.target?.id === group.id;
    const deleteLabel = withName(COPY.DELETE.LABEL, group.name);
    return (
      <td className="rowActions">
        <span className={cx("rowStatus", status)} aria-hidden="true">
          {StatusIcon && <StatusIcon size={16} />}
        </span>
        {group.deleteBlocker ? (
          <Tooltip message={blockerMessage(group.deleteBlocker)}>
            <IconButton icon={Trash2} label={deleteLabel} variant="destructive" disabled />
          </Tooltip>
        ) : (
          <IconButton icon={Trash2} label={deleteLabel} variant="destructive" disabled={deleting} onClick={() => deletion.open(group)} />
        )}
      </td>
    );
  };

  const renderGroup = (group: ManagedGroup) => {
    const values = valuesOf(group);
    return (
      <tr key={group.id} aria-busy={rowStatus(group.id) === "saving" || undefined}>
        <EditableCell
          className="name"
          label={cellLabel(COLUMNS.NAME, group)}
          value={values.name}
          isValid={failed(group, "name")}
          onSave={(value) => save(group, "name", value)}
        />
        <td className="subject">
          <Select
            label={cellLabel(COLUMNS.SUBJECT, group)}
            value={String(values.subjectId)}
            options={subjectOptions(group)}
            required
            isValid={failed(group, "subjectId")}
            onChange={(value) => value && save(group, "subjectId", Number(value))}
          />
        </td>
        {leadersCell(group, values.leaderIds)}
        {actionsCell(group)}
      </tr>
    );
  };

  const skeletonRow = (row: number) => (
    <tr key={row} aria-hidden="true">
      <EditableCell className="name" label={COLUMNS.NAME} value="" loading onSave={() => { }} />
      <td className="subject"><Skeleton width="9rem" /></td>
      <td className="leaders"><Skeleton width="12rem" /></td>
      <td className="rowActions" />
    </tr>
  );

  const missing = (value: string) => addAttempted && !value.trim() ? false : undefined;

  return (
    <div className="GroupsPage">
      <h1>{COPY.TITLE}</h1>
      <Card className="tableCard">
        <table aria-busy={!list || undefined}>
          <caption className="visuallyHidden">{COPY.TABLE.CAPTION}</caption>
          <colgroup>
            <col className="name" />
            <col className="subject" />
            <col className="leaders" />
            <col className="rowActions" />
          </colgroup>
          <thead>
            <tr>
              <th className="name">{COLUMNS.NAME}</th>
              <th className="subject">{COLUMNS.SUBJECT}</th>
              <th className="leaders">{COLUMNS.LEADERS}</th>
              <th className="rowActions"><span className="visuallyHidden">{COLUMNS.ACTIONS}</span></th>
            </tr>
          </thead>
          <tbody>
            {!list && Array.from({ length: SKELETON_ROWS }, (_, row) => skeletonRow(row))}
            {list?.groups.length === 0 && (
              <tr>
                <td className="emptyMessage" colSpan={COLUMN_COUNT}>{COPY.TABLE.EMPTY}</td>
              </tr>
            )}
            {list?.groups.map(renderGroup)}
          </tbody>
        </table>
        <form className="addGroup" noValidate onSubmit={addGroup}>
          <h2>{COPY.ADD.HEADING}</h2>
          <div className="addFields">
            <TextField
              label={COPY.ADD.NAME}
              value={newGroup.name}
              placeholder={COPY.ADD.NAME_PLACEHOLDER}
              loading={!list}
              disabled={adding}
              isValid={missing(newGroup.name)}
              onChange={(event) => updateNewGroup("name", event.target.value)}
            />
            <Select
              label={COPY.ADD.SUBJECT}
              value={newGroup.subjectId}
              placeholder={COPY.ADD.SUBJECT_PLACEHOLDER}
              options={subjectOptions(null)}
              required
              loading={!list}
              disabled={adding}
              isValid={missing(newGroup.subjectId)}
              onChange={(value) => updateNewGroup("subjectId", value)}
            />
            <Select
              label={COPY.ADD.LEADER}
              value={newGroup.leaderId}
              placeholder={COPY.ADD.LEADER_PLACEHOLDER}
              options={leaderOptions}
              required
              searchable
              searchLabel={COPY.LEADERS.SEARCH}
              noResultsMessage={COPY.LEADERS.NO_MATCHES}
              loading={!list}
              disabled={adding}
              isValid={missing(newGroup.leaderId)}
              onChange={(value) => updateNewGroup("leaderId", value)}
            />
            <Button type="submit" variant="secondary" disabled={!list || adding}>
              {adding ? COPY.ADD.ADDING : COPY.ADD.SUBMIT}
            </Button>
          </div>
          <MessageSlot placeholder={ADD_MESSAGE_PLACEHOLDER}>
            {addError && <Notice message={addError} icon={TriangleAlert} variant="error" />}
          </MessageSlot>
        </form>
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
            {COPY.DELETE.DIALOG.DESCRIPTION_SUFFIX}
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
};
