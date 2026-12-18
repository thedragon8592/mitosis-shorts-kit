// Copia exacta 1:1 de los primeros 10 s de Rick's Clips (VS1Z_Q-Klt8.mp4: el jarron sismoscopio).
// Renderiza 307 cuadros crudos (0..306) para aplicar un fundido cruzado de 7 cuadros en F221 -> 300 cuadros.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {makeLook} from 'lo-fuentes/sen/cartoon/look.js'
import {ctex, rep, stoneHD} from 'lo-fuentes/cartoon-3d/templates/bridge/paint'
import {patchToon, PREM} from 'lo-fuentes/animated/code/src/engine/look/premium'
import {contactShadow} from 'lo-fuentes/winklore/kit/light'
import {solvePose} from 'lo-fuentes/winklore/kit/character/skeleton'
import {ramp, blinkAt, mix, mix3, clamp} from 'lo-fuentes/winklore/kit/character/motion'
import {crearActor} from 'lo-actor'
import {iluminarPapel} from 'lo-luz'
import {montarPalacio} from './palacio-set'
import {situarCamara} from './palacio-camara'
import zhangUrls from './reparto/zhang/cards.js'
import emperadorUrls from './reparto/emperador/cards.js'
import guardiaUrls from './reparto/guardia/cards.js'

const W = window.W || 1080
const H = W * 16 / 9
const {sin, cos, PI} = Math
const PEOPLE = 1

// Calibrado hacia las medianas medidas de VS1Z_Q-Klt8.mp4 (Y=88.3, Y05=36.0, Y95=189.4, S=32.8%)
const L = makeLook({
  W, H, fov: 50,
  exposure: 0.80,
  lineWidth: 1.12 * W / 1080,
  blur: 0.72 * W / 1080,
  bg: '#6d6978',
  fog: '#8b8696',
  fogDensity: 0.025,
  bloom: [0.055, 0.24, 1.98],
  seed: 42,
})
const {renderer: R, scene, camera: cam} = L
scene.add(cam) // Permite montar speedlines comic en espacio de camara

// Helpers geometricos
const cub = new T.BoxGeometry()
const orb = new T.SphereGeometry(1, 20, 14)
const plane = new T.PlaneGeometry()
const cyl = new T.CylinderGeometry(1, 1, 1, 16)
const v = (a) => new T.Vector3(...a)

function put(m, x, y, z, parent = scene) {
  m.position.set(x, y, z)
  parent.add(m)
  return m
}
function shape(g, c, x, y, z, p) {
  const m = new T.Mesh(g, c.isMaterial ? c : new T.MeshStandardMaterial({color: c, roughness: 0.62}))
  m.castShadow = m.receiveShadow = !m.material.isMeshBasicMaterial
  return put(m, x, y, z, p)
}
function block(c, x, y, z, w, h, d, b = 0, p) {
  const m = shape(b ? new RoundedBoxGeometry(w, h, d, 2, b) : cub, c, x, y, z, p)
  if (!b) m.scale.set(w, h, d)
  return m
}
function dot(c, x, y, z, w, h = w, d = w, p) {
  const m = shape(orb, c, x, y, z, p)
  m.scale.set(w, h, d)
  return m
}

const halo = ctex('halo_palacio', 128, 128, (g) => {
  const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  rg.addColorStop(0, '#ffffff')
  rg.addColorStop(0.32, '#ffffff66')
  rg.addColorStop(1, '#ffffff00')
  g.fillStyle = rg
  g.fillRect(0, 0, 128, 128)
})
function glow(x, y, z, color, size, opacity, p = scene) {
  const s = new T.Sprite(new T.SpriteMaterial({
    map: halo, color, opacity, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  }))
  s.scale.setScalar(size)
  return put(s, x, y, z, p)
}

// Iluminacion del salon: relleno alto (Y05 ~ 35, sin negros aplastados) + luz solar suave + brasero + trono
const amb = new T.AmbientLight(0xd8d6e2, 0.72)
scene.add(amb)
const hemi = new T.HemisphereLight(0xf4f0ec, 0x9b99b0, 1.72)
scene.add(hemi)

const sun = new T.DirectionalLight(0xfff0d8, 1.72)
sun.position.set(-4.8, 6.2, 3.8)
sun.target.position.set(0.0, 0.8, -1.2)
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
sun.shadow.normalBias = 0.012
sun.shadow.bias = -0.0002
sun.shadow.radius = 2
Object.assign(sun.shadow.camera, {left: -6.5, right: 6.5, bottom: -6.5, top: 6.5, near: 0.5, far: 22})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.camera.layers.enable(0)
sun.shadow.camera.layers.enable(PEOPLE)
scene.add(sun, sun.target)

