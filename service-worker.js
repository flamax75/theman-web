const CACHE_VERSION = "theman-static-v2";
const APP_SHELL = [
  "./","./index.html","./styles.css","./script.js","./manifest.webmanifest","./assets/emblema.png","./assets/logo.png","./assets/favicon-32.png","./assets/icon-192.png","./assets/icon-512.png","./assets/icon-maskable-512.png","./assets/apple-touch-icon.png","./assets/intro-poster-mobile.jpg","./assets/intro-poster-desktop.jpg"
];
self.addEventListener("install", event => { event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.addAll(APP_SHELL))); });
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_VERSION).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("message", event => { if (event.data?.type === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.toLowerCase().endsWith(".mp4")) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) caches.open(CACHE_VERSION).then(cache => cache.put(request, response.clone()));
      return response;
    }).catch(() => caches.match(request).then(response => response || caches.match("./index.html"))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => {
    const network = fetch(request).then(response => {
      if (response.ok) caches.open(CACHE_VERSION).then(cache => cache.put(request, response.clone()));
      return response;
    });
    return cached || network;
  }));
});
