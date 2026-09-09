import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TextField } from "./text-field";

describe("<TextField />", () => {
  it("associates the label with the input so the input is found by its label text", () => {
    render(<TextField label="Email" />);
    expect(screen.getByLabelText("Email").tagName).toBe("INPUT");
  });

  it("renders the label-row slot content when provided", () => {
    render(
      <TextField label="Email" labelEnd={<a href="/sign-up">Sign up</a>} />,
    );
    expect(screen.getByRole("link", { name: "Sign up" })).toBeDefined();
  });

  it("renders a password input when type is password", () => {
    render(<TextField label="Password" type="password" />);
    expect(screen.getByLabelText("Password").getAttribute("type")).toBe(
      "password",
    );
  });

  it("marks the input invalid when isValid is false", () => {
    render(<TextField label="Email" isValid={false} />);
    expect(screen.getByLabelText("Email").getAttribute("aria-invalid")).toBe(
      "true",
    );
  });
});
