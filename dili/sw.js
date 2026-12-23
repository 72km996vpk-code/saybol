const root=self.registration.scope;
const key='geo-mobile-01-'+root;
const targets=['./','./manifest.webmanifest','./compass.png'].map(x=>new URL(x,root).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key);
 for(const target of targets){
   const response=await fetch(target,{cache:'no-store',credentials:'same-origin'});
   if(!response.ok||response.redirected){if(target===root)throw Error('not available');continue}
   if(target===root&&!(await response.clone().text()).includes('geo-mobile-01-gh'))throw Error('not the game');
   await cache.put(target,response);
 }
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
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
