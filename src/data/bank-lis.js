/**
 * Banco de Listening (se lee con la voz del dispositivo).
 * Formato: [título, fuente, líneas, [[pregunta, opciones, respuesta, explicación, pista]]]
 */

/* Listening: [título, fuente, [[voz, texto], …], [[pregunta, [3 opciones], correcta, explicación, frase que da la respuesta], …]] */
export const LIS = [
  [
    'Anuncio en el aeropuerto',
    'Vida diaria',
    [
      [
        'A',
        'Attention, passengers on flight four eight two to Monterrey. Due to bad weather, the flight has been delayed by forty-five minutes. The new departure time is six fifteen p.m. Please remain near gate twelve.',
      ],
    ],
    [
      [
        'Why is the flight delayed?',
        ['Because of the weather.', 'Because of a technical problem.', 'Because the crew is late.'],
        0,
        'Dice **due to bad weather**: debido al mal clima.',
        'Due to bad weather',
      ],
      [
        'What is the new departure time?',
        ['6:15 p.m.', '5:30 p.m.', '4:45 p.m.'],
        0,
        'Dice **The new departure time is six fifteen p.m.** Cuidado: *forty-five* es el retraso, no la hora.',
        'six fifteen p.m.',
      ],
    ],
  ],
  [
    'Mensaje de voz',
    'Vida diaria',
    [
      [
        'B',
        "Hi, it's Daniela. Our English class tomorrow is moving from room two oh four to the library, because they're painting the classroom. Oh, and don't forget to bring your essay, printed, not on your phone.",
      ],
    ],
    [
      [
        'Where will the class be?',
        ['In the library.', 'In room 204.', 'Online.'],
        0,
        'Dice **moving from room 204 to the library**: el salón 204 es el de antes.',
        'to the library',
      ],
      [
        'What must the listener bring?',
        ['A printed essay.', 'A phone.', 'Some paint.'],
        0,
        'Dice **bring your essay, printed, not on your phone**.',
        'printed, not on your phone',
      ],
    ],
  ],
  [
    'En el consultorio',
    'Vida diaria',
    [
      ['A', "Good morning, Doctor López's office."],
      ['B', "Hi, I'd like to make an appointment. I've had a sore throat for three days."],
      ['A', 'The doctor can see you on Thursday at ten, or on Friday afternoon.'],
      ['B', 'Thursday works better for me, thanks.'],
    ],
    [
      [
        "What is the patient's problem?",
        ['A sore throat.', 'A headache.', 'A broken arm.'],
        0,
        "Dice **I've had a sore throat for three days** (dolor de garganta).",
        'a sore throat',
      ],
      [
        'When is the appointment?',
        ['Thursday at ten.', 'Friday afternoon.', 'Today.'],
        0,
        'Le ofrecen jueves o viernes y elige **Thursday works better**.',
        'Thursday works better',
      ],
    ],
  ],
  [
    'Podcast de Stardew Valley',
    'Stardew Valley',
    [
      [
        'A',
        "In today's episode, we talk about Stardew Valley. Many players think the most important thing is money, but the real secret is friendship. When you give gifts to your neighbours, they share recipes and stories with you. Personally, I always give coffee to Harvey. He loves it.",
      ],
    ],
    [
      [
        'According to the speaker, what is the real secret of the game?',
        ['Friendship.', 'Money.', 'Fishing.'],
        0,
        'Dice **many players think … money, but the real secret is friendship**. Después de *but* viene la idea del hablante.',
        'the real secret is friendship',
      ],
      [
        'What does Harvey like?',
        ['Coffee.', 'Flowers.', 'Fish.'],
        0,
        'Dice **I always give coffee to Harvey. He loves it.**',
        'He loves it',
      ],
    ],
  ],
  [
    'Reseña de Total War',
    'Total War',
    [
      [
        'B',
        'Total War: Warhammer Three mixes turn-based campaigns with real-time battles. The battles look amazing, although the campaign can feel slow for new players. If you are patient, though, it is one of the deepest strategy games ever made.',
      ],
    ],
    [
      [
        'What does the reviewer say about the campaign?',
        ['It can feel slow for beginners.', 'It is too short.', 'It is the best part.'],
        0,
        'Dice **the campaign can feel slow for new players**.',
        'can feel slow for new players',
      ],
      [
        'Overall, what does the reviewer think?',
        ['It is deep and rewarding if you are patient.', 'It is boring.', 'It is only for children.'],
        0,
        'Termina con **If you are patient, though, it is one of the deepest strategy games**.',
        'one of the deepest strategy games',
      ],
    ],
  ],
  [
    'Primer día en Project Zomboid',
    'Project Zomboid',
    [
      ['A', "It's my first time playing Project Zomboid. Any advice?"],
      [
        'B',
        'Never run unless you have to. Running makes you tired, and tired survivors make mistakes. And keep the lights off at night. Light attracts zombies from far away.',
      ],
    ],
    [
      [
        "Why shouldn't you run?",
        ['It makes you tired.', 'It is slower than walking.', 'It breaks your shoes.'],
        0,
        'Dice **Running makes you tired, and tired survivors make mistakes**.',
        'Running makes you tired',
      ],
      [
        'What attracts zombies at night?',
        ['Light.', 'Music.', 'Food.'],
        0,
        'Dice **keep the lights off … Light attracts zombies**.',
        'Light attracts zombies',
      ],
    ],
  ],
  [
    'Empezar en Calradia',
    'Bannerlord',
    [
      [
        'B',
        'In Mount and Blade Two: Bannerlord, you start as a simple adventurer with almost no money. To build a clan, you need to win tournaments, trade goods between towns and recruit soldiers from villages. Many players prefer trading at first, because it is safer than fighting.',
      ],
    ],
    [
      [
        'Why do many players prefer trading at first?',
        ['It is safer than fighting.', 'It is faster.', 'It gives you more soldiers.'],
        0,
        'Dice **because it is safer than fighting**.',
        'safer than fighting',
      ],
    ],
  ],
  [
    'El clima en la radio',
    'Vida diaria',
    [
      [
        'A',
        "Good morning, Monterrey! Today will start cool, around twelve degrees, but temperatures will rise to twenty-six by the afternoon. There's a sixty percent chance of rain in the evening, so take an umbrella if you're going out tonight.",
      ],
    ],
    [
      [
        'What will the temperature be in the afternoon?',
        ['26 degrees.', '12 degrees.', '60 degrees.'],
        0,
        'Dice **will rise to twenty-six by the afternoon**. 12 es en la mañana y 60 es el porcentaje de lluvia.',
        'twenty-six by the afternoon',
      ],
      [
        'When is rain most likely?',
        ['In the evening.', 'In the morning.', 'At midday.'],
        0,
        'Dice **a sixty percent chance of rain in the evening**.',
        'in the evening',
      ],
    ],
  ],
  [
    'Entrevista de trabajo',
    'Vida diaria',
    [
      ['A', 'So, why do you want to work with us?'],
      [
        'B',
        "I've been analysing data for my university for a year, and I'd like to apply those skills in a bigger company. I'm also interested in your training programme.",
      ],
      ['A', 'Great. Are you available to start in January?'],
      ['B', 'Yes, as soon as I finish my exams in December.'],
    ],
    [
      [
        'What does the candidate do now?',
        ['He analyses data for a university.', 'He teaches English.', 'He works in a bank.'],
        0,
        "Dice **I've been analysing data for my university for a year**.",
        'analysing data for my university',
      ],
      [
        'When can he start?',
        ['In January.', 'In December.', 'Next week.'],
        0,
        'Le preguntan por enero y dice **Yes**; diciembre es cuando termina sus exámenes.',
        'as soon as I finish my exams',
      ],
    ],
  ],
  [
    'Visita al museo',
    'Estilo examen',
    [
      [
        'B',
        "Welcome to the Museum of Steel. The tour lasts about an hour. Photos are allowed, but please don't use the flash. At the end, you can visit the gift shop on the ground floor, which closes at five.",
      ],
    ],
    [
      [
        'What is NOT allowed?',
        ['Using the flash.', 'Taking photos.', 'Visiting the shop.'],
        0,
        "Dice **Photos are allowed, but please don't use the flash**.",
        "don't use the flash",
      ],
      [
        'Where is the gift shop?',
        ['On the ground floor.', 'On the top floor.', 'Outside the museum.'],
        0,
        'Dice **the gift shop on the ground floor** (planta baja).',
        'on the ground floor',
      ],
    ],
  ],
  [
    'Instrucciones de misión',
    'Mass Effect',
    [
      [
        'A',
        'Commander, the team will land at oh six hundred. Garrus will cover the north entrance while you and Tali move through the tunnels. Remember: the mission is to rescue the scientists, not to fight. If things get worse, we pull out immediately.',
      ],
    ],
    [
      [
        'What is the main objective?',
        ['To rescue the scientists.', 'To destroy the base.', 'To capture the enemy.'],
        0,
        'Dice **the mission is to rescue the scientists, not to fight**.',
        'to rescue the scientists',
      ],
      [
        'What will Garrus do?',
        ['Cover the north entrance.', 'Go through the tunnels.', 'Fly the ship.'],
        0,
        'Dice **Garrus will cover the north entrance**; Shepard y Tali van por los túneles.',
        'Garrus will cover the north entrance',
      ],
    ],
  ],
  [
    'Planes del fin de semana',
    'Vida diaria',
    [
      ['A', 'Are we still going hiking on Saturday?'],
      ['B', "I'm afraid I can't. My brother's wedding was moved to this weekend."],
      ['A', "Oh, no worries. Let's go the Saturday after."],
      ['B', "Perfect. I'll bring the snacks."],
    ],
    [
      [
        "Why can't B go hiking?",
        ['Because of a wedding.', 'Because B is sick.', 'Because it will rain.'],
        0,
        "Dice **My brother's wedding was moved to this weekend**.",
        'wedding was moved',
      ],
      [
        'What will B bring?',
        ['Snacks.', 'A tent.', 'A map.'],
        0,
        "Dice **I'll bring the snacks**.",
        "I'll bring the snacks",
      ],
    ],
  ],
  [
    'Clase sobre el sueño',
    'Estilo examen',
    [
      [
        'B',
        "Many students believe they can learn more by studying all night. However, research shows the opposite. During deep sleep, the brain moves new information into long-term memory. So, if you have an exam, a good night's sleep is part of your study plan.",
      ],
    ],
    [
      [
        "What is the speaker's main point?",
        [
          'Sleep helps you remember what you study.',
          'Students should study at night.',
          'Deep sleep is rare.',
        ],
        0,
        'La idea principal va después de **However**: el sueño pasa la información a la memoria.',
        "a good night's sleep is part of your study plan",
      ],
    ],
  ],
  [
    'Devolución en la tienda',
    'Vida diaria',
    [
      ['A', "Hi, I bought these headphones last week, but the left side doesn't work."],
      ['B', 'Do you have the receipt?'],
      ['A', 'Yes, here it is.'],
      ['B', 'OK. We can give you a new pair or a refund.'],
      ['A', 'A new pair, please.'],
    ],
    [
      [
        'What is wrong with the headphones?',
        ["The left side doesn't work.", 'They are too big.', 'They are the wrong colour.'],
        0,
        "Dice **the left side doesn't work**.",
        "the left side doesn't work",
      ],
      [
        'What does the customer choose?',
        ['A new pair.', 'A refund.', 'A discount.'],
        0,
        'Le ofrecen dos opciones y dice **A new pair, please**.',
        'A new pair, please',
      ],
    ],
  ],
  [
    'Aviso del metro',
    'Vida diaria',
    [
      [
        'B',
        'This is a service announcement. Line two is closed between Universidad and Zaragoza because of maintenance work. Passengers should use the free bus service outside each station. Normal service will resume tomorrow morning.',
      ],
    ],
    [
      [
        'Why is Line 2 closed?',
        ['Maintenance work.', 'An accident.', 'A strike.'],
        0,
        'Dice **because of maintenance work** (mantenimiento).',
        'because of maintenance work',
      ],
      [
        'What should passengers do?',
        ['Take the free bus.', 'Walk.', 'Wait inside the station.'],
        0,
        'Dice **use the free bus service outside each station**.',
        'use the free bus service',
      ],
    ],
  ],
  [
    'Bitácora, día doce',
    'Project Hail Mary',
    [
      [
        'A',
        "Day twelve. The good news: I finally understand the alien's numbers. They count in base six, not base ten. The bad news: we have less fuel than I thought. If my calculations are right, we have enough for only one more manoeuvre.",
      ],
    ],
    [
      [
        'What has the speaker discovered?',
        ['How the alien counts.', 'How to make fuel.', 'Where Earth is.'],
        0,
        "Dice **I finally understand the alien's numbers. They count in base six**.",
        'They count in base six',
      ],
      [
        'What is the problem?',
        ['There is little fuel left.', 'The alien has left.', 'The radio is broken.'],
        0,
        'Dice **The bad news: we have less fuel than I thought**.',
        'less fuel than I thought',
      ],
    ],
  ],
  [
    'Voluntariado',
    'Vida diaria',
    [
      ['A', 'Hi, I saw the poster about volunteering at the animal shelter.'],
      [
        'B',
        'Great! We need people on Saturdays from nine to one, mainly to walk the dogs and clean the cages.',
      ],
      ['A', 'I can only come every other Saturday.'],
      ['B', "That's fine. Any help is welcome."],
    ],
    [
      [
        'What will volunteers mainly do?',
        ['Walk dogs and clean cages.', 'Sell tickets.', 'Feed the cats only.'],
        0,
        'Dice **mainly to walk the dogs and clean the cages**.',
        'walk the dogs and clean the cages',
      ],
      [
        'How often can A come?',
        ['Every other Saturday.', 'Every Saturday.', 'Only once.'],
        0,
        '**Every other Saturday** = un sábado sí y otro no.',
        'every other Saturday',
      ],
    ],
  ],
  [
    'Noticias de videojuegos',
    'Stardew Valley',
    [
      [
        'B',
        'The creator of Stardew Valley announced a free update with new festivals and a new area to explore. The update will arrive on PC first, and on consoles about a month later. He said he still works on the game alone, although he gets help with translations.',
      ],
    ],
    [
      [
        'Where will the update arrive first?',
        ['On PC.', 'On consoles.', 'On phones.'],
        0,
        'Dice **on PC first, and on consoles about a month later**.',
        'on PC first',
      ],
      [
        'What is true about the creator?',
        ['He gets help with translations.', 'He works with a big team.', 'He has stopped making the game.'],
        0,
        'Dice **he still works on the game alone, although he gets help with translations**.',
        'he gets help with translations',
      ],
    ],
  ],
];
/* Técnicas de cada audio (mismo orden que LIS) */
export const LIS_TAG = [
  ['num'],
  ['eleccion'],
  ['eleccion'],
  ['but'],
  ['but', 'main'],
  ['detalle'],
  ['detalle'],
  ['num'],
  ['eleccion', 'num'],
  ['not'],
  ['detalle'],
  ['detalle'],
  ['main', 'but'],
  ['eleccion'],
  ['detalle'],
  ['but'],
  ['freq'],
  ['but'],
];
LIS.push(
  [
    'Aviso de la biblioteca',
    'Estilo examen',
    [
      [
        'B',
        'The library will be closed on Monday for a staff training day. However, students can still return books using the box next to the main entrance, which is open twenty-four hours.',
      ],
    ],
    [
      [
        'Why is the library closed on Monday?',
        ['The employees are being trained.', 'It is a public holiday.', 'There are repairs.'],
        0,
        'Dice **staff training day**: *staff* = empleados, *training* = capacitación. La opción usa otras palabras para decir lo mismo.',
        'staff training day',
      ],
      [
        'How can students return books?',
        ['Using a box at the entrance.', 'Online.', 'At another library.'],
        0,
        'Dice **using the box next to the main entrance**.',
        'using the box next to the main entrance',
      ],
    ],
  ],
  [
    'Primera semana en el gimnasio',
    'Vida diaria',
    [
      ['A', 'How was your first week at the gym?'],
      [
        'B',
        "Honestly, I thought it would be easier. My legs still hurt, but I'm sleeping much better than before.",
      ],
    ],
    [
      [
        'How does B feel about the gym?',
        ['It was harder than expected.', 'It was very easy.', 'B hated it.'],
        0,
        'Dice **I thought it would be easier** = fue más difícil de lo que esperaba.',
        'I thought it would be easier',
      ],
      [
        'What positive change has B noticed?',
        ['Better sleep.', 'Weight loss.', 'New friends.'],
        0,
        "Dice **I'm sleeping much better** = duerme mejor.",
        'sleeping much better',
      ],
    ],
  ],
  [
    'El restaurante',
    'Vida diaria',
    [
      [
        'B',
        'The restaurant on Hidalgo Street has changed its menu. It now serves only vegetarian dishes, and prices have gone down by about twenty percent.',
      ],
    ],
    [
      [
        'What is new about the restaurant?',
        ["It doesn't serve meat.", 'It moved to a new street.', 'It opens later.'],
        0,
        'Dice **only vegetarian dishes** = no sirve carne. Otra vez, la opción lo dice con otras palabras.',
        'only vegetarian dishes',
      ],
      [
        'What happened to the prices?',
        ['They are lower.', 'They are higher.', 'They are the same.'],
        0,
        'Dice **prices have gone down** = bajaron.',
        'prices have gone down',
      ],
    ],
  ],
  [
    'El stream de Total War',
    'Total War',
    [
      ['A', 'Are you streaming Total War tonight?'],
      ['B', "Not tonight. My internet connection keeps dropping, so I've postponed it until Friday."],
    ],
    [
      [
        "Why isn't B streaming tonight?",
        ['B has internet problems.', 'B is sick.', "B doesn't have the game."],
        0,
        'Dice **my internet connection keeps dropping** = se le cae el internet.',
        'internet connection keeps dropping',
      ],
      [
        'When will B stream?',
        ['On Friday.', 'Tonight.', 'Next month.'],
        0,
        "Dice **I've postponed it until Friday** = lo pospuso hasta el viernes.",
        'postponed it until Friday',
      ],
    ],
  ],
);
LIS_TAG.push(['para'], ['para'], ['para'], ['para']);
