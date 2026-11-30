import { describe, it, expect } from 'vitest';
import { deckOf, DECK_SECS } from '../src/features/flashcards/decks.js';

describe('Tarjetas', () => {
  it.each(DECK_SECS)('la sección %s tiene tarjetas', (sec) => {
    expect(deckOf(sec).length).toBeGreaterThan(0);
  });
  it('los ids no se repiten (el avance se guarda por id)', () => {
    const ids = deckOf('all').map((c) => c.id);
    const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dup).toEqual([]);
  });
  it('cada tarjeta tiene frente y reverso', () => {
    for (const c of deckOf('all')) {
      expect(c.front.trim(), c.id).not.toBe('');
      expect(String(c.back).trim(), c.id).not.toBe('');
    }
  });
});
