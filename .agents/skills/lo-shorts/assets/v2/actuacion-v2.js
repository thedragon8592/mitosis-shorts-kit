// Coreógrafo unificado v2 para lo-shorts.
// Fusiona: Animated rig.tsx (06_bruja_mentalista: blend entre acciones, backOut,
// respiración, gaze 3/4), WinkLore skeleton/motion (columna curva, pies plantados),
// y Rick Style toonrig.py (mono_cubic, human_pole, snap_interp facial, acento vocal).
import {local} from 'lo-fuentes/winklore/kit/character/skeleton'
import {stepWalk, walk as walk3, blinkAt as blinkWink} from 'lo-fuentes/winklore/kit/character/motion'
import {interpolarRostro, parametrosRostro} from './rostro.js'

const TAU = Math.PI * 2
const {sin, cos, abs, min, max, pow, atan2, hypot} = Math

export const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
export const mix = (a, b, t) => a + (b - a) * t
export const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
export const smooth = t => { const u = clamp(t); return u * u * (3 - 2 * u) }
export const smoother = t => { const u = clamp(t); return u * u * u * (u * (6 * u - 15) + 10) }
export const backOut = t => {
  const u = clamp(t), c = 1.75
  return 1 + (c + 1) * pow(u - 1, 3) + c * pow(u - 1, 2)
}
const hash = n => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const pos = x => max(0, x)

// Interpolación Hermite cúbica monótona (Fritsch-Carlson de toonrig.py).
// Recibe claves [[frame, valor], ...] ordenadas por frame. Suave y sin rebotes indeseados.
export function curvaCubica(claves, f) {
  if (!claves?.length) return 0
  if (claves.length === 1 || f <= claves[0][0]) return claves[0][1]
  const n = claves.length
  if (f >= claves[n - 1][0]) return claves[n - 1][1]
  const xs = claves.map(k => k[0]), ys = claves.map(k => k[1])
  const d = []
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / Math.max(1e-6, xs[i + 1] - xs[i]))
  const m = [0]
  for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) * .5)
  m.push(0)
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b
    if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i] }
  }
  let idx = 0
  for (let j = 0; j < n - 1; j++) if (xs[j] <= f) idx = j
  const h = xs[idx + 1] - xs[idx], t = (f - xs[idx]) / h
  const h00 = 2 * t ** 3 - 3 * t ** 2 + 1
  const h10 = t ** 3 - 2 * t ** 2 + t
  const h01 = -2 * t ** 3 + 3 * t ** 2
  const h11 = t ** 3 - t ** 2
  return h00 * ys[idx] + h10 * h * m[idx] + h01 * ys[idx + 1] + h11 * h * m[idx + 1]
}

// Convierte inclinación local (adelante, lado) a lean/bend mundial [x, z] de WinkLore skeleton.ts.
function leanLocal(turn, fwd, side = 0) {
  return [fwd * sin(turn) - side * cos(turn), fwd * cos(turn) + side * sin(turn)]
}

// Polos anatómicos (human_pole de toonrig.py): rodillas hacia el frente, codos hacia atrás/afuera.
function polosHumanos(turn, frenteR, frenteL) {
  const fx = sin(turn), fz = cos(turn)
  const rx = -cos(turn), rz = sin(turn)
  return {
    elbowPoleR: [-fx * (.72 - .35 * frenteR) + rx * .68, -.38, -fz * (.72 - .35 * frenteR) + rz * .68],
    elbowPoleL: [-fx * (.72 - .35 * frenteL) - rx * .68, -.38, -fz * (.72 - .35 * frenteL) - rz * .68],
    kneePoleR: [fx * .95 + rx * .26, .08, fz * .95 + rz * .26],
    kneePoleL: [fx * .95 - rx * .26, .08, fz * .95 - rz * .26],
  }
}

