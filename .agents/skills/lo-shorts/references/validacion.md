# Revisión del corte final

Antes de revisar el MP4, mira el resultado de [integrar.py](../scripts/integrar.py). La hoja planos.png es un índice. En datos.json verifica el contacto durante el gesto y los intervalos de reposo señalados por checkCamera. En fotografia.json localiza las alertas y abre los PNG de esos instantes. El detalle de un traje oscuro se evalúa en su contexto. Si un día completo aparece oscuro en todos los encuadres, comprueba primero ventanas, materiales y rebote. Para interpretar las medidas lee [la calibración](rick.md).

Los datos de cámara son una estimación de posición, mirada, roll y campo de visión a 1080 × 1920. El umbral por defecto marca menos de 0,5 píxel por fotograma y agrupa reposos de 12 pasos o más. El cálculo ignora objetos en movimiento y vibración añadida tras evaluar las claves. Contrasta siempre con video y con la posición relativa de objetos cercanos y lejanos. Un gesto expresivo puede justificar reposo, y una deriva continua puede ser aburrida.

El lanzador adapta `kit_v6_prueba/src/videos/26_rey/medir.ps1`. Usa las mediciones y las tablas originales de [Rick’s Clips Checker](../assets/fuentes/checker/scripts/compare.py). Ejecuta los ejemplos desde la raíz de la skill y ajusta las rutas a la entrega actual. Elige una carpeta nueva fuera de la skill en cada ejecución.

## Medir un video

```powershell
python scripts/comprobar.py "../../../videos_finales/23_prisionero/El-prisionero.mp4" --out "../../../kit_v6_prueba/out/rey/gauge-revision" --words "../../../kit_v6_prueba/src/videos/26_rey/words.json" --shots "0,1.53,3.18,4.02,5.16,6.41,7.75,9.51,11.12,12.48,13.53,15.18,17.38,19.02,20.24,21.13,22.52,24.45,25.58,26.39,27.26,28.07,28.93,29.75,30.57,31.46"
```

- Esas marcas pertenecen a *El prisionero*. Para cada nuevo corte pasa solo los inicios reales de plano en segundos, por lista o archivo. Un desplazamiento continuo cuenta como un plano. Sin `--shots`, comprueba los cortes estimados en `transitions.csv`. Un barrido rápido puede confundir al detector.
- `--words` acepta la lista local de objetos `{"w":"En","s":0.0,"e":0.18}` o un JSON con clave `words`. Usa segundos del montaje final tras recortar y mover réplicas. Omite el argumento si faltan tiempos fiables. El checker entonces deja pendientes las pruebas dependientes del texto.
- El analizador muestrea a 540 × 960 y 24 fps. Necesita Python con NumPy, pandas, Pillow y SciPy, además de FFmpeg y FFprobe. En este proyecto el lanzador busca SciPy también en `kit_v6_prueba/ricks-clips-checker/local`. Usa dos procesos por defecto. En equipos con poca memoria prueba `--jobs 1`. Los registros quedan en la salida.

## Revisar mediciones previas

```powershell
python scripts/comprobar.py --revisar "../../../kit_v6_prueba/out/rey/gauge-Rey" --out "../../../kit_v6_prueba/out/rey/gauge-segunda-lectura"
```

Este modo copia los datos disponibles y vuelve a ejecutar la comparación sin modificar la carpeta de origen. Sirve para el mismo montaje. Si el video, el audio o los cortes cambiaron, mide el archivo nuevo.

## Decidir qué corregir

1. Lee `report.md` y `report.json`. Separa los controles dentro del rango de las diez referencias (hasta 24) y los patrones medidos que se cumplen (hasta 30). Excluye los que no se pudieron medir. Identifica la diferencia, la toma o segundo y el efecto que tiene en la escena. Los patrones de guion basados en conectores ingleses o en voz continua requieren contexto para diálogos en español.
2. Revisa `to_judge.md`, `stills/` y `strips/` junto con la transcripción. Busca un mismo tipo de plano en las referencias disponibles. Registra observaciones en `judged.md` con el formato `P049 | yes / no / does not apply | evidencia y tiempo`. Cuenta solo patrones evaluados. Declara las revisiones parciales.
3. Confirma que la cámara desplaza postes, personajes y arquitectura a velocidades distintas. El analizador puede interpretar un personaje grande en movimiento como movimiento de cámara. Examina los contactos a resolución de entrega, especialmente manos, pies, sombra sobre el objeto, reflejo y respuesta de las caras a la luz. Comprueba las oclusiones antes y después de cada gesto.
4. Revisa los subtítulos y escucha la mezcla por separado. Las medidas de volumen no verifican sincronía, inteligibilidad ni el sentido de un efecto. Registra lo que quede por escuchar. Comunica por separado los tres recuentos anteriores. Evita una nota global de similitud. Repite la medición sobre cada corte corregido que se vaya a entregar.
