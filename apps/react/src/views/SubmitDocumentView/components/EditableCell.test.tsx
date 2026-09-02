import React from "react";
import { fireEvent, render } from "@testing-library/react";
import { vi } from "vitest";

import { EditableCell } from "./EditableCell";

const renderCell = (onSave = vi.fn()) =>
  render(
    <table>
      <tbody>
        <tr>
          <EditableCell value="Ada" onSave={onSave} />
        </tr>
      </tbody>
    </table>,
  );

describe("<EditableCell />", () => {
  it("shows the value until clicked, then an input", () => {
    const { container, getByText } = renderCell();
    expect(container.querySelector("input")).toBeNull();
    fireEvent.click(getByText("Ada"));
    expect(container.querySelector("input")?.value).toBe("Ada");
  });

  it("saves the draft on blur", () => {
    const onSave = vi.fn();
    const { container, getByText } = renderCell(onSave);
    fireEvent.click(getByText("Ada"));
    const input = container.querySelector("input")!;
    fireEvent.change(input, { target: { value: "Grace" } });
    fireEvent.blur(input);
    expect(onSave).toHaveBeenCalledWith("Grace");
    expect(container.querySelector("input")).toBeNull();
  });
});
