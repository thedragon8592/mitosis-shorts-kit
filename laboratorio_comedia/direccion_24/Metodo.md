# Dirección de Mitosis · Qué se midió y cómo leerlo

[Abrir el visor](Ver-estudio.html) · [24 fichas con enlaces a los originales](Fichas.md) · [Resultados por pieza](piezas.csv) · [Resumen numérico](resumen.json) · [Tres investigaciones y una propuesta](Cruce-agentes.md)

La edición pública reúne las mediciones, marcas y enlaces oficiales. Las copias audiovisuales, los recortes y los audios de referencia siguen en el laboratorio local. El visor abre el original en YouTube en el segundo anterior o coincidente con la marca elegida. Las menciones de reproducción local se refieren al estudio original.

## Alcance

Usé las copias ya disponibles en laboratorio_comedia/media y sus registros de procedencia. Los 24 ID corresponden al [canal oficial de EnchufeTV](https://www.youtube.com/channel/UCoGDh1Xa3kUCpok24JN5DKA) según el campo channel_id y su URL individual /shorts/ en el catálogo. Los hashes SHA-256 locales están en piezas.csv. La selección parte de la lista de 36 casos profundos del laboratorio. Usé piezas individuales de menos de 61 s y excluí la recopilación 29. Incluye ficción, fragmentos, promoción e interfaces. Los números de caso conservan el índice anterior. Es una muestra deliberada. No mide popularidad, retención ni qué provoca risa en el público.

- **Cálculo completo.** 20.233 cuadros en 24 archivos, 759,985 s de imagen en total. PyAV decodificó de principio a fin y registró los tiempos de presentación, con comprobación de recuento, orden y duración frente al sonido. FFmpeg extrajo cada mezcla completa en PCM mono a 16 kHz. Las copias tienen cadencias diferentes. Los tiempos de los casos se obtienen de la presentación de cada fotograma, contando desde F0.
- **Inspección selectiva.** Se revisaron láminas de 17 cuadros distribuidos por pieza y 18 secuencias adicionales de 10 cuadros elegidos alrededor de gestos. Los intervalos de escucha anotados en [lectura.psv](lectura.psv) suman aproximadamente 5 min 46 s de ventanas distintas sobre los 12 min 40 s de archivos. Se repitieron pasajes de diálogo a menor velocidad. Esta revisión perceptiva es parcial. El visor permite volver a cada punto. La búsqueda en el navegador depende del decodificador y el reloj de reproducción. Para resolver un borde usa tiempos.npy y el cuadro decodificado.
- **Alcance de las cifras.** Para las tablas de escena se descontó la salida promocional estimada por el laboratorio. En 12 se corrigió manualmente el límite a F1690 excluido. En las series visuales se omiten 09, 23 y 32 por interfaz o grandes franjas. Las velocidades de palabra tienen otra selección. Las medianas visuales se calculan primero por pieza, de modo que un corto largo no domine.

## Qué conviene ensayar

**El oyente entra en la escena antes de su frase.** En [17](https://www.youtube.com/shorts/yn5Rix9GnT8), F398–416 ocupa 0,633 s y F437–449 otros 0,433 s. La cámara muestra primero anticipación y luego la cara que acusa el dato. En [04](https://www.youtube.com/shorts/kQCC-OGn5RY) dos personas se miran antes de contestar. Grabar el turno de voz y diseñar la reacción como dos acontecimientos distintos permite explotar ese tiempo.

**Hay pausas útiles de tamaños muy distintos.** En [08](https://www.youtube.com/shorts/G-an-UWcoSk) entre el precio y la protesta se anotaron 1,99 s con zumbido y cambio de expresión, seguidos de dos respuestas a unos 0,10 s. En [15](https://www.youtube.com/shorts/vJyEyfOC8fc), el objeto ya irrumpe en F1053 mientras se oye la explicación. En [20](https://www.youtube.com/shorts/nCqb8X_OnvI), la ventana 36,10–37,75 s tiene una mediana de −67,3 dBFS y aún se escuchan chasquidos. Recortar solo el aire que no tiene función. Una mediana baja puede ocultar un ataque breve.

**Probar la escala de lectura.** El inserto de [01](https://www.youtube.com/shorts/lll4CHR99pM) ocupa 26 cuadros, 0,8695 s. La imagen de [27](https://www.youtube.com/shorts/wfsyEaF1oPo) ocupa 34, 1,417 s. [35](https://www.youtube.com/shorts/3vIATuQK4XI) necesita un plano de 68 cuadros, 2,266 s, para que el cuerpo pierda apoyo respecto de la mesa y el vaso. En [23](https://www.youtube.com/shorts/Me7QhGJ3Hxs) se entiende el tamaño del vacío al cortar al bus en F763, 31,8235 s. Elegir la escala según lo que debe descubrirse.

## Voz, separación y tono

| Variable | Resultado | Cómo interpretarlo |
|---|---|---|
| [Relevos escogidos a oído](relevos.csv) | 19 observaciones, mediana 190 ms, cuartiles 100 y 480 ms | Marcas aproximadas entre la salida de una voz y entrada de otra en la mezcla. Margen editorial de 60–120 ms en cada borde. Hay 9 casos que no permiten distinguir contacto de solape con esos márgenes. |
| [Intervalos interiores](interiores.csv) | Cinco ejemplos de 0,67 a 1,65 s | Se oyen respiración, ambiente, efectos o música. Una espera de la misma persona no cuenta como relevo. |
| Densidad verbal estimada | 14 piezas, mediana 147,85 palabras/min, cuartiles 116,98 y 180,53 | Palabras ASR con duración positiva por tiempo de escena, incluidas pausas. No es una tasa de articulación aislada. |
| Separación de palabras estimada | 477 pares contiguos admitidos. 80 huecos estrictamente positivos, mediana de esos 80 de 240 ms, cuartiles 120 y 450 ms | Marcas de reconocimiento, con muchos límites coincidentes. Ni los ceros prueban solape ni los huecos prueban silencio. |
| [Entonación](entonacion.csv) | 15 de 26 ventanas retienen tono mediano | Escucha contrastiva dentro del mismo papel. El cálculo se hizo sobre la mezcla. No identifica voces ni prescribe un tono de imitación. |

La transcripción existente usa faster-whisper small en CPU int8 con tiempos por palabra. Se exigió aptitud previa para ritmo y al menos diez palabras útiles. Se excluyeron 09, 18, 20, 26, 30 y 33 para mantener el contraste entre piezas dialogadas, y quedaron fuera 14, 21, 24 y 32 con cobertura insuficiente o reconocimiento espurio. Se admitieron pares contiguos con confianza de ambas palabras ≥0,70 y hueco no negativo. No se ejecutó una segunda transcripción con WhisperX ni se usó Librosa. [marcas.py](marcas.py) contiene las ventanas elegidas y márgenes editoriales. Los márgenes no son intervalos estadísticos de confianza.

**Control acústico de los huecos.** En [entre-palabras.csv](entre-palabras.csv) se mide la mayor racha continua de ventanas de RMS de 10 ms por debajo de dos umbrales exploratorios. De 80 huecos positivos, 8 contienen al menos 50 ms seguidos por debajo de −40 dBFS y 5 por debajo de −50 dBFS. En el caso 17, el intervalo 13,12–13,90 s entre los índices 50 y 51 mide 780 ms según el reconocedor. La mayor racha por debajo de −40 dBFS dura solo 20 ms. Al oído se anotó una espera interior de aproximadamente 670 ms con respiración y un golpe. Las diferencias ilustran el error de borde y la actividad acústica de fondo. Estos umbrales no identifican habla por sí mismos.

En cada mezcla se calculó RMS en ventanas de 10 ms y tono fundamental con Praat mediante Parselmouth por autocorrelación, paso de 10 ms y búsqueda de 80–440 Hz. Se descartó F0 si había menos de 12 muestras sonoras, menos de la mitad de cobertura, P90/P10 ≥ 2 o P90 ≥ 410 Hz. Persisten el riesgo de octavas falsas, música y voces simultáneas. En 01 la mediana pasa de 114,2 a 141,3 Hz entre duda y rectificación. En 08 de 188,9 a 226,5 entre cobro y defensa. En 27 de 177 a 268,6 entre contención y quiebre, con RMS mediano de −18,7 y −17,9 dBFS. Una toma puede cambiar de carácter sin aumentar mucho su nivel.

## Imagen y cortes

- **Candidatos.** El detector histórico OpenCV compara histograma HSV y diferencias con umbral adaptativo. PySceneDetect ContentDetector usó umbral 22 e intervalo mínimo de aproximadamente 0,125 s con mínimo de tres cuadros. Antes de la salida de marca hubo 314 y 414 propuestas respectivamente. Coincidieron 284 al emparejar una a una a ±2 cuadros. La mediana entre piezas de la duración típica entre coincidencias fue 1,767 s, cuartiles 1,23 y 2,96 s en 21 piezas. Un plano largo puede contener varios cambios de intención. En 23 el primer detector omitió el paso al bus vacío, el segundo encontró F763. El barrido de 30 puede disparar falsos cortes.
- **Rostro e iluminación.** 4.559 muestras a cerca de 6 Hz en 180 × 320. OpenCV YuNet con umbral 0,70, detección de mayor área y al menos ocho muestras válidas por pieza para resumir caras. Mediana de altura de caja 30,6 % del cuadro y ojos al 31,3 % desde arriba. La diferencia del gris mediano dentro de una elipse facial y el resto dio +10 niveles sobre 255, cuartiles −5 y +28. No equivale a exposición de piel, temperatura, distancia focal ni potencia física de luz. El resto puede incluir otros personajes, rótulos y fondo.
- **Movimiento.** Se siguieron rasgos con Lucas–Kanade entre muestras y se ajustó una transformación de semejanza con RANSAC. Se descartaron pares atravesados por cualquiera de los cortes candidatos, con pocos puntos, poco acuerdo o poca cobertura espacial. Quedaron 1.862 pares en 21 piezas. Medianas entre piezas de desplazamiento central 0,311 % del ancho por paso, cambio absoluto de escala 0,155 % y percentil 90 del residuo local 1,604 % del ancho. Movimiento del cuerpo, texto y cámara pueden confundirse. Revisar origen y destino del movimiento en imágenes.

## Aplicación a Juanito

[Marcas editoriales](juanito-marcas.json) · [Medición de la mezcla final](juanito-final.json). En el MP4 existente de 51,8 s, el segmento de canto en primer plano F562–880 dura 10,63 s. Tomé F714 como último cuadro de la frase que enlaza con la recogida. Quedan 5,53 s tras esos primeros 5,10 s. Probaría anticipar el motor del bus al acabar esa frase. Es un criterio de montaje, no una detección automática de la letra.

El segundo tramo F1184–1553 dura 12,33 s. Después del vidrio quedan 10,50 s con información visual, entre ella precio, agua y cuenco. Probaría quitar peso a la música en el golpe y mantener las acciones que explican el desenlace. En ±3 cuadros de los ataques declarados, la mayor subida de amplitud RMS local cae en F1174 para la cinta, F1239 para el vidrio frente a F1238 de imagen, F1360 para el precio y F1371 para el agua. Es medida de la suma de las pistas. El archivo de Juanito se conservó íntegro.

## Repetir y comprobar

Desde la raíz del proyecto, usa un directorio hermano nuevo dentro de laboratorio_comedia para una medición limpia. Copia allí medir.py, inspeccion.py, marcas.py, sintesis.py, informe.py, lectura.psv y base.html. Las copias de trabajo, modelos, mediciones previas, transcripciones y metadatos conservan sus rutas en el laboratorio. El detector reutiliza casos con res.json. Para generar el visor en la carpeta de estudio ya medida basta con informe.py. El enlace a la mesa requiere generar su carpeta aparte.

~~~powershell
$env:PYTHONUTF8 = '1'
$e = 'laboratorio_comedia/direccion_24'
python -B "$e/medir.py"
python -B "$e/inspeccion.py"
python -B "$e/sintesis.py"
python -B "$e/informe.py"
python -B "$e/pruebas.py"
python -B "$e/probar_visor.py"
~~~

Se usaron Python, FFmpeg, NumPy, PyAV y OpenCV locales. Se instalaron en herramientas/direccion_av_py las dependencias aisladas praat-parselmouth 0.4.7, scenedetect 0.7.4 y platformdirs 4.16.0. El visor usa Chrome y Playwright para la comprobación automática. [Pruebas de contrato](validacion-11.txt) · [Ensayo de 99 estados](banco02/registro.json). Para repetir el ensayo usa **python -B "$e/banco.py" banco03** con nombre nuevo, Node y el kit v2. Es una prueba de integración con señales vocales simuladas. No valida actuación, lip-sync con diálogo real ni calidad de un corto terminado.
