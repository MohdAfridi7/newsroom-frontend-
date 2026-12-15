import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  server: {
    port: 5173,

    allowedHosts: ["news.devobyte.in"],

    proxy: {
      "/api": "http://localhost:5000",
      "/sitemap.xml": "http://localhost:5000",
      "/robots.txt": "http://localhost:5000",
    },
  },

  test: {
    environment: "jsdom",
    globals: true,
    testTimeout: 20000,

    env: {
      VITE_API_URL: process.env.TEST_API_URL || "http://127.0.0.1:5056",
    },

    setupFiles: ["./src/test/setup.js"],
  },
});
