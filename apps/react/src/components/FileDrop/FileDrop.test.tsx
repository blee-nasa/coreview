import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

import { FileDrop } from "./FileDrop";

describe("<FileDrop />", () => {
  it("shows the prompt without a file and the name with one", () => {
    const file = new File(["content"], "paper.pdf");
    const { rerender } = render(<FileDrop prompt="Drop it" />);
    expect(screen.getByText("Drop it")).toBeTruthy();
    rerender(<FileDrop prompt="Drop it" file={file} />);
    expect(screen.getByText("paper.pdf")).toBeTruthy();
  });

  it("reports a dropped file", () => {
    const onChange = vi.fn();
    render(<FileDrop onChange={onChange} />);
    const file = new File(["content"], "paper.pdf");
    fireEvent.drop(screen.getByRole("button"), {
      dataTransfer: { files: [file] },
    });
    expect(onChange).toHaveBeenCalledWith(file);
  });
});
