import type { components } from "./api";
import { apiUrl } from "./paths";
import { HttpError } from "./HttpError";

export type Author = components["schemas"]["Author"];

export const getAuthors = async (signal?: AbortSignal): Promise<Author[]> => {
  const response = await fetch(apiUrl("authors"), { signal });
  if (!response.ok) {
    throw new HttpError(response.status, `GET /api/authors responded ${response.status}`);
  }
  return response.json();
};
