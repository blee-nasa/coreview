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
});
