# Uso con el estudio v2

Trabaja desde la raíz de lo, con Python 3.10 o posterior. Los scripts de dirección usan la biblioteca estándar. Para leer el audio requieren FFmpeg en PATH. El ensayo gráfico necesita el compilador, dependencias y visor de lo-shorts. Usa un destino nuevo por versión. Nunca guardes episodios dentro de las skills.

## Lectura

Prepara un JSON UTF-8. Divide el texto por intervalos del guion, en segundos, sin solapar bloques. En cada uno, da una lista de intervenciones con texto hablado limpio o con el número de palabras en el campo n. Las cifras y abreviaturas pueden ocupar más sílabas de las que sugiere el contador. Usa el recuento pronunciado si lo conoces. Se pueden representar bloques mudos sin turnos. La reserva es el tiempo dentro de un bloque que queda sin voz por una pausa escrita o una acción incompatible con hablar.

~~~json
{"titulo":"Ensayo","duracion":5,"bloques":[
  {"nombre":"Objeto","desde":0,"fin":1},
  {"nombre":"Relevo","desde":1,"fin":5,"reserva":0.4,
   "turnos":[{"id":"A","n":6},{"id":"B","n":3}],"nota":"Mirar el sello antes de responder."}
]}
~~~

~~~powershell
$d = '.agents/skills/lo-direccion'
$s = '.agents/skills/lo-shorts'
python -B "$d/scripts/lectura.py" lectura.json --out lectura-01
~~~

Abre Mesa.html. El deslizador ensaya la misma velocidad en cada bloque sin acelerar ningún archivo. Compara el tiempo que exigiría conservar cada bloque con el de redistribuir la voz manteniendo las reservas. El visor y tiempos.json incluyen nombres, notas y conteos. El texto hablado queda en el archivo de entrada. El cálculo secuencial sobreestima una interrupción intencional. Comprueba ese caso con pistas separadas. No confundas este ensayo con una medición de TTS.

## Montaje

Prueba de contrato desde la raíz del proyecto, en directorio nuevo.

~~~powershell
python -B "$d/scripts/plan.py" "$d/assets/ensayo.json" "$s/assets/v2/elenco.json" --out montaje-prueba-01
~~~

La [ficha de ejemplo](../assets/ensayo.json) usa cuatro planos en 99 cuadros a 30 fps. Sustituye nombres, acciones, cámaras y tiempos al crear la copia para el episodio. Las marcas se cuentan desde F0. Desde incluye el primer cuadro y fin señala el primer cuadro excluido. El compilador convierte fin en hasta inclusivo para dirigir la cámara. Separa objetivos físicos en objetos y personajes en la ficha de reparto v2. Un actor mudo lleva voz nula. Para una voz sin cuerpo en escena, reserva un ID propio y marca su ubicación invisible, o mantenla en una pista de narración externa sin curva de labios.

- **voces** indexa la instrucción de identidad por ID del actor. El elenco asocia cada ID a una pista de voz única. **turnos** se ordena por inicio. Cada fila lleva id, desde, fin, intencion, apoyo y salida. Para una pausa con sentido usa durante. Para un cruce entre personas indica interrupcion en la entrada que se adelanta. Un mismo ID no puede pisarse.
- **actuacion** tiene una secuencia por actor desde F0. Cada clave es [cuadro, acción, emoción, extras opcionales]. Usa las acciones del módulo de actuación v2 y las emociones del adaptador. Los extras admiten mirar, manoL, manoR, frenteL, frenteR y rostro. El canal de voz procede del elenco. Prepara también al oyente.
- **planos** cubre todos los cuadros sin huecos. Indica foco, cambio visible y claves absolutas con f, pos, mira y fov. La primera coincide con desde. Usa posiciones y objetivos reales del decorado. Revisa la oclusión en cámara. **acciones** marca ventanas y detalle del gesto, con segundo_plano si procede.
- **sonidos** enlaza fuente, distancia, contacto y ataque. Usa motivo para un desfase intencional. **musica** declara desde, fin, funcion, ultimo_dato y salida. ultimo_dato incluye el último cuadro útil. Para una prolongación deliberada documenta accion_restante. Los avisos por huecos y colas mayores a 12 cuadros se configuran con revisar_huecos_desde y revisar_cola_desde. Son recordatorios de revisión.
- Guarda la huella del original al recibir la aprobación. Por ejemplo en PowerShell, la expresión **(Get-FileHash -LiteralPath guion.txt -Algorithm SHA256).Hash** da la cadena. Regístrala con la versión fuera de la skill. Para modo aprobado añade **--guion guion.txt --sha256 HUELLA_GUARDADA** a cada ejecución. Evita sustituir el sello por el de un borrador posterior. La comprobación detecta cambios en el archivo, no alinea su contenido con los parlamentos.

