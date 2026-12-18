// Prueba de 10 s (300 cuadros) usando lo-shorts: Profesor viejito amargado con lentes descubre a dos alumnos pasandose copia
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {makeLook} from 'lo-fuentes/sen/cartoon/look.js'
import {ctex, rep, beam, stoneHD} from 'lo-fuentes/cartoon-3d/templates/bridge/paint'
import {patchToon, PREM} from 'lo-fuentes/animated/code/src/engine/look/premium'
import {contactShadow} from 'lo-fuentes/winklore/kit/light'
import {solvePose} from 'lo-fuentes/winklore/kit/character/skeleton'
import {ramp, blinkAt, mix, mix3} from 'lo-fuentes/winklore/kit/character/motion'
import {crearActor} from 'lo-actor'
import {fox} from 'lo-zorro'
import {montarAula} from './aula-set'
import {interiorDia,iluminarPapel} from 'lo-luz'
import {situarCamara} from './aula-camara'
import profUrls from 'lo-aula/profesor/cards.js'
import frenteUrls from 'lo-aula/alumno_frente/cards.js'
import atrasUrls from 'lo-aula/alumno_atras/cards.js'

const W = window.W || 1080
const H = W * 16 / 9
const {sin, cos, PI, exp, abs} = Math

const L = makeLook({
  W, H, fov: 48,
  exposure: 1.06,
  lineWidth: 1.1 * W / 1080,
  blur: 0.42 * W / 1080,
  bg: '#77c7ff',
  fog: '#a4caf4',
  fogDensity: 0.020,
  bloom: [0.045, 0.21, 2.05],
  seed: 91,
})
const {renderer: R, scene, camera: cam} = L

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

