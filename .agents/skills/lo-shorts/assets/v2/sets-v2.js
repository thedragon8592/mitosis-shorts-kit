// Sets modulares 3D, pisos con reflejo Sen (L.wet), mobiliario anti-decapitación
// y subtítulos con contorno carbón (#1a1822) unificando Cartoon-3D, Animated y Aula.
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {ctex, rep, beam, stoneHD} from 'lo-fuentes/cartoon-3d/templates/bridge/paint'
import {patchToon, PREM} from 'lo-fuentes/animated/code/src/engine/look/premium'
import {montarAula} from '../prueba/aula-set.js'
import {resolverPaleta} from './paletas.js'
export {PALETAS, resolverPaleta} from './paletas.js'

export {ctex, rep, beam, stoneHD, patchToon, PREM, montarAula}

// Crea textura pintada HD de piso según ambiente.
function texturaPiso(tipo,p) {
  // El caché de Cartoon 3D usa la clave de textura. Distinguir paletas en A/B.
  const sufijo=p ? '_'+p.id+'_'+p.piso.join('')+p.junta : ''
  if (tipo === 'ajedrezLaboratorio') {
    return ctex('piso_lab_v2'+sufijo, 1024, 1024, (g, rnd) => {
      g.fillStyle = p?.junta ?? '#536270'; g.fillRect(0, 0, 1024, 1024)
      const n = 8, sz = 1024 / n
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const claro = (i + j) % 2 === 0
          const mitad = p && Math.ceil(p.piso.length/2)
          const pal = p ? (claro ? p.piso.slice(0,mitad) : p.piso.slice(mitad))
            : claro ? ['#e5dfd1', '#dfd8c7', '#ece6d8'] : ['#607d8b', '#567382', '#6a8796']
          g.fillStyle = pal[Math.floor(rnd() * pal.length)]
          g.fillRect(i * sz + 2, j * sz + 2, sz - 4, sz - 4)
          g.fillStyle = claro ? 'rgba(255,252,240,0.28)' : 'rgba(255,255,255,0.12)'
          g.fillRect(i * sz + 2, j * sz + 2, sz - 4, 3)
          for (let k = 0; k < 10; k++) {
            g.fillStyle = k % 2 ? 'rgba(42,32,36,0.045)' : 'rgba(255,255,255,0.06)'
            g.beginPath()
            g.ellipse(i * sz + 14 + rnd() * (sz - 28), j * sz + 14 + rnd() * (sz - 28), 10 + rnd() * 24, 4 + rnd() * 8, rnd() * 3, 0, Math.PI * 2)
            g.fill()
          }
        }
      }
    })
  }
  if (tipo === 'piedraImperial') {
    return stoneHD('piso_piedra_v2'+sufijo, p?.piso ?? ['#b7aa97', '#c2b4a1', '#a89c8a', '#cec0ac'], p?.junta ?? '#6c6055')
  }
  if (tipo === 'asfaltoHumido') {
    return stoneHD('piso_asfalto_v2'+sufijo, p?.piso ?? ['#3a4152', '#444b5d', '#333949', '#4c5468'], p?.junta ?? '#232836')
  }
  // Por defecto: duela de madera encerada cálida (estilo Aula / Sala de lo-shorts).
  return ctex('piso_roble_v2'+sufijo, 1024, 1024, (g, rnd) => {
    const pal = p?.piso ?? ['#bc754a', '#c98a52', '#bd8151', '#bb7744', '#bc7849', '#cd8749']
    g.fillStyle = p?.junta ?? '#633b31'; g.fillRect(0, 0, 1024, 1024)
    for (let j = 0; j < 16; j++) {
      for (let i = -1; i < 2; i++) {
        const x = i * 512 + (j % 2) * 256, y = j * 64
        g.fillStyle = pal[Math.floor(rnd() * pal.length)]
        g.fillRect(x + 1, y + 1, 510, 62)
        g.fillStyle = '#ffdaa45c'; g.fillRect(x + 1, y + 1, 510, 2)
        for (let k = 0; k < 24; k++) {
          const h = y + 4 + rnd() * 56, w = x + 2 + 352 * rnd()
          g.lineWidth = .6 + rnd() * 1.4
          g.strokeStyle = k % 3 ? '#5b2f221e' : '#fff0cd32'
          g.beginPath(); g.moveTo(w, h)
          g.bezierCurveTo(w + 36, h + 4, w + 66, h - 4, w + 70 + 80 * rnd(), h)
          g.stroke()
        }
        g.fillStyle = '#75412e'
        for (const xx of [x + 11, x + 501]) for (const yy of [y + 14, y + 50]) {
          g.beginPath(); g.arc(xx, yy, 2, 0, Math.PI * 2); g.fill()
        }
      }
    }
  })
}

