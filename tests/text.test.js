import { describe, it, expect } from 'vitest';
import { norm, esc, md, shuffle } from '../src/lib/text.js';

describe('utilidades de texto', () => {
  it('norm ignora mayúsculas, apóstrofos curvos y signos', () => {
    expect(norm('  Don’t,  STOP! ')).toBe("don't stop");
  });
  it('esc evita HTML', () => expect(esc('<b>"x"&</b>')).toBe('&lt;b&gt;&quot;x&quot;&amp;&lt;/b&gt;'));
  it('md convierte **negrita** y *cursiva*', () => expect(md('**a** y *b*')).toBe('<b>a</b> y <i>b</i>'));
  it('shuffle no pierde elementos ni cambia el original', () => {
    const a = [1, 2, 3, 4, 5];
    const b = shuffle(a);
    expect(a).toEqual([1, 2, 3, 4, 5]);
    expect([...b].sort()).toEqual(a);
  });
});