// Contraluz suave frio desde el lado derecho para volumen en el dragon y el jarron
const rim = new T.DirectionalLight(0xd8e2f8, 0.72)
rim.position.set(5.2, 3.6, 2.5)
scene.add(rim)

// Luces practicas calidas del brasero y del trono
const brazierLight = put(new T.PointLight(0xffb45c, 2.8, 6.2, 1.35), -2.22, 1.45, -1.05)
const brazierFill = put(new T.PointLight(0xffc070, 1.6, 5.2, 1.4), 2.22, 1.45, -1.05)
const throneLight = put(new T.PointLight(0xffe4c2, 2.15, 7.6, 1.20), 0.0, 3.05, -2.65)
const dragonKey = put(new T.PointLight(0xfff2d8, 1.45, 3.2, 1.4), -1.35, 1.88, 1.45)

// Piso de losas pizarra gris-azulado + reflejo sutil de Sen (sin patchToon en el piso)
const flagTex = ctex('losas_palacio', 1024, 1024, (g, rnd) => {
  const pal = ['#747987', '#6c7180', '#7c818f', '#656a78', '#787d8b']
  g.fillStyle = '#484c59'
  g.fillRect(0, 0, 1024, 1024)
  const n = 8, sz = 1024 / n
  for (let r = 0; r < n; r++) {
    for (let c = -1; c <= n; c++) {
      const x = c * sz + (r % 2) * (sz * 0.5)
      const y = r * sz
      g.fillStyle = pal[Math.floor(rnd() * pal.length)]
      g.fillRect(x + 2, y + 2, sz - 4, sz - 4)
      g.fillStyle = 'rgba(255,255,255,0.08)'
      g.fillRect(x + 2, y + 2, sz - 4, 4)
      g.fillStyle = 'rgba(20,24,34,0.07)'
      for (let k = 0; k < 12; k++) {
        g.fillRect(x + 6 + rnd() * (sz - 16), y + 6 + rnd() * (sz - 16), 8 + rnd() * 14, 4 + rnd() * 8)
      }
    }
  }
})
const floor = shape(plane, new T.MeshStandardMaterial({map: rep(flagTex, 5, 6), roughness: 0.48, metalness: 0.06}), 0, 0, 0)
floor.scale.set(14, 16, 1)
floor.rotation.x = -PI / 2

PREM.premGround.value.x = 0.22
PREM.premMacro.value.x = 0.14
L.wet(floor.material, 0, {puddles: 0.09, size: 3.0, shine: 0.24, ripple: 0.005})
const injectWet = floor.material.onBeforeCompile
floor.material.onBeforeCompile = function (shader, renderer) {
  injectWet.call(this, shader, renderer)
  this.userData.senEspejo = shader.uniforms.wetMap?.value?.isTexture && shader.fragmentShader.includes('texture2D(wetMap')
  this.userData.tiempo = shader.uniforms.wetTime
  this.userData.modo = shader.uniforms.wetShow
}

// Material de piedra caliza calida-lila para los muros del palacio (patchToon)
const wallMat = patchToon(new T.MeshToonMaterial({
  map: rep(stoneHD('palacio_muro', ['#9c949c', '#908892', '#a69ea4', '#867e89'], '#655f6b'), 4, 3),
}))
const goldMat = new T.MeshStandardMaterial({color: 0xe6b640, roughness: 0.28, metalness: 0.76})

// Montar escenario del salon del trono + jarron + 8 dragones + 8 ranas
const set = montarPalacio({T, scene, put, shape, block, dot, ctex, rep, plane, cyl, wallMat, goldMat, glow})
const {backWall, jar, dragons, frogs, flameMeshes, ghostBall, DAIS_Y} = set
const dragon0 = dragons[0]
const ball0 = dragon0.ball
const ball0R = dragon0.ballRadius

// Actores 2D de lo-shorts (Zhang Heng + Emperador + 2 guardias)
const inkLit = (c) => new T.MeshBasicMaterial({color: c})
const zhang = crearActor({T, scene, shape, plane, put, lit: inkLit, dot, urls: zhangUrls, nombre: 'ZhangHeng', radios: {L: 0.072, R: 0.068}})
const emperador = crearActor({T, scene, shape, plane, put, lit: inkLit, dot, urls: emperadorUrls, nombre: 'Emperador'})
const guardiaL = crearActor({T, scene, shape, plane, put, lit: inkLit, dot, urls: guardiaUrls, nombre: 'GuardiaIzq'})
const guardiaR = crearActor({T, scene, shape, plane, put, lit: inkLit, dot, urls: guardiaUrls, nombre: 'GuardiaDer'})

