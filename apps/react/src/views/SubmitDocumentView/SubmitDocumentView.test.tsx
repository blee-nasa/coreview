import React from "react";
import { render } from "@testing-library/react";
import { vi } from "vitest";

import { SubmitDocumentView } from "./SubmitDocumentView";

vi.mock("@api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@api")>()),
  getAuthors: () => Promise.resolve([]),
  getDocumentTypes: () => Promise.resolve([]),
  getSubjects: () => Promise.resolve([]),
  getSession: () => Promise.resolve(null),
}));

describe("<SubmitDocumentView />", () => {
  it("renders the submit document header", () => {
    const { getByText } = render(<SubmitDocumentView />);
    expect(getByText("Submit new document")).toBeTruthy();
  });
});
