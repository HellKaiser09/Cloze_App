/**
 * Exportar / importar el progreso con un código.
 */
import { DEV, checkBadges, levelInfo } from '../../core/progress.js';
import { V } from '../../core/router.js';
import { S, save } from '../../core/storage.js';
import { WORDS } from '../../data/words.js';
import { viewProgress } from '../progress/progress.js';
import { burst, setShownXP, showLevelUp } from '../../ui/fx.js';

export function exportCode() {
  const o = {
    v: 1,
    xp: S.xp,
    xpBy: S.xpBy,
    bestCombo: S.bestCombo,
    words: S.words,
    days: S.days,
    traps: S.traps,
    exams: S.exams,
    badges: S.badges,
    miss: S.miss,
    sims: S.sims,
    open: S.open,
    omiss: S.omiss,
    mocks: S.mocks,
    topics: S.topics,
    fc: S.fc,
    exportedAt: new Date().toISOString(),
  };
  return 'CLOZE1:' + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
}
export function runImport(text) {
  let o = null;
  text = String(text || '').trim();
  try {
    o = text.startsWith('CLOZE1:')
      ? JSON.parse(decodeURIComponent(escape(atob(text.slice(7).replace(/\s+/g, '')))))
      : JSON.parse(text);
  } catch (e) {
    o = null;
  }
  if (!o || typeof o !== 'object' || !o.words) {
    V.xferMsg = 'Ese código no se pudo leer. Revisa que lo hayas copiado completo.';
    V.xferOk = false;
    viewProgress();
    return;
  }
  const lvlB = levelInfo().lvl;
  let n = 0;
  for (const id in o.words) {
    if (!WORDS[id]) continue;
    const a = S.words[id],
      b = o.words[id];
    n++;
    if (!a) {
      S.words[id] = { b: b.b || 0, due: b.due || 0, ok: b.ok || 0, bad: b.bad || 0 };
      continue;
    }
    const useB = b.b > a.b || (b.b === a.b && b.ok + b.bad > a.ok + a.bad);
    const base = Object.assign({}, useB ? b : a);
    base.ok = Math.max(a.ok || 0, b.ok || 0);
    base.bad = Math.max(a.bad || 0, b.bad || 0);
    S.words[id] = base;
  }
  for (const k in o.days || {}) S.days[k] = Math.max(S.days[k] || 0, o.days[k] || 0);
  for (const k in o.traps || {}) S.traps[k] = Math.max(S.traps[k] == null ? 0 : S.traps[k], o.traps[k] || 0);
  for (const k in o.exams || {}) S.exams[k] = Math.max(S.exams[k] == null ? 0 : S.exams[k], o.exams[k] || 0);
  for (const k in o.badges || {}) if (!S.badges[k]) S.badges[k] = o.badges[k];
  for (const k in o.miss || {}) if (!S.miss[k]) S.miss[k] = o.miss[k];
  for (const k in o.open || {}) S.open[k] = Math.max(S.open[k] == null ? 0 : S.open[k], o.open[k] || 0);
  for (const k in o.omiss || {}) S.omiss[k] = Math.max(S.omiss[k] || 0, o.omiss[k] || 0);
  for (const k in o.topics || {}) S.topics[k] = Math.max(S.topics[k] || 0, o.topics[k] || 0);
  // Tarjetas: se queda la que vaya más avanzada (caja más alta).
  for (const k in o.fc || {}) if (!S.fc[k] || (o.fc[k].b || 0) > (S.fc[k].b || 0)) S.fc[k] = o.fc[k];
  (o.mocks || []).forEach((x) => {
    if (!S.mocks.some((y) => y.d === x.d && y.sec === x.sec)) S.mocks.push(x);
  });
  (o.sims || []).forEach((x) => {
    if (!S.sims.some((y) => y.d === x.d && y.pct === x.pct && y.sec === x.sec)) S.sims.push(x);
  });
  S.bestCombo = Math.max(S.bestCombo || 0, o.bestCombo || 0);
  const by = o.xpBy && Object.keys(o.xpBy).length ? o.xpBy : { ['imp' + (o.exportedAt || '')]: o.xp || 0 };
  for (const d in by) if (d !== DEV) S.xpBy[d] = Math.max(S.xpBy[d] || 0, by[d] || 0);
  S.xp = Object.values(S.xpBy).reduce((a, b) => a + b, 0);
  checkBadges();
  save();
  setShownXP(S.xp);
  V.xfer = null;
  V.xferMsg = `Listo: se combinaron ${n} palabras. Ahora tienes ${S.xp} XP.`;
  V.xferOk = true;
  viewProgress();
  if (levelInfo().lvl > lvlB) setTimeout(() => showLevelUp(levelInfo()), 300);
  else burst(innerWidth / 2, innerHeight * 0.3, 60);
}
