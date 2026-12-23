// Actor unificado v2 para lo-shorts (Rick's Clips + Animated 06_bruja_mentalista + WinkLore + Sen).
// Corrige el pivote vertical del torso (adiós torsos hundidos), integra el rostro paramétrico
// continuo con lip-sync silábico (rostro.js), aplica squash & stretch, giro 3/4, retardo
// elástico de sombrero y extremidades con grosor Rick y capas detrás/delante del torso.
import {solvePose} from 'lo-fuentes/winklore/kit/character/skeleton'
import {contactShadow} from 'lo-fuentes/winklore/kit/light'
import {crearRostro} from './rostro.js'
import {iluminarActorV2} from './luz-v2.js'
import {resolverActuacion} from './actuacion-v2.js'

const porEscena = new WeakMap()

function cargarTarjetas(T, scene, urls) {
  let reparto = porEscena.get(scene)
  if (!reparto) porEscena.set(scene, reparto = new WeakMap())
  if (reparto.has(urls)) return reparto.get(urls)
  const cards = {}
  const entradas = Object.entries(urls).filter(([, u]) => typeof u === 'string')
  const ready = Promise.all(entradas.map(async ([k, url]) => {
    const t = await new T.TextureLoader().loadAsync(url)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    cards[k] = t
  }))
  const deck = {cards, ready}
  reparto.set(urls, deck)
  return deck
}

