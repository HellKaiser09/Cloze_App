/**
 * Acciones generales y escucha de clics, teclado y formularios.
 */
import { todayKey } from './dates.js';
import { award, checkBadges, setCombo } from './progress.js';
import { installEvt, setInstallEvt } from './pwa.js';
import { ACT } from './registry.js';
import { V, app, parentOf, render, route, setView } from './router.js';
import { LS, S, defaults, replaceState, save } from './storage.js';
import { BADGES } from '../data/levels.js';
import { PASSAGES } from '../data/passages.js';
import { TRAPS } from '../data/traps.js';
import { WORDS } from '../data/words.js';
import { oHintHtml } from '../features/cloze/open.js';
import { answerPQ } from '../features/cloze/pistas.js';
import { buildCardQueue, checkMeaning, gradeCard, viewCards } from '../features/connectors/cards.js';
import {
  checkExam,
  setSimT,
  simLeft,
  simT,
  startExam,
  stopSim,
  viewExam,
} from '../features/connectors/exam.js';
import { newFamQ, viewFamily } from '../features/connectors/family.js';
import { answerGap, newGapQ, viewGap } from '../features/connectors/gap.js';
import { answerTrap, viewTraps } from '../features/connectors/traps.js';
import { viewProgress } from '../features/progress/progress.js';
import { exportCode, runImport } from '../features/transfer/transfer.js';
import { fmtT } from '../lib/format.js';
import { norm, shuffle } from '../lib/text.js';
import { RM, burst, busy, flyWord, setBusy, setShownXP } from '../ui/fx.js';
import { toast } from '../ui/toast.js';
import { isDark } from '../ui/topbar.js';

