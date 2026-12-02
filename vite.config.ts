import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Hosts such as Render set PORT; locally the site runs on 3000.
const port = Number(process.env.PORT) || 3000;

export default defineConfig({
  plugins: [
    tsConfigPaths(),
    tanstackStart({ srcDirectory: "src" }),
    viteReact(),
    tailwindcss(),
  ],
  preview: {
    host: "0.0.0.0",
    port,
    allowedHosts: true,
  },
});
