const C='carnet-v33';
const F=['./','./index.html','./extras.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin)return;
  if(r.headers.has('range')||/\.(mp4|webm)$/i.test(u.pathname))return;
  /* la page de gestion n'est pas l'application : le navigateur la charge directement */
  if(/gestion-cahiers\.html$/i.test(u.pathname))return;
  e.respondWith(caches.match(r).then(m=>{
    const n=fetch(r).then(res=>{if(res.ok){const cl=res.clone();caches.open(C).then(c=>c.put(r,cl))}return res}).catch(()=>m||Response.error());
    return m||n;
  }));
});
