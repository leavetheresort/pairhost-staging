/* Pairhost: Supabase-backed single page app (working-site spec, docs/product/working-site-spec.md).
   Routes: /  /request  /request/status?t=<token> (and #t=<token> and /request/<token>)  /cohosts  /me  /leads  /admin
           /check  /pricing  /help  /privacy  /terms  /signin  /preferences. Removed routes go home; /inbox and /handover go to /me; unknown ones show a not-found page. */
(function () {
  if (window.PH_LEAVING) return;   // the head of index.html is on its way to another address: nothing here runs
  const T = HM.TAXONOMY;
  const cfg = window.SH_CONFIG || {};
  const EMAIL_ENABLED = false;
  let SKEW = 0;
  const nowMs = () => Date.now() + SKEW;
  const SERVER_SAYS = ["not signed in", "This browser cannot get notices from Pairhost. Try another browser.", "You can review only a co-host you were introduced to.", "You can write a review 14 days after the introduction.", "co-host not found", "listing is not On", "only live co-hosts can message owners", "target required", "create a co-host profile first", "your profile is still under review", "this listing is not On", "free plan limit: 3 pitches per 30 days. Upgrade to Pro for unlimited.", "admin only", "not your thread", "this listing is not available to you", "not your conversation", "no property on this conversation", "thread not found", "This account is suspended.", "This account is suspended. Lift the suspension under Accounts first.", "You have chosen six co-hosts in the last 24 hours, the most allowed for now. Try again tomorrow, or write to support@pairhost.co.", "This profile changed. Look again.", "This conversation is closed.", "You are sending messages too quickly. Try again in an hour.", "empty message", "This conversation is not available.", "you cannot suspend yourself", "sale or listing not found", "sign in first", "plan changes come from billing", "featured placement comes from billing", "This profile cannot be claimed.", "Your account already has a co-host profile. Write to support to merge the two.", "claim not found", "claimant already owns a profile", "This business can be messaged directly.", "That is enough requests for today.", "bad kind", "A contact email is required so we can confirm.", "This profile is not a Pairhost-created listing.", "We already have this request. It is handled within one business day.", "request not found", "This business has not joined Pairhost yet. Use Request intro and we will reach out.", "This business has not joined Pairhost yet.", "bad token", "listing not found", "the sale date must be today or earlier", "a price under $10,000 is a gift or family transfer, not a sale", "this listing has no Poconos county on file", "Rating must be 1 to 5.", "Please write a sentence or two.", "Keep the review under 2000 characters.", "Property town is required.", "You cannot review your own profile.", "You have already reviewed this co-host.", "This link was already used or has expired.", "lead not found", "This lead is no longer open.", "You can send one question per lead.", "Write a question of up to 400 characters.", "This lead has passed on.", "Your profile must be live to accept leads.", "Contact details are shared after you accept the lead.", "Only an accepted lead can be reported as bad.", "Pick a reason.", "You already asked for a credit on this lead.", "admins only", "That lead is no longer open to questions.", "No open credit request.", "Write an answer of up to 600 characters.", "That question is already answered or no longer open.", "Link not found.", "Question not found.", "Sign in first.", "That does not look like an Airbnb or Vrbo listing link.", "That link is not valid.", "Only a co-host who accepted your request can be reviewed.", "You have already answered this one.", "Reviews open 14 days after a co-host accepts.", "Say whether you hired them.", "Choose 1 to 5 stars.", "Write a sentence of 10 to 600 characters.", "Messages open after a co-host accepts your request on Pairhost.", "Pitching owners is no longer part of Pairhost. Co-hosts are offered owner requests instead.", "Intro requests are no longer part of Pairhost. Ask for a co-host at pairhost.co/request.", "Choose one of the listed questions.", "Choose one of the answers shown.", "Write a short answer of up to 200 characters.", "Too many requests from this connection in a short time. Please try again in an hour, or write to support@pairhost.co.", "You have accepted % requests in the last 24 hours, the most allowed for now. This one stays offered to you until it closes; you can accept it once one of the last 24 hours frees up, or write to support@pairhost.co to raise the limit.", "Choose a limit from 0 to 1000.", "Co-host not found.", "Another co-host accepted this request first.", "You have accepted % in the last 24 hours, the most allowed for now. This request stays offered to you until it closes: you can accept it once an earlier accept is more than 24 hours old, or write to support@pairhost.co to raise the limit.", "Confirm your email address before choosing email or text.", "This request is not available to your account.", "Years of experience must be a whole number from 0 to 60.", "Homes you run now must be a whole number from 0 to 500.", "Choose a currency from the list.", "The lowest amount must be at most the highest.", "Choose a currency for a flat amount.", "Three co-hosts have already put themselves forward.", "This request has passed on.", "This request has closed.", "Your profile must be live to put yourself forward.", "Add your years of experience, how many homes you run now and your usual fee before you put yourself forward.", "Choose up to three lines.", "Choose lines from the list.", "Keep your note to 300 characters.", "Take the contact details out of your note. Pairhost shares them after the owner chooses you.", "Take your name and business name out of your note. The owner sees them after choosing you.", "You have 10 requests waiting for an owner to choose. Withdraw from one first, or wait for an owner to decide, before you put yourself forward on another.", "You have been introduced to % in the last 24 hours, the most allowed for now. Try again later, or write to support@pairhost.co to raise the limit.", "You have been introduced to % owner in the last 24 hours, the most allowed for now. Try again later, or write to support@pairhost.co to raise the limit.", "You have been introduced to % owners in the last 24 hours, the most allowed for now. Try again later, or write to support@pairhost.co to raise the limit.", "The owner has already chosen you.", "You are not forward on this request.", "This co-host is not available to choose.", "This co-host is not available right now.", "This co-host has reached their limit of introductions in the last 24 hours. Choose another co-host, or look again later.", "The owner has not chosen you for this request yet.", "That co-host is no longer available to choose.", "The time to choose has ended for this request.", "Contact details are shared after the owner chooses you.", "GET only", "GET or POST only", "POST only", "Please enter a mobile number with its country code, like +1 570 555 0100.", "Please enter an email address. It is only your login; nothing is sent to it.", "Please enter the email on your account.", "Please enter your name.", "Something went wrong reading that listing.", "Something went wrong. Please try again.", "That page loaded but showed us no listing details.", "Too many checks from this connection. Try again in a few minutes.", "Too many fresh checks from this connection. Try again in a few minutes.", "Too many requests. Please try again in an hour.", "Use a password of at least 8 characters.", "ai search not configured", "already on Pro. Use Manage billing to change plan.", "billing not configured", "claim_id required", "could not set the password", "create your co-host profile first", "id required", "kind must be pro_monthly, pro_yearly or featured", "listing_id required", "no billing account yet", "not your claim", "not your listing", "post only", "profile not found", "profile_id required", "q must be a town or county name like 'Lake Harmony' or 'Monroe County'", "query required (max 600 chars)", "request not found or already handled", "text required (max 5000 chars)", "turn the listing On first", "type DELETE to confirm", "Invalid login credentials", "Email not confirmed", "User already registered", "A user with this email address has already been registered", "New password should be different from the old password.", "Password should be at least 6 characters.", "Password should be at least 8 characters.", "Unable to validate email address: invalid format", "Token has expired or is invalid", "For security purposes, you can only request this after % seconds.", "A percentage must be from 1 to 100, with at most two decimals.", "A flat amount must be a whole number from 1 to 99999.", "A flat amount must be a whole number from 1 to %.", "The highest fee can be at most five times the lowest.", "Pairhost has changed: open pairhost.co/leads to put yourself forward."];
  const SERVER_SHAPES = SERVER_SAYS.filter((t) => t.includes("%")).map((t) => new RegExp("^" + t.split("%").map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\d+") + "$"));
  const serverSays = (t) => SERVER_SAYS.includes(t) || SERVER_SHAPES.some((r) => r.test(t));
  const scrubbed = (status, t) => status === 401 || /jwt|token is expired|refresh token|auth session missing|not authenticated|PGRST30[0-9]/i.test(t) ? "JWT expired" : status === 429 || /throttl|rate limit|^too many requests\.?$/i.test(t) ? "Too many requests" : status === 413 ? "payload too large" : status === 504 || status === 408 ? "timed out" : "internal server error";
  const scrub = async (res, url) => {
    const fn = /\/functions\/v1\//.test(url);
    if (res.ok && !(fn && /json/.test(res.headers.get("content-type") || ""))) return res;
    let raw = "", j = null; try { raw = await res.clone().text(); j = JSON.parse(raw); } catch (_) {}
    const t = j && typeof j === "object" ? String(j.message || j.msg || j.error_description || (typeof j.error === "string" ? j.error : "") || "") : raw;
    if (res.ok ? !(j && typeof j.error === "string") || serverSays(j.error) : serverSays(t)) return res;
    const why = String((j && (j.error_code || j.code)) || "");
    const say = why === "weak_password" ? "That password is too weak. Use a longer one with letters, numbers and a symbol." : why === "email_address_invalid" ? "That email address does not look right. Check it and try again." : scrubbed(res.status, t);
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
  const bare = (p) => String(p || "/").replace(/^\/(?:es|fr|pt-br)(?=[\/?#]|$)\/*/i, "/");
  const onReset = () => /^\/reset\/?$/.test(bare(location.pathname)) && !location.hash.startsWith("#/");
  const resetCode = (part) => (/^(?:#|%23)h(?:=|%3D)([A-Za-z0-9_-]{20,200})(?![A-Za-z0-9_-])/i.exec(String(part || "")) || [])[1] || "";   // a full stop or a bracket after a pasted link is not part of the code
  const RST = { code: "", acct: null, id: null, email: "", unsure: false, changed: false, end: null, saving: null };   // acct: the second sign-in client, once the code is verified and the email fits; saving: the form whose Save is running
  function takeResetCode() { const inPath = (/^\/reset\/?(%23.*)$/.exec(location.pathname) || [])[1]; if (!inPath && (!onReset() || !(location.hash || location.search))) return; const code = resetCode(inPath || location.hash);
    try { history.replaceState(null, "", "/reset"); } catch (_) {} if (code && !RST.saving) Object.assign(RST, { code, acct: null, id: null, email: "", unsure: false, changed: false, end: null }); }
  takeResetCode();
  const resetStore = { open: false, getItem: (k) => { try { return resetStore.open ? localStorage.getItem(k) : null; } catch (_) { return null; } }, setItem: (k, v) => { resetStore.open = true; try { localStorage.setItem(k, v); } catch (_) {} }, removeItem: (k) => { try { if (resetStore.open) localStorage.removeItem(k); } catch (_) {} } };
  const sb = window.supabase && cfg.supabaseUrl ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { detectSessionInUrl: false, ...(onReset() ? { storage: resetStore } : {}) }, global: { fetch: timedFetch } }) : null;
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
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
  const money = (n) => n == null ? "not given" : Math.round(n).toLocaleString((globalThis.PH_LOCALE || "en-US"));  // no currency symbol: co-hosts work in many countries (walk Dec 14, defect 13)
  const pl = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const rg = (a, b, sep) => String(a) === String(b) ? a : `${a}${sep}${b}`; // one value when a range is flat ("25%", not "25–25%")
  const agoLong = (iso) => { const m = Math.max(0, Math.round((nowMs() - new Date(iso)) / 6e4)); if (m < 1) return "just now"; if (m < 60) return pl(m, "minute", "minutes") + " ago"; const h = Math.round(m / 60); if (h < 24) return pl(h, "hour", "hours") + " ago"; return pl(Math.round(h / 24), "day", "days") + " ago"; };
  const ago = (iso) => { if (!iso) return ""; const h = (nowMs() - new Date(iso)) / 36e5; return h < 1 ? "just now" : h < 24 ? Math.round(h) + "h ago" : Math.round(h / 24) + "d ago"; };
  const PLATFORM = { airbnb: "Airbnb", vrbo: "Vrbo", booking: "Booking.com", direct: "Direct booking", other: "Other" };
  const platformOf = (url) => !url ? null : /vrbo|homeaway/i.test(url) ? "vrbo" : /booking\.com/i.test(url) ? "booking" : /airbnb/i.test(url) ? "airbnb" : "direct";
  const announce = (msg, alert) => { const n = document.getElementById(alert ? "sr-alert" : "sr-live"); if (!n) return; n.textContent = ""; clearTimeout(n._fill); n._fill = setTimeout(() => { n.textContent = msg; }, 60); };
  const fillLater = (node) => { if (!node) return node; const kids = [...node.childNodes]; node.replaceChildren(); setTimeout(() => node.replaceChildren(...kids), 60); return node; };
  const toast = (msg, kind = "ok") => { if (kind === "err") msg = cleanMsg(String(msg)); document.querySelectorAll(".toast:not(#offline-note)").forEach((x) => x.remove()); const t = el("div", { class: "toast " + kind, "aria-hidden": "true" }, msg); document.body.append(t); announce(String(msg), kind === "err"); setTimeout(() => t.remove(), kind === "err" ? 10000 : 6000); };
  const S = { user: null, profile: null, myCohost: null, cohosts: [], listings: [], loaded: false, offline: !sb, unread: 0, meState: sb ? "unknown" : "ready" }; // meState: unknown, loading (signed in, profile not read yet), ready, error (the profile call failed)
  const curPath = () => bare(location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname);
  const placed = (to) => { const p = bare(to), f = globalThis.PH_ADDR; return f && ["/", "/request", "/cohosts", "/remote-co-hosts", "/help", "/pricing"].includes(p.split(/[?#]/)[0]) ? "/" + f + p : p; };
  const folderOf = (path) => ((/^\/(es|fr|pt-br)(?=\/|$)/i.exec(path) || [])[1] || "").toLowerCase();
  globalThis.PH_WAITING = !!window.PH_READY;
  function go(p) { if (globalThis.PH_WAITING) return location.assign(placed(String(p).replace(/^#/, ""))); if (OVER.tidy) { OVER.next = () => go(p); return; } ctaClick(p); p = placed(String(p).replace(/^#/, "")); if (onReset()) { clearTimeout(OVER.timer); return location.assign(p); }
    if (p !== location.pathname + location.search + location.hash) { if (OVER.id && overHere() === OVER.id) history.replaceState({}, "", p); /* the entry of the menu or sheet the link was in */ else { history.replaceState({ ...(history.state || {}), y: window.scrollY }, ""); history.pushState({}, "", p); } OVER.id = 0; } closeModal(); render(); }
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
    const fileOf = (f) => { let p = String(f || "").split(/[?#]/)[0]; try { const u = new URL(p); if (u.origin === location.origin) p = plainPath(u.pathname); } catch (_) {} return p.split("/").pop(); };
    window.addEventListener("error", (e) => log(e.message, fileOf(e.filename) + ":" + (e.lineno || 0)));
    window.addEventListener("unhandledrejection", (e) => { const r = e.reason; log(r && r.message ? r.message : r, "promise"); }); })();
  function trackSrc() { try { const t = readTouch().utm_source || new URLSearchParams(location.search).get("utm_source") || ""; return /^[a-z0-9_-]{1,40}$/i.test(t) ? t.toLowerCase() : ""; } catch (_) { return ""; } }
  const AUTOMATED = (() => { try { return navigator.webdriver === true || /Headless|Lighthouse/i.test(navigator.userAgent || ""); } catch (_) { return false; } })();
  const MUTED = AUTOMATED || VISITOR.team;
  const plainPath = (p) => bare(String(p || "/").split(/[?#]/)[0]).replace(/^\/reset(?![a-z0-9-]).*/i, "/reset").replace(/\/(?:[0-9a-f]{24,}|[0-9a-f-]{36}|v?\d{4,})(?=\/|$)/gi, "/:id").replace(/^\/(cohost|claim)\/.+/, "/$1/:id").slice(0, 120) || "/";  // an old /cohost/<name> address holds a business name
  function referrerClass(ref) {
    let h = ""; try { const u = new URL(ref); if (!/^(https?|android-app):$/.test(u.protocol)) return "direct"; h = u.hostname.toLowerCase().replace(/^(www|m|l|lm)\./, ""); } catch (_) { return "direct"; }
    if (/^(chatgpt\.com|chat\.openai\.com|claude\.ai|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|grok\.com|chat\.deepseek\.com|chat\.mistral\.ai|meta\.ai|you\.com)$/.test(h)) return "ai";
    if (/^(google\.[a-z.]{2,6}|com\.google\.android\.googlequicksearchbox|(.+\.)?search\.yahoo\.[a-z.]{2,6}|yahoo\.[a-z.]{2,6}|([a-z]{2}\.)?bing\.com|duckduckgo\.com|ecosia\.org|baidu\.com|yandex\.[a-z.]{2,6}|search\.brave\.com|qwant\.com|startpage\.com|kagi\.com|search\.naver\.com|seznam\.cz)$/.test(h)) return "search";
    if (/^(.+\.)?(facebook\.com|fb\.com|fb\.me|instagram\.com|threads\.(net|com)|t\.co|twitter\.com|x\.com|tiktok\.com|linkedin\.com|lnkd\.in|pinterest\.[a-z.]{2,6}|reddit\.com|youtube\.com|youtu\.be|nextdoor\.com|whatsapp\.com|snapchat\.com|quora\.com|discord\.com|t\.me|bsky\.app)$/.test(h)) return "social";
    return "site";
  }
  const MOVED = (() => { try { const m = JSON.parse(sessionStorage.getItem("sh_moved") || "null"); sessionStorage.removeItem("sh_moved"); return m; } catch (_) { return null; } })();
  const VISIT = (() => { if (MUTED) return {}; let v = null;
    try { v = JSON.parse(sessionStorage.getItem("sh_visit") || "null"); } catch (_) {}
    if (v && /^[0-9a-f]{16}$/.test(v.sid || "")) return v;
    try { let ref = String((MOVED && MOVED[0]) || document.referrer || ""); const own = (u) => { try { return new URL(u).hostname.replace(/^www\./, "") === location.hostname.replace(/^www\./, ""); } catch (_) { return false; } };
      if (own(ref)) ref = readTouch().referrer || "";  // one of our own links opened in a new tab: use what first brought this browser here
      v = { sid: [...crypto.getRandomValues(new Uint8Array(8))].map((x) => x.toString(16).padStart(2, "0")).join(""), from: referrerClass(ref), land: plainPath((MOVED && MOVED[1]) || curPath()) };
      sessionStorage.setItem("sh_visit", JSON.stringify(v)); } catch (_) {}
    return v || {}; })();
  let fixedProps = null;
  function visitProps() {
    if (!fixedProps) { fixedProps = {};
      try { const w = window.innerWidth, N = window.SH_NATIVE, area = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").split("/")[0];
        fixedProps = { ...VISIT, dev: w < 600 ? "phone" : w < 1100 ? "tablet" : "desktop", ...(N && N.platform === "ios" ? { app: 1, app_v: String(N.version || "").slice(0, 12) } : {}), ...(/^[A-Za-z]{2,12}$/.test(area) ? { area } : {}), v: String((window.SH_CONFIG && SH_CONFIG.release) || "").slice(0, 20) }; } catch (_) {} }
    const src = trackSrc(); return { ...fixedProps, ...(src ? { src } : {}), ...(VISITOR.id ? { vid: VISITOR.id } : {}) };
  }
  function sendEvent(row, jwt, done) { if (onReset()) return; try { fetch(cfg.supabaseUrl + "/rest/v1/events", { method: "POST", keepalive: true, headers: { apikey: cfg.supabaseAnonKey, Authorization: "Bearer " + (jwt || cfg.supabaseAnonKey), "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) }).then((r) => { if (done && r.ok) done(); }).catch(() => {}); } catch (_) {} }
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
  function ctaClick(to) { try { to = plainPath(to); if (!/^\/(request|cohosts|remote-co-hosts)$/.test(to) || to === plainPath(curPath())) return;
    const c = VIEW.cta; if (c && c.to === to && performance.now() - c.at < 500) return; VIEW.cta = { to, at: performance.now() }; track("cta_click", { on: plainPath(curPath()), to }); } catch (_) {} }
  function measureForm(form, check, on, e) { try {
    if (MUTED || !form.isConnected) return; let F = VIEW.form; const join = /^\/(cohosts|remote-co-hosts)$/.test(plainPath(curPath()));
    if (!F || F.el !== form) { F = VIEW.form = F ? Object.assign(F, { el: form }) : { el: form, join, done: new Set(), last: null, deep: 0, sent: false, left: "" };
      const touch = (ev) => { const n = fieldName(ev.target); if (n) F.last = n; };
      form.addEventListener("focusin", touch); form.addEventListener("input", touch);
      form.addEventListener("submit", () => { try { const r = (check(readForm(form)) || []).filter((x) => !x[2]); if (!r.length) return; const p = { fields: [...new Set(r.map((x) => String(x[1] || "other").slice(0, 40)))].slice(0, 20) }; if (F.join) funnel("join_error", p); else funnel("request_error", p); } catch (_) {} }, true);
      formDepth(); }
    if (e) { const f = fieldName(e.target); if (f) { F.last = f; const p = { field: f, sec: viewSec() }; if (F.join) funnel("join_start", p); else funnel("request_start", p); } }
    on.forEach((ok, i) => { if (!ok || F.done.has(i + 1)) return; F.done.add(i + 1); if (e) track(F.join ? "join_step" : "request_step", { step: i + 1 }); });  // complete on the first look: a saved draft, not a new step
  } catch (_) {} }
  const TRAP = "ph_hp_2";   // the hidden field only a script fills. Its name says nothing, so a password tool or autofill does not take it for an address
  const fieldName = (n) => { const x = n && n.closest && n.closest("input,select,textarea"); return !x || x.name === TRAP ? null : String(x.name || "other").slice(0, 40); };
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
  async function loadData() { S.loaded = true; }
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
      if (S.meState === "error") { renderHeader(); return; }
      if (p && p.must_change_password) forcePasswordModal();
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
    if (!error) { localStorage.removeItem("sh_ref"); if (data && data.recorded) track("referral_recorded"); }
  }
  const pausedText = (cohost) => `${cohost ? "No requests are offered to you. " : ""}Write to support@pairhost.co if you think this is a mistake.`;
  function standingBanner() {
    document.getElementById("standing-note")?.remove();
    if (!S.user || !S.standing?.suspended) return;
    document.querySelector("header.hdr")?.insertAdjacentElement("afterend", el("div", { id: "standing-note", style: "background:#fff7ed;color:#9a3412;border-bottom:1px solid #fed7aa;padding:10px 24px;font-size:14px;text-align:center" }, el("b", {}, "This account is paused. "), pausedText(!!S.myCohost)));
  }
  const emptyCard = (title, body, cta, quiet, h = "h3") => el("div", { class: "empty empty2" }, el("p", { class: "eyebrow" }, "Pairhost"), el(h, { style: h === "h1" ? "font-size:24px;margin:0 0 8px" : null }, title), el("p", {}, body), el("a", { class: "btn primary", href: cta[1] }, cta[0]), quiet ? el("a", { class: "empty-quiet", href: quiet[1] }, quiet[0]) : null);
  const emptyFilters = () => ({ towns: [], county: null, minYears: null, minProperties: null, maxProperties: null, hostingStyle: [], propertyTiers: [], businessType: [], services: [], specialties: [], nearTown: null, miles: 10, feeModel: null, verifiedOnly: false, acceptingOnly: false });
  let F = emptyFilters(); let aiQuery = "";
  const shortName = (full) => { const p = String(full || "").trim().split(/\s+/).filter(Boolean); return p.length > 1 ? `${p[0]} ${Array.from(p[p.length - 1])[0].toUpperCase()}.` : (p[0] || ""); };
  const nameOk = (s) => { const t = String(s || "").normalize("NFC").trim(); return Array.from(t).length >= 2 || /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(t); };
  const shortDate = (iso) => new Date(iso).toLocaleDateString((globalThis.PH_LOCALE || "en-US"), { month: "short", day: "numeric", year: "numeric" });
  const expLine = (c) => { const p = []; if (c.years_experience > 0) p.push(pl(c.years_experience, "yr", "yrs")); if (c.properties_managed > 0) p.push(`${pl(c.properties_managed, "property", "properties")}`); return p.length ? p.join(" · ") : "Experience not provided"; };
  const termsLink = () => el("a", { href: "/terms", target: "_blank", rel: "noopener", style: "text-decoration:underline" }, "the terms");
  const LEGAL_DATE = "December 31 2026";   // the day the privacy policy and terms last changed; tools/prerender.py reads it from here
  const LEGAL = {"privacy": [["Who we are", ["Pairhost is run by Discovered In Travels in Pennsylvania, USA. It introduces short-term rental owners to co-hosts. Questions about this policy go to support@pairhost.co."]],["What we store when an owner asks for a co-host", ["The answers on the request form: the country and the town, city or region of the home, bedrooms, the help wanted, on site or remote, the email or mobile number you give, and, if you add them, your name, whether the home is listed, when to start, the booking sites you tick, a listing link and a note. We also store a random code for your private request page, the date, and where you came from (the website that sent you, campaign tags in the link, and the first Pairhost page you opened). If you opened the form through a co-host's link, we store whose link it was, the name you were shown and whether you later offered the request to other co-hosts. No account is needed.","While you fill in the request form, and before you press Send, the form asks Pairhost how many co-hosts work in your country, or in your state for a home in the United States. It sends the country (and the state, for a home in the United States), on site or remote, and the help you chose. It does not send the town, a region outside the United States, the bedrooms, your name, your contact details, your listing link or your note at that point, and the answers are not stored with the question. If you are signed in, your account is used to leave your own co-host profile out of the count."]],["What we store when a co-host joins", ["Your name, business name, email, a password (stored only as a secure hash by our database provider), your mobile number if you give one, where you work (the areas you cover on site: country, state or region and any towns you list; or remote), the services you offer, your years of experience, how many homes you run now and your usual fee, and for remote co-hosts the languages and time zone you give. With your fee we also store what a percentage is counted on and which costs are extra. We store the booking sites you tick and your usual working hours, if you give them. If you enter a founding code or a teacher's code we store it, and for a teacher's code the free months and the day your profile is first approved. Once your profile is approved we store a random code for your request link, whether the link is on, and which requests came through it. When you put yourself forward on a request we store the standard lines you pick, your note if you write one, and a copy of what your card showed. If you added more to your profile in an earlier version, such as a photo, listing links, an insurance certificate or owner references, we still hold it."]],["Other things we store", ["Conversations stored by earlier versions of Pairhost, the question a co-host picks about a request and the answer the owner picks, and reviews written after an introduction.","If you use Check a listing: the public listing link you paste and what we read from that public page (such as the title, the number of photos, the rating and reviews, the amenities and the results). We keep it so the report can be opened again from its link and so the same page is not read more than about once a week. Nothing about you is attached to it unless you are signed in, in which case the report is also kept on your dashboard.","Usage events: we record the pages you open, how long until you first tap, type or scroll on a page, the main buttons you press, a few choices and counts (such as on site or remote, or how many areas you cover), how you move through a form (which fields, how long, how far down, never what you type), the result of a listing check (the site the listing is on, or why the link could not be read), whether you said you hired a co-host, and errors on the website (with quoted text, email addresses and long numbers taken out). Each record carries the time, a random code for your browser and one for your visit (both kept in your browser), your account id when you are signed in, the kind of device, the app version if you use the app, the kind of site you came from, any campaign tag in the link, the first page you opened, the first part of your time zone (such as Europe) and the site version. If you open a co-host's link, we record that you came from one. We set no tracking cookies and use no advertising trackers.","To stop floods of fake requests and sign-ups, we keep a one-way hash of the network address a request or sign-up comes from, with a count per hour and per day. The hash cannot be turned back into the address. The count of co-hosts described above is limited the same way: we keep a hash of the network address, and one of the address together with the country (and the US state) asked about, for about a day. Opening a co-host's link, offering your request to other co-hosts and checking a listing are limited the same way."]],["Who sees what", ["Visitors and other users never see a co-host's business name, surname, website, phone, email or account id. The one exception is an owner who chooses that co-host, as described below. Pairhost has no public co-host pages and no page on pairhost.co lists co-hosts. An owner needs no account, so without signing in these things about co-hosts can be read: a first name and initial on a referral link or a request link the co-host shares; the card on the private page of an owner's request and, once that owner chooses the co-host, their name and contact details there; how many co-hosts work on site in a US state or in a country, how many work remotely, and how many of them offer a kind of help, as numbers without a name; and, on the join page, how many founding places are taken or left in a market (a state or region of a country, or remote), as a number without a name. This is enforced in the database and on the server, not only on screen.","Before the owner chooses them, co-hosts who are offered the request see only fixed facts: the place (the country, the state for a home in the United States, and the region only when it is one the co-host works in, never the town), whether help is wanted on site or remote, the help wanted, the bedrooms, whether the home is listed, when to start, a short summary Pairhost writes from those facts, and whether you changed the request after it was offered. A request sent through an older version of the form can also carry bathrooms, how many it sleeps, the type of home, its features and a rating range, and co-hosts see those too. They do not see your name, contact details, listing link or note.","A co-host may ask one question from a fixed list (for example, who cleans the home now), and you answer by choosing one of the answers shown. Before you choose, a co-host's card shows whether they work on site or remotely, where they work on site (the country, and a state or region only if it is a US state or the one you gave), the help they offer, their years of experience, the homes they run now, their usual fee (rounded), any reviews from owners introduced through Pairhost, and up to three lines picked from a fixed list. It also shows what a percentage fee is counted on and which costs are extra and, if the co-host gave them, which of the booking sites you ticked they work with, the languages they speak and how much of the daytime at your home they usually work. It has no name and no contact details. If you used a co-host's own request link, you also see that co-host's first name and last initial, and they see that the request came through their link. A note they wrote reaches you only once you are introduced to them.","When you choose a co-host, that co-host sees your name, the contact details you gave, your listing link, your note and the exact town, and your request page shows that co-host's name as their profile shows it, their business name and email, where they work, and their phone and website when Pairhost has them on file.","People who run Pairhost can see all of the above to review co-hosts, handle reports and keep the service working."]],["Who processes it for us", ["Supabase stores the database, sign-ins and server functions (United States). GitHub Pages serves the website. Sentry receives error reports from the website and the app, without your name, email or account id. In the iOS app, Apple delivers notifications and Sign in with Apple. We do not sell personal data.", "Our support mailbox runs on Google Workspace, so Google stores what you write to support@pairhost.co."]],["Email and text messages", ["Pairhost sends no email and no text messages about requests or profiles today, to owners or co-hosts. Notifications in the iOS app are described below. An owner's private request page is where they see what happens. Until the request is closed, that page shows ways to keep its link; on most devices these include buttons that open the owner's own apps to text or email themselves the link, and Pairhost does not see or send those messages. A co-host's dashboard is where they see requests offered to them.","If you forget your password, write to support@pairhost.co from the email of your account and we will help you back in."]],["The iOS app", ["The Pairhost iOS app shows this website inside a native shell. It keeps your sign-in on the device and asks for photo access only when you choose to add a photo. If you allow notifications, we store the notification token Apple gives your device, linked to your account, and use it only for alerts about requests. It does not collect your location."]],["Keeping and deleting data", ["We keep your data while your account exists or until you ask us to delete it. You can delete your account from your dashboard. You can close a request on its own page until you are introduced to a co-host; closing stops it being offered and does not delete it. To delete a request made without an account, write to support@pairhost.co from the email on the request, or give the mobile number on it. You can also ask for a copy of your data."]],["Your rights", ["You can see, correct, export or delete your data on request. Laws where you live may give you further rights; write to us and we will honor them. Pairhost is not for anyone under 18."]],["Changes", ["We post changes here with a new date."]]], "terms": [["The service", ["Pairhost is run by Discovered In Travels. An owner asks for a co-host; co-hosts who fit, or the co-host whose link the owner used, are offered the request without the owner's name or contact details; up to three put themselves forward, and when the owner chooses one, both sides see each other's details. Pairhost is not a party to any agreement between an owner and a co-host and does not guarantee anyone's work, revenue or occupancy.","Every profile is reviewed before it goes live. That review checks what the co-host told us; it is not a guarantee of their work."]],["Accounts", ["You must be 18 or older and give accurate information. One profile per co-hosting business. You are responsible for what happens under your account. Owners can ask for a co-host without an account."]],["What it costs", ["Free to join. Owners never pay. Co-hosts pay per request they are chosen for; during prelaunch every request is free and the price will be published before any charge. An owner's request that comes through a co-host's own request link stays free for that co-host after charging starts."]],["Founding co-hosts", ["There are 10 founding places per market (a state or region of a country, and one pool for remote co-hosts), 100 in all. A founding co-host joins with a founding code and, for 12 months, pays nothing when an owner chooses them. The 12 months count from the day Pairhost starts charging or, if later, the day their profile is first approved. Pairhost offers a request to up to three co-hosts at a time. Among co-hosts who fit, it picks founding co-hosts first, for 12 months after their profile is first approved. A request sent through a co-host's own link goes to that co-host first. A founding place is held when you join with a valid founding code and is confirmed when your profile is approved. Pairhost makes no promise about how many requests anyone receives.", "A co-host who joins with a teacher's code pays nothing when an owner chooses them for 6 months, counted from the day Pairhost starts charging or, if later, the day their profile is first approved."]],["Requests and introductions", ["Each co-host a request is offered to has 24 hours to put themselves forward. A request is offered to up to 3 co-hosts at a time. A request sent through a co-host's own link is offered to that co-host only, until the owner asks to offer it to others too. Up to 3 co-hosts can put themselves forward, and the owner chooses whom to be introduced to. The owner has 14 days from the first co-host coming forward to choose; if nobody is chosen by then, the request closes. After the first introduction the owner has 14 days to choose another. The request page shows the last day, and the whole of that day counts. If every co-host who came forward has withdrawn, the 14 days start again with the next one. A request closes if 6 co-hosts have each had 24 hours without putting themselves forward; the owner's page says so. Before the owner chooses them, co-hosts who are offered the request see only fixed facts: the place (the country, the state for a home in the United States, and the region only when it is one the co-host works in, never the town), whether help is wanted on site or remote, the help wanted, the bedrooms, whether the home is listed, when to start, a short summary Pairhost writes from those facts, and whether the owner changed the request after it was offered. A request sent through an older version of the form can also carry bathrooms, how many it sleeps, the type of home, its features and a rating range, and co-hosts see those too. They do not see the owner's name, contact details, listing link or note.","A co-host may ask one question from a fixed list (for example, who cleans the home now), and the owner answers by choosing one of the answers shown. Before the owner chooses, a co-host's card shows whether they work on site or remotely, where they work on site (the country, and a state or region only if it is a US state or the one the owner gave), the help they offer, their years of experience, the homes they run now, their usual fee (rounded), any reviews from owners introduced through Pairhost, and up to three lines picked from a fixed list. It also shows what a percentage fee is counted on and which costs are extra and, if the co-host gave them, which of the booking sites the owner ticked they work with, the languages they speak and how much of the daytime at the owner's home they usually work. It has no name and no contact details. An owner who used a co-host's own request link also sees that co-host's first name and last initial, and that co-host sees that the request came through their link. A note the co-host wrote reaches the owner only after the owner chooses them.","When an owner chooses a co-host, that co-host sees the owner's name, the contact details the owner gave, the listing link, the note and the exact town, and the owner's request page shows that co-host's name as their profile shows it, their business name and email, where they work, and their phone and website when Pairhost has them on file.","A co-host may wait on up to 10 requests at once while owners decide, and may be introduced to up to 5 owners in 24 hours while Pairhost is new; an admin can raise that limit. A co-host must not try to identify or contact an owner before the owner has chosen them, and must use an owner's details only for that request. This does not stop a co-host from talking to an owner they already knew and gave their own request link to, but they must not use Pairhost to find out who sent a request."]],["Conduct", ["No spam, harassment, discrimination, false information or scraping. No promises of guaranteed income or occupancy. We may remove content and suspend or close accounts that break these terms."]],["The iOS app", ["The iOS app is licensed to you for personal use on Apple devices you own or control, under these terms and Apple's standard end-user terms. Apple is not responsible for the app or its content. Apple and its subsidiaries are third-party beneficiaries of this section and may enforce it."]],["Intellectual property", ["You keep what you post and give us a license to show it on Pairhost to run the service. The Pairhost name and site are ours."]],["Liability", ["The service is provided as is. To the extent permitted by law, we are not liable for the acts of any owner or co-host you meet here, and our total liability to you is limited to the fees you paid us in the prior 12 months, or $100 if you paid none."]],["Ending your account", ["You may delete your account from your dashboard at any time. We may suspend or close accounts that break these terms."]],["Governing law and changes", ["These terms are governed by the laws of Pennsylvania. We post changes here with a new date."]]]};
  const FAQ = [{"g": "About Pairhost", "q": "How does Pairhost work?", "a": "An owner sends one request, with no account. Co-hosts who fit are offered it without the owner's name or contact details. Up to three can put themselves forward. The owner compares them without names and chooses whom to be introduced to. Only then do the two see each other's names and contact details. The one exception is a co-host whose own link you used: you see that first name and last initial from the start."}, {"g": "About Pairhost", "q": "Who runs Pairhost, and is it part of Airbnb?", "a": "Pairhost is run by Discovered In Travels in Pennsylvania, USA. It is not part of Airbnb, and it is not affiliated with Airbnb, Vrbo or any booking site. It works for homes in any country. Pairhost is new and still small."}, {"g": "About Pairhost", "q": "Do I need an app, and is Pairhost in other languages?", "a": "No app is needed. Pairhost works in a web browser. There is also an iPhone app for the same service, in the App Store of most countries. It is not yet in the European Union or mainland China. The site is in English, Spanish, French and Portuguese. Guides, the terms and the privacy policy are in English. Some blog articles are also in Spanish and Portuguese."}, {"g": "About Pairhost", "q": "Who answers when I write to support?", "a": "Write to support@pairhost.co. Support is AI-assisted."}, {"g": "About Pairhost", "q": "Can Pairhost see my details?", "a": "Yes. The people who run Pairhost can see what you send, to review co-hosts, handle reports and keep the service working. The privacy page says what is stored."}, {"g": "For owners", "q": "What does it cost an owner?", "a": "Nothing. Owners never pay Pairhost, and Pairhost takes no share of what you agree with your co-host."}, {"g": "For owners", "q": "Where can my home be?", "a": "Anywhere. You can ask for a co-host from any country. On-site requests are offered to co-hosts who work where your home is; remote requests go to co-hosts who work remotely. If no co-host who fits has joined yet, your request page says so and the request stays open until one does. A request you send through a co-host's own link is offered to that co-host only, until you ask on your request page to offer it to others too."}, {"g": "For owners", "q": "Who sees my name and contact details?", "a": "Only a co-host you choose.\nBefore you choose, co-hosts who are offered your request see where the home is: the country, and the state for a home in the United States. They see the region only if they work there. They never see the town.\nThey also see the help you want, on site or remote, the bedrooms, whether the home is listed and when you want to start. They also see a short summary Pairhost writes from those facts. They see whether you changed the request after it was offered. A request sent through an older form can also show bathrooms, how many it sleeps, the type of home, its features and a rating range. They do not see your name, contact details, listing link or note.\nA co-host may ask one question from a set list, such as who cleans the home now. You answer by picking one of the answers shown.\nBefore you choose, a co-host's card shows whether they work on site or remotely. For on site work it shows the country, and a state or region only if it is a US state or the one you gave. It also shows the help they offer, their years of experience, the homes they run now and their usual fee, rounded.\nIt also shows what a percentage fee is counted on and which costs are extra. If the co-host gave them, it also shows which of the booking sites you ticked they work with, the languages they speak and how much of the daytime at your home they usually work. It shows any reviews from owners introduced through Pairhost, and up to three lines picked from a set list. It has no name and no contact details.\nIf you used a co-host's own request link, you also see that co-host's first name and last initial. They see that the request came through their link. You see their own note only after you are introduced.\nWhen you choose a co-host, they see your name, the contact details you gave, your listing link, your note and your town. Your request page shows their name as their profile shows it, their business name and email, where they work, and their phone and website when Pairhost has them."}, {"g": "For owners", "q": "How do I know what happened to my request?", "a": "Open your request page. You got its link when you sent the request. The page shows whether your request is open, has been offered or has co-hosts ready. It shows any question from a co-host, with answers to pick from.\nIt shows co-hosts who put themselves forward, without names, and who you chose. A co-host whose link you used appears by first name and last initial. Do not wait to be told: open the page to see what is new.\nUnder Keep this request, the page shows ways to keep its link. Keep the link private. Anyone who has it can open the page and choose a co-host as you. After an introduction it also shows that co-host's contact details. The device you sent from also keeps it under Your requests.\nA request is offered to up to 3 co-hosts at a time. Each has 24 hours to put themselves forward. Up to 3 can do so, and you choose whom to be introduced to.\nYou have 14 days from the first one coming forward. If you choose nobody in that time, the request closes and you can send a new one. After your first introduction you have 14 days to choose another. Your page shows the last day, and that whole day counts. A request also closes if 6 co-hosts have each had 24 hours without putting themselves forward. Your page says so."}, {"g": "For owners", "q": "I already have a co-host. Will they find out?", "a": "Co-hosts never see your name, listing link, note or contact details unless you choose them. Your current co-host sees a request only if it fits them or you send it through their link, and only the fixed facts listed above. A home with unusual facts could still be recognised, and a co-host whose own link you use may guess the request is yours."}, {"g": "For owners", "q": "A co-host sent me a link. What does it do?", "a": "It opens the request form with a line that says whose link it is, by first name and last initial. Your request is offered to that co-host only, and they do not see your name or contact details until you choose them. They have 24 hours to put themselves forward. On your request page you can also offer it to other co-hosts who fit, up to 3 co-hosts at a time."}, {"g": "For owners", "q": "What is Check a listing?", "a": "A quick rule-based check of a public Airbnb or Vrbo page: title, photos, reviews and amenities, with suggestions. It reads only the public page and does not predict bookings or earnings."}, {"g": "For owners", "q": "Do I need an account, and what does the form ask?", "a": "No account. One short form asks for the country, the town or city, the bedrooms, the help you want, on site or remote, and an email or mobile number. A home in the United States also needs its state, and help on site anywhere else needs the region or state. Your name, whether the home is listed, when you want to start, a listing link and a note are optional. Leave out the street address. Your home does not have to be listed yet."}, {"g": "For owners", "q": "What can a co-host do for me?", "a": "A co-host runs some or all of your short-term rental for a fee. They do not own the home. On the form you tick full management, or any of guest messaging, cleaning and turnovers, pricing, and listing and photos. Full management goes to co-hosts who handle most of the running of a home. Cleaning needs someone on site, so choose On site or Either."}, {"g": "For owners", "q": "Will Pairhost email or text me?", "a": "No. Pairhost sends no email or text about your request today. Your request page is where you see what happens. Keep its link. On most devices the page has buttons that open your own apps so you can send the link to yourself."}, {"g": "For owners", "q": "The form shows a number of co-hosts. What does it mean?", "a": "It is how many co-hosts on Pairhost work on site in your US state or, outside the United States, in your country, or how many work remotely, and how many of them offer the help you ticked. It is not a count for your town and not a promise of a match. After you send, Pairhost checks which of them can take your home."}, {"g": "For owners", "q": "How long until a co-host comes forward?", "a": "There is no set time, and there may be none for a while. In many places no co-host has joined yet. Each co-host your request is offered to has 24 hours to put themselves forward. If no co-host fits, your request page says so, and the request stays open and is offered to co-hosts as they join."}, {"g": "For owners", "q": "Do I have to wait for three co-hosts, or choose anyone at all?", "a": "No. You can choose as soon as one co-host has put themselves forward. You do not have to choose anyone. If you choose nobody within 14 days of the first co-host coming forward, the request closes, and no co-host gets your name or contact details."}, {"g": "For owners", "q": "What happens when I choose a co-host?", "a": "Press Introduce me and confirm. That co-host can then see your name, the contact details you gave, your listing link, your note and your town. You see their name, business name and email, and their phone and website when Pairhost has them.\nPairhost sends the co-host no email or text, so write or call them yourself. What you have shared cannot be taken back. You can choose up to three co-hosts, and you have 14 days after your first introduction to choose another."}, {"g": "For owners", "q": "Can I ask a co-host a question before I choose?", "a": "No. Before you choose there are no messages between you. A co-host may ask you one question from a fixed list. Once you are introduced, and before you agree to anything, ask what the fee includes, who answers guests and arranges cleaning, who holds the keys, what insurance covers, how either of you can end it, and for references."}, {"g": "For owners", "q": "What does it mean that a co-host is approved?", "a": "It means Pairhost read what the co-host typed before the profile went live. The review looks at the co-host's name, their business and the place they say they work, and their public listing if the profile links to one.\nApproval does not prove that what they typed is true. It is not a guarantee of their work.\nExperience, homes, fees and the lines under They say are what each co-host entered, with fees rounded. Ask for references, proof of insurance and any licence your area requires before you agree."}, {"g": "For owners", "q": "Does Pairhost handle the agreement or the payment?", "a": "No. You and your co-host agree the work, the fee and how to end it, and you pay your co-host directly. Pairhost is not a party to that agreement and does not guarantee anyone's work, revenue or occupancy."}, {"g": "For owners", "q": "Can I change my request after I send it?", "a": "For 24 hours, yes. Send the form again on the same device, with the same email or mobile number, town, help and number of bedrooms. Pairhost updates your first request and does not make a second one.\nA different number of bedrooms or a different listing link counts as another home, so it makes a new request. A request you sent through a co-host's link and then send again without that link also counts as a new one, and it is offered to other co-hosts.\nAfter the 24 hours, or to change the town, the help, the bedrooms or your contact details, close the request and send a new one. A request cannot be changed once you have chosen a co-host."}, {"g": "For owners", "q": "How do I cancel my request?", "a": "Open your request page and press Close my request. It is then offered to no more co-hosts, and it cannot be reopened. Closing does not delete it. To have it deleted, write to support@pairhost.co. After you are introduced to a co-host there is no Close button. While a place is free, other co-hosts can still come forward for up to 14 days after your first introduction. They do not see your name or contact details unless you choose them."}, {"g": "For owners", "q": "I have more than one home. How do I ask for each?", "a": "Send one request for each home. Each has its own private link. Two homes in the same town, sent within 24 hours with the same help ticked, need a different number of bedrooms or a listing link each. Without that, Pairhost takes the second for the first one sent again."}, {"g": "For owners", "q": "I lost the link to my request page.", "a": "On the device you sent it from, open Your requests in the menu. If it is not there, write to support@pairhost.co from the email on the request. If you gave only a mobile number, write and say so."}, {"g": "For owners", "q": "Can I review a co-host?", "a": "Yes, after an introduction. Two weeks later your request page asks whether you hired them. If you did, you give 1 to 5 stars and one sentence. The stars count in the average that owners see on that co-host's card. The sentence is not published."}, {"g": "For owners", "q": "How do I report a problem with a co-host?", "a": "Write to support@pairhost.co. Say what happened, the co-host's name if you know it, and the email or mobile number on your request."}, {"g": "For owners", "q": "Can I also ask co-hosts who work remotely?", "a": "If you asked for help on site only and fewer than three co-hosts fit, your request page may show Also offer this to co-hosts who work remotely. Press it to add them. You cannot change it back on that page. It is not shown for cleaning and turnovers, which need someone on site."}, {"g": "For owners", "q": "A co-host card is gone. Why?", "a": "A co-host can withdraw before you choose. A card also goes if that co-host's profile is sent back to review or removed. Nothing you had not already shared with them is shared."}, {"g": "For co-hosts", "q": "What does it cost a co-host?", "a": "Joining is free. Co-hosts pay per request they are chosen for; during prelaunch every request is free and the price will be published before any charge. A request an owner sends through your own request link stays free for you after charging starts. With a teacher's code, you pay nothing when an owner chooses you for your first 6 months, counted from the day Pairhost starts charging or, if later, the day your profile is first approved."}, {"g": "For co-hosts", "q": "Can I join from any country, or remotely?", "a": "Yes. Pick On site and choose your country and state or region, or pick Remote and tick what you do remotely. Requests that fit where and how you work are offered to you."}, {"g": "For co-hosts", "q": "Can I use Pairhost with owners I already talk to?", "a": "Yes. Once your profile is approved, your dashboard shows your request link. What an owner sends through it is offered to you, whether or not it fits where you work and what you do, and waits 24 hours for you. The owner sees your first name and last initial from the start, and can also offer the request to other co-hosts. You see the owner's name and contact details only if they choose you. You can turn the link off or replace it at any time."}, {"g": "For co-hosts", "q": "What happens after I join?", "a": "Every profile is reviewed before it goes live. Your dashboard shows the result. Once approved, requests that fit you appear on your dashboard; each one has up to 24 hours to put yourself forward.\nRequests sent through your own link appear there too, with the same 24 hours. Pairhost sends no email or text about it, so open Requests offered to you at least once a day.\nYou may ask the owner one question from a fixed list, and you may wait on up to 10 requests at once while owners decide. Pairhost introduces you to up to 5 owners in 24 hours for now."}, {"g": "For co-hosts", "q": "What do owners see about me?", "a": "Before owners choose you, they do not see your name, business name or contact details. An owner who uses your own request link is the one exception: they see your first name and last initial.\nThey see a card with a letter instead of your name, like Co-host A. It shows whether you work on site or remotely. For on site work it shows your country, and a state or region only if it is a US state or the one they gave. It shows the help you offer, your years of experience, the homes you run now and your usual fee, rounded.\nIt also shows what a percentage fee is counted on and which costs are extra. If you give them, it also shows which of the owner's booking sites you work with, the languages you speak and how much of the daytime at the home you usually work. It shows any reviews from owners introduced through Pairhost, and up to three lines you pick from a set list. Only an owner who chooses you sees your note.\nWhen an owner chooses you, their request page shows your name as your profile shows it. That is your first name and last initial, unless you changed it. It also shows your business name and email, where you work, and your phone and website when Pairhost has them.\nPairhost has no public co-host pages. An owner needs no account, so some things about you can be read without signing in. One is your first name and initial on a referral link or a request link you share. Another is your card on the private page of an owner's request. Once that owner chooses you, your name and contact details show there too.\nAnyone can also see how many co-hosts work on site in a US state or a country, or remotely, and how many of them offer a kind of help. You are counted there without a name. The join page shows how many founding places are taken or left in a market, as a number without a name."}, {"g": "For co-hosts", "q": "What is a founding code?", "a": "There are 10 founding places per market (a state or region of a country, and one pool for remote co-hosts), 100 in all.\nA founding co-host joins with a founding code and, for 12 months, pays nothing when an owner chooses them. The 12 months count from the day Pairhost starts charging or, if later, the day their profile is first approved. Pairhost offers a request to up to three co-hosts at a time. Among co-hosts who fit, it picks founding co-hosts first, for 12 months after their profile is first approved. A request sent through a co-host's own link goes to that co-host first. The join form shows how many places are left for your market."}, {"g": "For co-hosts", "q": "Will Pairhost tell me when there is a new request?", "a": "Pairhost sends no email or text about it. The Pairhost iPhone app can alert you if you turn alerts on there, but do not wait for an alert. Sign in and open Requests offered to you at least once a day. A request waits up to 24 hours for you, and it can close sooner. The same page shows an owner's answer to your question and whether an owner chose you."}, {"g": "For co-hosts", "q": "What if I miss the 24 hours?", "a": "The offer closes and nothing about you is shared with the owner. Do not count on being offered that request again, so answer within the 24 hours. New requests that fit are still offered to you."}, {"g": "For co-hosts", "q": "What happens when I press Put me forward?", "a": "If your profile does not yet have your years, homes and fee, you answer those first. You pick up to three lines from a list, and you may write a note of up to 300 characters. The owner reads the lines on your card. They see the note only if they choose you. Leave names, contact details and links out of the note.\nYour card keeps what it showed at that moment, even if you change your profile later. Up to three co-hosts can put themselves forward on one request."}, {"g": "For co-hosts", "q": "What is the difference between Pass and Withdraw?", "a": "Pass is for a request you have not put yourself forward on. It is not offered to you again. Withdraw takes you off a request you are on, before the owner chooses you. The owner no longer sees you, nothing is shared, and you cannot put yourself forward on it again."}, {"g": "For co-hosts", "q": "How will I know if an owner chooses me?", "a": "Look at your requests. Pairhost sends no email or text about it. The request then says The owner chose you, and shows the owner's name, contact details, listing link and note. Contact the owner directly. If the owner chose another co-host, it says that instead."}, {"g": "For co-hosts", "q": "What do I see about a home before I put myself forward?", "a": "Fixed facts only: the country, the state for a home in the United States, the region only when you work there, the bedrooms, whether the home is listed, the help wanted, on site or remote, when to start, a short summary Pairhost writes from those facts, and whether the owner changed the request.\nA request from an older form can also show bathrooms, how many it sleeps, the type of home, its features and a rating range.\nYou do not see the owner's name, contact details, listing link, note or town. Do not try to work out who the owner is or contact them before they choose you."}, {"g": "For co-hosts", "q": "Why have no requests been offered to me?", "a": "Your profile must be approved first. A request reaches you when an owner sends it through your own link.\nAny other request reaches you only for a home in an area you added (and in a town you listed, if you listed any), or for remote help if you work remotely, and only for help you ticked. Full management on site needs at least four of guest messaging, dynamic pricing, cleaning coordination, maintenance, listing setup and owner reporting. Remote full management needs guest messaging, pricing and calendar, and coordinating local cleaners and handymen.\nCheck that the number of homes you can take on is not 0, and check your bedroom range.\nA request is offered to up to three co-hosts at a time. Among co-hosts who fit, Pairhost picks founding co-hosts first, for 12 months after their profile is first approved. A request sent through a co-host's own link goes to that co-host first. Pairhost is new, so there may be none for a while."}, {"g": "For co-hosts", "q": "What do I need to join?", "a": "You need no Airbnb rating, stay count or listing link. You give your name, business name, email, a password, where you work and what you do. Your years of experience, the homes you run now and how you usually charge are asked the first time you put yourself forward. A mobile number is optional. One profile for each co-hosting business."}, {"g": "For co-hosts", "q": "What does the review look at, and how long does it take?", "a": "The review looks at your name, your business and the place you say you work, and at your public listing if your profile links to one. Being new is fine. A profile that promises income or occupancy does not go live. There is no set review time. Pairhost sends no email about it, so look at your dashboard. If it says the profile is not receiving requests, write to support@pairhost.co."}, {"g": "For co-hosts", "q": "How do I change my profile, or stop requests for a while?", "a": "Press Edit profile on your dashboard. To stop new requests, set the number of homes you can take on to 0. Requests sent through your own link still come to you: turn the link off on your dashboard to stop those. A new business name or shown name sends your profile back to review. You are then taken off requests you are waiting on, and those are not offered to you again. New requests that fit are offered once it is approved."}, {"g": "For co-hosts", "q": "How do reviews work?", "a": "The reviews on your card come only from owners who were introduced to you through Pairhost. Two weeks after the introduction, their request page asks whether they hired you. If they did, they give 1 to 5 stars and one sentence. Owners see your average and the number of reviews on your card. The sentence is not published. Reviews can affect which requests are offered to you."}, {"g": "For co-hosts", "q": "What if an owner's details are wrong or they do not answer?", "a": "After an owner has chosen you, open the request on your dashboard, press Report a problem and pick a reason. You can also write to support@pairhost.co."}, {"g": "For co-hosts", "q": "How long do I wait for the owner to choose?", "a": "The owner has 14 days from the first co-host coming forward. If they choose nobody, the request closes and nothing is shared. If they choose another co-host first, you stay on their page for up to 14 days more. You can withdraw any time before you are chosen."}, {"g": "Account", "q": "How do I delete my account?", "a": "Open your dashboard and press Delete my account. To delete a request you made without an account, write to support@pairhost.co. Close my request, on the request page, stops it being offered but does not delete it."}, {"g": "Account", "q": "I forgot my password.", "a": "Write to support@pairhost.co from the email of your account and we will help you back in. Pairhost sends no text messages."}, {"g": "Account", "q": "How do I change my password, email or phone number?", "a": "There is no button for this yet. Write to support@pairhost.co from your account email."}, {"g": "Account", "q": "Can I get a copy of my data, or have it corrected?", "a": "Yes. Write to support@pairhost.co from your account email, or from the email on your request, or give the mobile number on it."}];
  const APPROVAL_STEPS = ["Read the business name and the shown name. Do they look like a real person or business, with no phone, link or advertising in them? Read any other text on the card: there is no promise of income or occupancy in it.", "Read where they work and the help they offer. Does it make sense for one person or team? Any country is fine, and so is remote only. If the profile links to a public listing, open it: does it fit this name and these places?", "Read years, homes now and the fee. On a new profile they may read \"not given\": they are asked at the first \"Put me forward\". Where given, are they possible together? New co-hosts with no homes yet are welcome.", "Look for a second profile of the same business: same phone, website or name. One business, one profile.", "All fine: Approve. Something to put right: write to the email on the card and leave it here. Not a real co-host, or a second profile: Do not approve."];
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
  const faqSlug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  function faqFolds() {
    const at = (location.hash || "").slice(1), open = new Set((history.state && history.state.open) || []).add(at), folds = [];
    const note = (hash) => { try { history.replaceState({ ...(history.state || {}), open: folds.filter((d) => d.open).map((d) => d.id) }, "", hash === undefined ? location.href : hash || location.pathname + location.search); } catch (_) {} };
    const item = (q, body, attrs) => { const id = faqSlug(q);
      const fold = el("details", { class: "faq-item", id, open: open.has(id), ontoggle: (e) => { if (e.target.isConnected) note(); }, ...attrs },
        el("summary", { onclick: (e) => { const shut = !e.currentTarget.parentElement.open; if (shut) note("#" + id); else if (location.hash === "#" + id) note(""); } }, el("h3", {}, q)), body);
      folds.push(fold); return fold; };
    const land = () => { if (!at) return;
      setTimeout(() => { const t = document.getElementById(at); if (t && (history.state || {}).y == null) t.scrollIntoView(); }, 50);
      if (document.readyState !== "complete") window.addEventListener("load", () => { const y = (history.state || {}).y; if (y != null) setTimeout(() => window.scrollTo(0, y), 60); }, { once: true }); };
    return { open, folds, item, land };
  }
  const seesGrid = () => el("section", { class: "help-sees", "aria-labelledby": "sees-h" }, el("h2", { id: "sees-h" }, "Who sees what, and when"),
    el("p", { class: "lead-sm" }, "Details are shared at one moment: when an owner chooses a co-host."),
    el("div", { class: "sides" },
      el("div", { class: "side" }, el("h3", {}, "Before the owner chooses"),
        whoList("Co-hosts who fit see", "cohost", [[1, "The country, and the state in the United States"], [1, "The region, only if they work there"], [1, "Bedrooms, and whether it is listed"], [1, "The help wanted, on site or remote, and when"], [0, "The owner's name, email or phone"], [0, "The listing link, the note and the town"]]),
        whoList("The owner sees", "owner", [[1, "Where the request stands, on a private page"], [1, "A card for each co-host who comes forward: experience, homes, fee and the lines they ticked"], [0, "Any co-host's name, business, note, website, phone or email. The one exception: a co-host whose own request link the owner used shows by first name and last initial"]])),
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
    const F = faqFolds(), item = (f) => F.item(f.q, f.a.split("\n").map((t) => el("p", {}, t)));
    const all = "onbeforematch" in window ? null : el("button", { class: "btn help-all", type: "button", onclick: () => { F.folds.forEach((d) => { d.open = true; }); all.remove(); } }, "Open all answers");
    F.land();
    const page = el("div", { class: "wrap board doc help-doc" }, el("span", { class: "eyebrow" }, "Help"), el("h1", { "data-page-h1": "" }, "Quick answers"), el("p", { class: "lead" }, "Short answers for owners and co-hosts."),
      el("div", { class: "help-jump" }, groups.map((g) => el("a", { class: "sx-chip", href: "#" + gid(g), onclick: (e) => { e.preventDefault(); const t = document.getElementById(gid(g)); if (t) { t.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" }); t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); } } }, ico(gico[g] || "question"), g))), faq.every((f) => F.open.has(faqSlug(f.q))) ? null : all,
      ...groups.map((g) => [el("h2", { id: gid(g) }, g), el("div", { class: "help-group" }, faq.filter((f) => f.g === g).map(item))]).flat(),
      seesGrid(),
      el("div", { class: "guide-cta help-end" }, el("h2", {}, "Still stuck?"), el("p", {}, "Write to ", el("a", { href: "mailto:support@pairhost.co" }, "support@pairhost.co"), " and say what you were trying to do."), el("div", { class: "row-btns" }, el("a", { class: "btn primary", href: "/request" }, "Find a co-host"), el("a", { class: "btn", href: "/cohosts" }, "Join as a co-host"))));
    return page;
  }
  const phoneParts = (v) => {
    const digit = (d) => { const c = d.codePointAt(0); let z = c; while (/\p{Nd}/u.test(String.fromCodePoint(z - 1))) z--; return String((c - z) % 10); };
    const raw = String(v == null ? "" : v).normalize("NFKC").replace(/\p{Cf}/gu, "").replace(/[\u2010-\u2015\u2212\/]/g, "-").replace(/\p{Nd}/gu, digit).trim(); if (!raw) return { kind: "empty" };
    if (/\b(x|ext\.?|extension)\s*\d+\s*$/i.test(raw)) return { kind: "ext" };
    if (!/^[\d\s().+-]+$/.test(raw)) return { kind: "chars" };
    let t = raw.replace(/\(0\)/g, "").replace(/[\s().-]/g, ""); if (t.startsWith("00")) t = "+" + t.slice(2);
    if (!t.startsWith("+")) return { kind: "national", digits: t };
    return /^\+[1-9]\d{6,14}$/.test(t) ? { kind: "ok", value: t } : { kind: "bad" }; };
  const anyPhone = (v) => { const p = phoneParts(v); return p.kind === "ok" ? p.value : null; };
  const phoneMsg = (v, eg = "") => { const k = phoneParts(v).kind, like = eg ? `, for example ${eg}` : ""; return k === "national" ? `Start with + and your country code${like}.` : k === "ext" ? "Leave out the extension: a number with an extension cannot be saved." : `That number does not look complete. Use a plus sign, the country code and the number${like}.`; };
  const DIAL = Object.fromEntries(("AD376 AE971 AF93 AG1268 AI1264 AL355 AM374 AO244 AR54 AS1684 AT43 AU61 AW297 AX358 AZ994 BA387 BB1246 BD880 BE32 BF226 BG359 BH973 BI257 BJ229 BL590 BM1441 BN673 BO591 BQ599 BR55 BS1242 BT975 BW267 BY375 BZ501 "
    + "CA1 CD243 CF236 CG242 CH41 CI225 CK682 CL56 CM237 CN86 CO57 CR506 CU53 CV238 CW599 CY357 CZ420 DE49 DJ253 DK45 DM1767 DO1809 DZ213 EC593 EE372 EG20 EH212 ER291 ES34 ET251 FI358 FJ679 FK500 FM691 FO298 FR33 GA241 GB44 GD1473 GE995 GF594 GG44 GH233 GI350 GL299 GM220 GN224 GP590 GQ240 GR30 GT502 GU1671 GW245 GY592 "
    + "HK852 HN504 HR385 HT509 HU36 ID62 IE353 IL972 IM44 IN91 IQ964 IR98 IS354 IT39 JE44 JM1876 JO962 JP81 KE254 KG996 KH855 KI686 KM269 KN1869 KP850 KR82 KW965 KY1345 KZ7 LA856 LB961 LC1758 LI423 LK94 LR231 LS266 LT370 LU352 LV371 LY218 MA212 MC377 MD373 ME382 MF590 MG261 MH692 MK389 ML223 MM95 MN976 MO853 MP1670 MQ596 MR222 MS1664 MT356 MU230 MV960 MW265 MX52 MY60 MZ258 "
    + "NA264 NC687 NE227 NF672 NG234 NI505 NL31 NO47 NP977 NR674 NU683 NZ64 OM968 PA507 PE51 PF689 PG675 PH63 PK92 PL48 PM508 PR1787 PS970 PT351 PW680 PY595 QA974 RE262 RO40 RS381 RU7 RW250 SA966 SB677 SC248 SD249 SE46 SG65 SH290 SI386 SK421 SL232 SM378 SN221 SO252 SR597 SS211 ST239 SV503 SX1721 SY963 SZ268 "
    + "TC1649 TD235 TG228 TH66 TJ992 TL670 TM993 TN216 TO676 TR90 TT1868 TV688 TW886 TZ255 UA380 UG256 UM1 US1 UY598 UZ998 VA39 VC1784 VE58 VG1284 VI1340 VN84 VU678 WF681 WS685 XK383 YE967 YT262 ZA27 ZM260 ZW263").split(" ").map((x) => [x.slice(0, 2), x.slice(2)]));
  const KEEP0 = /^(IT|SM|VA|CI|CG|BJ|BF)$/;
  const TINY = /^(AD|CK|FK|FO|GL|KI|NC|NF|NR|NU|PM|SB|SH|SR|TO|TV|VU|WF|WS)$/;
  const SHORT = /^(AM|AW|BF|BH|BI|BN|BO|BQ|BW|BZ|CF|CR|CV|CW|CY|DJ|DK|EE|ER|FJ|FM|GA|GI|GM|GT|GY|HK|HN|HT|IS|KM|KW|LB|LS|LT|LV|MD|ME|MH|MK|MN|MO|MR|MT|MU|MV|NE|NI|NO|OM|PA|PF|PW|QA|SC|SG|SI|SL|ST|SV|SZ|TD|TG|TL|TM|TN)$/;
  const dialOf = (full, now) => { const n = String(full || "").slice(1); if (now && DIAL[now] && n.startsWith(DIAL[now])) return now;
    const main = "US GB RU IT FI AU NO MA GP RE CW".split(" "), fits = Object.keys(DIAL).filter((c) => n.startsWith(DIAL[c])), top = Math.max(0, ...fits.map((c) => DIAL[c].length)), best = fits.filter((c) => DIAL[c].length === top); return best.find((c) => main.includes(c)) || best[0] || ""; };
  const phoneFull = (v, iso) => { const p = phoneParts(v), bad = { kind: "bad" }, ok = (n) => (/^[1-9]\d{6,14}$/.test(n) ? { kind: "ok", value: "+" + n } : bad);
    if (p.kind === "ok") { const c = dialOf(p.value, iso), d = DIAL[c] || ""; return d && d[0] !== "1" && !KEEP0.test(c) && p.value[1 + d.length] === "0" ? ok(d + p.value.slice(2 + d.length)) : p; }
    if (p.kind !== "national") return p;
    const dial = DIAL[iso]; let d = p.digits; if (!dial) return { kind: "nocode" };
    if (dial[0] === "1") { if (d.length === 11 && d[0] === "1") d = d.slice(1); if (d.length === 7 && dial.length === 4) d = dial.slice(1) + d; return /^[2-9]\d{2}[2-9]\d{6}$/.test(d) ? ok("1" + d) : bad; }
    if (d.startsWith(dial) && d.length - dial.length >= (TINY.test(iso) ? 5 : SHORT.test(iso) ? 7 : /^(7|55)$/.test(dial) ? 10 : 9)) d = d.slice(dial.length);   // the code was typed too, without its +
    if (iso === "HU") d = d.replace(/^06/, ""); else if (/^(RU|KZ)$/.test(iso)) d = d.length === 11 ? d.replace(/^8/, "") : d; else if (iso === "LT") d = d.length === 9 ? d.replace(/^[08]/, "") : d; else if (iso === "MX") d = d.length > 10 ? d.replace(/^(044|045|01|1)/, "") : d;
    else if (!KEEP0.test(iso)) d = (/^(BY|UA)$/.test(iso) && d.length === 11 ? d.replace(/^8/, "") : d).replace(/^0/, "");
    return d.length >= (TINY.test(iso) ? 4 : 7) ? ok(dial + d) : bad; };
  const phoneShow = (full, iso) => { const n = String(full).slice(1), d = n[0] === "1" ? "1" : DIAL[dialOf(full, iso)] || ""; return d ? `+${d} ${n.slice(d.length)}` : full; };
  const codeMsg = (kind) => (kind === "nocode" ? "Choose the country code in front of the number." : kind === "ext" ? phoneMsg("1 x1") : kind === "chars" ? "Type only the number here, without letters." : "That number does not look complete. Check the country code and the number.");
  function phoneBox(input, name, always) {
    const show = el("span", { class: "cc-show", "aria-hidden": "true" }), say = el("p", { class: "phone-say", "aria-live": "polite", hidden: true });
    const sel = el("select", { name, "aria-label": "Country code", autocomplete: "off" }, el("option", { value: "" }, "Country code"), COUNTRY_NAMES.filter(([c]) => DIAL[c]).map(([c, n]) => el("option", { value: c }, `${n} (+${DIAL[c].replace(/^1(?=\d)/, "1 ")})`)));
    const cc = el("span", { class: "cc" }, show, sel); let picked = false, was = "";
    const sync = (left) => { const p = phoneParts(input.value); if (p.kind === "ok") sel.value = dialOf(p.value, sel.value) || sel.value; was = sel.value;
      show.textContent = DIAL[sel.value] ? "+" + DIAL[sel.value].replace(/^1(?=\d)/, "1 ") : "Code"; show.classList.toggle("none", !sel.value);
      cc.hidden = !always && !(p.kind === "national" && p.digits.length > 3);
      const r = phoneFull(input.value, sel.value), about = always ? r.kind !== "empty" : p.kind === "national" || p.kind === "ok"; if (!left && say.hidden) return;
      const text = !about ? "" : r.kind === "ok" ? `We save it as ${phoneShow(r.value, sel.value)}` : left || say.classList.contains("bad") ? codeMsg(r.kind) : "";
      say.classList.toggle("bad", !!text && r.kind !== "ok"); if (say.textContent !== text) say.textContent = text; say.hidden = !text; };
    const calm = () => (document.querySelector(":active") ? setTimeout(calm, 60) : sync(true));
    input.addEventListener("input", () => sync(false)); input.addEventListener("change", () => setTimeout(calm, 60));
    sel.addEventListener("change", () => { picked = true; const p = phoneParts(input.value); if (p.kind === "ok" && sel.value && !p.value.startsWith("+" + DIAL[sel.value])) input.value = p.value.slice(1 + (DIAL[dialOf(p.value, was)] || "").length); sync(!!input.value); });
    const row = el("span", { class: "phone-row" }, cc, input, say);
    return { row, sel, sync, start: (iso) => { if (DIAL[iso]) { sel.value = iso; picked = true; } sync(false); }, follow: (country) => { const c = (COUNTRY_NAMES.find(([, n]) => n === country) || [])[0]; if (c && !picked && phoneParts(input.value).kind !== "ok" && sel.value !== c) { sel.value = c; sync(!!input.value); } } };
  }
  const cleanEmail = (s) => { const t = String(s || "").replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, "").trim(); return t.includes("@") ? t.replace(/^[<("']*(?:mailto:)?/i, "").replace(/[>)"'.,;:]+$/, "") : t; };
  const contactOf = (s) => { const t = cleanEmail(s); if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return { kind: "email", value: t.toLowerCase() }; const p = anyPhone(t); return p ? { kind: "phone", value: p } : null; };
  const normLink = (v) => { const t = String(v == null ? "" : v).trim(); if (!t) return { value: "" };
    const shared = t.match(/\s(https?:\/\/\S+)$/i); if (shared && !/:\/\/|\bwww\.|[a-z0-9-]\.[a-z]{2,}/i.test(t.slice(0, shared.index))) return normLink(shared[1].replace(/[.,;:!?)\]>"']+$/, ""));
    if (/\s/.test(t)) return { error: "The listing link has a space in it. Paste the link again, or leave it empty." };
    let u = t; const m = t.match(/^([a-z][a-z0-9+.-]*):\/\//i);
    if (m) { if (!/^https?$/i.test(m[1])) return { error: "The listing link should start with https://, or leave it empty." }; u = m[1].toLowerCase() + t.slice(m[1].length); }
    else if (/^[a-z][a-z0-9+.-]*:/i.test(t) && !/^[^/:]+:\d+(\/|$)/.test(t)) return { error: "The listing link should start with https://, or leave it empty." };
    else u = "https://" + t;
    return /^https?:\/\/[^/?#]+\.[^/?#]+/i.test(u) ? { value: u } : { error: "That does not look like a web address. Paste the full link to your listing, or leave it empty." }; };
  const NOTE_MAX = 600, LINK_MAX = 500, tooLong = (v, max) => { const n = Array.from(String(v || "").trim()).length; return n > max ? n : 0; };
  const POCONOS_TOWN = (txt) => { const h = String(txt || "").toLowerCase().replace(/,?\s*(pa|pennsylvania)\.?$/, "").trim(); return HM.TOWNS.find((t) => t.name.toLowerCase() === h) || null; };
  const formErr = () => el("p", { class: "form-err", role: "alert", "aria-live": "assertive", hidden: true });
  const showErr = (box, msg) => { msg = msg ? cleanMsg(msg) : msg; box.textContent = msg; box.hidden = !msg; if (msg) box.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" }); };
  const showErrLater = (box, msg) => { showErr(box, ""); setTimeout(() => showErr(box, msg), 60); };
  const fieldErrs = (form) => { form.querySelectorAll(".field-err").forEach((x) => x.remove()); form.querySelectorAll("[aria-invalid]").forEach((x) => { x.removeAttribute("aria-invalid"); if (x.dataset.hintId) x.setAttribute("aria-describedby", x.dataset.hintId); else x.removeAttribute("aria-describedby"); }); };
  const markField = (form, name, msg) => {
    const all = name ? [...form.querySelectorAll(`[name="${name}"]`)] : []; const inp = all.find((x) => !x.disabled && x.getClientRects().length) || all.find((x) => !x.disabled) || all[0]; if (!inp) return null;
    const id = "err-" + name, line = el("p", { class: "field-err", id }, msg);
    { const fd = inp.closest("details"); if (fd) fd.open = true; }   // a message is never left inside a closed fold
    if (["radio", "checkbox"].includes(inp.type)) { const g = inp.closest(".checks") || inp.parentElement; g.after(line); form.querySelectorAll(`[name="${name}"]`).forEach((x) => { x.setAttribute("aria-invalid", "true"); x.setAttribute("aria-describedby", id); }); return g; }
    (inp.closest("label") ? inp.after(line) : inp.parentElement.append(line)); inp.setAttribute("aria-invalid", "true"); inp.setAttribute("aria-describedby", id); return inp; // while a message shows, it replaces the hint as the description; fieldErrs restores the hint
  };
  const fixCount = (list) => { const n = list.filter((x) => !x[2]).length; return n > 1 ? `${n} things to fix.` : n ? "1 thing to fix." : "Check the town marked above. If it is right, press the button again."; };
  const askOnce = (form, list, press) => { const a = form._asked = form._asked || { told: [], passed: [] }; if (press) a.passed = [...a.told];
    const left = list.filter((x) => !a.passed.includes(x[2])); if (press) left.forEach((x) => { if (x[2]) a.told.push(x[2]); }); return left; };
  function liveCheck(form, box, check) {
    let armed = false; const live = el("p", { class: "sr-only", role: "alert", "aria-live": "assertive" }); form.append(live);
    const run = (first) => { const r = check(readForm(form)); fieldErrs(form);
      const list = askOnce(form, !r ? [] : Array.isArray(r[0]) ? r : [r], first); const loose = []; const marked = [];
      list.forEach(([msg, name]) => { const t = markField(form, name, msg); if (t) marked.push(t); else loose.push(msg); });
      box.textContent = loose[0] || ""; box.hidden = !loose.length;
      if (!list.length) { live.textContent = ""; return true; }
      if (first) { live.textContent = ""; const said = fixCount(list); setTimeout(() => { live.textContent = said; }, 60); }  // announced by screen readers; the messages sit under their fields (v218)
      if (first) { marked.sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1)); const t = marked[0]; (t || box).scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" }); const f = t && t.tagName === "DIV" ? t.querySelector("input:not([disabled])") : t; if (f && f.focus) try { f.focus({ preventScroll: true }); } catch (_) {} }   // a group of ticks: its first one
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
  function enterGoesOn(form) {
    form.addEventListener("keydown", (e) => { const t = e.target; if (e.key !== "Enter" || e.isComposing || !t || t.tagName !== "INPUT" || /^(checkbox|radio|submit|button)$/.test(t.type)) return; e.preventDefault();
      const all = [...form.querySelectorAll("input,select,textarea")].filter((x) => x === t || (!x.disabled && x.name !== "contact_cc" && x.getClientRects().length && !x.closest(".hp-field") && !x.closest("details:not([open])")));
      const n = all[all.indexOf(t) + 1] || (form.querySelector?.("details:not([open])") && form.querySelector('button[type="submit"]'));   // past the last box with a fold still closed: Send
      if (n) n.focus(); else t.blur(); });
  }
  function requestAside() {
    const wide = (() => { try { return matchMedia("(min-width: 1001px)").matches; } catch (_) { return true; } })();
    return el("details", { class: "aside", open: wide },
      el("summary", {}, "Who sees what"),
      el("div", { class: "aside-body" },
        el("div", { class: "aside-card" }, el("h3", { "aria-level": "2" }, "Who sees what"),
          whoList("Before you choose", "lock", [[1, "The country, and the state in the United States"], [1, "Your region, only to a co-host who works there"], [1, "Bedrooms, listed or not"], [1, "Help wanted, on site or remote, when"], [0, "Your name and contact details"], [0, "Your town, listing link and note"], [1, "A card for each co-host: numbers and lines from a fixed list"]]),
          whoList("After you choose a co-host", "checkc", [[1, "Only that co-host sees everything you sent."], [1, "You see their name, business and email, their note if they wrote one, and their phone and website when on file"]])),
        el("div", { class: "aside-card" }, el("h3", { "aria-level": "2" }, "What happens next"),
          el("ol", { class: "mini-tl" },
            el("li", { "data-n": "1" }, el("b", {}, "Saved"), "Your private request page opens, with a way to keep its link." + (STORE.app ? ` The browser inside ${STORE.app} may not keep it for you.` : deviceKeeps() ? " This device keeps it too." : " This browser does not keep it for you.")),
            el("li", { "data-n": "2" }, el("b", {}, "Offered"), "Up to 3 co-hosts who fit at a time, each with 24 hours to put themselves forward."),
            el("li", { "data-n": "3" }, el("b", {}, "Co-hosts ready"), "Up to three co-hosts appear on your page without names. You choose whom to be introduced to."),
            el("li", { "data-n": "4" }, el("b", {}, "Introduced"), "Your page shows who you chose and how to reach them. They can see how to reach you. Write to them first.")))));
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
  const codeAfterHash = () => (window.SH_CONFIG || {}).linkCodeAfterHash === true;
  const statusHref = (t) => `/request/status${codeAfterHash() ? "#" : "?"}t=${t}`;
  const cleanToken = (t) => { const x = String(t || "").trim().toLowerCase().replace(/[.,;:!?)\]>]+$/, ""); return TOKEN_RE.test(x) ? x : ""; };  // a link pasted in capitals or with a full stop after it still opens
  const statusArgs = () => { const h = /^#t=/.test(location.hash) ? location.hash.slice(1) : "", q = new URLSearchParams(h || location.search); return { t: q.get("t") || "", saved: q.get("saved") === "1", old: !h && !!q.get("t") }; };
  const STORE = (() => {
    const app = (() => { try { const u = navigator.userAgent || ""; return /Instagram/.test(u) ? "Instagram" : /Messenger|Orca-Android/.test(u) ? "Messenger" : /\bFB(AN|AV|_IAB)\b/.test(u) ? "Facebook" : /musical_ly|BytedanceWebview|AppName\/(trill|ultralite)/.test(u) ? "TikTok" : ""; } catch (_) { return ""; } })();
    const LEAN = ["country", "region", "place", "bedrooms", "status", "job", "help_mode", "start", "sites", "link"], WEEK = 6048e5, DRAFTS = ["ph_request_draft", "ph_request_sent"];
    const cut = (d) => { const o = JSON.parse(d); return JSON.stringify(Object.fromEntries(LEAN.filter((f) => f in o).map((f) => [f, o[f]]))); };
    const lean = (k, v) => { if (!DRAFTS.includes(k)) return v; try { return k === DRAFTS[0] ? cut(v) : JSON.stringify(JSON.parse(v).map((x) => ({ ...x, d: x.d ? cut(x.d) : x.d }))); } catch (_) { return null; } };   // null: it cannot be read, so it does not go there
    const onDevice = (k) => { let x = null; try { x = JSON.parse(localStorage.getItem(k)); } catch (_) {} if (x && Date.now() - x.at < WEEK) return x; if (x) localStorage.removeItem(k); return null; };
    const toDevice = (k, v, at) => { const d = lean(k, v); if (d === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify({ at, v: d })); };
    const week = { getItem: (k) => { const t = sessionStorage.getItem(k); if (t !== null) return t; const x = onDevice(k); return x ? x.v : null; },
      setItem: (k, v) => { try { toDevice(k, v, Date.now()); } catch (_) { try { localStorage.removeItem(k); } catch (_e) {} } sessionStorage.setItem(k, v); },
      removeItem: (k) => { try { sessionStorage.removeItem(k); } finally { localStorage.removeItem(k); } } };
    if (app) DRAFTS.forEach((k) => { try { const x = onDevice(k); if (x) toDevice(k, x.v, x.at); } catch (_) {} });
    const held = {}, GONE = "ph_gone:"; let timer = 0, gone = {}, blocked = false, last = 0;
    const tick = () => (last = Math.max(Date.now(), last + 1));   // two things in one millisecond keep their order
    try { if (window.name.startsWith(GONE)) gone = JSON.parse(window.name.slice(GONE.length)) || {}; last = Math.max(0, ...Object.values(gone).filter(Number.isFinite)); } catch (_) {}
    const write = () => { clearTimeout(timer); timer = 0; try { const { held: was, ...rest } = history.state || {}; if (Object.keys(held).length) history.replaceState({ ...rest, held: { at: tick(), v: { ...held } } }, ""); else if (was) history.replaceState(rest, ""); } catch (_) {} };
    const area = (real, stale) => ({
      get: (k) => { if (k in held) return held[k]; try { return real().getItem(k); } catch (_) { return null; } },
      set: (k, v, soon) => { try { real().setItem(k, v); if (k in held) { delete held[k]; gone[k] = tick(); write(); } return true; } catch (_) {}
        if (stale) try { real().removeItem(k); } catch (_) {}   // an older draft must not come back in its place
        held[k] = String(v); if (!soon) write(); else if (!timer) timer = setTimeout(write, 300); return false; },
      drop: (k) => { const was = k in held; delete held[k]; gone[k] = tick(); try { real().removeItem(k); } catch (_) { blocked = true; } if (was) write(); if (was || blocked) try { window.name = GONE + JSON.stringify(gone); } catch (_) {} } });
    const recall = () => { try { const h = history.state && history.state.held; if (h) for (const [k, v] of Object.entries(h.v)) if (!(k in held) && !(h.at <= (gone[k] || 0))) held[k] = v; } catch (_) {} };
    recall(); return { app, tab: area(() => app ? week : sessionStorage, true), device: area(() => localStorage), recall, flush: () => { if (timer) write(); }, onPage: (k) => k in held };
  })();
  let statusShown = null;   // the private code of the status page on screen, so a changed address is drawn once
  const withCountry = (place, country) => { const p = String(place || "").trim(), c = String(country || "").trim(); return !p || !c || p.toLowerCase().endsWith(c.toLowerCase()) ? p : `${p}, ${c}`; };
  const REQ_KEY = "ph_requests", TOKEN_RE = /^[0-9a-f]{32}$/;
  const myRequests = () => { try { const a = JSON.parse(STORE.device.get(REQ_KEY) || "[]"); const list = (Array.isArray(a) ? a : []).filter((x) => x && TOKEN_RE.test(x.t));
    const old = STORE.device.get("ph_last_request"); if (old && TOKEN_RE.test(old) && !list.some((x) => x.t === old)) list.push({ t: old, at: null, place: "" }); return list; } catch (_) { return []; } };
  const deviceKeeps = () => { try { localStorage.setItem("ph_keeps", "1"); localStorage.removeItem("ph_keeps"); return true; } catch (_) { return false; } };
  const linkKept = (t) => !STORE.onPage(REQ_KEY) && myRequests().some((x) => x.t === t);
  const reqKey = (contact, place, country, jobs, via) => { const c = contactOf(contact); const raw = [c ? (c.kind === "email" ? c.value : c.value.replace(/\D/g, "")) : "", String(place || "").trim().toLowerCase(), String(country || "").trim().toLowerCase(), [].concat(jobs || []).map((x) => String(x).trim().toLowerCase()).sort().join("+"), ...(via ? [via] : [])].join("|");
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < raw.length; i++) { const ch = raw.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); };
  const TRY_KEY = "ph_request_tries";
  const requestTries = () => { try { const a = JSON.parse(STORE.device.get(TRY_KEY) || "[]"); return (Array.isArray(a) ? a : []).filter((x) => x && TOKEN_RE.test(x.t)); } catch (_) { return []; } };
  const setTries = (list) => { if (list.length) STORE.device.set(TRY_KEY, JSON.stringify(list.slice(0, 10))); else STORE.device.drop(TRY_KEY); };
  const dropTry = (t) => setTries(requestTries().filter((x) => x.t !== t));
  const dropAccountTries = () => setTries(requestTries().filter((x) => !x.uid));
  const keepTry = (t, place, k) => setTries([{ t, place: String(place || "").slice(0, 120), k, at: Date.now(), ...(S.user ? { uid: S.user.id } : {}) }, ...requestTries().filter((x) => x.t !== t)]);
  const SENT_KEPT = "ph_request_sent";
  const sentKept = () => { try { const a = JSON.parse(STORE.tab.get(SENT_KEPT) || "[]"); return Array.isArray(a) ? a : []; } catch (_) { return []; } };
  const keepSent = (t, w) => { STORE.tab.set(SENT_KEPT, JSON.stringify([{ t, d: STORE.tab.get("ph_request_draft"), w: w || null }, ...sentKept()].slice(0, 5))); };
  const dropSent = (t) => { const x = sentKept().find((y) => y.t === t); if (!x) return; const now = STORE.tab.get("ph_request_draft"); if (now !== null && now !== x.d) return;
    STORE.tab.drop("ph_request_draft"); if (x.w) forgetVia(x.w); STORE.tab.drop(SENT_KEPT); };
  const knows = (fn, t) => Promise.resolve(sb.rpc(fn, { p_token: t })).then(({ data, error }) => (error ? null : fn === "lead_repeat_check" ? !!(data && data.repeat) : !!data), () => null);
  const within4 = (p) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), 4000))]);
  const arrived = (t) => offlineMsg() ? Promise.resolve(null) : Promise.race([Promise.resolve(sb.rpc("lead_status", { p_token: t })).then(({ data, error }) => (error ? null : !!data), () => null), new Promise((r) => setTimeout(() => r(null), 4000))]);
  const landed = (t) => offlineMsg() ? Promise.resolve(null) : within4(new Promise((done) => { const both = ["lead_status", "lead_repeat_check"].map((fn) => knows(fn, t)); both.forEach((q) => q.then((is) => { if (is) done(true); })); Promise.all(both).then((all) => done(all.includes(null) ? null : false)); }));
  const sentSince = (t, k, at) => !!k && [...requestTries(), ...myRequests()].some((x) => x.t !== t && x.k === k && x.at > at);
  async function keepArrived(t, place, k, at) {
    if (sentSince(t, k, at)) { const own = await within4(knows("lead_status", t)); if (own === false) dropTry(t); if (!own) return; }
    rememberRequest(t, place, k, at);
  }
  const openTries = () => requestTries().filter((x) => !x.uid || x.uid === S.user?.id);
  const shownTries = () => { const saved = myRequests(), seen = new Set(); return openTries().filter((x) => !x.k || (!saved.some((y) => y.k === x.k && y.at >= x.at) && !seen.has(x.k) && seen.add(x.k))); };
  async function settleTries(tell) { let found = 0; for (const x of openTries()) { const is = await arrived(x.t); if (tell) tell(x.t, is);
    if (is) { rememberRequest(x.t, x.place, x.k, x.at); dropSent(x.t); found++; } else if (is === false && !(Date.now() - x.at < 6e5)) dropTry(x.t); } return found; }
  const rememberRequest = (t, place, k, at, sent) => { if (!TOKEN_RE.test(String(t || ""))) return; const was = requestTries().find((x) => x.t === t); dropTry(t); const list = myRequests(); const i = list.findIndex((x) => x.t === t), old = i >= 0 ? list[i] : was || {};
    const row = { t, at: old.at || at || Date.now(), place: String(place || old.place || "").slice(0, 120) }; const kk = k || old.k; if (kk) row.k = kk; const ss = sent || old.sent; if (ss) row.sent = ss;
    if (i >= 0) list.splice(i, 1); list.unshift(row); STORE.device.set(REQ_KEY, JSON.stringify(list.slice(0, 20))); renderHeader(); };
  const forgetRequest = (t) => { dropTry(t); STORE.device.set(REQ_KEY, JSON.stringify(myRequests().filter((x) => x.t !== t))); if (STORE.device.get("ph_last_request") === t) STORE.device.drop("ph_last_request"); renderHeader(); };
  async function sendRequest(row, token, place, k, press = mark()) {
    keepTry(token, place, k);
    const known = async () => { if (stillThere(press)) { const is = await landed(token); if (stillThere(press)) return is; } return arrived(token); };   // a form that was left is treated as the live site treats it (139 a)
    const { error } = await onceMore(() => sb.from("waitlist").insert(row), known, press);   // after a stall the same row goes once more, with the same private link: the database makes one request of the two (0064, 0074)
    if (error) { if (!UNSURE.includes(errKind(error.message))) dropTry(token); return error; }   // refused in words: it was not saved
    await keepArrived(token, place, k, press.at); return null;
  }
  const fullStatusLink = (t) => `${/^https?:$/.test(location.protocol) ? location.origin : "https://pairhost.co"}${statusHref(t)}`;
  const copyTextBtn = (txt, label, failed) => { const b = el("button", { class: "btn", type: "button" }, label);
    b.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(txt); ok = true; } catch (_) { try { const ta = el("textarea", { style: "position:fixed;opacity:0", "aria-hidden": "true" }); ta.value = txt; document.body.append(ta); ta.select(); ok = document.execCommand("copy"); ta.remove(); } catch (_e) {} }
      if (!ok && failed) failed(); b.textContent = ok ? "Link copied" : "Press and hold the link to copy it"; setTimeout(() => { b.textContent = label; }, 2500); }; return b; };
  const copyLinkBtn = (t, label = "Copy link") => copyTextBtn(fullStatusLink(t), label);
  const mailOn = () => cfg.emailAlerts === true;
  const comeBackText = () => mailOn() ? "If you gave an email address, Pairhost emails you when a co-host is ready to choose from. If you gave a mobile number, come back to this page to see." : nt("Pairhost does not email or text you, so come back to this page to see what is new.", NOTICE_BELOW);
  let sentWith = null;   // { t, email }: the address typed on this page a moment ago, kept in memory only so "Write an email with my link" can fill it in; gone after a reload
  const nativeApp = () => (isIOSShell() ? window.SH_NATIVE : null);
  const canOpenLinks = () => !nativeApp() || nativeApp().links === true;
  const canShare = () => typeof navigator.share === "function" && canOpenLinks();
  const canText = () => canOpenLinks() && /iPhone|iPad|iPod|Android|Macintosh/.test(navigator.userAgent || "");   // systems that open sms: links in a messages app; elsewhere the button would do nothing
  const canCalendarFile = () => !STORE.app && (!nativeApp() || nativeApp().ics === true);   // a browser inside another app often drops a file without a word
  const mailTo = (e) => "mailto:" + encodeURIComponent(String(e || "")).replace(/%40/g, "@");
  const smsHref = (t) => `sms:?&body=${encodeURIComponent((globalThis.PH_SAID || String)("My Pairhost request. Keep this link private: {link}").replace("{link}", () => fullStatusLink(t)))}`;   // "?&body=" is read by both iPhone and Android
  const mailHref = (t) => `${mailTo(sentWith && sentWith.t === t ? sentWith.email : "")}?subject=${encodeURIComponent((globalThis.PH_SAID || String)("My Pairhost request"))}&body=${encodeURIComponent((globalThis.PH_SAID || String)("This is the link to my co-host request on Pairhost. Keep it private: anyone who has it can open the page and choose a co-host as me.") + "\r\n\r\n" + fullStatusLink(t))}`;
  const foldIcs = (line) => { const enc = new TextEncoder(); let out = "", n = 0; for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 74) { out += "\r\n "; n = 1; } out += ch; n += b; } return out; };
  const reminderIcs = (token) => { const z = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""), at = nowMs() + 864e5, link = fullStatusLink(token), esc = (t) => t.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
    const uid = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)) + "@pairhost.co";
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pairhost//Request reminder//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT", `UID:${uid}`, `DTSTAMP:${z(nowMs())}`, `DTSTART:${z(at)}`, `DTEND:${z(at + 9e5)}`, `SUMMARY:${esc("Look at your Pairhost request")}`,
      `DESCRIPTION:${esc("See where your co-host request stands: " + link + "\nKeep this link private. Anyone who has it can choose a co-host as you.")}`, `URL:${link}`, "TRANSP:TRANSPARENT",
      "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0S", `DESCRIPTION:${esc("Look at your Pairhost request")}`, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].map(foldIcs).join("\r\n") + "\r\n"; };
  const REMINDER_FILE = "pairhost-reminder.ics";
  let icsFor = null;   // the request whose reminder file was made on this page: the line on how to add it then stays on screen
  const calendarBtn = (token) => { if (!canCalendarFile()) return null; const label = "Add a reminder to my calendar", b = el("button", { class: "btn", type: "button" }, label);
    b.onclick = () => { try { const url = URL.createObjectURL(new Blob([reminderIcs(token)], { type: "text/calendar;charset=utf-8" })); const a = el("a", { href: url, download: REMINDER_FILE }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); icsFor = token; const n = document.querySelector(".ics-note"); if (n) n.replaceChildren(icsNoteText(token)); }
      catch (_) { b.textContent = "Your browser could not make the file"; setTimeout(() => { b.textContent = label; }, 5000); } };
    return b; };
  const icsNoteText = (t) => "The reminder holds your private link, so add it to a calendar only you can see." + (icsFor === t && !nativeApp() ? ` To add it, open the file ${REMINDER_FILE}. Then check that your calendar shows an alert for it.` : "");
  const keepLinkRow = (t, remind, failed, note) => { const link = fullStatusLink(t), share = canShare() && !STORE.app;
    const main = copyTextBtn(link, STORE.app ? "Copy link" : "Save my link", failed); main.classList.add("primary");
    const said = globalThis.PH_SAID || String, shareIt = () => navigator.share({ title: said("My Pairhost request"), text: said("My private Pairhost request link. Anyone who has it can choose a co-host as me."), url: link });
    if (share) { const copy = main.onclick; main.onclick = async () => { try { await shareIt(); } catch (e) { if (!e || e.name !== "AbortError") await copy(); } }; }   // closed without sharing: nothing more
    const more = [canText() ? el("a", { class: "btn", href: smsHref(t), onclick: (e) => { e.currentTarget.href = smsHref(t); } }, "Write a text with my link") : null,
      canOpenLinks() ? el("a", { class: "btn", href: mailHref(t), onclick: (e) => { e.currentTarget.href = mailHref(t); } }, "Write an email with my link") : null,
      remind ? calendarBtn(t) : null, share ? copyTextBtn(link, "Copy link", failed) : null,
      STORE.app && canShare() ? el("button", { class: "btn", type: "button", onclick: () => shareIt().catch(() => {}) }, "Share link") : null].filter(Boolean);
    return el("div", { class: "keep-link" }, main, more.length ? el("details", { class: "req-more keep-more" }, el("summary", {}, "More ways to save it"), el("div", { class: "row-btns" }, more), note) : null); };
  const keepRequestBlock = (t, justSent, remind = true) => {
    const how = STORE.app ? el("p", {}, el("b", {}, `The browser inside ${STORE.app} may not keep your request. `), "Copy its private link, or send it to yourself, before you close this window. The link opens your request in Safari, Chrome or on any other device. Pairhost sends nothing when you press a button here.")
      : el("p", {}, "Save the link to open this page again from any device. Pairhost sends nothing when you press a button here.");
    const url = el("p", { class: "fine keep-url", hidden: !justSent && keepRequestBlock.written !== t, style: "text-align:left;overflow-wrap:anywhere" }, "Your private link: ", el("span", { class: "code inline", style: "user-select:all" }, fullStatusLink(t)));
    const ics = remind && canCalendarFile() ? el("p", { class: "fine ics-note", role: "status", style: "text-align:left" }, icsNoteText(t)) : null;
    return el("section", { class: "note keep-note" + (justSent ? " saved-note" : ""), "aria-labelledby": "keep-h" },
    el("h2", { id: "keep-h" }, "Keep this request"),
    how, url,
    keepLinkRow(t, remind, () => { keepRequestBlock.written = t; url.hidden = false; }, ics),   // written: both refused, so the link stays out when the page redraws itself
    el("p", { class: "fine", style: "text-align:left" }, el("b", {}, "Keep the link private. "), "Anyone who has it can open this page and choose a co-host as you, and after an introduction it shows that co-host's contact details. " + (STORE.app ? "" : linkKept(t) ? "This device also lists it under Your requests in the menu." : "This browser does not keep the link for you, so save it before you close this page.")));
  };
  const hour24 = (() => { try { return new Intl.DateTimeFormat(/^(fr|pt)/.test(globalThis.PH_LOCALE || "") ? globalThis.PH_LOCALE : undefined, { hour: "numeric" }).resolvedOptions().hour12 === false; } catch (_) { return false; } })();
  const whenText = (iso) => { const d = new Date(iso), n = new Date(nowMs()); if (isNaN(d)) return ""; const day = (x) => Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 864e5, diff = day(d) - day(n);
    const time = d.toLocaleTimeString((globalThis.PH_LOCALE || "en-US"), { hour: hour24 ? "2-digit" : "numeric", minute: "2-digit", hourCycle: hour24 ? "h23" : "h12" });
    return `${time} ${diff === 0 ? "today" : diff === 1 ? "tomorrow" : diff === -1 ? "yesterday" : "on " + d.toLocaleDateString((globalThis.PH_LOCALE || "en-US"), { month: "long", day: "numeric", ...(d.getFullYear() !== n.getFullYear() ? { year: "numeric" } : {}) })}`; };
  const canClose = (s) => !["closed", "credited", "accepted"].includes(s.state) && !s.choose_until && s.reopened !== true && !(s.accepted_cohosts || []).length && !(+s.removed_cohosts);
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
      const asked = +s.offered || 0;
      if (asked > 0 && asked < 6 && s.created_at && nowMs() - new Date(s.created_at) > 864e5) out.push(`So far ${asked === 1 ? "1 co-host has" : asked + " co-hosts have"} been offered this request. ${s.only_linked ? `If your co-host does not answer within 24 hours, Pairhost may ask them again. If you would rather not wait, you can offer it to other co-hosts${canClose(s) ? " or close this request" : ""} below.`
        : `A co-host who does not answer within 24 hours is offered it again if they still fit.${canClose(s) ? " If you would rather not wait, you can close this request below." : ""}`}`);
    } else out.push(`Saved at ${whenText(s.created_at)}.`);
    if (!full && (taken > 0 || introduced) && n > 0) out.push(!until ? `${pl(n, "more co-host", "more co-hosts")} can still put themselves forward.` : n === 1 ? `1 more co-host can put themselves forward until ${until}.` : `${n} more co-hosts can put themselves forward. The last of them has until ${until}.`);
    if (!full && more && !soon) out.push(comeBackText());
    return out.length ? out : null;
  }
  const chooseHead = (intro, ready, open, more, untilDay, untilWhen, passed) => !intro ? (ready !== 1 ? ["Compare them", null] : more ? [passed ? "Their card" : "Your first co-host", "More co-hosts may still put themselves forward, up to three in all."] : ["Their card", null]) : [ready ? "Choose another co-host" : "Other co-hosts",
    !untilDay ? null : !open ? `The time to choose another co-host ended on ${untilDay}.` : ready ? `Not the right fit? You can still choose another until ${untilWhen}.` : more ? `If another co-host comes forward, you can choose them until ${untilWhen}.` : null];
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
        canShare() ? el("button", { class: "btn", type: "button", onclick: async () => { try { await navigator.share({ title: "Join Pairhost as a co-host", text, url: link }); } catch (_) { /* closed without sharing */ } } }, "Share the link")
          : canOpenLinks() && el("a", { class: "btn", href: `mailto:?subject=${encodeURIComponent("Join Pairhost as a co-host")}&body=${encodeURIComponent(text + "\r\n\r\n" + link)}` }, "Email the link")));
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
      if (!country || (isUS(country) && !region) || !nameOk(place) || askTown(place) || !jobs.length || !o.help_mode || (o.help_mode === "remote" && jobs.includes("Cleaning and turnovers"))) return null;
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
  const TOWN_NUM = /^((town of )?1770|(villa |colonia )?[0-9]{1,2} de [^0-9]+|[0-9]{1,2}(st|nd|rd|th)? (of )?(may|october|ramadan)( city)?|(مدينة )?[0-9٠-٩]{1,2} (أكتوبر|اكتوبر|رمضان|مايو)|[0-9]{2,3} mile( house| ranch)?|1000 (islands|oaks|palms)|29 palms|5th settlement|lekki phase [12]|(north|south) 24 parganas|(paris|lyon|marseille|praha|prague|brno|plze.|ostrava|olomouc|ko.ice|dublin|wien|vienna|graz|linz|budapest|z.rich|bucharest|bucure.ti|colombo|lima) [0-9]{1,2}[a-zè]{0,3}( arrondissement)?)$/i;
  const TOWN_ASK = "Write only the town or city, without a street, house number or postcode.";
  const townAsk = (q) => `Check ${joinAnd(q.split(", ").map((x) => `"${x}"`))}. Write towns or cities only, without a street, house number or postcode.`;
  const TOWN_DIGIT = /[0-9٠-٩۰-۹०-९০-৯๐-๙０-９]/;
  const asksTown = (x) => TOWN_DIGIT.test(x) && !TOWN_NUM.test(x);
  const townParts = (typed) => String(typed || "").split(",").map((x) => x.trim()).filter(Boolean);
  const askTown = (typed) => townParts(typed).filter(asksTown).join(", ");
  const townCut = (typed) => townParts(typed).map((x) => asksTown(x) ? x.split(/\s+/).filter((w) => !TOWN_DIGIT.test(w)).join(" ").replace(/^[ /#-]+|[ /#-]+$/g, "") : x).filter(Boolean).join(", ");
  const placeSent = (town, region) => {
    const plain = (t) => region ? t.replace(/[ ,]+([a-z.]{2,4})$/i, (m, a) => US_ABBR[a.replace(/\./g, "").toUpperCase()] === region ? "" : m) : t;
    const street = townParts(town).slice(0, -1).some((x) => asksTown(x) && /(^|\D)\d{1,4}(\D|$)/.test(x)) && (region === "New York" || !US_STATES.includes(region));   // "Gran Vía 28, Madrid" in the region Madrid: the last part is the town, so the region follows it. Of the states only New York is a town too
    town = plain(townCut(plain(town))); const area = townCut(region);
    return area && (street || town.split(",").pop().trim().toLowerCase() !== area.toLowerCase()) ? [town, area].filter(Boolean).join(", ") : town; };
  const COUNTRY_EG = { "United States": ["Town or city", "+1 212 555 0100"], "Canada": ["Mont-Tremblant, Quebec", "+1 819 555 0100"], "Mexico": ["Tulum, Quintana Roo", "+52 984 123 4567"],
    "Costa Rica": ["Tamarindo, Guanacaste", "+506 8312 3456"], "Dominican Republic": ["Cabarete, Puerto Plata", "+1 809 555 0100"], "Puerto Rico": ["Rincon, Puerto Rico", "+1 787 555 0100"],
    "Bahamas": ["Governor's Harbour, Eleuthera", "+1 242 555 0100"], "Colombia": ["Cartagena, Bolivar", "+57 300 123 4567"], "United Kingdom": ["Bath, Somerset", "+44 7700 900123"],
    "Ireland": ["Galway, County Galway", "+353 87 123 4567"], "Portugal": ["Lisbon, Lisboa", "+351 912 345 678"], "Spain": ["Malaga, Andalusia", "+34 612 345 678"],
    "France": ["Nice, Provence", "+33 6 12 34 56 78"], "Italy": ["Lucca, Tuscany", "+39 312 345 6789"], "Greece": ["Chania, Crete", "+30 691 234 5678"], "Croatia": ["Split, Dalmatia", "+385 91 234 5678"] };
  const langList = (v) => String(v || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 8), LANG_NEED = "Type at least one language you speak.";
  const LANG_EG = "For example Spanish, English", LANG_HINT = "Type at least one for remote work. Separate with commas. Owners see the common ones.";
  const SITES = [["airbnb", "Airbnb"], ["vrbo", "Vrbo"], ["booking", "Booking.com"], ["own", "Own website"], ["other", "Other"]];
  const sitesField = (sel) => field("Which booking sites do you work with? (optional)", checks("sites", SITES, [].concat(sel || [])), "Owners see which of theirs you work with.");
  const hourSelect = (name, cur) => { const s = el("select", { name }, el("option", { value: "" }, "Choose"), Array.from({ length: 24 }, (_, h) => el("option", { value: String(h) }, `${h}:00`))); s.value = cur == null ? "" : String(cur); return s; };
  const hoursFields = (from, to) => el("div", { class: "two" }, field("Your usual working day starts (optional)", hourSelect("work_from", from), "In your time zone. Owners see only how many of these hours are daytime at their home."), field("And ends (optional)", hourSelect("work_to", to)));
  const hoursSet = (v) => v != null && v !== "";
  const hoursErr = (o) => (hoursSet(o.work_from) !== hoursSet(o.work_to) || (hoursSet(o.work_from) && o.work_from === o.work_to) ? "Choose a start and a different end for your working day, or leave both empty."
    : hoursSet(o.work_from) && o.timezone === "" ? "Choose your time zone too, or leave your working hours empty." : "");
  const hoursAt = (o) => (hoursSet(o.work_from) && hoursSet(o.work_to) && o.work_from !== o.work_to ? "timezone" : "work_to");   // the field that message belongs under
  const fitPatch = (o, remote, had) => { const sites = [].concat(o.sites || []), hours = remote && hoursSet(o.work_from) && hoursSet(o.work_to);
    return { ...(sites.length || (had && had.sites && had.sites.length) ? { sites } : {}), ...(hours ? { work_from: +o.work_from, work_to: +o.work_to } : remote && had && had.work_from != null ? { work_from: null, work_to: null } : {}) }; };
  const fitAsk = (token) => Promise.race([Promise.resolve(sb.rpc("lead_card_fit", { p_token: token })).then((r) => (r && !r.error && r.data) || {}, () => ({})), new Promise((r) => setTimeout(() => r({}), 4000))]);
  const langName = (code) => { try { const loc = globalThis.PH_LOCALE || "en-US", n = new Intl.DisplayNames([loc], { type: "language" }).of(code); return n.charAt(0).toLocaleUpperCase(loc) + n.slice(1); } catch (_) { return ""; } };
  const sitesText = (f) => !f.sites ? "" : f.sites.length ? SITES.filter(([k]) => f.sites.includes(k)).map(([, v]) => v).join(", ") : "None of the ones you ticked";
  const hoursText = (f) => { if (f.of == null) return ""; const n = (v) => (+v).toLocaleString(globalThis.PH_LOCALE || "en-US"); return `${f.low === f.high ? n(f.low) : `${n(f.low)} to ${n(f.high)}`} of their ${f.of} working hours`; };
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
    const asState = (t) => { const x = t.replace(/\./g, "").replace(/\s+/g, " ").trim(); return US_ABBR[x.toUpperCase()] || US_STATES.find((n) => n.toLowerCase() === x.toLowerCase()) || ""; };
    const was = el("span", { class: "hint", role: "status", hidden: true }); stF.append(was);
    const carry = () => { const t = rg.value.trim(), k = asState(t); if (!isUS(cSel.value) || st.value || !t) return; if (k) st.value = k; else { was.textContent = `You typed "${t}". Choose the state from the list.`; was.hidden = false; } };
    st.addEventListener("change", () => { was.hidden = true; });
    rg.addEventListener("input", () => { st.value = ""; });   // what is typed now takes the place of a state chosen before
    const sync = () => { const us = isUS(cSel.value); stF.hidden = !us; rgF.hidden = us; stF.style.display = us ? "" : "none"; rgF.style.display = us ? "none" : ""; st.disabled = !us; rg.disabled = us; };
    [cSel, st, rg].forEach((x) => x.setAttribute("aria-required", "true")); set(o.region || ""); cSel.addEventListener("change", () => { was.hidden = true; carry(); sync(); }); sync();
    const cF = field("Country", cSel), ask = el("span", { class: "hint", role: "status", hidden: !o.again || !!cSel.value }, o.again ? "Please choose your country again." : ""); cF.append(ask);
    cSel.addEventListener("change", () => { if (cSel.value) ask.hidden = true; });
    return { country: cF, again: () => !ask.hidden, state: stF, region: rgF, cSel, sync, regionValue: () => (isUS(cSel.value) ? st.value : rg.value.trim()) };
  }
  const US_ABBR = { AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming" };
  const phoneOk = (v) => !!anyPhone(v);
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
  const HOME_COPY = {"title": "Get up to three co-hosts to choose from · Pairhost", "desc": "Describe your short-term rental once. Co-hosts who fit can put themselves forward, up to three. Compare them without names. Free for owners.", "eyebrow": "For short-term rental owners", "h1": "Get up to three co-hosts to choose from.", "sub": "No co-host gets your name or contact details unless you choose them.", "any": "Any country, on site or remote.", "free": "Free for owners. One short form, no account.", "young": "Pairhost is new. In many places no co-host has joined yet. Your request stays open and is offered to co-hosts as they join.", "door": "Do you run homes for owners?", "fact": "Airbnb says co-hosts typically charge 15 to 25% for ongoing support.", "qa": [{"id": "how", "q": "How does it work here?", "steps": ["Describe your home once", "Co-hosts who fit can put themselves forward, up to three", "Compare them without names", "Choose whom to be introduced to"], "p": ["A co-host can take over guest messages, cleaning, pricing, the listing and photos, or all of it."], "help": true}, {"id": "cost", "q": "What does it cost me?", "say": "Nothing.", "p": ["Owners never pay Pairhost, and Pairhost takes no share of what you agree with your co-host."]}, {"id": "who", "q": "Who runs Pairhost, and what is reviewed?", "say": "Every profile is reviewed before it goes live.", "p": ["Pairhost is run by Discovered In Travels in Pennsylvania, USA.", "Experience, homes and fees are what each co-host typed. Pairhost does not guarantee anyone's work."]}], "end": {"q": "Start with one short form"}, "read": {"id": "read", "q": "Guides for owners", "links": [["/guides/what-does-a-cohost-do", "What does a co-host or property manager do?"], ["/guides/switch-co-host-keep-reviews", "How to switch Airbnb co-hosts and protect your reviews"], ["/guides/who-should-own-the-airbnb-listing", "Can you transfer an Airbnb listing to a co-host?"], ["/guides/damage-who-pays", "Does Airbnb cover damage caused by a co-host?"], ["/blog/is-an-airbnb-co-host-worth-it-for-owners", "Is an Airbnb co-host worth it for the owner?"], ["/blog/leave-a-property-manager-for-a-co-host", "How to leave a property manager and move to a co-host"], ["/guides", "All guides"]]}};
  const JOIN_COPY = {"desc": "Join Pairhost free, from any country, on site or remote. No Airbnb rating or stay count needed. Requests that fit you are offered once your profile is approved.", "eyebrow": "For co-hosts", "sub": "Owners describe their home once. Requests that fit where and how you work are offered to you. Put yourself forward for free. The owner sees up to three co-hosts and chooses whom to be introduced to.", "rules": ["No Airbnb rating or stay count needed to join", "Work on site or fully remote", "Homes on Airbnb, Vrbo, Booking.com or the owner's own site", "Any country"], "fine": "Free to join. Every profile is reviewed before it goes live.", "qa": [{"id": "jl-why", "q": "Why join here when Airbnb has its own network?", "say": "For the co-hosts and the countries that network leaves out.", "vs": [["Where", "any country.", "13 countries and territories."], ["To join", "a profile that passes review. No rating or stay count.", "an active Airbnb listing you host or co-host. In the past 12 months, either 10 stays or more, or at least 3 stays adding up to 100 nights or more. A guest rating of 4.8 or more, a cancellation rate under 3% and a verified identity. Other conditions apply."]], "p": ["On Pairhost you can work on site or fully remote, for homes on Airbnb, Vrbo, Booking.com or the owner's own site.", "Pairhost is new, so requests will be rare at first, and there may be none for a while. It makes no promise about how many you will be offered."]}, {"id": "jl-see", "q": "What do I see before I put myself forward?", "say": "The country, the size of the home and the help wanted. Not the owner.", "ticks": ["A request is offered to you when it fits where and how you work, or when an owner sends it through your own link.", "You see the country (and the state, for a home in the United States), the region when it is one you work in, the bedrooms, whether the home is listed, the help wanted, on site or remote, and when the owner wants to start.", "You do not see the owner's name, contact details, listing link, note or town until the owner chooses you.", "The owner sees you with a letter instead of your name, like Co-host A (or by first name and last initial, if they came through your own request link). The card shows whether you work on site or remote. For on site work it shows your country, and a state or region only if it is a US state or the one they gave. It also shows the help you offer, your years, the homes you run, your usual fee (rounded), any Pairhost reviews and up to three lines you pick from a list. It also shows what a percentage fee is counted on and which costs are extra. If you give them, it also shows which of the owner's booking sites you work with, the languages you speak and how much of the daytime at the home you usually work.", "You have 24 hours to put yourself forward or pass, and you may ask the owner one question from a fixed list."]}, {"id": "jl-cost", "q": "What does it cost?", "say": "Free to join. Free to put yourself forward.", "p": ["Joining is free. A co-host pays only for a request they are chosen for, never to join or to be offered one.", "During prelaunch every request is free. The price will be published before any charge.", "There are 10 founding places per market (a state or region of a country, and one pool for remote co-hosts), 100 in all. A founding co-host joins with a founding code and, for 12 months, pays nothing when an owner chooses them. The 12 months count from the day Pairhost starts charging or, if later, the day their profile is first approved. Pairhost offers a request to up to three co-hosts at a time. Among co-hosts who fit, it picks founding co-hosts first, for 12 months after their profile is first approved. A request sent through a co-host's own link goes to that co-host first. You do not need a code to join."]}, {"id": "jl-check", "q": "What is reviewed before a profile goes live?", "say": "That you read as a real co-host where you say you work.", "ticks": ["The review looks at your name, your business and the place you say you work, and at your public listing if your profile links to one.", "Being new is fine. No rating, review count or number of homes is needed.", "A profile does not go live if it promises income or occupancy, or if the business already has a profile.", "Your services, experience, homes and fee are shown to owners as what you entered, and owners are told so."], "p": ["Your dashboard shows the result. Pairhost sends no email or text about it, so sign in to look."]}], "form": "Join in one form", "read": {"id": "jl-read", "q": "Guides for co-hosts", "links": [["/blog/how-to-become-an-airbnb-co-host", "How to become an Airbnb co-host without owning property"], ["/blog/not-accepted-airbnb-co-host-network", "Not accepted to Airbnb's Co-Host Network? What to do"], ["/blog/how-much-do-airbnb-co-hosts-make", "How much do Airbnb co-hosts make?"], ["/guides/first-co-host-client-without-ratings", "Your first Airbnb co-hosting client, with no ratings"], ["/guides/do-you-need-a-license-to-co-host", "Do you need a license to co-host an Airbnb?"], ["/guides", "All guides"]]}};
  const REMOTE_COPY = {"path": "/remote-co-hosts", "title": "Become a remote co-host for short-term rentals · Pairhost", "desc": "Help owners in any country with guest messages, pricing, listings and reviews, from wherever you are. Free to join, no Airbnb rating needed.", "h1": "Co-host from anywhere", "sub": "Owners in any country can ask for remote help on Pairhost. Say what you do online, and requests that fit are offered to you. Put yourself forward for free. The owner chooses.", "rules": ["You do not need to live near the home", "No Airbnb rating or stay count needed to join", "Homes on Airbnb, Vrbo, Booking.com or the owner's own site", "Any country"], "qa": [{"id": "rc-ask", "q": "What owners can ask you for", "rows": [["Guest messaging", "Answer inquiries and look after guests before, during and after each stay."], ["Pricing and calendar", "Set nightly prices and minimum stays, and keep the calendar up to date."], ["Listing and photo direction", "Write or rework the listing, and tell whoever takes the photos what to shoot."], ["Reviews and reporting", "Reply to guest reviews and send the owner a regular summary."], ["Coordinating local cleaners and handymen", "Book cleaning and repair visits from a distance, and check that the work was done."]]}, {"id": "rc-local", "q": "What someone local still does", "ticks": ["Keys and lockouts", "Cleaning", "Repairs", "Meeting inspectors"], "p": ["Agree with the owner who that person is before you start."]}, {"id": "rc-cost", "q": "What does it cost?", "say": "Free to join. Free to put yourself forward.", "p": ["Joining is free. A co-host pays only for a request they are chosen for, never to join or to be offered one.", "During prelaunch every request is free. The price will be published before any charge."]}, {"id": "rc-before", "q": "Before you sign up", "ticks": ["Pairhost is new. There may be no request for you yet, and we cannot say how many will come.", "Your profile is reviewed before it goes live.", "In some places you need a license to manage homes for others, even online."], "links": [["/guides/do-you-need-a-license-to-co-host", "Do you need a license to co-host an Airbnb?"], ["/blog/airbnb-co-host-jobs-by-country", "Co-host jobs: UK, Canada, Australia and South Africa"], ["/blog/remote-airbnb-co-host-jobs", "What a real remote co-host offer looks like"]]}], "from": "Only work remotely?", "fromLink": "See the page for remote co-hosts"};
  const SRC = { fee: "https://www.airbnb.com/host/co-hosts", req: "https://www.airbnb.com/help/article/3727", where: "https://www.airbnb.com/help/article/3378" };
  const extLink = (href, text) => el("a", { href, target: "_blank", rel: "noopener" }, text);
  const dlist = (cls, rows) => el("dl", { class: cls }, rows.map(([k, ...v]) => el("div", {}, el("dt", {}, k), v.map((x) => el("dd", {}, x)))));
  const qaParts = (s, ...extra) => [
      s.say ? el("p", { class: "say" }, s.say) : null,
      s.rows ? dlist("svc", s.rows) : null,
      s.steps ? el("ol", { class: "steps" }, s.steps.map((t) => el("li", {}, el("h3", {}, t)))) : null,
      s.vs ? dlist("vs", s.vs.map(([k, a, b]) => [k, [el("b", {}, "Pairhost: "), a], [el("b", {}, "Airbnb's Co-Host Network: "), b]])) : null,
      s.ticks ? el("ul", { class: "ticks" }, s.ticks.map((t) => el("li", {}, t))) : null,
      (s.p || []).map((t) => el("p", {}, t)),
      s.help ? el("p", { class: "fine" }, "More answers in ", el("a", { href: "/help" }, "Help"), ".") : null,
      ...extra];
  function qaSec(s, ...extra) {
    const id = s.id + "-h";
    return el("section", { class: "qa", "data-qa": s.id, "aria-labelledby": id }, el("div", { class: "qa-grid" }, el("h2", { class: "q", id }, s.q), el("div", { class: "a" }, qaParts(s, ...extra))));
  }
  const readSec = (r) => qaSec(r, el("ul", { class: "jl-links" }, r.links.map(([href, text]) => el("li", {}, el("a", { href }, text)))));
  function choosingSample() {
    const K = ["Fee", "Counted on", "Costs extra", "Works", "Experience"];
    const C = [["A", "15 to 20 percent of revenue", "The guest total", "Cleaning, Linen and laundry", "On site where your home is", "6 years"],
      ["B", "10 percent of revenue", "What is left after the booking site's fee", "Nothing costs extra", "Remote", "2 years"],
      ["C", "Quotes after seeing the home", "With the quote", "With the quote", "On site where your home is", "Less than a year"]];
    return el("figure", { class: "cmp", "aria-label": "Example of a request page with three co-hosts to choose from" },
      el("div", { class: "cmp-top" }, el("span", { class: "cmp-k" }, "Your request page"), el("span", { class: "tag-example" }, "Example")),
      el("p", { class: "cmp-h" }, "3 co-hosts are ready for you to choose from"),
      el("p", { class: "cmp-req" }, "3 bedroom home. Guest messaging and pricing, on site or remote."),
      el("p", { class: "same-line" }, el("b", {}, "All three:"), " ", el("span", { class: "same" }, el("span", { class: "same-k" }, "Covers what you asked for"), " ", el("span", { class: "same-v" }, "Guest messaging, Pricing"))),
      el("ul", { class: "cmp-cols" }, C.map(([l, ...v]) => el("li", { class: "cmp-col" },
        el("span", { class: "ltr", "aria-hidden": "true" }, l),
        el("p", { class: "cmp-name" }, "Co-host " + l),
        el("dl", {}, K.map((k, i) => el("div", {}, el("dt", {}, k), el("dd", {}, v[i]))))))),
      el("figcaption", {}, "An example, not real co-hosts."));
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
    return el("div", { class: "home" }, n ? null : openByLink(),
      el("section", { class: "hm-hero", "aria-labelledby": "home-h1" }, el("div", { class: "wrap hm-hero-grid" },
        el("div", { class: "hm-copy" },
          el("p", { class: "eyebrow" }, H.eyebrow),
          el("h1", { id: "home-h1", "data-page-h1": S.user ? null : "" }, H.h1),
          el("p", { class: "sub" }, H.sub), el("p", { class: "hm-any" }, H.any),
          el("div", { class: "hm-cta" }, find(), n ? el("a", { class: "btn lg", href: "/requests" }, n > 1 ? `Your requests (${n})` : "Your request") : null),
          el("p", { class: "fine hm-free" }, H.free), el("p", { class: "hm-young" }, H.young),
          el("p", { class: "hm-door" }, H.door + " ", el("a", { href: "/cohosts" }, "Join as a co-host"))),
        el("div", { class: "hm-ex" }, choosingSample(), find()))),
      el("div", { class: "wrap" }, H.qa.filter((s) => s.id !== "cost" || !isIOSShell()).map((s) => qaSec(s, s.id === "cost" ? src : null)), readSec(H.read)),
      el("section", { class: "hm-end", "aria-labelledby": "end-h" }, el("div", { class: "wrap" },
        el("div", { class: "hm-end-card" }, el("h2", { class: "q", id: "end-h" }, H.end.q), el("div", { class: "hm-cta" }, find())))));
  }
  function costsGrid() {
    return el("div", { class: "costs" },
      el("div", { class: "cost" }, el("div", { class: "who-k" }, ico("owner"), "Owners"), el("div", { class: "big" }, "Free"), el("p", {}, "Owners never pay Pairhost, and Pairhost takes no share of what you agree with your co-host.")),
      el("div", { class: "cost" }, el("div", { class: "who-k" }, ico("cohost"), "Co-hosts"), el("div", { class: "big" }, "Pay per request chosen"), el("p", {}, "Joining is free. A co-host pays only for a request they are chosen for, never to join or to be offered one. A request an owner sends through a co-host's own request link stays free for that co-host.")),
      el("div", { class: "cost hl" }, el("div", { class: "who-k" }, ico("star"), "Prelaunch"), el("div", { class: "big" }, "Every request is free"), el("p", {}, "The price will be published before any charge.")));
  }
  const LINKS_ON = cfg.requestLinks === true;   // one switch: off, no page asks for a link and none is shown
  const VIA_RE = /^[a-hjkmnp-z1-9]{16}$/, VIA_SEEN = {};
  const viaCode = () => { if (!LINKS_ON) return null; try { const t = String(new URLSearchParams(location.search).get("with") || "").trim().toLowerCase().replace(/[.,;:!?)\]>]+$/, ""); return VIA_RE.test(t) ? t : null; } catch (_) { return null; } };
  const VIA_KEPT = "ph_request_with";
  const keptVia = () => { if (!LINKS_ON) return null; const t = STORE.tab.get(VIA_KEPT) || ""; return VIA_RE.test(t) ? t : null; };
  const keepVia = (code) => { STORE.tab.set(VIA_KEPT, code); };
  const forgetVia = (code) => { if (STORE.tab.get(VIA_KEPT) === code) STORE.tab.drop(VIA_KEPT); };   // only this one: a newer link opened meanwhile stays
  const viaNamed = (n) => n && n !== "Co-host" ? n : null;
  const viaSentence = (n) => viaNamed(n) ? `Sent through ${n}, a co-host on Pairhost.` : "Sent through a co-host on Pairhost.";
  const requestLinkUrl = (code) => `${/^https?:$/.test(location.protocol) ? location.origin : "https://pairhost.co"}/request?with=${code}`;
  function requestVia() {
    const linked = viaCode(), code = linked || keptVia(), node = el("div", { class: "via-line", role: "status", hidden: true }), v = { node, code: null, state: code ? "asking" : "none", wrap: null };
    if (!code || !sb) { v.state = "none"; return v; }
    if (linked) keepVia(code);
    const before = new Map(), set = (n, ...kids) => { if (!n) return; if (!before.has(n)) before.set(n, [...n.childNodes]); n.replaceChildren(...kids); }, restore = () => { before.forEach((kids, n) => n.replaceChildren(...kids)); before.clear(); };
    const sub = () => v.wrap && v.wrap.querySelector(".lhead .sub"), SHORT = "One short form, no account.", none = () => { forgetVia(code); v.state = "none"; v.code = null; restore(); mark(); node.hidden = true; };
    const dead = () => { none(); node.className = "note via-line"; node.replaceChildren(el("p", { style: "margin:0" }, "The link you opened no longer leads to a co-host. Your request will be offered to co-hosts who fit.")); node.hidden = false; };
    const leaveOut = () => { none(); const g = v.wrap && v.wrap.querySelector(".via-gate"); if (g) g.remove(); node.replaceChildren(el("p", { style: "margin:0" }, "Your request will be offered to co-hosts who fit.")); node.hidden = false; node.setAttribute("tabindex", "-1"); node.focus({ preventScroll: true }); };
    const mark = () => v.wrap && v.wrap.classList.toggle("via-on", v.state === "asking" || v.state === "shown");
    const show = (name) => { v.state = "shown"; v.code = code; mark(); const who = viaNamed(name) || "This co-host", mine = S.myCohost && S.myCohost.request_code === code;
      node.className = "note via-line"; node.replaceChildren(el("p", { style: "margin:0" }, el("b", {}, viaSentence(name)), ` Your request is offered to them only, without your name or contact details until you choose them; on your request page you can also offer it to other co-hosts.`),
        ...(mine ? [el("p", { class: "fine", style: "text-align:left;margin:8px 0 0" }, "This is your own link, shown as an owner sees it. A request with your own contact details is not offered to you.")] : []),
        ...(linked ? [] : [el("button", { class: "btn", type: "button", style: "margin-top:10px", onclick: leaveOut }, "Offer it to co-hosts who fit instead")])); node.hidden = false;
      const w = v.wrap; if (!w) return; set(sub(), SHORT); set(w.querySelector("[data-tell]"), `${who} may guess this request is yours, because you used their link. They see only the fixed facts, never your name, contact details, town, listing link or note unless you choose them.`); { const jobs = w.querySelector("input[name=job]"), hint = jobs && jobs.closest(".checks").previousElementSibling; if (hint && hint.classList.contains("hint")) set(hint, "Tick all that apply."); }
      const step = (n, title, text) => { const li = w.querySelector(`.mini-tl li[data-n="${n}"]`); set(li, el("b", {}, title), text); };
      step(2, "Offered", `${who} is offered it and has 24 hours to put themselves forward. Nobody else is, unless you ask for it on your page.`);
      step(3, "Co-host ready", `${who} appears on your page once they put themselves forward. You choose whether to be introduced.`); };
    const ask = () => { v.state = "asking"; mark(); node.hidden = true;
      setTimeout(() => { if (v.state !== "asking") return; node.className = "note via-line"; node.replaceChildren(el("p", { style: "margin:0" }, "Checking the link you opened\u2026")); node.hidden = false; set(sub(), SHORT); }, 800);
      return sb.rpc("request_link_name", { p_code: code }).then(({ data, error }) => { if (error) throw error; VIA_SEEN[code] = data && data.name ? data.name : null; if (VIA_SEEN[code]) show(VIA_SEEN[code]); else dead(); })
        .catch(() => { v.state = "failed"; restore(); mark(); node.className = "note via-line"; node.replaceChildren(el("p", { style: "margin:0 0 10px" }, "The link you opened could not be checked just now. Try again, or send your request without it: it is then offered to co-hosts who fit."), el("button", { class: "btn", type: "button", onclick: ask }, "Try again")); node.hidden = false; }); };
    v.gate = (err) => { err.hidden = true; const form = err.closest("form"), old = form.querySelector(".via-gate"), box = old || el("div", { class: "note via-gate", role: "status", tabindex: "-1" });
      const say = (t, ...btns) => box.replaceChildren(el("p", { style: "margin:0" }, t), btns.length ? el("div", { class: "row-btns", style: "margin-top:10px" }, btns) : "");
      say("Checking the link you opened\u2026"); if (!old) err.after(box);
      ask().then(() => { err.hidden = true;
        if (v.state === "shown") say(`${viaSentence(VIA_SEEN[code])} Your request is offered to them only. Press Send my request to send it.`);
        else if (v.state === "none") say("The link you opened no longer leads to a co-host. Press Send my request to offer your request to co-hosts who fit instead.");
        else say("We could not check the link you opened, so your request was not sent. Try again, or send it to co-hosts who fit instead.", el("button", { class: "btn primary", type: "button", onclick: () => v.gate(err) }, "Try again"),
          el("button", { class: "btn", type: "button", onclick: () => { none(); box.remove(); form.querySelector("button[type=submit]").click(); } }, "Send to co-hosts who fit instead"));
        box.focus({ preventScroll: true }); box.scrollIntoView({ block: "nearest" }); }); };
    v.attach = (w) => { v.wrap = w; if (code in VIA_SEEN) { if (VIA_SEEN[code]) show(VIA_SEEN[code]); else dead(); } else ask(); };
    return v;
  }
  function linkedStatus(token, via, s, x) {
    if (!via || via.linked !== true) return null;
    const N = viaNamed(via.name), who = N || "the co-host whose link you used", Who = N || "The co-host whose link you used", theirs = x.ready.find((c) => c.offer_id === via.offer_id), closed = s.state === "closed";
    const others = +via.others || 0, open = +via.others_open || 0, waiting = via.state === "offered", see = "without your name or contact details";
    const L = { offerId: via.offer_id, name: N, only: !via.opened, h: null, p: null, box: null, top: false, inside: false, none: null };
    const out = via.state === "expired" ? `${Who} did not respond within 24 hours.` : `${Who} is not available for this request.`;
    const none = others ? null : s.fit_count == null ? "Pairhost is now looking for other co-hosts who fit." : "No other co-host fits this request yet. It stays open and is offered to others when one does.";
    if (closed) { if (!x.intro && !others) L.p = `It was ${via.offer_id ? `offered only to ${who}` : "offered to nobody"}, and it closed without an introduction.${x.byOwner ? " No co-host was given your name or contact details." : ""} You can send a new request at any time.`; return L; }
    if (via.opened) {
      L.none = none; if (x.intro) return L;
      if (theirs && x.ready.length > 1) L.p = `${Who} ${N ? "appears by name, because you used their link" : "is one of them"}. Other co-hosts appear without a name or contact details. Press Introduce me on a co-host to share your name and contact details with them and see theirs. You can choose more than one.`;
      else if (theirs) L.p = `Press Introduce me to share your name and contact details with ${N || "them"} and see theirs. ${none || "You can choose more than one co-host."}`;
      else if (x.ready.length) return L;
      else if (waiting) { L.h = `Offered to ${who}${open ? ` and ${pl(open, "other co-host", "other co-hosts")}` : ""}`; L.p = open ? `They can see your request now, ${see}. Each one who puts themselves forward appears here as a card. You choose whom to be introduced to.` : `They can see your request now, ${see}. ${none || "No other co-host is waiting for your choice right now. It stays open and is offered to others who fit as they join."}`; }
      else if (open) { L.h = `Offered to ${pl(open, "co-host", "co-hosts")}`; L.p = `${out} Co-hosts who fit your request can see it now, ${see}. Each one who puts themselves forward appears here as a card. You choose whom to be introduced to.`; }
      else if (others) { L.h = "Still open"; L.p = "No co-host is waiting for your choice right now. Your request stays open and is offered to co-hosts who fit as they join."; }
      else if (via.offer_id || s.fit_count !== 0) { L.h = "Still open"; L.p = `${out} ${none}`; }
      return L;
    }
    if (!x.intro) {
      if (theirs) { L.h = `${Who} is ready for you to choose`; L.p = "Press Introduce me to share your name and contact details with them and see theirs."; }
      else if (waiting) { L.h = `Offered to ${who}`; L.p = `They can see your request now, ${see}. When they put themselves forward, a card for them appears here. Nobody else has been offered it.`; }
      else if (via.name && !via.offer_id) { L.h = x.justSaved ? "Request saved" : "Your request is saved"; L.p = `Pairhost is offering it to ${who} now, ${see}. This page updates by itself.`; }
      else { L.top = true; L.h = out.slice(0, -1); L.p = via.state === "expired" ? `Nobody else has been offered it. Pairhost may ask them again on its own while your request is open. You can also offer it to other co-hosts who fit, ${see}.` : `Nobody else has been offered it. You can offer it to other co-hosts who fit, ${see}.`; }
    } else if (!(s.accepted_cohosts || []).length && via.can_open) L.p = "Nobody else has been offered your request. You can offer it to other co-hosts below.";
    L.inside = x.intro && s.choose_open === true;   // after an introduction the box sits under "Other co-hosts"
    if (via.can_open) L.box = offerOthersBox(token, L.top ? null : who, x.wrap);
    return L;
  }
  function offerOthersBox(token, who, wrap) {
    const err = el("p", { class: "inline-msg err form-msg", role: "alert", hidden: true }), say = (t) => { err.textContent = t; err.hidden = !t; };
    const b = el("button", { class: "btn", type: "button", onclick: async () => {
      say(""); { const off = offlineMsg(); if (off) return say(off); }
      b.disabled = true; b.classList.add("is-loading"); box.classList.add("pick-confirm");   // the page does not refresh itself while this is being sent or while its message shows
      const { data, error } = await onceMore(() => sb.rpc("lead_open_to_others", { p_token: token }), undefined, mark(b));
      if (error || !data || !data.opened) { b.disabled = false; b.classList.remove("is-loading"); return say(error ? actErr(error) : "We could not find that request. Check the link you saved."); }
      track("request_link_opened"); const w = await viewRequest(token, undefined, undefined, Date.now() + 60000); wrap.replaceWith(w); const h = w.querySelector("h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } } }, "Also offer this to other co-hosts who fit");
    const box = el("section", { class: "note link-open", "aria-label": "Offer this request to other co-hosts" },
      who ? el("p", { style: "margin:0 0 10px" }, `Only ${who} has been offered this request. You can offer it to others too, up to three co-hosts at a time. They see it without your name or contact details.`) : null, b, err);
    return box;
  }
  const viaAdminLine = (v) => !v ? null : el("p", { class: "fine via-admin", style: "text-align:left;margin:4px 0 0;overflow-wrap:anywhere" }, el("b", {}, v.business_name ? `Sent through the request link of ${v.business_name}` : "Sent through a request link with no co-host behind it"),
    v.business_name ? `, ${pl(+v.from_this_link || 1, "request", "requests")} through this link so far. ` : ". ", v.opened_at ? `The owner offered it to others ${agoLong(v.opened_at)}.` : v.business_name ? "Offered to nobody else until the owner asks." : "Offered to nobody until the owner asks.");
  function qrMatrix(text) {
    const bytes = [...new TextEncoder().encode(text)], v = [16, 28, 44, 64, 86, 108].findIndex((d) => bytes.length <= d - 2) + 1; if (!v) return null;
    const dataLen = [16, 28, 44, 64, 86, 108][v - 1], eccLen = [10, 16, 26, 18, 24, 16][v - 1], blocks = [1, 1, 1, 2, 2, 4][v - 1], size = 17 + 4 * v;
    const bits = []; const push = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    push(4, 4); push(bytes.length, 8); bytes.forEach((b) => push(b, 8)); push(0, Math.min(4, dataLen * 8 - bits.length)); push(0, (8 - (bits.length % 8)) % 8);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2)); for (let i = 0; data.length < dataLen; i++) data.push(i % 2 ? 17 : 236);
    const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = EXP[i + 255] = x; LOG[x] = i; x = (x << 1) ^ (x & 128 ? 0x11d : 0); }
    const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
    let gen = [1]; for (let i = 0; i < eccLen; i++) gen = [...gen, 0].map((g, j) => g ^ (j ? mul(gen[j - 1], EXP[i]) : 0));
    const parts = [], eccs = []; for (let b = 0; b < blocks; b++) { const part = data.slice(b * dataLen / blocks, (b + 1) * dataLen / blocks), rem = new Array(eccLen).fill(0);
      part.forEach((d) => { const f = d ^ rem.shift(); rem.push(0); for (let i = 0; i < eccLen; i++) rem[i] ^= mul(gen[i + 1], f); }); parts.push(part); eccs.push(rem); }
    const words = []; for (let i = 0; i < dataLen / blocks; i++) parts.forEach((p) => words.push(p[i])); for (let i = 0; i < eccLen; i++) eccs.forEach((e) => words.push(e[i]));
    const grid = () => Array.from({ length: size }, () => new Array(size).fill(false)), m = grid(), fixed = grid();
    const set = (x, y, dark) => { m[y][x] = !!dark; fixed[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const square = (cx, cy, r, light) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && y >= 0 && x < size && y < size) set(x, y, !light.includes(d)); } };
    square(3, 3, 4, [2, 4]); square(size - 4, 3, 4, [2, 4]); square(3, size - 4, 4, [2, 4]); if (v > 1) square(size - 7, size - 7, 2, [1]);
    const format = (mask) => { let rem = mask; for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537); const f = ((mask << 10) | rem) ^ 0x5412, bit = (i) => (f >>> i) & 1;
      for (let i = 0; i < 6; i++) set(8, i, bit(i)); set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i)); set(8, size - 8, true); };
    format(0);
    for (let right = size - 1, i = 0; right > 0; right -= 2) { if (right === 6) right = 5;
      for (let n = 0; n < size; n++) for (let x = right; x > right - 2; x--) { const y = (right + 1) & 2 ? n : size - 1 - n; if (!fixed[y][x] && i < words.length * 8) { m[y][x] = !!((words[i >>> 3] >>> (7 - (i & 7))) & 1); i++; } } }
    const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => (x * y) % 2 + (x * y) % 3, (x, y) => ((x * y) % 2 + (x * y) % 3) % 2, (x, y) => ((x + y) % 2 + (x * y) % 3) % 2];
    const flip = (k) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y][x] && MASKS[k](x, y) === 0) m[y][x] = !m[y][x]; };
    const score = () => { let p = 0, dark = 0; const lines = [...m, ...m.map((_, x) => m.map((r) => r[x]))].map((r) => r.map((c) => (c ? "1" : "0")).join(""));
      for (const l of lines) { for (const run of l.match(/0{5,}|1{5,}/g) || []) p += run.length - 2; p += 40 * (`0000${l}0000`.match(/(?=00001011101|10111010000)/g) || []).length; }
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { if (m[y][x]) dark++; if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) p += 3; }
      return p + 10 * Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)); };
    let best = 0, low = Infinity; for (let k = 0; k < 8; k++) { format(k); flip(k); const p = score(); if (p < low) { low = p; best = k; } flip(k); }
    format(best); flip(best); return m;
  }
  function qrPicture(url) {
    const m = qrMatrix(url), box = el("div", { class: "qr", role: "img", "aria-label": "QR code of your request link" }); if (!m) return null;
    const side = m.length + 8;   // four light squares on every side
    box.innerHTML = `<svg viewBox="0 0 ${side} ${side}" shape-rendering="crispEdges" aria-hidden="true"><rect width="${side}" height="${side}" fill="#fff"/><path fill="#000" d="${m.map((r, y) => r.map((dark, x) => (dark ? `M${x + 4} ${y + 4}h1v1h-1z` : "")).join("")).join("")}"/></svg>`;
    return box;
  }
  function openShareSheet(url, name, back) {
    if (document.querySelector(".share-sheet")) return;
    const who = viaNamed(name) || "the co-host who gave you this", at = window.scrollY;
    const close = () => { if (!sheet.isConnected) return; sheet.remove(); document.body.classList.remove("sharing"); document.removeEventListener("keydown", esc); overRelease(); window.scrollTo(0, at); if (back.isConnected) back.focus({ preventScroll: true }); };
    const esc = (e) => { if (e.key === "Escape") close(); };
    const print = !nativeApp() && !STORE.app && typeof window.print === "function";   // the iPhone app and the browsers inside other apps cannot print
    const shut = el("button", { class: "btn", type: "button", onclick: close }, "Close");
    const sheet = el("div", { class: "share-sheet", role: "region", "aria-label": "Page to print" },
      el("div", { class: "row-btns" }, print ? el("button", { class: "btn primary", type: "button", onclick: () => window.print() }, "Print") : null, shut),
      el("h1", {}, "Pairhost"),
      el("p", {}, "Do you want help with your short-term rental?"),
      el("p", {}, "Scan the code and fill in one short form. It is free for owners, with no account."),
      el("p", {}, `Your request is offered to ${who} only, unless you ask for others too. Your name and contact details are shown only to a co-host you choose.`),
      qrPicture(url), el("p", { class: "link-url", translate: "no" }, url));
    sheet._close = close; overHold();   // Back closes the page to print, not the dashboard
    document.body.append(sheet); document.body.classList.add("sharing"); window.scrollTo(0, 0); document.addEventListener("keydown", esc); shut.focus({ preventScroll: true });
  }
  function shareKit(url, name) {
    const text = (title, words) => { const said = el("p", {}, words), b = el("button", { class: "btn", type: "button" }, "Copy text");
      b.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(`${said.textContent} ${url}`); ok = true; } catch (_) {} b.textContent = ok ? "Text copied" : "Select the text and copy it."; setTimeout(() => { b.textContent = "Copy text"; }, 2500); };
      return el("div", { class: "share-text" }, el("h4", {}, title), said, el("p", { class: "link-url", translate: "no" }, url), b); };
    const show = el("button", { class: "btn", type: "button", onclick: () => openShareSheet(url, name, show) }, "Page to print");
    return el("details", { class: "share-kit" }, el("summary", {}, "QR code, page to print and ready texts"),
      el("p", { class: "fine", style: "text-align:left" }, "If you replace the link or turn it off, printed pages and cards stop leading to you."),
      qrPicture(url), el("div", { class: "row-btns" }, show),
      text("To an owner you know", "I am a co-host for short-term rentals. If you want help with yours, tell me about it on this short Pairhost form. It is free for owners, with no account. It is offered to me only, unless you ask for others too. I see your name and contact details only if you choose me."),
      text("For your own website", "Do you want help with your short-term rental? Tell me about it on this short Pairhost form. It is free for owners, with no account. Your name and contact details are shown to me only if you choose me."),
      text("For a business card", "Help with your short-term rental? One short form, free for owners:"));
  }
  const LINK_OFF = "Your link is off.";   // said once: by the answer to the press, or else by the card
  function requestLinkSection() {
    const body = el("div", {}, el("div", { class: "tile" }, el("p", {}, "Loading\u2026"))), host = el("div", { class: "dash-sec", "data-request-link": "" }, el("div", { class: "results-hd" }, el("h2", {}, "Your request link")), body);
    const copy = (txt) => { const b = el("button", { class: "btn primary", type: "button" }, "Copy link"); b.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(txt); ok = true; } catch (_) {} b.textContent = ok ? "Link copied" : "Select the link and copy it."; if (ok) track("request_link_copied"); setTimeout(() => { b.textContent = "Copy link"; }, 2500); }; return b; };
    const draw = (d, done) => {
      const url = requestLinkUrl(d.code), msg = el("p", { class: "inline-msg err form-msg", role: "alert", hidden: true }), said = el("p", { class: "inline-msg ok", role: "status", tabindex: "-1" }, done || "");
      const act = (label, action, ask, after) => { const b = el("button", { class: "btn", type: "button", onclick: async () => { if (ask && !confirm(ask)) return; msg.hidden = true; const fail = (t) => { msg.textContent = t; msg.hidden = false; };
        { const off = offlineMsg(); if (off) return fail(off); } b.disabled = true; b.classList.add("is-loading");
        const send = () => sb.rpc("request_link_set", { p_action: action }), { data, error } = await (action === "new" ? send() : onceMore(send, undefined, mark(b)));   // "new" makes another link each time, so it is sent once
         b.disabled = false; b.classList.remove("is-loading");
        if (error || !data || !data.code) return fail(error ? actErr(error) : MSG.fail); if (S.myCohost) S.myCohost.request_code = data.code; draw(data, after); const n = body.querySelector("[role=status]"); if (n) n.focus(); } }, label); return b; };
      body.replaceChildren(el("div", { class: "tile" }, done ? said : null,
        ...(d.on ? [el("p", {}, "Give this link to owners you already talk to. What they send through it is offered to you, whether or not it fits where you work and what you do."),
          el("p", {}, el("b", {}, "Each request waits 24 hours for you. "), nt("Ask the owner to tell you when they have sent it, and look here.", "Ask the owner to tell you when they have sent it, and look here. A notice reaches you only if you turned notices on.")),
          el("h3", {}, "Share your link"),
          el("p", { class: "code inline link-url", style: "user-select:all;overflow-wrap:anywhere;margin:0 0 12px" }, url),
          el("div", { class: "row-btns" }, copy(url), typeof navigator.share === "function" ? el("button", { class: "btn", type: "button", onclick: async () => { try { await navigator.share({ title: "Ask for a co-host on Pairhost", text: "Tell me about your home and the help you want on this short form.", url }); track("request_link_shared"); } catch (_) { /* closed without sharing */ } } }, "Share") : null),
          shareKit(url, d.name),
          el("p", { style: "margin-top:14px" }, `The owner sees the request form with this line: "${viaSentence(d.name)}" You see their name and contact details only if they choose you, and they can also offer the request to other co-hosts. A request sent through your link stays free for you after charging starts.`),
          el("p", { class: "fine", style: "text-align:left" }, "The line uses the first word of your shown name and the first letter of the second. If your family name comes first, change your shown name in Edit profile before you share the link."),
          viaNamed(d.name) ? null : el("p", { class: "fine", style: "text-align:left" }, "Your shown name is not a first and last name, so the line names no one. You can change it in Edit profile; a changed name is reviewed first.")]
          : [el("p", {}, (done === LINK_OFF ? "" : LINK_OFF + " ") + "An owner who opens it sees the normal request form, and what they send is not tied to you.")]),
        el("p", {}, el("b", {}, pl(+d.received || 0, "request", "requests")), " received through your link."), msg,
        el("div", { class: "row-btns" }, d.on ? act("Turn the link off", "off", null, LINK_OFF) : act("Turn the link on", "on", null, "Your link is on."),
          act("Replace the link", "new", "Replace your link? The old one stops working at once, and owners who have it will see the normal request form.", d.on ? "Your link was replaced. The old one no longer works." : "Your link was replaced. It is still off."))));
    };
    const load = async () => { const { data, error } = await sb.rpc("my_request_link"); if (data && data.code) { if (S.myCohost) S.myCohost.request_code = data.code; return draw(data); }
      body.replaceChildren(el("div", { class: "tile" }, el("p", { role: "alert" }, error ? plainErr(error) : "Your request link could not load."), el("button", { class: "btn", type: "button", onclick: (e) => { e.target.disabled = true; load(); } }, "Try again"))); };
    load().catch(() => {}); return host;
  }
  const REQUEST_COPY = {"what": "Describe your home once. Up to three co-hosts who fit can put themselves forward, and you choose whom to be introduced to."};
  function viewRequestForm() {
    setMeta("Find a co-host for your short-term rental · Pairhost", "One short form, no account. Say where your home is and the help you want. Co-hosts who fit are offered it without your name or contact details.", "/request");
    funnel("request_view");
    const err = formErr();
    const form = wizardForm(); form.noValidate = true; const via = requestVia();
    form.setAttribute("autocomplete", "off");   // Chrome puts the answers it remembers, name and contact too, back into an older entry of the form, also after Send. Off for the form stops that (board decision 117 e); a box with a setting of its own keeps it, so autofill still offers the name
    const reach = phoneBox(el("input", { name: "contact", required: true, autocomplete: "off", maxlength: 120, placeholder: "you@example.com" }), "contact_cc", false);   // the picker shows once a number without its code is typed
    const pf = placeFields({ regionName: "region", regionHint: "Needed for help on site. Not needed for remote help." });
    const radioRow = (name, items, sel) => el("div", { class: "checks" }, items.map(([v, l, h]) => el("label", {}, el("input", { type: "radio", name, value: v, checked: sel === v }), el("span", {}, l, h ? el("small", { class: "hint", style: "display:block" }, h) : null))));
    form.append(
      el("h2", { class: "form-sec" }, "Where is the home?"),
      el("div", { class: "two" }, pf.country, pf.state, pf.region),
      field("Town or city", el("input", { name: "place", required: true, maxlength: 80, autocomplete: "address-level2", placeholder: "Town or city" }), "No street address. No co-host sees the town unless you choose them."),
      field("Bedrooms", el("select", { name: "bedrooms", required: true }, el("option", { value: "" }, "Choose"), el("option", { value: "0" }, "Studio"), ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => el("option", { value: String(n) }, n === 10 ? "10 or more" : String(n))))),
      el("h2", { class: "form-sec" }, "What help do you want?"),
      el("p", { class: "hint", style: "margin:0 0 8px" }, "Tick all that apply."),
      el("div", { class: "checks" }, JOBS.map((j) => el("label", {}, el("input", { type: "checkbox", name: "job", value: j }), el("span", {}, j)))),
      el("h2", { class: "form-sec" }, "On site or remote?"),
      radioRow("help_mode", MODES, ""), coverageLine(form),
      el("h2", { class: "form-sec" }, "How a co-host you choose can reach you"),
      field("Email or mobile", reach.row, "Shared only with a co-host you choose. A mobile number works too, with its country code."),
      el("details", { class: "req-more" },
        el("summary", {}, "Add more details (optional)"),
        el("div", { class: "two" }, field("Listed yet?", el("select", { name: "status" }, el("option", { value: "" }, "Choose"), el("option", { value: "Listed" }, "Listed on Airbnb, Vrbo or similar"), el("option", { value: "Not listed yet" }, "Not listed yet"))),
          field("When do you want to start?", el("select", { name: "start" }, el("option", { value: "" }, "Choose"), ...["As soon as possible", "Within 3 months", "Later this year", "Just exploring"].map((x) => el("option", { value: x }, x))))),
        el("p", { class: "fine req-guide" }, "Not listed yet? Read ", el("a", { href: "/guides/who-should-own-the-airbnb-listing", onclick: (e) => { if (STORE.onPage("ph_request_draft")) Object.assign(e.currentTarget, { target: "_blank", rel: "noopener" }); } }, "who should own the listing"), " before anyone creates it. Your answers stay on this form."),
        field("Your name (optional)", el("input", { name: "name", autocomplete: "name", maxlength: 80 })),
        field("Listing link (optional)", el("input", { name: "link", type: "url", inputmode: "url", placeholder: "https://www.airbnb.com/rooms/..." }), "Shared only with a co-host you choose."),
        field("Anything else? (optional)", el("textarea", { name: "note", rows: 3, placeholder: "Pets allowed, you live far away..." }), `Up to ${NOTE_MAX} characters. A co-host sees this note only if you choose them. Before that they see only the choices you made above.`),
        field("Which booking sites is it on, or should it be on? (optional)", checks("sites", SITES))),
      el("div", { class: "hp-field", "aria-hidden": "true" }, el("label", {}, "Leave this empty", el("input", { name: TRAP, tabindex: "-1", autocomplete: "off", "data-1p-ignore": "", "data-lpignore": "true" }))),
      el("p", { class: "fine", style: "text-align:left", "data-tell": "" }, "If you already have a co-host, they may be offered this request too. They see only the fixed facts, never your name, contact details, town, listing link or note unless you choose them."),
      el("p", { class: "fine", style: "text-align:left" }, "You must be 18 or older. By sending, you agree to ", termsLink(), "."),
      err, el("button", { class: "btn primary lg", type: "submit" }, "Send my request"),
      mailOn() ? null : el("p", { class: "fine", style: "text-align:left" }, "Pairhost sends no email or text. You follow your request on a private page."));
    const cIn = pf.cSel, kIn = form.querySelector("input[name=contact]");
    const kHint = kIn.parentElement.querySelector(".hint"), kHint0 = kHint ? kHint.textContent : "";
    const egs = () => { if (kHint) kHint.textContent = !COUNTRY_EG[cIn.value] ? kHint0 : kHint0.replace(/with its country code\.$/, `with its country code, like ${countryEg(cIn.value)[1]}.`); };  // the phone example in the visitor's country format sits in the hint, not the placeholder (v218)
    cIn.addEventListener("change", egs);
    const DRAFT = "ph_request_draft";
    let sent = false;   // once sent, nothing writes it back: a change event still comes when the form leaves the page (Chromium)
    const saveDraft = (e) => { if (sent) return; try { const o = readForm(form); delete o[TRAP]; STORE.tab.set(DRAFT, JSON.stringify(o), !!e && e.type === "input"); } catch (_) {} };
    try { const d = JSON.parse(STORE.tab.get(DRAFT) || "null"); if (d) for (const [k, v] of Object.entries(d)) form.querySelectorAll(`[name="${k}"]`).forEach((f) => { if (f.type === "checkbox" || f.type === "radio") f.checked = [].concat(v).includes(f.value); else f.value = v; }); } catch (_) {}
    { const o = readForm(form); const d = form.querySelector(".req-more"); if (d && ["status", "start", "name", "link", "note", "sites"].some((k) => String(o[k] || "").trim())) d.open = true; }   // a kept answer is never hidden
    { const us = isUS(pf.cSel.value); form.querySelectorAll('[name="region"]').forEach((f) => { if ((f.tagName === "SELECT") !== us) f.value = ""; }); }   // a US state never waits in the region box for another country
    { const rg = form.querySelector('input[name="region"]'), need = () => rg && rg.setAttribute("aria-required", String(readForm(form).help_mode !== "remote" && !!readForm(form).help_mode)); form.addEventListener("change", need); need(); }
    pf.sync(); egs(); reach.sync(!!reach.sel.value); applyInputHints(form); enterGoesOn(form); nameGroups(form, ["job", "help_mode"]); form.addEventListener("input", saveDraft); form.addEventListener("change", saveDraft);
    const check = (o) => {
      const place = String(o.place || "").trim(), country = String(o.country || "").trim(), E = [];
      if (!country) E.push(["Choose the country the home is in.", "country"]);
      else if (!String(o.region || "").trim() && (isUS(country) || /^(onsite|either)$/.test(o.help_mode || ""))) E.push([isUS(country) ? "Choose the state the home is in." : "Type the region or state the home is in.", "region"]);   // a co-host on site is matched by region (areaFits), one who is remote is not
      if (!nameOk(place)) E.push(["Type the town or city the home is in.", "place"]);   // one character is a whole town outside the Latin alphabet
      else if (askTown(place)) E.push([TOWN_ASK, "place", askTown(place)]);
      if (o.bedrooms === "" || o.bedrooms == null) E.push(["Choose the number of bedrooms.", "bedrooms"]);
      const jobs = [].concat(o.job || []);
      if (!jobs.length) E.push(["Tick the help you want (one or more).", "job"]);
      if (!o.help_mode) E.push(["Choose on site, remote or either.", "help_mode"]);
      else if (jobs.includes("Cleaning and turnovers") && o.help_mode === "remote") E.push(["Cleaning and turnovers need someone on site. Choose On site or Either.", "help_mode"]);
      if (String(o.name || "").trim()) { if (!nameOk(o.name)) E.push(["Type your name.", "name"]); }   // not asked for; a name that is typed is checked as before
      if (phoneParts(o.contact).kind === "national") { const r = phoneFull(o.contact, o.contact_cc); if (r.kind !== "ok") E.push([codeMsg(r.kind), "contact"]); }   // a number typed the way it is written at home: the picker beside it holds the code. The home may be in another country than the owner, so its country is never taken
      else if (!contactOf(o.contact)) { const num = phoneEg(o.country);   // the example fits the country of the home, like the one in the box
        E.push([/@/.test(String(o.contact || "")) || !/\p{Nd}/u.test(String(o.contact || "")) ? (num ? `Type an email address, or a mobile number with its country code, like ${num}.` : "Type an email address, like you@example.com, or a mobile number that starts with + and its country code.") : phoneMsg(o.contact, num), "contact"]); }
      { const L = normLink(o.link); if (L.error) E.push([L.error, "link"]); else if (tooLong(L.value, LINK_MAX)) E.push([`That link is longer than ${LINK_MAX} characters. Take out the question mark in it and everything after it.`, "link"]); }
      { const n = tooLong(o.note, NOTE_MAX); if (n) E.push([`Your note has ${n} characters and ${NOTE_MAX} fit. Shorten it here, and tell the co-host you choose the rest.`, "note"]); }
      if (E.some((x) => ["name", "link", "note"].includes(x[1]))) { const d = form.querySelector(".req-more"); if (d) d.open = true; }   // the message is under its box, so the box is on screen
      return E.length ? E : null;
    };
    const validate = liveCheck(form, err, check);
    const sentTries = [];   // sends from this page that got no answer: { t, said }, said being the answers and the co-host's link as they were
    let shownAt = Date.now(); // a person needs more than a few seconds for this form; a script does not (M4, with the database limit)
    let sending = false;
    form.onsubmit = async (e) => {
      e.preventDefault(); const b = form.querySelector("button[type=submit]"), press = mark(b);
      if (sending || !validate()) return;
      if (trapped(form)) return shownAt = 0, showErr(err, "Your request was not sent yet. Press Send my request again.");
      const o = readForm(form);
      if (Date.now() - shownAt < 4000) { shownAt = 0; return showErr(err, "That was very quick. Check your answers, then press Send my request again."); }
      if (via.state === "asking") return showErr(err, "Still checking the link you opened. Wait a moment, read the line at the top of the form, then press Send my request again.");
      if (via.state === "failed") return via.gate(err);
      const region = String(o.region || "").trim(), country = String(o.country || "").trim(); { const r = phoneFull(o.contact, o.contact_cc); if (r.kind === "ok") o.contact = r.value; } const c = contactOf(o.contact);
      const typed = String(o.place || "").trim(), place = placeSent(typed, region);
      if (!sb) return showErr(err, "We could not reach Pairhost. Check your connection and try again.");
      if (err && err.textContent) showErr(err, ""); sending = true; b.setAttribute("aria-disabled", "true"); b.textContent = "Sending..."; sayLive("Sending your request");   // aria-disabled, not disabled: the button keeps the keyboard focus
      const us = isUS(country);
      const town = us && region === "Pennsylvania" ? POCONOS_TOWN(typed) : null;
      const token = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, "0")).join("");
      const meta = { ...mkMeta({}), ...teamMark(), kind: "quote_request", from: "request", ...(via.code ? { with: via.code } : {}), status_token: token, place: town ? town.name : place, region: region || null, country: us ? "United States" : country, country_code: codeOfCountry(country), help_mode: o.help_mode, name: String(o.name || "").trim(),
        phone: c.kind === "phone" ? c.value : null, bedrooms: +o.bedrooms, link: normLink(o.link).value || null, note: String(o.note || "").trim() || null, card: { job: [].concat(o.job || []).join(", "), status: o.status || "", start: o.start || "" }, ...([].concat(o.sites || []).length ? { sites: [].concat(o.sites) } : {}) };
      lostLink(err, null);
      const said = JSON.stringify([o, via.code]), placeShown = withCountry(town ? town.name + ", Pennsylvania" : place, us ? "United States" : country), key = reqKey(o.contact, town ? town.name : place, us ? "United States" : country, o.job, via.code);
      let saved = null, error = null; for (const x of sentTries.filter((y) => y.said === said)) if (await arrived(x.t)) { saved = x.t; rememberRequest(saved, placeShown, key); break; }
      if (!saved) {
        saveDraft(); keepSent(token, via.code);   // the draft is now exactly what is being sent
        error = await sendRequest({ email: c.kind === "email" ? c.value : "", side: `Owner request, ${o.bedrooms} BR`, town_slug: town ? town.slug : null, source: "request", meta }, token, placeShown, key, press);
        if (error && ["net", "slow", "raw"].includes(errKind(error.message))) sentTries.push({ t: token, said });
        saved = token;
      }
      sending = false; b.removeAttribute("aria-disabled"); b.textContent = "Send my request"; sayLive("");
      const here = document.body.contains(form);   // the owner may have gone to another page meanwhile: they are told there, and stay where they are
      if (error && here) lostLink(err, ["net", "slow", "raw"].includes(errKind(error.message)) ? token : null);
      if (error) return here ? showErr(err, saveFailText("Your request", error, "Sending the same request twice does not ask co-hosts twice.")) : toast(leftFormText(false), "err");
      track("quote_submit", { mode: o.help_mode }); funnel("request_submit");
      sent = true;
      if (!here) { dropSent(saved); return sentSince(saved, key, press.at) ? undefined : toast(leftFormText(true)); }
      STORE.tab.drop(DRAFT); STORE.tab.drop(SENT_KEPT); if (via.code) forgetVia(via.code);
      sentWith = { t: saved, email: c.kind === "email" ? c.value : "" };
      history.replaceState({}, "", statusHref(saved)); go(statusHref(saved) + "&saved=1");
    };
    form.classList.add("numbered");
    const bar = formProgress(form, [{ fields: ["country", "region", "place", "bedrooms"] }, { fields: ["job"] }, { fields: ["help_mode"] }, { fields: ["contact"] }], check);
    const wrap = el("div", { class: "wrap request1" },
      el("header", { class: "lhead" }, el("p", { class: "eyebrow" }, "For owners · free"), el("h1", { "data-page-h1": "" }, "Find a co-host"), el("p", { class: "sub" }, REQUEST_COPY.what), el("p", { class: "sub" }, HOME_COPY.young), via.node),
      el("div", { class: "req-layout" }, requestAside(), el("div", { class: "req-main" }, bar, form)));  // aside first in the DOM so Tab order matches the phone layout; CSS puts it on the right on wide screens (v218)
    if (via.attach) via.attach(wrap);
    return wrap;
  }
  const trapped = (form) => { const x = form.querySelector(`[name="${TRAP}"]`); if (!x || !String(x.value).trim()) return false; x.value = ""; return true; };
  const teamMark = () => (VISITOR.team ? { team: true } : {});   // a request sent from one of our own devices says so
  const leftFormText = (sent) => sent ? "Your request was sent. Find it under Your requests." : "Your request may not have been sent. Open Find a co-host to try again.";
  function reqStateLine(t, heading) {
    const line = el("p", { class: "req-state fine", style: "text-align:left;margin:0 0 10px" }, "Checking where it stands\u2026");
    if (!sb || !TOKEN_RE.test(t)) { line.textContent = ""; return line; }
    const failed = () => line.replaceChildren("Could not check where it stands. ", linkBtn("Try again", () => line.replaceWith(reqStateLine(t, heading))));
    sb.rpc("lead_status", { p_token: t }).then(async ({ data: s, error }) => {
      if (error) return failed();
      const clk = s && s.state === "closed" ? (await leadClock(t)).data : null;   // who closed it (0070)
      if (!s) { const { data: rp, error: rpe } = await sb.rpc("lead_repeat_check", { p_token: t });   // a repeat has no page of its own, and its link is not wrong (139 d)
        return rpe ? failed() : (line.textContent = rp && rp.repeat ? "This is a request you sent again. Open it to check what was saved." : "Not found. The link may be wrong."); }
      if (heading && s.place) heading.textContent = withCountry(s.place, s.country);
      const acc = (s.accepted_cohosts || []).length ? s.accepted_cohosts[0] : null;
      const help = s.job ? `${String(s.job).charAt(0).toUpperCase()}${String(s.job).slice(1)}` : "";
      const nr = (+s.forward || 0) + (+s.picked || 0);
      const st = acc ? `Introduced to ${s.accepted_cohosts.length > 1 ? pl(s.accepted_cohosts.length, "co-host", "co-hosts") : acc.name || "a co-host"}` : s.state === "closed" ? (clk && clk.closed_by_pairhost ? "Closed by Pairhost" : !(clk && clk.closed_by_owner === false) ? (clk && clk.closed_by_owner ? "Closed by you" : "Closed") : s.unchosen ? "Closed: no co-host was chosen in time" : "Closed: no co-host is waiting for your choice") : nr > 0 ? `${pl(nr, "co-host is", "co-hosts are")} ready for you to choose from` : s.open_offers > 0 ? `Offered to ${s.open_offers} co-host${s.open_offers === 1 ? "" : "s"}. No co-host is ready for you yet.` : s.offered > 0 ? "Still open" : s.fit_count === 0 ? "Waiting for a co-host who fits" : "Saved";
      const facts = [help, s.bedrooms != null ? (+s.bedrooms === 0 ? "studio" : pl(s.bedrooms, "bedroom", "bedrooms")) : ""].filter(Boolean).join(", ");
      line.replaceChildren(el("span", { class: "chip" + (acc ? " ok" : "") }, st), facts ? el("span", { class: "req-facts" }, facts) : "");   // the facts have a line of their own, so a phone does not break them after one word
    }).catch(failed);
    return line;
  }
  function lostLink(err, t) { const old = err.parentNode.querySelector(".lost-link"); if (old) old.remove(); if (!t || !STORE.onPage(TRY_KEY)) return;
    err.after(el("div", { class: "note lost-link" }, el("p", { style: "margin:0 0 10px" }, "This browser does not keep your request for you. If it was saved, this private link opens it, so keep the link until you know: ", el("span", { class: "code inline", style: "user-select:all;overflow-wrap:anywhere" }, fullStatusLink(t))), el("div", { class: "row-btns" }, copyLinkBtn(t)))); }
  const TRY_SAYS = { ask: "No answer came when you sent this request. Checking whether it was saved\u2026", unknown: "No answer came when you sent this request, so it may not have been saved. Pairhost could not check that just now.",
    no: "This request has not been saved so far. You can send it again. Sending the same request twice does not ask co-hosts twice." };
  function tryCard(x) {
    const line = el("p", { class: "fine", role: "status", style: "text-align:left;margin:0 0 10px" }, TRY_SAYS.ask);
    const again = el("button", { class: "btn", type: "button", hidden: true, onclick: async () => { again.disabled = true; line.textContent = TRY_SAYS.ask; const is = await arrived(x.t); again.disabled = false;
      if (is) { rememberRequest(x.t, x.place, x.k, x.at); dropSent(x.t); } if (!document.body.contains(node)) return; if (is) return rerender(); say(is); refocus(again); } }, "Check again");
    const say = (is) => { line.textContent = is === null ? TRY_SAYS.unknown : TRY_SAYS.no; again.hidden = false; };
    const node = el("div", { class: "tile req-saved req-try" }, el("h3", { style: "margin:0 0 4px", "aria-level": "2" }, x.place || "Your request"), line, el("div", { class: "row-btns" }, again, el("a", { class: "btn", href: "/request" }, "Find a co-host")));
    return { node, say };
  }
  function viewRequests() {
    noindex(); setMeta("Your requests · Pairhost", "Requests sent from this device.", "/requests");
    const list = myRequests();
    const wrap = el("div", { class: "wrap board", style: "max-width:720px" }, el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, "Your requests"), el("p", {}, "Requests you sent from this device. Each one has its own private link."))));
    const tries = new Map(shownTries().map((x) => [x.t, tryCard(x)]));
    settleTries((t, is) => { const c = tries.get(t); if (c && !is) c.say(is); }).then((n) => { if (n && document.body.contains(wrap)) rerender(); });   // a request whose answer was lost shows here as soon as Pairhost has found it
    { const b = openByLink(); if (b) wrap.append(b); }
    if ((list.length || tries.size) && (STORE.onPage(REQ_KEY) || STORE.onPage(TRY_KEY))) wrap.append(el("div", { class: "note", role: "note", "data-not-kept": "" }, "This browser does not keep this list. Copy each private link before you reload or close this page, or you cannot open the request again."));
    tries.forEach((c) => wrap.append(c.node)); if (!list.length && tries.size) return wrap;
    if (!list.length) { wrap.append(el("div", { class: "empty empty2" }, el("h3", { "aria-level": "2" }, "No requests on this device"), el("p", {}, deviceKeeps() ? STORE.app ? `A request you send in the browser inside ${STORE.app} is listed here. If you sent it in Safari, Chrome or another browser, open it from its private link.` : "A request you send is kept here, and so is any request page you open from its link. If you sent it inside another app, such as Facebook, open it once from its private link." : "This browser does not let Pairhost keep anything on this device, so your requests are not listed here. Open a request from its private link."), el("a", { class: "btn primary", href: "/request" }, "Find a co-host"))); return wrap; }
    list.forEach((r) => { const h3 = el("h3", { style: "margin:0 0 4px", "aria-level": "2" }, r.place || "Your request"); const card = el("div", { class: "tile req-saved" }, h3, r.sent || r.at ? el("p", { class: "fine", style: "text-align:left;margin:0 0 10px" }, "Sent " + new Date(r.sent || r.at).toLocaleDateString((globalThis.PH_LOCALE || "en-US"), { month: "long", day: "numeric", year: "numeric" })) : el("p", { class: "fine", style: "text-align:left;margin:0 0 10px" }, "Opened on this device"),
      reqStateLine(r.t, h3),
      el("div", { class: "row-btns" }, el("a", { class: "btn primary", href: statusHref(r.t) }, "Open request"), copyLinkBtn(r.t), el("button", { class: "btn", type: "button", onclick: async (e) => { const b = e.currentTarget; if (b.getAttribute("aria-disabled")) return;
        if (!confirm("Remove this request from this device? Without its link you cannot open the request again, so copy the link first if you still need it.")) return; b.setAttribute("aria-disabled", "true");
        { const stays = await noticesForget(r.t, b); if (stays) { b.removeAttribute("aria-disabled"); return toast(stays, "err"); } }
        forgetRequest(r.t); card.remove(); if (!myRequests().length) render(false, true); } }, "Remove from this device")));
      wrap.append(card); });
    wrap.append(el("p", { class: "fine", style: "text-align:left;margin-top:16px" }, nt("Removing a request here only forgets the link on this device.", "Removing a request here forgets the link on this device and ends any notices for it in this browser.") + " The request itself does not change, and the link still works if you saved it elsewhere."), el("p", {}, el("a", { class: "btn", href: "/request" }, "Send another request")));
    return wrap;
  }
  const REPEAT_SAME = "You already sent this request. This is where it stands.";
  const OWNER_CHANGED_LINE = "The owner changed this request after it was offered to you, and it may no longer match what you take.";
  const CHANGE_WORDS = { bedrooms: "bedrooms", listed: "whether it is listed yet", help_mode: "on site or remote", start_when: "when you want to start", name: "your name", link: "your listing link", note: "your note", bathrooms: "bathrooms", sleeps: "how many it sleeps", home_type: "the type of home", features: "the features", rating_band: "your rating", sites: "booking sites" };
  const changedList = (keys) => [...new Set((keys || []).map((k) => CHANGE_WORDS[k] || "details"))];
  const joinWords = (w) => w.length < 3 ? w.join(" and ") : w.slice(0, -1).join(", ") + ", and " + w[w.length - 1];
  const changedWords = (keys) => joinWords(changedList(keys));  // names every change; the status page puts more than three in a short list instead (below)
  const repeatText = (r) => r && r.updated ? (changedList(r.changed).length > 3 ? { text: "You already sent this request, so we updated it with what you changed. This is where it stands.", items: changedList(r.changed) } : `You already sent this request, so we updated it with what you changed: ${changedWords(r.changed)}. This is where it stands.`)
    : r && r.reason === "accepted" ? "You already sent this request and you chose a co-host, so it was not changed. Tell them what changed when you talk."
    : r && r.reason === "closed" ? "You already sent this request and it is closed, so it was not changed. You can send a new request at any time." : REPEAT_SAME;
  const REPEAT_MAYBE = "You already sent this request. Your change may already be saved. Check your request below, and send it again if something is missing.";
  const repeatNoteOf = ({ data, error, again }) => (error ? again || UNSURE.includes(errKind(error.message)) : again && (!data || data.reason === "same")) ? REPEAT_MAYBE
    : error ? REPEAT_SAME + " We could not save what you changed just now. Send the request again to try once more." : repeatText(data);
  const sayLive = (msg) => announce(msg);
  const closedByOwnerText = (k) => k && k.closed_by_owner ? ["You closed this request", "It is no longer offered to anyone, and no co-host was given your name or contact details. You can send a new request at any time."] : ["This request is closed", "It is no longer offered to co-hosts. You can send a new request at any time."];
  const unsentWork = (wrap) => [...wrap.querySelectorAll("textarea")].some((x) => String(x.value).trim()) || !!wrap.querySelector('form [aria-pressed="true"]');
  const messageHold = (wrap) => { let at = 0; return () => { const on = [...wrap.querySelectorAll(".form-msg, .form-err, .inline-msg.err")].some((x) => !x.hidden && x.textContent.trim()); if (!on) { at = 0; return false; } at = at || Date.now(); return Date.now() - at < 120000; }; };
  async function afterChange(token, wrap, o = {}) {
    let w = null; try { w = await viewRequest(token, o.answered, o.note, o.deadline); } catch (_) {}
    if (!document.body.contains(wrap)) return;
    const focusOn = (n) => { if (n) { n.setAttribute("tabindex", "-1"); n.focus(); } };
    if (w && !w.querySelector("[data-load-error]")) { wrap.replaceWith(w); return focusOn((o.focus && o.focus(w)) || w.querySelector("h1")); }
    wrap.querySelectorAll(".done-note").forEach((x) => x.remove()); if (o.done) o.done.remove();
    const n = el("div", { class: "note done-note", role: "status" }, el("p", { style: "margin:0 0 10px" }, "Done. The page could not refresh. Reload to see where your request stands."), el("button", { class: "btn", type: "button", onclick: () => location.reload() }, "Reload"));
    wrap.insertBefore(n, wrap.children[1] || null); focusOn(n);
  }
  const ownerAct = async (token, wrap, fn, btns, err, note, fast) => { const free = () => { btns.forEach((b) => { b.disabled = false; }); btns[0].classList.remove("is-loading"); refocus(btns[0]); };
    btns.forEach((b) => { b.disabled = true; }); btns[0].classList.add("is-loading"); err.hidden = true;
    const off = offlineMsg(); if (off) { free(); err.textContent = off; err.hidden = false; return; }
    const { data, error, again } = await onceMore(() => sb.rpc(fn, { p_token: token }), undefined, mark(btns[0]));
    if (error) { free(); err.textContent = /Link not found/.test(String(error.message || "")) ? "We could not find that request. Check the link you saved." : actErr(error); err.hidden = false; return; }
    if (document.body.contains(wrap)) { try { history.replaceState({}, "", statusHref(token)); } catch (_) {} }
    const did = !!data && (data.updated || again && !data.reason);   // the second answer says "nothing to change" when the first one did it: the page says so all the same (board decision 128 c)
    await afterChange(token, wrap, { note: did ? note : undefined, deadline: fast && did ? Date.now() + 60000 : undefined, done: btns[0].closest(".close-request, .open-remote") }); };
  const DELETE_LINE = "To have this request deleted, write to support@pairhost.co.";
  function closeRequestBlock(token, s, wrap) {
    const fine = (t) => el("p", { class: "fine", style: "text-align:left;margin:12px 0 0" }, t);
    if (s.state === "closed" || s.state === "credited") return fine("Closing a request does not delete it. " + DELETE_LINE);
    if (!canClose(s)) return fine(DELETE_LINE);   // after an introduction the request ends by itself, and closing it could not take back the details already shared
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
  function noTokenView() { statusShown = ""; noindex(); setMeta("Your request · Pairhost", "Where your co-host request stands.", "/request");
    return el("div", { class: "wrap board", style: "max-width:720px" }, emptyCard("This link is not complete", "This link came without its private code. Open the full link you saved, or look under Your requests on the device you sent it from.", ["Your requests", "/requests"], null, "h1")); }
  async function viewRequest(token, answered, repeatNote, deadline) {
    const opened = mark();   // a repeat is applied by this page load: a second try only while the owner is still on it
    if (!token) return viewRequestForm();
    let refreshNow = () => {};   // this page's own: a refresh builds a page it may throw away, and that one must not take this over
    token = cleanToken(token) || token; statusShown = token;
    setMeta("Your request · Pairhost", "Where your co-host request stands.", "/request"); const m = document.head.querySelector('meta[name="robots"]') || document.head.appendChild(Object.assign(document.createElement("meta"), { name: "robots" })); m.content = "noindex";
    const wrap = el("div", { class: "wrap board", style: "max-width:720px" }, el("p", { class: "eyebrow" }, "Your request"));
    const fitting = sb ? fitAsk(token) : null;
    const justSaved = statusArgs().saved && TOKEN_RE.test(token);
    const [{ data: s, error: e1s }, { data: due }, { data: cand, error: e2 }, { data: clock }, { data: viaRaw, error: e3 }] = sb ? await Promise.all([sb.rpc("lead_status", { p_token: token }), sb.rpc("lead_review_due", { p_token: token }), sb.rpc("lead_candidates", { p_token: token }), leadClock(token), LINKS_ON ? sb.rpc("lead_via", { p_token: token }) : Promise.resolve({ data: null })]) : [{ data: null, error: { message: "Failed to fetch" } }, { data: [] }, { data: [] }, { data: null }, { data: null }];   // v219: no app client (the page came from the cache, offline) is "could not be reached", never "not found"
    const e1 = e1s || (s && (e2 || (e3 && e3.code !== "PGRST202" ? e3 : null))) || null;   // v220: the co-host cards come from a second call; if it fails the page says so instead of showing none
    const loadFailed = (er) => { const k = errKind(er.message); if (k === "raw") reportRaw(er.message);
      wrap.append(el("div", { class: "empty empty2", "data-load-error": "1" }, el("h1", { style: "font-size:24px;margin:0 0 8px" }, "Your request could not be loaded"),
        el("p", {}, (k === "net" ? "Pairhost could not be reached. Check your connection, then try again." : k === "slow" ? "Pairhost is taking longer than expected to answer. Try again in a moment." : k === "rate" ? "There were too many tries just now. Wait a minute, then try again." : "Pairhost could not load this page just now. Try again in a minute.")),
        el("button", { class: "btn primary", type: "button", onclick: () => location.reload() }, "Try again"))); return wrap; };
    if (e1) return loadFailed(e1);
    if (!s && sb && TOKEN_RE.test(token)) {
      const { data: rp, error: rpe } = await sb.rpc("lead_repeat_check", { p_token: token });
      if (rpe) return loadFailed(rpe);
      if (rp && rp.repeat) {
        const held = [...myRequests(), ...requestTries()], mine = held.find((x) => x.t === token), horizon = Date.now() - 25 * 36e5;
        const cands = [rp.earlier_token, ...(mine && mine.k ? held.filter((x) => x.k === mine.k && x.t !== token && x.at && x.at > horizon).map((x) => x.t) : [])].filter((t) => t && TOKEN_RE.test(t) && t !== token);
        for (const t of cands) { const { data: es, error: ese } = await sb.rpc("lead_status", { p_token: t }); if (ese) return loadFailed(ese); if (es) { if (opened.place === PLACE) try { history.replaceState({}, "", statusHref(t)); } catch (_) {}
          const res = await onceMore(() => sb.rpc("lead_repeat_apply", { p_earlier_token: t, p_repeat_token: token }), undefined, opened), note = repeatNoteOf(res), changed = note === REPEAT_MAYBE || !!(res.data && res.data.updated);
          if (changed) STORE.device.set(REQ_KEY, JSON.stringify(myRequests().map((x) => (x.t === t ? { ...x, sent: x.sent || x.at, at: (mine && mine.at) || opened.at } : x))));   // newer wins (139 c): the earlier request now holds this press
          if (!res.error || opened.place === PLACE) forgetRequest(token);   // only now: while a lookup fails, "Try again" still needs this token and its key. Left before the second try: kept, and its card offers the changes (139 e)
          return viewRequest(t, answered, note, changed ? Date.now() + 60000 : undefined); } }
        forgetRequest(token); wrap.append(emptyCard("You already sent this request", "We did not send it again, so co-hosts are not asked twice. Anything you changed this time was not saved. If you have its private link, open it to see where the request stands. If you do not have the link, write to support@pairhost.co.", ["Back to home", "/"], null, "h1")); return wrap;
      }
    }
    if (!s) { wrap.append(emptyCard("We could not find that request", "Check the link you saved. If it is right and this still shows, write to support@pairhost.co. You can also send a new request.", ["Find a co-host", "/request"], null, "h1")); return wrap; }
    const sent = new Date(s.created_at).toLocaleDateString((globalThis.PH_LOCALE || "en-US"), { month: "long", day: "numeric", year: "numeric" });
    const where = s.place || (s.town_slug ? HM.townName(s.town_slug) : "your area");
    rememberRequest(token, where === "your area" ? "" : withCountry(where, s.country), undefined, undefined, Date.parse(s.created_at));
    const mode = { onsite: "On site", remote: "Remote", either: "Either: on site or remote" }[s.help_mode || "onsite"];
    const cap = (v) => { const t = String(v == null ? "" : v).trim(); return t ? t[0].toUpperCase() + t.slice(1) : ""; };
    const acc = Array.isArray(s.accepted_cohosts) ? s.accepted_cohosts : [];
    const oq = s.open_questions || [];
    const fits = (cand && cand.length && (await fitting)) || {}, cards = Array.isArray(cand) ? cand : [], label = new Map(cards.map((c) => [c.offer_id, c.label]));
    const ready = cards.filter((c) => c.state === "forward" || c.state === "picked"), fcap = +s.forward_cap || 3, removed = +s.removed_cohosts || 0, intro = acc.length > 0 || removed > 0;
    const chooseBy = s.choose_by ? dayLong(s.choose_by) : null;
    let h, p;
    if (acc.length) { h = `You are in touch with ${pl(acc.length, "co-host", "co-hosts")}`; p = "They can now see your name and the contact details you gave. " + (mailOn() ? "" : "Pairhost sends them no email or text, and they may not see this for a while, so write to them first. ") + "Here is who they are and how to reach them."; }
    else if (s.state === "closed" && clock && clock.closed_by_owner) { [h, p] = closedByOwnerText(clock); }
    else if (s.state === "closed" && clock && clock.closed_by_pairhost) { h = "This request is closed"; p = "Pairhost closed this request, and it is no longer offered to co-hosts. Write to support@pairhost.co if you think this is a mistake."; }
    else if (s.state === "closed") { h = "This request is closed"; p = removed > 0 && s.choose_until ? `The co-host you were introduced to is no longer on Pairhost, and the time to choose another ended on ${dayLong(s.choose_until)}. You can send a new request at any time.` : s.unchosen && chooseBy ? `This request closed because no co-host was chosen by ${chooseBy}. You can send a new one whenever you like.` : !clock ? closedByOwnerText(null)[1] : +s.offered >= 6 ? "It was offered to as many co-hosts as one request can be, and none is waiting for your choice. You can send a new request at any time." : "It was offered to co-hosts who fit, and none is waiting for your choice. You can send a new request at any time."; }
    else if (removed > 0 && !ready.length) { h = removed > 1 ? "The co-hosts you chose are no longer on Pairhost" : "The co-host you chose is no longer on Pairhost"; p = s.choose_open ? "Nobody else has been introduced to you. You can choose another co-host here once one puts themselves forward." : "The time to choose has ended. You can send a new request at any time."; }
    else if (ready.length) { h = `${pl(ready.length, "co-host is", "co-hosts are")} ready for you to choose from`; p = ready.length === 1 && !intro ? "This co-host appears below without a name or contact details. Press Introduce me to share your name and contact details with them and see theirs." : "They appear below without a name or contact details. Press Introduce me on a co-host to share your name and contact details with them and see theirs. You can choose more than one."; }
    else if (s.open_offers > 0) { h = `Offered to ${s.open_offers} co-host${s.open_offers === 1 ? "" : "s"}`; p = "Co-hosts who fit your request can see it now, without your name or contact details. They can put themselves forward, and each one who does appears here as a card. No co-host gets your name or contact details unless you choose them."; }
    else if (s.offered > 0) { h = "Still open"; p = "No co-host is waiting for your choice right now. Your request stays open and is offered to co-hosts who fit as they join."; }
    else if (s.fit_count === 0) [h, p] = noFitText(s, clock && clock.region_counts);
    else { h = justSaved ? "Request saved" : "Your request is saved"; p = justSaved ? "Pairhost is matching it to co-hosts now." : "Pairhost is looking for co-hosts who fit."; }
    if (s.reopened === true && !removed && !ready.length && (s.state === "new" || s.state === "offered") && !acc.length && s.fit_count !== 0) { h = "Finding another co-host"; p = "The co-host you were introduced to is no longer available. Pairhost is offering your request to other co-hosts again." + (s.open_offers > 0 ? ` It is offered to ${pl(s.open_offers, "co-host", "co-hosts")} now, without your name or contact details.` : ""); }
    const L = linkedStatus(token, viaRaw, s, { byOwner: !!(clock && clock.closed_by_owner), ready, intro, justSaved, wrap }); if (L) { h = L.h || h; p = L.p || p; if (L.name) label.delete(L.offerId); }   // sent through a co-host's link
    const saySaved = !(L && L.only) && !/without your name or contact details/.test(p);
    const savedNote = !justSaved || !saySaved || intro ? null : fillLater(el("div", { class: "just-saved", role: "status" },
      el("p", { style: "margin:0 0 10px" }, "Co-hosts who fit are offered it without your name or contact details. When one puts themselves forward, a card for them appears on this page. No co-host gets your name or contact details unless you choose them.")));
    const line = (k, v) => v ? el("div", { class: "kv" }, el("span", {}, k), el("b", {}, v)) : null;
    const who = (c) => el("div", { class: "card who-card", "data-offer": c.offer_id }, el("div", { class: "me-hd" }, el("div", { class: "avatar", "aria-hidden": "true" }, String(c.name || c.business_name || "C").trim().charAt(0).toUpperCase()),
        el("div", {}, label.get(c.offer_id) ? el("p", { class: "fine", style: "margin:0" }, "Co-host " + label.get(c.offer_id)) : null, el("h3", { tabindex: "-1", translate: c.name ? "no" : null }, c.name || "Your co-host"), c.business_name && c.business_name !== c.name ? el("p", { style: "margin:0", translate: "no" }, c.business_name) : null, c.place ? el("p", { class: "fine", style: "margin:0" }, c.place) : null)),
      el("div", { class: "who-lines" },
        c.email ? el("p", {}, el("span", {}, "Email"), el("a", { href: mailTo(c.email) }, c.email)) : null,
        c.phone ? el("p", {}, el("span", {}, "Phone"), el("a", { href: `tel:${c.phone}` }, c.phone)) : null,
        c.website ? el("p", {}, el("span", {}, "Website"), el("a", { href: /^https?:/.test(c.website) ? c.website : "https://" + c.website, target: "_blank", rel: "noopener" }, c.website)) : null),
      sayBlock(c.lines, "They say"),
      c.note ? el("blockquote", { class: "cand-note" }, el("span", { class: "fine" }, "Their note"), el("p", { translate: "no" }, c.note)) : null,
      el("div", { class: "before-agree" }, el("h4", {}, "Before you agree, ask about"),
        el("ul", {}, ["What the fee includes, and when you pay it", "What a percentage fee is counted on, and what costs extra", "Who answers guest messages and who arranges cleaning", "Who holds the keys and access codes", "What insurance covers the home and the co-host's work", "How either of you can end the arrangement", "References from owners they work with, and speak to them"].map((t) => el("li", {}, t)))));
    const goneCard = () => el("div", { class: "card who-card gone" }, el("div", { class: "me-hd" }, el("div", { class: "avatar", "aria-hidden": "true" }, "?"), el("div", {}, el("h3", { tabindex: "-1" }, "A co-host you chose"), el("p", { style: "margin:0" }, "This co-host is no longer on Pairhost."))));
    const closedNow = s.state === "closed" && !acc.length;
    const steps = closedNow ? (s.offered > 0 ? ["Saved", "Offered", "Closed"] : ["Saved", "Closed"]) : ["Saved", "Offered", "Co-hosts ready", "Introduced"];
    const reached = acc.length ? 4 : closedNow ? steps.length : ready.length ? 3 : (s.open_offers > 0 || s.offered > 0) ? 2 : 1;
    const tl = el("ol", { class: "rtl" + (closedNow ? " closed" : ""), style: `--steps:${steps.length}`, "aria-label": "Progress of your request" },
      steps.map((t, i) => { const last = i === steps.length - 1, done = i < reached - 1 || (acc.length && last), cur = i === reached - 1 && !(acc.length && last);
        return el("li", { class: done ? "done" : cur ? "cur" : "", "aria-current": cur ? "step" : null }, el("span", { class: "dot", "aria-hidden": "true" }, done ? "\u2713" : String(i + 1)), el("span", {}, t, el("span", { class: "sr-only" }, done ? ": done" : cur ? ": now" : ": not yet"))); }));
    const feeText = (f) => { if (!f || f.model === "quote" || (f.low == null && f.high == null)) return "Quotes after seeing the home"; const lo = f.low == null ? f.high : f.low, hi = f.high == null ? f.low : f.high, r = (v) => (Math.round(+v * 10) / 10).toLocaleString((globalThis.PH_LOCALE || "en-US")), span = +lo === +hi ? r(lo) : `${r(lo)} to ${r(hi)}`;
      return f.model === "percentage" ? `${span} percent of revenue` : f.model === "flat" && f.currency ? (f.basis === "booking" ? `${f.currency} ${span} a booking` : `${f.currency} ${span} a month`) : "Quotes after seeing the home"; };
    const worksText = (c) => c.work === "remote" ? "Remote" : c.work === "both" ? `On site in ${c.region || "their area"}, and remote` : `On site in ${c.region || "their area"}`;
    const alsoText = (c) => { const all = c.help || []; return !all.length ? "Nothing else listed" : all.length > 6 ? `${all.slice(0, 6).join(", ")}, and ${all.length - 6} more` : all.join(", "); };
    const yearsText = (c) => c.years == null ? "" : +c.years === 0 ? "Less than a year" : pl(c.years, "year", "years");
    const homesText = (c) => c.homes == null ? "" : +c.homes === 0 ? "None yet" : pl(c.homes, "home", "homes");
    const showCovers = cards.some((c) => c.covers && c.covers.length), anyReviews = ready.some((c) => c.reviews);
    const untilDay = s.choose_until ? dayLong(s.choose_until) : null, lastDay = (iso, day) => under24(iso) ? `${localMoment(iso)}, your time` : day, byWhen = lastDay(s.choose_by, chooseBy), untilWhen = lastDay(s.choose_until, untilDay);   // one deadline: in the last 24 hours the local closing time, never a date that has passed for the reader
    const fact = (k, v) => el("div", { class: "fact" }, el("dt", {}, k), el("dd", {}, v));
    const fitRows = [["Your booking sites", sitesText], ["Languages", (f) => (f.languages || []).map(langName).filter(Boolean).join(", ")], ["Daytime at your home, 8:00 to 20:00", hoursText]].filter(([, say]) => ready.some((c) => say(fits[c.offer_id] || {})));
    const showBasis = ready.some((c) => priced(c.fee)), showSum = ready.some((c) => basisSaid(c.fee).sum);
    const basisCell = (f) => { const b = basisSaid(f); return !b.on ? "" : !b.sum ? b.on : [el("span", {}, b.on), el("span", { class: "fine fee-sum" }, b.sum)]; };
    const money = (c) => { const fee = feeText(c.fee), q = fee === "Quotes after seeing the home"; return [["Fee", fee], showBasis ? ["Counted on", q ? "With the quote" : basisCell(c.fee) || "Not given"] : null, showBasis ? ["Costs extra", q ? "With the quote" : extrasSaid(c.fee.extras)] : null].filter(Boolean); };   // a quote fee: the other two come with it
    const others = (c) => [showCovers ? ["Covers what you asked for", (c.covers || []).join(", ") || "None"] : null, ["Also offers", alsoText(c)], ["Works", worksText(c)], ...fitRows.map(([k, say]) => [k, say(fits[c.offer_id] || {}) || "Not given"]), ["Experience", yearsText(c) || "Not given"], ["Homes run now", homesText(c) || "Not given"],
      anyReviews ? ["Pairhost reviews", c.reviews ? `${(+c.reviews.average).toLocaleString((globalThis.PH_LOCALE || "en-US"), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} average from ${pl(c.reviews.count, "review", "reviews")}` : "No reviews yet"] : null].filter(Boolean);
    const sets = ready.map(others), same = (sets[0] || []).map(([, v], i) => sets.length > 1 && sets.every((x) => x[i][1] === v));
    const candFacts = (c) => [...money(c), ...others(c).filter((_, i) => !same[i])];
    const nFacts = ready.length ? candFacts(ready[0]).length : 0;
    const shared = (sets[0] || []).filter((_, i) => same[i]);
    const sameOne = (tag, [k, v]) => el(tag, { class: "same" }, el("span", { class: "same-k" }, k), " ", el("span", { class: "same-v" }, v));
    const sameLine = !shared.length ? null : el(shared.length > 1 ? "div" : "p", { class: "same-line" }, el("b", {}, ready.length === 2 ? "Both:" : "All three:"), " ",   // more than one fact: one per line
      shared.length > 1 ? el("ul", { class: "same-list" }, shared.map((x) => sameOne("li", x))) : sameOne("span", shared[0]));
    const candCard = (c) => {
      const picked = c.state === "picked", name = L && L.name && c.offer_id === L.offerId ? L.name : `Co-host ${c.label}`;
      const card = el("li", { class: "cand", "data-offer": c.offer_id },
        el("div", { class: "cand-hd" }, el("h3", { tabindex: "-1", translate: L && L.name && c.offer_id === L.offerId ? "no" : null }, name), picked ? el("span", { class: "chip" }, "Waiting for them to confirm") : null),
        el("dl", { class: "cand-facts" }, candFacts(c).map(([k, v]) => fact(k, v))),
        el("div", { class: "cand-more" },
          sayBlock(c.lines, "They say"),
          c.lapsed ? el("p", { class: "fine cand-lapse", style: "text-align:left;margin:12px 0 0" }, "This co-host did not confirm in time. You can choose them again, or choose another.") : null,
          picked ? el("p", { class: "fine", style: "text-align:left;margin:12px 0 0" }, `You chose ${name}. They have until ${dayLong(c.confirm_by)} to confirm, and then you will see how to reach each other.`) : null));
      if (picked) return card;
      const open = el("button", { class: "btn primary", type: "button", "aria-label": `Introduce me to ${name}`, onclick: () => {
        const sec = card.closest(".choose"), other = sec && sec.querySelector(".pick-confirm");
        if (other) { if (other.querySelector(".is-loading")) return; other.querySelector(".pc-no").click(); }
        const shut = () => { panel.remove(); card.classList.remove("picking"); open.hidden = false; };
        const err = el("p", { class: "inline-msg err form-msg", role: "alert", hidden: true });
        const yes = el("button", { class: "btn primary", type: "button", onclick: async () => { yes.disabled = true; no.disabled = true; yes.classList.add("is-loading"); err.hidden = true;
          { const off = offlineMsg(); if (off) { yes.disabled = false; no.disabled = false; yes.classList.remove("is-loading"); refocus(yes); err.textContent = off; err.hidden = false; return; } }
          const { error } = await onceMore(() => sb.rpc("lead_pick", { p_token: token, p_offer_id: c.offer_id }), undefined, mark(yes));
          if (error) { yes.disabled = false; no.disabled = false; yes.classList.remove("is-loading"); refocus(yes); let m = String(error.message || "");
            if (/Link not found/.test(m)) { const { data: still } = await sb.rpc("lead_status", { p_token: token }); if (still) m = "no longer available"; }
            if (/no longer available/.test(m) || noAnswer(error)) setTimeout(() => { if (yes.disabled || !document.body.contains(panel)) return; const at = panel.contains(document.activeElement); shut(); if (at) open.focus(); refreshNow(); }, 3000);
            err.textContent = /Link not found/.test(m) ? "We could not find that request. Check the link you saved." : /no longer available/.test(m) ? `${name} is no longer available. Nothing was shared.`
            : /time to choose has ended/.test(m) ? "The time to choose has ended for this request." : actErr(error); err.hidden = false; return; }
          track("lead_picked"); afterChange(token, wrap, { done: panel, focus: (w) => w.querySelector(`.who-card[data-offer="${CSS.escape(c.offer_id)}"] h3`) }); } }, "Yes, introduce me");
        const no = el("button", { class: "btn pc-no", type: "button", onclick: () => { shut(); open.focus(); } }, "Not now");
        const panel = el("div", { class: "pick-confirm", role: "group", "aria-labelledby": "pc-" + c.offer_id, tabindex: "-1" },
          el("p", { class: "pc-hd", id: "pc-" + c.offer_id }, `Introduce yourself to ${name}?`),
          el("p", {}, el("b", {}, `${name} will see: `), "your name, the contact details you gave, your listing link, your note and your town."),
          el("p", {}, el("b", {}, "You will see: "), "their name, their business name and their email, and their phone and website if they gave them."),
          el("p", {}, el("b", {}, "It is free for you.")),
          el("p", { class: "fine", style: "text-align:left" }, acc.length + 1 >= fcap ? "This is the last introduction on this request." : untilDay ? `You can still choose another co-host until ${untilWhen}.` : "You can still choose another co-host for 14 days after this."),
          err, el("div", { class: "row-btns" }, yes, no));
        const list = card.parentElement, beside = typeof getComputedStyle === "function" && !!list && String(getComputedStyle(list).gridTemplateColumns || "").trim().split(/\s+/).length > 1;
        open.hidden = true; card.classList.add("picking"); (beside ? sec.querySelector(".pick-slot") : open.closest(".cand-act")).append(panel); panel.focus(); panel.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" }); } }, "Introduce me");
      card.append(el("div", { class: "cand-act" }, open));
      return card;
    };
    const full = ready.length + acc.length >= fcap, allChosen = acc.length >= fcap && !ready.length;
    const more = s.more_possible != null ? s.more_possible === true : !full && s.choose_open === true;
    const held = !!(L && L.only && (L.top || ready.length || intro));   // sent through a co-host's link: nobody else can come forward until the owner asks for others
    const clockBox = allChosen ? null : clockNote(viaRaw && viaRaw.state === "gone" ? { ...s, open_offers: +viaRaw.others_open || 0 } : L && L.only && viaRaw.can_open ? { ...s, only_linked: true } : s, clock, ready.length + acc.length, fcap, intro, ready.length, more && !held);
    if (ready.length > 1) wrap.classList.add("status-wide");
    const head = chooseHead(intro, ready.length, s.choose_open === true, more && !held && !(!intro && L && L.none && s.fit_count != null), untilDay, untilWhen, +s.passed > 0);   // nobody else fits: no line about more to come. Someone passed: they may have come forward and withdrawn, so this card is not called the first
    const choose = allChosen ? el("p", { class: "lead-sm all-chosen" }, `You chose all ${fcap === 3 ? "three" : fcap} co-hosts who put themselves forward.`) : !(ready.length || (intro && (s.choose_open || untilDay))) ? null : el("section", { class: "choose" + (ready.length > 1 ? " wide" : ""), "aria-labelledby": "choose-h" },
      el("h2", { id: "choose-h" }, head[0]),
      head[1] || (intro && ready.length && s.choose_open && chooseBy) ? el("p", { class: "lead-sm" }, head[1] || `Choose by ${byWhen}.`) : null,
      !intro && !full && chooseBy && s.choose_open ? el("p", { class: "lead-sm choose-by" }, el("b", {}, `Choose by ${byWhen}.`), " After that this request closes.") : null,
      ready.length ? el("p", { class: "fine trust-line", style: "text-align:left;margin:0 0 4px" }, "Pairhost approved each of these profiles before offering them your request. Experience, homes, fees and the lines under \"They say\" are what each co-host entered, with fees rounded.") : null,
      intro && s.choose_open && !ready.length ? (L && L.inside && L.box) || el("p", { class: "fine", style: "text-align:left" }, (L && L.none) || "No other co-host is waiting for your choice.") : null,
      showSum ? el("p", { class: "fine fee-example", style: "text-align:left;margin:0 0 8px" }, "The example sum is not your income or a promise. Every card uses the same made-up booking: the guest pays 1,000, the booking site keeps 150 and cleaning is 100.") : null,
      sameLine,
      ready.length ? el("ul", { class: "cand-list", style: `--n:${ready.length};--nf:${nFacts};--rows:${nFacts + 3}`, "aria-label": intro ? "Other co-hosts you can choose" : "Co-hosts you can choose from" }, ready.map(candCard)) : null,
      el("div", { class: "pick-slot" }),
      anyReviews ? el("p", { class: "fine", style: "text-align:left;margin:10px 0 0" }, "Reviews come from owners who were introduced through Pairhost and said they hired the co-host.") : null);
    if (L && (L.only || L.none) && ready.length === 1 && !intro && choose) choose.querySelector("h2").textContent = L.name ? `${L.name}'s card` : "Their card";   // 0074: one card, nothing to compare
    const narrowNote = !(s.no_fit === "help" && !acc.length && !s.offered && /Full management/.test(s.job || "")) ? null : (() => {
      const draft = () => { const parts = String(s.place || "").split(","); const region = parts.length > 1 ? parts.pop().trim() : ""; const town = parts.join(",").trim();
        STORE.tab.set("ph_request_draft", JSON.stringify({ country: s.country || "", region, place: town || String(s.place || ""), bedrooms: s.bedrooms == null ? "" : String(s.bedrooms), status: { listed: "Listed", new: "Not listed yet" }[s.listed] || "", help_mode: s.help_mode || "", start: s.start_when || "", job: [] })); go("/request"); };
      return el("div", { class: "note", role: "note" }, el("p", { style: "margin:0 0 10px" }, "Asking for specific help instead of full management may fit more co-hosts."),
        el("button", { class: "btn primary", type: "button", onclick: draft }, "Ask for specific help instead"));
    })();
    const openRemote = openToRemoteBlock(token, s, intro || ready.length >= fcap, wrap);   // after the cards once there is one to choose
    const answeredNote = answered ? fillLater(el("div", { class: "inline-msg ok answered-note", role: "status", tabindex: "-1" }, el("b", {}, "Answer sent. "), `You answered "${answered.q}" with "${answered.a}". ${acc.length ? "The co-host sees your answer on their copy of the request." : "The co-host sees your answer on their copy of the request, still without your name or contact details."}`)) : null;
    const repeatBox = !repeatNote ? null : fillLater(el("div", { class: "note saved-note", role: "status" }, el("p", { style: "margin:0" }, typeof repeatNote === "string" ? repeatNote : (repeatNote.text || REPEAT_SAME)), repeatNote.items ? el("ul", { class: "changed-list", style: "margin:8px 0 0;padding-left:20px;text-align:left" }, repeatNote.items.map((x) => el("li", {}, x[0].toUpperCase() + x.slice(1)))) : null));
    const dueAt = intro ? s.choose_until : s.choose_by, remindOk = !dueAt || Date.parse(dueAt) - nowMs() >= 864e5;   // the reminder rings 24 hours from now: not offered when choosing closes before that
    const keepFirst = justSaved && !closedNow && (!!STORE.app || (!ready.length && !intro));
    const nobody = s.fit_count === 0 && !s.offered && !s.open_offers && s.state !== "closed" && !intro && !ready.length && !(L && (L.h || L.top));
    wrap.append(el("div", {}, repeatBox, el("header", { class: "status-hd" }, el("h1", {}, h), el("p", { class: "lead" }, p), /You can send a new/.test(p) ? el("p", { "data-new-request": "" }, el("a", { class: "btn", href: "/request" }, "Send a new request")) : null), keepFirst || nobody ? keepRequestBlock(token, justSaved, remindOk) : null, nobody ? narrowNote || openRemote || shareWithCohostBlock(s) : null, tl, nobody ? null : savedNote, clockBox, L && L.top ? L.box : null, nobody ? null : narrowNote, ready.length || nobody ? null : openRemote, !nobody && s.fit_count === 0 && !s.offered && s.state !== "closed" && !intro ? shareWithCohostBlock(s) : null, justSaved && !closedNow && !keepFirst ? keepRequestBlock(token, true, remindOk) : null, answeredNote,
      acc.length || removed ? el("h2", {}, acc.length + removed > 1 ? "Your co-hosts" : "Your co-host") : null, ...acc.map(who), ...Array.from({ length: removed }, goneCard), choose, ownerNotice(s, token, held), L && !L.top && !L.inside ? L.box : null, ready.length ? openRemote : null,
      ...(due || []).map((d) => reviewAfterMatch(token, d, wrap)),
      oq.length ? el("div", { style: "margin-top:14px" }, el("h2", {}, oq.length > 1 ? "Co-hosts asked you questions" : "A co-host asked you a question"), el("p", { class: "fine", style: "text-align:left;margin:0 0 8px" }, "Pick an answer. Co-hosts see who you are only if you choose them."),
        ...oq.map((q) => { const box = answerBox(q.question, async (txt, press) => { const { error } = await onceMore(() => sb.rpc("lead_status_answer", { p_token: token, p_offer_id: q.id, p_text: txt }),
          async () => { const { data: x } = await sb.rpc("lead_status", { p_token: token }); return !x ? null : (x.open_questions || []).some((y) => y.id === q.id) ? false : +x.answered > +s.answered ? true : null; }, press); if (error) throw error; afterChange(token, wrap, { answered: { q: q.question, a: txt }, done: box, focus: (w) => w.querySelector(".answered-note") }); }, q.choices); return box; })) : null,
      justSaved || closedNow || nobody ? null : keepRequestBlock(token, false, remindOk && (!intro || (!!s.choose_open && !allChosen))),
      el("div", { class: "card req-summary" }, el("h2", {}, "Your request"),
        line("Where", s.country && s.country !== "United States" ? `${where}, ${s.country}` : where), line("Help", cap(s.job)), line("On site or remote", mode), line("Home", cap(s.home_type)), line("Bedrooms", s.bedrooms == null ? "" : s.bedrooms === 0 ? "Studio" : String(s.bedrooms)), line("Bathrooms", s.bathrooms == null ? "" : String(+s.bathrooms)), line("Sleeps", s.sleeps == null ? "" : String(s.sleeps)),
        line("Features", (s.features || []).map(cap).join(", ")), line("Listed yet", { listed: "Already listed", new: "Not listed yet" }[s.listed] || ""), line("Rating", cap(s.rating_band)), line("Wants to start", cap(s.start_when)),
        s.note ? el("div", { class: "kv kv-note" }, el("span", {}, "Your note"), el("b", { dir: "auto", translate: "no" }, s.note)) : null, line("Sent", sent)),
      closeRequestBlock(token, s, wrap),
      S.user ? el("p", {}, el("a", { class: "btn", href: "/me" }, "Your dashboard")) : null));
    if (s.state !== "closed" && (!acc.length || s.choose_open)) {
      const sig = (x) => x ? [x.state, x.reopened === true, x.open_offers, x.offered, x.fit_count, x.no_fit, x.passed, x.forward, x.picked, x.chosen, x.lapsed, x.removed_cohosts, x.choose_by, under24(x.choose_by), under24(x.choose_until), (x.accepted_cohosts || []).length, (x.open_questions || []).length].join("|") : "";
      const first = sig(s), t0 = Date.now(), undecided = !(s.offered > 0 || s.open_offers > 0 || s.fit_count === 0);
      let bad = 0; const quiet = (on) => { let n = wrap.querySelector(".poll-note"); if (!on) return void (n && n.remove()); if (!n) { n = el("p", { class: "fine poll-note", role: "status", style: "text-align:left;margin:0 0 10px" }, "Could not refresh. Trying again."); wrap.insertBefore(n, wrap.children[1] || null); } };
      const shown = (n) => { const c = n.cloneNode(true); c.querySelectorAll(".poll-note, .field-err").forEach((x) => x.remove()); return c.textContent; };
      const swap = async () => { const w = await viewRequest(token, undefined, repeatNote, deadline); if (!document.body.contains(wrap) || busy()) return; if (w.querySelector("[data-load-error]")) return void (bad++, quiet(true));
        globalThis.PHI18N?.apply?.(w);   // both sides in the reader's language before they are compared
        if (shown(w) === shown(wrap)) return;   // nothing changed: the page, the focus and any selected text stay as they are
        const at = document.activeElement, held = at && wrap.contains(at) ? { offer: at.closest("[data-offer]")?.getAttribute("data-offer"), tag: at.tagName, text: at.textContent } : null;
        for (const c of [".keep-more", ".nc-fold"]) if (wrap.querySelector(c + "[open]")) { const d = w.querySelector(c); if (d) d.open = true; }
        const y = scrollY; wrap.replaceWith(w); scrollTo(0, y);
        if (held) { const scope = held.offer ? w.querySelector(`[data-offer="${CSS.escape(held.offer)}"]`) : w; let to = scope && [...scope.querySelectorAll(held.tag)].find((x) => x.textContent === held.text); if (!to) { to = w.querySelector("h1"); if (to) to.tabIndex = -1; } if (to) to.focus({ preventScroll: true }); }
        sayLive(w.querySelector("h1")?.textContent || ""); };
      const told = messageHold(wrap);
      const busy = () => document.hidden || !!wrap.querySelector(".pick-confirm, button.is-loading, button[aria-busy=true]") || unsentWork(wrap) || told() || wrap.contains(document.activeElement) && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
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
    return el("div", { class: "wrap board" }, el("header", { class: "pricing-hd" }, el("p", { class: "eyebrow" }, "Pricing"), el("h1", { "data-page-h1": "" }, "Pricing"),
      el("p", { class: "lead" }, "Free to join. Owners never pay. Co-hosts pay per request they are chosen for; during prelaunch every request is free and the price will be published before any charge.")),
      costsGrid(),
      el("div", { class: "founding" }, el("div", { class: "ic" }, ico("star")), el("div", {}, el("h2", {}, "Founding co-hosts"), el("p", {}, "There are 10 founding places per market (a state or region of a country, and one pool for remote co-hosts), 100 in all. A founding co-host joins with a founding code and, for 12 months, pays nothing when an owner chooses them. The 12 months count from the day Pairhost starts charging or, if later, the day their profile is first approved. Pairhost offers a request to up to three co-hosts at a time. Among co-hosts who fit, it picks founding co-hosts first, for 12 months after their profile is first approved. A request sent through a co-host's own link goes to that co-host first."))),
      el("div", { class: "doc", style: "max-width:720px;margin:56px auto 0" }, el("h2", {}, "Owners"), el("p", {}, "Asking for a co-host is free, and so is everything else on Pairhost for owners. Pairhost takes no share of what you agree with your co-host."),
      el("h2", {}, "Co-hosts"), el("p", {}, "Joining is free. Pairhost earns when an owner chooses a co-host. During prelaunch, being chosen costs nothing. Before any charge starts, the price per request chosen will be published on this page. An owner's request that comes through your own request link stays free for you after charging starts."),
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
  const RESET_BOX = false;
  function resetRequestsSection() {
    const cfg = window.SH_CONFIG || {};
    const email = el("input", { type: "email", name: "email", required: true, autocomplete: "off", "aria-label": "Account email", placeholder: "Account email", style: "min-width:240px;flex:1" });
    const btn = el("button", { class: "btn primary", type: "submit" }, "Set temporary password");
    const out = el("div", {}), old = el("div", {});
    const say = (t) => out.replaceChildren(el("p", { class: "fine", style: "text-align:left", role: "status" }, t));
    const form = el("form", { class: "form", style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center", onsubmit: async (e) => {
      e.preventDefault(); const to = String(email.value || "").trim().toLowerCase(); if (!to || btn.disabled) return;
      btn.disabled = true; out.replaceChildren();
      try {
        const { data: { session } } = await sb.auth.getSession();
        const resp = await timedFetch(`${cfg.supabaseUrl}/functions/v1/admin-reset-password`, { method: "POST", headers: { "Content-Type": "application/json", apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ email: to }) });
        const d = await resp.json().catch(() => ({})); if (!resp.ok) throw new Error(d.error || "Could not reset");
        if (d.no_account) { btn.disabled = false; say("No account with this email."); return; }
        out.replaceChildren(el("div", { class: "note" }, el("p", {}, `Shown once. Reply to ${to} with it. They choose a new password at the next sign-in.`), el("code", { style: "font-size:20px;letter-spacing:1px;user-select:all" }, d.password),
          el("div", { class: "row-btns" }, el("button", { class: "btn", type: "button", onclick: () => { out.replaceChildren(); email.value = ""; btn.disabled = false; load(); } }, "Done"))));
      } catch (err) { btn.disabled = false; toast(plainErr(err), "err"); }
    } }, email, btn);
    const load = () => sb.rpc("admin_reset_requests", { p_include_test: !!cfg.staging }).then(({ data, error }) => {
      if (error) return old.replaceChildren(el("p", { class: "fine", style: "text-align:left" }, "Could not load reset requests: " + plainErr(error)));
      const rows = data || [];
      old.replaceChildren(...(rows.length ? [el("p", { class: "fine", style: "text-align:left;margin:12px 0 4px" }, "Asked from the older app:"), el("div", { class: "posts" }, rows.map((r) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, r.email), el("span", { class: "m" }, ago(r.created_at))),
        el("div", { class: "row-btns" }, el("button", { class: "btn", type: "button", onclick: () => { email.value = r.email; email.focus(); } }, "Use this email")))))] : []));
    });
    if (sb) load();
    return el("div", { class: "dash-sec", id: "admin-reset" }, el("div", { class: "results-hd" }, el("h2", {}, "Password reset")),
      el("p", { class: "fine", style: "text-align:left" }, "Only after the person wrote to support@pairhost.co from this email. Reply to that email with the password."), form, out, old);
  }
  function answerBox(question, submit, choices) {
    if (Array.isArray(choices) && choices.length) {
      const box = el("div", { class: "card", style: "padding:12px;margin:8px 0" }), qid = "aq" + (++GROUP_N);
      const btns = choices.map((c) => el("button", { type: "button", class: "btn", onclick: async (e) => { const b = e.currentTarget; btns.forEach((x) => (x.disabled = true)); b.classList.add("is-loading"); cardMsg(box, ""); try { await submit(c, mark(b)); } catch (err) { b.classList.remove("is-loading"); btns.forEach((x) => (x.disabled = false)); cardMsg(box, actErr(err), "err"); } } }, c));
      box.append(el("p", { style: "margin:0 0 8px", id: qid }, el("b", {}, "Question: "), question), el("div", { style: "display:flex;gap:6px;flex-wrap:wrap", role: "group", "aria-labelledby": qid }, btns));
      return box;
    }
    const qid = "aq" + (++GROUP_N), ta = el("textarea", { rows: 2, maxlength: 200, placeholder: "A short answer", "aria-label": "Your answer", "aria-describedby": qid, style: "width:100%;font:inherit;padding:10px;border:1px solid var(--line);border-radius:10px" }); const btn = el("button", { class: "btn primary", type: "submit" }, "Send answer");
    const f = el("form", { class: "card", style: "padding:12px;margin:8px 0", onsubmit: async (e) => { e.preventDefault(); if (ta.value.trim().length < 2) return cardMsg(f, "Write an answer first.", "err"); btn.disabled = true; btn.classList.add("is-loading"); cardMsg(f, ""); try { await submit(ta.value.trim(), mark(btn)); } catch (err) { btn.disabled = false; btn.classList.remove("is-loading"); cardMsg(f, actErr(err), "err"); } } },
      el("p", { style: "margin:0 0 8px", id: qid }, el("b", {}, "Question: "), question), ta, el("div", { style: "margin-top:8px" }, btn));
    return f;
  }
  function reviewAfterMatch(token, d, host) {
    let hired = null, stars = 0;
    const ta = el("textarea", { name: "body", maxlength: 600, minlength: 10, placeholder: "One sentence on what it was like.", "aria-label": "Your sentence" }), taBox = el("label", { style: "display:block" }, "Your sentence", ta);
    const more = el("div", { hidden: true });
    const btn = el("button", { class: "btn primary", type: "submit" }, "Send my review"), err = formErr();
    const hb = [["Yes, I hired them", true], ["No, I did not", false]].map(([t, v]) => el("button", { type: "button", class: "btn", "aria-pressed": "false", onclick: (e) => { hired = v; hb.forEach((x) => x.setAttribute("aria-pressed", String(x === e.currentTarget))); more.hidden = !v; } }, t));
    const sb5 = [1, 2, 3, 4, 5].map((n) => el("button", { type: "button", class: "btn", "aria-label": `${n} star${n > 1 ? "s" : ""}`, "aria-pressed": "false", onclick: () => { stars = n; sb5.forEach((x, i) => { x.setAttribute("aria-pressed", String(i === n - 1)); x.textContent = i < n ? "★" : "☆"; }); } }, "☆"));
    more.append(el("div", { style: "display:flex;gap:6px;margin:8px 0", role: "group", "aria-label": "Stars" }, ...sb5), taBox);
    const f = el("form", { class: "card", style: "padding:14px;margin:12px 0", onsubmit: async (e) => {
      e.preventDefault(); showErr(err, ""); if (hired === null) return showErrLater(err, "Choose yes or no first.");
      if (hired && !stars) return showErrLater(err, "Choose 1 to 5 stars.");
      if (hired && ta.value.trim().length < 10) return showErrLater(err, "Write a sentence first.");
      btn.disabled = true; btn.classList.add("is-loading");
      const { error } = await onceMore(() => sb.rpc("lead_submit_review", { p_token: token, p_offer_id: d.offer_id, p_hired: hired, p_rating: hired ? stars : null, p_body: hired ? ta.value : null }),
        async () => { const { data: left } = await sb.rpc("lead_review_due", { p_token: token }); return Array.isArray(left) ? !left.some((x) => x.offer_id === d.offer_id) : null; }, mark(btn));
      btn.classList.remove("is-loading");
      if (error) { btn.disabled = false; return showErrLater(err, leadErr(error)); }
      track("review", { hired }); const thanks = el("p", { style: "margin:0", tabindex: "-1" }, hired ? `Thanks. Your review of ${d.business_name} is saved with Pairhost. Your star rating counts in the average that owners see on this co-host's card. Your sentence is not published, and your review can change which requests they are offered.` : "Thanks. We noted that you did not hire them."); f.replaceChildren(thanks); thanks.focus();
    } },
      el("h3", { style: "margin:0 0 4px", "aria-level": "2" }, `Did you hire ${d.business_name}?`), el("p", { class: "fine", style: "text-align:left;margin:0 0 8px" }, "It has been two weeks since you were introduced. One question, and only you can answer it. If you hired them, your star rating counts in the average that owners see on their card."),
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, ...hb), more, el("div", { style: "margin-top:10px" }, btn), err);
    return f;
  }
  async function callGrade(body) {
    const cfg = window.SH_CONFIG || {}, ac = new AbortController(); let slow = false; const to = setTimeout(() => { slow = true; ac.abort(); }, 25000);
    try { const r = await timedFetch(`${cfg.supabaseUrl}/functions/v1/grade-listing`, { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json", apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` }, body: JSON.stringify(body) }); const d = await r.json().catch(() => ({}));
      const e = d && d.error, ours = r.status >= 500 || r.status === 429 || !!(e && errKind(e)); return { http: r.status, ...d, ...(e ? { error: plainErr(e) } : r.status >= 500 ? { error: MSG.fail } : {}), ours }; }
    catch (e) { return { status: "error", ours: true, error: slow ? "The check is taking longer than expected. Try again in a minute." : "We could not reach the listing check. Check your connection and try again." }; }
    finally { clearTimeout(to); }
  }
  function startRequest(url, bedrooms) {
    try { const d = JSON.parse(STORE.tab.get("ph_request_draft") || "{}") || {}; if (d.link || d.place) return;
      Object.assign(d, { link: url, status: "Listed" }, bedrooms != null ? { bedrooms: String(Math.min(10, bedrooms)) } : null); STORE.tab.set("ph_request_draft", JSON.stringify(d)); } catch (_) {}
  }
  function viewCheck() {
    setMeta("Check your Airbnb or Vrbo listing, free · Pairhost", "Paste your public Airbnb or Vrbo link and get a score for the title, photos, reviews and amenities, with what to fix first. Free, no account.", "/check");
    funnel("check_view");
    const qs = new URLSearchParams(location.search);
    const gl = el("input", { type: "url", name: "listing", placeholder: "https://www.airbnb.com/rooms/…", inputmode: "url", autocomplete: "off", "aria-label": "Airbnb or Vrbo listing link" });
    const gout = el("div", { "aria-live": "polite", class: "grade-out" });
    const gbtn = el("button", { class: "btn primary lg", type: "submit" }, "Check my listing");
    const PLAT = { airbnb: "Airbnb", vrbo: "Vrbo" };
    const ENGLISH_PAGES = /^(united states|usa|us|united kingdom|canada|australia|new zealand|ireland)$/i;
    const gradeCard = (p, f) => el("div", { class: "grade-card" + (p.score == null ? " unread" : "") },
      el("div", { class: "grade-card-hd" }, el("h3", {}, p.label), p.score == null ? el("span", { class: "grade-chip na" }, "Could not read") : el("span", { class: "grade-chip g-" + p.grade }, p.grade, el("small", {}, ` ${p.score}/100`))),
      p.facts.length ? el("ul", { class: "grade-facts" }, p.facts.map((x) => el("li", {}, x))) : null,
      p.unread.length ? el("p", { class: "fine grade-unread" }, "Could not read: " + p.unread.join(", ") + (p.score == null ? ". Not scored, not guessed." : ".")) : null,
      p.key === "reviews" && f.rating != null && f.rating < 4.8 ? el("p", { class: "grade-flag" }, "Flagged: rating under 4.8") : null,
      p.key === "title" && p.score != null && p.score < 90 && !ENGLISH_PAGES.test(f.country || "") ? el("p", { class: "fine grade-unread" }, "This check looks for English feature and place words. A title in another language can score lower than it should.") : null,
      el("p", { class: "grade-fix" }, el("b", {}, "Fix: "), p.fix));
    const termsScore = (mn, cf, nr) => {
      let s = 0, max = 0; const facts = [];
      if (mn != null) { max += 50; s += mn <= 2 ? 50 : mn === 3 ? 38 : mn === 4 ? 22 : 10; facts.push(`${mn}-night minimum`); }
      if (cf != null) { facts.push(`cleaning fee ${cf}`); if (nr > 0) { max += 50; const ratio = cf / (nr * 3); s += ratio <= 0.15 ? 50 : ratio <= 0.25 ? 36 : ratio <= 0.35 ? 20 : 8; facts.push(`about ${Math.round(ratio * 100)}% of a 3-night stay`); } }
      if (!max) return null;
      const score = Math.round((s / max) * 100);
      return { score, grade: score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F", facts, fix: mn != null && mn > 2 ? "Lower your minimum stay to 2 nights outside holidays and weekends, so shorter stays can fill the gaps." : "Keep your cleaning fee under 15% of a typical 3-night stay, or fold it into the nightly rate." };
    };
    const termsForm = (onScored) => {
      const mk = (ph, label) => el("input", { type: "number", min: 0, step: 1, inputmode: "decimal", placeholder: ph, "aria-label": label });
      const mn = mk("2", "Minimum nights"), cf = mk("150", "Cleaning fee, in your listing's currency"), nr = mk("300", "Typical nightly rate, in your listing's currency");
      const val = (i) => (i.value === "" ? null : Math.max(0, Number(i.value))), err = formErr();
      return el("form", { class: "form terms-form", novalidate: true, onsubmit: (e) => {
        e.preventDefault(); showErr(err, ""); const r = termsScore(val(mn), val(cf), val(nr));
        if (!r) return showErrLater(err, "Add your minimum nights, or a cleaning fee with your nightly rate.");
        funnel("grade_terms_entered"); onScored(r);
      } }, el("p", { class: "hint", style: "margin:0" }, "Airbnb and Vrbo show these only once dates are picked. Type yours to score this part. What you type stays on your device."),
        el("div", { class: "two" }, field("Minimum nights", mn), field("Cleaning fee", cf, "In your listing's currency.")), field("Typical nightly rate", nr, "Same currency as the cleaning fee."), el("button", { class: "btn", type: "submit" }, "Score my booking terms"), err);
    };
    const showGrade = async (r, own) => {
      const f = r.facts, g = r.grade, plat = PLAT[r.platform] || "Listing";
      setMeta(g.grade ? `${g.grade} for ${f.title || "your listing"} · Pairhost listing check` : "Listing check · Pairhost", g.overall != null ? `Overall ${g.overall} out of 100 on ${g.scored_parts} of 5 parts: title, photos, reviews, amenities, booking terms. Free listing check by Pairhost.` : "Free listing check by Pairhost.", "/check");
      try { history.replaceState(null, "", `/check?l=${encodeURIComponent(r.listing_id)}`); } catch (e) {}
      const bits = [plat, (r.market && r.market.place) || f.town, f.bedrooms != null ? (f.bedrooms === 0 ? "studio" : `${f.bedrooms} bedroom${f.bedrooms === 1 ? "" : "s"}`) : null, f.sleeps ? `sleeps ${f.sleeps}` : null].filter(Boolean).join(" · ");
      const hero = el("div", { class: "grade-hero" }, el("div", { class: "grade-big g-" + (g.grade || "na"), role: "img", "aria-label": g.grade ? `Overall result ${g.grade}` : "Not scored" }, g.grade || "?"),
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
          const big = hero.querySelector(".grade-big"); if (big) { big.textContent = lt; big.className = "grade-big g-" + lt; big.setAttribute("aria-label", `Overall result ${lt}`); }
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
      const askCard = el("div", { class: "tile", style: "margin-top:16px" }, el("h3", {}, "Want a co-host to help with it?"), el("p", {}, "Ask for one, free. Co-hosts who fit are offered your request without your name or contact details. Pairhost is new, so there may be no co-host for your area yet."), el("a", { class: "btn primary", href: "/request", onclick: () => { if (own) startRequest(r.url, f.bedrooms); } }, "Find a co-host"));
      const when = r.fetched_at ? new Date(r.fetched_at).toLocaleDateString(globalThis.PH_LOCALE, { month: "short", day: "numeric", year: "numeric" }) : "";
      gout.removeAttribute("aria-live");
      gout.replaceChildren(...[hero, cards, bench, fixes, ai, el("div", { class: "grade-actions" }, share, again), el("p", { class: "fine", style: "text-align:left" }, `Read from the public ${plat} page${when ? " on " + when : ""}. Scored by Pairhost's own simple rules, not by ${plat}. Not a guarantee of bookings. Pairhost is not affiliated with Airbnb or Vrbo.`), askCard].filter(Boolean));
      announce("Your report is ready."); const head = hero.querySelector("h2"); if (head) { head.tabIndex = -1; head.focus({ preventScroll: true }); }
      setTimeout(() => gout.setAttribute("aria-live", "polite"), 100);   // back on for the next check's waiting and failure sentences
    };
    const runGrade = async (body) => {
      gbtn.disabled = true; funnel("grade_run");
      gout.replaceChildren(el("p", { class: "hint grade-wait" }, "Reading your public listing page. This takes a few seconds."));
      const res = await callGrade(body);
      gbtn.disabled = false;
      if (res.status === "ok" && res.result) { funnel("grade_ok", { platform: res.result.platform }); if (S.user && sb && res.result.url) sb.rpc("owner_track_grade", { p_url: res.result.url }).then(() => {}, () => {}); try { await showGrade(res.result, !!body.url); } catch (e) { gout.replaceChildren(el("p", { class: "hint" }, "We could not show that report. Try again in a minute.")); } return; }
      funnel("grade_fail", { reason: String(res.status || "error").slice(0, 20) });
      gout.replaceChildren(el("div", { class: "note grade-fail" }, el("p", { style: "margin:0 0 6px" }, res.error ? cleanMsg(res.error) : "We could not read that listing."), !res.ours && ["bad_link", "unreadable"].includes(res.status) ? el("span", {}, "Check that the link opens the public listing page, then try again.") : null));   // only when the link can be the cause
    };
    const gmsg = el("div", { class: "field-err", role: "alert", "aria-live": "assertive" });
    const linkProblem = (v) => {
      if (!v) return "Paste the link to your public Airbnb or Vrbo listing page.";
      let u; try { u = new URL(/^https?:\/\//i.test(v) ? v : "https://" + v); } catch (_) { return "That is not a link. Paste the full address of your listing page, starting with https://."; }
      const h = u.hostname.toLowerCase().replace(/^www\./, "");
      if (/(^|\.)abnb\.me$/.test(h) || (/airbnb\./.test(h) && /^\/h\//.test(u.pathname))) return ""; // short share link: the server follows it to the listing (v211)
      if (/airbnb\./.test(h)) return /\/rooms\/(plus\/)?\d{6,}/.test(u.pathname) ? "" : "Paste the address of one listing: it has /rooms/ followed by a number, like https://www.airbnb.com/rooms/12345678.";
      if (/(^|\.)(vrbo\.com|homeaway\.com|abritel\.fr)$/.test(h)) return /\/p?\d{4,12}(ha|vb)?(\/|$)/.test(u.pathname) ? "" : "Paste the address of one Vrbo listing: it ends in the listing number, like https://www.vrbo.com/1234567.";
      return "That does not look like an Airbnb or Vrbo listing link. Paste the address of your public listing page.";
    };
    gl.addEventListener("input", () => { if (gmsg.textContent) { gmsg.textContent = ""; gl.removeAttribute("aria-invalid"); } });
    const gform = el("form", { class: "form grade-form", novalidate: true, onsubmit: (e) => { e.preventDefault(); const v = gl.value.trim(); const bad = linkProblem(v);
        if (bad) { gmsg.textContent = bad; gl.setAttribute("aria-invalid", "true"); gl.focus(); return; } runGrade({ url: v }); } },
      field("Your Airbnb or Vrbo link", gl, "Public listing pages only, no login. Pairhost keeps the link and what it read from that public page, so the report can be opened again. Signed in, the report is also kept on your dashboard."), gmsg, gbtn,
      el("p", { class: "fine", style: "text-align:left" }, "Listed somewhere else, or not listed yet? This check reads only Airbnb and Vrbo. You can still ", el("a", { href: "/request", style: "text-decoration:underline" }, "ask for a co-host"), "."));
    const shared = !!qs.get("l"); // a shared report address: the report comes first, the form below grades another listing
    if (shared) { let tries = 0; const go = () => { if (gout.isConnected) runGrade({ l: qs.get("l") }); else if (++tries < 30) setTimeout(go, 100); }; go(); }
    return el("div", { class: "wrap board", style: "max-width:760px" }, el("header", { class: "lhead check-hd" }, el("p", { class: "eyebrow" }, "Free listing check"), el("h1", {}, "Check a listing"), el("p", { class: "sub" }, "Paste the public link to your Airbnb or Vrbo listing. You get a score for the title, photos, reviews and amenities, and what to fix first. Free, no account.")),
      ...(shared ? [gout, el("h2", { class: "grade-cost-h", style: "font-size:18px" }, "Check another listing"), gform] : [gform, gout]));
  }
  async function callFn(name, body) {
    const { data, error } = await sb.functions.invoke(name, { body });
    if (!error) return { data };
    let detail = null; try { detail = await error.context.json(); } catch (_) {}
    return { error: { status: error.context?.status, message: (detail && detail.error) || error.message } };
  }
  const deleteFailText = (e) => { const k = errKind(e && e.message);
    return k === "net" || k === "slow" ? "Pairhost did not get an answer. Your account may already be deleted. Try to sign in again. If you still can, press Delete once more." : k === "out" ? "You are not signed in any more. Your account may already be deleted. Try to sign in to check." : plainErr(e); };
  function deleteAccountDialog() {
    const inp = el("input", { placeholder: "Type DELETE", autocomplete: "off", "aria-label": "Type DELETE to confirm" }); const b = el("button", { class: "btn danger lg", disabled: true }, "Delete my account for good");
    const hint = el("p", { class: "inline-msg", role: "status", "aria-live": "polite", hidden: true });
    inp.oninput = () => { const v = inp.value.trim(); b.disabled = v !== "DELETE"; hint.hidden = !v || v === "DELETE" || "DELETE".startsWith(v.toUpperCase()) && v.length < 6;
      hint.textContent = v.toUpperCase() === "DELETE" ? "Type DELETE in capital letters." : "Type the word DELETE, in capitals, to turn on the button."; };
    const fail = el("p", { class: "inline-msg err form-msg", role: "alert", hidden: true });   // stays on screen until the next press
    const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); fail.hidden = true; if (inp.value.trim() !== "DELETE") { hint.hidden = false; hint.textContent = "Type the word DELETE, in capitals, to turn on the button."; return; } b.disabled = true; b.textContent = "Deleting…"; track("account_delete_requested"); const { error } = await callFn("delete-account", { confirm: "DELETE" }); if (error) { fail.textContent = deleteFailText(error); fail.hidden = false; b.disabled = false; b.textContent = "Delete my account for good"; return; } await endSession(); clearAccount(); dropAskDraft(); wzClear("owner"); wzClear("cohost"); closeModal(); renderHeader(); go("/"); toast("Your account is deleted. Thank you for trying Pairhost."); } },
      el("p", {}, "This cannot be undone. Type DELETE to confirm."), inp, hint, fail, b);
    openModal(el("div", {}, el("h2", {}, "Delete your account?"), el("p", { class: "lead" }, "This removes your profile and sign-in, and any messages, photos or documents saved on your account."), f));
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
    if (/^not signed in\.?$|jwt|invalid token|token is expired|refresh token|auth session missing|not authenticated|PGRST30[0-9]/i.test(m)) return "out";
    if (/^too many requests\.?$|throttl|rate limit|\b429\b/i.test(m)) return "rate";
    if (/payload too large|entity too large|request body (is )?too large|\b413\b/i.test(m)) return "big";
    if (!m || /^</.test(m) || /<\/?(html|body|head|h1|pre)\b/i.test(m) || /\[object |^undefined$|^null$|^\{.*\}$|^\[.*\]$/.test(m) || /permission denied|row-level security|violates|syntax error|does not exist|PGRST|duplicate key|invalid input syntax|internal server error|bad gateway|service unavailable|upstream (connect|request)|gateway time|unexpected token|is not defined|is not a function|cannot read prop|^error:|\bstack\b/i.test(m)) return "raw";
    return null; };
  const reportRaw = (raw) => { try { const t = cleanText(raw, 300), W = window.Sentry; if (W && W.captureMessage) W.captureMessage("customer error text: " + t, "error"); else track("client_error", { msg: t.slice(0, 200), where: "customer_error" }); } catch (_) {} };
  const cleanMsg = (text) => { const k = errKind(text); if (!k) return text; if (k === "raw") reportRaw(text); return k === "raw" ? MSG.fail : MSG[k]; };
  const AUTH_ERR = [
    [/unable to validate email address: invalid format/i, () => "That email address does not look right. Check it and try again."],
    [/you can only request this after (\d+) seconds?/i, (m) => `Please wait ${m[1]} second${m[1] === "1" ? "" : "s"}, then try again.`]
  ];
  const plainErr = (e) => { const raw = String((e && e.message) != null ? e.message : e == null ? "" : e); for (const [re, say] of AUTH_ERR) { const m = raw.match(re); if (m) return say(m); }
    const t = cleanMsg(raw); return /[.!?]$/.test(t) ? t : t + "."; };
  const LEAD_ERR = {
    "This lead is no longer open.": "This request is no longer open.", "You can send one question per lead.": "You can send one question per request.",
    "Your profile must be live to accept leads.": "Your profile must be live to put yourself forward on requests.", "That lead is no longer open to questions.": "That request is no longer open to questions.",
    "You already asked for a credit on this lead.": "You already reported this request.", "Only an accepted lead can be reported as bad.": "You can report a request only after you were introduced.",
    "Contact details are shared after you accept the lead.": "Contact details are shared when the owner chooses you.", "lead not found": "We could not find that request.",
    "This lead has passed on.": "This request is no longer open to you.",  // raised when the offer is not "offered" any more (passed, closed or past its 24 hours)
    "This request has passed on.": "This request is no longer open to you.", "This request has closed.": "This request has closed.",
    "The owner has not chosen you for this request yet.": "The owner has not chosen you for this request yet.",
    "You are not forward on this request.": "You have not put yourself forward on this request.",
    "Only a co-host who accepted your request can be reviewed.": "You can review only a co-host you were introduced to.",
    "Reviews open 14 days after a co-host accepts.": "You can write a review 14 days after the introduction.",
    "The lowest amount must be at most the highest.": "The lowest amount cannot be more than the highest amount."
  };
  const leadErr = (m) => { const t = String((m && m.message) != null ? m.message : m || ""); if (LEAD_ERR[t]) return LEAD_ERR[t];
    if (t.startsWith("You have 10 requests waiting for an owner to choose.")) return "You have 10 requests waiting for an owner to choose. Withdraw from one, or wait for an owner to decide, before you put yourself forward again.";
    if (errKind(t)) return cleanMsg(t); return t.replace(/\bleads\b/g, "requests").replace(/\blead\b/g, "request").replace(/\bLeads\b/g, "Requests").replace(/\bLead\b/g, "Request"); };
  const offlineMsg = () => (typeof navigator !== "undefined" && navigator.onLine === false) || !sb ? MSG.net : null;
  const noAnswer = (e) => ["net", "slow"].includes(errKind(e && e.message != null ? e.message : e));
  const STALL_WAIT = 2000, UNSURE = ["net", "slow", "raw"];
  const stalled = (r) => !!r.error && UNSURE.includes(errKind(r.error.message)) && (+r.status === 408 || !(+r.status >= 400 && +r.status < 500));   // 408: the server gave up waiting, which is no answer
  let PLACE = 0;   // goes up on every real change of page (a link, Back, Forward, another private link in the same tab, sign-out), not when the page that is open is drawn again
  const RESEND_WITHIN = 45000;
  const mark = (btn, sheet) => ({ at: Date.now(), place: PLACE, btn, sheet });
  const stillThere = (p) => { const t = Date.now() - p.at; return p.place === PLACE && t >= 0 && t <= RESEND_WITHIN && (!p.sheet || document.body.contains(p.sheet)); };
  const STILL_TEXT = "Still sending. Please keep this page open.";
  function stillSending(press) {
    const b = press.btn; if (!b) return () => {};
    let line = null;
    const timer = setTimeout(() => { if (!b.isConnected || b.stillLine) return; line = b.stillLine = fillLater(el("p", { class: "fine still-line", role: "status", "aria-live": "polite", style: "text-align:left;margin:8px 0 0;flex-basis:100%" }, STILL_TEXT)); (b.closest(".row-btns, .ft, [role=group]") || b).after(line); }, Math.max(0, 8000 - (Date.now() - press.at)));
    return () => { clearTimeout(timer); if (line) { line.remove(); b.stillLine = null; } };
  }
  async function onceMore(send, known, press = mark()) {
    const go = async () => { let r; try { r = await send(); } catch (e) { r = { error: e || { message: "" }, status: 0 }; } return r.error && r.status === 0 && !errKind(r.error.message) ? { ...r, error: { ...r.error, message: "Failed to fetch" } } : r; };
    const ask = async () => { let t; try { return await Promise.race([known(), new Promise((r) => { t = setTimeout(() => r(null), 4000); })]); } catch (_) { return null; } finally { clearTimeout(t); } }, through = { data: null, error: null };
    const still = stillSending(press);
    try {
      const first = await go(); if (!stalled(first) || offlineMsg()) return first;
      if (known) { const is = await ask(); if (is) return through; if (is === null && !+first.status) return first; }   // no answer to either: the line is down, and the person is told now
      if (!stillThere(press)) return first;
      await new Promise((r) => setTimeout(r, STALL_WAIT)); if (offlineMsg() || !stillThere(press)) return first;
      if (known) { const is = await ask(); if (is) return through; if (is === null || !stillThere(press)) return first; }
      const second = await go(), late = { ...second, again: true }; if (!second.error || !known) return late;
      const is = await ask(); return is ? through : is === null && !stalled(second) ? first : late;   // refused in words while the first one may still have arrived: nobody can say "not saved"
    } finally { still(); }
  }
  const actErr = (e) => noAnswer(e) ? "Pairhost did not get an answer. This may have gone through. Check before you try again." : leadErr(e);
  const authText = (e) => { const m = String((e && e.message) || e || ""); return /invalid login credentials/i.test(m) ? "That email and password do not match. Check both, or use Forgot password below." : /email not confirmed/i.test(m) ? "This account is not confirmed yet. Write to support@pairhost.co." : netText(m) ? "Pairhost could not be reached. Check your connection and try again." : plainErr(m); };
  function signinView(next) {
    const email = el("input", { type: "email", name: "email", required: true, autocomplete: "username", inputmode: "email", autocapitalize: "none", autocorrect: "off", spellcheck: "false", enterkeyhint: "next", placeholder: "you@example.com" });  // username, so a password manager pairs it with the password (v218)
    const pw = el("input", { type: "password", name: "password", required: true, minlength: 8, autocomplete: "current-password", enterkeyhint: "go", placeholder: "Your password" });
    const msg = el("div", { class: "fine form-msg", role: "alert", "aria-live": "assertive", style: "min-height:18px" });
    let busy = false;
    const submit = async (mode) => {
      if (!sb) return (msg.textContent = "We could not reach Pairhost. Check your connection and try again.");
      if (busy) return; busy = true; msg.textContent = "Signing in...";
      try {
        if (mode === "magic") { const { error } = await sb.auth.signInWithOtp({ email: email.value, options: { emailRedirectTo: location.origin + (next || "/me") } }); if (error) throw error; msg.textContent = "Check your email for the sign-in link."; return; }
        const { error } = await sb.auth.signInWithPassword({ email: email.value, password: pw.value }); if (error) throw error;
        await loadMe(); const resume = afterSignin; closeModal(); finishSignin(next, resume);
      } catch (e) { msg.textContent = authText(e); setTimeout(() => msg.scrollIntoView({ block: "nearest" }), 50); }
      finally { busy = false; }
    };
    const view = el("div", {}, el("h2", {}, "Sign in"), el("p", { class: "lead" }, "New here? ", el("a", { href: "/request", style: "text-decoration:underline", onclick: closeModal }, "Find a co-host"), " or ", el("a", { href: "/cohosts", style: "text-decoration:underline", onclick: closeModal }, "join as a co-host"), "."),
      appleButton(next),
      el("form", { class: "form", onsubmit: (e) => { e.preventDefault(); submit("password"); } }, field("Email", email), field("Password", pw), el("button", { class: "btn primary lg", type: "submit" }, "Sign in"), EMAIL_ENABLED ? el("button", { class: "btn", type: "button", onclick: () => submit("magic") }, "Email me a sign-in link instead") : null, msg),
      el("p", { class: "fine" }, linkBtn("Forgot password?", (e) => { const opener = e.currentTarget, kids = [...view.childNodes]; view.replaceChildren(forgotView(email.value, () => { view.replaceChildren(...kids); opener.focus(); })); view.querySelector("h2").focus(); })),
      el("p", { class: "fine" }, el("a", { href: "/help", style: "text-decoration:underline", onclick: closeModal }, "Help: how Pairhost works")));
    return view;
  }
  function forgotView(prefill, back) {
    const subject = encodeURIComponent("Reset my Pairhost password");
    return el("div", {}, el("h2", { id: "modal-title", tabindex: "-1" }, "Forgot your password?"),
      el("p", { class: "lead" }, "Write to ", el("a", { href: `mailto:support@pairhost.co?subject=${subject}` }, "support@pairhost.co"), " from the email of your account and we will help you back in."),
      el("p", { class: "fine" }, "Pairhost sends no text messages."),
      el("a", { class: "btn primary lg", href: `mailto:support@pairhost.co?subject=${subject}` }, "Write to support@pairhost.co"),
      el("p", { class: "fine", style: "margin-top:14px" }, linkBtn("Back to sign in", () => { back(); })));
  }
  function forcePasswordModal() {
    if (document.querySelector(".force-pw")) return;
    const pw = el("input", { type: "password", minlength: 8, required: true, placeholder: "At least 8 characters", autocomplete: "new-password" });
    const pw2 = el("input", { type: "password", minlength: 8, required: true, placeholder: "Type it again", autocomplete: "new-password" });
    const msg = el("div", { class: "fine", id: "fp-msg", role: "alert", style: "min-height:18px" });
    const btn = el("button", { class: "btn primary lg", type: "submit" }, "Save new password");
    const behind = (off) => document.querySelectorAll(".skip, .hdr, #app, footer").forEach((x) => { x.inert = off; });
    const done = () => { document.querySelectorAll(".force-pw").forEach((m) => m.remove()); document.body.style.overflow = ""; behind(false); };
    const fail = (field, text) => { [pw, pw2].forEach((f) => { f.removeAttribute("aria-invalid"); f.removeAttribute("aria-describedby"); });
      if (field) { field.setAttribute("aria-invalid", "true"); field.setAttribute("aria-describedby", "fp-msg"); field.focus(); } msg.textContent = text; };
    let changed = false;   // the sign-in service took the new password: pressing again only tells the database
    const form = el("form", { class: "form", onsubmit: async (e) => {
      e.preventDefault();
      if (!changed && pw.value !== pw2.value) return fail(pw2, "The two passwords do not match.");
      fail(null, ""); btn.disabled = true; btn.textContent = "Saving...";
      try {
        if (!changed) { const { error } = await sb.auth.updateUser({ password: pw.value }); if (error) throw error; changed = true; pw.readOnly = pw2.readOnly = true; }
        const { data: ok, error: e2 } = await sb.rpc("password_changed"); if (e2) throw e2;
        if (ok !== true) { changed = false; pw.readOnly = pw2.readOnly = false; throw new Error("Choose a password different from the temporary one."); }
        if (S.profile) S.profile.must_change_password = false;
        done();
        toast("New password saved");
      } catch (err) { btn.disabled = false; btn.textContent = "Save new password"; fail(changed ? null : pw, plainErr(err)); }
    } }, field("New password", pw), field("Confirm new password", pw2), btn, msg);
    const box = el("div", { class: "modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "fp-h" }, el("h2", { id: "fp-h" }, "Choose a new password"), el("p", { class: "lead" }, "You signed in with a temporary password. Pick your own to continue."), form,
      el("p", { class: "fine" }, linkBtn("Sign out instead", () => { done(); signOut(); })));
    document.body.append(el("div", { class: "modal-bg force-pw" }, box)); document.body.style.overflow = "hidden"; behind(true); pw.focus({ preventScroll: true });
  }
  const RESET_SAYS = {
    lead: "Type the email of your Pairhost account and the password you want. The link works once, so check the email before you press Save.",
    none: "This page needs the link that support sent you. Open that link again. If it was used before or is too old, write to support@pairhost.co from the email of your account for a new one.",
    email: "That email address does not look right. Check it and try again.",
    short: "Choose a password of at least 8 characters.",
    match: "The two passwords do not match.",
    old: "This link was used before or is too old, so nothing was changed. Write to support@pairhost.co from the email of your account for a new one.",
    wrong: "This link is for an account with a different email, so nothing was changed. The link is now used up. Write to support@pairhost.co from the email of your account for a new one.",
    wait: "Too many tries just now. Wait a minute, then press Save again.",
    silent: "That did not go through. Check your connection, then press Save again.",
    same: "That is already the password of this account. Sign in with it, or choose a different one and press Save again.",
    refused: "Pairhost did not accept that password. Choose a different one, then press Save again.",
    over: "The link is used up now. Try to sign in with the password you just typed. If that does not work, write to support@pairhost.co from the email of your account for a new link.",
    done: "Your password is changed. Sign in with it now.",
    mark: "Pairhost may ask you to choose a new password once more when you sign in.",
    devices: "Other devices may still be signed in. To end that, sign in here and then press Sign out: it signs you out on every device.",
    other: "Another account is signed in in this browser. It stays signed in until you sign in with yours.",
  };
  const sameEmail = (a, b) => { const k = (x) => String(x || "").normalize("NFKC").trim().toLowerCase(); return !!k(a) && k(a) === k(b); };
  const resetClient = () => window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "ph-reset" }, global: { fetch: timedFetch } });
  const keptUser = () => { try { return (JSON.parse(localStorage.getItem(sessionKey())).user || {}).id || null; } catch (_) { return null; } };
  async function saveReset(email, password) {
    const ask = async (f) => { try { return (await f()) || {}; } catch (error) { return { error }; } }, tell = (k, more = []) => ({ k, more });
    const kind = (e) => { const s = Number(e && e.status) || 0; return s === 429 ? "wait" : s >= 400 && s < 500 && s !== 408 ? "no" : "silent"; };
    const finish = (r) => { Object.assign(RST, { code: "", acct: null, end: r }); return r; };
    if (!RST.acct) {
      const c = resetClient(), { data, error } = await ask(() => c.auth.verifyOtp({ token_hash: RST.code, type: "recovery" }));
      if (error) { const k = kind(error); return k === "no" ? finish(tell("old")) : tell(k); }
      const user = (data && data.user) || {};
      if (!sameEmail(user.email, email)) { await ask(() => c.auth.signOut({ scope: "local" })); return finish(tell("wrong")); }
      Object.assign(RST, { code: "", acct: c, id: user.id, email });
    }
    const c = RST.acct;
    if (!RST.changed) {
      const { error } = await ask(() => c.auth.updateUser({ password })), same = !!error && /different from the old password/i.test(error.message || "");
      if (error && !(same && RST.unsure)) {   // after a lost answer "the same password" means that the first try went through
        const k = kind(error); if (k === "silent") RST.unsure = true;
        return k !== "no" ? tell(k) : same ? tell("same") : [401, 403].includes(error.status) || error.name === "AuthSessionMissingError" ? finish(tell("over")) : tell("refused");
      }
      RST.changed = true;
    }
    const more = [], twice = async (f) => (await f()) || (await f());
    if (!(await twice(async () => { const { data, error } = await ask(() => c.rpc("password_changed")); return !error && data === true; }))) more.push("mark");
    if (!(await twice(async () => !(await ask(() => c.auth.signOut({ scope: "global" }))).error))) more.push("devices");
    if (keptUser() === RST.id) { resetStore.open = true; await endSession(); resetStore.open = false; } else if (keptUser()) more.push("other");
    return finish(tell("done", more));
  }
  function viewReset() {
    takeResetCode(); setMeta("Choose a new password · Pairhost", "A private Pairhost page to choose a new password.", "/reset"); noindex();
    { const m = document.head.querySelector('meta[name="referrer"]'); if (m) m.content = "no-referrer"; }
    if (RST.saving) return RST.saving;   // drawn again while a Save runs (a second link in this tab): the same form stays, so its answer is seen
    const wrap = el("div", { class: "wrap board", style: "max-width:560px;padding-top:56px;padding-bottom:56px" }), h1 = (t) => el("h1", { style: "font-size:24px;margin:0 0 8px", tabindex: "-1" }, t);
    const write = () => el("a", { class: "btn primary", href: "mailto:support@pairhost.co?subject=" + encodeURIComponent("Reset my Pairhost password") }, "Write to support@pairhost.co");
    const signIn = () => el("button", { class: "btn primary", type: "button", onclick: () => { const v = signinView("/me"), f = v.querySelector('input[name="email"]'); if (f) f.value = RST.email; openModal(v); } }, "Sign in");
    const drawEnd = ({ k, more }) => wrap.replaceChildren(h1(k === "done" ? "New password saved" : k === "none" ? "Open the link again" : "This link cannot be used again"), el("p", { class: "lead" }, RESET_SAYS[k]), ...more.map((x) => el("p", {}, RESET_SAYS[x])),
      el("div", { class: "row-btns" }, k === "done" || k === "over" ? signIn() : null, k === "done" ? null : write()));
    if (RST.end || (!RST.code && !RST.acct)) { drawEnd(RST.end || { k: "none", more: [] }); return wrap; }
    const email = el("input", { type: "email", name: "email", required: true, autocomplete: "username", inputmode: "email", autocapitalize: "none", autocorrect: "off", spellcheck: "false", placeholder: "you@example.com" });
    const pw = el("input", { type: "password", name: "password", minlength: 8, required: true, placeholder: "At least 8 characters", autocomplete: "new-password" });
    const pw2 = el("input", { type: "password", name: "password2", minlength: 8, required: true, placeholder: "Type it again", autocomplete: "new-password" });
    const msg = el("div", { class: "fine form-msg", id: "rs-msg", role: "alert", style: "min-height:18px" }), btn = el("button", { class: "btn primary lg", type: "submit" }, "Save");
    const lock = () => { if (RST.acct) { email.value = RST.email; email.readOnly = true; } }; lock();   // the email is settled once the link was accepted
    const fail = (f, text) => { [email, pw, pw2].forEach((x) => { x.removeAttribute("aria-invalid"); x.removeAttribute("aria-describedby"); }); if (f) { f.setAttribute("aria-invalid", "true"); f.setAttribute("aria-describedby", "rs-msg"); f.focus(); } msg.textContent = text; };
    const form = el("form", { class: "form", novalidate: true, onsubmit: async (e) => {
      e.preventDefault(); if (RST.saving) return;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) return fail(email, RESET_SAYS.email);
      if (pw.value.length < 8) return fail(pw, RESET_SAYS.short);
      if (pw.value !== pw2.value) return fail(pw2, RESET_SAYS.match);
      const off = offlineMsg(); if (off) return fail(null, off);
      RST.saving = wrap; fail(null, ""); btn.disabled = true; btn.textContent = "Saving...";
      const r = await saveReset(email.value.trim(), pw.value); RST.saving = null; btn.disabled = false; btn.textContent = "Save";
      if (RST.end) { pw.value = pw2.value = ""; drawEnd(r); const h = wrap.querySelector("h1"); if (h) h.focus(); announce([r.k, ...r.more].map((k) => RESET_SAYS[k]).join(" ")); return; }
      lock(); fail(["same", "refused"].includes(r.k) ? pw : null, RESET_SAYS[r.k]);
    } }, field("Email of your account", email), field("New password", pw), field("New password again", pw2), btn, msg);
    wrap.append(h1("Choose a new password"), el("p", { class: "lead" }, RESET_SAYS.lead), form);
    return wrap;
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
  const sessionKey = () => "sb-" + new URL(cfg.supabaseUrl).hostname.split(".")[0] + "-auth-token";
  const storedSession = () => { if (!sb) return false; try { return !!localStorage.getItem(sessionKey()); } catch (_) { return true; } };
  async function endSession() {
    if (!sb) return "ok";
    let error = null; try { ({ error } = await sb.auth.signOut()); } catch (e) { error = e; }
    if (error) { try { await sb.auth.stopAutoRefresh(); } catch (_) {}
      try { const key = sessionKey(); [key, key + "-user", key + "-code-verifier"].forEach((k) => localStorage.removeItem(k)); } catch (_) { return "stuck"; } }
    try { const { data } = await sb.auth.getSession(); if (data && data.session) return "stuck"; } catch (_) { if (error) return "stuck"; }
    return error ? "local" : "ok";
  }
  const SIGNED_OUT = { ok: "Signed out", local: "Signed out on this device.", stuck: "You are still signed in. Check your connection and try again." };
  const clearAccount = () => { S.user = null; S.profile = null; S.myCohost = null; S.standing = null; S.unread = 0; S.contact = null; S.meState = "ready"; PITCH_DRAFTS.clear(); dropAccountTries(); standingBanner(); };
  const dropAskDraft = () => ["ph_request_draft", "ph_request_with", "ph_request_sent"].forEach((k) => STORE.tab.drop(k));
  let signingOut = false;
  async function signOut() {
    if (signingOut) return; signingOut = true; PLACE++;
    const btns = [...document.querySelectorAll("button")].filter((b) => /^Sign out( instead)?$/.test(b.__en || b.textContent)).map((b) => { const was = b.textContent; b.disabled = true; b.textContent = "Signing out..."; return () => { b.disabled = false; b.textContent = was; }; });
    await noticesSignOut(); const how = await endSession(); signingOut = false;   // the account's notices end while the session can still say whose they are
    if (how === "stuck") { btns.forEach((back) => back()); toast(SIGNED_OUT.stuck, "err"); if (S.profile && S.profile.must_change_password) forcePasswordModal(); return; }
    clearAccount(); dropAskDraft(); WZ.owner = {}; WZ.cohost = {}; try { localStorage.removeItem("sh_owner_wiz"); localStorage.removeItem("sh_cohost_wiz"); sessionStorage.removeItem("sh_cohost_wiz"); } catch (_) {} renderHeader(); go("/"); toast(SIGNED_OUT[how]); await focusHeadingSoon();
  }
  async function focusHeadingSoon() { for (let i = 0; i < 20; i++) { await new Promise((r) => setTimeout(r, 60)); const h = $("#app").querySelector("h1"); if (h && !document.querySelector(".modal-bg")) { h.setAttribute("tabindex", "-1"); try { h.focus({ preventScroll: true }); } catch (_) {} if (document.activeElement === h) return; } } }
  let afterSignin = null;
  function finishSignin(next, resume) { const n = !resume && S.myCohost?.status === "live" && [undefined, "/", "/me", "/signin", "/cohosts", "/remote-co-hosts"].includes(next) ? "/leads" : next || "/me"; if (n === curPath()) rerender(); else go(n); if (resume) setTimeout(resume, 80); setTimeout(() => pushPrePrompt("signin"), 900); }
  const accountError = () => el("div", { class: "wrap board", style: "max-width:560px;padding-top:56px;padding-bottom:56px" }, el("h1", { style: "font-size:24px;margin:0 0 8px" }, "Your account could not be loaded"), el("p", {}, "Pairhost could not read your profile just now. Nothing was changed."),
    el("div", { class: "row-btns" }, el("button", { class: "btn primary", type: "button", onclick: async (e) => { e.target.disabled = true; await loadMe(); rerender(); } }, "Try again")));
  const accountGate = () => (S.meState === "unknown" || S.meState === "loading") ? el("div", { class: "wrap board", "aria-busy": "true", style: "max-width:560px;padding-top:56px;padding-bottom:56px" }, el("h1", { class: "sr-only" }, "Loading"), el("p", { class: "fine", role: "status" }, "Loading your account...")) : S.meState === "error" && S.user ? accountError() : null;
  async function viewLeads() {
    setMeta("Requests offered to you · Pairhost", "Owner requests offered to you.", "/leads");
    { const g = accountGate(); if (g) return g; }
    if (!S.user) return el("div", { class: "wrap board" }, el("h1", { class: "sr-only" }, "Requests offered to you"), el("div", { class: "modal", style: "margin:40px auto;box-shadow:none;border:1px solid var(--line)" }, signinView("/leads")));
    const c = S.myCohost; const main = el("div", { class: "wrap board" });
    main.append(el("div", { class: "board-hd" }, el("div", {}, el("h1", {}, "Requests offered to you"), el("p", {}, "Owner requests offered to you, without the owner's name or contact details until the owner chooses you.")), el("div", { style: "display:flex;gap:8px" }, el("a", { class: "btn", href: "/me" }, "Dashboard"))));
    if (!c) { main.append(el("div", { class: "tile" }, el("p", {}, "Join as a co-host first. Requests are offered by where you work and what you do."), el("a", { class: "btn primary", href: "/cohosts" }, "Join as a co-host"))); return main; }
    if (c.status !== "live") main.append(el("div", { class: "tile" }, el("p", {}, c.status === "suspended" ? "This profile is not receiving requests. Write to support@pairhost.co with any question." : "Your profile is waiting for review. Requests are offered to you once it is approved. Owners who already chose you are listed below.")));
    else { pushPrePrompt("leads"); markLeadsSeen(); const reach = noArea(c); if (reach) main.append(el("div", { class: "dash-sec" }, reach)); if (isFull(c)) main.append(el("div", { class: "dash-sec" }, el("div", { class: "tile" }, el("p", {}, fullText())))); }
    const link = c.status === "live" && LINKS_ON && sb ? requestLinkSection() : null;
    main.append(ownerLeadsSection(link)); if (link) main.append(link);
    return main;
  }
  const DRAFT_DAYS = 30;
  const WZ_TAB = ["full_name", "display_name", "email", "phone", "phone_cc", "mk_phone"];
  const wzStore = (k, d) => { const key = `sh_${k}_wiz`; if (!STORE.app || k !== "cohost") return localStorage.setItem(key, JSON.stringify(d));
    const far = { ...d }, near = {}; WZ_TAB.forEach((f) => { if (f in far) { near[f] = far[f]; delete far[f]; } }); localStorage.setItem(key, JSON.stringify(far)); sessionStorage.setItem(key, JSON.stringify(near)); };
  const wzRead = (k) => { const key = `sh_${k}_wiz`, d = JSON.parse(localStorage.getItem(key) || "{}") || {}; if (STORE.app && k === "cohost" && Object.keys(d).length) try { Object.assign(d, JSON.parse(sessionStorage.getItem(key) || "{}")); } catch (_) {} return d; };
  const saveWz = (k) => { try { WZ[k].at = Date.now(); WZ[k].own = 1; if (WZ[k].timezone) WZ[k].v2 = 1; if (S.user) WZ[k].uid = S.user.id; if ((WZ[k].areas || []).length) WZ[k].picked = 1; const { password, ...rest } = WZ[k]; wzStore(k, rest); } catch (_) {} };
  const ownLanguage = (d) => { if (!d.own && d.languages === "English") delete d.languages; if (!d.v2 && !d.prefilled) delete d.timezone; return d; };
  const ownCountries = (d) => { if (d.picked || !Array.isArray(d.areas)) return d;
    if (d.prefilled) { delete d.areas; return d; }
    let guess = "US"; try { const r = new Intl.Locale(navigator.language || "").maximize().region; if (COUNTRY_NAMES.some(([c]) => c === r)) guess = r; } catch (_) {}
    d.areas = d.areas.map((a) => (a.country !== guess || (guess === "US" && US_STATES.includes(a.admin)) ? a : { ...a, country: null, again: 1 }));
    return d; };
  let keepOpen = null;
  const keepStop = (form) => { clearTimeout(form._keep); if (keepOpen && keepOpen.form === form) keepOpen = null; };
  const keepSoon = (form, keep, ms) => { keepStop(form); keepOpen = { form, keep }; form._keep = setTimeout(() => { keepStop(form); keep(); }, ms); };
  window.addEventListener("pagehide", () => { const k = keepOpen; if (k) { keepStop(k.form); k.keep(); } STORE.flush(); });
  const loadWz = (k) => { try { const d = wzRead(k); if (d.at && Date.now() - d.at > DRAFT_DAYS * 864e5) return {}; if (!d.at && Object.keys(d).length) d.at = Date.now(); return ownCountries(ownLanguage(d)); } catch (_) { return {}; } };
  const WZ = { owner: loadWz("owner"), cohost: loadWz("cohost") };
  const EDIT_KEPT = (WZ.cohost.typed || []).length > 0;   // this page load found changes of Edit profile that were not saved: the form says so on whichever step it opens
  const WZ_SEEN = {}; // per page load: the "continue or start over" choice has been shown for this wizard
  const NEED_ACCOUNT = "Create your account or sign in to submit. Your answers are saved.";
  const wzHasDraft = (d, skip = []) => Object.keys(d).some((k) => !["step", "uid", "at", "own", "prefilled", "picked", "done", ...skip].includes(k) && d[k] != null && d[k] !== "" && !(Array.isArray(d[k]) && !d[k].some((x) => x !== null && (typeof x !== "object" || x.country || x.admin || (x.towns || []).length))));   // an area without an answer is no draft
  const wzClear = (k) => { Object.keys(WZ[k]).forEach((x) => delete WZ[k][x]); saveWz(k); };
  const wzOwned = (k) => { if (S.loaded && WZ[k].uid && WZ[k].uid !== S.user?.id) wzClear(k); };
  function wzResumeCard(k, title, noun) {
    const d = WZ[k], name = d.business_name || d.title || "";
    return el("div", { class: "wrap wizard" }, el("h1", {}, title), el("div", { class: "tile" }, el("h3", { "aria-level": "2" }, "Welcome back"), el("p", {}, `You have a ${noun} in progress on this device${name ? ": " + name : ""}.`),
      el("div", { class: "row-btns" }, el("button", { class: "btn primary lg", type: "button", onclick: () => { WZ_SEEN[k] = true; render(); } }, "Continue where you left off"), el("button", { class: "btn lg", type: "button", onclick: () => { wzClear(k); WZ_SEEN[k] = true; render(); } }, "Start over"))));
  }
  try { delete WZ.owner.password; delete WZ.cohost.password; wzStore("owner", WZ.owner); wzStore("cohost", WZ.cohost); } catch (_) {} // scrub passwords saved by older builds
  const editKey = (n) => (/^area_/.test(n) ? "areas" : n === "languages" ? "languages_text" : n);
  const editTyped = (d, n) => { if (n) d.typed = [...new Set([...(d.typed || []), editKey(n)])]; };
  const EDIT_WHERE = ["work_on", "areas", "remote_services", "languages_text", "timezone", "sites", "work_from", "work_to"];   // saved by Continue on step 2
  const editSaved = (d, keys) => { d.typed = (d.typed || []).filter((k) => !keys.includes(k)); };
  const editFill = (d, saved) => { const typed = d.typed || [], kept = Object.fromEntries(typed.filter((k) => k in d).map((k) => [k, d[k]])), own = { step: d.step, uid: d.uid, at: d.at }; Object.keys(d).forEach((k) => delete d[k]); Object.assign(d, own, saved, kept, { typed }); };
  const editStep = (d) => { const h = history.state || {}; let i = Math.min(Math.max(h.step || d.step || 1, 1), 3); if (i === 3 && EDIT_WHERE.some((k) => (d.typed || []).includes(k))) i = 2;   // where they work was changed and not saved: that step comes first
    d.step = i; if (h.step !== i) history.replaceState({ ...h, step: i }, ""); return i; };
  const editGo = (to) => { history.replaceState({ ...(history.state || {}), y: window.scrollY }, ""); history.pushState({ step: to, in: true }, ""); };
  const editOpen = (step) => { if (!(WZ.cohost.typed || []).length) WZ.cohost = {}; WZ.cohost.step = step; saveWz("cohost"); };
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
    WZ[key].step = to; saveWz(key); const h = history.state || {}; if (h.step && h.in) return history.back(); if (h.step) history.replaceState({ ...h, step: to }, ""); render();
  };
  const field = (label, input, hint) => input && input.classList && input.classList.contains("checks")
    ? el("fieldset", { class: "fgroup" }, el("legend", {}, label), input, hint ? el("span", { class: "hint" }, hint) : null)
    : fieldLabelled(label, input, hint);
  const linkBtn = (text, onclick) => el("button", { class: "linkbtn", type: "button", onclick }, text);
  let FIELD_N = 0;
  function fieldLabelled(label, input, hint, quiet) {   // quiet: the label is for screen readers only
    const h = hint ? el("span", { class: "hint", id: "fh" + (++FIELD_N) }, hint) : null;
    const row = !!(input && input.matches && input.matches(".phone-row")), ctl = row ? input.querySelector("input") : input; if (row) ctl.id = "in" + (++FIELD_N);
    if (ctl && ctl.matches && ctl.matches("input,select,textarea") && typeof label === "string") { ctl.setAttribute("aria-label", label); if (h) { ctl.setAttribute("aria-describedby", h.id); ctl.dataset.hintId = h.id; } }
    return el("label", row ? { for: ctl.id } : {}, quiet ? el("span", { class: "sr-only" }, label) : label, input, h);
  }
  const checks = (name, items, selected = []) => el("div", { class: "checks" }, items.map((s) => { const [v, l] = Array.isArray(s) ? s : [s, s]; return el("label", {}, el("input", { type: "checkbox", name, value: v, checked: selected.includes(v) }), l); }));
  const radios = (name, items, selected) => el("div", { class: "checks" }, items.map(([v, l]) => el("label", {}, el("input", { type: "radio", name, value: v, checked: selected === v, required: true }), l)));
  const CURRENCIES = "AED:UAE dirham|ALL:Albanian lek|ARS:Argentine peso|AUD:Australian dollar|BBD:Barbados dollar|BDT:Bangladeshi taka|BGN:Bulgarian lev|BHD:Bahraini dinar|BRL:Brazilian real|BSD:Bahamian dollar|CAD:Canadian dollar|CHF:Swiss franc|CLP:Chilean peso|CNY:Chinese yuan|COP:Colombian peso|CRC:Costa Rican colon|CZK:Czech koruna|DKK:Danish krone|DOP:Dominican peso|EGP:Egyptian pound|ETB:Ethiopian birr|EUR:Euro|FJD:Fijian dollar|GBP:British pound|GEL:Georgian lari|GHS:Ghanaian cedi|GTQ:Guatemalan quetzal|HKD:Hong Kong dollar|HUF:Hungarian forint|IDR:Indonesian rupiah|ILS:Israeli shekel|INR:Indian rupee|ISK:Icelandic krona|JMD:Jamaican dollar|JOD:Jordanian dinar|JPY:Japanese yen|KES:Kenyan shilling|KHR:Cambodian riel|KRW:South Korean won|KWD:Kuwaiti dinar|LKR:Sri Lankan rupee|MAD:Moroccan dirham|MUR:Mauritian rupee|MVR:Maldivian rufiyaa|MXN:Mexican peso|MYR:Malaysian ringgit|NAD:Namibian dollar|NGN:Nigerian naira|NOK:Norwegian krone|NPR:Nepalese rupee|NZD:New Zealand dollar|OMR:Omani rial|PAB:Panamanian balboa|PEN:Peruvian sol|PHP:Philippine peso|PKR:Pakistani rupee|PLN:Polish zloty|QAR:Qatari riyal|RON:Romanian leu|RSD:Serbian dinar|RWF:Rwandan franc|SAR:Saudi riyal|SEK:Swedish krona|SGD:Singapore dollar|THB:Thai baht|TND:Tunisian dinar|TRY:Turkish lira|TWD:New Taiwan dollar|TZS:Tanzanian shilling|UAH:Ukrainian hryvnia|UGX:Ugandan shilling|USD:US dollar|UYU:Uruguayan peso|VND:Vietnamese dong|XOF:West African CFA franc|XPF:CFP franc|ZAR:South African rand".split("|").map((x) => x.split(":"));
  const FEE_CEILINGS = [[99999, "AED AUD BBD BGN BHD BRL BSD CAD CHF CNY EUR FJD GBP GEL ILS JOD KWD MYR NZD OMR PAB PEN PLN QAR RON SAR SGD TND USD"], [999999, "ALL BDT CZK DKK DOP EGP ETB GHS GTQ HKD INR MAD MUR MVR MXN NAD NOK PHP SEK THB TRY TWD UAH UYU ZAR"],
    [9999999, "CLP CRC HUF ISK JMD JPY KES LKR NPR PKR RSD XOF XPF"], [99999999, "ARS COP KHR KRW NGN RWF TZS UGX"], [999999999, "IDR VND"]];
  const feeCeiling = (code) => (FEE_CEILINGS.find(([, codes]) => codes.split(" ").includes(code)) || [999999999])[0];   // no currency yet: the currency is asked for first, not the amount
  const feeAmountOk = (v, code) => /^\d{1,9}$/.test(v) && +v >= 1 && +v <= feeCeiling(code);
  const feeRange = (code) => code ? `A whole number from 1 to ${feeCeiling(code).toLocaleString((globalThis.PH_LOCALE || "en-US"))}.` : "A whole number. The highest amount depends on the currency.";
  const FEE_BASES = [["total", "The guest total", 1000], ["after_site", "What is left after the booking site's fee", 850], ["after_cleaning", "What is left after the booking site's fee and cleaning", 750]];
  const FEE_EXTRAS = [["cleaning", "Cleaning"], ["linen", "Linen and laundry"], ["supplies", "Supplies and restocking"], ["repairs", "Maintenance and repairs"], ["photos", "Photos"], ["setup", "Setting up the listing"], ["visits", "Visits to the home"], ["none", "Nothing costs extra"]];
  const extrasSaid = (keys) => { const l = FEE_EXTRAS.filter(([k]) => (keys || []).includes(k)).map(([, v]) => v); return l.length ? l.join(", ") : "Ask what costs extra"; };
  const priced = (f) => !!f && (f.model === "percentage" || f.model === "flat") && (f.low != null || f.high != null);
  function basisSaid(f) {
    if (!priced(f)) return { on: "", sum: "" };
    if (f.model === "flat") return { on: f.basis === "booking" ? "A set amount for each booking, whatever the guest pays" : "A set amount each month, however much is booked", sum: "" };
    const b = FEE_BASES.find(([k]) => k === f.basis);
    if (!b) return { on: "Ask what it is counted on", sum: "" };
    const n = (v) => (+v).toLocaleString((globalThis.PH_LOCALE || "en-US")), lo = f.low == null ? f.high : f.low, hi = f.high == null ? f.low : f.high, both = (a, z) => +a === +z ? n(a) : `${n(a)} to ${n(z)}`;
    return { on: b[1], sum: `Example sum: ${both(lo, hi)} percent of ${n(b[2])} is ${both(lo * b[2] / 100, hi * b[2] / 100)}` };
  }
  const factsDue = (p) => !!p && (p.facts_at == null || (p.fee_model === "percentage" && !p.fee_quote && (p.fee_low != null || p.fee_high != null) && !FEE_BASES.some(([k]) => k === p.fee_basis)));
  function factsFields(cur, draft) {
    cur = cur || {}; const has = cur.facts_at != null;
    const typed = (n) => (draft && draft[n] != null && draft[n] !== "" ? draft[n] : null);   // a saved form draft wins over the stored profile
    const kind0 = typed("fee_kind") || (!has ? "" : cur.fee_quote ? "quote" : cur.fee_model === "flat" ? (cur.fee_basis === "booking" ? "booking" : "flat") : cur.fee_model === "percentage" ? "percentage" : "");
    const nv = (v) => v == null ? "" : String(+v);
    const inp = (name, max, step, val) => el("input", { type: "number", name, "aria-required": "true", min: 0, max, step, inputmode: step === 1 ? "numeric" : "decimal", value: typed(name) ?? val });
    const years = inp("years_experience", 60, 1, has || +cur.years_experience > 0 ? nv(cur.years_experience) : ""), homes = inp("homes_now", 500, 1, nv(cur.homes_now));
    const pLo = inp("fee_pct_low", 100, 0.01, kind0 === "percentage" ? nv(cur.fee_low) : ""), pHi = inp("fee_pct_high", 100, 0.01, kind0 === "percentage" ? nv(cur.fee_high) : "");
    const fLo = inp("fee_flat_low", 999999999, 1, kind0 === "flat" || kind0 === "booking" ? nv(cur.fee_low) : ""), fHi = inp("fee_flat_high", 999999999, 1, kind0 === "flat" || kind0 === "booking" ? nv(cur.fee_high) : "");
    [pHi, fHi].forEach((x) => x.setAttribute("aria-required", "false"));   // one fee is enough: an empty highest is the same as the lowest
    const ccy = el("select", { name: "fee_currency" }, el("option", { value: "" }, "Choose a currency"), CURRENCIES.map(([c, n]) => el("option", { value: c }, `${c}, ${n}`))); if (typed("fee_currency")) ccy.value = typed("fee_currency"); else if ((kind0 === "flat" || kind0 === "booking") && cur.fee_currency) ccy.value = cur.fee_currency;
    const kinds = [["percentage", "A percent of the revenue"], ["flat", "A flat amount each month"], ["booking", "A flat amount for each booking"], ["quote", "I quote after seeing the home"]];
    const kindBox = el("div", { class: "checks", role: "radiogroup", "aria-label": "How do you usually charge?", "aria-required": "true" }, kinds.map(([v, l]) => el("label", {}, el("input", { type: "radio", name: "fee_kind", value: v, checked: kind0 === v }), l)));
    const box = (k, ...kids) => el("div", { class: "fee-sub", "data-kind": k, hidden: !k.split(" ").includes(kind0) }, ...kids);
    const basis0 = typed("fee_basis") || cur.fee_basis || "", extras0 = [].concat(typed("fee_extras") ?? cur.fee_extras ?? []);
    const basisBox = el("div", { class: "checks", role: "radiogroup", "aria-label": "What is the percent counted on?", "aria-required": "true" }, FEE_BASES.map(([v, l]) => el("label", {}, el("input", { type: "radio", name: "fee_basis", value: v, checked: basis0 === v }), l)));
    const extrasBox = el("div", { class: "checks", role: "group", "aria-label": "What costs extra? Tick all that apply." }, FEE_EXTRAS.map(([v, l]) => el("label", {}, el("input", { type: "checkbox", name: "fee_extras", value: v, checked: extras0.includes(v) }), l)));
    const node = el("div", { class: "facts-fields" },
      el("div", { class: "two" }, field("Years of experience", years, "Hosting or co-hosting. A whole number from 0 to 60. Use 0 if you are new."), field("Homes you run now", homes, "A whole number from 0 to 500. Use 0 if none yet.")),
      field("How do you usually charge?", kindBox, "Owners see a rounded figure on your card: a percent to the nearest half, a flat amount to its first three digits, so 12,345 shows as 12,300."),
      box("percentage", el("div", { class: "two" }, field("Lowest percent of revenue", pLo, "From 1 to 100, for example 15 or 12.25."), field("Highest percent of revenue", pHi, "Leave empty if you charge one rate. At most five times the lowest.")), field("What is the percent counted on?", basisBox, "Owners see this next to your fee, with an example sum.")),
      box("flat booking", el("div", { class: "two" }, field("Lowest amount", fLo, feeRange("")), field("Highest amount", fHi, "Leave empty if you charge one amount. At most five times the lowest.")), field("Currency", ccy, "Owners see the amount with this currency code.")),
      box("quote", el("p", { class: "fine", style: "text-align:left;margin:0" }, "Owners will read: Quotes after seeing the home.")),
      box("percentage flat booking", field("What costs extra? Tick all that apply.", extrasBox, "Owners see what you tick. If you tick nothing, they are told to ask you.")));
    const sync = () => { const k = (node.querySelector("input[name=fee_kind]:checked") || {}).value; node.querySelectorAll(".fee-sub").forEach((b) => { b.hidden = !b.dataset.kind.split(" ").includes(k); });
      const range = node.querySelector('[data-kind="flat booking"] .hint'); if (range) range.textContent = feeRange(ccy.value); fLo.max = fHi.max = feeCeiling(ccy.value); };
    extrasBox.addEventListener("change", (e) => { const t = e.target; if (t.checked) extrasBox.querySelectorAll("input").forEach((x) => { if (x !== t && (t.value === "none" || x.value === "none")) x.checked = false; }); });
    node.addEventListener("change", sync); sync();
    const get = (n) => { const x = node.querySelector(`[name=${n}]`); return x ? String(x.value).trim() : ""; };
    function read() {
      const errs = [], whole = (n, max) => /^\d{1,4}$/.test(get(n)) && +get(n) <= max;
      if (!whole("years_experience", 60)) errs.push(["Type your years of experience as a whole number from 0 to 60. Use 0 if you are new.", "years_experience"]);
      if (!whole("homes_now", 500)) errs.push(["Type the homes you run now as a whole number from 0 to 500. Use 0 if none yet.", "homes_now"]);
      const kind = (node.querySelector("input[name=fee_kind]:checked") || {}).value; let fee = {};
      if (!kind) errs.push(["Choose how you usually charge.", "fee_kind"]);
      else if (kind === "quote") fee = { fee_quote: true, fee_low: null, fee_high: null, fee_currency: null, fee_basis: null, fee_extras: [] };
      else { const pc = kind === "percentage", ln = pc ? "fee_pct_low" : "fee_flat_low", hn = pc ? "fee_pct_high" : "fee_flat_high", lo = get(ln), top = node.querySelector(`[name=${hn}]`), same = !get(hn) && !(top && top.validity && top.validity.badInput), hi = same ? lo : get(hn);   // badInput: something is typed that the box cannot read
        const ok = (v) => (pc ? /^\d{1,3}(\.\d{1,2})?$/.test(v) && +v >= 1 && +v <= 100 : feeAmountOk(v, get("fee_currency")));
        const top1 = () => feeCeiling(get("fee_currency")).toLocaleString((globalThis.PH_LOCALE || "en-US"));
        const rule = (which) => (pc ? `Type the ${which} percent of revenue as a number from 1 to 100, with at most two decimals, like 15 or 12.25.` : kind === "booking" ? `Type the ${which} amount a booking as a whole number from 1 to ${top1()}, like 75.` : `Type the ${which} amount a month as a whole number from 1 to ${top1()}, like 1575.`);
        if (!ok(lo)) errs.push([rule("lowest"), ln]);
        if (!ok(hi)) { if (!same) errs.push([rule("highest"), hn]); }
        else if (ok(lo) && +lo > +hi) errs.push(["The lowest amount cannot be more than the highest amount.", hn]);
        else if (ok(lo) && +hi > +lo * 5) errs.push(["The highest fee can be at most five times the lowest.", hn]);
        if (!pc && !get("fee_currency")) errs.push(["Choose the currency of your flat fee.", "fee_currency"]);
        const basis = pc ? (node.querySelector("input[name=fee_basis]:checked") || {}).value : kind === "booking" ? "booking" : "month";
        if (!basis) errs.push(["Choose what your percent is counted on.", "fee_basis"]);
        if (!errs.length) fee = { fee_quote: false, fee_model: pc ? "percentage" : "flat", fee_low: +lo, fee_high: +hi, fee_currency: pc ? null : get("fee_currency"), fee_basis: basis,
          fee_extras: Array.from(node.querySelectorAll("input[name=fee_extras]")).filter((x) => x.checked).map((x) => x.value).filter((v, i, all) => v !== "none" || all.length === 1) }; }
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
      f.querySelectorAll("input").forEach((x) => { if (x.type === "number" && x.getAttribute("required") === null && !x.disabled && !x.closest("[hidden]") && x.validity && !x.validity.valid) bad.push(x); });   // an optional number may stay empty, but not be wrong
    return { empty, bad, all: [...empty, ...bad] }; };
  const joinAnd = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  function wizardForm() { const f = el("form", { class: "form card-form" }); const nativeAppend = f.append.bind(f); f.append = (...kids) => nativeAppend(...kids.flat(Infinity).filter((k) => k !== null && k !== undefined && k !== false)); return f; }
  function stepper(steps, i) { return el("div", { class: "stepper" }, steps.map((s, j) => el("div", { class: "stp" + (j < i ? " done" : j === i ? " cur" : "") }, el("span", { class: "n" }, j < i ? "✓" : j + 1), el("span", { class: "l" }, s)))); }
  const HEARD = ["Facebook group", "Instagram or TikTok", "Google search", "A friend or referral", "Cathleen or Discovered In Travels", "Real estate agent or attorney", "Other"];
  function readTouch() { try { return JSON.parse(localStorage.getItem("sh_touch") || "null") || {}; } catch (_) { return {}; } }
  function captureTouch(moved) {  // moved: what a forwarding address noted, so the source of the visit is not lost on the way
    try {
      if (localStorage.getItem("sh_touch")) return;
      const q = new URLSearchParams(location.search); let ref = String((moved && moved[0]) || document.referrer || "");
      try { if (ref && new URL(ref).hostname.replace(/^www\./, "") === location.hostname.replace(/^www\./, "")) ref = ""; } catch (_) { ref = ""; }
      const v = (k) => (q.get(k) || "").slice(0, 200) || null; const slug = (q.get("ref") || "").toLowerCase();
      localStorage.setItem("sh_touch", JSON.stringify({ utm_source: v("utm_source"), utm_medium: v("utm_medium"), utm_campaign: v("utm_campaign"), referrer: ref.slice(0, 500) || null, landing_path: plainPath((moved && moved[1]) || location.pathname), ref_slug: /^[a-z0-9-]{3,80}$/.test(slug) ? slug : null }));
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
    if (error) { if (/already registered|already been registered|already exists/i.test(error.message)) { const { error: e2 } = await sb.auth.signInWithPassword({ email: d.email, password: d.password }); if (e2) { if (!/invalid login credentials/i.test(String(e2.message))) throw e2;   // no answer or too many tries: nobody knows yet whether the password is wrong
      throw Object.assign(new Error("That email already has a Pairhost account and this password does not match it. Sign in instead (link below), or use Forgot password."), { signin: true }); } } else throw error; }
    d._created = !error && !!(data && data.user && data.session);  // a new account made by this submit (not an existing one signed in)
    if (data && data.user && !data.session) throw new Error("Check your email to confirm your account, then come back to this page. Your answers are saved.");
    await loadMe(); await saveContact(d); delete d.password; return true;
  }
  let joining = false;   // the join form is working: it makes and may remove an account, and the page must not be redrawn under it for that
  const said = (t) => Object.assign(new Error(t), { said: true });   // a sentence written here, shown as it is
  const JOIN_SENT = {};
  const JOIN_FIELDS = ["business_name", "display_name", "onsite", "remote", "remote_ok", "work_mode", "areas", "country", "region", "services", "remote_services", "languages", "timezone", "sites", "work_from", "work_to", "years_experience", "fee_model", "fee_low", "fee_high"];
  async function savedJoin(row, press) {
    const { data: p, error } = await sb.from("cohost_profiles").select("id,slug").eq("user_id", row.user_id).maybeSingle(); if (error || !p) return null;
    const sent = JOIN_SENT[p.slug]; if (!sent) return "other";
    const now = Object.fromEntries(JOIN_FIELDS.filter((k) => k in row).map((k) => [k, row[k]]));
    if (JSON.stringify(now) !== sent) { const { error: ue } = await onceMore(() => sb.from("cohost_profiles").update(now).eq("id", p.id), undefined, press); if (ue) throw ue; JOIN_SENT[p.slug] = JSON.stringify(now); }
    return "mine";
  }
  async function undoJoin(error) {
    let gone; try { gone = !(await callFn("delete-account", { confirm: "DELETE" })).error; } catch (_) { gone = false; }
    if ((await endSession()) !== "stuck") { clearAccount(); renderHeader(); }
    const why = errKind(error.message) === "rate" ? MSG.rate : (gone || !noAnswer(error) ? "Your profile could not be saved. " : "Your profile may not have been saved. ") + plainErr(error);
    return why + (gone ? " The account was not kept, so you can try again with the same email." : " Your account may already exist. Sign in with the email and password you just typed, then finish your profile.");
  }
  const phoneLost = (id) => { try { sessionStorage.setItem("ph_phone_lost", id); } catch (_) {} };
  const phoneLostNote = () => { try { if (!S.user || sessionStorage.getItem("ph_phone_lost") !== S.user.id || (S.profile && S.profile.phone)) return null; } catch (_) { return null; }
    return el("div", { class: "note", role: "status" }, "Your mobile number was not saved. Write to support@pairhost.co to add it."); };
  const refNote = () => { const r = pendingRef(); if (!r) return null; const n = el("div", { class: "note", style: "font-size:13px;margin-bottom:12px" }, "Referred by a Pairhost co-host. They will see that you joined, nothing else."); if (sb) sb.rpc("referrer_name", { p_slug: r.slug }).then(({ data }) => { if (data) n.textContent = `Referred by ${data}. They will see that you joined, nothing else. You still choose who you work with.`; }); return n; };
  const flag = (v) => v === "on" || v === true || (Array.isArray(v) && v.includes("on"));
  const pushKey = () => { if (cfg.vapidPublicKey) return cfg.vapidPublicKey; try { return (cfg.vapidPublicKeys || {})[new URL(cfg.supabaseUrl).hostname.split(".")[0]] || ""; } catch (_) { return ""; } };
  const noticesOn = () => cfg.webPushOn === true && !!pushKey() && !!sb && !isIOSShell();
  const nt = (off, on) => noticesOn() ? on : off;   // a sentence in its two true forms. webpush_test.ts stops a ship when a sentence that denies alerts is not the first half of an nt(...)
  const NOTICE_BELOW = "Pairhost does not email or text you. A notice comes only if you turned notices on, and only when a co-host is ready, so look at this page again tomorrow.";
  const NOTICE_COPY = {"faq": [{"g": "For owners", "q": "Can I get a notice when a co-host is ready?", "a": "Yes, in most browsers. Open your request page and press Turn on notices. That browser then shows you a notice each time a co-host puts themselves forward on that request. There is no notice when a co-host asks you a question, so open the page now and then as well. On an iPhone or iPad, notices need Pairhost on your Home Screen. These are notices in a browser, not in the Pairhost iPhone app."}, {"g": "For co-hosts", "q": "Can I get a notice when a request is offered to me?", "a": "Yes, in most browsers. Open your dashboard and press Turn on notices. That browser then shows you a notice when your profile is approved, when a request is offered to you and when an owner chooses you. There is no notice about an owner's answer, and none if a profile is not approved. Signing out turns notices off in that browser. On an iPhone or iPad, notices need Pairhost on your Home Screen. These are notices in a browser, not in the Pairhost iPhone app."}], "faqSwap": [["The Pairhost iPhone app can alert you if you turn alerts on there, but do not wait for an alert.", "The Pairhost iPhone app can alert you if you turn alerts on there, and a browser can show you a notice if you press Turn on notices on your dashboard. Do not wait for either."]], "privacy": {"before": "The iOS app", "section": ["Notices in a browser", ["You can turn on notices in a browser, not in the Pairhost iOS app. We then store the address your browser gives us for sending notices to it and the two keys that go with it, linked to your account if you are a co-host or to that one request if you are an owner. We use them only to tell you that your profile was approved, that a request was offered to you, that an owner chose you, or that a co-host put themselves forward. A notice holds no name, place or contact detail. The company that runs your browser's notice service (Google, Mozilla, Apple or Microsoft) delivers it and cannot read it.", "You turn notices off in the same place you turned them on, and the address is deleted then. The address for a request is kept while the request is open, and deleted within a week after the request closes or the time to choose has ended. An address is also deleted when you remove the request from Your requests in that browser, when a co-host signs out in that browser, when your browser drops it, and when the account or request is deleted."]]}, "swap": []};
  if (noticesOn()) { FAQ.forEach((f) => { f.a = NOTICE_COPY.faqSwap.reduce((u, [a, b]) => u.split(a).join(b), f.a); }); FAQ.push(...NOTICE_COPY.faq); }   // not in the iPhone app, and not without a key: there is nothing to turn on there
  if (cfg.webPushOn === true && pushKey()) { const P = LEGAL.privacy, at = P.findIndex((x) => x[0] === NOTICE_COPY.privacy.before); P.splice(at < 0 ? P.length : at, 0, NOTICE_COPY.privacy.section); P.forEach((x) => { x[1] = x[1].map((t) => NOTICE_COPY.swap.reduce((u, [a, b]) => u.split(a).join(b), t)); }); }
  const onApplePhone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const fromHomeScreen = () => navigator.standalone === true || !!(window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  const canPush = () => window.isSecureContext && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const noticeLimit = () => canPush() ? "" : STORE.app ? ` Notices do not work in the browser inside ${STORE.app}.` : onApplePhone() ? " On an iPhone or iPad, notices need Pairhost on your Home Screen." : " This browser cannot show notices.";
  const browserSub = async () => { const reg = await navigator.serviceWorker.getRegistration("/"); return reg ? reg.pushManager.getSubscription() : null; };
  async function noticesSignOut() {
    if (!noticesOn() || !S.user || !canPush() || Notification.permission !== "granted") return;
    const id = S.user.id, wait = (ms) => new Promise((_, no) => setTimeout(() => no(new Error("slow")), ms));
    const work = async () => { const sub = await browserSub(); if (!sub) return; let left = 0;
      try { const { data, error } = await Promise.race([sb.rpc("webpush_cohost_off", { p_endpoint: sub.endpoint }), wait(2500)]); if (error) throw error; left = +data.left || 0; } catch (_) {}
      if (!left) await sub.unsubscribe(); };
    try { await Promise.race([work(), wait(4000)]); } catch (_) {}
    NOTICE.delete("c:" + id);
  }
  async function noticesSignIn() { if (!noticesOn() || !S.user || !canPush() || Notification.permission !== "granted") return; try { const sub = await browserSub(); if (sub) await sb.rpc("webpush_cohost_state", { p_endpoint: sub.endpoint }); } catch (_) {} }
  const noticeRef = (ref, page) => new Promise((done) => { if (!ref) return done(); try { const r = indexedDB.open("ph-notices", 1); r.onupgradeneeded = () => r.result.createObjectStore("refs"); r.onerror = () => done();
    r.onsuccess = () => { try { const t = r.result.transaction("refs", "readwrite"), s = t.objectStore("refs"); if (page) s.put(page, ref); else s.delete(ref); t.oncomplete = t.onerror = t.onabort = () => { r.result.close(); done(); }; } catch (_) { done(); } }; } catch (_) { done(); } });
  const noticeDrop = (token) => new Promise((done) => { try { const r = indexedDB.open("ph-notices", 1); r.onupgradeneeded = () => r.result.createObjectStore("refs"); r.onerror = () => done();
    r.onsuccess = () => { try { const t = r.result.transaction("refs", "readwrite"), c = t.objectStore("refs").openCursor(); c.onsuccess = () => { const at = c.result; if (!at) return; if (String(at.value).includes(token)) at.delete(); at.continue(); }; t.oncomplete = t.onerror = t.onabort = () => { r.result.close(); done(); }; } catch (_) { done(); } }; } catch (_) { done(); } });
  const noticeKept = (token) => new Promise((done) => { setTimeout(() => done(null), 3000); try { const r = indexedDB.open("ph-notices", 1); r.onupgradeneeded = () => r.result.createObjectStore("refs"); r.onerror = () => done(null);
    r.onsuccess = () => { try { let has = false; const t = r.result.transaction("refs", "readwrite"), c = t.objectStore("refs").openCursor(); c.onsuccess = () => { const at = c.result; if (!at) return; if (String(at.value).includes(token)) has = true; at.continue(); }; t.oncomplete = () => { r.result.close(); done(has); }; t.onerror = t.onabort = () => { r.result.close(); done(null); }; } catch (_) { done(null); } }; } catch (_) { done(null); } });
  async function noticesForget(token, btn) {
    if (!noticesOn()) return "";
    const kept = await noticeKept(token), gone = async () => { NOTICE.delete("o:" + token); await noticeDrop(token); return ""; };
    const tell = async () => { const sub = canPush() && Notification.permission === "granted" ? await browserSub() : null; if (!sub) return;
      const { data, error } = await onceMore(() => sb.rpc("webpush_owner_off", { p_token: token, p_endpoint: sub.endpoint }), undefined, mark(btn)); if (error && !/Link not found/.test(error.message || "")) throw error;
      if (data && +data.left === 0) await sub.unsubscribe().catch(() => {}); };
    if (kept === false) { tell().catch(() => {}); return gone(); }
    try { await tell(); } catch (_) { return `The request is still here, because ${kept ? "its notices could not be turned off" : "Pairhost could not check whether it has notices in this browser"}. Check your connection, then try again.`; }
    return gone();
  }
  const NOTICE = new Map();   // what is known per account or request: { st, msg, bad, ref, at, busy }. Kept outside the card, because the request page redraws itself every 15 seconds.
  const NOTICE_TEXT = {
    approver: { ask: "Get a notice when a request or a co-host arrives", why: "Your browser shows it on this device, also when Pairhost is not open in a tab: one for each new owner request, and one for each co-host profile that waits for approval. A notice never holds a name, a place or a contact detail.",
      on: "You get one for each new owner request and for each co-host profile that waits for approval. Signing out turns them off.", phone: "On an iPhone or iPad, notices work after you add Pairhost to your Home Screen (iOS 16.4 or later): tap Share, then Add to Home Screen. Open Pairhost from there, sign in, open Admin and turn on notices." },
    cohost: { ask: "Get a notice when a request is offered to you", why: "Your browser shows it on this device, also when Pairhost is not open in a tab. You also get one when your profile is approved and when an owner chooses you. A notice never holds a name, a place or a contact detail.",
      on: "You get one when your profile is approved, when a request is offered to you and when an owner chooses you. Signing out turns them off.", phone: "On an iPhone or iPad, notices work after you add Pairhost to your Home Screen (iOS 16.4 or later): tap Share, then Add to Home Screen. Open Pairhost from there, sign in, and turn on notices from your dashboard." },
    owner: { ask: "Get a notice when co-hosts are ready to choose from", why: "Your browser shows it on this device each time a co-host puts themselves forward on this request, also when Pairhost is not open in a tab. There is no notice when a co-host asks you a question, so open this page now and then. A notice never holds a name, a place or a contact detail.",
      on: "You get one each time a co-host puts themselves forward on this request. There is no notice when a co-host asks you a question, so open this page now and then.", ended: "The time to choose on this request has ended, so no more notices come. You can turn them off here.", phone: "On an iPhone or iPad, notices work after you add Pairhost to your Home Screen (iOS 16.4 or later): copy your private link, tap Share, then Add to Home Screen. Open Pairhost from there, paste the link, and turn on notices." } };
  function ownerNotice(s, token, held) {   // held: a request sent through a co-host's link with nobody left to wait for
    const ended = s.state === "closed" || s.choose_open === false, taken = (+s.forward || 0) + (+s.picked || 0) + (s.accepted_cohosts || []).length;
    return noticeCard({ who: "owner", token, ended, onlyIfOn: ended || held || (s.more_possible != null ? s.more_possible !== true : taken >= (+s.forward_cap || 3)) });
  }
  function noticeCard({ who, token, onlyIfOn, joined, ended }) {
    if (!noticesOn() || (who !== "owner" && !S.user)) return null;
    const T = NOTICE_TEXT[who], key = who === "owner" ? "o:" + token : "c:" + S.user.id, id = "nc-" + who;
    const rpc = async (what, args) => { const send = () => sb.rpc(`webpush_${who === "owner" ? "owner" : "cohost"}_${what}`, who === "owner" ? { p_token: token, ...args } : args), { data, error } = await (what === "state" ? send() : onceMore(send, undefined, mark(acts))); if (error) throw error; return data || {}; };
    const page = who === "owner" ? statusHref(token) : "/leads";
    if (NOTICE.has(key) && ![...document.querySelectorAll(".notice-card")].some((c) => c.noticeKey === key)) NOTICE.get(key).msg = "";   // a new visit, not the request page redrawing itself: the last message is old
    const say = (e) => { const m = String((e && e.message) || e || ""); return /not signed in/i.test(m) ? MSG.out : /Link not found/.test(m) ? "We could not find that request. Check the link you saved." : plainErr(e); };
    const set = (o) => { NOTICE.set(key, { ...(NOTICE.get(key) || {}), ...o }); document.querySelectorAll(".notice-card").forEach((c) => { if (c.noticeKey === key) c.draw(); }); if (!document.body.contains(card)) card.draw(); };
    async function check() {
      if ((NOTICE.get(key) || {}).busy) return;
      if (!canPush()) return set({ st: STORE.app ? "app" : onApplePhone() && !fromHomeScreen() ? "phone" : "unsupported" });
      if (Notification.permission === "denied") return set({ st: "denied" });
      if (Notification.permission !== "granted") return set({ st: "off" });
      const was = NOTICE.get(key); if (was && was.at && Date.now() - was.at < 300000 && ["on", "off"].includes(was.st)) return;
      if (!was || !["on", "off"].includes(was.st)) set({ st: "checking", msg: "" });
      try { const sub = await browserSub(); if (!sub) return set({ st: "off", at: Date.now() }); const r = await rpc("state", { p_endpoint: sub.endpoint }); if (r.on) await noticeRef(r.ref, page); else if (who === "owner" && !(NOTICE.get(key) || {}).busy) await noticeRef(key, null); if (!(NOTICE.get(key) || {}).busy) set({ st: r.on ? "on" : "off", ref: r.ref, at: Date.now() }); }
      catch (_) { if (!(NOTICE.get(key) || {}).busy) set({ st: "unknown" }); }
    }
    async function turnOn() {
      const off = offlineMsg(); if (off) return set({ msg: off, bad: true });
      set({ busy: true, msg: "" }); let asked = false;
      try {
        const perm = await Notification.requestPermission();
        if (perm === "denied") return set({ st: "denied", busy: false });
        if (perm !== "granted") return set({ busy: false, bad: false, msg: "Your browser did not get an answer, so notices are still off." });
        let sub;
        try {
          await navigator.serviceWorker.register("/sw.js");
          const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(() => no(new Error("slow")), 15000))]);
          const want = Uint8Array.from(atob(pushKey().replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
          sub = await reg.pushManager.getSubscription();
          const have = sub && sub.options && sub.options.applicationServerKey ? new Uint8Array(sub.options.applicationServerKey) : null;
          if (have && have.join() !== want.join()) { await sub.unsubscribe(); sub = null; }   // made with an older key: it can never get a notice again
          if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: want });
        } catch (_) { return set(Notification.permission === "denied" ? { st: "denied", busy: false } : { busy: false, bad: true, msg: "Your browser could not turn notices on. Check your connection and your browser's notification settings, then try again." }); }
        const k = sub.toJSON().keys || {}; asked = true; if (who === "owner") await noticeRef(key, page);   // on the list before the answer: if the answer is lost, "Remove from this device" still knows
        const r = await rpc("on", { p_endpoint: sub.endpoint, p_p256dh: k.p256dh, p_auth: k.auth });
        if (!r.on) throw new Error("");
        await noticeRef(r.ref, page); if (who === "owner") await noticeRef(key, null); set({ st: "on", ref: r.ref, at: Date.now(), busy: false, bad: false, msg: "" });
      } catch (e) { if (who === "owner" && asked && !noAnswer(e)) await noticeRef(key, null); set({ busy: false, bad: true, msg: say(e) }); }
    }
    async function turnOff() {
      const off = offlineMsg(); if (off) return set({ msg: off, bad: true });
      set({ busy: true, msg: "" });
      try {
        const sub = await browserSub();
        if (sub) { const r = await rpc("off", { p_endpoint: sub.endpoint }); if (r.on !== false) throw new Error(""); if (who === "owner") await noticeDrop(token); else await noticeRef((NOTICE.get(key) || {}).ref, null); if (+r.left === 0) await sub.unsubscribe().catch(() => {}); }   // another notice may still use this browser
        set({ st: "off", ref: null, at: Date.now(), busy: false, bad: false, msg: "Notices are off." });
      } catch (e) { set({ busy: false, bad: true, msg: say(e) }); }
    }
    const hd = el("p", { class: "nc-hd", id }), txt = el("div", { class: "nc-txt" }), acts = el("div", { class: "row-btns" }), msg = el("p", { class: "form-msg", role: "status" });
    const card = el("div", { class: "note notice-card", role: "group", "aria-labelledby": id }, hd, txt, acts, msg); card.noticeKey = key;   // a property, not an attribute: the key holds the private token
    let drawn = null;
    card.draw = () => {
      const n = NOTICE.get(key) || { st: "checking" };
      const over = !!onlyIfOn && n.st !== "on";   // nothing to turn on here any more: shown only to say that it was just turned off
      card.hidden = over && !(n.st === "off" && n.msg);
      hd.textContent = over ? "Notices are off in this browser" : n.st === "on" ? "Notices are on in this browser" : n.st === "denied" ? "Your browser blocks notices from Pairhost" : T.ask;
      const fold = who === "owner" && n.st === "phone" && !over; hd.hidden = fold;   // only the Home Screen steps apply: one closed line
      if (!fold) txt.textContent = n.st === "on" ? (ended ? T.ended : T.on) : n.st === "phone" ? T.phone : n.st === "app" ? `Notices do not work in the browser inside ${STORE.app}. ` + (who === "owner" ? "Copy your private link and open it in Safari or Chrome. That page says how to turn them on." : "Open pairhost.co in Safari or Chrome and sign in. Your dashboard there says how to turn them on.") : n.st === "unsupported" ? "This browser cannot show notices. A current version of Chrome, Edge, Firefox or Safari can."
        : n.st === "denied" ? "To get one, allow notifications for this site in your browser's settings, then come back to this page." : n.st === "unknown" ? "Pairhost could not check whether notices are on in this browser." : n.st === "checking" ? "Checking whether notices are on in this browser." : T.why + (joined ? " Your profile is reviewed first. There is no notice if it is not approved: the result shows on your dashboard." : "");
      msg.className = "inline-msg form-msg " + (n.bad ? "err" : "ok"); msg.hidden = !n.msg || (over && !n.bad); txt.hidden = over; if (msg.textContent !== (n.msg || "")) msg.textContent = n.msg || "";
      const want = n.st + over + (n.busy ? "+" : ""); if (want === drawn) return; drawn = want;
      if (fold) txt.replaceChildren(el("details", { class: "req-more nc-fold" }, el("summary", {}, T.ask), el("p", {}, T.phone)));
      const had = acts.contains(document.activeElement);
      const btn = (label, fn) => el("button", { class: "btn" + (n.busy ? " is-loading" : ""), type: "button", "aria-disabled": n.busy ? "true" : null, onclick: () => { if (!(NOTICE.get(key) || {}).busy) fn(); } }, label);
      acts.replaceChildren(...(over ? [] : n.st === "off" ? [btn("Turn on notices", turnOn)] : n.st === "on" ? [btn("Turn off notices", turnOff)]  : n.st === "unknown" || n.st === "denied" ? [btn("Check again", check)] : []));
      acts.hidden = !acts.children.length;
      if (had) { const b = acts.querySelector("button"); if (b) b.focus(); else { hd.tabIndex = -1; hd.focus(); } }
    };
    check(); card.draw();
    return card;
  }
  const linkCode = (s) => { const m = String(s || "").match(/(?:[?&#]t=|^\s*)([0-9a-f]{32})(?![0-9a-f])/i); return m ? m[1].toLowerCase() : ""; };
  function openByLink() {
    if (!noticesOn() || !fromHomeScreen()) return null;
    const inp = el("input", { name: "link", inputmode: "url", autocomplete: "off", autocapitalize: "none", spellcheck: "false", "aria-describedby": "obl-err" }), err = el("p", { class: "inline-msg err form-msg", id: "obl-err", role: "alert", hidden: true });
    return el("div", { class: "wrap obl" }, el("form", { class: "form note open-by-link", novalidate: true, onsubmit: (e) => { e.preventDefault(); const code = linkCode(inp.value); if (code) return go(statusHref(code)); err.textContent = "That is not a private request link. Copy the whole link from your request page."; err.hidden = false; inp.setAttribute("aria-invalid", "true"); inp.focus(); } },
      field("Open a request from its private link", inp), err, el("div", { class: "row-btns" }, el("button", { class: "btn", type: "submit" }, "Open the request"))));
  }
  const signedInAs = () => !S.user || !S.user.email || (S.user.app_metadata || {}).provider === "apple" ? null : el("p", { class: "fine" }, "You are signed in as ", el("bdi", { translate: "no" }, S.user.email), ". To come back later, sign in with this email and your password.");
  function cohostDone() {
    return el("div", { class: "wrap wizard" }, el("div", { class: "success" }, el("div", { class: "ok" }, "✓"), el("h1", { class: "ok-h" }, "Submitted"), el("p", { class: "lead" }, mailOn() ? "Every profile is reviewed before it is approved. Check your dashboard for the result." : "Every profile is reviewed before it is approved. Pairhost sends no email about the result, so look at your dashboard. Once you are approved, open Requests offered to you at least once a day. Pairhost sends no email or text about a new request."), signedInAs()), noticeCard({ who: "cohost", joined: true }),
      el("div", { class: "row-btns" }, el("a", { class: "btn primary lg", href: "/me", onclick: () => { WZ.cohost = {}; saveWz("cohost"); } }, "My dashboard")));
  }
  const REMOTE_SERVICES = ["Guest messaging", "Pricing and calendar", "Listing and photo direction", "Reviews and reporting", "Coordinating local cleaners and handymen"];
  const cap = (x) => String(x || "").trim().toLowerCase().replace(/(^|[^a-z0-9])([a-z])/g, (m, a, b) => a + b.toUpperCase());
  function tzSelect(cur) {
    const TZ_NEW = { "Africa/Asmera": "Africa/Asmara", "Asia/Calcutta": "Asia/Kolkata", "Asia/Katmandu": "Asia/Kathmandu", "Asia/Saigon": "Asia/Ho_Chi_Minh", "Asia/Rangoon": "Asia/Yangon", "Europe/Kiev": "Europe/Kyiv", "America/Godthab": "America/Nuuk", "Atlantic/Faeroe": "Atlantic/Faroe", "Pacific/Truk": "Pacific/Chuuk", "Pacific/Ponape": "Pacific/Pohnpei", "Pacific/Enderbury": "Pacific/Kanton", "America/Buenos_Aires": "America/Argentina/Buenos_Aires", "America/Catamarca": "America/Argentina/Catamarca", "America/Cordoba": "America/Argentina/Cordoba", "America/Jujuy": "America/Argentina/Jujuy", "America/Mendoza": "America/Argentina/Mendoza", "America/Indianapolis": "America/Indiana/Indianapolis", "America/Louisville": "America/Kentucky/Louisville", "Asia/Ulan_Bator": "Asia/Ulaanbaatar", "Asia/Choibalsan": "Asia/Ulaanbaatar" };
    let zones = []; try { zones = [...new Set(Intl.supportedValuesOf("timeZone").map((z) => TZ_NEW[z] || z))].sort(); } catch (_) {}
    if (cur && TZ_NEW[cur]) cur = TZ_NEW[cur];
    if (!zones.length) zones = ["America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "America/Mexico_City", "America/Toronto", "Europe/London", "Europe/Dublin", "Europe/Lisbon", "Europe/Madrid", "Europe/Paris", "Europe/Rome", "Asia/Manila", "Australia/Sydney"];
    if (cur && !zones.includes(cur)) zones.push(cur);   // Tester T9: a saved zone stays, also one this browser does not list
    const sel = el("select", { name: "timezone" }, el("option", { value: "" }, "Choose your time zone"), zones.map((z) => el("option", { value: z }, `${z.replace(/_/g, " ")}`)));
    sel.value = cur || "";
    return sel;
  }
  const codeOfCountry = (name) => (COUNTRY_NAMES.find(([, n]) => n === name) || [null])[0] || (isUS(name) ? "US" : null);
  const nameOfCountry = (code) => (COUNTRY_NAMES.find(([c]) => c === code) || [null, code])[1];
  const areaLabel = (a) => [a.admin || (a.towns || [])[0], nameOfCountry(a.country)].filter(Boolean).join(", ");
  function areasEditor(start) {
    const list = el("div", { class: "areas" }); let n = 0;
    const addRow = (a) => {
      const k = n++; const pf = placeFields({ countryName: `area_country_${k}`, regionName: `area_region_${k}`, country: a && a.country ? nameOfCountry(a.country) : "", region: (a && a.admin) || "", regionHint: "The state, province, county or region you cover.", again: a && a.again });
      const towns = el("input", { name: `area_towns_${k}`, placeholder: "Leave empty for the whole region", value: ((a && a.towns) || []).join(", ") });
      const row = el("div", { class: "area-row", "data-k": String(k) }, el("div", { class: "two" }, pf.country, pf.state, pf.region),
        field("Towns or cities (optional)", towns, "Separate with commas. Leave empty to take homes anywhere in this region."),
        k > 0 ? el("button", { class: "btn small", type: "button", onclick: () => { const prev = row.previousElementSibling; row.remove(); list.dispatchEvent(new Event("change", { bubbles: true })); ((prev && prev.querySelector("select, input")) || add).focus(); } }, "Remove this area") : null);
      towns.addEventListener("paste", (e) => { const t = e.clipboardData && e.clipboardData.getData("text"), list = townLines(t); if (!list) return; e.preventDefault(); towns.setRangeText(list, towns.selectionStart, towns.selectionEnd, "end"); towns.dispatchEvent(new Event("input", { bubbles: true })); });
      row._pf = pf; row._towns = towns; applyInputHints(row); list.append(row);
    };
    (start && start.length ? start : [null]).forEach(addRow);
    const add = el("button", { class: "btn small", type: "button", onclick: () => { addRow({ country: codeOfCountry(list.querySelector(".area-row")._pf.cSel.value) }); list.lastChild.querySelector("select").focus(); } }, "Add another area");
    const read = (draft) => [...list.querySelectorAll(".area-row")].map((r) => ({ country: codeOfCountry(r._pf.cSel.value), admin: r._pf.regionValue() || null, ...(draft && r._pf.again() ? { again: 1 } : {}),
      towns: draft ? townsTyped(r._towns.value) : townsTyped(townCut(r._towns.value)).slice(0, TOWNS_MAX) })).filter((a) => a.country || (draft && (a.admin || a.towns.length || a.again)));   // the draft keeps what was typed beside no country
    return { node: el("div", {}, list, add), read };
  }
  const townLines = (t) => { const l = String(t || "").split(/[\r\n]+/).map((x) => x.trim().replace(/[,;]+$/, "")).filter(Boolean); return l.length > 1 ? l.join(", ") : null; };
  const TOWNS_MAX = 30;   // as many as the database keeps for one area (0058)
  const townsTyped = (v) => String(v || "").split(",").map((x) => x.trim().replace(/\s+/g, " ")).filter(Boolean);
  const townErrs = (rows) => rows.flatMap((r) => { const v = r._towns.value, n = townsTyped(v).length, q = askTown(v);
    return n > TOWNS_MAX ? [[`One area holds up to ${TOWNS_MAX} towns and you typed ${n}. Take out ${n - TOWNS_MAX}, or leave the box empty for the whole region.`, r._towns.name]] : q ? [[townAsk(q), r._towns.name, q]] : []; });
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
    const input = el("input", { name: "code", value: d.code || q, placeholder: "Optional", autocomplete: "off", autocapitalize: "characters", maxlength: 24, "aria-label": "Founding or teacher code" });
    const msg = el("div", { class: "founding-msg", "aria-live": "polite" });
    let board = null, t = null, seq = 0, last = null;
    const say = (...nodes) => { const words = nodes.map((n) => n.textContent).join("|"); if (words === last) return; last = words; msg.replaceChildren(...nodes); };
    const ask = async (fn, args) => { try { return (await sb.rpc(fn, args)) || {}; } catch (e) { return { error: e }; } };
    const paint = async () => {
      const my = ++seq; let market = foundingMarket(form); const code = input.value.trim(); d.code = code;   // an answer that comes after a newer check has begun is thrown away
      let chk = null; if (code && sb) { const r = await ask("founding_check", { p_code: code, p_market: market && !market.pending ? market : null }); if (my !== seq) return; chk = r.error ? null : r.data; }
      if (chk && chk.ok && chk.kind === "student") return say(el("b", {}, `Code accepted: your first ${chk.months} months are free from the day we start charging. Until then, everything is free.`));
      if (market && market.pending) return say(el("span", {}, "Choose the state or region of your first area to see the founding places left there."));
      if (!board && sb) { const r = await ask("founding_board"); if (my !== seq) return; board = r.error ? null : r.data || null; }
      let row = market && board && (board.markets || []).find((x) => x.market === market);
      if (market && !row && sb) { const r = await ask("founding_left", { p_market: market }); if (my !== seq) return; if (!r.error && typeof r.data === "number") row = { market, left: r.data }; }
      const place = row ? `Founding places left for ${mktLabel(row.market)}: ${row.left} of ${board ? board.cap : 10}.` : market && chk && chk.left != null ? `Founding places left in ${mktLabel(market)}: ${chk.left} of ${board ? board.cap : 10}.` : "";
      const still = " You can still join. During prelaunch every request is free.", out = [];
      if (!market) { if (code) out.push(el("span", {}, "Say where you work above, then the code is checked for that market.")); }
      else if (!code) { if (place) out.push(el("b", {}, place), el("span", {}, " Have a founding code? Add it for 12 months free. A teacher's code goes in the same box.")); }
      else if (chk && chk.ok) out.push(el("b", {}, "Founding code accepted: your first 12 months are free from the day we start charging. Until then, everything is free."), el("span", {}, ` ${place || ""} The place is held when you press Join as a co-host and confirmed when your profile is approved.`));
      else if (chk && chk.reason === "full") out.push(el("b", {}, `The ${board ? board.cap : 10} founding places for ${mktLabel(market)} are taken.`), el("span", {}, still));
      else if (chk && chk.reason === "off") out.push(el("b", {}, "That code is switched off."), el("span", {}, still + (place ? " " + place : "")));
      else if (chk) out.push(el("b", {}, "That code is not valid."), el("span", {}, still + (place ? " " + place : "")));
      else out.push(el("span", {}, "Could not check the code. You can still join."));
      say(...out, el("span", { class: "hint", style: "display:block;margin-top:6px" }, "Founding places are counted per market: a state or region of a country, and one pool for remote co-hosts."));
    };
    const later = () => { clearTimeout(t); t = setTimeout(() => { paint().catch(() => {}); }, 250); };
    form.addEventListener("input", later); form.addEventListener("change", later);
    box.append(field("Founding or teacher code", input), msg); later(); return box;
  }
  function viewJoinCohost(landing, remote) {   // remote: /remote-co-hosts
    const h1 = remote ? REMOTE_COPY.h1 : "Join as a co-host";
    setMeta(S.myCohost ? "Edit your co-host profile · Pairhost" : remote ? REMOTE_COPY.title : "Join as a co-host · Pairhost", remote ? REMOTE_COPY.desc : JOIN_COPY.desc, remote ? REMOTE_COPY.path : "/cohosts");
    const d = WZ.cohost, h = () => el("h1", { "data-page-h1": S.user ? null : "" }, h1);
    if (!S.loaded) return el("div", { class: "wrap wizard" }, h(), el("p", { class: "sub" }, "Loading…"));
    wzOwned("cohost"); if (d.done) return cohostDone();   // whose it is first: another account, or nobody signed in, gets the form and not somebody else's Submitted page
    if (S.user && S.meState === "error") return accountError();
    const editing = !!(S.user && S.myCohost), short = !editing; // a signed-out visitor always gets the two-step flow with the account fields first
    const resume = !editing && !WZ_SEEN.cohost && wzHasDraft(d); if (resume && S.user) return wzResumeCard("cohost", h1, "co-host profile");
    if (!resume) WZ_SEEN.cohost = true;
    const steps = short ? ["Join"] : ["Business", "Where", S.myCohost && S.myCohost.facts_at == null ? "Your work" : "Your work and fee"]; const i = short ? 0 : editStep(d); // editing (no fee was ever given, so step 3 names none): internal steps 1 to 3 (cleanup v219: only what the matcher and the request flow read)
    if (short && !resume) { funnel("join_view"); funnel(`join_step_${i + 1}`); }
    const J = JOIN_COPY;
    const slim = short && (!!S.user || wzHasDraft(d)); // signed in, or carrying on with a saved draft: the heading and the form come first; a visitor who is not signed in keeps the answers under them
    const col = short ? el("div", { class: "req-main" }) : null;
    const toRemote = () => remote ? null : el("p", { class: "fine jl-remote" }, REMOTE_COPY.from + " ", el("a", { href: REMOTE_COPY.path }, REMOTE_COPY.fromLink));
    const top = (sub) => el("header", { class: "jl-hero jl-solo" }, el("div", { class: "jl-copy" }, el("p", { class: "eyebrow" }, J.eyebrow), h(), el("p", { class: "sub" }, sub), el("p", { class: "fine" }, J.fine)));
    const under = () => [el("h2", { class: "say jl-formhd", id: "join-form" }, J.form), el("div", { class: "req-layout single" }, col)];
    const after = (rules, list, extra, ...tail) => { const F = faqFolds();
      const box = el("div", { class: "jl-after" }, el("ul", { class: "jl-rules" }, rules.map((t) => el("li", {}, ico("check"), el("span", {}, t)))), toRemote(),
        el("div", { class: "help-doc" }, el("div", { class: "help-group" }, list.map((s) => F.item(s.q, el("div", { class: "qa" }, el("div", { class: "a" }, qaParts(s, ...extra(s)))), { "data-qa": s.id })))),
        ...tail);
      if (!slim || resume) F.land(); return box; };   // after Continue the page stays on the form
    const answers = () => remote
      ? after(REMOTE_COPY.rules, REMOTE_COPY.qa, (s) => [s.links ? el("ul", { class: "jl-links" }, s.links.map(([href, text]) => el("li", {}, el("a", { href }, text)))) : null])
      : after(J.rules, J.qa, (s) => [
        s.id === "jl-why" ? el("p", { class: "fine" }, "Airbnb's rules are from its Help Centre, read 21 December 2026: ", extLink(SRC.req, "requirements to join"), " and ", extLink(SRC.where, "where the network runs"), ".") : null,
        s.id === "jl-see" ? requestSample() : null,
        s.id === "jl-cost" ? el("p", { class: "jl-more" }, el("a", { class: "btn btn-arrow", href: "/pricing" }, "Pricing in full")) : null], readSec(J.read));
    if (resume) { const card = wzResumeCard("cohost", h1, "co-host profile"), t = card.querySelector("h1"); if (t) t.setAttribute("data-page-h1", ""); card.append(answers()); return card; }
    const wrap = slim
      ? el("div", { class: "wrap cohost-one" }, el("header", { class: "lhead" }, el("p", { class: "eyebrow" }, J.eyebrow), h(), el("p", { class: "sub" }, J.fine), toRemote()), el("div", { class: "req-layout single" }, col), S.user ? null : answers())
      : short
      ? el("div", { class: "wrap cohost-one join-landing" }, top(remote ? REMOTE_COPY.sub : J.sub), ...under(), answers())
      : el("div", { class: "wrap wizard cohost-one" }, el("h1", {}, "Edit your co-host profile"), el("p", { class: "sub" }, "Three short steps. What you enter here decides which requests are offered to you, apart from those sent through your own link. Owners see your name and contact details only after they choose you, or your first name and last initial if they used your request link."), stepper(steps, i - 1), el("p", { class: "qstep-n" }, `Step ${i} of ${steps.length}`),
          (i === 1 || EDIT_KEPT || !(history.state || {}).in) && (d.typed || []).length ? el("div", { class: "note", style: "margin:0 0 16px", "data-unsaved": "" }, el("p", { style: "margin:0 0 10px" }, "Changes you made here before and did not save are filled in. They count once you press Save changes at the end."), el("button", { class: "btn", type: "button", onclick: () => { WZ.cohost = { step: 1 }; saveWz("cohost"); render(); } }, "Go back to my saved profile")) : null);
    const form = wizardForm();
    const back = (to) => el("button", { class: "btn", type: "button", onclick: () => stepBack("cohost", to, form) }, "Back");
    form.noValidate = true;
    const next = (fn, final) => async (e) => { e.preventDefault(); const b = form.querySelector("button[type=submit]"), press = mark(b); b.disabled = true; formMsg(form, "");
      { const r = requiredMissing(form), picks = askOnce(form, form._picks ? form._picks() : [], true);  // picks: [phrase, field name] pairs for option groups that need an answer
        if (r.all.length || picks.length) {
          fieldErrs(form); const targets = [], names = new Set(), shown = [];   // shown: what was marked, a question among them with its text
          [...r.empty.map((x) => [x, "Fill in"]), ...r.bad.map((x) => [x, "Check"])].forEach(([x, verb]) => { if (names.has(x.name)) return; names.add(x.name); const g = markField(form, x.name, `${verb} ${fieldLabel(x)}${/[?.]$/.test(fieldLabel(x)) ? "" : "."}`); if (g) { targets.push(g); shown.push([]); } });
          picks.forEach((x) => { const [msg, name] = x; if (names.has(name)) return; names.add(name); const g = markField(form, name, msg); if (g) { targets.push(g); shown.push(x); } });
          targets.sort((a, c) => (a.compareDocumentPosition(c) & 4 ? -1 : 1)); const first = targets[0]; const f0 = first && (first.matches("input,select,textarea,button") ? first : first.querySelector("input,select,textarea"));
          const n = shown.filter((x) => !x[2]).length; formMsg(form, fixCount(shown) + (n > 1 ? " Each is marked at its field." : n ? " It is marked above." : ""));
          if (first) first.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" }); if (f0) try { f0.focus({ preventScroll: true }); } catch (_) {}
          const clear = (e) => { const x = e.target; if (!x || !x.name) return; const line = form.querySelector("#err-" + CSS.escape(x.name)); if (!line) return; const ok = x.type === "radio" || x.type === "checkbox" ? form.querySelector(`[name="${CSS.escape(x.name)}"]:checked`) : String(x.value).trim() && (!x.validity || x.validity.valid); if (ok) { line.remove(); form.querySelectorAll(`[name="${CSS.escape(x.name)}"]`).forEach((y) => { y.removeAttribute("aria-invalid"); if (y.dataset.hintId) y.setAttribute("aria-describedby", y.dataset.hintId); else y.removeAttribute("aria-describedby"); }); } };
          form.addEventListener("input", clear); form.addEventListener("change", clear);
          b.disabled = false; return; } }
      keepStop(form);
      try { Object.assign(d, readForm(form)); if (fn) await fn(press); if (final || press.place !== PLACE) return; d.step = i + 1; saveWz("cohost"); editGo(i + 1); render(); } catch (err) { formMsg(form, plainErr(err)); b.disabled = false; } };
    const m = editing ? S.myCohost : null;
    const needAccount = () => { try { Object.assign(d, readForm(form)); } catch (_) {} d.step = 0; saveWz("cohost"); toast(NEED_ACCOUNT, "err"); render(); };
    if (m) { editFill(d, { business_name: m.business_name, display_name: m.display_name || shortName(S.profile?.full_name || ""), business_type: m.business_type, years_experience: m.years_experience || null, properties_managed: m.properties_managed || null, headline: m.headline, towns: m.towns, remote_ok: m.remote_ok ? ["yes"] : [], hosting_style: m.hosting_style, property_tiers: m.property_tiers, services: m.services, specialties: m.specialties || [], capacity_open: m.capacity_open, bed_min: m.bed_min, bed_max: m.bed_max, capacity_when: m.capacity_when, fee_model: m.fee_model, fee_low: m.fee_low, fee_high: m.fee_high, onboarding_fee: m.onboarding_fee, min_term_months: m.min_term_months, response_time_hours: m.response_time_hours, bio: m.bio, how_i_work: m.how_i_work, properties_i_take_on: m.properties_i_take_on, intro_video_url: m.intro_video_url, insured: m.insured ? ["yes"] : [], registered_business: m.registered_business ? ["yes"] : [], insurance_doc_path: m.insurance_doc_path, portfolio: m.portfolio, photo_url: m.photo_url, prefilled: true }); saveWz("cohost");
      const whose = S.user.id, keep = () => { if (S.user?.id !== whose || WZ.cohost !== d) return; try { const o = readForm(form); Object.assign(d, o); if (form._areas) d.areas = form._areas.read(true); if ("languages" in o) d.languages_text = o.languages; saveWz("cohost"); } catch (_) {} };
      const later = (e) => { editTyped(d, e.target.name || (e.target.closest(".areas") ? "areas" : "")); keepSoon(form, keep, 300); }; form.addEventListener("input", later); form.addEventListener("change", later); }
    if (i === 0 && !short) { form.append(accountStep(d), el("button", { class: "btn primary lg", type: "submit" }, "Continue")); form.onsubmit = next(async () => { if (!sb) throw new Error("We could not reach Pairhost. Check your connection and try again."); await ensureAccount(d, "cohost"); }); }
    if (short) { const sel = d.towns || []; const joinErr = formErr(); form.noValidate = true;
      const signinNow = el("p", { class: "fine", style: "text-align:left;margin:0", hidden: true }, linkBtn("Sign in with this email", () => { const view = signinView(curPath()); view.querySelector("input[name=email]").value = cleanEmail(d.email); openModal(view); }));
      const phone = phoneBox(el("input", { type: "tel", name: "phone", autocomplete: "tel", inputmode: "tel", placeholder: "Number", value: d.phone || "" }), "phone_cc", true);
      form.classList.add("numbered");
      const fold = (label, open, ...kids) => el("details", { class: "req-more jl-fold", open }, el("summary", {}, label), ...kids);
      const business = () => field("Business name", el("input", { name: "business_name", required: true, value: d.business_name || "" }), "Working solo? Use your own name.");
      const mobile = () => fold("Add a mobile number (optional)", !!d.phone, fieldLabelled("Mobile phone (optional)", phone.row, "Any country. Choose the code, then type the number. Owners see it only after they choose you.", true));   // the fold already says it
      form.append(el("h2", { class: "form-sec" }, "Where do you work?"),
        workChoice(remote && ![].concat(d.work_on || []).length ? ["remote"] : d.work_on),   // a saved choice wins over the preset
        (() => { const ed = areasEditor(d.areas); form._areas = ed; return el("div", { class: "workarea wa-onsite", hidden: true }, el("h3", {}, "Areas you cover on site"), ed.node); })(),
        el("div", { class: "workarea wa-onsite" }, el("h2", { class: "form-sec" }, "What do you do on site?"), el("p", { class: "hint" }, "Tick what you offer. Requests are offered to you only for help you tick."), checks("services", T.services, d.services || [])),
        el("div", { class: "workarea wa-remote", hidden: true }, el("h2", { class: "form-sec" }, "What can you do remotely?"), checks("remote_services", REMOTE_SERVICES, d.remote_services || []),
          field("Languages you speak", el("input", { name: "languages", value: d.languages ?? "", placeholder: LANG_EG }), LANG_HINT),
          fold("Add your time zone and working hours (optional)", !!(d.timezone || hoursSet(d.work_from) || hoursSet(d.work_to)), el("div", { class: "stack" }, field("Your time zone", tzSelect(d.timezone)), hoursFields(d.work_from, d.work_to)))),
        sitesField(d.sites),
        el("h2", { class: "form-sec" }, S.user ? "Your business" : "Your account"), S.user ? el("div", { class: "stack" }, el("div", { class: "note" }, `Signed in as ${S.user.email}. This account has no co-host profile yet; the form below makes it.`), business(), mobile()) : el("div", { class: "stack" }, refNote(), appleButton(curPath()), el("div", { class: "two" }, field("Your name", el("input", { name: "full_name", required: true, autocomplete: "name", value: d.full_name || "" }), "Owners do not see your name until they choose you, unless you give them your own request link. They then see your first name and last initial. You can change that later in Edit profile."), business()),
          el("div", { class: "two" }, field("Email", el("input", { type: "email", name: "email", required: true, autocomplete: "email", value: d.email || "" }), "For signing in. An owner sees it only after they choose you."), field("Password", el("input", { type: "password", name: "password", required: true, minlength: 8, placeholder: "8+ characters", autocomplete: "new-password" }), "At least 8 characters.")),
          mobile()),
        el("p", { class: "fine", style: "text-align:left" }, "Your fee, years and homes are asked the first time you put yourself forward."),
        foundingBlock(form, d),
        el("p", { class: "fine", style: "text-align:left" }, "You must be 18 or older. By joining, you agree to ", termsLink(), "."),
        joinErr, el("button", { class: "btn primary lg", type: "submit" }, "Join as a co-host"), signinNow, el("p", { class: "fine", style: "text-align:left;margin:8px 0 0" }, "Free. No card. Owners never see your email, phone, website, business name or full name until the owner chooses you. You can change your answers later in Edit profile."));
      wireWorkMode(form); applyInputHints(form); enterGoesOn(form); nameGroups(form, ["work_on", "services", "remote_services"]);
      { const whose = S.user?.id, keep = () => { if (whose && S.user?.id !== whose) return;   /* the account left while this timer waited: its draft is gone and stays gone */ try { const o = readForm(form); delete o.password; Object.assign(d,  /* saveWz leaves the password out of storage; d keeps it for a submit in flight */ o); d.work_on = [].concat(o.work_on || []); if (form._areas) d.areas = form._areas.read(true); saveWz("cohost"); } catch (_) {} };
        const later = () => keepSoon(form, keep, 400); form.addEventListener("input", later); form.addEventListener("change", later); }
      { phone.start(d.phone_cc);   // the picker follows the country they work in on site, until they choose a code themselves
      const near = () => { const ct = form.querySelector("select[name=area_country_0]"); if (ct && ct.value && form.querySelector("input[name=work_on][value=onsite]:checked")) phone.follow(ct.value); };
      form.addEventListener("change", near); near(); }
      const check = (o) => {
        const E = [];
        if (!S.user) {
          if (!nameOk(o.full_name)) E.push(["Type your name.", "full_name"]);
          if (String(o.business_name || "").trim().length < 2) E.push(["Type your business name, or your own name if you work solo.", "business_name"]);
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail(o.email))) E.push(["Type the email you will sign in with.", "email"]);
          if (String(o.password || "").length < 8) E.push(["Choose a password of at least 8 characters.", "password"]);
        } else if (String(o.business_name || "").trim().length < 2) E.push(["Type your business name, or your own name if you work solo.", "business_name"]);
        { const r = phoneFull(o.phone, o.phone_cc); if (r.kind !== "ok" && r.kind !== "empty") E.push([codeMsg(r.kind) + " Or leave it empty.", "phone"]); }
        const on = [].concat(o.work_on || []);
        if (!on.length) E.push(["Choose where you work: on site, remote, or both.", "work_on"]);
        if (on.includes("onsite")) {
          [...form.querySelectorAll(".area-row")].filter((r) => !r._pf.cSel.value || !r._pf.regionValue()).forEach((bad) => E.push(!bad._pf.cSel.value ? ["Choose the country you work in.", bad._pf.cSel.name] : [isUS(bad._pf.cSel.value) ? "Choose the state you work in." : "Type the region or state you work in.", bad.querySelector("select[data-us]:not([disabled])") ? bad.querySelector("select[data-us]").name : bad.querySelector("input[name^=area_region]").name]));
          E.push(...townErrs([...form.querySelectorAll(".area-row")]));
          if (!(o.services || []).length) E.push(["Tick at least one thing you do on site.", "services"]);
        }
        if (on.includes("remote") && !(o.remote_services || []).length) E.push(["Tick at least one thing you can do remotely.", "remote_services"]);
        if (on.includes("remote") && !langList(o.languages).length) E.push([LANG_NEED, "languages"]);
        if (on.includes("remote") && hoursErr(o)) E.push([hoursErr(o), hoursAt(o)]);
        return E.length ? E : null;
      };
      const validate = liveCheck(form, joinErr, check);
      const someWork = (o) => [].concat(o.work_on || []).length > 0;
      col.append(formProgress(form, [{ fields: ["work_on"], prefix: "area_", need: someWork }, { fields: ["services", "remote_services", "languages", "timezone", "work_to"], need: someWork }, { fields: ["full_name", "business_name", "email", "phone", "password"] }], check));
      form.onsubmit = async (e) => { e.preventDefault(); const b = form.querySelector("button[type=submit]"); if (b.disabled || !validate()) return; const ready = b.textContent; joining = true; b.disabled = true; b.textContent = "Joining..."; const press = mark(b); showErr(joinErr, ""); signinNow.hidden = true;
        const wait = el("p", { class: "fine", style: "text-align:left;margin:8px 0 0" }, "Saving your profile. This can take up to a minute on a slow line."); (b.closest(".row-btns") || b).after(wait); sayLive(wait.textContent);
        track("join_press");   // every answer is there and Join was pressed; join_submit or join_refused follows
        try { if (!sb) throw new Error("We could not reach Pairhost. Check your connection and try again."); const o = readForm(form); Object.assign(d, o); if (o.email) d.email = cleanEmail(o.email);
          const on = [].concat(o.work_on || []); d.work_on = on; const onsite = on.includes("onsite"), remote = on.includes("remote");
          const areas = onsite ? form._areas.read() : []; d.areas = areas; const mode = onsite && remote ? "both" : remote ? "remote" : "onsite";
          let ph = null; if (o.phone) { ph = phoneFull(o.phone, o.phone_cc).value || null; d.phone = ph; }
          const fresh = !S.user;
          if (fresh) { const { data: jc } = await sb.rpc("cohost_join_check"); if (jc && jc.ok === false) throw new Error(jc.message); }
          await ensureAccount(d, "cohost"); if (!S.user) throw new Error("Could not sign you in. Try again.");
          const have = async (again) => { WZ.cohost = {}; saveWz("cohost"); if (again) { await loadMe(); await loadData(); } if (press.place !== PLACE) return rerender(); go("/me"); toast("You already have a co-host profile. Here it is."); };
          if (S.myCohost) return await have();
          const towns = []; const dn = d.display_name || shortName(d.full_name || S.profile?.full_name || "") || "Co-host";
          const row = { user_id: S.user.id, slug: d.business_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Math.random().toString(36).slice(2, 6), business_name: d.business_name, display_name: dn, business_type: "solo", headline: null, towns, counties: [...new Set(towns.map((t) => (HM.townBySlug(t) || {}).county).filter(Boolean))], remote_ok: remote, work_mode: mode, onsite, remote, areas, country: areas[0] ? nameOfCountry(areas[0].country) : null, region: areas[0] ? areas[0].admin : null, remote_services: remote ? [].concat(d.remote_services || []) : [], languages: remote ? langList(d.languages) : [], timezone: remote ? d.timezone || null : null, invite_code: (d.code || "").trim().toUpperCase() || null, years_experience: 0, properties_managed: 0, hosting_style: [], property_tiers: [], services: onsite ? [].concat(d.services || []) : [], specialties: [], capacity_open: 1, capacity_when: "now", accepting_clients: true, fee_model: "percentage", fee_low: null, fee_high: null, portfolio: [], hue: Math.floor(Math.random() * 360), ...fitPatch(o, remote) };
          JOIN_SENT[row.slug] = JSON.stringify(Object.fromEntries(JOIN_FIELDS.filter((k) => k in row).map((k) => [k, row[k]])));
          const { error } = await onceMore(() => sb.from("cohost_profiles").insert(row).select().single(),
            async () => { const { data: p, error: pe } = await sb.from("cohost_profiles").select("slug").eq("user_id", row.user_id).maybeSingle(); return pe ? null : !p ? false : p.slug === row.slug || null; }, press);
          if (error) { if (fresh && d._created) { delete d._created; throw said(await undoJoin(error)); }
            const there = await savedJoin(row, press); if (there === "other") return await have(true); if (!there) throw error; }
          track("cohost_profile_submitted", { areas: areas.length, short: true, mode }); track("join_submit");
          { const { error: pe } = await onceMore(() => sb.from("profiles").update({ role: S.profile?.role === "owner" ? "both" : "cohost", ...(ph ? { phone: ph } : {}) }).eq("id", S.user.id), undefined, press); if (pe && ph) phoneLost(S.user.id); }
          WZ.cohost = { done: true }; saveWz("cohost"); await loadMe(); await loadData(); (press.place === PLACE ? render : rerender)();
        } catch (err) { b.disabled = false; b.textContent = ready; refocus(b); showErr(joinErr, err && err.said ? err.message : netText(err && err.message) ? saveFailText("Your profile", err) : /too many (requests|sign-ups)/i.test(String(err && err.message)) ? plainErr(err) : authText(err)); signinNow.hidden = !(err && err.signin); { const m = String((err && err.message) || ""); track("join_refused", { why: errKind(m) || (/already/i.test(m) ? "exists" : "said") }); } } finally { joining = false; wait.remove(); } }; }
    if (!short && i === 1) { form.append(el("div", { class: "two" }, field("Business name", el("input", { name: "business_name", required: true, value: d.business_name || "" }), "Working solo? Use your own name."), field("Name the owner sees", el("input", { name: "display_name", required: true, value: d.display_name || shortName(d.full_name || S.profile?.full_name || ""), placeholder: "First name and last initial" }), "The owner sees it after they choose you.")),
      el("div", { class: "row-btns" }, el("span", {}), el("button", { class: "btn primary lg", type: "submit" }, "Continue"))); form.onsubmit = next(); }
    if (!short && i === 2) {
      const cur = m || {}; const ed = areasEditor(d.areas ?? cur.areas); form._areas = ed;
      form.append(el("p", { class: "hint" }, "Requests are offered to you for homes in the areas you cover on site, and for remote help if you work remotely."),
        workChoice(d.work_on ?? workOnOf(cur)),
        el("div", { class: "workarea wa-onsite" }, el("h2", { class: "form-sec" }, "Areas you cover on site"), ed.node),
        el("div", { class: "workarea wa-remote" }, el("h2", { class: "form-sec" }, "What can you do remotely?"), checks("remote_services", REMOTE_SERVICES, d.remote_services || cur.remote_services || []),
          el("div", { class: "two" }, field("Languages you speak", el("input", { name: "languages", value: d.languages_text ?? (cur.languages || []).join(", "), placeholder: LANG_EG }), LANG_HINT), field("Your time zone", tzSelect(d.timezone ?? cur.timezone))), hoursFields(d.work_from ?? cur.work_from, d.work_to ?? cur.work_to)),
        sitesField(d.sites ?? cur.sites),
        el("div", { class: "row-btns" }, back(1), el("button", { class: "btn primary lg", type: "submit" }, "Continue")));
      wireWorkMode(form);
      form._picks = () => { const o = readForm(form), on = [].concat(o.work_on || []), out = [];
        if (!on.length) out.push(["Choose where you work: on site, remote, or both.", "work_on"]);
        if (on.includes("onsite")) [...form.querySelectorAll(".area-row")].forEach((r) => { if (!r._pf.cSel.value) out.push(["Choose the country you work in.", r._pf.cSel.name]); else if (!r._pf.regionValue()) { const n = r.querySelector("[name^=area_region_]:not([disabled])"); if (n) out.push(["Give this area its state or region.", n.name]); } });
        if (on.includes("onsite")) out.push(...townErrs([...form.querySelectorAll(".area-row")]));
        if (on.includes("remote") && !(o.remote_services || []).length) out.push(["Tick at least one thing you can do remotely.", "remote_services"]);
        if (on.includes("remote") && !langList(o.languages).length) out.push([LANG_NEED, "languages"]);
        if (on.includes("remote") && hoursErr(o)) out.push([hoursErr(o), hoursAt(o)]);
        return out; };
      form.onsubmit = next(async (press) => { const o = readForm(form); const on = [].concat(o.work_on || []); const onsite = on.includes("onsite"), remote = on.includes("remote");
        if (!on.length) throw new Error("Choose where you work: on site, remote, or both.");
        const areas = onsite ? ed.read() : [];
        if (onsite && (!areas.length || [...form.querySelectorAll(".area-row")].some((r) => !r._pf.cSel.value || !r._pf.regionValue()))) throw new Error("Give each area its country and state or region.");
        if (remote && !(o.remote_services || []).length) throw new Error("Tick at least one thing you can do remotely.");
        if (remote && !langList(o.languages).length) throw new Error(LANG_NEED);
        if (remote && hoursErr(o)) throw new Error(hoursErr(o));
        d.work_on = on; d.areas = areas; d.languages_text = o.languages;
        if (m) { const patch = { onsite, remote, areas, work_mode: onsite && remote ? "both" : remote ? "remote" : "onsite", ...(remote ? { remote_services: [].concat(o.remote_services || []), languages: langList(o.languages), timezone: o.timezone || null } : {}), ...fitPatch(o, remote, m) };
          const { error } = await onceMore(() => sb.from("cohost_profiles").update(patch).eq("id", m.id), undefined, press); if (error) throw error; Object.assign(m, patch); editSaved(d, EDIT_WHERE); } });
    }
    const remoteOnly = (d.work_on || []).length ? !d.work_on.includes("onsite") : !!(m && m.work_mode === "remote");
    if (!short && i === 3) { const later = !!m && m.facts_at == null, ff3 = later ? { read: () => ({ errs: [], patch: {} }) } : factsFields(m, d); form.append(   // never given (short join): asked at the first "Put me forward", not by an edit of anything else
      ...(later ? [el("p", { class: "hint" }, "Your fee, years and homes are asked the first time you put yourself forward.")] : [el("h2", { class: "form-sec" }, "Your experience and fee"), el("p", { class: "hint" }, "Owners compare up to three co-hosts on these answers."), ff3.node]),
      remoteOnly ? null : field("What do you do on site?", checks("services", T.services, d.services || []), "Requests are offered to you only for help you tick."),
      el("h2", { class: "form-sec" }, "How much more you can take on"),
      el("div", { class: "two" }, field("How many more homes can you take on?", el("input", { type: "number", name: "capacity_open", min: 0, max: 50, required: true, value: d.capacity_open ?? "" }), "0 means you are full: no new requests are offered to you until you raise it." + (LINKS_ON ? " Requests sent through your own link still come to you: turn the link off on your dashboard to stop those." : "")), field("When can you start?", el("input", { name: "capacity_when", value: d.capacity_when === "now" ? "" : d.capacity_when || "", placeholder: "now, Jan 2027" }))),
      field("Home sizes you take (bedrooms)", el("div", { class: "two" }, el("input", { type: "number", name: "bed_min", min: 0, max: 20, placeholder: "Fewest", "aria-label": "Fewest bedrooms", value: d.bed_min ?? "" }), el("input", { type: "number", name: "bed_max", min: 0, max: 20, placeholder: "Most", "aria-label": "Most bedrooms", value: d.bed_max ?? "" })), "Optional. Requests outside your range are not offered to you. Leave both blank for any size."),
      el("div", { class: "note" }, m && m.status === "live" ? "Changes are saved at once and your profile stays approved. A new business name or shown name sends it back to review first. You are then taken off requests you are waiting on, and those are not offered to you again. New requests that fit are offered once it is approved. Owners who already chose you stay listed." : "Your changes are saved at once. Requests are offered to you only after your profile is approved. Owners do not see your name or contact details unless they choose you."),
      el("div", { class: "row-btns" }, back(2), el("button", { class: "btn primary lg", type: "submit" }, "Save changes")));
      form._picks = () => { const o = readForm(form); return ff3.read().errs.concat([[!remoteOnly && !(o.services || []).length, "a service you do on site", "services"]].filter((x) => x[0]).map((x) => ["Pick " + x[1] + ".", x[2]])).concat(+o.bed_min > +o.bed_max && o.bed_min !== "" && o.bed_max !== "" ? [["Fewest bedrooms must be at most the most.", "bed_max"]] : []); };
      form.onsubmit = next(async (press) => { const o = readForm(form);
        if (!remoteOnly && !(o.services || []).length) throw new Error("Pick a service you do on site.");
        if (o.bed_min !== "" && o.bed_max !== "" && +o.bed_min > +o.bed_max) throw new Error("The fewest bedrooms cannot be more than the most bedrooms.");
        if (!sb) throw new Error("Accounts are offline in this preview."); if (!S.user || !m) throw new Error("Sign in to edit your profile.");
        const cap = d.capacity_open === "" || d.capacity_open == null ? null : +d.capacity_open;
        const facts = ff3.read(); if (facts.errs.length) throw new Error(facts.errs[0][0]);
        const patch = { business_name: d.business_name, display_name: d.display_name, ...(remoteOnly ? {} : { services: [].concat(o.services || []) }), capacity_open: cap, capacity_when: d.capacity_when || "now",
          bed_min: d.bed_min === "" || d.bed_min == null ? null : +d.bed_min, bed_max: d.bed_max === "" || d.bed_max == null ? null : +d.bed_max, accepting_clients: !(cap === 0), ...facts.patch };
        const was = m.status, { data: saved, error } = await onceMore(() => sb.from("cohost_profiles").update(patch).eq("id", m.id).select().single(), undefined, press); if (error) throw error;
        track("cohost_profile_updated", { short: true });
        WZ.cohost = {}; saveWz("cohost"); await loadMe(); await loadData(); if (press.place === PLACE) go("/me"); toast(savedText(was, saved)); }, true); }
    (col || wrap).append(form); if (short) col.append(el("p", { class: "fine", style: "text-align:left;margin-top:14px" }, "Own a home and want a co-host? ", el("a", { href: "/request", style: "text-decoration:underline" }, "Find a co-host"), el("br"), "Already joined? ", linkBtn("Sign in", () => { openModal(signinView("/me")); })));
    return wrap;
  }
  const leftText = (iso) => { const h = (new Date(iso) - nowMs()) / 36e5; return h <= 0 ? "closed" : h < 1 ? "under 1 hour left" : h > 48 ? `${Math.floor(h / 24)} days left` : `${Math.floor(h)} h left`; };
  function formMsg(form, text) { let m = form.querySelector(":scope > .inline-msg.form-msg"); if (!m) { m = el("p", { class: "inline-msg err form-msg", role: "alert" }); const btns = [...form.querySelectorAll(":scope > .row-btns")].pop(); form.insertBefore(m, btns || null); } m.textContent = text; m.hidden = !text; if (text) m.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" }); return m; }
  function cardMsg(host, text, kind) { let m = host.querySelector(":scope > .inline-msg"); if (!m) { m = el("p", { class: "inline-msg", role: "status", "aria-live": "polite" }); host.append(m); } m.className = "inline-msg " + (kind || "info"); m.textContent = ""; m.hidden = !text; clearTimeout(m._fill); if (text) m._fill = setTimeout(() => { m.textContent = text; }, 60); return m; }
  const PITCH_MAX = 300;
  const STANDARD_LINES = [["start_2w", "Can start within two weeks"], ["reply_owner_day", "Replies to owners within a day"], ["reply_guest_hour", "Replies to guests within an hour"], ["report_weekly", "Sends a weekly owner report"], ["launch_new", "Has launched new listings from scratch"], ["takeover", "Has taken over listings from another manager"], ["multi_site", "Lists on more than one booking site"], ["dynamic_pricing", "Uses dynamic pricing tools"], ["own_cleaners", "Has a cleaning team they trust"], ["handyman", "Has a handyman on call"], ["visit_in_person", "Can visit the home in person"], ["insured", "Carries business liability insurance"], ["written_agreement", "Works with a written agreement"], ["trial_month", "Open to a trial month"]];
  const lineTexts = (keys) => STANDARD_LINES.filter(([k]) => (keys || []).includes(k)).map(([, v]) => v);
  const sayBlock = (keys, label) => { const xs = lineTexts(keys); return xs.length ? el("div", { class: "cand-note say" }, el("span", { class: "fine" }, label), el("ul", {}, xs.map((x) => el("li", {}, x)))) : null; };
  const cardChip = (o, open) => o.offer_status === "accepted" ? "Chosen" : o.offer_status === "picked" ? "Chosen" : o.offer_status === "forward" ? (o.owner_chose_other ? "Still waiting" : "Waiting for the owner") : open ? leftText(o.expires_at)
    : o.offer_status === "passed" ? (o.closed_reason === "withdrawn" ? "Withdrawn" : "Passed") : o.accepted_at ? "Ended" : o.owner_chose_other ? "Not chosen" : o.closed_reason === "full" ? "Full" : "Closed";
  const dayLong = (iso) => new Date(Date.parse(iso) - 13 * 36e5).toLocaleDateString((globalThis.PH_LOCALE || "en-US"), { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  const under24 = (iso) => !!iso && Date.parse(iso) - nowMs() > 0 && Date.parse(iso) - nowMs() < 864e5;
  const localMoment = (iso) => new Date(iso).toLocaleString((globalThis.PH_LOCALE || "en-US"), { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
  const placesTaken = (n, cap) => cap === 1 ? "The one place is taken: yours." : n === 1 ? `1 of ${cap} places is taken: yours.` : `${n} of ${cap} places are taken, yours included.`;
  function cardState(o, open) {
    if (o.offer_status === "forward" && o.owner_chose_other) return "The owner chose another co-host. You are still on the owner's page, in case they choose you too.";
    if (o.offer_status === "accepted") { const n = +o.chosen_count || 1; return `${n > 1 ? `The owner chose you and ${pl(n - 1, "other co-host", "other co-hosts")}.` : "The owner chose you."} Here is how to reach them.`; }
    if (o.offer_status === "picked") return `The owner chose you. Confirm to see how to reach them${o.confirm_by ? `. You have until ${dayLong(o.confirm_by)}` : ""}.`;
    if (o.offer_status === "forward") return `You put yourself forward. The owner has not chosen yet. ${placesTaken(+o.forward_count || 1, +o.forward_cap || 3)}`;
    if (open) return `Offered to ${pl(o.offered_count || 1, "co-host", "co-hosts")}. The owner sees up to three co-hosts and chooses whom to be introduced to. It is free.`;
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
    let prof = null; if (o.cohost_profile_id) { const { data, error: re } = await sb.from("cohost_profiles").select("id, years_experience, homes_now, fee_model, fee_low, fee_high, fee_currency, fee_quote, fee_basis, fee_extras, facts_at, last_lines").eq("id", o.cohost_profile_id).maybeSingle(); if (re) { done(); cardMsg(card, plainErr(re), "err"); return; } prof = data; }
    done(); if (!document.body.contains(card)) return;
    const kept = PITCH_DRAFTS.get(o.offer_id) || null;
    const ff = factsDue(prof) ? factsFields(prof, kept && kept.facts) : null;
    const ta = el("textarea", { rows: 5, maxlength: PITCH_MAX, name: "pitch", dir: "auto", autocomplete: "off", spellcheck: "true", placeholder: "For example: I have run homes like this for six years and answer guests within the hour." });
    if (kept) ta.value = kept.note;
    const count = el("span", { class: "fine pitch-count", style: "text-align:right;display:block;margin-top:4px" }, `${ta.value.length} of ${PITCH_MAX} characters`);
    const countSaid = el("span", { class: "sr-only", role: "status" }); let saidAt = 0;
    ta.addEventListener("input", () => { count.textContent = `${ta.value.length} of ${PITCH_MAX} characters`; count.classList.toggle("over", ta.value.length >= PITCH_MAX);
      const left = PITCH_MAX - ta.value.length, at = left <= 0 ? 2 : left <= 20 ? 1 : 0; if (at > saidAt) countSaid.textContent = at === 2 ? "No characters left." : `${left} characters left.`; else if (!at) countSaid.textContent = ""; saidAt = at; });
    const msg = el("p", { class: "inline-msg err form-msg", role: "alert", hidden: true });
    const lineBox = checks("lines", STANDARD_LINES, kept ? kept.lines : (prof && prof.last_lines) || []);
    const ticked = () => [...lineBox.querySelectorAll("input:checked")].map((i) => i.value);
    const capNote = el("p", { class: "fine", id: "say-cap", role: "status", style: "text-align:left;margin:6px 0 0" });
    const capLines = () => { const full = ticked().length >= 3; lineBox.querySelectorAll("input").forEach((i) => { i.disabled = full && !i.checked; }); capNote.textContent = full ? "3 of 3 chosen. Untick one to choose another." : ""; };
    lineBox.addEventListener("change", capLines); capLines();
    const lineSet = el("fieldset", { class: "say-set", "aria-describedby": "say-cap" }, el("legend", {}, "What should the owner know about you? Choose up to three."), lineBox, capNote);
    const f = el("form", { class: "form", noValidate: true, onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button[type=submit]"), press = mark(b, f); msg.hidden = true;
      const tell = (t) => { if (document.body.contains(f)) { msg.textContent = t; msg.hidden = false; return; } const c = document.body.contains(card) ? card : document.querySelector(`.lead-card[data-offer="${CSS.escape(o.offer_id)}"]`); if (c) cardMsg(c, t, "err"); };
      const shut = () => { if (document.body.contains(f)) closeModal(); };
      { const off = offlineMsg(); if (off) { msg.textContent = off; msg.hidden = false; return; } }
      fieldErrs(f); let patch = null; if (ff) { const r = ff.read(); if (r.errs.length) { const marked = r.errs.map(([m, n]) => markField(f, n, m)); msg.textContent = r.errs.length === 1 ? r.errs[0][0] : `${r.errs.length} answers need a change. Each one is marked above.`; msg.hidden = false; const bad = marked[0] && (marked[0].matches("input,select") ? marked[0] : marked[0].querySelector("input")); if (bad) bad.focus(); return; } patch = r.patch; }
      b.disabled = true; b.classList.add("is-loading");
      if (patch) { const { error: pe } = await onceMore(() => sb.from("cohost_profiles").update(patch).eq("id", prof.id), undefined, press); if (pe) { b.disabled = false; b.classList.remove("is-loading"); refocus(b); return tell((noAnswer(pe) ? "" : "Your answers could not be saved. ") + actErr(pe)); }
        if (S.myCohost && S.myCohost.id === prof.id) Object.assign(S.myCohost, patch, { facts_at: new Date().toISOString() }); }
      const args = { p_offer_id: o.offer_id, p_pitch: ta.value.trim() || null, p_lines: ticked() }, { error } = await onceMore(() => sb.rpc("lead_forward", args), undefined, press); b.classList.remove("is-loading");
      if (error) { b.disabled = false; const t = actErr(error); tell(t); refocus(b); if (/Three co-hosts|no longer open|has closed/.test(t)) { setTimeout(() => { shut(); reload(o.offer_id); }, 2500); } return; }
      PITCH_DRAFTS.delete(o.offer_id); track("lead_forward"); shut(); reload(o.offer_id); } },
      ff ? el("div", {}, el("h3", { style: "margin:0 0 4px" }, ff.has ? "Check your fee first" : "Three quick answers first"), el("p", { class: "fine", style: "text-align:left;margin:0 0 10px" }, ff.has ? "Say what your percent is counted on. It is saved to your profile, so you are asked once." : "Owners compare co-hosts on these. They are saved to your profile, so you are asked once."), ff.node) : null,
      lineSet,
      el("p", { class: "fine", style: "text-align:left;margin:0 0 12px" }, "The owner sees your experience, homes, fee, help and these lines as they are now. Changing your profile later does not change this card."),
      field("A note for the owner (optional). They see it only if they choose you.", ta, "Your contact details are shared automatically when an owner chooses you, so leave them out."), count, countSaid,
      el("p", { class: "fine", style: "text-align:left;margin:12px 0" }, "The owner sees up to three co-hosts and chooses whom to be introduced to. It is free."), msg,
      el("div", { class: "row-btns" }, el("button", { class: "btn primary lg", type: "submit" }, "Put me forward"), el("button", { class: "btn lg", type: "button", onclick: closeModal }, "Cancel")));
    const keep = () => { const { pitch, lines, ...facts } = readForm(f); PITCH_DRAFTS.set(o.offer_id, { note: ta.value, lines: ticked(), facts }); };
    const recheck = () => { const was = [...f.querySelectorAll(".field-err")].map((x) => x.id.slice(4)); if (!ff || !was.length) return; const left = ff.read().errs.filter(([, n]) => was.includes(n)); if (left.length === was.length) return;
      fieldErrs(f); left.forEach(([m, n]) => markField(f, n, m)); msg.textContent = left.length === 1 ? left[0][0] : `${left.length} answers need a change. Each one is marked above.`; msg.hidden = !left.length; };
    f.addEventListener("input", keep); f.addEventListener("change", () => { keep(); recheck(); });
    openModal(el("div", { "data-nofocus": "1" }, el("h2", {}, "Put yourself forward"), f));
  }
  const cardNow = async (o, is) => { const { data: c, error } = await sb.from("lead_cards").select("offer_status, question, credit_status").eq("offer_id", o.offer_id).maybeSingle(); return error || !c ? null : is(c); };
  function leadCard(o, reload) {
    const town = o.place || (o.town_slug ? HM.townName(o.town_slug) : "Location not given") + "";
    const where = o.country && o.country !== "United States" && !town.endsWith(o.country) ? `${town}, ${o.country}` : town;
    const modeTxt = { remote: "wants remote help", either: "on site or remote", onsite: "on site" }[o.help_mode || "onsite"] || null;
    const facts = [o.bathrooms != null ? `${o.bathrooms} bath` : null, o.sleeps != null ? `sleeps ${o.sleeps}` : null, o.home_type, o.listed === "listed" ? "already listed" : o.listed === "new" ? "not listed yet" : null, o.rating_band ? `rating ${o.rating_band.toLowerCase()}` : null, o.job, o.start_when ? `start: ${o.start_when.toLowerCase()}` : null].filter(Boolean);
    const open = o.offer_status === "offered" && new Date(o.expires_at) > nowMs();  // the server's clock (SKEW), never the device's alone
    const canAct = !!S.myCohost && S.myCohost.status === "live";
    const card = el("div", { class: "post lead-card", "data-offer": o.offer_id },
      el("div", { class: "top" }, el("h3", {}, `${where}${o.bedrooms != null ? `, ${o.bedrooms === 0 ? "studio" : pl(o.bedrooms, "bedroom", "bedrooms")}` : ""}`), el("span", { class: "m" }, cardChip(o, open))),
      el("div", { class: "pills" }, facts.map((f) => el("span", { class: "pill" }, f)), modeTxt ? el("span", { class: "pill" }, modeTxt) : null, (o.features || []).map((f) => el("span", { class: "pill" }, f))),
      o.match_reason ? el("p", { class: "why", style: "margin:8px 0 0" }, el("b", {}, "Why it was offered to you: "), o.match_reason) : null,
      open || o.offer_status === "forward" ? el("p", { class: "locked" }, ico("lock"), "The owner's name, contact details, listing link, note and exact town are shared only if the owner chooses you.") : null,
      o.details_updated_at && o.offered_at && new Date(o.details_updated_at) > new Date(o.offered_at) && o.match_reason !== OWNER_CHANGED_LINE ? el("p", { class: "fine owner-updated", style: "text-align:left;margin:6px 0 0" }, `The owner updated this request ${agoLong(o.details_updated_at)}.`) : null,
      el("p", { class: "fine card-state", tabindex: "-1", style: "text-align:left;margin:6px 0 0" }, cardState(o, open)));
    if (["forward", "picked", "accepted"].includes(o.offer_status)) {
      const xs = lineTexts(o.lines);
      if (xs.length) card.append(el("div", { class: "note say-note", style: "font-size:13px;margin-top:8px" }, el("b", {}, "The owner reads: "), xs.join(". ") + "."));
      if (o.pitch) card.append(el("div", { class: "note pitch-note", style: "font-size:13px;margin-top:8px" }, el("b", {}, o.offer_status === "accepted" ? "Your note to the owner: " : "Your note, shown to the owner only if they choose you: "), el("span", { translate: "no" }, o.pitch)));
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
        const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const qid = (f.querySelector("input[name=qid]:checked") || {}).value; if (!qid) return toast("Choose a question first", "err"); const b = f.querySelector("button[type=submit]"); b.disabled = true; b.classList.add("is-loading"); try { const { error } = await onceMore(() => sb.rpc("lead_ask", { p_offer_id: o.offer_id, p_text: qid }), () => cardNow(o, (c) => !!c.question), mark(b, f)); if (error) throw error; closeModal(); toast("Question sent. The owner sees it on their request page."); reload(o.offer_id); } catch (err) { toast(leadErr(err), "err"); b.disabled = false; b.classList.remove("is-loading"); } } },
          opts, el("p", { class: "fine", style: "text-align:left" }, "The owner answers by picking one of a few short answers. Names and contact details are shared if the owner chooses you."), el("button", { class: "btn primary lg", type: "submit" }, "Send question"));
        openModal(el("div", {}, el("h2", {}, "Ask the owner one question"), f)); } }, "Ask one question") : null;
      card.append(el("div", { class: "ft" }, el("span", {}, ""), el("div", { style: "display:flex;gap:6px;flex-wrap:wrap" }, ask,
        el("button", { class: "btn", type: "button", onclick: async (e) => { if (!confirm("Pass on this request? It will not be offered to you again.")) return; { const off = offlineMsg(); if (off) return cardMsg(card, off, "err"); } const b = e.currentTarget; cardMsg(card, ""); b.disabled = true; b.classList.add("is-loading"); const { error } = await onceMore(() => sb.rpc("pass_lead", { p_offer_id: o.offer_id }), () => cardNow(o, (c) => c.offer_status === "offered" ? false : c.offer_status === "passed" || null), mark(b)); b.classList.remove("is-loading"); if (error) { b.disabled = false; toast(leadErr(error), "err"); return reload(o.offer_id); } track("lead_passed"); reload(o.offer_id); } }, "Pass"),
        el("button", { class: "btn primary", type: "button", onclick: (e) => { const off = offlineMsg(); if (off) return cardMsg(card, off, "err"); putForwardModal(o, card, reload, e.currentTarget); } }, "Put me forward"))));
    }
    if (o.offer_status === "forward") {
      card.append(el("div", { class: "ft" }, el("span", {}, ""), el("button", { class: "btn", type: "button", onclick: async (e) => { if (!confirm("Withdraw from this request? The owner will no longer see you, and nothing will be shared. You cannot put yourself forward on it again.")) return; { const off = offlineMsg(); if (off) return cardMsg(card, off, "err"); } const b = e.currentTarget; cardMsg(card, ""); b.disabled = true; b.classList.add("is-loading"); const { error } = await onceMore(() => sb.rpc("lead_withdraw", { p_offer_id: o.offer_id }), undefined, mark(b)); b.classList.remove("is-loading"); if (error) { b.disabled = false; if (error.code === "P0001") { toast(actErr(error), "err"); return reload(o.offer_id); } return cardMsg(card, actErr(error), "err"); } track("lead_withdrawn"); reload(o.offer_id); } }, "Withdraw")));
    }
    if (o.offer_status === "picked") {
      card.append(el("div", { class: "ft" }, el("span", {}, ""), el("button", { class: "btn primary", type: "button", onclick: async (e) => { const b = e.currentTarget; cardMsg(card, ""); b.disabled = true; b.classList.add("is-loading"); const { error } = await onceMore(() => sb.rpc("accept_lead", { p_offer_id: o.offer_id }), undefined, mark(b)); b.classList.remove("is-loading");
        if (error) { b.disabled = false; return cardMsg(card, actErr(error), "err"); }
        track("lead_confirmed"); reload(o.offer_id); } }, "Confirm")));
    }
    if (o.offer_status === "accepted") {
      const box = el("div", { class: "note saved-note", style: "margin-top:8px;font-size:14px" }, "Loading contact…"); card.append(box);
      const load = () => sb.rpc("lead_contact", { p_offer_id: o.offer_id }).then(({ data, error }) => { if (error && !errKind(error.message)) return (box.textContent = leadErr(error)); if (error || !data) return box.replaceChildren(...failKids("The owner's contact details could not be loaded.", load)); box.replaceChildren(...[
        el("div", {}, el("b", {}, "Owner: "), data.name ? el("span", { translate: "no" }, data.name) : "Name not given", el("br"), data.email ? el("a", { href: mailTo(data.email), style: "text-decoration:underline" }, data.email) : null, data.email && data.phone ? " · " : null, data.phone ? el("a", { href: `tel:${data.phone}`, style: "text-decoration:underline" }, data.phone) : null),
        data.listing_url ? el("div", { style: "margin-top:8px" }, "Listing: ", el("a", { href: /^https?:/.test(data.listing_url) ? data.listing_url : "https://" + data.listing_url, target: "_blank", rel: "noopener", style: "text-decoration:underline" }, data.listing_url)) : null,
        data.note ? el("div", { style: "margin-top:8px" }, el("b", {}, "Owner's note: "), el("span", { translate: "no" }, data.note)) : null,
        el("p", { class: "fine", style: "text-align:left;margin:12px 0 0" }, "Contact the owner directly. They can see your name and contact details on their request page.")].filter(Boolean)); }); load();
      if (o.credit_status) card.append(el("p", { class: "fine", style: "text-align:left;margin:6px 0 0" }, o.credit_status === "requested" ? "Reported. Pairhost reviews it." : o.credit_status === "credited" ? "Reviewed: the report was upheld." : "Reviewed: the report was not upheld."));
      else card.append(el("div", { class: "ft" }, el("span", {}, ""), el("button", { class: "btn", type: "button", onclick: () => {
        const why = el("select", { required: true }, el("option", { value: "" }, "Choose a reason"), el("option", { value: "wrong_contact" }, "The contact is wrong"), el("option", { value: "no_answer" }, "No answer after two messages in 7 days"), el("option", { value: "outside_town" }, "The home is not where the request says"), el("option", { value: "other" }, "Something else"));
        const note = el("textarea", { rows: 3, maxlength: 400, placeholder: "What happened (optional)" });
        const f = el("form", { class: "form", onsubmit: async (e) => { e.preventDefault(); const b = f.querySelector("button[type=submit]"); b.disabled = true; b.classList.add("is-loading"); try { const args = { p_offer_id: o.offer_id, p_reason: why.value, p_note: note.value }, { error } = await onceMore(() => sb.rpc("lead_bad", args), () => cardNow(o, (c) => !!c.credit_status), mark(b, f)); if (error) throw error; track("lead_credit_requested", { reason: why.value }); closeModal(); toast("Reported. Pairhost reviews it."); reload(o.offer_id); } catch (err) { toast(leadErr(err), "err"); b.disabled = false; b.classList.remove("is-loading"); } } },
          field("Reason", why), field("Details", note), el("button", { class: "btn primary lg", type: "submit" }, "Send report"));
        openModal(el("div", {}, el("h2", {}, "Report a problem with this request"), f)); } }, "Report a problem")));
    }
    return card;
  }
  function ownerLeadsSection(link) {
    const host = el("div", { class: "dash-sec" }); const body = el("div", {}, el("div", { class: "tile" }, el("p", {}, "Loading…")));
    host.append(el("div", { class: "results-hd" }, el("h2", {}, "Offered to you"), el("span", { class: "count" }, "Owners who asked for a co-host")), body);
    const load = async (focusId) => {
      const { data, error } = await sb.from("lead_cards").select("*").order("offered_at", { ascending: false }).limit(50);
      if (link && !error) { if (data.some((o) => o.offer_status !== "expired" && !(o.offer_status === "offered" && Date.parse(o.expires_at) <= nowMs()))) { if (host.nextSibling !== link) host.after(link); } else if (link.nextSibling !== host) host.before(link); }   // only dead cards, or none: their own link comes first
      if (error) return body.replaceChildren(el("div", { class: "tile" }, el("p", { role: "alert" }, errKind(error.message) === "slow" ? "The requests are taking longer than expected to load." : errKind(error.message) === "out" ? MSG.out : "The requests could not load."), errKind(error.message) === "out" ? el("a", { class: "btn primary", href: "/signin" }, "Sign in") : el("button", { class: "btn", type: "button", onclick: (e) => { e.target.disabled = true; body.replaceChildren(el("div", { class: "tile" }, el("p", {}, "Loading…"))); load(); } }, "Try again")));
      if (!data.length && S.myCohost && (isFull(S.myCohost) || noPlace(S.myCohost) || S.myCohost.status === "suspended")) return body.replaceChildren(el("div", { class: "tile" }, el("p", {}, "No requests are offered to you now.")));
      if (!data.length) return body.replaceChildren(el("div", { class: "tile" }, el("p", {}, "No requests offered to you yet. When an owner asks for help where you work, or for remote help you offer, the request appears here with 24 hours to put yourself forward." + (mailOn() ? "" : " Pairhost sends no email or text about it. Open Requests offered to you at least once a day.") + " The owner sees up to three co-hosts and chooses whom to be introduced to. It is free.")));
      body.replaceChildren(el("div", { class: "posts" }, data.map((o) => leadCard(o, load))));
      if (focusId) { const st = body.querySelector(`[data-offer="${CSS.escape(focusId)}"] .card-state`); if (st) { st.focus({ preventScroll: true }); st.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" }); } }   // after an action, focus goes to the sentence that says what happened
    };
    load();
    const wake = () => { if (!document.body.contains(host)) { if (host._seen) { document.removeEventListener("visibilitychange", wake); window.removeEventListener("focus", wake); } return; } host._seen = true;
      if (!document.hidden && !document.querySelector(".modal-bg") && !host.querySelector("button.is-loading") && Date.now() - (host._at || 0) > 5000) { host._at = Date.now(); load(); } };
    document.addEventListener("visibilitychange", wake); window.addEventListener("focus", wake);
    return host;
  }
  const failKids = (text, again) => [el("p", { role: "alert", class: "load-fail", style: "margin:0 0 10px" }, text), el("button", { class: "btn", type: "button", onclick: (e) => { e.currentTarget.disabled = true; again(); } }, "Try again")];
  const failTile = (text, again) => el("div", { class: "tile" }, ...failKids(text, again));
  function cohostStatsSection() {
    const host = el("div", { class: "dash-sec", "data-cohost-stats": "1" });
    const load = () => sb.rpc("my_lead_stats").then(({ data: d, error }) => {
      if (error || !d) { host.dataset.err = error ? error.message : "empty"; return host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "Your numbers")), failTile("Your numbers could not be loaded.", load)); }
      delete host.dataset.err;
      const stat = (k, v) => el("div", { class: "rq-stat" }, el("b", { class: /^\d+$/.test(String(v)) ? "" : "txt" }, String(v)), el("span", {}, k));
      const rt = d.median_response_minutes == null ? "none yet" : d.median_response_minutes < 60 ? `${d.median_response_minutes} min` : `${Math.round(d.median_response_minutes / 6) / 10} h`;
      host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "Your numbers")),
        el("div", { class: "tile" }, el("div", { class: "rq-stats", style: "grid-template-columns:repeat(3,1fr)" }, stat("offered", d.offered), stat("put forward", d.forward == null ? 0 : d.forward), stat("introduced", d.introduced == null ? d.accepted : d.introduced)),
          el("div", { class: "rq-stats", style: "grid-template-columns:repeat(3,1fr)" }, stat("open now", d.open), stat("expired", d.expired), stat(d.credit_requested > 0 ? `reports upheld, ${d.credit_requested} in review` : "reports upheld", d.credited), stat("median reply", rt)),
          el("p", { class: "fine", style: "text-align:left;margin:10px 0 0" }, "Put forward means the owner can see you and has not chosen you yet. Introduced means the owner chose you. It is free. An offer closes 24 hours after it reaches you." + (mailOn() ? "" : " Pairhost sends no email or text about it. Open Requests offered to you at least once a day."))));
    });
    load(); return host;
  }
  const adminAct = async (btn, fn, msg, onError) => {
    if (btn) { if (btn.disabled) return; btn.disabled = true; }
    let error; try { ({ error } = await fn()); } catch (e) { error = e; }
    if (error) { if (btn) btn.disabled = false; if (onError && await onError(error)) return; return toast(plainErr(error), "err"); }
    toast(msg); await loadData(); rerender();
  };
  const LEAD_STATE = { new: "New", offered: "Offered", accepted: "Introduced", credited: "Credited", closed: "Closed" };
  const leadOpen = (r) => r.state === "new" || r.state === "offered" || r.state === "accepted";
  const noTaker = (r, now = nowMs()) => (r.state === "new" || r.state === "offered") && now - new Date(r.created_at) > 864e5 && !(r.offers || []).some((o) => o.status === "forward" || o.status === "picked" || o.status === "accepted");
  const awaitingChoice = (r) => (r.state === "new" || r.state === "offered") && (r.offers || []).some((o) => o.status === "forward");
  const openQuestion = (o, now = nowMs()) => !!o.question && !o.answer && (o.status === "forward" || o.status === "picked" || o.status === "accepted" || (o.status === "offered" && !(Date.parse(o.expires_at) <= now)));
  const openQuestions = (r, now = nowMs()) => (r.offers || []).filter((o) => openQuestion(o, now));
  function offerText(o, now = nowMs()) {
    const ranOut = "did not answer in 24 hours";
    if (o.status === "offered") return Date.parse(o.expires_at) <= now ? ranOut : `offered, ${leftText(o.expires_at)}`;
    if (o.status === "forward") return "put forward";
    if (o.status === "picked") return "chosen, waiting to confirm";
    if (o.status === "accepted") return "introduced";
    if (o.status === "passed") return o.closed_reason === "withdrawn" ? "took themselves back" : "passed";
    if (o.status !== "expired") return o.status;
    if (o.closed_by_accept) return "closed when another co-host was introduced";
    const why = { full: "closed, the places filled", ended: "closed with the request", unchosen: "not chosen in time", unlisted: "profile taken off" }[o.closed_reason];
    return why || (o.forward_at ? "no longer open" : ranOut);
  }
  function ownerFee(c) {
    const quote = "Quotes after seeing the home", m = c.fee_model;
    if (!c.facts_at || c.fee_quote || (m !== "percentage" && m !== "flat") || (c.fee_low == null && c.fee_high == null) || (m === "flat" && !c.fee_currency)) return quote;
    const okay = (v) => v == null || (+v >= 1 && (m === "percentage" ? +v <= 100 : +v <= 99999 && Number.isInteger(+v)));
    if (!okay(c.fee_low) || !okay(c.fee_high) || (c.fee_low != null && c.fee_high != null && (+c.fee_low > +c.fee_high || +c.fee_high > +c.fee_low * 5))) return quote;
    const shown = (v) => { if (m === "percentage") return Math.round(+v * 2) / 2; const step = 10 ** Math.max(0, String(Math.trunc(+v)).length - 3); return Math.round(+v / step) * step; };
    const lo = shown(c.fee_low == null ? c.fee_high : c.fee_low), hi = shown(c.fee_high == null ? c.fee_low : c.fee_high), say = (v) => v.toLocaleString((globalThis.PH_LOCALE || "en-US")), span = lo === hi ? say(lo) : `${say(lo)} to ${say(hi)}`;
    return m === "percentage" ? `${span} percent of revenue` : c.fee_basis === "booking" ? `${c.fee_currency} ${span} a booking` : `${c.fee_currency} ${span} a month`;
  }
  function homeSizes(lo, hi) {
    const one = (n) => +n === 0 ? "studio" : pl(+n, "bedroom", "bedrooms");
    if (lo == null && hi == null) return "not said";
    if (hi == null) return `${one(lo)} or more`;
    if (lo == null) return `up to ${one(hi)}`;
    return +lo === +hi ? one(lo) : `${+lo === 0 ? "studio" : lo} to ${one(hi)}`;
  }
  function cardLines(c, account) {
    const onsite = c.onsite != null ? !!c.onsite : c.work_mode !== "remote", remote = c.remote != null ? !!c.remote : c.work_mode === "remote" || c.work_mode === "both";
    const areas = (c.areas || []).map((a) => areaLabel(a) + ((a.towns || []).length && a.admin ? ` (${a.towns.join(", ")})` : "")).join("; ") || [c.region, c.country].filter(Boolean).join(", ") || (c.towns || []).join(", ");
    const list = (x) => (x || []).join(", ") || "none ticked";
    const years = c.facts_at || +c.years_experience > 0 ? (+c.years_experience > 0 ? pl(+c.years_experience, "year", "years") : "less than a year") : "not given";
    const joined = c.created_at ? new Date(c.created_at).toLocaleDateString((globalThis.PH_LOCALE || "en-US"), { month: "long", day: "numeric", year: "numeric" }) : "not known";
    return [
      ["Business name", c.business_name], ["Shown name", c.display_name],
      ["Account email", (account && account.email) || "not found"], ["Mobile", (account && account.phone) || "none given"],
      ["Areas", areas || (remote && !onsite ? "none, remote only" : "none given")],
      ["On site help", onsite ? list(c.services) : "not on site"], ["Remote help", remote ? list(c.remote_services) : "not remote"],
      ["Languages", (c.languages || []).join(", ") || (remote ? "none given" : "not asked, on site only")],
      ["Home sizes", homeSizes(c.bed_min, c.bed_max)], ["Years", years],
      ["Homes now", c.homes_now == null ? "not given" : +c.homes_now === 0 ? "none yet" : String(c.homes_now)],
      ["Fee, as owners see it", c.facts_at ? ownerFee(c) : "not given"], ...(c.fee_model === "percentage" && !c.fee_quote && c.fee_basis ? [["Counted on", (FEE_BASES.find(([k]) => k === c.fee_basis) || [0, "not said"])[1]]] : []), ...((c.fee_extras || []).length ? [["Costs extra", extrasSaid(c.fee_extras)]] : []), c.free_months ? ["Teacher code", `${c.invite_code}, ${c.free_months} months free`] : ["Founding code", c.invite_code || "none"], ["Joined", joined],
    ];
  }
  const phoneTail = (p) => { const d = String(p || "").replace(/\D/g, ""); return d.length >= 7 ? d.slice(-10) : ""; };
  function siteKey(u) {
    if (!u) return "";
    try { const x = new URL(/^https?:\/\//i.test(u) ? u : "https://" + u), host = x.hostname.toLowerCase().replace(/^(www|m)\./, "");
      return /^(instagram|facebook|fb|airbnb|vrbo|booking|linktr|tiktok|linkedin|youtube|wa|x|twitter|sites\.google)\./.test(host) ? host + x.pathname.replace(/\/+$/, "").toLowerCase() : host; } catch (_) { return ""; }
  }
  function cardFlags(c, me, others) {
    const out = c.was_live === true ? ["Was live before. Back in review after a change to the name or photo, a lifted suspension or a move back to review."] : [];
    const name = (v) => String(v || "").trim().toLowerCase();
    for (const o of others || []) {
      if (o.id === c.id) continue;
      const same = (a, b) => !!a && a === b;
      if (same(phoneTail(me && me.phone), phoneTail(o.phone))) out.push(`Same phone as ${o.business_name}.`);
      if (same(siteKey(me && me.website), siteKey(o.website))) out.push(`Same website as ${o.business_name}.`);
      if (same(name(c.business_name), name(o.business_name))) out.push(`Same business name as ${o.business_name}.`);
    }
    return out;
  }
  const ADMIN_CHANGED = new Set();   // cards that came back "This profile changed" (0072): the sentence stays on the card until a decision goes through
  function approveCohost(btn, c) {
    if (!confirm(`Approve ${c.business_name}? Requests that fit are offered to this co-host from now on.`)) return;
    return adminAct(btn, async () => { const r = await sb.rpc("admin_set_cohost_status", { p_id: c.id, p_status: "live", p_seen_updated_at: c.updated_at }); if (!r.error) ADMIN_CHANGED.delete(c.id); return r; },
      "Approved. Requests that fit are offered to this co-host.",
      async (error) => { let changed = /This profile changed/.test(String(error.message || ""));
        if (!changed) { const { data } = await sb.from("cohost_profiles").select("updated_at").eq("id", c.id).maybeSingle(); changed = !!(data && data.updated_at !== c.updated_at); }
        if (!changed) return false; ADMIN_CHANGED.add(c.id); toast("This profile changed. Look again."); loadData().then(rerender); return true; });
  }
  const rejectQuestion = (c) => `Do not approve ${c.business_name}? The profile is not offered requests and any founding place it held is freed. You can move it back to review later.${c.was_live === true ? " Its introductions and waiting requests end now, and moving it back does not bring them back." : ""}`;
  function rejectCohost(btn, c) {
    if (!confirm(rejectQuestion(c))) return;
    return adminAct(btn, () => sb.rpc("admin_set_cohost_status", { p_id: c.id, p_status: "suspended" }), `Not approved: ${c.business_name}. It is listed under Not approved or taken off.`);
  }
  function pendingCard(c, account, me, others) {
    const flags = cardFlags(c, me, others), small = "margin-left:8px;padding:2px 8px;font-size:12px", link = "text-decoration:underline";
    const listings = (c.portfolio || []).length ? el("div", { class: "m" }, "Portfolio: ", c.portfolio.map((p, i) => [i ? ", " : "", p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener", style: link }, p.title) : p.title, p.rating ? ` (${(+p.rating).toFixed(2)} · ${p.review_count || "?"} reviews, reported)` : "", p.checked ? (p.checked.rating != null ? el("span", { style: `font-weight:600;color:${p.rating && Math.abs(+p.rating - +p.checked.rating) > 0.1 ? "#b45309" : "#0b5f59"}` }, ` → page shows ${(+p.checked.rating).toFixed(2)} · ${p.checked.review_count ?? "?"} reviews, checked ${ago(p.checked.at)}`) : el("span", { style: "color:#6a6a6a" }, ` → not readable (${p.checked.note || "no rating"}), keep "reported"`)) : null]),
      el("button", { class: "btn", style: small, onclick: async (e) => { const b = e.target; b.disabled = true; b.textContent = "Checking…"; const { data, error } = await sb.functions.invoke("check-portfolio", { body: { profile_id: c.id } }); if (error) { toast(plainErr(error), "err"); b.disabled = false; b.textContent = "Check listings"; return; } const got = (data?.results || []).filter((r) => r.rating != null).length; toast(got ? `Read ${got} of ${(data.results || []).length} listing pages` : "The listing pages could not be read; keep the reported numbers"); await loadData(); rerender(); } }, "Check listings")) : null;
    const refs = el("div", { class: "m", hidden: true });
    sb.from("cohost_references").select("*").eq("cohost_profile_id", c.id).then(({ data }) => { if (!(data || []).length) return; refs.hidden = false; refs.append("References: ", data.map((r, i) => `${i ? " · " : ""}${r.name} <${r.email}>${r.property ? ", " + r.property : ""}`).join("")); });
    return el("div", { class: "post", "data-cohost": c.id }, el("div", { class: "top" }, el("h3", {}, c.business_name), el("span", { class: "m" }, ago(c.created_at))),
      ADMIN_CHANGED.has(c.id) ? el("div", { class: "note", role: "alert" }, "This profile changed. Look again.") : null,
      flags.length ? el("div", { class: "note", style: "font-size:13px" }, flags.map((t) => el("div", {}, t))) : null,
      el("div", {}, cardLines(c, account).map(([k, v]) => el("div", { class: "kv" }, el("span", {}, k), el("b", {}, v)))),
      c.headline ? el("p", {}, c.headline) : null, c.bio ? el("p", {}, c.bio) : null,
      c.photo_url ? el("div", { class: "m" }, el("a", { href: c.photo_url, target: "_blank", rel: "noopener", style: link }, "Photo")) : null,
      listings,
      c.insurance_doc_path ? el("div", { class: "m" }, el("button", { class: "btn", style: "padding:2px 8px;font-size:12px", onclick: async () => { const { data, error } = await sb.storage.from("docs").createSignedUrl(c.insurance_doc_path, 600); if (error) return toast(plainErr(error), "err"); window.open(data.signedUrl, "_blank"); } }, "Insurance doc")) : null,
      c.intro_video_url ? el("div", { class: "m" }, el("a", { href: c.intro_video_url, target: "_blank", rel: "noopener", style: link }, "Intro video")) : null,
      refs,
      el("div", { class: "ft" }, el("button", { class: "btn", onclick: (e) => rejectCohost(e.currentTarget, c) }, "Do not approve"), el("button", { class: "btn primary", onclick: (e) => approveCohost(e.currentTarget, c) }, "Approve")));
  }
  async function pendingDetails(pending) {
    if (!(pending || []).length) return { accounts: new Map(), sites: new Map(), others: [], failed: false };
    const [{ data: all, error: e1 }, { data: priv, error: e2 }] = await Promise.all([sb.from("cohost_profiles").select("id, user_id, business_name"), sb.from("cohost_private").select("cohost_profile_id, website")]);
    const ids = [...new Set([...(all || []), ...pending].map((x) => x.user_id).filter(Boolean))];
    const { data: ps, error: e3 } = await sb.from("profiles").select("id, email, phone").in("id", ids);
    const accounts = new Map((ps || []).map((p) => [p.id, p])), sites = new Map((priv || []).map((p) => [p.cohost_profile_id, p.website]));
    return { accounts, sites, others: (all || []).map((x) => ({ id: x.id, business_name: x.business_name, phone: (accounts.get(x.user_id) || {}).phone, website: sites.get(x.id) })), failed: !!(e1 || e2 || e3) };
  }
  function splitRejected(rows, accounts) {
    const at = new Map((accounts || []).filter((a) => a.suspended_at).map((a) => [a.id, a.suspended_at]));
    return { off: (rows || []).filter((c) => !at.has(c.user_id)), suspended: (rows || []).filter((c) => at.has(c.user_id)).map((c) => ({ ...c, suspended_at: at.get(c.user_id) })) };
  }
  function rejectedSections(rows, total, accounts, failed) {
    const hd = (t) => el("div", { class: "results-hd" }, el("h2", {}, t));
    const more = total > (rows || []).length ? el("p", { class: "fine", style: "text-align:left" }, `Showing ${(rows || []).length} of ${total}`) : null;
    if (failed) return [el("div", { class: "dash-sec", id: "admin-rejected" }, hd("Not approved or taken off"), el("p", { class: "hint" }, "Could not load this list. Reload the page."))];
    const { off, suspended } = splitRejected(rows, accounts);
    const top = (c) => el("div", { class: "top" }, el("h3", {}, c.business_name), el("span", { class: "m" }, ago(c.updated_at || c.created_at)));
    return [el("div", { class: "dash-sec", id: "admin-rejected" }, hd(`Not approved or taken off (${off.length})`), more,
        off.length ? el("div", { class: "posts" }, off.map((c) => el("div", { class: "post" }, top(c),
          el("div", { class: "m" }, c.founding ? `Held a founding place in ${mktLabel(c.founding_market)}; it is free while the profile is off and comes back on Move back to review if the market still has room.` : "No founding place."),
          el("div", { class: "ft" }, el("span", {}), el("button", { class: "btn", onclick: (e) => adminAct(e.currentTarget, () => sb.rpc("admin_set_cohost_status", { p_id: c.id, p_status: "pending" }), `${c.business_name} is back in review.`) }, "Move back to review"))))) : el("p", { class: "hint" }, "Nobody here.")),
      suspended.length ? el("div", { class: "dash-sec", id: "admin-suspended" }, hd(`Account suspended (${suspended.length})`),
        el("div", { class: "posts" }, suspended.map((c) => el("div", { class: "post" }, top(c), el("div", { class: "m" }, `Suspended on ${new Date(c.suspended_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}. Lift it under Accounts.`))))) : null];
  }
  function reviewsSection() {
    const host = el("div", { class: "dash-sec", id: "admin-all-reviews" }, el("div", { class: "results-hd" }, el("h2", {}, "Reviews")));
    sb.rpc("admin_recent_reviews").then(({ data, error }) => {
      if (error) return host.append(el("p", { class: "hint" }, "Could not load reviews."));
      const rows = data || [];
      const hide = (r, on) => (e) => adminAct(e.currentTarget, () => sb.rpc("admin_hide_review", { p_review: r.id, p_hide: on }), on ? "Review hidden" : "Review shown again");
      host.append(rows.length ? el("div", { class: "posts" }, rows.map((r) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, r.cohost_name || "A co-host"), el("span", { class: "chip" }, "★".repeat(+r.rating || 0))),
        el("p", {}, r.body || ""), el("div", { class: "m" }, `${r.status === "rejected" ? "hidden" : r.status === "approved" ? "shown" : r.status} · ${ago(r.created_at)}`),
        r.status === "approved" || r.status === "rejected" ? el("div", { class: "ft" }, el("span", {}), el("button", { class: "btn", onclick: hide(r, r.status === "approved") }, r.status === "approved" ? "Hide" : "Show again")) : null)))
        : el("p", { class: "hint" }, "No reviews yet."));
    });
    return host;
  }
  function lastOffer(c, live, leads) {
    if (!leads) return "Last offer not known";
    if (live.filter((x) => x.business_name === c.business_name).length > 1) return "Last offer not known: another profile has this name";
    let t = 0; for (const r of leads) for (const o of r.offers || []) if (o.business_name === c.business_name) t = Math.max(t, Date.parse(o.expires_at) - 864e5 || 0);
    return t ? `Last offer ${ago(new Date(t).toISOString())}` : "No offer in the latest 200 requests";
  }
  function liveCohostsSection(live, leads) {
    const takeOff = (c) => (e) => { if (!confirm(`Take ${c.business_name} off? They are not offered requests. Their waiting requests and introductions end, and owners who were introduced read that this co-host is no longer on Pairhost. Moving them back does not restore those.`)) return;
      return adminAct(e.currentTarget, () => sb.rpc("admin_set_cohost_status", { p_id: c.id, p_status: "suspended" }), `${c.business_name} was taken off.`); };
    return el("div", { class: "dash-sec", id: "admin-live" }, el("div", { class: "results-hd" }, el("h2", {}, `Live co-hosts (${live.length})`)),
      live.length ? el("div", { class: "posts" }, live.map((c) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, c.business_name)), el("p", {}, workText(c)), el("div", { class: "m" }, lastOffer(c, live, leads)),
        el("div", { class: "ft" }, el("span", {}), el("button", { class: "btn", onclick: takeOff(c) }, "Take off Pairhost"))))) : el("p", { class: "hint" }, "No live co-hosts."));
  }
  const limitOf = (c) => (c && c.accept_daily_cap) ?? 5;
  function limitSection(live) {
    const pick = el("select", { "aria-label": "Co-host", onchange: () => { cap.value = String(limitOf(live.find((c) => c.id === pick.value))); } }, el("option", { value: "" }, "Choose a live co-host"), live.map((c) => el("option", { value: c.id }, `${c.business_name} (now ${limitOf(c)} in 24 hours)`)));
    const cap = el("input", { type: "number", min: 0, max: 1000, value: 5, "aria-label": "Introductions per 24 hours", style: "width:110px" });
    const save = el("button", { class: "btn primary", type: "submit" }, "Save limit");
    return el("div", { class: "dash-sec", id: "admin-accept-cap" }, el("div", { class: "results-hd" }, el("h2", {}, "Introduction limit")),
      el("p", { class: "fine", style: "text-align:left" }, "Each co-host can be introduced to 5 owners in any 24 hours, so one account cannot collect every owner's details. Raise it for a co-host you trust."),
      el("form", { class: "form", style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center", onsubmit: (e) => { e.preventDefault(); if (!pick.value) return toast("Choose a co-host", "err"); return adminAct(save, () => sb.rpc("admin_set_accept_cap", { p_id: pick.value, p_cap: cap.value === "" ? null : +cap.value }), "Introduction limit saved"); } },
        pick, cap, save));
  }
  function suspendButton(uid, suspended, label, isCohost) {
    return el("button", { class: "btn" + (suspended ? "" : " primary"), style: "padding:6px 12px;font-size:13px", onclick: (e) => { const btn = e.currentTarget;
      if (suspended) { if (confirm(`Lift the suspension on ${label}? A co-host profile goes back to review. It is not live until you approve it.`)) return adminAct(btn, () => sb.rpc("admin_suspend_user", { p_user_id: uid, p_suspend: false }), "Suspension lifted"); return; }
      const why = prompt(isCohost ? `Suspend ${label}? They are not offered requests. Requests they are waiting on and introductions they have end now, and lifting the suspension does not bring those back. Why? Only Pairhost sees this.` : `Suspend ${label}? This account has no co-host profile. Why? Only Pairhost sees this.`, "");
      if (why === null) return; if (!why.trim()) return toast("Type a reason. Nothing was changed.");
      return adminAct(btn, () => sb.rpc("admin_suspend_user", { p_user_id: uid, p_suspend: true, p_reason: why.trim() }), "Account suspended"); } }, suspended ? "Unsuspend" : "Suspend");
  }
  function leadButtons(r) {
    return el("div", { class: "row-btns", style: "margin-top:8px" },
      leadOpen(r) ? el("button", { class: "btn", onclick: (e) => { const btn = e.currentTarget; if (!confirm("Close this request? Its open offers end and no co-host is asked again. It cannot be opened again.")) return; return adminAct(btn, () => sb.rpc("admin_close_request", { p_lead: r.id }), "Request closed"); } }, "Close request") : null,
      el("button", { class: "btn", onclick: (e) => { const btn = e.currentTarget; const typed = prompt("Only after the person wrote from the email on the request.\n\nThis removes the name, email, phone, note, place and home details for good. The private link stops working. For an introduction, only the fact and the date stay.\n\nType ERASE to go on.", "");
        if (typed === null) return; if (typed.trim() !== "ERASE") return toast("Nothing was erased. Type ERASE in capital letters."); return adminAct(btn, () => sb.rpc("admin_erase_request", { p_lead: r.id }), "Request erased"); } }, "Erase"));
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
  const leadWhere = (r) => `${r.place || (r.town_slug ? HM.townName(r.town_slug) : "Location not given")}${r.country && r.country !== "United States" ? ", " + r.country : ""}${r.help_mode === "remote" ? " (remote)" : r.help_mode === "either" ? " (on site or remote)" : ""}`;
  function adminDaySection(pending) {
    const host = el("div", { class: "dash-sec day", id: "admin-day" });
    const go = (id) => () => { const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); };
    const grp = (title, n, rows, empty) => el("div", { class: "day-grp" }, el("div", { class: "day-hd" }, el("b", {}, title), el("span", { class: "chip" + (n ? " warn" : "") }, String(n))), n ? rows : el("p", { class: "fine", style: "text-align:left;margin:4px 0 0" }, empty));
    const row = (text, btn) => el("div", { class: "day-row" }, el("span", {}, text), btn);
    const draw = (all, revs) => {
      const rows = (all || []).filter((r) => cfg.staging || !r.is_test);
      const idle = rows.filter((r) => noTaker(r)), ready = rows.filter(awaitingChoice);
      const qs = rows.flatMap((r) => openQuestions(r).map((o) => [r, o]));
      const cr = rows.flatMap((r) => (r.credits || []).filter((c) => c.status === "requested").map((c) => [r, c]));
      const town = (r) => `${leadWhere(r)}${r.bedrooms != null ? `, ${r.bedrooms} BR` : ""}`;
      const decide = async (id, ok) => { const { error } = await sb.rpc("admin_decide_credit", { p_credit_id: id, p_approve: ok }); if (error) return toast(plainErr(error), "err"); toast(ok ? "Credited" : "Declined"); load(); };
      const open = () => el("button", { class: "btn primary", onclick: go("admin-leads") }, "Open request");
      host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "Your day")),
        grp("Co-host approvals waiting", (pending || []).length, (pending || []).map((c) => row(`${c.business_name} (${workText(c)}), waiting ${ago(c.created_at).replace(" ago", "")}`, el("button", { class: "btn primary", onclick: go("admin-approvals") }, "Review"))), "Nobody waiting."),
        grp("Requests nobody has taken after 24 hours", idle.length, idle.map((r) => row(`${town(r)}, ${ago(r.created_at)}, ${LEAD_STATE[r.state] || r.state}`, open())), "No open request over a day old is without a co-host."),
        grp("Waiting for the owner to choose", ready.length, ready.map((r) => row(`${town(r)}: ${pl((r.offers || []).filter((o) => o.status === "forward").length, "co-host", "co-hosts")} ready`, open())), "None waiting."),
        grp("Questions waiting for the owner", qs.length, qs.map(([r, o]) => row(`${o.business_name} asked about ${town(r)}: ${o.question}`, open())), "No questions waiting."),
        grp("Credit requests", cr.length, cr.map(([r, c]) => row(`${c.business_name || "A co-host"} on ${town(r)}: ${String(c.reason || "").replace(/_/g, " ")}${c.note ? `. "${c.note}"` : ""}`, el("span", { class: "day-btns" }, el("button", { class: "btn", onclick: () => decide(c.id, false) }, "Decline"), el("button", { class: "btn primary", onclick: () => decide(c.id, true) }, "Credit")))), "No credit requests."),
        grp("Outside reviews waiting", (revs || []).length, (revs || []).map((r) => row(`${r.business_name}: ${r.rating} stars, outside review`, el("button", { class: "btn primary", onclick: go("admin-reviews") }, "Open"))), "Nothing to approve."));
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
      const day = 864e5;
      const newToday = rows.filter((r) => Date.now() - new Date(r.created_at) < day).length;
      const unanswered = rows.reduce((n, r) => n + openQuestions(r).length, 0);
      const stale = rows.filter((r) => noTaker(r)).length;
      const credits = rows.reduce((n, r) => n + (r.credits || []).filter((c) => c.status === "requested").length, 0);
      const stat = (n, label, warn) => el("div", { class: "digest-stat" + (warn && n ? " warn" : "") }, el("b", {}, String(n)), el("span", {}, label));
      host.replaceChildren(el("div", { class: "digest" }, el("h2", {}, "Today's digest"),
        el("div", { class: "digest-row" }, stat(newToday, "new leads, last 24 h"), stat(unanswered, "questions waiting for the owner", true), stat(stale, "with no taker after 24 h", true), stat(credits, "credit requests", true))),
        el("div", { class: "results-hd" }, el("h2", {}, "Owner leads"), el("span", { class: "count" }, Object.entries(LEAD_STATE).map(([st, label]) => `${label} ${cnt(st)}`).join(" · "))),
        rows.length ? el("div", { class: "posts" }, rows.map((r) => el("div", { class: "post" },
          el("div", { class: "top" }, el("h3", {}, `${leadWhere(r)}${r.bedrooms != null ? `, ${r.bedrooms} BR` : ""}`), el("span", { class: "st " + (r.state === "accepted" ? "launching" : "live") }, (LEAD_STATE[r.state] || r.state) + (r.no_fit ? `, no fit (${r.no_fit})` : ""))),
          el("div", { class: "m" }, `${ago(r.created_at)} · ${r.job || "job not given"}${r.contact ? ` · ${[r.contact.name, r.contact.email, r.contact.phone].filter(Boolean).join(" · ")}` : ""}`),
          r.summary ? el("p", {}, r.summary) : null,
          viaAdminLine(r.via),
          r.details_updated_at ? (() => { const h = (r.detail_history || []).slice(-1)[0] || {}, was = Object.entries(h.previous || {}).map(([k, v]) => `${CHANGE_WORDS[k] || k}: ${v == null || v === "" ? "empty" : [].concat(v).join(", ")}`).join("; ");
            return el("p", { class: "fine owner-updated", style: "text-align:left;margin:4px 0 0;overflow-wrap:anywhere" }, `The owner updated this request ${agoLong(r.details_updated_at)}: ${changedWords(h.changed)}.${was ? " Before: " + was + "." : ""}`); })() : null,
          el("div", { style: "display:grid;gap:6px;margin-top:8px" }, (r.offers || []).map((o) => el("div", { class: "note", style: "font-size:13px" },
            el("b", {}, o.business_name), ` · ${offerText(o)}${o.credit_rate != null && o.credit_rate > 30 ? ` · credit rate ${o.credit_rate}% (review)` : ""}`,
            o.question ? el("div", {}, el("b", {}, "Question: "), o.question) : null,
            o.answer ? el("div", {}, el("b", {}, "Answer: "), o.answer) : openQuestion(o) ? el("div", {}, "Waiting for the owner. The owner answers on the request page.") : null))),
          (r.credits || []).filter((c) => c.status === "requested").map((c) => el("div", { class: "note", style: "font-size:13px;margin-top:6px;overflow-wrap:anywhere" }, el("div", {}, `Credit requested by ${c.business_name || "a co-host"}: ${c.reason.replace(/_/g, " ")}${c.note ? `. "${c.note}"` : ""}`), el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;margin-top:8px" }, el("button", { class: "btn", onclick: async () => { const { error } = await sb.rpc("admin_decide_credit", { p_credit_id: c.id, p_approve: false }); if (error) return toast(plainErr(error), "err"); load(); } }, "Decline"), el("button", { class: "btn primary", onclick: async () => { const { error } = await sb.rpc("admin_decide_credit", { p_credit_id: c.id, p_approve: true }); if (error) return toast(plainErr(error), "err"); load(); } }, "Credit")))),
          leadButtons(r))) ) : el("div", { class: "tile" }, el("p", {}, "No owner requests yet. They appear when an owner sends the form on /request.")));
    };
    const load = () => Promise.all([sb.rpc("admin_leads"), LINKS_ON ? sb.rpc("admin_linked_requests") : Promise.resolve({ data: [] })]).then(([{ data, error }, { data: vias, error: ve }]) => { if (error) return host.replaceChildren(el("div", { class: "note" }, "Could not load leads: " + plainErr(error)));
      const by = new Map((vias || []).map((v) => [v.lead_id, v])); draw((data || []).map((r) => ({ ...r, via: by.get(r.id) }))); if (ve) host.prepend(el("div", { class: "note" }, "Could not check which requests came through a co-host's link: " + plainErr(ve))); });
    host.append(el("div", { class: "tile" }, el("p", {}, "Loading leads…"))); if (sb) load(); return host;
  }
  const REQ_STATE = { new: "Open", offered: "Offered", accepted: "Introduced", credited: "Closed", closed: "Closed" };
  function ownerRequestsSection() {
    const host = el("div", { class: "dash-sec", "data-owner-requests": "" }, el("div", { class: "results-hd" }, el("h2", {}, "Your requests")), el("div", { class: "tile" }, el("p", {}, "Loading…")));
    const load = () => sb.rpc("my_requests").then(({ data, error }) => {
      const rows = data || [];
      const body = error ? failTile("Could not load your requests.", load)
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
            acc.length ? el("div", { style: "margin-top:10px;display:grid;gap:6px" }, acc.map((a) => el("div", { class: "rq-acc" }, el("span", {}, el("b", {}, "Introduced to "), [a.name, a.business_name !== a.name ? a.business_name : null].filter(Boolean).join(", "), a.email ? el("span", {}, " · ", el("a", { href: mailTo(a.email) }, a.email)) : null, a.phone ? el("span", {}, " · ", el("a", { href: `tel:${a.phone}` }, a.phone)) : null)))) : r.state === "closed" || r.state === "credited" ? quiet("This request is closed. You can send a new one at any time.")
              : r.fit_count === 0 && !n ? quiet(noFitText(r, r.region_counts).join(". "))
              : n && !+r.questions_waiting ? quiet(+r.forward > 0 ? `${pl(+r.forward, "co-host is", "co-hosts are")} waiting for your choice. Open the request page to compare them.`
                : +r.waiting > 0 ? "Offered. Nothing to do until a co-host puts themselves forward or asks a question."
                : "No co-host is waiting for your choice right now. Open the request page to see where your request stands.")
              : null,
            r.status_token ? el("div", { class: "ft" }, el("a", { href: statusHref(r.status_token), style: "text-decoration:underline;font-size:14px" }, "Open the request page"), el("span", {})) : null);
        }));
      host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "Your requests"), rows.length ? el("span", { class: "count" }, String(rows.length)) : null), body);
    });
    load(); return host;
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
    const load = () => sb.rpc("my_graded_listings").then(({ data, error }) => {
      const rows = data || [];
      host.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "My checked listings"), rows.length ? el("span", { class: "count" }, String(rows.length)) : null),
        error ? failTile("Could not load your checked listings.", load)
          : rows.length ? el("div", { class: "posts" }, rows.map(card))
          : el("div", { class: "tile" }, el("p", {}, "No checked listing yet. Paste your Airbnb or Vrbo link while signed in and the result is kept here, so you can check again after your fixes and see what moved."), el("a", { class: "btn primary", href: "/check" }, "Check my listing")));
    });
    load(); return host;
  }
  const workText = (c) => (c.areas || []).length || c.work_mode === "both" || c.work_mode === "onsite" ? [c.onsite !== false && (c.areas || []).length ? "On site in " + c.areas.map((a) => areaLabel(a) + ((a.towns || []).length && a.admin ? ` (${a.towns.join(", ")})` : "")).join("; ") : "", c.remote ? `Remote${(c.remote_services || []).length ? ": " + c.remote_services.join(", ").toLowerCase() : ""}` : ""].filter(Boolean).join(". ") || "Where not set" : c.work_mode === "remote" ? `Remote${(c.remote_services || []).length ? ": " + c.remote_services.join(", ").toLowerCase() : ""}` : c.work_mode === "elsewhere" ? `On site in ${[c.region, c.country].filter(Boolean).join(", ")}` : `On site: ${(c.towns || []).map((t) => HM.townName(t)).join(", ") || "no towns picked yet"}`;
  const statusLabel = (c) => c.status === "live" ? ["Approved", "launching"] : c.status === "pending" ? ["Waiting for review", "live"] : c.status === "suspended" ? [c.was_live === false ? "Not approved" : "Paused", "underperforming"] : [c.status, "underperforming"];
  const isFull = (c) => !!c && c.status === "live" && (c.accepting_clients === false || (c.capacity_open != null && +c.capacity_open === 0));
  const fullText = () => "Your profile says you can take on no more homes, so no new requests are offered to you. When you have room again, raise that number in Edit profile." + (LINKS_ON ? " Requests sent through your own link still come to you while that link is on." : "");
  const savedText = (was, now) => was === "live" && now.status === "pending" ? "Saved. You changed a name, so Pairhost will review your profile again." : isFull(now) ? "Saved. No new requests are offered to you until you raise the number of homes you can take on." : now.status === "live" ? "Saved. Your profile stays live." : now.status === "pending" ? "Saved. Your profile is still waiting for review." : "Saved.";
  const unfinishedJoin = () => S.myCohost || !isCohostSide() ? null : el("div", { class: "dash-sec", "data-unfinished": "" }, el("div", { class: "results-hd" }, el("h2", {}, "My co-host profile")),
    el("div", { class: "tile" }, el("p", {}, el("b", {}, "Your co-host profile is not finished. "), "This account has no co-host profile yet, so no request can be offered to you. Say where you work and what you do to finish joining."), el("a", { class: "btn primary", href: "/cohosts" }, "Finish my profile")));
  const noPlace = (c) => !!c && !(c.areas || []).length && !c.remote && ["live", "pending"].includes(c.status);
  const noArea = (c) => !noPlace(c) ? null : el("div", { class: "note no-area", style: "margin:12px 0 0" }, el("b", {}, c.status === "live" && LINKS_ON ? "Only requests sent through your own link can be offered to you yet" : "Requests cannot reach you yet"), el("p", { class: "fine", style: "text-align:left;margin:4px 0 10px" }, "Your profile has no area you cover on site and is not set to work remotely. " + (c.status === "live" && LINKS_ON ? "Other requests are offered by where you work, so add an area (or choose remote) to be offered those too." : "Requests are offered by where you work, so add an area or choose remote.")), el("a", { class: "btn primary", href: "/cohosts", onclick: () => editOpen(2) }, "Add where you work"));
  function viewMe() {
    setMeta("Dashboard · Pairhost", "Your Pairhost dashboard.", "/me");
    { const g = accountGate(); if (g) return g; }
    if (!S.user) return el("div", { class: "wrap board" }, el("h1", { class: "sr-only" }, "Dashboard"), el("div", { class: "modal", style: "margin:40px auto;box-shadow:none;border:1px solid var(--line)" }, signinView("/me")));
    const c = S.myCohost;
    const main = el("div", { class: "wrap board" }, el("div", { class: "board-hd" }, el("div", { class: "me-hd" }, el("div", { class: "avatar", "aria-hidden": "true" }, String(S.profile?.full_name || S.user.email || "P").trim().charAt(0).toUpperCase()), el("div", {}, el("h1", {}, `Hi${S.profile?.full_name ? ", " + S.profile.full_name.split(" ")[0] : ""}`), el("p", {}, S.user.email))),
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, isCohostSide() ? el("a", { class: "btn primary", href: "/leads" }, "Requests offered to you") : el("a", { class: "btn primary", href: "/request" }, "Find a co-host"))));
    { const n = phoneLostNote(); if (n) main.append(n); }
    { const n = unfinishedJoin(); if (n) main.append(n); }
    if (c) {
      const link = sb && c.status === "live" && LINKS_ON ? requestLinkSection() : null, desk = sb ? [ownerLeadsSection(link), link].filter(Boolean) : [];
      const reach = noArea(c);
      if (c.status === "live") main.append(...(reach ? [el("div", { class: "dash-sec" }, reach)] : []), ...desk);
      const st = statusLabel(c); if (isFull(c)) st.splice(0, 2, "Approved, full", "live");
      main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "My co-host profile")),
        el("div", { class: "post" }, el("div", { class: "top" }, el("h3", { translate: "no" }, c.business_name), el("span", { class: "st " + st[1] }, st[0])),
          el("p", {}, workText(c)),
          (c.services || []).length && c.work_mode !== "remote" ? el("p", { class: "fine", style: "text-align:left;margin:0" }, "On site: " + c.services.join(", ")) : null,
          el("p", { class: "fine", style: "text-align:left;margin:8px 0 0", hidden: !!reach }, isFull(c) ? fullText() : c.status === "live" ? "Requests that fit where you work and what you do are offered to you." : c.status === "pending" ? "Every profile is reviewed before it goes live. Requests are offered to you once it is approved. The result shows here." : "This profile is not receiving requests. Write to support@pairhost.co with any question."),
          c.status === "live" ? null : reach,
          c.founding_until ? el("p", { class: "fine", style: "text-align:left;margin:4px 0 0" }, "Founding co-host: your first 12 months are free from the day we start charging. Until then, everything is free.") : null,
          el("div", { class: "ft" }, el("a", { class: "btn", href: "/cohosts", onclick: () => editOpen(1) }, "Edit profile"), el("span", {})))));
      { const nc = noticeCard({ who: "cohost", onlyIfOn: !["live", "pending"].includes(c.status) }); if (nc) main.append(el("div", { class: "dash-sec" }, nc)); }
      if (c.status !== "live") main.append(...desk);
      if (sb) main.append(cohostStatsSection());
    }
    if (sb && isOwnerSide()) main.append(ownerRequestsSection());
    if (sb && isOwnerSide()) { const g = ownerGradesSection(); g.hidden = true; main.append(g); new MutationObserver(() => { g.hidden = !g.querySelector(".gr-card, .load-fail"); }).observe(g, { childList: true, subtree: true }); }
    if (S.profile?.is_admin) main.append(el("div", { class: "dash-sec" }, el("a", { class: "btn", href: "/admin" }, "Admin panel")));
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, "Account")), el("div", { class: "tile acct-tile" },
      el("p", {}, `Signed in as ${S.user.email}.`), el("div", { class: "row-btns" }, el("a", { class: "btn", href: "/preferences" }, "Notices"), el("button", { class: "btn", type: "button", onclick: signOut }, "Sign out")))));
    if (sb) main.append(el("div", { class: "dash-sec danger" }, el("div", { class: "results-hd" }, el("h2", {}, "Delete account")), el("div", { class: "tile" }, el("p", {}, "Delete your account: your profile, your sign-in, and any messages, photos and documents saved on it. Requests you sent while signed in are closed, and your name, contact details and note on them are erased."), el("button", { class: "btn danger", onclick: deleteAccountDialog }, "Delete my account"))));
    return main;
  }
  async function viewPreferences() {
    const main = el("div", { class: "wrap board", style: "max-width:640px" });
    setMeta("Notices · Pairhost", mailOn() ? "How Pairhost tells you about your requests. No text messages and no marketing." : "How Pairhost tells you about your requests. No email or text messages today, and no marketing.", "/preferences");
    if (!S.user || !sb) { main.append(el("h1", {}, "Notices"), el("div", { class: "modal", style: "margin:24px auto;box-shadow:none;border:1px solid var(--line)" }, signinView("/preferences"))); return main; }
    const co = isCohostSide(), ow = isOwnerSide();
    main.append(el("h1", {}, "Notices"), el("p", { class: "lead" }, `Signed in as ${S.user.email}. ${mailOn() ? "Pairhost emails you about your own requests only. It sends no text messages, and no marketing at all." : "Pairhost sends no email and no text messages today, and no marketing at all."}`),
      el("ul", { style: "text-align:left;line-height:1.6" },
        co ? el("li", {}, el("b", {}, "Requests offered to you. "), "They appear under ", el("a", { href: "/leads", style: "text-decoration:underline" }, "Requests offered to you"), ", along with an owner's answer to your question and whether the owner chose you. " + (mailOn() ? "Pairhost emails you when a request is offered to you, when an owner answers you and when an owner chooses you." : nt("Do not wait for an alert: open that page to see what is new.", "A browser can show you a notice when your profile is approved, a request is offered to you or an owner chooses you, if you turn on notices from your dashboard. There is no notice about an answer to your question." + noticeLimit()))) : null,
        ow ? el("li", {}, el("b", {}, "Your requests. "), "What happens to a request, a co-host's question, the co-hosts who put themselves forward and who you chose are on your private request page. " + (mailOn() ? "If you gave an email address with the request, Pairhost emails you when a co-host is ready to choose from. " : nt("Pairhost sends no email or alert about it today, so open the page to see what is new. ", "A browser can show you a notice when a co-host puts themselves forward, if you turn on notices there. There is no notice about a co-host's question, and Pairhost sends no email about any of it, so open the page now and then." + noticeLimit() + " ")) + "Under Keep this request, that page shows ways to keep its link.") : null,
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
        const esc = (v) => { v = Array.isArray(v) ? v.join(" ") : String(v ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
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
    const sec = el("div", { class: "dash-sec", id: "admin-founding" }, el("div", { class: "results-hd" }, el("h2", {}, "Founding and teacher codes")), el("p", { class: "fine" }, "Loading\u2026"));
    const load = async () => { const { data, error } = await sb.rpc("admin_founding"); sec.replaceChildren(el("div", { class: "results-hd" }, el("h2", {}, "Founding and teacher codes")));
      if (error || !data) { sec.append(el("p", { class: "fine" }, "Could not load.")); return; }
      const b = data.board || {};
      sec.append(el("p", { class: "m" }, `Places taken: ${b.taken_total || 0} of ${b.overall || 100}. `, (b.markets || []).map((x) => `${mktLabel(x.market)} ${x.left} left`).join(" \u00b7 ")),
        el("div", { class: "posts" }, (data.codes || []).map((c) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, c.code), el("span", { class: "m" }, c.kind === "student" ? `Teacher: ${c.label}` : c.label)),
          el("div", { class: "m" }, c.kind === "student" ? `${c.joined} joined with it, ${c.approved} approved. ${c.months} months free for each.` : `${c.joined} joined with it, ${c.founding} took a founding place`, c.active ? null : el("b", {}, " Switched off.")),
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
    const STAT = { users: "accounts", cohosts_live: "co-hosts live (joined themselves, not seeded)", cohosts_pending: "co-hosts waiting", reports_open: "open reports" };
    if (stats) main.append(el("div", { class: "stats-grid" }, Object.entries(STAT).filter(([k]) => k in stats).map(([k, label]) => el("div", { class: "stat" }, el("b", {}, stats[k]), el("span", {}, label)))));
    { const nc = noticeCard({ who: "approver" }); if (nc) main.append(el("div", { class: "dash-sec" }, nc)); }   // nobody at Pairhost is told of a request or a co-host without it
    main.append(adminDaySection(pending));
    main.append(adminFoundingSection());
    main.append(adminLeadsSection());
    main.append(adminMarketsSection());
    main.append(adminErrorsSection());
    main.append(contactsSection());
    const act = adminAct;
    const det = await pendingDetails(pending);
    const checklist = el("details", { class: "more", style: "margin-bottom:14px" }, el("summary", {}, "Checklist"), el("ol", { style: "margin:10px 0 0;padding-left:20px;font-size:14px;color:#444" }, APPROVAL_STEPS.map((t) => el("li", { style: "margin-bottom:6px" }, t))), el("p", { class: "fine", style: "text-align:left;margin-top:8px" }, "Full version and messages: docs/trust/approval-checklist.md."));
    main.append(el("div", { class: "dash-sec", id: "admin-approvals" }, el("div", { class: "results-hd" }, el("h2", {}, `Co-hosts awaiting review (${(pending || []).length})`)), checklist,
      det.failed ? el("p", { class: "hint" }, "Some account details did not load. Reload the page before you decide.") : null,
      (pending || []).length ? el("div", { class: "posts" }, pending.map((c) => pendingCard(c, det.accounts.get(c.user_id), { phone: (det.accounts.get(c.user_id) || {}).phone, website: det.sites.get(c.id) }, det.others))) : el("div", { class: "tile" }, el("p", {}, "Nothing waiting."))));
    { const { data: rej, count, error: e1 } = await sb.from("cohost_profiles").select("*", { count: "exact" }).eq("status", "suspended").not("user_id", "is", null).eq("claim_state", "claimed").order("updated_at", { ascending: false }).limit(100);
      const { data: acc, error: e2 } = (rej || []).length ? await sb.from("profiles").select("id, suspended_at").in("id", rej.map((c) => c.user_id)) : { data: [] };
      main.append(...rejectedSections(rej || [], count || 0, acc || [], !!(e1 || e2)).filter(Boolean)); }
    { const { data: ar } = await sb.from("profiles").select("id").eq("is_admin", true); ADMIN_IDS = new Set((ar || []).map((x) => x.id)); }
    const { data: pendRev } = await sb.rpc("admin_pending_reviews");
    main.append(el("div", { class: "dash-sec", id: "admin-reviews" }, el("div", { class: "results-hd" }, el("h2", {}, `Outside reviews waiting (${(pendRev || []).length})`)),
      (pendRev || []).length ? el("div", { class: "posts" }, pendRev.map((r) => el("div", { class: "post" }, el("div", { class: "top" }, el("h3", {}, r.business_name), el("span", { class: "chip" }, "★".repeat(r.rating))),
        el("p", { style: "margin:0 0 6px" }, r.body), el("div", { class: "m" }, `${r.owner_name} · property town: ${HM.townName(r.property_town)}${r.months_together ? ` · ${r.months_together} months together` : ""} · outside Pairhost`),
        el("div", { class: "ft" }, el("button", { class: "btn", onclick: (e) => act(e.currentTarget, () => sb.rpc("admin_decide_review", { p_review_id: r.id, p_approve: false }), "Review rejected") }, "Reject"), el("button", { class: "btn primary", onclick: (e) => act(e.currentTarget, () => sb.rpc("admin_decide_review", { p_review_id: r.id, p_approve: true }), "Review approved") }, "Approve"))))) : el("p", { class: "empty", style: "padding:16px 0" }, "No outside reviews waiting.")));
    main.append(reviewsSection());
    { const [{ data: live }, { data: leads, error: le }] = await Promise.all([sb.from("cohost_profiles").select("*").eq("status", "live").eq("claim_state", "claimed").not("user_id", "is", null).order("business_name"), sb.rpc("admin_leads")]);
      main.append(liveCohostsSection(live || [], le ? null : leads || []), limitSection(live || [])); }
    if (RESET_BOX) main.append(resetRequestsSection());
    const [{ data: reports }, { data: users }] = await Promise.all([sb.rpc("admin_reports"), sb.rpc("admin_users")]);
    const openReports = (reports || []).filter((r) => r.status === "open");
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, `Reports (${openReports.length} open)`), el("a", { class: "count", href: "/terms", style: "text-decoration:underline" }, "Conduct rules")),
      (reports || []).length ? el("div", { class: "posts" }, reports.slice(0, 30).map((r) => el("div", { class: "post", style: r.status === "open" ? "" : "opacity:.65" }, el("div", { class: "top" }, el("h3", {}, `${r.reported_business ? r.reported_business + " · " : ""}${r.reported_name}`, r.reported_suspended ? el("span", { class: "chip", style: "margin-left:8px;background:#fff7ed;color:#9a3412;border-color:#fed7aa" }, "Suspended") : null), el("span", { class: "m" }, `${r.status} · ${ago(r.created_at)}`)),
        el("div", { class: "m" }, `${r.reason.replace("_", " ")} · reported by ${r.reporter_name} (${r.reporter_email}) · about ${r.reported_email}`), r.details ? el("p", {}, r.details) : el("p", { class: "m" }, "No details given."),
        el("div", { class: "ft" }, el("span", {}), el("div", { style: "display:flex;gap:6px" }, r.status === "open" ? el("button", { class: "btn", style: "padding:6px 12px;font-size:13px", onclick: (e) => act(e.currentTarget, () => sb.rpc("admin_review_report", { p_report_id: r.id, p_status: "reviewed" }), "Marked reviewed") }, "Mark reviewed") : null, suspendButton(r.reported_id, r.reported_suspended, r.reported_name, !!r.reported_business)))))) : el("div", { class: "tile" }, el("p", {}, "No reports. People report a problem by writing to support@pairhost.co."))));
    const userRows = (users || []); const userSearch = el("input", { placeholder: "Filter by name, email or business…", class: "fbtn", style: "min-width:260px" });
    const userTable = () => el("div", { class: "mtable-wrap" }, el("table", { class: "mtable" }, el("thead", {}, el("tr", {}, ["Account", "Role", "Joined", "Reports", "Standing", ""].map((h) => el("th", {}, h)))), el("tbody", {}, userRows.filter((u) => { const q = userSearch.value.toLowerCase(); return !q || `${u.full_name || ""} ${u.email || ""} ${u.business_name || ""}`.toLowerCase().includes(q); }).slice(0, 60).map((u) => el("tr", {}, el("td", {}, el("b", {}, u.full_name || "Unnamed"), el("div", { class: "m" }, u.email, u.business_name ? ` · ${u.business_name}` : "")), el("td", {}, ADMIN_IDS.has(u.id) ? "admin" : u.role), el("td", {}, ago(u.created_at)), el("td", {}, u.reports_against), el("td", {}, u.suspended_at ? el("span", { style: "color:#9a3412;font-weight:600" }, `Suspended${u.suspended_reason ? ": " + u.suspended_reason : ""}`) : "Good"), el("td", {}, u.id === S.user.id ? el("span", { class: "fine" }, "you") : suspendButton(u.id, !!u.suspended_at, u.full_name || u.email, !!u.business_name)))))));
    const tableSlot = el("div", {}, userTable()); userSearch.oninput = () => tableSlot.replaceChildren(userTable());
    main.append(el("div", { class: "dash-sec" }, el("div", { class: "results-hd" }, el("h2", {}, `Accounts (${userRows.length})`), userSearch), tableSlot, el("p", { class: "fine", style: "text-align:left;margin-top:8px" }, "Suspending takes the co-host off all requests and introductions. Lifting it puts the profile back in review.")));
    return main;
  }
  const OVER = { id: 0, tidy: "", at: "", next: null, timer: 0, wait: 0 };
  const overOpen = () => !!document.querySelector(".hdr.open, details.acct[open], .modal-bg:not(.force-pw), .share-sheet");
  const overHere = () => (history.state && history.state.over) || 0;
  function overHold() {
    clearTimeout(OVER.timer); if (OVER.tidy) return;   // the entry is just being taken away: overPop holds a new one
    if (overHere()) { OVER.id = overHere(); return; }
    const id = Date.now(), s = { ...(history.state || {}), y: window.scrollY };
    try { history.replaceState({ ...s, under: id }, ""); history.pushState({ ...s, over: id }, ""); OVER.id = id; } catch (_) { OVER.id = 0; }   // a browser may refuse after very many entries: Back then works as it did before
  }
  function overRelease() { if (OVER.id && !OVER.tidy) { clearTimeout(OVER.timer); OVER.timer = setTimeout(() => overTidy("quiet"), 0); } }   // a moment later: a link pressed in the menu or sheet has used the entry by then
  function overTidy(how) {
    clearTimeout(OVER.timer); if (OVER.tidy || overOpen()) return; if (!OVER.id || overHere() !== OVER.id) { OVER.id = 0; return; }
    Object.assign(OVER, { tidy: how, at: location.href }); clearTimeout(OVER.wait); OVER.wait = setTimeout(overDone, 1000); history.back();
  }
  function overDone() { clearTimeout(OVER.wait); const next = OVER.next; Object.assign(OVER, { id: 0, tidy: "", next: null }); if (next) next(); else if (overOpen()) overHold(); return !!next; }
  function overClose() { const h = $(".hdr"), b = $(".nav-toggle"), was = h && h.classList.contains("open") && h.contains(document.activeElement); closeModal(); setNav(false); if (was && b) b.focus(); document.querySelectorAll(".share-sheet").forEach((s) => s._close()); document.querySelectorAll("details.acct[open]").forEach((d) => { d.open = false; }); }
  function overPop(e) {
    if (OVER.tidy) { let quiet = OVER.tidy === "quiet" && location.href === OVER.at;
      if (!quiet && OVER.tidy === "quiet" && history.state && history.state.under === OVER.id) try { history.replaceState(history.state, "", OVER.at); quiet = true; } catch (_) {}   // the address changed while it was open (a contents link of Privacy or Terms): the page's own entry takes it over
      if (overDone() || quiet) e.stopImmediatePropagation(); return; }
    const was = OVER.id, over = overHere(); OVER.id = 0; overClose();
    if (over) { OVER.id = over; e.stopImmediatePropagation(); overTidy("draw"); }   // the entry of something closed long ago (Forward, or Back from a guide): step over it
    else if (was && history.state && history.state.under === was) e.stopImmediatePropagation();
  }
  window.addEventListener("popstate", overPop, true);
  window.addEventListener("pageshow", () => { if (overHere() && !overOpen()) { OVER.id = overHere(); overTidy("quiet"); } });   // reloaded with the menu open, or back from a page of its own
  let modalOpener = null;
  let lastActivator = null, lastActivatorAt = 0;
  document.addEventListener("click", (e) => { const t = e.target && e.target.closest ? e.target.closest("button, a[href], summary, [tabindex]") : null; if (t) { lastActivator = t; lastActivatorAt = Date.now(); } }, true);
  function openModal(content, isPage) { closeModal(); if (!isPage) overHold(); { const a = document.activeElement; modalOpener = a && a !== document.body && a !== document.documentElement ? a : (lastActivator && Date.now() - lastActivatorAt < 1500 && document.body.contains(lastActivator) ? lastActivator : null); } const box = el("div", { class: "modal", role: "dialog", "aria-modal": "true", tabindex: "-1" }, el("button", { class: "x", onclick: closeModal, "aria-label": "Close" }, "×"), content); const bg = el("div", { class: "modal-bg", onclick: (e) => { if (e.target === bg) closeModal(); } }, box); const h = content && content.querySelector && content.querySelector("h1,h2,h3"); if (h) { h.id = h.id || "modal-title"; box.setAttribute("aria-labelledby", h.id); }
    bg.addEventListener("keydown", (e) => { if (e.key !== "Tab") return; const f = [...box.querySelectorAll("a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]),select,textarea,[tabindex]:not([tabindex='-1'])")].filter((x) => x.offsetParent !== null); if (!f.length) return; const first = f[0], last = f[f.length - 1]; if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } });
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
  function closeModal() { const had = document.querySelector(".modal-bg:not(.force-pw)"); document.querySelectorAll(".modal-bg:not(.force-pw)").forEach((m) => { if (m._unfit) m._unfit(); m.remove(); }); overRelease(); document.body.style.overflow = document.querySelector(".force-pw") ? "hidden" : ""; afterSignin = null; if (had && modalOpener && modalOpener.focus && document.body.contains(modalOpener)) { let to = modalOpener; if (!to.getClientRects().length) { const m = $(".nav-toggle"); to = m && m.getClientRects().length ? m : null; } /* an opener inside the closed phone menu is hidden: Menu takes the focus (v218) */ try { if (to) to.focus({ preventScroll: true }); } catch (_) {} } modalOpener = null; }
  const leadsSeenKey = () => "sh_leads_seen_" + (S.user ? S.user.id : "");
  function newLeadCount() { return 0; } // the old property feed is gone; offered requests show on /leads and the dashboard
  function markLeadsSeen() { try { localStorage.setItem(leadsSeenKey(), String(Date.now())); } catch (_) {} renderHeader(); }
  const isCohostSide = () => !!S.myCohost || ["cohost", "both"].includes(S.profile?.role);
  const isOwnerSide = () => !isCohostSide() || S.profile?.role === "both";
  document.addEventListener("click", (e) => { document.querySelectorAll("details.acct[open]").forEach((d) => { if (!d.contains(e.target)) d.open = false; }); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll("details.acct[open]").forEach((d) => { d.open = false; d.querySelector("summary").focus(); }); });
  function renderHeader() {
    if (globalThis.PH_WAITING) return;
    const si = $(".nav-signin"); if (si) si.hidden = !!S.user;
    const nav = $("#main-nav");
    { let yr = $(".nav-requests"); const n = myRequests().length && (!S.user || isOwnerSide());
      if (nav && n && !yr) { yr = el("a", { href: "/requests", "data-page": "/requests", class: "nav-requests keep" }, "Your requests"); nav.insertBefore(yr, $(".nav-signin") || null); } else if (yr && !n) yr.remove(); }
    if (nav) {
      const co = S.user && isCohostSide(), ow = S.user && isOwnerSide();
      nav.querySelectorAll('[data-page="/request"]').forEach((a) => { a.hidden = !!S.user && !ow; });
      nav.querySelectorAll('[data-page="/cohosts"]').forEach((a) => { a.hidden = !!S.user; });
      nav.querySelectorAll(".nav-acct").forEach((a) => a.remove());
      if (S.user) nav.append(...[co ? el("a", { href: "/leads", "data-page": "/leads", class: "nav-acct keep" }, "Requests offered to you") : null, el("a", { href: "/me", "data-page": "/me", class: "nav-acct keep" }, "Dashboard"),
        el("button", { type: "button", class: "nav-acct nav-signout", onclick: async () => { await signOut(); setNav(false); /* the button is gone after sign-out: Menu takes focus on a phone, the page heading otherwise */ const m = $(".nav-toggle"); if (m && m.getClientRects().length) m.focus(); else { const h = $("#app h1, main h1, h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } } }, "Sign out")].filter(Boolean));
    }
    const slot = $("#auth-slot"); if (!slot) return;
    const was = slot.querySelector("details.acct[open]"); const focusTxt = was && was.contains(document.activeElement) ? document.activeElement.textContent : null;
    slot.innerHTML = "";
    if (S.user) {
      const first = S.profile?.full_name ? S.profile.full_name.split(" ")[0] : "Account";
      const acct = el("details", { class: "acct" }, el("summary", { class: "btn primary", "aria-label": `Account menu for ${first}` }, el("span", { translate: S.profile?.full_name ? "no" : null }, first)),
        el("div", { class: "acct-menu" }, el("span", { class: "acct-who", translate: "no" }, S.user.email),
          isCohostSide() ? el("a", { href: "/leads" }, "Requests offered to you") : null,
          isOwnerSide() && myRequests().length ? el("a", { href: "/requests" }, "Your requests") : null,
          el("a", { href: "/me" }, "Dashboard"),
          S.profile?.is_admin ? el("a", { href: "/admin" }, "Admin") : null,
          el("button", { type: "button", onclick: () => { acct.open = false; signOut(); } }, "Sign out")));
      acct.addEventListener("click", (e) => { if (e.target.closest("a")) acct.open = false; });
      acct.addEventListener("toggle", () => { if (acct.isConnected && acct.open) overHold(); else overRelease(); });
      slot.append(acct);
      globalThis.PHI18N?.apply?.(slot);
      if (was) { acct.open = true; if (focusTxt != null) { const f = [...acct.querySelectorAll("summary, a, button")].find((x) => x.textContent === focusTxt); if (f) f.focus(); } }
    }
    else slot.append(el("button", { class: "btn ghost hdr-signin", onclick: () => openModal(signinView(curPath())) }, "Sign in"));
  }
  function stripPurchaseUI(root) {
    if (!isIOSShell() || !root) return;
    root.querySelectorAll('a[href^="/"][href$="/pricing"], [data-qa="jl-cost"], [data-qa="rc-cost"], [data-qa="cost"]').forEach((n) => n.remove());
  }
  function viewUnsubscribed() { const st = new URLSearchParams(location.search).get("s"); setMeta("Unsubscribed · Pairhost", "Email preferences", "/unsubscribed"); return (el("div", { class: "wrap board", style: "max-width:560px" }, el("h1", {}, st === "ok" ? "You are unsubscribed" : "That link did not work"), el("p", { class: "lead" }, st === "ok" ? "You will not get Pairhost news by email. " + (mailOn() ? "Emails about your own requests still arrive." : "Pairhost sends no other email today.") : "The unsubscribe link was incomplete or could not be saved. " + (mailOn() ? "" : "Pairhost sends no email today. ") + "To stop Pairhost news by email, write to support@pairhost.co."), el("a", { class: "btn primary", href: "/preferences" }, "Notices"))); }
  function setMeta(title, description, path) {
    document.title = title;
    const set = (sel, attr, v) => { let m = document.head.querySelector(sel); if (!m) { m = document.createElement("meta"); const [k, val] = sel.replace(/^meta\[/, "").replace(/\]$/, "").split("="); m.setAttribute(k, val.replace(/"/g, "")); document.head.append(m); } m.setAttribute(attr, v); };
    if (description) { set('meta[name="description"]', "content", description); set('meta[property="og:description"]', "content", description); set('meta[name="twitter:description"]', "content", description); }
    set('meta[property="og:title"]', "content", title); set('meta[name="twitter:title"]', "content", title);
    const canon = document.head.querySelector('link[rel="canonical"]'); const pth = bare(path || location.pathname), page = pth === "/" ? "/" : pth.replace(/\/$/, ""), f = globalThis.PH_ADDR;
    const folder = !!f && folderOf(location.pathname) === f, href = "https://pairhost.co" + (folder ? placed(page) : page);
    if (canon) canon.setAttribute("href", href); else if (folder && placed(page) !== page) document.head.append(Object.assign(document.createElement("link"), { rel: "canonical", href }));   // the shell has none: reached from an app page
    langLinks();
  }
  function langLinks() {
    const tag = document.head.querySelector('meta[name="ph-lang-addr"]'), live = String((tag && tag.getAttribute("content")) || "").split(" ").filter(Boolean); if (!live.length) return;
    const page = bare(location.pathname).replace(/(.)\/+$/, "$1"), six = /^\/(request|remote-co-hosts|cohosts|help|pricing)?$/.test(page), at = (c) => (c === "en" ? "" : "/" + c.toLowerCase()) + (six ? page : "/");
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((n) => n.remove());
    if (six) [["en", "en"], ...live.map((c) => [c.split("-")[0], c]), ["x-default", "en"]].forEach(([hreflang, c]) => document.head.append(el("link", { rel: "alternate", hreflang, href: "https://pairhost.co" + at(c) })));
    document.querySelectorAll("[data-langs] a[lang]").forEach((a) => a.setAttribute("href", at(a.getAttribute("lang"))));
  }
  let renderSeq = 0;
  const loadingView = () => el("div", { class: "wrap board", "aria-busy": "true" }, el("p", { class: "sr-only", role: "status" }, "Loading"), el("div", { class: "sk-line", style: "width:220px;height:28px" }), el("div", { class: "sk-line", style: "width:60%" }), el("div", { class: "sk-line", style: "width:80%" }));
  async function render(scroll, keep, restoreY) {
    if (globalThis.PH_WAITING) return;
    const my = ++renderSeq;
    { const m = /^\/r\/(v?\d{4,25})\/?$/.exec(bare(location.pathname)); if (m) { try { history.replaceState(history.state, "", `/check?l=${m[1]}`); } catch (e) {} } } // short share address pairhost.co/r/<id>
    { const [r0, a0] = curPath().replace(/^\//, "").split("/");
      const KEEP = ["", "request", "cohosts", "remote-co-hosts", "me", "leads", "admin", "check", "pricing", "privacy", "terms", "help", "signin", "preferences", "unsubscribed", "guides", "blog", "cohost"];
      if (r0 === "calculator") return location.replace("/guides/co-host-fee-calculator");   // the calculator lives in its guide now, which is a page of its own
      if (r0 === "switching") return location.replace("/guides/switch-co-host-keep-reviews");
      const GONE = ["find-cohosts", "markets", "market", "calculator", "switching", "buyers", "ask", "owner-leads", "properties", "property", "projects", "categories", "best-listings", "join", "claim", "compare", "town", "review", "r"];
      const to = r0 === "pricing" && isIOSShell() ? "/" : r0 === "join" && a0 === "owner" ? "/request" : r0 === "join" && a0 === "cohost" ? "/cohosts" : r0 === "owner-leads" ? "/cohosts" : GONE.includes(r0) && !KEEP.includes(r0) ? "/" : r0 === "inbox" || r0 === "handover" ? "/me" : null; // /inbox and /handover were the old conversation screens; the request flow never feeds them (cleanup v219)
      if (to) { try { history.replaceState(history.state, "", placed(to)); } catch (_) {} } }
    const [route, arg] = curPath().replace(/^\//, "").split("/");
    const app = $("#app");
    if (!keep && (route === "guides" || route === "blog") && shownOnce) return location.reload(); // Back to a guide or blog post from an app page: its text is only in its own file
    if (!keep) { PLACE++; pageView(route); } // a real change of page (board decision 130 b); before the early return, so guides count too
    if ((route === "guides" || route === "blog" || route === "ask") && app.querySelector("h1")) return; // pre-rendered guide or blog page: keep the static page
    if (route === "signin" && S.user) { closeModal(); history.replaceState(history.state, "", "/me"); return render(); } // already signed in: do not reopen the sign-in dialog
    let held = null;
    if (route === "help" && !shownOnce && app.querySelector(".help-doc")) {
      const items = [...app.querySelectorAll("details.faq-item")], h = history.state || {};
      history.replaceState({ ...h, open: [...(h.open || []), ...items.filter((d) => d.open).map((d) => d.id)] }, "");
      const seen = scrollY > 0 ? items.filter((x) => { const r = x.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }) : [], d = seen.find((x) => x.open) || seen[0];
      if (d && (h.y == null || items.some((x) => x.open))) held = { id: d.id, top: d.getBoundingClientRect().top };
    }
    if (!keep) { app.innerHTML = ""; if (["leads", "admin", "preferences"].includes(route) || (route === "request" && arg)) Element.prototype.append.call(app, loadingView()); }
    app.append = (...k) => { if (my === renderSeq) { app.innerHTML = ""; Element.prototype.append.call(app, ...k); stripPurchaseUI(app); if (!keep && !held && app.firstElementChild) app.firstElementChild.classList.add("page-in"); } };
    setMeta(HOME_COPY.title, "Ask for a co-host for your short-term rental, free. Co-hosts who fit are offered your request without your name or contact details. You choose from up to three.");
    document.querySelectorAll(".nav a[data-page]").forEach((a) => { const on = a.getAttribute("data-page") === "/" + (route || ""); a.classList.toggle("active", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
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
    else if (route === "request") { const a = arg === "status" ? statusArgs() : { t: arg, saved: false, old: true }, t = cleanToken(a.t);
      if (codeAfterHash() && a.old && t) try { history.replaceState(history.state, "", statusHref(t) + (a.saved ? "&saved=1" : "")); } catch (_) {}   // an old link: the code leaves the visible address and every later referrer
      app.append(arg === "status" && !a.t ? noTokenView() : await viewRequest(t || a.t)); }
    else if (route === "help") app.append(viewHelp());
    else if (route === "reset") app.append(viewReset());
    else if (route === "cohosts") app.append(viewJoinCohost(true));
    else if (route === "remote-co-hosts") app.append(viewJoinCohost(true, true));
    else if (route === "signin") { app.append(viewHome()); setMeta("Sign in · Pairhost", "Sign in to Pairhost to see your requests and dashboard.", "/signin"); openModal(signinView("/me"), true); }
    else if (route === "cohost") app.append(viewOldProfile());
    else if (route === "guides") { noindex(); app.append(notFound("guide")); }
    else if (route) { noindex(); app.append(notFound("page")); }
    else app.append(viewHome());
    if (restoreY != null) { window.scrollTo(0, restoreY); if (!S.loaded) pendingY = restoreY; }
    else if (held) { const d = document.getElementById(held.id); if (d) window.scrollBy(0, d.getBoundingClientRect().top - held.top); pendingY = null; const t = document.getElementById(location.hash.slice(1)), r = t && t.getBoundingClientRect();
      history.replaceState({ ...(history.state || {}), y: window.scrollY }, "", r && (r.bottom < 0 || r.top > innerHeight) ? location.pathname + location.search : location.href); }   // a linked answer they have left is left out of the address, or the browser jumps back to it when the page has loaded
    else if (!scroll && !keep) window.scrollTo(0, 0);
    if (!keep && my === renderSeq && shownOnce && !document.querySelector(".modal-bg")) { const h = app.querySelector("h1"); if (h) { h.setAttribute("tabindex", "-1"); try { h.focus({ preventScroll: true }); } catch (_) {} } else try { app.focus({ preventScroll: true }); } catch (_) {} }
    shownOnce = true;
  }
  let shownOnce = false;
  const openHashRoute = () => { try { history.replaceState({}, "", location.hash.slice(1)); } catch (_) { history.replaceState({}, "", "/"); } };
  if (location.hash.startsWith("#/")) openHashRoute();
  captureTouch(MOVED);
  try { const ref = new URLSearchParams(location.search).get("ref"); if (ref && /^[a-z0-9-]{3,80}$/.test(ref)) { localStorage.setItem("sh_ref", JSON.stringify({ slug: ref, at: Date.now(), path: plainPath(location.pathname) })); track("referral_landing"); } } catch (_) {}
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  let pendingY = (history.state && history.state.y) || null; let scrollT = 0;
  { const h = $(".hdr"); const onS = () => h && h.classList.toggle("scrolled", window.scrollY > 8); window.addEventListener("scroll", onS, { passive: true }); onS(); }
  window.addEventListener("scroll", () => { clearTimeout(scrollT); scrollT = setTimeout(() => { try { history.replaceState({ ...(history.state || {}), y: window.scrollY }, ""); } catch (_) {} }, 150); }, { passive: true });
  window.addEventListener("popstate", () => { closeModal(); STORE.recall(); const f = folderOf(location.pathname); if (f && f !== String(globalThis.PH_LANG || "en").toLowerCase()) return location.reload();   // Back to a page of another language: its words are in its own file
    const y = (history.state && history.state.y) || 0; render(false, false, y); });
  window.addEventListener("pageshow", (e) => { if (e.persisted) PLACE++; if (e.persisted && curPath() === "/request") render(false, true); });   // Back from another document is a change of page too
  window.addEventListener("hashchange", () => { if (location.hash.startsWith("#/")) { openHashRoute(); closeModal(); render(); }
    else if (curPath() === "/request/status" && statusShown !== null && (cleanToken(statusArgs().t) || statusArgs().t) !== statusShown) { closeModal(); render(); } });
  const hdr = $(".hdr"), navBtn = $(".nav-toggle");
  const setNav = (open) => { if (!hdr || !navBtn) return; hdr.classList.toggle("open", open); navBtn.setAttribute("aria-expanded", open ? "true" : "false"); navBtn.textContent = open ? "Close" : "Menu"; (open ? overHold : overRelease)(); };
  if (navBtn) navBtn.addEventListener("click", () => setNav(!hdr.classList.contains("open")));
  if (hdr) hdr.addEventListener("focusout", (e) => { if (hdr.classList.contains("open") && e.relatedTarget && !hdr.contains(e.relatedTarget)) setNav(false); });
  document.addEventListener("click", (e) => {
    if (hdr && hdr.classList.contains("open") && e.target.closest && !e.target.closest(".nav-toggle") && (e.target.closest(".nav a, .logo") || !e.target.closest(".hdr"))) setNav(false);
    const a = e.target.closest && e.target.closest("a[href]"); if (a && STORE.app && a.target === "_blank") a.removeAttribute("target");   // a browser inside another app may open no second window: the page opens in this one, and Back returns
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    if (a.closest("[data-langs]")) { clearTimeout(OVER.timer); return; }   // a link to the same page in another language is followed by the browser: go() would keep the language shown
    if (globalThis.PH_WAITING) return;   // a translated page still waiting for its words: the browser follows the link to the next built page
    if (/^(https?:|(\/(es|fr|pt-br))?\/((guides|blog)(\/|$)|ask(\?|$)))/.test(a.getAttribute("href"))) clearTimeout(OVER.timer);   // the browser leaves for that page: a step back now would stop it
    if (a.getAttribute("href") === "#app") { e.preventDefault(); const m = $("#app"); m.focus(); m.scrollIntoView({ block: "start" }); return; }   // the skip link: followed as an address it would replace the private code after #
    const href = a.getAttribute("href"); if (!href || href === "#" || /^(https?:|mailto:|tel:)/.test(href)) return;
    if (/^(\/(es|fr|pt-br))?\/((guides|blog)(\/|$)|ask(\?|$))/.test(href)) return; // static guide and blog pages, translated posts too: normal page load
    const p = href.replace(/^#/, ""); if (!p.startsWith("/")) return;
    e.preventDefault(); go(p);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); const was = hdr && hdr.classList.contains("open") && hdr.contains(document.activeElement); setNav(false); if (was && navBtn) navBtn.focus(); } });
  if (sb) sb.auth.onAuthStateChange((ev, session) => { if (ev === "INITIAL_SESSION") return; if (onReset()) return; const had = !!S.user, keep = joining; S.user = session?.user || null; if (had && !S.user) PLACE++; setTimeout(async () => { await loadMe(); if (had !== !!S.user && !keep) rerender(); if (had !== !!S.user) noticesSignIn(); }, 0); });
  window.HM.openModal = openModal; window.HM.signin = () => openModal(signinView(curPath())); window.HM.state = S; window.HM.go = go;
  if (nativePush()) setTimeout(() => window.webkit.messageHandlers.native.postMessage({ type: "pushOpenPending" }), 800);
  if (isIOSShell()) { document.body.classList.add("native-ios"); stripPurchaseUI(document); }
  if (noticesOn() && navigator.serviceWorker) navigator.serviceWorker.addEventListener("message", (e) => { if (!e.data || e.data.type !== "ph-notice") return; const a = document.activeElement; if (document.querySelector(".modal-bg, .pick-confirm") || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) toast("There is something new. Reload this page when you are done."); else rerender(); });
  async function start() {
    if (onReset()) { S.loaded = true; S.meState = "ready"; renderHeader(); const n = $(".nav-signin"), a = $("#auth-slot"); if (n) n.hidden = true; if (a) a.replaceChildren(); return render(); }   // nobody's account is read here; every way out of this page loads the next one whole
    const signedIn = storedSession(); if (!signedIn) { S.loaded = true; S.meState = "ready"; }
    renderHeader(); const first = render();
    if (signedIn) { await loadMe().catch(() => {}); S.loaded = true; rerender(); } else await first;
    settleTries();   // once it is known who is signed in
    if (pendingY != null) { window.scrollTo(0, pendingY); pendingY = null; }
  }
  const boot = () => { globalThis.PH_WAITING = false; window.__phStarted = true; const bn = document.getElementById("boot-note"); if (bn) bn.remove(); start(); };
  if (!globalThis.PH_WAITING) boot(); else window.PH_READY.then(boot, () => { if (window.__phBootFail) window.__phBootFail(); });
})();
