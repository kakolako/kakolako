// The octagon room: a stylised Wren-style observatory room (the real Octagon Room, 1676, is ~20 ft high with tall sash windows
// and clocks set into the panelling). Used for the Board of Longitude by night (candles, the Moon in the windows) and for the King's
// observatory by day (sun through the windows). Polished oak boards, cream panelling with pilasters and a deep cornice, three tall
// small-paned windows in the back faces, clock dials set high in the side panelling, a long refractor on its stand pointed at the
// Moon, a terrestrial globe on a mahogany stand, the Board's table with green baize, a candelabra, the Act, the gold.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, HALL_A, HALL_H, TABLE, TABLE_TOP, SCOPE, GLOBE, GLOBE_C, GLOBE_R, T, palIdOf, shotNo, rnd, clamp, camAt, cutOf } from './cues';
import { tm } from './tex3';
import { ct, glowTex } from './tex2';
import { plasterTex } from './texkit';
import { Actor, handWorld, act } from './cast';
import { Motes, Beam } from './lookworld';
import { H4, Candle, Wheel, Baluster, brassM, brassDkM, silverM, steelM, h4DialTex } from './heroes';

export type Fx = { pos: V3; col: string; i: number; rim?: number; shadow?: boolean; cardCol?: string };
const C: V3 = [TABLE[0], 0, TABLE[2]];              // the octagon's centre (under the table)
const FACE_W = 2 * HALL_A * Math.tan(Math.PI / 8);
const faceAt = (k: number) => { const th = (k * Math.PI) / 4; return { th, p: [C[0] + HALL_A * Math.sin(th), 0, C[2] - HALL_A * Math.cos(th)] as V3, ry: -th }; };
const WIN = { hw: 0.82, y0: 1.25, y1: 5.15 };
const WIN_FACES = [7, 0, 1];
const CANDELABRA: V3 = [TABLE[0] - 1.12, TABLE_TOP, TABLE[2] + 0.3];     // front-left corner (the night key)
const CANDELABRA_R: V3 = [TABLE[0] + 1.12, TABLE_TOP, TABLE[2] + 0.3];   // front-right corner (fill)
const FLAME_Y = 0.66;                                                     // flame height above the table top
export const MOON: V3 = [189.6, 10.4, -12.6];
const SUN: V3 = [208.5, 7.2, -10.5];

export const hallFx = (t: number): Fx[] => {
  const pal = palIdOf(t);
  const fl = 1 + 0.05 * Math.sin(t * 11) + 0.03 * Math.sin(t * 27);
  const cnd: V3 = [CANDELABRA[0], CANDELABRA[1] + FLAME_Y, CANDELABRA[2] + 0.04];
  const cndR: V3 = [CANDELABRA_R[0], CANDELABRA_R[1] + FLAME_Y, CANDELABRA_R[2] + 0.04];
  if (pal === 'hallD') return [
    { pos: SUN, col: '#FFDCA8', i: 260, rim: 3, shadow: true, cardCol: '#FFF0DC' },
    { pos: [C[0] - 2.6, 3.2, C[2] - 2.6], col: '#B8C8FF', i: 6 },
    { pos: [C[0] + 1.5, 2.6, C[2] + 2.5], col: '#E8D8FF', i: 3 },
  ];
  return [
    { pos: cnd, col: '#FFB45A', i: 2.6 * fl, rim: 2.5, shadow: true, cardCol: '#FFE2C0' },
    { pos: [MOON[0] + 4, MOON[1] - 3.5, MOON[2] + 3], col: '#9AA8FF', i: 95, rim: 2.5 },
    { pos: cndR, col: '#FFB45A', i: 1.9 * fl, rim: 1.5 },
    { pos: [C[0] - 2.4, 2.1, C[2] - 2.6], col: '#FFB860', i: 0.7 * fl },
  ];
};

