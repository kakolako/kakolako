// Harrison's workshop: a carpenter-clockmaker's room of the 1730s-60s. Wide oak floorboards with shavings, lime-washed plaster
// between dark oak posts, low beams; a small-paned sash window in the left wall; a heavy free-standing oak bench with a vice,
// files, a bow drill, a lens, brass blanks and a candle; H1 on a rocking cradle, H3 in its gimballed case on the bench, H4 on a
// cushion; a tool rack and shelves of oak wheels on the back wall, the sea chart pinned beside them; a long-case regulator with a
// gridiron pendulum (his own invention) in the corner; a wall of almanacs 1740-1759 on the right; a turning lathe below them.
// Visible lights: the window (sun, moon or dawn), the bench candle, the hanging lantern.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, SHOP, SHOP_W, SHOP_WIN, BENCH, BENCH_TOP, H1_POS, H3_POS, H4_BENCH, CHART_SHOP, ALMANACS, NOON, T, clamp, prog, rnd, palIdOf, shotNo } from './cues';
import { tm } from './tex3';
import { ct, glowTex } from './tex2';
import { timberTex } from './tex3';
import { plasterTex } from './texkit';
import { Actor, handWorld } from './cast';
import { Motes, Beam } from './lookworld';
import { H1, H3, H4, Candle, Lantern, Wheel, BoxClock, brassM, steelM } from './heroes';

const X0 = SHOP[0];
export type Fx = { pos: V3; col: string; i: number; rim?: number; shadow?: boolean; cardCol?: string };
const SUN: V3 = [X0 - 5.4, 3.75, -0.45];
const SUN_DISC: V3 = [X0 - 3.78, 2.25, -0.75];   // the sun painted just in front of the view backdrop, high in the window
const CANDLE: V3 = [X0 - 0.62, BENCH_TOP, -1.72];
const LANTERN_P: V3 = [X0 + 1.1, 2.18, -1.2];
export const shopFx = (t: number): Fx[] => {
  const pal = palIdOf(t);
  const cnd: V3 = [CANDLE[0], CANDLE[1] + 0.36, CANDLE[2] + 0.05];
  const flick = 1 + 0.06 * Math.sin(t * 13) + 0.04 * Math.sin(t * 31);
  if (pal === 'shopD') return [
    { pos: SUN, col: '#FFD9A0', i: 95, rim: 3, shadow: true, cardCol: '#FFF0DC' },
    { pos: [NOON[0] + 0.2, 0.35, NOON[2] - 0.2], col: '#FFC890', i: 0.9 },
    { pos: [X0 + 1.5, 2.3, 0.6], col: '#B8C0FF', i: 1.2 },
  ];
  if (pal === 'shopLow') return [
    { pos: cnd, col: '#FFB45A', i: 1.15 * flick, rim: 2.5, shadow: true, cardCol: '#FFE2C0' },
    { pos: [X0 - 3.6, 2.0, -0.5], col: '#6A78FF', i: 2.2, rim: 1.5 },
  ];
  if (pal === 'shopDawn') return [
    { pos: cnd, col: '#FFB45A', i: 0.9 * flick, rim: 2, shadow: true, cardCol: '#FFE2C0' },
    { pos: [X0 - 4.2, 2.2, -0.5], col: '#FF9AB8', i: 14, rim: 3 },
    { pos: [LANTERN_P[0], LANTERN_P[1] - 0.3, LANTERN_P[2]], col: '#FFC07A', i: 0.7 },
  ];
  return [   // shopN
    { pos: cnd, col: '#FFB45A', i: 1.3 * flick, rim: 2.5, shadow: true, cardCol: '#FFE2C0' },
    { pos: [LANTERN_P[0], LANTERN_P[1] - 0.3, LANTERN_P[2]], col: '#FFC07A', i: 1.4 },
    { pos: [X0 - 3.8, 2.0, -0.5], col: '#6A78FF', i: 3.2, rim: 1.5 },
  ];
};

