# Pasar de la guía a una escena

> Para producciones nuevas sigue [Estudio v2](estudio-v2.md). Esta página conserva los comandos históricos de aula, sala y túnel y las dependencias del entorno.

Ejecutar desde la raíz de lo en PowerShell. Se necesitan Node, Python con NumPy, OpenCV, Pillow y Playwright, además del Chromium de Remotion y las dependencias esbuild, Three.js y postprocessing instaladas en kit_v6_prueba. El compilador resuelve una sola copia de Three.js incluso si hay otra versión instalada en la raíz. En otro equipo indicar --proyecto con la carpeta del proyecto que contiene node_modules y el Chromium de Windows. El ZIP de la skill contiene los módulos y las pruebas, excluye el entorno.

## Reproducir el aula histórica

Elegir una ruta nueva para el episodio. Este ejemplo crea tres archivos editables en la carpeta elegida. No modifica los originales ni exige instalar Blender.

~~~powershell
$s = ".agents/skills/lo-shorts/scripts"
$ep = "kit_v6_prueba/src/videos/mi_historia"
$out = "kit_v6_prueba/out/mi_historia/v01"
python -B "$s/preparar.py" $ep --escena aula
python -B "$s/integrar.py" --escena aula --entrada "$ep/escena.js" --out $out --ancho 360 --frames 42,0,90,120,129,154,188,222,248,299 --contraste
~~~

El primer comando del ejemplo es [preparar.py](../scripts/preparar.py). Editar la copia creada antes de producir el episodio. El segundo sirve también para validar la instalación tal cual. Para una prueba directa del aula se puede omitir el primer comando y el argumento --entrada del segundo. Los archivos del ejemplo inicial ya existen dentro de la skill.

- **escena.js** contiene materiales, actuación, objetos, reloj de 30 fps, funciones de prueba y dibujo. Sustituir lugares, personajes y tiempos del ejercicio. Conservar las funciones que miden algo pertinente. En una historia nueva especificar el gesto en el cuarto argumento de cast y eliminar la lógica temporal del vendedor.
- **aula-set.js** contiene el decorado. Cambiar distribución, huecos y objetos según la historia. Organizar elementos repetidos por geometría y material. El material del piso con L.wet y el que recibe patchToon deben conservar sus respectivos onBeforeCompile. Para un piso seco medir la respuesta del material real en vez de exigir un espejo. Reemplazar también las variantes que dependen del agua.
- **aula-camara.js** contiene los destinos y la trayectoria. Reescribir sus claves según la ubicación de los nuevos personajes y el audio. En [camara.js](../assets/prueba/camara.js) usar encuadrar con extremos 3D y margen para obtener una clave inicial. dirigir aplica las claves continuas de una misma toma. revisarCamara identifica pausas de movimiento proyectado, sin contar los cortes. Los intervalos usan fotogramas absolutos y el final es inclusivo. En cada desplazamiento comprobar también los bordes del cuadro y oclusiones.

El [compilador](../scripts/compilar.cjs) ofrece lo-fuentes, lo-camara, lo-actor, lo-luz, lo-aula y lo-zorro como alias. lo-aula contiene los tres repartos precalculados. Para personalizar un papel, copiar [un perfil](../assets/prueba/aula/perfiles/profesor.json) al episodio. Cambiar base y traje según [toonparts.py](../assets/fuentes/rick-style/kit/rick-match/stories/01-salted-cows/rig/toonparts.py). Con hat en null se omite el sombrero. Preparar las piezas de Rick y el acabado de tinta con [reparto.py](../scripts/reparto.py).

~~~powershell
python -B "$s/reparto.py" "$ep/reparto/testigo" --perfil "$ep/testigo.json"
~~~

Desde escena.js importar el archivo ./reparto/testigo/cards.js en lugar del reparto anterior. Pasar el objeto importado como urls al crearActor. Reutilizar la misma instancia de urls para los extras con ese vestuario. Cada actor mantiene sus materiales, pose, nombre, escala y mirada. Esperar a que se resuelvan todos los ready. Para objetos pequeños, ajustar radios.R y radios.L en unidades del actor. Medir las distancias en espacio de mundo con la escala correcta. Revisar las huellas de tarjetas transparentes y los contornos en la salida final.

## Probar y revisar

[Integrar](../scripts/integrar.py) guarda visor.js y modulos.json en la carpeta de salida. Bajo el nombre de la escena y el ancho escribe los PNG, planos.png, datos.json y fotografia.json. Dar a cada versión una salida distinta. El modo --reusar-tarjetas reutiliza una carpeta propia y reemplaza archivos de la compilación. Evitar mezclar fotogramas de dos versiones distintas.

- Elegir una vista con suelo, luces, objetos y personajes para el primer fotograma de --contraste. En el aula F42 muestra el conjunto. Cada imagen delta amplifica por cinco la diferencia frente a la toma con el efecto activado. Revisar dónde cae la luz, la sombra y el reflejo. Un cambio de píxeles en otra zona no demuestra contacto.
- Usar --luz dia para avisos de interiores diurnos y --luz libre en otras condiciones. El aula usa día por defecto. Consultar [criterios de comparación](rick.md). Para medir otro MP4 o una carpeta con PNG numéricos usar [fotografia.py](../scripts/fotografia.py). Con --zona se evalúa un recorte normalizado de izquierda, arriba, derecha y abajo. La hoja lo marca en amarillo.
- Si el episodio tiene una duración distinta, indicar --total y adaptar las claves y pruebas. El visor espera window.ready, window.draw(f) que devuelve el PNG en base64, window.evidence con common, shadow, light, floor y cards y window.checkTouch() con distancias firmadas en metros. Devolver una lista vacía únicamente si no hay contactos. Definir window.checkCamera() con la trayectoria real y window.checkStride() si se corre. En modo tunel la prueba de carrera es obligatoria. Con --contraste se requiere window.variantes(), que desactiva un efecto por vez y restaura el estado.
- Revisar el primer cuadro, los cambios de escala y las acciones a tamaño de entrega. Con --frames todos se renderizan los 300 fotogramas de las pruebas o el total indicado. La hoja resume el resultado y omite intermedios. Inspeccionar esos intermedios y el MP4 en movimiento. Render final por defecto --ancho 1080. Montar con el audio autorizado del episodio y ejecutar [validación](validacion.md).

## Pruebas del canal

El aula ya trae sus tarjetas. La sala y el túnel pueden tardar varios minutos en generar las suyas la primera vez. Compartir su carpeta de pruebas en este orden para reutilizarlas. Si se modifica el pintor usar una nueva.

~~~powershell
$s = ".agents/skills/lo-shorts/scripts"
$prueba = "kit_v6_prueba/out/prueba-lo-01"
python -B "$s/integrar.py" --escena sala --out $prueba --ancho 540 --frames 26,49,51,54,60,86,151,170,224,250,258,291 --contraste
python -B "$s/integrar.py" --escena tunel --out $prueba --reusar-tarjetas --ancho 540 --frames 0,23,51,68,89,112,130,149,181,209,240,291
~~~

En sala, validar el contacto durante F51–60 y el hundimiento del botón. lo-motion y lo-corn contienen la trayectoria y partículas originales de palomitas. Desvincularlos si se adapta la plantilla. En túnel, comprobar apoyos de ambos actores durante los 300 fotogramas, giro de torso y luz en caras de perfil. En un proyecto React de Animated consultar [gates.ts](../assets/fuentes/animated/code/src/engine/check/gates.ts) y el stage, solids y cámara del episodio. Las pruebas del motor y el checker del video responden a preguntas distintas.
