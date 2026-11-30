/**
 * Pantalla de inicio (tablero bento).
 */
import { daysLeft, streak, todayCount } from '../../core/dates.js';
import { levelInfo } from '../../core/progress.js';
import { VIEWS } from '../../core/registry.js';
import { app } from '../../core/router.js';
import { dueList, mastered, totalWords } from '../../core/srs.js';
import { S } from '../../core/storage.js';
import { OPEN } from '../../data/cloze-texts.js';
import { BADGES } from '../../data/levels.js';
import { HUB, secStats } from '../hubs/hubs.js';
import { famStyle } from '../../ui/chips.js';
import { I } from '../../ui/icons.js';
import { topBar } from '../../ui/topbar.js';
import { fcTile } from '../flashcards/tile.js';

/* ---------- Inicio ---------- */
function viewHome() {
  const L = levelInfo(),
    dl = daysLeft(),
    tc = todayCount(),
    st = streak();
  const due = dueList().length;
  const m = mastered();
  app.innerHTML = `${topBar()}
  <div class="stack">
    <section class="dash">
      <div class="panel lvl stack" style="gap:10px">
        <div class="label">Nivel ${L.lvl}</div>
        <div class="row" style="align-items:baseline;gap:10px"><h2>${L.name}</h2><span class="muted mono" style="font-size:14px"><span data-count="${S.xp}">${S.xp}</span> XP</span></div>
        <div class="bar xpb" role="progressbar" aria-label="Progreso al siguiente nivel" aria-valuenow="${Math.round(L.pct * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${(L.pct * 100).toFixed(1)}%"></i></div>
        <div class="note">${L.toNext} XP para el siguiente nivel · ${m} de ${totalWords()} palabras dominadas</div>
      </div>
      <div class="panel stats">
        <div class="stat"><b style="color:var(--xp)" data-count="${st}">${st}</b><small><span class="flame" style="color:var(--xp)">${I.flame}</span> días de racha</small></div>
        <div class="stat"><b data-count="${dl >= 0 ? dl : 0}">${dl >= 0 ? dl : 0}</b><small>días para el examen</small></div>
        <div class="goal" style="grid-column:1/-1">
          <div class="row"><span class="label">Meta de hoy</span><span class="spacer"></span><b>${tc} / ${S.goal}</b></div>
          <div class="bar"><i style="width:${Math.min(100, (tc / S.goal) * 100)}%;${tc >= S.goal ? 'background:var(--good)' : ''}"></i></div>
        </div>
      </div>
    </section>
    <section class="modes" aria-label="Secciones del examen">
      <button class="mode wide primary" data-act="go" data-to="simulador"><div class="scene sc-sim" aria-hidden="true"><i class="clock"></i><span>G</span><span>D</span><span>C</span><span>L</span></div><span class="txt"><h3>Simulacro del examen</h3><p>Las 4 secciones con los tiempos reales.</p></span><span class="meta">${S.mocks.length} hechos</span></button>
      ${['gv', 'dlg', 'lis', 'cloze']
        .map((k) => {
          const H = HUB[k],
            st = secStats(k);
          const sub =
            k === 'cloze' ? `${st.openDone}/${OPEN.length} textos` : `${st.done}/${st.total} fichas`;
          return `<button class="mode sec-tile" data-act="go" data-to="s-${k}">${H.scene}<h3>${H.s}</h3><p>${k === 'gv' ? 'Gramática, vocabulario y conectores.' : k === 'dlg' ? 'Frases hechas: ¿qué quiso decir?' : k === 'lis' ? 'Audios con técnicas para no caer en trampas.' : 'Una palabra por hueco, con pistas.'}</p><span class="meta"><span>${sub}</span>${st.last != null ? `<span class="fscore" style="color:${st.last >= 80 ? 'var(--good)' : 'var(--near)'}">${st.last}%</span>` : ''}</span></button>`;
        })
        .join('')}
      ${fcTile('all')}
      <button class="mode wide" data-act="go" data-to="progreso"><div class="scene sc-prog" aria-hidden="true">${['cnc', 'cau', 'con', 'tim', 'ccl'].map((f, i) => `<i style="${famStyle(f)};--t:${[0.5, 0.9, 0.7, 1, 0.6][i]};--d:${i}"></i>`).join('')}</div><span class="txt"><h3>Progreso</h3><p>Tu racha, tus días de estudio y tus logros.</p></span><span class="meta">${Object.keys(S.badges).length}/${BADGES.length} logros</span></button>
    </section>
    <p class="note">Sugerencia: ${dl <= 3 ? 'haz un simulacro completo, repasa tu sección más débil y usa Pistas rápidas en el camión con «Mis errores».' : due > 0 ? `empieza con tus ${due} tarjetas pendientes y luego haz un Open Cloze.` : 'haz un Open Cloze y repasa tus errores en Pistas rápidas.'}</p>
  </div>`;
}
Object.assign(VIEWS, { inicio: viewHome });
