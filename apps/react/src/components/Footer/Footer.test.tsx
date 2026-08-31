import React from "react";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";
import {
  getAppName,
  getVersion,
  getBuildDate,
} from "../../api/applicationService";

describe("<Footer />", () => {
  it("renders without props", () => {
    const { container } = render(<Footer />);
    expect(container).toBeTruthy();
  });

  it("displays the NASA Responsible Official label", () => {
    render(<Footer />);
    expect(screen.getByText(/NASA Responsible Official/)).toBeTruthy();
  });

  // --- Version / app name / build date ---

  it("displays the app name", () => {
    render(<Footer />);
    expect(screen.getByText(new RegExp(getAppName()))).toBeTruthy();
  });

  it("displays the version number", () => {
    render(<Footer />);
    expect(screen.getByText(new RegExp(getVersion()))).toBeTruthy();
  });

  it("displays the build date", () => {
    render(<Footer />);
    expect(screen.getByText(new RegExp(getBuildDate()))).toBeTruthy();
  });

  // --- Responsible Official mailto ---

  it("renders a mailto link when a valid responsibleOfficial is provided", () => {
    render(
      <Footer
        responsibleOfficial={{
          name: "Jane Smith",
          email: "jane.smith@example.com",
        }}
      />,
    );
    const link = screen.getByRole("link", { name: "Jane Smith" });
    expect(link.getAttribute("href")).toBe("mailto:jane.smith@example.com");
  });

  it('renders "Not provided" when responsibleOfficial is absent', () => {
    render(<Footer />);
    expect(screen.getByText("Not provided")).toBeTruthy();
  });

  // --- Footer links ---

  it("renders a Change Log link", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: /change log/i })).toBeTruthy();
  });

  it('renders a "Request a Feature" mailto link pointing to the responsible developer', () => {
    render(
      <Footer
        responsibleDeveloper={{ name: "Dev Person", email: "dev@example.com" }}
      />,
    );
    const link = screen.getByRole("link", { name: /request a feature/i });
    expect(link.getAttribute("href")).toContain("mailto:dev@example.com");
  });

  it('includes the correct subject on the "Request a Feature" link', () => {
    render(
      <Footer
        responsibleDeveloper={{ name: "Dev Person", email: "dev@example.com" }}
      />,
    );
    const link = screen.getByRole("link", { name: /request a feature/i });
    expect(link.getAttribute("href")).toContain("subject=");
  });

  it('renders a "Submit Bug Report" mailto link pointing to the responsible developer', () => {
    render(
      <Footer
        responsibleDeveloper={{ name: "Dev Person", email: "dev@example.com" }}
      />,
    );
    const link = screen.getByRole("link", { name: /submit bug report/i });
    expect(link.getAttribute("href")).toContain("mailto:dev@example.com");
  });

  it('includes a different subject on the "Submit Bug Report" link than the "Request a Feature" link', () => {
    render(
      <Footer
        responsibleDeveloper={{ name: "Dev Person", email: "dev@example.com" }}
      />,
    );
    const requestHref =
      screen
        .getByRole("link", { name: /request a feature/i })
        .getAttribute("href") ?? "";
    const bugHref =
      screen
        .getByRole("link", { name: /submit bug report/i })
        .getAttribute("href") ?? "";
    expect(requestHref).not.toBe(bugHref);
  });

  it("does not render the feature request or bug report links when no responsibleDeveloper is provided", () => {
    render(<Footer />);
    expect(screen.queryByText(/request a feature/i)).toBeNull();
    expect(screen.queryByText(/submit bug report/i)).toBeNull();
  });

  it("does not render the feature request or bug report links when responsibleDeveloper has no email", () => {
    render(<Footer responsibleDeveloper={{ name: "Dev Person" } as Person} />);
    expect(screen.queryByText(/request a feature/i)).toBeNull();
    expect(screen.queryByText(/submit bug report/i)).toBeNull();
  });

  it("does not render the feature request or bug report links when responsibleDeveloper has no name", () => {
    render(
      <Footer responsibleDeveloper={{ email: "dev@example.com" } as Person} />,
    );
    expect(screen.queryByText(/request a feature/i)).toBeNull();
    expect(screen.queryByText(/submit bug report/i)).toBeNull();
  });

  it("combines a provided className with its own", () => {
    const { container } = render(<Footer className="custom" />);
    const root = container.querySelector(".custom");
    expect(root?.classList).toContain("container");
  });
});