const halo = ctex('luz_aula', 128, 128, (g) => {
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

// Iluminacion escolar realista: luz solar diagonal + lampara del profesor suave + relleno frio
const {sun}=interiorDia(T,scene)
const deskLampLight = put(new T.PointLight(0xffb84d, 1.08, 4.4, 1.4), -1.86, 1.30, -1.07)
const roomFill = put(new T.PointLight(0x90dbff, 4.7, 8.0, 1.4), 2.5, 3.0, -1.2)

// Piso encerado escolar + reflejo de Sen (sin patchToon en el piso!)
const tiles = ctex('roble',1024,1024,(g,rnd)=>{
  const pal=['#bc754a','#c98a52','#bd8151','#bb7744','#bc7849','#cd8749']
  g.fillStyle='#633b31';g.fillRect(0,0,1024,1024)
  for(let j=0;j<16;j++)for(let i=-1;i<2;i++){
    const x=i*512+(j%2)*256,y=j*64
    g.fillStyle=pal[Math.floor(rnd()*pal.length)]
    g.fillRect(x+1,y+1,510,62)
    g.fillStyle='#ffdaa45c';g.fillRect(x+1,y+1,510,2)
    for(let k=0;k<28;k++){
      const h=y+4+rnd()*56, w=x+2+352*rnd()
      g.lineWidth=.6+rnd()*1.4;g.strokeStyle=k%3?'#5b2f221e':'#fff0cd32'
      g.beginPath();g.moveTo(w,h);g.bezierCurveTo(w+36,h+4,w+66,h-4,w+70+80*rnd(),h);g.stroke()
    }
    g.fillStyle='#75412e'
    for(const xx of [x+11,x+501]) for(const yy of [y+14,y+50]) {
      g.beginPath();g.arc(xx,yy,2,0,7);g.fill()
    }
  }
})
const floor = shape(plane, new T.MeshStandardMaterial({map: rep(tiles, 4, 4), roughness: 0.45}), 0, 0, 0)
floor.scale.set(14, 14, 1)
floor.rotation.x = -PI / 2

PREM.premGround.value.x = 0.29
PREM.premMacro.value.x = 0.16
L.wet(floor.material, 0, {puddles: 0.10, size: 2.8, shine: 0.28, ripple: 0.014})
const injectWet = floor.material.onBeforeCompile
floor.material.onBeforeCompile = function (shader, renderer) {
  injectWet.call(this, shader, renderer)
  this.userData.senEspejo = shader.uniforms.wetMap?.value?.isTexture && shader.fragmentShader.includes('texture2D(wetMap')
  this.userData.tiempo = shader.uniforms.wetTime
  this.userData.modo = shader.uniforms.wetShow
}

// Materiales de paredes y madera
const wallMat = patchToon(new T.MeshToonMaterial({
  map: rep(stoneHD('aula_muro', ['#ead3ac', '#e9c394', '#f6ddb2', '#f3d3ab'], '#d6ae86'), 3, 2),
}))
const woodDark = new T.MeshStandardMaterial({map:beam(), color:0xffebcc, roughness: 0.72})
const woodLight = new T.MeshStandardMaterial({color: 0xffe8bb, map:beam(), roughness: 0.55})
const frameDark = new T.MeshStandardMaterial({color: 0x2b4564, roughness: 0.5, metalness: 0.35})
const brass = new T.MeshStandardMaterial({color: 0xffbb42, roughness: 0.34, metalness: 0.62})

const {backWall}=montarAula({T,scene,put,shape,block,dot,ctex,rep,plane,cyl,wallMat,woodDark,woodLight,brass,frameDark})
// Pizarron verde "EXAMEN FINAL" en pared trasera-izquierda
const boardTex = ctex('pizarron_examen', 1024, 512, (g) => {
  g.fillStyle = '#126255'
  g.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 65; i++) {
    g.fillStyle = `rgba(255,255,255,${0.015 + (i % 3) * 0.01})`
    g.fillRect((i * 73) % 980, (i * 41) % 480, 60, 8)
  }
  g.fillStyle = '#f8f5e6'
  g.font = '900 94px Arial Black, Arial'
  g.textAlign = 'center'
  g.fillText('EXAMEN FINAL', 512, 130)
  g.fillStyle = '#ffe08a'
  g.font = '700 44px Comic Sans MS, Arial'
  g.fillText('x² + 5x - 6 = 0     ¡SIN COPIAR!', 512, 245)
  g.fillStyle = '#bce6d0'
  g.font = '700 38px Arial'
  g.fillText('Tiempo  10 min      •      En silencio', 512, 345)
})
block(woodDark, -0.55, 2.25, -3.59, 3.55, 1.78, 0.09, 0.03)
shape(plane, new T.MeshStandardMaterial({map: boardTex, roughness: 0.85}), -0.55, 2.25, -3.53).scale.set(3.32, 1.56, 1)
// Repisa de tizas y borrador
block(woodDark, -0.55, 1.37, -3.47, 3.45, 0.07, 0.16)
block(0xf8fafc, -1.25, 1.43, -3.45, 0.11, 0.03, 0.03)
block(0x7c2d12, -0.95, 1.43, -3.45, 0.18, 0.05, 0.07)

// Reloj escolar arriba del pizarron con manecilla animada
const clockGroup = put(new T.Group(), -0.55, 3.52, -3.56)
shape(cyl, frameDark, 0, 0, 0, clockGroup).rotation.x = PI / 2
clockGroup.children[0].scale.set(0.32, 0.06, 0.32)
shape(cyl, new T.MeshBasicMaterial({color: 0xf8f5e8}), 0, 0, 0.02, clockGroup).rotation.x = PI / 2
clockGroup.children[1].scale.set(0.27, 0.05, 0.27)
const clockHand = block(0x1e293b, 0, 0.09, 0.05, 0.02, 0.18, 0.02, 0, clockGroup)
const clockMin = block(0xdc2626, 0.06, 0.02, 0.052, 0.14, 0.015, 0.02, 0, clockGroup)

// Números y marcas del reloj aplicados en el plano del dial.
for(let i=0;i<12;i++) {
 const a=i*PI/6
 block(0x59352e,.223*sin(a),.223*cos(a),.042,.018,i%3?.031:.059,.01,0,clockGroup).rotation.z=-a
}

// Escritorio grande del profesor (izquierda, X=-1.82, Z=-0.55)
const profDesk = put(new T.Group(), -1.78, 0, -0.55)
block(woodDark, 0, 0.84, 0, 0.86, 0.08, 1.72, 0.025, profDesk)
block(0x773623, 0.04, 0.40, -0.58, 0.74, 0.80, 0.46, 0.02, profDesk)
block(0x773623, 0.04, 0.40, 0.58, 0.74, 0.80, 0.46, 0.02, profDesk)
block(0x69362c, 0.36, 0.46, 0, 0.04, 0.70, 0.74, 0, profDesk)
// Lampara clasica de escritorio con pantalla verde
block(brass, -0.18, 0.90, -0.52, 0.22, 0.04, 0.22, 0.01, profDesk)
block(brass, -0.18, 1.15, -0.52, 0.035, 0.48, 0.035, 0, profDesk)
shape(new T.ConeGeometry(0.18, 0.18, 16), new T.MeshStandardMaterial({color: 0x166534, emissive: 0x22c55e, emissiveIntensity: 0.28}), -0.08, 1.38, -0.52, profDesk)
// Pila de examenes y libro rojo
block(0xf8fafc, 0.08, 0.91, 0.15, 0.32, 0.06, 0.24, 0.005, profDesk)
block(0xb91c1c, -0.12, 0.90, 0.48, 0.26, 0.05, 0.32, 0.01, profDesk)
// Taza del profesor (brinca en F222!)
const mug = put(new T.Group(), 0.12, 0.94, -0.32, profDesk)
shape(cyl, 0xf1f5f9, 0, 0, 0, mug).scale.set(0.065, 0.13, 0.065)
// Silla del profesor detras del escritorio
const asa=shape(new T.TorusGeometry(.045,.011,8,22),0xe0e7f5,.060,0,0,mug)
shape(cyl,0x633126,0,.0655,0,mug).scale.set(.057,.001,.057)
for (const z of [-.56,.56]) {
  for(const y of [.30,.55,.78]){
    block(woodDark,.42,y,z,.028,.195,.38,.01,profDesk)
    dot(brass,.45,y,z,.032,.023,.023,profDesk)
  }
}
const profChair = put(new T.Group(), -2.35, 0, -0.55)
block(woodDark, 0, 0.46, 0, 0.48, 0.06, 0.48, 0.015, profChair)
block(woodDark, -0.22, 0.78, 0, 0.06, 0.62, 0.46, 0.015, profChair)
for (const lx of [-0.2, 0.2]) for (const lz of [-0.2, 0.2]) block(frameDark, lx, 0.23, lz, 0.04, 0.46, 0.04, 0, profChair)

// Helper para pupitres escolares + silla + hoja examen + mochila
function buildDesk(x, z, backpackCol, hasBoy = true) {
  const g = put(new T.Group(), x, 0, z)
  block(woodLight, -0.25, 0.74, 0, 0.62, 0.05, 0.94, 0.02, g)
  block(frameDark, -0.25, 0.60, 0, 0.50, 0.18, 0.78, 0, g)
  for (const dx of [-0.50, 0.00]) for (const dz of [-0.40, 0.40]) block(frameDark, dx, 0.36, dz, 0.04, 0.72, 0.04, 0, g)
  // Silla
  block(woodLight, 0.26, 0.43, 0, 0.44, 0.05, 0.44, 0.01, g)
  block(woodLight, 0.46, 0.69, 0, 0.05, 0.48, 0.42, 0.01, g)
  for (const sx of [0.06, 0.45]) for (const sz of [-0.18, 0.18]) block(frameDark, sx, 0.215, sz, 0.035, 0.43, 0.035, 0, g)
  // Pasadores, borde y franja esmaltada de los pupitres.
  block(0x247080,-.25,.647,.4,.50,.112,.015,0,g)
  for(const dx of [-.43,-.07])dot(brass,dx,.65,.415,.015,.015,.01,g)
  if (hasBoy) {
    // Hoja de examen y lapiz
    block(0xfff9e6, -0.24, 0.77, 0.04, 0.28, 0.01, 0.36, 0, g)
    for(let n=0;n<7;n++)block(n?0x899dc6:0x4a5e8e,-.24,.776,.16-.039*n,n?.21:.15,.001,n?.003:.009,0,g)
    block(0xe44a35,-.331,.776,.04,.003,.001,.31,0,g)
    const lapiz=put(new T.Group(),-.22,.78,-.18,g)
    lapiz.rotation.y=.4
    block(0xffa215,0,0,0,.16,.018,.018,.003,lapiz)
    block(0xed5246,.085,0,0,.02,.019,.019,.003,lapiz)
    shape(new T.ConeGeometry(.012,.035,7),0xffdd9f,-.097,0,0,lapiz).rotation.z=PI/2
    dot(0x302131,-.114,0,0,.006,.004,.004,lapiz)
    // Mochila en el piso
    block(backpackCol, -0.28, 0.21, -0.58, 0.26, 0.40, 0.20, 0.04, g)
  } else {
    block(0x38bdf8, -0.24, 0.79, 0.08, 0.26, 0.05, 0.32, 0.01, g)
  }
  return g
}

buildDesk(0.11, -0.40, 0x2563eb, true)   // Carpeta alumno de adelante
buildDesk(1.22, -0.20, 0xdc2626, true)   // Carpeta alumno de atras
buildDesk(-0.15, -2.05, 0x475569, false) // Fila fondo izquierda
buildDesk(1.25, -1.90, 0x475569, false)  // Fila fondo derecha

// Anverso legible con respuestas manuscritas.
const cheatTex = ctex('copia_papel', 256, 192, (g) => {
  g.fillStyle = '#fffdf5'
  g.fillRect(0, 0, 256, 192)
  g.strokeStyle = '#94a3b8'
  g.lineWidth = 6
  g.strokeRect(4, 4, 248, 184)
  g.fillStyle = '#dc2626'
  g.font = '900 40px Arial'
  g.fillText('1) B  2) C', 26, 62)
  g.fillStyle = '#2563eb'
  g.font = '700 32px Arial'
  g.fillText('3) x = 1', 26, 114)
  g.fillText('4) 100%', 26, 158)
})
const copia = shape(
  new RoundedBoxGeometry(0.204, 0.144, 0.008, 2, 0.002),
  new T.MeshStandardMaterial({map: cheatTex, roughness: 0.8}),
  1.15, 0.82, -0.25,
)
copia.geometry.computeBoundingBox()
const semiejes=copia.geometry.boundingBox.getSize(new T.Vector3()).multiplyScalar(.5)

// Actores 2D de lo-shorts (profesor + alumno adelante + alumno atras)
const prof = crearActor({T, scene, shape, plane, put, lit: (c) => new T.MeshBasicMaterial({color: c}), dot, urls: profUrls, nombre: 'Profesor'})
const frente = crearActor({T, scene, shape, plane, put, lit: (c) => new T.MeshBasicMaterial({color: c}), dot, urls: frenteUrls, nombre: 'AlumnoFrente'})
const atras = crearActor({T, scene, shape, plane, put, lit: (c) => new T.MeshBasicMaterial({color: c}), dot, urls: atrasUrls, nombre: 'AlumnoAtras'})

for (const a of [prof, frente, atras]) iluminarPapel(a)
prof.root.scale.setScalar(0.66)
frente.root.scale.setScalar(0.60)
atras.root.scale.setScalar(0.60)

// Lentes 3D montados sobre la cabeza del profesor
const gafas = new T.Group()
gafas.name = 'gafasProfesor'
const lensMat = new T.MeshBasicMaterial({color: 0xbae6fd, transparent: true, opacity: 0.085, side: T.DoubleSide})
const lensL = new T.Mesh(new T.TorusGeometry(0.142, 0.020, 10, 24), brass)
lensL.position.set(-0.162, 0, 0)
const lensR = new T.Mesh(new T.TorusGeometry(0.142, 0.020, 10, 24), brass)
lensR.position.set(0.162, 0, 0)
const glassL = new T.Mesh(new T.CircleGeometry(0.135, 20), lensMat)
glassL.position.set(-0.165, 0, -0.003)
const glassR = new T.Mesh(new T.CircleGeometry(0.135, 20), lensMat)
glassR.position.set(0.165, 0, -0.003)
const bridge = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.09, 8), brass)
bridge.rotation.z = PI / 2
gafas.add(lensL, lensR, glassL, glassR, bridge)
gafas.traverse((o) => o.layers.set(1))
const profHeadNode = prof.root.getObjectByName('head')
profHeadNode.parent.add(gafas)
const glassesGlint = glow(-1.8, 1.5, -0.5, 0xffffff, 0.235, 0.0, scene)

