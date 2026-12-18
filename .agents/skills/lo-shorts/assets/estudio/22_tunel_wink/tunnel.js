import * as T from 'three'
import {buildCharacter,disposeCharacter} from '../../../winklore/kit/character/build'
import {faceChange,blinkAt,ramp} from '../../../winklore/kit/character/motion'
import {palette,mountLight,worldMat} from '../../../winklore/kit/light'
const W=window.W,H=W*16/9,{sin,cos,PI,abs,exp}=Math
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
R.setSize(W,H);R.toneMapping=T.NoToneMapping
const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,W/H,.04,59),world=new T.Group()
scene.add(world);scene.background=new T.Color(0x12223e);scene.fog=new T.FogExp2(0x243554,.088)
const v=(x,y,z)=>new T.Vector3(x,y,z)
const ease=(f,a,b)=>{let t=Math.max(0,Math.min(1,(f-a)/(b-a)));return t*t*t*(10+t*(-15+6*t))}
let seed=391
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const put=(o,x,y,z,p=world)=>{o.position.set(x,y,z);p.add(o);return o}
const unlit=c=>new T.MeshBasicMaterial({color:c,toneMapped:false})
const mat=c=>worldMat(new T.Color(c),{shine:.22})
const mesh=(geo,m,x,y,z,p)=>put(new T.Mesh(geo,m),x,y,z,p)
const cube=new T.BoxGeometry(),sph=new T.SphereGeometry(1,24,16),quad=new T.PlaneGeometry()
function box(m,x,y,z,w,h,d,p){let o=mesh(cube,m,x,y,z,p);o.scale.set(w,h,d);return o}
function ball(m,x,y,z,w,h,d,p){let o=mesh(sph,m,x,y,z,p);o.scale.set(w,h,d);return o}
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tx(w,h,paint){let c=canvas(w,h);paint(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const halo=tx(128,128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#fff');a.addColorStop(.23,'#ffffff6a');a.addColorStop(.65,'#ffffff14');a.addColorStop(1,'#ffffff00');g.fillStyle=a;g.fillRect(0,0,128,128)})
function glow(c,x,y,z,w,h,p,opacity=.92){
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
const pal=palette('#fff5dc','#454475','#f53d42')
const lights=mountLight(scene,R,pal,{sun:[-.46,.78,.32],strength:1.69,fill:.75,map:1024,warm:'#ffe3bc'})
let lamps=Array.from({length:5},()=>put(new T.PointLight(aqua,21,6.6),0,2,0))
const stars=new T.BufferGeometry(),xyz=[]
for(let i=0;i<1400;i++)xyz.push(rand()*6.6-3.3,rand()*5,rand()*65-22)
stars.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
const dust=put(new T.Points(stars,new T.PointsMaterial({color:0xffdf96,size:.009,transparent:true,opacity:.42,depthWrite:false})),0,0,0)
const rt=new T.WebGLRenderTarget(Math.round(W*.4),Math.round(H*.4))
const floor=mesh(new T.PlaneGeometry(8,85),new T.ShaderMaterial({
 uniforms:{refl:{value:rt.texture},res:{value:new T.Vector2(W,H)},time:{value:0}},
 vertexShader:'varying vec3 pt;void main(){pt=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);}',
 fragmentShader:`varying vec3 pt;uniform vec2 res;uniform sampler2D refl;uniform float time;
 void main(){vec2 uv=gl_FragCoord.xy/res;vec2 p=pt.xz;
 float h=sin(p.x*4.+p.y*6.)*.3+sin(19.*p.y+sin(p.x*9.))*.12+sin(47.*p.y+time*4.)*.064;
 vec2 q=fract(p*vec2(.82,1.13));float e=min(min(q.x,q.y),min(1.-q.x,1.-q.y));
 float wet=smoothstep(-.28,.25,h+.23*cos(p.x*7.-p.y));
 uv+=vec2(h*.009,.002*sin(p.y*77.+p.x*12.+time));
 vec3 r=texture2D(refl,uv).rgb;
 vec3 a=vec3(.034,.057,.109)*(1.+h*.24);
 vec3 col=mix(a,r,.23+.34*wet);
 col*=.56+.44*smoothstep(.002,.014,e);
 col+=vec3(.16,.38,.43)*(1.-smoothstep(.014,.024,abs(abs(p.x)-2.17)));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`
}),0,0,13)
floor.rotation.x=-PI/2
// A sleeping guardian at the back of the same gallery
const eye=put(new T.Group(),0,2.85,-4)
ball(ink,0,0,0,1.54,.82,.42,eye)
ball(unlit(0xff734c),0,0,.09,1.39,.69,.416,eye)
ball(unlit(0xffe370),0,0,.28,.69,.598,.352,eye)
const pupil=ball(ink,0,0,.59,.17,.55,.11,eye)
ball(unlit(0xfff9e0),-.19,.28,.7,.084,.084,.05,eye)
glow(0xff5639,0,0,-.28,6,4,eye,.93)
const runners=[0,1].map(i=>{
 const style={skin:'#fffaf2',skinShade:[.82,.76,.89],stripeA:'#f92238',stripeB:'#ffbd4c',bandana:'#ffb621',dots:'#ffdd87',hair:{color:i?'#391b37':'#412032',theta:i?.98:.84,amp:i?.19:.09,tufts:i?5:0,spikes:7},clothes:[{t:'plain',color:i?'#0cbbbe':'#eb2240'},{t:'band',s0:.11,s1:.21,color:i?'#123457':'#642039'},{t:'panel',s0:.21,s1:1.15,a:.093,color:i?'#fff8bf':'#ffeab7'},{t:'buttons',ang:.22,s0:.36,s1:.89,n:3,r:.039,color:'#1a1736'}]}
 if(i)style.hat=null;else {delete style.hair;style.mark={t:'mustache'}}
 let last
 const scale=i?.636:.68
 const moods=[[0,{eyes:'moon',mouth:'smirk',lid:.58}],[32,{eyes:'O',mouth:'wavy',brows:{ang:.18,height:.03}}],[62,{eyes:'moon',lid:.36,mouth:'line',brows:{ang:-.27,height:.01}}],[111,{eyes:'O',mouth:'line'}],[126+i*5,{eyes:'O',mouth:'o',mouthScale:1.78,brows:{ang:.22,height:.08}}],[164,{eyes:'chevron',mouth:'teeth'}],[184,{eyes:'O',mouth:'wavy',brows:{ang:.28,height:.065}}],[222,{eyes:'O',mouth:'o',mouthScale:1.45,brows:{ang:.21,height:.06}}],[255,{eyes:'moon',mouth:'smile',lid:.42}],[272,{eyes:'arc',mouth:'laugh',mouthOpen:.86}]]
 return (f,z,side)=>{
 if(last){world.remove(last);disposeCharacter(last)}
 const ph=(f/16+i*.44)%1,th=2*PI*ph
 const x=(i?.51:-.51)+.036*cos(th+.4),depth=z+(side?(i?-.71:.34):(i?-.42:.23))+.065*sin(f*.163+i*2)
 const sp=3.18/30/scale,span=16*sp
 function foot(sign){
  const q=(ph+(sign>0?.5:0))%1,u=Math.max(0,(q-.35)/.65),k=sin(PI*u)
  const stride=q<.35?span*(.175-q):span*(-.175*cos(PI*u)-.65/(2*PI)*sin(2*PI*u))
  return {p:[sign*(.196+.061*k),.034+.61*k*k*(1+.38*cos(PI*u)),stride],heading:sign*.18,toe:-.79*k*cos(PI*u)}
 }
 let face=moods[0][1]
 for(const [a,b] of moods.slice(1))if(f>=a)face=faceChange(face,b,ramp(f,a,a+5))
 const look=ramp(f,32,45)-ramp(f,57,66),panic=ramp(f,122,132)-ramp(f,151,164)
 face={...face,blink:Math.max(face.blink||0,blinkAt(f,[22+i*6,78+i*2,117,177,210+i*7,264]))}
 const y=1.086-.088*cos(th*2-1.96)
 const pump=cos(th+.76)
 const hand=k=>[k*(.48-.084*k*pump),y+.68+.26*k*pump,.43+.496*k*pump]
 let left=hand(1)
 if(!i)left=left.map((v,j)=>v+([.92,y+1.46,.68][j]-v)*panic)
 const pose={hips:[0,y,0],turn:-.32*pump,lean:[.046*sin(th),.205+.04*cos(th*2)],head:{hatTilt:-.245,turn:(side?-.425:-.045)+.112*sin(th)+(i?-.53:.59)*look-.22*panic,tilt:.064*pump+.1*look,dy:.026*sin(th*2-.6),swing:sin(th)},face,handR:hand(-1),handL:left,footR:foot(-1),footL:foot(1),kneePoleR:[-.36,.08,1],kneePoleL:[.36,.08,1],elbowPoleR:[-.61,-.71,-1],elbowPoleL:[.61,-.71,-1]}
 const local=p=>p.clone().sub(v(x,0,depth)).multiplyScalar(1/scale).toArray()
 const env=lamps.slice().sort((a,b)=>abs(a.position.z-depth)-abs(b.position.z-depth)).slice(0,2).map(o=>({pos:local(o.position),color:'#'+o.color.getHexString(),strength:.89,reach:6.8}))
 last=buildCharacter(pose,style,{cam:local(cam.position),light:lights.sunDir.toArray(),shadow:'#0e061a',shadowStrength:.92,site:{color:'#fff4e7',ambient:'#c4c5ff',lamps:env}})
 last.scale.setScalar(scale);put(last,x,0,depth)
 }
})
const out=canvas(W,H),g=out.getContext('2d')
window.draw=f=>{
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
  x=-.07-.34*k;y=1.59;d=2.96-.49*k;a=-.05-.065*k;h=1.6;lens=74
 }else if(f<220){
  const k=ramp(f,160,182)
  x=.08+.53*sin((f-160)*.118);y=1.58+.76*k-.025*Math.max(0,f-183);d=2.31+1.69*k-.009*(f-160);h=1.46-.17*k;roll=.053*sin(f*.118)
 }else if(f<256){
  x=.4-.019*(f-220);y=.225+.38*ramp(f,225,246);h=.89;d=2.36+.019*(f-220);lens=91
 }else{
  const k=ramp(f,264,285)
  x=-.54+.022*(f-256);y=1.52;h=1.31;d=3.64-.009*(f-256)-.48*k;lens=78
 }
 cam.position.set(x,y,z+d);cam.fov=lens;cam.lookAt(a,h,side?z-.09:z);cam.rotateZ(roll);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 lights.fit(cam,14,6)
 eye.visible=f>=117
 eye.position.set(.26*sin(t*3),2.75+.24*sin(t*4),z-6.7+4.5*ease(f,131,235)-5*ease(f,247,280))
 eye.scale.y=.045+.955*ease(f,121,138)-.95*ease(f,244,256)
 eye.visible=eye.visible&&f<256
 pupil.position.x=.26*sin(t*4)
 sections.forEach(p=>p.visible=p.position.z>z-17&&p.position.z<z+6)
 for(let {p,light,s,type,i,items} of relics){for(let obj of items)obj.visible=!(side&&s<0);
 p.position.y=1.74+.144*sin(t*3.6+i*.9+s);p.rotation.y=-s*1.13+.24*sin(t*2+i)
 p.rotation.z=(type===2?1.1*t:.17*sin(t*3+i))
 light.material.opacity=.72+.26*sin(t*4+i*1.5)
 }
 const near=Math.round(z/4.45)
 lamps.forEach((l,j)=>{
 const idx=j-2+near;l.position.set(idx%2?-1.68:1.68,2.21,idx*4.45-.8)
 l.color.set([aqua,amber,pink][(idx+30)%3]);l.intensity=23+9*sin(t*3+idx)
 })
 dust.position.y=.18*sin(t);dust.position.x=.16*cos(t*1.6)

 runners.forEach(fn=>fn(f,z,side))
 floor.visible=false;world.scale.y=-1;R.setRenderTarget(rt);R.render(scene,cam)
 world.scale.y=1;floor.visible=true;floor.material.uniforms.time.value=t;R.setRenderTarget(null);R.render(scene,cam)
 g.drawImage(R.domElement,0,0)
 const vg=g.createRadialGradient(.5*W,.49*H,W*.31,.5*W,.49*H,H*.61)
 vg.addColorStop(0,'#10073500');vg.addColorStop(1,'#0c032574');g.fillStyle=vg;g.fillRect(0,0,W,H)
 return out.toDataURL('image/jpeg',.984).split(',')[1]
}


