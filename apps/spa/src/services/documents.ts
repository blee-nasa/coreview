import type { components } from "./api";
import { apiUrl } from "./paths";

export type DocumentSummary = components["schemas"]["DocumentSummary"];

export const getDocuments = async (signal?: AbortSignal): Promise<DocumentSummary[]> => {
  const response = await fetch(apiUrl("documents"), { signal });
  if (!response.ok) {
    throw new Error(`GET /api/documents responded ${response.status}`);
  }
  return response.json();
};