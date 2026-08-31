import React from "react";
import { render, fireEvent } from "@testing-library/react";
import { SectionInfoHeader } from "./SectionInfoHeader";

describe("<SectionInfoHeader />", () => {
  it("renders without props", () => {
    const { container } = render(<SectionInfoHeader />);
    expect(container).toBeTruthy();
  });

  it("opens the help link with the correct URL in a new window when the info icon is clicked", () => {
    document.body.dataset.app = JSON.stringify({
      relativeUrl: "/relative_url",
    });
    const windowOpen = vi.spyOn(window, "open").mockImplementation(() => null);

    const { container } = render(<SectionInfoHeader helpLink="some-page" />);
    const link = container.querySelector("a")!;
    fireEvent.click(link);

    expect(windowOpen).toHaveBeenCalledWith(
      "/relative_url/help_files/some-page",
      "Help",
      expect.any(String),
    );

    delete document.body.dataset.app;
  });

  it("renders the Document icon if no help link is provided", () => {
    const { container } = render(<SectionInfoHeader />);
    const icon = container.querySelector("i.fa-file-lines");
    expect(icon).toBeTruthy();
  });

  it("combines a provided className with its own", () => {
    const { container } = render(<SectionInfoHeader className="custom" />);
    expect(container.querySelector("h5.custom")).toBeTruthy();
  });
});
