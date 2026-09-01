import { getEnv } from "../applicationService";
import { Author } from "../authorsService";
import { DocumentType } from "../documentTypesService";
import { Subject } from "../subjectsService";

export interface DocumentSubmission {
  title: string;
  authors: Author[];
  documentType: DocumentType;
  otherDocType: string;
  subject: Subject;
  otherSubject: string;
  file: File;
  dueDate: string;
  wbs: string;
  availability: string;
  conferenceName: string;
  conferenceLocation: string;
  conferenceDate: string;
  presenter: string;
  notes: string;
}

export interface SubmissionError {
  status: number | null;
  message: string;
}

export const submitDocument = (
  submission: DocumentSubmission,
): Promise<{ id: number }> => {
  const body = new FormData();
  body.append("title", submission.title);
  body.append("category", submission.documentType.value);
  body.append("other_doc_type", submission.otherDocType);
  body.append("subject_id", "" + submission.subject.id);
  body.append("other", submission.otherSubject);
  body.append("file", submission.file);
  body.append("date_due", submission.dueDate);
  body.append("wbs", submission.wbs);
  body.append("availability", submission.availability);
  body.append("conference_name", submission.conferenceName);
  body.append("conference_location", submission.conferenceLocation);
  body.append("date_conference", submission.conferenceDate);
  body.append("presenter", submission.presenter);
  body.append("notes", submission.notes);
  body.append(
    "authors",
    JSON.stringify(
      submission.authors.map(({ id, name, affiliation, phone, email }) => ({
        name,
        affiliation,
        extension: phone,
        email,
        user_id: id > 0 ? id : null,
      })),
    ),
  );

  const csrfToken = document.querySelector<HTMLMetaElement>(
    'meta[name="csrf-token"]',
  )?.content;

  return fetch(`${getEnv().relativeUrl}/api/documents`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      ...(csrfToken ? { "X-CSRF-Token": csrfToken } : null),
    },
    body,
  }).then(
    async (response) => {
      if (response.ok) return response.json();
      const data = await response.json().catch(() => null);
      throw {
        status: response.status,
        message: data?.error ?? response.statusText,
      } as SubmissionError;
    },
    () => {
      throw { status: null, message: "Network error" } as SubmissionError;
    },
  );
};

export const AVAILABILITY_TYPES = [
  "Publicly Available",
  "ITAR",
  "EAR",
  "SBIR / STTR",
  "Limited Rights Data",
  "Trade Secret",
  "Space Act Agreement",
  "Copyrighted",
  "Subject to NASA Internet publishing guidelines",
  "Document disclosing an invention",
  "SBU",
].map((label) => ({ label, value: label }));

export const REVIEWER_TITLES = {
  INITIAL: {
    DEFAULT: "Branch first reviewer",
    SPACE_RADIATION: "SRG mgmt reviewer",
    METALLIC_MATERIALS: "Metallic metals mgmt reviewer",
    COMPOSITE_MATERIALS: "Composites materials mgmt reviewer",
  },
  FINAL: {
    DEFAULT: "Branch final reviewer",
  },
  COMMITTEE: {
    MEMBER: "Committee member",
    CHAIR: "Committee chair",
  },
};

export const getInitialReviewerTitle = (
  { subject: { name } } = { subject: {} },
) =>
  name
    ? REVIEWER_TITLES.INITIAL[name.toUpperCase()]
    : REVIEWER_TITLES.INITIAL.DEFAULT;

export const getFinalReviewerTitle = (
  { subject: { name } } = { subject: {} },
) =>
  name
    ? REVIEWER_TITLES.FINAL[name.toUpperCase()]
    : REVIEWER_TITLES.FINAL.DEFAULT;
