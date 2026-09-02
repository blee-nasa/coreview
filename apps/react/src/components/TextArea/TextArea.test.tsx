import React from "react";
import { render } from "@testing-library/react";
import { vi } from "vitest";

import { TextArea } from "./TextArea";

describe("<TextArea />", () => {
  it("renders a non-resizable textarea with the value", () => {
    const { container } = render(
      <TextArea value="Some notes" onChange={vi.fn()} />,
    );
    const textarea = container.querySelector("textarea");
    expect(textarea?.value).toBe("Some notes");
    expect(textarea?.style.resize).toBe("none");
  });
});