// ---------------------------------------------------------------- textures
const boardsTex = () => ct('shopBoards', 1024, 1024, (g, r) => {
  const n = 4, w = 1024 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
    const y0 = j * 512 + (i % 2) * 256, k = 0.85 + r() * 0.25;
    g.fillStyle = `rgb(${Math.round(132 * k)},${Math.round(98 * k)},${Math.round(64 * k)})`; g.fillRect(i * w, y0, w, 512); g.fillRect(i * w, y0 - 1024, w, 512);
    for (let q = 0; q < 26; q++) { g.strokeStyle = r() < 0.5 ? 'rgba(50,30,14,0.32)' : 'rgba(230,200,160,0.15)'; g.lineWidth = 1 + r() * 2; const x = i * w + r() * w; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 1024; y += 64) g.lineTo(x + Math.sin(y * 0.01 + q) * 4, y); g.stroke(); }
    g.fillStyle = 'rgba(20,12,6,0.75)'; g.fillRect(i * w, y0 - 2, w, 4); g.fillRect(i * w, (y0 + 512) % 1024 - 2, w, 4);
    for (const yy of [y0 + 30, y0 + 482]) for (const xx of [i * w + 30, i * w + w - 30]) { g.fillStyle = '#1A1410'; g.beginPath(); g.arc(xx, yy % 1024, 5, 0, 7); g.fill(); }   // nail heads
  }
  for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(16,10,6,0.85)'; g.fillRect(i * w - 2, 0, 4, 1024); }
  for (let i = 0; i < 40; i++) { const x = r() * 1024, y = r() * 1024, rr = 20 + r() * 80; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(30,18,8,0.25)'); gr.addColorStop(1, 'rgba(30,18,8,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
}, { repeat: [1, 1] });
const viewTex = (mode: 'day' | 'night' | 'dawn') => ct('shopView' + mode, 512, 512, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 512);
  if (mode === 'day') { sky.addColorStop(0, '#6E9AE0'); sky.addColorStop(1, '#D8E4F2'); }
  else if (mode === 'dawn') { sky.addColorStop(0, '#5A4A9A'); sky.addColorStop(0.6, '#E88AA8'); sky.addColorStop(1, '#FFC8A0'); }
  else { sky.addColorStop(0, '#0E1230'); sky.addColorStop(1, '#2A3060'); }
  g.fillStyle = sky; g.fillRect(0, 0, 512, 512);
  if (mode === 'day') for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(r() * 512, 60 + r() * 120, 60 + r() * 50, 16 + r() * 10, 0, 0, 7); g.fill(); }
  if (mode === 'night') { for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(r() * 512, r() * 260, 1.5, 1.5); } g.fillStyle = '#F4F0E0'; g.beginPath(); g.arc(380, 90, 26, 0, 7); g.fill(); }
  // the brick cottage opposite: a pantiled roof, a chimney, a lit or dark window; an elm behind
  const bc = mode === 'day' ? '#A85A3E' : mode === 'dawn' ? '#7A4A5A' : '#2A2240';
  g.fillStyle = mode === 'day' ? '#4A6A3A' : mode === 'dawn' ? '#3A3050' : '#141428';
  g.beginPath(); g.arc(110, 250, 110, 0, 7); g.fill(); g.beginPath(); g.arc(200, 210, 90, 0, 7); g.fill();
  g.fillStyle = bc; g.fillRect(40, 300, 440, 212);
  g.fillStyle = mode === 'day' ? '#C86A3A' : mode === 'dawn' ? '#8A4A50' : '#22182E'; g.beginPath(); g.moveTo(20, 304); g.lineTo(260, 200); g.lineTo(500, 304); g.closePath(); g.fill();
  g.fillStyle = bc; g.fillRect(360, 210, 36, 70);
  for (let y = 310; y < 512; y += 12) for (let x = 40 + ((y / 12) % 2) * 12; x < 480; x += 24) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, y, 22, 1.5); }
  g.fillStyle = mode === 'night' ? '#FFC878' : '#2A3448'; g.fillRect(120, 360, 60, 70); g.fillRect(320, 360, 60, 70);
  g.strokeStyle = '#F2EEE4'; g.lineWidth = 4; for (const x of [120, 320]) { g.strokeRect(x, 360, 60, 70); g.beginPath(); g.moveTo(x + 30, 360); g.lineTo(x + 30, 430); g.moveTo(x, 395); g.lineTo(x + 60, 395); g.stroke(); }
});
const almanacTex = (year: number) => ct('alm' + year, 256, 360, (g, r) => {
  g.fillStyle = '#EDE2C6'; g.fillRect(0, 0, 256, 360);
  for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(140,110,60,0.1)'; g.fillRect(r() * 256, r() * 360, 2 + r() * 4, 1 + r() * 3); }
  g.fillStyle = '#1A1410'; g.textAlign = 'center';
  g.font = '700 15px Georgia, serif'; g.fillText('AN ALMANACK', 128, 30); g.font = 'italic 11px Georgia, serif'; g.fillText('for the Year of our Lord', 128, 48);
  g.font = '900 64px Georgia, serif'; g.fillText(String(year), 128, 116);
  g.strokeStyle = '#1A1410'; g.lineWidth = 2; g.beginPath(); g.arc(128, 196, 44, 0, 7); g.stroke(); g.beginPath(); g.arc(128, 196, 30, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i * 0.5236; g.beginPath(); g.moveTo(128 + Math.cos(a) * 30, 196 + Math.sin(a) * 30); g.lineTo(128 + Math.cos(a) * 44, 196 + Math.sin(a) * 44); g.stroke(); }
  g.fillStyle = '#1A1410'; g.beginPath(); g.arc(128, 196, 10, 0, 7); g.fill();
  for (let y = 256; y < 346; y += 9) { g.fillRect(24, y, 90 + r() * 10, 3); g.fillRect(140, y, 80 + r() * 12, 3); }
  g.strokeStyle = 'rgba(90,60,30,0.6)'; g.lineWidth = 3; g.strokeRect(6, 6, 244, 348);
});
const chartTex = (pinned: boolean) => ct('shopChart' + pinned, 1024, 720, (g, r) => {
  g.fillStyle = '#E8D8B0'; g.fillRect(0, 0, 1024, 720);
  const sea = g.createLinearGradient(0, 0, 1024, 0); sea.addColorStop(0, 'rgba(90,140,170,0.32)'); sea.addColorStop(1, 'rgba(90,140,170,0.12)'); g.fillStyle = sea; g.fillRect(0, 0, 1024, 720);
  for (let i = 0; i < 40; i++) { const x = r() * 1024, y = r() * 720, rr = 40 + r() * 120; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(150,110,50,0.18)'); gr.addColorStop(1, 'rgba(150,110,50,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  // rhumb lines from a compass rose
  const cx = 600, cy = 360; g.strokeStyle = 'rgba(60,40,20,0.35)'; g.lineWidth = 1.5;
  for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 1200, cy + Math.sin(a) * 1200); g.stroke(); }
  g.fillStyle = '#8A2A1E'; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a + 0.12) * 26, cy + Math.sin(a + 0.12) * 26); g.lineTo(cx + Math.cos(a) * (i % 2 ? 50 : 80), cy + Math.sin(a) * (i % 2 ? 50 : 80)); g.closePath(); g.fill(); }
  // coasts: the Channel, Biscay, Iberia, the Atlantic
  g.fillStyle = '#D8C08A'; g.strokeStyle = '#3A2A18'; g.lineWidth = 4;
  const coast = (pts: [number, number][]) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.save(); g.strokeStyle = 'rgba(40,80,120,0.45)'; g.lineWidth = 16; g.stroke(); g.restore(); g.fill(); g.stroke(); g.save(); g.strokeStyle = 'rgba(160,60,40,0.6)'; g.lineWidth = 6; g.stroke(); g.restore(); };
  coast([[640, 0], [1024, 0], [1024, 300], [960, 280], [930, 220], [880, 200], [860, 130], [790, 120], [720, 70]]);
  coast([[0, 520], [120, 560], [200, 640], [180, 720], [0, 720]]);
  coast([[870, 380], [1024, 360], [1024, 720], [900, 720], [880, 620], [850, 540], [880, 470], [860, 420]]);
  coast([[700, 0], [780, 0], [790, 60], [760, 110], [720, 90], [690, 40]]);
  // the grid: latitude and longitude, with degree numbers
  g.strokeStyle = 'rgba(30,20,10,0.6)'; g.lineWidth = 1.2; g.fillStyle = '#2A1A10'; g.font = '700 18px Georgia, serif';
  for (let x = 64; x < 1024; x += 112) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 720); g.stroke(); g.fillText(String(40 - Math.round(x / 112)) + '°', x + 4, 20); }
  for (let y = 60; y < 720; y += 112) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); g.fillText(String(52 - Math.round(y / 112)) + '°', 6, y - 4); }
  g.font = 'italic 700 34px Georgia, serif'; g.fillText('A New Chart of the Western Ocean', 120, 690);
  g.fillStyle = 'rgba(40,40,120,0.35)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(80 + i * 30, 640); g.quadraticCurveTo(120 + i * 30, 600, 160 + i * 30, 640); g.stroke(); }
  if (pinned) { g.strokeStyle = '#B8281E'; g.lineWidth = 7; g.beginPath(); g.moveTo(388, 318); g.lineTo(428, 358); g.moveTo(428, 318); g.lineTo(388, 358); g.stroke(); }
});
const toolBoardTex = () => ct('toolBoard', 1024, 512, (g, r) => {
  g.fillStyle = '#6A4A2E'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 60; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(30,18,8,0.3)' : 'rgba(220,180,130,0.12)'; g.lineWidth = 1 + r() * 2; const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y + (r() - 0.5) * 8); g.stroke(); }
  for (let y = 128; y < 512; y += 128) { g.fillStyle = 'rgba(14,8,4,0.7)'; g.fillRect(0, y - 2, 1024, 4); }
});

