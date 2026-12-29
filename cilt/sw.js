/* Offline cache for the CILT app (this folder only). Pages, code and data: network first with no-store, cache when offline.
   Pictures: cache first. A new worker takes over at once; old cilt- caches are removed (other apps' caches are left alone). */
const V = "cilt-v10";
importScripts("data/images.js");
const CORE = (self.CILT_IMGS || []).concat(["./", "index.html", "js/lib.js", "js/app.js", "js/i18n_ar.js", "data/machines.js", "data/example.js", "data/images.js", "manifest.webmanifest", "suite-bar.js", "icon-192.png", "icon-512.png"]);
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => Promise.allSettled(CORE.map(f => fetch(f, { cache: "no-store" }).then(r => r.ok && c.put(f, r))))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^cilt-/.test(x) && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("message", e => { if (e.data === "skip" || (e.data && e.data.type === "skip")) self.skipWaiting(); });
const IMG = /\.(png|jpe?g|svg|webp|gif|ico)$/i;
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const u = new URL(req.url); if (u.origin !== location.origin) return;
  if (u.pathname.endsWith("/version.json")) return; /* always from the network */
  e.respondWith(caches.open(V).then(async c => {
    if (IMG.test(u.pathname)) { const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit; const r = await fetch(req); if (r && r.ok) c.put(req, r.clone()); return r; }
    try { const r = await fetch(req, { cache: "no-store" }); if (r && r.ok) { c.put(req, r.clone()); return r; } throw new Error("bad"); }
    catch (err) { const hit = await c.match(req, { ignoreSearch: true }) || (req.mode === "navigate" ? await c.match("index.html") : null); if (hit) return hit; return fetch(req); }
  }));
});
