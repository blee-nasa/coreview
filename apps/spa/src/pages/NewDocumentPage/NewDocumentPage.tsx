import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { LoaderCircle, OctagonAlert, RotateCcw } from "lucide-react";
import { Button } from "@components/Button";
import { Notice } from "@components/Notice";
import { TextField } from "@components/TextField";
import { useCache, useSession, useSessionExpiration, useToasts } from "@contexts";
import { createDocument, getAuthors, getNewDocumentOptions, HttpError, type Author, type NewDocumentOptions } from "@services";
import { AuthorsTable } from "./AuthorsTable";
import { ClearFormDialog } from "./ClearFormDialog";
import { ConferenceFields } from "./ConferenceFields";
import { DetailsFields } from "./DetailsFields";
import { DocumentFields } from "./DocumentFields";
import { emptyDraft, OTHER_CATEGORY, OTHER_SUBJECT, type DraftChange, type DraftField, type NewDocumentDraft } from "./draft";
import { SubmissionSummary } from "./SubmissionSummary";
import { sanitizeTitle, validateDraft, type DraftErrors } from "./validation";
import { ValidationToast } from "./ValidationToast";
import { Tooltip } from "@components/Tooltip";
import NEW_DOCUMENT_CONFIG from "./NewDocumentPage.json";
import "./NewDocumentPage.css";

const COPY = NEW_DOCUMENT_CONFIG.PAGE;
const AUTHORS_CACHE_KEY = "authors";
const OPTIONS_CACHE_KEY = "newDocumentOptions";
const DRAFT_CACHE_KEY = "newDocumentDraft";
const MESSAGE_PLACEHOLDER = [COPY.SUBMITTING, COPY.SUBMIT_ERROR]
  .reduce((longest, message) => message.length > longest.length ? message : longest, "");
const RELATED_ERRORS: Partial<Record<DraftField, (keyof DraftErrors)[]>> = {
  category: ["category", "otherDocType"],
  subjectId: ["subjectId", "otherSubject"],
};
const REQUIRED_FIELDS: (keyof DraftErrors)[] = ["title", "authors", "category", "otherDocType", "subjectId", "otherSubject", "file"];

const defaultAuthors = (users: Author[] | null, userId: number | undefined): Author[] => {
  const user = users?.find(({ id }) => id === userId);
  return user ? [{ ...user, affiliation: user.affiliation ?? "", phone: user.phone ?? "" }] : [];
};

