# Estudio v2 de lo

[Reparto](muestras/reparto-v2.jpg) · [Luz y expresión](muestras/luz-v2.jpg) · [Recorrido y carrera](muestras/movimiento-v2.jpg) · [Selección de las pruebas](seleccion.md)

## Continuidad entre Codex y Antigravity

Usar la misma [skill del proyecto](../SKILL.md). Conservar Juanito V2 como referencia de lectura infantil y de la profesora. El encargo de esta revisión afecta a futuras producciones. Ante un guion nuevo, identificar quién habla, edad, vestuario, accesorio, silueta y qué cambia en cada escena. Mantener los documentos del episodio, las tarjetas y los identificadores entre cortes. Consultar [las observaciones sobre Rick](rick.md) y usar el color, la actuación y el gag propios de lo.

El fallo anterior combinaba un cuerpo adulto con una escala cercana a la de la profesora y un traje masculino para ella. La ficha evita que una sustitución pase inadvertida después de la selección. El guion sigue siendo la fuente para decidir la identidad inicial. El código no interpreta el género de un WAV.

## Abrir la prueba

Desde la raíz del proyecto, con [las dependencias locales](montaje.md). El HTML portátil se abre en un navegador con WebGL sin instalar Blender, servidor ni bibliotecas adicionales. La muestra dura cinco segundos, es muda y permite pausar con espacio y avanzar con las flechas. En Cámara, comparar Cuerpo entero, Rostro del primero, Recorrido en pareja y Carrera con seguimiento. Elegir dos personajes distintos para el recorrido. Cambiar la paleta conserva el cuadro, el reparto y la vista. La velocidad real depende del equipo. El formato de entrega se decide al producir el episodio.

~~~powershell
$s = ".agents/skills/lo-shorts"
python -B "$s/scripts/vivo.py" --out "kit_v6_prueba/out/estudio_nuevo" --portatil
~~~

## Preparar un episodio

Copiar [el ejemplo](../assets/v2/elenco.json) fuera de la skill y ajustar su lista de actores al guion. Los comandos siguientes usan el ejemplo tal cual. Usar un destino nuevo por versión.

~~~powershell
$s = ".agents/skills/lo-shorts"
$ep = "kit_v6_prueba/src/videos/mi_corto_v01"
$ficha = "$s/assets/v2/elenco.json"
python -B "$s/scripts/preparar.py" $ep --elenco $ficha
python -B "$s/scripts/verificar_v2.py" --episodio $ep
python -B "$s/scripts/vivo.py" --entrada "$ep/escena.js" --total 150 --out "$ep/visor" --portatil
~~~

- `escena.js` importa el reparto. `plato.js` es la copia editable del decorado, cámara y acciones. Adaptar espacio, posiciones, duración y diálogo al relato. El selector del estudio enseña hasta dos personajes a la vez. En un plano de producción llamar a `actuar` para cada personaje visible, incluidos extras y sus sombras. Sustituir la lógica de la pareja, el bucle de 150 y sus pruebas de movimiento por las de la escena real.
- `reparto/continuidad.json` registra la ficha y hashes de imágenes, módulos y metadatos. Para producir, mantener la entrada con `elenco.json` y `reparto/` en la misma carpeta. El compilador compara las fichas, las tarjetas y la importación del reparto local. La comprobación se aplica a las carpetas nuevas que contienen el registro. Las pruebas clásicas conservan su formato.
- Los gestos y posiciones se animan sin regenerar tarjetas. Para un cambio de vestuario previsto, preparar una versión vinculada a la misma identidad y voz. Mantener rostro, pelo y escala salvo que haya una transformación en la historia. Conservar la versión anterior.
- [Catálogo](../assets/v2/catalogo.json) con cuatro escolares, dos profesoras, dos jóvenes y siete adultos. Los escolares usan escala 0,50–0,53 y torso 1,64–1,68. La profesora de bata tiene escala 0,64, peinado bob y gafas. La docente de cárdigan lleva moño. Los papeles de agente, policía y director tienen accesorios independientes. El [pintor](../scripts/vestuario_v2.py) adapta siluetas y peinados de Animated al dibujo con el pincel de Rick. La ropa y la cabeza siguen siendo tarjetas 2D.
- `id` identifica al personaje. `rol` conserva el tipo o modelo esperado. Especificarlo en las fichas del guion para rechazar sustituciones incompatibles desde el primer montaje. `voz` es el ID del hablante o `null` para un figurante. `aspecto` permite colores, peinado, ropa, accesorios y rasgos. Usar solo los valores admitidos por [reparto.py](../scripts/reparto.py). Reservar los perfiles con `base` y `traje` para las pruebas históricas.

