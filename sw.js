const V="wl-v24",CORE=["./","index.html","voice.js","kb.js","coach.js","methods.js","smed.js","home.js","analysis.js","examples.js","templates.js","i18n.js","i18n_fr.js","i18n_es.js","i18n_ru.js","i18n_pt.js","i18n_zh.js","sugg_kb.js","suggest.js","photos.js","plus.js","manifest.webmanifest","suite-bar.js","logo.png","logo-white.png"],EXTRA=["viewer.html","icon-192.png","icon-512.png","icon-180.png"];
/* Updates: pages and code are network-first (always the newest when online, cache when offline);
   images are cache-first. A new worker takes over at once and the page reloads itself when it is safe. */
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.allSettled(CORE.concat(EXTRA).map(f=>fetch(f,{cache:"no-store"}).then(r=>r.ok&&c.put(f,r))))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^wl-/.test(x)&&x!==V).map(x=>caches.delete(x)))) /* only this app's old caches: other apps share the origin */.then(()=>self.clients.claim()))});
self.addEventListener("message",e=>{if(e.data==="skip"||(e.data&&e.data.type==="skip"))self.skipWaiting()});
const IMG=/\.(png|jpe?g|svg|webp|ico|gif)$/i;
function timeout(p,ms){return new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error("timeout")),ms);p.then(r=>{clearTimeout(t);ok(r)},e=>{clearTimeout(t);no(e)})})}
self.addEventListener("fetch",e=>{
  const req=e.request;if(req.method!=="GET")return;const u=new URL(req.url);if(u.origin!==location.origin)return;
  if(u.pathname.endsWith("/version.json"))return; /* always straight from the network */
  if(/\/(cilt|dhikr|dhikr-plus|plant|plus)\//.test(u.pathname))return; /* separate apps in sub-folders have their own workers */
  e.respondWith(caches.open(V).then(async c=>{
    if(IMG.test(u.pathname)){const hit=await c.match(req,{ignoreSearch:true});const net=fetch(req).then(r=>{if(r&&r.ok)c.put(req,r.clone());return r}).catch(()=>hit);return hit||net}
    try{const r=await timeout(fetch(req,{cache:"no-store"}),6000);if(r&&r.ok){c.put(req,r.clone());return r}throw new Error("bad")}
    catch(err){const hit=await c.match(req,{ignoreSearch:true})||(req.mode==="navigate"?await c.match("index.html"):null);if(hit)return hit;return fetch(req)}
  }));
});
