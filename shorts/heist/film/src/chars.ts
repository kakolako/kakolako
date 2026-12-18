// The cast, in the locked look (one body plan, costume changes only). Antwerp, February 2003. All invented, unnamed.
// References (PRODUCTION_BRIEF.md): press photos of the Antwerp diamond district (Hoveniersstraat, Schupstraat), dealers in dark
// suits; Belgian private-security guards' navy uniforms; Flemish farmers' waxed jackets, flat caps and wellies; detectives in trench coats.
// Hero marker: the man upstairs' bright red tie (a red scarf over the black kit in the heist). Nobody else wears red.
import { CharSpec } from './draw';

const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const RED = '#D0222A';

// the man upstairs: a charcoal suit, the red tie, glasses, slick grey hair
export const BOSSMAN: CharSpec = {
  ...BASE, outfit: 'suit', coat: '#34343C', trousers: '#2C2C34', accent: '#34343C', tie: RED,
  headShape: 'squircle', headTilt: -0.04, bodyShape: 'bean', hairStyle: 'slick', hairCol: '#A8A4A0', glasses: true,
};
// in the heist: black roll-neck kit and a black watch cap, the red scarf
export const BOSSKIT: CharSpec = { ...BOSSMAN, outfit: 'worker', coat: '#1C1C22', trousers: '#22222A', accent: '#1C1C22', tie: undefined, scarf: RED, hat: 'watchcap', hatCol: '#16161A', hairStyle: undefined };
export const CREW1: CharSpec = { ...BASE, outfit: 'worker', coat: '#1E1E26', trousers: '#2A2A30', accent: '#3A3A44', headShape: 'bean', headTilt: 0.05, bodyShape: 'barrel', hat: 'watchcap', hatCol: '#1A1A1E', mustache: true };
export const CREW2: CharSpec = { ...CREW1, coat: '#24242C', headShape: 'round', headTilt: -0.05, bodyShape: 'stout', mustache: false, hatCol: '#22222A' };
export const CREW3: CharSpec = { ...CREW1, coat: '#1A1E24', headShape: 'egg', headTilt: 0.03, bodyShape: 'bean', mustache: false, hatCol: '#16161C' };
// the guard: navy uniform, peaked cap
export const GUARD: CharSpec = { ...BASE, outfit: 'police', coat: '#24305A', trousers: '#1E2848', accent: '#C8B060', badgeTxt: 'GUARD', headShape: 'round', headTilt: 0.04, bodyShape: 'stout', hat: 'peaked', hatCol: '#1E2848', jowls: true };
// the landowner: a green waxed jacket, a tweed flat cap, a walking stick
export const FARMER: CharSpec = { ...BASE, outfit: 'worker', coat: '#4A5A3A', trousers: '#5A5046', accent: '#8A6A3A', scarf: '#8A6A3A', headShape: 'egg', headTilt: -0.05, bodyShape: 'barrel', hat: 'cap', hatCol: '#7A6A50', mustache: true };
// the detectives
export const DET1: CharSpec = { ...BASE, outfit: 'suit', coat: '#B8A07A', trousers: '#4A4A52', accent: '#B8A07A', tie: '#2A3A5A', headShape: 'bean', headTilt: 0.05, bodyShape: 'bean', hairStyle: 'side', hairCol: '#3A2A1E' };
export const DET2: CharSpec = { ...BASE, outfit: 'labcoat', coat: '#E8ECF0', trousers: '#3A3A44', accent: '#6A8AB0', headShape: 'round', headTilt: -0.04, bodyShape: 'barrel', hairStyle: 'curls', hairCol: '#2A1E18', glasses: true };
export const PRISONER: CharSpec = { ...BOSSMAN, outfit: 'prison', coat: '#C86A2A', trousers: '#C86A2A', accent: '#C86A2A', tie: undefined };