~~~json
{
  "actores": [
    {"id":"alumno","rol":"escolar","modelo":"escolar","voz":"alumno","aspecto":{"principal":"#2589ed","rasgos":{"freckles":true}}},
    {"id":"profe","rol":"profesora","modelo":"profesora","voz":"profe"},
    {"id":"amiga","rol":"escolar","modelo":"companera","voz":null}
  ]
}
~~~

## Enlazar voz, gesto y movimiento

Guardar cada curva en la carpeta del episodio con [voz_v2.py](../scripts/voz_v2.py). Usar las palabras alineadas y el WAV final aprobado a la misma escala temporal que los turnos. Incluir silencios hasta el último cuadro. Un turno tiene los campos `actor`, `s` y `e` en segundos. En escenas con locución externa reservar la boca del reparto para sus réplicas. El parámetro `--audio` del visor reproduce la mezcla. La animación de labios requiere además las curvas por hablante.

~~~powershell
foreach ($id in @("alumno","profe")) {
  python -B "$s/scripts/voz_v2.py" "$ep/audio.wav" "$ep/words.json" --turnos "$ep/turnos.json" --actor $id --idioma es --total 150 --out "$ep/voz_$id.json"
}
python -B "$s/scripts/vivo.py" --entrada "$ep/escena.js" --audio "$ep/audio.wav" --captions "$ep/captions.json" --total 150 --out "$ep/visor_dialogo"
~~~

En `escena.js`, importar los dos JSON y cambiar la llamada a `estudio(tarjetas,{alumno,profe})`. Para un montaje propio, integrar el siguiente patrón en la escena y en su función de dibujo. Las dos acciones del ejemplo muestran un gesto y una carrera. El seguimiento y los contactos se pueden consultar en [estudio.js](../assets/v2/estudio.js).

~~~js
import * as T from 'three'
import {crearLookV2} from 'lo-luz-v2'
import {crearElencoV2} from 'lo-actor-v2'
import {carreraTunel} from 'lo-actuacion'
import {crearPisoEspejo} from 'lo-sets'
import tarjetas from './reparto/elenco.js'
import alumno from './voz_alumno.json'
import profe from './voz_profe.json'

const L = crearLookV2(T,{paleta:'dia',W:window.W || 540})
const {scene,camera} = L
const piso = crearPisoEspejo(T,L,scene,{paleta:L.paleta})
const {actuar,actores,ready} = crearElencoV2(T,scene,tarjetas,{alumno,profe})
window.ready = ready

function colocarReparto(f) {
  actuar('profe', f, camera, {pos:[.65,0,0],seq:[[0,'think','sly'],[24,'point','shock']]})
  const paso = carreraTunel(f,{origen:[-.42,0,-2],escala:actores.alumno.escala,velocidad:2.78})
  actuar('alumno', f, camera, {...paso,emocion:'panic',mirar:'cam'})
}
~~~

La carrera toma del túnel un ciclo de 16 cuadros y un apoyo del 35 % por pie. El avance va en el eje Z positivo para rumbo cero. Al cambiar de dirección usar `rumbo` en radianes. La posición devuelta incluye el desplazamiento. Evitar sumar otra vez la traslación. `caminarPasos` y el antiguo `correrVivo` conservan los planes discretos de pasos. En un salto comprobar que la sombra de contacto se suaviza y permanece en el suelo.

## Fotografía

[Paletas completas con los hexadecimales](../assets/v2/paletas.js). Cada fila usa una única escena de Sen, un suelo con reflejo y una luz principal. El brillo se expresa en intensidad, radio y umbral HDR. El halo local se oculta con la geometría. El haz usa láminas transparentes en `L.AIR`, una aproximación ligera. El estudio compara la fotografía en decorados de prueba. Un laboratorio o un exterior definitivo requiere sus propios objetos y arquitectura.

| Paleta | Muro y contraste | Mueble | Luz y borde | Brillo | Reflejo |
|---|---|---|---|---|---|
| dia | #89bcd3 / #315b94 | #efa247 | #ffdfac / #ffcb7e | .17 / .38 / 1.68 | .26 |
| laboratorio | #77a5b8 / #303c75 | #cde4ec | #ffd5a2 / #73e9ff | .18 / .34 / 1.65 | .35 |
| exterior | #335fa7 / #263962 | #df7832 | #ffdfaa / #ffce7b | .14 / .31 / 1.80 | .09 |
| noche | #36467d / #282a59 | #88375d | #ff9662 / #40e0ff | .28 / .45 / 1.47 | .83 |

