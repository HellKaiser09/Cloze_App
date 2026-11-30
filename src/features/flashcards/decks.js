/**
 * Mazos de tarjetas por sección, armados a partir del contenido de src/data/.
 * No hay que escribir tarjetas a mano: al agregar fichas, diálogos o pistas, aparecen solas.
 *
 * Cada tarjeta: { id, sec, tag, front, back, note?, ex? } (textos con **negrita** y *cursiva*).
 */
import { DLG } from '../../data/bank-dlg.js';
import { ERRORES, MAPA } from '../../data/cloze-map.js';
import { OT } from '../../data/cloze-types.js';
import { GUIDE } from '../../data/guide.js';

export const DECK_SECS = ['gv', 'dlg', 'lis', 'cloze'];

/** Tarjetas de una ficha: cada «si ves → pon» y cada error típico. */
function fichaCards(g) {
  const rows = g.rows.map((r, i) => ({
    id: `g:${g.id}:r${i}`,
    sec: g.sec,
    tag: g.t,
    // En gramática la fila es «si ves → pon»; en diálogos y listening es «frase o técnica → qué significa».
    front: g.sec === 'gv' ? `Si ves: ${r[0]}` : r[0],
    back: g.sec === 'gv' ? `Pon: ${r[1]}` : r[1],
    ex: r[2] || '',
  }));
  const errs = g.err.map((e, i) => ({
    id: `g:${g.id}:e${i}`,
    sec: g.sec,
    tag: `${g.t} · error típico`,
    front: `¿Qué está mal?\n${e[0]}`,
    back: `✓ ${e[2]}`,
    note: e[1],
  }));
  return [...rows, ...errs];
}

/** Diálogos: la frase hecha al frente y su significado atrás. Se repiten frases → una sola tarjeta. */
function dialogCards() {
  const seen = new Set();
  const out = [];
  DLG.forEach((d) => {
    const phrase = String(d[4]).trim();
    const key = phrase.toLowerCase();
    if (!phrase || seen.has(key)) return;
    seen.add(key);
    const line = d[0].find((l) => l[1].toLowerCase().includes(key));
    out.push({
      id: `d:${key}`,
      sec: 'dlg',
      tag: 'Frase hecha',
      front: `**${phrase}**`,
      back: d[5],
      ex: line ? `${line[0]}: ${line[1].replace(phrase, `**${phrase}**`)}` : '',
    });
  });
  return out;
}

/** Cloze: mapa de pistas, errores frecuentes y la regla de cada tipo de hueco. */
function clozeCards() {
  const out = [];
  MAPA.forEach((sec, si) =>
    sec[1].forEach((r, ri) =>
      out.push({
        id: `m:${si}:${ri}`,
        sec: 'cloze',
        tag: sec[0],
        front: `Si ves: ${r[0]}`,
        back: `Pon: ${r[1]}`,
      }),
    ),
  );
  ERRORES.forEach((e, i) =>
    out.push({
      id: `x:${i}`,
      sec: 'cloze',
      tag: 'Error frecuente',
      front: `¿Qué está mal?\n${e[0]}`,
      back: `✓ ${e[2]}`,
      note: e[1],
    }),
  );
  for (const [k, t] of Object.entries(OT)) {
    if (!t.r || !t.r.includes('→')) continue;
    const cut = t.r.lastIndexOf('→');
    out.push({
      id: `t:${k}`,
      sec: 'cloze',
      tag: 'Tipo de hueco',
      front: `${t.r.slice(0, cut).trim()} → ?`,
      back: t.r.slice(cut + 1).trim(),
      note: t.es || '',
      ex: t.ej || '',
    });
  }
  return out;
}

let cache = null;
/** Todas las tarjetas, agrupadas por sección. */
export function decks() {
  if (cache) return cache;
  const by = { gv: [], dlg: [], lis: [], cloze: [] };
  GUIDE.forEach((g) => {
    if (by[g.sec] && g.rows) by[g.sec].push(...fichaCards(g));
  });
  by.dlg.unshift(...dialogCards());
  by.cloze.push(...clozeCards());
  cache = by;
  return by;
}

/** Tarjetas de una sección, o de todas si sec === 'all'. */
export function deckOf(sec) {
  const d = decks();
  return sec === 'all' ? DECK_SECS.flatMap((k) => d[k]) : d[sec] || [];
}
