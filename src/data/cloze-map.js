/**
 * Mapa de pistas («si ves X → pon Y») y errores frecuentes.
 */

export const MAPA = [
  [
    'Pistas que vienen DESPUÉS del hueco',
    [
      ['un **or** más adelante', '**either**', 'either'],
      ['un **nor** más adelante', '**neither**', 'neither'],
      ['sujeto + verbo completos', 'relativo: **who / which / where / whose**', 'where'],
      ['*___ **to*** + causa', '**due / thanks / owing**', 'due'],
      ['*in ___ **to*** + verbo base', '**order**', 'order'],
      ['*in ___ **of*** + contraste', '**spite**', ''],
      ['*___ **of*** al inicio, con contraste', '**Regardless**', ''],
      ['verbo con *-ing*', 'auxiliar be: **is / are / was / were**', 'be_ing'],
      ['participio (*-ed, done, been*)', 'auxiliar have: **have / has / had**', 'have_pp'],
      ['verbo base', '**will / can / could / must** o **to**', 'modal'],
      ['un número o algo comparado después de *more / less / -er*', '**than**', 'than'],
    ],
  ],
  [
    'Pistas que vienen ANTES del hueco',
    [
      ['***so*** + adjetivo + ___', '**that**', 'that_so'],
      ['***such (a)*** + sustantivo + ___', '**that**', 'that_so'],
      ['***get / be used*** ___', '**to** (+ *-ing*)', 'used_to'],
      ['***known*** ___', '**for**', 'known_for'],
      ['***come*** ___ (+ algo que encuentras)', '**across**', 'across'],
      ['***take advantage*** ___', '**of**', 'of_adv'],
      ['***choose*** ___ (+ lista)', '**from**', 'from_choose'],
      ['***with*** ___ (facilidad)', '**ease** (sustantivo, no *easy*)', 'ease'],
      ['***give*** ___ (rendirse)', '**up**', 'up'],
      ['***sooner*** ___ ***later***', '**or**', 'sooner'],
      ['***will / can / could / must*** + ___', 'verbo **base**', 'modal'],
    ],
  ],
  [
    'Relativos',
    [
      ['persona', '**who**', 'who'],
      ['cosa', '**which / that**', 'which'],
      ['lugar (y la oración ya está completa)', '**where**', 'where'],
      ['algo que le pertenece a alguien («cuyo»)', '**whose**', 'whose'],
      ['después de coma o de preposición', 'solo **which**', 'which'],
    ],
  ],
  [
    'Preposiciones de tiempo (zoom: in → on → at)',
    [
      ['años, meses, partes del día', '**in** (*in 2041, in May, in the morning*)', 't_in'],
      ['días y fechas (si hay día, gana *on*)', '**on** (*on Monday, on May 5th*)', 't_on'],
      ['punto exacto', '**at** (*at 6 pm, at the end of*)', 't_at'],
      ['⚠️ de memoria', '**at** night', 'night'],
      ['cantidad de tiempo', '**for** (*for ten years*)', 't_for'],
      ['punto de inicio', '**since** (*since 2020*)', 't_since'],
    ],
  ],
  [
    'Conectores',
    [
      ['*as the years went by* (ya hay verbo)', '**as** = conforme', 'when'],
      ['contraste en la misma oración', '**although / though**', 'although'],
      ['*sunny ___ not too hot*', '**but**', 'but'],
      ['se explica una causa', '**because / as / since**', 'because'],
      ['el momento', '**when / once**', 'when'],
      ['; ___ , con contraste', '**however**', 'however'],
      ['= if not', '**unless**', 'unless'],
    ],
  ],
];
export const ERRORES = [
  ['*despite of*', 'no existe; despite va solo', '*despite* / *in spite of*'],
  ['*so … so*', 'la pareja de so es that', '*so … that*'],
  ['*will are*, *could are*', 'después de un modal va el verbo base', '*will be*, *could wait*'],
  ['*had planning*', '-ing va con be, no con have', '*are planning*'],
  ['*more of ten thousand*', 'para comparar se usa than', '*more than*'],
  ['*get used of*', 'la preposición es to', '*get used to*'],
  ['*with easy*', 'después de una preposición va un sustantivo', '*with ease*'],
  ['*a ship who*', 'who es solo para personas', '*a ship which / that*'],
  ['*on the beginning*', 'on es para días', '*at / in the beginning*'],
  ['*assist* = asistir', 'assist = ayudar', '*attend* = asistir'],
  ['Cambiar el texto', 'en el examen solo se llena el hueco', 'no tocar el resto'],
  ['Dejar el hueco vacío', 'punto perdido seguro', 'siempre escribir algo'],
];
