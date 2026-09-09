import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Card } from "./card";

describe("<Card />", () => {
  it("renders its children", () => {
    render(<Card>Hello card</Card>);
    expect(screen.getByText("Hello card")).toBeTruthy();
  });

  it("appends a caller-supplied className after its own classes", () => {
    render(<Card className="w-96">Sized</Card>);
    const className = screen.getByText("Sized").className;
    expect(className.endsWith(" w-96")).toBe(true);
    expect(className.length).toBeGreaterThan("w-96".length);
  });
});
