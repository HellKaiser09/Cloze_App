/**
 * Trampas típicas (although/despite, so/such…).
 * Formato: [título, regla en HTML, [[oración con {respuesta}, opciones, por qué]]]
 */

/* Trampas: [título, regla simple, [[frase, opciones, por qué]]] */
export const TRAPS = [
  [
    'although vs despite',
    '<b>Although / even though</b> van con una <b>oración completa</b> (alguien + verbo). <b>Despite / in spite of</b> van con un <b>nombre o -ing</b>. Truco: si después hay «it was», «he was»… es although.',
    [
      [
        '{Although} it was cold, we went swimming.',
        ['although', 'despite'],
        'Después viene «it was cold»: sujeto + verbo → although.',
      ],
      [
        '{Despite} the cold, we went swimming.',
        ['although', 'despite'],
        'Después viene «the cold», un nombre → despite.',
      ],
      [
        '{In spite of} being tired, Marcus kept running.',
        ['even though', 'in spite of'],
        '«being tired» es -ing → in spite of.',
      ],
      [
        '{Even though} the Covenant was stronger, humanity resisted.',
        ['even though', 'in spite of'],
        '«the Covenant was stronger» tiene verbo → even though.',
      ],
      ['{Despite} feeling sick, I went to work.', ['although', 'despite'], '«feeling» es -ing → despite.'],
    ],
  ],
  [
    'because vs because of',
    '<b>Because / since</b> + oración (sujeto + verbo). <b>Because of / due to</b> + nombre. Piensa: «of» siempre necesita una cosa después.',
    [
      [
        'We stayed home {because} it was raining.',
        ['because', 'because of'],
        '«it was raining» tiene verbo → because.',
      ],
      [
        'We stayed home {because of} the rain.',
        ['because', 'because of'],
        '«the rain» es nombre → because of.',
      ],
      ['The flight was late {due to} the storm.', ['due to', 'because'], '«the storm» es nombre → due to.'],
      [
        'Artyom wore a mask {because} the air was toxic.',
        ['because', 'because of'],
        '«the air was toxic» tiene verbo → because.',
      ],
      [
        'Grace woke up alone {because of} an accident.',
        ['because', 'because of'],
        '«an accident» es nombre → because of.',
      ],
    ],
  ],
  [
    'but vs however',
    '<b>But</b> une dos ideas dentro de la misma oración con coma. <b>However</b> separa oraciones: va después de punto o punto y coma, y lleva coma después ( ; however, ).',
    [
      ['I was tired, {but} I finished.', ['but', 'however'], 'Solo hay coma antes → but.'],
      ['I was tired; {however}, I finished.', ['but', 'however'], 'Patrón ; ___, → however.'],
      [
        "Rocky can't see; {however}, he can hear very well.",
        ['but', 'however'],
        'Punto y coma antes y coma después → however.',
      ],
      [
        "Rocky can't see, {but} he can hear very well.",
        ['but', 'however'],
        'Solo coma antes, sin coma después → but.',
      ],
    ],
  ],
  [
    'so vs therefore',
    '<b>So</b> va después de una coma, dentro de la oración. <b>Therefore</b> va después de punto y coma o punto, y lleva coma ( ; therefore, ). Mismo significado, distinta puntuación.',
    [
      ['It was late, {so} we left.', ['so', 'therefore'], 'Coma antes, sin coma después → so.'],
      ['It was late; {therefore}, we left.', ['so', 'therefore'], 'Patrón ; ___, → therefore.'],
      ['Ryuji forgot his homework, {so} the teacher got angry.', ['so', 'therefore'], 'Coma antes → so.'],
      [
        'The data was clear; {therefore}, the team changed the plan.',
        ['so', 'therefore'],
        'Patrón ; ___, → therefore.',
      ],
    ],
  ],
  [
    'such as vs for example',
    '<b>Such as</b> va pegado al sustantivo y luego la lista: «games such as Halo». <b>For example / for instance</b> pueden abrir una oración nueva con coma.',
    [
      [
        'I love games {such as} Halo and Metro.',
        ['such as', 'for example'],
        'Pegado a «games» y directo a la lista → such as.',
      ],
      [
        'I love sci-fi games. {For example}, I play Halo every weekend.',
        ['such as', 'for example'],
        'Abre una oración nueva con coma → for example.',
      ],
      [
        'Bring warm clothes {such as} jackets and scarves.',
        ['such as', 'for example'],
        'Sustantivo + lista → such as.',
      ],
      [
        'Some books are long. {For instance}, Dune has more than 600 pages.',
        ['for instance', 'such as'],
        'Oración nueva con coma → for instance.',
      ],
    ],
  ],
  [
    'if vs unless vs in case',
    '<b>If</b> = si. <b>Unless</b> = si NO (a menos que). <b>In case</b> = por si acaso, para prevenir. Prueba cambiar unless por «if not» y ver si tiene sentido.',
    [
      ['{If} you study, you will pass.', ['if', 'unless', 'in case'], 'Condición normal → if.'],
      [
        "You won't pass {unless} you study.",
        ['if', 'unless', 'in case'],
        "= You won't pass if you don't study → unless.",
      ],
      [
        'Take your notes {in case} the teacher asks.',
        ['if', 'unless', 'in case'],
        'Las llevas para prevenir → in case.',
      ],
      [
        "The door won't open {unless} you have the key.",
        ['if', 'unless', 'in case'],
        "= if you don't have the key → unless.",
      ],
      [
        'Save your game {in case} the power goes out.',
        ['if', 'unless', 'in case'],
        'Guardas por prevención → in case.',
      ],
    ],
  ],
  [
    'finally vs eventually vs at last',
    '<b>Finally</b> = el último paso de una lista. <b>Eventually</b> = después de mucho tiempo o esfuerzo. <b>At last</b> = ¡por fin! (alivio tras esperar).',
    [
      [
        'First wash, then dry, and {finally} fold.',
        ['finally', 'eventually', 'at last'],
        'Último paso de una lista → finally.',
      ],
      [
        'We waited two hours. {At last}, the doctor called my name.',
        ['finally', 'eventually', 'at last'],
        'Alivio después de esperar → at last.',
      ],
      [
        'He failed many times, but he {eventually} became a pilot.',
        ['finally', 'eventually', 'at last'],
        'Después de mucho esfuerzo → eventually.',
      ],
      [
        'After years of war, peace {eventually} came to Sera.',
        ['finally', 'eventually', 'at last'],
        'Con el paso de los años → eventually.',
      ],
    ],
  ],
  [
    'during vs until vs as soon as',
    '<b>During</b> + sustantivo (un periodo: the movie, the exam). <b>Until</b> = hasta que. <b>As soon as</b> = en el momento en que.',
    [
      [
        'I slept {during} the flight.',
        ['during', 'until', 'as soon as'],
        '«the flight» es un periodo, sustantivo → during.',
      ],
      [
        'Wait here {until} I come back.',
        ['during', 'until', 'as soon as'],
        'Esperar hasta ese momento → until.',
      ],
      [
        'Call me {as soon as} you land.',
        ['during', 'until', 'as soon as'],
        'En el momento en que aterrices → as soon as.',
      ],
      ["Don't talk {during} the movie.", ['during', 'until', 'as soon as'], 'Periodo, sustantivo → during.'],
    ],
  ],
  [
    'unlike vs whereas',
    '<b>Unlike</b> + nombre (una persona o cosa). <b>Whereas</b> + oración completa. Los dos muestran contraste.',
    [
      [
        '{Unlike} her brother, Ana loves math.',
        ['unlike', 'whereas'],
        '«her brother» es un nombre → unlike.',
      ],
      [
        'Ana loves math, {whereas} her brother hates it.',
        ['unlike', 'whereas'],
        '«her brother hates it» tiene verbo → whereas.',
      ],
      ['{Unlike} Grunts, Elites rarely run away.', ['unlike', 'whereas'], '«Grunts» es un nombre → unlike.'],
      [
        'Grunts run away, {whereas} Elites keep fighting.',
        ['unlike', 'whereas'],
        '«Elites keep fighting» tiene verbo → whereas.',
      ],
    ],
  ],
  [
    'in order to vs for this purpose',
    '<b>In order to</b> + verbo base, dentro de la misma oración. <b>For this purpose</b> abre una oración nueva y se refiere a una meta ya dicha.',
    [
      [
        'I study {in order to} pass the exam.',
        ['in order to', 'for this purpose'],
        'Seguido de verbo «pass» → in order to.',
      ],
      [
        'We want to pass the exam. {For this purpose}, we made this app.',
        ['in order to', 'for this purpose'],
        'Oración nueva que retoma la meta → for this purpose.',
      ],
      [
        'She saves money {in order to} travel to Japan.',
        ['in order to', 'for this purpose'],
        'Seguido de verbo «travel» → in order to.',
      ],
    ],
  ],
  [
    'besides vs in addition',
    '<b>Besides</b> puede ir directo con un nombre (aparte de). <b>In addition</b> solo abre una oración con coma; con nombre necesita «to»: in addition to.',
    [
      ['{Besides} Spanish, I speak English.', ['besides', 'in addition'], 'Directo con un nombre → besides.'],
      [
        'I speak Spanish. {In addition}, I speak some English.',
        ['besides', 'in addition'],
        'Abre oración con coma → in addition.',
      ],
      [
        '{Besides} the rain, there was a lot of wind.',
        ['besides', 'in addition'],
        'Directo con «the rain» → besides.',
      ],
    ],
  ],
  [
    'similar to vs as ... as',
    '<b>Similar to</b> + nombre = parecido a. <b>As + adjetivo + as</b> = igual de… que. Si ves un adjetivo en medio, es as…as.',
    [
      ['My phone is {similar to} yours.', ['similar to', 'as ... as'], 'Sin adjetivo en medio → similar to.'],
      [
        'My phone is {as} fast {as} yours.',
        ['similar to', 'as ... as'],
        'Adjetivo «fast» en medio → as … as.',
      ],
      [
        "Her plan is {similar to} Shepard's plan.",
        ['similar to', 'as ... as'],
        'Parecido a + nombre → similar to.',
      ],
      [
        'This level is {as} hard {as} the last one.',
        ['similar to', 'as ... as'],
        'Adjetivo «hard» en medio → as … as.',
      ],
    ],
  ],
  [
    'although vs however',
    'Los dos expresan contraste, pero <b>although</b> une dos ideas en UNA oración (Although A, B). <b>However</b> empieza una oración NUEVA después de punto o punto y coma, y lleva coma. Truco: si después del hueco hay una coma pegada, es however.',
    [
      [
        '{Although} he was tired, he continued.',
        ['although', 'however'],
        'Une dos ideas en una sola oración, sin coma pegada → although.',
      ],
      [
        'He was tired. {However}, he continued.',
        ['although', 'however'],
        'Oración nueva + coma pegada → however.',
      ],
      [
        'The test was long; {however}, most students finished.',
        ['although', 'however'],
        'Patrón ; ___, → however.',
      ],
      [
        '{Although} the Covenant had more ships, the humans won.',
        ['although', 'however'],
        'Une dos ideas en una sola oración → although.',
      ],
    ],
  ],
  [
    'so that vs so as to',
    '<b>So that</b> + oración completa (alguien + verbo). <b>So as to / in order to</b> + verbo base, sin sujeto. Mira qué viene después: ¿una persona o directamente un verbo?',
    [
      [
        'I saved money {so that} I could travel.',
        ['so that', 'so as to'],
        'Después viene «I could»: sujeto + verbo → so that.',
      ],
      [
        'I saved money {so as to} travel.',
        ['so that', 'so as to'],
        'Después viene el verbo «travel» → so as to.',
      ],
      ['He whispered {so as to} avoid attention.', ['so that', 'so as to'], 'Verbo base «avoid» → so as to.'],
      [
        'Cortana opened the door {so that} the Chief could escape.',
        ['so that', 'so as to'],
        '«the Chief could escape» tiene sujeto → so that.',
      ],
    ],
  ],
  [
    'therefore vs thereby',
    '<b>Therefore</b> abre una oración con resultado ( ; therefore, ). <b>Thereby</b> va después de una coma y lo sigue un verbo en -ing: dice el resultado de la acción anterior.',
    [
      [
        'He missed the train; {therefore}, he was late.',
        ['therefore', 'thereby'],
        'Patrón ; ___, + oración → therefore.',
      ],
      [
        'He missed the train, {thereby} arriving late.',
        ['therefore', 'thereby'],
        'Coma + verbo en -ing → thereby.',
      ],
      [
        'She trained daily, {thereby} improving her time.',
        ['therefore', 'thereby'],
        'Seguido de «improving» (-ing) → thereby.',
      ],
      [
        'The data was wrong; {therefore}, the study was repeated.',
        ['therefore', 'thereby'],
        'Patrón ; ___, + oración → therefore.',
      ],
    ],
  ],
  [
    'provided that vs unless',
    '<b>Provided that</b> = solo si (condición que SÍ debe cumplirse). <b>Unless</b> = a menos que (si NO). Cambia unless por «if not» para comprobar.',
    [
      [
        'You can come {provided that} you are quiet.',
        ['provided that', 'unless'],
        'Puedes venir solo si estás callado → provided that.',
      ],
      [
        "You can't come {unless} you are quiet.",
        ['provided that', 'unless'],
        '= if you are not quiet → unless.',
      ],
      [
        'We will win {provided that} everyone helps.',
        ['provided that', 'unless'],
        'Ganamos solo si todos ayudan → provided that.',
      ],
      [
        'We will lose {unless} everyone helps.',
        ['provided that', 'unless'],
        "= if everyone doesn't help → unless.",
      ],
    ],
  ],
  [
    'regardless of vs although',
    '<b>Regardless of / notwithstanding</b> + nombre. <b>Although / even though</b> + oración con verbo. Es la misma trampa que despite, pero con palabras de nivel C1.',
    [
      [
        '{Regardless of} the cost, we will buy it.',
        ['regardless of', 'although'],
        '«the cost» es un nombre → regardless of.',
      ],
      [
        '{Although} it is expensive, we will buy it.',
        ['regardless of', 'although'],
        '«it is expensive» tiene verbo → although.',
      ],
      [
        '{Notwithstanding} the rain, the game continued.',
        ['notwithstanding', 'even though'],
        '«the rain» es un nombre → notwithstanding.',
      ],
      [
        '{Even though} it rained, the game continued.',
        ['notwithstanding', 'even though'],
        '«it rained» tiene verbo → even though.',
      ],
    ],
  ],
  [
    'so vs such (… that)',
    'Las dos son pareja de <b>that</b>. <b>So</b> + adjetivo solo (<i>so big that</i>). <b>Such (a)</b> + adjetivo + SUSTANTIVO (<i>such a long war that</i>). Truco: si después viene un sustantivo, va such. Y después de so/such nunca va otro «so»: va <b>that</b>.',
    [
      ['The Reaper was {so} big that it blocked the sun.', ['so', 'such'], 'Solo hay adjetivo («big») → so.'],
      [
        'It was {such} a long war that nobody remembered peace.',
        ['so', 'such'],
        '«a long war» tiene sustantivo → such.',
      ],
      [
        'They were {such} loyal soldiers that they never left Shepard.',
        ['so', 'such'],
        '«loyal soldiers» tiene sustantivo → such. Sin «a» porque es plural.',
      ],
      [
        'Ender was {so} smart that the teachers were afraid of him.',
        ['so', 'such'],
        'Solo hay adjetivo («smart») → so.',
      ],
      [
        'Master Chief was so tired {that} he fell asleep in the cryo pod.',
        ['that', 'so'],
        'La pareja de so es that: so tired THAT.',
      ],
      [
        'It was such a good game {that} I played it three times.',
        ['that', 'so'],
        'La pareja de such también es that.',
      ],
      [
        'The plan was so risky {that} even Garrus looked worried.',
        ['that', 'so'],
        'so + adjetivo + THAT. Nunca «so … so».',
      ],
    ],
  ],
  [
    'who vs which vs where vs whose',
    'Son pegamento para unir dos oraciones. <b>who</b> = personas. <b>which</b> = cosas. <b>where</b> = lugares (donde). <b>whose</b> = cuyo/cuya (algo le pertenece a alguien). Truco: si después del hueco viene sujeto + verbo completos, falta un relativo; elige según la palabra ANTES del hueco.',
    [
      [
        'The pilot woke up on a ship {which} was far from Earth.',
        ['who', 'which', 'where', 'whose'],
        'Una nave es una cosa → which (o that). Who es solo para personas.',
      ],
      [
        'He found a laboratory {where} an alien sample was stored.',
        ['who', 'which', 'where', 'whose'],
        'Laboratorio = lugar, y después viene una oración completa → where.',
      ],
      [
        'Tali, {whose} father was an admiral, joined the crew.',
        ['who', 'which', 'where', 'whose'],
        'El padre DE Tali = cuyo padre → whose.',
      ],
      [
        "She's the engineer {who} fixed the Normandy.",
        ['who', 'which', 'where', 'whose'],
        'Ingeniera = persona → who.',
      ],
      [
        'Many of them, {whose} families had stayed on Earth, felt lonely.',
        ['who', 'which', 'where', 'whose'],
        'Sus familias = cuyas familias → whose.',
      ],
      ['This is the city {where} I was born.', ['who', 'which', 'where', 'whose'], 'Ciudad = lugar → where.'],
      [
        'I bought a game {which} was really expensive.',
        ['who', 'which', 'where', 'whose'],
        'Juego = cosa → which.',
      ],
    ],
  ],
  [
    'in vs on vs at (tiempo)',
    'Piensa en un zoom: <b>in</b> = lo grande (años, meses, in the morning). <b>on</b> = días y fechas (on Monday, on May 5th). <b>at</b> = punto exacto (at 6 pm, at the beginning). Excepción de memoria: <b>at night</b>. Si aparece un día, gana on: <i>on Monday morning</i>.',
    [
      ['The first colony was founded {in} 2041.', ['in', 'on', 'at'], 'Año → in.'],
      ['My English class starts {at} 6 pm.', ['in', 'on', 'at'], 'Hora exacta → at.'],
      [
        '{At} the beginning, life there was extremely hard.',
        ['in', 'on', 'at'],
        'At the beginning / at the end (también vale «In the beginning»). On nunca.',
      ],
      ['We play Halo {on} Mondays.', ['in', 'on', 'at'], 'Día → on.'],
      [
        'I study better {in} the morning.',
        ['in', 'on', 'at'],
        'Partes del día → in the morning / afternoon / evening.',
      ],
      ['Artyom only goes to the surface {at} night.', ['in', 'on', 'at'], 'La excepción: at night.'],
      ['The exam is {on} December 1st.', ['in', 'on', 'at'], 'Fecha con día → on.'],
      ['The exam is {in} December.', ['in', 'on', 'at'], 'Solo el mes → in.'],
    ],
  ],
  [
    'auxiliares: is/are · have/had · will',
    'Mira el verbo que viene DESPUÉS del hueco. Verbo con <b>-ing</b> → am/is/are/was/were (como «estar …ando»). Participio (-ed, been, done) → have/has/had (como «haber …ado»). Después de will/can/must va el verbo base: <i>will help</i>, nunca <i>will are</i>.',
    [
      [
        'Today, scientists {are} already planning a second city.',
        ['are', 'had', 'will'],
        '«planning» lleva -ing y el texto dice Today → are.',
      ],
      [
        'He realised he {had} been sent on a secret mission.',
        ['are', 'had', 'will'],
        '«been sent» es participio → had (había sido enviado).',
      ],
      [
        'The Normandy {is} flying to the Citadel right now.',
        ['is', 'has', 'will'],
        '«flying» con -ing y «right now» → is.',
      ],
      [
        'Folding bicycles {have} become very popular in Japan.',
        ['are', 'have', 'will'],
        '«become» aquí es participio → have.',
      ],
      [
        'On Tuesday, some volunteers will {help} abandoned animals.',
        ['help', 'are', 'helping'],
        'Después de will → verbo base.',
      ],
      [
        'Folding bicycles have {been} around for quite some time.',
        ['been', 'be', 'being'],
        'Have + participio: have been.',
      ],
    ],
  ],
  [
    'in ___ to: order, addition, response…',
    'Mira lo que viene después de <b>to</b>. Si es un VERBO base → <b>in order to</b> (para). Si es un sustantivo o un -ing → <b>in addition to</b> (además de), <b>in response to</b> (en respuesta a), <b>in contrast to</b> (a diferencia de). Rara: <b>in time to</b> + verbo (a tiempo para).',
    [
      [
        'We hacked the terminal in {order} to open the door.',
        ['order', 'addition', 'response'],
        'Después viene el verbo «open» → in order to.',
      ],
      [
        'He kept working in {order} to save humanity.',
        ['order', 'addition', 'response'],
        'Verbo «save» → in order to.',
      ],
      [
        'In {addition} to the game, I bought a headset.',
        ['order', 'addition', 'response'],
        '«the game» es sustantivo y significa «además de» → in addition to.',
      ],
      [
        'In {response} to the attack, the fleet moved.',
        ['order', 'addition', 'response'],
        'Reaccionaron AL ataque → in response to.',
      ],
      [
        'In {contrast} to Halo, Mass Effect is an RPG.',
        ['order', 'contrast', 'response'],
        'Compara dos cosas → in contrast to.',
      ],
      [
        'We arrived just in {time} to see the launch.',
        ['time', 'order', 'addition'],
        'Llegar a tiempo para → in time to.',
      ],
    ],
  ],
  [
    'combos fijos del open cloze',
    'Muchas respuestas del cloze son piezas que SIEMPRE van juntas, como LEGO. No se deducen: se memorizan. Truco: lee la palabra de antes y la de después del hueco y pregúntate qué combo forman.',
    [
      ['The trail was known {for} its beautiful scenery.', ['for', 'as', 'by'], 'known for = conocido por.'],
      [
        'As we walked, we came {across} several streams.',
        ['across', 'for', 'into'],
        'come across = encontrarse con algo.',
      ],
      [
        'They decided to take advantage {of} the night.',
        ['of', 'from', 'on'],
        'take advantage of = aprovechar.',
      ],
      [
        'The colonists got used {to} living underground.',
        ['to', 'of', 'with'],
        'get used to + -ing = acostumbrarse a.',
      ],
      [
        'Marcus can reload a Lancer with {ease}.',
        ['ease', 'easy', 'easily'],
        'with + sustantivo: with ease = con facilidad.',
      ],
      [
        'In {spite} of the danger, the crew followed her.',
        ['spite', 'despite', 'case'],
        'in spite of = despite. «despite of» NO existe.',
      ],
      ['The mission was cancelled {due} to the storm.', ['due', 'thanks', 'order'], 'due to = debido a.'],
      [
        "{Thanks} to Tali's hacking, the doors opened.",
        ['Thanks', 'Spite', 'Order'],
        'thanks to = gracias a.',
      ],
      [
        '{Regardless} of the risk, Shepard went alone.',
        ['Regardless', 'Despite', 'Although'],
        'Una sola palabra antes de «of» → regardless of.',
      ],
      [
        'It is home to more {than} ten thousand people.',
        ['than', 'of', 'that'],
        'Comparar números: more than / less than.',
      ],
      [
        'The Reapers will attack sooner {or} later.',
        ['or', 'and', 'than'],
        'sooner or later = tarde o temprano.',
      ],
      [
        'It is ideal for beginners as {well} as experienced divers.',
        ['well', 'good', 'much'],
        'as well as = además de / así como.',
      ],
      [
        'They can be enjoyed {either} in a group or alone.',
        ['either', 'neither', 'both'],
        'Ves «or» más adelante → either … or.',
      ],
      [
        'Divers can choose {from} a vast range of activities.',
        ['from', 'of', 'by'],
        'choose from = elegir de (una lista).',
      ],
      [
        '{As} the years went by, the colony grew.',
        ['As', 'Pass', 'Since'],
        'As = conforme. Ya hay verbo («went by»), falta el conector.',
      ],
    ],
  ],
  [
    'verbos con pareja: take place, take up…',
    'Algunos verbos tienen su frase natural. Un evento <b>takes place</b>. Un hobby nuevo se <b>takes up</b>. Una oportunidad se <b>takes</b>. A una campaña te <b>joins</b>. Comida se <b>orders</b>. Ojo: <b>assist</b> = ayudar, no «asistir» (asistir = attend).',
    [
      [
        'An international conference will {take place} in the main auditorium.',
        ['take place', 'assist', 'make place'],
        'Un evento ocurre → take place.',
      ],
      [
        'My friend wants to {take up} photography as a new hobby.',
        ['take up', 'practice up', 'get up'],
        'Empezar un hobby → take up.',
      ],
      [
        'She reminded us to {take} the opportunity to learn.',
        ['take', 'make', 'do'],
        'take the opportunity = aprovechar la oportunidad.',
      ],
      [
        "We plan to {order} some food because we'll be busy.",
        ['order', 'take', 'ask'],
        'Pedir comida → order.',
      ],
      [
        'The volunteers will {look after} abandoned animals.',
        ['look after', 'look for', 'look at'],
        'Cuidar → look after.',
      ],
      [
        'The professor encouraged everyone to {join} the campaign.',
        ['join', 'assist', 'attend'],
        'Unirse a una campaña → join.',
      ],
    ],
  ],
];