// El Zorro del canal con panuelo rojo viendo todo desde la esquina frontal izquierda
const foxCanvas = document.createElement('canvas')
foxCanvas.width = 480
foxCanvas.height = 460
const foxCtx = foxCanvas.getContext('2d',{willReadFrequently:true})
const foxTex = new T.CanvasTexture(foxCanvas)
foxTex.colorSpace = T.SRGBColorSpace
const foxPlane = shape(
  plane,
  new T.MeshLambertMaterial({map: foxTex, emissiveMap: foxTex, alphaTest: 0.45, side: T.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.53}),
  -0.95, 0.44, 1.15,
)
foxPlane.scale.set(0.88, 0.85, 1)
foxPlane.layers.set(1)
foxPlane.customDepthMaterial = new T.MeshDepthMaterial({depthPacking: T.RGBADepthPacking, map: foxTex, alphaTest: 0.45, side: T.DoubleSide})
const foxShadow = contactShadow(scene, -0.95, 0.006, 1.15, 0.27, 0.14, 0.67)

const shadows = [prof, frente, atras].map(() => contactShadow(scene, 0, 0.006, 0, 0.34, 0.22, 0.70))
const motes = L.dust(75, [-3.0, 0.8, -3.3], [3.0, 4.4, 2.2], '#ffe0a3', 0.013, 0.42)

