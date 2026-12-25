/* Cairo Digital Plant: portal for the Cairo site apps.
   Reads other apps' data on this device READ-ONLY (never writes to their storage).
   Own storage: localStorage plant.lang, plant.seen; sessionStorage plant.base, plant.updTo. */
"use strict";
(function () {
  const APP_V = "plant-v3";
  const I18N = window.PLANT_I18N;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } } };

  /* ---------- language ---------- */
  const CODES = I18N.langs.map(l => l[0]);
  function pickLang() {
    const s = ls.get("plant.lang"); if (CODES.includes(s)) return s;
    const n = (navigator.languages || [navigator.language || "en"]).map(x => String(x).toLowerCase());
    for (const x of n) { const c = x.slice(0, 2); if (CODES.includes(c)) return c; }
    return "en";
  }
  let LANG = pickLang();
  const T = (k, p) => { let s = (I18N.s[LANG] && I18N.s[LANG][k]) || I18N.s.en[k] || k; if (p) for (const n in p) s = s.split("{" + n + "}").join(p[n]); return s; };

  /* ---------- icons (inline SVG, 24 grid) ---------- */
  const IC = {
    detect: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v3.5M10.5 13.6v.2"/></svg>',
    solve: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>',
    plan: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2.5v3M16 2.5v3M7 13h5M10 17h7"/></svg>',
    learn: '<svg viewBox="0 0 24 24"><path d="M2.5 9L12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c1.6 1.6 3.4 2.3 5.5 2.3s3.9-.7 5.5-2.3V11M21.5 9v5"/></svg>',
    cilt: '<svg viewBox="0 0 24 24"><rect x="5" y="3.5" width="14" height="18" rx="2"/><path d="M9 3.5V2.5h6v1M8.5 9l1.5 1.5 3-3M8.5 15l1.5 1.5 3-3M15 9.5h1M15 15.5h1"/></svg>',
    ergo: '<svg viewBox="0 0 24 24"><circle cx="9" cy="4.3" r="2"/><path d="M9 7l-1.2 6 3.4 3.2V21M7.8 13L5.5 21M8.6 9.2l3.6 2.3"/><rect x="12.5" y="10.5" width="6.5" height="5" rx=".6"/><path d="M2.5 21h19"/></svg>',
    wl: '<svg viewBox="0 0 24 24"><path d="M5 3.5h10l4 4V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z"/><path d="M15 3.5V8h4M7.5 12h6M7.5 15.5h4"/><rect x="15" y="12" width="3" height="5" rx="1.5"/><path d="M14 16.5a2.5 2.5 0 0 0 5 0M16.5 19v1.2"/></svg>',
    road: '<svg viewBox="0 0 24 24"><path d="M3.5 3.5v17h17"/><rect x="6.5" y="6" width="7" height="2.6" rx="1.3"/><rect x="10" y="10.5" width="7.5" height="2.6" rx="1.3"/><rect x="14" y="15" width="5.5" height="2.6" rx="1.3"/><path d="M21 4.5l-2 2"/></svg>',
    lab: '<svg viewBox="0 0 24 24"><path d="M13 2.5L5.5 13h5l-1 8.5L17 11h-5z"/><circle cx="18.5" cy="18.5" r="2.4"/><path d="M18.5 14.8v1.3M18.5 20.9v1.3M22.2 18.5h-1.3M16.1 18.5h-1.3"/></svg>',
    twin: '<svg viewBox="0 0 24 24"><path d="M12 2.8l8.5 4.6v9.2L12 21.2l-8.5-4.6V7.4z"/><path d="M3.5 7.4L12 12l8.5-4.6M12 12v9.2"/><path d="M7.7 9.7v4.6M16.3 9.7v4.6" opacity=".7"/></svg>',
    who: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4M16 4.9a3.2 3.2 0 0 1 0 6.2M18.2 14.8c1.6.7 2.6 2.4 2.8 5.2"/></svg>',
    arr: '<svg class="arr" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg>'
  };

  /* ---------- the six apps, grouped by flow ---------- */
  const GROUPS = [
    { id: "detect", c: "#F55B41", apps: ["cilt", "ergo"] },
    { id: "solve", c: "#323C8E", apps: ["wl"] },
    { id: "plan", c: "#FDC300", gold: true, apps: ["road"] },
    { id: "learn", c: "#9B7DCD", apps: ["lab", "twin"] }
  ];
  const APPS = {
    cilt: { k: "cilt", href: "../cilt/", ver: "../cilt/version.json" },
    ergo: { k: "ergo", href: "../../ergovision/", ver: "../../ergovision/version.json" },
    wl: { k: "wl", href: "../", ver: "../version.json" },
    road: { k: "road", href: "../../Projects-Roadmap/", team: "../../Projects-Roadmap/team/", ver: "../../Projects-Roadmap/version.json" },
    lab: { k: "lab", href: "../../electrical-lab/", ver: "../../electrical-lab/version.json" },
    twin: { k: "twin", href: "../../servier-twins/", ver: "../../servier-twins/version.json" }
  };
  /* each app writes its version differently: Work Log / CILT {v}, Twins / ErgoVision / Roadmap {version}, Lab {build} */
  const readVer = j => { if (!j || typeof j !== "object") return ""; const v = j.v || j.version || j.build; return typeof v === "string" || typeof v === "number" ? String(v).slice(0, 40) : ""; };
  const showVer = v => (/^\d/.test(v) ? "v" + v : v);

  /* versions: baseline = what was seen on the previous visit (kept for this session so a reload keeps the badges) */
  let BASE = null;
  try { BASE = JSON.parse(ss.get("plant.base") || "null"); } catch (e) { BASE = null; }
  if (!BASE || typeof BASE !== "object") { try { BASE = JSON.parse(ls.get("plant.seen") || "{}") || {}; } catch (e) { BASE = {}; } if (typeof BASE !== "object" || Array.isArray(BASE)) BASE = {}; ss.set("plant.base", JSON.stringify(BASE)); }
  const VERS = {}; /* id -> string | "" (unreachable) | undefined (checking) */

  /* ---------- render ---------- */
  function renderFlow() {
    $("#flow").innerHTML = GROUPS.map((g, i) => `<li class="${g.gold ? "gold" : ""}"><a href="#g-${g.id}" data-go="${g.id}" aria-label="${esc(T("goTo", { t: T(g.id) }))}"><span class="dot" style="background:${g.c}">${IC[g.id]}</span><span><b><i>${i + 1}</i>${esc(T(g.id))}</b><small>${esc(T(g.id + "Sub"))}</small></span></a></li>`).join("");
  }
  function verHtml(id) {
    const v = VERS[id];
    if (v === undefined) return `<span class="vchip off">${esc(T("verLoad"))}</span>`;
    if (!v) return `<span class="vchip off">${esc(T("verOff"))}</span>`;
    const up = BASE[id] && BASE[id] !== v;
    return `<span class="vchip" title="${esc(T("verTip"))}">${esc(showVer(v))}</span>${up ? `<span class="badge">${esc(T("updated"))}</span>` : ""}`;
  }
  function cardHtml(id) {
    const a = APPS[id], k = a.k;
    return `<article class="card" id="app-${id}">
      <div class="card-h"><span class="ico">${IC[id]}</span><div><h3>${esc(T(k + "Name"))}</h3><div class="meta" data-ver="${id}">${verHtml(id)}</div></div></div>
      <p class="desc">${esc(T(k + "Desc"))}</p>
      <p class="who">${IC.who}<span><b>${esc(T("forWho"))}:</b>${esc(T(k + "Who"))}</span></p>
      <div class="acts"><a class="btn pri" href="${a.href}">${esc(T("open"))}${IC.arr}</a>${a.team ? `<a class="btn sec" href="${a.team}">${esc(T("team"))}</a>` : ""}</div>
    </article>`;
  }
  function renderGroups() {
    $("#groups").innerHTML = GROUPS.map((g, i) => `<section class="grp ${g.apps.length > 1 ? "w2" : ""} ${g.gold ? "gold" : ""}" id="g-${g.id}" style="--c:${g.c}">
      <div class="grp-h"><span class="num">${i + 1}</span><div><h2>${esc(T(g.id))}</h2><p>${esc(T(g.id + "Sub"))}</p></div></div>
      <div class="cards" style="--n:${g.apps.length}">${g.apps.map(cardHtml).join("")}</div></section>`).join("");
  }
  function renderVers() { document.querySelectorAll("[data-ver]").forEach(el => { el.innerHTML = verHtml(el.getAttribute("data-ver")); }); }
  function renderStatic() {
    const h = document.documentElement;
    h.lang = I18N.tag[LANG]; h.dir = LANG === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i]").forEach(el => { el.textContent = T(el.getAttribute("data-i")); });
    $("#appVer").textContent = APP_V; document.title = "Cairo Digital Plant · " + T("org");
    const sel = $("#langSel");
    if (!sel.options.length) sel.innerHTML = I18N.langs.map(l => `<option value="${l[0]}">${esc(l[1])}</option>`).join("");
    sel.value = LANG; sel.setAttribute("aria-label", T("lang"));
    $("#langCode").textContent = { pt: "PT-BR", zh: "中文", ar: "ع" }[LANG] || LANG.toUpperCase();
  }
  function renderAll() { renderStatic(); renderFlow(); renderGroups(); renderSnap(); }

  /* ---------- versions of the six apps ---------- */
  let verBusy = false;
  function fetchVersions() {
    if (verBusy) return; verBusy = true;
    const ids = Object.keys(APPS);
    Promise.all(ids.map(id => fetch(APPS[id].ver + "?t=" + Date.now(), { cache: "no-store" })
      .then(r => (r.ok ? r.json() : null)).then(j => { VERS[id] = readVer(j); }).catch(() => { VERS[id] = ""; })))
      .then(() => {
        verBusy = false; renderVers();
        let seen = {}; try { seen = JSON.parse(ls.get("plant.seen") || "{}") || {}; } catch (e) { seen = {}; }
        if (typeof seen !== "object" || Array.isArray(seen)) seen = {};
        ids.forEach(id => { if (VERS[id]) seen[id] = VERS[id]; });
        ls.set("plant.seen", JSON.stringify(seen));
      });
  }

  /* ---------- live snapshot (read-only) ---------- */
  let SNAP = { cilt: null, wl: null };
  function readWorkLog() {
    let r = null; try { r = JSON.parse(ls.get("wl.v1") || "null"); } catch (e) { r = null; }
    if (!r || !Array.isArray(r.analyses)) return null;
    const list = r.analyses.filter(a => a && typeof a === "object" && /^AN-/.test(String(a.id || "")));
    if (!list.length) return null;
    const open = list.filter(a => !a.closedOn);
    open.sort((a, b) => String(b.updated || b.opened || b.date || "").localeCompare(String(a.updated || a.opened || a.date || "")));
    const top = open[0];
    return { open: open.length, latest: top ? (String(top.type || "") + (top.title ? " · " + String(top.title) : "")).slice(0, 90) : "" };
  }
  function readCilt() {
    if (!window.indexedDB || typeof indexedDB.databases !== "function") return Promise.resolve(null); /* cannot check without creating it: skip */
    return indexedDB.databases().then(list => {
      if (!Array.isArray(list) || !list.some(d => d && d.name === "cilt-db")) return null;
      return new Promise(res => {
        let done = false; const fin = v => { if (!done) { done = true; res(v); } };
        let rq; try { rq = indexedDB.open("cilt-db"); } catch (e) { return fin(null); } /* no version: never upgrades an existing DB */
        rq.onupgradeneeded = () => { try { rq.transaction.abort(); } catch (e) { } fin(null); }; /* it vanished: do not create it */
        rq.onerror = () => fin(null); rq.onblocked = () => fin(null);
        rq.onsuccess = () => {
          const db = rq.result;
          try {
            if (!db.objectStoreNames.contains("abn") || !db.objectStoreNames.contains("exec")) { db.close(); return fin(null); }
            const t = db.transaction(["abn", "exec"], "readonly"); let abn = [], exec = [];
            t.objectStore("abn").getAll().onsuccess = e => { abn = e.target.result || []; };
            t.objectStore("exec").getAll().onsuccess = e => { exec = e.target.result || []; };
            t.oncomplete = () => { db.close(); fin(summCilt(abn, exec)); };
            t.onerror = t.onabort = () => { db.close(); fin(null); };
          } catch (e) { try { db.close(); } catch (x) { } fin(null); }
        };
        setTimeout(() => fin(null), 4000);
      });
    }).catch(() => null);
  }
  function summCilt(abn, exec) {
    abn = (abn || []).filter(a => a && typeof a === "object" && typeof a.status === "string");
    exec = (exec || []).filter(e => e && typeof e === "object" && (e.status === "open" || e.status === "submitted"));
    if (!abn.length && !exec.length) return null;
    const open = abn.filter(a => !/^(Resolved|Closed)$/.test(a.status));
    const high = open.filter(a => a.severity === "High" || a.severity === "Critical").length;
    const key = e => String(e.end || e.saved || e.start || e.date || "");
    const last = exec.slice().sort((a, b) => key(b).localeCompare(key(a)))[0] || null;
    return { abn: abn.length ? { open: open.length, high } : null,
      run: last ? { m: String((last.machine && last.machine.name) || last.machineId || "").slice(0, 60), when: key(last), st: last.status === "open" ? "runOpen" : last.success ? "runDone" : "runItems" } : null };
  }
  function fmtDate(s) {
    const d = new Date(s); if (!s || isNaN(d)) return String(s || "").slice(0, 16);
    try { return new Intl.DateTimeFormat(I18N.tag[LANG] + (LANG === "ar" ? "-EG-u-nu-latn" : ""), { day: "numeric", month: "short", year: "numeric" }).format(d); } catch (e) { return d.toISOString().slice(0, 10); }
  }
  function renderSnap() {
    const t = [], c = SNAP.cilt, w = SNAP.wl;
    if (c && c.abn) t.push(`<a class="tile" style="--c:#F55B41" href="../cilt/"><span class="n">${c.abn.open}</span><div><b>${esc(T("abnOpen"))}</b><span class="${c.abn.high ? "warn" : ""}">${esc(c.abn.high ? T("abnHigh", { n: c.abn.high }) : T("abnNone"))}</span></div></a>`);
    if (c && c.run) t.push(`<a class="tile" style="--c:#F55B41" href="../cilt/"><div><b>${esc(T("lastRun"))}</b><span>${esc(c.run.m)}</span><span>${esc(fmtDate(c.run.when))} · ${esc(T(c.run.st))}</span></div></a>`);
    if (w) t.push(`<a class="tile" style="--c:#323C8E" href="../"><span class="n">${w.open}</span><div><b>${esc(T("anOpen"))}</b>${w.latest ? `<span>${esc(T("anLatest", { t: w.latest }))}</span>` : ""}</div></a>`);
    $("#tiles").innerHTML = t.join("");
    $("#snap").hidden = !t.length;
  }
  function refreshSnap() {
    try { SNAP.wl = readWorkLog(); } catch (e) { SNAP.wl = null; }
    renderSnap();
    readCilt().then(v => { SNAP.cilt = v; renderSnap(); }).catch(() => { });
  }

  /* ---------- events ---------- */
  $("#langSel").addEventListener("change", e => { const v = e.target.value; if (!CODES.includes(v)) return; LANG = v; ls.set("plant.lang", v); renderAll(); });
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("[data-go]"); if (!a) return;
    const g = document.getElementById("g-" + a.getAttribute("data-go")); if (!g) return;
    e.preventDefault(); g.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  /* install button where the browser offers it (Chrome / Edge / Android) */
  let deferred = null;
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; $("#btnInstall").hidden = false; });
  window.addEventListener("appinstalled", () => { deferred = null; $("#btnInstall").hidden = true; });
  $("#btnInstall").addEventListener("click", () => {
    if (!deferred) { document.getElementById("install").scrollIntoView({ behavior: "smooth" }); return; }
    deferred.prompt(); deferred.userChoice.finally(() => { deferred = null; $("#btnInstall").hidden = true; });
  });

  renderAll(); fetchVersions(); refreshSnap();

  /* ---------- suite bar (suite-bar.js, loaded before this file): the one place for language and version ---------- */
  if (window.SuiteBar) SuiteBar.init({
    app: { en: "All apps", fr: "Toutes les applis", ar: "كل التطبيقات", es: "Todas las apps", pt: "Todos os apps", ru: "Все приложения", zh: "全部应用" },
    version: APP_V, langs: CODES, getLang: () => LANG,
    setLang: l => { if (!CODES.includes(l) || l === LANG) return; LANG = l; ls.set("plant.lang", l); renderAll(); }
  });

  /* ---------- updates: every installed copy picks up a new version by itself ---------- */
  (function () {
    if (!location.protocol.startsWith("http")) return;
    const idle = () => !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
    const UKEY = "plant.updTo";
    function bar(onGo) { $("#updBar").hidden = false; $("#updBtn").onclick = () => { $("#updBtn").disabled = true; onGo(); }; }
    /* Robust update: one check at a time; a newer worker of THIS app is told to skip waiting and the page reloads
       when it has taken control (fallback 8 s). A controllerchange only triggers a version check, so another app's
       worker handing over to this app's own worker (first visit) never reloads the page or shows the bar. */
    const SS = { get: k => { try { return sessionStorage.getItem(k) || ""; } catch (e) { return ""; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };
    const NAV = navigator.serviceWorker;
    let reg = null, inflight = null, swapping = null, going = false;
    const late = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
  const skipW = w => { try { w.postMessage({ type: "skip" }); } catch (e) {} }; /* a new worker never stays "waiting" */
    function swap(done) {
      if (swapping) return; let fin = false; const end = () => { if (fin) return; fin = true; swapping = null; done(); }; swapping = end; setTimeout(end, 8000);
      if (!reg || !NAV) { end(); return; }
      const skip = w => { try { w.postMessage({ type: "skip" }); } catch (e) {} };
      late(reg.update().catch(() => {}), 5000).then(() => {
        if (fin) return;
        if (reg.waiting) { skip(reg.waiting); return; }
        const w = reg.installing;
        if (w) { w.addEventListener("statechange", () => { if (w.state === "installed") skip(w); else if (w.state === "redundant") end(); }); return; }
        end(); /* nothing newer to install: the active worker already serves the new files */
      });
    }
    function go(v) { if (going) return; going = true; SS.set(UKEY, v); swap(() => location.reload()); }
    function apply(v) { if (idle() && SS.get(UKEY) !== v) go(v); else bar(() => { SS.set(UKEY, ""); going = true; swap(() => location.reload()); }); }
    function check() {
      if (inflight) return inflight;
      inflight = (async () => { try {
        if (reg) { await late(reg.update().catch(() => {}), 5000); if (reg.waiting) skipW(reg.waiting); }
        const r = await fetch("version.json?t=" + Date.now(), { cache: "no-store" }), j = r.ok ? await r.json() : null;
        if (j && j.v && j.v !== APP_V) apply(j.v);
      } catch (e) {} finally { inflight = null; } })();
      return inflight;
    }
    if (NAV) {
      NAV.addEventListener("controllerchange", () => { if (swapping) swapping(); else check(); });
      NAV.register("sw.js", { updateViaCache: "none" }).then(r => { reg = r; if (r.waiting) skipW(r.waiting);
      r.addEventListener("updatefound", () => { const w = r.installing; if (w) w.addEventListener("statechange", () => { if (w.state === "installed" && NAV.controller) skipW(w); }); });
      check(); }).catch(() => check());
    } else check();
    window.plantCheckUpdate = check;
    const again = () => { check(); fetchVersions(); refreshSnap(); };
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") again(); });
    window.addEventListener("focus", again);
    window.addEventListener("pageshow", e => { if (e.persisted) again(); });
    setInterval(again, 20 * 60e3);
  })();
})();