// Parpadeo orgánico determinista (4 cuadros cada 2.5-4.0 s, con doble parpadeo ocasional).
export function parpadeoNatural(f, semilla = 1) {
  const per = 76 + Math.floor(hash(semilla * 3.17) * 48)
  const off = Math.floor(hash(semilla + 9.4) * per)
  const ph = (f + off) % per
  const cyc = Math.floor((f + off) / per)
  const c1 = ph < 4 ? [.55, 1, 1, .45][ph] : 0
  const dbl = hash(cyc * 1.73 + semilla) > .72 && ph >= 7 && ph < 10 ? [.6, 1, .4][ph - 7] : 0
  return max(c1, dbl)
}

function basePose(c) {
  const {t, s, turn, sentado} = c
  const br = sin((TAU * t) / 3.25 + s)
  const ws = sin((TAU * t) / 6.15 + s * 2.1)
  const hipY = (sentado ? .73 : 1.24) + .012 * br
  const swayX = sentado ? .008 * ws : .026 * ws
  const hips = [swayX * cos(turn), hipY, -swayX * sin(turn)]
  const ftR = sentado
    ? {p: local([0, 0, 0], turn, .20, .04, .48), heading: turn - .08, toe: 0}
    : {p: local([0, 0, 0], turn, .21, .034, .05), heading: turn - .14, toe: 0}
  const ftL = sentado
    ? {p: local([0, 0, 0], turn, -.20, .04, .48), heading: turn + .08, toe: 0}
    : {p: local([0, 0, 0], turn, -.21, .034, -.04), heading: turn + .14, toe: 0}
  const lag = sin((TAU * t) / 3.25 + s - .75)
  const hR = sentado
    ? local(hips, turn, .36, .34 + .02 * lag, .40)
    : local(hips, turn, .38 + .02 * lag, .12 + .025 * lag, .10)
  const hL = sentado
    ? local(hips, turn, -.36, .34 + .02 * lag, .40)
    : local(hips, turn, -.38 - .02 * lag, .12 + .025 * lag, .10)
  return {
    hips,
    turn,
    lean: leanLocal(turn, .025 * br, -.022 * ws),
    bend: leanLocal(turn, .015 * br, -.018 * ws),
    head: {turn: 0, tilt: .028 * sin((TAU * t) / 4.6 + s * 1.4) + .018 * ws, dx: 0, dy: .006 * br, hatY: 0, hatTilt: 0},
    handR: hR,
    handL: hL,
    footR: ftR,
    footL: ftL,
    squash: 1 + .013 * br,
    frontR: 0,
    frontL: 0,
  }
}

function clonarEstado(st) {
  return {
    hips: st.hips.slice(),
    turn: st.turn,
    lean: st.lean.slice(),
    bend: st.bend.slice(),
    head: {...st.head},
    handR: st.handR.slice(),
    handL: st.handL.slice(),
    footR: {p: st.footR.p.slice(), heading: st.footR.heading, toe: st.footR.toe ?? 0},
    footL: {p: st.footL.p.slice(), heading: st.footL.heading, toe: st.footL.toe ?? 0},
    squash: st.squash,
    frontR: st.frontR,
    frontL: st.frontL,
  }
}

export function mezclarEstados(a, b, k) {
  const t = smooth(k)
  return {
    hips: mix3(a.hips, b.hips, t),
    turn: mix(a.turn, b.turn, t),
    lean: [mix(a.lean[0], b.lean[0], t), mix(a.lean[1], b.lean[1], t)],
    bend: [mix(a.bend[0], b.bend[0], t), mix(a.bend[1], b.bend[1], t)],
    head: {
      turn: mix(a.head.turn ?? 0, b.head.turn ?? 0, t),
      tilt: mix(a.head.tilt ?? 0, b.head.tilt ?? 0, t),
      dx: mix(a.head.dx ?? 0, b.head.dx ?? 0, t),
      dy: mix(a.head.dy ?? 0, b.head.dy ?? 0, t),
      hatY: mix(a.head.hatY ?? 0, b.head.hatY ?? 0, t),
      hatTilt: mix(a.head.hatTilt ?? 0, b.head.hatTilt ?? 0, t),
    },
    handR: mix3(a.handR, b.handR, t),
    handL: mix3(a.handL, b.handL, t),
    footR: {p: mix3(a.footR.p, b.footR.p, t), heading: mix(a.footR.heading, b.footR.heading, t), toe: mix(a.footR.toe ?? 0, b.footR.toe ?? 0, t)},
    footL: {p: mix3(a.footL.p, b.footL.p, t), heading: mix(a.footL.heading, b.footL.heading, t), toe: mix(a.footL.toe ?? 0, b.footL.toe ?? 0, t)},
    squash: mix(a.squash ?? 1, b.squash ?? 1, t),
    frontR: mix(a.frontR ?? 0, b.frontR ?? 0, t),
    frontL: mix(a.frontL ?? 0, b.frontL ?? 0, t),
  }
}

