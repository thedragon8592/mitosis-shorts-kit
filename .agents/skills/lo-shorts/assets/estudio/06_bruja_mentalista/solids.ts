// Limites solidos de 06_bruja_mentalista: Claro del Bosque Embrujado y Ruinas de la Bruja
type Box = [number, number, number, number, number, number, string];

export const SOLIDS: Box[] = [
  [-2.05, -1.25, 0, 0.95, -1.65, -1.02, 'cauldron'],
  [-2.60, -1.75, 0, 0.85, -2.85, -2.05, 'potion table'],
  [-4.80, 4.80, 0, 4.50, -5.20, -3.50, 'ruin wall'],
  [2.35, 3.85, 0, 1.45, -3.10, -1.95, 'medieval cart'],
  [-3.30, -2.75, 0, 2.30, -2.60, -2.10, 'lantern post'],
  [2.50, 3.30, 0, 3.80, -2.60, -1.90, 'oak trunk R'],
  [-3.80, -3.00, 0, 3.80, -2.80, -2.00, 'oak trunk L'],
  [36.50, 43.50, 0, 4.50, -3.50, -2.00, 'mentalist studio wall'],
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
