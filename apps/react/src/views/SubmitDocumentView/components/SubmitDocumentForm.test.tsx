import React from "react";
import { act, fireEvent, render } from "@testing-library/react";
import { vi } from "vitest";

import { ToastProvider } from "@components";

import {
  SubmitDocumentForm,
  SubmitDocumentFormProps,
} from "./SubmitDocumentForm";

const submitDocument = vi.fn();
const navigateTo = vi.fn();

vi.mock("@api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@api")>()),
  getAuthors: () => Promise.resolve([]),
  getDocumentTypes: () => Promise.resolve([]),
  getSubjects: () => Promise.resolve([]),
  submitDocument: (...args: unknown[]) => submitDocument(...args),
  navigateTo: (...args: unknown[]) => navigateTo(...args),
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

  const validProps = (): SubmitDocumentFormProps => ({
    ...baseProps(),
    titleHook: stringHook("A title"),
    authorsHook: [
      [{ id: 1, name: "Ann", affiliation: "", phone: "", email: "" }],
      vi.fn(),
    ],
    documentTypeHook: [{ value: "TM", label: "TM" }, vi.fn()],
    subjectHook: [{ id: 1, name: "Metallic Materials" }, vi.fn()],
    fileHook: [new File(["x"], "doc.pdf"), vi.fn()],
  });

  const submitValid = async (props: SubmitDocumentFormProps) => {
    const view = render(
      <ToastProvider>
        <SubmitDocumentForm {...props} />
      </ToastProvider>,
    );
    await act(async () => {});
    await act(async () => {
      fireEvent.click(view.getByText("Submit"));
    });
    return view;
  };

  it("submits, clears the draft, keeps the form disabled, and navigates home after a second", async () => {
    vi.useFakeTimers();
    submitDocument.mockResolvedValue({ id: 7 });
    const clearDraft = vi.fn();
    const { container, getByRole } = await submitValid({
      ...validProps(),
      clearDraft,
    });
    expect(submitDocument).toHaveBeenCalled();
    expect(getByRole("alert").textContent).toContain("redirecting in 1...");
    expect(clearDraft).toHaveBeenCalled();
    expect(container.querySelector("fieldset")?.disabled).toBe(true);
    expect(navigateTo).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1000));
    expect(navigateTo).toHaveBeenCalledWith({ PATH: "/" });
    vi.useRealTimers();
  });

  it("shows an error toast with the HTTP status and re-enables the form on failure", async () => {
    submitDocument.mockRejectedValue({ status: 422, message: "Title is bad" });
    const { container, getByRole } = await submitValid(validProps());
    expect(getByRole("alert").textContent).toContain("HTTP 422");
    expect(getByRole("alert").textContent).toContain("Title is bad");
    expect(container.querySelector("fieldset")?.disabled).toBe(false);
  });
});
