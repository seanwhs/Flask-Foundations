import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base so the bundle works when embedded at any portal path
// (website/public/app/ is served under the repository sub-path).
export default defineConfig({
  base: "./",
  plugins: [react()],
});
