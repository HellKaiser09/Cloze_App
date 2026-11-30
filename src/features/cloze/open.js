/**
 * Open Cloze: texto completo con 5 minutos.
 */
import { bulkAward, combo, setCombo } from '../../core/progress.js';
import { ACT, VIEWS } from '../../core/registry.js';
import { V, app } from '../../core/router.js';
import { S } from '../../core/storage.js';
import { OPEN } from '../../data/cloze-texts.js';
import { OT } from '../../data/cloze-types.js';
import { answerPQ, newPQ, viewPistas } from './pistas.js';
import { fmtT } from '../../lib/format.js';
import { esc, md, norm } from '../../lib/text.js';
import { srcChip } from '../../ui/chips.js';
import { RM, burst, countUps, fx } from '../../ui/fx.js';
import { ringSvg } from '../../ui/ring.js';
import { topBar } from '../../ui/topbar.js';

export const OKEYS = [];
OPEN.forEach((p, pi) => p[3].forEach((g, n) => OKEYS.push(pi + ':' + n)));
export function oGap(pi, n) {
  const g = OPEN[pi][3][n],
    T = OT[g[0]] || OT.prep,
    ov = g[4] || {};
  return {
    type: g[0],
    ans: g[1].split('|'),
    p1: g[2],
    clue: g[3],
    es: ov.es || T.es,
    p2: ov.p2 || T.p2,
    dif: ov.dif || T.dif,
    r: ov.r || T.r,
    tr: ov.tr || T.tr,
    ej: ov.ej || T.ej,
    no: Object.assign({}, T.no || {}, ov.no || {}),
  };
}
function oSentence(pi, n) {
  const p = OPEN[pi],
    segs = p[2].split('{_}');
  let t = segs[0];
  for (let k = 1; k < segs.length; k++)
    t += (k - 1 === n ? '\u0001' : p[3][k - 1][1].split('|')[0]) + segs[k];
  // \u0001 marca el hueco dentro del texto (ver oGap); es intencional.
  // eslint-disable-next-line no-control-regex
  const sents = t.split(/(?<=[.!?])\s+(?=[A-Z\u0001])/);
  return (sents.find((x) => x.includes('\u0001')) || t).trim();
}
export function oSentHtml(pi, n, fill, cls, clue) {
  const g = oGap(pi, n),
    s = oSentence(pi, n);
  let h = esc(s);
  if (clue && g.clue) {
    const c = esc(g.clue),
      i = h.toLowerCase().indexOf(c.toLowerCase());
    if (i >= 0)
      h =
        h.slice(0, i) + `<mark class="clue">` + h.slice(i, i + c.length) + `</mark>` + h.slice(i + c.length);
  }
  const start = s.indexOf('\u0001') === 0;
  const f = fill == null ? '' : start ? fill.charAt(0).toUpperCase() + fill.slice(1) : fill;
  return h.replace(
    '\u0001',
    fill == null ? `<span class="blank">&nbsp;</span>` : `<span class="ofill ${cls || ''}">${esc(f)}</span>`,
  );
}
export const oOk = (g, mine) => g.ans.map(norm).includes(norm(mine));
function oWhy(g, mine) {
  const t = String(mine || '').trim(),
    n = norm(t);
  if (!n) return 'Dejar el hueco vacío es **punto perdido seguro**: siempre escribe algo.';
  if (/\s/.test(t))
    return 'Escribiste más de una palabra. En Open Cloze va **una sola palabra** por hueco; si parece que necesitas dos, algo está mal.';
  if (g.no[n]) return g.no[n];
  return 'No cumple la pista. ' + (g.p2 || 'Revisa la primera pista.');
}
export function xCard(o) {
  const P = [];
  P.push(
    `<div class="xhead">${o.n != null ? `<span class="xn">(${o.n})</span>` : ''}<b class="xans${String(o.ans).length > 22 ? ' long' : ''}">${esc(o.ans)}</b><span class="xes">${md(o.es || '')}</span><span class="spacer"></span><span class="xbadge ${o.ok ? 'ok' : 'bad'}" aria-label="${o.ok ? 'Correcta' : 'Incorrecta'}">${o.ok ? '✓' : '✗'}</span></div>`,
  );
  if (o.sent) P.push(`<div class="xsent">${o.sent}</div>`);
  if (!o.ok)
    P.push(
      `<div class="xwhy"><b>Tu respuesta: ${esc(String(o.mine || '').trim() || '(vacío)')}.</b> ${md(o.why || '')}</div>`,
    );
  if (o.compact) {
    P.push(`<div class="xrule"><span class="xt">Regla corta</span>${md(o.r || '')}</div>`);
    return `<div class="xcard ok compact" style="--i:${o.i || 0}">${P.join('')}</div>`;
  }
  P.push(`<div class="xp"><span class="xt">Primera pista</span>${md(o.p1)}</div>`);
  if (o.p2) P.push(`<div class="xp"><span class="xt">Segunda pista</span>${md(o.p2)}</div>`);
  if (o.dif && o.dif.length)
    P.push(
      `<div class="xp"><span class="xt">La diferencia con lo que ya sabes</span><ul class="xdif">${o.dif.map((d) => `<li><span>${md(d[0])}</span><b>→ ${md(d[1])}</b></li>`).join('')}</ul></div>`,
    );
  if (o.tr) P.push(`<div class="xp xmemo">${md(o.tr)}</div>`);
  P.push(`<div class="xrule"><span class="xt">Regla corta</span>${md(o.r || '')}</div>`);
  if (o.ej) P.push(`<div class="xex"><span class="xt">Otro ejemplo</span>${md(o.ej)}</div>`);
  return `<div class="xcard ${o.ok ? 'ok' : 'bad'}" style="--i:${o.i || 0}">${P.join('')}</div>`;
}
export function oCardFor(pi, n, mine, ok, i, compact) {
  const g = oGap(pi, n);
  return xCard({
    n: i != null ? i + 1 : null,
    i: i || 0,
    ans: g.ans.join(' / '),
    es: g.es,
    sent: oSentHtml(pi, n, ok ? String(mine).trim() : g.ans[0], ok ? 'ok' : 'fix', true),
    ok,
    mine,
    why: ok ? '' : oWhy(g, mine),
    p1: g.p1,
    p2: g.p2,
    dif: g.dif,
    r: g.r,
    tr: g.tr,
    ej: g.ej,
    compact,
  });
}
export function oMiss(key, ok) {
  if (ok) {
    if (S.omiss[key]) {
      S.omiss[key]--;
      if (S.omiss[key] <= 0) delete S.omiss[key];
    }
  } else S.omiss[key] = 2;
}
/* ---------- Open Cloze: texto completo ---------- */
export let oTimer = null;
export function startOpen(pi) {
  V.open = {
    pi,
    vals: OPEN[pi][3].map(() => ''),
    hints: new Set(),
    sel: 0,
    checked: false,
    t0: Date.now(),
    fresh: true,
  };
  clearInterval(oTimer);
  oTimer = setInterval(() => {
    const O = V.open,
      el = document.getElementById('oTimer');
    if (!O || O.checked || !el) return;
    const s = Math.round((Date.now() - O.t0) / 1000);
    el.textContent = fmtT(s);
    el.classList.toggle('late', s > 300);
  }, 1000);
}
export const METODO3 = `<details class="panel guide"><summary>Método de 3 pasos (5 minutos por texto)</summary><ol class="steps">
  <li><b>Lee todo rápido</b> (30 s): fíjate si el texto va en pasado, presente o futuro.</li>
  <li><b>En cada hueco, mira 3 palabras antes y 3 después</b> y pregúntate: ¿falta preposición, artículo, auxiliar, relativo o conector?</li>
  <li><b>Llena todo</b> y relee las oraciones completas. Nunca dejes un hueco vacío.</li></ol>
  <p class="note" style="margin-top:8px">Recuerda: <b>una sola palabra por hueco</b>. Si parece que necesitas dos, algo está mal.</p></details>`;
