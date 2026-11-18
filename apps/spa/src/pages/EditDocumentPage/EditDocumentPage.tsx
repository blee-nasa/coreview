import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { LoaderCircle, OctagonAlert } from "lucide-react";
import { Button } from "@components/Button";
import {
  DocumentForm,
  emptyDraft,
  OTHER_CATEGORY,
  OTHER_SUBJECT,
  sanitizeTitle,
  useDocumentDraft,
  useDocumentFormData,
  validateDraft,
  type DraftErrors,
  type NewDocumentDraft,
} from "@components/DocumentForm";
import { Link } from "@components/Link";
import { MessageSlot } from "@components/MessageSlot";
import { NotFound } from "@components/NotFound";
import { Notice } from "@components/Notice";
import { Tooltip } from "@components/Tooltip";
import { useCache, useLoadFailure, useSessionExpiration, useToasts } from "@contexts";
import { documentCacheKey, isUnauthorized, updateDocument, type DocumentDetail } from "@services";
import EDIT_DOCUMENT_CONFIG from "./EditDocumentPage.json";
import "./EditDocumentPage.css";

const COPY = EDIT_DOCUMENT_CONFIG.PAGE;
const MESSAGE_PLACEHOLDER = [COPY.SAVING, COPY.SAVE_ERROR]
  .reduce((longest, message) => message.length > longest.length ? message : longest, "");
const REQUIRED_FIELDS: (keyof DraftErrors)[] = ["title", "authors", "category", "otherDocType", "otherSubject"];

// Authors who are CoReview users keep their user id; others get a unique negative id.
const draftFromDetail = (detail: DocumentDetail): NewDocumentDraft => ({
  ...emptyDraft(detail.authors.map((author) => ({
    id: author.userId ?? -author.id,
    name: author.name ?? "",
    affiliation: author.affiliation ?? "",
    phone: author.phone ?? "",
    email: author.email ?? "",
  }))),
  title: detail.title,
  category: detail.category ?? "",
  otherDocType: detail.otherDocType ?? "",
  subjectId: detail.subjectId == null ? "" : String(detail.subjectId),
  otherSubject: detail.otherSubject ?? "",
  dueDate: detail.dueDate ?? "",
  wbs: detail.wbs ?? "",
  availability: detail.availability ?? "",
  conferenceName: detail.conferenceName ?? "",
  conferenceLocation: detail.conferenceLocation ?? "",
  conferenceDate: detail.conferenceDate ?? "",
  presenter: detail.presenter ?? "",
  notes: detail.notes ?? "",
});

const sameValue = (first: unknown, second: unknown) => JSON.stringify(first) === JSON.stringify(second);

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
  const currentErrors = options ? validateDraft(draft, options.subjects, { requireFile: false, saved: savedRef.current ?? undefined }) : {};
  const requiredFieldsInvalid = REQUIRED_FIELDS.some((field) => currentErrors[field]);
  const saveButton = <Button type="submit" disabled={!options || !detail || saving || requiredFieldsInvalid}>{COPY.SAVE}</Button>;

  // A refresh only updates fields the user hasn't changed, and is ignored once a save starts.
  useEffect(() => {
    if (!detail || savingRef.current) return;
    const next = draftFromDetail(detail);
    const saved = savedRef.current;
    savedRef.current = next;
    if (sameValue(saved, next)) return;
    setDraft((current) => {
      if (!saved) return next;
      const merged = { ...current };
      for (const field of Object.keys(next) as (keyof NewDocumentDraft)[]) {
        if (sameValue(current[field], saved[field])) Object.assign(merged, { [field]: next[field] });
      }
      return merged;
    });
  }, [detail, setDraft]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!options || !detail || saving) return;
    const submission = { ...draft, title: sanitizeTitle(draft.title) };
    if (submission.title !== draft.title) setDraft(submission);
    setSaveError(null);
    if (!report(validateDraft(submission, options.subjects, { requireFile: false, saved: savedRef.current ?? undefined }))) return;
    const subject = options.subjects.find(({ id: subjectId }) => String(subjectId) === submission.subjectId);
    savingRef.current = true;
    setSaving(true);
    try {
      const { notice, document } = await updateDocument(detail.id, {
        ...submission,
        otherDocType: submission.category === OTHER_CATEGORY ? submission.otherDocType.trim() : "",
        otherSubject: subject?.name === OTHER_SUBJECT ? submission.otherSubject.trim() : "",
      }, detail.csrfToken);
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
      setSaveError(failure instanceof Error && failure.message ? `${COPY.SAVE_ERROR}: ${failure.message}` : COPY.SAVE_ERROR);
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
          {requiredFieldsInvalid
            ? <Tooltip message={COPY.SAVE_DISABLED_HINT}>{saveButton}</Tooltip>
            : saveButton}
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