export const NewDocumentPage = () => {
  const cache = useCache();
  const navigate = useNavigate();
  const userId = useSession()?.id;
  const { addToast } = useToasts();
  const expireSession = useSessionExpiration();
  const [users, setUsers] = useState<Author[] | null>(() => cache.get<Author[]>(AUTHORS_CACHE_KEY) ?? null);
  const [options, setOptions] = useState<NewDocumentOptions | null>(() => cache.get<NewDocumentOptions>(OPTIONS_CACHE_KEY) ?? null);
  const [draft, setDraft] = useState<NewDocumentDraft>(() => cache.get<NewDocumentDraft>(DRAFT_CACHE_KEY) ?? emptyDraft(defaultAuthors(users, userId)));
  const [errors, setErrors] = useState<DraftErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [focusRequest, setFocusRequest] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const currentErrors = options ? validateDraft(draft, options.subjects) : {};
  const requiredFieldsInvalid = REQUIRED_FIELDS.some((field) => currentErrors[field]);
  const submitDisabled = !options || submitting || requiredFieldsInvalid;
  const submitButton = <Button type="submit" disabled={submitDisabled}>{COPY.SUBMIT}</Button>;
  const authorsSeededRef = useRef(cache.get(DRAFT_CACHE_KEY) !== undefined || draft.authors.length > 0);
  const formRef = useRef<HTMLFormElement>(null);
  const dismissValidationToastRef = useRef<(() => void) | undefined>(undefined);

  useEffect(() => () => dismissValidationToastRef.current?.(), []);

  useEffect(() => {
    const controller = new AbortController();
    let dismissErrorToast: (() => void) | undefined;
    Promise.allSettled([
      getAuthors(controller.signal).then((result) => {
        if (!controller.signal.aborted) setUsers(result);
      }),
      getNewDocumentOptions(controller.signal).then((result) => {
        if (!controller.signal.aborted) setOptions(result);
      }),
    ]).then((results) => {
      if (controller.signal.aborted) return;
      const failures = results.flatMap((result) => result.status === "rejected" ? [result.reason] : []);
      if (!failures.length) return;
      if (failures.some((failure) => failure instanceof HttpError && failure.status === 401)) {
        expireSession();
        return;
      }
      dismissErrorToast = addToast("error", COPY.LOAD_ERROR, {
        persistent: true,
        actions: (
          <Button variant="secondary" onClick={() => {
            dismissErrorToast?.();
            setAttempt((current) => current + 1);
          }}>
            <RotateCcw size={16} aria-hidden="true" />
            {COPY.RETRY}
          </Button>
        ),
      });
    });
    return () => {
      controller.abort();
      dismissErrorToast?.();
    };
  }, [cache, attempt, addToast, expireSession]);

  useEffect(() => {
    if (users) cache.set(AUTHORS_CACHE_KEY, users);
  }, [cache, users]);

  useEffect(() => {
    if (options) cache.set(OPTIONS_CACHE_KEY, options);
  }, [cache, options]);

  useEffect(() => {
    cache.set(DRAFT_CACHE_KEY, draft);
  }, [cache, draft]);

  // A first visit has no cached users, so the signed-in author is added once they load.
  useEffect(() => {
    if (!users || authorsSeededRef.current) return;
    authorsSeededRef.current = true;
    setDraft((current) => current.authors.length ? current : { ...current, authors: defaultAuthors(users, userId) });
  }, [users, userId]);

  useEffect(() => {
    if (focusRequest) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [focusRequest]);

  // Once every flagged field has been edited, the toast's list is stale.
  useEffect(() => {
    if (!Object.keys(errors).length) dismissValidationToastRef.current?.();
  }, [errors]);

  const change: DraftChange = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setSubmitError(null);
    setErrors((current) => {
      const next = { ...current };
      for (const key of RELATED_ERRORS[field] ?? [field]) delete next[key as keyof DraftErrors];
      return next;
    });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!options || submitting) return;
    const submission = { ...draft, title: sanitizeTitle(draft.title) };
    if (submission.title !== draft.title) setDraft(submission);
    const found = validateDraft(submission, options.subjects);
    setErrors(found);
    setSubmitError(null);
    dismissValidationToastRef.current?.();
    if (Object.keys(found).length) {
      dismissValidationToastRef.current = addToast("error", <ValidationToast intro={COPY.VALIDATION_INTRO} messages={Object.values(found)} />);
      setFocusRequest((current) => current + 1);
      return;
    }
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
      if (failure instanceof HttpError && failure.status === 401) {
        expireSession();
        return;
      }
      setSubmitError(failure instanceof Error && failure.message ? `${COPY.SUBMIT_ERROR}: ${failure.message}` : COPY.SUBMIT_ERROR);
      setSubmitting(false);
    }
  };

  const clearForm = () => {
    setDraft(emptyDraft(defaultAuthors(users, userId)));
    setErrors({});
    setSubmitError(null);
    setClearing(false);
  };

  const errorMessages = submitError ? [submitError] : [];

  return (
    <div className="NewDocumentPage">
      <h1>{COPY.TITLE}</h1>
      <p className="hint">{COPY.REQUIRED_HINT}</p>
      <form ref={formRef} noValidate aria-busy={submitting} onSubmit={submit}>
        <TextField
          label={COPY.TITLE_FIELD}
          value={draft.title}
          required
          disabled={submitting}
          isValid={errors.title ? false : undefined}
          onChange={(event) => change("title", event.target.value)}
        />
        <AuthorsTable
          authors={draft.authors}
          users={users}
          disabled={submitting}
          isValid={errors.authors ? false : undefined}
          onChange={(authors) => change("authors", authors)}
        />
        <div className="groups">
          <DocumentFields draft={draft} errors={errors} options={options} disabled={submitting} onChange={change} />
          <ConferenceFields draft={draft} errors={errors} disabled={submitting} onChange={change} />
        </div>
        <DetailsFields draft={draft} errors={errors} options={options} disabled={submitting} onChange={change} />
        <SubmissionSummary draft={draft} options={options} />
        <div className="formActions">
          <Button variant="secondary" disabled={submitting} onClick={() => setClearing(true)}>{COPY.CLEAR}</Button>
          {requiredFieldsInvalid
            ? <Tooltip message={COPY.SUBMIT_DISABLED_HINT}>{submitButton}</Tooltip>
            : submitButton}
        </div>
      </form>
      <div className="messages">
        <div className="messagePlaceholder" aria-hidden="true">{MESSAGE_PLACEHOLDER}</div>
        <div className="messageContent">
          {submitting
            ? <Notice message={COPY.SUBMITTING} icon={LoaderCircle} variant="loading" />
            : errorMessages.map((message) => <Notice key={message} message={message} icon={OctagonAlert} variant="error" />)}
        </div>
      </div>
      {clearing && <ClearFormDialog onCancel={() => setClearing(false)} onConfirm={clearForm} />}
    </div>
  );
};