function viewOpen() {
  const O = V.open;
  if (!O) {
    app.innerHTML = `${topBar('Open Cloze')}<div class="stack">
      <div class="panel stack" style="gap:8px"><h3 style="font-size:18px">Escribe una palabra en cada hueco</h3><p class="muted" style="font-size:15px">Sin opciones, como en el examen. Al revisar, cada hueco te dice qué palabra del texto delataba la respuesta y por qué la tuya no funcionaba.</p><button class="btn" data-act="openRandom">Texto al azar</button></div>
      ${METODO3}
      <div class="list">${OPEN.map((p, i) => `<button class="item" data-act="openOpen" data-i="${i}"><span class="txt"><b>${esc(p[0])}</b><span>${esc(p[1])} · ${p[3].length} huecos</span></span><span class="score" style="color:${S.open[i] == null ? 'var(--muted)' : S.open[i] >= 80 ? 'var(--good)' : 'var(--near)'}">${S.open[i] == null ? 'nuevo' : S.open[i] + '%'}</span></button>`).join('')}</div></div>`;
    return;
  }
  const p = OPEN[O.pi],
    segs = p[2].split('{_}');
  let html = esc(segs[0]);
  for (let n = 0; n < p[3].length; n++) {
    const g = oGap(O.pi, n);
    let cls = '';
    if (O.checked) cls = oOk(g, O.vals[n]) ? 'good' : 'bad';
    else if (O.vals[n].trim()) cls = 'filled';
    html +=
      `<label class="slot oslot ${cls}" style="--i:${n}"><sup>${n + 1}</sup><input class="oin" data-o="${n}" value="${esc(O.vals[n])}" ${O.checked ? 'readonly' : ''} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="${n + 1 < p[3].length ? 'next' : 'done'}" aria-label="Hueco ${n + 1}"></label>` +
      esc(segs[n + 1]);
  }
  let panel = '';
  if (!O.checked) {
    const empty = O.vals.filter((v) => !v.trim()).length;
    panel = `<div class="panel ohint" id="oHint">${oHintHtml()}</div>
      <button class="btn" data-act="openCheck">Revisar${empty ? ` <span style="opacity:.75;font-weight:400">(${empty} vacíos)</span>` : ''}</button>`;
  } else {
    const res = p[3].map((g, n) => oOk(oGap(O.pi, n), O.vals[n])),
      okN = res.filter(Boolean).length,
      pct = Math.round((okN / res.length) * 100);
    const order = res.map((ok, n) => [ok, n]).sort((a, b) => a[0] - b[0]);
    panel = `<div class="panel score-panel"><div class="ringwrap">${ringSvg(pct)}<div class="ringnum" data-count="${pct}" data-suf="%">${pct}%</div></div><div><b style="font-size:18px">${okN} de ${res.length} correctas</b><p class="muted" style="font-size:14px">Tiempo: ${fmtT(O.sec)}${O.sec > 300 ? ' · más de 5 minutos' : ''}${O.hints.size ? ` · ${O.hints.size} pista${O.hints.size > 1 ? 's' : ''}` : ''}</p></div></div>
      <p class="note">Primero van los que fallaste, con la explicación completa.</p>
      <div class="xlist">${order.map(([ok, n], i) => oCardFor(O.pi, n, O.vals[n], ok, i, ok)).join('')}</div>
      <div class="row"><button class="btn" data-act="openRetry">Repetir</button><button class="btn line" data-act="openRandom">Otro texto</button><button class="btn ghost" data-act="openList">Todos</button></div>`;
  }
  app.innerHTML = `${topBar(esc(p[0]))}<div class="stack">
    <div class="row">${srcChip(p[1])}<span class="spacer"></span>${O.checked ? '' : `<span class="pill mono" id="oTimer" title="Meta: 5 minutos">${fmtT(Math.round((Date.now() - O.t0) / 1000))}</span>`}</div>
    <div class="panel${O.fresh ? ' qin' : ''}"><p class="passage">${html}</p></div>${panel}</div>`;
  O.fresh = false;
  if (O.checked) countUps(app);
}
export function oHintHtml() {
  const O = V.open,
    n = O.sel,
    g = oGap(O.pi, n);
  if (!O.hints.has(n))
    return `<div class="row"><span class="label">Hueco ${n + 1}</span><span class="spacer"></span><button class="btn line small" data-act="openHint">Ver pista</button></div><p class="note">Toca un hueco para escribir. La pista te dice qué palabra del texto delata la respuesta (y da menos XP).</p>`;
  return `<div class="row"><span class="label">Pista · hueco ${n + 1}</span></div><div class="xsent">${oSentHtml(O.pi, n, null, '', true)}</div><div class="xp hintp">${md(g.p1)}</div>`;
}
function checkOpen() {
  const O = V.open;
  if (O.checked) return;
  O.checked = true;
  O.sec = Math.round((Date.now() - O.t0) / 1000);
  clearInterval(oTimer);
  const p = OPEN[O.pi];
  let okN = 0,
    xp = 0;
  p[3].forEach((g, n) => {
    const ok = oOk(oGap(O.pi, n), O.vals[n]);
    if (ok) {
      okN++;
      xp += O.hints.has(n) ? 10 : 20;
    }
    oMiss(O.pi + ':' + n, ok);
  });
  const pct = Math.round((okN / p[3].length) * 100);
  S.open[O.pi] = Math.max(S.open[O.pi] || 0, pct);
  if (okN === p[3].length) {
    setCombo(combo + okN);
    if (combo > S.bestCombo) S.bestCombo = combo;
    xp += 40;
  } else setCombo(0);
  bulkAward(okN, p[3].length, xp);
  viewOpen();
  window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
  setTimeout(() => {
    const r = app.querySelector('.ringwrap');
    if (!r) return;
    const b = r.getBoundingClientRect();
    if (pct === 100) {
      burst(b.left + b.width / 2, b.top + b.height / 2, 140, 1.2);
    } else if (pct >= 75) burst(b.left + b.width / 2, b.top + b.height / 2, 50, 0.7);
    else fx({ t: 'bad' });
  }, 650);
}
Object.assign(ACT, {
  openOpen(d) {
    startOpen(+d.i);
    viewOpen();
    window.scrollTo(0, 0);
  },
  openRandom() {
    let i = Math.floor(Math.random() * OPEN.length);
    if (V.open && OPEN.length > 1 && i === V.open.pi) i = (i + 1) % OPEN.length;
    startOpen(i);
    viewOpen();
    window.scrollTo(0, 0);
  },
  openList() {
    clearInterval(oTimer);
    V.open = null;
    viewOpen();
  },
  openRetry() {
    startOpen(V.open.pi);
    viewOpen();
    window.scrollTo(0, 0);
  },
  openCheck() {
    checkOpen();
  },
  openHint() {
    const O = V.open;
    O.hints.add(O.sel);
    const h = document.getElementById('oHint');
    if (h) h.innerHTML = oHintHtml();
    const inp = app.querySelector(`.oin[data-o="${O.sel}"]`);
    if (inp) inp.focus({ preventScroll: true });
  },
  pqMode(d) {
    V.pqMode = d.v === 'miss' ? 'miss' : 'all';
    V.pqType = null;
    V.pq = null;
    viewPistas();
  },
  pqType(d) {
    V.pqType = d.t;
    V.pqMode = 'all';
    V.pq = null;
    location.hash = 'pistas';
  },
  pqHint() {
    V.pq.hint = true;
    viewPistas();
  },
  pqSkip() {
    answerPQ('');
  },
  pqNext() {
    V.pq = newPQ();
    viewPistas();
  },
});
Object.assign(VIEWS, { open: viewOpen });
