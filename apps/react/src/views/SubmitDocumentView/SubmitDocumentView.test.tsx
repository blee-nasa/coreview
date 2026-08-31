import React from "react";
import { render } from "@testing-library/react";
import { SubmitDocumentView } from "./SubmitDocumentView";

describe("<SubmitDocumentView />", () => {
  it("renders the submit document header", () => {
    const { getByText } = render(<SubmitDocumentView />);
    expect(getByText("Submit new document")).toBeTruthy();
  });

  it("renders a Submit button", () => {
    const { getByRole } = render(<SubmitDocumentView />);
    expect(getByRole("button", { name: "Submit" })).toBeTruthy();
  });

  it.todo('spawns a "Not Yet Implemented" error toast when the Submit button is clicked');
});
