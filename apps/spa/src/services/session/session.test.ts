import { describe, expect, it, vi } from "vitest";
import { fetchSession } from "./session";

describe("fetchSession", () => {
  it("requests the session endpoint and returns the parsed body", async () => {
    const user = { id: 1, name: "Administrator" };
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({ json: async () => user } as Response);

    await expect(fetchSession()).resolves.toEqual(user);
    expect(fetchMock).toHaveBeenCalledWith("/api/session");
  });
});
