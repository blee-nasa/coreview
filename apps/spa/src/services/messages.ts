export const longestText = (...texts: string[]) =>
  texts.reduce((longest, text) => text.length > longest.length ? text : longest, "");

export const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

export const withErrorDetail = (summary: string, error: unknown, separator = ": ") =>
  error instanceof Error && error.message ? `${summary}${separator}${error.message}` : summary;
