import React, { useCallback, useEffect, useState } from "react";

import {
  Author,
  AVAILABILITY_TYPES,
  DocumentType,
  getAuthors,
  getDocumentTypes,
  getSubjects,
  ICONS,
  mapSubjectsToDropdownOptions,
  mapUsersToDropdownOptions,
  navigateTo,
  ROUTES,
  Subject,
  SubmissionError,
  submitDocument,
} from "@api";
import {
  Button,
  Dropdown,
  FileDrop,
  TextArea,
  TextInput,
  useToasts,
} from "@components";

import {
  sanitizeTitle,
  SubmissionErrors,
  validateSubmission,
} from "../modules";
import { EditableCell } from "./EditableCell";

const AUTHOR_FIELDS = ["name", "affiliation", "phone", "email"] as const;

const BLANK_AUTHOR_VALUE = "blank";

const FIELD_IDS: Record<keyof SubmissionErrors, string> = {
  title: "submit-doc-title",
  authors: "submit-doc-authors",
  documentType: "submit-doc-type",
  otherDocType: "submit-doc-other-type",
  subject: "submit-doc-subject",
  otherSubject: "submit-doc-other-subject",
  file: "submit-doc-file",
  dueDate: "submit-doc-due-date",
  conferenceDate: "submit-doc-conference-date",
};

const authorNameId = (id: number) => `submit-doc-author-name-${id}`;

const REDIRECT_DELAY_MS = 1000;

const secondsUntil = (deadline: number) =>
  Math.max(Math.ceil((deadline - Date.now()) / 1000), 0);

const RedirectCountdown = ({ deadline }: { deadline: number }) => {
  const [remaining, setRemaining] = useState(() => secondsUntil(deadline));

  useEffect(() => {
    const interval = setInterval(
      () => setRemaining(secondsUntil(deadline)),
      100,
    );
    return () => clearInterval(interval);
  }, [deadline]);

  return (
    <>
      Document submitted successfully - redirecting
      {remaining > 0 ? ` in ${remaining}` : ""}...
    </>
  );
};

export interface SubmitDocumentFormProps {
  titleHook: [string, React.Dispatch<React.SetStateAction<string>>];
  authorsHook: [Author[], React.Dispatch<React.SetStateAction<Author[]>>];
  documentTypeHook: [
    DocumentType | null,
    React.Dispatch<React.SetStateAction<DocumentType | null>>,
  ];
  otherDocTypeHook: [string, React.Dispatch<React.SetStateAction<string>>];
  subjectHook: [
    Subject | null,
    React.Dispatch<React.SetStateAction<Subject | null>>,
  ];
  otherSubjectHook: [string, React.Dispatch<React.SetStateAction<string>>];
  fileHook: [File | null, React.Dispatch<React.SetStateAction<File | null>>];
  dueDateHook: [string, React.Dispatch<React.SetStateAction<string>>];
  wbsHook: [string, React.Dispatch<React.SetStateAction<string>>];
  availabilityHook: [string, React.Dispatch<React.SetStateAction<string>>];
  conferenceNameHook: [string, React.Dispatch<React.SetStateAction<string>>];
  conferenceLocationHook: [
    string,
    React.Dispatch<React.SetStateAction<string>>,
  ];
  conferenceDateHook: [string, React.Dispatch<React.SetStateAction<string>>];
  presenterHook: [string, React.Dispatch<React.SetStateAction<string>>];
  notesHook: [string, React.Dispatch<React.SetStateAction<string>>];
  currentUser?: Author | null;
  hasDraft?: boolean;
  clearDraft?: () => void;
  children?: React.ReactNode;
}

