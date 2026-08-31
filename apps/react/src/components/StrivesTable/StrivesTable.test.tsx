import React from "react";
import { render } from "@testing-library/react";

import { StrivesTable } from "./StrivesTable";

describe("<StrivesTable />", () => {
  it("combines a provided className with its own", () => {
    const { container } = render(<StrivesTable className="custom" />);
    expect(container.querySelector("div.custom")).toBeTruthy();
  });
});