// 20+ Acciones expresivas (Animated 06_bruja_mentalista + Rick's Clips + WinkLore).
export const ACCIONES = {
  idle: c => basePose(c),

  talk: c => {
    const p = basePose(c), B = 15, q = c.f + c.s * 7
    const bi = Math.floor(q / B), bt = (q % B) / B, e = backOut(bt * 2.2)
    const gestosR = [
      [.54, .76, .52], [.46, .96, .62], [.38, .62, .46], [.62, .88, .44], [.44, 1.05, .56],
    ]
    const g0 = gestosR[Math.floor(hash(bi - 1 + c.s) * gestosR.length)]
    const g1 = gestosR[Math.floor(hash(bi + c.s) * gestosR.length)]
    const r = mix3(g0, g1, e)
    p.handR = local(p.hips, p.turn, r[0], r[1], r[2])
    const alt = sin(q * .14)
    p.handL = mix3(local(p.hips,p.turn,-.40,.20,.14),
      local(p.hips,p.turn,-.42,.48+.12*alt,.34),smooth((alt+.16)/.8))
    p.lean = leanLocal(p.turn, .06 + .03 * sin(q * .12), .03 * sin(q * .09))
    p.head.tilt += .04 * sin(q * .14)
    p.frontR = .35
    return p
  },

  point: c => {
    const p = basePose(c), e = backOut(c.lf / 9)
    const jab = .06 * pow(pos(sin(c.f * .26 + c.s)), 4)
    p.handR = mix3(p.handR, local(p.hips, p.turn, .28, .94 + jab * .4, .92 + jab), e)
    p.handL = mix3(p.handL, local(p.hips, p.turn, -.38, .28, .12), e)
    p.lean = leanLocal(p.turn, .14 * e, -.04 * e)
    p.bend = leanLocal(p.turn, .08 * e, 0)
    p.frontR = e
    return p
  },

  pointUp: c => {
    const p = basePose(c), e = backOut(c.lf / 8)
    const bob = .05 * sin(c.f * .28 + c.s)
    p.handR = mix3(p.handR, local(p.hips, p.turn, .34, 1.82 + bob, .26), e)
    p.handL = mix3(p.handL, local(p.hips, p.turn, -.38, .28, .14), e)
    p.squash *= 1 + .04 * e
    p.frontR = .7 * e
    return p
  },

  present: c => {
    const p = basePose(c), e = backOut(c.lf / 9), w = sin(c.f * .18 + c.s)
    p.handR = mix3(p.handR, local(p.hips, p.turn, .68, .82 + .06 * w, .56), e)
    p.handL = mix3(p.handL, local(p.hips, p.turn, -.68, .82 - .06 * w, .56), e)
    p.squash *= 1 + .03 * e
    p.lean = leanLocal(p.turn, .05 * e, .04 * w)
    p.frontR = p.frontL = .4 * e
    return p
  },

  think: c => {
    const p = basePose(c), e = smooth(c.lf / 8)
    p.handR = mix3(p.handR, local(p.hips, p.turn, .06, 1.06, .42), e)
    p.handL = mix3(p.handL, local(p.hips, p.turn, .20, .54, .36), e)
    p.head.tilt += .09 * e + .02 * sin(c.t * 1.8)
    p.lean = leanLocal(p.turn, .04 * e, .03 * e)
    p.frontR = p.frontL = e
    return p
  },

  cross: c => {
    const p = basePose(c), e = smooth(c.lf / 8)
    p.handR = mix3(p.handR, local(p.hips, p.turn, -.32, .62, .38), e)
    p.handL = mix3(p.handL, local(p.hips, p.turn, .30, .54, .34), e)
    p.head.tilt += .06 * e
    p.lean = leanLocal(p.turn, -.04 * e, .03 * e)
    if (!c.sentado) p.footR.toe = -.28 * pow(pos(sin(c.f * .52)), 2)
    p.frontR = p.frontL = e
    return p
  },

  shrug: c => {
    const p = basePose(c), u = (c.lf % 42) / 42
    const k = smooth(u / .22) * (1 - smooth((u - .68) / .24))
    p.handR = mix3(p.handR, local(p.hips, p.turn, .74, .92, .38), k)
    p.handL = mix3(p.handL, local(p.hips, p.turn, -.74, .92, .38), k)
    p.head.dy -= .04 * k
    p.head.tilt += .12 * k
    p.squash *= 1 - .05 * k
    p.frontR = p.frontL = .5 * k
    return p
  },

  proud: c => {
    const p = basePose(c), b = pos(sin((TAU * c.t) / 1.4 + c.s))
    p.handR = local(p.hips, p.turn, .34, .18, .12)
    p.handL = local(p.hips, p.turn, -.34, .18, .12)
    p.lean = leanLocal(p.turn, -.09, 0)
    p.squash *= 1.04 + .015 * b
    p.hips[1] += .02 * b
    p.head.tilt -= .04
    return p
  },

  smug: c => {
    const p = ACCIONES.proud(c)
    p.head.tilt = .08 + .02 * sin(c.t * 1.5)
    p.handR = local(p.hips, p.turn, .42, .48, .28)
    p.frontR = .4
    return p
  },

  eureka: c => {
    const p = basePose(c)
    // Anticipación corta (4 f) -> salto con estiramiento -> asentamiento suave.
    const ant = c.lf < 5 ? sin((c.lf / 5) * Math.PI) : 0
    const hop = c.lf >= 4 && c.lf < 16 ? sin(((c.lf - 4) / 12) * Math.PI) : 0
    const settle = c.lf >= 15 && c.lf < 24 ? sin(((c.lf - 15) / 9) * Math.PI) : 0
    const e = backOut((c.lf - 3) / 8)
    p.hips[1] += -.06 * ant + .20 * hop - .03 * settle
    if(!c.sentado){
      p.footL.p[1]+=.25*hop
      p.footR.p[1]+=.22*hop
    }
    p.squash *= 1 - .09 * ant + .11 * hop - .06 * settle
    p.handR = mix3(p.handR, local(p.hips, p.turn, .86, 1.74, .12), e)
    p.handL = mix3(p.handL, local(p.hips, p.turn, -.56, .88, .36), e)
    p.head.hatY = .14 * hop - .03 * settle
    p.head.hatTilt = -.16 * hop
    p.lean = leanLocal(p.turn, -.05 * hop, -.04 * e)
    p.frontR = .65 * e
    return p
  },

  workBend: c => {
    const p = basePose(c), w = sin(c.f * .16 + c.s)
    p.lean = leanLocal(p.turn, .34 + .03 * w, .03 * cos(c.f * .11))
    p.bend = leanLocal(p.turn, .18 + .02 * w, 0)
    p.handR = local(p.hips, p.turn, .28, .66 + .04 * w, .66)
    p.handL = local(p.hips, p.turn, -.26, .62 - .03 * w, .62)
    p.head.tilt += .08
    p.frontR = p.frontL = .85
    return p
  },

  laughBend: c => {
    const p = basePose(c), ha = sin(c.f * .68 + c.s)
    const shake = abs(ha)
    p.lean = leanLocal(p.turn, .28 + .10 * shake, .05 * ha)
    p.bend = leanLocal(p.turn, .18 + .06 * shake, 0)
    p.hips[1] += .04 * shake
    p.squash *= 1 - .06 * shake + .04 * (1 - shake)
    p.handR = local(p.hips, p.turn, .46, .52 + .08 * shake, .44)
    p.handL = local(p.hips, p.turn, -.46, .52 + .08 * shake, .44)
    p.head.tilt += -.12 + .09 * ha
    p.head.hatY = .07 * shake
    p.frontR = p.frontL = .6
    return p
  },

  shockJump: c => {
    const p = basePose(c)
    const hop = c.lf < 13 ? sin((c.lf / 13) * Math.PI) : 0
    const land = c.lf >= 12 && c.lf < 20 ? sin(((c.lf - 12) / 8) * Math.PI) : 0
    const e = backOut(c.lf / 6)
    p.hips[1] += .26 * hop - .05 * land
    if(!c.sentado){
      p.footL.p[1]+=.30*hop
      p.footR.p[1]+=.36*hop
    }
    p.squash *= 1 + .13 * hop - .09 * land
    p.lean = leanLocal(p.turn, -.14 * e, 0)
    p.handR = mix3(p.handR, local(p.hips, p.turn, .76, 1.24 + .12 * hop, .34), e)
    p.handL = mix3(p.handL, local(p.hips, p.turn, -.76, 1.24 + .12 * hop, .34), e)
    p.head.hatY = .18 * hop
    p.head.hatTilt = .18 * hop
    p.frontR = p.frontL = .55 * e
    return p
  },

  panicHands: c => {
    const p = basePose(c), tr = sin(c.f * 1.15 + c.s)
    const e = backOut(c.lf / 7)
    p.handR = mix3(p.handR, local(p.hips, p.turn, .48 + .04 * tr, 1.54 + .03 * abs(tr), .24), e)
    p.handL = mix3(p.handL, local(p.hips, p.turn, -.48 + .04 * tr, 1.54 + .03 * abs(tr), .24), e)
    p.lean = leanLocal(p.turn, -.08, .05 * tr)
    p.head.tilt += .06 * tr
    p.squash *= 1 + .02 * abs(tr)
    p.frontR = p.frontL = e
    return p
  },

  cower: c => {
    const p = basePose(c), tr = sin(c.f * .95 + c.s)
    p.hips[1] -= .14
    p.squash *= .92
    p.lean = leanLocal(p.turn, .22, .03 * tr)
    p.bend = leanLocal(p.turn, .16, 0)
    p.handR = local(p.hips, p.turn, .28, 1.18, .44)
    p.handL = local(p.hips, p.turn, -.28, 1.12, .44)
    p.head.dy -= .08
    p.frontR = p.frontL = 1
    return p
  },

  slump: c => {
    const p = basePose(c), sigh = pow(pos(sin((TAU * c.t) / 2.8 + c.s)), 3)
    p.hips[1] -= .08
    p.squash *= .95 + .03 * sigh
    p.lean = leanLocal(p.turn, .18, .02 * sin(c.t))
    p.bend = leanLocal(p.turn, .14, 0)
    p.head.dy -= .04
    p.head.tilt += .08
    return p
  },

  wave: c => {
    const p = basePose(c), e = backOut(c.lf / 8), w = sin(c.f * .52 + c.s)
    p.handR = mix3(p.handR, local(p.hips, p.turn, .81 + .13 * w, 1.61 + .06 * abs(w), .12), e)
    p.head.tilt += .06 * e
    p.frontR = .6 * e
    return p
  },

  cheer: c => {
    const p = basePose(c), e = backOut(c.lf / 8), w = sin(c.f * .44 + c.s)
    p.handR = mix3(p.handR, local(p.hips, p.turn, .54 + .10 * w, 1.88, .22), e)
    p.handL = mix3(p.handL, local(p.hips, p.turn, -.54 - .10 * w, 1.88, .22), e)
    p.hips[1] += .06 * pos(sin(c.f * .44))
    p.squash *= 1 + .05 * pos(sin(c.f * .44))
    p.frontR = p.frontL = .5 * e
    return p
  },

  callPhone: c => {
    const p = basePose(c), e = smooth(c.lf / 7), urg = sin(c.f * .42 + c.s)
    p.handR = mix3(p.handR, local(p.hips, p.turn, .42, 1.44 + .02 * urg, .28), e)
    p.handL = mix3(p.handL, local(p.hips, p.turn, -.42, .68 + .04 * urg, .34), e)
    p.lean = leanLocal(p.turn, .09 * e, -.05 * e)
    p.head.tilt += -.08 * e + .03 * urg
    p.frontR = e
    p.frontL = .35 * e
    return p
  },
}

