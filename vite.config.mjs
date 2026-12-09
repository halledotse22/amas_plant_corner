import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// Vite only builds index.html unless every page is listed here
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        shop: fileURLToPath(new URL("./shop.html", import.meta.url)),
      },
    },
  },
});
