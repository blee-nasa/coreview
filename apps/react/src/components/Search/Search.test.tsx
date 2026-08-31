import React from "react";
import { render } from "@testing-library/react";

import { Search } from "./Search";

describe("<Search />", () => {
  it("combines a provided className with its own", () => {
    const { container } = render(<Search className="custom" />);
    expect(container.querySelector("div.custom")).toBeTruthy();
  });
});
