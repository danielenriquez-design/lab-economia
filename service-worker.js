const CACHE='lab-economia-shell-v56';
const ROOT=new URL('./',self.location.href);
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png','estilos.css?v=56','pwa.js?v=56','experiencia.js?v=56','centro.js?v=56','aprendizaje.js?v=56','catalogo.json','motor.js?v=56','academico.js?v=56','ejercicios.js','guiado.js?v=56','datos.js?v=56','interpretacion.js','estadistica.js?v=40','transversal.js?v=40','series.js?v=40','panel.js?v=40','ejemplo_transversal.csv','ejemplo_series.csv','ejemplo_panel.csv'];
const URLS=FILES.map(f=>new URL(f,ROOT).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(URLS.map(url=>new Request(url,{cache:'reload'})));})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('lab-economia-shell-')&&name!==CACHE)await caches.delete(name);await self.clients.claim();})()));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);if(url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 if(req.mode==='navigate'){event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(new URL('index.html',ROOT).href))||fetch(req);})());return;}
 if(url.pathname===new URL('catalogo.json',ROOT).pathname)return;
 if(!URLS.includes(url.href))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(req))||fetch(req);})());
});
