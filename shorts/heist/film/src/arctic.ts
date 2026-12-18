// ARCTIC KIT (US Army, Greenland, about 1960): a costume kit for the character painter, hooked into draw.ts like the Georgian kit.
// References (PRODUCTION_BRIEF.md, section 2):
// - US Army extreme-cold-weather dress of the late 1950s (M-1951 field parka with its pile-lined hood and fur ruff, olive drab
//   OG-107; wind trousers with bellows cargo pockets; white "Mickey Mouse" vapour-barrier boots with the small air valve on
//   the outside of the ankle; the M-1951 pile cap with earflaps; a knitted wool watch cap). Photos of Camp Century personnel,
//   1959-62 (US Army Signal Corps film "The Story of Camp Century", 1961; campcentury.omeka.net).
// - Engineers and scientists in the trench: a white lab coat worn over wool shirts, a breast pocket with pens, a clip-on badge.
// - The reactor crew: grey coveralls with a chest zip and a film dosimeter badge on the chest.
import type { CharSpec } from './draw';

export type ArcOutfit = 'parka' | 'labcoat' | 'coverall';
export const isArc = (s: CharSpec) => ['parka', 'labcoat', 'coverall'].includes(s.outfit as string);
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1, 7), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
};
const FUR = '#D8CBB0', FUR_DK = '#9A8A70', BOOT = '#F2F0EA';
type G = CanvasRenderingContext2D;

// a ring of fur: many short tufts along a path, light on top, dark in the roots
const furAlong = (g: G, pts: [number, number][], r: number, col: string, dk: string, L: string, out = true) => {
  if (out) { g.fillStyle = L; for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, r + 3.2, 0, 7); g.fill(); } }
  g.fillStyle = dk; for (const [x, y] of pts) { g.beginPath(); g.arc(x, y + 1, r, 0, 7); g.fill(); }
  g.fillStyle = col; for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; g.beginPath(); g.arc(x - 1, y - 1.2, r * 0.78, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(255,250,235,0.55)'; g.lineWidth = 1.3;
  for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; const a = (i * 2.4) % 6.28; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); g.stroke(); }
  g.strokeStyle = 'rgba(60,40,20,0.35)'; for (let i = 0; i < pts.length; i += 2) { const [x, y] = pts[i]; g.beginPath(); g.moveTo(x + 2, y + 2); g.lineTo(x + 4, y + r * 0.7); g.stroke(); }
};

// ---------------------------------------------------------------- legs: wind trousers and white vapour-barrier boots
export function arcLeg(g: G, s: CharSpec, B: (u: number) => number[], fx: number, fy: number, side: number, L: string) {
  const seg = (u0: number, u1: number) => { g.beginPath(); for (let u = u0; u <= u1 + 0.001; u += 0.02) { const [x, y] = B(u); if (u === u0) g.moveTo(x, y); else g.lineTo(x, y); } };
  g.lineCap = 'round';
  const tr = s.trousers;
  g.strokeStyle = L; g.lineWidth = 23; seg(0, 0.8); g.stroke();
  g.strokeStyle = tr; g.lineWidth = 16.5; seg(0.02, 0.79); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 2.6; { const a = B(0.1), b = B(0.72); g.beginPath(); g.moveTo(a[0] - 4, a[1]); g.lineTo(b[0] - 4, b[1]); g.stroke(); }
  g.strokeStyle = 'rgba(20,20,10,0.35)'; g.lineWidth = 1.6; for (const u of [0.3, 0.46, 0.62]) { const [x, y] = B(u); g.beginPath(); g.moveTo(x - 7, y - 3); g.quadraticCurveTo(x, y + 2, x + 7, y - 1); g.stroke(); }   // creases
  { const [x, y] = B(0.36); g.fillStyle = shade(tr, 0.85); g.strokeStyle = L; g.lineWidth = 1.8; g.beginPath(); g.roundRect(x + side * 3 - 7, y - 6, 14, 15, 2); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x + side * 3 - 7, y - 2); g.lineTo(x + side * 3 + 7, y - 2); g.stroke(); }   // cargo pocket
  // the boot: a fat white rubber "Mickey Mouse" boot, a cream welt, a black sole, the little air valve at the ankle
  g.strokeStyle = L; g.lineWidth = 27; seg(0.76, 0.97); g.stroke();
  g.strokeStyle = BOOT; g.lineWidth = 21; seg(0.77, 0.96); g.stroke();
  g.fillStyle = L; g.beginPath(); g.ellipse(fx + 6 * side, fy + 1, 23, 12, 0, 0, 7); g.fill();
  g.fillStyle = BOOT; g.beginPath(); g.ellipse(fx + 6 * side, fy - 2, 19.5, 9, 0, 0, 7); g.fill();
  g.fillStyle = '#1E1C1E'; g.fillRect(fx + 6 * side - 20, fy + 4, 40, 5);
  g.strokeStyle = 'rgba(120,110,100,0.5)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(fx + 6 * side, fy + 1, 19, 4, 0, 0.1, Math.PI - 0.1); g.stroke();   // the welt
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(fx + 3 * side, fy - 5, 9, 2.6, 0, Math.PI * 1.1, Math.PI * 1.75); g.stroke();
  { const [x, y] = B(0.86); g.fillStyle = '#3A3A3E'; g.strokeStyle = L; g.lineWidth = 1.2; g.beginPath(); g.arc(x + side * 8, y, 2.6, 0, 7); g.fill(); g.stroke(); }   // the valve
  g.strokeStyle = 'rgba(150,145,140,0.6)'; g.lineWidth = 1.4; { const [x, y] = B(0.8); g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + 10, y + 1); g.stroke(); }
  g.strokeStyle = L;
}