for (const a of [zhang, emperador, guardiaL, guardiaR]) {
  iluminarPapel(a, {piel: 0.72, tela: a === emperador ? 0.36 : 0.28})
}

const SCALES = {zhang: 0.54, emp: 0.56, guard: 0.54}
zhang.root.scale.setScalar(SCALES.zhang)
emperador.root.scale.setScalar(SCALES.emp)
guardiaL.root.scale.setScalar(SCALES.guard)
guardiaR.root.scale.setScalar(SCALES.guard)

// --- Accesorios 3D personalizados montados en head.parent (capa PEOPLE = 1) ---
const inkDarkMat = new T.MeshStandardMaterial({color: 0x2c2836, roughness: 0.68})
const accGoldMat = new T.MeshStandardMaterial({color: 0xdcb858, roughness: 0.30, metalness: 0.66})
const jadeMat = new T.MeshStandardMaterial({color: 0x3ec4a2, roughness: 0.28, metalness: 0.20})
const steelMat = new T.MeshStandardMaterial({color: 0x9aa4b4, roughness: 0.34, metalness: 0.56})
const crimsonAccMat = new T.MeshStandardMaterial({color: 0x9c323e, roughness: 0.58})

// 1) Mono negro + horquilla dorada horizontal + cuenta verde jade para Zhang Heng
const zhangPin = new T.Group()
zhangPin.name = 'horquillaZhang'
const bun = new T.Mesh(new T.SphereGeometry(0.17, 14, 12), inkDarkMat)
bun.scale.set(1.25, 0.88, 0.45)
bun.position.set(0, 0.50, -0.01)
const pinBar = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.92, 10), accGoldMat)
pinBar.rotation.z = PI / 2
pinBar.position.set(0, 0.51, 0.025)
const jadeBead = new T.Mesh(new T.SphereGeometry(0.052, 12, 10), jadeMat)
jadeBead.position.set(-0.46, 0.51, 0.025)
const goldTip = new T.Mesh(new T.SphereGeometry(0.032, 10, 8), accGoldMat)
goldTip.position.set(0.46, 0.51, 0.025)
zhangPin.add(bun, pinBar, jadeBead, goldTip)
zhangPin.traverse((o) => { o.layers.set(PEOPLE); o.userData.keepLayer = true })
zhang.root.getObjectByName('head').parent.add(zhangPin)

// 2) Corona imperial plana "mian" con cuentas colgantes para el Emperador
const crown = new T.Group()
crown.name = 'coronaEmperador'
const capBase = new T.Mesh(new T.CylinderGeometry(0.36, 0.40, 0.16, 18), inkDarkMat)
capBase.scale.set(1, 1, 0.36)
capBase.position.set(0, 0.42, 0.01)
const board = new T.Mesh(new RoundedBoxGeometry(1.18, 0.072, 0.20, 2, 0.018), inkDarkMat)
board.position.set(0, 0.54, 0.02)
const boardRim = new T.Mesh(new RoundedBoxGeometry(1.20, 0.024, 0.21, 1, 0.008), accGoldMat)
boardRim.position.set(0, 0.51, 0.022)
const redBand = new T.Mesh(new RoundedBoxGeometry(1.14, 0.026, 0.21, 1, 0.008), crimsonAccMat)
redBand.position.set(0, 0.57, 0.022)
crown.add(capBase, board, boardRim, redBand)
const beadCols = [0xdc2626, 0x22c55e, 0xfacc15, 0xf8fafc]
for (let i = 0; i < 7; i++) {
  const bx = -0.45 + i * 0.15
  const strand = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.14, 6), accGoldMat)
  strand.position.set(bx, 0.43, 0.155)
  crown.add(strand)
  for (let b = 0; b < 3; b++) {
    const bead = new T.Mesh(new T.SphereGeometry(0.022, 8, 8), new T.MeshStandardMaterial({color: beadCols[(i + b) % 4], roughness: 0.3}))
    bead.position.set(bx, 0.37 + b * 0.045, 0.160)
    crown.add(bead)
  }
}
crown.traverse((o) => { o.layers.set(PEOPLE); o.userData.keepLayer = true })
emperador.root.getObjectByName('head').parent.add(crown)

