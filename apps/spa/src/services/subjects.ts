import type { components } from "./api";
import { requestJson } from "./request";

export type ManagedSubject = components["schemas"]["ManagedSubject"];
export type ManagedSubjectList = components["schemas"]["ManagedSubjectList"];
export type ManagedSubjectMutation = components["schemas"]["ManagedSubjectMutation"];
export type ManagedSubjectOrder = components["schemas"]["ManagedSubjectOrder"];

export const getManagedSubjects = (signal?: AbortSignal) =>
  requestJson<ManagedSubjectList>("GET", "subjects/manage", { signal });

export const createSubject = (name: string, csrfToken: string) =>
  requestJson<ManagedSubjectMutation>("POST", "subjects", { body: { subject: { name } }, csrfToken });

export const updateSubject = (id: number, name: string, csrfToken: string) =>
  requestJson<ManagedSubjectMutation>("PATCH", `subjects/${id}`, { body: { subject: { name } }, csrfToken });

export const sortSubjects = (ids: number[], csrfToken: string) =>
  requestJson<ManagedSubjectOrder>("PATCH", "subjects/sort", { body: { ids }, csrfToken });

export const deleteSubject = async (id: number, csrfToken: string): Promise<void> => {
  await requestJson<null>("DELETE", `subjects/${id}`, { csrfToken });
};
