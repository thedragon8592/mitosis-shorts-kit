import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {buildCharacter,disposeCharacter,type Style3} from '../../kit/character/build'
import {ramp} from '../../kit/character/motion'
import {act,joints,shot,button,pop} from './layout'
const style:Style3={skin:'#fffaf1',skinShade:[.84,.77,.9],stripeA:'#e12733',stripeB:'#ffd797',bandana:'#203759',dots:'#ffdb55',hat:{t:'straw',color:'#ffc458',band:'#df233d'},hair:{color:'#372133',theta:.86},mark:{t:'mustache'},clothes:[{t:'plain',color:'#ca1744'},{t:'panel',a:.55,s0:.12,s1:1.24,color:'#ffedc3'},{t:'buttons',ang:0,s0:.37,s1:1,n:4,r:.042,color:'#392444'},{t:'band',s0:.23,s1:.31,color:'#143657'}]}
const {sin,cos,PI}=Math
export function movie(scene:T.Scene,cam:T.PerspectiveCamera){
let seed=77,random=()=>((seed=seed*16807%2147483647)/2147483647)
const red=0xc71e3b,navy=0x172340,cream=0xffebbf,gold=0xffb338,blue=0x136b80
const flat=(color:number)=>new T.MeshBasicMaterial({color})
const toon=(color:number)=>new T.MeshStandardMaterial({color,roughness:.68})
type C=number|T.Material
function add<P extends T.Object3D>(p:T.Object3D,m:P,x:number,y:number,z:number){p.add(m);m.position.set(x,y,z);return m}
const unit=new T.BoxGeometry(),orb=new T.SphereGeometry(1,16,10)
function mesh(p:T.Object3D,g:T.BufferGeometry,c:C,x:number,y:number,z:number,w=1,h=1,d=1){
 const m=add(p,new T.Mesh(g,typeof c==='number'?toon(c):c),x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;return m
}
const box=(p:T.Object3D,c:C,x:number,y:number,z:number,w:number,h:number,d:number,r=0)=>r?mesh(p,new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z):mesh(p,unit,c,x,y,z,w,h,d)
const ball=(p:T.Object3D,c:C,x:number,y:number,z:number,w:number,h=w,d=w)=>mesh(p,orb,c,x,y,z,w,h,d)
function sign(p:T.Object3D,str:string,bg:string,fg:string,x:number,y:number,z:number,w:number,h:number){
 const cv=document.createElement('canvas');cv.width=768;cv.height=192;let ctx=cv.getContext('2d')!
 ctx.fillStyle=bg;ctx.fillRect(0,0,768,192);ctx.strokeStyle=fg;ctx.lineWidth=6;ctx.strokeRect(12,12,744,168);ctx.textAlign='center';ctx.fillStyle=fg;ctx.font='900 132px Arial Black, Arial';ctx.fillText(str,384,142,708)
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z)
}
scene.background=new T.Color(0x113456)
scene.add(new T.HemisphereLight(0xffefd9,0xd5acde,1.54))
const sun=add(scene,new T.DirectionalLight(0xffdfab,2.08),-3,6,4)
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.008
add(scene,new T.PointLight(0x40dfff,8,7),-2,3,-1)
const glow=add(scene,new T.PointLight(0xff7b18,1,4),.81,2.68,-.28)
for(let i=-7;i<=7;i++)for(let j=-6;j<=6;j++)box(scene,(i+j)%2?0x34587b:0x264062,i*.83,-.041,j*.83,.826,.08,.826)
box(scene,0x153754,0,3.4,-3.9,18,7,.3)
for(let n=0;n<15;n++)box(scene,n%2?0x176377:0x17546e,(n-7)*.7,1.22,-3.71,.685,2.4,.09)
for(let y of [.15,2.42,2.53,5.45,5.62])box(scene,0xdd9f53,0,y,-3.59,14,.075,.15)
for(let s of [-1,1]){
 for(let i=0;i<12;i++)ball(scene,i%2?0x801036:0x5f1837,s*(2.6+i*.27),3.2,-3.28,.22,4,.24)
 for(let i=0;i<3;i++){
 const x=s*(1.74+.205*i)
 ball(scene,gold,x,3.68,-3.57,.078)
 box(scene,0xdea044,x,3.22,-3.59,.028,.87,.031)
 }
 for(let j=0;j<3;j++){const x=s*(2.45+j*1.18)
 ball(scene,0x162137,x,.082,.25,.26,.085,.26)
 mesh(scene,new T.CylinderGeometry(.041,.066,1.26,14),gold,x,.696,.25)
 ball(scene,gold,x,1.38,.25,.12)
 const pts=[0,.25,.5,.75,1].map(k=>new T.Vector3(x+s*1.18*k,1.31-.31*sin(k*PI),.25))
 mesh(scene,new T.TubeGeometry(new T.CatmullRomCurve3(pts),20,.064,8),red,0,0,0)
 }
}
box(scene,0x981c43,0,4.46,-3.39,4.92,1.48,.38,.15)
sign(scene,'C I N E','#1a3050','#ffd45c',0,4.46,-3.18,4.31,.91)
const bulbs:T.Mesh[]=[]
for(let j=0;j<18;j++)for(let s of [-1,1])bulbs.push(ball(scene,flat(0xffeb97),-2.19+j*.257,4.46+s*.596,-3.145,.071))
for(let x of [-1.95,-1.54,-1.13,-.72]){
 const h=.4+random()*.23
 mesh(scene,new T.CylinderGeometry(.165,.123,h,16),red,x,1.29+h/2,-2.57)
 mesh(scene,new T.CylinderGeometry(.166,.166,.093,16),cream,x,1.32+h*.63,-2.57)
 box(scene,cream,x+.04,1.39+h,-2.57,.028,.287,.026).rotation.z=-.3
}
box(scene,0x123957,-1.13,.617,-2.65,2.66,1.22,.78)
box(scene,0xfcc564,-1.13,1.24,-2.65,2.81,.105,.87,.04)
sign(scene,'TICKETS','#bd2047','#ffe5ac',-1.13,.83,-2.242,1.71,.46)
const x=.81,z=-.443
for(let i of [-1,1]){
 ball(scene,navy,x+i*.49,.209,z+.256,.206,.205,.097)
 ball(scene,gold,x+i*.49,.209,z+.345,.083,.083,.025)
}
box(scene,red,x,.994,z,1.403,1.484,.914,.078)
box(scene,navy,x,1.03,.025,1.217,1.057,.055,.027)
for(let j=0;j<11;j++)box(scene,j%2?red:cream,x+(j-5)*.102,1.02,.068,.103,.907,.036)
sign(scene,'POP!','#b71939','#fff5b3',x,1.086,.097,1.178,.379)
for(let y of [.426,1.588,1.818,3.063])box(scene,gold,x,y,z,1.496,.087,1.041,.03)
box(scene,0x9d2137,x,1.775,z,1.55,.129,1.12,.042)
for(let s of [-1,1])for(let q of [-1,1])box(scene,red,x+.651*s,2.44,z+q*.437,.06,1.211,.058,.014)
const lid=add(scene,new T.Group(),x,3.17,z)
box(lid,red,0,0,0,1.614,.209,1.179,.067)
box(lid,gold,0,.123,0,1.414,.045,1.02,.02)
for(let i=0;i<9;i++)ball(lid,flat(0xffed94),(i-4)*.165,0,.588,.036)
mesh(scene,new T.CylinderGeometry(.519,.384,.187,30),navy,x,1.936,z)
mesh(scene,new T.CylinderGeometry(.494,.491,.034,32),0xf39e33,x,2.034,z)
const kernel=ball(scene,0xf48013,x,2.143,z,.103,.101,.085)
kernel.geometry=orb.clone()
const attr=kernel.geometry.attributes.position
for(let i=0;i<attr.count;i++){
 const u=attr.getX(i),v=attr.getY(i),h=attr.getZ(i)
 attr.setXYZ(i,u*(.87+.42*v),v*1.06,h*(.76+.29*v)-.11*Math.exp(-22*u*u))
}
kernel.geometry.computeVertexNormals()
ball(kernel,0xffd755,-.06,-.22,.526,.206,.672,.119).rotation.z=-.13
ball(kernel,0xffeb97,0,-.961,.02,.212,.161,.221)
const btn=ball(scene,0x22d498,.146,1.655,.126,.102,.102,.042)
ball(scene,navy,.146,1.655,.056,.154,.154,.052)
const lamp=ball(scene,flat(0x9e3026),1.322,1.652,.07,.082)
for(let j=0;j<4;j++)box(scene,navy,.52+j*.16,1.672,.041,.115,.04,.028)
const corn=new T.IcosahedronGeometry(1,0)
const pile=new T.InstancedMesh(corn,toon(cream),431*4)
scene.add(pile);pile.frustumCulled=false
const snack=Array.from({length:4},(_,i)=>{
const mat=new T.MeshBasicMaterial({color:[0xf69828,0xffde83,0xffedaa,0xfffaf1][i],transparent:true,depthTest:false,depthWrite:false})
const m=mesh(scene,corn,mat,0,0,0);m.renderOrder=90+i;m.castShadow=false;return m})
let dummy=new T.Object3D()
for(let j=0;j<pile.count;j++)pile.setColorAt(j,new T.Color([0xffdc82,0xfff3c7,0xffe399,0xfff5dd][j%4]))
const pieces=Array.from({length:429},(_,j)=>{
 let px=random()*4.74-2.37,pz=.58+random()*.87
 let py=.081+random()**.45*(2.35-.26*Math.abs(px+.5)-.83*(pz-.58))
 return {px,pz,py,start:pop+random()*22,dur:19+random()*17,high:2.3+random()*2.67,r:.101+random()*.095,phase:random()*7}
})
function flake(i:number,x:number,y:number,z:number,r:number,a:number){
 for(let j=0;j<4;j++){
 const q=a+j*2.094
 dummy.position.set(x+(j?cos(q)*r*.59:0),y+(j?sin(q)*r*.59:0),z+(j?0:r*.51))
 dummy.rotation.set(a+j,q,a*.38);dummy.scale.setScalar(r*(j?.748:.62));dummy.updateMatrix();if(i===429){snack[j].position.copy(dummy.position);snack[j].rotation.copy(dummy.rotation);snack[j].scale.copy(dummy.scale);dummy.scale.setScalar(0);dummy.updateMatrix()}pile.setMatrixAt(i*4+j,dummy.matrix)
 }}
let person:T.Group|undefined
return (f:number)=>{
 const s=shot(f);cam.fov=s.fov;cam.position.set(...s.pos);cam.lookAt(...s.target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 if(person){scene.remove(person);disposeCharacter(person)}
 person=buildCharacter(act(f),style,{cam:s.pos,light:[-.42,.7,.54],shadow:'#170d28',shadowStrength:.67})
 scene.add(person)
 const on=ramp(f,51,53),blast=ramp(f,pop,pop+4),wobble=ramp(f,88,150)*(1-blast)
 bulbs.forEach((m,j)=>m.scale.setScalar(.071+.011*sin(f*.23+j*1.4)))
 btn.position.z=button(f)[2]-.042
 ;(lamp.material as T.MeshBasicMaterial).color.set(on?0x6effa9:0x962d20)
 glow.intensity=.29+on*(2.35+sin(.24*f)*.18)+blast*12*(1-ramp(f,166,182))
 kernel.visible=f<pop
 kernel.position.y=2.154+.078*Math.abs(sin((f-69)*.29))*on+.062*ramp(f,150,160)
 kernel.rotation.z=.18*sin(f*.59)+.77*ramp(f,148,159)
 kernel.scale.setScalar(.104+.011*sin(.45*f)*on+.071*ramp(f,149,160))
 lid.position.y=3.17+wobble*.026*sin(f*1.72)+Math.max(0,f-pop)*.175
 lid.rotation.z=wobble*.028*sin(f*1.37)+Math.max(0,f-pop)*.123
 pieces.forEach(({px,pz,py,start,dur,high,r,phase},i)=>{
 const q=Math.max(0,Math.min(1,(f-start)/dur)),b=f-start-dur
 const y=2.18+(py-2.18)*q+4*high*q*(1-q)+(b>0&&b<9?.138*sin(PI*b/9):0)
 flake(i,x+(px-x)*q,y,z+(pz-z)*q,r*ramp(f,start,start+3),phase+q*9)
 })
 let hand=joints(f).handR
 const toss=ramp(f,256,273)
 if(f>=256)hand=joints(256).handR
 const mouth=joints(f).head
 const aim=mouth.clone().add(new T.Vector3(-.033,-.112,0)).lerp(cam.position,.28)
 flake(429,hand.x+(aim.x-hand.x)*toss,hand.y+.133+(aim.y-.133-hand.y)*toss+.386*sin(toss*PI),hand.z+(aim.z-hand.z)*toss,.101*ramp(f,241,248)*(1-ramp(f,269,274)),f*.045)
 const top=joints(f).head
 flake(430,top.x-.22,top.y+.66+Math.pow(1-ramp(f,218,249),2)*2.7,top.z+.16,.131*ramp(f,219,224),1.7)
 pile.instanceMatrix.needsUpdate=true
}
}
