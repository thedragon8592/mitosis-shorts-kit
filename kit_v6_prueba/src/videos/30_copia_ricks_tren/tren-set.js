// Mundo exterior unificado en plano secuencia (300 cuadros, sin cortes) para la copia 1:1
// de los primeros 10 s de 7xS87iActkU.mp4 (Why Perfect Railroads Don't Work).
// Escala compacta con perspectiva forzada para mantener cada hito visible dentro de camera.far = 80
// (restriccion fija de EdgeShader/DofShader en sen/cartoon/look.js).
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const {sin, cos, PI} = Math

function makeSkyTexture(ctex) {
  return ctex('cielo_canon_nubes', 1024, 512, (g, r) => {
    const grad = g.createLinearGradient(0, 0, 0, 512)
    grad.addColorStop(0.00, '#1f5ec7')
    grad.addColorStop(0.26, '#3b82e6')
    grad.addColorStop(0.46, '#7cb8f8')
    grad.addColorStop(0.54, '#b8dbfc')
    grad.addColorStop(0.62, '#2d63c9')
    grad.addColorStop(1.00, '#10359c')
    g.fillStyle = grad
    g.fillRect(0, 0, 1024, 512)
    // Nubes blancas suaves pintadas cerca del horizonte (cy = 180..262 visibles en tomas horizontales)
    for (let i = 0; i < 84; i++) {
      const cx = r() * 1024
      const cy = 180 + r() * 82
      const rx = 58 + r() * 145
      const ry = 12 + r() * 28
      const rg = g.createRadialGradient(cx, cy, 4, cx, cy, rx)
      rg.addColorStop(0, `rgba(255,253,250,${0.76 + r() * 0.22})`)
      rg.addColorStop(0.55, `rgba(244,249,255,${0.40 + r() * 0.22})`)
      rg.addColorStop(1, 'rgba(244,249,255,0)')
      g.fillStyle = rg
      g.save()
      g.translate(cx, cy)
      g.scale(1, ry / rx)
      g.beginPath(); g.arc(0, 0, rx, 0, PI * 2); g.fill()
      g.restore()
    }
  })
}

function makeStrataTexture(ctex) {
  return ctex('canon_estratos_sol', 512, 512, (g, r) => {
    const pal = ['#e86e28', '#d44226', '#f29538', '#bf2c28', '#eb7f30', '#9f2228', '#f5a84b', '#c93824']
    let y = 0
    while (y < 512) {
      const h = 14 + Math.floor(r() * 34)
      g.fillStyle = pal[Math.floor(r() * pal.length)]
      g.fillRect(0, y, 512, h)
      // Sutil linea ondulada de estrato
      g.fillStyle = r() > 0.5 ? 'rgba(255,220,160,0.16)' : 'rgba(65,12,18,0.18)'
      g.fillRect(0, y, 512, 3)
      y += h
    }
    // Grietas verticales organicas
    for (let i = 0; i < 48; i++) {
      let x = r() * 512, yy = 0
      g.strokeStyle = i % 3 ? 'rgba(72,18,22,0.22)' : 'rgba(255,205,150,0.14)'
      g.lineWidth = 1.5 + r() * 2.5
      g.beginPath(); g.moveTo(x, yy)
      while (yy < 512) {
        yy += 32 + r() * 28
        x += (r() - 0.5) * 14
        g.lineTo(x, yy)
      }
      g.stroke()
    }
  })
}

// Pared vertical del abismo con degradado por altura (estratos rojo-violeta -> azul cobalto profundo)
function makeAbyssWallTexture(ctex, key, sunlit) {
  return ctex(key, 512, 512, (g, r) => {
    const grad = g.createLinearGradient(0, 0, 0, 512)
    if (sunlit) {
      grad.addColorStop(0.00, '#e87842')
      grad.addColorStop(0.18, '#cf524a')
      grad.addColorStop(0.38, '#964272')
      grad.addColorStop(0.62, '#4a52b8')
      grad.addColorStop(0.84, '#2454d0')
      grad.addColorStop(1.00, '#1e4ed4')
    } else {
      grad.addColorStop(0.00, '#864258')
      grad.addColorStop(0.20, '#6e365c')
      grad.addColorStop(0.42, '#503478')
      grad.addColorStop(0.68, '#2848ae')
      grad.addColorStop(1.00, '#1e4ed4')
    }
    g.fillStyle = grad
    g.fillRect(0, 0, 512, 512)
    // Estratos horizontales que se desvanecen al entrar en la neblina azul
    for (let y = 0; y < 380; y += 6 + Math.floor(r() * 14)) {
      const fade = 1 - y / 380
      const h = 2 + Math.floor(r() * 7)
      g.fillStyle = r() > 0.45
        ? `rgba(${sunlit ? '255,175,110' : '185,95,125'},${(0.18 + r() * 0.24) * fade})`
        : `rgba(28,12,42,${(0.20 + r() * 0.22) * fade})`
      g.fillRect(0, y, 512, h)
    }
  })
}

