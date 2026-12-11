import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

/**
 * version.json (1.15.5) — generuje se při buildu z package.json
 * (verze + čas buildu) do dist/. Není v Gitu jako zdroják (dist/
 * je ignorovaný) a service worker ho neprecachuje — aplikace ho
 * při startu čte vždy čerstvý a pozná, že je k dispozici nová
 * verze. Slouží i plain webu bez service workeru.
 * Verze se bere z npm_package_version, kterou npm nastaví při
 * `npm run build`; emitFile nepotřebuje node:fs. Lokální deklarace
 * `process` místo @types/node — config nic jiného z Node nepotřebuje.
 */
declare const process: { env: Record<string, string | undefined> };
function versionJson() {
  return {
    name: "version-json",
    generateBundle(this: { emitFile: (file: { type: "asset"; fileName: string; source: string }) => void }) {
      const version = process.env.npm_package_version ?? "0.0.0";
      this.emitFile({
        type: "asset",
        fileName: "version.json",
        source: JSON.stringify({ version, build: new Date().toISOString() }, null, 2) + "\n",
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    versionJson(),
    VitePWA({
      registerType: "prompt",
      injectRegister: "auto",
      includeAssets: ["icons/*.png"],
      manifest: {
        name: "Bezpečně se Samem",
        short_name: "Se Samem",
        description:
          "Trénink volání tísňových linek pro děti — jen simulace, nikam se doopravdy nevolá.",
        lang: "cs",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#F4F8FC",
        theme_color: "#2B6CB0",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          {
            src: "/icons/icon-512-maskable.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // Celý app shell (JS, CSS, HTML, ikony, manifest) se precachuje,
        // takže aplikace funguje offline po první návštěvě.
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webmanifest}"],
        cleanupOutdatedCaches: true,
        // SPA: navigace bez sítě spadne na index.html z cache.
        navigateFallback: "/index.html",
      },
    }),
  ],
});
