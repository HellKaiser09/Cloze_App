/**
 * Trampas típicas.
 */
import { award } from '../../core/progress.js';
import { VIEWS } from '../../core/registry.js';
import { V, app } from '../../core/router.js';
import { addMiss } from '../../core/srs.js';
import { S, save } from '../../core/storage.js';
import { TRAPS } from '../../data/traps.js';
import { FORM_INDEX, WORDS, answerOf } from '../../data/words.js';
import { sentenceHtml } from './gap.js';
import { esc, norm } from '../../lib/text.js';
import { countUps } from '../../ui/fx.js';
import { topBar } from '../../ui/topbar.js';

/* ---------- Trampas ---------- */
export function viewTraps() {
  const T = V.trap;
  if (!T) {
    app.innerHTML = `${topBar('Trampas típicas')}<div class="stack">
      <p class="muted">Pares que se parecen pero piden una gramática distinta. Cada trampa empieza con la regla explicada en simple.</p>
      <div class="list">${TRAPS.map((t, i) => `<button class="item" data-act="trapOpen" data-i="${i}"><span class="txt"><b class="mono">${esc(t[0])}</b><span>${t[2].length} preguntas</span></span><span class="score" style="color:${S.traps[i] == null ? 'var(--muted)' : S.traps[i] === 100 ? 'var(--good)' : 'var(--near)'}">${S.traps[i] == null ? 'nueva' : S.traps[i] + '%'}</span></button>`).join('')}</div></div>`;
    return;
  }
  const t = TRAPS[T.i];
  if (T.step === 'intro') {
    app.innerHTML = `${topBar(esc(t[0]))}<div class="stack"><div class="panel stack"><div class="label">La regla</div><p style="font-size:18px">${t[1]}</p></div><button class="btn" data-act="trapStart">Empezar práctica</button><button class="btn ghost" data-act="trapList">Ver todas las trampas</button></div>`;
    return;
  }
  if (T.step === 'end') {
    const pct = Math.round((T.ok / T.items.length) * 100);
    app.innerHTML = `${topBar(esc(t[0]))}<div class="stack"><div class="panel stack center done"><div class="big-num" style="color:${pct === 100 ? 'var(--good)' : 'var(--ink)'}" data-count="${pct}" data-suf="%">${pct}%</div><p class="muted">${T.ok} de ${T.items.length} correctas</p></div>
     <div class="panel"><div class="label" style="margin-bottom:6px">Recuerda</div><p>${t[1]}</p></div>
     <div class="row"><button class="btn" data-act="trapStart">Repetir</button>${T.i + 1 < TRAPS.length ? `<button class="btn line" data-act="trapOpen" data-i="${T.i + 1}">Siguiente trampa</button>` : ''}<button class="btn ghost" data-act="trapList">Todas</button></div></div>`;
    countUps(app);
    return;
  }
  const it = T.items[T.k],
    ans = norm(answerOf(it[0])),
    P = S.prefs,
    answered = T.res != null;
  let body = '';
  if (P.tMode === 'opts') {
    body = `<div class="opts">${it[1]
      .map((o, i) => {
        let c = '';
        if (answered) {
          if (norm(o) === ans) c = 'good';
          else if (o === T.picked) c = 'bad';
        }
        return `<button class="opt ${c}" data-act="trapPick" data-v="${esc(o)}" ${answered ? 'disabled' : ''}><kbd>${i + 1}</kbd>${esc(o)}</button>`;
      })
      .join('')}</div>`;
  } else if (!answered) {
    body = `<form class="typing" data-form="trapType"><input id="trapInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Opciones: ${esc(it[1].join(' / '))}"><button class="btn" type="submit">Revisar</button></form>`;
  }
  const fb = answered
    ? `<div class="fb ${T.res}"><div class="verdict">${T.res === 'good' ? '¡Bien visto!' : 'Cayó la trampa'}</div><div class="rule">${esc(it[2])}</div></div><button class="btn" data-act="trapNext">${T.k + 1 < T.items.length ? 'Siguiente' : 'Ver resultado'} <span class="mono" style="opacity:.7;font-size:12px">Enter</span></button>`
    : '';
  app.innerHTML = `${topBar(esc(t[0]))}<div class="stack">
    <div class="row"><div class="seg" role="group" aria-label="Forma de responder"><button data-act="pref" data-k="tMode" data-v="opts" aria-pressed="${P.tMode === 'opts'}">Opciones</button><button data-act="pref" data-k="tMode" data-v="type" aria-pressed="${P.tMode === 'type'}">Escribir</button></div><span class="spacer"></span><span class="note">${T.k + 1} / ${T.items.length}</span></div>
    <div class="bar thin"><i style="width:${(T.k / T.items.length) * 100}%"></i></div>
    <div class="panel q"><div class="sentence">${sentenceHtml(it[0], answered ? T.res : null, null, FORM_INDEX[ans] != null ? WORDS[FORM_INDEX[ans]].fam : null)}</div>${body}</div>${fb}</div>`;
  const inp = document.getElementById('trapInput');
  if (inp) inp.focus({ preventScroll: true });
}
export function answerTrap(v) {
  const T = V.trap;
  if (T.res) return;
  const it = T.items[T.k];
  T.picked = v;
  T.res = norm(v) === norm(answerOf(it[0])) ? 'good' : 'bad';
  if (T.res === 'good') T.ok++;
  const wid = FORM_INDEX[norm(answerOf(it[0]))];
  award(T.res === 'good', S.prefs.tMode === 'type' ? 15 : 10, wid != null ? wid : null);
  if (T.res !== 'good') {
    addMiss(it[0], wid, 'Trampa: ' + TRAPS[T.i][0]);
    save();
  }
  viewTraps();
}
Object.assign(VIEWS, { trampas: viewTraps });