// 3) Cascos de acero con borde dorado y penacho rojo para los 2 guardias (oculta la gorra 2D)
function attachHelmet(guard) {
  const hatCard = guard.root.getObjectByName('hat')
  if (hatCard) hatCard.visible = false
  const helm = new T.Group()
  helm.name = 'cascoGuardia'
  const domeM = new T.Mesh(new T.SphereGeometry(0.49, 18, 12, 0, PI * 2, 0, PI * 0.50), steelMat)
  domeM.scale.set(1.04, 0.88, 0.35)
  domeM.position.set(0, 0.16, 0.015)
  const rimM = new T.Mesh(new T.TorusGeometry(0.50, 0.030, 8, 24), accGoldMat)
  rimM.rotation.x = PI / 2
  rimM.scale.set(1.02, 0.35, 1)
  rimM.position.set(0, 0.18, 0.018)
  const crestPin = new T.Mesh(new T.SphereGeometry(0.065, 10, 8), accGoldMat)
  crestPin.position.set(0, 0.60, 0.02)
  const plume = new T.Mesh(new T.ConeGeometry(0.085, 0.22, 10), crimsonAccMat)
  plume.position.set(0, 0.72, 0.02)
  helm.add(domeM, rimM, crestPin, plume)
  helm.traverse((o) => { o.layers.set(PEOPLE); o.userData.keepLayer = true })
  guard.root.getObjectByName('head').parent.add(helm)
}
attachHelmet(guardiaL)
attachHelmet(guardiaR)

// 4) Dos alabardas 3D altas con hoja curva tipo media luna
function buildHalberd(flip = 1) {
  const h = new T.Group()
  const woodShaft = new T.MeshStandardMaterial({color: 0x62462e, roughness: 0.72})
  shape(new T.CylinderGeometry(0.018, 0.020, 2.38, 8), woodShaft, 0, 1.19, 0, h)
  shape(new T.ConeGeometry(0.042, 0.28, 6), steelMat, 0, 2.51, 0, h)
  const crescent = new T.Shape()
  crescent.moveTo(0, 0.16)
  crescent.quadraticCurveTo(flip * 0.24, 0.12, flip * 0.20, -0.02)
  crescent.quadraticCurveTo(flip * 0.24, -0.16, 0, -0.18)
  crescent.quadraticCurveTo(flip * 0.06, -0.01, 0, 0.16)
  shape(new T.ExtrudeGeometry(crescent, {depth: 0.014, bevelEnabled: false}), steelMat, 0, 2.26, -0.007, h)
  shape(new T.CylinderGeometry(0.032, 0.032, 0.08, 10), accGoldMat, 0, 2.08, 0, h)
  shape(new T.ConeGeometry(0.048, 0.14, 8), crimsonAccMat, 0, 1.98, 0, h)
  scene.add(h)
  return h
}
const halberdL = buildHalberd(-1)
const halberdR = buildHalberd(1)

// --- Efectos comicos 2D en capa L.AIR (sin contorno negro de Sen) ---
// 1) Lineas radiales de velocidad ("run." en F141-F155)
const speedTex = ctex('speedlines_run', 512, 512, (g, rnd) => {
  g.clearRect(0, 0, 512, 512)
  g.translate(256, 240)
  for (let i = 0; i < 68; i++) {
    const a = (i / 68) * PI * 2 + (rnd() - 0.5) * 0.035
    const r0 = 124 + rnd() * 42
    const r1 = 360
    const w = 1.6 + rnd() * 3.0
    g.fillStyle = `rgba(255,255,255,${0.42 + rnd() * 0.42})`
    g.beginPath()
    g.moveTo(cos(a) * r0, sin(a) * r0)
    g.lineTo(cos(a - w / r1) * r1, sin(a - w / r1) * r1)
    g.lineTo(cos(a + w / r1) * r1, sin(a + w / r1) * r1)
    g.closePath()
    g.fill()
  }
})
const speedMat = new T.MeshBasicMaterial({
  map: speedTex, transparent: true, opacity: 0.0, depthWrite: false, depthTest: false, side: T.DoubleSide,
})
const speedMesh = new T.Mesh(plane, speedMat)
speedMesh.position.set(0, 0.01, -0.45)
speedMesh.scale.set(0.28, 0.48, 1)
speedMesh.renderOrder = 20
cam.add(speedMesh)

// 2) Gota de sudor azul de Zhang y lagrimas de risa azules de la corte
const dropTex = ctex('gota_azul_comic', 64, 64, (g) => {
  g.clearRect(0, 0, 64, 64)
  g.fillStyle = '#38bdf8'
  g.strokeStyle = '#0f172a'
  g.lineWidth = 4
  g.beginPath()
  g.moveTo(32, 6)
  g.quadraticCurveTo(54, 34, 48, 48)
  g.arc(32, 46, 16, 0.1, PI - 0.1)
  g.quadraticCurveTo(10, 34, 32, 6)
  g.closePath()
  g.fill(); g.stroke()
  g.fillStyle = '#e0f2fe'
  g.beginPath(); g.ellipse(26, 40, 4, 7, 0.25, 0, PI * 2); g.fill()
})
function makeDropSprite(sz = 0.075) {
  const s = new T.Sprite(new T.SpriteMaterial({map: dropTex, transparent: true, opacity: 0.0, depthWrite: false}))
  s.scale.setScalar(sz)
  scene.add(s)
  return s
}
const sweatDrop = makeDropSprite(0.088)
const tears = Array.from({length: 6}, () => makeDropSprite(0.098))

