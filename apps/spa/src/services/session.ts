import type { components } from "./api";
import { apiUrl } from "./paths";
export type User = {
    id: number;
    name: string;
};
export type Credentials = Omit<components["schemas"]["Credentials"], "rememberMe"> & { rememberMe?: boolean };
/** A non-2xx response from the session endpoint, carrying the HTTP status and the body's error message. */
export class SessionError extends Error {
    status: number;
    constructor(status: number, message: string) {
        super(message);
        this.name = "SessionError";
        this.status = status;
    }
}
export const fetchSession = (): Promise<User | null> => {
    return fetch(apiUrl("session")).then((response) => response.json());
};
export const destroySession = async (): Promise<void> => {
    const response = await fetch(apiUrl("session"), { method: "DELETE" });
    if (!response.ok) {
        const body = await response.json();
        throw new SessionError(response.status, body.error);
    }
};
export const createSession = async (credentials: Credentials): Promise<User> => {
    const response = await fetch(apiUrl("session"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
    });
    const body = await response.json();
    if (!response.ok)
        throw new SessionError(response.status, body.error);
    return body;
};
