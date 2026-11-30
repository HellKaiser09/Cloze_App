# Word Forge

Esta app es para preparar el examen de inglés. Tiene las 4 secciones del examen: **Gramática y vocabulario**, **Diálogos**, **Listening** y **Cloze**. En cada una hay fichas para estudiar, práctica con reloj y un simulador.

Funciona en el navegador y se puede **instalar en el celular**. Después de abrirla una vez con internet, **funciona sin internet**.

## Uso diario

| Quiero…                         | Comando                                               |
| ------------------------------- | ----------------------------------------------------- |
| Instalar todo (solo la 1.ª vez) | `npm install`                                         |
| Abrirla en mi compu y editarla  | `npm run dev` → abre el enlace que sale               |
| Revisar que todo esté bien      | `npm run check` (lint + pruebas + build)              |
| Dar formato al código           | `npm run format`                                      |
| Grabar audios nuevos            | `npm run voces`                                       |
| Versión de un solo archivo      | `npm run build:artifact` → `dist-artifact/index.html` |

Necesitas [Node.js](https://nodejs.org) 20 o más nuevo.

## Voces británicas (listening y diálogos)

Los audios están grabados con voces británicas neuronales (Kokoro). Viven en `public/audio/`. En cada diálogo, A y B tienen voces distintas (hombre y mujer), y los audios funcionan sin internet porque se guardan con la app. Si a una línea le falta su audio, la app usa la voz del dispositivo.

Si agregas o cambias líneas de listening o de diálogos, vuelve a generar los audios (solo se graban los que faltan):

```
pip install -r scripts/requirements-voces.txt
npm run voces
```

La primera vez se descarga el modelo de voz (~350 MB) en `scripts/.modelo/`. Esa carpeta no se sube a git. Para cambiar las voces, edita `VOICE_PAIRS` en `src/lib/voices.js`.

## Publicar en GitHub Pages

La publicación es automática. Cada vez que subes cambios a `main`, GitHub Actions corre las pruebas, construye la app y la publica.

Solo tienes que configurarlo una vez:

1. En GitHub, abre el repositorio y ve a **Settings → Pages**.
2. En **Source**, elige **GitHub Actions**.
3. Sube tus cambios (`git push`). En la pestaña **Actions** verás cómo avanza la publicación.

La dirección queda así: `https://<tu-usuario>.github.io/<nombre-del-repo>/`.

> Tu progreso está guardado en el navegador (localStorage) y se conserva aunque actualices la app. Para pasarlo a otro dispositivo, usa **Progreso → Exportar / Importar**.

## Cómo está organizado

```
src/
  main.js            Punto de entrada: carga estilos, fuentes y secciones, y arranca
  fonts.js           Fuentes incluidas en la app (por eso funciona sin internet)
  core/              El motor de la app
    registry.js        ACT (acciones de botones) y VIEWS (pantallas). No depende de nada
    router.js          Navegación por #ruta y dibujado de la pantalla
    events.js          Clics, teclado, formularios y acciones generales
    storage.js         Progreso guardado (S) y sincronización opcional
    progress.js        XP, combos e insignias
    srs.js, dates.js   Repaso espaciado y racha de días
    speech.js          Voz en inglés para el listening
    pwa.js             Instalación y modo sin internet
  data/              Todo el contenido de estudio (sin lógica)
    bank-gv.js         Preguntas de gramática y vocabulario
    bank-dlg.js        Diálogos
    bank-lis.js        Audios de listening
    cloze-texts.js     Textos de Open Cloze
    guide.js           Fichas por tema
    …
  features/          Una carpeta por sección de la app
    hubs/              Menús tipo bento de cada sección
    simulator/         Simulador y práctica con reloj
    cloze/             Open Cloze, pistas rápidas y mapa de pistas
    connectors/        Tarjetas, huecos, trampas y textos con conectores
    guide/             Fichas por tema
    progress/, home/, transfer/
  ui/                Piezas visuales que se reutilizan (barra superior, efectos, iconos…)
  lib/               Funciones puras (texto, formato)
  styles/            CSS dividido por sección; index.css define el orden
tests/               Pruebas automáticas del contenido y de las utilidades
public/              Íconos de la app
build/               Ajustes del empaquetado
```

### Reglas para que siga creciendo bien

- **El contenido va en `src/data/`** y no tiene lógica. Para agregar preguntas, normalmente solo cambias un archivo. La guía está en [docs/agregar-contenido.md](docs/agregar-contenido.md).
- **Cada sección va en su propia carpeta dentro de `features/`.** La sección registra sus botones y pantallas, así:
  ```js
  Object.assign(ACT, { miAccion(d) { … } }); // <button data-act="miAccion">
  Object.assign(VIEWS, { 'mi-ruta': miVista }); // #mi-ruta
  ```
  Si haces una sección nueva, impórtala en `src/main.js`.
- **El estado se cambia con funciones, no reasignando la variable directamente.** Un `import` no se puede reasignar. Por eso existen `replaceState()`, `setView()`, `setCombo()`, etc. Las propiedades sí se pueden cambiar directamente (`S.xp += 5`, `V.gap = null`).
- **Después de cambiar el progreso, llama a `save()`.**
- Antes de subir cambios, corre `npm run check`.
- La carpeta `legacy/` tiene la versión anterior (un solo archivo) como respaldo. Cuando ya no la necesites, la puedes borrar.
