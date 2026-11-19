import type { components } from "./api";
import { requestJson } from "./request";

export type Assignment = components["schemas"]["Assignment"];
export type AssignmentUpdate = components["schemas"]["AssignmentUpdate"];
export type AssignmentMutation = components["schemas"]["AssignmentMutation"];
export type AssignmentUser = Assignment["users"][number];

export const assignmentCacheKey = (documentId: number) => `assignment:${documentId}`;

export const getAssignment = (documentId: number, signal?: AbortSignal) =>
  requestJson<Assignment>("GET", `documents/${documentId}/assignment`, { signal });

export const updateAssignment = (documentId: number, body: AssignmentUpdate, csrfToken: string) =>
  requestJson<AssignmentMutation>("PUT", `documents/${documentId}/assignment`, { body, csrfToken });
