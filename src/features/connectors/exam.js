/**
 * Conectores en texto y simulacro con reloj.
 */
import { today, todayKey } from '../../core/dates.js';
import { addXP, checkBadges, levelInfo } from '../../core/progress.js';
import { VIEWS } from '../../core/registry.js';
import { V, app } from '../../core/router.js';
import { addMiss, ws } from '../../core/srs.js';
import { S, save } from '../../core/storage.js';
import { BADGES } from '../../data/levels.js';
import { PASSAGES } from '../../data/passages.js';
import { FORM_INDEX, WORDS, parts, sentenceOfBlank } from '../../data/words.js';
import { diffSeg, distractors, typedVerdict } from './gap.js';
import { fmtT } from '../../lib/format.js';
import { esc, norm, shuffle } from '../../lib/text.js';
import { srcChip } from '../../ui/chips.js';
import { connCard } from '../../ui/conn-card.js';
import { RM, burst, countUps, fx } from '../../ui/fx.js';
import { topBar } from '../../ui/topbar.js';

/* ---------- Examen ---------- */
export function startExam(i) {
  const p = PASSAGES[i],
    hard = S.prefs.diff !== 'normal';
  const blanks = parts(p[2])
    .filter((x) => x.b)
    .map((x, n) => {
      const wid = FORM_INDEX[norm(x.b)];
      const ds = p[3] ? p[3][n].map((o) => FORM_INDEX[norm(o)]) : distractors(wid, 3, hard);
      return { b: x.b, wid, opts: shuffle([wid, ...ds]), val: null, typed: '' };
    });
  V.exam = { i, blanks, sel: 0, checked: false };
}
/* Simulacro: 3 textos seguidos con reloj */
export let simT = null;
export function setSimT(v) {
  return (simT = v);
}
export function stopSim() {
  clearInterval(simT);
  simT = null;
  V.sim = null;
}
export function simLeft() {
  const M = V.sim;
  return Math.round(M.limit - ((M.pausedAt || Date.now()) - M.t0) / 1000);
}
export function viewExam() {
  const E = V.exam,
    M = V.sim;
  if (M && M.done) {
    const pct = Math.round((M.ok / M.tot) * 100),
      late = M.sec > M.limit;
    const msg =
      pct >= 85
        ? 'Muy bien: este es el ritmo que buscas para los conectores de un C1.'
        : pct >= 65
          ? 'Vas cerca. Repasa «Mis errores» y repite el simulacro mañana.'
          : 'Todavía cuesta. Antes de otro simulacro, trabaja las Trampas y «Mis errores».';
    app.innerHTML = `${topBar('Resultado del simulacro')}<div class="stack">
      <div class="panel stack center done"><div class="big-num" style="color:${pct >= 85 ? 'var(--good)' : 'var(--ink)'}" data-count="${pct}" data-suf="%">${pct}%</div>
        <p class="muted">${M.ok} de ${M.tot} huecos · tiempo ${fmtT(M.sec)} de ${fmtT(M.limit)}${late ? ' (te pasaste)' : ''}</p><p>${msg}</p>
        <p class="note">Meta sugerida: 85% o más dentro del tiempo.</p></div>
      <div class="row"><button class="btn" data-act="simStart">Otro simulacro</button><button class="btn line" data-act="go" data-to="errores">Repasar mis errores</button><button class="btn ghost" data-act="examList">Volver</button></div></div>`;
    countUps(app);
    return;
  }
  if (!E) {
    const last = S.sims.length ? S.sims[S.sims.length - 1] : null,
      best = S.sims.reduce((a, b) => Math.max(a, b.pct), 0);
    app.innerHTML = `${topBar('Texto completo')}<div class="stack">
     <div class="panel stack" style="gap:10px"><div class="row"><h3 style="font-size:18px">Simulacro con reloj</h3><span class="spacer"></span>${last ? `<span class="note">último ${last.pct}% · mejor ${best}%</span>` : ''}</div>
       <p class="muted" style="font-size:15px">3 textos de nivel examen seguidos en 12 minutos, con opciones parecidas entre sí. El reloj se pausa mientras lees las explicaciones.</p>
       <button class="btn" data-act="simStart">Empezar simulacro</button></div>
     <details class="panel guide"><summary>Método de 4 pasos para cada hueco</summary><ol class="steps">
       <li><b>Lee la oración completa</b> y también la anterior. No respondas viendo solo el hueco.</li>
       <li><b>¿Qué relación hay entre las dos ideas?</b> Suma, contraste, causa, resultado, condición, ejemplo…</li>
       <li><b>Mira la puntuación.</b> «; ___ ,» o «. ___ ,» pide however, therefore, moreover, nevertheless. Solo una coma antes «, ___» pide but, so, yet, whereas.</li>
       <li><b>Mira qué viene después.</b> Sujeto + verbo: although, because, unless, so that. Nombre o -ing: despite, because of, owing to, instead of. Verbo base: in order to, so as to.</li></ol></details>
     <div class="row"><button class="btn line" data-act="examRandom">Texto al azar</button></div>
     <div class="list">${PASSAGES.map((p, i) => `<button class="item" data-act="examOpen" data-i="${i}"><span class="txt"><b>${esc(p[0])}</b><span>${esc(p[1])} · ${parts(p[2]).filter((x) => x.b).length} huecos${p[3] ? ' · nivel examen' : ''}</span></span><span class="score" style="color:${S.exams[i] == null ? 'var(--muted)' : S.exams[i] === 100 ? 'var(--good)' : 'var(--near)'}">${S.exams[i] == null ? 'nuevo' : S.exams[i] + '%'}</span></button>`).join('')}</div></div>`;
    return;
  }
  const p = PASSAGES[E.i],
    P = S.prefs;
  let n = -1;
  const text = parts(p[2])
    .map((x) => {
      if (x.t) return esc(x.t);
      n++;
      const B = E.blanks[n];
      let cls = '';
      if (E.checked) cls = B.ok ? 'good' : 'bad';
      else if (P.eMode === 'opts' && n === E.sel) cls = 'sel';
      else if (B.val != null || B.typed) cls = 'filled';
      if (P.eMode === 'type')
        return `<label class="slot ${cls}" style="--i:${n}"><sup>${n + 1}</sup><input data-blank="${n}" value="${esc(B.typed)}" ${E.checked ? 'readonly' : ''} autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Hueco ${n + 1}"></label>`;
      const shown =
        E.checked && !B.ok
          ? `<s style="opacity:.7">${B.val != null ? esc(WORDS[B.val].w) : '—'}</s>`
          : B.val != null
            ? esc(WORDS[B.val].w)
            : '&nbsp;&nbsp;&nbsp;&nbsp;';
      return `<button class="slot ${cls}" style="--i:${n}" data-act="examSel" data-n="${n}"><sup>${n + 1}</sup>${shown}</button>`;
    })
    .join('');
  let panel = '';
  const allFilled = E.blanks.every((B) => (P.eMode === 'opts' ? B.val != null : B.typed.trim()));
  if (!E.checked) {
    if (P.eMode === 'opts') {
      const B = E.blanks[E.sel];
      panel = `<div class="panel q"><div class="label">Hueco ${E.sel + 1}</div><div class="opts">${B.opts.map((id, i) => `<button class="opt ${B.val === id ? 'good' : ''}" data-act="examPick" data-v="${id}"><kbd>${i + 1}</kbd>${esc(WORDS[id].w)}</button>`).join('')}</div></div>`;
    }
    panel += `<button class="btn" data-act="examCheck" ${allFilled ? '' : 'disabled'}>Revisar respuestas</button>`;
  } else {
    const ok = E.blanks.filter((B) => B.ok).length,
      pct = Math.round((ok / E.blanks.length) * 100);
    panel = `<div class="panel stack"><div class="row"><div class="big-num" style="font-size:44px;color:${pct === 100 ? 'var(--good)' : 'var(--ink)'}" data-count="${pct}" data-suf="%">${pct}%</div><span class="muted">${ok} de ${E.blanks.length} correctas</span></div>
      <div class="xlist">${E.blanks.map((B, i) => connCard(B.wid, sentenceOfBlank(PASSAGES[E.i][2], i) || PASSAGES[E.i][2], P.eMode === 'opts' ? B.val : null, P.eMode === 'type' ? B.typed : null, B.ok, i, B.ok, i + 1)).join('')}</div></div>
      ${M ? `<button class="btn" data-act="simNext">${M.idx + 1 < M.list.length ? 'Siguiente texto' : 'Ver resultado del simulacro'}</button>` : `<div class="row"><button class="btn" data-act="examRetry">Repetir</button><button class="btn line" data-act="examRandom">Otro texto</button><button class="btn ghost" data-act="examList">Todos</button></div>`}`;
  }
  app.innerHTML = `${topBar(esc(p[0]))}<div class="stack">
    <div class="row"><div class="seg" role="group" aria-label="Forma de responder"><button data-act="pref" data-k="eMode" data-v="opts" aria-pressed="${P.eMode === 'opts'}">Opciones</button><button data-act="pref" data-k="eMode" data-v="type" aria-pressed="${P.eMode === 'type'}">Escribir</button></div>${!p[3] && !M && P.eMode === 'opts' && !E.checked ? diffSeg() : ''}<span class="spacer"></span>${M ? `<span class="pill">Texto ${M.idx + 1}/${M.list.length}</span><span class="pill mono${simLeft() < 0 ? ' late' : ''}" id="simTimer">${fmtT(simLeft())}</span>` : srcChip(p[1])}</div>
    <div class="panel"><p class="passage">${text}</p></div>${panel}</div>`;
  if (E.checked) countUps(app);
}
export function checkExam() {
  const E = V.exam,
    P = S.prefs;
  E.blanks.forEach((B) => {
    if (P.eMode === 'opts') B.ok = B.val === B.wid;
    else {
      const v = typedVerdict(B.typed, B.wid);
      B.ok = v === 'good';
      B.near = v === 'near';
    }
  });
  E.checked = true;
  const ok = E.blanks.filter((B) => B.ok).length,
    pct = Math.round((ok / E.blanks.length) * 100);
  S.exams[E.i] = Math.max(S.exams[E.i] || 0, pct);
  if (V.sim) {
    V.sim.ok += ok;
    V.sim.tot += E.blanks.length;
    V.sim.pausedAt = Date.now();
  }
  E.blanks.forEach((B, n) => {
    if (!B.ok) {
      const t = sentenceOfBlank(PASSAGES[E.i][2], n);
      if (t) addMiss(t, B.wid, PASSAGES[E.i][1]);
    }
  });
  const k = todayKey();
  S.days[k] = (S.days[k] || 0) + E.blanks.length;
  E.blanks.forEach((B) => {
    const s = ws(B.wid);
    if (B.ok) s.ok++;
    else {
      s.bad++;
      if (s.b > 1) s.b--;
      s.due = Math.min(s.due || 0, today());
    }
  });
  const lvlB = levelInfo().lvl,
    goalB = (S.days[k] || 0) - E.blanks.length < S.goal && (S.days[k] || 0) >= S.goal;
  const gained = ok * (P.eMode === 'type' ? 20 : 15) + (pct === 100 ? 30 : 0);
  addXP(gained);
  const before = new Set(Object.keys(S.badges));
  checkBadges();
  save();
  if (gained) fx({ t: 'xp', amt: gained });
  if (goalB) fx({ t: 'goal' });
  const L = levelInfo();
  if (L.lvl > lvlB) fx({ t: 'level', L });
  BADGES.forEach((b) => {
    if (S.badges[b[0]] && !before.has(b[0])) fx({ t: 'badge', name: b[1] });
  });
  if (pct === 100)
    setTimeout(() => {
      burst(innerWidth * 0.3, innerHeight * 0.35, 80);
      burst(innerWidth * 0.7, innerHeight * 0.35, 80);
    }, 500);
  viewExam();
  window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
}
Object.assign(VIEWS, { examen: viewExam });
