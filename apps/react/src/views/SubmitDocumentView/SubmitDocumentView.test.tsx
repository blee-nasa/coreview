import React from "react";
import { render } from "@testing-library/react";
import { SubmitDocumentView } from "./SubmitDocumentView";

describe("<SubmitDocumentView />", () => {
  it("renders without props", () => {
    const { container } = render(<SubmitDocumentView />);
    expect(container).toBeTruthy();
  });
});
