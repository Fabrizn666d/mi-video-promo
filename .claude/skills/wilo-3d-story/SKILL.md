---
name: wilo-3d-story
description: Dirige historias interactivas, misterio y simulaciones low-poly en Wilo Studio con personajes articulados, cámaras cinematográficas, vigilancia CCTV y decisiones A/B.
---

# Historia en un escenario low-poly

## Motor de historias interactivas

- Encadena los planos de `src/Composition.tsx` con frases de entrada del VTT mediante `narrationClock`. Usa una sola instancia de `ThreeCanvas` y cambia encuadre, actores y tiempo de pose al cortar. `StoryCamera` recibe posición, objetivo, FOV y roll. Mantén las tarjetas y los subtítulos en el reloj de la narración.
- Los módulos viven en `src/components/three/`. `LowPolyCharacter` mira hacia +Z en coordenadas locales y admite `idle`, `sneak`, `run` y `point`. Usa `rightHand` para sujetar un objeto durante el gesto. Combina zancada y desplazamiento por el escenario. `CreepyEntity3D` admite `stalk`, `run` y `peek`; sitúa una esquina o un rack en la línea de visión cuando se asome.
- Alterna POV con linterna, seguimiento, inserto de objeto, cámaras de seguridad y una revelación con zoom. Para rebobinar, deriva la posición, la pose y el reloj del mismo fotograma grabado decreciente. `CctvOverlay` identifica pasillo, acceso o sala, aplica contraste y scanlines a la imagen y deja el indicador REC en rojo.
- Monta `ChoiceCardsOverlay` en una secuencia que empiece en la pregunta. Pasa los tiempos de A, B y la invitación a comentar relativos a esa entrada. En Studio comprueba ambas decisiones por teclado o clic. En el video exportado las opciones se iluminan al narrarse y la audiencia responde en comentarios.
- Mezcla el fondo `dark-drone.wav` por debajo de la voz, con fundidos en los extremos. Coloca `whoosh.wav` en los cortes y reserva `ding.wav` y `pop.wav` para alertas, cambios de interfaz y decisiones. Verifica una toma por cámara y salta hacia atrás para revisar el rebobinado.

## Dirección de planos

- Define qué sabe el espectador al empezar cada plano y qué objeto, gesto o cambio de luz revelará la siguiente pista. Diseña el escenario alrededor de esas líneas de visión.
- Monta el mundo en `<ThreeCanvas>` de `@remotion/three` con `width` y `height` de `useVideoConfig()`. Usa `<Sequence layout="none">` dentro del canvas. Coloca los subtítulos Flexo en una capa HTML por encima del mundo.
- Modela habitaciones, utilería y personajes como componentes modulares de geometría low-poly. Articula las extremidades con grupos cuyo origen coincida con la articulación. Usa materiales facetados y siluetas que se distingan en el encuadre final.
- Activa sombras en el canvas y marca las superficies con `castShadow` o `receiveShadow`. Combina `fog` para separar planos, `pointLight` en una fuente visible y `spotLight` para dirigir la mirada. Conserva detalle en el personaje incluso en las zonas oscuras.
- Calcula posición, objetivo y zoom de la cámara con `useCurrentFrame()`. Usa travelling para revelar espacio, POV para mostrar lo que ve un personaje y zoom dramático para aislar una pista. Para cámara en mano, superpón una microvibración con `Math.sin` sobre la trayectoria base. Si cambias el zoom o el FOV de una cámara imperativamente, actualiza su matriz de proyección.
- En tomas de seguridad, fija una cámara alta con encuadre propio y superpón scanlines finas cuya fase dependa del fotograma. Limita el efecto al monitor o al plano de vigilancia. Calcula la pose completa desde el frame, incluido el tiempo de shaders, para que un salto en Studio reproduzca exactamente el mismo plano. Evita `useFrame()`, relojes de pared y transformaciones acumulativas.
