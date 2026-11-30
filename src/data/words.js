/**
 * Prepara los conectores: formas aceptadas, tipo de hueco y banco de oraciones.
 */
import { RAW } from './connectors.js';
import { norm } from '../lib/text.js';

function formsOf(w) {
  if (w.includes('...')) return [norm(w)];
  const out = [];
  w.split(' / ').forEach((p) => {
    if (p.includes('(to)')) {
      const b = p.replace('(to)', '').trim();
      out.push(norm(b), norm(b + ' to'));
    } else out.push(norm(p));
  });
  return out;
}
/* Tipo de hueco que pide cada palabra: sirve para armar opciones parecidas, como en el examen */
const SL_CONJ =
  'although|even though|because|since|whereas|while|as soon as|once|until|if|unless|as long as|in case|just as|provided that|given that|so that'.split(
    '|',
  );
const SL_COORD = 'and|but|so|yet'.split('|');
const SL_PREP =
  'despite|in spite of|because of|due to|unlike|besides|during|such as|including|similar to|next to|opposite (to)|namely|for example|for instance|notwithstanding|regardless of|owing to|on account of|instead of|rather than|prior to|in the event of|as well as'.split(
    '|',
  );
const SL_INF = ['in order to', 'so as to'],
  SL_FOC = ['especially', 'in particular', 'notably'];
const SL_X = 'not only ... but also|as ... as|equally|nearby|also|subsequently|hence|albeit|thereby'.split(
  '|',
);
const slotOf = (w) =>
  SL_CONJ.includes(w)
    ? 'conj'
    : SL_COORD.includes(w)
      ? 'coord'
      : SL_PREP.includes(w)
        ? 'prep'
        : SL_INF.includes(w)
          ? 'inf'
          : SL_FOC.includes(w)
            ? 'foc'
            : SL_X.includes(w)
              ? 'x:' + w
              : 'adv';
const TGROUP = {
  con: 'A',
  cnc: 'A',
  cau: 'B',
  res: 'B',
  add: 'C',
  emp: 'C',
  ill: 'C',
  seq: 'D',
  tim: 'D',
  ccl: 'E',
  gen: 'E',
  cmp: 'F',
  cnd: 'G',
  plc: 'H',
};
export const WORDS = RAW.map((r, i) => ({
  id: i,
  fam: r[0],
  w: r[1],
  es: r[2],
  g: r[3],
  ex: r[4],
  d: r[5],
  f: r[6],
  fs: r[7],
  c1: r[8] === 'C1',
  slot: slotOf(r[1]),
  tg: TGROUP[r[0]],
  forms: formsOf(r[1]),
}));
export const FORM_INDEX = {};
WORDS.forEach((w) =>
  w.forms.forEach((f) => {
    if (!(f in FORM_INDEX)) FORM_INDEX[f] = w.id;
  }),
);
export const SENTENCES = [];
WORDS.forEach((w) => {
  SENTENCES.push({ wid: w.id, t: w.ex, src: w.c1 ? 'Extra C1' : 'PDF', k: 'real' });
  SENTENCES.push({ wid: w.id, t: w.d, src: 'Vida diaria', k: 'real' });
  SENTENCES.push({ wid: w.id, t: w.f, src: w.fs, k: 'fic' });
});
export const parts = (t) =>
  t
    .split(/(\{[^}]+\})/)
    .filter(Boolean)
    .map((p) => (p[0] === '{' ? { b: p.slice(1, -1) } : { t: p }));
export const answerOf = (t) =>
  parts(t)
    .filter((p) => p.b)
    .map((p) => p.b)
    .join(' ');
export function sentenceOfBlank(text, n) {
  const sents = text.match(/[^.!?]+[.!?]+\s*/g) || [text];
  let c = 0;
  for (const sn of sents) {
    const k = (sn.match(/\{/g) || []).length;
    if (n < c + k) {
      let j = c - 1;
      return sn.trim().replace(/\{([^}]+)\}/g, (m, x) => {
        j++;
        return j === n ? m : x;
      });
    }
    c += k;
  }
  return null;
}
