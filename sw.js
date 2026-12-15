const PRE='liniya-zayavki-',C=PRE+'v1',FILES=['./','manifest.webmanifest','icon.svg','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PRE)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),hit=await c.match(r,{ignoreSearch:!font});
    const net=fetch(r).then(async x=>{if(x.ok||x.type==='opaque')await c.put(r,x.clone());return x});
    e.waitUntil(net.catch(()=>{}));
    if(!hit)return net;
    if(font)return hit;
    return Promise.race([net.catch(()=>hit),new Promise(s=>setTimeout(()=>s(hit),2500))]);
  })());
});
