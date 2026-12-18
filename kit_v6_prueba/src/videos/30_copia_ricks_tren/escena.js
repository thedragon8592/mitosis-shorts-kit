// Copia exacta 1:1 de los primeros 10 s de Rick's Clips (7xS87iActkU.mp4: el tren del canon).
// Plano secuencia unico de 300 cuadros (0..299) dentro de camera.far = 80 (look.js).
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {makeLook} from 'lo-fuentes/sen/cartoon/look.js'
import {ctex, rep} from 'lo-fuentes/cartoon-3d/templates/bridge/paint'
import {patchToon, PREM} from 'lo-fuentes/animated/code/src/engine/look/premium'
import {contactShadow} from 'lo-fuentes/winklore/kit/light'
import {solvePose} from 'lo-fuentes/winklore/kit/character/skeleton'
import {ramp, blinkAt, mix, mix3} from 'lo-fuentes/winklore/kit/character/motion'
import {crearActor} from 'lo-actor'
import {iluminarPapel} from 'lo-luz'
import {montarCanon} from './tren-set'
import {situarCamara} from './tren-camara'
import ingUrls from './reparto/ingeniero/cards.js'
import obrUrls from './reparto/obrero/cards.js'

const W = window.W || 1080
const H = W * 16 / 9
const {sin, cos, PI} = Math
const PEOPLE = 1

// Calibrado hacia las medianas medidas de 7xS87iActkU.mp4 (0-10s):
// Y=98.58, Y05=34.39, Y95=176.92, contraste=137.75, color=78.60, S=58.20%, negros=0.20%, blancos=0.28%
const L = makeLook({
  W, H, fov: 50,
  exposure: 0.86,
  lineWidth: 1.04 * W / 1080,
  blur: 0.40 * W / 1080,
  bg: '#3f7be0',
  fog: '#558ce4',
  fogDensity: 0.013,
  bloom: [0.05, 0.24, 2.02],
  seed: 77,
})
const {renderer: R, scene, camera: cam} = L

// Helpers geometricos
const cub = new T.BoxGeometry()
const orb = new T.SphereGeometry(1, 18, 14)
const plane = new T.PlaneGeometry()
const cyl = new T.CylinderGeometry(1, 1, 1, 14)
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

