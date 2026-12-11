// Kill-switch starého service workeru (nasazení 1.18.8).
// Do 1.18.7 běžela aplikace v kořenu domény a její SW měl scope "/".
// Od 1.18.8 je v kořenu prezentační web a aplikace je pod /app/
// (vlastní SW se scope /app/). Tenhle soubor na staré adrese /sw.js
// zajistí, že se starý SW při kontrole aktualizace sám odregistruje
// a smaže své cache — nainstalovaná PWA pak při dalším otevření
// načte kořen (prezentaci) a uživatel si aplikaci otevře z /app/.
// Nového SW pod /app/ se to netýká.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: "window" });
      clients.forEach((client) => client.navigate(client.url));
    })(),
  );
});
