import path from "path";
import { fileURLToPath } from "url";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";
import tailwindcss from "@tailwindcss/vite";

// Recreamos __dirname para que funcione perfecto en ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Sustituye __SITE_URL__ en index.html (canonical, Open Graph, JSON-LD) por la URL real de la web.
// Se configura con VITE_SITE_URL en .env; sin barra final.
function siteUrl(url: string): Plugin {
  return {
    name: "site-url",
    transformIndexHtml: (html) => html.replaceAll("__SITE_URL__", url),
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const url = (env.VITE_SITE_URL || "https://www.cofradiajhsmontijo.es").replace(/\/$/, "");
  return {
    plugins: [react(), tailwindcss(), siteUrl(url)],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
