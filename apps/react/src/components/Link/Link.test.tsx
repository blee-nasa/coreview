import React from "react";
import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { Link } from "./Link";

describe("<Link />", () => {
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders without props", () => {
    const { container } = render(<Link />);
    expect(container).toBeTruthy();
  });

  // --- Fallback rendering ---

  it("renders a plain span when no url is provided", () => {
    const { container } = render(<Link text="Click me" />);
    expect(container.querySelector("a")).toBeNull();
  });

  it("renders the url as link text when no text is provided", () => {
    render(<Link url="/changelog" />);
    expect(screen.getByRole("link").textContent).toBe("/changelog");
  });

  it('renders "[ Invalid Link ]" in a plain span when neither url nor text is provided', () => {
    const { container } = render(<Link />);
    expect(container.querySelector("a")).toBeNull();
    expect(screen.getByText("[ Invalid Link ]")).toBeTruthy();
  });

  // --- External links ---

  it("renders an anchor with the unaltered href for external http:// urls", () => {
    render(<Link url="http://www.nasa.gov/" text="NASA" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe(
      "http://www.nasa.gov/",
    );
  });

  it("renders an anchor with the unaltered href for external https:// urls", () => {
    render(<Link url="https://www.nasa.gov/" text="NASA" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe(
      "https://www.nasa.gov/",
    );
  });

  it('marks external links with target="_blank"', () => {
    render(<Link url="https://www.nasa.gov/" text="NASA" />);
    expect(screen.getByRole("link").getAttribute("target")).toBe("_blank");
  });

  it('adds rel="noopener noreferrer" to external links for security', () => {
    render(<Link url="https://www.nasa.gov/" text="NASA" />);
    expect(screen.getByRole("link").getAttribute("rel")).toBe(
      "noopener noreferrer",
    );
  });

  // --- Internal links and route validation ---

  it("warns when an internal url is not a known route", () => {
    const spy = vi.spyOn(console, "warn");
    render(<Link url="/not-a-real-route" text="Broken" />);
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining("<Link /> url not found"),
    );
  });

  it("does not warn for a valid known route", () => {
    const spy = vi.spyOn(console, "warn");
    render(<Link url="/changelog" text="Change Log" />);
    expect(spy).not.toHaveBeenCalled();
  });

  // --- URL normalization ---

  it("normalizes an internal url without a leading slash", () => {
    render(<Link url="changelog" text="Change Log" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/changelog");
  });

  it("accepts a route object with a PATH attribute as the url prop", () => {
    render(<Link url={{ PATH: "/changelog" }} text="Change Log" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/changelog");
  });

  it("does not double-slash an internal url that already has a leading slash", () => {
    render(<Link url="/changelog" text="Change Log" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/changelog");
  });

  // --- Interchangeable url props ---

  it('accepts "to" as the url prop', () => {
    render(<Link to="/changelog" text="Change Log" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/changelog");
  });

  it('accepts "href" as the url prop', () => {
    render(<Link href="/changelog" text="Change Log" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/changelog");
  });

  it('accepts "src" as the url prop', () => {
    render(<Link src="/changelog" text="Change Log" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/changelog");
  });

  it('accepts "url" as the url prop', () => {
    render(<Link url="/changelog" text="Change Log" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/changelog");
  });

  // --- Accessibility ---

  it("renders an aria-label when provided", () => {
    render(
      <Link
        url="/changelog"
        text="Change Log"
        ariaLabel="View the change log"
      />,
    );
    expect(screen.getByRole("link").getAttribute("aria-label")).toBe(
      "View the change log",
    );
  });

  it("warns when children are non-string and no ariaLabel is provided", () => {
    const spy = vi.spyOn(console, "warn");
    render(
      <Link url="/changelog">
        <i className="fa fa-history" />
      </Link>,
    );
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining(
        "<Link /> has non-string children and no ariaLabel",
      ),
    );
  });

  it("does not warn when children are non-string but ariaLabel is provided", () => {
    const spy = vi.spyOn(console, "warn");
    render(
      <Link url="/changelog" ariaLabel="View change log">
        <i className="fa fa-history" />
      </Link>,
    );
    expect(spy).not.toHaveBeenCalled();
  });

  // --- text vs children ---

  it("renders children as the link text when no text prop is provided", () => {
    render(
      <Link url="/changelog">
        <span>Change Log</span>
      </Link>,
    );
    expect(screen.getByRole("link").textContent).toBe("Change Log");
  });

  it("prefers children over the text prop when both are provided", () => {
    render(
      <Link url="/changelog" text="Ignored">
        Change Log
      </Link>,
    );
    expect(screen.getByRole("link").textContent).toBe("Change Log");
  });

  it("warns when both text prop and children are provided", () => {
    const spy = vi.spyOn(console, "warn");
    render(
      <Link url="/changelog" text="Ignored">
        Change Log
      </Link>,
    );
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining(
        "<Link /> was provided both a text prop and children",
      ),
    );
  });

  it("prepends the relativeUrl to internal link hrefs", () => {
    document.body.dataset.app = JSON.stringify({ relativeUrl: "/ddtr_review" });
    render(<Link url="/changelog" text="Change Log" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe(
      "/ddtr_review/changelog",
    );
    delete document.body.dataset.app;
  });

  it("combines a provided className with its own", () => {
    render(<Link url="/changelog" text="Change Log" className="custom" />);
    expect(screen.getByRole("link").classList).toContain("custom");
  });
});
