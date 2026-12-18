// Camara dinamica para 06_bruja_mentalista: cortes de la bruja + abuelo + 8 cortes exactos al beat de El Mentalista (ywQfToagW8E)
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  caldero: [[-1.65, 0.80, -0.95], [0.55, 0.45, 0.45]],
  espada: [[0.10, 1.10, -0.40], [0.45, 0.35, 0.25]],
  zorro: [[-0.08, 0.50, -1.18], [0.45, 0.45, 0.40]],
  zorroMentalist: [[40.68, 0.50, 0.15], [0.46, 0.48, 0.40]],
};

export const TAKES: Take[] = [
  {
    name: 'amenaza',
    why: 'Confrontacion dramatica en el bosque: espada apuntando a la bruja junto al caldero burbujeante',
    keys: [
      K(R.amenaza, ['bruja', 'guerrero', 'prop:caldero'], 'MS', -10, 6, 46, {
        push: 1.04,
        roll: -1.2,
        dof: 18,
        why: 'plano medio de apertura con bruja, caldero verde y espada apuntando',
      }),
      K(T('amenaza', 'una') - 0.15, ['bruja', 'prop:caldero'], 'MS', -20, 5, 42, {
        move: 'arc',
        dur: 0.35,
        push: 1.06,
        why: 'acercamiento a la bruja lanzando su maldicion',
      }),
      K(R.amenaza + 4.85, ['guerrero', 'bruja', 'prop:espada'], 'MS', 14, 6, 44, {
        move: 'cut',
        push: 1.04,
        why: 'corte rapido al guerrero preguntando que maldicion',
      }),
      K(T('amenaza', 'en') - 0.25, ['bruja', 'prop:zorro'], 'MS', -16, 5, 42, {
        move: 'cut',
        push: 1.06,
        roll: 1.2,
        why: 'revelacion de los diez anos con el zorro asustado atras',
      }),
      K(T('amenaza', 'diez', 2) - 0.35, ['guerrero', 'bruja'], 'MS', 12, 6, 44, {
        move: 'cut',
        push: 1.04,
        why: 'pregunta ironica del guerrero confirmando exactamente diez anos',
      }),
      K(T('amenaza', 'exactamente', 3) - 0.15, ['bruja'], 'MCU', -14, 4, 40, {
        move: 'cut',
        push: 1.05,
        why: 'primer plano de la bruja confirmando exactamente',
      }),
    ],
  },
  {
    name: 'abuelo',
    why: 'El guerrero llama al abuelo de 94 anos y le pasa la espada para que aproveche',
    keys: [
      K(R.abuelo, ['guerrero', 'abuelo'], 'MS', 10, 7, 46, {
        move: 'cut',
        push: 1.04,
        why: 'guerrero llamando al abuelo al claro',
      }),
      K(T('abuelo', 'tienes') - 0.18, ['guerrero', 'abuelo'], 'MS', -10, 6, 44, {
        move: 'arc',
        dur: 0.35,
        push: 1.06,
        why: 'pase de la espada al abuelo de noventa y cuatro anos',
      }),
      K(T('abuelo', 'hijo') - 0.12, ['abuelo', 'prop:zorro'], 'MS', 16, 5, 42, {
        move: 'cut',
        push: 1.08,
        roll: -1.8,
        why: 'reaccion explosiva del abuelo antes del corte al edit mentalista',
      }),
    ],
  },
  {
    name: 'mentalista',
    why: '8 cortes exactos al beat de El Mentalista (ywQfToagW8E) en B&W con traje 3 piezas y El Zorro',
    keys: [
      K(R.mentalista + 0.00, ['mentalista', 'prop:zorroMentalist'], 'MS', -10, 4, 40, {
        move: 'cut',
        push: 1.08,
        roll: -1.4,
        dof: 22,
        why: 'Corte 1 (+0.00s): entrada fria en el marco',
      }),
      K(R.mentalista + 0.90, ['mentalista', 'prop:zorroMentalist'], 'MS', 16, 3, 42, {
        move: 'cut',
        push: 1.07,
        roll: 1.2,
        why: 'Corte 2 (+0.90s): saludo casual frente a persianas',
      }),
      K(R.mentalista + 1.80, ['mentalista'], 'MCU', -6, 5, 38, {
        move: 'cut',
        push: 1.10,
        why: 'Corte 3 (+1.80s): mano en la barbilla con sonrisa encantadora',
      }),
      K(R.mentalista + 2.72, ['mentalista'], 'CU', 22, 3, 36, {
        move: 'cut',
        push: 1.08,
        roll: -1.5,
        why: 'Corte 4 (+2.72s): perfil 3/4 mirando a camara',
      }),
      K(R.mentalista + 3.50, ['mentalista', 'prop:zorroMentalist'], 'MS', -16, 4, 42, {
        move: 'cut',
        push: 1.07,
        why: 'Corte 5 (+3.50s): gesto hacia adelante con media sonrisa',
      }),
      K(R.mentalista + 4.50, ['mentalista', 'prop:zorroMentalist'], 'MS', 4, 4, 42, {
        move: 'cut',
        push: 1.07,
        why: 'Corte 6 (+4.50s): brazos cruzados con postura segura',
      }),
      K(R.mentalista + 5.42, ['mentalista', 'prop:zorroMentalist'], 'MCU', -4, 4, 38, {
        move: 'cut',
        push: 1.10,
        roll: 1.5,
        why: 'Corte 7 (+5.42s): senalando directo a camara en oficina',
      }),
      K(R.mentalista + 6.30, ['mentalista', 'prop:zorroMentalist'], 'MS', 18, 6, 42, {
        move: 'cut',
        push: 1.08,
        why: 'Corte 8 (+6.30s): relajado victorioso hasta el final',
      }),
    ],
  },
];

export const KICKS: Kick[] = [];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: R.mentalista, dur: 0.25, color: '#ffffff'},
];
