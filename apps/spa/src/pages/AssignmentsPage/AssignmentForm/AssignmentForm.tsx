import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Info, LoaderCircle, OctagonAlert, Plus, X } from "lucide-react";
import { Button } from "@components/Button";
import { Fieldset } from "@components/Fieldset";
import { IconButton } from "@components/IconButton";
import { MessageSlot } from "@components/MessageSlot";
import { Notice } from "@components/Notice";
import { Select, type SelectOption } from "@components/Select";
import { useCache, useLoadFailure, useSessionExpiration, useToasts } from "@contexts";
import {
  assignmentCacheKey,
  getAssignment,
  isUnauthorized,
  longestText,
  updateAssignment,
  withErrorDetail,
  type AssignableDocument,
  type Assignment,
  type AssignmentUser,
} from "@services";
import { CommitteeMinimumsDialog, committeeMinimum } from "../CommitteeMinimumsDialog";
import PAGE_CONFIG from "../AssignmentsPage.json";
import "./AssignmentForm.css";

const COPY = PAGE_CONFIG.FORM;
const MAX_MEMBERS = 5;
const MESSAGE_PLACEHOLDER = longestText(COPY.SAVING, COPY.SAVE_ERROR, COPY.FINAL_REQUIRED);

interface Draft {
  firstReviewerId: string;
  chairId: string;
  memberIds: string[];
  finalReviewerId: string;
}

const idText = (id: number | null | undefined) => id == null ? "" : String(id);
const idValue = (text: string) => text ? Number(text) : null;

const draftFrom = (assignment: Assignment, memberRows: number): Draft => ({
  firstReviewerId: idText(assignment.firstReviewerId),
  chairId: idText(assignment.chairId),
  memberIds: Array.from({ length: Math.max(memberRows, assignment.memberIds.length) }, (_, index) => idText(assignment.memberIds[index])),
  finalReviewerId: idText(assignment.finalReviewerId),
});

const draftKey = ({ firstReviewerId, chairId, memberIds, finalReviewerId }: Draft) =>
  JSON.stringify([firstReviewerId, chairId, memberIds.filter(Boolean), finalReviewerId]);

const userOptions = (users: AssignmentUser[], value: string, takenIds: Set<string> = new Set()): SelectOption[] =>
  users.map(({ id, name, email, org, active }) => {
    const optionValue = String(id);
    const taken = takenIds.has(optionValue);
    return {
      value: optionValue,
      label: name || email,
      searchTerms: (active ? [email, org] : [email]).filter((term): term is string => !!term),
      note: !active ? COPY.INACTIVE : taken ? COPY.ON_COMMITTEE : undefined,
      disabled: !active || taken,
      exactMatchOnly: !active && optionValue !== value,
    };
  });

interface LockedMessageProps {
  message: string;
  visible: boolean;
}

const LockedMessage = ({ message, visible }: LockedMessageProps) => (
  <div className="lockedSlot wide">
    <p className="locked placeholder" aria-hidden="true">{message}</p>
    {visible && <p className="locked">{message}</p>}
  </div>
);

interface AssignmentFormProps {
  document: AssignableDocument | null;
  onSaved: (document: AssignableDocument) => void;
  onDirtyChange: (dirty: boolean) => void;
}

