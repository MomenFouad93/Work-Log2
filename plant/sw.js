/* Cairo Digital Plant service worker. Scope: this folder only. Caches are named plant-* and only those are ever deleted
   (other apps share the origin). Pages, code and JSON: network-first (no-store), cache only when offline. Images: cache-first. */
const V = "plant-v3";
const CORE = ["./", "index.html", "app.css", "app.js", "i18n.js", "suite-bar.js", "manifest.webmanifest", "version.json",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-64.png",
  "../logo.png", "../logo-white.png"];
const BASE = new URL("./", self.registration.scope).pathname;            /* e.g. /Work-Log2/plant/ */
const LOGOS = [new URL("../logo.png", self.registration.scope).pathname, new URL("../logo-white.png", self.registration.scope).pathname];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => Promise.allSettled(CORE.map(f => fetch(f, { cache: "no-store" }).then(r => r.ok && c.put(f, r))))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^plant-/.test(x) && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("message", e => { if (e.data === "skip" || (e.data && e.data.type === "skip")) self.skipWaiting(); });
const IMG = /\.(png|jpe?g|svg|webp|ico|gif)$/i;
function timeout(p, ms) { return new Promise((ok, no) => { const t = setTimeout(() => no(new Error("timeout")), ms); p.then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); no(e); }); }); }
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const u = new URL(req.url); if (u.origin !== location.origin) return;
  const mine = u.pathname.startsWith(BASE) || LOGOS.includes(u.pathname);
  if (!mine) return;                                   /* other apps' files and version.json: straight to the network */
  if (u.pathname === BASE + "version.json") return;    /* own version check: always the network */
  e.respondWith(caches.open(V).then(async c => {
    if (IMG.test(u.pathname)) {
      const hit = await c.match(req, { ignoreSearch: true });
      const net = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }
    try { const r = await timeout(fetch(req, { cache: "no-store" }), 6000); if (r && r.ok) { c.put(req, r.clone()); return r; } throw new Error("bad"); }
    catch (err) {
      const hit = await c.match(req, { ignoreSearch: true }) || (req.mode === "navigate" ? await c.match("index.html") : null);
      if (hit) return hit; return fetch(req);
    }
  }));
});
