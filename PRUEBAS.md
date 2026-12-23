# Prueba del paquete Mitosis 2.2

Para ver el resultado sin instalar nada abre el [MP4 de Nicolás](videos_finales/35_la_risa/Que-nadie-se-ria.mp4). Para ensayar con el motor, trabaja desde la raíz descomprimida. Usa Python 3.11–3.13, Node.js 20 o superior, FFmpeg y ffprobe. El instalador obtiene las dependencias desde Internet. Si ya funciona el entorno, pasa directamente a la verificación.

```shell
python -B instalar_y_verificar.py
python -B verificar_mitosis.py
```

El primer comando instala y prueba el aula de diagnóstico. El segundo verifica el reparto y las once pruebas de dirección, compara la identidad y el número de cuadros de la referencia, y compila la escena de Nicolás en un directorio temporal. La comprobación no toca los episodios.

## Inspeccionar el plano de Nicolás

Usa una salida nueva si ya tienes un visor con cambios propios.

```shell
python -B .agents/skills/lo-shorts/scripts/vivo.py --entrada produccion_mitosis/la_risa/v01/ep/escena.js --total 156 --audio produccion_mitosis/la_risa/v01/mezcla.wav --ancho 360 --out kit_v6_prueba/out/aula-nicolas --portatil
```

Abre `kit_v6_prueba/out/aula-nicolas/visor-vivo.html` con WebGL. En los cuadros 44, 56, 83, 124 y 150 compara la escucha de Inés, el foco, el apoyo sobre el pupitre y la última comisura con la [lámina del montaje](produccion_mitosis/la_risa/v01/claves.png). El MP4 conserva la interpretación de referencia. La velocidad del visor depende del equipo.

## Preparar un episodio nuevo

```shell
python -B .agents/skills/lo-shorts/scripts/preparar.py episodios/mi-prueba/ep --elenco laboratorio_comedia/Mitosis_Elenco/reparto-base.json
```

El último comando sirve para probar el reparto humano completo. En producción copia la ficha en tu episodio, selecciona el reparto necesario, conserva sus rasgos y usa el guion y el sonido propios. Para el Zorro importa `fox` desde `lo-zorro`. Respeta el material original, los silencios intencionales y la duración de las voces. Consulta [las instrucciones del motor](.agents/skills/lo-shorts/references/estudio-v2.md).
