# Mitosis · Contexto para continuar en otro chat

**Empieza aquí.** El canal hace comedia animada para móvil. El creador reconoce enseguida cuándo la actuación le parece falsa. Háblale en español, directo, y enséñale el resultado. Recupera las decisiones ya tomadas antes de pedir que las repita. La prioridad es que se entienda el chiste en pantalla con personajes que sigan pareciendo de Mitosis.

**Estado al traspasar el proyecto.** La referencia de actuación elegida es **Que nadie se ría**. El trabajo del supermercado quedó pausado por indicación del creador. La tarea de traspaso consiste en conservar el método y el contexto. Al abrir otro chat espera el encargo de ese chat. No lances la cola de episodios, la historia de la tienda ni una producción larga por tu cuenta.

## Primera lectura

1. [lo-shorts](.agents/skills/lo-shorts/SKILL.md) es la puerta de entrada. Sigue la [selección posterior a las pruebas](.agents/skills/lo-shorts/references/seleccion.md) y [Estudio v2](.agents/skills/lo-shorts/references/estudio-v2.md). Las preferencias posteriores del creador prevalecen sobre las primeras impresiones. En una prueba aislada usa solo la fuente pedida.
2. Mira [la lámina del reparto](laboratorio_comedia/Mitosis_Elenco/Elenco.png), [las fichas de voz y actuación](laboratorio_comedia/Mitosis_Elenco/identidades.json) y [la continuidad](README/03_identidad_creativa_y_audio/continuidad_mitosis.md). Antes de dibujar un personaje nuevo, compáralo a tamaño de teléfono con el elenco.
3. Abre [la toma de Nicolás](videos_finales/35_la_risa/Que-nadie-se-ria.mp4), [su hoja de cuadros](produccion_mitosis/la_risa/v01/claves.png) y la [guía de actuación realista](.agents/skills/lo-shorts/references/actuacion-realista.md). Recupera el gesto y el foco desde el [código funcional](produccion_mitosis/la_risa/v01/ep/plano.js).
4. [lo-direccion](.agents/skills/lo-direccion/SKILL.md) ayuda a poner la historia en escena. [lo-comedia](.agents/skills/lo-comedia/SKILL.md) se usa al pedir ideas o escritura. Si solo se solicita analizar, dirigir voces o entregar una prueba corta, termina en esa fase.

## Decisiones que costó conseguir

| Prueba o referencia | Decisión vigente |
| --- | --- |
| Palomitas, Helado, La Proyectada y la bruja de El Mentalista | Mantener la identidad. La bruja gustó por la fluidez entre poses, la sincronía de labios, la profundidad y el reflejo al elevar al personaje. |
| Palomitas, Rick Style y Rick’s Clips Kit | Humanos con cabeza y torso dibujados. Conservar el pincelado, la vestimenta, la expresión y un accesorio que revele carácter. El sombrero deshilachado y el palillo fueron ejemplos puntuales. El creador descartó el torso volumétrico para los humanos. |
| Túnel y movimiento | WinkLore guía carrera, impulso, peso, contrabalanceo y cámara motivada. No hubo un ganador inequívoco de cámara. Un movimiento enérgico necesita causa, seguimiento y frenada. Para descubrir al que se ríe, el operador llega un instante tarde. |
| Sen Yapardın | Iluminación, reflejos, resplandor y efectos. En el túnel hubo reservas sobre el reflejo y luego se pidió expresamente usar Sen para él. Ajustarlo al material. Luz lateral sobre piel, pelo, cara, ropa y suelo. Colores vivos, piel crema, sombra suave a un lado de la prenda y separación entre tinta y cabello. |
| Animated Shorts Kit y Cartoon 3D Short | Decorado y utilería con volumen, perspectivas, escala, huecos, exterior, objetos cotidianos y varios planos de profundidad en Three.js. Evitar una habitación vacía o una cámara tan cerca que tape la acción. |
| Walk Layers 40 | Sombra de contacto y silueta proyectada sobre suelo, muebles y objetos, como el carrito de Palomitas. |
| La subasta | El autor peina su bigote mientras trabaja, el técnico esconde una pieza que acaba de romper y el juez envejece con el cuarto. Cada detalle tiene preparación y consecuencia. Escalonar los chistes de fondo para que el principal se lea a la primera. |
| Juanito V2 y la prueba de la tienda | Niños de tamaño escolar. Profesora y voz correspondientes. Extremidades de tinta, mascota correcta y secundarios con acciones visibles. Evitar intercambiar un rol al importar un molde. |
| El corto de las empanadas y la proyección del agua | Si el público debe identificar un disfraz, mostrar una pista antes de la revelación. Recortar huecos accidentales entre réplicas. Una fantasía debe mostrar qué la dispara, hasta dónde llega y qué la corta. La canción termina cuando deja de aportar. |
| Pásame a mi hijo y Que nadie se ría | Actuar el intento de mentir, ocultarse o no reír. Ojos equilibrados y despiertos. Expresiones nuevas según el momento, escucha activa y transiciones continuas. |

## Reparto y continuidad

Usa [reparto-base.json](laboratorio_comedia/Mitosis_Elenco/reparto-base.json), [tarjetas y rasgos](laboratorio_comedia/Mitosis_Elenco/actores/reparto/elenco.js), [sellos.js](laboratorio_comedia/Mitosis_Elenco/actores/sellos.js) y [retratos](laboratorio_comedia/Mitosis_Elenco/retratos/). Un actor puede cambiar de oficio y vestuario. Se conservan la identidad, la edad, la voz, la relación y la silueta. El ID técnico se mantiene en todos los planos del mismo episodio.

