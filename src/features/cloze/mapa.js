/**
 * Mapa de pistas.
 */
import { VIEWS } from '../../core/registry.js';
import { app } from '../../core/router.js';
import { ERRORES, MAPA } from '../../data/cloze-map.js';
import { OPEN } from '../../data/cloze-texts.js';
import { METODO3, OKEYS } from './open.js';
import { esc, md } from '../../lib/text.js';
import { topBar } from '../../ui/topbar.js';

/* ---------- Mapa de pistas ---------- */
function viewMapa() {
  const cnt = (t) =>
    OKEYS.filter((k) => {
      const [pi, n] = k.split(':').map(Number);
      return OPEN[pi][3][n][0] === t;
    }).length;
  app.innerHTML = `${topBar('Mapa de pistas')}<div class="stack">
    <p class="muted">«Si ves X → pon Y». Toca <b>Practicar</b> para hacer solo huecos de ese tipo.</p>
    ${MAPA.map((sec, si) => `<details class="panel acc"${si === 0 ? ' open' : ''}><summary>${esc(sec[0])}</summary><div class="acc-body"><div class="maprows">${sec[1].map((r, ri) => `<div class="maprow" style="--i:${ri}"><span class="mx1">${md(r[0])}</span><span class="marrow" aria-hidden="true">→</span><span class="mx2">${md(r[1])}</span>${r[2] && cnt(r[2]) ? `<button class="mprac" data-act="pqType" data-t="${r[2]}">Practicar</button>` : '<span></span>'}</div>`).join('')}</div></div></details>`).join('')}
    <details class="panel acc"><summary>Errores frecuentes</summary><div class="acc-body"><div class="errrows">${ERRORES.map((e, i) => `<div class="errrow" style="--i:${i}"><s>${md(e[0])}</s><span class="muted">${md(e[1])}</span><b>${md(e[2])}</b></div>`).join('')}</div></div></details>
    ${METODO3}
  </div>`;
}
Object.assign(VIEWS, { mapa: viewMapa });
