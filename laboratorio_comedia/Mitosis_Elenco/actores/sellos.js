// Detalles de interpretación que van encima de la ficha generada.
export function sellos(cartas){
  if(cartas.vendedor) Object.assign(cartas.vendedor.meta.traje,{moustache:'handlebar',hair:'#402328'})
  if(cartas.tito) Object.assign(cartas.tito.meta.traje,{moustache:'horseshoe',hair:'#838395'})
  return cartas
}
