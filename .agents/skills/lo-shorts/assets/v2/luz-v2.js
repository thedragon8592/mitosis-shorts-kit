// Iluminación unificada v2 para lo-shorts.
// Reexporta interiorDia de lo-luz y suma presets calibrados a la envolvente tonal
// medida de Rick's Clips (Y 95-122, Y05 32-37, blancos < 0.4%, negros < 0.8%).
import {interiorDia} from '../prueba/luz.js'
import {makeLook} from 'lo-fuentes/sen/cartoon/look.js'
import {resolverPaleta} from './paletas.js'
export {PALETAS, resolverPaleta} from './paletas.js'
export {interiorDia}
const focos=new WeakMap()

// Una escena, un compositor Sen y una familia de luces por lugar.
// Conserva las funciones individuales para las plantillas anteriores.
export function crearLookV2(T, {paleta='dia', W=540, H=Math.round(W*16/9), luces={}, ...ajustes}={}) {
  const p=resolverPaleta(paleta)
  const L=makeLook({W,H,fov:76,exposure:p.exposure,bloom:[...p.bloom],
    bg:p.cielo,fog:p.niebla,fogDensity:p.fogDensity,
    lineWidth:1.17*W/1080,blur:.35*W/1080,...ajustes})
  const config={
    dia:[interiorDia,{potencia:3.2,rebote:1.75}],
    laboratorio:[interiorDia,{potencia:2.85,rebote:1.85}],
    exterior:[exteriorSol,{potencia:2.45,rebote:1.68,ambiente:.53}],
    noche:[nocheViva,{potencia:1.68,rebote:1.50,ambiente:.72}],
  }
  const [montar,base]=config[p.id]
  const rig=montar(T,L.scene,{...base,...luces})
  rig.sun.color.set(p.id==='noche' ? p.relleno : p.luz)
  rig.cielo.groundColor.set(p.rebote)
  if(rig.rebotePared) rig.rebotePared.color.set(p.relleno)
  L.scene.userData.loPaleta=p
  // La dirección del recorte la determina el sol real, también al orbitar.
  focos.set(L.scene,rig.sun)
  L.paleta=p
  L.luces=rig
  return L
}

// Punto emisor con luz física y un halo pequeño ocluido por la geometría.
export function crearLuzLocal(T,L,{pos=[0,2,-1],color=L.paleta?.luz??'#ffcc89',
  potencia=1.1,radio=.06,alcance=3,brillo=3.1,parent=L.scene}={}) {
  const luz=new T.PointLight(color,potencia,alcance,2)
  const emisor=new T.Mesh(new T.SphereGeometry(radio,18,12),
    new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(brillo)}))
  const cv=document.createElement('canvas')
  cv.width=cv.height=96
  const g=cv.getContext('2d'), grad=g.createRadialGradient(48,48,0,48,48,48)
  for (const [r,a] of [[0,1],[.17,.54],[.46,.12],[1,0]]) grad.addColorStop(r,'rgba(255,255,255,'+a+')')
  g.fillStyle=grad
  g.fillRect(0,0,96,96)
  const halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),color,
    transparent:true,opacity:.38,blending:T.AdditiveBlending,depthWrite:false}))
  halo.scale.setScalar(11*radio)
  halo.layers.set(L.AIR)
  luz.position.set(...pos)
  parent.add(luz)
  luz.add(emisor,halo)
  return {luz,emisor,halo,regular(k=1) {
    const nivel=Math.max(0,k)
    luz.intensity=potencia*nivel
    emisor.material.color.set(color).multiplyScalar(brillo*nivel)
    halo.material.opacity=Math.min(1,.38*nivel)
  }}
}

