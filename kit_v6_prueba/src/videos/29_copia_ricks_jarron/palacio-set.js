// Salon del Trono Imperial (copia exacta 1:1 de los primeros 10 s de VS1Z_Q-Klt8.mp4).
// Eje central en X = 0: jarron sismoscopio al frente (Z = 0.35), alfombra azul real con
// borde carmesi y dorado, grada de 3 escalones, trono dorado con dosel carmesi y roseton.
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const {sin, cos, PI} = Math

function makeDragonTextures(ctex) {
  const color = ctex('dragon_escamas_col', 512, 512, (g, r) => {
    g.fillStyle = '#927028'
    g.fillRect(0, 0, 512, 512)
    const rows = 20, cols = 16, rw = 512 / cols, rh = 512 / rows
    for (let y = -1; y <= rows; y++) {
      for (let x = -1; x <= cols; x++) {
        const cx = (x + (y % 2) * 0.5) * rw + rw * 0.5
        const cy = y * rh + rh * 0.5
        const grad = g.createRadialGradient(cx, cy - rh * 0.15, 2, cx, cy, rw * 0.72)
        const v = (r() - 0.5) * 14
        grad.addColorStop(0, `rgb(${Math.min(255, 238 + v)},${Math.min(255, 212 + v)},${Math.min(255, 132 + v)})`)
        grad.addColorStop(0.58, `rgb(${202 + v},${166 + v},${76 + v * 0.5})`)
        grad.addColorStop(1, `rgb(${112 + v * 0.5},${84 + v * 0.5},${30})`)
        g.fillStyle = grad
        g.beginPath()
        g.arc(cx, cy, rw * 0.62, 0, PI * 2)
        g.fill()
        g.strokeStyle = 'rgba(78,56,20,0.62)'
        g.lineWidth = 2.0
        g.beginPath()
        g.arc(cx, cy, rw * 0.60, 0.12 * PI, 0.88 * PI)
        g.stroke()
      }
    }
  })
  const bump = ctex('dragon_escamas_bump', 512, 512, (g) => {
    g.fillStyle = '#303030'
    g.fillRect(0, 0, 512, 512)
    const rows = 20, cols = 16, rw = 512 / cols, rh = 512 / rows
    for (let y = -1; y <= rows; y++) {
      for (let x = -1; x <= cols; x++) {
        const cx = (x + (y % 2) * 0.5) * rw + rw * 0.5
        const cy = y * rh + rh * 0.5
        const grad = g.createRadialGradient(cx, cy - rh * 0.15, 2, cx, cy, rw * 0.66)
        grad.addColorStop(0, '#f2f2f2')
        grad.addColorStop(0.68, '#a0a0a0')
        grad.addColorStop(1, '#1e1e1e')
        g.fillStyle = grad
        g.beginPath()
        g.arc(cx, cy, rw * 0.60, 0, PI * 2)
        g.fill()
      }
    }
  })
  return {color, bump}
}

function makeCarpetTexture(ctex) {
  return ctex('alfombra_imperial', 512, 1024, (g) => {
    // Fondo azul real imperial (tono filmico moderado para igualar S~33% del original)
    g.fillStyle = '#334e78'
    g.fillRect(0, 0, 512, 1024)
    // Sutil trama textil
    for (let y = 0; y < 1024; y += 8) {
      g.fillStyle = y % 16 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.035)'
      g.fillRect(0, y, 512, 4)
    }
    // Franjas laterales carmesi con filetes dorados
    const drawBorder = (x0, w) => {
      g.fillStyle = '#7e3b48'
      g.fillRect(x0, 0, w, 1024)
      g.fillStyle = '#c8a662'
      g.fillRect(x0 + 4, 0, 6, 1024)
      g.fillRect(x0 + w - 10, 0, 6, 1024)
      g.strokeStyle = '#d4b878'
      g.lineWidth = 3.5
      for (let y = 16; y < 1024; y += 44) {
        const cx = x0 + w / 2
        g.beginPath()
        g.moveTo(cx, y - 14)
        g.lineTo(cx + w * 0.28, y)
        g.lineTo(cx, y + 14)
        g.lineTo(cx - w * 0.28, y)
        g.closePath()
        g.stroke()
      }
    }
    drawBorder(12, 74)
    drawBorder(512 - 86, 74)
    // Linea dorada interior
    g.fillStyle = '#c2a05e'
    g.fillRect(104, 0, 5, 1024)
    g.fillRect(403, 0, 5, 1024)
    // Rombos centrales ornamentales
    for (let y = 64; y < 1024; y += 160) {
      g.save()
      g.translate(256, y)
      g.strokeStyle = '#c9a864'
      g.lineWidth = 4
      g.fillStyle = '#3b5a8a'
      g.beginPath()
      g.moveTo(0, -52); g.lineTo(66, 0); g.lineTo(0, 52); g.lineTo(-66, 0)
      g.closePath()
      g.fill(); g.stroke()
      g.fillStyle = '#8b404e'
      g.beginPath()
      g.moveTo(0, -24); g.lineTo(30, 0); g.lineTo(0, 24); g.lineTo(-30, 0)
      g.closePath()
      g.fill(); g.stroke()
      g.fillStyle = '#dec482'
      g.beginPath(); g.arc(0, 0, 8, 0, PI * 2); g.fill()
      g.restore()
    }
  })
}

function makeDamaskTexture(ctex) {
  return ctex('dosel_damasco', 512, 512, (g) => {
    const grad = g.createLinearGradient(0, 0, 512, 0)
    grad.addColorStop(0, '#6c343f')
    grad.addColorStop(0.25, '#864350')
    grad.addColorStop(0.5, '#7c3b47')
    grad.addColorStop(0.75, '#864350')
    grad.addColorStop(1, '#6c343f')
    g.fillStyle = grad
    g.fillRect(0, 0, 512, 512)
    // Flor de lis dorada repetida
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const cx = (c + (r % 2) * 0.5) * 86 + 10
        const cy = r * 86 + 38
        g.save()
        g.translate(cx, cy)
        g.fillStyle = 'rgba(210,178,104,0.52)'
        g.beginPath(); g.ellipse(0, -10, 5, 13, 0, 0, PI * 2); g.fill()
        g.beginPath(); g.ellipse(-9, -4, 4, 10, -0.55, 0, PI * 2); g.fill()
        g.beginPath(); g.ellipse(9, -4, 4, 10, 0.55, 0, PI * 2); g.fill()
        g.fillRect(-9, 3, 18, 4)
        g.beginPath(); g.moveTo(-4, 7); g.lineTo(4, 7); g.lineTo(0, 15); g.closePath(); g.fill()
        g.restore()
      }
    }
  })
}

