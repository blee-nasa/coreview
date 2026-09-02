import React, { useEffect, useState } from "react";

import { Author, DocumentType, getSession, Subject } from "@api";
import {
  DocumentInformation,
  ReactComponent,
  SectionInfoHeader,
  ToastProvider,
} from "@components";

import { SubmitDocumentForm } from "./components";

const DRAFT_STORAGE_KEY = "coreview.submit-document-draft";
const DRAFT_TTL_MS = 2 * 60 * 60 * 1000;

interface Draft {
  savedAt: number;
  title: string;
  authors: Author[];
  documentType: DocumentType | null;
  otherDocType: string;
  subject: Subject | null;
  otherSubject: string;
  dueDate: string;
  wbs: string;
  availability: string;
  conferenceName: string;
  conferenceLocation: string;
  conferenceDate: string;
  presenter: string;
  notes: string;
}

const loadDraft = (): Draft | null => {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const draft: Draft = JSON.parse(raw);
    return Date.now() - draft.savedAt > DRAFT_TTL_MS ? null : draft;
  } catch {
    return null;
  }
};

const saveDraft = (draft: Draft) => {
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    return;
  }
};

const clearDraft = () => {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    return;
  }
};

const SubmitDocumentComponent = () => {
  const [draft] = useState(loadDraft);
  const [authors, setAuthors] = useState<Author[]>(draft?.authors ?? []);
  const [title, setTitle] = useState(draft?.title ?? "");
  const [documentType, setDocumentType] = useState<DocumentType | null>(
    draft?.documentType ?? null,
  );
  const [otherDocType, setOtherDocType] = useState(draft?.otherDocType ?? "");
  const [subject, setSubject] = useState<Subject | null>(
    draft?.subject ?? null,
  );
  const [otherSubject, setOtherSubject] = useState(draft?.otherSubject ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [dueDate, setDueDate] = useState(draft?.dueDate ?? "");
  const [wbs, setWbs] = useState(draft?.wbs ?? "");
  const [availability, setAvailability] = useState(draft?.availability ?? "");
  const [conferenceName, setConferenceName] = useState(
    draft?.conferenceName ?? "",
  );
  const [conferenceLocation, setConferenceLocation] = useState(
    draft?.conferenceLocation ?? "",
  );
  const [conferenceDate, setConferenceDate] = useState(
    draft?.conferenceDate ?? "",
  );
  const [presenter, setPresenter] = useState(draft?.presenter ?? "");
  const [notes, setNotes] = useState(draft?.notes ?? "");
  const [currentUser, setCurrentUser] = useState<Author | null>(null);

  useEffect(() => {
    getSession().then((user) => {
      if (!user) return;
      setCurrentUser(user);
      if (draft) return;
      setAuthors((selected) =>
        selected.some(({ id }) => id === user.id)
          ? selected
          : [user, ...selected],
      );
    });
  }, [draft]);

  useEffect(() => {
    saveDraft({
      savedAt: Date.now(),
      title,
      authors,
      documentType,
      otherDocType,
      subject,
      otherSubject,
      dueDate,
      wbs,
      availability,
      conferenceName,
      conferenceLocation,
      conferenceDate,
      presenter,
      notes,
    });
  }, [
    title,
    authors,
    documentType,
    otherDocType,
    subject,
    otherSubject,
    dueDate,
    wbs,
    availability,
    conferenceName,
    conferenceLocation,
    conferenceDate,
    presenter,
    notes,
  ]);

  const documentTypeLabel =
    documentType?.value === "Other"
      ? otherDocType || documentType.label
      : documentType?.label;

  const subjectLabel =
    subject?.name === "Other" ? otherSubject || subject.name : subject?.name;

  return (
    <ReactComponent>
      <SectionInfoHeader
        title="Submit new document"
        helpLink="create_document.html"
      />
      <SubmitDocumentForm
        currentUser={currentUser}
        hasDraft={!!draft}
        clearDraft={clearDraft}
        titleHook={[title, setTitle]}
        authorsHook={[authors, setAuthors]}
        documentTypeHook={[documentType, setDocumentType]}
        otherDocTypeHook={[otherDocType, setOtherDocType]}
        subjectHook={[subject, setSubject]}
        otherSubjectHook={[otherSubject, setOtherSubject]}
        fileHook={[file, setFile]}
        dueDateHook={[dueDate, setDueDate]}
        wbsHook={[wbs, setWbs]}
        availabilityHook={[availability, setAvailability]}
        conferenceNameHook={[conferenceName, setConferenceName]}
        conferenceLocationHook={[conferenceLocation, setConferenceLocation]}
        conferenceDateHook={[conferenceDate, setConferenceDate]}
        presenterHook={[presenter, setPresenter]}
        notesHook={[notes, setNotes]}
      >
        <div className="border rounded-lg border-gray-300 bg-gray-50 p-4 mt-4">
          <DocumentInformation
            title={title}
            authorList={authors}
            documentType={documentTypeLabel}
            subjectCategory={subjectLabel}
            dueDate={dueDate || null}
            notes={notes || null}
            fileName={file?.name}
            wbs={wbs}
            availability={availability}
            conferenceName={conferenceName}
            conferenceLocation={conferenceLocation}
            conferenceDate={conferenceDate}
            presenter={presenter}
          />
        </div>
      </SubmitDocumentForm>
    </ReactComponent>
  );
};

export const SubmitDocumentView = () => (
  <ToastProvider>
    <SubmitDocumentComponent />
  </ToastProvider>
);
