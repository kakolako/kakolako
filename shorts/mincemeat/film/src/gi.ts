// GHOST ARMY KIT (France and the Rhine, 1944-45): a costume kit for the character painter, hooked into draw.ts like the arctic kit.
// References (PRODUCTION_BRIEF.md, section 2):
// - US M-1943 field jacket: olive drab shade 7 cotton sateen, a concealed button fly, a collar with a throat tab, two
//   flapped chest pockets and two slash-flap lower pockets, shoulder straps, a waist drawstring (Wikipedia "M-1943 uniform";
//   ghostarmy.org photo collection of the 603rd Camouflage Engineers in the field).
// - M-1936 pistol belt: khaki web with brass eyelets, the M-1910 canteen in its khaki cover on the right hip, a first-aid
//   pouch; M-1943 "double buckle" combat boots in russet rough-out leather; wool OD trousers.
// - M1 steel helmet: a round pot with a narrow flared brim, the rim seam at the back, the khaki web chin strap hanging
//   unfastened or hooked over the brim at the back; flat OD paint with a gritty finish. Our hero has a red paint smear on his.
// - Tank crews: the M-1938 composite tanker's helmet (fibre shell with ventilation holes, leather ear flaps) with M1944
//   goggles on the brow, the "tanker" winter combat jacket (khaki poplin, knit collar, knit cuffs and waist, a zip front,
//   slash pockets).
// - Radio men: the OD wool flannel shirt with the sleeves rolled, a tie tucked between the second and third buttons, the
//   garrison (overseas) cap.
// - French farmers, 1944: the "bleu de travail" chore jacket (blue moleskin, three patch pockets), a beret; the second in a
//   brown wool waistcoat over a collarless shirt, a flat cap, a big moustache.
// - The German listener and officer wear the plain field-grey 'tunic' of draw.ts (no insignia anywhere); the listener's M43
//   field cap here, the officer a plain grey peaked cap.
import type { CharSpec } from './draw';

export type GiOutfit = 'gi' | 'tanker' | 'gishirt' | 'bleu' | 'gilet';
export const isGi = (s: CharSpec) => ['gi', 'tanker', 'gishirt', 'bleu', 'gilet'].includes(s.outfit as string);
type G = CanvasRenderingContext2D;
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1, 7), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
};
const WEB = '#A8976A', WEB_DK = '#7E7050', WEB_LT = '#C8B88E', BRASS = '#B8963A', BRASS_LT = '#E8D088', BOOT = '#6A4A30', BOOT_DK = '#4A3020';
const hsh = (i: number) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); };

