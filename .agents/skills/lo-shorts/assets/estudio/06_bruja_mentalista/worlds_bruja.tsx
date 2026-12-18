// Escenario 3D rico y detallado: Claro del Bosque Embrujado, Caldero, Ruinas de Piedra, Carreta, Mesa de Pociones y Espada 3D
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {NOINK} from '../../engine/look/ink';
import {makeBrickTex, pbr, prepTex} from '../05_cajero_zorro/props_realismo';

export type BrujaAnim = {
  rt: number;
  cauldronGlow: number;
  swordHolder: 'guerrero' | 'abuelo';
  swordPos: [number, number, number];
  swordRot: [number, number, number];
  isMentalist: boolean;
};

function makeForestFloorTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const g = c.getContext('2d')!;
  g.fillStyle = '#253124';
  g.fillRect(0, 0, 1024, 1024);

  // Subtle dirt path & mossy stone patches (anti-plastic matte finish)
  for (let i = 0; i < 420; i++) {
    const x = ((i * 197) % 1024);
    const y = ((i * 313) % 1024);
    const r = 12 + (i % 34);
    g.fillStyle = i % 3 === 0 ? 'rgba(54, 45, 34, 0.34)' : i % 2 === 0 ? 'rgba(42, 62, 36, 0.32)' : 'rgba(28, 38, 28, 0.35)';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  // Fine grass blades & pebbles
  for (let i = 0; i < 900; i++) {
    const x = (i * 139) % 1024;
    const y = (i * 251) % 1024;
    g.fillStyle = i % 4 === 0 ? 'rgba(84, 108, 62, 0.25)' : 'rgba(18, 24, 18, 0.28)';
    g.fillRect(x, y, 3, 7);
  }
  return prepTex(c, 5, 5);
}

function makeWoodTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#4e3524';
  g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    g.fillStyle = (y / 64) % 2 === 0 ? '#5a3e2b' : '#462f20';
    g.fillRect(0, y, 512, 61);
    g.fillStyle = '#2b1b12';
    g.fillRect(0, y + 61, 512, 3);
    for (let k = 0; k < 12; k++) {
      g.fillStyle = 'rgba(25, 14, 8, 0.16)';
      g.fillRect((k * 43 + y) % 512, y + 8 + (k % 5) * 9, 46, 2);
    }
  }
  return prepTex(c, 2, 2);
}

export const Broadsword3D: React.FC<{
  pos: [number, number, number];
  rot: [number, number, number];
}> = ({pos, rot}) => {
  const mat = useMemo(() => ({
    blade: pbr('#d8e2ec', 0.22, 0.88),
    edge: pbr('#f4f9ff', 0.14, 0.92),
    guard: pbr('#d4a43b', 0.30, 0.82),
    grip: pbr('#5c241b', 0.78, 0.08),
  }), []);

  return (
    <group position={pos} rotation={rot}>
      {/* Pommel & grip */}
      <mesh position={[0, -0.14, 0]} castShadow material={mat.guard}>
        <sphereGeometry args={[0.042, 12, 12]} />
      </mesh>
      <mesh position={[0, -0.05, 0]} castShadow material={mat.grip}>
        <cylinderGeometry args={[0.024, 0.026, 0.18, 10]} />
      </mesh>
      {/* Crossguard */}
      <mesh position={[0, 0.05, 0]} castShadow material={mat.guard}>
        <boxGeometry args={[0.26, 0.036, 0.045]} />
      </mesh>
      {/* Steel blade */}
      <mesh position={[0, 0.44, 0]} castShadow material={mat.blade}>
        <boxGeometry args={[0.068, 0.76, 0.018]} />
      </mesh>
      <mesh position={[0, 0.44, 0]} material={mat.edge}>
        <boxGeometry args={[0.016, 0.74, 0.024]} />
      </mesh>
      {/* Tip */}
      <mesh position={[0, 0.82, 0]} rotation={[0, 0, Math.PI / 4]} castShadow material={mat.blade}>
        <boxGeometry args={[0.048, 0.048, 0.018]} />
      </mesh>
    </group>
  );
};