// Sombras de contacto y polvo flotante calido
const shadows = [
  contactShadow(scene, 0, 0.012, 0, 0.34, 0.22, 0.62),
  contactShadow(scene, 0, DAIS_Y + 0.010, 0, 0.34, 0.22, 0.62),
  contactShadow(scene, 0, DAIS_Y + 0.010, 0, 0.32, 0.20, 0.58),
  contactShadow(scene, 0, DAIS_Y + 0.010, 0, 0.32, 0.20, 0.58),
]
contactShadow(scene, 0.0, 0.013, 0.35, 0.78, 0.78, 0.52)
const motes = L.dust(65, [-3.6, 0.6, -5.2], [3.6, 4.6, 3.2], '#ffe5b0', 0.014, 0.36)

window.ready = Promise.all([zhang.ready, emperador.ready, guardiaL.ready, guardiaR.ready])

// Calcula la posicion mundial exacta donde descansa la bola #0 en la boca del Dragon #0
const _ballHome = new T.Vector3()
const _ballDir = new T.Vector3(-0.913, -0.02, 0.408).normalize()
const _frogMouth = new T.Vector3()
const ZHANG_POS = [-1.48, 0.0, 0.86]
const EMP_POS = [0.0, DAIS_Y, -4.92]
const GL_POS = [-0.88, DAIS_Y, -4.76]
const GR_POS = [0.88, DAIS_Y, -4.76]

function worldToActor(wPos, actorPos, scale) {
  return [(wPos.x - actorPos[0]) / scale, (wPos.y - actorPos[1]) / scale, (wPos.z - actorPos[2]) / scale]
}

