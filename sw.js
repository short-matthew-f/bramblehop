// The Pages build supplies RELEASE and FILES. Never touch another game's caches.
const prefix='bramblehop-pages-';
const cacheName=prefix+RELEASE;
const root=self.registration.scope;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await Promise.all(FILES.map(async file=>{
  const url=new URL(file,root);
  const response=await fetch(url.href+'?release='+RELEASE,{cache:'no-store'});
  if(!response.ok)throw new Error('Missing '+file);
  await cache.put(url,response);
  // Reject a stale index if two deployments overlap at the CDN.
  if(file==='index.html'&&!(await (await cache.match(url)).text()).includes('data-release="'+RELEASE+'"')){
   throw new Error('Page and worker versions differ');
  }
 }));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 for(const key of await caches.keys()){
  if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
 }
})()));
self.addEventListener('message',event=>{
 if(event.data==='get-release')event.source?.postMessage({bramblehop:RELEASE});
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||!request.url.startsWith(root))return;
 const path=new URL(request.url).pathname.slice(new URL(root).pathname.length)||'index.html';
 if(!FILES.includes(path))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  return await cache.match(new URL(path,root))||fetch(request);
 })());
});
