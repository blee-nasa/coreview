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
  Subject,
} from "@api";
import { Button, Dropdown, FileDrop, TextArea, TextInput } from "@components";

import { EditableCell } from "./EditableCell";

const AUTHOR_FIELDS = ["name", "affiliation", "phone", "email"] as const;

const BLANK_AUTHOR_VALUE = "blank";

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
  children?: React.ReactNode;
}

// const validateSubmission = () => {
// TODO: Require Subject
// TODO: Require Title
// TODO: Require at least one author
// TODO: Require a file
// TODO: Require a document type
// TODO: Title max 500 chars; sanitize (strip non-printables, squeeze spaces)
// TODO: Require otherDocType when documentType is "Other"
// TODO: Require otherSubject when subject is "Other"
// TODO: Due date, if set, cannot be in the past (optional otherwise)
// TODO: Conference date, if set, cannot be in the past
// };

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

  const handleClear = () => {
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
      <TextInput
        label="Title"
        required
        value={title}
        onChange={handleChangeTitle}
      />
      <table className="table">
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
          {loading ? (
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
                    value={author[field]}
                    placeholder={field === "name" ? "<Click To Edit>" : ""}
                    onSave={(value) => updateAuthor(author.id, field, value)}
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
                disabled={loading}
                placeholder={
                  loading
                    ? ""
                    : `Add ${authors.length ? "another" : "an"} author ...`
                }
                options={[
                  ...mapUsersToDropdownOptions(availableAuthors),
                  {
                    label: "Blank author (not in the system) ...",
                    value: BLANK_AUTHOR_VALUE,
                  },
                ]}
                onChange={handleChangeAuthors}
              />
            </td>
          </tr>
        </tbody>
      </table>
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
                    disabled={loading}
                    label="Document Type"
                    required
                    placeholder={loading ? "" : "Select document type ..."}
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
                    label=" "
                    disabled={!isOtherType}
                    placeholder={isOtherType ? "Specify document type" : ""}
                    value={otherDocType}
                    onChange={({ target: { value } }) => setOtherDocType(value)}
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-md-6">
                  <Dropdown
                    disabled={loading}
                    label="Subject Category"
                    required
                    placeholder={loading ? "" : "Select subject ..."}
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
                    label=" "
                    disabled={!isOtherSubject}
                    placeholder={
                      isOtherSubject ? "Specify subject category" : ""
                    }
                    value={otherSubject}
                    onChange={({ target: { value } }) => setOtherSubject(value)}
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
                    label="Conference Date"
                    type="date"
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
              label="Due Date"
              type="date"
              value={dueDate}
              onChange={({ target: { value } }) => setDueDate(value)}
            />
          </div>
        </div>
        <div className="row">
          <div className="col-12">
            <TextArea
              label="Notes"
              value={notes}
              onChange={({ target: { value } }) => setNotes(value)}
            />
          </div>
        </div>
        <div className="row mt-2">
          <div className="col-12">
            <FileDrop label="File" required file={file} onChange={setFile} />
          </div>
        </div>
      </div>
      {children}
      <div className="d-flex justify-content-center gap-3 mt-3">
        <Button
          title="Submit"
          className="btn-primary"
          style={{ width: "20%" }}
          onClick={() => console.log("submit")}
        />
        <Button
          title="Clear"
          className="btn-secondary"
          style={{ width: "20%" }}
          onClick={handleClear}
        />
      </div>
    </form>
  );
};
