# Qué conservar de Rick’s Clips

## Lo que se ve al avanzar fotograma a fotograma

Se inspeccionaron dos originales locales de 1080 × 1920 y 30 fps en videos_referencia_y_pruebas/ricks_clips. Las observaciones describen la referencia. Inventar recursos propios de la historia y mantener el dibujo del canal.

| Archivo y tramo | Observación útil | Traslado al canal |
|---|---|---|
| VS1Z_Q-Klt8.mp4 · F45–87 | La cabeza dorada ocupa casi todo el ancho. Al retroceder aparece el trono entre columnas, mientras el recipiente sigue en primer término. La tela roja y el metal reciben luces muy distintas. | Dejar una referencia cercana mientras se descubre la escala del lugar. Reservar reflejos precisos para metal. |
| VS1Z_Q-Klt8.mp4 · F623–644 | El líquido revela una cara reflejada. La copa se vuelve pequeña al entrar en campo quien la sostiene. El detalle se mantiene el tiempo necesario para reconocerlo. | Mantener el objeto dentro del recorrido hasta que la relación con el personaje se entienda. |
| VS1Z_Q-Klt8.mp4 · F1008–1272 | El azul de la noche conserva volumen, rostros claros y lámparas puntuales. Las rejas pasan por delante de la figura. | Crear contraste local y huecos reales. Proteger la lectura del gesto. |
| 7xS87iActkU.mp4 · F459–549 | La cámara se aleja del jefe, incluye al obrero y gira hasta colocar la pared naranja detrás del gesto morado. Los rieles cambian de diagonal y guían el ojo. | Planear dónde acabará el color del fondo al llegar la reacción. Curvar el recorrido entre actores. |
| 7xS87iActkU.mp4 · F942–1074 | En la estación, periódico, viajero, gente, tren y cubierta aparecen a escalas diferentes. El pavimento cambia con la zona de uso. | Dar una función a cada plano de profundidad. Hacer que el objeto de historia se pueda leer incluso rodeado de extras. |

## Por qué el examen original se veía opaco

Mismo muestreo de los tres MP4 a cinco imágenes por segundo. [Fotografía](../scripts/fotografia.py) convierte cada cuadro a 270 × 480 sin excluir textos. Cada columna es la mediana temporal de una medida por cuadro. Y es la media de luma Rec.709 sobre RGB codificado en escala 0–255. Y95 es su percentil 95. S es la saturación media HSV. M es la medida de color de Hasler y Süsstrunk, que considera la variación entre canales. El porcentaje oscuro mide Y menor que 12.

| Video | Muestras | Y | Y95 | S | M | Oscuro |
|---|---:|---:|---:|---:|---:|---:|
| Jarrón | 325 | 99,7 | 195,7 | 40,0 % | 56,5 | 0,18 % |
| Trenes | 326 | 112,5 | 190,6 | 48,5 % | 80,5 | 0,23 % |
| Examen original | 50 | 31,5 | 152,2 | 62,8 % | 28,8 | 30,25 % |
| [Aula diurna de la skill](muestras/aula.jpg) | 50 | 127,0 | 213,2 | 51,0 % | 78,8 | 0,78 % |

El punto de partida fue el corte de diez segundos de Examen-de-prueba.mp4, de las 15:56 del 17 de diciembre de 2026, con 300 cuadros y cuatro tomas. La revisión del aula es una prueba visual independiente de diez segundos, en un recorrido continuo de cámara y sin audio. Estas cifras corresponden a esos archivos concretos. La prueba del aula es más luminosa que el promedio de cada original, que incluye horas y espacios distintos. Usar el resultado como referencia de interior escolar de día. Nunca imponer la misma exposición a una noche o a un primer plano de otro material.

En el examen había mucha saturación en píxeles oscuros. El techo, piso y muros usaban bases azul marino. La pared cerrada cortaba el sol y dos paneles azules simulaban ventanas. En la prueba diurna abrimos la pared, colocamos un exterior, coordinamos sol, rebote y materiales y redujimos el halo sobre piel y lentes. Comprobar la mano, la página blanca y la tinta por separado. En el plano general se debe reconocer el cambio entre madera iluminada y en sombra.

En el código de 28_examen_prueba las posiciones se repetían desde F174 hasta F215 y desde F234 hasta F299. El inicio de cada uno de los dos primeros planos solo avanzaba 28 y 20 cm sobre Z en 2,6 s. El nuevo ejemplo [cambia de escala dentro de la toma](../assets/prueba/aula-camara.js) y acerca la cámara hasta leer la nota antes de llegar al profesor.

## Dos réplicas exactas de 10 s verificadas con la skill

Para validar la skill en condiciones reales se replicaron los primeros 10 s (`300` cuadros, `1080×1920`, `30 fps`, sin pista de audio en los originales locales) de ambos referentes, manteniendo intactos los `865` archivos de origen. Mismo muestreo de `fotografia.py` (50 muestras a 5 Hz con subtítulos):

