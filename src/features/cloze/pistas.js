/**
 * Pistas rápidas: una oración, una palabra.
 */
import { award } from '../../core/progress.js';
import { VIEWS } from '../../core/registry.js';
import { V, app } from '../../core/router.js';
import { S } from '../../core/storage.js';
import { OPEN } from '../../data/cloze-texts.js';
import { OT } from '../../data/cloze-types.js';
import { OKEYS, oCardFor, oGap, oMiss, oOk, oSentHtml } from './open.js';
import { md } from '../../lib/text.js';
import { srcChip } from '../../ui/chips.js';
import { topBar } from '../../ui/topbar.js';

/* ---------- Pistas rápidas: una oración, una palabra ---------- */
export function newPQ() {
  const only = V.pqMode === 'miss',
    type = V.pqType;
  const keys = OKEYS.filter((k) => {
    const [pi, n] = k.split(':').map(Number);
    return (!only || S.omiss[k]) && (!type || OPEN[pi][3][n][0] === type);
  });
  if (!keys.length) return null;
  const last = V.pqLast || [];
  let pool = keys.filter((k) => !last.includes(k));
  if (!pool.length) pool = keys;
  const w = pool.map((k) => (S.omiss[k] ? 5 : 2));
  const tot = w.reduce((a, b) => a + b, 0);
  let r = Math.random() * tot,
    key = pool[0];
  for (let i = 0; i < pool.length; i++) {
    r -= w[i];
    if (r <= 0) {
      key = pool[i];
      break;
    }
  }
  last.push(key);
  if (last.length > 10) last.shift();
  V.pqLast = last;
  const [pi, n] = key.split(':').map(Number);
  return { pi, n, key, mine: null, ok: null, hint: false, fresh: true };
}
export function viewPistas() {
  if (!V.pq) V.pq = newPQ();
  const Q = V.pq,
    nMiss = Object.keys(S.omiss).length;
  const head = `${topBar('Pistas rápidas')}<div class="stack">
    <div class="row"><div class="seg" role="group" aria-label="Qué practicar"><button data-act="pqMode" data-v="all" aria-pressed="${V.pqMode !== 'miss' && !V.pqType}">Todas</button><button data-act="pqMode" data-v="miss" aria-pressed="${V.pqMode === 'miss'}">Mis errores (${nMiss})</button></div>${V.pqType ? `<span class="pill">${md(OT[V.pqType].es)} <button class="xclose" data-act="pqMode" data-v="all" aria-label="Quitar filtro">×</button></span>` : ''}</div>`;
  if (!Q) {
    app.innerHTML =
      head +
      `<div class="panel stack center done"><h2>¡Sin errores pendientes!</h2><p class="muted">Cada hueco que falles en Open Cloze o aquí se guarda en esta lista hasta que lo aciertes dos veces.</p><button class="btn" data-act="pqMode" data-v="all">Practicar todas</button></div></div>`;
    return;
  }
  const g = oGap(Q.pi, Q.n),
    answered = Q.ok != null;
  let body = '';
  if (!answered) {
    body = `<form class="typing" data-form="pqType"><input id="pqInput" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Una palabra"><button class="btn" type="submit">Revisar</button></form>
      <div class="row">${Q.hint ? '' : `<button class="btn line small" data-act="pqHint">Ver pista</button>`}<button class="btn ghost small" data-act="pqSkip">No sé</button></div>
      ${Q.hint ? `<div class="xp hintp">${md(g.p1)}</div>` : ''}`;
  }
  const sent = answered
    ? oSentHtml(Q.pi, Q.n, Q.ok ? String(Q.mine).trim() : g.ans[0], Q.ok ? 'ok' : 'fix', true)
    : oSentHtml(Q.pi, Q.n, null, '', Q.hint);
  app.innerHTML =
    head +
    `
    <div class="panel q${Q.fresh ? ' qin' : ''}"><div class="head">${srcChip(OPEN[Q.pi][1])}${S.omiss[Q.key] && !answered ? `<span class="chip src" style="color:var(--bad)">la fallaste antes</span>` : ''}</div>
      <div class="sentence">${sent}</div>${body}</div>
    ${answered ? `<div class="xlist">${oCardFor(Q.pi, Q.n, Q.mine, Q.ok, 0, false).replace('<span class="xn">(1)</span>', '')}</div><button class="btn" data-act="pqNext">Siguiente <span class="mono" style="opacity:.7;font-size:12px">Enter</span></button>` : ''}
  </div>`;
  Q.fresh = false;
  const inp = document.getElementById('pqInput');
  if (inp) inp.focus({ preventScroll: true });
}
export function answerPQ(mine) {
  const Q = V.pq;
  if (!Q || Q.ok != null) return;
  const g = oGap(Q.pi, Q.n);
  Q.mine = mine;
  Q.ok = oOk(g, mine);
  oMiss(Q.key, Q.ok);
  award(Q.ok, Q.hint ? 10 : 20, null);
  viewPistas();
}
Object.assign(VIEWS, { pistas: viewPistas });
