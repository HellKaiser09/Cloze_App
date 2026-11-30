/**
 * Secciones del examen: nombre, número de preguntas y tiempo.
 */

export const SEC = {
  gv: {
    n: 'Gramática y vocabulario',
    per: 40,
    desc: 'preguntas · 40 s cada una · 4 opciones',
    tip: 'Lee la oración completa antes de ver las opciones. Si dudas, elige la que mejor encaje y sigue: 40 segundos se van rápido.',
  },
  dlg: {
    n: 'Comprensión del significado',
    per: 60,
    desc: 'diálogos · 60 s cada uno · 3 opciones',
    tip: 'Busca la expresión clave: casi siempre es una frase hecha. No la traduzcas palabra por palabra; piensa qué quiere decir la persona.',
  },
  cloze: {
    n: 'Cloze test',
    per: 300,
    desc: 'texto · 5 minutos · una palabra por hueco',
    tip: 'Lee todo rápido (30 s). Luego mira 3 palabras antes y 3 después de cada hueco. Nunca dejes huecos vacíos.',
  },
  lis: {
    n: 'Listening',
    per: 180,
    desc: 'audios · 3 min por audio · 1 o 2 preguntas',
    tip: 'Lee las preguntas ANTES de escuchar. Cuidado con los números o lugares que se mencionan pero no son la respuesta.',
  },
};
export const SEC_ORDER = ['gv', 'dlg', 'cloze', 'lis'];
