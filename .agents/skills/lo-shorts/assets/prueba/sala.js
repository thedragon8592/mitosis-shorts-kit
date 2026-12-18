// Adaptado de 16_rick/scene.js, 09_solo_una/cine.js y 24_subasta/estudio.js.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import motion from 'lo-motion'
import raw from 'lo-corn'
const data=new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4)
import {makeLook} from '../fuentes/sen/cartoon/look.js'
import {ctex,rep,stoneHD} from '../fuentes/cartoon-3d/templates/bridge/paint'
import {patchToon,PREM} from '../fuentes/animated/code/src/engine/look/premium'
import {contactShadow} from '../fuentes/winklore/kit/light'
import {crearActor} from './actor'
import urls from 'lo-cards'
// La sala con el vendedor usa un único renderer. Ancho lógico independiente del archivo de salida.
const W=window.W||1080
const L=makeLook({W,H:W*16/9,exposure:1.01,lineWidth:1.4*W/1080,blur:.48*W/1080,fog:'#394163',fogDensity:.024,bloom:[.225,.46,.868],seed:77})
const {renderer:R,scene,camera:cam}=L
const motes=L.dust(85,[-2,1,-2],[2,5,0],'#ffc868',.014,.46)
const {sin,cos,PI}=Math,brass=0xffba48,scarlet=0xd2173b,plum=0x23132d,ivory=0xffedc2
const cub=new T.BoxGeometry(),orb=new T.SphereGeometry(1,22,12),plane=new T.PlaneGeometry()
const lit=color=>new T.MeshBasicMaterial({color})
const metal=new T.MeshStandardMaterial({color:brass,roughness:.31,metalness:.32})
function put(m,x,y,z,parent=scene){m.position.set(x,y,z);parent.add(m);return m}
function shape(g,c,x,y,z,p){
 const m=new T.Mesh(g,c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.54}))
 m.castShadow=m.receiveShadow=!m.material.isMeshBasicMaterial
 return put(m,x,y,z,p)
}
function block(c,x,y,z,w,h,d,b=0,p){
 let m=shape(b?new RoundedBoxGeometry(w,h,d,2,b):cub,c,x,y,z,p)
 if(!b)m.scale.set(w,h,d)
 return m
}
function dot(c,x,y,z,w,h=w,d=w,p){let m=shape(orb,c,x,y,z,p);m.scale.set(w,h,d);return m}
function label(word,x,y,z,w,h,bg,fg){
 const tex=ctex(word,1024,256,g=>{
 g.fillStyle=bg;g.fillRect(0,0,1024,256)
 g.strokeStyle=fg;g.lineWidth=5;g.strokeRect(12,12,1000,232)
 g.fillStyle=fg;g.font='900 183px Arial Black, Arial';g.textAlign='center';g.textBaseline='middle'
 g.shadowBlur=18;g.shadowColor=fg+'88';g.fillText(word,512,139,920)
 })
 shape(plane,new T.MeshBasicMaterial({map:tex}),x,y,z).scale.set(w,h,1)
}
const halo=ctex('luz',128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.3,'#ffffff60');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
function glow(x,y,z,color,size,o,p){
 const s=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity:o,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 s.scale.setScalar(size);return put(s,x,y,z,p)
}
scene.background=new T.Color(0x16132e)
scene.add(new T.HemisphereLight(0xffedd4,0x9885de,1.18))
const sun=put(new T.DirectionalLight(0xffddae,1.98),-3,6,4)
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.008
sun.position.set(-5.1,6,2.85)
Object.assign(sun.shadow.camera,{left:-4,right:4,bottom:-3,top:5,near:.1,far:18})
sun.shadow.camera.updateProjectionMatrix()
put(new T.PointLight(0x37ceff,13,6),-1.91,2.84,-1.47)
put(new T.PointLight(0xff4978,12,6),2.4,3.03,-1.67)
const pilot=put(new T.PointLight(0xff9d23,1,3.8),.81,2.68,-.28)
const tiles=ctex('damero',1024,1024,(g,r)=>{
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
 const x=i*128,y=j*128
 g.fillStyle=(i+j)%2?'#32587c':'#1e3254';g.fillRect(x,y,128,128)
 g.strokeStyle='#09192b';g.lineWidth=2;g.strokeRect(x,y,128,128)
 g.fillStyle='#9bc5db55';g.fillRect(x+2,y+2,124,2)
 for(let k=0;k<36;k++){g.fillStyle='#ffffff09';g.fillRect(x+r()*116,y+r()*122,10,1)}
 }})
