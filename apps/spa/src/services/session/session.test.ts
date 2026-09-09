import { describe, expect, it, vi } from "vitest";
import { userFixture } from "@fixtures";
import { createSession, fetchSession, SessionError } from "./session";

describe("session service", () => {
  describe("fetchSession", () => {
    it("requests the session endpoint and returns the parsed body", async () => {
      const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({ json: async () => userFixture } as Response);

      await expect(fetchSession()).resolves.toEqual(userFixture);
      expect(fetchMock).toHaveBeenCalledWith("/api/session");
    });
  });

  describe("createSession", () => {
    const credentials = { email: "a@b.c", password: "pw", rememberMe: true };

    it("posts the credentials as JSON and returns the signed-in user", async () => {
      const fetchMock = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValue({ ok: true, status: 200, json: async () => userFixture } as Response);

      await expect(createSession(credentials)).resolves.toEqual(userFixture);
      expect(fetchMock).toHaveBeenCalledWith("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
    });

    it("throws a SessionError carrying the status and the error message on a non-2xx response", async () => {
      vi.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({ error: "Invalid email or password." }),
      } as Response);

      const error = await createSession(credentials).catch((e) => e);
      expect(error).toBeInstanceOf(SessionError);
      expect(error.status).toBe(401);
      expect(error.message).toBe("Invalid email or password.");
    });

    it("lets a network failure reject with the original error", async () => {
      vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));

      await expect(createSession(credentials)).rejects.toThrow("Failed to fetch");
    });
  });
});