// ---------------------------------------------------------------- textures
const floorTex = () => ct('hallBoards', 1024, 1024, (g, r) => {
  const n = 6, w = 1024 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) {
    const y0 = ((j * 1024) / 3 + (i % 3) * 120) % 1024, k = 0.86 + r() * 0.22;
    g.fillStyle = `rgb(${Math.round(150 * k)},${Math.round(104 * k)},${Math.round(62 * k)})`; g.fillRect(i * w, y0, w, 1024 / 3); g.fillRect(i * w, y0 - 1024, w, 1024 / 3);
    for (let q = 0; q < 18; q++) { g.strokeStyle = r() < 0.5 ? 'rgba(60,34,14,0.28)' : 'rgba(240,200,150,0.14)'; g.lineWidth = 1 + r() * 2; const x = i * w + r() * w; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 1024; y += 64) g.lineTo(x + Math.sin(y * 0.012 + q) * 3, y); g.stroke(); }
    g.fillStyle = 'rgba(24,14,6,0.7)'; g.fillRect(i * w, y0 - 1.5, w, 3);
  }
  for (let i = 0; i <= n; i++) { g.fillStyle = 'rgba(20,12,6,0.85)'; g.fillRect(i * w - 1.5, 0, 3, 1024); }
}, { repeat: [1, 1] });
const panelTex = () => ct('hallPanel', 512, 512, (g, r) => {
  g.fillStyle = '#E6DDC8'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,100,70' : '255,250,240'},0.05)`; g.fillRect(r() * 512, r() * 512, 2 + r() * 8, 1 + r() * 3); }
  // a raised-and-fielded panel: the bevel, the flat field, the moulding round it
  g.strokeStyle = 'rgba(90,74,50,0.55)'; g.lineWidth = 6; g.strokeRect(40, 40, 432, 432);
  g.strokeStyle = 'rgba(255,252,244,0.7)'; g.lineWidth = 3; g.strokeRect(50, 50, 412, 412);
  g.strokeStyle = 'rgba(90,74,50,0.35)'; g.lineWidth = 2; g.strokeRect(96, 96, 320, 320);
  const gr = g.createLinearGradient(50, 50, 462, 462); gr.addColorStop(0, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(60,40,20,0.12)'); g.fillStyle = gr; g.fillRect(50, 50, 412, 412);
});
const skyTex = (day: boolean) => ct('hallSky' + day, 2048, 1024, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 512);
  if (day) { sky.addColorStop(0, '#4A78D0'); sky.addColorStop(0.7, '#9EC0EE'); sky.addColorStop(1, '#E8E4DA'); }
  else { sky.addColorStop(0, '#05081C'); sky.addColorStop(0.65, '#121A44'); sky.addColorStop(1, '#2E3466'); }
  g.fillStyle = sky; g.fillRect(0, 0, 2048, 520);
  if (!day) {
    for (let i = 0; i < 2600; i++) { const s = r(); g.fillStyle = `rgba(255,255,255,${0.3 + 0.7 * s * s})`; g.beginPath(); g.arc(r() * 2048, r() * 470, 0.6 + s * 1.7, 0, 7); g.fill(); }
    for (let i = 0; i < 40; i++) { const x = r() * 2048, y = r() * 420; const gr = g.createRadialGradient(x, y, 0, x, y, 6); gr.addColorStop(0, 'rgba(220,230,255,1)'); gr.addColorStop(1, 'rgba(220,230,255,0)'); g.fillStyle = gr; g.fillRect(x - 6, y - 6, 12, 12); }
    // a faint Milky Way band
    for (let i = 0; i < 900; i++) { const u = r(), x = u * 2048, y = 120 + Math.sin(u * 6.28) * 90 + (r() - 0.5) * 70; g.fillStyle = 'rgba(200,210,255,0.06)'; g.beginPath(); g.arc(x, y, 6 + r() * 14, 0, 7); g.fill(); }
  } else for (let i = 0; i < 26; i++) { const x = r() * 2048, y = 200 + r() * 240; for (let j = 0; j < 7; j++) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(x + j * 26 - 80, y + Math.sin(j) * 8, 50 + r() * 40, 18 + r() * 10, 0, 0, 7); g.fill(); } }
  // the horizon: the park's trees, the river with masts, a distant dome on the London side
  const hz = 512;
  g.fillStyle = day ? '#5A7A4A' : '#0A0C1C';
  for (let x = 0; x < 2048; x += 14) { const h = 18 + 22 * Math.abs(Math.sin(x * 0.013)) + r() * 14; g.beginPath(); g.arc(x, hz - h * 0.4, h * 0.7, 0, 7); g.fill(); }
  g.fillRect(0, hz - 8, 2048, 520);
  g.fillStyle = day ? '#7A8AA8' : '#1A2244'; g.fillRect(0, hz + 4, 2048, 10);
  g.strokeStyle = day ? '#3A3A44' : '#0A0A18'; g.lineWidth = 2;
  for (let i = 0; i < 30; i++) { const x = r() * 2048; g.beginPath(); g.moveTo(x, hz + 4); g.lineTo(x, hz - 30 - r() * 20); g.stroke(); }
  g.fillStyle = day ? '#6A7088' : '#121630'; g.beginPath(); g.arc(1500, hz - 22, 20, Math.PI, 0); g.fill(); g.fillRect(1497, hz - 52, 6, 12);
  if (!day) for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,200,120,0.85)'; g.fillRect(r() * 2048, hz - 6 + r() * 8, 2, 2); }
}, { srgb: true });
const moonTex = () => ct('moonDisc', 256, 256, (g, r) => {
  const gr = g.createRadialGradient(118, 116, 10, 128, 128, 120); gr.addColorStop(0, '#FFFDF2'); gr.addColorStop(1, '#D8D4C8');
  g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill();
  for (let i = 0; i < 26; i++) { const a = r() * 7, d = r() * 100, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d; g.fillStyle = 'rgba(150,146,140,0.35)'; g.beginPath(); g.arc(x, y, 4 + r() * 16, 0, 7); g.fill(); }
  for (const [x, y, rr] of [[96, 92, 30], [150, 120, 22], [120, 160, 18]]) { g.fillStyle = 'rgba(140,136,130,0.4)'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
});
// the Act of 1714, set out as a printed broadside
const actTex = () => ct('actSheet', 768, 1024, (g, r) => {
  g.fillStyle = '#F0E6CE'; g.fillRect(0, 0, 768, 1024);
  for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(140,110,60,0.07)'; g.fillRect(r() * 768, r() * 1024, 2 + r() * 6, 1 + r() * 4); }
  g.fillStyle = '#16100C'; g.textAlign = 'center';
  g.font = '700 30px Georgia, serif'; g.fillText('ANNO DUODECIMO', 384, 80); g.font = 'italic 26px Georgia, serif'; g.fillText('Annæ Reginæ', 384, 116);
  g.strokeStyle = '#16100C'; g.lineWidth = 3; g.beginPath(); g.moveTo(120, 140); g.lineTo(648, 140); g.stroke();
  g.font = '700 30px Georgia, serif'; g.fillText('An ACT for Providing a Publick', 384, 190); g.fillText('REWARD for such Person as shall', 384, 230); g.fillText('Discover the LONGITUDE at Sea', 384, 270);
  g.font = '900 72px Georgia, serif'; g.fillText('REWARD', 384, 400);
  g.font = '900 120px Georgia, serif'; g.fillStyle = '#7A1A14'; g.fillText('£20,000', 384, 540);
  g.fillStyle = '#16100C'; g.font = 'italic 26px Georgia, serif'; g.fillText('to be determined to Half a Degree', 384, 600);
  for (let y = 650; y < 960; y += 18) { const w = 520 + r() * 60; g.fillRect(384 - w / 2, y, w, 5); }
  g.font = '700 24px Georgia, serif'; g.fillText('LONDON, 1714', 384, 990);
  g.lineWidth = 6; g.strokeRect(20, 20, 728, 984);
});
// a terrestrial globe: old cream oceans, hand-coloured coasts, a grid of meridians every 15 degrees
const LAND: [number, number][][] = [
  [[-168, 66], [-140, 70], [-95, 72], [-80, 63], [-60, 58], [-55, 50], [-66, 44], [-76, 36], [-81, 26], [-90, 29], [-97, 26], [-105, 20], [-87, 15], [-80, 8], [-100, 18], [-117, 32], [-124, 42], [-125, 50], [-140, 60], [-160, 58]],
  [[-80, 10], [-72, 12], [-60, 8], [-50, 0], [-35, -6], [-40, -22], [-48, -28], [-58, -38], [-66, -55], [-74, -50], [-72, -30], [-71, -18], [-81, -6]],
  [[-10, 36], [-6, 44], [-2, 48], [-5, 58], [5, 61], [10, 64], [20, 70], [30, 70], [40, 66], [60, 68], [80, 73], [110, 76], [140, 72], [170, 68], [180, 66], [160, 60], [142, 52], [130, 42], [122, 30], [110, 20], [105, 10], [100, 2], [95, 16], [80, 8], [72, 20], [58, 24], [50, 30], [44, 12], [36, 24], [32, 32], [26, 38], [12, 44], [0, 38]],
  [[-17, 21], [-12, 30], [-5, 36], [10, 37], [20, 32], [32, 31], [36, 22], [43, 12], [51, 11], [40, -6], [40, -16], [33, -26], [20, -35], [15, -27], [12, -12], [9, 2], [0, 5], [-8, 5], [-15, 11]],
  [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [140, -38], [130, -32], [116, -34], [114, -26]],
  [[-55, 60], [-45, 60], [-20, 70], [-25, 82], [-60, 82], [-72, 76], [-58, 70]],
  [[-6, 50], [2, 51], [0, 54], [-3, 58], [-6, 56], [-5, 52]],
];
const globeTex = () => ct('globeMap', 2048, 1024, (g, r) => {
  g.fillStyle = '#D8CCA6'; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 1200; i++) { g.fillStyle = 'rgba(120,96,50,0.05)'; g.fillRect(r() * 2048, r() * 1024, 4 + r() * 10, 2 + r() * 4); }
  const X = (lon: number) => ((lon + 180) / 360) * 2048, Y = (lat: number) => ((90 - lat) / 180) * 1024;
  // hatched shallows round every coast
  const cols = ['#E2B8A0', '#C8D0A0', '#E6D2A0', '#D8B8C8', '#B8D0C0', '#E0C8A8', '#D8C8B0'];
  LAND.forEach((poly, k) => {
    g.beginPath(); poly.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.closePath();
    g.strokeStyle = 'rgba(70,90,110,0.35)'; g.lineWidth = 14; g.stroke();
    g.fillStyle = '#EDE2C4'; g.fill();
    g.strokeStyle = cols[k % cols.length]; g.lineWidth = 9; g.stroke();
    g.strokeStyle = '#3A2A1A'; g.lineWidth = 2.5; g.stroke();
  });
  g.strokeStyle = 'rgba(40,30,20,0.55)'; g.lineWidth = 1.6;
  for (let lo = -180; lo <= 180; lo += 15) { g.beginPath(); g.moveTo(X(lo), 0); g.lineTo(X(lo), 1024); g.stroke(); }
  for (let la = -75; la <= 75; la += 15) { g.beginPath(); g.moveTo(0, Y(la)); g.lineTo(2048, Y(la)); g.stroke(); }
  g.strokeStyle = 'rgba(140,30,20,0.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(2048, Y(0)); g.stroke();
  g.fillStyle = '#2A1E14'; g.font = 'italic 700 34px Georgia, serif'; g.textAlign = 'center';
  [['ATLANTIC OCEAN', -35, 20], ['MARE DEL SUR', -130, -10], ['INDIAN OCEAN', 75, -20], ['EUROPA', 20, 52], ['AFRICA', 18, 5], ['AMERICA', -100, 45], ['ASIA', 95, 50]].forEach(([s, lo, la]) => g.fillText(s as string, X(lo as number), Y(la as number)));
});