Object.assign(ACT, {
  home() {
    location.hash = parentOf(route());
  },
  go(d) {
    location.hash = d.to;
  },
  theme() {
    const next = isDark() ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(LS + '-theme', next);
    } catch (e) {}
    render();
  },
  pref(d) {
    S.prefs[d.k] = d.v;
    save();
    if (d.k === 'fMode' || d.k === 'fDir') {
      if (V.cards) {
        V.cards.flipped = false;
        V.cards.revealed = false;
        V.cards.typed = null;
      }
    }
    if (d.k === 'hMode') V.gap = null;
    if (d.k === 'diff') {
      V.gap = null;
      if (V.exam && !V.exam.checked && !V.sim) startExam(V.exam.i);
    }
    if (d.k === 'c1') {
      V.gap = null;
      V.fam = null;
      V.cards = null;
    }
    if (d.k === 'eMode' && V.exam && !V.exam.checked) {
      V.exam.blanks.forEach((B) => {
        B.val = null;
        B.typed = '';
      });
      V.exam.sel = 0;
    }
    render();
  },
  famAll(d) {
    S.prefs[d.k] = [];
    save();
    if (d.k === 'hFams') V.gap = null;
    else V.fam = null;
    render();
  },
  famTog(d) {
    const a = S.prefs[d.k];
    const i = a.indexOf(d.f);
    if (i >= 0) a.splice(i, 1);
    else a.push(d.f);
    save();
    if (d.k === 'hFams') V.gap = null;
    else V.fam = null;
    render();
  },
  flip() {
    const C = V.cards;
    if (!C) return;
    if (!C.revealed) {
      C.flipped = true;
      C.revealed = true;
      C.anim = true;
      viewCards();
      return;
    }
    C.flipped = !C.flipped;
    const f = app.querySelector('.flip');
    if (f) f.classList.toggle('on', C.flipped);
  },
  grade(d) {
    const g = +d.g,
      w = app.querySelector('.flipwrap');
    if (RM || !w) {
      gradeCard(g);
      return;
    }
    setBusy(true);
    w.classList.add(g === 1 ? 'out-l' : g === 3 ? 'out-r' : 'out-u');
    setTimeout(() => {
      setBusy(false);
      gradeCard(g);
    }, 280);
  },
  cardsExtra() {
    V.cards = { q: buildCardQueue(true), flipped: false, done: V.cards ? V.cards.done : 0, typed: null };
    viewCards();
  },
  famPick(d) {
    const Q = V.fam;
    if (Q.picked != null) return;
    Q.picked = Q.type === 'w2f' ? d.v : +d.v;
    const ok = String(Q.picked) === String(Q.ans);
    award(ok, 10, Q.wid);
    viewFamily();
  },
  famNext() {
    V.fam = newFamQ();
    viewFamily();
  },
  gapPick(d, b) {
    setBusy(true);
    flyWord(b, app.querySelector('.sentence .blank'), WORDS[+d.v].w).then(() => {
      setBusy(false);
      answerGap(+d.v, null);
    });
  },
  gapHint() {
    V.gap.hint = true;
    viewGap();
  },
  gapNext() {
    V.gap = newGapQ();
    viewGap();
  },
  trapOpen(d) {
    V.trap = { i: +d.i, step: 'intro' };
    viewTraps();
    window.scrollTo(0, 0);
  },
  trapList() {
    V.trap = null;
    viewTraps();
  },
  trapStart() {
    const T = V.trap;
    T.step = 'q';
    T.items = shuffle(TRAPS[T.i][2]).map((it) => [it[0], shuffle(it[1]), it[2]]);
    T.k = 0;
    T.ok = 0;
    T.res = null;
    T.picked = null;
    viewTraps();
  },
  trapPick(d, b) {
    setBusy(true);
    flyWord(b, app.querySelector('.sentence .blank'), d.v).then(() => {
      setBusy(false);
      answerTrap(d.v);
    });
  },
  trapNext() {
    const T = V.trap;
    if (T.k + 1 < T.items.length) {
      T.k++;
      T.res = null;
      T.picked = null;
    } else {
      T.step = 'end';
      const pct = Math.round((T.ok / T.items.length) * 100);
      S.traps[T.i] = Math.max(S.traps[T.i] || 0, pct);
      const had = new Set(Object.keys(S.badges));
      checkBadges();
      save();
      BADGES.forEach((b) => {
        if (S.badges[b[0]] && !had.has(b[0])) toast('Logro desbloqueado: ' + b[1], 'badge');
      });
      if (pct === 100) setTimeout(() => burst(innerWidth / 2, innerHeight * 0.3, 110), 350);
    }
    viewTraps();
  },
  examOpen(d) {
    startExam(+d.i);
    viewExam();
    window.scrollTo(0, 0);
  },
  examRandom() {
    let i = Math.floor(Math.random() * PASSAGES.length);
    if (V.exam && PASSAGES.length > 1 && i === V.exam.i) i = (i + 1) % PASSAGES.length;
    startExam(i);
    viewExam();
    window.scrollTo(0, 0);
  },
  examList() {
    stopSim();
    V.exam = null;
    viewExam();
  },
  simStart() {
    const pool = PASSAGES.map((p, i) => i).filter((i) => PASSAGES[i][3]);
    const list = shuffle(pool).slice(0, 3);
    stopSim();
    V.sim = { list, idx: 0, ok: 0, tot: 0, t0: Date.now(), limit: 12 * 60, done: false };
    startExam(list[0]);
    setSimT(
      setInterval(() => {
        if (!V.sim || V.sim.done) {
          clearInterval(simT);
          return;
        }
        const el = document.getElementById('simTimer');
        if (el) {
          const sec = simLeft();
          el.textContent = fmtT(sec);
          el.classList.toggle('late', sec < 0);
        }
      }, 1000),
    );
    viewExam();
    window.scrollTo(0, 0);
  },
  simNext() {
    const M = V.sim;
    if (!M) return;
    if (M.pausedAt) {
      M.t0 += Date.now() - M.pausedAt;
      M.pausedAt = 0;
    }
    if (M.idx + 1 < M.list.length) {
      M.idx++;
      startExam(M.list[M.idx]);
    } else {
      M.done = true;
      M.sec = Math.round((Date.now() - M.t0) / 1000);
      clearInterval(simT);
      const pct = Math.round((M.ok / M.tot) * 100);
      S.sims.push({ d: todayKey(), pct, sec: M.sec });
      if (S.sims.length > 20) S.sims.shift();
      save();
      V.exam = null;
      if (pct >= 85) setTimeout(() => burst(innerWidth / 2, innerHeight * 0.3, 130), 350);
    }
    viewExam();
    window.scrollTo(0, 0);
  },
  examRetry() {
    startExam(V.exam.i);
    viewExam();
  },
  examSel(d) {
    if (V.exam.checked) return;
    V.exam.sel = +d.n;
    viewExam();
  },
  examPick(d, b) {
    if (!d.fly) {
      setBusy(true);
      return flyWord(b, app.querySelector('.slot.sel'), WORDS[+d.v].w).then(() => {
        setBusy(false);
        ACT.examPick({ v: d.v, fly: 1 });
      });
    }
    const E = V.exam;
    E.blanks[E.sel].val = +d.v;
    const nx = E.blanks.findIndex((B, i) => i > E.sel && B.val == null);
    const any = E.blanks.findIndex((B) => B.val == null);
    E.sel = nx >= 0 ? nx : any >= 0 ? any : E.sel;
    viewExam();
  },
  examCheck() {
    checkExam();
  },
  practiceFam(d) {
    S.prefs.hFams = [d.f];
    save();
    V.gap = null;
    location.hash = 'hueco';
  },
  reset() {
    V.reset = true;
    viewProgress();
  },
  resetNo() {
    V.reset = false;
    viewProgress();
  },
  xferOpen(d) {
    V.xfer = V.xfer === d.m ? null : d.m;
    V.xferMsg = '';
    viewProgress();
    const t = document.getElementById(d.m === 'export' ? 'xferOut' : 'xferIn');
    if (t) {
      t.focus();
      if (d.m === 'export') t.select();
    }
  },
  async copyCode() {
    const t = document.getElementById('xferOut');
    try {
      await navigator.clipboard.writeText(t.value);
      toast('Código copiado');
    } catch (e) {
      t.focus();
      t.select();
      toast('Selecciónalo y cópialo');
    }
  },
  downloadCode() {
    const blob = new Blob([exportCode()], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'progreso-cloze-' + todayKey() + '.txt';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  },
  doImport() {
    const t = document.getElementById('xferIn');
    runImport(t ? t.value : '');
  },
  async install() {
    if (!installEvt) return;
    installEvt.prompt();
    try {
      await installEvt.userChoice;
    } catch (e) {}
    setInstallEvt(null);
    viewProgress();
  },
  resetYes() {
    const p = S.prefs;
    replaceState(defaults());
    S.prefs = p;
    setCombo(0);
    setShownXP(0);
    setView({});
    save();
    toast('Progreso reiniciado');
    viewProgress();
  },
});
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b || !b.dataset.act) return;
  if (b.disabled || busy) return;
  const fn = ACT[b.dataset.act];
  if (fn) fn(b.dataset, b);
});
app.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  const kind = f.dataset.form;
  if (kind === 'gapType') {
    answerGap(null, document.getElementById('gapInput').value);
  }
  if (kind === 'pqType') {
    answerPQ(document.getElementById('pqInput').value);
  }
  if (kind === 'trapType') {
    answerTrap(document.getElementById('trapInput').value);
  }
  if (kind === 'cardType') {
    const C = V.cards,
      w = WORDS[C.q[0]],
      v = document.getElementById('cardInput').value;
    const ok = S.prefs.fDir === 'en' ? checkMeaning(v, w.es) : w.forms.includes(norm(v));
    C.typed = { v, ok };
    C.flipped = true;
    C.revealed = true;
    C.anim = true;
    viewCards();
  }
});
app.addEventListener('input', (e) => {
  if (e.target.classList && e.target.classList.contains('oin') && V.open) {
    const l = e.target.parentElement;
    V.open.vals[+e.target.dataset.o] = e.target.value;
    l.classList.toggle('filled', !!e.target.value.trim());
    if (!RM) {
      l.classList.remove('kp');
      void l.offsetWidth;
      l.classList.add('kp');
    }
    return;
  }
  if (e.target.classList && e.target.classList.contains('cin') && V.mx && V.mx.cur) {
    const l = e.target.parentElement;
    V.mx.cur[+e.target.dataset.c] = e.target.value;
    l.classList.toggle('filled', !!e.target.value.trim());
    if (!RM) {
      l.classList.remove('kp');
      void l.offsetWidth;
      l.classList.add('kp');
    }
    return;
  }
  if (e.target.closest && e.target.closest('.typing') && !RM) {
    const t = e.target;
    t.classList.remove('kp');
    void t.offsetWidth;
    t.classList.add('kp');
  }
  const n = e.target.dataset && e.target.dataset.blank;
  if (n == null || !V.exam) return;
  V.exam.blanks[+n].typed = e.target.value;
  const btn = app.querySelector('[data-act="examCheck"]');
  if (btn) btn.disabled = !V.exam.blanks.every((B) => B.typed.trim());
});
app.addEventListener('focusin', (e) => {
  if (e.target.classList && e.target.classList.contains('oin') && V.open && !V.open.checked) {
    const n = +e.target.dataset.o;
    if (V.open.sel !== n) {
      V.open.sel = n;
      const h = document.getElementById('oHint');
      if (h) h.innerHTML = oHintHtml();
    }
  }
});
app.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('oin')) {
    e.preventDefault();
    const nx = app.querySelector(`.oin[data-o="${+e.target.dataset.o + 1}"]`);
    if (nx) nx.focus();
    else e.target.blur();
  }
  if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('cin')) {
    e.preventDefault();
    const nx = app.querySelector(`.cin[data-c="${+e.target.dataset.c + 1}"]`);
    if (nx) nx.focus();
    else e.target.blur();
  }
});
app.addEventListener('change', (e) => {
  if (e.target.id === 'xferFile' && e.target.files[0]) {
    const r = new FileReader();
    r.onload = () => runImport(String(r.result));
    r.readAsText(e.target.files[0]);
    return;
  }
  if (e.target.id === 'examDate' && e.target.value) {
    S.examDate = e.target.value;
    save();
    viewProgress();
  }
  if (e.target.id === 'goalInput') {
    const g = Math.max(5, Math.min(200, parseInt(e.target.value, 10) || 20));
    S.goal = g;
    save();
    viewProgress();
  }
});
document.addEventListener('keydown', (e) => {
  const tag = (e.target.tagName || '').toLowerCase();
  if (
    tag === 'input' ||
    tag === 'textarea' ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    busy ||
    document.querySelector('.overlay')
  )
    return;
  const r = route();
  if (/^[1-4]$/.test(e.key)) {
    const btns = [...app.querySelectorAll('.opt:not([disabled])')];
    const b = btns[+e.key - 1];
    if (b) {
      e.preventDefault();
      b.click();
    }
    if ((r === 'tarjetas' && V.cards && V.cards.revealed) || (r === 'mazo' && V.deck && V.deck.revealed)) {
      const g = app.querySelector(
        `[data-act="grade"][data-g="${e.key}"],[data-act="fcGrade"][data-g="${e.key}"]`,
      );
      if (g) {
        e.preventDefault();
        g.click();
      }
    }
    return;
  }
  if (e.key === 'Enter' || e.key === ' ') {
    if (r === 'tarjetas' && V.cards && (V.cards.revealed || S.prefs.fMode === 'flip')) {
      e.preventDefault();
      ACT.flip();
      return;
    }
    if (r === 'mazo' && V.deck && V.deck.q.length) {
      e.preventDefault();
      ACT.fcFlip();
      return;
    }
    if (e.key !== 'Enter') return;
    const next = app.querySelector(
      '[data-act="gapNext"],[data-act="pqNext"],[data-act="trapNext"],[data-act="mxNext"]',
    );
    if (next) {
      e.preventDefault();
      next.click();
    }
  }
});
