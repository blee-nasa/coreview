import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import svgr from "vite-plugin-svgr";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    svgr(),
    {
      name: "spa-dev-root-redirect",
      apply: "serve",
      configureServer(server) {
        server.middlewares.use((request, response, next) => {
          if (request.url === "/" || request.url?.startsWith("/?")) {
            response.writeHead(302, { Location: "/_/" });
            response.end();
            return;
          }
          next();
        });
      },
    },
  ],
  define: {
    __BUILD_DATE__: JSON.stringify(new Date().toISOString()),
  },
  server: {
    proxy: {
      "/api": "http://localhost:8473",
    },
  },
  resolve: {
    alias: {
      "@app": path.resolve(import.meta.dirname, "src/app"),
      "@pages": path.resolve(import.meta.dirname, "src/pages"),
      "@contexts": path.resolve(import.meta.dirname, "src/contexts"),
      "@services": path.resolve(import.meta.dirname, "src/services"),
      "@fixtures": path.resolve(import.meta.dirname, "src/fixtures"),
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
        assetFileNames: ({ names }) => (names[0]?.endsWith(".css") ? "spa.[ext]" : "fonts/[name][extname]"),
      },
    },
  },
});
