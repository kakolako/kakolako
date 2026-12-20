// The great cabin of a 1760s man-of-war (references: RMG great-cabin models and drawings, NMRN): a row of raked stern windows
// with small panes and a cushioned locker under them, the deck beams low overhead, a chequered painted floor cloth, panelled
// bulkheads, a gun lashed under canvas, the chart table with the chart, dividers, parallel rule and the logbook, H4's box, a
// tell-tale compass hanging from the beams, a swinging lantern. Out of the windows: the moonlit Atlantic, or Jamaica by day.
import React, { useMemo } from 'react';
import { boxGeo } from './bevel';
import * as THREE from 'three';
import { V3, CAB_W, CTABLE, CTABLE_TOP, LANTERN, LOGBOOK, WATCHBOX, T, palIdOf, shotNo, clamp, rnd } from './cues';
import { tm } from './tex3';
import { ct, glowTex } from './tex2';
import { plasterTex } from './texkit';
import { Actor, handWorld } from './cast';
import { Motes } from './lookworld';
import { H4, Lantern, brassM, brassDkM, steelM, silverM } from './heroes';

export type Fx = { pos: V3; col: string; i: number; rim?: number; shadow?: boolean; cardCol?: string };
const W = CAB_W, X0 = (W.x0 + W.x1) / 2;
const MOON_C: V3 = [X0 - 3.5, 5.5, -16];
const SUN_C: V3 = [X0 + 2.5, 6.5, -12];
const roll = (t: number) => 0.03 * Math.sin(t * 0.9 + 0.5) + 0.01 * Math.sin(t * 1.7);
export const cabinFx = (t: number): Fx[] => {
  const pal = palIdOf(t), sw = roll(t);
  const lp: V3 = [LANTERN[0] + Math.sin(-sw * 3) * 0.35, LANTERN[1] - 0.2, LANTERN[2]];
  const fl = 1 + 0.05 * Math.sin(t * 11) + 0.03 * Math.sin(t * 23);
  if (pal === 'cabinD') return [
    { pos: SUN_C, col: '#FFE2B0', i: 240, rim: 3, shadow: true, cardCol: '#FFF2E0' },
    { pos: [X0, 1.6, W.zb - 1.5], col: '#A8D8FF', i: 8, rim: 1.5 },
    { pos: [X0 + 1.5, 1.8, 0.8], col: '#E0D0FF', i: 2 },
  ];
  return [
    { pos: lp, col: '#FFB45A', i: 2.4 * fl, rim: 2.5, shadow: true, cardCol: '#FFE2C0' },
    { pos: [MOON_C[0] + 2, 2.6, W.zb - 3], col: '#8A9CFF', i: 32, rim: 2.5 },
    { pos: [X0 + 2.4, 1.5, 0.6], col: '#6A70E0', i: 1.2 },
  ];
};