function makeBallastTexture(ctex) {
  return ctex('balasto_piedras', 512, 512, (g, r) => {
    g.fillStyle = '#8b5e4c'
    g.fillRect(0, 0, 512, 512)
    const pal = ['#c47850', '#a69fa4', '#d8a27c', '#765850', '#e0b898', '#8d8c98', '#b85c3a', '#645254']
    for (let i = 0; i < 2200; i++) {
      const x = r() * 512, y = r() * 512
      const rx = 2.5 + r() * 8.5, ry = 2.0 + r() * 6.5
      g.fillStyle = pal[Math.floor(r() * pal.length)]
      g.beginPath(); g.ellipse(x, y, rx, ry, r() * PI, 0, PI * 2); g.fill()
      g.strokeStyle = 'rgba(42,26,28,0.45)'; g.lineWidth = 0.8; g.stroke()
    }
  })
}

function makeDesertTexture(ctex) {
  return ctex('desierto_dorado', 512, 512, (g, r) => {
    g.fillStyle = '#e89d46'
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 650; i++) {
      const x = r() * 512, y = r() * 512
      const rx = 8 + r() * 24, ry = 2 + r() * 6
      g.fillStyle = i % 2 ? 'rgba(255,224,170,0.10)' : 'rgba(175,96,38,0.08)'
      for (const ox of [-512, 0, 512]) {
        g.beginPath(); g.ellipse(x + ox, y, rx, ry, 0, 0, PI * 2); g.fill()
      }
    }
  })
}

function makeLocoBadge(ctex) {
  return ctex('placa_loco_7', 128, 128, (g) => {
    g.clearRect(0, 0, 128, 128)
    g.fillStyle = '#e5a830'
    g.beginPath(); g.arc(64, 64, 58, 0, PI * 2); g.fill()
    g.fillStyle = '#1e1c24'
    g.beginPath(); g.arc(64, 64, 48, 0, PI * 2); g.fill()
    g.fillStyle = '#f8d268'
    g.font = '900 72px Georgia, serif'
    g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText('7', 64, 68)
  })
}

function makeSmokeTex(ctex, key, col) {
  return ctex(key, 128, 128, (g) => {
    g.clearRect(0, 0, 128, 128)
    const rg = g.createRadialGradient(64, 64, 8, 64, 64, 62)
    rg.addColorStop(0, col + 'ee')
    rg.addColorStop(0.55, col + 'bb')
    rg.addColorStop(1, col + '00')
    g.fillStyle = rg
    g.fillRect(0, 0, 128, 128)
  })
}

