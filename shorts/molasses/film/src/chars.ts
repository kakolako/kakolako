// The cast, in the locked look (one body plan, costume changes only). Boston's North End, January 1919.
// References (PRODUCTION_BRIEF.md): Leslie Jones / Boston Globe photos of the North End c.1915-20; newsboys and street kids in
// Lewis Hine's photos (knit caps, short wool coats, knickers and long socks); businessmen in bowlers and fur-collared overcoats;
// dock and yard workers in flat caps, wool jackets and work trousers; firemen in rubber coats.
// Hero marker: the kid's red knit cap. Nobody else wears red.
import { CharSpec } from './draw';

const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const RED = '#C8262E';

// "you": a North End kid, a short navy wool coat, brown knickers, the red knit cap with its cream band
export const KID: CharSpec = {
  ...BASE, outfit: 'worker', coat: '#2E3A5A', trousers: '#6A4A30', accent: '#E8DCC0', scarf: '#E8DCC0',
  headShape: 'round', headTilt: 0.04, bodyShape: 'barrel', hat: 'beanie', hatCol: RED,
};
export const KID2: CharSpec = { ...KID, coat: '#5A4A3A', trousers: '#3A3A44', hat: 'cap', hatCol: '#5A5448', scarf: undefined, headShape: 'bean', headTilt: -0.05 };
export const KID3: CharSpec = { ...KID, coat: '#3A5A4A', trousers: '#5A4A3A', hat: 'cap', hatCol: '#3A3A3E', scarf: '#8A7A5A', headShape: 'egg', headTilt: 0.06 };
// the boss: a black overcoat (suit), a bowler, a walrus mustache, a gold watch chain
export const BOSS: CharSpec = {
  ...BASE, outfit: 'suit', coat: '#24222A', trousers: '#2A2830', accent: '#24222A', tie: '#5A2A3A',
  headShape: 'squircle', headTilt: -0.05, bodyShape: 'stout', hat: 'bowler', hatCol: '#1A1A1E', mustache: true, jowls: true,
};
// the worker who checks the tank: a flat cap, a brown wool work jacket, a green scarf, a mustache
export const WORKER: CharSpec = {
  ...BASE, outfit: 'worker', coat: '#6A5038', trousers: '#4A4A50', accent: '#3A6A4A', scarf: '#3A6A4A',
  headShape: 'egg', headTilt: 0.06, bodyShape: 'bean', hat: 'cap', hatCol: '#4A4238', mustache: true,
};
// painters and dock hands: canvas overalls, flat caps
export const PAINTER: CharSpec = { ...BASE, outfit: 'overalls', coat: '#C8BCA0', trousers: '#C8BCA0', accent: '#5A6A8A', headShape: 'bean', headTilt: -0.04, bodyShape: 'bean', hat: 'cap', hatCol: '#6A6050' };
export const DOCK: CharSpec = { ...BASE, outfit: 'worker', coat: '#4A4A5A', trousers: '#3A3A40', accent: '#8A7A5A', headShape: 'round', headTilt: 0.03, bodyShape: 'barrel', hat: 'cap', hatCol: '#3A3632' };
export const DOCK2: CharSpec = { ...DOCK, coat: '#5A4A3A', headShape: 'squircle', headTilt: -0.04, mustache: true, hatCol: '#5A5040' };
// the motorman on the El: a peaked cap, a dark uniform coat
export const MOTOR: CharSpec = { ...BASE, outfit: 'suit', coat: '#2A3048', trousers: '#2A3048', accent: '#2A3048', tie: '#1A1A20', headShape: 'bean', headTilt: 0.05, bodyShape: 'barrel', hat: 'peaked', hatCol: '#2A3048' };
// the court: the judge in a black gown; the company's lawyer in a grey suit and spectacles
export const JUDGE: CharSpec = { ...BASE, outfit: 'gent', coat: '#16141A', trousers: '#16141A', accent: '#16141A', robe: true, headShape: 'egg', headTilt: -0.03, bodyShape: 'bell', hairStyle: 'swept', hairCol: '#D8D4CC', glasses: true };
export const LAWYER: CharSpec = { ...BASE, outfit: 'suit', coat: '#5A5A62', trousers: '#4A4A52', accent: '#5A5A62', tie: '#2A3A5A', headShape: 'bean', headTilt: 0.05, bodyShape: 'bean', hairStyle: 'slick', hairCol: '#2A2018', glasses: true };
// rescuers at dusk: rubber coats and helmets
export const RESCUER: CharSpec = { ...BASE, outfit: 'oilskin', coat: '#2A2A2E', trousers: '#2A2A2E', accent: '#2A2A2E', headShape: 'round', headTilt: 0.02, bodyShape: 'barrel', hat: 'souwester', hatCol: '#1E1E22' };
// a neighbour in the street
export const MOM: CharSpec = { ...BASE, outfit: 'apron', coat: '#5A3A4A', trousers: '#3A2A30', accent: '#5A3A4A', robe: true, headShape: 'egg', headTilt: 0.05, bodyShape: 'bell', hat: 'kerchief', hatCol: '#8A3A2A' };
// the kid, decades later: grey hair under the same red cap
export const OLDKID: CharSpec = { ...KID, coat: '#6A6A72', trousers: '#4A4A50', mustache: true, headShape: 'round', bodyShape: 'stout' };
