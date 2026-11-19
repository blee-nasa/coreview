import type { components } from "./api";
import type { Author } from "./authors";
import { requestJson } from "./request";

export type DocumentSummary = components["schemas"]["DocumentSummary"];
export type DashboardDocument = components["schemas"]["DashboardDocument"];
export type DocumentDashboard = components["schemas"]["DocumentDashboard"];
export type ArchiveDocument = components["schemas"]["ArchiveDocument"];
export type DocumentArchive = components["schemas"]["DocumentArchive"];
export type NewDocumentOptions = components["schemas"]["NewDocumentOptions"];
export type DocumentDetail = components["schemas"]["DocumentDetail"];
export type AssignableDocument = components["schemas"]["AssignableDocument"];
export type DocumentMutation = components["schemas"]["DocumentMutation"];
export type Revision = components["schemas"]["Revision"];
export type VersionTag = NonNullable<Revision["versionTag"]>;

export interface DocumentMetadata {
  title: string;
  authors: Author[];
  category: string;
  otherDocType: string;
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

export interface DocumentSubmission extends DocumentMetadata {
  subjectId: number;
  file: File;
}

export interface RevisionUpload {
  content: File | null;
  notes: File | null;
  message: string;
}

export const documentCacheKey = (id: number) => `document:${id}`;

export const getNewDocumentOptions = (signal?: AbortSignal) =>
  requestJson<NewDocumentOptions>("GET", "documents/new", { signal });

const isCoReviewUserId = (authorId: number) => authorId > 0;

const metadataFormData = (metadata: DocumentMetadata) => {
  const body = new FormData();
  body.append("title", metadata.title);
  body.append("category", metadata.category);
  body.append("other_doc_type", metadata.otherDocType);
  body.append("other", metadata.otherSubject);
  body.append("date_due", metadata.dueDate);
  body.append("wbs", metadata.wbs);
  body.append("availability", metadata.availability);
  body.append("conference_name", metadata.conferenceName);
  body.append("conference_location", metadata.conferenceLocation);
  body.append("date_conference", metadata.conferenceDate);
  body.append("presenter", metadata.presenter);
  body.append("notes", metadata.notes);
  body.append("authors", JSON.stringify(metadata.authors.map(({ id, name, affiliation, phone, email }) => ({
    name,
    affiliation,
    extension: phone,
    email,
    user_id: isCoReviewUserId(id) ? id : null,
  }))));
  return body;
};

export const createDocument = (submission: DocumentSubmission, csrfToken: string) => {
  const body = metadataFormData(submission);
  body.append("subject_id", String(submission.subjectId));
  body.append("file", submission.file);
  return requestJson<{ id: number }>("POST", "documents", { body, csrfToken });
};

export const updateDocument = (id: number, metadata: DocumentMetadata, csrfToken: string) =>
  requestJson<DocumentMutation>("PATCH", `documents/${id}`, { body: metadataFormData(metadata), csrfToken });

export const getDocumentDashboard = (signal?: AbortSignal) =>
  requestJson<DocumentDashboard>("GET", "documents/dashboard", { signal });

export const getDocumentArchive = (filtersAndPageQuery: string, signal?: AbortSignal) =>
  requestJson<DocumentArchive>("GET", `documents/archive${filtersAndPageQuery ? `?${filtersAndPageQuery}` : ""}`, { signal });

export const getDocument = (id: number, signal?: AbortSignal) =>
  requestJson<DocumentDetail>("GET", `documents/${id}`, { signal });

export const approveDocument = (id: number, csrfToken: string) =>
  requestJson<DocumentMutation>("POST", `documents/${id}/approve`, { csrfToken });

export const redactDocument = (id: number, csrfToken: string) =>
  requestJson<DocumentMutation>("PATCH", `documents/${id}/redact`, { csrfToken });

export const uploadRevision = (documentId: number, { content, notes, message }: RevisionUpload, csrfToken: string) => {
  const body = new FormData();
  if (content) body.append("content", content);
  if (notes) body.append("notes", notes);
  body.append("message", message);
  return requestJson<DocumentMutation>("POST", `documents/${documentId}/revisions`, { body, csrfToken });
};

export const tagRevision = (documentId: number, revisionId: number, versionTag: VersionTag | null, csrfToken: string) =>
  requestJson<DocumentMutation>("PATCH", `documents/${documentId}/revisions/${revisionId}`, { body: { versionTag }, csrfToken });

export const deleteDocument = async (id: number, csrfToken: string): Promise<void> => {
  await requestJson<null>("DELETE", `documents/${id}`, { csrfToken });
};

export const getDocuments = (signal?: AbortSignal) =>
  requestJson<DocumentSummary[]>("GET", "documents", { signal });

export const getImportSources = (signal?: AbortSignal) =>
  requestJson<DocumentSummary[]>("GET", "documents/import_sources", { signal });

export const getAssignableDocuments = (signal?: AbortSignal) =>
  requestJson<AssignableDocument[]>("GET", "documents/assignable", { signal });
