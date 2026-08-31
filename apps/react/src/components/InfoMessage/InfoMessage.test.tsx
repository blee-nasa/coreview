import React from "react";
import { render } from "@testing-library/react";

import { InfoMessage } from "./InfoMessage";

describe("<InfoMessage />", () => {
  it("combines a provided className with its own", () => {
    const { container } = render(
      <InfoMessage message="hello" className="custom" />,
    );
    expect(container.querySelector("div.custom")).toBeTruthy();
  });
});
