// Aula diurna. Huecos construidos con jambas y dinteles. La calle, los árboles,
// las nubes y los objetos del alféizar ocupan distancias distintas a la cámara.
export function montarAula({T,scene,put,shape,block,dot,ctex,rep,plane,cyl,wallMat,woodDark,woodLight,brass,frameDark}) {
  const PI=Math.PI
  // Agrupar la carpintería, los libros y el barrio como en el decorado de Animated.
  const lotes=new Map()
  const cubo=new T.BoxGeometry(), hoja=new T.IcosahedronGeometry(1,1)
  const mate=new T.MeshLambertMaterial(), claro=new T.MeshBasicMaterial()
  const m=new T.Object3D()
  function pieza(geo,mat,col,x,y,z,w,h,d,rz=0,ry=0,rx=0) {
    const key=geo.uuid+mat.uuid
    if(!lotes.has(key)) lotes.set(key,{geo,mat,lista:[]})
    m.position.set(x,y,z)
    m.rotation.set(rx,ry,rz)
    m.scale.set(w,h,d)
    m.updateMatrix()
    lotes.get(key).lista.push([m.matrix.clone(),new T.Color(col)])
  }
  const b=(...a)=>pieza(cubo,mate,...a)
  const ext=(...a)=>pieza(cubo,claro,...a)
  const crema=0xffedbc, nogal=0x844028, sol=0xe8a451, mar=0x288682, petroleo=0x155773
  const pal=[0xe55543,0xf7bc3b,0x339c95,0x456daf,0xed7966,0x8cb84f,0xae4e77]
  // Tramo central alineado con la pizarra, moldura y reloj del aula original.
  const muro=(x,y,z,w,h,d)=>block(wallMat,x,y,z,w,h,d)
  const backWall=muro(-.515,2.68,-3.75,3.73,5.44,.24)
  for(const [a,c] of [[-3.7,-2.38],[1.35,3.7]]) {
    const x=(a+c)/2,w=c-a
    muro(x,.55,-3.75,w,1.10,.24)
    muro(x,4.65,-3.75,w,1.5,.24)
    for(const xx of [a+.04,c-.04]) b(nogal,xx,2.5,-3.715,.08,2.8,.32)
    for(const yy of [1.15,3.85]) b(sol,x,yy,-3.705,w,.1,.34)
    b(crema,x,2.5,-3.74,.048,2.64,.10)
    b(crema,x,3.14,-3.74,w-.14,.055,.10)
    b(nogal,x,1.07,-3.55,w+.115,.11,.46)
    b(sol,x,1.115,-3.54,w+.135,.045,.50)
    // Estor recogido con listones y tirador de latón.
    for(let i=0;i<4;i++) b(i%2?mar:petroleo,x,3.885-i*.073,-3.53,w+.03,.077,.105)
    b(sol,x,3.615,-3.53,w+.05,.039,.145)
    b(crema,c-.11,3.33,-3.505,.012,.58,.012)
    dot(brass,c-.11,3.04,-3.505,.035,.057,.035)
  }
  for(const s of [-1,1]) muro(3.835*s,2.68,-3.75,.27,5.44,.24)
  muro(-3.95,.55,.32,.24,1.1,7.90)
  muro(-3.95,4.65,.32,.24,1.5,7.90)
  muro(-3.95,2.5,-3.13,.24,2.8,1)
  muro(-3.95,2.5,3.33,.24,2.8,1.88)
  for(const z of [-2.60,-1.36,-.12,1.12,2.36]) b(nogal,-3.94,2.5,z,.29,2.8,.08)
  for(const y of [1.14,3.10,3.85]) b(sol,-3.94,y,-.12,.29,.085,5.09)
  b(nogal,-3.845,1.07,-.12,.45,.08,5.24)
  muro(3.95,2.68,.32,.24,5.44,7.90)
  block(crema,0,5.51,.4,8.3,.21,8.5).castShadow=false
  for(const z of [-3.35,-1.45,.45,2.35]) block(woodLight,0,5.33,z,7.65,.14,.16).castShadow=false
  // Zócalos con paneles turquesa que ayudan a leer la fuga lateral.
  for(let i=0;i<24;i++) {
    const u=-3.68+i*.32, color=i%3===1?0x438e8b:0x56a29c
    b(color,u,.51,-3.595,.316,.98,.065)
    for (const s of [-1,1]) b(color,s*3.794,.51,u+.22,.065,.98,.316)
  }
  for(const [y,h,col] of [[.075,.145,petroleo],[.95,.055,petroleo],[1.01,.065,sol],[4.9,.11,nogal],[5.04,.13,sol]]) {
    b(col,0,y,-3.54,7.68,h,.115)
    for(const s of [-1,1]) b(col,3.74*s,y,.26,.13,h,7.7)
  }
  // Cielo, tres profundidades de cubiertas, chimeneas y grupos de follaje.
  const cielo=ctex('patio_azul',32,512,g=>{
    const grad=g.createLinearGradient(0,0,0,512)
    grad.addColorStop(0,'#166af4')
    grad.addColorStop(.39,'#35aef9')
    grad.addColorStop(.53,'#a7ecff')
    grad.addColorStop(1,'#c6f4dc')
    g.fillStyle=grad
    g.fillRect(0,0,32,512)
  })
  const dome=shape(new T.SphereGeometry(30,32,24),new T.MeshBasicMaterial({map:cielo,side:T.BackSide,fog:false}),0,0,0)
  dome.castShadow=dome.receiveShadow=false
  for(let i=0;i<9;i++){
    const x=i*3-12,z=-14+i%3,y=1.55+(i*7%5)*.37
    ext([0xebac85,0x89beda,0xffdfa4][i%3],x,y-2.6,z,2.9,5.2,2.3)
    ext(0xcc6342,x,y,z,3.04,.28,2.6)
    ext(0xa74839,x+.81,y+.32,z,.36,.64,.46)
    for(const u of [-.77,0,.77]) ext(0x4779a4,x+u,y-.72,z+1.17,.43,.63,.07)
    for(let k=0;k<4;k++) pieza(hoja,claro,0xfffcf1,x+k*.56,y+3+.38*Math.sin(i+k),-18,1,.45+.16*k,.52)
  }
  for(const [x,y,z] of [[-5.9,2.3,-7.3],[-3.3,1.4,-8.6],[4.8,1.9,-8.8],[7,2.8,-7],[-7,1.8,-2],[-8,2.3,2]]){
    ext(0x82593f,x,y/2,z,.19,y,.22)
    for(let j=0;j<9;j++) {
      const u=Math.cos(2.4*j),v=Math.sin(2.4*j)
      pieza(hoja,claro,[0x418b58,0x73bc48,0xb3db43][Math.floor(j/3)],x+u*.86,y+.17*j-.54,z+v*.61,.85,.64,.69)
    }
  }
  // Biblioteca de roble, lomos con etiquetas de papel y globo terráqueo.
  b(nogal,2.42,.51,-3.39,2.02,.97,.09)
  for(const x of [1.42,2.42,3.42]) b(sol,x,.52,-3.20,.075,1.04,.41)
  for(const y of [.08,.55,1.01]) b(sol,2.42,y,-3.18,2.1,.068,.48)
  for(let i=0;i<4;i++){
    const y=.116+(i>>1)*.47
    for(let j=0;j<8;j++){
      const h=.245+((j*5+3*i)%8)*.018,x=1.535+(i%2)+j*.101
      const a=j===7?-.19:0
      b(pal[(i*3+j)%7],x,y+h/2,-3.126,.091,h,.25,a)
      b(crema,x+Math.sin(a)*.055,y+.07,-2.998,.073,.03,.013,a)
    }
  }
  const planeta=ctex('globo_escolar',512,256,g=>{
    g.fillStyle='#2687d3';g.fillRect(0,0,512,256)
    for(const [x,y,w,h] of [[35,70,42,30],[65,135,22,53],[154,74,60,37],[193,133,34,57],[241,79,66,39],[352,58,68,44],[396,129,34,54],[463,174,36,24]]) {
      g.fillStyle='#9bd243';g.beginPath();g.ellipse(x,y,w,h,.41,0,PI*2);g.fill()
    }
    g.strokeStyle='#ffffff55'
    for(let i=0;i<16;i++)g.strokeRect(i*32,0,32,256)
    for(let i=0;i<8;i++)g.strokeRect(0,i*32,512,32)
  })
  dot(new T.MeshStandardMaterial({map:planeta,roughness:.41}),2.95,1.42,-3.18,.27,.27,.27).rotation.z=.29
  shape(new T.TorusGeometry(.305,.012,6,32),brass,2.95,1.42,-3.18).rotation.y=.71
  shape(cyl,brass,2.95,1.085,-3.18).scale.set(.13,.07,.13)
  // Plantas con maceta cónica y hojas orientadas individualmente.
  for(const [x,y,z,r] of [[-3.2,0,-2.95,.29],[1.8,1.06,-3.19,.14]]){
    shape(new T.CylinderGeometry(r,.72*r,1.57*r,12),0xe85b36,x,y+.80*r,z)
    shape(cyl,0xf69b47,x,y+1.46*r,z).scale.set(1.09*r,.19*r,1.09*r)
    for(let i=0;i<11;i++){
      const a=2.4*i,s=.32+(i%4)*.36
      pieza(hoja,mate,[0x268051,0x8cc347,0x3fa346][i%3],x+r*s*Math.cos(a),y+r*(3.16-.56*s),z-r*s*Math.sin(a),r*.39,r*1.59,r*.20,-s*.73,a)
    }
  }
  // Panel de corcho con dibujos de clase sujetos por chinchetas.
  const muestras=ctex('cartelera_solar',512,384,(g,r)=>{
    g.fillStyle='#d89550';g.fillRect(0,0,512,384)
    for(let i=0;i<600;i++){g.fillStyle='#763d223d';g.fillRect(r()*512,r()*384,4,3)}
    for(let i=0;i<5;i++){
      g.save();g.translate(84+(i%3)*165+72*(i>2),100+(i>2)*165);g.rotate((r()-.5)*.3)
      g.fillStyle='#84422b';g.fillRect(-65,-74,140,159);g.fillStyle=i%2?'#fff4c1':'#fffcee';g.fillRect(-70,-80,140,159)
      g.fillStyle='#79cce5';g.fillRect(-57,-58,114,104)
      g.fillStyle='#ffcd31';g.beginPath();g.arc(18,-26,19,0,PI*2);g.fill()
      g.fillStyle=i%2?'#58b75c':'#4d78ba';g.beginPath();g.moveTo(-57,46);g.lineTo(-25,-26);g.lineTo(20,13);g.lineTo(57,-7);g.lineTo(57,46);g.fill()
      g.fillStyle='#e83132';g.beginPath();g.arc(0,-67,8,0,PI*2);g.fill();g.restore()
    }
  })
  b(nogal,3.74,2.36,-1.88,.12,1.85,2.45)
  const cartel=shape(plane,new T.MeshLambertMaterial({map:muestras}),3.664,2.36,-1.88)
  cartel.scale.set(2.31,1.73,1);cartel.rotation.y=-PI/2
  // Banderines de papel en catenaria sobre la pared, por encima del reloj.
  const banderin=new T.ConeGeometry(.174,.305,3,1,true)
  for(let i=0;i<21;i++){
    const x=-3.56+i*.356, t=x/3.56, y=4.17+.47*t*t
    b(nogal,x,y+.168,-3.405,.38,.024,.023,.264*t)
    pieza(banderin,mate,pal[i%7],x,y,-3.41,1,1,1,PI+.26*t,PI)
  }
  for(const {geo,mat,lista} of lotes.values()){
    const lote=new T.InstancedMesh(geo,mat,lista.length)
    lista.forEach(([mx,color],i)=>{lote.setMatrixAt(i,mx);lote.setColorAt(i,color)})
    lote.castShadow=lote.receiveShadow=mat===mate
    scene.add(lote)
  }
  return {backWall}
}
