/**
 * Pregunta «¿de qué familia es?» (ruta oculta, se conserva por compatibilidad).
 */
import { V, app } from '../../core/router.js';
import { inPlay } from '../../core/srs.js';
import { S } from '../../core/storage.js';
import { FAM, FAM_KEYS } from '../../data/families.js';
import { WORDS } from '../../data/words.js';
import { esc, plain, shuffle } from '../../lib/text.js';
import { famChip, famStyle, famWord } from '../../ui/chips.js';
import { topBar } from '../../ui/topbar.js';

/* ---------- Familia ---------- */
export function newFamQ() {
  const fams = S.prefs.famFams.length ? S.prefs.famFams : FAM_KEYS;
  let pool = WORDS.filter((w) => fams.includes(w.fam) && inPlay(w));
  if (!pool.length) pool = WORDS.filter(inPlay);
  const w = pool[Math.floor(Math.random() * pool.length)];
  if (Math.random() < 0.65) {
    const others = shuffle(FAM_KEYS.filter((f) => f !== w.fam)).slice(0, 3);
    return { type: 'w2f', wid: w.id, opts: shuffle([w.fam, ...others]), ans: w.fam, picked: null };
  }
  const others = shuffle(WORDS.filter((x) => x.fam !== w.fam && inPlay(x)))
    .slice(0, 3)
    .map((x) => x.id);
  return { type: 'f2w', fam: w.fam, wid: w.id, opts: shuffle([w.id, ...others]), ans: w.id, picked: null };
}
export function famFilter(key) {
  const sel = S.prefs[key];
  return `<details class="panel" style="padding:12px 14px"><summary style="cursor:pointer;font-weight:700">Familias: ${sel.length ? sel.map((f) => FAM[f].n).join(', ') : 'todas'}</summary>
   <div class="chips" style="margin-top:12px"><button class="fchip" data-act="famAll" data-k="${key}" aria-pressed="${!sel.length}">Todas</button>${FAM_KEYS.map((f) => `<button class="fchip" style="${famStyle(f)}" data-act="famTog" data-k="${key}" data-f="${f}" aria-pressed="${sel.includes(f)}">${FAM[f].n}</button>`).join('')}</div></details>`;
}
export function viewFamily() {
  if (!V.fam) V.fam = newFamQ();
  const Q = V.fam,
    w = WORDS[Q.wid],
    answered = Q.picked != null;
  let prompt, optsHtml;
  if (Q.type === 'w2f') {
    prompt = `<div class="label">¿Qué función cumple?</div><div style="font-family:var(--f-mono);font-weight:700;font-size:clamp(28px,7vw,40px)">${esc(w.w)}</div>`;
    optsHtml = Q.opts
      .map((f, i) => {
        let c = '';
        if (answered) {
          if (f === Q.ans) c = 'good';
          else if (f === Q.picked) c = 'bad';
        }
        return `<button class="opt fam ${c}" style="${famStyle(f)}" data-act="famPick" data-v="${f}" ${answered ? 'disabled' : ''}><kbd>${i + 1}</kbd>${FAM[f].n}</button>`;
      })
      .join('');
  } else {
    prompt = `<div class="label">¿Cuál de estas palabras es de…</div><div class="row">${famChip(Q.fam)}</div><p class="muted">${FAM[Q.fam].d}</p>`;
    optsHtml = Q.opts
      .map((id, i) => {
        let c = '';
        if (answered) {
          if (id === Q.ans) c = 'good';
          else if (id === Q.picked) c = 'bad';
        }
        return `<button class="opt ${c}" data-act="famPick" data-v="${id}" ${answered ? 'disabled' : ''}><kbd>${i + 1}</kbd>${esc(WORDS[id].w)}</button>`;
      })
      .join('');
  }
  let fb = '';
  if (answered) {
    const ok = String(Q.picked) === String(Q.ans);
    let extra = '';
    if (Q.type === 'f2w' && !ok) {
      const pw = WORDS[Q.picked];
      extra = `<div>${famWord(pw.fam, pw.w)} es de ${famChip(pw.fam)}</div>`;
    }
    fb = `<div class="fb ${ok ? 'good' : 'bad'}"><div class="verdict">${ok ? '¡Exacto!' : 'Casi'}</div>
      <div>${famWord(w.fam, w.w)} = ${esc(w.es)} → ${famChip(w.fam)}</div>
      <div class="rule">${FAM[w.fam].d} Pregúntate: «${FAM[w.fam].q}»</div>${extra}
      <div class="note">${esc(plain(w.ex))}</div></div>
      <button class="btn" data-act="famNext">Siguiente <span class="mono" style="opacity:.7;font-size:12px">Enter</span></button>`;
  }
  app.innerHTML = `${topBar('¿De qué familia es?')}<div class="stack">${famFilter('famFams')}
    <div class="panel q">${prompt}<div class="opts">${optsHtml}</div></div>${fb}</div>`;
}
