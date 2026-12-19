// The cast, in the locked look (one body plan, costume changes only). Peru, December 1971. All invented, unnamed.
// Hero marker: the girl's bright yellow short dress (an invented colour marker so she reads at any size); nobody else wears yellow.
import { CharSpec } from './draw';

const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const YELLOW = '#F2C21E';

// the girl: a yellow short dress, bare legs, a blond ponytail, glasses are gone (the real girl lost hers)
export const GIRL: CharSpec = {
  ...BASE, outfit: 'worker', coat: YELLOW, trousers: '#F4EBDC', accent: '#E0A810',
  headShape: 'round', headTilt: 0.03, bodyShape: 'bean', hairStyle: 'queue', hairCol: '#E6C878',
};
// the other passengers: muted colours, no faces that matter
export const MOTHER: CharSpec = { ...BASE, outfit: 'worker', coat: '#6A7AA0', trousers: '#4A4A58', accent: '#6A7AA0', headShape: 'egg', headTilt: -0.04, bodyShape: 'stout', hairStyle: 'bun', hairCol: '#5A4030' };
export const PAX1: CharSpec = { ...BASE, outfit: 'suit', coat: '#7A6A58', trousers: '#4A4048', accent: '#7A6A58', tie: '#6A4A3A', headShape: 'bean', headTilt: 0.05, bodyShape: 'barrel', hairStyle: 'side', hairCol: '#2A2018' };
// her father: khaki field clothes, a slouch hat, glasses; a biologist who taught her the forest
export const FATHER: CharSpec = {
  ...BASE, outfit: 'worker', coat: '#8A8A5A', trousers: '#6A6248', accent: '#6A5A3A', hat: 'slouch', hatCol: '#7A6A48',
  headShape: 'egg', headTilt: -0.05, bodyShape: 'barrel', glasses: true, mustache: true,
};
// the men who work in the forest: simple clothes, straw hats
export const MAN1: CharSpec = { ...BASE, outfit: 'worker', coat: '#5A7A8A', trousers: '#6A5A48', accent: '#4A6A7A', hat: 'workcap', hatCol: '#8A7A58', headShape: 'bean', headTilt: 0.04, bodyShape: 'barrel', mustache: true };
export const MAN2: CharSpec = { ...BASE, outfit: 'worker', coat: '#8A5A4A', trousers: '#5A5A48', accent: '#7A4A3A', hat: 'cap', hatCol: '#6A5A40', headShape: 'round', headTilt: -0.04, bodyShape: 'stout' };