// Caminata y carrera con pies 100% plantados en el mundo (WinkLore stepWalk).
export function caminarPasos(plan, f) {
  const w = stepWalk({height: 1.24, drop: .15, width: .20, L: 1.08, ...plan}, f)
  const turn = plan.heading ?? 0
  const swing = .46 * w.forwardR
  const handR = local(w.hips, turn, .38, .24 + .10 * abs(w.forwardR), -swing)
  const handL = local(w.hips, turn, -.38, .24 + .10 * abs(w.forwardR), swing)
  return {
    hips: w.hips,
    turn,
    lean: leanLocal(turn, .12 * w.env, -.03 * w.forwardR),
    bend: leanLocal(turn, .06 * w.env, 0),
    head: {turn: 0, tilt: -.04 * w.forwardR, dx: 0, dy: 0, hatY: .05 * abs(sin(w.phi)), hatTilt: -.05 * w.forwardR},
    handR,
    handL,
    footR: w.footR,
    footL: w.footL,
    squash: 1 + .03 * cos(2 * w.phi) * w.env,
    frontR: .2,
    frontL: .2,
  }
}

// Carrera continua de la prueba del túnel. Coordenadas en metros, rumbo en
// radianes, ciclo en cuadros y fase en vueltas. El origen del rig avanza
// con la cámara en el mundo, mientras los apoyos compensan ese avance.
export function carreraTunel(f, {origen=[0,0,0], rumbo=0, velocidad=3.18,
  ciclo=16, fase=0, escala, inicio=0}={}) {
  if(!(escala>0 && ciclo>0 && velocidad>0)) throw Error('Revisa la escala, velocidad y ciclo de la carrera')
  const t=f-inicio, ph=((t/ciclo+fase)%1+1)%1, th=TAU*ph
  const avance=t*velocidad/30, span=ciclo*velocidad/(30*escala)
  const pos=local(origen,rumbo,0,0,avance)
  const y=1.12-.079*cos(th*2-1.96), pump=cos(th+.76)
  const hips=local([0,0,0],rumbo,-.055*cos(th+.4),y,.048*sin(th))
  const apoyo={}
  function pie(sign) {
    const q=(ph+(sign>0?.5:0))%1,u=max(0,(q-.35)/.65),k=sin(Math.PI*u)
    const z=q<.35?span*(.175-q):span*(-.175*cos(Math.PI*u)-.65/TAU*sin(TAU*u))
    apoyo[sign<0?'R':'L']=q<.35
    return {p:local([0,0,0],rumbo,-sign*(.196+.061*k),.041+.61*k*k*(1+.38*cos(Math.PI*u)),z),
      heading:rumbo+sign*.18,toe:-.79*k*cos(Math.PI*u)}
  }
  const mano=k=>local(hips,rumbo,-k*(.48-.084*k*pump),.68+.26*k*pump,.43+.496*k*pump)
  const st={hips,turn:rumbo-.32*pump,lean:leanLocal(rumbo,.205+.04*cos(th*2),-.046*sin(th)),bend:[0,0],
    head:{turn:rumbo+.112*sin(th),tilt:.064*pump,dy:.026*sin(th*2-.6),hatY:.036*sin(2*th-1.1),hatTilt:-.065*pump},
    handR:mano(-1),handL:mano(1),footR:pie(-1),footL:pie(1),squash:1-.027*cos(2*th-1.96),
    frontR:.50-.43*pump,frontL:.50+.43*pump}
  return {pos,accion:()=>st,apoyo,escala}
}