// cotton sateen: a fine diagonal twill and a few soft folds
const twill = (g: G, a: number) => { g.strokeStyle = `rgba(20,20,8,${a})`; g.lineWidth = 1.2; for (let k = -150; k < 150; k += 3.6) { g.beginPath(); g.moveTo(60 + k, 176); g.lineTo(60 + k + 140, 316); g.stroke(); } };
const flapPocket = (g: G, x: number, y: number, w: number, h: number, col: string, L: string, btn = true) => {
  g.fillStyle = shade(col, 0.9); g.strokeStyle = L; g.lineWidth = 2.2; g.beginPath(); g.roundRect(x, y, w, h, 2.5); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,250,220,0.16)'; g.lineWidth = 1; g.setLineDash([2.2, 2.2]); g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, h - 4, 2); g.stroke(); g.setLineDash([]);
  g.fillStyle = col; g.strokeStyle = L; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - 1, y - 1); g.lineTo(x + w + 1, y - 1); g.lineTo(x + w + 1, y + 7); g.quadraticCurveTo(x + w / 2, y + 10.5, x - 1, y + 7); g.closePath(); g.fill(); g.stroke();
  if (btn) { g.fillStyle = '#3A3424'; g.beginPath(); g.arc(x + w / 2, y + 6, 2.3, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,220,0.4)'; g.beginPath(); g.arc(x + w / 2 - 0.7, y + 5.3, 0.8, 0, 7); g.fill(); }
};
// the M-1936 pistol belt with its eyelets, the brass-wire buckle; the canteen on the right hip, the first-aid pouch
const pistolBelt = (g: G, L: string, y = 264, gear = true) => {
  g.fillStyle = WEB; g.strokeStyle = L; g.lineWidth = 2; g.fillRect(70, y, 116, 12); g.strokeRect(70, y, 116, 12);
  g.strokeStyle = WEB_DK; g.lineWidth = 0.8; for (const yy of [y + 2.5, y + 9.5]) { g.beginPath(); g.moveTo(70, yy); g.lineTo(186, yy); g.stroke(); }
  g.fillStyle = '#2A2618'; for (let x = 74; x < 184; x += 6) { g.beginPath(); g.arc(x, y + 11, 0.9, 0, 7); g.fill(); }   // the row of eyelets along the bottom
  g.fillStyle = BRASS; g.strokeStyle = L; g.lineWidth = 1.5; g.beginPath(); g.roundRect(120, y - 2, 16, 16, 2); g.fill(); g.stroke();
  g.fillStyle = WEB_DK; g.fillRect(123.5, y + 1.5, 9, 9); g.fillStyle = BRASS_LT; g.fillRect(121.5, y - 0.5, 6, 1.3);
  if (!gear) return;
  // the first-aid pouch, left front
  g.fillStyle = WEB; g.strokeStyle = L; g.lineWidth = 1.8; g.beginPath(); g.roundRect(90, y + 10, 16, 15, 2); g.fill(); g.stroke();
  g.fillStyle = WEB_DK; g.beginPath(); g.moveTo(90.8, y + 10.8); g.lineTo(105.2, y + 10.8); g.lineTo(105.2, y + 16); g.lineTo(90.8, y + 16); g.closePath(); g.fill();
  g.fillStyle = BRASS; g.beginPath(); g.arc(98, y + 15, 1.5, 0, 7); g.fill();
  // the canteen in its khaki felt-lined cover, right hip
  g.fillStyle = '#8E8060'; g.strokeStyle = L; g.lineWidth = 3.2; g.beginPath(); g.ellipse(170, y + 28, 15, 20, -0.08, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#6E6248'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(170, y + 9); g.lineTo(170, y + 47); g.stroke();
  g.fillStyle = '#7E7254'; g.strokeStyle = L; g.lineWidth = 1.6; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(170 + k * 1, y + 10); g.lineTo(170 + k * 13, y + 10); g.lineTo(170 + k * 12, y + 20); g.quadraticCurveTo(170 + k * 6, y + 23, 170 + k * 1, y + 20); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#2A2618'; for (const k of [-1, 1]) { g.beginPath(); g.arc(170 + k * 7, y + 17, 1.6, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(255,245,215,0.3)'; g.lineWidth = 2; g.beginPath(); g.ellipse(174, y + 30, 7, 12, -0.08, Math.PI * 1.25, Math.PI * 1.85); g.stroke();
};
// paint spatter on the hero's jacket: cadmium red, white and a little blue, from the decoy shop
const spatter = (g: G) => { for (let i = 0; i < 26; i++) { const x = 86 + hsh(i) * 86, y = 192 + hsh(i + 40) * 98, r = 1 + hsh(i + 9) * 2.4; g.fillStyle = ['#C8282E', '#F2EEE2', '#C8282E', '#4A6AB8', '#E8C040'][i % 5]; g.beginPath(); g.ellipse(x, y, r, r * (0.6 + hsh(i + 3) * 0.4), hsh(i + 5) * 3, 0, 7); g.fill(); } };

// ---------------------------------------------------------------- legs: wool trousers and two-buckle boots (GIs); work trousers
export function giLeg(g: G, s: CharSpec, B: (u: number) => number[], fx: number, fy: number, side: number, L: string) {
  const seg = (u0: number, u1: number) => { g.beginPath(); for (let u = u0; u <= u1 + 0.001; u += 0.02) { const [x, y] = B(u); if (u === u0) g.moveTo(x, y); else g.lineTo(x, y); } };
  g.lineCap = 'round';
  const tr = s.trousers, o = s.outfit as GiOutfit, french = o === 'bleu' || o === 'gilet';
  g.strokeStyle = L; g.lineWidth = 17; seg(0, french ? 0.93 : 0.76); g.stroke();
  g.strokeStyle = tr; g.lineWidth = 11; seg(0.02, french ? 0.92 : 0.75); g.stroke();
  g.strokeStyle = 'rgba(255,250,225,0.13)'; g.lineWidth = 2.2; { const a = B(0.08), b = B(0.7); g.beginPath(); g.moveTo(a[0] - 3, a[1]); g.lineTo(b[0] - 3, b[1]); g.stroke(); }
  g.strokeStyle = 'rgba(10,10,4,0.32)'; g.lineWidth = 1.4; for (const u of [0.34, 0.52]) { const [x, y] = B(u); g.beginPath(); g.moveTo(x - 5, y - 2); g.quadraticCurveTo(x, y + 2, x + 5, y - 1); g.stroke(); }   // creases at the knee
  if (french) { // heavy black leather work boots, the trouser cuff over them
    g.fillStyle = L; g.beginPath(); g.ellipse(fx + 5 * side, fy + 1, 17, 8.5, 0, 0, 7); g.fill();
    g.fillStyle = '#2A2220'; g.beginPath(); g.ellipse(fx + 5 * side, fy - 0.5, 14, 6, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,235,205,0.35)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(fx + 4 * side, fy - 2.5, 7, 2, 0, Math.PI * 1.1, Math.PI * 1.75); g.stroke();
    g.strokeStyle = L; return;
  }
  // the boot: a russet rough-out upper, the cuff with two buckled straps, a toe cap, a thick sole
  g.strokeStyle = L; g.lineWidth = 19; seg(0.72, 0.97); g.stroke();
  g.strokeStyle = BOOT; g.lineWidth = 14; seg(0.73, 0.96); g.stroke();
  for (const u of [0.77, 0.84]) { const [x, y] = B(u); g.fillStyle = BOOT_DK; g.strokeStyle = L; g.lineWidth = 1.2; g.fillRect(x - 8, y - 2.2, 16, 4.4); g.strokeRect(x - 8, y - 2.2, 16, 4.4); g.fillStyle = '#B8B4A8'; g.fillRect(x + side * 4 - 2, y - 2.6, 4, 5.2); }
  g.fillStyle = L; g.beginPath(); g.ellipse(fx + 5 * side, fy + 1, 17, 8.5, 0, 0, 7); g.fill();
  g.fillStyle = BOOT; g.beginPath(); g.ellipse(fx + 5 * side, fy - 0.5, 14, 6.2, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 1.3; g.beginPath(); g.arc(fx + 11 * side, fy - 0.5, 5.5, Math.PI * 0.6, Math.PI * 1.4); g.stroke();
  g.fillStyle = '#2A1E16'; g.fillRect(fx + 5 * side - 16, fy + 4.5, 32, 3.5);
  g.strokeStyle = 'rgba(255,225,190,0.3)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(fx + 3 * side, fy - 2.5, 7, 2, 0, Math.PI * 1.1, Math.PI * 1.75); g.stroke();
  g.strokeStyle = L;
}

// ---------------------------------------------------------------- the jacket, the shirt, the chore coat
export function giBody(g: G, s: CharSpec, L: string) {
  const o = s.outfit as GiOutfit, c = s.coat, dk = shade(c, 0.76), lt = shade(c, 1.16);
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (o === 'gi') {
    twill(g, 0.12);
    // the waist drawstring gathers the cloth: soft folds above and below the belt
    g.strokeStyle = 'rgba(15,15,5,0.25)'; g.lineWidth = 1.6; for (const x of [92, 104, 150, 162]) { g.beginPath(); g.moveTo(x, 246); g.quadraticCurveTo(x + 3, 255, x + 1, 263); g.stroke(); }
    // the collar, open at the throat over the wool shirt, the throat tab
    g.fillStyle = '#6E5E44'; g.beginPath(); g.moveTo(114, 184); g.lineTo(142, 184); g.lineTo(128, 204); g.closePath(); g.fill();
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 2.8;
    for (const k of [1, -1]) { const X = (x: number) => (k > 0 ? x : 256 - x); g.beginPath(); g.moveTo(X(94), 186); g.lineTo(X(114), 182); g.lineTo(X(128), 206); g.lineTo(X(118), 214); g.lineTo(X(100), 200); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = 'rgba(255,250,220,0.2)'; g.lineWidth = 1; g.setLineDash([2, 2]); for (const k of [1, -1]) { const X = (x: number) => (k > 0 ? x : 256 - x); g.beginPath(); g.moveTo(X(97), 188); g.lineTo(X(114), 185); g.lineTo(X(125), 204); g.stroke(); } g.setLineDash([]);
    // the concealed fly: a double row of stitching down the front
    g.strokeStyle = L; g.lineWidth = 2.4; g.beginPath(); g.moveTo(133, 208); g.lineTo(133, 304); g.stroke();
    g.strokeStyle = 'rgba(255,250,220,0.2)'; g.lineWidth = 1; g.setLineDash([2.2, 2.2]); g.beginPath(); g.moveTo(129, 210); g.lineTo(129, 302); g.stroke(); g.setLineDash([]);
    // the shoulder straps, buttoned at the collar
    for (const [x0, x1] of [[86, 104], [170, 152]] as [number, number][]) { g.strokeStyle = L; g.lineWidth = 9; g.beginPath(); g.moveTo(x0, 192); g.lineTo(x1, 186); g.stroke(); g.strokeStyle = dk; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, 192); g.lineTo(x1, 186); g.stroke(); g.fillStyle = '#3A3424'; g.beginPath(); g.arc(x1 + (x0 < 128 ? -3 : 3), 187, 1.8, 0, 7); g.fill(); }
    // two flapped chest pockets, two lower pockets with slanted flaps
    flapPocket(g, 92, 214, 26, 24, c, L); flapPocket(g, 140, 214, 26, 24, c, L);
    for (const k of [1, -1]) { const X = (x: number) => (k > 0 ? x : 256 - x); g.fillStyle = c; g.strokeStyle = L; g.lineWidth = 2.2; g.beginPath(); g.moveTo(X(88), 282); g.lineTo(X(118), 280); g.lineTo(X(118), 289); g.lineTo(X(88), 291); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#3A3424'; g.beginPath(); g.arc(X(103), 286, 2, 0, 7); g.fill(); }
    if (s.spatter) spatter(g);
    pistolBelt(g, L, 264, !s.handFront);
    // the baked shade across the width: lit edge, dark far edge
    const sg = g.createLinearGradient(80, 0, 178, 0); sg.addColorStop(0, 'rgba(255,250,220,0.06)'); sg.addColorStop(0.6, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(10,10,30,0.3)'); g.fillStyle = sg; g.fillRect(70, 176, 120, 140);
    return;
  }
  if (o === 'tanker') {
    // the winter combat jacket: khaki poplin, a ribbed knit collar, a zip, slash pockets, a knit waistband
    twill(g, 0.08);
    g.strokeStyle = 'rgba(20,16,4,0.22)'; g.lineWidth = 1.8; for (const [x, y] of [[96, 230], [158, 236], [110, 252], [148, 214]] as [number, number][]) { g.beginPath(); g.moveTo(x - 9, y); g.quadraticCurveTo(x, y + 5, x + 10, y - 1); g.stroke(); }   // puffy folds of the blanket lining
    const knit = (x: number, y: number, w: number, h: number) => { g.fillStyle = '#4A4430'; g.strokeStyle = L; g.lineWidth = 2.2; g.beginPath(); g.roundRect(x, y, w, h, 4); g.fill(); g.stroke(); g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 1.2; for (let xx = x + 3; xx < x + w - 1; xx += 3.2) { g.beginPath(); g.moveTo(xx, y + 2); g.lineTo(xx, y + h - 2); g.stroke(); } g.strokeStyle = 'rgba(255,255,220,0.12)'; g.lineWidth = 0.9; for (let xx = x + 4.5; xx < x + w - 1; xx += 3.2) { g.beginPath(); g.moveTo(xx, y + 2); g.lineTo(xx, y + h - 2); g.stroke(); } };
    knit(100, 180, 56, 14);
    g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 194); g.lineTo(128, 290); g.stroke();
    g.strokeStyle = '#8A8A80'; g.lineWidth = 2.6; g.setLineDash([2, 1.6]); g.beginPath(); g.moveTo(128, 196); g.lineTo(128, 288); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#B8B8B0'; g.strokeStyle = L; g.lineWidth = 1.2; g.beginPath(); g.roundRect(125, 208, 6, 10, 1.5); g.fill(); g.stroke();   // the zip pull
    for (const k of [1, -1]) { const X = (x: number) => (k > 0 ? x : 256 - x); g.strokeStyle = L; g.lineWidth = 2.2; g.beginPath(); g.moveTo(X(98), 238); g.lineTo(X(108), 270); g.stroke(); g.fillStyle = dk; g.beginPath(); g.moveTo(X(98), 238); g.lineTo(X(102), 237); g.lineTo(X(111), 268); g.lineTo(X(108), 270); g.closePath(); g.fill(); }
    knit(80, 284, 96, 14);
    const sg = g.createLinearGradient(80, 0, 178, 0); sg.addColorStop(0, 'rgba(255,250,220,0.06)'); sg.addColorStop(0.6, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(10,10,30,0.3)'); g.fillStyle = sg; g.fillRect(70, 176, 120, 140);
    return;
  }
  if (o === 'gishirt') {
    // the OD wool flannel shirt: a pointed collar, the khaki tie tucked in, two flapped pockets, a button front
    twill(g, 0.06);
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 2.6;
    for (const k of [1, -1]) { const X = (x: number) => (k > 0 ? x : 256 - x); g.beginPath(); g.moveTo(X(104), 184); g.lineTo(X(126), 190); g.lineTo(X(116), 206); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#B8A478'; g.beginPath(); g.moveTo(124, 190); g.lineTo(132, 190); g.lineTo(131, 200); g.lineTo(125, 200); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(125, 200); g.lineTo(131, 200); g.lineTo(133, 222); g.lineTo(123, 222); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = L; g.lineWidth = 1.8; g.beginPath(); g.moveTo(128, 222); g.lineTo(128, 300); g.stroke();
    g.fillStyle = '#3A3424'; for (const y of [232, 252, 272]) { g.beginPath(); g.arc(131, y, 2, 0, 7); g.fill(); }
    flapPocket(g, 96, 212, 22, 20, c, L); flapPocket(g, 140, 212, 22, 20, c, L);
    g.fillStyle = WEB; g.strokeStyle = L; g.lineWidth = 1.8; g.fillRect(72, 266, 112, 9); g.strokeRect(72, 266, 112, 9);   // trouser belt
    g.fillStyle = BRASS; g.beginPath(); g.roundRect(122, 264.5, 12, 12, 1.5); g.fill(); g.stroke();
    const sg = g.createLinearGradient(80, 0, 178, 0); sg.addColorStop(0, 'rgba(255,250,220,0.06)'); sg.addColorStop(0.6, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(10,10,30,0.28)'); g.fillStyle = sg; g.fillRect(70, 176, 120, 140);
    return;
  }
  if (o === 'bleu') {
    // the French "bleu de travail": faded blue moleskin, a shirt collar, three patch pockets, horn buttons; faded at the seams
    g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 1.4; for (let k = -150; k < 150; k += 4) { g.beginPath(); g.moveTo(60 + k, 176); g.lineTo(60 + k + 140, 316); g.stroke(); }
    g.fillStyle = '#E8E0CC'; g.beginPath(); g.moveTo(112, 184); g.lineTo(144, 184); g.lineTo(128, 206); g.closePath(); g.fill();
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 2.6;
    for (const k of [1, -1]) { const X = (x: number) => (k > 0 ? x : 256 - x); g.beginPath(); g.moveTo(X(96), 186); g.lineTo(X(114), 183); g.lineTo(X(126), 210); g.lineTo(X(112), 220); g.lineTo(X(98), 202); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = L; g.lineWidth = 2.2; g.beginPath(); g.moveTo(130, 210); g.lineTo(130, 304); g.stroke();
    g.fillStyle = '#3A2E24'; for (const y of [226, 248, 270, 292]) { g.beginPath(); g.arc(134, y, 2.6, 0, 7); g.fill(); }
    for (const [x, y, w, h] of [[94, 222, 22, 20], [88, 264, 28, 24], [142, 264, 28, 24]] as [number, number, number, number][]) { g.fillStyle = shade(c, 0.92); g.strokeStyle = L; g.lineWidth = 2.2; g.beginPath(); g.roundRect(x, y, w, h, 2); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath(); g.moveTo(x + 2, y + 3); g.lineTo(x + w - 2, y + 3); g.stroke(); g.setLineDash([]); }
    g.strokeStyle = '#C8A040'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(100, 224); g.lineTo(100, 214); g.stroke();   // a carpenter's pencil in the pocket
    g.fillStyle = 'rgba(255,255,255,0.1)'; g.beginPath(); g.ellipse(146, 240, 10, 20, 0.2, 0, 7); g.fill();   // faded at the chest
    const sg = g.createLinearGradient(80, 0, 178, 0); sg.addColorStop(0, 'rgba(255,250,220,0.05)'); sg.addColorStop(0.6, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(10,10,40,0.3)'); g.fillStyle = sg; g.fillRect(70, 176, 120, 140);
    return;
  }
  if (o === 'gilet') {
    // a collarless striped shirt, the sleeves rolled; a brown wool waistcoat with a watch chain
    g.fillStyle = '#EAE2D0'; g.fillRect(60, 176, 140, 120);
    g.strokeStyle = 'rgba(70,80,120,0.35)'; g.lineWidth = 1.4; for (let x = 66; x < 196; x += 7) { g.beginPath(); g.moveTo(x, 176); g.lineTo(x, 296); g.stroke(); }
    g.fillStyle = c; g.strokeStyle = L; g.lineWidth = 2.6;
    for (const k of [1, -1]) { const X = (x: number) => (k > 0 ? x : 256 - x); g.beginPath(); g.moveTo(X(84), 192); g.lineTo(X(112), 188); g.lineTo(X(127), 230); g.lineTo(X(127), 292); g.lineTo(X(86), 296); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = 'rgba(255,240,210,0.1)'; g.lineWidth = 1.2; for (let k = -100; k < 100; k += 4) { g.beginPath(); g.moveTo(80 + k, 188); g.lineTo(80 + k + 100, 296); g.stroke(); }
    g.fillStyle = '#C8B070'; for (const y of [240, 256, 272]) { g.beginPath(); g.arc(122, y, 2.6, 0, 7); g.fill(); }
    g.strokeStyle = '#D8C070'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(122, 256); g.quadraticCurveTo(140, 266, 156, 258); g.stroke();
    g.fillStyle = shade(c, 0.8); g.strokeStyle = L; g.lineWidth = 1.8; for (const x of [96, 142]) { g.beginPath(); g.moveTo(x, 262); g.lineTo(x + 18, 262); g.stroke(); }
    const sg = g.createLinearGradient(80, 0, 178, 0); sg.addColorStop(0, 'rgba(255,250,220,0.05)'); sg.addColorStop(0.6, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(10,10,40,0.3)'); g.fillStyle = sg; g.fillRect(70, 176, 120, 140);
    return;
  }
}

// ---------------------------------------------------------------- the M1 helmet, the tanker's helmet, the beret, the caps
export function giHat(g: G, s: CharSpec, hx: number, hy: number, L: string, headClip: () => void): boolean {
  const hc = s.hatCol ?? '#4E5236';
  if (s.hat === 'm1') {
    const dk = shade(hc, 0.62), lt = shade(hc, 1.25);
    // the liner's edge and sweatband show under the brim at the forehead
    if (!s.back) { g.save(); headClip(); g.clip(); g.strokeStyle = '#3A3020'; g.lineWidth = 7; g.beginPath(); g.ellipse(hx, hy - 50, 92, 20, 0, 0.15, Math.PI - 0.15); g.stroke(); g.restore(); g.strokeStyle = L; }
    const pot = () => { g.beginPath(); g.moveTo(hx - 104, hy - 40); g.quadraticCurveTo(hx - 106, hy - 52, hx - 90, hy - 66); g.bezierCurveTo(hx - 90, hy - 160, hx + 90, hy - 160, hx + 90, hy - 66); g.quadraticCurveTo(hx + 106, hy - 52, hx + 104, hy - 40); g.quadraticCurveTo(hx, hy - 34, hx - 104, hy - 40); g.closePath(); };
    g.fillStyle = hc; pot(); g.fill();
    g.save(); pot(); g.clip();
    const gr = g.createLinearGradient(hx - 80, hy - 150, hx + 90, hy - 40); gr.addColorStop(0, 'rgba(255,250,220,0.26)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(10,12,4,0.42)');
    g.fillStyle = gr; g.fillRect(hx - 110, hy - 160, 220, 130);
    for (let i = 0; i < 170; i++) { const a = (i * 2.399) % 6.283, r = (i * 47) % 92, x = hx + Math.cos(a) * r, y = hy - 96 + Math.sin(a) * r * 0.55; g.fillStyle = i % 3 ? 'rgba(30,30,14,0.25)' : 'rgba(255,250,220,0.18)'; g.beginPath(); g.arc(x, y, i % 4 ? 1.1 : 1.8, 0, 7); g.fill(); }   // the sand-in-paint finish
    if (s.smear) { // our hero's marker: a red paint smear dragged across the pot by a careless thumb
      g.fillStyle = s.smear; g.beginPath(); g.moveTo(hx - 66, hy - 108); g.bezierCurveTo(hx - 30, hy - 132, hx + 20, hy - 120, hx + 58, hy - 104); g.bezierCurveTo(hx + 62, hy - 96, hx + 50, hy - 92, hx + 34, hy - 96); g.bezierCurveTo(hx + 10, hy - 104, hx - 20, hy - 104, hx - 50, hy - 94); g.bezierCurveTo(hx - 66, hy - 92, hx - 74, hy - 100, hx - 66, hy - 108); g.closePath(); g.fill();
      g.fillStyle = shade(s.smear, 0.7); for (const [x, y, r] of [[hx + 66, hy - 90, 4], [hx + 74, hy - 82, 2.5], [hx - 74, hy - 112, 3]] as [number, number, number][]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(255,220,210,0.55)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(hx - 50, hy - 112); g.quadraticCurveTo(hx - 10, hy - 124, hx + 30, hy - 112); g.stroke();
    }
    g.strokeStyle = 'rgba(255,250,225,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx - 64, hy - 112); g.quadraticCurveTo(hx - 34, hy - 140, hx + 8, hy - 142); g.stroke();
    g.restore();
    g.strokeStyle = L; g.lineWidth = 6.5; pot(); g.stroke();
    // the brim's rolled steel rim, the seam at the back
    g.strokeStyle = dk; g.lineWidth = 3.4; g.beginPath(); g.moveTo(hx - 100, hy - 42); g.quadraticCurveTo(hx, hy - 37, hx + 100, hy - 42); g.stroke();
    g.strokeStyle = lt; g.lineWidth = 1.4; g.beginPath(); g.moveTo(hx - 92, hy - 66); g.quadraticCurveTo(hx, hy - 76, hx + 92, hy - 66); g.stroke();
    if (s.goggles) goggles(g, hx, hy - 78, L);
    if (!s.back) { // the web chin strap hanging loose below the brim on both sides, the brass buckle on the near one
      for (const k of [-1, 1]) { g.strokeStyle = L; g.lineWidth = 7; g.beginPath(); g.moveTo(hx + k * 88, hy - 44); g.quadraticCurveTo(hx + k * 96, hy - 4, hx + k * 84, hy + 18); g.stroke(); g.strokeStyle = WEB; g.lineWidth = 4.2; g.beginPath(); g.moveTo(hx + k * 88, hy - 44); g.quadraticCurveTo(hx + k * 96, hy - 4, hx + k * 84, hy + 18); g.stroke(); }
      g.fillStyle = BRASS; g.strokeStyle = L; g.lineWidth = 1.4; g.beginPath(); g.roundRect(hx - 98, hy - 4, 10, 8, 1.5); g.fill(); g.stroke();
    }
    return true;
  }
  if (s.hat === 'tankhelm') { // the M-1938 tanker's helmet: a ribbed fibre shell, ventilation holes, padded leather ear flaps, goggles
    const leather = '#4A3A2A', shell = hc;
    if (!s.back) for (const k of [-1, 1]) { g.fillStyle = leather; g.strokeStyle = L; g.lineWidth = 5; g.beginPath(); g.moveTo(hx + k * 64, hy - 52); g.quadraticCurveTo(hx + k * 102, hy - 44, hx + k * 98, hy + 6); g.quadraticCurveTo(hx + k * 86, hy + 22, hx + k * 70, hy + 8); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#2A2018'; g.beginPath(); g.ellipse(hx + k * 86, hy - 14, 8, 11, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,230,190,0.3)'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(hx + k * 86, hy - 14, 10, 13, 0, Math.PI * 1.1, Math.PI * 1.7); g.stroke(); }
    const dome = () => { g.beginPath(); g.moveTo(hx - 88, hy - 44); g.bezierCurveTo(hx - 92, hy - 158, hx + 92, hy - 158, hx + 88, hy - 44); g.quadraticCurveTo(hx, hy - 58, hx - 88, hy - 44); g.closePath(); };
    g.fillStyle = shell; dome(); g.fill();
    g.save(); dome(); g.clip();
    g.strokeStyle = shade(shell, 0.62); g.lineWidth = 9; for (const k of [-46, -16, 16, 46]) { g.beginPath(); g.moveTo(hx + k * 0.5, hy - 152); g.quadraticCurveTo(hx + k * 1.2, hy - 110, hx + k * 1.6, hy - 44); g.stroke(); }   // the moulded ribs
    g.strokeStyle = shade(shell, 1.3); g.lineWidth = 2.4; for (const k of [-46, -16, 16, 46]) { g.beginPath(); g.moveTo(hx + k * 0.5 - 3, hy - 150); g.quadraticCurveTo(hx + k * 1.2 - 3, hy - 110, hx + k * 1.6 - 3, hy - 48); g.stroke(); }
    g.fillStyle = '#1E1A12'; for (const [x, y] of [[-30, -124], [0, -134], [30, -124], [-58, -100], [58, -100]] as [number, number][]) { g.beginPath(); g.arc(hx + x, hy + y, 3.6, 0, 7); g.fill(); }   // ventilation holes
    const gr = g.createLinearGradient(hx - 80, hy - 150, hx + 90, hy - 40); gr.addColorStop(0, 'rgba(255,250,220,0.2)'); gr.addColorStop(0.55, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(10,12,4,0.4)'); g.fillStyle = gr; g.fillRect(hx - 100, hy - 160, 200, 120);
    g.restore();
    g.strokeStyle = L; g.lineWidth = 6.5; dome(); g.stroke();
    g.strokeStyle = leather; g.lineWidth = 6; g.beginPath(); g.moveTo(hx - 86, hy - 48); g.quadraticCurveTo(hx, hy - 62, hx + 86, hy - 48); g.stroke();   // the leather brow band
    if (s.goggles !== false) goggles(g, hx, hy - 92, L);
    return true;
  }
  if (s.hat === 'beret') { // a black French beret, pulled to one side, the little stalk on top
    g.fillStyle = hc; g.strokeStyle = L; g.lineWidth = 6.5;
    g.beginPath(); g.moveTo(hx - 84, hy - 56); g.bezierCurveTo(hx - 120, hy - 106, hx - 40, hy - 142, hx + 30, hy - 128); g.bezierCurveTo(hx + 104, hy - 116, hx + 112, hy - 72, hx + 82, hy - 58); g.quadraticCurveTo(hx, hy - 70, hx - 84, hy - 56); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx - 60, hy - 108); g.quadraticCurveTo(hx - 10, hy - 132, hx + 40, hy - 122); g.stroke();
    g.strokeStyle = L; g.lineWidth = 4; g.beginPath(); g.moveTo(hx + 2, hy - 132); g.lineTo(hx + 4, hy - 146); g.stroke();
    g.strokeStyle = shade(hc, 1.5); g.lineWidth = 3; g.beginPath(); g.moveTo(hx - 80, hy - 62); g.quadraticCurveTo(hx, hy - 74, hx + 80, hy - 62); g.stroke();   // the leather band
    return true;
  }
  if (s.hat === 'garrison') { // the overseas cap: a folded wool side cap worn tilted, the curtain seam, piping
    g.fillStyle = hc; g.strokeStyle = L; g.lineWidth = 6;
    g.save(); g.translate(hx + 8, hy - 58); g.rotate(0.1);
    g.beginPath(); g.moveTo(-74, 6); g.lineTo(-64, -30); g.quadraticCurveTo(0, -46, 66, -26); g.lineTo(74, 6); g.quadraticCurveTo(0, 14, -74, 6); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = shade(hc, 0.65); g.lineWidth = 2.6; g.beginPath(); g.moveTo(-68, -8); g.quadraticCurveTo(0, -18, 70, -6); g.stroke();
    g.strokeStyle = s.accent ?? '#C8A040'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-64, -30); g.quadraticCurveTo(0, -46, 66, -26); g.stroke();
    g.restore(); g.strokeStyle = L;
    return true;
  }
  if (s.hat === 'feldcap') { // a plain field-grey peaked field cap (no badge, no eagle): a soft crown, a short visor
    g.fillStyle = hc; g.strokeStyle = L; g.lineWidth = 6;
    g.beginPath(); g.moveTo(hx - 80, hy - 50); g.bezierCurveTo(hx - 86, hy - 120, hx + 86, hy - 122, hx + 80, hy - 50); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = shade(hc, 0.68); g.lineWidth = 3; g.beginPath(); g.moveTo(hx - 78, hy - 70); g.quadraticCurveTo(hx, hy - 82, hx + 78, hy - 70); g.stroke();
    g.fillStyle = shade(hc, 0.6); g.strokeStyle = L; g.lineWidth = 4; g.beginPath(); g.moveTo(hx - 34, hy - 52); g.quadraticCurveTo(hx + 20, hy - 36, hx + 72, hy - 48); g.quadraticCurveTo(hx + 20, hy - 48, hx - 34, hy - 52); g.fill(); g.stroke();
    g.fillStyle = '#5A5E54'; for (const k of [-12, 12]) { g.beginPath(); g.arc(hx + k, hy - 62, 3, 0, 7); g.fill(); }
    return true;
  }
  return false;
}
// M1944 goggles pushed up on the brow: two round lenses in rubber frames on a khaki elastic strap
function goggles(g: G, hx: number, y: number, L: string) {
  g.strokeStyle = L; g.lineWidth = 9; g.beginPath(); g.moveTo(hx - 92, y + 8); g.quadraticCurveTo(hx, y - 6, hx + 92, y + 8); g.stroke();
  g.strokeStyle = '#8E8060'; g.lineWidth = 6; g.beginPath(); g.moveTo(hx - 92, y + 8); g.quadraticCurveTo(hx, y - 6, hx + 92, y + 8); g.stroke();
  for (const k of [-1, 1]) {
    g.fillStyle = '#2A2622'; g.strokeStyle = L; g.lineWidth = 3.5; g.beginPath(); g.ellipse(hx + k * 30, y, 25, 19, 0, 0, 7); g.fill(); g.stroke();
    const lg = g.createLinearGradient(hx + k * 30 - 18, y - 14, hx + k * 30 + 18, y + 14); lg.addColorStop(0, '#C8E0D8'); lg.addColorStop(0.5, '#5A8078'); lg.addColorStop(1, '#2A403C');
    g.fillStyle = lg; g.beginPath(); g.ellipse(hx + k * 30, y, 18, 13, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(hx + k * 30 - 7, y - 5, 5, 2.6, -0.5, 0, 7); g.fill();
  }
  g.fillStyle = '#2A2622'; g.beginPath(); g.roundRect(hx - 7, y - 4, 14, 8, 3); g.fill();
}

// ---------------------------------------------------------------- props in the mitten
export function giProp(g: G, p: string, x: number, y: number, side: 1 | -1, L: string): boolean {
  if (p === 'brush') { // a long-handled artist's brush, the bristles loaded with cadmium red
    g.save(); g.translate(x, y); g.rotate(-0.5 * side);
    g.strokeStyle = L; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 18); g.lineTo(0, -46); g.stroke();
    g.strokeStyle = '#B8823A'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 18); g.lineTo(0, -40); g.stroke();
    g.fillStyle = '#C8CCD0'; g.strokeStyle = L; g.lineWidth = 1.6; g.fillRect(-3.2, -54, 6.4, 12); g.strokeRect(-3.2, -54, 6.4, 12);
    g.fillStyle = '#C8282E'; g.beginPath(); g.moveTo(-3.6, -54); g.quadraticCurveTo(-4, -66, 0, -74); g.quadraticCurveTo(4, -66, 3.6, -54); g.closePath(); g.fill(); g.stroke();
    g.restore(); return true;
  }
  if (p === 'sketchbook') { // a small hardback sketchbook, open: a pencil drawing of a tank on a cream page
    g.save(); g.translate(x + side * 6, y - 8); g.rotate(-0.12 * side);
    g.fillStyle = '#5A3A2A'; g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.roundRect(-30, -22, 60, 42, 3); g.fill(); g.stroke();
    g.fillStyle = '#F4ECD8'; g.lineWidth = 1.6; g.beginPath(); g.roundRect(-27, -19, 26, 36, 1.5); g.fill(); g.stroke(); g.beginPath(); g.roundRect(1, -19, 26, 36, 1.5); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(60,50,40,0.75)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(5, 6); g.lineTo(23, 6); g.lineTo(21, 0); g.lineTo(7, 0); g.closePath(); g.moveTo(10, 0); g.lineTo(11, -4); g.lineTo(17, -4); g.lineTo(18, 0); g.moveTo(17, -2); g.lineTo(25, -3); g.stroke();
    g.beginPath(); g.moveTo(-24, 8); g.quadraticCurveTo(-14, -4, -4, 6); g.moveTo(-22, -10); g.lineTo(-6, -12); g.stroke();
    g.restore(); return true;
  }
  if (p === 'needle') { // a needle pinched in the mitten, the khaki thread trailing
    g.save(); g.translate(x, y); g.rotate(-0.6 * side);
    g.strokeStyle = '#D8DCE0'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -26); g.stroke();
    g.strokeStyle = '#C8A870'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(14, -10, 10, 22); g.stroke();
    g.restore(); return true;
  }
  if (p === 'disc') { // a sound-effects record in its plain sleeve
    g.save(); g.translate(x, y - 4);
    g.fillStyle = '#C8B890'; g.strokeStyle = L; g.lineWidth = 2.6; g.beginPath(); g.roundRect(-28, -28, 56, 56, 2); g.fill(); g.stroke();
    g.fillStyle = '#141216'; g.beginPath(); g.arc(10, -6, 25, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 1; for (const r of [8, 13, 18, 22]) { g.beginPath(); g.arc(10, -6, r, 0, 7); g.stroke(); }
    g.fillStyle = '#C8282E'; g.beginPath(); g.arc(10, -6, 6, 0, 7); g.fill();
    g.restore(); return true;
  }
  if (p === 'gibike') return true;   // the bicycle is a set prop; the hands only rest on its bars
  return false;
}
