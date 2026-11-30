# Cómo agregar contenido

Todo el contenido está en `src/data/`. En cada archivo, el formato viene explicado al principio.
Al terminar, corre `npm test`. Si algo quedó mal (falta una opción, el hueco no aparece, la pista no está en el audio…), la prueba te dice **cuál** pregunta falló y **por qué**.

## Gramática y vocabulario → `src/data/bank-gv.js`

Agrega la pregunta al final de un `GV.push(...)`. Puede ser uno que ya existe o uno nuevo.

```js
[
  'The lights were on, so someone ___ have been in the house.', // pregunta con ___
  ['must', "can't", 'should', "mustn't"], // 4 opciones: la CORRECTA va PRIMERO
  0, // siempre 0 (la app baraja las opciones)
  'Hay una **prueba** (las luces encendidas): deducción segura.', // pista
  'must have + participio = seguramente', // regla corta
  "*can't have* sería lo contrario: es imposible.", // trampa
  'Project Zomboid', // fuente o universo
  'modals', // id de la ficha (ver guide.js)
],
```

## Diálogos → `src/data/bank-dlg.js`

Agrega el diálogo con `DLG.push(...)` y después **su etiqueta** con `DLG_TAG.push(...)`, en el mismo orden.

```js
[
  [['A', "I've got my driving test tomorrow."], ['B', 'Break a leg!']],
  'What does B mean?',
  ['Good luck!', 'Be careful.', 'Hurry up.'], // 3 opciones
  0, // número de la correcta (0, 1 o 2)
  'Break a leg', // frase clave: debe aparecer tal cual en el diálogo
  '¡suerte!', // qué significa
  'Vida diaria',
],
```

## Listening → `src/data/bank-lis.js`

Agrega el audio con `LIS.push(...)` y su etiqueta con `LIS_TAG.push([...])`. Cada audio lleva 1 o 2 preguntas con 3 opciones. La **pista** (el último dato de cada pregunta) tiene que aparecer en el texto del audio.

## Open Cloze → `src/data/cloze-texts.js`

Escribe `{_}` en cada hueco del texto. Luego pon un renglón por cada hueco, en el mismo orden:

```js
['whose', 'whose', 'Después del hueco viene un nombre sin artículo…', 'families had stayed'],
//  tipo    respuesta(s)  explicación                            pista que se marca en el texto
```

- El **tipo** es una de las claves de `cloze-types.js`.
- Si se aceptan varias respuestas, sepáralas con `|`, por ejemplo `'which|that'`.
- Cada respuesta es **una sola palabra**.

## Fichas para estudiar → `src/data/guide.js`

Cada ficha lleva: `id` (corto y que no se repita), `sec` (`gv`, `dlg` o `lis`), `t` (título), `idea`, `rows` («si ves → pon → ejemplo»), `es` (comparación con el español), `err` (errores típicos) y `tip`.
Para que aparezcan en la práctica de una ficha, las preguntas de gramática usan su `id` como etiqueta.

## Textos con formato

Puedes usar `**negrita**` y `*cursiva*` en pistas, reglas y explicaciones.
