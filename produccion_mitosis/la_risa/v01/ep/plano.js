import * as T from 'three'
import {crearElencoV2} from 'lo-v2/actor-v2.js'
import {crearLookV2} from 'lo-v2/luz-v2.js'
import {ACCIONES} from 'lo-actuacion'
import {crearInterpretacion,pista} from './interpretacion'
import {aula,plazas} from './salon'
import {vestir} from './detalle'
import tarjetas from './reparto/elenco'
const {cos,sin,PI}=Math
const W=window.W||540,H=Math.round(W*16/9)
const L=crearLookV2(T,{W,H,paleta:'dia',fov:46,exposure:1.10,blur:23*W/1080,lineWidth:.89*W/1080,luces:{desde:[-6,4.16,2.36],hacia:[0,.89,0],potencia:3.3,rebote:1.54},bloom:[.080,.37,.935]})
const {scene,camera:cam}=L
const G=aula(L)
const elenco=crearElencoV2(T,scene,tarjetas,{},{luzOpciones:{piel:.24,rostro:.34,tela:.255,borde:.17}}),A=elenco.actores
const alCuadro=crearInterpretacion(A,{}),detalle={}
window.ready=elenco.ready.then(()=>{for(const id in A)detalle[id]=vestir(T,A[id],id)})
window.planos=[0]
const s=(x,a,b)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
// Posición lateral, flexión lumbar, inclinación de cuello, mirada 3/4, barbilla y presión del tórax
const eje=pista([[0,-.016,.107,-.018,-.08,.048,.018],[8,-.013,.09,.011,-.09,.021,.014],[16,-.032,-.009,.037,-.31,-.009,.002],[24,-.029,-.013,.036,-.32,-.012,-.011],[34,-.039,.057,.035,-.42,.039,-.029],[39,-.043,.099,.057,-.42,.046,.011],[46,-.03,.062,.048,-.47,.027,.003],[52,-.005,.111,.009,-.25,.071,-.019],[60,.029,.175,-.028,.006,.093,.019],[67,.047,.201,-.043,.13,.109,.021],[74,.057,.084,-.087,.16,.057,-.031],[81,.088,.225,-.128,.27,.136,.043],[91,.133,.254,-.16,.4,.139,.064],[99,.11,.269,-.115,.36,.14,.061],[106,.059,.131,-.067,.34,.091,-.028],[112,.064,.159,-.089,.31,.094,-.022],[119,.079,.219,-.081,.24,.107,.027],[121,.067,.189,-.012,-.035,.06,.036],[127,-.026,-.087,.041,-.29,-.06,-.026],[132,-.017,-.039,.018,-.26,-.031,.003],[140,-.014,-.028,.03,-.235,-.025,.012],[146,-.01,-.026,.029,-.28,-.016,.009],[155,-.016,.012,.022,-.29,-.012,-.009]])
const estallidos=[[39,.49],[43,.21],[56,.6],[63,.54],[79,1],[86,.82],[93,.71],[99,.41],[118,.81]]
const impulso=f=>estallidos.reduce((a,[n,h])=>a+h*(Math.exp(-(((f-n)/1.9)**2))-.38*Math.exp(-(((f-n-3)/2.2)**2))),0)
function mov(f,id){
 if(id!=='nico'){
  const u=id==='ines', k=s(f,u?46:59,u?55:69)-s(f,u?119:123,u?128:136), lee=u?1-s(f,6,18):0
  return [(u?1:-1)*k*.049,lee*.142+.023+.021*k,(u?-1:1)*k*.073,(u?-.04:-.32)+(u?.78:-.41)*k,lee*.085+.012*k,0]
 }
 return eje(f)
}
for(const id in A)ACCIONES[id]=c=>{
 const p=ACCIONES.idle(c), f=c.f,[x,z,tilt,turn,chin,press]=mov(f,id)
 const j=id==='nico'?impulso(f):0,j2=id==='nico'?impulso(f-1.42):0
 p.lean=[x+.009*j,z+.046*j];p.bend=[x*.16,z*.21]
 p.head.tilt=tilt+.014*j2+.005*sin(f*.071+c.s)
 p.head.turn=turn;p.head.dy-=chin*.22+.024*j2
 p.squash=1-press*.53-.027*j+.006*sin(f*.11+c.s)
 return p
}
const camara=pista([[0,-.491,1.004,3.02,44.5],[13,-.478,1.025,3.01,44.1],[35,-.466,1.022,2.995,43.7],[45,-.45,1.012,2.98,43.5],[51,-.308,1.006,2.964,42],[62,.012,.969,2.88,35.7],[70,.041,.965,2.823,33.7],[79,.033,.981,2.777,33.2],[93,.088,.94,2.723,32.7],[104,.061,.934,2.71,32.5],[116,.052,.954,2.697,32.5],[126,-.012,.994,2.682,32.5],[133,-.016,1.023,2.69,32.7],[142,-.012,1.011,2.701,32.8],[155,-.01,1.002,2.702,32.81]])
import {revisarCamara} from 'lo-camara'
const v=()=>new T.Vector3()
let encuadre
window.checkCamera=()=>{
 const claves=Array.from({length:156},(_,i)=>{lente(i);return encuadre})
 return revisarCamara([{desde:0,hasta:155,claves}])
}
window.checkStride=()=>[]
window.checkTouch=()=>{
 const d=[]
 for(const f of [1,21,31,40,46,62,73,89,107,125,151]){
  mover(f)
  for(const a of Object.values(A))for(const side of ['R','L']){
   if(a===A.nico&&side==='R'&&f>29&&f<74) continue
   d.push(a.root.getObjectByName('palma'+side).userData.apoyo)
  }
 }
 return d
}
function lente(f){
 const [x,y,z,field]=camara(f)
 const vv=s(f,45,71),ajuste=.002*sin(f*.24)+.0007*sin(f*.63)
 cam.position.set(-.302+.162*vv+.016*sin(f*.062),1.305-.056*vv+.006*cos(f*.053),z)
 cam.fov=field-2.7+2.47*vv+.76*s(f,115,126);cam.lookAt(x+ajuste-.005*(1-vv)+.063*(s(f,63,84)-s(f,96,105))+.021*(s(f,49,63)-s(f,115,124))+.03*(s(f,105,116)-s(f,118,124))-.024*(s(f,121,125)-s(f,126,135)),y+.024+.0025*cos(f*.19)+.0009*sin(f*.39),-.478*(1-vv))
 cam.rotateZ(-.007+.004*cos(f*.054)-.009*sin(PI*vv))
 cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 encuadre={f,pos:cam.position.toArray(),mira:cam.getWorldDirection(v()).multiplyScalar(z).add(cam.position).toArray(),roll:cam.rotation.z*180/Math.PI,fov:cam.fov}
}
function mover(f){
 lente(f)
 alCuadro(f)
 // La camisa y las manos siguen la misma columna, con las muñecas apoyadas en el escritorio.
 let cabezas={},dist={}
 for(const [id,a]of Object.entries(A)){
  const [x,z,t,turn,chin,press]=mov(f,id),n=id==='nico', h=.637/a.escala
  const k=n?impulso(f):0
  const manoL=[.327+.024*s(f,120,126),h+.014,.6]
  const manoR=[-.429,h+.002,.66]
  const joints=elenco.actuar(id,f,cam,{pos:plazas[id],turnoBase:turn*.34,accion:id,sentado:true,manoR,manoL,frenteR:1,frenteL:1,rostroExtra:{turn,cabeceo:chin+.021*k}})
  detalle[id](f,joints,{x,z,t,turn,chin,press,k,late:n?impulso(f-2):0})
  a.root.updateMatrixWorld(true)
  const head=a.headNode.getWorldPosition(v())
  dist[id]=head.clone().applyMatrix4(cam.matrixWorldInverse).z*-1
  cabezas[id]=head.project(cam).toArray().slice(0,2)
 }
 let foco=s(f,48,62)
 L.setFocus(dist.ines*(1-foco)+dist.nico*foco+.016*Math.exp(-(((f-63)/6)**2)))
 const sol=L.luces.sun
 sol.intensity=3.06+.19*sin(.036*f+.42)-.36*(s(f,38,71)-s(f,93,132))
 return {f,cabezas,cam:cam.position.toArray(),dist}
}
window.mover=mover
window.drawLive=async f=>{
 const m=mover(f);await L.render()
 window.evidence={frame:f,cam:cam.position.toArray(),fov:cam.fov,common:G.piso.parent===scene&&A.nico.root.parent===scene,shadow:!!L.luces.sun.shadow.map,light:!!L.luces.sun.isLight,floor:!!G.piso.material.userData.senEspejo,cards:A.nico.root.getObjectByName('body').geometry.type==='PlaneGeometry'}
 return m
}
window.draw=async f=>{await window.drawLive(f);return window.FRAME.toDataURL('image/png').split(',')[1]}
