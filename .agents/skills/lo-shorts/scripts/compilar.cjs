// Basado en 09_solo_una/referencia.mjs y 16_rick/build.mjs. No se reducen las muestras de los shaders.
const fs=require('node:fs')
const {join,resolve,relative}=require('node:path')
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
  'lo-aula':join(home,'assets/prueba/aula'),'lo-fuentes':lib,'lo-actor':join(home,'assets/prueba/actor.js'),'lo-zorro':join(home,'assets/estudio/24_subasta/foxHD.ts'),'lo-blue':join(dest,'azul','cards.js'),'lo-motion':join(dest,'movimiento.json'),'lo-corn':join(dest,'maiz.bin'),'lo-cards':join(dest,'cards.js')},
  plugins:[{name:'sen-imports',setup(b){
    b.onResolve({filter:/^\/cartoon\//},args=>({path:join(lib,'sen',args.path.slice(1))}))
  }}]})
const modules=Object.keys(compiled.metafile.inputs).map(k=>k.replaceAll('\\','/'))
const instances=modules.filter(x=>x.endsWith('/three/build/three.module.js'))
if(instances.length!==1)throw Error('Se esperaba una única versión de Three. '+instances.join(', '))
for(const src of ['sen/cartoon/look.js','cartoon-3d/templates/bridge/paint.ts','winklore/kit/light.ts','animated/code/src/engine/look/premium.ts','prueba/actor.js']){
 if(!modules.some(s=>s.endsWith(src)))throw Error('Falta '+src)
}
fs.writeFileSync(join(dest,'modulos.json'),JSON.stringify(modules,null,2))
}
compilar().catch(e=>{console.error(e);process.exitCode=1})
