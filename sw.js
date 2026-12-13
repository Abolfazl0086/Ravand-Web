/* Ravand Service Worker — offline-first shell with network refresh */
'use strict';
const CACHE_NAME = 'ravand-web-shell-v1-82';
const APP_SHELL = ['./','./index.html','./manifest.webmanifest','./version.json','./assets/css/app.css','./assets/css/modern-ui.css','./assets/icons/ravand-192.png','./assets/icons/ravand.svg','./assets/js/core/runtime.js','./assets/js/features/dashboard.js','./assets/js/features/projects.js','./assets/js/features/tasks.js','./assets/js/features/planner.js','./assets/js/features/settings.js','./assets/js/core/compatibility-integration.js','./assets/js/features/pwa-install.js','./assets/js/features/navigation.js','./assets/js/features/search.js','./assets/js/auth/auth-client.js','./assets/js/auth/device-registration.js','./assets/js/sync/client.js','./assets/js/security/e2ee-v1.js','./assets/js/security/account-key-envelopes.js','./assets/js/sync/e2ee-sync.js','./assets/js/sync/cloud-identity-map.js','./assets/js/sync/encrypted-outbox.js','./assets/js/sync/rv1-codec-v1.js','./assets/js/sync/apply-journal.js'];
const scopePath = new URL(self.registration.scope).pathname;
function inScope(url){return url.origin===self.location.origin&&url.pathname.startsWith(scopePath)}
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{const cache=await caches.open(CACHE_NAME);await Promise.all(APP_SHELL.map(async path=>{try{const req=new Request(new URL(path,self.registration.scope),{cache:'reload'});const res=await fetch(req);if(res.ok)await cache.put(req,res)}catch(_){}}))})());
 self.skipWaiting();
});
self.addEventListener('message',event=>{if(event.data&&event.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{const names=await caches.keys();const old=names.filter(n=>n.startsWith('ravand-web-shell-')&&n!==CACHE_NAME);if(old.length>2)await Promise.all(old.slice(0,old.length-2).map(n=>caches.delete(n)));await self.clients.claim()})());
});
self.addEventListener('fetch',event=>{
 const request=event.request;if(request.method!=='GET')return;const url=new URL(request.url);if(!inScope(url))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME),cached=await cache.match(request,{ignoreSearch:true}),isNavigation=request.mode==='navigate',isShellAsset=isNavigation||/\.(?:html?|js|json|css|webmanifest)$/i.test(url.pathname);
  if(isShellAsset){
   try{const response=await fetch(request);if(response&&response.ok){cache.put(request,response.clone()).catch(()=>{});return response}if(cached)return cached;if(isNavigation){const fallback=await cache.match('./index.html',{ignoreSearch:true})||await cache.match('./',{ignoreSearch:true});if(fallback)return fallback}return response||Response.error()}
   catch(_){if(cached)return cached;if(isNavigation){const fallback=await cache.match('./index.html',{ignoreSearch:true})||await cache.match('./',{ignoreSearch:true});if(fallback)return fallback}const entries=await cache.keys(),same=entries.find(k=>new URL(k.url).pathname===url.pathname);if(same)return cache.match(same);return Response.error()}
  }
  if(cached)return cached;try{const response=await fetch(request);if(response&&response.ok)cache.put(request,response.clone()).catch(()=>{});return response}catch(_){return Response.error()}
 })());
});