window.ready = Promise.all([prof.ready, frente.ready, atras.ready])

// Calcula poses por cuadro (300 frames = 10.00 s)
function evalPoses(f) {
  // 1) Profesor (en -2.18, 0, -0.55)
  const standK = ramp(f, 214, 223)
  const slamK = ramp(f, 218, 222) * (1 - ramp(f, 224, 232))
  const glareK = ramp(f, 152, 174)
  const profTurn = mix(1.05, 0.92, glareK)
  const profHeadTurn = mix(0.25, 0.78, glareK) + ramp(f, 170, 210) * 0.25
  const profHips = [0, mix(0.74, 1.26, standK), 0]
  const profHandR = mix3(
    [0.52, 1.405, -0.05 + sin(f * 0.22) * 0.06],
    [0.65, 1.805 - slamK * .4027, 0.05],
    standK,
  )
  const profHandL = f < 160
    ? [0.42, 1.425, 0.27]
    : f < 214
      ? mix3([.42,1.425,.27],[.427,2.29-.13*ramp(f,165,195),.39],ramp(f,160,174)) // Baja sus lentes con la mano izquierda!
      : mix3([.427,2.16,.39],[1.04,1.78,.22],ramp(f,214,221)) // Senala acusador sobre el fondo claro!
  const profPose = {
    hips: profHips,
    turn: profTurn,
    lean: [0, mix(0.14, 0.26, standK)],
    head: {turn: profHeadTurn, tilt: mix(-0.08, -0.02, glareK) - standK * 0.08},
    handR: profHandR,
    handL: profHandL,
    footR: {p: [0.22, 0.04, 0.12], heading: 1.05},
    footL: {p: [0.16, 0.04, -0.14], heading: 0.95},
  }
  const profBlink = blinkAt(f, [28, 102, 150, 206, 268])
  const profMood = profBlink > .5 ? 'blink' : f<142?'chew':f<176?'open':f<194?'shock':f<214?'chew':f<235?'squint':f<258?'horror':'wait'

  // 2) Alumno de adelante (en +0.40, 0, -0.40)
  const lookBackK = ramp(f, 74, 96) - ramp(f, 146, 172)
  const reachBackK = ramp(f, 94, 120) - ramp(f, 134, 154)
  const jumpF = ramp(f, 221, 228)
  const frenteHips = [0, 0.72 + jumpF * 0.20 * sin(Math.min(PI, (f - 221) * 0.35)), 0]
  const frenteHandR = f < 94
    ? [-0.36, 1.32 + sin(f * 0.25) * 0.03, -0.06]
    : f < 154
      ? mix3([-0.36, 1.34, -0.06], [(.946-.102-.069*.60-.40)/.60,1.625,.118/.60], reachBackK)
      : f < 222
        ? [-.36,1.34,-.06]
        : mix3([-.36,1.34,-.06],[-.72,2.52,.15],ramp(f,222,228))
  const frenteHandL = mix3([-.35,1.386,.15],[.64,2.38,.05],ramp(f,222,229))
  const frentePose = {
    hips: frenteHips,
    turn: -0.95 + lookBackK * 0.42 + jumpF * 0.18,
    lean: [0, 0.12 - jumpF * 0.20],
    head: {turn: -0.35 + lookBackK * 1.15, tilt: lookBackK * 0.12 - jumpF * 0.10},
    handR: frenteHandR,
    handL: frenteHandL,
    kneePoleR:[-.8,.1,-.55], kneePoleL:[-.47,.06,.62],
    footR: {p: [-.51,.04,-.20], heading: -0.95},
    footL: {p: [-.32,.04,.24], heading: -0.95},
  }
  const fBlink = blinkAt(f, [42, 136, 198, 268])
  const fMood = fBlink > 0.5 ? 'blink' : f < 74 ? 'wait' : f < 130 ? 'sly' : f < 164 ? 'grin' : f < 222 ? 'sly' : f < 252 ? 'shock' : 'panic'

  // 3) Alumno de atras (en +1.50, 0, -0.20)
  const reachFwdK = ramp(f, 58, 120) - ramp(f, 134, 158)
  const jumpA = ramp(f, 222, 229)
  const atrasHips = [0, 0.72 + jumpA * 0.18 * sin(Math.min(PI, (f - 222) * 0.35)), 0]
  const atrasHandL = f < 222
    ? mix3([-0.47, 1.54, .16], [(.946+.102+.080*.60-1.50)/.60,1.625,-.082/.60], reachFwdK)
    : mix3([-.47,1.54,.16],[.64,2.36,.05],ramp(f,224,231))
  const atrasHandR = mix3([-.38,1.38,.16],[-.68,2.38,-.15],ramp(f,224,231))
  const atrasPose = {
    hips: atrasHips,
    turn: -0.95 - jumpA * 0.1,
    lean: [0, 0.08 + reachFwdK * 0.17 - jumpA * 0.16],
    head: {turn: mix(.48,-.52,ramp(f,0,14))-.43*reachFwdK + jumpA * 0.3, tilt: -.1*(1-ramp(f,0,14))+.08*reachFwdK},
    handR: atrasHandR,
    handL: atrasHandL,
    kneePoleR:[-.8,.1,-.55], kneePoleL:[-.47,.06,.62],
    footR: {p: [-.51,.04,-.20], heading: -0.95},
    footL: {p: [-.32,.04,.24], heading: -0.95},
  }
  const aBlink = blinkAt(f, [18, 86, 156, 240])
  const aMood = aBlink > 0.5 ? 'blink' : f < 7 ? 'wait' : f < 58 ? 'sly' : f < 134 ? 'open' : f < 222 ? 'wait' : f < 248 ? 'shock' : 'horror'

  return {
    prof: {pos: [-2.18, 0, -0.55], scale: 0.66, pose: profPose, mood: profMood, glareK, slamK},
    frente: {pos: [0.40, 0, -0.40], scale: 0.60, pose: frentePose, mood: fMood},
    atras: {pos: [1.50, 0, -0.20], scale: 0.60, pose: atrasPose, mood: aMood},
  }
}

