import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const rootDir = dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  define: {
    __BUILD_DATE__: JSON.stringify(new Date().toISOString()),
  },
  resolve: {
    alias: {
      "@components": resolve(rootDir, "src/components/index.ts"),
      "@api": resolve(rootDir, "src/api/index.ts"),
      "@views": resolve(rootDir, "src/views/index.ts"),
      "@hooks": resolve(rootDir, "src/hooks/index.ts"),
      "@changelog": resolve(rootDir, "../../CHANGELOG.md"),
      "@packageJson": resolve(rootDir, "../../package.json"),
    },
  },
  assetsInclude: ["**/*.md"],
  test: {
    environment: "jsdom",
    globals: true,
    env: loadEnv(mode, rootDir, ""),
    setupFiles: ["./scripts/vitest.setup.js"],
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "istanbul",
      reporter: ["html"],
      reportsDirectory: resolve(rootDir, "../../.coverage/react"),
      reportOnFailure: true,
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}"],
    },
  },
}));
