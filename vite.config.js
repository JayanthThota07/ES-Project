import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  // Set BASE_PATH=/ES-Project/ when deploying to GitHub Pages (see .github/workflows/deploy.yml).
  base: process.env.BASE_PATH || "/",
  plugins: [tailwindcss(), nodePolyfills({ include: ["buffer", "crypto", "stream"] }), react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
          crypto: ["ethers", "ed25519-hd-key", "tweetnacl", "bs58"],
          ui: ["framer-motion", "@radix-ui/react-dialog", "sonner", "lucide-react"],
        },
      },
    },
  },
  test: {
    environment: "node",
  },
});
