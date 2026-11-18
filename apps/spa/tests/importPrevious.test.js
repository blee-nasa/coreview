import { describe, expect, test } from "bun:test";
import { draftFromDetail, emptyDraft } from "../src/components/DocumentForm/draft";
import { defaultImportSelection, IMPORT_GROUP_KEYS, IMPORT_GROUPS, mergeImportedDraft } from "../src/pages/NewDocumentPage/importPrevious";

const all = Object.fromEntries(IMPORT_GROUP_KEYS.map((group) => [group, true]));
const none = Object.fromEntries(IMPORT_GROUP_KEYS.map((group) => [group, false]));
const author = { id: 12, name: "Current author", affiliation: "Team", phone: "123", email: "author@example.test" };

describe("previous document imports", () => {
  test("empty groups default on; whitespace and a selected file do not switch groups off", () => {
    expect(defaultImportSelection({ ...emptyDraft(), title: "  ", file: new File(["new"], "new.pdf") })).toEqual(all);
  });

  test("each populated group defaults off without the current-user exception", () => {
    for (const group of IMPORT_GROUP_KEYS) {
      for (const field of IMPORT_GROUPS[group]) {
        const draft = { ...emptyDraft(), [field]: field === "authors" ? [author] : "existing" };
        expect(defaultImportSelection(draft)).toEqual({ ...all, [group]: false });
      }
    }
  });

  test("a lone current user defaults Authors on without changing other group defaults", () => {
    expect(defaultImportSelection({ ...emptyDraft([author]), title: "Existing title" }, author.id))
      .toEqual({ ...all, TITLE: false });
  });

  test("another author or multiple authors keep Authors off", () => {
    const other = { ...author, id: 34 };
    expect(defaultImportSelection(emptyDraft([other]), author.id).AUTHORS).toBe(false);
    expect(defaultImportSelection(emptyDraft([author, other]), author.id).AUTHORS).toBe(false);
    expect(defaultImportSelection(emptyDraft([{ ...author, id: -author.id }]), author.id).AUTHORS).toBe(false);
    expect(defaultImportSelection(emptyDraft(), author.id).AUTHORS).toBe(true);
  });

  test("each group replaces all its fields and leaves disabled fields untouched", () => {
    const current = Object.fromEntries(Object.keys(emptyDraft()).map((field) => [field, field === "authors" ? [author] : "old"]));
    current.file = new File(["new"], "new.pdf");
    const source = { ...emptyDraft([{ ...author, id: -22, name: "Imported" }]), title: "Previous", dueDate: "2000-01-01", conferenceDate: "2000-01-02" };
    for (const group of IMPORT_GROUP_KEYS) {
      const merged = mergeImportedDraft(current, source, { ...none, [group]: true });
      for (const field of Object.keys(current)) {
        expect(merged[field]).toEqual(IMPORT_GROUPS[group].includes(field) ? source[field] : current[field]);
      }
      expect(merged.file).toBe(current.file);
    }
    expect(mergeImportedDraft(current, source, none)).toEqual(current);
  });

  test("authors keep their order and snapshots without aliasing the source", () => {
    const source = emptyDraft([author, { ...author, id: -3, name: "External" }]);
    const result = mergeImportedDraft(emptyDraft(), source, all);
    expect(result.authors).toEqual(source.authors);
    result.authors[0].name = "Changed";
    expect(source.authors[0].name).toBe("Current author");
  });

  test("detail mapping normalizes nulls, preserves dates, and uses user IDs or negative historical IDs", () => {
    const result = draftFromDetail({
      title: "Previous", category: "Other", otherDocType: "Custom", subjectId: 7, otherSubject: "Topic",
      dueDate: "2000-01-01", conferenceDate: "2000-01-02", notes: null,
      authors: [{ ...author, id: 50, userId: 12 }, { id: 51, userId: null, name: "External", affiliation: null, phone: null, email: null }],
    });
    expect(result.authors.map(({ id }) => id)).toEqual([12, -51]);
    expect(result.authors[1]).toEqual({ id: -51, name: "External", affiliation: "", phone: "", email: "" });
    expect(result.subjectId).toBe("7");
    expect(result.notes).toBe("");
    expect(result.dueDate).toBe("2000-01-01");
    expect(result.conferenceDate).toBe("2000-01-02");
    expect(result.file).toBeNull();
  });
});