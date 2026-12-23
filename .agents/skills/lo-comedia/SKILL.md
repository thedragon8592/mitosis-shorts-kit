---
name: lo-comedia
description: "Diseña y revisa chistes visuales, sketches verticales originales, diálogos, remates y dirección de voces de Mitosis o LO. Úsala al idear, seleccionar, diagnosticar o cronometrar historias de humor para lo-shorts, incluyendo pruebas con Juanito, el zorro y encargos de TTS. Respeta la fase solicitada."
---

# Guion de comedia para Mitosis

Consulta el [contraste de los tres informes](../../../laboratorio_comedia/direccion_24/investigaciones/README.md) para decidir si el gesto se verá en pantalla. Elige una imagen que revele la contradicción y ensáyala con la [actuación del aula](../lo-shorts/references/actuacion-realista.md). Evita repetir la misma estructura en todos los episodios.

En Mitosis el usuario elige y aprueba la historia. Cuando llega escrita, respeta su versión, diálogos y cierre. Para ensayar el tiempo o pasarla a producción, usa [lo-direccion](../lo-direccion/SKILL.md) si está instalada. Presenta las observaciones aparte. Escribe o modifica la historia solo por encargo explícito.

Usa esta skill para la historia. Conserva el reparto, la identidad visual y los controles técnicos de la skill hermana `lo-shorts`. Si existe [lo-shorts](../lo-shorts/SKILL.md), léela antes de dirigir una puesta en escena. Si falta, entrega un guion autónomo e identifica esa dependencia antes de producir. No edites el motor ni episodios anteriores para corregir una historia.

## Primero decide la fase

- Si piden ideas, da premisas que se entiendan en una frase, la última imagen y tu preferencia razonada. Si piden comparar, usa la [matriz](references/seleccion.md). Respeta al usuario cuando se reserva la elección.
- Para un guion, recupera del proyecto, de la voz entregada y de la conversación la duración, reparto, nombres, límites y formato. Si falta el tiempo y resulta esencial, pregunta solo por la duración de la voz o del corto. Si eligen libremente, prueba 15 segundos como decisión editorial. Si hay audio, mídelo antes de imponer tiempos.
- Para analizar, separa visto, oído, medido e hipótesis. Muestra un instante preciso, qué entiende alguien al verlo y qué cambiaría un ajuste. Si solo piden diagnóstico, termina ahí.
- Con una referencia extrae una relación de causa y efecto. Inventa una situación, objetivos, diálogo, objeto y desenlace propios. No bases la novedad en cambiar palabras. Evita imitar voces reales. Nunca afirmes retención, viralidad ni causalidad con datos de vistas.
- Si piden solo texto o prompts, entrega esa fase. En el flujo guion → audio → producción espera la elección y las voces reales antes de animar. Si ya llegaron y pidieron producir, enlaza con `lo-shorts` y conserva los archivos aprobados.

## Construye desde la última imagen

1. Escribe en privado quién quiere qué, qué regla cree que lo ayuda y qué acción suya hace peor el problema. Dibuja con palabras el cuadro que prueba que se equivocó. Quita cualquier explicación que llegue después de esa prueba.
2. Diseña cinco finales de familias distintas cuando estés eligiendo un guion importante. Lee [recursos y pruebas](references/recursos.md). Conserva el que necesita menos antecedentes, cambia una decisión y produce el mejor último gesto. Ofrece alternativas si las pidieron.
3. Abre con la anomalía ya visible. Enseña el elemento que después cambiará de función. Escala con decisiones distintas. Evita repetir una pregunta en otras palabras a menos que una nueva persona tenga algo que perder.
4. Para cada beat anota tiempo, mirada, mano, objeto, intención y sonido relevante. En un plano amplio ubica delante, centro y fondo. Elige entre invadir el borde, abrir para revelar o cortar a quien anticipa. Si cambia el peso del cuerpo, conserva recorrido de cabeza, manos y pies. No intercales cortes al azar para llegar a una media.
5. Da identidad a la escena con un detalle silencioso que evolucione, por ejemplo el zorro que calcula dónde caerá una galleta. En el golpe principal solo un foco reclama la mirada. La mirada secundaria puede terminar el chiste si se plantó antes. No fuerces mascota o escuela en cada historia.
6. Léelo sin sonido, luego sin imagen. Identifica qué información pierde cada versión. Suprime la línea intermedia, mueve el giro un segundo y examina si aún se entiende. Si falta una causa, siembra una pista visible. Si el resultado se adivina, cambia quién paga la consecuencia. Usa [evidencia y límites](references/evidencia.md) como contraste.

## Entrega para grabar

Devuelve primero el guion limpio y breve por personaje. Separa las instrucciones y los efectos de las palabras que se pronuncian. Añade tiempos objetivo, voz por rol, prompt del proveedor pedido y plan de pausas y cortes. Consulta [grabación](references/voces.md). Mantén roles, edad aparente y acento. Acepta una sola pista con turnos separables. Con voces reales distingue marcas medidas de actuaciones propuestas. Nunca presentes simulaciones como escuchadas.

Para revisar un plan reutilizable, copia [ejemplo.json](assets/ejemplo.json) al episodio, fuera de esta skill. Un intervalo describe un turno audible o acción muda. Puedes dejar huecos. Las voces no deben solaparse por accidente. Desde la carpeta de la skill ejecuta

```sh
python -B scripts/analizar_guion.py assets/ejemplo.json
python -B scripts/verificar_timing.py assets/ejemplo.json
python -B scripts/verificar_historia.py assets/ejemplo.json
```

Los scripts usan Python 3.10+ sin paquetes. Aceptan `--json`, código 2 para errores estructurales, 0 si el archivo se puede revisar. Lee los avisos incluso con 0. En timing, `--wav voz.wav` permite comparar la mezcla PCM completa. Corrige errores, escucha y juzga el humor aparte. Ningún script aprueba la gracia, los derechos, la expresividad o la sincronía labial.

En producción transfiere el reparto bloqueado, duración medida, texto por actor, primera y última palabra, pausas, miradas y contingencias. Sigue preparación de elenco, movimientos continuos, visor, luz, reflejos, verificación de audio y checker de `lo-shorts`. Una ficha editorial no sustituye su ficha de producción.
