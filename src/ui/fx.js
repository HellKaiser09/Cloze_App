/**
 * Efectos tipo juego: XP que sube, palabra que vuela, confeti y subida de nivel.
 */
import { app } from '../core/router.js';
import { S } from '../core/storage.js';
import { FAM, FAM_KEYS } from '../data/families.js';
import { pick } from '../lib/text.js';
import { toast } from './toast.js';
import { paintComboBar } from './topbar.js';

export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
export let busy = false,
  shownXP = 0,
  rolling = false,
  lastPt = { x: innerWidth / 2, y: innerHeight / 2 };
export function setBusy(v) {
  return (busy = v);
}
export function setShownXP(v) {
  return (shownXP = v);
}
document.addEventListener(
  'pointerdown',
  (e) => {
    lastPt = { x: e.clientX, y: e.clientY };
  },
  true,
);
let FXQ = [];
export function fx(e) {
  FXQ.push(e);
  if (FXQ.length === 1) queueMicrotask(flushFx);
}
function flushFx() {
  const list = FXQ;
  FXQ = [];
  list.forEach((e) => {
    if (e.t === 'xp') {
      floatXP(e.amt);
      startXPRoll();
    }
    if (e.t === 'good') {
      paintComboBar();
      const el = app.querySelector('.blank.good,.ofill.ok,.opt.good');
      if (el) {
        const r = el.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, 22, 0.5);
      }
    }
    if (e.t === 'bad') {
      paintComboBar();
      if (!RM) {
        const f = document.createElement('div');
        f.className = 'flashbad';
        document.body.appendChild(f);
        setTimeout(() => f.remove(), 650);
      }
    }
    if (e.t === 'combo') {
      const c = document.getElementById('comboPill');
      if (c && !RM) {
        c.classList.remove('bump');
        void c.offsetWidth;
        c.classList.add('bump');
      }
      if (e.n % 5 === 0) {
        if (c) {
          const r = c.getBoundingClientRect();
          burst(r.left + r.width / 2, r.top + r.height / 2, 45, 0.8);
        }
        toast(`¡Combo x${e.n}! Más XP por respuesta`, 'badge');
      }
    }
    if (e.t === 'goal') {
      burst(innerWidth / 2, innerHeight * 0.3, 100);
      toast('¡Meta del día cumplida!', 'badge');
    }
    if (e.t === 'badge') toast('Logro desbloqueado: ' + e.name, 'badge');
    if (e.t === 'level') setTimeout(() => showLevelUp(e.L), 450);
  });
}
function paintXP() {
  const x = document.getElementById('xpPill');
  if (x) x.textContent = shownXP + ' XP';
}
function startXPRoll() {
  if (RM) {
    shownXP = S.xp;
    paintXP();
    return;
  }
  if (shownXP > S.xp) shownXP = S.xp;
  if (rolling) return;
  rolling = true;
  const step = () => {
    const d = S.xp - shownXP;
    if (d <= 0) {
      shownXP = S.xp;
      rolling = false;
      paintXP();
      return;
    }
    shownXP += Math.max(1, Math.ceil(d * 0.12));
    paintXP();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function floatXP(amt) {
  if (RM) return;
  const s = document.createElement('span');
  s.className = 'xpfloat';
  s.textContent = '+' + amt + ' XP';
  s.style.left = Math.min(innerWidth - 50, Math.max(50, lastPt.x)) + 'px';
  s.style.top = lastPt.y - 12 + 'px';
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 1000);
}
export function countUps(root) {
  root.querySelectorAll('[data-count]').forEach((el) => {
    const to = +el.dataset.count,
      suf = el.dataset.suf || '';
    if (RM || !to) {
      el.textContent = to + suf;
      return;
    }
    const t0 = performance.now(),
      dur = Math.min(1100, 450 + to * 4);
    const f = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
}
export function flyWord(fromEl, toEl, text) {
  return new Promise((res) => {
    if (RM || !fromEl || !toEl || !fromEl.animate) {
      res();
      return;
    }
    const a = fromEl.getBoundingClientRect(),
      b = toEl.getBoundingClientRect();
    const f = document.createElement('span');
    f.className = 'flyer';
    f.textContent = text;
    document.body.appendChild(f);
    const fw = f.offsetWidth,
      fh = f.offsetHeight;
    const x0 = a.left + a.width / 2 - fw / 2,
      y0 = a.top + a.height / 2 - fh / 2,
      x1 = b.left + b.width / 2 - fw / 2,
      y1 = b.top + b.height / 2 - fh / 2;
    const lift = Math.min(y0, y1) - 50;
    const anim = f.animate(
      [
        { transform: `translate(${x0}px,${y0}px) scale(1) rotate(0deg)` },
        { transform: `translate(${(x0 + x1) / 2}px,${lift}px) scale(1.18) rotate(-6deg)`, offset: 0.5 },
        { transform: `translate(${x1}px,${y1}px) scale(1) rotate(0deg)` },
      ],
      { duration: 430, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' },
    );
    anim.onfinish = () => {
      f.remove();
      res();
    };
    anim.oncancel = () => {
      f.remove();
      res();
    };
  });
}
let CONF = [],
  cv = null,
  craf = 0;
export function burst(x, y, n = 60, power = 1) {
  if (RM) return;
  if (!cv) {
    cv = document.createElement('canvas');
    cv.id = 'confetti';
    document.body.appendChild(cv);
  }
  const dpr = window.devicePixelRatio || 1;
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;
  const hues = FAM_KEYS.map((f) => FAM[f].h);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      sp = (3 + Math.random() * 8) * power;
    CONF.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 6 * power,
      r: Math.random() * 6.3,
      vr: (Math.random() - 0.5) * 0.45,
      w: 5 + Math.random() * 7,
      h: 3 + Math.random() * 4,
      c: `hsl(${pick(hues)} 85% 58%)`,
      life: 1,
    });
  }
  if (!craf) craf = requestAnimationFrame(confTick);
}
function confTick() {
  const ctx = cv.getContext('2d'),
    dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  CONF = CONF.filter((p) => p.life > 0 && p.y < innerHeight + 40);
  CONF.forEach((p) => {
    p.vy += 0.3;
    p.vx *= 0.985;
    p.x += p.vx;
    p.y += p.vy;
    p.r += p.vr;
    p.life -= 0.009;
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.life * 2);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    ctx.fillStyle = p.c;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  });
  if (CONF.length) craf = requestAnimationFrame(confTick);
  else {
    craf = 0;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
  }
}
export function showLevelUp(L) {
  const o = document.createElement('div');
  o.className = 'overlay';
  o.innerHTML = `<div class="lvlup" role="dialog" aria-modal="true" aria-label="Subiste de nivel"><div class="label">¡Subiste de nivel!</div><div class="n">${L.lvl}</div><h2>${L.name}</h2><p class="muted">Cada nivel pide un poco más de XP. Sigue así.</p><button class="btn" type="button">Continuar</button></div>`;
  document.body.appendChild(o);
  const close = () => o.remove();
  o.querySelector('button').addEventListener('click', close);
  o.addEventListener('click', (e) => {
    if (e.target === o) close();
  });
  o.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
  o.querySelector('button').focus();
  const r = o.querySelector('.n').getBoundingClientRect();
  setTimeout(() => burst(r.left + r.width / 2, r.top + r.height / 2, 140, 1.3), 150);
}
