// GEORGIAN KIT (1730s-1770s Britain): a costume kit for the character painter, hooked into draw.ts like the other kits.
// References (PRODUCTION_BRIEF.md, section 2):
// - Thomas King's portrait of John Harrison, c. 1767 (Science Museum Group co65456; RMG prints): a plain coat and waistcoat,
//   a white neckcloth, his own hair; H3 in its gimballed case behind him, a watch in his hand.
// - 1760s gentleman's dress (V&A suit collections): a knee-length frock coat cut away in curves at the front, many small
//   buttons down both edges, deep pocket flaps on the skirts; a long waistcoat buttoned to the thigh with its own pocket flaps;
//   a white stock with a lace jabot; knee breeches with a buckled band; white silk stockings; low shoes with a square buckle.
//   Powdered tie-wigs with horizontal side curls for the learned men.
// - RN captain's dress, 1767-1774 pattern (RMG uniform collection): dark blue coat with white lapels and cuffs, gilt buttons,
//   white waistcoat and breeches; a black cocked (three-cornered) hat edged in gold lace with a black cockade.
// - George III, c. 1770 (Royal Collection portraits): rich coat with gold embroidery down the fronts, the blue Garter ribbon
//   over the left shoulder, the silver Garter star on the left breast, powdered wig. (The Windsor uniform came in 1777-79, after
//   our 1772 scene, so it is not used.)
// - Seamen, 1750s-70s (Hogarth/Rowlandson prints, RMG): a short blue jacket, a checked shirt, a knotted neckerchief, wide
//   canvas "slops" to the calf, a knitted Monmouth cap or a low tarred hat.
import type { CharSpec } from './draw';

export type GeoOutfit = 'georgian' | 'craft' | 'navy' | 'royal' | 'tar';
export const isGeo = (s: CharSpec) => ['georgian', 'craft', 'navy', 'royal', 'tar'].includes(s.outfit as string);
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1, 7), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
};
const GILT = '#D8A93A', GILT_LT = '#F6DC8E', LINEN = '#FBF7EE';
const btn = (g: CanvasRenderingContext2D, x: number, y: number, r: number, L: string, col = GILT) => {
  g.fillStyle = col; g.strokeStyle = L; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
  g.fillStyle = col === GILT ? GILT_LT : 'rgba(255,255,255,0.45)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.34, 0, 7); g.fill();
};
// a scalloped pocket flap (three points) with three buttons
const flap = (g: CanvasRenderingContext2D, cx: number, y: number, w: number, col: string, L: string, bcol: string) => {
  g.fillStyle = col; g.strokeStyle = L; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(cx - w, y); g.lineTo(cx + w, y); g.lineTo(cx + w, y + 6);
  for (let i = 2; i >= 0; i--) { const x0 = cx - w + (i + 1) * (2 * w / 3), x1 = cx - w + i * (2 * w / 3); g.quadraticCurveTo((x0 + x1) / 2, y + 15, x1, y + 6); }
  g.closePath(); g.fill(); g.stroke();
  for (let i = 0; i < 3; i++) btn(g, cx - w + (i + 0.5) * (2 * w / 3), y + 9, 2.4, L, bcol);
};

