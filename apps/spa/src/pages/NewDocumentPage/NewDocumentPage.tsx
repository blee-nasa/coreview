import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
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
import { MessageSlot } from "@components/MessageSlot";
import { Notice } from "@components/Notice";
import { Tooltip } from "@components/Tooltip";
import { useCache, useLoadFailure, useSession, useSessionExpiration, useToasts } from "@contexts";
import { authorFromChoice, createDocument, isUnauthorized, type Author, type PotentialAuthor } from "@services";
import { ClearFormDialog } from "./ClearFormDialog";
import { SubmissionSummary } from "./SubmissionSummary";
import NEW_DOCUMENT_CONFIG from "./NewDocumentPage.json";
import "./NewDocumentPage.css";

const COPY = NEW_DOCUMENT_CONFIG.PAGE;
const DRAFT_CACHE_KEY = "newDocumentDraft";
const MESSAGE_PLACEHOLDER = [COPY.SUBMITTING, COPY.SUBMIT_ERROR]
  .reduce((longest, message) => message.length > longest.length ? message : longest, "");
const REQUIRED_FIELDS: (keyof DraftErrors)[] = ["title", "authors", "category", "otherDocType", "subjectId", "otherSubject", "file"];

const defaultAuthors = (users: PotentialAuthor[] | null, userId: number | undefined): Author[] => {
  const user = users?.find(({ id }) => id === userId);
  return user ? [authorFromChoice(user)] : [];
};

export const NewDocumentPage = () => {
  const cache = useCache();
  const navigate = useNavigate();
  const userId = useSession()?.id;
  const { addToast } = useToasts();
  const expireSession = useSessionExpiration();
  const { attempt, reportLoadFailure } = useLoadFailure(COPY.LOAD_ERROR, COPY.RETRY);
  const { users, authorChoices, options } = useDocumentFormData(attempt, reportLoadFailure);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const { draft, setDraft, errors, change, report, reset, formRef } = useDocumentDraft(
    () => cache.get<NewDocumentDraft>(DRAFT_CACHE_KEY) ?? emptyDraft(defaultAuthors(users, userId)),
    COPY.VALIDATION_INTRO,
    () => setSubmitError(null),
  );
  const currentErrors = options ? validateDraft(draft, options.subjects) : {};
  const requiredFieldsInvalid = REQUIRED_FIELDS.some((field) => currentErrors[field]);
  const submitDisabled = !options || submitting || requiredFieldsInvalid;
  const submitButton = <Button type="submit" disabled={submitDisabled}>{COPY.SUBMIT}</Button>;
  const authorsSeededRef = useRef(cache.get(DRAFT_CACHE_KEY) !== undefined || draft.authors.length > 0);

  useEffect(() => {
    cache.set(DRAFT_CACHE_KEY, draft);
  }, [cache, draft]);

  // A first visit has no cached users, so the signed-in author is added once they load.
  useEffect(() => {
    if (!users || authorsSeededRef.current) return;
    authorsSeededRef.current = true;
    setDraft((current) => current.authors.length ? current : { ...current, authors: defaultAuthors(users, userId) });
  }, [users, userId, setDraft]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!options || submitting) return;
    const submission = { ...draft, title: sanitizeTitle(draft.title) };
    if (submission.title !== draft.title) setDraft(submission);
    setSubmitError(null);
    if (!report(validateDraft(submission, options.subjects))) return;
    const subject = options.subjects.find(({ id }) => String(id) === submission.subjectId)!;
    setSubmitting(true);
    try {
      await createDocument({
        ...submission,
        otherDocType: submission.category === OTHER_CATEGORY ? submission.otherDocType.trim() : "",
        subjectId: subject.id,
        otherSubject: subject.name === OTHER_SUBJECT ? submission.otherSubject.trim() : "",
        file: submission.file!,
      }, options.csrfToken);
      cache.set(DRAFT_CACHE_KEY, undefined);
      addToast("success", COPY.SUBMITTED);
      navigate("/");
    } catch (failure) {
      if (isUnauthorized(failure)) {
        expireSession();
        return;
      }
      setSubmitError(failure instanceof Error && failure.message ? `${COPY.SUBMIT_ERROR}: ${failure.message}` : COPY.SUBMIT_ERROR);
      setSubmitting(false);
    }
  };

  const clearForm = () => {
    reset(emptyDraft(defaultAuthors(users, userId)));
    setSubmitError(null);
    setClearing(false);
  };

  return (
    <div className="NewDocumentPage">
      <h1>{COPY.TITLE}</h1>
      <p className="hint">{COPY.REQUIRED_HINT}</p>
      <DocumentForm
        formRef={formRef}
        draft={draft}
        errors={errors}
        options={options}
        authorChoices={authorChoices}
        busy={submitting}
        onChange={change}
        onSubmit={submit}
        actions={<>
          <Button variant="secondary" disabled={submitting} onClick={() => setClearing(true)}>{COPY.CLEAR}</Button>
          {requiredFieldsInvalid
            ? <Tooltip message={COPY.SUBMIT_DISABLED_HINT}>{submitButton}</Tooltip>
            : submitButton}
        </>}
      >
        <SubmissionSummary draft={draft} options={options} />
      </DocumentForm>
      <MessageSlot placeholder={MESSAGE_PLACEHOLDER}>
        {submitting
          ? <Notice message={COPY.SUBMITTING} icon={LoaderCircle} variant="loading" />
          : submitError && <Notice message={submitError} icon={OctagonAlert} variant="error" />}
      </MessageSlot>
      {clearing && <ClearFormDialog onCancel={() => setClearing(false)} onConfirm={clearForm} />}
    </div>
  );
};
