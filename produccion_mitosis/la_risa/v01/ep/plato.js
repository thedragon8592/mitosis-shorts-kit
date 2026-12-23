// Banco de actuación del reparto. Cambiar iluminación conserva pose, ID y cámara.
import * as T from 'three'
import {crearElencoV2} from 'lo-v2/actor-v2.js'
import {carreraTunel} from 'lo-v2/actuacion-v2.js'
import {crearLookV2,crearLuzLocal,crearHaz,metalV2,PALETAS} from 'lo-v2/luz-v2.js'
import {crearPisoEspejo,crearMesaAbierta,crearDomoCielo,patchToon,ctex} from 'lo-v2/sets-v2.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {dirigir,revisarCamara} from 'lo-camara'
import {fox} from 'lo-zorro'

export function estudio(tarjetas,voces={}) {
  const q=new URLSearchParams(location.search)
  const lugar=Object.hasOwn(PALETAS,q.get('luz'))?q.get('luz'):'dia'
  const W=window.W||540, H=W*16/9
  const L=crearLookV2(T,{paleta:lugar,W,H,fov:68,seed:428})
  const {scene,camera:cam,paleta:p}=L
  const floor=crearPisoEspejo(T,L,scene,{paleta:p,ancho:24,profundo:36,repetir:[4,6]})
  const domo=crearDomoCielo(T,scene,{paleta:p})
  const metal=metalV2(T,p)
  const muro=patchToon(new T.MeshToonMaterial({color:p.muro}))
  const cub=new T.BoxGeometry()
  const mats=new Map()
  function pieza(c,x,y,z,w,h,d,b=0) {
    if(!c.isMaterial&&!mats.has(c)) mats.set(c,new T.MeshLambertMaterial({color:c}))
    const obj=new T.Mesh(b?new RoundedBoxGeometry(w,h,d,2,b):cub,c.isMaterial?c:mats.get(c))
    if(!b)obj.scale.set(w,h,d)
    obj.position.set(x,y,z)
    obj.castShadow=obj.receiveShadow=!c.isMeshBasicMaterial
    scene.add(obj)
    return obj
  }
  // Misma ventana real y misma distancia para comparar interiores. El patio
  // comparte la línea de fuga del suelo y la misma altura de las siluetas.
  const ext=lugar==='exterior'
  if(!ext){
    pieza(muro,1.91,2.9,-2.6,4.7,5.8,.22)
    pieza(muro,-3.4,2.2,-2.6,1.8,4.4,.22)
    pieza(muro,-1.47,.39,-2.6,2.1,.78,.22)
    pieza(muro,-1.47,4.56,-2.6,2.1,2.48,.22)
    pieza(p.muro2,0,3.82,-2.39,8.32,.92,.15)
    for(const y of [3.39,4.26])pieza(p.mueble,0,y,-2.29,8.32,.04,.07)
    for(let i=-8;i<=8;i++)pieza(p.patas,.30*i,3.82,-2.27,.018,.78,.04)
    for(const x of [-2.52,-1.48,-.44])pieza(p.patas,x,2.05,-2.53,.065,2.63,.21)
    for(const y of [.78,2.68,3.33])pieza(p.mueble,-1.48,y,-2.49,2.18,.075,.23)
    pieza(p.mueble,-1.47,.78,-2.40,2.3,.09,.45,.035)
    pieza(p.muro2,.11,.34,-2.415,8.35,.68,.10)
    for(let i=-12;i<=12;i++)pieza(p.patas,i*.32,.34,-2.34,.026,.63,.032)
    pieza(metal,0,.68,-2.35,8.32,.045,.046)
    const vidrio=new T.MeshBasicMaterial({color:new T.Color(p.luz).multiplyScalar(2.25)})
    pieza(vidrio,-.494,2.04,-2.49,.024,2.41,.034)
    crearHaz(T,L,{desde:[-1.7,2.96,-2.42],hasta:[.34,.02,.87],ancho:.94,color:p.luz,opacidad:.060})
    // Lomos, etiquetas y extremos con distinta profundidad detrás de la acción.
    for(let k=0;k<3;k++){
      const y=.88+k*.59
      pieza(p.mueble,1.51,y,-2.18,1.57,.058,.41,.015)
      for(let j=0;j<10;j++){
        const x=.884+j*.137, h=.27+.040*((j*7+k*3)%5)
        const m=pieza([p.acento,p.muro2,p.patas,p.metal,'#ed6744','#f4cd80'][((j+2)*7+k)%6],x,y+h/2+.03,-2.15,.108,h,.235)
        if(j===9)m.rotation.z=-.20
        else pieza('#f5e7ce',x,y+.094,-2.025,.074,.022,.014)
      }
    }
    for(const x of [.74,2.28])pieza(p.mueble,x,1.50,-2.19,.064,1.32,.42)
  }
  for(let i=-5;i<=5;i++) {
    const h=1.3+.38*((i*i+3)%5)
    pieza(i%2?p.muro2:p.muro,i*1.34,h/2,-7.6+.16*i,1.28,h,1).castShadow=false
    pieza(p.acento,i*1.34,h,-7.6+.16*i,1.35,.12,1.07).castShadow=false
    for(const dx of [-.32,0,.32])pieza(p.patas,i*1.34+dx,h-.43,-7.08+.16*i,.21,.38,.05).castShadow=false
  }
  const mesa=crearMesaAbierta(T,scene,{paleta:p,x:-1.35,z:-1.31,ancho:1.04,alto:.69})
  const foco=crearLuzLocal(T,L,{pos:[-1.40,1.06,-1.29],color:p.luz,potencia:.68,radio:.09,alcance:1.83})
  pieza(metal,-1.40,.85,-1.29,.046,.34,.046)
  pieza(metal,-1.40,.71,-1.29,.31,.042,.24,.020)
  pieza(p.acento,-1.40,1.17,-1.29,.38,.13,.34,.04)
  if(lugar==='noche'){
    const em=new T.MeshBasicMaterial({color:new T.Color(p.rim).multiplyScalar(3.4)})
    pieza(em,0,.725,-2.31,8.25,.026,.02)
    pieza(em,0,3.36,-2.29,8.25,.035,.02)
    const rebote=new T.PointLight(p.rim,2.3,3.7,1.7)
    rebote.position.set(.25,.77,-.97)
    scene.add(rebote)
    crearLuzLocal(T,L,{pos:[1.3,2.6,-2.03],color:p.acento,potencia:2.5,radio:.074,alcance:3.3})
  }
  // Pañuelo rojo y zorro del canal en una placa pequeña del set.
  const placa=ctex('zorro-estudio',512,512,g=>{
    g.drawImage(fox({mode:'sit',expr:'wink',facing:1,scale:1},0),0,0,512,512)
  })
  const sello=new T.MeshBasicMaterial({map:placa,transparent:true,depthWrite:false,side:T.DoubleSide})
  const placaY=ext ? 2.54 : 2.96, placaZ=ext ? -6.48 : -2.37
  pieza(metal,.18,placaY,placaZ,.83,.68,.063,.03)
  pieza(p.muro2,.18,placaY,placaZ+.044,.775,.622,.038,.017)
  if(ext)pieza(p.patas,.18,1.22,placaZ,.06,2.46,.064)
  // Una sola cara con UV sin invertir. Una caja transparente duplicaba al zorro.
  const logo=new T.Mesh(new T.PlaneGeometry(.86,.86),sello)
  logo.position.set(.18,placaY+.05,placaZ+.068)
  logo.layers.set(L.AIR)
  scene.add(logo)

  // Al alejar la cámara se descubre el pasillo que continúa detrás del set.
  // Los huecos de la izquierda dejan entrar la luz y las columnas dan paralaje.
  const pasillo=new T.Group()
  scene.add(pasillo)
  function tramo(...args){
    const m=pieza(...args)
    pasillo.add(m)
    return m
  }
  if(!ext){
    tramo(p.muro2,0,5.07,-2.48,8.5,1.7,.17)
    tramo(p.muro,4.16,2.93,7.9,.2,5.86,21)
    tramo(p.muro2,4.02,.39,7.9,.12,.78,21)
    tramo(p.mueble,3.94,.8,7.9,.12,.048,21)
    tramo(p.muro2,-3.41,.39,7.9,.17,.78,21)
    tramo(p.mueble,-3.33,.8,7.9,.28,.058,21)
    tramo(p.muro,-3.41,4.7,7.9,.17,2.25,21)
    tramo(p.muro,0,5.82,7.9,8.56,.13,21)
    const tubo=new T.MeshBasicMaterial({color:new T.Color(p.rim).multiplyScalar(2.55)})
    for(let j=0;j<7;j++){
      const z=-2.27+3.1*j
      tramo(p.patas,-3.37,2.24,z,.23,3.25,.15)
      tramo(p.patas,-3.39,2.24,z+1.55,.08,3.25,.045)
      tramo(p.mueble,-3.36,3.61,z+1.55,.24,.07,3.1)
      tramo(p.muro2,0,4.80,z,8.12,1.14,.32)
      tramo(p.mueble,0,4.19,z,8.12,.05,.35)
      tramo(tubo,0,4.14,z,1.86,.048,.16)
      tramo(p.muro2,3.92,2.1,z,.36,4.2,.44)
      tramo(p.patas,3.94,1.36,z+1.41,.24,2.72,1.57)
      tramo(j%2?p.mueble:p.acento,3.80,1.3,z+1.41,.08,2.60,1.39)
      tramo(p.muro2,3.74,1.91,z+1.41,.075,.73,.96)
      tramo(metal,3.71,1.12,z+.92,.15,.08,.24)
    }
  }else{
    for(const x of [-3.7,3.7]){
      tramo(p.muro2,x,.28,7,.32,.56,21)
      tramo(p.acento,x,.59,7,.39,.075,21)
      for(let j=0;j<7;j++){
        tramo(p.patas,x,1.88,3*j,.095,2.68,.095)
        tramo(p.mueble,x,3.22,3*j,.34,.34,.34,.06)
      }
    }
  }

  const ids=Object.keys(tarjetas)
  if (!ids.length) throw Error('Se necesita un reparto')
  const {actores,actuar,ready}=crearElencoV2(T,scene,tarjetas,voces)
  const valores=['neutral','proud','grin','laugh','sly','wink','shock','panic','sad','rage']
  const opciones={
    izq:ids.includes(q.get('izq'))?q.get('izq'):ids[0],
    der:q.get('der')===''?'':ids.includes(q.get('der'))?q.get('der'):(ids[1]||''),
    gesto:valores.includes(q.get('gesto'))?q.get('gesto'):'auto',
    encuadre:['cara','cuerpo','viaje','carrera'].includes(q.get('vista'))?q.get('vista'):'cuerpo',
    sombras:q.get('sombras')!=='0'
  }
  const altura=a=>a.escala*(a.ficha.tipo==='escolar'?2.56:2.77)
  function recorrido(){
    const a=actores[opciones.izq], b=actores[opciones.der]
    const y=altura(a),h=altura(b)
    return [{desde:0,hasta:149,claves:[
    {f:0,pos:[.14,1.29,3.29],mira:[0,1.08,0],fov:68},
    {f:30,pos:[-.09,1.20,3.17],mira:[0,1.05,0],fov:68},
    {f:54,pos:[-.74,y+.15,2.53*a.escala],mira:[-.54,y,0],fov:68},
    {f:72,pos:[-.69,y+.13,3.03*a.escala],mira:[-.6,y,0],fov:68},
    {f:87,pos:[.21,1.46,3.26],mira:[.02,1.26,0],fov:68},
    {f:105,pos:[.66,h,2.55*b.escala],mira:[.54,h-.15,0],fov:68},
    {f:118,pos:[.54,h+.03,2.45*b.escala],mira:[.54,h-.12,0],fov:68},
    {f:149,pos:[.14,1.29,3.29],mira:[0,1.08,0],fov:68}
    ]}]
  }
  const seqA=[[0,'idle','neutral'],[19,'wave','proud'],[41,'talk','grin'],[64,'eureka','laugh'],[86,'shockJump','shock'],[104,'panicHands','panic'],[124,'think','sly'],[140,'idle','neutral']]
  const seqB=[[0,'idle','neutral'],[24,'think','sly'],[49,'cross','proud'],[78,'point','rage'],[96,'shrug','shock'],[118,'talk','grin'],[140,'idle','neutral']]
  const sun=L.luces.sun
  const origenSol=sun.position.z, centroSol=sun.target.position.z
  const velocidad=2.78
  const zCarrera=f=>f*velocidad/30-1.24
  function seguir(f,duo) {
    const z=zCarrera(f), t=f/30
    cam.position.set(.88*Math.sin(t*1.32),1.05+.23*Math.cos(1.55*t),z+(duo?3.58:2.92)+.22*Math.sin(2.2*t))
    cam.lookAt(0,1.05,z+.14)
    cam.updateMatrixWorld()
  }
  window.ready=ready
  window.estudio={opciones,ids,valores,lugar,actores,modelos:ids.map(i=>actores[i].ficha.modelo)}
  window.checkTouch=()=>[]
  window.checkCamera=()=>opciones.encuadre==='viaje'&&opciones.der&&opciones.der!==opciones.izq?revisarCamara(recorrido()):null
  function actualizar(f,control){
    const {izq,der,gesto,encuadre,sombras}=opciones
    const duo=der && der!==izq && encuadre!=='cara'
    const protagonista=actores[izq]
    const correr=encuadre==='carrera'
    pasillo.visible=correr
    if(correr) seguir(f,duo)
    else if(encuadre==='viaje'&&duo) dirigir(cam,f%150,recorrido())
    else{
      const alto=altura(protagonista)
      const y=encuadre==='cara'?alto-.09:duo?1.09:alto*.56
      cam.position.set(.015,y+.14,encuadre==='cara'?2.15*protagonista.escala:duo?3.30:3.95*protagonista.escala)
      cam.lookAt(0,y,0);cam.updateMatrixWorld()
    }
    domo.seguirCamara(cam)
    sun.position.z=origenSol+(correr?zCarrera(f):0)
    sun.target.position.z=centroSol+(correr?zCarrera(f):0)
    sun.castShadow=sombras
    for(const id of ids){
      const a=actores[id],visible=id===izq || Boolean(duo && id===der)
      a.root.visible=visible
      if(a.shadowBlob)a.shadowBlob.visible=visible&&sombras
      if(!visible)continue
      const lado=id===izq?-1:1
      if(correr){
        const paso=carreraTunel(f,{origen:[duo?.56*lado:0,0,-1.24],escala:a.escala,velocidad,fase:lado<0?0:.44})
        const emocion=gesto==='auto'?(lado<0?'panic':'rage'):gesto
        actuar(id,f,cam,{...paso,emocion,mirar:'cam'})
        if(control)control(a,paso.apoyo,cam)
        continue
      }
      const objetivo=duo?[-lado*.54,actores[lado<0?der:izq].escala*2.65,0]:'cam'
      const seq=gesto==='auto'?(lado<0?seqA:seqB).map(([t,ac,em])=>[t,ac,em,{mirar:t>0&&t<124?objetivo:'cam'}]):null
      actuar(id,f,cam,{pos:[duo?lado*.54:0,0,0],turnoBase:duo?-lado*.21:0,mirar:'cam',seq,emocion:gesto==='auto'?'neutral':gesto})
    }
    return protagonista
  }
  window.checkStride=()=>{
    if(opciones.encuadre!=='carrera')return null
    const anclas=new Map(), res={frames:150,checks:0,maxDrift:0,maxLift:0,clipped:0,vuelos:0}
    for(let f=0;f<res.frames;f++) actualizar(f,(a,apoyo,c)=>{
      const mundo=n=>a.root.getObjectByName(n).getWorldPosition(new T.Vector3())
      const centro=mundo('head').project(c)
      if(!centro.toArray().every(Number.isFinite)) throw Error('Proyección inválida en '+f)
      if(Math.max(...centro.toArray().map(Math.abs))>1)res.clipped++
      if(!apoyo.R&&!apoyo.L)res.vuelos++
      for(const s of ['R','L']){
        const k=a.ficha.id+s
        if(!apoyo[s]){anclas.delete(k);continue}
        const p=mundo('ankle'+s)
        res.maxLift=Math.max(res.maxLift,Math.abs(Math.min(p.y-.035*a.escala,mundo('toe'+s).y-.039*a.escala)))
        if(anclas.has(k)){
          res.maxDrift=Math.max(res.maxDrift,p.distanceTo(anclas.get(k)))
          res.checks++
        }else anclas.set(k,p)
      }
    })
    return res
  }
  async function drawLive(f){
    const protagonista=actualizar(f)
    const u=floor.material.userData
    if(u.tiempo)u.tiempo.value=f/30
    if(u.modo)u.modo.value=window.WET_SHOW||0
    L.setFocus(cam.position.z-(opciones.encuadre==='carrera'?zCarrera(f):0))
    await L.render()
    window.evidence={frame:f,cam:cam.position.toArray(),fov:cam.fov,common:mesa.parent===scene&&protagonista.root.parent===scene,
      shadow:!!sun.shadow.map,light:!!foco.luz?.isLight, floor:!!u.senEspejo,cards:protagonista.root.getObjectByName('body').geometry.type==='PlaneGeometry'}
  }
  window.drawLive=drawLive
  window.draw=async f=>{await drawLive(f);return window.FRAME.toDataURL('image/png').split(',')[1]}
  // Mantener exactamente el cuadro y la pose del actor en cada comparación.
  window.variantes=async()=>{
    const cambios=[]
    const medir=async(objetos,clave,valor)=>{
      const antes=objetos.map(o=>o[clave])
      try {
        objetos.forEach(o=>o[clave]=valor)
        await L.render()
        return window.FRAME.toDataURL('image/png').split(',')[1]
      } finally {objetos.forEach((o,i)=>o[clave]=antes[i])}
    }
    for(const a of Object.values(actores)) if(a.root.visible)
      a.root.traverse(o=>{if(o.castShadow)cambios.push(o)})
    try{
      return {
        sinSombra:await medir(cambios,'castShadow',false),
        seco:await medir([floor.material.userData.modo],'value',1),
        sinLampara:await medir([foco.luz],'visible',false),
        sinSol:await medir([sun],'intensity',0)
      }
    }finally{await L.render()}
  }
}
