/* Siempre pide la versión nueva; usa la guardada solo si el servidor no responde. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET') return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone(); caches.open('quino').then(k=>k.put(e.request,c));} return r;}).catch(()=>caches.match(e.request).then(r=>r||Response.error())));});
