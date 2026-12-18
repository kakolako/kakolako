// The cast, in the locked look (one body plan, costume changes only). US Army, Greenland, about 1960; the Arctic kit (arctic.ts).
// Hero marker: the soldier's red knitted scarf. Nobody else wears red.
import { CharSpec } from './draw';

const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const RED = '#C8262E';

// "you": a young soldier, M-1951 parka (olive), wind trousers, white vapour-barrier boots, an olive wool watch cap, the red scarf
export const SOLDIER: CharSpec = {
  ...BASE, outfit: 'parka', coat: '#5E6B3A', trousers: '#4E5634', accent: RED, scarf: RED,
  headShape: 'bean', headTilt: 0.04, bodyShape: 'barrel', hat: 'watchcap', hatCol: '#4A5232', hairStyle: 'side', hairCol: '#5A3E26',
};
export const SOLDIER_HOOD: CharSpec = { ...SOLDIER, hat: 'parkahood', hatCol: '#5A6638' };
// the sergeant: a heavier man, pile cap with the earflaps tied up, three chevrons, a mustache
export const SERGEANT: CharSpec = {
  ...BASE, outfit: 'parka', coat: '#4E5A30', trousers: '#46502C', accent: '#4E5A30', stripes: 3,
  headShape: 'squircle', headTilt: -0.05, bodyShape: 'stout', hat: 'pile', hatCol: '#4A5230', mustache: true, jowls: true,
};
export const SERGEANT_HOOD: CharSpec = { ...SERGEANT, hat: 'parkahood', hatCol: '#4E5A30' };
// the engineer: a white lab coat over his wool shirt and tie, horn-rim glasses, side-parted hair
export const ENGINEER: CharSpec = {
  ...BASE, outfit: 'labcoat', coat: '#EDE8DC', trousers: '#5A5A48', accent: '#6A6A4A',
  headShape: 'egg', headTilt: 0.06, bodyShape: 'bell', hairStyle: 'side', hairCol: '#2E2218', glasses: true,
};
// the reactor technician: grey coveralls, a navy watch cap, the yellow film badge
export const TECH: CharSpec = {
  ...BASE, outfit: 'coverall', coat: '#8A8E90', trousers: '#7E8284', accent: '#8A8E90',
  headShape: 'round', headTilt: -0.03, bodyShape: 'bean', hat: 'watchcap', hatCol: '#2A3A5A',
};
// other men in the trench: the same parka, recoloured, no red
export const MAN2: CharSpec = { ...SOLDIER, coat: '#6A6E44', scarf: '#3A4A6A', accent: '#3A4A6A', headShape: 'round', headTilt: -0.04, hat: 'pile', hatCol: '#545A36', hairStyle: undefined };
export const MAN2_HOOD: CharSpec = { ...MAN2, hat: 'parkahood', hatCol: '#62683E' };