// ---------------------------------------------------------------- legs: stockings and buckled shoes
export function geoLeg(g: CanvasRenderingContext2D, s: CharSpec, B: (u: number) => number[], fx: number, fy: number, side: number, L: string) {
  const seg = (u0: number, u1: number) => { g.beginPath(); for (let u = u0; u <= u1 + 0.001; u += 0.02) { const [x, y] = B(u); if (u === u0) g.moveTo(x, y); else g.lineTo(x, y); } };
  g.lineCap = 'round';
  const stock = s.outfit === 'tar' ? (s.stock ?? '#9A968E') : (s.stock ?? '#EFEBE2');
  const u0 = s.outfit === 'tar' ? 0.64 : 0.42;
  g.strokeStyle = L; g.lineWidth = 15.5; seg(u0, 0.96); g.stroke();
  g.strokeStyle = stock; g.lineWidth = 10; seg(u0 + 0.02, 0.95); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2.4; { const a = B(u0 + 0.08), b = B(0.9); g.beginPath(); g.moveTo(a[0] - 2.5, a[1]); g.lineTo(b[0] - 2.5, b[1]); g.stroke(); }
  g.strokeStyle = 'rgba(70,60,80,0.28)'; g.lineWidth = 2.2; { const a = B(u0 + 0.08), b = B(0.9); g.beginPath(); g.moveTo(a[0] + 3, a[1]); g.lineTo(b[0] + 3, b[1]); g.stroke(); }
  // the shoe: a low black leather shoe, a raised tongue, a square buckle (silver, gilt for the King)
  g.fillStyle = L; g.beginPath(); g.ellipse(fx + 5 * side, fy + 1, 18, 8.5, 0, 0, 7); g.fill();
  g.fillStyle = '#221A1A'; g.beginPath(); g.ellipse(fx + 5 * side, fy - 0.5, 15, 6, 0, 0, 7); g.fill();
  g.fillStyle = '#2E2424'; g.strokeStyle = L; g.lineWidth = 1.6; g.beginPath(); g.moveTo(fx - 5, fy - 3); g.lineTo(fx - 3, fy - 13); g.lineTo(fx + 5, fy - 13); g.lineTo(fx + 7, fy - 3); g.closePath(); g.fill(); g.stroke();
  const bc = s.outfit === 'royal' ? GILT : '#DADBE0';
  g.strokeStyle = L; g.lineWidth = 1.4; g.fillStyle = bc; g.beginPath(); g.roundRect(fx - 6 + side * 2, fy - 8, 12, 8, 1.5); g.fill(); g.stroke();
  g.fillStyle = '#2E2424'; g.fillRect(fx - 3 + side * 2, fy - 6, 6, 4);
  g.strokeStyle = 'rgba(255,240,220,0.4)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(fx + 6 * side, fy - 2.5, 8, 2.2, 0, Math.PI * 1.1, Math.PI * 1.75); g.stroke();
  g.strokeStyle = L;
}

