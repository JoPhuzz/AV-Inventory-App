/* AV Inventory offline cache.
   - The app page: network first, falls back to the saved copy with no signal.
   - Scanner, QR and Excel libraries: saved copy first (versioned URLs never change).
   - Inventory data (data/*.json from GitHub): network first, falls back to the last copy this phone downloaded.
   Saves never go through the cache: they need signal, and the app queues them when there is none. */
const APP='avinv-app-v1',LIB='avinv-lib-v2',DATA='avinv-data-v1';
const LIBS=['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js','https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js','https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'];
const SHELL=['./','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];

self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(Promise.allSettled([
 caches.open(APP).then(c=>c.addAll(SHELL)),
 caches.open(LIB).then(c=>Promise.allSettled(LIBS.map(u=>c.add(new Request(u,{mode:'cors'})))))]))});

self.addEventListener('activate',e=>{e.waitUntil((async()=>{const keep=[APP,LIB,DATA];for(const k of await caches.keys())if(!keep.includes(k))await caches.delete(k);await self.clients.claim()})())});

self.addEventListener('message',e=>{if(e.data==='forget-data')e.waitUntil(caches.delete(DATA))});

const timeout=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('timeout')),ms);p.then(r=>{clearTimeout(t);ok(r)},x=>{clearTimeout(t);no(x)})});

async function netFirst(req,cacheName,key,ms){const c=await caches.open(cacheName);
 try{const r=await timeout(fetch(req),ms);if(r&&r.ok)c.put(key,r.clone()).catch(()=>{});return r}
 catch(err){const hit=await c.match(key,{ignoreVary:true});if(hit)return hit;throw err}}

self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
 // The app page (any ?query, e.g. update links): network first, saved copy offline.
 if(req.mode==='navigate'&&u.origin===location.origin){e.respondWith(netFirst(req,APP,new URL('./',self.registration.scope).href,6000).catch(()=>caches.match('./')));return}
 if(u.origin===location.origin&&/\.(png|webmanifest)$/.test(u.pathname)){e.respondWith(caches.match(req).then(h=>h||fetch(req)));return}
 if(LIBS.includes(req.url)){e.respondWith(caches.open(LIB).then(async c=>{const h=await c.match(req.url);if(h)return h;const r=await fetch(req);if(r.ok)c.put(req.url,r.clone());return r}));return}
 // Inventory data from GitHub (not photos): last copy when there's no signal.
 if(u.hostname==='api.github.com'&&(/\/contents\/data\//.test(u.pathname)||/\/git\/blobs\//.test(u.pathname))){e.respondWith(netFirst(req,DATA,u.origin+u.pathname,8000));return}
});
