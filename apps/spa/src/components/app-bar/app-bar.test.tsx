import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BrowserRouter } from "react-router";

import { MetadataProvider } from "@contexts";
import { getMetadata } from "@services";
import { metadataFixture } from "@fixtures";

import { AppBar } from "./app-bar";

vi.mock("@services", () => ({
  getMetadata: vi.fn(),
}));

function renderAppBar() {
  vi.mocked(getMetadata).mockResolvedValue(metadataFixture);
  return render(
    <MetadataProvider>
      <BrowserRouter>
        <AppBar />
      </BrowserRouter>
    </MetadataProvider>,
  );
}

describe("<AppBar />", () => {
  it("renders 'CoReview · {branchNameShort}'", async () => {
    renderAppBar();
    const toggle = await screen.findByRole("button", { name: "CoReview · SSP" });
    expect(toggle).toBeTruthy();
    fireEvent.click(toggle);
    expect(within(screen.getByRole("dialog", { name: "App navigation" })).getByText("CoReview · SSP")).toBeTruthy();
  });

  it("dismisses navigation with Escape and restores focus", async () => {
    renderAppBar();
    const toggle = await screen.findByRole("button", { name: "CoReview · SSP" });
    toggle.focus();
    fireEvent.click(toggle);
    expect(document.body.style.overflow).toBe("hidden");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close navigation" }));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(toggle);
    expect(document.body.style.overflow).not.toBe("hidden");
  });

  it("cycles keyboard focus inside the drawer and closes with its button", async () => {
    renderAppBar();
    fireEvent.click(await screen.findByRole("button", { name: "CoReview · SSP" }));
    const close = screen.getByRole("button", { name: "Close navigation" });
    const lastLink = screen.getByRole("link", { name: "Request Features" });
    fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(lastLink);
    fireEvent.keyDown(lastLink, { key: "Tab" });
    expect(document.activeElement).toBe(close);
    fireEvent.click(close);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
