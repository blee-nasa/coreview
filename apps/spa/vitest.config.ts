import path from "node:path";
import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config.ts";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      css: true,
      setupFiles: ["./scripts/vitest.setup.ts"],
      include: ["src/**/*.test.{ts,tsx}"],
      coverage: {
        provider: "istanbul",
        reporter: ["html"],
        reportsDirectory: path.resolve(import.meta.dirname, "../../.coverage/spa"),
        reportOnFailure: true,
        include: ["src/**/*.{ts,tsx}"],
        exclude: ["src/**/*.test.{ts,tsx}", "src/main.tsx"],
      },
    },
  }),
);
