import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Checkbox } from "./checkbox";

describe("<Checkbox />", () => {
  it("toggles the box when the label text is clicked", () => {
    render(<Checkbox>Remember me</Checkbox>);
    const box = screen.getByRole("checkbox") as HTMLInputElement;
    expect(box.checked).toBe(false);
    fireEvent.click(screen.getByText("Remember me"));
    expect(box.checked).toBe(true);
  });
});
