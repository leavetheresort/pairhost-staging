/* Pairhost · Poconos launch · Supabase-backed single page app.
   Routes: #/  #/cohost/:slug  #/properties  #/projects  #/property/:id  #/join/owner  #/join/cohost
           #/me  #/inbox  #/inbox/:threadId  #/pricing  #/categories  #/signin  #/market */
(function () {
  const T = HM.TAXONOMY;
  const cfg = window.SH_CONFIG || {};
  // Email is on hold (Supabase's default mailer reaches only team addresses). While false, nothing in the UI offers or promises an email. Flip to true when a real mailer is live.
  const EMAIL_ENABLED = false;
  const sb = window.supabase && cfg.supabaseUrl ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k === "html") n.innerHTML = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if ((k === "href" || k === "src") && /^(javascript|data|vbscript):/i.test(String(v).replace(/[\x00-\x20]/g, "")) && !/^data:image\//i.test(String(v).trim())) n.setAttribute(k, "#");
      else if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat(Infinity)) if (k !== null && k !== undefined && k !== false) n.append(k.nodeType ? k : document.createTextNode(k));
    return n;
  };
  // Owner rating shown only from real approved reviews (the database rolls it up from them): no review, no number, no placeholder.
  const ownerRating = (c) => (+c.review_count > 0 && +c.rating > 0 ? { avg: +c.rating, n: +c.review_count } : null);
  const money = (n) => n == null ? "—" : "$" + Math.round(n).toLocaleString("en-US");
  const pl = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const pct = (n) => n == null ? "—" : Math.round(n * 100) + "%";
  const rg = (a, b, sep) => String(a) === String(b) ? a : `${a}${sep}${b}`; // one value when a range is flat ("25%", not "25–25%")
  const grad = (hue) => `linear-gradient(135deg, hsl(${hue ?? 180} 45% 62%), hsl(${((hue ?? 180) + 40) % 360} 50% 42%))`;
  const initials = (s) => (s || "?").split(/\s+/).filter((w) => /^[A-Za-z0-9]/.test(w)).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const ago = (iso) => { if (!iso) return ""; const h = (Date.now() - new Date(iso)) / 36e5; return h < 1 ? "just now" : h < 24 ? Math.round(h) + "h ago" : Math.round(h / 24) + "d ago"; };
  const STAGE = { live: "Live listing", converting: "Converting a home", building: "New build", planning: "Planning", refresh: "Needs a refresh" };
  // Recent sales come from county deed records (docs/10_recently_sold.md): a month, a $50K band, never a name.
  const PLATFORM = { airbnb: "Airbnb", vrbo: "Vrbo", booking: "Booking.com", direct: "Direct booking", other: "Other" };
  const platformOf = (url) => !url ? null : /vrbo|homeaway/i.test(url) ? "vrbo" : /booking\.com/i.test(url) ? "booking" : /airbnb/i.test(url) ? "airbnb" : "direct";
  const driveNote = (c, townSlug) => { const from = (c.towns || [])[0]; if (!from || !townSlug) return null; if ((c.towns || []).includes(townSlug)) return "serves this town"; const m = HM.driveMinutes(from, townSlug); return m == null ? null : `about ${m} min away`; };
  const cohostPlatforms = (c) => [...new Set((c.portfolio || []).map((p) => p.platform || platformOf(p.url)).filter(Boolean))];
  // A private card carries only the month (is_mine false): count from the end of that month so a recent sale never drops out of a window.
  // Demo-only until a real sale exists (docs/spikes.md): sold chips, tags, filter and sort stay hidden while every last_sold_at is on a demo listing.
  const realSales = () => (S.listings || []).some((p) => p.last_sold_at && !p.is_demo);
  const soldDays = (p) => { if (!p.last_sold_at || !realSales()) return null; const d = new Date(p.last_sold_at + "T12:00:00"); if (p.is_mine === false) d.setMonth(d.getMonth() + 1, 0); const n = Math.floor((Date.now() - d) / 864e5); return n < 0 ? 0 : n; };
  const soldRecent = (p) => { const d = soldDays(p); return d != null && d <= 180; };
  const soldLabel = (p) => p.last_sold_at && realSales() ? "Sold " + new Date(p.last_sold_at + "T12:00:00").toLocaleString("en-US", { month: "short", year: "numeric" }) : null;
  const soldBand = (p) => p.last_sold_price_lo != null && realSales() ? `${money(p.last_sold_price_lo)} to ${money(p.last_sold_price_lo + 50000)}` : null;
  // Private search: owner is switching co-hosts and the feed shows a masked card (see migration 0006).
  const isPrivateView = (p) => p.private_search && !p.is_mine && !(S.user && p.claimed_by === S.user.id);
  const placeText = (p) => p.town_slug ? `${HM.townName(p.town_slug)}, PA` : `${p.county || "Poconos"} County, PA`;
  const privateTag = () => el("span", { class: "tag", style: "background:#1A1016;color:#fff" }, "🔒 Private search");
  const toast = (msg, kind = "ok") => { document.querySelectorAll(".toast:not(#offline-note)").forEach((x) => x.remove()); const t = el("div", { class: "toast " + kind }, msg); document.body.append(t); setTimeout(() => t.remove(), 3800); };

  // ---------- State ----------
  const S = { user: null, profile: null, myCohost: null, cohosts: [], listings: [], loaded: false, offline: !sb, unread: 0 };
  // Path routing (Netlify serves index.html for every path). Old #/ links still work: they are converted on load.
  const curPath = () => location.hash.startsWith("#/") ? location.hash.slice(1) : (location.pathname || "/");
  // The scroll position of the page we leave is saved on its history entry so Back lands where you were.
  function go(p) { p = String(p).replace(/^#/, ""); if (p !== location.pathname + location.search) { history.replaceState({ ...(history.state || {}), y: window.scrollY }, ""); history.pushState({}, "", p); } closeModal(); render(); }
  // Re-render in place (data changed, nothing navigated): keeps scroll, does not count a page view.
  const rerender = () => render(false, true);
  // First-party analytics, no third parties. Fire and forget.
  // Funnel events (docs/growth/funnel.md): same events table, no cookies, no id beyond the signed-in account and the anonymous visitor id (VISITOR). A step fires once per page until the path changes.
  const FUN = { path: null, seen: new Set() };
  let ADMIN_IDS = new Set(); // ids of admin accounts, loaded on /admin so lists show "admin" instead of the owner role
  function funnel(name, props) { if (FUN.path !== curPath()) { FUN.path = curPath(); FUN.seen.clear(); } if (FUN.seen.has(name)) return; FUN.seen.add(name); track(name, props); }
  // Anonymous visitor id: random, kept in this browser only, never tied to a name or account. It lets the funnel count people once instead of page loads.
  // ?team=1 marks this browser as ours (the report leaves it out); ?team=0 clears the mark.
  const VISITOR = (() => { try { const q = new URLSearchParams(location.search).get("team"); if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) localStorage.setItem("sh_team", "1"); if (q === "1") localStorage.setItem("sh_team", "1"); else if (q === "0") localStorage.removeItem("sh_team");
    let v = localStorage.getItem("sh_vid"); if (!/^[0-9a-f]{24}$/.test(v || "")) { v = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join(""); localStorage.setItem("sh_vid", v); }
    return { id: v, team: localStorage.getItem("sh_team") === "1" }; } catch (_) { return { id: null, team: false }; } })();
  // First-touch source (utm_source) so outreach links show up by channel in the Monday report.
  // Client error log: uncaught errors and rejected promises go to events as client_error (5 per page load, deduped), read by the /admin Errors card.
  (function () { let n = 0; const seen = new Set(); const log = (msg, where) => { try { msg = String(msg || "").slice(0, 200); const k = msg + where; if (n >= 5 || seen.has(k) || /^Script error\.?$/.test(msg)) return; seen.add(k); n++; track("client_error", { msg, where: String(where || "").slice(0, 120), v: (window.SH_CONFIG && SH_CONFIG.release) || "" }); } catch (_) {} };
    window.addEventListener("error", (e) => log(e.message, (e.filename || "").split("/").pop() + ":" + (e.lineno || 0)));
    window.addEventListener("unhandledrejection", (e) => { const r = e.reason; log(r && r.message ? r.message : r, "promise"); }); })();
  function trackSrc() { try { const t = readTouch().utm_source || new URLSearchParams(location.search).get("utm_source") || ""; return /^[a-z0-9_-]{1,40}$/i.test(t) ? t.toLowerCase() : ""; } catch (_) { return ""; } }
  function track(name, props) { try { if (sb) sb.from("events").insert({ user_id: S.user?.id || null, name, props: { ...(props || {}), ...(trackSrc() ? { src: trackSrc() } : {}), ...(VISITOR.id ? { vid: VISITOR.id } : {}), ...(VISITOR.team ? { team: true } : {}) }, path: curPath() }).then(() => {}); } catch (_) {} }
  // Phone photos are often HEIC and 3 to 8 MB; the bucket takes jpeg/png/webp under 5 MB. Anything large or in another
  // format is redrawn to a 1600px JPEG in the browser first (Safari and the iOS shell decode HEIC natively).
  const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
  async function shrinkPhoto(file) {
    const needs = !PHOTO_TYPES.includes(file.type) || file.size > 1.5 * 1024 * 1024;
    if (!needs) return file;
    try {
      const bmp = await (window.createImageBitmap ? createImageBitmap(file) : new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); }));
      const w = bmp.width, h = bmp.height, s = Math.min(1, 1600 / Math.max(w, h));
      const cv = document.createElement("canvas"); cv.width = Math.round(w * s); cv.height = Math.round(h * s);
      cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
      const blob = await new Promise((res) => cv.toBlob(res, "image/jpeg", 0.86));
      if (!blob) throw new Error("encode failed");
      return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
    } catch (_) {
      if (!PHOTO_TYPES.includes(file.type)) throw new Error("That photo format is not supported here. Use a JPG, PNG or WebP.");
      return file;
    }
  }
  async function uploadPhoto(file, folderName) {
    if (!sb || !S.user) throw new Error(NEED_ACCOUNT);
    file = await shrinkPhoto(file);
    if (file.size > 5 * 1024 * 1024) throw new Error("Photo must be under 5 MB");
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${S.user.id}/${folderName}-${Date.now()}.${ext}`;
    const { error } = await sb.storage.from("photos").upload(path, file, { upsert: true, contentType: file.type });
    if (error) throw error;
    return sb.storage.from("photos").getPublicUrl(path).data.publicUrl;
  }
  // Property-only photos, no people. HOMES (Cathleen's Pocono homes) doubles as the card fallback, so its order is fixed;
  // the close-up barndo was swapped for the dining room on Nov 4. LISTING = the owner's listing photos (Nov 4), hero band only.
  const HOMES = [["aerial-fall", "Aerial view of a Pocono home among fall foliage"], ["backyard-firepit", "Backyard fire pit and Adirondack chairs below a Pocono lake house"], ["balcony-view", "Balcony with a long view over the Pocono hills"], ["dining-valley-view", "Round dining table by sliding doors to a deck with a valley view"], ["barndo-fall", "Barn-style home on a gravel drive among autumn leaves"], ["firepit-adirondack", "Fire pit ringed by Adirondack chairs in the woods"], ["lakehouse-living", "Living room with a stone fireplace and tall windows"]].map(([f, alt]) => ({ src: `/brand/homes/${f}.jpg`, alt }));
  const LISTING = [["living-stone-fireplace", "Living room with a stone fireplace, leather sofas and green armchairs"], ["hot-tub-deck", "Covered hot tub on a deck, a cheese board in front"], ["great-room-windows", "Great room with arched windows and leather sofas"], ["woodstove-den", "Wood stove against a stone wall between two plaid armchairs"], ["golf-sim-room", "Golf simulator room with stools and a live-edge bench"], ["firepit-woods", "String lights and a woodshed in fall woods at dusk"]].map(([f, alt]) => ({ src: `/brand/homes/${f}.jpg`, alt }));
  const hashStr = (v) => { let h = 0; for (const ch of String(v || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const homeFor = (key) => HOMES[hashStr(key) % HOMES.length];
  const homeBg = (key) => `background:linear-gradient(rgba(26,16,22,.10),rgba(26,16,22,.26)),url('${homeFor(key).src}') center/cover no-repeat`;
  // key = fallback photo seed. Never pass it for a masked (private) card.
  const photoBg = (url, hue, key) => url ? `background:url('${url}') center/cover no-repeat` : key ? homeBg(key) : `background:${grad(hue)}`;
  const pageBanner = (m) => el("div", { class: "page-banner" }, el("img", { src: m.src, alt: m.alt, loading: "lazy", decoding: "async", width: 1200, height: 400 }));
  const heroBand = () => {
    const sets = [[LISTING[0], HOMES[4], LISTING[4], HOMES[0]], [LISTING[1], HOMES[3], LISTING[5], HOMES[2]], [LISTING[2], HOMES[1], LISTING[3], HOMES[5], HOMES[6]]];
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const band = el("div", { class: "hero-band", "aria-label": "Poconos vacation homes" });
    sets.forEach((set, i) => {
      const imgs = set.map((m, k) => el("img", { class: "hb-img" + (k ? "" : " on"), alt: m.alt, width: 1200, height: 675, decoding: "async", ...(k ? { "data-src": m.src } : { src: m.src, fetchpriority: i ? "low" : "high" }) }));
      band.append(el("div", { class: "hb-slot" + (i ? " hb-x" : "") }, imgs));
      if (reduce) return;
      let cur = 0;
      const tick = () => {
        if (!document.body.contains(band)) return;
        const nx = (cur + 1) % imgs.length, n = imgs[nx];
        if (!n.getAttribute("src")) n.src = n.dataset.src;
        const go = () => { imgs[cur].classList.remove("on"); n.classList.add("on"); cur = nx; setTimeout(tick, 5200 + i * 700); };
        if (n.complete && n.naturalWidth) go(); else { n.onload = go; n.onerror = () => setTimeout(tick, 8000); }
      };
      setTimeout(tick, 4500 + i * 900);
    });
    return band;
  };

  async function loadData() {
    if (sb) {
      try {
        const [{ data: c, error: e1 }, { data: l, error: e2 }] = await Promise.all([
          sb.from("cohost_profiles").select("*, reviews:cohost_reviews(owner_name, rating, body, created_at, verified_thread, status, months_together)").order("verified", { ascending: false }).order("rating", { ascending: false }),
          sb.from("listings_feed").select("*").order("status", { ascending: false }).order("turned_on_at", { ascending: false, nullsFirst: false }),
        ]);
        if (e1 || e2) throw e1 || e2;
        S.cohosts = sortCohosts(c || []); S.listings = l; S.loaded = true; S.offline = false; return;
      } catch (err) { console.warn("Supabase unavailable, using seed", err); }
    }
    S.cohosts = (window.SH_SEED || {}).cohosts || []; S.listings = (window.SH_SEED || {}).listings || []; S.loaded = true; S.offline = true;
  }
  async function loadMe() {
    if (!sb) return;
    const { data: { session } } = await sb.auth.getSession();
    const user = session?.user || null;
    S.user = user;
    if (user) {
      const [{ data: p }, { data: c }] = await Promise.all([
        sb.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        sb.from("cohost_profiles").select("*").eq("user_id", user.id).maybeSingle(),
      ]);
      S.profile = p; S.myCohost = c;
      if (p && p.must_change_password) forcePasswordModal();
      sb.rpc("unread_count").then(({ data }) => { S.unread = data || 0; renderHeader(); });
      sb.rpc("my_standing").then(({ data }) => { S.standing = data || null; standingBanner(); });
      recordReferral(); askForPush();
      try { if (!sessionStorage.getItem("sh_claimed_" + user.id)) { sessionStorage.setItem("sh_claimed_" + user.id, "1"); sb.rpc("claim_my_contact", { mk: readTouch() }).then(({ data }) => { S.contact = data || null; }); } } catch (_) {}
    } else { S.profile = null; S.myCohost = null; S.unread = 0; S.standing = null; standingBanner(); }
    renderHeader();
  }

  const pendingRef = () => { try { const r = JSON.parse(localStorage.getItem("sh_ref") || "null"); return r && r.slug && Date.now() - r.at < 30 * 864e5 ? r : null; } catch (_) { return null; } };
  async function recordReferral() {
    const r = pendingRef(); if (!r || !sb || !S.user) return;
    const { data, error } = await sb.rpc("record_referral", { p_slug: r.slug, p_landing: r.path });
    if (!error) { localStorage.removeItem("sh_ref"); if (data && data.recorded) track("referral_recorded", { slug: r.slug }); }
  }
  // A suspended account sees why on every page; everything it tries is refused in SQL (migration 0008).
  function standingBanner() {
    document.getElementById("standing-note")?.remove();
    if (!S.user || !S.standing?.suspended) return;
    document.querySelector("header.hdr")?.insertAdjacentElement("afterend", el("div", { id: "standing-note", style: "background:#fff7ed;color:#9a3412;border-bottom:1px solid #fed7aa;padding:10px 24px;font-size:14px;text-align:center" }, el("b", {}, "This account is suspended. "), `You can read your inbox but cannot message, pitch or publish${S.standing.reason ? ` (${S.standing.reason})` : ""}. Write to support if you think this is a mistake.`));
  }

  // ---------- Filters (shared by UI + AI search) ----------
  // One empty-state card for owner-facing lists: tagline eyebrow, plain headline, one clear action, one quiet link.
  const emptyCard = (title, body, cta, quiet) => el("div", { class: "empty empty2" }, el("p", { class: "eyebrow" }, "Your place, looked after by someone local."), el("h3", {}, title), el("p", {}, body), el("a", { class: "btn primary", href: cta[1] }, cta[0]), quiet ? el("a", { class: "empty-quiet", href: quiet[1] }, quiet[0]) : null);
  const emptyFilters = () => ({ towns: [], county: null, minYears: null, minProperties: null, maxProperties: null, hostingStyle: [], propertyTiers: [], businessType: [], services: [], specialties: [], nearTown: null, miles: 10, feeModel: null, verifiedOnly: false, acceptingOnly: false });
  let F = emptyFilters(); let aiQuery = "";
  function applyFilters(list, f) {
    return list.filter((c) => {
      if (f.towns.length && !f.towns.some((t) => (c.towns || []).includes(t)) && !c.remote_ok) return false;
      if (f.county && !(c.towns || []).some((t) => (HM.townBySlug(t) || {}).county === f.county) && !c.remote_ok) return false;
      if (f.nearTown && !c.remote_ok && !(c.towns || []).some((t) => { const m = HM.milesBetween(f.nearTown, t); return m != null && m <= (f.miles || 10); })) return false;
      if (f.minYears != null && c.years_experience < f.minYears) return false;
      if (f.minProperties != null && c.properties_managed < f.minProperties) return false;
      if (f.maxProperties != null && c.properties_managed > f.maxProperties) return false;
      if (f.hostingStyle.length && (c.hosting_style || []).length && !f.hostingStyle.some((s) => (c.hosting_style || []).includes(s))) return false;
      if (f.propertyTiers.length && (c.property_tiers || []).length && !f.propertyTiers.some((t) => (c.property_tiers || []).includes(t))) return false;
      if (f.businessType.length && !f.businessType.includes(c.business_type)) return false;
      if (f.services.length && (c.services || []).length && !f.services.every((s) => (c.services || []).includes(s))) return false;
      if ((f.specialties || []).length && !f.specialties.every((s) => (c.specialties || []).includes(s))) return false;
      if (f.feeModel && c.fee_model !== f.feeModel) return false;
      if (f.verifiedOnly && !c.verified) return false;
      if (f.acceptingOnly && !c.accepting_clients) return false;
      return true;
    });
  }
  // Plain English -> filter schema. Prototype parser; production hands the sentence to Claude with this schema.
  function parseQuery(q) {
    const f = emptyFilters(); const s = q.toLowerCase();
    const has = (k) => new RegExp("\\b" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (k.length <= 4 ? "(s|es|ing)?\\b" : "")).test(s);
    for (const t of HM.TOWNS) if (s.includes(t.name.toLowerCase())) f.towns.push(t.slug);
    if (/wallenpaupack/.test(s)) ["lakeville", "hawley", "lake-ariel", "greentown"].forEach((x) => !f.towns.includes(x) && f.towns.push(x));
    if (/camelback/.test(s) && !f.towns.includes("tannersville")) f.towns.push("tannersville");
    if (/big boulder|jack frost/.test(s)) ["lake-harmony", "blakeslee", "long-pond"].forEach((x) => !f.towns.includes(x) && f.towns.push(x));
    for (const c of HM.COUNTIES) if (new RegExp(c.toLowerCase() + " county").test(s)) f.county = c;
    const yrs = s.match(/(\d+)\+?\s*(?:years?|yrs?)/); if (yrs) f.minYears = +yrs[1];
    const props = s.match(/(?:at least|minimum(?: of)?|over|more than)\s*(\d+)\s*(?:properties|props|doors|homes|listings)/); if (props) f.minProperties = +props[1];
    const under = s.match(/(?:under|fewer than|less than|no more than|max(?:imum)?)\s*(\d+)\s*(?:properties|props|doors|homes|listings)/); if (under) f.maxProperties = +under[1];
    if (/\b(boutique|small portfolio)\b/.test(s) && f.maxProperties == null) f.maxProperties = 15;
    if (/luxury|high[- ]end|upscale|premium/.test(s)) f.propertyTiers.push("luxury");
    if (/budget|affordable|entry[- ]level|cheap/.test(s)) f.propertyTiers.push("budget");
    if (/mid[- ]?range|mid[- ]tier|middle/.test(s)) f.propertyTiers.push("mid-range");
    if (/family[- ]?(run|owned|business)|husband|wife|couple/.test(s)) f.businessType.push("family-run");
    if (/\bsolo\b|one[- ]person|individual/.test(s)) f.businessType.push("solo");
    if (/small team/.test(s)) f.businessType.push("small-team");
    if (/\bagency\b|large firm/.test(s)) f.businessType.push("agency");
    if (/\bremote\b|from anywhere|virtual/.test(s)) f.hostingStyle.push("remote-systems");
    if (/hands[- ]on|\blocal\b|on[- ]site|in[- ]person|boots on the ground/.test(s)) f.hostingStyle.push("hands-on-local");
    if (/full[- ]service|everything|turnkey/.test(s)) f.hostingStyle.push("full-service");
    if (/\bflat\b|fixed fee|monthly fee/.test(s)) f.feeModel = "flat";
    if (/percent|commission|% of/.test(s)) f.feeModel = "percentage";
    if (/\bhybrid\b/.test(s)) f.feeModel = "hybrid";
    if (/verified|vetted|background/.test(s)) f.verifiedOnly = true;
    if (/accepting|taking (new )?clients|available now/.test(s)) f.acceptingOnly = true;
    const svc = { "hot tub": "Hot tub & pool care", pool: "Hot tub & pool care", pricing: "Dynamic pricing", cleaning: "Cleaning coordination", cleaner: "Cleaning coordination", maintenance: "Maintenance", permit: "Licensing & permits", licens: "Licensing & permits", design: "Design & staging", staging: "Design & staging", furnish: "Design & staging", photo: "Photography", report: "Owner reporting", "listing setup": "Listing setup", launch: "Listing setup", messaging: "Guest messaging" };
    for (const [k, v] of Object.entries(svc)) if (has(k) && !f.services.includes(v)) f.services.push(v);
    const spec = { "lake house": "Lake houses", lakefront: "Lake houses", "ski": "Ski-season turnover", "pet": "Pet-friendly homes", "dog": "Pet-friendly homes", "new build": "New-build launches", "new construction": "New-build launches", "large group": "Large groups (10+)", "sleeps 1": "Large groups (10+)", "staging": "Luxury staging" };
    for (const [k, v] of Object.entries(spec)) if (has(k) && !f.specialties.includes(v)) f.specialties.push(v);
    const sk = { "direct booking": "Direct bookings", inspection: "Property inspections", concierge: "Concierge services", turnover: "Cleaning and turnovers", photograph: "Photography", "revenue management": "Pricing and revenue management", "guest messag": "Guest messaging", "setup": "Design and setup" };
    for (const [k, v] of Object.entries(sk)) if (has(k) && !f.specialties.includes(v)) f.specialties.push(v);
    return f;
  }
  function filterChips(f) {
    const chips = []; const add = (label, undo) => chips.push({ label, undo });
    f.towns.forEach((t) => add(HM.townName(t), () => (F.towns = F.towns.filter((x) => x !== t))));
    if (f.county) add(f.county + " County", () => (F.county = null));
    if (f.nearTown) add(`Within ${f.miles || 10} miles of ${HM.townName(f.nearTown)}`, () => (F.nearTown = null));
    if (f.minYears != null) add(`${f.minYears}+ years`, () => (F.minYears = null));
    if (f.minProperties != null) add(`${f.minProperties}+ properties`, () => (F.minProperties = null));
    if (f.maxProperties != null) add(`≤ ${f.maxProperties} properties`, () => (F.maxProperties = null));
    f.hostingStyle.forEach((s) => add(T.hostingStyle[s], () => (F.hostingStyle = F.hostingStyle.filter((x) => x !== s))));
    f.propertyTiers.forEach((s) => add(T.propertyTiers[s], () => (F.propertyTiers = F.propertyTiers.filter((x) => x !== s))));
    f.businessType.forEach((s) => add(T.businessType[s], () => (F.businessType = F.businessType.filter((x) => x !== s))));
    f.services.forEach((s) => add(s, () => (F.services = F.services.filter((x) => x !== s))));
    (f.specialties || []).forEach((s) => add(s, () => (F.specialties = F.specialties.filter((x) => x !== s))));
    if (f.feeModel) add(T.feeModel[f.feeModel], () => (F.feeModel = null));
    if (f.verifiedOnly) add("Listing checked only", () => (F.verifiedOnly = false));
    if (f.acceptingOnly) add("Accepting clients", () => (F.acceptingOnly = false));
    return chips;
  }

  // ---------- Shared UI ----------
  const checkIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>';
  // "Jane Doe" -> "Jane D." for the public display name; empty when we do not know the person's name yet.
  const shortName = (full) => { const p = String(full || "").trim().split(/\s+/).filter(Boolean); return p.length > 1 ? `${p[0]} ${p[p.length - 1][0].toUpperCase()}.` : (p[0] || ""); };
  const verifiedBadge = () => el("span", { class: "badge", title: "Checked by Cathleen Cataldo: one live listing reviewed", html: checkIcon + " Listing checked" });
  const demoTag = (x) => x.is_demo ? el("span", { class: "demo" }, "Example") : null;
  // Seeded, unclaimed profiles (migration 0012, docs/growth/seed-cohosts-policy.md): built from the business's own public
  // page, labelled everywhere, never verified, never ranked above a claimed profile, cannot pitch or be messaged.
  const isSeeded = (c) => c.claim_state === "seeded";
  // Badge wording (docs/trust/approval-checklist.md): say what a person checked. Only checks the data can prove are listed.
  // c.checks is what the admin card recorded at approval (migration 0025); only recorded checks are listed.
  const checkParts = (c) => { const k = c.checks || {}, n = +k.references_called || 0; return [k.listing ? "one live listing reviewed" : null, n ? `${n} reference${n === 1 ? "" : "s"} called` : null, k.insurance ? "insurance document seen" : null, k.video ? "intro video watched" : null].filter(Boolean); };
  const trustLine = (c) => isSeeded(c) ? "Unclaimed · from public sources" : c.preview || (c.status && c.status !== "live") ? "Pending review by Cathleen Cataldo" : checkParts(c).length ? `${c.verified ? "Checked" : "Approved"} by Cathleen Cataldo · ${checkParts(c).join(", ")}` : c.verified ? "Checked by Cathleen Cataldo · one live listing reviewed" : (c.portfolio || []).length ? "Approved by Cathleen Cataldo · profile reviewed, listing not yet checked" : "Approved by Cathleen Cataldo · new co-host, no listing to check yet";
  const profileFeeLine = (c) => c.fee_low == null ? "Fees not provided." : (c.fee_model === "flat" ? `${c.business_name} charges a flat ${rg(money(c.fee_low), money(c.fee_high), " to ")} a month` : `${c.business_name} charges ${c.fee_low === c.fee_high ? c.fee_low : c.fee_low + " to " + c.fee_high}% of booking revenue`) + (c.onboarding_fee ? `, plus a ${money(c.onboarding_fee)} onboarding fee` : "") + (c.min_term_months ? `, ${c.min_term_months}-month minimum` : "") + ".";
  const trustPara = (c) => trustParaBase(c) + (checkParts(c).length ? ` What she checked on this profile: ${checkParts(c).join("; ")}.` : "");
  // Z6: one row per thing a person did or did not check. Only recorded checks read "Checked"; the rest say what is self-reported.
  const trustRows = (c) => { const k = c.checks || {}, n = +k.references_called || 0, nl = (c.portfolio || []).filter((p) => !/^Listing \d+$/.test(p.title || "")).length;
    return [
      [true, "Approved by a person", `Cathleen Cataldo reviews every co-host profile by hand before it goes live${k.at ? `. Approved ${shortDate(k.at)}.` : ". The approval date was not recorded."}`],
      [!!k.listing || !!c.verified, "A live listing", k.listing || c.verified ? "She opened one listing this co-host runs and matched its rating and review count to what they told us." : `${nl ? pl(nl, "listing", "listings") + " reported by the co-host, not yet opened by Pairhost." : "No listing has been shown to us yet."}`],
      [n > 0, "References", n ? `${pl(n, "owner reference", "owner references")} called.` : "No reference has been called."],
      [!!k.insurance, "Insurance", k.insurance ? "A current insurance document was seen." : c.insured ? "The co-host says they are insured. We have not seen the document." : "No insurance document seen."],
      [!!k.video, "Intro video", k.video ? "She watched the intro video." : "No intro video was checked."],
      [false, "Business registration", c.registered_business ? "The co-host says the business is registered. Pairhost has not looked it up." : "Not stated by the co-host."]
    ]; };
  const trustParaBase = (c) => c.verified ? "Checked by Cathleen Cataldo, who approves every co-host on Pairhost. What was checked: a live listing this co-host runs, with the rating and review count matching what they told us (\"checked\"). A check is a review of what the co-host showed us, not a guarantee of their work." : "Approved by Cathleen Cataldo, who approves every co-host on Pairhost. She reviewed the profile; a listing has not been checked yet, so ratings read \"reported\". An approval is a review of what the co-host showed us, not a guarantee of their work.";
  const cathleenLine = () => el("p", { class: "fine", style: "margin:12px 0 0;text-align:left" }, "Every co-host on Pairhost is approved by Cathleen Cataldo, founder of Discovered In Travels. She co-hosts 11 homes in the Poconos herself. She reads every profile, opens a listing they run, and calls their references before the badge goes on.");
  const seededTag = () => el("span", { class: "badge seeded" }, "Unclaimed · from public sources");
  // Paid placement (migration 0011): Pro profiles sort before free ones (after the seeded rule); Featured listings sort first while featured_until is in the future.
  const isPro = (c) => c.plan === "pro" && !isSeeded(c);
  const foundingBadge = (c) => c && c.founding && c.status === "live" ? el("span", { class: "badge founding", title: "One of the first co-hosts on Pairhost in this market" }, "\u2605 Founding co-host") : null;
  const proBadge = () => el("span", { class: "badge pro", title: "Co-host Pro subscriber" }, "★ Pro");
  const isFeatured = (p) => !!(p.featured_until && new Date(p.featured_until) > Date.now());
  const featuredTag = () => el("span", { class: "tag featured" }, "★ Featured");
  const featuredFirst = (a, b) => isFeatured(b) - isFeatured(a);
  const shortDate = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const inNativeShell = () => !!(window.SH_NATIVE || location.protocol === "pairhost:");
  const sortCohosts = (list) => list.slice().sort((a, b) => (isSeeded(a) - isSeeded(b)) || (isPro(b) - isPro(a)) || (isSeeded(a) ? a.business_name.localeCompare(b.business_name) : 0));
  const feeText = (c) => c.fee_low == null ? "Fees not provided" : c.fee_model === "flat" ? `${rg(money(c.fee_low), money(c.fee_high), "–")}/mo` : `${rg(c.fee_low, c.fee_high, "–")}% of revenue`;
  // Short profiles (docs/product/easy-onboarding.md): blank optional fields read as "Not provided", never "0 years", and the headline writes itself.
  const autoHeadline = (c) => { const names = (c.towns || []).map(HM.townName); const where = names.length ? `Co-host in ${names[0]}${names.length > 1 ? ` and ${names.length - 1} more town${names.length > 2 ? "s" : ""}` : ""}` : "Remote co-host across the Poconos"; const fee = c.fee_low == null ? "" : c.fee_model === "flat" ? ` · ${rg(money(c.fee_low), money(c.fee_high), " to ")} a month` : ` · ${rg(c.fee_low, c.fee_high, " to ")}% of revenue`; return where + fee; };
  const headlineOf = (c) => c.headline || autoHeadline(c);
  // A headline cut off with "..." that the bio then repeats in full is dropped, so the text shows once.
  const dupHead = (c) => { const h = String(c.headline || "").trim(), b = String(c.bio || "").trim(); const m = h.match(/^(.*?)\s*(…|\.\.\.)$/); return !!(m && b && b.toLowerCase().startsWith(m[1].toLowerCase())); };
  const expLine = (c) => { const p = []; if (c.years_experience > 0) p.push(pl(c.years_experience, "yr", "yrs")); if (c.properties_managed > 0) p.push(`${pl(c.properties_managed, "property", "properties")}`); return p.length ? p.join(" · ") : "Experience not provided"; };
  const styleLine = (c) => { const h = c.hosting_style || []; return h.length && h.length < Object.keys(T.hostingStyle).length ? h.map((x) => T.hostingStyle[x]).join(", ") : ""; };
  const townsText = (c) => { const names = (c.towns || []).map(HM.townName); return names.length > 3 ? names.slice(0, 3).join(", ") + ` +${names.length - 3}` : names.join(", "); };

  // Card image: a seeded business's photo_url is its logo (contained on white); a claimed co-host's photo covers; no image gets a quiet monogram.
  function cohostCardImage(c) {
    const mono = () => el("div", { class: "ph mono", style: `background-image:linear-gradient(rgba(26,16,22,.10),rgba(26,16,22,.10)),url('${homeFor(c.slug || c.id).src}')` }, el("div", { class: "ini name" }, c.business_name || ""));
    if (!c.photo_url) return mono();
    const box = el("div", { class: "ph " + (isSeeded(c) ? "logo" : "cover"), style: isSeeded(c) ? "" : `background:url('${c.photo_url}') center/cover no-repeat` });
    if (isSeeded(c)) { const img = el("img", { src: c.photo_url, alt: `${c.business_name} logo`, loading: "lazy", decoding: "async" }); img.onerror = () => box.replaceWith(mono()); box.append(img); }
    return box;
  }
  function cohostCard(c, ctx) {
    const drive = ctx && ctx.town ? driveNote(c, ctx.town) : null;
    if (ctx && ctx.compact && isSeeded(c)) return el("a", { class: "card compact", href: `/cohost/${c.slug}` }, el("div", { class: "name" }, c.business_name), el("div", { class: "meta2" }, [T.businessType[c.business_type] || c.business_type, "public listing, not joined yet"].filter(Boolean).join(" · ")));
    return el("a", { class: "card", href: `/cohost/${c.slug}` },
      cohostCardImage(c),
      el("div", { class: "body" },
        el("div", { class: "row1" }, el("div", { class: "name" }, c.business_name), isSeeded(c) ? el("div", { class: "rating unclaimed" }, "Unclaimed") : ownerRating(c) ? el("div", { class: "rating" }, `★ ${ownerRating(c).avg.toFixed(2)} (${ownerRating(c).n})`) : null),
        el("div", { class: "typeline" }, [T.businessType[c.business_type] || c.business_type, isSeeded(c) ? null : (c.property_tiers || []).map((t) => T.propertyTiers[t]).join(" · ")].filter(Boolean).join(" · "), demoTag(c)),
        isSeeded(c) ? null : el("div", { class: "m", style: "margin:2px 0 4px" }, trustLine(c)),
        !isSeeded(c) && (c.specialties || []).length ? el("div", { class: "m", style: "margin:0 0 4px" }, "Skills: " + c.specialties.slice(0, 3).join(", ") + (c.specialties.length > 3 ? ` +${c.specialties.length - 3} more` : "")) : null,
        el("div", { class: "meta" }, (c.towns || []).length ? townsText(c) + (c.remote_ok ? " · Remote OK" : "") : c.work_mode === "elsewhere" && c.region ? `${c.region}, ${c.country}` : c.work_mode === "remote" ? "Remote, anywhere" + ((c.languages || []).length ? " · " + c.languages.join(", ") : "") : "Towns not provided", drive ? el("span", { class: "drive" }, ` · ${drive}`) : null, cohostPlatforms(c).length ? el("span", { class: "plats" }, cohostPlatforms(c).map((k) => el("span", { class: "plat" }, PLATFORM[k]))) : null),
        el("div", { class: "meta2" }, isSeeded(c) ? "Public listing, not joined yet" : `${[expLine(c), styleLine(c)].filter(Boolean).join(" · ")}${c.capacity_open ? ` · room for ${c.capacity_open}` : c.capacity_open === 0 ? " · full" : ""}`),
        el("div", { class: "fee" }, isSeeded(c) ? el("span", { class: "nofee" }, "Fees on request") : [el("b", {}, feeText(c)), c.verified ? [" · ", verifiedBadge()] : null, foundingBadge(c) ? [" · ", foundingBadge(c)] : null, isPro(c) ? [" · ", proBadge()] : null])));
  }
  function townSelect(name, value, { any = "Any town", required = false } = {}) {
    const sel = el("select", { name, required, "aria-label": any });
    sel.append(el("option", { value: "" }, any));
    for (const county of HM.COUNTIES) {
      const og = el("optgroup", { label: county + " County" });
      HM.TOWNS.filter((t) => t.county === county).forEach((t) => og.append(el("option", { value: t.slug, selected: value === t.slug }, t.name)));
      sel.append(og);
    }
    return sel;
  }
  function filterBar() {
    const bar = el("div", { class: "wrap" });
    let popIdx = 0;
    const makePop = (label, isOn, body) => {
      const idx = popIdx++;
      const wrap = el("div", { class: "fsel" });
      const btn = el("button", { class: "fbtn" + (isOn ? " on" : "") }, label, el("span", { class: "caret" }, "▼"));
      const pop = el("div", { class: "fpop" + (idx === OPEN_POP ? "" : " hidden") }, body);
      btn.onclick = (e) => { e.stopPropagation(); const open = !pop.classList.contains("hidden"); document.querySelectorAll(".fpop").forEach((p) => p.classList.add("hidden")); OPEN_POP = open ? -1 : idx; if (!open) { pop.classList.remove("hidden"); placePop(); } };
      pop.onclick = (e) => e.stopPropagation(); wrap.append(btn, pop); return wrap;
    };
    const checks = (map, arr, key) => Object.entries(map).map(([k, v]) => el("label", {}, el("input", { type: "checkbox", checked: arr.includes(k), onchange: (e) => { F[key] = e.target.checked ? [...F[key], k] : F[key].filter((x) => x !== k); softFilters(); } }), v));
    const ts = townSelect("town", F.towns[0] || "", { any: "Anywhere in the Poconos" }); ts.onchange = (e) => { F.towns = e.target.value ? [e.target.value] : []; softFilters(); };
    const cs = el("select", { onchange: (e) => { F.county = e.target.value || null; softFilters(); } }, el("option", { value: "" }, "Any county"), HM.COUNTIES.map((c) => el("option", { value: c, selected: F.county === c }, c + " County")));
    bar.append(makePop(F.towns.length ? HM.townName(F.towns[0]) + (F.towns.length > 1 ? ` +${F.towns.length - 1}` : "") : F.county ? F.county + " County" : "Town", F.towns.length > 0 || !!F.county, el("div", {}, el("div", { style: "font-size:13px;margin-bottom:6px" }, "Town"), ts, el("div", { style: "font-size:13px;margin:10px 0 6px" }, "or county"), cs)));
    const yr = el("input", { type: "range", min: 0, max: 15, "aria-label": "Minimum years co-hosting", value: F.minYears ?? 0, oninput: (e) => { F.minYears = +e.target.value || null; softResultsSoon(); }, onchange: refreshFilterBar });
    bar.append(makePop(F.minYears ? `${F.minYears}+ years` : "Experience", F.minYears != null, el("div", {}, el("div", { style: "font-size:13px;margin-bottom:6px" }, "Minimum years of experience"), yr, el("div", { class: "rowv" }, el("span", {}, "Any"), el("span", {}, "15+")))));
    const pr = el("input", { type: "range", min: 0, max: 50, step: 5, "aria-label": "Minimum properties managed", value: F.minProperties ?? 0, oninput: (e) => { F.minProperties = +e.target.value || null; softResultsSoon(); }, onchange: refreshFilterBar });
    bar.append(makePop(F.minProperties ? `${F.minProperties}+ properties` : "Portfolio size", F.minProperties != null, el("div", {}, el("div", { style: "font-size:13px;margin-bottom:6px" }, "Minimum properties managed"), pr, el("div", { class: "rowv" }, el("span", {}, "Any"), el("span", {}, "50+")))));
    const nts = townSelect("nearTown", F.nearTown || "", { any: "Choose your town" }); nts.onchange = (e) => { F.nearTown = e.target.value || null; softFilters(); };
    bar.append(makePop(F.nearTown ? `Within ${F.miles || 10} mi of ${HM.townName(F.nearTown)}` : "Distance", !!F.nearTown, el("div", {}, el("div", { style: "font-size:13px;margin-bottom:6px" }, "Within 10 miles of my town"), nts, el("div", { style: "margin-top:8px" }, [10, 25, 50].map((n) => el("label", {}, el("input", { type: "radio", name: "miles", checked: (F.miles || 10) === n, onchange: () => { F.miles = n; softFilters(); } }), `${n} miles`))), el("p", { class: "fine", style: "text-align:left" }, "Straight-line distance from town centers. Remote co-hosts always show."))));
    bar.append(makePop("Skills", (F.specialties || []).length > 0, el("div", { style: "columns:2" }, T.specialties.map((s) => el("label", {}, el("input", { type: "checkbox", checked: (F.specialties || []).includes(s), onchange: (e) => { F.specialties = e.target.checked ? [...(F.specialties || []), s] : (F.specialties || []).filter((x) => x !== s); softFilters(); } }), s)))));
    bar.append(makePop("Hosting style", F.hostingStyle.length > 0, el("div", {}, checks(T.hostingStyle, F.hostingStyle, "hostingStyle"))));
    bar.append(makePop("Property tier", F.propertyTiers.length > 0, el("div", {}, checks(T.propertyTiers, F.propertyTiers, "propertyTiers"))));
    bar.append(makePop("Business type", F.businessType.length > 0, el("div", {}, checks(T.businessType, F.businessType, "businessType"))));
    bar.append(makePop("Services", F.services.length > 0, el("div", { style: "columns:2" }, T.services.map((s) => el("label", {}, el("input", { type: "checkbox", checked: F.services.includes(s), onchange: (e) => { F.services = e.target.checked ? [...F.services, s] : F.services.filter((x) => x !== s); softFilters(); } }), s)))));
    bar.append(makePop("Fee model", !!F.feeModel, el("div", {}, Object.entries(T.feeModel).map(([k, v]) => el("label", {}, el("input", { type: "radio", name: "fee", checked: F.feeModel === k, onchange: () => { F.feeModel = k; softFilters(); } }), v)), el("label", {}, el("input", { type: "radio", name: "fee", checked: !F.feeModel, onchange: () => { F.feeModel = null; softFilters(); } }), "Any"))));
    bar.append(el("button", { class: "fbtn" + (F.verifiedOnly ? " on" : ""), onclick: () => { F.verifiedOnly = !F.verifiedOnly; softFilters(); } }, "Listing checked"));
    bar.append(el("button", { class: "fbtn" + (F.acceptingOnly ? " on" : ""), onclick: () => { F.acceptingOnly = !F.acceptingOnly; softFilters(); } }, "Accepting clients"));
    if (filterChips(F).length) bar.append(el("button", { class: "fclear", onclick: () => { F = emptyFilters(); aiQuery = ""; draftQuery = ""; const i = $("#sx-what"); if (i) i.value = ""; softFilters(); focusResults(); } }, "Clear all"));
    return el("div", { class: "filters", id: "home-filters" }, bar);
  }
  // Filter changes update the chips, the results and the filter bar in place. The page does not re-render,
  // so scroll position, the open popover, slider drags and the typed search text all survive.
  // Popovers are position:fixed so the bar's horizontal scroll cannot clip them (it hid every dropdown before Nov 4).
  // Desktop: under the button, kept on screen. Phones: CSS turns the open popover into a bottom sheet.
  const placePop = () => { const pop = document.querySelector(".fpop:not(.hidden)"); if (!pop) return; if (innerWidth < 760) { pop.style.top = pop.style.left = ""; return; } const b = pop.previousElementSibling.getBoundingClientRect(); pop.style.top = b.bottom + 8 + "px"; pop.style.left = Math.max(16, Math.min(b.left, innerWidth - pop.offsetWidth - 16)) + "px"; };
  window.addEventListener("scroll", placePop, { passive: true }); window.addEventListener("resize", placePop);
  let HOME_ALL = false; let OPEN_POP = -1; let draftQuery = ""; let softRaf = 0;
  const chipsEl = () => {
    const chips = filterChips(F); if (!chips.length) return null;
    return el("div", { class: "ai-understood" }, aiQuery ? "Understood as:" : "Filters:", chips.map((c) => el("span", { class: "chip" }, c.label, el("button", { "aria-label": "remove " + c.label, onclick: () => { c.undo(); aiQuery = ""; draftQuery = ""; const i = $("#sx-what"); if (i) i.value = ""; softFilters(); focusResults(); } }, "×"))));
  };
  const skeletonGrid = () => el("div", { class: "grid", "aria-busy": "true", "aria-label": "Loading co-hosts" }, [0, 1, 2, 3, 4, 5].map(() => el("div", { class: "card skel" }, el("div", { class: "ph" }), el("div", { class: "body" }, el("div", { class: "sk-line", style: "width:70%" }), el("div", { class: "sk-line", style: "width:90%" }), el("div", { class: "sk-line", style: "width:50%" })))));
  function resultsSection() {
    const res = applyFilters(S.cohosts.filter((c) => c.status === "live"), F);
    return el("div", { class: "wrap", id: "results" },
      el("div", { class: "results-hd" }, el("h2", {}, F.towns.length ? `Co-hosts serving ${HM.townName(F.towns[0])}` : F.county ? `Co-hosts in ${F.county} County` : "All co-hosts"), el("span", { class: "count" }, S.loaded ? `${res.length} of ${S.cohosts.length}` : "loading…")),
      S.loaded && !S.cohosts.some((c) => !isSeeded(c) && c.status === "live") ? emptyCard("Approved co-hosts are joining now", "Cathleen checks every co-host before they go live. The businesses below are public listings that have not joined yet. Check your home free and get quotes the day the first ones are approved.", ["Check my listing, free", "/check"], ["Join as a co-host", "/join/cohost"]) : null,
      !S.loaded ? skeletonGrid() : res.length ? (() => { const cap = location.pathname === "/" && !filterChips(F).length && !HOME_ALL && res.length > 6; const shown = cap ? res.slice(0, 6) : res, jn = shown.filter((c) => !isSeeded(c)), ot = shown.filter(isSeeded); return el("div", {}, jn.length ? el("div", { class: "grid" }, jn.map((c) => cohostCard(c))) : null, ot.length ? [el("h3", { class: "town-sub" }, jn.length ? "Other local managers" : "Local managers (public listings, not joined yet)"), el("div", { class: "town-list" }, ot.map((c) => cohostCard(c, { compact: true })))] : null, cap ? el("p", { style: "text-align:center;margin:20px 0 0" }, el("button", { class: "btn lg", type: "button", onclick: () => { HOME_ALL = true; softResults(); } }, `Show all ${res.length} co-hosts`)) : null); })() : emptyCard("No co-host matches every filter", "Remove one filter to widen the list, or check your home free and matching co-hosts come to you.", ["Check my listing, free", "/check"]));
  }
  function softResults() { const r = $("#results"), c = $(".ai-chips"); if (!r || !c) return; c.replaceChildren(...[chipsEl()].filter(Boolean)); r.replaceWith(resultsSection()); }
  const softResultsSoon = () => { clearTimeout(softRaf); softRaf = setTimeout(softResults, 30); };
  function refreshFilterBar() {
    const old = $("#home-filters"); if (!old) return;
    const items = [...old.querySelectorAll("input,select,button")]; const at = items.indexOf(document.activeElement);
    const fresh = filterBar(); old.replaceWith(fresh);
    placePop();
    if (at >= 0) { const n = fresh.querySelectorAll("input,select,button")[at]; if (n) n.focus({ preventScroll: true }); }
  }
  function softFilters() { softResults(); refreshFilterBar(); syncPicks(); }
  const focusResults = () => { const r = $("#results"); if (r) { r.tabIndex = -1; r.focus({ preventScroll: true }); } };
  // Per-town page: market data, co-hosts serving the town, properties there. Real URL for search engines.
  function viewTown(slug) {
    const t = HM.townBySlug(slug); if (!t) return notFound("town");
    const mkt = HM.MARKET_STATS.find((m) => m.market === t.market);
    const cohosts = S.cohosts.filter((c) => c.status === "live" && ((c.towns || []).includes(slug) || c.remote_ok)).sort((a, b) => (isSeeded(a) - isSeeded(b)) || (isPro(b) - isPro(a)) || ((b.towns || []).includes(slug) - (a.towns || []).includes(slug)) || (b.rating || 0) - (a.rating || 0));
    const props = S.listings.filter((p) => p.town_slug === slug && !p.is_demo).sort(featuredFirst);
    const siblings = HM.TOWNS.filter((x) => x.market === t.market && x.slug !== slug);
    setMeta(`${t.name}, PA co-hosts and short-term rental data · Pairhost`, `${cohosts.length} co-host${cohosts.length === 1 ? "" : "s"} serving ${t.name}, ${t.county} County${mkt ? `. AirDNA reports ${money(mkt.revenue)} average annual revenue and ${pct(mkt.occ)} occupancy in the ${mkt.name} market` : ""}. For short-term rental owners. Compare fees, then get quotes free.`);
    const fact = (b, s) => el("div", { class: "fact" }, el("div", {}, el("b", {}, b), el("span", {}, s)));
    return el("div", { class: "wrap board" },
      el("div", { class: "board-hd town-hd" }, el("div", {}, el("p", { class: "eyebrow" }, `${t.county} County, Pennsylvania`), el("h1", {}, `Co-hosts in ${t.name}, PA`), el("p", {}, `${(() => { const j = cohosts.filter((c) => !isSeeded(c)).length, o = cohosts.length - j; return j ? `${j} Pairhost co-host${j === 1 ? "" : "s"}${o ? ` and ${o} other local manager${o === 1 ? "" : "s"}` : ""}` : `${o} local manager${o === 1 ? "" : "s"}, none joined Pairhost yet`; })()} serve ${t.name}${props.length ? ` · ${props.length} propert${props.length === 1 ? "y" : "ies"} in the feed` : ""}.`)), el("div", { class: "town-acts" }, el("a", { class: "btn primary", href: `/check?town=${slug}` }, `Check my ${t.name} listing, free`), el("a", { class: "btn", href: "/join/owner", onclick: () => { WZ.owner = { ...(WZ.owner || {}), town_slug: slug }; if (WZ.owner.mode === "private") delete WZ.owner.mode; saveWz("owner"); } }, "Get quotes"), el("a", { class: "town-quiet", href: "/join/owner?mode=private", onclick: () => { startPrivate(); WZ.owner.town_slug = slug; saveWz("owner"); } }, "Switching co-hosts? Search quietly"))),
      mkt ? el("div", { class: "sec", style: "border:0;padding-top:0" }, el("h3", {}, `${t.name} short-term rental market`), el("p", { style: "margin-bottom:12px" }, `AirDNA reports ${t.name} within its ${mkt.name} market${siblings.length ? ` together with ${siblings.map((x) => x.name).join(", ")}` : ""}.`), el("div", { class: "facts", style: "grid-template-columns:repeat(auto-fit,minmax(150px,1fr))" }, fact(mkt.active.toLocaleString(), "Active listings (Airbnb, Vrbo, Booking.com)"), mkt.vrbo_active ? fact(mkt.vrbo_active.toLocaleString(), "Of which on Vrbo") : null, fact(money(mkt.revenue), "Avg annual revenue"), fact(pct(mkt.occ), "Occupancy"), fact(money(mkt.adr), "Average daily rate"), fact(money(Math.round(mkt.adr * mkt.occ)), "RevPAR"), fact(mkt.score, "AirDNA Market Score")), marketNote()) : null,
      (() => {
        const r = calcFees(slug, 3); const mk = r.mkt; const n = r.pool.length; const rng = (x) => x.low === x.high ? `${x.low}%` : `${rg(x.low, x.high, " to ")}%`;
        if (!r.pctRange && !r.flatRange) return el("div", { class: "note", style: "margin:0 0 16px" }, el("p", { style: "margin:0" }, `Co-hosts in the Poconos usually charge 15% to 30% of booking revenue, and about 10% for listing-only help. No co-host has published fees for ${t.name} on Pairhost yet. `, el("a", { href: `/check?town=${slug}`, style: "text-decoration:underline;font-weight:600" }, `Check my ${t.name} listing, free`), "."), el("p", { class: "fine", style: "text-align:left;margin:6px 0 0" }, "Range from public co-host pages and host forums, December 2026."));
        const one = r.pctRange && r.pctRange.n === 1; const examples = r.pool.length && r.pool.every((c) => c.is_demo);
        const lead = r.pctRange ? (one ? `A co-host serving ${t.name} publishes ${rng(r.pctRange)} of booking revenue` : `Co-hosts serving ${t.name} publish fees from ${rng(r.pctRange)} of booking revenue`) : `Co-hosts serving ${t.name} publish flat fees`;
        return el("div", { class: "note", style: "margin:0 0 16px" }, el("p", { style: "margin:0" }, lead, r.dollars && mk ? `, about ${rg(money(r.dollars.low), money(r.dollars.high), " to ")} a year on a typical 3 BR here (AirDNA, ${HM.MARKET_AS_OF})` : "", r.flatRange ? `${r.pctRange ? ", or" : ":"} a flat ${rg(money(r.flatRange.low), money(r.flatRange.high), " to ")} a month` : "", ".", r.scope === "town" ? "" : ` No co-host lists ${t.name} yet, so this is the ${r.scope === "county" ? t.county + " County" : "Poconos"} range.`),
          el("p", { class: "fine", style: "text-align:left;margin:6px 0 0" }, `Fee ranges are what live co-hosts publish on Pairhost, checked at approval.${examples ? " Until the first real co-hosts are approved, ranges come from example profiles." : ""}`));
      })(),
      el("div", { class: "results-hd" }, el("h2", {}, `Co-hosts serving ${t.name}`), el("a", { class: "count", href: "/", style: "text-decoration:underline", onclick: () => { F = { ...emptyFilters(), towns: [slug] }; } }, "Filter all co-hosts")),
      cohosts.length ? (() => { const joined = cohosts.filter((c) => !isSeeded(c)), other = cohosts.filter(isSeeded); const list = el("div", { class: "town-list" }, other.slice(0, 3).map((c) => cohostCard(c, { compact: true })));
        const more = other.length > 3 ? el("button", { class: "btn town-more", type: "button" }, `Show all ${other.length} other local managers`) : null; if (more) more.onclick = () => { list.replaceChildren(...other.map((c) => cohostCard(c, { compact: true }))); more.remove(); };
        return el("div", {}, joined.length ? el("div", { class: "grid" }, joined.map((c) => cohostCard(c))) : null, other.length ? [el("h3", { class: "town-sub" }, joined.length ? "Other local managers" : "Local managers (public listings)"), list, more] : null); })() : el("div", { class: "empty" }, "No co-hosts list this town yet. Short-term rental owners can still get quotes: ", el("a", { href: "/join/owner", style: "text-decoration:underline" }, "Get quotes"), " or ", el("a", { href: "/join/cohost", style: "text-decoration:underline" }, "Be the first co-host"), "."),
      props.length ? [el("div", { class: "results-hd" }, el("h2", {}, `Properties in ${t.name}`)), el("div", { class: "grid" }, props.map(propCard))] : null);
  }
  // Page copy wired from the other desks' drafts (docs/trust/privacy-and-terms-draft.md, docs/support/faq.md,
  // docs/growth/switching-guide.md, docs/trust/approval-checklist.md). Regenerate with the snippet in docs/00_index.md when they change.
  const LEGAL = {"privacy": [["Who we are", ["Pairhost is run by Discovered In Travels, Poconos, Pennsylvania. It pairs short-term rental owners with independent co-hosts. Questions about this policy go to support@pairhost.co."]], ["What we collect", ["Account details: your name, email address, and your phone number if you add it. If you sign in with Apple, we receive the name and email Apple passes to us. Apple may give us a relay address (ending in privaterelay.appleid.com) instead of your real email; mail we send to it is forwarded by Apple, and we never see your real address unless you share it.", "Profile and property information you enter: for co-hosts, the five-step profile (business, towns, services, fees and terms, portfolio listings with the ratings you report, insurance and registration status, an intro video link). For owners, the property details, performance figures you type in, and your brief.", "Private trust material: the two owner references you give (name, email, property) and the insurance certificate you may upload.", "Messages you send inside Pairhost, pitches, follow-ups and reviews.", "Usage events: page views, searches, pitches sent, reveals, contact shares, reviews, sign-in steps, and which step of the quote, join and claim forms was reached (never what you typed). These are recorded in our own database with your account id (when you are signed in), the event name, the page path, a random visitor code kept in your browser's local storage (it is not linked to your name, email or account, and lets us count visitors once instead of page loads) and a few non-identifying properties (for example how many towns a profile has). Clearing your browser data resets the code. We set no tracking cookies and use no third-party analytics or advertising trackers.", "Market counts on town and market pages are Pairhost totals and are not about you."]], ["How we use it", ["To run the marketplace: show profiles and properties, score leads for co-hosts, deliver messages, verify ownership claims and co-host profiles, send the emails you ask for (confirmation, new message, approval, digests when the email layer is live), and understand which features are used. We do not sell personal data."]], ["Marketing email and text messages", ["We keep a marketing contact record for each person who signs up or joins a waitlist: your name, email address, role (owner, co-host or both), the towns you work in, how many properties you own or manage, your phone number if you give one, your answer to \"How did you hear about Pairhost?\", and where you first came from (the UTM tags in the link you clicked, the website that sent you, the first Pairhost page you opened, and a co-host referral code if you used one). We keep this to run Pairhost, to see which channels bring in the owners and co-hosts we serve, and, only if you say yes, to send you marketing.", "Marketing email is opt-in. The box \"Send me Pairhost tips and Poconos market updates by email\" starts unticked. If you tick it we save the date and the exact words you saw. Texts are separate: the box \"Text me about new leads or quotes\" also starts unticked and needs a phone number. Leaving either box unticked never blocks sign-up or any feature.", "Every marketing email carries a one-click unsubscribe link and a link to Preferences (pairhost.co/preferences), where you can turn email and texts on or off at any time. When you unsubscribe we stop marketing email right away and keep a record that you did so, so that we never email you again by mistake. Messages about your account, leads, quotes and conversations on Pairhost are not marketing and keep arriving. We never sell or share contact details with advertisers, data brokers or other companies, and we use no third-party advertising trackers. Our email provider, Resend, sends the messages for us under this policy."]], ["Private search and masking", ["An owner who is already working with a co-host can search privately. In that case co-hosts see an anonymous card: bedrooms, baths, sleeps, tier, your brief, and performance rounded (revenue to the nearest $5,000, average daily rate to $10, occupancy to five points). Your title, listing link, photos, reviews, rating, map point, area and name are not shown. Masking is enforced in the database, not only on screen.", "Block list: you can hide your search from named co-hosts. They never see the listing in any feed, town page or leads list, and the pitch and message functions refuse them server-side.", "Reveal: inside a conversation you may reveal your property's title, town, area and listing link to one co-host. Only that co-host sees it. Nothing is revealed without your click."]], ["References and insurance documents", ["Owner references are stored in a private table that only you and Pairhost administrators can read. They are never shown publicly. We may contact a reference during approval and record that we did.", "An insurance certificate you upload is stored in a private storage bucket. It can be opened only by you and by Pairhost administrators, through a link that expires after ten minutes. It is never shown to owners. Owners see only the word \"insured\" and, if we checked your listing, the Listing checked badge."]], ["Messaging and contact details", ["Conversations happen inside Pairhost. Your email and phone are not shown to the other person until both of you press \"Share my contact\" in the same conversation. After both have shared, each side sees the other's name, email and phone. Pairhost administrators can read conversations to investigate abuse.", "You can report or block the other person from inside any conversation. Reports are read by a person; blocking hides their conversations from you and stops new messages and pitches both ways."]], ["Who sees what", ["Approved co-host profiles are public. Listings that are On and not private are public. Private listings are masked as described above. Owners of claimed listings control whether a listing is On or Off. Reviews appear on the co-host's public profile under your first name and last initial."]], ["The iOS app", ["The Pairhost iOS app is the same website inside a native shell. It stores your sign-in token on the device. It asks for camera or photo library access only when you choose to add a photo. External links open in Safari's in-app view. We do not collect device identifiers or location."]], ["Storage and security", ["Data is stored with Supabase (PostgreSQL, United States) behind row-level security, so each account can read only what this policy allows. Photos you upload for profiles and properties are public URLs. Trust documents are in a private bucket."]], ["Keeping and deleting data", ["We keep your data while your account exists. To delete your account, email support@pairhost.co from the address on the account. We remove your profile, listings, references, documents, messages and reviews you wrote within 30 days, except records we must keep for legal reasons. Usage events are kept without your account id once the account is gone. You can also ask for a copy of your data."]], ["Your rights", ["You can see, correct, export or delete your data on request. Pennsylvania and other state laws may give you further rights; write to us and we will honor them. We do not knowingly collect data from anyone under 18."]], ["Changes", ["We post changes here with a date. Material changes are announced in the app.", "---"]]], "terms": [["The service", ["Pairhost is a marketplace run by Discovered In Travels that connects short-term rental owners and investors with independent co-hosts. We show profiles, listings and messages. We approve co-hosts by hand, but approval is a review of what they told us, not a guarantee of their work.", "Pairhost is not a party to any agreement you make with someone you meet here. Your management agreement, fees, insurance and performance are between you and the other person. We take no commission on management fees and we do not guarantee outcomes, revenue or occupancy."]], ["Accounts", ["You must be 18 or older and give accurate information. One account per person and one profile per co-hosting business. You may sign in with email or, in the iOS app, with Apple. You are responsible for what happens under your account."]], ["Owners never pay", ["Owners use Pairhost free: posting or claiming a property, searching privately, receiving pitches and messaging co-hosts cost nothing. Owners may optionally buy a Featured placement when that is offered. Fees, when charged, are shown before purchase."]], ["Co-host plans", ["Co-hosts on the free plan get a full profile, unlimited replies to owner messages, the daily feed and three outbound pitches per 30 days, enforced by our system. A Pro plan with unlimited pitches and other features may be offered; its price is shown before purchase and fees are non-refundable except where the law requires. Founding co-hosts may receive Pro free for a stated period."]], ["Founding co-hosts", ["Founding places are limited to 10 per market (a county in the Poconos, and one pool for co-hosts who work remotely) and 100 in all. A place is held when you join with a valid founding code and is confirmed when Cathleen approves your profile. A founding co-host pays nothing for any lead for 12 months from approval, is offered new leads in their towns before other co-hosts, and keeps a Founding co-host badge on their profile. Once granted, these are not taken away. If the places in your market are taken, you join on the standard terms: your first 20 leads are free. Pairhost makes no promise about how many leads you will receive or what you will earn."]], ["Listings and claims", ["You may only post or claim a property you own or have written authority to manage. To verify a claim you paste a code we give you into the listing's public description; our system checks for it, and an administrator may verify by hand. Codes expire after 14 days. Misrepresenting ownership results in removal of the listing and may result in suspension.", "Pre-listed market data on unclaimed listings is public information. Owners may turn a listing Off or hide it at any time."]], ["Private search", ["Owners may search privately. Co-hosts must not attempt to identify a private owner or property by any means other than the owner's own reveal, must not share anything an owner reveals to them in a conversation, and must not contact an owner's current co-host about a private search. Doing so results in suspension."]], ["Co-host profiles and trust", ["Profiles must describe a real business you operate. Portfolio ratings and review counts you report must match the public listing. References must be real owners you work with and must agree to be contacted. An uploaded insurance document must be a current certificate for you or your business. We may contact references, check listings, and mark a profile's listing as checked or not at our discretion. We may remove the badge or suspend a profile when information turns out to be inaccurate."]], ["Messaging and contact", ["Messages, pitches and follow-ups stay inside Pairhost until both sides choose to share contact details. Do not put contact details, social handles or links to off-platform messaging in profiles, listings or pitches. Do not use messaging for spam, harassment, discrimination, or solicitation unrelated to co-hosting. We may read conversations to investigate a report and may remove messages or accounts that break these terms."]], ["Reviews", ["Only an owner who has a conversation with a co-host on Pairhost may review that co-host, one review per owner. Reviews must describe a real engagement and must not be traded for anything. We may remove reviews that break these terms. Co-hosts may not review themselves or ask anyone to post a review on their behalf."]], ["Conduct", ["No spam, harassment, discriminatory statements or behavior, false information, scraping, or schemes that misuse our messaging. No promises of guaranteed income or occupancy in profiles or pitches. We may remove content, suspend or close accounts that break these rules, and we may do so without notice when safety or a private search is at risk.", "Anyone can report or block another account from inside a conversation. Accounts are limited to 30 messages an hour and co-hosts to 10 pitches a day; suspended accounts cannot message, pitch or publish."]], ["The iOS app", ["The iOS app is licensed to you for personal use on Apple devices you own or control, under these terms and Apple's standard end-user terms. Apple is not responsible for the app or its content. Apple and its subsidiaries are third-party beneficiaries of this section and may enforce it."]], ["Intellectual property", ["You keep what you post and give us a license to show it on Pairhost to run the service. The Pairhost name, wordmark and site are ours."]], ["Liability", ["The service is provided as is. To the extent permitted by law, we are not liable for the acts of any owner or co-host you meet here, and our total liability to you is limited to the fees you paid us in the prior 12 months, or $100 if you paid none."]], ["Ending your account", ["You may close your account at any time by emailing support@pairhost.co. We may suspend or close accounts that break these terms. Sections on liability, intellectual property and private search survive closure."]], ["Governing law and changes", ["These terms are governed by the laws of Pennsylvania. We post changes here with a date; continued use after a change means acceptance.", "---"]]]};
  const FAQ = [{"g": "For owners", "q": "What does Pairhost cost an owner?", "a": "Nothing. Posting a property, claiming one, searching privately, receiving pitches and messaging co-hosts are all free, and we take no commission on whatever fee you agree with a co-host. Co-hosts pay for optional tools on their side, which is how Pairhost makes money. A Featured placement for owners who want pitches this week may be offered later; it will never be required."}, {"g": "For owners", "q": "How do I get co-hosts to pitch me?", "a": "Post your property, or claim it if it is already listed, and turn it On with a short brief: what you need, when you want to start, your fee preference. Co-hosts whose towns and services match see it in their feed and on their Leads desk and send you a pitch with their full profile attached. You reply inside Pairhost."}, {"g": "For owners", "q": "My rental is on Vrbo, Booking.com or my own website, not Airbnb. Does Pairhost work for me?", "a": "Yes, and this is one reason Pairhost exists. Airbnb's own co-host network only serves Airbnb listings. On Pairhost you tell us where the home is listed, co-hosts show their experience on each platform with proof listings, and the pitches, fees and private search work the same for every short-term rental owner, whatever platform you use or if you are not live yet."}, {"g": "For owners", "q": "How does private search work?", "a": "Turn on \"Search privately\" in the property wizard, or from the Privacy button on your dashboard. Co-hosts then see an anonymous card: bedrooms, baths, sleeps, tier, your brief and performance rounded off, with no title, link, photos, reviews, map point or name. The masking happens in the database, so there is no way for a co-host to read the real listing from the app."}, {"g": "For owners", "q": "Can I hide my search from my current co-host?", "a": "Yes. In the privacy step, add the co-hosts who must not see your search; they never see it in any feed, town page or leads list, and the system refuses their pitches and messages for that listing. Pick \"town or county only\" for your location as well if your area would give you away."}, {"g": "For owners", "q": "When does a co-host learn which property is mine?", "a": "Only when you choose to tell them. Inside a conversation there is a \"Reveal my property\" button that shares the title, town, area and listing link with that one co-host. Nothing is revealed without that click, and the other co-hosts you are talking to still see the anonymous version."}, {"g": "For owners", "q": "How does the claim code work?", "a": "When you claim a listing we give you a short code. Paste it anywhere in your listing description on Airbnb, Vrbo or Booking.com, save, then press Check; our system reads the public page and marks the listing as yours when it finds the code. Listings Cathleen has checked get a Listing checked badge, you can remove the code afterwards, and the code expires after 14 days. Direct-booking owners: put the code on your property page, or email it to support@pairhost.co and a person verifies the listing by hand."}, {"g": "For owners", "q": "Does verifying my listing break my private search?", "a": "No. The code only has to appear in the description, the check runs on our side, and the Listing checked badge shows on the anonymous card without identifying the listing."}, {"g": "For owners", "q": "What does \"Checked by Cathleen Cataldo\" mean on a co-host?", "a": "Cathleen Cataldo approves every co-host on Pairhost. \"Checked\" means she opened at least one listing the co-host runs, on Airbnb, Vrbo or their own site, and confirmed that the rating and review count match what they told us; ratings on a checked profile read \"checked\". \"Approved, listing not yet checked\" means she reviewed the profile but no listing was checked yet, so ratings read \"reported\". A check is a review of what the co-host showed us, not a guarantee of their work, so still ask your own questions."}, {"g": "For owners", "q": "How do I share my contact details?", "a": "Inside a conversation, press \"Share my contact\". The other person's email and phone appear only when both of you have pressed it, so neither side is exposed first. Until then, keep talking in Pairhost."}, {"g": "For owners", "q": "Can I leave a review?", "a": "Yes, once you have a conversation with that co-host on Pairhost, and once per co-host. Reviews appear on their public profile under your first name and last initial. Say what the work was actually like; we remove reviews that are traded, fake or abusive."}, {"g": "For co-hosts", "q": "What do co-hosts pay?", "a": "The free plan includes a full searchable profile, the daily feed, unlimited replies to owner messages and three outbound pitches per 30 days. A Pro plan with unlimited pitches, priority placement and alerts is on a waitlist; founding Poconos co-hosts get it free for six months in exchange for a complete profile. Plan details are on the Pairhost website. There is never a commission on your management fee."}, {"g": "For co-hosts", "q": "Why has my profile not gone live?", "a": "Every profile is approved by a person, usually within one business day. We open one listing you run, compare its rating with what you entered, and look at your references and insurance document if you uploaded one. If something is missing, Cathleen messages you in the app or texts you to ask for it; the profile stays hidden until it is fixed."}, {"g": "For co-hosts", "q": "What gets a profile rejected?", "a": "A portfolio listing that is not yours, a rating higher than the listing shows, a profile that is marketing copy or promises income, contact details or social handles in the text, or a second profile for the same business. Being new is not a reason: honest beginners are approved without the Listing checked badge."}, {"g": "For co-hosts", "q": "Who can see my references and insurance certificate?", "a": "Only you and Pairhost's review team. References live in a private table and are never shown to owners. The certificate sits in a private storage bucket and opens for the review team through a link that expires after ten minutes; owners see only \"insured\" and, if we checked it, the Listing checked badge."}, {"g": "For co-hosts", "q": "How do pitches and the free cap work?", "a": "Open a listing from the feed or your Leads desk and press Pitch. \"Build my pitch\" writes a draft from the owner's brief and your profile in three steps: their situation, your first 30 days, your proof and fee. The free plan allows three pitches per 30 days, counted by the system; replies to owners are always unlimited."}, {"g": "For co-hosts", "q": "Do owners on Vrbo and direct-booking sites see my profile?", "a": "Yes. Owners tell us where their home is listed, and your profile shows the platforms you run with a proof listing for each. Add a Vrbo or direct-booking property to your portfolio if you have one; owners on those platforms filter for it."}, {"g": "For co-hosts", "q": "Why does a listing say \"Private search\"?", "a": "The owner works with a co-host today and is looking quietly. You see rounded performance and the brief but not the property itself; pitch exactly as you would any listing, because the owner sees your full profile. Details arrive in the conversation if and when the owner presses Reveal, and you must not try to work out who they are or share what they reveal."}, {"g": "For co-hosts", "q": "Why can I not see a listing a friend mentioned?", "a": "The owner may have hidden their search from specific co-hosts, or the listing may be Off, or the owner may have given a location of town or county only. The system does not tell you which, by design."}, {"g": "For co-hosts", "q": "How does the iOS app differ from the website?", "a": "It is the same product in an Apple shell, so everything you do on one shows on the other. The app adds Sign in with Apple; if you choose to hide your email, Apple gives us a relay address and forwards our mail to you. The app asks for camera or photo access only when you add a photo."}, {"g": "For everyone", "q": "How do I report someone?", "a": "Open the conversation and press \"Report or block\" in its header. Pick a reason, add details if you like, and leave \"Also block\" ticked if you never want to hear from them again: their conversations disappear from your inbox and they cannot message or pitch you. A person reads every report, usually the same day, and can suspend accounts. You can also email support@pairhost.co."}, {"g": "For everyone", "q": "How do I delete my account?", "a": "In the app or on the site, open your dashboard, scroll to Danger zone and press \"Delete my account\", then type DELETE to confirm. Your profile, listings, references, documents, messages and photos are removed at once and your sign-in stops working. If you cannot sign in, email support@pairhost.co from the address on your account and we do it by hand. Turning a listing Off or setting your capacity to zero hides you without deleting anything, if that is all you need."}];
  const SWITCHING = [["h1", "Switching co‑hosts, quietly"], ["p", "Most owners put up with a co-host long after they stopped being happy. It feels awkward, the handover sounds painful, and you cannot post \"looking for a new manager\" where your current one will see it. Here is how to do it well."], ["h2", "How to know it is time"], ["p", "One bad month is weather. A pattern is a decision. Look for these:"], ["ul", ["Your numbers trail similar homes nearby. If you have been well under comparable homes in your town for two seasons with no explanation, the problem is not the house.", "You find out about problems from guests. A hot tub that has been down for a week, a broken lock, a cleaning that did not happen. Your co-host should be telling you, not your reviews.", "Reply times slipped. Guests wait hours, and so do you. Response rate drags your ranking on Airbnb, Vrbo and Booking.com alike.", "The reporting stopped. No monthly statement, no breakdown of fees, no answer when you ask what the cleaning fee covers.", "You have outgrown each other. Nobody did anything wrong. Say so.", "Trust is gone. Unexplained charges, your listing login changed without telling you, bookings you cannot see. Do not wait for a pattern on this one."]], ["p", "If two or more of these are true, start looking. Looking is not leaving."], ["h2", "How to leave cleanly"], ["p", "Treat the exit like a business handover and you keep the reviews, the calendar and your reputation in a small community where everyone talks."], ["h3", "1. Read your agreement, then give proper notice"], ["p", "Most co-host agreements ask for 30 to 60 days. Give it in writing, say thank you, and pick an end date that falls between bookings. Do not cancel reservations to make a point; cancellations hit you, not them."], ["h3", "2. Line up the next co-host before the last day"], ["p", "Aim for an overlap, even a short one. Use the checklist below as your interview script."], ["h3", "3. The handover checklist"], ["p", "Tick these off before the end date."], ["checks", ["Listing access: you are the primary host on Airbnb, Vrbo, Booking.com and your own booking site; the old co-host is removed as a co-host or team member on the last day, not before the new one is added.", "Pricing tool, smart lock, thermostat, camera and Wi-Fi logins: changed to accounts you own, with the new co-host added.", "Guest messages: the templates, house manual and check-in instructions exported, even if you are rewriting them.", "Calendar: every future booking confirmed, with the deposit and payout status for each.", "Vendors: cleaner, hot tub and pool service, snow, lawn, handyman, with rates and who pays whom. Decide whether they stay with you or go with the co-host.", "Supplies and keys: inventory count, where the spares are, how many key copies exist.", "Permits and taxes: your township short-term rental permit, county hotel tax account and any HOA registration, all in your name, with renewal dates.", "Money: final statement, any held deposits, any prepaid supplies, settled on the last day."]], ["h3", "4. Reviews and the record"], ["p", "Reviews belong to the listing, not the co-host. Keep the same listing; never start a new one. Ask the outgoing co-host for a short written summary of open guest issues. If they deserve a reference, give it. The Poconos is small."], ["h2", "How Pairhost keeps the search quiet"], ["p", "Exactly what happens:"], ["ul", ["You appear as an anonymous card. Co-hosts see \"Private search: 4 BR chalet in Lake Harmony\", the bedrooms, the tier, your brief and your performance rounded off (revenue to the nearest $5,000, occupancy to five points). They do not see your listing title, link, photos, reviews, map pin or name. You can show your location as the town or just the county.", "You block who you need to. Add your current co-host, or anyone else, to your block list. They never see your search in any feed, town page or leads list, and the system refuses to let them message or pitch you. This is enforced in the database, not just hidden on the screen.", "You reveal when you are ready. Inside a conversation, when you like someone, you click Reveal and that one co-host sees your property, your town and your link. Nobody else does, and nothing is revealed without that click.", "Contact details unlock when you both agree. Until then you compare pitches side by side inside Pairhost.", "Every co-host is approved by a person. Profiles are checked by hand, one of their properties is checked, references are on file. You are choosing from people who were already vetted."]], ["p", "Owners never pay. Not to search, not to compare, not to hire. Co-hosts pay for tools once they have won work."], ["h2", "Get quotes"], ["p", "Tell us the town, the bedrooms and that you are looking to switch. It works the same on any platform. Private search turns on automatically. Pitches from approved local co-hosts usually arrive within a day or two, and your current co-host will not know until you decide they should."], ["cta"], ["p", "Pairhost is not a party to your agreement with any co-host; read your contract and, where money or permits are involved, ask a professional."]];
  const APPROVAL_STEPS = ["Open one portfolio link. Is it a real, live listing on Airbnb, Vrbo, Booking.com or a direct-booking site with the same host name or business name? If there is no link at all, stop: needs changes (message 1).", "Compare the listing's public rating and review count with what they typed. Within 0.1 and a handful of reviews: fine. Off by more, or the listing is not theirs: needs changes (message 2) or reject.", "Read the headline and the \"How I work\" paragraph on the profile. Does it sound like a real operator in the Poconos? Any guarantee of income, any \"we charge nothing\" or anything that reads like a listing scraped from a management company website: needs changes (message 4).", "Two references given, with emails that look like real people, not the co-host's own domain or a free address that matches their name? If none: needs changes (message 3). You do not have to contact them for Approve.", "Decide: everything fine and you checked a listing yourself: Approve + verify. Fine but you only had time for a glance: Approve, and come back for verify on a quiet day. Anything disqualifying: Reject."];
  function viewLegal(kind) {
    const secs = LEGAL[kind === "privacy" ? "privacy" : "terms"];
    setMeta(`${kind === "privacy" ? "Privacy policy" : "Terms of service"} · Pairhost`, kind === "privacy" ? "What Pairhost collects, how private search and masking work, who sees references and documents, and your rights." : "Pairhost terms: owners never pay, co-host plans, listings and claims, private search rules, conduct and liability.");
    return el("div", { class: "wrap board doc" }, el("span", { class: "eyebrow" }, "Legal"), el("h1", {}, kind === "privacy" ? "Privacy policy" : "Terms of service"),
      el("p", { class: "lead" }, "Updated November 3 2026. Questions: ", el("a", { href: "mailto:support@pairhost.co" }, "support@pairhost.co"), "."),
      ...secs.map(([h, ps]) => [el("h2", {}, h), ...ps.map((t) => el("p", {}, t))]).flat());
  }
  // /help: the owner and co-host FAQ as an accordion (docs/support/faq.md).
  function viewHelp() {
    setMeta("Help: how Pairhost works for owners and co-hosts · Pairhost", "Twenty short answers: what owners pay (nothing), how private search works, the claim code, verification, pitches, reporting and deleting your account.");
    const groups = [...new Set(FAQ.map((f) => f.g))];
    const open = new URLSearchParams(location.search).get("q");
    return el("div", { class: "wrap board doc help-doc" }, el("span", { class: "eyebrow" }, "Help"), el("h1", {}, "Quick answers"), el("p", { class: "lead" }, "Owners pay nothing. Twenty short answers on fees, private search, verification and messaging."),
      el("div", { class: "help-jump", style: "display:flex;gap:8px;flex-wrap:wrap" }, groups.map((g) => el("a", { class: "sx-chip", href: "#g-" + g.toLowerCase().replace(/\W+/g, "-"), style: "text-decoration:none" }, g))),
      ...groups.map((g) => [el("h2", { id: "g-" + g.toLowerCase().replace(/\W+/g, "-"), style: "scroll-margin-top:80px" }, g), ...FAQ.filter((f) => f.g === g).map((f, i) => el("details", { class: "more faq", open: open && f.q.toLowerCase().includes(open.toLowerCase()) }, el("summary", {}, f.q), el("p", { style: "margin:8px 0 0;color:var(--ink-3);font-size:15px;line-height:1.6" }, f.a)))]).flat(),
      el("div", { class: "tile", style: "margin-top:28px;background:var(--bg-soft);border-color:var(--bg-soft)" }, el("h3", {}, "Still stuck?"), el("p", {}, "Write to support@pairhost.co. A person answers, usually the same day."), el("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, el("a", { class: "btn primary", href: "/join/owner" }, "Get quotes"), el("a", { class: "btn", href: "/join/cohost" }, "Create a co-host profile"), el("a", { class: "btn", href: "/switching" }, "Switching co-hosts?"))));
  }
  // /buyers: permits by township and a co-host before you furnish (docs/growth/buyers-builders.md; the township table is data from that file).
  const BUYERS = {"counties": [{"county": "Carbon County", "rows": [{"m": "Kidder Township", "covers": "Lake Harmony, part of Albrightsville, White Haven area", "permit": "Yes", "found": "Permit plus annual inspection (Ordinance 2020-06). The 2021 draft set a 24-hour contact answering within 1 hour, an on-site parking diagram, septic proof and occupancy from 8 (2 BR) to 18 (7 BR). Current fee not published; news reports of a large fee increase are unverified. About 675 licenses.", "priv": "Lake Harmony Estates, Split Rock, Holiday Poconos have their own rental rules", "status": "Reported, 2026-06; ordinance 2021", "mark": "Reported"}, {"m": "Penn Forest Township", "covers": "Albrightsville", "permit": "Yes", "found": "Annual license through the township's online portal. One-time $150 zoning permit, annual inspection $100 plus $25 per bedroom. Occupancy 2 per bedroom plus 4. 24-hour contact. Parking spaces at least equal to bedrooms, with a diagram. Septic sized for bedrooms, pumping receipt within 3 years. Proof of county hotel tax and state sales tax standing.", "priv": "Towamensing Trails, Indian Mountain Lake (part), Holiday Pocono: association approval is the owner's job", "status": "Confirmed, 2026-10-31 (pennforesttownship.org/short-term-rentals)", "mark": "Confirmed"}, {"m": "Jim Thorpe Borough", "covers": "Jim Thorpe", "permit": "Yes", "found": "2021 ordinance; permit; existing rentals grandfathered; allowed in C1, C2, C3, R4 and special districts only. Fees not published.", "priv": "none large", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Lehighton Borough", "covers": "Lehighton", "permit": "No STR rule found", "found": "No zoning or licensing specific to short-term rentals. Ask about general rental registration.", "priv": "none", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Towamensing Township", "covers": "Part of Albrightsville, Lehighton area", "permit": "Commercial zone only", "found": "Allowed only in the commercial district along Route 209, with licensing, inspection and building code requirements. Not permitted in residential zones.", "priv": "Towamensing Trails is mostly in Penn Forest; check the parcel", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "East Side Borough", "covers": "White Haven area", "permit": "Prohibited", "found": "Prohibited except one parcel near the former Mountain Laurel golf club.", "priv": "none", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Lausanne Township", "covers": "White Haven area", "permit": "Unknown", "found": "No published rules found.", "priv": "none", "status": "Unknown", "mark": "Unknown"}]}, {"county": "Monroe County", "rows": [{"m": "Tobyhanna Township", "covers": "Pocono Pines, Pocono Lake, parts of Blakeslee and Long Pond", "permit": "Yes", "found": "Standalone STR ordinance 569 (2022), registration through the township's online portal. Township FAQ (2022): 2 per bedroom, maximum 10. The scorecard reports occupancy revised in 2024 to 2 per bedroom plus 2 and a 2024 license cap rescinded in 2025; no township document found for either. About 750 licenses. Fees not published.", "priv": "Lake Naomi and Timber Trails, Arrowhead Lake (part), Emerald Lakes (part), Pocono Lake Preserve, Locust Lake Village all have their own rental rules", "status": "Confirmed ordinance exists (township FAQ 2022-10); 2024 and 2025 changes Reported, 2026-06", "mark": "Confirmed"}, {"m": "Tunkhannock Township", "covers": "Long Pond, part of Blakeslee", "permit": "Yes", "found": "Permit and inspections; allowed in residential communities. Just under 300 licenses. Fees and occupancy not published.", "priv": "Emerald Lakes (part), Indian Mountain Lake (part)", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Coolbaugh Township", "covers": "Tobyhanna, Pocono Summit", "permit": "Yes", "found": "Chapter 324, Ordinance 141-2020, amended June 2025. License required; allowed only in R-1, R-2, R-3, W-C and C-3 zones. Designated contact person with authority to act. Sewage system inspected at application and each renewal. Scorecard reports a 14-person occupancy limit and about 1,000 licenses. Fee amounts reported only by vendors ($200 initial, $150 renewal), unverified.", "priv": "Pocono Country Place, Arrowhead Lake (part), Pocono Farms, Pocono Farms East have their own rental rules", "status": "Confirmed ordinance (ecode360, amended 2025-06); limits Reported, 2026-06", "mark": "Confirmed"}, {"m": "Pocono Township", "covers": "Tannersville", "permit": "Limited zones", "found": "Not permitted in R-1 or R-2; only C and RD zones. About 75 licenses and falling; fees described as high, amount not published.", "priv": "none large", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Jackson Township", "covers": "Tannersville area, Reeders", "permit": "Limited", "found": "Since January 2023 no new licenses in residential or industrial zones; about 225 existing licenses continue.", "priv": "none large", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Paradise Township", "covers": "Henryville, Cresco", "permit": "Limited zones", "found": "Permit, inspection, 2 persons per bedroom, off-street parking; only B-1 and B-2 districts.", "priv": "none large", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Barrett Township", "covers": "Henryville area, Canadensis, Mountainhome", "permit": "Yes", "found": "Permit required; about 60 licensed rentals; ordinance under review with changes expected in 2026.", "priv": "Skytop, Buck Hill Falls (private, own rules)", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Mount Pocono Borough", "covers": "Mount Pocono", "permit": "C-1 and C-2 only", "found": "New R-2 licenses ended October 2023; only the two commercial districts.", "priv": "none", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Stroud Township", "covers": "Stroudsburg, East Stroudsburg postal", "permit": "Limited", "found": "Only the C-3 zone, with exceptions written in for Penn Estates and Blue Mountain Lake; inspections required.", "priv": "Penn Estates, Blue Mountain Lake: township exception plus their own rules", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Stroudsburg Borough", "covers": "Stroudsburg", "permit": "Yes", "found": "License and annual inspection; prohibited in R-1, R-2 and R-3.", "priv": "none", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "East Stroudsburg Borough", "covers": "East Stroudsburg", "permit": "Yes", "found": "2021 ordinance; license; private trash hauler required; commercial and industrial zones only.", "priv": "none", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Smithfield Township", "covers": "East Stroudsburg postal, Marshalls Creek", "permit": "R-E district only", "found": "Only the resort district.", "priv": "none large", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Middle Smithfield Township", "covers": "East Stroudsburg and Bushkill postal", "permit": "Yes", "found": "License from the zoning officer before operating; 16-person occupancy limit; just under 150 licenses. Fee not published.", "priv": "Country Club of the Poconos, Winona Lakes, Lake of the Pines have their own rules", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Price Township", "covers": "Henryville and East Stroudsburg edge", "permit": "No ordinance", "found": "No STR ordinance; a variance or conditional use is the suggested route.", "priv": "none large", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Chestnuthill Township", "covers": "Brodheadsville, Effort", "permit": "Commercial only", "found": "Permit; general commercial zones only; residential not permitted.", "priv": "Sierra View, Pleasant Valley Estates: not eligible under the township rule", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Hamilton Township", "covers": "Stroudsburg area, Saylorsburg", "permit": "Not allowed", "found": "Prohibited in agricultural zones; C-1 needs hotel or motel approval.", "priv": "none", "status": "Reported, 2026-06", "mark": "Reported"}]}, {"county": "Pike County", "rows": [{"m": "Lehman Township", "covers": "Bushkill", "permit": "No new licenses", "found": "About 200 grandfathered licenses; a sale needs a certificate of non-conformity to transfer. Vendor sources say no new rentals in any residential zone since January 2025.", "priv": "Saw Creek Estates allows rentals under its own registration and annual fee; Pocono Mountain Lake Estates, Pine Ridge", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Delaware Township", "covers": "Dingmans Ferry", "permit": "Rural Residential zone only", "found": "Most vacation communities are R-1 and ineligible; ordinance talks continue per the township's own news page.", "priv": "Wild Acres, Marcel Lake Estates, Pocono Mountain Woodland Lakes: R-1, generally ineligible", "status": "Reported, 2026-06; township news page", "mark": "Reported"}, {"m": "Dingman Township", "covers": "Dingmans Ferry, Milford postal", "permit": "Limited districts", "found": "Permit required; not allowed in several named subdivisions (Gold Key, Sunrise, Woodlands and others).", "priv": "Gold Key Lake, Sunrise Lake, Conashaugh Lakes, Hemlock Farms (part): check both township and association", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Milford Borough", "covers": "Milford", "permit": "Yes", "found": "Ordinance 488 amends zoning to allow short-term rentals (terms not confirmed). Residential rental code requires an annual rental license; owners more than 20 miles away must name a local agent.", "priv": "none", "status": "Confirmed in part (ecode360, borough minutes 2020); current terms unknown", "mark": "Confirmed"}, {"m": "Milford Township", "covers": "Milford", "permit": "Unknown", "found": "A 2019 solicitor letter on the topic; no ordinance found.", "priv": "none large", "status": "Unknown", "mark": "Unknown"}, {"m": "Shohola Township", "covers": "Shohola", "permit": "Unknown", "found": "No ordinance text found; vendor guides only.", "priv": "Walker Lake, Twin Lakes: check", "status": "Unknown", "mark": "Unknown"}, {"m": "Greene Township", "covers": "Greentown", "permit": "Yes", "found": "No zoning ordinance, but STR Ordinance 99 adopted November 2022 (amended by 101 and 104). Fees and occupancy not read.", "priv": "Tanglwood, Promised Land area", "status": "Confirmed exists (greenetownship.org, 2022-11-17); details unknown", "mark": "Confirmed"}, {"m": "Palmyra Township (Pike)", "covers": "Greentown, south shore of Lake Wallenpaupack, Tafton", "permit": "Yes", "found": "Permit, inspections, local contact required. Fees and occupancy not published.", "priv": "Tanglwood Lakes, Wallenpaupack Lake Estates (part), Indian Rocks", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Blooming Grove Township", "covers": "Greentown, Lords Valley", "permit": "Yes (vendor only)", "found": "Vendor guides say permit required; township text not found.", "priv": "Hemlock Farms (large, own rental rules), Lake Westcolang", "status": "Unknown (vendor only)", "mark": "Unknown"}, {"m": "Lackawaxen Township", "covers": "Lackawaxen, Hawley postal", "permit": "Yes", "found": "License required; ordinance covers occupancy, parking and a local manager; $100 registration, $50 yearly renewal per the River Reporter.", "priv": "Fawn Lake Forest, Masthope Mountain, Woodloch area", "status": "Reported, 2026-06; River Reporter", "mark": "Reported"}]}, {"county": "Wayne County", "rows": [{"m": "Paupack Township", "covers": "Lakeville, Hawley postal", "permit": "Unknown", "found": "Supervisors discussed limits in a zoning update around 2020; no ordinance found.", "priv": "Wallenpaupack Lake Estates (part), Hemlock Grove, Paupackan Lake", "status": "Unknown", "mark": "Unknown"}, {"m": "Palmyra Township (Wayne)", "covers": "Hawley, Lakeville area", "permit": "No STR rule found", "found": "No STR ordinance per the scorecard.", "priv": "Wallenpaupack Lake Estates straddles the line; check the association", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Hawley Borough", "covers": "Hawley", "permit": "Unknown", "found": "Zoning exists; no STR-specific rule found.", "priv": "none", "status": "Unknown", "mark": "Unknown"}, {"m": "Lake Township", "covers": "Lake Ariel", "permit": "Yes", "found": "Ordinance September 2022: permit per dwelling for rentals under 29 consecutive nights, local contact, occupancy limits. The Hideout's 2023 rules cite 2 persons per documented bedroom \"per township rules\". Fee set by resolution, amount not published.", "priv": "The Hideout has its own STR rules and requires the Lake or Salem Township permit", "status": "Confirmed (laketwp.org ordinance PDF); fee unknown", "mark": "Confirmed"}, {"m": "Salem Township", "covers": "Lake Ariel, Hamlin", "permit": "Yes", "found": "Permit per unit, local contact, occupancy limits; Wayne County room tax certificate required. Fees not published.", "priv": "The Hideout (part), Wallenpaupack Lake Estates (part)", "status": "Reported, 2026-06; ecode360", "mark": "Reported"}, {"m": "Honesdale Borough", "covers": "Honesdale", "permit": "Yes", "found": "STR license application (2024) requires the Wayne County room tax certificate and a state sales tax license. Rentals in R-2 are a conditional use decided at a council hearing. Fee not published.", "priv": "none", "status": "Confirmed process (honesdaleborough.com, 2025-01); fee unknown", "mark": "Confirmed"}, {"m": "Texas Township", "covers": "Honesdale postal", "permit": "Yes", "found": "Revised zoning approved October 2024: 24/7 contact, renter minimum age 21, on-site parking; existing registered rentals grandfathered. Single secondary source.", "priv": "none large", "status": "Reported (one source), 2024-10", "mark": "Reported"}, {"m": "Lehigh Township", "covers": "Gouldsboro", "permit": "Yes", "found": "Regulated since May 2022; details not published.", "priv": "Big Bass Lake (part; 12-person occupancy per the association), Pocono Springs", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Dreher Township", "covers": "Gouldsboro area, Newfoundland", "permit": "Yes", "found": "License required; details not published.", "priv": "Pocono Springs area", "status": "Reported, 2026-06", "mark": "Reported"}, {"m": "Sterling Township", "covers": "Lake Ariel and Greentown edge", "permit": "Yes", "found": "Allowed in all zoning districts under an STR ordinance; details not published.", "priv": "none large", "status": "Reported, 2026-06", "mark": "Reported"}]}], "taxes": [["Pennsylvania hotel occupancy tax", "6 percent on stays under 30 nights. Airbnb has collected and remitted it for Pennsylvania hosts since July 2016.", "Confirmed"], ["Monroe County", "3 percent hotel room rental excise tax, Monroe County Treasurer; registration required and the Treasurer says it applies to short-term rentals.", "Confirmed (monroecountypa.gov)"], ["Carbon County", "3 percent hotel room rental tax, Carbon County Treasurer; Airbnb lists Carbon on its Pennsylvania collect-and-remit page. Penn Forest asks for proof you are current.", "Reported"], ["Pike County", "Lodging tax exists (forms at visitpike.com); rate not confirmed from an official page. Lackawaxen requires the county tax number.", "Unknown rate"], ["Wayne County", "3 percent room rental excise tax, Wayne County Treasurer, Honesdale; quarterly returns due the 25th of July, October, January and April; $50 late fee. Township permits require the certificate.", "Confirmed (waynecountypa.gov)"], ["Who remits", "Airbnb remits the state tax and, where it lists the county, the county tax. Vrbo: unknown. Direct bookings: you remit everything. Ask your co-host to show you the filings.", "Reported"]], "req": ["A short-term rental permit or license, renewed yearly, with a fee.", "An occupancy cap, often two people per bedroom plus two.", "A local contact who can reach the property within an hour or so, day or night. A co-host is how most owners meet this.", "Parking on the property, not on the road, matched to the occupancy.", "Septic capacity matched to the sleeping count, and in some places an inspection.", "Trash, noise and fire-safety rules, posted inside the home.", "Registration for hotel occupancy tax: the state's 6 percent plus the county's room tax."], "decide": ["Sleeping count and layout. The occupancy cap sets the bed count, and the bed count sets the septic and parking requirements. Build to the number the township allows, not the number the floor plan can hold.", "Locks, Wi-Fi and cameras. Smart lock on every exterior door, router placement for the whole house, exterior cameras disclosed in the listing, all on accounts you own.", "The cleaner's closet. A lockable closet with a washer and dryer the guests cannot use is the single biggest turnover time-saver.", "Hot tub, firepit, dock. Each adds revenue and each adds a permit, an inspection or an insurance line. Decide now.", "Furnishing level. A co-host who knows the town will tell you which tier the market pays for and which upgrades never earn back.", "The launch date. Work backwards from the first bookable night: permit issued, photos taken, listing live four to six weeks ahead.", "Fee, onboarding fee and minimum term, in writing. Every pitch on Pairhost spells out all three."]};
  function viewBuyers() {
    setMeta("Just bought or building a Poconos rental? Permits by township and a co-host before you furnish | Pairhost", "The short-term rental permit checklist for every Poconos township, from public sources, plus three free quotes from local co-hosts before your first delivery. Owners never pay.");
    let stage = "converting";
    const cta = (priv) => { const base = priv ? { mode: "private", switching: "yes", private_search: "on" } : {}; WZ.owner = { ...base, platform: "none", stage }; saveWz("owner"); track(priv ? "buyers_private" : "buyers_quotes", { stage }); go(priv ? "/join/owner?mode=private" : "/join/owner"); };
    const checks = (list) => el("div", { class: "note doc-checks" }, list.map((t) => el("label", {}, el("input", { type: "checkbox" }), t)));
    const h2 = (t) => el("h2", {}, t);
    const total = BUYERS.counties.reduce((n, c) => n + c.rows.length, 0);
    const mark = (m) => el("span", { class: "chip mk-" + m.toLowerCase() }, m);
    const row = (r) => el("div", { class: "muni" }, el("div", { class: "muni-top" }, el("h3", {}, r.m), mark(r.mark)),
      el("p", { class: "muni-m" }, `Covers ${r.covers}. Rule: ${r.mark === "Unknown" ? "Unknown" : r.permit}.`),
      el("p", { class: "muni-f" }, r.found),
      r.priv && r.priv !== "none" && r.priv !== "none large" ? el("p", { class: "muni-m" }, `Private communities: ${r.priv}.`) : null,
      el("p", { class: "muni-s" }, `Source: ${r.status}. `, el("a", { href: `mailto:support@pairhost.co?subject=${encodeURIComponent("Pairhost /buyers: " + r.m)}` }, "Something wrong? Tell us")));
    const stageBtn = (k, l) => { const b = el("button", { type: "button", class: "fbtn" + (stage === k ? " on" : ""), onclick: () => { stage = k; [...b.parentNode.children].forEach((x) => x.classList.toggle("on", x === b)); } }, l); return b; };
    return el("div", { class: "wrap board doc wide" },
      pageBanner(HOMES[4]),
      el("span", { class: "eyebrow" }, "New owner guide"),
      el("h1", {}, "Just bought or building in the Poconos?"),
      el("p", {}, "Congratulations, and a warning: the two things that decide whether a Poconos rental works are settled before the first guest. The permit, which the township controls. And the co-host, who will run the place. Most owners sort both out late and pay for it. This page gets them done early."),
      h2("1. Check the township before you order furniture"),
      el("p", {}, "Pennsylvania leaves short-term rental rules to each municipality, so the answer depends on which township or borough the house sits in, not on which town the mailing address says. A Lake Harmony address can be Kidder Township; a Bushkill address can be Lehman or Middle Smithfield. Find your municipality on your deed or the county parcel site, then find it below."),
      el("p", {}, "What most Poconos municipalities now require, in some combination:"), checks(BUYERS.req),
      el("p", { style: "margin-top:12px" }, "Private communities add their own layer. If the house is inside Arrowhead Lake, Lake Naomi, Emerald Lakes, Pocono Country Place, Towamensing Trails, Indian Mountain Lake, The Hideout, Wallenpaupack Lake Estates, Saw Creek, Pocono Farms, Penn Estates, Big Bass Lake, Lake Harmony Estates or Split Rock, read the association's rental rules before anything else. Some allow rentals with registration, some cap them, some ban them."),
      h2(`Township table (${total} municipalities)`),
      el("p", { class: "fine", style: "text-align:left" }, el("b", {}, "Confirmed"), " = read on the municipality's site or in ordinance text. ", el("b", {}, "Reported"), " = the June 2026 municipal scorecard (poconovacationhomesales.com, updated July 2026) or a local news story. ", el("b", {}, "Unknown"), " = no public rule found; call the office. Dates are when we checked (Oct 31 2026) unless a source date is older."),
      ...BUYERS.counties.map((c, i) => el("details", { class: "more", open: i === 0 }, el("summary", {}, `${c.county} (${c.rows.length})`), el("div", { class: "munis" }, c.rows.map(row)))),
      el("p", { class: "fine", style: "text-align:left" }, "Albrightsville, Blakeslee, Long Pond, Bushkill, Pocono Summit and Lakeville are postal names that span two or more townships. The parcel's municipality governs."),
      el("h3", {}, "Taxes you register for"),
      el("div", { class: "mtable-wrap" }, el("table", { class: "mtable wrap" }, el("thead", {}, el("tr", {}, ["Item", "What we found", "Status"].map((h) => el("th", {}, h)))), el("tbody", {}, BUYERS.taxes.map((r) => el("tr", {}, r.map((x) => el("td", {}, x))))))),
      el("p", { class: "fine", style: "text-align:left" }, "How to read this table: Confirmed means we read the rule on the municipality's own site or ordinance on the date shown. Reported means a local news story or the June 2026 municipal scorecard said so. Unknown means we could not find a public rule; call the township office before you buy or build. Rules change; this is a starting point, not legal advice."),
      h2("2. Line up a co-host before you furnish"),
      el("p", {}, "A co-host is a local operator who runs the rental for a fee, usually 12 to 30 percent of booking revenue in the Poconos (what live co-hosts publish on Pairhost, illustrative). Owners who hire one after the house is finished lose two things: the co-host's opinion on the build, and six to twelve weeks of ramp while the listing finds its feet. Hire before the furniture and you get both back."),
      el("p", {}, "Decide these with your co-host before the first delivery:"), checks(BUYERS.decide),
      el("p", { style: "margin-top:12px" }, "Not sure which platform? Co-hosts here run every kind of short-term rental and will tell you which mix fits the house."),
      h2("3. Get three quotes before the drywall closes"),
      el("p", {}, "Tell us the township, the bedrooms and your target first-guest date. Co-hosts approved by a person pitch with their fee, their plan for the launch and the proof of what they already run. Three pitches within 48 hours, or Pairhost finds them. Owners never pay, and there is no commission on the co-host's fee."),
      el("p", {}, "Already have someone managing it, or do not want your agent or builder to know you are looking? Search privately: co-hosts see the project, not you, until you choose to reveal it."),
      el("div", { style: "display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:12px 0" }, el("span", { class: "fine" }, "My home is:"), stageBtn("converting", "Being converted"), stageBtn("building", "Being built"), stageBtn("planning", "Under contract"), stageBtn("refresh", "Needs a refresh")),
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, el("button", { class: "btn primary lg", type: "button", onclick: () => cta(false) }, "Get quotes"), el("button", { class: "btn lg", type: "button", onclick: () => cta(true) }, "Search privately")),
      cathleenLine(),
      el("p", { class: "fine", style: "text-align:left;margin-top:16px" }, "Township rules compiled from public sources, confirmed on the dates shown; Pairhost gives no legal or permit advice. Fee ranges are what live co-hosts publish on Pairhost. Tell us about an error at support@pairhost.co and it is fixed within one business day."));
  }
  // /switching: the private-search explainer for owners who want to change co-hosts (docs/growth/switching-guide.md).
  function viewSwitching() {
    setMeta("Switching co-hosts in the Poconos, quietly | Pairhost", "How to know it is time, how to leave cleanly, and how to find your next co-host without your current one finding out. Owners never pay.");
    const cta = () => el("a", { class: "btn primary lg", href: "/join/owner", onclick: () => { const base = (WZ.owner || {}).step >= 3 ? {} : (WZ.owner || {}); WZ.owner = { ...base, switching: "yes", private_search: "on" }; saveWz("owner"); track("switching_get_quotes"); } }, "Get quotes");
    const node = (b) => b[0] === "h1" ? el("h1", {}, b[1]) : b[0] === "h2" ? el("h2", {}, b[1]) : b[0] === "h3" ? el("h3", { id: /handover checklist/i.test(b[1]) ? "handover" : null }, b[1]) : b[0] === "p" ? el("p", {}, b[1])
      : b[0] === "ul" ? el("ul", {}, b[1].map((t) => el("li", {}, t)))
      : b[0] === "checks" ? el("div", { class: "note doc-checks" }, b[1].map((t) => el("label", {}, el("input", { type: "checkbox" }), t)))
      : b[0] === "cta" ? el("div", { class: "doc-cta" }, cta(), el("a", { class: "btn lg", href: "/check", onclick: () => track("switching_check") }, "Grade my listing first")) : null;
    if (location.hash === "#handover") setTimeout(() => document.getElementById("handover")?.scrollIntoView(), 0);
    const nodes = SWITCHING.map(node); if (nodes[1]) nodes[1].classList.add("lead"); nodes.splice(0, 0, el("span", { class: "eyebrow" }, "Owner guide"));
    return el("div", { class: "wrap board doc" }, ...nodes.filter(Boolean));
  }

  // ---------- Airbnb-style search (Nov 4) ----------
  // Where | Who | What you need. Each segment opens a panel under the pill; Search applies the picks on top of the parsed text.
  // Phones get one "Find a co-host" button that opens a full-screen sheet with the same three parts.
  let SQ = { town: null, county: null, size: null, types: [], u: {} }; let SEG = null; let pillSync = () => {}; let RUN = null;
  // SQ.u marks the parts the user set in the pill (where, who). Only those override the typed text; values copied back
  // from the filter bar are for display, so an old pick never beats a new search.
  const SIZES = [[10, "Up to 10"], [25, "Up to 25"], [50, "Up to 50"], [null, "Any size"]];
  const PIN = () => { const d = el("span", { class: "sx-ic", "aria-hidden": "true" }); d.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>'; return d; };
  const placeName = (p) => p.town ? HM.townName(p.town) : p.county ? p.county + " County" : "Anywhere in the Poconos";
  const placeSub = (p) => p.town ? (HM.townBySlug(p.town) || {}).county + " County" : p.county ? "All towns in the county" : "All four counties";
  function placeList(q, onPick, withAny = true) {
    const t = (q || "").trim().toLowerCase();
    const opts = [...(withAny && !t ? [{}] : []), ...HM.COUNTIES.map((c) => ({ county: c })), ...HM.TOWNS.map((x) => ({ town: x.slug }))]
      .filter((p) => !t || placeName(p).toLowerCase().includes(t) || (p.town && (HM.townBySlug(p.town).county || "").toLowerCase().startsWith(t)));
    if (!opts.length) return [el("p", { class: "sx-none" }, "No town by that name yet. Try a nearby town or the county.")];
    return opts.slice(0, t ? 12 : 9).map((p) => el("button", { type: "button", class: "sx-opt", onclick: (e) => { e.stopPropagation(); onPick(p); } }, PIN(), el("span", {}, el("b", {}, placeName(p)), el("small", {}, placeSub(p)))));
  }
  const whoVal = () => [SQ.types.map((k) => T.businessType[k] || k).join(", "), SQ.size ? `up to ${SQ.size} homes` : ""].filter(Boolean).join(" · ");
  function whoPanel(onChange) {
    const box = el("div", { class: "sx-who" });
    const draw = () => box.replaceChildren(
      el("div", { class: "sx-h" }, "Kind of business"),
      el("div", { class: "sx-chips" }, Object.entries(T.businessType).map(([k, v]) => el("button", { type: "button", class: "sx-chip" + (SQ.types.includes(k) ? " on" : ""), "aria-pressed": SQ.types.includes(k) ? "true" : "false", onclick: (e) => { e.stopPropagation(); SQ.types = SQ.types.includes(k) ? SQ.types.filter((x) => x !== k) : [...SQ.types, k]; SQ.u.who = true; draw(); onChange(); } }, v))),
      el("div", { class: "sx-h" }, "Homes they manage"),
      el("div", { class: "sx-sizes" }, SIZES.map(([n, l]) => el("button", { type: "button", class: "sx-size" + (SQ.size === n ? " on" : ""), "aria-pressed": SQ.size === n ? "true" : "false", onclick: (e) => { e.stopPropagation(); SQ.size = n; SQ.u.who = true; draw(); onChange(); } }, l))));
    draw(); return box;
  }
  const EXAMPLES = ["Family-run co-host with 5+ years in Lake Harmony for a luxury cabin", "Co-host who runs Vrbo and direct bookings, flat monthly fee, near Tobyhanna", "Someone who knows Lake Wallenpaupack dock permits and hot tubs", "Solo operator under 10 properties, hands-on, Jim Thorpe"];
  const whatPanel = (onPick) => el("div", {}, el("div", { class: "sx-h" }, "Try asking"), EXAMPLES.map((x) => el("button", { type: "button", class: "sx-ex", onclick: (e) => { e.stopPropagation(); onPick(x); } }, x)));
  const withPicks = (f, q = SQ) => ({ ...f, ...(q.u.where && (q.town || q.county) ? { towns: q.town ? [q.town] : [], county: q.town ? null : q.county } : {}), ...(q.u.who ? { maxProperties: q.size ?? f.maxProperties, businessType: q.types.length ? [...q.types] : f.businessType } : {}) });
  // Filter-bar and chip changes flow back into the pill, so the two never disagree.
  const syncPicks = () => { SQ = { town: F.towns[0] || null, more: Math.max(0, F.towns.length - 1), county: F.towns.length ? null : F.county, size: F.maxProperties, types: [...F.businessType], u: {} }; pillSync(); };
  const pickLabel = () => SQ.town || SQ.county ? placeName(SQ) + (SQ.town && SQ.more ? ` +${SQ.more}` : "") : "";

  function searchPill(run, input) {
    const where = el("input", { type: "text", class: "sx-in", placeholder: "Search towns", "aria-label": "Where", autocomplete: "off" });
    const whoV = el("span", { class: "sx-val" });
    const panel = el("div", { class: "sx-panel hidden", onclick: (e) => e.stopPropagation() });
    const segs = {};
    const open = (k) => {
      SEG = k; Object.entries(segs).forEach(([n, s]) => s.classList.toggle("on", n === k)); bar.classList.toggle("active", !!k);
      if (!k) { panel.classList.add("hidden"); return; }
      panel.className = "sx-panel at-" + k;
      panel.replaceChildren(k === "where" ? el("div", { class: "sx-list" }, placeList(where.value === placeName(SQ) ? "" : where.value, pick))
        : k === "who" ? whoPanel(() => (whoV.textContent = whoVal() || "Any co-host"))
        : whatPanel((x) => { input.value = x; draftQuery = x; run(); }));
    };
    const pick = (p) => { SQ.town = p.town || null; SQ.county = p.county || null; SQ.more = 0; SQ.u.where = true; where.blur(); pillSync(); open("who"); segs.who.focus({ preventScroll: true }); };
    where.onfocus = () => { where.select(); open("where"); };
    where.oninput = () => { if (!where.value) { SQ.town = null; SQ.county = null; SQ.u.where = true; } open("where"); };
    where.onkeydown = (e) => { if (e.key === "Enter") { const b = panel.querySelector(".sx-opt"); if (b) b.click(); } if (e.key === "ArrowDown") { e.preventDefault(); panel.querySelector("button")?.focus(); } if (e.key === "Escape") open(null); };
    panel.onkeydown = (e) => { const bs = [...panel.querySelectorAll("button")], i = bs.indexOf(document.activeElement); if (e.key === "Escape") { const k = SEG; open(null); (k === "who" ? segs.who : k === "where" ? where : input).focus(); } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && i >= 0) { e.preventDefault(); bs[Math.max(0, Math.min(bs.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))].focus(); } };
    input.onfocus = () => open("what");
    input.onkeydown = (e) => { if (e.key === "Enter") run(); if (e.key === "Escape") open(null); };
    segs.where = el("label", { class: "sx-seg", onclick: (e) => e.stopPropagation() }, el("span", { class: "sx-lab" }, "Where"), where);
    segs.who = el("button", { type: "button", class: "sx-seg", "aria-haspopup": "true", onclick: (e) => { e.stopPropagation(); open(SEG === "who" ? null : "who"); if (SEG === "who" && e.detail === 0) panel.querySelector("button")?.focus(); }, onkeydown: (e) => { if (e.key === "Escape") open(null); if (e.key === "ArrowDown" && SEG === "who") { e.preventDefault(); panel.querySelector("button")?.focus(); } } }, el("span", { class: "sx-lab" }, "Who"), whoV);
    segs.what = el("label", { class: "sx-seg grow", onclick: (e) => e.stopPropagation() }, el("span", { class: "sx-lab" }, "What you need"), input);
    const go = el("button", { type: "button", class: "sx-go", "aria-label": "Search", onclick: (e) => { e.stopPropagation(); run(); } });
    go.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><span>Search</span>';
    const bar = el("div", { class: "sx-bar" }, segs.where, el("span", { class: "sx-div" }), segs.who, el("span", { class: "sx-div" }), segs.what, go);
    const mobileBtn = el("button", { type: "button", class: "sx-mobile", onclick: () => openSheet() });
    pillSync = () => {
      if (document.activeElement !== where) where.value = pickLabel();
      whoV.textContent = whoVal() || "Any co-host";
      mobileBtn.innerHTML = ""; mobileBtn.append(el("span", { class: "sx-go sm", "aria-hidden": "true" }), el("span", {}, el("b", {}, pickLabel() || "Find a co-host"), el("small", {}, [SQ.town || SQ.county ? null : "Anywhere", whoVal() || "Any co-host", input.value ? "your words" : "What you need"].filter(Boolean).join(" · "))));
      mobileBtn.firstChild.innerHTML = go.querySelector("svg").outerHTML;
    };
    RUN = run; pillSync();
    return el("div", { class: "sx", role: "search" }, bar, panel, mobileBtn);
  }
  // Full-screen sheet for phones: the same three parts stacked, Clear all and Search pinned to the bottom.
  function openSheet() {
    const input = $("#sx-what") || { value: "" };
    const where = el("input", { type: "text", class: "sx-in", placeholder: "Search towns", "aria-label": "Where", value: pickLabel(), autocomplete: "off" });
    const list = el("div", { class: "sx-list" });
    const what = el("input", { type: "text", class: "sx-in", placeholder: "Hot tub care, Vrbo, flat fee…", "aria-label": "What you need", value: input.value });
    const drawList = () => list.replaceChildren(...placeList(where.value === placeName(SQ) ? "" : where.value, (p) => { SQ.town = p.town || null; SQ.county = p.county || null; SQ.more = 0; SQ.u.where = true; where.value = p.town || p.county ? placeName(p) : ""; drawList(); }));
    where.oninput = () => { if (!where.value) { SQ.town = null; SQ.county = null; SQ.u.where = true; } drawList(); };
    drawList();
    const close = () => { sheet.remove(); document.body.classList.remove("sx-lock"); removeEventListener("popstate", close); pillSync(); };
    addEventListener("popstate", close);
    const submit = () => { const live = $("#sx-what"); if (live) live.value = what.value; draftQuery = what.value; close(); if (RUN) RUN(); };
    what.onkeydown = (e) => { if (e.key === "Enter") submit(); };
    const sheet = el("div", { class: "sx-sheet", role: "dialog", "aria-modal": "true", "aria-label": "Find a co-host", onkeydown: (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } } },
      el("div", { class: "sx-sheet-top" }, el("button", { type: "button", class: "sx-x", "aria-label": "Close", onclick: close }, "×")),
      el("div", { class: "sx-sheet-body" },
        el("section", { class: "sx-card" }, el("h3", {}, "Where?"), where, list),
        el("section", { class: "sx-card" }, el("h3", {}, "Who?"), whoPanel(() => {})),
        el("section", { class: "sx-card" }, el("h3", {}, "What do you need?"), what, whatPanel((x) => { what.value = x; submit(); }))),
      el("div", { class: "sx-sheet-foot" }, el("button", { type: "button", class: "sx-clear", onclick: () => { SQ = { town: null, county: null, size: null, types: [], u: { where: true, who: true } }; what.value = ""; close(); openSheet(); } }, "Clear all"), el("button", { type: "button", class: "btn primary", onclick: submit }, "Search")));
    document.body.classList.add("sx-lock"); document.body.append(sheet); setTimeout(() => where.focus({ preventScroll: true }), 50);
  }

  // ---------- Market search (Nov 4): Pairhost's own counts per town or county ----------
  // Counts come from the market-summary function (docs/engineering/market-summary.md). If it cannot be reached, the
  // page counts the same way from the data it already loaded (counts only, never which listing).
  function placeCounts(p) {
    const inPlace = (slug) => p.town ? slug === p.town : (HM.townBySlug(slug) || {}).county === p.county;
    return { cohosts_available: S.cohosts.filter((c) => c.status === "live" && !c.is_demo && c.accepting_clients !== false && (c.towns || []).some(inPlace)).length, listings_looking: S.listings.filter((l) => l.status === "on" && inPlace(l.town_slug)).length };
  }
  async function marketCounts(p) {
    const c = window.SH_CONFIG || {}; const q = p.town ? HM.townName(p.town) : p.county + " County";
    try {
      const ac = new AbortController(); setTimeout(() => ac.abort(), 6000);
      const r = await fetch(`${c.supabaseUrl}/functions/v1/market-summary?q=${encodeURIComponent(q)}`, { signal: ac.signal, headers: { apikey: c.supabaseAnonKey, Authorization: `Bearer ${c.supabaseAnonKey}` } });
      const d = await r.json(); if (r.ok && d.status === "ok") return d;
    } catch (_) {}
    return placeCounts(p);
  }
  function marketCard(p) {
    const stat = (l) => { const b = el("b", {}, "…"); return [el("div", { class: "mk-stat" }, b, el("span", {}, l)), b]; };
    const [s1, b1] = stat("co-hosts available"), [s2, b2] = stat("properties looking for a co-host");
    const see = () => { SQ = { town: p.town || null, county: p.county || null, size: null, types: [], u: { where: true } }; F = withPicks(emptyFilters()); aiQuery = ""; if (!$("#results")) return go("/find-cohosts"); softFilters(); $("#results")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
    const card = el("div", { class: "mk-card", "aria-live": "polite" },
      el("div", { class: "mk-hd" }, el("h3", {}, placeName(p)), el("span", {}, placeSub(p))),
      el("div", { class: "mk-stats two" }, s1, s2),
      el("div", { class: "mk-actions" }, el("button", { type: "button", class: "btn primary", onclick: see }, "See co-hosts here"), p.town ? el("a", { class: "btn", href: `/town/${p.town}` }, `${placeName(p)} town page`) : el("a", { class: "btn", href: "/join/owner" }, "Get quotes")),
      el("p", { class: "fine mk-note" }, "Pairhost's own counts, live from the site. Co-hosts include local businesses listed from public pages that have not joined yet."));
    marketCounts(p).then((n) => { b1.textContent = String(n.cohosts_available); b2.textContent = String(n.listings_looking); s1.lastChild.textContent = n.cohosts_available === 1 ? "co-host available" : "co-hosts available"; s2.lastChild.textContent = n.listings_looking === 1 ? "property looking for a co-host" : "properties looking for a co-host"; });
    return card;
  }
  // Market Data, two sections that follow the chosen place. Averages come from Pairhost's own profiles and owner-reported listings.
  const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  function marketSections(p) {
    const here = (slug) => p.town ? slug === p.town : p.county ? (HM.townBySlug(slug) || {}).county === p.county : true;
    const serves = (c) => (c.towns || []).some(here) || (!p.town && !p.county) || !!c.remote_ok;
    const priced = S.cohosts.filter((c) => c.fee_low != null && c.status === "live" && serves(c));
    const rows = ["percentage", "flat", "hybrid"].map((k) => { const g = priced.filter((c) => c.fee_model === k); if (!g.length) return null; const lo = avg(g.map((c) => +c.fee_low)), hi = avg(g.map((c) => +(c.fee_high ?? c.fee_low)));
      const same = Math.round(lo) === Math.round(hi); const r = k === "flat" ? (same ? `${money(Math.round(lo))} a month` : `${money(Math.round(lo))} to ${money(Math.round(hi))} a month`) : (same ? `${lo.toFixed(0)}% of revenue` : `${lo.toFixed(0)}% to ${hi.toFixed(0)}% of revenue`); return el("tr", {}, el("td", {}, T.feeModel[k]), el("td", {}, r), el("td", {}, pl(g.length, "co-host", "co-hosts"))); }).filter(Boolean);
    const revs = S.listings.filter((x) => x.revenue_ltm > 0 && (p.town ? x.town_slug === p.town : p.county ? (HM.townBySlug(x.town_slug) || {}).county === p.county : true));
    const place = placeName(p);
    return el("div", { class: "mk-sections" },
      el("section", { class: "tile", style: "margin-top:16px;text-align:left" }, el("h3", {}, `For owners: what co-hosts charge in ${place}`),
        rows.length ? [el("table", { class: "mk-table", style: "width:100%;border-collapse:collapse" }, el("thead", {}, el("tr", {}, el("th", {}, "Fee model"), el("th", {}, "Average range"), el("th", {}, "Based on"))), el("tbody", {}, rows)), el("p", { class: "fine", style: "text-align:left" }, `Averages across ${pl(priced.length, "live co-host profile", "live co-host profiles")} serving ${place}, as each co-host listed their own fees. Your quote can differ.`)] : el("p", {}, "No fee data for this market yet. Averages show once live co-hosts here list their fees."),
        el("a", { class: "btn", href: "/calculator" }, "Fee calculator")),
      el("section", { class: "tile", style: "margin-top:16px;text-align:left" }, el("h3", {}, `For co-hosts: average annual revenue in ${place}`),
        revs.length >= 3 ? [el("div", { class: "big" }, money(Math.round(avg(revs.map((x) => +x.revenue_ltm)))), el("small", {}, " average annual revenue")), el("p", { class: "fine", style: "text-align:left" }, `Average of ${revs.length} owner-reported listings on Pairhost, last 12 months, self-reported and not independently verified.`)] : el("p", {}, `Not enough owner-reported revenue for ${place} yet (${revs.length} of 3 needed). The average appears once three owners report.`),
        el("a", { class: "btn", href: "/properties" }, "See properties looking for co-hosts")));
  }
  function marketSearch(page) {
    const out = el("div", { class: "mk-picks" }, el("span", {}, "Or start with a county:"), HM.COUNTIES.map((c) => el("button", { type: "button", class: "sx-chip", onclick: () => pick({ county: c }) }, c + " County")));
    const list = el("div", { class: "sx-list mk-list hidden", onclick: (e) => e.stopPropagation() });
    const input = el("input", { type: "text", class: "mk-in", placeholder: "Search a town or county", "aria-label": "Search a market", autocomplete: "off" });
    function pick(p) { input.value = placeName(p); list.classList.add("hidden"); out.className = ""; out.replaceChildren(marketCard(p), marketSections(p)); track("market_search", { place: p.town || p.county }); }
    const draw = () => { list.replaceChildren(...placeList(input.value, pick, false)); list.classList.remove("hidden"); };
    input.onfocus = draw; input.oninput = draw; input.onclick = (e) => e.stopPropagation();
    input.onkeydown = (e) => { if (e.key === "Enter") { const b = list.querySelector(".sx-opt"); if (b) b.click(); } if (e.key === "Escape") list.classList.add("hidden"); };
    const go = el("span", { class: "sx-go sm", "aria-hidden": "true" }); go.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
    return el("section", { class: "wrap mk", id: "market-search" },
      page ? el("span", { class: "eyebrow" }, "Market data") : null,
      el("div", { class: "results-hd" }, el(page ? "h1" : "h2", {}, page ? "What do co-hosts charge in your town?" : "Look up your market")),
      el("p", { class: "mk-lead" }, page ? "Pick your town or county for co-host fees and how many co-hosts and owners are active there." : "Pick a market to see co-host fees for owners, plus how many co-hosts serve it and how many owners are looking."),
      el("div", { class: "mk-box" }, el("label", { class: "mk-field" }, go, input), list), out,
      page ? el("div", { class: "mk-cta" }, el("p", {}, "Want a number for your own home?"), el("a", { class: "btn", href: "/check" }, "Check my listing, free")) : null);
  }

  // ---------- Views ----------
  function viewHome(scrollToResults, dir) {
    const main = el("div");
    const input = el("input", { type: "text", id: "sx-what", class: "sx-in", placeholder: "Hot tub care, Vrbo, flat fee…", value: draftQuery, "aria-label": "What you need", autocomplete: "off", oninput: () => (draftQuery = input.value) });
    const busy = (on) => document.querySelectorAll(".sx-bar .sx-go span").forEach((n) => (n.textContent = on ? "Searching…" : "Search"));
    // Local parser answers instantly; the Claude-backed parser (ai-search function) refines the filters if it answers within 5 seconds.
    const run = async () => {
      aiQuery = input.value.trim(); draftQuery = input.value; const pk = { ...SQ, u: { ...SQ.u } }; const near = { nearTown: F.nearTown, miles: F.miles }; F = { ...withPicks(aiQuery ? parseQuery(aiQuery) : emptyFilters(), pk), ...near };
      SEG = null; document.querySelectorAll(".sx-panel").forEach((p) => p.classList.add("hidden")); document.querySelectorAll(".sx-seg.on").forEach((n) => n.classList.remove("on")); document.querySelector(".sx-bar")?.classList.remove("active");
      softFilters(); $("#results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (!aiQuery) return;
      track("search", { q: aiQuery });
      if (!sb) return;
      const q = aiQuery; busy(true);
      try {
        const res = await Promise.race([sb.functions.invoke("ai-search", { body: { query: q } }), new Promise((r) => setTimeout(() => r(null), 5000))]);
        const f = res && !res.error && res.data && res.data.filters;
        if (f && aiQuery === q && document.body.contains(input)) { F = { ...withPicks({ ...emptyFilters(), towns: f.towns || [], county: f.county || null, minYears: f.minYears ?? null, minProperties: f.minProperties ?? null, maxProperties: f.maxProperties ?? null, hostingStyle: f.hostingStyle || [], propertyTiers: f.propertyTiers || [], businessType: f.businessType || [], services: f.services || [], specialties: f.specialties || [], feeModel: f.feeModel || null, verifiedOnly: !!f.verifiedOnly, acceptingOnly: !!f.acceptingOnly }, pk), nearTown: F.nearTown, miles: F.miles }; softFilters(); }
      } catch (_) {}
      busy(false);
    };
    const how = el("section", { class: "how wrap" }, el("h2", {}, "How it works"), el("div", { class: "steps" },
      el("div", { class: "step" }, el("div", { class: "n" }, "1"), el("h4", {}, "Properties, listed or not"), el("p", {}, "Live short-term rentals, homes being converted and new builds all go in the feed. Owners turn them On when they want a co-host.")),
      el("div", { class: "step" }, el("div", { class: "n" }, "2"), el("h4", {}, "Match on what matters"), el("p", {}, "Filters or plain English: years, town, hosting style, tier, business type, services, fee model.")),
      el("div", { class: "step" }, el("div", { class: "n" }, "3"), el("h4", {}, "Message directly"), el("p", {}, "Owners message co-hosts. Co-hosts pitch owners with their profile attached. Everything stays in one inbox."))));
    const local = el("section", { class: "wrap local" }, el("div", { class: "local-in" },
      el("div", {},
        el("h2", {}, "Local operators, not a national company"),
        el("p", {}, "Some owners want a co-host who lives nearby and picks up the phone, not a management company with 100+ doors. Pairhost is where local operators get found: new co-hosts and small teams running up to about 50 homes, many of them family-run, with their listings and fees side by side."),
        el("p", {}, "They do not need a big marketing budget to be seen here. You get someone who knows your road."),
        el("button", { type: "button", class: "btn", onclick: () => { SQ = { town: null, county: null, size: 50, types: [], u: { who: true } }; F = withPicks(emptyFilters()); aiQuery = ""; softFilters(); $("#results")?.scrollIntoView({ behavior: "smooth", block: "start" }); } }, "See co-hosts with up to 50 homes")),
      el("img", { src: LISTING[3].src, alt: LISTING[3].alt, loading: "lazy", decoding: "async", width: 800, height: 533 })));
    if (!dir) main.append(el("section", { class: "hero hero2" }, el("div", { class: "wrap" },
      el("p", { class: "eyebrow" }, "Your place, looked after by someone local."),
      el("h1", {}, "Find the right co-host for your short-term rental.", el("br"), "Or switch ", el("span", { class: "script" }, "quietly"), "."),
      el("p", { class: "sub" }, "See what a Poconos co-host costs for your home in a minute. Free, no account."),
      el("div", { class: "hero-cta" },
        el("a", { class: "btn primary big", href: "/check", onclick: () => { if ((WZ.owner || {}).mode === "private") { WZ.owner = {}; saveWz("owner"); } } }, "Check my listing, free"),
        S.user ? null : el("a", { class: "hero-link", href: "/join/owner?mode=private" }, "Have a co-host today? Search quietly"),
        S.user ? null : el("a", { class: "hero-link", href: "/join/cohost" }, "I'm a co-host")),
      el("p", { class: "proof" }, "Every co-host is approved by Cathleen Cataldo, who co-hosts 11 homes in the Poconos herself."))));
    if (!dir) {
      // Y5: a real grade of a public Poconos listing (4 bedrooms, 156 reviews), name, photos and link removed, shown as proof of the free check.
      const SAMPLE = [
        ["Title", "F", 35, "Put the area in your title, for example Lake Harmony or Poconos. Guests search by place."],
        ["Photos", "A", 90, "Strong count. Check the order: best room first."],
        ["Reviews", "D", 66, "Rated 4.71 across 156 reviews. Under 4.8, so read the last five low scores and fix the repeat."],
        ["Amenities", "F", 40, "A hot tub is the biggest price lift in the Poconos. If you have one, say so up front."]];
      main.append(el("section", { class: "wrap home-sample", "aria-label": "Sample listing report" },
        el("p", { class: "eyebrow" }, "What you get, free"),
        el("h2", {}, "A real report on a Poconos listing"),
        el("p", { class: "fine", style: "text-align:left;margin:0 0 12px" }, "A public 4-bedroom near Lake Harmony, read from its Airbnb page. Name, photos and link removed."),
        el("div", { class: "grade-hero" }, el("div", { class: "grade-big g-F", "aria-label": "Overall grade F" }, "F"),
          el("div", {}, el("p", { class: "eyebrow" }, "Overall"), el("h3", { style: "margin:0;font-size:20px" }, "58 out of 100"), el("p", { class: "hint", style: "margin:4px 0 0" }, "Strong photos and 156 reviews. The title and amenities are what is holding it back."))),
        el("div", { class: "grade-cards" }, SAMPLE.map(([label, g, n, fix]) => el("div", { class: "grade-card" },
          el("div", { class: "grade-card-hd" }, el("h3", {}, label), el("span", { class: "grade-chip g-" + g }, g, el("small", {}, ` ${n}/100`))),
          el("p", { class: "grade-fix" }, el("b", {}, "Fix: "), fix)))),
        el("a", { class: "btn primary big", href: "/check" }, "Get this report for my listing"),
        el("p", { class: "fine", style: "text-align:left;margin-top:8px" }, "A rule-based check, not a guarantee of bookings.")));
    }
    if (dir) {
      const real = S.cohosts.filter((c) => c.status === "live" && !isSeeded(c)).length;
      main.append(el("section", { class: "wrap dir-hd" },
        el("p", { class: "eyebrow" }, "Your place, looked after by someone local."),
        el("h1", {}, "Co-hosts in the Poconos"),
        el("p", { class: "sub" }, real ? `${real} approved by Cathleen Cataldo, plus local businesses listed from their public pages.` : "Approved co-hosts are joining now. Until they do, these local businesses are listed from their public pages."),
        el("div", { class: "ai-search" }, searchPill(run, input), el("div", { class: "ai-chips", style: "display:contents" }, chipsEl())),
        el("p", { class: "fine dir-note" }, "Not sure who fits? ", el("a", { href: "/check" }, "See what a co-host costs for your home"), ". Worked with one? ", el("a", { href: "#", onclick: (e) => { e.preventDefault(); reviewPicker(); } }, "Leave a review"))));
    } else {
      main.append(heroBand());
      main.append(el("section", { class: "wrap find" }, el("h2", {}, "Or browse co-hosts now"),
        el("div", { class: "ai-search" }, searchPill(run, input), el("div", { class: "ai-chips", style: "display:contents" }, chipsEl())),
        el("p", { class: "fine", style: "margin:12px 0 0" }, "Worked with a co-host? ", el("a", { href: "#", style: "text-decoration:underline;font-weight:600", onclick: (e) => { e.preventDefault(); reviewPicker(); } }, "Leave a review"))));
      main.append(how);
      main.append(local);

    }
    main.append(filterBar());
    main.append(resultsSection());
    main.append(el("section", { class: "wrap" }, el("div", { class: "split" },
      el("div", { class: "tile" }, el("h3", {}, "Launching a new property? Find your co-host"), el("p", {}, "I own, am converting, am building or am refreshing a rental. Tell us the address, the town, the size and whether it is listed yet. Vetted local co-hosts pitch with their fees. Free."), el("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, el("a", { class: "btn primary", href: "/join/owner" }, "Get quotes"), el("a", { class: "btn", href: "/calculator" }, "What do co-hosts charge?"))),
      el("div", { class: "tile" }, el("h3", {}, "I'm a co-host"), el("p", {}, "Build the profile owners actually read, show your proof listings side by side, and check the property feed every morning. Pitch on homes before they are even listed."), el("a", { class: "btn", href: "/join/cohost" }, "Create my profile")))));
    main.append(marketSearch());
    syncPicks();
    if (scrollToResults) setTimeout(() => $("#results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    return main;
  }

  function videoEmbed(url) {
    const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{6,})/);
    if (yt) return el("div", { class: "video" }, el("iframe", { src: `https://www.youtube-nocookie.com/embed/${yt[1]}`, allow: "accelerometer; encrypted-media; picture-in-picture", allowfullscreen: true, loading: "lazy", title: "Intro video" }));
    return el("a", { class: "btn", href: url, target: "_blank", rel: "noopener" }, "▶ Watch intro video");
  }
  async function uploadDoc(file, folderName) {
    if (!sb || !S.user) throw new Error(NEED_ACCOUNT);
    if (file.size > 10 * 1024 * 1024) throw new Error("Document must be under 10 MB");
    const ext = (file.name.split(".").pop() || "pdf").toLowerCase();
    const path = `${S.user.id}/${folderName}-${Date.now()}.${ext}`;
    const { error } = await sb.storage.from("docs").upload(path, file, { upsert: true, contentType: file.type });
    if (error) throw error;
    return path;
  }
  // 48-hour backstop (migration 0028): listings that are On with fewer than 3 pitches, oldest first, each with the 3 best-fitting co-hosts
  // (town, distance, tier, skills; seeded ones included, claimed ones win ties) and the contact route so Cathleen can call or text.
  function backstopMatches(l, phones) {
    const hidden = new Set(l.hidden_cohost_ids || []), blocked = (l.blocked_names || []).map((x) => String(x).toLowerCase());
    const needs = (l.brief?.needs || []);
    const rows = S.cohosts.filter((c) => c.status === "live" && !c.is_demo && c.accepting_clients !== false && !hidden.has(c.id) && !(c.user_id && c.user_id === l.claimed_by) && !blocked.some((n) => n && c.business_name.toLowerCase().includes(n)))
      .map((c) => {
        const why = []; let sc = 0; const towns = c.towns || [];
        if (l.town_slug && towns.includes(l.town_slug)) { sc += 6; why.push(`serves ${HM.townName(l.town_slug)}`); }
        else { const mi = l.town_slug ? Math.min(...towns.map((t) => HM.milesBetween(l.town_slug, t)).filter((m) => m != null), Infinity) : Infinity;
          if (mi <= 25) { sc += Math.round(5 * (1 - mi / 25)); why.push(`${Math.round(mi)} mi away`); } else if (c.remote_ok) { sc += 1; why.push("works remotely"); } }
        const cty = (HM.townBySlug(l.town_slug) || {}).county || l.county; if (cty && towns.some((t) => (HM.townBySlug(t) || {}).county === cty)) sc += 1;
        if (l.tier && (c.property_tiers || []).includes(l.tier)) { sc += 2; why.push(`takes ${T.propertyTiers[l.tier] || l.tier}`); }
        const skills = needs.filter((n) => [...(c.services || []), ...(c.specialties || [])].includes(n)); if (skills.length) { sc += skills.length; why.push(skills.slice(0, 2).join(", ").toLowerCase()); }
        if (isSeeded(c)) { sc -= 0.5; why.push("unclaimed"); }
        return { c, sc, why, phone: phones[c.id] || null };
      }).filter((r) => r.sc > 0).sort((x, y) => y.sc - x.sc);
    return rows.slice(0, 3);
  }
  // /admin "Reset requests" (migration 0033). "Set temporary password" calls admin-reset-password; the password is shown once, here, and never stored.
  function resetRequestsSection() {
    const host = el("div", { class: "dash-sec" }), cfg = window.SH_CONFIG || {};
    const digits = (x) => String(x || "").replace(/\D/g, "").slice(-10);
    const draw = (rows) => host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, `Reset requests (${rows.length})`), el("span", { class: "count" }, "Text a temporary password; they choose a new one at sign-in")),
      rows.length ? el("div", { class: "posts" }, rows.map((r) => {
        const out = el("div", {});
        const btn = el("button", { class: "btn primary", type: "button" }, "Set temporary password");
        const note = !r.account_exists ? "No account with this email. Setting it just closes the request."
          : !r.account_phone ? "No phone on the account, so confirm it is them before you text."
          : digits(r.account_phone) === digits(r.phone) ? "The number matches the phone on the account."
          : "The number differs from the phone on the account. Confirm it is them before you text.";
        btn.onclick = async () => {
          btn.disabled = true;
          try {
            const { data: { session } } = await sb.auth.getSession();
            const resp = await fetch(`${cfg.supabaseUrl}/functions/v1/admin-reset-password`, { method: "POST", headers: { "Content-Type": "application/json", apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ id: r.id }) });
            const d = await resp.json().catch(() => ({})); if (!resp.ok) throw new Error(d.error || "Could not reset");
            btn.remove();
            if (d.no_account) { out.replaceChildren(el("p", { class: "fine" }, "No account with that email, so the request is closed.")); toast("Request closed"); return; }
            out.replaceChildren(el("div", { class: "note" }, el("p", {}, "Text this to ", el("a", { href: `sms:${r.phone}`, style: "text-decoration:underline" }, r.phone), ". It is shown once."), el("code", { style: "font-size:20px;letter-spacing:1px;user-select:all" }, d.password),
              el("p", { class: "fine" }, "They will be asked to choose a new password the next time they sign in."), el("button", { class: "btn", type: "button", onclick: () => { out.closest(".post").remove(); } }, "Done, I texted it")));
          } catch (e) { btn.disabled = false; toast(e.message || String(e), "err"); }
        };
        return el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, r.email), el("span", { class: "m" }, ago(r.created_at))),
          el("div", { class: "m" }, "Text: ", el("a", { href: `tel:${r.phone}`, style: "text-decoration:underline" }, r.phone)), el("p", { class: "fine" }, note), el("div", { style: "margin-top:8px" }, btn, out));
      })) : el("div", { class: "tile" }, el("p", {}, "No open reset requests.")));
    if (sb) sb.rpc("admin_reset_requests", { p_include_test: !!cfg.staging }).then(({ data, error }) => { if (error) return host.replaceChildren(el("div", { class: "note" }, "Could not load reset requests: " + error.message)); draw(data || []); });
    return host;
  }
  function needsPitchesSection() {
    const host = el("div", { class: "dash-sec" });
    const draw = (rows, phones) => host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, `Needs pitches (${rows.length})`), el("span", { class: "count" }, "On with fewer than 3 pitches; clears at 3")),
      rows.length ? el("div", { class: "posts" }, rows.map((l) => { const hrs = Math.max(0, Math.floor((Date.now() - new Date(l.turned_on_at)) / 36e5)); const late = hrs >= 48;
        return el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, el("a", { href: `/property/${l.id}` }, l.title)), el("span", { class: "m", style: late ? "color:#b45309;font-weight:600" : "" }, `${hrs} h since On · ${l.pitches} of 3 pitches`)),
          el("div", { class: "m" }, `${l.bedrooms || "?"} BR ${l.property_type || "home"} · ${l.town_slug ? HM.townName(l.town_slug) : (l.county || "Poconos") + " County"}${l.private_search ? " · private search" : ""}${(l.brief?.needs || []).length ? " · needs " + l.brief.needs.slice(0, 3).join(", ").toLowerCase() : ""}`),
          el("div", { style: "display:grid;gap:6px;margin-top:8px" }, backstopMatches(l, phones).map(({ c, why, phone }) => el("div", { class: "note", style: "font-size:13px;display:flex;gap:10px;flex-wrap:wrap;align-items:baseline" },
            el("a", { href: `/cohost/${c.slug}`, style: "font-weight:600;text-decoration:underline" }, c.business_name), el("span", {}, why.join(" · ")),
            phone ? el("a", { href: `tel:${phone}`, style: "text-decoration:underline" }, phone) : null,
            c.website ? el("a", { href: c.website, target: "_blank", rel: "noopener nofollow", style: "text-decoration:underline" }, c.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")) : null,
            !phone && c.public_contact && c.public_contact !== c.website ? el("span", { class: "fine" }, c.public_contact) : null))));
      })) : el("div", { class: "tile" }, el("p", {}, "Nothing waiting. Every On listing has 3 pitches.")));
    if (sb) Promise.all([sb.rpc("admin_needs_pitches"), sb.rpc("admin_cohost_contacts")]).then(([{ data, error }, { data: priv }]) => { if (error) return host.replaceChildren(el("div", { class: "note" }, "Could not load the pitches queue: " + error.message)); (priv || []).forEach((r) => { const c = S.cohosts.find((x) => x.id === r.cohost_profile_id); if (c) { c.website = r.website; c.public_contact = r.public_contact; } }); draw((data && data.listings) || [], (data && data.phones) || {}); });
    return host;
  }
  // /claim/<slug>?t=<token>: one-tap claim from a link Cathleen texted to the business (migration 0027, function claim-business).
  // The email is only the login; nothing is sent to it. The profile becomes claimed-pending with the seeded data kept.
  async function viewClaim(slug) {
    const cfg = window.SH_CONFIG || {}, t = new URLSearchParams(location.search).get("t") || "", fn = `${cfg.supabaseUrl}/functions/v1/claim-business`;
    const hdrs = { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` };
    setMeta("Claim your business · Pairhost", "Claim your Pairhost co-host profile.");
    const page = (...k) => el("div", { class: "wrap board", style: "max-width:560px" }, ...k.filter(Boolean));
    const { data: c } = sb ? await sb.from("cohost_profiles").select("*").eq("slug", slug).maybeSingle() : { data: null };
    if (!c && t) return page(el("h1", {}, "This business has been claimed"), el("p", {}, "This link was already used. If you claimed it, sign in to finish your profile. Cathleen approves it before it goes live."), el("a", { class: "btn primary", href: "/signin" }, "Sign in"));
    if (!c) return page(el("h1", {}, "We could not find that business"), el("p", {}, "Check the link Cathleen sent, or ", el("a", { href: "/join/cohost" }, "join as a co-host"), "."));
    if (!isSeeded(c)) return page(el("h1", {}, c.business_name), el("p", {}, "This business has already been claimed."), el("a", { class: "btn primary", href: "/signin" }, "Sign in"));
    let state = "invalid";
    try { const r = await fetch(`${fn}?slug=${encodeURIComponent(slug)}&t=${encodeURIComponent(t)}`, { headers: hdrs }); state = (await r.json()).status || "invalid"; } catch (_) {}
    funnel("claim_view");
    const card = el("div", { class: "tile" }, el("h1", { style: "margin:0 0 6px;font-size:26px" }, c.business_name), c.headline && !dupHead(c) ? el("p", { style: "margin:0 0 8px" }, c.headline) : null,
      (c.towns || []).length ? el("div", { class: "pills" }, c.towns.map((x) => el("span", { class: "pill" }, HM.townName(x)))) : null);
    if (state !== "ok") return page(card, el("div", { class: "note", style: "margin-top:14px" }, state === "used" ? "This link was already used. If that was you, sign in." : state === "expired" ? "This link has expired. Ask Cathleen for a new one." : "This link is not valid."),
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;margin-top:12px" }, el("a", { class: "btn primary", href: "/signin" }, "Sign in"), el("a", { class: "btn", href: `/cohost/${slug}` }, "Claim it the usual way")));
    const name = el("input", { name: "name", required: true, autocomplete: "name", placeholder: "Your name" }), email = el("input", { type: "email", name: "email", required: true, autocomplete: "email", placeholder: "you@yourbusiness.com" }), pw = el("input", { type: "password", name: "password", required: true, minlength: 8, autocomplete: "new-password", placeholder: "At least 8 characters" });
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button"); b.disabled = true;
      try {
        const r = await fetch(fn, { method: "POST", headers: { ...hdrs, "Content-Type": "application/json" }, body: JSON.stringify({ slug, t, name: name.value, email: email.value, password: pw.value }) });
        const d = await r.json().catch(() => ({})); if (!r.ok || !d.ok) throw new Error(d.error || "Could not claim this business. Try again.");
        track("claim_submit"); const { error } = await sb.auth.signInWithPassword({ email: email.value.trim().toLowerCase(), password: pw.value }); if (error) throw error;
        await Promise.all([loadMe(), loadData()]); go("/me"); toast("Claimed. Cathleen approves your profile within one business day; finish the three steps below to speed it up.");
      } catch (err) { toast(err.message || String(err), "err"); b.disabled = false; } } },
      el("h2", { style: "margin:18px 0 4px" }, "Is this your business?"), el("p", { class: "fine", style: "text-align:left;margin:0 0 10px" }, "Claim it in one step. Your email is only your login; we send nothing to it."),
      field("Your name", name), field("Email (your login)", email), field("Password", pw),
      el("button", { class: "btn primary lg", type: "submit" }, "Yes, claim it"),
      el("div", { class: "fine" }, "Not yours? Leave this page and nothing changes. Cathleen Cataldo approves every co-host by hand before the badge appears."));
    return page(card, f);
  }
  function viewSeededProfile(c) {
    setMeta(`${c.business_name} · Poconos co-host (unclaimed listing) · Pairhost`, `${c.bio || c.business_name}. Listed by Pairhost from ${c.source_kind || "a public page"}; not yet claimed by the business.`);
    const np = (v) => v || el("span", { style: "color:#6a6a6a" }, "Not provided");
    const fact = (ic, b, s) => el("div", { class: "fact" }, el("div", { class: "ic" }, ic), el("div", {}, el("b", {}, b), el("span", {}, s)));
    const removeLink = el("a", { href: "#", class: "inl", style: "text-decoration:underline", onclick: (e) => { e.preventDefault(); seedRemovalDialog(c); } }, "Remove this listing");
    return el("div", { class: "wrap profile" },
      el("a", { class: "back", href: "/" }, "← Back to co-hosts"),
      el("p", { class: "eyebrow" }, "Co-host listing"),
      el("div", { class: "seed-head" }, c.photo_url ? el("div", { class: "seed-logo" }, el("img", { src: c.photo_url, alt: `${c.business_name} logo`, loading: "lazy", decoding: "async", onerror: (e) => e.target.parentElement.remove() })) : null, el("h1", {}, c.business_name), seededTag()),
      el("div", { class: "sub" }, el("span", {}, (c.towns || []).length ? (c.towns || []).map(HM.townName).join(" · ") : "Towns not provided")),
      el("div", { class: "note", style: "margin:0 0 18px" }, el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center" }, el("button", { class: "btn primary lg", onclick: () => requestIntroDialog(c) }, "Request an intro, free"), el("button", { class: "btn", onclick: () => claimSeedDialog(c) }, "This is my business")), el("p", { class: "fine", style: "text-align:left;margin:10px 0 0" }, el("b", {}, "Created by Pairhost"), ` from ${c.source_kind || "a public page"}${c.verified_on ? ` on ${new Date(c.verified_on + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}` : ""}. Not yet claimed or reviewed by the business. Nothing here is a rating, a recommendation or a fee.`)),
      el("div", { class: "pgrid" },
        el("div", {},
          el("div", { class: "sec" }, dupHead(c) ? null : el("h3", {}, c.headline || c.business_name), el("p", {}, np(c.bio)), el("p", { class: "fine", style: "text-align:left" }, "In the business's own words, paraphrased from its public page. No superlatives or claims were added.")),
          el("div", { class: "sec" }, el("div", { class: "facts" }, fact("👥", T.businessType[c.business_type] || c.business_type, "Business type"), fact("✅", "Not reviewed by Pairhost", "Verification")), el("p", { class: "fine", style: "text-align:left;margin:10px 0 0" }, "Fees, experience and response time are not published yet. Request an intro and we ask them for you.")),
          el("div", { class: "sec" }, el("h3", {}, "Towns served"), (c.towns || []).length ? el("div", { class: "pills" }, (c.towns || []).map((t) => el("span", { class: "pill" }, HM.townName(t)))) : el("p", {}, "The public page does not name its towns.")),
          el("div", { class: "sec" }, el("h3", {}, "Contact"), el("p", {}, "Phone, email and website stay private until you ask for an intro and the co-host accepts. Tap Request intro above; there is no cost to you.")),
          el("div", { class: "sec" }, el("h3", {}, "Owner reviews"), el("p", {}, "Reviews open once the business claims this profile and is approved.")),
          el("div", { class: "sec" }, el("p", { class: "fine", style: "text-align:left" }, "Run this business? Claim it with the button above. Want it corrected or removed? ", removeLink, " and it comes down within one business day, no questions asked. Source: ", c.source_url ? el("a", { href: c.source_url, class: "inl", target: "_blank", rel: "noopener nofollow", style: "text-decoration:underline" }, "public page") : "public page", "."))),
        el("div", { class: "seed-side" }, el("div", { class: "stickycard" },
          el("div", { class: "price", style: "font-size:20px" }, "Not on Pairhost yet"),
          el("div", { class: "fine", style: "margin:-6px 0 10px" }, "We invite them and tell you what they say."),
          el("button", { class: "btn primary lg", onclick: () => requestIntroDialog(c) }, "Request intro"),
          el("div", { class: "fine" }, "Cathleen reaches out through the business's public page and tells you if they join. Free for owners."),
          el("button", { class: "btn lg", style: "margin-top:10px;width:100%", onclick: () => claimSeedDialog(c) }, "Is this your business? Claim it")))));
  }
  // Owner asks Cathleen to invite the business (seeded profiles cannot be messaged).
  function requestIntroDialog(c) {
    if (!requireUser(`/cohost/${c.slug}`, "Sign in or get quotes first, then we can introduce you.", () => requestIntroDialog(c))) return;
    const ta = el("textarea", { name: "note", placeholder: "Optional: your town, bedrooms and what you need, so Cathleen can tell them why you asked.", style: "min-height:80px" });
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button"); b.disabled = true; try { const { error } = await sb.rpc("request_intro", { p_profile_id: c.id, p_note: ta.value }); if (error) throw error; track("seed_intro_requested"); closeModal(); toast("Asked. Cathleen reaches out to the business and lets you know."); } catch (err) { toast(err.message, "err"); b.disabled = false; } } },
      field("Anything they should know?", ta), el("button", { class: "btn primary lg" }, "Ask Pairhost to invite them"), el("div", { class: "fine" }, "Pairhost does not email businesses automatically. A person contacts them through their public page."));
    openModal(el("div", {}, el("h2", {}, `Introduce me to ${c.business_name}`), el("p", { class: "lead" }, "This business has not joined Pairhost yet, so there is no inbox to message. We invite them and tell you what happens."), f));
  }
  // "This is my business": sign in or create an account, then file the claim for Cathleen to approve.
  function claimSeedDialog(c) {
    const d = WZ.claim || (WZ.claim = {});
    const ev = el("textarea", { name: "evidence", placeholder: "How can we confirm you run this business? Easiest: sign up with an email on your business domain. Or tell us how to reach you through your public page.", style: "min-height:90px" }, d.evidence || "");
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button[type=submit]"); b.disabled = true;
      try { Object.assign(d, readForm(f)); if (!sb) throw new Error("Accounts are offline in this preview."); await ensureAccount(d, "cohost"); const { error } = await sb.rpc("claim_cohost_profile", { p_profile_id: c.id, p_evidence: ev.value }); if (error) throw error; delete d.password; WZ.claim = {}; track("seed_claim_filed"); closeModal(); await loadMe(); go("/me"); toast("Claim filed. Cathleen reviews it, usually within one business day."); }
      catch (err) { toast(err.message || String(err), "err"); b.disabled = false; } } },
      accountStep(d), field("Proof it is yours", ev),
      (() => { const n = el("div", { class: "note", style: "font-size:13px" }, "Cathleen confirms through your public page before approving."); if (sb) sb.rpc("cohost_claim_domain", { p_profile_id: c.id }).then(({ data }) => { if (data) n.textContent = `Sign up with an address at ${data} and the check is automatic. Otherwise Cathleen confirms through your public page before approving.`; }); return n; })(),
      el("button", { class: "btn primary lg", type: "submit" }, S.user ? "File my claim" : "Create account and claim"),
      el("div", { class: "fine" }, "Once approved, the profile is yours: everything here is replaced by what you enter, and you complete the normal five-step profile. Founding co-hosts get Pro free for six months."));
    openModal(el("div", {}, el("h2", {}, `Claim ${c.business_name}`), el("p", { class: "lead" }, "Pairhost created this listing from your public page. Claim it to control it, add your fees and towns, and start getting leads."), f));
  }
  // The business asks for the seeded listing to come down or be corrected. Works signed out.
  function seedRemovalDialog(c) {
    const email = el("input", { type: "email", name: "email", required: true, value: S.user?.email || "", placeholder: "you@yourbusiness.com" });
    const kind = el("select", { name: "kind" }, el("option", { value: "removal" }, "Remove this listing"), el("option", { value: "correction" }, "Correct something on it"));
    const note = el("textarea", { name: "note", placeholder: "Optional. For a correction, say what is wrong.", style: "min-height:70px" });
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button"); b.disabled = true; try { const { error } = await sb.rpc("request_seed_removal", { p_profile_id: c.id, p_email: email.value, p_note: note.value, p_kind: kind.value }); if (error) throw error; track("seed_removal_requested", { kind: kind.value }); closeModal(); toast(kind.value === "removal" ? "Received. The listing comes down within one business day." : "Received. We fix it within one business day."); } catch (err) { toast(err.message, "err"); b.disabled = false; } } },
      field("What do you need?", kind), field("Your email, so we can confirm", email), field("Note", note), el("button", { class: "btn primary lg" }, "Send request"), el("div", { class: "fine" }, "No reason needed. Removed listings are never re-created."));
    openModal(el("div", {}, el("h2", {}, `About the ${c.business_name} listing`), el("p", { class: "lead" }, "Pairhost built this from a public page. Tell us to remove or fix it and it is done within one business day."), f));
  }
  const VIEWED = new Set();
  function viewProfile(slug) {
    const c = S.cohosts.find((x) => x.slug === slug);
    if (!c) return notFound("co-host", S.loaded);
    const fact = (ic, b, s) => b === "Not provided" ? null : el("div", { class: "fact" }, el("div", { class: "ic" }, ic), el("div", {}, el("b", {}, b), el("span", {}, s)));
    const reviews = (c.reviews || []).filter((r) => !r.status || r.status === "approved");
    const mine = S.user && c.user_id === S.user.id;
    setMeta(`${c.business_name} · co-host in ${(c.towns || []).slice(0, 2).map(HM.townName).join(", ")} · Pairhost`, `${headlineOf(c)}. ${T.businessType[c.business_type] || ""}${c.years_experience > 0 ? `, ${c.years_experience} years` : ""}${c.properties_managed > 0 ? `, ${pl(c.properties_managed, "property", "properties")}` : ""}, ${feeText(c)}. Serves ${(c.towns || []).slice(0, 4).map(HM.townName).join(", ")}${c.remote_ok ? " and remote" : ""}.`);
    if (isSeeded(c)) return viewSeededProfile(c);
    if (!mine && !VIEWED.has(c.id)) { VIEWED.add(c.id); track("profile_view", { cohost_profile_id: c.id, slug: c.slug }); } // feeds Pro pitch analytics
    const reviewSlot = el("div", {});
    const contactSlot = el("div", {});
    if (sb && S.user && !mine) sb.from("cohost_private").select("website, public_contact").eq("cohost_profile_id", c.id).maybeSingle().then(({ data: pv }) => { if (!pv || !(pv.website || pv.public_contact)) return; contactSlot.replaceChildren(el("div", { class: "note", style: "margin:12px 0" }, el("b", {}, "Contact details unlocked"), pv.website ? el("div", {}, el("a", { href: pv.website, target: "_blank", rel: "noopener nofollow", style: "text-decoration:underline" }, pv.website.replace(/^https?:\/\/(www\.)?/, ""))) : null, pv.public_contact && pv.public_contact !== pv.website ? el("div", {}, pv.public_contact) : null)); });
    return el("div", { class: "wrap profile" },
      el("a", { class: "back", href: "/" }, "← Back to co-hosts"),
      el("p", { class: "eyebrow" }, "Co-host profile"),
      contactSlot,
      el("h1", {}, c.business_name, " ", demoTag(c), c.status !== "live" ? el("span", { class: "chip", style: "margin-left:8px;background:#fff7ed;color:#9a3412;border-color:#fed7aa" }, "Under review") : null),
      el("div", { class: "sub" }, ownerRating(c) ? el("span", {}, `★ ${ownerRating(c).avg.toFixed(2)} · ${ownerRating(c).n} owner review${ownerRating(c).n === 1 ? "" : "s"}`) : null, el("span", {}, (c.towns || []).map(HM.townName).join(" · ")), c.verified ? verifiedBadge() : null, isPro(c) ? proBadge() : null),
      (c.photo_url || (c.portfolio || []).some((p) => !/^Listing \d+$/.test(p.title || ""))) ? el("div", { class: "phero" },
        c.photo_url ? el("div", { style: photoBg(c.photo_url, c.hue) }) : el("div", { class: "name-hero" }, el("div", {}, c.business_name || "", el("small", {}, c.display_name))),
        ...(c.portfolio || []).filter((p) => !/^Listing \d+$/.test(p.title || "")).slice(0, 2).map((p, i) => el("div", p.photo ? { style: photoBg(p.photo) } : { class: "name-hero" }, el("div", { class: p.photo ? "caption" : "" }, p.title, el("small", {}, `${p.bedrooms ? p.bedrooms + " BR · " : ""}${T.propertyTiers[p.tier] || ""}`))))) : null,
      el("div", { class: "pgrid" },
        el("div", {},
          el("div", { class: "sec" }, dupHead(c) || (!c.headline && !c.bio) ? null : el("h3", {}, headlineOf(c)), c.bio ? el("p", {}, c.bio) : null),
          el("div", { class: "sec" }, el("div", { class: "facts" },
            fact("📅", c.years_experience > 0 ? `${c.years_experience} years co-hosting` : "Not provided", "Experience"), fact("🏘", c.properties_managed > 0 ? `${pl(c.properties_managed, "property", "properties")} under management` : "Not provided", "Portfolio size"),
            fact("👥", T.businessType[c.business_type], "Business type"), styleLine(c) ? fact("🛠", styleLine(c).replace(/, /g, " + "), "Hosting style") : null,
            c.response_time_hours ? fact("⏱", `Replies in about ${c.response_time_hours}h`, "Response time") : null, c.acceptance_rate ? fact("✅", `${pct(c.acceptance_rate)} of intro requests accepted`, "Selectivity") : null,
            c.capacity_open != null ? fact("🪑", c.capacity_open ? `Room for ${c.capacity_open} more${c.capacity_when && c.capacity_when !== "now" ? ` from ${c.capacity_when}` : ""}` : "Full right now", "Capacity") : null,
            c.min_term_months || c.onboarding_fee != null ? fact("📝", `${c.onboarding_fee ? money(c.onboarding_fee) + " onboarding" : "No onboarding fee"}${c.min_term_months ? ` · ${c.min_term_months}-month minimum` : ""}`, "Terms") : null),
            (c.insured || c.registered_business || c.verified || foundingBadge(c)) ? el("div", { class: "badges" }, foundingBadge(c), c.verified ? el("span", { class: "badge" }, "✓ Listing checked") : null, c.insured ? el("span", { class: "badge" }, "🛡 Insured") : null, c.registered_business ? el("span", { class: "badge" }, "🏢 Registered business") : null) : null,
            el("div", { class: "sec" }, el("h3", {}, "Fees"), el("p", {}, profileFeeLine(c)), c.is_demo ? el("p", { class: "fine", style: "text-align:left" }, "Example profile; figures are illustrative.") : null),
            el("div", { class: "sec trustlist" }, el("h3", {}, "What Pairhost checked"), el("ul", {}, trustRows(c).map(([ok, label, txt]) => el("li", { class: ok ? "yes" : "no" }, el("b", {}, (ok ? "Checked: " : "Not checked: ") + label), el("span", {}, txt)))), el("p", { class: "fine", style: "text-align:left;margin-top:8px" }, "A check is a review of what the co-host showed us, not a guarantee of their work."))),
          c.intro_video_url ? el("div", { class: "sec" }, el("h3", {}, `Meet ${(c.display_name || c.business_name).split(" ")[0]}`), videoEmbed(c.intro_video_url)) : null,
          (c.specialties || []).length ? el("div", { class: "sec" }, el("h3", {}, "Specialties"), el("div", { class: "pills" }, c.specialties.map((x) => el("span", { class: "pill" }, x)))) : null,
          el("div", { class: "sec" }, el("h3", {}, "Towns served"), el("div", { class: "pills" }, (c.towns || []).map((t) => el("span", { class: "pill" }, HM.townName(t))), c.remote_ok ? el("span", { class: "pill", style: "border-color:var(--brand);color:var(--brand)" }, "Remote anywhere in the Poconos") : null)),
          el("div", { class: "sec" }, el("h3", {}, "Properties I take on"), c.properties_i_take_on ? el("p", {}, c.properties_i_take_on) : null, el("div", { class: "pills", style: "margin-top:10px" }, (c.property_tiers || []).map((t) => el("span", { class: "pill" }, T.propertyTiers[t])))),
          c.how_i_work ? el("div", { class: "sec" }, el("h3", {}, "How I work"), el("p", {}, c.how_i_work)) : null,
          el("div", { class: "sec" }, el("h3", {}, "Services"), el("div", { class: "pills" }, (c.services || []).map((s) => el("span", { class: "pill" }, s)))),
          (c.portfolio || []).filter((p) => !/^Listing \d+$/.test(p.title || "")).length ? el("div", { class: "sec" }, el("h3", {}, "Properties they run"), el("div", { class: "portfolio" }, c.portfolio.filter((p) => !/^Listing \d+$/.test(p.title || "")).map((p) => el("div", { class: "pi" }, el("b", {}, p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener", style: "text-decoration:underline" }, p.title) : p.title), `${p.bedrooms ? p.bedrooms + " bedrooms · " : ""}${T.propertyTiers[p.tier] || ""}${(p.platform || platformOf(p.url)) ? " · on " + PLATFORM[p.platform || platformOf(p.url)] : ""}`, (p.checked && p.checked.rating != null) ? el("div", { style: "margin-top:4px;font-weight:600" }, `★ ${(+p.checked.rating).toFixed(2)} from ${p.checked.review_count == 1 ? "1 review" : (p.checked.review_count || "?") + " reviews"}`, el("span", { class: "fine", style: "font-weight:400" }, ` · checked ${new Date(p.checked.at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`)) : p.rating ? el("div", { style: "margin-top:4px;font-weight:600" }, `★ ${(+p.rating).toFixed(2)} from ${p.review_count == 1 ? "1 review" : (p.review_count || "?") + " reviews"}`, el("span", { class: "fine", style: "font-weight:400" }, c.verified ? " · checked" : " · reported")) : null)))) : null,
          caseStudyView(c.case_study),
          el("div", { class: "sec" }, el("h3", {}, +c.review_count > 0 || reviews.length ? `Owner reviews (${c.review_count || reviews.length})` : "Owner reviews"), reviews.length ? reviews.map((r) => el("div", { class: "review" }, el("span", { class: "who" }, r.owner_name), el("span", { class: "when" }, "★".repeat(r.rating) + (r.created_at ? " · " + new Date(r.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "")), el("p", {}, r.body), el("div", { class: "fine", style: "text-align:left;margin-top:4px" }, r.verified_thread === false ? "Reviewed by a past client" : "Reviewed after working together on Pairhost", r.months_together ? ` · worked together ${r.months_together} month${r.months_together === 1 ? "" : "s"}` : ""))) : el("p", { class: "fine", style: "text-align:left" }, "No owner reviews yet. They appear after an owner and co-host have worked together on Pairhost."), reviewSlot)),
        el("div", {}, el("div", { class: "stickycard" },
          el("div", { class: "price" }, feeText(c).replace("/mo", "").replace(" of revenue", ""), el("small", {}, c.fee_model === "flat" ? " per month" : " of booking revenue")),
          c.onboarding_fee != null || c.min_term_months ? el("div", { class: "fine", style: "margin:-6px 0 10px" }, `${c.onboarding_fee ? money(c.onboarding_fee) + " onboarding" : "No onboarding fee"}${c.min_term_months ? ` · ${c.min_term_months}-mo minimum` : ""}`) : null,
          (c.years_experience > 0 || c.properties_managed > 0 || c.response_time_hours) ? el("div", { class: "stats" }, el("div", {}, el("b", {}, c.years_experience > 0 ? c.years_experience : "n/a"), el("span", {}, "years")), el("div", {}, el("b", {}, c.properties_managed > 0 ? c.properties_managed : "n/a"), el("span", {}, "properties")), el("div", {}, el("b", {}, c.response_time_hours ? `${c.response_time_hours}h` : "—"), el("span", {}, "reply"))) : el("div", { style: "height:10px" }),
          mine ? el("a", { class: "btn lg", href: "/me" }, "Edit my profile")
            : el("button", { class: "btn primary lg", onclick: () => messageCohost(c) }, c.accepting_clients ? "Message " + (c.display_name || "").split(" ")[0] : "Join waitlist"),
          el("div", { class: "fine" + (c.accepting_clients ? "" : " warn") }, c.accepting_clients ? "Free for owners. Contact details stay private until you both agree." : "Not accepting new clients right now."),
          mine ? null : el("button", { class: "btn", style: "margin-top:10px;width:100%;justify-content:center", onclick: () => openReview(c) }, "Review this co-host")))));
  }

  // ---------- Property feed (live listings + projects) ----------
  // Markets Pairhost covers. Poconos is the first; add a region here with its town slugs to open the next one.
  const MARKETS = [{ slug: "poconos", name: "Poconos, PA", towns: null }];
  const inMarket = (town, m) => { const k = MARKETS.find((x) => x.slug === m); return !k || !town || (k.towns ? k.towns.includes(town) : !!HM.townBySlug(town)); };
  let PF = { tab: "all", market: "", town: "", county: "", tier: "", minBeds: 0, showOff: true, sort: "newest", platform: "", sold: 0 };
  function propCard(p) {
    const on = p.status === "on"; const project = p.stage && p.stage !== "live";
    const photo = (p.photos || [])[0]; const priv = isPrivateView(p);
    return el("a", { class: "card", href: `/property/${p.id}`, style: on ? "" : "opacity:.72" },
      el("div", { class: "ph" + (!priv && !photo ? " fb" : ""), style: priv ? "background:linear-gradient(135deg,#3b2430,#1A1016)" : photoBg(photo, p.hue, p.id) },
        photo && !priv ? null : el("div", { class: "ini", style: priv ? "font-size:40px" : "" }, priv ? "🔒" : project ? STAGE[p.stage] : p.bedrooms + " BR"),
        priv ? privateTag() : el("span", { class: "tag", style: on ? "background:var(--brand);color:#fff" : "" }, on ? (project ? "● Seeking a co-host" : "● On · seeking co-host") : "○ Off"),
        on && isFeatured(p) ? featuredTag() : null,
        on && p.turned_on_at && (Date.now() - new Date(p.turned_on_at)) < 864e5 ? el("span", { class: "tag", style: "background:var(--accent);color:#fff" }, "New today") : null,
        !project && soldRecent(p) ? el("span", { class: "tag", style: "background:#1A1016;color:#fff" }, soldLabel(p)) : null, demoTag(p)),
      el("div", { class: "body" },
        el("div", { class: "row1" }, el("div", { class: "name" }, p.title), p.rating ? el("div", { class: "rating" }, `★ ${(+p.rating).toFixed(2)}`) : project ? el("div", { class: "rating", style: "color:var(--brand)" }, p.target_launch || "") : null),
        el("div", { class: "meta" }, `${placeText(p)} · ${p.property_type || ""}${p.bedrooms ? " · " + p.bedrooms + " BR" : ""} · ${T.propertyTiers[p.tier] || ""}${!project && p.platform ? " · " + PLATFORM[p.platform] : ""}`),
        el("div", { class: "meta2" }, project ? `${STAGE[p.stage]} · launch ${p.target_launch || "TBD"}` : (p.revenue_ltm == null && p.occupancy == null && p.adr == null ? "No performance numbers yet" : [p.revenue_ltm != null && `${priv ? "about " : ""}${money(p.revenue_ltm)}/yr`, p.occupancy != null && `${pct(p.occupancy)} occ.`, p.adr != null && `${money(p.adr)} ADR`].filter(Boolean).join(" · ")) + (p.switching ? " · switching co-hosts" : "")),
        el("div", { class: "fee" }, on && p.brief && (p.brief.needs || []).length ? el("b", {}, `Needs: ${(p.brief.needs || []).slice(0, 2).join(", ")}${(p.brief.needs || []).length > 2 ? " +" + (p.brief.needs.length - 2) : ""}`) : el("span", { style: "color:#6a6a6a" }, on ? "Open to co-host pitches" : p.claimed_by ? "Claimed · not seeking" : !project && soldRecent(p) ? "Recently sold · new owner can claim" : "Unclaimed · owner can claim"))));
  }
  function viewProperties(tab) {
    PF.tab = tab || PF.tab; setMeta("Property feed · Owners looking for a co-host · Pairhost", "Short-term rental owners looking for a co-host, listed or not yet live, by market. Co-hosts pitch with their profile. Poconos is our first market.");
    const main = el("div", { class: "wrap board" });
    const projects = S.listings.filter((p) => p.stage && p.stage !== "live");
    const onCount = S.listings.filter((p) => p.status === "on").length;
    const newToday = S.listings.filter((p) => p.status === "on" && p.turned_on_at && (Date.now() - new Date(p.turned_on_at)) < 864e5).length;
    main.append(el("div", { class: "board-hd" },
      el("div", {}, el("span", { class: "eyebrow eyebrow-caps" }, PF.tab === "projects" ? "Projects" : "Owners looking for a co-host"), el("h1", {}, PF.tab === "projects" ? "Projects" : "Property feed"),
        el("p", {}, PF.tab === "projects" ? `Homes being converted, built or refreshed. ${(n => n === 0 ? "None are" : n === 1 ? "One is" : n + " are")(projects.filter((p) => p.status === "on").length)} looking for a co-host now, so you can pitch early.` : `Every rental we track in the markets Pairhost covers, listed or not. ${onCount === 1 ? "1 owner is" : onCount + " owners are"} seeking a co-host right now, ${newToday} since yesterday. Check back daily.`)),
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, el("button", { class: "btn", onclick: () => saveSearch("listings") }, "🔔 Save this search"), el("a", { class: "btn primary", href: "/join/owner" }, "Get quotes"))));
    main.append(el("div", { class: "tabs" }, [["all", "All"], ["live", "Live listings"], ["projects", `Projects (${projects.length})`]].map(([k, l]) => el("button", { class: "tab" + (PF.tab === k ? " on" : ""), onclick: () => { PF.tab = k; go(k === "projects" ? "/projects" : "/properties"); } }, l))));
    const ts = townSelect("town", PF.town, { any: "All towns" }); ts.className = "fbtn"; ts.onchange = (e) => { PF.town = e.target.value; rerender(); };
    const mktSel = el("select", { class: "fbtn", "aria-label": "Market", onchange: (e) => { PF.market = e.target.value; PF.town = ""; PF.county = ""; rerender(); } }, el("option", { value: "" }, "All markets"), MARKETS.map((m) => el("option", { value: m.slug, selected: PF.market === m.slug }, m.name)));
    const fewProj = PF.tab === "projects" && projects.length < 6;
    if (!fewProj) main.append(el("div", { class: "filters pf-filters", style: "position:static;border:0;padding:0 0 16px" }, el("div", { class: "wrap", style: "padding:0" }, MARKETS.length > 1 ? mktSel : null, ts,
      el("select", { class: "fbtn", onchange: (e) => { PF.county = e.target.value; rerender(); } }, el("option", { value: "" }, "All counties"), HM.COUNTIES.map((c) => el("option", { value: c, selected: PF.county === c }, c + " County"))),
      el("select", { class: "fbtn", onchange: (e) => { PF.tier = e.target.value; rerender(); } }, el("option", { value: "" }, "Any tier"), Object.entries(T.propertyTiers).map(([k, v]) => el("option", { value: k, selected: PF.tier === k }, v))),
      el("select", { class: "fbtn", onchange: (e) => { PF.platform = e.target.value; rerender(); } }, el("option", { value: "" }, "All platforms"), ["airbnb", "vrbo"].map((k) => el("option", { value: k, selected: PF.platform === k }, PLATFORM[k]))),
      realSales() ? el("select", { class: "fbtn", onchange: (e) => { PF.sold = +e.target.value; rerender(); } }, [[0, "Any sale date"], [30, "Sold in 30 days"], [90, "Sold in 90 days"], [180, "Sold in 180 days"]].map(([n, l]) => el("option", { value: n, selected: PF.sold === n }, l))) : null,
      el("select", { class: "fbtn", onchange: (e) => { PF.minBeds = +e.target.value; rerender(); } }, [0, 2, 3, 4, 5, 6].map((n) => el("option", { value: n, selected: PF.minBeds === n }, n ? `${n}+ bedrooms` : "Any bedrooms"))),
      el("select", { class: "fbtn", onchange: (e) => { PF.sort = e.target.value; rerender(); } }, el("option", { value: "newest", selected: PF.sort === "newest" }, "Newest first"), el("option", { value: "revenue", selected: PF.sort === "revenue" }, "Highest revenue"), el("option", { value: "occupancy", selected: PF.sort === "occupancy" }, "Lowest occupancy (turnarounds)"), realSales() ? el("option", { value: "sold", selected: PF.sort === "sold" }, "Recently sold first") : null),
      PF.tab !== "projects" ? el("button", { class: "fbtn" + (PF.showOff ? "" : " on"), onclick: () => { PF.showOff = !PF.showOff; rerender(); } }, PF.showOff ? "Hide Off listings" : "Showing On only") : null)));
    let list = S.listings.filter((p) => (PF.tab === "all" || (PF.tab === "projects" ? p.stage !== "live" : p.stage === "live")) && (!PF.market || inMarket(p.town_slug, PF.market)) && (!PF.town || p.town_slug === PF.town) && (!PF.county || (HM.townBySlug(p.town_slug) || {}).county === PF.county) && (!PF.tier || p.tier === PF.tier) && (p.bedrooms || 0) >= PF.minBeds && (PF.showOff || p.status === "on") && (!PF.platform || p.platform === PF.platform) && (!PF.sold || !realSales() || (soldDays(p) != null && soldDays(p) <= PF.sold)));
    list.sort((a, b) => { if (PF.sort === "sold" && realSales()) return new Date(b.last_sold_at || 0) - new Date(a.last_sold_at || 0); if (a.status !== b.status) return a.status === "on" ? -1 : 1; const fz = featuredFirst(a, b); if (fz && a.status === "on") return fz; if (PF.sort === "revenue") return (b.revenue_ltm || 0) - (a.revenue_ltm || 0); if (PF.sort === "occupancy") return (a.occupancy ?? 9) - (b.occupancy ?? 9); return new Date(b.turned_on_at || 0) - new Date(a.turned_on_at || 0); });
    if (!fewProj) main.append(el("div", { class: "results-hd" }, el("h2", {}, PF.tab === "projects" ? "Projects" : "Listings"), el("span", { class: "count" }, `${list.length}`)));
    main.append(list.length ? el("div", { class: "grid" }, list.map(propCard)) : PF.tab === "projects"
      ? emptyCard("No projects here yet", "Just bought, building or refreshing? Line up a co-host before you furnish or redo the place.", ["Check my listing, free", "/check"], ["Buyer and builder guide", "/buyers"])
      : emptyCard(PF.market || PF.town || PF.county ? "No properties in this market yet" : "No properties yet", "Owners who want a co-host show up here. Check your home free and see what a co-host would cost.", ["Check my listing, free", "/check"], ["Join as a co-host", "/join/cohost"]));
    if (fewProj && list.length) main.append(el("div", { class: "card pf-proj-cta" }, el("div", {}, el("h2", {}, "Just bought, building or refreshing?"), el("p", {}, "Line up permits by township and a co-host before you furnish or redo the place.")), el("div", { class: "pf-proj-btns" }, el("a", { class: "btn primary", href: "/buyers" }, "Buyer and builder guide"), el("a", { class: "btn", href: "/check" }, "Check my listing, free"))));
    return main;
  }
  function viewProperty(id) {
    const p = S.listings.find((x) => x.id === id);
    if (!p) return notFound("listing", S.loaded);
    const on = p.status === "on"; const project = p.stage && p.stage !== "live"; const mine = S.user && p.claimed_by === S.user.id; const priv = isPrivateView(p);
    const fact = (ic, b, s) => el("div", { class: "fact" }, el("div", { class: "ic" }, ic), el("div", {}, el("b", {}, b), el("span", {}, s)));
    const town = HM.townBySlug(p.town_slug); const mkt = town && HM.MARKET_STATS.find((m) => m.market === town.market);
    const matches = applyFilters(S.cohosts.filter((c) => c.status === "live" && !isSeeded(c)), { ...emptyFilters(), towns: [p.town_slug], propertyTiers: p.tier ? [p.tier] : [], acceptingOnly: true }).sort((a, b) => isPro(b) - isPro(a)).slice(0, 3);
    setMeta(`${priv ? "Private search" : p.title} · ${placeText(p)} · Pairhost`, priv ? `An owner in ${placeText(p)} is looking for a new co-host privately: ${p.bedrooms || "?"} bedrooms, ${T.propertyTiers[p.tier] || ""}. Co-hosts pitch with their profile.` : `${p.title}: ${[p.property_type, p.bedrooms && `${p.bedrooms} BR`, T.propertyTiers[p.tier]].filter(Boolean).join(", ")} in ${placeText(p)}${on ? ", owner seeking a co-host" : ""}. ${project ? STAGE[p.stage] : ""}`);
    return el("div", { class: "wrap profile" },
      el("a", { class: "back", href: project ? "/projects" : "/properties" }, project ? "← Back to projects" : "← Back to property feed"),
      el("h1", {}, p.title, " ", demoTag(p)),
      el("div", { class: "sub" }, priv ? el("span", { class: "chip", style: "background:#1A1016;color:#fff;border-color:#1A1016" }, "🔒 Private search") : null, el("span", {}, p.town_slug ? `${HM.townName(p.town_slug)}, ${town ? town.county + " County" : "PA"}` : `${p.county || "Poconos"} County, PA`), el("span", {}, [p.property_type, p.bedrooms && `${p.bedrooms} BR`, p.bathrooms && `${p.bathrooms} BA`, p.sleeps && `sleeps ${p.sleeps}`].filter(Boolean).join(" · ")), p.rating ? el("span", {}, `★ ${(+p.rating).toFixed(2)} (${p.review_count})`) : null,
        el("span", { class: "chip", style: on ? "" : "background:#f3f4f6;color:#555;border-color:#e5e7eb" }, on ? "● Seeking a co-host" : "○ Off"), on && isFeatured(p) ? el("span", { class: "chip", style: "background:#fff7ed;color:#9a3412;border-color:#fed7aa" }, "★ Featured") : null, project ? el("span", { class: "chip", style: "background:#eef2ff;color:#3730a3;border-color:#c7d2fe" }, STAGE[p.stage] + (p.target_launch ? " · " + p.target_launch : "")) : null,
        !project && p.platform ? el("span", {}, "Listed on " + PLATFORM[p.platform]) : null,
        !project && soldLabel(p) ? el("span", { class: "chip", style: "background:#1A1016;color:#fff;border-color:#1A1016" }, soldLabel(p) + (soldBand(p) ? " · " + soldBand(p) : "")) : null),
      (project && !(p.photos || [])[0]) ? null : el("div", { class: "phero" }, el("div", { style: priv ? "background:linear-gradient(135deg,#3b2430,#1A1016)" : photoBg((p.photos || [])[0], p.hue) }, (p.photos || [])[0] && !priv ? null : el("div", {}, priv ? "🔒 Private search" : p.title)),
        project ? (p.target_launch ? el("div", { style: `background:${grad(((p.hue ?? 0) + 60) % 360)}` }, el("div", {}, p.target_launch, el("small", {}, "target launch"))) : null) : el("div", { style: `background:${grad(((p.hue ?? 0) + 60) % 360)}` }, el("div", {}, p.revenue_ltm != null ? money(p.revenue_ltm) : "Not reported", el("small", {}, "trailing 12-month revenue"))),
        project ? el("div", { style: `background:${grad(((p.hue ?? 0) + 120) % 360)}` }, el("div", {}, ...(mkt ? [money(mkt.revenue), el("small", {}, `market avg revenue, ${mkt.name}`)] : ["New", el("small", {}, "not listed yet")]))) : el("div", { style: `background:${grad(((p.hue ?? 0) + 120) % 360)}` }, el("div", {}, p.occupancy != null ? pct(p.occupancy) : "Not reported", el("small", {}, "occupancy")))),
      el("div", { class: "pgrid" },
        el("div", {},
          project ? el("div", { class: "sec" }, el("h3", {}, "The project"), el("div", { class: "facts" }, fact("🏗", STAGE[p.stage], "Stage"), fact("📅", p.target_launch || "Not set yet", "Target launch"), p.address_area ? fact("📍", p.address_area, "Area") : null, p.budget_note ? fact("💵", p.budget_note, "Budget") : null))
            : el("div", { class: "sec" }, el("h3", {}, "Performance"), el("p", { style: "font-size:13px;color:#6a6a6a;margin-bottom:12px" }, (priv ? "Rounded to protect the owner's identity. " : "") + (p.data_source === "airdna" ? "Source: third-party market data, trailing 12 months." : p.data_source === "manual" && !p.is_demo ? "Self-reported by the owner." : "Illustrative figures on an example listing.")), el("div", { class: "facts" }, fact("💵", money(p.revenue_ltm), "Trailing 12-month revenue"), fact("📈", pct(p.occupancy), "Occupancy"), fact("🏷", money(p.adr), "Average daily rate"), fact("⭐", p.rating ? `${(+p.rating).toFixed(2)} · ${pl(p.review_count, "review", "reviews")}` : "—", "Guest rating"), fact("🧭", T.propertyTiers[p.tier] || "—", "Tier"), fact("🧑‍💼", { self: "Self-managed", agency: "Agency", "co-host": "Co-host", unknown: "Unknown" }[p.current_management] || "Unknown", "Current management"))),
          mkt ? el("div", { class: "sec" }, el("h3", {}, `${mkt.name} market, AirDNA`), el("div", { class: "facts" }, fact("🏘", mkt.active.toLocaleString(), "Active listings"), fact("💵", money(mkt.revenue), "Avg annual revenue"), fact("📈", pct(mkt.occ), "Occupancy"), fact("🏷", money(mkt.adr), "ADR"), fact("🎯", mkt.score, "Market Score")), el("p", { class: "fine", style: "text-align:left;margin-top:8px" }, `AirDNA public data as of ${HM.MARKET_AS_OF}.`)) : null,
          priv ? el("div", { class: "sec" }, el("h3", {}, "Why this listing is private"), el("p", {}, "The owner works with a co-host or manager today and is looking quietly. The exact property, photos, reviews and the owner's name stay hidden until they choose to share them with you inside a conversation. Pitch exactly as you would any listing; the owner sees your full profile.")) : null,
          (p.amenities || []).length ? el("div", { class: "sec" }, el("h3", {}, project ? "Planned features" : "Amenities"), el("div", { class: "pills" }, p.amenities.map((a) => el("span", { class: "pill" }, a)))) : null,
          on && p.brief ? el("div", { class: "sec" }, el("h3", {}, "What the owner needs"), el("p", {}, p.brief.notes), el("div", { class: "pills", style: "margin-top:10px" }, (p.brief.needs || []).map((n) => el("span", { class: "pill" }, n))), el("p", { style: "margin-top:10px;font-size:14px;color:#6a6a6a" }, `Start: ${p.brief.start_date || "flexible"} · Fee preference: ${p.brief.fee_preference === "any" || !p.brief.fee_preference ? "open" : T.feeModel[p.brief.fee_preference]} · Posted ${ago(p.turned_on_at)}`))
            : el("div", { class: "sec" }, el("h3", {}, "Not seeking a co-host"), el("p", {}, p.claimed_by ? "The owner has this listing but has not turned it On. Save a search for this town to be notified." : "This listing is unclaimed. If you are the owner, claim it to control what is shown and turn it On when you want a new co-host.")),
          matches.length ? el("div", { class: "sec" }, el("h3", {}, "Co-hosts who fit this property"), el("div", { class: "grid", style: "padding:8px 0 0" }, matches.map((m) => cohostCard(m, { town: p.town_slug })))) : null),
        el("div", {}, el("div", { class: "stickycard" },
          el("div", { class: "price" }, mine ? "Your property" : on ? "Owner is listening" : p.claimed_by ? "Claimed" : "Unclaimed listing"),
          el("div", { class: "stats" }, el("div", {}, el("b", {}, p.bedrooms ?? "—"), el("span", {}, "beds")), el("div", {}, el("b", {}, project ? (p.target_launch ? p.target_launch.split(" ").pop() : "Not set") : p.adr != null ? money(p.adr) : "n/a"), el("span", {}, project ? "launch" : "ADR")), el("div", {}, el("b", {}, project ? T.propertyTiers[p.tier] || "n/a" : p.occupancy != null ? pct(p.occupancy) : "n/a"), el("span", {}, project ? "tier" : "occ."))),
          mine ? [el("a", { class: "btn primary lg", href: "/me" }, "Manage in my dashboard"), el("a", { class: "btn lg", style: "margin-top:8px;width:100%", href: `/compare/${p.id}` }, "Compare quotes")]
            : on ? [el("button", { class: "btn primary lg", onclick: () => pitchListing(p) }, project ? "Pitch for this project" : "Pitch the owner"), el("button", { class: "btn lg", style: "margin-top:8px;width:100%", onclick: () => pitchListing(p, { guided: true }) }, "Build my pitch step by step")]
            : el("button", { class: "btn primary lg", onclick: () => claimListing(p) }, "This is my property"),
          el("div", { class: "fine" }, mine ? "" : on ? "Co-hosts only. Your profile is attached to the pitch automatically." : "Prove ownership to claim, hide, or turn this listing On.")))));
  }

  // ---------- Fee calculator (/calculator) ----------
  // Town and bedrooms in; the local fee range out, computed from live co-host fee_low/fee_high for co-hosts serving
  // that town (split by fee model), plus a dollar range only when market revenue figures exist. Then three matching co-hosts.
  const BED_FACTOR = { 0: 0.6, 1: 0.6, 2: 0.8, 3: 1, 4: 1.2, 5: 1.4 };
  const bedFactor = (b) => b >= 6 ? 1.6 : (BED_FACTOR[b] ?? 1);
  function calcFees(slug, beds) {
    const town = HM.townBySlug(slug); const mkt = town && HM.MARKET_STATS.find((m) => m.market === town.market);
    const live = S.cohosts.filter((c) => c.status === "live" && !isSeeded(c));
    let pool = live.filter((c) => (c.towns || []).includes(slug) || c.remote_ok); let scope = "town";
    if (!pool.length && town) { pool = live.filter((c) => (c.towns || []).some((t) => (HM.townBySlug(t) || {}).county === town.county)); scope = "county"; }
    if (!pool.length) { pool = live; scope = "poconos"; }
    const range = (list) => list.length ? { low: Math.min(...list.map((c) => +c.fee_low || 0)), high: Math.max(...list.map((c) => +c.fee_high || 0)), n: list.length } : null;
    const pctHosts = pool.filter((c) => c.fee_model !== "flat" && c.fee_low != null); const flatHosts = pool.filter((c) => c.fee_model === "flat" && c.fee_low != null);
    const pctRange = range(pctHosts), flatRange = range(flatHosts);
    const revenue = mkt ? Math.round(mkt.revenue * bedFactor(beds) / 500) * 500 : null;
    const dollars = pctRange && revenue ? { low: Math.round(revenue * pctRange.low / 100), high: Math.round(revenue * pctRange.high / 100) } : null;
    const matches = pool.filter((c) => c.accepting_clients !== false).sort((a, b) => (isPro(b) - isPro(a)) || ((b.towns || []).includes(slug) - (a.towns || []).includes(slug)) || (b.verified - a.verified) || ((b.rating || 0) - (a.rating || 0))).slice(0, 3);
    return { town, mkt, pool, scope, pctRange, flatRange, revenue, dollars, matches };
  }
  // ---------- Free listing check (/check) and the one-screen quote form (/join/owner) ----------
  // Figures come only from what Pairhost holds: live co-host fees (calcFees) and owner-reported revenue on Pairhost listings.
  // No AirDNA, no invented numbers. A town with fewer than 3 owner reports shows the fee range only.
  const CHECK_MIN = 3;
  function checkRevenue(slug, beds) {
    const inTown = S.listings.filter((x) => x.town_slug === slug && +x.revenue_ltm > 0);
    const near = inTown.filter((x) => x.bedrooms != null && Math.abs(+x.bedrooms - beds) <= 1);
    const pool = near.length >= CHECK_MIN ? near : inTown; if (pool.length < CHECK_MIN) return null;
    const v = pool.map((x) => +x.revenue_ltm).sort((a, b) => a - b); const r = (n) => Math.round(n / 1000) * 1000;
    return { low: r(v[0]), high: r(v[v.length - 1]), n: pool.length, matched: pool === near };
  }
  const contactKind = (s) => /^\S+@\S+\.\S+$/.test(s) ? "email" : (s.replace(/\D/g, "").length >= 10 ? "phone" : null);
  async function sendQuoteRequest(o, from) {
    const kind = contactKind(o.contact); if (!kind) throw new Error("Enter a mobile phone number or an email address.");
    if (!sb) throw new Error("Quotes are offline in this preview.");
    const token = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
    const meta = { ...mkMeta({}), phone: kind === "phone" ? o.contact.trim() : null, status_token: token, kind: "quote_request", from, bedrooms: o.beds, link: o.link || null, card: o.card || null };
    const { error } = await sb.from("waitlist").insert({ email: kind === "email" ? o.contact.trim() : "", side: `Owner quote request, ${o.beds} BR${kind === "phone" ? ", " + o.contact.trim() : ""}`, town_slug: o.town, source: from, meta });
    if (error) throw new Error(error.message);
    return token;
  }
  const quoteDone = (token) => el("div", { class: "success" }, el("div", { class: "ok" }, "✓"), el("h2", {}, "Two local quotes are on the way"), el("p", { class: "lead" }, "Pairhost will send two quotes from vetted co-hosts in your town, usually within 48 hours. If a co-host has a question about your home, you can answer it from your private status link"+(S.user?" or your inbox. It is saved to your account.":". No account needed yet.")),
    token ? el("div", { class: "note" }, el("b", {}, "Follow your request: "), el("a", { href: `/request/${token}` }, "see who has been offered it and who replied"), ". Save this private link; anyone with it can see the status (never your contact details).") : null);
  // Owner answers a co-host's question. submit(text) throws on failure; the caller re-renders on success.
  function answerBox(question, submit) {
    const ta = el("textarea", { rows: 3, maxlength: 600, placeholder: "Your answer", "aria-label": "Your answer", style: "width:100%;font:inherit;padding:10px;border:1px solid var(--line);border-radius:10px" }); const btn = el("button", { class: "btn primary", type: "submit" }, "Send answer");
    return el("form", { class: "card", style: "padding:12px;margin:8px 0", onsubmit: async (e) => { e.preventDefault(); if (ta.value.trim().length < 2) return toast("Write an answer first", "err"); btn.disabled = true; try { await submit(ta.value.trim()); toast("Answer sent"); } catch (err) { btn.disabled = false; toast(err.message || "Could not send", "err"); } } },
      el("p", { style: "margin:0 0 8px" }, el("b", {}, "Question: "), question), ta, el("div", { style: "margin-top:8px" }, btn));
  }
  // Z5: one question, 14 days after a co-host accepts: did you hire them, 1 to 5, a sentence. The private status link proves the request is theirs.
  function reviewAfterMatch(token, d, host) {
    let hired = null, stars = 0;
    const ta = el("textarea", { name: "body", maxlength: 600, minlength: 10, placeholder: "One sentence on what it was like.", "aria-label": "Your sentence" });
    const more = el("div", { hidden: true });
    const btn = el("button", { class: "btn primary", type: "submit" }, "Send");
    const hb = [["Yes, I hired them", true], ["No, I did not", false]].map(([t, v]) => el("button", { type: "button", class: "btn", "aria-pressed": "false", onclick: (e) => { hired = v; hb.forEach((x) => x.setAttribute("aria-pressed", String(x === e.currentTarget))); more.hidden = !v; } }, t));
    const sb5 = [1, 2, 3, 4, 5].map((n) => el("button", { type: "button", class: "btn", "aria-label": `${n} star${n > 1 ? "s" : ""}`, "aria-pressed": "false", onclick: () => { stars = n; sb5.forEach((x, i) => { x.setAttribute("aria-pressed", String(i < n)); x.textContent = i < n ? "★" : "☆"; }); } }, "☆"));
    more.append(el("div", { style: "display:flex;gap:6px;margin:8px 0" }, ...sb5), ta);
    const f = el("form", { class: "card", style: "padding:14px;margin:12px 0", onsubmit: async (e) => {
      e.preventDefault(); if (hired === null) return toast("Choose yes or no first", "err");
      if (hired && !stars) return toast("Choose 1 to 5 stars", "err");
      if (hired && ta.value.trim().length < 10) return toast("Write a sentence first", "err");
      btn.disabled = true;
      const { error } = await sb.rpc("lead_submit_review", { p_token: token, p_offer_id: d.offer_id, p_hired: hired, p_rating: hired ? stars : null, p_body: hired ? ta.value : null });
      if (error) { btn.disabled = false; return toast(error.message, "err"); }
      track("review", { cohost: d.slug, hired, from: "status" }); f.replaceChildren(el("p", { style: "margin:0" }, hired ? `Thanks. Your review of ${d.business_name} is live on their profile.` : "Thanks. We noted that you did not hire them."));
    } },
      el("h3", { style: "margin:0 0 4px" }, `Did you hire ${d.business_name}?`), el("p", { class: "fine", style: "text-align:left;margin:0 0 8px" }, "It has been two weeks since they accepted. One question, and only you can answer it."),
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, ...hb), more, el("div", { style: "margin-top:10px" }, btn));
    return f;
  }
  async function viewRequest(token) {
    setMeta("Your request · Pairhost", "Follow your co-host quote request.", "/request"); const m = document.head.querySelector('meta[name="robots"]') || document.head.appendChild(Object.assign(document.createElement("meta"), { name: "robots" })); m.content = "noindex";
    const wrap = el("div", { class: "wrap board", style: "max-width:720px" }, el("div", { class: "board-hd" }, el("div", {}, el("p", { class: "eyebrow" }, "Your request"), el("h1", {}, "Where your quote request stands"))));
    const body = el("div", { class: "card", style: "padding:18px" }); wrap.append(body);
    const [{ data: s }, { data: due }] = sb ? await Promise.all([sb.rpc("lead_status", { p_token: token || "" }), sb.rpc("lead_review_due", { p_token: token || "" })]) : [{ data: null }, { data: [] }];
    if (!s) { body.replaceChildren(emptyCard("We could not find that request", "Check the link you saved, or start a new request.", ["Get co-host quotes", "/join/owner"], ["Check my listing instead", "/check"])); body.style.cssText = "padding:0;border:0;background:none"; return wrap; }
    const days = Math.max(0, Math.floor((Date.now() - new Date(s.created_at)) / 864e5)); const where = s.town_slug ? HM.townName(s.town_slug) : "your town"; const acc = s.accepted || []; const oq = s.open_questions || [];
    const row = (k, v) => el("div", { style: "display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid #e5e7eb" }, el("span", {}, k), el("b", {}, String(v)));
    body.replaceChildren(...[el("h2", {}, acc.length ? `${acc.length} co-host${acc.length > 1 ? "s" : ""} accepted your request` : s.offered ? `Offered to ${s.offered} co-host${s.offered > 1 ? "s" : ""} in ${where}` : `Finding co-hosts in ${where}`),
      el("p", { class: "fine", style: "margin:0 0 8px;text-align:left" }, `Sent ${days ? days + " day" + (days > 1 ? "s" : "") + " ago" : "today"}. Most co-hosts reply within a day.`),
      row("Offered to", s.offered), row("Passed or timed out", s.passed), row("Questions asked", s.questions), row("Answered", s.answered), row("Accepted", acc.length),
      acc.length ? el("p", { class: "note", style: "margin-top:12px" }, "Accepted by: ", acc.join(", "), ". They will contact you using the details you left.") : null,
      ...(due || []).map((d) => reviewAfterMatch(token, d, body)),
      oq.length ? el("div", { style: "margin-top:14px" }, el("h3", { style: "margin:0 0 4px" }, oq.length > 1 ? "Co-hosts have asked you questions" : "A co-host has asked you a question"), el("p", { class: "fine", style: "text-align:left;margin:0 0 8px" }, "Answer here. Phone numbers and emails are held back from the co-host until you both agree to talk."), ...oq.map((q) => answerBox(q.question, async (txt) => { const { error } = await sb.rpc("lead_status_answer", { p_token: token, p_offer_id: q.id, p_text: txt }); if (error) throw error; viewRequest(token).then((w) => wrap.replaceWith(w)); })))
        : (acc.length ? null : el("p", { class: "fine", style: "text-align:left;margin-top:12px" }, "Nothing to do. We pass the request to the next co-host if one does not reply in 24 hours.")),
      el("p", { style: "margin-top:12px" }, S.user ? el("a", { class: "btn", href: "/inbox" }, "Open your inbox") : el("a", { class: "btn", href: "/join/owner?mode=private" }, "Make an account to follow this in an inbox"))].filter(Boolean));
    return wrap;
  }
  // Lead card: optional answers a co-host sees on the masked lead (no address, no name, no listing link).
  function leadCardFields() {
    const sel = (name, label, opts) => field(label, el("select", { name }, el("option", { value: "" }, "Not sure"), ...opts.map((o) => el("option", { value: o }, o))));
    const num = (name, label, ph, max) => field(label, el("input", { type: "number", name, min: 0, max, inputmode: "numeric", placeholder: ph }));
    const feats = ["Hot tub", "Pool", "Game room", "Pet friendly", "Lake or ski access", "Fireplace"];
    const fw = el("div", { class: "chips-pick" }, ...feats.map((f) => el("label", { class: "chip-opt" }, el("input", { type: "checkbox", name: "feat", value: f }), el("span", {}, f))));
    const box = el("details", { class: "opt lead-card" }, el("summary", {}, "Help co-hosts quote faster (optional)"),
      el("p", { class: "fine", style: "text-align:left;margin:0 0 8px" }, "Co-hosts see these answers, never your address or name."),
      el("div", { class: "two" }, num("baths", "Bathrooms", "2", 20), num("sleeps", "Sleeps", "8", 40)),
      el("div", { class: "two" }, sel("type", "Home type", ["House or cabin", "Condo or townhouse", "Other"]), sel("status", "Listing status", ["Already on Airbnb or VRBO", "New, not listed yet"])),
      el("div", { class: "two" }, sel("rating", "Guest rating", ["4.8 or higher", "4.5 to 4.79", "Under 4.5", "No reviews yet"]), sel("job", "Help wanted", ["Full management", "Guest messaging only", "Cleaning and turnovers", "Pricing and listing only"])),
      el("div", { class: "two" }, sel("start", "Start", ["As soon as possible", "Within 3 months", "Just exploring"]), sel("platforms", "Listed on", ["Airbnb only", "Airbnb and VRBO", "Other or several"])),
      el("div", { class: "feat-group" }, el("div", { class: "hint", style: "margin-bottom:6px" }, "Features"), fw), field("Why look for a co-host?", el("input", { name: "why", maxlength: 160, placeholder: "e.g. I live out of state" })));
    const read = () => { const o = {}; box.querySelectorAll("select,input[type=number],input[name=why]").forEach((i) => { if (i.value.trim()) o[i.name] = i.value.trim().slice(0, 160); }); const f = [...box.querySelectorAll("input[name=feat]:checked")].map((i) => i.value); if (f.length) o.features = f; return Object.keys(o).length ? o : null; };
    return { box, read };
  }
  const GRADE_TOWN_ALIAS = [["kidder", "lake-harmony"], ["big boulder", "lake-harmony"], ["split rock", "lake-harmony"], ["camelback", "tannersville"], ["penn forest", "jim-thorpe"]];
  // Town slug for a graded listing: the page's own town name first, then the title. Empty when it is not one of our Poconos towns.
  function gradeTown(f) { for (const hay of [f.town, f.title]) { const h = String(hay || "").toLowerCase(); if (!h) continue; const t = HM.TOWNS.find((x) => h.includes(x.name.toLowerCase())); if (t) return t.slug; const al = GRADE_TOWN_ALIAS.find(([k]) => h.includes(k)); if (al) return al[1]; } return ""; }
  async function callGrade(body) {
    const cfg = window.SH_CONFIG || {}, ac = new AbortController(), to = setTimeout(() => ac.abort(), 25000);
    try { const r = await fetch(`${cfg.supabaseUrl}/functions/v1/grade-listing`, { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json", apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` }, body: JSON.stringify(body) }); const d = await r.json().catch(() => ({})); return { http: r.status, ...d }; }
    catch (e) { return { status: "error", error: "We could not reach the grader. Check your connection, or use your town and bedrooms below." }; }
    finally { clearTimeout(to); }
  }
  function viewCheck() {
    setMeta("Grade your Airbnb or Vrbo listing, free · Pairhost", "Paste your public Airbnb or Vrbo link and get a report card in seconds: title, photos, reviews, amenities and booking terms, with the top fixes and what a Poconos co-host would cost. Free, no account.", "/check");
    funnel("check_view");
    const qs = new URLSearchParams(location.search);
    const ts = townSelect("town", qs.get("town") || CALC.town || "", { any: "Choose a town", required: true });
    const beds = el("input", { type: "number", name: "beds", min: 0, max: 20, required: true, inputmode: "numeric", value: qs.get("beds") || "", placeholder: "3" });
    const link = el("input", { type: "url", name: "link", placeholder: "https://www.airbnb.com/rooms/… (optional)" });
    const out = el("div", { "aria-live": "polite" });
    const form = el("form", { class: "form", novalidate: true, onsubmit: (e) => { e.preventDefault(); if (!ts.value) return toast("Choose a town", "err"); if (beds.value === "") return toast("Enter the bedrooms", "err"); run(); } },
      el("div", { class: "two" }, field("Town", ts), field("Bedrooms", beds)), el("details", { class: "opt" }, el("summary", {}, "Add your Airbnb link (optional)"), field("Listing link", link, "We only keep it to help co-hosts quote you.")), el("button", { class: "btn lg alt", type: "submit" }, "Show my estimate"), el("p", { class: "fine", style: "text-align:center;margin:0" }, "Takes a minute. Free, no account, no address."));
    const costView = (slug, n, linkVal) => {
      const t = HM.townBySlug(slug);
      const f = calcFees(slug, n), rev = checkRevenue(slug, n), name = t ? t.name : slug;
      const fine = (s) => el("p", { class: "fine", style: "text-align:left;margin:6px 0 0" }, s);
      let noRev = ""; const tiles = el("div", { class: "split", style: "grid-template-columns:repeat(auto-fit,minmax(240px,1fr));padding:0 0 8px" });
      if (rev) tiles.append(el("div", { class: "tile price-tile" }, el("h3", {}, "Yearly revenue (estimate)"), el("div", { class: "big" }, rg(money(rev.low), money(rev.high), " to ")), fine(`Lowest to highest of ${pl(rev.n, "owner-reported listing", "owner-reported listings")} on Pairhost in ${name}${rev.matched ? ` with about ${n} bedrooms` : ", all sizes (too few at your size)"}, last 12 months, self-reported and not verified.`)));
      else noRev = `We have no owner-reported revenue for ${name} yet, so we will not guess a yearly figure. Co-hosts estimate it when they quote.`;
      const scope = f.scope === "town" ? `${pl(f.pool.length, "live co-host", "live co-hosts")} serving ${name}` : f.scope === "county" ? `${t.county} County co-hosts (none list ${name} yet)` : "Poconos-wide co-hosts (none list this town yet)";
      const ex = f.pool.length && f.pool.every((c) => c.is_demo) ? " Until the first real co-hosts are approved, ranges come from example profiles." : "";
      if (f.pctRange) {
        const p = f.pctRange, pr = p.low === p.high ? `${p.low}%` : `${p.low}% to ${p.high}%`;
        tiles.append(el("div", { class: "tile price-tile" }, el("h3", {}, "Co-host cost (estimate)"), el("div", { class: "big" }, pr, el("small", {}, " of booking revenue")),
          rev ? el("p", {}, `About ${rg(money(rev.low * p.low / 100), money(rev.high * p.high / 100), " to ")} a year.`) : null, fine(`Fees published by ${scope}.${ex}`)));
        if (rev) tiles.append(el("div", { class: "tile price-tile" }, el("h3", {}, "You would keep (estimate)"), el("div", { class: "big" }, rg(money(rev.low * (1 - p.high / 100)), money(rev.high * (1 - p.low / 100)), " to ")), fine("Revenue range minus the co-host fee range, before cleaning, supplies, utilities and taxes.")));
      }
      if (f.flatRange) { const x = f.flatRange; tiles.append(el("div", { class: "tile price-tile" }, el("h3", {}, f.pctRange ? "Or a flat fee" : "Co-host cost (estimate)"), el("div", { class: "big" }, rg(money(x.low), money(x.high), " to "), el("small", {}, " a month")), el("p", {}, `${rg(money(x.low * 12), money(x.high * 12), " to ")} a year.`), fine(`Fees published by ${scope}.${f.pctRange ? "" : ex}`))); }
      if (!f.pctRange && !f.flatRange) tiles.append(el("div", { class: "tile price-tile" }, el("h3", {}, "Typical co-host cost"), el("div", { class: "big" }, "15% to 30%", el("small", {}, " of booking revenue")), el("p", {}, "Listing-only help is often about 10%. On every $10,000 your home earns, 15% to 30% is $1,500 to $3,000."), fine(`No co-host has published fees for ${name} on Pairhost yet. Range from public co-host pages and host forums, December 2026; it varies by service. Quotes below show real fees.`)));
      const c = el("input", { name: "contact", required: true, autocomplete: "tel", inputmode: "text", placeholder: "Mobile phone or email", "aria-label": "Mobile phone or email" });
      const lc = leadCardFields();
      const btn = el("button", { class: "btn primary lg", type: "submit" }, "Send me two local co-host quotes");
      const q = el("form", { class: "form", novalidate: true, onsubmit: async (e) => { e.preventDefault(); btn.disabled = true; try { const tk = await sendQuoteRequest({ town: slug, beds: n, link: linkVal, contact: c.value, card: lc.read() }, "check"); funnel("check_contact"); q.replaceWith(quoteDone(tk)); } catch (err) { toast(err.message || String(err), "err"); btn.disabled = false; } } },
        el("h3", {}, "Get two local quotes, free"), f.matches.length ? el("p", { class: "check-who" }, "Co-hosts who serve this area: ", ...f.matches.flatMap((m, i) => [i ? ", " : "", el("a", { href: `/cohost/${m.slug}` }, m.business_name)])) : null, c, lc.box, btn, el("p", { class: "fine", style: "text-align:left" }, "Free. No account yet. We use this only to send your quotes. ", el("a", { href: "/privacy", style: "text-decoration:underline" }, "Privacy")));
      const keep = f.pctRange && rev ? rg(money(rev.low * (1 - f.pctRange.high / 100)), money(rev.high * (1 - f.pctRange.low / 100)), " to ") : null;
      return el("div", {}, el("div", { class: "check-result" }, el("p", { class: "eyebrow" }, `${n} BR in ${name}`), keep ? el("h2", {}, "You would keep about ", el("span", {}, keep), " a year") : el("h2", {}, f.pctRange ? "Co-hosts near " + name + " charge about " : "Here is what co-hosting costs in ", f.pctRange ? el("span", {}, f.pctRange.low === f.pctRange.high ? f.pctRange.low + "%" : f.pctRange.low + "% to " + f.pctRange.high + "%") : name), el("p", { class: "hint", style: "margin:6px 0 0" }, "Figures come from Pairhost's own data. An estimate, not a guarantee."), noRev ? el("p", { class: "hint", style: "margin:4px 0 0" }, noRev) : null), tiles, q);
    };

    // ---- Listing grader: paste a public Airbnb or Vrbo link (edge function grade-listing). Town and bedrooms below are the fallback. ----
    const gl = el("input", { type: "url", name: "listing", placeholder: "https://www.airbnb.com/rooms/…", inputmode: "url", autocomplete: "off", "aria-label": "Airbnb or Vrbo listing link" });
    const gout = el("div", { "aria-live": "polite", class: "grade-out" });
    const gbtn = el("button", { class: "btn primary lg", type: "submit" }, "Grade my listing");
    const PLAT = { airbnb: "Airbnb", vrbo: "Vrbo" };
    const gradeCard = (p, f) => el("div", { class: "grade-card" + (p.score == null ? " unread" : "") },
      el("div", { class: "grade-card-hd" }, el("h3", {}, p.label), p.score == null ? el("span", { class: "grade-chip na" }, "Could not read") : el("span", { class: "grade-chip g-" + p.grade }, p.grade, el("small", {}, ` ${p.score}/100`))),
      p.facts.length ? el("ul", { class: "grade-facts" }, p.facts.map((x) => el("li", {}, x))) : null,
      p.unread.length ? el("p", { class: "fine grade-unread" }, "Could not read: " + p.unread.join(", ") + (p.score == null ? ". Not scored, not guessed." : ".")) : null,
      p.key === "reviews" && f.rating != null && f.rating < 4.8 ? el("p", { class: "grade-flag" }, "Flagged: rating under 4.8") : null,
      el("p", { class: "grade-fix" }, el("b", {}, "Fix: "), p.fix));
    // Booking terms only show once dates are chosen, so the public page rarely gives them. The owner can type them in
    // (nothing is sent or stored) and the part is scored here with the same rules as _shared/grade.ts scoreTerms.
    const termsScore = (mn, cf, nr) => {
      let s = 0, max = 0; const facts = [];
      if (mn != null) { max += 50; s += mn <= 2 ? 50 : mn === 3 ? 38 : mn === 4 ? 22 : 10; facts.push(`${mn}-night minimum`); }
      if (cf != null) { facts.push(`$${cf} cleaning fee`); if (nr > 0) { max += 50; const ratio = cf / (nr * 3); s += ratio <= 0.15 ? 50 : ratio <= 0.25 ? 36 : ratio <= 0.35 ? 20 : 8; facts.push(`about ${Math.round(ratio * 100)}% of a 3-night stay`); } }
      if (!max) return null;
      const score = Math.round((s / max) * 100);
      return { score, grade: score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F", facts, fix: mn != null && mn > 2 ? "Lower your minimum stay to 2 nights outside holidays and weekends; short gaps fill at the last minute." : "Keep your cleaning fee under 15% of a typical 3-night stay, or fold it into the nightly rate." };
    };
    const termsForm = (onScored) => {
      const mk = (ph, label) => el("input", { type: "number", min: 0, step: 1, inputmode: "decimal", placeholder: ph, "aria-label": label });
      const mn = mk("2", "Minimum nights"), cf = mk("150", "Cleaning fee in dollars"), nr = mk("300", "Typical nightly rate in dollars");
      const val = (i) => (i.value === "" ? null : Math.max(0, Number(i.value)));
      return el("form", { class: "form terms-form", novalidate: true, onsubmit: (e) => {
        e.preventDefault(); const r = termsScore(val(mn), val(cf), val(nr));
        if (!r) return toast("Add your minimum nights, or a cleaning fee with your nightly rate", "err");
        funnel("grade_terms_entered"); onScored(r);
      } }, el("p", { class: "hint", style: "margin:0" }, "Airbnb shows these only once dates are picked. Type them from your own calendar to score this part. Nothing is sent or saved."),
        el("div", { class: "two" }, field("Minimum nights", mn), field("Cleaning fee ($)", cf)), field("Typical nightly rate ($)", nr), el("button", { class: "btn", type: "submit" }, "Score my booking terms"));
    };
    // Outside the Poconos: the report above is still real, co-hosts are not live there yet. The owner joins the list for that market.
    const notLiveCard = (r) => {
      const town = (r.market && r.market.town) || "your town", c = el("input", { type: "text", name: "contact", autocomplete: "email", inputmode: "email", placeholder: "Email or mobile number", "aria-label": "Email or mobile number" });
      const box = el("div", { class: "note" });
      const form = el("form", { class: "form", novalidate: true, onsubmit: async (e) => { e.preventDefault(); const kind = contactKind(c.value.trim()); if (!kind) return toast("Enter an email or a mobile number", "err"); if (!sb) return toast("Offline in this preview", "err");
        const meta = { ...mkMeta({}), phone: kind === "phone" ? c.value.trim() : null, kind: "market_waitlist", market: r.market.key, town_text: town, platform: r.platform, link: r.url || null };
        const { error } = await sb.from("waitlist").insert({ email: kind === "email" ? c.value.trim() : "", side: `Owner market waitlist, ${town}`, town_slug: null, source: "market_waitlist", meta });
        if (error) return toast(error.message, "err"); funnel("market_waitlist", { market: r.market.key }); box.replaceChildren(el("p", { style: "margin:0" }, `You are on the list for ${town}. We open the towns people ask for most.`)); } },
        el("div", { class: "two" }, field("Email or mobile", c), el("button", { class: "btn primary lg", type: "submit" }, "Join the list")));
      box.append(el("h3", { style: "margin:0 0 6px" }, `Co-hosts are not live in ${town} yet`), el("p", { style: "margin:0 0 10px" }, "Your report above is complete. Join the list and we tell you when local co-hosts open there."), form,
        el("p", { class: "fine", style: "text-align:left;margin:8px 0 0" }, "Co-host in this area? ", el("a", { href: "/owner-leads" }, "Get owner leads for your town"), "."));
      return box;
    };
    const showGrade = async (r) => {
      const f = r.facts, g = r.grade, plat = PLAT[r.platform] || "Listing";
      setMeta(g.grade ? `${g.grade} for ${f.title || "your listing"} · Pairhost listing check` : "Listing check · Pairhost", g.overall != null ? `Overall ${g.overall} out of 100 on ${g.scored_parts} of 5 parts: title, photos, reviews, amenities, booking terms. Free listing check by Pairhost.` : "Free listing check by Pairhost.", "/check");
      try { history.replaceState(null, "", `/check?l=${encodeURIComponent(r.listing_id)}`); } catch (e) {}
      const bits = [plat, f.town, f.bedrooms != null ? (f.bedrooms === 0 ? "studio" : `${f.bedrooms} bedroom${f.bedrooms === 1 ? "" : "s"}`) : null, f.sleeps ? `sleeps ${f.sleeps}` : null].filter(Boolean).join(" · ");
      const hero = el("div", { class: "grade-hero" }, el("div", { class: "grade-big g-" + (g.grade || "na"), "aria-label": g.grade ? `Overall grade ${g.grade}` : "Not graded" }, g.grade || "?"),
        el("div", {}, el("p", { class: "eyebrow" }, "Your listing report card"), el("h2", {}, f.title || "Your listing"), el("p", { class: "hint", style: "margin:4px 0 0" }, bits),
          el("p", { class: "hint", style: "margin:2px 0 0" }, g.overall != null ? `${g.overall} out of 100, scored on ${g.scored_parts} of 5 parts.${g.scored_parts < 5 ? " The rest could not be read from the public page, so they are not scored." : ""}` : "We could not read enough of the public page to score it.")));
      const cards = el("div", { class: "grade-cards" }, g.parts.map((p) => gradeCard(p, f)));
      const tp = g.parts.find((p) => p.key === "terms");
      if (tp && tp.score == null) {
        const tcard = cards.children[g.parts.indexOf(tp)];
        tcard.append(termsForm((t) => {
          const np = { ...tp, score: t.score, grade: t.grade, facts: t.facts, unread: [], fix: t.fix };
          tcard.replaceWith(gradeCard(np, f));
          const scored = g.parts.map((p) => (p === tp ? t.score : p.score)).filter((x) => x != null);
          const ov = Math.round(scored.reduce((a, b) => a + b, 0) / scored.length), lt = ov >= 90 ? "A" : ov >= 80 ? "B" : ov >= 70 ? "C" : ov >= 60 ? "D" : "F";
          const big = hero.querySelector(".grade-big"); if (big) { big.textContent = lt; big.className = "grade-big g-" + lt; }
          const hn = hero.querySelectorAll("p.hint")[1]; if (hn) hn.textContent = `${ov} out of 100, scored on ${scored.length} of 5 parts, with the booking terms you entered.`;
        }));
      }
      const bn = r.bench && r.bench.parts && r.bench.parts.length ? r.bench : null;
      const bench = bn ? el("div", { class: "grade-bench" }, el("h3", {}, `How you compare in the ${bn.scope}`), el("p", { class: "fine", style: "margin:0 0 8px;text-align:left" }, `Against ${bn.n} other graded ${bn.beds === 0 ? "studios" : bn.beds + "-bedroom listings"}. Scores only, not earnings.`),
        el("ul", {}, [...(bn.overall ? [["Overall", bn.overall]] : []), ...bn.parts.map((p) => [p.label, p])].map(([lab, x]) => el("li", {}, el("span", { class: "bn-lab" }, lab), el("span", { class: "bn-bar", role: "img", "aria-label": `${lab}: scores higher than ${x.below} of ${x.of}` }, el("i", { style: `width:${Math.max(4, x.pct)}%` })), el("span", { class: "bn-txt" }, x.below >= x.above ? (x.below ? `higher than ${x.below} of ${x.of}` : `level with the ${x.of}`) : `lower than ${x.above} of ${x.of}`))))) : null;
      const fixes = el("div", { class: "grade-fixes" }, el("h3", {}, "Your top fixes"), el("ol", {}, g.fixes.map((x) => el("li", {}, x))));
      const ai = r.ai_fixes && r.ai_fixes.length ? el("div", { class: "grade-fixes" }, el("h3", {}, "Title and description ideas"), el("p", { class: "fine", style: "margin:0 0 6px" }, "Written by AI from the facts above, not from your whole page."), el("ol", {}, r.ai_fixes.map((x) => el("li", {}, x)))) : null;
      // Short shared address pairhost.co/r/<id>: the app rewrites it to /check?l=<id> (GitHub Pages serves 404.html, the app shell, for it). The share-report function still serves og tags but its gateway sends text/plain, so it is not used.
      const shareUrl = `https://pairhost.co/r/${encodeURIComponent(r.listing_id)}`;
      const share = el("button", { class: "btn", type: "button", onclick: async () => { funnel("grade_share", { platform: r.platform }); try { if (navigator.share) await navigator.share({ title: `${g.grade || ""} for ${f.title || "my listing"} · Pairhost listing check`, url: shareUrl }); else { await navigator.clipboard.writeText(shareUrl); toast("Link copied"); } } catch (e) { /* share sheet closed */ } } }, "Share this report");
      const again = el("button", { class: "btn", type: "button", onclick: () => { gl.value = ""; gout.replaceChildren(); try { history.replaceState(null, "", "/check"); } catch (e) {} gl.focus(); } }, "Check another listing");
      const costHost = el("div", { class: "grade-cost" });
      const when = r.fetched_at ? new Date(r.fetched_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "";
      gout.replaceChildren(...[hero, cards, bench, fixes, ai, el("div", { class: "grade-actions" }, share, again), el("p", { class: "fine", style: "text-align:left" }, `Read from the public ${plat} page${when ? " on " + when : ""}. A rule-based check, not a guarantee of bookings. Pairhost is not affiliated with Airbnb or Vrbo.`), el("h2", { class: "grade-cost-h" }, "What a co-host would cost for this home"), costHost].filter(Boolean));
      if (!S.loaded) await loadData();
      const slug = gradeTown(f), n = f.bedrooms;
      const showCost = (sl, nn) => { CALC = { town: sl, beds: nn }; costHost.replaceChildren(costView(sl, nn, r.url)); };
      const outside = r.market && r.market.in_poconos === false && !slug;
      if (outside) { costHost.replaceChildren(notLiveCard(r)); const h = document.querySelector(".grade-cost-h"); if (h) h.textContent = "Co-hosts in your area"; }
      else if (slug && n != null) showCost(slug, n);
      else {
        const ts2 = townSelect("town", slug, { any: "Choose a town", required: true }), b2 = el("input", { type: "number", min: 0, max: 20, inputmode: "numeric", value: n != null ? n : "", placeholder: "3", "aria-label": "Bedrooms" });
        costHost.replaceChildren(el("form", { class: "form", novalidate: true, onsubmit: (e) => { e.preventDefault(); if (!ts2.value) return toast("Choose a town", "err"); if (b2.value === "") return toast("Enter the bedrooms", "err"); showCost(ts2.value, Math.max(0, +b2.value || 0)); } },
          el("p", { class: "hint", style: "margin:0" }, `We could not match ${f.town ? `"${f.town}"` : "the town"}${n == null ? " or the bedrooms" : ""} to a Poconos town. Confirm them to see the co-host cost.`), el("div", { class: "two" }, field("Town", ts2), field("Bedrooms", b2)), el("button", { class: "btn primary lg", type: "submit" }, "Show the co-host cost")));
      }
    };
    const runGrade = async (body) => {
      gbtn.disabled = true; funnel("grade_run");
      gout.replaceChildren(el("p", { class: "hint grade-wait" }, "Reading your public listing page. This takes a few seconds."));
      const res = await callGrade(body);
      gbtn.disabled = false;
      if (res.status === "ok" && res.result) { funnel("grade_ok", { platform: res.result.platform }); if (S.user && sb && res.result.url) sb.rpc("owner_track_grade", { p_url: res.result.url }).then(() => {}, () => {}); try { await showGrade(res.result); } catch (e) { gout.replaceChildren(el("p", { class: "hint" }, "We could not show that report. Use your town and bedrooms below.")); } return; }
      funnel("grade_fail", { reason: String(res.status || "error").slice(0, 20) });
      gout.replaceChildren(el("div", { class: "note grade-fail" }, el("p", { style: "margin:0 0 6px" }, res.error || "We could not read that listing."), el("a", { href: "#check-fallback", style: "text-decoration:underline", onclick: (e) => { e.preventDefault(); document.getElementById("check-fallback")?.scrollIntoView({ behavior: "smooth" }); } }, "Use your town and bedrooms instead")));
    };
    const gform = el("form", { class: "form grade-form", novalidate: true, onsubmit: (e) => { e.preventDefault(); const v = gl.value.trim(); if (!v) return toast("Paste your Airbnb or Vrbo link", "err"); runGrade({ url: v }); } },
      field("Your Airbnb or Vrbo link", gl, "Public listing page only. No login, nothing stored about you."), gbtn);
    const shared = !!qs.get("l"); // a shared report address: the report comes first, the form below grades another listing
    if (shared) { let tries = 0; const go = () => { if (gout.isConnected) runGrade({ l: qs.get("l") }); else if (++tries < 30) setTimeout(go, 100); }; go(); }
    const run = async () => {
      if (!S.loaded) await loadData();
      const slug = ts.value, n = Math.max(0, +beds.value || 0); CALC = { town: slug, beds: n };
      funnel("check_run", { town: slug, beds: n }); try { history.replaceState(null, "", `/check?town=${encodeURIComponent(slug)}&beds=${n}`); } catch (e) {}
      out.replaceChildren(costView(slug, n, link.value.trim()));
      out.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    if (qs.get("town") && qs.get("beds") !== null && qs.get("beds") !== "" && HM.townBySlug(qs.get("town"))) { let tries = 0; const go = () => {  if (out.isConnected) run(); else if (++tries < 30) setTimeout(go, 100); }; if (S.loaded) go(); else loadData().then(go); }
    return el("div", { class: "wrap board", style: "max-width:720px" }, el("div", { class: "board-hd check-hd" }, el("div", {}, el("p", { class: "eyebrow" }, "Free listing check"), el("h1", {}, "How good is your listing? Get your grade."), el("p", {}, "Paste your public Airbnb or Vrbo link. See a report card in seconds, the top fixes, and what a Poconos co-host would cost."))),
      shared ? null : el("ol", { class: "check-steps" }, el("li", {}, el("b", {}, "1"), "Paste your link"), el("li", {}, el("b", {}, "2"), "Your grade and fixes"), el("li", {}, el("b", {}, "3"), "Two local quotes, if you want them")),
      ...(shared ? [gout, el("h2", { class: "grade-cost-h", style: "font-size:18px" }, "Grade another listing"), gform] : [gform, gout]), el("div", { class: "check-fallback", id: "check-fallback" }, el("h2", {}, "No link, or it would not read?"), el("p", { class: "hint", style: "margin:0 0 10px" }, "Pick your town and bedrooms for a yearly revenue estimate, the co-host fee and what you keep."), form, out),
      el("p", { class: "fine check-proof", style: "text-align:center" }, "Every co-host on Pairhost is approved by Cathleen Cataldo, who co-hosts 11 homes in the Poconos herself."));
  }
  // Co-hosts outside the Poconos (the Discovered In Travels audience): leave a town and a listing count, get told when owners ask there.
  function viewOwnerLeads() {
    setMeta("Owner leads for co-hosts · Pairhost", "Tell us your town and how many listings you manage. When owners in your area ask for a co-host, you hear first. Free.", "/owner-leads");
    funnel("ownerleads_view");
    const town = el("input", { name: "town", required: true, autocomplete: "address-level2", placeholder: "Town and state, e.g. Gatlinburg, TN" });
    const count = el("input", { type: "number", name: "count", min: 0, max: 500, required: true, inputmode: "numeric", placeholder: "3" });
    const c = el("input", { name: "contact", required: true, autocomplete: "tel", placeholder: "Mobile phone or email", "aria-label": "Mobile phone or email" });
    const btn = el("button", { class: "btn primary lg", type: "submit" }, "Tell me when owners ask");
    const form = el("form", { class: "form", novalidate: true, onsubmit: async (e) => { e.preventDefault();
      const kind = contactKind(c.value); if (!town.value.trim()) return toast("Enter your town", "err"); if (count.value === "") return toast("Enter how many listings you manage", "err"); if (!kind) return toast("Enter a mobile phone number or an email address.", "err");
      btn.disabled = true;
      try { if (!sb) throw new Error("Offline in this preview.");
        const meta = { ...mkMeta({}), phone: kind === "phone" ? c.value.trim() : null, kind: "cohost_owner_leads", town_text: town.value.trim().slice(0, 120), listings: Math.max(0, +count.value || 0) };
        const { error } = await sb.from("waitlist").insert({ email: kind === "email" ? c.value.trim() : "", side: `Co-host owner leads, ${meta.listings} listings, ${meta.town_text}${kind === "phone" ? ", " + c.value.trim() : ""}`, town_slug: null, source: "owner_leads", meta });
        if (error) throw new Error(error.message);
        track("ownerleads_submit", {}); form.replaceWith(el("div", { class: "success" }, el("div", { class: "ok" }, "✓"), el("h2", {}, "You are on the list"), el("p", { class: "lead" }, "When an owner near you asks for a co-host, we tell you first. Nothing to pay.")));
      } catch (err) { toast(err.message || String(err), "err"); btn.disabled = false; } } },
      field("Your town", town), field("Listings you manage", count), field("Mobile phone or email", c, "Only used to tell you when owners ask near you."), btn,
      el("p", { class: "fine", style: "text-align:left" }, "Free. Based in the Poconos? ", el("a", { href: "/join/cohost", style: "text-decoration:underline" }, "Create your co-host profile"), " instead. ", el("a", { href: "/privacy", style: "text-decoration:underline" }, "Privacy")));
    form.addEventListener("focusin", () => funnel("ownerleads_start"));
    return el("div", { class: "wrap board", style: "max-width:720px" }, el("div", { class: "board-hd check-hd" }, el("div", {}, el("p", { class: "eyebrow" }, "For co-hosts outside the Poconos"), el("h1", {}, "Hear first when an owner needs a co-host near you"), el("p", {}, "Leave your town and how many listings you manage. When an owner asks Pairhost for a local co-host, you get the lead before anyone else."))),
      el("ol", { class: "check-steps" }, el("li", {}, el("b", {}, "1"), "Your town and listings"), el("li", {}, el("b", {}, "2"), "We watch for owner requests"), el("li", {}, el("b", {}, "3"), "You hear first")),
      form,
      el("p", { class: "fine check-proof", style: "text-align:center" }, "No account. We only message you when an owner asks near you. Pairhost starts in the Poconos, PA; elsewhere we tell you honestly when we have one."));
  }
  function viewQuoteOne() {
    setMeta("Get quotes from Poconos co-hosts · Pairhost", "Tell us your town and bedrooms. Two vetted Poconos co-hosts send quotes with their fees. Free, no account.", "/join/owner");
    funnel("quote_form_view", { mode: "new" });
    const qs = new URLSearchParams(location.search);
    const ts = townSelect("town", qs.get("town") || CALC.town || "", { any: "Choose a town", required: true });
    const beds = el("input", { type: "number", name: "beds", min: 0, max: 20, required: true, inputmode: "numeric", value: qs.get("beds") || (CALC.beds || ""), placeholder: "3" });
    const link = el("input", { type: "url", name: "link", placeholder: "https://www.airbnb.com/rooms/… (optional)" });
    const c = el("input", { name: "contact", required: true, autocomplete: "tel", placeholder: "Mobile phone or email", "aria-label": "Mobile phone or email" });
    const btn = el("button", { class: "btn primary lg", type: "submit" }, "Send me two local co-host quotes");
    const s2 = el("div", { class: "qstep", style: "display:grid;gap:14px", hidden: true }, el("p", { class: "qstep-n" }, "Step 2 of 2"), field("Bedrooms", beds), field("Listing link", link, "Optional."), field("Mobile phone or email", c, "Where to send the quotes." + (S.user ? "" : " No account needed yet.")), btn,
      el("button", { class: "town-quiet", type: "button", style: "justify-self:start", onclick: () => { s2.hidden = true; s1.hidden = false; } }, "Back to town"));
    const s1 = el("div", { class: "qstep", style: "display:grid;gap:14px" }, el("p", { class: "qstep-n" }, "Step 1 of 2"), field("Which town is the home in?", ts), el("div", { class: "chips-pick", role: "group", "aria-label": "Popular towns" }, ["lake-harmony", "tannersville", "pocono-pines", "albrightsville", "jim-thorpe", "stroudsburg"].map((sl) => HM.TOWNS.find((x) => x.slug === sl)).filter(Boolean).map((t) => el("button", { class: "town-chip", type: "button", onclick: () => { ts.value = t.slug; funnel("quote_step_1", { mode: "new" }); funnel("quote_step_2", { mode: "new" }); s1.hidden = true; s2.hidden = false; beds.focus(); } }, t.name))), el("p", { class: "hint", style: "margin:0" }, "Tap your town to start. Takes 30 seconds, no phone number yet."),
      el("button", { class: "btn primary lg", type: "button", onclick: () => { if (!ts.value) return toast("Choose a town", "err"); funnel("quote_step_2", { mode: "new" }); s1.hidden = true; s2.hidden = false; beds.focus(); } }, "Next"),
      el("p", { class: "fine", style: "text-align:left" }, "Free. Want numbers first? ", el("a", { href: "/check", style: "text-decoration:underline" }, "Check my listing")));
    const form = el("form", { class: "form", novalidate: true, onsubmit: async (e) => { e.preventDefault(); if (!ts.value) { s2.hidden = true; s1.hidden = false; return toast("Choose a town", "err"); } if (beds.value === "") return toast("Enter the bedrooms", "err"); btn.disabled = true;
      try { const tk = await sendQuoteRequest({ town: ts.value, beds: Math.max(0, +beds.value || 0), link: link.value.trim(), contact: c.value }, "quote"); track("quote_submit", { mode: "new" }); form.replaceWith(quoteDone(tk)); } catch (err) { toast(err.message || String(err), "err"); btn.disabled = false; } } },
      s1, s2);
    form.addEventListener("focusin", () => funnel("quote_step_1", { mode: "new" }));
    return el("div", { class: "wrap board quote-one", style: "max-width:720px" }, el("div", { class: "board-hd" }, el("div", {}, el("p", { class: "eyebrow" }, "Free co-host quotes"), el("h1", {}, "Get two local co\u2011host quotes"), el("p", {}, "Pick your town, then two quick details. Two vetted Poconos co-hosts send you their fees. Free, no account."))), form, el("div", { class: "trust-rule" }, el("p", {}, "Every co-host on Pairhost is approved by Cathleen Cataldo, who co-hosts 11 homes in the Poconos herself.")));
  }

  function viewCalculator() {
    const qs = new URLSearchParams(location.search);
    const st = { town: qs.get("town") || CALC.town || "lake-harmony", beds: +(qs.get("beds") || CALC.beds || 3) };
    setMeta("Co-host fee calculator · what Poconos co-hosts charge · Pairhost", "Pick a Poconos town and bedrooms to see the local co-host fee range, from the fees live co-hosts publish on Pairhost.");
    const main = el("div", { class: "wrap board", style: "max-width:960px" });
    main.append(el("div", { class: "calc-banner" }, pageBanner(HOMES[3])));
    main.append(el("div", { class: "board-hd" }, el("div", {}, el("p", { class: "eyebrow" }, "Fee calculator"), el("h1", {}, "What do co-hosts charge in the Poconos?"), el("p", {}, "Pick your town and bedrooms. The range comes from the fees live Pairhost co-hosts publish."))));
    const ts = townSelect("town", st.town, { any: "Choose a town" }); const beds = el("input", { type: "number", name: "beds", min: 0, max: 20, value: st.beds, style: "width:90px" });
    const out = el("div", {});
    const draw = () => {
      CALC = { town: ts.value, beds: +beds.value || 0 }; out.innerHTML = "";
      if (!CALC.town) { out.append(el("div", { class: "empty" }, "Choose a town to see the local range.")); return; }
      if (!S.loaded) { out.append(skeletonGrid()); return; }
      const r = calcFees(CALC.town, CALC.beds);
      const tn = r.town ? r.town.name : CALC.town;
      const scopeNote = r.scope === "town" ? `${r.pool.length} live co-host${r.pool.length === 1 ? "" : "s"} ${r.pool.length === 1 ? "serves" : "serve"} ${tn}.` : r.scope === "county" ? `No co-host lists ${tn} yet, so this is the ${r.town.county} County range (${pl(r.pool.length, "co-host", "co-hosts")}).` : `No co-host lists ${tn} yet, so this is the Poconos-wide range (${pl(r.pool.length, "co-host", "co-hosts")}).`;
      const fmtPct = (x) => x.low === x.high ? `${x.low}%` : `${rg(x.low, x.high, " to ")}%`;
      const tiles = el("div", { class: "split", style: "grid-template-columns:repeat(auto-fit,minmax(240px,1fr));padding:0 0 8px" });
      if (r.pctRange) tiles.append(el("div", { class: "tile price-tile" }, el("h3", {}, "Percentage of revenue"), el("div", { class: "big" }, fmtPct(r.pctRange), el("small", {}, `of booking revenue · ${r.pctRange.n} co-host${r.pctRange.n === 1 ? "" : "s"}`)), r.dollars ? el("p", {}, `About ${rg(money(r.dollars.low), money(r.dollars.high), " to ")} a year, or ${rg(money(r.dollars.low / 12), money(r.dollars.high / 12), " to ")} a month, on a ${CALC.beds} BR earning around ${money(r.revenue)}.`) : null));
      if (r.flatRange) tiles.append(el("div", { class: "tile price-tile" }, el("h3", {}, "Flat monthly fee"), el("div", { class: "big" }, `${rg(money(r.flatRange.low), money(r.flatRange.high), " to ")}`, el("small", {}, `per month · ${r.flatRange.n} co-host${r.flatRange.n === 1 ? "" : "s"}`)), el("p", {}, `${rg(money(r.flatRange.low * 12), money(r.flatRange.high * 12), " to ")} a year, whatever the home earns.`)));
      if (!r.pctRange && !r.flatRange) tiles.append(el("div", { class: "tile" }, el("p", {}, "No published fees yet. Get quotes and co-hosts will send you theirs.")));
      if (r.mkt) tiles.append(el("div", { class: "tile price-tile" }, el("h3", {}, `${tn} market`), el("div", { class: "big" }, money(r.revenue), el("small", {}, `illustrative annual revenue for a ${CALC.beds} BR`)), el("p", {}, `AirDNA reports ${money(r.mkt.revenue)} average annual revenue, ${pct(r.mkt.occ)} occupancy and a ${money(r.mkt.adr)} nightly rate across ${r.mkt.active.toLocaleString()} active listings in its ${r.mkt.name} market. Scaled by bedroom count; your home will differ.`)));
      out.append(el("p", { class: "hint", style: "margin:0 0 12px" }, scopeNote), tiles,
        el("p", { class: "fine", style: "text-align:left;margin:0 0 20px" }, "Fee ranges are what live co-hosts publish on Pairhost today, checked at approval. Onboarding fees and minimum terms vary; every quote spells them out."),
        el("div", { class: "results-hd" }, el("h2", {}, r.matches.length ? `Co-hosts who fit a ${CALC.beds} BR in ${tn}` : "Co-hosts"), el("a", { class: "count", href: `/town/${CALC.town}`, style: "text-decoration:underline" }, `All of ${tn}`)),
        r.matches.length ? el("div", { class: "grid" }, r.matches.map(cohostCard)) : emptyCard("No live co-hosts here yet", "Get quotes and we tell you the day one joins.", ["Get quotes", "/join/owner"]),
        el("div", { class: "tile", style: "margin-top:24px;text-align:center;background:var(--bg-soft);border-color:var(--bg-soft)" }, el("h3", {}, "Get real quotes, free"), el("p", {}, `Tell co-hosts serving ${tn} about your ${CALC.beds} BR. They pitch with their exact fee, onboarding terms and a plan. Three quotes within 48 hours, or Pairhost finds them.`), el("div", { class: "row-btns", style: "justify-content:center" }, el("a", { class: "btn primary lg", href: "/join/owner?mode=private", onclick: () => { startPrivate(); Object.assign(WZ.owner, { town_slug: CALC.town, bedrooms: CALC.beds }); saveWz("owner"); track("calculator_private_start", { town: CALC.town }); } }, "I have a co-host: search quietly"), el("a", { class: "btn lg", href: "/join/owner", onclick: () => { const base = (WZ.owner || {}).step >= 3 || (WZ.owner || {}).mode === "private" ? {} : (WZ.owner || {}); WZ.owner = { ...base, town_slug: CALC.town, bedrooms: CALC.beds }; saveWz("owner"); track("calculator_get_quotes", { town: CALC.town, beds: CALC.beds }); } }, "Get quotes"))));
    };
    ts.onchange = draw; beds.oninput = draw;
    main.append(el("div", { class: "calc-bar" }, el("label", {}, el("span", {}, "Town"), ts), el("label", {}, el("span", {}, "Bedrooms"), beds)), out);
    ts.className = "fbtn"; beds.className = "fbtn";
    draw(); if (!S.loaded) loadData().then(() => { if (document.body.contains(out)) draw(); });
    return main;
  }
  let CALC = { town: "", beds: 3 };

  function viewMarket() {
    setMeta("Market data · Co-host fees and revenue · Pairhost", "Search a market to see what co-hosts charge, average annual revenue, how many co-hosts serve it and how many properties are looking for one. Pairhost's own data. Poconos is our first market.", "/market");
    return el("div", { class: "market-page" }, marketSearch(true));
  }


  function viewCategories() {
    const main = el("div", { class: "wrap board" });
    main.append(el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, "Every kind of help your rental needs"), el("p", {}, "One place, filtered to your town and your exact need. Co-hosts are live. The rest open as the Poconos fills."))));
    main.append(el("div", { class: "posts" }, HM.CATEGORIES.map((c) => el("div", { class: "post" }, el("div", { class: "top" }, el("span", { style: "font-size:28px" }, c.icon), el("span", { class: "st " + (c.status === "live" ? "launching" : "live") }, c.status === "live" ? "Live" : "Waitlist")), el("h3", {}, c.label), el("p", {}, c.blurb), el("div", { class: "ft" }, el("span", {}), c.status === "live" ? el("a", { class: "btn primary", href: "/" }, "Browse") : el("button", { class: "btn", onclick: () => openModal(waitlistForm(c.key)) }, "Join waitlist"))))));
    return main;
  }

  function viewPricing() {
    if (new URLSearchParams(location.search).get("checkout") === "cancel") { history.replaceState(history.state, "", "/pricing"); toast("Checkout cancelled. Nothing was charged."); }
    const tier = (name, price, sub, items, cta) => el("div", { class: "tile price-tile" }, el("h3", {}, name), el("div", { class: "big" }, price, el("small", {}, sub)), el("ul", {}, items.map((i) => el("li", {}, i))), cta);
    return el("div", { class: "wrap board doc wide price-doc" }, el("span", { class: "eyebrow" }, "Pricing"), el("h1", {}, "Free for owners"), el("p", { class: "lead" }, "No fee to compare co-hosts, get quotes or message them. We take no commission on your management fee."),
      el("div", { class: "tile price-owner" }, el("div", {}, el("h3", {}, "Owners pay $0, always"), el("p", {}, "Browse and message every co-host, claim your listing, and get pitches with full profiles.")), el("a", { class: "btn primary lg", href: "/check" }, "Check my listing, free")),
      el("h2", { class: "price-sub" }, "For co-hosts"), el("p", { class: "fine", style: "margin:0 0 14px" }, "Start free. Pay only when you want more reach."),
      el("div", { class: "split", style: "grid-template-columns:repeat(auto-fit,minmax(260px,1fr))" },
        tier("Co-host Free", "$0", "per month", ["Full profile in search", "3 pitches per 30 days", "Daily property feed", "Owner messages unlimited"], el("a", { class: "btn", href: "/join/cohost" }, "Create profile")),
        tier("Co-host Pro", "$49", "per month, or $470 per year", ["Unlimited pitches", "Priority placement in search and on matching listings", "Instant alerts on new On listings in your towns", "Pro badge and verification fast-track", "Pitch analytics: views, replies, win rate"], el("div", { style: "display:grid;gap:8px" }, el("button", { class: "btn primary", onclick: () => startCheckout("pro_monthly") }, "Go Pro, $49 a month"), el("button", { class: "btn", onclick: () => startCheckout("pro_yearly") }, "Pay yearly, $470 (two months free)"))),
        tier("Owner boost: Featured", "$29", "one time, optional, per property", ["Top of the feed for 14 days", "Pushed to every co-host serving your town", "For owners who want pitches this week"], el("button", { class: "btn", onclick: featureFromPricing }, "Feature my listing, $29"))),
      el("p", { class: "fine", style: "text-align:left;max-width:720px" }, "Secure checkout by Stripe; card details never touch Pairhost. Cancel Pro any time from your dashboard, and Featured is a one-time charge. Founding co-hosts who join before launch get Pro free for six months."));
  }

  // ---------- Billing (Stripe Checkout through the create-checkout function; docs/11_payments.md) ----------
  // Stripe is the source of truth: plan and featured_until are written by the stripe-webhook function only.
  // A 503 (no key configured yet) falls back to the waitlist so the page never dead-ends.
  const BILLING = { pro_monthly: "Co-host Pro, monthly", pro_yearly: "Co-host Pro, yearly", featured: "Featured listing, 14 days" };
  async function callFn(name, body) {
    const { data, error } = await sb.functions.invoke(name, { body });
    if (!error) return { data };
    let detail = null; try { detail = await error.context.json(); } catch (_) {}
    return { error: { status: error.context?.status, message: (detail && detail.error) || error.message } };
  }
  async function startCheckout(kind, listingId) {
    if (!requireUser(listingId ? "/me" : "/pricing", "Sign in to continue to payment.", () => startCheckout(kind, listingId))) return;
    if (!sb) return openModal(waitlistForm(kind === "featured" ? "featured" : "pro"));
    if (inNativeShell()) return openModal(el("div", {}, el("h2", {}, "Available on the website"), el("p", { class: "lead" }, `${BILLING[kind]} is bought at pairhost.co from any browser. Your plan then works everywhere you use Pairhost, including this app.`)));
    if (kind !== "featured" && !S.myCohost) return openModal(el("div", {}, el("h2", {}, "Create your co-host profile first"), el("p", { class: "lead" }, "Pro attaches to your profile. It takes five minutes."), el("a", { class: "btn primary lg", href: "/join/cohost", onclick: closeModal }, "Create my profile")));
    track("checkout_click", { kind }); toast("Opening secure checkout…");
    const { data, error } = await callFn("create-checkout", { kind, listing_id: listingId || null });
    if (error && error.status === 503) { openModal(waitlistForm(kind === "featured" ? "featured" : "pro")); return; }
    if (error) return toast(error.message, "err");
    location.assign(data.url);
  }
  async function openBillingPortal() {
    if (inNativeShell()) return openModal(el("div", {}, el("h2", {}, "Manage billing on the website"), el("p", { class: "lead" }, "Open pairhost.co in a browser, sign in and press Manage billing on your dashboard.")));
    const { data, error } = await callFn("billing-portal", {});
    if (error) return toast(error.status === 503 ? "Billing opens soon." : error.status === 404 ? "No billing account yet. If Pairhost granted your plan, write to support@pairhost.co to change it." : error.message, "err");
    location.assign(data.url);
  }
  const planText = (c) => c.plan === "pro" ? `Pro plan${c.plan_renews_at ? " · renews " + shortDate(c.plan_renews_at) : ""}` : "Free plan: 3 pitches / 30 days";
  function planActions(c) {
    if (c.plan !== "pro") return el("a", { class: "btn primary", href: "/pricing" }, "Upgrade to Pro");
    return el("div", { style: "display:flex;gap:10px;flex-wrap:wrap;align-items:center" },
      EMAIL_ENABLED ? el("label", { class: "toggle", title: "Email me the moment a listing turns On in my towns" }, el("input", { type: "checkbox", checked: !!c.instant_alerts, onchange: async (e) => { const on = e.target.checked; const { error } = await sb.from("cohost_profiles").update({ instant_alerts: on }).eq("id", c.id); if (error) return toast(error.message, "err"); c.instant_alerts = on; toast(on ? "Instant alerts on" : "Instant alerts off"); } }), el("span", {}, "Instant alerts")) : null,
      el("button", { class: "btn", onclick: openBillingPortal }, "Manage billing"));
  }
  function featureListing(p) {
    openModal(el("div", {}, el("h2", {}, "Feature this listing"), el("p", { class: "lead" }, `${p.title}: top of the feed and of the ${HM.townName(p.town_slug)} page for 14 days, plus a push to every co-host serving your town. $29 once. Optional; the free path keeps working.`),
      el("button", { class: "btn primary lg", onclick: () => startCheckout("featured", p.id) }, "Continue to payment, $29"), el("p", { class: "fine" }, "Secure checkout by Stripe. Card details never touch Pairhost.")));
  }
  function featureFromPricing() {
    if (!requireUser("/pricing", "Sign in as an owner to feature a listing.", featureFromPricing)) return;
    const on = S.listings.filter((p) => p.claimed_by === S.user.id && p.status === "on");
    if (!on.length) return openModal(el("div", {}, el("h2", {}, "Turn a listing On first"), el("p", { class: "lead" }, "Featured puts an On listing at the top of the feed. Add or claim your property and turn it On from your dashboard, then press Feature this listing."), el("a", { class: "btn primary lg", href: "/me", onclick: closeModal }, "Go to my dashboard")));
    if (on.length === 1) return featureListing(on[0]);
    openModal(el("div", {}, el("h2", {}, "Which listing?"), el("div", { class: "posts" }, on.map((p) => el("button", { class: "btn", style: "justify-content:space-between", onclick: () => featureListing(p) }, p.title, isFeatured(p) ? el("span", { class: "fine" }, `featured until ${shortDate(p.featured_until)}`) : null)))));
  }
  // In-app account deletion (App Review 5.1.1(v)); the delete-account function removes rows, files, billing and the sign-in.
  function deleteAccountDialog() {
    const inp = el("input", { placeholder: "Type DELETE", autocomplete: "off", "aria-label": "Type DELETE to confirm" }); const b = el("button", { class: "btn danger lg", disabled: true }, "Delete my account for good");
    inp.oninput = () => { b.disabled = inp.value.trim() !== "DELETE"; };
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); b.disabled = true; b.textContent = "Deleting…"; track("account_delete_requested"); const { error } = await callFn("delete-account", { confirm: "DELETE" }); if (error) { toast(error.message, "err"); b.disabled = false; b.textContent = "Delete my account for good"; return; } try { await sb.auth.signOut(); } catch (_) {} S.user = null; S.profile = null; S.myCohost = null; S.standing = null; closeModal(); await loadData(); renderHeader(); go("/"); toast("Your account is deleted. Thank you for trying Pairhost."); } },
      el("p", {}, "This cannot be undone. Type DELETE to confirm."), inp, b);
    openModal(el("div", {}, el("h2", {}, "Delete your account?"), el("p", { class: "lead" }, "Removes your profile, the properties you added, your conversations, photos, documents and your sign-in. Properties you claimed from public data go back to unclaimed. Any plan on the account ends at once."), f));
  }
  // Pro pitch analytics on the Leads desk. Numbers come from my_pitch_stats (SQL returns them for Pro only); free sees blurred placeholders.
  async function pitchStatsTile() {
    const { data: s } = await sb.rpc("my_pitch_stats"); const st = s || {}; const pro = !!st.pro;
    const stat = (label, v, sub, placeholder) => el("div", { class: "stat" }, el("b", { class: pro ? "" : "blur", "aria-hidden": pro ? null : "true" }, pro ? (v == null ? "0" : v) : placeholder), el("span", {}, label), sub ? el("small", {}, sub) : null);
    return el("div", { class: "tile analytics" }, el("div", { class: "results-hd", style: "margin-bottom:10px" }, el("h3", { style: "margin:0;font-size:17px" }, "Your pitch analytics"), pro ? proBadge() : el("span", { class: "badge" }, "Pro feature")),
      el("div", { class: "stats4" }, stat("profile views", st.views, pro ? `${st.views_30 || 0} in the last 30 days` : "", "128"), stat("pitches sent", st.pitches, "", "14"), stat("replies", st.replies, pro && st.reply_rate != null ? pct(st.reply_rate) + " reply rate" : "", "9"), stat("hires confirmed", st.hires, pro ? (st.win_rate != null ? pct(st.win_rate) + " win rate" : "") + (st.proposed ? `${st.win_rate != null ? " · " : ""}${st.proposed} awaiting confirmation` : "") || "confirm a hire in the conversation" : "", "3")),
      pro ? el("p", { class: "fine", style: "text-align:left;margin:10px 0 0" }, "Views count every open of your public profile since you joined. A hire counts once both of you confirm \"we're working together\" in the conversation.")
          : el("div", { class: "upgrade" }, el("p", {}, "See who looks at your profile, how many pitches get a reply, and your win rate from reported hires."), el("button", { class: "btn primary", onclick: () => startCheckout("pro_monthly") }, "Upgrade to Pro, $49 a month")));
  }

  // ---------- Auth ----------
  function notFound(what, loaded) {
    if (loaded === false) return el("div", { class: "wrap board", style: "max-width:560px;padding-top:56px;padding-bottom:56px" }, el("p", { class: "fine" }, "Loading…"));
    return el("div", { class: "wrap board", style: "max-width:560px;padding-top:56px;padding-bottom:56px" },
      el("span", { class: "eyebrow" }, "Not found"),
      el("h1", { style: "margin:0 0 10px" }, `We could not find that ${what}.`),
      el("p", { class: "lead", style: "margin:0 0 22px" }, "The link may be old or mistyped. These will get you back on track."),
      el("div", { style: "display:flex;gap:10px;flex-wrap:wrap" }, el("a", { class: "btn primary", href: "/check" }, "Check my listing, free"), el("a", { class: "btn", href: "/find-cohosts" }, "Browse co-hosts")),
      el("p", { class: "fine", style: "text-align:left;margin-top:18px" }, "Still stuck? ", el("a", { href: "mailto:support@pairhost.co", style: "text-decoration:underline" }, "support@pairhost.co")));
  }
  function signinView(next) {
    const email = el("input", { type: "email", name: "email", required: true, placeholder: "you@example.com" });
    const pw = el("input", { type: "password", name: "password", minlength: 8, placeholder: "At least 8 characters" });
    const msg = el("div", { class: "fine", style: "min-height:18px" });
    const submit = async (mode) => {
      if (!sb) return (msg.textContent = "Accounts are offline in this preview.");
      msg.textContent = "…";
      try {
        if (mode === "magic") { const { error } = await sb.auth.signInWithOtp({ email: email.value, options: { emailRedirectTo: location.origin + (next || "/me") } }); if (error) throw error; msg.textContent = "Check your email for the sign-in link."; return; }
        const { error } = await sb.auth.signInWithPassword({ email: email.value, password: pw.value }); if (error) throw error;
        await loadMe(); const resume = afterSignin; closeModal(); finishSignin(next, resume);
      } catch (e) { msg.textContent = e.message || String(e); }
    };
    const view = el("div", {}, el("h2", {}, "Sign in"), el("p", { class: "lead" }, "New here? ", el("a", { href: "/join/owner", style: "text-decoration:underline", onclick: closeModal }, "Get quotes on your rental"), " or ", el("a", { href: "/join/cohost", style: "text-decoration:underline", onclick: closeModal }, "create a co-host profile"), "."),
      appleButton(next),
      el("form", { class: "form", onsubmit: (e) => { e.preventDefault(); submit("password"); } }, field("Email", email), field("Password", pw), el("button", { class: "btn primary lg", type: "submit" }, "Sign in"), EMAIL_ENABLED ? el("button", { class: "btn", type: "button", onclick: () => submit("magic") }, "Email me a sign-in link instead") : null, msg),
      el("p", { class: "fine" }, el("a", { href: "#", style: "text-decoration:underline", onclick: (e) => { e.preventDefault(); const kids = [...view.childNodes]; view.replaceChildren(forgotView(email.value, () => view.replaceChildren(...kids))); } }, "Forgot password? Text us")),
      el("p", { class: "fine" }, el("a", { href: "/help", style: "text-decoration:underline", onclick: closeModal }, "Help: how Pairhost works")));
    return view;
  }
  // "Forgot password? Text us" (migration 0033, functions password-reset and admin-reset-password): no email. The request goes to Cathleen,
  // who texts a temporary password from /admin; the next sign-in forces a new one (forcePasswordModal). The answer is the same whether or not the email has an account.
  function forgotView(prefill, back) {
    const cfg = window.SH_CONFIG || {};
    const email = el("input", { type: "email", name: "email", required: true, placeholder: "you@example.com", value: prefill || "", autocomplete: "email" });
    const phone = el("input", { type: "tel", name: "phone", required: true, placeholder: "Mobile number to text", autocomplete: "tel" });
    const msg = el("div", { class: "fine", style: "min-height:18px" });
    const btn = el("button", { class: "btn primary lg", type: "submit" }, "Ask Cathleen to text me");
    const form = el("form", { class: "form", onsubmit: async (e) => {
      e.preventDefault(); if (!sb) return (msg.textContent = "Accounts are offline in this preview.");
      btn.disabled = true; msg.textContent = "…";
      try {
        const r = await fetch(`${cfg.supabaseUrl}/functions/v1/password-reset`, { method: "POST", headers: { "Content-Type": "application/json", apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` }, body: JSON.stringify({ email: email.value, phone: phone.value }) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || "Something went wrong. Please try again.");
        track("password_reset_requested");
        form.replaceChildren(el("p", { class: "lead" }, d.message || "Thanks, Cathleen will text you within a day."));
      } catch (err) { msg.textContent = err.message || String(err); btn.disabled = false; }
    } }, field("Email on your account", email), field("Mobile number", phone), btn, msg);
    return el("div", {}, el("h2", {}, "Forgot your password?"), el("p", { class: "lead" }, "No email needed. Tell us the email on your account and a number to text, and Cathleen will text you a temporary password within a day. You will choose a new one when you sign in."),
      form, el("p", { class: "fine" }, el("a", { href: "#", style: "text-decoration:underline", onclick: (e) => { e.preventDefault(); back(); } }, "Back to sign in")));
  }
  // After a reset the next sign-in cannot continue until a new password is chosen. password_changed() clears the flag only if the password really changed.
  function forcePasswordModal() {
    if (document.querySelector(".force-pw")) return;
    const pw = el("input", { type: "password", minlength: 8, required: true, placeholder: "At least 8 characters", autocomplete: "new-password" });
    const pw2 = el("input", { type: "password", minlength: 8, required: true, placeholder: "Type it again", autocomplete: "new-password" });
    const msg = el("div", { class: "fine", style: "min-height:18px" });
    const btn = el("button", { class: "btn primary lg", type: "submit" }, "Save new password");
    const form = el("form", { class: "form", onsubmit: async (e) => {
      e.preventDefault();
      if (pw.value !== pw2.value) return (msg.textContent = "The two passwords do not match.");
      btn.disabled = true; msg.textContent = "…";
      try {
        const { error } = await sb.auth.updateUser({ password: pw.value }); if (error) throw error;
        const { data: ok, error: e2 } = await sb.rpc("password_changed"); if (e2) throw e2;
        if (ok !== true) throw new Error("Choose a password different from the temporary one.");
        if (S.profile) S.profile.must_change_password = false;
        document.querySelectorAll(".force-pw").forEach((m) => m.remove()); document.body.style.overflow = "";
        toast("New password saved");
      } catch (err) { msg.textContent = err.message || String(err); btn.disabled = false; }
    } }, field("New password", pw), field("Confirm new password", pw2), btn, msg);
    const box = el("div", { class: "modal", role: "dialog", "aria-modal": "true" }, el("h2", {}, "Choose a new password"), el("p", { class: "lead" }, "You signed in with a temporary password. Pick your own to continue."), form,
      el("p", { class: "fine" }, el("a", { href: "#", style: "text-decoration:underline", onclick: (e) => { e.preventDefault(); document.querySelectorAll(".force-pw").forEach((m) => m.remove()); document.body.style.overflow = ""; signOut(); } }, "Sign out instead")));
    document.body.append(el("div", { class: "modal-bg force-pw" }, box)); document.body.style.overflow = "hidden"; pw.focus({ preventScroll: true });
  }
  // ---------- Sign in with Apple ----------
  // Inside the iOS app the page asks the native shell for Apple's sheet and gets an identity token back
  // (AppleSignIn.swift). On the open web this becomes Supabase's Apple OAuth once the Services ID exists.
  const nativeApple = () => !!(window.SH_NATIVE && window.SH_NATIVE.appleSignIn && window.webkit?.messageHandlers?.native);
  // Push notifications inside the iOS shell (migration 0014, functions/push): ask once per device after sign-in,
  // store the APNs token with register_device, and let a tapped notification open its path.
  const nativePush = () => !!(window.SH_NATIVE && window.SH_NATIVE.push && window.webkit?.messageHandlers?.native);
  const isIOSShell = () => !!(window.SH_NATIVE && window.SH_NATIVE.platform === "ios");
  // App Review: the system permission prompt is never shown at launch. We show our own card once (after a sign-in, or
  // when a co-host opens the Leads desk or a thread); only "Turn on" asks the system. The answer is kept in
  // localStorage and on the profile (migration 0017) so it is shown once per person, not once per device.
  const pushDecided = () => { try { if (localStorage.getItem("sh_push_prompt")) return true; } catch (_) {} return !!(S.profile && S.profile.push_prompt); };
  async function recordPushDecision(v) { try { localStorage.setItem("sh_push_prompt", v); } catch (_) {} if (S.profile) S.profile.push_prompt = v; if (sb && S.user) sb.from("profiles").update({ push_prompt: v, push_prompt_at: new Date().toISOString() }).eq("id", S.user.id).then(() => {}); track("push_prompt_" + v); }
  function pushPrePrompt(reason) {
    if (!nativePush() || !S.user || pushDecided() || document.querySelector(".modal-bg")) return;
    const card = el("div", { "data-nofocus": "1" }, el("h2", {}, "Get a ping when it matters"),
      el("p", { class: "lead" }, S.myCohost ? "A ping when an owner replies to your pitch, and when a listing in your towns turns On." : "A ping when a co-host replies or sends you a pitch. Nothing else."),
      el("div", { class: "row-btns" }, el("button", { class: "btn", type: "button", onclick: () => { recordPushDecision("off"); closeModal(); } }, "Not now"), el("button", { class: "btn primary lg", type: "button", onclick: () => { recordPushDecision("on"); closeModal(); window.webkit.messageHandlers.native.postMessage({ type: "pushRegister" }); } }, "Turn on")),
      el("p", { class: "fine" }, "You can change this any time in iOS Settings."));
    track("push_prompt_shown", { reason }); setTimeout(() => openModal(card), 600);
  }
  // Settings may already allow notifications (a reinstall): re-register silently when the person said yes before.
  function askForPush() { if (!nativePush() || !S.user) return; if ((S.profile && S.profile.push_prompt) === "on" || (() => { try { return localStorage.getItem("sh_push_prompt") === "on"; } catch (_) { return false; } })()) window.webkit.messageHandlers.native.postMessage({ type: "pushRegister" }); }
  let appleNext = null;
  function appleButton(next) {
    if (!nativeApple()) return null;
    return el("div", { style: "display:grid;gap:10px;margin:4px 0 14px" },
      el("button", { class: "btn apple", type: "button", onclick: () => { appleNext = next || curPath(); track("apple_signin_start"); window.webkit.messageHandlers.native.postMessage({ type: "appleSignIn" }); } }, "Continue with Apple"),
      el("div", { class: "fine", style: "display:flex;align-items:center;gap:10px" }, el("span", { style: "flex:1;height:1px;background:var(--line)" }), "or with email", el("span", { style: "flex:1;height:1px;background:var(--line)" })));
  }
  window.SH_NATIVE_CALLBACKS = Object.assign(window.SH_NATIVE_CALLBACKS || {}, {
    pushToken: async (r) => { if (!r || r.error || !r.token || !sb || !S.user) { if (r && r.error && r.error !== "denied") track("push_register_failed"); return; } const { error } = await sb.rpc("register_device", { p_token: r.token, p_environment: r.environment || "production", p_app_version: window.SH_NATIVE?.version || null }); if (!error) track("push_registered"); },
    appleSignIn: async (r) => {
      if (!r || r.error) { if (r && r.error !== "cancelled") toast(r.error, "err"); return; }
      try {
        const { error } = await sb.auth.signInWithIdToken({ provider: "apple", token: r.token, nonce: r.nonce });
        if (error) throw error;
        await loadMe();
        if (S.user && r.fullName && !S.profile?.full_name) { await sb.from("profiles").update({ full_name: r.fullName }).eq("id", S.user.id); await loadMe(); }
        track("apple_signin_done"); const resume = afterSignin; closeModal(); toast(`Signed in${S.profile?.full_name ? " as " + S.profile.full_name.split(" ")[0] : ""}`);
        const n = appleNext; appleNext = null; finishSignin(n, resume);
      } catch (e) { toast(e.message || String(e), "err"); }
    },
  });
  async function signOut() { if (sb) await sb.auth.signOut(); WZ.owner = {}; WZ.cohost = {}; try { localStorage.removeItem("sh_owner_wiz"); localStorage.removeItem("sh_cohost_wiz"); } catch (_) {} S.user = null; S.profile = null; S.myCohost = null; S.standing = null; S.unread = 0; await loadData(); renderHeader(); go("/"); toast("Signed out"); }
  // After a successful sign-in: go to the target page (or just refresh in place when already there), then run the action that needed the account.
  let afterSignin = null;
  function finishSignin(next, resume) { const n = next || "/me"; if (n === curPath()) rerender(); else go(n); if (resume) setTimeout(resume, 80); setTimeout(() => pushPrePrompt("signin"), 900); }
  function requireUser(next, why, resume) { if (S.user) return true; openModal(el("div", {}, el("p", { class: "lead", style: "margin-top:24px" }, why || "Sign in to continue."), signinView(next))); afterSignin = resume || null; return false; }

  // ---------- Actions ----------
  async function messageCohost(c) {
    if (!requireUser(`/cohost/${c.slug}`, "Sign in or add your property first, then message this co-host.", () => messageCohost(c))) return;
    const ta = el("textarea", { name: "message", required: true, placeholder: `Hi ${(c.display_name || "").split(" ")[0] || ""}, I have a ${"4BR cabin in Lake Harmony"}…` });
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button"); b.disabled = true; try { const { data, error } = await sb.rpc("start_thread", { p_cohost_profile_id: c.id, p_listing_id: null, p_body: ta.value }); if (error) throw error; closeModal(); go(`/inbox/${data}`); toast("Message sent"); } catch (err) { toast(err.message, "err"); b.disabled = false; } } }, field("Your message", ta), el("button", { class: "btn primary lg" }, "Send"), el("div", { class: "fine" }, "They reply inside Pairhost. Your email stays private until you share it."));
    openModal(el("div", {}, el("h2", {}, `Message ${c.business_name}`), el("p", { class: "lead" }, "Tell them about the property and what you need."), f));
  }
  async function pitchListing(p, { guided = false } = {}) {
    if (!requireUser(`/property/${p.id}`, "Sign in as a co-host to pitch.", () => pitchListing(p, { guided }))) return;
    if (!S.myCohost) return openModal(el("div", {}, el("h2", {}, "Create your co-host profile first"), el("p", { class: "lead" }, "Owners see your profile with every pitch. It takes five minutes."), el("a", { class: "btn primary lg", href: "/join/cohost", onclick: closeModal }, "Create my profile")));
    if (S.myCohost.status !== "live") return openModal(el("div", {}, el("h2", {}, "Your profile is under review"), el("p", { class: "lead" }, "We verify one listing per co-host before pitches go out. Usually within one business day.")));
    const c = S.myCohost;
    if (guided) return pitchBuilder(p, c);
    const template = `Hi, I'm ${c.display_name || c.business_name} of ${c.business_name}. We ${c.hosting_style?.includes("remote-systems") ? "run remote systems" : "are hands-on and local"} ${c.years_experience > 0 ? `with ${c.years_experience} years${c.properties_managed > 0 ? ` and ${pl(c.properties_managed, "property", "properties")}` : ""}` : c.properties_managed > 0 ? `with ${pl(c.properties_managed, "property", "properties")}` : ""} in ${(c.towns || []).slice(0, 3).map(HM.townName).join(", ")}. For your ${p.title}${p.brief?.needs?.length ? ` I'd handle ${p.brief.needs.slice(0, 3).join(", ").toLowerCase()}` : ""}. Fee: ${feeText(c)}. Happy to walk the property this week.`;
    const ta = el("textarea", { name: "message", required: true, style: "min-height:160px" }, template);
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button"); b.disabled = true; try { const { data, error } = await sb.rpc("pitch_listing", { p_listing_id: p.id, p_body: ta.value }); if (error) throw error; closeModal(); go(`/inbox/${data}`); toast("Pitch sent"); } catch (err) { toast(err.message, "err"); b.disabled = false; } } },
      field("Your pitch", ta), el("button", { class: "btn primary lg" }, "Send pitch with my profile"), el("div", { class: "fine" }, c.plan === "pro" ? "Pro: unlimited pitches." : "Free plan: 3 pitches per 30 days. ", el("a", { href: "/pricing", onclick: closeModal, style: "text-decoration:underline" }, "See Pro")));
    openModal(el("div", {}, el("h2", {}, `Pitch: ${p.title}`), el("p", { class: "lead" }, "Edit the draft. The owner sees your full profile alongside it. ", el("a", { href: "#", onclick: (e) => { e.preventDefault(); pitchBuilder(p, c); }, style: "text-decoration:underline" }, "Build it step by step instead")), f));
  }
  // ---------- Leads desk: for co-hosts without a sales background ----------
  const needsOf = (p) => (p.brief?.needs || []);
  function whyFit(p, c) {
    const why = [];
    if (p.town_slug && (c.towns || []).includes(p.town_slug)) why.push(`You already serve ${HM.townName(p.town_slug)}`);
    else if (c.remote_ok) why.push("Outside your towns, but you work remotely");
    if (p.tier && (c.property_tiers || []).includes(p.tier)) why.push(`You take ${T.propertyTiers[p.tier]} homes`);
    const overlap = needsOf(p).filter((n) => (c.services || []).includes(n)); if (overlap.length) why.push(`You offer ${overlap.slice(0, 3).join(", ").toLowerCase()}`);
    if (p.switching) why.push("Owner is unhappy with their current co-host: lead with what you do differently");
    if (p.stage && p.stage !== "live") why.push("Pre-launch project: setup experience matters more than reviews");
    return why;
  }
  function leadScore(p, c) {
    let s = 0; if (p.town_slug && (c.towns || []).includes(p.town_slug)) s += 3; else if (c.remote_ok) s += 1;
    const cty = (HM.townBySlug(p.town_slug) || {}).county || p.county; if (cty && (c.towns || []).some((t) => (HM.townBySlug(t) || {}).county === cty)) s += 1;
    if (p.tier && (c.property_tiers || []).includes(p.tier)) s += 2;
    s += needsOf(p).filter((n) => (c.services || []).includes(n)).length;
    if (p.turned_on_at && Date.now() - new Date(p.turned_on_at) < 3 * 864e5) s += 1;
    return s;
  }
  const leadsFor = (c) => S.listings.filter((p) => p.status === "on" && !(S.user && p.claimed_by === S.user.id) && leadScore(p, c) > 0).sort((a, b) => leadScore(b, c) - leadScore(a, c) || new Date(b.turned_on_at || 0) - new Date(a.turned_on_at || 0));
  function pitchBuilder(p, c) {
    const place = p.town_slug ? HM.townName(p.town_slug) : (p.county || "the Poconos") + " County"; const needs = needsOf(p); const project = p.stage && p.stage !== "live";
    const s1 = el("textarea", { style: "min-height:70px" }, `Hi, I saw your ${p.bedrooms ? p.bedrooms + " BR " : ""}${(p.property_type || "home").toLowerCase()} in ${place}${needs.length ? ` and that you are looking for help with ${needs.slice(0, 3).join(", ").toLowerCase()}` : ""}.${p.switching ? " Switching co-hosts is a big step, so I will keep this short." : ""}`);
    const s2 = el("textarea", { style: "min-height:90px" }, project ? `In the first 30 days I would get the listing, pricing and house manual ready so your first guests arrive to a finished product, and I would set the launch calendar with you.` : `In the first 30 days I would ${needs.length ? `take over ${needs.slice(0, 2).join(" and ").toLowerCase()}` : "audit the listing, pricing and guest messaging"}, send you a short weekly report, and fix the one thing that is costing you the most bookings right now.`);
    const s3 = el("textarea", { style: "min-height:70px" }, `I am ${c.display_name || c.business_name} of ${c.business_name}. I ${c.properties_managed > 0 ? `run ${pl(c.properties_managed, "property", "properties")} in` : "co-host in"} ${(c.towns || []).slice(0, 3).map(HM.townName).join(", ") || "the Poconos"}${c.years_experience > 0 ? ` and have ${c.years_experience} years in this` : ""}${ownerRating(c) ? `, rated ${ownerRating(c).avg.toFixed(2)} by owners` : ""}. Fee: ${feeText(c)}. Could we talk for 15 minutes this week? I can also walk the property.`);
    const preview = el("div", { class: "note", style: "white-space:pre-wrap;font-size:14px" }); const build = () => [s1.value, s2.value, s3.value].map((x) => x.trim()).filter(Boolean).join("\n\n"); const upd = () => (preview.textContent = build()); [s1, s2, s3].forEach((t) => (t.oninput = upd)); upd();
    const tip = (t) => el("span", { class: "fine", style: "display:block;margin-top:4px" }, t);
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button[type=submit]"); b.disabled = true; try { const { data, error } = await sb.rpc("pitch_listing", { p_listing_id: p.id, p_body: build() }); if (error) throw error; closeModal(); track("pitch_sent", { guided: true }); go(`/inbox/${data}`); toast("Pitch sent. Follow up in 3 days if you hear nothing."); } catch (err) { toast(err.message, "err"); b.disabled = false; } } },
      el("div", { class: "steps-list" },
        el("label", {}, el("b", {}, "1. Start with their situation, not yours"), s1, tip("Owners skim. The first line should prove you read their brief.")),
        el("label", {}, el("b", {}, "2. What you would do in the first 30 days"), s2, tip("One or two concrete actions beat a list of services. Numbers help: response time, occupancy goals, a weekly report.")),
        el("label", {}, el("b", {}, "3. Proof, fee, and one easy next step"), s3, tip("Ask for a 15-minute call or a property walk, never 'let me know'."))),
      el("b", { style: "font-size:13px" }, "Preview"), preview,
      el("button", { class: "btn primary lg", type: "submit" }, "Send pitch with my profile"),
      el("div", { class: "fine" }, c.plan === "pro" ? "Pro: unlimited pitches." : "Free plan: 3 pitches per 30 days. ", el("a", { href: "/pricing", onclick: closeModal, style: "text-decoration:underline" }, "See Pro")));
    openModal(el("div", {}, el("h2", {}, "Build your pitch"), el("p", { class: "lead" }, p.title), f));
  }
  async function viewLeads() {
    if (!S.user) return el("div", { class: "wrap board" }, el("div", { class: "modal", style: "margin:40px auto;box-shadow:none;border:1px solid var(--line)" }, signinView("/leads")));
    const c = S.myCohost; const main = el("div", { class: "wrap board" });
    main.append(el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, "Leads desk"), el("p", {}, "Every owner seeking a co-host who matches your towns and tiers, ranked by fit, with your next move spelled out.")), el("div", { style: "display:flex;gap:8px" }, el("a", { class: "btn", href: "/me" }, "Dashboard"), el("a", { class: "btn", href: "/inbox" }, "Inbox"))));
    if (!c) { main.append(el("div", { class: "tile" }, el("p", {}, "Create your co-host profile first. Leads are matched to the towns, tiers and services on it."), el("a", { class: "btn primary", href: "/join/cohost" }, "Create my profile"))); return main; }
    if (c.status !== "live") { main.append(el("div", { class: "tile" }, el("p", {}, "Your profile is under review. Leads unlock the moment it goes live, usually within one business day."))); return main; }
    pushPrePrompt("leads");
    markLeadsSeen();
    main.append(el("div", { class: "coach" }, el("b", {}, "How to work a lead when sales is not your thing"), el("ol", {},
      el("li", {}, "Pitch within a day of a listing turning On. The first three pitches get most of the replies."),
      el("li", {}, "Open with their problem, then one thing you would do in the first 30 days, then one easy next step. The builder does this for you."),
      el("li", {}, "Follow up once after 3 days with something useful, like a pricing observation. Then let it go; there is always a new lead tomorrow."),
      el("li", {}, "Ask every happy owner for a review. Reviews do the selling for you."))));
    main.append(await pitchStatsTile());
    const leads = leadsFor(c);
    const [{ data: pitches }, { data: msgs }] = await Promise.all([sb.from("pitches").select("listing_id, thread_id, created_at").eq("cohost_profile_id", c.id), sb.from("messages").select("thread_id, sender_id, created_at").order("created_at", { ascending: false })]);
    const lastByThread = {}; (msgs || []).forEach((m) => { if (!lastByThread[m.thread_id]) lastByThread[m.thread_id] = m; });
    const pitched = Object.fromEntries((pitches || []).map((x) => [x.listing_id, x]));
    const due = [], waiting = [], fresh = [];
    leads.forEach((p) => { const pt = pitched[p.id]; if (!pt) return fresh.push(p); const last = lastByThread[pt.thread_id]; if (last && last.sender_id !== S.user.id) return waiting.push({ p, pt, replied: true }); const days = (Date.now() - new Date((last || pt).created_at)) / 864e5; (days >= 3 ? due : waiting).push({ p, pt, days }); });
    const leadCard = (p, extra) => el("div", { class: "post lead" }, el("div", { class: "top" }, el("h3", {}, el("a", { href: `/property/${p.id}` }, p.title)), el("span", { class: "m" }, `fit ${leadScore(p, c)} · ${ago(p.turned_on_at)}`)),
      el("div", { class: "m" }, `${placeText(p)} · ${T.propertyTiers[p.tier] || ""}${(() => { const d = p.town_slug ? driveNote(c, p.town_slug) : null; return d && d !== "serves this town" ? " · " + d : ""; })()}${needsOf(p).length ? " · needs " + needsOf(p).slice(0, 3).join(", ").toLowerCase() : ""}${p.switching ? " · switching co-hosts" : ""}${soldRecent(p) ? " · new owner, " + soldLabel(p).toLowerCase() : ""}${isPrivateView(p) ? " · 🔒 private" : ""}`),
      el("ul", { class: "why" }, whyFit(p, c).map((w) => el("li", {}, w))), extra);
    const followUp = (p, pt) => el("button", { class: "btn primary", onclick: async () => { const body = `Hi again. Following up on my note about your ${p.bedrooms ? p.bedrooms + " BR " : ""}in ${placeText(p)}. One quick observation: ${(p.occupancy != null && p.occupancy < 0.5) ? `at ${pct(p.occupancy)} occupancy there is room to lift bookings with sharper midweek pricing` : "homes like yours in this market do best with 24-hour guest response and a tight turnover checklist"}. Happy to share what I would do first on a 15-minute call this week.`; const { error } = await sb.rpc("send_message", { p_thread_id: pt.thread_id, p_body: body }); if (error) return toast(error.message, "err"); track("followup_sent"); toast("Follow-up sent"); go(`/inbox/${pt.thread_id}`); } }, "Send follow-up");
    const sec = (title, items, empty) => main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, title), el("span", { class: "count" }, items.length)), items.length ? el("div", { class: "posts" }, items) : el("div", { class: "tile" }, el("p", {}, empty))));
    sec("Follow up today", due.map(({ p, pt, days }) => leadCard(p, el("div", { class: "ft" }, el("span", {}, `You pitched ${Math.floor(days)} days ago, no reply yet`), el("div", { style: "display:flex;gap:6px" }, el("a", { class: "btn", href: `/inbox/${pt.thread_id}` }, "Open"), followUp(p, pt))))), "Nothing due. Pitches you sent in the last 3 days are below.");
    sec("New leads", fresh.map((p) => leadCard(p, el("div", { class: "ft" }, el("span", {}, isPrivateView(p) ? "Owner is searching privately" : "Not pitched yet"), el("div", { style: "display:flex;gap:6px" }, el("button", { class: "btn", onclick: () => pitchListing(p) }, "Quick pitch"), el("button", { class: "btn primary", onclick: () => pitchListing(p, { guided: true }) }, "Build my pitch"))))), "No new matches right now. Widen your towns or tiers on your profile, or save a search to be emailed when one appears.");
    sec("Waiting on the owner", waiting.map(({ p, pt, replied }) => leadCard(p, el("div", { class: "ft" }, el("span", {}, replied ? "Owner replied: your move" : "Pitched, give it 3 days"), el("a", { class: "btn" + (replied ? " primary" : ""), href: `/inbox/${pt.thread_id}` }, replied ? "Reply now" : "Open")))), "No open pitches.");
    return main;
  }
  async function claimListing(p) {
    if (!requireUser(`/property/${p.id}`, "Sign in to claim this property.", () => claimListing(p))) return;
    try {
      const { data: claim, error } = await sb.from("claims").insert({ listing_id: p.id, user_id: S.user.id, method: "description_code" }).select().single();
      if (error) throw error;
      openModal(claimInstructions(claim, p));
    } catch (e) { toast(e.message, "err"); }
  }
  function claimInstructions(claim, p) {
    const status = el("div", { class: "fine", style: "min-height:18px" });
    return el("div", {}, el("h2", {}, "Prove you own it"), el("p", { class: "lead" }, "Paste this code anywhere in your listing description on Airbnb, Vrbo or Booking.com, save, then click Check. Direct-booking site? Put it on the property page or write to support@pairhost.co and a person verifies it. You can remove it after we verify."),
      el("div", { class: "code" }, claim.code),
      el("ol", { style: "font-size:14px;color:#444;padding-left:20px" }, el("li", {}, "Open your listing on the Airbnb, Vrbo or Booking.com host dashboard, or your own site's editor."), el("li", {}, "Edit the description and paste the code at the end."), el("li", {}, "Save, wait a minute, then click Check now."), el("li", {}, "Listings Cathleen has checked get a Listing checked badge, and you can switch On/Off from your dashboard.")),
      p.url ? null : el("p", { class: "fine", style: "text-align:left;color:#b45309" }, "This listing has no public URL on file yet. Add it from your dashboard before checking."),
      el("button", { class: "btn primary lg", onclick: async (e) => { e.target.disabled = true; status.textContent = "Checking the public page…"; try { const { data, error } = await sb.functions.invoke("verify-claim", { body: { claim_id: claim.id } }); if (error) throw error; if (data.ok) { status.textContent = "Verified. The listing is yours."; await loadData(); setTimeout(() => { closeModal(); go("/me"); }, 900); } else status.textContent = `Not yet: ${data.reason || data.status}. Give it a minute and try again.`; } catch (err) { status.textContent = err.message || String(err); } e.target.disabled = false; } }, "Check now"), status,
      el("div", { class: "fine" }, "Code expires in 14 days. You can find it again in your dashboard."));
  }
  // Reviews: an owner with a thread reviews at once (verified_thread = true). Anyone else signed in can review a co-host
  // they worked with outside Pairhost; that goes through submit_outside_review, stays pending and is hidden until an admin approves it.
  async function openReview(c) {
    if (!sb) return toast("Reviews need a connection.", "err");
    if (!requireUser(curPath(), "Sign in to review a co-host.", () => openReview(c))) return;
    if (c.user_id && c.user_id === S.user.id) return toast("You cannot review your own profile.", "err");
    const [{ data: th }, { data: mine }] = await Promise.all([
      sb.from("threads").select("id").eq("cohost_profile_id", c.id).eq("owner_user_id", S.user.id).limit(1),
      sb.from("cohost_reviews").select("id, status").eq("cohost_profile_id", c.id).eq("owner_user_id", S.user.id).limit(1)]);
    if (mine && mine.length) return openModal(el("div", {}, el("h2", {}, `Review ${c.business_name}`), el("p", { class: "lead" }, mine[0].status === "pending" ? "Thanks. Your review is waiting for Cathleen to approve it." : mine[0].status === "rejected" ? "This review was not approved." : "You have already reviewed this co-host.")));
    const onPairhost = !!(th && th.length);
    const stars = el("select", { name: "rating" }, [5, 4, 3, 2, 1].map((n) => el("option", { value: n }, "★".repeat(n) + " " + n)));
    const ta = el("textarea", { name: "body", required: true, minlength: 10, maxlength: 2000, placeholder: "What was it like working with them? Be specific." });
    const town = townSelect("property_town", "", { any: "Choose a town", required: true });
    const months = el("input", { type: "number", name: "months", min: 1, max: 240, placeholder: "e.g. 8" });
    const f = el("form", { class: "form", onsubmit: async (e) => {
      e.preventDefault(); const b = f.querySelector("button.primary"); b.disabled = true;
      const { error } = onPairhost
        ? await sb.from("cohost_reviews").insert({ cohost_profile_id: c.id, owner_user_id: S.user.id, owner_name: shortName(S.profile?.full_name) || "Owner", rating: +stars.value, body: ta.value })
        : await sb.rpc("submit_outside_review", { p_cohost_profile_id: c.id, p_rating: +stars.value, p_body: ta.value, p_property_town: town.value, p_months: months.value ? +months.value : null });
      if (error) { b.disabled = false; return toast(error.message, "err"); }
      closeModal(); track("review", { cohost: c.slug, outside: !onPairhost });
      if (onPairhost) { await loadData(); rerender(); toast("Review posted"); } else toast("Thanks. Cathleen reads every review before it appears.");
    } }, field("Rating", stars), field("Your review", ta),
      onPairhost ? null : [field("Property town", town, "Used only so Cathleen can check the review. It is never shown."), field("Months worked together (optional)", months)],
      el("button", { class: "btn primary lg" }, onPairhost ? "Post review" : "Send for approval"),
      el("div", { class: "fine" }, onPairhost ? "You messaged this co-host on Pairhost, so your review posts at once as \"Reviewed after working together on Pairhost\". One review per owner. Only your first name and last initial show." : "Worked with them outside Pairhost? Cathleen approves it first, then it shows as \"Reviewed by a past client\". Only your first name and last initial show; never your property. One review per owner."));
    openModal(el("div", {}, el("h2", {}, `Review ${c.business_name}`), f));
  }
  function reviewPicker() {
    const list = el("div", { class: "posts", style: "grid-template-columns:1fr;margin-top:12px;max-height:50vh;overflow:auto" });
    const pool = S.cohosts.filter((c) => c.status === "live" && !isSeeded(c)).sort((a, b) => (a.business_name || "").localeCompare(b.business_name || ""));
    const draw = (q) => { list.innerHTML = ""; const m = pool.filter((c) => !q || `${c.business_name} ${c.display_name || ""}`.toLowerCase().includes(q.toLowerCase())).slice(0, 30); ([].concat(m.length ? m.map((c) => el("button", { class: "btn", style: "justify-content:flex-start;text-align:left", onclick: () => { closeModal(); openReview(c); } }, c.business_name, el("span", { class: "fine", style: "margin-left:8px" }, (c.towns || []).slice(0, 2).map(HM.townName).join(" · ")))) : [el("p", { class: "fine" }, "No co-host found. Check the spelling, or search by the business name.")])).forEach((n) => list.append(n)); };
    const q = el("input", { type: "search", placeholder: "Search by co-host or business name", "aria-label": "Search co-hosts", oninput: () => draw(q.value.trim()) });
    draw("");
    openModal(el("div", {}, el("h2", {}, "Leave a review"), el("p", { class: "lead" }, "Find the co-host you worked with. Reviews of co-hosts you worked with outside Pairhost are approved by Cathleen before they appear."), q, list));
  }
  async function saveSearch(kind) {
    if (!requireUser(curPath(), "Sign in to save a search and get a morning digest.", () => saveSearch(kind))) return;
    const { error } = await sb.from("saved_searches").insert({ user_id: S.user.id, kind, filters: kind === "listings" ? PF : F });
    toast(error ? error.message : "Saved. Digest arrives mornings at 7am once email is live.", error ? "err" : "ok");
  }
  async function toggleListing(p) {
    const on = p.status !== "on";
    const { error } = await sb.from("listings").update({ status: on ? "on" : "off", turned_on_at: on ? new Date().toISOString() : p.turned_on_at }).eq("id", p.id);
    if (error) return toast(error.message, "err");
    await loadData(); rerender(); toast(on ? "Listing is On. Co-hosts in your town can now see and pitch it." : "Listing is Off.");
  }

  // ---------- Wizards ----------
  // Only answers are saved: never the password (kept in memory for the Account step), never file objects.
  const saveWz = (k) => { try { if (S.user && !WZ[k].done) WZ[k].uid = S.user.id; const { password, ...rest } = WZ[k]; localStorage.setItem(`sh_${k}_wiz`, JSON.stringify(rest)); } catch (_) {} };
  const loadWz = (k) => { try { return JSON.parse(localStorage.getItem(`sh_${k}_wiz`) || "{}"); } catch (_) { return {}; } };
  const WZ = { owner: loadWz("owner"), cohost: loadWz("cohost") };
  const WZ_SEEN = {}; // per page load: the "continue or start over" choice has been shown for this wizard
  const NEED_ACCOUNT = "Create your account or sign in to submit. Your answers are saved.";
  const wzHasDraft = (d, skip = []) => Object.keys(d).some((k) => !["step", "uid", "prefilled", "done", ...skip].includes(k) && d[k] != null && d[k] !== "" && !(Array.isArray(d[k]) && !d[k].length));
  const wzClear = (k) => { Object.keys(WZ[k]).forEach((x) => delete WZ[k][x]); saveWz(k); };
  // A saved draft that belongs to another (or no longer any) account is dropped. Needs S.loaded: before that S.user is not known yet.
  const wzOwned = (k) => { if (S.loaded && WZ[k].uid && WZ[k].uid !== S.user?.id) wzClear(k); };
  function wzResumeCard(k, title, noun) {
    const d = WZ[k], name = d.business_name || d.title || "";
    return el("div", { class: "wrap wizard" }, el("h1", {}, title), el("div", { class: "tile" }, el("h3", {}, "Welcome back"), el("p", {}, `You have a ${noun} in progress on this device${name ? ": " + name : ""}.`),
      el("div", { class: "row-btns" }, el("button", { class: "btn primary lg", type: "button", onclick: () => { WZ_SEEN[k] = true; render(); } }, "Continue where you left off"), el("button", { class: "btn lg", type: "button", onclick: () => { wzClear(k); WZ_SEEN[k] = true; render(); } }, "Start over"))));
  }
  try { delete WZ.owner.password; delete WZ.cohost.password; localStorage.setItem("sh_owner_wiz", JSON.stringify(WZ.owner)); localStorage.setItem("sh_cohost_wiz", JSON.stringify(WZ.cohost)); } catch (_) {} // scrub passwords saved by older builds
  // Back keeps whatever was typed on the current step.
  const stepBack = (key, to, form) => {
    try {
      const o = readForm(form);
      if (key === "cohost" && "pf_title_0" in o) { // step 4 renders from portfolio/references, not from the raw field names
        const old = WZ.cohost.portfolio || [];
        o.portfolio = [0, 1, 2].map((k) => ({ title: o[`pf_title_${k}`] || "", url: o[`pf_url_${k}`] || null, platform: o[`pf_platform_${k}`] || null, bedrooms: +o[`pf_bed_${k}`] || null, tier: o[`pf_tier_${k}`], rating: +o[`pf_rating_${k}`] || null, review_count: +o[`pf_reviews_${k}`] || null, photo: (old[k] || {}).photo || null }));
        o.references = [0, 1].map((k) => ({ name: o[`ref_name_${k}`] || "", email: o[`ref_email_${k}`] || "", property: o[`ref_property_${k}`] || "" }));
      }
      Object.assign(WZ[key], o);
    } catch (_) {}
    WZ[key].step = to; saveWz(key); render();
  };
  const field = (label, input, hint) => el("label", {}, label, input, hint ? el("span", { class: "hint" }, hint) : null);
  // items: strings, or [value, label] pairs
  const checks = (name, items, selected = []) => el("div", { class: "checks" }, items.map((s) => { const [v, l] = Array.isArray(s) ? s : [s, s]; return el("label", {}, el("input", { type: "checkbox", name, value: v, checked: selected.includes(v) }), l); }));
  const radios = (name, items, selected) => el("div", { class: "checks" }, items.map(([v, l]) => el("label", {}, el("input", { type: "radio", name, value: v, checked: selected === v, required: true }), l)));
  function readForm(f) { const o = {}; new FormData(f).forEach((v, k) => { if (v instanceof File) return; if (k in o) o[k] = [].concat(o[k], v); else o[k] = v; }); f.querySelectorAll("input[type=checkbox]").forEach((c) => { if (!(c.name in o)) o[c.name] = []; else if (!Array.isArray(o[c.name])) o[c.name] = [o[c.name]]; }); return o; }
  function wizardForm() { const f = el("form", { class: "form card-form" }); const nativeAppend = f.append.bind(f); f.append = (...kids) => nativeAppend(...kids.flat(Infinity).filter((k) => k !== null && k !== undefined && k !== false)); return f; }
  function stepper(steps, i) { return el("div", { class: "stepper" }, steps.map((s, j) => el("div", { class: "stp" + (j < i ? " done" : j === i ? " cur" : "") }, el("span", { class: "n" }, j < i ? "✓" : j + 1), el("span", { class: "l" }, s)))); }
  // ---------- Marketing contacts (migration 0022, docs/11_marketing_contacts.md) ----------
  const MK_EMAIL_TEXT = "Send me Pairhost tips and Poconos market updates by email";
  const MK_SMS_TEXT = "Text me about new leads or quotes";
  const HEARD = ["Facebook group", "Instagram or TikTok", "Google search", "A friend or referral", "Cathleen or Discovered In Travels", "Real estate agent or attorney", "Other"];
  const ticked = (v) => Array.isArray(v) ? v.length > 0 : !!v;
  function readTouch() { try { return JSON.parse(localStorage.getItem("sh_touch") || "null") || {}; } catch (_) { return {}; } }
  // First touch only: the first visit's UTM tags, outside referrer, landing path and ?ref slug stay in this browser until sign-up.
  function captureTouch() {
    try {
      if (localStorage.getItem("sh_touch")) return;
      const q = new URLSearchParams(location.search); let ref = document.referrer || "";
      try { if (ref && new URL(ref).hostname.replace(/^www\./, "") === location.hostname.replace(/^www\./, "")) ref = ""; } catch (_) { ref = ""; }
      const v = (k) => (q.get(k) || "").slice(0, 200) || null; const slug = (q.get("ref") || "").toLowerCase();
      localStorage.setItem("sh_touch", JSON.stringify({ utm_source: v("utm_source"), utm_medium: v("utm_medium"), utm_campaign: v("utm_campaign"), referrer: ref.slice(0, 500) || null, landing_path: location.pathname.slice(0, 300), ref_slug: /^[a-z0-9-]{3,80}$/.test(slug) ? slug : null }));
    } catch (_) {}
  }
  const usPhone = (v) => { const g = String(v || "").replace(/\D/g, ""); const n = g.length === 11 && g[0] === "1" ? g.slice(1) : g; return /^[2-9]\d{2}[2-9]\d{6}$/.test(n) ? "+1" + n : null; };
  function mkMeta(d) {
    const phone = (d.mk_phone || d.phone || "").trim();
    return { ...readTouch(), source: d.heard || null, phone: phone || null, email_opt_in: false, email_text: null, sms_opt_in: false, sms_text: null };
  }
  // The sign-up block shared by both wizards and the claim dialog. Both boxes start unticked.
  function consentFields(d, o = {}) {
    return el("div", { class: "mk-consent", style: "display:grid;gap:10px;margin:14px 0 6px;text-align:left" },
      field("How did you hear about Pairhost? (optional)", el("select", { name: "heard" }, el("option", { value: "" }, "Choose one"), HEARD.map((h) => el("option", { value: h, selected: d.heard === h }, h)))),
      o.noPhone ? null : field("Mobile phone (optional)", el("input", { type: "tel", name: "mk_phone", autocomplete: "tel", placeholder: "Only used to reach you about your account", value: d.mk_phone || "" })),
      el("div", { class: "fine", style: "text-align:left" }, "Optional. We never sell or share your details. ", el("a", { href: "/privacy", style: "text-decoration:underline" }, "Privacy")));
  }
  async function saveContact(d) { try { if (sb && S.user) { const { data } = await sb.rpc("claim_my_contact", { mk: mkMeta(d) }); S.contact = data || null; } } catch (_) {} }
  async function ensureAccount(d, role) {
    if (S.user) { await saveContact(d); return true; }
    const { data, error } = await sb.auth.signUp({ email: d.email, password: d.password, options: { data: { full_name: d.full_name, role, mk: mkMeta(d) } } });
    if (error) { if (/already registered/i.test(error.message)) { const { error: e2 } = await sb.auth.signInWithPassword({ email: d.email, password: d.password }); if (e2) throw new Error("That email already has an account and the password did not match. Sign in instead."); } else throw error; }
    if (data && data.user && !data.session) throw new Error("Check your email to confirm your account, then come back to this page. Your answers are saved.");
    await loadMe(); await saveContact(d); delete d.password; return true;
  }
  const refNote = () => { const r = pendingRef(); if (!r) return null; const n = el("div", { class: "note", style: "font-size:13px;margin-bottom:12px" }, "Referred by a Pairhost co-host. They will see that you joined, nothing else."); if (sb) sb.rpc("referrer_name", { p_slug: r.slug }).then(({ data }) => { if (data) n.textContent = `Referred by ${data}. They will see that you joined, nothing else. You still choose who you work with.`; }); return n; };
  const cathleenNote = () => el("p", { class: "fine", style: "text-align:left;margin:0 0 12px" }, el("b", {}, "Cathleen Cataldo"), ", Pairhost's founder and a Poconos co-host herself, approves every co-host by hand and reads every private search.");
  const accountStep = (d) => S.user ? el("div", {}, el("div", { class: "note" }, `Signed in as ${S.user.email}.`), consentFields(d)) : el("div", {}, refNote(), cathleenNote(), appleButton(curPath()), field("Your name", el("input", { name: "full_name", required: true, value: d.full_name || "" })), el("div", { class: "two" }, field("Email", el("input", { type: "email", name: "email", required: true, value: d.email || "" })), field("Password", el("input", { type: "password", name: "password", required: true, minlength: 8, placeholder: "8+ characters" }))), consentFields(d), el("div", { class: "fine", style: "text-align:left" }, "Already have an account? ", el("a", { href: "#", style: "text-decoration:underline", onclick: (e) => { e.preventDefault(); openModal(signinView(curPath())); } }, "Sign in")));

  const flag = (v) => v === "on" || v === true || (Array.isArray(v) && v.includes("on"));
  let DIR = null; // live co-host directory for the "hide from" picker
  async function cohostDirectory() { if (DIR) return DIR; if (!sb) return (DIR = S.cohosts.map((c) => ({ id: c.id, business_name: c.business_name, towns: c.towns }))); const { data } = await sb.rpc("cohost_directory"); return (DIR = data || []); }
  // Privacy controls shared by the owner wizard and the dashboard "Privacy" modal.
  function privacyFields(d, form) {
    const hidden = [].concat(d.hidden_cohost_ids || []);
    const list = el("div", { class: "checks", style: "max-height:180px;overflow:auto" }, el("span", { class: "fine" }, "Loading co-hosts…"));
    const search = el("input", { placeholder: "Search by business name…", oninput: () => { const q = search.value.toLowerCase(); list.querySelectorAll("label").forEach((l) => (l.style.display = l.textContent.toLowerCase().includes(q) ? "" : "none")); } });
    cohostDirectory().then((dir) => { list.innerHTML = ""; if (!dir.length) return list.append(el("span", { class: "fine" }, "No live co-hosts yet.")); dir.forEach((c) => list.append(el("label", {}, el("input", { type: "checkbox", name: "hidden_cohost_ids", value: c.id, checked: hidden.includes(c.id) }), ` ${c.business_name}`, el("span", { class: "fine" }, (c.towns || []).slice(0, 2).map(HM.townName).join(", "))))); });
    return el("div", { class: "note", style: "display:grid;gap:12px" },
      el("label", { style: "display:flex;gap:10px;align-items:flex-start;font-weight:600" }, el("input", { type: "checkbox", name: "private_search", checked: flag(d.private_search) || d.switching === "yes", style: "margin-top:4px" }), el("span", {}, "Search privately", el("span", { class: "fine", style: "display:block;font-weight:400" }, "Co-hosts see an anonymous card: bedrooms, area, rounded numbers and your brief. No title, link, photos, reviews or name. You reveal the property to one co-host at a time, inside the conversation."))),
      field("Show my location as", radios("location_precision", [["town", "Town"], ["county", "County only"]], d.location_precision || "town")),
      field("Hide this search from specific co-hosts", el("div", {}, search, list), "Your current co-host, or anyone who should never see it. They cannot find, pitch or message this listing."));
  }
  function editPrivacy(p) {
    const d = { private_search: p.private_search, location_precision: p.location_precision, hidden_cohost_ids: p.hidden_cohost_ids || [], switching: p.switching ? "yes" : "no" };
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const o = readForm(f); const { error } = await sb.from("listings").update({ private_search: flag(o.private_search), location_precision: o.location_precision || "town", hidden_cohost_ids: [].concat(o.hidden_cohost_ids || []) }).eq("id", p.id); if (error) return toast(error.message, "err"); closeModal(); await loadData(); rerender(); toast("Privacy updated"); } },
      privacyFields(d, null), el("button", { class: "btn primary lg" }, "Save"));
    openModal(el("div", {}, el("h2", {}, "Privacy"), el("p", { class: "lead" }, p.title), f));
  }
  // Publishes the owner's listing from the wizard answers (both the normal flow and the two-minute private start).
  async function publishOwnerListing(d) {
    if (!sb || !S.user) throw new Error(NEED_ACCOUNT);
    const stage = d.stage || "live"; const url = stage === "live" ? d.url : null;
    const ext = url ? (url.match(/rooms\/(\d+)/) || url.match(/\/(\d{6,})/) || [])[1] : null;
    const autoTitle = `${d.bedrooms ? d.bedrooms + " BR " : ""}${d.property_type || "Home"} in ${HM.townName(d.town_slug)}`;
    const row = { platform: d.platform && PLATFORM[d.platform] ? d.platform : (platformOf(url) || "airbnb"), blocked_names: [].concat(d.blocked_names || []).filter(Boolean), external_id: ext ? ext : `owner-${S.user.id.slice(0, 8)}-${Date.now()}`, url, title: (d.title || "").trim() || autoTitle, town_slug: d.town_slug, county: (HM.townBySlug(d.town_slug) || {}).county, property_type: d.property_type || "House", bedrooms: +d.bedrooms || null, bathrooms: +d.bathrooms || null, sleeps: +d.sleeps || null, tier: d.tier || "mid-range", revenue_ltm: +d.revenue_ltm || null, occupancy: d.occupancy_pct ? +d.occupancy_pct / 100 : null, adr: +d.adr || null, data_source: "manual", data_as_of: d.revenue_ltm ? new Date().toISOString().slice(0, 10) : null, status: d.status || "on", turned_on_at: (d.status || "on") === "on" ? new Date().toISOString() : null, claimed_by: S.user.id, claimed_at: new Date().toISOString(), stage, target_launch: d.target_launch || null, address_area: d.address_area || null, budget_note: d.budget_note || null, current_management: d.switching === "yes" ? "co-host" : stage === "live" ? "self" : "unknown", brief: { needs: [].concat(d.needs || []), start_date: d.start_date || null, fee_preference: d.fee_preference || "any", notes: (d.notes || "").trim() || (d.mode === "private" ? `Switching co-hosts. Looking quietly for a better fit in ${HM.townName(d.town_slug)}; details in the conversation.` : `Looking for quotes from co-hosts who know ${HM.townName(d.town_slug)}.`) }, hue: Math.floor(Math.random() * 360), photos: Array.isArray(d.photos) ? d.photos : [], switching: d.switching === "yes", private_search: flag(d.private_search), location_precision: d.location_precision || "town", hidden_cohost_ids: [].concat(d.hidden_cohost_ids || []).filter((x) => typeof x === "string" && x), street_address: (d.street_address || "").trim() || null, pain_points: (d.pain_points || "").trim() || null, property_link: d.property_link || null, no_property_link: !!d.no_property_link, plans: d.plans || {}, form_kind: d.form_kind || null };
    // A live listing may already sit in the pre-listed feed. Claim that row instead of failing on the unique key.
    if (ext) {
      const { data: dup } = await sb.from("listings_feed").select("id, claimed_by, title").eq("platform", row.platform).eq("external_id", ext).maybeSingle();
      if (dup) {
        if (dup.claimed_by && dup.claimed_by === S.user.id) throw new Error("That listing is already in your dashboard. Open it there to turn quotes on.");
        if (dup.claimed_by) throw new Error("That listing is already claimed by another account. If it is yours, write to support and we will sort it out.");
        const { data: claim, error: ce } = await sb.from("claims").insert({ listing_id: dup.id, user_id: S.user.id, method: "description_code" }).select().single(); if (ce) throw ce;
        d.listing_id = dup.id; d.claim = claim; d.claimed_existing = true; d.pending_brief = row.brief;
        track("listing_claim_from_wizard", { town: d.town_slug }); await loadData(); return;
      }
    }
    d.claimed_existing = false;
    const { data: listing, error } = await sb.from("listings").insert(row).select().single(); if (error) throw error;
    track("listing_published", { stage, town: d.town_slug });
    d.listing_id = listing.id;
    if (url) { const { data: claim } = await sb.from("claims").insert({ listing_id: listing.id, user_id: S.user.id, method: "description_code" }).select().single(); d.claim = claim; }
    await loadData();
  }
  const OWNER_META = ["ostep", "mode", "switching", "private_search", "live", "stage", "location_precision", "listing_id"]; // set by mode and screen, not typed by the visitor
  function viewJoinOwner() {
    if (new URLSearchParams(location.search).get("mode") !== "private" && !(WZ.owner || {}).listing_id) return viewQuoteOne();
    if (!S.loaded) return el("div", { class: "wrap wizard" }, el("h1", {}, "Get quotes from Poconos co-hosts"), el("p", { class: "sub" }, "Loading…"));
    wzOwned("owner"); const d = WZ.owner;
    const wantPrivate = new URLSearchParams(location.search).get("mode") === "private";
    if (!d.listing_id && wantPrivate !== (d.mode === "private")) { Object.assign(d, wantPrivate ? { mode: "private", switching: "yes", private_search: "on", live: d.stage && d.stage !== "live" ? "no" : "yes" } : { mode: "", switching: "no", private_search: "", live: "" }); saveWz("owner"); }
    const priv = d.mode === "private"; const i = d.listing_id && d.step >= 1 ? 1 : 0;
    // A saved draft gets "Continue or start over". Not when the visitor has just come back signed in from Apple with an unstamped draft: that is the same person carrying on.
    if (i === 0 && !WZ_SEEN.owner && wzHasDraft(d, OWNER_META) && !(S.user && !d.uid)) return wzResumeCard("owner", priv ? "Switching co-hosts? Search quietly." : "Launching a new property? Find your co-host", "quote request");
    WZ_SEEN.owner = true;
    if (priv) setMeta("Switching co-hosts? Search quietly · Pairhost", "Compare vetted Poconos co-hosts without your current one finding out: town, bedrooms and who must not see it. Two minutes, free.");
    else setMeta("Get quotes from Poconos co-hosts · Pairhost", "Launching a new property? Tell us the address, town and bedrooms. Vetted Poconos co-hosts pitch you with their fees and a plan. Free, and you can search privately.");
    const setMode = (m) => { Object.assign(d, m === "private" ? { mode: "private", switching: "yes", private_search: "on", live: d.stage && d.stage !== "live" ? "no" : "yes" } : { mode: "", switching: "no", private_search: "", live: "" }); saveWz("owner"); history.replaceState(history.state, "", m === "private" ? "/join/owner?mode=private" : "/join/owner"); render(); };
    const wrap = el("div", { class: "wrap wizard owq" }, el("h1", {}, priv ? "Switching co-hosts? Search quietly." : "Launching a new property? Find your co-host"),
      el("p", { class: "sub" }, priv ? "Address, town and bedrooms, plus who must not see it. Co-hosts get an anonymous card, your current co-host is blocked by name, and Pairhost will pair you with a vetted co-host within 48 hours. Free." : "I own, am converting, am building or am refreshing a rental. Tell us the address, the town and the size. Vetted co-hosts pitch you with their fees and a plan. Free, and you can search privately."),
      i === 0 ? el("div", { class: "row-btns", style: "margin:0 0 16px" }, el("button", { class: priv ? "btn" : "btn primary", type: "button", onclick: () => priv && setMode("new") }, "New property, find a co-host"), el("button", { class: priv ? "btn primary" : "btn", type: "button", onclick: () => !priv && setMode("private") }, "Switching, anonymously")) : null);
    const form = wizardForm();
    if (i === 0) {
      funnel("quote_form_view", { mode: priv ? "private" : "new" });
      if (!d.live) d.live = d.stage && d.stage !== "live" ? "no" : priv ? "yes" : "";
      // Three screens on a phone (property, plans, account), one page on a desktop. The account block comes last and only for signed-out visitors.
      const LABELS = S.user ? ["Your property", "Your plans"] : ["Your property", "Your plans", "Your account"], N = LABELS.length;
      let cur = Math.min(Math.max(+d.ostep || 0, 0), N - 1);
      const isPhone = () => window.matchMedia("(max-width: 640px)").matches;
      form.classList.add("owner-form"); form.noValidate = true;
      const boxA = el("div", { style: "display:grid;gap:14px" }), boxB = el("div", { style: "display:grid;gap:14px" });
      const renderLive = (v) => { boxA.innerHTML = ""; boxB.innerHTML = "";
        if (v === "yes") {
          boxA.append(field(priv ? "Listing link (never shown to co-hosts)" : "Listing link", el("input", { name: "url", type: "url", required: true, value: d.url || "", placeholder: "https://www.airbnb.com/rooms/… or your booking site" }), priv ? "Only used to verify you own it. Co-hosts never see it." : "Co-hosts quote from the listing. On Airbnb or Vrbo we verify ownership with a code you paste in the description; for a direct-booking site, our team verifies by hand."));
          boxB.append((() => { const rev = el("input", { name: "revenue_ltm", type: "number", min: 0, required: !d.revenue_skip?.length, disabled: !!d.revenue_skip?.length, value: d.revenue_ltm || "" }); const skip = el("input", { type: "checkbox", name: "revenue_skip", value: "1", checked: ticked(d.revenue_skip), style: "margin-top:3px", onchange: () => { rev.disabled = skip.checked; rev.required = !skip.checked; if (skip.checked) rev.value = ""; } });
              return el("div", { style: "display:grid;gap:8px" }, field("Annual revenue, last 12 months ($)", rev, "Self-reported. Co-hosts see it rounded."), el("label", { style: "display:flex;gap:8px;align-items:flex-start;font-weight:400" }, skip, "I'd rather not say")); })(),
            field(priv ? "What is not working with your current co-host or manager?" : "Pain points with your current co-host or manager (skip if you run it yourself)", el("textarea", { name: "pain_points", required: priv, style: "min-height:90px", placeholder: "Slow replies, cleaning quality, pricing, fees, owner communication…" }, d.pain_points || "")));
        } else if (v === "no") {
          const inp = el("input", { name: "property_link", type: "url", required: !d.no_property_link?.length, value: d.property_link || "", placeholder: "https://www.zillow.com/… , realtor.com or trulia.com" });
          const none = el("input", { type: "checkbox", name: "no_property_link", value: "1", checked: ticked(d.no_property_link), onchange: () => { inp.required = !none.checked; inp.setCustomValidity(""); } });
          boxA.append(field("Where is it in its life?", radios("stage", [["converting", "I'm converting a home"], ["building", "I'm building new"], ["planning", "Still planning / under contract"], ["refresh", "It needs a refresh (redecorate, furnish, update)"]], d.stage && d.stage !== "live" ? d.stage : "converting")),
            el("div", { style: "display:grid;gap:8px" }, field("Zillow, Realtor.com or Trulia link (required)", inp, "Any one of the three. No listing yet? Tick the box below instead."), el("label", { style: "display:flex;gap:8px;align-items:flex-start;font-weight:400" }, none, "No listing exists for it. My address is enough.")));
          const linkMsg = () => { inp.setCustomValidity(!none.checked && !inp.value.trim() ? "Paste a Zillow, Realtor.com or Trulia link, or tick that no listing exists." : ""); }; inp.addEventListener("input", linkMsg); none.addEventListener("change", linkMsg); linkMsg();
          boxB.append(el("div", { class: "note", style: "display:grid;gap:12px" }, el("b", {}, "Your plans"),
              field("Renovations (optional)", el("textarea", { name: "plan_renovations", style: "min-height:70px", placeholder: "What is being renovated or furnished, and when" }, d.plan_renovations || "")),
              field("Budget (optional)", el("input", { name: "plan_budget", value: d.plan_budget || "", placeholder: "About $25k for furnishing and a hot tub" })),
              field("Adding bedrooms or amenities? (optional)", el("input", { name: "plan_additions", value: d.plan_additions || "", placeholder: "A loft bedroom, hot tub, game room" }))),
            field("Target first-guest date (optional)", el("input", { name: "target_launch", value: d.target_launch || "", placeholder: "Memorial Day 2027" })));
        } };
      const lr = radios("live", [["yes", "Live on Airbnb, Vrbo, Booking.com or my own site"], ["no", "Not live yet"]], d.live); lr.onchange = (e) => renderLive(e.target.value); renderLive(d.live);
      const blockBox = priv ? (() => { const names = [...(d.hidden_cohost_ids || [])].map((id) => (S.cohosts.find((c) => c.id === id) || {}).business_name).filter(Boolean).concat(d.blocked_names || []); const inp = el("input", { name: "block_names", list: "cohost-names", value: names.join(", "), placeholder: "Business or person, comma-separated" }); const dl = el("datalist", { id: "cohost-names" }, S.cohosts.filter((c) => c.status === "live").map((c) => el("option", { value: c.business_name }))); return field("Your current co-host or company (they will never see this search)", el("div", {}, inp, dl), "Type the name as it appears on Airbnb or their website. Matches are blocked by profile; anything else Pairhost checks by hand."); })() : null;
      const hasMore = !!(d.title || d.bathrooms || d.sleeps || d.address_area || d.budget_note || (Array.isArray(d.photos) && d.photos.length));
      const prog = el("div", { class: "oprog" }), bar = el("i", {}); prog.append(el("span", {}), el("div", { class: "bar" }, bar));
      const nav = (k) => el("div", { class: "row-btns onav" }, k > 0 ? el("button", { class: "btn bk", type: "button", onclick: () => show(k - 1) }, "Back") : null,
        k < N - 1 ? el("button", { class: "btn primary lg nxt", type: "button", onclick: () => nextScreen(k) }, "Next") : null,
        k === N - 1 ? el("button", { class: "btn primary lg", type: "submit" }, priv ? "Start my private search" : "Get quotes") : null);
      const secs = [
        el("div", { class: "oscr", "data-k": 0 },
          el("div", { class: "two" }, field("Town", townSelect("town_slug", d.town_slug, { any: "Choose a town", required: true })), field("Bedrooms", el("input", { type: "number", name: "bedrooms", min: 0, max: 20, required: true, value: d.bedrooms || "", placeholder: "3" }))),
          field("Is the listing live?", lr), boxA,
          field("Property address", el("input", { name: "street_address", required: true, value: d.street_address || "", autocomplete: "street-address", placeholder: "123 Lakeview Dr, Lake Harmony, PA" }), "Never shown to co-hosts. We use it to match you with the right town and to check the property."),
          nav(0)),
        el("div", { class: "oscr", "data-k": 1 }, boxB, blockBox,
          el("details", { class: "more", open: hasMore }, el("summary", {}, "More details (optional): photos, tier, what you need"),
            el("div", { style: "display:grid;gap:14px;margin-top:12px" },
              el("p", { class: "hint", style: "margin:0" }, "Better quotes come from more detail, and you can add all of this later from your dashboard."),
              field("Title", el("input", { name: "title", value: d.title || "", placeholder: "Lake Harmony A-Frame with Hot Tub" }), "Leave blank and we name it from the town and size."),
              el("div", { class: "three" }, field("Property type", el("select", { name: "property_type" }, T.propertyTypes.map((t) => el("option", { selected: (d.property_type || "House") === t }, t)))), field("Bathrooms", el("input", { type: "number", name: "bathrooms", min: 0, max: 20, step: 0.5, value: d.bathrooms || "" })), field("Sleeps", el("input", { type: "number", name: "sleeps", min: 1, max: 40, value: d.sleeps || "" }))),
              field("Tier", radios("tier", Object.entries(T.propertyTiers), d.tier || "mid-range")),
              field("Photos (up to 6)", el("input", { type: "file", name: "photos", accept: "image/*", multiple: true }), (Array.isArray(d.photos) && d.photos.length ? `${d.photos.length} on file. ` : "") + "Phone photos are resized for you."),
              field("Area or community", el("input", { name: "address_area", value: d.address_area || "", placeholder: "Lake Naomi, Big Boulder, Shawnee…" })),
              field("What do you need help with?", checks("needs", [...T.services, "Full-service"], d.needs || [])),
              field("Anything co-hosts should know?", el("textarea", { name: "notes", style: "min-height:80px" }, d.notes || "")),
              priv ? null : el("label", { style: "display:flex;gap:8px;align-items:flex-start;font-weight:400" }, el("input", { type: "checkbox", name: "private_search", checked: flag(d.private_search), style: "margin-top:4px" }), "Search privately: co-hosts see an anonymous card"))),
          nav(1))];
      if (!S.user) secs.push(el("div", { class: "oscr", "data-k": 2 }, el("h3", {}, "Where should co-hosts' quotes go?"), el("p", { class: "hint", style: "margin:0" }, "Create your free account so every quote lands in your Pairhost inbox."),
        refNote(), appleButton(location.pathname + location.search), field("Your name", el("input", { name: "full_name", required: true, value: d.full_name || "" })), el("div", { class: "two" }, field("Email", el("input", { type: "email", name: "email", required: true, value: d.email || "" })), field("Password", el("input", { type: "password", name: "password", required: true, minlength: 8, placeholder: "8+ characters" }))),
        el("details", { class: "more" }, el("summary", {}, "Optional: how you heard about us and your phone number"), consentFields(d)),
        el("div", { class: "fine", style: "text-align:left" }, "Already have an account? ", el("a", { href: "#", style: "text-decoration:underline", onclick: (e) => { e.preventDefault(); try { Object.assign(d, readForm(form)); saveWz("owner"); } catch (_) {} openModal(signinView(location.pathname + location.search)); } }, "Sign in")),
        nav(2)));
      secs.forEach((s, k) => { if (k === N - 1) s.classList.add("last"); });
      const mode3 = { mode: priv ? "private" : "new" };
      const paint = (k) => { secs.forEach((s, j) => s.classList.toggle("on", j === k)); prog.firstChild.textContent = `Step ${k + 1} of ${N}: ${LABELS[k]}`; bar.style.width = `${((k + 1) / N) * 100}%`; };
      const show = (k) => { cur = k; d.ostep = k; saveWz("owner"); paint(k); if (k === N - 1) funnel("quote_step_3", mode3); window.scrollTo(0, 0); };
      const badIn = (s) => [...s.querySelectorAll("input,select,textarea")].find((x) => !x.checkValidity());
      const nextScreen = (k) => { const bad = badIn(secs[k]); if (bad) { try { bad.scrollIntoView({ block: "center" }); bad.focus({ preventScroll: true }); } catch (_) {} return bad.reportValidity(); } if (k === 0) funnel("quote_step_2", mode3); try { Object.assign(d, readForm(form)); } catch (_) {} show(k + 1); };
      form.append(prog, ...secs); paint(cur);
      if (cur === N - 1 && isPhone()) funnel("quote_step_3", mode3);
      // Funnel: quote_step_1 = first property field touched; quote_step_2 = property screen done; quote_step_3 = the last screen reached. Which step, never what was typed.
      // Draft: every change is saved (never the password or photos), so a reload or a return from Apple sign-in resumes.
      // quote_step_1 also fires on focus/tap, so a visitor who touches a field and leaves still counts as started.
      form.addEventListener("focusin", (e) => { const s = e.target.closest && e.target.closest(".oscr"); if (s && s.dataset.k === "0" && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) funnel("quote_step_1", mode3); });
      form.addEventListener("input", (e) => {
        try { Object.assign(d, readForm(form)); saveWz("owner"); } catch (_) {}
        const s = e.target.closest && e.target.closest(".oscr"); if (s && s.dataset.k === "0") { funnel("quote_step_1", mode3); if (!isPhone() && !badIn(secs[0])) funnel("quote_step_2", mode3); }
      });
      if (!isPhone() && "IntersectionObserver" in window) { const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { funnel("quote_step_3", mode3); io.disconnect(); } }, { threshold: 0.3 }); io.observe(secs[N - 1]); }
      form.onsubmit = async (e) => { e.preventDefault();
        for (let k = 0; k < N; k++) { const bad = badIn(secs[k]); if (bad) { if (isPhone()) { cur = k; d.ostep = k; paint(k); } return bad.reportValidity(); } }
        const b = form.querySelector("button[type=submit]"); b.disabled = true;
        try {
          Object.assign(d, readForm(form)); const live = d.live === "yes"; if (ticked(d.revenue_skip)) d.revenue_ltm = "";
          if (!(d.street_address || "").trim()) throw new Error("Add the property address.");
          if (live && !/^https?:\/\/\S+\.\S+/.test(d.url || "")) throw new Error("Paste the full link to the listing.");
          if (!live && !ticked(d.no_property_link)) { let h = ""; try { h = new URL(d.property_link).hostname; } catch (_) {} if (!/(^|\.)(zillow|realtor|trulia)\.com$/i.test(h)) throw new Error("Paste a Zillow, Realtor.com or Trulia link, or tick that no listing exists."); }
          if (!sb) throw new Error("Accounts are offline in this preview."); await ensureAccount(d, "owner");
          d.stage = live ? "live" : (d.stage || "converting"); d.platform = ""; d.form_kind = priv ? "switching" : "new_property"; d.switching = priv ? "yes" : "no"; d.status = "on";
          if (!live) { d.url = null; d.plans = { renovations: d.plan_renovations, budget: d.plan_budget, additions: d.plan_additions }; d.no_property_link = ticked(d.no_property_link); } else { d.property_link = null; d.plans = {}; d.no_property_link = false; }
          const files = [...(form.querySelector("input[name=photos]").files || [])].slice(0, 6); if (files.length) { toast(`Uploading ${files.length} photo${files.length > 1 ? "s" : ""}…`); d.photos = []; for (const f of files) d.photos.push(await uploadPhoto(f, "property")); } else if (!Array.isArray(d.photos)) d.photos = [];
          if (priv) {
            const typed = String(d.block_names || "").split(",").map((x) => x.trim()).filter(Boolean);
            const ids = new Set([].concat(d.hidden_cohost_ids || []).filter((x) => typeof x === "string" && x)); const unmatched = [];
            for (const name of typed) { const hit = S.cohosts.find((c) => c.business_name.toLowerCase() === name.toLowerCase()) || S.cohosts.find((c) => c.business_name.toLowerCase().includes(name.toLowerCase()) || name.toLowerCase().includes(c.business_name.toLowerCase())); if (hit) ids.add(hit.id); else unmatched.push(name); }
            d.hidden_cohost_ids = [...ids]; d.blocked_names = unmatched; d.private_search = "on"; d.location_precision = d.location_precision || "town";
          }
          await publishOwnerListing(d); track(priv ? "private_start_published" : "owner_form_published", { live, blocked: (d.hidden_cohost_ids || []).length }); track("quote_submit", { mode: priv ? "private" : "new" });
          d.step = 1; d.ostep = 0; saveWz("owner"); render();
        } catch (err) { toast(err.message || String(err), "err"); b.disabled = false; } }; }
    if (i === 1) {
      const p = S.listings.find((x) => x.id === d.listing_id);
      const seeCohosts = () => { const t = p && p.town_slug; SQ = { town: t || null, county: t ? null : (p && p.county) || null, size: null, types: [], u: { where: true } }; F = withPicks(emptyFilters()); aiQuery = ""; go("/find-cohosts"); };
      if (d.claimed_existing) form.append(el("div", { class: "success" }, el("div", { class: "ok" }, "✓"), el("h2", {}, "Your listing is already in our feed"), el("p", { class: "lead" }, "We started your ownership claim. Paste the code below into your listing description, then check from your dashboard. Once the check passes you control the listing and quotes open the moment you turn it On.")),
        d.claim ? el("div", { class: "note" }, el("b", {}, "Your code: "), el("span", { class: "code inline" }, d.claim.code)) : null,
        el("div", { class: "row-btns" }, el("a", { class: "btn primary lg", href: "/me" }, "My dashboard"), el("a", { class: "btn lg", href: `/property/${d.listing_id}` }, "See the listing")));
      else form.append(el("div", { class: "success" }, el("div", { class: "ok" }, "✓"), el("h2", {}, p && p.status === "on" ? (p.private_search ? "Your private search is live. Quotes are on the way." : "Quotes are on the way") : "Saved to your dashboard"), el("p", { class: "lead" }, p && p.status === "on" ? (p.private_search ? `Co-hosts see an anonymous card: bedrooms, town, rounded numbers and what you need. Nothing that identifies the property or you${(p.hidden_cohost_ids || []).length ? `, and ${(p.hidden_cohost_ids || []).length} co-host${(p.hidden_cohost_ids || []).length === 1 ? "" : "s"} you named can never see it` : ""}. Reveal details to a co-host from inside the conversation when you are ready.` : `Co-hosts serving ${p.town_slug ? HM.townName(p.town_slug) : "your town"} see your request now and most pitch within a day. Each pitch comes with their fees, their plan and their full profile, in your inbox.`) : "Switch it to Get quotes from your dashboard whenever you are ready."),
        p && p.status === "on" ? el("p", { class: "note", style: "margin-top:12px" }, el("b", {}, "Three quotes within 48 hours, or we find them. "), `Pairhost will pair you with vetted co-hosts, and watches every ${p.private_search ? "private search" : "new request"} so we can hand-match when the feed is slow.${(p.blocked_names || []).length ? ` We will also check the name${(p.blocked_names || []).length === 1 ? "" : "s"} you typed that did not match a profile yet.` : ""}`) : null),
        d.claim ? el("div", { class: "note" }, el("b", {}, "One more step for live listings: "), "paste the code ", el("span", { class: "code inline" }, d.claim.code), " into your listing description, then check from your dashboard. Checked listings get a Listing checked badge; unchecked ones show as self-reported.") : null,
        el("div", { class: "row-btns" }, el("a", { class: "btn primary lg", href: "/me" }, "My dashboard"), el("button", { class: "btn lg", type: "button", onclick: seeCohosts }, p && p.town_slug ? `See co-hosts in ${HM.townName(p.town_slug)}` : "See co-hosts available"), el("button", { class: "btn", type: "button", onclick: () => { WZ.owner = {}; saveWz("owner"); render(); } }, "Add another property")),
        p && p.private_search ? el("p", { class: "fine" }, "Everything else (photos, numbers, what you need) is optional and lives under Edit brief on your dashboard.") : null);
    }
    wrap.append(form); return wrap;
  }
  function cohostDone() {
    return el("div", { class: "wrap wizard" }, el("div", { class: "success" }, el("div", { class: "ok" }, "✓"), el("h2", {}, "Submitted for review"), el("p", { class: "lead" }, "Cathleen approves new co-hosts within one business day and will text you when you are approved. While you wait, see the properties looking for a co-host.")),
      el("div", { class: "row-btns" }, el("a", { class: "btn primary lg", href: "/properties" }, "See properties looking for co-hosts"), el("a", { class: "btn lg", href: "/me", onclick: () => { WZ.cohost = {}; saveWz("cohost"); } }, "My dashboard")));
  }

  const REMOTE_SERVICES = ["Guest messaging", "Pricing and calendar", "Listing and photo direction", "Reviews and reporting", "Coordinating local cleaners and handymen"];
  const TIMEZONES = ["UTC-10 Hawaii", "UTC-8 US Pacific", "UTC-7 US Mountain", "UTC-6 US Central, Mexico", "UTC-5 US Eastern, Colombia", "UTC-4 Atlantic, Caribbean", "UTC-3 Brazil, Argentina", "UTC+0 UK, Ireland, Portugal", "UTC+1 Central Europe", "UTC+2 Eastern Europe, South Africa", "UTC+3 East Africa, Turkey", "UTC+5:30 India", "UTC+7 Thailand, Indonesia", "UTC+8 Philippines, Singapore", "UTC+10 Australia East", "UTC+12 New Zealand"];
  const cap = (x) => String(x || "").trim().toLowerCase().replace(/(^|[^a-z0-9])([a-z])/g, (m, a, b) => a + b.toUpperCase());
  function wireWorkMode(form) { const sync = () => { const m = (form.querySelector("input[name=work_mode]:checked") || {}).value || "poconos"; form.querySelectorAll(".workarea").forEach((x) => { x.hidden = !x.classList.contains("wa-" + m); }); }; form.addEventListener("change", (e) => { if (e.target.name === "work_mode") sync(); }); sync(); }
  // ---------- Founding places (migration 0051): 10 per county, one remote pool, 100 overall, real counts only ----------
  const mktLabel = (m) => m === "remote" ? "remote co-hosts" : HM.COUNTIES.includes(m) ? m + " County" : m;
  function foundingMarket(form) { const o = readForm(form); if (o.work_mode === "remote") return "remote"; if (o.work_mode === "elsewhere") { const k = cap(o.country), r = cap(o.region); return k && r ? k + ", " + r : null; } const towns = [].concat(o.towns || []); const c = towns.length ? (HM.townBySlug(towns[0]) || {}).county : null; return c || ((o.remote_ok || []).length ? "remote" : null); }
  function foundingBlock(form, d) {
    const box = el("div", { class: "note founding-box", style: "margin-top:14px" });
    let q = ""; try { q = new URLSearchParams(location.search).get("code") || ""; if (q) sessionStorage.setItem("ph_code", q); else q = sessionStorage.getItem("ph_code") || ""; } catch (_) {}
    const input = el("input", { name: "code", value: d.code || q, placeholder: "Optional", autocomplete: "off", autocapitalize: "characters", maxlength: 24, "aria-label": "Founding code" });
    const msg = el("div", { class: "founding-msg", "aria-live": "polite" });
    let board = null, t = null;
    const paint = async () => {
      const market = foundingMarket(form), code = input.value.trim(); d.code = code;
      if (!board && sb) { const r = await sb.rpc("founding_board"); board = r.data || null; }
      const row = board && (board.markets || []).find((x) => x.market === (market || "Monroe"));
      let chk = null; if (code && sb) { const r = await sb.rpc("founding_check", { p_code: code, p_market: market }); chk = r.data; }
      const place = row ? `Founding places left in ${mktLabel(row.market)}: ${row.left} of ${board.cap}.` : market && chk && chk.left != null ? `Founding places left in ${mktLabel(market)}: ${chk.left} of ${board ? board.cap : 10}.` : "";
      msg.replaceChildren();
      if (!code) { if (row && row.left > 0) msg.append(el("b", {}, place), el("span", {}, " Got a founding code from a post? Add it and every lead is free for 12 months.")); }
      else if (chk && chk.ok) msg.append(el("b", {}, "Founding co-host: every lead free for 12 months."), el("span", {}, ` ${place || ""} Your place is held when you press Join; Cathleen approves it with your profile.`));
      else if (chk && chk.reason === "full") msg.append(el("b", {}, `The ${board ? board.cap : 10} founding places in ${mktLabel(market)} are taken.`), el("span", {}, " You can still join: your first 20 leads are free."));
      else if (chk && chk.reason === "off") msg.append(el("b", {}, "That code is switched off."), el("span", {}, " You can still join: your first 20 leads are free."));
      else if (chk) msg.append(el("b", {}, "That code is not valid."), el("span", {}, " You can still join: your first 20 leads are free."));
    };
    const later = () => { clearTimeout(t); t = setTimeout(() => { paint().catch(() => {}); }, 250); };
    form.addEventListener("input", later); form.addEventListener("change", later);
    box.append(field("Founding code", input), msg); later(); return box;
  }
  function viewJoinCohost(landing) {
    const d = WZ.cohost; if (d.done) return cohostDone();
    if (!S.loaded) return el("div", { class: "wrap wizard" }, el("h1", {}, "Join as a co-host"), el("p", { class: "sub" }, "Loading…"));
    wzOwned("cohost");
    const editing = !!(S.user && S.myCohost), short = !editing; // a signed-out visitor always gets the two-step flow with the account fields first
    if (!editing && !WZ_SEEN.cohost && wzHasDraft(d)) return wzResumeCard("cohost", "Join as a co-host", "co-host profile");
    WZ_SEEN.cohost = true;
    const steps = short ? ["Join"] : ["Account", "Business", "Towns", "Work & fees", "About & review"]; const i = short ? 0 : Math.min(d.step || 0, 4);
    if (short) { funnel("join_view"); funnel(`join_step_${i + 1}`); }
    const wrap = el("div", { class: "wrap wizard cohost-one" }, editing ? null : el("p", { class: "eyebrow" }, "Free to join \u00b7 Co-hosts everywhere"), el("h1", {}, editing ? "Edit your co-host profile" : "Join as a co-host"), el("p", { class: "sub" }, short ? "Free to join, under a minute. Cathleen reads every profile herself, within one business day. Add your fees and photo after." : "Everything owners filter on, in five short steps. A complete profile ranks higher, gets approved faster and feeds your Leads desk."), short ? null : stepper(steps, i), short ? null : el("p", { class: "qstep-n" }, `Step ${i + 1} of ${steps.length}`));
    const form = wizardForm();
    const back = (to) => el("button", { class: "btn", type: "button", onclick: () => stepBack("cohost", to, form) }, "Back");
    const next = (fn) => async (e) => { e.preventDefault(); const b = form.querySelector("button[type=submit]"); b.disabled = true; try { Object.assign(d, readForm(form)); if (fn) await fn(); d.step = i + 1; saveWz("cohost"); render(); } catch (err) { toast(err.message || String(err), "err"); b.disabled = false; } };
    const m = editing ? S.myCohost : null;
    const needAccount = () => { try { Object.assign(d, readForm(form)); } catch (_) {} d.step = 0; saveWz("cohost"); toast(NEED_ACCOUNT, "err"); render(); };
    if (m && !d.prefilled) { Object.assign(d, { business_name: m.business_name, display_name: m.display_name, business_type: m.business_type, years_experience: m.years_experience, properties_managed: m.properties_managed, headline: m.headline, towns: m.towns, remote_ok: m.remote_ok ? ["yes"] : [], hosting_style: m.hosting_style, property_tiers: m.property_tiers, services: m.services, specialties: m.specialties || [], capacity_open: m.capacity_open, bed_min: m.bed_min, bed_max: m.bed_max, capacity_when: m.capacity_when, fee_model: m.fee_model, fee_low: m.fee_low, fee_high: m.fee_high, onboarding_fee: m.onboarding_fee, min_term_months: m.min_term_months, response_time_hours: m.response_time_hours, bio: m.bio, how_i_work: m.how_i_work, properties_i_take_on: m.properties_i_take_on, intro_video_url: m.intro_video_url, insured: m.insured ? ["yes"] : [], registered_business: m.registered_business ? ["yes"] : [], insurance_doc_path: m.insurance_doc_path, portfolio: m.portfolio, photo_url: m.photo_url, prefilled: true }); saveWz("cohost");
      if (sb) sb.from("cohost_references").select("*").eq("cohost_profile_id", m.id).then(({ data }) => { d.references = (data || []).map((r) => ({ name: r.name, email: r.email, property: r.property })); saveWz("cohost"); }); }
    if (i === 0 && !short) { form.append(accountStep(d), el("button", { class: "btn primary lg", type: "submit" }, "Continue")); form.onsubmit = next(async () => { if (!sb) throw new Error("Accounts are offline in this preview."); await ensureAccount(d, "cohost"); }); }
    if (short) { const sel = d.towns || [];
      form.append(S.user ? el("div", { class: "note" }, `Signed in as ${S.user.email}.`) : el("div", {}, refNote(), appleButton(curPath()), el("div", { class: "two" }, field("Your name", el("input", { name: "full_name", required: true, autocomplete: "name", value: d.full_name || "" })), field("Business name", el("input", { name: "business_name", required: true, value: d.business_name || "" }), "Working solo? Use your own name.")),
          el("div", { class: "two" }, field("Email", el("input", { type: "email", name: "email", required: true, autocomplete: "email", value: d.email || "" }), "For signing in. Owners never see it."), field("Mobile phone (optional)", el("input", { type: "tel", name: "phone", autocomplete: "tel", inputmode: "tel", placeholder: "(570) 555-0100", value: d.phone || S.profile?.phone || "" }), "Cathleen texts you when you are approved.")),
          field("Password", el("input", { type: "password", name: "password", required: true, minlength: 8, placeholder: "8+ characters", autocomplete: "new-password" }), "At least 8 characters.")),
        S.user ? field("Business name", el("input", { name: "business_name", required: true, value: d.business_name || "" }), "Working solo? Use your own name.") : null,
        el("h3", { class: "form-sec" }, "Where do you work?"),
        el("div", { class: "checks workmode" }, [["poconos", "The Poconos, PA"], ["elsewhere", "Somewhere else"], ["remote", "Remote, anywhere in the world"]].map(([v, l]) => el("label", {}, el("input", { type: "radio", name: "work_mode", value: v, checked: (d.work_mode || "poconos") === v }), l))),
        el("div", { class: "workarea wa-poconos" }, el("h3", { class: "form-sec" }, "Towns you serve"),
        ...HM.COUNTIES.map((c) => { const ts = HM.TOWNS.filter((t) => t.county === c); const cnt = el("span", { class: "fine" }); const det = el("details", { class: "county", open: ts.some((t) => sel.includes(t.slug)) || (c === HM.COUNTIES[0] && !sel.length) }, el("summary", {}, el("b", {}, c + " County"), " ", cnt), checks("towns", ts.map((t) => [t.slug, t.name]), sel)); const upd = () => { const n = det.querySelectorAll("input:checked").length; cnt.textContent = n ? `${n} picked` : ""; }; det.addEventListener("change", upd); upd(); return det; }),
        el("label", { class: "switch" }, el("input", { type: "checkbox", name: "remote_ok", value: "yes", checked: (d.remote_ok || []).includes("yes") }), "I can also manage Poconos homes remotely.")),
        el("div", { class: "workarea wa-elsewhere", hidden: true }, el("div", { class: "two" }, field("Country", el("input", { name: "country", autocomplete: "country-name", list: "ph-countries", value: d.country || "", placeholder: "Mexico" })), field("Region or city", el("input", { name: "region", value: d.region || "", placeholder: "Quintana Roo, or Playa del Carmen" }), "Type where you take homes. One place is enough; add more in your profile later.")),
          el("datalist", { id: "ph-countries" }, ["United States", "Canada", "Mexico", "Costa Rica", "Dominican Republic", "Colombia", "United Kingdom", "Ireland", "Portugal", "Spain", "France", "Italy", "Greece", "Croatia", "Thailand", "Philippines", "Indonesia", "Australia", "New Zealand", "South Africa"].map((x) => el("option", { value: x })))),
        el("div", { class: "workarea wa-remote", hidden: true }, el("h3", { class: "form-sec" }, "What can you do remotely?"), checks("remote_services", REMOTE_SERVICES, d.remote_services || []),
          el("div", { class: "two" }, field("Languages you speak", el("input", { name: "languages", value: d.languages || "English", placeholder: "English, Spanish" }), "Separate with commas."), field("Your time zone", el("select", { name: "timezone" }, TIMEZONES.map((z) => el("option", { value: z, selected: (d.timezone || "UTC-5 US Eastern, Colombia") === z }, z)))))),
        foundingBlock(form, d),
        el("button", { class: "btn primary lg", type: "submit" }, "Join as a co-host"), el("p", { class: "fine", style: "text-align:left;margin:8px 0 0" }, "Free. No card. Your email, phone and password are never shown to owners. Fees, style and photos come after, in Finish your profile."));
      wireWorkMode(form);
      form.onsubmit = async (e) => { e.preventDefault(); const b = form.querySelector("button[type=submit]"); b.disabled = true;
        try { if (!sb) throw new Error("Accounts are offline in this preview."); const o = readForm(form); Object.assign(d, o);
          const mode = o.work_mode || "poconos"; d.work_mode = mode;
          if (mode === "poconos" && !(o.towns || []).length) throw new Error("Pick at least one town, or choose Somewhere else or Remote above.");
          if (mode === "elsewhere" && (!(o.country || "").trim() || !(o.region || "").trim())) throw new Error("Type your country and the region or city where you work.");
          if (mode === "remote" && !(o.remote_services || []).length) throw new Error("Tick at least one thing you can do remotely.");
          let ph = null; if (o.phone) { ph = usPhone(o.phone); if (!ph) throw new Error("Enter a US mobile number, like (570) 555-0100, or leave it empty."); d.phone = ph; }
          await ensureAccount(d, "cohost"); if (!S.user) throw new Error("Could not sign you in. Try again.");
          const towns = mode === "poconos" ? [].concat(d.towns || []) : []; const dn = d.display_name || shortName(d.full_name || S.profile?.full_name || "") || "Co-host";
          const row = { user_id: S.user.id, slug: d.business_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Math.random().toString(36).slice(2, 6), business_name: d.business_name, display_name: dn, business_type: "solo", headline: null, towns, counties: [...new Set(towns.map((t) => (HM.townBySlug(t) || {}).county).filter(Boolean))], remote_ok: mode === "remote" || (mode === "poconos" && (d.remote_ok || []).includes("yes")), work_mode: mode, country: mode === "elsewhere" ? cap(d.country) : null, region: mode === "elsewhere" ? (d.region || "").trim() : null, remote_services: mode === "remote" ? [].concat(d.remote_services || []) : [], languages: mode === "remote" ? String(d.languages || "English").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 8) : [], timezone: mode === "remote" ? d.timezone || null : null, invite_code: (d.code || "").trim().toUpperCase() || null, years_experience: 0, properties_managed: 0, hosting_style: [], property_tiers: [], services: [...T.services], specialties: [], capacity_open: 1, capacity_when: "now", accepting_clients: true, fee_model: "percentage", fee_low: null, fee_high: null, portfolio: [], hue: Math.floor(Math.random() * 360) };
          track("cohost_profile_submitted", { towns: towns.length, short: true, mode }); track("join_submit");
          const { error } = await sb.from("cohost_profiles").insert(row).select().single(); if (error) throw error;
          { await sb.from("profiles").update({ role: S.profile?.role === "owner" ? "both" : "cohost", ...(ph ? { phone: ph } : {}) }).eq("id", S.user.id); }
          WZ.cohost = { done: true }; saveWz("cohost"); await loadMe(); await loadData(); render();
        } catch (err) { toast(err.message || String(err), "err"); b.disabled = false; } }; }
    if (!short && i === 1) { form.append(el("div", { class: "two" }, field("Business name", el("input", { name: "business_name", required: true, value: d.business_name || "" })), field("Your name as shown", el("input", { name: "display_name", required: true, value: d.display_name || shortName(d.full_name || S.profile?.full_name || ""), placeholder: "First name and last initial" }))),
      field("Business type", radios("business_type", Object.entries(T.businessType), d.business_type || "solo")),
      el("div", { class: "two" }, field("Years co-hosting", el("input", { type: "number", name: "years_experience", min: 0, max: 40, value: d.years_experience ?? "" })), field("Properties you manage today", el("input", { type: "number", name: "properties_managed", min: 0, value: d.properties_managed ?? "" }))),
      field("Headline", el("input", { name: "headline", maxlength: 90, value: d.headline || "", placeholder: "Family-run full-service co-hosting for luxury Poconos cabins" }), "Optional. One sentence owners see first. Left blank, we write one from your towns and fees."),
      el("div", { class: "row-btns" }, back(0), el("button", { class: "btn primary lg", type: "submit" }, "Continue"))); form.onsubmit = next(); }
    if (!short && i === 2) { const sel = d.towns || []; form.append(el("p", { class: "hint" }, "Pick every town you will take properties in. Owners filter by town and your Leads desk is built from this list."),
      ...HM.COUNTIES.map((c) => el("div", { class: "county" }, el("h4", {}, c + " County"), checks("towns", HM.TOWNS.filter((t) => t.county === c).map((t) => [t.slug, t.name]), sel))),
      el("label", { class: "switch" }, el("input", { type: "checkbox", name: "remote_ok", value: "yes", checked: (d.remote_ok || []).includes("yes") }), "I also work remotely, anywhere in the Poconos"),
      el("div", { class: "row-btns" }, back(1), el("button", { class: "btn primary lg", type: "submit" }, "Continue")));
      form.onsubmit = next(async () => { const o = readForm(form); if (!o.towns.length && !o.remote_ok.length) throw new Error("Pick at least one town or remote."); }); }
    if (!short && i === 3) { form.append(
      field("Hosting style", checks("hosting_style", Object.entries(T.hostingStyle), d.hosting_style || [])),
      field("Property tiers you take on", checks("property_tiers", Object.entries(T.propertyTiers), d.property_tiers || [])),
      field("Services", checks("services", T.services, d.services || [])),
      field("Specialties", checks("specialties", T.specialties, d.specialties || []), "Optional. Owners search for these by name, and they match you to the right leads."),
      el("h4", {}, "Capacity"),
      el("div", { class: "two" }, field("How many more properties can you take on?", el("input", { type: "number", name: "capacity_open", min: 0, max: 50, required: true, value: d.capacity_open ?? "" }), "Owners want someone with room. 0 shows you as full and hides you from new leads."), field("Starting when?", el("input", { name: "capacity_when", value: d.capacity_when || "now", placeholder: "now, Jan 2027" }))),
      field("Home sizes you take (bedrooms)", el("div", { class: "two" }, el("input", { type: "number", name: "bed_min", min: 0, max: 20, placeholder: "Fewest", "aria-label": "Fewest bedrooms", value: d.bed_min ?? "" }), el("input", { type: "number", name: "bed_max", min: 0, max: 20, placeholder: "Most", "aria-label": "Most bedrooms", value: d.bed_max ?? "" })), "Optional. Leads outside your range never reach you. Leave both blank for any size."),
      el("h4", {}, "Fees"),
      field("Fee model", radios("fee_model", Object.entries(T.feeModel), d.fee_model || "percentage")),
      el("div", { class: "three" }, field("Fee from", el("input", { type: "number", name: "fee_low", min: 0, required: true, value: d.fee_low ?? "" }), "% or $ per month"), field("Fee to", el("input", { type: "number", name: "fee_high", min: 0, required: true, value: d.fee_high ?? "" })), field("Typical reply time (hours)", el("input", { type: "number", name: "response_time_hours", min: 1, max: 72, value: d.response_time_hours ?? "" }))),
      el("div", { class: "two" }, field("One-time onboarding fee ($)", el("input", { type: "number", name: "onboarding_fee", min: 0, value: d.onboarding_fee ?? "" }), "Owners ask this first. Enter 0 if none."), field("Minimum term (months)", el("input", { type: "number", name: "min_term_months", min: 0, max: 36, value: d.min_term_months ?? "" }), "Leave blank for no minimum.")),
      el("div", { class: "row-btns" }, back(2), el("button", { class: "btn primary lg", type: "submit" }, "Continue")));
      form.onsubmit = next(async () => { const o = readForm(form); if (!o.hosting_style.length || !o.property_tiers.length || !o.services.length) throw new Error("Pick at least one hosting style, tier and service."); if (o.bed_min !== "" && o.bed_max !== "" && +o.bed_min > +o.bed_max) throw new Error("Fewest bedrooms must be at most the most."); }); }
    if (!short && i === 4) {
      const preview = { ...d, preview: true, business_name: d.business_name || "Your business name", display_name: d.display_name || d.business_name || "Your name", photo_url: d.photo_url, towns: d.towns || [], remote_ok: (d.remote_ok || []).includes("yes"), hosting_style: d.hosting_style || [], property_tiers: d.property_tiers || [], services: d.services || [], capacity_open: d.capacity_open != null && d.capacity_open !== "" ? +d.capacity_open : null, slug: "preview", status: "live", hue: m?.hue ?? 160, rating: m?.rating, review_count: m?.review_count || 0, verified: m?.verified || false, accepting_clients: true };
      const refs = d.references || [];
      form.append(
        field("Your photo (or logo)", el("input", { type: "file", name: "photo", accept: "image/*" }), d.photo_url ? "A photo is already on file; choose a new one to replace it." : "Optional. Owners trust profiles with a real face or logo."),
        field("About your business", el("textarea", { name: "bio" }, d.bio || ""), "Who you are, what you run today, why owners trust you."),
        field("How I work", el("textarea", { name: "how_i_work" }, d.how_i_work || ""), "Onboarding, visits, reporting cadence, who does what."),
        field("Properties I take on", el("textarea", { name: "properties_i_take_on" }, d.properties_i_take_on || ""), "Tiers, sizes, what you decline."),
        field("30-second intro video (optional)", el("input", { name: "intro_video_url", type: "url", value: d.intro_video_url || "", placeholder: "YouTube, TikTok or Instagram link" }), "Owners pick people. A short video of you talking about how you host beats any paragraph."),
        el("h4", {}, "Properties you run (up to 3)"), el("p", { class: "hint" }, "Public listings you manage today. Add the rating and review count shown on the listing; we check one before you go live."),
        ...[0, 1, 2].map((k) => { const pf = (d.portfolio || [])[k] || {}; return el("div", { class: "note", style: "margin-bottom:10px" }, el("div", { class: "three" }, field(`Property ${k + 1} name`, el("input", { name: `pf_title_${k}`, value: pf.title || "" })), field("Listing link", el("input", { name: `pf_url_${k}`, type: "url", value: pf.url || "", placeholder: "Airbnb, Vrbo, Booking or your own site" })), field("Platform", el("select", { name: `pf_platform_${k}` }, [["", "From the link"], ...Object.entries(PLATFORM).filter(([v]) => v !== "other")].map(([v, l]) => el("option", { value: v, selected: pf.platform === v }, l)))), field("Bedrooms · tier", el("div", { style: "display:flex;gap:6px" }, el("input", { type: "number", name: `pf_bed_${k}`, min: 0, value: pf.bedrooms || "", style: "width:70px" }), el("select", { name: `pf_tier_${k}` }, Object.entries(T.propertyTiers).map(([v, l]) => el("option", { value: v, selected: pf.tier === v }, l)))))),
          el("div", { class: "three" }, field("Guest rating", el("input", { type: "number", name: `pf_rating_${k}`, min: 0, max: 5, step: 0.01, value: pf.rating || "", placeholder: "4.92" })), field("Review count", el("input", { type: "number", name: `pf_reviews_${k}`, min: 0, value: pf.review_count || "" })), field("Photo", el("input", { type: "file", name: `pf_photo_${k}`, accept: "image/*" }), pf.photo ? "On file" : null))); }),
        el("h4", {}, "Trust"),
        el("label", { class: "switch" }, el("input", { type: "checkbox", name: "insured", value: "yes", checked: (d.insured || []).includes("yes") }), "I carry business or liability insurance"),
        el("label", { class: "switch" }, el("input", { type: "checkbox", name: "registered_business", value: "yes", checked: (d.registered_business || []).includes("yes") }), "My business is registered (LLC, corporation or DBA)"),
        field("Insurance certificate (optional, private)", el("input", { type: "file", name: "insurance_doc", accept: "image/*,application/pdf" }), d.insurance_doc_path ? "On file. Only Cathleen's review team can open it." : "Seen only by the review team."),
        el("h4", {}, "Owner references (2, private)"), el("p", { class: "hint" }, "Owners you work with today who we may contact during approval. Never shown publicly."),
        ...[0, 1].map((k) => { const r = refs[k] || {}; return el("div", { class: "three" }, field(`Reference ${k + 1} name`, el("input", { name: `ref_name_${k}`, value: r.name || "" })), field("Email", el("input", { name: `ref_email_${k}`, type: "email", value: r.email || "" })), field("Their property", el("input", { name: `ref_property_${k}`, value: r.property || "", placeholder: "Lake Harmony A-Frame" }))); }),
        el("h4", {}, "Your card"), el("p", { class: "hint" }, "This is how owners will see you in search."), el("div", { style: "max-width:320px" }, cohostCard(preview)),
        el("div", { class: "note" }, m ? "Saving updates your live profile immediately." : "New profiles are reviewed by Cathleen Cataldo, Pairhost's founder and a Poconos co-host herself, within one business day. She opens one listing you run and may contact a reference, then you go live and can start pitching."),
        el("div", { class: "row-btns" }, back(3), el("button", { class: "btn primary lg", type: "submit" }, m ? "Save changes" : "Submit for review")));
      form.onsubmit = async (e) => { e.preventDefault(); const b = form.querySelector("button[type=submit]"); b.disabled = true;
        try { if (!sb) throw new Error("Accounts are offline in this preview."); if (!S.user) return needAccount();
          const o = readForm(form); Object.assign(d, o);
          const pf = form.querySelector("input[name=photo]").files[0]; if (pf) { toast("Uploading photo…"); d.photo_url = await uploadPhoto(pf, "profile"); }
          const doc = form.querySelector("input[name=insurance_doc]").files[0]; if (doc) { toast("Uploading document…"); d.insurance_doc_path = await uploadDoc(doc, "insurance"); }
          const old = Array.isArray(d.portfolio) ? d.portfolio : []; const portfolio = [];
          for (const k of [0, 1, 2]) { if (!o[`pf_title_${k}`]) continue; const f = form.querySelector(`input[name=pf_photo_${k}]`).files[0]; const photo = f ? await uploadPhoto(f, `portfolio-${k}`) : (old[k] || {}).photo || null; portfolio.push({ title: o[`pf_title_${k}`], url: o[`pf_url_${k}`] || null, platform: o[`pf_platform_${k}`] || platformOf(o[`pf_url_${k}`]) || null, bedrooms: +o[`pf_bed_${k}`] || null, tier: o[`pf_tier_${k}`], rating: +o[`pf_rating_${k}`] || null, review_count: +o[`pf_reviews_${k}`] || null, photo, checked: (old[k] || {}).url === (o[`pf_url_${k}`] || null) ? (old[k] || {}).checked : undefined }); }
          const references = [0, 1].map((k) => ({ name: o[`ref_name_${k}`], email: o[`ref_email_${k}`], property: o[`ref_property_${k}`] || null })).filter((r) => r.name && r.email);
          const slug = m?.slug || (d.business_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Math.random().toString(36).slice(2, 6));
          const row = { user_id: S.user.id, slug, business_name: d.business_name, display_name: d.display_name, business_type: d.business_type, headline: d.headline || null, bio: d.bio || null, how_i_work: d.how_i_work || null, properties_i_take_on: d.properties_i_take_on || null, towns: d.towns || [], counties: [...new Set((d.towns || []).map((t) => (HM.townBySlug(t) || {}).county).filter(Boolean))], remote_ok: (d.remote_ok || []).includes("yes"), years_experience: +d.years_experience || 0, properties_managed: +d.properties_managed || 0, hosting_style: d.hosting_style || [], property_tiers: d.property_tiers || [], services: d.services || [], specialties: [].concat(d.specialties || []), capacity_open: d.capacity_open === "" || d.capacity_open == null ? null : +d.capacity_open, capacity_when: d.capacity_when || "now", bed_min: d.bed_min === "" || d.bed_min == null ? null : +d.bed_min, bed_max: d.bed_max === "" || d.bed_max == null ? null : +d.bed_max, accepting_clients: !(d.capacity_open !== "" && d.capacity_open != null && +d.capacity_open === 0), fee_model: d.fee_model, fee_low: +d.fee_low, fee_high: +d.fee_high, onboarding_fee: d.onboarding_fee === "" || d.onboarding_fee == null ? null : +d.onboarding_fee, min_term_months: +d.min_term_months || null, response_time_hours: +d.response_time_hours || null, intro_video_url: d.intro_video_url || null, insured: flag(d.insured) || (d.insured || []).includes("yes"), registered_business: flag(d.registered_business) || (d.registered_business || []).includes("yes"), insurance_doc_path: d.insurance_doc_path || null, portfolio, hue: m?.hue ?? Math.floor(Math.random() * 360), photo_url: d.photo_url || m?.photo_url || null };
          if (!m) track("join_submit"); track(m ? "cohost_profile_updated" : "cohost_profile_submitted", { towns: (d.towns || []).length, specialties: row.specialties.length, refs: references.length });
          const editing = !!m;
          const { data: saved, error } = await (editing ? sb.from("cohost_profiles").update(row).eq("id", m.id).select().single() : sb.from("cohost_profiles").insert(row).select().single()); if (error) throw error;
          await sb.from("cohost_references").delete().eq("cohost_profile_id", saved.id);
          if (references.length) { const { error: e2 } = await sb.from("cohost_references").insert(references.map((r) => ({ ...r, cohost_profile_id: saved.id }))); if (e2) throw e2; }
          await sb.from("profiles").update({ role: S.profile?.role === "owner" ? "both" : "cohost" }).eq("id", S.user.id);
          WZ.cohost = {}; saveWz("cohost"); await loadMe(); await loadData(); go("/me"); toast(editing ? "Profile saved" : "Submitted for review. Cathleen approves new co-hosts within one business day. Your dashboard shows when you are live.");
        } catch (err) { toast(err.message || String(err), "err"); b.disabled = false; } };
    }
    wrap.append(form); if (short) wrap.append(el("p", { class: "fine", style: "text-align:left;margin-top:14px" }, "Own a home and want a co-host? ", el("a", { href: "/find-cohosts", style: "text-decoration:underline" }, "Browse co-hosts"), el("br"), "Already joined? ", el("a", { href: "#", style: "text-decoration:underline", onclick: (e) => { e.preventDefault(); openModal(signinView("/me")); } }, "Sign in")));
    return wrap;
  }

  // ---------- Dashboard ----------
  // Profile strength (docs/product/easy-onboarding.md): the share of the optional rows done, in the order that moves replies most.
  // Each row opens the matching step of the five-step editor (step 4 = About & review, 3 = Work & fees, 1 = Business).
  function strengthTile(title, intro, rows) {
    const done = rows.filter((r) => r.done).length; const pct = Math.round(100 * done / rows.length);
    return el("div", { class: "tile strength", "data-strength": pct }, el("h3", {}, `${title} · ${pct}%`), el("div", { class: "bar", style: "height:8px;border-radius:99px;background:var(--bg-soft);margin:8px 0 12px;overflow:hidden" }, el("div", { style: `height:100%;width:${pct}%;background:var(--brand)` })), el("p", { class: "fine", style: "text-align:left;margin:0 0 8px" }, intro),
      el("ul", { style: "list-style:none;padding:0;margin:0;display:grid;gap:8px" }, rows.map((r) => el("li", { style: "display:flex;gap:10px;align-items:baseline" }, el("span", { "aria-hidden": "true" }, r.done ? "✓" : "○"), r.done ? el("span", { style: "color:#6a6a6a" }, r.label) : el("a", { href: r.href, onclick: r.onclick, style: "text-decoration:underline;font-weight:600" }, r.label), r.done ? null : el("span", { class: "fine", style: "text-align:left" }, r.why)))));
  }
  const cohostStrengthRows = (c, refCount) => {
    const edit = (step) => ({ href: "/join/cohost", onclick: () => { WZ.cohost = { step }; saveWz("cohost"); } });
    const narrowed = (a, all) => (a || []).length > 0 && (a || []).length < all;
    const pf = (c.portfolio || []).filter((p) => p.rating);
    return [
      { label: "Say how you host and what you charge", why: "Owners filter on style and fee; without them you are matched on towns only.", done: (c.hosting_style || []).length > 0 && c.fee_low != null, ...edit(3) },
      { label: "Link one rental you manage", why: "Cathleen opens it to approve you.", done: (c.portfolio || []).some((p) => p.url), ...edit(4) },
      { label: "Add a photo or logo", why: "Owners trust profiles with a face or logo.", done: !!c.photo_url, ...edit(4) },
      { label: "Write a headline", why: "It is the first line owners read.", done: !!c.headline, ...edit(1) },
      { label: "Choose your services and tiers", why: "Matches you to the right leads instead of every lead.", done: narrowed(c.services, T.services.length) || narrowed(c.property_tiers, Object.keys(T.propertyTiers).length) || (c.specialties || []).length > 0, ...edit(3) },
      { label: "Tell owners about you and how you work", why: "Owners pick people, not price lists.", done: !!(c.bio && c.how_i_work), ...edit(4) },
      { label: "Add a second and third listing with ratings", why: "Ratings turn \"reported\" into proof once Cathleen checks them.", done: pf.length >= 2, ...edit(4) },
      { label: "Add a 30-second intro video", why: "A short video beats any paragraph.", done: !!c.intro_video_url, ...edit(4) },
      { label: "Add insurance", why: "Owners ask about it first.", done: !!c.insured, ...edit(4) },
      { label: "Add two owner references", why: "Cathleen can call them; owners never see them.", done: (refCount || 0) >= 2, ...edit(4) }];
  };
  // ---------- Owner leads (lead engine, docs/engineering/lead-engine.md) ----------
  // The co-host sees only the fixed lead-card fields (view lead_cards). Contact details arrive after Accept.
  const LEAD_PH = "[contact details are shared after the lead is accepted]";
  async function screenedText(text) { // the screen-text function adds the Claude check when a key exists; the database re-applies the rules either way
    try { const { data, error } = await Promise.race([sb.functions.invoke("screen-text", { body: { text } }), new Promise((r) => setTimeout(() => r({ error: 1 }), 6000))]); if (!error && data && typeof data.text === "string") return data.text; } catch (_) {}
    return text;
  }
  const leftText = (iso) => { const h = (new Date(iso) - Date.now()) / 36e5; return h <= 0 ? "closed" : h < 1 ? "under 1 hour left" : `${Math.floor(h)} h left`; };
  function leadCard(o, reload) {
    const town = o.town_slug ? HM.townName(o.town_slug) : "the Poconos";
    const facts = [o.bedrooms != null ? `${o.bedrooms} bed` : null, o.bathrooms != null ? `${o.bathrooms} bath` : null, o.sleeps != null ? `sleeps ${o.sleeps}` : null, o.home_type, o.listed === "listed" ? "already listed" : o.listed === "new" ? "not listed yet" : null, o.rating_band ? `rating ${o.rating_band.toLowerCase()}` : null, o.job, o.start_when ? `start: ${o.start_when.toLowerCase()}` : null].filter(Boolean);
    const open = o.offer_status === "offered" && new Date(o.expires_at) > new Date();
    const card = el("div", { class: "post lead-card", "data-offer": o.offer_id },
      el("div", { class: "top" }, el("h3", {}, `${town}${o.bedrooms != null ? `, ${o.bedrooms} bedroom` : ""}`), el("span", { class: "m" }, o.offer_status === "accepted" ? "Accepted" : open ? leftText(o.expires_at) : o.offer_status === "passed" ? "Passed" : "Closed")),
      o.summary ? el("p", {}, o.summary) : null,
      el("div", { class: "pills" }, facts.map((f) => el("span", { class: "pill" }, f)), (o.features || []).map((f) => el("span", { class: "pill" }, f))),
      o.est_low ? el("p", { class: "fine", style: "text-align:left;margin:8px 0 0" }, `Pairhost estimate: ${money(o.est_low)} to ${money(o.est_high)} a year. ${o.est_note || ""}`) : null,
      o.match_reason ? el("p", { class: "fine", style: "text-align:left;margin:6px 0 0" }, o.match_reason) : null,
      el("p", { class: "fine", style: "text-align:left;margin:6px 0 0" }, o.offer_status === "accepted" ? "You accepted this lead. Name and contact are shown below." : `Offered to ${pl(o.offered_count || 1, "co-host", "co-hosts")}. Name and contact are shared after you accept. The first 20 leads are free, so there is no charge.`));
    if (o.question) card.append(el("div", { class: "note", style: "font-size:13px;margin-top:8px" }, el("b", {}, "Your question: "), o.question, el("br"), o.answer ? el("span", {}, el("b", {}, "Owner's answer: "), o.answer) : el("span", { class: "fine" }, o.offer_status === "accepted" ? "Waiting for the owner's answer. It will appear here and in your conversation." : "Waiting for the owner's answer. Pairhost passes it on.")));
    if (open) {
      const ask = !o.question ? el("button", { class: "btn", type: "button", onclick: () => {
        const ta = el("textarea", { rows: 3, maxlength: 400, required: true, placeholder: "e.g. Is the home free in March, and is there a hot tub cover?" });
        const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button[type=submit]"); b.disabled = true; try { const txt = await screenedText(ta.value.trim()); const { data, error } = await sb.rpc("lead_ask", { p_offer_id: o.offer_id, p_text: txt }); if (error) throw error; closeModal(); if (data && data.includes(LEAD_PH)) toast("Sent. Phone numbers, emails and links are removed until the lead is accepted."); else toast("Question sent. Pairhost passes it to the owner."); reload(); } catch (err) { toast(err.message, "err"); b.disabled = false; } } },
          field("Your question (one per lead)", ta, "Phone numbers, emails and links are removed until you accept."), el("button", { class: "btn primary lg", type: "submit" }, "Send question"));
        openModal(el("div", {}, el("h2", {}, "Ask the owner one question"), f)); } }, "Ask one question") : null;
      card.append(el("div", { class: "ft" }, el("span", {}, ""), el("div", { style: "display:flex;gap:6px;flex-wrap:wrap" }, ask,
        el("button", { class: "btn", type: "button", onclick: async (e) => { if (!confirm("Pass on this lead? It moves to the next co-host.")) return; e.target.disabled = true; const { error } = await sb.rpc("pass_lead", { p_offer_id: o.offer_id }); if (error) { e.target.disabled = false; return toast(error.message, "err"); } track("lead_passed"); reload(); } }, "Pass"),
        el("button", { class: "btn primary", type: "button", onclick: async (e) => { e.target.disabled = true; const { error } = await sb.rpc("accept_lead", { p_offer_id: o.offer_id }); if (error) { e.target.disabled = false; return toast(error.message, "err"); } track("lead_accepted"); toast("Lead accepted. The owner's contact is below."); reload(); } }, "Accept"))));
    }
    if (o.offer_status === "accepted") {
      const box = el("div", { class: "note", style: "margin-top:8px;font-size:14px" }, "Loading contact…"); card.append(box);
      sb.rpc("lead_contact", { p_offer_id: o.offer_id }).then(({ data, error }) => { if (error || !data) return (box.textContent = error ? error.message : "Contact not available."); box.replaceChildren(el("span", {}, el("b", {}, "Owner: "), data.name || "Name not given", el("br"), data.email ? el("a", { href: `mailto:${data.email}`, style: "text-decoration:underline" }, data.email) : null, data.email && data.phone ? " · " : null, data.phone ? el("a", { href: `tel:${data.phone}`, style: "text-decoration:underline" }, data.phone) : null, data.thread_id ? [el("br"), el("a", { href: `/inbox/${data.thread_id}`, style: "text-decoration:underline;font-weight:600" }, "Open the conversation")] : el("div", { class: "fine", style: "text-align:left" }, "Reach out within a day. Cathleen introduces you if the owner has no account yet."))); });
      if (o.credit_status) card.append(el("p", { class: "fine", style: "text-align:left;margin:6px 0 0" }, o.credit_status === "requested" ? "Credit requested. Cathleen reviews it." : o.credit_status === "credited" ? "Credited." : "Credit request declined."));
      else card.append(el("div", { class: "ft" }, el("span", {}, ""), el("button", { class: "btn", type: "button", onclick: () => {
        const why = el("select", { required: true }, el("option", { value: "" }, "Choose a reason"), el("option", { value: "wrong_contact" }, "The contact is wrong"), el("option", { value: "no_answer" }, "No answer after two messages in 7 days"), el("option", { value: "outside_town" }, "The home is outside the town stated"), el("option", { value: "other" }, "Something else"));
        const note = el("textarea", { rows: 3, maxlength: 400, placeholder: "What happened (optional)" });
        const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button[type=submit]"); b.disabled = true; try { const { error } = await sb.rpc("lead_bad", { p_offer_id: o.offer_id, p_reason: why.value, p_note: note.value }); if (error) throw error; track("lead_credit_requested", { reason: why.value }); closeModal(); toast("Credit requested. Cathleen reviews it."); reload(); } catch (err) { toast(err.message, "err"); b.disabled = false; } } },
          field("Reason", why), field("Details", note), el("button", { class: "btn primary lg", type: "submit" }, "Ask for a credit"), el("p", { class: "fine" }, "Credits above 30 percent of your leads go to review."));
        openModal(el("div", {}, el("h2", {}, "This lead was bad"), f)); } }, "This lead was bad")));
    }
    return card;
  }
  function ownerLeadsSection() {
    const host = el("div", { class: "dash-sec" }); const body = el("div", {}, el("div", { class: "tile" }, el("p", {}, "Loading…")));
    host.append(el("div", { class: "results-hd" }, el("h2", {}, "Leads"), el("span", { class: "count" }, "Owners who asked for a co-host")), body);
    const load = async () => {
      const { data, error } = await sb.from("lead_cards").select("*").order("offered_at", { ascending: false }).limit(50);
      if (error) return body.replaceChildren(el("div", { class: "tile" }, el("p", {}, "Leads could not load. Try again in a minute.")));
      if (!data.length) return body.replaceChildren(el("div", { class: "tile" }, el("p", {}, "No leads offered yet. When an owner in your towns asks Pairhost for a co-host and you are a good fit, the lead appears here with 24 hours to accept. The first 20 leads are free.")));
      body.replaceChildren(el("div", { class: "posts" }, data.map((o) => leadCard(o, load))));
    };
    load(); return host;
  }
  // Z3 co-host dashboard: leads offered, accepted, expired, credits, response time.
  function cohostStatsSection() {
    const host = el("div", { class: "dash-sec", "data-cohost-stats": "1" });
    sb.rpc("my_lead_stats").then(({ data: d, error }) => {
      if (error || !d) { host.dataset.err = error ? error.message : "empty"; return; }
      const stat = (k, v) => el("div", { class: "rq-stat" }, el("b", {}, String(v)), el("span", {}, k));
      const rt = d.median_response_minutes == null ? "none yet" : d.median_response_minutes < 60 ? `${d.median_response_minutes} min` : `${Math.round(d.median_response_minutes / 6) / 10} h`;
      host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "Your lead numbers")),
        el("div", { class: "tile" }, el("div", { class: "rq-stats", style: "grid-template-columns:repeat(3,1fr)" }, stat("offered", d.offered), stat("accepted", d.accepted), stat("expired", d.expired)),
          el("div", { class: "rq-stats", style: "grid-template-columns:repeat(3,1fr)" }, stat("open now", d.open), stat("credits", `${d.credited}${d.credit_requested ? " +" + d.credit_requested + " asked" : ""}`), stat("median reply", rt)),
          el("p", { class: "fine", style: "text-align:left;margin:10px 0 0" }, `${pl(d.free_left, "free lead", "free leads")} left. Leads expire after 24 hours; a fast reply is the best way to win the owner.`)));
    });
    return host;
  }
  function adminErrorsSection() {
    const host = el("div", { class: "dash-sec" });
    sb.from("events").select("props,created_at").eq("name", "client_error").gte("created_at", new Date(Date.now() - 7 * 864e5).toISOString()).order("created_at", { ascending: false }).limit(1000).then(({ data }) => {
      const m = new Map(); (data || []).filter((r) => !(r.props && r.props.team)).forEach((r) => { const k = (r.props.msg || "?") + "|" + (r.props.where || ""); const o = m.get(k) || { msg: r.props.msg || "?", where: r.props.where || "", n: 0, vids: new Set(), last: r.created_at }; o.n++; if (r.props.vid) o.vids.add(r.props.vid); m.set(k, o); });
      const rows = [...m.values()].sort((a, b) => b.n - a.n).slice(0, 10);
      host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "Errors, last 7 days"), el("span", { class: "count" }, "Uncaught browser errors")),
        rows.length ? el("div", { class: "posts" }, rows.map((x) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, x.msg), el("span", { class: "st live" }, `${x.n} times · ${x.vids.size || 1} visitors`)), el("p", { class: "fine" }, `${x.where} · last ${new Date(x.last).toLocaleString()}`)))) : el("p", { class: "hint" }, "No errors logged yet."));
    });
    return host;
  }
  function adminMarketsSection() {
    const host = el("div", { class: "dash-sec" });
    sb.rpc("admin_markets").then(({ data }) => { const rows = data || [];
      host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "Markets by demand"), el("span", { class: "count" }, "Listing checks and waitlist names")),
        rows.length ? el("div", { class: "posts" }, rows.map((m) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, m.market === "poconos" ? "Poconos (live)" : (m.town || m.market)), el("span", { class: "st live" }, `${m.grades} checks · ${m.waitlist} waitlist`))))) : el("p", { class: "hint" }, "No checks yet.")); });
    return host;
  }
  // Z7: one screen for Cathleen's day at the top of /admin. Each row has its one button: credits decide inline, the rest jump to the item below.
  function adminDaySection(pending, claims) {
    const host = el("div", { class: "dash-sec day", id: "admin-day" });
    const go = (id) => () => { const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); };
    const grp = (title, n, rows, empty) => el("div", { class: "day-grp" }, el("div", { class: "day-hd" }, el("b", {}, title), el("span", { class: "chip" + (n ? " warn" : "") }, String(n))), n ? rows : el("p", { class: "fine", style: "text-align:left;margin:4px 0 0" }, empty));
    const row = (text, btn) => el("div", { class: "day-row" }, el("span", {}, text), btn);
    const draw = (all, revs) => {
      const rows = (all || []).filter((r) => cfg.staging || !r.is_test), day = 864e5;
      const noTaker = rows.filter((r) => (r.state === "new" || r.state === "offered") && Date.now() - new Date(r.created_at) > day);
      const qs = rows.flatMap((r) => (r.offers || []).filter((o) => o.question && !o.answer && (o.status === "offered" || o.status === "accepted")).map((o) => [r, o]));
      const cr = rows.flatMap((r) => (r.credits || []).filter((c) => c.status === "requested").map((c) => [r, c]));
      const town = (r) => `${r.town_slug ? HM.townName(r.town_slug) : "Town not given"}${r.bedrooms != null ? `, ${r.bedrooms} BR` : ""}`;
      const decide = async (id, ok) => { const { error } = await sb.rpc("admin_decide_credit", { p_credit_id: id, p_approve: ok }); if (error) return toast(error.message, "err"); toast(ok ? "Credited" : "Declined"); load(); };
      host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "Your day")),
        grp("Co-host approvals waiting", (pending || []).length, (pending || []).map((c) => row(`${c.business_name}, waiting ${ago(c.created_at).replace(" ago", "")}`, el("button", { class: "btn primary", onclick: go("admin-approvals") }, "Review"))), "Nobody waiting."),
        grp("Leads with no taker after 24 h", noTaker.length, noTaker.map((r) => row(`${town(r)}, ${ago(r.created_at)}, ${r.state}`, el("button", { class: "btn primary", onclick: go("admin-leads") }, "Open lead"))), "Every lead under a day old or taken."),
        grp("Questions unanswered", qs.length, qs.map(([r, o]) => row(`${o.business_name} asked about ${town(r)}: ${o.question}`, el("button", { class: "btn primary", onclick: go("admin-leads") }, "Answer"))), "No owner questions waiting."),
        grp("Credit requests", cr.length, cr.map(([r, c]) => row(`${town(r)}: ${String(c.reason || "").replace(/_/g, " ")}${c.note ? ", " + c.note : ""}`, el("span", { class: "day-btns" }, el("button", { class: "btn", onclick: () => decide(c.id, false) }, "Decline"), el("button", { class: "btn primary", onclick: () => decide(c.id, true) }, "Credit")))), "No credit requests."),
        grp("Reviews and claims", (revs || []).length + (claims || []).length, [...(revs || []).map((r) => row(`${r.business_name}: ${r.rating} stars, outside review`, el("button", { class: "btn primary", onclick: go("admin-reviews") }, "Open"))), ...(claims || []).map((cl) => row(`Claim: ${cl.listings?.title || "Listing"}`, el("button", { class: "btn primary", onclick: go("admin-claims") }, "Open")))], "Nothing to approve."));
    };
    let revsCache = [];
    const load = () => Promise.all([sb.rpc("admin_leads"), sb.rpc("admin_pending_reviews")]).then(([{ data, error }, { data: rv }]) => { if (error) return host.replaceChildren(el("div", { class: "note" }, "Could not load your day: " + error.message)); revsCache = rv || []; draw(data || [], revsCache); });
    load();
    return host;
  }
  function adminLeadsSection() {
    const host = el("div", { class: "dash-sec", id: "admin-leads" });
    const draw = (all) => {
      const rows = all.filter((r) => cfg.staging || !r.is_test);
      const cnt = (st) => rows.filter((r) => r.state === st).length;
      const day = 864e5, offs = rows.flatMap((r) => r.offers || []);
      const newToday = rows.filter((r) => Date.now() - new Date(r.created_at) < day).length;
      const unanswered = offs.filter((o) => o.question && !o.answer && (o.status === "offered" || o.status === "accepted")).length;
      const stale = rows.filter((r) => (r.state === "new" || r.state === "offered") && Date.now() - new Date(r.created_at) > day).length;
      const credits = rows.reduce((n, r) => n + (r.credits || []).filter((c) => c.status === "requested").length, 0);
      const stat = (n, label, warn) => el("div", { class: "digest-stat" + (warn && n ? " warn" : "") }, el("b", {}, String(n)), el("span", {}, label));
      host.replaceChildren(el("div", { class: "digest" }, el("h2", {}, "Today's digest"),
        el("div", { class: "digest-row" }, stat(newToday, "new leads, last 24 h"), stat(unanswered, "questions to answer", true), stat(stale, "leads over 24 h old", true), stat(credits, "credit requests", true))),
        el("div", { class: "results-hd" }, el("h2", {}, "Owner leads"), el("span", { class: "count" }, `New ${cnt("new")} · Offered ${cnt("offered")} · Accepted ${cnt("accepted")} · Credited ${cnt("credited")}`)),
        rows.length ? el("div", { class: "posts" }, rows.map((r) => el("div", { class: "post" },
          el("div", { class: "top" }, el("h3", {}, `${r.town_slug ? HM.townName(r.town_slug) : "?"}${r.bedrooms != null ? `, ${r.bedrooms} BR` : ""}`), el("span", { class: "st " + (r.state === "accepted" ? "launching" : "live") }, r.state)),
          el("div", { class: "m" }, `${ago(r.created_at)} · ${r.job || "job not given"}${r.contact ? ` · ${[r.contact.name, r.contact.email, r.contact.phone].filter(Boolean).join(" · ")}` : ""}`),
          r.summary ? el("p", {}, r.summary) : null,
          el("div", { style: "display:grid;gap:6px;margin-top:8px" }, (r.offers || []).map((o) => el("div", { class: "note", style: "font-size:13px" },
            el("b", {}, o.business_name), ` · ${o.status}${o.status === "offered" ? ", " + leftText(o.expires_at) : ""}${o.credit_rate != null && o.credit_rate > 30 ? ` · credit rate ${o.credit_rate}% (review)` : ""}`,
            o.question ? el("div", {}, el("b", {}, "Question: "), o.question) : null,
            o.question && !o.answer && (o.status === "offered" || o.status === "accepted") ? (() => { const a = el("input", { placeholder: "Owner's answer (contact details are removed)", style: "width:100%;margin-top:6px" }); return el("div", {}, a, el("button", { class: "btn", style: "margin-top:6px", onclick: async () => { if (!a.value.trim()) return; const { error } = await sb.rpc("admin_answer_lead", { p_offer_id: o.id, p_text: a.value }); if (error) return toast(error.message, "err"); toast("Answer saved"); load(); } }, "Save answer")); })() : o.answer ? el("div", {}, el("b", {}, "Answer: "), o.answer) : null))),
          (r.credits || []).filter((c) => c.status === "requested").map((c) => el("div", { class: "note", style: "font-size:13px;margin-top:6px;overflow-wrap:anywhere" }, el("div", {}, `Credit requested: ${c.reason.replace(/_/g, " ")}${c.note ? ", " + c.note : ""}`), el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;margin-top:8px" }, el("button", { class: "btn", onclick: async () => { const { error } = await sb.rpc("admin_decide_credit", { p_credit_id: c.id, p_approve: false }); if (error) return toast(error.message, "err"); load(); } }, "Decline"), el("button", { class: "btn primary", onclick: async () => { const { error } = await sb.rpc("admin_decide_credit", { p_credit_id: c.id, p_approve: true }); if (error) return toast(error.message, "err"); load(); } }, "Credit")))))) ) : el("div", { class: "tile" }, el("p", {}, "No owner leads yet. They appear when an owner leaves a contact on the check or quote form.")));
    };
    const load = () => sb.rpc("admin_leads").then(({ data, error }) => { if (error) return host.replaceChildren(el("div", { class: "note" }, "Could not load leads: " + error.message)); draw(data || []); });
    host.append(el("div", { class: "tile" }, el("p", {}, "Loading leads…"))); if (sb) load(); return host;
  }
  // Z2 owner dashboard: every request in one place, and graded listings with "grade again".
  const REQ_STATE = { new: "Finding co-hosts", offered: "Offered, waiting", accepted: "Accepted", credited: "Closed", closed: "Closed" };
  function ownerRequestsSection() {
    const host = el("div", { class: "dash-sec", "data-owner-requests": "" }, el("div", { class: "results-hd" }, el("h2", {}, "My requests")), el("div", { class: "tile" }, el("p", {}, "Loading…")));
    sb.rpc("my_requests").then(({ data, error }) => {
      const rows = data || [];
      const body = error ? el("div", { class: "tile" }, el("p", {}, "Could not load your requests. Try again in a minute."))
        : !rows.length ? el("div", { class: "tile" }, el("p", {}, "No quote requests yet. Ask for two local quotes and follow them here."), el("a", { class: "btn", href: "/join/owner" }, "Get co-host quotes"))
        : el("div", { class: "posts" }, rows.map((r) => {
          const acc = r.accepted || [], n = +r.offered || 0;
          const status = acc.length ? "Accepted" : (REQ_STATE[r.state] || "Open");
          const stat = (k, v) => el("div", { class: "rq-stat" }, el("b", {}, String(v)), el("span", {}, k));
          return el("div", { class: "post req-card" },
            el("div", { class: "top" }, el("h3", {}, `${r.town_slug ? HM.townName(r.town_slug) : "Your town"}${r.bedrooms ? ", " + r.bedrooms + " BR" : ""}`), el("span", { class: "st " + (acc.length ? "launching" : "live") }, status)),
            el("div", { class: "m" }, `Sent ${ago(r.created_at)}${r.job ? " · " + r.job : ""}`),
            el("div", { class: "rq-stats" }, stat("offered", n), stat("waiting", r.waiting), stat("passed", r.passed), stat("accepted", acc.length)),
            +r.questions_waiting ? el("div", { class: "note", style: "margin-top:10px" }, el("p", { style: "margin:0 0 10px" }, el("b", {}, `${pl(+r.questions_waiting, "question", "questions")} waiting for you. `), "A co-host asked about your home; answer so they can quote."), el("a", { class: "btn primary", href: r.status_token ? `/request/${r.status_token}` : "/inbox" }, "Answer now")) : null,
            acc.length ? el("div", { style: "margin-top:10px;display:grid;gap:6px" }, acc.map((a) => el("div", { class: "rq-acc" }, el("span", {}, el("b", {}, "Accepted by "), a.slug ? el("a", { href: `/cohost/${a.slug}`, style: "text-decoration:underline" }, a.business_name) : a.business_name), a.thread_id ? el("a", { class: "btn", href: `/inbox/${a.thread_id}` }, "Open thread") : null))) : (n && !+r.questions_waiting ? el("p", { class: "fine", style: "text-align:left;margin:10px 0 0" }, "Nothing to do. We pass it to the next co-host if one does not reply in 24 hours.") : null),
            r.status_token ? el("div", { class: "ft" }, el("a", { href: `/request/${r.status_token}`, style: "text-decoration:underline;font-size:14px" }, "Open the request page"), el("span", {})) : null);
        }));
      host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "My requests"), rows.length ? el("span", { class: "count" }, String(rows.length)) : null), body);
    });
    return host;
  }
  const gradeDiff = (before, now) => {
    const bp = Object.fromEntries((before.parts || []).map((p) => [p.key, p])), out = [];
    for (const p of now.parts || []) { const o = bp[p.key]; if (!o || p.score == null || o.score == null) continue; const d = Math.round(p.score - o.score); if (d || o.grade !== p.grade) out.push({ label: p.label, d, from: o.grade, to: p.grade }); }
    return { overall: before.overall != null && now.overall != null ? Math.round(now.overall - before.overall) : null, parts: out };
  };
  const diffText = (d) => d.parts.length || d.overall ? [d.overall ? `Overall ${d.overall > 0 ? "up" : "down"} ${Math.abs(d.overall)} points` : null, ...d.parts.map((p) => `${p.label} ${p.d > 0 ? "+" : ""}${p.d} (${p.from || "n/a"} to ${p.to || "n/a"})`)].filter(Boolean) : [];
  // Z4 re-grade tracking: score path per part across every stored grade, and the three fixes worth the most points.
  const gradeTrend = (g) => {
    const hist = (g.history && g.history.length ? g.history : [{ fetched_at: g.fetched_at, overall: g.overall, grade: g.grade, parts: g.parts }]);
    const first = hist[0], lastH = hist[hist.length - 1], scored = (lastH.parts || []).filter((p) => p.score != null);
    const fixes = g.fixes || {}, FALLBACK = { title: "Rewrite the title with the town, the bedroom count and your best feature.", photos: "Add photos until you have at least 30, starting with the living room, the beds and the view.", reviews: "Ask every guest for a review within a day of checkout.", amenities: "List every amenity guests search for here, such as a hot tub, a fireplace or pets allowed.", terms: "Check the minimum stay and cleaning fee against nearby listings." };
    const next = scored.map((p) => ({ key: p.key, label: p.label, gain: Math.round((100 - p.score) / (scored.length || 1)) })).filter((x) => x.gain >= 1).sort((a, b) => b.gain - a.gain).slice(0, 3);
    const rows = (lastH.parts || []).map((p) => { const o = (first.parts || []).find((x) => x.key === p.key); const d = o && o.score != null && p.score != null ? Math.round(p.score - o.score) : null;
      return el("div", { class: "rq-acc" }, el("span", {}, el("b", {}, p.label + " "), o && hist.length > 1 ? `${o.grade || "n/a"} to ${p.grade || "n/a"}` : (p.grade || "n/a")), el("span", { class: "fine", style: "text-align:right;margin:0" }, d == null || hist.length < 2 ? "" : d === 0 ? "no change" : `${d > 0 ? "+" : ""}${d} points`)); });
    const path = hist.length > 1 ? hist.map((h) => h.overall != null ? String(h.overall) : "n/a").join(" → ") : null;
    return el("div", { class: "gr-trend" },
      hist.length > 1 ? el("div", { class: "note", style: "margin-top:10px" }, el("b", {}, `${hist.length} grades since ${shortDate(first.fetched_at)}: `), path) : null,
      hist.length > 1 ? el("div", { style: "margin-top:8px;display:grid;gap:4px" }, rows) : null,
      next.length ? el("div", { style: "margin-top:12px" }, el("h4", { style: "margin:0 0 6px;font-size:15px" }, `Do these ${next.length === 1 ? "one thing" : next.length + " things"} next`),
        el("ol", { style: "margin:0;padding-left:20px;display:grid;gap:6px;font-size:14px" }, next.map((x) => el("li", {}, el("b", {}, `${x.label}, about +${x.gain} points. `), fixes[x.key] || FALLBACK[x.key] || "Open the full report for the fix.")))) : null);
  };
  function ownerGradesSection() {
    const host = el("div", { class: "dash-sec", "data-owner-grades": "" }, el("div", { class: "results-hd" }, el("h2", {}, "My graded listings")), el("div", { class: "tile" }, el("p", {}, "Loading…")));
    const shareOf = (k) => k.replace(/^airbnb:/, "").replace(/^vrbo:/, "v");
    const chips = (parts) => (parts || []).map((p) => el("span", { class: "grade-chip" + (p.grade ? " g-" + p.grade[0] : " na") }, el("small", {}, p.label + " "), p.grade || "n/a"));
    const card = (g) => {
      const last = { overall: g.overall, parts: g.parts }, note = el("div", { "aria-live": "polite" });
      const prT = g.previous ? diffText(gradeDiff(g.previous, last)) : [];
      const parts = el("div", { class: "rq-parts" }, chips(g.parts));
      const sinceBox = el("div", { class: "note", style: "margin-top:10px;" + (prT.length ? "" : "display:none") }, prT.length ? [el("b", {}, `Since ${shortDate(g.previous.fetched_at)}: `), prT.join(" · ")] : null);
      const trendHost = el("div", {}, gradeTrend(g));
      const headKids = (x) => [el("div", {}, el("h3", {}, x.title || (x.platform === "vrbo" ? "Vrbo listing" : "Airbnb listing")), el("div", { class: "m" }, `${x.platform === "vrbo" ? "Vrbo" : "Airbnb"} · last read ${shortDate(x.fetched_at)}`)), el("span", { class: "grade-chip big" + (x.grade ? " g-" + x.grade[0] : " na") }, x.grade || "n/a", el("small", {}, x.overall != null ? ` ${x.overall}` : ""))];
      const head = el("div", { class: "top" }, ...headKids(g));
      const btn = el("button", { class: "btn", type: "button", onclick: async () => {
        btn.disabled = true; btn.textContent = "Reading your page…"; note.replaceChildren();
        const res = await callGrade({ l: shareOf(g.listing_key) });
        btn.disabled = false; btn.textContent = "Grade again";
        if (res.status !== "ok" || !res.result || !res.result.grade) return note.replaceChildren(el("p", { class: "fine", style: "text-align:left;color:var(--warn)" }, res.error || "We could not read that listing just now. Try again later."));
        const gr = res.result.grade, nowG = { overall: gr.overall, parts: (gr.parts || []).map((p) => ({ key: p.key, label: p.label, score: p.score, grade: p.grade })) };
        const fetched = res.result.fetched_at || g.fetched_at, newer = new Date(fetched) > new Date(g.fetched_at), t = diffText(gradeDiff(last, nowG));
        track("regrade", { changed: !!t.length, newer });
        if (!newer) return note.replaceChildren(el("div", { class: "note", style: "margin-top:10px" }, `Same grade, ${gr.grade || "n/a"} (${gr.overall ?? "n/a"}). Pairhost reads a public listing page at most once a week, and the last read was ${shortDate(g.fetched_at)}. Change something, then check again after a week.`));
        note.replaceChildren(el("div", { class: "note", style: "margin-top:10px" }, el("b", {}, `Now ${gr.grade || "n/a"} (${gr.overall ?? "n/a"}), was ${g.grade || "n/a"} (${g.overall ?? "n/a"}). `), t.length ? "What changed since " + shortDate(g.fetched_at) + ": " + t.join(" · ") : "Nothing changed since " + shortDate(g.fetched_at) + "."));
        Object.assign(g, { fetched_at: fetched, overall: gr.overall, grade: gr.grade, parts: nowG.parts }); sinceBox.style.display = "none";
        g.history = [...(g.history || []), { fetched_at: fetched, overall: gr.overall, grade: gr.grade, parts: nowG.parts }];
        g.fixes = Object.fromEntries((gr.parts || []).filter((p) => p.fix).map((p) => [p.key, p.fix])); trendHost.replaceChildren(gradeTrend(g));
        head.replaceChildren(...headKids(g)); parts.replaceChildren(...chips(g.parts)); last.overall = g.overall; last.parts = g.parts;
      } }, "Grade again");
      return el("div", { class: "post gr-card" }, head, parts, sinceBox, trendHost, note, el("div", { class: "ft" }, el("a", { href: `/check?l=${encodeURIComponent(shareOf(g.listing_key))}`, style: "text-decoration:underline;font-size:14px" }, "Open the full report"), btn));
    };
    sb.rpc("my_graded_listings").then(({ data, error }) => {
      const rows = data || [];
      host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "My graded listings"), rows.length ? el("span", { class: "count" }, String(rows.length)) : null),
        error ? el("div", { class: "tile" }, el("p", {}, "Could not load your grades. Try again in a minute."))
          : rows.length ? el("div", { class: "posts" }, rows.map(card))
          : el("div", { class: "tile" }, el("p", {}, "No graded listing yet. Paste your Airbnb or Vrbo link while signed in and the grade is kept here, so you can grade again after your fixes and see what moved."), el("a", { class: "btn primary", href: "/check" }, "Grade my listing")));
    });
    return host;
  }
  function viewMe() {
    if (!S.user) return el("div", { class: "wrap board" }, el("div", { class: "modal", style: "margin:40px auto;box-shadow:none;border:1px solid var(--line)" }, signinView("/me")));
    const mine = S.listings.filter((p) => p.claimed_by === S.user.id);
    // Back from Stripe: the webhook flips plan / featured_until within seconds; reload once so the dashboard shows it.
    const qs = new URLSearchParams(location.search);
    if (qs.get("checkout") === "success") { const kind = qs.get("kind"); history.replaceState(history.state, "", "/me"); track("checkout_returned", { kind }); toast(kind === "featured" ? "Payment received. Your listing shows as Featured as soon as Stripe confirms, usually within a minute." : "Welcome to Pro. Your plan activates as soon as Stripe confirms, usually within a minute."); setTimeout(async () => { await Promise.all([loadData(), loadMe()]); rerender(); }, 5000); }
    const main = el("div", { class: "wrap board" }, el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, `Hi${S.profile?.full_name ? ", " + S.profile.full_name.split(" ")[0] : ""}`), el("p", {}, S.user.email)), el("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, el("a", { class: "btn", href: "/inbox" }, "Inbox"), el("button", { class: "btn ghost", onclick: signOut }, "Sign out"))));
    // Review prompt 30 days after a confirmed match (migration 0023): banner for the owner, one per co-host, dismissable.
    if (sb && S.profile?.role !== "cohost") { const slot = el("div", {}); main.append(slot);
      sb.rpc("my_review_prompts").then(({ data }) => (data || []).forEach((r) => slot.append(el("div", { class: "note", style: "margin:0 0 16px;display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between" },
        el("span", {}, `It has been a month with ${r.business_name}. How is it going?`),
        el("span", { style: "display:flex;gap:8px" }, el("a", { class: "btn primary", href: `/review/${r.slug}` }, "Leave a review"),
          el("button", { class: "btn", onclick: async (e) => { e.target.closest(".note").remove(); await sb.rpc("dismiss_review_prompt", { p_thread_id: r.thread_id }); } }, "Not now")))))); }
    // Co-host side
    const c = S.myCohost;
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "My co-host profile"), c ? el("a", { class: "count", href: `/cohost/${c.slug}`, style: "text-decoration:underline" }, "View public page") : null),
      c ? el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, c.business_name), el("span", { class: "st " + (c.status === "live" ? "launching" : c.status === "pending" ? "live" : "underperforming") }, c.status === "live" ? "Live" : c.status === "pending" ? "Under review" : c.status)), el("p", {}, headlineOf(c)), c.status === "pending" ? el("div", { class: "note", style: "font-size:13px" }, "Cathleen Cataldo opens the link you pasted and approves you within one business day. Meanwhile, adding a photo and a headline helps owners trust your profile.") : null, el("div", { class: "m" }, `${(c.towns || []).length} towns · ${planText(c)}`),
          c.years_experience < 2 ? el("div", { class: "note", style: "font-size:13px" }, "New to co-hosting? The ", el("a", { href: "https://stan.store/discoveredintravels/p/the-airbnb-cohost-starter-kit?utm_source=pairhost&utm_medium=dashboard&utm_campaign=cohost_kit", target: "_blank", rel: "noopener", style: "text-decoration:underline;font-weight:600" }, "Co-Host Starter Kit"), " is the 7-phase workbook from the team behind this marketplace: pricing, scripts, your first owner.") : null,
          el("div", { class: "ft" }, planActions(c), el("a", { class: "btn", href: "/join/cohost", onclick: () => { WZ.cohost = { step: 1 }; saveWz("cohost"); } }, "Edit profile"), el("button", { class: "btn", type: "button", onclick: () => editCaseStudy(c) }, hasCase(c.case_study) ? "Edit case study" : "Add a case study")))
        : (() => { const t = el("div", { class: "tile" }, el("p", {}, "You do not have a co-host profile. Co-hosts get the daily property feed and can pitch owners."), el("a", { class: "btn", href: "/join/cohost" }, "Create a co-host profile")); if (sb) sb.from("cohost_claims").select("status, created_at, cohost_profiles(business_name, slug)").eq("user_id", S.user.id).order("created_at", { ascending: false }).limit(1).then(({ data }) => { const k = data && data[0]; if (!k) return; t.prepend(el("div", { class: "note", style: "margin-bottom:12px" }, el("b", {}, `Your claim on ${k.cohost_profiles?.business_name || "a listing"}: `), k.status === "pending" ? "with Cathleen for review, usually within one business day." : k.status === "verified" ? "approved. Complete your profile to go live." : "not approved. Write to support if you think that is wrong.", k.cohost_profiles?.slug ? [" ", el("a", { href: `/cohost/${k.cohost_profiles.slug}`, style: "text-decoration:underline" }, "View")] : null)); }); return t; })()));
    // Three first steps for a freshly claimed profile; disappears once all three are done.
    if (c && !isSeeded(c)) {
      const steps = [["Add your fees", c.fee_low != null], ["Add a photo", !!c.photo_url], ["Add one listing link", (c.portfolio || []).length > 0]];
      if (steps.some(([, done]) => !done)) main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Three steps to get approved"), el("span", { class: "count" }, `${steps.filter(([, d]) => d).length} of 3`)),
        el("div", { class: "tile" }, el("ul", { style: "list-style:none;padding:0;margin:0 0 10px;display:grid;gap:6px" }, steps.map(([l, done]) => el("li", {}, `${done ? "☑" : "☐"} ${l}`))),
          el("a", { class: "btn primary", href: "/join/cohost", onclick: () => { WZ.cohost = { step: 1 }; saveWz("cohost"); } }, "Finish my profile"))));
    }
    if (c && !isSeeded(c)) { const host = el("div", { class: "dash-sec" }); const draw = (n) => host.replaceChildren(strengthTile("Complete your profile", (c.status === "live" ? "Optional, and each one helps owners choose you. Profiles under 60% are live and receive leads; they just rank after complete ones." : "Cathleen reviews every new profile within one business day. Once she approves it, your profile goes live and owners can find you and send leads. Filling these in now helps owners choose you."), cohostStrengthRows(c, n))); draw(0); main.append(host);
      if (sb) sb.from("cohost_references").select("id", { count: "exact", head: true }).eq("cohost_profile_id", c.id).then(({ count }) => { if (count) draw(count); }); }
    if (c && c.status === "live" && !isSeeded(c) && sb) main.append(cohostStatsSection(), ownerLeadsSection());
    if (c && c.status === "live") main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Your leads"), el("a", { class: "count", href: "/leads", style: "text-decoration:underline" }, "Open the Leads desk")), el("div", { class: "tile" }, el("p", {}, `${(n => n === 1 ? "1 owner seeking a co-host matches" : n + " owners seeking a co-host match")(leadsFor(c).length)} your towns and tiers right now. The Leads desk ranks them, drafts your pitch step by step, and tells you when to follow up.`), el("a", { class: "btn primary", href: "/leads" }, "Work my leads"))));
    // Review link: co-hosts share it with past and current clients; it opens the review form on their profile.
    if (c && c.status === "live") { const rlink = `https://pairhost.co/review/${c.slug}`;
      main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Your review link"), el("span", { class: "count" }, "Ask clients to review you")),
        el("div", { class: "tile" }, el("p", {}, "Send this to owners you work or worked with. It opens a two-minute review form. Reviews from past clients are approved by Cathleen before they show."), el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center" }, el("input", { readonly: true, value: rlink, "aria-label": "Your review link", style: "flex:1;min-width:240px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;font-size:14px", onclick: (e) => e.target.select() }), el("button", { class: "btn primary", onclick: async () => { try { await navigator.clipboard.writeText(rlink); toast("Link copied"); } catch (_) { toast("Select the link and copy it.", "err"); } } }, "Copy link"))))); }
    // Co-host badge: approved co-hosts paste it on their own site or listing profile; it links back to their Pairhost profile.
    if (c && c.status === "live" && !isSeeded(c)) { const url = `https://pairhost.co/cohost/${c.slug}?utm_source=badge`;
      const snip = `<a href="${url}" target="_blank" rel="noopener"><img src="https://pairhost.co/brand/checked-badge.svg" width="220" height="48" alt="${String(c.business_name).replace(/"/g, "&quot;")} is checked on Pairhost"></a>`;
      main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Your Pairhost badge"), el("span", { class: "count" }, "Show owners you are approved")),
        el("div", { class: "tile" }, el("img", { src: "/brand/checked-badge.svg", width: 220, height: 48, alt: "Checked on Pairhost badge", style: "display:block;margin:0 0 12px;max-width:100%;height:auto" }),
          el("p", {}, "Paste this on your website, your Instagram link page or your listing profile. It links to your Pairhost profile."),
          el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start" }, el("textarea", { readonly: true, "aria-label": "Badge code", rows: 6, style: "flex:1;min-width:240px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;font-size:13px;font-family:ui-monospace,monospace", onclick: (e) => e.target.select() }, snip),
            el("button", { class: "btn primary", onclick: async () => { try { await navigator.clipboard.writeText(snip); track("badge_copied", {}); toast("Badge code copied"); } catch (_) { toast("Select the code and copy it.", "err"); } } }, "Copy code"))))); }
    // Referral link (migration 0013): owners who sign up through it are credited to this co-host.
    if (c && c.status === "live" && sb) { const link = `https://pairhost.co/join/owner?ref=${c.slug}`; const list = el("div", { class: "tile" }, el("p", {}, "Loading…"));
      main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Your referral link"), el("span", { class: "count" }, "Owners you bring are credited to you")),
        el("div", { class: "tile", style: "margin-bottom:10px" }, el("p", {}, "Share this with owners you meet. They land on Get quotes and you are named as the referrer. Referred owners are credited to you."), el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center" }, el("input", { readonly: true, value: link, style: "flex:1;min-width:240px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;font-size:14px", onclick: (e) => e.target.select() }), el("button", { class: "btn primary", onclick: async () => { try { await navigator.clipboard.writeText(link); toast("Link copied"); } catch (_) { toast("Select the link and copy it", "err"); } track("referral_link_copied"); } }, "Copy link"))), list));
      sb.rpc("my_referrals").then(({ data }) => { const rows = data || []; list.replaceChildren(rows.length ? el("div", { class: "mtable-wrap" }, el("table", { class: "mtable" }, el("thead", {}, el("tr", {}, ["Owner", "Joined", "Town", "Status"].map((h) => el("th", {}, h)))), el("tbody", {}, rows.map((r) => el("tr", {}, el("td", {}, r.name), el("td", {}, ago(r.referred_at)), el("td", {}, r.town_slug ? HM.townName(r.town_slug) : "Not yet"), el("td", {}, r.listing_on ? "Getting quotes" : r.listings ? "Property saved, Off" : "Account only")))))) : el("p", {}, "No referrals yet. The first owner who signs up through your link appears here.")); }); }
    // Blocked people (migration 0008): unblocking restores their threads and lets them message again.
    if (sb && S.standing && (S.standing.blocked || []).length) { const box = el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Blocked")), el("div", { class: "tile" }, el("p", {}, "Loading…"))); main.append(box);
      sb.rpc("my_blocks").then(({ data }) => { box.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, `Blocked (${(data || []).length})`)), el("div", { class: "tile" }, (data || []).length ? el("div", { class: "pills" }, data.map((b) => el("span", { class: "pill", style: "display:inline-flex;gap:8px;align-items:center" }, b.business_name || b.name, el("button", { class: "btn ghost", style: "padding:2px 8px;font-size:12px", onclick: async () => { const { error } = await sb.from("blocks").delete().eq("blocked_id", b.blocked_id).eq("blocker_id", S.user.id); if (error) return toast(error.message, "err"); toast("Unblocked"); await loadMe(); rerender(); } }, "Unblock")))) : el("p", {}, "Nobody blocked."))); }); }
    if (S.profile?.is_admin) main.append(el("div", { class: "dash-sec" }, el("a", { class: "btn", href: "/admin" }, "Admin panel")));
    main.append(el("div", { class: "dash-sec" }, el("a", { class: "btn", href: "/preferences" }, "Email and text preferences")));
    // Saved searches
    if (sb) sb.from("saved_searches").select("*").eq("user_id", S.user.id).then(({ data }) => { if (!data || !data.length) return; main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Saved searches")), el("div", { class: "posts" }, data.map((s) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, s.kind === "listings" ? "Property feed" : "Co-hosts"), el("span", { class: "m" }, s.frequency)), el("div", { class: "m" }, Object.entries(s.filters || {}).filter(([k, v]) => v && v !== "all" && v !== "newest" && k !== "showOff").map(([k, v]) => `${k}: ${v}`).join(" · ") || "Everything"), el("div", { class: "ft" }, el("span", {}, s.last_sent_at ? `Last digest ${ago(s.last_sent_at)}` : EMAIL_ENABLED ? "Digest starts when email is live" : "Shown on your dashboard"), el("button", { class: "btn", onclick: async () => { await sb.from("saved_searches").delete().eq("id", s.id); rerender(); } }, "Delete"))))))); });
    if (sb && !(c && !isSeeded(c) && c.status === "live")) main.append(ownerRequestsSection(), ownerGradesSection());
    // Owner side
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "My properties"), el("a", { class: "btn primary", href: "/join/owner", onclick: () => { WZ.owner = { step: S.user ? 1 : 0 }; saveWz("owner"); } }, "Add a property")),
      mine.length ? el("div", { class: "posts" }, mine.map((p) => el("div", { class: "post" },
        el("div", { class: "top" }, el("h3", {}, el("a", { href: `/property/${p.id}` }, p.title)), el("label", { class: "toggle" }, el("input", { type: "checkbox", checked: p.status === "on", onchange: () => toggleListing(p) }), el("span", {}, p.status === "on" ? "On" : "Off"))),
        el("div", { class: "m" }, `${HM.townName(p.town_slug)} · ${STAGE[p.stage || "live"]}${p.url ? (p.verified_listing ? " · Listing checked" : " · Listing not yet checked") : ""}${p.private_search ? ` · 🔒 Private${(p.hidden_cohost_ids || []).length ? `, hidden from ${p.hidden_cohost_ids.length} co-host${p.hidden_cohost_ids.length > 1 ? "s" : ""}` : ""}` : ""}`),
        el("p", {}, p.brief?.notes ? p.brief.notes.slice(0, 160) + (p.brief.notes.length > 160 ? "…" : "") : "No brief yet."),
        el("div", { class: "ft" }, el("span", { "data-pitches-for": p.id }, p.status === "on" ? `On since ${ago(p.turned_on_at)}` : "Hidden from co-hosts"), el("div", { style: "display:flex;gap:6px;flex-wrap:wrap" }, p.status === "on" ? (isFeatured(p) ? el("span", { class: "badge pro", style: "align-self:center" }, `★ Featured until ${shortDate(p.featured_until)}`) : el("button", { class: "btn", onclick: () => featureListing(p) }, "★ Feature this listing")) : null, el("button", { class: "btn", onclick: () => editBrief(p) }, "Edit brief"), el("button", { class: "btn", onclick: () => editPrivacy(p) }, p.private_search ? "🔒 Privacy" : "Privacy"), p.url && !p.verified_listing ? el("button", { class: "btn", onclick: () => claimListing(p) }, "Verify") : null)))))
        : el("div", { class: "tile" }, el("p", {}, "No properties yet. Add a live listing, a home you are converting or refreshing, or a build in progress.")),
      sb && EMAIL_ENABLED ? el("label", { class: "fine", style: "display:flex;gap:8px;align-items:center;margin-top:10px;text-align:left" }, el("input", { type: "checkbox", checked: S.profile?.market_email !== false, onchange: async (e) => { const { error } = await sb.from("profiles").update({ market_email: e.target.checked }).eq("id", S.user.id); if (error) return toast(error.message, "err"); if (S.profile) S.profile.market_email = e.target.checked; toast(e.target.checked ? "You will get the monthly market email" : "Market email off"); } }), "Send me the monthly market email for my towns (local fees, who is hiring)") : null));
    if (mine.length) { const p = mine[0]; const edit = { href: "#", onclick: (e) => { e.preventDefault(); editBrief(p); } };
      const rows = [{ label: "Add photos", why: "Co-hosts quote faster when they can see the place.", done: (p.photos || []).length > 0, ...edit }, { label: "Write a short brief", why: "A few lines on what you want.", done: !!(p.brief && p.brief.notes), ...edit }, { label: "Pick your must-haves", why: "Services you need, so quotes fit.", done: !!(p.brief && (p.brief.needs || []).length), ...edit }];
      const sec = [...main.querySelectorAll(".dash-sec")].find((x) => x.textContent.startsWith("My properties")); if (sec) sec.append(strengthTile("Complete your property", p.private_search ? "Private searches show co-hosts the reveal line instead of photos; the brief and must-haves still help." : "Add photos, a short brief and your must-haves; co-hosts quote faster when they can see the place.", rows)); }
    // Wedge 4: quotes so far against the 48-hour promise.
    if (sb && mine.some((p) => p.status === "on")) sb.rpc("my_listing_pitches").then(({ data }) => { (data || []).forEach((r) => { const p = mine.find((x) => x.id === r.listing_id); const span = main.querySelector(`[data-pitches-for="${r.listing_id}"]`); if (!p || !span || p.status !== "on") return; const hrs = p.turned_on_at ? (Date.now() - new Date(p.turned_on_at)) / 36e5 : 0; span.textContent = `${r.pitches} quote${r.pitches === 1 ? "" : "s"} so far · On ${ago(p.turned_on_at)}`; if (r.pitches >= 2) span.append(" · ", el("a", { href: `/compare/${p.id}`, style: "text-decoration:underline;font-weight:600" }, "Compare quotes")); if (r.pitches < 3) span.append(el("span", { class: "fine", style: "display:block" }, hrs < 48 ? `3 quotes within 48 hours or Pairhost finds them (${Math.max(0, Math.round(48 - hrs))} h left)` : "Under 3 quotes at 48 h: Cathleen is hand-matching co-hosts for you")); }); });
    // Owners (no co-host profile) see their properties first.
    if (!S.myCohost && S.profile?.role !== "cohost") { const secs = [...main.querySelectorAll(".dash-sec")]; const own = secs.find((x) => x.textContent.startsWith("My properties")); const co = secs.find((x) => x.textContent.startsWith("My co-host profile")); if (own && co) main.insertBefore(own, co); }
    // Danger zone (App Review 5.1.1(v)): in-app account deletion.
    if (sb) main.append(el("div", { class: "dash-sec danger" }, el("div", { class: "results-hd" }, el("h2", {}, "Danger zone")), el("div", { class: "tile" }, el("p", {}, "Delete your account and everything in it: profile, the properties you added, conversations, photos and documents. Properties you claimed from public data go back to unclaimed. Any plan on the account ends at once."), el("button", { class: "btn danger", onclick: deleteAccountDialog }, "Delete my account"))));
    // Claims
    if (sb) sb.from("claims").select("*, listings(title)").eq("user_id", S.user.id).order("created_at", { ascending: false }).then(({ data }) => { if (!data || !data.length) return; main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Ownership checks")), el("div", { class: "posts" }, data.map((cl) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, cl.listings?.title || "Listing"), el("span", { class: "st " + (cl.status === "verified" ? "launching" : cl.status === "pending" ? "live" : "underperforming") }, cl.status)), el("div", { class: "m" }, "Code: ", el("span", { class: "code inline" }, cl.code)), el("div", { class: "ft" }, el("span", {}, `Created ${ago(cl.created_at)}`), cl.status === "pending" ? el("button", { class: "btn", onclick: () => openModal(claimInstructions(cl, S.listings.find((x) => x.id === cl.listing_id) || {})) }, "Check now") : null)))))); });
    return main;
  }
  // Case study (migration 0034): one short before and after in the co-host's own words, filled from the dashboard, hidden on the profile when empty. Numbers are optional and always labelled as reported by the co-host.
  const hasCase = (cs) => !!(cs && ((cs.before || "").trim() || (cs.after || "").trim()));
  function caseStudyView(cs) {
    if (!hasCase(cs)) return null;
    const town = cs.town_slug ? HM.townName(cs.town_slug) : "", head = [cs.property_type, town && `in ${town}`].filter(Boolean).join(" ");
    const nums = [cs.revenue_before ? `Yearly revenue before: ${money(cs.revenue_before)}` : null, cs.revenue_after ? `after: ${money(cs.revenue_after)}` : null].filter(Boolean);
    return el("div", { class: "sec" }, el("h3", {}, "Case study"), head ? el("p", { class: "fine", style: "text-align:left;margin:0 0 8px" }, head) : null,
      (cs.before || "").trim() ? el("p", {}, el("b", {}, "Before: "), cs.before) : null, (cs.after || "").trim() ? el("p", {}, el("b", {}, "After: "), cs.after) : null,
      nums.length ? el("p", { class: "fine", style: "text-align:left" }, nums.join(", "), ". Reported by the co-host, not checked by Pairhost.") : null);
  }
  function editCaseStudy(c) {
    const cs = c.case_study || {};
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const o = readForm(f), b = f.querySelector("button[type=submit]"); b.disabled = true;
      const t = (v) => String(v || "").trim().slice(0, 1200), n = (v) => (v !== "" && v != null && +v >= 0 ? Math.round(+v) : null);
      const next = { property_type: o.property_type || null, town_slug: o.town_slug || null, before: t(o.before), after: t(o.after), revenue_before: n(o.revenue_before), revenue_after: n(o.revenue_after) };
      const { error } = await sb.from("cohost_profiles").update({ case_study: hasCase(next) ? next : null }).eq("id", c.id);
      if (error) { b.disabled = false; return toast(error.message, "err"); }
      await loadMe(); await loadData(); closeModal(); rerender(); toast(hasCase(next) ? "Case study saved" : "Case study removed"); } },
      el("div", { class: "two" }, field("Property type", el("select", { name: "property_type" }, el("option", { value: "" }, "Choose one"), T.propertyTypes.map((x) => el("option", { selected: cs.property_type === x }, x)))), field("Town", townSelect("town_slug", cs.town_slug || "", { any: "Choose a town" }))),
      field("Before: how it was when you started", el("textarea", { name: "before", maxlength: 1200, style: "min-height:90px", placeholder: "Few reviews, a 3.9 rating, empty midweek nights…" }, cs.before || "")),
      field("After: what changed", el("textarea", { name: "after", maxlength: 1200, style: "min-height:90px", placeholder: "What you did and what happened, in your own words." }, cs.after || "")),
      el("div", { class: "two" }, field("Yearly revenue before ($, optional)", el("input", { type: "number", name: "revenue_before", min: 0, value: cs.revenue_before ?? "" })), field("Yearly revenue after ($, optional)", el("input", { type: "number", name: "revenue_after", min: 0, value: cs.revenue_after ?? "" }))),
      el("p", { class: "hint", style: "margin:0" }, "Numbers show as \"Reported by the co-host, not checked by Pairhost.\" Leave Before and After empty and save to remove the case study."),
      el("button", { class: "btn primary lg", type: "submit" }, "Save"));
    openModal(el("div", {}, el("h2", {}, "Case study"), el("p", { class: "lead" }, "One property you improved, in your own words. Owners see it on your profile."), f));
  }
  function editBrief(p) {
    const b = p.brief || {};
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const o = readForm(f); const files = [...(f.querySelector("input[name=photos]").files || [])].slice(0, 6); const photos = [...(p.photos || [])]; try { for (const fl of files) photos.push(await uploadPhoto(fl, "listing")); } catch (err) { return toast(err.message || String(err), "err"); } const { error } = await sb.from("listings").update({ brief: { needs: [].concat(o.needs || []), start_date: o.start_date, fee_preference: o.fee_preference, notes: o.notes }, url: o.url || p.url, target_launch: o.target_launch || p.target_launch, photos: photos.slice(0, 6) }).eq("id", p.id); if (error) return toast(error.message, "err"); closeModal(); await loadData(); rerender(); toast("Saved"); } },
      field("What you need", checks("needs", [...T.services, "Full-service"], b.needs || [])), el("div", { class: "two" }, field("Start", el("input", { name: "start_date", value: b.start_date || "" })), field("Fee preference", el("select", { name: "fee_preference" }, [["any", "Open to any"], ...Object.entries(T.feeModel)].map(([k, v]) => el("option", { value: k, selected: b.fee_preference === k }, v))))),
      p.stage !== "live" ? field("Target launch", el("input", { name: "target_launch", value: p.target_launch || "" })) : field("Listing link", el("input", { name: "url", type: "url", value: p.url || "", placeholder: "https://www.airbnb.com/rooms/…" })),
      field("Notes to co-hosts", el("textarea", { name: "notes", required: true }, b.notes || "")), field("Add photos (up to 6)", el("input", { type: "file", name: "photos", accept: "image/*", multiple: true })), el("button", { class: "btn primary lg" }, "Save"));
    openModal(el("div", {}, el("h2", {}, "Edit brief"), el("p", { class: "lead" }, p.title), f));
  }

  // ---------- Inbox ----------
  // One realtime channel at a time; torn down whenever the inbox is left or re-rendered.
  let inboxChan = null;
  function unsubInbox() { if (inboxChan && sb) { try { sb.removeChannel(inboxChan); } catch (_) {} } inboxChan = null; }
  async function viewInbox(threadId, token) {
    unsubInbox();
    const main = el("div", { class: "wrap board" });
    if (!S.user) { main.append(el("div", { class: "modal", style: "margin:40px auto;box-shadow:none;border:1px solid var(--line)" }, signinView("/inbox"))); return main; }
    main.append(el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, "Inbox"), el("p", {}, "Owners and co-hosts talk here. Share contact details when you are both ready."))));
    const oqBox = el("div", {}); main.append(oqBox);
    sb.rpc("owner_lead_questions").then(({ data: qs }) => { if (!qs || !qs.length) return; oqBox.append(el("div", { class: "note", style: "margin-bottom:14px" }, el("b", {}, qs.length > 1 ? "Co-hosts have questions about your home" : "A co-host has a question about your home"), el("p", { class: "fine", style: "text-align:left;margin:4px 0 0" }, "Answer to keep your request moving. Contact details stay private until you both agree to talk."), ...qs.map((q) => answerBox(q.question, async (txt) => { const { error } = await sb.rpc("owner_answer_question", { p_offer_id: q.offer_id, p_text: txt }); if (error) throw error; oqBox.replaceChildren(); })))); });
    const layout = el("div", { class: "inbox" }); main.append(layout); { const h = document.querySelector(".hdr"); if (h) document.documentElement.style.setProperty("--hdr-h", h.offsetHeight + "px"); }
    const list = el("div", { class: "threads" }, el("div", { class: "empty", style: "padding:24px" }, "Loading…")); const pane = el("div", { class: "pane" }); layout.append(list, pane);
    const { data: threads } = await sb.from("threads").select("*").order("last_message_at", { ascending: false, nullsFirst: false });
    list.innerHTML = "";
    if (!threads || !threads.length) {
      const isCo = !!S.myCohost;
      list.append(el("div", { class: "empty", style: "padding:24px" }, isCo ? "No conversations yet. Owners message you first, after you pitch on a property. Your pitch opens the conversation." : "No conversations yet. Message a co-host from their profile, or pitch a property from the feed."));
      pane.append(el("div", { class: "empty", style: "padding:32px;text-align:center" }, el("p", { style: "margin:0 0 14px" }, isCo ? "Find a property that needs a co-host and send your first pitch." : "Browse vetted co-hosts and send your first message."), el("a", { class: "btn primary", href: isCo ? "/properties" : "/cohosts" }, isCo ? "See the property feed" : "Browse co-hosts")));
      return main; }
    const labels = await Promise.all(threads.map((t) => sb.rpc("thread_counterpart", { p_thread_id: t.id }).then(({ data }) => (data && data[0]) || {})));
    threads.forEach((t, k) => list.append(el("a", { class: "thread" + (t.id === threadId ? " on" : ""), href: `/inbox/${t.id}` }, el("b", {}, labels[k].business_name || labels[k].name || "Conversation"), el("span", {}, labels[k].listing_title || (labels[k].business_name ? "Direct message" : "")), el("small", {}, ago(t.last_message_at)))));
    const t = threads.find((x) => x.id === threadId) || threads[0]; if (!threadId) { if (token === undefined || token === renderSeq) { history.replaceState(history.state, "", `/inbox/${t.id}`); render(); } return main; }
    const lab = labels[threads.indexOf(t)];
    const { data: msgs } = await sb.from("messages").select("*").eq("thread_id", t.id).order("created_at");
    if (S.myCohost) pushPrePrompt("thread");
    sb.rpc("mark_thread_read", { p_thread_id: t.id }).then(() => sb.rpc("unread_count").then(({ data }) => { S.unread = data || 0; renderHeader(); }));
    // Contact unlock: both sides must share before emails/phones are revealed.
    const contactBox = el("div", { class: "contact" });
    const renderContacts = (info) => { contactBox.innerHTML = ""; if (info.owner) { contactBox.append(el("b", {}, "Contact details unlocked"), el("div", {}, `${info.owner.name || "Owner"}: ${info.owner.email || ""} ${info.owner.phone || ""}`), el("div", {}, `${info.cohost.name || "Co-host"}: ${info.cohost.email || ""} ${info.cohost.phone || ""}`)); return; } const meOwner = t.owner_user_id === S.user.id; const iShared = meOwner ? info.owner_shared : info.cohost_shared; const theyShared = meOwner ? info.cohost_shared : info.owner_shared; contactBox.append(iShared ? el("span", { class: "fine" }, theyShared ? "" : "You shared your contact. Waiting for the other side.") : el("button", { class: "btn", onclick: async () => { const { data, error } = await sb.rpc("share_contact", { p_thread_id: t.id }); if (error) return toast(error.message, "err"); renderContacts(data); track("contact_shared"); } }, theyShared ? "They shared their contact. Share yours to unlock" : "Share my contact details")); };
    sb.rpc("thread_contacts", { p_thread_id: t.id }).then(({ data }) => data && renderContacts(data));
    // Messages are appended in place (own sends and realtime arrivals); the page is not rebuilt, so the composer keeps focus and scroll.
    const seen = new Set((msgs || []).map((m) => m.id));
    const bubble = (m) => el("div", { class: "msg" + (m.sender_id === S.user.id ? " me" : "") }, el("div", {}, m.body), el("small", {}, ago(m.created_at)));
    const msgBox = el("div", { class: "msgs" }, (msgs || []).map(bubble));
    const addMsg = (m) => { if (!m || seen.has(m.id)) return; seen.add(m.id); const stick = m.sender_id === S.user.id || msgBox.scrollHeight - msgBox.scrollTop - msgBox.clientHeight < 80; msgBox.append(bubble(m)); if (stick) msgBox.scrollTop = msgBox.scrollHeight; };
    const ta = el("textarea", { required: true, placeholder: "Write a reply…", style: "min-height:60px" });
    const sendBtn = el("button", { class: "btn primary" }, "Send");
    const send = el("form", { class: "send", onsubmit: async (e) => { e.preventDefault(); const body = ta.value.trim(); if (!body || sendBtn.disabled) return; sendBtn.disabled = true; const { data: mid, error } = await sb.rpc("send_message", { p_thread_id: t.id, p_body: body }); sendBtn.disabled = false; if (error) return toast(error.message, "err"); ta.value = ""; addMsg({ id: mid, thread_id: t.id, sender_id: S.user.id, body, created_at: new Date().toISOString() }); ta.focus(); } }, ta, sendBtn);
    ta.onkeydown = (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send.requestSubmit(); } };
    const meOwner = t.owner_user_id === S.user.id;
    const revealBox = lab.private_search ? (meOwner ? (lab.revealed ? el("span", { class: "fine" }, "Property revealed") : el("button", { class: "btn", onclick: async () => { if (!confirm("Share your property's title, town, area and listing link with this co-host? Only they will see it.")) return; const { error } = await sb.rpc("reveal_listing", { p_thread_id: t.id }); if (error) return toast(error.message, "err"); track("listing_revealed"); rerender(); } }, "🔒 Reveal my property")) : (lab.revealed ? null : el("span", { class: "fine" }, "🔒 Owner is searching privately. Details arrive when they reveal them."))) : null;
    const safety = el("button", { class: "btn ghost", style: "font-size:12px;padding:6px 10px;color:#6a6a6a", title: "Report or block", onclick: () => reportDialog(t, lab) }, "Report or block");
    // Either side marks a hire (migration 0011 report_hire); it feeds the co-host's win rate in Pro analytics.
    // Wedge 1 handover: first press proposes, the other side confirms (mark_working_together, migration 0019). A match turns the
    // listing Off and opens the handover checklist below the thread. report_hire's hired_at is reused as the proposal.
    const matched = !!t.matched_at; const proposedByMe = !matched && t.hired_at && t.hired_by === S.user.id; const proposedByThem = !matched && t.hired_at && t.hired_by && t.hired_by !== S.user.id;
    const hiredBtn = el("button", { class: "btn" + (matched ? " ghost" : proposedByThem ? " primary" : ""), style: "font-size:12px;padding:6px 10px", title: "Did you agree to work together?", onclick: async () => {
      if (matched) { if (!confirm("Undo the match? The handover checklist stays saved.")) return; const { error } = await sb.rpc("mark_working_together", { p_thread_id: t.id, p_on: false }); if (error) return toast(error.message, "err"); toast("Match undone"); rerender(); return; }
      if (proposedByMe) { if (!confirm("Withdraw \"we're working together\"?")) return; const { error } = await sb.rpc("mark_working_together", { p_thread_id: t.id, p_on: false }); if (error) return toast(error.message, "err"); rerender(); return; }
      if (!confirm(proposedByThem ? "Confirm you are working together? The listing goes Off and the handover checklist opens for both of you." : "Tell the other side you want to work together? They confirm, then the listing goes Off and the handover checklist opens.")) return;
      const { data, error } = await sb.rpc("mark_working_together", { p_thread_id: t.id, p_on: true }); if (error) return toast(error.message, "err");
      track(data?.state === "matched" ? "match_confirmed" : "match_proposed"); toast(data?.state === "matched" ? "Matched. Congratulations, the handover checklist is below." : "Sent. The other side confirms and the handover opens."); if (data?.state === "matched") await loadData(); rerender(); } },
      matched ? "✓ Working together" : proposedByThem ? "Confirm: we're working together" : proposedByMe ? "Waiting for their confirm" : "We're working together");
    pane.append(...[el("div", { class: "pane-hd" }, el("b", {}, lab.business_name || lab.name || "Conversation"), lab.slug ? el("a", { href: `/cohost/${lab.slug}`, style: "text-decoration:underline;font-size:13px" }, "View profile") : null, lab.listing_title ? el("span", { class: "pane-sub" }, lab.listing_title) : null, el("span", { style: "margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap" }, revealBox, contactBox, hiredBtn, safety)),
      proposedByThem ? el("div", { class: "note", style: "margin:10px 18px 0;font-size:13px" }, `${lab.business_name || lab.name || "The other side"} says you are working together. Confirm with the button above and the handover checklist opens for both of you.`) : null,
      // Wedge 1 reveal nudge: after the co-host's first message, the owner is asked to reveal; the co-host sees that quotes are provisional.
      lab.private_search && !lab.revealed && (msgs || []).some((m) => m.sender_id === t.cohost_user_id) ? (meOwner
        ? el("div", { class: "note", style: "margin:10px 18px 0;font-size:13px;display:flex;gap:10px;align-items:center;flex-wrap:wrap" }, el("span", { style: "flex:1;min-width:200px" }, "Co-hosts can only quote what they can see. Reveal your property to this co-host? Only they will see it."), el("button", { class: "btn primary", style: "font-size:12px;padding:6px 10px", onclick: async () => { if (!confirm("Share your property's title, town, area and listing link with this co-host? Only they will see it.")) return; const { error } = await sb.rpc("reveal_listing", { p_thread_id: t.id }); if (error) return toast(error.message, "err"); track("listing_revealed", { from: "nudge" }); rerender(); } }, "Reveal to this co-host"))
        : el("div", { class: "fine", style: "margin:10px 18px 0;text-align:left" }, "Your quote is provisional until the owner reveals the property. Ask for what you need to firm it up.")) : null,
      msgBox, send, matched ? handoverPanel(t, lab, meOwner) : null].filter(Boolean));
    setTimeout(() => (msgBox.scrollTop = msgBox.scrollHeight), 0);
    if (token !== undefined && token !== renderSeq) return main; // navigated away while loading
    inboxChan = sb.channel("t-" + t.id).on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `thread_id=eq.${t.id}` }, (payload) => {
      addMsg(payload.new);
      if (payload.new && payload.new.sender_id !== S.user.id) sb.rpc("mark_thread_read", { p_thread_id: t.id }).then(() => sb.rpc("unread_count").then(({ data }) => { S.unread = data || 0; renderHeader(); }));
    }).subscribe();
    return main;
  }

  // Wedge 4 pitch comparison: one column per co-host who pitched the owner's listing.
  const firstThirtyDays = (body) => { const t = String(body || ""); const m = t.match(/(?:first|30)\s*(?:30\s*)?days?[^.\n]*[.\n]?([^\n]{0,240})/i); if (m) return (m[0] || "").trim().slice(0, 260); const para = t.split(/\n+/).find((x) => x.length > 60) || t; return para.trim().slice(0, 220); };
  async function viewCompare(listingId) {
    const main = el("div", { class: "wrap board" });
    if (!S.user) { main.append(el("div", { class: "modal", style: "margin:40px auto;box-shadow:none;border:1px solid var(--line)" }, signinView(`/compare/${listingId}`))); return main; }
    const p = S.listings.find((x) => x.id === listingId); if (!p || p.claimed_by !== S.user.id) { main.append(el("p", {}, S.loaded ? "Only the owner can compare quotes on a listing." : "Loading…")); return main; }
    setMeta(`Compare quotes · ${p.title} · Pairhost`, "Side-by-side co-host quotes.");
    const { data: pitches } = await sb.from("pitches").select("cohost_profile_id, thread_id, created_at").eq("listing_id", listingId).order("created_at");
    const cols = []; for (const pt of pitches || []) { const c = S.cohosts.find((x) => x.id === pt.cohost_profile_id); if (!c) continue; const { data: first } = await sb.from("messages").select("body").eq("thread_id", pt.thread_id).eq("sender_id", c.user_id).order("created_at").limit(1).maybeSingle(); cols.push({ c, pt, first: first?.body || "" }); }
    main.append(el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, "Compare quotes"), el("p", {}, `${p.title} · ${cols.length} pitch${cols.length === 1 ? "" : "es"}. Fees and terms are what each co-host published; the plan line is from their pitch.`)), el("a", { class: "btn", href: "/me" }, "Dashboard")));
    if (cols.length < 2) { main.append(el("div", { class: "tile" }, el("p", {}, cols.length ? "One pitch so far. Compare opens with two or more; three arrive within 48 hours or Pairhost finds them." : "No pitches yet."), cols.length ? el("a", { class: "btn", href: `/inbox/${cols[0].pt.thread_id}` }, "Open the conversation") : null)); return main; }
    const rows = [["Fee", (c) => feeText(c)], ["Onboarding fee", (c) => c.onboarding_fee != null ? (c.onboarding_fee ? money(c.onboarding_fee) : "None") : "Not stated"], ["Minimum term", (c) => c.min_term_months ? `${c.min_term_months} months` : "None"], ["Capacity", (c) => c.capacity_open != null ? (c.capacity_open ? `Room for ${c.capacity_open}${c.capacity_when && c.capacity_when !== "now" ? " from " + c.capacity_when : ""}` : "Full") : "Not stated"], ["Experience", (c) => expLine(c)], ["Towns", (c) => (c.towns || []).map(HM.townName).join(", ") + (c.remote_ok ? " · remote" : "")], ["Drive", (c) => driveNote(c, p.town_slug) || "n/a"], ["Specialties", (c) => (c.specialties || []).join(", ") || "None listed"], ["Platforms", (c) => cohostPlatforms(c).map((k) => PLATFORM[k]).join(", ") || "Not stated"], ["Checked", (c) => c.verified ? "Listing checked by Cathleen" : "Profile approved, listing not yet checked"], ["Rating", (c) => c.rating ? `★ ${(+c.rating).toFixed(2)} (${c.review_count})` : "New"]];
    const th = (x) => el("th", { style: "padding:10px 8px;text-align:left;vertical-align:top;border-bottom:1px solid var(--line)" }, x); const td = (x) => el("td", { style: "padding:10px 8px;vertical-align:top;border-bottom:1px solid var(--line);font-size:14px" }, x);
    main.append(el("div", { class: "mtable-wrap" }, el("table", { class: "mtable", style: "min-width:720px" },
      el("thead", {}, el("tr", {}, th(""), ...cols.map(({ c }) => th(el("a", { href: `/cohost/${c.slug}`, style: "text-decoration:underline;font-weight:700" }, c.business_name))))),
      el("tbody", {}, ...rows.map(([label, fn]) => el("tr", {}, td(el("b", {}, label)), ...cols.map(({ c }) => td(fn(c))))),
        el("tr", {}, td(el("b", {}, "Their first 30 days")), ...cols.map(({ first }) => td(el("span", { class: "fine", style: "text-align:left;display:block" }, firstThirtyDays(first) || "See the pitch")))),
        el("tr", {}, td(""), ...cols.map(({ pt }) => td(el("a", { class: "btn primary", href: `/inbox/${pt.thread_id}` }, "Message"))))))));
    track("compare_viewed", { pitches: cols.length });
    return main;
  }
  // Wedge 1 handover checklist: headings and items from docs/trust/handover-checklist.md. [key, item, note, heading]; keys are stored per thread.
  const HANDOVER = [
    ["h0-1", "Airbnb: owner sends a co-host invitation to the new co-host.", "Choose the permission level together: view, manage reservations, or full access including pricing and payouts view.", "Platform access"],
     ["h0-2", "Airbnb: new co-host accepts and can see calendar, messages and the listing.", "", "Platform access"],
     ["h0-3", "Vrbo and Booking.com: owner adds the new co-host as a user, or shares access the platform allows.", "Never share the owner's own login.", "Platform access"],
     ["h0-4", "Direct-booking site and channel manager: new co-host has a named user, not a shared password.", "", "Platform access"],
     ["h0-5", "Pricing tool: new co-host added, base price, minimum price and rules reviewed.", "", "Platform access"],
     ["h0-6", "Payout account is in the owner's name and bank details have not changed.", "The co-host never receives guest payouts unless the agreement says so.", "Platform access"],
     ["h1-1", "Smart lock: owner makes a fresh admin account or removes the old co-host, then sets new guest and cleaner codes.", "", "Security"],
     ["h1-2", "Wi-Fi network name and password changed.", "", "Security"],
     ["h1-3", "Cameras and noise monitors: admin access moved to the owner, old users removed.", "Exterior cameras only, and disclosed in the listing.", "Security"],
     ["h1-4", "Alarm: new code set, monitoring company told who may be called.", "", "Security"],
     ["h1-5", "Spare keys and lockbox: counted, and the lockbox code changed.", "", "Security"],
     ["h2-1", "Cleaner: introduce the new co-host, confirm rate and schedule, and agree who pays.", "", "Vendors"],
     ["h2-2", "Linens: service or laundry arrangement and par levels.", "", "Vendors"],
     ["h2-3", "Hot tub and pool: service day, chemicals, opening and closing dates.", "", "Vendors"],
     ["h2-4", "Snow and lawn: contract, who calls them, and who pays.", "", "Vendors"],
     ["h2-5", "Handyman: contact, approved rates and spending limit.", "", "Vendors"],
     ["h2-6", "Septic: last pump date and next due date.", "Important for Poconos homes on septic.", "Vendors"],
     ["h2-7", "Trash and recycling: pickup days and any bear-proof bin rules.", "", "Vendors"],
     ["h3-1", "Supplies inventory counted and photographed.", "", "The house"],
     ["h3-2", "House manual and guidebook updated with the new contact.", "", "The house"],
     ["h3-3", "Local rules, township registration or permit number, and occupancy limit confirmed.", "The owner holds these.", "The house"],
     ["h3-4", "Insurance policy: owner's short-term rental policy is active, and the new co-host has a copy of the declarations page.", "", "The house"],
     ["h3-5", "Emergency contacts and shutoff locations (water, power, propane) written down.", "", "The house"],
     ["h4-1", "Every upcoming stay listed with dates, guest count and special requests.", "", "Bookings in flight"],
     ["h4-2", "Guests mid-stay told who to contact.", "Send one short, friendly message.", "Bookings in flight"],
     ["h4-3", "Pending reviews and replies listed with deadlines.", "", "Bookings in flight"],
     ["h4-4", "Open refunds, damage claims and resolution cases listed, with the old co-host's notes.", "", "Bookings in flight"],
     ["h4-5", "Pending payouts and deposits identified, and who owes whom settled in writing.", "", "Bookings in flight"],
     ["h5-1", "Written notice given as the old agreement requires.", "", "Exit from the previous co-host"],
     ["h5-2", "Final invoice received and checked against bookings.", "", "Exit from the previous co-host"],
     ["h5-3", "Revoke on the end date, not before: platform access, lock codes, monitors, vendor accounts, shared drives.", "", "Exit from the previous co-host"],
     ["h5-4", "Review replies: stay factual and kind; do not mention the old co-host by name.", "", "Exit from the previous co-host"],
     ["h5-5", "Ask for a copy of guest messages, photos and records you are entitled to.", "", "Exit from the previous co-host"]];
  const handoverHd = (txt) => el("h4", { style: "margin:12px 0 4px;font-size:14px" }, txt);
  function handoverPanel(t, lab, meOwner) {
    const box = el("div", { class: "handover" }, el("div", { class: "results-hd", style: "margin:0 0 8px" }, el("h3", { style: "margin:0" }, "Handover checklist"), el("a", { class: "count", href: `/handover/${t.id}`, style: "text-decoration:underline" }, "Printable view")),
      el("p", { class: "fine", style: "text-align:left;margin:0 0 10px" }, `Matched ${ago(t.matched_at)}. Tick items as you finish them; both of you see the same list${t.listing_id ? ", and the listing is Off while you hand over" : ""}.`));
    const list = el("div", { style: "display:grid;gap:6px" }, el("span", { class: "fine" }, "Loading…")); box.append(list);
    sb.from("handover_items").select("*").eq("thread_id", t.id).then(({ data }) => { const have = Object.fromEntries((data || []).map((r) => [r.key, r])); list.replaceChildren(...HANDOVER.flatMap(([key, title, help, grp], i) => { const hd = i === 0 || HANDOVER[i - 1][3] !== grp ? handoverHd(grp) : null; const row = have[key]; const cb = el("input", { type: "checkbox", checked: !!row?.done_at, style: "margin-top:3px", onchange: async (e) => { const on = e.target.checked; const { error } = await sb.from("handover_items").upsert({ thread_id: t.id, key, done_at: on ? new Date().toISOString() : null, done_by: on ? S.user.id : null, updated_at: new Date().toISOString() }); if (error) { toast(error.message, "err"); e.target.checked = !on; return; } track("handover_item", { key, on }); } }); const lbl = el("label", { style: "display:flex;gap:10px;align-items:flex-start;font-size:14px;padding:8px 10px;border:1px solid var(--line);border-radius:10px" }, cb, el("span", {}, title, help ? el("span", { class: "fine", style: "display:block;text-align:left" }, help) : null, row?.done_at ? el("span", { class: "fine", style: "display:block;text-align:left;color:#0b5f59" }, `done ${ago(row.done_at)}`) : null)); return hd ? [hd, lbl] : [lbl]; })); });
    return box;
  }
  async function viewHandover(threadId) {
    const main = el("div", { class: "wrap board", style: "max-width:760px" });
    if (!S.user) { main.append(el("div", { class: "modal", style: "margin:40px auto;box-shadow:none;border:1px solid var(--line)" }, signinView(`/handover/${threadId}`))); return main; }
    const [{ data: t }, { data: lab }, { data: items }] = await Promise.all([sb.from("threads").select("*").eq("id", threadId).maybeSingle(), sb.rpc("thread_counterpart", { p_thread_id: threadId }), sb.from("handover_items").select("*").eq("thread_id", threadId)]);
    if (!t) { main.append(notFound("conversation")); return main; }
    const l = (lab && lab[0]) || {}; const have = Object.fromEntries((items || []).map((r) => [r.key, r]));
    setMeta("Handover checklist · Pairhost", "Co-host handover checklist.");
    main.append(el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, "Handover checklist"), el("p", {}, `${l.listing_title || "Your property"} · ${l.business_name || l.name || "co-host"}${t.matched_at ? ` · matched ${new Date(t.matched_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}` : ""}`)), el("div", { style: "display:flex;gap:8px" }, el("a", { class: "btn", href: `/inbox/${t.id}` }, "Back to the conversation"), el("button", { class: "btn primary", onclick: () => window.print() }, "Print"))),
      el("div", { class: "posts", style: "grid-template-columns:1fr" }, HANDOVER.flatMap(([key, title, help, grp], i) => [...(i === 0 || HANDOVER[i - 1][3] !== grp ? [handoverHd(grp)] : []), el("div", { class: "post", style: "break-inside:avoid;padding:8px 12px" }, el("div", { class: "top" }, el("h3", { style: "font-size:14px" }, `${have[key]?.done_at ? "☑" : "☐"} ${title}`), el("span", { class: "m" }, have[key]?.done_at ? `done ${new Date(have[key].done_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : "open")), help ? el("p", {}, help) : null, have[key]?.note ? el("div", { class: "m" }, have[key].note) : null)])),
      el("p", { class: "fine", style: "text-align:left;margin-top:16px" }, "Pairhost is not a party to your agreement. Read your contract and, where money or permits are involved, ask a professional."));
    return main;
  }
  // Report or block the other side of a thread. Blocking hides their threads from you and stops new messages and pitches
  // both ways (migration 0008). Reports land on the admin panel.
  function reportDialog(t, lab) {
    const who = lab.business_name || lab.name || "this person";
    const reason = el("select", { name: "reason" }, [["spam", "Spam or repeated unwanted pitches"], ["harassment", "Harassment or abusive language"], ["scam", "Scam, payment request or phishing"], ["fake", "Fake profile or misrepresented business"], ["off_platform", "Pressure to pay or deal off the platform"], ["other", "Something else"]].map(([v, l]) => el("option", { value: v }, l)));
    const details = el("textarea", { name: "details", placeholder: "What happened? Quote the message if you can.", style: "min-height:90px" });
    const block = el("input", { type: "checkbox", name: "block", checked: true });
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button[type=submit]"); b.disabled = true;
      const { error } = await sb.rpc("report_user", { p_thread_id: t.id, p_reason: reason.value, p_details: details.value, p_block: block.checked }); if (error) { b.disabled = false; return toast(error.message, "err"); }
      track("user_reported", { reason: reason.value, blocked: block.checked }); closeModal(); toast(block.checked ? `Reported and blocked. ${who} can no longer reach you.` : "Reported. Cathleen's team will review it."); go("/inbox"); } },
      field("What went wrong?", reason), field("Details (optional)", details),
      el("label", { style: "display:flex;gap:10px;align-items:flex-start" }, block, el("span", { style: "min-width:0;flex:1;overflow-wrap:anywhere" }, `Also block ${who}`, el("span", { class: "fine", style: "display:block;text-align:left" }, "Their conversations disappear from your inbox and they cannot message or pitch you again. You can undo this from your dashboard."))),
      el("div", { class: "row-btns" }, el("button", { class: "btn", type: "button", onclick: async () => { if (!confirm(`Block ${who} without filing a report?`)) return; const { error } = await sb.rpc("block_user", { p_thread_id: t.id, p_block: true }); if (error) return toast(error.message, "err"); track("user_blocked"); closeModal(); toast(`Blocked. ${who} can no longer reach you.`); go("/inbox"); } }, "Just block"), el("button", { class: "btn primary", type: "submit" }, "Send report")));
    openModal(el("div", { "data-nofocus": "1" }, el("h2", {}, `Report ${who}`), el("p", { class: "lead" }, "A person reads every report, usually the same day. Nothing is sent to the other side."), f));
  }

  // ---------- Admin (Cathleen) ----------
  // /preferences: the signed-in person's own email and text opt-ins (migration 0022). One-click unsubscribe links go to the unsubscribe edge function.
  async function viewPreferences() {
    const main = el("div", { class: "wrap board", style: "max-width:640px" });
    setMeta("Email and text preferences · Pairhost", "Choose which Pairhost emails and texts you get.", "/preferences");
    if (!S.user || !sb) { main.append(el("h1", {}, "Email and text preferences"), el("div", { class: "modal", style: "margin:24px auto;box-shadow:none;border:1px solid var(--line)" }, signinView("/preferences"))); return main; }
    const { data: c } = await sb.rpc("claim_my_contact", { mk: {} });
    const em = el("input", { type: "checkbox", name: "email", checked: !!(c && c.email_opt_in && !c.unsubscribed_at) });
    const sms = el("input", { type: "checkbox", name: "sms", checked: !!(c && c.sms_opt_in) });
    const phone = el("input", { type: "tel", name: "phone", autocomplete: "tel", value: (c && c.phone) || S.profile?.phone || "", placeholder: "Mobile number" });
    const msg = el("div", { class: "fine", style: "min-height:18px;text-align:left" });
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button"); b.disabled = true; msg.textContent = "Saving…";
      const { error } = await sb.rpc("set_my_consent", { p_email_opt: em.checked, p_email_text: MK_EMAIL_TEXT, p_sms_opt: sms.checked && !!phone.value.trim(), p_sms_text: MK_SMS_TEXT, p_phone: phone.value.trim() });
      b.disabled = false; if (error) { msg.textContent = error.message; return; } msg.textContent = "Saved."; toast("Preferences saved"); } },
      el("label", { style: "display:flex;gap:8px;align-items:flex-start;font-weight:400" }, em, MK_EMAIL_TEXT),
      el("label", { style: "display:flex;gap:8px;align-items:flex-start;font-weight:400" }, sms, MK_SMS_TEXT),
      field("Mobile phone", phone), el("button", { class: "btn primary lg", type: "submit" }, "Save preferences"), msg);
    main.append(el("h1", {}, "Email and text preferences"), el("p", { class: "lead" }, `Signed in as ${S.user.email}. Both boxes start unticked; nothing is sent to you for marketing unless you tick them.`), f,
      el("p", { class: "fine", style: "text-align:left" }, "Messages about your account, leads, quotes and your conversations on Pairhost are not marketing and keep arriving. We never sell or share your details. ", el("a", { href: "/privacy", style: "text-decoration:underline" }, "Privacy policy")));
    return main;
  }
  // Admin "Contacts" section: counts by role, source and opt-in, a filter, and a CSV of opted-in contacts only.
  function contactsSection() {
    const box = el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Contacts")), el("div", { class: "fine", style: "text-align:left" }, "Loading…"));
    Promise.all([sb.rpc("admin_contacts_summary"), sb.from("marketing_contacts").select("*").order("created_at", { ascending: false }).limit(5000), sb.from("profiles").select("id").eq("is_admin", true)]).then(([{ data: sum, error: e1 }, { data: rows, error: e2 }, { data: adm }]) => {
      const adminIds = new Set((adm || []).map((x) => x.id));
      if (e1 || e2) { box.lastChild.textContent = (e1 || e2).message; return; }
      const all = rows || [];
      const sel = (name, opts) => el("select", { name, onchange: draw }, el("option", { value: "" }, name === "role" ? "Any role" : name === "src" ? "Any source" : "Any opt-in"), opts.map(([v, l]) => el("option", { value: v }, l || v)));
      const roleSel = sel("role", ["owner", "cohost", "both", "waitlist"].map((x) => [x])), srcSel = sel("src", [...HEARD, "No answer"].map((x) => [x]));
      const optSel = sel("opt", [["email", "Email opted in"], ["sms", "Text opted in"], ["none", "No opt-in"], ["unsub", "Unsubscribed"]]);
      const q = el("input", { type: "search", placeholder: "Search email, name or town", oninput: draw }), tst = el("input", { type: "checkbox", onchange: draw });
      const out = el("div"), cnt = el("span", { class: "count" });
      const live = (c) => c.email_opt_in && !c.unsubscribed_at;
      const filtered = () => all.filter((c) => (tst.checked || !c.is_test) && (!roleSel.value || c.role === roleSel.value) && (!srcSel.value || (c.source_answer || "No answer") === srcSel.value)
        && (!optSel.value || (optSel.value === "email" ? live(c) : optSel.value === "sms" ? c.sms_opt_in : optSel.value === "unsub" ? !!c.unsubscribed_at : !live(c) && !c.sms_opt_in))
        && (!q.value || `${c.email} ${c.name || ""} ${(c.towns || []).join(" ")}`.toLowerCase().includes(q.value.toLowerCase())));
      function draw() {
        const rs = filtered(); cnt.textContent = `${rs.length} contact${rs.length === 1 ? "" : "s"}`;
        out.replaceChildren(el("div", { class: "mtable-wrap" }, el("table", { class: "mtable" }, el("thead", {}, el("tr", {}, ["Email", "Name", "Role", "Towns", "Source", "Email", "Text", "Joined"].map((h) => el("th", {}, h)))),
          el("tbody", {}, rs.slice(0, 200).map((c) => el("tr", {}, el("td", {}, c.email, c.is_test ? " (test)" : ""), el("td", {}, c.name || ""), el("td", {}, adminIds.has(c.user_id) ? "admin" : c.role || ""), el("td", {}, (c.towns || []).join(", ")), el("td", {}, c.source_answer || ""), el("td", {}, c.unsubscribed_at ? "unsubscribed" : live(c) ? "yes" : "no"), el("td", {}, c.sms_opt_in ? "yes" : "no"), el("td", {}, ago(c.created_at))))))), rs.length > 200 ? el("div", { class: "fine" }, "Showing the first 200. The export has all opted-in contacts.") : "");
      }
      const exportCsv = () => {
        const esc = (v) => { v = Array.isArray(v) ? v.join(" ") : String(v ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
        const rs = all.filter((c) => live(c) && (tst.checked || !c.is_test));
        const csv = ["email,name,role,towns,source,created_at", ...rs.map((c) => [c.email, c.name, c.role, c.towns, c.source_answer, c.created_at].map(esc).join(","))].join("\n");
        const a = el("a", { href: URL.createObjectURL(new Blob([csv + "\n"], { type: "text/csv" })), download: `pairhost-opted-in-contacts-${new Date().toISOString().slice(0, 10)}.csv` }); document.body.append(a); a.click(); a.remove();
        toast(`Exported ${rs.length} opted-in contact${rs.length === 1 ? "" : "s"}`);
      };
      const tiles = (o) => Object.entries(o || {}).map(([k, v]) => el("div", { class: "stat" }, el("b", {}, v), el("span", {}, k)));
      box.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "Contacts"), cnt),
        el("div", { class: "stats-grid" }, tiles({ "total": sum.total, "email opted in": sum.email_opted_in, "text opted in": sum.sms_opted_in, "unsubscribed": sum.unsubscribed })),
        el("div", { class: "fine", style: "text-align:left;margin:8px 0" }, "By role"), el("div", { class: "stats-grid" }, tiles(sum.by_role)),
        el("div", { class: "fine", style: "text-align:left;margin:8px 0" }, "By source"), el("div", { class: "stats-grid" }, tiles(sum.by_source)),
        el("div", { class: "row-btns", style: "margin:12px 0;flex-wrap:wrap" }, roleSel, srcSel, optSel, q, el("label", { class: "fine", style: "display:flex;gap:6px;align-items:center" }, tst, "Include test accounts"), el("button", { class: "btn primary", type: "button", onclick: exportCsv }, "Export opted-in CSV")), out);
      draw();
    });
    return box;
  }
  function adminFoundingSection() {
    const sec = el("div", { class: "dash-sec", id: "admin-founding" }, el("div", { class: "results-hd" }, el("h2", {}, "Founding codes")), el("p", { class: "fine" }, "Loading\u2026"));
    const load = async () => { const { data, error } = await sb.rpc("admin_founding"); sec.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "Founding codes")));
      if (error || !data) { sec.append(el("p", { class: "fine" }, "Could not load.")); return; }
      const b = data.board || {};
      sec.append(el("p", { class: "m" }, `Places taken: ${b.taken_total || 0} of ${b.overall || 100}. `, (b.markets || []).map((x) => `${mktLabel(x.market)} ${x.left} left`).join(" \u00b7 ")),
        el("div", { class: "posts" }, (data.codes || []).map((c) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, c.code), el("span", { class: "m" }, c.label)),
          el("div", { class: "m" }, `${c.joined} joined with it, ${c.founding} took a founding place`),
          el("div", { class: "row-btns" }, el("label", { class: "switch" }, el("input", { type: "checkbox", checked: c.active, onchange: async (e) => { const { error: er } = await sb.rpc("admin_set_founding_code", { p_code: c.code, p_active: e.target.checked }); if (er) toast(er.message, "err"); else toast(c.code + (e.target.checked ? " on" : " off")); load(); } }), "Accepting sign-ups"))))));
    };
    load(); return sec;
  }
  async function viewAdmin() {
    const main = el("div", { class: "wrap board" });
    if (!S.user) { main.append(el("div", { class: "modal", style: "margin:40px auto;box-shadow:none;border:1px solid var(--line)" }, signinView("/admin"))); return main; }
    if (!S.profile?.is_admin) { main.append(el("div", { class: "empty" }, "Admin only.")); return main; }
    main.append(el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, "Admin"), el("p", {}, "Approve co-hosts, verify claims by hand, watch the waitlist."))));
    const [{ data: stats }, { data: pending }, { data: claims }, { data: wait }, { data: recent }] = await Promise.all([
      sb.rpc("admin_stats"), sb.from("cohost_profiles").select("*").eq("status", "pending").order("created_at"),
      sb.from("claims").select("*, listings(title, url)").eq("status", "pending").order("created_at"),
      sb.from("waitlist").select("*").order("created_at", { ascending: false }).limit(50),
      sb.from("events").select("name, created_at").order("created_at", { ascending: false }).limit(200)]);
    if (stats) main.append(el("div", { class: "stats-grid" }, Object.entries(stats).map(([k, v]) => el("div", { class: "stat" }, el("b", {}, v), el("span", {}, k.replace(/_/g, " "))))));
    main.append(adminDaySection(pending, claims));
    main.append(adminFoundingSection());
    main.append(needsPitchesSection());
    main.append(adminLeadsSection());
    main.append(adminMarketsSection());
    main.append(adminErrorsSection());
    main.append(resetRequestsSection());
    main.append(contactsSection());
    const act = async (fn, msg) => { const { error } = await fn(); if (error) return toast(error.message, "err"); toast(msg); await loadData(); rerender(); };
    const checklist = el("details", { class: "more", style: "margin-bottom:14px" }, el("summary", {}, "Checklist: the two-minute version"), el("ol", { style: "margin:10px 0 0;padding-left:20px;font-size:14px;color:#444" }, APPROVAL_STEPS.map((t) => el("li", { style: "margin-bottom:6px" }, t))), el("p", { class: "fine", style: "text-align:left;margin-top:8px" }, "Full version, disqualifiers and the six paste-ready messages: docs/trust/approval-checklist.md."));
    main.append(el("div", { class: "dash-sec", id: "admin-approvals" }, el("div", { class: "results-hd" }, el("h2", {}, `Co-hosts awaiting review (${(pending || []).length})`)), checklist,
      (pending || []).length ? el("div", { class: "posts" }, pending.map((c) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, el("a", { href: `/cohost/${c.slug}` }, c.business_name)), el("span", { class: "m" }, ago(c.created_at))), el("div", { class: "m" }, `${c.display_name} · ${T.businessType[c.business_type]} · ${expLine(c)} · ${(c.towns || []).map(HM.townName).join(", ")}`), el("p", {}, headlineOf(c)), !c.bio ? el("div", { class: "note", style: "font-size:13px" }, el("b", {}, "Short profile. "), "This co-host used the three-form start, so bio, how I work, years and ratings are blank by design. Open the one listing link below, check it, then approve. They add the rest from their dashboard.") : null,
        (c.portfolio || []).length ? el("div", { class: "m" }, "Portfolio: ", c.portfolio.map((p, i) => [i ? ", " : "", p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener", style: "text-decoration:underline" }, p.title) : p.title, p.rating ? ` (${(+p.rating).toFixed(2)} · ${p.review_count || "?"} reviews, reported)` : "", p.checked ? (p.checked.rating != null ? el("span", { style: `font-weight:600;color:${p.rating && Math.abs(+p.rating - +p.checked.rating) > 0.1 ? "#b45309" : "#0b5f59"}` }, ` → page shows ${(+p.checked.rating).toFixed(2)} · ${p.checked.review_count ?? "?"} reviews, checked ${ago(p.checked.at)}`) : el("span", { style: "color:#6a6a6a" }, ` → not readable (${p.checked.note || "no rating"}), keep "reported"`)) : null]), el("button", { class: "btn", style: "margin-left:8px;padding:2px 8px;font-size:12px", onclick: async (e) => { e.target.disabled = true; e.target.textContent = "Checking…"; const { data, error } = await sb.functions.invoke("check-portfolio", { body: { profile_id: c.id } }); if (error) { toast(error.message, "err"); e.target.disabled = false; e.target.textContent = "Check listings"; return; } const got = (data?.results || []).filter((r) => r.rating != null).length; toast(got ? `Read ${got} of ${(data.results || []).length} listing pages` : "The listing pages could not be read; keep the reported numbers"); await loadData(); rerender(); } }, "Check listings")) : el("div", { class: "m", style: "color:#b45309" }, "No portfolio links"),
        el("div", { class: "m" }, `Capacity: ${c.capacity_open ?? "?"} more${c.capacity_when ? " from " + c.capacity_when : ""} · ${c.insured ? "insured" : "not insured"} · ${c.registered_business ? "registered business" : "not registered"} · onboarding ${c.onboarding_fee != null ? money(c.onboarding_fee) : "?"} · ${c.min_term_months ? c.min_term_months + "-mo min" : "no minimum"}`,
          c.insurance_doc_path ? el("button", { class: "btn", style: "margin-left:8px;padding:2px 8px;font-size:12px", onclick: async () => { const { data, error } = await sb.storage.from("docs").createSignedUrl(c.insurance_doc_path, 600); if (error) return toast(error.message, "err"); window.open(data.signedUrl, "_blank"); } }, "Insurance doc") : null,
          c.intro_video_url ? [" · ", el("a", { href: c.intro_video_url, target: "_blank", rel: "noopener", style: "text-decoration:underline" }, "intro video")] : null),
        (() => { const box = el("div", { class: "m" }, "References: loading…"); sb.from("cohost_references").select("*").eq("cohost_profile_id", c.id).then(({ data }) => { box.innerHTML = ""; box.append("References: ", ...((data || []).length ? (data || []).map((r, i) => `${i ? " · " : ""}${r.name} <${r.email}>${r.property ? ", " + r.property : ""}`) : [el("span", { style: "color:#b45309" }, "none given")])); }); return box; })(),
        (() => { const k = c._chk = { listing: false, references_called: 0, insurance: false, video: false };
          const cb = (key, label) => el("label", { style: "display:flex;gap:6px;align-items:center;font-size:13px" }, el("input", { type: "checkbox", onchange: (e) => { k[key] = e.target.checked; } }), label);
          const refs = el("select", { onchange: (e) => { k.references_called = +e.target.value; } }, [0, 1, 2].map((n) => el("option", { value: n }, n)));
          return el("div", { class: "note", style: "margin:8px 0;display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:13px" }, el("b", {}, "What you checked (shown to owners):"), cb("listing", "Live listing reviewed"), el("label", { style: "display:flex;gap:6px;align-items:center" }, "References called", refs), cb("insurance", "Insurance document seen"), cb("video", "Intro video watched")); })(),
        el("div", { class: "ft" }, el("button", { class: "btn", onclick: () => act(() => sb.rpc("admin_set_cohost_status", { p_id: c.id, p_status: "suspended" }), "Rejected") }, "Reject"), el("div", { style: "display:flex;gap:6px" }, el("button", { class: "btn", onclick: () => act(() => sb.rpc("admin_set_cohost_status", { p_id: c.id, p_status: "live", p_verified: false, p_checks: c._chk }), "Live. Owners see: Approved by Cathleen Cataldo · profile reviewed, listing not yet checked") }, "Approve"), el("button", { class: "btn primary", onclick: () => { if (!c._chk.listing) return toast("Verify means you checked a live listing. Tick \"Live listing reviewed\" first.", "err"); act(() => sb.rpc("admin_set_cohost_status", { p_id: c.id, p_status: "live", p_verified: true, p_checks: c._chk }), "Live, checked. Owners see what you ticked."); } }, "Approve + verify")))))) : el("div", { class: "tile" }, el("p", {}, "Nothing waiting."))));
    { const { data: ar } = await sb.from("profiles").select("id").eq("is_admin", true); ADMIN_IDS = new Set((ar || []).map((x) => x.id)); }
    const { data: pendRev } = await sb.rpc("admin_pending_reviews");
    main.append(el("div", { class: "dash-sec", id: "admin-reviews" }, el("div", { class: "results-hd" }, el("h2", {}, `Reviews awaiting approval (${(pendRev || []).length})`)),
      (pendRev || []).length ? el("div", { class: "posts" }, pendRev.map((r) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, el("a", { href: `/cohost/${r.slug}` }, r.business_name)), el("span", { class: "chip" }, "★".repeat(r.rating))),
        el("p", { style: "margin:0 0 6px" }, r.body), el("div", { class: "m" }, `${r.owner_name} · property town: ${HM.townName(r.property_town)}${r.months_together ? ` · ${r.months_together} months together` : ""} · outside Pairhost`),
        el("div", { class: "ft" }, el("button", { class: "btn", onclick: () => act(() => sb.rpc("admin_decide_review", { p_review_id: r.id, p_approve: false }), "Review rejected") }, "Reject"), el("button", { class: "btn primary", onclick: () => act(() => sb.rpc("admin_decide_review", { p_review_id: r.id, p_approve: true }), "Review approved") }, "Approve"))))) : el("p", { class: "empty", style: "padding:16px 0" }, "No outside reviews waiting.")));
    main.append(el("div", { class: "dash-sec", id: "admin-claims" }, el("div", { class: "results-hd" }, el("h2", {}, `Ownership claims (${(claims || []).length})`)),
      (claims || []).length ? el("div", { class: "posts" }, claims.map((cl) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, cl.listings?.title || "Listing"), el("span", { class: "m" }, ago(cl.created_at))), el("div", { class: "m" }, "Code ", el("span", { class: "code inline" }, cl.code), cl.listings?.url ? [" · ", el("a", { href: cl.listings.url, target: "_blank", rel: "noopener", style: "text-decoration:underline" }, "open listing")] : " · no URL"), el("div", { class: "ft" }, el("button", { class: "btn", onclick: () => act(() => sb.rpc("admin_verify_claim", { p_claim_id: cl.id, p_ok: false }), "Rejected") }, "Reject"), el("button", { class: "btn primary", onclick: () => act(() => sb.rpc("admin_verify_claim", { p_claim_id: cl.id, p_ok: true }), "Verified") }, "Verify manually"))))) : el("div", { class: "tile" }, el("p", {}, "No pending claims."))));
    // Recently sold, entered by hand (migration 0016, docs/10_recently_sold.md): record a sale seen in a public record. No names, no address.
    const { data: salesRows } = await sb.from("property_sales").select("id, listing_id, sold_at, price, source, match_status, claim_action, created_at").order("created_at", { ascending: false }).limit(20);
    const saleTitle = (id) => (S.listings.find((x) => x.id === id) || {}).title || "Unmatched sale";
    const saleForm = (() => {
      const pick = el("select", { class: "fbtn", style: "max-width:100%" }, el("option", { value: "" }, "Choose a listing"), S.listings.filter((x) => !x.stage || x.stage === "live").slice().sort((a, b) => (a.title || "").localeCompare(b.title || "")).map((x) => el("option", { value: x.id }, `${x.title} · ${x.town_slug ? HM.townName(x.town_slug) : x.county || ""} · ${PLATFORM[x.platform] || ""}${x.last_sold_at ? " · " + soldLabel(x) : ""}`)));
      const day = el("input", { type: "date", class: "fbtn", max: new Date().toISOString().slice(0, 10) });
      const price = el("input", { type: "number", class: "fbtn", min: 10000, step: 1000, placeholder: "Price (optional)" });
      const save = el("button", { class: "btn primary", onclick: async () => {
        if (!pick.value || !day.value) return toast("Choose a listing and the sale date.", "err");
        const x = S.listings.find((l) => l.id === pick.value);
        if (x && x.claimed_by && !confirm(`${x.title} is claimed. If the claim is more than 90 days older than this sale, the claim is released and the listing goes Off. Record the sale?`)) return;
        const { data, error } = await sb.rpc("admin_record_sale", { p_listing_id: pick.value, p_sold_at: day.value, p_price: price.value ? +price.value : null });
        if (error) return toast(error.message, "err");
        toast(data.claim_action === "released" ? "Sale recorded. The previous owner's claim was released." : data.claim_action === "kept_recent_claim" ? "Sale recorded. The claim is recent, so it was kept." : data.applied ? "Sale recorded." : "A newer sale is already on file, so nothing changed.");
        await loadData(); rerender();
      } }, "Record sale");
      return el("div", { class: "tile" }, el("p", { class: "m", style: "margin-bottom:10px" }, "Record a sale you saw in a public record. Enter the date and, if known, the price. Do not enter names or the street address; the feed shows only the month and a $50K band."), el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center" }, pick, day, price, save));
    })();
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Record a sale"), el("span", { class: "count" }, `${(salesRows || []).length} recent`)), saleForm,
      (salesRows || []).length ? el("div", { class: "mtable-wrap" }, el("table", { class: "mtable" }, el("thead", {}, el("tr", {}, ["Listing", "Sold", "Price", "Source", "Claim", ""].map((h) => el("th", {}, h)))), el("tbody", {}, salesRows.map((r) => el("tr", {}, el("td", {}, saleTitle(r.listing_id)), el("td", {}, r.sold_at), el("td", {}, r.price ? money(r.price) : "n/a"), el("td", {}, r.source), el("td", {}, r.claim_action || r.match_status), el("td", {}, r.match_status === "matched" ? el("button", { class: "btn", style: "padding:4px 10px;font-size:12px", onclick: () => { if (confirm("Undo this sale? The listing goes back to its previous sale, and a released claim is restored.")) act(() => sb.rpc("admin_match_sale", { p_sale_id: r.id, p_listing_id: null }), "Sale undone"); } }, "Undo") : null)))))) : null));
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, `Waitlist (${(wait || []).length})`)), (wait || []).length ? el("div", { class: "mtable-wrap" }, el("table", { class: "mtable" }, el("thead", {}, el("tr", {}, ["Email", "Side", "Town", "Source", "When"].map((h) => el("th", {}, h)))), el("tbody", {}, wait.map((w) => el("tr", {}, el("td", {}, w.email || (w.meta && w.meta.phone) || ""), el("td", {}, w.side || ""), el("td", {}, HM.townName(w.town_slug) || ""), el("td", {}, w.source || ""), el("td", {}, ago(w.created_at))))))) : el("div", { class: "tile" }, el("p", {}, "Empty."))));
    const counts = {}; (recent || []).forEach((e) => (counts[e.name] = (counts[e.name] || 0) + 1));
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Last 200 events")), el("div", { class: "pills" }, Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, v]) => el("span", { class: "pill" }, `${k} · ${v}`)))));
    // Wedge 1c and 4: private searches with the concierge flag, and On listings under three pitches at 24 h and 48 h.
    const { data: queue } = await sb.rpc("admin_listing_queue");
    const hrsSince = (iso) => iso ? (Date.now() - new Date(iso)) / 36e5 : 0;
    const qRow = (l) => { const hrs = hrsSince(l.turned_on_at || l.created_at); const overdue = l.private_search && !l.concierge_handled_at && hrs > 48; const under = l.status === "on" && l.pitches < 3; const mark = under ? (hrs > 48 ? el("span", { class: "chip", style: "background:#fee2e2;color:#991b1b;border-color:#fecaca" }, "48 h: under 3") : hrs > 24 ? el("span", { class: "chip", style: "background:#fff7ed;color:#9a3412;border-color:#fed7aa" }, "24 h: under 3") : null) : null;
      return el("div", { class: "post", style: overdue ? "border-color:#fca5a5" : "" }, el("div", { class: "top" }, el("h3", {}, l.private_search ? "🔒 " : "", el("a", { href: `/property/${l.id}` }, l.title), overdue ? el("span", { class: "chip", style: "margin-left:8px;background:#fee2e2;color:#991b1b;border-color:#fecaca" }, "Concierge overdue") : null, mark ? [" ", mark] : null), el("span", { class: "m" }, `${l.status} · ${Math.floor(hrs)} h`)),
        el("div", { class: "m" }, `${HM.townName(l.town_slug)} · ${l.bedrooms ?? "?"} BR · ${PLATFORM[l.platform] || l.platform} · ${l.pitches} pitch${l.pitches === 1 ? "" : "es"} · ${l.owner_name} (${l.owner_email})${l.hidden_count ? ` · hides from ${l.hidden_count} co-host${l.hidden_count === 1 ? "" : "s"}` : ""}`, (l.blocked_names || []).length ? el("span", { style: "color:#b45309" }, ` · unmatched names to check: ${l.blocked_names.join(", ")}`) : null),
        el("div", { class: "ft" }, l.private_search ? el("label", { style: "display:flex;gap:8px;align-items:center;font-size:13px" }, el("input", { type: "checkbox", checked: !!l.concierge_handled_at, onchange: async (e) => { const { error } = await sb.rpc("admin_set_concierge", { p_listing_id: l.id, p_handled: e.target.checked }); if (error) { toast(error.message, "err"); e.target.checked = !e.target.checked; return; } toast(e.target.checked ? "Marked handled" : "Reopened"); await loadData(); rerender(); } }), `Concierge handled${l.concierge_handled_at ? " " + ago(l.concierge_handled_at) : ""}`) : el("span", {}), el("span", { class: "fine" }, under && hrs > 24 ? "Nudge matched co-hosts; at 48 h hand-pick three (docs/trust/three-quotes-process.md)" : ""))); };
    const privRows = (queue || []).filter((l) => l.private_search); const underRows = (queue || []).filter((l) => !l.private_search && l.status === "on" && l.pitches < 3);
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, `Private searches (${privRows.length}, ${privRows.filter((l) => !l.concierge_handled_at && hrsSince(l.turned_on_at || l.created_at) > 48).length} overdue)`), el("span", { class: "count" }, "Switching concierge: hand-match within 48 h")), privRows.length ? el("div", { class: "posts" }, privRows.map(qRow)) : el("div", { class: "tile" }, el("p", {}, "No private searches yet."))));
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, `On listings under 3 pitches (${underRows.length})`), el("span", { class: "count" }, "Three quotes within 48 h or Pairhost finds them")), underRows.length ? el("div", { class: "posts" }, underRows.map(qRow)) : el("div", { class: "tile" }, el("p", {}, "Every On listing has three or more pitches."))));
    // Seeded profiles (migration 0012): business claims, intro requests and removal requests
    const [{ data: cclaims }, { data: sreqs }] = await Promise.all([sb.rpc("admin_cohost_claims"), sb.rpc("admin_seed_requests")]);
    const pendingClaims = (cclaims || []).filter((k) => k.status === "pending");
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, `Business claims on seeded profiles (${pendingClaims.length} pending)`), el("span", { class: "count" }, `${stats?.cohosts_seeded ?? "?"} seeded profiles live`)),
      (cclaims || []).length ? el("div", { class: "posts" }, cclaims.slice(0, 30).map((k) => el("div", { class: "post", style: k.status === "pending" ? "" : "opacity:.65" }, el("div", { class: "top" }, el("h3", {}, el("a", { href: `/cohost/${k.slug}` }, k.business_name)), el("span", { class: "m" }, `${k.status} · ${ago(k.created_at)}`)),
        el("div", { class: "m" }, `Claimed by ${k.claimant_name} (${k.claimant_email}) · `, k.email_matches_domain ? el("b", { style: "color:#0b5f59" }, "email matches the business domain") : el("span", { style: "color:#b45309" }, `email does not match ${k.website ? k.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "") : "a known domain"}: confirm through the public page`)),
        k.evidence ? el("p", {}, k.evidence) : el("p", { class: "m" }, "No note given."),
        k.status === "pending" ? el("div", { class: "ft" }, el("button", { class: "btn", onclick: () => act(() => sb.rpc("admin_verify_cohost_claim", { p_claim_id: k.id, p_ok: false }), "Claim rejected") }, "Reject"), el("button", { class: "btn primary", onclick: () => { if (confirm(`Hand ${k.business_name} to ${k.claimant_name}? The profile becomes theirs and goes back to pending for the normal approval.`)) act(() => sb.rpc("admin_verify_cohost_claim", { p_claim_id: k.id, p_ok: true }), "Claim approved; profile is theirs and pending review"); } }, "Approve claim")) : null))) : el("div", { class: "tile" }, el("p", {}, "No claims yet. Businesses claim from the \"This is my business\" button on their seeded profile."))));
    const openReqs = (sreqs || []).filter((r) => r.status === "open");
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, `Intro, removal and correction requests (${openReqs.length} open)`), el("a", { class: "count", href: "/help", style: "text-decoration:underline" }, "Policy: one business day")),
      (sreqs || []).length ? el("div", { class: "posts" }, sreqs.slice(0, 40).map((r) => el("div", { class: "post", style: (r.status === "open" ? "" : "opacity:.65;") + (r.kind === "removal" && r.status === "open" ? "border-color:#fed7aa" : "") }, el("div", { class: "top" }, el("h3", {}, el("span", { class: "chip", style: "margin-right:8px" }, r.kind), el("a", { href: `/cohost/${r.slug}` }, r.business_name)), el("span", { class: "m" }, `${r.status} · ${ago(r.created_at)}`)),
        el("div", { class: "m" }, r.kind === "intro" ? `Owner ${r.requester_name || ""} (${r.contact_email || "no email"}) asks for an introduction. Reach the business through: ${r.public_contact || r.website || "no public contact on file"}.` : `From ${r.contact_email}. ${r.kind === "removal" ? "Take the listing down within one business day; confirm by email." : "Fix the listing from the business's own page or words, then reply."}`),
        r.note ? el("p", {}, r.note) : null,
        r.status === "open" ? el("div", { class: "ft" }, el("button", { class: "btn", onclick: () => act(() => sb.rpc("admin_resolve_seed_request", { p_request_id: r.id, p_status: "dismissed" }), "Dismissed") }, "Dismiss"), el("button", { class: "btn primary", onclick: () => { if (r.kind === "removal" && !confirm(`Remove the ${r.business_name} listing for good?`)) return; act(() => sb.rpc("admin_resolve_seed_request", { p_request_id: r.id, p_status: "done" }), r.kind === "removal" ? "Listing removed" : "Marked done"); } }, r.kind === "removal" ? "Remove listing" : "Done")) : null))) : el("div", { class: "tile" }, el("p", {}, "No requests."))));
    // Trust: reports and account suspension (migration 0008, docs/trust/abuse-guards.md)
    const [{ data: reports }, { data: users }] = await Promise.all([sb.rpc("admin_reports"), sb.rpc("admin_users")]);
    const suspendBtn = (uid, suspended, label) => el("button", { class: "btn" + (suspended ? "" : " primary"), style: "padding:6px 12px;font-size:13px", onclick: () => { if (suspended) { if (confirm(`Lift the suspension on ${label}?`)) act(() => sb.rpc("admin_suspend_user", { p_user_id: uid, p_suspend: false }), "Suspension lifted"); return; } const why = prompt(`Suspend ${label}? They cannot message, pitch or publish until you lift it. Reason (kept private):`, "Terms violation"); if (why === null) return; act(() => sb.rpc("admin_suspend_user", { p_user_id: uid, p_suspend: true, p_reason: why }), "Account suspended"); } }, suspended ? "Unsuspend" : "Suspend");
    const openReports = (reports || []).filter((r) => r.status === "open");
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, `Reports (${openReports.length} open)`), el("a", { class: "count", href: "/privacy", style: "text-decoration:underline" }, "Conduct rules")),
      (reports || []).length ? el("div", { class: "posts" }, reports.slice(0, 30).map((r) => el("div", { class: "post", style: r.status === "open" ? "" : "opacity:.65" }, el("div", { class: "top" }, el("h3", {}, `${r.reported_business ? r.reported_business + " · " : ""}${r.reported_name}`, r.reported_suspended ? el("span", { class: "chip", style: "margin-left:8px;background:#fff7ed;color:#9a3412;border-color:#fed7aa" }, "Suspended") : null), el("span", { class: "m" }, `${r.status} · ${ago(r.created_at)}`)),
        el("div", { class: "m" }, `${r.reason.replace("_", " ")} · reported by ${r.reporter_name} (${r.reporter_email}) · about ${r.reported_email}`), r.details ? el("p", {}, r.details) : el("p", { class: "m" }, "No details given."),
        el("div", { class: "ft" }, r.thread_id ? el("a", { class: "btn", style: "padding:6px 12px;font-size:13px", href: `/inbox/${r.thread_id}` }, "Open thread") : el("span", {}), el("div", { style: "display:flex;gap:6px" }, r.status === "open" ? el("button", { class: "btn", style: "padding:6px 12px;font-size:13px", onclick: () => act(() => sb.rpc("admin_review_report", { p_report_id: r.id, p_status: "reviewed" }), "Marked reviewed") }, "Mark reviewed") : null, suspendBtn(r.reported_id, r.reported_suspended, r.reported_name)))))) : el("div", { class: "tile" }, el("p", {}, "No reports. Owners and co-hosts can report or block from any conversation."))));
    const userRows = (users || []); const userSearch = el("input", { placeholder: "Filter by name, email or business…", class: "fbtn", style: "min-width:260px" });
    const userTable = () => el("div", { class: "mtable-wrap" }, el("table", { class: "mtable" }, el("thead", {}, el("tr", {}, ["Account", "Role", "Joined", "Messages 24h", "Reports", "Standing", ""].map((h) => el("th", {}, h)))), el("tbody", {}, userRows.filter((u) => { const q = userSearch.value.toLowerCase(); return !q || `${u.full_name || ""} ${u.email || ""} ${u.business_name || ""}`.toLowerCase().includes(q); }).slice(0, 60).map((u) => el("tr", {}, el("td", {}, el("b", {}, u.full_name || "Unnamed"), el("div", { class: "m" }, u.email, u.business_name ? ` · ${u.business_name}` : "")), el("td", {}, ADMIN_IDS.has(u.id) ? "admin" : u.role), el("td", {}, ago(u.created_at)), el("td", {}, u.messages_24h), el("td", {}, u.reports_against), el("td", {}, u.suspended_at ? el("span", { style: "color:#9a3412;font-weight:600" }, `Suspended${u.suspended_reason ? ": " + u.suspended_reason : ""}`) : "Good"), el("td", {}, u.id === S.user.id ? el("span", { class: "fine" }, "you") : suspendBtn(u.id, !!u.suspended_at, u.full_name || u.email)))))));
    const tableSlot = el("div", {}, userTable()); userSearch.oninput = () => tableSlot.replaceChildren(userTable());
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, `Accounts (${userRows.length})`), userSearch), tableSlot, el("p", { class: "fine", style: "text-align:left;margin-top:8px" }, "Suspending turns the co-host profile and any On listings off and blocks messaging and pitching. Everyone sends at most 30 messages an hour and 10 pitches a day; the free plan keeps its 3 pitches per 30 days.")));
    // Monthly market email (functions/market-email): preview any market, send to its owners and waitlist when Resend exists.
    const mkTown = townSelect("mtown", "lake-harmony", { any: "Choose a town" }); mkTown.className = "fbtn";
    const fnBase = (cfg.supabaseUrl || "") + "/functions/v1/market-email";
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Monthly market email"), el("span", { class: "count" }, "Paused: market figures are off")),
      el("div", { class: "tile" }, el("p", {}, "One edition per market: the month's numbers, what co-hosts charge there, and who is getting quotes. Goes to owners with a listing in the market and waitlist sign-ups for its towns. Sending needs the Resend key."),
        el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center" }, mkTown,
          el("a", { class: "btn", href: "#", onclick: (e) => { e.preventDefault(); if (!mkTown.value) return toast("Choose a town", "err"); window.open(`${fnBase}?town=${mkTown.value}`, "_blank"); } }, "Preview"),
          el("button", { class: "btn primary", disabled: true, title: "Paused: market figures are off (CEO, Nov 4)", onclick: async () => { if (!mkTown.value) return toast("Choose a town", "err"); if (!confirm(`Send the ${HM.townName(mkTown.value)} market email to its owners and waitlist now?`)) return; const { data, error } = await sb.functions.invoke("market-email", { body: { town: mkTown.value, send: true } }); if (error) return toast(error.message, "err"); toast(data?.error ? data.error : `Sent ${data.sent} of ${data.recipients}`, data?.error ? "err" : "ok"); } }, "Send to the market")),
        el("p", { class: "fine", style: "text-align:left;margin-top:8px" }, "Growth's sample: docs/growth/market-email/2026-09-lake-harmony-sample.html. Owners can opt out from their dashboard."))));
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Launch cleanup")), el("div", { class: "tile" }, el("p", {}, `${stats?.demo_rows ?? "?"} demo rows (co-hosts and listings marked Example). Delete them the day real profiles go live.`), el("button", { class: "btn", onclick: () => { if (confirm("Delete every demo co-host and listing? This cannot be undone.")) act(() => sb.rpc("admin_delete_demo"), "Demo data deleted"); } }, "Delete demo data"))));
    return main;
  }

  // ---------- Modals / forms ----------
  let modalOpener = null;
  function openModal(content) { closeModal(); modalOpener = document.activeElement; const box = el("div", { class: "modal", role: "dialog", "aria-modal": "true", tabindex: "-1" }, el("button", { class: "x", onclick: closeModal, "aria-label": "Close" }, "×"), content); const bg = el("div", { class: "modal-bg", onclick: (e) => { if (e.target === bg) closeModal(); } }, box); const h = content && content.querySelector && content.querySelector("h1,h2,h3"); if (h) { h.id = h.id || "modal-title"; box.setAttribute("aria-labelledby", h.id); }
    // Keep Tab inside the dialog while it is open.
    bg.addEventListener("keydown", (e) => { if (e.key !== "Tab") return; const f = [...box.querySelectorAll("a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]),select,textarea,[tabindex]:not([tabindex='-1'])")].filter((x) => x.offsetParent !== null); if (!f.length) return; const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } });
    stripPurchaseUI(box); document.body.append(bg); document.body.style.overflow = "hidden"; const first = content && content.dataset && content.dataset.nofocus ? null : bg.querySelector("input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea"); if (first) first.focus({ preventScroll: true }); else box.focus({ preventScroll: true }); }
  function closeModal() { const had = document.querySelector(".modal-bg:not(.force-pw)"); document.querySelectorAll(".modal-bg:not(.force-pw)").forEach((m) => m.remove()); document.body.style.overflow = document.querySelector(".force-pw") ? "hidden" : ""; afterSignin = null; if (had && modalOpener && modalOpener.focus && document.body.contains(modalOpener)) { try { modalOpener.focus({ preventScroll: true }); } catch (_) {} } modalOpener = null; }
  function waitlistForm(source) {
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const o = readForm(f); const b = f.querySelector("button"); b.disabled = true; if (sb) { const { error } = await sb.from("waitlist").insert({ email: o.email, side: o.side, town_slug: o.town_slug || null, source, meta: mkMeta(o) }); if (error) { toast(error.message, "err"); b.disabled = false; return; } } f.replaceWith(el("div", { class: "success" }, el("div", { class: "ok" }, "✓"), el("h2", {}, "You're on the list"), el("p", { class: "lead" }, "We will email you when this opens in the Poconos."))); } },
      el("div", { class: "two" }, field("Email", el("input", { type: "email", name: "email", required: true })), field("I am", el("select", { name: "side" }, ["An owner or investor", "A co-host", "A cleaner", "A handyman or tech", "A coach or consultant"].map((s) => el("option", {}, s))))), field("Town", townSelect("town_slug", "", { any: "Choose a town (optional)" })), consentFields({}), el("button", { class: "btn primary lg" }, "Join the waitlist"));
    const titles = { pro: "Co-host Pro waitlist", featured: "Featured project: notify me", cleaner: "Cleaners: join the waitlist", handyman: "Handymen & techs: join the waitlist", coach: "Coaches & advisors: join the waitlist" };
    return el("div", {}, el("h2", {}, titles[source] || "Join the waitlist"), el("p", { class: "lead" }, source === "pro" ? "Founding co-hosts get Pro free for six months." : "One email when it opens. No spam."), f);
  }

  // ---------- Header / router ----------
  // New leads since the co-host last opened the Leads desk (seen time kept in this browser only).
  const leadsSeenKey = () => "sh_leads_seen_" + (S.user ? S.user.id : "");
  function newLeadCount() {
    const c = S.myCohost; if (!S.user || !c || c.status !== "live" || !S.loaded || S.offline) return 0;
    let seen = 0; try { seen = +localStorage.getItem(leadsSeenKey()) || 0; } catch (_) {}
    if (!seen) seen = Date.now() - 7 * 864e5;
    return leadsFor(c).filter((p) => p.turned_on_at && new Date(p.turned_on_at).getTime() > seen).length;
  }
  function markLeadsSeen() { try { localStorage.setItem(leadsSeenKey(), String(Date.now())); } catch (_) {} renderHeader(); }
  function renderHeader() {
    const slot = $("#auth-slot"); if (!slot) return; slot.innerHTML = "";
    if (S.user) slot.append(...[newLeadCount() ? el("a", { class: "btn", href: "/leads" }, "Leads", el("span", { class: "bdg" }, newLeadCount())) : null, el("a", { class: "btn", href: "/inbox" }, "Inbox", S.unread ? el("span", { class: "bdg" }, S.unread) : null), el("a", { class: "btn primary", href: "/me" }, S.profile?.full_name ? S.profile.full_name.split(" ")[0] : "Dashboard")].filter(Boolean));
    else slot.append(el("button", { class: "btn ghost", onclick: () => openModal(signinView(curPath())) }, "Sign in"), el("button", { class: "btn primary", onclick: () => openModal(roleChooser()) }, "Get started"));
  }
  // Role first: every new person picks a side before they see a form. Returning users sign in; the account remembers the side.
  // Private start (wedge 1): a fresh owner wizard with switching and private search preselected.
  function startPrivate() { const base = (WZ.owner || {}).step >= 1 ? {} : (WZ.owner || {}); WZ.owner = { ...base, mode: "private", switching: "yes", private_search: "on" }; saveWz("owner"); track("private_start_door"); closeModal(); }
  function privateDoor(compact) { return el("a", { class: "door primary", href: "/join/owner?mode=private", onclick: startPrivate }, el("b", {}, "Have a co-host today? Search quietly."), el("span", {}, compact ? "Compare others without them knowing." : "Already have a co-host or a manager? Town, bedrooms and who must not see it: two minutes, and nobody is told.")); }
  function doors(compact) {
    return el("div", { class: "doors three" },
      el("a", { class: "door", href: "/check", onclick: () => { if ((WZ.owner || {}).mode === "private") { WZ.owner = {}; saveWz("owner"); } closeModal(); } }, el("b", {}, "Check my listing, free"), el("span", {}, compact ? "Revenue estimate, co-host cost and what you keep. No account." : "Pick your town and bedrooms. See a yearly revenue estimate, what a co-host costs and what you keep, then ask for two local quotes. Free, no account.")),
      privateDoor(compact),
      el("a", { class: "door", href: "/join/cohost", onclick: closeModal }, el("b", {}, "I'm a co-host"), el("span", {}, compact ? "Build your profile, get ranked leads daily." : "Build the profile owners read, get ranked leads every morning, pitch with one click.")));
  }
  function roleChooser() {
    return el("div", {}, el("h2", {}, "Which are you?"), el("p", { class: "lead" }, "Pairhost pairs rental owners with the right co-host. Pick your side and we take you to the right place."), doors(true),
      el("p", { class: "fine", style: "margin-top:14px" }, "Already have an account? ", el("a", { href: "#", style: "text-decoration:underline", onclick: (e) => { e.preventDefault(); openModal(signinView(curPath())); } }, "Sign in")));
  }
  function viewJoinChooser() {
    return el("div", { class: "wrap wizard join-choose" }, el("span", { class: "eyebrow" }, "Get started"), el("h1", {}, "Which are you?"), el("p", { class: "sub" }, "Pairhost pairs rental owners with the right co-host. Pick your side and we take you to the right place."), doors(false), el("div", { class: "trust-rule" }, cathleenLine()),
      el("p", { class: "fine", style: "margin-top:16px;text-align:left" }, "Already have an account? ", el("a", { href: "#", style: "text-decoration:underline", onclick: (e) => { e.preventDefault(); openModal(signinView("/me")); } }, "Sign in")));
  }
  // Apple guideline 3.1.1: inside the iOS shell nothing may sell or point to a purchase. The payments desk's blocks
  // stay as they are on the web; here a pass after every render (and on every modal) removes buy controls and the
  // pricing links, leaving plan status text alone. Selectors: a[href="/pricing"], .upgrade, button text matching
  // Upgrade to Pro / Go Pro / Pay yearly / Feature this listing / Feature my listing / Manage billing.
  const BUY_TEXT = /upgrade to pro|go pro|pay yearly|feature (this|my) listing|manage billing|see pro/i;
  function stripPurchaseUI(root) {
    if (!isIOSShell() || !root) return;
    root.querySelectorAll('a[href="/pricing"], .upgrade').forEach((n) => n.remove());
    root.querySelectorAll("button, a").forEach((n) => { if (BUY_TEXT.test(n.textContent || "")) n.remove(); });
    root.querySelectorAll(".fine").forEach((n) => { if (/stripe|checkout|\$\d/i.test(n.textContent || "") && /pro|featured|plan/i.test(n.textContent || "")) n.remove(); });
  }
  function viewPricingNative() {
    const row = (k, a, b) => el("tr", {}, el("td", { style: "padding:8px 6px;border-bottom:1px solid var(--line)" }, k), el("td", { style: "padding:8px 6px;border-bottom:1px solid var(--line);text-align:center" }, a), el("td", { style: "padding:8px 6px;border-bottom:1px solid var(--line);text-align:center" }, b));
    return el("div", { class: "wrap board", style: "max-width:720px" }, el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, "Plans"), el("p", {}, "Owners use Pairhost free. Co-hosts have two plans."))),
      el("div", { class: "mtable-wrap" }, el("table", { class: "mtable" }, el("thead", {}, el("tr", {}, ["", "Co-host Free", "Co-host Pro"].map((h) => el("th", {}, h)))), el("tbody", {},
        row("Full profile in search", "✓", "✓"), row("Daily property feed and Leads desk", "✓", "✓"), row("Replies to owner messages", "Unlimited", "Unlimited"), row("Outbound pitches", "3 per 30 days", "Unlimited"), row("Priority placement", "", "✓"), row("Instant alerts on new listings in your towns", "", "✓"), row("Pitch analytics", "", "✓")))),
      S.myCohost ? el("p", { class: "note", style: "margin-top:16px" }, `Your plan: ${S.myCohost.plan === "pro" ? "Pro" + (S.myCohost.plan_renews_at ? ", renews " + shortDate(S.myCohost.plan_renews_at) : "") : "Free"}.`) : null,
      el("p", { class: "fine", style: "text-align:left;margin-top:12px" }, "Owners never pay. Pairhost takes no commission on management fees."));
  }
  // Per-page metadata for search engines and link previews. Called by views; render() sets the default first.
  function setMeta(title, description, path) {
    document.title = title;
    const set = (sel, attr, v) => { let m = document.head.querySelector(sel); if (!m) { m = document.createElement("meta"); const [k, val] = sel.replace(/^meta\[/, "").replace(/\]$/, "").split("="); m.setAttribute(k, val.replace(/"/g, "")); document.head.append(m); } m.setAttribute(attr, v); };
    if (description) { set('meta[name="description"]', "content", description); set('meta[property="og:description"]', "content", description); set('meta[name="twitter:description"]', "content", description); }
    set('meta[property="og:title"]', "content", title); set('meta[name="twitter:title"]', "content", title);
    const canon = document.head.querySelector('link[rel="canonical"]'); const pth = path || location.pathname; if (canon) canon.setAttribute("href", "https://pairhost.co" + (pth === "/" ? "/" : pth.replace(/\/$/, "")));
  }
  let renderSeq = 0;
  const loadingView = () => el("div", { class: "wrap board", "aria-busy": "true" }, el("div", { class: "sk-line", style: "width:220px;height:28px" }), el("div", { class: "sk-line", style: "width:60%" }), el("div", { class: "sk-line", style: "width:80%" }));
  // render(scroll, keep, restoreY): keep = refresh in place (same page, new data): no scroll reset, no page_view event. restoreY = Back/forward scroll.
  async function render(scroll, keep, restoreY) {
    const my = ++renderSeq;
    { const m = /^\/r\/(v?\d{4,25})\/?$/.exec(location.pathname); if (m) { try { history.replaceState(history.state, "", `/check?l=${m[1]}`); } catch (e) {} } } // short share address pairhost.co/r/<id>
    const [route, arg] = curPath().replace(/^\//, "").split("/");
    const app = $("#app");
    if ((route === "guides" || route === "ask") && app.querySelector("h1")) return; // pre-rendered guide: keep the static page
    if (route !== "inbox") unsubInbox();
    if (route === "signin" && S.user) { closeModal(); history.replaceState(history.state, "", "/me"); return render(); } // already signed in: do not reopen the sign-in dialog
    // Async views (inbox, leads, admin) may resolve after a newer render started; only the latest one paints.
    // On a keep-refresh the old content stays on screen until the new content is ready, so nothing blanks or flickers.
    if (!keep) { app.innerHTML = ""; if (["inbox", "leads", "admin", "preferences"].includes(route)) Element.prototype.append.call(app, loadingView()); }
    app.append = (...k) => { if (my === renderSeq) { app.innerHTML = ""; Element.prototype.append.call(app, ...k); stripPurchaseUI(app); } };
    setMeta("Pairhost · Find the right co-host for your short-term rental · Poconos", "Find the right co-host for your short-term rental, or switch quietly. Short-term rental owners get quotes from vetted Poconos co-hosts, free. Co-hosts find owners before the listing is live. Filter by town, experience, style and fees, or just describe what you need.");
    document.querySelectorAll(".nav a").forEach((a) => a.classList.toggle("active", a.getAttribute("href").replace(/^#/, "") === "/" + (route || "")));
    if (!keep) track("page_view");
    if (!keep && !route) funnel("home_view");
    if (route !== "review") window.__revOpened = null;
    if (route === "cohost") app.append(viewProfile(arg));
    else if (route === "review") { app.append(viewProfile(arg)); const rc = S.cohosts.find((x) => x.slug === arg); if (rc && S.loaded && window.__revOpened !== arg) { window.__revOpened = arg; setTimeout(() => openReview(rc), 50); } }
    else if (route === "town") app.append(viewTown(arg));
    else if (route === "admin") app.append(await viewAdmin());
    else if (route === "privacy" || route === "terms") app.append(viewLegal(route));
    else if (route === "preferences") app.append(await viewPreferences());
    else if (route === "unsubscribed") { const st = new URLSearchParams(location.search).get("s"); setMeta("Unsubscribed · Pairhost", "Email preferences", "/unsubscribed"); app.append(el("div", { class: "wrap board", style: "max-width:560px" }, el("h1", {}, st === "ok" ? "You are unsubscribed" : "That link did not work"), el("p", { class: "lead" }, st === "ok" ? "You will not get Pairhost tips or market updates by email any more. Messages about your account, leads and quotes still arrive, because you need them to use Pairhost." : "The unsubscribe link was incomplete or could not be saved. Sign in to manage your emails, or write to support@pairhost.co."), el("a", { class: "btn primary", href: "/preferences" }, "Manage preferences"))); }
    else if (route === "properties") app.append(viewProperties(PF.tab === "projects" ? "all" : PF.tab));
    else if (route === "projects") app.append(viewProperties("projects"));
    else if (route === "property") app.append(viewProperty(arg));
    else if (route === "join" && arg === "owner") app.append(viewJoinOwner());
    else if (route === "join" && arg === "cohost") app.append(viewJoinCohost());
    else if (route === "join") app.append(viewJoinChooser());
    else if (route === "leads") app.append(await viewLeads());
    else if (route === "me") app.append(viewMe());
    else if (route === "inbox") app.append(await viewInbox(arg, my));
    else if (route === "pricing") app.append(isIOSShell() ? viewPricingNative() : viewPricing());
    else if (route === "market") app.append(viewMarket());
    else if (route === "check") app.append(viewCheck());
    else if (route === "owner-leads") app.append(viewOwnerLeads());
    else if (route === "request") app.append(await viewRequest(arg));
    else if (route === "calculator") app.append(viewCalculator());
    else if (route === "help") app.append(viewHelp());
    else if (route === "handover") app.append(await viewHandover(arg));
    else if (route === "claim") app.append(await viewClaim(arg));
    else if (route === "compare") app.append(await viewCompare(arg));
    else if (route === "switching") app.append(viewSwitching());
    else if (route === "buyers") app.append(viewBuyers());
    else if (route === "categories") app.append(viewCategories());
    else if (route === "signin") { app.append(viewHome()); openModal(signinView("/me")); }
    else if (route === "cohosts" && (!S.user || WZ.cohost.done)) { app.append(viewJoinCohost(true)); }
    else app.append(viewHome(scroll, route === "cohosts" || route === "find-cohosts"));
    if (restoreY != null) { window.scrollTo(0, restoreY); if (!S.loaded) pendingY = restoreY; }
    else if (!scroll && !keep) window.scrollTo(0, 0);
    if (S.offline && !$("#offline-note")) document.body.append(el("div", { id: "offline-note", class: "toast warn", style: "animation:none" }, "Preview mode: showing example data, accounts offline."));
  }
  if (location.hash.startsWith("#/")) history.replaceState({}, "", location.hash.slice(1));
  captureTouch();
  // Co-host referral links (migration 0013): ?ref=<slug> is kept in the browser until the owner has an account.
  try { const ref = new URLSearchParams(location.search).get("ref"); if (ref && /^[a-z0-9-]{3,80}$/.test(ref)) { localStorage.setItem("sh_ref", JSON.stringify({ slug: ref, at: Date.now(), path: location.pathname })); track("referral_landing", { slug: ref }); } } catch (_) {}
  // Back/forward: restore the scroll position saved when the page was left.
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  let pendingY = (history.state && history.state.y) || null; let scrollT = 0;
  window.addEventListener("scroll", () => { clearTimeout(scrollT); scrollT = setTimeout(() => { try { history.replaceState({ ...(history.state || {}), y: window.scrollY }, ""); } catch (_) {} }, 150); }, { passive: true });
  window.addEventListener("popstate", () => { closeModal(); const y = (history.state && history.state.y) || 0; render(false, false, y); });
  window.addEventListener("hashchange", () => { if (location.hash.startsWith("#/")) { history.replaceState({}, "", location.hash.slice(1)); closeModal(); render(); } });
  // Internal links navigate without a reload; external links and new-tab clicks behave normally.
  document.addEventListener("click", (e) => {
    OPEN_POP = -1; document.querySelectorAll(".fpop").forEach((p) => p.classList.add("hidden"));
    if (SEG) { SEG = null; document.querySelectorAll(".sx-panel").forEach((p) => p.classList.add("hidden")); document.querySelectorAll(".sx-seg.on").forEach((n) => n.classList.remove("on")); document.querySelector(".sx-bar")?.classList.remove("active"); }
    document.querySelectorAll(".mk-list").forEach((p) => p.classList.add("hidden"));
    const a = e.target.closest && e.target.closest("a[href]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    const href = a.getAttribute("href"); if (!href || href === "#" || /^(https?:|mailto:|tel:)/.test(href)) return;
    if (/^\/(guides(\/|$)|ask(\?|$))/.test(href)) return; // static guide pages: normal page load
    const p = href.replace(/^#/, ""); if (!p.startsWith("/")) return;
    e.preventDefault(); go(p);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
  // Never await Supabase calls inside this callback (it holds the auth lock); defer to the next tick.
  if (sb) sb.auth.onAuthStateChange((_e, session) => { const had = !!S.user; S.user = session?.user || null; setTimeout(async () => { await loadMe(); if (had !== !!S.user) rerender(); }, 0); });
  window.HM.openModal = openModal; window.HM.signin = () => openModal(signinView(curPath())); window.HM.state = S; window.HM.go = go;
  if (nativePush()) setTimeout(() => window.webkit.messageHandlers.native.postMessage({ type: "pushOpenPending" }), 800);
  if (isIOSShell()) document.body.classList.add("native-ios");
  (async () => { renderHeader(); render(); await Promise.allSettled([loadData(), loadMe()]); S.loaded = true; rerender(); if (pendingY != null) { window.scrollTo(0, pendingY); pendingY = null; } })();
})();
