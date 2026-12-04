const OFFLINE_CACHE='cic-art-offline-v1';
self.addEventListener('install',e=>e.waitUntil((async()=>{const cache=await caches.open(OFFLINE_CACHE);await cache.add('/offline.html');await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('cic-art-offline-')&&key!==OFFLINE_CACHE)await caches.delete(key);await self.clients.claim()})()));
// Only the public offline message is cached. Never cache API responses, photos or account data.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||u.pathname.startsWith('/api/')||e.request.mode!=='navigate')return;e.respondWith(fetch(e.request).catch(async()=>await caches.match('/offline.html')||Response.error()))});
// aviso do servidor: com o app aberto toca o "pop" dentro do app; com o app fechado mostra a notificação do aparelho
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){}
 e.waitUntil((async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  cs.forEach(c=>c.postMessage({type:'push',title:d.title,body:d.body}));
  if(cs.some(c=>c.visibilityState==='visible'))return;
  await self.registration.showNotification(d.title||'CIC Art',{body:d.body||'',icon:'/assets/logo-cic-art.jpg',vibrate:[200,100,200,100,300],data:{url:'/'}})})())});
self.addEventListener('notificationclick',e=>{e.notification.close();
 e.waitUntil((async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});if(cs.length){await cs[0].focus();return}await self.clients.openWindow('/')})())});
