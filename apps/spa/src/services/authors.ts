import type { components } from "./api";
import { requestJson } from "./request";

export type Author = components["schemas"]["Author"];

export const getAuthors = (signal?: AbortSignal) => requestJson<Author[]>("GET", "authors", { signal });