// ---------------------------------------------------------------- small pieces
const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean }> = ({ p, s, m, r = [0, 0, 0], cast = true }) => <mesh position={p} rotation={r} material={m} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>;
const mahM = () => tm('hallMah', null, { color: '#5A2618', rough: 0.32, bump: 0.6 });
const creamM = () => tm('hallCream', panelTex(), { rough: 0.6, bump: 1.2 });
const plasterM = () => tm('hallPlaster', plasterTex('#E4DAC4'), { rough: 0.9, rep: [2, 2], bump: 1 });
const whiteM = () => tm('hallWhite', null, { color: '#EEE8DA', rough: 0.55 });
const glassM = () => tm('hallGlass', null, { color: '#DDE6F0', rough: 0.04, metal: 0.3, transparent: true, opacity: 0.1 });

// one face of the octagon, in its own frame (x along the face, y up, z toward the room's centre)
const Face: React.FC<{ k: number; t: number; day: boolean }> = ({ k, t, day }) => {
  const f = faceAt(k), W = FACE_W, win = WIN_FACES.includes(k), cream = creamM(), white = whiteM(), plaster = plasterM();
  const pieces: [number, number, number, number][] = win ? [[-W / 2, -WIN.hw, 1.0, 5.55], [WIN.hw, W / 2, 1.0, 5.55], [-WIN.hw, WIN.hw, 1.0, WIN.y0], [-WIN.hw, WIN.hw, WIN.y1, 5.55]] : [[-W / 2, W / 2, 1.0, 5.55]];
  return (
    <group position={f.p} rotation={[0, f.ry, 0]}>
      {/* the dado: panels to 1.0 m, a rail on top, a skirting below */}
      <mesh position={[0, 0.5, -0.02]} material={cream} receiveShadow><boxGeometry args={[W, 1.0, 0.06]} /></mesh>
      {[-1.2, 0, 1.2].map((x) => <mesh key={x} position={[x, 0.5, 0.015]} material={cream} receiveShadow castShadow><boxGeometry args={[1.0, 0.72, 0.03]} /></mesh>)}
      <Box p={[0, 1.0, 0.03]} s={[W, 0.07, 0.08]} m={white} />
      <Box p={[0, 0.08, 0.02]} s={[W, 0.16, 0.06]} m={tm('skirt', null, { color: '#4A3A2A', rough: 0.4 })} />
      {/* the wall above, round the window opening */}
      {pieces.map(([x0, x1, y0, y1], i) => <mesh key={i} position={[(x0 + x1) / 2, (y0 + y1) / 2, -0.2]} material={plaster} receiveShadow castShadow><boxGeometry args={[x1 - x0, y1 - y0, 0.4]} /></mesh>)}
      {/* pilasters at the corners: a fluted shaft on a base, a capital */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * (W / 2 - 0.16), 0, 0.04]}>
          <Box p={[0, 3.25, 0]} s={[0.3, 4.5, 0.08]} m={white} />
          {[-0.09, -0.03, 0.03, 0.09].map((x) => <Box key={x} p={[x, 3.25, 0.045]} s={[0.022, 4.3, 0.01]} m={tm('flute', null, { color: '#D6CCB6', rough: 0.6 })} cast={false} />)}
          <Box p={[0, 1.08, 0.01]} s={[0.36, 0.16, 0.12]} m={white} />
          <Box p={[0, 5.45, 0.02]} s={[0.4, 0.2, 0.14]} m={white} />
        </group>
      ))}
      {/* the cornice: stepped mouldings */}
      {[[5.58, 0.1, 0.1], [5.7, 0.14, 0.2], [5.86, 0.18, 0.3], [6.06, 0.28, 0.42]].map(([y, h, d], i) => <Box key={i} p={[0, y, d / 2 - 0.02]} s={[W + 0.2, h, d]} m={white} />)}
      {win && (
        <group>
          {/* the reveal, the sill, the sash with its glazing bars, the glass */}
          {[-1, 1].map((sd) => <Box key={sd} p={[sd * (WIN.hw + 0.02), (WIN.y0 + WIN.y1) / 2, -0.2]} s={[0.04, WIN.y1 - WIN.y0, 0.4]} m={white} />)}
          <Box p={[0, WIN.y0 - 0.02, -0.12]} s={[WIN.hw * 2 + 0.14, 0.06, 0.4]} m={white} />
          <Box p={[0, WIN.y1 + 0.03, -0.2]} s={[WIN.hw * 2, 0.06, 0.4]} m={white} />
          <group position={[0, 0, -0.33]}>
            {[0, 1, 2, 3, 4].map((i) => <Box key={'v' + i} p={[-WIN.hw + (i * WIN.hw * 2) / 4, (WIN.y0 + WIN.y1) / 2, 0]} s={[i % 4 ? 0.03 : 0.07, WIN.y1 - WIN.y0, 0.05]} m={white} cast={false} />)}
            {Array.from({ length: 11 }, (_, i) => <Box key={'h' + i} p={[0, WIN.y0 + (i * (WIN.y1 - WIN.y0)) / 10, 0]} s={[WIN.hw * 2, i === 5 ? 0.07 : i % 10 ? 0.03 : 0.07, 0.05]} m={white} cast={false} />)}
            <mesh material={glassM()} position={[0, (WIN.y0 + WIN.y1) / 2, -0.01]}><planeGeometry args={[WIN.hw * 2, WIN.y1 - WIN.y0]} /></mesh>
          </group>
          {/* shutters folded back into the reveal */}
          {[-1, 1].map((sd) => <Box key={'sh' + sd} p={[sd * (WIN.hw + 0.24), (WIN.y0 + WIN.y1) / 2, 0.02]} s={[0.42, WIN.y1 - WIN.y0 - 0.1, 0.04]} m={cream} r={[0, sd * 0.35, 0]} />)}
          {/* a wall candle in a brass sconce on each pier */}
          {!day && [-1, 1].map((sd) => (
            <group key={'sc' + sd} position={[sd * (W / 2 - 0.55), 2.35, 0.02]}>
              <Box p={[0, 0, 0]} s={[0.12, 0.2, 0.02]} m={brassM()} />
              <mesh material={brassM()} position={[0, -0.05, 0.08]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.008, 0.008, 0.16, 8]} /></mesh>
              <Candle p={[0, -0.05, 0.16]} t={t} h={0.14} seed={k * 3 + sd} stick={false} glowS={0.45} />
              <mesh material={brassM()} position={[0, -0.06, 0.16]}><cylinderGeometry args={[0.04, 0.03, 0.02, 16]} /></mesh>
            </group>
          ))}
        </group>
      )}
      {!win && (k === 2 || k === 6) && (
        <group>
          {/* a clock dial set high in the panelling (its pendulum hangs behind the wall), and a celestial chart below */}
          <mesh position={[0, 3.6, 0.04]} material={mahM()} castShadow><boxGeometry args={[0.86, 0.86, 0.06]} /></mesh>
          <mesh position={[0, 3.6, 0.075]} material={brassM()}><circleGeometry args={[0.34, 48]} /></mesh>
          <mesh position={[0, 3.6, 0.08]}><circleGeometry args={[0.29, 48]} /><meshStandardMaterial map={h4DialTex()} roughness={0.3} /></mesh>
          <group position={[0, 3.6, 0.085]}>
            <mesh material={tm('regHand', null, { color: '#14141A', metal: 0.6, rough: 0.3 })} rotation={[0, 0, -t * 0.0015 - (k === 2 ? 1.2 : 2.6)]} position={[0, 0, 0]}><boxGeometry args={[0.014, 0.4, 0.004]} /></mesh>
            <mesh material={tm('regHand', null, { color: '#14141A', metal: 0.6, rough: 0.3 })} rotation={[0, 0, -t * 0.105]}><boxGeometry args={[0.008, 0.5, 0.004]} /></mesh>
          </group>
          <mesh position={[0, 4.1, 0.08]} material={brassM()}><boxGeometry args={[0.5, 0.06, 0.02]} /></mesh>
          <mesh position={[0, 2.2, 0.04]} material={tm('frameGilt', null, { color: '#B08A3A', rough: 0.35, metal: 0.8 })} castShadow><boxGeometry args={[1.5, 1.05, 0.05]} /></mesh>
          <mesh position={[0, 2.2, 0.067]}><planeGeometry args={[1.38, 0.93]} /><meshStandardMaterial map={ct('celest' + k, 1024, 700, (g, r) => {
            g.fillStyle = '#1A2448'; g.fillRect(0, 0, 1024, 700);
            for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(240,220,160,0.8)'; g.beginPath(); g.arc(r() * 1024, r() * 700, 0.8 + r() * 2, 0, 7); g.fill(); }
            g.strokeStyle = 'rgba(240,210,140,0.6)'; g.lineWidth = 2; for (const cx of [270, 754]) { g.beginPath(); g.arc(cx, 350, 230, 0, 7); g.stroke(); for (let a = 0; a < 12; a++) { g.beginPath(); g.moveTo(cx, 350); g.lineTo(cx + Math.cos(a * 0.5236) * 230, 350 + Math.sin(a * 0.5236) * 230); g.stroke(); } g.beginPath(); g.arc(cx, 350, 120, 0, 7); g.stroke(); }
            g.fillStyle = '#E8C878'; g.font = 'italic 700 34px Georgia, serif'; g.textAlign = 'center'; g.fillText('HEMISPHÆRIUM BOREALE', 270, 640); g.fillText('HEMISPHÆRIUM AUSTRALE', 754, 640);
          })} roughness={0.7} /></mesh>
        </group>
      )}
      {!win && !(k === 2 || k === 6) && (
        <group>
          {/* a pedimented door */}
          <Box p={[0, 1.4, 0.03]} s={[1.3, 2.8, 0.06]} m={mahM()} />
          {[0.55, 1.55, 2.4].map((y) => [-0.3, 0.3].map((x) => <Box key={x + '_' + y} p={[x, y, 0.07]} s={[0.46, y === 1.55 ? 0.9 : 0.6, 0.02]} m={tm('hallMahPanel', null, { color: '#6A2E1C', rough: 0.3 })} />))}
          <Box p={[0, 2.95, 0.06]} s={[1.6, 0.22, 0.14]} m={white} />
          <mesh material={white} position={[0, 3.2, 0.06]} rotation={[0, 0, Math.PI / 4]} castShadow><boxGeometry args={[0.6, 0.6, 0.12]} /></mesh>
        </group>
      )}
    </group>
  );
};