export function montarCanon({T, scene, put, shape, block, dot, ctex, rep, plane, cyl, cliffMat, glow}) {
  // Lotes instanciados para traviesas, celosias de puentes, postes, cactus y arbustos
  const lotes = new Map()
  const cubo = new T.BoxGeometry()
  const mate = new T.MeshLambertMaterial()
  const acero = new T.MeshStandardMaterial({roughness: 0.44, metalness: 0.48, emissive: 0x202634, emissiveIntensity: 0.35})
  const basico = new T.MeshBasicMaterial()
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
  const st = (...a) => inst(cubo, acero, ...a)

  // helper para colocar una viga entre dos puntos 3D
  const _va = new T.Vector3(), _vb = new T.Vector3(), _vd = new T.Vector3(), _up = new T.Vector3(0, 1, 0), _q = new T.Quaternion(), _e = new T.Euler()
  function strut(mat, col, a, bPt, thick) {
    _va.set(...a); _vb.set(...bPt)
    const len = _va.distanceTo(_vb)
    if (len < 0.01) return
    _vd.subVectors(_vb, _va).normalize()
    _q.setFromUnitVectors(_up, _vd)
    _e.setFromQuaternion(_q)
    inst(cubo, mat, col, (_va.x + _vb.x) * 0.5, (_va.y + _vb.y) * 0.5, (_va.z + _vb.z) * 0.5, thick, len, thick, _e.x, _e.y, _e.z)
  }

  // 1) Domo de cielo azul con nubes (sigue a cam.position cada cuadro; radio 68 < far 80)
  const skyDome = shape(
    new T.SphereGeometry(68, 32, 20),
    new T.MeshBasicMaterial({map: makeSkyTexture(ctex), side: T.BackSide, fog: false}),
    0, 0, 0,
  )
  skyDome.castShadow = skyDome.receiveShadow = false
  skyDome.name = 'domoCielo'

  // 2) Pared superior del canon naranja-rojo (X < 0, patchToon para evidence.light)
  const cliffWall = block(cliffMat, -5.8, 8.2, 19.0, 7.2, 16.8, 74.0)
  cliffWall.name = 'paredCanon'
  cliffWall.castShadow = true
  cliffWall.receiveShadow = true
  // Repisas/salientes horizontales escalonadas (menos bloques rectangulares aislados)
  const strataTex = makeStrataTexture(ctex)
  const strataMat = new T.MeshStandardMaterial({map: rep(strataTex, 12, 1), roughness: 0.88})
  for (const [ry, rx, rh] of [[4.2, -2.55, 1.1], [6.6, -2.75, 1.6], [9.4, -2.95, 2.2], [12.6, -3.15, 2.6]]) {
    const ledge = block(strataMat, rx, ry, 19.0, 1.8, rh, 74.0)
    ledge.castShadow = true
    ledge.receiveShadow = true
  }

  // 3) Portal del tunel en Z = -9.6 con voladizo oscuro que proyecta sombra dramatica en F000
  const tunnelRockMat = new T.MeshStandardMaterial({color: 0x8d2f3c, map: rep(strataTex, 2, 2), roughness: 0.88})
  const tunnelDarkMat = new T.MeshBasicMaterial({color: 0x261e2a})
  block(tunnelRockMat, -3.2, 4.8, -12.2, 4.4, 10.5, 5.4)
  block(tunnelRockMat, 3.2, 4.8, -12.2, 4.4, 10.5, 5.4)
  block(tunnelRockMat, 0.0, 6.8, -12.2, 2.8, 7.6, 5.4)
  // Arco oscuro de entrada al tunel
  const archFrame = shape(new T.TorusGeometry(1.22, 0.22, 10, 22, PI), new T.MeshStandardMaterial({color: 0x483840, roughness: 0.85}), 0, 1.85, -9.55)
  archFrame.castShadow = true
  // Interior oscuro del tunel
  block(tunnelDarkMat, 0, 1.6, -13.4, 2.35, 3.2, 7.2).castShadow = false
  // Voladizo superior que arroja la sombra fria sobre Z = -9.5..-1.5 (F000)
  const overhang = block(tunnelRockMat, 0.2, 5.6, -6.2, 11.5, 1.4, 8.8)
  overhang.castShadow = true
  overhang.receiveShadow = false
  // Pared lateral derecha y contrafuerte del espolon del tunel (evita rendija azul en F000)
  block(tunnelRockMat, 4.2, 3.6, -10.2, 3.6, 12.0, 10.2)
  block(tunnelRockMat, 2.2, -0.4, -7.8, 2.8, 0.9, 6.5)

  // 4) Paredes verticales del abismo con degradado por altura (naranja/violeta -> azul cobalto)
  const nearAbyssTex = makeAbyssWallTexture(ctex, 'abismo_cerca', true)
  const farAbyssTex = makeAbyssWallTexture(ctex, 'abismo_lejos', false)
  nearAbyssTex.wrapS = T.RepeatWrapping; nearAbyssTex.wrapT = T.ClampToEdgeWrapping
  farAbyssTex.wrapS = T.RepeatWrapping; farAbyssTex.wrapT = T.ClampToEdgeWrapping

  const nearAbyss = shape(plane, new T.MeshStandardMaterial({map: rep(nearAbyssTex, 8, 1), roughness: 0.88}), 1.15, -16.0, 20.0)
  nearAbyss.rotation.y = PI / 2
  nearAbyss.scale.set(72, 32, 1)
  nearAbyss.castShadow = false

  // Pared opuesta del canon (X = +34.0, Y = +3.5..-28.5)
  const farAbyss = shape(plane, new T.MeshStandardMaterial({map: rep(farAbyssTex, 9, 1), roughness: 0.88}), 34.0, -12.5, 22.0)
  farAbyss.rotation.y = -PI / 2
  farAbyss.scale.set(82, 32, 1)
  farAbyss.castShadow = false

  // Cierre lejano del canon al fondo (+Z = +56) para F132 y F180
  const endAbyss = shape(plane, new T.MeshBasicMaterial({map: rep(farAbyssTex, 5, 1), fog: true}), 17.5, -12.5, 56.5)
  endAbyss.rotation.y = PI
  endAbyss.scale.set(42, 32, 1)
  endAbyss.castShadow = false

  // Fondo solido azul cobalto del abismo + 2 velos sutiles de neblina azul (capa L.AIR)
  const abyssFloor = shape(plane, new T.MeshBasicMaterial({color: 0x1e4ed4, fog: false}), 17.5, -28.0, 22.0)
  abyssFloor.rotation.x = -PI / 2
  abyssFloor.scale.set(56, 98, 1)
  abyssFloor.castShadow = abyssFloor.receiveShadow = false

  for (const [my, op] of [[-8.5, 0.28], [-15.5, 0.56], [-22.5, 0.82]]) {
    const mist = shape(plane, new T.MeshBasicMaterial({color: 0x2052d4, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide}), 17.5, my, 22.0)
    mist.rotation.x = -PI / 2
    mist.scale.set(52, 94, 1)
    mist.castShadow = mist.receiveShadow = false
  }

  // 5) Repisa de via ferrea: tierra naranja + balasto de piedras + traviesas + rieles con corte
  const ballastTex = makeBallastTexture(ctex)
  const ballastMat = new T.MeshStandardMaterial({map: rep(ballastTex, 1.4, 34), roughness: 0.78, metalness: 0.04})
  const ballast = shape(plane, ballastMat, 0.0, 0.032, 19.0)
  ballast.rotation.x = -PI / 2
  ballast.scale.set(1.62, 68.0, 1)
  ballast.castShadow = false
  ballast.receiveShadow = true

  // Suelo de tierra ocre en la repisa (recibe L.wet muy sutil en escena.js para evidence.floor)
  const dirtTex = makeDesertTexture(ctex)
  const floor = shape(plane, new T.MeshStandardMaterial({color: 0xf2a06c, map: rep(dirtTex, 1.5, 22), roughness: 0.72, metalness: 0.02}), -0.52, 0.0, 19.0)
  floor.rotation.x = -PI / 2
  floor.scale.set(3.45, 70.0, 1)
  floor.castShadow = false
  floor.receiveShadow = true

  // 145 traviesas de madera instanciadas
  for (let i = 0; i < 145; i++) {
    const z = -12.0 + i * 0.44
    const col = i % 3 === 0 ? 0xa39282 : i % 3 === 1 ? 0x948374 : 0x8a7a6c
    b(col, 0.0, 0.055, z, 1.48, 0.055, 0.14)
  }

  // Dos rieles metalicos (alma oxidada + cabeza de acero brillante), con BRECHA de 4 cm en X=-0.46, Z=+0.52
  const railWebMat = new T.MeshStandardMaterial({color: 0x8d5336, roughness: 0.55, metalness: 0.48})
  const railTopMat = new T.MeshStandardMaterial({color: 0xd8dee6, roughness: 0.22, metalness: 0.84})
  function addRailSeg(x, z0, z1) {
    const len = z1 - z0, zc = (z0 + z1) * 0.5
    block(railWebMat, x, 0.115, zc, 0.042, 0.075, len)
    block(railTopMat, x, 0.156, zc, 0.058, 0.018, len)
  }
  addRailSeg(0.46, -12.5, 52.0)       // Riel derecho continuo
  addRailSeg(-0.46, -12.5, 0.50)      // Riel izquierdo antes del corte
  addRailSeg(-0.46, 0.545, 52.0)      // Riel izquierdo despues del corte (brecha visible de 4.5 cm)
  // Caras brillantes recien serruchadas en la brecha
  const cutGlow = new T.MeshStandardMaterial({color: 0xfff0d4, roughness: 0.2, metalness: 0.9})
  block(cutGlow, -0.46, 0.125, 0.501, 0.056, 0.075, 0.008)
  block(cutGlow, -0.46, 0.125, 0.544, 0.056, 0.075, 0.008)

  // Postes telegraficos y cactus nopal azul-verde a lo largo del borde del acantilado
  for (let i = 0; i < 11; i++) {
    const z = -6.0 + i * 5.2
    b(0x5d4336, -1.78, 1.45, z, 0.09, 2.9, 0.09)
    b(0x5d4336, -1.78, 2.68, z, 0.72, 0.06, 0.06)
    for (const dx of [-0.28, -0.10, 0.10, 0.28]) {
      inst(cubo, basico, 0x38bdf8, -1.78 + dx, 2.74, z, 0.04, 0.05, 0.04)
    }
    if (i < 10) {
      for (const dx of [-0.28, 0.28]) {
        b(0x28242e, -1.78 + dx, 2.68, z + 2.6, 0.012, 0.012, 5.2)
      }
    }
    // Cactus nopal cerca del acantilado
    const cz = z + 2.1 + (i % 2) * 0.8
    const cx = -1.92
    b(0x2c6e82, cx, 0.28, cz, 0.22, 0.42, 0.08, 0, 0.2)
    b(0x327c92, cx - 0.16, 0.52, cz + 0.04, 0.18, 0.26, 0.07, 0, 0.15, 0.42)
    b(0x286478, cx + 0.15, 0.48, cz - 0.03, 0.16, 0.24, 0.07, 0, 0.2, -0.38)
    inst(cubo, basico, 0xd94680, cx - 0.18, 0.68, cz + 0.04, 0.06, 0.06, 0.06)
  }

  // 6) Locomotora de vapor #7 (avanza por X = 0 hacia +Z)
  const loco = put(new T.Group(), 0, 0.165, -10.5)
  loco.name = 'locomotora7'
  const locoBlack = new T.MeshStandardMaterial({color: 0x383442, roughness: 0.38, metalness: 0.58})
  const locoRed = new T.MeshStandardMaterial({color: 0xc93b3b, roughness: 0.48, metalness: 0.22})
  const locoBrass = new T.MeshStandardMaterial({color: 0xeab448, roughness: 0.26, metalness: 0.72, emissive: 0x5c4010, emissiveIntensity: 0.28})
  const locoTeal = new T.MeshStandardMaterial({color: 0x26987e, roughness: 0.42, metalness: 0.36})

  // Caldera cilindrica con franjas esmeralda y dorado (F096, F108)
  const boiler = shape(new T.CylinderGeometry(0.56, 0.56, 3.0, 22), locoBlack, 0, 1.05, 0.0, loco)
  boiler.rotation.x = PI / 2
  for (const bz of [-0.6, 0.2, 0.95]) {
    shape(new T.TorusGeometry(0.565, 0.022, 8, 24), locoBrass, 0, 1.05, bz, loco)
  }
  const stripeCyl = shape(new T.CylinderGeometry(0.568, 0.568, 0.65, 20), locoTeal, 0, 1.05, -0.2, loco)
  stripeCyl.rotation.x = PI / 2
  // Chasis y parachoques rojo + quitapiedras (cowcatcher)
  block(locoRed, 0, 0.42, 0.0, 1.28, 0.22, 3.45, 0.02, loco)
  block(locoRed, 0, 0.44, 1.72, 1.36, 0.24, 0.16, 0.02, loco)
  for (let i = -4; i <= 4; i++) {
    const bar = shape(cyl, locoRed, i * 0.12, 0.20, 1.88, loco)
    bar.scale.set(0.024, 0.46, 0.024)
    bar.rotation.set(0.52, 0, -i * 0.04)
  }
  // Cabina trasera
  block(locoBlack, 0, 1.38, -2.05, 1.34, 1.55, 1.45, 0.03, loco)
  block(locoRed, 0, 0.95, -2.05, 1.38, 0.68, 1.48, 0.02, loco)
  block(locoBlack, 0, 2.22, -2.05, 1.52, 0.12, 1.72, 0.02, loco)
  // Chimenea acampanada y domo de laton
  shape(new T.CylinderGeometry(0.28, 0.14, 0.85, 16), locoBlack, 0, 1.92, 0.98, loco)
  shape(new T.TorusGeometry(0.28, 0.038, 8, 18), locoBrass, 0, 2.34, 0.98, loco).rotation.x = PI / 2
  shape(new T.CylinderGeometry(0.18, 0.22, 0.46, 14), locoBrass, 0, 1.74, -0.35, loco)
  dot(locoBrass, 0, 1.98, -0.35, 0.18, 0.14, 0.18, loco)
  // Placa redonda dorada "7" (CircleGeometry + alphaTest para sin esquinas negras)
  const badgeTex = makeLocoBadge(ctex)
  const badgeMat = new T.MeshStandardMaterial({map: badgeTex, transparent: true, alphaTest: 0.4, roughness: 0.3, metalness: 0.6})
  const badge = shape(new T.CircleGeometry(0.20, 24), badgeMat, 0, 0.98, 1.52, loco)
  badge.name = 'placa7'
  badge.userData.keepLayer = true
  // Faro frontal brillante (bloom + PointLight + halo)
  block(locoBlack, 0, 1.52, 1.48, 0.34, 0.34, 0.24, 0.03, loco)
  const lampBulbMat = new T.MeshStandardMaterial({color: 0xfff5c0, emissive: 0xffd24c, emissiveIntensity: 2.85, roughness: 0.2})
  const lampBulb = shape(new T.CircleGeometry(0.13, 18), lampBulbMat, 0, 1.52, 1.61, loco)
  lampBulb.castShadow = false
  const headlight = put(new T.PointLight(0xffd26a, 4.8, 14.0, 1.25), 0, 1.52, 1.95, loco)
  const headGlow = glow(0, 1.52, 1.72, 0xffe28a, 1.45, 0.65, loco)
  // Ruedas rojas
  for (const s of [-1, 1]) {
    for (const wz of [-2.1, -1.2, -0.1, 0.95]) {
      const wh = shape(cyl, locoRed, s * 0.56, 0.32, wz, loco)
      wh.rotation.z = PI / 2
      wh.scale.set(wz < 0 ? 0.32 : 0.22, 0.09, wz < 0 ? 0.32 : 0.22)
    }
  }
  // 16 bocanadas de humo carbon animado + chorro de vapor blanco del silbato
  const darkSmokeTex = makeSmokeTex(ctex, 'humo_negro', '#1f1d26')
  const whiteSteamTex = makeSmokeTex(ctex, 'vapor_blanco', '#eef4ff')
  const smokePuffs = []
  for (let i = 0; i < 16; i++) {
    const sp = new T.Sprite(new T.SpriteMaterial({map: darkSmokeTex, transparent: true, opacity: 0.88, depthWrite: false}))
    sp.scale.setScalar(0.85)
    loco.add(sp)
    smokePuffs.push({sp, phase: i / 16})
  }
  const whistleSteam = new T.Sprite(new T.SpriteMaterial({map: whiteSteamTex, transparent: true, opacity: 0.0, depthWrite: false}))
  whistleSteam.position.set(0, 2.45, -0.35)
  whistleSteam.scale.set(0.35, 1.45, 1)
  loco.add(whistleSteam)

  // 7) Puente cercano inacabado de celosia metalica (Z = +25.0, X = +1.0..+12.5)
  const BZ1 = 25.0
  const towerCols = [2.2, 4.4, 6.6, 8.8, 11.0, 12.2]
  for (const tx of towerCols) {
    for (const tz of [BZ1 - 0.58, BZ1 + 0.58]) {
      strut(acero, 0x3b404c, [tx, 0, tz], [tx, -28, tz], 0.11)
    }
    // Tirantes en X cada 3.2 m
    for (let y = 0; y > -26; y -= 3.2) {
      strut(acero, 0x4a505e, [tx, y, BZ1 - 0.58], [tx, y - 3.2, BZ1 + 0.58], 0.055)
      strut(acero, 0x4a505e, [tx, y, BZ1 + 0.58], [tx, y - 3.2, BZ1 - 0.58], 0.055)
      strut(acero, 0x4a505e, [tx, y, BZ1 - 0.58], [tx, y, BZ1 + 0.58], 0.065)
    }
  }
  for (let i = 0; i < towerCols.length - 1; i++) {
    const x0 = towerCols[i], x1 = towerCols[i + 1]
    for (let y = 0; y > -22; y -= 4.4) {
      strut(acero, 0x444a58, [x0, y, BZ1 - 0.58], [x1, y - 4.4, BZ1 - 0.58], 0.045)
      strut(acero, 0x444a58, [x1, y, BZ1 + 0.58], [x0, y - 4.4, BZ1 + 0.58], 0.045)
    }
  }
  // Tablero superior de madera y rieles inacabados
  block(0x4a4e5a, 6.75, -0.06, BZ1, 11.6, 0.18, 1.38)
  for (let x = 1.2; x <= 12.2; x += 0.36) {
    b(0xa68d72, x, 0.06, BZ1, 0.18, 0.05, 1.48)
  }
  // Grua derrick inclinada en la punta del puente (X = 11.6)
  strut(acero, 0x343844, [11.6, 0.05, BZ1], [13.2, 2.75, BZ1], 0.11)
  strut(acero, 0x2c303a, [10.0, 0.05, BZ1], [13.2, 2.75, BZ1], 0.03)
  const craneLoad = put(new T.Group(), 13.2, 2.75, BZ1)
  block(0x282c36, 0, -0.48, 0, 0.02, 0.96, 0.02, 0, craneLoad)
  block(0xc8a472, 0, -0.98, 0, 1.25, 0.10, 0.14, 0, craneLoad)

  // Unico tablon de madera saliendo al vacio (X = 12.2 -> 15.5, Y = 0.08, Z = 25.0)
  const plank = block(0xc8a678, 13.85, 0.08, BZ1, 3.35, 0.08, 0.30, 0.01)
  plank.name = 'tablonAbismo'
  // Dos cubetas rojas / pernos metalicos sobre el tablon (F228, F240)
  for (const bx of [14.35, 13.25]) {
    shape(new T.CylinderGeometry(0.085, 0.072, 0.14, 14), locoRed, bx, 0.18, BZ1)
    shape(new T.CircleGeometry(0.085, 14), new T.MeshStandardMaterial({color: 0xd0d6de, roughness: 0.3, metalness: 0.7}), bx, 0.252, BZ1).rotation.x = -PI / 2
  }
  // Pico de madera que se le cae al obrero (F215..F258)
  const pickaxe = put(new T.Group(), 15.32, 0.18, BZ1)
  block(0xb8864c, 0, 0, 0, 0.52, 0.036, 0.036, 0.008, pickaxe)
  block(0x4a4e5c, -0.22, 0, 0, 0.055, 0.26, 0.042, 0.008, pickaxe)

  // 8) Puente rival lejano de arco metalico en Z = +45.0 (dos mitades con hueco central)
  const BZ2 = 45.0
  for (const [xStart, xEnd, sign] of [[1.0, 15.2, 1], [34.0, 19.6, -1]]) {
    const steps = 10
    const len = xEnd - xStart
    block(0x323746, (xStart + xEnd) * 0.5, 0.65, BZ2, Math.abs(len), 0.26, 1.35)
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps, t1 = (i + 1) / steps
      const x0 = xStart + len * t0, x1 = xStart + len * t1
      const y0 = -10.5 * (1 - t0) * (1 - t0) - 0.8
      const y1 = -10.5 * (1 - t1) * (1 - t1) - 0.8
      strut(acero, 0x353b4a, [x0, y0, BZ2 - 0.55], [x1, y1, BZ2 - 0.55], 0.14)
      strut(acero, 0x353b4a, [x0, y0, BZ2 + 0.55], [x1, y1, BZ2 + 0.55], 0.14)
      strut(acero, 0x3b4252, [x0, y0, BZ2], [x0, 0.65, BZ2], 0.09)
    }
    // Grua en cada punta rival
    strut(acero, 0x2c3240, [xEnd - sign * 0.4, 0.7, BZ2], [xEnd + sign * 1.4, 3.8, BZ2], 0.11)
    strut(acero, 0x282d3a, [xEnd - sign * 1.8, 0.7, BZ2], [xEnd + sign * 1.4, 3.8, BZ2], 0.03)
  }

  // 9) Meseta desertica dorada y ciudad fronteriza con estacion de arco (X = +34..+78, Y = +3.5)
  const DY = 3.5
  const desert = shape(plane, new T.MeshStandardMaterial({map: rep(dirtTex, 14, 14), roughness: 0.88}), 56.0, DY, BZ1)
  desert.rotation.x = -PI / 2
  desert.scale.set(44.5, 58.0, 1)
  desert.castShadow = false
  desert.receiveShadow = true
  // Matorrales deserticos instanciados
  for (let i = 0; i < 65; i++) {
    const bx = 37.5 + ((i * 19) % 24)
    const bz = 14.0 + ((i * 31) % 22)
    if (Math.abs(bz - BZ1) < 1.2) continue
    b(0xb58644, bx, DY + 0.12, bz, 0.35 + (i % 3) * 0.14, 0.22, 0.32)
  }
  // Vias paralelas hacia la estacion (X = 48..58)
  for (const tz of [BZ1 + 1.8, BZ1 + 2.6, BZ1 + 3.4]) {
    st(0x64565e, 53.0, DY + 0.04, tz, 10.5, 0.04, 0.08)
  }
  // Gran estacion fronteriza en X = 58.5, Y = DY, Z = BZ1 (Rz(+PI/2) arquea el techo hacia +Y)
  const town = put(new T.Group(), 58.5, DY, BZ1)
  const shedMat = new T.MeshStandardMaterial({color: 0x6f6e82, roughness: 0.52, metalness: 0.34, side: T.DoubleSide})
  const shedRoof = shape(new T.CylinderGeometry(2.1, 2.1, 5.2, 24, 1, false, 0, PI), shedMat, 0, 1.35, 0, town)
  shedRoof.rotation.set(0, 0, PI / 2)
  const shedBack = shape(new T.CircleGeometry(2.1, 24, 0, PI), new T.MeshStandardMaterial({color: 0x4b4a5e, side: T.DoubleSide}), 2.55, 1.35, 0, town)
  shedBack.rotation.y = -PI / 2
  block(0x8e3b48, -2.55, 1.35, -2.0, 0.45, 2.7, 0.55, 0, town)
  block(0x8e3b48, -2.55, 1.35, 2.0, 0.45, 2.7, 0.55, 0, town)
  // Dos cupulas doradas con agujas apoyadas sobre el arco de la estacion y torre del reloj con esfera
  for (const dz of [-0.72, 0.72]) {
    shape(cyl, locoBrass, -1.2, 3.25, dz, town).scale.set(0.24, 0.36, 0.24)
    dot(locoBrass, -1.2, 3.52, dz, 0.30, 0.36, 0.30, town)
    shape(new T.ConeGeometry(0.06, 0.36, 8), locoBrass, -1.2, 3.96, dz, town)
  }
  block(0x744450, -1.8, 2.4, -3.4, 0.95, 4.8, 0.95, 0, town)
  const clockDial = shape(new T.CircleGeometry(0.32, 20), new T.MeshBasicMaterial({color: 0xf8f3e4}), -2.29, 3.95, -3.4, town)
  clockDial.rotation.y = -PI / 2
  shape(new T.ConeGeometry(0.75, 1.2, 4), new T.MeshStandardMaterial({color: 0x2f7d76}), -1.8, 5.3, -3.4, town).rotation.y = PI / 4
  // Edificios laterales del pueblo (tonos terracota/madera variados) y multitud con cabezas
  const bCols = [0x7c5058, 0x8d6154, 0x694c5a, 0x9c6e52]
  for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0 ? -1 : 1
    const k = Math.floor(i / 2)
    const h = 1.4 + (k % 3) * 0.65
    b(bCols[i % bCols.length], 58.2 + (k % 2) * 1.4, DY + h * 0.5, BZ1 + side * (4.4 + k * 1.55), 1.8, h, 1.45)
  }
  const cCols = [0x5d4450, 0x7c5244, 0x4b5874, 0x8c6848]
  const headGeo = new T.SphereGeometry(0.11, 10, 8)
  for (let i = 0; i < 36; i++) {
    const px = 52.4 + (i % 9) * 0.38
    const pz = BZ1 - 1.35 + Math.floor(i / 9) * 0.62 + (i % 2) * 0.14
    const ph = 0.44 + (i % 3) * 0.06
    b(cCols[i % cCols.length], px, DY + ph * 0.5, pz, 0.14, ph, 0.14)
    inst(headGeo, mate, 0xf2ece6, px, DY + ph + 0.11, pz, 1, 1, 1)
  }
  // 3 mesetas escalonadas estilo Monument Valley al fondo (X = 72)
  const mesaMat = new T.MeshStandardMaterial({map: rep(strataTex, 2, 1), roughness: 0.88, color: 0xd8a8b4})
  for (const [mz, rBot, rTop, mh] of [[15.5, 4.2, 2.8, 3.8], [25.0, 5.2, 3.6, 4.2], [34.5, 4.6, 3.1, 3.9]]) {
    const mesa = shape(new T.CylinderGeometry(rTop, rBot, mh, 14), mesaMat, 71.5, DY + mh * 0.5, mz)
    mesa.castShadow = false
  }
  // Silueta baja de cordillera azulada detras de las mesetas
  const ridge = shape(plane, new T.MeshBasicMaterial({color: 0x6f8ec8, fog: true}), 74.8, DY + 1.4, BZ1)
  ridge.rotation.y = -PI / 2
  ridge.scale.set(58, 3.2, 1)
  ridge.castShadow = false

  // Materializar lotes instanciados
  for (const {geo, mat, lista} of lotes.values()) {
    const mesh = new T.InstancedMesh(geo, mat, lista.length)
    lista.forEach(([mx, col], i) => {
      mesh.setMatrixAt(i, mx)
      mesh.setColorAt(i, col)
    })
    mesh.castShadow = mat === mate
    mesh.receiveShadow = mat !== basico
    scene.add(mesh)
  }

  return {skyDome, cliffWall, floor, loco, headlight, headGlow, lampBulbMat, smokePuffs, whistleSteam, craneLoad, pickaxe, BZ1}
}
