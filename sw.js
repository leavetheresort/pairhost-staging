// Pairhost service worker: offline shell for the app files, network-first for everything else.
// Bump CACHE when shipping a new site build so clients drop the old shell (tools/ship_site.sh does it).
// A new build reaches people on their next load (v209): pages are fetched with cache "no-cache" (revalidated, so GitHub Pages'
// 10-minute max-age never serves an old page), the deploy scripts add ?v=<build> to app.js, data.js, config.js and styles.css
// in every page, and this worker takes over at once (skipWaiting, clients.claim).
const CACHE = "sh-shell-v211";
const SHELL = ["/", "/index.html", "/styles.css", "/config.js", "/data.js", "/app.js", "/manifest.webmanifest", "/icons/icon-192.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // Supabase, CDN: always network
  // SPA navigation: network first, fall back to the cached shell.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req, { cache: "no-cache" }).catch(() => caches.match(req).then((r) => r || caches.match("/index.html"))));
    return;
  }
  // Same-origin assets: network first, cache as fallback.
  e.respondWith(
    fetch(req, { cache: /\.(js|css|webmanifest)$/.test(url.pathname) ? "no-cache" : "default" }).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match(req, { ignoreSearch: true })))
  );
});
