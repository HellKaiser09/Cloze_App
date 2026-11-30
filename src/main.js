/**
 * Punto de entrada: estilos, fuentes, secciones y arranque.
 */
import './styles/index.css';
import './fonts.js';
import './core/events.js';
import './core/pwa.js';
import './features/home/home.js';
import './features/connectors/cards.js';
import './features/connectors/family.js';
import './features/connectors/gap.js';
import './features/connectors/traps.js';
import './features/connectors/exam.js';
import './features/progress/progress.js';
import './features/cloze/open.js';
import './features/cloze/pistas.js';
import './features/cloze/mapa.js';
import './features/simulator/simulator.js';
import './features/guide/guide.js';
import './features/hubs/hubs.js';
import './features/flashcards/flashcards.js';
import './features/transfer/transfer.js';
import { DEV } from './core/progress.js';
import { render } from './core/router.js';
import { LS, S, initDb, loadLocal } from './core/storage.js';
import { setShownXP } from './ui/fx.js';

try {
  const th = localStorage.getItem(LS + '-theme');
  if (th) document.documentElement.setAttribute('data-theme', th);
} catch (e) {}
loadLocal();
if (S.examDate === '2026-12-01') S.examDate = '2026-12-02';
if (!S.xpBy || !Object.keys(S.xpBy).length) {
  S.xpBy = {};
  if (S.xp) S.xpBy[DEV] = S.xp;
}
setShownXP(S.xp);
render();
initDb();