// ---------------------------------------------------------------- textures
const chequerTex = () => ct('cabChequer', 1024, 1024, (g, r) => {
  const n = 8, s = 1024 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const k = 0.9 + r() * 0.12; g.fillStyle = (i + j) % 2 ? `rgb(${Math.round(232 * k)},${Math.round(224 * k)},${Math.round(204 * k)})` : `rgb(${Math.round(36 * k)},${Math.round(34 * k)},${Math.round(36 * k)})`;
    g.fillRect(i * s, j * s, s, s);
  }
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,70,40' : '255,250,240'},0.06)`; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 10, 1 + r() * 3); }
  for (let i = 0; i < 18; i++) { const x = r() * 1024, y = r() * 1024, rr = 40 + r() * 120; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(80,60,30,0.16)'); gr.addColorStop(1, 'rgba(80,60,30,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
}, { repeat: [1, 1] });
const deckTex = () => ct('cabDeck', 512, 512, (g, r) => {
  for (let i = 0; i < 8; i++) { const k = 0.85 + r() * 0.2; g.fillStyle = `rgb(${Math.round(168 * k)},${Math.round(134 * k)},${Math.round(92 * k)})`; g.fillRect(0, i * 64, 512, 64); g.fillStyle = '#1A1410'; g.fillRect(0, i * 64, 512, 3); for (let q = 0; q < 10; q++) { g.fillStyle = 'rgba(60,40,20,0.2)'; g.fillRect(0, i * 64 + 6 + r() * 54, 512, 1); } }
});
const viewTex = (day: boolean) => ct('cabView' + day, 2048, 1024, (g, r) => {
  const hz = 600;
  const sky = g.createLinearGradient(0, 0, 0, hz);
  if (day) { sky.addColorStop(0, '#3A78D8'); sky.addColorStop(0.75, '#8CC4F0'); sky.addColorStop(1, '#E6F0F2'); }
  else { sky.addColorStop(0, '#060A20'); sky.addColorStop(0.7, '#14204A'); sky.addColorStop(1, '#2E3A6A'); }
  g.fillStyle = sky; g.fillRect(0, 0, 2048, hz);
  if (day) {
    for (let i = 0; i < 14; i++) { const x = r() * 2048, y = 80 + r() * 240; for (let j = 0; j < 6; j++) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(x + j * 34 - 90, y + Math.sin(j) * 10, 60 + r() * 40, 22 + r() * 10, 0, 0, 7); g.fill(); } }
    // Jamaica: blue mountains behind green hills, a white beach, palms, the fort and the anchored shipping of Port Royal
    g.fillStyle = '#5A7AA8'; g.beginPath(); g.moveTo(0, hz); for (let x = 0; x <= 2048; x += 32) g.lineTo(x, hz - 150 - 90 * Math.abs(Math.sin(x * 0.004)) - 30 * Math.sin(x * 0.019)); g.lineTo(2048, hz); g.fill();
    g.fillStyle = '#3A7A3A'; g.beginPath(); g.moveTo(0, hz); for (let x = 0; x <= 2048; x += 24) g.lineTo(x, hz - 60 - 40 * Math.abs(Math.sin(x * 0.007 + 1)) - 10 * r()); g.lineTo(2048, hz); g.fill();
    g.fillStyle = '#F2E6C0'; g.fillRect(0, hz - 8, 2048, 12);
    for (let i = 0; i < 30; i++) { const x = r() * 2048, h = 40 + r() * 30; g.strokeStyle = '#3A2A1A'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, hz - 4); g.quadraticCurveTo(x + 8, hz - h / 2, x + 4, hz - h); g.stroke(); g.fillStyle = '#2A5A2A'; for (let a = 0; a < 6; a++) { g.beginPath(); g.ellipse(x + 4 + Math.cos(a) * 12, hz - h + Math.sin(a) * 4, 16, 4, a, 0, 7); g.fill(); } }
    g.fillStyle = '#B8A888'; g.fillRect(1400, hz - 34, 160, 30); g.fillStyle = '#9A8A6A'; for (let x = 1400; x < 1560; x += 20) g.fillRect(x, hz - 42, 12, 10);
    for (let i = 0; i < 7; i++) { const x = 300 + i * 230 + r() * 60; g.strokeStyle = '#2A2420'; g.lineWidth = 3; for (const dx of [0, 22, 44]) { g.beginPath(); g.moveTo(x + dx, hz + 30); g.lineTo(x + dx, hz - 40 - (dx === 22 ? 14 : 0)); g.stroke(); } g.fillStyle = '#3A2A20'; g.beginPath(); g.moveTo(x - 14, hz + 26); g.lineTo(x + 60, hz + 26); g.lineTo(x + 50, hz + 38); g.lineTo(x - 6, hz + 38); g.fill(); }
  } else {
    for (let i = 0; i < 1500; i++) { const s = r(); g.fillStyle = `rgba(255,255,255,${0.3 + 0.7 * s * s})`; g.beginPath(); g.arc(r() * 2048, r() * (hz - 40), 0.6 + s * 1.6, 0, 7); g.fill(); }
    for (let i = 0; i < 8; i++) { const x = r() * 2048, y = 100 + r() * 300; g.fillStyle = 'rgba(70,80,130,0.35)'; g.beginPath(); g.ellipse(x, y, 160 + r() * 160, 26 + r() * 20, 0, 0, 7); g.fill(); }
  }
  // the sea, with a glitter path under the Moon or the sun
  const sea = g.createLinearGradient(0, hz, 0, 1024);
  if (day) { sea.addColorStop(0, '#3AA8C8'); sea.addColorStop(1, '#0A5A88'); } else { sea.addColorStop(0, '#1A2A5A'); sea.addColorStop(1, '#060A1E'); }
  g.fillStyle = sea; g.fillRect(0, hz, 2048, 1024 - hz);
  for (let i = 0; i < 1600; i++) { const y = hz + Math.pow(r(), 1.6) * (1024 - hz), x = r() * 2048, w = 6 + (y - hz) * 0.12; g.fillStyle = day ? 'rgba(255,255,255,0.18)' : 'rgba(120,140,220,0.16)'; g.fillRect(x, y, w, 1.5 + (y - hz) * 0.006); }
  const gx = day ? 1300 : 620;
  for (let i = 0; i < 700; i++) { const y = hz + Math.pow(r(), 1.3) * (1024 - hz), spread = 30 + (y - hz) * 0.5, x = gx + (r() - 0.5) * 2 * spread; g.fillStyle = day ? 'rgba(255,250,220,0.7)' : 'rgba(230,236,255,0.75)'; g.fillRect(x, y, 6 + r() * 14, 2); }
  if (!day) { g.fillStyle = '#F6F2E2'; g.beginPath(); g.arc(gx, 170, 34, 0, 7); g.fill(); const gr = g.createRadialGradient(gx, 170, 30, gx, 170, 160); gr.addColorStop(0, 'rgba(180,190,255,0.5)'); gr.addColorStop(1, 'rgba(180,190,255,0)'); g.fillStyle = gr; g.fillRect(gx - 160, 10, 320, 320); }
}, { srgb: true });
// the passage chart: the Atlantic from the Channel to the Caribbean, the track pricked off day by day
const chartTex = (deg: number) => ct('cabChart' + Math.round(deg * 10), 1280, 900, (g, r) => {
  g.fillStyle = '#E8DAB4'; g.fillRect(0, 0, 1280, 900);
  const sea = g.createLinearGradient(0, 0, 1280, 900); sea.addColorStop(0, 'rgba(90,140,170,0.25)'); sea.addColorStop(1, 'rgba(90,140,170,0.12)'); g.fillStyle = sea; g.fillRect(0, 0, 1280, 900);
  for (let i = 0; i < 40; i++) { const x = r() * 1280, y = r() * 900, rr = 40 + r() * 140; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(150,110,50,0.14)'); gr.addColorStop(1, 'rgba(150,110,50,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  const coast = (pts: [number, number][], col = '#D8C08A') => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.save(); g.strokeStyle = 'rgba(40,80,120,0.4)'; g.lineWidth = 18; g.stroke(); g.restore(); g.fillStyle = col; g.fill(); g.strokeStyle = '#3A2A18'; g.lineWidth = 3; g.stroke(); };
  coast([[1180, 0], [1280, 0], [1280, 420], [1230, 380], [1200, 300], [1150, 250], [1160, 160], [1120, 90]]);          // Europe
  coast([[1160, 520], [1280, 470], [1280, 900], [1180, 900], [1140, 760], [1120, 640]], '#E2C894');                    // Africa
  coast([[0, 0], [260, 0], [240, 90], [190, 170], [120, 260], [60, 330], [0, 360]], '#C8D0A0');                       // America
  coast([[60, 560], [150, 540], [230, 570], [210, 600], [110, 600]], '#C8D0A0');                                        // Hispaniola, Cuba
  coast([[170, 650], [230, 640], [250, 660], [200, 672], [160, 668]], '#D8B8C8');                                       // Jamaica
  // the grid: every degree a fine line, every five a heavier one, numbered
  g.font = '700 16px Georgia, serif'; g.fillStyle = '#2A1A10';
  for (let i = 0; i <= 64; i++) { const x = 40 + i * 19; g.strokeStyle = i % 5 ? 'rgba(40,30,20,0.22)' : 'rgba(40,30,20,0.6)'; g.lineWidth = i % 5 ? 1 : 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 900); g.stroke(); if (i % 5 === 0) g.fillText(String(80 - i) + '°', x + 3, 18); }
  for (let j = 0; j <= 9; j++) { const y = 40 + j * 95; g.strokeStyle = 'rgba(40,30,20,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, y); g.lineTo(1280, y); g.stroke(); g.fillText(String(52 - j * 4) + '°', 6, y - 4); }
  // the track: Portsmouth to Port Royal, a dot for each noon
  g.strokeStyle = '#8A1E14'; g.lineWidth = 3; g.setLineDash([10, 7]); g.beginPath(); g.moveTo(1170, 210); g.bezierCurveTo(1000, 420, 600, 560, 210, 655); g.stroke(); g.setLineDash([]);
  for (let i = 0; i <= 26; i++) { const u = i / 26, x = (1 - u) ** 3 * 1170 + 3 * (1 - u) ** 2 * u * 1000 + 3 * (1 - u) * u * u * 600 + u ** 3 * 210, y = (1 - u) ** 3 * 210 + 3 * (1 - u) ** 2 * u * 420 + 3 * (1 - u) * u * u * 560 + u ** 3 * 655; g.fillStyle = '#8A1E14'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  g.font = 'italic 700 36px Georgia, serif'; g.fillStyle = '#2A1A10'; g.fillText('The WESTERN OCEAN', 520, 300); g.font = 'italic 22px Georgia, serif'; g.fillText('Port Royal', 150, 710); g.fillText('Portsmouth', 1090, 190);
  // the compass rose
  const cx = 760, cy = 700; g.fillStyle = '#8A2A1E'; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a + 0.14) * 22, cy + Math.sin(a + 0.14) * 22); g.lineTo(cx + Math.cos(a) * (i % 2 ? 44 : 74), cy + Math.sin(a) * (i % 2 ? 44 : 74)); g.closePath(); g.fill(); }
  g.strokeStyle = '#2A1A10'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 80, 0, 7); g.stroke();
  if (deg > 0) { // S20: one degree of longitude, picked out between two meridians
    const x0 = 40 + 33 * 19; g.fillStyle = `rgba(255,190,80,${0.35 * deg})`; g.fillRect(x0, 0, 19, 900);
  }
});
// the log: entries appear as the days pass (k = how many)
const logTex = (k: number) => ct('cabLog' + k, 1024, 720, (g, r) => {
  g.fillStyle = '#EDE2C6'; g.fillRect(0, 0, 1024, 720);
  for (let i = 0; i < 600; i++) { g.fillStyle = 'rgba(140,110,60,0.06)'; g.fillRect(r() * 1024, r() * 720, 2 + r() * 6, 1 + r() * 3); }
  g.fillStyle = 'rgba(80,50,30,0.35)'; g.fillRect(508, 0, 8, 720);
  const gr = g.createLinearGradient(470, 0, 554, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(60,40,20,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(470, 0, 84, 720);
  g.strokeStyle = 'rgba(120,40,40,0.5)'; g.lineWidth = 2; for (const x of [70, 594]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 720); g.stroke(); }
  g.strokeStyle = 'rgba(60,80,140,0.25)'; g.lineWidth = 1; for (let y = 90; y < 720; y += 40) { g.beginPath(); g.moveTo(20, y); g.lineTo(1004, y); g.stroke(); }
  g.fillStyle = '#1E1610'; g.font = 'italic 700 34px Georgia, serif'; g.fillText('H.M.S. Deptford', 90, 60); g.fillText('Watch Trial', 610, 60);
  const rows: [string, string, string][] = [['Novr. 18th 1761', 'Sailed from Portsmouth', 'set to London noon'], ['Novr. 25th', 'ONE WEEK', 'going well'], ['Decr. 18th', 'ONE MONTH', 'going well'], ['Jany. 19th 1762', 'TWO MONTHS', 'Port Royal, Jamaica']];
  rows.slice(0, k + 1).forEach(([d, a, b], i) => {
    const y = 130 + i * 140;
    g.font = 'italic 30px Georgia, serif'; g.fillStyle = '#1E1610'; g.fillText(d, 90, y);
    g.font = i ? 'italic 700 46px Georgia, serif' : 'italic 30px Georgia, serif'; g.fillText(a, 90, y + 52);
    g.font = 'italic 30px Georgia, serif'; g.fillText(b, 610, y + 20);
  });
  if (k >= 3) { g.font = 'italic 700 40px Georgia, serif'; g.fillStyle = '#7A1A14'; g.fillText('Watch slow 5 seconds', 610, 640); }
});

// ---------------------------------------------------------------- pieces
const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean }> = ({ p, s, m, r = [0, 0, 0], cast = true }) => <mesh position={p} rotation={r} material={m} castShadow={cast} receiveShadow geometry={boxGeo(s)} />;
const oakM = () => tm('cabOak', null, { color: '#6A4A2E', rough: 0.5, bump: 0.6 });
const beamM = () => tm('cabBeam', null, { color: '#4A3424', rough: 0.6 });
const paintM = () => tm('cabPaint', plasterTex('#C8D2B0'), { rough: 0.6, rep: [2, 1], bump: 0.6 });
const whiteM = () => tm('cabWhite', null, { color: '#EDE6D2', rough: 0.5 });
// dividers: two steel-pointed brass legs, opened to `a`
const Dividers: React.FC<{ p: V3; a: number; ry: number }> = ({ p, a, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-1, 1].map((k) => <group key={k} rotation={[0, 0, 0]}><mesh material={brassM()} position={[k * Math.sin(a / 2) * 0.07, 0.006, Math.cos(a / 2) * 0.07]} rotation={[Math.PI / 2, 0, -k * a / 2]} castShadow><cylinderGeometry args={[0.004, 0.0025, 0.14, 8]} /></mesh></group>)}
    <mesh material={brassDkM()} position={[0, 0.008, 0]}><cylinderGeometry args={[0.012, 0.012, 0.012, 16]} /></mesh>
  </group>
);
// a 12-pounder on its truck carriage, lashed and covered with a tarpaulin
const CoveredGun: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => {
  const canvas = tm('tarp', null, { color: '#5A4A36', rough: 0.85 }), wood = tm('carriage', null, { color: '#7A3A22', rough: 0.6 }), iron = tm('gunIron', null, { color: '#22201E', rough: 0.4, metal: 0.7 });
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {[-0.32, 0.32].map((z) => <mesh key={z} material={iron} position={[0.35, 0.16, z]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.16, 0.16, 0.08, 20]} /></mesh>)}
      {[-0.32, 0.32].map((z) => <mesh key={'b' + z} material={iron} position={[-0.45, 0.13, z]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.13, 0.13, 0.08, 20]} /></mesh>)}
      {[-0.22, 0.22].map((z) => <Box key={z} p={[0, 0.3, z]} s={[1.2, 0.34, 0.08]} m={wood} />)}
      <mesh material={canvas} position={[0, 0.52, 0]} scale={[1, 0.42, 0.62]} castShadow receiveShadow><sphereGeometry args={[0.72, 24, 14]} /></mesh>
      <mesh material={canvas} position={[0.7, 0.52, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.12, 0.16, 0.5, 18]} /></mesh>
      {[-0.4, 0, 0.4].map((x) => <mesh key={x} material={tm('rope', null, { color: '#B89A66', rough: 0.9 })} position={[x, 0.52, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.43, 0.012, 6, 30, Math.PI]} /></mesh>)}
    </group>
  );
};
// the tell-tale compass, hung upside down from the deckhead over the table so the captain can read it from his cot
const TellTale: React.FC<{ p: V3; t: number }> = ({ p, t }) => (
  <group position={p} rotation={[0, 0, roll(t) * -0.6]}>
    <mesh material={brassM()} position={[0, -0.06, 0]} castShadow><cylinderGeometry args={[0.11, 0.1, 0.07, 32]} /></mesh>
    <mesh position={[0, -0.096, 0]} rotation={[Math.PI / 2, 0, t * 0.05]}><circleGeometry args={[0.095, 32]} /><meshStandardMaterial map={ct('telltale', 256, 256, (g) => { g.fillStyle = '#EDE6D2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8A2A1E'; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a + 0.1) * 20, 128 + Math.sin(a + 0.1) * 20); g.lineTo(128 + Math.cos(a) * (i % 2 ? 70 : 110), 128 + Math.sin(a) * (i % 2 ? 70 : 110)); g.closePath(); g.fill(); } g.fillStyle = '#1A1410'; g.font = '700 22px Georgia, serif'; g.textAlign = 'center'; g.fillText('N', 128, 20); })} roughness={0.4} /></mesh>
    {[-1, 1].map((k) => <mesh key={k} material={brassM()} position={[k * 0.09, 0.08, 0]}><boxGeometry args={[0.012, 0.18, 0.012]} /></mesh>)}
  </group>
);

