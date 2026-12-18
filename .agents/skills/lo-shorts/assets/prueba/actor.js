// Solo una. Rig de 16_rick/scene.js sobre el movimiento probado de palomitas.
// Tarjetas y luz local de 23_tunel_rick/actor.txt con la capa PEOPLE de Sen.
// Un grupo de figurantes con el mismo vestuario puede compartir las texturas.
// Conservar los materiales y las articulaciones independientes por persona.
const porEscena = new WeakMap()
function tarjetas(T, scene, urls) {
  let reparto = porEscena.get(scene)
  if (!reparto) porEscena.set(scene, reparto = new WeakMap())
  if (reparto.has(urls)) return reparto.get(urls)
  const cards = {}
  const ready = Promise.all(Object.entries(urls).map(async ([k, url]) => {
    const t = await new T.TextureLoader().loadAsync(url)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    cards[k] = t
  }))
  const deck = {cards, ready}
  reparto.set(urls, deck)
  return deck
}
export function crearActor({T, scene, shape, plane, put, lit, dot, urls, nombre='Vendedor', radios={}}) {
  const {cards, ready} = tarjetas(T, scene, urls)
  const group = p => put(new T.Group(), 0, 0, 0, p)
  const root = group(scene), head = group(root), body = group(root)
  root.name = nombre
  const PEOPLE = 1
  // Conservar tanto el decorado como las figuras al calcular la sombra, incluso
  // durante la pasada de normales de Sen que separa las capas 0 y 1.
  scene.traverse(o => {
    if (o.isLight && o.castShadow && o.shadow) {
      o.shadow.camera.layers.enable(0)
      o.shadow.camera.layers.enable(PEOPLE)
    }
  })
  function card(name, p, w, h, y, z) {
    const mat = new T.MeshLambertMaterial({
      alphaTest: .45, side: T.DoubleSide,
      emissive: 0xffffff, emissiveIntensity: .24,
    })
    const m = shape(plane, mat, 0, y, z, p)
    m.name = name
    m.scale.set(w, h, 1)
    // La cara se imprime sobre la tarjeta de cabeza. Nunca sombrea la piel.
    m.castShadow = name !== 'face'
    m.receiveShadow = name !== 'face'
    if (m.castShadow) {
      m.customDepthMaterial = new T.MeshDepthMaterial({
        depthPacking: T.RGBADepthPacking, alphaTest: mat.alphaTest, side: T.DoubleSide,
      })
    }
    return m
  }
  const base = card('head', head, 2, 2, 0, 0)
  const face = card('face', head, 2, 2, 0, .008)
  const hat = card('hat', head, 2.3, 2.7, .5, .016)
  hat.visible = !!urls.hat
  const shirt = card('body', body, 3, 2.5, .05, 0)
  base.material.color.set(0xe3dfe4)
  const ink = lit(0x321f27), V = a => new T.Vector3(...a)
  function limb(w, name) {
    const bar = shape(new T.CylinderGeometry(w, w, 1, 14), ink, 0, 0, 0, root)
    const tip = dot(ink, 0, 0, 0, w, w, w, root)
    bar.castShadow = tip.castShadow = true
    tip.name = name
    return (a, b, r = w) => {
      bar.position.copy(a).lerp(b, .5)
      bar.scale.y = a.distanceTo(b)
      bar.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize())
      tip.position.copy(b)
      tip.scale.setScalar(r)
    }
  }
  const sides = ['R', 'L'].map(s => {
    const names = ['elbow', 'hand', 'knee', 'ankle', 'toe']
    const [a, b, c, d, e] = [.033, .031, .037, .034, .041].map((w, i) => limb(w, names[i] + s))
    return p => {
      const v = k => V(p[k + s])
      const sh = v('shoulder'), ha = v('hand')
      const el = v('elbow').lerp(sh.clone().lerp(ha, .5), .55)
      a(sh, el)
      // En f51–60 el centro de la mano L sigue la superficie a 8 cm.
      // Al conservar ese radio hay contacto continuo aun con el botón hundido.
      b(el, ha, radios[s] ?? (s === 'L' ? .080 : .069))
      c(v('hip').add(new T.Vector3(0, -.104, -.14)), v('knee'))
      d(v('knee'), v('ankle'))
      e(v('ankle'), v('toe'))
    }
  })
  root.traverse(o => o.layers.set(PEOPLE))
  function orient(m, at, axis, cam) {
    const z = cam.position.clone().sub(at).normalize(), x = axis.clone().cross(z).normalize()
    m.position.copy(at)
    m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, z.clone().cross(x), z))
  }
  function cast(a, cam, f, expression) {
    const p = a.points, h = V(p.head), hip = V(a.hips)
    orient(head, h, V(p.headAxis), cam)
    orient(body, hip, V(p.chin).sub(hip), cam)
    const turn = Math.sin(a.head.turn - Math.atan2(cam.position.x - h.x, cam.position.z - h.z))
    face.position.x = turn * .103
    hat.position.y = .5 + (a.head.hatY ?? 0)
    const mood = f < 62 ? 'sly' : f < 97 ? 'proud' : f < 120 ? 'shock' : f < 148 ? 'wait'
      : f < 161 ? 'panic' : f < 183 ? 'horror' : f < 219 ? 'squint' : f < 255 ? 'sad'
      : f < 274 ? 'open' : f < 288 ? 'chew' : f < 293 ? 'grin' : 'laugh'
    const expr = expression ?? ([22, 83, 119, 241, 286].some(x => Math.abs(x - f) < 2) ? 'blink' : mood)
    for (const [m, key] of [[shirt, 'body'], [base, 'head'], [hat, 'hat'], [face, expr]]) {
      if (m === hat && !hat.visible) continue
      const texture = cards[key]
      if (!texture) throw new Error('Falta la tarjeta ' + key + '. Espera a ready antes de cast.')
      m.material.map = m.material.emissiveMap = texture
      if (m.customDepthMaterial) m.customDepthMaterial.map = texture
    }
    sides.forEach(fn => fn(p))
  }
  return {ready, cast, root}
}
