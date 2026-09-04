import { describe, expect, it, vi } from "vitest";
import { userFixture } from "@fixtures";
import { fetchSession } from "./session";

describe("fetchSession", () => {
  it("requests the session endpoint and returns the parsed body", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({ json: async () => userFixture } as Response);

    await expect(fetchSession()).resolves.toEqual(userFixture);
    expect(fetchMock).toHaveBeenCalledWith("/api/session");
  });
});
