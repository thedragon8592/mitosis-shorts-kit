// Coreografia de camara exacta (307 cuadros crudos -> 300 tras fundido de 7 cuadros en F221).
// Ajustada en v02 tras inspeccionar v01 cara a cara con VS1Z_Q-Klt8.mp4.
import {dirigir, revisarCamara} from 'lo-camara'

const k = (f, pos, mira, fov = 50, roll = 0) => ({f, pos, mira, fov, roll})

export const tramos = [
  // Toma 1 (F000-F091): Zhang con margen izquierdo + Dragon #0 limpio -> macro dragon -> sobre tapa al Emperador
  {
    desde: 0,
    hasta: 91,
    claves: [
      k(0, [-1.20, 1.42, 4.45], [-1.06, 1.32, 0.55], 50),
      k(18, [-1.22, 1.43, 4.20], [-1.08, 1.34, 0.58], 49),
      k(30, [-1.36, 1.56, 1.52], [-0.84, 1.46, 0.74], 44),
      k(44, [-1.46, 1.58, 1.34], [-0.82, 1.46, 0.74], 43),
      k(57, [-1.48, 1.58, 1.36], [-0.82, 1.45, 0.74], 43),
      k(66, [-0.52, 2.40, 2.18], [-0.14, 2.12, -3.40], 50),
      k(75, [-0.14, 2.68, 2.26], [0.00, 1.98, -4.95], 52),
      k(91, [-0.08, 2.66, 2.38], [0.00, 2.00, -4.95], 51),
    ],
  },
  // Toma 2 (F092-F158): corte seco a Zhang advirtiendo -> apunta a la rana -> "run." con speedlines
  {
    desde: 92,
    hasta: 158,
    claves: [
      k(92, [-1.20, 1.42, 4.42], [-1.06, 1.32, 0.55], 50),
      k(120, [-1.24, 1.40, 4.12], [-1.08, 1.28, 0.58], 49),
      k(138, [-1.26, 1.36, 3.88], [-1.12, 1.20, 0.62], 48),
      k(149, [-1.56, 1.44, 2.86], [-1.50, 1.35, 0.84], 45),
      k(154, [-1.58, 1.44, 2.80], [-1.50, 1.36, 0.84], 44),
      k(158, [-1.34, 1.50, 2.52], [-1.18, 1.40, 0.45], 46),
    ],
  },
  // Toma 3 (F159-F227): corte a la corte seria (ambos guardias completos) -> PP Emperador -> retroceso riendo
  {
    desde: 159,
    hasta: 227,
    claves: [
      k(159, [0.00, 1.84, -1.05], [0.00, 1.72, -4.95], 54),
      k(168, [0.00, 1.82, -1.25], [0.00, 1.74, -4.95], 52),
      k(179, [0.00, 1.92, -2.68], [0.00, 1.88, -4.95], 40),
      k(185, [0.00, 1.93, -2.76], [0.00, 1.89, -4.95], 39),
      k(197, [0.00, 1.84, -1.02], [0.00, 1.64, -4.95], 61),
      k(214, [0.04, 1.82, -0.96], [0.00, 1.60, -4.95], 61),
      k(227, [0.08, 1.80, -0.92], [0.00, 1.58, -4.95], 61),
    ],
  },
  // Toma 4 (F228-F306): orbita picada 3/4 mas abierta alrededor de los 8 dragones (trono de izquierda a centro)
  {
    desde: 228,
    hasta: 306,
    claves: [
      k(228, [-3.35, 2.75, 2.85], [0.00, 1.18, 0.25], 54),
      k(250, [-2.35, 2.84, 3.65], [0.00, 1.18, 0.25], 54),
      k(274, [-1.10, 2.92, 4.22], [0.00, 1.18, 0.25], 54),
      k(294, [-0.16, 2.96, 4.44], [0.00, 1.18, 0.25], 54),
      k(306, [0.24, 2.96, 4.44], [0.00, 1.18, 0.25], 54),
    ],
  },
]

window.checkCamera = () => revisarCamara(tramos)

export function situarCamara(cam, f) {
  const s = dirigir(cam, f, tramos)
  // Sutil vibracion comica en el momento "run." (F144-F153)
  if (f >= 144 && f <= 153) {
    const t = f - 144
    const amp = 0.012 * Math.sin((t / 9) * Math.PI)
    cam.position.x += Math.sin(t * 2.9) * amp
    cam.position.y += Math.cos(t * 3.7) * amp * 0.7
    cam.updateMatrixWorld()
  }
  return s
}
