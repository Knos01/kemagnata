import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [svelte()],
  build: {
    assetsInlineLimit: 0, // Inlined fonts would need a weaker Content-Security-Policy.
    chunkSizeWarningLimit: 1200, // MapLibre alone is about 1 MB.
  },
});
