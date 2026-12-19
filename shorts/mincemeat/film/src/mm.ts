// OPERATION MINCEMEAT KIT (London, Huelva and the Mediterranean, 1943): a costume kit for the character painter, hooked into
// draw.ts like the Ghost Army kit. References (PRODUCTION_BRIEF.md, section 2):
// - Royal Navy / RNVR officer, 1943: the navy double-breasted reefer jacket with two rows of four gilt buttons, a white shirt and
//   a black tie, the peaked cap with a black mohair band, a gold wreath-and-crown badge and a black peak (IWM and Royal Museums
//   Greenwich uniform collections; NMRN "Identifying Uniforms" guide). Volunteer Reserve officers wore their rank lace in
//   WAVY gold rings ("the wavy navy"); regular officers' rings are straight. Our hero: wavy rings, round tortoiseshell glasses,
//   a RED pocket square (the hero marker), a pipe.
// - RAF officer: blue-grey service dress tunic, four pleated patch pockets with flaps, a cloth belt with a brass buckle, a light
//   blue shirt and black tie, the blue-grey peaked cap.
// - British Army staff officer: khaki service dress with four pockets, the Sam Browne belt with its cross strap, a khaki cap.
// - Royal Marines battledress (bamfstyle "Major Martin's Royal Marines Battledress"; Wikipedia "British Battledress"): khaki
//   serge blouse, two pleated chest pockets with concealed buttons, a waistband with a buckle, an open collar over a shirt and
//   tie for officers. Over it, an inflatable life jacket, pale yellow, two chest bladders and a collar.
// - Spanish naval officer in summer whites: a white tunic with a stand collar, a single row of gilt buttons, shoulder boards,
//   a white-topped cap.
// - A civilian trench coat (the German agent in Huelva): stone-grey gabardine, double-breasted, storm flap, epaulettes, belt.
// - Andalusian fisherman: a striped work shirt with rolled sleeves, a red faja sash at the waist, dark trousers, a beret.
// - Submariners: the white roll-neck submarine sweater in thick oiled wool; the captain's navy duffle coat with toggles.
// - The German general is the painter's plain field-grey 'tunic' (no insignia anywhere), with a monocle.
import type { CharSpec } from './draw';

