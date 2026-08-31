import React from "react";
import { render, screen, act } from "@testing-library/react";
import { vi } from "vitest";
import { Img } from "./Img";

class MockImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  set src(_val: string) {
    this.onerror?.();
  }
}

describe("<Img />", () => {
  it("renders without props", () => {
    // @ts-expect-error -- exercising missing required props
    const { container } = render(<Img />);
    expect(container).toBeTruthy();
  });

  it("renders the fallback when given an invalid src", async () => {
    const OriginalImage = globalThis.Image;
    globalThis.Image = MockImage as unknown as typeof Image;

    await act(async () => {
      render(<Img src="invalid-url.png" alt="" />);
    });

    expect(screen.getByRole("img").getAttribute("alt")).toBe(
      "Image not available",
    );

    globalThis.Image = OriginalImage;
  });

  it("warns when a valid src is provided without alt text", async () => {
    const spy = vi.spyOn(console, "warn");

    await act(async () => {
      // @ts-expect-error -- exercising missing required props
      render(<Img src="some.png" />);
    });

    const warning = "<Img /> requires alt text";

    expect(spy).toHaveBeenCalledWith(expect.stringContaining(warning));

    spy.mockRestore();
  });

  it("combines a provided className with its own", () => {
    const { container } = render(
      <Img src="some.png" alt="Some image" className="custom" />,
    );
    expect(container.querySelector(".custom")).toBeTruthy();
  });
});