export const SubmitDocumentForm = ({
  titleHook,
  authorsHook,
  documentTypeHook,
  otherDocTypeHook,
  subjectHook,
  otherSubjectHook,
  fileHook,
  dueDateHook,
  wbsHook,
  availabilityHook,
  conferenceNameHook,
  conferenceLocationHook,
  conferenceDateHook,
  presenterHook,
  notesHook,
  currentUser = null,
  hasDraft = false,
  clearDraft = () => {},
  children,
}: SubmitDocumentFormProps) => {
  const [title, setTitle] = titleHook;
  const [authors, setAuthors] = authorsHook;
  const [documentType, setDocumentType] = documentTypeHook;
  const [otherDocType, setOtherDocType] = otherDocTypeHook;
  const [subject, setSubject] = subjectHook;
  const [otherSubject, setOtherSubject] = otherSubjectHook;

  const [potentialAuthors, setPotentialAuthors] = useState<Author[]>([]);
  const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<SubmissionErrors>({});
  const { addToast, clearToasts } = useToasts();

  const [file, setFile] = fileHook;
  const [dueDate, setDueDate] = dueDateHook;
  const [wbs, setWbs] = wbsHook;
  const [availability, setAvailability] = availabilityHook;
  const [conferenceName, setConferenceName] = conferenceNameHook;
  const [conferenceLocation, setConferenceLocation] = conferenceLocationHook;
  const [conferenceDate, setConferenceDate] = conferenceDateHook;
  const [presenter, setPresenter] = presenterHook;
  const [notes, setNotes] = notesHook;

  const isOtherType = documentType?.value === "Other";
  const isOtherSubject = subject?.name === "Other";

  const addAuthor = useCallback(
    (author: Author) =>
      setAuthors((selected) =>
        selected.some(({ id }) => id === author.id)
          ? selected
          : [...selected, author],
      ),
    [setAuthors],
  );

  const clearError = (field: keyof SubmissionErrors) =>
    setErrors((current) => ({ ...current, [field]: undefined }));

  const removeAuthor = (id: number) =>
    setAuthors((selected) => selected.filter((author) => author.id !== id));

  const moveAuthor = (index: number, delta: number) =>
    setAuthors((selected) => {
      const reordered = [...selected];
      const [author] = reordered.splice(index, 1);
      reordered.splice(index + delta, 0, author);
      return reordered;
    });

  const updateAuthor = (
    id: number,
    field: (typeof AUTHOR_FIELDS)[number],
    value: string,
  ) =>
    setAuthors((selected) =>
      selected.map((author) =>
        author.id === id ? { ...author, [field]: value } : author,
      ),
    );

  useEffect(() => {
    Promise.all([
      getAuthors().then(setPotentialAuthors),
      getDocumentTypes().then(setDocumentTypes),
      getSubjects().then(setSubjects),
    ]).finally(() => setLoading(false));
  }, []);

  const handleChangeTitle = ({
    target: { value },
  }: {
    target: { value: string };
  }) => setTitle(value);

  const focusField = (field: keyof SubmissionErrors) => {
    const blankAuthor =
      field === "authors" ? authors.find(({ name }) => !name.trim()) : null;
    const element = document.getElementById(
      blankAuthor ? authorNameId(blankAuthor.id) : FIELD_IDS[field],
    );
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: "center", behavior: "smooth" });
    if (field === "file" || blankAuthor) element?.click();
  };

  const handleSubmit = () => {
    clearToasts();
    const sanitizedTitle = sanitizeTitle(title);
    if (sanitizedTitle !== title) setTitle(sanitizedTitle);
    const submissionErrors = validateSubmission({
      title: sanitizedTitle,
      authors,
      documentType,
      otherDocType,
      subject,
      otherSubject,
      file,
      dueDate,
      conferenceDate,
    });
    setErrors(submissionErrors);
    const invalidFields = Object.keys(
      submissionErrors,
    ) as (keyof SubmissionErrors)[];
    if (invalidFields.length) {
      return addToast(
        "error",
        <>
          The following issues need to be resolved before submitting the
          document:
          <ul className="mb-0">
            {invalidFields.map((field) => (
              <li key={field}>
                <a
                  href={`#${FIELD_IDS[field]}`}
                  className="alert-link"
                  onClick={(event) => {
                    event.preventDefault();
                    clearToasts();
                    focusField(field);
                  }}
                >
                  {submissionErrors[field]}
                </a>
              </li>
            ))}
          </ul>
        </>,
      );
    }
    if (!documentType || !subject || !file) return;
    setSubmitting(true);
    submitDocument({
      title: sanitizedTitle,
      authors,
      documentType,
      otherDocType,
      subject,
      otherSubject,
      file,
      dueDate,
      wbs,
      availability,
      conferenceName,
      conferenceLocation,
      conferenceDate,
      presenter,
      notes,
    }).then(
      () => {
        addToast(
          "success",
          <RedirectCountdown deadline={Date.now() + REDIRECT_DELAY_MS} />,
        );
        clearDraft();
        setTimeout(() => navigateTo(ROUTES.ROOT), REDIRECT_DELAY_MS);
      },
      (error: SubmissionError) => {
        addToast(
          "error",
          `Submission failed${error.status ? ` (HTTP ${error.status})` : ""}: ${error.message}`,
        );
        setSubmitting(false);
      },
    );
  };

  const handleClear = () => {
    clearToasts();
    setErrors({});
    setTitle("");
    setAuthors(currentUser ? [currentUser] : []);
    setDocumentType(null);
    setOtherDocType("");
    setSubject(null);
    setOtherSubject("");
    setFile(null);
    setDueDate("");
    setWbs("");
    setAvailability("");
    setConferenceName("");
    setConferenceLocation("");
    setConferenceDate("");
    setPresenter("");
    setNotes("");
  };

  const availableAuthors = potentialAuthors.filter(
    ({ id }) => !authors.some((author) => author.id === id),
  );

  const addBlankAuthor = () =>
    setAuthors((selected) => [
      ...selected,
      {
        id: Math.min(0, ...selected.map(({ id }) => id)) - 1,
        name: "",
        affiliation: "",
        phone: "",
        email: "",
      },
    ]);

  const handleChangeAuthors = ({
    target: { value },
  }: {
    target: { value: string };
  }) => {
    if (value === BLANK_AUTHOR_VALUE) return addBlankAuthor();
    const author = potentialAuthors.find(({ id }) => "" + id === value);
    if (author) addAuthor(author);
  };

  return (
    <form className="mb-2">
      <fieldset disabled={submitting}>
        <TextInput
          id={FIELD_IDS.title}
          label="Title"
          required
          isValid={errors.title ? false : undefined}
          value={title}
          onChange={handleChangeTitle}
          onFocus={() => clearError("title")}
        />
        <label className="form-control-label required mt-3">
          Authors <abbr title="Required">*</abbr>
        </label>
        <div
          className="rounded overflow-hidden"
          style={{
            border: "2px solid",
            borderColor: errors.authors ? "var(--bs-danger)" : "transparent",
          }}
        >
          <table className="table mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Affiliation</th>
                <th>Phone</th>
                <th>Email</th>
                <th style={{ width: "1%" }} />
              </tr>
            </thead>
            <tbody>
              {loading && !hasDraft && !authors.length ? (
                <tr>
                  {AUTHOR_FIELDS.map((field) => (
                    <EditableCell key={field} loading />
                  ))}
                  <td />
                </tr>
              ) : (
                authors.map((author, index) => (
                  <tr key={author.id}>
                    {AUTHOR_FIELDS.map((field) => (
                      <EditableCell
                        key={field}
                        id={
                          field === "name" ? authorNameId(author.id) : undefined
                        }
                        value={author[field]}
                        placeholder={field === "name" ? "<Click To Edit>" : ""}
                        disabled={submitting}
                        isValid={
                          field === "name" &&
                          errors.authors &&
                          !author.name.trim()
                            ? false
                            : undefined
                        }
                        onClick={() => clearError("authors")}
                        onSave={(value) =>
                          updateAuthor(author.id, field, value)
                        }
                      />
                    ))}
                    <td
                      className="p-0 align-middle text-center"
                      style={{ whiteSpace: "nowrap" }}
                    >
                      <Button
                        className="btn-sm btn-outline-secondary border-0"
                        icon={ICONS.UP}
                        title=""
                        disabled={index === 0}
                        onClick={() => moveAuthor(index, -1)}
                      />
                      <Button
                        className="btn-sm btn-outline-secondary border-0"
                        icon={ICONS.DOWN}
                        title=""
                        disabled={index === authors.length - 1}
                        onClick={() => moveAuthor(index, 1)}
                      />
                      <Button
                        className="btn-sm btn-outline-danger border-0"
                        icon={ICONS.TRASH}
                        title=""
                        onClick={() => removeAuthor(author.id)}
                      />
                    </td>
                  </tr>
                ))
              )}
              <tr>
                <td colSpan={5} className="p-0">
                  <Dropdown
                    id={FIELD_IDS.authors}
                    loading={loading}
                    placeholder={`Add ${authors.length ? "another" : "an"} author ...`}
                    options={[
                      ...mapUsersToDropdownOptions(availableAuthors),
                      {
                        label: "Blank author (not in the system) ...",
                        value: BLANK_AUTHOR_VALUE,
                      },
                    ]}
                    onChange={handleChangeAuthors}
                    onFocus={() => clearError("authors")}
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div
          className={`text-danger small mb-3 ${errors.authors ? "" : "invisible"}`}
          style={{ minHeight: "1.5em" }}
        >
          {errors.authors || " "}
        </div>
        <div className="container-fluid px-0">
          <div className="row">
            <div className="col-md-6 d-flex">
              <fieldset className="border rounded p-3 flex-grow-1">
                <legend className="float-none w-auto fs-6 px-2 mb-0">
                  Document
                </legend>
                <div className="row">
                  <div className="col-md-6">
                    <Dropdown
                      id={FIELD_IDS.documentType}
                      loading={loading}
                      label="Document Type"
                      required
                      isValid={errors.documentType ? false : undefined}
                      onFocus={() => clearError("documentType")}
                      placeholder="Select document type ..."
                      options={documentTypes}
                      value={documentType?.value ?? ""}
                      onChange={({ target: { value } }) =>
                        setDocumentType(
                          documentTypes.find((type) => type.value === value) ??
                            null,
                        )
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <TextInput
                      id={FIELD_IDS.otherDocType}
                      label=" "
                      disabled={!isOtherType}
                      isValid={errors.otherDocType ? false : undefined}
                      onFocus={() => clearError("otherDocType")}
                      placeholder={isOtherType ? "Specify document type" : ""}
                      value={otherDocType}
                      onChange={({ target: { value } }) =>
                        setOtherDocType(value)
                      }
                    />
                  </div>
                </div>
                <div className="row">
                  <div className="col-md-6">
                    <Dropdown
                      id={FIELD_IDS.subject}
                      loading={loading}
                      label="Subject Category"
                      required
                      isValid={errors.subject ? false : undefined}
                      onFocus={() => clearError("subject")}
                      placeholder="Select subject ..."
                      options={mapSubjectsToDropdownOptions(subjects)}
                      value={subject ? "" + subject.id : ""}
                      onChange={({ target: { value } }) =>
                        setSubject(
                          subjects.find(({ id }) => "" + id === value) ?? null,
                        )
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <TextInput
                      id={FIELD_IDS.otherSubject}
                      label=" "
                      disabled={!isOtherSubject}
                      isValid={errors.otherSubject ? false : undefined}
                      onFocus={() => clearError("otherSubject")}
                      placeholder={
                        isOtherSubject ? "Specify subject category" : ""
                      }
                      value={otherSubject}
                      onChange={({ target: { value } }) =>
                        setOtherSubject(value)
                      }
                    />
                  </div>
                </div>
              </fieldset>
            </div>
            <div className="col-md-6 d-flex">
              <fieldset className="border rounded p-3 flex-grow-1">
                <legend className="float-none w-auto fs-6 px-2 mb-0">
                  Conference
                </legend>
                <div className="row">
                  <div className="col-md-6">
                    <TextInput
                      label="Conference Name"
                      value={conferenceName}
                      onChange={({ target: { value } }) =>
                        setConferenceName(value)
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <TextInput
                      id={FIELD_IDS.conferenceDate}
                      label="Conference Date"
                      type="date"
                      isValid={errors.conferenceDate ? false : undefined}
                      onFocus={() => clearError("conferenceDate")}
                      value={conferenceDate}
                      onChange={({ target: { value } }) =>
                        setConferenceDate(value)
                      }
                    />
                  </div>
                </div>
                <div className="row">
                  <div className="col-md-6">
                    <TextInput
                      label="Conference Location"
                      value={conferenceLocation}
                      onChange={({ target: { value } }) =>
                        setConferenceLocation(value)
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <TextInput
                      label="Presenter"
                      value={presenter}
                      onChange={({ target: { value } }) => setPresenter(value)}
                    />
                  </div>
                </div>
              </fieldset>
            </div>
          </div>
          <div className="row mt-3">
            <div className="col-md-4">
              <Dropdown
                label="Availability"
                placeholder="Select availability ..."
                options={AVAILABILITY_TYPES}
                value={availability}
                onChange={({ target: { value } }) => setAvailability(value)}
              />
            </div>
            <div className="col-md-4">
              <TextInput
                label="WBS"
                value={wbs}
                onChange={({ target: { value } }) => setWbs(value)}
              />
            </div>
            <div className="col-md-4">
              <TextInput
                id={FIELD_IDS.dueDate}
                label="Due Date"
                type="date"
                isValid={errors.dueDate ? false : undefined}
                onFocus={() => clearError("dueDate")}
                value={dueDate}
                onChange={({ target: { value } }) => setDueDate(value)}
              />
            </div>
          </div>
          <div className="row mt-3">
            <div className="col-12">
              <TextArea
                label="Notes"
                value={notes}
                onChange={({ target: { value } }) => setNotes(value)}
              />
            </div>
          </div>
          <div className="row mt-3">
            <div className="col-12">
              <FileDrop
                id={FIELD_IDS.file}
                label="File"
                required
                disabled={submitting}
                isValid={errors.file ? false : undefined}
                file={file}
                onChange={setFile}
                onClick={() => clearError("file")}
              />
            </div>
          </div>
        </div>
        {children}
        <div className="d-flex justify-content-center gap-3 mt-3">
          <Button
            title="Submit"
            className="btn-primary"
            style={{ width: "20%" }}
            disabled={loading || submitting}
            onClick={handleSubmit}
          />
          <Button
            title="Clear"
            className="btn-secondary"
            style={{ width: "20%" }}
            disabled={loading || submitting}
            onClick={handleClear}
          />
        </div>
      </fieldset>
    </form>
  );
};