function evalPoses(f) {
  // Actualizar posicion de la boca del Dragon #0
  jar.updateMatrixWorld(true)
  dragon0.ballAnchor.getWorldPosition(_ballHome)
  // Punto de contacto de handL de Zhang justo sobre la cara izquierda de la esfera de bronce
  const handLRWorld = 0.072 * SCALES.zhang
  const touchWorld = _ballHome.clone().addScaledVector(_ballDir, ball0R + handLRWorld)
  const touchLocal = worldToActor(touchWorld, ZHANG_POS, SCALES.zhang)

  // Posicion de la boca de la Rana #0 para senalar en F126-F139
  frogs[0].mouthAnchor.getWorldPosition(_frogMouth)
  const pointFrogWorld = _frogMouth.clone().add(new T.Vector3(-0.22, 0.34, 0.06))
  const pointFrogLocal = worldToActor(pointFrogWorld, ZHANG_POS, SCALES.zhang)

  // --- 1) Zhang Heng ---
  // F000-F013: acerca la bola; F014-F034: contacto exacto; F035-F044: retira mano;
  // F092-F120: senala al dragon; F122-F139: senala a la rana; F140-F158: brazos tensos ("run.")
  let zHandL
  if (f < 14) {
    const startW = touchWorld.clone().add(new T.Vector3(-0.18, -0.06, 0.04))
    zHandL = mix3(worldToActor(startW, ZHANG_POS, SCALES.zhang), touchLocal, ramp(f, 0, 14))
  } else if (f <= 34) {
    zHandL = touchLocal
  } else if (f < 46) {
    zHandL = mix3(touchLocal, [0.42, 1.48, 0.16], ramp(f, 35, 45))
  } else if (f < 92) {
    zHandL = [0.40, 1.42, 0.14]
  } else if (f < 122) {
    zHandL = mix3([0.52, 1.88, 0.14], [0.68, 2.08, 0.06], ramp(f, 94, 114))
  } else if (f < 140) {
    zHandL = mix3([0.68, 2.08, 0.06], pointFrogLocal, ramp(f, 122, 130))
  } else {
    zHandL = mix3(pointFrogLocal, [0.58, 1.56, 0.22], ramp(f, 140, 146))
  }
  const runTense = ramp(f, 140, 146)
  const zHandR = mix3([-0.38, 1.46 + sin(f * 0.12) * 0.02, 0.10], [-0.58, 1.58, 0.22], runTense)
  const zBlink = blinkAt(f, [10, 48, 106])
  const zMood = zBlink > 0.5 ? 'blink'
    : f < 22 ? 'sly'
    : f < 92 ? 'wait'
    : f < 118 ? 'open'
    : f < 128 ? 'sly'
    : f < 141 ? 'shock'
    : f < 154 ? 'panic'
    : 'horror'
  const zLeanX = f >= 140 && f <= 158 ? 0.02 * sin(f * 1.4) : f <= 34 ? 0.05 : 0.02
  const zPose = {
    hips: [0, 1.22 + (f >= 142 && f <= 156 ? 0.02 * sin(f * 1.2) : 0), 0],
    turn: 0.22,
    lean: [zLeanX, f >= 140 && f <= 156 ? 0.08 : 0.02],
    head: {turn: f >= 122 && f <= 139 ? 0.42 : f >= 140 ? 0.04 : 0.34, tilt: f >= 122 && f <= 139 ? -0.10 : 0.02 * sin(f * 0.1)},
    handL: zHandL,
    handR: zHandR,
    footR: {p: [-0.16, 0.04, 0.06], heading: 0.12},
    footL: {p: [0.18, 0.04, -0.02], heading: 0.28},
  }

  // --- 2) Emperador ---
  const laughE = f >= 228 ? 0.0 : ramp(f, 189, 196)
  const rockE = laughE * sin(f * 0.52)
  const eBlink = blinkAt(f, [78, 172])
  const eMood = f >= 228 ? 'wait'
    : eBlink > 0.5 ? 'blink'
    : f < 188 ? 'wait'
    : f < 194 ? 'grin'
    : 'laugh'
  const ePose = {
    hips: [0, 1.24 - laughE * 0.04 * Math.abs(rockE), 0],
    turn: 0.0,
    lean: [rockE * 0.18, laughE * 0.10 + sin(f * 0.08) * 0.01],
    head: {turn: rockE * 0.15, tilt: -rockE * 0.22},
    handR: mix3([-0.36, 1.46, 0.14], [-0.28, 1.72 + rockE * 0.08, 0.28], laughE),
    handL: mix3([0.36, 1.46, 0.14], [0.28, 1.72 - rockE * 0.08, 0.28], laughE),
    footR: {p: [-0.18, 0.04, 0.04], heading: -0.08},
    footL: {p: [0.18, 0.04, 0.04], heading: 0.08},
  }

  // --- 3) Guardia Izquierdo y Derecho (reaccion levemente escalonada como Rick's Clips) ---
  function makeGuardPose(side, offset) {
    const lk = f >= 228 ? 0.0 : ramp(f, 186 + offset, 194 + offset)
    const rk = lk * sin(f * 0.56 + offset)
    const gb = blinkAt(f, [82 + offset * 3, 170 + offset * 2])
    const gm = f >= 228 ? 'wait' : gb > 0.5 ? 'blink' : f < 186 + offset ? (side > 0 ? 'sly' : 'wait') : f < 192 + offset ? 'grin' : 'laugh'
    const outerHand = side < 0 ? [-0.52, 1.92, 0.22] : [0.52, 1.92, 0.22]
    const innerRest = side < 0 ? [0.36, 1.46, 0.12] : [-0.36, 1.46, 0.12]
    const innerLaugh = side < 0 ? [0.24, 1.70 + rk * 0.06, 0.26] : [-0.24, 1.70 - rk * 0.06, 0.26]
    return {
      mood: gm,
      pose: {
        hips: [0, 1.24 - lk * 0.03 * Math.abs(rk), 0],
        turn: -side * 0.12,
        lean: [rk * 0.16 + side * lk * 0.06, lk * 0.08],
        head: {turn: -side * 0.18 + rk * 0.12, tilt: -rk * 0.18 - side * lk * 0.08},
        handR: side < 0 ? outerHand : mix3(innerRest, innerLaugh, lk),
        handL: side > 0 ? outerHand : mix3(innerRest, innerLaugh, lk),
        footR: {p: [-0.16, 0.04, 0.04], heading: -0.05},
        footL: {p: [0.16, 0.04, 0.04], heading: 0.05},
      },
    }
  }
  const gL = makeGuardPose(-1, 2)
  const gR = makeGuardPose(1, 0)

  return {
    zhang: {pos: ZHANG_POS, scale: SCALES.zhang, pose: zPose, mood: zMood},
    emp: {pos: EMP_POS, scale: SCALES.emp, pose: ePose, mood: eMood, laughE},
    gL: {pos: GL_POS, scale: SCALES.guard, pose: gL.pose, mood: gL.mood},
    gR: {pos: GR_POS, scale: SCALES.guard, pose: gR.pose, mood: gR.mood},
  }
}

