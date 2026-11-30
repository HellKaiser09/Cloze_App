/**
 * Botón tipo bento para abrir las tarjetas de una sección (o de todas).
 */
import { fcCounts } from './flashcards.js';

const SAMPLE = {
  all: ['unless', 'a menos que'],
  gv: ['unless', 'a menos que'],
  dlg: ['cup of tea', 'lo mío'],
  lis: ['due to', 'debido a'],
  cloze: ['so + adj', 'that'],
};
const TEXT = {
  all: ['Tarjetas de todo', 'Repaso del día: gramática, frases, listening y cloze.'],
  gv: ['Tarjetas', 'Las reglas de cada ficha y sus errores típicos, para repasar rápido.'],
  dlg: ['Tarjetas de frases', 'Frase hecha al frente, qué significa atrás.'],
  lis: ['Tarjetas', 'Las técnicas del listening y sus trampas típicas.'],
  cloze: ['Tarjetas', 'Mapa de pistas, tipos de hueco y errores frecuentes.'],
};

export function fcTile(sec) {
  const c = fcCounts(sec);
  if (!c.total) return '';
  const [a, b] = SAMPLE[sec];
  const [h, p] = TEXT[sec];
  const meta = c.due ? `${c.due} para hoy` : c.fresh ? `${c.fresh} nuevas` : 'Al día';
  return `<button class="mode wide fc-tile" data-act="fcOpen" data-s="${sec}"><div class="scene" aria-hidden="true"><div class="mini-flip"><span class="mf a">${a}</span><span class="mf b">${b}</span></div></div><span class="txt"><h3>${h}</h3><p>${p}</p></span><span class="meta">${meta}${c.due && c.fresh ? ` · ${c.fresh} nuevas` : ''}</span></button>`;
}
