/**
 * Llena el hueco (y «Mis errores» de conectores).
 */
import { award } from '../../core/progress.js';
import { VIEWS } from '../../core/registry.js';
import { V, app, route } from '../../core/router.js';
import { addMiss, hitMiss, inPlay } from '../../core/srs.js';
import { S, save } from '../../core/storage.js';
import { FAM_KEYS } from '../../data/families.js';
import { FORM_INDEX, SENTENCES, WORDS, parts } from '../../data/words.js';
import { famFilter } from './family.js';
import { esc, norm, pick, shuffle } from '../../lib/text.js';
import { famChip, famStyle, srcChip } from '../../ui/chips.js';
import { connCard } from '../../ui/conn-card.js';
import { topBar } from '../../ui/topbar.js';

/* ---------- Llena el hueco ---------- */
const recentS = [];
export function newGapQ() {
  if (route() === 'errores') {
    const keys = Object.keys(S.miss).filter((t) => WORDS[S.miss[t].wid]);
    if (!keys.length) return null;
    let c = keys.filter((t) => t !== recentS[recentS.length - 1]);
    if (!c.length) c = keys;
    const t = pick(c),
      m = S.miss[t];
    recentS.push(t);
    if (recentS.length > 12) recentS.shift();
    return {
      sen: { t, src: m.src || 'Mis errores', k: 'miss' },
      wid: m.wid,
      opts: shuffle([m.wid, ...distractors(m.wid, 3, true)]),
      picked: null,
      typed: null,
      res: null,
      hint: false,
    };
  }
  const fams = S.prefs.hFams.length ? S.prefs.hFams : FAM_KEYS;
  let pool = WORDS.filter((w) => fams.includes(w.fam) && inPlay(w));
  if (!pool.length) pool = WORDS.filter(inPlay);
  const weights = pool.map((w) => {
    const s = S.words[w.id];
    return 1 + (s ? s.bad * 2 + (5 - s.b) : 5);
  });
  const tot = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * tot,
    w = pool[0];
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) {
      w = pool[i];
      break;
    }
  }
  const cands = SENTENCES.filter((s) => s.wid === w.id);
  const wantFic = Math.random() < 0.5;
  let c = cands.filter((s) => (s.k === 'fic') === wantFic && !recentS.includes(s.t));
  if (!c.length) c = cands;
  const sen = pick(c);
  recentS.push(sen.t);
  if (recentS.length > 12) recentS.shift();
  return {
    sen,
    wid: w.id,
    opts: shuffle([w.id, ...distractors(w.id, 3, S.prefs.diff !== 'normal')]),
    picked: null,
    typed: null,
    res: null,
    hint: false,
  };
}
/* Fácil: opciones de otras familias. Tipo examen: palabras de significado cercano que piden OTRA gramática
   (although / despite / however), y si faltan, palabras con la misma gramática pero otro significado. */
export function distractors(wid, n, hard) {
  const w = WORDS[wid],
    ok = (x) => x.id !== wid && inPlay(x) && !x.w.includes('...'),
    out = [];
  if (!hard) {
    const usedF = new Set([w.fam]);
    for (const x of shuffle(WORDS)) {
      if (out.length >= n) break;
      if (!ok(x) || usedF.has(x.fam)) continue;
      usedF.add(x.fam);
      out.push(x.id);
    }
    return out;
  }
  const near = shuffle(WORDS.filter((x) => ok(x) && x.tg === w.tg && x.slot !== w.slot)),
    seen = new Set();
  for (const x of near) {
    if (out.length >= n) break;
    if (seen.has(x.slot)) continue;
    seen.add(x.slot);
    out.push(x.id);
  }
  for (const x of near) {
    if (out.length >= n) break;
    if (!out.includes(x.id)) out.push(x.id);
  }
  for (const x of shuffle(WORDS.filter((x) => ok(x) && x.tg !== w.tg && x.slot === w.slot))) {
    if (out.length >= n) break;
    out.push(x.id);
  }
  for (const x of shuffle(WORDS)) {
    if (out.length >= n) break;
    if (ok(x) && x.tg !== w.tg && !out.includes(x.id)) out.push(x.id);
  }
  return out;
}
export const diffSeg = () =>
  `<div class="seg" role="group" aria-label="Dificultad de las opciones"><button data-act="pref" data-k="diff" data-v="normal" aria-pressed="${S.prefs.diff === 'normal'}">Fácil</button><button data-act="pref" data-k="diff" data-v="examen" aria-pressed="${S.prefs.diff !== 'normal'}">Tipo examen</button></div>`;