export type MmOutfit = 'reefer' | 'raf' | 'khaki' | 'battledress' | 'whites' | 'trench' | 'fisher' | 'sweater' | 'duffle';
export const isMm = (s: CharSpec) => ['reefer', 'raf', 'khaki', 'battledress', 'whites', 'trench', 'fisher', 'sweater', 'duffle'].includes(s.outfit as string);
type G = CanvasRenderingContext2D;
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1, 7), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
};
const GILT = '#D8A83A', GILT_LT = '#F4DC8A', GILT_DK = '#8A6420', BRASS = '#C89A3A';
const hsh = (i: number) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); };
const mirror = (k: number) => (x: number) => (k > 0 ? x : 256 - x);
// a fine diagonal twill and the baked shade across the width (lit edge, dark far edge)
const twill = (g: G, a: number, light = false) => { g.strokeStyle = light ? `rgba(255,255,255,${a})` : `rgba(10,10,20,${a})`; g.lineWidth = 1.2; for (let k = -150; k < 150; k += 3.6) { g.beginPath(); g.moveTo(60 + k, 176); g.lineTo(60 + k + 140, 316); g.stroke(); } };
const baked = (g: G, k = 0.3) => { const sg = g.createLinearGradient(80, 0, 178, 0); sg.addColorStop(0, 'rgba(255,250,230,0.06)'); sg.addColorStop(0.6, 'rgba(0,0,0,0)'); sg.addColorStop(1, `rgba(10,10,40,${k})`); g.fillStyle = sg; g.fillRect(60, 176, 140, 140); };
const button = (g: G, x: number, y: number, r: number, col: string, L: string) => {
  g.fillStyle = col; g.strokeStyle = L; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,250,220,0.65)'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.35, 0, 7); g.fill();
};
const pocket = (g: G, x: number, y: number, w: number, h: number, col: string, L: string, pleat = false, btn = GILT) => {
  g.fillStyle = shade(col, 0.92); g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y, w, h, 2); g.fill(); g.stroke();
  if (pleat) { g.strokeStyle = shade(col, 0.7); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + w / 2 - 3, y + 6); g.lineTo(x + w / 2 - 3, y + h - 1); g.moveTo(x + w / 2 + 3, y + 6); g.lineTo(x + w / 2 + 3, y + h - 1); g.stroke(); }
  g.fillStyle = col; g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 1, y - 1); g.lineTo(x + w + 1, y - 1); g.lineTo(x + w + 1, y + 6); g.quadraticCurveTo(x + w / 2, y + 10, x - 1, y + 6); g.closePath(); g.fill(); g.stroke();
  if (btn) button(g, x + w / 2, y + 5.5, 2.2, btn, L);
};
// a shirt collar and tie in the V of a jacket
const collarTie = (g: G, shirt: string, tie: string, L: string, top = 184, depth = 222) => {
  g.fillStyle = shirt; g.beginPath(); g.moveTo(112, top); g.lineTo(144, top); g.lineTo(128, depth); g.closePath(); g.fill();
  g.strokeStyle = L; g.lineWidth = 2;
  for (const k of [1, -1]) { const X = mirror(k); g.fillStyle = shirt; g.beginPath(); g.moveTo(X(113), top); g.lineTo(X(127), top + 9); g.lineTo(X(118), top + 18); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = tie; g.beginPath(); g.moveTo(124, top + 8); g.lineTo(132, top + 8); g.lineTo(131, top + 15); g.lineTo(125, top + 15); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(125, top + 15); g.lineTo(131, top + 15); g.lineTo(134, depth); g.lineTo(122, depth); g.closePath(); g.fill(); g.stroke();
};
// ribbon bars over the left breast: a row of little coloured bars
const ribbons = (g: G, x: number, y: number, rows: string[][], L: string) => {
  rows.forEach((row, j) => row.forEach((c, i) => { const xx = x + i * 9 - (row.length - 1) * 4.5 + j * 4, yy = y - j * 6; g.fillStyle = c; g.fillRect(xx - 4, yy, 8, 5); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(xx - 1, yy, 2, 5); g.strokeStyle = L; g.lineWidth = 0.8; g.strokeRect(xx - 4, yy, 8, 5); }));
};

// ---------------------------------------------------------------- the jackets
export function mmBody(g: G, s: CharSpec, L: string) {
  const o = s.outfit as MmOutfit, c = s.coat, dk = shade(c, 0.72), lt = shade(c, 1.2);
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (o === 'reefer') {
    // the naval reefer: navy doeskin, wide lapels over a white shirt and black tie, two rows of four gilt buttons
    twill(g, 0.05, true);
    collarTie(g, '#F6F4EE', '#141418', L, 184, 230);
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 2.6;
    for (const k of [1, -1]) { const X = mirror(k); g.beginPath(); g.moveTo(X(98), 186); g.lineTo(X(112), 183); g.lineTo(X(128), 236); g.lineTo(X(116), 238); g.lineTo(X(96), 210); g.lineTo(X(104), 204); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 1; g.setLineDash([2, 2]); for (const k of [1, -1]) { const X = mirror(k); g.beginPath(); g.moveTo(X(101), 188); g.lineTo(X(112), 186); g.lineTo(X(125), 232); g.stroke(); } g.setLineDash([]);
    // the double-breasted overlap: the right front's edge, then the buttons
    g.strokeStyle = L; g.lineWidth = 2.4; g.beginPath(); g.moveTo(140, 238); g.lineTo(142, 304); g.stroke();
    for (const y of [246, 262, 278, 294]) for (const x of [112, 144]) button(g, x, y, 3.6, GILT, L);
    // the breast welt pocket on the left breast, the pocket square: our hero's red silk
    g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); g.moveTo(90, 226); g.lineTo(108, 224); g.stroke();
    if (s.pocketSq) { g.fillStyle = s.pocketSq; g.strokeStyle = L; g.lineWidth = 1.6; g.beginPath(); g.moveTo(88, 227); g.lineTo(91, 210); g.lineTo(98, 217); g.lineTo(103, 207); g.lineTo(110, 225); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,220,210,0.5)'; g.beginPath(); g.moveTo(92, 214); g.lineTo(98, 217); g.lineTo(94, 223); g.closePath(); g.fill(); }
    if (s.braid) ribbons(g, 156, 222, [['#C8282E', '#F2EEE4', '#2A4AA8', '#E8C040'], ['#2A6A3A', '#8A2A6A', '#C8282E']], L);   // the admiral's rows of ribbons
    // the lower flap pockets
    for (const k of [1, -1]) { const X = mirror(k); g.fillStyle = c; g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); g.moveTo(X(82), 270); g.lineTo(X(104), 270); g.lineTo(X(104), 278); g.lineTo(X(82), 278); g.closePath(); g.fill(); g.stroke(); }
    // shoulder seams; regular officers' straight rings or the reservist's wavy rings are drawn at the cuff (arm overlay)
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(78, 196); g.quadraticCurveTo(84, 188, 96, 186); g.moveTo(178, 196); g.quadraticCurveTo(172, 188, 160, 186); g.stroke();
    baked(g, 0.32);
    return;
  }
  if (o === 'raf' || o === 'khaki') {
    // the four-pocket service dress tunic: pleated patch pockets, brass buttons, a cloth belt (RAF) or a Sam Browne (Army)
    twill(g, o === 'raf' ? 0.06 : 0.09, o === 'raf');
    collarTie(g, o === 'raf' ? '#B8C8E0' : '#C8B890', o === 'raf' ? '#141418' : '#5A4A30', L, 184, 226);
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 2.6;
    for (const k of [1, -1]) { const X = mirror(k); g.beginPath(); g.moveTo(X(98), 186); g.lineTo(X(112), 183); g.lineTo(X(127), 228); g.lineTo(X(116), 230); g.lineTo(X(96), 208); g.lineTo(X(104), 202); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = L; g.lineWidth = 2.2; g.beginPath(); g.moveTo(128, 228); g.lineTo(128, 304); g.stroke();
    for (const y of [240, 258, 284, 300]) button(g, 131, y, 3, o === 'raf' ? BRASS : '#B8964A', L);
    pocket(g, 92, 214, 24, 24, c, L, true, o === 'raf' ? BRASS : '#B8964A'); pocket(g, 140, 214, 24, 24, c, L, true, o === 'raf' ? BRASS : '#B8964A');
    pocket(g, 86, 276, 28, 22, c, L, false, o === 'raf' ? BRASS : '#B8964A'); pocket(g, 142, 276, 28, 22, c, L, false, o === 'raf' ? BRASS : '#B8964A');
    if (o === 'raf') { g.fillStyle = c; g.strokeStyle = L; g.lineWidth = 2; g.fillRect(66, 264, 124, 11); g.strokeRect(66, 264, 124, 11); g.fillStyle = BRASS; g.beginPath(); g.roundRect(121, 262, 14, 15, 2); g.fill(); g.stroke(); g.fillStyle = dk; g.fillRect(124.5, 265.5, 7, 8); }
    else { // the Sam Browne: a brown leather belt with a brass buckle and the cross strap over the right shoulder
      g.strokeStyle = L; g.lineWidth = 10; g.beginPath(); g.moveTo(160, 186); g.lineTo(96, 266); g.stroke(); g.strokeStyle = '#6A3E22'; g.lineWidth = 7; g.stroke();
      g.strokeStyle = 'rgba(255,220,180,0.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(158, 190); g.lineTo(98, 264); g.stroke();
      g.fillStyle = '#6A3E22'; g.strokeStyle = L; g.lineWidth = 2; g.fillRect(66, 262, 124, 12); g.strokeRect(66, 262, 124, 12); g.fillStyle = '#C8A040'; g.beginPath(); g.roundRect(120, 260, 16, 16, 2); g.fill(); g.stroke(); g.fillStyle = '#6A3E22'; g.fillRect(124, 264, 8, 8);
    }
    if (s.braid) ribbons(g, 104, 206, [['#C8282E', '#2A4AA8', '#E8C040']], L);
    baked(g, 0.3);
    return;
  }
  if (o === 'battledress') {
    // the Royal Marines battledress blouse: khaki serge, open collar over a shirt and tie, pleated chest pockets, the waistband
    twill(g, 0.1);
    collarTie(g, '#C8B890', '#5A4A30', L, 184, 220);
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 2.6;
    for (const k of [1, -1]) { const X = mirror(k); g.beginPath(); g.moveTo(X(96), 186); g.lineTo(X(112), 182); g.lineTo(X(126), 214); g.lineTo(X(116), 220); g.lineTo(X(98), 204); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = L; g.lineWidth = 2.2; g.beginPath(); g.moveTo(130, 214); g.lineTo(130, 280); g.stroke();
    pocket(g, 92, 216, 24, 24, c, L, true, ''); pocket(g, 140, 216, 24, 24, c, L, true, '');
    g.fillStyle = c; g.strokeStyle = L; g.lineWidth = 2.4; g.fillRect(66, 278, 124, 14); g.strokeRect(66, 278, 124, 14);   // the waistband
    g.fillStyle = '#8A7A5A'; g.beginPath(); g.roundRect(140, 279, 16, 12, 2); g.fill(); g.stroke();
    g.fillStyle = '#C82828'; g.fillRect(70, 190, 12, 5); g.fillRect(174, 190, 12, 5);   // the red shoulder titles
    if (s.lifeJacket) lifeJacket(g, s.lifeJacket, L);
    baked(g, 0.3);
    return;
  }
  if (o === 'whites') {
    // the Spanish naval officer's summer whites: a stand collar, a single row of gilt buttons, two breast pockets, shoulder boards
    g.strokeStyle = 'rgba(120,130,170,0.12)'; g.lineWidth = 1.2; for (let k = -150; k < 150; k += 4) { g.beginPath(); g.moveTo(60 + k, 176); g.lineTo(60 + k + 140, 316); g.stroke(); }
    g.fillStyle = c; g.strokeStyle = L; g.lineWidth = 2.4; g.beginPath(); g.roundRect(104, 180, 48, 14, 4); g.fill(); g.stroke();
    g.strokeStyle = L; g.lineWidth = 2.2; g.beginPath(); g.moveTo(128, 194); g.lineTo(128, 304); g.stroke();
    for (const y of [204, 226, 248, 270, 292]) button(g, 128, y, 3.6, GILT, L);
    pocket(g, 94, 214, 24, 22, c, L, true, GILT); pocket(g, 138, 214, 24, 22, c, L, true, GILT);
    for (const k of [1, -1]) { const X = mirror(k); g.fillStyle = '#1A1E30'; g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); g.moveTo(X(74), 192); g.lineTo(X(104), 186); g.lineTo(X(105), 194); g.lineTo(X(76), 201); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = GILT; g.lineWidth = 2.2; for (const d of [0, 4]) { g.beginPath(); g.moveTo(X(78), 196 - d * 0.2 + d); g.lineTo(X(101), 190.5 + d); g.stroke(); } }
    ribbons(g, 106, 206, [['#C8282E', '#E8C040', '#C8282E']], L);
    baked(g, 0.22);
    return;
  }
  if (o === 'trench') {
    // the trench coat: gabardine, wide lapels and a storm flap, two rows of buttons, epaulettes, the belt with its buckle
    twill(g, 0.08);
    g.fillStyle = '#E8E2D2'; g.beginPath(); g.moveTo(114, 184); g.lineTo(142, 184); g.lineTo(128, 210); g.closePath(); g.fill();
    g.fillStyle = '#5A2A2A'; g.strokeStyle = L; g.lineWidth = 1.6; g.beginPath(); g.moveTo(125, 192); g.lineTo(131, 192); g.lineTo(132, 210); g.lineTo(124, 210); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 2.8;
    for (const k of [1, -1]) { const X = mirror(k); g.beginPath(); g.moveTo(X(88), 188); g.lineTo(X(112), 182); g.lineTo(X(130), 228); g.lineTo(X(112), 238); g.lineTo(X(90), 214); g.lineTo(X(100), 204); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = c; g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); g.moveTo(144, 196); g.lineTo(176, 200); g.lineTo(174, 232); g.lineTo(150, 228); g.closePath(); g.fill(); g.stroke();   // the gun flap
    for (const y of [244, 266]) for (const x of [112, 146]) button(g, x, y, 3.4, '#3A3226', L);
    for (const k of [1, -1]) { const X = mirror(k); g.strokeStyle = L; g.lineWidth = 9; g.beginPath(); g.moveTo(X(74), 194); g.lineTo(X(104), 186); g.stroke(); g.strokeStyle = c; g.lineWidth = 6; g.stroke(); button(g, X(100), 187, 2.4, '#3A3226', L); }
    g.fillStyle = c; g.strokeStyle = L; g.lineWidth = 2.2; g.fillRect(64, 276, 128, 12); g.strokeRect(64, 276, 128, 12);
    g.fillStyle = dk; g.beginPath(); g.roundRect(118, 273, 20, 18, 3); g.fill(); g.stroke(); g.fillStyle = c; g.fillRect(122, 277, 12, 10);
    g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 1.6; for (const x of [90, 166]) { g.beginPath(); g.moveTo(x, 292); g.lineTo(x - 4, 310); g.stroke(); }
    baked(g, 0.32);
    return;
  }
  if (o === 'fisher') {
    // a striped work shirt (white and navy), open at the throat, the red faja sash wound round the waist
    g.fillStyle = '#EEE8DA'; g.fillRect(60, 176, 140, 120);
    g.fillStyle = shade(c, 1.0); for (let y = 186; y < 290; y += 11) g.fillRect(60, y, 140, 4.5);
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 1.5; for (const [x, y] of [[96, 236], [160, 246], [120, 262]] as [number, number][]) { g.beginPath(); g.moveTo(x - 10, y); g.quadraticCurveTo(x, y + 6, x + 10, y); g.stroke(); }
    g.fillStyle = '#D8B898'; g.beginPath(); g.moveTo(116, 182); g.lineTo(140, 182); g.lineTo(128, 208); g.closePath(); g.fill();   // the open throat
    g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); g.moveTo(116, 182); g.lineTo(128, 208); g.lineTo(140, 182); g.stroke();
    g.fillStyle = s.accent; g.strokeStyle = L; g.lineWidth = 2.4; g.fillRect(62, 268, 132, 20); g.strokeRect(62, 268, 132, 20);
    g.strokeStyle = shade(s.accent, 0.62); g.lineWidth = 1.6; for (const y of [273, 278, 283]) { g.beginPath(); g.moveTo(64, y); g.lineTo(192, y + 1); g.stroke(); }
    g.fillStyle = s.accent; g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); g.moveTo(166, 284); g.lineTo(176, 312); g.lineTo(168, 314); g.lineTo(160, 288); g.closePath(); g.fill(); g.stroke();   // the sash's tail
    baked(g, 0.26);
    return;
  }
  if (o === 'sweater') {
    // the white submarine sweater: thick oiled wool, a high roll neck, cable ribs down the front, a ribbed hem
    g.fillStyle = c; g.fillRect(60, 176, 140, 120);
    g.strokeStyle = 'rgba(120,110,90,0.32)'; g.lineWidth = 1.6; for (let x = 70; x < 196; x += 8) { g.beginPath(); g.moveTo(x, 196); g.lineTo(x, 290); g.stroke(); }
    g.strokeStyle = 'rgba(110,100,80,0.45)'; g.lineWidth = 2.2; for (const x0 of [108, 148]) for (let y = 200; y < 284; y += 12) { g.beginPath(); g.moveTo(x0 - 6, y); g.quadraticCurveTo(x0, y + 6, x0 + 6, y + 12); g.moveTo(x0 + 6, y); g.quadraticCurveTo(x0, y + 6, x0 - 6, y + 12); g.stroke(); }
    g.fillStyle = shade(c, 0.94); g.strokeStyle = L; g.lineWidth = 2.6; g.beginPath(); g.roundRect(98, 176, 60, 22, 8); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(110,100,80,0.45)'; g.lineWidth = 1.4; for (let x = 102; x < 156; x += 4.5) { g.beginPath(); g.moveTo(x, 180); g.lineTo(x, 196); g.stroke(); }
    g.fillStyle = shade(c, 0.92); g.strokeStyle = L; g.lineWidth = 2.2; g.fillRect(62, 280, 132, 14); g.strokeRect(62, 280, 132, 14);
    baked(g, 0.3);
    return;
  }
  if (o === 'duffle') {
    // the captain's navy duffle coat: heavy melton, a deep yoke, wooden toggles on rope loops, patch pockets
    twill(g, 0.07, true);
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 2.4; g.beginPath(); g.moveTo(72, 190); g.quadraticCurveTo(128, 182, 184, 190); g.lineTo(184, 214); g.quadraticCurveTo(128, 206, 72, 214); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#E8E2D2'; g.beginPath(); g.moveTo(118, 184); g.lineTo(138, 184); g.lineTo(128, 200); g.closePath(); g.fill();
    g.strokeStyle = L; g.lineWidth = 2.2; g.beginPath(); g.moveTo(130, 200); g.lineTo(132, 304); g.stroke();
    for (const y of [222, 248, 274]) { g.strokeStyle = '#C8B890'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(118, y); g.lineTo(140, y + 1); g.stroke(); g.fillStyle = '#B8864A'; g.strokeStyle = L; g.lineWidth = 1.6; g.beginPath(); g.roundRect(122, y - 3, 13, 6.5, 3); g.fill(); g.stroke(); }
    pocket(g, 82, 264, 30, 26, c, L, false, ''); pocket(g, 146, 264, 30, 26, c, L, false, '');
    baked(g, 0.32);
    return;
  }
}
// the inflatable life jacket over the battledress: two pale yellow chest bladders, the collar ring, the tapes and the pocket
function lifeJacket(g: G, col: string, L: string) {
  const dk = shade(col, 0.72), lt = shade(col, 1.15);
  g.fillStyle = col; g.strokeStyle = L; g.lineWidth = 3;
  for (const k of [1, -1]) { const X = mirror(k); g.beginPath(); g.moveTo(X(84), 196); g.bezierCurveTo(X(76), 230, X(80), 268, X(104), 270); g.quadraticCurveTo(X(124), 270, X(124), 246); g.lineTo(X(122), 208); g.quadraticCurveTo(X(110), 192, X(84), 196); g.closePath(); g.fill(); g.stroke(); }
  // the collar bladder round the back of the neck
  g.beginPath(); g.moveTo(92, 194); g.quadraticCurveTo(128, 172, 164, 194); g.quadraticCurveTo(128, 186, 92, 194); g.closePath(); g.fill(); g.stroke();
  // the stitched seams and the puffy highlights
  g.strokeStyle = dk; g.lineWidth = 1.4; g.setLineDash([3, 2.4]); for (const k of [1, -1]) { const X = mirror(k); g.beginPath(); g.moveTo(X(92), 206); g.bezierCurveTo(X(86), 234, X(90), 258, X(106), 262); g.stroke(); } g.setLineDash([]);
  g.fillStyle = 'rgba(255,255,240,0.5)'; for (const k of [1, -1]) { const X = mirror(k); g.beginPath(); g.ellipse(X(98), 222, 6, 14, k * 0.2, 0, 7); g.fill(); }
  // the tie tapes across, the mouthpiece tube
  g.strokeStyle = L; g.lineWidth = 6; g.beginPath(); g.moveTo(104, 256); g.lineTo(152, 256); g.stroke(); g.strokeStyle = '#E8E0C8'; g.lineWidth = 3.4; g.stroke();
  g.strokeStyle = L; g.lineWidth = 5; g.beginPath(); g.moveTo(140, 210); g.quadraticCurveTo(150, 226, 146, 238); g.stroke(); g.strokeStyle = '#3A3A3A'; g.lineWidth = 2.6; g.stroke();
  g.fillStyle = lt; g.strokeStyle = L; g.lineWidth = 1.6; g.beginPath(); g.roundRect(92, 236, 18, 14, 2); g.fill(); g.stroke();
}

