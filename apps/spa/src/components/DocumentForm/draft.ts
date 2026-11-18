import type { Author, DocumentDetail, NewDocumentOptions } from "@services";

export interface NewDocumentDraft {
  title: string;
  authors: Author[];
  category: string;
  otherDocType: string;
  subjectId: string;
  otherSubject: string;
  file: File | null;
  dueDate: string;
  wbs: string;
  availability: string;
  conferenceName: string;
  conferenceLocation: string;
  conferenceDate: string;
  presenter: string;
  notes: string;
}

export type DraftField = keyof NewDocumentDraft;
export type DraftChange = <K extends DraftField>(field: K, value: NewDocumentDraft[K]) => void;

export const OTHER_CATEGORY = "Other";
export const OTHER_SUBJECT = "Other";

export const findSubject = (subjects: NewDocumentOptions["subjects"], subjectId: string) =>
  subjects.find(({ id }) => String(id) === subjectId);

export const withUnusedOtherFieldsCleared = (draft: NewDocumentDraft, subjectName: string | undefined): NewDocumentDraft => ({
  ...draft,
  otherDocType: draft.category === OTHER_CATEGORY ? draft.otherDocType.trim() : "",
  otherSubject: subjectName === OTHER_SUBJECT ? draft.otherSubject.trim() : "",
});

export const emptyDraft = (authors: Author[] = []): NewDocumentDraft => ({
  title: "",
  authors,
  category: "",
  otherDocType: "",
  subjectId: "",
  otherSubject: "",
  file: null,
  dueDate: "",
  wbs: "",
  availability: "",
  conferenceName: "",
  conferenceLocation: "",
  conferenceDate: "",
  presenter: "",
  notes: "",
});

export const draftFromDetail = (detail: DocumentDetail): NewDocumentDraft => ({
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
