/**
 * Etiquetas de familia con su color y fuente.
 */
import { FAM } from '../data/families.js';
import { esc } from '../lib/text.js';

export const famStyle = (f) => `--h:${FAM[f].h};--ff:${FAM[f].f};--fwt:${FAM[f].w}`;
export const famChip = (f) => `<span class="chip" style="${famStyle(f)}">${FAM[f].n}</span>`;
export const famWord = (f, t) => `<span class="w fw" style="${famStyle(f)}">${esc(t)}</span>`;
export const srcChip = (s) => `<span class="chip src">${esc(s)}</span>`;
