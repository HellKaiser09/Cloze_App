// Escribe scripts/clips.json: todas las líneas de Listening y Diálogos con su voz y su archivo.
// Lo usa scripts/voces.py para generar los audios. Se corre con: npm run voces
import { writeFileSync } from 'node:fs';
import { LIS } from '../src/data/bank-lis.js';
import { DLG } from '../src/data/bank-dlg.js';
import { voicePlan } from '../src/lib/voices.js';

const clips = new Map();
for (const item of LIS) for (const c of voicePlan(item[2])) clips.set(c.id, c);
for (const item of DLG) for (const c of voicePlan(item[0])) clips.set(c.id, c);

const list = [...clips.values()].map(({ id, voice, text }) => ({ id, voice, text }));
writeFileSync(new URL('./clips.json', import.meta.url), JSON.stringify(list, null, 1));
console.log(`${list.length} líneas para grabar → scripts/clips.json`);
