/**
 * Menús bento de cada sección (Gramática, Diálogos, Listening, Cloze).
 */
import { ACT, VIEWS } from '../../core/registry.js';
import { V, app } from '../../core/router.js';
import { audioOK } from '../../core/speech.js';
import { dueList } from '../../core/srs.js';
import { S } from '../../core/storage.js';
import { DLG } from '../../data/bank-dlg.js';
import { GV } from '../../data/bank-gv.js';
import { LIS } from '../../data/bank-lis.js';
import { OPEN } from '../../data/cloze-texts.js';
import { GUIDE } from '../../data/guide.js';
import { PASSAGES } from '../../data/passages.js';
import { TRAPS } from '../../data/traps.js';
import { SENTENCES } from '../../data/words.js';
import { METODO3, startOpen } from '../cloze/open.js';
import { guideItems } from '../guide/guide.js';
import { startMx } from '../simulator/simulator.js';
import { fcTile } from '../flashcards/tile.js';
import { esc, md } from '../../lib/text.js';
import { famStyle } from '../../ui/chips.js';
import { topBar } from '../../ui/topbar.js';

export const HUB = {
  gv: {
    n: 'Gramática y vocabulario',
    s: 'Gramática',
    scene: `<div class="scene sc-guide" aria-hidden="true"><span class="gr"><b>if</b><i>→</i><b>would</b></span><span class="gr"><b>must</b><i>→</i><b>have</b></span><span class="gr"><b>so</b><i>→</i><b>that</b></span></div>`,
    pt: 'Practicar 10 preguntas',
    pd: '4 opciones · 40 s cada una, como en el examen',
    pool: () => GV.length + ' preguntas',
  },
  dlg: {
    n: 'Comprensión del significado',
    s: 'Diálogos',
    scene: `<div class="scene sc-chat" aria-hidden="true"><span class="cb a">Break a leg!</span><span class="cb b">¡suerte!</span></div>`,
    pt: 'Practicar 10 diálogos',
    pd: '3 opciones · 60 s cada uno · casi siempre hay una frase hecha',
    pool: () => DLG.length + ' diálogos',
  },
  lis: {
    n: 'Listening',
    s: 'Listening',
    scene: `<div class="scene sc-eq" aria-hidden="true"><div class="eq on"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>`,
    pt: 'Practicar 5 audios',
    pd: '1 o 2 preguntas por audio · se escucha 2 veces',
    pool: () => LIS.length + ' audios',
  },
  cloze: {
    n: 'Cloze test',
    s: 'Cloze',
    scene: `<div class="scene sc-type" aria-hidden="true"><span class="tline"><span class="tslot"><span class="tw1">whose</span><i class="caret"></i></span> eyes</span></div>`,
    pt: 'Open Cloze',
    pd: 'Un texto al azar · 5 minutos · una palabra por hueco',
    pool: () => OPEN.length + ' textos',
  },
};
export function secStats(sec) {
  const fichas = GUIDE.filter((g) => g.sec === sec),
    done = fichas.filter((g) => S.topics[g.id] != null);
  const avg = done.length ? Math.round(done.reduce((a, g) => a + S.topics[g.id], 0) / done.length) : null;
  const lm = [...S.mocks].reverse().find((m) => m.res && m.res[sec]);
  const last = lm && lm.res[sec][1] ? Math.round((lm.res[sec][0] / lm.res[sec][1]) * 100) : null;
  const openDone = Object.keys(S.open).length;
  return { total: fichas.length, done: done.length, avg, last, openDone };
}
function fichaTiles(sec) {
  return GUIDE.filter((g) => g.sec === sec)
    .map((g, i) => {
      const n = guideItems(g).length,
        best = S.topics[g.id],
        tot = GUIDE.filter((x) => x.sec === sec).length,
        wide = i % 5 === 0 || (i === tot - 1 && (i % 5) % 2 === 1);
      return `<button class="mode ftile${wide ? ' wide' : ''}" style="--h:${(i * 47 + 200) % 360}" data-act="gdOpen" data-id="${g.id}"><span class="fbadge">${i + 1}</span><span class="txt"><h3>${esc(g.t)}</h3>${wide ? `<p>${md(g.idea.length > 120 ? g.idea.slice(0, 118).replace(/\s\S*$/, '') + '…' : g.idea)}</p>` : ''}</span><span class="meta"><span>${n} ${sec === 'lis' ? 'audios' : 'preguntas'}</span>${best != null ? `<span class="fscore" style="color:${best >= 80 ? 'var(--good)' : 'var(--near)'}">${best}%</span>` : `<span class="fscore muted">nueva</span>`}</span>${best != null ? `<i class="fbar" style="width:${best}%"></i>` : ''}</button>`;
    })
    .join('');
}
export function viewHub(sec) {
  const H = HUB[sec],
    st = secStats(sec);
  const timer =
    sec !== 'cloze'
      ? `<div class="row"><span class="note">Práctica</span><div class="seg" role="group" aria-label="Reloj"><button data-act="pref" data-k="mxTimed" data-v="1" aria-pressed="${S.prefs.mxTimed !== '0'}">Con reloj</button><button data-act="pref" data-k="mxTimed" data-v="0" aria-pressed="${S.prefs.mxTimed === '0'}">Sin reloj</button></div></div>`
      : '';
  const statsHtml =
    sec === 'cloze'
      ? `<div class="stat"><b data-count="${st.openDone}">${st.openDone}</b><small>de ${OPEN.length} textos hechos</small></div><div class="stat"><b data-count="${Object.keys(S.omiss).length}">${Object.keys(S.omiss).length}</b><small>huecos por repasar</small></div><div class="stat"><b>${st.last == null ? '—' : `<span data-count="${st.last}" data-suf="%">${st.last}%</span>`}</b><small>último simulacro</small></div>`
      : `<div class="stat"><b data-count="${st.done}">${st.done}</b><small>de ${st.total} fichas practicadas</small></div><div class="stat"><b>${st.avg == null ? '—' : `<span data-count="${st.avg}" data-suf="%">${st.avg}%</span>`}</b><small>promedio en fichas</small></div><div class="stat"><b>${st.last == null ? '—' : `<span data-count="${st.last}" data-suf="%">${st.last}%</span>`}</b><small>último simulacro</small></div>`;
  let tools = '';
  if (sec === 'cloze')
    tools = `
      <button class="mode" data-act="go" data-to="pistas"><div class="scene sc-scan" aria-hidden="true"><span>could</span><span class="sb">___</span><span>…</span><span class="sor">or</span><i class="lens"></i></div><h3>Pistas rápidas</h3><p>Una oración, una palabra. Ideal para el camión.</p><span class="meta">${Object.keys(S.omiss).length} por repasar</span></button>
      <button class="mode" data-act="go" data-to="mapa"><div class="scene sc-zoom" aria-hidden="true"><span class="z z1">in</span><span class="z z2">on</span><span class="z z3">at</span></div><h3>Mapa de pistas</h3><p>«Si ves X → pon Y» y los errores típicos.</p><span class="meta">Repaso exprés</span></button>
      <button class="mode" data-act="pqMiss"><div class="scene sc-miss" aria-hidden="true"><span class="mx">with easy</span><span class="mo">with ease</span></div><h3>Mis errores</h3><p>Los huecos que fallaste, hasta acertarlos dos veces.</p><span class="meta">${Object.keys(S.omiss).length} pendientes</span></button>
      <button class="mode" data-act="go" data-to="open"><div class="scene sc-exam" aria-hidden="true"><div class="er"><i style="flex:2"></i><b></b><i style="flex:1"></i></div><div class="er"><i style="flex:1"></i><b></b><i style="flex:2"></i></div><div class="er"><i style="flex:3"></i><b></b></div></div><h3>Todos los textos</h3><p>Elige un texto de Open Cloze.</p><span class="meta">${OPEN.length} textos</span></button>`;
  const conectores =
    sec === 'gv'
      ? `<h3 class="hubh">Conectores</h3><p class="note" style="margin-top:-8px">También salen en gramática y en el cloze.</p>
    <section class="modes">
      <button class="mode" data-act="go" data-to="tarjetas"><div class="scene" aria-hidden="true"><div class="mini-flip"><span class="mf a fw" style="${famStyle('res')}">so</span><span class="mf b">así que</span></div></div><h3>Tarjetas de conectores</h3><p>Repaso inteligente de los conectores.</p><span class="meta">${dueList().length} por repasar</span></button>
      <button class="mode" data-act="go" data-to="hueco"><div class="scene sc-gap" aria-hidden="true"><span class="ln">Late, <span class="slotm"><b class="drop" style="${famStyle('res')}">so</b></span> we left.</span></div><h3>Llena el hueco</h3><p>Una oración con opciones parecidas.</p><span class="meta">${SENTENCES.length} oraciones</span></button>
      <button class="mode" data-act="go" data-to="trampas"><div class="scene sc-trap" aria-hidden="true"><div class="pair"><span class="tw w1">although</span><span class="tw w2">despite</span></div><span class="tn">___ the rain</span></div><h3>Trampas típicas</h3><p>although o despite, so o such…</p><span class="meta">${Object.keys(S.traps).length}/${TRAPS.length}</span></button>
      <button class="mode" data-act="go" data-to="errores"><div class="scene sc-miss" aria-hidden="true"><span class="mx">despite of</span><span class="mo">despite</span></div><h3>Mis errores</h3><p>Conectores que fallaste.</p><span class="meta">${Object.keys(S.miss).length} pendientes</span></button>
      <button class="mode wide" data-act="go" data-to="examen"><div class="scene sc-exam" aria-hidden="true"><div class="er"><i style="flex:2"></i><b></b><i style="flex:1"></i></div><div class="er"><i style="flex:1"></i><b></b><i style="flex:2"></i></div><div class="er"><i style="flex:3"></i><b></b></div></div><span class="txt"><h3>Conectores en texto</h3><p>Párrafos con opciones y simulacro con reloj.</p></span><span class="meta">${Object.keys(S.exams).length}/${PASSAGES.length}</span></button>
    </section>`
      : '';
  app.innerHTML = `${topBar(H.n)}<div class="stack">
    <section class="panel stats hubstats">${statsHtml}</section>
    <section class="modes">
      <button class="mode wide primary" data-act="hubGo" data-k="${sec}">${H.scene}<span class="txt"><h3>${H.pt}</h3><p>${H.pd}</p></span><span class="meta">${H.pool()}</span></button>
      ${fcTile(sec)}
      ${tools}
    </section>
    ${timer}
    ${sec !== 'cloze' ? `<h3 class="hubh">Fichas para estudiar</h3><p class="note" style="margin-top:-8px">Cada ficha: la pista, la regla corta, cómo se dice en español y los errores típicos. Al final practicas solo ese tema.</p><section class="modes fichas">${fichaTiles(sec)}</section>` : METODO3}
    ${conectores}
    ${sec === 'lis' && !audioOK() ? `<p class="note" style="color:var(--bad)">Este dispositivo no tiene una voz en inglés instalada: el listening mostrará el texto. En Android, instala «Google Text-to-Speech» con inglés; en iPhone ya viene incluida.</p>` : ''}
  </div>`;
}
Object.assign(ACT, {
  hubGo(d) {
    if (d.k === 'cloze') {
      startOpen(Math.floor(Math.random() * OPEN.length));
      location.hash = 'open';
      return;
    }
    startMx(d.k);
    location.hash = 'simulador';
  },
  pqMiss() {
    V.pqMode = 'miss';
    V.pqType = null;
    location.hash = 'pistas';
  },
});
Object.assign(VIEWS, {
  's-gv': () => viewHub('gv'),
  's-dlg': () => viewHub('dlg'),
  's-lis': () => viewHub('lis'),
  's-cloze': () => viewHub('cloze'),
});
