import * as T from 'three'
import {makeLook} from '../fuentes/sen/cartoon/look.js'
import {ctex,rep,stoneHD} from '../fuentes/cartoon-3d/templates/bridge/paint'
import {patchToon,PREM} from '../fuentes/animated/code/src/engine/look/premium'
import {contactShadow} from '../fuentes/winklore/kit/light'
import {crearActor} from './actor'
import urls from 'lo-cards'
import blue from 'lo-blue'
import {solvePose} from '../fuentes/winklore/kit/character/skeleton'
import {ramp,blinkAt} from '../fuentes/winklore/kit/character/motion'
// Se conservan las secciones, reliquias y luces de 21_tunel_sen/scene.js.
// La carrera y la cámara vienen de 22_tunel_wink/pose.txt y tick.txt.

const W=window.W||1080,H=W*16/9,{sin,cos,PI,abs,exp}=Math
const L=makeLook({W,H,fov:55,bg:'#111b38',fog:'#293759',fogDensity:.073,exposure:1.14,blur:.48*W/1080,lineWidth:1.43*W/1080,bloom:[.44,.54,.88],seed:391})
const {scene,camera:cam,renderer:R}=L,world=new T.Group()
scene.add(world)
R.shadowMap.enabled=true
const v=(x,y,z)=>new T.Vector3(x,y,z)
const ease=(f,a,b)=>{let t=Math.max(0,Math.min(1,(f-a)/(b-a)));return t*t*t*(10+t*(-15+6*t))}
let seed=391
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const put=(o,x,y,z,p=world)=>{o.position.set(x,y,z);p.add(o);return o}
const unlit=c=>new T.MeshBasicMaterial({color:c,toneMapped:false})
const mat=c=>new T.MeshLambertMaterial({color:c})
const mesh=(geo,m,x,y,z,p)=>put(new T.Mesh(geo,m),x,y,z,p)
const cube=new T.BoxGeometry(),sph=new T.SphereGeometry(1,24,16),quad=new T.PlaneGeometry()
function box(m,x,y,z,w,h,d,p){let o=mesh(cube,m,x,y,z,p);o.scale.set(w,h,d);return o}
function ball(m,x,y,z,w,h,d,p){let o=mesh(sph,m,x,y,z,p);o.scale.set(w,h,d);return o}
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tx(w,h,paint){let c=canvas(w,h);paint(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const halo=tx(128,128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#fff');a.addColorStop(.23,'#ffffff6a');a.addColorStop(.65,'#ffffff14');a.addColorStop(1,'#ffffff00');g.fillStyle=a;g.fillRect(0,0,128,128)})
function glow(c,x,y,z,w,h,p,opacity=.8){
 let s=put(new T.Sprite(new T.SpriteMaterial({map:halo,color:c,transparent:true,blending:T.AdditiveBlending,opacity,depthWrite:false})),x,y,z,p)
 s.scale.set(w,h,1);return s
}
PREM.premGround.value.x=.29
PREM.premMacro.value.x=.16
const brick=rep(stoneHD('tunel',['#475374','#535678','#67566c','#38546b'],'#161326'),12,1)
const masonry=patchToon(new T.MeshToonMaterial({map:brick,side:T.DoubleSide}))
const ink=mat(0x150f26),steel=mat(0x34425b),gold=mat(0xffb159),rim=mat(0x638594),pipe=mat(0xa03e27)
const aqua=0x39f3fd,amber=0xffb23a,pink=0xff4076
const path=new T.CatmullRomCurve3([v(-3.7,-.1,0),v(-3.7,2.55,0),...Array.from({length:13},(_,i)=>v(-3.7*cos(PI*i/12),2.65+2.94*sin(PI*i/12),0)),v(3.7,2.55,0),v(3.7,-.1,0)])
const arch=new T.TubeGeometry(path,46,.177,8),strip=new T.TubeGeometry(path,46,.029,6)
const vault=new T.CylinderGeometry(3.86,3.86,85,36,1,true,0,PI)
const roof=mesh(vault,masonry,0,2.6,13);roof.rotation.order='ZXY';roof.rotation.x=PI/2;roof.rotation.z=PI/2;roof.scale.z=.8
for(let s of [-1,1]){
 box(masonry,s*3.905,1.4,13,.21,2.9,85)
 box(ink,s*3.56,.14,13,.42,.28,85);box(rim,s*3.56,.282,13,.4,.051,85)
 for(let j=0;j<3;j++){
 let tube=mesh(new T.CylinderGeometry(.087,.087,85,16),j===1?gold:pipe,s*(3.12+j*.19),3.72-j*.31,13);tube.rotation.x=PI/2
 }
 box(unlit(0x61dfea),s*3.34,.19,13,.024,.022,85)
}
const sections=[],relics=[]
const cut=new T.OctahedronGeometry(.49),ring=new T.TorusGeometry(.59,.028,8,54)
for(let i=-6;i<=11;i++){
 let root=put(new T.Group(),0,0,i*4.45),color=[aqua,amber,pink][(i+30)%3],lamp=unlit(color)
 sections.push(root)
 mesh(arch,steel,0,0,0,root);mesh(strip,gold,0,0,.18,root)
 box(ink,0,5.19,0,1.73,.35,.63,root)
 box(lamp,0,4.99,0,1.47,.07,.44,root);glow(color,0,4.92,0,3.3,1.1,root)
 for(let s of [-1,1]){
 const sideStart=root.children.length;let x=s*3.48
 box(ink,x,1.47,0,.4,2.95,.61,root)
 box(steel,x,.53,0,.59,.82,.85,root);box(gold,x,.87,0,.66,.081,.91,root)
 box(gold,x,2.91,0,.62,.16,.82,root)
 for(let j of [-1,1])box(lamp,x,1.91,j*.316,.095,1.28,.026,root)
 box(lamp,x-s*.205,1.91,0,.025,1.28,.14,root)
 glow(color,x-s*.26,1.91,.18,1.08,2.12,root,.56)
 let p=put(new T.Group(),s*2.89,1.47,-2.12,root),type=(i+30+(s>0?1:0))%3
 let hue=[0x66ffef,0xffc349,0xf465de][type],shine=unlit(hue)
 box(ink,s*2.89,.23,-2.12,.91,.46,.91,root)
 box(gold,s*2.89,.49,-2.12,.98,.081,.98,root)
 box(shine,s*2.89,.56,-2.12,.75,.033,.75,root)
 mesh(ring,shine,0,0,0,p)
 if(type===0){
 for(let j=-1;j<=1;j++){let shard=mesh(cut,new T.MeshPhongMaterial({color:0x24dfe7,emissive:0x147b96,flatShading:true}),j*.25,-abs(j)*.13,0,p);shard.scale.set(.39,j? .69:1.04,.55);shard.rotation.z=-j*.41}
 }else if(type===1){
 ball(ink,0,0,0,.57,.34,.23,p);ball(shine,0,0,.07,.53,.295,.221,p);ball(ink,0,0,.273,.109,.26,.051,p);ball(unlit(0xffffee),-.065,.09,.33,.044,.044,.02,p)
 }else{
 for(let k=0;k<3;k++){let o=mesh(ring,k%2?gold:shine,0,0,0,p);o.rotation.y=k*1.02;o.rotation.x=k*.76;o.scale.setScalar(.72)}
 ball(shine,0,0,0,.16,.16,.16,p)
 }
 let light=glow(hue,0,0,-.12,2.22,2.22,p,.52)
 relics.push({p,light,s,type,i,items:root.children.slice(sideStart)})
 }
}
const hemi=put(new T.HemisphereLight(0xc7dcff,0x745068,1.1),0,4,0)
const key=put(new T.DirectionalLight(0xffe6d4,1.05),-4,6,3)
let lamps=Array.from({length:5},()=>put(new T.PointLight(aqua,21,6.6),0,2,0))
const stars=new T.BufferGeometry(),xyz=[]
for(let i=0;i<1400;i++)xyz.push(rand()*6.6-3.3,rand()*5,rand()*65-22)
stars.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
const dust=put(new T.Points(stars,new T.PointsMaterial({color:0xffdf96,size:.023,transparent:true,opacity:.65,depthWrite:false})),0,0,0)
// A sleeping guardian at the back of the same gallery
const eye=put(new T.Group(),0,2.85,-4)
ball(ink,0,0,0,1.54,.82,.42,eye)
ball(unlit(0xff734c),0,0,.09,1.39,.69,.416,eye)
ball(unlit(0xffe370),0,0,.28,.69,.598,.352,eye)
const pupil=ball(ink,0,0,.59,.17,.55,.11,eye)
ball(unlit(0xfff9e0),-.19,.28,.7,.084,.084,.05,eye)
glow(0xff5639,0,0,-.28,6,4,eye,.93)

function move(f,t,z,side){
 eye.visible=f>=117
 eye.position.set(.26*sin(t*3),2.75+.24*sin(t*4),z-6.7+4.5*ease(f,131,235)-5*ease(f,247,280))
 eye.scale.y=.045+.955*ease(f,121,138)-.95*ease(f,244,256)
 eye.visible=eye.visible&&f<256
 pupil.position.x=.26*sin(t*4)
 sections.forEach(p=>p.visible=p.position.z>z-16&&p.position.z<z+6)
 for(let {p,light,s,type,i,items} of relics){for(let obj of items)obj.visible=!(side&&s<0);
 p.position.y=1.74+.144*sin(t*3.6+i*.9+s);p.rotation.y=-s*1.13+.24*sin(t*2+i)
 p.rotation.z=(type===2?1.1*t:.17*sin(t*3+i))
 light.material.opacity=.72+.26*sin(t*4+i*1.5)
 }
 const near=Math.round(z/4.45)
 lamps.forEach((l,j)=>{
 const idx=j-2+near;l.position.set(j%2?-1.68:1.68,2.21,idx*4.45-.8)
 l.color.set([aqua,amber,pink][(idx+30)%3]);l.intensity=33+9*sin(t*3+idx)
 })
 dust.position.y=.18*sin(t);dust.position.x=.16*cos(t*1.6)
}
const paving=ctex('pavimento',1024,1024,g=>{
 g.fillStyle='#0b1223';g.fillRect(0,0,1024,1024)
 for(let j=0;j<8;j++)for(let i=0;i<6;i++){
 let x=i*1024/6,y=j*128
 g.fillStyle=['#304563','#394464','#2b405e'][Math.floor(rand()*3)];g.fillRect(x+1,y+1,168,126)
 g.fillStyle='#81bce048';g.fillRect(x+3,y+2,166,2)
 for(let a=0;a<36;a++){g.fillStyle='#050a2217';g.fillRect(x+5+rand()*138,y+rand()*121,rand()*22,rand()*4)}
 }
})
const tile=new T.MeshStandardMaterial({map:rep(paving,1,12),roughness:.39,metalness:.08})
const road=mesh(new T.PlaneGeometry(8,85),tile,0,0,13)
road.rotation.x=-PI/2
L.wet(tile,0,{puddles:.78,size:1.61,shine:1.03,ripple:.52})
const floor=road
const injectWet=floor.material.onBeforeCompile
floor.material.onBeforeCompile=function(shader,renderer){
  injectWet.call(this,shader,renderer)
  this.userData.senEspejo=shader.uniforms.wetMap?.value?.isTexture && shader.fragmentShader.includes('texture2D(wetMap')
  this.userData.tiempo=shader.uniforms.wetTime
}

world.traverse(m=>{
 if(m.isSprite||m===dust)m.layers.set(L.AIR)
 if(m.isMesh) m.receiveShadow=true
})
// La bóveda es un receptor. La luz sigue a los corredores desde dentro.
key.castShadow=true
key.shadow.mapSize.set(1536,1536)
key.shadow.normalBias=.008
key.shadow.camera.near=.1
key.shadow.camera.far=14
key.shadow.camera.updateProjectionMatrix()
world.add(key.target)

const pool=put(new T.PointLight(0x88caff,4.5,4),0,1.15,0)

const cast=[urls,blue].map(urls=>crearActor({T,scene,cam,shape:mesh,plane:quad,put,lit:unlit,dot:ball,urls}))
window.ready=Promise.all(cast.map(actor=>actor.ready))
const contacts=cast.map(()=>['R','L'].map(()=>{
 const m=contactShadow(world,0,0,0,.22,.16,.72)
 m.layers.set(L.AIR)
 return m
}))
const runners=cast.map((actor,i)=>{
 const scale=i?.636:.68
 actor.root.scale.setScalar(scale)
 actor.root.name=i?'Azul':'Rojo'
 return (f,z,side)=>{
 const ph=(f/16+i*.44)%1,th=2*PI*ph
 const x=(i?.51:-.51)+.036*cos(th+.4),depth=z+(side?(i?-.71:.34):(i?-.42:.23))+.065*sin(f*.163+i*2)
 const sp=3.18/30/scale,span=16*sp
 function foot(sign){
  const q=(ph+(sign>0?.5:0))%1,u=Math.max(0,(q-.35)/.65),k=sin(PI*u)
  const stride=q<.35?span*(.175-q):span*(-.175*cos(PI*u)-.65/(2*PI)*sin(2*PI*u))
  // Compensar el balanceo de cadera durante el apoyo y soltarlo en la fase aérea.
  const anchor=f-q*16,weight=q<.35?1:1-ramp(q,.35,.62)
  const dx=.036*(cos(th-2*PI*q+.4)-cos(th+.4))*weight/scale
  const dz=.065*(sin(anchor*.163+i*2)-sin(f*.163+i*2))*weight/scale
  return {p:[sign*(.196+.061*k)+dx,.041+.61*k*k*(1+.38*cos(PI*u)),stride+dz],heading:sign*.18,toe:-.79*k*cos(PI*u)}
 }
 const look=ramp(f,32,45)-ramp(f,57,66),panic=ramp(f,122,132)-ramp(f,151,164)
 
 const y=1.12-.079*cos(th*2-1.96)
 const pump=cos(th+.76)
 const hand=k=>[k*(.48-.084*k*pump),y+.68+.26*k*pump,.43+.496*k*pump]
 let left=hand(1)
 if(!i)left=left.map((v,j)=>v+([.77,y+1.11,.56][j]-v)*panic)
 const pose={hips:[0,y,0],turn:-.32*pump,lean:[.046*sin(th),.205+.04*cos(th*2)],head:{turn:(side?-.33:-.045)+.112*sin(th)+(i?-.53:.59)*look-.22*panic,tilt:.064*pump+.1*look,dy:.026*sin(th*2-.6),swing:sin(th)},handR:hand(-1),handL:left,footR:foot(-1),footL:foot(1),kneePoleR:[-.21,.08,1],kneePoleL:[.21,.08,1],elbowPoleR:[-.61,-.71,-1],elbowPoleL:[.61,-.71,-1]}

 const offset=v(x,0,depth)
 actor.root.position.copy(offset)
 const localCam={position:cam.position.clone().sub(offset).multiplyScalar(1/scale)}
 const axes=solvePose(pose,localCam.position.clone().sub(v(...pose.hips)).normalize())
 // El límite de extensión de ik2 acorta el paso unos milímetros. Mantener
 // clavado el pie de apoyo, repartir la corrección entre rodilla y tobillo.
 for(const side of ['R','L']){
   const q=(ph+(side==='R'?0:.5))%1
   if(q<.35){
     const delta=v(...pose['foot'+side].p).sub(axes['ankle'+side])
     axes['knee'+side].addScaledVector(delta,.5)
     axes['ankle'+side].add(delta)
     axes['toe'+side].add(delta)
   }
 }
 const points={}
 for(const [name,value] of Object.entries(axes)) if(value.isVector3)points[name]=value.toArray()
 const expression=f<32?'sly':f<62?'sad':f<111?'wait':f<126+i*5?'open':f<164?'panic':f<184?'squint':f<222?'shock':f<255?'horror':f<272?'grin':'laugh'
 const blink=blinkAt(f,[22+i*6,78+i*2,117,177,210+i*7,264])
 const mood=blink>.5?'blink':expression
 actor.cast({points,hips:pose.hips,head:{...pose.head,hatY:.036*sin(2*th-1.1)+.13*panic}},localCam,f,mood)
 actor.root.updateMatrixWorld(true)
 const feet=['R','L'].map((s,n)=>{
   const ankle=actor.root.getObjectByName('ankle'+s).getWorldPosition(new T.Vector3())
   const toe=actor.root.getObjectByName('toe'+s).getWorldPosition(new T.Vector3())
   const shadow=contacts[i][n]
   const above=Math.min(ankle.y-.034*scale,toe.y-.041*scale)
   shadow.position.copy(ankle).lerp(toe,.5)
   shadow.position.y=.006
   shadow.material.opacity=.78*Math.exp(-5*Math.max(0,above))
   return {side:s,planted:((ph+n*.5)%1)<.35,above,ankle:ankle.toArray(),toe:toe.toArray()}
 })
 return {phase:ph,mood,feet}
 }
})
window.checkTouch=()=>[]
function situar(f){
 const t=f/30,z=3.18*t
 let x,y,d,h=1.17,a=0,side=false,lens=87.7,roll=0
 if(f<60){
  const k=ramp(f,12,34)
  x=-.45+.016*f;y=1.47-.58*k;d=3.58-.008*f-.49*k;roll=.03*cos(f*.072)
 }else if(f<117){
  side=true;const k=ramp(f,74,96)
  x=-3.24+.28*k;y=.57+.78*k;d=.53-.014*(f-60);h=1.02;lens=82;roll=-.04*sin(.08*f)
 }else if(f<160){
  const k=ramp(f,121,142)
  // Mantener el avance de reacción sin expulsar al segundo corredor.
  x=-.07-.34*k;y=1.59;d=2.85-.52*k;a=-.10+.08*k;h=1.6;lens=74
 }else if(f<220){
  const k=ramp(f,160,182)
  x=.08+.74*sin((f-160)*.118);y=1.58+.76*k-.025*Math.max(0,f-183);d=1.95+2.05*k-.009*(f-160);h=1.46-.17*k;roll=.053*sin(f*.118)
 }else if(f<256){
  x=.4-.019*(f-220);y=.225+.38*ramp(f,225,246);h=.89;d=2.36+.019*(f-220);lens=91
 }else{
  const k=ramp(f,264,285)
  x=-.54+.022*(f-256);y=1.52;h=1.31;d=3.64-.009*(f-256)-.48*k;lens=78
 }
 cam.position.set(x,y,z+d);cam.fov=lens;cam.lookAt(a,h,side?z-.09:z);cam.rotateZ(roll);cam.updateProjectionMatrix();cam.updateMatrixWorld()

 return {t,z,a,h,side}
}
// Se ensaya el mismo rig y la misma cámara de draw, sin lanzar 300 renders.
// Los cambios de eje recolocan la pareja en profundidad en los cortes 60 y 117.
window.checkStride=()=>{
 let previous=null,maxDrift=0,maxLift=0,planted=0,clipped=0,checks=0
 const anchors=new Map()
 for(let f=0;f<300;f++){
   const {z,side}=situar(f)
   if(previous!==side)anchors.clear()
   previous=side
   runners.forEach((run,i)=>{
     const pose=run(f,z,side)
     const head=cast[i].root.getObjectByName('head').getWorldPosition(new T.Vector3()).project(cam)
     if(!head.toArray().every(Number.isFinite))throw Error('Cámara inválida en '+f)
     if(Math.max(abs(head.x),abs(head.y),abs(head.z))>1)clipped++
     for(const foot of pose.feet){
       const id=i+foot.side
       if(!foot.planted){anchors.delete(id);continue}
       planted++
       maxLift=Math.max(maxLift,abs(foot.above))
       const current=v(...foot.ankle)
       if(anchors.has(id)){
         maxDrift=Math.max(maxDrift,anchors.get(id).distanceTo(current))
         checks++
       }else anchors.set(id,current)
     }
   })
 }
 if(!checks||!Number.isFinite(maxLift+maxDrift))throw Error('Fallo en las medidas de apoyo')
 return {frames:300,planted,checks,maxDrift,maxLift,clipped}
}
window.draw=async f=>{
 const {t,z,a,h,side}=situar(f)
 key.position.set(-2.3,4.72,z+1.86)
 key.target.position.set(0,.45,z)
 // En perfil la luz de relleno queda justo delante del segundo corredor,
 // a medio metro de la cara. Evitar que el brillo borre el trazo de los ojos.
 pool.position.z=z-.61
 pool.intensity=side?.58:4.5
 move(f,t,z,side)
 const poses=runners.map(fn=>fn(f,z,side))
 if(tile.userData.tiempo)tile.userData.tiempo.value=t
 L.setFocus(cam.position.distanceTo(v(a,h,z)))
 await L.render()
 const bodies=cast.map(({root})=>root.getObjectByName('body'))
 const point=o=>o.getWorldPosition(new T.Vector3()).project(cam).toArray()
 window.evidence={frame:f,cam:cam.position.toArray(),fov:cam.fov,poses,
   heads:cast.map(({root})=>point(root.getObjectByName('head'))),
   common:scene.getObjectById(road.id)===road&&cast.every(({root})=>scene.getObjectById(root.id)===root),
   shadow:!!(road.receiveShadow&&key.shadow.map&&bodies.every(b=>b.castShadow&&b.customDepthMaterial?.map)),
   light:!!(masonry.userData.premium&&pool.intensity>0&&bodies.every(b=>b.material.isMeshLambertMaterial&&key.shadow.camera.layers.test(b.layers))),
   floor:!!tile.userData.senEspejo,cards:bodies.every(b=>b.geometry.type==='PlaneGeometry'),
   programCount:R.info.programs.length}
 return window.FRAME.toDataURL('image/png').split(',')[1]
}
