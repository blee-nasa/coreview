import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useLocation } from "react-router";
import { Check, GripVertical, LoaderCircle, Trash2, TriangleAlert, type LucideIcon } from "lucide-react";
import { Button } from "@components/Button";
import { Card } from "@components/Card";
import { ConfirmDialog } from "@components/ConfirmDialog";
import { EditableCell } from "@components/EditableCell";
import { IconButton } from "@components/IconButton";
import { MessageSlot } from "@components/MessageSlot";
import { Notice } from "@components/Notice";
import { Skeleton } from "@components/Skeleton";
import { TextField } from "@components/TextField";
import { Tooltip } from "@components/Tooltip";
import { useCache, useDialogAction, useLoadFailure, useSessionExpiration, useToasts } from "@contexts";
import {
  createSubject, cx, deleteSubject, errorMessage, getManagedSubjects, isUnauthorized, longestText, sortSubjects, updateSubject,
  withErrorDetail, type ManagedSubject, type ManagedSubjectList,
} from "@services";
import COPY from "./SubjectsPage.json";
import "./SubjectsPage.css";

const CACHE_KEY = "managedSubjects";
const SKELETON_ROWS = 6;
const COLUMN_COUNT = 4;
const COLUMNS = COPY.TABLE.COLUMNS;
const ADD_MESSAGE_PLACEHOLDER = longestText(COPY.ADD.REQUIRED, COPY.ADD.ERROR);
const KEY_OFFSETS: Record<string, number> = { ArrowUp: -1, ArrowDown: 1 };

type RowStatus = "saving" | "saved" | "error";
type DeleteBlocker = NonNullable<ManagedSubject["deleteBlocker"]>;

const STATUS_ICONS: Record<RowStatus, LucideIcon> = { saving: LoaderCircle, saved: Check, error: TriangleAlert };

const withName = (template: string, name: string) => template.replace("{name}", name);
const blockerMessage = (blocker: DeleteBlocker) =>
  COPY.DELETE.BLOCKERS[blocker.toUpperCase() as Uppercase<DeleteBlocker>];

const moveItem = <T,>(items: T[], from: number, to: number) => {
  const reordered = [...items];
  const [item] = reordered.splice(from, 1);
  reordered.splice(to, 0, item);
  return reordered;
};

const idsOf = (subjects: ManagedSubject[]) => subjects.map(({ id }) => id);
const sameOrder = (a: number[], b: number[]) => a.length === b.length && a.every((id, index) => id === b[index]);