## Pruebas reproducibles y relevo para Antigravity

Ejecutar los dos modos sobre la prueba de 150 cuadros antes de editar su cronología. `--contraste` compara sombra proyectada, suelo seco, lámpara y sol en el primer cuadro. Una toma sin contacto de manos puede devolver una lista vacía. Al coger o pulsar un objeto, medir en la malla la separación durante todo el gesto.

~~~powershell
python -B "$s/scripts/integrar.py" --entrada "$ep/escena.js" --out "$ep/prueba_camara" --ancho 360 --total 150 --vista viaje --frames 0,27,51,72,92,104,120,144 --luz dia --contraste
python -B "$s/scripts/integrar.py" --entrada "$ep/escena.js" --out "$ep/prueba_carrera" --ancho 360 --total 150 --vista carrera --frames 0,42,92,149
~~~

**Resultados de esta revisión** · 865 archivos verificados. 15 modelos. 31 capturas a 540 × 960 y 6 a 1080 × 1920. El máximo de blancos intensos en las seis HD fue 0,09 %. El [medidor](../scripts/fotografia.py) reduce la imagen a 270 × 480 y cuenta Y ≥ 250. El cuadro cero con escolar y profesora dio los siguientes valores, que sirven para comparar estas escenas concretas.

| Paleta | Y media | Y05 | Y95 | Saturación HSV media |
|---|---:|---:|---:|---:|
| Día | 114,98 | 30,68 | 212,85 | 54,39 % |
| Laboratorio | 112,47 | 28,14 | 212,71 | 41,62 % |
| Exterior | 158,95 | 35,54 | 224,93 | 40,19 % |
| Noche | 56,12 | 17,34 | 189,87 | 74,56 % |

- Sobre 150 cuadros de carrera con dos actores se comprobaron 189 apoyos consecutivos, con deriva inferior a 0,001 m y separación máxima de 0,00128 m. Se registraron 73 instantes de vuelo sumando ambos actores. El centro de las dos cabezas permaneció en cuadro. El recorrido de reacción dio 149 cambios de cámara y ninguna pausa según la prueba geométrica.
- La prueba de voz sobre seis segundos del ejemplo local produjo curvas de 180 cuadros por actor, sin actividad simultánea y con cuatro cierres M/B/P. Se ejecutaron ambos modos de separación silábica con la misma muestra española. Una prueba perceptual de inglés necesita diálogo en inglés. El HTML de muestra es mudo.
- El control de reparto rechazó roles incompatibles, voces duplicadas y modificaciones de ficha, traje y cara. En ejecución también se probaron cambios de ID, escala y pista. La ficha inicial y la correspondencia del diálogo requieren revisión humana.
- Para una comparación A/B de una historia, mantener el mismo guion, audio, instante y relación de aspecto. Revisar diez puntos por pareja de tomas. Anotar lo que se ve y el fotograma en lugar de asignar un porcentaje de parecido.

| Punto | Qué comprobar |
|---|---|
| 1. Identidad | Edad, voz y silueta siguen el guion al cambiar de plano. |
| 2. Vestuario | Se reconoce el oficio incluso sin diálogo. La ropa conserva volumen y el accesorio acompaña el movimiento. |
| 3. Rostro | Ceja, boca y párpado comparten intención. Cada cara permanece dentro de la cabeza. |
| 4. Voz | Revisar consonantes, silencios y reacción del oyente con la mezcla final. |
| 5. Cuerpo | Hay preparación, peso, apoyo, vuelo y asentamiento donde corresponde. |
| 6. Cámara | Se ven la causa y la consecuencia. Queda espacio para las manos, el objeto y el subtítulo. |
| 7. Escenario | El primer término y el fondo se desplazan a distinta velocidad y las oclusiones tienen sentido. |
| 8. Fotografía | Separación de color entre sujeto y fondo, rostro legible y brillos localizados. |
| 9. Contacto | Verificar sombra en suelo y mueble, reflejo, agarre y distancia a la superficie. |
| 10. Relato | El gag secundario tiene preparación y consecuencia. El gesto principal se entiende en silencio. |

Para la próxima producción conservar las preferencias expresas de Palomitas y Túnel, revisar la naturalidad frente a la bruja de El Mentalista y la lectura de edades frente a Juanito V2. Usar [el checker](validacion.md) con el corte final, los tiempos y la voz reales. No se exportó un nuevo episodio en esta revisión.
