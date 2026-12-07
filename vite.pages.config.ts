import { copyFileSync, existsSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function pagesIndex(): Plugin {
  return {
    name: "atelier-pages-index",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const path = req.url?.split("?")[0] ?? "";
        if (path === "/atelier-elec" || path === "/atelier-elec/")
          req.url = "/atelier-elec/pages.html";
        next();
      });
    },
    closeBundle() {
      const from = "dist-pages/pages.html";
      if (existsSync(from)) copyFileSync(from, "dist-pages/index.html");
    },
  };
}

export default defineConfig({
  plugins: [tailwindcss(), viteReact(), pagesIndex()],
  base: "/atelier-elec/",
  build: {
    outDir: "dist-pages",
    emptyOutDir: true,
    rollupOptions: {
      input: "pages.html",
    },
  },
});