// ---------------------------------------------------------------- the rank lace at the cuff (drawn over the end of the arm)
// a reservist's wavy gold rings or a regular's straight rings, on a navy cuff, just above the mitten
export function mmCuff(g: G, s: CharSpec, x: number, y: number, ang: number, L: string) {
  if (s.outfit !== 'reefer' || !s.cuff) return;
  g.save(); g.translate(x, y); g.rotate(-ang);
  const n = s.cuff === 'admiral' ? 3 : 2;
  g.fillStyle = s.coat; g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); g.roundRect(-9, -30, 18, 20, 4); g.fill(); g.stroke();
  for (let i = 0; i < n; i++) {
    const yy = -14 - i * 5;
    g.strokeStyle = GILT; g.lineWidth = s.cuff === 'admiral' && i === 0 ? 3.6 : 2.2;
    g.beginPath(); if (s.cuff === 'wavy') { for (let xx = -8; xx <= 8; xx += 1) { const w = Math.sin(xx * 1.1) * 1.3; if (xx === -8) g.moveTo(xx, yy + w); else g.lineTo(xx, yy + w); } } else { g.moveTo(-8, yy); g.lineTo(8, yy); }
    g.stroke();
  }
  g.restore();
}

// ---------------------------------------------------------------- the caps
// a peaked service cap: crown in the uniform colour (navy, RAF blue-grey, khaki, or a white top), a dark band, a gold badge, the
// peak black (navy, RAF) or brown (Army); the admiral's peak carries a row of gold oak leaves
export function mmHat(g: G, s: CharSpec, hx: number, hy: number, L: string): boolean {
  if (s.hat !== 'navycap') return false;
  const hc = s.hatCol ?? '#1E2236', peak = s.peakCol ?? '#141216', band = s.bandCol ?? '#141216';
  g.lineWidth = 6.5; g.strokeStyle = L;
  // the crown: a wide stiffened top, tilted a little forward
  g.fillStyle = hc; g.beginPath(); g.moveTo(hx - 74, hy - 66); g.quadraticCurveTo(hx - 116, hy - 108, hx - 50, hy - 122); g.quadraticCurveTo(hx + 10, hy - 132, hx + 108, hy - 112);
  g.quadraticCurveTo(hx + 114, hy - 86, hx + 74, hy - 66); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(hx - 70, hy - 110); g.quadraticCurveTo(hx, hy - 124, hx + 80, hy - 112); g.stroke();
  // the band
  g.fillStyle = band; g.strokeStyle = L; g.lineWidth = 4; g.beginPath(); g.roundRect(hx - 76, hy - 82, 152, 22, 6); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 1; for (let x = hx - 72; x < hx + 72; x += 4) { g.beginPath(); g.moveTo(x, hy - 80); g.lineTo(x + 2, hy - 62); g.stroke(); }
  // the badge: a gold wreath round a little anchor (navy), a spread of wings (RAF) or a plain gilt star (Army); no real crest
  const bx = hx + 4, by = hy - 84;
  g.fillStyle = s.badge === 'none' ? 'rgba(0,0,0,0)' : GILT; g.strokeStyle = GILT_DK; g.lineWidth = 1.6;
  if (s.badge === 'wings') { g.beginPath(); g.moveTo(bx, by - 6); g.quadraticCurveTo(bx - 22, by - 16, bx - 34, by - 6); g.quadraticCurveTo(bx - 18, by - 2, bx, by + 4); g.quadraticCurveTo(bx + 18, by - 2, bx + 34, by - 6); g.quadraticCurveTo(bx + 22, by - 16, bx, by - 6); g.fill(); g.stroke(); g.beginPath(); g.arc(bx, by - 8, 6, 0, 7); g.fill(); g.stroke(); }
  else if (s.badge === 'star') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14; g.lineTo(bx + Math.cos(a) * r, by - 6 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }
  else if (s.badge !== 'none') {
    for (const k of [-1, 1]) for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + k * (0.5 + i * 0.36); g.beginPath(); g.ellipse(bx + Math.cos(a) * 16, by - 6 - Math.sin(a) * -14 * 0.9, 4.2, 2.2, a, 0, 7); g.fill(); g.stroke(); }
    g.strokeStyle = GILT; g.lineWidth = 2.6; g.beginPath(); g.moveTo(bx, by - 16); g.lineTo(bx, by + 2); g.moveTo(bx - 6, by - 10); g.lineTo(bx + 6, by - 10); g.stroke();
    g.beginPath(); g.arc(bx, by - 4, 7, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = '#C8282E'; g.beginPath(); g.arc(bx, by - 20, 3.4, 0, 7); g.fill();
  }
  // the peak
  g.fillStyle = peak; g.strokeStyle = L; g.lineWidth = 4.5; g.beginPath(); g.moveTo(hx - 60, hy - 60); g.quadraticCurveTo(hx + 4, hy - 34, hx + 70, hy - 60); g.quadraticCurveTo(hx, hy - 54, hx - 60, hy - 60); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.38)'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx - 34, hy - 54); g.quadraticCurveTo(hx, hy - 44, hx + 36, hy - 54); g.stroke();
  if (s.braid) { // the admiral's gold oak leaves on the peak
    g.fillStyle = GILT; g.strokeStyle = GILT_DK; g.lineWidth = 1.2; for (let i = 0; i < 9; i++) { const u = i / 8, x = hx - 50 + u * 112, y = hy - 52 + Math.sin(u * Math.PI) * 12; g.beginPath(); g.ellipse(x, y, 5, 2.6, 0.5 - u, 0, 7); g.fill(); g.stroke(); }
  }
  g.strokeStyle = L;
  return true;
}

