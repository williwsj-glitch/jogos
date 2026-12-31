/* guarda tudo no aparelho e abre sem internet; quando há internet, busca a versão nova por trás */
const C='jogos-1-v1',A=['./','manifest.json','lilita.woff2','rubik.woff2','icone-180.png','icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('jogos-1-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;const k=r.mode==='navigate'?'./':r;
  e.respondWith(caches.open(C).then(async c=>{const g=await c.match(k,{ignoreSearch:true}),n=fetch(r.mode==='navigate'?new Request('./',{cache:'no-cache'}):r).then(x=>{if(x.ok)c.put(k,x.clone());return x});if(g){e.waitUntil(n.catch(()=>{}));return g}return n}))});
