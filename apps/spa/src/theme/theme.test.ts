import { describe, expect, it } from "vitest";
import theme from "./theme.css?raw";

describe("theme", () => {
  it("imports Tailwind", () => {
    expect(theme).toContain('@import "tailwindcss"');
  });
  it("defines a color token for each toast variant: error, warning, info, success", () => {
    for (const variant of ["error", "warning", "info", "success"]) {
      expect(theme).toMatch(new RegExp(`--color-${variant}:`));
    }
  });
  it("defines a z-index token for floating toasts", () => {
    expect(theme).toMatch(/--z-toast:\s*\d+/);
  });
  it("defines the NASA brand colors", () => {
    expect(theme).toContain("--color-nasa-blue: #0b3d91");
    expect(theme).toContain("--color-nasa-red: #fc3d21");
  });
  it("uses the NASA web fonts: Public Sans for body, Inter for headings, DM Mono for mono", () => {
    expect(theme).toMatch(/--font-sans: "Public Sans Variable"/);
    expect(theme).toMatch(/--font-heading: "Inter Variable"/);
    expect(theme).toMatch(/--font-mono: "DM Mono"/);
  });
  it("self-hosts the fonts instead of loading them from a CDN", () => {
    expect(theme).toContain('@import "@fontsource-variable/inter"');
    expect(theme).toContain('@import "@fontsource-variable/public-sans"');
    expect(theme).toContain('@import "@fontsource/dm-mono"');
    expect(theme).not.toMatch(/https?:\/\//);
  });
  it("underlines links dashed by default and solid on hover, like HDS", () => {
    expect(theme).toMatch(/a \{[^}]*text-decoration: underline dashed/);
    expect(theme).toMatch(/a:hover \{[^}]*text-decoration-style: solid;/);
  });
});
