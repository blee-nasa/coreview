import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BrowserRouter } from "react-router";

import { MetadataProvider, useSession, useSetSession, useToasts } from "@contexts";
import { destroySession, getMetadata, SessionError } from "@services";
import { metadataFixture, userFixture } from "@fixtures";

import { AppBar } from "./app-bar";

vi.mock("@services", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@services")>()),
  getMetadata: vi.fn(),
  destroySession: vi.fn(),
}));

vi.mock("@contexts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@contexts")>()),
  useSession: vi.fn(),
  useSetSession: vi.fn(),
  useToasts: vi.fn(),
}));

const setSession = vi.fn();
const addToast = vi.fn();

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
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useSession).mockReturnValue(userFixture);
    vi.mocked(useSetSession).mockReturnValue(setSession);
    vi.mocked(useToasts).mockReturnValue({ addToast, clearToasts: vi.fn() });
    vi.mocked(destroySession).mockResolvedValue(undefined);
    window.history.replaceState({}, "", "/groups");
  });

  it("logs out on the server, clears the session, and navigates home", async () => {
    renderAppBar();
    fireEvent.click(await screen.findByRole("button", { name: "Log Out" }));

    await waitFor(() => expect(setSession).toHaveBeenCalledWith(null));
    expect(destroySession).toHaveBeenCalledTimes(1);
    expect(window.location.pathname).toBe("/");
  });

  it("hides logout when signed out or still loading the session", async () => {
    vi.mocked(useSession).mockReturnValue(null);
    const { rerender } = renderAppBar();
    const navigationButton = await screen.findByRole("button", { name: "CoReview · SSP" }) as HTMLButtonElement;
    expect(navigationButton.disabled).toBe(true);
    expect(screen.queryByRole("button", { name: "Log Out" })).toBeNull();

    vi.mocked(useSession).mockReturnValue(undefined);
    rerender(<BrowserRouter><AppBar /></BrowserRouter>);
    expect(navigationButton.disabled).toBe(true);
    expect(screen.queryByRole("button", { name: "Log Out" })).toBeNull();
  });

  it("disables logout until the request finishes", async () => {
    let resolveLogout!: () => void;
    vi.mocked(destroySession).mockReturnValue(new Promise((resolve) => { resolveLogout = resolve; }));
    renderAppBar();
    const button = await screen.findByRole("button", { name: "Log Out" }) as HTMLButtonElement;
    fireEvent.click(button);
    fireEvent.click(button);

    expect(button.disabled).toBe(true);
    expect(setSession).not.toHaveBeenCalled();
    expect(destroySession).toHaveBeenCalledTimes(1);
    await act(async () => resolveLogout());
    expect(button.disabled).toBe(false);
  });

  it.each([
    [new TypeError("Failed to fetch"), "Could not log out. Check your connection and try again."],
    [new SessionError(500, "Something went wrong."), "500: Something went wrong."],
  ])("keeps the session and reports a failed logout (%s)", async (error, message) => {
    vi.mocked(destroySession).mockRejectedValue(error);
    renderAppBar();
    const button = await screen.findByRole("button", { name: "Log Out" }) as HTMLButtonElement;
    fireEvent.click(button);

    await waitFor(() => expect(addToast).toHaveBeenCalledWith("error", message));
    expect(setSession).not.toHaveBeenCalled();
    expect(window.location.pathname).toBe("/groups");
    expect(button.disabled).toBe(false);
  });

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
