import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  define: {
    __BUILD_DATE__: JSON.stringify(new Date().toISOString()),
  },
  resolve: {
    alias: {
      "@app": path.resolve(import.meta.dirname, "src/app"),
      "@pages": path.resolve(import.meta.dirname, "src/pages"),
      "@contexts": path.resolve(import.meta.dirname, "src/contexts"),
      "@services": path.resolve(import.meta.dirname, "src/services"),
      "@components": path.resolve(import.meta.dirname, "src/components"),
      "@packageJson": path.resolve(import.meta.dirname, "../../package.json"),
    },
  },
  build: {
    outDir: "../rails/public/spa",
    emptyOutDir: true,
    rollupOptions: {
      input: "src/main.tsx",
      output: {
        entryFileNames: "spa.js",
        chunkFileNames: "[name].js",
        assetFileNames: "spa.[ext]",
      },
    },
  },
});