// ---------------------------------------------------------------- below the waist: breeches, coat skirts, apron, slops
export function geoSkirt(g: CanvasRenderingContext2D, s: CharSpec, L: string) {
  const o = s.outfit as GeoOutfit;
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (o === 'tar') { // wide canvas slops to the calf, a centre seam, ticking stripes
    const p = () => { g.beginPath(); g.moveTo(84, 288); g.lineTo(172, 288); g.lineTo(190, 392); g.quadraticCurveTo(160, 398, 132, 392); g.lineTo(128, 330); g.lineTo(124, 392); g.quadraticCurveTo(96, 398, 66, 392); g.closePath(); };
    g.fillStyle = s.trousers; p(); g.fill();
    g.save(); p(); g.clip();
    g.strokeStyle = 'rgba(60,80,120,0.22)'; g.lineWidth = 2; for (let x = 60; x < 196; x += 9) { g.beginPath(); g.moveTo(x, 288); g.lineTo(x + (x - 128) * 0.18, 398); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 3; for (const x of [96, 112, 146, 160]) { g.beginPath(); g.moveTo(x, 300); g.quadraticCurveTo(x + 4, 350, x + (x - 128) * 0.2, 392); g.stroke(); }
    g.restore();
    g.strokeStyle = L; g.lineWidth = 5.5; p(); g.stroke();
    return;
  }
  // knee breeches under everything: a split front, a knee band with a little buckle on the outside
  const br = () => { g.beginPath(); g.moveTo(92, 288); g.lineTo(164, 288); g.lineTo(168, 352); g.lineTo(134, 354); g.lineTo(128, 318); g.lineTo(122, 354); g.lineTo(88, 352); g.closePath(); };
  g.fillStyle = s.trousers; br(); g.fill(); g.strokeStyle = L; g.lineWidth = 4.5; br(); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 2.2; for (const x of [104, 152]) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x + (x < 128 ? -3 : 3), 346); g.stroke(); }
  for (const k of [-1, 1]) { g.fillStyle = shade(s.trousers, 0.8); g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); g.roundRect(k < 0 ? 88 : 134, 345, 34, 8, 2); g.fill(); g.stroke();
    g.fillStyle = o === 'royal' ? GILT : '#DADBE0'; g.beginPath(); g.roundRect(k < 0 ? 88 : 116, 344, 6, 10, 1); g.fill(); g.stroke(); }
  if (o === 'craft') { // the leather apron, waist to below the knee: tan hide, a darker scuffed hem, a tool pocket, sawdust
    const ap = () => { g.beginPath(); g.moveTo(84, 268); g.quadraticCurveTo(128, 274, 172, 268); g.lineTo(178, 370); g.quadraticCurveTo(128, 380, 78, 370); g.closePath(); };
    const lc = s.lace ?? '#A8764A';
    g.fillStyle = lc; ap(); g.fill();
    g.save(); ap(); g.clip();
    for (let i = 0; i < 260; i++) { const x = 78 + ((i * 37) % 100), y = 270 + ((i * 53) % 104); g.fillStyle = i % 3 ? 'rgba(60,30,10,0.10)' : 'rgba(255,230,190,0.12)'; g.fillRect(x, y, 2 + (i % 4), 1.4); }
    g.fillStyle = 'rgba(40,20,8,0.28)'; g.fillRect(70, 358, 120, 24);
    g.strokeStyle = 'rgba(40,20,8,0.3)'; g.lineWidth = 2.4; for (const x of [104, 150]) { g.beginPath(); g.moveTo(x, 282); g.quadraticCurveTo(x + 6, 330, x - 2, 372); g.stroke(); }
    g.fillStyle = 'rgba(244,226,180,0.55)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(84 + ((i * 29) % 90), 330 + ((i * 17) % 40), 1.3, 0, 7); g.fill(); } // sawdust
    g.restore();
    g.strokeStyle = L; g.lineWidth = 5; ap(); g.stroke();
    g.fillStyle = shade(lc, 0.85); g.lineWidth = 2.4; g.beginPath(); g.roundRect(136, 296, 26, 22, 3); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,235,200,0.45)'; g.lineWidth = 1.2; g.setLineDash([3, 3]); g.beginPath(); g.roundRect(139, 299, 20, 16, 2); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#8A8A90'; g.lineWidth = 3; g.beginPath(); g.moveTo(144, 300); g.lineTo(141, 284); g.stroke(); g.strokeStyle = '#6A4A2A'; g.beginPath(); g.moveTo(154, 300); g.lineTo(158, 282); g.stroke(); // a file, a chisel handle
    return;
  }
  // the coat skirts: two knee-length panels, open in the front, a scalloped pocket flap and buttons on each
  const coat = s.coat, line = shade(coat, 0.72);
  for (const k of [-1, 1]) {
    const X = (x: number) => (k < 0 ? x : 256 - x);
    const p = () => { g.beginPath(); g.moveTo(X(70), 262); g.quadraticCurveTo(X(100), 268, X(120), 266); g.quadraticCurveTo(X(108), 300, X(112), 366); g.quadraticCurveTo(X(84), 372, X(58), 366); g.quadraticCurveTo(X(56), 310, X(70), 262); g.closePath(); };
    g.fillStyle = coat; p(); g.fill();
    g.save(); p(); g.clip();
    g.strokeStyle = 'rgba(0,0,0,0.075)'; g.lineWidth = 1.5; for (let q = -150; q < 150; q += 5) { g.beginPath(); g.moveTo(60 + q, 260); g.lineTo(60 + q + 120, 380); g.stroke(); }
    g.strokeStyle = line; g.lineWidth = 2.6; g.beginPath(); g.moveTo(X(80), 300); g.quadraticCurveTo(X(78), 340, X(74), 366); g.stroke(); // a pleat
    if (o === 'navy') { g.fillStyle = '#F2EEE4'; g.beginPath(); g.moveTo(X(120), 266); g.quadraticCurveTo(X(108), 300, X(112), 366); g.lineTo(X(100), 366); g.quadraticCurveTo(X(98), 300, X(112), 268); g.closePath(); g.fill(); } // white turnback
    if (o === 'royal') { g.strokeStyle = GILT; g.lineWidth = 4; g.beginPath(); g.moveTo(X(118), 270); g.quadraticCurveTo(X(106), 300, X(110), 364); g.lineTo(X(60), 364); g.stroke();
      g.lineWidth = 1.6; for (let y = 280; y < 360; y += 12) { g.beginPath(); g.arc(X(106), y, 4, 0, 4.2); g.stroke(); } }
    g.restore();
    g.strokeStyle = L; g.lineWidth = 5; p(); g.stroke();
    flap(g, X(86), 292, 15, coat, L, o === 'georgian' ? (s.button ?? shade(coat, 0.8)) : GILT);
    for (const y of [314, 332, 350]) btn(g, X(112) + (k < 0 ? -2 : 2), y, 2.6, L, o === 'georgian' ? (s.button ?? shade(coat, 0.8)) : GILT);
  }
}