export function crearActorV2({
  T, scene, urls, meta = urls?.meta ?? null, nombre = meta?.identidad?.id ?? 'ActorV2', escala = meta?.escala ?? .64,
  traje = {}, sombra = true, radios = {}, iluminar = true, luzOpciones = {},
}) {
  const ficha = meta?.identidad
  const semilla=ficha ? 1+[...ficha.id].reduce((s,c)=>(31*s+c.charCodeAt(0))%163,0) : 1
  if (urls?.meta && urls.meta.huella !== meta?.huella) throw Error('Las tarjetas y la ficha pertenecen a actores distintos')
  if (ficha && (escala !== ficha.escala || Object.keys(traje).length))
    throw Error('Define vestuario y escala una vez en la ficha de '+ficha.id)
  const escolar = ficha?.tipo === 'escolar'
  const {cards, ready} = cargarTarjetas(T, scene, urls)
  const PEOPLE = 1
  const V = a => new T.Vector3(a[0], a[1], a[2])

  // Asegurar que las luces con sombra incluyan capa 0 (mundo) y capa 1 (PEOPLE).
  scene.traverse(o => {
    if (o.isLight && o.castShadow && o.shadow) {
      o.shadow.camera.layers.enable(0)
      o.shadow.camera.layers.enable(PEOPLE)
    }
  })

  const root = new T.Group()
  root.name = nombre
  root.userData.identidad = ficha
  root.scale.setScalar(escala)
  scene.add(root)

  const head = new T.Group(); head.name = 'headGroup'; root.add(head)
  const body = new T.Group(); body.name = 'bodyGroup'; root.add(body)

  const planeGeo = new T.PlaneGeometry(1, 1)
  const orbGeo = new T.SphereGeometry(1, 16, 12)
  const cylGeo = new T.CylinderGeometry(1, 1, 1, 12)

  function card(name, parent, w, h, y, z, shadow = true) {
    const mat = new T.MeshLambertMaterial({
      alphaTest: .45, side: T.DoubleSide,
      emissive: 0xffffff, emissiveIntensity: .26,
    })
    const m = new T.Mesh(planeGeo, mat)
    m.name = name
    m.position.set(0, y, z)
    m.scale.set(w, h, 1)
    m.castShadow = shadow
    m.receiveShadow = shadow
    if (shadow) {
      m.customDepthMaterial = new T.MeshDepthMaterial({
        depthPacking: T.RGBADepthPacking, alphaTest: mat.alphaTest, side: T.DoubleSide,
      })
    }
    parent.add(m)
    return m
  }

  // Geometría exacta de toonparts.py: BODY_OY = -0.35 es la posición Y del centro de cabeza,
  // por lo que cada punto yR se dibuja en canvasY = yR - 0.35 sobre el lienzo de altura 5.0 R.
  const gMeta = meta?.geom || {y0: .78, hips: [0, 2.75]}
  const hipsR = Array.isArray(gMeta.hips) ? gMeta.hips[1] : 2.75
  const y0R = gMeta.y0 ?? .78
  const neckYMesh = (2.5 - (y0R - .35)) * .5        // ~ +1.035 D desde centro de body.png
  const hipsYMesh = (2.5 - (hipsR - .35)) * .5      // ~ -0.065..+0.11 D desde centro de body.png
  const torsoSpan = Math.max(.65, neckYMesh - hipsYMesh)
  const HEAD_SZ = escolar ? 1.98 : 1.84

  const base = card('head', head, HEAD_SZ, HEAD_SZ, 0, 0, true)
  const pelo = urls.backhair ? card('backhair', head, HEAD_SZ, HEAD_SZ, 0, -.12, true) : null
  if (pelo) pelo.material.emissiveIntensity=.28
  const face = card('face', head, HEAD_SZ, HEAD_SZ, 0, .012, false)
  const hat = card('hat', head, HEAD_SZ * 1.15, HEAD_SZ * 1.35, .46, .022, true)
  hat.visible = !!urls.hat
  const shirt = card('body', body, 3, 2.5, -hipsYMesh, 0, true)
  const tails = card('tails', body, 3, 2.5, -hipsYMesh, -.045, true)
  tails.visible = !!urls.tails

  // Rostro paramétrico continuo con lip-sync (rostro.js).
  const rostro = crearRostro(T, {
    size: 768,
    ink: '#2f2228',
    ...(meta?.traje || {}),
    ...traje,
  })
  face.material.map = face.material.emissiveMap = rostro.texture
  face.material.needsUpdate = true

  // Extremidades estilo Rick (tinta carbón-ciruela cálida #362830 que nunca aplasta negros Y<12).
  const inkMat = new T.MeshLambertMaterial({
    color: 0x362830, emissive: 0x362830, emissiveIntensity: .46,
  })

  function crearSegmento(rA, rB, tipName) {
    const bar = new T.Mesh(cylGeo, inkMat)
    bar.castShadow = true
    bar.receiveShadow = false
    root.add(bar)
    const tip = new T.Mesh(orbGeo, inkMat)
    tip.name = tipName
    tip.castShadow = true
    tip.receiveShadow = false
    root.add(tip)
    const up = new T.Vector3(0, 1, 0)
    const dir = new T.Vector3()
    return (a, b, tipR = rB) => {
      dir.copy(b).sub(a)
      const len = dir.length()
      if (len < 1e-5) return
      bar.position.copy(a).lerp(b, .5)
      bar.scale.set((rA + rB) * .5, len, (rA + rB) * .5)
      bar.quaternion.setFromUnitVectors(up, dir.divideScalar(len))
      tip.position.copy(b)
      tip.scale.setScalar(tipR)
    }
  }

  const lados = ['R', 'L'].map(s => {
    const segs = [
      crearSegmento(.036, .032, 'elbow' + s),
      crearSegmento(.032, .029, 'hand' + s),
      crearSegmento(.041, .037, 'knee' + s),
      crearSegmento(.037, .033, 'ankle' + s),
      crearSegmento(.040, .038, 'toe' + s),
    ]
    const handRad = radios[s] ?? (s === 'L' ? .074 : .070)
    return {s, segs, handRad}
  })

  // Todo el actor vive en capa PEOPLE = 1 para que Sen EdgeShader no dibuje contorno extra sobre el papel.
  root.traverse(o => {
    if (!o.userData.keepLayer) o.layers.set(PEOPLE)
  })

  const shadowBlob = sombra ? contactShadow(scene, 0, .006, 0, .34 * (escala / .64), .21 * (escala / .64), .66) : null
  if (iluminar) iluminarActorV2({root}, luzOpciones)

  const _z = new T.Vector3(), _x = new T.Vector3(), _y = new T.Vector3(), _m4 = new T.Matrix4()
  function orientar(grp, at, axis, camPosLocal) {
    _z.copy(camPosLocal).sub(at).normalize()
    _x.copy(axis).cross(_z)
    if (_x.lengthSq() < 1e-6) _x.set(1, 0, 0)
    else _x.normalize()
    _y.copy(_z).cross(_x)
    grp.position.copy(at)
    grp.quaternion.setFromRotationMatrix(_m4.makeBasis(_x, _y, _z))
  }

  let listo = false
  function vincularTexturas() {
    if (listo) return
    for (const [m, key] of [[shirt, 'body'], [base, 'head'], [hat, 'hat'], [tails, 'tails'],[pelo,'backhair']]) {
      if (!m) continue
      if ((m === hat || m === tails) && !m.visible) continue
      const tex = cards[key]
      if (!tex) throw new Error('Falta tarjeta "' + key + '" en ' + nombre + '. Espera a ready.')
      m.material.map = m.material.emissiveMap = tex
      m.material.needsUpdate = true
      if (m.customDepthMaterial) {
        m.customDepthMaterial.map = tex
        m.customDepthMaterial.needsUpdate = true
      }
    }
    listo = true
  }

  // Aplica un estado ya resuelto ({pose, rostro, squash, frontR, frontL, hatLag}) o una config directa.
  function aplicar(f, cam, entrada, worldPos = null) {
    if (ficha) {
      if (entrada.id != null && entrada.id !== ficha.id) throw Error('Cambio de identidad en '+ficha.id)
      if (entrada.escala != null && entrada.escala !== escala) throw Error('Cambio de escala en '+ficha.id)
      if (entrada.voz && (ficha.voz===null || entrada.voz.actor!==ficha.voz || entrada.voz.fps!==30 || !entrada.voz.frames?.[f]))
        throw Error('Revisa el ID de voz y el tiempo de '+ficha.id+' en F'+f)
      if (entrada.pose && entrada.rostro?.voice && (!ficha.voz || entrada.vozId!==ficha.voz))
        throw Error('En una pose precalculada especifica vozId para '+ficha.id)
    }
    vincularTexturas()
    const posArr = worldPos || entrada.pos || [root.position.x, root.position.y, root.position.z]
    root.position.set(posArr[0], posArr[1], posArr[2])

    const estado = entrada.pose ? entrada : resolverActuacion({...entrada, semilla:entrada.semilla??semilla, pos: posArr, escala}, f, cam.position)
    const {pose, rostro: rParams = {}, squash = 1, frontR = 0, frontL = 0, hatLag = {}} = estado

    const localCamPos = cam.position.clone().sub(root.position).multiplyScalar(1 / escala)
    const hipV = V(pose.hips)
    const toCam = localCamPos.clone().sub(hipV).normalize()
    const axes = solvePose(pose, toCam)
    // El mismo ajuste tras la cinemática inversa que en la prueba del túnel.
    for(const s of ['R','L']) if(entrada.apoyo?.[s]) {
      const delta=V(pose['foot'+s].p).sub(axes['ankle'+s])
      axes['knee'+s].addScaledVector(delta,.5)
      axes['ankle'+s].add(delta)
      axes['toe'+s].add(delta)
    }
    // Con el rig común la distancia cadera-barbilla volvía a estirar todas las camisas.
    // Acortar la columna del escolar tras la IK conserva el suelo y los anclajes de pies.
    if (escolar) {
      const delta=axes.chin.clone().sub(hipV).multiplyScalar(-.19)
      axes.head.add(delta)
      axes.chin.add(delta)
      for(const side of ['L','R']) {
        axes['shoulder'+side].addScaledVector(delta,.90)
        const fijada=entrada.conservarManoMundo || entrada['mano'+side] || estado['fija'+side]
        axes['elbow'+side].addScaledVector(delta, fijada ? .45 : .87)
        if(!fijada) axes['hand'+side].addScaledVector(delta,.84)
      }
    }

    // Orientar cabeza y torso hacia cámara (cards-face-camera).
    const spineAxis = axes.chin.clone().sub(hipV)
    const chinDist = Math.max(.55, spineAxis.length())
    const sq = Math.max(.82, Math.min(1.22, squash))
    // El cuello y la cabeza se desplazan con el extremo superior de la camisa.
    // Conservar un solape de tinta durante la compresión y al girar de perfil.
    if(ficha) axes.head.addScaledVector(spineAxis,sq-1)
      .addScaledVector(axes.headAxis,escolar ? -.028 : -.064).addScaledVector(toCam,.042)
    orientar(head, axes.head, axes.headAxis, localCamPos)
    orientar(body, hipV, spineAxis, localCamPos)

    // Escala exacta del torso: pies/caderas en hipV y cuello en chin, con squash & stretch y giro 3/4.
    const camYaw = Math.atan2(cam.position.x - root.position.x, cam.position.z - root.position.z)
    const turnRel = Math.sin((pose.head?.turn ?? 0) - camYaw)
    const turnBody = Math.sin((pose.turn ?? 0) - camYaw)
    const kY = Math.max(.86, Math.min(1.30, chinDist / torsoSpan))
    const sxBody = 3.0 * (1 - .13 * Math.abs(turnBody)) / Math.sqrt(sq)
    const syBody = 2.5 * kY * sq
    shirt.scale.set(sxBody, syBody, 1)
    shirt.position.y = -hipsYMesh * kY * sq
    if (tails.visible) {
      tails.scale.set(sxBody, syBody, 1)
      tails.position.y = shirt.position.y
      tails.rotation.z = -.08 * turnBody
    }

    // Cabeza compacta estilo Rick con ligero squash & stretch y sombrero con retardo elástico.
    const hSq = 1 + (sq - 1) * .45
    base.scale.set(HEAD_SZ / Math.sqrt(hSq), HEAD_SZ * hSq, 1)
    face.scale.set(HEAD_SZ / Math.sqrt(hSq), HEAD_SZ * hSq, 1)
    if (pelo) {
      pelo.scale.copy(base.scale)
      pelo.rotation.z = (hatLag.tilt ?? 0)*.55
    }
    if (hat.visible) {
      hat.position.y = .46 + (hatLag.y ?? pose.head?.hatY ?? 0)
      hat.rotation.z = hatLag.tilt ?? pose.head?.hatTilt ?? 0
    }

    // Redibujar rostro continuo (lip-sync + mirada 3/4 + cejas + párpados).
    const finalTurn = rParams.turn !== undefined ? rParams.turn : turnRel * .65
    // El lienzo de rostro.js ya resuelve el desplazamiento en 3/4.
    face.position.x = ficha ? 0 : finalTurn * .072
    const rasgos=ficha?.rasgos || {}
    rostro.draw({...rParams, turn: finalTurn,
      brow_asym:(rParams.brow_asym||0)+(rasgos.ceja||0)})

    // Proyección exacta respecto al plano del torso: garantiza que hombros y caderas SIEMPRE
    // nazcan detrás de la camisa sin importar cuánto gire (3/4) o se incline el personaje.
    const empujarDetras = (pt, ref, margen) => {
      const d = pt.clone().sub(ref).dot(toCam)
      if (d > -margen) pt.addScaledVector(toCam, -(d + margen))
    }
    for (const {s, segs, handRad} of lados) {
      const front = s === 'R' ? frontR : frontL
      const sh = axes['shoulder' + s].clone()
      empujarDetras(sh, axes.chin, .048)
      const ha = axes['hand' + s].clone()
      const el = axes['elbow' + s].clone().lerp(sh.clone().lerp(ha, .5), .36)
      // El codo pasa de atrás hacia delante sin saltar cuando cambia la acción.
      const t=Math.max(0,Math.min(1,(front-.32)/.36))
      const mezclarPlano=(pt,back,ahead)=>{
        const d=pt.clone().sub(hipV).dot(toCam)
        const offset=Math.min(d,-back)*(1-t)+Math.max(d,ahead)*t
        pt.addScaledVector(toCam,offset-d)
      }
      mezclarPlano(el,.036,.030)
      if (!entrada.conservarManoMundo && !entrada['mano'+s] && !estado['fija'+s])
        mezclarPlano(ha,.020,.048)
      // Caderas nacen +0.08 D dentro de la camisa y SIEMPRE detrás del plano del torso.
      const hp = axes['hip' + s].clone().add(new T.Vector3(0, .08, 0))
      empujarDetras(hp, hipV, .055)
      const kn = axes['knee' + s].clone()
      empujarDetras(kn, hipV, .022)
      const an = axes['ankle' + s]
      const to = axes['toe' + s]
      segs[0](sh, el, .033)
      segs[1](el, ha, handRad)
      segs[2](hp, kn, .038)
      segs[3](kn, an, .035)
      segs[4](an, to, .039)
    }

    root.updateMatrixWorld(true)

    // Actualizar sombra de contacto bajo los pies y atenuarla al saltar.
    if (shadowBlob) {
      const lift = Math.max(0, (Math.min(axes.ankleR.y,axes.ankleL.y)-.04) * escala)
      const sc = Math.max(.55, 1 - lift * .7)
      shadowBlob.position.set(root.position.x + pose.hips[0] * escala, .006, root.position.z + pose.hips[2] * escala)
      // contactShadow ya incorpora los radios y la escala del actor en su geometría.
      shadowBlob.scale.set(sc, sc, 1)
      if (shadowBlob.material) shadowBlob.material.opacity = .66 * sc
    }
    return axes
  }

  return {
    ficha, escala,
    ready,
    root,
    rostro,
    shadowBlob,
    aplicar,
    actuar: aplicar,
    headNode: head,
    bodyNode: body,
    dispose() { rostro.dispose() },
  }
}