// Piso con reflejo real Sen (L.wet) — NUNCA mezcla patchToon en el mismo material.
export function crearPisoEspejo(T, L, scene, opciones = {}) {
  const clave=opciones.paleta ?? L.paleta ?? scene.userData.loPaleta
  const p=clave && resolverPaleta(clave)
  const {tipo=p?.tipo??'madera', ancho=14, profundo=14, repetir=[4,4],
    roughness=.44,puddles=p?.puddles??.12,size=2.6,shine=p?.shine??.30,ripple=p?.ripple??.014}=opciones
  const tex = texturaPiso(tipo,p)
  const mat = new T.MeshStandardMaterial({map: rep(tex, repetir[0], repetir[1]), roughness})
  const floor = new T.Mesh(new T.PlaneGeometry(ancho, profundo), mat)
  floor.name = 'pisoEspejoV2'
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  floor.castShadow = false
  scene.add(floor)

  PREM.premGround.value.x = .29
  PREM.premMacro.value.x = .16
  L.wet(floor.material, 0, {puddles, size, shine, ripple})
  const injectWet = floor.material.onBeforeCompile
  floor.material.onBeforeCompile = function (shader, renderer) {
    injectWet.call(this, shader, renderer)
    this.userData.senEspejo = shader.uniforms.wetMap?.value?.isTexture && shader.fragmentShader.includes('texture2D(wetMap')
    this.userData.tiempo = shader.uniforms.wetTime
    this.userData.modo = shader.uniforms.wetShow
  }
  return floor
}

// Mesa/pupitre abierto anti-decapitación: altura 0.64 m y frente despejado entre patas
// esbeltas para que el torso completo estilo Rick's Clips y la luz al piso siempre se lean.
export function crearMesaAbierta(T, scene, opciones = {}) {
  const clave=opciones.paleta ?? scene.userData.loPaleta
  const p=clave && resolverPaleta(clave)
  const {x=0,z=0,ancho=1.18,fondo=.56,alto=.64,rotY=0,
    colorTablero=p?.mueble??0xffe6ba,colorPatas=p?.patas??0x2b4564,
    colorFaldilla=p?.acento??0x287686,conTexturaMadera=!p}=opciones
  const g = new T.Group()
  g.position.set(x, 0, z)
  g.rotation.y = rotY
  const topMat = new T.MeshStandardMaterial({
    color: colorTablero, map: conTexturaMadera ? beam() : null, roughness: .52,
  })
  const legMat = new T.MeshStandardMaterial({color: colorPatas, roughness: .48, metalness: .32})
  const trimMat = new T.MeshStandardMaterial({color: colorFaldilla, roughness: .55})

  const putMesh = (geo, mat, px, py, pz) => {
    const m = new T.Mesh(geo, mat)
    m.position.set(px, py, pz)
    m.castShadow = m.receiveShadow = true
    g.add(m)
    return m
  }
  // Tablero biselado (alto exacto en y = alto).
  putMesh(new RoundedBoxGeometry(ancho, .052, fondo, 2, .016), topMat, 0, alto - .026, 0)
  // Travesaño superior esbelto (6 cm) para que el torso y las piernas queden totalmente visibles.
  putMesh(new T.BoxGeometry(ancho - .10, .062, .028), trimMat, 0, alto - .082, fondo * .42)
  putMesh(new T.BoxGeometry(ancho - .10, .062, .028), trimMat, 0, alto - .082, -fondo * .42)
  // Cuatro patas finas con regatones.
  const px = ancho * .45, pz = fondo * .41, lh = alto - .05
  for (const sx of [-px, px]) {
    for (const sz of [-pz, pz]) {
      putMesh(new T.BoxGeometry(.042, lh, .042), legMat, sx, lh * .5, sz)
    }
  }
  scene.add(g)
  return g
}

