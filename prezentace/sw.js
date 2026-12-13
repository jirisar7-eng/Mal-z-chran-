// Kill-switch starého service workeru (nasazení 1.18.8, úprava 1.18.21).
// Do 1.18.7 běžela aplikace v kořenu domény a její SW měl scope "/".
// Od 1.18.8 je v kořenu prezentační web a aplikace je pod /app/
// (vlastní SW se scope /app/). Tenhle soubor na staré adrese /sw.js
// zajistí, že se starý SW při kontrole aktualizace sám odregistruje
// a smaže JEN své (kořenové) cache. Cache aplikace pod /app/ a cache
// písniček mz-audio-v1 se nesmí smazat (PWA-007) — jinak by návštěva
// kořene připravila nainstalovanou PWA o offline obsah.
function isAppCache(key) {
  return key === "mz-audio-v1" || key.indexOf("/app/") !== -1 || key.indexOf("mz-") === 0;
}
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => !isAppCache(key)).map((key) => caches.delete(key)),
      );
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: "window" });
      clients.forEach((client) => {
        // Obnovit jen stránky mimo /app/ (starý kořenový SW je ovládal).
        try {
          if (new URL(client.url).pathname.indexOf("/app/") !== 0) client.navigate(client.url);
        } catch (e) { /* neplatná URL klienta — přeskočit */ }
      });
    })(),
  );
});
