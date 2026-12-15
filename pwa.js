(() => {
  const $=id=>document.getElementById(id);
  const status=$('pwaStatus'), install=$('installApp'), help=$('installHelp'), update=$('updateApp');
  let promptEvent, registration, applying=false;
  const standalone=()=>matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
  const installed=()=>{install.hidden=true; help.hidden=true; status.textContent='Aplicación abierta en modo instalado.';};
  if(standalone()) installed();
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;if(!standalone())install.hidden=false;});
  install.onclick=async()=>{if(!promptEvent)return;const p=promptEvent;promptEvent=null;install.hidden=true;try{await p.prompt();await p.userChoice;}catch(e){status.textContent='Usa el menú del navegador para instalar.';}};
  window.addEventListener('appinstalled',()=>{promptEvent=null;installed();});
  help.onclick=()=>{const box=$('pwaHelp');box.hidden=!box.hidden;box.textContent='Android: abre en Chrome y usa el menú ⋮ → Instalar aplicación o Añadir a pantalla de inicio. iPhone: abre en Safari, toca Compartir → Añadir a pantalla de inicio. Computadora: busca Instalar en el menú de Chrome o Edge. Si no aparece, actualiza el navegador y verifica que la página use HTTPS.';};
  function connection(){if(!navigator.onLine)status.textContent='Sin conexión: interfaz local disponible si ya se guardó. R y los servicios externos pueden requerir internet.';else if(standalone())installed();else status.textContent='Con conexión. Puedes instalar ECONOMETRICS LAB 360 desde tu navegador.';}
  window.addEventListener('online',connection);window.addEventListener('offline',connection);connection();
  if(!('serviceWorker' in navigator)){status.textContent='Este navegador no admite el almacenamiento PWA.';return;}
  function offer(){if(registration?.waiting)update.hidden=false;}
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(applying)location.reload();});
  update.onclick=()=>{if(registration?.waiting && confirm('Guarda o descarga tu trabajo antes de actualizar. ¿Recargar ahora?')){applying=true;registration.waiting.postMessage({type:'SKIP_WAITING'});}};
  const check=document.createElement('button');check.type='button';check.className='secondary';check.textContent='Buscar actualización · 5.11';update.after(check);check.onclick=async()=>{if(!registration)return;try{await registration.update();offer();status.textContent=registration.waiting?'Nueva versión disponible. Pulsa actualizar.':'Comprobación realizada. Si hay una actualización en descarga, aparecerá el botón.';}catch{status.textContent='No se pudo comprobar la actualización.';}};window.addEventListener('online',()=>registration?.update().catch(()=>{}));
  navigator.serviceWorker.register('./service-worker.js',{updateViaCache:'none'}).then(r=>{registration=r;offer();r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offer();});});r.update().catch(()=>{});}).catch(()=>{status.textContent='No se pudo activar la caché PWA. La plataforma sigue disponible en el navegador.';});
})();
