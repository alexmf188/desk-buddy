// Bump on every release. Install the entire shell atomically before switching versions.
const cacheName = 'desk-buddy-shell-v2.0.0';
const files = ['./','index.html','style.css','buddy.js','growth.js','productivity.js',
  'install.js','nunito.woff2','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
const localFiles = new Set(files.map(path=>new URL(path,self.registration.scope).href));

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>
    cache.addAll([...localFiles].map(url=>new Request(url,{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for (const key of await caches.keys()) {
      if (key.startsWith('desk-buddy-shell-') && key!==cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if (event.request.method!=='GET') return;
  const url = new URL(event.request.url);
  url.search='';
  url.hash='';
  if (!localFiles.has(url.href)) return;
  event.respondWith((async()=>{
    const cache = await caches.open(cacheName);
    return await cache.match(url.href) || fetch(event.request);
  })());
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const windows = await self.clients.matchAll({type:'window'});
    return windows.length ? windows[0].focus() : self.clients.openWindow('./');
  })());
});
