// Paletas de producción de lo. Hexadecimal sRGB para el pintor y los materiales.
// Bloom de UnrealBloomPass en orden intensidad, radio y umbral HDR lineal.
export const PALETAS = {
  dia: {
    id: 'dia', nombre: 'Interior día vibrante',
    muro: '#89bcd3', muro2: '#315b94', mueble: '#efa247', patas: '#22466c',
    acento: '#ef5540', metal: '#f4bc58', junta: '#544852',
    piso: ['#b87750','#d59964','#c28d5d','#b77c54','#c7885a','#d99a5e'],
    cielo: '#288dff', horizonte: '#c9ecff', niebla: '#a3cbea',
    luz: '#ffdfac', rim: '#ffcb7e', relleno: '#c3ddff', rebote: '#a8b6e1',
    tipo: 'madera', shine: .26, puddles: .09, ripple: .012,
    exposure: 1.02, fogDensity: .015, bloom: [.17,.38,1.68], borde: .21,
  },
  laboratorio: {
    id: 'laboratorio', nombre: 'Laboratorio y oficina',
    muro: '#77a5b8', muro2: '#303c75', mueble: '#cde4ec', patas: '#204766',
    acento: '#f37733', metal: '#c3ddef', junta: '#3b5668',
    piso: ['#c7dbe6','#d4e6e9','#bcd4e4','#47718e','#577d98','#4d678b'],
    cielo: '#38acf5', horizonte: '#dcefee', niebla: '#9dbadd',
    luz: '#ffd5a2', rim: '#73e9ff', relleno: '#bbdfff', rebote: '#90aed5',
    tipo: 'ajedrezLaboratorio', shine: .35, puddles: .15, ripple: .007,
    exposure: 1.01, fogDensity: .016, bloom: [.18,.34,1.65], borde: .26,
  },
  exterior: {
    id: 'exterior', nombre: 'Exterior soleado cobalto y naranja',
    muro: '#335fa7', muro2: '#263962', mueble: '#df7832', patas: '#323e67',
    acento: '#ffb529', metal: '#eab464', junta: '#865843',
    piso: ['#d4814d','#df945c','#c57046','#e6a667'],
    cielo: '#176feb', horizonte: '#d0eaff', niebla: '#b8d8fb',
    luz: '#ffdfaa', rim: '#ffce7b', relleno: '#b8d8ff', rebote: '#c1b4cb',
    tipo: 'piedraImperial', shine: .09, puddles: .03, ripple: .008,
    exposure: 1.01, fogDensity: .021, bloom: [.14,.31,1.80], borde: .22,
  },
  noche: {
    id: 'noche', nombre: 'Noche neón y cine',
    muro: '#36467d', muro2: '#282a59', mueble: '#88375d', patas: '#212548',
    acento: '#ff427d', metal: '#e7ac75', junta: '#202137',
    piso: ['#546897','#536089','#705e9d','#4b5882'],
    cielo: '#162866', horizonte: '#635997', niebla: '#383d74',
    luz: '#ff9662', rim: '#40e0ff', relleno: '#91aeff', rebote: '#53417d',
    tipo: 'asfaltoHumido', shine: .83, puddles: .64, ripple: .095,
    exposure: 1.06, fogDensity: .042, bloom: [.28,.45,1.47], borde: .37,
  },
}
for (const p of Object.values(PALETAS)) {
  Object.freeze(p.piso)
  Object.freeze(p.bloom)
  Object.freeze(p)
}
Object.freeze(PALETAS)

export function resolverPaleta(p = 'dia') {
  const pal = typeof p === 'string' ? PALETAS[p] : p
  if (!pal || !Object.hasOwn(PALETAS, pal.id) || !Array.isArray(pal.piso))
    throw new Error('Paleta desconocida. Usa dia, laboratorio, exterior o noche.')
  return pal
}