// ---------------------------------------------------------------- the face extras: a monocle on its cord
export function mmFace(g: G, s: CharSpec, ex: number[], ey: number, L: string) {
  if (!s.monocle) return;
  const x = ex[1];
  g.strokeStyle = GILT_DK; g.lineWidth = 4.2; g.beginPath(); g.arc(x, ey, 21, 0, 7); g.stroke();
  g.strokeStyle = GILT_LT; g.lineWidth = 1.6; g.beginPath(); g.arc(x, ey, 21, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
  g.fillStyle = 'rgba(220,235,255,0.22)'; g.beginPath(); g.arc(x, ey, 19, 0, 7); g.fill();
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x - 10, ey - 6); g.lineTo(x - 4, ey - 12); g.stroke();
  g.strokeStyle = '#2A2A2A'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 14, ey + 15); g.quadraticCurveTo(x + 40, ey + 70, x + 20, ey + 110); g.stroke();
  g.strokeStyle = L;
}

// ---------------------------------------------------------------- props in the mitten
export function mmProp(g: G, p: string, x: number, y: number, side: 1 | -1, L: string): boolean {
  if (p === 'folder') { // a buff card folder with a red diagonal band and a MOST SECRET label
    g.save(); g.translate(x + side * 4, y - 10); g.rotate(-0.15 * side);
    g.fillStyle = '#D8C08A'; g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.roundRect(-26, -34, 52, 66, 3); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.roundRect(-26, -34, 52, 66, 3); g.clip(); g.strokeStyle = '#C82828'; g.lineWidth = 9; g.beginPath(); g.moveTo(-30, 26); g.lineTo(30, -28); g.stroke(); g.restore();
    g.fillStyle = '#F4EEDC'; g.strokeStyle = L; g.lineWidth = 1.4; g.fillRect(-18, -26, 36, 12); g.strokeRect(-18, -26, 36, 12);
    g.fillStyle = '#C82828'; g.font = '900 7px Georgia'; g.textAlign = 'center'; g.fillText('MOST SECRET', 0, -17.5); g.textAlign = 'left';
    g.restore(); return true;
  }
  if (p === 'binos') { // a pair of black binoculars held low, the strap round the neck
    g.save(); g.translate(x + side * 10, y - 6);
    for (const k of [-1, 1]) { g.fillStyle = '#1E1C20'; g.strokeStyle = L; g.lineWidth = 2.6; g.beginPath(); g.roundRect(k * 10 - 8, -16, 16, 30, 4); g.fill(); g.stroke(); g.fillStyle = '#5A6A8A'; g.beginPath(); g.ellipse(k * 10, 14, 6.5, 3, 0, 0, 7); g.fill(); }
    g.fillStyle = '#3A3A40'; g.fillRect(-4, -6, 8, 10); g.strokeStyle = '#E8E8F0'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-14, -10); g.lineTo(-14, 6); g.stroke();
    g.restore(); return true;
  }
  if (p === 'teacup') { // a white china teacup on its saucer, a gold rim
    g.save(); g.translate(x + side * 8, y - 6);
    g.fillStyle = '#F6F4EE'; g.strokeStyle = L; g.lineWidth = 2.4; g.beginPath(); g.ellipse(0, 6, 20, 5, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-12, -10); g.quadraticCurveTo(-12, 6, 0, 6); g.quadraticCurveTo(12, 6, 12, -10); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = GILT; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-12, -9); g.lineTo(12, -9); g.stroke();
    g.strokeStyle = L; g.lineWidth = 2.2; g.beginPath(); g.arc(14, -3, 4.5, -1.4, 1.4); g.stroke();
    g.fillStyle = '#8A5A2A'; g.beginPath(); g.ellipse(0, -9.5, 10, 2.2, 0, 0, 7); g.fill();
    g.restore(); return true;
  }
  if (p === 'brolly') { // a furled black umbrella with a crook handle (the passers-by in S7 hold theirs open: a set prop)
    g.save(); g.translate(x, y); g.rotate(0.3 * side);
    g.strokeStyle = L; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -6); g.lineTo(0, 64); g.stroke(); g.strokeStyle = '#1E1C22'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 8); g.lineTo(0, 54); g.stroke();
    g.strokeStyle = '#6A4228'; g.lineWidth = 4.5; g.beginPath(); g.arc(-7, -6, 7, 0, Math.PI, true); g.stroke();
    g.restore(); return true;
  }
  if (p === 'capheld') { // a sailor's cap held at the chest, crown out (hats off at the committal)
    g.save(); g.translate(x + side * 6, y - 4);
    g.fillStyle = '#1E2236'; g.strokeStyle = L; g.lineWidth = 2.6; g.beginPath(); g.ellipse(0, 0, 22, 10, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#141216'; g.beginPath(); g.roundRect(-18, 2, 36, 7, 2); g.fill(); g.stroke();
    g.restore(); return true;
  }
  return false;
}
