/**
 * Tarjetas por sección (Gramática, Diálogos, Listening, Cloze o todas).
 * Usan repaso espaciado: lo que sabes vuelve en unos días; lo que fallas, en un rato.
 * El avance de cada tarjeta se guarda en S.fc[id] = { b: caja 0-5, due: día en que toca }.
 */
import { award } from '../../core/progress.js';
import { ACT, VIEWS } from '../../core/registry.js';
import { V, app, route } from '../../core/router.js';
import { today } from '../../core/dates.js';
import { INTERVALS } from '../../core/srs.js';
import { S } from '../../core/storage.js';
import { esc, md, shuffle } from '../../lib/text.js';
import { RM, setBusy } from '../../ui/fx.js';
import { topBar } from '../../ui/topbar.js';
import { deckOf } from './decks.js';

const NEW_PER_SESSION = 10;
const MAX_SESSION = 20;
export const DECK_NAMES = {
  all: 'Tarjetas de todo',
  gv: 'Tarjetas · Gramática',
  dlg: 'Tarjetas · Diálogos',
  lis: 'Tarjetas · Listening',
  cloze: 'Tarjetas · Cloze',
};

const fcState = (id) => S.fc[id] || { b: 0, due: 0 };
const isDue = (id, t = today()) => {
  const s = S.fc[id];
  return !!s && s.b > 0 && s.due <= t;
};

/** Cuántas tarjetas tocan hoy y cuántas no has visto. */
export function fcCounts(sec) {
  const cards = deckOf(sec),
    t = today();
  let due = 0,
    fresh = 0;
  for (const c of cards) {
    if (isDue(c.id, t)) due++;
    else if (!S.fc[c.id]) fresh++;
  }
  return { due, fresh, total: cards.length };
}

/** Arma la sesión: primero las que tocan hoy y luego algunas nuevas. */
function buildSession(sec, extra) {
  const cards = deckOf(sec),
    t = today();
  if (extra) return shuffle(cards).slice(0, 10);
  const due = cards.filter((c) => isDue(c.id, t)).sort((a, b) => S.fc[a.id].due - S.fc[b.id].due);
  const fresh = shuffle(cards.filter((c) => !S.fc[c.id])).slice(0, NEW_PER_SESSION);
  return [...due, ...fresh].slice(0, MAX_SESSION);
}

export function startDeck(sec, extra = false) {
  V.deck = { sec, q: buildSession(sec, extra), done: 0, flipped: false, revealed: false, deal: true };
}

const rich = (s) => md(s).replace(/\n/g, '<br>');

function viewDeck() {
  if (!V.deck) startDeck('all');
  const D = V.deck;
  const title = DECK_NAMES[D.sec] || 'Tarjetas';
  if (!D.q.length) {
    const c = fcCounts(D.sec);
    app.innerHTML = `${topBar(title)}<div class="stack">
      <div class="panel stack center done"><h2>¡Listo por hoy!</h2>
      <p class="muted">Repasaste ${D.done} tarjeta${D.done === 1 ? '' : 's'}. Las que fallaste vuelven pronto; las que sabías, en unos días.${c.fresh ? ` Te quedan ${c.fresh} nuevas para otro día.` : ''}</p>
      <div class="row" style="justify-content:center"><button class="btn" data-act="fcExtra">Repasar 10 extra</button><button class="btn ghost" data-act="home">Volver</button></div></div>
    </div>`;
    return;
  }
  const card = D.q[0],
    s = fcState(card.id),
    isNew = !S.fc[card.id];
  const nextBox = Math.min(5, Math.max(1, s.b + 1));
  app.innerHTML = `${topBar(title)}<div class="stack">
    <div class="row"><span class="note">${D.q.length} en la fila${isNew ? ' · nueva' : ''}</span><span class="spacer"></span><span class="note">Hechas: ${D.done}</span></div>
    <div class="flipwrap${D.deal ? ' deal' : ''}"><div class="flip fc ${D.flipped && !D.anim ? 'on' : ''}" data-act="fcFlip" role="button" tabindex="0" aria-label="Voltear tarjeta">
      <div class="face front"><span class="chip src fc-tag">${esc(card.tag)}</span><div class="fc-front">${rich(card.front)}</div><div class="tap">Toca para voltear</div></div>
      <div class="face back"><span class="chip src fc-tag">${esc(card.tag)}</span>
        <div class="fc-back">${rich(card.back)}</div>
        ${card.note ? `<div class="rule">${rich(card.note)}</div>` : ''}
        ${card.ex ? `<div class="ex">${rich(card.ex)}</div>` : ''}
        <div class="tap" style="margin-top:auto">Toca para voltear de nuevo · caja ${s.b}/5</div></div>
    </div></div>
    ${
      D.revealed
        ? `<div class="grade" role="group" aria-label="¿Qué tan bien la sabías?">
      <button class="g1" data-act="fcGrade" data-g="1">Otra vez<small>vuelve en un rato</small></button>
      <button class="g2" data-act="fcGrade" data-g="2">Difícil<small>mañana</small></button>
      <button class="g3" data-act="fcGrade" data-g="3">La sabía<small>en ${INTERVALS[nextBox]} día${INTERVALS[nextBox] === 1 ? '' : 's'}</small></button>
    </div>`
        : ''
    }
  </div>`;
  D.deal = false;
  if (D.anim) {
    D.anim = false;
    const f = app.querySelector('.flip');
    requestAnimationFrame(() => requestAnimationFrame(() => f && f.classList.add('on')));
  }
}

function gradeDeck(g) {
  const D = V.deck,
    card = D.q.shift(),
    s = { ...fcState(card.id) },
    t = today();
  if (g === 1) {
    s.b = 1;
    s.due = t;
    D.q.splice(Math.min(3, D.q.length), 0, card);
  } else if (g === 2) {
    s.b = Math.max(1, s.b);
    s.due = t + 1;
  } else {
    s.b = Math.min(5, s.b + 1);
    s.due = t + INTERVALS[s.b];
  }
  S.fc[card.id] = s;
  D.done++;
  D.flipped = false;
  D.revealed = false;
  D.deal = true;
  award(g > 1, g === 3 ? 6 : 4, null); // award() también guarda
  viewDeck();
}

Object.assign(ACT, {
  fcOpen(d) {
    startDeck(d.s || 'all');
    if (route() === 'mazo') viewDeck();
    else location.hash = 'mazo';
  },
  fcExtra() {
    startDeck(V.deck ? V.deck.sec : 'all', true);
    viewDeck();
  },
  fcFlip() {
    const D = V.deck;
    if (!D || !D.q.length) return;
    if (!D.revealed) {
      D.flipped = true;
      D.revealed = true;
      D.anim = true;
      viewDeck();
      return;
    }
    D.flipped = !D.flipped;
    const f = app.querySelector('.flip');
    if (f) f.classList.toggle('on', D.flipped);
  },
  fcGrade(d) {
    const g = +d.g,
      w = app.querySelector('.flipwrap');
    if (RM || !w) return gradeDeck(g);
    setBusy(true);
    w.classList.add(g === 1 ? 'out-l' : g === 3 ? 'out-r' : 'out-u');
    setTimeout(() => {
      setBusy(false);
      gradeDeck(g);
    }, 280);
  },
});
Object.assign(VIEWS, { mazo: viewDeck });
