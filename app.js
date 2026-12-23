/* Pairhost: Supabase-backed single page app (working-site spec, docs/product/working-site-spec.md).
   Routes: /  /request  /request/status?t=<token> (and old /request/<token>)  /cohosts  /me  /leads  /admin
           /check  /pricing  /help  /privacy  /terms  /signin  /preferences. Removed routes go home; /inbox and /handover go to /me; unknown ones show a not-found page. */
(function () {
  const T = HM.TAXONOMY;
  const cfg = window.SH_CONFIG || {};
  const EMAIL_ENABLED = false;
  let SKEW = 0;
  const nowMs = () => Date.now() + SKEW;
  const SERVER_SAYS = ["not signed in", "co-host not found", "listing is not On", "only live co-hosts can message owners", "target required", "create a co-host profile first", "your profile is still under review", "this listing is not On", "free plan limit: 3 pitches per 30 days. Upgrade to Pro for unlimited.", "admin only", "not your thread", "this listing is not available to you", "not your conversation", "no property on this conversation", "thread not found", "This account is suspended.", "This conversation is closed.", "You are sending messages too quickly. Try again in an hour.", "empty message", "This conversation is not available.", "you cannot suspend yourself", "sale or listing not found", "sign in first", "plan changes come from billing", "featured placement comes from billing", "This profile cannot be claimed.", "Your account already has a co-host profile. Write to support to merge the two.", "claim not found", "claimant already owns a profile", "This business can be messaged directly.", "That is enough requests for today.", "bad kind", "A contact email is required so we can confirm.", "This profile is not a Pairhost-created listing.", "We already have this request. It is handled within one business day.", "request not found", "This business has not joined Pairhost yet. Use Request intro and we will reach out.", "This business has not joined Pairhost yet.", "bad token", "listing not found", "the sale date must be today or earlier", "a price under $10,000 is a gift or family transfer, not a sale", "this listing has no Poconos county on file", "Rating must be 1 to 5.", "Please write a sentence or two.", "Keep the review under 2000 characters.", "Property town is required.", "You cannot review your own profile.", "You have already reviewed this co-host.", "This link was already used or has expired.", "lead not found", "This lead is no longer open.", "You can send one question per lead.", "Write a question of up to 400 characters.", "This lead has passed on.", "Your profile must be live to accept leads.", "Contact details are shared after you accept the lead.", "Only an accepted lead can be reported as bad.", "Pick a reason.", "You already asked for a credit on this lead.", "admins only", "That lead is no longer open to questions.", "No open credit request.", "Write an answer of up to 600 characters.", "That question is already answered or no longer open.", "Link not found.", "Question not found.", "Sign in first.", "That does not look like an Airbnb or Vrbo listing link.", "That link is not valid.", "Only a co-host who accepted your request can be reviewed.", "You have already answered this one.", "Reviews open 14 days after a co-host accepts.", "Say whether you hired them.", "Choose 1 to 5 stars.", "Write a sentence of 10 to 600 characters.", "Messages open after a co-host accepts your request on Pairhost.", "Pitching owners is no longer part of Pairhost. Co-hosts are offered owner requests instead.", "Intro requests are no longer part of Pairhost. Ask for a co-host at pairhost.co/request.", "Choose one of the listed questions.", "Choose one of the answers shown.", "Write a short answer of up to 200 characters.", "Too many requests from this connection in a short time. Please try again in an hour, or write to support@pairhost.co.", "You have accepted % requests in the last 24 hours, the most allowed for now. This one stays offered to you until it closes; you can accept it once one of the last 24 hours frees up, or write to support@pairhost.co to raise the limit.", "Choose a limit from 0 to 1000.", "Co-host not found.", "Another co-host accepted this request first.", "You have accepted % in the last 24 hours, the most allowed for now. This request stays offered to you until it closes: you can accept it once an earlier accept is more than 24 hours old, or write to support@pairhost.co to raise the limit.", "Confirm your email address before choosing email or text.", "This request is not available to your account.", "Years of experience must be a whole number from 0 to 60.", "Homes you run now must be a whole number from 0 to 500.", "Choose a currency from the list.", "The lowest amount must be at most the highest.", "Choose a currency for a flat amount.", "Three co-hosts have already put themselves forward.", "This request has passed on.", "This request has closed.", "Your profile must be live to put yourself forward.", "Add your years of experience, how many homes you run now and your usual fee before you put yourself forward.", "Choose up to three lines.", "Choose lines from the list.", "Keep your note to 300 characters.", "Take the contact details out of your note. Pairhost shares them after the owner chooses you.", "Take your name and business name out of your note. The owner sees them after choosing you.", "You have 10 requests waiting for an owner to choose. Withdraw from one first, or wait for an owner to decide, before you put yourself forward on another.", "You have been introduced to % in the last 24 hours, the most allowed for now. Try again later, or write to support@pairhost.co to raise the limit.", "You have been introduced to % owner in the last 24 hours, the most allowed for now. Try again later, or write to support@pairhost.co to raise the limit.", "You have been introduced to % owners in the last 24 hours, the most allowed for now. Try again later, or write to support@pairhost.co to raise the limit.", "The owner has already chosen you.", "You are not forward on this request.", "This co-host is not available to choose.", "This co-host is not available right now.", "This co-host has reached their limit of introductions in the last 24 hours. Choose another co-host, or look again later.", "The owner has not chosen you for this request yet.", "That co-host is no longer available to choose.", "The time to choose has ended for this request.", "Contact details are shared after the owner chooses you.", "GET only", "GET or POST only", "POST only", "Please enter a mobile number with its country code, like +1 570 555 0100.", "Please enter an email address. It is only your login; nothing is sent to it.", "Please enter the email on your account.", "Please enter your name.", "Something went wrong reading that listing.", "Something went wrong. Please try again.", "That page loaded but showed us no listing details.", "Too many checks from this connection. Try again in a few minutes.", "Too many fresh checks from this connection. Try again in a few minutes.", "Too many requests. Please try again in an hour.", "Use a password of at least 8 characters.", "ai search not configured", "already on Pro. Use Manage billing to change plan.", "billing not configured", "claim_id required", "could not set the password", "create your co-host profile first", "id required", "kind must be pro_monthly, pro_yearly or featured", "listing_id required", "no billing account yet", "not your claim", "not your listing", "post only", "profile not found", "profile_id required", "q must be a town or county name like 'Lake Harmony' or 'Monroe County'", "query required (max 600 chars)", "request not found or already handled", "text required (max 5000 chars)", "turn the listing On first", "type DELETE to confirm", "Invalid login credentials", "Email not confirmed", "User already registered", "A user with this email address has already been registered", "New password should be different from the old password.", "Password should be at least 6 characters.", "Password should be at least 8 characters.", "Unable to validate email address: invalid format", "Token has expired or is invalid", "For security purposes, you can only request this after % seconds.", "A percentage must be from 1 to 100, with at most two decimals.", "A flat amount must be a whole number from 1 to 99999.", "The highest fee can be at most five times the lowest.", "Pairhost has changed: open pairhost.co/leads to put yourself forward."];
  const SERVER_SHAPES = SERVER_SAYS.filter((t) => t.includes("%")).map((t) => new RegExp("^" + t.split("%").map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\d+") + "$"));
  const serverSays = (t) => SERVER_SAYS.includes(t) || SERVER_SHAPES.some((r) => r.test(t));
  const scrubbed = (status, t) => status === 401 || /jwt|token is expired|refresh token|auth session missing|not authenticated|PGRST30[0-9]/i.test(t) ? "JWT expired" : status === 429 || /throttl|rate limit|^too many requests\.?$/i.test(t) ? "Too many requests" : status === 413 ? "payload too large" : status === 504 || status === 408 ? "timed out" : "internal server error";
  const scrub = async (res, url) => {
    const fn = /\/functions\/v1\//.test(url);
    if (res.ok && !(fn && /json/.test(res.headers.get("content-type") || ""))) return res;
    let raw = "", j = null; try { raw = await res.clone().text(); j = JSON.parse(raw); } catch (_) {}
    const t = j && typeof j === "object" ? String(j.message || j.msg || j.error_description || (typeof j.error === "string" ? j.error : "") || "") : raw;
    if (res.ok ? !(j && typeof j.error === "string") || serverSays(j.error) : serverSays(t)) return res;
    const say = scrubbed(res.status, t);
    try { if (say === "internal server error") reportRaw(t || "status " + res.status); } catch (_) {}
    const body = res.ok ? { ...j, error: say } : { message: say, msg: say, error: say, error_description: say, code: j && j.code, error_code: j && j.error_code };
    return new Response(JSON.stringify(body), { status: res.status, headers: { "content-type": "application/json" } });
  };
  const timedFetch = (input, init) => {
    const url = String((input && input.url) || input), ms = /\/functions\/v1\/|\/storage\/v1\//.test(url) ? 90000 : 15000;
    const ctl = new AbortController(); let late = false; const timer = setTimeout(() => { late = true; ctl.abort(); }, ms);
    const sig = init && init.signal; if (sig) { if (sig.aborted) ctl.abort(); else sig.addEventListener("abort", () => ctl.abort()); }
    return fetch(input, { ...(init || {}), signal: ctl.signal }).then((res) => { try { const d = Date.parse(res.headers.get("date") || ""); if (d && /\/(rest|auth)\/v1\//.test(url)) SKEW = d + 500 - Date.now(); } catch (_) {} return scrub(res, url); },
      (e) => { throw late ? Object.assign(new Error("Pairhost took too long to answer"), { name: "TimeoutError" }) : e; }).finally(() => clearTimeout(timer));
  };
  const sb = window.supabase && cfg.supabaseUrl ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { global: { fetch: timedFetch } }) : null;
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
  const COHOST_RE = /co-host\w*/gi, NB_SKIP = /^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE|NOSCRIPT|CODE)$/;
  const nbSweep = (root) => { if (!root || root.nodeType === 8) return; const w = document.createTreeWalker(root.nodeType === 3 ? root.parentNode || root : root, 4); const hits = [];
    for (let n = root.nodeType === 3 ? root : w.nextNode(); n; n = root.nodeType === 3 ? null : w.nextNode()) { const pe = n.parentElement; if (pe && !NB_SKIP.test(pe.tagName) && !pe.classList.contains("nb") && /co-host/i.test(n.nodeValue)) hits.push(n); }
    hits.forEach((n) => { const t = n.nodeValue, f = document.createDocumentFragment(); let last = 0;
      const cd = getComputedStyle(n.parentElement).display, host = /flex|grid/.test(cd) ? f.appendChild(document.createElement("span")) : f; t.replace(COHOST_RE, (m, i) => { if (i > last) host.append(t.slice(last, i)); const sp = document.createElement("span"); sp.className = "nb"; sp.textContent = m; host.append(sp); last = i + m.length; return m; });
      if (last < t.length) host.append(t.slice(last)); n.replaceWith(f); }); };
  if (typeof MutationObserver !== "undefined") { let q = [], raf = 0; new MutationObserver((ms) => { ms.forEach((m) => m.addedNodes.forEach((x) => { if (x.nodeType === 1 || x.nodeType === 3) q.push(x); })); if (!raf) raf = requestAnimationFrame(() => { raf = 0; const batch = q; q = []; batch.forEach((x) => { if (x.isConnected) nbSweep(x); }); }); }).observe(document.documentElement, { childList: true, subtree: true });
    nbSweep(document.body); }
  const money = (n) => n == null ? "not given" : Math.round(n).toLocaleString("en-US");  // no currency symbol: co-hosts work in many countries (walk Dec 14, defect 13)
  const pl = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const rg = (a, b, sep) => String(a) === String(b) ? a : `${a}${sep}${b}`; // one value when a range is flat ("25%", not "25–25%")
  const agoLong = (iso) => { const m = Math.max(0, Math.round((nowMs() - new Date(iso)) / 6e4)); if (m < 1) return "just now"; if (m < 60) return pl(m, "minute", "minutes") + " ago"; const h = Math.round(m / 60); if (h < 24) return pl(h, "hour", "hours") + " ago"; return pl(Math.round(h / 24), "day", "days") + " ago"; };
  const ago = (iso) => { if (!iso) return ""; const h = (nowMs() - new Date(iso)) / 36e5; return h < 1 ? "just now" : h < 24 ? Math.round(h) + "h ago" : Math.round(h / 24) + "d ago"; };
  const PLATFORM = { airbnb: "Airbnb", vrbo: "Vrbo", booking: "Booking.com", direct: "Direct booking", other: "Other" };
  const platformOf = (url) => !url ? null : /vrbo|homeaway/i.test(url) ? "vrbo" : /booking\.com/i.test(url) ? "booking" : /airbnb/i.test(url) ? "airbnb" : "direct";
  const toast = (msg, kind = "ok") => { if (kind === "err") msg = cleanMsg(String(msg)); document.querySelectorAll(".toast:not(#offline-note)").forEach((x) => x.remove()); const t = el("div", { class: "toast " + kind }, msg); document.body.append(t); setTimeout(() => t.remove(), 3800); };
  const S = { user: null, profile: null, myCohost: null, cohosts: [], listings: [], loaded: false, offline: !sb, unread: 0, meState: sb ? "unknown" : "ready" }; // meState: unknown, loading (signed in, profile not read yet), ready, error (the profile call failed)
  const curPath = () => location.hash.startsWith("#/") ? location.hash.slice(1) : (location.pathname || "/");
  function go(p) { ctaClick(p); p = String(p).replace(/^#/, ""); if (p !== location.pathname + location.search) { history.replaceState({ ...(history.state || {}), y: window.scrollY }, ""); history.pushState({}, "", p); } closeModal(); render(); }
  const rerender = () => render(false, true);
  const FUN = { path: null, seen: new Set() };
  let ADMIN_IDS = new Set(); // ids of admin accounts, loaded on /admin so lists show "admin" instead of the owner role
  function funnel(name, props) { if (FUN.path !== curPath()) { FUN.path = curPath(); FUN.seen.clear(); } if (FUN.seen.has(name)) return; FUN.seen.add(name); track(name, props); }
  const VISITOR = (() => { try { const q = new URLSearchParams(location.search).get("team"), LS = localStorage, local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    if (local || q === "1") LS.setItem("sh_team", "1"); else if (q === "0" && LS.getItem("sh_team") === "1") ["sh_team", "sh_team_told", "sh_vid"].forEach((k) => LS.removeItem(k));
    const team = LS.getItem("sh_team") === "1"; let v = LS.getItem("sh_vid"); const known = /^[0-9a-f]{24}$/.test(v || "");
    if (!known) { v = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join(""); LS.setItem("sh_vid", v); if (team) LS.setItem("sh_team_told", "1"); }
    return { id: v, team, mark: team && known && !local && LS.getItem("sh_team_told") !== "1" }; } catch (_) { return { id: null, team: /[?&]team=1(&|$)/.test(location.search) }; } })();
  function cleanText(raw, max) { return String(raw == null ? "" : raw).slice(0, 4000).replace(/[\u201c-\u201f\u00ab\u00bb]/g, '"').replace(/[\u2018-\u201b\x60]/g, "'")
    .replace(/\b(relation|constraint|column|table|function|schema|reading|setting) (["'])([A-Za-z_$][\w$]*)\2/g, "$1 $3")
    .replace(/"[\s\S]*"/g, "[text]").replace(/"[\s\S]*$/, "[text]").replace(/(^|[\s(=:,[])'[\s\S]*?(?:'(?=[\s).,:;\]]|$)|$)/g, "$1[text]").replace(/=\s*\([\s\S]*\)/g, "=[text]")
    .replace(/\b[a-z][a-z0-9+.-]*:\/\/\S+/gi, "[link]").replace(/\?\S+/g, "").replace(/[^\s@]+@[^\s@]+/g, "[email]")
    .replace(/[0-9a-f]{8}-[0-9a-f-]{20,}|[0-9a-f]{16,}/gi, "[code]").replace(/\+?\d(?:[\s().-]*\d){5,}/g, "[number]").slice(0, max); }
  (function () { let n = 0; const seen = new Set(); const log = (msg, where) => { try { msg = cleanText(msg, 200); where = cleanText(where, 120); const k = msg + where; if (n >= 5 || seen.has(k) || /^Script error\.?$/.test(msg)) return; seen.add(k); n++; track("client_error", { msg, where, v: (window.SH_CONFIG && SH_CONFIG.release) || "" }); } catch (_) {} };
    window.addEventListener("error", (e) => log(e.message, (e.filename || "").split("/").pop() + ":" + (e.lineno || 0)));
    window.addEventListener("unhandledrejection", (e) => { const r = e.reason; log(r && r.message ? r.message : r, "promise"); }); })();
  function trackSrc() { try { const t = readTouch().utm_source || new URLSearchParams(location.search).get("utm_source") || ""; return /^[a-z0-9_-]{1,40}$/i.test(t) ? t.toLowerCase() : ""; } catch (_) { return ""; } }
  const AUTOMATED = (() => { try { return navigator.webdriver === true || /Headless|Lighthouse/i.test(navigator.userAgent || ""); } catch (_) { return false; } })();
  const MUTED = AUTOMATED || VISITOR.team;
  const plainPath = (p) => String(p || "/").split(/[?#]/)[0].replace(/\/(?:[0-9a-f]{24,}|[0-9a-f-]{36}|v?\d{4,})(?=\/|$)/gi, "/:id").replace(/^\/(cohost|claim)\/.+/, "/$1/:id").slice(0, 120) || "/";  // an old /cohost/<name> address holds a business name
  function referrerClass(ref) {
    let h = ""; try { const u = new URL(ref); if (!/^(https?|android-app):$/.test(u.protocol)) return "direct"; h = u.hostname.toLowerCase().replace(/^(www|m|l|lm)\./, ""); } catch (_) { return "direct"; }
    if (/^(chatgpt\.com|chat\.openai\.com|claude\.ai|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|grok\.com|chat\.deepseek\.com|chat\.mistral\.ai|meta\.ai|you\.com)$/.test(h)) return "ai";
    if (/^(google\.[a-z.]{2,6}|com\.google\.android\.googlequicksearchbox|(.+\.)?search\.yahoo\.[a-z.]{2,6}|yahoo\.[a-z.]{2,6}|([a-z]{2}\.)?bing\.com|duckduckgo\.com|ecosia\.org|baidu\.com|yandex\.[a-z.]{2,6}|search\.brave\.com|qwant\.com|startpage\.com|kagi\.com|search\.naver\.com|seznam\.cz)$/.test(h)) return "search";
    if (/^(.+\.)?(facebook\.com|fb\.com|fb\.me|instagram\.com|threads\.(net|com)|t\.co|twitter\.com|x\.com|tiktok\.com|linkedin\.com|lnkd\.in|pinterest\.[a-z.]{2,6}|reddit\.com|youtube\.com|youtu\.be|nextdoor\.com|whatsapp\.com|snapchat\.com|quora\.com|discord\.com|t\.me|bsky\.app)$/.test(h)) return "social";
    return "site";
  }
  const VISIT = (() => { if (MUTED) return {}; let v = null;
    let moved = null; try { v = JSON.parse(sessionStorage.getItem("sh_visit") || "null"); moved = JSON.parse(sessionStorage.getItem("sh_moved") || "null"); sessionStorage.removeItem("sh_moved"); } catch (_) {}  // sh_moved: an old address that redirects here notes [referrer, path] first (tools/prerender.py)
    if (v && /^[0-9a-f]{16}$/.test(v.sid || "")) return v;
    try { let ref = String((moved && moved[0]) || document.referrer || ""); const own = (u) => { try { return new URL(u).hostname.replace(/^www\./, "") === location.hostname.replace(/^www\./, ""); } catch (_) { return false; } };
      if (own(ref)) ref = readTouch().referrer || "";  // one of our own links opened in a new tab: use what first brought this browser here
      v = { sid: [...crypto.getRandomValues(new Uint8Array(8))].map((x) => x.toString(16).padStart(2, "0")).join(""), from: referrerClass(ref), land: plainPath((moved && moved[1]) || curPath()) };
      sessionStorage.setItem("sh_visit", JSON.stringify(v)); } catch (_) {}
    return v || {}; })();
  let fixedProps = null;
  function visitProps() {
    if (!fixedProps) { fixedProps = {};
      try { const w = window.innerWidth, N = window.SH_NATIVE, area = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").split("/")[0];
        fixedProps = { ...VISIT, dev: w < 600 ? "phone" : w < 1100 ? "tablet" : "desktop", ...(N && N.platform === "ios" ? { app: 1, app_v: String(N.version || "").slice(0, 12) } : {}), ...(/^[A-Za-z]{2,12}$/.test(area) ? { area } : {}), v: String((window.SH_CONFIG && SH_CONFIG.release) || "").slice(0, 20) }; } catch (_) {} }
    const src = trackSrc(); return { ...fixedProps, ...(src ? { src } : {}), ...(VISITOR.id ? { vid: VISITOR.id } : {}) };
  }
  function sendEvent(row, jwt, done) { try { fetch(cfg.supabaseUrl + "/rest/v1/events", { method: "POST", keepalive: true, headers: { apikey: cfg.supabaseAnonKey, Authorization: "Bearer " + (jwt || cfg.supabaseAnonKey), "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) }).then((r) => { if (done && r.ok) done(); }).catch(() => {}); } catch (_) {} }
  function track(name, props, opt) { try { if (!sb || MUTED) return;
    if (VIEW.form && (name === "request_submit" || name === "join_submit")) VIEW.form.sent = true;
    const row = { user_id: null, name, props: { ...(props || {}), ...visitProps() }, path: plainPath((opt && opt.path) || curPath()) };
    if (!S.user || (opt && opt.leaving)) return sendEvent(row);
    const id = S.user.id; sb.auth.getSession().then(({ data }) => { const t = data && data.session && data.session.access_token; sendEvent(t ? { ...row, user_id: id } : row, t); }).catch(() => {}); } catch (_) {} }
  if (VISITOR.mark && !AUTOMATED && sb) sendEvent({ user_id: null, name: "team_mark", props: { team: true, vid: VISITOR.id }, path: plainPath(curPath()) }, null, () => { try { localStorage.setItem("sh_team_told", "1"); } catch (_) {} });
  const VIEW = { path: null, t0: 0, engaged: false, form: null, cta: null };
  const viewSec = () => Math.round((performance.now() - VIEW.t0) / 100) / 10;
  function pageView(route) { try {
    if (VIEW.path === curPath() || (route === "signin" && S.user) || (route === "requests" && S.user && isCohostSide() && !isOwnerSide())) return;  // the last two are sent on to another page at once
    leaveForm(); Object.assign(VIEW, { path: curPath(), t0: performance.now(), engaged: false, form: null, cta: null }); FUN.path = curPath(); FUN.seen.clear();
    track("page_view"); } catch (_) {} }
  function ctaClick(to) { try { to = plainPath(to); if (!/^\/(request|cohosts)$/.test(to) || to === plainPath(curPath())) return;
    const c = VIEW.cta; if (c && c.to === to && performance.now() - c.at < 500) return; VIEW.cta = { to, at: performance.now() }; track("cta_click", { on: plainPath(curPath()), to }); } catch (_) {} }
  function measureForm(form, check, on, e) { try {
    if (MUTED || !form.isConnected) return; let F = VIEW.form; const join = plainPath(curPath()) === "/cohosts";
    if (!F || F.el !== form) { F = VIEW.form = F ? Object.assign(F, { el: form }) : { el: form, join, done: new Set(), last: null, deep: 0, sent: false, left: "" };
      const touch = (ev) => { const n = fieldName(ev.target); if (n) F.last = n; };
      form.addEventListener("focusin", touch); form.addEventListener("input", touch);
      form.addEventListener("submit", () => { try { const r = check(readForm(form)); if (!r) return; const p = { fields: [...new Set((Array.isArray(r[0]) ? r : [r]).map((x) => String(x[1] || "other").slice(0, 40)))].slice(0, 20) }; if (F.join) funnel("join_error", p); else funnel("request_error", p); } catch (_) {} }, true);
      formDepth(); }
    if (e) { const f = fieldName(e.target); if (f) { F.last = f; const p = { field: f, sec: viewSec() }; if (F.join) funnel("join_start", p); else funnel("request_start", p); } }
    on.forEach((ok, i) => { if (!ok || F.done.has(i + 1)) return; F.done.add(i + 1); if (e) track(F.join ? "join_step" : "request_step", { step: i + 1 }); });  // complete on the first look: a saved draft, not a new step
  } catch (_) {} }
  const fieldName = (n) => { const x = n && n.closest && n.closest("input,select,textarea"); return !x || x.name === "website" ? null : String(x.name || "other").slice(0, 40); };  // website is the hidden trap field
  function formDepth() { try { const F = VIEW.form; if (!F || !F.el.isConnected) return; const r = F.el.getBoundingClientRect(); if (r.height) F.deep = Math.max(F.deep, Math.min(100, Math.max(25, Math.floor(((window.innerHeight - r.top) / r.height + 0.02) * 4) * 25))); } catch (_) {} }
  function leaveForm() { const F = VIEW.form; if (!F || F.sent) return; formDepth(); const now = [F.last, F.done.size, F.deep].join(); if (now === F.left) return; F.left = now;
    track(F.join ? "join_leave" : "request_leave", { ...(F.last ? { last: F.last } : {}), steps: F.done.size, sec: viewSec(), deep: F.deep }, { path: VIEW.path, leaving: true }); }
  if (!MUTED) try {
    const act = (e) => { if (VIEW.engaged || !VIEW.path || !e.isTrusted || (e.type === "keydown" && /^(Meta|Control|Alt|Shift|CapsLock)$/.test(e.key))) return; VIEW.engaged = true; track("engaged", { sec: viewSec() }); };
    ["pointerdown", "keydown", "wheel", "touchmove", "click"].forEach((t) => window.addEventListener(t, act, { capture: true, passive: true }));
    window.addEventListener("click", (e) => { const a = e.target && e.target.closest && e.target.closest("a[href]"); if (a && a.origin === location.origin) ctaClick(a.pathname); }, { capture: true, passive: true });
    let dt = 0; window.addEventListener("scroll", () => { if (VIEW.form && !dt) dt = setTimeout(() => { dt = 0; formDepth(); }, 250); }, { passive: true });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") leaveForm(); });
    window.addEventListener("pagehide", leaveForm);
    window.addEventListener("pageshow", (e) => { if (!e.persisted) return; const F = VIEW.form; VIEW.form = null; VIEW.path = null; pageView(); if (F) VIEW.form = Object.assign(F, { left: "" }); });
  } catch (_) {}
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
  const HOMES = [["aerial-fall", "Aerial view of a Pocono home among fall foliage"], ["backyard-firepit", "Backyard fire pit and Adirondack chairs below a Pocono lake house"], ["balcony-view", "Balcony with a long view over the Pocono hills"], ["dining-valley-view", "Round dining table by sliding doors to a deck with a valley view"], ["barndo-fall", "Barn-style home on a gravel drive among autumn leaves"], ["firepit-adirondack", "Fire pit ringed by Adirondack chairs in the woods"], ["lakehouse-living", "Living room with a stone fireplace and tall windows"]].map(([f, alt]) => ({ src: `/brand/homes/${f}.jpg`, alt }));
  const LISTING = [["living-stone-fireplace", "Living room with a stone fireplace, leather sofas and green armchairs"], ["hot-tub-deck", "Covered hot tub on a deck, a cheese board in front"], ["great-room-windows", "Great room with arched windows and leather sofas"], ["woodstove-den", "Wood stove against a stone wall between two plaid armchairs"], ["golf-sim-room", "Golf simulator room with stools and a live-edge bench"], ["firepit-woods", "String lights and a woodshed in fall woods at dusk"]].map(([f, alt]) => ({ src: `/brand/homes/${f}.jpg`, alt }));
  async function loadData() {
    S.cohosts = []; S.listings = []; S.offline = false;
    if (sb) { const { data: { session } } = await sb.auth.getSession(); if (session) { const { data } = await sb.from("listings_feed").select("*").order("turned_on_at", { ascending: false, nullsFirst: false }); S.listings = data || []; } }
    S.loaded = true;
  }
  async function loadMe() {
    if (!sb) return;
    let session = null; try { ({ data: { session } } = await sb.auth.getSession()); } catch (_) {}
    const user = session?.user || null;
    S.user = user; S.meState = user ? "loading" : "ready";
    if (user) {
      const [{ data: p, error: pe }, { data: c, error: ce }] = await Promise.all([
        sb.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        sb.from("cohost_profiles").select("*").eq("user_id", user.id).maybeSingle(),
      ]);
      if (pe || ce) { S.meState = "error"; if (!S.profile && !S.myCohost) { S.profile = null; S.myCohost = null; } }
      else { S.meState = "ready"; S.profile = p; S.myCohost = c; }
      if (S.meState === "error") { renderHeader(); if (!S.loaded) rerender(); return; }
      if (p && p.must_change_password) forcePasswordModal();
      sb.rpc("my_standing").then(({ data }) => { S.standing = data || null; standingBanner(); });
      recordReferral(); askForPush();
      try { if (!sessionStorage.getItem("sh_claimed_" + user.id)) { sessionStorage.setItem("sh_claimed_" + user.id, "1"); sb.rpc("claim_my_contact", { mk: readTouch() }).then(({ data }) => { S.contact = data || null; }); } } catch (_) {}
    } else { S.profile = null; S.myCohost = null; S.unread = 0; S.standing = null; standingBanner(); }
    renderHeader(); if (!S.loaded) rerender();
  }
  const pendingRef = () => { try { const r = JSON.parse(localStorage.getItem("sh_ref") || "null"); return r && r.slug && Date.now() - r.at < 30 * 864e5 ? r : null; } catch (_) { return null; } };
  async function recordReferral() {
    const r = pendingRef(); if (!r || !sb || !S.user) return;
    const { data, error } = await sb.rpc("record_referral", { p_slug: r.slug, p_landing: r.path });
    if (!error) { localStorage.removeItem("sh_ref"); if (data && data.recorded) track("referral_recorded"); }
  }
  function standingBanner() {
    document.getElementById("standing-note")?.remove();
    if (!S.user || !S.standing?.suspended) return;
    document.querySelector("header.hdr")?.insertAdjacentElement("afterend", el("div", { id: "standing-note", style: "background:#fff7ed;color:#9a3412;border-bottom:1px solid #fed7aa;padding:10px 24px;font-size:14px;text-align:center" }, el("b", {}, "This account is suspended. "), `You can read your inbox but cannot send messages, and your co-host profile is not offered requests${S.standing.reason ? ` (${S.standing.reason})` : ""}. Write to support@pairhost.co if you think this is a mistake.`));
  }
  const emptyCard = (title, body, cta, quiet, h = "h3") => el("div", { class: "empty empty2" }, el("p", { class: "eyebrow" }, "Pairhost"), el(h, { style: h === "h1" ? "font-size:24px;margin:0 0 8px" : null }, title), el("p", {}, body), el("a", { class: "btn primary", href: cta[1] }, cta[0]), quiet ? el("a", { class: "empty-quiet", href: quiet[1] }, quiet[0]) : null);
  const emptyFilters = () => ({ towns: [], county: null, minYears: null, minProperties: null, maxProperties: null, hostingStyle: [], propertyTiers: [], businessType: [], services: [], specialties: [], nearTown: null, miles: 10, feeModel: null, verifiedOnly: false, acceptingOnly: false });
  let F = emptyFilters(); let aiQuery = "";
  const shortName = (full) => { const p = String(full || "").trim().split(/\s+/).filter(Boolean); return p.length > 1 ? `${p[0]} ${p[p.length - 1][0].toUpperCase()}.` : (p[0] || ""); };
  const shortDate = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const expLine = (c) => { const p = []; if (c.years_experience > 0) p.push(pl(c.years_experience, "yr", "yrs")); if (c.properties_managed > 0) p.push(`${pl(c.properties_managed, "property", "properties")}`); return p.length ? p.join(" · ") : "Experience not provided"; };
  const LEGAL_DATE = "December 23 2026";   // the day the privacy policy and terms last changed; tools/prerender.py reads it from here
  const LEGAL = {"privacy": [["Who we are", ["Pairhost is run by Discovered In Travels in Pennsylvania, USA. It introduces short-term rental owners to co-hosts. Questions about this policy go to support@pairhost.co."]],["What we store when an owner asks for a co-host", ["The answers on the request form: the country and the town, city or region of the home, bedrooms, whether it is listed, the help wanted, on site or remote, when to start, your name, the email or mobile number you give, and, if you add them, a listing link and a note. We also store a random code for your private request page, the date, and where you came from (the website that sent you, campaign tags in the link, and the first Pairhost page you opened). No account is needed.","While you fill in the request form, and before you press Send, the form asks Pairhost how many co-hosts work in your country, or in your state for a home in the United States. It sends the country (and the state, for a home in the United States), on site or remote, and the help you chose. It does not send the town, a region outside the United States, the bedrooms, your name, your contact details, your listing link or your note at that point, and the answers are not stored with the question. If you are signed in, your account is used to leave your own co-host profile out of the count."]],["What we store when a co-host joins", ["Your name, business name, email, a password (stored only as a secure hash by our database provider), your mobile number if you give one, where you work (the areas you cover on site: country, state or region and any towns you list; or remote), the services you offer, your years of experience, how many homes you run now and your usual fee, and for remote co-hosts the languages and time zone you give. If you enter a founding code we store it. When you put yourself forward on a request we store the standard lines you pick, your note if you write one, and a copy of what your card showed. If you added more to your profile in an earlier version, such as a photo, listing links, an insurance certificate or owner references, we still hold it."]],["Other things we store", ["Conversations stored by earlier versions of Pairhost, the question a co-host picks about a request and the answer the owner picks, and reviews written after an introduction.","If you use Check a listing: the public listing link you paste and what we read from that public page (such as the title, the number of photos, the rating and reviews, the amenities and the results). We keep it so the report can be opened again from its link and so the same page is not read more than about once a week. Nothing about you is attached to it unless you are signed in, in which case the report is also kept on your dashboard.","Usage events: we record the pages you open, how long until you first tap, type or scroll on a page, the main buttons you press, a few choices and counts (such as on site or remote, or how many areas you cover), how you move through a form (which fields, how long, how far down, never what you type), the result of a listing check (the site the listing is on, or why the link could not be read), whether you said you hired a co-host, and errors on the website (with quoted text, email addresses and long numbers taken out). Each record carries the time, a random code for your browser and one for your visit (both kept in your browser), your account id when you are signed in, the kind of device, the app version if you use the app, the kind of site you came from, any campaign tag in the link, the first page you opened, the first part of your time zone (such as Europe) and the site version. If you open a co-host's link, we record that you came from one. We set no tracking cookies and use no advertising trackers.","To stop floods of fake requests and sign-ups, we keep a one-way hash of the network address a request or sign-up comes from, with a count per hour and per day. The hash cannot be turned back into the address. The count of co-hosts described above is limited the same way: we keep a hash of the network address, and one of the address together with the country (and the US state) asked about, for about a day."]],["Who sees what", ["Visitors and other users never see a co-host's business name, surname, website, phone, email or account id. The one exception is an owner who chooses that co-host, as described below. Pairhost has no public co-host pages and no page on pairhost.co lists co-hosts. An owner needs no account, so without signing in these things about co-hosts can be read: a first name and initial on a referral link the co-host shares; the card on the private page of an owner's request and, once that owner chooses the co-host, their name and contact details there; how many co-hosts work on site in a US state or in a country, how many work remotely, and how many of them offer a kind of help, as numbers without a name; and, on the join page, how many founding places are taken or left in a market (a state or region of a country, or remote), as a number without a name. This is enforced in the database and on the server, not only on screen.","Before the owner chooses them, co-hosts who fit the request see only fixed facts: the place (the country, the state for a home in the United States, and the region only when it is one the co-host works in, never the town), whether help is wanted on site or remote, the help wanted, the bedrooms, whether the home is listed, when to start, a short summary Pairhost writes from those facts, and whether you changed the request after it was offered. A request sent through an older version of the form can also carry bathrooms, how many it sleeps, the type of home, its features and a rating range, and co-hosts see those too. They do not see your name, contact details, listing link or note.","A co-host may ask one question from a fixed list (for example, who cleans the home now), and you answer by choosing one of the answers shown. Before you choose, a co-host's card shows whether they work on site or remotely, where they work on site (the country, and a state or region only if it is a US state or the one you gave), the help they offer, their years of experience, the homes they run now, their usual fee (rounded), any reviews from owners introduced through Pairhost, and up to three lines picked from a fixed list. It has no name and no contact details. A note they wrote reaches you only once you are introduced to them.","When you choose a co-host, that co-host sees your name, the contact details you gave, your listing link, your note and the exact town, and your request page shows that co-host's name as their profile shows it, their business name and email, where they work, and their phone and website when Pairhost has them on file.","People who run Pairhost can see all of the above to review co-hosts, handle reports and keep the service working."]],["Who processes it for us", ["Supabase stores the database, sign-ins and server functions (United States). GitHub Pages serves the website. Sentry receives error reports from the website and the app, without your name, email or account id. In the iOS app, Apple delivers notifications and Sign in with Apple. We do not sell personal data."]],["Email and text messages", ["Pairhost sends no email and no text messages about requests or profiles today, to owners or co-hosts. Notifications in the iOS app are described below. An owner's private request page is where they see what happens. Until the request is closed, that page shows ways to keep its link; on most devices these include buttons that open the owner's own apps to text or email themselves the link, and Pairhost does not see or send those messages. A co-host's dashboard is where they see requests offered to them.","If you forget your password, write to support@pairhost.co from your account email and we reset it."]],["The iOS app", ["The Pairhost iOS app shows this website inside a native shell. It keeps your sign-in on the device and asks for photo access only when you choose to add a photo. If you allow notifications, we store the notification token Apple gives your device, linked to your account, and use it only for alerts about requests. It does not collect your location."]],["Keeping and deleting data", ["We keep your data while your account exists or until you ask us to delete it. You can delete your account from your dashboard. You can close a request on its own page until you are introduced to a co-host; closing stops it being offered and does not delete it. To delete a request made without an account, write to support@pairhost.co from the email on the request, or give the mobile number on it. You can also ask for a copy of your data."]],["Your rights", ["You can see, correct, export or delete your data on request. Laws where you live may give you further rights; write to us and we will honor them. Pairhost is not for anyone under 18."]],["Changes", ["We post changes here with a new date."]]], "terms": [["The service", ["Pairhost is run by Discovered In Travels. An owner asks for a co-host; co-hosts who fit are offered the request without the owner's name or contact details; up to three put themselves forward, and when the owner chooses one, both sides see each other's details. Pairhost is not a party to any agreement between an owner and a co-host and does not guarantee anyone's work, revenue or occupancy.","Every profile is reviewed before it goes live. That review checks what the co-host told us; it is not a guarantee of their work."]],["Accounts", ["You must be 18 or older and give accurate information. One profile per co-hosting business. You are responsible for what happens under your account. Owners can ask for a co-host without an account."]],["What it costs", ["Free to join. Owners never pay. Co-hosts pay per request they are chosen for; during prelaunch every request is free and the price will be published before any charge."]],["Founding co-hosts", ["There are 10 founding places per market (a state or region of a country, and one pool for remote co-hosts), 100 in all. A founding co-host joins with a founding code and, once approved, pays nothing when an owner chooses them for 12 months, and is offered requests that fit before other co-hosts. A place is held when you join with a valid founding code and is confirmed when your profile is approved. Pairhost makes no promise about how many requests anyone receives."]],["Requests and introductions", ["Each co-host a request is offered to has 24 hours to put themselves forward. A request is offered to up to 3 co-hosts at a time. Up to 3 co-hosts can put themselves forward, and the owner chooses whom to be introduced to. The owner has 14 days from the first co-host coming forward to choose; if nobody is chosen by then, the request closes. After the first introduction the owner has 14 days to choose another. The request page shows the last day, and the whole of that day counts. If every co-host who came forward has withdrawn, the 14 days start again with the next one. A request closes if 6 co-hosts who fit have each had 24 hours without putting themselves forward; the owner's page says so. Before the owner chooses them, co-hosts who fit the request see only fixed facts: the place (the country, the state for a home in the United States, and the region only when it is one the co-host works in, never the town), whether help is wanted on site or remote, the help wanted, the bedrooms, whether the home is listed, when to start, a short summary Pairhost writes from those facts, and whether the owner changed the request after it was offered. A request sent through an older version of the form can also carry bathrooms, how many it sleeps, the type of home, its features and a rating range, and co-hosts see those too. They do not see the owner's name, contact details, listing link or note.","A co-host may ask one question from a fixed list (for example, who cleans the home now), and the owner answers by choosing one of the answers shown. Before the owner chooses, a co-host's card shows whether they work on site or remotely, where they work on site (the country, and a state or region only if it is a US state or the one the owner gave), the help they offer, their years of experience, the homes they run now, their usual fee (rounded), any reviews from owners introduced through Pairhost, and up to three lines picked from a fixed list. It has no name and no contact details. A note the co-host wrote reaches the owner only after the owner chooses them.","When an owner chooses a co-host, that co-host sees the owner's name, the contact details the owner gave, the listing link, the note and the exact town, and the owner's request page shows that co-host's name as their profile shows it, their business name and email, where they work, and their phone and website when Pairhost has them on file.","A co-host may wait on up to 10 requests at once while owners decide, and may be introduced to up to 5 owners in 24 hours while Pairhost is new; an admin can raise that limit. A co-host must not try to identify or contact an owner before the owner has chosen them, and must use an owner's details only for that request."]],["Conduct", ["No spam, harassment, discrimination, false information or scraping. No promises of guaranteed income or occupancy. We may remove content and suspend or close accounts that break these terms."]],["The iOS app", ["The iOS app is licensed to you for personal use on Apple devices you own or control, under these terms and Apple's standard end-user terms. Apple is not responsible for the app or its content. Apple and its subsidiaries are third-party beneficiaries of this section and may enforce it."]],["Intellectual property", ["You keep what you post and give us a license to show it on Pairhost to run the service. The Pairhost name and site are ours."]],["Liability", ["The service is provided as is. To the extent permitted by law, we are not liable for the acts of any owner or co-host you meet here, and our total liability to you is limited to the fees you paid us in the prior 12 months, or $100 if you paid none."]],["Ending your account", ["You may delete your account from your dashboard at any time. We may suspend or close accounts that break these terms."]],["Governing law and changes", ["These terms are governed by the laws of Pennsylvania. We post changes here with a new date."]]]};
  const FAQ = [{"g": "For owners","q": "What does it cost an owner?","a": "Nothing. Owners never pay Pairhost, and Pairhost takes no share of what you agree with your co-host."},{"g": "For owners","q": "Where can my home be?","a": "Anywhere. You can ask for a co-host from any country. On-site requests are offered to co-hosts who work where your home is; remote requests go to co-hosts who work remotely. If no co-host who fits has joined yet, your request page says so and the request stays open until one does."},{"g": "For owners","q": "Who sees my name and contact details?","a": "Only a co-host you choose. Before that, co-hosts who fit the request see only fixed facts: the place (the country, the state for a home in the United States, and the region only when it is one the co-host works in, never the town), whether help is wanted on site or remote, the help wanted, the bedrooms, whether the home is listed, when to start, a short summary Pairhost writes from those facts, and whether you changed the request after it was offered. A request sent through an older version of the form can also carry bathrooms, how many it sleeps, the type of home, its features and a rating range, and co-hosts see those too. They do not see your name, contact details, listing link or note. A co-host may ask one question from a fixed list (for example, who cleans the home now), and you answer by choosing one of the answers shown. Before you choose, a co-host's card shows whether they work on site or remotely, where they work on site (the country, and a state or region only if it is a US state or the one you gave), the help they offer, their years of experience, the homes they run now, their usual fee (rounded), any reviews from owners introduced through Pairhost, and up to three lines picked from a fixed list. It has no name and no contact details. A note they wrote reaches you only once you are introduced to them. When you choose a co-host, that co-host sees your name, the contact details you gave, your listing link, your note and the exact town, and your request page shows that co-host's name as their profile shows it, their business name and email, where they work, and their phone and website when Pairhost has them on file."},{"g": "For owners","q": "How do I know what happened to my request?","a": "Open your request page, the link shown when you sent it. It says whether the request is open, offered, or has co-hosts ready, shows any question a co-host asks with the answers to choose from, shows the co-hosts who put themselves forward without their names, and shows who you chose. Do not wait to be told: open the page to see what is new. Under Keep this request, that page shows ways to keep its link. Keep the link private: anyone who has it can open the page and choose a co-host as you, and after an introduction it shows that co-host's contact details. The device you sent it from also keeps it under Your requests. Each co-host a request is offered to has 24 hours to put themselves forward. A request is offered to up to 3 co-hosts at a time. Up to 3 co-hosts can put themselves forward, and you choose whom to be introduced to. You have 14 days from the first co-host coming forward to choose; if nobody is chosen by then, the request closes and you can send a new one. After your first introduction you have 14 days to choose another. Your page shows the last day, and the whole of that day counts. A request closes if 6 co-hosts who fit have each had 24 hours without putting themselves forward; your page says so."},{"g": "For owners","q": "I already have a co-host. Will they find out?","a": "Co-hosts never see your name, listing link, note or contact details unless you choose them. Your current co-host sees a request only if it fits them, and only the fixed facts listed above. A home with unusual facts could still be recognised."},{"g": "For owners","q": "What is Check a listing?","a": "A quick rule-based check of a public Airbnb or Vrbo page: title, photos, reviews, amenities and booking terms, with suggestions. It reads only the public page and does not predict bookings or earnings."},{"g": "For co-hosts","q": "What does it cost a co-host?","a": "Joining is free. Co-hosts pay per request they are chosen for; during prelaunch every request is free and the price will be published before any charge."},{"g": "For co-hosts","q": "Can I join from any country, or remotely?","a": "Yes. Pick On site and choose your country and state or region, or pick Remote and tick what you do remotely. Requests that fit where and how you work are offered to you."},{"g": "For co-hosts","q": "What happens after I join?","a": "Every profile is reviewed before it goes live. Your dashboard shows the result. Once approved, requests that fit you appear on your dashboard; each one has 24 hours to put yourself forward. You may ask the owner one question from a fixed list, and you may wait on up to 10 requests at once while owners decide. Pairhost introduces you to up to 5 owners in 24 hours for now."},{"g": "For co-hosts","q": "What do owners see about me?","a": "Before they choose you, owners do not see your name, business name or contact details. They see a card with a letter instead of your name, like Co-host A, and with whether you work on site or remotely, where you work on site (the country, and a state or region only if it is a US state or the one they gave), the help you offer, your years of experience, the homes you run now, your usual fee (rounded), any reviews from owners introduced through Pairhost, and up to three lines you pick from a fixed list. A note you write is shown only to an owner who chooses you. When an owner chooses you, that owner sees your name as your profile shows it (your first name and last initial, unless you changed it), your business name and email, where you work, and your phone and website when Pairhost has them on file, on their request page. Pairhost has no public co-host pages. An owner needs no account, so without signing in these things about you can be read: your first name and initial on a referral link you share; your card on the private page of an owner's request and, once that owner chooses you, your name and contact details there; how many co-hosts work on site in a US state or in a country, how many work remotely, and how many of them offer a kind of help, where you are counted without a name; and, on the join page, how many founding places are taken or left in a market, as a number without a name."},{"g": "For co-hosts","q": "What is a founding code?","a": "There are 10 founding places per market (a state or region of a country, and one pool for remote co-hosts), 100 in all. A founding co-host joins with a founding code and, once approved, pays nothing when an owner chooses them for 12 months, and is offered requests that fit before other co-hosts. The join form shows how many places are left for your market."},{"g": "Account","q": "How do I delete my account?","a": "From your dashboard, Delete account. To delete a request you made without an account, write to support@pairhost.co. Close my request, on the request page, stops it being offered but does not delete it."},{"g": "Account","q": "I forgot my password.","a": "Write to support@pairhost.co from your account email and we reset it. You choose a new password the next time you sign in. Pairhost sends no reset links and no text messages."}];
  const APPROVAL_STEPS = ["If the profile has a listing link, open one. Is it a real, live listing on Airbnb, Vrbo, Booking.com or a direct-booking site with the same host name or business name? With no link at all, judge the name, business and place: do they look like a real co-host for that area? If not, Reject.", "Compare the listing's public rating and review count with what they typed. Within 0.1 and a handful of reviews: fine. Off by more, or the listing is not theirs: needs changes (message 2) or reject.", "Read the headline and the \"How I work\" paragraph on the profile. Does it sound like a real operator where they say they work? Any guarantee of income, any \"we charge nothing\" or anything that reads like a listing scraped from a management company website: needs changes (message 4).", "Search the co-host list for the same business name, website or phone. One business has one profile. If there is already one, Reject.", "Two references given, with emails that look like real people, not the co-host's own domain or a free address that matches their name? If none: needs changes (message 3). You do not have to contact them for Approve.", "Decide: everything fine and you checked a listing yourself: Approve + verify. Fine but you only had time for a glance: Approve, and come back for verify on a quiet day. Anything disqualifying: Reject."];
  function viewLegal(kind) {
    const secs = LEGAL[kind === "privacy" ? "privacy" : "terms"];
    setMeta(`${kind === "privacy" ? "Privacy policy" : "Terms of service"} · Pairhost`, kind === "privacy" ? "What Pairhost stores when you ask for a co-host or join as one, who sees it, who processes it, and how to delete it." : "Pairhost terms: owners never pay, what co-hosts pay, founding places, requests and introductions, conduct and liability.");
    const slug = (h) => h.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const jump = (e, id) => { e.preventDefault(); const t = document.getElementById(id); if (!t) return; t.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" }); try { history.replaceState(history.state, "", "#" + id); } catch (_) {} t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); };
    const toc = el("nav", { class: "toc", "aria-label": "On this page" }, el("p", { class: "toc-t" }, "On this page"), el("ol", {}, secs.map(([h]) => el("li", {}, el("a", { href: "#" + slug(h), onclick: (e) => jump(e, slug(h)) }, h)))));
    const body = el("div", { class: "doc" }, ...secs.map(([h, ps]) => [el("h2", { id: slug(h) }, h, el("a", { class: "anchor", href: "#" + slug(h), "aria-label": "Link to " + h, onclick: (e) => jump(e, slug(h)) }, "#")), ...ps.map((t) => el("p", {}, t))]).flat());
    const page = el("div", { class: "wrap board" }, el("div", { class: "legal" },
      el("header", { class: "legal-hd doc" }, el("span", { class: "eyebrow" }, "Legal"), el("h1", {}, kind === "privacy" ? "Privacy policy" : "Terms of service"),
        el("p", { class: "lead" }, "Updated " + LEGAL_DATE + ". Questions: ", el("a", { href: "mailto:support@pairhost.co" }, "support@pairhost.co"), ".")),
      toc, body));
    if ("IntersectionObserver" in window) { const links = new Map([...toc.querySelectorAll("a")].map((a) => [a.getAttribute("href").slice(1), a]));
      const io = new IntersectionObserver((es) => { es.forEach((x) => { if (x.isIntersecting) { links.forEach((a) => a.classList.remove("on")); const a = links.get(x.target.id); if (a) a.classList.add("on"); } }); if (!page.isConnected) io.disconnect(); }, { rootMargin: "-20% 0px -70% 0px" });
      setTimeout(() => body.querySelectorAll("h2[id]").forEach((h) => io.observe(h)), 0);
      if (location.hash.length > 1) setTimeout(() => { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }, 50); }
    return page;
  }
  const seesGrid = () => el("section", { class: "help-sees", "aria-labelledby": "sees-h" }, el("h2", { id: "sees-h" }, "Who sees what, and when"),
    el("p", { class: "lead-sm" }, "Details are shared at one moment: when an owner chooses a co-host."),
    el("div", { class: "sides" },
      el("div", { class: "side" }, el("h3", {}, "Before the owner chooses"),
        whoList("Co-hosts who fit see", "cohost", [[1, "The country, and the state in the United States"], [1, "The region, only if they work there"], [1, "Bedrooms, and whether it is listed"], [1, "The help wanted, on site or remote, and when"], [0, "The owner's name, email or phone"], [0, "The listing link, the note and the town"]]),
        whoList("The owner sees", "owner", [[1, "Where the request stands, on a private page"], [1, "A card for each co-host who comes forward: experience, homes, fee and the lines they ticked"], [0, "Any co-host's name, business, note, website, phone or email"]])),
      el("div", { class: "side" }, el("h3", {}, "After the owner chooses a co-host"),
        whoList("That co-host sees", "cohost", [[1, "The owner's name and the contact details they gave"], [1, "The listing link and the note"], [1, "The exact town"]]),
        whoList("The owner sees", "owner", [[1, "That co-host's name and business name"], [1, "Their email, where they work, and their phone and website when on file"], [1, "The note they wrote, if any"]]),
        el("p", { class: "fine", style: "text-align:left;margin:0" }, "Other co-hosts still see only what they saw before."))));
  const APP_HIDES = ["What does it cost an owner?", "What does it cost a co-host?", "What is a founding code?"];
  function viewHelp() {
    const faq = isIOSShell() ? FAQ.filter((f) => !APP_HIDES.includes(f.q)) : FAQ;   // the iPhone app shows no answer about cost (the home page, /cohosts and the Pricing link do the same)
    setMeta("Help · Pairhost", "Short answers for owners and co-hosts: what it costs, who sees your details, requests from anywhere, joining, founding codes and deleting your account.", "/help");
    const groups = [...new Set(faq.map((f) => f.g))];
    const gid = (g) => "g-" + g.toLowerCase().replace(/\W+/g, "-");
    const gico = { "For owners": "owner", "For co-hosts": "cohost", Account: "lock" };
    return el("div", { class: "wrap board doc help-doc" }, el("span", { class: "eyebrow" }, "Help"), el("h1", {}, "Quick answers"), el("p", { class: "lead" }, "Short answers for owners and co-hosts."),
      el("div", { class: "help-jump" }, groups.map((g) => el("a", { class: "sx-chip", href: "#" + gid(g), onclick: (e) => { e.preventDefault(); const t = document.getElementById(gid(g)); if (t) { t.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" }); t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); } } }, ico(gico[g] || "question"), g))),
      ...groups.map((g) => [el("h2", { id: gid(g) }, g), el("div", { class: "help-group" }, faq.filter((f) => f.g === g).map((f) => el("div", { class: "faq-item" }, el("h3", {}, f.q), el("p", {}, f.a))))]).flat(),
      seesGrid(),
      el("div", { class: "guide-cta help-end" }, el("h2", {}, "Still stuck?"), el("p", {}, "Write to ", el("a", { href: "mailto:support@pairhost.co" }, "support@pairhost.co"), " and say what you were trying to do."), el("div", { class: "row-btns" }, el("a", { class: "btn primary", href: "/request" }, "Find a co-host"), el("a", { class: "btn", href: "/cohosts" }, "Join as a co-host"))));
  }
  const phoneParts = (v) => { const raw = String(v == null ? "" : v).trim(); if (!raw) return { kind: "empty" };
    if (/\b(x|ext\.?|extension)\s*\d+\s*$/i.test(raw)) return { kind: "ext" };
    if (!/^[\d\s().+-]+$/.test(raw)) return { kind: "chars" };
    let t = raw.replace(/\(0\)/g, "").replace(/[\s().-]/g, ""); if (t.startsWith("00")) t = "+" + t.slice(2);
    if (!t.startsWith("+")) return { kind: "national" };
    return /^\+[1-9]\d{6,14}$/.test(t) ? { kind: "ok", value: t } : { kind: "bad" }; };
  const anyPhone = (v) => { const p = phoneParts(v); return p.kind === "ok" ? p.value : null; };
  const phoneMsg = (v, eg = "") => { const k = phoneParts(v).kind, like = eg ? `, for example ${eg}` : ""; return k === "national" ? `Start with + and your country code${like}.` : k === "ext" ? "Leave out the extension: a number with an extension cannot be saved." : `That number does not look complete. Use a plus sign, the country code and the number${like}.`; };
  const contactOf = (s) => { const t = String(s || "").trim(); if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return { kind: "email", value: t.toLowerCase() }; const p = anyPhone(t); return p ? { kind: "phone", value: p } : null; };
  const normLink = (v) => { const t = String(v == null ? "" : v).trim(); if (!t) return { value: "" };
    if (/\s/.test(t)) return { error: "The listing link has a space in it. Paste the link again, or leave it empty." };
    let u = t; const m = t.match(/^([a-z][a-z0-9+.-]*):\/\//i);
    if (m) { if (!/^https?$/i.test(m[1])) return { error: "The listing link should start with https://, or leave it empty." }; u = m[1].toLowerCase() + t.slice(m[1].length); }
    else if (/^[a-z][a-z0-9+.-]*:/i.test(t) && !/^[^/:]+:\d+(\/|$)/.test(t)) return { error: "The listing link should start with https://, or leave it empty." };
    else u = "https://" + t;
    return /^https?:\/\/[^/?#]+\.[^/?#]+/i.test(u) ? { value: u } : { error: "That does not look like a web address. Paste the full link to your listing, or leave it empty." }; };
  const POCONOS_TOWN = (txt) => { const h = String(txt || "").toLowerCase().replace(/,?\s*(pa|pennsylvania)\.?$/, "").trim(); return HM.TOWNS.find((t) => t.name.toLowerCase() === h) || null; };
  const formErr = () => el("p", { class: "form-err", role: "alert", "aria-live": "assertive", hidden: true });
  const showErr = (box, msg) => { msg = msg ? cleanMsg(msg) : msg; box.textContent = msg; box.hidden = !msg; if (msg) box.scrollIntoView({ behavior: "smooth", block: "center" }); };
  const fieldErrs = (form) => { form.querySelectorAll(".field-err").forEach((x) => x.remove()); form.querySelectorAll("[aria-invalid]").forEach((x) => { x.removeAttribute("aria-invalid"); if (x.dataset.hintId) x.setAttribute("aria-describedby", x.dataset.hintId); else x.removeAttribute("aria-describedby"); }); };
  const markField = (form, name, msg) => {
    const all = name ? [...form.querySelectorAll(`[name="${name}"]`)] : []; const inp = all.find((x) => !x.disabled && x.getClientRects().length) || all.find((x) => !x.disabled) || all[0]; if (!inp) return null;
    const id = "err-" + name, line = el("p", { class: "field-err", id }, msg);
    if (["radio", "checkbox"].includes(inp.type)) { const g = inp.closest(".checks") || inp.parentElement; g.after(line); form.querySelectorAll(`[name="${name}"]`).forEach((x) => { x.setAttribute("aria-invalid", "true"); x.setAttribute("aria-describedby", id); }); return g; }
    (inp.closest("label") ? inp.after(line) : inp.parentElement.append(line)); inp.setAttribute("aria-invalid", "true"); inp.setAttribute("aria-describedby", id); return inp; // while a message shows, it replaces the hint as the description; fieldErrs restores the hint
  };
  function liveCheck(form, box, check) {
    let armed = false; const live = el("p", { class: "sr-only", role: "alert", "aria-live": "assertive" }); form.append(live);
    const run = (first) => { const r = check(readForm(form)); fieldErrs(form);
      const list = !r ? [] : Array.isArray(r[0]) ? r : [r]; const loose = []; const marked = [];
      list.forEach(([msg, name]) => { const t = markField(form, name, msg); if (t) marked.push(t); else loose.push(msg); });
      box.textContent = loose[0] || ""; box.hidden = !loose.length;
      if (!list.length) { live.textContent = ""; return true; }
      if (first) { live.textContent = ""; const n = list.length; setTimeout(() => { live.textContent = n === 1 ? "1 thing to fix." : `${n} things to fix.`; }, 60); }  // announced by screen readers; the messages sit under their fields (v218)
      if (first) { marked.sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1)); const t = marked[0]; (t || box).scrollIntoView({ behavior: "smooth", block: "center" }); const to = t && t.tagName === "DIV" ? t.querySelector("input:not([disabled])") : t; if (to && to.focus) try { to.focus({ preventScroll: true }); } catch (_) {} }
      return false; };
    const again = () => { if (armed) run(false); };
    form.addEventListener("input", again); form.addEventListener("change", again);
    return () => { armed = true; return run(true); };
  }
  function formProgress(form, groups, check) {
    const segs = groups.map(() => el("i", {})), txt = el("span", { class: "fprog-txt" }, "");
    const bar = el("div", { class: "fprog", role: "group", "aria-label": "Progress" }, el("div", { class: "fprog-bar", "aria-hidden": "true" }, segs), txt);
    const heads = () => [...form.querySelectorAll("h2.form-sec")].filter((h) => !h.closest("[hidden]"));
    const upd = (e) => { const o = readForm(form); let r; try { r = check(o); } catch (_) { r = null; } const list = !r ? [] : Array.isArray(r[0]) ? r : [r]; const bad = new Set(list.map((x) => x[1]));
      let n = 0; const hs = heads(); groups.forEach((g, i) => { const ok = !g.fields.some((f) => bad.has(f)) && !(g.prefix && [...bad].some((f) => String(f).startsWith(g.prefix))) && (!g.need || g.need(o)); segs[i].classList.toggle("on", ok); if (ok) n++; if (hs.length === groups.length) hs[i].classList.toggle("done", ok); });
      txt.textContent = n === groups.length ? "Ready to send" : `${n} of ${groups.length} done`;
      measureForm(form, check, segs.map((x) => x.classList.contains("on")), e); };
    form.addEventListener("input", upd); form.addEventListener("change", upd); setTimeout(upd, 0);
    return bar;
  }
  function requestAside() {
    const wide = (() => { try { return matchMedia("(min-width: 1001px)").matches; } catch (_) { return true; } })();
    return el("details", { class: "aside", open: wide },
      el("summary", {}, "What happens next, and who sees what"),
      el("div", { class: "aside-body" },
        el("div", { class: "aside-card" }, el("h3", { "aria-level": "2" }, "What happens next"),
          el("ol", { class: "mini-tl" },
            el("li", { "data-n": "1" }, el("b", {}, "Saved"), "Your private request page opens, with a way to keep its link. This device keeps it too."),
            el("li", { "data-n": "2" }, el("b", {}, "Offered"), "Up to 3 co-hosts who fit at a time, each with 24 hours to put themselves forward."),
            el("li", { "data-n": "3" }, el("b", {}, "Co-hosts ready"), "Up to three co-hosts appear on your page without names. You choose whom to be introduced to."),
            el("li", { "data-n": "4" }, el("b", {}, "Introduced"), "Your page shows who you chose and how to reach them, and they see how to reach you."))),
        el("div", { class: "aside-card" }, el("h3", { "aria-level": "2" }, "Who sees what"),
          whoList("Before you choose", "lock", [[1, "The country, and the state in the United States"], [1, "Your region, only to a co-host who works there"], [1, "Bedrooms, listed or not"], [1, "Help wanted, on site or remote, when"], [0, "Your name and contact details"], [0, "Your town, listing link and note"], [1, "A card for each co-host: numbers and lines from a fixed list"]]),
          whoList("After you choose a co-host", "checkc", [[1, "That co-host sees all you sent, and only that co-host"], [1, "You see their name, business and email, their note if they wrote one, and their phone and website when on file"]]))));
  }
  const saveFailText = (what, e, again = "") => { const m = String((e && e.message) != null ? e.message : e || ""), k = errKind(m), more = again ? " " + again : "";
    if (k === "net") return `${what} may not have been saved. Pairhost could not be reached. Check your connection and press the button again. Your answers are still here.${more}`;
    if (k === "slow") return `${what} may not have been saved, because this took longer than expected. Your answers are still here. Press the button to try again.${more}`;
    if (k === "out") return `${what} was not saved. ${MSG.out} Your answers are still here.`;
    if (k === "rate") return `${what} was not saved. ${MSG.rate} Your answers are still here.`;
    if (k === "big") return `${what} was not saved. ${MSG.big} Your answers are still here.`;
    if (k === "raw") { reportRaw(m); return `${what} may not have been saved. ${MSG.fail} Your answers are still here.${more}`; }
    if (/^too many requests from this connection/i.test(m)) return `${what} was not saved. Too many requests came from this connection in a short time. Your answers are still here. Try again in an hour. If it is still refused then, try again tomorrow, or write to support@pairhost.co.`;
    return `${what} was not saved. ${m.replace(/[.!?]+$/, "")}.${/support@pairhost\.co/.test(m) ? "" : " Try again, or write to support@pairhost.co."}`; };
  const refocus = (b) => { const a = document.activeElement; if (b && (!a || a === document.body)) try { b.focus({ preventScroll: true }); } catch (_) {} };
  const statusHref = (t) => `/request/status?t=${t}`;
  const withCountry = (place, country) => { const p = String(place || "").trim(), c = String(country || "").trim(); return !p || !c || p.toLowerCase().endsWith(c.toLowerCase()) ? p : `${p}, ${c}`; };
  const REQ_KEY = "ph_requests", TOKEN_RE = /^[0-9a-f]{32}$/;
  const myRequests = () => { try { const a = JSON.parse(localStorage.getItem(REQ_KEY) || "[]"); const list = (Array.isArray(a) ? a : []).filter((x) => x && TOKEN_RE.test(x.t));
    const old = localStorage.getItem("ph_last_request"); if (old && TOKEN_RE.test(old) && !list.some((x) => x.t === old)) list.push({ t: old, at: null, place: "" }); return list; } catch (_) { return []; } };
  const reqKey = (contact, place, country, jobs) => { const c = contactOf(contact); const raw = [c ? (c.kind === "email" ? c.value : c.value.replace(/\D/g, "")) : "", String(place || "").trim().toLowerCase(), String(country || "").trim().toLowerCase(), [].concat(jobs || []).map((x) => String(x).trim().toLowerCase()).sort().join("+")].join("|");
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < raw.length; i++) { const ch = raw.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); };
  const TRY_KEY = "ph_request_tries";
  const requestTries = () => { try { const a = JSON.parse(localStorage.getItem(TRY_KEY) || "[]"); return (Array.isArray(a) ? a : []).filter((x) => x && TOKEN_RE.test(x.t)); } catch (_) { return []; } };
  const dropTry = (t) => { try { const left = requestTries().filter((x) => x.t !== t); if (left.length) localStorage.setItem(TRY_KEY, JSON.stringify(left)); else localStorage.removeItem(TRY_KEY); } catch (_) {} };
  const keepTry = (t, place, k) => { try { localStorage.setItem(TRY_KEY, JSON.stringify([{ t, place: String(place || "").slice(0, 120), k, at: Date.now() }, ...requestTries().filter((x) => x.t !== t)].slice(0, 10))); } catch (_) {} };
  const isSaved = (t) => !sb || offlineMsg() ? Promise.resolve(null) : Promise.race([sb.rpc("lead_status", { p_token: t }).then(({ data, error }) => (error ? null : !!data), () => null), new Promise((r) => setTimeout(() => r(null), 4000))]);
  async function settleTries() { let found = 0; for (const x of requestTries()) { const s = await isSaved(x.t); if (s) { rememberRequest(x.t, x.place, x.k, x.at); found++; } else if (s === false && !(Date.now() - x.at < 6e5)) dropTry(x.t); } return found; }
  const rememberRequest = (t, place, k, at) => { dropTry(t); if (!TOKEN_RE.test(String(t || ""))) return; try { const list = myRequests(); const i = list.findIndex((x) => x.t === t);
    const row = { t, at: i >= 0 && list[i].at ? list[i].at : at || Date.now(), place: String(place || (i >= 0 ? list[i].place : "") || "").slice(0, 120) }; const kk = k || (i >= 0 ? list[i].k : null); if (kk) row.k = kk;
    if (i >= 0) list.splice(i, 1); list.unshift(row); localStorage.setItem(REQ_KEY, JSON.stringify(list.slice(0, 20))); } catch (_) {} renderHeader(); };
  const forgetRequest = (t) => { try { localStorage.setItem(REQ_KEY, JSON.stringify(myRequests().filter((x) => x.t !== t))); if (localStorage.getItem("ph_last_request") === t) localStorage.removeItem("ph_last_request"); } catch (_) {} renderHeader(); };
  const fullStatusLink = (t) => `${/^https?:$/.test(location.protocol) ? location.origin : "https://pairhost.co"}${statusHref(t)}`;
  const copyTextBtn = (txt, label) => { const b = el("button", { class: "btn", type: "button" }, label);
    b.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(txt); ok = true; } catch (_) { try { const ta = el("textarea", { style: "position:fixed;opacity:0", "aria-hidden": "true" }); ta.value = txt; document.body.append(ta); ta.select(); ok = document.execCommand("copy"); ta.remove(); } catch (_e) {} }
      b.textContent = ok ? "Link copied" : "Press and hold the link to copy it"; setTimeout(() => { b.textContent = label; }, 2500); }; return b; };
  const copyLinkBtn = (t, label = "Copy link") => copyTextBtn(fullStatusLink(t), label);
  const mailOn = () => cfg.emailAlerts === true;
  const comeBackText = () => mailOn() ? "If you gave an email address, Pairhost emails you when a co-host is ready to choose from. If you gave a mobile number, come back to this page to see." : "Pairhost does not email or text you, so come back to this page to see what is new.";
  let sentWith = null;   // { t, email }: the address typed on this page a moment ago, kept in memory only so "Email me the link" can fill it in; gone after a reload
  const nativeApp = () => (isIOSShell() ? window.SH_NATIVE : null);
  const canOpenLinks = () => !nativeApp() || nativeApp().links === true;
  const canShare = () => typeof navigator.share === "function" && canOpenLinks();
  const canText = () => canOpenLinks() && /iPhone|iPad|iPod|Android|Macintosh/.test(navigator.userAgent || "");   // systems that open sms: links in a messages app; elsewhere the button would do nothing
  const canCalendarFile = () => !nativeApp() || nativeApp().ics === true;
  const smsHref = (t) => `sms:?&body=${encodeURIComponent("My Pairhost request. Keep this link private: " + fullStatusLink(t))}`;   // "?&body=" is read by both iPhone and Android
  const mailHref = (t) => `mailto:${sentWith && sentWith.t === t && sentWith.email ? encodeURIComponent(sentWith.email).replace(/%40/g, "@") : ""}?subject=${encodeURIComponent("My Pairhost request")}&body=${encodeURIComponent("This is the link to my co-host request on Pairhost. Keep it private: anyone who has it can open the page and choose a co-host as me.\r\n\r\n" + fullStatusLink(t))}`;
  const foldIcs = (line) => { const enc = new TextEncoder(); let out = "", n = 0; for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 74) { out += "\r\n "; n = 1; } out += ch; n += b; } return out; };
  const reminderIcs = (token) => { const z = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""), at = nowMs() + 864e5, link = fullStatusLink(token), esc = (t) => t.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
    const uid = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)) + "@pairhost.co";
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pairhost//Request reminder//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT", `UID:${uid}`, `DTSTAMP:${z(nowMs())}`, `DTSTART:${z(at)}`, `DTEND:${z(at + 9e5)}`, `SUMMARY:${esc("Look at your Pairhost request")}`,
      `DESCRIPTION:${esc("See where your co-host request stands: " + link + "\nKeep this link private. Anyone who has it can choose a co-host as you.")}`, `URL:${link}`, "TRANSP:TRANSPARENT",
      "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0S", `DESCRIPTION:${esc("Look at your Pairhost request")}`, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].map(foldIcs).join("\r\n") + "\r\n"; };
  const REMINDER_FILE = "pairhost-reminder.ics";
  let icsFor = null;   // the request whose reminder file was made on this page: the line on how to add it then stays on screen
  const calendarBtn = (token) => { if (!canCalendarFile()) return null; const label = "Remind me tomorrow", b = el("button", { class: "btn", type: "button" }, label);
    b.onclick = () => { try { const url = URL.createObjectURL(new Blob([reminderIcs(token)], { type: "text/calendar;charset=utf-8" })); const a = el("a", { href: url, download: REMINDER_FILE }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); icsFor = token; const n = document.querySelector(".ics-note"); if (n) n.replaceChildren(icsNoteText(token)); }
      catch (_) { b.textContent = "Your browser could not make the file"; setTimeout(() => { b.textContent = label; }, 5000); } };
    return b; };
  const icsNoteText = (t) => "The reminder holds your private link, so add it to a calendar only you can see." + (icsFor === t && !nativeApp() ? ` To add it, open the file ${REMINDER_FILE}. Then check that your calendar shows an alert for it.` : "");
  const keepLinkRow = (t, remind = true) => { const link = fullStatusLink(t);
    return el("div", { class: "row-btns keep-link" },
      canText() ? el("a", { class: "btn", href: smsHref(t) }, "Text me the link") : null,
      canOpenLinks() ? el("a", { class: "btn", href: mailHref(t) }, "Email me the link") : null,
      remind ? calendarBtn(t) : null, copyLinkBtn(t),
      canShare() ? el("button", { class: "btn", type: "button", onclick: async () => { try { await navigator.share({ title: "My Pairhost request", text: "My private Pairhost request link. Anyone who has it can choose a co-host as me.", url: link }); } catch (_) { /* closed without sharing */ } } }, "Share link") : null); };
  const keepRequestBlock = (t, justSent, remind = true) => el("section", { class: "note keep-note" + (justSent ? " saved-note" : ""), "aria-labelledby": "keep-h" },
    el("h2", { id: "keep-h" }, "Keep this request"),
    el("p", {}, "This page is how you follow your request. " + (canOpenLinks() ? `Send yourself the link so you can open it again from any device. The buttons use your own apps${remind && canCalendarFile() ? " and calendar" : ""}; Pairhost sends nothing when you press them.` : "Copy the link and save it somewhere of your own, so you can open it again from any device.")),
    justSent ? el("p", { class: "fine", style: "text-align:left;overflow-wrap:anywhere" }, "Your private link: ", el("span", { class: "code inline", style: "user-select:all" }, fullStatusLink(t))) : null,
    keepLinkRow(t, remind),
    remind && canCalendarFile() ? el("p", { class: "fine ics-note", role: "status", style: "text-align:left" }, icsNoteText(t)) : null,
    el("p", { class: "fine", style: "text-align:left" }, el("b", {}, "Keep the link private. "), "Anyone who has it can open this page and choose a co-host as you, and after an introduction it shows that co-host's contact details. This device also lists it under Your requests in the menu."));
  const hour24 = (() => { try { return new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12 === false; } catch (_) { return false; } })();
  const whenText = (iso) => { const d = new Date(iso), n = new Date(nowMs()); if (isNaN(d)) return ""; const day = (x) => Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 864e5, diff = day(d) - day(n);
    const time = d.toLocaleTimeString("en-US", { hour: hour24 ? "2-digit" : "numeric", minute: "2-digit", hourCycle: hour24 ? "h23" : "h12" });
    return `${time} ${diff === 0 ? "today" : diff === 1 ? "tomorrow" : diff === -1 ? "yesterday" : "on " + d.toLocaleDateString("en-US", { month: "long", day: "numeric", ...(d.getFullYear() !== n.getFullYear() ? { year: "numeric" } : {}) })}`; };
  function clockLines(s, k, taken, cap, introduced, left, more = true) {
    if (s.state === "closed" || (introduced && (!s.choose_open || (taken >= cap && !left)))) return null;   // every place is taken and nobody is left to choose: nothing to wait for
    const n = +s.open_offers || 0, full = taken >= cap, out = [], NUM = ["No", "One", "Two", "Three", "Four", "Five"];
    const until = n > 0 && k && k.open_until && +new Date(k.open_until) > nowMs() ? whenText(k.open_until) : "";
    if (full) out.push((cap === 1 ? "The one place is taken." : `All ${(NUM[cap] || String(cap)).toLowerCase()} places are taken.`) + (introduced && left ? " You can still choose a co-host who is waiting." : ""));
    const due = introduced ? s.choose_until : s.choose_by, soon = left > 0 && s.choose_open !== false && under24(due);
    if (soon) out.push(`Less than 24 hours are left to choose. Choosing closes ${localMoment(due)}, your time.`);
    else if (full && !introduced && s.choose_by) out.push(`Choose by ${dayLong(s.choose_by)}.`);
    if (taken > 0 || introduced) { /* said on the cards */ }
    else if (n > 0) {
      const a = k && k.offered_first ? whenText(k.offered_first) : "", b = k && k.offered_last ? whenText(k.offered_last) : "";
      out.push(!a ? `Offered to ${pl(n, "co-host", "co-hosts")}.` : a === b ? `Offered to ${pl(n, "co-host", "co-hosts")} at ${a}.` : `Offered to ${pl(n, "co-host", "co-hosts")}, first at ${a} and last at ${b}.`);
      out.push(until ? `${n === 1 ? "They have" : a === b ? "They have" : "The last of them has"} until ${until} to put themselves forward.` : "Each co-host has 24 hours to put themselves forward.");
    } else out.push(`Saved at ${whenText(s.created_at)}.`);
    if (!full && (taken > 0 || introduced) && n > 0) out.push(!until ? `${pl(n, "more co-host", "more co-hosts")} can still put themselves forward.` : n === 1 ? `1 more co-host can put themselves forward until ${until}.` : `${n} more co-hosts can put themselves forward. The last of them has until ${until}.`);
    if (!full && more && !soon) out.push(comeBackText());
    return out.length ? out : null;
  }
  const clockNote = (...a) => { const l = clockLines(...a);
    return l ? el("div", { class: "note clock-note", role: "note" }, el("p", {}, l.join(" ")), el("p", { class: "fine" }, (/\d:\d\d(?!.*, your time)/.test(l.join(" ")) ? "Times are your local time. " : "") + "This page updates by itself while it is open.")) : null; };
  const inPlace = (n) => /^(United |Netherlands|Philippines|Bahamas|Maldives|Gambia|Seychelles|Comoros|Dominican Republic|Czech Republic|Central African|Democratic Republic|Republic of)|Islands$/.test(n) ? "the " + n : n;
  function placeWords(place, country, region) { const parts = String(place || "").split(",").map((x) => x.trim()).filter(Boolean), c = String(country || "").trim(), same = (a, b) => a.toLowerCase() === b.toLowerCase();
    const r = c && !isUS(c) ? "" : region || parts[parts.length - 1] || "", whole = !r || same(r, c); return { region: whole ? null : r, area: whole ? (c ? inPlace(c) : "your area") : r, town: parts[0] && !same(parts[0], r) && !same(parts[0], c) ? parts[0] : null }; }
  const jobList = (job) => { const j = (Array.isArray(job) ? job : String(job || "").split(/,\s*/)).filter(Boolean); return j.includes("Full management") ? ["Full management"] : j; };
  const helpWords = (jobs) => { const j = jobs.map((x) => x.toLowerCase()); return j.length === 2 && j.some((x) => / and /.test(x)) ? j.join(", and ") : joinWords(j); };
  const allHelp = (jobs) => jobs.length < 2 ? helpWords(jobs) || "this help" : jobs.length === 2 && !jobs.some((x) => / and /.test(x)) ? "both " + helpWords(jobs) : "all of this help";
  function groupLine(n, k, how, jobs, more) { const help = helpWords(jobs), who = more === "more" ? (n === 1 ? "1 more co-host" : `${n} more co-hosts`) : pl(n, "co-host", "co-hosts") + (more ? "" : " on Pairhost");
    if (n === 1) return `${who} works ${how}${k ? ` and offers ${help}` : `, but does not offer ${allHelp(jobs)} yet`}.`;
    return `${who} work ${how}${k === n ? ` and offer ${help}` : k ? `, and ${k} of them ${k === 1 ? "offers" : "offer"} ${help}` : `. None of them offers ${allHelp(jobs)} yet`}.`; }
  const nobodyLine = (how) => `No co-host on Pairhost works ${how} yet.`;
  function groupWhy(n, k, how, why, w, jobs, mode) { if (why === "room" && k === 0) why = "help";   // nobody in this group offers the help, so the home is not the reason
    const one = n === 1, who = `co-host${one ? "" : "s"} who ${one ? "works" : "work"} ${how}`, town = w.town || "your town", far = how === "remotely", at = far ? "" : ` in ${town}`;
    if (!far && !w.region && !(why === "help" && !k) && !(why === "room" && one && mode === "onsite")) return `Pairhost has not matched ${one ? "the one" : `any of the ${n}`} ${who} to ${why === "area" ? "" : "a home like yours in "}${town} yet.`;
    if (why === "area") return `The ${one ? "one" : n} ${who} ${one ? "does" : "do"} not cover ${town}.`;
    if (why === "help") return one ? `The one ${who} does not offer ${allHelp(jobs)}${at}.` : `None of the ${n} ${who} offers ${allHelp(jobs)}${at}.`;
    return one ? `The one ${who} cannot take a home like yours${at} right now.` : `None of the ${n} ${who} can take a home like yours${at} right now.`; }
  const STAYS = "Your request stays open and is offered to a co-host as soon as one fits.";
  function noFitText(s, c) {
    const mode = s.help_mode || "onsite", w = placeWords(s.place || (s.town_slug ? HM.townName(s.town_slug) : ""), s.country, s.town_slug ? "Pennsylvania" : null), jobs = jobList(s.job), here = `on site in ${w.area}`, why = s.no_fit;
    const on = mode === "remote" ? null : c && c.onsite, far = mode === "onsite" ? null : c && c.remote, h = "No co-host fits your request yet";
    const known = c && why && (mode === "remote" || Number.isInteger(on)) && (mode === "onsite" || Number.isInteger(far)) && (why === "area" || (on || 0) + (far || 0) > 0);
    if (!known) return [h, STAYS];
    if (mode === "either" && !on && !far) return [h, `No co-host on Pairhost works ${here} or remotely yet. ${STAYS}`];
    return [h, [on === null ? null : on ? groupWhy(on, c.onsite_help, here, why, w, jobs, mode) : nobodyLine(here), far ? groupWhy(far, c.remote_help, "remotely", why, w, jobs, mode) : far === null || on ? null : nobodyLine("remotely"), STAYS].filter(Boolean).join(" ")];
  }
  function shareWithCohostBlock(s) {
    const link = `${/^https?:$/.test(location.protocol) ? location.origin : "https://pairhost.co"}/cohosts`, where = s.place || "your area", remote = s.help_mode === "remote";
    const text = "Pairhost introduces short-term rental owners to co-hosts. Joining is free for co-hosts.";
    return el("section", { class: "note share-cohost", "aria-labelledby": "share-h" },
      el("h2", { id: "share-h" }, remote ? "Know a co-host who works remotely?" : `Know a co-host who works in ${where}?`),
      el("p", {}, "Send them this. It opens the page where co-hosts join, and says nothing about you or your request."),
      el("div", { class: "row-btns" }, copyTextBtn(link, "Copy the co-host link"),
        canShare() ? el("button", { class: "btn", type: "button", onclick: async () => { try { await navigator.share({ title: "Join Pairhost as a co-host", text, url: link }); } catch (_) { /* closed without sharing */ } } }, "Share it")
          : canOpenLinks() && el("a", { class: "btn", href: `mailto:?subject=${encodeURIComponent("Join Pairhost as a co-host")}&body=${encodeURIComponent(text + "\r\n\r\n" + link)}` }, "Email it")));
  }
  async function askCoverage(ask) {
    if (!cfg.supabaseUrl || navigator.onLine === false) return null;
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 6000);
    try { const session = S.user && sb ? (await sb.auth.getSession()).data.session : null;   // signed in: the function leaves the person's own co-host profile out of the count
      const r = await fetch(`${cfg.supabaseUrl}/functions/v1/request-coverage`, { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json", apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${session ? session.access_token : cfg.supabaseAnonKey}` }, body: JSON.stringify(ask) });
      const d = r.ok ? await r.json() : null; const ok = (k) => Number.isInteger(d[k]) && d[k] >= 0 && Number.isInteger(d[k + "_help"]) && d[k + "_help"] >= 0 && d[k + "_help"] <= d[k];
      return d && (ask.help_mode === "remote" || ok("onsite")) && (ask.help_mode === "onsite" || ok("remote")) ? d : null; }
    catch (_) { return null; } finally { clearTimeout(to); }
  }
  function coverageWords(c, mode, w, jobs) {
    jobs = jobList(jobs); const here = `on site in ${w.area}`, on = c.onsite, far = c.remote, kOn = mode === "remote" ? 0 : c.onsite_help, kFar = mode === "onsite" ? 0 : c.remote_help, k = kOn + kFar;
    const text = mode === "onsite" ? (on ? groupLine(on, kOn, here, jobs) : nobodyLine(here)) : mode === "remote" ? (far ? groupLine(far, kFar, "remotely", jobs) : nobodyLine("remotely"))
      : !on && !far ? `No co-host on Pairhost works ${here} or remotely yet.` : [on ? groupLine(on, kOn, here, jobs) : nobodyLine(here), far ? groupLine(far, kFar, "remotely", jobs, on ? "more" : "short") : null].filter(Boolean).join(" ");   // no one more works remotely: not said, because a co-host counted on site may work remotely too
    const town = w.town || "your town", which = k > 1 ? "which of them" : (on || 0) + (far || 0) > 1 ? "whether the one who does" : "whether that co-host", v = (one, many) => k === 1 ? one : many;
    if (k) return { text: `${text} After you send, Pairhost checks ${!kOn ? `${which} can take a home like yours` : !kFar ? (mode === "onsite" ? `${which} ${v("covers", "cover")} ${town} and can take a home like yours` : `${which} can take a home like yours`) : `which of them can take a home like yours, and who on site covers ${town}`}.` };
    const less = !(on || far) ? "" : jobs[0] === "Full management" ? " Asking for specific help instead of full management may fit more co-hosts." : jobs.length > 1 ? " Asking for less help may fit more co-hosts." : "";
    const either = mode === "onsite" && !jobs.includes("Cleaning and turnovers") ? "Also offer it to remote co-hosts" : mode === "remote" ? "Also offer it to co-hosts on site" : null;
    return { text, either, send: `${either ? "Or send your request as it is" : "You can send your request anyway"}: it stays open and is offered to a co-host as soon as one fits.${less}` };
  }
  function coverageLine(form) {
    const box = el("div", { class: "cover-line", role: "status" }); let key = "", timer = null, got = null, seq = 0;
    const read = () => { const o = readForm(form), place = String(o.place || "").trim(), region = String(o.region || "").trim(), country = String(o.country || "").trim(), jobs = [].concat(o.job || []);
      if (!country || (isUS(country) && !region) || place.length < 2 || /\d/.test(place) || !jobs.length || !o.help_mode || (o.help_mode === "remote" && jobs.includes("Cleaning and turnovers"))) return null;
      const w = placeWords(placeSent(place, region), country, region);
      return { mode: o.help_mode, jobs, where: w, ask: { country: isUS(country) ? "United States" : country, region: w.region, help_mode: o.help_mode, job: jobs } }; };
    const draw = (q) => { if (!q || !got || got.key !== JSON.stringify(q.ask)) return box.replaceChildren();
      const w = coverageWords(got.c, q.mode, q.where, q.jobs), sig = JSON.stringify(w); if (box.dataset.sig === sig && box.firstChild) return; box.dataset.sig = sig;
      box.replaceChildren(el("div", { class: "note", tabindex: "-1" }, el("p", {}, w.text),
        w.either ? el("div", { class: "row-btns" }, el("button", { class: "btn", type: "button", onclick: () => { const r = form.querySelector('input[name="help_mode"][value="either"]'); r.checked = true; r.dispatchEvent(new Event("input", { bubbles: true })); r.dispatchEvent(new Event("change", { bubbles: true })); r.focus({ preventScroll: true }); } }, w.either)) : null,
        w.send ? el("p", { class: "fine" }, w.send) : null)); };
    const upd = () => { const q = read(), k = q ? JSON.stringify(q.ask) : ""; draw(q); if (k === key) return; key = k; clearTimeout(timer); const mine = ++seq; if (!k) return;
      timer = setTimeout(async () => { const c = await askCoverage(q.ask); if (mine !== seq || !document.body.contains(form)) return; got = c ? { key: k, c } : null; draw(read()); }, 700); };
    form.addEventListener("input", upd); form.addEventListener("change", upd); setTimeout(upd, 0);
    return box;
  }
  const placeSent = (town, region) => region && town.split(",").pop().trim().toLowerCase() !== region.toLowerCase() ? `${town}, ${region}` : town;
  const COUNTRY_EG = { "United States": ["Town or city", "+1 212 555 0100"], "Canada": ["Mont-Tremblant, Quebec", "+1 819 555 0100"], "Mexico": ["Tulum, Quintana Roo", "+52 984 123 4567"],
    "Costa Rica": ["Tamarindo, Guanacaste", "+506 8312 3456"], "Dominican Republic": ["Cabarete, Puerto Plata", "+1 809 555 0100"], "Puerto Rico": ["Rincon, Puerto Rico", "+1 787 555 0100"],
    "Bahamas": ["Governor's Harbour, Eleuthera", "+1 242 555 0100"], "Colombia": ["Cartagena, Bolivar", "+57 300 123 4567"], "United Kingdom": ["Bath, Somerset", "+44 7700 900123"],
    "Ireland": ["Galway, County Galway", "+353 87 123 4567"], "Portugal": ["Lisbon, Lisboa", "+351 912 345 678"], "Spain": ["Malaga, Andalusia", "+34 612 345 678"],
    "France": ["Nice, Provence", "+33 6 12 34 56 78"], "Italy": ["Lucca, Tuscany", "+39 312 345 6789"], "Greece": ["Chania, Crete", "+30 691 234 5678"], "Croatia": ["Split, Dalmatia", "+385 91 234 5678"] };
  const langEg = () => { try { const dn = new Intl.DisplayNames(["en"], { type: "language" }); const l = [...new Set((navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"]).map((x) => String(x).split("-")[0]).filter(Boolean))].slice(0, 2).map((x) => dn.of(x)).filter(Boolean); return l.length ? l.join(", ") : "English"; } catch (_) { return "English"; } };
  const phoneEg = (c) => (COUNTRY_EG[String(c || "").trim()] || [])[1] || "";   // "" when there is no example for that country
  const countryEg = (c) => COUNTRY_EG[String(c || "").trim()] || ["Town or city", "+ country code and number"];
  const ISO = "AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CD CF CG CH CI CK CL CM CN CO CR CU CV CW CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW".split(" ");
  const COUNTRY_NAMES = (() => { let dn = null; try { dn = new Intl.DisplayNames(["en"], { type: "region" }); } catch (_) {}
    const fix = { US: "United States", GB: "United Kingdom", XK: "Kosovo", CN: "China", FK: "Falkland Islands (Islas Malvinas)", HK: "Hong Kong", MO: "Macao", PS: "Palestine" };   // Safari and some other browsers name these differently; the database's names (0058) stand
    const all = ISO.map((c) => [c, fix[c] || (dn && dn.of(c)) || c]).filter(([c, n]) => n && n !== c);
    return [all.find(([c]) => c === "US"), ...all.filter(([c]) => c !== "US").sort((a, b) => a[1].localeCompare(b[1]))]; })();
  const COUNTRIES = COUNTRY_NAMES.map(([, n]) => n);
  const US_STATES = ["Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "District of Columbia", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"];
  const isUS = (c) => /^(us|usa|u\.s\.a?\.?|united states( of america)?|america)$/i.test(String(c || "").trim());
  function placeFields(opts) {
    const o = opts || {}; const cur = isUS(o.country) ? "United States" : o.country || "";   // no country is filled in by guess: it is the chosen or saved one, else none
    const cSel = el("select", { name: o.countryName || "country", autocomplete: "country-name" },
      el("option", { value: "" }, "Choose"),
      ...(cur && !COUNTRIES.includes(cur) ? [el("option", { value: cur }, cur)] : []),
      ...COUNTRIES.map((n) => el("option", { value: n }, n)));
    cSel.value = cur || "";
    const st = el("select", { name: o.regionName || "region", "data-us": "1" }, el("option", { value: "" }, "Choose"), ...US_STATES.map((n) => el("option", { value: n }, n)));
    const rg = el("input", { name: o.regionName || "region", maxlength: 80, autocomplete: "address-level1", placeholder: "Region or state" });
    const stF = field("State", st), rgF = field(o.regionLabel || "Region or state", rg, o.regionHint);
    const set = (v) => { const t = String(v || "").trim(), us = isUS(cur), k = US_STATES.includes(t) ? t : US_ABBR[t.toUpperCase()] || ""; st.value = us ? k : ""; rg.value = us ? "" : t; };   // one box holds the place, the other is empty
    const sync = () => { const us = isUS(cSel.value); stF.hidden = !us; rgF.hidden = us; stF.style.display = us ? "" : "none"; rgF.style.display = us ? "none" : ""; st.disabled = !us; rg.disabled = us; };
    [cSel, st, rg].forEach((x) => x.setAttribute("aria-required", "true"));
    set(o.region || ""); cSel.addEventListener("change", sync); sync();
    return { country: field("Country", cSel), state: stF, region: rgF, cSel, sync, regionValue: () => (isUS(cSel.value) ? st.value : rg.value.trim()) };
  }
  const US_ABBR = { AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming" };
  const phoneOk = (v) => { const t = String(v || "").trim(); return /^[\d\s().+-]+$/.test(t) && !!anyPhone(t); };
  const JOBS = ["Full management", "Guest messaging", "Cleaning and turnovers", "Pricing", "Listing and photos"];
  const MODES = [["onsite", "On site", "Someone who works where the home is."], ["remote", "Remote", "Someone who works from anywhere, online."], ["either", "Either", "Offer it to both."]];
  const ICONS = {
    form: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h3.5"/>',
    eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 8.6 4.2 9.6 6.2a1.7 1.7 0 0 1 0 1.6 13.4 13.4 0 0 1-2.4 3.2M6.6 6.6C4.4 8 3 10.2 2.4 11.2a1.7 1.7 0 0 0 0 1.6C3.4 14.8 7 19 12 19a9.5 9.5 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    checkc: '<circle cx="12" cy="12" r="9"/><path d="M8 12.4l2.8 2.8L16 10"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
    either: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>',
    shield: '<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    inbox: '<path d="M4 13l2.5-7h11L20 13v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13h4.5l1 2h5l1-2H20"/>',
    star: '<path d="M12 3.5l2.6 5.2 5.7.8-4.1 4 1 5.7L12 16.5l-5.2 2.7 1-5.7-4.1-4 5.7-.8z"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    x: '<path d="M7 7l10 10M17 7L7 17"/>',
    owner: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    cohost: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7M3 12h18"/>',
    question: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.7M12 17.2h.01"/>',
    db: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  };
  const ico = (name, cls) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "1.7"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false"); if (cls) s.setAttribute("class", cls); s.innerHTML = ICONS[name] || ""; return s; };
  const seeRow = (yes, text) => el("li", { class: yes ? "y" : "n" }, ico(yes ? "checkc" : "lock"), el("span", {}, yes ? text : el("span", { class: "sr-only" }, "Not shown: "), yes ? null : text));
  const whoList = (k, icon, rows) => el("div", { class: "who" }, el("div", { class: "who-k" }, ico(icon), k), el("ul", { class: "fl" }, rows.map(([y, t]) => seeRow(y, t))));
  const reducedMotion = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { return false; } };
  const HOME_COPY = {"title": "Get up to three co-hosts to choose from · Pairhost", "desc": "Describe your short-term rental once. Co-hosts or property managers who fit can put themselves forward, up to three. Compare them without names. Free for owners.", "eyebrow": "For short-term rental owners", "h1": "Get up to three co-hosts to choose from.", "sub": "Say where your home is and what help you want. Co-hosts who fit can put themselves forward with their fee and experience. You choose whom to talk to, and no co-host gets your contact details until you do.", "free": "Free for owners. One short form, no account.", "young": "Pairhost is new. In many places no co-host has joined yet. Your request stays open and is offered to co-hosts as they join.", "door": "Do you run homes for owners?", "doorP": "Join free, from any country, on site or remote. No Airbnb rating needed.", "fact": "Airbnb says co-hosts typically charge 15 to 25% for ongoing support.", "qa": [{"id": "what", "q": "What does a co-host or property manager do?", "say": "Some or all of the work of running your rental. You choose which.", "rows": [["Full management", "One co-host does most or all of it: guests, cleaning, prices, repairs and the listing."], ["Guest messaging", "Answers enquiries and looks after guests before, during and after each stay."], ["Cleaning and turnovers", "Gets the home cleaned, restocked and ready between guests. This always needs someone on site."], ["Pricing", "Sets nightly prices and minimum stays, and changes them with the season."], ["Listing and photos", "Writes or reworks the listing and arranges the photos, for a new listing or one you already have."]], "p": ["These are the five kinds of help on the request form. Tick one or more."]}, {"id": "how", "q": "How does it work here?", "say": "You ask once. Co-hosts come forward. You choose.", "steps": [["Describe your home once", "Where it is, the help you want, on site or remote, and when. One short form, no account. You get a private link to your request page."], ["Co-hosts who fit can put themselves forward, up to three", "Pairhost offers your request to co-hosts who work where your home is, or remotely if you are open to that. Each has 24 hours to put themselves forward."], ["Compare them without names", "They appear on your request page with a letter instead of a name, like Co-host A, each with their fee, experience, the homes they run and the help they offer."], ["Choose whom to be introduced to", "Press Introduce me on a co-host. Only then do you see each other's names and contact details. You can choose more than one. You have 14 days from the first co-host coming forward, and your page shows the last day."]], "privH": "Who sees your details", "priv": ["Before you choose, co-hosts see the country (and the state, for a home in the United States), the bedrooms and what you ticked on the form. A co-host who works in your region also sees that region.", "They do not see your name, contact details, listing link, note or town.", "When you choose a co-host, that co-host sees your name, contact details, listing link, note and town, and you see who they are and how to reach them."], "p": ["Pairhost does not email or text you. Your request page is where you see what happens, so keep its link."]}, {"id": "cost", "q": "What does it cost me?", "say": "Nothing.", "p": ["Owners never pay Pairhost, and Pairhost takes no share of what you agree with your co-host.", "You agree a fee with the co-host you choose. Each card shows the co-host's usual fee, or says that they quote after seeing the home."]}, {"id": "where", "q": "Where does it work?", "say": "Any country. On site or remote.", "rows3": [["On site", "Offered to co-hosts who work where the home is: the same country and state or region."], ["Remote", "Offered to co-hosts who work online, from anywhere."], ["Either", "Offered to both. Cleaning and turnovers always need someone on site."]], "p": ["Your home can be listed on Airbnb, Vrbo, Booking.com or your own site, or not listed yet."]}, {"id": "new", "q": "How new is Pairhost?", "say": "New, and still small.", "p": ["Pairhost is a young marketplace. In many places no co-host has joined so far.", "If no co-host fits your request, your request page says so. The request stays open and is offered to co-hosts as they join.", "Asking is free and takes one short form."]}, {"id": "who", "q": "Who runs Pairhost, and what does it check?", "say": "Every profile is reviewed before it goes live.", "about": [["Who runs it", "Pairhost is run by Discovered In Travels in Pennsylvania, USA. Questions go to support@pairhost.co."], ["What the review looks at", "The co-host's name, their business and the place they say they work, and their public listing if the profile links to one. The question is whether they read as a real co-host for that area. A profile that promises income or occupancy does not go live."], ["What it does not do", "It is not a guarantee of anyone's work. Experience, homes, fees and the lines under \"They say\" are what each co-host entered, with fees rounded. Pairhost is not a party to what you agree with a co-host, so ask for references before you agree."]]}], "end": {"q": "Start with one short form", "say": "Describe your home once. See who comes forward."}};
  const JOIN_COPY = {"desc": "Join Pairhost free, from any country, on site or remote. No Airbnb rating or stay count needed. Requests that fit you are offered once your profile is approved.", "eyebrow": "For co-hosts", "sub": "Owners describe their home once. Requests that fit where and how you work are offered to you. Put yourself forward for free. The owner sees up to three co-hosts and chooses whom to talk to.", "rules": ["No Airbnb rating or stay count needed to join", "Work on site or fully remote", "Homes on Airbnb, Vrbo, Booking.com or the owner's own site", "Any country"], "fine": "Free to join. Every profile is reviewed before it goes live.", "qa": [{"id": "jl-why", "q": "Why join here when Airbnb has its own network?", "say": "For the co-hosts and the places that network leaves out.", "vs": [["Where", "any country.", "13 countries and territories."], ["To join", "a profile that passes review. No rating or stay count.", "an active Airbnb listing you host or co-host. In the past 12 months, either 10 stays or more, or at least 3 stays adding up to 100 nights or more. A guest rating of 4.8 or more, a cancellation rate under 3% and a verified identity. Other conditions apply."]], "p": ["On Pairhost you can work on site or fully remote, for homes on Airbnb, Vrbo, Booking.com or the owner's own site.", "Pairhost is new, so requests will be rare at first, and there may be none for a while. It makes no promise about how many you will be offered."]}, {"id": "jl-see", "q": "What do I see before I put myself forward?", "say": "The country, the size of the home and the help wanted. Not the owner.", "ticks": ["You see the country (and the state, for a home in the United States), the region when it is one you work in, the bedrooms, whether the home is listed, the help wanted, on site or remote, and when the owner wants to start.", "You do not see the owner's name, contact details, listing link, note or town until the owner chooses you.", "The owner sees you with a letter instead of your name, like Co-host A: on site or remote, the country where you work on site (with the state or region only if it is a US state or the one they gave), the help you offer, your years, the homes you run, your usual fee, any reviews from owners introduced through Pairhost, and up to three lines you pick from a list.", "You have 24 hours to put yourself forward or pass, and you may ask the owner one question from a fixed list."]}, {"id": "jl-cost", "q": "What does it cost?", "say": "Free to join. Free to put yourself forward.", "p": ["Joining is free. A co-host pays only for a request they are chosen for, never to join or to be offered one.", "During prelaunch every request is free. The price will be published before any charge.", "There are 10 founding places per market (a state or region of a country, and one pool for remote co-hosts), 100 in all. A founding co-host joins with a founding code and, once approved, pays nothing when an owner chooses them for 12 months, and is offered requests that fit before other co-hosts. You do not need a code to join."]}, {"id": "jl-check", "q": "What does Pairhost check before approving a profile?", "say": "That you read as a real co-host where you say you work.", "ticks": ["The review looks at your name, your business and the place you say you work, and at your public listing if your profile links to one.", "Being new is fine. No rating, review count or number of homes is needed.", "A profile does not go live if it promises income or occupancy, or if the business already has a profile.", "Your services, experience, homes and fee are shown to owners as what you entered, with the fee rounded, and owners are told so."], "p": ["Your dashboard shows the result. Pairhost sends no email or text about it, so sign in to look."]}], "form": "Join in one form"};
  const SRC = { fee: "https://www.airbnb.com/host/co-hosts", req: "https://www.airbnb.com/help/article/3727", where: "https://www.airbnb.com/help/article/3378" };
  const extLink = (href, text) => el("a", { href, target: "_blank", rel: "noopener" }, text);
  const dlist = (cls, rows) => el("dl", { class: cls }, rows.map(([k, ...v]) => el("div", {}, el("dt", {}, k), v.map((x) => el("dd", {}, x)))));
  function qaSec(s, ...extra) {
    const id = s.id + "-h";
    return el("section", { class: "qa", "data-qa": s.id, "aria-labelledby": id }, el("div", { class: "qa-grid" }, el("h2", { class: "q", id }, s.q), el("div", { class: "a" },
      s.say ? el("p", { class: "say" }, s.say) : null,
      s.rows ? dlist("svc", s.rows) : null,
      s.rows3 ? dlist("modes3", s.rows3) : null,
      s.steps ? el("ol", { class: "steps" }, s.steps.map(([h, p]) => el("li", {}, el("h3", {}, h), el("p", {}, p)))) : null,
      s.priv ? el("div", { class: "note priv" }, el("h3", {}, s.privH), el("ul", {}, s.priv.map((t) => el("li", {}, t))), el("p", { class: "fine" }, "More on who sees what, and when, is in ", el("a", { href: "/help" }, "Help"), ".")) : null,
      s.about ? dlist("about", s.about) : null,
      s.vs ? dlist("vs", s.vs.map(([k, a, b]) => [k, [el("b", {}, "Pairhost: "), a], [el("b", {}, "Airbnb's Co-Host Network: "), b]])) : null,
      s.ticks ? el("ul", { class: "ticks" }, s.ticks.map((t) => el("li", {}, t))) : null,
      (s.p || []).map((t) => el("p", {}, t)),
      ...extra)));
  }
  function choosingSample() {
    const K = ["Fee", "Experience", "Homes run now", "Works", "They say"];
    const C = [["A", "15 to 20 percent of revenue", "6 years", "4 homes", "On site where your home is", "Can visit the home in person"],
      ["B", "10 percent of revenue", "2 years", "11 homes", "Remote", "Sends a weekly owner report"],
      ["C", "Quotes after seeing the home", "Less than a year", "None yet", "On site where your home is", "Open to a trial month"]];
    return el("figure", { class: "cmp", "aria-label": "Example of a request page with three co-hosts to choose from" },
      el("div", { class: "cmp-top" }, el("span", { class: "cmp-k" }, "Your request page"), el("span", { class: "tag-example" }, "Example")),
      el("p", { class: "cmp-h" }, "3 co-hosts are ready for you to choose from"),
      el("p", { class: "cmp-req" }, "3 bedroom home. Guest messaging and pricing, on site or remote."),
      el("ul", { class: "cmp-cols" }, C.map(([l, ...v]) => el("li", { class: "cmp-col" },
        el("span", { class: "ltr", "aria-hidden": "true" }, l),
        el("p", { class: "cmp-name" }, "Co-host " + l),
        el("dl", {}, K.map((k, i) => el("div", {}, el("dt", {}, k), el("dd", {}, v[i]))))))),
      el("figcaption", {}, "An example, not real co-hosts. On a real request page Pairhost has approved each profile; experience, homes, fees and the lines under \"They say\" are what each co-host entered, with fees rounded. How many come forward depends on who has joined for your area. On your own page you press Introduce me on a co-host you want to talk to."));
  }
  function requestSample() {
    return el("figure", { class: "jl-sample", "aria-label": "Example of a request offered to a co-host" },
      el("div", { class: "cmp-top" }, el("span", { class: "cmp-k" }, "On your dashboard"), el("span", { class: "tag-example" }, "Example")),
      el("div", { class: "post lead-card" },
        el("div", { class: "top" }, el("p", { class: "lc-t" }, "3 bedroom home where you work"), el("span", { class: "m" }, "19 h left")),
        el("div", { class: "pills" }, ["already listed", "Pricing", "start: within 3 months", "on site or remote"].map((t) => el("span", { class: "pill" }, t))),
        el("p", { class: "lc-why" }, "Why it was offered to you: The home is in the area you work, and you cover pricing."),
        el("p", { class: "locked" }, ico("lock"), "The owner's name, contact details, listing link, note and exact town are shared only if the owner chooses you.")),
      el("figcaption", {}, "An example, not a real request. On a real one you press Put me forward or Pass within 24 hours."));
  }
  function viewHome() {
    const H = HOME_COPY;
    setMeta(H.title, H.desc, "/");
    const n = myRequests().length;
    const find = () => el("a", { class: "btn primary lg btn-arrow", href: "/request" }, "Find a co-host");
    const src = el("p", { class: "src" }, H.fact, " ", el("span", { class: "fine" }, "Source: ", extLink(SRC.fee, "airbnb.com/host/co-hosts"), ", read 21 December 2026."));
    return el("div", { class: "home" },
      el("section", { class: "hm-hero", "aria-labelledby": "home-h1" }, el("div", { class: "wrap hm-hero-grid" },
        el("div", { class: "hm-copy" },
          el("p", { class: "eyebrow" }, H.eyebrow),
          el("h1", { id: "home-h1" }, H.h1),
          el("p", { class: "sub" }, H.sub),
          el("div", { class: "hm-cta" }, find(), n ? el("a", { class: "btn lg", href: "/requests" }, n > 1 ? `Your requests (${n})` : "Your request") : null),
          el("p", { class: "fine hm-free" }, H.free), el("p", { class: "hm-young" }, H.young),
          el("p", { class: "hm-door" }, H.door + " ", el("a", { href: "/cohosts" }, "Join as a co-host"))),
        choosingSample())),
      el("div", { class: "wrap" }, H.qa.filter((s) => s.id !== "cost" || !isIOSShell()).map((s) => qaSec(s, s.id === "cost" ? src : null))),
      el("section", { class: "hm-end", "aria-labelledby": "end-h" }, el("div", { class: "wrap" },
        el("div", { class: "hm-end-card" }, el("h2", { class: "q", id: "end-h" }, H.end.q), el("p", { class: "say" }, H.end.say), el("div", { class: "hm-cta" }, find()),
          el("p", { class: "fine" }, H.free + " More answers in ", el("a", { href: "/help" }, "Help"), ".")),
        el("a", { class: "hm-codoor", href: "/cohosts" }, el("span", {}, el("b", {}, H.door), " " + H.doorP), el("span", { class: "btn btn-arrow" }, "Join as a co-host")))));
  }
  function costsGrid() {
    return el("div", { class: "costs" },
      el("div", { class: "cost" }, el("div", { class: "who-k" }, ico("owner"), "Owners"), el("div", { class: "big" }, "Free"), el("p", {}, "Owners never pay Pairhost, and Pairhost takes no share of what you agree with your co-host.")),
      el("div", { class: "cost" }, el("div", { class: "who-k" }, ico("cohost"), "Co-hosts"), el("div", { class: "big" }, "Pay per request chosen"), el("p", {}, "Joining is free. A co-host pays only for a request they are chosen for, never to join or to be offered one.")),
      el("div", { class: "cost hl" }, el("div", { class: "who-k" }, ico("star"), "Prelaunch"), el("div", { class: "big" }, "Every request is free"), el("p", {}, "The price will be published before any charge.")));
  }
  function viewRequestForm() {
    setMeta("Find a co-host for your short-term rental · Pairhost", "One short form, no account. Say where your home is and the help you want. Co-hosts who fit are offered it without your name or contact details.", "/request");
    funnel("request_view");
    const err = formErr();
    const form = wizardForm(); form.noValidate = true;
    const pf = placeFields({ regionName: "region" });
    const radioRow = (name, items, sel) => el("div", { class: "checks" }, items.map(([v, l, h]) => el("label", {}, el("input", { type: "radio", name, value: v, checked: sel === v }), el("span", {}, l, h ? el("small", { class: "hint", style: "display:block" }, h) : null))));
    form.append(
      el("h2", { class: "form-sec" }, "Where is the home?"),
      el("div", { class: "two" }, pf.country, pf.state, pf.region),
      field("Town or city", el("input", { name: "place", required: true, maxlength: 80, autocomplete: "address-level2", placeholder: "Town or city" }), "No street address. Until you choose a co-host, no co-host sees the town: they see the country, the state for a home in the United States, and your region only if they work there."),
      el("div", { class: "two" }, field("Bedrooms", el("select", { name: "bedrooms", required: true }, el("option", { value: "" }, "Choose"), el("option", { value: "0" }, "Studio"), ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => el("option", { value: String(n) }, n === 10 ? "10 or more" : String(n))))),
        field("Listed yet?", el("select", { name: "status", required: true }, el("option", { value: "" }, "Choose"), el("option", { value: "Listed" }, "Listed on Airbnb, Vrbo or similar"), el("option", { value: "Not listed yet" }, "Not listed yet")))),
      el("p", { class: "fine req-guide" }, "Not listed yet? Read ", el("a", { href: "/guides/who-should-own-the-airbnb-listing" }, "who should own the listing"), " before anyone creates it. Your answers stay on this form."),
      el("h2", { class: "form-sec" }, "What help do you want?"),
      el("p", { class: "hint", style: "margin:0 0 8px" }, "Tick all that apply. Full management goes to co-hosts who handle most of the running of a home."),
      el("div", { class: "checks" }, JOBS.map((j) => el("label", {}, el("input", { type: "checkbox", name: "job", value: j }), el("span", {}, j)))),
      el("h2", { class: "form-sec" }, "On site or remote?"),
      radioRow("help_mode", MODES, ""), coverageLine(form),
      field("When do you want to start?", el("select", { name: "start", required: true }, el("option", { value: "" }, "Choose"), ...["As soon as possible", "Within 3 months", "Later this year", "Just exploring"].map((x) => el("option", { value: x }, x)))),
      el("h2", { class: "form-sec" }, "How a co-host you choose can reach you"),
      el("div", { class: "two" }, field("Your name", el("input", { name: "name", required: true, autocomplete: "name", maxlength: 80 })),
        field("Email or mobile", el("input", { name: "contact", required: true, autocomplete: "off", maxlength: 120, placeholder: "you@example.com" }), "So a co-host you choose can reach you. Shared only with that co-host. A mobile number works too, with its country code.")),
      field("Listing link (optional)", el("input", { name: "link", type: "url", inputmode: "url", maxlength: 500, placeholder: "https://www.airbnb.com/rooms/..." }), "Shared only with a co-host you choose."),
      field("Anything else? (optional)", el("textarea", { name: "note", rows: 3, maxlength: 600, placeholder: "Pets allowed, you live far away..." }), "A co-host sees this note only if you choose them. Before that they see the fixed answers above."),
      el("div", { class: "hp-field", "aria-hidden": "true" }, el("label", {}, "Website", el("input", { name: "website", tabindex: "-1", autocomplete: "off" }))),
      el("p", { class: "fine", style: "text-align:left" }, "If you already have a co-host, they may be offered this request too. They see only the fixed facts, never your name, contact details, town, listing link or note unless you choose them."),
      err, el("button", { class: "btn primary lg", type: "submit" }, "Send my request"),
      el("p", { class: "fine", style: "text-align:left;margin-top:8px" }, "Free. Owners never pay Pairhost. You follow your request on a private page. Right after you send it, that page shows how to keep its link." + (mailOn() ? "" : " Pairhost sends no email or text about it yet, so keep that link.")));
    const cIn = pf.cSel, kIn = form.querySelector("input[name=contact]");
    const kHint = kIn.parentElement.querySelector(".hint"), kHint0 = kHint ? kHint.textContent : "";
    const egs = () => { if (kHint) kHint.textContent = !COUNTRY_EG[cIn.value] ? kHint0 : kHint0.replace(/with its country code\.$/, `with its country code, like ${countryEg(cIn.value)[1]}.`); };  // the phone example in the visitor's country format sits in the hint, not the placeholder (v218)
    cIn.addEventListener("change", egs);
    const DRAFT = "ph_request_draft";
    const saveDraft = () => { try { const o = readForm(form); delete o.website; sessionStorage.setItem(DRAFT, JSON.stringify(o)); } catch (_) {} };
    try { const d = JSON.parse(sessionStorage.getItem(DRAFT) || "null"); if (d) for (const [k, v] of Object.entries(d)) form.querySelectorAll(`[name="${k}"]`).forEach((f) => { if (f.type === "checkbox" || f.type === "radio") f.checked = [].concat(v).includes(f.value); else f.value = v; }); } catch (_) {}
    { const us = isUS(pf.cSel.value); form.querySelectorAll('[name="region"]').forEach((f) => { if ((f.tagName === "SELECT") !== us) f.value = ""; }); }   // a US state never waits in the region box for another country
    pf.sync(); egs(); applyInputHints(form); nameGroups(form, ["job", "help_mode"]); form.addEventListener("input", saveDraft); form.addEventListener("change", saveDraft);
    const check = (o) => {
      const place = String(o.place || "").trim(), country = String(o.country || "").trim(), E = [];
      if (!country) E.push(["Choose the country the home is in.", "country"]);
      else if (!String(o.region || "").trim()) E.push([isUS(country) ? "Choose the state the home is in." : "Type the region or state the home is in.", "region"]);
      if (place.length < 2) E.push(["Type the town or city the home is in.", "place"]);
      else if (/\d/.test(place)) E.push(["Leave out the street address and numbers. The town or city is enough.", "place"]);
      if (o.bedrooms === "" || o.bedrooms == null) E.push(["Choose the number of bedrooms.", "bedrooms"]);
      if (!o.status) E.push(["Say whether the home is listed yet.", "status"]);
      const jobs = [].concat(o.job || []);
      if (!jobs.length) E.push(["Tick the help you want (one or more).", "job"]);
      if (!o.help_mode) E.push(["Choose on site, remote or either.", "help_mode"]);
      else if (jobs.includes("Cleaning and turnovers") && o.help_mode === "remote") E.push(["Cleaning and turnovers need someone on site. Choose On site or Either.", "help_mode"]);
      if (!o.start) E.push(["Choose when you want to start.", "start"]);
      if (String(o.name || "").trim().length < 2) E.push(["Type your name.", "name"]);
      if (!contactOf(o.contact)) { const num = phoneEg(o.country);   // the example fits the country of the home, like the one in the box
        E.push([/@/.test(String(o.contact || "")) || !/\p{Nd}/u.test(String(o.contact || "")) ? (num ? `Type an email address, or a mobile number with its country code, like ${num}.` : "Type an email address, like you@example.com, or a mobile number that starts with + and its country code.") : phoneMsg(o.contact, num), "contact"]); }
      { const L = normLink(o.link); if (L.error) E.push([L.error, "link"]); }
      return E.length ? E : null;
    };
    const validate = liveCheck(form, err, check);
    let sentTries = [];   // sends from this page that got no answer: { t, said }, said being the answers as they were
    let shownAt = Date.now(); // a person needs more than a few seconds for this form; a script does not (M4, with the database limit)
    form.onsubmit = async (e) => {
      e.preventDefault(); const b = form.querySelector("button[type=submit]");
      if (b.disabled || !validate()) return;
      const o = readForm(form);
      if (String(o.website || "").trim()) { wrap.replaceChildren(el("div", { class: "success" }, el("h1", {}, "Request saved"))); return; }
      if (Date.now() - shownAt < 4000) { shownAt = 0; return showErr(err, "That was very quick. Check your answers, then press Send my request again."); }
      const region = String(o.region || "").trim(), country = String(o.country || "").trim(), c = contactOf(o.contact);
      const typed = String(o.place || "").trim(), place = placeSent(typed, region);
      if (!sb) return showErr(err, "We could not reach Pairhost. Check your connection and try again.");
      b.disabled = true; b.textContent = "Sending...";
      const us = isUS(country);
      const town = us && region === "Pennsylvania" ? POCONOS_TOWN(typed) : null;
      const token = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, "0")).join("");
      const meta = { ...mkMeta({}), kind: "quote_request", from: "request", status_token: token, place: town ? town.name : place, region: region || null, country: us ? "United States" : country, country_code: codeOfCountry(country), help_mode: o.help_mode, name: String(o.name).trim(),
        phone: c.kind === "phone" ? c.value : null, bedrooms: +o.bedrooms, link: normLink(o.link).value || null, note: String(o.note || "").trim() || null, card: { job: [].concat(o.job || []).join(", "), status: o.status, start: o.start } };
      const said = JSON.stringify(o), placeShown = withCountry(town ? town.name + ", Pennsylvania" : place, us ? "United States" : country), key = reqKey(o.contact, town ? town.name : place, us ? "United States" : country, o.job);
      let saved = null; for (const x of sentTries.filter((y) => y.said === said)) if (await isSaved(x.t)) { saved = x.t; break; }
      if (!saved) {
        const { error } = await sb.from("waitlist").insert({ email: c.kind === "email" ? c.value : "", side: `Owner request, ${o.bedrooms} BR`, town_slug: town ? town.slug : null, source: "request", meta });
        if (error) {
          const lost = ["net", "slow", "raw"].includes(errKind(error.message)); if (lost) { keepTry(token, placeShown, key); sentTries.push({ t: token, said }); }
          if (!lost || !(await isSaved(token))) { b.disabled = false; b.textContent = "Send my request"; refocus(b); return showErr(err, saveFailText("Your request", error, "Sending the same request twice does not ask co-hosts twice.")); }
        }
        saved = token;
      }
      track("quote_submit", { mode: o.help_mode }); funnel("request_submit");
      try { sessionStorage.removeItem(DRAFT); } catch (_) {}
      sentWith = { t: saved, email: c.kind === "email" ? c.value : "" };
      rememberRequest(saved, placeShown, key);
      history.replaceState({}, "", statusHref(saved)); go(statusHref(saved) + "&saved=1");
    };
    form.classList.add("numbered");
    const bar = formProgress(form, [{ fields: ["country", "region", "place", "bedrooms", "status"] }, { fields: ["job"] }, { fields: ["help_mode", "start"] }, { fields: ["name", "contact", "link"] }], check);
    const wrap = el("div", { class: "wrap request1" },
      el("header", { class: "lhead" }, el("p", { class: "eyebrow" }, "For owners · free"), el("h1", {}, "Find a co-host"), el("p", { class: "sub" }, "One short form, no account. Co-hosts who fit are offered your request without your name or contact details.")),
      el("div", { class: "req-layout" }, requestAside(), el("div", { class: "req-main" }, bar, form)));  // aside first in the DOM so Tab order matches the phone layout; CSS puts it on the right on wide screens (v218)
    return wrap;
  }
  function reqStateLine(t, heading) {
    const line = el("p", { class: "req-state fine", style: "text-align:left;margin:0 0 10px" }, "Checking where it stands\u2026");
    if (!sb || !TOKEN_RE.test(t)) { line.textContent = ""; return line; }
    const failed = () => line.replaceChildren("Could not check where it stands. Your request is not affected. ", linkBtn("Try again", () => line.replaceWith(reqStateLine(t, heading))));
    sb.rpc("lead_status", { p_token: t }).then(async ({ data: s, error }) => {
      if (error) return failed();
      const clk = s && s.state === "closed" ? (await leadClock(t)).data : null;   // who closed it (0070)
      if (!s) return (line.textContent = "Not found. The link may be wrong.");
      if (heading && s.place) heading.textContent = withCountry(s.place, s.country);
      const acc = (s.accepted_cohosts || []).length ? s.accepted_cohosts[0] : null;
      const help = s.job ? `${String(s.job).charAt(0).toUpperCase()}${String(s.job).slice(1)}` : "";
      const nr = (+s.forward || 0) + (+s.picked || 0);
      const st = acc ? `Introduced to ${s.accepted_cohosts.length > 1 ? pl(s.accepted_cohosts.length, "co-host", "co-hosts") : acc.name || "a co-host"}` : s.state === "closed" ? (!(clk && clk.closed_by_owner === false) ? (clk && clk.closed_by_owner ? "Closed by you" : "Closed") : s.unchosen ? "Closed: no co-host was chosen in time" : "Closed: no co-host is waiting for your choice") : nr > 0 ? `${pl(nr, "co-host is", "co-hosts are")} ready for you to choose from` : s.open_offers > 0 ? `Offered to ${s.open_offers} co-host${s.open_offers === 1 ? "" : "s"}, none waiting for your choice` : s.offered > 0 ? "Still open" : s.fit_count === 0 ? "Waiting for a co-host who fits" : "Saved";
      line.replaceChildren(el("span", { class: "chip" + (acc ? " ok" : "") }, st), help ? ` ${help}` : "", s.bedrooms != null ? `, ${s.bedrooms === 0 ? "studio" : s.bedrooms + " bedroom" + (s.bedrooms === 1 ? "" : "s")}` : "");
    }).catch(failed);
    return line;
  }
  function viewRequests() {
    noindex(); setMeta("Your requests · Pairhost", "Requests sent from this device.", "/requests");
    const list = myRequests(); if (requestTries().length) settleTries().then((n) => { if (n && curPath() === "/requests") rerender(); });
    const wrap = el("div", { class: "wrap board", style: "max-width:720px" }, el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, "Your requests"), el("p", {}, "Requests you sent from this device. Each one has its own private link."))));
    if (!list.length) { wrap.append(el("div", { class: "empty empty2" }, el("h3", { "aria-level": "2" }, "No requests on this device"), el("p", {}, "A request you send is kept here, and so is any request page you open from its link."), el("a", { class: "btn primary", href: "/request" }, "Find a co-host"))); return wrap; }
    list.forEach((r) => { const h3 = el("h3", { style: "margin:0 0 4px", "aria-level": "2" }, r.place || "Your request"); const card = el("div", { class: "tile req-saved" }, h3, r.at ? el("p", { class: "fine", style: "text-align:left;margin:0 0 10px" }, "Sent " + new Date(r.at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })) : el("p", { class: "fine", style: "text-align:left;margin:0 0 10px" }, "Opened on this device"),
      reqStateLine(r.t, h3),
      el("div", { class: "row-btns" }, el("a", { class: "btn primary", href: statusHref(r.t) }, "Open"), copyLinkBtn(r.t), el("button", { class: "btn", type: "button", onclick: () => { if (!confirm("Remove this request from this device? Without its link you cannot open the request again, so copy the link first if you still need it.")) return; forgetRequest(r.t); card.remove(); if (!myRequests().length) render(false, true); } }, "Remove from this device")));
      wrap.append(card); });
    wrap.append(el("p", { class: "fine", style: "text-align:left;margin-top:16px" }, "Removing a request here only forgets the link on this device. The request itself does not change, and the link still works if you saved it elsewhere."), el("p", {}, el("a", { class: "btn", href: "/request" }, "Send another request")));
    return wrap;
  }
  const REPEAT_SAME = "You already sent this request. This is where it stands.";
  const OWNER_CHANGED_LINE = "The owner changed this request after it was offered to you, and it may no longer match what you take.";
  const CHANGE_WORDS = { bedrooms: "bedrooms", listed: "whether it is listed yet", help_mode: "on site or remote", start_when: "when you want to start", name: "your name", link: "your listing link", note: "your note", bathrooms: "bathrooms", sleeps: "how many it sleeps", home_type: "the type of home", features: "the features", rating_band: "your rating" };
  const changedList = (keys) => [...new Set((keys || []).map((k) => CHANGE_WORDS[k] || "details"))];
  const joinWords = (w) => w.length < 3 ? w.join(" and ") : w.slice(0, -1).join(", ") + ", and " + w[w.length - 1];
  const changedWords = (keys) => joinWords(changedList(keys));  // names every change; the status page puts more than three in a short list instead (below)
  const repeatText = (r) => r && r.updated ? (changedList(r.changed).length > 3 ? { text: "You already sent this request, so we updated it with what you changed. This is where it stands.", items: changedList(r.changed) } : `You already sent this request, so we updated it with what you changed: ${changedWords(r.changed)}. This is where it stands.`)
    : r && r.reason === "accepted" ? "You already sent this request and you chose a co-host, so it was not changed. Tell them what changed when you talk."
    : r && r.reason === "closed" ? "You already sent this request and it is closed, so it was not changed. You can send a new request at any time." : REPEAT_SAME;
  const sayLive = (msg) => { let n = document.getElementById("sr-live"); if (!n) { n = el("p", { id: "sr-live", class: "sr-only", role: "status" }); document.body.append(n); } n.textContent = msg; };
  let refreshNow = () => {};
  const closedByOwnerText = (k) => k && k.closed_by_owner ? ["You closed this request", "It is no longer offered to anyone, and no co-host was given your name or contact details. You can send a new request at any time."] : ["This request is closed", "It is no longer offered to co-hosts. You can send a new request at any time."];
  const ownerAct = async (token, wrap, fn, btns, err, note, fast) => { const free = () => { btns.forEach((b) => { b.disabled = false; }); btns[0].classList.remove("is-loading"); refocus(btns[0]); };
    btns.forEach((b) => { b.disabled = true; }); btns[0].classList.add("is-loading"); err.hidden = true;
    const off = offlineMsg(); if (off) { free(); err.textContent = off; err.hidden = false; return; }
    const { data, error } = await sb.rpc(fn, { p_token: token });
    if (error) { free(); err.textContent = /Link not found/.test(String(error.message || "")) ? "We could not find that request. Check the link you saved." : actErr(error); err.hidden = false; return; }
    if (document.body.contains(wrap)) { try { history.replaceState({}, "", statusHref(token)); } catch (_) {} }
    const w = await viewRequest(token, undefined, data && data.updated ? note : undefined, fast && data && data.updated ? Date.now() + 60000 : undefined); if (!document.body.contains(wrap)) return;
    wrap.replaceWith(w); const h = w.querySelector("h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } };
  const DELETE_LINE = "To have this request deleted, write to support@pairhost.co.";
  function closeRequestBlock(token, s, introduced, wrap) {
    const fine = (t) => el("p", { class: "fine", style: "text-align:left;margin:12px 0 0" }, t);
    if (s.state === "closed" || s.state === "credited") return fine("Closing a request does not delete it. " + DELETE_LINE);
    if (introduced) return fine(DELETE_LINE);   // after an introduction the request ends by itself, and closing it could not take back the details already shared
    const err = el("p", { class: "inline-msg err form-msg", role: "alert", hidden: true }), box = el("div", { class: "close-request" });
    const open = el("button", { class: "btn", type: "button", onclick: () => { open.hidden = true; box.insertBefore(panel, box.lastChild); panel.focus(); panel.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" }); } }, "Close my request");
    const yes = el("button", { class: "btn primary", type: "button", onclick: () => ownerAct(token, wrap, "lead_close", [yes, no], err) }, "Yes, close it"), no = el("button", { class: "btn", type: "button", onclick: () => { panel.remove(); err.hidden = true; open.hidden = false; open.focus(); } }, "Keep it open");
    const panel = el("div", { class: "pick-confirm", role: "group", "aria-labelledby": "close-h", tabindex: "-1" }, el("p", { class: "pc-hd", id: "close-h" }, "Close this request?"),
      el("p", {}, (+s.offered ? "Co-hosts who put themselves forward, or still have it open, see that it closed. " : "") + "No co-host sees your name or contact details."), el("p", {}, "A closed request cannot be reopened. You can send a new request at any time."), err, el("div", { class: "row-btns" }, yes, no));
    box.append(open, fine("Closing does not delete the request. " + DELETE_LINE)); return box;
  }
  function openToRemoteBlock(token, s, done, wrap) {
    if (done || !["new", "offered", "open"].includes(s.state) || (s.help_mode || "onsite") !== "onsite" || s.fit_count == null || s.fit_count > 2 || jobList(s.job).includes("Cleaning and turnovers")) return null;
    const err = el("p", { class: "inline-msg err form-msg", role: "alert", hidden: true }), b = el("button", { class: "btn", type: "button", onclick: () => ownerAct(token, wrap, "lead_open_to_remote", [b], err, "Your request is now open to co-hosts who work remotely too.", true) }, "Also offer this to co-hosts who work remotely");
    return el("section", { class: "note open-remote", "aria-labelledby": "remote-h" }, el("h2", { id: "remote-h" }, "Open to remote help?"), el("p", {}, "You asked for help on site only. Co-hosts who work remotely can be offered your request too. You cannot change it back to on site only on this page."), err, el("div", { class: "row-btns" }, b));
  }
  const leadClock = (token) => Promise.race([sb.rpc("lead_clock", { p_token: token }).then((r) => ({ data: r.error ? null : r.data }), () => ({ data: null })), new Promise((r) => setTimeout(() => r({ data: null }), 4000))]);
  async function viewRequest(token, answered, repeatNote, deadline) {
    if (!token) return viewRequestForm();
    let refreshNow = () => {};   // this page's own: a refresh builds a page it may throw away, and that one must not take this over
    { const t = String(token).trim().toLowerCase().replace(/[.,;:!?)\]>]+$/, ""); if (TOKEN_RE.test(t)) token = t; }  // a link pasted in capitals or with a full stop after it still opens
    setMeta("Your request · Pairhost", "Where your co-host request stands.", "/request"); const m = document.head.querySelector('meta[name="robots"]') || document.head.appendChild(Object.assign(document.createElement("meta"), { name: "robots" })); m.content = "noindex";
    const wrap = el("div", { class: "wrap board", style: "max-width:720px" }, el("p", { class: "eyebrow" }, "Your request"));
    const justSaved = new URLSearchParams(location.search).get("saved") === "1" && TOKEN_RE.test(token);
    const [{ data: s, error: e1s }, { data: due }, { data: cand, error: e2 }, { data: clock }] = sb ? await Promise.all([sb.rpc("lead_status", { p_token: token }), sb.rpc("lead_review_due", { p_token: token }), sb.rpc("lead_candidates", { p_token: token }), leadClock(token)]) : [{ data: null, error: { message: "Failed to fetch" } }, { data: [] }, { data: [] }, { data: null }];   // v219: no app client (the page came from the cache, offline) is "could not be reached", never "not found"
    const e1 = e1s || (s && e2 ? e2 : null);   // v220: the co-host cards come from a second call; if it fails the page says so instead of showing none
    const loadFailed = (er) => { const k = errKind(er.message); if (k === "raw") reportRaw(er.message);
      wrap.append(el("div", { class: "empty empty2", "data-load-error": "1" }, el("h1", { style: "font-size:24px;margin:0 0 8px" }, "Your request could not be loaded"),
        el("p", {}, (k === "net" ? "Pairhost could not be reached. Check your connection, then try again." : k === "slow" ? "Pairhost is taking longer than expected to answer. Try again in a moment." : k === "rate" ? "There were too many tries just now. Wait a minute, then try again." : "Pairhost could not load this page just now. Try again in a minute.") + " Your request is not affected."),
        el("button", { class: "btn primary", type: "button", onclick: () => location.reload() }, "Try again"))); return wrap; };
    if (e1) return loadFailed(e1);
    if (!s && sb && TOKEN_RE.test(token)) {
      const { data: rp, error: rpe } = await sb.rpc("lead_repeat_check", { p_token: token });
      if (rpe) return loadFailed(rpe);
      if (rp && rp.repeat) {
        const mine = myRequests().find((x) => x.t === token), horizon = Date.now() - 25 * 36e5;
        const cands = [rp.earlier_token, ...(mine && mine.k ? [...myRequests(), ...requestTries()].filter((x) => x.k === mine.k && x.t !== token && x.at && x.at > horizon).map((x) => x.t) : [])].filter((t) => t && TOKEN_RE.test(t) && t !== token);
        forgetRequest(token);
        for (const t of cands) { const { data: es, error: ese } = await sb.rpc("lead_status", { p_token: t }); if (ese) return loadFailed(ese); if (es) { try { history.replaceState({}, "", statusHref(t)); } catch (_) {}
          const { data: ap, error: ae } = await sb.rpc("lead_repeat_apply", { p_earlier_token: t, p_repeat_token: token });
          return viewRequest(t, answered, ae ? REPEAT_SAME + " We could not save what you changed just now. Send the request again to try once more." : repeatText(ap), ap && ap.updated ? Date.now() + 60000 : undefined); } }
        wrap.append(emptyCard("You already sent this request", "We did not send it again, so co-hosts are not asked twice. Anything you changed this time was not saved. Open the link you saved when you sent it to see where it stands. Lost the link? Write to support@pairhost.co.", ["Back to home", "/"], null, "h1")); return wrap;
      }
    }
    if (!s) { wrap.append(emptyCard("We could not find that request", "Check the link you saved. If it is right and this still shows, write to support@pairhost.co. You can also send a new request.", ["Find a co-host", "/request"], null, "h1")); return wrap; }
    const sent = new Date(s.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    const where = s.place || (s.town_slug ? HM.townName(s.town_slug) : "your area");
    rememberRequest(token, where === "your area" ? "" : withCountry(where, s.country));
    const mode = { onsite: "On site", remote: "Remote", either: "Either: on site or remote" }[s.help_mode || "onsite"];
    const cap = (v) => { const t = String(v == null ? "" : v).trim(); return t ? t[0].toUpperCase() + t.slice(1) : ""; };
    const acc = Array.isArray(s.accepted_cohosts) ? s.accepted_cohosts : [];
    const oq = s.open_questions || [];
    const cards = Array.isArray(cand) ? cand : [], label = new Map(cards.map((c) => [c.offer_id, c.label]));
    const ready = cards.filter((c) => c.state === "forward" || c.state === "picked"), fcap = +s.forward_cap || 3, removed = +s.removed_cohosts || 0, intro = acc.length > 0 || removed > 0;
    const chooseBy = s.choose_by ? dayLong(s.choose_by) : null;
    let h, p;
    if (acc.length) { h = `You are in touch with ${pl(acc.length, "co-host", "co-hosts")}`; p = "They now have your name and the contact details you left. Here is who they are and how to reach them. Write to them first, because they may not have seen yet that you chose them."; }
    else if (s.state === "closed" && clock && clock.closed_by_owner) { [h, p] = closedByOwnerText(clock); }
    else if (s.state === "closed") { h = "This request is closed"; p = removed > 0 && s.choose_until ? `The co-host you were introduced to is no longer on Pairhost, and the time to choose another ended on ${dayLong(s.choose_until)}. You can send a new request at any time.` : s.unchosen && chooseBy ? `This request closed because no co-host was chosen by ${chooseBy}. You can send a new one whenever you like.` : !clock ? closedByOwnerText(null)[1] : +s.offered >= 6 ? "It was offered to as many co-hosts as one request can be, and none is waiting for your choice. You can send a new request at any time." : "It was offered to co-hosts who fit, and none is waiting for your choice. You can send a new request at any time."; }
    else if (removed > 0 && !ready.length) { h = removed > 1 ? "The co-hosts you chose are no longer on Pairhost" : "The co-host you chose is no longer on Pairhost"; p = s.choose_open ? "Nobody else has been introduced to you. You can choose another co-host here once one puts themselves forward." : "The time to choose has ended. You can send a new request at any time."; }
    else if (ready.length) { h = `${pl(ready.length, "co-host is", "co-hosts are")} ready for you to choose from`; p = "They appear below without a name or contact details. Press Introduce me on a co-host to share your name and contact details with them and see theirs. You can choose more than one."; }
    else if (s.open_offers > 0) { h = `Offered to ${s.open_offers} co-host${s.open_offers === 1 ? "" : "s"}`; p = "Co-hosts who fit your request can see it now, without your name or contact details. They can put themselves forward, and each one who does appears here as a card. You choose whom to talk to."; }
    else if (s.offered > 0) { h = "Still open"; p = "No co-host is waiting for your choice right now. Your request stays open and is offered to co-hosts who fit as they join."; }
    else if (s.fit_count === 0) [h, p] = noFitText(s, clock && clock.region_counts);
    else { h = justSaved ? "Request saved" : "Your request is saved"; p = justSaved ? "Pairhost is matching it to co-hosts now." : "Pairhost is looking for co-hosts who fit."; }
    if (s.reopened === true && !removed && !ready.length && (s.state === "new" || s.state === "offered") && !acc.length && s.fit_count !== 0) { h = "Finding another co-host"; p = "The co-host you were introduced to is no longer available. Pairhost is offering your request to other co-hosts again." + (s.open_offers > 0 ? ` It is offered to ${pl(s.open_offers, "co-host", "co-hosts")} now, without your name or contact details.` : ""); }
    const saySaved = !/without your name or contact details/.test(p);
    const savedNote = !justSaved || !saySaved || intro ? null : el("div", { class: "just-saved", role: "status" },
      el("p", { style: "margin:0 0 10px" }, "Co-hosts who fit are offered it without your name or contact details. When one puts themselves forward, a card for them appears on this page, and you choose whom to talk to."));
    const line = (k, v) => v ? el("div", { class: "kv" }, el("span", {}, k), el("b", {}, v)) : null;
    const who = (c) => el("div", { class: "card who-card", "data-offer": c.offer_id }, el("div", { class: "me-hd" }, el("div", { class: "avatar", "aria-hidden": "true" }, String(c.name || c.business_name || "C").trim().charAt(0).toUpperCase()),
        el("div", {}, label.get(c.offer_id) ? el("p", { class: "fine", style: "margin:0" }, "Co-host " + label.get(c.offer_id)) : null, el("h3", { tabindex: "-1" }, c.name || "Your co-host"), c.business_name && c.business_name !== c.name ? el("p", { style: "margin:0" }, c.business_name) : null, c.place ? el("p", { class: "fine", style: "margin:0" }, c.place) : null)),
      el("div", { class: "who-lines" },
        c.email ? el("p", {}, el("span", {}, "Email"), el("a", { href: `mailto:${c.email}` }, c.email)) : null,
        c.phone ? el("p", {}, el("span", {}, "Phone"), el("a", { href: `tel:${c.phone}` }, c.phone)) : null,
        c.website ? el("p", {}, el("span", {}, "Website"), el("a", { href: /^https?:/.test(c.website) ? c.website : "https://" + c.website, target: "_blank", rel: "noopener" }, c.website)) : null),
      sayBlock(c.lines, "They say"),
      c.note ? el("blockquote", { class: "cand-note" }, el("span", { class: "fine" }, "Their note"), el("p", {}, c.note)) : null,
      el("div", { class: "before-agree" }, el("h4", {}, "Before you agree, ask about"),
        el("ul", {}, ["What the fee includes, and when you pay it", "Who answers guest messages and who arranges cleaning", "Who holds the keys and access codes", "What insurance covers the home and the co-host's work", "How either of you can end the arrangement", "References from owners they work with, and speak to them"].map((t) => el("li", {}, t)))));
    const goneCard = () => el("div", { class: "card who-card gone" }, el("div", { class: "me-hd" }, el("div", { class: "avatar", "aria-hidden": "true" }, "?"), el("div", {}, el("h3", { tabindex: "-1" }, "A co-host you chose"), el("p", { style: "margin:0" }, "This co-host is no longer on Pairhost."))));
    const closedNow = s.state === "closed" && !acc.length;
    const steps = closedNow ? (s.offered > 0 ? ["Saved", "Offered", "Closed"] : ["Saved", "Closed"]) : ["Saved", "Offered", "Co-hosts ready", "Introduced"];
    const reached = acc.length ? 4 : closedNow ? steps.length : ready.length ? 3 : (s.open_offers > 0 || s.offered > 0) ? 2 : 1;
    const tl = el("ol", { class: "rtl" + (closedNow ? " closed" : ""), style: `--steps:${steps.length}`, "aria-label": "Progress of your request" },
      steps.map((t, i) => { const last = i === steps.length - 1, done = i < reached - 1 || (acc.length && last), cur = i === reached - 1 && !(acc.length && last);
        return el("li", { class: done ? "done" : cur ? "cur" : "", "aria-current": cur ? "step" : null }, el("span", { class: "dot", "aria-hidden": "true" }, done ? "\u2713" : String(i + 1)), el("span", {}, t, el("span", { class: "sr-only" }, done ? ": done" : cur ? ": now" : ": not yet"))); }));
    const feeText = (f) => { if (!f || f.model === "quote" || (f.low == null && f.high == null)) return "Quotes after seeing the home"; const lo = f.low == null ? f.high : f.low, hi = f.high == null ? f.low : f.high, r = (v) => (Math.round(+v * 10) / 10).toLocaleString("en-US"), span = +lo === +hi ? r(lo) : `${r(lo)} to ${r(hi)}`;
      return f.model === "percentage" ? `${span} percent of revenue` : f.model === "flat" && f.currency ? `${f.currency} ${span} a month` : "Quotes after seeing the home"; };
    const worksText = (c) => c.work === "remote" ? "Remote" : c.work === "both" ? `On site in ${c.region || "their area"}, and remote` : `On site in ${c.region || "their area"}`;
    const alsoText = (c) => { const all = c.help || []; return !all.length ? "Nothing else listed" : all.length > 6 ? `${all.slice(0, 6).join(", ")}, and ${all.length - 6} more` : all.join(", "); };
    const yearsText = (c) => c.years == null ? "" : +c.years === 0 ? "Less than a year" : pl(c.years, "year", "years");
    const homesText = (c) => c.homes == null ? "" : +c.homes === 0 ? "None yet" : pl(c.homes, "home", "homes");
    const showCovers = cards.some((c) => c.covers && c.covers.length), anyReviews = ready.some((c) => c.reviews);
    const untilDay = s.choose_until ? dayLong(s.choose_until) : null, lastDay = (iso, day) => under24(iso) ? `${localMoment(iso)}, your time` : day, byWhen = lastDay(s.choose_by, chooseBy), untilWhen = lastDay(s.choose_until, untilDay);   // one deadline: in the last 24 hours the local closing time, never a date that has passed for the reader
    const fact = (k, v) => v ? el("div", { class: "fact" }, el("dt", {}, k), el("dd", {}, v)) : el("div", { class: "fact fact-empty", "aria-hidden": "true" });
    const candFacts = (c) => [showCovers ? ["Covers what you asked for", (c.covers || []).join(", ")] : null, ["Also offers", alsoText(c)], ["Works", worksText(c)], ["Experience", yearsText(c)], ["Homes run now", homesText(c)], ["Fee", feeText(c.fee)],
      anyReviews ? ["Pairhost reviews", c.reviews ? `${(+c.reviews.average).toFixed(1)} average from ${pl(c.reviews.count, "review", "reviews")}` : "No reviews yet"] : null].filter(Boolean);
    const nFacts = (showCovers ? 1 : 0) + 5 + (anyReviews ? 1 : 0);
    const candCard = (c) => {
      const picked = c.state === "picked", name = `Co-host ${c.label}`;
      const card = el("li", { class: "cand", "data-offer": c.offer_id },
        el("div", { class: "cand-hd" }, el("h3", { tabindex: "-1" }, name), el("span", { class: "chip" }, picked ? "Waiting for them to confirm" : "Ready")),
        el("dl", { class: "cand-facts" }, candFacts(c).map(([k, v]) => fact(k, v))),
        el("div", { class: "cand-more" },
          sayBlock(c.lines, "They say"),
          c.lapsed ? el("p", { class: "fine cand-lapse", style: "text-align:left;margin:12px 0 0" }, "This co-host did not confirm in time. You can choose them again, or choose another.") : null,
          picked ? el("p", { class: "fine", style: "text-align:left;margin:12px 0 0" }, `You chose ${name}. They have until ${dayLong(c.confirm_by)} to confirm, and then you will see how to reach each other.`) : null));
      if (picked) return card;
      const open = el("button", { class: "btn primary", type: "button", "aria-label": `Introduce me to ${name}`, onclick: () => {
        const err = el("p", { class: "inline-msg err form-msg", role: "alert", hidden: true });
        const yes = el("button", { class: "btn primary", type: "button", onclick: async () => { yes.disabled = true; no.disabled = true; yes.classList.add("is-loading"); err.hidden = true;
          { const off = offlineMsg(); if (off) { yes.disabled = false; no.disabled = false; yes.classList.remove("is-loading"); refocus(yes); err.textContent = off; err.hidden = false; return; } }
          const { error } = await sb.rpc("lead_pick", { p_token: token, p_offer_id: c.offer_id });
          if (error) { yes.disabled = false; no.disabled = false; yes.classList.remove("is-loading"); refocus(yes); let m = String(error.message || "");
            if (/Link not found/.test(m)) { const { data: still } = await sb.rpc("lead_status", { p_token: token }); if (still) m = "no longer available"; }
            if (/no longer available/.test(m)) setTimeout(() => { panel.remove(); open.hidden = false; refreshNow(); }, 3000);
            err.textContent = /Link not found/.test(m) ? "We could not find that request. Check the link you saved." : /no longer available/.test(m) ? `${name} is no longer available. Nothing was shared.`
            : /time to choose has ended/.test(m) ? "The time to choose has ended for this request." : actErr(error); err.hidden = false; return; }
          track("lead_picked"); viewRequest(token).then((w) => { wrap.replaceWith(w); const t = w.querySelector(`.who-card[data-offer="${CSS.escape(c.offer_id)}"] h3`) || w.querySelector("h1"); if (t) { t.setAttribute("tabindex", "-1"); t.focus(); } }); } }, "Yes, introduce me");
        const no = el("button", { class: "btn", type: "button", onclick: () => { panel.remove(); open.hidden = false; open.focus(); } }, "Not now");
        const panel = el("div", { class: "pick-confirm", role: "group", "aria-labelledby": "pc-" + c.offer_id, tabindex: "-1" },
          el("p", { class: "pc-hd", id: "pc-" + c.offer_id }, `Introduce yourself to ${name}?`),
          el("p", {}, el("b", {}, `${name} will see: `), "your name, the contact details you gave, your listing link, your note and the exact place of your home."),
          el("p", {}, el("b", {}, "You will see: "), "their name, their business name and their email, and their phone and website if they gave them."),
          el("p", {}, el("b", {}, "It is free for you.")),
          el("p", { class: "fine", style: "text-align:left" }, acc.length + 1 >= fcap ? "This is the last of the places on your request." : untilDay ? `You can still choose another co-host until ${untilWhen}.` : "You can still choose another co-host for 14 days after this."),
          err, el("div", { class: "row-btns" }, yes, no));
        open.hidden = true; open.closest(".cand-act").append(panel); panel.focus(); panel.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" }); } }, "Introduce me");
      card.append(el("div", { class: "cand-act" }, open));
      return card;
    };
    const full = ready.length + acc.length >= fcap, allChosen = acc.length >= fcap && !ready.length;
    const more = s.more_possible != null ? s.more_possible === true : !full && s.choose_open === true;
    const clockBox = allChosen ? null : clockNote(s, clock, ready.length + acc.length, fcap, intro, ready.length, more);
    if (ready.length > 1) wrap.classList.add("status-wide");
    const choose = allChosen ? el("p", { class: "lead-sm all-chosen" }, `You chose all ${fcap === 3 ? "three" : fcap} co-hosts who put themselves forward.`) : !(ready.length || (intro && (s.choose_open || untilDay))) ? null : el("section", { class: "choose" + (ready.length > 1 ? " wide" : ""), "aria-labelledby": "choose-h" },
      el("h2", { id: "choose-h" }, intro ? "Choose another co-host" : "Compare them"),
      intro ? el("p", { class: "lead-sm" }, s.choose_open && untilDay ? `Not the right fit? You can still choose another until ${untilWhen}.` : untilDay ? `The time to choose another co-host ended on ${untilDay}.` : s.choose_open && chooseBy ? `Choose by ${byWhen}.` : "") : null,
      !intro && !full && chooseBy && s.choose_open ? el("p", { class: "lead-sm choose-by" }, el("b", {}, `Choose by ${byWhen}.`), " After that this request closes.") : null,
      ready.length ? el("p", { class: "fine trust-line", style: "text-align:left;margin:0 0 4px" }, "Pairhost approved each of these profiles before offering them your request. Experience, homes, fees and the lines under \"They say\" are what each co-host entered, with fees rounded.") : null,
      intro && s.choose_open && !ready.length ? el("p", { class: "fine", style: "text-align:left" }, "No other co-host is waiting for your choice.") : null,
      ready.length ? el("ul", { class: "cand-list", style: `--n:${ready.length};--nf:${nFacts};--rows:${nFacts + 3}`, "aria-label": intro ? "Other co-hosts you can choose" : "Co-hosts you can choose from" }, ready.map(candCard)) : null,
      anyReviews ? el("p", { class: "fine", style: "text-align:left;margin:10px 0 0" }, "Reviews come from owners who were introduced through Pairhost and said they hired the co-host.") : null);
    const narrowNote = !(s.no_fit === "help" && !acc.length && !s.offered && /Full management/.test(s.job || "")) ? null : (() => {
      const draft = () => { const parts = String(s.place || "").split(","); const region = parts.length > 1 ? parts.pop().trim() : ""; const town = parts.join(",").trim();
        try { sessionStorage.setItem("ph_request_draft", JSON.stringify({ country: s.country || "", region, place: town || String(s.place || ""), bedrooms: s.bedrooms == null ? "" : String(s.bedrooms), status: { listed: "Listed", new: "Not listed yet" }[s.listed] || "", help_mode: s.help_mode || "", start: s.start_when || "", job: [] })); } catch (_) {} go("/request"); };
      return el("div", { class: "note", role: "note" }, el("p", { style: "margin:0 0 10px" }, "Asking for specific help instead of full management may fit more co-hosts."),
        el("button", { class: "btn primary", type: "button", onclick: draft }, "Ask for specific help instead"));
    })();
    const openRemote = openToRemoteBlock(token, s, intro || ready.length >= fcap, wrap);   // after the cards once there is one to choose
    const answeredNote = answered ? el("div", { class: "inline-msg ok answered-note", role: "status", tabindex: "-1" }, el("b", {}, "Answer sent. "), `You answered "${answered.q}" with "${answered.a}". ${acc.length ? "The co-host sees your answer on their copy of the request." : "The co-host sees your answer on their copy of the request, still without your name or contact details."}`) : null;
    const repeatBox = !repeatNote ? null : el("div", { class: "note saved-note", role: "status" }, el("p", { style: "margin:0" }, typeof repeatNote === "string" ? repeatNote : (repeatNote.text || REPEAT_SAME)), repeatNote.items ? el("ul", { class: "changed-list", style: "margin:8px 0 0;padding-left:20px;text-align:left" }, repeatNote.items.map((x) => el("li", {}, x[0].toUpperCase() + x.slice(1)))) : null);
    const dueAt = intro ? s.choose_until : s.choose_by, remindOk = !dueAt || Date.parse(dueAt) - nowMs() >= 864e5;   // the reminder rings 24 hours from now: not offered when choosing closes before that
    wrap.append(el("div", {}, repeatBox, el("header", { class: "status-hd" }, el("h1", {}, h), el("p", { class: "lead" }, p)), tl, savedNote, clockBox, narrowNote, ready.length ? null : openRemote, s.fit_count === 0 && !s.offered && s.state !== "closed" && !intro ? shareWithCohostBlock(s) : null, justSaved && !closedNow ? keepRequestBlock(token, true, remindOk) : null, answeredNote,
      acc.length || removed ? el("h2", {}, acc.length + removed > 1 ? "Your co-hosts" : "Your co-host") : null, ...acc.map(who), ...Array.from({ length: removed }, goneCard), choose, ready.length ? openRemote : null,
      ...(due || []).map((d) => reviewAfterMatch(token, d, wrap)),
      oq.length ? el("div", { style: "margin-top:14px" }, el("h2", {}, oq.length > 1 ? "Co-hosts asked you questions" : "A co-host asked you a question"), el("p", { class: "fine", style: "text-align:left;margin:0 0 8px" }, "Pick an answer. Co-hosts see who you are only if you choose them."),
        ...oq.map((q) => answerBox(q.question, async (txt) => { const { error } = await sb.rpc("lead_status_answer", { p_token: token, p_offer_id: q.id, p_text: txt }); if (error) throw error; viewRequest(token, { q: q.question, a: txt }).then((w) => { wrap.replaceWith(w); const n = w.querySelector(".answered-note"); if (n) n.focus(); }); }, q.choices))) : null,
      justSaved || closedNow ? null : keepRequestBlock(token, false, remindOk && (!intro || (!!s.choose_open && !allChosen))),
      el("div", { class: "card req-summary" }, el("h2", {}, "Your request"),
        line("Where", s.country && s.country !== "United States" ? `${where}, ${s.country}` : where), line("Help", cap(s.job)), line("On site or remote", mode), line("Home", cap(s.home_type)), line("Bedrooms", s.bedrooms == null ? "" : s.bedrooms === 0 ? "Studio" : String(s.bedrooms)), line("Bathrooms", s.bathrooms == null ? "" : String(+s.bathrooms)), line("Sleeps", s.sleeps == null ? "" : String(s.sleeps)),
        line("Features", (s.features || []).map(cap).join(", ")), line("Listed yet", { listed: "Already listed", new: "Not listed yet" }[s.listed] || ""), line("Rating", cap(s.rating_band)), line("Wants to start", cap(s.start_when)),
        s.note ? el("div", { class: "kv kv-note" }, el("span", {}, "Your note"), el("b", { dir: "auto" }, s.note)) : null, line("Sent", sent)),
      closeRequestBlock(token, s, intro || s.reopened === true, wrap),
      S.user ? el("p", {}, el("a", { class: "btn", href: "/me" }, "Your dashboard")) : null));
    if (s.state !== "closed" && (!acc.length || s.choose_open)) {
      const sig = (x) => x ? [x.state, x.reopened === true, x.open_offers, x.offered, x.fit_count, x.no_fit, x.passed, x.forward, x.picked, x.chosen, x.lapsed, x.removed_cohosts, x.choose_by, under24(x.choose_by), under24(x.choose_until), (x.accepted_cohosts || []).length, (x.open_questions || []).length].join("|") : "";
      const first = sig(s), t0 = Date.now(), undecided = !(s.offered > 0 || s.open_offers > 0 || s.fit_count === 0);
      let bad = 0; const quiet = (on) => { let n = wrap.querySelector(".poll-note"); if (!on) return void (n && n.remove()); if (!n) { n = el("p", { class: "fine poll-note", role: "status", style: "text-align:left;margin:0 0 10px" }, "Could not refresh. Trying again."); wrap.insertBefore(n, wrap.children[1] || null); } };
      const shown = (n) => { const c = n.cloneNode(true); c.querySelectorAll(".poll-note, .field-err").forEach((x) => x.remove()); return c.textContent; };
      const swap = async () => { const w = await viewRequest(token, undefined, repeatNote, deadline); if (!document.body.contains(wrap) || busy()) return; if (w.querySelector("[data-load-error]")) return void (bad++, quiet(true));
        if (shown(w) === shown(wrap)) return;   // nothing changed: the page, the focus and any selected text stay as they are
        const at = document.activeElement, held = at && wrap.contains(at) ? { offer: at.closest("[data-offer]")?.getAttribute("data-offer"), tag: at.tagName, text: at.textContent } : null;
        const y = scrollY; wrap.replaceWith(w); scrollTo(0, y);
        if (held) { const scope = held.offer ? w.querySelector(`[data-offer="${CSS.escape(held.offer)}"]`) : w; let to = scope && [...scope.querySelectorAll(held.tag)].find((x) => x.textContent === held.text); if (!to) { to = w.querySelector("h1"); if (to) to.tabIndex = -1; } if (to) to.focus({ preventScroll: true }); }
        sayLive(w.querySelector("h1")?.textContent || ""); };
      const busy = () => document.hidden || !!wrap.querySelector(".pick-confirm, button.is-loading, button[aria-busy=true]") || wrap.contains(document.activeElement) && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      const slow = () => document.hidden ? 30000 : 15000;  // v218 (engine walk, defect 1): a visible tab asks every 15 s, a hidden one every 30 s
      const later = () => bad ? Math.min(slow() * 2 ** (bad - 1), 120000) : slow();
      let timer = null; const sched = (ms) => { clearTimeout(timer); timer = setTimeout(tick, ms); };
      const tick = async () => {
        if (!document.body.contains(wrap)) return;
        const isFast = () => !bad && ((undecided && Date.now() - t0 < 60000) || (deadline && Date.now() < deadline));  // v218: after a correction the matcher adds or re-checks offers a few seconds later; poll every 2 s for 60 s counted from the correction
        const fast = isFast();
        if (busy()) return sched(fast ? 2000 : later());
        try {
          const { data: n, error: ne } = await sb.rpc("lead_status", { p_token: token });
          if (ne) { bad++; quiet(true); return void sched(later()); }
          bad = 0; quiet(false);
          if (fast) { if (sig(n) !== first) { await swap(); if (document.body.contains(wrap)) sched(slow()); return; } return void sched(isFast() ? 2000 : slow()); }
          await swap(); if (document.body.contains(wrap)) sched(later());
        } catch (_e) { bad++; quiet(true); sched(later()); }
      };
      const wake = () => { if (!document.body.contains(wrap)) { document.removeEventListener("visibilitychange", wake); window.removeEventListener("focus", wake); return; } if (document.hidden || busy()) return; sched(0); };
      document.addEventListener("visibilitychange", wake); window.addEventListener("focus", wake);
      sched(undecided || (deadline && Date.now() < deadline) ? 2000 : slow());
      refreshNow = () => sched(0);
    }
    return wrap;
  }
  function viewPricing() {
    setMeta("Pricing · Pairhost", "Free to join. Owners never pay. Co-hosts pay per request they are chosen for; during prelaunch every request is free.", "/pricing");
    return el("div", { class: "wrap board" }, el("header", { class: "pricing-hd" }, el("p", { class: "eyebrow" }, "Pricing"), el("h1", {}, "Pricing"),
      el("p", { class: "lead" }, "Free to join. Owners never pay. Co-hosts pay per request they are chosen for; during prelaunch every request is free and the price will be published before any charge.")),
      costsGrid(),
      el("div", { class: "founding" }, el("div", { class: "ic" }, ico("star")), el("div", {}, el("h2", {}, "Founding co-hosts"), el("p", {}, "There are 10 founding places per market (a state or region of a country, and one pool for remote co-hosts), 100 in all. A founding co-host joins with a founding code and, once approved, pays nothing when an owner chooses them for 12 months, and is offered requests that fit before other co-hosts."))),
      el("div", { class: "doc", style: "max-width:720px;margin:56px auto 0" }, el("h2", {}, "Owners"), el("p", {}, "Asking for a co-host is free, and so is everything else on Pairhost for owners. Pairhost takes no share of what you agree with your co-host."),
      el("h2", {}, "Co-hosts"), el("p", {}, "Joining is free. Pairhost earns when an owner chooses a co-host. During prelaunch, being chosen costs nothing. Before any charge starts, the price per request chosen will be published on this page."),
      el("div", { class: "row-btns", style: "margin-top:28px" }, el("a", { class: "btn primary", href: "/request" }, "Find a co-host"), el("a", { class: "btn", href: "/cohosts" }, "Join as a co-host"))));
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
  function resetRequestsSection() {
    const host = el("div", { class: "dash-sec" }), cfg = window.SH_CONFIG || {};
    const digits = (x) => String(x || "").replace(/\D/g, "").slice(-10);
    const draw = (rows) => host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, `Reset requests (${rows.length})`), el("span", { class: "count" }, "From the older app. Set a temporary password only after the person writes to support@ from the account email; reply by email. They choose a new one at sign-in")),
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
            const resp = await timedFetch(`${cfg.supabaseUrl}/functions/v1/admin-reset-password`, { method: "POST", headers: { "Content-Type": "application/json", apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ id: r.id }) });
            const d = await resp.json().catch(() => ({})); if (!resp.ok) throw new Error(d.error || "Could not reset");
            btn.remove();
            if (d.no_account) { out.replaceChildren(el("p", { class: "fine" }, "No account with that email, so the request is closed.")); toast("Request closed"); return; }
            out.replaceChildren(el("div", { class: "note" }, el("p", {}, "Text this to ", el("a", { href: `sms:${r.phone}`, style: "text-decoration:underline" }, r.phone), ". It is shown once."), el("code", { style: "font-size:20px;letter-spacing:1px;user-select:all" }, d.password),
              el("p", { class: "fine" }, "They will be asked to choose a new password the next time they sign in."), el("button", { class: "btn", type: "button", onclick: () => { out.closest(".post").remove(); } }, "Done, I texted it")));
          } catch (e) { btn.disabled = false; toast(plainErr(e), "err"); }
        };
        return el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, r.email), el("span", { class: "m" }, ago(r.created_at))),
          el("div", { class: "m" }, "Text: ", el("a", { href: `tel:${r.phone}`, style: "text-decoration:underline" }, r.phone)), el("p", { class: "fine" }, note), el("div", { style: "margin-top:8px" }, btn, out));
      })) : el("div", { class: "tile" }, el("p", {}, "No open reset requests.")));
    if (sb) sb.rpc("admin_reset_requests", { p_include_test: !!cfg.staging }).then(({ data, error }) => { if (error) return host.replaceChildren(el("div", { class: "note" }, "Could not load reset requests: " + plainErr(error))); draw(data || []); });
    return host;
  }
  function answerBox(question, submit, choices) {
    if (Array.isArray(choices) && choices.length) {
      const box = el("div", { class: "card", style: "padding:12px;margin:8px 0" });
      const btns = choices.map((c) => el("button", { type: "button", class: "btn", onclick: async () => { btns.forEach((x) => (x.disabled = true)); cardMsg(box, ""); try { await submit(c); } catch (err) { btns.forEach((x) => (x.disabled = false)); cardMsg(box, leadErr(err) || "Your answer could not be sent. Try again.", "err"); } } }, c));
      box.append(el("p", { style: "margin:0 0 8px" }, el("b", {}, "Question: "), question), el("div", { style: "display:flex;gap:6px;flex-wrap:wrap", role: "group", "aria-label": "Your answer" }, btns));
      return box;
    }
    const ta = el("textarea", { rows: 2, maxlength: 200, placeholder: "A short answer", "aria-label": "Your answer", style: "width:100%;font:inherit;padding:10px;border:1px solid var(--line);border-radius:10px" }); const btn = el("button", { class: "btn primary", type: "submit" }, "Send answer");
    const f = el("form", { class: "card", style: "padding:12px;margin:8px 0", onsubmit: async (e) => { e.preventDefault(); if (ta.value.trim().length < 2) return cardMsg(f, "Write an answer first.", "err"); btn.disabled = true; cardMsg(f, ""); try { await submit(ta.value.trim()); } catch (err) { btn.disabled = false; cardMsg(f, leadErr(err) || "Your answer could not be sent. Try again.", "err"); } } },
      el("p", { style: "margin:0 0 8px" }, el("b", {}, "Question: "), question), ta, el("div", { style: "margin-top:8px" }, btn));
    return f;
  }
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
      if (error) { btn.disabled = false; return toast(leadErr(error), "err"); }
      track("review", { hired }); f.replaceChildren(el("p", { style: "margin:0" }, hired ? `Thanks. Your review of ${d.business_name} is saved with Pairhost. Your star rating counts in the average that owners see on this co-host's card. Your sentence is not published, and your review can change which requests they are offered.` : "Thanks. We noted that you did not hire them."));
    } },
      el("h3", { style: "margin:0 0 4px", "aria-level": "2" }, `Did you hire ${d.business_name}?`), el("p", { class: "fine", style: "text-align:left;margin:0 0 8px" }, "It has been two weeks since you were introduced. One question, and only you can answer it. If you hired them, your star rating counts in the average that owners see on their card."),
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, ...hb), more, el("div", { style: "margin-top:10px" }, btn));
    return f;
  }
  async function callGrade(body) {
    const cfg = window.SH_CONFIG || {}, ac = new AbortController(), to = setTimeout(() => ac.abort(), 25000);
    try { const r = await timedFetch(`${cfg.supabaseUrl}/functions/v1/grade-listing`, { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json", apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` }, body: JSON.stringify(body) }); const d = await r.json().catch(() => ({})); return { http: r.status, ...d }; }
    catch (e) { return { status: "error", error: "We could not reach the listing check. Check your connection and try again." }; }
    finally { clearTimeout(to); }
  }
  function viewCheck() {
    setMeta("Check your Airbnb or Vrbo listing, free · Pairhost", "Paste your public Airbnb or Vrbo link for a quick rule-based check of the title, photos, reviews, amenities and booking terms, with suggestions. Free, no account.", "/check");
    funnel("check_view");
    const qs = new URLSearchParams(location.search);
    const gl = el("input", { type: "url", name: "listing", placeholder: "https://www.airbnb.com/rooms/…", inputmode: "url", autocomplete: "off", "aria-label": "Airbnb or Vrbo listing link" });
    const gout = el("div", { "aria-live": "polite", class: "grade-out" });
    const gbtn = el("button", { class: "btn primary lg", type: "submit" }, "Check my listing");
    const PLAT = { airbnb: "Airbnb", vrbo: "Vrbo" };
    const gradeCard = (p, f) => el("div", { class: "grade-card" + (p.score == null ? " unread" : "") },
      el("div", { class: "grade-card-hd" }, el("h3", {}, p.label), p.score == null ? el("span", { class: "grade-chip na" }, "Could not read") : el("span", { class: "grade-chip g-" + p.grade }, p.grade, el("small", {}, ` ${p.score}/100`))),
      p.facts.length ? el("ul", { class: "grade-facts" }, p.facts.map((x) => el("li", {}, x))) : null,
      p.unread.length ? el("p", { class: "fine grade-unread" }, "Could not read: " + p.unread.join(", ") + (p.score == null ? ". Not scored, not guessed." : ".")) : null,
      p.key === "reviews" && f.rating != null && f.rating < 4.8 ? el("p", { class: "grade-flag" }, "Flagged: rating under 4.8") : null,
      el("p", { class: "grade-fix" }, el("b", {}, "Fix: "), p.fix));
    const termsScore = (mn, cf, nr) => {
      let s = 0, max = 0; const facts = [];
      if (mn != null) { max += 50; s += mn <= 2 ? 50 : mn === 3 ? 38 : mn === 4 ? 22 : 10; facts.push(`${mn}-night minimum`); }
      if (cf != null) { facts.push(`cleaning fee ${cf}`); if (nr > 0) { max += 50; const ratio = cf / (nr * 3); s += ratio <= 0.15 ? 50 : ratio <= 0.25 ? 36 : ratio <= 0.35 ? 20 : 8; facts.push(`about ${Math.round(ratio * 100)}% of a 3-night stay`); } }
      if (!max) return null;
      const score = Math.round((s / max) * 100);
      return { score, grade: score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F", facts, fix: mn != null && mn > 2 ? "Lower your minimum stay to 2 nights outside holidays and weekends; short gaps fill at the last minute." : "Keep your cleaning fee under 15% of a typical 3-night stay, or fold it into the nightly rate." };
    };
    const termsForm = (onScored) => {
      const mk = (ph, label) => el("input", { type: "number", min: 0, step: 1, inputmode: "decimal", placeholder: ph, "aria-label": label });
      const mn = mk("2", "Minimum nights"), cf = mk("150", "Cleaning fee, in your listing's currency"), nr = mk("300", "Typical nightly rate, in your listing's currency");
      const val = (i) => (i.value === "" ? null : Math.max(0, Number(i.value)));
      return el("form", { class: "form terms-form", novalidate: true, onsubmit: (e) => {
        e.preventDefault(); const r = termsScore(val(mn), val(cf), val(nr));
        if (!r) return toast("Add your minimum nights, or a cleaning fee with your nightly rate", "err");
        funnel("grade_terms_entered"); onScored(r);
      } }, el("p", { class: "hint", style: "margin:0" }, "Airbnb shows these only once dates are picked. Type them from your own calendar to score this part. Nothing is sent or saved."),
        el("div", { class: "two" }, field("Minimum nights", mn), field("Cleaning fee", cf, "In your listing's currency.")), field("Typical nightly rate", nr, "Same currency as the cleaning fee."), el("button", { class: "btn", type: "submit" }, "Score my booking terms"));
    };
    const showGrade = async (r) => {
      const f = r.facts, g = r.grade, plat = PLAT[r.platform] || "Listing";
      setMeta(g.grade ? `${g.grade} for ${f.title || "your listing"} · Pairhost listing check` : "Listing check · Pairhost", g.overall != null ? `Overall ${g.overall} out of 100 on ${g.scored_parts} of 5 parts: title, photos, reviews, amenities, booking terms. Free listing check by Pairhost.` : "Free listing check by Pairhost.", "/check");
      try { history.replaceState(null, "", `/check?l=${encodeURIComponent(r.listing_id)}`); } catch (e) {}
      const bits = [plat, (r.market && r.market.place) || f.town, f.bedrooms != null ? (f.bedrooms === 0 ? "studio" : `${f.bedrooms} bedroom${f.bedrooms === 1 ? "" : "s"}`) : null, f.sleeps ? `sleeps ${f.sleeps}` : null].filter(Boolean).join(" · ");
      const hero = el("div", { class: "grade-hero" }, el("div", { class: "grade-big g-" + (g.grade || "na"), "aria-label": g.grade ? `Overall result ${g.grade}` : "Not scored" }, g.grade || "?"),
        el("div", {}, el("p", { class: "eyebrow" }, "Your listing check"), el("h2", {}, f.title || "Your listing"), el("p", { class: "hint", style: "margin:4px 0 0" }, bits),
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
      const bench = bn ? el("div", { class: "grade-bench" }, el("h3", {}, `How you compare in the ${bn.scope}`), el("p", { class: "fine", style: "margin:0 0 8px;text-align:left" }, `Against ${bn.n} other checked ${bn.beds === 0 ? "studios" : bn.beds + "-bedroom listings"}. Scores only, not earnings.`),
        el("ul", {}, [...(bn.overall ? [["Overall", bn.overall]] : []), ...bn.parts.map((p) => [p.label, p])].map(([lab, x]) => el("li", {}, el("span", { class: "bn-lab" }, lab), el("span", { class: "bn-bar", role: "img", "aria-label": `${lab}: scores higher than ${x.below} of ${x.of}` }, el("i", { style: `width:${Math.max(4, x.pct)}%` })), el("span", { class: "bn-txt" }, x.below >= x.above ? (x.below ? `higher than ${x.below} of ${x.of}` : `level with the ${x.of}`) : `lower than ${x.above} of ${x.of}`))))) : null;
      const fixes = el("div", { class: "grade-fixes" }, el("h3", {}, "Your top fixes"), (g.fixes || []).length ? el("ol", {}, g.fixes.map((x) => el("li", {}, x))) : el("p", {}, "Every part we could read scored an A. Parts we could not read are marked below."));
      const ai = r.ai_fixes && r.ai_fixes.length ? el("div", { class: "grade-fixes" }, el("h3", {}, "Title and description ideas"), el("p", { class: "fine", style: "margin:0 0 6px" }, "Written by AI from the facts above, not from your whole page."), el("ol", {}, r.ai_fixes.map((x) => el("li", {}, x)))) : null;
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
      gout.replaceChildren(el("div", { class: "note grade-fail" }, el("p", { style: "margin:0 0 6px" }, res.error ? cleanMsg(res.error) : "We could not read that listing."), ["bad_link", "unreadable"].includes(res.status) ? el("span", {}, "Check that the link opens the public listing page, then try again.") : null));   // only when the link can be the cause
    };
    const gmsg = el("div", { class: "field-err", role: "alert", "aria-live": "assertive" });
    const linkProblem = (v) => {
      if (!v) return "Paste the link to your public Airbnb or Vrbo listing page.";
      let u; try { u = new URL(/^https?:\/\//i.test(v) ? v : "https://" + v); } catch (_) { return "That is not a link. Paste the full address of your listing page, starting with https://."; }
      const h = u.hostname.toLowerCase().replace(/^www\./, "");
      if (/(^|\.)abnb\.me$/.test(h) || (/airbnb\./.test(h) && /^\/h\//.test(u.pathname))) return ""; // short share link: the server follows it to the listing (v211)
      if (/airbnb\./.test(h)) return /\/rooms\/(plus\/)?\d{6,}/.test(u.pathname) ? "" : "Paste the address of one listing: it has /rooms/ followed by a number, like https://www.airbnb.com/rooms/12345678.";
      if (/(^|\.)(vrbo\.com|homeaway\.com|abritel\.fr)$/.test(h)) return /\/p?\d{4,12}(ha|vb)?(\/|$)/.test(u.pathname) ? "" : "Paste the address of one Vrbo listing: it ends in the listing number, like https://www.vrbo.com/1234567.";
      return /^\d{6,25}$/.test(v) ? "" : "That does not look like an Airbnb or Vrbo listing link. Paste the address of your public listing page.";
    };
    gl.addEventListener("input", () => { if (gmsg.textContent) { gmsg.textContent = ""; gl.removeAttribute("aria-invalid"); } });
    const gform = el("form", { class: "form grade-form", novalidate: true, onsubmit: (e) => { e.preventDefault(); const v = gl.value.trim(); const bad = linkProblem(v);
        if (bad) { gmsg.textContent = bad; gl.setAttribute("aria-invalid", "true"); gl.focus(); return; } runGrade({ url: v }); } },
      field("Your Airbnb or Vrbo link", gl, "Public listing pages only, no login. Pairhost keeps the link and what it read from that public page, so the report can be opened again. Signed in, the report is also kept on your dashboard."), gmsg, gbtn);
    const shared = !!qs.get("l"); // a shared report address: the report comes first, the form below grades another listing
    if (shared) { let tries = 0; const go = () => { if (gout.isConnected) runGrade({ l: qs.get("l") }); else if (++tries < 30) setTimeout(go, 100); }; go(); }
    return el("div", { class: "wrap board", style: "max-width:760px" }, el("header", { class: "lhead check-hd" }, el("p", { class: "eyebrow" }, "Free listing check"), el("h1", {}, "Check a listing"), el("p", { class: "sub" }, "Paste a public Airbnb or Vrbo link for a quick rule-based check and a few suggestions.")),
      ...(shared ? [gout, el("h2", { class: "grade-cost-h", style: "font-size:18px" }, "Check another listing"), gform] : [gform, gout]));
  }
  async function callFn(name, body) {
    const { data, error } = await sb.functions.invoke(name, { body });
    if (!error) return { data };
    let detail = null; try { detail = await error.context.json(); } catch (_) {}
    return { error: { status: error.context?.status, message: (detail && detail.error) || error.message } };
  }
  function deleteAccountDialog() {
    const inp = el("input", { placeholder: "Type DELETE", autocomplete: "off", "aria-label": "Type DELETE to confirm" }); const b = el("button", { class: "btn danger lg", disabled: true }, "Delete my account for good");
    const hint = el("p", { class: "inline-msg", role: "status", "aria-live": "polite", hidden: true });
    inp.oninput = () => { const v = inp.value.trim(); b.disabled = v !== "DELETE"; hint.hidden = !v || v === "DELETE" || "DELETE".startsWith(v.toUpperCase()) && v.length < 6;
      hint.textContent = v.toUpperCase() === "DELETE" ? "Type DELETE in capital letters." : "Type the word DELETE, in capitals, to turn on the button."; };
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); if (inp.value.trim() !== "DELETE") { hint.hidden = false; hint.textContent = "Type the word DELETE, in capitals, to turn on the button."; return; } b.disabled = true; b.textContent = "Deleting…"; track("account_delete_requested"); const { error } = await callFn("delete-account", { confirm: "DELETE" }); if (error) { toast(plainErr(error), "err"); b.disabled = false; b.textContent = "Delete my account for good"; return; } try { await sb.auth.signOut(); } catch (_) {} S.user = null; S.profile = null; S.myCohost = null; S.standing = null; closeModal(); await loadData(); renderHeader(); go("/"); toast("Your account is deleted. Thank you for trying Pairhost."); } },
      el("p", {}, "This cannot be undone. Type DELETE to confirm."), inp, hint, b);
    openModal(el("div", {}, el("h2", {}, "Delete your account?"), el("p", { class: "lead" }, "Removes your profile, your conversations, photos, documents and your sign-in."), f));
  }
  const noindex = () => { const m = document.head.querySelector('meta[name="robots"]') || document.head.appendChild(Object.assign(document.createElement("meta"), { name: "robots" })); m.content = "noindex"; };
  const nfArt = () => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 160 120"); s.setAttribute("class", "nf-art"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<path d="M20 104h120" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M44 104V58l36-28 36 28v46" fill="#FFF6FA" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M70 104V80h20v24" fill="#fff" stroke="currentColor" stroke-width="2"/><circle cx="118" cy="30" r="14" fill="#fff" stroke="#A3375A" stroke-width="2"/><path d="M114 26a4 4 0 1 1 5 4v3M118 37h.01" stroke="#A3375A" stroke-width="2" stroke-linecap="round" fill="none"/>'; return s; };
  function viewOldProfile() {
    setMeta("Pairhost · Co-hosts for short-term rentals", "Co-host profiles are private on Pairhost. Owners ask for a co-host and see who they are when they choose one."); noindex();
    return el("div", { class: "wrap nf" }, nfArt(), el("p", { class: "eyebrow" }, "Co-hosts"),
      el("h1", {}, "Co-host profiles are private now"),
      el("p", { class: "lead" }, "Pairhost no longer lists co-hosts publicly. An owner asks for a co-host; co-hosts who fit are offered the request without the owner's name or contact details, up to three put themselves forward, and when the owner chooses one, both see each other."),
      el("div", { class: "row-btns" }, el("a", { class: "btn primary", href: "/request" }, "Find a co-host"), el("a", { class: "btn", href: "/cohosts" }, "Join as a co-host")));
  }
  function notFound(what, loaded) {
    if (loaded !== false) setMeta("Page not found · Pairhost", "That page is not on Pairhost.");
    if (loaded === false) return el("div", { class: "wrap board", style: "max-width:560px;padding-top:56px;padding-bottom:56px" }, el("p", { class: "fine" }, "Loading…"));
    return el("div", { class: "wrap nf" }, nfArt(),
      el("p", { class: "eyebrow" }, "Not found"),
      el("h1", {}, what === "page" ? "Page not found" : `We could not find that ${what}`),
      el("p", { class: "lead" }, "The link may be old or mistyped. These will get you back on track."),
      el("div", { class: "row-btns" }, el("a", { class: "btn primary", href: "/" }, "Go to the home page"), el("a", { class: "btn", href: "/request" }, "Find a co-host"), el("a", { class: "btn", href: "/help" }, "Help")),
      el("p", { class: "fine" }, "Still stuck? Write to ", el("a", { href: "mailto:support@pairhost.co" }, "support@pairhost.co"), " with the link you followed."));
  }
  const netText = (m) => /failed to fetch|network|load failed|fetch|timeouterror|took too long|aborterror/i.test(String(m || ""));
  const MSG = { net: "Pairhost could not be reached. Check your connection and try again.", slow: "This is taking longer than expected. Try again.", out: "You were signed out. Sign in again.",
    rate: "Too many tries just now. Wait a minute, then try again.", big: "That is too much text to send. Shorten what you wrote, then try again.", fail: "Something went wrong on our side. Try again in a minute. If it keeps happening, write to support@pairhost.co." };
  const errKind = (raw) => { const m = String(raw == null ? "" : raw).trim();
    if (/timeouterror|took too long|timed out/i.test(m)) return "slow";
    if (/failed to fetch|networkerror|network request failed|load failed|aborterror|err_internet|fetch failed|failed to send a request/i.test(m)) return "net";
    if (/jwt|invalid token|token is expired|refresh token|auth session missing|not authenticated|PGRST30[0-9]/i.test(m)) return "out";
    if (/^too many requests\.?$|throttl|rate limit|\b429\b/i.test(m)) return "rate";
    if (/payload too large|entity too large|request body (is )?too large|\b413\b/i.test(m)) return "big";
    if (!m || /^</.test(m) || /<\/?(html|body|head|h1|pre)\b/i.test(m) || /\[object |^undefined$|^null$|^\{.*\}$|^\[.*\]$/.test(m) || /permission denied|row-level security|violates|syntax error|does not exist|PGRST|duplicate key|invalid input syntax|internal server error|bad gateway|service unavailable|gateway time|unexpected token|is not defined|is not a function|cannot read prop|^error:|\bstack\b/i.test(m)) return "raw";
    return null; };
  const reportRaw = (raw) => { try { const t = cleanText(raw, 300), W = window.Sentry; if (W && W.captureMessage) W.captureMessage("customer error text: " + t, "error"); else track("client_error", { msg: t.slice(0, 200), where: "customer_error" }); } catch (_) {} };
  const cleanMsg = (text) => { const k = errKind(text); if (!k) return text; if (k === "raw") reportRaw(text); return k === "raw" ? MSG.fail : MSG[k]; };
  const plainErr = (e) => { const t = cleanMsg(String((e && e.message) != null ? e.message : e == null ? "" : e)); return /[.!?]$/.test(t) ? t : t + "."; };
  const LEAD_ERR = {
    "This lead is no longer open.": "This request is no longer open.", "You can send one question per lead.": "You can send one question per request.",
    "Your profile must be live to accept leads.": "Your profile must be live to put yourself forward on requests.", "That lead is no longer open to questions.": "That request is no longer open to questions.",
    "You already asked for a credit on this lead.": "You already reported this request.", "Only an accepted lead can be reported as bad.": "You can report a request only after you were introduced.",
    "Contact details are shared after you accept the lead.": "Contact details are shared when the owner chooses you.", "lead not found": "We could not find that request.",
    "This lead has passed on.": "This request is no longer open to you.",  // raised when the offer is not "offered" any more (passed, closed or past its 24 hours)
    "This request has passed on.": "This request is no longer open to you.", "This request has closed.": "This request has closed.",
    "The owner has not chosen you for this request yet.": "The owner has not chosen you for this request yet."
  };
  const leadErr = (m) => { const t = String((m && m.message) != null ? m.message : m || ""); if (LEAD_ERR[t]) return LEAD_ERR[t]; if (errKind(t)) return cleanMsg(t); return t.replace(/\bleads\b/g, "requests").replace(/\blead\b/g, "request").replace(/\bLeads\b/g, "Requests").replace(/\bLead\b/g, "Request"); };
  const offlineMsg = () => (typeof navigator !== "undefined" && navigator.onLine === false) || !sb ? MSG.net : null;
  const actErr = (e) => errKind(e && e.message != null ? e.message : e) === "slow" ? "This is taking longer than expected. Check whether it went through, then try again." : leadErr(e);
  const authText = (e) => { const m = String((e && e.message) || e || ""); return /invalid login credentials/i.test(m) ? "That email and password do not match. Check both, or use Forgot password below." : /email not confirmed/i.test(m) ? "This account is not confirmed yet. Write to support@pairhost.co." : netText(m) ? "Pairhost could not be reached. Check your connection and try again." : plainErr(m); };
  function signinView(next) {
    const email = el("input", { type: "email", name: "email", required: true, autocomplete: "username", inputmode: "email", autocapitalize: "none", autocorrect: "off", spellcheck: "false", enterkeyhint: "next", placeholder: "you@example.com" });  // username, so a password manager pairs it with the password (v218)
    const pw = el("input", { type: "password", name: "password", required: true, minlength: 8, autocomplete: "current-password", enterkeyhint: "go", placeholder: "Your password" });
    const msg = el("div", { class: "fine form-msg", role: "alert", "aria-live": "assertive", style: "min-height:18px" });
    const submit = async (mode) => {
      if (!sb) return (msg.textContent = "We could not reach Pairhost. Check your connection and try again.");
      msg.textContent = "…";
      try {
        if (mode === "magic") { const { error } = await sb.auth.signInWithOtp({ email: email.value, options: { emailRedirectTo: location.origin + (next || "/me") } }); if (error) throw error; msg.textContent = "Check your email for the sign-in link."; return; }
        const { error } = await sb.auth.signInWithPassword({ email: email.value, password: pw.value }); if (error) throw error;
        await loadMe(); const resume = afterSignin; closeModal(); finishSignin(next, resume);
      } catch (e) { msg.textContent = authText(e); setTimeout(() => msg.scrollIntoView({ block: "nearest" }), 50); }
    };
    const view = el("div", {}, el("h2", {}, "Sign in"), el("p", { class: "lead" }, "New here? ", el("a", { href: "/request", style: "text-decoration:underline", onclick: closeModal }, "Find a co-host"), " or ", el("a", { href: "/cohosts", style: "text-decoration:underline", onclick: closeModal }, "create a co-host profile"), "."),
      appleButton(next),
      el("form", { class: "form", onsubmit: (e) => { e.preventDefault(); submit("password"); } }, field("Email", email), field("Password", pw), el("button", { class: "btn primary lg", type: "submit" }, "Sign in"), EMAIL_ENABLED ? el("button", { class: "btn", type: "button", onclick: () => submit("magic") }, "Email me a sign-in link instead") : null, msg),
      el("p", { class: "fine" }, linkBtn("Forgot password?", () => { const kids = [...view.childNodes]; view.replaceChildren(forgotView(email.value, () => view.replaceChildren(...kids))); })),
      el("p", { class: "fine" }, el("a", { href: "/help", style: "text-decoration:underline", onclick: closeModal }, "Help: how Pairhost works")));
    return view;
  }
  function forgotView(prefill, back) {
    const subject = encodeURIComponent("Reset my Pairhost password");
    return el("div", {}, el("h2", {}, "Forgot your password?"),
      el("p", { class: "lead" }, "Write to ", el("a", { href: `mailto:support@pairhost.co?subject=${subject}` }, "support@pairhost.co"), " from the email on your account and we reset it. You choose a new password the next time you sign in."),
      el("p", { class: "fine" }, "Pairhost sends no reset links and no text messages."),
      el("a", { class: "btn primary lg", href: `mailto:support@pairhost.co?subject=${subject}` }, "Write to support@pairhost.co"),
      el("p", { class: "fine", style: "margin-top:14px" }, linkBtn("Back to sign in", () => { back(); })));
  }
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
      } catch (err) { msg.textContent = plainErr(err); btn.disabled = false; }
    } }, field("New password", pw), field("Confirm new password", pw2), btn, msg);
    const box = el("div", { class: "modal", role: "dialog", "aria-modal": "true" }, el("h2", {}, "Choose a new password"), el("p", { class: "lead" }, "You signed in with a temporary password. Pick your own to continue."), form,
      el("p", { class: "fine" }, linkBtn("Sign out instead", () => { document.querySelectorAll(".force-pw").forEach((m) => m.remove()); document.body.style.overflow = ""; signOut(); })));
    document.body.append(el("div", { class: "modal-bg force-pw" }, box)); document.body.style.overflow = "hidden"; pw.focus({ preventScroll: true });
  }
  const nativeApple = () => !!(window.SH_NATIVE && window.SH_NATIVE.appleSignIn && window.webkit?.messageHandlers?.native);
  const nativePush = () => !!(window.SH_NATIVE && window.SH_NATIVE.push && window.webkit?.messageHandlers?.native);
  const isIOSShell = () => !!(window.SH_NATIVE && window.SH_NATIVE.platform === "ios");
  const pushDecided = () => { try { if (localStorage.getItem("sh_push_prompt")) return true; } catch (_) {} return !!(S.profile && S.profile.push_prompt); };
  async function recordPushDecision(v) { try { localStorage.setItem("sh_push_prompt", v); } catch (_) {} if (S.profile) S.profile.push_prompt = v; if (sb && S.user) sb.from("profiles").update({ push_prompt: v, push_prompt_at: new Date().toISOString() }).eq("id", S.user.id).then(() => {}); track("push_prompt_" + v); }
  function pushPrePrompt(reason) {
    if (!nativePush() || !S.user || pushDecided() || document.querySelector(".modal-bg")) return;
    const card = el("div", { "data-nofocus": "1" }, el("h2", {}, "Alerts about your requests"),
      el("p", { class: "lead" }, "If you turn this on, Pairhost can alert you on this device when a request is offered to you as a co-host or an owner answers your question. Nothing else. Do not wait for an alert: the Requests page always shows what is new."),
      el("div", { class: "row-btns" }, el("button", { class: "btn", type: "button", onclick: () => { recordPushDecision("off"); closeModal(); } }, "Not now"), el("button", { class: "btn primary lg", type: "button", onclick: () => { recordPushDecision("on"); closeModal(); window.webkit.messageHandlers.native.postMessage({ type: "pushRegister" }); } }, "Turn on")),
      el("p", { class: "fine" }, "You can change this any time in iOS Settings."));
    track("push_prompt_shown", { reason }); setTimeout(() => openModal(card), 600);
  }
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
      } catch (e) { toast(plainErr(e), "err"); }
    },
  });
  async function signOut() { if (sb) await sb.auth.signOut(); PITCH_DRAFTS.clear(); WZ.owner = {}; WZ.cohost = {}; try { localStorage.removeItem("sh_owner_wiz"); localStorage.removeItem("sh_cohost_wiz"); } catch (_) {} S.user = null; S.profile = null; S.myCohost = null; S.standing = null; S.unread = 0; await loadData(); renderHeader(); go("/"); toast("Signed out"); await focusHeadingSoon(); }
  async function focusHeadingSoon() { for (let i = 0; i < 20; i++) { await new Promise((r) => setTimeout(r, 60)); const h = $("#app").querySelector("h1"); if (h && !document.querySelector(".modal-bg")) { h.setAttribute("tabindex", "-1"); try { h.focus({ preventScroll: true }); } catch (_) {} if (document.activeElement === h) return; } } }
  let afterSignin = null;
  function finishSignin(next, resume) { const n = next || "/me"; if (n === curPath()) rerender(); else go(n); if (resume) setTimeout(resume, 80); setTimeout(() => pushPrePrompt("signin"), 900); }
  const accountError = () => el("div", { class: "wrap board", style: "max-width:560px;padding-top:56px;padding-bottom:56px" }, el("h1", { style: "font-size:24px;margin:0 0 8px" }, "Your account could not be loaded"), el("p", {}, "Pairhost could not read your profile just now. Nothing was changed."),
    el("div", { class: "row-btns" }, el("button", { class: "btn primary", type: "button", onclick: async (e) => { e.target.disabled = true; await loadMe(); rerender(); } }, "Try again")));
  const accountGate = () => (S.meState === "unknown" || S.meState === "loading") ? el("div", { class: "wrap board", "aria-busy": "true", style: "max-width:560px;padding-top:56px;padding-bottom:56px" }, el("h1", { class: "sr-only" }, "Loading"), el("p", { class: "fine", role: "status" }, "Loading your account...")) : S.meState === "error" && S.user ? accountError() : null;
  async function viewLeads() {
    setMeta("Requests · Pairhost", "Owner requests offered to you.", "/leads");
    { const g = accountGate(); if (g) return g; }
    if (!S.user) return el("div", { class: "wrap board" }, el("div", { class: "modal", style: "margin:40px auto;box-shadow:none;border:1px solid var(--line)" }, signinView("/leads")));
    const c = S.myCohost; const main = el("div", { class: "wrap board" });
    main.append(el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, "Requests"), el("p", {}, "Owner requests offered to you, without the owner's name or contact details until the owner chooses you.")), el("div", { style: "display:flex;gap:8px" }, el("a", { class: "btn", href: "/me" }, "Dashboard"))));
    if (!c) { main.append(el("div", { class: "tile" }, el("p", {}, "Join as a co-host first. Requests are offered by where you work and what you do."), el("a", { class: "btn primary", href: "/cohosts" }, "Join as a co-host"))); return main; }
    if (c.status !== "live") main.append(el("div", { class: "tile" }, el("p", {}, c.status === "suspended" ? "This profile is not receiving requests. Write to support@pairhost.co with any question." : "Your profile is waiting for review. Requests are offered to you once it is approved. Owners who already chose you are listed below.")));
    else { pushPrePrompt("leads"); markLeadsSeen(); }
    main.append(ownerLeadsSection());
    return main;
  }
  const saveWz = (k) => { try { if (S.user && !WZ[k].done) WZ[k].uid = S.user.id; const { password, ...rest } = WZ[k]; localStorage.setItem(`sh_${k}_wiz`, JSON.stringify(rest)); } catch (_) {} };
  const loadWz = (k) => { try { return JSON.parse(localStorage.getItem(`sh_${k}_wiz`) || "{}"); } catch (_) { return {}; } };
  const WZ = { owner: loadWz("owner"), cohost: loadWz("cohost") };
  const WZ_SEEN = {}; // per page load: the "continue or start over" choice has been shown for this wizard
  const NEED_ACCOUNT = "Create your account or sign in to submit. Your answers are saved.";
  const wzHasDraft = (d, skip = []) => Object.keys(d).some((k) => !["step", "uid", "prefilled", "done", ...skip].includes(k) && d[k] != null && d[k] !== "" && !(Array.isArray(d[k]) && !d[k].length));
  const wzClear = (k) => { Object.keys(WZ[k]).forEach((x) => delete WZ[k][x]); saveWz(k); };
  const wzOwned = (k) => { if (S.loaded && WZ[k].uid && WZ[k].uid !== S.user?.id) wzClear(k); };
  function wzResumeCard(k, title, noun) {
    const d = WZ[k], name = d.business_name || d.title || "";
    return el("div", { class: "wrap wizard" }, el("h1", {}, title), el("div", { class: "tile" }, el("h3", { "aria-level": "2" }, "Welcome back"), el("p", {}, `You have a ${noun} in progress on this device${name ? ": " + name : ""}.`),
      el("div", { class: "row-btns" }, el("button", { class: "btn primary lg", type: "button", onclick: () => { WZ_SEEN[k] = true; render(); } }, "Continue where you left off"), el("button", { class: "btn lg", type: "button", onclick: () => { wzClear(k); WZ_SEEN[k] = true; render(); } }, "Start over"))));
  }
  try { delete WZ.owner.password; delete WZ.cohost.password; localStorage.setItem("sh_owner_wiz", JSON.stringify(WZ.owner)); localStorage.setItem("sh_cohost_wiz", JSON.stringify(WZ.cohost)); } catch (_) {} // scrub passwords saved by older builds
  const stepBack = (key, to, form) => {
    try {
      const o = readForm(form);
      if (key === "cohost" && "pf_title_0" in o) { // step 4 renders from portfolio/references, not from the raw field names
        const old = WZ.cohost.portfolio || [];
        o.portfolio = [0, 1, 2].map((k) => ({ title: o[`pf_title_${k}`] || "", url: o[`pf_url_${k}`] || null, platform: o[`pf_platform_${k}`] || null, bedrooms: +o[`pf_bed_${k}`] || null, tier: o[`pf_tier_${k}`] || null, rating: +o[`pf_rating_${k}`] || null, review_count: +o[`pf_reviews_${k}`] || null, photo: (old[k] || {}).photo || null }));
        o.references = [0, 1].map((k) => ({ name: o[`ref_name_${k}`] || "", email: o[`ref_email_${k}`] || "", property: o[`ref_property_${k}`] || "" }));
      }
      Object.assign(WZ[key], o);
    } catch (_) {}
    WZ[key].step = to; saveWz(key); render();
  };
  const field = (label, input, hint) => input && input.classList && input.classList.contains("checks")
    ? el("fieldset", { class: "fgroup" }, el("legend", {}, label), input, hint ? el("span", { class: "hint" }, hint) : null)
    : fieldLabelled(label, input, hint);
  const linkBtn = (text, onclick) => el("button", { class: "linkbtn", type: "button", onclick }, text);
  let FIELD_N = 0;
  function fieldLabelled(label, input, hint) {
    const h = hint ? el("span", { class: "hint", id: "fh" + (++FIELD_N) }, hint) : null;
    if (input && input.matches && input.matches("input,select,textarea") && typeof label === "string") { input.setAttribute("aria-label", label); if (h) { input.setAttribute("aria-describedby", h.id); input.dataset.hintId = h.id; } }
    return el("label", {}, label, input, h);
  }
  const checks = (name, items, selected = []) => el("div", { class: "checks" }, items.map((s) => { const [v, l] = Array.isArray(s) ? s : [s, s]; return el("label", {}, el("input", { type: "checkbox", name, value: v, checked: selected.includes(v) }), l); }));
  const radios = (name, items, selected) => el("div", { class: "checks" }, items.map(([v, l]) => el("label", {}, el("input", { type: "radio", name, value: v, checked: selected === v, required: true }), l)));
  const CURRENCIES = "AED:UAE dirham|ARS:Argentine peso|AUD:Australian dollar|BGN:Bulgarian lev|BRL:Brazilian real|CAD:Canadian dollar|CHF:Swiss franc|CLP:Chilean peso|CNY:Chinese yuan|COP:Colombian peso|CRC:Costa Rican colon|CZK:Czech koruna|DKK:Danish krone|DOP:Dominican peso|EGP:Egyptian pound|EUR:Euro|GBP:British pound|GHS:Ghanaian cedi|HKD:Hong Kong dollar|HUF:Hungarian forint|IDR:Indonesian rupiah|ILS:Israeli shekel|INR:Indian rupee|ISK:Icelandic krona|JPY:Japanese yen|KES:Kenyan shilling|KRW:South Korean won|MAD:Moroccan dirham|MXN:Mexican peso|MYR:Malaysian ringgit|NGN:Nigerian naira|NOK:Norwegian krone|NZD:New Zealand dollar|PEN:Peruvian sol|PHP:Philippine peso|PLN:Polish zloty|RON:Romanian leu|SAR:Saudi riyal|SEK:Swedish krona|SGD:Singapore dollar|THB:Thai baht|TRY:Turkish lira|TWD:New Taiwan dollar|USD:US dollar|VND:Vietnamese dong|ZAR:South African rand".split("|").map((x) => x.split(":"));
  function factsFields(cur, draft) {
    cur = cur || {}; const has = cur.facts_at != null;
    const typed = (n) => (draft && draft[n] != null && draft[n] !== "" ? draft[n] : null);   // a saved form draft wins over the stored profile
    const kind0 = typed("fee_kind") || (!has ? "" : cur.fee_quote ? "quote" : cur.fee_model === "flat" ? "flat" : cur.fee_model === "percentage" ? "percentage" : "");
    const nv = (v) => v == null ? "" : String(+v);
    const inp = (name, max, step, val) => el("input", { type: "number", name, "aria-required": "true", min: 0, max, step, inputmode: step === 1 ? "numeric" : "decimal", value: typed(name) ?? val });
    const years = inp("years_experience", 60, 1, has || +cur.years_experience > 0 ? nv(cur.years_experience) : ""), homes = inp("homes_now", 500, 1, nv(cur.homes_now));
    const pLo = inp("fee_pct_low", 100, 0.01, kind0 === "percentage" ? nv(cur.fee_low) : ""), pHi = inp("fee_pct_high", 100, 0.01, kind0 === "percentage" ? nv(cur.fee_high) : "");
    const fLo = inp("fee_flat_low", 99999, 1, kind0 === "flat" ? nv(cur.fee_low) : ""), fHi = inp("fee_flat_high", 99999, 1, kind0 === "flat" ? nv(cur.fee_high) : "");
    const ccy = el("select", { name: "fee_currency" }, el("option", { value: "" }, "Choose a currency"), CURRENCIES.map(([c, n]) => el("option", { value: c }, `${c}, ${n}`))); if (typed("fee_currency")) ccy.value = typed("fee_currency"); else if (kind0 === "flat" && cur.fee_currency) ccy.value = cur.fee_currency;
    const kinds = [["percentage", "A percent of the revenue"], ["flat", "A flat amount each month"], ["quote", "I quote after seeing the home"]];
    const kindBox = el("div", { class: "checks", role: "radiogroup", "aria-label": "How do you usually charge?", "aria-required": "true" }, kinds.map(([v, l]) => el("label", {}, el("input", { type: "radio", name: "fee_kind", value: v, checked: kind0 === v }), l)));
    const box = (k, ...kids) => el("div", { class: "fee-sub", "data-kind": k, hidden: kind0 !== k }, ...kids);
    const node = el("div", { class: "facts-fields" },
      el("div", { class: "two" }, field("Years of experience", years, "Hosting or co-hosting. A whole number from 0 to 60. Use 0 if you are new."), field("Homes you run now", homes, "A whole number from 0 to 500. Use 0 if none yet.")),
      field("How do you usually charge?", kindBox, "Owners see a rounded figure on your card: a percent to the nearest half, a flat amount to its first three digits, so 12,345 shows as 12,300."),
      box("percentage", el("div", { class: "two" }, field("Lowest percent of revenue", pLo, "From 1 to 100, for example 15 or 12.25."), field("Highest percent of revenue", pHi, "At most five times the lowest."))),
      box("flat", el("div", { class: "two" }, field("Lowest amount a month", fLo, "A whole number from 1 to 99999. If yours is larger, choose a percent or a quote."), field("Highest amount a month", fHi, "At most five times the lowest.")), field("Currency", ccy, "Owners see the amount with this currency code.")),
      box("quote", el("p", { class: "fine", style: "text-align:left;margin:0" }, "Owners will read: Quotes after seeing the home.")));
    const sync = () => { const k = (node.querySelector("input[name=fee_kind]:checked") || {}).value; node.querySelectorAll(".fee-sub").forEach((b) => { b.hidden = b.dataset.kind !== k; }); };
    node.addEventListener("change", sync);
    const get = (n) => { const x = node.querySelector(`[name=${n}]`); return x ? String(x.value).trim() : ""; };
    function read() {
      const errs = [], whole = (n, max) => /^\d{1,4}$/.test(get(n)) && +get(n) <= max;
      if (!whole("years_experience", 60)) errs.push(["Type your years of experience as a whole number from 0 to 60. Use 0 if you are new.", "years_experience"]);
      if (!whole("homes_now", 500)) errs.push(["Type the homes you run now as a whole number from 0 to 500. Use 0 if none yet.", "homes_now"]);
      const kind = (node.querySelector("input[name=fee_kind]:checked") || {}).value; let fee = {};
      if (!kind) errs.push(["Choose how you usually charge.", "fee_kind"]);
      else if (kind === "quote") fee = { fee_quote: true, fee_low: null, fee_high: null, fee_currency: null };
      else { const pc = kind === "percentage", ln = pc ? "fee_pct_low" : "fee_flat_low", hn = pc ? "fee_pct_high" : "fee_flat_high", lo = get(ln), hi = get(hn);
        const ok = (v) => (pc ? /^\d{1,3}(\.\d{1,2})?$/.test(v) && +v >= 1 && +v <= 100 : /^\d{1,5}$/.test(v) && +v >= 1);
        const rule = (which) => (pc ? `Type the ${which} percent of revenue as a number from 1 to 100, with at most two decimals, like 15 or 12.25.` : `Type the ${which} amount a month as a whole number from 1 to 99999, like 1575.`);
        if (!ok(lo)) errs.push([rule("lowest"), ln]);
        if (!ok(hi)) errs.push([rule("highest"), hn]);
        else if (ok(lo) && +lo > +hi) errs.push(["The lowest amount must be at most the highest.", hn]);
        else if (ok(lo) && +hi > +lo * 5) errs.push(["The highest fee can be at most five times the lowest.", hn]);
        if (!pc && !get("fee_currency")) errs.push(["Choose the currency of your flat fee.", "fee_currency"]);
        if (!errs.length) fee = { fee_quote: false, fee_model: pc ? "percentage" : "flat", fee_low: +lo, fee_high: +hi, fee_currency: pc ? null : get("fee_currency") }; }
      return { errs, patch: errs.length ? null : Object.assign({ years_experience: +get("years_experience"), homes_now: +get("homes_now") }, fee) };
    }
    return { node, read, has };
  }
  let GROUP_N = 0;
  function nameGroups(form, required) {
    form.querySelectorAll(".checks").forEach((g) => {
      if (g.closest("fieldset") || g.getAttribute("role")) return;
      let h = g.previousElementSibling; while (h && !h.matches("h2.form-sec")) h = h.previousElementSibling;
      if (!h) return; if (!h.id) h.id = "gh" + (++GROUP_N);
      const first = g.querySelector("input"); const radio = first && first.type === "radio"; const req = first && required.includes(first.name);
      g.setAttribute("role", radio ? "radiogroup" : "group"); g.setAttribute("aria-labelledby", h.id);
      if (req) { if (radio) g.setAttribute("aria-required", "true"); else { const d = el("span", { id: "gd" + (++GROUP_N), hidden: true }, "Required. Choose at least one."); g.after(d); g.setAttribute("aria-describedby", d.id); } }
    });
  }
  const NOCORRECT = { autocapitalize: "none", autocorrect: "off", spellcheck: "false" };
  const INPUT_HINTS = {
    contact: { ...NOCORRECT, inputmode: "email", autocomplete: "email", enterkeyhint: "next" },
    email: { ...NOCORRECT, inputmode: "email", autocomplete: "email", enterkeyhint: "next" },
    phone: { inputmode: "tel", autocomplete: "tel", enterkeyhint: "next" },
    password: { autocomplete: "new-password", enterkeyhint: "next" },
    name: { autocapitalize: "words", autocomplete: "name", enterkeyhint: "next" },
    full_name: { autocapitalize: "words", autocomplete: "name", enterkeyhint: "next" },
    business_name: { autocapitalize: "words", autocomplete: "organization", enterkeyhint: "next" },
    place: { autocapitalize: "words", autocomplete: "address-level2", enterkeyhint: "next" },
    region: { autocapitalize: "words", autocomplete: "address-level1", enterkeyhint: "next" },
    link: { ...NOCORRECT, inputmode: "url", enterkeyhint: "next" },
    note: { autocapitalize: "sentences" },
    languages: { autocapitalize: "words", autocorrect: "off", enterkeyhint: "next" },
    code: { autocapitalize: "characters", autocorrect: "off", spellcheck: "false", enterkeyhint: "done" },
  };
  const hintsFor = (n) => INPUT_HINTS[n] || (/^area_towns_/.test(n) ? { autocapitalize: "words", enterkeyhint: "next" } : /^area_region_/.test(n) ? INPUT_HINTS.region : null);
  function applyInputHints(root) {
    root.querySelectorAll("input[name], textarea[name]").forEach((x) => { if (["hidden", "checkbox", "radio", "submit"].includes(x.type) || x.closest(".hp-field")) return; const h = hintsFor(x.name); if (!h) return;
      for (const [k, v] of Object.entries(h)) x.setAttribute(k, v);
      if (["text", "textarea"].includes(x.type) && h.autocapitalize !== "none") x.setAttribute("dir", "auto"); });   // Arabic and Hebrew run right to left while they are typed
  }
  function readForm(f) { const o = {}; new FormData(f).forEach((v, k) => { if (v instanceof File) return; if (k in o) o[k] = [].concat(o[k], v); else o[k] = v; }); f.querySelectorAll("input[type=checkbox]").forEach((c) => { if (!(c.name in o)) o[c.name] = []; else if (!Array.isArray(o[c.name])) o[c.name] = [o[c.name]]; }); return o; }
  const fieldLabel = (x) => { if (x.type === "radio") { const lg = x.closest("fieldset")?.querySelector("legend"); return lg ? lg.textContent.trim() : x.name; }
    const lab = x.closest("label"); const t = lab ? [...lab.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim() : ""; return t || x.getAttribute("aria-label") || x.name; };
  const requiredMissing = (f) => { const empty = [], bad = [], seen = new Set();
    f.querySelectorAll("input[required],select[required],textarea[required]").forEach((x) => { if (x.disabled || x.closest("[hidden]")) return;
      if (x.type === "radio") { if (seen.has(x.name)) return; seen.add(x.name); if (![...f.querySelectorAll(`input[type=radio]`)].some((r) => r.name === x.name && r.checked)) empty.push(x); }
      else if (x.type === "checkbox") { if (!x.checked) empty.push(x); }
      else if (!String(x.value).trim()) empty.push(x); else if (x.validity && !x.validity.valid) bad.push(x); });
    return { empty, bad, all: [...empty, ...bad] }; };
  const joinAnd = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  function wizardForm() { const f = el("form", { class: "form card-form" }); const nativeAppend = f.append.bind(f); f.append = (...kids) => nativeAppend(...kids.flat(Infinity).filter((k) => k !== null && k !== undefined && k !== false)); return f; }
  function stepper(steps, i) { return el("div", { class: "stepper" }, steps.map((s, j) => el("div", { class: "stp" + (j < i ? " done" : j === i ? " cur" : "") }, el("span", { class: "n" }, j < i ? "✓" : j + 1), el("span", { class: "l" }, s)))); }
  const HEARD = ["Facebook group", "Instagram or TikTok", "Google search", "A friend or referral", "Cathleen or Discovered In Travels", "Real estate agent or attorney", "Other"];
  function readTouch() { try { return JSON.parse(localStorage.getItem("sh_touch") || "null") || {}; } catch (_) { return {}; } }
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
  function consentFields(d, o = {}) {
    return el("div", { class: "mk-consent", style: "display:grid;gap:10px;margin:14px 0 6px;text-align:left" },
      field("How did you hear about Pairhost? (optional)", el("select", { name: "heard" }, el("option", { value: "" }, "Choose one"), HEARD.map((h) => el("option", { value: h, selected: d.heard === h }, h)))),
      o.noPhone ? null : field("Mobile phone (optional)", el("input", { type: "tel", name: "mk_phone", autocomplete: "tel", placeholder: "Only used to reach you about your account", value: d.mk_phone || "" })),
      el("div", { class: "fine", style: "text-align:left" }, "Optional. We never sell your details. ", el("a", { href: "/privacy", style: "text-decoration:underline" }, "Privacy")));
  }
  async function saveContact(d) { try { if (sb && S.user) { const { data } = await sb.rpc("claim_my_contact", { mk: mkMeta(d) }); S.contact = data || null; } } catch (_) {} }
  async function ensureAccount(d, role) {
    if (S.user) { await saveContact(d); return true; }
    const { data, error } = await sb.auth.signUp({ email: d.email, password: d.password, options: { data: { full_name: d.full_name, role, mk: mkMeta(d) } } });
    if (error) { if (/already registered|already been registered|already exists/i.test(error.message)) { const { error: e2 } = await sb.auth.signInWithPassword({ email: d.email, password: d.password }); if (e2) throw new Error("That email already has a Pairhost account and this password does not match it. Sign in instead (link below), or use Forgot password."); } else throw error; }
    d._created = !error && !!(data && data.user && data.session);  // a new account made by this submit (not an existing one signed in)
    if (data && data.user && !data.session) throw new Error("Check your email to confirm your account, then come back to this page. Your answers are saved.");
    await loadMe(); await saveContact(d); delete d.password; return true;
  }
  let joining = false;   // the join form is working: it makes an account and may remove it again, and the page must not be drawn anew under it, or what it says is lost
  const said = (t) => Object.assign(new Error(t), { said: true });   // a sentence written here, shown as it is
  const refNote = () => { const r = pendingRef(); if (!r) return null; const n = el("div", { class: "note", style: "font-size:13px;margin-bottom:12px" }, "Referred by a Pairhost co-host. They will see that you joined, nothing else."); if (sb) sb.rpc("referrer_name", { p_slug: r.slug }).then(({ data }) => { if (data) n.textContent = `Referred by ${data}. They will see that you joined, nothing else. You still choose who you work with.`; }); return n; };
  const flag = (v) => v === "on" || v === true || (Array.isArray(v) && v.includes("on"));
  function cohostDone() {
    return el("div", { class: "wrap wizard" }, el("div", { class: "success" }, el("div", { class: "ok" }, "✓"), el("h2", {}, "Submitted"), el("p", { class: "lead" }, "Submitted. Every profile is reviewed before it goes live. Check your dashboard for the result.")),
      el("div", { class: "row-btns" }, el("a", { class: "btn primary lg", href: "/me", onclick: () => { WZ.cohost = {}; saveWz("cohost"); } }, "My dashboard")));
  }
  const REMOTE_SERVICES = ["Guest messaging", "Pricing and calendar", "Listing and photo direction", "Reviews and reporting", "Coordinating local cleaners and handymen"];
  const cap = (x) => String(x || "").trim().toLowerCase().replace(/(^|[^a-z0-9])([a-z])/g, (m, a, b) => a + b.toUpperCase());
  function tzSelect(cur) {
    let dev = ""; try { dev = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (_) {}
    const TZ_NEW = { "Africa/Asmera": "Africa/Asmara", "Asia/Calcutta": "Asia/Kolkata", "Asia/Katmandu": "Asia/Kathmandu", "Asia/Saigon": "Asia/Ho_Chi_Minh", "Asia/Rangoon": "Asia/Yangon", "Europe/Kiev": "Europe/Kyiv", "America/Godthab": "America/Nuuk", "Atlantic/Faeroe": "Atlantic/Faroe", "Pacific/Truk": "Pacific/Chuuk", "Pacific/Ponape": "Pacific/Pohnpei", "Pacific/Enderbury": "Pacific/Kanton", "America/Buenos_Aires": "America/Argentina/Buenos_Aires", "America/Catamarca": "America/Argentina/Catamarca", "America/Cordoba": "America/Argentina/Cordoba", "America/Jujuy": "America/Argentina/Jujuy", "America/Mendoza": "America/Argentina/Mendoza", "America/Indianapolis": "America/Indiana/Indianapolis", "America/Louisville": "America/Kentucky/Louisville", "Asia/Ulan_Bator": "Asia/Ulaanbaatar", "Asia/Choibalsan": "Asia/Ulaanbaatar" };
    let zones = []; try { zones = [...new Set(Intl.supportedValuesOf("timeZone").map((z) => TZ_NEW[z] || z))].sort(); } catch (_) {}
    if (cur && TZ_NEW[cur]) cur = TZ_NEW[cur]; if (dev && TZ_NEW[dev]) dev = TZ_NEW[dev];
    if (!zones.length) zones = ["America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "America/Mexico_City", "America/Toronto", "Europe/London", "Europe/Dublin", "Europe/Lisbon", "Europe/Madrid", "Europe/Paris", "Europe/Rome", "Asia/Manila", "Australia/Sydney"];
    const pick = [cur, dev].find((z) => z && zones.includes(z)) || "";
    const sel = el("select", { name: "timezone" }, el("option", { value: "" }, "Choose your time zone"), zones.map((z) => el("option", { value: z }, `${z.replace(/_/g, " ")}`)));
    sel.value = pick;
    return sel;
  }
  const codeOfCountry = (name) => (COUNTRY_NAMES.find(([, n]) => n === name) || [null])[0] || (isUS(name) ? "US" : null);
  const nameOfCountry = (code) => (COUNTRY_NAMES.find(([c]) => c === code) || [null, code])[1];
  const areaLabel = (a) => [a.admin || (a.towns || [])[0], nameOfCountry(a.country)].filter(Boolean).join(", ");
  function areasEditor(start) {
    const list = el("div", { class: "areas" }); let n = 0;
    const addRow = (a) => {
      const k = n++; const pf = placeFields({ countryName: `area_country_${k}`, regionName: `area_region_${k}`, country: a && a.country ? nameOfCountry(a.country) : "", region: (a && a.admin) || "", regionHint: "The state, province, county or region you cover." });
      const towns = el("input", { name: `area_towns_${k}`, maxlength: 300, placeholder: "Leave empty for the whole region", value: ((a && a.towns) || []).join(", ") });
      const row = el("div", { class: "area-row", "data-k": String(k) }, el("div", { class: "two" }, pf.country, pf.state, pf.region),
        field("Towns or cities (optional)", towns, "Separate with commas. Leave empty to take homes anywhere in this region."),
        k > 0 ? el("button", { class: "btn small", type: "button", onclick: () => { row.remove(); list.dispatchEvent(new Event("change", { bubbles: true })); } }, "Remove this area") : null);
      row._pf = pf; row._towns = towns; applyInputHints(row); list.append(row);
    };
    (start && start.length ? start : [null]).forEach(addRow);
    const add = el("button", { class: "btn small", type: "button", onclick: () => { addRow({ country: codeOfCountry(list.querySelector(".area-row")._pf.cSel.value) }); list.lastChild.querySelector("select").focus(); } }, "Add another area");
    const read = (draft) => [...list.querySelectorAll(".area-row")].map((r) => ({ country: codeOfCountry(r._pf.cSel.value), admin: r._pf.regionValue() || null,
      towns: r._towns.value.split(",").map((x) => x.trim().replace(/\s+/g, " ")).filter((x) => x && !/\d{3,}/.test(x)).slice(0, 30) })).filter((a) => a.country || (draft && (a.admin || a.towns.length)));   // the draft keeps what was typed beside no country
    return { node: el("div", {}, list, add), read };
  }
  const workChoice = (on) => el("div", { class: "checks workmode" }, [["onsite", "On site", "Homes in the areas you add below."], ["remote", "Remote", "Online, for homes anywhere."]]
    .map(([v, l, h]) => el("label", {}, el("input", { type: "checkbox", name: "work_on", value: v, checked: [].concat(on || []).includes(v) }), el("span", {}, l, el("small", { class: "hint", style: "display:block" }, h)))));
  const workOnOf = (c) => [...(c.onsite || (c.work_mode && !["remote"].includes(c.work_mode) && (c.areas || []).length) ? ["onsite"] : []), ...(c.remote || c.work_mode === "remote" || c.work_mode === "both" ? ["remote"] : [])];
  function wireWorkMode(form) { const sync = () => { const on = [...form.querySelectorAll("input[name=work_on]:checked")].map((x) => x.value); form.querySelectorAll(".workarea").forEach((x) => { x.hidden = !on.some((m) => x.classList.contains("wa-" + m)); }); }; form.addEventListener("change", (e) => { if (e.target.name === "work_on") sync(); }); sync(); }
  const mktLabel = (m) => m === "remote" ? "remote co-hosts" : HM.COUNTIES.includes(m) ? m + " County" : m;
  function foundingMarket(form) { const on = [...form.querySelectorAll("input[name=work_on]:checked")].map((x) => x.value); const ed = form._areas;
    const a = on.includes("onsite") && ed ? ed.read()[0] : null; if (a && a.admin) return areaLabel(a); if (a && a.country && !on.includes("remote")) return { pending: true }; return on.includes("remote") ? "remote" : null; }
  function foundingBlock(form, d) {
    const box = el("div", { class: "note founding-box", style: "margin-top:14px" });
    let q = ""; try { q = new URLSearchParams(location.search).get("code") || ""; if (q) sessionStorage.setItem("ph_code", q); else q = sessionStorage.getItem("ph_code") || ""; } catch (_) {}
    const input = el("input", { name: "code", value: d.code || q, placeholder: "Optional", autocomplete: "off", autocapitalize: "characters", maxlength: 24, "aria-label": "Founding code" });
    const msg = el("div", { class: "founding-msg", "aria-live": "polite" });
    let board = null, t = null;
    const paint = async () => {
      let market = foundingMarket(form); const code = input.value.trim(); d.code = code;
      if (market && market.pending) { msg.replaceChildren(el("span", {}, "Choose the state or region of your first area to see the founding places left there.")); return; }
      if (!board && sb) { const r = await sb.rpc("founding_board"); board = r.data || null; }
      let row = market && board && (board.markets || []).find((x) => x.market === market);
      if (market && !row && sb) { const r = await sb.rpc("founding_left", { p_market: market }); if (typeof r.data === "number") row = { market, left: r.data }; }
      let chk = null; if (code && sb) { const r = await sb.rpc("founding_check", { p_code: code, p_market: market }); chk = r.data; }
      const place = row ? `Founding places left for ${mktLabel(row.market)}: ${row.left} of ${board ? board.cap : 10}.` : market && chk && chk.left != null ? `Founding places left in ${mktLabel(market)}: ${chk.left} of ${board ? board.cap : 10}.` : "";
      msg.replaceChildren();
      const still = " You can still join. During prelaunch every request is free.";
      if (!market) { if (code) msg.append(el("span", {}, "Say where you work above, then the code is checked for that market.")); }
      else if (!code) { if (place) msg.append(el("b", {}, place), el("span", {}, " Have a founding code? Add it for 12 months free.")); }
      else if (chk && chk.ok) msg.append(el("b", {}, "Founding code accepted: 12 months free."), el("span", {}, ` ${place || ""} The place is held when you press Join and confirmed when your profile is approved.`));
      else if (chk && chk.reason === "full") msg.append(el("b", {}, `The ${board ? board.cap : 10} founding places for ${mktLabel(market)} are taken.`), el("span", {}, still));
      else if (chk && chk.reason === "off") msg.append(el("b", {}, "That code is switched off."), el("span", {}, still + (place ? " " + place : "")));
      else if (chk) msg.append(el("b", {}, "That code is not valid."), el("span", {}, still + (place ? " " + place : "")));
      msg.append(el("span", { class: "hint", style: "display:block;margin-top:6px" }, "Founding places are counted per market: a state or region of a country, and one pool for remote co-hosts."));
    };
    const later = () => { clearTimeout(t); t = setTimeout(() => { paint().catch(() => {}); }, 250); };
    form.addEventListener("input", later); form.addEventListener("change", later);
    box.append(field("Founding code", input), msg); later(); return box;
  }
  function viewJoinCohost(landing) {
    setMeta(S.myCohost ? "Edit your co-host profile · Pairhost" : "Join as a co-host · Pairhost", JOIN_COPY.desc, "/cohosts");
    const d = WZ.cohost; if (d.done) return cohostDone();
    if (!S.loaded) return el("div", { class: "wrap wizard" }, el("h1", {}, "Join as a co-host"), el("p", { class: "sub" }, "Loading…"));
    if (S.user && S.meState === "error") return accountError();
    wzOwned("cohost");
    const editing = !!(S.user && S.myCohost), short = !editing; // a signed-out visitor always gets the two-step flow with the account fields first
    if (!editing && !WZ_SEEN.cohost && wzHasDraft(d)) return wzResumeCard("cohost", "Join as a co-host", "co-host profile");
    WZ_SEEN.cohost = true;
    const steps = short ? ["Join"] : ["Business", "Where", "Help and room"]; const i = short ? 0 : Math.min(Math.max(d.step || 1, 1), 3); // editing: internal steps 1 to 3 (cleanup v219: only what the matcher and the request flow read)
    if (short) { funnel("join_view"); funnel(`join_step_${i + 1}`); }
    const J = JOIN_COPY;
    const toForm = () => { const f = col.querySelector("input[name=full_name], input[name=business_name]"); (f || col).scrollIntoView({ block: f ? "center" : "start", behavior: reducedMotion() ? "auto" : "smooth" }); if (f) f.focus({ preventScroll: true }); };
    const slim = short && (!!S.user || wzHasDraft(d)); // signed in, or carrying on with a saved draft: past the pitch already, so the form comes straight after the heading
    const col = short ? el("div", { class: "req-main" }) : null;
    const wrap = slim
      ? el("div", { class: "wrap cohost-one" }, el("header", { class: "lhead" }, el("p", { class: "eyebrow" }, J.eyebrow), el("h1", {}, "Join as a co-host"), el("p", { class: "sub" }, J.fine)), el("div", { class: "req-layout single" }, col))
      : short
      ? el("div", { class: "wrap cohost-one join-landing" },
          el("header", { class: "jl-hero" },
            el("div", { class: "jl-copy" }, el("p", { class: "eyebrow" }, J.eyebrow), el("h1", {}, "Join as a co-host"), el("p", { class: "sub" }, J.sub),
              el("ul", { class: "jl-rules" }, J.rules.map((t) => el("li", {}, ico("check"), el("span", {}, t)))),
              el("div", { class: "hm-cta" }, el("button", { class: "btn primary lg", type: "button", onclick: toForm }, "Join as a co-host")),
              el("p", { class: "fine" }, J.fine)),
            requestSample()),
          J.qa.map((s) => qaSec(s,
            s.id === "jl-why" ? el("p", { class: "fine" }, "Airbnb's rules are from its Help Centre, read 21 December 2026: ", extLink(SRC.req, "requirements to join"), " and ", extLink(SRC.where, "where the network runs"), ".") : null,
            s.id === "jl-cost" ? el("p", { class: "jl-more" }, el("a", { class: "btn btn-arrow", href: "/pricing" }, "Pricing in full")) : null)),
          el("p", { class: "say jl-formhd", id: "join-form" }, J.form),
          el("div", { class: "req-layout single" }, col))
      : el("div", { class: "wrap wizard cohost-one" }, el("h1", {}, "Edit your co-host profile"), el("p", { class: "sub" }, "Three short steps. What you enter here decides which requests are offered to you. Owners see your name, business and contact details only after they choose you."), stepper(steps, i - 1), el("p", { class: "qstep-n" }, `Step ${i} of ${steps.length}`));
    const form = wizardForm();
    const back = (to) => el("button", { class: "btn", type: "button", onclick: () => stepBack("cohost", to, form) }, "Back");
    form.noValidate = true;
    const next = (fn, final) => async (e) => { e.preventDefault(); const b = form.querySelector("button[type=submit]"); b.disabled = true; formMsg(form, "");
      { const r = requiredMissing(form), picks = form._picks ? form._picks() : [];  // picks: [phrase, field name] pairs for option groups that need an answer
        if (r.all.length || picks.length) {
          fieldErrs(form); const targets = [], names = new Set();
          [...r.empty.map((x) => [x, "Fill in"]), ...r.bad.map((x) => [x, "Check"])].forEach(([x, verb]) => { if (names.has(x.name)) return; names.add(x.name); const g = markField(form, x.name, `${verb} ${fieldLabel(x)}${/[?.]$/.test(fieldLabel(x)) ? "" : "."}`); if (g) targets.push(g); });
          picks.forEach(([msg, name]) => { if (names.has(name)) return; names.add(name); const g = markField(form, name, msg); if (g) targets.push(g); });
          targets.sort((a, c) => (a.compareDocumentPosition(c) & 4 ? -1 : 1)); const first = targets[0]; const f0 = first && (first.matches("input,select,textarea,button") ? first : first.querySelector("input,select,textarea"));
          const n = targets.length; formMsg(form, n === 1 ? "1 thing to fix. It is marked above." : `${n} things to fix. Each is marked at its field.`);
          if (first) first.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" }); if (f0) try { f0.focus({ preventScroll: true }); } catch (_) {}
          const clear = (e) => { const x = e.target; if (!x || !x.name) return; const line = form.querySelector("#err-" + CSS.escape(x.name)); if (!line) return; const ok = x.type === "radio" || x.type === "checkbox" ? form.querySelector(`[name="${CSS.escape(x.name)}"]:checked`) : String(x.value).trim() && (!x.validity || x.validity.valid); if (ok) { line.remove(); form.querySelectorAll(`[name="${CSS.escape(x.name)}"]`).forEach((y) => { y.removeAttribute("aria-invalid"); if (y.dataset.hintId) y.setAttribute("aria-describedby", y.dataset.hintId); else y.removeAttribute("aria-describedby"); }); } };
          form.addEventListener("input", clear); form.addEventListener("change", clear);
          b.disabled = false; return; } }
      try { Object.assign(d, readForm(form)); if (fn) await fn(); if (final) return; d.step = i + 1; saveWz("cohost"); render(); } catch (err) { formMsg(form, plainErr(err)); b.disabled = false; } };
    const m = editing ? S.myCohost : null;
    const needAccount = () => { try { Object.assign(d, readForm(form)); } catch (_) {} d.step = 0; saveWz("cohost"); toast(NEED_ACCOUNT, "err"); render(); };
    if (m && !d.prefilled) { Object.assign(d, { business_name: m.business_name, display_name: m.display_name, business_type: m.business_type, years_experience: m.years_experience || null, properties_managed: m.properties_managed || null, headline: m.headline, towns: m.towns, remote_ok: m.remote_ok ? ["yes"] : [], hosting_style: m.hosting_style, property_tiers: m.property_tiers, services: m.services, specialties: m.specialties || [], capacity_open: m.capacity_open, bed_min: m.bed_min, bed_max: m.bed_max, capacity_when: m.capacity_when, fee_model: m.fee_model, fee_low: m.fee_low, fee_high: m.fee_high, onboarding_fee: m.onboarding_fee, min_term_months: m.min_term_months, response_time_hours: m.response_time_hours, bio: m.bio, how_i_work: m.how_i_work, properties_i_take_on: m.properties_i_take_on, intro_video_url: m.intro_video_url, insured: m.insured ? ["yes"] : [], registered_business: m.registered_business ? ["yes"] : [], insurance_doc_path: m.insurance_doc_path, portfolio: m.portfolio, photo_url: m.photo_url, prefilled: true }); saveWz("cohost");
      if (sb) sb.from("cohost_references").select("*").eq("cohost_profile_id", m.id).then(({ data }) => { d.references = (data || []).map((r) => ({ name: r.name, email: r.email, property: r.property })); saveWz("cohost"); }); }
    let joinFacts = null;
    if (i === 0 && !short) { form.append(accountStep(d), el("button", { class: "btn primary lg", type: "submit" }, "Continue")); form.onsubmit = next(async () => { if (!sb) throw new Error("We could not reach Pairhost. Check your connection and try again."); await ensureAccount(d, "cohost"); }); }
    if (short) { const sel = d.towns || []; const joinErr = formErr(); form.noValidate = true;
      form.classList.add("numbered");
      form.append(el("h2", { class: "form-sec" }, S.user ? "Your business" : "Your account"), S.user ? el("div", { class: "note" }, `Signed in as ${S.user.email}. This account has no co-host profile yet; the form below makes it.`) : el("div", { class: "stack" }, refNote(), appleButton(curPath()), el("div", { class: "two" }, field("Your first and last name", el("input", { name: "full_name", required: true, autocomplete: "name", value: d.full_name || "" }), "Owners do not see your name until they choose you."), field("Business name", el("input", { name: "business_name", required: true, value: d.business_name || "" }), "Working solo? Use your own name.")),
          el("div", { class: "two" }, field("Email", el("input", { type: "email", name: "email", required: true, autocomplete: "email", value: d.email || "" }), "For signing in. An owner sees it only after they choose you."), field("Mobile phone (optional)", el("input", { type: "tel", name: "phone", autocomplete: "tel", inputmode: "tel", placeholder: "+ country code and number", value: d.phone || S.profile?.phone || "" }), "Any country. Start with the country code. Owners see it only after they choose you.")),
          field("Password", el("input", { type: "password", name: "password", required: true, minlength: 8, placeholder: "8+ characters", autocomplete: "new-password" }), "At least 8 characters.")),
        S.user ? field("Business name", el("input", { name: "business_name", required: true, value: d.business_name || "" }), "Working solo? Use your own name.") : null,
        el("h2", { class: "form-sec" }, "Where do you work?"),
        workChoice(d.work_on),
        (() => { const ed = areasEditor(d.areas); form._areas = ed; return el("div", { class: "workarea wa-onsite", hidden: true }, el("h2", { class: "form-sec" }, "Areas you cover on site"), ed.node); })(),
        el("div", { class: "workarea wa-onsite" }, el("h2", { class: "form-sec" }, "What do you do on site?"), el("p", { class: "hint" }, "Tick what you offer. Requests are offered to you only for help you tick."), checks("services", T.services, d.services || [])),
        el("div", { class: "workarea wa-remote", hidden: true }, el("h2", { class: "form-sec" }, "What can you do remotely?"), checks("remote_services", REMOTE_SERVICES, d.remote_services || []),
          el("div", { class: "two" }, field("Languages you speak", el("input", { name: "languages", value: d.languages || "English", placeholder: langEg() }), "Separate with commas."), field("Your time zone", tzSelect(d.timezone), "Set from this device. Pick another if it is wrong."))),
        el("h2", { class: "form-sec" }, "Your experience and fee"), el("p", { class: "hint" }, "Owners compare up to three co-hosts on these three answers."), (joinFacts = factsFields(null, d)).node,
        foundingBlock(form, d),
        joinErr, el("button", { class: "btn primary lg", type: "submit" }, "Join as a co-host"), el("p", { class: "fine", style: "text-align:left;margin:8px 0 0" }, "Free. No card. Owners never see your email, phone, website, surname or business name until the owner chooses you. You can change your answers later in Edit profile."));
      wireWorkMode(form); applyInputHints(form); nameGroups(form, ["work_on", "services", "remote_services"]);
      { const keep = () => { try { const o = readForm(form); delete o.password; Object.assign(d,  /* saveWz leaves the password out of storage; d keeps it for a submit in flight */ o); d.work_on = [].concat(o.work_on || []); if (form._areas) d.areas = form._areas.read(true); saveWz("cohost"); } catch (_) {} };
        const later = () => { clearTimeout(form._keep); form._keep = setTimeout(keep, 400); }; form.addEventListener("input", later); form.addEventListener("change", later); }
      { const ph = form.querySelector("input[name=phone]"), ct = form.querySelector("select[name=area_country_0]");
        const eg = () => { if (!ph) return; ph.placeholder = ct && form.querySelector("input[name=work_on][value=onsite]:checked") ? countryEg(ct.value)[1] : "+ country code and number"; };
        form.addEventListener("input", eg); form.addEventListener("change", eg); eg(); }
      const check = (o) => {
        const E = [];
        if (!S.user) {
          if (String(o.full_name || "").trim().split(/\s+/).filter((w) => w.length > 0).length < 2) E.push(["Type your first and last name.", "full_name"]);
          if (String(o.business_name || "").trim().length < 2) E.push(["Type your business name, or your own name if you work solo.", "business_name"]);
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(o.email || "").trim())) E.push(["Type the email you will sign in with.", "email"]);
          if (o.phone && !phoneOk(o.phone)) { const eg = form.querySelector("input[name=phone]").placeholder; E.push([phoneMsg(o.phone, /\d/.test(eg) ? eg : "") + " Or leave it empty.", "phone"]); }
          if (String(o.password || "").length < 8) E.push(["Choose a password of at least 8 characters.", "password"]);
        } else if (String(o.business_name || "").trim().length < 2) E.push(["Type your business name, or your own name if you work solo.", "business_name"]);
        const on = [].concat(o.work_on || []);
        if (!on.length) E.push(["Choose where you work: on site, remote, or both.", "work_on"]);
        if (on.includes("onsite")) {
          [...form.querySelectorAll(".area-row")].filter((r) => !r._pf.cSel.value || !r._pf.regionValue()).forEach((bad) => E.push(!bad._pf.cSel.value ? ["Choose the country you work in.", bad._pf.cSel.name] : [isUS(bad._pf.cSel.value) ? "Choose the state you work in." : "Type the region or state you work in.", bad.querySelector("select[data-us]:not([disabled])") ? bad.querySelector("select[data-us]").name : bad.querySelector("input[name^=area_region]").name]));
          if (!(o.services || []).length) E.push(["Tick at least one thing you do on site.", "services"]);
        }
        if (on.includes("remote") && !(o.remote_services || []).length) E.push(["Tick at least one thing you can do remotely.", "remote_services"]);
        joinFacts.read().errs.forEach((x) => E.push(x));
        return E.length ? E : null;
      };
      const validate = liveCheck(form, joinErr, check);
      const someWork = (o) => [].concat(o.work_on || []).length > 0;
      col.append(formProgress(form, [{ fields: ["full_name", "business_name", "email", "phone", "password"] }, { fields: ["work_on"], need: someWork }, { fields: ["services", "remote_services"], prefix: "area_", need: someWork }, { fields: ["years_experience", "homes_now", "fee_kind", "fee_pct_low", "fee_pct_high", "fee_flat_low", "fee_flat_high", "fee_currency"] }], check));
      form.onsubmit = async (e) => { e.preventDefault(); const b = form.querySelector("button[type=submit]"); if (b.disabled || !validate()) return; b.disabled = true; joining = true;
        try { if (!sb) throw new Error("We could not reach Pairhost. Check your connection and try again."); const o = readForm(form); Object.assign(d, o);
          const on = [].concat(o.work_on || []); d.work_on = on; const onsite = on.includes("onsite"), remote = on.includes("remote");
          const areas = onsite ? form._areas.read() : []; d.areas = areas; const mode = onsite && remote ? "both" : remote ? "remote" : "onsite";
          let ph = null; if (o.phone) { ph = anyPhone(o.phone); d.phone = ph; }
          const fresh = !S.user;
          if (fresh) { const { data: jc } = await sb.rpc("cohost_join_check"); if (jc && jc.ok === false) throw new Error(jc.message); }
          await ensureAccount(d, "cohost"); if (!S.user) throw new Error("Could not sign you in. Try again.");
          if (S.myCohost) { WZ.cohost = {}; saveWz("cohost"); go("/me"); toast("You already have a co-host profile. Here it is."); return; }
          const towns = []; const dn = d.display_name || shortName(d.full_name || S.profile?.full_name || "") || "Co-host";
          const row = { user_id: S.user.id, slug: d.business_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Math.random().toString(36).slice(2, 6), business_name: d.business_name, display_name: dn, business_type: "solo", headline: null, towns, counties: [...new Set(towns.map((t) => (HM.townBySlug(t) || {}).county).filter(Boolean))], remote_ok: remote, work_mode: mode, onsite, remote, areas, country: areas[0] ? nameOfCountry(areas[0].country) : null, region: areas[0] ? areas[0].admin : null, remote_services: remote ? [].concat(d.remote_services || []) : [], languages: remote ? String(d.languages || "English").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 8) : [], timezone: remote ? d.timezone || null : null, invite_code: (d.code || "").trim().toUpperCase() || null, years_experience: 0, properties_managed: 0, hosting_style: [], property_tiers: [], services: onsite ? [].concat(d.services || []) : [], specialties: [], capacity_open: 1, capacity_when: "now", accepting_clients: true, fee_model: "percentage", fee_low: null, fee_high: null, portfolio: [], hue: Math.floor(Math.random() * 360), ...(joinFacts.read().patch || {}) };
          track("cohost_profile_submitted", { areas: areas.length, short: true, mode }); track("join_submit");
          const { error } = await sb.from("cohost_profiles").insert(row).select().single();
          if (error) { if (fresh && d._created) { delete d._created; let gone; try { gone = !(await callFn("delete-account", { confirm: "DELETE" })).error; } catch (_) { gone = false; } try { await sb.auth.signOut(); } catch (_) {} S.user = null; S.profile = null; S.myCohost = null; renderHeader();
              throw said((errKind(error.message) === "rate" ? MSG.rate : "Your profile could not be saved. " + plainErr(error)) + (gone ? " The account was not kept, so you can try again with the same email." : " Your account may already exist. Sign in with the email and password you just typed, then finish your profile.")); }
            throw error; }
          { await sb.from("profiles").update({ role: S.profile?.role === "owner" ? "both" : "cohost", ...(ph ? { phone: ph } : {}) }).eq("id", S.user.id); }
          WZ.cohost = { done: true }; saveWz("cohost"); await loadMe(); await loadData(); render();
        } catch (err) { b.disabled = false; refocus(b); showErr(joinErr, err && err.said ? err.message : netText(err && err.message) ? saveFailText("Your profile", err) : /too many (requests|sign-ups)/i.test(String(err && err.message)) ? plainErr(err) : authText(err)); } finally { joining = false; } }; }
    if (!short && i === 1) { form.append(el("div", { class: "two" }, field("Business name", el("input", { name: "business_name", required: true, value: d.business_name || "" }), "Working solo? Use your own name."), field("Your name as shown", el("input", { name: "display_name", required: true, value: d.display_name || shortName(d.full_name || S.profile?.full_name || ""), placeholder: "First name and last initial" }), "The owner sees it after they choose you.")),
      el("div", { class: "row-btns" }, el("span", {}), el("button", { class: "btn primary lg", type: "submit" }, "Continue"))); form.onsubmit = next(); }
    if (!short && i === 2) {
      const cur = m || {}; const ed = areasEditor(d.areas ?? cur.areas); form._areas = ed;
      form.append(el("p", { class: "hint" }, "Requests are offered to you for homes in the areas you cover on site, and for remote help if you work remotely."),
        workChoice(d.work_on ?? workOnOf(cur)),
        el("div", { class: "workarea wa-onsite" }, el("h2", { class: "form-sec" }, "Areas you cover on site"), ed.node),
        el("div", { class: "workarea wa-remote" }, el("h2", { class: "form-sec" }, "What can you do remotely?"), checks("remote_services", REMOTE_SERVICES, d.remote_services || cur.remote_services || []),
          el("div", { class: "two" }, field("Languages you speak", el("input", { name: "languages", value: d.languages_text ?? ((cur.languages || []).join(", ") || "English"), placeholder: langEg() }), "Separate with commas."), field("Your time zone", tzSelect(d.timezone ?? cur.timezone)))),
        el("div", { class: "row-btns" }, back(1), el("button", { class: "btn primary lg", type: "submit" }, "Continue")));
      wireWorkMode(form);
      form._picks = () => { const o = readForm(form), on = [].concat(o.work_on || []), out = [];
        if (!on.length) out.push(["Choose where you work: on site, remote, or both.", "work_on"]);
        if (on.includes("onsite")) [...form.querySelectorAll(".area-row")].forEach((r) => { if (!r._pf.cSel.value) out.push(["Choose the country you work in.", r._pf.cSel.name]); else if (!r._pf.regionValue()) { const n = r.querySelector("[name^=area_region_]:not([disabled])"); if (n) out.push(["Give this area its state or region.", n.name]); } });
        if (on.includes("remote") && !(o.remote_services || []).length) out.push(["Tick at least one thing you can do remotely.", "remote_services"]);
        return out; };
      form.onsubmit = next(async () => { const o = readForm(form); const on = [].concat(o.work_on || []); const onsite = on.includes("onsite"), remote = on.includes("remote");
        if (!on.length) throw new Error("Choose where you work: on site, remote, or both.");
        const areas = onsite ? ed.read() : [];
        if (onsite && (!areas.length || [...form.querySelectorAll(".area-row")].some((r) => !r._pf.cSel.value || !r._pf.regionValue()))) throw new Error("Give each area its country and state or region.");
        if (remote && !(o.remote_services || []).length) throw new Error("Tick at least one thing you can do remotely.");
        d.work_on = on; d.areas = areas; d.languages_text = o.languages;
        if (m) { const patch = { onsite, remote, areas, work_mode: onsite && remote ? "both" : remote ? "remote" : "onsite", ...(remote ? { remote_services: [].concat(o.remote_services || []), languages: String(o.languages || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 8), timezone: o.timezone || null } : {}) };
          const { error } = await sb.from("cohost_profiles").update(patch).eq("id", m.id); if (error) throw error; Object.assign(m, patch); } });
    }
    const remoteOnly = (d.work_on || []).length ? !d.work_on.includes("onsite") : !!(m && m.work_mode === "remote");
    if (!short && i === 3) { const ff3 = factsFields(m, d); form.append(
      el("h2", { class: "form-sec" }, "Your experience and fee"), el("p", { class: "hint" }, "Owners compare up to three co-hosts on these answers."), ff3.node,
      remoteOnly ? null : field("What do you do on site?", checks("services", T.services, d.services || []), "Requests are offered to you only for help you tick."),
      el("h2", { class: "form-sec" }, "Room"),
      el("div", { class: "two" }, field("How many more properties can you take on?", el("input", { type: "number", name: "capacity_open", min: 0, max: 50, required: true, value: d.capacity_open ?? "" }), "0 means you are full: no new requests are offered to you until you raise it."), field("Starting when?", el("input", { name: "capacity_when", value: d.capacity_when || "now", placeholder: "now, Jan 2027" }))),
      field("Home sizes you take (bedrooms)", el("div", { class: "two" }, el("input", { type: "number", name: "bed_min", min: 0, max: 20, placeholder: "Fewest", "aria-label": "Fewest bedrooms", value: d.bed_min ?? "" }), el("input", { type: "number", name: "bed_max", min: 0, max: 20, placeholder: "Most", "aria-label": "Most bedrooms", value: d.bed_max ?? "" })), "Optional. Requests outside your range are not offered to you. Leave both blank for any size."),
      el("div", { class: "note" }, m && m.status === "live" ? "Changes save at once and the profile stays live. A new business name or shown name sends it back to review first; you are taken off requests you are waiting on, and they are not offered to you again. New requests that fit are offered to you once it is approved. Owners who already chose you stay listed." : "Saving updates your profile at once. It changes which requests are offered to you; owners see nothing until the owner chooses you."),
      el("div", { class: "row-btns" }, back(2), el("button", { class: "btn primary lg", type: "submit" }, "Save changes")));
      form._picks = () => { const o = readForm(form); return ff3.read().errs.concat([[!remoteOnly && !(o.services || []).length, "a service you do on site", "services"]].filter((x) => x[0]).map((x) => ["Pick " + x[1] + ".", x[2]])).concat(+o.bed_min > +o.bed_max && o.bed_min !== "" && o.bed_max !== "" ? [["Fewest bedrooms must be at most the most.", "bed_max"]] : []); };
      form.onsubmit = next(async () => { const o = readForm(form);
        if (!remoteOnly && !(o.services || []).length) throw new Error("Pick a service you do on site.");
        if (o.bed_min !== "" && o.bed_max !== "" && +o.bed_min > +o.bed_max) throw new Error("Fewest bedrooms must be at most the most.");
        if (!sb) throw new Error("Accounts are offline in this preview."); if (!S.user || !m) throw new Error("Sign in to edit your profile.");
        const cap = d.capacity_open === "" || d.capacity_open == null ? null : +d.capacity_open;
        const facts = ff3.read(); if (facts.errs.length) throw new Error(facts.errs[0][0]);
        const patch = { business_name: d.business_name, display_name: d.display_name, ...(remoteOnly ? {} : { services: [].concat(o.services || []) }), capacity_open: cap, capacity_when: d.capacity_when || "now",
          bed_min: d.bed_min === "" || d.bed_min == null ? null : +d.bed_min, bed_max: d.bed_max === "" || d.bed_max == null ? null : +d.bed_max, accepting_clients: !(cap === 0), ...facts.patch };
        const { data: saved, error } = await sb.from("cohost_profiles").update(patch).eq("id", m.id).select().single(); if (error) throw error;
        track("cohost_profile_updated", { short: true });
        const backToReview = m.status === "live" && saved.status === "pending";
        WZ.cohost = {}; saveWz("cohost"); await loadMe(); await loadData(); go("/me"); toast(backToReview ? "Saved. Your business name or shown name changed, so the profile is back in review." : "Saved. Your profile stays live."); }, true); }
    (col || wrap).append(form); if (short) col.append(el("p", { class: "fine", style: "text-align:left;margin-top:14px" }, "Own a home and want a co-host? ", el("a", { href: "/request", style: "text-decoration:underline" }, "Find a co-host"), el("br"), "Already joined? ", linkBtn("Sign in", () => { openModal(signinView("/me")); })));
    return wrap;
  }
  const leftText = (iso) => { const h = (new Date(iso) - nowMs()) / 36e5; return h <= 0 ? "closed" : h < 1 ? "under 1 hour left" : h > 48 ? `${Math.floor(h / 24)} days left` : `${Math.floor(h)} h left`; };
  function formMsg(form, text) { let m = form.querySelector(":scope > .inline-msg.form-msg"); if (!m) { m = el("p", { class: "inline-msg err form-msg", role: "alert" }); const btns = [...form.querySelectorAll(":scope > .row-btns")].pop(); form.insertBefore(m, btns || null); } m.textContent = text; m.hidden = !text; if (text) m.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" }); return m; }
  function cardMsg(host, text, kind) { let m = host.querySelector(":scope > .inline-msg"); if (!m) { m = el("p", { class: "inline-msg", role: "status", "aria-live": "polite" }); host.append(m); } m.className = "inline-msg " + (kind || "info"); m.textContent = text; m.hidden = !text; return m; }
  const PITCH_MAX = 300;
  const STANDARD_LINES = [["start_2w", "Can start within two weeks"], ["reply_owner_day", "Replies to owners within a day"], ["reply_guest_hour", "Replies to guests within an hour"], ["report_weekly", "Sends a weekly owner report"], ["launch_new", "Has launched new listings from scratch"], ["takeover", "Has taken over listings from another manager"], ["multi_site", "Lists on more than one booking site"], ["dynamic_pricing", "Uses dynamic pricing tools"], ["own_cleaners", "Has a cleaning team they trust"], ["handyman", "Has a handyman on call"], ["visit_in_person", "Can visit the home in person"], ["insured", "Carries business liability insurance"], ["written_agreement", "Works with a written agreement"], ["trial_month", "Open to a trial month"]];
  const lineTexts = (keys) => STANDARD_LINES.filter(([k]) => (keys || []).includes(k)).map(([, v]) => v);
  const sayBlock = (keys, label) => { const xs = lineTexts(keys); return xs.length ? el("div", { class: "cand-note say" }, el("span", { class: "fine" }, label), el("ul", {}, xs.map((x) => el("li", {}, x)))) : null; };
  const cardChip = (o, open) => o.offer_status === "accepted" ? "Chosen" : o.offer_status === "picked" ? "Chosen" : o.offer_status === "forward" ? (o.owner_chose_other ? "Not chosen" : "Waiting for the owner") : open ? leftText(o.expires_at)
    : o.offer_status === "passed" ? (o.closed_reason === "withdrawn" ? "Withdrawn" : "Passed") : o.accepted_at ? "Ended" : o.owner_chose_other ? "Not chosen" : o.closed_reason === "full" ? "Full" : "Closed";
  const dayLong = (iso) => new Date(Date.parse(iso) - 13 * 36e5).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  const under24 = (iso) => !!iso && Date.parse(iso) - nowMs() > 0 && Date.parse(iso) - nowMs() < 864e5;
  const localMoment = (iso) => new Date(iso).toLocaleString("en-US", { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
  function cardState(o, open) {
    if (o.offer_status === "forward" && o.owner_chose_other) return "The owner chose another co-host. You are still on the owner's page, in case they choose you too.";
    if (o.offer_status === "accepted") { const n = +o.chosen_count || 1; return `${n > 1 ? `The owner chose you and ${pl(n - 1, "other co-host", "other co-hosts")}.` : "The owner chose you."} Here is how to reach them.`; }
    if (o.offer_status === "picked") return `The owner chose you. Confirm to see how to reach them${o.confirm_by ? `. You have until ${dayLong(o.confirm_by)}` : ""}.`;
    if (o.offer_status === "forward") return `You put yourself forward. The owner has not chosen yet. ${o.forward_count || 1} of ${o.forward_cap || 3} places are taken.`;
    if (open) return `Offered to ${pl(o.offered_count || 1, "co-host", "co-hosts")}. The owner sees up to three co-hosts and chooses whom to talk to. It is free.`;
    if (o.offer_status === "passed") return o.closed_reason === "withdrawn" ? "You withdrew from this request. Nothing was shared." : "You passed on this request. Nothing was shared.";
    if (o.accepted_at) return "You were introduced to this owner. That introduction ended when your profile was suspended.";
    if (o.owner_chose_other) return "The owner chose another co-host. Nothing was shared with you.";
    if (o.closed_reason === "full" || o.closed_by_accept) return "Three co-hosts have already put themselves forward. Nothing was shared with you.";
    if (o.closed_reason === "unlisted") return "Your profile was not approved at that moment, so you were taken off this request.";
    if (o.closed_reason === "unchosen") return "The owner did not choose anyone. Nothing was shared.";
    if (o.closed_reason === "ended") return "This request closed. Nothing was shared with you.";
    return "This offer closed after 24 hours. Nothing was shared.";
  }
  const PITCH_DRAFTS = new Map();
  async function putForwardModal(o, card, reload, opener) {
    if (opener) { opener.disabled = true; opener.classList.add("is-loading"); }
    const done = () => { if (opener) { opener.disabled = false; opener.classList.remove("is-loading"); } };
    let prof = null; if (o.cohost_profile_id) { const { data, error: re } = await sb.from("cohost_profiles").select("id, years_experience, homes_now, fee_model, fee_low, fee_high, fee_currency, fee_quote, facts_at, last_lines").eq("id", o.cohost_profile_id).maybeSingle(); if (re) { done(); cardMsg(card, plainErr(re), "err"); return; } prof = data; }
    done(); if (!document.body.contains(card)) return;
    const kept = PITCH_DRAFTS.get(o.offer_id) || null;
    const ff = prof && prof.facts_at == null ? factsFields(prof, kept && kept.facts) : null;
    const ta = el("textarea", { rows: 5, maxlength: PITCH_MAX, name: "pitch", dir: "auto", autocomplete: "off", spellcheck: "true", placeholder: "For example: I have run homes like this for six years and answer guests within the hour." });
    if (kept) ta.value = kept.note;
    const count = el("span", { class: "fine pitch-count", "aria-live": "polite", style: "text-align:right;display:block;margin-top:4px" }, `${ta.value.length} of ${PITCH_MAX} characters`);
    ta.addEventListener("input", () => { count.textContent = `${ta.value.length} of ${PITCH_MAX} characters`; count.classList.toggle("over", ta.value.length >= PITCH_MAX); });
    const msg = el("p", { class: "inline-msg err form-msg", role: "alert", hidden: true });
    const lineBox = checks("lines", STANDARD_LINES, kept ? kept.lines : (prof && prof.last_lines) || []);
    const ticked = () => [...lineBox.querySelectorAll("input:checked")].map((i) => i.value);
    const capNote = el("p", { class: "fine", id: "say-cap", role: "status", style: "text-align:left;margin:6px 0 0" });
    const capLines = () => { const full = ticked().length >= 3; lineBox.querySelectorAll("input").forEach((i) => { i.disabled = full && !i.checked; }); capNote.textContent = full ? "3 of 3 chosen. Untick one to choose another." : ""; };
    lineBox.addEventListener("change", capLines); capLines();
    const lineSet = el("fieldset", { class: "say-set", "aria-describedby": "say-cap" }, el("legend", {}, "What should the owner know about you? Choose up to three."), lineBox, capNote);
    const f = el("form", { class: "form", noValidate: true, onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button[type=submit]"); msg.hidden = true;
      { const off = offlineMsg(); if (off) { msg.textContent = off; msg.hidden = false; return; } }
      fieldErrs(f); let patch = null; if (ff) { const r = ff.read(); if (r.errs.length) { const marked = r.errs.map(([m, n]) => markField(f, n, m)); msg.textContent = r.errs.length === 1 ? r.errs[0][0] : `${r.errs.length} answers need a change. Each one is marked above.`; msg.hidden = false; const bad = marked[0] && (marked[0].matches("input,select") ? marked[0] : marked[0].querySelector("input")); if (bad) bad.focus(); return; } patch = r.patch; }
      b.disabled = true; b.classList.add("is-loading");
      if (patch) { const { error: pe } = await sb.from("cohost_profiles").update(patch).eq("id", prof.id); if (pe) { b.disabled = false; b.classList.remove("is-loading"); msg.textContent = "Your answers could not be saved. " + actErr(pe); msg.hidden = false; refocus(b); return; }
        if (S.myCohost && S.myCohost.id === prof.id) Object.assign(S.myCohost, patch, { facts_at: new Date().toISOString() }); }
      const { error } = await sb.rpc("lead_forward", { p_offer_id: o.offer_id, p_pitch: ta.value.trim() || null, p_lines: ticked() }); b.classList.remove("is-loading");
      if (error) { b.disabled = false; const t = actErr(error); msg.textContent = t; msg.hidden = false; refocus(b); if (/Three co-hosts|no longer open|has closed/.test(t)) { setTimeout(() => { closeModal(); reload(o.offer_id); }, 2500); } return; }
      PITCH_DRAFTS.delete(o.offer_id); track("lead_forward"); closeModal(); reload(o.offer_id); } },
      ff ? el("div", {}, el("h3", { style: "margin:0 0 4px" }, "Three quick answers first"), el("p", { class: "fine", style: "text-align:left;margin:0 0 10px" }, "Owners compare co-hosts on these. They are saved to your profile, so you are asked once."), ff.node) : null,
      lineSet,
      el("p", { class: "fine", style: "text-align:left;margin:0 0 12px" }, "The owner sees your experience, homes, fee, help and these lines as they are now. Changing your profile later does not change this card."),
      field("A note for the owner (optional). They see it only if they choose you.", ta, "Your contact details are shared automatically when an owner chooses you, so leave them out."), count,
      el("p", { class: "fine", style: "text-align:left;margin:12px 0" }, "The owner sees up to three co-hosts and chooses whom to talk to. It is free."), msg,
      el("div", { class: "row-btns" }, el("button", { class: "btn primary lg", type: "submit" }, "Put me forward"), el("button", { class: "btn lg", type: "button", onclick: closeModal }, "Cancel")));
    const keep = () => { const { pitch, lines, ...facts } = readForm(f); PITCH_DRAFTS.set(o.offer_id, { note: ta.value, lines: ticked(), facts }); };
    const recheck = () => { const was = [...f.querySelectorAll(".field-err")].map((x) => x.id.slice(4)); if (!ff || !was.length) return; const left = ff.read().errs.filter(([, n]) => was.includes(n)); if (left.length === was.length) return;
      fieldErrs(f); left.forEach(([m, n]) => markField(f, n, m)); msg.textContent = left.length === 1 ? left[0][0] : `${left.length} answers need a change. Each one is marked above.`; msg.hidden = !left.length; };
    f.addEventListener("input", keep); f.addEventListener("change", () => { keep(); recheck(); });
    openModal(el("div", { "data-nofocus": "1" }, el("h2", {}, "Put yourself forward"), f));
  }
  function leadCard(o, reload) {
    const town = o.place || (o.town_slug ? HM.townName(o.town_slug) : "Place not given") + "";
    const where = o.country && o.country !== "United States" && !town.endsWith(o.country) ? `${town}, ${o.country}` : town;
    const modeTxt = { remote: "wants remote help", either: "on site or remote", onsite: "on site" }[o.help_mode || "onsite"] || null;
    const facts = [o.bathrooms != null ? `${o.bathrooms} bath` : null, o.sleeps != null ? `sleeps ${o.sleeps}` : null, o.home_type, o.listed === "listed" ? "already listed" : o.listed === "new" ? "not listed yet" : null, o.rating_band ? `rating ${o.rating_band.toLowerCase()}` : null, o.job, o.start_when ? `start: ${o.start_when.toLowerCase()}` : null].filter(Boolean);
    const open = o.offer_status === "offered" && new Date(o.expires_at) > nowMs();  // the server's clock (SKEW), never the device's alone
    const canAct = !!S.myCohost && S.myCohost.status === "live";
    const card = el("div", { class: "post lead-card", "data-offer": o.offer_id },
      el("div", { class: "top" }, el("h3", {}, `${where}${o.bedrooms != null ? `, ${o.bedrooms === 0 ? "studio" : o.bedrooms + " bedroom"}` : ""}`), el("span", { class: "m" }, cardChip(o, open))),
      el("div", { class: "pills" }, facts.map((f) => el("span", { class: "pill" }, f)), modeTxt ? el("span", { class: "pill" }, modeTxt) : null, (o.features || []).map((f) => el("span", { class: "pill" }, f))),
      o.match_reason ? el("p", { class: "why", style: "margin:8px 0 0" }, el("b", {}, "Why it was offered to you: "), o.match_reason) : null,
      open || o.offer_status === "forward" ? el("p", { class: "locked" }, ico("lock"), "The owner's name, contact details, listing link, note and exact town are shared only if the owner chooses you.") : null,
      o.details_updated_at && o.offered_at && new Date(o.details_updated_at) > new Date(o.offered_at) && o.match_reason !== OWNER_CHANGED_LINE ? el("p", { class: "fine owner-updated", style: "text-align:left;margin:6px 0 0" }, `The owner updated this request ${agoLong(o.details_updated_at)}.`) : null,
      el("p", { class: "fine card-state", tabindex: "-1", style: "text-align:left;margin:6px 0 0" }, cardState(o, open)));
    if (["forward", "picked", "accepted"].includes(o.offer_status)) {
      const xs = lineTexts(o.lines);
      if (xs.length) card.append(el("div", { class: "note say-note", style: "font-size:13px;margin-top:8px" }, el("b", {}, "The owner reads: "), xs.join(". ") + "."));
      if (o.pitch) card.append(el("div", { class: "note pitch-note", style: "font-size:13px;margin-top:8px" }, el("b", {}, o.offer_status === "accepted" ? "Your note to the owner: " : "Your note, shown to the owner only if they choose you: "), o.pitch));
    }
    if (o.question) card.append(el("div", { class: "note", style: "font-size:13px;margin-top:8px" }, el("b", {}, "Your question: "), o.question, el("br"), o.answer ? el("span", {}, el("b", {}, "Owner's answer: "), o.answer) : el("span", { class: "fine" }, o.offer_status === "accepted" ? "Waiting for the owner's answer. It will appear here."
      : open || ["forward", "picked"].includes(o.offer_status) ? "Waiting for the owner's answer. The owner sees your question on their request page." : "The owner did not answer it, and no longer sees it.")));
    if (open && canAct) {
      const ask = !o.question ? el("button", { class: "btn", type: "button", onclick: async (e) => {
        const btn = e.currentTarget; btn.disabled = true; btn.classList.add("is-loading");
        const { data: menu, error: me } = await sb.from("lead_question_menu").select("id, question").eq("active", true).order("sort");
        btn.disabled = false; btn.classList.remove("is-loading");
        if (!document.body.contains(card)) return;
        if (me || !menu || !menu.length) return cardMsg(card, "The questions could not load. Try again in a minute.", "err");
        const opts = el("div", { class: "checks", role: "radiogroup", "aria-label": "Questions", style: "display:grid;gap:8px" }, menu.map((q) => el("label", {}, el("input", { type: "radio", name: "qid", value: q.id, required: true }), q.question)));
        const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const qid = (f.querySelector("input[name=qid]:checked") || {}).value; if (!qid) return toast("Choose a question first", "err"); const b = f.querySelector("button[type=submit]"); b.disabled = true; try { const { error } = await sb.rpc("lead_ask", { p_offer_id: o.offer_id, p_text: qid }); if (error) throw error; closeModal(); toast("Question sent. The owner sees it on their request page."); reload(); } catch (err) { toast(leadErr(err), "err"); b.disabled = false; } } },
          opts, el("p", { class: "fine", style: "text-align:left" }, "The owner answers by picking one of a few short answers. Names and contact details are shared if the owner chooses you."), el("button", { class: "btn primary lg", type: "submit" }, "Send question"));
        openModal(el("div", {}, el("h2", {}, "Ask the owner one question"), f)); } }, "Ask one question") : null;
      card.append(el("div", { class: "ft" }, el("span", {}, ""), el("div", { style: "display:flex;gap:6px;flex-wrap:wrap" }, ask,
        el("button", { class: "btn", type: "button", onclick: async (e) => { if (!confirm("Pass on this request? It will not be offered to you again.")) return; { const off = offlineMsg(); if (off) return cardMsg(card, off, "err"); } e.target.disabled = true; const { error } = await sb.rpc("pass_lead", { p_offer_id: o.offer_id }); if (error) { e.target.disabled = false; toast(leadErr(error), "err"); return reload(o.offer_id); } track("lead_passed"); reload(); } }, "Pass"),
        el("button", { class: "btn primary", type: "button", onclick: (e) => { const off = offlineMsg(); if (off) return cardMsg(card, off, "err"); putForwardModal(o, card, reload, e.currentTarget); } }, "Put me forward"))));
    }
    if (o.offer_status === "forward") {
      card.append(el("div", { class: "ft" }, el("span", {}, ""), el("button", { class: "btn", type: "button", onclick: async (e) => { if (!confirm("Withdraw from this request? The owner will no longer see you, and nothing will be shared. You cannot put yourself forward on it again.")) return; { const off = offlineMsg(); if (off) return cardMsg(card, off, "err"); } e.target.disabled = true; const { error } = await sb.rpc("lead_withdraw", { p_offer_id: o.offer_id }); if (error) { e.target.disabled = false; if (error.code === "P0001") { toast(actErr(error), "err"); return reload(o.offer_id); } return cardMsg(card, actErr(error), "err"); } track("lead_withdrawn"); reload(o.offer_id); } }, "Withdraw")));
    }
    if (o.offer_status === "picked") {
      card.append(el("div", { class: "ft" }, el("span", {}, ""), el("button", { class: "btn primary", type: "button", onclick: async (e) => { e.target.disabled = true; e.target.classList.add("is-loading"); const { error } = await sb.rpc("accept_lead", { p_offer_id: o.offer_id }); e.target.classList.remove("is-loading");
        if (error) { e.target.disabled = false; return cardMsg(card, actErr(error), "err"); }
        track("lead_confirmed"); reload(o.offer_id); } }, "Confirm")));
    }
    if (o.offer_status === "accepted") {
      const box = el("div", { class: "note saved-note", style: "margin-top:8px;font-size:14px" }, "Loading contact…"); card.append(box);
      sb.rpc("lead_contact", { p_offer_id: o.offer_id }).then(({ data, error }) => { if (error || !data) return (box.textContent = error ? leadErr(error) : "Contact not available."); box.replaceChildren(...[
        el("div", {}, el("b", {}, "Owner: "), data.name || "Name not given", el("br"), data.email ? el("a", { href: `mailto:${data.email}`, style: "text-decoration:underline" }, data.email) : null, data.email && data.phone ? " · " : null, data.phone ? el("a", { href: `tel:${data.phone}`, style: "text-decoration:underline" }, data.phone) : null),
        data.listing_url ? el("div", { style: "margin-top:8px" }, "Listing: ", el("a", { href: /^https?:/.test(data.listing_url) ? data.listing_url : "https://" + data.listing_url, target: "_blank", rel: "noopener", style: "text-decoration:underline" }, data.listing_url)) : null,
        data.note ? el("div", { style: "margin-top:8px" }, el("b", {}, "Owner's note: "), data.note) : null,
        el("p", { class: "fine", style: "text-align:left;margin:12px 0 0" }, "Contact the owner directly. They see your name and contact details on their request page.")].filter(Boolean)); });
      if (o.credit_status) card.append(el("p", { class: "fine", style: "text-align:left;margin:6px 0 0" }, o.credit_status === "requested" ? "Reported. Pairhost reviews it." : o.credit_status === "credited" ? "Reviewed: the report was upheld." : "Reviewed: the report was not upheld."));
      else card.append(el("div", { class: "ft" }, el("span", {}, ""), el("button", { class: "btn", type: "button", onclick: () => {
        const why = el("select", { required: true }, el("option", { value: "" }, "Choose a reason"), el("option", { value: "wrong_contact" }, "The contact is wrong"), el("option", { value: "no_answer" }, "No answer after two messages in 7 days"), el("option", { value: "outside_town" }, "The home is not where the request says"), el("option", { value: "other" }, "Something else"));
        const note = el("textarea", { rows: 3, maxlength: 400, placeholder: "What happened (optional)" });
        const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button[type=submit]"); b.disabled = true; try { const { error } = await sb.rpc("lead_bad", { p_offer_id: o.offer_id, p_reason: why.value, p_note: note.value }); if (error) throw error; track("lead_credit_requested", { reason: why.value }); closeModal(); toast("Reported. Pairhost reviews it."); reload(); } catch (err) { toast(leadErr(err), "err"); b.disabled = false; } } },
          field("Reason", why), field("Details", note), el("button", { class: "btn primary lg", type: "submit" }, "Send report"));
        openModal(el("div", {}, el("h2", {}, "Report a problem with this request"), f)); } }, "Report a problem")));
    }
    return card;
  }
  function ownerLeadsSection() {
    const host = el("div", { class: "dash-sec" }); const body = el("div", {}, el("div", { class: "tile" }, el("p", {}, "Loading…")));
    host.append(el("div", { class: "results-hd" }, el("h2", {}, "Offered to you"), el("span", { class: "count" }, "Owners who asked for a co-host")), body);
    const load = async (focusId) => {
      const { data, error } = await sb.from("lead_cards").select("*").order("offered_at", { ascending: false }).limit(50);
      if (error) return body.replaceChildren(el("div", { class: "tile" }, el("p", { role: "alert" }, errKind(error.message) === "slow" ? "The requests are taking longer than expected to load." : errKind(error.message) === "out" ? MSG.out : "The requests could not load."), errKind(error.message) === "out" ? el("a", { class: "btn primary", href: "/signin" }, "Sign in") : el("button", { class: "btn", type: "button", onclick: (e) => { e.target.disabled = true; body.replaceChildren(el("div", { class: "tile" }, el("p", {}, "Loading…"))); load(); } }, "Try again")));
      if (!data.length) return body.replaceChildren(el("div", { class: "tile" }, el("p", {}, "No requests offered to you yet. When an owner asks for help where you work, or for remote help you offer, the request appears here with 24 hours to put yourself forward. The owner sees up to three co-hosts and chooses whom to talk to. It is free.")));
      body.replaceChildren(el("div", { class: "posts" }, data.map((o) => leadCard(o, load))));
      if (focusId) { const st = body.querySelector(`[data-offer="${CSS.escape(focusId)}"] .card-state`); if (st) { st.focus({ preventScroll: true }); st.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" }); } }   // after an action, focus goes to the sentence that says what happened
    };
    load();
    const wake = () => { if (!document.body.contains(host)) { if (host._seen) { document.removeEventListener("visibilitychange", wake); window.removeEventListener("focus", wake); } return; } host._seen = true;
      if (!document.hidden && !document.querySelector(".modal-bg") && !host.querySelector("button.is-loading") && Date.now() - (host._at || 0) > 5000) { host._at = Date.now(); load(); } };
    document.addEventListener("visibilitychange", wake); window.addEventListener("focus", wake);
    return host;
  }
  function cohostStatsSection() {
    const host = el("div", { class: "dash-sec", "data-cohost-stats": "1" });
    sb.rpc("my_lead_stats").then(({ data: d, error }) => {
      if (error || !d) { host.dataset.err = error ? error.message : "empty"; return; }
      const stat = (k, v) => el("div", { class: "rq-stat" }, el("b", { class: /^\d+$/.test(String(v)) ? "" : "txt" }, String(v)), el("span", {}, k));
      const rt = d.median_response_minutes == null ? "none yet" : d.median_response_minutes < 60 ? `${d.median_response_minutes} min` : `${Math.round(d.median_response_minutes / 6) / 10} h`;
      host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "Your numbers")),
        el("div", { class: "tile" }, el("div", { class: "rq-stats", style: "grid-template-columns:repeat(3,1fr)" }, stat("offered", d.offered), stat("put forward", d.forward == null ? 0 : d.forward), stat("introduced", d.introduced == null ? d.accepted : d.introduced)),
          el("div", { class: "rq-stats", style: "grid-template-columns:repeat(3,1fr)" }, stat("open now", d.open), stat("expired", d.expired), stat(d.credit_requested > 0 ? `reports upheld, ${d.credit_requested} in review` : "reports upheld", d.credited), stat("median reply", rt)),
          el("p", { class: "fine", style: "text-align:left;margin:10px 0 0" }, "Put forward means the owner can see you and has not chosen you yet. Introduced means the owner chose you. It is free. An offer closes 24 hours after it reaches you.")));
    });
    return host;
  }
  function adminErrorsSection() {
    const host = el("div", { class: "dash-sec" });
    sb.from("events").select("props,created_at").eq("name", "client_error").gte("created_at", new Date(Date.now() - 7 * 864e5).toISOString()).order("created_at", { ascending: false }).limit(1000).then(({ data }) => {
      const rel = (window.SH_CONFIG && SH_CONFIG.release) || ""; const all = (data || []).filter((r) => !(r.props && r.props.team)); const older = rel ? all.filter((r) => (r.props.v || "") !== rel).length : 0;
      const m = new Map(); all.filter((r) => !rel || (r.props.v || "") === rel).forEach((r) => { const k = (r.props.msg || "?") + "|" + (r.props.where || ""); const o = m.get(k) || { msg: r.props.msg || "?", where: r.props.where || "", n: 0, vids: new Set(), last: r.created_at }; o.n++; if (r.props.vid) o.vids.add(r.props.vid); m.set(k, o); });
      const rows = [...m.values()].sort((a, b) => b.n - a.n).slice(0, 10);
      host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "Errors, last 7 days"), el("span", { class: "count" }, rel ? `Uncaught browser errors in ${rel}${older ? `; ${older} from earlier releases not shown` : ""}` : "Uncaught browser errors")),
        rows.length ? el("div", { class: "posts" }, rows.map((x) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, x.msg), el("span", { class: "st live" }, `${x.n} times · ${x.vids.size || 1} visitors`)), el("p", { class: "fine" }, `${x.where} · last ${new Date(x.last).toLocaleString()}`)))) : el("p", { class: "hint" }, rel ? "No errors logged in this release." : "No errors logged yet."));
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
  const leadWhere = (r) => `${r.place || (r.town_slug ? HM.townName(r.town_slug) : "Place not given")}${r.country && r.country !== "United States" ? ", " + r.country : ""}${r.help_mode === "remote" ? " (remote)" : r.help_mode === "either" ? " (on site or remote)" : ""}`;
  function adminDaySection(pending) {
    const host = el("div", { class: "dash-sec day", id: "admin-day" });
    const go = (id) => () => { const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); };
    const grp = (title, n, rows, empty) => el("div", { class: "day-grp" }, el("div", { class: "day-hd" }, el("b", {}, title), el("span", { class: "chip" + (n ? " warn" : "") }, String(n))), n ? rows : el("p", { class: "fine", style: "text-align:left;margin:4px 0 0" }, empty));
    const row = (text, btn) => el("div", { class: "day-row" }, el("span", {}, text), btn);
    const draw = (all, revs) => {
      const rows = (all || []).filter((r) => cfg.staging || !r.is_test), day = 864e5;
      const noTaker = rows.filter((r) => (r.state === "new" || r.state === "offered") && Date.now() - new Date(r.created_at) > day);
      const qs = rows.flatMap((r) => (r.offers || []).filter((o) => o.question && !o.answer && (o.status === "offered" || o.status === "accepted")).map((o) => [r, o]));
      const cr = rows.flatMap((r) => (r.credits || []).filter((c) => c.status === "requested").map((c) => [r, c]));
      const town = (r) => `${leadWhere(r)}${r.bedrooms != null ? `, ${r.bedrooms} BR` : ""}`;
      const decide = async (id, ok) => { const { error } = await sb.rpc("admin_decide_credit", { p_credit_id: id, p_approve: ok }); if (error) return toast(plainErr(error), "err"); toast(ok ? "Credited" : "Declined"); load(); };
      host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "Your day")),
        grp("Co-host approvals waiting", (pending || []).length, (pending || []).map((c) => row(`${c.business_name} (${workText(c)}), waiting ${ago(c.created_at).replace(" ago", "")}`, el("button", { class: "btn primary", onclick: go("admin-approvals") }, "Review"))), "Nobody waiting."),
        grp("Leads with no taker after 24 h", noTaker.length, noTaker.map((r) => row(`${town(r)}, ${ago(r.created_at)}, ${r.state}`, el("button", { class: "btn primary", onclick: go("admin-leads") }, "Open lead"))), "Every lead under a day old or taken."),
        grp("Questions unanswered", qs.length, qs.map(([r, o]) => row(`${o.business_name} asked about ${town(r)}: ${o.question}`, el("button", { class: "btn primary", onclick: go("admin-leads") }, "Answer"))), "No owner questions waiting."),
        grp("Credit requests", cr.length, cr.map(([r, c]) => row(`${c.business_name || "A co-host"} on ${town(r)}: ${String(c.reason || "").replace(/_/g, " ")}${c.note ? `. "${c.note}"` : ""}`, el("span", { class: "day-btns" }, el("button", { class: "btn", onclick: () => decide(c.id, false) }, "Decline"), el("button", { class: "btn primary", onclick: () => decide(c.id, true) }, "Credit")))), "No credit requests."),
        grp("Reviews waiting", (revs || []).length, (revs || []).map((r) => row(`${r.business_name}: ${r.rating} stars, outside review`, el("button", { class: "btn primary", onclick: go("admin-reviews") }, "Open"))), "Nothing to approve."));
    };
    let revsCache = [];
    const load = () => Promise.all([sb.rpc("admin_leads"), sb.rpc("admin_pending_reviews")]).then(([{ data, error }, { data: rv }]) => { if (error) return host.replaceChildren(el("div", { class: "note" }, "Could not load your day: " + plainErr(error))); revsCache = rv || []; draw(data || [], revsCache); });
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
          el("div", { class: "top" }, el("h3", {}, `${leadWhere(r)}${r.bedrooms != null ? `, ${r.bedrooms} BR` : ""}`), el("span", { class: "st " + (r.state === "accepted" ? "launching" : "live") }, r.state + (r.no_fit ? `, no fit (${r.no_fit})` : ""))),
          el("div", { class: "m" }, `${ago(r.created_at)} · ${r.job || "job not given"}${r.contact ? ` · ${[r.contact.name, r.contact.email, r.contact.phone].filter(Boolean).join(" · ")}` : ""}`),
          r.summary ? el("p", {}, r.summary) : null,
          r.details_updated_at ? (() => { const h = (r.detail_history || []).slice(-1)[0] || {}, was = Object.entries(h.previous || {}).map(([k, v]) => `${CHANGE_WORDS[k] || k}: ${v == null || v === "" ? "empty" : [].concat(v).join(", ")}`).join("; ");
            return el("p", { class: "fine owner-updated", style: "text-align:left;margin:4px 0 0;overflow-wrap:anywhere" }, `The owner updated this request ${agoLong(r.details_updated_at)}: ${changedWords(h.changed)}.${was ? " Before: " + was + "." : ""}`); })() : null,
          el("div", { style: "display:grid;gap:6px;margin-top:8px" }, (r.offers || []).map((o) => el("div", { class: "note", style: "font-size:13px" },
            el("b", {}, o.business_name), ` · ${o.status}${o.status === "offered" ? ", " + leftText(o.expires_at) : ""}${o.credit_rate != null && o.credit_rate > 30 ? ` · credit rate ${o.credit_rate}% (review)` : ""}`,
            o.question ? el("div", {}, el("b", {}, "Question: "), o.question) : null,
            o.question && !o.answer && (o.status === "offered" || o.status === "accepted") ? (() => { const a = el("input", { placeholder: "Owner's answer (contact details are removed)", style: "width:100%;margin-top:6px" }); return el("div", {}, a, el("button", { class: "btn", style: "margin-top:6px", onclick: async () => { if (!a.value.trim()) return; const { error } = await sb.rpc("admin_answer_lead", { p_offer_id: o.id, p_text: a.value }); if (error) return toast(plainErr(error), "err"); toast("Answer saved"); load(); } }, "Save answer")); })() : o.answer ? el("div", {}, el("b", {}, "Answer: "), o.answer) : null))),
          (r.credits || []).filter((c) => c.status === "requested").map((c) => el("div", { class: "note", style: "font-size:13px;margin-top:6px;overflow-wrap:anywhere" }, el("div", {}, `Credit requested by ${c.business_name || "a co-host"}: ${c.reason.replace(/_/g, " ")}${c.note ? `. "${c.note}"` : ""}`), el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;margin-top:8px" }, el("button", { class: "btn", onclick: async () => { const { error } = await sb.rpc("admin_decide_credit", { p_credit_id: c.id, p_approve: false }); if (error) return toast(plainErr(error), "err"); load(); } }, "Decline"), el("button", { class: "btn primary", onclick: async () => { const { error } = await sb.rpc("admin_decide_credit", { p_credit_id: c.id, p_approve: true }); if (error) return toast(plainErr(error), "err"); load(); } }, "Credit")))))) ) : el("div", { class: "tile" }, el("p", {}, "No owner requests yet. They appear when an owner sends the form on /request.")));
    };
    const load = () => sb.rpc("admin_leads").then(({ data, error }) => { if (error) return host.replaceChildren(el("div", { class: "note" }, "Could not load leads: " + plainErr(error))); draw(data || []); });
    host.append(el("div", { class: "tile" }, el("p", {}, "Loading leads…"))); if (sb) load(); return host;
  }
  const REQ_STATE = { new: "Open", offered: "Offered", accepted: "Introduced", credited: "Closed", closed: "Closed" };
  function ownerRequestsSection() {
    const host = el("div", { class: "dash-sec", "data-owner-requests": "" }, el("div", { class: "results-hd" }, el("h2", {}, "My requests")), el("div", { class: "tile" }, el("p", {}, "Loading…")));
    sb.rpc("my_requests").then(({ data, error }) => {
      const rows = data || [];
      const body = error ? el("div", { class: "tile" }, el("p", {}, "Could not load your requests. Try again in a minute."))
        : !rows.length ? el("div", { class: "tile" }, el("p", {}, "No requests yet."), el("a", { class: "btn", href: "/request" }, "Find a co-host"))
        : el("div", { class: "posts" }, rows.map((r) => {
          const acc = r.accepted || [], n = +r.offered || 0;
          const status = acc.length ? "Introduced" : +r.forward > 0 ? "Co-hosts ready" : (REQ_STATE[r.state] || "Open");
          const quiet = (t) => el("p", { class: "fine", style: "text-align:left;margin:10px 0 0" }, t);
          const stat = (k, v) => el("div", { class: "rq-stat" }, el("b", { class: /^\d+$/.test(String(v)) ? "" : "txt" }, String(v)), el("span", {}, k));
          return el("div", { class: "post req-card" },
            el("div", { class: "top" }, el("h3", {}, `${r.place || (r.town_slug ? HM.townName(r.town_slug) : "Your request")}${r.country && r.country !== "United States" ? ", " + r.country : ""}${r.bedrooms != null ? ", " + (r.bedrooms === 0 ? "studio" : r.bedrooms + " BR") : ""}`), el("span", { class: "st " + (acc.length ? "launching" : "live") }, status)),
            el("div", { class: "m" }, `Sent ${ago(r.created_at)}${r.job ? " · " + r.job : ""}`),
            el("div", { class: "rq-stats" }, stat("offered", n), stat("waiting", r.waiting), stat("ready", +r.forward || 0), stat("introduced", acc.length)),
            +r.questions_waiting ? el("div", { class: "note", style: "margin-top:10px" }, el("p", { style: "margin:0 0 10px" }, el("b", {}, `${pl(+r.questions_waiting, "question", "questions")} waiting for you. `), "A co-host asked about your home. Answer on the request page."), el("a", { class: "btn primary", href: r.status_token ? statusHref(r.status_token) : "/requests" }, "Answer now")) : null,
            acc.length ? el("div", { style: "margin-top:10px;display:grid;gap:6px" }, acc.map((a) => el("div", { class: "rq-acc" }, el("span", {}, el("b", {}, "Introduced to "), [a.name, a.business_name !== a.name ? a.business_name : null].filter(Boolean).join(", "), a.email ? el("span", {}, " · ", el("a", { href: `mailto:${a.email}` }, a.email)) : null, a.phone ? el("span", {}, " · ", el("a", { href: `tel:${a.phone}` }, a.phone)) : null)))) : r.state === "closed" || r.state === "credited" ? quiet("This request is closed. You can send a new one at any time.")
              : r.fit_count === 0 && !n ? quiet(noFitText(r, r.region_counts).join(". "))
              : n && !+r.questions_waiting ? quiet(+r.forward > 0 ? `${pl(+r.forward, "co-host is", "co-hosts are")} waiting for your choice. Open the request page to compare them.`
                : +r.waiting > 0 ? "Offered to co-hosts who fit. Nothing to do until a co-host puts themselves forward or asks a question."
                : "No co-host is waiting for your choice right now. Your request stays open and is offered to co-hosts who fit as they join.")
              : null,
            r.status_token ? el("div", { class: "ft" }, el("a", { href: statusHref(r.status_token), style: "text-decoration:underline;font-size:14px" }, "Open the request page"), el("span", {})) : null);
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
  const gradeTrend = (g) => {
    const hist = (g.history && g.history.length ? g.history : [{ fetched_at: g.fetched_at, overall: g.overall, grade: g.grade, parts: g.parts }]);
    const first = hist[0], lastH = hist[hist.length - 1], scored = (lastH.parts || []).filter((p) => p.score != null);
    const fixes = g.fixes || {}, FALLBACK = { title: "Rewrite the title with the town, the bedroom count and your best feature.", photos: "Add photos until you have at least 30, starting with the living room, the beds and the view.", reviews: "Ask every guest for a review soon after checkout.", amenities: "List every amenity guests search for here, such as a hot tub, a fireplace or pets allowed.", terms: "Check the minimum stay and cleaning fee against nearby listings." };
    const next = scored.map((p) => ({ key: p.key, label: p.label, gain: Math.round((100 - p.score) / (scored.length || 1)) })).filter((x) => x.gain >= 1).sort((a, b) => b.gain - a.gain).slice(0, 3);
    const rows = (lastH.parts || []).map((p) => { const o = (first.parts || []).find((x) => x.key === p.key); const d = o && o.score != null && p.score != null ? Math.round(p.score - o.score) : null;
      return el("div", { class: "rq-acc" }, el("span", {}, el("b", {}, p.label + " "), o && hist.length > 1 ? `${o.grade || "n/a"} to ${p.grade || "n/a"}` : (p.grade || "n/a")), el("span", { class: "fine", style: "text-align:right;margin:0" }, d == null || hist.length < 2 ? "" : d === 0 ? "no change" : `${d > 0 ? "+" : ""}${d} points`)); });
    const path = hist.length > 1 ? hist.map((h) => h.overall != null ? String(h.overall) : "n/a").join(" → ") : null;
    return el("div", { class: "gr-trend" },
      hist.length > 1 ? el("div", { class: "note", style: "margin-top:10px" }, el("b", {}, `${hist.length} checks since ${shortDate(first.fetched_at)}: `), path) : null,
      hist.length > 1 ? el("div", { style: "margin-top:8px;display:grid;gap:4px" }, rows) : null,
      next.length ? el("div", { style: "margin-top:12px" }, el("h4", { style: "margin:0 0 6px;font-size:15px" }, `Do these ${next.length === 1 ? "one thing" : next.length + " things"} next`),
        el("ol", { style: "margin:0;padding-left:20px;display:grid;gap:6px;font-size:14px" }, next.map((x) => el("li", {}, el("b", {}, `${x.label}, about +${x.gain} points. `), fixes[x.key] || FALLBACK[x.key] || "Open the full report for the fix.")))) : null);
  };
  function ownerGradesSection() {
    const host = el("div", { class: "dash-sec", "data-owner-grades": "" }, el("div", { class: "results-hd" }, el("h2", {}, "My checked listings")), el("div", { class: "tile" }, el("p", {}, "Loading…")));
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
        btn.disabled = false; btn.textContent = "Check again";
        if (res.status !== "ok" || !res.result || !res.result.grade) return note.replaceChildren(el("p", { class: "fine", style: "text-align:left;color:var(--warn)" }, res.error || "We could not read that listing just now. Try again later."));
        const gr = res.result.grade, nowG = { overall: gr.overall, parts: (gr.parts || []).map((p) => ({ key: p.key, label: p.label, score: p.score, grade: p.grade })) };
        const fetched = res.result.fetched_at || g.fetched_at, newer = new Date(fetched) > new Date(g.fetched_at), t = diffText(gradeDiff(last, nowG));
        track("regrade", { changed: !!t.length, newer });
        if (!newer) return note.replaceChildren(el("div", { class: "note", style: "margin-top:10px" }, `Same result, ${gr.grade || "n/a"} (${gr.overall ?? "n/a"}). Pairhost reads a public listing page at most once a week, and the last read was ${shortDate(g.fetched_at)}. Change something, then check again after a week.`));
        note.replaceChildren(el("div", { class: "note", style: "margin-top:10px" }, el("b", {}, `Now ${gr.grade || "n/a"} (${gr.overall ?? "n/a"}), was ${g.grade || "n/a"} (${g.overall ?? "n/a"}). `), t.length ? "What changed since " + shortDate(g.fetched_at) + ": " + t.join(" · ") : "Nothing changed since " + shortDate(g.fetched_at) + "."));
        Object.assign(g, { fetched_at: fetched, overall: gr.overall, grade: gr.grade, parts: nowG.parts }); sinceBox.style.display = "none";
        g.history = [...(g.history || []), { fetched_at: fetched, overall: gr.overall, grade: gr.grade, parts: nowG.parts }];
        g.fixes = Object.fromEntries((gr.parts || []).filter((p) => p.fix).map((p) => [p.key, p.fix])); trendHost.replaceChildren(gradeTrend(g));
        head.replaceChildren(...headKids(g)); parts.replaceChildren(...chips(g.parts)); last.overall = g.overall; last.parts = g.parts;
      } }, "Check again");
      return el("div", { class: "post gr-card" }, head, parts, sinceBox, trendHost, note, el("div", { class: "ft" }, el("a", { href: `/check?l=${encodeURIComponent(shareOf(g.listing_key))}`, style: "text-decoration:underline;font-size:14px" }, "Open the full report"), btn));
    };
    sb.rpc("my_graded_listings").then(({ data, error }) => {
      const rows = data || [];
      host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "My checked listings"), rows.length ? el("span", { class: "count" }, String(rows.length)) : null),
        error ? el("div", { class: "tile" }, el("p", {}, "Could not load your grades. Try again in a minute."))
          : rows.length ? el("div", { class: "posts" }, rows.map(card))
          : el("div", { class: "tile" }, el("p", {}, "No checked listing yet. Paste your Airbnb or Vrbo link while signed in and the result is kept here, so you can check again after your fixes and see what moved."), el("a", { class: "btn primary", href: "/check" }, "Check my listing")));
    });
    return host;
  }
  const workText = (c) => (c.areas || []).length || c.work_mode === "both" || c.work_mode === "onsite" ? [c.onsite !== false && (c.areas || []).length ? "On site in " + c.areas.map((a) => areaLabel(a) + ((a.towns || []).length && a.admin ? ` (${a.towns.join(", ")})` : "")).join("; ") : "", c.remote ? `Remote${(c.remote_services || []).length ? ": " + c.remote_services.join(", ").toLowerCase() : ""}` : ""].filter(Boolean).join(". ") || "Where not set" : c.work_mode === "remote" ? `Remote${(c.remote_services || []).length ? ": " + c.remote_services.join(", ").toLowerCase() : ""}` : c.work_mode === "elsewhere" ? `On site in ${[c.region, c.country].filter(Boolean).join(", ")}` : `On site: ${(c.towns || []).map((t) => HM.townName(t)).join(", ") || "no towns picked yet"}`;
  function viewMe() {
    setMeta("Dashboard · Pairhost", "Your Pairhost dashboard.", "/me");
    { const g = accountGate(); if (g) return g; }
    if (!S.user) return el("div", { class: "wrap board" }, el("div", { class: "modal", style: "margin:40px auto;box-shadow:none;border:1px solid var(--line)" }, signinView("/me")));
    const c = S.myCohost;
    const main = el("div", { class: "wrap board" }, el("div", { class: "board-hd" }, el("div", { class: "me-hd" }, el("div", { class: "avatar", "aria-hidden": "true" }, String(S.profile?.full_name || S.user.email || "P").trim().charAt(0).toUpperCase()), el("div", {}, el("h1", {}, `Hi${S.profile?.full_name ? ", " + S.profile.full_name.split(" ")[0] : ""}`), el("p", {}, S.user.email))),
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, isCohostSide() ? el("a", { class: "btn primary", href: "/leads" }, "Requests offered to you") : el("a", { class: "btn primary", href: "/request" }, "Find a co-host"))));
    if (c) {
      const st = c.status === "live" ? ["Live", "launching"] : c.status === "pending" ? ["Waiting for review", "live"] : c.status === "suspended" ? ["Suspended", "underperforming"] : [c.status, "underperforming"];
      main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "My co-host profile")),
        el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, c.business_name), el("span", { class: "st " + st[1] }, st[0])),
          el("p", {}, workText(c)),
          (c.services || []).length && c.work_mode !== "remote" ? el("p", { class: "fine", style: "text-align:left;margin:0" }, "On site: " + c.services.join(", ")) : null,
          el("p", { class: "fine", style: "text-align:left;margin:8px 0 0", hidden: !(c.areas || []).length && !c.remote && ["live", "pending"].includes(c.status) }, c.status === "live" ? "Requests that fit where you work and what you do are offered to you below." : c.status === "pending" ? "Every profile is reviewed before it goes live. Requests are offered to you once it is approved. The result shows here." : "This profile is not receiving requests. Write to support@pairhost.co with any question."),
          !(c.areas || []).length && !c.remote && ["live", "pending"].includes(c.status) ? el("div", { class: "note no-area", style: "margin:12px 0 0" }, el("b", {}, "No requests can be offered to you yet"), el("p", { class: "fine", style: "text-align:left;margin:4px 0 10px" }, "Your profile has no area you cover on site and is not set to work remotely. Requests are offered by where you work, so add an area (or choose remote) to be offered requests."), el("a", { class: "btn primary", href: "/cohosts", onclick: () => { WZ.cohost = { step: 2 }; saveWz("cohost"); } }, "Add where you work")) : null,
          c.founding_until ? el("p", { class: "fine", style: "text-align:left;margin:4px 0 0" }, `Founding co-host: free until ${shortDate(c.founding_until)}.`) : null,
          el("div", { class: "ft" }, el("a", { class: "btn", href: "/cohosts", onclick: () => { WZ.cohost = { step: 1 }; saveWz("cohost"); } }, "Edit profile"), el("span", {})))));
      if (sb) main.append(ownerLeadsSection(), cohostStatsSection());
    }
    if (sb && isOwnerSide()) main.append(ownerRequestsSection());
    if (sb && isOwnerSide()) { const g = ownerGradesSection(); g.hidden = true; main.append(g); new MutationObserver(() => { g.hidden = !g.querySelector(".gr-card"); }).observe(g, { childList: true, subtree: true }); }
    if (S.profile?.is_admin) main.append(el("div", { class: "dash-sec" }, el("a", { class: "btn", href: "/admin" }, "Admin panel")));
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Account")), el("div", { class: "tile acct-tile" },
      el("p", {}, `Signed in as ${S.user.email}.`), el("div", { class: "row-btns" }, el("a", { class: "btn", href: "/preferences" }, "Notices"), el("button", { class: "btn", type: "button", onclick: signOut }, "Sign out")))));
    if (sb) main.append(el("div", { class: "dash-sec danger" }, el("div", { class: "results-hd" }, el("h2", {}, "Delete account")), el("div", { class: "tile" }, el("p", {}, "Delete your account: your profile, conversations, photos, documents and your sign-in."), el("button", { class: "btn danger", onclick: deleteAccountDialog }, "Delete my account"))));
    return main;
  }
  async function viewPreferences() {
    const main = el("div", { class: "wrap board", style: "max-width:640px" });
    setMeta("Notices · Pairhost", mailOn() ? "How Pairhost tells you about your requests. No text messages and no marketing." : "How Pairhost tells you about your requests. No email or text messages today, and no marketing.", "/preferences");
    if (!S.user || !sb) { main.append(el("h1", {}, "Notices"), el("div", { class: "modal", style: "margin:24px auto;box-shadow:none;border:1px solid var(--line)" }, signinView("/preferences"))); return main; }
    const co = isCohostSide(), ow = isOwnerSide();
    main.append(el("h1", {}, "Notices"), el("p", { class: "lead" }, `Signed in as ${S.user.email}. ${mailOn() ? "Pairhost emails you about your own requests only. It sends no text messages, and no marketing at all." : "Pairhost sends no email and no text messages today, and no marketing at all."}`),
      el("ul", { style: "text-align:left;line-height:1.6" },
        co ? el("li", {}, el("b", {}, "Requests offered to you. "), "They appear under ", el("a", { href: "/leads", style: "text-decoration:underline" }, "Requests"), ", along with an owner's answer to your question and whether the owner chose you. " + (mailOn() ? "Pairhost emails you when a request is offered to you, when an owner answers you and when an owner chooses you." : "Do not wait for an alert: open that page to see what is new.")) : null,
        ow ? el("li", {}, el("b", {}, "Your requests. "), "What happens to a request, a co-host's question, the co-hosts who put themselves forward and who you chose are on your private request page. " + (mailOn() ? "If you gave an email address with the request, Pairhost emails you when a co-host is ready to choose from. " : "Pairhost sends no email or alert about it today, so open the page to see what is new. ") + "Under Keep this request, that page shows ways to keep its link.") : null,
        !co && !ow ? el("li", {}, "Notices about your requests appear on the pages you open on Pairhost.") : null),
      el("p", { class: "fine", style: "text-align:left" }, "We never sell your details. When an owner chooses a co-host, the two see each other's name and contact details. ", el("a", { href: "/privacy", style: "text-decoration:underline" }, "Privacy policy")));
    return main;
  }
  function contactsSection() {
    const box = el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Contacts")), el("div", { class: "fine", style: "text-align:left" }, "Loading…"));
    Promise.all([sb.rpc("admin_contacts_summary"), sb.from("marketing_contacts").select("*").order("created_at", { ascending: false }).limit(5000), sb.from("profiles").select("id").eq("is_admin", true)]).then(([{ data: sum, error: e1 }, { data: rows, error: e2 }, { data: adm }]) => {
      const adminIds = new Set((adm || []).map((x) => x.id));
      if (e1 || e2) { box.lastChild.textContent = plainErr(e1 || e2); return; }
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
          el("div", { class: "row-btns" }, el("label", { class: "switch" }, el("input", { type: "checkbox", checked: c.active, onchange: async (e) => { const { error: er } = await sb.rpc("admin_set_founding_code", { p_code: c.code, p_active: e.target.checked }); if (er) toast(plainErr(er), "err"); else toast(c.code + (e.target.checked ? " on" : " off")); load(); } }), "Accepting sign-ups"))))));
    };
    load(); return sec;
  }
  async function viewAdmin() {
    const main = el("div", { class: "wrap board" });
    if (!S.user) { main.append(el("div", { class: "modal", style: "margin:40px auto;box-shadow:none;border:1px solid var(--line)" }, signinView("/admin"))); return main; }
    if (!S.profile?.is_admin) { main.append(el("div", { class: "empty" }, "Admin only.")); return main; }
    main.append(el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, "Admin"), el("p", {}, "Approve co-hosts, watch owner requests, handle reports."))));
    const [{ data: stats }, { data: pending }] = await Promise.all([sb.rpc("admin_stats"), sb.from("cohost_profiles").select("*").eq("status", "pending").order("created_at")]);
    const STAT = { users: "accounts", cohosts_live: "co-hosts live (joined themselves, not seeded)", cohosts_pending: "co-hosts waiting", reports_open: "open reports", threads: "conversations" };
    if (stats) main.append(el("div", { class: "stats-grid" }, Object.entries(STAT).filter(([k]) => k in stats).map(([k, label]) => el("div", { class: "stat" }, el("b", {}, stats[k]), el("span", {}, label)))));
    main.append(adminDaySection(pending));
    main.append(adminFoundingSection());
    main.append(adminLeadsSection());
    main.append(adminMarketsSection());
    main.append(adminErrorsSection());
    main.append(contactsSection());
    const act = async (fn, msg) => { const { error } = await fn(); if (error) return toast(plainErr(error), "err"); toast(msg); await loadData(); rerender(); };
    const checklist = el("details", { class: "more", style: "margin-bottom:14px" }, el("summary", {}, "Checklist: the two-minute version"), el("ol", { style: "margin:10px 0 0;padding-left:20px;font-size:14px;color:#444" }, APPROVAL_STEPS.map((t) => el("li", { style: "margin-bottom:6px" }, t))), el("p", { class: "fine", style: "text-align:left;margin-top:8px" }, "Full version, disqualifiers and the six paste-ready messages: docs/trust/approval-checklist.md."));
    main.append(el("div", { class: "dash-sec", id: "admin-approvals" }, el("div", { class: "results-hd" }, el("h2", {}, `Co-hosts awaiting review (${(pending || []).length})`)), checklist,
      (pending || []).length ? el("div", { class: "posts" }, pending.map((c) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, c.business_name), el("span", { class: "m" }, ago(c.created_at))), el("div", { class: "m" }, `${c.display_name} · ${expLine(c)}`), el("p", {}, workText(c) + ((c.services || []).length && c.work_mode !== "remote" ? ". On site: " + c.services.join(", ") : "")), c.invite_code ? el("div", { class: "m" }, `Founding code: ${c.invite_code}`) : null, !c.bio ? el("div", { class: "note", style: "font-size:13px" }, el("b", {}, "Short profile. "), "This co-host used the one-screen join, so bio, years, fees and listings are blank by design. Approve if the name, business and place look real; they add the rest from their dashboard.") : null,
        (c.portfolio || []).length ? el("div", { class: "m" }, "Portfolio: ", c.portfolio.map((p, i) => [i ? ", " : "", p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener", style: "text-decoration:underline" }, p.title) : p.title, p.rating ? ` (${(+p.rating).toFixed(2)} · ${p.review_count || "?"} reviews, reported)` : "", p.checked ? (p.checked.rating != null ? el("span", { style: `font-weight:600;color:${p.rating && Math.abs(+p.rating - +p.checked.rating) > 0.1 ? "#b45309" : "#0b5f59"}` }, ` → page shows ${(+p.checked.rating).toFixed(2)} · ${p.checked.review_count ?? "?"} reviews, checked ${ago(p.checked.at)}`) : el("span", { style: "color:#6a6a6a" }, ` → not readable (${p.checked.note || "no rating"}), keep "reported"`)) : null]), el("button", { class: "btn", style: "margin-left:8px;padding:2px 8px;font-size:12px", onclick: async (e) => { e.target.disabled = true; e.target.textContent = "Checking…"; const { data, error } = await sb.functions.invoke("check-portfolio", { body: { profile_id: c.id } }); if (error) { toast(plainErr(error), "err"); e.target.disabled = false; e.target.textContent = "Check listings"; return; } const got = (data?.results || []).filter((r) => r.rating != null).length; toast(got ? `Read ${got} of ${(data.results || []).length} listing pages` : "The listing pages could not be read; keep the reported numbers"); await loadData(); rerender(); } }, "Check listings")) : el("div", { class: "m" }, "No listing links given."),
        el("div", { class: "m" }, `Capacity: ${c.capacity_open ?? "?"} more${c.capacity_when ? " from " + c.capacity_when : ""} · ${c.insured ? "insured" : "not insured"} · ${c.registered_business ? "registered business" : "not registered"} · onboarding ${c.onboarding_fee != null ? money(c.onboarding_fee) : "?"} · ${c.min_term_months ? c.min_term_months + "-mo min" : "no minimum"}`,
          c.insurance_doc_path ? el("button", { class: "btn", style: "margin-left:8px;padding:2px 8px;font-size:12px", onclick: async () => { const { data, error } = await sb.storage.from("docs").createSignedUrl(c.insurance_doc_path, 600); if (error) return toast(plainErr(error), "err"); window.open(data.signedUrl, "_blank"); } }, "Insurance doc") : null,
          c.intro_video_url ? [" · ", el("a", { href: c.intro_video_url, target: "_blank", rel: "noopener", style: "text-decoration:underline" }, "intro video")] : null),
        (() => { const box = el("div", { class: "m" }, "References: loading…"); sb.from("cohost_references").select("*").eq("cohost_profile_id", c.id).then(({ data }) => { box.innerHTML = ""; box.append("References: ", ...((data || []).length ? (data || []).map((r, i) => `${i ? " · " : ""}${r.name} <${r.email}>${r.property ? ", " + r.property : ""}`) : [el("span", { style: "color:#b45309" }, "none given")])); }); return box; })(),
        (() => { const k = c._chk = { listing: false, references_called: 0, insurance: false, video: false };
          const cb = (key, label) => el("label", { style: "display:flex;gap:6px;align-items:center;font-size:13px" }, el("input", { type: "checkbox", onchange: (e) => { k[key] = e.target.checked; } }), label);
          const refs = el("select", { onchange: (e) => { k.references_called = +e.target.value; } }, [0, 1, 2].map((n) => el("option", { value: n }, n)));
          return el("div", { class: "note", style: "margin:8px 0;display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:13px" }, el("b", {}, "What you checked (shown to owners):"), cb("listing", "Live listing reviewed"), el("label", { style: "display:flex;gap:6px;align-items:center" }, "References called", refs), cb("insurance", "Insurance document seen"), cb("video", "Intro video watched")); })(),
        el("div", { class: "ft" }, el("button", { class: "btn", onclick: () => { if (!confirm(`Reject ${c.business_name}? The profile is not offered requests and any founding place it held is freed. You can undo this under Rejected co-hosts.`)) return; act(() => sb.rpc("admin_set_cohost_status", { p_id: c.id, p_status: "suspended" }), `Rejected ${c.business_name}. Undo it under Rejected co-hosts.`); } }, "Reject"), el("div", { style: "display:flex;gap:6px" }, el("button", { class: "btn", onclick: () => act(() => sb.rpc("admin_set_cohost_status", { p_id: c.id, p_status: "live", p_verified: false, p_checks: c._chk }), "Live. Requests that fit are offered to this co-host.") }, "Approve"), el("button", { class: "btn primary", onclick: () => { if (!c._chk.listing) return toast("Verify means you checked a live listing. Tick \"Live listing reviewed\" first.", "err"); act(() => sb.rpc("admin_set_cohost_status", { p_id: c.id, p_status: "live", p_verified: true, p_checks: c._chk }), "Live, checked. Requests that fit are offered to this co-host."); } }, "Approve + verify")))))) : el("div", { class: "tile" }, el("p", {}, "Nothing waiting."))));
    { const { data: rej } = await sb.from("cohost_profiles").select("id, business_name, display_name, updated_at, created_at, founding, founding_market").eq("status", "suspended").not("user_id", "is", null).eq("claim_state", "claimed").order("created_at", { ascending: false }).limit(20);
      main.append(el("div", { class: "dash-sec", id: "admin-rejected" }, el("div", { class: "results-hd" }, el("h2", {}, `Rejected co-hosts (${(rej || []).length})`)),
        (rej || []).length ? el("div", { class: "posts" }, rej.map((c) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, c.business_name), el("span", { class: "m" }, ago(c.updated_at || c.created_at))),
          el("div", { class: "m" }, c.founding ? `Held a founding place in ${mktLabel(c.founding_market)}; it is free while rejected and comes back on undo if the market still has room.` : "No founding place."),
          el("div", { class: "ft" }, el("span", {}), el("button", { class: "btn", onclick: () => act(() => sb.rpc("admin_set_cohost_status", { p_id: c.id, p_status: "pending" }), `${c.business_name} is back in review.`) }, "Move back to review"))))) : el("p", { class: "hint" }, "Nobody rejected."))); }
    { const { data: ar } = await sb.from("profiles").select("id").eq("is_admin", true); ADMIN_IDS = new Set((ar || []).map((x) => x.id)); }
    const { data: pendRev } = await sb.rpc("admin_pending_reviews");
    main.append(el("div", { class: "dash-sec", id: "admin-reviews" }, el("div", { class: "results-hd" }, el("h2", {}, `Reviews awaiting approval (${(pendRev || []).length})`)),
      (pendRev || []).length ? el("div", { class: "posts" }, pendRev.map((r) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, r.business_name), el("span", { class: "chip" }, "★".repeat(r.rating))),
        el("p", { style: "margin:0 0 6px" }, r.body), el("div", { class: "m" }, `${r.owner_name} · property town: ${HM.townName(r.property_town)}${r.months_together ? ` · ${r.months_together} months together` : ""} · outside Pairhost`),
        el("div", { class: "ft" }, el("button", { class: "btn", onclick: () => act(() => sb.rpc("admin_decide_review", { p_review_id: r.id, p_approve: false }), "Review rejected") }, "Reject"), el("button", { class: "btn primary", onclick: () => act(() => sb.rpc("admin_decide_review", { p_review_id: r.id, p_approve: true }), "Review approved") }, "Approve"))))) : el("p", { class: "empty", style: "padding:16px 0" }, "No outside reviews waiting.")));
    { const { data: live } = await sb.from("cohost_profiles").select("id, business_name, display_name, accept_daily_cap").eq("status", "live").eq("claim_state", "claimed").not("user_id", "is", null).order("business_name");
      const pick = el("select", { "aria-label": "Co-host" }, el("option", { value: "" }, "Choose a live co-host"), (live || []).map((c) => el("option", { value: c.id }, `${c.business_name} (now ${c.accept_daily_cap ?? 5} in 24 hours)`)));
      const cap = el("input", { type: "number", min: 0, max: 1000, value: 5, "aria-label": "Introductions per 24 hours", style: "width:110px" });
      main.append(el("div", { class: "dash-sec", id: "admin-accept-cap" }, el("div", { class: "results-hd" }, el("h2", {}, "Introduction limit")),
        el("p", { class: "fine", style: "text-align:left" }, "Each co-host can be introduced to 5 owners in any 24 hours, so one account cannot collect every owner's details. Raise it for a co-host you trust."),
        el("form", { class: "form", style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center", onsubmit: (e) => { e.preventDefault(); if (!pick.value) return toast("Choose a co-host", "err"); act(() => sb.rpc("admin_set_accept_cap", { p_id: pick.value, p_cap: cap.value === "" ? null : +cap.value }), "Introduction limit saved"); } },
          pick, cap, el("button", { class: "btn primary", type: "submit" }, "Save limit")))); }
    const [{ data: reports }, { data: users }] = await Promise.all([sb.rpc("admin_reports"), sb.rpc("admin_users")]);
    const suspendBtn = (uid, suspended, label) => el("button", { class: "btn" + (suspended ? "" : " primary"), style: "padding:6px 12px;font-size:13px", onclick: () => { if (suspended) { if (confirm(`Lift the suspension on ${label}?`)) act(() => sb.rpc("admin_suspend_user", { p_user_id: uid, p_suspend: false }), "Suspension lifted"); return; } const why = prompt(`Suspend ${label}? They cannot send messages and are not offered requests until you lift it. Reason (kept private):`, "Terms violation"); if (why === null) return; act(() => sb.rpc("admin_suspend_user", { p_user_id: uid, p_suspend: true, p_reason: why }), "Account suspended"); } }, suspended ? "Unsuspend" : "Suspend");
    const openReports = (reports || []).filter((r) => r.status === "open");
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, `Reports (${openReports.length} open)`), el("a", { class: "count", href: "/privacy", style: "text-decoration:underline" }, "Conduct rules")),
      (reports || []).length ? el("div", { class: "posts" }, reports.slice(0, 30).map((r) => el("div", { class: "post", style: r.status === "open" ? "" : "opacity:.65" }, el("div", { class: "top" }, el("h3", {}, `${r.reported_business ? r.reported_business + " · " : ""}${r.reported_name}`, r.reported_suspended ? el("span", { class: "chip", style: "margin-left:8px;background:#fff7ed;color:#9a3412;border-color:#fed7aa" }, "Suspended") : null), el("span", { class: "m" }, `${r.status} · ${ago(r.created_at)}`)),
        el("div", { class: "m" }, `${r.reason.replace("_", " ")} · reported by ${r.reporter_name} (${r.reporter_email}) · about ${r.reported_email}`), r.details ? el("p", {}, r.details) : el("p", { class: "m" }, "No details given."),
        el("div", { class: "ft" }, el("span", {}), el("div", { style: "display:flex;gap:6px" }, r.status === "open" ? el("button", { class: "btn", style: "padding:6px 12px;font-size:13px", onclick: () => act(() => sb.rpc("admin_review_report", { p_report_id: r.id, p_status: "reviewed" }), "Marked reviewed") }, "Mark reviewed") : null, suspendBtn(r.reported_id, r.reported_suspended, r.reported_name)))))) : el("div", { class: "tile" }, el("p", {}, "No reports. Owners and co-hosts can report or block from any conversation."))));
    const userRows = (users || []); const userSearch = el("input", { placeholder: "Filter by name, email or business…", class: "fbtn", style: "min-width:260px" });
    const userTable = () => el("div", { class: "mtable-wrap" }, el("table", { class: "mtable" }, el("thead", {}, el("tr", {}, ["Account", "Role", "Joined", "Messages 24h", "Reports", "Standing", ""].map((h) => el("th", {}, h)))), el("tbody", {}, userRows.filter((u) => { const q = userSearch.value.toLowerCase(); return !q || `${u.full_name || ""} ${u.email || ""} ${u.business_name || ""}`.toLowerCase().includes(q); }).slice(0, 60).map((u) => el("tr", {}, el("td", {}, el("b", {}, u.full_name || "Unnamed"), el("div", { class: "m" }, u.email, u.business_name ? ` · ${u.business_name}` : "")), el("td", {}, ADMIN_IDS.has(u.id) ? "admin" : u.role), el("td", {}, ago(u.created_at)), el("td", {}, u.messages_24h), el("td", {}, u.reports_against), el("td", {}, u.suspended_at ? el("span", { style: "color:#9a3412;font-weight:600" }, `Suspended${u.suspended_reason ? ": " + u.suspended_reason : ""}`) : "Good"), el("td", {}, u.id === S.user.id ? el("span", { class: "fine" }, "you") : suspendBtn(u.id, !!u.suspended_at, u.full_name || u.email)))))));
    const tableSlot = el("div", {}, userTable()); userSearch.oninput = () => tableSlot.replaceChildren(userTable());
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, `Accounts (${userRows.length})`), userSearch), tableSlot, el("p", { class: "fine", style: "text-align:left;margin-top:8px" }, "Suspending stops the co-host profile from being offered requests and blocks sending messages. Everyone sends at most 30 messages an hour.")));
    return main;
  }
  let modalOpener = null;
  let lastActivator = null, lastActivatorAt = 0;
  document.addEventListener("click", (e) => { const t = e.target && e.target.closest ? e.target.closest("button, a[href], summary, [tabindex]") : null; if (t) { lastActivator = t; lastActivatorAt = Date.now(); } }, true);
  function openModal(content) { closeModal(); { const a = document.activeElement; modalOpener = a && a !== document.body && a !== document.documentElement ? a : (lastActivator && Date.now() - lastActivatorAt < 1500 && document.body.contains(lastActivator) ? lastActivator : null); } const box = el("div", { class: "modal", role: "dialog", "aria-modal": "true", tabindex: "-1" }, el("button", { class: "x", onclick: closeModal, "aria-label": "Close" }, "×"), content); const bg = el("div", { class: "modal-bg", onclick: (e) => { if (e.target === bg) closeModal(); } }, box); const h = content && content.querySelector && content.querySelector("h1,h2,h3"); if (h) { h.id = h.id || "modal-title"; box.setAttribute("aria-labelledby", h.id); }
    bg.addEventListener("keydown", (e) => { if (e.key !== "Tab") return; const f = [...box.querySelectorAll("a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]),select,textarea,[tabindex]:not([tabindex='-1'])")].filter((x) => x.offsetParent !== null); if (!f.length) return; const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } });
    stripPurchaseUI(box); document.body.append(bg); document.body.style.overflow = "hidden"; const touch = (window.matchMedia && matchMedia("(pointer: coarse)").matches) || navigator.maxTouchPoints > 0; // no autofocus on touch devices: it raises the keyboard over the sheet at once (v212)
    const first = content && content.dataset && content.dataset.nofocus || touch ? null : bg.querySelector("input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea"); if (first) first.focus({ preventScroll: true }); else box.focus({ preventScroll: true });
    const vv = window.visualViewport;
    const keep = () => { const t = document.activeElement; if (!t || !box.contains(t) || t === box) return; const btn = box.querySelector("button[type=submit], form .btn.primary"); const msg = box.querySelector(".form-msg, .form-err, .field-err:not(:empty)");
      if (t.type === "checkbox" || t.type === "radio") return;
      t.scrollIntoView({ block: "nearest" }); const x = msg && msg.textContent.trim() ? msg : btn; if (!x) return;
      const a = t.getBoundingClientRect(), b = x.getBoundingClientRect(); if (Math.max(a.bottom, b.bottom) - Math.min(a.top, b.top) <= box.clientHeight - 16) x.scrollIntoView({ block: "nearest" }); };   // only when both fit: the field never leaves the screen
    const fit = () => { if (!vv) return; bg.style.top = vv.offsetTop + "px"; bg.style.height = vv.height + "px"; bg.style.bottom = "auto"; box.style.maxHeight = Math.max(260, vv.height - 24) + "px"; };
    if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); vv.addEventListener("resize", () => setTimeout(keep, 60)); bg._unfit = () => { vv.removeEventListener("resize", fit); vv.removeEventListener("scroll", fit); }; fit(); }
    bg.addEventListener("focusin", () => setTimeout(keep, 350)); }
  function closeModal() { const had = document.querySelector(".modal-bg:not(.force-pw)"); document.querySelectorAll(".modal-bg:not(.force-pw)").forEach((m) => { if (m._unfit) m._unfit(); m.remove(); }); document.body.style.overflow = document.querySelector(".force-pw") ? "hidden" : ""; afterSignin = null; if (had && modalOpener && modalOpener.focus && document.body.contains(modalOpener)) { let to = modalOpener; if (!to.getClientRects().length) { const m = $(".nav-toggle"); to = m && m.getClientRects().length ? m : null; } /* an opener inside the closed phone menu is hidden: Menu takes the focus (v218) */ try { if (to) to.focus({ preventScroll: true }); } catch (_) {} } modalOpener = null; }
  const leadsSeenKey = () => "sh_leads_seen_" + (S.user ? S.user.id : "");
  function newLeadCount() { return 0; } // the old property feed is gone; offered requests show on /leads and the dashboard
  function markLeadsSeen() { try { localStorage.setItem(leadsSeenKey(), String(Date.now())); } catch (_) {} renderHeader(); }
  const isCohostSide = () => !!S.myCohost || ["cohost", "both"].includes(S.profile?.role);
  const isOwnerSide = () => !isCohostSide() || S.profile?.role === "both";
  document.addEventListener("click", (e) => { document.querySelectorAll("details.acct[open]").forEach((d) => { if (!d.contains(e.target)) d.open = false; }); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll("details.acct[open]").forEach((d) => { d.open = false; d.querySelector("summary").focus(); }); });
  function renderHeader() {
    const si = $(".nav-signin"); if (si) si.hidden = !!S.user;
    const nav = $("#main-nav");
    { let yr = $(".nav-requests"); const n = myRequests().length && (!S.user || isOwnerSide());
      if (nav && n && !yr) { yr = el("a", { href: "/requests", class: "nav-requests keep" }, "Your requests"); nav.insertBefore(yr, $(".nav-signin") || null); } else if (yr && !n) yr.remove(); }
    if (nav) {
      const co = S.user && isCohostSide(), ow = S.user && isOwnerSide();
      nav.querySelectorAll('a[href="/request"]').forEach((a) => { a.hidden = !!S.user && !ow; });
      nav.querySelectorAll('a[href="/cohosts"]').forEach((a) => { a.hidden = !!S.user; });
      nav.querySelectorAll(".nav-acct").forEach((a) => a.remove());
      if (S.user) nav.append(...[co ? el("a", { href: "/leads", class: "nav-acct keep" }, "Requests offered to you") : null, el("a", { href: "/me", class: "nav-acct keep" }, "Dashboard"),
        el("button", { type: "button", class: "nav-acct nav-signout", onclick: async () => { await signOut(); setNav(false); /* the button is gone after sign-out: Menu takes focus on a phone, the page heading otherwise */ const m = $(".nav-toggle"); if (m && m.getClientRects().length) m.focus(); else { const h = $("#app h1, main h1, h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } } }, "Sign out")].filter(Boolean));
    }
    const slot = $("#auth-slot"); if (!slot) return;
    const was = slot.querySelector("details.acct[open]"); const focusTxt = was && was.contains(document.activeElement) ? document.activeElement.textContent : null;
    slot.innerHTML = "";
    if (S.user) {
      const first = S.profile?.full_name ? S.profile.full_name.split(" ")[0] : "Account";
      const acct = el("details", { class: "acct" }, el("summary", { class: "btn primary", "aria-label": `Account menu for ${first}` }, first),
        el("div", { class: "acct-menu", role: "menu" }, el("span", { class: "acct-who" }, S.user.email),
          isCohostSide() ? el("a", { href: "/leads", role: "menuitem" }, "Requests offered to you") : null,
          isOwnerSide() && myRequests().length ? el("a", { href: "/requests", role: "menuitem" }, "Your requests") : null,
          el("a", { href: "/me", role: "menuitem" }, "Dashboard"),
          S.profile?.is_admin ? el("a", { href: "/admin", role: "menuitem" }, "Admin") : null,
          el("button", { type: "button", role: "menuitem", onclick: () => { acct.open = false; signOut(); } }, "Sign out")));
      acct.addEventListener("click", (e) => { if (e.target.closest("a")) acct.open = false; });
      slot.append(acct);
      if (was) { acct.open = true; if (focusTxt != null) { const f = [...acct.querySelectorAll("summary, a, button")].find((x) => x.textContent === focusTxt); if (f) f.focus(); } }
    }
    else slot.append(el("button", { class: "btn ghost hdr-signin", onclick: () => openModal(signinView(curPath())) }, "Sign in"));
  }
  function stripPurchaseUI(root) {
    if (!isIOSShell() || !root) return;
    root.querySelectorAll('a[href="/pricing"], [data-qa="jl-cost"], [data-qa="cost"]').forEach((n) => n.remove());
  }
  function viewUnsubscribed() { const st = new URLSearchParams(location.search).get("s"); setMeta("Unsubscribed · Pairhost", "Email preferences", "/unsubscribed"); return (el("div", { class: "wrap board", style: "max-width:560px" }, el("h1", {}, st === "ok" ? "You are unsubscribed" : "That link did not work"), el("p", { class: "lead" }, st === "ok" ? "You will not get Pairhost news by email. " + (mailOn() ? "Emails about your own requests still arrive." : "Pairhost sends no other email today.") : "The unsubscribe link was incomplete or could not be saved. " + (mailOn() ? "" : "Pairhost sends no email today. ") + "To stop Pairhost news by email, write to support@pairhost.co."), el("a", { class: "btn primary", href: "/preferences" }, "Notices"))); }
  function setMeta(title, description, path) {
    document.title = title;
    const set = (sel, attr, v) => { let m = document.head.querySelector(sel); if (!m) { m = document.createElement("meta"); const [k, val] = sel.replace(/^meta\[/, "").replace(/\]$/, "").split("="); m.setAttribute(k, val.replace(/"/g, "")); document.head.append(m); } m.setAttribute(attr, v); };
    if (description) { set('meta[name="description"]', "content", description); set('meta[property="og:description"]', "content", description); set('meta[name="twitter:description"]', "content", description); }
    set('meta[property="og:title"]', "content", title); set('meta[name="twitter:title"]', "content", title);
    const canon = document.head.querySelector('link[rel="canonical"]'); const pth = path || location.pathname; if (canon) canon.setAttribute("href", "https://pairhost.co" + (pth === "/" ? "/" : pth.replace(/\/$/, "")));
  }
  let renderSeq = 0;
  const loadingView = () => el("div", { class: "wrap board", "aria-busy": "true" }, el("p", { class: "sr-only", role: "status" }, "Loading"), el("div", { class: "sk-line", style: "width:220px;height:28px" }), el("div", { class: "sk-line", style: "width:60%" }), el("div", { class: "sk-line", style: "width:80%" }));
  async function render(scroll, keep, restoreY) {
    const my = ++renderSeq;
    { const m = /^\/r\/(v?\d{4,25})\/?$/.exec(location.pathname); if (m) { try { history.replaceState(history.state, "", `/check?l=${m[1]}`); } catch (e) {} } } // short share address pairhost.co/r/<id>
    { const [r0, a0] = curPath().replace(/^\//, "").split("/");
      const KEEP = ["", "request", "cohosts", "me", "leads", "admin", "check", "pricing", "privacy", "terms", "help", "signin", "preferences", "unsubscribed", "guides", "cohost"];
      if (r0 === "calculator") return location.replace("/guides/co-host-fee-calculator");   // the calculator lives in its guide now, which is a page of its own
      if (r0 === "switching") return location.replace("/guides/switch-co-host-keep-reviews");
      const GONE = ["find-cohosts", "markets", "market", "calculator", "switching", "buyers", "ask", "owner-leads", "properties", "property", "projects", "categories", "best-listings", "join", "claim", "compare", "town", "review", "r"];
      const to = r0 === "pricing" && isIOSShell() ? "/" : r0 === "join" && a0 === "owner" ? "/request" : r0 === "join" && a0 === "cohost" ? "/cohosts" : r0 === "owner-leads" ? "/cohosts" : GONE.includes(r0) && !KEEP.includes(r0) ? "/" : r0 === "inbox" || r0 === "handover" ? "/me" : null; // /inbox and /handover were the old conversation screens; the request flow never feeds them (cleanup v219)
      if (to) { try { history.replaceState(history.state, "", to); } catch (_) {} } }
    const [route, arg] = curPath().replace(/^\//, "").split("/");
    const app = $("#app");
    if (!keep && route === "guides" && shownOnce) return location.reload(); // Back to a guide from an app page: the guide's text is only in its own file
    if (!keep) pageView(route); // before the early return, so guides count too
    if ((route === "guides" || route === "ask") && app.querySelector("h1")) return; // pre-rendered guide: keep the static page
    if (route === "signin" && S.user) { closeModal(); history.replaceState(history.state, "", "/me"); return render(); } // already signed in: do not reopen the sign-in dialog
    if (!keep) { app.innerHTML = ""; if (["leads", "admin", "preferences"].includes(route) || (route === "request" && arg)) Element.prototype.append.call(app, loadingView()); }
    app.append = (...k) => { if (my === renderSeq) { app.innerHTML = ""; Element.prototype.append.call(app, ...k); stripPurchaseUI(app); if (!keep && app.firstElementChild) app.firstElementChild.classList.add("page-in"); } };
    setMeta(HOME_COPY.title, "Ask for a co-host for your short-term rental, free. Co-hosts who fit are offered your request without your name or contact details. You choose from up to three.");
    document.querySelectorAll(".nav a").forEach((a) => { const on = a.getAttribute("href").replace(/^#/, "") === "/" + (route || ""); a.classList.toggle("active", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    if (!keep && !route) funnel("home_view");
    if (route !== "review") window.__revOpened = null;
    if (route === "admin") app.append(await viewAdmin());
    else if (route === "privacy" || route === "terms") app.append(viewLegal(route));
    else if (route === "preferences") app.append(await viewPreferences());
    else if (route === "unsubscribed") app.append(viewUnsubscribed());
    else if (route === "leads") app.append(await viewLeads());
    else if (route === "me") app.append(viewMe());
    else if (route === "pricing") app.append(viewPricing());
    else if (route === "check") app.append(viewCheck());
    else if (route === "requests" && S.user && isCohostSide() && !isOwnerSide()) { history.replaceState(history.state, "", "/leads"); return render(); } // a co-host-only account has no owner requests: it gets the requests offered to it (walk v217, defect 8)
    else if (route === "requests") app.append(viewRequests());
    else if (route === "request") app.append(await viewRequest(arg === "status" ? (new URLSearchParams(location.search).get("t") || "missing") : arg));
    else if (route === "help") app.append(viewHelp());
    else if (route === "cohosts") app.append(viewJoinCohost(true));
    else if (route === "signin") { app.append(viewHome()); setMeta("Sign in · Pairhost", "Sign in to Pairhost to see your requests and dashboard.", "/signin"); openModal(signinView("/me")); }
    else if (route === "cohost") app.append(viewOldProfile());
    else if (route === "guides") { noindex(); app.append(notFound("guide")); }
    else if (route) { noindex(); app.append(notFound("page")); }
    else app.append(viewHome());
    if (restoreY != null) { window.scrollTo(0, restoreY); if (!S.loaded) pendingY = restoreY; }
    else if (!scroll && !keep) window.scrollTo(0, 0);
    if (!keep && my === renderSeq && shownOnce && !document.querySelector(".modal-bg")) { const h = app.querySelector("h1"); if (h) { h.setAttribute("tabindex", "-1"); try { h.focus({ preventScroll: true }); } catch (_) {} } else try { app.focus({ preventScroll: true }); } catch (_) {} }
    shownOnce = true;
  }
  let shownOnce = false;
  if (location.hash.startsWith("#/")) history.replaceState({}, "", location.hash.slice(1));
  captureTouch();
  try { const ref = new URLSearchParams(location.search).get("ref"); if (ref && /^[a-z0-9-]{3,80}$/.test(ref)) { localStorage.setItem("sh_ref", JSON.stringify({ slug: ref, at: Date.now(), path: location.pathname })); track("referral_landing"); } } catch (_) {}
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  let pendingY = (history.state && history.state.y) || null; let scrollT = 0;
  { const h = $(".hdr"); const onS = () => h && h.classList.toggle("scrolled", window.scrollY > 8); window.addEventListener("scroll", onS, { passive: true }); onS(); }
  window.addEventListener("scroll", () => { clearTimeout(scrollT); scrollT = setTimeout(() => { try { history.replaceState({ ...(history.state || {}), y: window.scrollY }, ""); } catch (_) {} }, 150); }, { passive: true });
  window.addEventListener("popstate", () => { closeModal(); const y = (history.state && history.state.y) || 0; render(false, false, y); });
  window.addEventListener("hashchange", () => { if (location.hash.startsWith("#/")) { history.replaceState({}, "", location.hash.slice(1)); closeModal(); render(); } });
  const hdr = $(".hdr"), navBtn = $(".nav-toggle");
  const setNav = (open) => { if (!hdr || !navBtn) return; hdr.classList.toggle("open", open); navBtn.setAttribute("aria-expanded", open ? "true" : "false"); navBtn.textContent = open ? "Close" : "Menu"; };
  if (navBtn) navBtn.addEventListener("click", () => setNav(!hdr.classList.contains("open")));
  document.addEventListener("click", (e) => {
    if (hdr && hdr.classList.contains("open") && e.target.closest && !e.target.closest(".nav-toggle") && (e.target.closest(".nav a") || !e.target.closest(".hdr"))) setNav(false);
    const a = e.target.closest && e.target.closest("a[href]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    const href = a.getAttribute("href"); if (!href || href === "#" || /^(https?:|mailto:|tel:)/.test(href)) return;
    if (/^\/(guides(\/|$)|ask(\?|$))/.test(href)) return; // static guide pages: normal page load
    const p = href.replace(/^#/, ""); if (!p.startsWith("/")) return;
    e.preventDefault(); go(p);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); const was = hdr && hdr.classList.contains("open") && hdr.contains(document.activeElement); setNav(false); if (was && navBtn) navBtn.focus(); } });
  if (sb) sb.auth.onAuthStateChange((_e, session) => { const had = !!S.user, keep = joining; S.user = session?.user || null; setTimeout(async () => { await loadMe(); if (had !== !!S.user && !keep) rerender(); }, 0); });
  window.HM.openModal = openModal; window.HM.signin = () => openModal(signinView(curPath())); window.HM.state = S; window.HM.go = go;
  if (nativePush()) setTimeout(() => window.webkit.messageHandlers.native.postMessage({ type: "pushOpenPending" }), 800);
  if (isIOSShell()) { document.body.classList.add("native-ios"); stripPurchaseUI(document); }
  (async () => { window.__phStarted = true; { const bn = document.getElementById("boot-note"); if (bn) bn.remove(); } renderHeader(); render(); await Promise.allSettled([loadData(), loadMe()]); S.loaded = true; rerender(); settleTries(); if (pendingY != null) { window.scrollTo(0, pendingY); pendingY = null; } })();
})();
