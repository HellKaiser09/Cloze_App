/**
 * Navegación por #hash y dibujado de la pantalla actual.
 * Cada sección registra sus pantallas en VIEWS (core/registry.js).
 */
import { combo, setLastBadges } from './progress.js';
import { VIEWS } from './registry.js';
import { speechStop } from './speech.js';
import { S } from './storage.js';
import { GUIDE } from '../data/guide.js';
import { oTimer } from '../features/cloze/open.js';
import { stopSim } from '../features/connectors/exam.js';
import { mxT } from '../features/simulator/simulator.js';
import { RM, countUps } from '../ui/fx.js';
import { setComboPrev } from '../ui/topbar.js';

export const app = document.getElementById('app');
export let V = {}; // estado de la sesión de cada vista
export function setView(v) {
  return (V = v);
}
export const route = () => (location.hash || '').replace('#', '') || 'inicio';
export function render() {
  const r = route();
  setComboPrev(combo);
  // Cada sección registra sus pantallas en VIEWS (ver core/registry.js).
  (VIEWS[r] || VIEWS.inicio)();
  setLastBadges(new Set(Object.keys(S.badges)));
  if (!RM) {
    app
      .querySelectorAll('.stack, .modes, .dash')
      .forEach((c) => [...c.children].forEach((el, i) => el.style.setProperty('--i', i)));
    app.classList.remove('enter');
    void app.offsetWidth;
    app.classList.add('enter');
    clearTimeout(enterT);
    enterT = setTimeout(() => app.classList.remove('enter'), 1100);
  }
  countUps(app);
}
let enterT = null;
window.addEventListener('hashchange', () => {
  V.gap = null;
  V.pq = null;
  if (route() !== 'simulador') {
    speechStop();
    clearInterval(mxT);
    V.mx = null;
  }
  if (route() !== 'open') {
    clearInterval(oTimer);
    V.open = null;
  }
  if (route() !== 'examen' && V.sim) {
    stopSim();
    V.exam = null;
  }
  render();
  window.scrollTo(0, 0);
});
export function parentOf(r) {
  if (['open', 'pistas', 'mapa'].includes(r)) return 's-cloze';
  if (['tarjetas', 'hueco', 'trampas', 'examen', 'errores', 'familia'].includes(r)) return 's-gv';
  if (r === 'mazo') return V.deck && V.deck.sec !== 'all' ? 's-' + V.deck.sec : '';
  if (r === 'guia') return V.gd && V.gd.sec ? 's-' + V.gd.sec : '';
  if (r === 'simulador' && V.mx && V.mx.mode === 'practice') {
    const k = V.mx.topic ? GUIDE.find((x) => x.id === V.mx.topic).sec : V.mx.secs[0].key;
    return 's-' + k;
  }
  return '';
}
