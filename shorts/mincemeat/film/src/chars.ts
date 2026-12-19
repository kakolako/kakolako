// The cast, in the locked look (one body plan, costume changes only). London, Huelva, Greece and Sicily, 1943. All invented,
// unnamed; the real people of the operation are never shown or named. The dead man is shown only at rest, eyes closed.
// References (PRODUCTION_BRIEF.md, section 2): IWM and Royal Museums Greenwich uniform collections (the RN reefer and cap, the
// wavy lace of the RNVR), RAF service dress, the Royal Marines battledress (bamfstyle), Spanish naval summer whites, a 1940s
// gabardine trench coat, Andalusian fishermen, Royal Navy submariners' white sweaters and duffle coats.
// Hero marker: the planner's RED pocket square (and his round tortoiseshell glasses and pipe). Nobody else wears red at the chest.
import { CharSpec } from './draw';

const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const RED = '#C8282E';
const NAVY = '#1E2238', NAVY2 = '#22263E', RAFB = '#56688A', KHAKI = '#857652', BD = '#7A6A46';

// the planner: a naval intelligence officer of the Volunteer Reserve (wavy gold lace), round glasses, the red pocket square, a pipe
export const PLANNER: CharSpec = { ...BASE, outfit: 'reefer', coat: NAVY, trousers: '#1A1C2C', accent: NAVY, pocketSq: RED, cuff: 'wavy', specs: true, hairStyle: 'side', hairCol: '#4A3424', headShape: 'egg', headTilt: -0.04, bodyShape: 'bean' };
// his partner: a tall RAF officer, a long face, a thin moustache
export const PARTNER: CharSpec = { ...BASE, outfit: 'raf', coat: RAFB, trousers: '#4A5A7A', accent: RAFB, hairStyle: 'slick', hairCol: '#2A2018', mustache: true, headShape: 'squircle', headTilt: 0.05, bodyShape: 'bell' };
// the admiral who laughs: gold braid, rows of ribbons, a white walrus moustache, a teacup
export const ADMIRAL: CharSpec = { ...BASE, outfit: 'reefer', coat: NAVY2, trousers: '#1A1C2C', accent: NAVY2, braid: true, cuff: 'admiral', walrus: true, browCol: '#E8E4DC', hairStyle: 'swept', hairCol: '#E8E4DC', headShape: 'bean', headTilt: 0.06, bodyShape: 'stout', jowls: true };
// the meeting's officers: an army staff officer in khaki with a Sam Browne, a naval commander, an air commodore
export const STAFF1: CharSpec = { ...BASE, outfit: 'khaki', coat: KHAKI, trousers: '#6A5E42', accent: KHAKI, braid: true, hairStyle: 'side', hairCol: '#8A8A88', mustache: true, headShape: 'round', headTilt: -0.05, bodyShape: 'barrel' };
export const STAFF2: CharSpec = { ...BASE, outfit: 'reefer', coat: NAVY, trousers: '#1A1C2C', accent: NAVY, cuff: 'straight', hairStyle: 'slick', hairCol: '#3A2A1E', headShape: 'squircle', headTilt: 0.04, bodyShape: 'barrel' };
export const STAFF3: CharSpec = { ...BASE, outfit: 'raf', coat: '#5A6C8C', trousers: '#4A5A7A', accent: RAFB, braid: true, hairStyle: 'swept', hairCol: '#B8B4AC', headShape: 'egg', headTilt: -0.06, bodyShape: 'stout', jowls: true };
// the fake major: Royal Marines battledress under a pale yellow life jacket; shown only at rest, eyes closed
export const MAJOR: CharSpec = { ...BASE, outfit: 'battledress', coat: BD, trousers: '#6A5C3E', accent: BD, lifeJacket: '#E8C860', hairStyle: 'side', hairCol: '#3A2A20', headShape: 'bean', headTilt: 0, bodyShape: 'barrel', eyes: 'line', mouth: 'line', brow: -0.15 };
// the Andalusian fisherman: a striped shirt, a red faja sash, a black beret, a big moustache
export const FISHER: CharSpec = { ...BASE, outfit: 'fisher', coat: '#2A3A6A', trousers: '#2E2A2A', accent: '#B8302A', hat: 'beret', hatCol: '#1E1C22', walrus: true, headShape: 'round', headTilt: 0.05, bodyShape: 'stout' };
// the German agent in Huelva: a stone-grey trench coat, a dark fedora, a small moustache
export const AGENT: CharSpec = { ...BASE, outfit: 'trench', coat: '#8A8670', trousers: '#4A4842', accent: '#8A8670', hat: 'fedora', hatCol: '#2E2E34', mustache: true, headShape: 'squircle', headTilt: -0.06, bodyShape: 'bean' };
// the Spanish naval officer in summer whites; the British attaché in navy blue
export const SPANISH: CharSpec = { ...BASE, outfit: 'whites', coat: '#F2F0EA', trousers: '#ECEAE2', accent: '#F2F0EA', hat: 'navycap', hatCol: '#F6F4EE', badge: 'navy', mustache: true, hairCol: '#1E1814', headShape: 'bean', headTilt: 0.04, bodyShape: 'barrel' };
export const ATTACHE: CharSpec = { ...BASE, outfit: 'reefer', coat: NAVY, trousers: '#1A1C2C', accent: NAVY, cuff: 'straight', hairStyle: 'side', hairCol: '#6A4A2A', headShape: 'round', headTilt: -0.05, bodyShape: 'bean' };
// the German general who falls for it: plain field-grey tunic (no insignia), a plain grey peaked cap, a monocle
export const GENERAL: CharSpec = { ...BASE, outfit: 'tunic', coat: '#62665A', trousers: '#52564C', accent: '#8A8A80', hat: 'peaked', hatCol: '#5A5E54', monocle: true, headShape: 'squircle', headTilt: -0.05, bodyShape: 'stout', jowls: true };
// the submarine's men: white roll-neck sweaters, the captain in a navy duffle coat; caps off at the committal
// the panzer commander in his cupola: black wrap jacket, black side cap; no insignia
export const COMMANDER: CharSpec = { ...GENERAL, outfit: 'battledress', coat: '#1E1E24', trousers: '#1E1E24', accent: '#2A2A30', hat: 'forage', hatCol: '#18181C', monocle: false, jowls: false, headShape: 'bean', headTilt: 0.04, bodyShape: 'barrel' };
export const SUB1: CharSpec = { ...BASE, outfit: 'sweater', coat: '#ECE6D6', trousers: '#1E2030', accent: '#ECE6D6', hairStyle: 'side', hairCol: '#3A2A1E', headShape: 'round', headTilt: 0.04, bodyShape: 'barrel', mustache: true };
export const SUB2: CharSpec = { ...SUB1, hairCol: '#8A5A2A', mustache: false, headShape: 'egg', headTilt: -0.05, bodyShape: 'bean' };
export const CAPTAIN: CharSpec = { ...BASE, outfit: 'duffle', coat: '#262A40', trousers: '#1E2030', accent: '#262A40', hairStyle: 'slick', hairCol: '#2A2018', headShape: 'squircle', headTilt: 0.03, bodyShape: 'bell' };
// London passers-by in the rain: dark overcoats, a bowler, a trilby (as overcoated gents)
export const GENT1: CharSpec = { ...BASE, outfit: 'trench', coat: '#3A3A40', trousers: '#2A2A30', accent: '#3A3A40', hat: 'bowler', hatCol: '#1A1A1E', headShape: 'egg', headTilt: 0.04, bodyShape: 'bean' };
export const GENT2: CharSpec = { ...BASE, outfit: 'trench', coat: '#5A4A3A', trousers: '#3A3028', accent: '#5A4A3A', hat: 'fedora', hatCol: '#3A3026', headShape: 'round', headTilt: -0.04, bodyShape: 'barrel' };
