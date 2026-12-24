'use strict';
// The build provides a fresh cache name whenever any game resource changes.
const prefix='bobo-world:'+self.registration.scope+':';
const cacheName=prefix+'a64e5921ecfb804ecfe34edb813a2283633547cbdef9ca07ee32b2a500f1e63d';
const files=['index.html','mom.js','toon.js','manifest.webmanifest','bobo-192.png','bobo-512.png']
  .map(file=>new URL(file,self.registration.scope).href);

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    await cache.addAll(files.map(url=>new Request(url,{cache:'reload',redirect:'error'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const stale=(await caches.keys()).filter(key=>key.startsWith(prefix)&&key!==cacheName);
    await Promise.all(stale.map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  url.search='';
  if(url.href===self.registration.scope)url.pathname+='index.html';
  if(event.request.method!=='GET'||!files.includes(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    return await cache.match(url.href)||fetch(event.request);
  })());
});
