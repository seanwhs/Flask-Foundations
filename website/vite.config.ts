import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cpSync, existsSync } from "node:fs";

// GitHub Pages support: base comes from VITE_BASE (e.g. "/flask-foundations/")
// so hashed assets resolve under the repository sub-path.
const base = process.env.VITE_BASE ?? "/";

export default defineConfig({
  base,
  plugins: [
    react(),
    {
      // SPA fallback for GitHub Pages: dist/index.html -> dist/404.html
      name: "copy-404",
      apply: "build",
      closeBundle() {
        const dist = new URL("./dist", import.meta.url).pathname;
        if (existsSync(`${dist}/index.html`)) {
          cpSync(`${dist}/index.html`, `${dist}/404.html`);
          console.log("copied dist/index.html -> dist/404.html");
        }
      },
    },
  ],
  build: {
    target: "es2020",
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // Keep the 3D stack in its own chunk so it loads only on /game.
        manualChunks(id: string) {
          if (id.includes("node_modules/three") || id.includes("@react-three")) {
            return "three-scene";
          }
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    css: false,
    exclude: ["**/node_modules/**", "e2e/**"],
  },
});
