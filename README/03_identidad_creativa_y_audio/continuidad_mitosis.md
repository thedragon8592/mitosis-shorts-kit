# Mitosis · Continuidad de personajes y actuación

Guía de actuación, vestuario y continuidad. Incorpora las correcciones de la prueba de la tienda.

## Antes de dirigir otro corto

1. Abrir la [lámina de los doce actores y El Zorro](../../laboratorio_comedia/Mitosis_Elenco/Elenco.png), la [ficha de cada intérprete](../../laboratorio_comedia/Mitosis_Elenco/identidades.json) y los [retratos](../../laboratorio_comedia/Mitosis_Elenco/retratos/). Distinguir los nombres del reparto de las etiquetas genéricas de un guion. Conservar edad, voz, proporciones, gesto y rasgos reconocibles. La ropa y el oficio pueden cambiar.
2. Partir del [reparto base](../../laboratorio_comedia/Mitosis_Elenco/reparto-base.json), sus [tarjetas](../../laboratorio_comedia/Mitosis_Elenco/actores/reparto/) y los [rasgos particulares de cada actor](../../laboratorio_comedia/Mitosis_Elenco/actores/sellos.js). Cuando se escriba un personaje nuevo, compararlo a tamaño de móvil junto al elenco. Una voz o una mejora experimental de un episodio no cambia las fichas de toda la serie.
3. Aplicar la [selección de Palomitas y Túnel](../../.agents/skills/lo-shorts/references/seleccion.md), [lo-shorts](../../.agents/skills/lo-shorts/SKILL.md) y [lo-direccion](../../.agents/skills/lo-direccion/SKILL.md). Una instrucción específica del creador para una toma tiene prioridad en esa toma. Si pide solo recuperar, analizar o escribir, detenerse en esa fase.

## Silueta y movimiento

- **Brazos y piernas.** Trazo fino y oscuro, articulado en hombros, codos, caderas y rodillas. Manos pequeñas, redondeadas y del mismo tono. Mantener el grosor relativo de [actor-v2.js](../../.agents/skills/lo-shorts/assets/v2/actor-v2.js), con tinta carbón ciruela `#362830`. Camisetas, mangas y accesorios se adaptan al dibujo. Evitar sustituir las extremidades por cilindros gruesos color piel, pantalones volumétricos o dedos modelados como en la tienda.
- **Humanos.** Cabeza, torso, vestuario y expresiones de Rick Style con pincelado de Rick’s Clips Kit. La cara conserva su silueta incluso de perfil. Ojos de tamaño coherente y despiertos, párpados, cejas, mejillas y bocas dirigidos para cada situación. Reservar dientes faltantes para un personaje que lo justifique.
- **Realismo interpretativo.** Imaginar primero una toma con actores reales. Decidir quién oye qué, a quién mira, qué intenta disimular y qué lo delata. Trasladar esa actuación al dibujo de Mitosis. Usar la mecánica de WinkLore para pasos, peso, apoyo, cambios de dirección y contactos. Respetar la inercia del pelo, accesorios y prendas. Evitar rebotes automáticos y saltos bruscos de pose.
- **Figurantes.** Distinguir entre quedarse de piedra y haber estado inmóvil desde el primer cuadro. Por ejemplo, la clienta podría estar masticando, detenerse a mitad del bocado y seguir la lata solo con los ojos. Si sostiene el pan, se mueven juntos la mano, la boca y el objeto. Dar entrada, pausa y una consecuencia al gesto. El gato indiferente y el vendedor que nunca parpadea conservan esos rasgos cuando el guion los pida.

## Quién es quién

- **Juanito y El Zorro.** Juanito tiene nueve años, pecas, mechones en punta, mochila y el rayo azul y amarillo. Su compañero es **El Zorro naranja de pecho crema y pañuelo rojo**. La nueva indicación identifica al niño del vidrio como Juanito. En ese caso se conserva su zorro incluso si el borrador dice «un niño con un perro». El gato de la tienda es otro animal. El Zorro actúa sin voz, primero con las orejas, luego con la cola y por último con el cuerpo. Ver [retrato](../../laboratorio_comedia/Mitosis_Elenco/retratos/zorro0.webp) y [dibujo original](../../.agents/skills/lo-shorts/assets/estudio/24_subasta/foxHD.ts).
- **Familia y aula.** Lucho y Patricia son los padres de Juanito. Tito es el padre de Lucho y Tere es la madre de Patricia. Iris es la profesora. Milo es el socio. Don Rolo, el vendedor, fingió ser el padre en otro sketch. Ese papel no modifica el parentesco. Preservar que los escolares se vean niños y que la profesora corresponda a su voz.
- **Reparto recurrente.** Juanito, Vera, Nico, Don Rolo, Iris y Lucho protagonizan la guía de reparto. Milo, Anita, Patricia, Tere, Eva y Tito la completan. Revisar el papel de cada episodio y separar la voz técnica del nombre de la voz de Google. [Fichas de interpretación](../../laboratorio_comedia/Mitosis_Elenco/identidades.json).
- **El Chamo.** Alto y delgado, moreno claro, rulos apretados, gorra hacia atrás, franela holgada y mochila negra sostenida por la correa. Voz venezolana relajada. El diseño respeta las extremidades del elenco. El nombre del molde de partida no define su identidad.

## Espacio, ritmo y sonido

- Usar escenarios y objetos de Animated Shorts Kit y Cartoon 3D Short en Three.js sin Blender. Dar escala con primer término, acción, fondo habitable y exterior. Usar Sen Yapardın para luz y reflejos. La iluminación afecta cara, pelo, ropa y utilería. Comprobar sombras de contacto y siluetas proyectadas en objetos como en Walk Layers 40.
- La cámara sigue la información que necesita el público. Puede esperar una reacción o seguirla con algo de retraso. Los gags secundarios cuentan una acción breve durante la espera. Dejar libre el remate principal. El plano fijo y el acercamiento del 3 % son exclusivos del encargo de la tienda.
- Conservar el diálogo aprobado. Separar texto limpio y dirección de cada voz, incluyendo intención por frase, respiración, énfasis y final. Trabajar sobre los audios del creador cuando existan. Las voces temporales de las dos últimas pruebas siguen siendo provisionales. Sincronizar la boca del hablante, las reacciones del oyente y los efectos grabados con sus contactos.
- Revisar fotogramas, transiciones y reproducción con y sin sonido, en especial la reacción de cada extra. Las métricas técnicas de cámara, luz o pisadas no bastan para evaluar identidad visual o comedia.

## Prueba de referencia

[Que nadie se ría](../../.agents/skills/lo-shorts/references/actuacion-realista.md) muestra la respiración, la mirada, el intento de ocultar una reacción y el traspaso del foco. Usa la física de esa escena conservando la silueta propia del personaje. En la prueba de la tienda fallaron la sustitución de las extremidades, la mascota y la ausencia de acciones para la clienta. Controla expresamente esos tres puntos antes de exportar.
