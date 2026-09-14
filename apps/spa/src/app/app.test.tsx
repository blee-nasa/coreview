import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { fetchSession, getMetadata } from "@services";
import { metadataFixture } from "@fixtures";
import { App } from "./app";

vi.mock("@services", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@services")>()),
  fetchSession: vi.fn(),
  getMetadata: vi.fn(),
}));

function visit(path: string, rootPath = "/") {
  document.body.dataset.rootPath = rootPath;
  window.history.replaceState({}, "", path);
  return render(<App />);
}

describe("<App />", () => {
  beforeEach(() => {
    vi.mocked(fetchSession).mockReset().mockResolvedValue(null);
    vi.mocked(getMetadata).mockResolvedValue(metadataFixture);
  });

  afterEach(() => {
    delete document.body.dataset.rootPath;
  });

  it("mounts under a sub-URI prefix", async () => {
    visit("/ddtr_review/_/changelog", "/ddtr_review/");

    expect(await screen.findByText("changelog page.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Change Log" }).getAttribute("href")).toBe("/ddtr_review/_/changelog");
  });

  it("redirects unknown paths to home", async () => {
    visit("/_/nonsense/deep/path");

    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeTruthy();
    expect(window.location.pathname).toBe("/_");
  });

  it("navigates between pages without refetching the session", async () => {
    visit("/_/");
    await screen.findByRole("heading", { name: "Sign in" });

    fireEvent.click(await screen.findByRole("link", { name: "Change Log" }));
    expect(await screen.findByText("changelog page.")).toBeTruthy();

    act(() => window.history.back());
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeTruthy();
    expect(fetchSession).toHaveBeenCalledTimes(1);
  });
});
