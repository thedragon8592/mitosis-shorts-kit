import {checkContacts} from '../../checkers/contacts'
import {checkCamera} from '../../checkers/camera_check'
import {shot,cuts,joints,button} from './layout'
const cam=checkCamera({frames:300,shot,cuts})
const body=checkContacts({frames:300,feet:(['ankleR','ankleL'] as const).map(k=>({name:k,foot:f=>joints(f)[k].toArray(),ground:.034})),touches:Array.from({length:10},(_,n)=>{const f=51+n;return {name:'boton',from:f,to:f,point:()=>joints(f).handL.toArray(),surface:(p:[number,number,number])=>p[2]-button(f)[2],radius:.08}})})
console.log([...cam.lines,...body.lines].join('\n'));if(!cam.pass||!body.pass)process.exit(1)
