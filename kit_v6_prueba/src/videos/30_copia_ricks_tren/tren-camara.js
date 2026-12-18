// Plano secuencia unico de 300 cuadros (0..299, cero cortes, cero fundidos) replicando
// los primeros 10 s de 7xS87iActkU.mp4 (Why Perfect Railroads Don't Work).
// Todos los hitos permanecen dentro de camera.far = 80 (restriccion fija de look.js).
import {dirigir, revisarCamara} from 'lo-camara'

const k = (f, pos, mira, fov = 52, roll = 0) => ({f, pos, mira, fov, roll})

export const tramos = [
  {
    desde: 0,
    hasta: 299,
    claves: [
      // F000-F048: ingeniero agachado serruchando el riel; locomotora #7 sale del tunel
      k(0, [-0.18, 0.98, 4.35], [-0.32, 0.84, -4.50], 58, -3),
      k(24, [-0.16, 0.92, 3.75], [-0.36, 0.82, -3.80], 56, -3),
      k(48, [-0.02, 0.96, 3.25], [-0.46, 0.82, -2.20], 56, -3),
      // F048-F086: orbita continua de 180 grados alrededor del ingeniero (cruzando por +X)
      k(62, [1.05, 1.08, 1.65], [-0.74, 0.82, 0.35], 58, -2),
      k(74, [0.88, 1.24, -0.55], [-0.78, 0.88, 0.55], 60, 0),
      // F086-F110: mirando via abajo (+Z) desde el lado -X (fuera de la locomotora X=-0.68..+0.68)
      k(86, [-1.08, 1.38, -2.05], [-0.42, 0.96, 8.00], 62, 0),
      k(98, [-1.14, 1.48, -1.85], [-0.32, 1.02, 10.00], 62, 0),
      k(105, [-0.72, 2.75, -1.05], [0.05, 1.45, 14.00], 60, 0),
      k(111, [0.58, 3.45, -0.35], [0.65, 1.70, 18.00], 58, 0),
      // F110-F206: vuelo sobre el abismo azul cobalto hacia los dos puentes inacabados
      k(122, [4.20, 4.10, 3.60], [5.80, 0.80, 26.00], 60, -2),
      k(148, [8.00, 3.45, 10.20], [10.40, 0.25, 26.00], 58, 0),
      k(180, [10.80, 2.48, 17.40], [12.80, 0.55, 26.20], 54, 0),
      k(206, [12.80, 1.85, 21.10], [14.60, 0.25, 25.40], 50, 0),
      // F206-F240: llegada al obrero en la punta del tablon (cabeza, bombin y pico completos)
      k(226, [12.75, 1.55, 21.65], [15.45, 0.42, 25.05], 54, 0),
      k(240, [12.85, 3.05, 23.45], [15.65, -0.25, 25.05], 56, 0),
      // F240-F274: picado de vertigo al abismo y subida rapida por el farallon lejano (X=+34)
      k(253, [21.50, -1.60, 25.00], [33.50, -4.60, 25.00], 56, 0),
      k(265, [30.40, 2.10, 25.00], [38.00, 2.90, 25.00], 56, 0),
      k(274, [35.20, 6.75, 25.00], [58.00, 4.95, 25.00], 56, 0),
      // F274-F299: cruce sobre la meseta desertica dorada hacia la estacion y 3 mesetas
      k(288, [40.20, 6.20, 25.00], [60.00, 5.10, 25.00], 55, 0),
      k(299, [44.80, 5.85, 25.00], [62.00, 5.15, 25.00], 54, 0),
    ],
  },
]

window.checkCamera = () => revisarCamara(tramos)

export function situarCamara(cam, f) {
  const s = dirigir(cam, f, tramos)
  // Micro-temblor sutil al serruchar (F000-F045)
  if (f <= 45) {
    cam.position.y += 0.004 * Math.sin(f * 1.9)
    cam.updateMatrixWorld()
  }
  // Vibracion al pasar la locomotora #7 (F095-F112)
  if (f >= 95 && f <= 112) {
    const env = Math.sin(((f - 95) / 17) * Math.PI)
    cam.position.x += 0.012 * env * Math.sin(f * 3.1)
    cam.position.y += 0.010 * env * Math.cos(f * 2.7)
    cam.updateMatrixWorld()
  }
  return s
}
