export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "HttpError";
  }
}

export const isUnauthorized = (error: unknown) => error instanceof HttpError && error.status === 401;