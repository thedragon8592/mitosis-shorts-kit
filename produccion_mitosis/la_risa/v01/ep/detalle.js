import {ventana} from './luzVentana'
import {pista} from './interpretacion'
const sube=pista([[0,0],[29,0],[33,.07],[38,.64],[41,.94],[44,1],[51,.97],[56,.87],[62,.75],[67,.49],[73,.02],[77,0],[117,0],[121,.046],[124,0],[156,0]])
function pintar(T,front,padre,paint){
 const can=document.createElement('canvas');can.width=can.height=1440
 const g=can.getContext('2d');g.scale(3.6,3.6);g.lineCap=g.lineJoin='round'
 const p=(d,col,tinta='',grosor=4)=>{
  const f=new Path2D(d)
  if(col){g.fillStyle=col;g.fill(f)}
  if(tinta){g.strokeStyle=tinta;g.lineWidth=grosor;g.stroke(f)}
 }
 paint(g,p)
 const tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const mat=new T.MeshLambertMaterial({map:tex,alphaTest:.4,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.25,side:T.DoubleSide})
 const m=new T.Mesh(new T.PlaneGeometry(1,1),mat)
 m.position.z=front;m.layers.set(1);m.receiveShadow=true;padre.add(m)
 return m
}
function rubio(T,a){
 const c='#392532'
 const remolino=pintar(T,.017,a.headNode,(g,p)=>{
 const oro=g.createLinearGradient(150,26,218,187)
 oro.addColorStop(0,'#ffe188');oro.addColorStop(.47,'#ffbc47');oro.addColorStop(.83,'#cd7123');oro.addColorStop(1,'#964222')
 p('M91 181 Q70 173 77 147 Q54 129 81 107 Q65 71 108 70 Q111 46 148 54 C160 31 195 27 206 49 Q233 28 251 58 Q291 47 291 80 C329 79 338 111 321 130 Q339 154 307 185 Q300 190 294 167 Q286 153 286 135 C265 161 220 163 224 116 Q180 165 147 128 Q125 146 108 145 L97 178 Z',oro,c,8)
 p('M79 146 Q78 112 109 114 Q87 100 97 84 Q102 75 116 79 Q134 53 156 68 Q178 42 196 57 Q221 38 240 61 Q211 54 205 76 Q170 61 153 94 Q121 82 118 114 Q93 119 86 152Z','#fff4ae87')
 p('M292 106 Q320 100 323 121 Q313 110 304 126 Q327 146 307 171 L292 147Z','#97432079')
 p('M85 157 Q90 124 118 120 Q131 103 151 116 Q174 145 212 117 Q182 146 151 126 Q121 143 106 142 L94 162 Z','#ac501977')
 p('M276 89 C308 76 317 110 294 111 Q285 111 289 99',null,'#935024',3)
 p('M124 105 C110 89 146 75 150 98 Q150 108 141 106',null,'#af6228',3)
 p('M175 60 C170 37 207 41 203 73 Q199 83 189 75',null,'#b36628',3)
 p('M225 116 Q249 87 267 118 C272 132 248 139 244 121',null,'#99482a',4)
 p('M292 85 Q302 68 278 58',null,c,5)
 p('M83 101 Q76 78 102 75 M162 48 Q181 31 195 47 M213 62 Q230 40 246 66',null,'#ffeb9e',5)
 })
 const fleco=pintar(T,.021,a.headNode,(g,p)=>{
 const oro=g.createLinearGradient(187,68,217,158);oro.addColorStop(0,'#ffca57');oro.addColorStop(.55,'#f7a733');oro.addColorStop(1,'#d67c24')
 p('M146 106 C143 78 174 77 188 82 Q220 53 251 89 Q259 119 230 120 C236 149 188 163 173 136 Q165 122 183 116 Q196 112 197 126 Q215 116 198 103 Q174 118 146 106Z',oro)
 p('M146 106 C143 78 174 77 188 82 Q220 53 251 89',null,'#f5b23e',3)
 p('M153 118 Q166 122 183 111 C156 127 180 153 207 146 Q236 141 229 118 Q258 119 252 92',null,c,6)
 p('M192 126 Q199 131 203 120 Q203 108 183 114 M164 90 Q170 83 186 89',null,'#8b4526',3)
 p('M195 86 Q221 68 239 88 Q223 82 203 94Z','#ffe790')
 })
 return (k,late,turn,chin,base)=>{
  for(const [o,d] of [[remolino,.32],[fleco,1]]){
   o.scale.copy(base.scale);o.position.y=(-.019*k+.022*late-.054*chin)*d
   o.rotation.z=d*(.034*(late-k)+turn*.029);o.position.x=turn*.044*d
  }
 }
}
// Los brazos parten de los hombros de WinkLore. Los dos codos se apoyan en el pupitre y sólo se libera una muñeca.
export function vestir(T,a,id){
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
 const n=id==='nico',root=a.root,head=root.getObjectByName('head'),body=root.getObjectByName('body')
 const pelo=n?rubio(T,a):null
 const up=v(0,1,0)
 const piel=n?0xffdac0:id==='ines'?0xf3c69d:0xedb586
 head.material.color.set(piel);head.material.emissive.set(piel)
 const cara=root.getObjectByName('face')
 cara.material.alphaTest=.31
 const collar=pintar(T,.012,a.bodyNode,(g,p)=>{
  p('M164 37 L237 37 222 75 199 91 178 75Z','#edeadd')
  p('M177 44 L199 60 187 80 165 61 Z M222 45 L200 60 213 79 235 61Z','#fffef2','#b4b6a2',1.6)
  p('M172 65 Q191 92 201 94 Q218 82 229 66 L201 108Z','#0b443e')
  p('M168 64 L201 102 L232 62',null,'#57a895',1.8)
  p('M199 64 L199 88',null,'#c6bdae',1.15)
  p('M217 92 L235 91 235 106 Q228 117 217 106 Z','#fbc75e','#103b32',1.4)
  p('M220 96 L232 95 232 104 Q228 111 220 105 Z','#23766c')
  p('M222 100 L225 103 230 98',null,'#fffad5',1.8)
  p('M160 110 Q174 113 184 126 L162 116 M237 112 Q224 114 211 137 L242 117 Z','#175247')
  p('M162 108 Q173 111 181 119 M232 112 Q222 114 218 122',null,'#388875',1.8)
  p('M160 116 Q171 117 179 126 L161 121 M245 119 Q228 121 220 134 L242 126Z','#10493e')
 })
 const skin=new T.MeshLambertMaterial({color:piel,emissive:piel,emissiveIntensity:.27})
 const wool=new T.MeshLambertMaterial({color:n?0x135948:0x174c43,emissive:0x124e43,emissiveIntensity:.26})
 const fold=new T.MeshLambertMaterial({color:0x08372f}),rib=new T.MeshLambertMaterial({color:0x24735e}),ink=new T.MeshBasicMaterial({color:0x342634,side:T.BackSide})
 const esfera=new T.SphereGeometry(1,24,16)
 function mesh(geo,m,parent=root,outline=0){
  const item=new T.Mesh(geo,m);item.layers.set(1);item.receiveShadow=true;item.castShadow=true;parent.add(item)
  if(outline){const line=new T.Mesh(geo,ink);line.scale.set(1+outline,1+outline*.44,1+outline);line.layers.set(1);item.add(line)}
  return item
 }
 function palma(){
  const grupo=new T.Group();root.add(grupo)
  function punto(x,y,z,w,h,d,r=0,b=.084){
   const o=mesh(esfera,skin,grupo,b);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=r
  }
  punto(0,0,0,.108,.063,.073,0,.127)
  for(let i=0;i<4;i++)punto(-.054+i*.039,-.012,.044-.005*Math.abs(i-1.5),.032,.048,.065-.005*Math.abs(i-1.7),.09,.074)
  punto(.085,.016,.007,.044,.039,.053,.45,.094)
  return grupo
 }
 function tramo(m,r1,r2,o=.11){
  const tubo=mesh(new T.CylinderGeometry(r1,r2,1,20),m,root,o)
  return (a,b)=>{
   const dir=b.clone().sub(a)
   tubo.position.copy(a).lerp(b,.5);tubo.scale.y=dir.length()
   if(dir.lengthSq()>.00001)tubo.quaternion.setFromUnitVectors(up,dir.normalize())
  }
 }
 ventana(head.material,'cutis');ventana(body.material,'torso')
 ventana(collar.material,'torso');ventana(wool,'manga')
 for(const card of a.headNode.children)if(card.name==='')ventana(card.material,'pelo')
 const brazos=[]
 // El ancho y la forma del calzado no dependen de la postura del torso.
 const calzado=new T.MeshLambertMaterial({color:0x482e30}),calceta=new T.MeshLambertMaterial({color:0xf5eedb})
 const zapatos=[]
 for(const lado of ['L','R']){
  const talon=root.getObjectByName('ankle'+lado),punta=root.getObjectByName('toe'+lado),rod=root.getObjectByName('knee'+lado)
  const shoe=mesh(esfera,calzado,root,.108),sock=tramo(calceta,.055,.051)
  shoe.scale.set(.068,.069,.151)
  zapatos.push(f=>{
   const u=id==='ines'&&lado==='L'?s(f,4,18)-s(f,36,50):0
   shoe.position.copy(talon.position).lerp(punta.position,.5);shoe.position.y=.067
   shoe.rotation.set(.016,u*.09+.052,0)
   sock(talon.position,rod.position.clone().lerp(talon.position,.41))
  })
 }

 for(const [i,side] of ['R','L'].entries()){
  const sign=i*2-1
  for(let s of ['elbow','hand']){
   const t=root.getObjectByName(s+side)
   t.visible=false;root.children[root.children.indexOf(t)-1].visible=false
  }
  const bra=tramo(wool,.095,.112),ante=tramo(wool,.082,.097),codo=mesh(esfera,wool,root,.103)
  const bordes=[tramo(fold,.087,.092,.032),tramo(rib,.084,.087,.03),tramo(fold,.082,.085,.04)]
  const mano=palma();mano.name='palma'+side
  const arruga=tramo(rib,.106,.104,.024)
  const sombraPliegue=tramo(fold,.106,.107,.031)
  const shadowTex=document.createElement('canvas');shadowTex.width=shadowTex.height=96
  const ctx=shadowTex.getContext('2d'),gd=ctx.createRadialGradient(48,48,0,48,48,47)
  gd.addColorStop(0,'#3c151ddb');gd.addColorStop(.43,'#35131b7d');gd.addColorStop(1,'#32101d00')
  ctx.fillStyle=gd;ctx.fillRect(0,0,96,96)
  const tap=new T.Mesh(new T.PlaneGeometry(.405,.328),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowTex),transparent:true,depthWrite:false}))
  tap.rotation.x=-Math.PI/2;root.add(tap);tap.layers.set(1)

  brazos.push((f,j,op)=>{
   let {press,k,late,chin}=op
   const altura=.597/a.escala
   const lev=n&&!i?sube(f)[0]:0
   const hombro=j['shoulder'+side].clone()
   hombro.x+=sign*(.044+.011*k);hombro.y+=.024-.036*k;hombro.z-=.154+.14*s(f,120,126)*(1-s(f,127,143))
   const elbow=v(sign*(.43-.052*lev+.054*op.z+.017*k-.017*late)+.09*op.x,altura+.096+.012*lev,.353+.014*lev+.092*op.z)
   const hand=v(sign*(i?.335:.359),altura+.089,.636+(i?-.031:.03))
   if(n){
    hand.x+=i?.015*s(f,118,125):.03*s(f,67,75)
    hand.z-=.03*s(f,115,121)*(1-s(f,121,128))
   }
   const boca=v(-.099+.122*op.turn,-.218-.46*chin,.123).applyQuaternion(a.headNode.quaternion).add(a.headNode.position)
   hand.lerp(boca,lev);hand.z+=.13*Math.sin(lev*Math.PI);hand.x-=.095*Math.sin(lev*Math.PI)
   const wrist=hand.clone().lerp(elbow,.135)
   codo.position.copy(elbow);codo.scale.setScalar(.099)
   bra(hombro,elbow);ante(elbow,wrist)
   const arr=.69-.088*press-.034*late
   const cb=t=>hombro.clone().lerp(elbow,t)
   arruga(cb(arr-.094),cb(arr-.015));sombraPliegue(cb(arr),cb(arr+.041))

   const r=t=>elbow.clone().lerp(wrist,t)
   const d=.026*(late-k)
   bordes[0](r(.62+d),r(.68+d));bordes[1](r(.70+d),r(.96));bordes[2](r(.92),r(1.02))
   mano.position.copy(hand);mano.scale.x=-sign
   const cierra=n?s(f,117,124)-.82*s(f,128,155):.22
   mano.rotation.set(-.37+lev*.69+cierra*.097,.21*sign,lev*.66+.044*sign+.042*sign*cierra)
   mano.children[5].rotation.z=.45+.67*lev+.33*cierra
   mano.children[5].position.y=.016+.023*lev+.024*cierra
   for(let i=1;i<5;i++)mano.children[i].rotation.x=lev*.4+.26*cierra

   // Resolver el apoyo con el punto inferior de cada falange contra el cuaderno.
   const base=.6165/a.escala
   const rot=new T.Matrix4().makeRotationFromEuler(mano.rotation).scale(mano.scale)
   const low=Math.min(...mano.children.map(m=>{
     m.updateMatrix()
     const b=rot.clone().multiply(m.matrix).elements
     return b[13]-Math.hypot(b[1],b[5],b[9])
   }))
   mano.position.y+=(1-lev)*(base-low-(altura+.089))
   mano.userData.apoyo=(mano.position.y+low-base)*a.escala
   tap.position.set(hand.x+.014,base+.002,hand.z-.012);tap.material.opacity=.80*(1-lev)

  })
 }
 function s(f,a,b){const t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t*t*(3-2*t)}
 return (f,j,op)=>{
  const {turn,k,late,press,chin}=op
  body.scale.x*=n?1.13:1.05
  collar.scale.set(body.scale.x,body.scale.y,1);collar.position.y=body.position.y-.014-.011*late;collar.rotation.z=.018*(k-late)
  head.scale.x*=n?1.025:1
  cara.scale.x=head.scale.x
  if(pelo)pelo(k,late,turn,chin,head)
  for(const b of brazos)b(f,j,op);for(const z of zapatos)z(f)
 }
}