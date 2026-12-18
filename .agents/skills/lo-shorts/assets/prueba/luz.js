// Interior de día. Acabado Sen, rebote y gradiente de Cartoon 3D, lámparas de Rick.
// Luz lineal en Three r187 con ACES de Sen. Medir la imagen al salir del compositor.
export function interiorDia(T,scene,{desde=[-5.2,4,-6],hacia=[0,0,0],potencia=3.85,rebote=1.64,ancho=6}={}) {
  const cielo=new T.HemisphereLight(0xfff8ed,0xbabdea,rebote)
  const sun=new T.DirectionalLight(0xffdfab,potencia)
  sun.position.set(...desde)
  sun.target.position.set(...hacia)
  sun.castShadow=true
  sun.shadow.mapSize.set(1536,1536)
  sun.shadow.normalBias=.009
  sun.shadow.bias=-.00014
  sun.shadow.radius=2
  Object.assign(sun.shadow.camera,{left:-ancho,right:ancho,bottom:-ancho,top:ancho,near:.1,far:ancho*2+sun.position.distanceTo(sun.target.position)})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.camera.layers.enable(1)
  const rebotePared=new T.DirectionalLight(0xffe0c9,.75)
  rebotePared.position.set(4,2,5)
  scene.add(cielo,sun,sun.target,rebotePared)
  return {sun,cielo,rebotePared}
}

// Las tarjetas miran a cámara. Se conserva el color local de la textura y el límite de tinta.
// Usar solo en actores de papel con cara clara. Modula la luz sobre la piel, sin pintar los ojos.
export function iluminarPapel(actor,{piel=.79,tela=.20}={}) {
  const m=actor.root.getObjectByName('head').material
  m.color.set(0xfff7f2)
  m.emissiveIntensity=piel
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
     `#include <emissivemap_fragment>
      vec2 q = vMapUv - vec2(.50);
      float lateral = smoothstep(-.25,.24,q.x-.42*q.y);
      vec3 rebote = mix(vec3(1.,.97,.86),vec3(.76,.79,1.),lateral);
      diffuseColor.rgb *= rebote;
      totalEmissiveRadiance *= rebote;`)
  }
  m.customProgramCacheKey=()=>'lo-papel-dia-v1'
  actor.root.getObjectByName('body').material.emissiveIntensity=tela
}