const floor=shape(plane,new T.MeshStandardMaterial({map:rep(tiles,2,2),roughness:.52}),0,0,0)
floor.scale.set(13.28,13.28,1);floor.rotation.x=-PI/2
// La luz de contacto de Animated modifica la piedra. El suelo recibe aparte el espejo de Sen.
PREM.premGround.value.x=.29
PREM.premMacro.value.x=.16
L.wet(floor.material,0,{puddles:.51,size:2.4,shine:1.12,ripple:.085})
const injectWet=floor.material.onBeforeCompile
floor.material.onBeforeCompile=function(shader,renderer){
  injectWet.call(this,shader,renderer)
  this.userData.senEspejo=shader.uniforms.wetMap?.value?.isTexture && shader.fragmentShader.includes('texture2D(wetMap')
  this.userData.tiempo=shader.uniforms.wetTime
  this.userData.modo=shader.uniforms.wetShow
}
const wall=block(patchToon(new T.MeshToonMaterial({map:rep(stoneHD('cine',['#203751','#182d47','#263c58','#1b324d'],'#182641'),2,1)})),0,3.9,-3.91,15,8,.25)
for(let j=-6;j<=6;j++)block(j%2?0x105771:0x15485f,.57*j,1.22,-3.68,.551,2.42,.123,.022)
for(let y of [.16,2.46,2.55,5.47,5.65])block(metal,0,y,-3.55,13,.045,.163)
for(let side of [-1,1]){
 for(let j=0;j<15;j++)dot(j%2?0x6c1030:0x971637,side*(2.6+j*.281),3.1,-3.33,.224,4.3,.233)
 for(let j=0;j<3;j++){
 let x=side*(1.76+j*.217)
 block(metal,x,3.11,-3.55,.036,1.01,.055)
 dot(metal,x,3.64,-3.55,.071)
 const a=side*(2.45+j*1.18)
 dot(plum,a,.072,.25,.26,.08,.26)
 block(metal,a,.667,.25,.097,1.29,.097,.043)
 dot(metal,a,1.38,.25,.126)
 let path=new T.CatmullRomCurve3([0,.25,.5,.75,1].map(k=>new T.Vector3(a+side*1.18*k,1.31-.31*sin(k*PI),.25)))
 shape(new T.TubeGeometry(path,18,.064,10),scarlet,0,0,0)
 }
 const ray=new T.MeshBasicMaterial({color:0xffbb65,transparent:true,opacity:.035,depthWrite:false,blending:T.AdditiveBlending})
 const light=shape(new T.CylinderGeometry(.07,1.25,4.02,24,1,true),ray,side*1.64,3.06,-2)
 light.castShadow=false;light.rotation.z=-side*.26
}
block(0x870e31,0,4.46,-3.45,4.95,1.54,.416,.14)
block(metal,0,4.46,-3.22,4.44,1.021,.041,.02)
label('C I N E',0,4.46,-3.19,4.37,.957,'#151832','#ffda63')
const bulbs=[]
for(let y of [3.859,5.061])for(let i=0;i<18;i++){
 let x=(i-8.5)*.257
 bulbs.push(dot(lit(0xffefb6),x,y,-3.154,.07))
 glow(x,y,-3.064,0xffb637,.43,.65)
}
block(0x0c405c,-1.13,.633,-2.66,2.67,1.26,.8,.06)
block(brass,-1.13,1.23,-2.66,2.86,.13,.96,.052)
label('TICKETS',-1.13,.83,-2.23,1.71,.461,'#c51636','#ffe6aa')
for(let n=0;n<4;n++){
 let x=-1.95+n*.41
 shape(new T.CylinderGeometry(.164,.12,.49,16),scarlet,x,1.54,-2.57)
 shape(new T.CylinderGeometry(.156,.15,.102,16),ivory,x,1.59,-2.57)
 block(ivory,x+.024,1.896,-2.57,.028,.32,.026).rotation.z=-.29
}
const cart=put(new T.Group(),.81,0,-.443)
const box=(c,x,y,z,w,h,d,b)=>block(c,x,y,z,w,h,d,b,cart)
contactShadow(scene,.81,0,-.29,1.36,.895,.75)
const contacts=['R','L'].map(()=>contactShadow(scene,0,0,0,.33,.19,.68))

