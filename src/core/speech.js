/**
 * Audio del listening y de los diálogos.
 *  1. Si existe el audio grabado (voces británicas en public/audio/), se usa ese.
 *  2. Si no, se usa la voz en inglés del dispositivo (Web Speech API).
 *  3. Si tampoco hay voz, la app muestra el texto.
 * Los audios se generan con `npm run voces` (ver scripts/voces.py).
 */
import { V, render, route } from './router.js';
import { S } from './storage.js';
import { voicePlan } from '../lib/voices.js';
import { viewSim } from '../features/simulator/simulator.js';

/* ---- Audios grabados ---- */
const clips = new Set();
const AUDIO_DIR = `${import.meta.env.BASE_URL}audio/`;
fetch(AUDIO_DIR + 'manifest.json')
  .then((r) => (r.ok ? r.json() : null))
  .then((m) => {
    if (!m || !Array.isArray(m.clips) || !m.clips.length) return;
    m.clips.forEach((id) => clips.add(id));
    if (['simulador', 's-lis', 's-dlg'].includes(route()) && !(V.mx && V.mx.playing)) render();
  })
  .catch(() => {});

const hasClips = (lines) => voicePlan(lines).every((c) => clips.has(c.id));

/* ---- Voz del dispositivo (respaldo) ---- */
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

/** ¿Hay forma de escuchar algo? (audios grabados o voz del dispositivo) */
export const audioOK = () => clips.size > 0 || ttsOK();
/** ¿Se pueden escuchar estas líneas? */
export const canPlay = (lines) => hasClips(lines) || ttsOK();

/* ---- Reproducción ---- */
let player = null; // un solo <audio> reutilizado (iPhone solo deja sonar el que ya se activó con un toque)
let token = 0; // cambia al detener: corta la cadena de líneas en curso

export function speechStop() {
  token++;
  try {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  } catch (e) {}
  if (player) player.pause();
}

/** Velocidad elegida: «Normal» (0.95) o «Lenta» (0.8). */
const rate = () => +(S.prefs.ttsRate || 0.95);

function playClips(plan, onEnd, my) {
  player = player || new Audio();
  player.preservesPitch = true;
  let i = 0;
  const next = () => {
    if (my !== token) return;
    if (i >= plan.length) return onEnd && onEnd();
    const c = plan[i++];
    player.src = AUDIO_DIR + c.id + '.mp3';
    player.playbackRate = rate() < 0.9 ? 0.85 : 1;
    player.onended = () => setTimeout(next, 350);
    player.onerror = () => next();
    player.play().catch(() => next());
  };
  next();
}

function playTTS(lines, onEnd, my) {
  const vs = ttsVoices,
    vA = vs.find((v) => /en.GB/i.test(v.lang)) || vs.find((v) => /en.US/i.test(v.lang)) || vs[0],
    vB = vs.find((v) => v !== vA && /en.GB/i.test(v.lang)) || vs.find((v) => v !== vA) || vA;
  let i = 0;
  const next = () => {
    if (my !== token) return;
    if (i >= lines.length) return onEnd && onEnd();
    const [spk, txt] = lines[i++],
      u = new SpeechSynthesisUtterance(txt);
    u.voice = spk === 'B' ? vB : vA;
    u.lang = (u.voice && u.voice.lang) || 'en-GB';
    u.rate = rate();
    if (spk === 'B' && vB === vA) u.pitch = 0.75;
    u.onend = () => setTimeout(next, 380);
    u.onerror = () => next();
    speechSynthesis.speak(u);
  };
  next();
}

/** Reproduce las líneas [[hablante, texto], …] y llama a onEnd al terminar. */
export function speak(lines, onEnd) {
  speechStop();
  const my = token;
  if (hasClips(lines)) playClips(voicePlan(lines), onEnd, my);
  else if (ttsOK()) playTTS(lines, onEnd, my);
  else if (onEnd) onEnd();
}
