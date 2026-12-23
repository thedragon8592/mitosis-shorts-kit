import * as T from 'three'
import {montarAula,crearMesaAbierta,crearPisoEspejo,beam,ctex,rep} from 'lo-v2/sets-v2.js'
export const plazas={nico:[0,0,0],ines:[-.79,0,-1.09],tomas:[1.37,0,-1.28]}
export function aula(L){
 const {scene}=L
 const mat=c=>c?.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.72})
 function shape(geo,c,x,y,z){
  let a=new T.Mesh(geo,mat(c));a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;scene.add(a);return a
 }
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,24,14),cyl=new T.CylinderGeometry(1,1,1,16),plane=new T.PlaneGeometry()
 const piece=geo=>(c,x,y,z,w,h,d)=>{let a=shape(geo,c,x,y,z);a.scale.set(w,h,d);return a}
 const block=piece(cube),dot=piece(ball)
 const pared=mat(0xf5ddb4)
 const piso=crearPisoEspejo(T,L,scene,{tipo:'madera',shine:.13})
 montarAula({T,scene,shape,block,dot,ctex,rep,plane,cyl,wallMat:pared,woodDark:mat(0x82462f),woodLight:mat(0xd38a52),brass:mat(0xffb746),frameDark:mat(0x5d392e)})
 // Corcho del fondo, papeles sujetos solamente por arriba y sombras separadas del muro.
 const terracota=0x954e29,corcho=0xc5814e
 block(terracota,-.57,1.94,-3.50,2.89,1.38,.065)
 block(corcho,-.57,1.94,-3.45,2.82,1.3,.043)
 const dibujos=ctex('dibujos',1024,768,(g,r)=>{
  g.fillStyle='#fff4cd';g.fillRect(0,0,1024,768)
  for(let j=0;j<430;j++){g.fillStyle=['#7ab7cb','#8cb57c','#ebaf5e','#d96748'][j%4];let x=r()*840+90,y=r()*480+95;g.fillRect(x,y,22,24)}
  g.fillStyle='#236558';g.font='bold 64px sans-serif';g.fillText('EL HUERTO',300,689)
 })
 for(let i=0;i<5;i++){
  let x=-1.65+.532*i, y=2.05+.17*Math.sin(i*2)
  const paper=block([0xffecbe,0xeef5dd,0x84c5c0,0xffd158,0xffeadb][i],x,y,-3.407,.427,.585,.009);paper.rotation.z=.122*Math.sin(i+1)
  dot(i%2?0xa84228:0x10747e,x,y+.24,-3.383,.025,.025,.016)
  for(let j=0;j<4;j++)block(0x8b8e82,x,y-.057*j,-3.397,.23+.035*Math.sin(i+j),.013,.003)
  block(i%2?0x9fc73c:0xf8a248,x,y+.102,-3.395,.25,.094,.005)
 }
 block(new T.MeshLambertMaterial({map:dibujos}),-.41,1.94,-3.36,.92,.74,.009).rotation.z=-.032
 const madera=new T.MeshStandardMaterial({color:0xeeb472,map:beam()})
 const papel=ctex('hojaNotas',1024,768,(g,r)=>{
  g.fillStyle='#fff6de';g.fillRect(0,0,1024,768)
  for(let i=0;i<15;i++){g.fillStyle='#7db3c5';g.fillRect(0,89+44*i,1024,2)}
  for(let xx of [65,571]){g.fillStyle='#f19289';g.fillRect(xx,0,2,768)}
  g.textAlign='left';g.fillStyle='#554f5a';g.font='italic 31px Georgia';g.fillText('Miércoles',132,172);g.fillText('Fracciones',130,261);g.fillText('½  +  ¼  =',691,262)
  for(let i=0;i<14;i++){g.fillStyle='#393439';g.fillRect(490,32+i*54,46,14)}
 })
 // Franja de luz de ventana y una veladura muy tenue sobre la pared.
 const rebote=new T.PointLight(0xffb35b,3.1,3.6,2);rebote.position.set(1.08,2.09,-2.67);scene.add(rebote)
 const lapices={}
 for(const [id,[x,_,z]] of Object.entries({...plazas,otro:[1.24,0,0],otra:[-1.24,0,0],a:[-.37,0,-2.19],b:[.84,0,-2.19]})){
  crearMesaAbierta(T,scene,{x,z:z+.402,ancho:.985,fondo:.466,alto:.597,colorTablero:0xffd9a3,colorPatas:0x294546,colorFaldilla:0x237064,conTexturaMadera:true})
  for(let s of [-1,1])block(0x28464b,x+s*.185,.401,z-.167,.028,.803,.027)
  block(madera,x,.357,z,.45,.042,.385)
  block(madera,x,.756,z-.164,.515,.205,.039).rotation.x=-.08
  const libreta=new T.Group();libreta.position.set(x-.006,.597,z+.395);libreta.rotation.y=id==='nico'?.17:-.116;scene.add(libreta)
  function libro(geo,c,y,w,h,d){const o=shape(geo,c,0,y,0);o.scale.set(w,h,d);libreta.add(o);return o}
  libro(cube,id==='nico'?0xd7502b:0x1d7b95,.004,.432,.008,.277)
  libro(cube,0xffedd0,.012,.418,.013,.268)
  libro(plane,new T.MeshStandardMaterial({map:papel}),.0195,.417,.268,1).rotation.x=-Math.PI/2
  const lapiz=new T.Group();scene.add(lapiz);lapices[id]=lapiz
  for(const [c,y,h,r]of [[0xffac08,0,.185,.009],[0xde7664,-.104,.022,.0092],[0x657a7e,-.093,.014,.0097],[0xfad39f,.102,.02,.009],[0x212731,.114,.008,.0028]]){
   const t=shape(y>.095?new T.ConeGeometry(r,h,6):new T.CylinderGeometry(r,r,h,6),c,0,y,0);lapiz.add(t)
  }
  lapiz.rotation.set(0,.26,1.57,'YXZ');lapiz.position.set(x+.263,.607,z+.508)
 }
 return {piso,lapices}
}
