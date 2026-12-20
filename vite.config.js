import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  // Set BASE_PATH=/ES-Project/ when deploying to GitHub Pages (see .github/workflows/deploy.yml).
  base: process.env.BASE_PATH || "/",
  plugins: [tailwindcss(), react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
          ui: ["framer-motion", "@radix-ui/react-dialog", "sonner"],
        },
      },
    },
  },
  test: {
    // Pure logic runs in Node; component tests opt into jsdom with a `@vitest-environment jsdom` comment.
    environment: "node",
    setupFiles: ["src/test/setup.js"],
  },
});
