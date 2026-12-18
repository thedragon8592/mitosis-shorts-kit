// Read-only motion export. No WinkLore code or graphics are bundled into the new film.
import fs from 'node:fs'
import {build} from 'esbuild'
const root='../../../winklore/shorts/palomitas'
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
fs.writeFileSync('movimiento.json',JSON.stringify(frames))
fs.writeFileSync('maiz.bin',Buffer.from(particles.buffer))
