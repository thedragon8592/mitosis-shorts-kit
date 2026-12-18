# Decisiones de las pruebas del canal

Para las instrucciones vigentes basta con [SKILL.md](../SKILL.md). Consultar esta página para recuperar motivos y pruebas. La última revisión añade la [comparación con dos originales de Rick](rick.md) y la [prueba del aula](muestras/aula.jpg). La cámara usa la actuación de WinkLore y los cambios de escala medidos por Animated y Rick Style. Los ejemplos de Palomitas y Túnel siguen siendo referencias para contactos, vestuario, luces y carrera.

Estas decisiones integran el historial de palomitas, las correcciones del túnel y las órdenes posteriores sobre La subasta, El mentalista y Santa. El criterio vigente corresponde a la última preferencia explícita de cada apartado. Conservar los resultados no sustituidos. La [nota histórica](historial.md) es una copia de archivo del 15 de diciembre con enlaces relativos a su ubicación de origen en README/03_identidad_creativa_y_audio.

## Qué se conserva

| Prueba | Observación | Decisión de producción |
|---|---|---|
| Palomitas, pareja inicial | Mejor fondo y composición | Animated Shorts Kit con Cartoon 3D Short para escenarios. Combinar su iluminación de materiales con el render de Sen. |
| Palomitas, WinkLore | Preferencia inicial por personaje y cabeza | Conservar proporciones y legibilidad como referencia. La corrección posterior exige personas dibujadas íntegramente en 2D. |
| Palomitas, Rick Style | Expresiones, torso, ropa, sombrero y palito. La cabeza de esa prueba gustó menos | Elegir su torso y expresiones. Conservar cara orgánica y silueta de los modelos aprobados. Dar forma con cejas, párpados, pincel y luz. |
| Palomitas, Rick’s Clips Kit | Gustó el sombreado suave en traje y rostro | Incorporar también el pincelado de cabeza y tela que se ratificó después. |
| Palomitas, Sen | Mejor luz, efectos y resplandores. Menor interés por su actuación facial | Usar el tratamiento de luz y conservar las expresiones de Rick. |
| Palomitas, Walk Layers 40 | El cuerpo proyectaba una sombra sobre el carrito | Replicar la interacción mediante profundidad, luz, alfa y un receptor 3D. Las láminas son referencia de caminata. No hubo suficiente comparación de caminatas para elegir una ganadora. |
| Túnel, Cartoon 3D | Reflejo del suelo y movimiento lateral apreciados inicialmente | Conservar la sensación de desplazamiento y lectura del suelo. Posteriormente se eligió WinkLore para correr y Sen para reflejar. |
| Túnel, Sen | Mejor iluminación. Se rechazaron su carrera y cámara. El reflejo de esa prueba no convenció | En la corrección posterior se pidió expresamente Sen también en el suelo. Ajustar rugosidad, altura y brillo al material. Verificar el resultado frente al túnel original. |
| Túnel, WinkLore | Elección expresa de la carrera | Conservar impulso, apoyo, vuelo, contrabalanceo, mirada y giro de torso en el dibujo plano. Para la cámara seguir la petición posterior de movimientos vivos de WinkLore y referencias de Rick. |
| Túnel, Rick Style | Luz de colores en los rostros | Mantener legibles ojos y pupilas al pasar de una luminaria a otra. |

## Criterios técnicos añadidos a partir del código

- **Pulsación.** Las notas conservadas no nombran un ganador específico del botón. La trayectoria reproducible es la de WinkLore en [layout.ts](../assets/fuentes/winklore/shorts/palomitas/layout.ts) con contacto en F51–60. La tarjeta de Rick usaba 69 mm de radio frente a 80 mm de separación del centro. Corregir solo la mano de contacto a 80 mm en esa prueba. En escenas nuevas calcular la distancia con la superficie y el radio reales.
- **Sombras.** La mancha al pie indica contacto. La sombra sobre un mueble requiere una silueta con recorte alfa y un objeto receptor. El reflejo requiere una cámara de espejo. Verificar cada fenómeno por separado.
- **Escala.** El mentalista de la bruja sirve de referencia espacial. Un accesorio que se acerca a cámara debe mostrar caras distintas al girar, ocluir al personaje y recibir la luz del lugar. La espada ejemplifica esta cualidad. Para vestuario y actuación manda la selección de arriba.
- **Santa.** La versión anterior horneaba vistas del barrio en trav.js y dibujaba el reparto después en profundo.js. Mantener su historia al retomarla. Pasar suelo, calle, vehículos, reparto, cables y luces a una misma escena viva antes de componer rótulos. Una cámara que mueve píxeles puede seguir careciendo de profundidad.

## Comparación visual en el proyecto

Consultar primero las pruebas combinadas incluidas. Son muestras internas para detectar cambios accidentales. La valoración del usuario corresponde a los originales de cada prueba.

| Muestra | Qué observar |
|---|---|
| [Palomitas](muestras/palomitas.png) | El carrito con profundidad, el recorrido del botón, la luz en los metales y el gesto tras la explosión. |
| [Túnel](muestras/tunel.png) | La carrera frontal y lateral, los cambios de color en las caras, las luces en el suelo y la diferencia de profundidad entre personajes. |
| [Vendedor](muestras/vendedor.png) y [subastador](muestras/subastador.png) | La misma puesta en escena con dos fichas de vestuario. Cambian sombrero, pelo, camisa y traje. La pose y el encuadre permanecen fijos. |
| [Fotograma 26](muestras/sala-026.png) | Comparar con las diferencias ampliadas ×5 de [sombra](muestras/sombra.png), [reflejo](muestras/reflejo.png) y [piloto](muestras/piloto.png). La zona negra indica que el píxel permanece sin cambios. |

Las dos primeras hojas reúnen 12 muestras de 540 × 960 por prueba. La del vendedor resume cuatro imágenes de 1080 × 1920 y la del subastador cuatro de 360 × 640. Ver las muestras a tamaño completo en la carpeta de salida para valorar bordes. Consultar [medidas de la sala](muestras/palomitas.json) y [medidas del túnel](muestras/tunel.json). Los controles de pose abarcan los 300 instantes de cada ejercicio. No se renderizaron 600 imágenes.

Desde la raíz de lo, consultar videos_finales/03_bruja_mentalista para puesta en escena, 05_prueba_winklore y 06_comparacion_motores para la acción de las palomitas y 12_palomitas_sen, 13_palomitas_rick, 15_palomitas_clips y 16_palomitas_walk para separar los rasgos. Usar las cuatro carpetas 17_tunel, 18_tunel_sen, 19_tunel_winklore y 20_tunel_rick para la carrera. En 21_subasta, comparar la nueva cámara y la anterior en Antes-y-despues.mp4. Evitar reabrir pruebas individuales ya cerradas salvo encargo expreso.
