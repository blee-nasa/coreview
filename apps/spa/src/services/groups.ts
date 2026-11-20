import type { components } from "./api";
import { requestJson } from "./request";

export type ManagedGroup = components["schemas"]["ManagedGroup"];
export type ManagedGroupList = components["schemas"]["ManagedGroupList"];
export type ManagedGroupUpdate = components["schemas"]["ManagedGroupUpdate"];
export type ManagedGroupMutation = components["schemas"]["ManagedGroupMutation"];

export const getManagedGroups = (signal?: AbortSignal) =>
  requestJson<ManagedGroupList>("GET", "groups", { signal });

export const createGroup = (group: Required<ManagedGroupUpdate>, csrfToken: string) =>
  requestJson<ManagedGroupMutation>("POST", "groups", { body: { group }, csrfToken });

export const updateGroup = (id: number, group: ManagedGroupUpdate, csrfToken: string) =>
  requestJson<ManagedGroupMutation>("PATCH", `groups/${id}`, { body: { group }, csrfToken });

export const deleteGroup = async (id: number, csrfToken: string): Promise<void> => {
  await requestJson<null>("DELETE", `groups/${id}`, { csrfToken });
};
