/**
 * Tarjetas de conectores con repaso espaciado.
 */
import { today, todayKey } from '../../core/dates.js';
import { award } from '../../core/progress.js';
import { VIEWS } from '../../core/registry.js';
import { V, app } from '../../core/router.js';
import { INTERVALS, dueList, isSeen, newLeft, unseen, ws } from '../../core/srs.js';
import { S } from '../../core/storage.js';
import { WORDS } from '../../data/words.js';
import { esc, norm, plain, shuffle } from '../../lib/text.js';
import { famChip, famStyle } from '../../ui/chips.js';
import { topBar } from '../../ui/topbar.js';

/* ---------- Tarjetas ---------- */
export function buildCardQueue(extra) {
  let q = shuffle(dueList()).map((w) => w.id);
  if (extra) {
    q = shuffle(WORDS.filter((w) => isSeen(w.id)))
      .slice(0, 10)
      .map((w) => w.id);
    if (!q.length)
      q = shuffle(WORDS)
        .slice(0, 10)
        .map((w) => w.id);
  } else {
    const nn = unseen()
      .slice(0, newLeft())
      .map((w) => w.id);
    q = q.concat(nn);
  }
  return q;
}
export function viewCards() {
  if (!V.cards) V.cards = { q: buildCardQueue(false), flipped: false, done: 0, typed: null };
  const C = V.cards,
    P = S.prefs;
  const head = `${topBar('Tarjetas')}
   <div class="row" style="margin-bottom:14px">
     <div class="seg" role="group" aria-label="Dirección"><button data-act="pref" data-k="fDir" data-v="en" aria-pressed="${P.fDir === 'en'}">Inglés → Español</button><button data-act="pref" data-k="fDir" data-v="es" aria-pressed="${P.fDir === 'es'}">Español → Inglés</button></div>
     <div class="seg" role="group" aria-label="Forma de responder"><button data-act="pref" data-k="fMode" data-v="flip" aria-pressed="${P.fMode === 'flip'}">Voltear</button><button data-act="pref" data-k="fMode" data-v="type" aria-pressed="${P.fMode === 'type'}">Escribir</button></div>
   </div>`;
  if (!C.q.length) {
    app.innerHTML =
      head +
      `<div class="panel stack center done"><h2>¡Listo por hoy!</h2><p class="muted">Repasaste ${C.done} tarjeta${C.done === 1 ? '' : 's'}. Las que fallaste volverán pronto; las que sabías, en unos días.</p><div class="row" style="justify-content:center"><button class="btn" data-act="cardsExtra">Repasar 10 extra</button><button class="btn ghost" data-act="go" data-to="hueco">Ir a Llena el hueco</button></div></div>`;
    return;
  }
  const w = WORDS[C.q[0]],
    s = ws(w.id),
    isNew = !(s.b > 0);
  const front =
    P.fDir === 'en'
      ? `<div class="big fw" style="${famStyle(w.fam)}">${esc(w.w)}</div>`
      : `<div class="big">${esc(w.es)}</div>`;
  const exHtml = esc(w.ex).replace(/\{([^}]+)\}/g, '<mark>$1</mark>');
  const back = `<div class="row">${famChip(w.fam)}<span class="spacer"></span>${w.c1 ? `<span class="chip src">Extra C1</span>` : ''}<span class="note">caja ${s.b}/5</span></div>
     <div><div class="label">${P.fDir === 'en' ? 'Significa' : 'En inglés'}</div><div style="font-size:30px;line-height:1.15;${P.fDir === 'en' ? 'font-family:var(--f-display);font-weight:800' : famStyle(w.fam)}" class="${P.fDir === 'en' ? '' : 'fw'}">${esc(P.fDir === 'en' ? w.es : w.w)}</div></div>
     <div class="rule">${esc(w.g)}</div>
     <div class="ex">${exHtml}</div>
     <div class="note">${esc(plain(w.f))} <i>(${esc(w.fs)})</i></div>`;
  let typingHtml = '';
  if (P.fMode === 'type' && !C.revealed) {
    typingHtml = `<form class="typing" data-form="cardType"><input id="cardInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${P.fDir === 'en' ? 'Escribe el significado en español' : 'Escribe la palabra en inglés'}"><button class="btn" type="submit">Revisar</button></form>`;
  }
  let typedFb = '';
  if (C.typed) {
    typedFb = `<div class="fb ${C.typed.ok ? 'good' : 'bad'}"><div class="verdict">${C.typed.ok ? '¡Correcto!' : 'No exactamente'}</div><div>Escribiste: <span class="w">${esc(C.typed.v || '(vacío)')}</span></div></div>`;
  }
  app.innerHTML =
    head +
    `<div class="stack">
    <div class="row"><span class="note">${C.q.length} en la fila${isNew ? ' · palabra nueva' : ''}</span><span class="spacer"></span><span class="note">Hechas hoy: ${C.done}</span></div>
    <div class="flipwrap${C.deal ? ' deal' : ''}"><div class="flip ${C.flipped && !C.anim ? 'on' : ''}" data-act="${P.fMode === 'flip' || C.revealed ? 'flip' : ''}" role="button" tabindex="0" aria-label="Voltear tarjeta">
      <div class="face front">${front}<div class="tap">${P.fMode === 'flip' ? 'Toca para voltear' : 'Escribe tu respuesta abajo'}</div></div>
      <div class="face back">${back}<div class="tap" style="margin-top:auto">Toca para voltear de nuevo</div></div>
    </div></div>
    ${typingHtml}${typedFb}
    ${
      C.revealed
        ? `<div class="grade" role="group" aria-label="¿Qué tan bien la sabías?">
      <button class="g1" data-act="grade" data-g="1">Otra vez<small>vuelve en un rato</small></button>
      <button class="g2" data-act="grade" data-g="2">Difícil<small>mañana</small></button>
      <button class="g3" data-act="grade" data-g="3">La sabía<small>en ${INTERVALS[Math.min(5, Math.max(1, s.b + 1))]} día${INTERVALS[Math.min(5, Math.max(1, s.b + 1))] === 1 ? '' : 's'}</small></button>
    </div>`
        : ''
    }
  </div>`;
  C.deal = false;
  if (C.anim) {
    C.anim = false;
    const f = app.querySelector('.flip');
    requestAnimationFrame(() => requestAnimationFrame(() => f && f.classList.add('on')));
  }
  const inp = document.getElementById('cardInput');
  if (inp) inp.focus({ preventScroll: true });
}
export function checkMeaning(input, es) {
  const n = norm(input.normalize('NFD').replace(/[̀-ͯ]/g, ''));
  if (!n) return false;
  const opts = es
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .split(/[/]/)
    .map((x) => norm(x))
    .filter(Boolean);
  return opts.some((o) => o === n || (n.length >= 4 && (o.includes(n) || n.includes(o))));
}
export function gradeCard(g) {
  const C = V.cards,
    id = C.q.shift(),
    s = ws(id),
    t = today();
  const wasNew = !(s.b > 0);
  if (g === 1) {
    s.b = 1;
    s.due = t;
    s.bad++;
    C.q.splice(Math.min(3, C.q.length), 0, id);
  } else if (g === 2) {
    s.b = Math.max(1, s.b);
    s.due = t + 1;
    s.ok++;
  } else {
    s.b = Math.min(5, s.b + 1);
    s.due = t + INTERVALS[s.b];
    s.ok++;
  }
  if (wasNew) {
    if (S.newDay !== todayKey()) {
      S.newDay = todayKey();
      S.newCount = 0;
    }
    S.newCount++;
  }
  C.done++;
  C.flipped = false;
  C.revealed = false;
  C.typed = null;
  C.deal = true;
  award(g > 1, g === 3 ? 8 : 5, id, { noWord: true });
  viewCards();
}
Object.assign(VIEWS, { tarjetas: viewCards });
