import { Author, DocumentType, Subject } from "@api";

export interface SubmissionValues {
  title: string;
  authors: Author[];
  documentType: DocumentType | null;
  otherDocType: string;
  subject: Subject | null;
  otherSubject: string;
  file: File | null;
  dueDate: string;
  conferenceDate: string;
}

export type SubmissionErrors = Partial<Record<keyof SubmissionValues, string>>;

export const TITLE_MAX_LENGTH = 500;

export const sanitizeTitle = (title: string) =>
  title
    .replace(/[\p{Cc}\p{Cf}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();

const today = () => new Date().toLocaleDateString("en-CA");

export const validateSubmission = (
  values: SubmissionValues,
): SubmissionErrors => {
  const errors: SubmissionErrors = {};

  if (!sanitizeTitle(values.title)) {
    errors.title = "Title is required.";
  } else if (sanitizeTitle(values.title).length > TITLE_MAX_LENGTH) {
    errors.title = `Title must be ${TITLE_MAX_LENGTH} characters or fewer.`;
  }

  if (!values.authors.length) {
    errors.authors = "At least one author is required.";
  } else if (values.authors.some(({ name }) => !name.trim())) {
    errors.authors = "Every author needs a name.";
  }

  if (!values.documentType) {
    errors.documentType = "Document type is required.";
  } else if (
    values.documentType.value === "Other" &&
    !values.otherDocType.trim()
  ) {
    errors.otherDocType = "Specify the document type.";
  }

  if (!values.subject) {
    errors.subject = "Subject category is required.";
  } else if (values.subject.name === "Other" && !values.otherSubject.trim()) {
    errors.otherSubject = "Specify the subject category.";
  }

  if (!values.file) {
    errors.file = "A file is required.";
  }

  if (values.dueDate && values.dueDate < today()) {
    errors.dueDate = "Due date cannot be in the past.";
  }

  if (values.conferenceDate && values.conferenceDate < today()) {
    errors.conferenceDate = "Conference date cannot be in the past.";
  }

  return errors;
};
