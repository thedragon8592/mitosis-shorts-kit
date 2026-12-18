// Cámara de lo. Claves absolutas a 30 fps. Coordenadas Three.js, Y arriba.
// Adaptación de Animated camera.ts (solveFit), Rick camlib.py (giro de mirada)
// y WinkLore camera_check.ts (movimiento aparente y formato de salida).
const rad = Math.PI / 180
const sumar = (a,b,k=1) => a.map((x,i) => x + k*b[i])
const resta = (a,b) => sumar(a,b,-1)
const por = (a,k) => a.map(x => x*k)
const punto = (a,b) => a.reduce((s,x,i) => s + x*b[i], 0)
const largo = a => Math.hypot(...a)
const v3 = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite)
const lente = v => Number.isFinite(v) && v > 0 && v < 180

// Resolver una clave que incluya extremos reales de cabeza, zapatos, manos u objeto.
// rect = [izquierda,derecha,abajo,arriba] en coordenadas NDC de -1 a 1.
// Azimut 0 mira desde +Z. Elevación positiva para picado. Incluir margen de gesto.
export function encuadrar(puntos,{f=0,azimut=0,elevacion=0,fov=76,
    rect=[-.8,.8,-.62,.78],aspecto=9/16,cerca=.25}={}) {
  if (!puntos.length || !puntos.every(v3) || !lente(fov) || !(aspecto>0 && cerca>0) ||
      ![f,azimut,elevacion,aspecto,cerca,...rect].every(Number.isFinite) ||
      !(rect[0]<rect[1] && rect[2]<rect[3])) throw Error('Geometría de encuadre inválida')
  const a=azimut*rad, e=elevacion*rad, {cos,sin}=Math
  const X=[cos(a),0,-sin(a)], Y=[-sin(a)*sin(e),cos(e),-cos(a)*sin(e)]
  const Z=[sin(a)*cos(e),sin(e),cos(a)*cos(e)]
  const centro=por(puntos.reduce((s,p)=>sumar(s,p),[0,0,0]),1/puntos.length)
  const nube=puntos.map(p=>resta(p,centro)), t=Math.tan(fov*rad/2)
  let d=cerca
  // Intersección de los límites de proyección. Resolver de forma exacta incluso
  // cuando un objeto cercano y otro lejano comparten el encuadre.
  function eje(u,lo,hi) {
    let min=-Infinity,max=Infinity
    for (const p of nube) {
      const z=punto(p,Z), x=punto(p,u)
      d=Math.max(d,z+cerca)
      min=Math.max(min,x+hi*z)
      max=Math.min(max,x+lo*z)
    }
    d=Math.max(d,(min-max)/(hi-lo))
    return () => (min+max-(lo+hi)*d)/2
  }
  const ox=eje(X,rect[0]*t*aspecto,rect[1]*t*aspecto), oy=eje(Y,rect[2]*t,rect[3]*t)
  const mira=sumar(sumar(centro,X,ox()),Y,oy())
  return {f,pos:sumar(mira,Z,d),mira,fov}
}

// Hermite con una misma velocidad de entrada y salida por clave. La media
// armónica evita que un barrido arrastre la fase lenta. Repetir para sostener.
function curva(K,i,f,valor) {
  const n=K.length-1, a=valor(K[i])
  if(i===n || f<=K[i].f) return a.slice()
  const dt=K[i+1].f-K[i].f, t=(f-K[i].f)/dt
  function tangente(j) {
    if(j===n) return por(a,0)
    const b=valor(K[j]), v=por(resta(valor(K[j+1]),b),1/(K[j+1].f-K[j].f))
    if(j===0) return v
    const u=por(resta(b,valor(K[j-1])),1/(K[j].f-K[j-1].f))
    const l=largo(u), r=largo(v)
    return l*r===0 ? por(a,0) : por(sumar(por(u,r),v,l),1/(l+r))
  }
  const u=t+(i ? t*t*(1-t)*(1-t) : 0)
  const s=sumar(a,resta(valor(K[i+1]),a),u*u*(3-2*u))
  return sumar(sumar(s,tangente(i),dt*u*(1-u)**2),tangente(i+1),-dt*u*u*(1-u))
}