// La cámara sigue la mirada, el intercambio y el destino final de la nota.
function applyAll(f) {
  const s = situarCamara(cam,f)

  const st = evalPoses(f)
  const items = [
    [prof, st.prof],
    [frente, st.frente],
    [atras, st.atras],
  ]
  for (let idx = 0; idx < items.length; idx++) {
    const [act, info] = items[idx]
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
    shadows[idx].position.set(info.pos[0], 0.006, info.pos[2])
  }

  // Ajustar lentes del profesor (se deslizan hacia abajo e inclinan cuando los baja para mirar furioso!)
  const faceX = prof.root.getObjectByName('face').position.x
  const glassDrop = ramp(f, 165, 195) * (1 - ramp(f, 224, 240))
  const dropY = 0.073 - 0.130 * glassDrop
  gafas.position.set(faceX, dropY, 0.055)
  gafas.rotation.x = 0.28 * glassDrop
  const gWorld = new T.Vector3()
  gafas.getWorldPosition(gWorld)
  glassesGlint.position.set(gWorld.x + 0.08, gWorld.y + 0.04, gWorld.z + 0.06)
  glassesGlint.material.opacity = f >= 170 && f < 214 ? 0.36 * sin((f - 170) / 44 * PI) : 0.0

  const hA=atras.root.getObjectByName('handL').getWorldPosition(new T.Vector3())
  const hF=frente.root.getObjectByName('handR').getWorldPosition(new T.Vector3())
  const recibido=ramp(f,120,129)
  copia.position.copy(hA).addScaledVector(new T.Vector3(1,0,0),-(.102+.048))
  copia.position.lerp(hF.clone().add(new T.Vector3(.102+.0414,0,0)),recibido)
  copia.rotation.set(-.46-.77*ramp(f,134,154),0,0)
  if (f>=222) {
    // El golpe manda la prueba al único testigo que no está matriculado.
    const t=Math.min(1,(f-222)/35)
    copia.position.set(mix(.327,-.96,t),.801*(1-t)+.012*t+5.08*t*(1-t),mix(-.436,1.49,t))
    copia.rotation.set(mix(-1.23,1.5*PI,t),0,2*PI*t-.17*t)
  }

  // Taza saltando al golpear la mesa en F222
  const mugHop = f >= 222 && f < 236 ? Math.max(0, 0.12 * sin(((f - 222) / 14) * PI)) : 0
  mug.position.y = 0.945 + mugHop

  // Reloj y motas de polvo
  clockHand.rotation.z = -(f / 30) * 0.55
  clockMin.rotation.z = -(f / 30) * 2.2
  motes.position.y = 0.10 * sin(f * 0.04)
  motes.position.x = 0.14 * cos(f * 0.025)

  // Zorro del canal en primer termino izquierdo
  const fc = fox({
    mode: f >= 252 && f<266 ? 'hop' : 'sit',
    expr: f >= 284 ? 'wink' : f >= 222 ? 'shock' : 'happy_play',
    facing: 1,
    scale: 1,
  }, f / 30)
  foxCtx.clearRect(0, 0, 480, 460)
  foxCtx.drawImage(fc, 0, 0, 480, 460)
  foxTex.needsUpdate = true
  // Anclar el último píxel opaco de las patas al suelo, con salto controlado.
  const pix=foxCtx.getImageData(0,0,480,460).data
  let j=pix.length-1
  while(j>=3 && pix[j]<115) j-=4
  foxPlane.position.y=.85*((Math.floor(j/1920)+1)/460-.50)+.004+.14*Math.max(0,sin(PI*Math.min(1,Math.max(0,(f-252)/13))))
  foxPlane.lookAt(cam.position.x, foxPlane.position.y, cam.position.z)
  foxShadow.position.set(-.92,.006,1.15)

  return s
}

