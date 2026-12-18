// Ensamblaje 3D completo + efectos de pantalla para 06_bruja_mentalista
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {BrujaWorld} from './worlds_bruja';
import {FoxActor} from '../05_cajero_zorro/fox_mesh';
import {stage as evalStage, type Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: 'bruja/voice.wav',
  bed: null,
};

export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({st}) => (
  <>
    <BrujaWorld anim={st.brujaAnim} />
  </>
);

export const SetAfter: React.FC<P> = ({st, cam}) => (
  <>
    <FoxActor state={st.fox} rt={st.brujaAnim.rt} cam={cam} />
  </>
);

export const Overlay: React.FC<{f: number; rt: number; width: number; height: number}> = ({f, width, height}) => {
  const st = evalStage(f);
  const kx = width / 1080;
  const ky = height / 1920;

  return (
    <>
      {/* Cinematic B&W Mentalist letterbox bars + contrast vignette */}
      {st.isMentalist && (
        <>
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: Math.round(130 * ky),
              backgroundColor: '#000',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: Math.round(130 * ky),
              backgroundColor: '#000',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background: 'radial-gradient(circle at center, rgba(0,0,0,0) 42%, rgba(0,0,0,0.58) 100%)',
            }}
          />
        </>
      )}

      {/* White impact flash at beat drop */}
      {st.impactFlash > 0.02 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#ffffff',
            opacity: st.impactFlash * 0.85,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Anime/sigma speed lines during Mentalist drop */}
      {st.speedLines && (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.42}}
        >
          {Array.from({length: 16}).map((_, i) => {
            const ang = (i / 16) * Math.PI * 2 + (f % 3) * 0.08;
            const cx = 540 * kx;
            const cy = 880 * ky;
            const r1 = 360 * kx;
            const r2 = 980 * kx;
            return (
              <line
                key={i}
                x1={cx + Math.cos(ang) * r1}
                y1={cy + Math.sin(ang) * r1}
                x2={cx + Math.cos(ang) * r2}
                y2={cy + Math.sin(ang) * r2}
                stroke="#ffffff"
                strokeWidth={3.5 * kx}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      )}
    </>
  );
};
