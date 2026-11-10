import type { components } from "./api";
import type { Author } from "./authors";
import { apiUrl } from "./paths";
import { HttpError } from "./HttpError";

export type DocumentSummary = components["schemas"]["DocumentSummary"];
export type DashboardDocument = components["schemas"]["DashboardDocument"];
export type DocumentDashboard = components["schemas"]["DocumentDashboard"];
export type ArchiveDocument = components["schemas"]["ArchiveDocument"];
export type DocumentArchive = components["schemas"]["DocumentArchive"];
export type NewDocumentOptions = components["schemas"]["NewDocumentOptions"];

export interface DocumentSubmission {
  title: string;
  authors: Author[];
  category: string;
  otherDocType: string;
  subjectId: number;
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

export const getNewDocumentOptions = async (signal?: AbortSignal): Promise<NewDocumentOptions> => {
  const response = await fetch(apiUrl("documents/new"), { signal });
  if (!response.ok) {
    throw new HttpError(response.status, `GET /api/documents/new responded ${response.status}`);
  }
  return response.json();
};

export const createDocument = async (submission: DocumentSubmission, csrfToken: string): Promise<{ id: number }> => {
  const body = new FormData();
  body.append("title", submission.title);
  body.append("category", submission.category);
  body.append("other_doc_type", submission.otherDocType);
  body.append("subject_id", String(submission.subjectId));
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
  body.append("authors", JSON.stringify(submission.authors.map(({ id, name, affiliation, phone, email }) => ({
    name,
    affiliation,
    extension: phone,
    email,
    user_id: id > 0 ? id : null,
  }))));
  const response = await fetch(apiUrl("documents"), {
    method: "POST",
    headers: { Accept: "application/json", "X-CSRF-Token": csrfToken },
    body,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new HttpError(response.status, result?.error ?? `POST /api/documents responded ${response.status}`);
  }
  return result;
};

export const getDocumentDashboard = async (signal?: AbortSignal): Promise<DocumentDashboard> => {
  const response = await fetch(apiUrl("documents/dashboard"), { signal });
  if (!response.ok) {
    throw new HttpError(response.status, `GET /api/documents/dashboard responded ${response.status}`);
  }
  return response.json();
};

/** `query` is a URL query string of archive filters and page. */
export const getDocumentArchive = async (query: string, signal?: AbortSignal): Promise<DocumentArchive> => {
  const response = await fetch(apiUrl(`documents/archive${query ? `?${query}` : ""}`), { signal });
  if (!response.ok) {
    throw new HttpError(response.status, `GET /api/documents/archive responded ${response.status}`);
  }
  return response.json();
};

export const deleteDocument = async (id: number, csrfToken: string): Promise<void> => {
  const response = await fetch(apiUrl(`documents/${id}`), {
    method: "DELETE",
    headers: { "X-CSRF-Token": csrfToken },
  });
  if (!response.ok) {
    throw new Error(`Unable to delete document (${response.status}).`);
  }
};

export const getDocuments = async (signal?: AbortSignal): Promise<DocumentSummary[]> => {
  const response = await fetch(apiUrl("documents"), { signal });
  if (!response.ok) {
    throw new Error(`GET /api/documents responded ${response.status}`);
  }
  return response.json();
};