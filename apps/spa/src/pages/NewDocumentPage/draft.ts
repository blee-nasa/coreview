import type { Author } from "@services";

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