| Prueba | Y (orig / copia) | Y05 (orig / copia) | S (orig / copia) | Blancos (orig / copia) | Negros (orig / copia) | Checker |
|---|---:|---:|---:|---:|---:|---|
| Jarrón · `26_copia_ricks_jarron` (4 planos, borde `#000000`) | 91,2 / 94,8 | 36,2 / 21,7 | 32,7 % / 37,9 % | 0,23 % / 0,15 % | 0,17 % / 2,09 % | 20/24 controles |
| Tren · `27_copia_ricks_tren` (1 plano, borde `#1a1822`) | 98,6 / 102,8 | 34,4 / 28,5 | 58,2 % / 59,7 % | 0,28 % / 0,23 % | 0,20 % / 0,49 % | 8/22 controles* |

\*El tren es un plano secuencia continuo de 10 s (`n_shots = 1`), por lo que el checker penaliza duración de plano, planos/min, cambio de luz dentro de la toma y velocidad de cámara frente al promedio de 10 Shorts completos multipunto (sus sombras sin subtítulos clavaron `30 Y'`, mediana exacta). Ambos originales demuestran **saturación adaptable al lugar** (`32,7 %` en interior de piedra vs `58,2 %` en exterior soleado con abismo cobalto) bajo la **misma envolvente tonal** (`Y05 ≈ 34–36`, `negros ≈ 0,2 %`, `blancos ≈ 0,2–0,3 %`). Consultar [la guía paso a paso y catálogo de trampas de ambas réplicas](replicas-rick.md).

## Qué hacer cuando las fuentes difieren

| Decisión | Criterio |
|---|---|
| Encuadre o corte | [Rick Style](../assets/fuentes/rick-style/references/camera.md) registra 813 encuadres en 31 clips. El 35 % acaba en cuerpo entero, 30 % a cintura y 16 % en objeto. Su mediana de 1,75 s es de encuadres. [Animated](../assets/fuentes/animated/references/03_CAMERA_GRAMMAR.md) distingue movimiento continuo, fundidos y cortes. En los dos originales locales identifica un corte seco por video y muchos reencuadres. Evitar cortar cada 1,75 s. |
| Ritmo | La gramática de Animated mide recorridos de unos 1,1–1,5 s y reposos cercanos a 0,4 s en tres ejemplos. [WinkLore](../assets/fuentes/winklore/references/camera_and_cuts.md) permite acentos más breves. Usar un recorrido largo para explicar espacio y un acento corto para una mano o giro. El movimiento de un tren también infla el flujo óptico. Revisar la cámara 3D y los planos por separado. |
| Foco | El [registro P049, P050, P066](../assets/fuentes/checker/research/results/stage_03_patterns/registry/patterns.csv) favorece varias profundidades y nitidez. El jarrón admite desenfoque selectivo en algún detalle. Dejar nítida la puesta en escena general y decidir el desenfoque por la legibilidad de cada macro. |
| Luz y personajes | [Cartoon 3D](../assets/fuentes/cartoon-3d/references/reports/lighting.md) distingue sol, sombra y materiales por hora. [WinkLore](../assets/fuentes/winklore/references/look_and_light.md) compara L* y croma. P062, P073 y P074 del registro describen caras claras, luces generalmente más cálidas y diferencia visible entre sol y sombra. Mantener las formas de Rick del canal con esas condiciones de iluminación. |
| Una sola composición | El [control de hora de Rick’s Clips Kit](../assets/fuentes/ricks-clips/c_look.py) coordina cielo, sol, lámparas y niebla. Adaptar esa relación con [Sen](../assets/fuentes/sen/cartoon/look.js), [Animated](../assets/fuentes/animated/references/08_PREMIUM_LIGHT.md) y [luz de lo](../assets/prueba/luz.js). Evitar aplicar dos compositores o duplicar la corrección tonal. |

## Interpretar avisos de fotografía

Para evaluar un interior de día, iniciar con una vista abierta y una zona de piel sin texto ni pelo. Una referencia de WinkLore para la mediana L* de un interior de día es 57–64. La prueba local marca para revisión L50 menor que 48, Y95 menor que 178, más de 4 % de Y a partir de 250, M menor que 40 o L90 menos L50 inferior a 18. Son avisos de trabajo. Una hoja blanca, un plano de madera o una sombra deliberada pueden alterar un valor. Evaluar forma, textura y luz localizada antes de corregirlo. Una cámara quieta puede ser correcta si el gesto evoluciona. El checker completo mide con otras máscaras, frecuencia y agregaciones. No mezclar sus columnas con las de esta tabla.

~~~powershell
$s = ".agents/skills/lo-shorts/scripts"
python -B "$s/fotografia.py" "videos_finales/25_examen_prueba/Examen-de-prueba.mp4" --dia --out "kit_v6_prueba/out/diagnostico-01"
python -B "$s/fotografia.py" "videos_referencia_y_pruebas/ricks_clips/7xS87iActkU.mp4" --hoja 30 --out "kit_v6_prueba/out/referencia-01"
~~~
