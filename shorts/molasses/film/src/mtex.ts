// Canvas textures for the molasses film (drawn once, cached). References are logged in PRODUCTION_BRIEF.md.
// - The tank: riveted steel plates in seven courses, painted grey and later rust-brown over the leaks (Puleo, "Dark Tide";
//   Wikipedia; Boston City Archives photo of the tank from the El, 1916).
// - Commercial Street c.1919: granite-sett paving, four- and five-storey brick tenements with shops below, iron fire escapes,
//   the Atlantic Avenue El on riveted steel columns (Historic New England, Boston Elevated Railway photos; Leslie Jones, BPL).
import * as THREE from 'three';
import { ct } from './tex2';

const speck = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, cols: string[], s0 = 1, s1 = 3, a0 = 0.1, a1 = 0.4) => {
  for (let i = 0; i < n; i++) { g.globalAlpha = a0 + r() * (a1 - a0); g.fillStyle = cols[i % cols.length]; const s = s0 + r() * (s1 - s0); g.fillRect(r() * w, r() * h, s, s * (0.5 + r())); }
  g.globalAlpha = 1;
};
const blot = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, cols: string[], rad: [number, number], a = 0.2) => {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rr = rad[0] + r() * (rad[1] - rad[0]); const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, cols[i % cols.length]); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  g.globalAlpha = 1;
};
export const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };

// ---------------------------------------------------------------- the tank
// One texture covers a quarter of the circumference (seven plates) and the full height (seven courses).
// kind: grey (a few weeping seams), leaky (the leaks worse: long brown runs), brown (painted over: the runs only as darker ridges)
export const tankTex = (kind: 'grey' | 'leaky' | 'brown') => ct('tank_' + kind, 2048, 1024, (g, r) => {
  const base = kind === 'brown' ? '#6A3A22' : '#8A8E92';
  g.fillStyle = base; g.fillRect(0, 0, 2048, 1024);
  blot(g, r, 2048, 1024, 60, [shade(base, 0.82), shade(base, 1.14)], [40, 180], 0.35);
  speck(g, r, 2048, 1024, 14000, [shade(base, 0.7), shade(base, 1.25)], 1, 3, 0.1, 0.35);
  const PW = 2048 / 7, CH = 1024 / 7;
  // plate laps: the upper plate overlaps the lower (a shadow line below each course seam), the vertical seams offset per course
  for (let c = 0; c < 7; c++) {
    const y = c * CH, off = (c % 2) * PW / 2;
    g.fillStyle = 'rgba(0,0,0,0.38)'; g.fillRect(0, y + CH - 3, 2048, 5); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, y + CH - 7, 2048, 3);
    for (let k = -1; k <= 7; k++) { const x = off + k * PW; g.fillStyle = 'rgba(0,0,0,0.32)'; g.fillRect(x, y, 4, CH); g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(x + 5, y, 2, CH); }
    // rivet rows: double along the course seams, single up the vertical seams
    for (let x = 6; x < 2048; x += 11) for (const yy of [y + CH - 14, y + CH + 9]) { g.fillStyle = shade(base, 0.55); g.beginPath(); g.arc(x, yy, 3.4, 0, 7); g.fill(); g.fillStyle = shade(base, 1.35); g.beginPath(); g.arc(x - 1, yy - 1, 1.5, 0, 7); g.fill(); }
    for (let k = -1; k <= 7; k++) for (let yy = y + 10; yy < y + CH - 12; yy += 11) for (const dx of [-8, 14]) { const x = off + k * PW + dx; g.fillStyle = shade(base, 0.55); g.beginPath(); g.arc(x, yy, 3.2, 0, 7); g.fill(); g.fillStyle = shade(base, 1.35); g.beginPath(); g.arc(x - 1, yy - 1, 1.4, 0, 7); g.fill(); }
  }
  // the runs: from seams and rivet lines downward, sticky brown, glossy edges
  const runs = kind === 'grey' ? 26 : kind === 'leaky' ? 90 : 60;
  for (let i = 0; i < runs; i++) {
    const c = Math.floor(r() * 7), x = (c % 2) * PW / 2 + Math.floor(r() * 8) * PW + (r() < 0.5 ? -8 : 14) + (r() - 0.5) * 6;
    const y0 = c * CH + r() * CH, L = (kind === 'grey' ? 40 + r() * 160 : 120 + r() * 520), w = 3 + r() * (kind === 'leaky' ? 10 : 6);
    const gr = g.createLinearGradient(0, y0, 0, y0 + L);
    if (kind === 'brown') { gr.addColorStop(0, 'rgba(40,18,8,0.55)'); gr.addColorStop(1, 'rgba(40,18,8,0)'); }
    else { gr.addColorStop(0, 'rgba(58,26,8,0.95)'); gr.addColorStop(0.7, 'rgba(70,34,10,0.8)'); gr.addColorStop(1, 'rgba(70,34,10,0)'); }
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - w / 2, y0);
    for (let k = 0; k <= 8; k++) g.lineTo(x - w / 2 + Math.sin(k * 1.3 + i) * 1.5, y0 + (L * k) / 8);
    for (let k = 8; k >= 0; k--) g.lineTo(x + w / 2 + Math.sin(k * 1.3 + i) * 1.5 + (k === 8 ? 2 : 0), y0 + (L * k) / 8);
    g.closePath(); g.fill();
    if (kind !== 'brown') { g.fillStyle = 'rgba(255,210,150,0.35)'; g.fillRect(x - w / 2 + 1, y0 + 4, 1.4, L * 0.6); g.fillStyle = 'rgba(58,26,8,0.9)'; g.beginPath(); g.ellipse(x, y0 + L * 0.72, w * 0.7, w, 0, 0, 7); g.fill(); }
  }
  if (kind === 'brown') { g.strokeStyle = 'rgba(255,220,180,0.06)'; g.lineWidth = 18; for (let x = 0; x < 2048; x += 36) { g.beginPath(); g.moveTo(x + r() * 8, 0); g.lineTo(x + r() * 8, 1024); g.stroke(); } }   // roller marks
}, { repeat: [4, 1] });

