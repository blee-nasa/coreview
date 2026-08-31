import React from "react";
import { render, screen } from "@testing-library/react";

import { LabeledField } from "./LabeledField";

describe("<LabeledField />", () => {
  it("renders the label and value", () => {
    render(<LabeledField label="Due Date" value="2026-09-01" />);
    expect(screen.getByText("Due Date")).toBeTruthy();
    expect(screen.getByText("2026-09-01")).toBeTruthy();
  });

  it("applies a provided className to its root", () => {
    const { container } = render(
      <LabeledField label="Notes" value="None" className="mb-1" />,
    );
    expect(container.querySelector("div.mb-1")).toBeTruthy();
  });

  it("styles the value as a fallback when hasValue is false", () => {
    render(
      <LabeledField label="Notes" value="No Notes Provided" hasValue={false} />,
    );
    expect(screen.getByText("No Notes Provided").classList).toContain(
      "fst-italic",
    );
  });
});
