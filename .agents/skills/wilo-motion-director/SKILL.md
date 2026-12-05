---
name: wilo-motion-director
description: Dirige y verifica videos de Wilo Studio en este workspace con Remotion, incluyendo motion por fotograma, composición en capas, voz peruana, subtítulos cinéticos y efectos de sonido.
---

# Dirección de motion de Wilo Studio

Lee esta skill y el `AGENTS.md` raíz al inicio de cada tarea del workspace. Para crear o editar un video, consulta también [las guías instaladas de Remotion](../remotion-best-practices/SKILL.md). Las siguientes reglas aplican a los videos nuevos y a las escenas que se editen.

## Animación por fotograma

- Prohibido usar `transition`, `@keyframes` o clases Tailwind que dependan de animaciones CSS. Calcula el movimiento a partir de `useCurrentFrame()` y usa `useVideoConfig()` para el FPS.
- Usa `spring({ frame, fps, config: { damping: 14, stiffness: 140, mass: 0.85 } })` en entradas, rebotes y pulsaciones. Limita los rangos de `interpolate()` con `extrapolateLeft: "clamp"` y `extrapolateRight: "clamp"`.
- Monta `WiloFonts` una vez por composición. Carga `FlexoRegular` y `FlexoBold` locales desde `public/fonts/` y espera ambas fuentes con `delayRender` y `continueRender`.

## Retención y profundidad

- Mantén movimiento continuo o una acción visible en cada intervalo de 60 fotogramas (2 segundos a 30 fps). Usa escala de cámara suave, flotación determinista con `Math.sin(frame / 18)`, entradas de notificaciones o interacción del cursor. Revisa también los intervalos de lectura y el cierre.
- Aplica la dirección elegida en el router de `AGENTS.md`. Separa el fondo, el sujeto y la tipografía según su función. En vector, conserva el espacio negativo alrededor del diagrama. En 3D, compón la profundidad con geometría, luces y niebla. En el showcase, alterna superficies claras y oscuras alrededor de las capturas reales.
- En los bloques oscuros del showcase puedes usar `StudioBackground` con negro `#050505`, grilla y luces radiales. Para demostrar una interacción, usa `DeviceMockup3D` con perspectiva de 1200 px, `AnimatedCursor` y, cuando el guion muestre un aviso, `NotificationCard`. La paleta de marca incluye Amarillo Wilo `#F5B800`, blanco `#FFFFFF`, verde de éxito `#10B981` y rojo de alerta `#EF4444`.
- En primer plano, conserva el branding original y usa `KineticCaptions` en FlexoBold. Presenta grupos de tres o cuatro palabras cuando la frase lo permita, con escala elástica y Amarillo Wilo para la palabra activa. Prioriza las marcas de palabra del VTT.

Los componentes viven en `src/components/pro/`. Monta `KineticCaptions` en la raíz de la composición cuando el VTT corresponda a toda la locución. Los fotogramas de entrada, scroll y cursor se cuentan desde el inicio de la secuencia que contiene el componente.

## Voz y efectos

- Ejecuta el flujo de voz de `AGENTS.md` para cada video nuevo o cambio de guion. Usa las marcas del VTT para ubicar frases y efectos en los tres estilos.
- Usa los WAV de `public/assets/sfx/` y alinea cada efecto con su impacto. Usa `pop.wav` para entradas suaves, `ding.wav` para confirmaciones y `whoosh.wav` para transiciones. `NotificationCard` dispara su sonido en el fotograma de entrada. Regenera estos archivos con `node scripts/generar-sfx.mjs` cuando sea necesario.
- Revisa en Studio la sincronía de la narración, las palabras resaltadas y los impactos. Comprueba la duración, TypeScript y el build antes de entregar.
