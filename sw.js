// Pairhost service worker: offline shell for the app files, network-first for everything else.
// Bump CACHE when shipping a new site build so clients drop the old shell (tools/ship_site.sh does it).
// A new build reaches people on their next load (v209): pages are fetched with cache "no-cache" (revalidated, so GitHub Pages'
// 10-minute max-age never serves an old page), the deploy scripts add ?v=<build> to app.js, data.js, config.js and styles.css
// in every page, and this worker takes over at once (skipWaiting, clients.claim).
const CACHE = "sh-shell-v233";
const SHELL = ["/", "/index.html", "/styles.css", "/config.js", "/data.js", "/app.js", "/i18n.js", "/manifest.webmanifest", "/icons/icon-192.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// A guide's or blog post's text is only in its own file, and neither is saved on the device. The saved home page under its address would mislead, so a plain message stands in for it.
// Status 200 on purpose: the Android app closes itself on an error status.
const isGuide = (path) => /^\/(guides|blog)(\.html|\/|$)/.test(path);
const NO_CONNECTION = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex"><meta name="theme-color" content="#FFFFFF"><title>No connection · Pairhost</title><link rel="icon" type="image/png" href="/icons/icon-192.png"><link rel="stylesheet" href="/styles.css"></head>
<body><header class="hdr"><div class="wrap"><a class="logo" href="/" aria-label="Pairhost home"><span class="wm" aria-hidden="true"><span class="wm-caps">Pair</span><span class="wm-script">host</span></span></a></div></header>
<main id="app"><div class="wrap board" style="max-width:560px"><h1>No connection</h1><p class="lead">This page is not saved on your device, so it cannot open right now. Check your Wi-Fi or mobile data, then try again.</p><div class="row-btns"><button class="btn primary lg" type="button" id="again">Try again</button><a class="btn lg" href="/">Go to the home page</a></div></div></main>
<script>var b=document.getElementById("again"),go=function(){b.textContent="Trying again...";b.disabled=true;location.reload()};b.onclick=go;addEventListener("online",go)</script></body></html>`;
const noConnection = () => new Response(NO_CONNECTION, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // Supabase, CDN: always network
  // SPA navigation: network first, fall back to the cached shell.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req, { cache: "no-cache" }).catch(() => caches.match(req).then((r) => r || (isGuide(url.pathname) ? noConnection() : caches.match("/index.html")))));
    return;
  }
  // Same-origin assets: network first, cache as fallback.
  e.respondWith(
    fetch(req, { cache: /\.(js|json|css|webmanifest)$/.test(url.pathname) ? "no-cache" : "default" }).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match(req, { ignoreSearch: true })))
  );
});

// ---------- Notices (Web Push, migrations 0075 and 0080). A push carries only a kind and a random reference, never a sentence, a name, a place or a link. The sentence is chosen here. ----------
// The reference leads to the page kept on this device (IndexedDB "ph-notices", written by the page when notices are turned on). An unknown push still shows something true: a browser takes the permission away from a site that stays silent.
const NOTICES = {
  offer: { title: "A request was offered to you", body: "Each offer closes 24 hours after it is made. Open Pairhost to answer.", url: "/leads" },
  chosen: { title: "An owner chose you", body: "Open Pairhost to see what comes next.", url: "/leads" },
  ready: { title: "A co-host is ready for you to choose from", body: "Open your request page to see what they offer.", url: "/requests" },
  approved: { title: "Your profile is approved", body: "Open Pairhost to see your dashboard.", url: "/me" },
  // To the people who approve (0080). What arrived is read on the page, after signing in.
  request: { title: "A new owner request arrived", body: "Open Pairhost to see it.", url: "/admin" },
  review: { title: "A co-host is waiting for approval", body: "Open Pairhost to review the profile.", url: "/admin" },
};
const OTHER_NOTICE = { title: "There is news on Pairhost", body: "Open Pairhost to see it.", url: "/" };
const noticePage = (ref) => new Promise((done) => {
  try {
    const r = indexedDB.open("ph-notices", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("refs");
    r.onerror = () => done(null);
    r.onsuccess = () => { try { const g = r.result.transaction("refs").objectStore("refs").get(ref); g.onsuccess = () => { r.result.close(); done(g.result || null); }; g.onerror = () => done(null); } catch (_) { done(null); } };
  } catch (_) { done(null); }
});
self.addEventListener("push", (e) => {
  e.waitUntil((async () => {
    let m = {}; try { m = (e.data && e.data.json()) || {}; } catch (_) {}
    const known = Object.prototype.hasOwnProperty.call(NOTICES, m.k), n = known ? NOTICES[m.k] : OTHER_NOTICE;
    const page = m.k === "ready" && typeof m.r === "string" ? await noticePage(m.r) : null;
    const url = page && /^\/request\/status[?#]t=[0-9a-f]{32}$/.test(page) ? page : n.url;
    await self.registration.showNotification(n.title, { body: n.body, icon: "/icons/icon-192.png", tag: known ? `${m.k}:${m.k === "ready" ? m.r : ""}` : "news", renotify: true, data: { url } });
  })());
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/", location.origin);
  e.waitUntil((async () => {
    const open = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).find((c) => { const u = new URL(c.url); return u.pathname + u.search === url.pathname + url.search && (!url.hash || u.hash === url.hash); });
    if (open) { open.postMessage({ type: "ph-notice" }); try { return await open.focus(); } catch (_) {} }
    return self.clients.openWindow(url.href);
  })());
});
