import type { components } from "./api";
import { requestJson } from "./request";

export type Author = components["schemas"]["Author"] & { historicalId?: number };
export type PotentialAuthor = components["schemas"]["PotentialAuthor"];
type AuthorSuggestion = components["schemas"]["AuthorSuggestion"];
export type AuthorChoice = PotentialAuthor & { source?: AuthorSuggestion["source"] };

export const getAuthors = (signal?: AbortSignal) => requestJson<PotentialAuthor[]>("GET", "authors", { signal });
export const getAuthorSuggestions = (signal?: AbortSignal) =>
  requestJson<AuthorSuggestion[]>("GET", "authors/suggestions", { signal });

export const authorFromChoice = ({ id, name, affiliation, phone, email }: PotentialAuthor): Author =>
  ({ id, name, email, affiliation: affiliation ?? "", phone: phone ?? "" });
