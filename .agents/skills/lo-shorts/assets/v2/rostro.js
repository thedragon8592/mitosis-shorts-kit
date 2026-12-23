// Facetas de cast.py/face y mouth_param (rk4), rick10.py/eye_t y brow, Animated
// charparts.ts y rig.tsx. Igual que toonparts.paint_face, el lienzo mide 4R.
// Una tarjeta RGBA por actor con trazos de pincel orgánicos y lip-sync exacto.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const firmado = x => clamp(x, -1, 1)
const mix = (a, b, t) => a + (b - a) * t
const ease = t => t * t * t * (t * (6 * t - 15) + 10)
const TAU = 2 * Math.PI

// Controles en las unidades del artista de Rick. Los extremos de mo_smile
// se reservan para alegría/remate real. Jamás se fuerza sonrisa en miedo o voz.
const base = {
  eo: .8, ew: 0, arc: 0, look: 0, lookY: 0, brow: 0, brow_lift: 0, brow_asym: 0,
  mo_open: 0, mo_smile: 0, mo_wide: .85, mo_teeth: 0, mo_asym: 0, mo_round: 0,
  red: 0, sweat: 0, wink: 0, tired: 0, vein: 0, tears: 0,
}

const gestos = {
  neutral: {},
  wait: {eo: .44, brow: -.044, tired: .43},
  blink: {eo: 0, arc: -.6},
  wink: {wink: 1, eo: .72, brow_asym: .07, mo_smile: .32, mo_asym: .7},
  sly: {eo: .64, brow: -.042, brow_asym: .06, mo_smile: .27, mo_asym: .86, look: .6},
  smirk: {eo: .76, brow: -.03, mo_smile: .23, mo_asym: .65},
  proud: {eo: .5, brow_asym: .025, mo_smile: .68, mo_asym: .18, mo_wide: 1.03},
  grin: {eo: 0, arc: 1, brow: .025, mo_open: .34, mo_smile: .92, mo_teeth: 1, mo_wide: 1.13},
  laugh: {eo: 0, arc: 1, brow: .05, mo_open: .77, mo_smile: .97, mo_teeth: 1, mo_wide: 1.18, tears: .85},
  open: {eo: .89, ew: .51, mo_open: .43, mo_wide: .68, mo_round: .78},
  shock: {eo: 1, ew: 1, brow: .1, brow_lift: .06, mo_open: .55, mo_wide: .6, mo_round: 1},
  horror: {eo: 1, ew: 1, brow: .15, brow_lift: .09, mo_open: .86, mo_wide: .82, mo_smile: -.55, mo_round: .45},
  panic: {eo: 1, ew: .98, brow: .15, brow_lift: .07, mo_open: .58, mo_wide: .60, mo_smile: -.42, mo_round: .88, sweat: 1},
  sad: {eo: .74, ew: .23, brow: .12, mo_smile: -.78, mo_wide: .95, tired: .6, tears: .45},
  chew: {eo: .43, brow: -.052, mo_smile: -.38, mo_asym: -.28},
  squint: {eo: 0, arc: -.87, brow: -.105, mo_smile: -.3, mo_open: .48, sweat: .8},
  rage: {eo: .98, ew: .25, brow: -.16, red: .36, mo_open: .59, mo_teeth: .95, mo_smile: -.62, vein: 1},
  shout: {eo: 1, ew: .55, brow: -.105, mo_open: .82, mo_teeth: .44, mo_smile: -.38},
}

const tensos = new Set(['panic', 'shock', 'horror', 'fear', 'afraid', 'scared', 'sad', 'rage', 'shout', 'squint', 'urgency', 'miedo'])

export function parametrosRostro(emotion = 'neutral') {
  return {...base, ...(gestos[emotion] || (tensos.has(emotion) ? gestos.panic : {}))}
}

// Misma curva de snap_interp (toonrig.py). t normalizado, normalmente 2–3 fotogramas.
export function interpolarRostro(a, b, t) {
  const controles = x => typeof x === 'string' ? parametrosRostro(x) : {...parametrosRostro(x.emotion), ...x}
  const p = controles(a), q = controles(b), k = ease(clamp(t)), r = {}
  for (const key of Object.keys(base)) r[key] = mix(p[key], q[key], k)
  return r
}