const halo = ctex('halo_tren', 128, 128, (g) => {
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

// Iluminacion solar exterior: sol desde +X (lado del abismo) para iluminar el farallon cercano (X=-2.2)
// y dejar en sombra violeta el farallon lejano (X=+34), igual que el original!
const amb = new T.AmbientLight(0xd8e0f4, 1.15)
scene.add(amb)
const hemi = new T.HemisphereLight(0xe8f2ff, 0xe89c68, 1.95)
scene.add(hemi)

const sun = new T.DirectionalLight(0xfff0d4, 1.65)
sun.position.set(18, 22, 12)
sun.target.position.set(0, 0, 1)
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
sun.shadow.normalBias = 0.015
sun.shadow.bias = -0.00025
sun.shadow.radius = 2
Object.assign(sun.shadow.camera, {left: -14, right: 14, bottom: -14, top: 14, near: 2, far: 65})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.camera.layers.enable(0)
sun.shadow.camera.layers.enable(PEOPLE)
scene.add(sun, sun.target)

// Material de pared del canon con patchToon (estratos + grietas verticales para relieve)
const cliffTex = ctex('muro_canon_base', 512, 512, (g, r) => {
  const pal = ['#e66a24', '#cf3824', '#f08e34', '#ba2826', '#e8792c', '#a22426', '#f4a246']
  let y = 0
  while (y < 512) {
    const h = 10 + Math.floor(r() * 24)
    g.fillStyle = pal[Math.floor(r() * pal.length)]
    g.fillRect(0, y, 512, h)
    g.fillStyle = r() > 0.5 ? 'rgba(255,220,165,0.16)' : 'rgba(65,14,18,0.18)'
    g.fillRect(0, y, 512, 3)
    y += h
  }
  for (let i = 0; i < 64; i++) {
    let x = r() * 512, yy = 0
    g.strokeStyle = i % 3 ? 'rgba(72,18,22,0.22)' : 'rgba(255,205,150,0.14)'
    g.lineWidth = 1.5 + r() * 2.5
    g.beginPath(); g.moveTo(x, yy)
    while (yy < 512) { yy += 26 + r() * 24; x += (r() - 0.5) * 14; g.lineTo(x, yy) }
    g.stroke()
  }
})
const cliffMat = patchToon(new T.MeshToonMaterial({map: rep(cliffTex, 10, 2)}))

// Montar escenario completo del canon, locomotora, puentes y pueblo desertico
const set = montarCanon({T, scene, put, shape, block, dot, ctex, rep, plane, cyl, cliffMat, glow})
const {skyDome, cliffWall, floor, loco, headlight, headGlow, lampBulbMat, smokePuffs, whistleSteam, craneLoad, pickaxe, BZ1} = set

// Reflejo mineral muy sutil en el suelo de la repisa (evidence.floor === true sin parecer mojado)
PREM.premGround.value.x = 0.18
PREM.premMacro.value.x = 0.12
L.wet(floor.material, 0, {puddles: 0.04, size: 3.4, shine: 0.14, ripple: 0.002})
const injectWet = floor.material.onBeforeCompile
floor.material.onBeforeCompile = function (shader, renderer) {
  injectWet.call(this, shader, renderer)
  this.userData.senEspejo = shader.uniforms.wetMap?.value?.isTexture && shader.fragmentShader.includes('texture2D(wetMap')
  this.userData.tiempo = shader.uniforms.wetTime
  this.userData.modo = shader.uniforms.wetShow
}

// --- Actores 2D de lo-shorts ---
const inkLit = (c) => new T.MeshBasicMaterial({color: c})
const ing = crearActor({T, scene, shape, plane, put, lit: inkLit, dot, urls: ingUrls, nombre: 'Ingeniero', radios: {L: 0.068, R: 0.068}})
const obrero = crearActor({T, scene, shape, plane, put, lit: inkLit, dot, urls: obrUrls, nombre: 'ObreroTablon'})
const crew1 = crearActor({T, scene, shape, plane, put, lit: inkLit, dot, urls: obrUrls, nombre: 'ObreroGrua1'})
const crew2 = crearActor({T, scene, shape, plane, put, lit: inkLit, dot, urls: obrUrls, nombre: 'ObreroGrua2'})

for (const a of [ing, obrero, crew1, crew2]) iluminarPapel(a, {piel: 0.72, tela: 0.28})
const ING_SCALE = 0.54
ing.root.scale.setScalar(ING_SCALE)
obrero.root.scale.setScalar(0.40)
crew1.root.scale.setScalar(0.32)
crew2.root.scale.setScalar(0.32)

// Gorra rayada azul marino y blanco de maquinista (montada en head.parent, capa PEOPLE = 1)
const capTex = ctex('gorra_maquinista', 256, 128, (g) => {
  const n = 28, sw = 256 / n
  for (let i = 0; i < n; i++) {
    g.fillStyle = i % 2 === 0 ? '#1d3b66' : '#f4f7fb'
    g.fillRect(i * sw, 0, sw, 128)
  }
})
const capMat = new T.MeshStandardMaterial({map: rep(capTex, 1.4, 1), roughness: 0.55})
const navyMat = new T.MeshStandardMaterial({color: 0x162b4a, roughness: 0.50})
const engCap = new T.Group()
engCap.name = 'gorraMaquinista'
const capCrown = new T.Mesh(new T.CylinderGeometry(0.56, 0.46, 0.28, 22), capMat)
capCrown.scale.set(1.06, 1.0, 0.36)
capCrown.position.set(0, 0.48, 0.02)
const capTop = new T.Mesh(new T.SphereGeometry(0.56, 18, 10, 0, PI * 2, 0, PI * 0.45), capMat)
capTop.scale.set(1.06, 0.32, 0.36)
capTop.position.set(0, 0.60, 0.02)
const capBand = new T.Mesh(new T.CylinderGeometry(0.48, 0.48, 0.09, 20), navyMat)
capBand.scale.set(1.05, 1.0, 0.37)
capBand.position.set(0, 0.35, 0.022)
const capVisor = new T.Mesh(new RoundedBoxGeometry(0.84, 0.055, 0.30, 2, 0.02), navyMat)
capVisor.position.set(0.08, 0.30, 0.13)
capVisor.rotation.x = 0.18
engCap.add(capCrown, capTop, capBand, capVisor)
engCap.scale.setScalar(0.88)
engCap.position.y = 0.04
engCap.traverse((o) => { o.layers.set(PEOPLE); o.userData.keepLayer = true })
ing.root.getObjectByName('head').parent.add(engCap)

// --- Arco de sierra (hacksaw) 3D con mango y gripAnchor ---
const saw = put(new T.Group(), -0.46, 0.18, 0.52)
saw.name = 'serrucho'
const sawSteel = new T.MeshStandardMaterial({color: 0x262934, roughness: 0.38, metalness: 0.72})
const sawBladeMat = new T.MeshStandardMaterial({color: 0xe6ecf2, roughness: 0.22, metalness: 0.88})
const sawWood = new T.MeshStandardMaterial({color: 0xc27038, roughness: 0.65})
// Hoja metalica horizontal a lo largo de X local (largo 0.42 m)
block(sawBladeMat, 0, 0, 0, 0.44, 0.022, 0.005, 0, saw)
// Arco en U superior
block(sawSteel, 0, 0.13, 0, 0.46, 0.022, 0.016, 0.004, saw)
block(sawSteel, 0.22, 0.065, 0, 0.022, 0.14, 0.016, 0.004, saw)
block(sawSteel, -0.22, 0.065, 0, 0.022, 0.14, 0.016, 0.004, saw)
// Mango naranja-madera en el extremo izquierdo (-X) hacia el ingeniero
const handle = block(sawWood, -0.29, 0.04, 0, 0.14, 0.042, 0.036, 0.012, saw)
handle.rotation.z = -0.35
const gripAnchor = new T.Object3D()
gripAnchor.position.set(-0.29, 0.055, 0)
saw.add(gripAnchor)
const GRIP_R = 0.024

// Chispas doradas al serruchar el riel (capa L.AIR)
const sparks = Array.from({length: 4}, () => glow(-0.46, 0.18, 0.52, 0xfff0a0, 0.32, 0.0))

// Sombras de contacto bajo actores y polvo desertico sutil
const shIng = contactShadow(scene, -0.82, 0.008, 0.44, 0.34, 0.22, 0.58)
const shObr = contactShadow(scene, 15.25, 0.125, BZ1, 0.22, 0.16, 0.55)
const dust = L.dust(55, [-3.0, 0.2, -6.0], [18.0, 4.5, 32.0], '#ffe8b8', 0.022, 0.28)

window.ready = Promise.all([ing.ready, obrero.ready, crew1.ready, crew2.ready])

const ENG_POS = [-0.76, 0.02, 0.46]
const OBR_POS = [15.28, 0.12, BZ1]
const _gripW = new T.Vector3()
const _touchDir = new T.Vector3(-0.35, 0.92, 0.15).normalize()

function worldToActor(wPos, actorPos, scale) {
  return [(wPos.x - actorPos[0]) / scale, (wPos.y - actorPos[1]) / scale, (wPos.z - actorPos[2]) / scale]
}

function updateLocomotive(f) {
  // Avanza desde Z = -10.5 (tunel) -> -7.0 (F048) -> -1.4 (F096, entra a la izq) -> +2.4 (F110)
  let lz
  if (f <= 48) lz = mix(-10.5, -7.0, f / 48)
  else if (f <= 96) lz = mix(-7.0, -1.6, (f - 48) / 48)
  else if (f <= 112) lz = mix(-1.6, 2.6, (f - 96) / 16)
  else lz = 2.6 + (f - 112) * 0.32
  loco.position.set(0, 0.165, lz)
  loco.updateMatrixWorld(true)

  // Humo oscuro saliendo de la chimenea (en F110-F112 barra brevemente la lente como transicion organica)
  for (const p of smokePuffs) {
    const age = (p.phase + f * 0.028) % 1.0
    p.sp.position.set(
      0.08 * sin(f * 0.2 + p.phase * 12) + age * 0.35,
      2.38 + age * 3.8,
      0.98 - age * 2.4,
    )
    const sc = 0.65 + age * 2.45
    p.sp.scale.setScalar(sc)
    p.sp.material.opacity = 0.86 * (1 - age * age)
  }
  // Chorro de vapor blanco del silbato en F032-F046
  const wOp = f >= 32 && f <= 46 ? 0.88 * sin(((f - 32) / 14) * PI) : 0.0
  whistleSteam.material.opacity = wOp
  whistleSteam.visible = wOp > 0.01
  whistleSteam.scale.set(0.32 + wOp * 0.16, 0.8 + wOp * 1.4, 1)
}

function applyAll(f) {
  const s = situarCamara(cam, f)
  // Domo de cielo sigue siempre a la camara para quedar dentro de far = 80
  skyDome.position.copy(cam.position)

  updateLocomotive(f)

  // Posicion de la sierra: F000-F050 serruchando en la brecha del riel; despues junto al ingeniero
  const sawPhase = sin(f * 0.68)
  if (f <= 50) {
    saw.position.set(-0.46 + 0.045 * sawPhase, 0.195 + 0.008 * Math.abs(sawPhase), 0.52)
    saw.rotation.set(0.06, -0.12, -0.48)
  } else {
    const liftK = ramp(f, 50, 62)
    saw.position.set(
      mix(-0.46, -0.78, liftK),
      mix(0.195, 0.48, liftK),
      mix(0.52, 0.68, liftK),
    )
    saw.rotation.set(0.15, -0.25, mix(-0.48, -1.25, liftK))
  }
  saw.updateMatrixWorld(true)
  gripAnchor.getWorldPosition(_gripW)

  // Chispas en el corte del riel (F005-F044)
  for (let i = 0; i < sparks.length; i++) {
    const cyc = (f + i * 3) % 12
    const active = f <= 46 && cyc < 3
    sparks[i].visible = active
    if (active) {
      const t = cyc / 2
      sparks[i].material.opacity = (1 - t) * 0.95
      sparks[i].position.set(-0.46 + (i - 1.5) * 0.06 * t, 0.18 + 0.14 * t, 0.52 + (i % 2 ? 0.04 : -0.04) * t)
      sparks[i].scale.setScalar(0.28 * (1 - t * 0.5))
    }
  }

  // --- 1) Ingeniero joven ---
  const standK = ramp(f, 50, 64)
  const stepBackK = ramp(f, 84, 96)
  const ingPos = [ENG_POS[0] - stepBackK * 0.36, ENG_POS[1], ENG_POS[2] + stepBackK * 0.12]
  const handLR = 0.068 * ING_SCALE
  const touchW = _gripW.clone().addScaledVector(_touchDir, GRIP_R + handLR)
  const touchLocal = worldToActor(touchW, ingPos, ING_SCALE)

  let ingHandL = touchLocal
  if (f > 50) {
    const holdLocal = worldToActor(new T.Vector3(-0.78 - stepBackK * 0.36, 0.72, 0.62), ingPos, ING_SCALE)
    ingHandL = mix3(touchLocal, holdLocal, standK)
  }
  const ingHandR = mix3([-0.38, 1.08, 0.28], [-0.42, 1.48, 0.16], standK)
  const ingBlink = blinkAt(f, [18, 66])
  const ingMood = ingBlink > 0.5 ? 'blink'
    : f < 78 ? 'sly'
    : f < 90 ? 'wait'
    : 'squint'

  const ingPose = {
    hips: [0, mix(0.64, 1.24, standK) + (f <= 48 ? 0.02 * Math.abs(sawPhase) : 0), 0],
    turn: mix(0.32, 0.95, ramp(f, 56, 86)),
    lean: [mix(0.32, 0.02, standK) + (f <= 48 ? 0.03 * sawPhase : 0) - ramp(f, 92, 102) * 0.14, mix(0.14, 0.04, standK)],
    head: {turn: mix(0.28, 0.85, ramp(f, 68, 92)), tilt: mix(-0.10, 0.06, standK)},
    handL: ingHandL,
    handR: ingHandR,
    footR: {p: [-0.22, 0.04, -0.04], heading: 0.22},
    footL: {p: [0.22, 0.04, 0.12], heading: 0.38},
  }

  // --- 2) Obrero en la punta del tablon (F226-F244 mirando al abismo) ---
  const dropK = ramp(f, 214, 224)
  const obrPose = {
    hips: [0, 1.20, 0],
    turn: 1.55, // mira hacia +X (hacia el abismo)
    lean: [0.28 + dropK * 0.18, 0.04],
    head: {turn: 1.55, tilt: -0.18 - dropK * 0.14},
    handR: [0.25, 1.38, -0.18],
    handL: [0.25, 1.38, 0.18],
    footR: {p: [-0.08, 0.04, -0.08], heading: 1.55},
    footL: {p: [0.08, 0.04, 0.08], heading: 1.55},
  }
  const obrMood = f < 216 ? 'wait' : f < 228 ? 'shock' : 'sad'

  // --- 3) 2 obreros de relleno junto a la grua del puente ---
  const crewPose = {
    hips: [0, 1.20, 0],
    turn: 1.2,
    lean: [0.08, 0.02],
    head: {turn: 1.1, tilt: 0.02 * sin(f * 0.15)},
    handR: [0.35, 1.55, -0.1],
    handL: [0.35, 1.55, 0.1],
    footR: {p: [-0.1, 0.04, -0.08], heading: 1.2},
    footL: {p: [0.1, 0.04, 0.08], heading: 1.2},
  }

  const actors = [
    [ing, ingPos, ING_SCALE, ingPose, ingMood, f < 130],
    [obrero, OBR_POS, 0.40, obrPose, obrMood, f >= 120 && f < 265],
    [crew1, [11.2, 0.08, BZ1 + 0.30], 0.32, crewPose, 'wait', f >= 120 && f < 260],
    [crew2, [10.4, 0.08, BZ1 - 0.28], 0.32, crewPose, 'sly', f >= 120 && f < 260],
  ]
  for (const [act, pos, sc, pose, mood, vis] of actors) {
    act.root.visible = vis
    if (!vis) continue
    const off = v(pos)
    act.root.position.copy(off)
    const localCam = {position: cam.position.clone().sub(off).multiplyScalar(1 / sc)}
    const axes = solvePose(pose, localCam.position.clone().sub(v(pose.hips)).normalize())
    const pts = {}
    for (const [k, val] of Object.entries(axes)) {
      if (val && val.isVector3) pts[k] = val.toArray()
    }
    act.cast({points: pts, hips: pose.hips, head: pose.head}, localCam, f, mood)
    act.root.updateMatrixWorld(true)
  }
  shIng.visible = f < 130
  shIng.position.set(ingPos[0], 0.025, ingPos[2])
  shObr.visible = f >= 120 && f < 265

  // Viga de la grua balanceandose suavemente y pico cayendo al abismo (F215..F258)
  craneLoad.rotation.z = 0.08 * sin(f * 0.09)
  if (f < 215) {
    pickaxe.position.set(15.36, 0.16, BZ1)
    pickaxe.rotation.set(0, 0, 0.08)
  } else {
    const dt = (f - 215) / 30
    pickaxe.position.set(15.38 + dt * 0.28, 0.16 - 5.2 * dt * dt, BZ1 + 0.05 * dt)
    pickaxe.rotation.set(dt * 3.2, dt * 1.8, dt * 5.8)
  }
  pickaxe.visible = f >= 140 && f < 260
  dust.position.y = 0.15 * sin(f * 0.03)

  // Mover suavemente el centro de sombras con la camara tras salir de la escena inicial
  if (f < 118) {
    sun.target.position.set(0, 0, 1)
    sun.position.set(18, 22, 12)
  } else if (f < 258) {
    sun.target.position.set(13, 0, BZ1)
    sun.position.set(31, 22, BZ1 + 10)
  } else {
    sun.target.position.set(50, 3.5, BZ1)
    sun.position.set(68, 24, BZ1 + 12)
  }
  sun.target.updateMatrixWorld()

  return s
}

// Separar efectos transparentes y sprites a capa L.AIR (sin contorno negro)
scene.traverse((m) => {
  if (m.userData?.keepLayer || m.name === 'placa7') return
  if (m.isSprite) m.layers.set(L.AIR)
  else if (m.material?.transparent && m.material.alphaTest === 0) m.layers.set(L.AIR)
})

// Distancia real esfera-esfera entre handL del ingeniero y gripAnchor del serrucho
function medirSierra() {
  const hand = ing.root.getObjectByName('handL')
  const hp = hand.getWorldPosition(new T.Vector3())
  const hr = hand.getWorldScale(new T.Vector3()).x
  const gp = gripAnchor.getWorldPosition(new T.Vector3())
  return hp.distanceTo(gp) - (hr + GRIP_R)
}

window.checkTouch = () => {
  const gaps = []
  for (let f = 0; f <= 46; f++) {
    applyAll(f)
    gaps.push(medirSierra())
  }
  return gaps
}

window.draw = async (f) => {
  const s = applyAll(f)
  if (floor.material.userData.tiempo) floor.material.userData.tiempo.value = f / 30
  L.setFocus(Math.min(40, cam.position.distanceTo(new T.Vector3(...s.target))))
  await L.render()

  const iBody = ing.root.getObjectByName('body')
  const point = (o) => o.getWorldPosition(new T.Vector3()).project(cam).toArray()

  window.evidence = {
    frame: f,
    cam: cam.position.toArray(),
    fov: cam.fov,
    contact: f <= 46 ? [medirSierra()] : null,
    ingHead: point(ing.root.getObjectByName('head')),
    loco: point(loco),
    common: scene.getObjectById(ing.root.id) === ing.root && scene.getObjectById(loco.id) === loco,
    shadow: !!(iBody.castShadow && iBody.customDepthMaterial?.map && sun.shadow.map && floor.receiveShadow),
    light: !!(cliffWall.material.userData.premium && headlight.intensity > 0 && iBody.material.isMeshLambertMaterial && sun.shadow.camera.layers.test(iBody.layers)),
    floor: !!floor.material.userData.senEspejo,
    cards: iBody.geometry.type === 'PlaneGeometry',
    programCount: R.info.programs.length,
  }
  return window.FRAME.toDataURL('image/png').split(',')[1]
}

window.variantes = async () => {
  const roots = [ing.root, loco, cliffWall]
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

  const oldH = headlight.intensity
  const oldE = lampBulbMat.emissiveIntensity
  const oldG = headGlow.material.opacity
  headlight.intensity = 0
  lampBulbMat.emissiveIntensity = 0
  headGlow.material.opacity = 0
  const sinFaro = await one()
  headlight.intensity = oldH
  lampBulbMat.emissiveIntensity = oldE
  headGlow.material.opacity = oldG

  const oldSun = sun.intensity
  sun.intensity = 0
  const sinSol = await one()
  sun.intensity = oldSun
  await L.render()
  return {sinSombra, seco, sinFaro, sinSol}
}
