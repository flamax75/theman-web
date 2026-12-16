const CACHE_VERSION = "theman-static-v4-20261217";
const CACHE_PREFIX = "theman-";
const APP_SHELL = [
  "./","./index.html","./styles.css?v=20261217-1","./script.js?v=20261217-1","./manifest.webmanifest","./assets/emblema.png","./assets/logo.png","./assets/favicon-32.png","./assets/icon-192.png","./assets/icon-512.png","./assets/icon-maskable-512.png","./assets/apple-touch-icon.png","./assets/intro-poster-mobile.jpg","./assets/intro-poster-desktop.jpg"
];
self.addEventListener("install", event => { event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("message", event => { if (event.data?.type === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.toLowerCase().endsWith(".mp4")) return;
  const isMutableFile = /\.(?:html?|css|js|webmanifest)$/i.test(url.pathname);
  if (request.mode === "navigate" || isMutableFile) {
    event.respondWith(networkFirst(request, request.mode === "navigate" ? "./index.html" : null));
    return;
  }
  const update = fetch(request).then(async response => {
    if (response.ok) {
      const cache = await caches.open(CACHE_VERSION);
      await cache.put(request, response.clone());
    }
    return response;
  });
  event.waitUntil(update.then(() => undefined).catch(() => undefined));
  event.respondWith(caches.match(request).then(cached => cached || update));
});

async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(CACHE_VERSION);
  try {
    const response = await fetch(request, { cache: "no-store" });
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    return (await cache.match(request)) || (fallbackUrl && await cache.match(fallbackUrl)) || Response.error();
  }
}