// Compatibilidad con los planes de pasos discretos del primer rig.
export function correrVivo(plan, f) {
  const w = stepWalk({height: 1.20, drop: .22, width: .22, L: 1.32, ...plan}, f)
  const turn = plan.heading ?? 0
  const swing = .72 * w.forwardR
  const handR = local(w.hips, turn, .40, .58 + .16 * abs(w.forwardR), -swing)
  const handL = local(w.hips, turn, -.40, .58 + .16 * abs(w.forwardR), swing)
  return {
    hips: w.hips,
    turn,
    lean: leanLocal(turn, .28 * w.env, -.05 * w.forwardR),
    bend: leanLocal(turn, .14 * w.env, 0),
    head: {turn: 0, tilt: -.06 * w.forwardR, dx: 0, dy: 0, hatY: .09 * abs(sin(w.phi)), hatTilt: -.08 * w.forwardR},
    handR,
    handL,
    footR: w.footR,
    footL: w.footL,
    squash: 1 + .05 * cos(2 * w.phi) * w.env,
    frontR: .45,
    frontL: .45,
  }
}

export {walk3, blinkWink}

// Secuenciador estilo 06_bruja_mentalista: mezcla suave de cuerpo (fadeCuerpo)
// y cambio rápido de rostro (fadeCara = 2-3 f) envuelto en micro-parpadeo natural.
export function secuencia(f, lista, {fadeCuerpo = 8, fadeCara = 3} = {}) {
  let i = 0
  while (i + 1 < lista.length && lista[i + 1][0] <= f) i++
  const cur = lista[i], prev = i > 0 ? lista[i - 1] : null
  const lf = f - cur[0]
  const kCuerpo = prev ? clamp(lf / max(1, fadeCuerpo)) : 1
  const kCara = prev ? clamp(lf / max(1, fadeCara)) : 1
  const microBlink = prev && lf >= 0 && lf <= fadeCara ? .55 * sin((lf / max(1, fadeCara)) * Math.PI) : 0
  return {
    accion: cur[1],
    emocion: cur[2] ?? 'neutral',
    extras: cur[3] ?? {},
    desde: prev ? {accion: prev[1], emocion: prev[2] ?? 'neutral', extras: prev[3] ?? {}, lf:f-prev[0]} : null,
    lf,
    kCuerpo,
    kCara,
    microBlink,
  }
}

