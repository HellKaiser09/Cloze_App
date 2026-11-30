/**
 * Repaso espaciado (cajas) y lista de errores de los conectores.
 */
import { today, todayKey } from './dates.js';
import { S } from './storage.js';
import { WORDS } from '../data/words.js';

export const INTERVALS = [0, 1, 2, 4, 7, 12];
const NEW_PER_DAY = 12;
export const ws = (id) => S.words[id] || (S.words[id] = { b: 0, due: 0, ok: 0, bad: 0 });
export const isSeen = (id) => !!S.words[id] && (S.words[id].ok + S.words[id].bad > 0 || S.words[id].b > 0);
export function famMastery(f) {
  const list = WORDS.filter((w) => w.fam === f);
  return list.reduce((a, w) => a + (S.words[w.id] ? S.words[w.id].b : 0), 0) / (list.length * 5);
}
export const mastered = () => WORDS.filter((w) => inPlay(w) && S.words[w.id] && S.words[w.id].b >= 4).length;
export function dueList() {
  const t = today();
  return WORDS.filter((w) => S.words[w.id] && S.words[w.id].b > 0 && S.words[w.id].due <= t);
}
export function newLeft() {
  if (S.newDay !== todayKey()) return NEW_PER_DAY;
  return Math.max(0, NEW_PER_DAY - S.newCount);
}
export const inPlay = (w) => !w.c1 || S.prefs.c1 !== '0';
export const totalWords = () => WORDS.filter(inPlay).length;
export const unseen = () => WORDS.filter((w) => inPlay(w) && !(S.words[w.id] && S.words[w.id].b > 0));
export function addMiss(t, wid, src) {
  if (wid == null) return;
  S.miss[t] = { wid, n: 2, src: src || '' };
  const ks = Object.keys(S.miss);
  if (ks.length > 80) delete S.miss[ks[0]];
}
export function hitMiss(t) {
  const m = S.miss[t];
  if (!m) return;
  m.n--;
  if (m.n <= 0) delete S.miss[t];
}
