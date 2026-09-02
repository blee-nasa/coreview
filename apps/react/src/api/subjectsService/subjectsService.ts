import { fetchRails } from "../applicationService";

export interface Subject {
  id: number;
  name: string;
}

export const getSubjects = (): Promise<Subject[]> =>
  fetchRails("/api/subjects", null, { method: "GET" });

export const mapSubjectToDropdownOption = ({ id, name }: Subject) => ({
  label: name,
  value: "" + id,
});

export const mapSubjectsToDropdownOptions = (subjects: Subject[]) =>
  subjects.map(mapSubjectToDropdownOption);
