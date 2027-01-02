(function (g) {
  "use strict";
  var MARK = /[\uE000-\uE0FF]/g, ATTRS = ["placeholder", "aria-label", "title", "alt"];
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|CODE|NOSCRIPT|svg)$/, INLINE = /^(A|B|STRONG|EM|I|U|SPAN|BUTTON|BDI|SMALL|BR|TIME|SUP|svg|IMG)$/i;
  var ENGLISH_ONLY = /^\/(terms|privacy|guides|blog|check|admin|ask)(\/|\.|$)/;
  var SIX = /^\/(request|cohosts|remote-co-hosts|help|pricing)?$/, IN_ENGLISH = /^\/(guides|blog|terms|privacy|check)(\/|$)/, FOLDER = /^\/(es|fr|pt-br)(?=\/|$)\/*/i;
  var norm = function (s) { return s.replace(/\s+/g, " ").trim(); };
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
  function rules(code) {
    var base = code.split("-")[0];
    if (base === "es") return {
      and: function (a, b) { return a + (/^h?i/i.test(b) ? " e " : " y ") + b; },
      number: "[0-9][0-9.,]*", time: "[0-9]{1,2}:[0-9]{2}",
      keep: function (s) { return s; },
      tidy: function (s) { return s.replace(/\ba las 1:/g, "a la 1:"); }
    };
    var list = null; try { list = new Intl.ListFormat(code, { type: "conjunction" }); } catch (e) {}
    return {
      and: function (a, b) { return list ? list.format([a, b]) : a + " & " + b; },   // "et" in French, "e" in Portuguese
      number: "[0-9](?:[0-9.,'\u2019]|[ \u202f](?=[0-9]{3}(?![0-9])))*", time: base === "fr" ? "[0-9]{1,2}(?::| h )[0-9]{2}" : "[0-9]{1,2}:[0-9]{2}",
      keep: function (s) { return s.replace(/([0-9]) (?=[0-9]{3}(?![0-9]))/g, "$1\u202f"); },   // a number is never broken over two lines
      tidy: base === "pt" ? function (s) { return s.replace(/(^|\s)([\u00e0\u00c0])s (?=0?1:)/g, "$1$2 "); } : base === "fr" ? function (s) { return s.replace(/(co-)(?=h\u00f4te)/gi, "$1\u2060"); } : function (s) { return s; }   // "\u00e0 1:00", one o'clock; "co-h\u00f4te" is never broken after its hyphen
    };
  }
  /** The lookup for one language: tr(english) gives the translation, or null. */
  function make(dict, code) {
    var exact = new Map(), pats = [], seen = new Map(), places = new Map(), R = rules(code);
    Object.keys(dict.t).forEach(function (k) {
      var v = dict.t[k];
      if (!/\{\w+\}/.test(k)) return exact.set(norm(k), v);
      var names = [], src = norm(k).split(/(\{\w+\})/).map(function (p) {
        var m = /^\{(\w+)\}$/.exec(p); if (!m) return esc(p); names.push(m[1]);
        if (/^x[0-9]$/.test(m[1])) return "([\\uE000-\\uE0FF])";
        if (m[1] === "low" || m[1] === "high" || m[1] === "range") return "(" + R.number + "(?: \\S+ " + R.number + ")?)";
        if (m[1] === "date") return "(.*[0-9].*?)";
        if (m[1] === "letter") return "([A-C])";
        if (m[1] === "time") return "(" + R.time + "(?: ?[aApP]\\.? ?[mM]\\.?)?)";
        return m[1] === "n" || m[1] === "total" ? "(" + R.number + "|[\\uE000-\\uE0FF])" : "(.+?)";
      }).join("");
      pats.push({ re: new RegExp("^" + src + "$"), names: names, open: /\{(area|list|place)\}$/.test(k), to: v, weight: k.replace(/\{\w+\}/g, "").length });
    });
    pats.sort(function (a, b) { return b.weight - a.weight; });
    try {
      var en = new Intl.DisplayNames(["en"], { type: "region" }), to = new Intl.DisplayNames([code], { type: "region" }), A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      for (var i = 0; i < 26; i++) for (var j = 0; j < 26; j++) { var c = A[i] + A[j], n = en.of(c); if (n && n !== c) places.set(n, to.of(c)); }
      [["CN", "China"], ["FK", "Falkland Islands (Islas Malvinas)"], ["HK", "Hong Kong"], ["MO", "Macao"], ["PS", "Palestine"]].forEach(function (x) { places.set(x[1], to.of(x[0])); });
    } catch (e) {}
    function country(s) { if (!places.has(s)) s = s.replace(/^the /, ""); return places.has(s) ? places.get(s) : null; }   // the English article ("the United Kingdom") does not travel
    function part(s, depth) {
      var own = /^(.*), your time$/.exec(s); if (own) return part(own[1], depth) + ", " + (exact.get("your time") || "your time");
      var r = look(s, depth) || country(s); if (r !== null) return r;
      if (s.indexOf("; ") > 0) return s.split("; ").map(function (x) { return part(x, depth); }).join("; ");
      var towns = /^(.*) (\([^()]*\))$/.exec(s); if (towns) { var area = part(towns[1], depth); if (area !== towns[1]) return area + " " + towns[2]; }
      var cm = /^(.*), ([^,]+)$/.exec(s); if (cm && country(cm[2])) return part(cm[1], depth) + ", " + country(cm[2]);
      var hit = function (x) { return look(x, depth) || country(x); };
      var list = s.split(/, (?:and )?/), out = list.map(function (x) {
        var r = hit(x); if (r !== null) return r;
        for (var at = x.indexOf(" and "); at > 0; at = x.indexOf(" and ", at + 1)) { var l = hit(x.slice(0, at)), m = hit(x.slice(at + 5)); if (l !== null && m !== null) return R.and(l, m); }
        return null;
      });
      if (out.every(function (x) { return x !== null; })) return out.length > 1 && /, and /.test(s) ? R.and(out.slice(0, -1).join(", "), out[out.length - 1]) : out.join(", ");
      return s;
    }
    function typed(n, s, depth) {
      if (n === "n" || n === "total" || n === "low" || n === "high" || n === "range") s = R.keep(s);
      if (n === "email" || n === "business") return s;
      if (n === "name") return /^Co-host [A-C]$/.test(s) ? part(s, depth) : s;
      if ((n === "town" || n === "place") && s.indexOf(", ") < 0 && s !== "your area") return s;
      return part(s, depth);
    }
    function one(s, depth) {
      if (exact.has(s)) return exact.get(s);
      if (depth > 3) return null;
      for (var i = 0; i < pats.length; i++) {
        var p = pats[i], dot = p.open && /[^.]\.$/.test(s) ? "." : "", m = p.re.exec(dot ? s.slice(0, -1) : s); if (!m) continue;
        if (p.names.some(function (n, k) { return n !== "name" && /[.?!]"? [A-Z]/.test(m[k + 1]); })) continue;   // a part never holds two sentences
        var vals = {}; p.names.forEach(function (n, k) { vals[n] = typed(n, m[k + 1], depth + 1); });
        return p.to.replace(/\{(\w+)\}/g, function (all, n) { return n in vals ? vals[n] : all; }) + dot;
      }
      return null;
    }
    function sentences(s, depth) {
      var sent = s.replace(/([.?!]"?)\s+(?=[A-Z0-9"“\uE000-\uE0FF])/g, "$1\u0001").split("\u0001");   // no lookbehind: Safari before 16.4 cannot read one
      if (sent.length < 2 || depth > 2) return null;
      var all = sent.map(function (x) { return look(x, depth + 1); });
      return all.every(function (x) { return x !== null; }) ? all.join(" ") : null;
    }
    function look(s, depth) {
      var dial = /^(.+) (\(\+[0-9 ]+\))$/.exec(s); if (dial) { var land = exact.get(dial[1]) || country(dial[1]); if (land) return land + " " + dial[2]; }
      if (exact.has(s)) return exact.get(s);
      var edge = /^([\uE000-\uE0FF]*)(\s*)([\s\S]*?)(\s*)([\uE000-\uE0FF]*)$/.exec(s);
      var r = sentences(s, depth); if (r === null) r = one(s, depth); if (r !== null) return r;
      if ((edge[1] || edge[5]) && edge[3]) { var inner = look(edge[3], depth); if (inner !== null) return edge[1] + edge[2] + inner + edge[4] + edge[5]; }
      if (s.indexOf(" · ") > 0) { var bits = s.split(" · "), got = bits.map(function (b) { return look(b, depth + 1) || country(b); }); if (got.some(function (x) { return x !== null; })) return got.map(function (x, i) { return x === null ? bits[i] : x; }).join(" · "); }
      return null;
    }
    function tr(text) {
      var s = norm(String(text)); if (!s || !/[A-Za-z]/.test(s)) return null;
      if (!seen.has(s)) { if (seen.size > 3000) seen.clear(); seen.set(s, look(s, 0) || part(s, 1)); }
      var r = seen.get(s); if (r === null || r === s) return null;
      r = R.tidy(r.replace(/([ap]\. ?m\.)\./g, "$1"));
      var raw = String(text); return /^\s*/.exec(raw)[0] + r + /\s*$/.exec(raw)[0];
    }
    var zones = dict.zones || {};
    function zone(id) { return String(id).split("/").map(function (p) { var s = p.replace(/_/g, " "); return Object.prototype.hasOwnProperty.call(zones, s) ? zones[s] : s; }).join("/"); }
    return { tr: tr, zone: zone };
  }
  g.PHI18N = { make: make, englishOnly: function (path) { return ENGLISH_ONLY.test(path); } };
  var doc = g.document, code = g.PH_LANG; if (!doc || !code) return;
  var T = null, PAGES = null, BLOG = null;
  function blogged(to) {
    if (!BLOG) { try { BLOG = JSON.parse(doc.querySelector('meta[name="ph-blog-addr"]').getAttribute("content")); } catch (e) { BLOG = {}; } }
    var at = Object.prototype.hasOwnProperty.call(BLOG, to) ? BLOG[to] : "";
    return String(at).indexOf("/" + g.PH_ADDR + "/") === 0 ? at : "";
  }
  function linked(a) {
    var folder = g.PH_ADDR, href = folder && a.getAttribute("href"); if (!href || href.charAt(0) !== "/") return;
    var to = href.split(/[?#]/)[0];
    if (SIX.test(to)) return a.setAttribute("href", "/" + folder + href);
    if (blogged(to)) return a.setAttribute("href", blogged(to) + href.slice(to.length));
    var mark = IN_ENGLISH.test(to) && !a.hasAttribute("hreflang") ? T.tr("(in English)") : null; if (mark === null) return;
    a.setAttribute("hreflang", "en");
    var box = doc.createElement("span"), m = doc.createElement("span"); m.className = "en-mark"; m.setAttribute("translate", "no"); m.textContent = mark;
    while (a.firstChild) box.appendChild(a.firstChild);   // one span round the words and the mark: a footer link is a flex box, which would set the two apart
    box.append(" ", m); a.appendChild(box);
  }
  function pageWords() {
    var path = g.location.pathname, m = FOLDER.exec(path); if (!PAGES || !m || m[1].toLowerCase() !== code.toLowerCase()) return;
    var w = PAGES[("/" + path.slice(m[0].length)).replace(/(.)\/+$/, "$1")], h = w && doc.querySelector("#app [data-page-h1]"); if (!h) return;
    if (h.textContent !== w.h1) h.textContent = w.h1;
    if (doc.title !== w.title) doc.title = w.title;
    [['name="description"', w.desc], ['property="og:description"', w.desc], ['name="twitter:description"', w.desc], ['property="og:title"', w.title], ['name="twitter:title"', w.title]].forEach(function (x) {
      var el = doc.querySelector("meta[" + x[0] + "]"); if (el && el.getAttribute("content") !== x[1]) el.setAttribute("content", x[1]);
    });
  }
  var blocked = function (el) { return !!(el.closest && el.closest('[translate="no"], [data-own-words], [contenteditable="true"]')); };
  var plain = function (n) { return n.nodeType === 3 || (n.nodeType === 1 && n.tagName === "SPAN" && (!n.attributes.length || n.className === "nb") && Array.prototype.every.call(n.children, plain)); };
  function attrs(el) {
    ATTRS.forEach(function (a) { var v = el.getAttribute(a); if (v) { var r = T.tr(v); if (r !== null) el.setAttribute(a, r); } });
  }
  function words(el) {
    var kids = Array.prototype.slice.call(el.childNodes), tpl = "", els = [], text = "";
    kids.forEach(function (n) {
      if (plain(n)) { tpl += n.textContent; text += n.textContent; }
      else if (n.nodeType === 1) { tpl += String.fromCharCode(0xE000 + els.length); els.push(n); }
    });
    if (!/[A-Za-z]/.test(text)) return;
    if (els.some(function (e) { return !INLINE.test(e.tagName); })) {
      kids.forEach(function (n) { if (n.nodeType === 3) { var r = T.tr(n.nodeValue); if (r !== null) n.nodeValue = r; } });
      return;
    }
    var r = T.tr(tpl); if (r === null) return;
    var en = norm(el.textContent);
    if (!els.length && kids.length === 1) kids[0].nodeValue = r;
    else {
      var frag = doc.createDocumentFragment(), at = 0;
      r.replace(MARK, function (m, i) { if (i > at) frag.append(r.slice(at, i)); var e = els[m.charCodeAt(0) - 0xE000]; if (e) frag.append(e); at = i + 1; return m; });
      if (at < r.length) frag.append(r.slice(at));
      el.textContent = ""; el.append(frag);
    }
    el.__en = en;   // for code in app.js that reads a button's words
  }
  function walk(el) {
    if (el.nodeType !== 1 || SKIP.test(el.tagName) && el.tagName !== "TEXTAREA" || blocked(el)) return;
    if (ENGLISH_ONLY.test(g.location.pathname) && el.id === "app") return;
    attrs(el);
    if (el.tagName === "TEXTAREA") return;
    if (el.tagName === "OPTION" && !el.hasAttribute("value")) el.setAttribute("value", el.text);
    if (el.tagName === "OPTION" && el.value && el.parentElement && el.parentElement.name === "timezone") { var named = T.zone(el.value); if (el.textContent !== named) el.textContent = named; return; }
    words(el);
    if (el.tagName === "A") linked(el);
    var sentence = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && /\S/.test(n.nodeValue); });
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) if (!(sentence && plain(c))) walk(c);
    if (el.tagName === "SELECT" && /^(country|phone_cc|contact_cc|timezone)$/.test(el.name)) sortOptions(el);
  }
  function sortOptions(sel) {
    var list = Array.prototype.filter.call(sel.children, function (o) { return o.tagName === "OPTION" && o.value; });
    if (list.length < 100) return;
    var chosen = sel.value, sorted = list.slice().sort(function (a, b) { return a.text.localeCompare(b.text, code); });
    if (sorted.every(function (o, i) { return o === list[i]; })) return;
    sorted.forEach(function (o) { sel.appendChild(o); }); sel.value = chosen;
  }
  function note() {
    var main = doc.getElementById("app") || doc.querySelector("main"); if (!main) return;
    var has = main.querySelector(":scope > .lang-note"), want = ENGLISH_ONLY.test(g.location.pathname) && !/^\/admin/.test(g.location.pathname);
    if (!want) { if (main.lang) main.removeAttribute("lang"); if (has) has.remove(); return; }
    if (has || !main.firstElementChild) return;
    var p = doc.createElement("p"); p.className = "lang-note"; p.setAttribute("translate", "no"); p.lang = code; p.textContent = T.note;
    main.lang = "en"; main.prepend(p);
  }
  function scope(node) {
    var el = node.nodeType === 1 ? node : node.parentElement; if (!el || !el.isConnected) return;
    var app = doc.getElementById("app"); if (app && ENGLISH_ONLY.test(g.location.pathname) && app.contains(el)) return;
    if (el === doc.head || el.tagName === "TITLE") { var t = doc.querySelector("title"), r = t && T.tr(t.textContent); if (r != null) t.textContent = r; return; }
    if (doc.body.contains(el)) walk(el);
  }
  function watch() {
    new MutationObserver(function (list) {
      var todo = new Set();
      list.forEach(function (m) {
        if (m.type === "attributes") { if (!blocked(m.target)) attrs(m.target); return; }
        if (m.type === "characterData") { if (m.target.parentElement) todo.add(m.target.parentElement); return; }
        m.addedNodes.forEach(function (n) { todo.add(n.nodeType === 1 && n.tagName !== "SPAN" ? n : m.target); });
      });
      todo.forEach(scope); note(); pageWords();
    }).observe(doc.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function shown() { doc.documentElement.classList.remove("lang-wait"); }
  function start(dict) {
    T = make(dict, code); T.note = dict.note; PAGES = dict.pages;
    ["confirm", "alert"].forEach(function (f) { var was = g[f]; if (was) g[f] = function (m) { return was.call(g, T.tr(m) || m); }; });
    g.PHI18N.apply = function (node) { if (node && node.nodeType === 1) walk(node); };
    g.PH_SAID = function (en) { return (T.tr(en) || en).replace(/\u2060/g, ""); };
    var go = function () {
      try { walk(doc.body); scope(doc.head); watch(); note(); pageWords(); } catch (e) { if (g.PH_READY_NO) g.PH_READY_NO(e); shown(); return; }
      shown(); if (g.PH_READY_OK) g.PH_READY_OK();
    };
    if (doc.body && doc.readyState !== "loading") go(); else doc.addEventListener("DOMContentLoaded", go);
  }
  g.fetch("/i18n/" + code + ".json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(start)
    .catch(function (e) { if (g.PH_READY_NO) g.PH_READY_NO(e); else doc.documentElement.lang = "en"; shown(); });
})(typeof window !== "undefined" ? window : globalThis);