scene.traverse((m) => {
  if (m.material?.transparent && m !== glassL && m !== glassR) m.layers.set(L.AIR)
  if (m.isSprite && m !== glassesGlint) m.layers.set(L.AIR)
})

window.draw = async (f) => {
  const s = applyAll(f)
  if (floor.material.userData.tiempo) floor.material.userData.tiempo.value = f / 30
  L.setFocus(cam.position.distanceTo(new T.Vector3(...s.target)))
  await L.render()

  const bodyProf = prof.root.getObjectByName('body')
  const point = (o) => o.getWorldPosition(new T.Vector3()).project(cam).toArray()
  const gapTouch = f>=120&&f<=129 ? [medirPapel(atras,'handL'),medirPapel(frente,'handR')] : null

  window.evidence = {
    frame: f,
    cam: cam.position.toArray(),
    fov: cam.fov,
    contact: gapTouch,
    profHead: point(prof.root.getObjectByName('head')),
    frenteHead: point(frente.root.getObjectByName('head')),
    atrasHead: point(atras.root.getObjectByName('head')),
    board: point(backWall),papel:point(copia),
    common: scene.getObjectById(prof.root.id) === prof.root && scene.getObjectById(copia.id) === copia,
    shadow: !!(bodyProf.castShadow && bodyProf.customDepthMaterial?.map && sun.shadow.map && floor.receiveShadow),
    light: !!(backWall.material.userData.premium && deskLampLight.intensity > 0 && bodyProf.material.isMeshLambertMaterial && sun.shadow.camera.layers.test(bodyProf.layers)),
    floor: !!floor.material.userData.senEspejo,
    cards: bodyProf.geometry.type === 'PlaneGeometry',
    programCount: R.info.programs.length,
  }
  return window.FRAME.toDataURL('image/png').split(',')[1]
}

