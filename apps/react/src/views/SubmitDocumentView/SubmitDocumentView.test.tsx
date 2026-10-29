import React from "react";
import { render } from "@testing-library/react";
import { vi } from "vitest";

import { SubmitDocumentView } from "./SubmitDocumentView";

const session = vi.hoisted(() => ({ user: null as unknown }));

vi.mock("@api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@api")>()),
  getAuthors: () => Promise.resolve([]),
  getDocumentTypes: () => Promise.resolve([]),
  getSubjects: () => Promise.resolve([]),
  getSession: () => Promise.resolve(session.user),
}));

describe("<SubmitDocumentView />", () => {
  afterEach(() => {
    session.user = null;
    localStorage.clear();
  });

  it("renders the submit document header", () => {
    const { getByText } = render(<SubmitDocumentView />);
    expect(getByText("Submit new document")).toBeTruthy();
  });

  it("pre-populates the first author with the signed-in user", async () => {
    session.user = {
      id: 1,
      name: "Cloud Strife",
      affiliation: "SOLDIER",
      phone: "555-0100",
      email: "cloud@example.com",
    };
    const { findAllByText } = render(<SubmitDocumentView />);
    expect(await findAllByText("Cloud Strife")).not.toHaveLength(0);
    expect(await findAllByText("cloud@example.com")).not.toHaveLength(0);
  });
});
