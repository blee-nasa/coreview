import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { fetchSession, getMetadata } from "@services";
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
    vi.mocked(getMetadata).mockResolvedValue({
      branchName: "Shinra Space Program",
      branchNameShort: "SSP",
      responsibleOfficial: "Cid Highwind",
    });
  });

  afterEach(() => {
    delete document.body.dataset.rootPath;
  });

  it("mounts under a sub-URI prefix", async () => {
    visit("/ddtr_review/_/changelog", "/ddtr_review/");

    expect(await screen.findByText("changelog page.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/ddtr_review/_");
    expect(screen.getByRole("link", { name: "Changelog" }).getAttribute("href")).toBe("/ddtr_review/_/changelog");
  });

  it("redirects unknown paths to home", async () => {
    visit("/_/nonsense/deep/path");

    expect(await screen.findByText("Not logged in")).toBeTruthy();
    expect(window.location.pathname).toBe("/_");
  });

  it("navigates between pages without refetching the session", async () => {
    visit("/_/");
    await screen.findByText("Not logged in");

    fireEvent.click(screen.getByRole("link", { name: "Changelog" }));
    expect(await screen.findByText("changelog page.")).toBeTruthy();

    fireEvent.click(screen.getByRole("link", { name: "Home" }));
    expect(await screen.findByText("Not logged in")).toBeTruthy();
    expect(fetchSession).toHaveBeenCalledTimes(1);
  });
});
