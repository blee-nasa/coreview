import React from "react";
import { render, screen } from "@testing-library/react";
import { Mailto } from "./Mailto";

describe("<Mailto />", () => {
  it("renders without props", () => {
    const { container } = render(<Mailto />);
    expect(container).toBeTruthy();
  });

  it("renders a plain span with no anchor when email is missing", () => {
    const { container } = render(
      <Mailto person={{ name: "Tifa Lockheart", email: "" }} />,
    );
    expect(container.querySelector("a")).toBeNull();
    expect(screen.getByText("Tifa Lockheart")).toBeTruthy();
  });

  it("renders a plain span with no anchor when email is invalid", () => {
    const { container } = render(
      <Mailto person={{ name: "Tifa Lockheart", email: "not-an-email" }} />,
    );
    expect(container.querySelector("a")).toBeNull();
    expect(screen.getByText("Tifa Lockheart")).toBeTruthy();
  });

  it('renders "Not provided" with no anchor when both name and email are missing', () => {
    const { container } = render(<Mailto />);
    expect(container.querySelector("a")).toBeNull();
    expect(screen.getByText("Not provided")).toBeTruthy();
  });

  it("renders the label prop as link text instead of the person name when provided", () => {
    render(
      <Mailto
        person={{ name: "Tifa Lockheart", email: "tifa@example.com" }}
        label="Contact"
      />,
    );
    expect(screen.getByRole("link").textContent).toBe("Contact");
  });

  it("still renders the person name when no label is provided", () => {
    render(
      <Mailto person={{ name: "Tifa Lockheart", email: "tifa@example.com" }} />,
    );
    expect(screen.getByRole("link").textContent).toBe("Tifa Lockheart");
  });

  it("includes the subject in the mailto href when subject is provided", () => {
    render(
      <Mailto
        person={{ name: "Tifa Lockheart", email: "tifa@example.com" }}
        subject="Hello there"
      />,
    );
    const href = screen.getByRole("link").getAttribute("href");
    expect(href).toBe("mailto:tifa@example.com?subject=Hello%20there");
  });

  it("omits the subject query string when no subject is provided", () => {
    render(
      <Mailto person={{ name: "Tifa Lockheart", email: "tifa@example.com" }} />,
    );
    const href = screen.getByRole("link").getAttribute("href");
    expect(href).toBe("mailto:tifa@example.com");
  });

  it("combines a provided className with its own", () => {
    render(
      <Mailto
        person={{ name: "Tifa Lockheart", email: "tifa@example.com" }}
        className="custom"
      />,
    );
    expect(screen.getByRole("link").classList).toContain("custom");
  });
});
