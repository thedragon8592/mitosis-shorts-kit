# Evidencia y límites de uso

Los [valores de referencia](muestra.json) proceden de vídeos del canal oficial EnchufeTV. Se partió de 1.824 entradas y un catálogo de 329 publicaciones con metadatos ampliados. El diseño seleccionó 36 casos de revisión detallada y 64 de contraste en diferentes años, duraciones y percentiles de vistas. La clave `muestra` da el tamaño ensamblado y cada `n` cuenta solo datos disponibles para esa métrica. El perfil no requiere descargar vídeos, intervenir en cuentas o consultar datos privados.

## Tres observaciones útiles

| Caso público | Lo comprobable | Ensayo para un corto propio |
|---|---|---|
| [Firma](https://www.youtube.com/shorts/lll4CHR99pM) | F92–117 interrumpe el plano de una firma con el dato que da sentido a una objeción. F118 vuelve al gesto. | Si la audiencia necesita un dato, insertar ese dato y volver a la misma acción en curso. En otro episodio la duración dependerá de la legibilidad. |
| [Comida familiar](https://www.youtube.com/shorts/yn5Rix9GnT8) | F400–415 una cara ya anticipa un coste que se confirma al volver a la conversación. En F468 comienza la marca. | Poner en pantalla a quien teme la respuesta, reservar un gesto posterior de otra persona y cortar antes de que explique el resultado. |
| [Actúa natural](https://www.youtube.com/shorts/3vIATuQK4XI) | Entre F181 y F248 el cuerpo pierde rigidez y el corte a la reacción llega en F249. | Si la broma está en la postura, abrir espacio antes de actuar y usar un objeto inmóvil como referencia. También se aprende de piezas de percentil inferior. |

## Cómo leer el perfil

La muestra de comparación incluye promociones y recopilaciones. Para orientar el guion, la clave `piezas_para_guion` indica cuántas siguen en el perfil después de retirar por revisión editorial contenidos menos comparables. Un caso de cámara de contraste bajo se deja fuera de las dos métricas de plano porque la inspección reveló tres cortes omitidos. En el laboratorio se conserva la tabla general sin corrección y se documenta el motivo de cada ajuste.

Cada grupo usa segundos de catálogo, redondeados por la plataforma. Un plan de menos de 30 s se compara con `<30s`, de 30 a 60 inclusive con `30-60s` y más largo con `>60s`. `p50` es la mediana. La mitad central está entre `p25` y `p75`. Los extremos `p10` y `p90` sirven para generar preguntas, nunca cuotas. Un aviso de pausa larga puede ser correcto si la acción que la ocupa merece ese tiempo. Las reglas de seis cuadros o un cuadro de discrepancia son precauciones editoriales y técnicas. No son estimaciones de atención.

- `ppm` cuenta palabras por minuto de escena, incluso durante silencios. El texto de producción tiene prioridad sobre el reconocimiento en español. La selección de voz exige cinco palabras, probabilidad media mínima de 0,52, cobertura de voz hasta el 45 % o más y entre 20 y 320 ppm. Se excluyen algunos sketches principalmente visuales.
- `gap_ultima_s` precede al último grupo de palabras detectado. `cola_voz_s` va de la última palabra al final útil estimado. Una placa azul y ciertas promociones se han descontado por heurística o lectura de cuadros. Ninguna de las dos métricas identifica por sí sola el remate.
- `plano_s` resume las medianas de plano por pieza. `cortes_s` cuenta cambios candidatos por segundo. Los cambios de texto, montaje o movimiento rápido producen falsos positivos. Una clase de escena que necesite un único plano puede funcionar aunque un percentil sugiera más cortes.
- Las vistas públicas por cohorte no revelan retención. Hay géneros, duraciones, campañas y material reutilizado. Los comentarios destacados reflejan solo a quienes comentan y son visibles. Antes de generalizar, contrastar un ejemplo que contradiga la regla.

En el proyecto de investigación, `laboratorio_comedia/sintesis` y `laboratorio_comedia/analisis/INDICE.md` permiten repasar las fuentes locales. Para otro equipo basta con la propia skill y su perfil agregado.

## Decisiones de esta edición

Las 100 piezas suman 197.997 cuadros. De los 34 videos menores de 30 s, la mediana de velocidad en los extremos con habla aprovechable fue 153 frente a 152,5 palabras por minuto. La densidad de cortes no conserva siquiera la misma dirección al pasar de la comparación completa al grupo breve. Antes de acortar una pausa, demostrar qué información ya se entendió. Los datos respaldan mantener opciones de dirección, no una cuota de palabras o planos.

El perfil de trabajo de 56 casos seleccionados tiene 24 observaciones de voz en el tramo corto. Su mediana de cola es 0,40 s. En la prueba local del capítulo de Juanito quedaban solo 0,16 s después de la respuesta repetida. Para comparar, una versión nueva le da la última respuesta al niño y deja 0,60 s para el pulgar de su madre. Los tiempos propuestos deben volver a medirse con la voz grabada.

La revisión encontró un remate donde la última frase parecía un insulto hasta que se mostraba una mascota en el teléfono. En otro caso la locución resultó ser música pese a la transcripción automática. Revisar rótulo inicial, inserto más corto entre las dos últimas frases, reacción, primer cuadro de marca y audio real antes de proponer cambios. Si el rostro sale del cuadro por un desplazamiento que se confunde con un corte, usar los cuadros inmediatamente adyacentes para comprobarlo.
