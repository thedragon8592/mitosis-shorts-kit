---
name: lo-shorts
description: "Dirige, programa y revisa videos del canal lo en Three.js sin Blender. Usar para guiones, cortos, ediciones y diagnósticos visuales de lo. Integra las seis fuentes, la identidad de Palomitas y Túnel y Rick’s Clips Checker. Respeta las pruebas aisladas y los encargos de una sola fase."
---

# Dirección de los cortos de lo

Este archivo reúne las decisiones de producción. Trabaja desde aquí. Las seis bibliotecas ya están dentro de la skill. Sus manuales históricos y las pruebas anteriores documentan el origen. Evita pedirle al usuario que elija de nuevo un motor, un ganador o un estilo. Si pide una fase o una prueba aislada, respeta el alcance.

**Identidad.** Dibujo 2D de tinta oscura, caras claras y expresivas, trajes con oficio y accesorios propios. Volumen real en la arquitectura y los objetos. Color limpio, sombras con color y fuentes de luz reconocibles. La cámara guía la mirada de la causa a la consecuencia. Usa como punto de partida [el aula diurna](assets/prueba/aula.js), [la sala cálida](assets/prueba/sala.js) o [el túnel nocturno](assets/prueba/tunel.js) según el lugar. Sustituye decorado, reparto, gags y tiempos por los del episodio.

## 1. Qué debe entender el espectador

Recupera el último proyecto aprobado y los materiales del episodio. Abre con una acción extraña que plantee una pregunta. Muestra qué se arriesga, qué cree cada personaje, qué cambia y qué imagen responde a la pregunta inicial. En una explicación física, enseña el mecanismo y verifica los hechos. En una parodia, conserva el chiste y la voz del usuario. Mantén el zorro naranja con pañuelo rojo cuando corresponda al canal.

Por cada unidad de acción anota una línea con tiempo, palabra o gesto, sujeto inicial, destino de cámara, acción visible, reacción, detalle secundario y resultado. Sincroniza sobre el audio ya recortado. Conserva las voces, silencios y efectos aprobados. Si el usuario va a grabar la voz, entrega primero su guion y dirección. Anima la boca de quien habla. Un narrador externo deja al resto libre para actuar.

## 2. Construir un lugar que siga existiendo fuera de cuadro

- Bloquea primero el plano abierto y el insert más exigente en una escena Three.js. Usa unidades coherentes, suelo, puertas, altura de ojos y recorridos practicables. Comprueba desde dos ángulos que la cámara llega sin atravesar una pared.
- Distribuye un borde cercano, la acción, otra actividad y una fuga al fondo. Alinea juntas, vías, alfombras o mesas para conducir la mirada. En interiores abre huecos reales hacia exterior, con dintel, alféizar, objetos intermedios y barrio lejano. Incluye muebles con grosor, uniones y desgaste en las zonas que la cámara va a visitar.
- Agrupa extras por oficio y distancia. Varía silueta, edad, peinado, vestuario, tarea y momento de reacción. Da continuidad a un pequeño gag de fondo entre encuadres. Por ejemplo, el técnico que descubre una pieza rota y la esconde cuando se gira el jefe. Evita que el gag tape el instante del intercambio, la mirada o el texto.
- Trabaja con geometría, materiales y organización espacial de Animated Shorts y Cartoon 3D. Emplea `InstancedMesh` para traviesas, celosías, libros, tejas, edificios o multitudes repetidas (aceleró ~29 % el render HD del tren). Para objetos manipulados, modela caras, biseles, grosor, articulación y pivote en el agarre. Verifica su sombra y su oclusión en ambos extremos del movimiento. Reserva la superposición 2D final para rótulos y grafismos.
- En exteriores amplios, recuerda que `look.js` fija `far = 80` (`EdgeShader` corta a `78,4 m`). Mantén todo hito visible a `< 74 m` de la cámara con perspectiva forzada y mueve un domo de cielo (`radius = 68`) pegado a `cam.position` (nubes bajas en `cy = 180..262`). Para abismos o fondos lejanos usa degradados verticales pintados más láminas translúcidas en `L.AIR` en lugar de niebla global pesada. En bóvedas con `CylinderGeometry`, rota `Rz(+PI/2)` para arquear hacia arriba.

## 3. Interpretar y tocar

Usa [el actor integrado](assets/prueba/actor.js) y [sus tarjetas](scripts/reparto.py). Rick Style define silueta, torso, prendas, accesorios, rostro y expresiones (`hand1` soporta nativamente `plaid`, `suspenders`, `bandana` y `bowler`; usa `stubble: false` y `freckles: false` para caras limpias). Rick’s Clips Kit aporta pincelado y sombra suave. Monta cascos, gorras o coronas 3D en `head.parent` en capa `PEOPLE = 1` (`userData.keepLayer = true`). Los rasgos permanecen dentro de la cabeza al girar. Conserva el dibujo de la ropa incluso de perfil. Usa el esqueleto de WinkLore para apoyo, balanceo, manos y carrera (`handL` es `+X` y `handR` es `-X` mirando a `+Z`). Deja fuera los torsos volumétricos, Nexus y Paper Cutout.

