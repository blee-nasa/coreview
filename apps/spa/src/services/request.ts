import { apiUrl } from "./paths";
import { HttpError } from "./HttpError";

interface RequestOptions {
  body?: FormData | object;
  csrfToken?: string;
  signal?: AbortSignal;
}

export const requestJson = async <T>(method: string, endpoint: string, { body, csrfToken, signal }: RequestOptions = {}): Promise<T> => {
  const json = body !== undefined && !(body instanceof FormData);
  const response = await fetch(apiUrl(endpoint), {
    method,
    signal,
    headers: {
      Accept: "application/json",
      ...(json ? { "Content-Type": "application/json" } : {}),
      ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
    },
    body: json ? JSON.stringify(body) : body as FormData | undefined,
  });
  const result = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw new HttpError(response.status, result?.error ?? `${method} /api/${endpoint} responded ${response.status}`);
  }
  return result as T;
};
