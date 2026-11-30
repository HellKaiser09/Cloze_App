import { describe, it, expect } from 'vitest';
import { hash, voicePlan, VOICE_PAIRS } from '../src/lib/voices.js';
import { LIS } from '../src/data/bank-lis.js';

describe('voces británicas', () => {
  it('el hash es estable (los nombres de los audios no deben cambiar)', () => {
    expect(hash('bf_emma|Hello')).toBe(hash('bf_emma|Hello'));
    expect(hash('a')).toMatch(/^[0-9a-f]{8}$/);
  });
  it('A y B siempre tienen voces de distinto género y británicas', () => {
    for (const [a, b] of VOICE_PAIRS) {
      expect(a.slice(0, 3)).toMatch(/^b[fm]_$/);
      expect(a[1]).not.toBe(b[1]);
    }
  });
  it('en un diálogo, A y B suenan distinto', () => {
    for (const item of LIS) {
      const plan = voicePlan(item[2]);
      const va = plan.find((c) => c.spk === 'A'),
        vb = plan.find((c) => c.spk === 'B');
      if (va && vb) expect(va.voice).not.toBe(vb.voice);
    }
  });
});
