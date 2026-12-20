// The cast, in the locked look (one body plan, costume changes only). Ankara and Berlin 1943-44, a camp print shop, and later.
// Hero marker: the valet's slick black hair and thin mustache, and his white mess jacket while he serves (nobody else wears white).
// Real people are drawn generically: no likeness, no insignia, no Nazi symbols anywhere.
import { CharSpec, SKIN } from './draw';

const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;

// the valet: a white mess jacket with brass buttons and a black bow tie, black trousers
export const VALET: CharSpec = {
  ...BASE, outfit: 'waiter', coat: '#F2EEE2', trousers: '#24242A', accent: '#D8D0C0',
  headShape: 'egg', headTilt: 0.05, bodyShape: 'bean', hairStyle: 'slick', hairCol: '#1E1A18', mustache: true,
};
// after he quits: a brown suit, the same hair and mustache
export const VALET_SUIT: CharSpec = { ...VALET, outfit: 'suit', coat: '#6A4A32', trousers: '#3A2E26', accent: '#5A3E2A', tie: '#B8862E' };
// years later: the night watchman, a navy greatcoat and a cap, grey at the temples
export const WATCHMAN: CharSpec = { ...VALET, outfit: 'greatcoat', coat: '#2A3248', trousers: '#22283A', accent: '#3A4460', hat: 'workcap', hatCol: '#1E2436', hairCol: '#6A6460' };
// the ambassador: a dark grey suit, a club tie, silver side-parted hair, a clipped mustache
export const AMBASSADOR: CharSpec = { ...BASE, outfit: 'suit', coat: '#3A3E4A', trousers: '#2A2E38', accent: '#4A4E5A', tie: '#7A2A3A', headShape: 'squircle', headTilt: -0.03, bodyShape: 'stout', hairStyle: 'side', hairCol: '#C8C4BC', mustache: true };
// in the bath: no suit, no tie: a bare body in skin tone (only head and shoulders show over the rim)
export const AMB_BATH: CharSpec = { ...AMBASSADOR, bare: true, outfit: undefined, tie: undefined, coat: SKIN, trousers: SKIN, accent: '#E8D8C4' };
// the German embassy handler: a pale grey suit, round glasses, a fedora
export const HANDLER: CharSpec = { ...BASE, outfit: 'suit', coat: '#8A8C88', trousers: '#5A5C5A', accent: '#6A6C6A', tie: '#2A3A5A', hat: 'fedora', hatCol: '#4A4C4A', headShape: 'round', headTilt: 0.04, bodyShape: 'barrel', glasses: true };
// Berlin: two officials in dark civilian suits
export const OFFICIAL1: CharSpec = { ...BASE, outfit: 'suit', coat: '#2A2C34', trousers: '#1E2028', accent: '#3A3C44', tie: '#5A5A5A', headShape: 'bean', headTilt: 0.03, bodyShape: 'barrel', glasses: true, hairStyle: 'slick', hairCol: '#8A7A60' };
export const OFFICIAL2: CharSpec = { ...BASE, outfit: 'suit', coat: '#34302C', trousers: '#24201E', accent: '#44403C', tie: '#3A2A2A', headShape: 'round', headTilt: -0.05, bodyShape: 'stout', jowls: true, hairStyle: 'side', hairCol: '#4A3A2A' };
// the embassy secretary: a navy dress coat, fair hair in a bun
export const SECRETARY: CharSpec = { ...BASE, outfit: 'lady', coat: '#2E4A6E', trousers: '#22344E', accent: '#3A5A80', headShape: 'egg', headTilt: -0.04, bodyShape: 'bell', hairStyle: 'bun', hairCol: '#D8B870' };
// prisoners at the press: striped camp clothes
export const PRISONER1: CharSpec = { ...BASE, outfit: 'prison', coat: '#8A8C94', trousers: '#6A6C74', accent: '#3A4A6A', headShape: 'bean', headTilt: 0.04, bodyShape: 'bean' };
export const PRISONER2: CharSpec = { ...BASE, outfit: 'prison', coat: '#8A8C94', trousers: '#6A6C74', accent: '#3A4A6A', headShape: 'round', headTilt: -0.04, bodyShape: 'barrel', glasses: true };
export const PRISONER3: CharSpec = { ...BASE, outfit: 'prison', coat: '#8A8C94', trousers: '#6A6C74', accent: '#3A4A6A', headShape: 'squircle', headTilt: 0.02, bodyShape: 'bean', mustache: true };
// the bank clerk: a waistcoat-grey suit, glasses, an eyeshade
export const CLERK: CharSpec = { ...BASE, outfit: 'suit', coat: '#5A5A50', trousers: '#3A3A34', accent: '#4A4A40', tie: '#6A2A2A', hat: 'visor', hatCol: '#2E6A4A', headShape: 'squircle', headTilt: 0.03, bodyShape: 'stout', glasses: true, hairStyle: 'side', hairCol: '#5A4A3A' };
