# Segundos seleccionados al oído en el MP4, revisión a 0,77x y RMS. No hay pistas aisladas.
# El último número es margen editorial por borde en s. Una diferencia menor al doble permite contacto.
cambios=[
(1,1.20,2.35,'Indicación → duda. Un golpe y respiración en medio.',.06),
(1,6.73,7.39,'Cambio de trato → rectificación. Sonido de beso.',.07),
(4,8.74,10.46,'Respuesta breve → incredulidad compartida. Silla y mirada.',.08),
(5,18.94,19.20,'Fin de la indicación → gracias. Música debajo.',.09),
(5,34.68,35.27,'Saludo de cliente → devolución, con movimiento del local.',.07),
(6,25.23,25.36,'Primera amenaza → contraataque.',.09),
(6,29.00,29.10,'Acusación → amenaza con el cuello como pista.',.09),
(8,12.18,14.17,'Precio → protesta. Se oye el zumbido de la habitación.',.08),
(8,15.71,15.81,'Protesta truncada → justificación.',.09),
(8,16.48,16.58,'Defensa → comentario de tercero.',.10),
(11,14.60,14.69,'Consulta → prescripción.',.10),
(14,14.00,14.05,'Pregunta en el mostrador → contestación entre el coro.',.10),
(15,7.15,7.24,'Consigna → respuesta inmediata.',.07),
(17,11.66,11.79,'Defensa → nueva pregunta.',.09),
(17,12.81,13.00,'Pregunta → vacilación del invitado.',.08),
(17,14.62,14.90,'Dato → reacción vocal.',.09),
(23,16.23,16.60,'Excusa → propuesta desde el asiento vecino.',.08),
(23,17.97,18.34,'Propuesta → aceptación con respiración.',.10),
(33,26.91,26.82,'Arranque de la explicación interceptado por el conductor. Cruce probable.',.12)]
# Ventanas sin atribución automática de identidad. Cada par conserva el rol y la pieza.
tono=[
 (0,'amenaza contenida',41.35,43.47,8),(0,'cierre bajo',44.55,45.65,2),
 (1,'duda',2.35,3.76,None),(1,'rectificación',7.38,9.6,None),
 (4,'elección',8.44,8.76,1),(4,'justificación',11.21,12.47,5),
 (5,'atención al cliente',14.0,17.48,None),(5,'cortesía sostenida',19.99,22.8,None),
 (6,'acusación',29.1,31.15,12),(6,'revelación',31.25,32.96,6),
 (8,'cobro',11.33,12.18,3),(8,'defensa',15.82,16.48,4),
 (11,'lista',10.37,13.12,None),(11,'condición',14.70,15.91,None),
 (15,'primera orden',.28,1.5,3),(15,'rectificación',31.95,33.30,2),
 (17,'repetición',13,13.21,1),(17,'respuesta',13.87,14.62,2),
 (23,'llamada',28.97,30.08,None),(23,'proclama',31.52,32.0,2),
 (27,'contención',12.2,13.18,2),(27,'quiebre',18.15,19.46,6),
 (33,'apoyo técnico',40.9,43.19,None),(33,'salida',47.31,48.69,3),
 (35,'indicación',.06,1.8,5),(35,'corrección',8.05,10.4,None)]
# La separación entre dos palabras dentro de una frase no es el turno de otra persona.
interiores=[(0,43.5,44.53,'Orquesta entre amenaza y destinatario'),(17,13.2,13.87,'Duda, golpe y respiración del mismo hablante'),(27,17.34,18.15,'Pájaros y cambio de respiración'),(35,7.05,7.91,'Caída durante el intento de corrección'),(20,36.1,37.75,'Chasquidos en retirada musical, antes de la voz')]
# Primer cuadro incluido, corte de salida excluido.
tramos=[(1,92,118,'inserto de prueba'),(4,220,267,'reacción a dos'),(8,225,250,'barrido con tela'),(11,508,547,'consecuencia en lápida'),(14,380,450,'cara detrás de la reja'),(15,1053,1085,'libro al pupitre'),(17,398,417,'oyente que se anticipa'),(17,437,450,'oyente que cierra los ojos'),(23,751,763,'cambio previo al vacío'),(24,295,328,'foto de grupo'),(27,491,525,'foto en teléfono'),(35,181,249,'pérdida de apoyo')]

