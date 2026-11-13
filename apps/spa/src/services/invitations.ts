import { requestJson } from "./request";
import type { components } from "./api";

export type Invitation = components["schemas"]["Invitation"];
export type InvitationOptions = components["schemas"]["InvitationOptions"];

export const getInvitationOptions = (signal?: AbortSignal) =>
  requestJson<InvitationOptions>("GET", "invitations/new", { signal });

export const createInvitation = async (user: Invitation, csrfToken: string): Promise<void> => {
  await requestJson<null>("POST", "invitations", { body: { user }, csrfToken });
};