import { afterEach, describe, expect, it, vi } from "vitest";
import { apiUrl, redirectToRails, rootPath } from "./paths";

afterEach(() => {
  delete document.body.dataset.rootPath;
});

describe("rootPath", () => {
  it("defaults to the site root when Rails provides no prefix", () => {
    expect(rootPath()).toBe("/");
  });

  it("returns the sub-URI prefix Rails provides", () => {
    document.body.dataset.rootPath = "/ddtr_review/";
    expect(rootPath()).toBe("/ddtr_review/");
  });
});

describe("apiUrl", () => {
  it("builds URLs under the site root when Rails provides no prefix", () => {
    expect(apiUrl("session")).toBe("/api/session");
  });

  it("builds URLs under the sub-URI prefix Rails provides", () => {
    document.body.dataset.rootPath = "/ddtr_review/";
    expect(apiUrl("session")).toBe("/ddtr_review/api/session");
  });
});

describe("redirectToRails", () => {
  it("performs a full-page load of the Rails root under the current prefix", () => {
    document.body.dataset.rootPath = "/ddtr_review/";
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });

    redirectToRails();
    expect(assign).toHaveBeenCalledWith("/ddtr_review/");
    vi.unstubAllGlobals();
  });

  it("performs a full-page load of a Rails path under the current prefix", () => {
    document.body.dataset.rootPath = "/ddtr_review/";
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });

    redirectToRails("documents/new/");
    expect(assign).toHaveBeenCalledWith("/ddtr_review/documents/new/");
    vi.unstubAllGlobals();
  });
});
