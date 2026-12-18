// Mascota propia del canal: EL ZORRO animado (2D-en-3D de alta nitidez con pañuelo rojo, gafas oscuras y props en el hocico)
import React, {useEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {NOINK} from '../../engine/look/ink';

export type FoxExpr = 'happy_play' | 'mischief' | 'starry_awe' | 'shock' | 'proud_cute' | 'wink';
export type FoxMode = 'trot' | 'run' | 'hop' | 'sit' | 'skid';
export type FoxCarry = 'none' | 'bill' | 'card' | 'mic';

export type FoxState = {
  p: [number, number, number];
  facing?: number; // +1 derecha, -1 izquierda
  mode?: FoxMode;
  expr?: FoxExpr;
  shades?: boolean; // gafas oscuras puestas!
  carry?: FoxCarry;
  scale?: number;
  jumpY?: number;
};

const INK = '#241726';

export const FoxActor: React.FC<{
  state: FoxState;
  rt: number;
  cam: THREE.Vector3;
}> = ({state, rt, cam}) => {
  const {canvas, tex} = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 480;
    c.height = 460;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    return {canvas: c, tex: t};
  }, []);

  useEffect(() => () => { tex.dispose(); }, [tex]);

  const meshRef = useRef<THREE.Mesh>(null);

  const facing = state.facing ?? 1;
  const mode = state.mode ?? 'trot';
  const expr = state.expr ?? 'happy_play';
  const shades = !!state.shades;
  const carry = state.carry ?? 'none';
  const sc = state.scale ?? 1.0;
  const jy = state.jumpY ?? 0;

  // Renderizado canvas cuadro a cuadro ultra nitido
  const g = canvas.getContext('2d')!;
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.save();
  g.translate(240, 322);
  g.scale(facing, 1);

  const speed = mode === 'run' ? 14 : mode === 'hop' ? 10 : mode === 'trot' ? 7 : 3;
  const bounce = mode === 'sit' ? Math.sin(rt * 3.5) * 2.5 : Math.abs(Math.sin(rt * speed)) * (mode === 'run' ? 15 : 8);
  const sitDrop = mode === 'sit' ? 14 : 0;
  const lean = mode === 'run' ? 0.14 : mode === 'skid' ? -0.18 : Math.sin(rt * speed) * 0.04;
  const tailWag = Math.sin(rt * (mode === 'run' ? 14 : 9)) * 0.34;
  const earTwitch = Math.sin(rt * 11) > 0.9 ? 0.1 : 0;

  g.translate(0, -bounce + sitDrop);
  g.rotate(lean);

  // helper stroke+fill
  const strokeFill = (fill: string | CanvasGradient, lw = 8.5) => {
    g.fillStyle = fill;
    g.fill();
    g.lineWidth = lw;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.strokeStyle = INK;
    g.stroke();
  };

  // --- COLA ESPONJOSA ---
  g.save();
  g.translate(-58, -32);
  g.rotate(-0.42 + tailWag);
  const tGrad = g.createLinearGradient(0, 0, -112, -88);
  tGrad.addColorStop(0.0, '#ff8d2e');
  tGrad.addColorStop(0.55, '#ffb444');
  tGrad.addColorStop(0.68, '#fff7e8');
  tGrad.addColorStop(1.0, '#fff7e8');
  g.beginPath();
  g.moveTo(0, 12);
  g.bezierCurveTo(-52, 20, -108, -22, -118, -74);
  g.bezierCurveTo(-124, -100, -96, -106, -80, -84);
  g.bezierCurveTo(-48, -62, -22, -18, 0, -10);
  g.closePath();
  strokeFill(tGrad, 8.5);
  g.restore();

  // --- PATAS TRASERAS Y DELANTERAS ---
  const phase = rt * speed;
  const legSwing = (off: number) =>
    mode === 'sit' ? 0.0 : mode === 'run' ? Math.sin(phase + off) * 0.65 : Math.sin(phase + off) * 0.36;
  const drawLeg = (x: number, y: number, ang: number, back: boolean) => {
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.beginPath();
    g.moveTo(-12, 0);
    g.quadraticCurveTo(-15, 28, -9, 54);
    g.lineTo(9, 54);
    g.quadraticCurveTo(15, 28, 12, 0);
    g.closePath();
    strokeFill(back ? '#d6681e' : '#ff8c2c', 7.5);
    // Patita negra brillante
    g.beginPath();
    g.ellipse(2, 56, 13, 8.5, 0, 0, Math.PI * 2);
    strokeFill('#34233b', 7.5);
    g.restore();
  };

  drawLeg(-44, -8, legSwing(Math.PI), true);
  drawLeg(30, -8, legSwing(0.2), true);

  // --- CUERPO ---
  g.save();
  const bodyGrad = g.createLinearGradient(0, -84, 0, 16);
  bodyGrad.addColorStop(0, '#ffa13a');
  bodyGrad.addColorStop(1, '#ef7422');
  g.beginPath();
  g.moveTo(-66, -16);
  g.bezierCurveTo(-74, -56, -24, -84, 28, -76);
  g.bezierCurveTo(64, -70, 74, -22, 60, 8);
  g.bezierCurveTo(44, 24, -44, 24, -66, -16);
  g.closePath();
  strokeFill(bodyGrad, 9.0);

  // Pecho crema esponjoso
  g.beginPath();
  g.moveTo(16, -64);
  g.bezierCurveTo(54, -62, 68, -28, 56, 4);
  g.bezierCurveTo(38, 18, 12, 8, 8, -22);
  g.closePath();
  g.fillStyle = '#fff5e4';
  g.fill();
  g.restore();

  // Patas delanteras al frente
  drawLeg(-30, -4, legSwing(0.8), false);
  drawLeg(36, -2, legSwing(Math.PI + 0.35), false);

  // --- PAÑUELO ROJO DEL CANAL AL CUELLO ---
  g.save();
  g.translate(30, -64);
  // Cinta trasera ondeante
  const wave = Math.sin(rt * 11) * 8;
  g.beginPath();
  g.moveTo(-22, -6);
  g.quadraticCurveTo(-56, -14 + wave, -72, 4 + wave);
  g.quadraticCurveTo(-50, 14 + wave, -20, 4);
  g.closePath();
  strokeFill('#e82348', 7.0);
  // Triangulo frontal del panuelo
  g.beginPath();
  g.moveTo(-28, -10);
  g.lineTo(28, -4);
  g.lineTo(12, 34);
  g.lineTo(-10, 28);
  g.closePath();
  strokeFill('#ff2e55', 7.5);
  // Brillo blanco decorativo
  g.beginPath();
  g.arc(6, 12, 4.5, 0, Math.PI * 2);
  g.fillStyle = '#ffe24d';
  g.fill();
  g.restore();

  // --- CABEZA + OREJAS ---
  const headBob = Math.sin(rt * speed + 0.6) * 2.5;
  g.save();
  g.translate(28, -118 + headBob);
  g.rotate(mode === 'skid' ? 0.14 : Math.sin(rt * 4.5) * 0.04);

  const drawEar = (ex: number, ey: number, rot: number, back: boolean) => {
    g.save();
    g.translate(ex, ey);
    g.rotate(rot);
    g.beginPath();
    g.moveTo(-24, 14);
    g.lineTo(-4, -56);
    g.lineTo(24, 14);
    g.closePath();
    strokeFill(back ? '#d8661d' : '#ff942e', 8.5);
    // Oreja interna oscura/crema
    g.beginPath();
    g.moveTo(-12, 6);
    g.lineTo(-2, -38);
    g.lineTo(12, 6);
    g.closePath();
    g.fillStyle = '#43253c';
    g.fill();
    g.beginPath();
    g.moveTo(-7, 6);
    g.lineTo(-1, -22);
    g.lineTo(7, 6);
    g.closePath();
    g.fillStyle = '#ffd7bf';
    g.fill();
    g.restore();
  };

  drawEar(-26, -42, -0.35 - earTwitch, true);
  drawEar(28, -44, 0.24 + earTwitch, false);

  // Forma redondeada kawaii/cartoon de zorro con cachetes amplios
  const headGrad = g.createRadialGradient(-8, -16, 10, 4, 0, 82);
  headGrad.addColorStop(0, '#ffae45');
  headGrad.addColorStop(1, '#f47920');
  g.beginPath();
  g.moveTo(-58, 0);
  g.bezierCurveTo(-60, -56, -12, -72, 22, -62);
  g.bezierCurveTo(64, -50, 78, -6, 80, 12);
  g.bezierCurveTo(80, 34, 48, 52, 0, 52);
  g.bezierCurveTo(-44, 52, -60, 26, -58, 0);
  g.closePath();
  strokeFill(headGrad, 9.0);

  // Mejillas blancas crema inferiores
  g.beginPath();
  g.moveTo(-54, 12);
  g.bezierCurveTo(-30, -2, -4, 18, 22, 10);
  g.bezierCurveTo(48, 2, 74, 4, 78, 16);
  g.bezierCurveTo(72, 40, 42, 49, 0, 49);
  g.bezierCurveTo(-38, 49, -56, 32, -54, 12);
  g.closePath();
  g.fillStyle = '#fff8eb';
  g.fill();

  // Hocico redondeado y nariz brillante
  g.beginPath();
  g.ellipse(76, 8, 13, 10, -0.1, 0, Math.PI * 2);
  strokeFill('#26172a', 5.0);
  g.beginPath();
  g.ellipse(73, 4, 4.5, 2.5, -0.2, 0, Math.PI * 2);
  g.fillStyle = 'rgba(255,255,255,0.65)';
  g.fill();

  // Rubor rosa vibrante en mejilla
  g.beginPath();
  g.ellipse(-10, 20, 12, 6.5, 0, 0, Math.PI * 2);
  g.fillStyle = 'rgba(255, 110, 130, 0.50)';
  g.fill();

  // --- OJOS / EXPRESIONES ---
  const blink = (rt * 1.1) % 3.4 > 3.26;
  const drawEye = (cx: number, cy: number, rx: number, ry: number) => {
    if (blink || (expr === 'wink' && cx > 25)) {
      g.beginPath();
      g.moveTo(cx - rx, cy + 2);
      g.quadraticCurveTo(cx, cy - ry * 0.9, cx + rx, cy + 2);
      g.lineWidth = 6.5;
      g.lineCap = 'round';
      g.strokeStyle = INK;
      g.stroke();
      return;
    }
    if (expr === 'mischief') {
      g.beginPath();
      g.arc(cx, cy + 4, rx, Math.PI * 1.05, Math.PI * 1.95);
      g.lineWidth = 7.0;
      g.lineCap = 'round';
      g.strokeStyle = INK;
      g.stroke();
      return;
    }
    // Esclerotica blanca brillante + pupila cyan-amber
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    strokeFill('#ffffff', 5.5);

    const pR = expr === 'shock' ? rx * 0.36 : rx * 0.62;
    g.beginPath();
    g.arc(cx + 2, cy, pR, 0, Math.PI * 2);
    g.fillStyle = '#1d1226';
    g.fill();

    // Destellos de estrella animados
    g.beginPath();
    g.arc(cx + 4, cy - ry * 0.28, pR * 0.38, 0, Math.PI * 2);
    g.fillStyle = expr === 'starry_awe' ? '#ffe24d' : '#ffffff';
    g.fill();
  };

  if (!shades) {
    drawEye(8, -10, 12, expr === 'shock' ? 16 : 14);
    drawEye(44, -10, 10.5, expr === 'shock' ? 15 : 13);
    // Cejas expresivas
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.strokeStyle = INK;
    g.beginPath();
    if (expr === 'mischief' || expr === 'proud_cute' || expr === 'wink') {
      g.moveTo(-4, -30); g.lineTo(18, -24);
      g.moveTo(36, -24); g.lineTo(54, -30);
    } else if (expr === 'shock') {
      g.moveTo(-4, -34); g.lineTo(16, -38);
      g.moveTo(36, -38); g.lineTo(52, -33);
    } else {
      g.moveTo(-2, -29); g.lineTo(18, -32);
      g.moveTo(36, -31); g.lineTo(52, -28);
    }
    g.stroke();
  } else {
    // --- GAFAS OSCURAS COOL CON REFLEJO NEON ---
    g.save();
    g.beginPath();
    g.roundRect(-8, -27, 36, 26, 7);
    g.roundRect(32, -26, 33, 25, 7);
    g.fillStyle = '#110c22';
    g.fill();
    g.lineWidth = 5.5;
    g.strokeStyle = '#ffd84d';
    g.stroke();
    // Puente y patilla
    g.beginPath();
    g.moveTo(28, -17); g.lineTo(32, -17);
    g.moveTo(-58, -12); g.lineTo(-8, -17);
    g.lineWidth = 6.5;
    g.strokeStyle = '#ffd84d';
    g.stroke();
    // Reflejos diagonales brillantes
    g.strokeStyle = 'rgba(0, 238, 255, 0.85)';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(2, -22); g.lineTo(14, -6);
    g.moveTo(41, -21); g.lineTo(51, -6);
    g.stroke();
    g.restore();
  }

  // Sonrisa :3 o boca abierta
  g.beginPath();
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.strokeStyle = INK;
  if (expr === 'shock') {
    g.ellipse(42, 28, 12, 13, 0, 0, Math.PI * 2);
    g.fillStyle = '#7c1a36';
    g.fill();
    g.stroke();
  } else {
    g.moveTo(24, 25);
    g.quadraticCurveTo(36, 36, 46, 23);
    g.quadraticCurveTo(56, 35, 66, 24);
    g.stroke();
  }

  // --- OBJETO EN EL HOCICO (Pendulo vivo) ---
  if (carry !== 'none') {
    g.save();
    g.translate(64, 24);
    g.rotate(Math.sin(rt * 8) * 0.14);
    if (carry === 'bill') {
      g.beginPath();
      g.roundRect(-4, 0, 56, 30, 5);
      strokeFill('#40e075', 5.5);
      g.save();
      g.translate(24, 22);
      g.scale(facing, 1);
      g.fillStyle = '#125c28';
      g.font = 'bold 20px sans-serif';
      g.textAlign = 'center';
      g.fillText('$', 0, 0);
      g.restore();
    } else if (carry === 'card') {
      g.beginPath();
      g.roundRect(-2, 0, 48, 30, 5);
      strokeFill('#00d4ff', 5.5);
      g.fillStyle = '#ffd84d';
      g.fillRect(6, 8, 12, 9);
    } else if (carry === 'mic') {
      g.beginPath();
      g.roundRect(0, -18, 12, 34, 4);
      strokeFill('#2a2a38', 5);
      g.beginPath();
      g.arc(6, -24, 14, 0, Math.PI * 2);
      strokeFill('#ff3b6b', 5.5);
    }
    g.restore();
  }

  g.restore(); // head
  g.restore(); // root
  tex.needsUpdate = true;

  // Mirar hacia la camara horizontalmente (billboard limpio)
  const dx = cam.x - state.p[0];
  const dz = cam.z - state.p[2];
  const yaw = Math.atan2(dx, dz);

  const wM = 0.96 * sc;
  const hM = 0.92 * sc;

  return (
    <group position={[state.p[0], state.p[1] + jy, state.p[2]]}>
      {/* Sombra suave de contacto */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012 - jy, 0]} layers={NOINK}>
        <circleGeometry args={[0.34 * sc, 24]} />
        <meshBasicMaterial color="#090517" transparent opacity={0.44} depthWrite={false} />
      </mesh>
      <mesh ref={meshRef} rotation={[0, yaw, 0]} position={[0, hM * 0.345, 0]} layers={NOINK}>
        <planeGeometry args={[wM, hM]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.32} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};
