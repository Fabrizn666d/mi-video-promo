# Producción de video en Wilo Studio

Lee este archivo y [wilo-motion-director](.agents/skills/wilo-motion-director/SKILL.md) al comenzar cada tarea del proyecto.

## Selección de dirección de arte

Antes de programar un video, elige la dirección que pidió el usuario y lee el `SKILL.md` correspondiente. Si solo dio una idea, sugiere en una frase el estilo que mejor comunica el guion y continúa cuando la intención sea clara. Si dos estilos cambiarían de forma importante lo que se verá en pantalla, pregunta brevemente cuál prefiere antes de diseñar las escenas.

| Lo que debe ver el público | Dirección que se aplica |
| --- | --- |
| Una comparación «novato vs. pro», una cantidad que cambia o un proceso explicado con diagramas | [wilo-2d-vector](.agents/skills/wilo-2d-vector/SKILL.md) |
| Un relato que se descubre recorriendo un lugar, una simulación, una escena de misterio o un punto de vista de personaje | [wilo-3d-story](.agents/skills/wilo-3d-story/SKILL.md) |
| Un sitio real en uso, una interacción comercial, un catálogo o un caso de portafolio | [wilo-web-showcase](.agents/skills/wilo-web-showcase/SKILL.md) |

El skill elegido decide el fondo, la composición, los materiales, la cámara y el tratamiento de los subtítulos. La perspectiva de un dispositivo que muestra una web sigue perteneciendo a *web showcase*. Para un video ya producido, conserva su dirección salvo que el usuario pida cambiarla.

## Flujo común a los tres estilos

1. Para cada video nuevo o cambio de guion, actualiza `guion.txt` y ejecuta automáticamente `npm run voz`. El generador usa Edge TTS con `es-PE-AlexNeural` a `+14%` y publica `public/assets/voz.mp3` y `public/assets/subtitulos.vtt`. En un entorno nuevo instala Edge TTS con `py -3 -m pip install edge-tts` y comprueba que `ffprobe` esté disponible.
2. Lee el VTT generado para situar escenas, palabras activas e impactos. El generador mide el MP3 con FFprobe y actualiza `durationInFrames` en `src/Root.tsx` a `ceil((segundosDeAudio + 1) * 30)`. Comprueba el resultado y conserva el último segundo para el cierre. Si la edición pide mantener una locución existente, utiliza su MP3, VTT y duración.
3. Monta `WiloFonts` una vez en la raíz de la composición. Carga las fuentes locales `FlexoRegular` y `FlexoBold` desde `public/fonts/flexo-regular.ttf` y `public/fonts/flexo-bold.ttf` con `@font-face`. Espera las dos cargas con `delayRender` y libera el render con `continueRender`.
4. Incluye la voz con `Audio` y sincroniza los SFX de `public/assets/sfx/` con las acciones visibles. Mantén los subtítulos en el reloj global de la narración. Verifica Play en Remotion Studio con audio, subtítulos y fuentes cargadas. Comprueba TypeScript y el build, y entrega el enlace de la vista previa con el servidor abierto.
