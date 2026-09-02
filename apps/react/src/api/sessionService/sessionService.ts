import { fetchRails } from "../applicationService";
import { Author } from "../authorsService";

export const getSession = (): Promise<Author | null> =>
  fetchRails("/api/session", null, { method: "GET" });