function applyAll(f) {
  const s = situarCamara(cam, f)

  // Mandibula del Dragon #0 ligeramente mas abierta al meter la bola, se cierra suavemente en F016-F022
  dragon0.jaw.rotation.x = mix(0.68, 0.52, ramp(f, 15, 22))
  jar.updateMatrixWorld(true)

  const st = evalPoses(f)
  const items = [
    [zhang, st.zhang, 0.012],
    [emperador, st.emp, DAIS_Y + 0.010],
    [guardiaL, st.gL, DAIS_Y + 0.010],
    [guardiaR, st.gR, DAIS_Y + 0.010],
  ]
  for (let idx = 0; idx < items.length; idx++) {
    const [act, info, sy] = items[idx]
  // En la macro del dragon (F036-F057) ocultamos a Zhang tras retirar la mano para no rozar el borde izquierdo
    if (act === zhang) {
      const showZ = f < 40 || (f >= 68 && f < 228)
      act.root.visible = showZ
      shadows[idx].visible = showZ
    }
    const off = v(info.pos)
    act.root.position.copy(off)
    const localCam = {position: cam.position.clone().sub(off).multiplyScalar(1 / info.scale)}
    const axes = solvePose(info.pose, localCam.position.clone().sub(v(info.pose.hips)).normalize())
    const pts = {}
    for (const [k, val] of Object.entries(axes)) {
      if (val && val.isVector3) pts[k] = val.toArray()
    }
    act.cast({points: pts, hips: info.pose.hips, head: info.pose.head}, localCam, f, info.mood)
    act.root.updateMatrixWorld(true)
    shadows[idx].position.set(info.pos[0], sy, info.pos[2])
  }

  // Bola de bronce #0: antes de F014 acompaña a la mano izquierda de Zhang; desde F014 queda en las fauces
  const hLW = zhang.root.getObjectByName('handL').getWorldPosition(new T.Vector3())
  const hLR = zhang.root.getObjectByName('handL').getWorldScale(new T.Vector3()).x
  if (f < 14) {
    const wTarget = hLW.clone().addScaledVector(_ballDir, -(ball0R + hLR))
    ball0.position.copy(dragon0.head.worldToLocal(wTarget))
  } else {
    ball0.position.copy(dragon0.ballAnchor.position)
  }
  ball0.updateMatrixWorld(true)

  // Alabardas en las manos exteriores de los guardias (ancladas fuera de la cara al reir)
  const hGL = guardiaL.root.getObjectByName('handR').getWorldPosition(new T.Vector3())
  halberdL.position.set(Math.min(-1.20, hGL.x - 0.04), DAIS_Y, hGL.z)
  halberdL.rotation.z = 0.06 + (f >= 228 ? 0 : ramp(f, 188, 196) * 0.05 * sin(f * 0.52))
  const hGR = guardiaR.root.getObjectByName('handL').getWorldPosition(new T.Vector3())
  halberdR.position.set(Math.max(1.20, hGR.x + 0.04), DAIS_Y, hGR.z)
  halberdR.rotation.z = -0.06 - (f >= 228 ? 0 : ramp(f, 186, 194) * 0.05 * sin(f * 0.52))

  // Esfera fantasma punteada dentro de la boca de la Rana #0 (F124-F140 "out,")
  frogs[0].mouthAnchor.getWorldPosition(_frogMouth)
  ghostBall.position.copy(_frogMouth).add(new T.Vector3(0, 0.04 + 0.012 * sin(f * 0.35), 0.02))
  ghostBall.material.opacity = f >= 124 && f <= 140 ? 0.85 * sin(((f - 124) / 16) * PI) : 0.0

  // Lineas radiales de velocidad ("run." en F141-F155)
  const spOp = f >= 141 && f <= 155 ? clamp(sin(((f - 141) / 14) * PI) * 1.15, 0, 0.72) : 0.0
  speedMat.opacity = spOp
  speedMesh.visible = spOp > 0.01
  speedMesh.rotation.z = (f * 0.09) % (PI * 2)

  // La tarjeta 'panic' ya incluye gotas de sudor; ocultamos la gota extra para evitar duplicado
  sweatDrop.visible = false

  // Lagrimas azules de risa en Emperador y Guardias (F192-F227)
  const tearOp = f >= 192 && f <= 227 ? 0.92 : 0.0
  const tearActors = [emperador, guardiaL, guardiaR]
  for (let i = 0; i < 3; i++) {
    const hw = tearActors[i].root.getObjectByName('head').getWorldPosition(new T.Vector3())
    for (let sgn = 0; sgn < 2; sgn++) {
      const sp = tears[i * 2 + sgn]
      sp.material.opacity = tearOp
      sp.visible = tearOp > 0.01
      if (sp.visible) {
        const dir = sgn === 0 ? -1 : 1
        const cyc = ((f - 192 + i * 3 + sgn * 4) % 12) / 12
        sp.position.set(hw.x + dir * (0.20 + cyc * 0.14), hw.y + 0.06 + sin(cyc * PI) * 0.08 - cyc * 0.06, hw.z + 0.10)
        sp.material.rotation = -dir * (0.55 + cyc * 0.45)
      }
    }
  }

  // Parpadeo vivo de llamas y luces del brasero
  for (const fm of flameMeshes) {
    const sc = 1 + fm.amp * sin(f * 0.65 + fm.phase)
    const bx = fm.baseSX ?? 1
    fm.mesh.scale.set(bx * (1 + (1 - sc) * 0.25), (fm.baseSY ?? 1) * sc, bx * (1 + (1 - sc) * 0.25))
    fm.mesh.position.y = fm.baseY + (sc - 1) * 0.04
  }
  brazierLight.intensity = 2.8 + 0.38 * sin(f * 0.72) + 0.18 * cos(f * 1.17)
  motes.position.y = 0.12 * sin(f * 0.03)
  motes.position.x = 0.16 * cos(f * 0.022)

  return s
}

