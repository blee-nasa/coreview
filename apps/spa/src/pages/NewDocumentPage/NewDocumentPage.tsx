import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { Import, LoaderCircle, OctagonAlert } from "lucide-react";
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
import { useCache, useLoadFailure, useSession, useSessionExpiration, useToasts } from "@contexts";
import { authorFromChoice, createDocument, isUnauthorized, type Author, type PotentialAuthor } from "@services";
import { ClearFormDialog } from "./ClearFormDialog";
import { ImportPreviousDialog } from "./ImportPreviousDialog";
import { IMPORT_GROUP_KEYS, IMPORT_GROUPS, type ImportSelection } from "./importPrevious";
import { SubmissionSummary } from "./SubmissionSummary";
import NEW_DOCUMENT_CONFIG from "./NewDocumentPage.json";
import "./NewDocumentPage.css";

const COPY = NEW_DOCUMENT_CONFIG.PAGE;
const DRAFT_CACHE_KEY = "newDocumentDraft";
const MESSAGE_PLACEHOLDER = [COPY.SUBMITTING, COPY.SUBMIT_ERROR]
  .reduce((longest, message) => message.length > longest.length ? message : longest, "");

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
  const [importing, setImporting] = useState(false);
  const { draft, setDraft, errors, change, report, reset, formRef } = useDocumentDraft(
    () => cache.get<NewDocumentDraft>(DRAFT_CACHE_KEY) ?? emptyDraft(defaultAuthors(users, userId)),
    COPY.VALIDATION_INTRO,
    () => setSubmitError(null),
  );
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

  const importPrevious = (next: NewDocumentDraft, selection: ImportSelection) => {
    for (const group of IMPORT_GROUP_KEYS) {
      if (!selection[group]) continue;
      for (const field of IMPORT_GROUPS[group]) change(field, next[field]);
    }
    setImporting(false);
  };

  return (
    <div className="NewDocumentPage">
      <div className="pageHeading">
        <h1>{COPY.TITLE}</h1>
        <Button variant="secondary" disabled={submitting || !options || !authorChoices} onClick={() => setImporting(true)}>
          <Import size={16} aria-hidden="true" />{COPY.IMPORT_PREVIOUS}
        </Button>
      </div>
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
          <Button type="submit" disabled={!options || submitting}>{COPY.SUBMIT}</Button>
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
      {importing && options && <ImportPreviousDialog
        draft={draft}
        options={options}
        onCancel={() => setImporting(false)}
        onImport={importPrevious}
      />}
    </div>
  );
};
