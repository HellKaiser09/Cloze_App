// Revisa que el contenido de estudio esté bien formado.
// Si agregas preguntas nuevas y algo falla aquí, el mensaje dice cuál y por qué.
import { describe, it, expect } from 'vitest';
import { GV, GV_TAG } from '../src/data/bank-gv.js';
import { DLG, DLG_TAG } from '../src/data/bank-dlg.js';
import { LIS, LIS_TAG } from '../src/data/bank-lis.js';
import { GUIDE } from '../src/data/guide.js';

const gvTag = (i) => GV[i][7] || GV_TAG[i];
const lisText = (item) =>
  item[2]
    .map((l) => l[1])
    .join(' ')
    .toLowerCase();
const dlgText = (item) =>
  item[0]
    .map((l) => l[1])
    .join(' ')
    .toLowerCase();

describe('Gramática y vocabulario', () => {
  it.each(GV.map((q, i) => [i, q]))('pregunta %i está completa', (i, q) => {
    expect(q[0], 'falta el hueco ___').toContain('___');
    expect(q[1], 'deben ser 4 opciones').toHaveLength(4);
    expect(new Set(q[1]).size, 'opciones repetidas').toBe(4);
    expect(q[2], 'la correcta va primero (índice 0)').toBe(0);
    expect(q[3] && q[4], 'faltan la pista o la regla').toBeTruthy();
    expect(gvTag(i), 'falta el tema (GV_TAG o columna 8)').toBeTruthy();
  });
  it('cada tema de gramática existe en la guía', () => {
    const ids = new Set(GUIDE.filter((g) => g.sec === 'gv').map((g) => g.id));
    const missing = GV.map((_, i) => gvTag(i)).filter((t) => !ids.has(t));
    expect([...new Set(missing)]).toEqual([]);
  });
});

describe('Diálogos', () => {
  it('hay una etiqueta por diálogo', () => expect(DLG_TAG).toHaveLength(DLG.length));
  it.each(DLG.map((d, i) => [i, d]))('diálogo %i está completo', (i, d) => {
    expect(d[2], 'deben ser 3 opciones').toHaveLength(3);
    expect(d[3]).toBeGreaterThanOrEqual(0);
    expect(d[3]).toBeLessThan(3);
    expect(dlgText(d), 'la frase clave debe aparecer en el diálogo').toContain(
      String(d[4])
        .toLowerCase()
        .replace(/[.!?…]+$/, ''),
    );
  });
});

describe('Listening', () => {
  it('hay etiquetas por audio', () => expect(LIS_TAG).toHaveLength(LIS.length));
  it.each(LIS.map((a, i) => [i, a]))('audio %i está completo', (i, a) => {
    expect(a[3].length, '1 o 2 preguntas por audio').toBeGreaterThanOrEqual(1);
    expect(a[3].length).toBeLessThanOrEqual(2);
    for (const q of a[3]) {
      expect(q[1], 'deben ser 3 opciones').toHaveLength(3);
      expect(q[2]).toBeLessThan(q[1].length);
      expect(lisText(a), `la pista «${q[4]}» debe oírse en el audio`).toContain(String(q[4]).toLowerCase());
    }
  });
});

describe('Fichas por tema', () => {
  it('los ids no se repiten', () => {
    const ids = GUIDE.map((g) => g.id);
    expect(ids.length).toBe(new Set(ids).size);
  });
  it.each(GUIDE.map((g) => [g.id, g]))('ficha %s tiene idea, tabla, errores y truco', (_, g) => {
    expect(g.idea && g.es && g.tip).toBeTruthy();
    expect(g.rows.length).toBeGreaterThan(0);
    expect(g.err.length).toBeGreaterThan(0);
  });
});
