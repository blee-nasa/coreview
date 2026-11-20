import type { components } from "./api";
import { requestJson } from "./request";

export type ManagedUser = components["schemas"]["ManagedUser"];
export type ManagedUserList = components["schemas"]["ManagedUserList"];
export type ManagedUserUpdate = components["schemas"]["ManagedUserUpdate"];
export type ManagedUserMutation = components["schemas"]["ManagedUserMutation"];

export const getManagedUsers = (signal?: AbortSignal) =>
  requestJson<ManagedUserList>("GET", "users", { signal });

export const updateManagedUser = (id: number, user: ManagedUserUpdate, csrfToken: string) =>
  requestJson<ManagedUserMutation>("PATCH", `users/${id}`, { body: { user }, csrfToken });

export const deleteManagedUser = async (id: number, csrfToken: string): Promise<void> => {
  await requestJson<null>("DELETE", `users/${id}`, { csrfToken });
};
