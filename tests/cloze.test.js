import { describe, it, expect } from 'vitest';
import { OPEN } from '../src/data/cloze-texts.js';
import { OT } from '../src/data/cloze-types.js';
import { TRAPS } from '../src/data/traps.js';
import { WORDS, FORM_INDEX } from '../src/data/words.js';
import { norm } from '../src/lib/text.js';

describe('Open Cloze', () => {
  it.each(OPEN.map((t) => [t[0], t]))('«%s»: un hueco {_} por respuesta', (_, t) => {
    const gaps = (t[2].match(/\{_\}/g) || []).length;
    expect(gaps).toBe(t[3].length);
  });
  it.each(OPEN.map((t) => [t[0], t]))('«%s»: cada hueco tiene tipo conocido y una sola palabra', (_, t) => {
    for (const g of t[3]) {
      expect(OT[g[0]], `tipo «${g[0]}» no existe en OT`).toBeTruthy();
      for (const ans of g[1].split('|'))
        expect(ans.trim().split(/\s+/), `«${ans}» no es una sola palabra`).toHaveLength(1);
    }
  });
});

describe('Trampas', () => {
  it.each(TRAPS.map((t) => [t[0], t]))('«%s»: la respuesta está entre las opciones', (_, t) => {
    for (const [sentence, opts] of t[2]) {
      // «as ... as» lleva dos llaves: se juntan las dos partes.
      const ans = [...sentence.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]).join(' ');
      expect(opts.map(norm)).toContain(norm(ans));
    }
  });
});

describe('Conectores', () => {
  it('cada palabra tiene id y formas', () => {
    for (const w of WORDS) expect(w.forms.length).toBeGreaterThan(0);
  });
  it('el índice de formas apunta a palabras existentes', () => {
    for (const id of Object.values(FORM_INDEX)) expect(WORDS.find((w) => w.id === id)).toBeTruthy();
  });
});
