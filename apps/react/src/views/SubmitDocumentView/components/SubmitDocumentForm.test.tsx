import React from "react";
import { fireEvent, render } from "@testing-library/react";
import { vi } from "vitest";

import { SubmitDocumentForm } from "./SubmitDocumentForm";

describe("<SubmitDocumentForm />", () => {
  it("renders the title and reports changes through the hook", () => {
    const setTitle = vi.fn();
    const { container } = render(
      <SubmitDocumentForm
        titleHook={["A title", setTitle]}
        authorsHook={[[], vi.fn()]}
      />,
    );
    const input = container.querySelector("input");
    expect(input?.value).toBe("A title");
    fireEvent.change(input!, { target: { value: "New title" } });
    expect(setTitle).toHaveBeenCalledWith("New title");
  });
});
