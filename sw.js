// Arena 2100: tiene in memoria i file del gioco così funziona anche senza rete.
// La pagina si chiede prima alla rete (così gli aggiornamenti si vedono subito) e, se la rete non c'è o è lenta, si usa la copia salvata.
// Gli altri file (carattere, icone) si prendono dalla copia salvata.
const CACHE='arena2100-v4';
const FILES=['./','index.html','manifest.webmanifest','russo-one.ttf','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){e.respondWith(caches.open(CACHE).then(async c=>{
  const net=fetch(r,{cache:'no-store'}).then(res=>{if(res.ok)c.put('./',res.clone());return res});
  const slow=new Promise(ok=>setTimeout(ok,3000)).then(()=>c.match('./'));
  try{return await Promise.race([net,slow.then(x=>x||net)])}catch(err){return (await c.match('./'))||(await c.match('index.html'))}}));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r)))});
