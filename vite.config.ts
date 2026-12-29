import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Relative asset URLs: GitHub Pages serves the build from a sub-path.
  base: "./",
  plugins: [react()],
});
