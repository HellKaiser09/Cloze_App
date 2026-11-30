/**
 * Voz en inglés del dispositivo (Web Speech API).
 */
import { V, route } from './router.js';
import { S } from './storage.js';
import { viewSim } from '../features/simulator/simulator.js';

/* ---- Voz del dispositivo para el listening ---- */
let ttsVoices = [];
function loadVoices() {
  try {
    ttsVoices = speechSynthesis.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang));
  } catch (e) {
    ttsVoices = [];
  }
}
if ('speechSynthesis' in window) {
  loadVoices();
  try {
    speechSynthesis.addEventListener('voiceschanged', () => {
      const had = ttsVoices.length;
      loadVoices();
      if (!had && ttsVoices.length && route() === 'simulador' && V.mx && V.mx.phase === 'q') viewSim();
    });
  } catch (e) {}
}
export const ttsOK = () => 'speechSynthesis' in window && ttsVoices.length > 0;
export function speechStop() {
  try {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  } catch (e) {}
}
export function speak(lines, onEnd) {
  speechStop();
  const vs = ttsVoices,
    vA = vs.find((v) => /en.US/i.test(v.lang)) || vs[0],
    vB = vs.find((v) => v !== vA && /en.GB/i.test(v.lang)) || vs.find((v) => v !== vA) || vA;
  let i = 0;
  const next = () => {
    if (i >= lines.length) {
      onEnd && onEnd();
      return;
    }
    const [spk, txt] = lines[i++],
      u = new SpeechSynthesisUtterance(txt);
    u.voice = spk === 'B' ? vB : vA;
    u.lang = (u.voice && u.voice.lang) || 'en-US';
    u.rate = +(S.prefs.ttsRate || 0.95);
    if (spk === 'B' && vB === vA) u.pitch = 0.75;
    u.onend = () => setTimeout(next, 380);
    u.onerror = () => next();
    speechSynthesis.speak(u);
  };
  next();
}
