// ICE KIT: the textures and pieces every Iceworm set shares. References (PRODUCTION_BRIEF.md, section 2):
// - Camp Century, 1959-62 (US Army Signal Corps photos and "The Story of Camp Century"; Atomic Heritage Foundation; Popular Science):
//   trenches cut in the firn by Swiss Peter snow millers (the walls carry the cutter's curved scallops), roofed with corrugated
//   steel arches and covered with snow; prefabricated wooden huts standing inside the trenches with an air gap all round;
//   plank walkways; bulbs on cables; vent stacks and antenna masts on the surface; steel drums everywhere.
// - Firn: white, granular, in annual layers a few cm thick; deeper it turns to blue bubbly ice (NSIDC, NOAA ice-core photos).
import React from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { V3, rnd } from './cues';
import { ct } from './tex2';
import { tm, gm } from './tex3';
import { glowTex } from './tex2';

const speck = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, col: string, s0: number, s1: number, a0: number, a1: number) => {
  for (let i = 0; i < n; i++) { g.globalAlpha = a0 + r() * (a1 - a0); g.fillStyle = col; const s = s0 + r() * (s1 - s0); g.fillRect(r() * w, r() * h, s, s); }
  g.globalAlpha = 1;
};
// wind-carved snow: long sastrugi ridges, a crust, sparkle
export const snowTex = () => ct('ice_snow', 1024, 1024, (g, r) => {
  g.fillStyle = '#F2F4FA'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) {
    const y = r() * 1024, x = r() * 1024, L = 80 + r() * 320, w = 4 + r() * 16;
    const gr = g.createLinearGradient(0, y - w, 0, y + w); gr.addColorStop(0, 'rgba(150,160,210,0)'); gr.addColorStop(0.45, `rgba(150,160,215,${0.12 + r() * 0.2})`); gr.addColorStop(0.55, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, L, w, (r() - 0.5) * 0.12, 0, 7); g.fill();
  }
  speck(g, r, 1024, 1024, 9000, '#B8C0E0', 1, 2.5, 0.08, 0.3);
  speck(g, r, 1024, 1024, 2500, '#FFFFFF', 1, 2, 0.5, 1);
}, { repeat: [1, 1] });
// the trench wall: milled firn in annual layers, the Peter plow's curved scallops, hoar frost
export const firnTex = () => ct('ice_firn', 1024, 1024, (g, r) => {
  g.fillStyle = '#E4E8F4'; g.fillRect(0, 0, 1024, 1024);
  let y = 0; while (y < 1024) { const h = 10 + r() * 40; g.fillStyle = `rgba(${r() < 0.5 ? '170,180,215' : '255,255,255'},${0.15 + r() * 0.25})`; g.fillRect(0, y, 1024, h); g.fillStyle = 'rgba(140,150,200,0.35)'; g.fillRect(0, y + h - 2, 1024, 2); y += h; }
  for (let x = -60; x < 1100; x += 58) for (let yy = -40; yy < 1100; yy += 170) {   // the cutter's scallops: overlapping arcs
    g.strokeStyle = `rgba(120,130,190,${0.18 + r() * 0.12})`; g.lineWidth = 3; g.beginPath(); g.arc(x + r() * 6, yy, 110, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 2; g.beginPath(); g.arc(x + 3, yy - 3, 110, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke();
  }
  speck(g, r, 1024, 1024, 7000, '#9AA4D8', 1, 3, 0.1, 0.35);
  speck(g, r, 1024, 1024, 3000, '#FFFFFF', 1, 2.5, 0.4, 0.9);
}, { repeat: [1, 1] });
// blue glacier ice: bubbles, cracks, depth mottling
export const iceTex = () => ct('ice_blue', 1024, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#9CC8F0'); gr.addColorStop(1, '#4A8AD8'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = r() * 1024, rr = 40 + r() * 160; const q = g.createRadialGradient(x, y, 0, x, y, rr); q.addColorStop(0, `rgba(${r() < 0.5 ? '40,90,190' : '200,230,255'},0.25)`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.5})`; g.beginPath(); g.arc(r() * 1024, r() * 1024, 0.6 + r() * 2.4, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(230,245,255,0.5)'; g.lineWidth = 1.5; for (let i = 0; i < 30; i++) { let x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 60; y += r() * 40; g.lineTo(x, y); } g.stroke(); }
}, { repeat: [1, 1] });
// corrugated steel (the arch): the corrugation runs ACROSS the arch (u), galvanised grey with bolt rows at the sheet laps and frost
export const corrTex = () => ct('ice_corr', 1024, 512, (g, r) => {
  for (let x = 0; x < 1024; x++) { const k = 0.5 + 0.5 * Math.sin((x / 1024) * Math.PI * 2 * 24); const v = Math.round(120 + k * 90); g.fillStyle = `rgb(${v - 6},${v},${v + 10})`; g.fillRect(x, 0, 1, 512); }
  for (const yy of [0, 256]) { g.fillStyle = 'rgba(40,40,50,0.5)'; g.fillRect(0, yy, 1024, 5); for (let x = 10; x < 1024; x += 21.3) { g.fillStyle = '#3A3A44'; g.beginPath(); g.arc(x, yy + 12, 3, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(x - 1, yy + 11, 1.2, 0, 7); g.fill(); } }
  for (let i = 0; i < 26; i++) { const x = r() * 1024; const q = g.createLinearGradient(x, 0, x + 8, 0); q.addColorStop(0, 'rgba(140,80,40,0)'); q.addColorStop(0.5, 'rgba(140,80,40,0.25)'); q.addColorStop(1, 'rgba(140,80,40,0)'); g.fillStyle = q; g.fillRect(x, r() * 300, 8, 60 + r() * 200); }
  speck(g, r, 1024, 512, 3000, '#FFFFFF', 1, 3, 0.2, 0.6);
}, { repeat: [1, 1] });
// the prefab hut panels: painted plywood, cover battens every 1.2 m, a base rail
export const hutTex = (base: string) => ct('ice_hut' + base, 1024, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},0.05)`; g.lineWidth = 1 + r() * 3; const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + (r() - 0.5) * 20, 700, y + (r() - 0.5) * 20, 1024, y); g.stroke(); }
  for (let x = 0; x < 1024; x += 128) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 12, 0, 4, 512); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x + 1, 0, 3, 512); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x - 2, 0, 16, 512); }
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, 486, 1024, 26); g.fillStyle = 'rgba(80,60,40,0.25)'; g.fillRect(0, 470, 1024, 16);
  speck(g, r, 1024, 512, 1500, '#3A3020', 1, 3, 0.05, 0.2);
}, { repeat: [1, 1] });
// rough planks for walkways and floors
export const boardsTex = () => ct('ice_boards', 512, 512, (g, r) => {
  for (let i = 0; i < 8; i++) { const k = 0.8 + r() * 0.3; g.fillStyle = `rgb(${Math.round(150 * k)},${Math.round(118 * k)},${Math.round(84 * k)})`; g.fillRect(0, i * 64, 512, 64); g.fillStyle = '#2A1E14'; g.fillRect(0, i * 64, 512, 3);
    for (let q = 0; q < 12; q++) { g.fillStyle = 'rgba(60,40,20,0.2)'; g.fillRect(0, i * 64 + 4 + r() * 58, 512, 1); }
    for (const x of [40 + r() * 30, 440 + r() * 30]) { g.fillStyle = '#4A4A4E'; g.beginPath(); g.arc(x, i * 64 + 20, 3, 0, 7); g.arc(x, i * 64 + 44, 3, 0, 7); g.fill(); } }
  speck(g, r, 512, 512, 2500, '#FFFFFF', 1, 2.5, 0.2, 0.6);   // frost and trodden snow
}, { repeat: [1, 1] });
// painted steel (machinery, the tractor, drums)
export const paintTex = (base: string) => ct('ice_paint' + base, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, rr = 10 + r() * 60; const q = g.createRadialGradient(x, y, 0, x, y, rr); q.addColorStop(0, `rgba(${r() < 0.6 ? '30,25,20' : '255,250,240'},0.18)`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  speck(g, r, 512, 512, 1500, '#2A2018', 1, 3, 0.05, 0.25);
  for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 1; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 10); g.stroke(); }
}, { repeat: [1, 1] });

// ---------------------------------------------------------------- materials
export const snowM = (rep = 40) => tm('snow' + rep, snowTex(), { rough: 0.62, rep: [rep, rep], bump: 0.6, color: '#F4F6FF' });
export const firnM = (rx = 2, ry = 1) => tm('firn' + rx + '_' + ry, firnTex(), { rough: 0.75, rep: [rx, ry], bump: 1.6, color: '#E8ECF8' });
export const iceM = (rx = 1, ry = 1) => tm('iceb' + rx + '_' + ry, iceTex(), { rough: 0.22, rep: [rx, ry], bump: 0.4, color: '#D8ECFF', env: 1.4 });
export const corrM = (rx = 1, ry = 6) => tm('corr' + rx + '_' + ry, corrTex(), { rough: 0.45, metal: 0.55, rep: [rx, ry], bump: 2.4, side: THREE.DoubleSide });
export const hutM = (base: string, rx = 1, ry = 1) => tm('hut' + base + rx + ry, hutTex(base), { rough: 0.7, rep: [rx, ry], bump: 0.8 });
export const boardsM = (rx = 1, ry = 1) => tm('boards' + rx + '_' + ry, boardsTex(), { rough: 0.7, rep: [rx, ry], bump: 0.9 });
export const paintM = (base: string, rx = 1, ry = 1, metal = 0.25) => tm('paint' + base + rx + ry + metal, paintTex(base), { rough: 0.5, metal, rep: [rx, ry], bump: 0.4 });
export const steelM = () => tm('ik_steel', null, { color: '#7A7E88', rough: 0.35, metal: 0.8 });
export const blackM = () => tm('ik_black', null, { color: '#1A1A1E', rough: 0.5, metal: 0.3 });
export const rubberM = () => tm('ik_rubber', null, { color: '#1E1E20', rough: 0.85 });
// v2 look: wood carries a real grain (long streaks, a few knots, varnish sheen) instead of a flat colour
const woodGrain = () => ct('ik_grain', 512, 512, (g, r) => {
  g.fillStyle = '#F2F2F2'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) { const y = r() * 512, a = 0.04 + r() * 0.1; g.strokeStyle = r() < 0.6 ? `rgba(40,25,10,${a})` : `rgba(255,240,220,${a * 0.8})`; g.lineWidth = 1 + r() * 4; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 3 + (r() - 0.5) * 2); g.stroke(); }
  for (let k = 0; k < 4; k++) { const cx = r() * 512, cy = r() * 512; for (let j = 6; j > 0; j--) { g.strokeStyle = `rgba(50,30,12,${0.06 + 0.03 * j})`; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, 6 + j * 7, 3 + j * 2.2, 0, 0, 7); g.stroke(); } }
});
export const woodM = (c = '#7A5A3A') => tm('ik_wood' + c, woodGrain(), { color: c, rough: 0.55, bump: 0.35 });
export const cableM = () => tm('ik_cable', null, { color: '#1A1A1C', rough: 0.6 });
export const glassM = (c: string, emi = 0) => tm('ik_glass' + c + emi, null, { color: c, rough: 0.1, emissive: c, emi, transparent: emi === 0, opacity: emi === 0 ? 0.45 : 1 });

// ---------------------------------------------------------------- pieces
// v2 look: furniture and props get softly bevelled edges, so every edge catches a thin line of light instead of reading as a
// hard-cut cube. Walls, floors and ceilings (any side over 2.5 m) and paper-thin pieces stay plain boxes (no seams where they meet).
const BOXG = new Map<string, THREE.BufferGeometry>();
const boxGeo = (s: V3) => {
  const k = s.map((v) => v.toFixed(4)).join(',');
  let g = BOXG.get(k);
  if (!g) {
    const lo = Math.min(...s), hi = Math.max(...s), rad = Math.min(0.025, lo * 0.2);
    g = hi > 2.5 || rad < 0.003 ? new THREE.BoxGeometry(...s) : new RoundedBoxGeometry(s[0], s[1], s[2], 3, rad);
    BOXG.set(k, g);
  }
  return g;
};
export const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean; recv?: boolean }> = ({ p, s, m, r = [0, 0, 0], cast = true, recv = true }) => (
  <mesh position={p} rotation={r} material={m} castShadow={cast} receiveShadow={recv} geometry={boxGeo(s)} />
);
export const Cyl: React.FC<{ p: V3; r0: number; r1?: number; h: number; m: THREE.Material; rot?: V3; seg?: number; cast?: boolean }> = ({ p, r0, r1, h, m, rot = [0, 0, 0], seg = 20, cast = true }) => (
  <mesh position={p} rotation={rot} material={m} castShadow={cast} receiveShadow><cylinderGeometry args={[r1 ?? r0, r0, h, seg]} /></mesh>
);
// a glow sprite (bloom halo for a lamp); always faces the lens
export const Glow: React.FC<{ p: V3; s: number; col: string; o?: number; cam: V3 }> = ({ p, s, col, o = 0.8, cam }) => {
  const yaw = Math.atan2(cam[0] - p[0], cam[2] - p[2]), pitch = Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
  return <group position={p} rotation={[0, yaw, 0]}><mesh rotation={[-pitch, 0, 0]} renderOrder={6}><planeGeometry args={[s, s]} /><primitive object={gm('ikglow', glowTex(), col, o)} attach="material" /></mesh></group>;
};
// a bare incandescent bulb in a wire cage on its drop cable, with a tin shade
export const Bulb: React.FC<{ p: V3; drop: number; cam: V3; on?: number; shade?: boolean }> = ({ p, drop, cam, on = 1, shade = true }) => (
  <group position={p}>
    <mesh material={cableM()} position={[0, drop / 2, 0]}><cylinderGeometry args={[0.008, 0.008, drop, 6]} /></mesh>
    {shade && <mesh material={tm('ik_shade', null, { color: '#3A4438', rough: 0.4, metal: 0.5, side: THREE.DoubleSide })} position={[0, 0.06, 0]} castShadow={false}><coneGeometry args={[0.16, 0.12, 20, 1, true]} /></mesh>}
    <mesh position={[0, -0.02, 0]}><sphereGeometry args={[0.045, 14, 10]} /><meshStandardMaterial color="#FFE8B0" emissive="#FFC870" emissiveIntensity={6 * on} toneMapped={false} /></mesh>
    {[0, 1, 2, 3].map((i) => <mesh key={i} material={cableM()} position={[Math.cos(i * 1.57) * 0.05, -0.02, Math.sin(i * 1.57) * 0.05]}><boxGeometry args={[0.004, 0.1, 0.004]} /></mesh>)}
    {on > 0 && <Glow p={[0, -0.02, 0]} s={0.7} col="#FFB860" o={0.55 * on} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />}
  </group>
);
// a 55-gallon steel drum: rolled hoops, a chime at each end, a bung; dented when `dent`
export const Drum: React.FC<{ p: V3; col?: string; r?: V3; s?: number; dent?: number }> = ({ p, col = '#5A6A3A', r = [0, 0, 0], s = 1, dent = 0 }) => {
  const m = paintM(col, 1, 1, 0.35);
  return (
    <group position={p} rotation={r} scale={[s * (1 + dent * 0.12), s * (1 - dent * 0.08), s * (1 - dent * 0.16)]}>
      <Cyl p={[0, 0.44, 0]} r0={0.29} h={0.88} m={m} seg={28} />
      {[0.29, 0.59].map((y) => <mesh key={y} material={m} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.295, 0.012, 6, 28]} /></mesh>)}
      {[0.02, 0.86].map((y) => <mesh key={y} material={steelM()} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.285, 0.014, 6, 28]} /></mesh>)}
      <Cyl p={[0.14, 0.885, 0.06]} r0={0.03} h={0.012} m={blackM()} seg={10} />
    </group>
  );
};
// a stencilled wooden crate
export const Crate: React.FC<{ p: V3; s: V3; r?: number; txt?: string }> = ({ p, s, r = 0, txt }) => {
  const wm = woodM('#8A6E48'), dk = woodM('#5A4630');
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Box p={[0, s[1] / 2, 0]} s={s} m={wm} />
      {[-1, 1].map((k) => <Box key={k} p={[k * (s[0] / 2 - 0.04), s[1] / 2, s[2] / 2 + 0.01]} s={[0.08, s[1], 0.02]} m={dk} />)}
      {[0.06, s[1] - 0.06].map((y) => <Box key={y} p={[0, y, s[2] / 2 + 0.012]} s={[s[0], 0.08, 0.02]} m={dk} />)}
      {txt && <mesh position={[0, s[1] / 2, s[2] / 2 + 0.024]}><planeGeometry args={[s[0] * 0.7, s[1] * 0.35]} /><meshStandardMaterial transparent map={ct('crate' + txt, 256, 128, (g) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 256, 128); g.fillStyle = 'rgba(20,20,20,0.82)'; g.font = '900 44px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 64); })} roughness={0.8} /></mesh>}
    </group>
  );
};
// a vent stack: a steel pipe through the snow, a conical rain cap on three legs, guy wires, frost
export const Stack: React.FC<{ p: V3; h: number; t: number; steam?: number; cam: V3; seed?: number }> = ({ p, h, t, steam = 1, cam, seed = 0 }) => {
  const m = paintM('#5A5E62', 1, 2, 0.5);
  return (
    <group position={p}>
      <Cyl p={[0, h / 2, 0]} r0={0.32} r1={0.28} h={h} m={m} seg={24} />
      {[0.4, h - 0.5].map((y) => <mesh key={y} material={steelM()} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.31, 0.03, 6, 24]} /></mesh>)}
      {[0, 2.09, 4.19].map((a) => <Box key={a} p={[Math.cos(a) * 0.22, h + 0.12, Math.sin(a) * 0.22]} s={[0.03, 0.26, 0.03]} m={steelM()} />)}
      <mesh material={m} position={[0, h + 0.32, 0]} castShadow><coneGeometry args={[0.55, 0.3, 24]} /></mesh>
      <mesh material={snowM(1)} position={[0, h + 0.38, 0]}><coneGeometry args={[0.42, 0.2, 24]} /></mesh>
      {/* the drift banked round its foot */}
      <mesh material={snowM(2)} position={[0, 0, 0]} scale={[1.6, 0.55, 1.2]} receiveShadow castShadow><sphereGeometry args={[0.9, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {steam > 0 && Array.from({ length: 7 }, (_, i) => {
        const u = ((t * 0.32 + i / 7 + seed * 0.13) % 1), y = h + 0.5 + u * 3.2, x = u * 1.4 + Math.sin(i * 2 + t) * 0.15;
        return <Glow key={i} p={[x, y, Math.sin(i * 1.3) * 0.2]} s={0.9 + u * 2.2} col="#E8E4F4" o={0.22 * (1 - u) * steam} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />;
      })}
    </group>
  );
};
// a lattice radio mast with red bands and a beacon on top, guyed
export const Mast: React.FC<{ p: V3; h: number; t: number; cam: V3 }> = ({ p, h, t, cam }) => {
  const red = paintM('#B8322A', 1, 1, 0.3), wht = paintM('#E8E8E4', 1, 1, 0.3);
  const n = Math.round(h / 1.5);
  return (
    <group position={p}>
      {[0, 2.09, 4.19].map((a) => <mesh key={a} material={steelM()} position={[Math.cos(a) * 0.25, h / 2, Math.sin(a) * 0.25]} castShadow><cylinderGeometry args={[0.025, 0.025, h, 6]} /></mesh>)}
      {Array.from({ length: n }, (_, i) => <mesh key={i} material={i % 2 ? red : wht} position={[0, (i + 0.5) * (h / n), 0]}><cylinderGeometry args={[0.27, 0.27, 0.05, 3]} /></mesh>)}
      {Array.from({ length: n * 3 }, (_, i) => { const a = (i % 3) * 2.09, y = Math.floor(i / 3) * (h / n); return <mesh key={'x' + i} material={steelM()} position={[Math.cos(a + 1.05) * 0.13, y + h / n / 2, Math.sin(a + 1.05) * 0.13]} rotation={[0, -a, 0.7]}><boxGeometry args={[0.012, h / n * 1.3, 0.012]} /></mesh>; })}
      {[0, 2.09, 4.19].map((a) => { const L = Math.hypot(h * 0.85, h * 0.55); return <mesh key={'g' + a} material={cableM()} position={[Math.cos(a) * h * 0.275, h * 0.425, Math.sin(a) * h * 0.275]} rotation={[0, -a, Math.atan2(h * 0.55, h * 0.85)]}><cylinderGeometry args={[0.006, 0.006, L, 4]} /></mesh>; })}
      <mesh position={[0, h + 0.1, 0]}><sphereGeometry args={[0.1, 12, 8]} /><meshStandardMaterial color="#FF3020" emissive="#FF2010" emissiveIntensity={Math.sin(t * 3) > 0 ? 8 : 0.5} toneMapped={false} /></mesh>
      {Math.sin(t * 3) > 0 && <Glow p={[0, h + 0.1, 0]} s={2.2} col="#FF4020" o={0.7} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />}
    </group>
  );
};
// falling snow or frost: deterministic flakes in a box, each a tiny glow
export const Flakes: React.FC<{ c: V3; r: V3; n: number; t: number; cam: V3; fall?: number; wind?: V3; s?: number; col?: string; o?: number }> = ({ c, r, n, t, cam, fall = 1.2, wind = [0, 0, 0], s = 0.035, col = '#FFFFFF', o = 0.85 }) => {
  const g = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const pts = Array.from({ length: n }, (_, i) => {
    const h = 2 * r[1];
    const y0 = rnd(i * 3 + 1) * h, y = (((y0 - t * fall * (0.7 + 0.6 * rnd(i))) % h) + h) % h - r[1];
    const k = (r[1] - y) / Math.max(fall, 0.01);
    const x = (rnd(i * 3 + 2) * 2 - 1) * r[0] + wind[0] * (y0 / h) + 0.08 * Math.sin(t * 1.7 + i), z = (rnd(i * 3 + 3) * 2 - 1) * r[2] + wind[2] * (y0 / h) + 0.08 * Math.cos(t * 1.3 + i);
    return [c[0] + ((x + wind[0] * k * 0.1) % (r[0] * 2)), c[1] + y, c[2] + z] as V3;
  });
  const m = gm('flake', glowTex(), col, o);
  return <group>{pts.map((p, i) => { const yaw = Math.atan2(cam[0] - p[0], cam[2] - p[2]); const sz = s * (0.6 + rnd(i * 7) * 0.9); return <mesh key={i} geometry={g} material={m} position={p} rotation={[0, yaw, 0]} scale={[sz, sz, sz]} renderOrder={7} />; })}</group>;
};

// a half-round roof band: centre x cx, springing at baseY, radius r (or an ellipse with rh), running z0 -> z1; uv in metres
export const archBandGeo = (cx: number, baseY: number, r: number, z0: number, z1: number, rh = r, seg = 40, zs = 1) => {
  const nz = Math.max(1, Math.round(Math.abs(z1 - z0) / zs)), pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI, z = z0 + (z1 - z0) * (j / nz);
    pos.push(cx + Math.cos(a) * r, baseY + Math.sin(a) * rh, z); uv.push((a * (r + rh)) / 2, z);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
