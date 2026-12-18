# Decisiones visuales tras las pruebas de palomitas

15 de diciembre de 2026 · Proyecto lo

## Identidad que se conserva

El estilo de las palomitas, el helado, La Proyectada y El Mentalista identifica al canal. Partir de los modelos aprobados. El usuario rechazó el rediseño de la primera caída y aprobó [Cinco minutos más](../../videos_finales/11_sueno/Cinco-minutos.mp4) con el vendedor original. En esa toma valoró que la resistencia del viento afectara al cuerpo. Nexus 3D fue una prueba aparte.

## Selección del usuario en palomitas

| Prueba | Qué rescatar | Matiz |
|---|---|---|
| [WinkLore](../../videos_finales/05_prueba_winklore/Solo-una.mp4) | Base del personaje, proporciones y forma de la cabeza. | Fue la preferencia inicial para el personaje. Conservar su identidad al probar otros rasgos. |
| [Animated Shorts Kit + Cartoon 3D Short](../../videos_finales/06_comparacion_motores/Solo-una-Dos-skills.mp4) | Fondos y escenarios. | Ganó el fondo de la combinación. Falta aislar el aporte de Cartoon 3D Short. El usuario ya considera evaluada Animated Shorts Kit y pidió que no se repita. |
| [Sen Yapardın](../../videos_finales/12_palomitas_sen/Solo-una-Sen.mp4) | Iluminación, resplandores y efectos. | Las expresiones faciales convencieron menos. |
| [Rick Style Short](../../videos_finales/13_palomitas_rick/Solo-una-Rick.mp4) | Expresiones variadas, forma del torso, vestimenta, sombrero y detalles como el palito en la boca. | La cabeza gustó menos. Esta versión usó luz de Sen, así que evaluar aquí al personaje. |
| [Rick’s Clips Kit](../../videos_finales/15_palomitas_clips/Solo-una-Ricks-Clips-Kit.mp4) | Únicamente el sombreado suave del rostro y del traje. | Es un paquete distinto de Rick Style Short. |
| [Walk Layers 40](../../videos_finales/16_palomitas_walk/Solo-una-Walk-Layers-40.mp4) | La sombra que proyecta el personaje, en especial sobre el carrito de palomitas. | La animación gustó algo. Solo caminó el cocinero y en las demás pruebas no hubo caminatas equivalentes. La sombra es un resultado visual de esta escena y su render, sin atribuirla al ZIP por sí solo. |

En producción cuidar los bordes de personajes y edificios, evitar pixelado y revisar los fotogramas y la fluidez. La alerta de parpadeo del fondo durante la caída sigue abierta.

## Pruebas del túnel · 15 de diciembre de 2026

Evaluación del usuario de [Cartoon 3D Short](../../videos_finales/17_tunel/Tunel-Cartoon-3D-Short.mp4). Le gustaron el reflejo del piso y el movimiento hacia los lados al correr. La iluminación no le convenció. Esta prueba de carrera es independiente de la prueba de palomitas. Se usó un solo túnel y una skill por video para aislar diferencias.

Actualización del usuario tras el túnel de [Sen Yapardın](../../videos_finales/18_tunel_sen/Tunel-Sen-Yapardin.mp4). Conservar únicamente la iluminación de Sen. Descartar su movimiento de cámara y su forma de correr. Su reflejo no convenció del todo. El reflejo del piso sigue siendo la referencia de Cartoon 3D Short. La elección de carrera se corrigió después a WinkLore. La elección de cámara sigue pendiente.

Rick Style Short en el túnel. Al usuario le gustó cómo las luces del entorno iluminan las caras. La ronda de pruebas individuales terminó. En la producción siguiente se combinan los rasgos elegidos, con iluminación general de Sen y luz local de Rick sobre las caras. No se ha elegido una cámara ganadora.

## Decisión vigente para la producción combinada

Corrección del 15 de diciembre de 2026. **Toda la carrera es de WinkLore**, también de perfil. Usar [el túnel aprobado como referencia de carrera](../../videos_finales/19_tunel_winklore/Tunel-WinkLore.mp4) y su [código de movimiento](../../kit_v6_prueba/src/videos/22_tunel_wink/tunnel.js). Conservar el apoyo del pie, la fase aérea, el movimiento opuesto de brazos y piernas, la inclinación del tronco y la mirada independiente. El comentario positivo anterior sobre Cartoon 3D corresponde a una prueba previa.

- WinkLore aporta el esqueleto y el volumen 3D de cabeza y torso. En [build.ts](../../kit_v6_prueba/winklore/kit/character/build.ts) la cara dibujada sigue a la cámara y se desplaza con el giro de la cabeza. Conservar el contorno y verificar desde los laterales que los rasgos permanezcan dentro de la cabeza.
- Adaptar al torso volumétrico la silueta, la ropa y los accesorios elegidos de Rick Style Short. Llevar su actuación a la capa facial de WinkLore. Mantener el sombreado suave de Rick’s Clips Kit y la respuesta de los rostros a luces locales de Rick Style Short.
- Usar la iluminación general de Sen. Recuperar la riqueza de escenarios de la dupla de palomitas, los reflejos de piso del túnel Cartoon 3D y la sombra proyectada sobre objetos vista en Walk Layers 40. Estos dos últimos resultados dependen también del motor y los materiales del escenario.
- La cámara sigue sin ganador. Tomar como referencia el montaje de Rick’s Clips. La ronda individual terminó.

## Referencias revisadas por fotogramas

- [The Ancient Jar That Warned an Empire](../../videos_referencia_y_pruebas/ricks_clips/VS1Z_Q-Klt8.mp4). El detalle dorado abre la historia. El plano general revela la escala del salón. El cambio de luz marca el paso del tiempo. La vista interior llega cuando ayuda a entender el mecanismo.
- [Why Perfect Railroads Don't Work](../../videos_referencia_y_pruebas/ricks_clips/7xS87iActkU.mp4). Alterna el gesto del trabajador, la extensión de la vía y el detalle del hueco. La dirección de las vías guía la mirada. Mantener claras las siluetas, los accesorios, los subtítulos cortos y la relación entre acción, reacción y sonido.
- Para la subasta, propuesta de dirección pendiente de audio. Abrir con el borde del lienzo saliendo en tiras, abrir el plano para revelar la sala, seguir al personal de perfil y detenerse en la reacción antes de explicar el marco. Al volver a la sala en la segunda venta, repetir el encuadre para que el cambio de precio se entienda.

## Corrección final de reparto y luz · 15 de diciembre de 2026

Esta corrección sustituye la selección anterior para la producción y para la subasta. Los personajes humanos, incluido el torso, son dibujos 2D de Rick Style Short y Rick’s Clips Kit. Mantener chaquetas, chalecos, costuras, sombreros de paja deshilachados, palillo y accesorios pequeños. Usar el pincelado de Rick’s Clips Kit en la cabeza y el traje, el torso principalmente de Rick Style Short y la respuesta de la cara a luces locales. Excluir los modelos de personaje de WinkLore, Animated Shorts, Cartoon 3D y Sen. Conservar la referencia de ritmo de carrera adaptándola al cuerpo 2D. WinkLore solo para sombras. Sen Yapardın para iluminación y reflejos, también en el piso. Escenarios con Animated Shorts Kit y Cartoon 3D Short. Conservar al zorro propio con bandana roja.