// Distancia esfera-caja en coordenadas de la hoja. Las dos manos deben llegar
// a extremos opuestos. En la versión previa el punto se infería de la propia mano.
function medirPapel(act,name) {
 const hand=act.root.getObjectByName(name)
 const p=copia.worldToLocal(hand.getWorldPosition(new T.Vector3()))
 const r=hand.getWorldScale(new T.Vector3()).x
 if((act===atras ? p.x : -p.x)<semiejes.x) throw Error('Las manos deben sujetar extremos opuestos de la nota')
 const d=[Math.abs(p.x)-semiejes.x,Math.abs(p.y)-semiejes.y,Math.abs(p.z)-semiejes.z]
 return Math.hypot(...d.map(x=>Math.max(0,x)))+Math.min(0,Math.max(...d))-r
}
window.checkTouch=()=>{
 const gaps=[]
 for(let f=120;f<=129;f++){
   applyAll(f)
   gaps.push(medirPapel(atras,'handL'),medirPapel(frente,'handR'))
 }
 return gaps
}

window.variantes = async () => {
  const actors = [prof.root, frente.root, atras.root]
  const before = new Map()
  const one = async () => {
    await L.render()
    return window.FRAME.toDataURL('image/png').split(',')[1]
  }
  for (const r of actors) {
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

  const oldI = deskLampLight.intensity
  deskLampLight.intensity = 0
  const sinLampara = await one()
  deskLampLight.intensity = oldI

  await L.render()
  const oldSun=sun.intensity
  sun.intensity=0
  const sinSol=await one()
  sun.intensity=oldSun
  await L.render()
  return {sinSombra, seco, sinLampara,sinSol}
}

