// The cast, in the locked look (one body plan, costume changes only). Netherlands 1945-47 and the years before.
// Hero marker: the painter's burgundy jacket (nobody else wears burgundy). Real people are drawn generically: no likeness,
// no insignia, no Nazi symbols anywhere.
import { CharSpec } from './draw';

const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const BURGUNDY = '#8E2A3C';

// the painter: burgundy jacket, slick dark hair, a thin mustache
export const PAINTER: CharSpec = {
  ...BASE, outfit: 'suit', coat: BURGUNDY, trousers: '#3A3236', accent: '#6E1E2C', tie: '#E8D8B0',
  headShape: 'egg', headTilt: 0.04, bodyShape: 'bean', hairStyle: 'slick', hairCol: '#3A2A22', mustache: true,
};
// Dutch police guards (navy, peaked caps) and Allied soldiers (olive, helmets, torches)
export const GUARD1: CharSpec = { ...BASE, outfit: 'tunic', coat: '#2A3450', trousers: '#232A40', accent: '#3A4668', hat: 'peaked', hatCol: '#1E2638', headShape: 'bean', headTilt: 0.03, bodyShape: 'barrel' };
export const GUARD2: CharSpec = { ...BASE, outfit: 'tunic', coat: '#2A3450', trousers: '#232A40', accent: '#3A4668', hat: 'peaked', hatCol: '#1E2638', headShape: 'round', headTilt: -0.04, bodyShape: 'stout', mustache: true };
export const SOLDIER1: CharSpec = { ...BASE, outfit: 'tommy', coat: '#6A6A44', trousers: '#5A5A3A', accent: '#4E4E30', hat: 'brodie', hatCol: '#5A5C3A', headShape: 'bean', headTilt: 0.04, bodyShape: 'barrel', propR: 'flashlight' };
export const SOLDIER2: CharSpec = { ...BASE, outfit: 'tommy', coat: '#6A6A44', trousers: '#5A5A3A', accent: '#4E4E30', hat: 'brodie', hatCol: '#5A5C3A', headShape: 'round', headTilt: -0.05, bodyShape: 'stout', propL: 'flashlight' };
// the witness (court-appointed): grey suit, glasses, a notebook
export const WITNESS: CharSpec = { ...BASE, outfit: 'suit', coat: '#7A7A78', trousers: '#4A4A4A', accent: '#5A5A5A', tie: '#3A4A6A', headShape: 'squircle', headTilt: -0.03, bodyShape: 'bean', glasses: true, hairStyle: 'side', hairCol: '#6A5A48', propL: 'letterpad' };
// the interrogating officers: khaki, peaked cap
export const OFFICER: CharSpec = { ...BASE, outfit: 'tunic', coat: '#8A7A56', trousers: '#6A5E44', accent: '#6A5A3A', hat: 'peaked', hatCol: '#6A5A3A', headShape: 'squircle', headTilt: 0.03, bodyShape: 'barrel', mustache: true };
export const OFFICER2: CharSpec = { ...BASE, outfit: 'tunic', coat: '#8A7A56', trousers: '#6A5E44', accent: '#6A5A3A', headShape: 'round', headTilt: -0.04, bodyShape: 'bean', hairStyle: 'side', hairCol: '#C8A868' };
// the critics (1920s-30s): dark suits, a bowler, a homburg-ish fedora
export const CRITIC1: CharSpec = { ...BASE, outfit: 'suit', coat: '#2E3238', trousers: '#24262A', accent: '#3A3E46', tie: '#6A6A3A', hat: 'bowler', hatCol: '#1E1E22', headShape: 'egg', headTilt: -0.05, bodyShape: 'stout', glasses: true };
export const CRITIC2: CharSpec = { ...BASE, outfit: 'suit', coat: '#4A4038', trousers: '#2E2824', accent: '#5A4E44', tie: '#3A5A4A', hat: 'fedora', hatCol: '#3A3028', headShape: 'bean', headTilt: 0.05, bodyShape: 'barrel', mustache: true };
// the top expert: old, white beard, glasses, a loupe
export const EXPERT: CharSpec = { ...BASE, outfit: 'suit', coat: '#3A3A44', trousers: '#2A2A30', accent: '#4A4A54', tie: '#8A2A2A', headShape: 'round', headTilt: 0.02, bodyShape: 'stout', beard: '#ECE8E0', glasses: true, hairStyle: 'side', hairCol: '#E8E4DC' };
// the buyer: a pale grey uniform with no insignia, a big frame
export const BUYER: CharSpec = { ...BASE, outfit: 'tunic', coat: '#C8C8C0', trousers: '#A8A8A0', accent: '#B8B8B0', hat: 'peaked', hatCol: '#B0B0A8', headShape: 'round', headTilt: 0.03, bodyShape: 'barrel', jowls: true };
// museum visitors and the crowd
export const VISITOR1: CharSpec = { ...BASE, outfit: 'lady', coat: '#5A7A9A', trousers: '#3A4A5A', accent: '#4A6A8A', headShape: 'egg', headTilt: -0.04, bodyShape: 'bell', hairStyle: 'bun', hairCol: '#7A5A3A' };
export const VISITOR2: CharSpec = { ...BASE, outfit: 'suit', coat: '#5A6A4A', trousers: '#3A4030', accent: '#4A5A3A', tie: '#8A6A3A', hat: 'fedora', hatCol: '#4A4A3A', headShape: 'bean', headTilt: 0.04, bodyShape: 'bean' };
export const VISITOR3: CharSpec = { ...BASE, outfit: 'worker', coat: '#7A5A4A', trousers: '#4A4038', accent: '#6A4A3A', hat: 'cap', hatCol: '#4A3E32', headShape: 'round', headTilt: -0.03, bodyShape: 'barrel' };
