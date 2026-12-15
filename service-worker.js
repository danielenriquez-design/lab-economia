const CACHE='lab-economia-shell-v511';
const ROOT=new URL('./',self.location.href);
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png','estilos.css?v=511','pwa.js?v=511','experiencia.js?v=511','practicas.js?v=511','centro.js?v=511','aprendizaje.js?v=511','curriculo-base.js?v=511','catalogo.json','decidir.js?v=511','graficos.js?v=511','empresa.js?v=511','economia.js?v=511','motor.js?v=511','academico.js?v=511','ejercicios.js','guiado.js?v=511','datos.js?v=511','interpretacion.js','estadistica.js?v=40','transversal.js?v=40','series.js?v=40','panel.js?v=40','ejemplo_transversal.csv','ejemplo_series.csv','ejemplo_panel.csv'];
const URLS=FILES.map(f=>new URL(f,ROOT).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(URLS.map(url=>new Request(url,{cache:'reload'})));})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('lab-economia-shell-')&&name!==CACHE)await caches.delete(name);await self.clients.claim();})()));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);if(url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 if(req.mode==='navigate'){event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(new URL('index.html',ROOT).href))||fetch(req);})());return;}
 if(['catalogo.json','curriculo.json'].some(f=>url.pathname===new URL(f,ROOT).pathname))return;
 if(!URLS.includes(url.href))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(req))||fetch(req);})());
});
