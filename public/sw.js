/* global self, caches */
const cacheName = "skycast-offline-v1";

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const documentRequest = request.mode === "navigate" && /^\/(en|fa)\/?$/.test(url.pathname);
  const asset = url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/branding/");
  const forecast = url.pathname === "/api/weather";
  if (!documentRequest && !asset && !forecast) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      const saved = await cache.match(request);
      if (saved) return saved;
      throw error;
    }
  })());
});