// Domo de cielo que acompaña a la cámara dentro del far=80 de Sen look.js.
export function crearDomoCielo(T, scene, opciones = {}) {
  const clave=opciones.paleta ?? scene.userData.loPaleta
  const p=clave && resolverPaleta(clave)
  const {arriba=p?.cielo??'#166af4',medio=p?.id==='noche'?'#353779':'#44b6fa',
    horizonte=p?.horizonte??'#c6f4dc',radio=68,nubes=p?.id!=='noche'}=opciones
  const tex = ctex('cielo_vivo_v2'+[arriba,medio,horizonte,nubes].join('_'), 512, 512, (g, rnd) => {
    const gr = g.createLinearGradient(0, 0, 0, 512)
    gr.addColorStop(0, arriba)
    gr.addColorStop(.38, medio)
    gr.addColorStop(.54, horizonte)
    gr.addColorStop(1, horizonte)
    g.fillStyle = gr
    g.fillRect(0, 0, 512, 512)
    if (nubes) {
      for (let i = 0; i < 16; i++) {
        const cx = rnd() * 512, cy = 185 + rnd() * 72, rx = 32 + rnd() * 44, ry = 10 + rnd() * 14
        g.fillStyle = 'rgba(255,252,244,0.84)'
        g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill()
        g.beginPath(); g.ellipse(cx - rx * .42, cy + 4, rx * .62, ry * .76, 0, 0, Math.PI * 2); g.fill()
        g.beginPath(); g.ellipse(cx + rx * .45, cy + 5, rx * .55, ry * .72, 0, 0, Math.PI * 2); g.fill()
      }
    }
  })
  const dome = new T.Mesh(
    new T.SphereGeometry(radio, 32, 20),
    new T.MeshBasicMaterial({map: tex, side: T.BackSide, fog: false}),
  )
  dome.castShadow = dome.receiveShadow = false
  scene.add(dome)
  return {
    dome,
    seguirCamara(cam) { dome.position.copy(cam.position) },
  }
}

// Subtítulo palabra por palabra estilo Rick con borde gris carbón #1a1822 (jamás #000000).
export function dibujarSubtitulo(frameCanvas, texto, {yFrac = .70} = {}) {
  if (!texto || !frameCanvas) return
  const g = frameCanvas.getContext('2d')
  const W = frameCanvas.width, H = frameCanvas.height
  const k = W / 1080
  g.save()
  g.font = `900 ${Math.round(88 * k)}px "Arial Rounded MT Bold", "Nunito", "Arial Black", "Segoe UI Black", sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const x = W * .5, y = H * yFrac
  g.shadowColor = 'rgba(26,24,34,0.52)'
  g.shadowBlur = 16 * k
  g.shadowOffsetY = 5 * k
  g.lineWidth = Math.max(4, 15 * k)
  g.strokeStyle = '#1a1822'
  g.lineJoin = 'round'
  g.strokeText(texto, x, y)
  g.shadowColor = 'transparent'
  g.fillStyle = '#fffdf8'
  g.fillText(texto, x, y)
  g.restore()
}
