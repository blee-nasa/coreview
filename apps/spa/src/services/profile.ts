import type { components } from "./api";
import { requestJson } from "./request";

export type Profile = components["schemas"]["Profile"];
export type ProfileUpdate = components["schemas"]["ProfileUpdate"];

export const fetchProfile = () => requestJson<Profile>("GET", "profile");
export const updateProfile = (user: ProfileUpdate, csrfToken: string) =>
  requestJson<Profile>("PATCH", "profile", { body: { user }, csrfToken });
export const cancelAccount = async (csrfToken: string): Promise<void> => {
  await requestJson<null>("DELETE", "profile", { csrfToken });
};