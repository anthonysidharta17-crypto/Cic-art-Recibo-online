self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// aviso do servidor: com o app aberto toca o "pop" dentro do app; com o app fechado mostra a notificação do aparelho
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){}
 e.waitUntil((async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  cs.forEach(c=>c.postMessage({type:'push',title:d.title,body:d.body}));
  if(cs.some(c=>c.visibilityState==='visible'))return;
  await self.registration.showNotification(d.title||'CIC Art',{body:d.body||'',icon:'/assets/logo-cic-art.jpg',vibrate:[200,100,200,100,300],data:{url:'/'}})})())});
self.addEventListener('notificationclick',e=>{e.notification.close();
 e.waitUntil((async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});if(cs.length){await cs[0].focus();return}await self.clients.openWindow('/')})())});
