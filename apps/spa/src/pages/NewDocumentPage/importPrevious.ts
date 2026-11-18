import type { NewDocumentDraft } from "../../components/DocumentForm/draft";

export const IMPORT_GROUPS = {
  TITLE: ["title"],
  AUTHORS: ["authors"],
  DOCUMENT: ["category", "otherDocType", "subjectId", "otherSubject"],
  CONFERENCE: ["conferenceName", "conferenceLocation", "conferenceDate", "presenter"],
  DETAILS: ["availability", "wbs", "dueDate", "notes"],
} as const;

export type ImportGroup = keyof typeof IMPORT_GROUPS;
export type ImportSelection = Record<ImportGroup, boolean>;
export const IMPORT_GROUP_KEYS = Object.keys(IMPORT_GROUPS) as ImportGroup[];

export const defaultImportSelection = (draft: NewDocumentDraft, currentUserId?: number): ImportSelection => {
  const selection = Object.fromEntries(IMPORT_GROUP_KEYS.map((group) => [group, !IMPORT_GROUPS[group].some((field) => {
    const value = draft[field];
    return typeof value === "string" ? value.trim().length > 0 : value.length > 0;
  })])) as ImportSelection;
  if (draft.authors.length === 1 && draft.authors[0].id === currentUserId) selection.AUTHORS = true;
  return selection;
};

export const mergeImportedDraft = (
  current: NewDocumentDraft,
  source: NewDocumentDraft,
  selection: ImportSelection,
): NewDocumentDraft => {
  const next = { ...current };
  for (const group of IMPORT_GROUP_KEYS) {
    if (!selection[group]) continue;
    for (const field of IMPORT_GROUPS[group]) {
      Object.assign(next, { [field]: field === "authors" ? source.authors.map((author) => ({ ...author })) : source[field] });
    }
  }
  return next;
};