// ---------------------------------------------------------------- the torso (inside the body clip, over the coat colour)
export function geoBody(g: CanvasRenderingContext2D, s: CharSpec, L: string) {
  const o = s.outfit as GeoOutfit;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const bcol = o === 'georgian' ? (s.button ?? shade(s.coat, 0.78)) : GILT;
  if (o === 'tar') { // short open jacket, checked shirt, black neckerchief
    g.fillStyle = s.accent; g.beginPath(); g.moveTo(104, 186); g.lineTo(152, 186); g.lineTo(158, 300); g.lineTo(98, 300); g.closePath(); g.fill();
    g.save(); g.beginPath(); g.moveTo(104, 186); g.lineTo(152, 186); g.lineTo(158, 300); g.lineTo(98, 300); g.closePath(); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.55)'; for (let y = 186; y < 300; y += 10) for (let x = 96; x < 160; x += 10) if (((x + y) / 10) % 2 < 1) g.fillRect(x, y, 5, 5);
    g.restore();
    g.fillStyle = s.coat; g.fillRect(56, 288, 144, 40);
    g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.moveTo(104, 186); g.quadraticCurveTo(98, 240, 98, 292); g.moveTo(152, 186); g.quadraticCurveTo(158, 240, 158, 292); g.stroke();
    for (const y of [210, 232, 254, 276]) { btn(g, 92, y, 3.2, L, '#C8C8CC'); btn(g, 164, y, 3.2, L, '#C8C8CC'); }
    g.fillStyle = s.trim ?? '#1C1A20'; g.strokeStyle = L; g.lineWidth = 2.5; g.beginPath(); g.moveTo(106, 184); g.quadraticCurveTo(128, 196, 150, 184); g.lineTo(136, 200); g.lineTo(144, 232); g.lineTo(130, 230); g.lineTo(128, 204); g.lineTo(120, 200); g.closePath(); g.fill(); g.stroke();
    return;
  }
  if (o === 'craft') { // linen shirt, the rust waistcoat, the leather apron bib on a neck strap
    g.fillStyle = LINEN; g.fillRect(56, 176, 144, 120);
    g.strokeStyle = 'rgba(120,100,80,0.35)'; g.lineWidth = 1.5; for (const x of [70, 82, 174, 186]) { g.beginPath(); g.moveTo(x, 196); g.quadraticCurveTo(x + 4, 240, x - 2, 290); g.stroke(); }
    const wc = () => { g.beginPath(); g.moveTo(86, 196); g.quadraticCurveTo(128, 214, 170, 196); g.lineTo(178, 296); g.lineTo(78, 296); g.closePath(); };
    g.fillStyle = s.accent; wc(); g.fill();
    g.save(); wc(); g.clip(); g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 1.4; for (let q = -150; q < 150; q += 5) { g.beginPath(); g.moveTo(60 + q, 180); g.lineTo(60 + q + 120, 300); g.stroke(); } g.restore();
    g.strokeStyle = L; g.lineWidth = 3; wc(); g.stroke();
    const lc = s.lace ?? '#A8764A';
    g.fillStyle = lc; g.beginPath(); g.moveTo(104, 222); g.lineTo(152, 222); g.lineTo(160, 300); g.lineTo(96, 300); g.closePath(); g.fill();
    g.save(); g.beginPath(); g.moveTo(104, 222); g.lineTo(152, 222); g.lineTo(160, 300); g.lineTo(96, 300); g.closePath(); g.clip();
    for (let i = 0; i < 120; i++) { g.fillStyle = i % 3 ? 'rgba(60,30,10,0.12)' : 'rgba(255,230,190,0.14)'; g.fillRect(96 + ((i * 31) % 64), 222 + ((i * 47) % 78), 2 + (i % 3), 1.3); }
    g.restore();
    g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.moveTo(104, 222); g.lineTo(152, 222); g.lineTo(160, 300); g.moveTo(96, 300); g.lineTo(104, 222); g.stroke();
    g.strokeStyle = shade(lc, 0.6); g.lineWidth = 4; g.beginPath(); g.moveTo(106, 224); g.lineTo(112, 190); g.moveTo(150, 224); g.lineTo(144, 190); g.stroke(); // the neck strap
    for (const y of [208, 214]) btn(g, 128 + (y === 208 ? -24 : 24), 212, 2.6, L, '#C8A060');
    g.fillStyle = LINEN; g.strokeStyle = L; g.lineWidth = 2.6; g.beginPath(); g.moveTo(110, 182); g.quadraticCurveTo(128, 176, 146, 182); g.lineTo(140, 194); g.quadraticCurveTo(128, 200, 116, 194); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(124, 196); g.lineTo(118, 214); g.lineTo(128, 210); g.lineTo(138, 214); g.lineTo(132, 196); g.closePath(); g.fill(); g.stroke(); // the knotted neckcloth
    return;
  }
  // frock coat family: long waistcoat in the opening, coat fronts with many buttons, stock and jabot
  const wcol = o === 'navy' ? '#F2EEE4' : s.accent;
  const wc = () => { g.beginPath(); g.moveTo(106, 188); g.lineTo(150, 188); g.quadraticCurveTo(160, 250, 162, 300); g.lineTo(94, 300); g.quadraticCurveTo(96, 250, 106, 188); g.closePath(); };
  g.fillStyle = wcol; wc(); g.fill();
  g.save(); wc(); g.clip();
  if (o === 'royal') { g.strokeStyle = GILT; g.lineWidth = 1.5; for (let y = 196; y < 300; y += 14) for (const x of [110, 146]) { g.beginPath(); g.arc(x, y, 5, 0.4, 5.6); g.stroke(); } }
  else { g.strokeStyle = 'rgba(0,0,0,0.1)'; g.lineWidth = 1.3; for (let q = -100; q < 100; q += 5) { g.beginPath(); g.moveTo(100 + q, 188); g.lineTo(100 + q + 70, 300); g.stroke(); } }
  g.restore();
  g.strokeStyle = L; g.lineWidth = 2.4; g.beginPath(); g.moveTo(128, 214); g.lineTo(128, 300); g.stroke();
  for (let y = 222; y < 298; y += 11) btn(g, 131, y, 2.3, L, o === 'georgian' ? shade(wcol, 0.75) : GILT);
  flap(g, 110, 272, 9, wcol, L, o === 'georgian' ? shade(wcol, 0.75) : GILT); flap(g, 146, 272, 9, wcol, L, o === 'georgian' ? shade(wcol, 0.75) : GILT);
  // coat fronts: the edges curve away below the chest
  for (const k of [-1, 1]) {
    const X = (x: number) => (k < 0 ? x : 256 - x);
    g.strokeStyle = L; g.lineWidth = 3.4; g.beginPath(); g.moveTo(X(106), 188); g.quadraticCurveTo(X(98), 250, X(86), 300); g.stroke();
    if (o === 'navy') { // white lapels with gilt buttons
      g.fillStyle = '#F2EEE4'; g.beginPath(); g.moveTo(X(106), 188); g.lineTo(X(88), 192); g.quadraticCurveTo(X(84), 230, X(92), 262); g.lineTo(X(102), 258); g.quadraticCurveTo(X(100), 220, X(106), 188); g.closePath(); g.fill(); g.lineWidth = 2.2; g.stroke();
      for (const y of [204, 220, 236, 250]) btn(g, X(94), y, 3, L);
    } else if (o === 'royal') { // a broad gold-embroidered border down each front
      g.strokeStyle = GILT; g.lineWidth = 7; g.beginPath(); g.moveTo(X(102), 190); g.quadraticCurveTo(X(94), 250, X(82), 300); g.stroke();
      g.strokeStyle = shade(GILT, 0.7); g.lineWidth = 1.4; for (let y = 196; y < 298; y += 9) { const x = X(102 - (y - 190) * 0.18); g.beginPath(); g.arc(x, y, 3, 0, 4); g.stroke(); }
    } else for (let y = 200; y < 296; y += 12) { const x = X(103 - (y - 190) * 0.15); btn(g, x, y, 2.8, L, bcol); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - k * 4, y); g.lineTo(x - k * 12, y); g.stroke(); }
  }
  if (o === 'royal') { // the Garter: a sky-blue ribbon over the left shoulder to the right hip, the silver star on the left breast
    g.strokeStyle = L; g.lineWidth = 19; g.beginPath(); g.moveTo(80, 186); g.lineTo(176, 300); g.stroke();
    g.strokeStyle = '#4A86D8'; g.lineWidth = 15; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(84, 184); g.lineTo(180, 296); g.stroke();
    const sx = 154, sy = 228;
    g.fillStyle = '#E8EAF0'; g.strokeStyle = L; g.lineWidth = 1.6; g.beginPath();
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 6 : 15; g.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#2A3E8A'; g.beginPath(); g.arc(sx, sy, 6.5, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#C8282E'; g.fillRect(sx - 1.4, sy - 4.5, 2.8, 9); g.fillRect(sx - 4.5, sy - 1.4, 9, 2.8);
  }
  // the stock and a lace jabot
  g.fillStyle = LINEN; g.strokeStyle = L; g.lineWidth = 2.6;
  g.beginPath(); g.moveTo(110, 182); g.quadraticCurveTo(128, 176, 146, 182); g.lineTo(142, 194); g.quadraticCurveTo(128, 200, 114, 194); g.closePath(); g.fill(); g.stroke();
  if (o !== 'navy') {
    g.beginPath(); g.moveTo(120, 196); g.quadraticCurveTo(112, 206, 118, 214); g.quadraticCurveTo(114, 222, 122, 228); g.lineTo(134, 228); g.quadraticCurveTo(142, 222, 138, 214); g.quadraticCurveTo(144, 206, 136, 196); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(120,110,100,0.5)'; g.lineWidth = 1.2; for (const y of [204, 212, 220]) { g.beginPath(); g.moveTo(120, y); g.quadraticCurveTo(128, y + 3, 136, y); g.stroke(); }
  }
}

