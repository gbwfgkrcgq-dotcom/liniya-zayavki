const PRE='liniya-zayavki-',C=PRE+'v4';
const FILES=['./','index.html','style.css','lighthouse.svg','geo.json','onest-latin.woff2','onest-cyrillic.woff2',
  'manifest.webmanifest','icon.svg','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  // Для новой версии берем и «./», и ресурсы с сервера, минуя прежний HTTP-кеш.
  const cache=await caches.open(C);
  await cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PRE)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const cache=caches.open(C);
  const net=fetch(r);
  e.waitUntil(net.then(async response=>{
    if(response.ok) {
      const copy=response.clone();
      await (await cache).put(r,copy);
    }
  }).catch(()=>{}));
  e.respondWith((async()=>{
    const hit=await (await cache).match(r,{ignoreSearch:true});
    if(!hit)return net;
    return Promise.race([net.catch(()=>hit),new Promise(s=>setTimeout(()=>s(hit),2500))]);
  })());
});
