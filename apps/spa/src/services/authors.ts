import type { components } from "./api";
import { requestJson } from "./request";

export type Author = components["schemas"]["Author"] & { historicalId?: number };
export type PotentialAuthor = components["schemas"]["PotentialAuthor"];
type AuthorSuggestion = components["schemas"]["AuthorSuggestion"];
export type AuthorChoice = PotentialAuthor & { source?: AuthorSuggestion["source"] };
export type ManagedAuthor = components["schemas"]["ManagedAuthor"];
export type ManagedAuthorList = components["schemas"]["ManagedAuthorList"];
export type ManagedAuthorUpdate = components["schemas"]["ManagedAuthorUpdate"];
export type ManagedAuthorMutation = components["schemas"]["ManagedAuthorMutation"];

export const getManagedAuthors = (signal?: AbortSignal) =>
  requestJson<ManagedAuthorList>("GET", "authors/manage", { signal });

export const updateManagedAuthor = (id: number, author: ManagedAuthorUpdate, csrfToken: string) =>
  requestJson<ManagedAuthorMutation>("PATCH", `authors/${id}`, { body: { author }, csrfToken });

export const deleteManagedAuthor = async (id: number, csrfToken: string): Promise<void> => {
  await requestJson<null>("DELETE", `authors/${id}`, { csrfToken });
};

export const getAuthors = (signal?: AbortSignal) => requestJson<PotentialAuthor[]>("GET", "authors", { signal });
export const getAuthorSuggestions = (signal?: AbortSignal) =>
  requestJson<AuthorSuggestion[]>("GET", "authors/suggestions", { signal });

export const authorFromChoice = ({ id, name, affiliation, phone, email }: PotentialAuthor): Author =>
  ({ id, name, email, affiliation: affiliation ?? "", phone: phone ?? "" });
