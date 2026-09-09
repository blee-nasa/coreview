import { describe, expect, it } from "vitest";
import { isValidEmail } from "./validation";

describe("validation service", () => {
  describe("isValidEmail", () => {
    it.each(["a@b", "user@example.com", "first.last+tag@sub.domain.org"])("accepts %s", (email) => {
      expect(isValidEmail(email)).toBe(true);
    });

    it.each(["", "user", "user@", "@example.com", "user @example.com", "user@@example.com"])(
      "rejects '%s'",
      (email) => {
        expect(isValidEmail(email)).toBe(false);
      },
    );
  });
});
