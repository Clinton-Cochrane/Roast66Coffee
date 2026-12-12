/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist",
    manifest: true,
  },
  test: {
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    environment: "jsdom",
    globals: false,
    setupFiles: "./src/setupTests.ts",
    css: true,
    restoreMocks: true,
    // Most tests exercise ordering; onlineOrderingPaused.test.tsx covers the paused default.
    env: { VITE_ENABLE_ONLINE_ORDERING: "true" },
  },
});
