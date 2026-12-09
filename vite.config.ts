import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      includeAssets: ["icons/*.png"],
      manifest: {
        name: "Malý záchranář",
        short_name: "Záchranář",
        description:
          "Trénink volání tísňových linek pro děti — jen simulace, nikam se doopravdy nevolá.",
        lang: "cs",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#FAFBFC",
        theme_color: "#2E7D74",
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
