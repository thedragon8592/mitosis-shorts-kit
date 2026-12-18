// Coreografia 06_bruja_mentalista: actuacion muda estricta + pase de espada + 8 poses exactas de El Mentalista (ywQfToagW8E)
import {TOTAL, shotAt, cl, ease} from '../../engine/core/clock';
import {PersonP, seq, type ActName} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {FoxState} from '../05_cajero_zorro/fox_mesh';
import type {BrujaAnim} from './worlds_bruja';
import {SHOT_REAL, SHOT_START} from './timeline';
export {TOTAL, shotAt};

export type Stage = {
  people: PersonP[];
  carts: CartP[];
  extra: string[];
  cars: CarP[];
  meters: MeterP[];
  things: Things;
  clock: number;
  nStoryCars: number;
  brujaAnim: BrujaAnim;
  fox: FoxState;
  isMentalist: boolean;
  impactFlash: number;
  speedLines: boolean;
};

export function stage(f: number): Stage {
  shotAt(f);
  const rt = f / 30;
  const P: PersonP[] = [];
  const isMentalist = f >= SHOT_START.mentalista;
  const tDrop = SHOT_REAL.mentalista; // 18.09s
  const m = Math.max(0, rt - tDrop); // 0.00..7.33s dentro del edit de El Mentalista

  // Strict per-speaker lip sync from Whisper word timestamps
  const brujaTalk =
    (rt >= 0.00 && rt <= 4.52) ||
    (rt >= 6.00 && rt <= 9.50) ||
    (rt >= 11.84 && rt <= 12.50);

  const guerreroTalk =
    (rt >= 4.96 && rt <= 5.54) ||
    (rt >= 10.14 && rt <= 11.04) ||
    (rt >= 12.98 && rt <= 13.36) ||
    (rt >= 13.94 && rt <= 14.48) ||
    (rt >= 15.74 && rt <= 17.42);

  const abueloTalk =
    (rt >= 13.56 && rt <= 13.74) ||
    (rt >= 14.70 && rt <= 15.56) ||
    (rt >= 17.52 && rt <= 18.08);

  // Beat flash at drop & subtle pulse on each of the 8 Mentalist cuts
  const cutTimes = [0.0, 0.9, 1.8, 2.72, 3.5, 4.5, 5.42, 6.3];
  let beatPulse = 0;
  if (isMentalist) {
    for (const ct of cutTimes) {
      const dt = m - ct;
      if (dt >= 0 && dt < 0.22) {
        beatPulse = Math.max(beatPulse, 1 - dt / 0.22);
      }
    }
  }
  const impactFlash = isMentalist ? (m < 0.28 ? cl(1 - m / 0.28, 0, 1) : beatPulse * 0.20) : 0;

  // 1) BRUJA (in forest clearing at X=0)
  const brujaAct: ActName = brujaTalk ? 'point' : rt > 13.5 ? 'think' : 'proud';
  const brujaExpr: PersonP['expr'] = rt >= 11.5 && rt < 13.0 ? 'smirk' : brujaTalk ? 'rage' : 'angry';

  P.push({
    p: [-0.85, 0, -0.55],
    who: 'bruja',
    act: brujaAct,
    expr: brujaExpr,
    talk: brujaTalk,
    dir: 1,
    gaze: [0.65, 1.35, -0.35],
    lf: f,
  });

  // 2) GUERRERO -> transforms into PATRICK JANE ('mentalista' 3-piece suit) at X=40 when m >= 0!
  let guerreroWho: 'guerrero' | 'mentalista' = 'guerrero';
  let guerreroP: [number, number, number] = [0.65, 0, -0.32];
  let guerreroAct: ActName = rt >= 15.7 && rt < 16.6 ? 'present' : rt < 12.85 ? 'point' : guerreroTalk ? 'talk' : 'idle';
  let guerreroExpr: PersonP['expr'] = rt >= 12.9 ? 'smirk' : rt >= 4.8 && rt < 5.7 ? 'surprised' : 'angry';
  let guerreroDir: 1 | -1 = rt < 12.85 ? -1 : 1;
  let guerreroTurn: number | undefined = undefined;
  let guerreroGaze: [number, number, number] | 'cam' = rt >= 12.9 ? [1.45, 1.25, 0.05] : [-0.85, 1.3, -0.55];
  let guerreroSit = false;
  let guerreroLf = f;

  if (isMentalist) {
    guerreroWho = 'mentalista';
    guerreroP = [40.0, 0, 0.0];
    guerreroGaze = 'cam';
    guerreroDir = 1;
    if (m < 0.90) {
      // Cut 1 (+0.00s): Doorway calm confident stare
      guerreroAct = 'proud';
      guerreroExpr = 'smug';
      guerreroTurn = -0.14;
      guerreroLf = Math.floor(m * 30);
    } else if (m < 1.80) {
      // Cut 2 (+0.90s): Wave / raised arm in front of Venetian blinds
      guerreroAct = 'wave';
      guerreroExpr = 'smirk';
      guerreroTurn = 0.16;
      guerreroLf = Math.floor((m - 0.90) * 30);
    } else if (m < 2.72) {
      // Cut 3 (+1.80s): Seated/chin on hand with big charming toothy grin
      guerreroAct = 'think';
      guerreroExpr = 'grin';
      guerreroSit = true;
      guerreroTurn = 0.06;
      guerreroLf = Math.floor((m - 1.80) * 30);
    } else if (m < 3.50) {
      // Cut 4 (+2.72s): 3/4 profile turn with knowing smirk
      guerreroAct = 'lookSide';
      guerreroExpr = 'smirk';
      guerreroTurn = 0.42;
      guerreroLf = Math.floor((m - 2.72) * 30);
    } else if (m < 4.50) {
      // Cut 5 (+3.50s): Leaning in, hand gesturing forward, warm half-smile
      guerreroAct = 'present';
      guerreroExpr = 'smirk';
      guerreroTurn = -0.18;
      guerreroLf = Math.floor((m - 3.50) * 30);
    } else if (m < 5.42) {
      // Cut 6 (+4.50s): Standing cool with arms crossed
      guerreroAct = 'cross';
      guerreroExpr = 'proud';
      guerreroTurn = 0.04;
      guerreroLf = Math.floor((m - 4.50) * 30);
    } else if (m < 6.30) {
      // Cut 7 (+5.42s): Pointing finger directly at camera in CBI doorway
      guerreroAct = 'point';
      guerreroExpr = 'smirk';
      guerreroTurn = -0.05;
      guerreroLf = Math.floor((m - 5.42) * 30);
    } else {
      // Cut 8 (+6.30s): Lounging relaxed, victorious smirk
      guerreroAct = 'slump';
      guerreroExpr = 'smug';
      guerreroSit = true;
      guerreroTurn = 0.22;
      guerreroLf = Math.floor((m - 6.30) * 30);
    }
  }

  P.push({
    p: guerreroP,
    who: guerreroWho,
    act: guerreroAct,
    expr: guerreroExpr,
    talk: !isMentalist && guerreroTalk,
    dir: guerreroDir,
    turn: guerreroTurn,
    gaze: guerreroGaze,
    sit: guerreroSit,
    lf: guerreroLf,
  });

  // 3) ABUELO (in forest clearing at X=0 during Part 1 & 2)
  const abueloEnter = ease(cl((rt - 12.95) / 0.75, 0, 1));
  const abueloX = 2.08 - 0.56 * abueloEnter;
  const abueloZ = 0.22 - 0.16 * abueloEnter;
  const abueloWalking = rt >= 12.95 && rt < 13.70;

  const abueloAct: ActName = abueloWalking ? 'walk' : rt >= 17.45 ? 'shrug' : abueloTalk ? 'talk' : 'idle';
  const abueloExpr: PersonP['expr'] = rt >= 17.45 ? 'shock' : abueloTalk ? 'worried' : rt >= 13.0 ? 'surprised' : 'worried';

  P.push({
    p: [abueloX, 0, abueloZ],
    who: 'abuelo',
    act: abueloAct,
    expr: abueloExpr,
    talk: !isMentalist && abueloTalk,
    dir: -1,
    gaze: [0.65, 1.3, -0.32],
    lf: f,
  });

  // Sword physics / handoff (at hand/waist height so it NEVER blocks faces)
  const handoffT = ease(cl((rt - 15.70) / 0.55, 0, 1));
  const swordPos: [number, number, number] = rt < 12.85
    ? [0.30, 0.72, -0.24]
    : [
        0.74 * (1 - handoffT) + 1.18 * handoffT,
        0.66 + Math.sin(handoffT * Math.PI) * 0.08,
        0.02 * (1 - handoffT) + 0.22 * handoffT,
      ];

  const swordRot: [number, number, number] = rt < 12.85
    ? [0.04, 0.18, 1.48]
    : [0.12, 0.15, -0.45 * (1 - handoffT) + 0.62 * handoffT];

  // 4) EL ZORRO (FoxActor mascot): reacts in clearing -> joins Patrick Jane at X=40 with dark sunglasses!
  const foxJump = isMentalist ? Math.abs(Math.sin((m / 0.90) * Math.PI)) * 0.06 : 0;
  const fox: FoxState = isMentalist
    ? {
        p: [40.68, 0, 0.15],
        facing: -1,
        mode: 'sit',
        expr: 'wink',
        shades: true,
        carry: 'none',
        scale: 0.98,
        jumpY: foxJump,
      }
    : {
        p: [-0.08, 0, -1.18],
        facing: 1,
        mode: 'sit',
        expr: rt >= 17.4 ? 'shock' : rt >= 13.0 ? 'mischief' : 'shock',
        shades: false,
        carry: 'none',
        scale: 0.92,
        jumpY: 0,
      };

  const brujaAnim: BrujaAnim = {
    rt,
    cauldronGlow: 1.0,
    swordHolder: handoffT > 0.5 ? 'abuelo' : 'guerrero',
    swordPos,
    swordRot,
    isMentalist,
  };

  return {
    people: P,
    carts: [],
    extra: [],
    cars: K_EMPTY,
    meters: M_EMPTY,
    things: {},
    clock: f,
    nStoryCars: 0,
    brujaAnim,
    fox,
    isMentalist,
    impactFlash,
    speedLines: isMentalist && beatPulse > 0.15,
  };
}

const K_EMPTY: CarP[] = [];
const M_EMPTY: MeterP[] = [];
export {seq};
