/**
 * Simulador y práctica por sección o por tema.
 */
import { todayKey } from '../../core/dates.js';
import { award, bulkAward } from '../../core/progress.js';
import { ACT, VIEWS } from '../../core/registry.js';
import { V, app, route } from '../../core/router.js';
import { audioOK, canPlay, speak, speechStop } from '../../core/speech.js';
import { S, save } from '../../core/storage.js';
import { DLG } from '../../data/bank-dlg.js';
import { GV } from '../../data/bank-gv.js';
import { LIS } from '../../data/bank-lis.js';
import { OPEN } from '../../data/cloze-texts.js';
import { GUIDE } from '../../data/guide.js';
import { oCardFor, oGap, oMiss, oOk, xCard } from '../cloze/open.js';
import { HUB } from '../hubs/hubs.js';
import { SEC, SEC_ORDER } from './sections.js';
import { fmtMin, fmtT } from '../../lib/format.js';
import { esc, md, shuffle } from '../../lib/text.js';
import { srcChip } from '../../ui/chips.js';
import { burst, countUps, fx, setBusy } from '../../ui/fx.js';
import { ringSvg } from '../../ui/ring.js';
import { topBar } from '../../ui/topbar.js';

function mkItems(key, n) {
  const idx = (len) => shuffle([...Array(len).keys()]).slice(0, n);
  if (key === 'gv') return idx(GV.length).map((i) => ({ k: 'gv', i, perm: shuffle([0, 1, 2, 3]) }));
  if (key === 'dlg') return idx(DLG.length).map((i) => ({ k: 'dlg', i, perm: shuffle([0, 1, 2]) }));
  if (key === 'lis')
    return idx(LIS.length).map((i) => ({
      k: 'lis',
      i,
      perms: LIS[i][3].map((q) => shuffle(q[1].map((_, j) => j))),
    }));
  return [{ k: 'cloze', pi: Math.floor(Math.random() * OPEN.length) }];
}
export let mxT = null;
export function startMx(kind) {
  speechStop();
  clearInterval(mxT);
  const plan =
    kind === 'full'
      ? [
          ['gv', 10],
          ['dlg', 10],
          ['cloze', 1],
          ['lis', 15],
        ]
      : kind === 'quick'
        ? [
            ['gv', 5],
            ['dlg', 5],
            ['cloze', 1],
            ['lis', 4],
          ]
        : [[kind, kind === 'lis' ? 5 : kind === 'cloze' ? 1 : 10]];
  const mode = kind === 'full' || kind === 'quick' ? 'mock' : 'practice';
  V.mx = {
    kind,
    mode,
    secs: plan.map(([key, n]) => ({ key, items: mkItems(key, n) })),
    si: 0,
    qi: 0,
    phase: mode === 'mock' ? 'intro' : 'q',
    ans: {},
    fb: false,
    deadline: 0,
    plays: {},
    playing: false,
    cur: null,
    timed: mode === 'mock' || S.prefs.mxTimed !== '0',
    t0: Date.now(),
  };
  if (mode !== 'mock') mxBegin();
}
const mxSec = () => V.mx.secs[V.mx.si];
const mxItem = () => mxSec().items[V.mx.qi];
const mxKey = () => V.mx.si + ':' + V.mx.qi;
export function mxBegin() {
  const M = V.mx,
    it = mxItem();
  M.phase = 'q';
  M.fb = false;
  M.cur =
    it.k === 'lis' ? LIS[it.i][3].map(() => null) : it.k === 'cloze' ? OPEN[it.pi][3].map(() => '') : null;
  M.fresh = true;
  mxArm();
}
function mxArm() {
  const M = V.mx;
  clearInterval(mxT);
  M.deadline = 0;
  if (!M.timed) return;
  M.per = SEC[mxSec().key].per;
  M.deadline = Date.now() + M.per * 1000;
  mxT = setInterval(mxTick, 250);
}
function mxTick() {
  const M = V.mx;
  if (!M || !M.deadline || route() !== 'simulador') {
    clearInterval(mxT);
    return;
  }
  const left = Math.max(0, M.deadline - Date.now()),
    s = Math.ceil(left / 1000);
  const el = document.getElementById('mxTimer');
  if (el) {
    el.textContent = fmtT(s);
    el.classList.toggle('late', s <= 10);
  }
  const bar = document.getElementById('mxBar');
  if (bar) bar.style.transform = `scaleX(${left / (M.per * 1000)})`;
  if (left <= 0) {
    clearInterval(mxT);
    mxSubmit(true);
  }
}
function mxSubmit(timeout) {
  const M = V.mx;
  if (!M || M.phase !== 'q' || M.fb) return;
  clearInterval(mxT);
  M.deadline = 0;
  speechStop();
  M.playing = false;
  const it = mxItem(),
    key = mxKey();
  if (it.k === 'gv' || it.k === 'dlg') M.ans[key] = M.cur == null ? -1 : M.cur;
  else M.ans[key] = M.cur.slice();
  M.timeout = !!timeout;
  if (M.mode === 'practice') {
    const [ok, tot] = mxScoreItem(it, M.ans[key]);
    if (it.k === 'cloze') {
      OPEN[it.pi][3].forEach((g, n) => oMiss(it.pi + ':' + n, oOk(oGap(it.pi, n), M.ans[key][n])));
      bulkAward(ok, tot, ok * 20);
    } else if (tot === 1) award(ok === 1, 15, null);
    else {
      bulkAward(ok, tot, ok * 15);
      fx({ t: ok === tot ? 'good' : 'bad' });
    }
    M.fb = true;
    viewSim();
  } else mxNext();
}
function mxScoreItem(it, a) {
  if (it.k === 'gv') return [a === GV[it.i][2] ? 1 : 0, 1];
  if (it.k === 'dlg') return [a === DLG[it.i][3] ? 1 : 0, 1];
  if (it.k === 'lis') {
    const qs = LIS[it.i][3];
    return [qs.filter((q, n) => a[n] === q[2]).length, qs.length];
  }
  const gs = OPEN[it.pi][3];
  return [gs.filter((g, n) => oOk(oGap(it.pi, n), a[n])).length, gs.length];
}
function mxNext() {
  const M = V.mx;
  M.fb = false;
  M.cur = null;
  if (M.qi + 1 < mxSec().items.length) {
    M.qi++;
    mxBegin();
  } else if (M.si + 1 < M.secs.length) {
    M.si++;
    M.qi = 0;
    M.phase = 'intro';
  } else {
    mxFinish();
  }
  viewSim();
  window.scrollTo(0, 0);
}
function mxFinish() {
  const M = V.mx;
  M.phase = 'done';
  clearInterval(mxT);
  speechStop();
  const res = {};
  let okAll = 0,
    totAll = 0;
  M.secs.forEach((sec, si) => {
    let ok = 0,
      tot = 0;
    sec.items.forEach((it, qi) => {
      const a = M.ans[si + ':' + qi];
      const [o, t] =
        a === undefined
          ? [0, it.k === 'lis' ? LIS[it.i][3].length : it.k === 'cloze' ? OPEN[it.pi][3].length : 1]
          : mxScoreItem(it, a);
      ok += o;
      tot += t;
    });
    res[sec.key] = [ok, tot];
    okAll += ok;
    totAll += tot;
  });
  M.res = res;
  M.sec = Math.round((Date.now() - M.t0) / 1000);
  if (M.topic) {
    const r = res[M.secs[0].key];
    S.topics[M.topic] = Math.max(S.topics[M.topic] || 0, r[1] ? Math.round((r[0] / r[1]) * 100) : 0);
  }
  if (M.mode === 'mock') {
    M.secs.forEach((sec, si) =>
      sec.items.forEach((it, qi) => {
        if (it.k === 'cloze') {
          const a = M.ans[si + ':' + qi] || [];
          OPEN[it.pi][3].forEach((g, n) => oMiss(it.pi + ':' + n, oOk(oGap(it.pi, n), a[n])));
        }
      }),
    );
    S.mocks.push({ d: todayKey(), kind: M.kind, res, sec: M.sec });
    if (S.mocks.length > 30) S.mocks.shift();
    bulkAward(okAll, totAll, okAll * 12);
  } else save();
}
/* ---- Tarjetas de explicación ---- */
function gvCard(it, a, i) {
  const g = GV[it.i],
    ok = a === g[2],
    sent = md(g[0]).replace('___', `<span class="ofill ${ok ? 'ok' : 'fix'}">${esc(g[1][g[2]])}</span>`);
  return xCard({
    n: i + 1,
    i,
    ans: g[1][g[2]],
    es: '',
    sent,
    ok,
    mine: a < 0 ? 'sin responder' : g[1][a],
    why:
      a < 0
        ? 'Se acabó el tiempo. En el examen, si dudas, elige la que mejor encaje y sigue.'
        : '**Ojo:** ' + g[5],
    p1: g[3],
    r: g[4],
  });
}
function dlgHtml(d, mark) {
  return `<div class="chat">${d[0]
    .map(([s, t]) => {
      let h = esc(t);
      if (mark) {
        const k = esc(d[4]),
          j = h.toLowerCase().indexOf(k.toLowerCase());
        if (j >= 0)
          h =
            h.slice(0, j) +
            `<mark class="clue">` +
            h.slice(j, j + k.length) +
            `</mark>` +
            h.slice(j + k.length);
      }
      return `<div class="bub ${s === 'B' ? 'b' : 'a'}"><span class="who">${s}</span>${h}</div>`;
    })
    .join('')}</div>`;
}
function dlgCard(it, a, i) {
  const d = DLG[it.i],
    ok = a === d[3];
  return xCard({
    n: i + 1,
    i,
    ans: d[2][d[3]],
    es: '',
    sent: dlgHtml(d, true),
    ok,
    mine: a < 0 ? 'sin responder' : d[2][a],
    why: a < 0 ? 'Se acabó el tiempo.' : `La clave es **${d[4]}**, que significa «${d[5]}».`,
    p1: `**${d[4]}** = ${d[5]}. Por eso la respuesta es: *${d[2][d[3]]}*`,
    r: `**${d[4]}** → ${d[5]}`,
  });
}
function lisTranscript(L, qs) {
  let h = L[2].map(([s, t]) => `<div class="bub ${s === 'B' ? 'b' : 'a'}">${esc(t)}</div>`).join('');
  (qs || []).forEach((q) => {
    const k = esc(q[4]);
    const j = h.indexOf(k);
    if (j >= 0) h = h.slice(0, j) + `<mark class="clue">` + k + `</mark>` + h.slice(j + k.length);
  });
  return `<details class="panel transcript" open><summary>Transcripción</summary><div class="chat">${h}</div></details>`;
}
function lisCards(it, a, base) {
  const L = LIS[it.i];
  return L[3]
    .map((q, n) => {
      const ok = a[n] === q[2];
      return xCard({
        n: base != null ? base + n + 1 : n + 1,
        i: n,
        ans: q[1][q[2]],
        es: '',
        sent: `<b>${esc(q[0])}</b>`,
        ok,
        mine: a[n] == null ? 'sin responder' : q[1][a[n]],
        why: a[n] == null ? 'No respondiste.' : 'La respuesta está en otra parte del audio.',
        p1: q[3],
        r: 'Lee las preguntas antes de escuchar y espera las palabras clave.',
      });
    })
    .join('');
}
export function viewSim() {
  const M = V.mx;
  if (!M) return simMenu();
  if (M.phase === 'intro') {
    const sec = mxSec(),
      S0 = SEC[sec.key],
      n = sec.items.length;
    app.innerHTML = `${topBar('Simulacro')}<div class="stack">
      <div class="panel sec-intro qin"><div class="label">Sección ${M.si + 1} de ${M.secs.length}</div><div class="secnum">${M.si + 1}</div><h2>${S0.n}</h2>
      <p class="muted">${n} ${S0.desc}</p><div class="xp hintp">${S0.tip}</div>
      ${sec.key === 'lis' && !audioOK() ? `<p class="note" style="color:var(--bad)">Tu dispositivo no tiene una voz en inglés instalada: en el listening verás el texto en lugar del audio.</p>` : ''}
      <button class="btn" data-act="mxStart">Empezar sección</button></div>
      <div class="secsteps">${M.secs.map((s, i) => `<span class="${i < M.si ? 'done' : i === M.si ? 'now' : ''}">${SEC[s.key].n}</span>`).join('')}</div></div>`;
    return;
  }
  if (M.phase === 'done') return simResults();
  const it = mxItem(),
    sec = mxSec(),
    key = mxKey(),
    fbk = M.fb,
    a = M.ans[key];
  const head = `${topBar(SEC[sec.key].n)}<div class="stack">
    <div class="row"><span class="pill">${it.k === 'cloze' ? 'Texto' : (it.k === 'lis' ? 'Audio ' : '') + (M.qi + 1) + ' / ' + sec.items.length}</span>${M.mode === 'mock' ? `<span class="pill">Sección ${M.si + 1}/${M.secs.length}</span>` : ''}<span class="spacer"></span>${M.timed && !fbk ? `<span class="pill mono" id="mxTimer">${fmtT(Math.ceil(Math.max(0, M.deadline - Date.now()) / 1000))}</span>` : ''}</div>
    ${M.timed && !fbk ? `<div class="tbar"><i id="mxBar" style="transform:scaleX(${M.deadline ? Math.max(0, M.deadline - Date.now()) / (M.per * 1000) : 1})"></i></div>` : ''}`;
  let body = '';
  if (it.k === 'gv') {
    const g = GV[it.i];
    body = `<div class="panel q${M.fresh ? ' qin' : ''}"><div class="sentence">${md(g[0]).replace('___', fbk ? `<span class="blank ${a === g[2] ? 'good' : 'bad'}">${esc(g[1][g[2]])}</span>` : `<span class="blank">&nbsp;</span>`)}</div>
      <div class="opts">${it.perm
        .map((o, k) => {
          let c = '';
          if (fbk) {
            if (o === g[2]) c = 'good';
            else if (o === a) c = 'bad';
          }
          return `<button class="opt ${c}" data-act="mxPick" data-v="${o}" ${fbk ? 'disabled' : ''}><kbd>${k + 1}</kbd>${esc(g[1][o])}</button>`;
        })
        .join('')}</div></div>
      ${fbk ? `<div class="xlist">${gvCard(it, a, M.qi)}</div>` : ''}`;
  } else if (it.k === 'dlg') {
    const d = DLG[it.i];
    body = `<div class="panel q${M.fresh ? ' qin' : ''}">${dlgHtml(d, fbk)}<div class="row">${canPlay(d[0]) ? `<button class="btn line small" data-act="mxSay">▶ Escuchar</button>` : ''}</div><div class="label" style="font-size:14px">${esc(d[1])}</div>
      <div class="opts one">${it.perm
        .map((o, k) => {
          let c = '';
          if (fbk) {
            if (o === d[3]) c = 'good';
            else if (o === a) c = 'bad';
          }
          return `<button class="opt sans ${c}" data-act="mxPick" data-v="${o}" ${fbk ? 'disabled' : ''}><kbd>${k + 1}</kbd>${esc(d[2][o])}</button>`;
        })
        .join('')}</div></div>
      ${fbk ? `<div class="xlist">${dlgCard(it, a, M.qi)}</div>` : ''}`;
  } else if (it.k === 'lis') {
    const L = LIS[it.i],
      left = 2 - (M.plays[key] || 0),
      cur = fbk ? a : M.cur;
    const player = canPlay(L[2])
      ? `<div class="player${M.playing ? ' playing' : ''}"><button class="playbtn" data-act="mxPlay" ${left <= 0 || M.playing || fbk ? 'disabled' : ''} aria-label="Reproducir audio">${M.playing ? '' : '▶'}</button><div class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="pinfo"><b>${M.playing ? 'Escuchando…' : left > 0 ? 'Toca para escuchar' : 'Ya no quedan escuchas'}</b><span class="note">${fbk ? '' : `Puedes escucharlo ${left} ${left === 1 ? 'vez' : 'veces'} más`}</span></div></div>
      <div class="row"><span class="note">Velocidad</span><div class="seg"><button data-act="pref" data-k="ttsRate" data-v="0.95" aria-pressed="${(S.prefs.ttsRate || '0.95') === '0.95'}">Normal</button><button data-act="pref" data-k="ttsRate" data-v="0.8" aria-pressed="${S.prefs.ttsRate === '0.8'}">Lenta</button></div></div>`
      : `<p class="note" style="color:var(--bad)">Tu dispositivo no tiene una voz en inglés instalada, así que aquí lees el texto.</p><div class="chat">${L[2].map(([s, t]) => `<div class="bub ${s === 'B' ? 'b' : 'a'}">${esc(t)}</div>`).join('')}</div>`;
    body = `<div class="panel q${M.fresh ? ' qin' : ''}"><div class="head">${srcChip(L[1])}</div>${player}
      ${L[3]
        .map(
          (q, n) =>
            `<div class="lq"><div class="label" style="font-size:14px">${L[3].length > 1 ? n + 1 + '. ' : ''}${esc(q[0])}</div><div class="opts one">${it.perms[
              n
            ]
              .map((o, k) => {
                let c = '';
                if (fbk) {
                  if (o === q[2]) c = 'good';
                  else if (o === cur[n]) c = 'bad';
                } else if (cur[n] === o) c = 'picked';
                return `<button class="opt sans ${c}" data-act="mxLis" data-q="${n}" data-v="${o}" ${fbk ? 'disabled' : ''}>${esc(q[1][o])}</button>`;
              })
              .join('')}</div></div>`,
        )
        .join('')}</div>
      ${fbk ? lisTranscript(L, L[3]) + `<div class="xlist">${lisCards(it, a)}</div>` : `<button class="btn" data-act="mxSubmit" ${cur.some((x) => x == null) ? 'disabled' : ''}>${M.mode === 'mock' ? 'Siguiente' : 'Revisar'}</button>`}`;
  } else {
    const p = OPEN[it.pi],
      segs = p[2].split('{_}'),
      vals = fbk ? a : M.cur;
    let html = esc(segs[0]);
    for (let n = 0; n < p[3].length; n++) {
      let cls = '';
      if (fbk) cls = oOk(oGap(it.pi, n), vals[n]) ? 'good' : 'bad';
      else if (vals[n].trim()) cls = 'filled';
      html +=
        `<label class="slot oslot ${cls}" style="--i:${n}"><sup>${n + 1}</sup><input class="cin" data-c="${n}" value="${esc(vals[n])}" ${fbk ? 'readonly' : ''} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="${n + 1 < p[3].length ? 'next' : 'done'}" aria-label="Hueco ${n + 1}"></label>` +
        esc(segs[n + 1]);
    }
    body = `<div class="panel${M.fresh ? ' qin' : ''}"><div class="head" style="margin-bottom:8px">${srcChip(p[1])}</div><p class="passage">${html}</p></div>
      ${fbk ? `<div class="xlist">${p[3].map((g, n) => oCardFor(it.pi, n, a[n], oOk(oGap(it.pi, n), a[n]), n, oOk(oGap(it.pi, n), a[n]))).join('')}</div>` : `<button class="btn" data-act="mxSubmit">${M.mode === 'mock' ? 'Terminar texto' : 'Revisar'}</button>`}`;
  }
  const foot = fbk
    ? `${M.timeout ? `<p class="note" style="color:var(--bad)">Se acabó el tiempo.</p>` : ''}<button class="btn" data-act="mxNext">${M.qi + 1 < sec.items.length || M.si + 1 < M.secs.length ? 'Siguiente' : 'Ver resultado'} <span class="mono" style="opacity:.7;font-size:12px">Enter</span></button>`
    : '';
  app.innerHTML = head + body + foot + `</div>`;
  M.fresh = false;
}
function simMenu() {
  const last = S.mocks.length ? S.mocks[S.mocks.length - 1] : null;
  const pct = (r) => (r && r[1] ? Math.round((r[0] / r[1]) * 100) : 0);
  app.innerHTML = `${topBar('Simulador del examen')}<div class="stack">
    <div class="panel stack" style="gap:10px"><h3 style="font-size:18px">Así es tu examen</h3>
      <div class="examtbl">${SEC_ORDER.map((k, i) => `<div class="erow" style="--i:${i}"><span class="eno">${i + 1}</span><div><b>${SEC[k].n}</b><span class="note">${k === 'gv' ? '10 ' : k === 'dlg' ? '10 ' : k === 'cloze' ? '1 ' : '~15 '}${SEC[k].desc}</span></div></div>`).join('')}</div></div>
    <button class="mode wide primary" data-act="mxGo" data-k="full"><div class="scene sc-sim" aria-hidden="true"><i class="clock"></i><span>G</span><span>D</span><span>C</span><span>L</span></div><span class="txt"><h3>Simulacro completo</h3><p>Las 4 secciones con los tiempos reales. Unos ${fmtMin(10 * 40 + 10 * 60 + 300 + 15 * 180)} minutos.</p></span></button>
    <button class="mode wide" data-act="mxGo" data-k="quick"><div class="scene sc-sim" aria-hidden="true"><i class="clock"></i><span>G</span><span>D</span><span>C</span><span>L</span></div><span class="txt"><h3>Simulacro rápido</h3><p>Las 4 secciones en versión corta: unos ${fmtMin(5 * 40 + 5 * 60 + 300 + 4 * 180)} minutos. Bueno para el camión.</p></span></button>
    ${
      last
        ? `<div class="panel stack" style="gap:8px"><div class="row"><h3 style="font-size:16px">Último simulacro</h3><span class="spacer"></span><span class="note">${esc(last.d)} · ${last.kind === 'full' ? 'completo' : 'rápido'}</span></div>${SEC_ORDER.filter(
            (k) => last.res[k],
          )
            .map(
              (k) =>
                `<div class="famrow" style="--h:220"><span class="name" style="color:var(--ink);font-family:var(--f-body)">${SEC[k].n.split(' ')[0]}</span><div class="bar"><i style="width:${pct(last.res[k])}%"></i></div><span class="score">${pct(last.res[k])}%</span></div>`,
            )
            .join('')}</div>`
        : ''
    }
    <p class="note">Para practicar una sola sección o estudiar sus fichas, entra a la sección desde el inicio.</p>
    ${audioOK() ? '' : `<p class="note" style="color:var(--bad)">Este dispositivo no tiene una voz en inglés instalada: el listening mostrará el texto. En Android, instala «Google Text-to-Speech» con inglés; en iPhone ya viene incluida.</p>`}
  </div>`;
}
function simResults() {
  const M = V.mx,
    R = M.res,
    keys = M.secs.map((s) => s.key);
  const pcts = keys.map((k) => (R[k][1] ? Math.round((R[k][0] / R[k][1]) * 100) : 0)),
    overall = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
  const weak = keys[pcts.indexOf(Math.min(...pcts))];
  const review = M.secs
    .map((sec, si) => {
      let cards = '',
        wrong = 0;
      sec.items.forEach((it, qi) => {
        const a = M.ans[si + ':' + qi];
        const fill =
          a === undefined
            ? it.k === 'lis'
              ? LIS[it.i][3].map(() => null)
              : it.k === 'cloze'
                ? OPEN[it.pi][3].map(() => '')
                : -1
            : a;
        const [o, t] = mxScoreItem(it, fill);
        if (o === t) return;
        wrong += t - o;
        if (it.k === 'gv') cards += gvCard(it, fill, qi);
        else if (it.k === 'dlg') cards += dlgCard(it, fill, qi);
        else if (it.k === 'lis') cards += lisTranscript(LIS[it.i], LIS[it.i][3]) + lisCards(it, fill);
        else
          cards += OPEN[it.pi][3]
            .map((g, n) => (oOk(oGap(it.pi, n), fill[n]) ? '' : oCardFor(it.pi, n, fill[n], false, n)))
            .join('');
      });
      return wrong
        ? `<details class="panel acc"><summary>${SEC[sec.key].n} · ${wrong} por repasar</summary><div class="acc-body xlist" style="margin-top:12px">${cards}</div></details>`
        : `<div class="panel"><b>${SEC[sec.key].n}</b> <span class="muted">· todo correcto</span></div>`;
    })
    .join('');
  app.innerHTML = `${topBar(M.mode === 'mock' ? 'Resultado del simulacro' : 'Resultado')}<div class="stack">
    <div class="panel score-panel qin"><div class="ringwrap">${ringSvg(overall)}<div class="ringnum" data-count="${overall}" data-suf="%">${overall}%</div></div><div><b style="font-size:18px">${M.mode === 'mock' ? 'Promedio de las secciones' : M.topic ? esc(GUIDE.find((x) => x.id === M.topic).t) : SEC[keys[0]].n}</b><p class="muted" style="font-size:14px">Tiempo total: ${fmtT(M.sec)}</p></div></div>
    ${
      keys.length > 1
        ? `<div class="panel stack" style="gap:10px">${keys.map((k, i) => `<div class="famrow" style="--h:220"><span class="name" style="color:var(--ink);font-family:var(--f-body)">${SEC[k].n}</span><div class="bar"><i style="width:${pcts[i]}%;background:${pcts[i] >= 80 ? 'var(--good)' : pcts[i] >= 60 ? 'var(--xp)' : 'var(--bad)'}"></i></div><span class="score">${R[k][0]}/${R[k][1]}</span></div>`).join('')}
      <p class="note">Tu sección más débil fue <b>${SEC[weak].n}</b>. <button class="mprac" data-act="mxGo" data-k="${weak}">Practicarla</button></p></div>`
        : ''
    }
    <h3 style="font-size:18px">Para repasar</h3>${review}
    ${M.topic ? `<div class="row"><button class="btn" data-act="gdPractice" data-id="${M.topic}">Otra vez</button><button class="btn line" data-act="gdOpen" data-id="${M.topic}">Volver a la ficha</button></div>` : M.mode === 'practice' ? `<div class="row"><button class="btn" data-act="mxGo" data-k="${M.kind}">Otra vez</button><button class="btn ghost" data-act="go" data-to="s-${M.secs[0].key}">Volver a ${HUB[M.secs[0].key].s}</button></div>` : `<div class="row"><button class="btn" data-act="mxGo" data-k="${M.kind}">Otra vez</button><button class="btn ghost" data-act="mxMenu">Menú del simulador</button></div>`}</div>`;
  countUps(app);
  if (overall >= 85) setTimeout(() => burst(innerWidth / 2, innerHeight * 0.3, 120), 600);
}
Object.assign(ACT, {
  mxGo(d) {
    startMx(d.k);
    viewSim();
    window.scrollTo(0, 0);
  },
  mxMenu() {
    speechStop();
    clearInterval(mxT);
    V.mx = null;
    viewSim();
  },
  mxStart() {
    mxBegin();
    viewSim();
    window.scrollTo(0, 0);
  },
  mxPick(d, b) {
    const M = V.mx;
    if (M.fb) return;
    M.cur = +d.v;
    if (M.mode === 'mock') {
      b.classList.add('picked');
      setBusy(true);
      setTimeout(() => {
        setBusy(false);
        mxSubmit(false);
      }, 220);
    } else mxSubmit(false);
  },
  mxLis(d) {
    const M = V.mx;
    if (M.fb) return;
    M.cur[+d.q] = +d.v;
    viewSim();
  },
  mxSubmit() {
    mxSubmit(false);
  },
  mxNext() {
    mxNext();
  },
  mxSay() {
    const it = mxItem();
    speak(DLG[it.i][0]);
  },
  mxPlay() {
    const M = V.mx,
      key = mxKey(),
      it = mxItem();
    if ((M.plays[key] || 0) >= 2 || M.playing) return;
    M.plays[key] = (M.plays[key] || 0) + 1;
    M.playing = true;
    viewSim();
    speak(LIS[it.i][2], () => {
      if (V.mx !== M || mxKey() !== key) return;
      M.playing = false;
      if (route() === 'simulador' && !M.fb) viewSim();
    });
  },
});
Object.assign(VIEWS, { simulador: viewSim });