export function sentenceHtml(t, res, label, fam) {
  return parts(t)
    .map((p) => {
      if (p.t) return esc(p.t);
      if (!res) return `<span class="blank">${label || '&nbsp;'}</span>`;
      return `<span class="blank ${res}" style="${fam ? famStyle(fam) : ''}">${esc(p.b)}</span>`;
    })
    .join('');
}
export function typedVerdict(input, wid) {
  const n = norm(input);
  const w = WORDS[wid];
  if (w.forms.includes(n)) return 'good';
  const other = FORM_INDEX[n];
  if (other != null && WORDS[other].fam === w.fam) return 'near';
  return 'bad';
}
export function viewGap() {
  const missMode = route() === 'errores';
  if (!V.gap) V.gap = newGapQ();
  if (!V.gap) {
    app.innerHTML = `${topBar('Mis errores')}<div class="panel stack center done"><h2>Sin errores pendientes</h2><p class="muted">Cada hueco que falles en cualquier modo se guarda aquí, y sale de la lista cuando lo aciertas dos veces.</p><button class="btn" data-act="go" data-to="examen">Ir a un texto completo</button></div>`;
    return;
  }
  const Q = V.gap,
    P = S.prefs,
    w = WORDS[Q.wid],
    answered = Q.res != null;
  const multi = parts(Q.sen.t).filter((p) => p.b).length > 1;
  let body = '';
  if (P.hMode === 'opts') {
    body = `<div class="opts">${Q.opts
      .map((id, i) => {
        let c = '';
        if (answered) {
          if (id === Q.wid) c = 'good';
          else if (id === Q.picked) c = 'bad';
        }
        return `<button class="opt ${c}" data-act="gapPick" data-v="${id}" ${answered ? 'disabled' : ''}><kbd>${i + 1}</kbd>${esc(WORDS[id].w)}</button>`;
      })
      .join('')}</div>`;
  } else if (!answered) {
    body = `<form class="typing" data-form="gapType"><input id="gapInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${multi ? 'Escribe las dos partes' : 'Escribe el conector'}"><button class="btn" type="submit">Revisar</button></form>
      ${
        Q.hint
          ? `<div class="hint">Empieza con <b class="mono">${esc(w.w[0])}</b> · tiene ${
              w.w
                .split(' / ')[0]
                .replace(/\.\.\./g, ' ')
                .trim()
                .split(/\s+/).length
            } palabra(s) · significa «${esc(w.es)}»</div>`
          : `<button class="btn line small" data-act="gapHint" style="align-self:flex-start">Ver pista</button>`
      }`;
  }
  let fb = '';
  if (answered) {
    fb = `<div class="xlist">${connCard(Q.wid, Q.sen.t, P.hMode === 'opts' ? Q.picked : null, P.hMode === 'type' ? Q.typed : null, Q.res === 'good', 0, false)}</div>${Q.res === 'near' ? `<p class="note">Escribiste una palabra de la misma familia: en el examen revisa la gramática de cada una.</p>` : ''}
      <button class="btn" data-act="gapNext">Siguiente <span class="mono" style="opacity:.7;font-size:12px">Enter</span></button>`;
  }
  app.innerHTML = `${topBar(missMode ? 'Mis errores' : 'Llena el hueco')}
   <div class="stack">
    <div class="row"><div class="seg" role="group" aria-label="Forma de responder"><button data-act="pref" data-k="hMode" data-v="opts" aria-pressed="${P.hMode === 'opts'}">Opciones</button><button data-act="pref" data-k="hMode" data-v="type" aria-pressed="${P.hMode === 'type'}">Escribir</button></div>${!missMode && P.hMode === 'opts' ? diffSeg() : ''}</div>
    ${missMode ? `<p class="note">${Object.keys(S.miss).length} huecos pendientes. Cada uno sale de la lista al acertarlo dos veces.</p>` : famFilter('hFams')}
    <div class="panel q">
      <div class="head">${srcChip(Q.sen.src)}${answered ? famChip(w.fam) : ''}</div>
      <div class="sentence">${sentenceHtml(Q.sen.t, answered ? Q.res : null, null, w.fam)}</div>
      ${body}
    </div>${fb}
   </div>`;
  const inp = document.getElementById('gapInput');
  if (inp) inp.focus({ preventScroll: true });
}
export function answerGap(picked, typed) {
  const Q = V.gap;
  if (Q.res) return;
  if (typed != null) {
    Q.typed = typed;
    Q.res = typedVerdict(typed, Q.wid);
    award(Q.res !== 'bad', Q.res === 'good' ? 15 : 8, Q.wid);
  } else {
    Q.picked = picked;
    Q.res = picked === Q.wid ? 'good' : 'bad';
    award(Q.res === 'good', 10, Q.wid);
  }
  if (Q.res === 'good') hitMiss(Q.sen.t);
  else addMiss(Q.sen.t, Q.wid, Q.sen.src);
  save();
  viewGap();
}
Object.assign(VIEWS, { hueco: viewGap, errores: viewGap });
