# Actuación realista con el dibujo de Mitosis

El creador eligió [Que nadie se ría](../../../../videos_finales/35_la_risa/Que-nadie-se-ria.mp4) como referencia de actuación. Mira [los diez momentos](../../../../produccion_mitosis/la_risa/v01/claves.png) y lee la [dirección original, incluido el prompt](../../../../produccion_mitosis/la_risa/v01/Direccion-de-la-toma.md). El ejemplo dura 5,20 s, ocupa un plano y contiene 156 cuadros a 30 fps. En cada historia vuelven a decidirse duración, puesta, lente, luz y velocidad según el motivo de los personajes.

## Antes de dibujar, ensaya con actores de carne y hueso

Escribe una toma breve como si la fueras a filmar mañana. Identifica dónde caben los cuerpos, los pies, el lente y las fuentes reales de luz. Sitúa lo que cada persona ya está haciendo cuando empieza el plano. Dale algo que conseguir, una razón para ocultarlo y una acción física difícil de controlar. Marca el sonido que le llega y el primer detalle visible que la traiciona. Traduce ese ensayo al reparto gráfico del canal.

En el aula, Nicolás intenta aguantar la risa. Sabe que mirar a Inés le va a costar. Inés necesita que él se calle para que la profesora deje en paz a todos. La profesora ya sabe quién fue. La cámara lo descubre más tarde que Inés. La parte graciosa acaba cuando el niño casi logra fingir inocencia y le vuelve a fallar una comisura.

## Qué observar y de dónde sale en el motor

| Cuadros del ejemplo | Lo que entiende el público | Recurso transferible |
| --- | --- | --- |
| F0–33 | La orden alcanza a toda la clase. Inés borra la sonrisa en mitad de la frase. Nicolás consulta a la profesora y luego a su compañera. | La persona que escucha ya actuaba antes de la orden. Mirada antes de barbilla y labios. La primera frase suena de 0,17 a 1,06 s. |
| F34–47 | El ruido pequeño rompe el silencio. Sube la mano, todavía cree que puede salvarse. | El objeto o la mano se prepara, viaja, entra en contacto y cambia lo que vemos. Inés lo descubre. El espectador puede anticiparse al operador. |
| F48–62 | La atención pasa de Inés a Nicolás. | La lente empieza a corregirse alrededor de F45. El foco interpola las distancias reales de las dos cabezas entre F48 y F62. Queda espacio para el siguiente gesto. |
| F63–113 | Ya no puede controlarlo. Baja la mano al cuaderno y se vence. Se queda sin aire antes de intentarlo otra vez. | Voz, respiración, presión de pecho, codos, mejillas y párpados forman un esfuerzo. La carga asimétrica mueve pliegues y sombra. Los impulsos tienen distinta energía. |
| F114–133 | «Nicolás» se superpone a la última risita. Los ojos descubren el peligro antes de que se enderece de más. | Colocar la voz fuera de campo en su lugar físico, con distancia y acústica. La profesora habla de 3,80 a 4,47 s. Probar el solape a velocidad real. |
| F134–155 | La compostura dura muy poco. Se escapa la sonrisa. | Dejar tiempo para leer lo que se esfuerza por ocultar. Terminar en la consecuencia. |

### Componentes que se pueden reaprovechar

- [plano.js](../../../../produccion_mitosis/la_risa/v01/ep/plano.js) contiene `eje`, `mov`, `impulso`, `lente` y el cambio de foco. El pecho acusa primero los nueve acentos grabados. La cabeza usa una señal retrasada 1,42 cuadros y el acabado, otra a dos cuadros. Son valores de este gesto. En otro usa los ataques de su pista y su masa. El objetivo debe poder detenerse.
- [intenciones.js](../../../../produccion_mitosis/la_risa/v01/ep/intenciones.js) y [interpretacion.js](../../../../produccion_mitosis/la_risa/v01/ep/interpretacion.js) separan mirada, apertura de ojos, gesto de cejas y tensión de boca. `pista` interpola sin sobrepasar las claves. Redacta claves nuevas por intención. Compara ambos ojos de frente y en tres cuartos. La asimetría deliberada debe tener una razón. Prevalecen las consonantes y cierres de la voz para diálogo.
- [detalle.js](../../../../produccion_mitosis/la_risa/v01/ep/detalle.js) enseña apoyo de la mano, sombra sobre el pupitre y retardo de pelo y puño. Los guantes, mangas y falanges de ese primer plano son propios del episodio. Para un personaje corriente conserva los brazos, piernas y manos de tinta de [ActorVivo](../assets/v2/actor-v2.js). Adapta el contacto sin sustituir su silueta.
- [salon.js](../../../../produccion_mitosis/la_risa/v01/ep/salon.js) y [luzVentana.js](../../../../produccion_mitosis/la_risa/v01/ep/luzVentana.js) sitúan decorado, ventana y sombra en el mundo. Desplaza al actor respecto a la luz y luego mueve solo la cámara. La luz debe permanecer ligada al espacio. Revisa por separado piel crema, pelo, tela, cuello, suelo y sombra sobre objetos.
- [palabras.json](../../../../produccion_mitosis/la_risa/v01/palabras.json) y [fuentes.json](../../../../produccion_mitosis/la_risa/v01/sonido/fuentes.json) distinguen la voz provisional de la profesora, la grabación de risa y el ambiente. Evita una pista de risas de público. Para un silencio incómodo deja el aire del lugar y el sonido revelador.

## Ficha rápida para cualquier toma

Completa en texto una fila por acontecimiento. Una decisión de encuadre puede cubrir varias filas.

| Qué está pasando antes | Qué se oye o cambia | Quién lo percibe primero | Ojos y cara | Cuerpo, contacto y tela | Cuándo lo descubre la cámara | Última imagen legible |
| --- | --- | --- | --- | --- | --- | --- |
| La clienta se lleva el pan a la boca | Un «buenas» excesivamente seco | La clienta | Se corta la masticación, luego los ojos siguen la lata | Retira la mano y deja el pan prendido | Basta el plano de conjunto si se ve el bocado | El resto de la tienda sigue mientras ella intenta no hacerse notar |

En una escena con varios figurantes escalona sus señales. Algunos pueden ignorarlo todo, como el gato de la tienda. Comprueba que el público entiende la diferencia entre contenerse y haber estado inmóvil desde el primer cuadro. En un encuadre fijo conserva el movimiento interno. Si el operador necesita desplazarse, motiva el inicio con una mirada, una entrada, un sonido o una información nueva.

## Prueba de entrega

1. Reproduce en un móvil sin voz. ¿Se ve lo que intentaba hacer, lo que lo interrumpió y qué hizo para disimular? Si falla, corrige pose, silueta, luz u oclusión.
2. Escucha sin imagen. Localiza los pasos, la tela, la respiración y la distancia de quien habla. Elige grabaciones concretas. Retira cualquier golpe musical que duplique el chiste.
3. A velocidad real comprueba el momento de descubrimiento. A un cuarto revisa ojos, boca, pies, codos, bordes del pelo, ropa y objetos antes, durante y después del contacto. Verifica los cuadros de transición a resolución final.
4. Comprueba identidad contra [el elenco](../../../../laboratorio_comedia/Mitosis_Elenco/Elenco.png). El ID local `nico` de esta demostración corresponde a Nicolás, el escolar rubio. El Nico habitual del reparto es otro personaje. Reutiliza la mecánica sin importar accidentalmente la cara, edad o voz de la demostración.
5. Registra qué se vio, qué se escuchó, qué detectó el checker y qué sigue pendiente. Un criterio de frecuencia de cortes no decide si un plano único funciona.