**Salidas.** direccion.json sirve al motor. planos.txt contiene inicios en segundos, incluido 0. voces.txt es dirección por frase, sin diálogo. Copia solo la instrucción pertinente al proveedor y el texto original al campo hablado. turnos.json usa segundos y el identificador de la voz. Si hay interrupciones se emite turnos-IDVOZ.json por voz. Alinea entonces cada WAV por separado en el mismo origen, con silencios de entrada incluidos. Para un único audio secuencial, escucha y marca los límites por actor antes de asignarlos.

~~~powershell
python -B "$s/scripts/voz_v2.py" dialogo.wav words.json --actor alumno --turnos montaje-prueba-01/turnos.json --total 99 --idioma es --out curvas/alumno.json
python -B "$s/scripts/voz_v2.py" dialogo.wav words.json --actor profe --turnos montaje-prueba-01/turnos.json --total 99 --idioma es --out curvas/profe.json
python -B "$d/scripts/plan.py" "$d/assets/ensayo.json" "$s/assets/v2/elenco.json" --voces curvas --mezcla mezcla.wav --out montaje-prueba-02
~~~

Los tres comandos de audio requieren el WAV y las marcas reales de esa duración. Sustituye los archivos de prueba por los del episodio. La carpeta de curvas usa IDVOZ.json, actor igual al ID de la voz y un registro por cuadro. El control revisa actividad fuera de turno con dos cuadros de tolerancia. Comprueba manualmente cierres y acentos.

## Integración en Three.js

Copia [direccion.js](../assets/direccion.js) al episodio. Usa el compilador habitual de lo-shorts para resolver lo-camara, lo-actuacion y lo-v2. Si el plato ya creó el elenco, reutilízalo. Este ejemplo presupone T, scene, cam, tarjetas y voces del estudio v2. Ajusta la ruta de la salida al episodio.

~~~js
import {crearElencoV2} from 'lo-v2/actor-v2.js'
import {prepararDireccion} from './direccion.js'
import plan from './montaje/direccion.json'

async function preparar(T, scene, cam, tarjetas, voces) {
  const elenco = crearElencoV2(T, scene, tarjetas, voces)
  await elenco.ready
  const aplicar = prepararDireccion(plan, elenco)
  return f => aplicar(f, cam, {
    alumno: {pos: [-.49, 0, 0]},
    profe: {pos: [.49, 0, 0]}
  })
}
~~~

Llama a la función de cuadro una sola vez por actualización. Entrega pos mundial para cada actor programado, incluso oculto. Actualiza manos, desplazamiento y visibilidad según el episodio. El adaptador ejecuta la cámara y la actuación, y devuelve plano, camara, hablan, acciones, ataques y musica. Usa esas marcas para programar objetos, iluminación y mezcla. Se deben construir y mezclar explícitamente. No dispares audio acumulativo al saltar entre cuadros.

## Revisión de la mezcla

~~~powershell
python -B "$d/scripts/escucha.py" montaje/direccion.json final.mp4 --out escucha-01.json
~~~

El audio debe durar total/30 con tolerancia de un cuadro. La señal se reduce a mono a 16 kHz. El detector busca la mayor subida de amplitud RMS lineal entre cuadros en una ventana de ±3 alrededor del ataque declarado. Un aumento de voz puede ganar al contacto. La salida en dBFS es de la mezcla completa. Los tiempos del diálogo y último dato musical son indicaciones editoriales. Si hay duda, aísla la pista, mira el contacto y escucha de nuevo el archivo final. La comprobación de resolución, cadencia, cuadros y mezcla definitiva corresponde a lo-shorts.
