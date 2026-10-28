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

  it.each(["new", "in-review", "complete", "archive", "invite", "assign", "users/", "subjects", "groups", "app-settings", "request"])("renders the %s placeholder", async (path) => {
    visit(`/_/${path}`);
    expect(await screen.findByText(`[${path.replace(/\/$/, "")} page]`)).toBeTruthy();
  });

  it("opens the drawer and closes it after navigating", async () => {
    visit("/_/");
    const toggle = await screen.findByRole("button", { name: "CoReview · SSP" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    toggle.focus();
    fireEvent.click(toggle);
    expect(screen.getByRole("dialog", { name: "App navigation" })).toBeTruthy();
    expect(screen.getAllByRole("link").filter((link) => link.closest("#app-drawer"))).toHaveLength(13);
    fireEvent.click(screen.getByRole("link", { name: "Manage Groups" }));
    expect(await screen.findByText("[groups page]")).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle);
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