// ---------------------------------------------------------------- below the waist: the parka's long skirt, the lab coat tails
export function arcSkirt(g: G, s: CharSpec, L: string) {
  const o = s.outfit as ArcOutfit;
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (o === 'coverall') return;   // the coverall legs are the trouser strokes
  const col = o === 'labcoat' ? '#F1EDE2' : s.coat;
  const hem = o === 'labcoat' ? 360 : 338;
  const sk = () => { g.beginPath(); g.moveTo(80, 270); g.lineTo(176, 270); g.quadraticCurveTo(186, 310, 190, hem); g.quadraticCurveTo(128, hem + 12, 66, hem); g.quadraticCurveTo(70, 310, 80, 270); g.closePath(); };
  g.fillStyle = col; sk(); g.fill();
  g.save(); sk(); g.clip();
  g.strokeStyle = 'rgba(0,0,0,0.07)'; g.lineWidth = 1.4; for (let q = -150; q < 150; q += 5) { g.beginPath(); g.moveTo(60 + q, 266); g.lineTo(60 + q + 110, hem + 14); g.stroke(); }
  g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 2.4; for (const x of [96, 160]) { g.beginPath(); g.moveTo(x, 290); g.quadraticCurveTo(x + (x < 128 ? -4 : 4), 320, x + (x < 128 ? -8 : 8), hem); g.stroke(); }
  if (o === 'parka') {   // two big bellows pockets with snap flaps, a drawcord hem
    for (const cx of [100, 156]) {
      g.fillStyle = shade(col, 0.9); g.strokeStyle = L; g.lineWidth = 2.2; g.beginPath(); g.roundRect(cx - 17, 292, 34, 32, 3); g.fill(); g.stroke();
      g.fillStyle = shade(col, 1.06); g.beginPath(); g.moveTo(cx - 19, 288); g.lineTo(cx + 19, 288); g.lineTo(cx + 18, 300); g.lineTo(cx - 18, 300); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#8A8A82'; g.beginPath(); g.arc(cx, 295, 2.6, 0, 7); g.fill(); g.lineWidth = 1.1; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 1.1; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(cx - 14, 321); g.lineTo(cx + 14, 321); g.stroke(); g.setLineDash([]);
    }
    g.fillStyle = shade(col, 0.78); g.fillRect(60, hem - 8, 140, 10);
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1.2; for (let x = 64; x < 196; x += 6) { g.beginPath(); g.moveTo(x, hem - 8); g.lineTo(x + 1, hem + 2); g.stroke(); }
  } else {   // the lab coat: a centre vent, a side pocket
    g.strokeStyle = 'rgba(80,80,90,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(128, 276); g.lineTo(128, hem + 4); g.stroke();
    g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); g.moveTo(144, 300); g.lineTo(170, 300); g.stroke();
  }
  g.restore();
  g.strokeStyle = L; g.lineWidth = 5.5; sk(); g.stroke();
  if (o === 'parka') {   // the waist drawcord, and its toggles
    g.strokeStyle = shade(col, 0.7); g.lineWidth = 2.4; g.beginPath(); g.moveTo(80, 272); g.quadraticCurveTo(128, 280, 176, 272); g.stroke();
    g.strokeStyle = '#E4DCC8'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(120, 276); g.quadraticCurveTo(116, 292, 119, 302); g.moveTo(136, 276); g.quadraticCurveTo(140, 290, 138, 300); g.stroke();
    g.fillStyle = '#2A2A26'; for (const [x, y] of [[119, 304], [138, 302]]) { g.beginPath(); g.roundRect(x - 3, y - 2, 6, 7, 2); g.fill(); }
  }
}

