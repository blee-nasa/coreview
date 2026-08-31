import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { Header } from "./Header";
import { getAppName } from "../../api/applicationService";

describe("<Header />", () => {
  it("renders without props", () => {
    const { container } = render(<Header />);
    expect(container).toBeTruthy();
  });

  it("displays the application display name", () => {
    render(<Header />);
    expect(screen.getByText(new RegExp(getAppName()))).toBeTruthy();
  });

  describe("branch name", () => {
    afterEach(() => {
      delete document.body.dataset.app;
    });

    it("displays the short branch name from data-app", () => {
      document.body.dataset.app = JSON.stringify({
        branchNameShort: "MY_BRANCH",
        relativeUrl: "",
      });
      render(<Header />);
      expect(screen.getByText(/MY_BRANCH/)).toBeTruthy();
    });
  });

  describe("dashboard navigation", () => {
    let assignMock: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      assignMock = vi.fn();
      Object.defineProperty(window, "location", {
        value: { ...window.location, assign: assignMock },
        writable: true,
        configurable: true,
      });
    });

    afterEach(() => {
      delete document.body.dataset.app;
    });

    it("navigates to the dashboard root when the name is clicked", () => {
      document.body.dataset.app = JSON.stringify({
        relativeUrl: "",
        branchNameShort: "NO_BRANCH",
      });
      render(<Header />);
      fireEvent.click(screen.getByText(new RegExp(getAppName())));
      expect(assignMock).toHaveBeenCalledWith("/");
    });

    it("prepends the relative URL when navigating to the dashboard", () => {
      document.body.dataset.app = JSON.stringify({
        relativeUrl: "/ddtr_review",
        branchNameShort: "NO_BRANCH",
      });
      render(<Header />);
      fireEvent.click(screen.getByText(new RegExp(getAppName())));
      expect(assignMock).toHaveBeenCalledWith("/ddtr_review/");
    });
  });

  it("combines a provided className with its own", () => {
    render(<Header className="custom" />);
    const button = screen.getByRole("button");
    expect(button.classList).toContain("custom");
    expect(button.classList).toContain("btn");
  });
});
