import React from "react";
import { render } from "@testing-library/react";

import { Dropdown } from "./Dropdown";

describe("<Dropdown />", () => {
  it("combines a provided className with its own", () => {
    const { container } = render(<Dropdown className="custom" />);
    const select = container.querySelector("select");
    expect(select?.classList).toContain("custom");
    expect(select?.classList).toContain("form-select");
  });

  it("shows a skeleton instead of the select while loading", () => {
    const { container } = render(<Dropdown loading />);
    expect(container.querySelector("select")).toBeNull();
    expect(container.querySelector(".placeholder")).toBeTruthy();
  });
});
