// Kit de objetos cotidianos y arquitectura realista de fondo (bicis, maquinas, tuberias, escritorios llenos, estantes, luces)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {NOINK} from '../../engine/look/ink';

export function prepTex(c: HTMLCanvasElement, rx = 1, ry = 1): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  if (rx !== 1 || ry !== 1) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
  }
  t.needsUpdate = true;
  return t;
}

export const pbr = (
  col: THREE.ColorRepresentation,
  roughness = 0.72,
  metalness = 0.08,
  emissive?: THREE.ColorRepresentation,
  emissiveIntensity = 0,
  map?: THREE.Texture
) =>
  new THREE.MeshStandardMaterial({
    color: col,
    roughness,
    metalness,
    map: map ?? null,
    emissive: emissive ?? 0x000000,
    emissiveIntensity,
  });

/** Textura arquitectonica de ladrillo / fachada moderna con mortero sutil (sin pixelado) */
export function makeBrickTex(baseA: string, baseB: string, mortar: string, rx = 3, ry = 3): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = mortar;
  g.fillRect(0, 0, 512, 512);
  const bh = 32;
  const bw = 64;
  for (let row = 0; row < 16; row++) {
    const off = (row % 2) * 32;
    for (let col = -1; col <= 8; col++) {
      g.fillStyle = (row * 7 + col * 3) % 3 === 0 ? baseB : baseA;
      g.fillRect(col * bw + off + 2, row * bh + 2, bw - 4, bh - 4);
    }
  }
  return prepTex(c, rx, ry);
}

/** Textura de estante de servidor / tablero electronico con LEDs de vida real */
export function makeServerRackTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#141726';
  g.fillRect(0, 0, 256, 512);
  for (let y = 14; y < 500; y += 34) {
    g.fillStyle = '#20263d';
    g.fillRect(14, y, 228, 24);
    for (let x = 24; x < 224; x += 20) {
      const idx = (x + y) % 5;
      g.fillStyle = idx === 0 ? '#ff4466' : idx === 1 ? '#ffe24d' : '#00e5a8';
      g.fillRect(x, y + 8, 8, 6);
    }
  }
  return prepTex(c);
}

/** Textura de corcho con avisos, tickets y facturas viejas pegadas */
export function makeCorkBoardTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#6b4932';
  g.fillRect(0, 0, 512, 256);
  g.lineWidth = 14;
  g.strokeStyle = '#382217';
  g.strokeRect(7, 7, 498, 242);
  const notes = [
    [32, 30, 96, 110, '#f5ebd6', '#ff3b6b'],
    [152, 40, 110, 88, '#fff4b8', '#e85d04'],
    [286, 26, 95, 118, '#ffd4db', '#b5173c'],
    [398, 48, 84, 96, '#d8f6ff', '#0077b6'],
    [82, 134, 110, 92, '#ffffff', '#22223b'],
    [224, 136, 128, 88, '#ffe29a', '#d00000'],
  ] as const;
  for (const [x, y, w, h, bg, pin] of notes) {
    g.fillStyle = bg;
    g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(30,20,40,0.35)';
    for (let ly = y + 22; ly < y + h - 14; ly += 14) {
      g.fillRect(x + 10, ly, w - 22, 4);
    }
    g.beginPath();
    g.arc(x + w / 2, y + 10, 6, 0, Math.PI * 2);
    g.fillStyle = pin;
    g.fill();
  }
  return prepTex(c);
}

