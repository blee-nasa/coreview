import type { components } from "./api";
import { apiUrl } from "./paths";
import { HttpError } from "./HttpError";

export type DocumentSummary = components["schemas"]["DocumentSummary"];
export type DashboardDocument = components["schemas"]["DashboardDocument"];
export type DocumentDashboard = components["schemas"]["DocumentDashboard"];

export const getDocumentDashboard = async (signal?: AbortSignal): Promise<DocumentDashboard> => {
  const response = await fetch(apiUrl("documents/dashboard"), { signal });
  if (!response.ok) {
    throw new HttpError(response.status, `GET /api/documents/dashboard responded ${response.status}`);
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