// Haz de luz de coste fijo. Dos familias de cortes ortogonales atraviesan el
// volumen. Cada corte prueba profundidad para que el actor oculte parte del haz.
export function crearHaz(T,L,{desde,hasta,ancho=.9,color=L.paleta?.luz??'#ffd799',
  opacidad=.065,parent=L.scene}={}) {
  const a=new T.Vector3(...desde), eje=new T.Vector3(...hasta).sub(a)
  const largo=eje.length()
  if (!(largo>.001 && ancho>0)) throw Error('El haz necesita largo y ancho positivos')
  const xyz=[],pesos=[]
  for(let lado=0;lado<2;lado++) for(let i=-3;i<=3;i++){
    const k=i/4
    for(const [u,v] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){
      const r=ancho*(.34+.34*v)
      xyz.push((lado?k:u)*r,v*largo,(lado?u:k)*r)
      pesos.push(u,k,v)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('loCorte',new T.Float32BufferAttribute(pesos,3))
  const mat=new T.ShaderMaterial({
    uniforms:{tinte:{value:new T.Color(color)},fuerza:{value:opacidad}},
    vertexShader:`attribute vec3 loCorte; varying vec3 vCorte;
      void main(){ vCorte=loCorte; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`uniform vec3 tinte; uniform float fuerza; varying vec3 vCorte;
      void main(){
        float r=dot(vCorte.xy,vCorte.xy);
        float borde=1.-smoothstep(.14,1.,r);
        float d=smoothstep(.0,.045,vCorte.z)*(1.-smoothstep(.05,1.,vCorte.z));
        gl_FragColor=vec4(tinte,fuerza*.2*borde*d);
      }`,
    side:T.DoubleSide,transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,
  })
  mat.forceSinglePass=true
  const haz=new T.Mesh(geo,mat)
  haz.position.copy(a)
  haz.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),eje.normalize())
  haz.layers.set(L.AIR)
  parent.add(haz)
  return haz
}

// Acabado satinado para piezas pequeñas y biseladas. El brillo se desplaza con
// la reflexión del punto de vista, incluso en vitrinas sin mapa de entorno.
export function metalV2(T,paleta='dia',opciones={}) {
  const p=resolverPaleta(paleta)
  const m=new T.MeshStandardMaterial({color:p.metal,metalness:.56,roughness:.28,...opciones})
  m.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 loR=reflect(-normalize(vViewPosition),normal);
      float franja=1.-smoothstep(.015,.16,abs(dot(loR,normalize(vec3(.22,1.,.13)))-.37));
      outgoingLight+=franja*mix(diffuseColor.rgb,vec3(1.),.32)*.52;
      #include <opaque_fragment>`)
  }
  m.customProgramCacheKey=()=>'lo-metal-v2'
  return m
}

function configurarSombras(sun, ancho) {
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.normalBias = .009
  sun.shadow.bias = -.00014
  sun.shadow.radius = 2
  const dist = sun.position.distanceTo(sun.target.position)
  Object.assign(sun.shadow.camera, {
    left: -ancho, right: ancho, bottom: -ancho, top: ancho,
    near: .1, far: ancho * 2 + dist,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.camera.layers.enable(0)
  sun.shadow.camera.layers.enable(1)
}

export function interiorCalido(T, scene, {
  desde = [-4.2, 4.4, -3.5], hacia = [0, 0, 0],
  potencia = 2.65, rebote = 1.75, ambiente = .62, ancho = 5.5,
} = {}) {
  const cielo = new T.HemisphereLight(0xfff1dc, 0x9aa6d4, rebote)
  const amb = new T.AmbientLight(0xffeed8, ambiente)
  const sun = new T.DirectionalLight(0xffd49a, potencia)
  sun.position.set(...desde)
  sun.target.position.set(...hacia)
  configurarSombras(sun, ancho)
  const relleno = new T.DirectionalLight(0xb8d4f8, .68)
  relleno.position.set(4.5, 2.4, 4.8)
  scene.add(cielo, amb, sun, sun.target, relleno)
  return {sun, cielo, amb, relleno}
}

export function exteriorSol(T, scene, {
  desde = [-8.5, 11, -5.5], hacia = [0, 0, 0],
  potencia = 1.72, rebote = 1.85, ambiente = .72, ancho = 10,
} = {}) {
  const cielo = new T.HemisphereLight(0xeef6ff, 0x99b3d8, rebote)
  const amb = new T.AmbientLight(0xfff4e4, ambiente)
  const sun = new T.DirectionalLight(0xffe1b0, potencia)
  sun.position.set(...desde)
  sun.target.position.set(...hacia)
  configurarSombras(sun, ancho)
  scene.add(cielo, amb, sun, sun.target)
  return {sun, cielo, amb}
}

export function nocheViva(T, scene, {
  desde = [-5, 7, -4], hacia = [0, 0, 0],
  potencia = 1.45, rebote = 1.15, ambiente = .48, ancho = 7,
} = {}) {
  const cielo = new T.HemisphereLight(0x6d92d8, 0x262f52, rebote)
  const amb = new T.AmbientLight(0x526a9c, ambiente)
  const sun = new T.DirectionalLight(0x9bc2ff, potencia)
  sun.position.set(...desde)
  sun.target.position.set(...hacia)
  configurarSombras(sun, ancho)
  scene.add(cielo, amb, sun, sun.target)
  return {sun, cielo, amb}
}

// Protege el sombreado crema (#fdf7f1 -> #e4d3cb) de la cabeza pintada por rick10.head
// sin quemarlo a blanco tiza (#ffffff) ni hundir la ropa oscura por debajo de Y=12.
export function iluminarActorV2(actor, opciones={}) {
  const root = actor?.root || actor
  let escena=root
  while(escena.parent) escena=escena.parent
  const clave=opciones.paleta??escena.userData.loPaleta
  const p=clave&&resolverPaleta(clave)
  const nocturna=p?.id==='noche'
  const {piel=nocturna?.64:.52,rostro=.62,tela=nocturna?.42:p?.34:.28,gorro=.26}=opciones
  const head = root.getObjectByName('head')
  if (head?.material) {
    const m = head.material
    m.color.set(0xfff8f2)
    m.emissive.set(0xffffff)
    m.emissiveIntensity = piel
    m.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        vec2 q = vMapUv - vec2(.50);
        float lateral = smoothstep(-.26, .28, q.x - .38 * q.y);
        vec3 rebote = mix(vec3(1.0, .98, .91), vec3(.84, .86, .98), lateral);
        diffuseColor.rgb *= rebote;
        totalEmissiveRadiance *= rebote;`,
      )
    }
    m.customProgramCacheKey = () => 'lo-papel-v2'
    m.needsUpdate = true
  }

  const face = root.getObjectByName('face')
  if (face?.material) {
    face.material.color.set(0xffffff)
    face.material.emissive.set(0xffffff)
    face.material.emissiveIntensity = rostro
    face.material.alphaTest = .38
    face.material.needsUpdate = true
  }

  const body = root.getObjectByName('body')
  if (body?.material) {
    body.material.color.set(0xffffff)
    body.material.emissive.set(0xffffff)
    body.material.emissiveIntensity = tela
    body.material.needsUpdate = true
  }

  const hat = root.getObjectByName('hat')
  if (hat?.material) {
    hat.material.emissive.set(0xffffff)
    hat.material.emissiveIntensity = gorro
    hat.material.needsUpdate = true
  }

  const tails = root.getObjectByName('tails')
  if (tails?.material) {
    tails.material.emissive.set(0xffffff)
    tails.material.emissiveIntensity = tela * .9
    tails.material.needsUpdate = true
  }
  if(p){
    const sol=focos.get(escena)
    const direccion=root.position.clone().set(-.8,.58,-.7).normalize()
    if(sol) direccion.copy(sol.position).sub(sol.target.position).normalize()
    const intensidad=opciones.borde??p.borde
    for(const [nombre,tipo] of [['head','piel'],['body','ropa'],['hat','ropa'],['tails','ropa'],['backhair','ropa']]){
      const m=root.getObjectByName(nombre)?.material
      if(m){
        const color=m.color.clone().set(p.rim)
        bordePapel(m,tipo,color,direccion,intensidad)
      }
    }
  }
}

// Solo en el interior del alfa recortado, con lado de luz proyectado en los ejes
// de la propia tarjeta. La boca, las pupilas y el mapa de sombra conservan su tinta.
function bordePapel(m,tipo,color,direccion,intensidad) {
  const piel=tipo==='piel'
  const previo=piel ? m.onBeforeCompile : null
  m.onBeforeCompile=sh=>{
    if(previo) previo(sh)
    Object.assign(sh.uniforms,{
      loSol:{value:direccion},loRibete:{value:color},loIntensidad:{value:intensidad*(piel?.66:1)}
    })
    sh.vertexShader=sh.vertexShader
      .replace('#include <common>',`#include <common>
      uniform vec3 loSol;
      varying vec2 loEje;`)
      .replace('#include <project_vertex>',`#include <project_vertex>
      loEje=vec2(dot(normalize(modelMatrix[0].xyz),loSol),dot(normalize(modelMatrix[1].xyz),loSol));`)
    sh.fragmentShader=sh.fragmentShader
      .replace('#include <common>',`#include <common>
      uniform vec3 loRibete;
      uniform float loIntensidad;
      varying vec2 loEje;`)
      .replace('#include <opaque_fragment>',`
      #ifdef USE_MAP
        vec2 paso=loEje*clamp(fwidth(vMapUv)*1.25,vec2(.008),vec2(.025));
        float frontal=texture2D(map,vMapUv+paso).a;
        float parcial=texture2D(map,vMapUv+paso*.46).a;
        float filo=1.-smoothstep(.03,.90,.68*frontal+.32*parcial);
        float yBase=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
        float pigmento=smoothstep(.009,.17,yBase);
        ${piel?'':`float gris=dot(outgoingLight,vec3(.2126,.7152,.0722));
        outgoingLight=max(vec3(0.),mix(vec3(gris),outgoingLight,1.+.11*pigmento));`}
        outgoingLight+=loRibete*(loIntensidad*filo*mix(.39,1.,pigmento));
        float pico=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
        if(pico>1.) {
          float margen=${piel?'.44':'.58'};
          outgoingLight*=(1.+margen*(1.-exp(-(pico-1.)/margen)))/pico;
        }
      #endif
      #include <opaque_fragment>`)
  }
  m.customProgramCacheKey=()=>'lo-borde-v2-'+tipo
  m.needsUpdate=true
}
