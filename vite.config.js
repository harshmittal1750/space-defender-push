import { defineConfig } from "vite";

// Vite config tailored for existing vanilla JS with absolute /assets paths.
// We set publicDir to project root to copy existing assets as-is on build.
export default defineConfig({
  root: ".",
  publicDir: ".", // keep existing /assets/... paths working without relocating
  server: {
    port: 5173,
    strictPort: true,
    open: true,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    assetsDir: "assets",
    rollupOptions: {
      input: "index.html",
    },
  },
});
