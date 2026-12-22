/* Snake Eyes service worker: cache-first, fully offline after the first load. */
const VERSION = '1.2.0-mxyrgh5t';
const FILES = ["./","./assets/pixelify-sans-latin-400-normal-DLrIX9QE.woff2","./assets/press-start-2p-latin-400-normal-_wFEWmAB.woff2","./assets/pixelify-sans-latin-700-normal-D3Xxx3QE.woff2","./assets/pixelify-sans-latin-400-normal-JapMNN6Z.woff","./assets/press-start-2p-latin-400-normal-KLytu4cr.woff","./assets/pixelify-sans-latin-700-normal-BctWAS0u.woff","./assets/index-BaDE88mb.css","./assets/index-BWq43K_L.js","./pixel/table.png","./pixel/shop.png","./pixel/workshop.png","./pixel/paper.png","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-512-maskable.png"];
const CACHE = `snake-eyes-${VERSION}`;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('snake-eyes-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // These are this game's same-origin static assets. Preview servers can add
    // Vary: Origin, while module requests and precache requests use different
    // Origin headers. Respecting that header would miss the cached JS offline.
    const hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
    if (hit) return hit;
    try {
      const response = await fetch(req);
      if (response.ok) e.waitUntil(cache.put(req, response.clone()));
      return response;
    } catch {
      return req.mode === 'navigate' ? (await cache.match('./', { ignoreVary: true })) || Response.error() : Response.error();
    }
  })());
});
