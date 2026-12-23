const root=self.registration.scope;
const key='geo-mobile-03-'+root;
const targets=['./','./manifest.webmanifest','./compass.png'].map(x=>new URL(x,root).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key);
 for(const target of targets){
   const response=await fetch(target===root?root+'?bank=350':target,{cache:'no-store',credentials:'same-origin'});
   if(!response.ok||response.redirected){if(target===root)throw Error('not available');continue}
   if(target===root&&!(await response.clone().text()).includes("const cacheName='geo-mobile-03-'"))throw Error('wrong game version');
   await cache.put(target,response);
 }
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 await Promise.all(['geo-mobile-01-','geo-mobile-02-'].map(prefix=>caches.delete(prefix+root)));
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin)return;
 let target=u.origin+u.pathname;
 if(target===root+'index.html')target=root;
 if(!targets.includes(target))return;
 event.respondWith((async()=>{
  const cache=await caches.open(key);
  const local=await cache.match(target);
  if(local)return local;
  return fetch(req)
 })());
});