// Separa gesto de visema. Con una pista, el silencio o M/B/P tienen prioridad absoluta.
// Sin pista, conserva las reacciones mudas. El cabeceo de accent lo aplica el rig.
export function resolverBoca(p) {
  const v = p.voice
  const tenso = tensos.has(p.emotion) || p.fear > 0
  const o = clamp(v ? (v.shut || v.active === false ? 0 : v.open ?? 0) : p.mo_open ?? 0)
  const w = clamp(v?.wide ?? p.mo_wide ?? .85, .4, 1.4)
  const round = clamp(v ? (v.round ?? (1 - w) * 1.8) : p.mo_round ?? 0)
  const s = firmado(p.mo_smile ?? 0)
  const smile = (tenso ? Math.min(s, 0) : s) * (v ? 1 - .45 * o : 1)
  const asym = firmado(p.mo_asym ?? 0) * (1 - round) * (tenso ? .26 : 1)
  const teeth = o > 0 ? clamp(v?.teeth ?? p.mo_teeth ?? 0) * (1 - .85 * round) : 0
  const width = clamp((.186 + .046 * o) * w + .064 * Math.max(0, smile) + .016 * o, .085, tenso ? .275 : .385)
  return {open: o, wide: w, round, smile, teeth, asym, width}
}

export function crearRostro(T, opciones = {}) {
  const cfg = {...opciones, ...opciones.traje}
  const {size = 768, headk = 1, ink = '#2f2228', hair = '#492b26', moustache, chimuelo = false, glasses = false} = cfg
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const g = canvas.getContext('2d', {alpha: true})
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.generateMipmaps = false
  texture.minFilter = texture.magFilter = T.LinearFilter
  texture.name = 'lo-rostro'
  const radio = size / 4 * headk

  function linea(w, col = ink) { g.strokeStyle = col; g.lineWidth = w; g.stroke() }
  function relleno(col) { g.fillStyle = col; g.fill() }
  function oval(x, y, rx, ry, col) {
    g.beginPath(); g.ellipse(x, y, Math.max(1e-4, rx), Math.max(1e-4, ry), 0, 0, TAU); relleno(col)
  }
  function curva(x, y, m, n, a, b, w, col = ink) {
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(m, n, a, b); linea(w, col)
  }

  // Trazo de pincel orgánico con panza al 45% y puntas redondeadas (Rick + Animated charparts).
  function trazoPincel(x0, y0, cx, cy, x1, y1, w0, wm, w1, col = ink) {
    const N = 16, L = [], R = []
    for (let i = 0; i <= N; i++) {
      const t = i / N, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t
      const x = a * x0 + b * cx + d * x1
      const y = a * y0 + b * cy + d * y1
      const tx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx)
      const ty = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy)
      const len = Math.hypot(tx, ty) || 1
      const tp = t < .45 ? (t / .45) * .5 : .5 + ((t - .45) / .55) * .5
      const w = (tp < .5 ? w0 + (wm - w0) * Math.sin(Math.PI * tp) : w1 + (wm - w1) * Math.sin(Math.PI * tp)) * .5
      L.push([x - (ty / len) * w, y + (tx / len) * w])
      R.push([x + (ty / len) * w, y - (tx / len) * w])
    }
    g.beginPath()
    g.moveTo(L[0][0], L[0][1])
    for (let i = 1; i <= N; i++) g.lineTo(L[i][0], L[i][1])
    for (let i = N; i >= 0; i--) g.lineTo(R[i][0], R[i][1])
    g.closePath()
    relleno(col)
    if (w0 > .004) oval(x0, y0, w0 * .5, w0 * .5, col)
    if (w1 > .004) oval(x1, y1, w1 * .5, w1 * .5, col)
  }

  function ojo(p, side, blink, look, lookY) {
    const ew = clamp(p.ew), eo = clamp(p.eo) * (1 - blink), shut = 1 - eo
    const factor = cfg.ojos ?? 1
    const w = ((side < 0 ? .105 : .100) + .023 * ew)*factor, h = (.14 + .037 * ew)*factor
    const y = (side < 0 ? -.02 : -.04) - .016 * ew
    const x = (side < 0 ? -.27 : .25) + .03 * look
    g.save()
    g.translate(x, y + .024 * lookY)
    g.rotate((side < 0 ? -.1 : -.05) * (1 - ew))
    // El párpado recorta la elipse en vez de aplastar el ojo entero.
    const lid = mix(-h + 2 * h * mix(.38, .02, ew), .79 * h, shut)
    const half = Math.max(w * Math.sqrt(Math.max(0, 1 - (lid / h) ** 2)), w * 1.05 * shut)
    if (eo > .035) {
      g.save()
      g.beginPath(); g.rect(-w - .03, lid, 2 * w + .06, 2 * h); g.clip()
      const wide = ease(clamp((ew - .55) / .45))
      oval(0, 0, w, h, ink)
      if (wide > 0) {
        g.globalAlpha = wide
        oval(0, 0, w * .80, h * .84, '#fff9ef')
        g.clip()
        const px = .049 * look, py = .008 + .062 * lookY
        oval(px, py, .05, .069, ink)
        oval(px - .016, py - .025, .010, .014, '#fffdf0')
      }
      g.restore()
    }
    const arc = mix(firmado(p.arc), side > 0 && p.wink > .5 ? 1 : -.48, blink)
    const ext = .35 * (1 - ew) * w * eo
    const thick = (.045 + .014 * shut) * (1 - .96 * ew * eo ** 6)
    if (thick > .005) {
      trazoPincel(
        -half - ext * .25, lid + .01,
        0, lid - .013 - .155 * arc * shut,
        half + ext, lid - .006,
        thick * .62, thick * 1.12, thick * .58,
      )
    }
    if (cfg.lashes && eo>.08) {
      const dx=side*half, s=Math.min(1,eo*1.6)
      trazoPincel(dx*.80,lid+.019,dx+side*.039,lid+.005,dx+side*.070*s,lid-.041*s,.021,.034,.002)
      trazoPincel(dx*.66,lid+.009,dx+side*.01,lid-.026*s,dx+side*.012,lid-.070*s,.021,.025,.002)
    }
    if (p.tired > 0) {
      g.save(); g.globalAlpha = .48 * clamp(p.tired)
      curva(-.109, .149, -.005, .208, .097, .14, .018, '#80594d')
      g.restore()
    }
    g.restore()
  }

  function ceja(p, side, look) {
    const lift = clamp(p.brow_lift, -.09, .115)
    const by = -.347 - lift + side * clamp(p.brow_asym, -.1, .1)
    const inner = clamp(by - .035 - 1.46 * clamp(p.brow, -.2, .16), -.554, -.172)
    const outer = clamp(by + (side < 0 ? .018 : 0), -.47, -.24)
    const mid = (inner + outer) * .5
    // Cuña de grosor variable, punta hacia la sien (rick10.py/brow).
    g.save(); g.translate(.016 * look - .012, 0); g.scale(side, 1)
    g.beginPath()
    g.moveTo(.092, inner - .041)
    g.quadraticCurveTo(.25, mid - .12, .49, outer - .008)
    g.quadraticCurveTo(.505, outer, .486, outer + .014)
    g.quadraticCurveTo(.255, mid - .025, .11, inner + .055)
    g.quadraticCurveTo(.058, inner + .069, .092, inner - .041)
    g.closePath(); relleno(ink)
    g.restore()
  }

  // Evaluador cúbico para seguir el contorno exacto del labio en dientes rk4.
  function bez3(p0, p1, p2, p3, t) {
    const u = 1 - t
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ]
  }

  function boca(p, m) {
    const {open: o, width: w, round, smile, teeth, asym} = m
    const y = .357 + (moustache ? .078 : 0)
    const l = .024 * asym - .089 * smile, r = -.074 * asym - .089 * smile
    const mid = .025 * smile
    g.save(); g.translate(.018 + .018 * asym, y)
    if (o < .018) {
      trazoPincel(-w, l, 0, 2 * mid - (l + r) * .5, w, r, .030, .052, .030)
      if (asym > .38) {
        const tw = .031 * clamp((asym - .38) / .35)
        trazoPincel(w - .035, r - .042, w, r, w + .039, r + .021, tw * .5, tw, tw * .5)
      }
    } else {
      // Los bordes curvos de O y U pasan a un arco más plano para E/I.
      const depth = .451 * o
      const top = mid - depth * (.28 + .13 * round), bottom = mid + depth * (.72 - .13 * round)
      const c1 = (4 * top - (l + r) / 2) / 3, c2 = (4 * bottom - (l + r) / 2) / 3
      const handle = w * mix(.36, .98, round)
      const P0 = [-w, l], P1 = [-handle, c1], P2 = [handle, c1], P3 = [w, r]
      const B0 = [w, r], B1 = [handle, c2], B2 = [-handle, c2], B3 = [-w, l]

      // Path2D conserva el contorno exacto del labio sin verse afectado por los dientes.
      const mouthPath = new Path2D()
      mouthPath.moveTo(-w, l)
      mouthPath.bezierCurveTo(-handle, c1, handle, c1, w, r)
      mouthPath.bezierCurveTo(handle, c2, -handle, c2, -w, l)
      mouthPath.closePath()
      g.fillStyle = '#3c1826'
      g.fill(mouthPath)
      g.save()
      g.clip(mouthPath)

      // Lengua curva cálida cuando se abre la boca.
      if (depth > .095) oval(.015, bottom + .006, w * .60, depth * .36, '#e56f7b')

      // Dientes superiores curvos en baldosas estilo Rick rk4 (cast.py).
      if (teeth > .03) {
        const th = Math.min(.102, Math.max(.036, depth * .46)) * clamp(teeth * 1.12)
        const nTiles = w > .25 ? 5 : 4
        // Una banda de esmalte continua. Las divisiones oscuras hacían que cada
        // sonrisa pequeña pareciera tener piezas ausentes al reducir la imagen.
        const gapU = chimuelo === true ? .006 : -.004
        if (chimuelo !== true) {
          g.save()
          g.globalAlpha = clamp(teeth*2.4)
          g.beginPath()
          for(let i=0;i<=32;i++){
            const [x,y]=bez3(P0,P1,P2,P3,.055+.89*i/32)
            if(i===0) g.moveTo(x,y-.045)
            else g.lineTo(x,y-.045)
          }
          for(let i=32;i>=0;i--){
            const [x,y]=bez3(P0,P1,P2,P3,.055+.89*i/32)
            g.lineTo(x,y+th)
          }
          g.closePath()
          relleno('#fffaf0')
          g.restore()
        }
        for (let i = 0; i < nTiles; i++) {
          if (chimuelo === true && i === Math.floor(nTiles / 2)) continue
          const u0 = .06 + .88 * (i / nTiles) + gapU
          const u1 = .06 + .88 * ((i + 1) / nTiles) - gapU
          const ptsTop = [], ptsBot = []
          for (let k = 0; k <= 4; k++) {
            const u = mix(u0, u1, k / 4)
            const [bx, by] = bez3(P0, P1, P2, P3, u)
            ptsTop.push([bx, by - .04])
            ptsBot.push([bx, by + th])
          }
          g.beginPath()
          g.moveTo(ptsTop[0][0], ptsTop[0][1])
          for (let k = 1; k < ptsTop.length; k++) g.lineTo(ptsTop[k][0], ptsTop[k][1])
          for (let k = ptsBot.length - 1; k >= 0; k--) g.lineTo(ptsBot[k][0], ptsBot[k][1])
          g.closePath()
          g.save()
          g.globalAlpha = clamp(teeth * 2.4)
          relleno('#fffaf0')
          if (th > .05) linea(.004, '#dfcabe')
          g.restore()
        }
        // Fila inferior sutil solo cuando la boca se abre bastante (rk4).
        if (o > .52 && teeth > .35) {
          const bth = Math.min(.050, depth * .22)
          g.save()
          g.globalAlpha = clamp((o - .52) * 3.2) * clamp(teeth)
          for (let i = 0; i < 3; i++) {
            const u0 = .22 + .56 * (i / 3) - .004
            const u1 = .22 + .56 * ((i + 1) / 3) + .004
            const ptsB = [], ptsT = []
            for (let k = 0; k <= 3; k++) {
              const u = mix(u0, u1, k / 3)
              const [bx, by] = bez3(B0, B1, B2, B3, u)
              ptsB.push([bx, by + .03])
              ptsT.push([bx, by - bth])
            }
            g.beginPath()
            g.moveTo(ptsB[0][0], ptsB[0][1])
            for (let k = 1; k < ptsB.length; k++) g.lineTo(ptsB[k][0], ptsB[k][1])
            for (let k = ptsT.length - 1; k >= 0; k--) g.lineTo(ptsT[k][0], ptsT[k][1])
            g.closePath()
            relleno('#fbf6ea')
          }
          g.restore()
        }
      }
      g.restore()
      g.strokeStyle = ink
      g.lineWidth = .044
      g.stroke(mouthPath)
    }

    if ((p.toothpick ?? cfg.toothpick) && o < .22) {
      for (const [weight, color] of [[.048, ink], [.024, '#f7d393']]) {
        curva(w - .025, r, w + .12, r - .071, w + .27, r - .116, weight, color)
      }
    }
    if (moustache) {
      for (const side of [-1, 1]) {
        g.save(); g.translate(0, -.118 - .09 * o); g.scale(side, 1)
        g.beginPath(); g.moveTo(-.005, -.037)
        if (moustache === 'handlebar') {
          g.bezierCurveTo(.18, -.12, .45, .045, .52, -.167)
          g.bezierCurveTo(.63, -.10, .44, .11, .20, .054)
        } else {
          g.bezierCurveTo(.24, -.13, .426, .074, .343, .298)
          g.quadraticCurveTo(.27, .083, .18, .057)
        }
        g.quadraticCurveTo(.072, .036, -.005, .009)
        g.closePath(); relleno(hair); linea(.026); g.restore()
      }
    }
    g.restore()
  }

  function dibujarGafas(p) {
    if (!glasses) return
    const tipo = glasses === true ? 'round' : glasses
    const dark = tipo === 'dark' || tipo === 'sunglasses'
    const frameCol = dark ? '#1f1a22' : '#4a3228'
    const lensCol = dark ? 'rgba(26,24,36,0.86)' : 'rgba(204,234,252,0.22)'
    const drop = clamp(p.glassesDrop ?? 0, 0, .25)
    g.save()
    g.translate(0, -.025 + drop)
    for (const [cx, rx, ry] of [[-.265, .185, .175], [.255, .185, .175]]) {
      g.beginPath()
      if (tipo === 'square') {
        const x = cx - rx, y = -ry, w = rx * 2, h = ry * 1.75, rad = .045
        g.moveTo(x + rad, y); g.lineTo(x + w - rad, y); g.quadraticCurveTo(x + w, y, x + w, y + rad)
        g.lineTo(x + w, y + h - rad); g.quadraticCurveTo(x + w, y + h, x + w - rad, y + h)
        g.lineTo(x + rad, y + h); g.quadraticCurveTo(x, y + h, x, y + h - rad)
        g.lineTo(x, y + rad); g.quadraticCurveTo(x, y, x + rad, y)
        g.closePath()
      } else {
        g.ellipse(cx, 0, rx, ry, 0, 0, TAU)
      }
      relleno(lensCol)
      linea(.034, frameCol)
      // Reflejo diagonal sutil que nunca tapa la pupila.
      g.save()
      g.globalAlpha = dark ? .36 : .48
      trazoPincel(cx - rx * .55, -ry * .45, cx - rx * .35, -ry * .58, cx - rx * .10, -ry * .52, .012, .022, .010, '#ffffff')
      g.restore()
    }
    // Puente y patillas cortas.
    curva(-.082, -.02, -.005, -.055, .072, -.02, .032, frameCol)
    curva(-.45, -.03, -.56, -.05, -.66, -.04, .026, frameCol)
    curva(.44, -.03, .55, -.05, .65, -.04, .026, frameCol)
    g.restore()
  }

  function draw(params = {}) {
    const p = {...parametrosRostro(params.emotion), ...params}
    const turn = firmado(p.turn ?? 0), look = firmado(p.look), lookY = firmado(p.lookY)
    const m = resolverBoca(p)
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, size, size)
    g.save()
    g.setTransform(radio, 0, 0, radio, size / 2, size / 2)
    g.lineCap = g.lineJoin = 'round'
    g.beginPath(); g.ellipse(0, .012, .925, .958, 0, 0, TAU); g.clip()

    if (p.red > 0) {
      g.save(); g.globalAlpha = clamp(p.red, 0, .4)
      oval(0, 0, .94, .98, '#dc4338'); g.restore()
    }
    g.translate(.206 * turn + clamp(cfg.eye_dx ?? 0, -.085, .085), .018 * lookY)
    g.scale(1 - .18 * Math.abs(turn), 1)

    // Rubor suave de mejillas en alegría/carcajada real o personajes con blush.
    if (m.smile > .58 || cfg.blush) {
      g.save()
      g.globalAlpha = cfg.blush ? .28 : clamp((m.smile - .58) / .35) * .30
      oval(-.48, .20, .135, .072, '#ef8f8b')
      oval(.47, .20, .135, .072, '#ef8f8b')
      g.restore()
    }
    if (cfg.freckles) {
      for (const [x, y] of [[-.5, .18], [-.42, .25], [-.55, .28], [.42, .16], [.5, .24], [.38, .26]]) {
        oval(x, y, .021, .019, '#bb7045')
      }
    }
    if (cfg.stubble) {
      for (let i = 0; i < 51; i++) {
        const a = .36 + i * .047, r = .73 + .185 * (.5 + .5 * Math.sin(i * 97.2))
        oval(r * Math.cos(a), .05 + r * .935 * Math.sin(a), .012, .011, '#75616b')
      }
    }

    for (const side of [-1, 1]) {
      const b = clamp(Math.max(+(p.blink ?? 0), +(side < 0 ? p.blinkL ?? 0 : p.blinkR ?? 0), side > 0 ? p.wink : 0))
      ojo(p, side, b, look, lookY)
      ceja(p, side, look)
    }

    // Lágrimas en las comisuras exteriores (carcajada o tristeza).
    const tearsAmt = clamp(p.tears ?? 0)
    if (tearsAmt > .05) {
      for (const side of [-1, 1]) {
        g.save()
        g.translate(side * .43, .06)
        g.rotate(side * -.52)
        g.scale(tearsAmt, tearsAmt)
        g.beginPath()
        g.moveTo(0, -.07)
        g.bezierCurveTo(.048, .01, .062, .09, 0, .095)
        g.bezierCurveTo(-.062, .09, -.048, .01, 0, -.07)
        g.closePath()
        relleno('#9ed8f5'); linea(.020)
        oval(-.015, .028, .012, .022, '#ffffff')
        g.restore()
      }
    }

    boca(p, m)
    dibujarGafas(p)

    // Venita de enojo en la sien (cast.py).
    if (p.vein > .05) {
      const va = clamp(p.vein)
      g.save()
      g.translate(-.52, -.56)
      g.scale(va, va)
      for (const qx of [-1, 1]) {
        for (const qy of [-1, 1]) {
          curva(qx * .025, qy * .115, qx * .065, qy * .065, qx * .115, qy * .025, .036, '#cf2932')
        }
      }
      g.restore()
    }

    if (p.sweat > .05) {
      g.save(); g.translate(.702, -.175); g.scale(clamp(p.sweat), clamp(p.sweat))
      g.beginPath(); g.moveTo(0, -.136)
      g.bezierCurveTo(.047, -.028, .12, .081, 0, .085)
      g.bezierCurveTo(-.118, .081, -.04, -.07, 0, -.136)
      g.closePath(); relleno('#97cee8'); linea(.025)
      oval(-.024, .015, .012, .022, '#fff'); g.restore()
    }
    g.restore()
    texture.needsUpdate = true
    return m
  }

  draw()
  return {texture, draw, dispose() { texture.dispose() }}
}