// Separar efectos transparentes y sprites a la capa L.AIR (manteniendo roseton, escudo y accesorios en su capa)
scene.traverse((m) => {
  if (m.userData?.keepLayer || m.name === 'rosetonVitral' || m.name === 'escudoTrono') return
  if (m === speedMesh || m === ghostBall || m === sweatDrop || tears.includes(m)) {
    m.layers.set(L.AIR)
    return
  }
  if (m.isSprite) m.layers.set(L.AIR)
  else if (m.material?.transparent && m.material.alphaTest === 0) m.layers.set(L.AIR)
})
speedMesh.layers.set(L.AIR)

// Distancia real esfera-esfera entre handL de Zhang y la bola de bronce #0
function medirBola() {
  const hand = zhang.root.getObjectByName('handL')
  const hp = hand.getWorldPosition(new T.Vector3())
  const hr = hand.getWorldScale(new T.Vector3()).x
  const bp = ball0.getWorldPosition(new T.Vector3())
  return hp.distanceTo(bp) - (hr + ball0R)
}

window.checkTouch = () => {
  const gaps = []
  for (let f = 14; f <= 34; f++) {
    applyAll(f)
    gaps.push(medirBola())
  }
  return gaps
}

window.draw = async (f) => {
  const s = applyAll(f)
  if (floor.material.userData.tiempo) floor.material.userData.tiempo.value = f / 30
  L.setFocus(cam.position.distanceTo(new T.Vector3(...s.target)))
  await L.render()

  const refBody = emperador.root.getObjectByName('body')
  const zBody = zhang.root.getObjectByName('body')
  const point = (o) => o.getWorldPosition(new T.Vector3()).project(cam).toArray()

  window.evidence = {
    frame: f,
    cam: cam.position.toArray(),
    fov: cam.fov,
    contact: f >= 14 && f <= 34 ? [medirBola()] : null,
    zhangHead: point(zhang.root.getObjectByName('head')),
    empHead: point(emperador.root.getObjectByName('head')),
    ball0: point(ball0),
    common: scene.getObjectById(zhang.root.id) === zhang.root && scene.getObjectById(jar.id) === jar,
    shadow: !!(zBody.castShadow && zBody.customDepthMaterial?.map && sun.shadow.map && floor.receiveShadow),
    light: !!(backWall.material.userData.premium && brazierLight.intensity > 0 && refBody.material.isMeshLambertMaterial && sun.shadow.camera.layers.test(refBody.layers)),
    floor: !!floor.material.userData.senEspejo,
    cards: zBody.geometry.type === 'PlaneGeometry',
    programCount: R.info.programs.length,
  }
  return window.FRAME.toDataURL('image/png').split(',')[1]
}

window.variantes = async () => {
  const roots = [zhang.root, emperador.root, guardiaL.root, guardiaR.root, jar]
  const before = new Map()
  const one = async () => {
    await L.render()
    return window.FRAME.toDataURL('image/png').split(',')[1]
  }
  for (const r of roots) {
    r.traverse((o) => {
      if (o.castShadow) {
        before.set(o, true)
        o.castShadow = false
      }
    })
  }
  const sinSombra = await one()
  before.forEach((_, o) => (o.castShadow = true))

  floor.material.userData.modo.value = 1
  const seco = await one()
  floor.material.userData.modo.value = 0

  const oldB1 = brazierLight.intensity
  const oldB2 = brazierFill.intensity
  brazierLight.intensity = 0
  brazierFill.intensity = 0
  const sinBrasero = await one()
  brazierLight.intensity = oldB1
  brazierFill.intensity = oldB2

  const oldSun = sun.intensity
  sun.intensity = 0
  const sinSol = await one()
  sun.intensity = oldSun
  await L.render()
  return {sinSombra, seco, sinBrasero, sinSol}
}