// ---------------------------------------------------------------- the cabin
export const Cabin: React.FC<{ t: number; cam: V3; actors?: Actor[] }> = ({ t, cam, actors = [] }) => {
  const pal = palIdOf(t), n = shotNo(t), day = pal === 'cabinD';
  const floorM = useMemo(() => tm('cabFloor', chequerTex(), { rough: 0.38, rep: [2.4, 2.4], bump: 0.4 }), []);
  const oak = oakM(), beam = beamM(), paint = paintM(), white = whiteM();
  const sw = roll(t);
  // the windows: five lights across the stern, raked aft at the top
  const winX = [-2.6, -1.3, 0, 1.3, 2.6].map((x) => X0 + x), WW = 1.05, WY0 = 0.78, WY1 = 1.86;
  // the watch: in William's hand (S15, S17), in its box otherwise
  const will = actors.find((a) => a.id.startsWith('will'));
  let wp: V3 = [WATCHBOX[0], WATCHBOX[1] + 0.07, WATCHBOX[2]], wr: V3 = [-Math.PI / 2 + 0.1, 0, 0.2], ws = 1;
  if (will) { const R = handWorld(will, cam, 'R', 0.08); wp = [R[0], R[1] + 0.085, R[2]]; wr = [-0.25, Math.atan2(cam[0] - wp[0], cam[2] - wp[2]), 0]; ws = 1.5; }
  // S20: out of its box and laid on the chart beside the ship's watch, London on the right
  if (n === 20) { wp = [CTABLE[0] + 0.15, CTABLE_TOP + 0.016, CTABLE[2] + 0.3]; wr = [-Math.PI / 2, 0, 0]; ws = 0.9; }
  const logK = n === 16 ? (t >= T.two ? 3 : t >= T.month ? 2 : t >= T.week ? 1 : 0) : n > 16 ? 3 : 0;
  const deg = n === 20 ? clamp((t - T.degree + 0.1) / 0.25) : 0;
  const master = actors.find((a) => a.id.startsWith('master'));
  const divP: V3 = master && n === 4 ? (() => { const R = handWorld(master, cam, 'R', 0.18); return [R[0], CTABLE_TOP + 0.004, R[2]] as V3; })() : [CTABLE[0] - 0.1, CTABLE_TOP + 0.004, CTABLE[2] + 0.05];
  const divA = n === 4 ? (t < T.east ? 0.4 : t < T.west ? 0.75 : 0.2) : n === 20 ? 0.25 : 0.5;
  return (
    <group>
      {/* the view: the sea and sky beyond the stern */}
      <mesh position={[X0, 1.3, W.zb - 9]}><planeGeometry args={[24, 12]} /><meshBasicMaterial map={viewTex(day)} fog={false} toneMapped={!day ? false : true} color={day ? '#F0F0F0' : '#A8B0D8'} /></mesh>
      {/* the floor cloth, the deckhead with its beams, the ship's sides with their tumblehome, the forward bulkhead */}
      <mesh material={floorM} rotation={[-Math.PI / 2, 0, 0]} position={[X0, 0, (W.zb + W.zf) / 2]} receiveShadow><planeGeometry args={[W.x1 - W.x0, W.zf - W.zb]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[X0, W.h + 0.12, (W.zb + W.zf) / 2]}><planeGeometry args={[W.x1 - W.x0, W.zf - W.zb]} /><meshStandardMaterial map={deckTex()} roughness={0.7} /></mesh>
      {[-2.6, -2.0, -1.4, -0.8, -0.2, 0.4, 1.0].map((z) => <Box key={z} p={[X0, W.h + 0.02, z]} s={[W.x1 - W.x0, 0.2, 0.18]} m={beam} />)}
      {[-1.6, 1.6].map((x) => <Box key={x} p={[X0 + x, W.h + 0.06, (W.zb + W.zf) / 2]} s={[0.14, 0.12, W.zf - W.zb]} m={beam} />)}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd > 0 ? W.x1 : W.x0, 0, (W.zb + W.zf) / 2]} rotation={[0, sd > 0 ? -Math.PI / 2 : Math.PI / 2, sd * 0.08]}>
          <mesh material={paint} position={[0, W.h / 2, 0]} receiveShadow><planeGeometry args={[W.zf - W.zb, W.h + 0.2]} /></mesh>
          {[-1.6, -0.4, 0.8, 2.0].map((x) => <Box key={x} p={[x, W.h / 2, 0.06]} s={[0.16, W.h, 0.12]} m={beam} />)}
          <Box p={[0, 0.9, 0.05]} s={[W.zf - W.zb, 0.06, 0.06]} m={white} />
          <Box p={[0, 0.1, 0.04]} s={[W.zf - W.zb, 0.2, 0.06]} m={beam} />
          {/* the gunport, its lid closed, its frame */}
          <Box p={[0.9, 0.85, 0.02]} s={[0.7, 0.62, 0.04]} m={tm('portLid', null, { color: '#7A2A1E', rough: 0.55 })} />
          {[-0.37, 0.37].map((x) => <Box key={x} p={[0.9 + x, 0.85, 0.05]} s={[0.06, 0.7, 0.06]} m={beam} />)}
        </group>
      ))}
      <group position={[X0, 0, W.zf]}>
        <mesh material={paint} position={[0, W.h / 2, 0]} rotation={[0, Math.PI, 0]}><planeGeometry args={[W.x1 - W.x0, W.h + 0.2]} /></mesh>
        <Box p={[0.8, 0.95, -0.03]} s={[0.8, 1.9, 0.05]} m={oak} />
      </group>
      {/* the stern: the window frames, glazing bars, the locker seat and its cushions */}
      <group position={[0, 0, W.zb]}>
        <Box p={[X0, 0.35, 0.25]} s={[W.x1 - W.x0, 0.06, 0.5]} m={oak} />
        <Box p={[X0, 0.16, 0.48]} s={[W.x1 - W.x0, 0.32, 0.04]} m={oak} />
        {[-2.6, -1.3, 0, 1.3, 2.6].map((x) => <mesh key={x} position={[X0 + x, 0.43, 0.25]} castShadow receiveShadow><boxGeometry args={[1.0, 0.1, 0.46]} /><meshStandardMaterial color="#8A2426" roughness={0.8} /></mesh>)}
        {/* the frame below and above the windows */}
        <Box p={[X0, 0.6, 0.02]} s={[W.x1 - W.x0, 0.36, 0.08]} m={paint} />
        <Box p={[X0, (WY1 + W.h) / 2 + 0.05, 0.02]} s={[W.x1 - W.x0, W.h - WY1 + 0.1, 0.08]} m={paint} />
        {[...winX.map((x) => x - WW / 2 - 0.06), winX[4] + WW / 2 + 0.06].map((x, i) => <Box key={i} p={[x, (WY0 + WY1) / 2, 0.02]} s={[0.16, WY1 - WY0 + 0.1, 0.14]} m={white} />)}
        {winX.map((x) => (
          <group key={x} position={[x, (WY0 + WY1) / 2, -0.04]} rotation={[-0.12, 0, 0]}>
            {[-0.5, -0.17, 0.17, 0.5].map((u) => <Box key={'v' + u} p={[u * WW, 0, 0]} s={[Math.abs(u) > 0.4 ? 0.05 : 0.025, WY1 - WY0, 0.035]} m={white} cast={false} />)}
            {[-0.5, -0.25, 0, 0.25, 0.5].map((u) => <Box key={'h' + u} p={[0, u * (WY1 - WY0), 0]} s={[WW, Math.abs(u) > 0.4 ? 0.05 : 0.025, 0.035]} m={white} cast={false} />)}
            <mesh position={[0, 0, -0.01]}><planeGeometry args={[WW, WY1 - WY0]} /><meshStandardMaterial color="#DDE6F0" transparent opacity={0.08} roughness={0.04} metalness={0.3} depthWrite={false} /></mesh>
          </group>
        ))}
      </group>
      {/* the chart table: a heavy oak top with a fiddle rail, turned legs bolted to the deck */}
      <group position={CTABLE}>
        <Box p={[0, CTABLE_TOP - 0.025, 0]} s={[1.7, 0.05, 0.95]} m={oak} />
        {[-1, 1].map((k) => <Box key={k} p={[0, CTABLE_TOP + 0.015, k * 0.465]} s={[1.7, 0.03, 0.02]} m={oak} />)}
        {[-1, 1].map((k) => <Box key={'e' + k} p={[k * 0.84, CTABLE_TOP + 0.015, 0]} s={[0.02, 0.03, 0.95]} m={oak} />)}
        {[[-0.75, -0.38], [0.75, -0.38], [-0.75, 0.38], [0.75, 0.38]].map(([x, z], i) => <Box key={i} p={[x, (CTABLE_TOP - 0.05) / 2, z]} s={[0.08, CTABLE_TOP - 0.05, 0.08]} m={oak} />)}
        <Box p={[0, 0.12, 0]} s={[1.5, 0.05, 0.06]} m={oak} />
      </group>
      <mesh position={[CTABLE[0] - 0.05, CTABLE_TOP + 0.002, CTABLE[2]]} rotation={[-Math.PI / 2, 0, 0.02]} receiveShadow><planeGeometry args={[1.28, 0.9]} /><meshStandardMaterial map={chartTex(deg)} roughness={0.85} /></mesh>
      {deg > 0 && <mesh position={[CTABLE[0] - 0.05 + (-0.64 + ((40 + 33 * 19 + 9.5) / 1280) * 1.28), CTABLE_TOP + 0.004, CTABLE[2]]} rotation={[-Math.PI / 2, 0, 0.02]}><planeGeometry args={[0.019, 0.9]} /><meshBasicMaterial color="#FFC860" transparent opacity={0.5 * deg} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>}
      <Dividers p={divP} a={divA} ry={0.3} />
      <group position={n === 20 ? [CTABLE[0] + 0.5, CTABLE_TOP + 0.006, CTABLE[2] - 0.25] : [CTABLE[0] + 0.25, CTABLE_TOP + 0.006, CTABLE[2] + 0.28]} rotation={[0, 0.15, 0]}>
        {[-0.03, 0.03].map((z) => <Box key={z} p={[0, 0, z]} s={[0.42, 0.012, 0.045]} m={tm('ebony', null, { color: '#1A1412', rough: 0.3 })} />)}
        {[-0.12, 0.12].map((x) => <Box key={x} p={[x, 0.008, 0]} s={[0.02, 0.006, 0.1]} m={brassM()} />)}
      </group>
      {/* the log, open */}
      <group position={LOGBOOK} rotation={[0, 0.05, 0]}>
        <Box p={[0, 0.012, 0]} s={[0.44, 0.024, 0.32]} m={tm('logCover', null, { color: '#3A2418', rough: 0.6 })} />
        <mesh position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[0.42, 0.3]} /><meshStandardMaterial map={logTex(logK)} roughness={0.9} /></mesh>
        <mesh material={tm('quill', null, { color: '#F2EEE6', rough: 0.7 })} position={n === 20 ? [-0.3, 0.035, 0.05] : [0.24, 0.035, 0.12]} rotation={[Math.PI / 2, 0, 0.9]}><coneGeometry args={[0.012, 0.26, 6]} /></mesh>
        <mesh material={tm('ink', null, { color: '#1A1820', rough: 0.2, metal: 0.4 })} position={[0.3, 0.03, -0.1]}><cylinderGeometry args={[0.025, 0.03, 0.05, 16]} /></mesh>
      </group>
      {/* the watch box: mahogany, lid open, a velvet bed */}
      <group position={WATCHBOX} rotation={[0, -0.2, 0]}>
        <Box p={[0, 0.04, 0]} s={[0.22, 0.08, 0.22]} m={tm('boxMah', null, { color: '#5A2418', rough: 0.35 })} />
        <mesh position={[0, 0.081, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.19, 0.19]} /><meshStandardMaterial color="#2A3A6A" roughness={0.9} /></mesh>
        <group position={[0, 0.08, -0.11]} rotation={[-1.9, 0, 0]}><Box p={[0, 0, 0.11]} s={[0.22, 0.02, 0.22]} m={tm('boxMah', null, { color: '#5A2418', rough: 0.35 })} /></group>
      </group>
      <H4 p={wp} rot={wr} s={ws} clockS={(n === 20 ? 12 * 3600 : 7 * 3600 + 22 * 60) + t} glow={day ? 0 : 0.05} />
      {/* S20: the ship's own watch, set to local noon by the sun, beside London's time */}
      {n === 20 && <group>
        <H4 p={[CTABLE[0] - 0.15, CTABLE_TOP + 0.016, CTABLE[2] + 0.3]} rot={[-Math.PI / 2, 0, 0]} clockS={11 * 3600 + 56 * 60 + (t - T.four) * 0} s={0.9} />
        {[['LONDON', 0.15, 0.42], ['SHIP', -0.15, 0.42]].map(([s, x, z]) => <mesh key={s as string} position={[CTABLE[0] + (x as number), CTABLE_TOP + 0.004, CTABLE[2] + (z as number)]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.16, 0.05]} /><meshStandardMaterial map={ct('lab' + s, 256, 80, (g) => { g.fillStyle = '#EDE2C6'; g.fillRect(0, 0, 256, 80); g.fillStyle = '#1E1610'; g.font = 'italic 700 40px Georgia, serif'; g.textAlign = 'center'; g.fillText(s as string, 128, 54); })} roughness={0.9} /></mesh>)}
      </group>}
      {/* the lantern swings against the roll; the tell-tale compass over the table */}
      <group position={[LANTERN[0], W.h, LANTERN[2]]} rotation={[0, 0, -sw * 3]}><Lantern p={[0, -(W.h - LANTERN[1]), 0]} t={t} swing={0} on={day ? 0 : 1} chain={W.h - LANTERN[1]} /></group>
      <TellTale p={[CTABLE[0] - 0.55, W.h - 0.06, CTABLE[2] - 0.2]} t={t} />
      <CoveredGun p={[W.x1 - 0.95, 0, 0.25]} ry={Math.PI} />
      {/* along the larboard side: a sea chest, a hat and sword on pegs, a rack of bottles with a fiddle */}
      <group position={[W.x0 + 0.5, 0, -0.4]}>
        <Box p={[0, 0.22, 0]} s={[0.5, 0.44, 0.8]} m={tm('chest', null, { color: '#4A5A3A', rough: 0.6 })} />
        {[-0.25, 0.25].map((z) => <Box key={z} p={[0, 0.22, z]} s={[0.52, 0.46, 0.04]} m={tm('chestIron', null, { color: '#2A2826', rough: 0.45, metal: 0.7 })} />)}
      </group>
      <group position={[W.x0 + 0.2, 1.3, 0.6]}>
        <Box p={[0, 0, 0]} s={[0.06, 0.06, 0.9]} m={oak} />
        {[-0.3, 0, 0.3].map((z) => <Box key={z} p={[0.08, 0, z]} s={[0.12, 0.02, 0.02]} m={oak} />)}
        <mesh material={steelM()} position={[0.12, -0.25, 0.1]} rotation={[0.2, 0, 0]}><boxGeometry args={[0.01, 0.8, 0.02]} /></mesh>
        <mesh material={brassM()} position={[0.12, 0.12, 0.1]}><sphereGeometry args={[0.025, 10, 8]} /></mesh>
      </group>
      <group position={[W.x0 + 0.3, 1.05, -1.6]}>
        <Box p={[0, 0, 0]} s={[0.3, 0.03, 0.7]} m={oak} />
        <Box p={[0.14, 0.06, 0]} s={[0.02, 0.1, 0.7]} m={oak} />
        {[-0.24, -0.08, 0.08, 0.24].map((z, i) => <mesh key={z} position={[0, 0.13, z]} castShadow><cylinderGeometry args={[0.035, 0.04, 0.24, 16]} /><meshStandardMaterial color={['#2A4A2A', '#5A2A1A', '#2A3A4A', '#4A4A2A'][i]} roughness={0.15} metalness={0.2} /></mesh>)}
      </group>
      {/* two Windsor chairs */}
      {[[-0.95, -0.85, 0.5], [0.9, -0.6, -0.4]].map(([x, z, r], i) => (
        <group key={i} position={[CTABLE[0] + x, 0, CTABLE[2] + z]} rotation={[0, r, 0]}>
          <Box p={[0, 0.44, 0]} s={[0.44, 0.04, 0.4]} m={oak} />
          {[[-0.18, 0.15], [0.18, 0.15], [-0.18, -0.15], [0.18, -0.15]].map(([a, b], j) => <mesh key={j} material={oak} position={[a, 0.22, b]} rotation={[b * 0.4, 0, -a * 0.4]} castShadow><cylinderGeometry args={[0.016, 0.02, 0.46, 8]} /></mesh>)}
          {[-0.15, -0.07, 0, 0.07, 0.15].map((a) => <mesh key={a} material={oak} position={[a, 0.72, -0.17]} castShadow><cylinderGeometry args={[0.008, 0.008, 0.52, 6]} /></mesh>)}
          <mesh material={oak} position={[0, 0.98, -0.17]} rotation={[0, 0, 0]}><boxGeometry args={[0.42, 0.05, 0.04]} /></mesh>
        </group>
      ))}
      <Motes t={t} c={[X0, 1.2, -1.5]} r={[2, 0.8, 1.2]} n={day ? 70 : 30} col={day ? '#FFF0D0' : '#FFD8A0'} o={day ? 0.5 : 0.3} s={0.01} />
      {!day && <sprite position={[X0 - 1.6, 4.0, W.zb - 8.9]} scale={[5, 5, 1]}><spriteMaterial map={glowTex()} color="#8090FF" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} /></sprite>}
    </group>
  );
};
export const _cb = [rnd, silverM, MOON_C];
