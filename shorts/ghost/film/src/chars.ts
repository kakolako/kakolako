// The cast, in the locked look (one body plan, costume changes only). France and the Rhine, 1944-45. All invented, unnamed.
// References (PRODUCTION_BRIEF.md): ghostarmy.org photo collection (the 603rd Camouflage Engineers in M-1943 jackets and M1
// helmets, sketching in the field), Signal Corps photos of tank crews in tanker helmets and winter combat jackets, French
// farmers in 1944 (bleu de travail, berets), plain field-grey for the enemy side (no insignia anywhere).
// Hero marker: the artist's red paint smear on his helmet (and a red-loaded brush or his sketchbook). Nobody else wears red.
import { CharSpec } from './draw';

const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const RED = '#C8282E';
const OD7 = '#5E5C3E', ODWOOL = '#5A4E3A', HELM = '#4E5236';

// the artist: a young painter in the camouflage battalion; M-1943 jacket spattered with paint, M1 helmet with the red smear
export const ARTIST: CharSpec = { ...BASE, outfit: 'gi', coat: OD7, trousers: ODWOOL, accent: OD7, hat: 'm1', hatCol: HELM, smear: RED, spatter: true, headShape: 'bean', headTilt: -0.05, bodyShape: 'barrel' };
// other ghosts: plain GIs (no smear), a designer in a garrison cap with glasses, the sound man in headphones
export const GI1: CharSpec = { ...BASE, outfit: 'gi', coat: '#5A5A3C', trousers: ODWOOL, accent: OD7, hat: 'm1', hatCol: '#4A4E34', headShape: 'round', headTilt: 0.05, bodyShape: 'barrel' };
export const GI2: CharSpec = { ...GI1, coat: '#626040', hatCol: '#525638', headShape: 'egg', headTilt: -0.04, bodyShape: 'bean', mustache: true };
export const GI3: CharSpec = { ...GI1, coat: '#585638', hatCol: '#4C5034', headShape: 'squircle', headTilt: 0.03, bodyShape: 'stout' };
export const DESIGNER: CharSpec = { ...GI1, hat: 'garrison', hatCol: '#5A5638', accent: '#C8A040', glasses: true, headShape: 'egg', headTilt: 0.04, bodyShape: 'bean', hairStyle: 'side', hairCol: '#3A2A1E' };
export const SOUND: CharSpec = { ...GI1, hat: undefined, hairStyle: 'side', hairCol: '#6A4A2A', phones: 'head', phonesCol: '#2A2420', headShape: 'round', headTilt: -0.03, bodyShape: 'barrel' };
export const RADIO: CharSpec = { ...BASE, outfit: 'gishirt', coat: '#6A5E40', trousers: ODWOOL, accent: '#C8A040', hat: 'garrison', hatCol: '#5A5638', phones: 'head', phonesCol: '#2A2420', headShape: 'squircle', headTilt: 0.04, bodyShape: 'bean' };
// the real tankers who laugh: tanker helmets with goggles, winter combat jackets; the sergeant chews gum
export const SARGE: CharSpec = { ...BASE, outfit: 'tanker', coat: '#9A8A62', trousers: ODWOOL, accent: '#4A4430', hat: 'tankhelm', hatCol: '#5E6040', goggles: true, headShape: 'squircle', headTilt: 0.06, bodyShape: 'stout', jowls: true };
export const TANKER2: CharSpec = { ...SARGE, coat: '#A8966A', headShape: 'egg', headTilt: -0.05, bodyShape: 'barrel', jowls: false, chops: false, mustache: true };
// the French farmers: a blue chore coat and beret; a brown waistcoat, flat cap and a big moustache
export const FARMER1: CharSpec = { ...BASE, outfit: 'bleu', coat: '#3A5A8A', trousers: '#3E3A36', accent: '#3A5A8A', hat: 'beret', hatCol: '#1E1C22', headShape: 'egg', headTilt: -0.05, bodyShape: 'bean', mustache: true };
export const FARMER2: CharSpec = { ...BASE, outfit: 'gilet', coat: '#6A4A30', trousers: '#5A5048', accent: '#6A4A30', hat: 'cap', hatCol: '#6A6050', headShape: 'round', headTilt: 0.05, bodyShape: 'stout', walrus: true };
// the café spy: a grey suit, a fedora, a newspaper
export const SPY: CharSpec = { ...BASE, outfit: 'suit', coat: '#5A5A62', trousers: '#46464E', accent: '#5A5A62', tie: '#2A2A34', hat: 'fedora', hatCol: '#3A3A42', headShape: 'squircle', headTilt: -0.06, bodyShape: 'bean', mustache: true };
// the enemy side: plain field-grey, no insignia; the listener in a field cap and headphones, the officer in a peaked cap
export const LISTENER: CharSpec = { ...BASE, outfit: 'tunic', coat: '#6A6E5E', trousers: '#5A5E52', accent: '#8A8A80', hat: 'feldcap', hatCol: '#62665A', phones: 'head', phonesCol: '#1E1E20', headShape: 'bean', headTilt: 0.04, bodyShape: 'barrel' };
export const OFFICER: CharSpec = { ...BASE, outfit: 'tunic', coat: '#62665A', trousers: '#52564C', accent: '#8A8A80', hat: 'peaked', hatCol: '#5A5E54', headShape: 'squircle', headTilt: -0.05, bodyShape: 'stout', jowls: true };