// ---------------------------------------------------------------- hats
export function geoHat(g: CanvasRenderingContext2D, s: CharSpec, hx: number, hy: number, L: string): boolean {
  if (s.hat === 'tricorn') { // the cocked hat seen from the front: the point toward us, both side wings turned up
    const hc = s.hatCol ?? '#1C1A1E', y0 = hy - 52;
    g.lineJoin = 'round';
    g.fillStyle = shade(hc, 1.25); g.strokeStyle = L; g.lineWidth = 6;
    g.beginPath(); g.ellipse(hx, y0 - 46, 52, 30, 0, Math.PI, 0); g.lineTo(hx + 52, y0 - 30); g.lineTo(hx - 52, y0 - 30); g.closePath(); g.fill(); g.stroke(); // the crown behind
    const brim = () => { g.beginPath(); g.moveTo(hx - 104, y0 - 22); g.quadraticCurveTo(hx - 98, y0 - 74, hx - 70, y0 - 80); g.quadraticCurveTo(hx - 30, y0 - 52, hx, y0 - 58);
      g.quadraticCurveTo(hx + 30, y0 - 52, hx + 70, y0 - 80); g.quadraticCurveTo(hx + 98, y0 - 74, hx + 104, y0 - 22); g.quadraticCurveTo(hx + 52, y0 - 4, hx, y0 + 12); g.quadraticCurveTo(hx - 52, y0 - 4, hx - 104, y0 - 22); g.closePath(); };
    g.fillStyle = hc; brim(); g.fill();
    g.save(); brim(); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(hx - 110, y0 - 90, 220, 40);
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx - 60, y0 - 24); g.quadraticCurveTo(hx, y0 - 2, hx + 60, y0 - 24); g.stroke();
    g.restore();
    g.strokeStyle = L; g.lineWidth = 6; brim(); g.stroke();
    if (s.trim) { // gold lace along the turned-up edges
      g.strokeStyle = s.trim; g.lineWidth = 4; g.beginPath(); g.moveTo(hx - 101, y0 - 26); g.quadraticCurveTo(hx - 96, y0 - 70, hx - 70, y0 - 75); g.quadraticCurveTo(hx - 30, y0 - 48, hx, y0 - 53);
      g.quadraticCurveTo(hx + 30, y0 - 48, hx + 70, y0 - 75); g.quadraticCurveTo(hx + 96, y0 - 70, hx + 101, y0 - 26); g.stroke();
      g.fillStyle = '#141216'; g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); g.arc(hx - 64, y0 - 56, 11, 0, 7); g.fill(); g.stroke(); // black cockade
      g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1.2; for (let i = 0; i < 8; i++) { const a = i * 0.785; g.beginPath(); g.moveTo(hx - 64, y0 - 56); g.lineTo(hx - 64 + Math.cos(a) * 10, y0 - 56 + Math.sin(a) * 10); g.stroke(); }
      btn(g, hx - 64, y0 - 44, 3, L, s.trim);
    }
    return true;
  }
  if (s.hat === 'monmouth') { // a knitted Monmouth cap: a soft dome with a rolled brim
    const hc = s.hatCol ?? '#8A3A2E';
    g.fillStyle = hc; g.strokeStyle = L; g.lineWidth = 6;
    g.beginPath(); g.moveTo(hx - 84, hy - 30); g.bezierCurveTo(hx - 92, hy - 150, hx + 92, hy - 150, hx + 84, hy - 30); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2; for (let x = -60; x <= 60; x += 12) { g.beginPath(); g.moveTo(hx + x, hy - 40); g.quadraticCurveTo(hx + x * 0.8, hy - 100, hx + x * 0.3, hy - 124); g.stroke(); }
    g.fillStyle = shade(hc, 0.82); g.strokeStyle = L; g.lineWidth = 5; g.beginPath(); g.roundRect(hx - 90, hy - 48, 180, 26, 12); g.fill(); g.stroke();
    return true;
  }
  return false;
}

