// The cast. The captain's marker is his yellow oilskin jacket (nobody else wears yellow), a navy cap and white side hair.
// Real people are drawn generically, no likeness; the islanders and the family are invented figures.
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const CAPTAIN: CharSpec = { ...BASE, outfit: 'oilskin', coat: '#F2B92E', trousers: '#2C3A56', accent: '#D89A1E', hat: 'workcap', hatCol: '#23335A', headShape: 'squircle', headTilt: 0.03, bodyShape: 'barrel', hairStyle: 'side', hairCol: '#E4E4E0', mustache: false, boots: true };
export const DAUGHTER: CharSpec = { ...BASE, outfit: 'hoodie', coat: '#C2566A', trousers: '#3A4460', accent: '#A8445A', headShape: 'egg', headTilt: -0.04, bodyShape: 'bean', hairStyle: 'bun', hairCol: '#2A2220' };
export const KID1: CharSpec = { ...BASE, outfit: 'hoodie', coat: '#4A8AC8', trousers: '#4A4A54', accent: '#3A74AC', headShape: 'round', headTilt: 0.04, bodyShape: 'bean', hairStyle: 'forelock', hairCol: '#241E1C' };
export const KID2: CharSpec = { ...BASE, outfit: 'hoodie', coat: '#6AAE6A', trousers: '#5A4A44', accent: '#549454', headShape: 'round', headTilt: -0.05, bodyShape: 'bean', hairStyle: 'curls', hairCol: '#2E2624' };
export const GRANNY: CharSpec = { ...BASE, outfit: 'sweeper', coat: '#8A6A9A', trousers: '#4A4456', accent: '#735685', headShape: 'round', headTilt: -0.06, bodyShape: 'bell', hairStyle: 'bun', hairCol: '#D8D6D0' };
export const FOLK: CharSpec[] = [
  { ...BASE, outfit: 'hoodie', coat: '#B8543E', trousers: '#3A3E4A', accent: '#9A4430', headShape: 'bean', headTilt: 0.03, bodyShape: 'barrel', hairStyle: 'side', hairCol: '#2A2422' },
  { ...BASE, outfit: 'sweeper', coat: '#4A7A8A', trousers: '#34404A', accent: '#3A6674', headShape: 'egg', headTilt: -0.03, bodyShape: 'bean', hairStyle: 'bun', hairCol: '#3A2E2A' },
  { ...BASE, outfit: 'hoodie', coat: '#5A6A9A', trousers: '#2E3240', accent: '#4A5A86', headShape: 'round', headTilt: 0.05, bodyShape: 'stout', hat: 'beanie', hatCol: '#A83E3A', glasses: true },
  { ...BASE, outfit: 'sweeper', coat: '#7A8A5A', trousers: '#44443A', accent: '#66764A', headShape: 'squircle', headTilt: -0.05, bodyShape: 'barrel', hairStyle: 'side', hairCol: '#C8C6C0', mustache: true },
  { ...BASE, outfit: 'hoodie', coat: '#D8D0C0', trousers: '#4A5468', accent: '#BCB4A4', headShape: 'egg', headTilt: 0.04, bodyShape: 'bean', hairStyle: 'bun', hairCol: '#1E1A1A' },
  { ...BASE, outfit: 'hoodie', coat: '#3E8A7A', trousers: '#3A3A44', accent: '#327264', headShape: 'bean', headTilt: -0.04, bodyShape: 'bean', hairStyle: 'forelock', hairCol: '#2A2220' },
  { ...BASE, outfit: 'sweeper', coat: '#A87A9A', trousers: '#44404E', accent: '#8E6482', headShape: 'round', headTilt: 0.06, bodyShape: 'bell', hairStyle: 'curls', hairCol: '#B8B4AE' },
];