function makeTuftedTexture(ctex) {
  return ctex('trono_capitone', 512, 512, (g) => {
    g.fillStyle = '#924150'
    g.fillRect(0, 0, 512, 512)
    const step = 64
    for (let y = -step; y <= 512 + step; y += step) {
      for (let x = -step; x <= 512 + step; x += step) {
        const cx = x + ((y / step) & 1) * (step / 2)
        const rg = g.createRadialGradient(cx, y - 6, 4, cx, y, step * 0.55)
        rg.addColorStop(0, '#aa5162')
        rg.addColorStop(0.75, '#863a48')
        rg.addColorStop(1, '#612833')
        g.fillStyle = rg
        g.beginPath()
        g.moveTo(cx, y - step / 2); g.lineTo(cx + step / 2, y)
        g.lineTo(cx, y + step / 2); g.lineTo(cx - step / 2, y)
        g.closePath()
        g.fill()
        g.strokeStyle = 'rgba(68,26,34,0.52)'
        g.lineWidth = 2.5
        g.stroke()
        g.fillStyle = '#d4b46e'
        g.beginPath(); g.arc(cx, y - step / 2, 4.5, 0, PI * 2); g.fill()
      }
    }
  })
}

function makeCrestTexture(ctex) {
  return ctex('escudo_trono', 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256)
    g.fillStyle = '#d8a638'
    g.beginPath()
    g.moveTo(40, 24); g.lineTo(216, 24); g.lineTo(208, 138)
    g.quadraticCurveTo(192, 204, 128, 236)
    g.quadraticCurveTo(64, 204, 48, 138)
    g.closePath(); g.fill()
    g.fillStyle = '#2055a8'
    g.beginPath()
    g.moveTo(56, 40); g.lineTo(200, 40); g.lineTo(193, 134)
    g.quadraticCurveTo(180, 190, 128, 218)
    g.quadraticCurveTo(76, 190, 63, 134)
    g.closePath(); g.fill()
    // Emblema dorado estilizado (dragon/leon heráldico)
    g.fillStyle = '#f2c95c'
    g.beginPath()
    g.arc(128, 92, 24, 0, PI * 2); g.fill()
    g.beginPath()
    g.moveTo(92, 168); g.quadraticCurveTo(88, 118, 128, 112)
    g.quadraticCurveTo(168, 118, 164, 168)
    g.lineTo(146, 186); g.lineTo(128, 154); g.lineTo(110, 186)
    g.closePath(); g.fill()
    g.strokeStyle = '#f8df88'; g.lineWidth = 6
    g.beginPath(); g.arc(128, 120, 44, -2.5, -0.6); g.stroke()
  })
}

function makeRoseWindowTexture(ctex) {
  return ctex('roseton_palacio', 512, 512, (g) => {
    g.clearRect(0, 0, 512, 512)
    const cx = 256, cy = 256, R = 236
    // Fondo de borde piedra oscura
    g.fillStyle = '#534d58'
    g.beginPath(); g.arc(cx, cy, R + 12, 0, PI * 2); g.fill()
    const cols = ['#d89e3c', '#3c6ca8', '#a83c48', '#e8be58', '#4d82be', '#b84e42']
    const n = 12
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * PI * 2, a1 = ((i + 1) / n) * PI * 2, am = (a0 + a1) / 2
      g.fillStyle = cols[i % cols.length]
      g.beginPath()
      g.moveTo(cx, cy)
      g.arc(cx, cy, R - 10, a0, a1)
      g.closePath(); g.fill()
      // Petalo claro interior
      g.fillStyle = i % 2 ? '#f4d986' : '#8ec2ec'
      g.beginPath()
      g.arc(cx + cos(am) * 150, cy + sin(am) * 150, 34, 0, PI * 2)
      g.fill()
      g.strokeStyle = '#3d3742'; g.lineWidth = 8
      g.stroke()
      // Radio de plomo
      g.beginPath()
      g.moveTo(cx, cy)
      g.lineTo(cx + cos(a0) * R, cy + sin(a0) * R)
      g.stroke()
    }
    // Anillos concentricos
    for (const rr of [92, 198, R - 6]) {
      g.strokeStyle = '#3d3742'; g.lineWidth = rr === R - 6 ? 16 : 9
      g.beginPath(); g.arc(cx, cy, rr, 0, PI * 2); g.stroke()
    }
    // Medallon solar central
    g.fillStyle = '#f2be4c'
    g.beginPath(); g.arc(cx, cy, 78, 0, PI * 2); g.fill()
    g.fillStyle = '#356099'
    g.beginPath(); g.arc(cx, cy, 42, 0, PI * 2); g.fill()
    g.fillStyle = '#fae196'
    g.beginPath(); g.arc(cx, cy, 18, 0, PI * 2); g.fill()
  })
}

function makeJarTexture(ctex) {
  return ctex('jarron_piedra_bronce', 1024, 512, (g, r) => {
    const grad = g.createLinearGradient(0, 0, 0, 512)
    grad.addColorStop(0, '#99a0ac')
    grad.addColorStop(0.28, '#8a919d')
    grad.addColorStop(0.75, '#7e8591')
    grad.addColorStop(1, '#717884')
    g.fillStyle = grad
    g.fillRect(0, 0, 1024, 512)
    // Suave moteado artesanal de bronce/piedra satinada
    for (let i = 0; i < 420; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,255,255,0.032)' : 'rgba(28,32,44,0.038)'
      g.beginPath()
      g.ellipse(r() * 1024, r() * 512, 18 + r() * 52, 8 + r() * 24, r() * PI, 0, PI * 2)
      g.fill()
    }
    // Finas bandas grabadas discretas en hombro y base
    g.strokeStyle = 'rgba(54,60,72,0.42)'
    g.lineWidth = 4
    for (const y of [96, 114, 412, 428]) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke()
    }
    g.strokeStyle = 'rgba(220,228,240,0.22)'
    g.lineWidth = 2
    for (const y of [100, 118, 416, 432]) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke()
    }
  })
}

