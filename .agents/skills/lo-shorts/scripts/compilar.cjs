// Basado en 09_solo_una/referencia.mjs y 16_rick/build.mjs. No se reducen las muestras de los shaders.
const fs=require('node:fs')
const {join,resolve,relative,dirname}=require('node:path')
const {createHash}=require('node:crypto')
const {isDeepStrictEqual}=require('node:util')
const ejemplo=process.argv[4]||'sala'
if(!['sala','tunel','aula'].includes(ejemplo))throw Error('prueba desconocida')
const [project,dest]=process.argv.slice(2,4).map(s=>resolve(s))
const custom=process.argv[5] ? resolve(process.argv[5]) : null
const home=resolve(__dirname,'..'), lib=join(home,'assets','fuentes')
const root=join(lib,'winklore','shorts','palomitas')
const nodePaths=[join(project,'node_modules')]
const {build:run}=require(require.resolve('esbuild',{paths:[project]}))
// Resolver tanto el guion externo como los paquetes copiados con un solo Three.
// Hay otra revisión incompatible en el node_modules de la raíz de lo.
const shared={name:'three-del-proyecto',setup(b){
  b.onResolve({filter:/^(three|postprocessing)(\/|$)/}, async args=>{
    if(args.pluginData?.resolved)return
    const result=await b.resolve(args.path,{kind:args.kind,resolveDir:project,pluginData:{resolved:true}})
    if(result.errors.length)return {errors:result.errors}
    return {path:result.path}
  })
}}
const build=opts=>run({nodePaths,absWorkingDir:home,...opts,plugins:[shared,...(opts.plugins||[])]})
async function compilar(){
const elenco=custom && join(dirname(custom),'elenco.json')
const conFicha=elenco && fs.existsSync(elenco) && fs.existsSync(join(dirname(custom),'reparto/elenco.js'))
if(conFicha){
  const carpeta=join(dirname(custom),'reparto')
  const json=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''))
  const registro=join(carpeta,'continuidad.json')
  if(fs.existsSync(registro)){
    const {fichas,archivos}=json(registro)
    if(!isDeepStrictEqual(json(elenco).actores,fichas))
      throw Error('El elenco cambió desde la generación de las tarjetas. Prepara una versión nueva.')
    for(const [nombre,esperado] of Object.entries(archivos)){
      const actual=createHash('sha256').update(fs.readFileSync(join(carpeta,nombre))).digest('hex')
      if(actual!==esperado)throw Error('El reparto cambió en '+nombre+'. Revisa la ficha aprobada.')
    }
  }
}
if(ejemplo==="sala"){
if(!custom){
const checks=await build({entryPoints:[join(root,'checks.ts')],bundle:true,platform:'node',write:false,format:'cjs'})
new Function('module','exports',checks.outputFiles[0].text)({exports:{}},{})
}
const src=fs.readFileSync(root+'/cine.ts','utf8')
const slice=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const capture=`
import * as T from 'three'
import {act,shot,joints,button,pop} from './layout'
import {solvePose} from '../../kit/character/skeleton'
import {ramp} from '../../kit/character/motion'
const {sin,cos,PI}=Math,x=.81,z=-.443
${slice("let seed=77","const red=")}
for(let i=0;i<4;i++)random()
${slice("const pieces=","function flake")}
let particles=new Float32Array(300*431*5)
let frames=[]
for(let f=0;f<300;f++){
 const s=shot(f),p=act(f),cam={position:new T.Vector3(...s.pos)}
 const to=cam.position.clone().sub(new T.Vector3(p.hips[0],p.hips[1]+1.5,p.hips[2])).normalize()
 const j=solvePose(p,to)
 const points=Object.fromEntries(Object.entries(j).filter(([k,v])=>v.isVector3).map(([k,v])=>[k,v.toArray()]))
 const btn={position:{}},lamp={material:{color:{set(){}}}},glow={},lid={rotation:{},position:{}},kernel={position:{},rotation:{},scale:{setScalar(k){this.r=k}}}
 const bulbs=[{scale:{setScalar(){}}}]
 function flake(i,...values){particles.set(values,(431*f+i)*5)}
 ${slice("const on=ramp","pile.instanceMatrix.needsUpdate")}
 frames.push({camera:s,points,hips:p.hips,head:p.head,turn:p.turn,face:p.face,button:button(f),lid:[lid.position.y,lid.rotation.z],kernel:[kernel.position.y,kernel.scale.r,kernel.rotation.z],light:glow.intensity})
}
export {particles,frames}`
const b=await build({stdin:{contents:capture,resolveDir:fs.realpathSync(root),loader:'ts'},bundle:true,platform:'node',write:false,format:'cjs'})
const mod={exports:{}}
new Function('module','exports',b.outputFiles[0].text)(mod,mod.exports)
const {frames,particles}=mod.exports
if(!particles.every(Number.isFinite)||frames.length!==300) throw Error('motion')
fs.writeFileSync(join(dest,'movimiento.json'),JSON.stringify(frames))
fs.writeFileSync(join(dest,'maiz.bin'),Buffer.from(particles.buffer))

}
const compiled=await build({entryPoints:[custom||join(home,'assets','prueba',ejemplo+'.js')],bundle:true,outfile:join(dest,'visor.js'),
  metafile:true,loader:{'.png':'dataurl','.bin':'binary'},
  alias:{'lo-camara':join(home,'assets/prueba/camara.js'),'lo-luz':join(home,'assets/prueba/luz.js'),
  'lo-aula':join(home,'assets/prueba/aula'),'lo-fuentes':lib,'lo-actor':join(home,'assets/prueba/actor.js'),
  'lo-v2':join(home,'assets/v2'),'lo-actor-v2':join(home,'assets/v2/actor-v2.js'),
  'lo-rostro':join(home,'assets/v2/rostro.js'),'lo-actuacion':join(home,'assets/v2/actuacion-v2.js'),
  'lo-luz-v2':join(home,'assets/v2/luz-v2.js'),'lo-sets':join(home,'assets/v2/sets-v2.js'),
  'lo-zorro':join(home,'assets/estudio/24_subasta/foxHD.ts'),'lo-blue':join(dest,'azul','cards.js'),'lo-motion':join(dest,'movimiento.json'),'lo-corn':join(dest,'maiz.bin'),'lo-cards':join(dest,'cards.js')},
  plugins:[{name:'sen-imports',setup(b){
    b.onResolve({filter:/^\/cartoon\//},args=>({path:join(lib,'sen',args.path.slice(1))}))
  }}]})
const modules=Object.keys(compiled.metafile.inputs).map(k=>k.replaceAll('\\','/'))
if(conFicha){
  for(const modulo of ['v2/actor-v2.js','v2/rostro.js','v2/actuacion-v2.js','v2/luz-v2.js','v2/sets-v2.js','v2/paletas.js'])
    if(!modules.some(m=>m.endsWith(modulo))) throw Error('Falta el módulo de producción '+modulo)
  const elegido=join(dirname(custom),'reparto/elenco.js')
  if(!modules.some(m=>resolve(home,m)===elegido)) throw Error('La escena debe importar su propio reparto/elenco.js')
}
const instances=modules.filter(x=>x.endsWith('/three/build/three.module.js'))
if(instances.length!==1)throw Error('Se esperaba una única versión de Three. '+instances.join(', '))
for(const src of ['sen/cartoon/look.js','cartoon-3d/templates/bridge/paint.ts','winklore/kit/light.ts','animated/code/src/engine/look/premium.ts']){
 if(!modules.some(s=>s.endsWith(src)))throw Error('Falta '+src)
}
if(!modules.some(s=>s.endsWith('prueba/actor.js')||s.endsWith('v2/actor-v2.js'))){
 throw Error('Falta prueba/actor.js o v2/actor-v2.js')
}
fs.writeFileSync(join(dest,'modulos.json'),JSON.stringify(modules,null,2))
}
compilar().catch(e=>{console.error(e);process.exitCode=1})