// ---------------------------------------------------------------- the coat fronts
export function arcBody(g: G, s: CharSpec, L: string) {
  const o = s.outfit as ArcOutfit;
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (o === 'parka') {
    // the storm flap over the zip with its row of snaps, two slanted chest pockets, the rank chevrons on the sleeve area
    const dk = shade(s.coat, 0.8);
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 2.4; g.beginPath(); g.moveTo(122, 196); g.lineTo(136, 196); g.lineTo(138, 300); g.lineTo(124, 300); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#9A9A90'; for (let y = 212; y < 296; y += 16) { g.beginPath(); g.arc(130.5, y, 2.4, 0, 7); g.fill(); g.lineWidth = 1; g.stroke(); }
    for (const [cx, k] of [[100, 1], [158, -1]] as [number, number][]) {
      g.fillStyle = shade(s.coat, 0.92); g.strokeStyle = L; g.lineWidth = 2;
      g.beginPath(); g.moveTo(cx - 15, 222 - 3 * k); g.lineTo(cx + 15, 222 + 3 * k); g.lineTo(cx + 14, 246 + 3 * k); g.lineTo(cx - 14, 246 - 3 * k); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = shade(s.coat, 1.08); g.beginPath(); g.moveTo(cx - 16, 218 - 3 * k); g.lineTo(cx + 16, 218 + 3 * k); g.lineTo(cx + 15, 229 + 3 * k); g.lineTo(cx - 15, 229 - 3 * k); g.closePath(); g.fill(); g.stroke();
    }
    if (s.stripes) { // sergeant's chevrons on the left sleeve top
      g.fillStyle = '#C8B070'; g.strokeStyle = L; g.lineWidth = 1.8;
      for (let i = 0; i < s.stripes; i++) { const yy = 200 + i * 8; g.beginPath(); g.moveTo(60, yy + 6); g.lineTo(71, yy); g.lineTo(82, yy + 6); g.lineTo(82, yy + 10.5); g.lineTo(71, yy + 4.5); g.lineTo(60, yy + 10.5); g.closePath(); g.fill(); g.stroke(); }
    }
    if (s.badgeTxt) { // a white name tape over the right pocket
      g.fillStyle = '#EDE8D8'; g.strokeStyle = L; g.lineWidth = 1.4; g.beginPath(); g.roundRect(142, 205, 34, 10, 1.5); g.fill(); g.stroke();
      g.fillStyle = '#1A1A16'; g.font = '900 7px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.badgeTxt, 159, 210.5);
    }
    // the hood, down: a thick fur-ruffed collar lying round the shoulders behind the head
    if (s.hat === 'parkahood') return;
    const pts: [number, number][] = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * (1.02 + 0.96 * i / 18); pts.push([128 + Math.cos(a) * 50, 196 + Math.sin(a) * 15 + 6]); }
    g.fillStyle = dk; g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.moveTo(78, 200); g.quadraticCurveTo(128, 168, 178, 200); g.quadraticCurveTo(128, 214, 78, 200); g.closePath(); g.fill(); g.stroke();
    furAlong(g, pts, 8, s.furCol ?? FUR, FUR_DK, L);
    return;
  }
  if (o === 'labcoat') {
    // olive wool shirt and a dark knit tie in the V, wide white lapels, a breast pocket with pens, a clip-on badge
    g.fillStyle = '#6A6A4A'; g.beginPath(); g.moveTo(108, 186); g.lineTo(148, 186); g.lineTo(136, 262); g.lineTo(120, 262); g.closePath(); g.fill();
    g.fillStyle = '#2A2A2E'; g.strokeStyle = L; g.lineWidth = 2; g.beginPath(); g.moveTo(124, 192); g.lineTo(132, 192); g.lineTo(134, 238); g.lineTo(128, 246); g.lineTo(122, 238); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#F1EDE2'; g.strokeStyle = L; g.lineWidth = 3;
    for (const k of [1, -1]) { const X = (x: number) => (k > 0 ? x : 256 - x);
      g.beginPath(); g.moveTo(X(104), 184); g.lineTo(X(92), 196); g.lineTo(X(98), 212); g.lineTo(X(90), 222); g.lineTo(X(122), 268); g.lineTo(X(112), 186); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.moveTo(124, 268); g.lineTo(124, 300); g.stroke();
    g.fillStyle = L; for (const y of [276, 292]) { g.beginPath(); g.arc(118, y, 3.2, 0, 7); g.fill(); }
    g.fillStyle = '#E6E1D4'; g.lineWidth = 2; g.beginPath(); g.roundRect(144, 228, 24, 22, 2); g.fill(); g.stroke();
    for (const [x, c] of [[150, '#2A4A9A'], [156, '#B8262E'], [162, '#1A1A1A']] as [number, string][]) { g.fillStyle = c; g.fillRect(x - 1.6, 218, 3.2, 14); g.fillStyle = '#C8C8CC'; g.fillRect(x - 1.6, 216, 3.2, 3); }
    g.fillStyle = '#F6F2E2'; g.strokeStyle = L; g.lineWidth = 1.4; g.beginPath(); g.roundRect(94, 232, 20, 26, 2); g.fill(); g.stroke();
    g.fillStyle = '#B8262E'; g.fillRect(96, 234, 16, 5); g.fillStyle = '#5A6A8A'; g.fillRect(98, 242, 7, 9);
    return;
  }
  // coverall: a long chest zip, a dosimeter badge, a name patch, a tool belt
  g.strokeStyle = L; g.lineWidth = 2.4; g.beginPath(); g.moveTo(128, 190); g.lineTo(128, 300); g.stroke();
  g.strokeStyle = '#B8B8B0'; g.lineWidth = 1.6; for (let y = 194; y < 298; y += 4) { g.beginPath(); g.moveTo(126, y); g.lineTo(130, y); g.stroke(); }
  g.fillStyle = shade(s.coat, 1.12); g.strokeStyle = L; g.lineWidth = 2.6; g.beginPath(); g.moveTo(104, 184); g.lineTo(128, 196); g.lineTo(152, 184); g.lineTo(158, 196); g.lineTo(128, 210); g.lineTo(98, 196); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#F4F0E0'; g.lineWidth = 1.4; g.beginPath(); g.roundRect(142, 214, 18, 24, 2); g.fill(); g.stroke();   // the film badge
  g.fillStyle = '#2A2A2E'; g.fillRect(145, 218, 12, 8); g.fillStyle = '#E8B830'; g.fillRect(145, 228, 12, 6);
  g.fillStyle = '#1E1E22'; g.fillRect(62, 270, 132, 11); g.fillStyle = '#A8A89C'; g.fillRect(122, 270, 12, 11);
  g.fillStyle = '#3A3A36'; g.strokeStyle = L; g.lineWidth = 1.6; g.beginPath(); g.roundRect(150, 274, 16, 22, 2); g.fill(); g.stroke();
}

