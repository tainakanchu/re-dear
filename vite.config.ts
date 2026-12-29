import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Relative asset URLs: GitHub Pages serves the build from a sub-path.
  base: "./",
  plugins: [react()],
  // The notices of the bundled packages.
  build: {
    license: { fileName: "licenses.md" },
    // Taiwan still has iPhones that stop at iOS 15.
    target: ["chrome111", "edge111", "firefox114", "safari15.4", "ios15.4"],
  },
});
