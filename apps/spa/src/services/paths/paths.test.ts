import { afterEach, describe, expect, it } from "vitest";
import { apiUrl, rootPath } from "./paths";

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
