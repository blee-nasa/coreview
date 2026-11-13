import type { NewDocumentOptions } from "@services";
import { OTHER_CATEGORY, OTHER_SUBJECT, type NewDocumentDraft } from "./draft";
import DOCUMENT_FORM_CONFIG from "./DocumentForm.json";

const MESSAGES = DOCUMENT_FORM_CONFIG.VALIDATION;
const TITLE_MAX_LENGTH = 500;

export type DraftErrors = Partial<Record<"title" | "authors" | "category" | "otherDocType" | "subjectId" | "otherSubject" | "file" | "dueDate" | "conferenceDate", string>>;

export const sanitizeTitle = (title: string) =>
  title.replace(/[\p{Cc}\p{Cf}]/gu, "").replace(/\s+/g, " ").trim();

const today = () => new Date().toLocaleDateString("en-CA");

interface ValidationRules {
  requireFile?: boolean;
  /** The last saved draft; dates it already had may stay in the past. */
  saved?: NewDocumentDraft;
}

export const validateDraft = (draft: NewDocumentDraft, subjects: NewDocumentOptions["subjects"], { requireFile = true, saved }: ValidationRules = {}): DraftErrors => {
  const errors: DraftErrors = {};
  const title = sanitizeTitle(draft.title);
  if (!title) errors.title = MESSAGES.TITLE_REQUIRED;
  else if (title.length > TITLE_MAX_LENGTH) errors.title = MESSAGES.TITLE_TOO_LONG;

  if (!draft.authors.length) errors.authors = MESSAGES.AUTHORS_REQUIRED;
  else if (draft.authors.some(({ name }) => !name.trim())) errors.authors = MESSAGES.AUTHOR_NAME_REQUIRED;

  if (!draft.category) errors.category = MESSAGES.TYPE_REQUIRED;
  else if (draft.category === OTHER_CATEGORY && !draft.otherDocType.trim()) errors.otherDocType = MESSAGES.OTHER_TYPE_REQUIRED;

  const subject = subjects.find(({ id }) => String(id) === draft.subjectId);
  if (!subject) errors.subjectId = MESSAGES.SUBJECT_REQUIRED;
  else if (subject.name === OTHER_SUBJECT && !draft.otherSubject.trim()) errors.otherSubject = MESSAGES.OTHER_SUBJECT_REQUIRED;

  if (requireFile && !draft.file) errors.file = MESSAGES.FILE_REQUIRED;
  const isNewPastDate = (field: "dueDate" | "conferenceDate") =>
    draft[field] && draft[field] < today() && draft[field] !== saved?.[field];
  if (isNewPastDate("dueDate")) errors.dueDate = MESSAGES.DUE_DATE_PAST;
  if (isNewPastDate("conferenceDate")) errors.conferenceDate = MESSAGES.CONFERENCE_DATE_PAST;
  return errors;
};