// ---------------------------------------------------------------- hair: a powdered tie-wig, or his own hair tied back
export function geoHair(g: CanvasRenderingContext2D, s: CharSpec, hx: number, hy: number, hr: number, clip: () => void, L: string): boolean {
  if (s.hairStyle !== 'wig' && s.hairStyle !== 'queue') return false;
  const wig = s.hairStyle === 'wig', hc = s.hairCol ?? (wig ? '#CEC9C1' : '#6A4A30');
  const dk = shade(hc, wig ? 0.8 : 0.62), lt = wig ? '#F4F2EE' : shade(hc, 1.35);
  if (s.back) { // from behind: hair over the whole head, combed down to the nape; the queue's bow and tail at the centre
    g.save(); clip(); g.clip();
    const gr = g.createLinearGradient(0, hy - hr * 1.2, 0, hy + hr); gr.addColorStop(0, lt); gr.addColorStop(0.5, hc); gr.addColorStop(1, dk);
    g.fillStyle = gr; g.fillRect(hx - hr * 1.6, hy - hr * 1.6, hr * 3.2, hr * 3.2);
    g.strokeStyle = dk; g.lineWidth = 2.6; g.lineCap = 'round';
    for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(hx + i * 7, hy - hr * 1.05); g.quadraticCurveTo(hx + i * 16, hy - 10, hx + i * 4, hy + hr * 0.85); g.stroke(); }
    if (wig) for (const k of [-1, 1]) for (const dy of [-12, 14]) { g.fillStyle = lt; g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.ellipse(hx + k * hr * 0.9, hy + dy, 24, 13, 0, 0, 7); g.fill(); g.stroke(); }
    g.restore();
    const qy = hy + hr * 0.72;
    g.fillStyle = '#16121A'; g.strokeStyle = L; g.lineWidth = 3.4;
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(hx, qy); g.quadraticCurveTo(hx + k * 26, qy - 18, hx + k * 28, qy + 8); g.closePath(); g.fill(); g.stroke(); }
    g.beginPath(); g.arc(hx, qy, 7, 0, 7); g.fill(); g.stroke();
    g.fillStyle = hc; g.beginPath(); g.moveTo(hx - 8, qy + 6); g.quadraticCurveTo(hx - 10, qy + 40, hx, qy + 56); g.quadraticCurveTo(hx + 10, qy + 40, hx + 8, qy + 6); g.closePath(); g.fill(); g.stroke();
    return true;
  }
  if (!wig) {
    // his own hair, tied back: first the ribbon and the tail of the queue, peeking out BEHIND the head at the nape
    g.save(); clip(); g.rect(hx - 400, hy - 400, 800, 800); g.clip('evenodd');
    const qx = hx + hr * 0.98, qy = hy + hr * 0.5;
    g.fillStyle = hc; g.strokeStyle = L; g.lineWidth = 3.6;
    g.beginPath(); g.moveTo(qx - 10, qy - 6); g.quadraticCurveTo(qx + 18, qy + 18, qx + 10, qy + 52); g.quadraticCurveTo(qx + 2, qy + 60, qx - 6, qy + 50); g.quadraticCurveTo(qx + 2, qy + 22, qx - 18, qy + 6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#16121A';
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(qx, qy + 2); g.quadraticCurveTo(qx + k * 20, qy - 16 + k * 4, qx + k * 22, qy + 6 + k * 8); g.closePath(); g.fill(); g.stroke(); }
    g.beginPath(); g.arc(qx, qy + 2, 6, 0, 7); g.fill(); g.stroke();
    g.restore();
    g.save(); clip(); g.clip();
    // the hairline: soft locks across the brow, down over the temples to the ears
    const line = () => {
      g.moveTo(hx - hr * 1.4, hy + 46);
      g.quadraticCurveTo(hx - hr * 1.06, hy + 6, hx - hr * 0.86, hy - 20);
      g.quadraticCurveTo(hx - hr * 0.7, hy - 18, hx - hr * 0.5, hy - 32);
      g.quadraticCurveTo(hx - hr * 0.28, hy - 28, hx - hr * 0.08, hy - 42);
      g.quadraticCurveTo(hx + hr * 0.14, hy - 36, hx + hr * 0.36, hy - 44);
      g.quadraticCurveTo(hx + hr * 0.62, hy - 34, hx + hr * 0.84, hy - 22);
      g.quadraticCurveTo(hx + hr * 1.06, hy + 6, hx + hr * 1.4, hy + 46);
    };
    const gr = g.createLinearGradient(0, hy - hr * 1.3, 0, hy + 20); gr.addColorStop(0, lt); gr.addColorStop(0.55, hc); gr.addColorStop(1, dk);
    g.fillStyle = gr; g.beginPath(); line(); g.lineTo(hx + hr * 1.4, hy - hr * 1.6); g.lineTo(hx - hr * 1.4, hy - hr * 1.6); g.closePath(); g.fill();
    // combed back from a side parting: strands fan from the part down to the hairline and round over the ears
    const px = hx + hr * 0.22, py = hy - hr * 1.05;
    g.strokeStyle = dk; g.lineWidth = 2.6; g.lineCap = 'round';
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, ex = hx - hr * 1.2 + u * hr * 2.4, ey = hy - 30 + Math.abs(u - 0.5) * 90;
      g.beginPath(); g.moveTo(px + (ex - px) * 0.08, py + 6); g.quadraticCurveTo(ex + (ex - px) * 0.25, py + 4 + (ey - py) * 0.2, ex, ey); g.stroke();
    }
    g.strokeStyle = shade(hc, 0.45); g.lineWidth = 3.2; g.beginPath(); g.moveTo(px, py - 4); g.quadraticCurveTo(px + 4, py + 30, px - 2, hy - 46); g.stroke();   // the parting
    g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 7; g.beginPath(); g.arc(px - 14, hy - 14, hr * 0.86, Math.PI * 1.18, Math.PI * 1.42); g.stroke();   // sheen
    g.strokeStyle = L; g.lineWidth = 3.4; g.beginPath(); line(); g.stroke();
    g.restore();
    return true;
  }
  g.save(); clip(); g.clip();
  // the hairline: higher at the centre, coming down to the temples (a wig's front roll sits just above it)
  const line = () => { g.moveTo(hx - 100, hy + 24); g.quadraticCurveTo(hx - 86, hy - 22, hx - 50, hy - 34); g.quadraticCurveTo(hx, hy - 44, hx + 50, hy - 34); g.quadraticCurveTo(hx + 86, hy - 22, hx + 100, hy + 24); };
  g.fillStyle = hc; g.beginPath(); line(); g.lineTo(hx + 100, hy - 130); g.lineTo(hx - 100, hy - 130); g.closePath(); g.fill();
  // combed straight back from the brow
  g.strokeStyle = dk; g.lineWidth = 2.4;
  for (const x of [-64, -42, -20, 2, 24, 46, 68]) { g.beginPath(); g.moveTo(hx + x * 1.05, hy - 40 + Math.abs(x) * 0.24); g.quadraticCurveTo(hx + x * 0.92, hy - 78, hx + x * 0.72, hy - 108); g.stroke(); }
  { // the front roll (toupee), powdered: a pale ridge with a shaded underside
    g.strokeStyle = dk; g.lineWidth = 9; g.beginPath(); g.moveTo(hx - 86, hy - 16); g.quadraticCurveTo(hx - 50, hy - 40, hx, hy - 44); g.quadraticCurveTo(hx + 50, hy - 40, hx + 86, hy - 16); g.stroke();
    g.strokeStyle = lt; g.lineWidth = 6; g.beginPath(); g.moveTo(hx - 84, hy - 22); g.quadraticCurveTo(hx - 50, hy - 46, hx, hy - 50); g.quadraticCurveTo(hx + 50, hy - 46, hx + 84, hy - 22); g.stroke();
  }
  g.strokeStyle = L; g.lineWidth = 3.4; g.beginPath(); line(); g.stroke();
  g.restore();
  if (wig) { // two fat horizontal curls over each ear, tucked against the head
    for (const k of [-1, 1]) for (const [dy, w] of [[-12, 25], [14, 27]] as [number, number][]) {
      const cx = hx + k * (hr * 0.88), cy = hy + dy;
      const gr = g.createLinearGradient(0, cy - 14, 0, cy + 14); gr.addColorStop(0, lt); gr.addColorStop(0.45, hc); gr.addColorStop(1, dk);
      g.fillStyle = gr; g.strokeStyle = L; g.lineWidth = 3.6; g.beginPath(); g.ellipse(cx, cy, w, 14, 0, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = shade(hc, 0.62); g.lineWidth = 2.6; g.beginPath(); g.arc(cx + k * (w - 9), cy + 1, 6.5, 0, 5.4); g.stroke();   // the curl's spiral end
      g.fillStyle = lt; g.beginPath(); g.ellipse(cx - k * 5, cy - 5, w * 0.45, 3, 0, 0, 7); g.fill();
    }
  }
  return true;
}
