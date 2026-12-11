const CACHE='uce-incidencias-piloto-v2.6.0';
const ASSETS=['./','./index.html','./style.css','./style.css?v=2.6.0','./rce-icon.svg','./xlsx-local.js?v=2.6.0','./pdf-local.js?v=2.6.0','./app.js','./app.js?v=2.6.0','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data?.type==='ACTIVATE_UPDATE')e.waitUntil(self.skipWaiting())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith('uce-incidencias-piloto-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(req.mode==='navigate'){
   try{const response=await fetch(req,{cache:'no-store'});if(response.ok)return response;throw Error('HTTP '+response.status)}
   catch{return await cache.match('./index.html')||Response.error()}
  }
  const hit=await cache.match(req);if(hit)return hit;
  return fetch(req,{cache:'no-cache'});
 })());
});
