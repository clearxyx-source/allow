const name='allow-flow-03',root=self.registration.scope
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(name)
 const page=await fetch(root,{cache:'reload'})
 if(!page.ok||!(await page.clone().text()).includes('waveStatus'))throw Error('Offline copy unavailable')
 await cache.put(root,page)
 await cache.addAll(['manifest.webmanifest','icon180.png','icon192.png','icon512.png'])
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('allow-flow-')&&k!==name)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(root))return
 if(e.request.mode==='navigate'&&new URL(e.request.url).pathname===new URL(root).pathname){
 e.respondWith((async()=>{const c=await caches.open(name)
 try{const r=await fetch(e.request);if(r.ok&&(await r.clone().text()).includes('waveStatus')){await c.put(root,r.clone());return r}}catch{}
 return (await c.match(root))||Response.error()})())
 }else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))
})
