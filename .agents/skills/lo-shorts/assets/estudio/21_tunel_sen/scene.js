import * as T from 'three'
import {makeLook} from 'cartoon/look.js'
const W=window.W,H=W*16/9,{sin,cos,PI,abs,exp}=Math
const L=makeLook({W,H,fov:55,bg:'#111b38',fog:'#293759',fogDensity:.073,exposure:1.14,blur:2.15,lineWidth:1.43,bloom:[.44,.54,.88],seed:391})
const {scene,camera:cam,renderer:R}=L,world=new T.Group()
scene.add(world)
R.shadowMap.enabled=false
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
const brick=tx(1024,1024,g=>{
 g.fillStyle='#161326';g.fillRect(0,0,1024,1024)
 for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
 let x=i*128+j%2*64,y=j*64
 g.fillStyle=['#475374','#535678','#67566c','#38546b','#546687'][Math.floor(rand()*5)]
 g.beginPath();g.roundRect(x+2,y+2,124,60,6);g.fill()
 g.fillStyle='#adc8d650';g.fillRect(x+7,y+3,114,3)
 g.fillStyle='#100c2855';g.fillRect(x+6,y+54,118,7)
 for(let k=0;k<20;k++){g.fillStyle=rand()<.5?'#ffffff11':'#00000014';g.fillRect(x+rand()*107,y+5+rand()*48,rand()*21,rand()*6)}
 }
})
brick.repeat.set(12,1)
const masonry=new T.MeshLambertMaterial({map:brick,side:T.DoubleSide})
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
const paving=L.tex(1024,1024,g=>{
 g.fillStyle='#0b1223';g.fillRect(0,0,1024,1024)
 for(let j=0;j<8;j++)for(let i=0;i<6;i++){
 let x=i*1024/6,y=j*128
 g.fillStyle=['#304563','#394464','#2b405e'][Math.floor(rand()*3)];g.fillRect(x+1,y+1,168,126)
 g.fillStyle='#81bce048';g.fillRect(x+3,y+2,166,2)
 for(let a=0;a<36;a++){g.fillStyle='#050a2217';g.fillRect(x+5+rand()*138,y+rand()*121,rand()*22,rand()*4)}
 }
},[1,12])
const tile=new T.MeshStandardMaterial({map:paving,roughness:.39,metalness:.08})
const road=mesh(new T.PlaneGeometry(8,85),tile,0,0,13)
road.rotation.x=-PI/2
L.wet(tile,0,{puddles:.78,size:1.61,shine:1.03,ripple:.52})
world.traverse(m=>{if(m.isSprite||m===dust)m.layers.set(L.AIR)})
const pool=put(new T.PointLight(0x88caff,4.5,4),0,1.15,0)
const runners=[{seed:32,hair:'#643324',top:'#ff3b31',topShade:'#a91532',zip:true,collar:'#ffbc31'},{seed:81,hair:'#401f38',top:'#14ded8',topShade:'#137385',buttons:true,collar:'#eaffff'}].map((o,i)=>{
 const m=L.person({...o,hat:false,apron:null,holding:'none'},[0,0,0],i?2.46:2.63,.32)
 m.material.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
 float hi=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
 if(hi>.64) outgoingLight*= (.64+.16*(1.-exp(-3.*(hi-.64))))/hi;
 #include <opaque_fragment>`)
 }
 const shadow=mesh(quad,new T.MeshBasicMaterial({color:0x06041f,map:halo,transparent:true,depthWrite:false,opacity:.94}),0,.01,0)
 shadow.rotation.x=-PI/2;shadow.scale.set(1.56,1.25,1);shadow.layers.set(L.AIR)
 return (f,z,profile)=>{
 const w=PI*2*(f/16+i*.44)
 m.position.x=(i?.52:-.52)+.049*sin(w)
 m.position.z=z+(profile?(i?-.75:.26):(i?-.34:.24))+.064*sin(f*.15+i)
 m.position.y=(i?2.46:2.63)*.51+.025*Math.max(0,-cos(w*2))
 shadow.position.set(m.position.x,.01,m.position.z)
 const face=f<42?'smirk':f<69?'down':f<119?'angry':f<128+5*i?'tired':f<166?'shock':f<220?'angry':f<256?'shock':'happy'
 L.face(m)
 L.act(m,{profile,face,walk:w,bob:28*sin(w*2-.36),lean:(profile?0:1.85*sin(w)),tilt:profile?-5:5*sin(f*.135+i),glance:32*cos(f*.073+i),blink:[28,80,121,171,253,283].some(k=>abs(f-k-i*3)<1.6),alert:!i&&f>=130&&f<163?1.1+sin(f*.4):0})
 }
})
const bounds=[0,60,117,164,219,256,300]
L.play({seconds:10,fps:30,fade:0,shots:bounds.slice(1).map((end,j)=>({
 from:bounds[j]/30,to:end/30,
 zoom:[{start:.91,creep:.13,punches:[[1.2,.06,.42]]},{start:.62,creep:.025},{start:.94,creep:.045,punches:[[4.31,.135,.32]]},{start:1.07,creep:-.07},{start:.85,creep:.072},{start:1.06,creep:-.1}][j],
 focusOn:t=>[0,1.15,t*3.18],
 camera(t,k){
 const f=Math.round(t*30),z=t*3.18,u=L.ease(k),side=j===1
 let [x,y,d,h,a]=[[-.73+1.31*u,.53+1.02*u,5.56-.69*u,1.02,0],[-3.18,.72+.58*u,.32-.74*u,1.01,-.06],[.35-.72*u,1.44,3.89-.34*u,1.34,-.057-.117*u],[1.16-2.15*u,2.43-1.76*u,5.07,1.31,0],[-.38+.67*u,.21+.26*u,3.82+.55*u,.95,0],[.34-.57*u,1.31+.49*u,4.31+1.01*u,1.2,0]][j]
 cam.position.set(x,y,z+d);cam.lookAt(a,h,side?z-.12:z);cam.rotateZ(.039*cos(PI*k+j));cam.updateMatrixWorld()
 pool.position.z=z-.61;move(f,t,z,side);runners.forEach(fn=>fn(f,z,side))
 }
}))})
window.draw=async f=>{await window.renderFrame(f);return window.FRAME.toDataURL('image/jpeg',.987).split(',')[1]}
