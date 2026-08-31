import { fetchRails } from "../applicationService";

export interface DocumentType {
  value: string;
  label: string;
}

export const getDocumentTypes = (): Promise<DocumentType[]> =>
  fetchRails("/api/document_types", null, { method: "GET" });
