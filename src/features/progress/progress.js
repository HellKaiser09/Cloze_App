/**
 * Pantalla de progreso, exportar/importar e instalar.
 */
import { daysLeft, keyFromNum, streak, today } from '../../core/dates.js';
import { levelInfo } from '../../core/progress.js';
import { installEvt } from '../../core/pwa.js';
import { VIEWS } from '../../core/registry.js';
import { V, app } from '../../core/router.js';
import { famMastery, mastered, totalWords } from '../../core/srs.js';
import { S } from '../../core/storage.js';
import { FAM, FAM_KEYS } from '../../data/families.js';
import { BADGES } from '../../data/levels.js';
import { WORDS } from '../../data/words.js';
import { exportCode } from '../transfer/transfer.js';
import { esc } from '../../lib/text.js';
import { famStyle } from '../../ui/chips.js';
import { topBar } from '../../ui/topbar.js';

/* ---------- Progreso ---------- */
export function viewProgress() {
  const L = levelInfo(),
    dl = Math.max(0, daysLeft()),
    m = mastered(),
    st = streak();
  const fams = FAM_KEYS.map((f) => ({ f, m: famMastery(f) })).sort((a, b) => a.m - b.m);
  const hard = WORDS.filter((w) => S.words[w.id] && S.words[w.id].bad > 0)
    .sort((a, b) => S.words[b.id].bad - S.words[a.id].bad)
    .slice(0, 12);
  const notMastered = totalWords() - m,
    perDay = dl > 0 ? Math.ceil(notMastered / dl) : notMastered;
  const last14 = [];
  for (let i = 13; i >= 0; i--) {
    const k = keyFromNum(today() - i);
    last14.push({ k, v: S.days[k] || 0 });
  }
  const maxV = Math.max(S.goal, ...last14.map((x) => x.v));
  const confirmReset = V.reset;
  app.innerHTML = `${topBar('Progreso')}<div class="stack">
    <section class="panel stats" style="grid-template-columns:repeat(4,1fr)">
      <div class="stat"><b data-count="${L.lvl}">${L.lvl}</b><small>nivel · ${L.name}</small></div>
      <div class="stat"><b style="color:var(--xp)" data-count="${S.xp}">${S.xp}</b><small>XP totales</small></div>
      <div class="stat"><b data-count="${st}">${st}</b><small>días de racha</small></div>
      <div class="stat"><b data-count="${S.bestCombo}">${S.bestCombo}</b><small>mejor combo</small></div>
    </section>
    <section class="panel stack">
      <div class="row"><h3 style="font-size:18px">Últimos 14 días</h3><span class="spacer"></span><span class="note">línea = meta diaria</span></div>
      <svg viewBox="0 0 280 90" width="100%" height="110" role="img" aria-label="Respuestas por día en los últimos 14 días" style="overflow:visible">
        <line x1="0" x2="280" y1="${80 - (S.goal / maxV) * 70}" y2="${80 - (S.goal / maxV) * 70}" stroke="var(--line)" stroke-dasharray="3 3"/>
        ${last14
          .map((d, i) => {
            const h = (d.v / maxV) * 70;
            return `<rect x="${i * 20 + 3}" y="${80 - h}" width="14" height="${Math.max(h, 1)}" rx="3" fill="${d.v >= S.goal ? 'var(--good)' : 'var(--accent)'}" opacity="${d.v ? 1 : 0.25}"><title>${d.k}: ${d.v}</title></rect>`;
          })
          .join('')}
        <text x="0" y="90" font-size="9" fill="var(--muted)" font-family="var(--f-mono)">${last14[0].k.slice(5)}</text>
        <text x="280" y="90" font-size="9" fill="var(--muted)" text-anchor="end" font-family="var(--f-mono)">hoy</text>
      </svg>
    </section>
    <section class="panel stack">
      <div class="row"><h3 style="font-size:18px">Dominio por familia</h3><span class="spacer"></span><span class="note">de la más débil a la más fuerte</span></div>
      ${fams.map((x) => `<div class="famrow" style="${famStyle(x.f)}"><span class="name">${FAM[x.f].n}</span><div class="bar"><i style="width:${(x.m * 100).toFixed(0)}%"></i></div><button data-act="practiceFam" data-f="${x.f}">Practicar</button></div>`).join('')}
    </section>
    <section class="panel stack">
      <h3 style="font-size:18px">Tu plan hacia el examen</h3>
      <p>Tienes <b>${m}</b> de <b>${totalWords()}</b> palabras dominadas. Faltan <b>${dl}</b> días: con unas <b>${perDay}</b> palabras nuevas o repasadas al día llegas cubriendo todo.</p>
      <div class="row" style="align-items:flex-end;gap:14px">
        <label class="field">Fecha del examen<input type="date" id="examDate" value="${esc(S.examDate)}"></label>
        <label class="field">Meta diaria (respuestas)<input type="number" id="goalInput" min="5" max="200" step="5" value="${S.goal}" style="width:8em"></label>
      </div>
      <div class="row"><span style="font-size:14px;font-weight:700">Conectores extra de nivel C1 (${WORDS.filter((w) => w.c1).length})</span><div class="seg" role="group" aria-label="Conectores extra C1"><button data-act="pref" data-k="c1" data-v="1" aria-pressed="${S.prefs.c1 !== '0'}">Incluir</button><button data-act="pref" data-k="c1" data-v="0" aria-pressed="${S.prefs.c1 === '0'}">Solo los del PDF</button></div></div>
    </section>
    ${hard.length ? `<section class="panel stack"><h3 style="font-size:18px">Las que más te cuestan</h3><div class="hard">${hard.map((w) => `<span>${esc(w.w)} <em>×${S.words[w.id].bad}</em></span>`).join('')}</div></section>` : ''}
    <section class="panel stack"><h3 style="font-size:18px">Logros</h3><div class="badges">${BADGES.map((b) => `<div class="badge ${S.badges[b[0]] ? 'on' : ''}"><b>${b[1]}</b><small>${b[2]}</small></div>`).join('')}</div></section>
    <section class="panel stack">
      <h3 style="font-size:18px">Pasar tu progreso a otro dispositivo</h3>
      <ol class="steps"><li>Aquí toca <b>Exportar</b> y copia el código (o descarga el archivo).</li><li>Mándatelo por WhatsApp, correo o notas.</li><li>En el otro dispositivo entra a Progreso, toca <b>Importar</b> y pégalo.</li></ol>
      <p class="note">Al importar se <b>combina</b> con lo que ya tengas: de cada palabra se queda el avance más alto y se juntan XP, días y logros. No se pierde nada.</p>
      <div class="row"><button class="btn small" data-act="xferOpen" data-m="export">Exportar</button><button class="btn line small" data-act="xferOpen" data-m="import">Importar</button>${installEvt ? `<button class="btn ghost small" data-act="install">Instalar como app</button>` : ''}</div>
      ${V.xfer === 'export' ? `<textarea id="xferOut" class="xfer" readonly rows="4" aria-label="Código de tu progreso">${esc(exportCode())}</textarea><div class="row"><button class="btn small" data-act="copyCode">Copiar código</button><button class="btn ghost small" data-act="downloadCode">Descargar archivo</button></div>` : ''}
      ${V.xfer === 'import' ? `<textarea id="xferIn" class="xfer" rows="4" placeholder="Pega aquí tu código" aria-label="Código para importar"></textarea><div class="row"><button class="btn small" data-act="doImport">Importar y combinar</button><label class="btn ghost small" style="cursor:pointer">Abrir archivo<input type="file" id="xferFile" accept=".txt,.json,text/plain,application/json" hidden></label></div>` : ''}
      ${V.xferMsg ? `<p class="note" style="color:${V.xferOk ? 'var(--good)' : 'var(--bad)'};font-weight:700">${esc(V.xferMsg)}</p>` : ''}
    </section>
    <section class="stack" style="gap:8px">
      ${confirmReset ? `<div class="panel stack"><p><b>¿Borrar todo tu progreso?</b> Se pierden XP, racha, tarjetas y logros.</p><div class="row"><button class="btn" style="background:var(--bad)" data-act="resetYes">Sí, borrar</button><button class="btn ghost" data-act="resetNo">Cancelar</button></div></div>` : `<button class="btn line small" data-act="reset" style="align-self:flex-start">Reiniciar progreso</button>`}
      <p class="note">Tu progreso se guarda en este dispositivo. Exporta de vez en cuando como respaldo: si borras los datos del navegador, se pierde.</p>
    </section>
  </div>`;
}
Object.assign(VIEWS, { progreso: viewProgress });
