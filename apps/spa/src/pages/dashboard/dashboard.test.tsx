import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Dashboard } from "./dashboard";

describe("<Dashboard />", () => {
  it("renders the dashboard placeholder text", () => {
    render(<Dashboard />);
    expect(screen.getByText("Dashboard.")).toBeTruthy();
  });
});
