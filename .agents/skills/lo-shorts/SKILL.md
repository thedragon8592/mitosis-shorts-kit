---
name: lo-shorts
description: "Dirige, programa y revisa videos del canal lo y Mitosis (ES/EN) en Three.js sin Blender. Unifica lo mejor de las seis fuentes en la tubería v2 (ActorVivo v2, rostro paramétrico continuo, lip-sync silábico ES/EN, sets 3D modulares, reflejos Sen L.wet, Visor Estudio en Vivo sin render y Rick’s Clips Checker). Respeta pruebas aisladas y encargos de una sola fase."
---

# Dirección de los cortos de lo

**Continuidad del canal.** Antes de adaptar un guion, ve al [contexto de Mitosis](../../../CONTEXT.md), revisa [quién es quién](../../../README/03_identidad_creativa_y_audio/continuidad_mitosis.md) y mira [el elenco](../../../laboratorio_comedia/Mitosis_Elenco/Elenco.png). Aplica la [actuación realista de la prueba de Nicolás](references/actuacion-realista.md). Ensaya primero la escena como acción real y tradúcela al dibujo. Conserva las extremidades de tinta de ActorVivo, el Zorro de Juanito y la actuación del fondo. Un encuadre fijo también puede contar el chiste. Los ejemplos de montaje anteriores se adaptan a la intención de esta toma.

**Decisiones narrativas.** [Tres investigaciones contrastadas](../../../laboratorio_comedia/direccion_24/investigaciones/README.md). Entra por esta skill y usa [lo-direccion](../lo-direccion/SKILL.md) para puesta y tiempos. Acude a [lo-comedia](../lo-comedia/SKILL.md) si se pide crear o reescribir. El guion elegido manda sobre las recetas.

Para dirección audiovisual de comedia de Mitosis, aplica también [lo-direccion](../lo-direccion/SKILL.md) si está instalada. Revisa tiempos de lectura, reacción del oyente, objeto, cámara y salida musical antes de producir. Conserva literalmente el guion aprobado, incluido «El Técnico». Si solo piden diagnóstico, limita el trabajo a esa fase.

Usa la [selección de Palomitas y Túnel](references/seleccion.md) y la [guía de producción v2](references/estudio-v2.md). Respeta la fase pedida y las pruebas de una sola fuente. Conserva los episodios y audios anteriores. Si ya existe una ficha aprobada, recupera sus archivos y su versión antes de producir otra toma.

**Identidad del canal.** Humanos de tinta cálida sobre escenarios y objetos tridimensionales. Combina torso, vestuario y expresiones de Rick Style con el pincel de Rick’s Clips Kit. Reserva Animated y Cartoon 3D para el espacio y los materiales. Adapta la mecánica de WinkLore al dibujo y usa Sen para la luz y los reflejos. De Walk Layers conserva la lectura de las sombras sobre el suelo y los objetos. Aplica el checker en la entrega. Las seis fuentes y el checker se conservan en `assets/fuentes/`, con hashes en `references/origen.json`.

**Inicio de cada producción.** Prepara la ficha del guion con `scripts/preparar.py DESTINO --elenco FICHA.json`. Toma [elenco.json](assets/v2/elenco.json) como ejemplo. En el [visor](scripts/vivo.py) compara aspecto, estatura y voz de cada personaje antes de diseñar las tomas. El aula, la sala y el túnel v1 quedan para pruebas históricas. Si el encargo es guion o diagnóstico, limítate a esa fase.

## 1. Guion, voz real y lip-sync silábico (`voz_v2.py`)

- Entrega primero guion y dirección vocal para Google AI Studio TTS o usa las pistas aprobadas del usuario. Evita `edge-tts` y `gTTS` en episodios definitivos.
- En cada prompt separa la identidad de la voz de la actuación frase por frase. Indica a quién le habla, qué quiere conseguir, la palabra de apoyo, el ritmo, la respiración y cómo cae o sube el final. El diálogo que se copia al campo de texto va limpio. Respeta las pausas que cuentan algo y corta el aire sobrante entre réplicas.
- Alinea las palabras con `faster-whisper`, revisa `words.json` y genera una curva de labios por actor con [voz_v2.py](scripts/voz_v2.py). Elige `--idioma es` para español o `--idioma en` para el canal hermano *Mitosis EN*.

  `python -B .agents/skills/lo-shorts/scripts/voz_v2.py audio.wav words.json --actor nombre --turnos turnos.json --total N --idioma es --out voz_nombre.json`
- La curva estima sílabas, modula la apertura por el volumen RMS del WAV y marca cierres M/B/P, silencios y pulsos de énfasis para cabeza y cejas. Importa cada curva en la escena y vincúlala por ID. Durante narración externa, evita simular diálogo en el reparto.

## 2. Reparto y actuación

