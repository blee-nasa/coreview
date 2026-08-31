import React from "react";
import { fireEvent, render } from "@testing-library/react";

import { Toast } from "./Toast";

describe("<Toast />", () => {
  it("renders without props or context", () => {
    const { container } = render(<Toast />);
    expect(container.querySelector(".alert")).toBeTruthy();
  });

  it("dismisses when clicked", () => {
    const onDismiss = vi.fn();
    const { getByRole } = render(
      <Toast message="hello" onDismiss={onDismiss} />,
    );
    fireEvent.click(getByRole("alert"));
    expect(onDismiss).toHaveBeenCalled();
  });
});
