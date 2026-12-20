const CACHE = "aeropuerto-20261220-184915";
const PAGES = ["./", "escalas/", "turnos/"];
const FILES = [...PAGES, "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "no-cache" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("aeropuerto-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.endsWith("/sw.js")) return;
  const key = url.origin + url.pathname.replace(/index\.html$/, "");
  const saved = () => caches.open(CACHE).then(c => c.match(key));
  const net = fetch(e.request.mode === "navigate" ? url.href : e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {})); }
    return r;
  }).catch(() => null);
  const late = new Promise(done => setTimeout(done, 3000, null));
  e.waitUntil(net);
  e.respondWith(Promise.race([net, late]).then(async r => r || (await saved()) || (await net) || Response.error()));
});