/**
 * Instalación como app y service worker.
 */
import { registerSW } from 'virtual:pwa-register';
import { route } from './router.js';
import { setSync } from './storage.js';
import { viewProgress } from '../features/progress/progress.js';

export let installEvt = null;
export function setInstallEvt(v) {
  return (installEvt = v);
}
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installEvt = e;
  if (route() === 'progreso') viewProgress();
});

// Service worker generado por vite-plugin-pwa: guarda la app para usarla sin internet
// y se actualiza sola cuando subes una versión nueva.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  registerSW({ immediate: true });
  navigator.serviceWorker.addEventListener('controllerchange', () => setSync('local'));
}