// the long refractor on its pillar-and-claw stand, pointed out of the back-left window
const Refractor: React.FC<{ t: number }> = ({ t }) => {
  const brass = brassM(), mah = mahM(), dk = brassDkM();
  const piv: V3 = [SCOPE[0], 1.32, SCOPE[2]];
  const dir = new THREE.Vector3(MOON[0] - piv[0], MOON[1] - piv[1], MOON[2] - piv[2]).normalize();
  const yaw = Math.atan2(dir.x, dir.z), pitch = Math.asin(dir.y);
  return (
    <group>
      {/* three claw feet and the turned pillar */}
      {[0, 2.09, 4.19].map((a) => <mesh key={a} material={mah} position={[SCOPE[0] + Math.cos(a) * 0.22, 0.12, SCOPE[2] + Math.sin(a) * 0.22]} rotation={[Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]} castShadow><cylinderGeometry args={[0.03, 0.045, 0.36, 10]} /></mesh>)}
      <Baluster p={[SCOPE[0], 0.2, SCOPE[2]]} h={1.08} s={2.4} m={mah} />
      <mesh material={brass} position={[SCOPE[0], 1.3, SCOPE[2]]}><sphereGeometry args={[0.05, 16, 12]} /></mesh>
      <group position={piv} rotation={[0, yaw, 0]}>
        <group rotation={[-pitch, 0, 0]}>
          {/* the tube: 2.1 m of brass, a dew cap at the objective, the draw tube and eyepiece at the near end */}
          <mesh material={brass} position={[0, 0, 0.55]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.055, 0.045, 2.1, 28]} /></mesh>
          {[-0.4, 0.2, 0.8, 1.4].map((z) => <mesh key={z} material={dk} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.053, 0.006, 8, 28]} /></mesh>)}
          <mesh material={brass} position={[0, 0, 1.68]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.068, 0.062, 0.2, 28, 1, true]} /></mesh>
          <mesh material={brass} position={[0, 0, -0.6]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.022, 0.022, 0.22, 16]} /></mesh>
          <mesh material={dk} position={[0, 0, -0.74]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.028, 0.02, 0.08, 16]} /></mesh>
          {/* the little finder scope on top */}
          <mesh material={brass} position={[0, 0.085, 0.2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.014, 0.014, 0.5, 12]} /></mesh>
          {[0.05, 0.35].map((z) => <mesh key={z} material={dk} position={[0, 0.065, z]}><boxGeometry args={[0.01, 0.04, 0.01]} /></mesh>)}
          <mesh material={dk} position={[0, -0.04, 0]}><boxGeometry args={[0.04, 0.06, 0.12]} /></mesh>
        </group>
      </group>
      <mesh material={tm('scopeCord', null, { color: '#2A1A12', rough: 0.8 })} position={[SCOPE[0], 0.7, SCOPE[2]]} rotation={[0, 0, 0.1 * Math.sin(t * 0.3)]}><cylinderGeometry args={[0.003, 0.003, 0.6, 6]} /></mesh>
    </group>
  );
};
// where the lens sits, in the globe's tilted frame (so the lit slice faces the camera)
const WEDGE_PHI = (() => { const c = camAt(cutOf(20) - 0.02).p; const v = new THREE.Vector3(c[0] - GLOBE_C[0], c[1] - GLOBE_C[1], c[2] - GLOBE_C[2]); v.applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.5).applyAxisAngle(new THREE.Vector3(0, 0, 1), -0.41); return Math.atan2(v.z, -v.x); })();
// the globe: a mahogany stand on four turned legs, a horizon ring, a brass meridian, the ball on its tilted axis
const Globe: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const mah = mahM(), brass = brassM();
  // S19: the Earth turns fifteen degrees, and the fifteen-degree slice lights up
  const turn = n === 19 ? 0.2618 * act(t, T.fifteen, 0.3, 0.9) : 0;
  const glow = n === 19 ? clamp((t - T.fifteen + 0.1) / 0.25) : 0;
  const sweep = n === 19 ? clamp(turn / 0.2618) : 0;
  const tilt = 0.41;
  return (
    <group>
      {[0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2 + Math.PI / 4; return <group key={i} position={[GLOBE[0] + Math.cos(a) * 0.34, 0, GLOBE[2] + Math.sin(a) * 0.34]}><Baluster p={[0, 0, 0]} h={0.82} s={1.6} m={mah} /></group>; })}
      <mesh material={mah} position={[GLOBE[0], 0.12, GLOBE[2]]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow><ringGeometry args={[0.1, 0.38, 4, 1, Math.PI / 4]} /></mesh>
      <mesh material={mah} position={[GLOBE[0], GLOBE_C[1] - 0.03, GLOBE[2]]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow><torusGeometry args={[GLOBE_R + 0.06, 0.035, 8, 64]} /></mesh>
      <mesh position={[GLOBE[0], GLOBE_C[1] - 0.008, GLOBE[2]]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[GLOBE_R + 0.03, GLOBE_R + 0.09, 64]} /><meshStandardMaterial map={ct('horizon', 1024, 64, (g) => { g.fillStyle = '#EDE2C4'; g.fillRect(0, 0, 1024, 64); g.fillStyle = '#2A1A10'; for (let i = 0; i < 360; i += 5) g.fillRect((i / 360) * 1024, 0, 1.5, i % 30 ? 14 : 30); g.font = '700 16px Georgia, serif'; ['N', 'E', 'S', 'W'].forEach((s, i) => g.fillText(s, (i / 4) * 1024 + 6, 52)); })} roughness={0.6} /></mesh>
      <group position={GLOBE_C} rotation={[0, 0.5, 0]}>
        <mesh material={brass} rotation={[0, 0, 0]} castShadow><torusGeometry args={[GLOBE_R + 0.025, 0.012, 8, 64]} /></mesh>
        <group rotation={[0, 0, tilt]}>
          <mesh material={brass}><cylinderGeometry args={[0.006, 0.006, GLOBE_R * 2 + 0.08, 8]} /></mesh>
          {glow > 0 && (
            // the fifteen degrees: a lit slice that sweeps open with the turn, centred on the lens, between two glowing meridians
            <group>
              <mesh><sphereGeometry args={[GLOBE_R + 0.004, 32, 24, WEDGE_PHI - 0.1309, 0.2618 * sweep + 0.0001]} /><meshBasicMaterial color="#FFC860" transparent opacity={0.34 * glow} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
              {[WEDGE_PHI - 0.1309, WEDGE_PHI - 0.1309 + 0.2618 * sweep].map((a, i) => <group key={i} rotation={[0, a, 0]}><mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[GLOBE_R + 0.006, 0.004, 6, 64, Math.PI]} /><meshBasicMaterial color="#FFE0A0" transparent opacity={glow} toneMapped={false} /></mesh></group>)}
            </group>
          )}
          <group rotation={[0, -1.1 + turn, 0]}>
            <mesh castShadow receiveShadow><sphereGeometry args={[GLOBE_R, 64, 40]} /><meshStandardMaterial map={globeTex()} roughness={0.38} /></mesh>
          </group>
        </group>
      </group>
    </group>
  );
};
// a Georgian cast-silver three-light candelabrum (c. 1760): a stepped, gadrooned foot, a knopped baluster stem, a detachable branch with
// two scrolled arms rising from a central socket, a drip pan and a vase-shaped nozzle at each light
const CANDLE_ARM = (k: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.335], [k * 0.05, 0.318], [k * 0.11, 0.322], [k * 0.155, 0.35], [k * 0.168, 0.392], [k * 0.165, 0.41]].map(([x, y]) => new THREE.Vector3(x, y, 0))), 32, 0.0075, 8, false);
const ARMS = [CANDLE_ARM(-1), CANDLE_ARM(1)];
const STEM = new THREE.LatheGeometry([[0.0, 0], [0.085, 0], [0.088, 0.008], [0.08, 0.016], [0.07, 0.018], [0.072, 0.026], [0.05, 0.034], [0.03, 0.05], [0.018, 0.075], [0.016, 0.11], [0.028, 0.13], [0.03, 0.145], [0.018, 0.165], [0.014, 0.2], [0.022, 0.245], [0.026, 0.27], [0.02, 0.29], [0.024, 0.305], [0.03, 0.32], [0.028, 0.335], [0.0, 0.335]].map(([x, y]) => new THREE.Vector2(x, y)), 32);
const NOZZLE = new THREE.LatheGeometry([[0.0, 0], [0.012, 0], [0.018, 0.012], [0.02, 0.03], [0.024, 0.042], [0.02, 0.046], [0.012, 0.046]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
const Candelabra: React.FC<{ p: V3; t: number; lit: boolean; seed?: number }> = ({ p, t, lit, seed = 5 }) => {
  const silver = silverM();
  const lights: V3[] = [[-0.165, 0.41, 0], [0, 0.4, 0], [0.165, 0.41, 0]];
  return (
    <group position={p}>
      <mesh geometry={STEM} material={silver} castShadow receiveShadow />
      {/* gadroons round the foot */}
      {Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return <mesh key={i} material={silver} position={[Math.cos(a) * 0.066, 0.024, Math.sin(a) * 0.066]} rotation={[0, -a, 0]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.011, 8, 6]} /></mesh>; })}
      {ARMS.map((g, i) => <mesh key={i} geometry={g} material={silver} castShadow />)}
      {/* the little scroll under each arm */}
      {[-1, 1].map((k) => <mesh key={k} material={silver} position={[k * 0.07, 0.3, 0]} rotation={[0, 0, k > 0 ? 0.3 : Math.PI - 0.3]}><torusGeometry args={[0.018, 0.005, 6, 16, Math.PI * 1.4]} /></mesh>)}
      <mesh material={silver} position={[0, 0.335, 0]}><cylinderGeometry args={[0.012, 0.016, 0.065, 16]} /></mesh>
      {lights.map((l, i) => (
        <group key={i} position={l}>
          <mesh material={silver} position={[0, -0.002, 0]}><cylinderGeometry args={[0.036, 0.03, 0.006, 24]} /></mesh>
          <mesh geometry={NOZZLE} material={silver} position={[0, -0.006, 0]} />
          {lit ? <Candle p={[0, 0.04, 0]} t={t} h={0.17} seed={i + seed} stick={false} glowS={0.6} />
            : <mesh material={tm('wax', null, { color: '#F2E6CC', rough: 0.6 })} position={[0, 0.125, 0]}><cylinderGeometry args={[0.011, 0.012, 0.17, 16]} /></mesh>}
        </group>
      ))}
    </group>
  );
};
// a Chippendale dining chair (1760s): Marlborough legs with H-stretchers, a cupid's-bow crest rail with eared ends, a pierced vase
// splat, a drop-in seat in red damask with a row of brass nails along the front rail
const CREST = (() => { const sh = new THREE.Shape(); sh.moveTo(-0.27, 0); sh.bezierCurveTo(-0.12, 0.012, 0.12, 0.012, 0.27, 0); sh.lineTo(0.29, 0.07); sh.bezierCurveTo(0.2, 0.05, 0.1, 0.07, 0, 0.055); sh.bezierCurveTo(-0.1, 0.07, -0.2, 0.05, -0.29, 0.07); sh.closePath(); return new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 16 }); })();
const SPLAT = (() => {
  const sh = new THREE.Shape(); const pts: [number, number][] = [[0.07, 0], [0.05, 0.08], [0.11, 0.2], [0.12, 0.3], [0.07, 0.4], [0.09, 0.47], [0.1, 0.48]];
  sh.moveTo(-pts[0][0], 0); for (const [x, y] of pts) sh.lineTo(x, y); for (let i = pts.length - 1; i >= 0; i--) sh.lineTo(-pts[i][0], pts[i][1]); sh.closePath();
  const hole = (cx: number, cy: number, rx: number, ry: number) => { const h = new THREE.Path(); h.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, false, 0); return h; };
  sh.holes.push(hole(0, 0.25, 0.035, 0.07), hole(-0.06, 0.2, 0.018, 0.05), hole(0.06, 0.2, 0.018, 0.05), hole(0, 0.38, 0.022, 0.03), hole(0, 0.11, 0.014, 0.035));
  return new THREE.ExtrudeGeometry(sh, { depth: 0.016, bevelEnabled: false, curveSegments: 12 });
})();
const Chair: React.FC<{ p: V3; m: THREE.Material }> = ({ p, m }) => {
  const dam = tm('damask', ct('damask', 256, 256, (g) => { g.fillStyle = '#6A1E22'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(150,50,50,0.55)'; g.lineWidth = 3; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64 + 32, y = j * 64 + 32; g.beginPath(); g.ellipse(x, y, 16, 24, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, y - 24); g.lineTo(x, y + 24); g.stroke(); } }), { rough: 0.75, rep: [1, 1] });
  return (
    <group position={p}>
      {/* seat frame and the drop-in seat */}
      <Box p={[0, 0.425, 0]} s={[0.52, 0.07, 0.46]} m={m} />
      <mesh position={[0, 0.47, 0.005]} castShadow receiveShadow material={dam}><boxGeometry args={[0.47, 0.045, 0.42]} /></mesh>
      {Array.from({ length: 13 }, (_, i) => <mesh key={i} material={brassM()} position={[-0.24 + i * 0.04, 0.42, 0.232]}><sphereGeometry args={[0.006, 8, 6]} /></mesh>)}
      {/* Marlborough legs, square and straight, with H-stretchers */}
      {[[-0.23, 0.2], [0.23, 0.2]].map(([x, z], i) => <Box key={i} p={[x, 0.2, z]} s={[0.045, 0.4, 0.045]} m={m} />)}
      {[-1, 1].map((k) => <Box key={k} p={[k * 0.23, 0.12, 0]} s={[0.025, 0.03, 0.4]} m={m} />)}
      <Box p={[0, 0.12, 0]} s={[0.44, 0.025, 0.025]} m={m} />
      {/* the back posts rise from the floor, raked back a little */}
      {[-1, 1].map((k) => <Box key={'b' + k} p={[k * 0.235, 0.49, -0.235]} s={[0.04, 0.98, 0.04]} r={[-0.08, 0, 0]} m={m} />)}
      <mesh geometry={CREST} material={m} position={[0, 0.93, -0.29]} castShadow />
      <mesh geometry={SPLAT} material={m} position={[0, 0.47, -0.27]} rotation={[-0.08, 0, 0]} castShadow />
      <Box p={[0, 0.465, -0.255]} s={[0.36, 0.03, 0.05]} m={m} />
    </group>
  );
};
// guineas: a heap in the open strongbox, a few spilled
const coinGeo = new THREE.CylinderGeometry(0.0125, 0.0125, 0.0022, 20);
const goldM = () => tm('guinea', null, { color: '#E8B848', rough: 0.25, metal: 1 });
const Coins: React.FC<{ c: V3; n: number; r: number; seed: number; heap?: number }> = ({ c, n, r, seed, heap = 0 }) => (
  <group>{Array.from({ length: n }, (_, i) => { const a = rnd(seed + i) * 7, d = Math.sqrt(rnd(seed + i * 3)) * r, h = heap * (1 - d / r); return <mesh key={i} geometry={coinGeo} material={goldM()} position={[c[0] + Math.cos(a) * d, c[1] + 0.0011 + h * rnd(seed + i * 5) + (i % 3) * 0.0022, c[2] + Math.sin(a) * d]} rotation={[(rnd(i + seed) - 0.5) * (heap ? 0.9 : 0.1), rnd(i) * 3, (rnd(i + 7) - 0.5) * (heap ? 0.9 : 0.1)]} castShadow />; })}</group>
);
const Strongbox: React.FC<{ p: V3; r?: number }> = ({ p, r = 0 }) => {
  const oak = tm('chestOak', null, { color: '#5A3A22', rough: 0.5 }), iron = tm('chestIron', null, { color: '#2A2826', rough: 0.45, metal: 0.7 });
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Box p={[0, 0.07, 0]} s={[0.36, 0.14, 0.24]} m={oak} />
      {[-0.13, 0, 0.13].map((x) => <Box key={x} p={[x, 0.07, 0]} s={[0.025, 0.145, 0.245]} m={iron} />)}
      <Box p={[0, 0.14, 0]} s={[0.33, 0.004, 0.21]} m={tm('chestIn', null, { color: '#3A2416', rough: 0.8 })} cast={false} />
      <group position={[0, 0.14, -0.12]} rotation={[-1.85, 0, 0]}><Box p={[0, 0, 0.12]} s={[0.36, 0.03, 0.24]} m={oak} />{[-0.13, 0.13].map((x) => <Box key={x} p={[x, 0.016, 0.12]} s={[0.025, 0.006, 0.245]} m={iron} />)}</group>
      <Coins c={[0, 0.14, 0]} n={90} r={0.13} seed={3} heap={0.05} />
    </group>
  );
};
// the purse Parliament paid with: a fat leather bag, its neck tied, coins spilling out of its mouth
const Purse: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p} rotation={[0, -0.4, 0]}>
    <mesh position={[0, 0.075, 0]} scale={[1, 0.8, 0.9]} castShadow receiveShadow><sphereGeometry args={[0.1, 28, 20]} /><meshStandardMaterial color="#7A4A26" roughness={0.6} /></mesh>
    <mesh position={[0.08, 0.1, 0]} rotation={[0, 0, -1.1]} castShadow><cylinderGeometry args={[0.03, 0.05, 0.07, 18, 1, true]} /><meshStandardMaterial color="#6A3E20" roughness={0.65} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0.07, 0.115, 0]} rotation={[0, 0, -1.1]}><torusGeometry args={[0.036, 0.004, 6, 20]} /><meshStandardMaterial color="#C8A060" roughness={0.6} /></mesh>
    <Coins c={[0.2, 0, 0.02]} n={40} r={0.09} seed={17} />
    <Coins c={[0.13, 0.01, 0]} n={12} r={0.03} seed={41} heap={0.02} />
  </group>
);
// H4 taken apart on a cloth: case halves, the dial, the movement, wheels, the balance
const H4Parts: React.FC<{ p: V3; t: number; k: number }> = ({ p, t, k }) => (
  <group position={p}>
    <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[0.6, 0.4]} /><meshStandardMaterial color="#E8E2D2" roughness={0.9} /></mesh>
    <group scale={k}>
      <mesh material={silverM()} position={[-0.18, 0.012, -0.05]} rotation={[0, 0, 0]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.022, 40, 1, true]} /></mesh>
      <mesh material={silverM()} position={[-0.18, 0.002, -0.05]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.07, 40]} /></mesh>
      <mesh position={[0.0, 0.004, -0.08]} rotation={[-Math.PI / 2, 0, 0.3]}><circleGeometry args={[0.052, 40]} /><meshStandardMaterial map={h4DialTex()} roughness={0.25} /></mesh>
      <mesh material={brassM()} position={[0.17, 0.012, -0.03]} castShadow><cylinderGeometry args={[0.055, 0.055, 0.014, 40]} /></mesh>
      {[[0.06, 0.07, 0.03], [0.14, 0.1, 0.022], [-0.06, 0.08, 0.026], [0.22, 0.09, 0.016]].map(([x, z, r], i) => <Wheel key={i} p={[x, 0.004, z]} r={r} teeth={24 + i * 8} spokes={4} rot={[-Math.PI / 2, 0, 0]} />)}
      <group position={[-0.16, 0.006, 0.09]} rotation={[-Math.PI / 2, 0, t * 0]}><mesh material={brassM()}><torusGeometry args={[0.028, 0.003, 8, 32]} /></mesh>{[0, 1].map((j) => <mesh key={j} material={brassM()} rotation={[0, 0, j * Math.PI / 2]}><boxGeometry args={[0.056, 0.003, 0.002]} /></mesh>)}</group>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} material={steelM()} position={[0.25 - i * 0.012, 0.002, 0.14]} rotation={[0, i * 0.4, 0]}><cylinderGeometry args={[0.0018, 0.0018, 0.012, 6]} /></mesh>)}
    </group>
  </group>
);