// dirigir(cam,f,[{desde:0,hasta:89,claves:[{f:0,pos,mira,fov,roll:0}, ...]}])
// Cada tramo es una toma. En un corte manda el tramo nuevo. Con cam=null solo
// se calcula la pose. giro:true gira por el ángulo corto entre sujetos distantes.
export function dirigir(cam,f,tramos) {
  const plano=tramos.findLast(t=>t.desde<=f)
  if(!plano || !Number.isFinite(f) || f>=plano.hasta+1 || !plano.claves?.length)
    throw Error('Falta la toma de cámara en F'+f)
  const K=plano.claves
  for(const [j,k] of K.entries()) {
    if(!v3(k.pos) || !v3(k.mira) || !lente(k.fov) || !Number.isFinite(k.roll??0) ||
       !Number.isFinite(k.f) || (j && k.f<=K[j-1].f)) throw Error('Clave de cámara inválida en F'+k.f)
  }
  const i=Math.max(0,K.findLastIndex(k=>k.f<=f))
  const interpolar=valor=>curva(K,i,f,valor)
  const pos=interpolar(k=>k.pos), [fov]=interpolar(k=>[k.fov]), [roll]=interpolar(k=>[k.roll??0])
  let target
  if(plano.giro) {
    let previo
    const angulos=K.map(k=>{
      const [x,y,z]=resta(k.mira,k.pos)
      let a=Math.atan2(x,-z)
      if(previo!==undefined) a+=2*Math.PI*Math.round((previo-a)/(2*Math.PI))
      previo=a
      return {f:k.f,a,b:Math.atan2(y,Math.hypot(x,z)),d:Math.hypot(x,y,z)}
    })
    const leer=c=>curva(angulos,i,f,k=>[k[c]])[0]
    const a=leer('a'), b=leer('b'), h=Math.cos(b)
    target=sumar(pos,[h*Math.sin(a),Math.sin(b),-h*Math.cos(a)],leer('d'))
  } else target=interpolar(k=>k.mira)
  if(largo(resta(target,pos))<1e-6) throw Error('La cámara alcanza su mira en F'+f)
  if(cam) {
    cam.fov=fov
    cam.position.set(...pos)
    cam.lookAt(...target)
    cam.rotateZ(roll*rad)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  return {pos,target,fov,roll}
}

// Aproximación de WinkLore en px/f a 1080 × 1920. Excluye cortes.
// Revisar pausas con la actuación. La métrica geométrica no mide oclusiones.
export function revisarCamara(tramos,{umbral=.5,minimo=12}={}) {
  let total=0,quietos=0,pausas=[]
  for(const [j,t] of tramos.entries()) {
    const fin=Math.min(t.hasta,(tramos[j+1]?.desde??Infinity)-1)
    if(!Number.isInteger(t.desde) || !Number.isInteger(fin) || t.desde>fin ||
       (j && t.desde>tramos[j-1].hasta+1)) throw Error('Revisar límites de toma en F'+t.desde)
    let a=dirigir(null,t.desde,tramos), inicio=null
    const cerrar=fin=>{
      if(inicio!==null && fin-inicio>=minimo) pausas.push({desde:inicio,hasta:fin})
      inicio=null
    }
    for(let f=t.desde+1;f<=fin;f++) {
      const b=dirigir(null,f,tramos), paso=resta(b.pos,a.pos)
      const A=resta(a.target,a.pos), B=resta(b.target,b.pos), d=Math.max(.3,largo(B))
      const dir=por(B,1/largo(B)), avance=punto(paso,dir)
      const giro=Math.acos(Math.max(-1,Math.min(1,punto(A,dir)/largo(A))))
      const lateral=largo(sumar(paso,dir,-avance))/d
      const escala=Math.abs(b.fov-a.fov)/b.fov + Math.abs(avance)/d
      const px=(giro+.5*lateral)*1920/(b.fov*rad)+480*(escala+Math.abs(b.roll-a.roll)*rad)
      total++
      if(px<umbral) {quietos++; inicio??=f-1}
      else cerrar(f-1)
      a=b
    }
    cerrar(fin)
  }
  return {total,quietos,porcentaje:100*quietos/Math.max(total,1),pausas}
}
