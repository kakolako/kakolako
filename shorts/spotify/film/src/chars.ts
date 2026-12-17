// The cast, in the locked look (one body plan, costume changes only).
// Hero marker: the coder's bright green hoodie. Nobody else wears green.
import { CharSpec } from './draw';

const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;

// the coder: 23, Stockholm 2006. Green pullover hoodie, dark jeans, big DJ headphones round the neck, messy dark-blond side hair
export const CODER: CharSpec = {
  ...BASE, coat: '#22B05A', trousers: '#2E3E62', accent: '#1A1A20', outfit: 'hoodie', phones: 'neck', phonesCol: '#22222A',
  headShape: 'bean', headTilt: 0.04, bodyShape: 'bean', hairStyle: 'side', hairCol: '#8A6A3E',
};
// his partner: the older, already-rich one. Navy blazer over an open shirt (no tie), slicked blond hair, rimless-looking glasses
export const PARTNER: CharSpec = {
  ...BASE, coat: '#24304E', trousers: '#2A2A32', accent: '#E8E4DA', outfit: 'suit', tie: '#24304E', glasses: true,
  headShape: 'egg', headTilt: -0.05, bodyShape: 'bell', hairStyle: 'slick', hairCol: '#C9B07A',
};
// the record label bosses: dark suits, each a different tie and head
export const BOSS1: CharSpec = {   // the head boss: heavy, silver swept hair, the red tie with gold stripes
  ...BASE, coat: '#2A2A34', trousers: '#22222A', accent: '#C9A23A', outfit: 'suit', tie: '#A01E2C', glasses: true,
  headShape: 'squircle', headTilt: 0.06, bodyShape: 'stout', hairStyle: 'swept', hairCol: '#C8C8CE', jowls: true,
};
export const BOSS2: CharSpec = {   // slick black hair, a mustache, a gold tie
  ...BASE, coat: '#3A2E44', trousers: '#2A2232', accent: '#C9A23A', outfit: 'suit', tie: '#C9A23A',
  headShape: 'bean', headTilt: -0.05, bodyShape: 'barrel', hairStyle: 'slick', hairCol: '#1E1A1C', mustache: true, beard: '#1E1A1C', beardStyle: 'stache',
};
export const BOSS3: CharSpec = {   // the smirker: bald, a teal tie, big ears
  ...BASE, coat: '#283A3C', trousers: '#202A2C', accent: '#2E8E9E', outfit: 'suit', tie: '#2E8E9E', bigEars: true,
  headShape: 'egg', headTilt: 0.05, bodyShape: 'bell',
};
export const BOSS4: CharSpec = {   // the youngest of them: a burgundy suit, curly hair, glasses
  ...BASE, coat: '#5A2232', trousers: '#2A1A20', accent: '#E8C46A', outfit: 'suit', tie: '#1E1A22', glasses: true,
  headShape: 'round', headTilt: -0.03, bodyShape: 'barrel', hairStyle: 'curls', hairCol: '#4A2E20',
};
// Swedish police, 2006: dark navy, peaked cap, POLIS on the chest
export const COP: CharSpec = {
  ...BASE, coat: '#1C2440', trousers: '#1C2440', accent: '#E8D23A', outfit: 'police', hat: 'peaked', hatCol: '#141A2C', boots: true,
  headShape: 'squircle', headTilt: 0.03, bodyShape: 'barrel',
};
export const COP2: CharSpec = { ...COP, headShape: 'egg', headTilt: -0.04, mustache: true, beard: '#6A4A2E', beardStyle: 'stache' };
// the hosting technician after the raid: grey overalls, a beanie
export const TECH: CharSpec = {
  ...BASE, coat: '#5A6270', trousers: '#4A5260', accent: '#C8D0DA', outfit: 'overalls', hat: 'beanie', hatCol: '#C8462E',
  headShape: 'bean', headTilt: 0.02, bodyShape: 'barrel',
};
