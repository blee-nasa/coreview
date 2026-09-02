import { apiUrl } from "../paths";

export type User = { id: number; name: string };

export function fetchSession(): Promise<User | null> {
  return fetch(apiUrl("session")).then((response) => response.json());
}