/** Textura de fachada luminosa de tienda/lavanderia con letrero y vitrina */
export function makeShopWindowTex(title: string, badge: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#1b1636';
  g.fillRect(0, 0, 512, 512);
  // Marquesina superior
  g.fillStyle = '#291c4e';
  g.fillRect(20, 20, 472, 100);
  g.lineWidth = 6;
  g.strokeStyle = accent;
  g.strokeRect(24, 24, 464, 92);
  g.textAlign = 'center';
  g.font = 'bold 44px sans-serif';
  g.fillStyle = '#ffe24d';
  g.fillText(title, 256, 82);
  // Ventana iluminada calida con estantes de tienda
  const wGrad = g.createLinearGradient(0, 150, 0, 460);
  wGrad.addColorStop(0, '#ffd89b');
  wGrad.addColorStop(1, '#e89862');
  g.fillStyle = wGrad;
  g.fillRect(36, 150, 440, 310);
  // Marcos ventana + letrero "ABIERTO"
  g.fillStyle = '#2b1d3d';
  g.fillRect(36, 250, 440, 12);
  g.fillRect(36, 355, 440, 12);
  g.fillRect(250, 150, 12, 310);
  // Letrero pequeno inclinado ABIERTO
  g.fillStyle = '#1b0f2e';
  g.fillRect(64, 282, 146, 52);
  g.strokeStyle = '#ff4fa3';
  g.lineWidth = 4;
  g.strokeRect(64, 282, 146, 52);
  g.font = 'bold 24px sans-serif';
  g.fillStyle = '#00e5ff';
  g.fillText(badge, 137, 316);
  return prepTex(c);
}

/** Maquina expendedora iluminada con filas de bebidas */
export const VendingMachine: React.FC<{pos: [number, number, number]; ry?: number}> = ({pos, ry = 0}) => {
  const mat = useMemo(() => ({
    body: pbr('#2a3566', 0.45, 0.3),
    glass: pbr('#a8efff', 0.15, 0.1, '#5cd6ff', 0.5),
    top: pbr('#ff3b7f', 0.35, 0.1, '#ff3b7f', 0.8),
    dark: pbr('#141626', 0.5, 0.2),
    can1: pbr('#ff5238', 0.3, 0.2),
    can2: pbr('#ffe24d', 0.3, 0.2),
    can3: pbr('#35e078', 0.3, 0.2),
  }), []);
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow material={mat.body}>
        <boxGeometry args={[0.96, 2.0, 0.72]} />
      </mesh>
      <mesh position={[-0.08, 1.80, 0.37]} material={mat.top}>
        <boxGeometry args={[0.72, 0.20, 0.03]} />
      </mesh>
      <mesh position={[-0.12, 1.12, 0.37]} material={mat.glass}>
        <boxGeometry args={[0.56, 1.0, 0.03]} />
      </mesh>
      {[0.82, 1.06, 1.30].map((ry2, row) =>
        [-0.28, -0.14, 0.0].map((cx, col) => (
          <mesh
            key={`${row}_${col}`}
            position={[cx, ry2, 0.39]}
            material={(row + col) % 3 === 0 ? mat.can1 : (row + col) % 3 === 1 ? mat.can2 : mat.can3}
          >
            <cylinderGeometry args={[0.04, 0.04, 0.12, 8]} />
          </mesh>
        ))
      )}
      <mesh position={[0.30, 1.15, 0.37]} material={mat.dark}>
        <boxGeometry args={[0.16, 0.45, 0.04]} />
      </mesh>
      <mesh position={[-0.10, 0.36, 0.37]} material={mat.dark}>
        <boxGeometry args={[0.58, 0.24, 0.04]} />
      </mesh>
    </group>
  );
};

/** Bicicleta apoyada contra la pared (elemento real olvidado ahi) */
export const ParkedBike: React.FC<{pos: [number, number, number]; ry?: number; color?: string}> = ({
  pos,
  ry = 0.25,
  color = '#ff5a45',
}) => {
  const mat = useMemo(() => ({
    frame: pbr(color, 0.35, 0.5),
    tire: pbr('#1c1c24', 0.85, 0.05),
    chrome: pbr('#d6dff5', 0.2, 0.85),
    seat: pbr('#2d1f1d', 0.7, 0.05),
  }), [color]);
  return (
    <group position={pos} rotation={[0.12, ry, 0]}>
      {[-0.42, 0.42].map((wx, i) => (
        <mesh key={i} position={[wx, 0.32, 0]} material={mat.tire}>
          <torusGeometry args={[0.28, 0.045, 8, 18]} />
        </mesh>
      ))}
      <mesh position={[0, 0.46, 0]} rotation={[0, 0, -0.1]} material={mat.frame}>
        <boxGeometry args={[0.72, 0.055, 0.05]} />
      </mesh>
      <mesh position={[-0.24, 0.48, 0]} rotation={[0, 0, -0.35]} material={mat.frame}>
        <cylinderGeometry args={[0.025, 0.025, 0.55, 8]} />
      </mesh>
      <mesh position={[0.30, 0.56, 0]} rotation={[0, 0, 0.25]} material={mat.chrome}>
        <cylinderGeometry args={[0.025, 0.025, 0.62, 8]} />
      </mesh>
      <mesh position={[0.24, 0.84, 0]} material={mat.chrome}>
        <boxGeometry args={[0.06, 0.05, 0.44]} />
      </mesh>
      <mesh position={[-0.30, 0.73, 0]} material={mat.seat}>
        <boxGeometry args={[0.18, 0.06, 0.12]} />
      </mesh>
    </group>
  );
};