// Una identidad por actor durante todas las tomas. Las pistas se resuelven por ID.
export function crearElencoV2(T, scene, tarjetas, voces={}, opciones={}) {
  const actores=Object.create(null)
  const idsVoz=new Set()
  for(const [id,urls] of Object.entries(tarjetas)){
    const p=urls.meta?.identidad
    if (!p || p.id!==id) throw Error('Las tarjetas no corresponden al ID '+id)
    if (p.voz!=null) {
      if(idsVoz.has(p.voz)) throw Error('Voz duplicada '+p.voz)
      idsVoz.add(p.voz)
      if(voces[p.voz] && voces[p.voz].actor!==p.voz) throw Error('Pista cruzada en '+id)
    }
  }
  for(const id of Object.keys(voces)) if(!idsVoz.has(id)) throw Error('Voz sin personaje '+id)
  for(const [id,urls] of Object.entries(tarjetas)) {
    actores[id]=crearActorV2({T,scene,urls,luzOpciones:opciones.luzOpciones,sombra:opciones.sombra})
  }
  function actuar(id,f,cam,accion={}){
    const a=actores[id]
    if(!a) throw Error('Personaje no registrado '+id)
    if(accion.id!=null && accion.id!==id) throw Error('La acción corresponde a otro actor, no a '+id)
    const voz=a.ficha.voz==null ? null : voces[a.ficha.voz]
    if(accion.voz && accion.voz!==voz) throw Error('Asigna la voz en el elenco de '+id)
    return a.aplicar(f,cam,{...accion,id,voz})
  }
  return {actores,actuar,ready:Promise.all(Object.values(actores).map(a=>a.ready))}
}
