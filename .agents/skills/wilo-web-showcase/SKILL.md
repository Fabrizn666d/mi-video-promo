---
name: wilo-web-showcase
description: Produce comerciales de interfaz y casos de portafolio de Wilo Studio a partir de capturas reales, con navegación, gestos de cursor y cierre de marca.
---

# Comercial de interfaz y portafolio

- Elige el sitio cuyo contenido demuestre la promesa del guion. Usa las capturas originales de `public/assets/` con `staticFile()` y respeta exactamente sus nombres. El repertorio incluye `Global Norte.jpg`, `Tecnova peru.jpg`, `Ibex Constructora.jpg`, `Boxy Drip.jpg` y `Wilo Studio.jpg`.
- Inspecciona la captura completa antes de encuadrar. Identifica el control donde empieza la acción y la sección que demuestra el resultado. Adapta el dispositivo, el zoom y el recorrido de scroll a las dimensiones reales de esa página.
- Usa `DeviceMockup3D` con perspectiva suave. Anima el scroll desde la cabecera hasta el destino sin revelar espacio vacío. Sitúa la punta de `AnimatedCursor` sobre el control visible teniendo en cuenta el scroll y la inclinación. Dispara la onda de clic y el SFX en el mismo fotograma, y deja tiempo para ver la respuesta de la interfaz.
- Alterna bloques blancos de producto y bloques oscuros de marca con transiciones limpias. Usa `#F5B800` para la acción principal. Conserva los colores y la tipografía del sitio dentro de la captura y usa Flexo para la narración gráfica exterior.
- Cierra con el activo oficial de Wilo Studio y la llamada a la acción del guion. Usa `Logotipo Wilo Studio sobre fondo transparente-1.png` o `Pegatina troquelada del logo Wilo Studio-2.png` según el contraste del plano. Revisa en Studio la legibilidad del sitio, la coincidencia del cursor y la lectura del cierre con subtítulos.
