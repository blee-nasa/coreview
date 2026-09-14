import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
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

  it("calls onBlur when the input loses focus", () => {
    const onBlur = vi.fn();
    render(<TextField label="Email" onBlur={onBlur} />);
    fireEvent.blur(screen.getByLabelText("Email"));
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it("calls onFocus when the input gains focus", () => {
    const onFocus = vi.fn();
    render(<TextField label="Email" onFocus={onFocus} />);
    fireEvent.focus(screen.getByLabelText("Email"));
    expect(onFocus).toHaveBeenCalledTimes(1);
  });
});