- **Juanito** tiene nueve años, pecas, pelo en puntas, mochila y rayo azul y amarillo. Primero mira lo que vale el objeto, luego al adulto. Lo acompaña **El Zorro**, naranja, pecho crema, cola clara y pañuelo rojo. Actúa sin hablar. Primero las orejas, después la cola y por último el cuerpo. Usar [el dibujo de la serie](.agents/skills/lo-shorts/assets/estudio/24_subasta/foxHD.ts) mediante `lo-zorro`. Un perro indicado en un borrador del escaparate se corrigió expresamente a El Zorro.
- **Iris** es la profesora, **Milo** el socio de Juanito y **Anita** la que imita a los demás. **Lucho** y **Patricia** son los padres. **Tito** es padre de Lucho y **Tere** madre de Patricia. **Don Rolo** es el vendedor que una vez fingió ser su papá. **Vera**, **Nico** y **Eva** completan el elenco humano. El Nicolás rubio escolar del ejemplo de actuación tiene un ID local que coincide con el del Nico adulto. En una producción nueva decide por ficha y guion, jamás por una coincidencia de ID.
- **Brazos y piernas** con el trazo fino de [actor-v2.js](.agents/skills/lo-shorts/assets/v2/actor-v2.js), tinta carbón ciruela `#362830`, manos pequeñas y redondas. Evitar brazos gruesos color piel, piernas de pantalón modelado y dedos volumétricos en el elenco ordinario. Aprovechar del aula la física de los contactos y la ropa. Evitar la misma dentadura incompleta, mirada somnolienta o mueca en todos.

## Guion, puesta y sonido

El creador elige qué historia producir. Respeta el texto aprobado y su último giro. **El Técnico** se conserva si se entrega el original. «El ancho de banda» y «No le escribas» son propuestas distintas. Las tres investigaciones se conservan [íntegras aquí](laboratorio_comedia/direccion_24/investigaciones/README.md), junto al [contraste](laboratorio_comedia/direccion_24/Cruce-agentes.md), [24 casos](laboratorio_comedia/direccion_24/Fichas.md) y [sus límites](laboratorio_comedia/direccion_24/Metodo.md). Los ejemplos orientan. Los tiempos dependen de la escena. No conviertas una media en fórmula ni prometas viralidad.

1. **Ensaya en acción real.** Escribe qué quiere ocultar cada persona, qué se oye primero, quién lo descubre y qué lo delata. El espectador tiene que poder verlo. Aplica esta misma exigencia a una historia sin referencia. Después traslada la actuación al dibujo 2D de Mitosis.
2. **Dirige la voz.** Si falta un dato esencial, empieza por la duración de la voz. Para Google AI Studio o ElevenLabs entrega por actor la voz sugerida y su identidad, después intención frase a frase, palabra de apoyo, ánimo, pausas, respiración y cómo cerrar. Señala la temperatura cuando el modelo la exponga. Separa el texto limpio para copiar sin acotaciones. Aprovecha los audios recibidos y corta una pista única si así se entregó. Una voz de maqueta nunca sustituye en silencio a la definitiva.
3. **Monta con el audio real.** Usa la [mesa de lectura](.agents/skills/lo-direccion/references/motor.md) para encontrar frases imposibles de pronunciar. Ancla turnos, consonantes, respiración, reacción y contacto a lo que se oye. Con narrador, actúa sin doblar su boca. Cuando se habla en escena sincroniza las sílabas de quien habla. Música y pausas llevan un motivo. Usa sonido de librerías con fuente registrada, ambiente continuo y distancia. Escucha en estéreo y en mono.
4. **Verifica antes de entregar.** Reproduce con y sin audio a tamaño de teléfono. Comprueba que se entienden causa, reacción y consecuencia. Mira anticipación y asentamiento alrededor de los contactos, ojos, boca, manos, peso, pelo, tela, sombras y foco. Aísla errores de oclusión. Comprueba los subtítulos en la zona segura pedida. Entrega vertical habitual 1080 × 1920, 30 fps. Usa un solo Chromium para el render y revisa el MP4 final con el checker. Separa lo medido, lo visto y lo pendiente.

## Cómo retomar

Conserva siempre la versión anterior. Los proyectos de referencia son de consulta. Al partir de uno crea una carpeta nueva, reemplaza escenario, reparto, audio, cortes y duración según el episodio. Una imagen de empanadas en una historia de garaje delata una entrada equivocada aunque el compilador diga que todo salió bien. Revisa el primer cuadro real antes de gastar tiempo en el resto. Para Mitosis EN comparte el mundo y el reparto, luego adapta diálogo, ritmo y labios a la otra pista.

> Lee este archivo y las referencias de la primera sección. Conserva la actuación realista del aula y el dibujo de Mitosis. Antes de tocar un episodio identifica su última versión, qué aprobó el creador y qué sigue pendiente. Trabaja únicamente en la fase que te pida ahora.

Para instalar desde cero consulta el [inicio del kit](README.md). La prueba del aula, el reparto, los informes, el visor y los programas están incluidos en la descarga del repositorio. Los demás títulos de la tabla recogen aprendizajes del estudio original. Los proyectos personales, las voces privadas, las copias de referencia y los episodios en curso siguen en el espacio de trabajo del creador.
