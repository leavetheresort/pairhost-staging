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

  // Nothing about co-hosts or listings is read publicly (0053: masked in the database). Signed in, listings_feed returns
  // only your own listings (or all for an admin); there is no offline example data.
  async function loadData() {
    S.cohosts = []; S.listings = []; S.offline = false;
    if (sb) { const { data: { session } } = await sb.auth.getSession(); if (session) { const { data } = await sb.from("listings_feed").select("*").order("turned_on_at", { ascending: false, nullsFirst: false }); S.listings = data || []; } }
    S.loaded = true;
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
  // Filter changes update the chips, the results and the filter bar in place. The page does not re-render,
  // so scroll position, the open popover, slider drags and the typed search text all survive.
  // Popovers are position:fixed so the bar's horizontal scroll cannot clip them (it hid every dropdown before Nov 4).
  // Desktop: under the button, kept on screen. Phones: CSS turns the open popover into a bottom sheet.
  const skeletonGrid = () => el("div", { class: "grid", "aria-busy": "true", "aria-label": "Loading co-hosts" }, [0, 1, 2, 3, 4, 5].map(() => el("div", { class: "card skel" }, el("div", { class: "ph" }), el("div", { class: "body" }, el("div", { class: "sk-line", style: "width:70%" }), el("div", { class: "sk-line", style: "width:90%" }), el("div", { class: "sk-line", style: "width:50%" })))));
  // Per-town page: market data, co-hosts serving the town, properties there. Real URL for search engines.
  // Page copy wired from the other desks' drafts (docs/trust/privacy-and-terms-draft.md, docs/support/faq.md,
  // docs/growth/switching-guide.md, docs/trust/approval-checklist.md). Regenerate with the snippet in docs/00_index.md when they change.
  const LEGAL = {"privacy": [["Who we are", ["Pairhost is run by Discovered In Travels in Pennsylvania, USA. It introduces short-term rental owners to co-hosts. Questions about this policy go to support@pairhost.co."]], ["What we store when an owner asks for a co-host", ["The answers on the request form: the country and the town, city or region of the home, bedrooms, whether it is listed, the help wanted, on site or remote, when to start, your name, the email or mobile number you give, and, if you add them, a listing link and a note. We also store a random code for your private request page, the date, and where you came from (the website that sent you, campaign tags in the link, and the first Pairhost page you opened). No account is needed."]], ["What we store when a co-host joins", ["Your name, business name, email, a password (stored only as a secure hash by our database provider), your mobile number if you give one, where you work (Poconos towns, a country and region, or remote), the services you offer, and for remote co-hosts the languages and time zone you give. If you enter a founding code we store it. Anything you add later to your profile, such as fees, a photo, listing links, an insurance certificate or owner references, is stored too."]], ["Other things we store", ["Your conversations on Pairhost, the question a co-host asks about a request and the owner's answer, and reviews written after an introduction.", "If you use Check a listing, the public listing link you paste and what we read from that public page. If you are signed in, the result is kept on your dashboard.", "Usage events: which pages are opened and which form steps are reached (never what you type), with a random visitor code kept in your browser's local storage and your account id when you are signed in. We set no tracking cookies and use no advertising trackers."]], ["Who sees what", ["Visitors and other users never see a co-host's business name, surname, website, phone, email or account id. This is enforced in the database, not only on screen.", "A request is offered to co-hosts who fit it. They see the place without any street address or number, the bedrooms, the help wanted, on site or remote, when, and your note with any email, phone number or link removed. They do not see your name, contact details or listing link.", "When a co-host accepts your request, that co-host sees your name, the contact details you gave, your listing link and your note, and your request page shows that co-host's name, business, email, phone and website.", "People who run Pairhost can see all of the above to review co-hosts, handle reports and keep the service working."]], ["Who processes it for us", ["Supabase stores the database, sign-ins and server functions (United States). GitHub Pages serves the website. Sentry receives error reports from the website and the app, without your name, email or account id. Google Fonts and the jsDelivr network serve fonts and a code library to your browser, so they see your IP address. In the iOS app, Apple delivers notifications and Sign in with Apple. We do not sell personal data."]], ["Email and text messages", ["Pairhost does not send owners email or text messages about requests today. Your request page is where you see what happens. A password reset is handled by a person, who texts the temporary password to the number you give."]], ["The iOS app", ["The Pairhost iOS app shows this website inside a native shell. It keeps your sign-in on the device, asks for notification permission, and asks for photo access only when you choose to add a photo. It does not collect device identifiers or location."]], ["Keeping and deleting data", ["We keep your data while your account exists or until you ask us to delete it. You can delete your account from your dashboard. To delete a request made without an account, write to support@pairhost.co from the email on the request, or give the mobile number on it. You can also ask for a copy of your data."]], ["Your rights", ["You can see, correct, export or delete your data on request. Laws where you live may give you further rights; write to us and we will honor them. Pairhost is not for anyone under 18."]], ["Changes", ["We post changes here with a new date."]]], "terms": [["The service", ["Pairhost is run by Discovered In Travels. An owner asks for a co-host; co-hosts who fit are offered the request without the owner's name or contact details; when one accepts, both sides see each other's details. Pairhost is not a party to any agreement between an owner and a co-host and does not guarantee anyone's work, revenue or occupancy.", "A person reviews every co-host profile before it goes live. That review checks what the co-host told us; it is not a guarantee of their work."]], ["Accounts", ["You must be 18 or older and give accurate information. One profile per co-hosting business. You are responsible for what happens under your account. Owners can ask for a co-host without an account."]], ["What it costs", ["Free to join. Owners never pay. Co-hosts pay per request they accept; during prelaunch every request is free and the price will be published before any charge."]], ["Founding co-hosts", ["There are 10 founding places per market (a county in the Poconos, a region in any other country, and one pool for remote co-hosts) and 100 in all. A place is held when you join with a valid founding code and is confirmed when your profile is approved. A founding co-host accepts requests free for 12 months from approval, is offered requests that fit before other co-hosts, and has a Founding badge. Pairhost makes no promise about how many requests anyone receives."]], ["Requests and introductions", ["An offer stays open for 24 hours. A co-host may ask the owner one question per request; contact details in questions and answers are removed until the co-host accepts. A co-host must not try to identify or contact an owner before accepting, and must use an owner's details only for that request."]], ["Conduct", ["No spam, harassment, discrimination, false information or scraping. No promises of guaranteed income or occupancy. We may remove content and suspend or close accounts that break these terms."]], ["The iOS app", ["The iOS app is licensed to you for personal use on Apple devices you own or control, under these terms and Apple's standard end-user terms. Apple is not responsible for the app or its content. Apple and its subsidiaries are third-party beneficiaries of this section and may enforce it."]], ["Intellectual property", ["You keep what you post and give us a license to show it on Pairhost to run the service. The Pairhost name and site are ours."]], ["Liability", ["The service is provided as is. To the extent permitted by law, we are not liable for the acts of any owner or co-host you meet here, and our total liability to you is limited to the fees you paid us in the prior 12 months, or $100 if you paid none."]], ["Ending your account", ["You may delete your account from your dashboard at any time. We may suspend or close accounts that break these terms."]], ["Governing law and changes", ["These terms are governed by the laws of Pennsylvania. We post changes here with a new date."]]]};
  const FAQ = [{"g": "For owners", "q": "What does it cost an owner?", "a": "Nothing. Owners never pay Pairhost, and Pairhost takes no share of what you agree with your co-host."}, {"g": "For owners", "q": "Does my home have to be in the Poconos?", "a": "No. You can ask from any country. On-site requests are offered to co-hosts who work where your home is; remote requests go to co-hosts who work remotely. If no co-host who fits has joined yet, your request page says so and the request stays open until one does."}, {"g": "For owners", "q": "Who sees my name and contact details?", "a": "Only a co-host who accepts your request. Before that, co-hosts see the place without the street address, the bedrooms, the help you want and your note with any email, phone number or link removed."}, {"g": "For owners", "q": "How do I know what happened to my request?", "a": "Open your request page, the link shown when you sent it. It says whether the request is open, offered, or accepted, and shows who accepted. Pairhost does not email or text you about it, so keep that link."}, {"g": "For owners", "q": "I already have a co-host. Will they find out?", "a": "Co-hosts never see your name, address, listing link or contact details unless they accept the request themselves. Your current co-host sees a request only if it fits them, and without anything that names you."}, {"g": "For owners", "q": "What is Check a listing?", "a": "A quick rule-based check of a public Airbnb or Vrbo page: title, photos, reviews, amenities and booking terms, with suggestions. It reads only the public page and does not predict bookings or earnings."}, {"g": "For co-hosts", "q": "What does it cost a co-host?", "a": "Joining is free. Co-hosts pay per request they accept; during prelaunch every request is free and the price will be published before any charge."}, {"g": "For co-hosts", "q": "Can I join if I work outside the Poconos, or remotely?", "a": "Yes. Pick Somewhere else and type your country and region, or pick Remote and tick what you do remotely. Requests that fit where and how you work are offered to you."}, {"g": "For co-hosts", "q": "What happens after I join?", "a": "A person reviews your profile before it goes live. Your dashboard shows the result. Once approved, requests that fit you appear on your dashboard with 24 hours to accept."}, {"g": "For co-hosts", "q": "What do owners see about me?", "a": "Nothing before you accept. When you accept a request, that owner sees your name, business, email, phone and website on their request page."}, {"g": "For co-hosts", "q": "What is a founding code?", "a": "There are 10 founding places per market. A co-host who joins with a founding code and is approved accepts requests free for 12 months and gets a Founding badge. The join form shows how many places are left for your market."}, {"g": "Account", "q": "How do I delete my account?", "a": "From your dashboard, Delete account. To delete a request you made without an account, write to support@pairhost.co."}, {"g": "Account", "q": "I forgot my password.", "a": "Use Forgot password on the sign-in screen. A person at Pairhost checks the request and texts you a temporary password."}];
  const APPROVAL_STEPS = ["Open one portfolio link. Is it a real, live listing on Airbnb, Vrbo, Booking.com or a direct-booking site with the same host name or business name? If there is no link at all, stop: needs changes (message 1).", "Compare the listing's public rating and review count with what they typed. Within 0.1 and a handful of reviews: fine. Off by more, or the listing is not theirs: needs changes (message 2) or reject.", "Read the headline and the \"How I work\" paragraph on the profile. Does it sound like a real operator in the Poconos? Any guarantee of income, any \"we charge nothing\" or anything that reads like a listing scraped from a management company website: needs changes (message 4).", "Two references given, with emails that look like real people, not the co-host's own domain or a free address that matches their name? If none: needs changes (message 3). You do not have to contact them for Approve.", "Decide: everything fine and you checked a listing yourself: Approve + verify. Fine but you only had time for a glance: Approve, and come back for verify on a quiet day. Anything disqualifying: Reject."];
  function viewLegal(kind) {
    const secs = LEGAL[kind === "privacy" ? "privacy" : "terms"];
    setMeta(`${kind === "privacy" ? "Privacy policy" : "Terms of service"} · Pairhost`, kind === "privacy" ? "What Pairhost stores when you ask for a co-host or join as one, who sees it, who processes it, and how to delete it." : "Pairhost terms: owners never pay, what co-hosts pay, founding places, requests and introductions, conduct and liability.");
    return el("div", { class: "wrap board doc" }, el("span", { class: "eyebrow" }, "Legal"), el("h1", {}, kind === "privacy" ? "Privacy policy" : "Terms of service"),
      el("p", { class: "lead" }, "Updated December 10 2026. Questions: ", el("a", { href: "mailto:support@pairhost.co" }, "support@pairhost.co"), "."),
      ...secs.map(([h, ps]) => [el("h2", {}, h), ...ps.map((t) => el("p", {}, t))]).flat());
  }
  // /help: the owner and co-host FAQ as an accordion (docs/support/faq.md).
  function viewHelp() {
    setMeta("Help · Pairhost", "Short answers for owners and co-hosts: what it costs, who sees your details, requests from anywhere, joining, founding codes and deleting your account.", "/help");
    const groups = [...new Set(FAQ.map((f) => f.g))];
    const open = new URLSearchParams(location.search).get("q");
    return el("div", { class: "wrap board doc help-doc" }, el("span", { class: "eyebrow" }, "Help"), el("h1", {}, "Quick answers"), el("p", { class: "lead" }, "Short answers for owners and co-hosts."),
      el("div", { class: "help-jump", style: "display:flex;gap:8px;flex-wrap:wrap" }, groups.map((g) => el("a", { class: "sx-chip", href: "#g-" + g.toLowerCase().replace(/\W+/g, "-"), style: "text-decoration:none" }, g))),
      ...groups.map((g) => [el("h2", { id: "g-" + g.toLowerCase().replace(/\W+/g, "-"), style: "scroll-margin-top:80px" }, g), ...FAQ.filter((f) => f.g === g).map((f, i) => el("details", { class: "more faq", open: open && f.q.toLowerCase().includes(open.toLowerCase()) }, el("summary", {}, f.q), el("p", { style: "margin:8px 0 0;color:var(--ink-3);font-size:15px;line-height:1.6" }, f.a)))]).flat(),
      el("div", { class: "tile", style: "margin-top:28px;background:var(--bg-soft);border-color:var(--bg-soft)" }, el("h3", {}, "Still stuck?"), el("p", {}, "Write to support@pairhost.co. A person answers."), el("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, el("a", { class: "btn primary", href: "/request" }, "Find a co-host"), el("a", { class: "btn", href: "/cohosts" }, "Join as a co-host"))));
  }
  // /buyers: permits by township and a co-host before you furnish (docs/growth/buyers-builders.md; the township table is data from that file).
  // /switching: the private-search explainer for owners who want to change co-hosts (docs/growth/switching-guide.md).

  // ---------- Airbnb-style search (Nov 4) ----------
  // Where | Who | What you need. Each segment opens a panel under the pill; Search applies the picks on top of the parsed text.
  // Phones get one "Find a co-host" button that opens a full-screen sheet with the same three parts.
  // SQ.u marks the parts the user set in the pill (where, who). Only those override the typed text; values copied back
  // from the filter bar are for display, so an old pick never beats a new search.
  // Filter-bar and chip changes flow back into the pill, so the two never disagree.

  // Full-screen sheet for phones: the same three parts stacked, Clear all and Search pinned to the bottom.

  // ---------- Market search (Nov 4): Pairhost's own counts per town or county ----------
  // Counts come from the market-summary function (docs/engineering/market-summary.md). If it cannot be reached, the
  // page counts the same way from the data it already loaded (counts only, never which listing).
  // Market Data, two sections that follow the chosen place. Averages come from Pairhost's own profiles and owner-reported listings.
  const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;

  // ---------- Views ----------
  // ===================== Working site (CEO spec, Dec 10 2026 night: docs/product/working-site-spec.md) =====================
  // One business: an owner asks for a co-host; co-hosts who fit are offered the request masked; one accepts; both see each other.
  // Every sentence here is true today. No counts, no time promises, no revenue, no prices beyond "free during prelaunch".
  const anyPhone = (v) => { const raw = String(v || "").trim(); const g = raw.replace(/\D/g, ""); if (!g) return null; if (raw.startsWith("+") || raw.startsWith("00")) { const d = raw.startsWith("00") ? g.slice(2) : g; return d.length >= 7 && d.length <= 15 ? "+" + d : null; } return usPhone(raw) || (g.length >= 7 && g.length <= 15 ? "+" + g : null); };
  const contactOf = (s) => { const t = String(s || "").trim(); if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return { kind: "email", value: t.toLowerCase() }; const p = anyPhone(t); return p ? { kind: "phone", value: p } : null; };
  const POCONOS_TOWN = (txt) => { const h = String(txt || "").toLowerCase().replace(/,?\s*(pa|pennsylvania)\.?$/, "").trim(); return HM.TOWNS.find((t) => t.name.toLowerCase() === h) || null; };
  const formErr = () => el("p", { class: "form-err", role: "alert", "aria-live": "assertive", hidden: true });
  const showErr = (box, msg) => { box.textContent = msg; box.hidden = !msg; if (msg) box.scrollIntoView({ behavior: "smooth", block: "center" }); };
  const JOBS = ["Full management", "Guest messaging", "Cleaning and turnovers", "Pricing", "Listing and photos"];
  const MODES = [["onsite", "On site", "Someone who works where the home is."], ["remote", "Remote", "Someone who works from anywhere, online."], ["either", "Either", "Offer it to both."]];
  const COUNTRIES = ["United States", "Canada", "Mexico", "Costa Rica", "Dominican Republic", "Puerto Rico", "Bahamas", "Colombia", "United Kingdom", "Ireland", "Portugal", "Spain", "France", "Italy", "Greece", "Croatia", "Thailand", "Philippines", "Indonesia", "Australia", "New Zealand", "South Africa"];

  function viewHome() {
    setMeta("Pairhost · Find a co-host for your short-term rental", "Ask for a co-host for your short-term rental, free. Co-hosts who fit are offered your request without your name or contact details. When one accepts, you are introduced.", "/");
    const step = (n, h, p) => el("div", { class: "step" }, el("div", { class: "n" }, n), el("h3", {}, h), el("p", {}, p));
    return el("div", { class: "home3" },
      el("section", { class: "hero hero3" }, el("div", { class: "wrap" },
        el("h1", {}, "Find a co-host for your short-term rental."),
        el("p", { class: "sub" }, "Tell us about your home and the help you want. Co-hosts who fit are offered your request without your name or contact details. When one accepts, you are introduced."),
        el("div", { class: "hero-cta" }, el("a", { class: "btn primary big", href: "/request" }, "Find a co-host"), el("a", { class: "btn big", href: "/cohosts" }, "Join as a co-host")))),
      el("section", { class: "how wrap" }, el("h2", {}, "How it works"), el("div", { class: "steps" },
        step("1", "You ask", "Say where the home is, what help you want, on site or remote, and when. One short form, no account."),
        step("2", "Co-hosts who fit are offered it", "Co-hosts who work where your home is, or remotely if you are open to that, see your request without your name, contact details or listing link. One of them accepts."),
        step("3", "You are introduced", "When a co-host accepts, your private request page shows who they are and how to reach them, and they see how to reach you."))),
      el("section", { class: "wrap privacy2" }, el("h2", {}, "Your details stay private"), el("div", { class: "two-col" },
        el("div", { class: "tile" }, el("h3", {}, "Owners"), el("p", {}, "Co-hosts see your request without your name, email, phone or listing link. Those go only to a co-host who accepts it. Owners never pay Pairhost.")),
        el("div", { class: "tile" }, el("h3", {}, "Co-hosts"), el("p", {}, "Owners and visitors never see your business name, surname, website, phone or email. An owner sees who you are only after you accept their request. Joining is free.")))));
  }

  function viewRequestForm() {
    setMeta("Find a co-host for your short-term rental · Pairhost", "One short form, no account. Say where your home is and the help you want. Co-hosts who fit are offered it without your name or contact details.", "/request");
    funnel("request_view");
    const err = formErr();
    const form = wizardForm();
    const townList = el("datalist", { id: "ph-towns" }, HM.TOWNS.map((t) => el("option", { value: `${t.name}, PA` })), el("option", { value: "Poconos, PA" }));
    const countryList = el("datalist", { id: "ph-req-countries" }, COUNTRIES.map((x) => el("option", { value: x })));
    const radioRow = (name, items, sel) => el("div", { class: "checks" }, items.map(([v, l, h]) => el("label", {}, el("input", { type: "radio", name, value: v, checked: sel === v }), el("span", {}, l, h ? el("small", { class: "hint", style: "display:block" }, h) : null))));
    form.append(
      el("h2", { class: "form-sec" }, "Where is the home?"),
      el("div", { class: "two" }, field("Country", el("input", { name: "country", list: "ph-req-countries", autocomplete: "country-name", value: "United States", required: true })),
        field("Town, city or region", el("input", { name: "place", list: "ph-towns", required: true, maxlength: 80, placeholder: "Lake Harmony, PA" }), "No street address. Co-hosts see the town, never the address.")), townList, countryList,
      el("div", { class: "two" }, field("Bedrooms", el("select", { name: "bedrooms", required: true }, el("option", { value: "" }, "Choose"), el("option", { value: "0" }, "Studio"), ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => el("option", { value: String(n) }, n === 10 ? "10 or more" : String(n))))),
        field("Listed yet?", el("select", { name: "status", required: true }, el("option", { value: "" }, "Choose"), el("option", { value: "Listed" }, "Listed on Airbnb, Vrbo or similar"), el("option", { value: "Not listed yet" }, "Not listed yet")))),
      el("h2", { class: "form-sec" }, "What help do you want?"),
      radioRow("job", JOBS.map((j) => [j, j]), ""),
      el("h2", { class: "form-sec" }, "On site or remote?"),
      radioRow("help_mode", MODES, ""),
      field("When do you want to start?", el("select", { name: "start", required: true }, el("option", { value: "" }, "Choose"), ...["As soon as possible", "Within 3 months", "Later this year", "Just exploring"].map((x) => el("option", { value: x }, x)))),
      el("h2", { class: "form-sec" }, "How a co-host who accepts can reach you"),
      el("div", { class: "two" }, field("Your name", el("input", { name: "name", required: true, autocomplete: "name", maxlength: 80 })),
        field("Email or mobile", el("input", { name: "contact", required: true, autocomplete: "email", maxlength: 120, placeholder: "you@example.com or +1 570 555 0100" }), "Any country. Shared only with a co-host who accepts.")),
      field("Listing link (optional)", el("input", { name: "link", type: "url", inputmode: "url", maxlength: 500, placeholder: "https://www.airbnb.com/rooms/..." }), "Shared only with a co-host who accepts."),
      field("Anything else? (optional)", el("textarea", { name: "note", rows: 3, maxlength: 600, placeholder: "Hot tub, pets allowed, you live out of state..." }), "Co-hosts see this note with any email, phone number or link removed."),
      el("p", { class: "fine", style: "text-align:left" }, "Already have a co-host? Co-hosts who are offered this request see no name, address, contact details or link unless they accept it."),
      err, el("button", { class: "btn primary lg", type: "submit" }, "Send my request"),
      el("p", { class: "fine", style: "text-align:left;margin-top:8px" }, "Free. Owners never pay Pairhost. Nothing is sent to you by email or text."));
    let started = false; form.addEventListener("input", () => { if (!started) { started = true; funnel("request_start"); } });
    form.onsubmit = async (e) => {
      e.preventDefault(); showErr(err, ""); const b = form.querySelector("button[type=submit]");
      const o = readForm(form);
      const place = String(o.place || "").trim(), country = String(o.country || "").trim();
      if (!country) return showErr(err, "Type the country the home is in.");
      if (place.length < 2) return showErr(err, "Type the town, city or region the home is in.");
      if (/\d/.test(place.split(",")[0]) && place.split(",").length > 1) return showErr(err, "Leave out the street address. The town or city is enough.");
      if (o.bedrooms === "" || o.bedrooms == null) return showErr(err, "Choose the number of bedrooms.");
      if (!o.status) return showErr(err, "Say whether the home is listed yet.");
      if (!o.job) return showErr(err, "Choose the help you want.");
      if (!o.help_mode) return showErr(err, "Choose on site, remote or either.");
      if (o.job === "Cleaning and turnovers" && o.help_mode === "remote") return showErr(err, "Cleaning and turnovers need someone on site. Choose On site or Either.");
      if (!o.start) return showErr(err, "Choose when you want to start.");
      if (String(o.name || "").trim().length < 2) return showErr(err, "Type your name.");
      const c = contactOf(o.contact); if (!c) return showErr(err, "Type an email address, or a mobile number with its country code, like +44 7700 900123.");
      if (o.link && !/^https?:\/\/\S+\.\S+/.test(o.link)) return showErr(err, "The listing link should start with https://, or leave it empty.");
      if (!sb) return showErr(err, "Requests are offline in this preview.");
      b.disabled = true; b.textContent = "Sending...";
      const us = /^(us|usa|u\.s\.a?\.?|united states( of america)?|america)$/i.test(country);
      const town = us ? POCONOS_TOWN(place) : null;
      const token = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, "0")).join("");
      const meta = { ...mkMeta({}), kind: "quote_request", from: "request", status_token: token, place: town ? town.name : place, country: us ? "United States" : country, help_mode: o.help_mode, name: String(o.name).trim(),
        phone: c.kind === "phone" ? c.value : null, bedrooms: +o.bedrooms, link: o.link || null, note: String(o.note || "").trim() || null, card: { job: o.job, status: o.status, start: o.start } };
      const { error } = await sb.from("waitlist").insert({ email: c.kind === "email" ? c.value : "", side: `Owner request, ${o.bedrooms} BR`, town_slug: town ? town.slug : null, source: "request", meta });
      if (error) { b.disabled = false; b.textContent = "Send my request"; return showErr(err, "Your request was not saved: " + error.message + ". Try again, or write to support@pairhost.co."); }
      track("quote_submit", { from: "request", mode: o.help_mode, poconos: !!town }); funnel("request_submit");
      try { localStorage.setItem("ph_last_request", token); } catch (_) {}
      wrap.replaceChildren(el("div", { class: "success" }, el("div", { class: "ok" }, "✓"), el("h1", {}, "Request saved"),
        el("p", { class: "lead" }, "Your request is saved. Co-hosts who fit are offered it without your name or contact details. When one accepts, you will see who they are here."),
        el("p", {}, el("a", { class: "btn primary lg", href: `/request/${token}` }, "Open your request page")),
        el("p", { class: "fine", style: "text-align:left" }, "Save that link: it is the only way back to your request without an account. Anyone with it can see where the request stands, never your contact details."),
        el("p", { class: "fine", style: "text-align:left" }, "Optional: ", el("a", { href: "/check" }, "check your listing"), " for a few quick suggestions.")));
      window.scrollTo(0, 0);
    };
    const wrap = el("div", { class: "wrap wizard request1" }, el("h1", {}, "Find a co-host"), el("p", { class: "sub" }, "One short form, no account. Co-hosts who fit are offered your request without your name or contact details."), form);
    return wrap;
  }

  async function viewRequest(token) {
    if (!token) return viewRequestForm();
    setMeta("Your request · Pairhost", "Where your co-host request stands.", "/request"); const m = document.head.querySelector('meta[name="robots"]') || document.head.appendChild(Object.assign(document.createElement("meta"), { name: "robots" })); m.content = "noindex";
    const wrap = el("div", { class: "wrap board", style: "max-width:720px" }, el("p", { class: "eyebrow" }, "Your request"));
    const [{ data: s }, { data: due }] = sb ? await Promise.all([sb.rpc("lead_status", { p_token: token }), sb.rpc("lead_review_due", { p_token: token })]) : [{ data: null }, { data: [] }];
    if (!s) { wrap.append(emptyCard("We could not find that request", "Check the link you saved, or send a new request.", ["Find a co-host", "/request"])); return wrap; }
    const sent = new Date(s.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    const where = s.place || (s.town_slug ? HM.townName(s.town_slug) : "your area");
    const mode = { onsite: "on site", remote: "remote", either: "on site or remote" }[s.help_mode || "onsite"];
    const acc = Array.isArray(s.accepted_cohosts) ? s.accepted_cohosts : [];
    const oq = s.open_questions || [];
    let h, p;
    if (acc.length) { h = acc.length > 1 ? "Co-hosts accepted your request" : "A co-host accepted your request"; p = "They now have your name and the contact details you left. Here is who they are and how to reach them."; }
    else if (s.state === "closed") { h = "This request is closed"; p = "It was offered to every co-host who fit, and none accepted. You can send a new request at any time."; }
    else if (s.open_offers > 0) { h = "Offered to co-hosts who fit"; p = "Co-hosts who fit your request can see it now, without your name or contact details. None has accepted yet. When one accepts, you will see who they are here."; }
    else if (s.offered > 0) { h = "Still open"; p = "The co-hosts who fit so far did not accept. Your request stays open and is offered to co-hosts who fit as they join."; }
    else if (s.fit_count === 0) { h = "No co-host has joined for your area yet."; p = "Your request stays open and is offered as they join."; }
    else { h = "Your request is saved"; p = "Matching runs when a request is saved and again every five minutes. Reload this page to see where it stands."; }
    const line = (k, v) => v ? el("div", { class: "kv" }, el("span", {}, k), el("b", {}, v)) : null;
    const who = (c) => el("div", { class: "card", style: "padding:14px;margin:10px 0" }, el("h3", { style: "margin:0 0 2px" }, c.name || "Your co-host"), c.business_name && c.business_name !== c.name ? el("p", { style: "margin:0 0 6px" }, c.business_name) : null,
      el("p", { class: "fine", style: "text-align:left;margin:0 0 6px" }, c.place || ""),
      c.email ? el("p", { style: "margin:4px 0" }, "Email: ", el("a", { href: `mailto:${c.email}` }, c.email)) : null,
      c.phone ? el("p", { style: "margin:4px 0" }, "Phone: ", el("a", { href: `tel:${c.phone}` }, c.phone)) : null,
      c.website ? el("p", { style: "margin:4px 0" }, "Website: ", el("a", { href: /^https?:/.test(c.website) ? c.website : "https://" + c.website, target: "_blank", rel: "noopener" }, c.website)) : null);
    wrap.append(el("div", {}, el("h1", {}, h), el("p", { class: "lead" }, p),
      ...acc.map(who),
      ...(due || []).map((d) => reviewAfterMatch(token, d, wrap)),
      oq.length ? el("div", { style: "margin-top:14px" }, el("h2", {}, oq.length > 1 ? "Co-hosts asked you questions" : "A co-host asked you a question"), el("p", { class: "fine", style: "text-align:left;margin:0 0 8px" }, "Answer here. Any email, phone number or link in your answer is removed until a co-host accepts."),
        ...oq.map((q) => answerBox(q.question, async (txt) => { const { error } = await sb.rpc("lead_status_answer", { p_token: token, p_offer_id: q.id, p_text: txt }); if (error) throw error; viewRequest(token).then((w) => wrap.replaceWith(w)); }))) : null,
      el("div", { class: "card", style: "padding:14px 18px;margin-top:16px" }, el("h2", { style: "font-size:17px;margin:0 0 6px" }, "Your request"),
        line("Where", s.country && s.country !== "United States" ? `${where}, ${s.country}` : where), line("Help", s.job), line("On site or remote", mode), line("Bedrooms", s.bedrooms == null ? "" : s.bedrooms === 0 ? "Studio" : String(s.bedrooms)), line("Sent", sent)),
      el("p", { class: "fine", style: "text-align:left;margin-top:12px" }, "Keep this page's link. Anyone with it can see where the request stands, never your contact details."),
      S.user ? el("p", {}, el("a", { class: "btn", href: "/me" }, "Your dashboard")) : null));
    return wrap;
  }

  function viewPricing() {
    setMeta("Pricing · Pairhost", "Free to join. Owners never pay. Co-hosts pay per request they accept; during prelaunch every request is free.", "/pricing");
    return el("div", { class: "wrap board doc", style: "max-width:720px" }, el("span", { class: "eyebrow" }, "Pricing"), el("h1", {}, "Pricing"),
      el("p", { class: "lead" }, "Free to join. Owners never pay. Co-hosts pay per request they accept; during prelaunch every request is free and the price will be published before any charge."),
      el("h2", {}, "Owners"), el("p", {}, "Asking for a co-host is free, and so is everything else on Pairhost for owners. Pairhost takes no share of what you agree with your co-host."),
      el("h2", {}, "Co-hosts"), el("p", {}, "Joining is free. Pairhost earns when a co-host accepts an owner's request. During prelaunch, accepting a request costs nothing. Before any charge starts, the price per accepted request will be published on this page."),
      el("h2", {}, "Founding co-hosts"), el("p", {}, "There are 10 founding places in each market. A founding co-host joins with a founding code and, once approved, accepts every request free for 12 months and gets a Founding badge."),
      el("div", { class: "row-btns", style: "margin-top:20px" }, el("a", { class: "btn primary", href: "/request" }, "Find a co-host"), el("a", { class: "btn", href: "/cohosts" }, "Join as a co-host")));
  }
  const viewPricingNative = viewPricing;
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
  // Owner asks Cathleen to invite the business (seeded profiles cannot be messaged).
  // "This is my business": sign in or create an account, then file the claim for Cathleen to approve.
  // The business asks for the seeded listing to come down or be corrected. Works signed out.

  // ---------- Property feed (live listings + projects) ----------
  // Markets Pairhost covers. Poconos is the first; add a region here with its town slugs to open the next one.

  // ---------- Fee calculator (/calculator) ----------
  // Town and bedrooms in; the local fee range out, computed from live co-host fee_low/fee_high for co-hosts serving
  // that town (split by fee model), plus a dollar range only when market revenue figures exist. Then three matching co-hosts.
  // ---------- Free listing check (/check) and the one-screen quote form (/join/owner) ----------
  // Figures come only from what Pairhost holds: live co-host fees (calcFees) and owner-reported revenue on Pairhost listings.
  // No AirDNA, no invented numbers. A town with fewer than 3 owner reports shows the fee range only.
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
  // Lead card: optional answers a co-host sees on the masked lead (no address, no name, no listing link).
  const GRADE_TOWN_ALIAS = [["kidder", "lake-harmony"], ["big boulder", "lake-harmony"], ["split rock", "lake-harmony"], ["camelback", "tannersville"], ["penn forest", "jim-thorpe"]];
  // Town slug for a graded listing: the page's own town name first, then the title. Empty when it is not one of our Poconos towns.
  async function callGrade(body) {
    const cfg = window.SH_CONFIG || {}, ac = new AbortController(), to = setTimeout(() => ac.abort(), 25000);
    try { const r = await fetch(`${cfg.supabaseUrl}/functions/v1/grade-listing`, { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json", apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` }, body: JSON.stringify(body) }); const d = await r.json().catch(() => ({})); return { http: r.status, ...d }; }
    catch (e) { return { status: "error", error: "We could not reach the grader. Check your connection, or use your town and bedrooms below." }; }
    finally { clearTimeout(to); }
  }
  function viewCheck() {
    setMeta("Check your Airbnb or Vrbo listing, free · Pairhost", "Paste your public Airbnb or Vrbo link for a quick rule-based check of the title, photos, reviews, amenities and booking terms, with suggestions. Free, no account.", "/check");
    funnel("check_view");
    const qs = new URLSearchParams(location.search);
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
    const showGrade = async (r) => {
      const f = r.facts, g = r.grade, plat = PLAT[r.platform] || "Listing";
      setMeta(g.grade ? `${g.grade} for ${f.title || "your listing"} · Pairhost listing check` : "Listing check · Pairhost", g.overall != null ? `Overall ${g.overall} out of 100 on ${g.scored_parts} of 5 parts: title, photos, reviews, amenities, booking terms. Free listing check by Pairhost.` : "Free listing check by Pairhost.", "/check");
      try { history.replaceState(null, "", `/check?l=${encodeURIComponent(r.listing_id)}`); } catch (e) {}
      const bits = [plat, (r.market && r.market.place) || f.town, f.bedrooms != null ? (f.bedrooms === 0 ? "studio" : `${f.bedrooms} bedroom${f.bedrooms === 1 ? "" : "s"}`) : null, f.sleeps ? `sleeps ${f.sleeps}` : null].filter(Boolean).join(" · ");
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
      const fixes = el("div", { class: "grade-fixes" }, el("h3", {}, "Your top fixes"), (g.fixes || []).length ? el("ol", {}, g.fixes.map((x) => el("li", {}, x))) : el("p", {}, "Every part we could read scored an A. Parts we could not read are marked below."));
      const ai = r.ai_fixes && r.ai_fixes.length ? el("div", { class: "grade-fixes" }, el("h3", {}, "Title and description ideas"), el("p", { class: "fine", style: "margin:0 0 6px" }, "Written by AI from the facts above, not from your whole page."), el("ol", {}, r.ai_fixes.map((x) => el("li", {}, x)))) : null;
      // Short shared address pairhost.co/r/<id>: the app rewrites it to /check?l=<id> (GitHub Pages serves 404.html, the app shell, for it). The share-report function still serves og tags but its gateway sends text/plain, so it is not used.
      const shareUrl = `https://pairhost.co/check?l=${encodeURIComponent(r.listing_id)}`; // a real page (HTTP 200 with the Check a listing preview); /r/<id> still opens it
      const share = el("button", { class: "btn", type: "button", onclick: async () => { funnel("grade_share", { platform: r.platform }); try { if (navigator.share) await navigator.share({ title: `${g.grade || ""} for ${f.title || "my listing"} · Pairhost listing check`, url: shareUrl }); else { await navigator.clipboard.writeText(shareUrl); toast("Link copied"); } } catch (e) { /* share sheet closed */ } } }, "Share this report");
      const again = el("button", { class: "btn", type: "button", onclick: () => { gl.value = ""; gout.replaceChildren(); try { history.replaceState(null, "", "/check"); } catch (e) {} gl.focus(); } }, "Check another listing");
      const askCard = el("div", { class: "tile", style: "margin-top:16px" }, el("h3", {}, "Want a co-host to help with it?"), el("p", {}, "Ask for one, free. Co-hosts who fit are offered your request without your name or contact details."), el("a", { class: "btn primary", href: "/request" }, "Find a co-host"));
      const when = r.fetched_at ? new Date(r.fetched_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "";
      gout.replaceChildren(...[hero, cards, bench, fixes, ai, el("div", { class: "grade-actions" }, share, again), el("p", { class: "fine", style: "text-align:left" }, `Read from the public ${plat} page${when ? " on " + when : ""}. A rule-based check, not a guarantee of bookings. Pairhost is not affiliated with Airbnb or Vrbo.`), askCard].filter(Boolean));
    };
    const runGrade = async (body) => {
      gbtn.disabled = true; funnel("grade_run");
      gout.replaceChildren(el("p", { class: "hint grade-wait" }, "Reading your public listing page. This takes a few seconds."));
      const res = await callGrade(body);
      gbtn.disabled = false;
      if (res.status === "ok" && res.result) { funnel("grade_ok", { platform: res.result.platform }); if (S.user && sb && res.result.url) sb.rpc("owner_track_grade", { p_url: res.result.url }).then(() => {}, () => {}); try { await showGrade(res.result); } catch (e) { gout.replaceChildren(el("p", { class: "hint" }, "We could not show that report. Try again in a minute.")); } return; }
      funnel("grade_fail", { reason: String(res.status || "error").slice(0, 20) });
      gout.replaceChildren(el("div", { class: "note grade-fail" }, el("p", { style: "margin:0 0 6px" }, res.error || "We could not read that listing."), el("span", {}, "Check that the link opens the public listing page, then try again.")));
    };
    const gform = el("form", { class: "form grade-form", novalidate: true, onsubmit: (e) => { e.preventDefault(); const v = gl.value.trim(); if (!v) return toast("Paste your Airbnb or Vrbo link", "err"); runGrade({ url: v }); } },
      field("Your Airbnb or Vrbo link", gl, "Public listing page only. No login, nothing stored about you."), gbtn);
    const shared = !!qs.get("l"); // a shared report address: the report comes first, the form below grades another listing
    if (shared) { let tries = 0; const go = () => { if (gout.isConnected) runGrade({ l: qs.get("l") }); else if (++tries < 30) setTimeout(go, 100); }; go(); }
    return el("div", { class: "wrap board", style: "max-width:720px" }, el("div", { class: "board-hd check-hd" }, el("div", {}, el("p", { class: "eyebrow" }, "Free listing check"), el("h1", {}, "Check a listing"), el("p", {}, "Paste a public Airbnb or Vrbo link for a quick rule-based check and a few suggestions."))),
      ...(shared ? [gout, el("h2", { class: "grade-cost-h", style: "font-size:18px" }, "Grade another listing"), gform] : [gform, gout]));
  }
  // Co-hosts outside the Poconos (the Discovered In Travels audience): leave a town and a listing count, get told when owners ask there.

  let CALC = { town: "", beds: 3 };





  // ---------- Billing (Stripe Checkout through the create-checkout function; docs/11_payments.md) ----------
  // Stripe is the source of truth: plan and featured_until are written by the stripe-webhook function only.
  // A 503 (no key configured yet) falls back to the waitlist so the page never dead-ends.
  async function callFn(name, body) {
    const { data, error } = await sb.functions.invoke(name, { body });
    if (!error) return { data };
    let detail = null; try { detail = await error.context.json(); } catch (_) {}
    return { error: { status: error.context?.status, message: (detail && detail.error) || error.message } };
  }
  // In-app account deletion (App Review 5.1.1(v)); the delete-account function removes rows, files, billing and the sign-in.
  function deleteAccountDialog() {
    const inp = el("input", { placeholder: "Type DELETE", autocomplete: "off", "aria-label": "Type DELETE to confirm" }); const b = el("button", { class: "btn danger lg", disabled: true }, "Delete my account for good");
    inp.oninput = () => { b.disabled = inp.value.trim() !== "DELETE"; };
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); b.disabled = true; b.textContent = "Deleting…"; track("account_delete_requested"); const { error } = await callFn("delete-account", { confirm: "DELETE" }); if (error) { toast(error.message, "err"); b.disabled = false; b.textContent = "Delete my account for good"; return; } try { await sb.auth.signOut(); } catch (_) {} S.user = null; S.profile = null; S.myCohost = null; S.standing = null; closeModal(); await loadData(); renderHeader(); go("/"); toast("Your account is deleted. Thank you for trying Pairhost."); } },
      el("p", {}, "This cannot be undone. Type DELETE to confirm."), inp, b);
    openModal(el("div", {}, el("h2", {}, "Delete your account?"), el("p", { class: "lead" }, "Removes your profile, your conversations, photos, documents and your sign-in."), f));
  }
  // Pro pitch analytics on the Leads desk. Numbers come from my_pitch_stats (SQL returns them for Pro only); free sees blurred placeholders.

  // ---------- Auth ----------
  function notFound(what, loaded) {
    if (loaded === false) return el("div", { class: "wrap board", style: "max-width:560px;padding-top:56px;padding-bottom:56px" }, el("p", { class: "fine" }, "Loading…"));
    return el("div", { class: "wrap board", style: "max-width:560px;padding-top:56px;padding-bottom:56px" },
      el("span", { class: "eyebrow" }, "Not found"),
      el("h1", { style: "margin:0 0 10px" }, `We could not find that ${what}.`),
      el("p", { class: "lead", style: "margin:0 0 22px" }, "The link may be old or mistyped. These will get you back on track."),
      el("div", { style: "display:flex;gap:10px;flex-wrap:wrap" }, el("a", { class: "btn primary", href: "/request" }, "Find a co-host"), el("a", { class: "btn", href: "/" }, "Home")),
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
    const view = el("div", {}, el("h2", {}, "Sign in"), el("p", { class: "lead" }, "New here? ", el("a", { href: "/request", style: "text-decoration:underline", onclick: closeModal }, "Find a co-host"), " or ", el("a", { href: "/cohosts", style: "text-decoration:underline", onclick: closeModal }, "create a co-host profile"), "."),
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
    const btn = el("button", { class: "btn primary lg", type: "submit" }, "Ask for a temporary password");
    const form = el("form", { class: "form", onsubmit: async (e) => {
      e.preventDefault(); if (!sb) return (msg.textContent = "Accounts are offline in this preview.");
      btn.disabled = true; msg.textContent = "…";
      try {
        const r = await fetch(`${cfg.supabaseUrl}/functions/v1/password-reset`, { method: "POST", headers: { "Content-Type": "application/json", apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` }, body: JSON.stringify({ email: email.value, phone: phone.value }) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || "Something went wrong. Please try again.");
        track("password_reset_requested");
        form.replaceChildren(el("p", { class: "lead" }, d.message || "Thanks. A person at Pairhost texts you a temporary password."));
      } catch (err) { msg.textContent = err.message || String(err); btn.disabled = false; }
    } }, field("Email on your account", email), field("Mobile number", phone), btn, msg);
    return el("div", {}, el("h2", {}, "Forgot your password?"), el("p", { class: "lead" }, "Tell us the email on your account and a number to text. A person at Pairhost checks it and texts you a temporary password. You choose a new one when you sign in."),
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
      el("p", { class: "lead" }, "Notifications about your requests and conversations on Pairhost. Nothing else."),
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
  // ---------- Leads desk: for co-hosts without a sales background ----------
  async function viewLeads() {
    setMeta("Requests · Pairhost", "Owner requests offered to you.", "/leads");
    if (!S.user) return el("div", { class: "wrap board" }, el("div", { class: "modal", style: "margin:40px auto;box-shadow:none;border:1px solid var(--line)" }, signinView("/leads")));
    const c = S.myCohost; const main = el("div", { class: "wrap board" });
    main.append(el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, "Requests"), el("p", {}, "Owner requests offered to you, without the owner's name or contact details until you accept.")), el("div", { style: "display:flex;gap:8px" }, el("a", { class: "btn", href: "/me" }, "Dashboard"))));
    if (!c) { main.append(el("div", { class: "tile" }, el("p", {}, "Join as a co-host first. Requests are offered by where you work and what you do."), el("a", { class: "btn primary", href: "/cohosts" }, "Join as a co-host"))); return main; }
    if (c.status !== "live") { main.append(el("div", { class: "tile" }, el("p", {}, "Your profile is waiting for review by a person. Requests are offered to you once it is approved."))); return main; }
    pushPrePrompt("leads"); markLeadsSeen();
    main.append(ownerLeadsSection());
    return main;
  }
  // Reviews: an owner with a thread reviews at once (verified_thread = true). Anyone else signed in can review a co-host
  // they worked with outside Pairhost; that goes through submit_outside_review, stays pending and is hidden until an admin approves it.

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
  const MK_SMS_TEXT = "Text me about my requests";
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
  function cohostDone() {
    return el("div", { class: "wrap wizard" }, el("div", { class: "success" }, el("div", { class: "ok" }, "✓"), el("h2", {}, "Submitted"), el("p", { class: "lead" }, "Submitted. Your profile is reviewed by a person before it goes live. Check your dashboard for the result.")),
      el("div", { class: "row-btns" }, el("a", { class: "btn primary lg", href: "/me", onclick: () => { WZ.cohost = {}; saveWz("cohost"); } }, "My dashboard")));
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
      let row = market && board && (board.markets || []).find((x) => x.market === market);
      if (market && !row && sb) { const r = await sb.rpc("founding_left", { p_market: market }); if (typeof r.data === "number") row = { market, left: r.data }; }
      let chk = null; if (code && sb) { const r = await sb.rpc("founding_check", { p_code: code, p_market: market }); chk = r.data; }
      const place = row ? `Founding places left for ${mktLabel(row.market)}: ${row.left} of ${board ? board.cap : 10}.` : market && chk && chk.left != null ? `Founding places left in ${mktLabel(market)}: ${chk.left} of ${board ? board.cap : 10}.` : "";
      msg.replaceChildren();
      const still = " You can still join. During prelaunch every request is free.";
      if (!market) { if (code) msg.append(el("span", {}, "Say where you work above, then the code is checked for that market.")); }
      else if (!code) { if (place) msg.append(el("b", {}, place), el("span", {}, " Have a founding code? Add it for 12 months free and a Founding badge.")); }
      else if (chk && chk.ok) msg.append(el("b", {}, "Founding code accepted: 12 months free and a Founding badge."), el("span", {}, ` ${place || ""} The place is held when you press Join and confirmed when your profile is approved.`));
      else if (chk && chk.reason === "full") msg.append(el("b", {}, `The ${board ? board.cap : 10} founding places for ${mktLabel(market)} are taken.`), el("span", {}, still));
      else if (chk && chk.reason === "off") msg.append(el("b", {}, "That code is switched off."), el("span", {}, still));
      else if (chk) msg.append(el("b", {}, "That code is not valid."), el("span", {}, still));
    };
    const later = () => { clearTimeout(t); t = setTimeout(() => { paint().catch(() => {}); }, 250); };
    form.addEventListener("input", later); form.addEventListener("change", later);
    box.append(field("Founding code", input), msg); later(); return box;
  }
  function viewJoinCohost(landing) {
    setMeta(S.myCohost ? "Edit your co-host profile · Pairhost" : "Join as a co-host · Pairhost", "Join Pairhost free, in the Poconos, somewhere else or remotely. Owner requests that fit where and how you work are offered to you once a person approves your profile.", "/cohosts");
    const d = WZ.cohost; if (d.done) return cohostDone();
    if (!S.loaded) return el("div", { class: "wrap wizard" }, el("h1", {}, "Join as a co-host"), el("p", { class: "sub" }, "Loading…"));
    wzOwned("cohost");
    const editing = !!(S.user && S.myCohost), short = !editing; // a signed-out visitor always gets the two-step flow with the account fields first
    if (!editing && !WZ_SEEN.cohost && wzHasDraft(d)) return wzResumeCard("cohost", "Join as a co-host", "co-host profile");
    WZ_SEEN.cohost = true;
    const steps = short ? ["Join"] : ["Account", "Business", "Towns", "Work & fees", "About & review"]; const i = short ? 0 : Math.min(d.step || 0, 4);
    if (short) { funnel("join_view"); funnel(`join_step_${i + 1}`); }
    const wrap = el("div", { class: "wrap wizard cohost-one" }, editing ? null : el("p", { class: "eyebrow" }, "Free to join \u00b7 Co-hosts everywhere"), el("h1", {}, editing ? "Edit your co-host profile" : "Join as a co-host"), el("p", { class: "sub" }, short ? "Free to join. A person reviews every profile before it goes live. Add your fees and photo after." : "Everything owners filter on, in five short steps. A complete profile ranks higher, gets approved faster and feeds your Leads desk."), short ? null : stepper(steps, i), short ? null : el("p", { class: "qstep-n" }, `Step ${i + 1} of ${steps.length}`));
    const form = wizardForm();
    const back = (to) => el("button", { class: "btn", type: "button", onclick: () => stepBack("cohost", to, form) }, "Back");
    const next = (fn) => async (e) => { e.preventDefault(); const b = form.querySelector("button[type=submit]"); b.disabled = true; try { Object.assign(d, readForm(form)); if (fn) await fn(); d.step = i + 1; saveWz("cohost"); render(); } catch (err) { toast(err.message || String(err), "err"); b.disabled = false; } };
    const m = editing ? S.myCohost : null;
    const needAccount = () => { try { Object.assign(d, readForm(form)); } catch (_) {} d.step = 0; saveWz("cohost"); toast(NEED_ACCOUNT, "err"); render(); };
    if (m && !d.prefilled) { Object.assign(d, { business_name: m.business_name, display_name: m.display_name, business_type: m.business_type, years_experience: m.years_experience, properties_managed: m.properties_managed, headline: m.headline, towns: m.towns, remote_ok: m.remote_ok ? ["yes"] : [], hosting_style: m.hosting_style, property_tiers: m.property_tiers, services: m.services, specialties: m.specialties || [], capacity_open: m.capacity_open, bed_min: m.bed_min, bed_max: m.bed_max, capacity_when: m.capacity_when, fee_model: m.fee_model, fee_low: m.fee_low, fee_high: m.fee_high, onboarding_fee: m.onboarding_fee, min_term_months: m.min_term_months, response_time_hours: m.response_time_hours, bio: m.bio, how_i_work: m.how_i_work, properties_i_take_on: m.properties_i_take_on, intro_video_url: m.intro_video_url, insured: m.insured ? ["yes"] : [], registered_business: m.registered_business ? ["yes"] : [], insurance_doc_path: m.insurance_doc_path, portfolio: m.portfolio, photo_url: m.photo_url, prefilled: true }); saveWz("cohost");
      if (sb) sb.from("cohost_references").select("*").eq("cohost_profile_id", m.id).then(({ data }) => { d.references = (data || []).map((r) => ({ name: r.name, email: r.email, property: r.property })); saveWz("cohost"); }); }
    if (i === 0 && !short) { form.append(accountStep(d), el("button", { class: "btn primary lg", type: "submit" }, "Continue")); form.onsubmit = next(async () => { if (!sb) throw new Error("Accounts are offline in this preview."); await ensureAccount(d, "cohost"); }); }
    if (short) { const sel = d.towns || []; const joinErr = formErr();
      form.append(S.user ? el("div", { class: "note" }, `Signed in as ${S.user.email}.`) : el("div", {}, refNote(), appleButton(curPath()), el("div", { class: "two" }, field("Your name", el("input", { name: "full_name", required: true, autocomplete: "name", value: d.full_name || "" })), field("Business name", el("input", { name: "business_name", required: true, value: d.business_name || "" }), "Working solo? Use your own name.")),
          el("div", { class: "two" }, field("Email", el("input", { type: "email", name: "email", required: true, autocomplete: "email", value: d.email || "" }), "For signing in. An owner sees it only after you accept their request."), field("Mobile phone (optional)", el("input", { type: "tel", name: "phone", autocomplete: "tel", inputmode: "tel", placeholder: "+1 570 555 0100", value: d.phone || S.profile?.phone || "" }), "Any country. Include the country code if you are outside the US. Owners see it only after you accept their request.")),
          field("Password", el("input", { type: "password", name: "password", required: true, minlength: 8, placeholder: "8+ characters", autocomplete: "new-password" }), "At least 8 characters.")),
        S.user ? field("Business name", el("input", { name: "business_name", required: true, value: d.business_name || "" }), "Working solo? Use your own name.") : null,
        el("h3", { class: "form-sec" }, "Where do you work?"),
        el("div", { class: "checks workmode" }, [["poconos", "The Poconos, PA"], ["elsewhere", "Somewhere else"], ["remote", "Remote, anywhere in the world"]].map(([v, l]) => el("label", {}, el("input", { type: "radio", name: "work_mode", value: v, checked: (d.work_mode || "poconos") === v }), l))),
        el("div", { class: "workarea wa-poconos" }, el("h3", { class: "form-sec" }, "Towns you serve"),
        ...HM.COUNTIES.map((c) => { const ts = HM.TOWNS.filter((t) => t.county === c); const cnt = el("span", { class: "fine" }); const det = el("details", { class: "county", open: ts.some((t) => sel.includes(t.slug)) || (c === HM.COUNTIES[0] && !sel.length) }, el("summary", {}, el("b", {}, c + " County"), " ", cnt), checks("towns", ts.map((t) => [t.slug, t.name]), sel)); const upd = () => { const n = det.querySelectorAll("input:checked").length; cnt.textContent = n ? `${n} picked` : ""; }; det.addEventListener("change", upd); upd(); return det; }),
        ),
        el("div", { class: "workarea wa-poconos wa-elsewhere" }, el("h3", { class: "form-sec" }, "What do you do on site?"), el("p", { class: "hint" }, "Tick what you offer. Requests are offered to you only for help you tick."), checks("services", T.services, d.services || [])),
        el("div", { class: "workarea wa-elsewhere", hidden: true }, el("div", { class: "two" }, field("Country", el("input", { name: "country", autocomplete: "country-name", list: "ph-countries", value: d.country || "", placeholder: "Mexico" })), field("Region or city", el("input", { name: "region", value: d.region || "", placeholder: "Quintana Roo, or Playa del Carmen" }), "Type where you take homes. One place is enough; add more in your profile later.")),
          el("datalist", { id: "ph-countries" }, ["United States", "Canada", "Mexico", "Costa Rica", "Dominican Republic", "Colombia", "United Kingdom", "Ireland", "Portugal", "Spain", "France", "Italy", "Greece", "Croatia", "Thailand", "Philippines", "Indonesia", "Australia", "New Zealand", "South Africa"].map((x) => el("option", { value: x })))),
        el("div", { class: "workarea wa-remote", hidden: true }, el("h3", { class: "form-sec" }, "What can you do remotely?"), checks("remote_services", REMOTE_SERVICES, d.remote_services || []),
          el("div", { class: "two" }, field("Languages you speak", el("input", { name: "languages", value: d.languages || "English", placeholder: "English, Spanish" }), "Separate with commas."), field("Your time zone", el("input", { name: "timezone", maxlength: 60, value: d.timezone || (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (_) { return ""; } })() }), "Filled in from this device. Change it if it is wrong."))),
        foundingBlock(form, d),
        joinErr, el("button", { class: "btn primary lg", type: "submit" }, "Join as a co-host"), el("p", { class: "fine", style: "text-align:left;margin:8px 0 0" }, "Free. No card. Owners never see your email, phone, website, surname or business name until you accept their request. Fees, style and photos come after, in Finish your profile."));
      wireWorkMode(form);
      form.onsubmit = async (e) => { e.preventDefault(); showErr(joinErr, ""); const b = form.querySelector("button[type=submit]"); b.disabled = true;
        try { if (!sb) throw new Error("Accounts are offline in this preview."); const o = readForm(form); Object.assign(d, o);
          const mode = o.work_mode || "poconos"; d.work_mode = mode;
          if (mode === "poconos" && !(o.towns || []).length) throw new Error("Pick at least one town, or choose Somewhere else or Remote above.");
          if (mode === "elsewhere" && (!(o.country || "").trim() || !(o.region || "").trim())) throw new Error("Type your country and the region or city where you work.");
          if (mode === "remote" && !(o.remote_services || []).length) throw new Error("Tick at least one thing you can do remotely.");
          if (mode !== "remote" && !(o.services || []).length) throw new Error("Tick at least one thing you do on site.");
          let ph = null; if (o.phone) { ph = anyPhone(o.phone); if (!ph) throw new Error("That phone number does not look complete. Use digits with the country code, like +351 912 345 678, or leave it empty."); d.phone = ph; }
          await ensureAccount(d, "cohost"); if (!S.user) throw new Error("Could not sign you in. Try again.");
          const towns = mode === "poconos" ? [].concat(d.towns || []) : []; const dn = d.display_name || shortName(d.full_name || S.profile?.full_name || "") || "Co-host";
          const row = { user_id: S.user.id, slug: d.business_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Math.random().toString(36).slice(2, 6), business_name: d.business_name, display_name: dn, business_type: "solo", headline: null, towns, counties: [...new Set(towns.map((t) => (HM.townBySlug(t) || {}).county).filter(Boolean))], remote_ok: mode === "remote", work_mode: mode, country: mode === "elsewhere" ? cap(d.country) : null, region: mode === "elsewhere" ? (d.region || "").trim() : null, remote_services: mode === "remote" ? [].concat(d.remote_services || []) : [], languages: mode === "remote" ? String(d.languages || "English").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 8) : [], timezone: mode === "remote" ? d.timezone || null : null, invite_code: (d.code || "").trim().toUpperCase() || null, years_experience: 0, properties_managed: 0, hosting_style: [], property_tiers: [], services: mode === "remote" ? [] : [].concat(d.services || []), specialties: [], capacity_open: 1, capacity_when: "now", accepting_clients: true, fee_model: "percentage", fee_low: null, fee_high: null, portfolio: [], hue: Math.floor(Math.random() * 360) };
          track("cohost_profile_submitted", { towns: towns.length, short: true, mode }); track("join_submit");
          const { error } = await sb.from("cohost_profiles").insert(row).select().single(); if (error) throw error;
          { await sb.from("profiles").update({ role: S.profile?.role === "owner" ? "both" : "cohost", ...(ph ? { phone: ph } : {}) }).eq("id", S.user.id); }
          WZ.cohost = { done: true }; saveWz("cohost"); await loadMe(); await loadData(); render();
        } catch (err) { showErr(joinErr, err.message || String(err)); b.disabled = false; } }; }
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
        el("div", { class: "note" }, m ? "Saving updates your live profile immediately." : "A person reviews every new profile before it goes live, and may open a listing you run or contact a reference. Once approved, requests that fit you are offered to you."),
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
          WZ.cohost = {}; saveWz("cohost"); await loadMe(); await loadData(); go("/me"); toast(editing ? "Profile saved" : "Submitted. Your profile is reviewed by a person before it goes live. Check your dashboard for the result.");
        } catch (err) { toast(err.message || String(err), "err"); b.disabled = false; } };
    }
    wrap.append(form); if (short) wrap.append(el("p", { class: "fine", style: "text-align:left;margin-top:14px" }, "Own a home and want a co-host? ", el("a", { href: "/request", style: "text-decoration:underline" }, "Find a co-host"), el("br"), "Already joined? ", el("a", { href: "#", style: "text-decoration:underline", onclick: (e) => { e.preventDefault(); openModal(signinView("/me")); } }, "Sign in")));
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
    const edit = (step) => ({ href: "/cohosts", onclick: () => { WZ.cohost = { step }; saveWz("cohost"); } });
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
    const town = o.place || (o.town_slug ? HM.townName(o.town_slug) : "Place not given") + "";
    const where = o.country && o.country !== "United States" ? `${town}, ${o.country}` : town;
    const modeTxt = { remote: "wants remote help", either: "on site or remote" }[o.help_mode] || null;
    const facts = [o.bedrooms != null ? `${o.bedrooms} bed` : null, o.bathrooms != null ? `${o.bathrooms} bath` : null, o.sleeps != null ? `sleeps ${o.sleeps}` : null, o.home_type, o.listed === "listed" ? "already listed" : o.listed === "new" ? "not listed yet" : null, o.rating_band ? `rating ${o.rating_band.toLowerCase()}` : null, o.job, o.start_when ? `start: ${o.start_when.toLowerCase()}` : null].filter(Boolean);
    const open = o.offer_status === "offered" && new Date(o.expires_at) > new Date();
    const card = el("div", { class: "post lead-card", "data-offer": o.offer_id },
      el("div", { class: "top" }, el("h3", {}, `${where}${o.bedrooms != null ? `, ${o.bedrooms === 0 ? "studio" : o.bedrooms + " bedroom"}` : ""}`), el("span", { class: "m" }, o.offer_status === "accepted" ? "Accepted" : open ? leftText(o.expires_at) : o.offer_status === "passed" ? "Passed" : "Closed")),
      o.summary ? el("p", {}, o.summary) : null,
      el("div", { class: "pills" }, facts.map((f) => el("span", { class: "pill" }, f)), modeTxt ? el("span", { class: "pill" }, modeTxt) : null, (o.features || []).map((f) => el("span", { class: "pill" }, f))),
      o.note ? el("p", { style: "margin:8px 0 0" }, el("b", {}, "Owner's note: "), o.note) : null,
      o.match_reason ? el("p", { class: "fine", style: "text-align:left;margin:6px 0 0" }, o.match_reason) : null,
      el("p", { class: "fine", style: "text-align:left;margin:6px 0 0" }, o.offer_status === "accepted" ? "You accepted this lead. Name and contact are shown below." : `Offered to ${pl(o.offered_count || 1, "co-host", "co-hosts")}. Name and contact are shared after you accept. During prelaunch, accepting is free.`));
    if (o.question) card.append(el("div", { class: "note", style: "font-size:13px;margin-top:8px" }, el("b", {}, "Your question: "), o.question, el("br"), o.answer ? el("span", {}, el("b", {}, "Owner's answer: "), o.answer) : el("span", { class: "fine" }, o.offer_status === "accepted" ? "Waiting for the owner's answer. It will appear here and in your conversation." : "Waiting for the owner's answer. The owner sees your question on their request page.")));
    if (open) {
      const ask = !o.question ? el("button", { class: "btn", type: "button", onclick: () => {
        const ta = el("textarea", { rows: 3, maxlength: 400, required: true, placeholder: "e.g. Is the home free in March, and is there a hot tub cover?" });
        const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button[type=submit]"); b.disabled = true; try { const txt = await screenedText(ta.value.trim()); const { data, error } = await sb.rpc("lead_ask", { p_offer_id: o.offer_id, p_text: txt }); if (error) throw error; closeModal(); if (data && data.includes(LEAD_PH)) toast("Sent. Phone numbers, emails and links are removed until the lead is accepted."); else toast("Question sent. The owner sees it on their request page."); reload(); } catch (err) { toast(err.message, "err"); b.disabled = false; } } },
          field("Your question (one per lead)", ta, "Phone numbers, emails and links are removed until you accept."), el("button", { class: "btn primary lg", type: "submit" }, "Send question"));
        openModal(el("div", {}, el("h2", {}, "Ask the owner one question"), f)); } }, "Ask one question") : null;
      card.append(el("div", { class: "ft" }, el("span", {}, ""), el("div", { style: "display:flex;gap:6px;flex-wrap:wrap" }, ask,
        el("button", { class: "btn", type: "button", onclick: async (e) => { if (!confirm("Pass on this lead? It moves to the next co-host.")) return; e.target.disabled = true; const { error } = await sb.rpc("pass_lead", { p_offer_id: o.offer_id }); if (error) { e.target.disabled = false; return toast(error.message, "err"); } track("lead_passed"); reload(); } }, "Pass"),
        el("button", { class: "btn primary", type: "button", onclick: async (e) => { e.target.disabled = true; const { error } = await sb.rpc("accept_lead", { p_offer_id: o.offer_id }); if (error) { e.target.disabled = false; return toast(error.message, "err"); } track("lead_accepted"); toast("Lead accepted. The owner's contact is below."); reload(); } }, "Accept"))));
    }
    if (o.offer_status === "accepted") {
      const box = el("div", { class: "note", style: "margin-top:8px;font-size:14px" }, "Loading contact…"); card.append(box);
      sb.rpc("lead_contact", { p_offer_id: o.offer_id }).then(({ data, error }) => { if (error || !data) return (box.textContent = error ? error.message : "Contact not available."); box.replaceChildren(el("span", {}, el("b", {}, "Owner: "), data.name || "Name not given", el("br"), data.email ? el("a", { href: `mailto:${data.email}`, style: "text-decoration:underline" }, data.email) : null, data.email && data.phone ? " · " : null, data.phone ? el("a", { href: `tel:${data.phone}`, style: "text-decoration:underline" }, data.phone) : null, data.listing_url ? [el("br"), "Listing: ", el("a", { href: /^https?:/.test(data.listing_url) ? data.listing_url : "https://" + data.listing_url, target: "_blank", rel: "noopener", style: "text-decoration:underline" }, data.listing_url)] : null, data.note ? [el("br"), el("b", {}, "Owner's note in full: "), data.note] : null, data.thread_id ? [el("br"), el("a", { href: `/inbox/${data.thread_id}`, style: "text-decoration:underline;font-weight:600" }, "Open the conversation")] : el("div", { class: "fine", style: "text-align:left" }, "Contact the owner directly. They see your name and contact details on their request page."))); });
      if (o.credit_status) card.append(el("p", { class: "fine", style: "text-align:left;margin:6px 0 0" }, o.credit_status === "requested" ? "Reported. A person at Pairhost reviews it." : o.credit_status === "credited" ? "Reviewed: the report was upheld." : "Reviewed: the report was not upheld."));
      else card.append(el("div", { class: "ft" }, el("span", {}, ""), el("button", { class: "btn", type: "button", onclick: () => {
        const why = el("select", { required: true }, el("option", { value: "" }, "Choose a reason"), el("option", { value: "wrong_contact" }, "The contact is wrong"), el("option", { value: "no_answer" }, "No answer after two messages in 7 days"), el("option", { value: "outside_town" }, "The home is not where the request says"), el("option", { value: "other" }, "Something else"));
        const note = el("textarea", { rows: 3, maxlength: 400, placeholder: "What happened (optional)" });
        const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button[type=submit]"); b.disabled = true; try { const { error } = await sb.rpc("lead_bad", { p_offer_id: o.offer_id, p_reason: why.value, p_note: note.value }); if (error) throw error; track("lead_credit_requested", { reason: why.value }); closeModal(); toast("Reported. A person at Pairhost reviews it."); reload(); } catch (err) { toast(err.message, "err"); b.disabled = false; } } },
          field("Reason", why), field("Details", note), el("button", { class: "btn primary lg", type: "submit" }, "Report this lead"));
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
      if (!data.length) return body.replaceChildren(el("div", { class: "tile" }, el("p", {}, "No requests offered to you yet. When an owner asks for help where you work, or remote help you offer, the request appears here with 24 hours to accept. During prelaunch, accepting is free.")));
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
          el("p", { class: "fine", style: "text-align:left;margin:10px 0 0" }, "During prelaunch every request is free. An offer closes 24 hours after it reaches you.")));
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
  const REQ_STATE = { new: "Open", offered: "Offered", accepted: "Accepted", credited: "Closed", closed: "Closed" };
  function ownerRequestsSection() {
    const host = el("div", { class: "dash-sec", "data-owner-requests": "" }, el("div", { class: "results-hd" }, el("h2", {}, "My requests")), el("div", { class: "tile" }, el("p", {}, "Loading…")));
    sb.rpc("my_requests").then(({ data, error }) => {
      const rows = data || [];
      const body = error ? el("div", { class: "tile" }, el("p", {}, "Could not load your requests. Try again in a minute."))
        : !rows.length ? el("div", { class: "tile" }, el("p", {}, "No requests yet."), el("a", { class: "btn", href: "/request" }, "Find a co-host"))
        : el("div", { class: "posts" }, rows.map((r) => {
          const acc = r.accepted || [], n = +r.offered || 0;
          const status = acc.length ? "Accepted" : (REQ_STATE[r.state] || "Open");
          const stat = (k, v) => el("div", { class: "rq-stat" }, el("b", {}, String(v)), el("span", {}, k));
          return el("div", { class: "post req-card" },
            el("div", { class: "top" }, el("h3", {}, `${r.place || (r.town_slug ? HM.townName(r.town_slug) : "Your request")}${r.bedrooms ? ", " + r.bedrooms + " BR" : ""}`), el("span", { class: "st " + (acc.length ? "launching" : "live") }, status)),
            el("div", { class: "m" }, `Sent ${ago(r.created_at)}${r.job ? " · " + r.job : ""}`),
            el("div", { class: "rq-stats" }, stat("offered", n), stat("waiting", r.waiting), stat("passed", r.passed), stat("accepted", acc.length)),
            +r.questions_waiting ? el("div", { class: "note", style: "margin-top:10px" }, el("p", { style: "margin:0 0 10px" }, el("b", {}, `${pl(+r.questions_waiting, "question", "questions")} waiting for you. `), "A co-host asked about your home. Answer on the request page."), el("a", { class: "btn primary", href: r.status_token ? `/request/${r.status_token}` : "/inbox" }, "Answer now")) : null,
            acc.length ? el("div", { style: "margin-top:10px;display:grid;gap:6px" }, acc.map((a) => el("div", { class: "rq-acc" }, el("span", {}, el("b", {}, "Accepted by "), [a.name, a.business_name !== a.name ? a.business_name : null].filter(Boolean).join(", "), a.email ? el("span", {}, " · ", el("a", { href: `mailto:${a.email}` }, a.email)) : null, a.phone ? el("span", {}, " · ", el("a", { href: `tel:${a.phone}` }, a.phone)) : null)))) : r.fit_count === 0 && !n ? el("p", { class: "fine", style: "text-align:left;margin:10px 0 0" }, "No co-host has joined for your area yet. Your request stays open and is offered as they join.") : (n && !+r.questions_waiting ? el("p", { class: "fine", style: "text-align:left;margin:10px 0 0" }, "Offered to co-hosts who fit. Nothing to do until one accepts or asks a question.") : null),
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
    const fixes = g.fixes || {}, FALLBACK = { title: "Rewrite the title with the town, the bedroom count and your best feature.", photos: "Add photos until you have at least 30, starting with the living room, the beds and the view.", reviews: "Ask every guest for a review soon after checkout.", amenities: "List every amenity guests search for here, such as a hot tub, a fireplace or pets allowed.", terms: "Check the minimum stay and cleaning fee against nearby listings." };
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
  // Dashboard (working-site spec): the co-host's profile and the requests offered to them; the owner's requests. Nothing else.
  const workText = (c) => c.work_mode === "remote" ? `Remote${(c.remote_services || []).length ? ": " + c.remote_services.join(", ").toLowerCase() : ""}` : c.work_mode === "elsewhere" ? `On site in ${[c.region, c.country].filter(Boolean).join(", ")}` : `On site in the Poconos: ${(c.towns || []).map((t) => HM.townName(t)).join(", ") || "no towns picked yet"}`;
  function viewMe() {
    setMeta("Dashboard · Pairhost", "Your Pairhost dashboard.", "/me");
    if (!S.user) return el("div", { class: "wrap board" }, el("div", { class: "modal", style: "margin:40px auto;box-shadow:none;border:1px solid var(--line)" }, signinView("/me")));
    const c = S.myCohost;
    const main = el("div", { class: "wrap board" }, el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, `Hi${S.profile?.full_name ? ", " + S.profile.full_name.split(" ")[0] : ""}`), el("p", {}, S.user.email)),
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, c ? el("a", { class: "btn", href: "/leads" }, "Requests") : el("a", { class: "btn primary", href: "/request" }, "Find a co-host"))));
    if (c) {
      const st = c.status === "live" ? ["Live", "launching"] : c.status === "pending" ? ["Waiting for review", "live"] : c.status === "suspended" ? ["Suspended", "underperforming"] : [c.status, "underperforming"];
      main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "My co-host profile")),
        el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, c.business_name), el("span", { class: "st " + st[1] }, st[0])),
          el("p", {}, workText(c)),
          (c.services || []).length && c.work_mode !== "remote" ? el("p", { class: "fine", style: "text-align:left;margin:0" }, "On site: " + c.services.join(", ")) : null,
          el("p", { class: "fine", style: "text-align:left;margin:8px 0 0" }, c.status === "live" ? "Requests that fit where you work and what you do are offered to you below." : c.status === "pending" ? "A person reviews your profile before it goes live. Requests are offered to you once it is approved. The result shows here." : "This profile is not receiving requests. Write to support@pairhost.co with any question."),
          c.founding_until ? el("p", { class: "fine", style: "text-align:left;margin:4px 0 0" }, `Founding co-host: free until ${shortDate(c.founding_until)}.`) : null,
          el("div", { class: "ft" }, el("a", { class: "btn", href: "/cohosts", onclick: () => { WZ.cohost = { step: 1 }; saveWz("cohost"); } }, "Edit profile"), el("span", {})))));
      if (c.status === "live" && sb) main.append(ownerLeadsSection(), cohostStatsSection());
    }
    if (sb) main.append(ownerRequestsSection());
    if (sb) { const g = ownerGradesSection(); g.hidden = true; main.append(g); new MutationObserver(() => { g.hidden = !g.querySelector(".gr-card"); }).observe(g, { childList: true, subtree: true }); }
    if (!c) main.append(el("div", { class: "dash-sec" }, el("div", { class: "tile" }, el("p", {}, "Are you a co-host? Join to be offered requests that fit you."), el("a", { class: "btn", href: "/cohosts" }, "Join as a co-host"))));
    if (S.profile?.is_admin) main.append(el("div", { class: "dash-sec" }, el("a", { class: "btn", href: "/admin" }, "Admin panel")));
    main.append(el("div", { class: "dash-sec" }, el("a", { class: "btn", href: "/preferences" }, "Email and text preferences")));
    if (sb) main.append(el("div", { class: "dash-sec danger" }, el("div", { class: "results-hd" }, el("h2", {}, "Delete account")), el("div", { class: "tile" }, el("p", {}, "Delete your account: your profile, conversations, photos, documents and your sign-in."), el("button", { class: "btn danger", onclick: deleteAccountDialog }, "Delete my account"))));
    return main;
  }
  // Case study (migration 0034): one short before and after in the co-host's own words, filled from the dashboard, hidden on the profile when empty. Numbers are optional and always labelled as reported by the co-host.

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
      list.append(el("div", { class: "empty", style: "padding:24px" }, "No conversations yet."));
      pane.append(el("div", { class: "empty", style: "padding:32px;text-align:center" }, el("p", { style: "margin:0 0 14px" }, isCo ? "When you accept a request, you contact the owner directly." : "When a co-host accepts your request, you see who they are on your request page."), el("a", { class: "btn primary", href: isCo ? "/leads" : "/request" }, isCo ? "Your requests" : "Find a co-host")));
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
    pane.append(...[el("div", { class: "pane-hd" }, el("b", {}, lab.business_name || lab.name || "Conversation"), lab.listing_title ? el("span", { class: "pane-sub" }, lab.listing_title) : null, el("span", { style: "margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap" }, revealBox, contactBox, hiredBtn, safety)),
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
      el("p", { class: "fine", style: "text-align:left" }, "Messages about your account, your requests and your conversations on Pairhost are not marketing and keep arriving. We never sell or share your details. ", el("a", { href: "/privacy", style: "text-decoration:underline" }, "Privacy policy")));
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
      (pending || []).length ? el("div", { class: "posts" }, pending.map((c) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, c.business_name), el("span", { class: "m" }, ago(c.created_at))), el("div", { class: "m" }, `${c.display_name} · ${T.businessType[c.business_type]} · ${expLine(c)} · ${(c.towns || []).map(HM.townName).join(", ")}`), el("p", {}, headlineOf(c)), !c.bio ? el("div", { class: "note", style: "font-size:13px" }, el("b", {}, "Short profile. "), "This co-host used the three-form start, so bio, how I work, years and ratings are blank by design. Open the one listing link below, check it, then approve. They add the rest from their dashboard.") : null,
        (c.portfolio || []).length ? el("div", { class: "m" }, "Portfolio: ", c.portfolio.map((p, i) => [i ? ", " : "", p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener", style: "text-decoration:underline" }, p.title) : p.title, p.rating ? ` (${(+p.rating).toFixed(2)} · ${p.review_count || "?"} reviews, reported)` : "", p.checked ? (p.checked.rating != null ? el("span", { style: `font-weight:600;color:${p.rating && Math.abs(+p.rating - +p.checked.rating) > 0.1 ? "#b45309" : "#0b5f59"}` }, ` → page shows ${(+p.checked.rating).toFixed(2)} · ${p.checked.review_count ?? "?"} reviews, checked ${ago(p.checked.at)}`) : el("span", { style: "color:#6a6a6a" }, ` → not readable (${p.checked.note || "no rating"}), keep "reported"`)) : null]), el("button", { class: "btn", style: "margin-left:8px;padding:2px 8px;font-size:12px", onclick: async (e) => { e.target.disabled = true; e.target.textContent = "Checking…"; const { data, error } = await sb.functions.invoke("check-portfolio", { body: { profile_id: c.id } }); if (error) { toast(error.message, "err"); e.target.disabled = false; e.target.textContent = "Check listings"; return; } const got = (data?.results || []).filter((r) => r.rating != null).length; toast(got ? `Read ${got} of ${(data.results || []).length} listing pages` : "The listing pages could not be read; keep the reported numbers"); await loadData(); rerender(); } }, "Check listings")) : el("div", { class: "m", style: "color:#b45309" }, "No portfolio links"),
        el("div", { class: "m" }, `Capacity: ${c.capacity_open ?? "?"} more${c.capacity_when ? " from " + c.capacity_when : ""} · ${c.insured ? "insured" : "not insured"} · ${c.registered_business ? "registered business" : "not registered"} · onboarding ${c.onboarding_fee != null ? money(c.onboarding_fee) : "?"} · ${c.min_term_months ? c.min_term_months + "-mo min" : "no minimum"}`,
          c.insurance_doc_path ? el("button", { class: "btn", style: "margin-left:8px;padding:2px 8px;font-size:12px", onclick: async () => { const { data, error } = await sb.storage.from("docs").createSignedUrl(c.insurance_doc_path, 600); if (error) return toast(error.message, "err"); window.open(data.signedUrl, "_blank"); } }, "Insurance doc") : null,
          c.intro_video_url ? [" · ", el("a", { href: c.intro_video_url, target: "_blank", rel: "noopener", style: "text-decoration:underline" }, "intro video")] : null),
        (() => { const box = el("div", { class: "m" }, "References: loading…"); sb.from("cohost_references").select("*").eq("cohost_profile_id", c.id).then(({ data }) => { box.innerHTML = ""; box.append("References: ", ...((data || []).length ? (data || []).map((r, i) => `${i ? " · " : ""}${r.name} <${r.email}>${r.property ? ", " + r.property : ""}`) : [el("span", { style: "color:#b45309" }, "none given")])); }); return box; })(),
        (() => { const k = c._chk = { listing: false, references_called: 0, insurance: false, video: false };
          const cb = (key, label) => el("label", { style: "display:flex;gap:6px;align-items:center;font-size:13px" }, el("input", { type: "checkbox", onchange: (e) => { k[key] = e.target.checked; } }), label);
          const refs = el("select", { onchange: (e) => { k.references_called = +e.target.value; } }, [0, 1, 2].map((n) => el("option", { value: n }, n)));
          return el("div", { class: "note", style: "margin:8px 0;display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:13px" }, el("b", {}, "What you checked (shown to owners):"), cb("listing", "Live listing reviewed"), el("label", { style: "display:flex;gap:6px;align-items:center" }, "References called", refs), cb("insurance", "Insurance document seen"), cb("video", "Intro video watched")); })(),
        el("div", { class: "ft" }, el("button", { class: "btn", onclick: () => act(() => sb.rpc("admin_set_cohost_status", { p_id: c.id, p_status: "suspended" }), "Rejected") }, "Reject"), el("div", { style: "display:flex;gap:6px" }, el("button", { class: "btn", onclick: () => act(() => sb.rpc("admin_set_cohost_status", { p_id: c.id, p_status: "live", p_verified: false, p_checks: c._chk }), "Live. Requests that fit are offered to this co-host.") }, "Approve"), el("button", { class: "btn primary", onclick: () => { if (!c._chk.listing) return toast("Verify means you checked a live listing. Tick \"Live listing reviewed\" first.", "err"); act(() => sb.rpc("admin_set_cohost_status", { p_id: c.id, p_status: "live", p_verified: true, p_checks: c._chk }), "Live, checked. Requests that fit are offered to this co-host."); } }, "Approve + verify")))))) : el("div", { class: "tile" }, el("p", {}, "Nothing waiting."))));
    { const { data: ar } = await sb.from("profiles").select("id").eq("is_admin", true); ADMIN_IDS = new Set((ar || []).map((x) => x.id)); }
    const { data: pendRev } = await sb.rpc("admin_pending_reviews");
    main.append(el("div", { class: "dash-sec", id: "admin-reviews" }, el("div", { class: "results-hd" }, el("h2", {}, `Reviews awaiting approval (${(pendRev || []).length})`)),
      (pendRev || []).length ? el("div", { class: "posts" }, pendRev.map((r) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, r.business_name), el("span", { class: "chip" }, "★".repeat(r.rating))),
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
      (cclaims || []).length ? el("div", { class: "posts" }, cclaims.slice(0, 30).map((k) => el("div", { class: "post", style: k.status === "pending" ? "" : "opacity:.65" }, el("div", { class: "top" }, el("h3", {}, k.business_name), el("span", { class: "m" }, `${k.status} · ${ago(k.created_at)}`)),
        el("div", { class: "m" }, `Claimed by ${k.claimant_name} (${k.claimant_email}) · `, k.email_matches_domain ? el("b", { style: "color:#0b5f59" }, "email matches the business domain") : el("span", { style: "color:#b45309" }, `email does not match ${k.website ? k.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "") : "a known domain"}: confirm through the public page`)),
        k.evidence ? el("p", {}, k.evidence) : el("p", { class: "m" }, "No note given."),
        k.status === "pending" ? el("div", { class: "ft" }, el("button", { class: "btn", onclick: () => act(() => sb.rpc("admin_verify_cohost_claim", { p_claim_id: k.id, p_ok: false }), "Claim rejected") }, "Reject"), el("button", { class: "btn primary", onclick: () => { if (confirm(`Hand ${k.business_name} to ${k.claimant_name}? The profile becomes theirs and goes back to pending for the normal approval.`)) act(() => sb.rpc("admin_verify_cohost_claim", { p_claim_id: k.id, p_ok: true }), "Claim approved; profile is theirs and pending review"); } }, "Approve claim")) : null))) : el("div", { class: "tile" }, el("p", {}, "No claims yet. Businesses claim from the \"This is my business\" button on their seeded profile."))));
    const openReqs = (sreqs || []).filter((r) => r.status === "open");
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, `Intro, removal and correction requests (${openReqs.length} open)`), el("a", { class: "count", href: "/help", style: "text-decoration:underline" }, "Policy: one business day")),
      (sreqs || []).length ? el("div", { class: "posts" }, sreqs.slice(0, 40).map((r) => el("div", { class: "post", style: (r.status === "open" ? "" : "opacity:.65;") + (r.kind === "removal" && r.status === "open" ? "border-color:#fed7aa" : "") }, el("div", { class: "top" }, el("h3", {}, el("span", { class: "chip", style: "margin-right:8px" }, r.kind), r.business_name), el("span", { class: "m" }, `${r.status} · ${ago(r.created_at)}`)),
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
  function newLeadCount() { return 0; } // the old property feed is gone; offered requests show on /leads and the dashboard
  function markLeadsSeen() { try { localStorage.setItem(leadsSeenKey(), String(Date.now())); } catch (_) {} renderHeader(); }
  function renderHeader() {
    const slot = $("#auth-slot"); if (!slot) return; slot.innerHTML = "";
    if (S.user) slot.append(...[newLeadCount() ? el("a", { class: "btn", href: "/leads" }, "Leads", el("span", { class: "bdg" }, newLeadCount())) : null, el("a", { class: "btn", href: "/inbox" }, "Inbox", S.unread ? el("span", { class: "bdg" }, S.unread) : null), el("a", { class: "btn primary", href: "/me" }, S.profile?.full_name ? S.profile.full_name.split(" ")[0] : "Dashboard")].filter(Boolean));
    else slot.append(el("button", { class: "btn ghost", onclick: () => openModal(signinView(curPath())) }, "Sign in"), el("button", { class: "btn primary", onclick: () => openModal(roleChooser()) }, "Get started"));
  }
  // Role first: every new person picks a side before they see a form. Returning users sign in; the account remembers the side.
  function doors() {
    return el("div", { class: "doors" },
      el("a", { class: "door", href: "/request", onclick: closeModal }, el("b", {}, "I own a rental"), el("span", {}, "Ask for a co-host. One short form, no account, free.")),
      el("a", { class: "door", href: "/cohosts", onclick: closeModal }, el("b", {}, "I'm a co-host"), el("span", {}, "Join free. Requests that fit you are offered to you once a person approves your profile.")));
  }
  function roleChooser() {
    return el("div", {}, el("h2", {}, "Which are you?"), el("p", { class: "lead" }, "Pick your side."), doors(),
      el("p", { class: "fine", style: "margin-top:14px" }, "Already have an account? ", el("a", { href: "#", style: "text-decoration:underline", onclick: (e) => { e.preventDefault(); openModal(signinView(curPath())); } }, "Sign in")));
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
  function viewUnsubscribed() { const st = new URLSearchParams(location.search).get("s"); setMeta("Unsubscribed · Pairhost", "Email preferences", "/unsubscribed"); return (el("div", { class: "wrap board", style: "max-width:560px" }, el("h1", {}, st === "ok" ? "You are unsubscribed" : "That link did not work"), el("p", { class: "lead" }, st === "ok" ? "You will not get Pairhost tips or market updates by email any more. Messages about your account and your requests still arrive, because you need them to use Pairhost." : "The unsubscribe link was incomplete or could not be saved. Sign in to manage your emails, or write to support@pairhost.co."), el("a", { class: "btn primary", href: "/preferences" }, "Manage preferences"))); }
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
    // Working-site spec (Dec 10 2026): only these routes exist. Everything else (directory, profiles, towns, markets, properties,
    // calculator, switching, buyers, claims, compare, /ask, /owner-leads) goes home; the old owner form goes to /request.
    { const [r0, a0] = curPath().replace(/^\//, "").split("/");
      const KEEP = ["", "request", "cohosts", "me", "leads", "inbox", "admin", "check", "pricing", "privacy", "terms", "help", "signin", "preferences", "unsubscribed", "guides", "handover"];
      const to = r0 === "join" && a0 === "owner" ? "/request" : r0 === "join" && a0 === "cohost" ? "/cohosts" : !KEEP.includes(r0) ? "/" : null;
      if (to) { try { history.replaceState(history.state, "", to); } catch (_) {} } }
    const [route, arg] = curPath().replace(/^\//, "").split("/");
    const app = $("#app");
    if ((route === "guides" || route === "ask") && app.querySelector("h1")) return; // pre-rendered guide: keep the static page
    if (route !== "inbox") unsubInbox();
    if (route === "signin" && S.user) { closeModal(); history.replaceState(history.state, "", "/me"); return render(); } // already signed in: do not reopen the sign-in dialog
    // Async views (inbox, leads, admin) may resolve after a newer render started; only the latest one paints.
    // On a keep-refresh the old content stays on screen until the new content is ready, so nothing blanks or flickers.
    if (!keep) { app.innerHTML = ""; if (["inbox", "leads", "admin", "preferences"].includes(route)) Element.prototype.append.call(app, loadingView()); }
    app.append = (...k) => { if (my === renderSeq) { app.innerHTML = ""; Element.prototype.append.call(app, ...k); stripPurchaseUI(app); } };
    setMeta("Pairhost · Find a co-host for your short-term rental", "Ask for a co-host for your short-term rental, free. Co-hosts who fit are offered your request without your name or contact details. When one accepts, you are introduced.");
    document.querySelectorAll(".nav a").forEach((a) => a.classList.toggle("active", a.getAttribute("href").replace(/^#/, "") === "/" + (route || "")));
    if (!keep) track("page_view");
    if (!keep && !route) funnel("home_view");
    if (route !== "review") window.__revOpened = null;
    if (route === "admin") app.append(await viewAdmin());
    else if (route === "privacy" || route === "terms") app.append(viewLegal(route));
    else if (route === "preferences") app.append(await viewPreferences());
    else if (route === "unsubscribed") app.append(viewUnsubscribed());
    else if (route === "leads") app.append(await viewLeads());
    else if (route === "me") app.append(viewMe());
    else if (route === "inbox") app.append(await viewInbox(arg, my));
    else if (route === "pricing") app.append(viewPricing());
    else if (route === "check") app.append(viewCheck());
    else if (route === "request") app.append(await viewRequest(arg));
    else if (route === "help") app.append(viewHelp());
    else if (route === "handover") app.append(await viewHandover(arg));
    else if (route === "cohosts") app.append(viewJoinCohost(true));
    else if (route === "signin") { app.append(viewHome()); openModal(signinView("/me")); }
    else app.append(viewHome());
    if (restoreY != null) { window.scrollTo(0, restoreY); if (!S.loaded) pendingY = restoreY; }
    else if (!scroll && !keep) window.scrollTo(0, 0);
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
