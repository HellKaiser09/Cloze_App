/**
 * Plan de voces británicas para los audios grabados (Kokoro, voces bf_/bm_).
 * Es puro (sin navegador) para que lo usen igual la app y el script que genera los audios.
 *
 * Cada diálogo recibe una pareja de voces (A y B de distinto género), elegida por su texto,
 * así siempre suena igual. El nombre del archivo depende de voz + texto: si cambias una línea,
 * se genera un audio nuevo para esa línea.
 */

// Las 4 voces británicas con mejor calidad. A y B siempre son de distinto género.
export const VOICE_PAIRS = [
  ['bf_emma', 'bm_george'],
  ['bm_fable', 'bf_isabella'],
  ['bf_isabella', 'bm_george'],
  ['bm_fable', 'bf_emma'],
];

/** Hash FNV-1a de 32 bits, en hexadecimal (estable entre navegador y Node). */
export function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/** lines: [[hablante 'A'|'B', texto], …] → [{ spk, text, voice, id }] */
export function voicePlan(lines) {
  const pair = VOICE_PAIRS[parseInt(hash(lines.map((l) => l[1]).join('\n')), 16) % VOICE_PAIRS.length];
  return lines.map(([spk, text]) => {
    const voice = spk === 'B' ? pair[1] : pair[0];
    return { spk, text, voice, id: hash(voice + '|' + text) };
  });
}