// ---------------------------------------------------------------- hats: the pile cap with earflaps, the wool watch cap, the hood up
export function arcHat(g: G, s: CharSpec, hx: number, hy: number, L: string): boolean {
  const hc = s.hatCol ?? '#5A6238';
  if (s.hat === 'pile') {   // M-1951 pile cap: an olive crown, a pile-fur visor turned up, earflaps tied up over the top
    g.lineWidth = 6.5; g.strokeStyle = L;
    g.fillStyle = hc; g.beginPath(); g.moveTo(hx - 82, hy - 34); g.bezierCurveTo(hx - 84, hy - 128, hx + 84, hy - 128, hx + 82, hy - 34); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 2.4; for (const k of [-40, 0, 40]) { g.beginPath(); g.moveTo(hx + k * 0.6, hy - 106); g.quadraticCurveTo(hx + k, hy - 70, hx + k * 1.1, hy - 40); g.stroke(); }
    // earflaps: down over the ears when flaps = true, else tied up at the sides
    const down = !!s.chops;
    for (const k of [-1, 1]) {
      g.fillStyle = '#7A6A52'; g.strokeStyle = L; g.lineWidth = 5;
      g.beginPath();
      if (down) { g.moveTo(hx + k * 66, hy - 40); g.quadraticCurveTo(hx + k * 96, hy - 20, hx + k * 90, hy + 26); g.quadraticCurveTo(hx + k * 76, hy + 34, hx + k * 66, hy + 18); g.closePath(); }
      else { g.moveTo(hx + k * 60, hy - 36); g.quadraticCurveTo(hx + k * 98, hy - 46, hx + k * 92, hy - 78); g.quadraticCurveTo(hx + k * 72, hy - 82, hx + k * 54, hy - 66); g.closePath(); }
      g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,240,210,0.3)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(hx + k * (74 + (i % 3) * 6), hy + (down ? -20 + i * 5 : -50 - i * 3), 2, 0, 7); g.fill(); }
    }
    const band = () => { g.beginPath(); g.moveTo(hx - 86, hy - 28); g.quadraticCurveTo(hx, hy - 46, hx + 86, hy - 28); g.lineTo(hx + 84, hy - 52); g.quadraticCurveTo(hx, hy - 76, hx - 84, hy - 52); g.closePath(); };
    g.fillStyle = '#7A6A52'; g.strokeStyle = L; g.lineWidth = 5.5; band(); g.fill(); g.stroke();
    g.save(); band(); g.clip(); g.fillStyle = 'rgba(255,240,210,0.28)'; for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(hx - 84 + (i * 23) % 168, hy - 72 + (i * 13) % 46, 2.2, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(40,30,20,0.3)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(hx - 80 + (i * 37) % 160, hy - 70 + (i * 17) % 44, 1.6, 0, 7); g.fill(); } g.restore();
    return true;
  }
  if (s.hat === 'watchcap') {   // a knitted wool watch cap: a ribbed crown and a deep turned-up cuff
    g.lineWidth = 6.5; g.strokeStyle = L;
    g.fillStyle = hc; g.beginPath(); g.moveTo(hx - 80, hy - 36); g.bezierCurveTo(hx - 80, hy - 124, hx + 80, hy - 124, hx + 80, hy - 36); g.closePath(); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.moveTo(hx - 80, hy - 36); g.bezierCurveTo(hx - 80, hy - 124, hx + 80, hy - 124, hx + 80, hy - 36); g.closePath(); g.clip();
    g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 2.2; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(hx + i * 12, hy - 50); g.quadraticCurveTo(hx + i * 10, hy - 90, hx + i * 4, hy - 112); g.stroke(); } g.restore();
    const cuff = () => { g.beginPath(); g.moveTo(hx - 84, hy - 30); g.quadraticCurveTo(hx, hy - 44, hx + 84, hy - 30); g.lineTo(hx + 82, hy - 58); g.quadraticCurveTo(hx, hy - 72, hx - 82, hy - 58); g.closePath(); };
    g.fillStyle = shade(hc, 0.86); g.strokeStyle = L; g.lineWidth = 5.5; cuff(); g.fill(); g.stroke();
    g.save(); cuff(); g.clip(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2.4; for (let x = -84; x <= 84; x += 7) { g.beginPath(); g.moveTo(hx + x, hy - 70); g.lineTo(hx + x, hy - 28); g.stroke(); } g.restore();
    return true;
  }
  if (s.hat === 'parkahood') {   // the parka hood up: olive cloth round the head, a deep fur ruff framing the face
    g.lineWidth = 6.5; g.strokeStyle = L;
    const outer = () => { g.moveTo(hx - 98, hy + 40); g.bezierCurveTo(hx - 118, hy - 150, hx + 118, hy - 150, hx + 98, hy + 40); g.quadraticCurveTo(hx, hy + 64, hx - 98, hy + 40); g.closePath(); };
    g.fillStyle = hc; g.beginPath(); outer(); g.ellipse(hx, hy + 6, 74, 78, 0, 0, Math.PI * 2, true); g.fill('evenodd');
    g.beginPath(); outer(); g.stroke();
    g.save(); g.beginPath(); outer(); g.clip();
    g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 2.6; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(hx + k * 30, hy - 116); g.quadraticCurveTo(hx + k * 96, hy - 70, hx + k * 92, hy + 30); g.stroke(); } g.restore();
    // the fur ruff round the face opening
    const pts: [number, number][] = []; for (let i = 0; i <= 34; i++) { const a = (Math.PI * 2 * i) / 34; pts.push([hx + Math.cos(a) * 78, hy + 6 + Math.sin(a) * 82]); }
    furAlong(g, pts, 11, s.furCol ?? FUR, FUR_DK, L, true);
    return true;
  }
  return false;
}
