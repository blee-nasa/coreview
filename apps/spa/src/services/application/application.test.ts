import { describe, expect, it, vi } from "vitest";
import { getBuildDate, getMetadata, getVersion } from "./application";

vi.mock("@packageJson", () => ({ default: { version: "9.9.9" } }));

describe("application service", () => {
  describe("getVersion", () => {
    it("returns the version from the root package.json", () => {
      expect(getVersion()).toBe("9.9.9");
    });
  });
  describe("getBuildDate", () => {
    it("formats __BUILD_DATE__ as DD Mon YYYY like the islands' footer", () => {
      vi.stubGlobal("__BUILD_DATE__", "2026-09-03T12:00:00.000Z");
      expect(getBuildDate()).toBe("03 Sept 2026");
    });
  });
  describe("getMetadata", () => {
    it("requests /api/metadata", async () => {
      const fetchMock = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValue({ ok: true, json: async () => ({}) } as Response);

      await getMetadata();
      expect(fetchMock).toHaveBeenCalledWith("/api/metadata");
    });
    it("rejects when /api/metadata responds with an error status", async () => {
      vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: false, status: 500 } as Response);

      await expect(getMetadata()).rejects.toThrow("500");
    });
  });
});
