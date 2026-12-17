// The cast, in the locked look (one body plan, costume changes only). 1730s-1770s Britain, costumes from the Georgian kit (geo.ts).
// Hero marker: the Harrison family's rust waistcoat. Nobody else wears rust. Harrison never wears a wig: his own hair, tied back,
// going brown -> grey -> white as the story ages him. The learned men all wear powdered wigs.
import { CharSpec } from './draw';

const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const RUST = '#B4502A';

// John Harrison, the carpenter: linen shirt, rust waistcoat, a leather apron, brown breeches, his own hair in a queue
export const HARRISON_Y: CharSpec = {
  ...BASE, outfit: 'craft', coat: '#5A4232', accent: RUST, trousers: '#4A382A', lace: '#A8764A', stock: '#E8E2D4',
  headShape: 'bean', headTilt: 0.04, bodyShape: 'barrel', hairStyle: 'queue', hairCol: '#4A3220',
};
export const HARRISON_M: CharSpec = { ...HARRISON_Y, hairCol: '#7E7872' };
export const HARRISON_O: CharSpec = { ...HARRISON_Y, hairCol: '#C4C2C6' };
// in his good coat, at court: brown wool frock coat over the rust waistcoat
export const HARRISON_COURT: CharSpec = { ...HARRISON_O, outfit: 'georgian', coat: '#5E4434', button: '#8A6A4A' };
// William, his son: steel-blue travelling coat over the family rust, a plain tricorn
export const WILLIAM: CharSpec = {
  ...BASE, outfit: 'georgian', coat: '#2E4A6A', accent: RUST, trousers: '#2A3446', button: '#C8C8CC',
  headShape: 'egg', headTilt: -0.04, bodyShape: 'bean', hairStyle: 'queue', hairCol: '#5A3E26', hat: 'tricorn', hatCol: '#1C1A1E',
};
// the astronomers on the Board (unnamed): powdered wigs, dark coats
export const MOCKER: CharSpec = {   // the one who laughs: plum coat, cream waistcoat, spectacles, a long egg head
  ...BASE, outfit: 'georgian', coat: '#46284E', accent: '#E2D6B2', trousers: '#2E2234', button: '#7A5A88',
  headShape: 'egg', headTilt: 0.06, bodyShape: 'bell', hairStyle: 'wig', glasses: true,
};
export const JUDGE: CharSpec = {    // the head of the Board: heavy, black coat, claret waistcoat
  ...BASE, outfit: 'georgian', coat: '#1E2230', accent: '#7A1E2A', trousers: '#1A1C26', button: '#3A3E52',
  headShape: 'squircle', headTilt: -0.05, bodyShape: 'stout', hairStyle: 'wig', jowls: true,
};
export const ASTRO3: CharSpec = {   // the third: bottle-green coat, buff waistcoat, round head
  ...BASE, outfit: 'georgian', coat: '#24402E', accent: '#C8B07A', trousers: '#22302A', button: '#4A6A52',
  headShape: 'round', headTilt: 0.03, bodyShape: 'barrel', hairStyle: 'wig', hairCol: '#C8C4BC',
};
// King George III, about 1772: crimson coat with gold embroidery, the Garter ribbon and star, powdered wig
export const KING: CharSpec = {
  ...BASE, outfit: 'royal', coat: '#8A1E2E', accent: '#F2EAD8', trousers: '#F2EAD8',
  headShape: 'egg', headTilt: 0.03, bodyShape: 'barrel', hairStyle: 'wig', hairCol: '#D6D1CA',
};
// Captain Cook: RN captain's coat, white lapels, gilt buttons, white waistcoat and breeches, laced cocked hat
export const COOK: CharSpec = {
  ...BASE, outfit: 'navy', coat: '#1E2A4E', accent: '#F2EEE4', trousers: '#F2EEE4',
  headShape: 'squircle', headTilt: -0.03, bodyShape: 'bean', hairStyle: 'queue', hairCol: '#A8A098', hat: 'tricorn', hatCol: '#18161A', trim: '#D8A93A',
};
// the ship's master (navigator) in S4: plain blue coat, no lapels, a plain cocked hat
export const MASTER: CharSpec = {
  ...BASE, outfit: 'georgian', coat: '#22305A', accent: '#E6DCC4', trousers: '#2A3044', button: '#C8C8CC',
  headShape: 'bean', headTilt: 0.05, bodyShape: 'bell', hairStyle: 'queue', hairCol: '#3A2A20', hat: 'tricorn', hatCol: '#1C1A1E', mustache: false,
};
// seamen: short blue jacket, checked shirt, neckerchief, canvas slops, a knitted cap
export const TAR: CharSpec = {
  ...BASE, outfit: 'tar', coat: '#2A3A62', accent: '#B83A32', trousers: '#E4DECE', trim: '#1C1A20',
  headShape: 'round', headTilt: 0.04, bodyShape: 'barrel', hat: 'monmouth', hatCol: '#8A3A2E',
};
export const TAR2: CharSpec = { ...TAR, headShape: 'bean', headTilt: -0.05, hatCol: '#3A4A6A', accent: '#3A62A8', beard: '#4A3424', beardStyle: 'stache', mustache: true };
