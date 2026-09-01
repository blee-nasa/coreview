import { fetchRails } from "../applicationService";

export interface Author {
  id: number;
  name: string;
  affiliation: string;
  phone: string;
  email: string;
}

export const getAuthors = (): Promise<Author[]> =>
  fetchRails("/api/authors", null, { method: "GET" });
