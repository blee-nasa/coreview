import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NasaMeatball } from "./nasa-meatball";

describe("<NasaMeatball />", () => {
  it("renders an inline svg with an accessible NASA label", () => {
    render(<NasaMeatball />);
    const meatball = screen.getByRole("img", { name: "NASA" });
    expect(meatball.tagName).toBe("svg");
  });
});
