// Identidad visual Bosque Mistico -> B&W "The Mentalist" Edit para 06_bruja_mentalista
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';

export const NO_GROCERY_LAMPS = true;

export const TOD: [number, Tod][] = [[0, 'workshop']];
export const INTERIOR = null;

export const CUSTOM_BG = (f: number, _rt: number) => {
  if (f >= SHOT_START.mentalista) return '#121214';
  if (f >= SHOT_START.abuelo) return '#0f1324';
  return '#0b101d';
};

export const CUSTOM_FOG = (f: number, _rt: number) => {
  if (f >= SHOT_START.mentalista) return {color: '#18181c', near: 18, far: 72};
  return {color: '#11192b', near: 16, far: 68};
};

export const CUSTOM_CHAR_TINT = (f: number) => {
  if (f >= SHOT_START.mentalista) return '#f2f2f2';
  return '#fff8f0';
};

export const CUSTOM_FILTER = (f: number, _rt: number) => {
  if (f >= SHOT_START.mentalista) {
    return 'grayscale(100%) contrast(1.42) brightness(0.97)';
  }
  return null;
};

export const CAPTION_STYLE = {
  uppercase: true,
  color: '#ffffff',
  accentColor: '#ffe24d',
  dangerColor: '#ff4769',
  strokeColor: '#0e0818',
  glow: '0 6px 0 #0e0818, 0 0 22px rgba(124, 242, 82, 0.35)',
  fontSize: 78,
  topRatio: 0.703,
};

export function interiorAt(f: number, rt: number) {
  const isMentalist = f >= SHOT_START.mentalista;
  if (isMentalist) {
    return {
      centre: [40.0, 0] as [number, number],
      pool: [40.0, 1.35, 0] as [number, number, number],
      lampPos: [41.6, 3.4, 2.4] as [number, number, number],
      lampPtPos: [40.2, 1.8, 0.9] as [number, number, number],
      coolPos: [38.0, 2.8, -1.4] as [number, number, number],
      sun: 0.42,
      sky: 0.56,
      amb: 0.64,
      rim: 0.95,
      lamp: 28,
      lampPt: 3.0,
      lampDist: 12.0,
      lampPtDist: 7.5,
      cool: 14,
      coolDist: 12.0,
      angle: 0.96,
      lampColor: '#ffffff',
      coolColor: '#c2cce0',
    };
  }

  const cauldronPulse = 0.85 + 0.15 * Math.sin(rt * 5.5);
  return {
    centre: [0, 0] as [number, number],
    pool: [-1.45, 0.9, -1.1] as [number, number, number],
    lampPos: [-1.5, 2.8, -0.9] as [number, number, number],
    lampPtPos: [0.8, 2.6, 1.4] as [number, number, number],
    coolPos: [2.2, 3.2, -1.8] as [number, number, number],
    sun: 0.38,
    sky: 0.46,
    amb: 0.46,
    rim: 0.56,
    lamp: 18 * cauldronPulse,
    lampPt: 2.2,
    lampDist: 11.0,
    lampPtDist: 7.5,
    cool: 11,
    coolDist: 11.0,
    angle: 0.96,
    lampColor: '#6bf255',
    coolColor: '#4c7cff',
  };
}

export const MOOD = (_f: number) => 0.0;
