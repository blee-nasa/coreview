import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { LoaderCircle, OctagonAlert } from "lucide-react";
import { Button } from "@components/Button";
import {
  DocumentForm,
  draftFromDetail,
  emptyDraft,
  findSubject,
  sanitizeTitle,
  useDocumentDraft,
  useDocumentFormData,
  validateDraft,
  withUnusedOtherFieldsCleared,
  type NewDocumentDraft,
} from "@components/DocumentForm";
import { Link } from "@components/Link";
import { MessageSlot } from "@components/MessageSlot";
import { NotFound } from "@components/NotFound";
import { Notice } from "@components/Notice";
import { useCache, useLoadFailure, useSessionExpiration, useToasts } from "@contexts";
import { documentCacheKey, isUnauthorized, longestText, updateDocument, withErrorDetail } from "@services";
import EDIT_DOCUMENT_CONFIG from "./EditDocumentPage.json";
import "./EditDocumentPage.css";

const COPY = EDIT_DOCUMENT_CONFIG.PAGE;
const MESSAGE_PLACEHOLDER = longestText(COPY.SAVING, COPY.SAVE_ERROR);

const sameValue = (first: unknown, second: unknown) => JSON.stringify(first) === JSON.stringify(second);

const applyRefreshToUneditedFields = (current: NewDocumentDraft, saved: NewDocumentDraft, refreshed: NewDocumentDraft) => {
  const merged = { ...current };
  for (const field of Object.keys(refreshed) as (keyof NewDocumentDraft)[]) {
    if (sameValue(current[field], saved[field])) Object.assign(merged, { [field]: refreshed[field] });
  }
  return merged;
};

export const EditDocumentPage = () => {
  const id = Number(useParams().id);
  const validId = Number.isInteger(id) && id > 0;
  const cache = useCache();
  const navigate = useNavigate();
  const { addToast } = useToasts();
  const expireSession = useSessionExpiration();
  const { attempt, reportLoadFailure } = useLoadFailure(COPY.LOAD_ERROR, COPY.RETRY);
  const { authorChoices, options, detail, notFound } = useDocumentFormData(attempt, reportLoadFailure, validId ? id : undefined);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const { draft, setDraft, errors, change, report, formRef } = useDocumentDraft(
    () => detail ? draftFromDetail(detail) : emptyDraft(),
    COPY.VALIDATION_INTRO,
    () => setSaveError(null),
  );
  const savedRef = useRef<NewDocumentDraft | null>(detail && draftFromDetail(detail));
  const savingRef = useRef(false);

  useEffect(() => {
    if (!detail || savingRef.current) return;
    const next = draftFromDetail(detail);
    const saved = savedRef.current;
    savedRef.current = next;
    if (sameValue(saved, next)) return;
    setDraft((current) => saved ? applyRefreshToUneditedFields(current, saved, next) : next);
  }, [detail, setDraft]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!options || !detail || saving) return;
    const submission = { ...draft, title: sanitizeTitle(draft.title) };
    if (submission.title !== draft.title) setDraft(submission);
    setSaveError(null);
    if (!report(validateDraft(submission, options.subjects, { requireFile: false, allowPastDatesFrom: savedRef.current ?? undefined }))) return;
    const subject = findSubject(options.subjects, submission.subjectId);
    savingRef.current = true;
    setSaving(true);
    try {
      const { notice, document } = await updateDocument(
        detail.id,
        withUnusedOtherFieldsCleared(submission, subject?.name),
        detail.csrfToken,
      );
      if (document) cache.set(documentCacheKey(detail.id), document);
      if (notice) addToast("success", notice);
      navigate(`/documents/${detail.id}`);
    } catch (failure) {
      savingRef.current = false;
      setSaving(false);
      if (isUnauthorized(failure)) {
        expireSession();
        return;
      }
      setSaveError(withErrorDetail(COPY.SAVE_ERROR, failure));
    }
  };

  if (!validId || notFound || (detail && !detail.canEdit)) return <NotFound />;

  return (
    <div className="EditDocumentPage">
      <h1>{COPY.TITLE}</h1>
      <p className="hint">{COPY.REQUIRED_HINT}</p>
      <DocumentForm
        formRef={formRef}
        draft={draft}
        errors={errors}
        options={options}
        authorChoices={authorChoices}
        busy={saving}
        loading={!detail}
        editing
        onChange={change}
        onSubmit={submit}
        actions={<>
          <Link to={`/documents/${id}`} variant="secondary">{COPY.CANCEL}</Link>
          <Button type="submit" disabled={!options || !detail || saving}>{COPY.SAVE}</Button>
        </>}
      />
      <MessageSlot placeholder={MESSAGE_PLACEHOLDER}>
        {saving
          ? <Notice message={COPY.SAVING} icon={LoaderCircle} variant="loading" />
          : saveError && <Notice message={saveError} icon={OctagonAlert} variant="error" />}
      </MessageSlot>
    </div>
  );
};
