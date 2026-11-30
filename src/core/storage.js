/**
 * Estado guardado del usuario (S): localStorage + sincronización opcional en la nube.
 * Todo cambio de progreso pasa por save().
 */
import { render } from './router.js';
import { setShownXP } from '../ui/fx.js';
import { syncPill } from '../ui/topbar.js';

export const LS = 'conectores-cloze-v1';
export const defaults = () => ({
  v: 1,
  updatedAt: 0,
  xp: 0,
  xpBy: {},
  bestCombo: 0,
  words: {},
  days: {},
  goal: 20,
  examDate: '2026-12-02',
  traps: {},
  exams: {},
  badges: {},
  newDay: '',
  newCount: 0,
  miss: {},
  sims: [],
  open: {},
  omiss: {},
  mocks: [],
  topics: {},
  fc: {},
  prefs: {
    hMode: 'opts',
    hFams: [],
    fDir: 'en',
    fMode: 'flip',
    eMode: 'opts',
    tMode: 'opts',
    famFams: [],
    diff: 'examen',
    c1: '1',
    mxTimed: '1',
    ttsRate: '0.95',
  },
});
export let S = defaults();
export function replaceState(v) {
  return (S = v);
}
export function loadLocal() {
  try {
    const r = localStorage.getItem(LS);
    if (r) S = mergeDefaults(JSON.parse(r));
  } catch (e) {}
}
function mergeDefaults(o) {
  const d = defaults();
  const s = Object.assign(d, o || {});
  s.prefs = Object.assign(defaults().prefs, (o && o.prefs) || {});
  return s;
}
export let dbRef = null,
  sync = 'local',
  saveTimer = null,
  writing = false,
  again = false;
export function save() {
  S.updatedAt = Date.now();
  try {
    localStorage.setItem(LS, JSON.stringify(S));
  } catch (e) {}
  if (dbRef) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(pushDb, 2000);
  }
}
async function pushDb() {
  if (!dbRef) return;
  if (writing) {
    again = true;
    return;
  }
  writing = true;
  try {
    await dbRef.set({ state: JSON.stringify(S), updatedAt: S.updatedAt });
    setSync('ok');
  } catch (e) {
    setSync('err');
  }
  writing = false;
  if (again) {
    again = false;
    pushDb();
  }
}
export function setSync(s) {
  sync = s;
  const el = document.getElementById('sync');
  if (el) el.outerHTML = syncPill();
}
async function pullDb() {
  if (!dbRef) return;
  try {
    const snap = await Promise.race([
      dbRef.get(),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000)),
    ]);
    if (snap.exists) {
      const d = snap.data();
      const remote = JSON.parse(d.state || '{}');
      if ((remote.updatedAt || 0) > (S.updatedAt || 0)) {
        S = mergeDefaults(remote);
        setShownXP(S.xp);
        try {
          localStorage.setItem(LS, JSON.stringify(S));
        } catch (e) {}
        render();
      } else if ((S.updatedAt || 0) > (remote.updatedAt || 0)) pushDb();
    } else if (S.updatedAt > 0) pushDb();
    setSync('ok');
  } catch (e) {
    setSync('err');
  }
}
export async function initDb() {
  for (let i = 0; i < 20 && !(window.claude && window.claude.use); i++)
    await new Promise((r) => setTimeout(r, 250));
  if (!(window.claude && window.claude.use)) return;
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    dbRef = db.doc('data/users/' + id + '/cloze');
    await pullDb();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && !writing) pullDb();
    });
  } catch (e) {
    setSync('local');
  }
}
