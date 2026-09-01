import React from "react";
import { fireEvent, render } from "@testing-library/react";
import { vi } from "vitest";

import {
  SubmitDocumentForm,
  SubmitDocumentFormProps,
} from "./SubmitDocumentForm";

vi.mock("@api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@api")>()),
  getAuthors: () => Promise.resolve([]),
  getDocumentTypes: () => Promise.resolve([]),
  getSubjects: () => Promise.resolve([]),
}));

const stringHook = (
  value = "",
): [string, React.Dispatch<React.SetStateAction<string>>] => [value, vi.fn()];

const baseProps = (): SubmitDocumentFormProps => ({
  titleHook: stringHook(),
  authorsHook: [[], vi.fn()],
  documentTypeHook: [null, vi.fn()],
  otherDocTypeHook: stringHook(),
  subjectHook: [null, vi.fn()],
  otherSubjectHook: stringHook(),
  fileHook: [null, vi.fn()],
  dueDateHook: stringHook(),
  wbsHook: stringHook(),
  availabilityHook: stringHook(),
  conferenceNameHook: stringHook(),
  conferenceLocationHook: stringHook(),
  conferenceDateHook: stringHook(),
  presenterHook: stringHook(),
  notesHook: stringHook(),
});

describe("<SubmitDocumentForm />", () => {
  it("renders the title and reports changes through the hook", () => {
    const setTitle = vi.fn();
    const { container } = render(
      <SubmitDocumentForm {...baseProps()} titleHook={["A title", setTitle]} />,
    );
    const input = container.querySelector("input");
    expect(input?.value).toBe("A title");
    fireEvent.change(input!, { target: { value: "New title" } });
    expect(setTitle).toHaveBeenCalledWith("New title");
  });
});
