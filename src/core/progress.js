/**
 * XP, combos, insignias y el identificador de este dispositivo.
 */
import { streak, today, todayKey } from './dates.js';
import { isSeen, mastered, totalWords, ws } from './srs.js';
import { LS, S, save } from './storage.js';
import { FAM_KEYS } from '../data/families.js';
import { BADGES, LEVELS } from '../data/levels.js';
import { TRAPS } from '../data/traps.js';
import { WORDS } from '../data/words.js';
import { fx } from '../ui/fx.js';
import { setComboPrev, updateTopPills } from '../ui/topbar.js';

export function levelInfo() {
  let lvl = 1;
  while (75 * lvl * (lvl + 1) <= S.xp) lvl++;
  const base = 75 * (lvl - 1) * lvl,
    next = 75 * lvl * (lvl + 1);
  return {
    lvl,
    name: LEVELS[Math.min(lvl - 1, LEVELS.length - 1)],
    pct: (S.xp - base) / (next - base),
    toNext: next - S.xp,
  };
}
/* Puntos y combos */
export let combo = 0;
export function setCombo(v) {
  return (combo = v);
}
export let DEV = 'd';
try {
  DEV = localStorage.getItem(LS + '-dev') || '';
  if (!DEV) {
    DEV = 'd' + Math.random().toString(36).slice(2, 9);
    localStorage.setItem(LS + '-dev', DEV);
  }
} catch (e) {
  DEV = 'd' + Math.random().toString(36).slice(2, 9);
}
export function addXP(n) {
  S.xp += n;
  S.xpBy[DEV] = (S.xpBy[DEV] || 0) + n;
}
export function award(correct, base, wid, opts = {}) {
  setComboPrev(combo);
  const k = todayKey(),
    before = S.days[k] || 0;
  S.days[k] = before + 1;
  const lvlB = levelInfo().lvl;
  let gained = 0;
  if (correct) {
    combo++;
    gained = base + Math.min(combo - 1, 5) * 2;
    addXP(gained);
    if (combo > S.bestCombo) S.bestCombo = combo;
  } else combo = 0;
  if (wid != null && !opts.noWord) {
    const s = ws(wid);
    if (correct) s.ok++;
    else {
      s.bad++;
      if (s.b > 1) {
        s.b--;
      }
      s.due = Math.min(s.due || 0, today());
    }
  }
  const had = new Set(Object.keys(S.badges));
  checkBadges();
  save();
  fx({ t: correct ? 'good' : 'bad' });
  if (correct) {
    fx({ t: 'xp', amt: gained });
    if (combo > 1) fx({ t: 'combo', n: combo });
  }
  if (before < S.goal && S.days[k] >= S.goal) fx({ t: 'goal' });
  const L = levelInfo();
  if (L.lvl > lvlB) fx({ t: 'level', L });
  BADGES.forEach((b) => {
    if (S.badges[b[0]] && !had.has(b[0])) fx({ t: 'badge', name: b[1] });
  });
  updateTopPills();
  return gained;
}
export let lastBadges = new Set();
export function setLastBadges(v) {
  return (lastBadges = v);
}
export function checkBadges() {
  const B = S.badges,
    set = (k) => {
      if (!B[k]) B[k] = todayKey();
    };
  if (Object.values(S.days).some((v) => v > 0)) set('first');
  if (S.bestCombo >= 10) set('combo10');
  const st = streak();
  if (st >= 3) set('streak3');
  if (st >= 7) set('streak7');
  if (FAM_KEYS.every((f) => WORDS.some((w) => w.fam === f && isSeen(w.id)))) set('allfam');
  if (Object.values(S.exams).some((v) => v >= 100)) set('exam100');
  if (TRAPS.every((t, i) => S.traps[i] != null)) set('traps');
  const m = mastered();
  if (m >= 25) set('m25');
  if (m >= totalWords()) set('mall');
}
/* Puntos para un bloque de respuestas (texto completo) */
export function bulkAward(okN, total, xp) {
  const k = todayKey(),
    before = S.days[k] || 0;
  S.days[k] = before + total;
  const lvlB = levelInfo().lvl;
  S.xp += xp;
  if (S.xpBy && typeof DEV !== 'undefined') S.xpBy[DEV] = (S.xpBy[DEV] || 0) + xp;
  const had = new Set(Object.keys(S.badges));
  checkBadges();
  save();
  if (xp) fx({ t: 'xp', amt: xp });
  if (before < S.goal && S.days[k] >= S.goal) fx({ t: 'goal' });
  const L = levelInfo();
  if (L.lvl > lvlB) fx({ t: 'level', L });
  BADGES.forEach((b) => {
    if (S.badges[b[0]] && !had.has(b[0])) fx({ t: 'badge', name: b[1] });
  });
}