// ---------------------------------------------------------------- pieces
const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean }> = ({ p, s, m, r = [0, 0, 0], cast = true }) => <mesh position={p} rotation={r} material={m} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>;
const oakM = () => tm('shopOak', timberTex(), { color: '#8A6A48', rough: 0.6, bump: 1.2 });
const oakDkM = () => tm('shopOakDk', timberTex(), { color: '#5A402A', rough: 0.65, bump: 1.4 });
// a hand saw: a steel blade and an open beech handle, hung on two pegs
const Saw: React.FC<{ p: V3; r?: number; L?: number }> = ({ p, r = 0, L = 0.62 }) => (
  <group position={p} rotation={[0, 0, r]}>
    <mesh material={steelM()} position={[L / 2, 0, 0]}><boxGeometry args={[L, 0.11, 0.002]} /></mesh>
    {Array.from({ length: 30 }, (_, i) => <mesh key={i} material={steelM()} position={[0.02 + (i / 30) * L, -0.058, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.008, 0.008, 0.002]} /></mesh>)}
    <mesh material={tm('beech', null, { color: '#B8865A', rough: 0.5 })} position={[-0.05, 0.01, 0]}><boxGeometry args={[0.13, 0.14, 0.024]} /></mesh>
  </group>
);
// chisels and files in a rack: handles up
const ToolRack: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0, 0.02]} s={[0.9, 0.05, 0.08]} m={oakDkM()} />
    {Array.from({ length: 11 }, (_, i) => (
      <group key={i} position={[-0.4 + i * 0.08, 0, 0.03]}>
        <mesh material={tm('chiselH' + (i % 3), null, { color: ['#A8784A', '#8A5A32', '#C89A64'][i % 3], rough: 0.5 })} position={[0, 0.06, 0]} castShadow><cylinderGeometry args={[0.012, 0.015, 0.1, 10]} /></mesh>
        <mesh material={steelM()} position={[0, -0.06, 0]}><boxGeometry args={[0.012 + (i % 4) * 0.004, 0.14 + (i % 3) * 0.03, 0.004]} /></mesh>
      </group>
    ))}
  </group>
);
// a joiner's plane: a beech body, the iron and the wedge
const Plane: React.FC<{ p: V3; r?: number; L?: number }> = ({ p, r = 0, L = 0.38 }) => (
  <group position={p} rotation={[0, r, 0]}>
    <Box p={[0, 0.04, 0]} s={[L, 0.07, 0.07]} m={tm('beech', null, { color: '#B8865A', rough: 0.5 })} />
    <Box p={[-0.04, 0.1, 0]} s={[0.03, 0.06, 0.05]} m={tm('beechDk', null, { color: '#8A5A32', rough: 0.5 })} r={[0, 0, 0.6]} />
    <Box p={[-0.02, 0.09, 0]} s={[0.004, 0.06, 0.045]} m={steelM()} r={[0, 0, 0.6]} />
  </group>
);
// shavings on the floor and bench: little curled ribbons
const Shavings: React.FC<{ c: V3; r: [number, number]; n: number; seed: number; y?: number }> = ({ c, r, n, seed, y = 0.004 }) => {
  const geo = useMemo(() => new THREE.TorusGeometry(0.018, 0.004, 4, 10, Math.PI * 1.6), []);
  const m = tm('shaving', null, { color: '#E2C08A', rough: 0.7 });
  return <group>{Array.from({ length: n }, (_, i) => <mesh key={i} geometry={geo} material={m} position={[c[0] + (rnd(seed + i) - 0.5) * 2 * r[0], c[1] + y + rnd(seed + i * 3) * 0.01, c[2] + (rnd(seed + i * 7) - 0.5) * 2 * r[1]]} rotation={[rnd(i + 2) * 3, rnd(i + 5) * 6, rnd(i + 9) * 3]} scale={0.7 + rnd(i + 11) * 0.9} receiveShadow />)}</group>;
};
// the long-case regulator: an oak case, an arched hood with a brass dial, a glazed trunk door with the gridiron pendulum
const Regulator: React.FC<{ p: V3; t: number }> = ({ p, t }) => {
  const oak = oakDkM(), brass = brassM(), steel = steelM();
  const sw = 0.09 * Math.sin(t * Math.PI);
  return (
    <group position={p}>
      <Box p={[0, 0.16, 0]} s={[0.56, 0.32, 0.32]} m={oak} />
      <Box p={[0, 1.0, 0]} s={[0.44, 1.36, 0.26]} m={oak} />
      <Box p={[0, 1.92, 0]} s={[0.54, 0.5, 0.32]} m={oak} />
      <mesh material={oak} position={[0, 2.18, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.2, 0.2, 0.32, 24, 1, false, 0, Math.PI]} /></mesh>
      <mesh material={brass} position={[0, 1.95, 0.163]}><circleGeometry args={[0.17, 40]} /></mesh>
      <mesh position={[0, 1.95, 0.165]}><circleGeometry args={[0.13, 40]} /><meshStandardMaterial map={ct('regDial', 256, 256, (g) => { g.fillStyle = '#E8E4DA'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#1A1414'; g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke(); g.beginPath(); g.arc(128, 128, 96, 0, 7); g.stroke(); g.fillStyle = '#1A1414'; g.font = '700 22px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['XII', 'III', 'VI', 'IX'].forEach((s, i) => { const a = i * Math.PI / 2; g.fillText(s, 128 + Math.sin(a) * 76, 128 - Math.cos(a) * 76); }); for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 104 - 1, 128 - Math.cos(a) * 104 - 1, 2, 2); } })} roughness={0.4} /></mesh>
      <mesh material={tm('regHand', null, { color: '#14141A', metal: 0.6, rough: 0.3 })} position={[0, 1.95 + 0.04, 0.168]} rotation={[0, 0, -t * 0.02]}><boxGeometry args={[0.008, 0.1, 0.002]} /></mesh>
      {/* the trunk door's glass, and behind it the gridiron pendulum: alternating brass and steel rods, a big bob */}
      <group position={[0, 1.66, 0.09]} rotation={[0, 0, sw]}>
        {[-0.04, -0.024, -0.008, 0.008, 0.024, 0.04].map((x, i) => <mesh key={i} material={i % 2 ? brass : steel} position={[x, -0.45, 0]}><cylinderGeometry args={[0.004, 0.004, 0.9, 6]} /></mesh>)}
        <mesh material={brass} position={[0, -0.95, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.1, 0.1, 0.03, 32]} /></mesh>
      </group>
      <mesh position={[0, 1.05, 0.132]}><planeGeometry args={[0.3, 1.1]} /><meshStandardMaterial color="#DDE6EE" transparent opacity={0.1} roughness={0.04} metalness={0.3} /></mesh>
      <Box p={[0, 1.05, 0.13]} s={[0.34, 0.03, 0.01]} m={oak} cast={false} />
    </group>
  );
};
// a turning lathe (bed, two poppets, a spinning oak blank)
const Lathe: React.FC<{ p: V3; t: number }> = ({ p, t }) => {
  const oak = oakDkM();
  return (
    <group position={p}>
      {[-0.6, 0.6].map((z) => <Box key={z} p={[0, 0.42, z]} s={[0.12, 0.84, 0.12]} m={oak} />)}
      {[-0.06, 0.06].map((x) => <Box key={x} p={[x, 0.86, 0]} s={[0.07, 0.1, 1.5]} m={oak} />)}
      {[-0.4, 0.35].map((z) => <Box key={z} p={[0, 1.0, z]} s={[0.12, 0.2, 0.1]} m={oak} />)}
      <mesh material={tm('blank', null, { color: '#C8985E', rough: 0.55 })} position={[0, 1.05, -0.02]} rotation={[Math.PI / 2, t * 6, 0]} castShadow><cylinderGeometry args={[0.05, 0.05, 0.62, 16]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- the room
export const Shop: React.FC<{ t: number; cam: V3; actors?: Actor[] }> = ({ t, cam, actors = [] }) => {
  const pal = palIdOf(t), n = shotNo(t), W = SHOP_W, Wn = SHOP_WIN;
  const floorM = useMemo(() => tm('shopFloor', boardsTex(), { rough: 0.62, rep: [2.2, 2.2], bump: 1.2 }), []);
  const wallM = tm('shopWall', plasterTex('#D6C8A8'), { rough: 0.92, rep: [2, 1], bump: 1.4 });
  const ceilM = tm('shopCeil', plasterTex('#C8B898'), { rough: 0.95, rep: [2, 2], bump: 0.8 });
  const oak = oakM(), oakDk = oakDkM(), brass = brassM();
  const view = viewTex(pal === 'shopD' ? 'day' : pal === 'shopDawn' ? 'dawn' : 'night');
  const day = pal === 'shopD';
  // H4: on its cushion, or in Harrison's hands (S3, S28)
  const har = actors.find((a) => a.id.startsWith('har'));
  const held = (n === 3 || n === 28) && har;
  let watchP: V3 = [H4_BENCH[0], H4_BENCH[1] + 0.045, H4_BENCH[2]], watchR: V3 = [-Math.PI / 2 + 0.25, 0, 0.3];
  if (held && har) {
    const R = handWorld(har, cam, 'R', 0.07);
    watchP = [R[0], R[1] + 0.085, R[2]];
    const yaw = Math.atan2(cam[0] - watchP[0], cam[2] - watchP[2]);
    watchR = [-0.35, yaw, 0];
  }
  // the box clock in S9: held up in his right hand from "Carry" to "sun"
  const boxHeld = n === 9 && !!har;
  const boxP = boxHeld ? (() => { const L = handWorld(har!, cam, 'L', 0.08); return [L[0], L[1] + 0.06, L[2]] as V3; })() : ([X0 + 0.75, BENCH_TOP + 0.11, BENCH[2] - 0.15] as V3);
  const pinned = n === 9 ? t > T.position - 0.1 : n > 9;
  // H1 rocks on its cradle in S11, hands drifting off true
  const rock = n === 11 ? 0.12 * Math.sin(t * 2.2) : 0;
  const drift = n === 11 ? prog(t, T.giant - 0.5, T.drifted + 0.6) : 0;
  const candleH = n === 13 ? 0.05 : n === 28 ? 0.035 : 0.12;
  return (
    <group>
      {/* floor, walls (the left one cut round the window), ceiling and beams */}
      <mesh material={floorM} rotation={[-Math.PI / 2, 0, 0]} position={[X0, 0, (W.zb + W.zf) / 2]} receiveShadow><planeGeometry args={[W.x1 - W.x0, W.zf - W.zb]} /></mesh>
      <mesh material={wallM} position={[X0, W.h / 2, W.zb]} receiveShadow><planeGeometry args={[W.x1 - W.x0, W.h]} /></mesh>
      <mesh material={wallM} position={[W.x1, W.h / 2, (W.zb + W.zf) / 2]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[W.zf - W.zb, W.h]} /></mesh>
      <mesh material={wallM} position={[X0, W.h / 2, W.zf]} rotation={[0, Math.PI, 0]} receiveShadow><planeGeometry args={[W.x1 - W.x0, W.h]} /></mesh>
      {[[W.zb, Wn.z0, 0, W.h], [Wn.z1, W.zf, 0, W.h], [Wn.z0, Wn.z1, 0, Wn.y0], [Wn.z0, Wn.z1, Wn.y1, W.h]].map(([z0, z1, y0, y1], i) => (
        <mesh key={i} material={wallM} position={[W.x0, (y0 + y1) / 2, (z0 + z1) / 2]} rotation={[0, Math.PI / 2, 0]} receiveShadow castShadow><boxGeometry args={[z1 - z0, y1 - y0, 0.3]} /></mesh>
      ))}
      <mesh material={ceilM} position={[X0, W.h, (W.zb + W.zf) / 2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[W.x1 - W.x0, W.zf - W.zb]} /></mesh>
      {[-2.6, -1.2, 0.2].map((z) => <Box key={z} p={[X0, W.h - 0.11, z]} s={[W.x1 - W.x0, 0.22, 0.2]} m={oakDk} />)}
      {/* the timber frame showing in the walls: posts and a rail */}
      {[-2.2, -0.6, 1.0, 2.5].map((x) => <Box key={x} p={[X0 + x, W.h / 2, W.zb + 0.06]} s={[0.18, W.h, 0.12]} m={oakDk} />)}
      <Box p={[X0, 2.05, W.zb + 0.05]} s={[W.x1 - W.x0, 0.14, 0.1]} m={oakDk} />
      {[-2.8, 0.9].map((z) => <Box key={z} p={[W.x1 - 0.06, W.h / 2, z]} s={[0.12, W.h, 0.18]} m={oakDk} />)}
      <Box p={[X0, 0.06, W.zb + 0.03]} s={[W.x1 - W.x0, 0.12, 0.06]} m={oakDk} />
      {/* the window: a deep reveal, a sash with small panes, the view, a sill */}
      <mesh position={[W.x0 - 0.9, (Wn.y0 + Wn.y1) / 2, (Wn.z0 + Wn.z1) / 2]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[3.4, 2.6]} /><meshBasicMaterial map={view} toneMapped={false} color={day ? '#C8C8C8' : pal === 'shopDawn' ? '#B0A0B0' : '#8A8AA8'} /></mesh>
      <group position={[W.x0 - 0.05, 0, 0]}>
        {[Wn.y0, Wn.y1].map((y) => <Box key={y} p={[0, y, (Wn.z0 + Wn.z1) / 2]} s={[0.12, 0.06, Wn.z1 - Wn.z0]} m={tm('sash', null, { color: '#EDE6D6', rough: 0.55 })} />)}
        {[Wn.z0, Wn.z1].map((z) => <Box key={z} p={[0, (Wn.y0 + Wn.y1) / 2, z]} s={[0.12, Wn.y1 - Wn.y0, 0.06]} m={tm('sash', null, { color: '#EDE6D6', rough: 0.55 })} />)}
        {[1, 2].map((k) => <Box key={'v' + k} p={[0, (Wn.y0 + Wn.y1) / 2, Wn.z0 + (k * (Wn.z1 - Wn.z0)) / 3]} s={[0.04, Wn.y1 - Wn.y0, 0.025]} m={tm('sash', null, { color: '#EDE6D6', rough: 0.55 })} />)}
        {[1, 2, 3].map((k) => <Box key={'h' + k} p={[0, Wn.y0 + (k * (Wn.y1 - Wn.y0)) / 4, (Wn.z0 + Wn.z1) / 2]} s={[0.04, k === 2 ? 0.05 : 0.025, Wn.z1 - Wn.z0]} m={tm('sash', null, { color: '#EDE6D6', rough: 0.55 })} />)}
        <mesh position={[-0.01, (Wn.y0 + Wn.y1) / 2, (Wn.z0 + Wn.z1) / 2]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[Wn.z1 - Wn.z0, Wn.y1 - Wn.y0]} /><meshStandardMaterial color="#DDE8F0" transparent opacity={0.08} roughness={0.05} metalness={0.4} depthWrite={false} /></mesh>
      </group>
      <Box p={[W.x0 + 0.12, Wn.y0 - 0.03, (Wn.z0 + Wn.z1) / 2]} s={[0.3, 0.05, Wn.z1 - Wn.z0 + 0.2]} m={oak} />
      <Box p={[W.x0 + 0.18, Wn.y0 + 0.08, Wn.z0 + 0.3]} s={[0.12, 0.16, 0.12]} m={tm('jar', null, { color: '#6A7A5A', rough: 0.3, metal: 0.1 })} />
      {day && <sprite position={SUN_DISC} scale={[1.3, 1.3, 1]}><spriteMaterial map={glowTex()} color="#FFE6B0" transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} /></sprite>}
      {day && <mesh position={SUN_DISC} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.16, 32]} /><meshBasicMaterial color="#FFF6DC" fog={false} toneMapped={false} /></mesh>}
      {/* the sunbeam and the brass noon line it lands on */}
      {day && <Beam from={[W.x0 - 0.05, (Wn.y0 + Wn.y1) / 2 + 0.15, (Wn.z0 + Wn.z1) / 2]} to={[NOON[0], 0.02, NOON[2]]} w={1.25} col="#FFD8A0" o={0.17} />}
      {day && <Motes t={t} c={[W.x0 + 1.0, 1.0, (Wn.z0 + Wn.z1) / 2]} r={[0.9, 0.9, 0.6]} n={60} col="#FFE8C0" o={0.6} s={0.01} />}
      <Box p={[NOON[0], 0.003, NOON[2]]} s={[0.025, 0.006, 1.5]} m={brass} cast={false} />
      {[-0.6, -0.3, 0, 0.3, 0.6].map((dz) => <Box key={dz} p={[NOON[0], 0.003, NOON[2] + dz]} s={[0.12, 0.006, 0.012]} m={brass} cast={false} />)}
      {/* the bench: a thick oak top on square legs, a stretcher, a leg vice */}
      <group position={BENCH}>
        <Box p={[0, BENCH_TOP - 0.05, 0]} s={[2.4, 0.1, 0.8]} m={oak} />
        {[[-1.08, -0.32], [1.08, -0.32], [-1.08, 0.32], [1.08, 0.32]].map(([x, z], i) => <Box key={i} p={[x, (BENCH_TOP - 0.1) / 2, z]} s={[0.12, BENCH_TOP - 0.1, 0.12]} m={oakDk} />)}
        {[-0.32, 0.32].map((z) => <Box key={z} p={[0, 0.16, z]} s={[2.2, 0.08, 0.06]} m={oakDk} />)}
        <Box p={[0, 0.2, 0]} s={[2.1, 0.03, 0.6]} m={oakDk} />
        <Box p={[-1.22, 0.55, 0.32]} s={[0.07, 0.62, 0.12]} m={oakDk} />
        <mesh material={tm('viceScrew', null, { color: '#5A402A', rough: 0.5 })} position={[-1.26, 0.72, 0.32]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.022, 0.022, 0.22, 12]} /></mesh>
        {/* on the top: files, a bow drill, a lens on a stand, brass blanks, a little vice, a tray of wheels and pinions */}
        {[[-0.25, 0.22, 0.2], [-0.15, 0.25, -0.3], [0.45, 0.2, 0.6]].map(([x, z, r], i) => <group key={i} position={[x, BENCH_TOP + 0.008, z]} rotation={[0, r, 0]}><Box p={[0.08, 0, 0]} s={[0.18, 0.008, 0.016]} m={steelM()} /><Box p={[-0.04, 0, 0]} s={[0.08, 0.016, 0.02]} m={tm('beech', null, { color: '#B8865A', rough: 0.5 })} /></group>)}
        <group position={[0.3, BENCH_TOP, 0.05]}>
          <mesh material={brass} position={[0, 0.005, 0]} castShadow><cylinderGeometry args={[0.04, 0.045, 0.01, 20]} /></mesh>
          <mesh material={brass} position={[0, 0.12, 0]}><cylinderGeometry args={[0.004, 0.004, 0.24, 8]} /></mesh>
          <mesh material={brass} position={[0.05, 0.22, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.003, 0.003, 0.1, 8]} /></mesh>
          <mesh material={brass} position={[0.1, 0.22, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.035, 0.004, 8, 24]} /></mesh>
          <mesh position={[0.1, 0.22, 0]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.035, 24]} /><meshStandardMaterial color="#E8F4FF" transparent opacity={0.25} roughness={0.02} metalness={0.4} /></mesh>
        </group>
        <group position={[-0.25, BENCH_TOP, 0.12]}>
          <Box p={[0, 0.008, 0]} s={[0.3, 0.016, 0.2]} m={oakDk} />
          {[[-0.08, -0.04, 0.05], [0.04, 0.03, 0.04], [0.1, -0.05, 0.03], [-0.02, 0.06, 0.025]].map(([x, z, r], i) => <Wheel key={i} p={[x, 0.02, z]} r={r} teeth={30 + i * 6} spokes={4} rot={[-Math.PI / 2, 0, 0]} />)}
        </group>
        {[[-0.85, 0.3], [0.62, 0.32], [0.9, -0.25]].map(([x, z], i) => <mesh key={i} material={brass} position={[x, BENCH_TOP + 0.004, z]} rotation={[0, i, 0]} castShadow><cylinderGeometry args={[0.05, 0.05, 0.006, 24]} /></mesh>)}
        <Shavings c={[0, BENCH_TOP, 0]} r={[1.1, 0.35]} n={26} seed={7} y={0.003} />
        {/* the cushion H4 rests on */}
        <mesh position={[H4_BENCH[0] - BENCH[0], BENCH_TOP + 0.02, H4_BENCH[2] - BENCH[2]]} scale={[1, 0.3, 0.8]} castShadow receiveShadow><sphereGeometry args={[0.11, 24, 12]} /><meshStandardMaterial color="#6A1E2A" roughness={0.8} /></mesh>
      </group>
      <Candle p={CANDLE} t={t} h={candleH} seed={2} glowS={pal === 'shopD' ? 0.2 : 0.55} />
      {/* S13 "and poorer": his purse, turned inside out and flat on the bench, its string loose */}
      {n === 13 && <group position={[X0 - 0.42, BENCH_TOP, -1.5]} rotation={[0, 0.5, 0]}>
        <mesh position={[0, 0.018, 0]} scale={[1, 0.28, 0.75]} castShadow receiveShadow><sphereGeometry args={[0.075, 20, 12]} /><meshStandardMaterial color="#6A4428" roughness={0.75} /></mesh>
        <mesh position={[0.075, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.028, 0.045, 0.05, 16, 1, true]} /><meshStandardMaterial color="#C8A878" roughness={0.8} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0.02, 0.006, 0.06]} rotation={[Math.PI / 2, 0, 0.4]}><torusGeometry args={[0.05, 0.003, 6, 24, Math.PI * 1.2]} /><meshStandardMaterial color="#3A2A1A" roughness={0.8} /></mesh>
      </group>}
      <H4 p={watchP} rot={watchR} s={held ? 1.5 : 1} clockS={held ? 5 * 3600 + 47 * 60 + t : 3 * 3600 + 12 * 60 + t} glow={pal === 'shopD' ? 0 : 0.04} />
      <H3 p={H3_POS} t={t} yaw={-0.35} s={1.0} />
      <BoxClock p={boxP} rot={boxHeld ? [0.1, Math.atan2(cam[0] - boxP[0], cam[2] - boxP[2]), 0] : [0, -0.3, 0]} t={t} />
      {/* H1 on its rocking cradle: two curved rockers, a little platform */}
      <group position={H1_POS} rotation={[0, 0.35, 0]}>
        <group rotation={[0, 0, rock]}>
          {[-0.28, 0.28].map((z) => <mesh key={z} material={oakDk} position={[0, 0.3, z]} rotation={[0, 0, 0]} castShadow receiveShadow><torusGeometry args={[0.42, 0.04, 8, 24, Math.PI * 0.42]} /></mesh>)}
          <Box p={[0, 0.27, 0]} s={[0.8, 0.06, 0.66]} m={oak} />
          {[-0.33, 0.33].map((x) => <Box key={x} p={[x, 0.15, 0]} s={[0.06, 0.2, 0.6]} m={oakDk} />)}
          <H1 p={[0, 0.3, 0]} t={t} drift={drift} />
        </group>
      </group>
      {/* the back wall: the tool rack, saws, planes, shelves of oak wheels and jars, the chart */}
      <mesh position={[X0 - 0.85, 1.55, W.zb + 0.02]} receiveShadow><planeGeometry args={[1.7, 0.85]} /><meshStandardMaterial map={toolBoardTex()} roughness={0.7} bumpMap={toolBoardTex()} bumpScale={1.5} /></mesh>
      <ToolRack p={[X0 - 0.95, 1.38, W.zb + 0.02]} />
      <Saw p={[X0 - 1.55, 1.78, W.zb + 0.04]} r={0.04} />
      <Saw p={[X0 - 0.75, 1.82, W.zb + 0.04]} r={-0.05} L={0.5} />
      {[[-1.4, 0.3], [-0.6, -0.12]].map(([x, r], i) => <group key={i} position={[X0 + x, 1.3, W.zb + 0.04]} rotation={[0, 0, r]}><Box p={[0, 0, 0]} s={[0.04, 0.26, 0.03]} m={tm('mallet', null, { color: '#9A6A3A', rough: 0.5 })} /><Box p={[0, 0.15, 0]} s={[0.12, 0.07, 0.07]} m={tm('mallet', null, { color: '#9A6A3A', rough: 0.5 })} /></group>)}
      {[0.95, 1.55, 2.1].map((y, k) => (
        <group key={k}>
          <Box p={[X0 + 0.45, y, W.zb + 0.14]} s={[1.2, 0.03, 0.24]} m={oak} />
          {Array.from({ length: 5 }, (_, i) => <Wheel key={i} p={[X0 - 0.05 + i * 0.22, y + 0.09 + (i % 2) * 0.01, W.zb + 0.1]} r={0.07 + ((i + k) % 3) * 0.015} teeth={40} spokes={4 + ((i + k) % 2) * 2} m={(i + k) % 3 ? oak : brass} />)}
        </group>
      ))}
      {[0, 1, 2].map((i) => <mesh key={i} position={[X0 + 0.15 + i * 0.32, 2.22, W.zb + 0.14]} castShadow material={tm('jarS' + i, null, { color: ['#5A6A4A', '#8A6A3A', '#3A4A5A'][i], rough: 0.25, metal: 0.1 })}><cylinderGeometry args={[0.05, 0.06, 0.16, 14]} /></mesh>)}
      <mesh position={CHART_SHOP} receiveShadow><planeGeometry args={[0.95, 0.67]} /><meshStandardMaterial map={chartTex(pinned)} roughness={0.85} /></mesh>
      {pinned && <group position={[CHART_SHOP[0] - 0.08, CHART_SHOP[1] + 0.012, CHART_SHOP[2] + 0.02]}><mesh material={tm('pinHead', null, { color: '#C8281E', rough: 0.3 })}><sphereGeometry args={[0.014, 12, 8]} /></mesh><mesh material={steelM()} position={[0, 0, -0.012]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.002, 0.002, 0.024, 6]} /></mesh></group>}
      {[[-0.42, 0.3], [0.42, 0.3], [-0.42, -0.3], [0.42, -0.3]].map(([x, y], i) => <mesh key={i} material={brass} position={[CHART_SHOP[0] + x, CHART_SHOP[1] + y, CHART_SHOP[2] + 0.01]}><sphereGeometry args={[0.008, 8, 6]} /></mesh>)}
      <Regulator p={[W.x1 - 0.42, 0, W.zb + 0.2]} t={t} />
      {/* the right wall: the almanacs 1740-1759 in four rows, and the lathe below */}
      {Array.from({ length: 20 }, (_, i) => {
        const col = i % 5, row = Math.floor(i / 5);
        const z = ALMANACS.z0 + 0.25 + col * ((ALMANACS.z1 - ALMANACS.z0 - 0.5) / 4), y = ALMANACS.y1 - row * 0.36;
        return <mesh key={i} position={[ALMANACS.x - 0.005 - i * 0.0004, y, z]} rotation={[0, -Math.PI / 2, (rnd(i) - 0.5) * 0.12]}><planeGeometry args={[0.24, 0.33]} /><meshStandardMaterial map={almanacTex(1740 + i)} roughness={0.9} /></mesh>;
      })}
      <Lathe p={[W.x1 - 0.45, 0, -0.6]} t={t} />
      {/* the floor: shavings round the bench, a stool, a cask, offcuts */}
      <Shavings c={[X0, 0, -1.2]} r={[1.6, 1.1]} n={70} seed={41} />
      <group position={[X0 - 1.5, 0, -0.35]}>
        <mesh material={oak} position={[0, 0.5, 0]} castShadow receiveShadow><cylinderGeometry args={[0.17, 0.17, 0.05, 20]} /></mesh>
        {[0, 2.1, 4.2].map((a) => <mesh key={a} material={oakDk} position={[Math.cos(a) * 0.11, 0.24, Math.sin(a) * 0.11]} rotation={[Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12]} castShadow><cylinderGeometry args={[0.018, 0.022, 0.5, 8]} /></mesh>)}
      </group>
      <group position={[W.x1 - 0.5, 0, 0.85]}>
        <mesh material={oak} position={[0, 0.36, 0]} castShadow receiveShadow><cylinderGeometry args={[0.26, 0.24, 0.72, 20]} /></mesh>
        {[0.1, 0.36, 0.62].map((y) => <mesh key={y} material={tm('hoop', null, { color: '#3A3634', rough: 0.4, metal: 0.6 })} position={[0, y, 0]}><cylinderGeometry args={[0.265, 0.265, 0.03, 20, 1, true]} /></mesh>)}
      </group>
      {[[1.6, 0.4, 0.3], [1.9, 0.7, -0.5], [-2.3, 0.9, 0.8]].map(([x, z, r], i) => <Box key={i} p={[X0 + x, 0.03, z]} s={[0.5 - i * 0.1, 0.06, 0.12]} m={oak} r={[0, r, 0]} />)}
      <Lantern p={LANTERN_P} t={t} swing={0.01} on={pal === 'shopD' ? 0 : 1} chain={W.h - LANTERN_P[1]} />
    </group>
  );
};
export const _s = [clamp];
