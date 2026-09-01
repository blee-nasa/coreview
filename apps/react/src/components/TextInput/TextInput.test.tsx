import React from "react";
import { render } from "@testing-library/react";

import { TextInput } from "./TextInput";

describe("<TextInput />", () => {
  it("combines a provided className with its own", () => {
    const { container } = render(<TextInput className="custom" />);
    const input = container.querySelector("input");
    expect(input?.classList).toContain("custom");
    expect(input?.classList).toContain("form-control");
  });
});
