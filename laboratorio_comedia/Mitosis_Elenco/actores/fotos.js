import * as T from 'three'
import {crearLookV2} from 'lo-luz-v2'
import {crearPisoEspejo} from 'lo-sets'
import {crearElencoV2} from 'lo-actor-v2'
import {fox} from 'lo-zorro'
import tarjetas from './reparto/elenco.js'
import {sellos} from './sellos'
const L=crearLookV2(T,{W:720,H:900,paleta:'dia',seed:36,fov:36,blur:0.8,bloom:[.14,.42,1.22],exposure:1.09,fogDensity:.026,luces:{desde:[-4.6,6.5,4.05],hacia:[0,.85,-.4],potencia:2.68,rebote:1.68,ancho:4.7}})
const {scene,camera:cam}=L
const {actores,ready,actuar}=crearElencoV2(T,scene,sellos(tarjetas),{})
const piso=crearPisoEspejo(T,L,scene,{paleta:L.paleta,ancho:21,profundo:22,repetir:[4,4]})
const wall=new T.Mesh(new T.BoxGeometry(18,12,.18),new T.MeshLambertMaterial({color:'#cde5f1'}))
wall.position.set(0,2,-1.35);wall.receiveShadow=true;scene.add(wall)
let halo=new T.Mesh(new T.CircleGeometry(1.52,90),new T.MeshBasicMaterial({color:'#ffffec'}))
halo.position.set(0,1.74,-1.24);scene.add(halo)
const tex=new T.CanvasTexture(fox({mode:'sit'},0));tex.colorSpace=T.SRGBColorSpace
const zorro=new T.Mesh(new T.PlaneGeometry(1.65,1.65),new T.MeshBasicMaterial({transparent:true,map:tex,alphaTest:.02}))
zorro.layers.set(L.AIR);scene.add(zorro)
const estilos={
juanito:['#699fdb','think','sly','shockJump','shock'],
profesora:['#49aaa6','cross','wait','point','rage'],
vendedor:['#f29a42','present','proud','panicHands','panic'],
vera:['#ea798b','pointUp','sly','cross','wait'],
nico:['#9581d9','shrug','grin','cower','panic'],
lucho:['#5fb7a4','think','wait','eureka','laugh'],
socio:['#1cbe99','smug','smirk','point','shock'],
anita:['#fa868f','wave','grin','cheer','laugh'],
patricia:['#83bde8','point','wait','think','sly'],
tere:['#ce9ddf','present','grin','cross','sly'],
eva:['#f7b84e','eureka','proud','slump','sad'],
tito:['#5995af','workBend','wait','shrug','shock'],
zorro:['#fcb041']
}
window.modelos=Object.keys(estilos)
window.ready=ready
window.foto=async(id,t)=>{
 await ready
 const [color,p1,g1,p2,g2]=estilos[id],a=actores[id],k=a?.escala||.59
 const close=t===1, y=close?(a?k*(a.ficha.tipo==='escolar'?2.55:2.73):.89):a?k*(a.ficha.tipo==='escolar'?1.83:1.94):.83
 cam.position.set(0,y+.12,close?k*(id==='nico'?4.12:3.52):k*(a?7.1:4.9));cam.lookAt(0,y+(id==='nico'&&close?.116:0),0);cam.updateMatrixWorld()
 wall.material.color.set(color);halo.position.y=y+.23;halo.scale.setScalar(a?k*1.59:.74)
 halo.material.color.set(color).lerp(new T.Color('#fff5db'),.61)
 for(let [name,b] of Object.entries(actores)){b.root.visible=name===id;b.shadowBlob.visible=name===id}
 zorro.visible=!a
 if(a){
  let pose=t===2?p2:t===1?'idle':p1,gesto=t===2?g2:t===1?'neutral':g1
  actuar(id,31,cam,{pos:[0,0,0],mirar:'cam',seq:[[0,pose,gesto,{mirar:'cam'}]],rostroExtra:{look:t===1?0:t===2?-.44:.26}})
 }else{
  zorro.position.set(0,.84,0)
  tex.image=fox({mode:'sit',expr:['wink','happy_play','shock'][t],facing:1,wag:.16},0);tex.needsUpdate=true
 }
 L.setFocus(cam.position.z);await L.render()
 return window.FRAME.toDataURL('image/webp',.95).split(',')[1]
}
