const CACHE = "smart-portal-v5";
const assets = new Set([
  "/", "/zh/", "/css/home.css", "/js/script.js", "/manifest.json",
  "/assets/icon-192.svg", "/assets/icon-512.svg",
]);

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...assets])));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => /^smart-portal-v[0-9]+$/.test(key) && key !== CACHE)
    .map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const path = url.pathname.replace(/\/index\.html$/, "/");
  if (!assets.has(path)) return;

  const network = fetch(request);
  event.waitUntil(network.then(async response => {
    if (response.ok && !response.redirected && !url.search) {
      const copy = response.clone();
      const cache = await caches.open(CACHE);
      await cache.put(path, copy);
    }
  }).catch(() => {}));
  event.respondWith(network.catch(() => caches.match(path, { cacheName: CACHE })));
});