- Usa [reparto.py](scripts/reparto.py), [el catálogo](assets/v2/catalogo.json) y `crearElencoV2` de [actor-v2.js](assets/v2/actor-v2.js). Cada ID conserva modelo, rol, voz, silueta y ropa durante todo el episodio. Asigna `voz: null` a figurantes mudos. Comprueba contra el guion quién habla. No deduzcas género o edad del timbre, del orden de entrada o de la posición en pantalla.
- Para un escolar elige un modelo de tipo `escolar`. Para una profesora elige `profesora` o `docente`. Mantén el torso y la cabeza 2D incluso al correr. Diseña peinado, ropa y un accesorio con intención para cada papel. Evita repetir la misma silueta en la multitud. Dientes continuos por defecto. Reserva `aspecto.rasgos.chimuelo` para una excepción expresamente caracterizada.
- Dirige [la cara](assets/v2/rostro.js) con mirada, párpados, cejas y boca a 768 × 768. Haz que los ojos anticipen el gesto. El pánico y la tristeza conservan la tensión. La pista vocal tiene prioridad en los cierres.
- En [actuacion-v2.js](assets/v2/actuacion-v2.js) encadena acciones con `seq`. Parte de 8 cuadros para cuerpo y 3 para cara. Ajusta al diálogo, con anticipación y asentamiento. Usa `caminarPasos` para pasos y `carreraTunel` para zancadas con vuelo. Verifica el apoyo en el mundo y el contacto de manos con los objetos.

## 3. Profundidad y fotografía

- En [sets-v2.js](assets/v2/sets-v2.js) construye primer término, zona de actuación, fondo y una vista a distancia con geometría real. Usa ventanas con hueco y muebles con grosor. Prueba `crearMesaAbierta` o cambia la cámara si el frente oculta el torso. Una acción secundaria breve puede preparar un chiste o dejar una consecuencia visible. Escalónala para que se entienda el gesto principal. Integra al zorro naranja de pañuelo rojo cuando corresponda.
- Monta un único `crearLookV2` de [luz-v2.js](assets/v2/luz-v2.js) y elige la [paleta](assets/v2/paletas.js) por lugar. Pasa la misma a `crearPisoEspejo`, muebles, cielo y metales. Conserva `L.wet` separado de `patchToon`. Ilumina caras y tela en la misma escena. Separa sombras de contacto, sombras proyectadas y reflejo al revisar.
- Motiva el brillo con una luz visible, el metal o una ventana. Usa `crearLuzLocal`, `metalV2` y `crearHaz` según el plano. Protege la piel crema y la tinta con histograma y recortes de rostro. Investiga blancos desde 0,4 % de píxeles con Y ≥ 250. Evalúa cada noche en su contexto. Conserva detalle en la ropa y el contorno de las piernas.

## 4. Cámara y relato

En [camara.js](assets/prueba/camara.js), `encuadrar` calcula una clave a partir de puntos reales. Incluye cabeza, manos y objeto de interés. Muestra el espacio antes del detalle cuando la acción lo requiera. Usa `dirigir` para pasar de la causa a la reacción con impulso, frenado suave y movimiento residual. Revisa la trayectoria con `revisarCamara` y comprueba visualmente la oclusión. Un reposo deliberado puede sostener el chiste. Evita el temblor continuo y el acercamiento arbitrario. Reserva la línea del 70 % para subtítulos con contorno carbón `#1a1822`.

## 5. Sonido que cuenta la historia

Aplica [dirección de sonido y actuación](references/sonido-narrativo.md) al planificar, animar y mezclar. Usa grabaciones reales del entorno, objetos y gestos. Reserva las pistas sintéticas de prueba para el montaje provisional. Haz que las acciones se entiendan tanto al escuchar sin pantalla como al mirar sin sonido.

## 6. Control antes de entregar

1. Revisa en [vivo.py](scripts/vivo.py) los movimientos, el cambio de plano, la voz, la cara y las zonas seguras. La velocidad objetivo es 30 fps. Baja la resolución de prueba si el equipo lo necesita.
2. Antes de exportar un episodio, prueba de 6 a 10 cuadros clave HD en [integrar.py](scripts/integrar.py). Usa `checkTouch`, `checkCamera`, `checkStride` si hay carrera y `--contraste` cuando la escena implemente variantes. Revisa PNG, [fotografía](scripts/fotografia.py) y el antes y después de cada transición difícil.
3. Cuando se pida el video, verifica la entrega vertical 1080 × 1920 a 30 fps y pasa [comprobar.py](scripts/comprobar.py) al MP4 con tiempos y cortes reales. Distingue en el informe las pruebas automáticas, los fotogramas vistos y lo pendiente. Verifica `integrar.integrity()` sobre los 865 archivos del paquete original.
4. Escucha el MP4 final completo en estéreo y comprueba los diálogos en mono. Verifica el sincronismo de los impactos con la imagen, la distancia aparente de cada fuente y el silencio antes del remate. Conserva el registro de sonidos utilizados junto al episodio.

**Referencias** · [Recetas y módulos por fase](references/direccion.md) · [montaje histórico](references/montaje.md) · [validación y checker](references/validacion.md) · [mediciones frente a Rick](references/rick.md) · [réplicas 1:1](references/replicas-rick.md) · [pruebas del canal](references/seleccion.md).