export const BrujaWorld: React.FC<{anim: BrujaAnim}> = ({anim}) => {
  const mat = useMemo(() => {
    const floorTex = makeForestFloorTex();
    const stoneTex = makeBrickTex('#3a3e4d', '#2b2f3d', '#1c1f29', 4, 2);
    const woodTex = makeWoodTex();
    return {
      floor: new THREE.MeshStandardMaterial({map: floorTex, roughness: 0.95, metalness: 0.02}),
      stone: pbr('#4a4f5e', 0.88, 0.06, undefined, 0, stoneTex),
      moss: pbr('#2d4d2c', 0.92, 0.02),
      wood: pbr('#5c3d28', 0.82, 0.04, undefined, 0, woodTex),
      iron: pbr('#20232b', 0.42, 0.78),
      cauldronLiquid: pbr('#52e848', 0.18, 0.05, '#5dff4d', 1.45),
      fireEmber: pbr('#ff5a1f', 0.35, 0.05, '#ff6d1f', 1.65),
      bark: pbr('#3b2a20', 0.94, 0.02),
      foliage: pbr('#1c3324', 0.88, 0.02),
      potionRed: pbr('#e63956', 0.15, 0.1, '#ff3355', 0.75),
      potionBlue: pbr('#33b5ff', 0.15, 0.1, '#33ccff', 0.75),
      parchment: pbr('#dfd0a8', 0.85, 0.02),
      lanternGlow: pbr('#ffd166', 0.2, 0.05, '#ffba3b', 1.8),
      goldCoin: pbr('#f5c542', 0.28, 0.85),
    };
  }, []);

  const t = anim.rt;
  const bubble1 = ((t * 1.4) % 1);
  const bubble2 = ((t * 1.4 + 0.45) % 1);
  const bubble3 = ((t * 1.4 + 0.78) % 1);

  return (
    <group>
      {/* Forest clearing ground */}
      <mesh position={[0, -0.01, -1.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat.floor}>
        <planeGeometry args={[28, 24]} />
      </mesh>

      {/* Mossy stone circle under clearing */}
      <mesh position={[-0.2, 0.005, -0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat.stone}>
        <ringGeometry args={[1.65, 2.15, 24]} />
      </mesh>

      {/* Back stone ruins & archway */}
      <group position={[0, 0, -4.35]}>
        <mesh position={[0, 2.2, 0]} receiveShadow castShadow material={mat.stone}>
          <boxGeometry args={[9.6, 4.4, 1.4]} />
        </mesh>
        {/* Stone pillars */}
        {[-3.2, -1.3, 1.3, 3.2].map((px, i) => (
          <mesh key={i} position={[px, 2.1, 0.75]} castShadow material={mat.stone}>
            <boxGeometry args={[0.62, 4.2, 0.55]} />
          </mesh>
        ))}
        {/* Ruin arch lintel */}
        <mesh position={[0, 3.65, 0.78]} castShadow material={mat.stone}>
          <boxGeometry args={[3.4, 0.55, 0.65]} />
        </mesh>
        {/* Moss strips */}
        <mesh position={[-1.9, 1.2, 0.74]} material={mat.moss}>
          <boxGeometry args={[1.2, 0.35, 0.14]} />
        </mesh>
        <mesh position={[2.1, 2.4, 0.74]} material={mat.moss}>
          <boxGeometry args={[1.1, 0.30, 0.14]} />
        </mesh>
      </group>

      {/* Bubbling Witch Cauldron at [-1.65, 0, -1.25] */}
      <group position={[-1.65, 0, -1.25]}>
        {/* Firewood logs & embers */}
        {[0, 1.05, 2.1].map((ang, i) => (
          <mesh key={i} position={[Math.cos(ang) * 0.24, 0.07, Math.sin(ang) * 0.24]} rotation={[0, ang, Math.PI / 2]} material={mat.bark}>
            <cylinderGeometry args={[0.045, 0.05, 0.52, 8]} />
          </mesh>
        ))}
        <mesh position={[0, 0.09, 0]} layers={NOINK} material={mat.fireEmber}>
          <sphereGeometry args={[0.20, 10, 8]} />
        </mesh>
        {/* Iron cauldron body */}
        <mesh position={[0, 0.48, 0]} castShadow material={mat.iron}>
          <sphereGeometry args={[0.42, 18, 14]} />
        </mesh>
        <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow material={mat.iron}>
          <torusGeometry args={[0.31, 0.045, 8, 18]} />
        </mesh>
        {/* Glowing green brew */}
        <mesh position={[0, 0.77, 0]} rotation={[-Math.PI / 2, 0, 0]} layers={NOINK} material={mat.cauldronLiquid}>
          <circleGeometry args={[0.29, 18]} />
        </mesh>
        {/* Rising magic bubbles */}
        {!anim.isMentalist && (
          <>
            <mesh position={[-0.1, 0.82 + bubble1 * 0.55, 0.06]} layers={NOINK} material={mat.cauldronLiquid}>
              <sphereGeometry args={[0.045 * (1 - bubble1 * 0.4), 8, 8]} />
            </mesh>
            <mesh position={[0.12, 0.82 + bubble2 * 0.65, -0.05]} layers={NOINK} material={mat.cauldronLiquid}>
              <sphereGeometry args={[0.038 * (1 - bubble2 * 0.4), 8, 8]} />
            </mesh>
            <mesh position={[0.02, 0.82 + bubble3 * 0.48, 0.11]} layers={NOINK} material={mat.cauldronLiquid}>
              <sphereGeometry args={[0.032 * (1 - bubble3 * 0.4), 8, 8]} />
            </mesh>
          </>
        )}
      </group>

      {/* Witch Potion Table with bottles & scrolls at [-2.18, 0, -2.45] */}
      <group position={[-2.18, 0, -2.45]}>
        <mesh position={[0, 0.76, 0]} castShadow material={mat.wood}>
          <boxGeometry args={[0.92, 0.08, 0.68]} />
        </mesh>
        {[[-0.38, -0.26], [0.38, -0.26], [-0.38, 0.26], [0.38, 0.26]].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.37, lz]} castShadow material={mat.wood}>
            <boxGeometry args={[0.08, 0.74, 0.08]} />
          </mesh>
        ))}
        {/* Potions & scroll */}
        <mesh position={[-0.22, 0.90, 0.08]} material={mat.potionRed}>
          <cylinderGeometry args={[0.045, 0.065, 0.20, 10]} />
        </mesh>
        <mesh position={[0.05, 0.88, -0.10]} material={mat.potionBlue}>
          <cylinderGeometry args={[0.04, 0.055, 0.16, 10]} />
        </mesh>
        <mesh position={[0.24, 0.82, 0.12]} rotation={[0, 0.4, Math.PI / 2]} material={mat.parchment}>
          <cylinderGeometry args={[0.032, 0.032, 0.28, 10]} />
        </mesh>
      </group>

      {/* Lantern Post at [-3.02, 0, -2.35] */}
      <group position={[-3.02, 0, -2.35]}>
        <mesh position={[0, 1.15, 0]} castShadow material={mat.wood}>
          <boxGeometry args={[0.14, 2.3, 0.14]} />
        </mesh>
        <mesh position={[0.22, 2.15, 0]} castShadow material={mat.wood}>
          <boxGeometry args={[0.52, 0.10, 0.10]} />
        </mesh>
        <mesh position={[0.40, 1.94, 0]} layers={NOINK} material={mat.lanternGlow}>
          <boxGeometry args={[0.16, 0.22, 0.16]} />
        </mesh>
      </group>

      {/* Medieval Wooden Cart & Barrels at [3.05, 0, -2.50] */}
      <group position={[3.05, 0, -2.50]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.58, 0]} castShadow material={mat.wood}>
          <boxGeometry args={[1.45, 0.36, 0.95]} />
        </mesh>
        {/* Wheels */}
        {[-0.58, 0.58].map((wx, i) => (
          <mesh key={i} position={[wx, 0.34, 0.52]} rotation={[0, 0, 0]} castShadow material={mat.wood}>
            <cylinderGeometry args={[0.34, 0.34, 0.08, 16]} />
          </mesh>
        ))}
        {/* Barrel & crate on ground */}
        <mesh position={[-0.95, 0.36, 0.35]} castShadow material={mat.wood}>
          <cylinderGeometry args={[0.26, 0.24, 0.72, 12]} />
        </mesh>
        <mesh position={[-0.95, 0.74, 0.35]} material={mat.goldCoin}>
          <cylinderGeometry args={[0.16, 0.16, 0.04, 12]} />
        </mesh>
      </group>

      {/* Gnarled Dark Forest Trees framing left & right */}
      {[[-3.4, -2.4, 1.0], [2.9, -2.25, 0.95], [-4.2, 0.3, 1.15], [4.1, 0.1, 1.1]].map(([tx, tz, sc], i) => (
        <group key={i} position={[tx, 0, tz]} scale={sc}>
          <mesh position={[0, 1.8, 0]} castShadow material={mat.bark}>
            <cylinderGeometry args={[0.22, 0.36, 3.6, 10]} />
          </mesh>
          <mesh position={[0, 3.8, 0]} castShadow material={mat.foliage}>
            <dodecahedronGeometry args={[1.25, 1]} />
          </mesh>
          <mesh position={[0.55, 3.3, 0.3]} castShadow material={mat.foliage}>
            <dodecahedronGeometry args={[0.85, 1]} />
          </mesh>
        </group>
      ))}

      {/* Physical 3D Broadsword (transfers from Guerrero to Abuelo!) */}
      <Broadsword3D pos={anim.swordPos} rot={anim.swordRot} />

      {/* Dedicated B&W "The Mentalist" Studio Stage at X=40 (Venetian blinds, CBI glass doorway, desk, sofa) */}
      <group position={[40, 0, 0]}>
        <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat.stone}>
          <planeGeometry args={[14, 12]} />
        </mesh>
        {/* Back noir wall */}
        <mesh position={[0, 2.25, -2.55]} receiveShadow castShadow material={mat.stone}>
          <boxGeometry args={[7.2, 4.5, 0.4]} />
        </mesh>
        {/* Bright Venetian blinds window on left */}
        <mesh position={[-1.4, 1.85, -2.30]} layers={NOINK} material={mat.parchment}>
          <planeGeometry args={[1.9, 2.3]} />
        </mesh>
        {Array.from({length: 11}).map((_, i) => (
          <mesh key={i} position={[-1.4, 0.85 + i * 0.20, -2.26]} material={mat.iron}>
            <boxGeometry args={[1.92, 0.045, 0.04]} />
          </mesh>
        ))}
        {/* CBI glass doorway frame & office files on right */}
        <mesh position={[1.45, 1.85, -2.28]} material={mat.iron}>
          <boxGeometry args={[0.10, 3.7, 0.12]} />
        </mesh>
        <mesh position={[2.25, 0.45, -2.22]} castShadow material={mat.wood}>
          <boxGeometry args={[1.2, 0.9, 0.55]} />
        </mesh>
        <mesh position={[2.15, 1.00, -2.18]} material={mat.parchment}>
          <boxGeometry args={[0.35, 0.22, 0.28]} />
        </mesh>
      </group>
    </group>
  );
};