// ---------------------------------------------------------------- the street
// granite setts: grey-violet blocks in courses, joints with dark grit; snow, slush or sun-dry
export const settsTex = (kind: 'snow' | 'slush' | 'dry') => ct('setts_' + kind, 1024, 1024, (g, r) => {
  g.fillStyle = kind === 'dry' ? '#6A6270' : '#3E3A46'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 32) { const off = (y / 32) % 2 ? 0 : 26; for (let x = -52 + off; x < 1024; x += 52) {
    const k = 0.75 + r() * 0.45, base = kind === 'dry' ? [150, 142, 150] : [118, 112, 126];
    g.fillStyle = `rgb(${Math.round(base[0] * k)},${Math.round(base[1] * k)},${Math.round(base[2] * k)})`; g.beginPath(); g.roundRect(x + 3, y + 3, 46 + (r() - 0.5) * 4, 26, 6); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x + 7, y + 6, 36, 3); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + 6, y + 24, 40, 3);
  } }
  speck(g, r, 1024, 1024, 8000, ['#2A2630', '#B8B0C0'], 1, 2.5, 0.08, 0.3);
  if (kind === 'snow') {
    blot(g, r, 1024, 1024, 70, ['rgba(250,252,255,1)', 'rgba(230,236,250,1)'], [30, 140], 0.75);
    for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(80,80,100,0.35)'; g.lineWidth = 8; const x = r() * 1024; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 40, 300, x - 40, 700, x + 10, 1024); g.stroke(); }   // wheel ruts
    speck(g, r, 1024, 1024, 4000, ['#FFFFFF', '#C8D0E8'], 1, 3, 0.4, 0.9);
  } else if (kind === 'slush') {
    blot(g, r, 1024, 1024, 50, ['rgba(200,206,220,1)', 'rgba(60,64,80,1)'], [30, 120], 0.4);
    blot(g, r, 1024, 1024, 40, ['rgba(40,44,60,1)'], [20, 90], 0.5);   // wet puddles
  } else {
    blot(g, r, 1024, 1024, 30, ['rgba(80,60,40,1)'], [20, 80], 0.12);   // old stains
  }
}, { repeat: [1, 1] });
// the sidewalk: big granite flags with a curb
export const flagsTex = (snow: boolean) => ct('flags' + snow, 512, 512, (g, r) => {
  g.fillStyle = '#7A7480'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 170) { const k = 0.85 + r() * 0.25; g.fillStyle = `rgb(${Math.round(168 * k)},${Math.round(160 * k)},${Math.round(168 * k)})`; g.fillRect(x + 3, y + 3, 164, 122); }
  speck(g, r, 512, 512, 5000, ['#4A4650', '#D8D0D8'], 1, 2, 0.1, 0.35);
  if (snow) blot(g, r, 512, 512, 30, ['rgba(250,252,255,1)'], [20, 90], 0.7);
}, { repeat: [1, 1] });
// a tenement front: brick, 4 or 5 storeys of sash windows with stone lintels and sills, a shop below with its sign band
const SHOPS = ['PANETTERIA', 'SALUMERIA', 'BARBIERE', 'CAFFE', 'MACELLERIA', 'DROGHERIA', 'SARTORIA', 'VINI E OLII', 'PASTICCERIA', 'FRUTTA'];
export const brickFrontTex = (seed: number, floors: number, season: 'winter' | 'summer') => ct('brick' + seed + floors + season, 512, 1024, (g, r) => {
  const cols = ['#8A3A2A', '#9A4A30', '#7A3428', '#A85A3A', '#6A3A30', '#8A4A3A'];
  const base = cols[seed % cols.length];
  g.fillStyle = shade(base, 0.6); g.fillRect(0, 0, 512, 1024);
  for (let y = 0; y < 1024; y += 9) { const off = (y / 9) % 2 ? 0 : 10; for (let x = -20 + off; x < 512; x += 20) { const k = 0.82 + r() * 0.32; g.fillStyle = shade(base, k); g.fillRect(x + 1, y + 1, 18, 7); } }
  blot(g, r, 512, 1024, 30, ['rgba(20,14,14,1)', 'rgba(220,180,150,1)'], [40, 160], 0.16);   // soot and weathering
  const top = 60, fh = (1024 - top - 220) / floors;
  g.fillStyle = shade(base, 0.7); g.fillRect(0, 0, 512, 40); g.fillStyle = '#C8BCA8'; g.fillRect(0, 40, 512, 10);   // cornice
  for (let f = 0; f < floors; f++) for (let c = 0; c < 3; c++) {
    const x = 50 + c * 150, y = top + f * fh + fh * 0.18, w = 82, h = fh * 0.62;
    g.fillStyle = '#C8BCA8'; g.fillRect(x - 8, y - 12, w + 16, 12); g.fillRect(x - 6, y + h, w + 12, 9);   // lintel, sill
    g.fillStyle = '#E8E0D0'; g.fillRect(x - 3, y - 3, w + 6, h + 6);
    const lit = ((seed * 7 + f * 3 + c) % 5) === 0;
    g.fillStyle = lit ? '#3A3020' : '#1E2030'; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(160,180,220,0.18)'; g.fillRect(x + 4, y + 4, w * 0.4, h * 0.4);   // sky in the glass
    if (((seed + f + c * 2) % 3) === 0) { g.fillStyle = season === 'summer' ? '#E8E0C8' : '#D8CCB8'; g.fillRect(x + 2, y + 2, w - 4, h * 0.35); }   // a blind half down
    g.fillStyle = '#E8E0D0'; g.fillRect(x, y + h / 2 - 2, w, 5); g.fillRect(x + w / 2 - 2, y, 4, h);
    if (season === 'winter') { g.fillStyle = '#F4F6FF'; g.fillRect(x - 6, y + h - 3, w + 12, 6); }   // snow on the sill
  }
  // the shop: a wide window, a door, the sign band
  const gy = 1024 - 220;
  g.fillStyle = '#2A2A22'; g.fillRect(0, gy, 512, 220);
  g.fillStyle = seed % 2 ? '#2E4A3A' : '#4A2A2A'; g.fillRect(0, gy, 512, 44);
  g.fillStyle = '#E8D8A0'; g.font = '900 30px "Open Sans", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SHOPS[seed % SHOPS.length], 256, gy + 23);
  g.fillStyle = '#3A3428'; g.fillRect(20, gy + 56, 300, 150); g.fillStyle = '#C8B890'; g.fillRect(28, gy + 64, 284, 134);
  g.fillStyle = 'rgba(40,30,20,0.85)'; g.fillRect(32, gy + 68, 276, 126);
  for (let i = 0; i < 9; i++) { g.fillStyle = ['#C8A060', '#A84A2A', '#E8D8B0', '#6A8A4A'][i % 4]; g.beginPath(); g.arc(60 + i * 30, gy + 170, 11, 0, 7); g.fill(); }   // goods in the window
  g.fillStyle = '#4A3424'; g.fillRect(352, gy + 56, 110, 164); g.fillStyle = '#2A1E14'; g.fillRect(362, gy + 66, 90, 70);
  g.fillStyle = '#C8A050'; g.beginPath(); g.arc(440, gy + 150, 5, 0, 7); g.fill();
}, { srgb: true });
// clapboard for the frame house; corrugated iron for the shed
export const clapTex = (base: string) => ct('clap' + base, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(0, y + 13, 512, 3); g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(0, y, 512, 2); }
  blot(g, r, 512, 512, 20, ['rgba(40,30,20,1)'], [20, 90], 0.12); speck(g, r, 512, 512, 2000, ['#2A2018'], 1, 2, 0.05, 0.2);
}, { repeat: [1, 1] });
export const corrIronTex = () => ct('corrIron', 512, 512, (g, r) => {
  for (let x = 0; x < 512; x++) { const k = 0.5 + 0.5 * Math.sin(x / 512 * Math.PI * 2 * 16); const v = Math.round(100 + k * 70); g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.fillRect(x, 0, 1, 512); }
  blot(g, r, 512, 512, 30, ['rgba(140,70,30,1)'], [10, 60], 0.3);
}, { repeat: [1, 1] });
// painted riveted steel for the El (dark green) and the ship (black hull)
export const elSteelTex = (base = '#3E4A40') => ct('elsteel' + base, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  blot(g, r, 512, 512, 40, [shade(base, 0.7), 'rgba(140,70,30,1)', shade(base, 1.2)], [10, 70], 0.3);
  for (let x = 8; x < 512; x += 16) for (const y of [12, 500]) { g.fillStyle = shade(base, 0.55); g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); g.fillStyle = shade(base, 1.4); g.beginPath(); g.arc(x - 1, y - 1, 1.4, 0, 7); g.fill(); }
  for (let y = 8; y < 512; y += 16) for (const x of [12, 500]) { g.fillStyle = shade(base, 0.55); g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); }
  speck(g, r, 512, 512, 3000, [shade(base, 0.6), shade(base, 1.3)], 1, 2, 0.1, 0.3);
}, { repeat: [1, 1] });
export const quayTex = () => ct('quay', 512, 256, (g, r) => {
  g.fillStyle = '#5A5660'; g.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 64) for (let x = (y / 64) % 2 ? -60 : 0; x < 512; x += 120) { const k = 0.8 + r() * 0.3; g.fillStyle = `rgb(${Math.round(140 * k)},${Math.round(134 * k)},${Math.round(140 * k)})`; g.fillRect(x + 3, y + 3, 114, 58); }
  blot(g, r, 512, 256, 20, ['rgba(40,60,40,1)'], [20, 70], 0.3);
}, { repeat: [1, 1] });
// the El car: a steel body, a cream window band, route boards
export const carTex = () => ct('elcar', 1024, 256, (g) => {
  g.fillStyle = '#3A5A44'; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = '#E8DCB8'; g.fillRect(0, 60, 1024, 90);
  for (let i = 0; i < 14; i++) { g.fillStyle = '#2A2A30'; g.fillRect(30 + i * 70, 70, 52, 70); g.fillStyle = 'rgba(200,210,230,0.35)'; g.fillRect(34 + i * 70, 74, 20, 30); }
  g.fillStyle = '#1E2A22'; g.fillRect(0, 230, 1024, 26); g.fillStyle = '#C8A050'; g.fillRect(0, 160, 1024, 6);
  g.fillStyle = '#E8DCB8'; g.font = '900 36px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText('ATLANTIC AVE', 512, 210);
});
// the company's sign on the tank (invented wording)
export const safeTex = () => ct('safeSign', 768, 384, (g) => {
  g.fillStyle = '#F2E8CC'; g.fillRect(0, 0, 768, 384); g.strokeStyle = '#1E2A4A'; g.lineWidth = 16; g.strokeRect(14, 14, 740, 356);
  g.fillStyle = '#1E2A4A'; g.font = '900 64px "Open Sans", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('MOLASSES', 384, 110); g.font = '900 96px "Open Sans", Arial'; g.fillStyle = '#A82A2A'; g.fillText('SAFE AS', 384, 220); g.fillText('A BANK', 384, 312);
});
// the enamel thermometer on the tenement wall; k = 0 (2 F) .. 1 (41 F)
export const thermoTex = (k: number) => ct('thermo' + Math.round(k * 40), 256, 1024, (g) => {
  g.fillStyle = '#1E3A6A'; g.beginPath(); g.roundRect(0, 0, 256, 1024, 40); g.fill();
  g.fillStyle = '#F2EEE2'; g.beginPath(); g.roundRect(18, 18, 220, 988, 30); g.fill();
  g.fillStyle = '#1E3A6A'; g.font = '900 30px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText('FAHRENHEIT', 128, 70);
  g.fillStyle = '#E8E4DC'; g.fillRect(112, 110, 32, 780); g.strokeStyle = '#8A8A8A'; g.lineWidth = 3; g.strokeRect(112, 110, 32, 780);
  const y0 = 880, y1 = 140, deg = (d: number) => y0 - ((d + 10) / 70) * (y0 - y1);
  g.fillStyle = '#1E1E1E'; g.font = '700 26px "Open Sans", Arial'; g.textAlign = 'right';
  for (let d = -10; d <= 60; d += 10) { const y = deg(d); g.fillRect(150, y - 1.5, 26, 3); g.fillText(String(d), 100, y + 9); }
  const lvl = deg(2 + 39 * k);
  g.fillStyle = '#C8262E'; g.fillRect(118, lvl, 20, 890 - lvl); g.beginPath(); g.arc(128, 930, 46, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(122, lvl, 4, 880 - lvl);
});
export const _mt = [THREE];
