/**
 * Tarjeta que explica un conector (por qué va, por qué falla la otra).
 */
import { inPlay } from '../core/srs.js';
import { FAM } from '../data/families.js';
import { WORDS } from '../data/words.js';
import { xCard } from '../features/cloze/open.js';
import { esc, plain } from '../lib/text.js';

/* ---------- Explicación con el mismo formato para los conectores ---------- */
const SLOT_P = {
  conj: 'Después del hueco viene una **oración completa** (alguien + verbo).',
  prep: 'Después del hueco viene un **nombre o -ing**, sin verbo conjugado.',
  adv: 'El hueco va **después de punto o punto y coma** y lleva **coma** después ( ; ___ , ).',
  coord: 'Solo hay **una coma antes** y después sigue otra oración.',
  inf: 'Después del hueco viene un **verbo base** (sin -ing, sin -s).',
  foc: 'El hueco señala **un caso concreto** de lo que se acaba de decir.',
};
const SLOT_R = {
  conj: 'Sujeto + verbo después → **although, because, unless, when…**',
  prep: 'Nombre o -ing después → **despite, because of, due to, instead of…**',
  adv: '; ___ , → **however, therefore, moreover, nevertheless…**',
  coord: ', ___ + oración → **but, so, yet, and**',
  inf: '___ + verbo base → **in order to / so as to**',
  foc: '…, ___ + caso concreto → **especially, in particular, notably**',
};
const SLOT_NEED = {
  conj: 'una oración completa después (alguien + verbo)',
  prep: 'un nombre o -ing después',
  adv: 'ir después de punto o punto y coma, con coma',
  coord: 'ir después de una coma, uniendo dos oraciones',
  inf: 'un verbo base después',
  foc: 'un caso concreto',
};
const SLOT_HAVE = {
  conj: 'aquí viene una oración completa',
  prep: 'aquí viene un nombre o -ing',
  adv: 'aquí el hueco está entre ; (o .) y una coma',
  coord: 'aquí solo hay una coma antes',
  inf: 'aquí viene un verbo base',
  foc: 'aquí se señala un caso concreto',
};
const slotK = (w) => (w.slot.startsWith('x:') ? 'x' : w.slot);
export function connCard(wid, sentT, chosenWid, typed, ok, i, compact, num) {
  const w = WORDS[wid],
    k = slotK(w);
  let why = '';
  if (!ok) {
    if (chosenWid != null && WORDS[chosenWid]) {
      const c = WORDS[chosenWid],
        ck = slotK(c);
      if (ck !== k && SLOT_NEED[ck] && SLOT_HAVE[k])
        why = `«${c.w}» necesita ${SLOT_NEED[ck]}, y ${SLOT_HAVE[k]}.`;
      else if (c.fam !== w.fam)
        why = `«${c.w}» encaja en la gramática, pero significa «${c.es}» (${FAM[c.fam].n}). Aquí la relación es de **${FAM[w.fam].n}**: ${FAM[w.fam].d}`;
      else
        why = `«${c.w}» también es de ${FAM[w.fam].n}, pero aquí la pista gramatical pide «${w.w}». ${w.g}`;
    } else if (typed != null) {
      why = String(typed).trim()
        ? `No cumple la pista. ${w.g}`
        : 'Dejar el hueco vacío es **punto perdido seguro**: siempre escribe algo.';
    }
  }
  const groups = {};
  WORDS.filter((x) => x.tg === w.tg && inPlay(x) && SLOT_P[slotK(x)] && slotK(x) !== 'foc').forEach((x) => {
    (groups[slotK(x)] = groups[slotK(x)] || []).push(x.w);
  });
  const LBL = {
    conj: '+ oración',
    prep: '+ nombre o -ing',
    adv: 'entre oraciones ( ; ___ , )',
    coord: 'después de coma',
    inf: '+ verbo base',
  };
  const dif =
    Object.keys(groups).length > 1
      ? Object.keys(groups).map((s) => [LBL[s], groups[s].slice(0, 3).join(', ')])
      : null;
  const sent = esc(sentT).replace(
    /\{([^}]+)\}/g,
    (m, x) => `<span class="ofill ${ok ? 'ok' : 'fix'}">${esc(x)}</span>`,
  );
  return xCard({
    i: i || 0,
    n: num == null ? null : num,
    ans: w.w,
    es: w.es + ` · ${FAM[w.fam].n}`,
    sent,
    ok,
    mine: chosenWid != null ? WORDS[chosenWid].w : typed,
    why,
    p1: SLOT_P[k] || w.g,
    p2: SLOT_P[k] ? w.g : '',
    dif,
    r: SLOT_R[k] || w.g,
    ej: plain(w.f) + ` *(${w.fs})*`,
    compact,
  });
}
