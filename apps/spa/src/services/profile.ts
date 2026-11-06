import { apiUrl } from "./paths";
import type { components } from "./api";

export type Profile = components["schemas"]["Profile"];
export type ProfileUpdate = components["schemas"]["ProfileUpdate"];

const requestProfile = async (method: string, csrfToken?: string, user?: ProfileUpdate): Promise<Profile | null> => {
  const response = await fetch(apiUrl("profile"), {
    method,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
    },
    ...(user ? { body: JSON.stringify({ user }) } : {}),
  });
  if (response.status === 204) return null;
  const body = await response.json();
  if (!response.ok) throw new Error(body.error);
  return body;
};

export const fetchProfile = async (): Promise<Profile> => (await requestProfile("GET"))!;
export const updateProfile = async (user: ProfileUpdate, csrfToken: string): Promise<Profile> =>
  (await requestProfile("PATCH", csrfToken, user))!;
export const cancelAccount = async (csrfToken: string): Promise<void> => {
  await requestProfile("DELETE", csrfToken);
};