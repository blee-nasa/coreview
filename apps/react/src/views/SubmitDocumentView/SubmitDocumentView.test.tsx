import React from "react";
import { render } from "@testing-library/react";
import { SubmitDocumentView } from "./SubmitDocumentView";

describe("<SubmitDocumentView />", () => {
  it("renders the submit document header", () => {
    const { getByText } = render(<SubmitDocumentView />);
    expect(getByText("Submit new document")).toBeTruthy();
  });
});
