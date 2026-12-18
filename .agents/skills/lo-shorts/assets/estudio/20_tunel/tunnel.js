import * as T from 'three'
import {Pen,bodyFront,bodySide} from './toon'
import {cardShade} from './cardshade'
import {CHAR} from './shade'
const W=window.W,H=W*16/9,{sin,cos,PI,abs,exp}=Math
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
R.setSize(W,H);R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.12
const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,W/H,.04,59),world=new T.Group()
scene.add(world);scene.background=new T.Color(0x12223e);scene.fog=new T.FogExp2(0x243554,.088)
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
const hemi=put(new T.HemisphereLight(0xc7dcff,0x815274,1.41),0,4,0)
const key=put(new T.DirectionalLight(0xffdfb7,1.59),-4,6,3)
let lamps=Array.from({length:5},()=>put(new T.PointLight(aqua,21,6.6),0,2,0))
const stars=new T.BufferGeometry(),xyz=[]
for(let i=0;i<1400;i++)xyz.push(rand()*6.6-3.3,rand()*5,rand()*65-22)
stars.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
const dust=put(new T.Points(stars,new T.PointsMaterial({color:0xffdf96,size:.023,transparent:true,opacity:.65,depthWrite:false})),0,0,0)
const rt=new T.WebGLRenderTarget(Math.round(W*.36),Math.round(H*.36))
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
 vec3 col=mix(a,r,.26+.34*wet);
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
const runners=[{jacket:'#f63d36',pants:'#333048',boots:'#ffdb78',belt:'#58273a',buttons:'#ffe682',hat:'cap',cap:'#ffb32c',skin:'#fff4e4',moustache:'#352238'},{jacket:'#18bcbb',pants:'#28233b',boots:'#f7eff4',belt:'#202549',buttons:'#fff994',hat:'hair',hair:'#522237',skin:'#fff5e9'}].map((o,i)=>{
 const cv=canvas(840,1300),g=cv.getContext('2d'),map=new T.CanvasTexture(cv)
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const m=cardShade(new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.42}))
 const h=i?2.28:2.42
 const card=mesh(new T.PlaneGeometry(h*.64615,h),m,0,h/2,0)
 const shadow=mesh(quad,new T.MeshBasicMaterial({color:0x020019,map:halo,transparent:true,depthWrite:false,opacity:.98}),0,.012,0)
 shadow.rotation.x=-PI/2;shadow.scale.set(1.75,1.16,1)
 return (f,z,side)=>{
 const phase=(f/16+i*.44)%1,t=f/30
 const u=ease(f,164,184)-ease(f,213,240)
 const x=(i?.50:-.50)*(1-.17*u)+.062*sin(phase*PI*2)+.11*sin(t*2+i)
 card.position.set(x,h*.475,z+(side?(i?-.77:.29)+.07*sin(t*3):(i?-.38:.28)+.14*sin(t*2.4+i*3)))
 shadow.position.set(x,.012,card.position.z)
 card.rotation.y=Math.atan2(cam.position.x-card.position.x,cam.position.z-card.position.z)
 const shock=ease(f,122+i*7,128+i*7)-ease(f,164,183)
 const expr=f<36?'grin':f<74?'nervous':f<119?'stern':f<126+i*7?'neutral':f<168?'shock':f<227?'nervous':f<256?'shock':i?'laugh':'relief_open'
 const blink=[29,86,120,172,254,290].some(n=>abs(n+3*i-f)<1.5)
 const opt={phase,mode:'march',expr,blink,seed:7+i*4,light:-1.3+.65*sin(.098*f),lift:100,tilt:(i?-1:1)*(1.8+shock*6)+2.1*sin(phase*2*PI),look:(i?-1:1)*cos(f*.059),headTilt:6*sin(t*5+i)+shock*(i?8:-8),wave:!i&&f>=125&&f<166?.5+.5*sin(f*.43):undefined,stride:.93}
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(1.3,0,0,1.3,30,0)
 const pen=new Pen(g)
 if(side)bodySide(pen,o,opt);else bodyFront(pen,o,opt)
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop'
 const a=g.createLinearGradient(195,0,651,0),p=.5+.5*sin(f*.137+i)
 a.addColorStop(0,'rgba(16,244,255,'+(.31*p)+')');a.addColorStop(.52,'#ffffff00');a.addColorStop(1,'rgba(255,92,30,'+(.32*(1-p))+')')
 g.fillStyle=a;g.fillRect(0,0,840,1300);g.globalCompositeOperation='source-over';map.needsUpdate=true
 }
})
const out=canvas(W,H),g=out.getContext('2d')
window.draw=f=>{
 const t=f/30,z=t*3.18
 let x,y,d,aim=0,h=1.19,roll=0,fov=52,side=false
 if(f<63){
 let k=ease(f,2,41)
 x=-.91+1.46*k+.16*t;y=.56+1.05*k;d=6.21-1.85*k-.008*f;roll=.071*cos(f*.055)
 }else if(f<117){
 let k=ease(f,65,103)
 x=-3.22;y=.63+.81*k;d=.34-.75*k;h=1.09;fov=78-.046*(f-63);roll=.061*sin((f-63)*.102);side=true
 }else if(f<163){
 let k=ease(f,117,147)
 x=.41-.52*k;y=1.64-.27*k;d=4.12-1.07*k;aim=-.09-.23*k;h=1.48+.104*k;roll=-.064*k;fov=58-.055*(f-117)
 }else if(f<222){
 let k=ease(f,169,208)
 x=1.12-2.16*k;y=2.83-2.32*k;d=4.48+.55*sin((f-163)*.066);h=1.34;roll=.078*cos((f-163)*.065)
 }else if(f<255){
 let k=ease(f,222,254)
 x=-.46+.84*k;y=.19+.36*k;d=2.95+1.4*k;h=.56+.57*k;fov=63;roll=.054*sin(f*.19)
 }else{
 let k=ease(f,256,294)
 x=.31-.54*k;y=1.32+.68*k;d=3.73+1.68*k+.002*(f-255);h=1.29;roll=-.055+.065*k
 }
 cam.position.set(x,y,z+d);cam.fov=fov;cam.lookAt(aim,h,side?z-.035:z);cam.rotateZ(roll+.005*sin(4*PI*f/16));cam.updateProjectionMatrix();cam.updateMatrixWorld()
 eye.visible=f>=117
 eye.position.set(.26*sin(t*3),2.75+.24*sin(t*4),z-6.7+4.5*ease(f,131,235)-5*ease(f,247,280))
 eye.scale.y=.045+.955*ease(f,121,138)-.95*ease(f,244,256)
 eye.visible=eye.visible&&f<256
 pupil.position.x=.26*sin(t*4)
 sections.forEach(p=>p.visible=p.position.z>z-19&&p.position.z<z+6)
 for(let {p,light,s,type,i,items} of relics){for(let obj of items)obj.visible=!(side&&s<0);
 p.position.y=1.74+.144*sin(t*3.6+i*.9+s);p.rotation.y=-s*1.13+.24*sin(t*2+i)
 p.rotation.z=(type===2?1.1*t:.17*sin(t*3+i))
 light.material.opacity=.72+.26*sin(t*4+i*1.5)
 }
 const near=Math.round(z/4.45)
 lamps.forEach((l,j)=>{
 const idx=j-2+near;l.position.set(j%2?-1.68:1.68,2.21,idx*4.45-.8)
 l.color.set([aqua,amber,pink][(idx+30)%3]);l.intensity=41+13*sin(t*3+idx)
 })
 dust.position.y=.18*sin(t);dust.position.x=.16*cos(t*1.6)
 CHAR.uCharTint.value.set(1,.947+.053*cos(f*.13),.91+.082*sin(f*.152))
 runners.forEach(fn=>fn(f,z,side))
 floor.visible=false;world.scale.y=-1;R.setRenderTarget(rt);R.render(scene,cam)
 world.scale.y=1;floor.visible=true;floor.material.uniforms.time.value=t;R.setRenderTarget(null);R.render(scene,cam)
 g.drawImage(R.domElement,0,0)
 const vg=g.createRadialGradient(.5*W,.49*H,W*.31,.5*W,.49*H,H*.61)
 vg.addColorStop(0,'#10073500');vg.addColorStop(1,'#0c032574');g.fillStyle=vg;g.fillRect(0,0,W,H)
 return out.toDataURL('image/jpeg',.984).split(',')[1]
}

