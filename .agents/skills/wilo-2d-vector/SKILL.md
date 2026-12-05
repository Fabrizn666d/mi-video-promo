---
name: wilo-2d-vector
description: Diseña infografías vectoriales minimalistas para Wilo Studio cuando el guion compara novato y pro, explica un flujo o transforma cantidades.
---

# Infografía vectorial

- Fija tres zonas que conserven su posición entre cortes. Arriba va el título en FlexoBold, en un máximo de dos líneas, con una palabra clave en Amarillo Wilo `#F5B800`. En el centro va el diagrama. Abajo reserva una franja para karaoke minimalista en FlexoBold con la palabra pronunciada en amarillo.
- Usa fondo `#0A0A0A` con textura monocroma al 3 % de opacidad y espacio negativo alrededor del diagrama. Las tarjetas redondeadas de glassmorphism están prohibidas en esta dirección.
- Construye el diagrama en SVG puro con un `viewBox` común. Usa personajes flat, grillas de unidades, interruptores ON/OFF y flujos de dinero según el argumento. Dibuja conexiones punteadas con `strokeDasharray`, equivalente vectorial de `border-dashed`.
- En «novato vs. pro», conserva escala, posición inicial y unidad de medida para que el espectador pueda comparar el mismo proceso. Al explicar una pérdida o transferencia, mueve las unidades entre el origen y el destino en el verbo correspondiente del VTT.
- Anima los cambios de estado del diagrama con el `spring` del proyecto. Escoge una acción protagonista por frase y deja que el resultado se pueda leer antes de introducir la siguiente.