export const AssignmentForm = ({ document, onSaved, onDirtyChange }: AssignmentFormProps) => {
  const cache = useCache();
  const documentId = document?.id;
  const category = document?.category ?? null;
  const cacheKey = documentId === undefined ? null : assignmentCacheKey(documentId);
  const { addToast } = useToasts();
  const expireSession = useSessionExpiration();
  const { attempt, reportLoadFailure } = useLoadFailure(COPY.LOAD_ERROR, COPY.RETRY);
  const minimumMemberRows = Math.max(committeeMinimum(category) - 1, 0);
  const [assignment, setAssignment] = useState<Assignment | null>(() => (cacheKey ? cache.get<Assignment>(cacheKey) : null) ?? null);
  const [draft, setDraft] = useState<Draft | null>(() => assignment && draftFrom(assignment, minimumMemberRows));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [showMinimums, setShowMinimums] = useState(false);
  const savedDraft = useMemo(() => assignment && draftFrom(assignment, minimumMemberRows), [assignment, minimumMemberRows]);
  const dirty = !!draft && !!savedDraft && draftKey(draft) !== draftKey(savedDraft);
  const finalMissing = message === COPY.FINAL_REQUIRED && !draft?.finalReviewerId;

  useEffect(() => {
    if (documentId === undefined) return;
    const controller = new AbortController();
    let dismissErrorToast: (() => void) | undefined;
    getAssignment(documentId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setAssignment(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) dismissErrorToast = reportLoadFailure(error);
      });
    return () => {
      controller.abort();
      dismissErrorToast?.();
    };
  }, [documentId, attempt, reportLoadFailure]);

  useEffect(() => {
    if (cacheKey && assignment) cache.set(cacheKey, assignment);
  }, [cache, cacheKey, assignment]);

  const [appliedSaved, setAppliedSaved] = useState(savedDraft);
  if (savedDraft !== appliedSaved) {
    setAppliedSaved(savedDraft);
    if (!saving && savedDraft && (!draft || !appliedSaved || draftKey(draft) === draftKey(appliedSaved))) setDraft(savedDraft);
  }

  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => () => onDirtyChange(false), [onDirtyChange]);

  const change = (update: Partial<Draft>) => {
    setDraft((current) => current && { ...current, ...update });
    setMessage(null);
  };

  const changeMember = (index: number, value: string) =>
    draft && change({ memberIds: draft.memberIds.map((id, memberIndex) => memberIndex === index ? value : id) });

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!document || !draft || !assignment || saving) return;
    if (!draft.finalReviewerId) {
      setMessage(COPY.FINAL_REQUIRED);
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const result = await updateAssignment(document.id, {
        firstReviewerId: idValue(draft.firstReviewerId),
        chairId: idValue(draft.chairId),
        memberIds: draft.memberIds.filter(Boolean).map(Number),
        finalReviewerId: Number(draft.finalReviewerId),
      }, assignment.csrfToken);
      const next = draftFrom(result.assignment, minimumMemberRows);
      setAppliedSaved(next);
      setAssignment(result.assignment);
      setDraft(next);
      addToast("success", result.notice);
      onSaved(result.document);
    } catch (failure) {
      if (isUnauthorized(failure)) {
        expireSession();
        return;
      }
      setMessage(withErrorDetail(COPY.SAVE_ERROR, failure));
    } finally {
      setSaving(false);
    }
  };

  const users = assignment?.users ?? [];
  const loading = !draft;
  const firstLocked = assignment?.reviewPhase !== "initial";
  const committeeLocked = assignment?.reviewPhase === "final";
  const committeeIds = draft ? [draft.chairId, ...draft.memberIds].filter(Boolean) : [];
  const takenExcept = (value: string) => new Set(committeeIds.filter((id) => id !== value));
  const selectProps = {
    placeholder: COPY.UNASSIGNED,
    searchable: true,
    searchLabel: COPY.SEARCH,
    noResultsMessage: COPY.NO_MATCHES,
    loading,
  };

  return (
    <form className="AssignmentForm" noValidate aria-busy={saving || loading} onSubmit={save}>
      <Fieldset legend={COPY.FIRST_REVIEW} disabled={saving || (!loading && firstLocked)}>
        <Select
          {...selectProps}
          label={COPY.FIRST_REVIEWER}
          options={userOptions(users, draft?.firstReviewerId ?? "")}
          value={draft?.firstReviewerId ?? ""}
          disabled={saving || (!loading && firstLocked)}
          onChange={(value) => change({ firstReviewerId: value })}
        />
        <LockedMessage message={COPY.FIRST_ENDED} visible={!loading && firstLocked} />
      </Fieldset>
      <Fieldset
        className="committee"
        legend={<>
          {COPY.COMMITTEE_REVIEW}
          <IconButton className="minimumsInfo" icon={Info} label={COPY.MINIMUMS_INFO} onClick={() => setShowMinimums(true)} />
        </>}
      >
        <Select
          {...selectProps}
          label={COPY.CHAIR}
          options={userOptions(users, draft?.chairId ?? "", takenExcept(draft?.chairId ?? ""))}
          value={draft?.chairId ?? ""}
          disabled={saving || (!loading && committeeLocked)}
          onChange={(value) => change({ chairId: value })}
        />
        {(draft?.memberIds ?? Array.from({ length: minimumMemberRows }, () => "")).map((memberId, index) => {
          const number = String(index + 1);
          return (
            <div className="member" key={index}>
              <Select
                {...selectProps}
                label={COPY.MEMBER.replace("{number}", number)}
                options={userOptions(users, memberId, takenExcept(memberId))}
                value={memberId}
                disabled={saving || (!loading && committeeLocked)}
                onChange={(value) => changeMember(index, value)}
              />
              {index >= minimumMemberRows && (
                <IconButton
                  icon={X}
                  label={COPY.REMOVE_MEMBER.replace("{number}", number)}
                  disabled={saving || committeeLocked}
                  onClick={() => draft && change({ memberIds: draft.memberIds.filter((_, memberIndex) => memberIndex !== index) })}
                />
              )}
            </div>
          );
        })}
        <div className="wide">
          <Button
            variant="secondary"
            disabled={loading || saving || committeeLocked || (draft?.memberIds.length ?? 0) >= MAX_MEMBERS}
            onClick={() => draft && change({ memberIds: [...draft.memberIds, ""] })}
          >
            <Plus size={16} aria-hidden="true" />{COPY.ADD_MEMBER}
          </Button>
        </div>
        <LockedMessage message={COPY.COMMITTEE_ENDED} visible={!loading && committeeLocked} />
      </Fieldset>
      <Fieldset legend={COPY.FINAL_REVIEW}>
        <Select
          {...selectProps}
          placeholder={COPY.PLACEHOLDER}
          label={COPY.FINAL_REVIEWER}
          options={userOptions(users, draft?.finalReviewerId ?? "")}
          value={draft?.finalReviewerId ?? ""}
          required
          isValid={finalMissing ? false : undefined}
          disabled={saving}
          onChange={(value) => change({ finalReviewerId: value })}
        />
      </Fieldset>
      <MessageSlot placeholder={MESSAGE_PLACEHOLDER}>
        {saving
          ? <Notice message={COPY.SAVING} icon={LoaderCircle} variant="loading" />
          : message && <Notice message={message} icon={OctagonAlert} variant="error" />}
      </MessageSlot>
      <div className="actions">
        <Button variant="secondary" disabled={!dirty || saving} onClick={() => {
          setDraft(savedDraft);
          setMessage(null);
        }}>{COPY.REVERT}</Button>
        <Button type="submit" disabled={!dirty || saving}>{COPY.SAVE}</Button>
      </div>
      {showMinimums && <CommitteeMinimumsDialog category={category} onClose={() => setShowMinimums(false)} />}
    </form>
  );
};
