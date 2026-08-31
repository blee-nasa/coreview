import React from "react";
import { render, screen } from "@testing-library/react";
import { Bullet } from "./Bullet";

describe("<Bullet />", () => {
  it("renders the bullet character", () => {
    render(<Bullet />);
    expect(screen.getByText("·")).toBeTruthy();
  });

  it("combines a provided className with its own", () => {
    const { container } = render(<Bullet className="custom" />);
    expect(container.querySelector("span.custom")).toBeTruthy();
  });
});
