---
name: lo-direccion
description: "Dirige la comedia audiovisual de Mitosis en Three.js con lo-shorts. Usar al recibir guiones de terceros, estimar si caben antes de grabar, preparar voces para Google AI Studio o ElevenLabs, marcar réplicas, gestos, cámara, luz, objetos y música, o diagnosticar un corto cuyo chiste se pierde al animarlo. Preserva texto, reparto y entregas aprobadas."
---

# Dirección audiovisual de Mitosis

Para dirigir una interpretación empieza con el [ensayo de acción real](../lo-shorts/references/actuacion-realista.md) y la [continuidad del elenco](../../../README/03_identidad_creativa_y_audio/continuidad_mitosis.md). El [archivo de las tres investigaciones](../../../laboratorio_comedia/direccion_24/investigaciones/README.md) separa las hipótesis de las decisiones contrastadas. Decide el objetivo, el indicio visible, la reacción previa de quien escucha y el último gesto. Mantén el aspecto de Mitosis aunque cambie el género de la escena.

El creador y su equipo eligen la historia. Identifica versión, estado, audio y fase pedida. Trata los ejemplos de manuales como propuestas. Conserva literalmente los diálogos, la historia y el remate aprobados, en especial «El Técnico». Si falta el original, no reconstruyas su contenido a partir de un título parecido. Ofrece observaciones por separado. Solo usa [lo-comedia](../lo-comedia/SKILL.md) para escribir o cambiar historia cuando se solicite. Un diagnóstico termina en el diagnóstico.

Antes de animar lee [lo-shorts](../lo-shorts/SKILL.md), su [selección](../lo-shorts/references/seleccion.md) y [estudio v2](../lo-shorts/references/estudio-v2.md). Mantén actores 2D, espacio y objetos 3D, luz y sombras sobre ambos, identidad por ID y salida a 30 fps. Respeta las pruebas de una sola fuente y la versión anterior.

## Flujo

1. **Comprueba el tiempo.** Sigue [mesa de lectura](references/motor.md#lectura). Separa diálogo de acotaciones, cuenta por bloque y reserva la acción muda. Ensaya primero la amenaza lenta, la confidencia y la frase que cambia el sentido de la escena. Si chocan con el reloj, informa cuánto espacio falta. Conserva el texto. Usa grabaciones reales en cuanto existan.
2. **Dirige la escena.** Lee [voz, cuerpo, espacio y montaje](references/direccion.md). Para cada momento escribe qué cree el público, qué lo contradice, quién lo entiende primero y cuál es la última imagen necesaria. Prepara una ficha de voz estable más intención, palabra de apoyo, respiración y final por frase. Entrega instrucciones y texto hablado en campos separados. Si esperan entregar audio, detente en esa fase.
3. **Fija el montaje.** Con el audio real ubica consonantes, pausas y cambios de turno. En [el contrato del motor](references/motor.md) copia [la ficha de ensayo](assets/ensayo.json) al episodio nuevo. Usa [plan.py](scripts/plan.py) con el reparto v2, genera turnos y enlaza curvas con voz_v2. En modo aprobado exige el original y su huella previa. El sello comprueba el archivo. Contrasta también lo pronunciado con el texto.
4. **Ensaya el plano.** Usa [direccion.js](assets/direccion.js) con el compilador, actores y cámara de lo-shorts. Revisa a la vez la actuación de quien habla y de quien escucha. Implementa en el episodio el decorado, el contacto, la luz y las fuentes de sonido. Mira en tamaño de teléfono con y sin audio. Si el chiste requiere entender una mano, un cable o un mensaje, esa prueba debe verse a tiempo y sin que el subtítulo revele el final.
5. **Comprueba la entrega.** Con [escucha.py](scripts/escucha.py) contrasta golpes y colas musicales en el archivo final. Reproduce todo en estéreo y comprueba la voz en mono. Pasa el visor, controles de imagen, integridad y checker de lo-shorts. Reporta fallos y límites. No declares una reacción graciosa por cumplir un número.

## Evidencia

Para ejemplos puntuales consulta el [visor de 24 casos](../../../laboratorio_comedia/direccion_24/Ver-estudio.html), las [fichas](../../../laboratorio_comedia/direccion_24/Fichas.md), el [método](../../../laboratorio_comedia/direccion_24/Metodo.md) y el [contraste de los tres informes](../../../laboratorio_comedia/direccion_24/Cruce-agentes.md) cuando esté presente el laboratorio local. Los números describen una muestra. Evita convertir su mediana en una regla, imitar voces o reproducir personajes y escenas de otras series. Mantén separados medición, observación, hipótesis y prueba pendiente.