function evaluarAccion(nombre, ctx) {
  if (typeof nombre === 'function') return nombre(ctx)
  return (ACCIONES[nombre] || ACCIONES.idle)(ctx)
}

// Función maestra: resuelve cuerpo, polos humanos, mirada 3/4 y voz silábica en 1 llamada.
export function resolverActuacion(cfg, f, camPos) {
  const {
    pos: worldPos = [0, 0, 0],
    escala = .64,
    accion: accionBase = 'idle',
    emocion: emocionBase = 'neutral',
    seq = null,
    voz = null,
    mirar = null,
    sentado = false,
    turnoBase = 0,
    semilla = 1,
    manoR = null,
    manoL = null,
    frenteR = null,
    frenteL = null,
    rostroExtra = {},
  } = cfg

  const s = seq ? secuencia(f, seq.lista || seq, seq) : {
    accion: accionBase, emocion: emocionBase, extras: {}, desde: null, lf: f, kCuerpo: 1, kCara: 1, microBlink: 0,
  }

  const ctxCur = {f, t: f / 30, lf: s.lf, s: semilla, turn: s.extras.turno ?? turnoBase, sentado: s.extras.sentado ?? sentado}
  let st = evaluarAccion(s.accion, ctxCur)
  if (s.desde && s.kCuerpo < 1) {
    const ctxPrev = {f, t: f / 30, lf: s.desde.lf, s: semilla, turn: s.desde.extras.turno ?? turnoBase, sentado: s.desde.extras.sentado ?? sentado}
    const stPrev = evaluarAccion(s.desde.accion, ctxPrev)
    st = mezclarEstados(stPrev, st, s.kCuerpo)
  } else {
    st = clonarEstado(st)
  }

  // Rostro suave (snap_interp 2-3 cuadros entre emociones).
  let rParams = s.desde && s.kCara < 1
    ? interpolarRostro(s.desde.emocion, s.emocion, s.kCara)
    : parametrosRostro(s.emocion)
  rParams.emotion = s.emocion

  // Parpadeo natural + micro-parpadeo al cambiar de emoción.
  const bNat = parpadeoNatural(f, semilla)
  rParams.blink = max(rParams.blink ?? 0, bNat, s.microBlink)

  // Solucionador de mirada 3/4 (Animated gaze): gira rostro, pupilas y cabeza hacia el objetivo.
  const objetivo = s.extras.mirar ?? mirar
  const previo = s.desde?.extras.mirar ?? mirar
  if ((objetivo || (s.desde && previo && s.kCuerpo<1)) && camPos) {
    const yawCam = atan2(camPos.x - worldPos[0], camPos.z - worldPos[2])
    function proyectar(objetivo) {
    let gX = 0, gY = 0
    if (objetivo === 'cam') {
      gX = .06 * (hash(semilla * 2.3) - .5)
    } else if (Array.isArray(objetivo)) {
      const dxW = objetivo[0] - worldPos[0]
      const dzW = objetivo[2] - worldPos[2]
      const dyW = objetivo[1] - (worldPos[1] + (st.hips[1] + 1.52) * escala)
      const screenRightX = dxW * cos(yawCam) - dzW * sin(yawCam)
      const dist = max(.6, hypot(dxW, dzW))
      gX = clamp(screenRightX / (dist * .85), -1, 1)
      gY = clamp(-dyW / (dist * 1.4), -.65, .65)
    }
    return [gX,gY]
    }
    const [ax,ay]=proyectar(previo),[bx,by]=proyectar(objetivo)
    const gX=mix(ax,bx,smooth(s.kCuerpo)), gY=mix(ay,by,smooth(s.kCuerpo))
    rParams.turn = clamp((rParams.turn ?? 0) + .62 * gX, -.92, .92)
    rParams.look = clamp((rParams.look ?? 0) + .82 * mix(ax,bx,smooth(s.kCara)), -1, 1)
    rParams.lookY = clamp((rParams.lookY ?? 0) + .68 * mix(ay,by,smooth(s.kCara)), -.8, .8)
    st.head.turn = clamp((st.head.turn ?? 0) + .45 * gX, -.9, .9)
    st.head.tilt += -.075 * gX
  } else {
    // Nunca totalmente simétrico muerto: ligero sesgo orgánico.
    const sg = hash(semilla * 1.9) > .5 ? 1 : -1
    rParams.turn = rParams.turn ?? (.18 * sg)
    rParams.look = rParams.look ?? (.22 * sg)
  }

  // Pista vocal silábica de voz_v2.py: boca clavada al audio + cabeceo y cejas en sílabas fuertes.
  const vf = voz?.frames?.[f] ?? null
  if (vf) {
    rParams.voice = vf
    if (vf.active && vf.accent > .02) {
      const acc = clamp(vf.accent)
      st.head.tilt += .042 * acc * sin(f * .33 + semilla)
      st.head.dy += .012 * acc
      st.squash *= 1 + .018 * acc
      rParams.brow_lift = clamp((rParams.brow_lift ?? 0) + .018 * acc, -.09, .115)
    }
  }

  // Sobrescrituras manuales (contactos exactos de mano o capas).
  if (s.extras.manoR || manoR) st.handR = (s.extras.manoR || manoR).slice()
  if (s.extras.manoL || manoL) st.handL = (s.extras.manoL || manoL).slice()
  if (s.extras.frenteR !== undefined || frenteR !== null) st.frontR = s.extras.frenteR ?? frenteR
  if (s.extras.frenteL !== undefined || frenteL !== null) st.frontL = s.extras.frenteL ?? frenteL
  Object.assign(rParams, s.extras.rostro || {}, rostroExtra)

  // Polos anatómicos humanos (rodillas al frente, codos naturales).
  const polos = polosHumanos(st.turn, st.frontR, st.frontL)
  const pose = {
    hips: st.hips,
    turn: st.turn,
    lean: st.lean,
    bend: st.bend,
    head: st.head,
    handR: st.handR,
    handL: st.handL,
    footR: st.footR,
    footL: st.footL,
    ...polos,
  }

  return {
    pose,
    fijaR:Boolean(manoR || s.extras.manoR),
    fijaL:Boolean(manoL || s.extras.manoL),
    vozId:voz?.actor,
    rostro: rParams,
    squash: st.squash,
    frontR: st.frontR,
    frontL: st.frontL,
    hatLag: {y: st.head.hatY ?? 0, tilt: st.head.hatTilt ?? 0},
  }
}
