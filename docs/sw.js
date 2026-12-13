const root=self.registration.scope, prefix='moonlit:'+root+':', key=prefix+'450ec893314773fe';
const files=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(path=>new URL(path,root).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key);await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const old of await caches.keys())if(old.startsWith(prefix)&&old!==key)await caches.delete(old);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);url.search='';url.hash='';
 const target=url.href===root?files[0]:url.href;
 if(!files.includes(target))return;
 event.respondWith((async()=>{const cache=await caches.open(key);return await cache.match(target)||fetch(event.request)})());
});