for(let x of [-.49,.49]){
 dot(plum,x,.209,.275,.209,.209,.086,cart)
 dot(metal,x,.209,.356,.115,.115,.023,cart)
 dot(plum,x,.209,.381,.039,.039,.01,cart)
}
box(scarlet,0,1,0,1.401,1.488,.91,.063)
box(plum,0,1.03,.472,1.254,1.082,.052,.024)
for(let j=-5;j<=5;j++)box(j%2?ivory:scarlet,j*.104,1.03,.509,.103,.955,.028)
label('POP!',.81,1.086,.117,1.199,.409,'#c91337','#fff6c5')
for(let y of [.425,1.589,1.814,3.059])box(metal,0,y,0,1.526,.072,1.045,.023)
box(0xaa133a,0,1.777,0,1.539,.134,1.12,.04)
for(let x of [-.651,.651])for(let z of [-.437,.437]){
 box(scarlet,x,2.445,z,.066,1.224,.067,.018)
 box(metal,x,1.94,z,.078,.191,.078,.01)
}
const lid=put(new T.Group(),0,3.17,0,cart)
block(scarlet,0,0,0,1.61,.206,1.18,.052,lid)
block(metal,0,.121,0,1.45,.047,1.046,.02,lid)
for(let j=-4;j<=4;j++){dot(lit(0xffe297),.165*j,0,.593,.038,.038,.038,lid);glow(.165*j,0,.64,0xffb13a,.23,.5,lid)}
shape(new T.CylinderGeometry(.52,.38,.183,48),plum,0,1.934,0,cart)
shape(new T.CylinderGeometry(.501,.51,.039,48),metal,0,2.032,0,cart)
const button=dot(0x21e6a2,.146,1.655,.126,.102,.102,.042)
dot(plum,.146,1.655,.054,.153,.153,.051)
const led=dot(lit(0xa62117),1.322,1.656,.069,.081)
for(let j=0;j<4;j++)box(plum,j*.153-.28,1.676,.46,.113,.038,.031)
const seed=put(new T.Group(),0,2.154,0,cart)
const outline=[0,.19,.28,.38,.533,.651,.784,.86,.883,.87,.76,.53,0].map((v,i)=>new T.Vector2(v,i*.18-1.055))
shape(new T.LatheGeometry(outline,36),0xff8813,0,0,0,seed).scale.z=.83
dot(0xffcf50,-.041,-.19,.47,.19,.645,.143,seed).rotation.z=-.31
dot(0xffeba1,0,-.952,0,.194,.21,.18,seed)
const popped=new T.IcosahedronGeometry(1,0)
const vertex=popped.attributes.position
for(let k=0;k<vertex.count;k++){
 const x=vertex.getX(k),y=vertex.getY(k),z=vertex.getZ(k)
 const r=1+.146*Math.sin(7*x+3*y)*Math.cos(5*z+4*y)+.062*Math.cos(x*13-z)
 vertex.setXYZ(k,x*r,y*r,z*r)
}
popped.computeVertexNormals()
const cloud=new T.InstancedMesh(popped,new T.MeshStandardMaterial({color:0xffffed,roughness:.92,flatShading:true}),431*4)
cloud.layers.set(0);cloud.frustumCulled=false;scene.add(cloud)
const last=[]
for(let i=0;i<4;i++){
 let m=shape(popped,new T.MeshBasicMaterial({color:[0xf69e22,0xffcd65,0xffea96,0xfff4cc][i],depthTest:true,depthWrite:true}),0,0,0)
 m.castShadow=false;last.push(m)
}
for(let j=0;j<cloud.count;j++)cloud.setColorAt(j,new T.Color([0xffb430,0xfffbdb,0xffe994,0xfffbef][j%4]))
const dummy=new T.Object3D()
const {ready,cast,root}=crearActor({T,L,scene,cam,shape,plane,put,lit,dot,urls})
window.ready=ready
scene.traverse(m=>{if(m.material?.transparent||m.isSprite)m.layers.set(L.AIR)})
window.draw=async f=>{
 const a=motion[f],s=a.camera
 cam.fov=s.fov;cam.position.set(...s.pos);cam.lookAt(...s.target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 cast(a,cam,f)
 for(let j=0;j<2;j++){
   const foot=a.points[j?'ankleL':'ankleR']
   contacts[j].position.set(foot[0],.006,foot[2])
 }
 motes.position.y=.12*sin(f*.032);motes.position.x=.17*sin(f*.014)
 bulbs.forEach((b,i)=>b.scale.setScalar(.071+.011*sin(f*.23+2*Math.floor(i/2)+(i>=18?1:0))))
 pilot.intensity=a.light*.62;button.position.z=a.button[2]-.042
 led.material.color.set(f>51?0x78ffd5:0x9f1726)
 lid.position.y=a.lid[0];lid.rotation.z=a.lid[1]
 seed.visible=f<161;seed.position.y=a.kernel[0];seed.scale.setScalar(a.kernel[1]);seed.rotation.z=a.kernel[2]
 for(let i=0;i<431;i++){
 let n=(f*431+i)*5,x=data[n],y=data[n+1],z=data[n+2],r=data[n+3],angle=data[n+4]
 for(let j=0;j<4;j++){
 const q=angle+j*2.094,m=i===429?last[j]:dummy
 m.position.set(x+(j?.59*r*cos(q):0),y+(j?.59*r*sin(q):0),z+(j?0:r*.51))
 m.rotation.set(angle+j,q,.38*angle);m.scale.setScalar(r*(j?.748:.62))
 if(i===429)dummy.scale.setScalar(0)
 dummy.updateMatrix();cloud.setMatrixAt(i*4+j,dummy.matrix)
 }}
 cloud.instanceMatrix.needsUpdate=true
 if(floor.material.userData.tiempo)floor.material.userData.tiempo.value=f/30
 L.setFocus(cam.position.distanceTo(new T.Vector3(...s.target)));await L.render()
 const hand=root.getObjectByName('handL')
 const error=hand.position.distanceTo(button.position.clone().add(new T.Vector3(0,0,button.scale.z)))-hand.scale.x
 const body=root.getObjectByName('body')
 const point=o=>o.getWorldPosition(new T.Vector3()).project(cam).toArray()
 window.evidence={frame:f,cam:cam.position.toArray(),fov:cam.fov,contact:error,
   head:point(root.getObjectByName('head')),button:point(button),wall:point(wall),
   common:scene.getObjectById(root.id)===root&&scene.getObjectById(cart.id)===cart,
   shadow:!!(body.castShadow&&body.customDepthMaterial?.map&&sun.shadow.map&&cart.children.some(c=>c.receiveShadow)),
   light:!!(wall.material.userData.premium&&pilot.intensity>0&&body.material.isMeshLambertMaterial&&sun.shadow.camera.layers.test(body.layers)),
   floor:!!floor.material.userData.senEspejo, cards:body.geometry.type==='PlaneGeometry', programCount:R.info.programs.length}
 return window.FRAME.toDataURL('image/png').split(',')[1]
}

window.checkTouch=()=>motion.slice(51,61).map((a,i)=>{
 const f=51+i, s=a.camera
 cam.position.set(...s.pos)
 cast(a,cam,f)
 button.position.z=a.button[2]-.042
 const hand=root.getObjectByName('handL')
 return hand.position.distanceTo(button.position.clone().add(new T.Vector3(0,0,button.scale.z)))-hand.scale.x
})

// Aislar cada aporte sin desplazar cámara, pose, atrezo ni instante.
window.variantes=async()=>{
 const before=new Map()
 const one=async()=>{await L.render(); return window.FRAME.toDataURL('image/png').split(',')[1]}
 root.traverse(o=>{if(o.castShadow){before.set(o,true);o.castShadow=false}})
 const sinSombra=await one()
 before.forEach((_,o)=>o.castShadow=true)
 floor.material.userData.modo.value=1
 const seco=await one()
 floor.material.userData.modo.value=0
 const I=pilot.intensity
 pilot.intensity=0
 const sinPiloto=await one()
 pilot.intensity=I
 await L.render()
 return {sinSombra,seco,sinPiloto}
}