export const SubjectsPage = () => {
  const cache = useCache();
  const expireSession = useSessionExpiration();
  const { addToast } = useToasts();
  const { key: navigationKey } = useLocation();
  const { attempt, reportLoadFailure } = useLoadFailure(COPY.LOAD_ERROR, COPY.RETRY);
  const [list, setList] = useState<ManagedSubjectList | null>(() => cache.get<ManagedSubjectList>(CACHE_KEY) ?? null);
  const [reloadKey, setReloadKey] = useState(0);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [failedIds, setFailedIds] = useState<ReadonlySet<number>>(() => new Set());
  const [pendingSaves, setPendingSaves] = useState<Record<number, number>>({});
  const [savedIds, setSavedIds] = useState<ReadonlySet<number>>(() => new Set());
  const [announcement, setAnnouncement] = useState("");
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");
  const [armedId, setArmedId] = useState<number | null>(null);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const saveQueues = useRef(new Map<number, Promise<void>>());
  const orderQueue = useRef(Promise.resolve());
  const dragStartIds = useRef<number[]>([]);
  const handleRefs = useRef(new Map<number, HTMLButtonElement>());
  const refocusId = useRef<number | null>(null);
  const deletion = useDialogAction<ManagedSubject>(COPY.DELETE.DIALOG.ERROR);

  useEffect(() => {
    const controller = new AbortController();
    let dismissErrorToast: (() => void) | undefined;
    getManagedSubjects(controller.signal)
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
  }, [attempt, navigationKey, reloadKey, reportLoadFailure]);

  useEffect(() => {
    if (list) cache.set(CACHE_KEY, list);
    if (refocusId.current !== null) {
      handleRefs.current.get(refocusId.current)?.focus();
      refocusId.current = null;
    }
  }, [cache, list]);

  const rowStatus = (id: number): RowStatus | undefined => {
    if (pendingSaves[id]) return "saving";
    if (failedIds.has(id)) return "error";
    return savedIds.has(id) ? "saved" : undefined;
  };

  const withoutId = (ids: ReadonlySet<number>, id: number) => {
    const remaining = new Set(ids);
    remaining.delete(id);
    return remaining;
  };

  const withoutDraft = (current: Record<number, string>, id: number) => {
    const { [id]: _removed, ...rest } = current;
    return rest;
  };

  const handleMutationError = (error: unknown, report: () => void) => {
    if (isUnauthorized(error)) expireSession();
    else report();
  };

  const saveName = (subject: ManagedSubject, value: string) => {
    if (!list) return;
    const { id, displayName } = subject;
    const { csrfToken } = list;
    setFailedIds((current) => withoutId(current, id));
    if (!pendingSaves[id] && value === subject.name) {
      setDrafts((current) => withoutDraft(current, id));
      return;
    }
    setDrafts((current) => ({ ...current, [id]: value }));
    setPendingSaves((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
    setAnnouncement(withName(COPY.STATUS.SAVING, displayName));

    const request = (saveQueues.current.get(id) ?? Promise.resolve()).then(async () => {
      try {
        const { subject: saved } = await updateSubject(id, value, csrfToken);
        setList((current) => current && {
          ...current,
          subjects: current.subjects.map((existing) => existing.id === saved.id ? saved : existing),
        });
        setDrafts((current) => current[id] === value ? withoutDraft(current, id) : current);
        setSavedIds((current) => new Set(current).add(id));
        setAnnouncement(withName(COPY.STATUS.SAVED, saved.displayName));
      } catch (error) {
        handleMutationError(error, () => {
          setFailedIds((current) => new Set(current).add(id));
          setAnnouncement("");
          addToast("error", withErrorDetail(withName(COPY.STATUS.SAVE_ERROR, displayName), error));
        });
      } finally {
        setPendingSaves((current) => ({ ...current, [id]: current[id] - 1 }));
      }
    });
    saveQueues.current.set(id, request);
  };

  const saveOrder = (subjects: ManagedSubject[], moved: ManagedSubject) => {
    if (!list) return;
    const { csrfToken } = list;
    const ids = idsOf(subjects);
    const position = ids.indexOf(moved.id) + 1;
    setAnnouncement(COPY.REORDER.MOVED
      .replace("{name}", moved.displayName)
      .replace("{position}", String(position))
      .replace("{total}", String(ids.length)));
    orderQueue.current = orderQueue.current.then(async () => {
      try {
        await sortSubjects(ids, csrfToken);
      } catch (error) {
        handleMutationError(error, () => {
          addToast("error", withErrorDetail(COPY.REORDER.SAVE_ERROR, error));
          setReloadKey((current) => current + 1);
        });
      }
    });
  };

  const reorder = (subjects: ManagedSubject[]) => setList((current) => current && { ...current, subjects });

  const moveWithKeyboard = (event: KeyboardEvent<HTMLButtonElement>, subject: ManagedSubject, index: number) => {
    const offset = KEY_OFFSETS[event.key];
    if (!list || !offset) return;
    event.preventDefault();
    const target = index + offset;
    if (target < 0 || target >= list.subjects.length) return;
    const subjects = moveItem(list.subjects, index, target);
    refocusId.current = subject.id;
    reorder(subjects);
    saveOrder(subjects, subject);
  };

  const dragOver = (overId: number) => {
    if (!list || draggingId === null || draggingId === overId) return;
    const ids = idsOf(list.subjects);
    reorder(moveItem(list.subjects, ids.indexOf(draggingId), ids.indexOf(overId)));
  };

  const finishDrag = (dropped: boolean) => {
    const started = dragStartIds.current;
    const moved = list?.subjects.find(({ id }) => id === draggingId);
    setDraggingId(null);
    setArmedId(null);
    if (!list || !moved || sameOrder(started, idsOf(list.subjects))) return;
    if (dropped) {
      saveOrder(list.subjects, moved);
      return;
    }
    const byId = new Map(list.subjects.map((subject) => [subject.id, subject]));
    reorder(started.flatMap((id) => byId.get(id) ?? []));
  };

  const addSubject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!list || adding) return;
    const name = newName.trim();
    if (!name) {
      setAddError(COPY.ADD.REQUIRED);
      return;
    }
    setAdding(true);
    setAddError("");
    try {
      const { subject } = await createSubject(name, list.csrfToken);
      setList((current) => current && { ...current, subjects: [...current.subjects, subject] });
      setNewName("");
      addToast("success", withName(COPY.ADD.SUCCESS, subject.displayName));
    } catch (error) {
      handleMutationError(error, () => setAddError(errorMessage(error, COPY.ADD.ERROR)));
    } finally {
      setAdding(false);
    }
  };

  const confirmDelete = () => {
    if (!list) return;
    deletion.run(async (subject) => {
      await deleteSubject(subject.id, list.csrfToken);
      setList((current) => current && { ...current, subjects: current.subjects.filter(({ id }) => id !== subject.id) });
      addToast("success", withName(COPY.DELETE.SUCCESS, subject.displayName));
    });
  };

  const actionsCell = (subject: ManagedSubject) => {
    const status = rowStatus(subject.id);
    const StatusIcon = status && STATUS_ICONS[status];
    const deleting = deletion.busy && deletion.target?.id === subject.id;
    const deleteLabel = withName(COPY.DELETE.LABEL, subject.displayName);
    return (
      <td className="rowActions">
        <span className={cx("rowStatus", status)} aria-hidden="true">
          {StatusIcon && <StatusIcon size={16} />}
        </span>
        {subject.deleteBlocker ? (
          <Tooltip message={blockerMessage(subject.deleteBlocker)}>
            <IconButton icon={Trash2} label={deleteLabel} variant="destructive" disabled />
          </Tooltip>
        ) : (
          <IconButton icon={Trash2} label={deleteLabel} variant="destructive" disabled={deleting} onClick={() => deletion.open(subject)} />
        )}
      </td>
    );
  };

  const renderSubject = (subject: ManagedSubject, index: number) => (
    <tr
      key={subject.id}
      className={cx("subject", draggingId === subject.id && "dragging")}
      aria-busy={rowStatus(subject.id) === "saving" || undefined}
      draggable={armedId === subject.id}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", subject.displayName);
        dragStartIds.current = idsOf(list?.subjects ?? []);
        setDraggingId(subject.id);
      }}
      onDragOver={() => dragOver(subject.id)}
      onDragEnd={(event) => finishDrag(event.dataTransfer.dropEffect !== "none")}
    >
      <td className="handle">
        <IconButton
          ref={(button) => {
            if (button) handleRefs.current.set(subject.id, button);
            else handleRefs.current.delete(subject.id);
          }}
          icon={GripVertical}
          label={withName(COPY.REORDER.LABEL, subject.displayName)}
          onPointerDown={() => setArmedId(subject.id)}
          onKeyDown={(event) => moveWithKeyboard(event, subject, index)}
        />
      </td>
      <td className="displayName">{subject.displayName}</td>
      <EditableCell
        className="name"
        label={withName(COPY.TABLE.NAME_LABEL, subject.displayName)}
        value={drafts[subject.id] ?? subject.name}
        isValid={failedIds.has(subject.id) ? false : undefined}
        onSave={(value) => saveName(subject, value)}
      />
      {actionsCell(subject)}
    </tr>
  );

  const skeletonRow = (row: number) => (
    <tr key={row} aria-hidden="true">
      <td className="handle" />
      <td className="displayName"><Skeleton width="10rem" /></td>
      <EditableCell className="name" label={COLUMNS.NAME} value="" loading onSave={() => { }} />
      <td className="rowActions" />
    </tr>
  );

  return (
    <div className="SubjectsPage" onPointerUp={() => setArmedId(null)}>
      <h1>{COPY.TITLE}</h1>
      <Card className="tableCard">
        <table aria-busy={!list || undefined}>
          <caption className="visuallyHidden">{COPY.TABLE.CAPTION}</caption>
          <colgroup>
            <col className="handle" />
            <col className="displayName" />
            <col className="name" />
            <col className="rowActions" />
          </colgroup>
          <thead>
            <tr>
              <th className="handle"><span className="visuallyHidden">{COLUMNS.ORDER}</span></th>
              <th className="displayName">{COLUMNS.DISPLAY_NAME}</th>
              <th className="name">{COLUMNS.NAME}</th>
              <th className="rowActions"><span className="visuallyHidden">{COLUMNS.ACTIONS}</span></th>
            </tr>
          </thead>
          <tbody
            onDragOver={(event) => {
              if (draggingId !== null) event.preventDefault();
            }}
            onDrop={(event) => event.preventDefault()}
          >
            {!list && Array.from({ length: SKELETON_ROWS }, (_, row) => skeletonRow(row))}
            {list?.subjects.length === 0 && (
              <tr>
                <td className="emptyMessage" colSpan={COLUMN_COUNT}>{COPY.TABLE.EMPTY}</td>
              </tr>
            )}
            {list?.subjects.map(renderSubject)}
          </tbody>
        </table>
        <form className="addSubject" noValidate onSubmit={addSubject}>
          <div className="addRow">
            <TextField
              label={COPY.ADD.LABEL}
              value={newName}
              placeholder={COPY.ADD.PLACEHOLDER}
              loading={!list}
              disabled={adding}
              isValid={addError ? false : undefined}
              onChange={(event) => {
                setNewName(event.target.value);
                setAddError("");
              }}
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
            <strong>{deletion.target.displayName}</strong>
            {COPY.DELETE.DIALOG.DESCRIPTION_SUFFIX}
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
};
