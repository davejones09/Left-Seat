/* Left Seat – Service Worker: Offline-Start und schnelle Updates.
   Bei jedem Update VERSION erhöhen (gleiche Nummer wie ?v= in index.html), dann sehen alle Spieler „Neue Version verfügbar“. */
const VERSION='20261226-3';
const CACHE='leftseat-'+VERSION;
const BASE=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-192.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/favicon-32.png','icons/favicon-64.png','js/vendor/supabase-2.120.0.js','icons/intro/sky.webp?v='+VERSION,'icons/intro/clouds.webp?v='+VERSION,'icons/intro/nacht.webp?v='+VERSION,'icons/intro/cockpit.webp?v='+VERSION];

self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);
 await c.addAll(BASE.map(u=>new Request(u,{cache:'reload'})));
 /* alle Skripte und Styles aus index.html mitnehmen, damit die App auch offline startet */
 try{const html=await (await fetch('index.html',{cache:'reload'})).text();
  const urls=[...html.matchAll(/(?:src|href)="([^"]+\?v=[^"]+)"/g)].map(m=>m[1]).filter(u=>!/^https?:/.test(u));
  await c.addAll(urls)}catch(err){}})())});

self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('leftseat-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});

self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 const fonts=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
 if(u.origin!==location.origin&&!fonts)return; /* Supabase & Co. nie zwischenspeichern */
 if(r.mode==='navigate'){ /* Seite: immer erst online versuchen, offline die gespeicherte nehmen */
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put('index.html',cp));return res}).catch(async()=>(await caches.match('index.html'))||(await caches.match('./'))));return}
 if(u.pathname.endsWith('/sw.js'))return;
 e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res});
  if(hit){if(fonts)net.catch(()=>{});return hit}return net}))});