/** Bote de basura + cajas apiladas + cono de seguridad */
export const StreetClutter: React.FC<{pos: [number, number, number]; withCone?: boolean}> = ({
  pos,
  withCone = true,
}) => {
  const mat = useMemo(() => ({
    bin: pbr('#33405e', 0.55, 0.45),
    bag: pbr('#1a1b24', 0.4, 0.1),
    box: pbr('#b88753', 0.85, 0.02),
    tape: pbr('#e8d5b0', 0.6, 0.05),
    cone: pbr('#ff6a26', 0.5, 0.05, '#ff4800', 0.15),
    white: pbr('#f5f7ff', 0.45, 0.05),
  }), []);
  return (
    <group position={pos}>
      {/* Bote de basura con bolsa sobresaliendo */}
      <mesh position={[0, 0.36, 0]} castShadow material={mat.bin}>
        <cylinderGeometry args={[0.24, 0.20, 0.72, 12]} />
      </mesh>
      <mesh position={[0, 0.74, 0]} material={mat.bag}>
        <sphereGeometry args={[0.22, 10, 10]} />
      </mesh>
      {/* Dos cajas de carton abandonadas al lado */}
      <group position={[0.45, 0, -0.05]} rotation={[0, 0.22, 0]}>
        <mesh position={[0, 0.18, 0]} castShadow material={mat.box}>
          <boxGeometry args={[0.40, 0.36, 0.36]} />
        </mesh>
        <mesh position={[0, 0.365, 0]} material={mat.tape}>
          <boxGeometry args={[0.41, 0.02, 0.06]} />
        </mesh>
        <mesh position={[0.04, 0.48, 0.02]} rotation={[0, -0.35, 0]} castShadow material={mat.box}>
          <boxGeometry args={[0.30, 0.24, 0.28]} />
        </mesh>
      </group>
      {/* Cono vial naranja */}
      {withCone && (
        <group position={[-0.45, 0, 0.15]}>
          <mesh position={[0, 0.03, 0]} material={mat.cone}>
            <boxGeometry args={[0.28, 0.06, 0.28]} />
          </mesh>
          <mesh position={[0, 0.26, 0]} castShadow material={mat.cone}>
            <coneGeometry args={[0.11, 0.44, 12]} />
          </mesh>
          <mesh position={[0, 0.28, 0]} material={mat.white}>
            <cylinderGeometry args={[0.068, 0.082, 0.09, 12]} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** Unidad de Aire Acondicionado + tuberias en fachada */
export const WallAcAndPipes: React.FC<{pos: [number, number, number]}> = ({pos}) => {
  const mat = useMemo(() => ({
    case: pbr('#c5cbd9', 0.6, 0.25),
    fan: pbr('#232638', 0.5, 0.4),
    pipe: pbr('#8a96b3', 0.32, 0.72),
  }), []);
  return (
    <group position={pos}>
      <mesh position={[0, 0, 0]} castShadow material={mat.case}>
        <boxGeometry args={[0.78, 0.52, 0.34]} />
      </mesh>
      <mesh position={[-0.12, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]} material={mat.fan}>
        <cylinderGeometry args={[0.19, 0.19, 0.03, 16]} />
      </mesh>
      <mesh position={[0.52, -0.45, -0.05]} material={mat.pipe}>
        <cylinderGeometry args={[0.035, 0.035, 2.6, 10]} />
      </mesh>
      <mesh position={[0.64, -0.45, -0.05]} material={mat.pipe}>
        <cylinderGeometry args={[0.025, 0.025, 2.6, 10]} />
      </mesh>
    </group>
  );
};

/** Planta en maceta con hojas 3D */
export const PottedPlant: React.FC<{pos: [number, number, number]; scale?: number}> = ({pos, scale = 1}) => {
  const mat = useMemo(() => ({
    pot: pbr('#c4653d', 0.75, 0.04),
    leaf: pbr('#2ba866', 0.55, 0.04),
    leaf2: pbr('#3ed17f', 0.55, 0.04),
  }), []);
  return (
    <group position={pos} scale={scale}>
      <mesh position={[0, 0.22, 0]} castShadow material={mat.pot}>
        <cylinderGeometry args={[0.22, 0.16, 0.44, 12]} />
      </mesh>
      {[-0.6, -0.2, 0.2, 0.6, 1.1, -1.1].map((ang, i) => (
        <mesh
          key={i}
          position={[Math.sin(ang) * 0.14, 0.62 + (i % 2) * 0.12, Math.cos(ang) * 0.12]}
          rotation={[0.45 * Math.cos(ang), ang, -0.45 * Math.sin(ang)]}
          material={i % 2 === 0 ? mat.leaf : mat.leaf2}
        >
          <boxGeometry args={[0.14, 0.44, 0.04]} />
        </mesh>
      ))}
    </group>
  );
};

/** Botellon dispensador de agua + taza */
export const WaterCooler: React.FC<{pos: [number, number, number]}> = ({pos}) => {
  const mat = useMemo(() => ({
    body: pbr('#eef2fa', 0.45, 0.15),
    jug: pbr('#4cd2ff', 0.2, 0.1, '#00a8e8', 0.22),
    tap: pbr('#ff4466', 0.4, 0.2),
  }), []);
  return (
    <group position={pos}>
      <mesh position={[0, 0.52, 0]} castShadow material={mat.body}>
        <boxGeometry args={[0.40, 1.04, 0.38]} />
      </mesh>
      <mesh position={[0, 1.26, 0]} material={mat.jug}>
        <cylinderGeometry args={[0.15, 0.16, 0.42, 14]} />
      </mesh>
      <mesh position={[0, 0.80, 0.20]} material={mat.tap}>
        <boxGeometry args={[0.18, 0.06, 0.05]} />
      </mesh>
    </group>
  );
};

/** Vaso de cafe olvidado + laptop / papeles para escritorios reales */
export const CoffeeAndPapers: React.FC<{pos: [number, number, number]; hasLaptop?: boolean}> = ({
  pos,
  hasLaptop = true,
}) => {
  const mat = useMemo(() => ({
    cup: pbr('#f7f2e8', 0.45, 0.05),
    lid: pbr('#352a2e', 0.5, 0.05),
    paper: pbr('#ffffff', 0.8, 0.0),
    lap: pbr('#2a2f45', 0.35, 0.6),
    scr: pbr('#ff5277', 0.2, 0.1, '#ff5277', 0.55),
  }), []);
  return (
    <group position={pos}>
      {/* Taza de cafe olvidada */}
      <mesh position={[-0.22, 0.07, 0.08]} material={mat.cup}>
        <cylinderGeometry args={[0.045, 0.036, 0.14, 10]} />
      </mesh>
      <mesh position={[-0.22, 0.145, 0.08]} material={mat.lid}>
        <cylinderGeometry args={[0.049, 0.049, 0.02, 10]} />
      </mesh>
      {/* Pilas de hojas desordenadas */}
      <mesh position={[0.06, 0.02, 0.10]} rotation={[0, 0.22, 0]} material={mat.paper}>
        <boxGeometry args={[0.22, 0.03, 0.28]} />
      </mesh>
      <mesh position={[0.08, 0.045, 0.09]} rotation={[0, -0.18, 0]} material={mat.paper}>
        <boxGeometry args={[0.21, 0.02, 0.27]} />
      </mesh>
      {hasLaptop && (
        <group position={[-0.55, 0, -0.05]} rotation={[0, 0.25, 0]}>
          <mesh position={[0, 0.015, 0]} material={mat.lap}>
            <boxGeometry args={[0.38, 0.025, 0.26]} />
          </mesh>
          <mesh position={[0, 0.14, -0.12]} rotation={[-0.25, 0, 0]} material={mat.lap}>
            <boxGeometry args={[0.38, 0.25, 0.02]} />
          </mesh>
          <mesh position={[0, 0.14, -0.108]} rotation={[-0.25, 0, 0]} material={mat.scr}>
            <planeGeometry args={[0.34, 0.21]} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** Lampara colgante Edison calida */
export const HangingLamp: React.FC<{pos: [number, number, number]; shadeColor?: string}> = ({
  pos,
  shadeColor = '#ffaa44',
}) => {
  const mat = useMemo(() => ({
    cord: pbr('#1c1824', 0.8, 0.1),
    shade: pbr('#2a2033', 0.4, 0.6),
    bulb: pbr(shadeColor, 0.2, 0.1, shadeColor, 1.3),
  }), [shadeColor]);
  return (
    <group position={pos}>
      <mesh position={[0, 0.6, 0]} material={mat.cord}>
        <cylinderGeometry args={[0.012, 0.012, 1.2, 6]} />
      </mesh>
      <mesh position={[0, 0.02, 0]} material={mat.shade}>
        <coneGeometry args={[0.20, 0.16, 14]} />
      </mesh>
      <mesh position={[0, -0.04, 0]} layers={NOINK} material={mat.bulb}>
        <sphereGeometry args={[0.065, 10, 10]} />
      </mesh>
    </group>
  );
};

/** Taburete de bar de terciopelo con aro cromado */
export const BarStool: React.FC<{pos: [number, number, number]}> = ({pos}) => {
  const mat = useMemo(() => ({
    chrome: pbr('#d6e0f5', 0.2, 0.85),
    cushion: pbr('#d92954', 0.65, 0.05),
  }), []);
  return (
    <group position={pos}>
      <mesh position={[0, 0.02, 0]} material={mat.chrome}>
        <cylinderGeometry args={[0.18, 0.20, 0.04, 14]} />
      </mesh>
      <mesh position={[0, 0.30, 0]} material={mat.chrome}>
        <cylinderGeometry args={[0.03, 0.03, 0.56, 10]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat.chrome}>
        <torusGeometry args={[0.14, 0.015, 6, 16]} />
      </mesh>
      <mesh position={[0, 0.60, 0]} castShadow material={mat.cushion}>
        <cylinderGeometry args={[0.19, 0.19, 0.10, 16]} />
      </mesh>
    </group>
  );
};

/** Palmera urbana / VIP en maceta dorada */
export const VipPalm: React.FC<{pos: [number, number, number]}> = ({pos}) => {
  const mat = useMemo(() => ({
    pot: pbr('#ffe066', 0.3, 0.65),
    trunk: pbr('#6e4830', 0.85, 0.02),
    frond: pbr('#27b86a', 0.55, 0.05),
  }), []);
  return (
    <group position={pos}>
      <mesh position={[0, 0.30, 0]} castShadow material={mat.pot}>
        <cylinderGeometry args={[0.32, 0.24, 0.60, 8]} />
      </mesh>
      <mesh position={[0, 1.25, 0]} castShadow material={mat.trunk}>
        <cylinderGeometry args={[0.09, 0.13, 1.5, 8]} />
      </mesh>
      {[0, 1.05, 2.1, 3.14, 4.18, 5.23].map((a, i) => (
        <mesh
          key={i}
          position={[Math.cos(a) * 0.42, 2.02, Math.sin(a) * 0.42]}
          rotation={[Math.sin(a) * 0.45, a, -Math.cos(a) * 0.45]}
          material={mat.frond}
        >
          <boxGeometry args={[0.85, 0.06, 0.22]} />
        </mesh>
      ))}
    </group>
  );
};
