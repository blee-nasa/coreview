import { apiUrl } from "./paths";
import { HttpError } from "./HttpError";
import type { components } from "./api";

export type Invitation = components["schemas"]["Invitation"];
export type InvitationOptions = components["schemas"]["InvitationOptions"];

export const getInvitationOptions = async (signal?: AbortSignal): Promise<InvitationOptions> => {
  const response = await fetch(apiUrl("invitations/new"), { signal, headers: { Accept: "application/json" } });
  if (response.status === 401) throw new HttpError(response.status, "Unauthorized");
  const body = await response.json();
  if (!response.ok) throw new HttpError(response.status, body.error);
  return body;
};

export const createInvitation = async (user: Invitation, csrfToken: string): Promise<void> => {
  const response = await fetch(apiUrl("invitations"), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ user }),
  });
  if (response.status === 401) throw new HttpError(response.status, "Unauthorized");
  if (!response.ok) {
    const body = await response.json();
    throw new HttpError(response.status, body.error);
  }
};