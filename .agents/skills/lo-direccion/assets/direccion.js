// Este módulo usa los alias del compilador local lo-shorts.
import {dirigir} from 'lo-camara'
import {ACCIONES} from 'lo-actuacion'
const emociones = new Set(['neutral','wait','blink','wink','sly','smirk','proud','grin','laugh','open','shock','horror','panic','sad','chew','squint','rage','shout'])
const activo = (x,f)=>x.desde<=f && f<x.fin
export function prepararDireccion(plan,elenco) {
  if(plan.fps!==30 || !plan.tramos?.length)throw Error('Falta la dirección compilada a 30 fps')
  const {actores,actuar}=elenco
  const ids=Object.keys(plan.actuacion)
  for (const id of ids) {
    if(!Object.hasOwn(actores,id)||actores[id].ficha.voz!==plan.reparto[id])throw Error('Reparto distinto para '+id)
    for (const [f,a,e] of plan.actuacion[id]) {
      if(!Object.hasOwn(ACCIONES,a)||!emociones.has(e))throw Error('Acción o emoción desconocida en '+id+' F'+f+' '+a+'/'+e)
    }
  }
  // Se puede buscar en cualquier orden sin arrastrar giros, voces o acciones del cuadro anterior.
  return function aplicarDireccion(f,cam,ubicaciones) {
    if(!Number.isInteger(f)||f<0||f>=plan.total)throw Error('Cuadro fuera del episodio')
    const plano=plan.tramos.findLast(p=>p.desde<=f)
    const camara=dirigir(cam,f,plan.tramos)
    for (const id of ids) {
      const u=ubicaciones[id]
      if(!u?.pos || u.pos.length!==3 || !u.pos.every(Number.isFinite))throw Error('Falta la posición de '+id)
      if(['id','seq','voz','vozId','pose','rostroExtra','escala'].some(k=>k in u))throw Error('Identidad, voz y secuencia vienen del reparto y del plan')
      const {visible=true,...config}=u
      const actor=actores[id]
      actor.root.visible=visible
      if(actor.shadowBlob)actor.shadowBlob.visible=visible&&u.sombras!==false
      if(visible)actuar(id,f,cam,{...config,seq:plan.actuacion[id]})
    }
    return {plano,camara,hablan:plan.turnos.filter(t=>activo(t,f)).map(z=>z.id),
      acciones:plan.acciones.filter(t=>activo(t,f)),ataques:plan.sonidos.filter(s=>s.ataque===f),
      musica:plan.musica.filter(t=>activo(t,f))}
  }
}