function makeBannerTexture(ctex) {
  return ctex('estandarte_imperial', 256, 512, (g) => {
    g.fillStyle = '#7e1c2e'
    g.fillRect(0, 0, 256, 512)
    g.strokeStyle = '#d9a83e'; g.lineWidth = 14
    g.strokeRect(18, 18, 220, 466)
    g.fillStyle = '#e5b84b'
    g.beginPath(); g.arc(128, 210, 56, 0, PI * 2); g.fill()
    g.fillStyle = '#7e1c2e'
    g.beginPath(); g.arc(128, 210, 38, 0, PI * 2); g.fill()
    g.fillStyle = '#f2cc68'
    g.beginPath()
    g.moveTo(128, 178); g.lineTo(154, 210); g.lineTo(128, 242); g.lineTo(102, 210)
    g.closePath(); g.fill()
    g.fillRect(122, 286, 12, 92)
    g.beginPath(); g.moveTo(92, 378); g.lineTo(164, 378); g.lineTo(128, 418); g.closePath(); g.fill()
  })
}

// Construye una cabeza de dragon imperial dorado esculpida orientada hacia +Z local.
function buildDragonHead(T, shape, goldScaleMat, goldTrimMat, mouthMat, ivoryMat, eyeMat, bronzeBallMat) {
  const g = new T.Group()
  // Medallon circular de montaje sobre la pared del jarron
  const mount = shape(new T.CylinderGeometry(0.115, 0.135, 0.04, 18), goldTrimMat, 0, 0, 0.01, g)
  mount.rotation.x = PI / 2
  const mountRing = shape(new T.TorusGeometry(0.105, 0.018, 8, 20), goldTrimMat, 0, 0, 0.025, g)
  mountRing.castShadow = true

  // Cuello curvado en S (sale hacia +Z, sube ligeramente y se inclina levemente hacia abajo)
  const neckCurve = new T.CatmullRomCurve3([
    new T.Vector3(0, -0.02, 0.02),
    new T.Vector3(0, 0.04, 0.11),
    new T.Vector3(0, 0.08, 0.21),
    new T.Vector3(0, 0.05, 0.29),
  ])
  const neck = shape(new T.TubeGeometry(neckCurve, 14, 0.072, 12, false), goldScaleMat, 0, 0, 0, g)
  neck.scale.set(0.92, 1.06, 1)

  // Cresta dorsal de puas a lo largo del cuello y craneo
  for (let i = 0; i < 6; i++) {
    const t = i / 5
    const pt = neckCurve.getPoint(t)
    const spike = shape(new T.ConeGeometry(0.018 - t * 0.004, 0.068 + (i === 3 ? 0.018 : 0), 6), goldTrimMat,
      0, pt.y + 0.088, pt.z - 0.008, g)
    spike.rotation.x = -0.52 - t * 0.12
  }

  // Cabeza principal anclada al extremo del cuello
  const head = new T.Group()
  head.position.set(0, 0.045, 0.285)
  head.rotation.x = 0.20 // ligera inclinacion hacia abajo mirando a la rana
  g.add(head)

  // Craneo posterior
  const skull = shape(new T.SphereGeometry(0.095, 16, 14), goldScaleMat, 0, 0.032, 0.01, head)
  skull.scale.set(1.06, 0.90, 1.18)

  // Hocico superior alargado y esculpido (silueta mas estilizada en primer plano)
  const snout = shape(new RoundedBoxGeometry(0.106, 0.068, 0.215, 3, 0.028), goldScaleMat, 0, 0.022, 0.148, head)
  snout.rotation.x = 0.07
  const bridge = shape(new T.CylinderGeometry(0.030, 0.052, 0.20, 12), goldScaleMat, 0, 0.046, 0.138, head)
  bridge.rotation.x = PI / 2 + 0.09
  bridge.scale.set(1.02, 1, 0.68)

  // Punta del hocico y fosas nasales esculpidas
  const nose = shape(new T.SphereGeometry(0.048, 14, 12), goldScaleMat, 0, 0.016, 0.246, head)
  nose.scale.set(1.05, 0.74, 0.92)
  for (const s of [-1, 1]) {
    const nostrilBump = shape(new T.SphereGeometry(0.020, 10, 10), goldTrimMat, s * 0.030, 0.034, 0.232, head)
    nostrilBump.scale.set(0.92, 0.78, 1.15)
    shape(new T.SphereGeometry(0.009, 8, 8), mouthMat, s * 0.032, 0.032, 0.248, head)
    // Cejas fuertes y pomulos estilizados
    const brow = shape(new RoundedBoxGeometry(0.044, 0.022, 0.088, 2, 0.009), goldTrimMat, s * 0.060, 0.074, 0.058, head)
    brow.rotation.set(0.18, s * 0.18, -s * 0.34)
    const cheek = shape(new T.SphereGeometry(0.038, 10, 10), goldScaleMat, s * 0.064, 0.002, 0.045, head)
    cheek.scale.set(0.68, 0.62, 1.38)
    // Ojo hundido con pupila oscura
    shape(new T.SphereGeometry(0.020, 10, 10), eyeMat, s * 0.068, 0.050, 0.068, head)
    shape(new T.SphereGeometry(0.010, 8, 8), mouthMat, s * 0.078, 0.050, 0.080, head)
    // Cuerno largo curvado hacia atras
    const hornCurve = new T.CatmullRomCurve3([
      new T.Vector3(s * 0.058, 0.082, -0.005),
      new T.Vector3(s * 0.098, 0.132, -0.085),
      new T.Vector3(s * 0.118, 0.158, -0.178),
    ])
    shape(new T.TubeGeometry(hornCurve, 10, 0.016, 8, false), goldTrimMat, 0, 0, 0, head)
    const hornTip = shape(new T.ConeGeometry(0.016, 0.055, 8), goldTrimMat, s * 0.122, 0.164, -0.200, head)
    hornTip.rotation.set(-1.35, 0, -s * 0.18)
    // Aleta/melena lateral en la mejilla
    const fin = shape(new T.ConeGeometry(0.024, 0.105, 6), goldTrimMat, s * 0.095, 0.008, -0.055, head)
    fin.rotation.set(-1.42, 0, -s * 0.35)
  }

  // Paladar oscuro interior
  const palate = shape(new T.BoxGeometry(0.094, 0.036, 0.175), mouthMat, 0, -0.012, 0.135, head)
  palate.castShadow = false
  const throat = shape(new T.SphereGeometry(0.066, 12, 10), mouthMat, 0, -0.022, 0.048, head)
  throat.castShadow = false

  // Colmillos superiores
  for (const [s, z, h] of [[-1, 0.215, 0.040], [1, 0.215, 0.040], [-1, 0.165, 0.028], [1, 0.165, 0.028], [-1, 0.120, 0.022], [1, 0.120, 0.022]]) {
    const f = shape(new T.ConeGeometry(0.009, h, 6), ivoryMat, s * 0.040, -0.026, z, head)
    f.rotation.x = PI
  }

  // Mandibula inferior articulada (pivota para abrir y sujetar la esfera)
  const jaw = new T.Group()
  jaw.position.set(0, -0.022, 0.035)
  jaw.rotation.x = 0.56 // abierta hacia abajo
  head.add(jaw)

  shape(new RoundedBoxGeometry(0.098, 0.044, 0.190, 2, 0.018), goldScaleMat, 0, -0.022, 0.105, jaw)
  const innerJaw = shape(new T.BoxGeometry(0.078, 0.022, 0.165), mouthMat, 0, -0.004, 0.100, jaw)
  innerJaw.castShadow = false
  // Colmillos inferiores
  for (const [s, z, h] of [[-1, 0.175, 0.032], [1, 0.175, 0.032], [-1, 0.130, 0.022], [1, 0.130, 0.022], [-1, 0.088, 0.018], [1, 0.088, 0.018]]) {
    shape(new T.ConeGeometry(0.008, h, 6), ivoryMat, s * 0.034, 0.010, z, jaw)
  }

  // Ancla de la esfera de bronce dentro de las fauces
  const ballAnchor = new T.Object3D()
  ballAnchor.position.set(0, -0.056, 0.212)
  head.add(ballAnchor)

  const ball = shape(new T.SphereGeometry(0.052, 22, 18), bronzeBallMat, 0, 0, 0, head)
  ball.position.copy(ballAnchor.position)

  return {group: g, head, jaw, ball, ballAnchor, ballRadius: 0.052}
}

