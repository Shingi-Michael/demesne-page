import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Served from https://shingi-michael.github.io/demesne-page/
export default defineConfig({
  base: "/demesne-page/",
  plugins: [react(), tailwindcss()],
});
