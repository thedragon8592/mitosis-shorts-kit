import {estudio} from './plato.js'
import tarjetas from './reparto/elenco.js'
// Para diálogo importa cada JSON de voz y vincúlalo por ID en el segundo argumento.
import {sellos} from './sellos'
estudio(sellos(tarjetas),{})
