import {ramp,mix,mix3,faceChange,blinkAt} from '../../kit/character/motion'
import {solvePose,type Pose3,type Face,type V3} from '../../kit/character/skeleton'
import {Vector3} from 'three'
export const hit=51, pop=161
export const press=(f:number)=>ramp(f,51,54)*(1-ramp(f,60,64))
export const button=(f:number):V3=>[.146,1.655,.168-.045*press(f)]
const moods: [number,Face][]=[
 [0,{eyes:'moon',lid:.45,mouth:'smirk',brows:{ang:-.19,height:.04}}],
 [62,{eyes:'arc',mouth:'smile'}],
 [97,{eyes:'O',mouth:'o',mouthScale:.72,brows:{ang:.2,height:.03}}],
 [120,{eyes:'moon',lid:.2,mouth:'line',brows:{ang:-.29,height:0}}],
 [148,{eyes:'O',mouth:'wavy',brows:{ang:.28,height:.02}}],
 [161,{eyes:'ring',mouth:'o',mouthScale:1.75,brows:{ang:.2,height:.09}}],
 [183,{eyes:'chevron',mouth:'teeth'}],
 [219,{eyes:'O',mouth:'line',brows:{ang:.13,height:.045}}],
 [255,{eyes:'O',mouth:'o',mouthScale:1.4}],[274,{eyes:'moon',lid:.28,mouth:'wavy',brows:{ang:-.18,height:0}}],
 [288,{eyes:'arc',mouth:'laugh',mouthOpen:.78}]]
export function act(f:number):Pose3{
 const reach=ramp(f,34,51)*(1-ramp(f,60,77)),lean=ramp(f,88,143)*(1-ramp(f,158,165)),shock=ramp(f,161,166)*(1-ramp(f,188,230)),down=ramp(f,178,192)*(1-ramp(f,211,229))
 let face=moods[0][1];for(const [a,b] of moods.slice(1))if(f>=a)face=faceChange(face,b,ramp(f,a,a+(a===161?2:8)))
 const eat=ramp(f,244,256)*(1-ramp(f,257,273))
 const x=-.655,hand=mix3([x-.53,1.92+.06*Math.sin(f*.095),.19],[x-.94,2.72,.15],shock)
 const right=mix3(hand,[x-.65,2.43,.43],eat)
 const target=button(f);target[2]+=.08
 return {hips:[x,1.18-.37*down+.013*Math.sin(f*.09),.02],turn:.34+.19*lean-.42*shock,lean:[.065+.246*lean-.26*shock-.07*eat,.045+.12*lean],
 head:{turn:.34+.18*lean-.57*shock-.39*ramp(f,227,250),tilt:-.08-.12*lean+.22*shock+.075*Math.sin(f*.072),dy:.026*Math.sin(f*.14)+.048*Math.sin(f*1.13)*shock,hatY:shock*(.15+.11*Math.sin(.38*f))},
 footR:{p:[x-.255,.034,.05],heading:-.74},footL:{p:[x+.255,.034,.14],heading:.75},
 handR:right,handL:mix3(mix3([x+.49,1.48,.37],target,reach),[x+.72,2.9,.27],shock),elbowPoleR:[-1,-.35,.1],elbowPoleL:[.4,-.7,.34],
 face:{...face,blink:Math.max(face.blink||0,blinkAt(f,[22,83,241]))}}
}
export function joints(f:number){return solvePose(act(f),new Vector3(0,0,1))}
export const cuts=[31,69,101,151,161,227]
export function shot(f:number){
 const u=(a:number,b:number)=>(f-a)/(b-a)
 let pos:V3,target:V3,fov=74
 if(f<31){pos=[-.1+f*.009,2.48,4.29-f*.025];target=[.006,2.14,0]}
 else if(f<69){pos=[.81-.007*(f-31),2.17,.91-.003*(f-31)];target=[.16,1.64,.12]}
 else if(f<101){pos=[.82+.004*(f-69),2.96-.009*(f-69),.45-.006*(f-69)];target=[.805,2.046,-.39]}
 else if(f<151){pos=[.14-.009*(f-101),2.59,2.96-.019*(f-101)];target=[-.29-.0047*(f-101),2.66,0]}
 else if(f<161){pos=[.51,2.39,.268-.009*(f-151)];target=[.801,2.219,-.39]}
 else if(f<227){let a=u(161,227),j=Math.exp(-a*6);pos=[.47-a*.95+j*.052*Math.sin(f*2),2.43+.57*a+j*.053*Math.cos(f*1.43),4.73-.79*a];target=[0,2.29+.23*Math.sin(a*5),0];fov=78}
 else{let a=u(227,300);pos=[-2.44+2.22*a,3.36-.51*a,2.51-.79*a];target=[-.62,2.56+.146*a,0]}
 return {pos,target,fov}
}

