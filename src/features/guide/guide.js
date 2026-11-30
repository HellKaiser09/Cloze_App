/**
 * Fichas por tema y práctica de un solo tema.
 */
import { ACT, VIEWS } from '../../core/registry.js';
import { V, app, route } from '../../core/router.js';
import { speechStop } from '../../core/speech.js';
import { S } from '../../core/storage.js';
import { DLG, DLG_TAG } from '../../data/bank-dlg.js';
import { GV, GV_TAG } from '../../data/bank-gv.js';
import { LIS, LIS_TAG } from '../../data/bank-lis.js';

import { GSEC, GUIDE } from '../../data/guide.js';

import { HUB, viewHub } from '../hubs/hubs.js';
import { mxBegin, mxT, viewSim } from '../simulator/simulator.js';
import { esc, md, shuffle } from '../../lib/text.js';
import { topBar } from '../../ui/topbar.js';

const gvTag = (i) => GV[i][7] || GV_TAG[i];
export function guideItems(g) {
  if (g.sec === 'gv') return GV.map((_, i) => i).filter((i) => gvTag(i) === g.id);
  if (g.sec === 'dlg') {
    if (g.id === 'metodo') return DLG.map((_, i) => i);
    const tags = g.id === 'acuerdo' ? ['acuerdo', 'animo'] : [g.id];
    return DLG.map((_, i) => i).filter((i) => tags.includes(DLG_TAG[i]));
  }
  if (g.sec === 'lis')
    return LIS.map((_, i) => i).filter((i) => LIS_TAG[i].some((t) => (g.tags || []).includes(t)));
  return [];
}
function mkItem(key, i) {
  if (key === 'gv') return { k: 'gv', i, perm: shuffle([0, 1, 2, 3]) };
  if (key === 'dlg') return { k: 'dlg', i, perm: shuffle([0, 1, 2]) };
  return { k: 'lis', i, perms: LIS[i][3].map((q) => shuffle(q[1].map((_, j) => j))) };
}
function startTopic(id) {
  const g = GUIDE.find((x) => x.id === id),
    list = shuffle(guideItems(g)).slice(0, g.sec === 'lis' ? 5 : 10);
  speechStop();
  clearInterval(mxT);
  V.mx = {
    kind: 'topic',
    topic: id,
    mode: 'practice',
    secs: [{ key: g.sec, items: list.map((i) => mkItem(g.sec, i)) }],
    si: 0,
    qi: 0,
    phase: 'q',
    ans: {},
    fb: false,
    deadline: 0,
    plays: {},
    playing: false,
    cur: null,
    timed: S.prefs.mxTimed !== '0',
    t0: Date.now(),
  };
  mxBegin();
}
// La guía ahora vive dentro de cada sección: sin ficha abierta, muestra el menú de la sección.
function viewGuide() {
  const G = V.gd || (V.gd = { sec: 'gv', id: null });
  if (G.id) return viewLesson(GUIDE.find((x) => x.id === G.id));
  return viewHub(G.sec === 'cloze' ? 'cloze' : G.sec);
}
function viewLesson(g) {
  const n = guideItems(g).length,
    best = S.topics[g.id];
  app.innerHTML = `${topBar(esc(g.t))}<div class="stack">
    <div class="row"><span class="chip src">${GSEC[g.sec]}</span><span class="spacer"></span>${best != null ? `<span class="pill">Mejor: ${best}%</span>` : ''}</div>
    <div class="panel lesson-idea qin"><div class="xt">La idea en simple</div><p>${md(g.idea)}</p></div>
    <div class="panel stack" style="gap:10px"><h3 style="font-size:17px">Si ves… → pon…</h3>
      <div class="maprows">${g.rows.map((r, i) => `<div class="lrow" style="--i:${i}"><div class="lrow-top"><span class="mx1">${md(r[0])}</span><span class="marrow" aria-hidden="true">→</span><span class="mx2">${md(r[1])}</span></div>${r[2] ? `<div class="lex">${md(r[2])}</div>` : ''}</div>`).join('')}</div></div>
    <div class="panel xmemo es-box"><div class="xt">Como en español</div><p>${md(g.es)}</p></div>
    <div class="panel stack" style="gap:8px"><h3 style="font-size:17px">Errores frecuentes</h3>
      <div class="errrows">${g.err.map((e, i) => `<div class="errrow lerr" style="--i:${i}"><s>${md(e[0])}</s><span class="muted">${md(e[1])}</span><b>✓ ${md(e[2])}</b></div>`).join('')}</div></div>
    <div class="xrule lesson-tip"><span class="xt">Truco</span>${md(g.tip)}</div>
    ${n ? `<button class="btn" data-act="gdPractice" data-id="${g.id}">Practicar este tema · ${Math.min(n, g.sec === 'lis' ? 5 : 10)} ${g.sec === 'lis' ? 'audios' : 'preguntas'}</button>` : ''}
    <button class="btn ghost" data-act="gdBack">Volver a ${HUB[g.sec].s}</button>
  </div>`;
}
Object.assign(ACT, {
  gdSec(d) {
    V.gd = { sec: d.s, id: null };
    viewGuide();
  },
  gdOpen(d) {
    const g = GUIDE.find((x) => x.id === d.id);
    V.gd = { sec: g.sec, id: d.id };
    if (route() !== 'guia') location.hash = 'guia';
    else {
      viewGuide();
      window.scrollTo(0, 0);
    }
  },
  gdBack() {
    const k = V.gd.sec;
    V.gd.id = null;
    location.hash = 's-' + k;
  },
  gdPractice(d) {
    startTopic(d.id);
    if (route() === 'simulador') {
      viewSim();
      window.scrollTo(0, 0);
    } else location.hash = 'simulador';
  },
});
Object.assign(VIEWS, { guia: viewGuide });
