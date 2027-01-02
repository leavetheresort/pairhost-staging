// Pairhost service worker: offline shell for the app files, network-first for everything else.
// Bump CACHE when shipping a new site build so clients drop the old shell (tools/ship_site.sh does it).
// A new build reaches people on their next load (v209): pages are fetched with cache "no-cache" (revalidated, so GitHub Pages'
// 10-minute max-age never serves an old page), the deploy scripts add ?v=<build> to app.js, data.js, config.js and styles.css
// in every page, and this worker takes over at once (skipWaiting, clients.claim).
const CACHE = "sh-shell-v240";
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
const noConnection = (html) => new Response(html || NO_CONNECTION, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
// The six pages that have language addresses (/es/, /fr/, /pt-br/), and only those: anything else under a folder is the shell, as every unknown address is.
const LANG_PAGE = /^\/(es|fr|pt-br)(?:\/(request|cohosts|remote-co-hosts|help|pricing)?)?\/*$/i;
// Folder -> language code, then the words of the "No connection" page: heading, sentence, button, pressed button, home link, logo (the same words as site/i18n/).
const LANG_WORDS = {
  es: ["es", "Sin conexión", "Esta página no está guardada en su dispositivo, así que ahora no se puede abrir. Revise su wifi o sus datos móviles e inténtelo de nuevo.", "Reintentar", "Reintentando...", "Ir a la página de inicio", "Inicio de Pairhost"],
  fr: ["fr", "Pas de connexion", "Cette page n’est pas enregistrée sur votre appareil et ne peut donc pas s’ouvrir pour le moment. Vérifiez votre Wi-Fi ou vos données mobiles, puis réessayez.", "Réessayer", "Nouvel essai...", "Aller à la page d’accueil", "Accueil Pairhost"],
  "pt-br": ["pt-BR", "Sem conexão", "Esta página não está salva no seu aparelho, por isso não pode abrir agora. Verifique o Wi-Fi ou os dados móveis e tente de novo.", "Tentar de novo", "Tentando de novo...", "Ir para a página inicial", "Início do Pairhost"],
};
const langNoConnection = (folder) => {
  const [code, head, say, again, busy, home, logo] = LANG_WORDS[folder];
  return NO_CONNECTION.replace('lang="en"', `lang="${code}"`).replaceAll("No connection", head).replace(/<p class="lead">.*?<\/p>/, `<p class="lead">${say}</p>`).replace(">Try again<", `>${again}<`)
    .replace("Trying again...", busy).replace('href="/">Go to the home page<', `href="/${folder}/">${home}<`).replace('href="/" aria-label="Pairhost home"', `href="/${folder}/" aria-label="${logo}"`);
};
// A translated page read online is kept as the build wrote it, so with no connection the same page comes back in its own language. Only the page at its own
// address is kept: the form with a slash is a forward, which would send a saved copy round and round. Without a copy, the saved shell may stand in only when the
// language's dictionary is saved too, or the app would draw the address in English; else the plain message, in that language.
const languagePage = (e, req, path, m) => {
  const folder = m[1].toLowerCase(), key = `/${folder}/${m[2] || ""}`;
  return fetch(req, { cache: "no-cache" }).then((res) => {
    if (res.ok && path === key) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy))); }
    return res;
  }).catch(async () => (await caches.match(key)) || ((await caches.match(`/i18n/${LANG_WORDS[folder][0]}.json`)) && (await caches.match("/index.html"))) || noConnection(langNoConnection(folder)));
};
// A translated post or blog list (/es/blog...): like an English one it is not saved, so with no connection the plain message stands in, in its language.
const LANG_BLOG = /^\/(es|fr|pt-br)\/blog(\.html|\/|$)/i;
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // Supabase, CDN: always network
  // SPA navigation: network first, fall back to the cached shell.
  if (req.mode === "navigate") {
    const lang = LANG_PAGE.exec(url.pathname);
    if (lang) { e.respondWith(languagePage(e, req, url.pathname, lang)); return; }
    const post = LANG_BLOG.exec(url.pathname);
    if (post) { e.respondWith(fetch(req, { cache: "no-cache" }).catch(async () => (await caches.match(req)) || noConnection(langNoConnection(post[1].toLowerCase())))); return; }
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
