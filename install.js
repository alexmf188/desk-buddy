const installButton = get('install');
const installHelp = get('installHelp');
const offlineStatus = get('offline');
const standalone = matchMedia('(display-mode: standalone)');
let installPrompt;
let installed = false;

function installOptions() {
  const runningApp = standalone.matches || navigator.standalone || installed;
  installButton.hidden = runningApp || !installPrompt;
  if (runningApp) installHelp.textContent = 'Desk Buddy está instalado.';
  else if (location.protocol==='file:' || !window.isSecureContext) {
    installHelp.textContent = 'Abre la demo por HTTPS para instalarla.';
  } else if (installPrompt) installHelp.textContent = '';
  else if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)) {
    installHelp.textContent = 'En Safari, pulsa Compartir y elige «Añadir a pantalla de inicio».';
  } else {
    installHelp.textContent = 'Busca «Instalar» o «Añadir a pantalla de inicio» en el menú del navegador si está disponible.';
  }
}

window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  installPrompt = event;
  installOptions();
});
window.addEventListener('appinstalled',()=>{
  installed = true;
  installPrompt = null;
  installOptions();
});
standalone.addEventListener('change',installOptions);
installButton.onclick = async () => {
  if (!installPrompt) return;
  const request = installPrompt;
  installPrompt = null;
  installButton.hidden = true;
  try {
    await request.prompt();
    await request.userChoice;
  } finally { installOptions(); }
};
installOptions();

if ('serviceWorker' in navigator && location.protocol!=='file:' && window.isSecureContext) {
  offlineStatus.textContent = 'Preparando el modo sin conexión…';
  navigator.serviceWorker.register('./sw.js').then(registration=>{
    const report = () => {
      offlineStatus.textContent = registration.waiting ?
        'Cierra las pestañas de Desk Buddy y vuelve a abrirlo para actualizar.' :
        'Listo para usar sin conexión.';
    };
    navigator.serviceWorker.ready.then(report);
    const watch = () => {
      const worker = registration.installing;
      if (!worker) return;
      worker.addEventListener('statechange',()=>{
        if (worker.state==='installed' && registration.active) report();
        if (worker.state==='redundant' && !registration.active) offlineStatus.textContent = 'No se pudo guardar la aplicación. Recarga con conexión.';
      });
    };
    watch();
    registration.addEventListener('updatefound',watch);
  }).catch(()=>{ offlineStatus.textContent = 'Modo sin conexión no disponible en este navegador.'; });
}