Anticipa con ojos, sigue con cabeza, torso y manos, muestra el contacto y deja una reacción legible. Escalona los testigos (`2+` cuadros). En carrera fija el pie de apoyo en el mundo, alterna brazos y piernas y descarga la sombra al saltar. En un intercambio, calcula la distancia **desde ambas manos a las superficies o anclajes mundiales del objeto** con escala aplicada (vigila el signo de rotación en mangos hacia `-X`). Acota los props largos al balancearse para que no crucen caras y envía todos los efectos 2D o partículas a capa `L.AIR`. Tolera la distancia definida para el prop y verifica la imagen. Una prueba que construye la superficie desde la propia mano siempre puede dar cero.

## 4. Iluminar por lugar

- **Día.** Empieza con [luz de ventana y rebote](assets/prueba/luz.js). Sitúa el sol fuera del hueco y dirige la sombra hacia una superficie visible. Haz que la luz alcance la acción. Combina madera, piel o latón cálidos con un segundo grupo más frío en ropa, cielo y sombras. Evita teñir todo del mismo color. Conserva tinta, pupilas y textura debajo del brillo.
- **Tarde.** Contraluz bajo, cielo en degradado y sombras largas azul violáceo sobre superficies cálidas. Mueve a la vez sol, relleno, cielo, niebla y luces prácticas si pasa el tiempo. **Noche.** Mantén oscura la arquitectura lejana, con zonas iluminadas que el personaje atraviesa. Protege ojos, ropa y objeto narrativo. No apliques al túnel umbrales diurnos.
- Usa Sen Yapardın como único compositor. Separa sombra de apoyo, sombra sobre otros objetos y reflejo de suelo. El material manda sobre el brillo; nunca mezcles `L.wet` con `patchToon` en el mismo material. Reserva el espejo intenso para superficies mojadas. Controla el `bloom` (umbral `~2,0`) para que una camisa o cara blanca no emita luz. Un objeto encendido debe colorear el rostro y su entorno. En recorridos largos, reubica la cámara de sombras del sol por zonas.
- Mantén una envolvente tonal firme (`Y05 ≈ 34–37`, `negros < 0,8 %`, `blancos < 0,5 %`) con **saturación adaptable al lugar** (`~33–38 %` en interiores de piedra apagados frente a `~55–60 %` en exteriores soleados). Dibuja el contorno de los subtítulos en gris carbón `#1a1822` en lugar de `#000000` para no aplastar los negros. Si un día parece opaco, compara con una referencia de la misma hora. Revisa en orden aberturas y sombras, color base, relleno, exposición y halo. Mide también luminosidad, contraste y color visible.

## 5. Dirigir la cámara dentro de la acción

Planifica **qué se va a descubrir** antes de moverla. Usa [trayectorias y encuadre](assets/prueba/camara.js) y [claves del aula](assets/prueba/aula-camara.js) como ejemplo a 30 fps. Distingue encuadres de cortes.

1. Entra con el verbo ya visible. Una escala distinta durante los primeros segundos puede revelar a quién afecta la acción. Empieza con 74–88° verticales en 9:16 cuando se adapten al espacio. Mantén margen para manos, sombreros y subtítulos.
2. Para un detalle, acerca físicamente la cámara unos 16–32 fotogramas y llega a la palabra o el contacto. Para revelar el conjunto, retrocede y cambia la altura en 14–26. Para dos sujetos del mismo lugar, describe un arco con una referencia fija de fondo y enlaza sus miradas. Acelera pronto y concede más tiempo al aterrizaje. Ajusta los tiempos a la distancia y la voz.
3. Mantén legible el destino unos 12–24 fotogramas o lo que exija el texto. Una pausa funciona si hay actuación. Evita la deriva imperceptible que deja el mismo plano general todo el tiempo. En una conversación, intercala una mano, una herramienta, la reacción y una vista que explique dónde están.
4. Conserva la continuidad espacial durante la acción. Corta si el nuevo punto de vista aclara algo. Prueba un fundido cruzado de 6–7 fotogramas (`0,23 s`) en saltos de tiempo o lugar, o enlaza varias zonas en un plano secuencia usando barridos naturales (humo, borde de acantilado o primer plano). Mantén despeje explícito fuera de vehículos en movimiento. Un impacto admite un único impulso corto amortiguado. Evita vibraciones permanentes, zoom de una imagen aplanada y barridos sin destino.

## 6. Revisar antes de entregar

Sigue [el montaje ejecutable](references/montaje.md). Antes del render largo genera una hoja con el inicio, general, trayecto, contacto, reacción y remate. Mira el intermedio de cada barrido. Revisa las alertas de [fotografía](scripts/fotografia.py) por tipo de lugar. Si el decorado desaparece en sombras, el objeto no se lee o la cámara sigue sin cambiar de escala, corrige y repite. Compara con [la hoja del aula](references/muestras/aula.jpg) cuando sea un interior de día. Comprueba bordes y caras a resolución de entrega. Evalúa el movimiento en reproducción, además de las imágenes sueltas.

Para una entrega final, por defecto 1080 × 1920 a 30 fps. Conserva el proyecto y el video anteriores. Revisa [el checker y la mezcla](references/validacion.md) sobre el MP4 real. Distingue controles automáticos, inspección visual y partes pendientes. La presencia de un módulo en el código nunca demuestra su calidad visual.

**Consulta puntual.** [Mediciones y decisiones frente a Rick](references/rick.md) · [réplicas 1:1 de jarrón y tren](references/replicas-rick.md) · [recetas y código por fase](references/direccion.md) · [pruebas del canal](references/seleccion.md) · [inventario de originales](references/origen.json).
