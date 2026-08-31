import React from "react";
import { render } from "@testing-library/react";

import { InlineErrorMessage } from "./InlineErrorMessage";

describe("<InlineErrorMessage />", () => {
  it("combines a provided className with its own", () => {
    const { container } = render(
      <InlineErrorMessage errors={["oops"]} className="custom" />,
    );
    expect(container.querySelector("#error_explanation")?.classList).toContain(
      "custom",
    );
  });
});