// Construye una rana de piedra con la boca abierta mirando hacia arriba.
function buildStoneFrog(T, shape, frogMat, frogDarkMat, mouthMat, eyeWhiteMat) {
  const g = new T.Group()
  // Cuerpo regordete
  const body = shape(new T.SphereGeometry(0.145, 16, 14), frogMat, 0, 0.125, -0.02, g)
  body.scale.set(1.08, 0.86, 1.18)
  // Patas traseras dobladas
  for (const s of [-1, 1]) {
    const thigh = shape(new T.SphereGeometry(0.092, 12, 10), frogDarkMat, s * 0.132, 0.085, -0.08, g)
    thigh.scale.set(0.75, 0.82, 1.12)
    thigh.rotation.y = s * 0.28
    const foot = shape(new RoundedBoxGeometry(0.075, 0.028, 0.105, 2, 0.010), frogDarkMat, s * 0.155, 0.014, -0.01, g)
    foot.rotation.y = s * 0.35
    // Patas delanteras apoyadas en el suelo
    const arm = shape(new T.CylinderGeometry(0.028, 0.032, 0.14, 10), frogDarkMat, s * 0.102, 0.075, 0.10, g)
    arm.rotation.set(0.22, 0, s * 0.22)
    shape(new RoundedBoxGeometry(0.068, 0.024, 0.082, 2, 0.008), frogDarkMat, s * 0.122, 0.012, 0.135, g)
  }
  // Cabeza inclinada hacia arriba con boca muy abierta
  const head = new T.Group()
  head.position.set(0, 0.225, 0.065)
  head.rotation.x = -0.52
  g.add(head)
  const jawLow = shape(new T.SphereGeometry(0.118, 16, 12), frogMat, 0, -0.028, 0.02, head)
  jawLow.scale.set(1.12, 0.62, 1.06)
  const jawUp = shape(new T.SphereGeometry(0.112, 16, 12), frogMat, 0, 0.062, -0.022, head)
  jawUp.scale.set(1.06, 0.56, 0.96)
  // Cavidad bucal abierta orientada hacia arriba
  const cavity = shape(new T.SphereGeometry(0.086, 14, 12), mouthMat, 0, 0.015, 0.042, head)
  cavity.scale.set(0.98, 0.72, 0.95)
  // Ojos saltones en lo alto
  for (const s of [-1, 1]) {
    shape(new T.SphereGeometry(0.042, 12, 10), frogMat, s * 0.072, 0.112, -0.028, head)
    shape(new T.SphereGeometry(0.028, 10, 10), eyeWhiteMat, s * 0.078, 0.116, 0.002, head)
    shape(new T.SphereGeometry(0.014, 8, 8), mouthMat, s * 0.082, 0.118, 0.022, head)
  }
  const mouthAnchor = new T.Object3D()
  mouthAnchor.position.set(0, 0.045, 0.085)
  head.add(mouthAnchor)
  return {group: g, mouthAnchor}
}

