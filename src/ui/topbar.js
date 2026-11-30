/**
 * Barra superior: título, XP, combo, tema y estado de guardado.
 */
import { combo } from '../core/progress.js';
import { sync } from '../core/storage.js';
import { shownXP } from './fx.js';
import { I } from './icons.js';

export function syncPill() {
  if (sync === 'ok')
    return `<span class="pill sync" id="sync" title="Tu progreso se guarda en tu cuenta">${I.cloud} Sincronizado</span>`;
  const off = 'serviceWorker' in navigator && navigator.serviceWorker.controller;
  return `<span class="pill sync" id="sync" title="${off ? 'Ya puedes abrirla sin internet' : 'Ábrela una vez con internet para guardarla en el dispositivo'}" style="${off ? 'color:var(--good)' : ''}">${I.device} ${off ? 'Lista sin internet' : 'Falta guardarla'}</span>`;
}
function themeBtn() {
  const dark = isDark();
  return `<button class="iconbtn" data-act="theme" aria-label="Cambiar tema">${dark ? I.sun : I.moon}</button>`;
}
export function isDark() {
  const t = document.documentElement.getAttribute('data-theme');
  if (t) return t === 'dark';
  return matchMedia('(prefers-color-scheme: dark)').matches;
}
export function topBar(title) {
  if (!title)
    return `<header class="top"><div class="brand">Word<span class="spark" aria-hidden="true"></span>Forge</div><span class="spacer"></span>${syncPill()}${themeBtn()}</header>`;
  return `<header class="top"><button class="iconbtn" data-act="home" aria-label="Volver al inicio">${I.back}</button><div class="viewtitle">${title}</div><span class="spacer"></span><span class="pill xp" id="xpPill">${shownXP} XP</span><span class="pill${combo >= 5 ? ' fire' : ''}" id="comboPill"${combo > 1 ? '' : ' hidden'}>Combo x${combo}</span><div class="combobar${comboPrev >= 5 ? ' fire' : ''}" id="comboBar" aria-hidden="true"><i style="width:${Math.min(comboPrev, 5) * 20}%"></i></div></header>`;
}
export let comboPrev = 0;
export function setComboPrev(v) {
  return (comboPrev = v);
}
export function updateTopPills() {
  const c = document.getElementById('comboPill');
  if (c) {
    c.hidden = combo < 2;
    c.textContent = 'Combo x' + combo;
    c.classList.toggle('fire', combo >= 5);
  }
}
export function paintComboBar() {
  const b = document.getElementById('comboBar');
  comboPrev = combo;
  if (!b) return;
  requestAnimationFrame(() => {
    b.firstChild.style.width = Math.min(combo, 5) * 20 + '%';
    b.classList.toggle('fire', combo >= 5);
  });
}