// ---------------------------------------------------------------- the room
export const Hall: React.FC<{ t: number; cam: V3; actors?: Actor[] }> = ({ t, cam, actors = [] }) => {
  const pal = palIdOf(t), n = shotNo(t), day = pal === 'hallD';
  const floorM = useMemo(() => tm('hallFloor', floorTex(), { rough: 0.3, rep: [3, 3], bump: 0.8 }), []);
  const mah = mahM(), brass = brassM();
  const oct = useMemo(() => { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + Math.PI / 8, R = HALL_A / Math.cos(Math.PI / 8); const x = Math.sin(a) * R, y = Math.cos(a) * R; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath(); return s; }, []);
  // the watch: in the King's hand (S23), on the table otherwise
  const king = actors.find((a) => a.id.startsWith('king'));
  let wp: V3 = [TABLE[0] + 0.2, TABLE_TOP + 0.016, TABLE[2] + 0.22], wr: V3 = [-Math.PI / 2, 0, 0.4], ws = 1;
  if (king) { const R = handWorld(king, cam, 'R', 0.07); wp = [R[0], R[1] + 0.05, R[2]]; wr = [-0.3, Math.atan2(cam[0] - wp[0], cam[2] - wp[2]), 0]; ws = 1.5; }
  const showWatch = n === 23 || n === 24 || (n === 18 && t < T.apart - 0.05);
  const parts = n === 18 && t >= T.apart - 0.05;
  // "Build two more": two more watches drop onto the cloth and settle
  const drop = (at: number) => { const u = clamp((t - at) / 0.12); return 0.14 * (1 - u * u); };
  return (
    <group>
      {/* the sky round the room (night: the Moon and the stars; day: the sun), never fogged */}
      <mesh position={[C[0], 0, C[2]]}><sphereGeometry args={[60, 48, 24]} /><meshBasicMaterial map={skyTex(day)} side={THREE.BackSide} fog={false} toneMapped={!day ? false : true} color={day ? '#FFFFFF' : '#B8C0E8'} /></mesh>
      {!day && <group position={MOON}><mesh rotation={[0, Math.atan2(cam[0] - MOON[0], cam[2] - MOON[2]), 0]}><circleGeometry args={[1.1, 48]} /><meshBasicMaterial map={moonTex()} fog={false} toneMapped={false} color="#FFF8E8" /></mesh>
        <sprite scale={[9, 9, 1]}><spriteMaterial map={glowTex()} color="#8090FF" transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} /></sprite></group>}
      {day && <sprite position={SUN} scale={[6, 6, 1]}><spriteMaterial map={glowTex()} color="#FFE8B0" transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} /></sprite>}
      {/* the floor, the eight faces, the coved ceiling with its rose */}
      <mesh material={floorM} rotation={[-Math.PI / 2, 0, 0]} position={[C[0], 0, C[2]]} receiveShadow><shapeGeometry args={[oct]} /></mesh>
      {Array.from({ length: 8 }, (_, k) => <Face key={k} k={k} t={t} day={day} />)}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[C[0], HALL_H, C[2]]} material={plasterM()}><shapeGeometry args={[oct]} /></mesh>
      {[1.4, 2.4, 3.3].map((r, i) => <mesh key={i} position={[C[0], HALL_H - 0.02, C[2]]} rotation={[Math.PI / 2, 0, 0]} material={whiteM()}><torusGeometry args={[r, 0.05, 6, 8 * (i + 2)]} /></mesh>)}
      <mesh position={[C[0], HALL_H - 0.05, C[2]]} material={whiteM()}><sphereGeometry args={[0.35, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
      {/* the table: a mahogany frame on turned legs, a green baize top */}
      <group position={TABLE}>
        <Box p={[0, TABLE_TOP - 0.025, 0]} s={[2.6, 0.05, 1.0]} m={mah} />
        <mesh position={[0, TABLE_TOP + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2.44, 0.86]} /><meshStandardMaterial color="#2E5A34" roughness={0.95} /></mesh>
        <Box p={[0, TABLE_TOP - 0.1, 0.46]} s={[2.5, 0.1, 0.03]} m={mah} />
        {[[-1.2, -0.42], [1.2, -0.42], [-1.2, 0.42], [1.2, 0.42], [0, 0.42], [0, -0.42]].map(([x, z], i) => <Baluster key={i} p={[x, 0, z]} h={TABLE_TOP - 0.05} s={1.9} m={mah} />)}
        {/* three Chippendale chairs, pushed back */}
        {[-0.72, 0, 0.72].map((x) => <Chair key={x} p={[x, 0, -1.58]} m={mah} />)}
      </group>
      {/* on the table: the candelabra, the Act, the strongbox, the inkstand and quills, papers, a book */}
      <Candelabra p={CANDELABRA} t={t} lit={!day} />
      <Candelabra p={CANDELABRA_R} t={t} lit={!day} seed={11} />
      <mesh position={[TABLE[0] - 0.08, TABLE_TOP + 0.003, TABLE[2] + 0.12]} rotation={[-Math.PI / 2, 0, -0.12]} receiveShadow castShadow><planeGeometry args={[0.36, 0.48]} /><meshStandardMaterial map={actTex()} roughness={0.85} /></mesh>
      {n !== 24 && <Strongbox p={[TABLE[0] + 0.42, TABLE_TOP, TABLE[2] - 0.1]} r={-0.25} />}
      {n !== 24 && <Coins c={[TABLE[0] + 0.32, TABLE_TOP, TABLE[2] + 0.16]} n={14} r={0.08} seed={71} />}
      <group position={[TABLE[0] + 0.95, TABLE_TOP, TABLE[2] - 0.2]}>
        <Box p={[0, 0.02, 0]} s={[0.3, 0.04, 0.18]} m={silverM()} />
        {[-0.07, 0.07].map((x) => <mesh key={x} material={tm('ink', null, { color: '#1A1820', rough: 0.2, metal: 0.4 })} position={[x, 0.07, 0]}><cylinderGeometry args={[0.032, 0.036, 0.06, 16]} /></mesh>)}
        {[-0.07, -0.05].map((x, i) => <mesh key={x} material={tm('quill', null, { color: '#F2EEE6', rough: 0.7 })} position={[x, 0.2, 0.01 * i]} rotation={[0.25 + i * 0.2, 0, 0.3 - i * 0.5]}><coneGeometry args={[0.018, 0.3, 6]} /></mesh>)}
      </group>
      {[[-0.74, 0.1, 0.4], [-0.56, -0.2, 0.05], [0.75, 0.25, 0.3]].map(([x, z, r], i) => <mesh key={i} position={[TABLE[0] + x, TABLE_TOP + 0.002 + i * 0.001, TABLE[2] + z]} rotation={[-Math.PI / 2, 0, r]} receiveShadow><planeGeometry args={[0.22, 0.3]} /><meshStandardMaterial map={ct('paper' + i, 256, 340, (g, r2) => { g.fillStyle = '#EFE6CF'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#2A2018'; for (let y = 30; y < 320; y += 14) g.fillRect(20, y, 180 + r2() * 30, 3); })} roughness={0.9} /></mesh>)}
      <group position={[TABLE[0] - 1.0, TABLE_TOP, TABLE[2] - 0.25]} rotation={[0, 0.3, 0]}>
        <Box p={[0, 0.03, 0]} s={[0.26, 0.06, 0.34]} m={tm('bookCover', null, { color: '#4A1A14', rough: 0.6 })} />
        <Box p={[0.004, 0.03, 0]} s={[0.25, 0.05, 0.33]} m={tm('bookPages', null, { color: '#E8DCC0', rough: 0.9 })} />
      </group>
      {showWatch && <H4 p={wp} rot={wr} s={ws} clockS={9 * 3600 + 14 * 60 + t} glow={day ? 0 : 0.04} />}
      {parts && <H4Parts p={[TABLE[0] + 0.15, TABLE_TOP, TABLE[2] + 0.18]} t={t} k={1.3} />}
      {n === 18 && t > T.build && [0, 1].map((i) => <H4 key={i} p={[TABLE[0] - 0.28 + i * 0.2, TABLE_TOP + 0.016 + drop(T.build + 0.15 + i * 0.12), TABLE[2] + 0.3]} rot={[-Math.PI / 2, 0, 0.3 + i]} clockS={0} />)}
      {n === 24 && <Purse p={[TABLE[0] + 0.55, TABLE_TOP, TABLE[2] + 0.18]} />}
      <Refractor t={t} />
      <Globe t={t} n={n} />
      {/* a brass quadrant on the wall beside the globe */}
      <group position={[C[0] + 3.9, 2.6, C[2] - 1.2]} rotation={[0, -Math.PI / 2 + 0.4, 0]}>
        <mesh material={brass} castShadow><ringGeometry args={[0.6, 0.66, 32, 1, 0, Math.PI / 2]} /></mesh>
        {[0, Math.PI / 2].map((a) => <mesh key={a} material={brass} rotation={[0, 0, a]} position={[0.33 * Math.cos(a), 0.33 * Math.sin(a), 0]}><boxGeometry args={[0.66, 0.03, 0.02]} /></mesh>)}
        <mesh material={brass} rotation={[0, 0, 0.6]} position={[0.31 * Math.cos(0.6), 0.31 * Math.sin(0.6), 0.02]}><boxGeometry args={[0.66, 0.02, 0.02]} /></mesh>
      </group>
      {day && WIN_FACES.map((k) => { const f = faceAt(k); const nrm = [Math.sin(f.th), Math.cos(f.th)]; return <Beam key={k} from={[f.p[0] - nrm[0] * 0.3, 4.2, f.p[2] + nrm[1] * 0.3]} to={[C[0] + (f.p[0] - C[0]) * 0.25 + 1.2, 0.02, C[2] + (f.p[2] - C[2]) * 0.2 + 1.6]} w={1.4} col="#FFE0A8" o={0.09} />; })}
      <Motes t={t} c={[C[0], 1.8, C[2] - 0.5]} r={[2.2, 1.2, 1.5]} n={day ? 90 : 40} col={day ? '#FFE8C0' : '#C8D0FF'} o={day ? 0.55 : 0.3} s={0.012} />
    </group>
  );
};
export const _hl = [rnd];