export function montarPalacio({T, scene, put, shape, block, dot, ctex, rep, plane, cyl, wallMat, goldMat, glow}) {
  // Lotes instanciados para molduras y bloques repetidos (rapidez en SwiftShader)
  const lotes = new Map()
  const cubo = new T.BoxGeometry()
  const mate = new T.MeshLambertMaterial()
  const claro = new T.MeshBasicMaterial()
  const dummy = new T.Object3D()
  function inst(geo, mat, col, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const key = geo.uuid + mat.uuid
    if (!lotes.has(key)) lotes.set(key, {geo, mat, lista: []})
    dummy.position.set(x, y, z)
    dummy.rotation.set(rx, ry, rz)
    dummy.scale.set(w, h, d)
    dummy.updateMatrix()
    lotes.get(key).lista.push([dummy.matrix.clone(), new T.Color(col)])
  }
  const b = (...a) => inst(cubo, mate, ...a)
  const ext = (...a) => inst(cubo, claro, ...a)

  const stoneTrim = new T.MeshStandardMaterial({color: 0xa099a2, roughness: 0.78, metalness: 0.05})
  const stoneDark = new T.MeshStandardMaterial({color: 0x7d7782, roughness: 0.84, metalness: 0.06})
  const goldTrim = new T.MeshStandardMaterial({color: 0xd6b45e, roughness: 0.32, metalness: 0.62, emissive: 0x3b2c10, emissiveIntensity: 0.14})
  const crimsonMat = new T.MeshStandardMaterial({color: 0x823e4b, roughness: 0.74, metalness: 0.04})
  const bronzeDark = new T.MeshStandardMaterial({color: 0x624d39, roughness: 0.44, metalness: 0.62})

  // 1) Domo de cielo exterior diurno calido-grisaceo (sin niebla) + horizonte exterior
  const skyTex = ctex('cielo_palacio', 32, 512, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 512)
    grad.addColorStop(0.0, '#7c8ea8')
    grad.addColorStop(0.36, '#b8b6be')
    grad.addColorStop(0.56, '#f0d8a8')
    grad.addColorStop(0.74, '#f8e6bd')
    grad.addColorStop(1.0, '#c8b89a')
    g.fillStyle = grad
    g.fillRect(0, 0, 32, 512)
  })
  const dome = shape(new T.SphereGeometry(34, 28, 20), new T.MeshBasicMaterial({map: skyTex, side: T.BackSide, fog: false}), 0, 1, 0)
  dome.castShadow = dome.receiveShadow = false
  // Muros exteriores lejanos visibles tras las ventanas abiertas
  for (let i = 0; i < 6; i++) {
    const z = -9 + i * 3.8
    ext(0xc9b99e, -11.5, 2.2, z, 2.4, 6.2, 3.2)
    ext(0xb09f88, -11.5, 5.4, z, 2.7, 0.35, 3.5)
    ext(0xc9b99e, 11.5, 2.2, z, 2.4, 6.2, 3.2)
  }
  for (const x of [-5.8, -3.6, 3.6, 5.8]) {
    ext(0xd2c3a8, x, 2.8, -12.5, 2.0, 6.8, 2.2)
  }

  // 2) Paredes del salon con huecos reales para ventanales altos con parteluces
  const backWall = block(wallMat, 0, 3.8, -6.45, 5.6, 7.6, 0.30)
  // Laterales de la pared trasera (con ventanas abiertas en X = +-4.15, Y = 1.6..5.4)
  for (const s of [-1, 1]) {
    block(wallMat, s * 4.15, 0.80, -6.45, 2.7, 1.60, 0.30)
    block(wallMat, s * 4.15, 6.50, -6.45, 2.7, 2.20, 0.30)
    block(wallMat, s * 5.20, 3.80, -6.45, 0.7, 7.60, 0.30)
    // Parteluces de la ventana trasera
    for (const dx of [-0.52, 0, 0.52]) b(0xd5c8b6, s * 4.15 + dx, 3.50, -6.40, 0.075, 3.80, 0.14)
    for (const yy of [2.35, 3.20, 4.05, 4.90]) b(0xd5c8b6, s * 4.15, yy, -6.40, 2.15, 0.075, 0.14)
    b(0x8c848e, s * 4.15, 1.62, -6.28, 2.35, 0.14, 0.42)
  }
  // Paredes izquierda y derecha (X = +-5.35) con 3 ventanales altos abiertos
  for (const s of [-1, 1]) {
    const wx = s * 5.35
    block(wallMat, wx, 0.75, 0.0, 0.30, 1.50, 13.2)
    block(wallMat, wx, 6.55, 0.0, 0.30, 2.10, 13.2)
    for (const pz of [-5.4, -2.55, 0.05, 2.65, 5.45]) {
      block(wallMat, wx, 3.50, pz, 0.30, 4.00, 1.05)
    }
    for (const wz of [-3.95, -1.25, 1.35, 4.05]) {
      for (const dz of [-0.42, 0, 0.42]) b(0xd8ccb8, wx - s * 0.02, 3.50, wz + dz, 0.14, 4.00, 0.075)
      for (const yy of [2.25, 3.10, 3.95, 4.80]) b(0xd8ccb8, wx - s * 0.02, yy, wz, 0.14, 0.075, 1.62)
      b(0x8c848e, wx - s * 0.16, 1.52, wz, 0.44, 0.14, 1.78)
    }
  }
  // Pared frontal detras de camara (evita fugas en reflejos)
  block(wallMat, 0, 3.8, 6.6, 11.2, 7.6, 0.30)
  // Techo alto (castShadow = false para no bloquear la luz direccional superior)
  const ceil = block(stoneDark, 0, 7.65, 0.0, 11.4, 0.28, 13.4)
  ceil.castShadow = false
  for (const z of [-4.8, -2.4, 0.0, 2.4, 4.8]) {
    const beamM = block(stoneDark, 0, 7.30, z, 10.6, 0.36, 0.36)
    beamM.castShadow = false
  }

  // 3) Columnata de piedra con basas, capiteles y arcos de medio punto
  function addPillar(x, z, r = 0.34, h = 4.6) {
    shape(cyl, stoneTrim, x, h / 2, z).scale.set(r, h, r)
    b(0x7c7682, x, 0.22, z, r * 2.55, 0.44, r * 2.55)
    b(0x948d98, x, 0.48, z, r * 2.25, 0.12, r * 2.25)
    b(0x7c7682, x, h + 0.14, z, r * 2.65, 0.28, r * 2.65)
    b(0xa29ba6, x, h - 0.06, z, r * 2.25, 0.14, r * 2.25)
    // Anillo decorativo a media altura
    shape(new T.TorusGeometry(r * 1.04, 0.032, 8, 18), stoneDark, x, 2.15, z).rotation.x = PI / 2
  }
  for (const s of [-1, 1]) {
    for (const z of [-5.25, -2.55, 0.05, 2.65]) {
      addPillar(s * 3.85, z, 0.34, 4.55)
    }
    // Arcos conectando columnas laterales
    for (const z of [-3.90, -1.25, 1.35]) {
      const arch = shape(new T.TorusGeometry(1.30, 0.17, 10, 22, PI), stoneTrim, s * 3.85, 4.65, z)
      arch.rotation.y = PI / 2
      arch.castShadow = false
    }
    // Columnas interiores flanqueando el dosel del trono
    addPillar(s * 2.18, -5.85, 0.30, 4.70)
    // Estandartes carmesi en la pared trasera lateral
    const bannerMat = new T.MeshStandardMaterial({map: makeBannerTexture(ctex), roughness: 0.72, side: T.DoubleSide})
    const ban = shape(plane, bannerMat, s * 3.05, 3.05, -6.18)
    ban.scale.set(0.92, 1.95, 1)
    shape(cyl, goldTrim, s * 3.05, 4.05, -6.15).rotation.z = PI / 2
    scene.children[scene.children.length - 1].scale.set(0.03, 1.12, 0.03)
  }
  // Gran arco central sobre el dosel del trono
  const mainArch = shape(new T.TorusGeometry(2.18, 0.19, 10, 28, PI), stoneTrim, 0, 4.75, -5.85)
  mainArch.castShadow = false

  // Cornisa horizontal trasera
  b(0x7c7582, 0, 4.86, -6.18, 10.8, 0.24, 0.42)

  // 4) Roseton circular de vitral arriba del trono (CircleGeometry + alphaTest para sin esquinas negras)
  const roseTex = makeRoseWindowTexture(ctex)
  const roseMat = new T.MeshStandardMaterial({
    map: roseTex, emissiveMap: roseTex, emissive: 0xffe4b5, emissiveIntensity: 0.58,
    roughness: 0.4, transparent: true, alphaTest: 0.4, side: T.DoubleSide,
  })
  const rose = shape(new T.CircleGeometry(1.02, 36), roseMat, 0, 5.75, -6.22)
  rose.castShadow = false
  rose.name = 'rosetonVitral'
  shape(new T.TorusGeometry(1.02, 0.085, 10, 32), stoneDark, 0, 5.75, -6.18)
  glow(0, 5.75, -6.05, 0xffd280, 2.8, 0.18)

  // 5) Alfombra azul real imperial + grada de 3 escalones del trono
  const carpetTex = makeCarpetTexture(ctex)
  const carpetRunnerMat = new T.MeshStandardMaterial({map: rep(carpetTex, 1, 2.8), roughness: 0.86, metalness: 0.02})
  const runner = shape(plane, carpetRunnerMat, 0, 0.009, 0.90)
  runner.rotation.x = -PI / 2
  runner.scale.set(2.35, 8.8, 1)
  runner.receiveShadow = true
  runner.castShadow = false

  // 3 escalones de piedra + plataforma del estrado (altura total Y = 0.45)
  for (let i = 0; i < 3; i++) {
    const h = 0.15 * (i + 1)
    const zFront = -3.45 - i * 0.28
    const depth = 3.0 - i * 0.28
    const w = 4.5 - i * 0.26
    block(stoneTrim, 0, h / 2, zFront - depth / 2, w, h, depth)
    // Tira de alfombra sobre cada huella y contrahuella
    const tread = shape(plane, new T.MeshStandardMaterial({map: rep(carpetTex, 1, 0.16), roughness: 0.86}), 0, h + 0.006, zFront - 0.14)
    tread.rotation.x = -PI / 2
    tread.scale.set(2.15, 0.28, 1)
    tread.castShadow = false
    const riser = shape(plane, new T.MeshStandardMaterial({map: rep(carpetTex, 1, 0.10), roughness: 0.86}), 0, h - 0.075, zFront + 0.006)
    riser.scale.set(2.15, 0.15, 1)
    riser.castShadow = false
  }
  const daisCarpet = shape(plane, new T.MeshStandardMaterial({map: rep(carpetTex, 1.35, 0.85), roughness: 0.86}), 0, 0.458, -5.22)
  daisCarpet.rotation.x = -PI / 2
  daisCarpet.scale.set(3.45, 2.05, 1)
  daisCarpet.castShadow = false
  const DAIS_Y = 0.45

  // 6) Dosel carmesi con flor de lis, cortinajes recogidos y trono dorado con escudo azul
  const damaskTex = makeDamaskTexture(ctex)
  const backdrop = shape(plane, new T.MeshStandardMaterial({map: rep(damaskTex, 1.4, 2.0), roughness: 0.78}), 0, 2.65, -6.10)
  backdrop.scale.set(3.75, 4.45, 1)
  backdrop.castShadow = false
  // Cenefa superior dorada y carmesi
  block(goldTrim, 0, 4.86, -5.75, 4.05, 0.22, 0.56, 0.03)
  block(crimsonMat, 0, 4.62, -5.56, 3.88, 0.28, 0.22, 0.03)
  for (let i = 0; i < 9; i++) {
    const x = -1.68 + i * 0.42
    dot(goldTrim, x, 4.44, -5.45, 0.12, 0.10, 0.08)
  }
  // Cortinajes laterales con recogido dorado
  for (const s of [-1, 1]) {
    const topDrape = shape(new T.CylinderGeometry(0.28, 0.17, 2.35, 14), crimsonMat, s * 1.72, 3.45, -5.58)
    topDrape.scale.set(1.15, 1, 0.65)
    topDrape.rotation.z = s * 0.06
    const botDrape = shape(new T.CylinderGeometry(0.17, 0.30, 1.85, 14), crimsonMat, s * 1.78, 1.42, -5.58)
    botDrape.scale.set(1.15, 1, 0.65)
    botDrape.rotation.z = -s * 0.05
    shape(new T.TorusGeometry(0.18, 0.036, 8, 18), goldTrim, s * 1.74, 2.32, -5.56).rotation.x = PI / 2
    dot(goldTrim, s * 1.60, 2.15, -5.44, 0.055, 0.095, 0.055)
  }

  // Trono dorado imperial (X = 0, Y = DAIS_Y, Z = -5.55)
  const throne = put(new T.Group(), 0, DAIS_Y, -5.58)
  const tuftedMat = new T.MeshStandardMaterial({map: rep(makeTuftedTexture(ctex), 1.4, 2.1), roughness: 0.72})
  // Base y asiento
  block(goldTrim, 0, 0.28, 0.12, 1.28, 0.56, 0.78, 0.04, throne)
  block(tuftedMat, 0, 0.62, 0.14, 1.06, 0.16, 0.66, 0.05, throne)
  // Respaldo alto capitoneado con arco superior
  block(goldTrim, 0, 1.62, -0.18, 1.38, 2.15, 0.20, 0.05, throne)
  block(tuftedMat, 0, 1.62, -0.07, 1.12, 1.92, 0.10, 0.04, throne)
  const archGold = shape(new T.CylinderGeometry(0.69, 0.69, 0.20, 24, 1, false, 0, PI), goldTrim, 0, 2.66, -0.18, throne)
  archGold.rotation.set(PI / 2, PI / 2, 0)
  const archRed = shape(new T.CylinderGeometry(0.56, 0.56, 0.10, 24, 1, false, 0, PI), tuftedMat, 0, 2.66, -0.07, throne)
  archRed.rotation.set(PI / 2, PI / 2, 0)
  // Finial superior y laterales dorados
  dot(goldTrim, 0, 3.46, -0.16, 0.14, 0.22, 0.12, throne)
  for (const s of [-1, 1]) {
    shape(cyl, goldTrim, s * 0.66, 1.55, -0.14, throne).scale.set(0.085, 2.45, 0.085)
    dot(goldTrim, s * 0.66, 2.86, -0.14, 0.12, 0.14, 0.12, throne)
    // Reposabrazos
    block(goldTrim, s * 0.58, 0.88, 0.14, 0.16, 0.12, 0.78, 0.03, throne)
    shape(cyl, goldTrim, s * 0.58, 0.58, 0.44, throne).scale.set(0.065, 0.58, 0.065)
    dot(goldTrim, s * 0.58, 0.92, 0.50, 0.095, 0.095, 0.095, throne)
  }
  // Escudo azul con emblema dorado en lo alto del respaldo
  const crestTex = makeCrestTexture(ctex)
  const crestMat = new T.MeshStandardMaterial({
    map: crestTex, roughness: 0.45, metalness: 0.18, transparent: true, alphaTest: 0.4, side: T.DoubleSide,
  })
  const crest = shape(plane, crestMat, 0, 2.42, 0.015, throne)
  crest.scale.set(0.56, 0.58, 1)
  crest.castShadow = false
  crest.name = 'escudoTrono'

  // 7) Dos candelabros dorados altos de 3 brazos + llamas brillantes
  const flameMeshes = []
  const flameOutMat = new T.MeshStandardMaterial({color: 0xff6b14, emissive: 0xff6b14, emissiveIntensity: 2.35, roughness: 0.4})
  const flameMidMat = new T.MeshStandardMaterial({color: 0xffb824, emissive: 0xffb824, emissiveIntensity: 2.65, roughness: 0.3})
  const flameInMat = new T.MeshStandardMaterial({color: 0xfff5c0, emissive: 0xfff5c0, emissiveIntensity: 2.90, roughness: 0.2})
  const waxMat = new T.MeshStandardMaterial({color: 0xf7edd4, roughness: 0.65})

  function addCandelabra(x, y, z) {
    const c = put(new T.Group(), x, y, z)
    shape(new T.CylinderGeometry(0.10, 0.22, 0.12, 16), goldTrim, 0, 0.06, 0, c)
    shape(cyl, goldTrim, 0, 0.92, 0, c).scale.set(0.036, 1.65, 0.036)
    dot(goldTrim, 0, 0.95, 0, 0.075, 0.075, 0.075, c)
    for (const [dx, dy] of [[-0.24, 1.72], [0, 1.84], [0.24, 1.72]]) {
      if (dx !== 0) {
        const arm = shape(new T.TorusGeometry(0.12, 0.018, 6, 14, PI), goldTrim, dx / 2, 1.68, 0, c)
        arm.rotation.z = PI
      }
      shape(cyl, goldTrim, dx, dy, 0, c).scale.set(0.065, 0.028, 0.065)
      shape(cyl, waxMat, dx, dy + 0.11, 0, c).scale.set(0.026, 0.20, 0.026)
      const fl = shape(new T.ConeGeometry(0.026, 0.095, 8), flameMidMat, dx, dy + 0.26, 0, c)
      fl.castShadow = false
      flameMeshes.push({mesh: fl, baseY: dy + 0.26, phase: x * 3 + dx * 11, amp: 0.16})
    }
    glow(x, y + 2.02, z + 0.05, 0xffbe55, 0.95, 0.34)
  }
  addCandelabra(-1.78, DAIS_Y, -4.85)
  addCandelabra(1.78, DAIS_Y, -4.85)

  // 8) Braseros de bronce con fuego vivo (izquierdo visible en F000 y F048)
  function addBrazier(x, z) {
    const br = put(new T.Group(), x, 0, z)
    // Pedestal de piedra
    shape(new T.CylinderGeometry(0.26, 0.32, 0.42, 14), stoneDark, 0, 0.21, 0, br)
    // Cuenco de bronce torneado
    const pts = [
      new T.Vector2(0.00, 0.42), new T.Vector2(0.14, 0.42),
      new T.Vector2(0.18, 0.62), new T.Vector2(0.38, 0.86),
      new T.Vector2(0.43, 0.94), new T.Vector2(0.37, 0.96),
      new T.Vector2(0.26, 0.84), new T.Vector2(0.00, 0.80),
    ]
    shape(new T.LatheGeometry(pts, 20), bronzeDark, 0, 0, 0, br)
    // 3 patas curvas
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * PI * 2
      const leg = shape(cyl, bronzeDark, cos(a) * 0.20, 0.62, sin(a) * 0.20, br)
      leg.scale.set(0.032, 0.44, 0.032)
      leg.rotation.set(-sin(a) * 0.28, 0, cos(a) * 0.28)
    }
    // Lecho de brasas y lenguas de fuego estilizadas
    const coal = shape(new T.CylinderGeometry(0.34, 0.26, 0.06, 16), flameOutMat, 0, 0.90, 0, br)
    coal.castShadow = false
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2, r = i === 0 ? 0 : 0.14
      const h = i === 0 ? 0.38 : 0.24 + (i % 2) * 0.06
      const w = i === 0 ? 0.11 : 0.075
      const f1 = shape(new T.ConeGeometry(w, h, 10), i === 0 ? flameMidMat : flameOutMat, cos(a) * r, 0.91 + h * 0.42, sin(a) * r, br)
      f1.rotation.z = i === 0 ? 0 : (i % 2 ? 0.14 : -0.14)
      f1.castShadow = false
      flameMeshes.push({mesh: f1, baseY: 0.91 + h * 0.42, baseSX: 1, baseSY: 1, phase: x * 2 + i * 1.4, amp: 0.18})
    }
    const core = shape(new T.ConeGeometry(0.068, 0.24, 10), flameInMat, 0, 1.02, 0, br)
    core.castShadow = false
    flameMeshes.push({mesh: core, baseY: 1.02, baseSX: 1, baseSY: 1, phase: x * 5, amp: 0.22})
    glow(x, 1.22, z, 0xffa638, 2.35, 0.62)
    return br
  }
  addBrazier(-2.22, -1.18)
  addBrazier(2.22, -1.18)

  // 9) Perrito gris dormido con hueso (detalle del fondo izquierdo en F276)
  const dogMat = new T.MeshStandardMaterial({color: 0x868a94, roughness: 0.85})
  const dog = put(new T.Group(), -2.55, 0, -2.85)
  dog.rotation.y = 0.65
  const dBody = shape(new T.SphereGeometry(0.22, 14, 10), dogMat, 0, 0.13, 0, dog)
  dBody.scale.set(1.25, 0.65, 0.95)
  shape(new T.SphereGeometry(0.13, 12, 10), dogMat, 0.22, 0.11, 0.08, dog).scale.set(1.1, 0.78, 0.9)
  const boneMat = new T.MeshStandardMaterial({color: 0xf4eee0, roughness: 0.65})
  block(boneMat, 0.42, 0.035, 0.18, 0.18, 0.035, 0.035, 0.01, dog)
  dot(boneMat, 0.33, 0.035, 0.18, 0.036, 0.036, 0.048, dog)
  dot(boneMat, 0.51, 0.035, 0.18, 0.036, 0.036, 0.048, dog)

  // 10) Pieza central: Jarron sismoscopio gris satinado de Zhang Heng (X = 0, Z = 0.35)
  const jar = put(new T.Group(), 0.0, 0.0, 0.35)
  jar.name = 'jarronSismoscopio'
  const jarProfile = [
    new T.Vector2(0.00, 0.00), new T.Vector2(0.55, 0.00),
    new T.Vector2(0.58, 0.07), new T.Vector2(0.55, 0.13),
    new T.Vector2(0.62, 0.52), new T.Vector2(0.66, 1.04),
    new T.Vector2(0.65, 1.48), new T.Vector2(0.60, 1.66),
    new T.Vector2(0.52, 1.78), new T.Vector2(0.56, 1.82),
    new T.Vector2(0.54, 1.86), new T.Vector2(0.45, 1.95),
    new T.Vector2(0.32, 2.02), new T.Vector2(0.16, 2.06),
    new T.Vector2(0.06, 2.07), new T.Vector2(0.085, 2.11),
    new T.Vector2(0.082, 2.16), new T.Vector2(0.052, 2.195),
    new T.Vector2(0.00, 2.21),
  ]
  const jarMat = new T.MeshStandardMaterial({
    map: makeJarTexture(ctex), roughness: 0.44, metalness: 0.16,
  })
  const jarMesh = shape(new T.LatheGeometry(jarProfile, 48), jarMat, 0, 0, 0, jar)
  jarMesh.name = 'jarronCuerpo'

  // 11) 8 dragones dorados PBR con escamas + 8 bolas de bronce + 8 ranas de piedra
  const {color: dCol, bump: dBump} = makeDragonTextures(ctex)
  const dragonScaleMat = new T.MeshStandardMaterial({
    map: rep(dCol, 2, 2), bumpMap: rep(dBump, 2, 2), bumpScale: 0.018,
    roughness: 0.32, metalness: 0.62, emissive: 0x3b2c10, emissiveIntensity: 0.16,
  })
  const mouthMat = new T.MeshStandardMaterial({color: 0x451c22, roughness: 0.85, metalness: 0.02})
  const ivoryMat = new T.MeshStandardMaterial({color: 0xf7ecd2, roughness: 0.35, metalness: 0.08})
  const eyeMat = new T.MeshStandardMaterial({color: 0xf0c960, emissive: 0x8a5810, emissiveIntensity: 0.45, roughness: 0.2})
  const bronzeBallMat = new T.MeshStandardMaterial({
    color: 0xd49650, roughness: 0.18, metalness: 0.78, emissive: 0x42260c, emissiveIntensity: 0.16,
  })
  const frogMat = new T.MeshStandardMaterial({color: 0x8b868e, roughness: 0.74, metalness: 0.08})
  const frogDarkMat = new T.MeshStandardMaterial({color: 0x736f78, roughness: 0.78, metalness: 0.08})
  const eyeWhiteMat = new T.MeshStandardMaterial({color: 0xe8e4dc, roughness: 0.45})

  // baseAngle = PI - 0.42: Dragon #0 apunta izq-frente en 3/4 limpio; Dragon #1 y #7 quedan despejados en F000
  const baseAngle = PI - 0.42
  const dragons = []
  const frogs = []
  for (let i = 0; i < 8; i++) {
    const a = baseAngle + i * (PI / 4)
    const dx = cos(a), dz = sin(a)
    const d = buildDragonHead(T, shape, dragonScaleMat, goldTrim, mouthMat, ivoryMat, eyeMat, bronzeBallMat)
    d.group.position.set(dx * 0.635, 1.48, dz * 0.635)
    d.group.rotation.y = Math.atan2(dx, dz)
    d.group.scale.setScalar(0.86)
    d.ballRadius = 0.052 * 0.86
    jar.add(d.group)
    dragons.push(d)

    // Rana directamente debajo de las fauces del dragon
    const fr = buildStoneFrog(T, shape, frogMat, frogDarkMat, mouthMat, eyeWhiteMat)
    fr.group.position.set(dx * 1.04, 0.0, dz * 1.04)
    fr.group.rotation.y = Math.atan2(dx, dz)
    fr.group.scale.setScalar(0.88)
    jar.add(fr.group)
    frogs.push(fr)
  }

  // Esfera fantasma punteada dentro de la boca de la Rana #0 (visible en F124-F140 "out,")
  const ghostTex = ctex('bola_fantasma', 128, 128, (g) => {
    g.clearRect(0, 0, 128, 128)
    g.strokeStyle = 'rgba(255,248,220,0.96)'
    g.lineWidth = 8
    g.setLineDash([14, 10])
    g.beginPath(); g.arc(64, 64, 48, 0, PI * 2); g.stroke()
    g.fillStyle = 'rgba(255,226,155,0.28)'
    g.beginPath(); g.arc(64, 64, 44, 0, PI * 2); g.fill()
  })
  const ghostBall = new T.Sprite(new T.SpriteMaterial({map: ghostTex, transparent: true, opacity: 0.0, depthWrite: false}))
  ghostBall.scale.setScalar(0.19)
  ghostBall.name = 'bolaFantasma'
  scene.add(ghostBall)

  // Materializar lotes instanciados
  for (const {geo, mat, lista} of lotes.values()) {
    const mesh = new T.InstancedMesh(geo, mat, lista.length)
    lista.forEach(([mx, col], i) => {
      mesh.setMatrixAt(i, mx)
      mesh.setColorAt(i, col)
    })
    mesh.castShadow = mesh.receiveShadow = mat === mate
    scene.add(mesh)
  }

  jar.updateMatrixWorld(true)
  return {backWall, jar, dragons, frogs, flameMeshes, ghostBall, DAIS_Y, rose, crest}
}
