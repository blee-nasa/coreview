import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { createSession, fetchSession, getMetadata, redirectToRails } from "@services";
import { metadataFixture, userFixture } from "@fixtures";
import { App } from "./app";

vi.mock("@services", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@services")>()),
  createSession: vi.fn(),
  fetchSession: vi.fn(),
  getMetadata: vi.fn(),
  redirectToRails: vi.fn(),
}));

function visit(path: string, rootPath = "/") {
  document.body.dataset.rootPath = rootPath;
  window.history.replaceState({}, "", path);
  return render(<App />);
}

describe("<App />", () => {
  beforeEach(() => {
    vi.mocked(createSession).mockReset();
    vi.mocked(fetchSession).mockReset().mockResolvedValue(null);
    vi.mocked(getMetadata).mockResolvedValue(metadataFixture);
  });

  afterEach(() => {
    delete document.body.dataset.rootPath;
  });

  it("mounts under a sub-URI prefix", async () => {
    vi.mocked(fetchSession).mockResolvedValue(userFixture);
    visit("/ddtr_review/_/changelog", "/ddtr_review/");

    expect(await screen.findByText("changelog page.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Change Log" }).getAttribute("href")).toBe("/ddtr_review/_/changelog");
  });

  it("redirects unknown paths to home", async () => {
    visit("/_/nonsense/deep/path");

    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeTruthy();
    expect(window.location.pathname).toBe("/_");
  });

  it.each(["in-review", "complete", "archive", "invite", "assign", "users/", "subjects", "groups", "app-settings", "request"])("renders the %s placeholder", async (path) => {
    vi.mocked(fetchSession).mockResolvedValue(userFixture);
    visit(`/_/${path}`);
    expect(await screen.findByText(`[${path.replace(/\/$/, "")} page]`)).toBeTruthy();
  });

  it("redirects /new to the Rails document creation page", async () => {
    visit("/_/new");

    await act(async () => {});
    expect(redirectToRails).toHaveBeenCalledWith("documents/new/");
    expect(screen.queryByText("[new page]")).toBeNull();
  });

  it("opens the drawer and closes it after navigating", async () => {
    vi.mocked(fetchSession).mockResolvedValue(userFixture);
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
    vi.mocked(fetchSession).mockResolvedValue(userFixture);
    visit("/_/groups");
    await screen.findByText("[groups page]");

    fireEvent.click(await screen.findByRole("link", { name: "Change Log" }));
    expect(await screen.findByText("changelog page.")).toBeTruthy();

    act(() => window.history.back());
    expect(await screen.findByText("[groups page]")).toBeTruthy();
    expect(fetchSession).toHaveBeenCalledTimes(1);
  });

  it.each(["in-review", "complete", "archive", "invite", "assign", "users/", "subjects", "groups", "app-settings", "request", "changelog", "sign-up", "forgot-password"])("redirects signed-out visitors from %s to home", async (path) => {
    visit(`/_/${path}`);

    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeTruthy();
    expect(window.location.pathname).toBe("/_");
  });

  it("keeps the UI gallery public", async () => {
    visit("/_/ui");

    await act(async () => {});
    expect(window.location.pathname).toBe("/_/ui");
    expect(screen.queryByRole("heading", { name: "Sign in" })).toBeNull();
  });

  it("waits for the session before rendering a protected page", async () => {
    let resolveSession!: (user: typeof userFixture) => void;
    vi.mocked(fetchSession).mockReturnValue(new Promise((resolve) => { resolveSession = resolve; }));
    visit("/_/groups");

    expect(window.location.pathname).toBe("/_/groups");
    expect(screen.queryByText("[groups page]")).toBeNull();
    expect(screen.queryByRole("heading", { name: "Sign in" })).toBeNull();

    await act(async () => resolveSession(userFixture));
    expect(screen.getByText("[groups page]")).toBeTruthy();
  });

  it("returns to the requested URL after login under a sub-URI prefix", async () => {
    vi.mocked(createSession).mockResolvedValue(userFixture);
    visit("/ddtr_review/_/groups?sort=name#members", "/ddtr_review/");
    await screen.findByRole("heading", { name: "Sign in" });

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "user@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("[groups page]")).toBeTruthy();
    expect(window.location.pathname + window.location.search + window.location.hash).toBe("/ddtr_review/_/groups?sort=name#members");
  });
});
