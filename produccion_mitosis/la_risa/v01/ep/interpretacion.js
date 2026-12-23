import {intenciones} from './intenciones.js'
// Actuación dibujada para estos tres intérpretes. El material y la iluminación pertenecen a ActorVivo.
// Solo entra la rotación del esqueleto y la curva silábica. No se usan las expresiones del catálogo.
const pi=Math.PI, min=Math.min, max=Math.max, abs=Math.abs
const clamp=(n,l=0,h=1)=>min(h,max(l,n))
const ramp=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const ventana=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
// Hermite monótona. Conserva la velocidad cuando dos claves consecutivas siguen en la misma dirección.
export function pista(filas){
 const m=filas.map((fila,j)=>fila.map((x,i)=>{
  if(!j||j+1===filas.length)return 0
  const p=filas[j-1],q=filas[j+1]
  if(fila[0]<=p[0]||fila[0]>=q[0]||fila.length!==q.length)throw Error('Revisar pista en '+fila[0])
  const a=(x-p[i])/(fila[0]-p[0]), b=(q[i]-x)/(q[0]-fila[0])
  return a*b<=0?0:2*a*b/(a+b)
 }))
 return f=>{
  const j=filas.findLastIndex(k=>k[0]<=f)
  if(j<0)return filas[0].slice(1)
  if(j===filas.length-1)return filas[j].slice(1)
  let a=filas[j],b=filas[j+1],d=b[0]-a[0],s=(f-a[0])/d,h=s*s*(3-2*s)
  return a.slice(1).map((x,i)=>x+(b[i+1]-x)*h+d*s*(1-s)*((1-s)*m[j][i+1]-s*m[j+1][i+1]))
 }
}
const carbon='#331f2b'
function interprete(id,actor,voz){
 const k=intenciones[id],madre=id==='ines',primo=false,hijo=id==='nico'
 const ojos=pista(k.ojos), cejas=pista(k.cejas), labios=pista(k.boca)
 const t=actor.rostro.texture, c=t.image
 c.width=c.height=1152
 const g=c.getContext('2d'), radio=c.width/4
 const linea=(w,col=carbon)=>{g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 const tinta=col=>{g.fillStyle=col;g.fill()}
 function oval(x,y,a,b,col){g.beginPath();g.ellipse(x,y,max(.0001,a),max(.0001,b),0,0,pi*2);tinta(col)}
 function arco(x,y,a,b,u,v,w,col=carbon){
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(a,b,u,v);linea(w,col)
 }
 function pincel(x,y,u,v,a,b,w,col=carbon){
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(u,v-w,a,b);g.quadraticCurveTo(u,v+w*.87,x,y);tinta(col)
 }
 function sombra(x,y,a,b,col,op){
  if(op<.002)return
  g.save();g.translate(x,y);g.scale(a,b);g.globalAlpha*=op
  const r=g.createRadialGradient(0,0,.1,0,0,1);r.addColorStop(0,col);r.addColorStop(1,col+'00')
  g.fillStyle=r;g.fillRect(-1,-1,2,2);g.restore()
 }
 // El parpadeo es bilateral. Los dos iris conservan el mismo tamaño cuando los párpados se mueven.
 function parpado(f){
  let u=0
  for(let [n,d,h,r] of k.parpados){
   u=max(u,ventana(f,n-d,n,n+h+.05,n+h+r))
  }
  return u
 }
 function pintar(f,p){
  const [miraX,miraY,ap,diam]=ojos(f)
  // El inicio de cada mirada es rápido, el último tramo se frena. La convergencia es común.
  const x=.2*ojos(f-1)[0]+.7*miraX+.1*ojos(f+1)[0]
  const y=.2*ojos(f-1)[1]+.7*miraY+.1*ojos(f+1)[1]
  let [sube,centro,lado,arcoCeja]=cejas(f-.36)
  const vecinos=[cejas(f-2.36),cejas(f+1.64)]
  ;[sube,centro,lado,arcoCeja]=[sube,centro,lado,arcoCeja].map((n,i)=>.56*n+.22*(vecinos[0][i]+vecinos[1][i]))
  let [risa,desv,aprieta,respiro,ancho]=labios(f)
  const habla=hijo&&respiro>.01, v={active:habla,accent:0,open:respiro,round:.19+.29*aprieta,teeth:clamp(1.32*risa),wide:1.04}
  const vuelta=clamp(p.turn,-.84,.84), fuerza=v.active?v.accent:0
  const miedo=clamp(centro)*clamp((1.1-diam)*2.7)
  const carino=clamp(risa*1.3)*(1-miedo)
  const sueno=0,verg=hijo?ventana(f,24,83,117,165)*.78:0
  const temblor=hijo?ventana(f,34,36,44,48)*.42:0,lagrima=hijo?ventana(f,85,109,120,144)*.35:0
  const animo=clamp(risa*1.25)
  const respiracion=.004*Math.sin(f*.095+(primo?1:0))
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height)
  g.setTransform(radio,0,0,radio,c.width/2,c.height/2);g.lineJoin=g.lineCap='round';g.save()
  g.beginPath();g.ellipse(0,.012,.924,.949,0,0,pi*2);g.clip()
  g.translate(.334*vuelta,.012*y+respiracion+(p.cabeceo||0)+(hijo?.052:madre?.017:.026));g.scale(1-.193*abs(vuelta),1-.089*abs(p.cabeceo||0)*5)
  for(const side of [-1,1]){
   sombra(side*.475,.19,.285,.175,'#ed6860',.05+(madre?.15:0)+verg*.21+carino*.123)
   sombra(side*.27,.077,.249,.164,'#875566',.022+sueno*.16+.02*miedo)
  }
  if(hijo)for(const [a,b]of [[-.5,.18],[-.42,.25],[-.55,.28],[.42,.16],[.5,.24],[.38,.26]])oval(a,b,.016,.014,'#b96c4f')
  const cerrado=Math.max(parpado(f),hijo?clamp((.74-ap)*.88):0)
  const iris=(primo?.081:madre?.087:.088)*(.51+.49*diam)
  // Una misma ventana esclerótica para ambos lados. Susto y ternura tienen dos amplitudes distintas.
  const nivel=clamp(.96+.30*(ap-.72)+.18*max(ap-.89,0),.855,1.205)
  const abre=(1-cerrado)*nivel*(1-.57*sueno)
  const anchoOjo=(primo?.144:madre?.15:.149)+.015*(nivel-.93)
  const cy=-.015-.009*(nivel-.92)
  const centroOjo=-.005+.016*y-.012*carino
  const radioOjo=(primo?.118:madre?.128:.132)
  const alto=centroOjo-radioOjo*abre+.026*cerrado
  const bajo=centroOjo+radioOjo*abre+.026*cerrado
  const borde=centroOjo+.012+.016*cerrado
  const pliegue=clamp(.15+.49*sueno+.22*miedo+.17*aprieta)
  const curvaCierre=(.042-.167*clamp(carino*1.4))*cerrado**3
  const t1=(alto-.25*borde)/.75+curvaCierre,t2=(bajo-.25*borde)/.75+curvaCierre
  const px=(primo?.069:.07)*x,py=centroOjo+.006+.052*y
  const medida=[]
  for(const side of [-1,1]){
   const w=anchoOjo, cx=side*.267+.011*x
   g.save();g.translate(cx,cy)
   const iz=borde,der=borde
   medida.push([abre,px,py,iris,cerrado])
   sombra(0,alto-.003,.18,.05,'#774150',.04+.04*sueno+.02*miedo)
   // La esclerótica, el iris y la sombra superior se recortan por párpados separados.
   if(abre>.018){
    g.save()
    g.beginPath();g.moveTo(-w,iz);g.bezierCurveTo(-w*.84,t1,w*.84,t1,w,der)
    g.bezierCurveTo(w*.84,t2,-w*.84,t2,-w,iz);g.closePath();tinta('#fffbef');g.clip()
    const irr=iris

    oval(px,py,irr,irr*1.13,carbon)
    oval(px,py+.009,irr*.8,irr*.91,madre?'#914434':primo?'#644235':'#764229')
    oval(px,py-.008,irr*.692,irr*.84,'#231822')
    oval(px-.026,py-.041,.020,.019,'#fffceb')
    oval(px+.034,py+.026,.008,.009,'#ffc98f')
    g.beginPath();g.moveTo(-w,iz);g.bezierCurveTo(-w*.84,t1,w*.84,t1,w,der);linea(.062,'#4525381f')
    g.restore()
    g.globalAlpha=clamp(abre*3)
    g.beginPath();g.moveTo(-w,iz);g.bezierCurveTo(-w*.84,t2,w*.84,t2,w,der);linea(madre?.019:.023,'#49303b')
    g.globalAlpha=1
   }
   g.beginPath();g.moveTo(-w,iz);g.bezierCurveTo(-w*.84,t1,w*.84,t1,w,der);linea(madre?.036:.031+.016*cerrado)
   if(madre){
    const y0=side<0?iz:der
    pincel(side*(w-.039),y0-.021,side*(w+.044),y0+.016,side*(w+.086),y0-.075,.038)
    pincel(side*(w-.061),y0-.049,side*(w+.016),y0-.027,side*(w+.024),y0-.105,.027)
   }
   g.globalAlpha=.11+.32*pliegue
   pincel(-w*.74,alto+.004,-.024,alto-.084,w*.69,alto-.006,.014,'#965e56')
   if(sueno>.01){
    g.globalAlpha=primo?.49*sueno:.18+pliegue*.42
    pincel(-.126,bajo+.02,-.007,bajo+.095,.134,bajo+.017,.016,'#895154')
   }
   g.globalAlpha=(hijo?.64:.34)*carino*cerrado
   pincel(-.125,.08,.01,.13,.12,.072,.016,'#a55638')
   pincel(.182*side,.004,.222*side,.01,.243*side,.023,.016,'#aa563a')
   g.globalAlpha=lagrima*.89*clamp(abre*2)
   arco(-.083,bajo-.01,.01,bajo+.018,.092,bajo-.013,.014,'#fffcf4')
   if(lagrima)oval(side*.105,bajo-.014,.023,.015,'#c4ecff')
   g.restore()
   // Ceja de pincel con extremo interior y cola independientes.
   g.save();g.scale(side,1)
   const arriba=sube*.077-side*lado*.044+.006*fuerza
   const base=-.336-arriba
   // Comprimir el ascenso junto al flequillo sin cambiar la pendiente de la ceja.
   let interno=clamp(base-.096*centro+.006*side*lado,-.564,-.185)
   let externo=clamp(base+.079*centro,-.50,-.202)
   const centroY=min((interno+externo)/2-.046-.084*arcoCeja,-.244-.073*nivel)
   const inicio=.094+.021*centro, esp=madre?.064:hijo?.083:.074
   const limite=hijo?-.421:madre?-.47:-.454
   const ajustar=max(0,limite-min(interno-.012,centroY+.025,externo))
   g.translate(0,ajustar)
   g.beginPath();g.moveTo(inicio,interno+.03)
   g.bezierCurveTo(inicio-.032,interno+.018,inicio-.022,interno-esp*.54,inicio+.015,interno-esp*.56)
   g.bezierCurveTo(.24,centroY-esp,.355,centroY-.015,.498,externo-.009)
   g.quadraticCurveTo(.543,externo+.046,.478,externo+.013)
   g.bezierCurveTo(.33,centroY+.016,.29,centroY+.054,inicio+.052,interno+.028)
   g.quadraticCurveTo(inicio+.012,interno+.046,inicio,interno+.03);tinta(hijo?"#67381f":carbon)
   g.globalAlpha=clamp((abs(centro)-.48)*.8)
   pincel(.037,interno+.045,.061,interno-.039,.041,interno-.074,.021,'#8a4b44')
   g.restore()
  }
  // Cierre labial fonético absoluto. El gesto altera las comisuras y el ancho, nunca los cierres.
  let inten=habla?clamp(v.open):respiro
  if(v.shut&&habla)inten=0
  const red=habla?clamp(v.round):clamp(respiro*3.5),dent=habla?clamp(v.teeth):0
  const w=clamp((.19*(habla?v.wide:1)+.036*inten+.096*animo)*ancho,.092,.408)
  const ab=clamp(inten*(1-.1*aprieta))
  const d=(hijo?.49:.383)*ab, curvaLab=.108*risa*(1-.34*ab)
  const vibrato=.012*temblor*Math.sin(f*1.08)
  let a=-curvaLab+desv*.048+vibrato,b=-curvaLab-desv*.067-vibrato
  const c0=.019*risa-.012*aprieta
  const h=w*(.39+.48*red+.165*animo),u=(4*(c0-d*(.31+.14*red))-(a+b)/2)/3
  const l=(4*(c0+d*(.69-.14*red))-(a+b)/2)/3
  g.save();g.translate(.008+desv*.039+vibrato*.51,.354+.015*aprieta+vibrato*.64)
  sombra(0,.094+.208*d,.139,.042,'#985451',.13+.15*aprieta)
  g.beginPath();g.moveTo(-w,a);g.bezierCurveTo(-h,u,h,u,w,b)
  if(ab<.02)linea(.041+aprieta*.014)
  else{
   g.bezierCurveTo(h,l,-h,l,-w,a);g.closePath()
   const forma=new Path2D();forma.moveTo(-w,a);forma.bezierCurveTo(-h,u,h,u,w,b);forma.bezierCurveTo(h,l,-h,l,-w,a);forma.closePath()
   tinta('#43192b');g.save();g.clip(forma)
   if(d>.065)oval(.016,c0+d*(.74-.14*red),w*.67,d*.34,'#e36a76')
   if(dent>.06&&ab>.09){
    g.beginPath();g.moveTo(-w,a);g.bezierCurveTo(-h,u,h,u,w,b)
    linea(min(.21,d*1.31)*dent*(1-.8*red),'#fffaf0')
   }
   g.restore();g.lineWidth=.039;g.strokeStyle=carbon;g.stroke(forma)
  }
  for(const side of [-1,1]){
   const z=side<0?a:b
   g.globalAlpha=clamp(1.06*animo+.52*aprieta+.42*miedo+(side*desv)*.58)
   pincel(side*(w-.018),z-.043,side*(w+.037),z-.012,side*(w+.025),z+.045,.022,'#61313b')
   if(aprieta>.2||animo>.5){
    g.globalAlpha=clamp(.53*aprieta+.31*animo)
    pincel(side*(w+.041),z-.075,side*(w+.103),z-.021,side*(w+.072),z+.034,.016,'#9a584a')
   }
  }
  g.restore()
  g.restore();t.needsUpdate=true
  return {f,id,apertura:ab,voz:habla,mirada:[x,y],ojos:medida}
 }
 return pintar
}
export function crearInterpretacion(A,voces){
 let cuadro=0
 const ultimo={}
 for(const [id,actor] of Object.entries(A)){
  const dibuja=interprete(id,actor,voces[id])
  actor.rostro.draw=p=>{ultimo[id]=dibuja(cuadro,p);return ultimo[id]}
 }
 window.lecturaDeRostro=()=>Object.fromEntries(Object.entries(ultimo).filter(([,x])=>x.f===cuadro))
 return f=>{cuadro=f}
}
