// DRESSING KIT (v2 look, owner 20 Dec 2026: "more detail in the surroundings, better shapes, better colours").
// Set dressing that turns a box room into a lived-in place: patterned wallpaper, skirting and cornice mouldings, folded curtains,
// cast-iron radiators, wall shelves with books, bottles and jars, potted plants, a mantel clock, a mirror, a coat stand,
// a telephone, a typewriter, stacks of books. Every piece is deterministic (no Math.random) and built from bevelled boxes,
// lathe shapes and folded cloth, so it catches light on its edges.
import React from 'react';
import * as THREE from 'three';
import { V3, rnd } from './cues';
import { ct } from './tex2';
import { tm } from './tex3';
import { Box, Cyl, woodM } from './icekit';

const PI = Math.PI;
const G = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, make: () => THREE.BufferGeometry) => { let g = G.get(k); if (!g) { g = make(); G.set(k, g); } return g; };

// ---------------------------------------------------------------- surfaces
// wallpaper: 'damask' (a printed motif in rows), 'stripe' (regency stripes), 'diamond' (a lattice); the paper is lit, so the
// pattern is kept gentle (it must sit behind the cast, never fight them)
export const wallpaperM = (base: string, ink: string, kind: 'damask' | 'stripe' | 'diamond', rep: [number, number] = [4, 2]) =>
  tm('wp' + kind + base + ink + rep, ct('wp' + kind + base + ink, 512, 512, (g, r) => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    g.fillStyle = ink; g.strokeStyle = ink;
    if (kind === 'stripe') {
      for (let x = 0; x < 512; x += 128) { g.globalAlpha = 0.55; g.fillRect(x + 8, 0, 36, 512); g.globalAlpha = 0.35; g.fillRect(x + 56, 0, 6, 512); g.fillRect(x + 70, 0, 6, 512); }
    } else if (kind === 'diamond') {
      g.globalAlpha = 0.45; g.lineWidth = 4;
      for (let i = -512; i < 1024; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 512, 512); g.stroke(); g.beginPath(); g.moveTo(i + 512, 0); g.lineTo(i, 512); g.stroke(); }
      g.globalAlpha = 0.6; for (let x = 0; x < 512; x += 128) for (let y = 0; y < 512; y += 128) { g.beginPath(); g.arc(x + 64, y + 64, 9, 0, 7); g.fill(); }
    } else {
      g.globalAlpha = 0.42;
      const motif = (cx: number, cy: number) => {
        g.beginPath(); g.ellipse(cx, cy, 22, 46, 0, 0, 7); g.fill();
        for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 30, cy + 10, 12, 26, s * 0.6, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx, cy + 46); g.quadraticCurveTo(cx + s * 40, cy + 70, cx + s * 18, cy + 96); g.lineWidth = 5; g.stroke(); }
        g.beginPath(); g.arc(cx, cy - 56, 9, 0, 7); g.fill();
      };
      for (let y = 0; y < 512 + 128; y += 256) for (let x = 0; x <= 512; x += 256) { motif(x, y + 64); motif(x + 128, y + 192); }
    }
    // paper grain and a little age
    g.globalAlpha = 1;
    for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.035)'; g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3); }
  }), { rough: 0.85, rep, bump: 0.25 });

// ---------------------------------------------------------------- mouldings
// a run of skirting board along a wall (dir 'x': the wall runs along x at depth z; 'z': along z at x), with a rounded top bead
export const Skirting: React.FC<{ a: V3; len: number; dir: 'x' | 'z'; face: 1 | -1; h?: number; col?: string }> = ({ a, len, dir, face, h = 0.16, col = '#3A2416' }) => {
  const s = (w: number, hh: number, d: number): V3 => (dir === 'x' ? [len, hh, d] : [d, hh, len]);
  const o = (y: number, d: number): V3 => (dir === 'x' ? [a[0], a[1] + y, a[2] + face * d] : [a[0] + face * d, a[1] + y, a[2]]);
  return <group>
    <Box p={o(h / 2, 0.012)} s={s(len, h, 0.024)} m={woodM(col)} />
    <Box p={o(h + 0.012, 0.02)} s={s(len, 0.026, 0.04)} m={woodM(col)} />
  </group>;
};
// a cornice where the wall meets the ceiling: three stepped profiles
export const Cornice: React.FC<{ a: V3; len: number; dir: 'x' | 'z'; face: 1 | -1; col?: string }> = ({ a, len, dir, face, col = '#E8DCC4' }) => {
  const m = tm('cornice' + col, null, { color: col, rough: 0.7 });
  const s = (hh: number, d: number): V3 => (dir === 'x' ? [len, hh, d] : [d, hh, len]);
  const o = (y: number, d: number): V3 => (dir === 'x' ? [a[0], a[1] + y, a[2] + face * d] : [a[0] + face * d, a[1] + y, a[2]]);
  return <group>
    <Box p={o(-0.05, 0.03)} s={s(0.1, 0.06)} m={m} />
    <Box p={o(-0.13, 0.018)} s={s(0.06, 0.036)} m={m} />
    <Box p={o(-0.19, 0.01)} s={s(0.03, 0.02)} m={m} />
  </group>;
};
// a dado rail: a single moulding at hip height
export const Rail: React.FC<{ a: V3; len: number; dir: 'x' | 'z'; face: 1 | -1; col?: string }> = ({ a, len, dir, face, col = '#3A2416' }) => (
  <Box p={dir === 'x' ? [a[0], a[1], a[2] + face * 0.02] : [a[0] + face * 0.02, a[1], a[2]]} s={dir === 'x' ? [len, 0.05, 0.04] : [0.04, 0.05, len]} m={woodM(col)} />
);

// ---------------------------------------------------------------- cloth
// a pair of heavy curtains drawn to the sides of a window, gathered in deep folds, on a brass pole (local: the window centre,
// the wall plane is z = 0, the room is +z)
const drapeGeo = (w: number, h: number, folds: number) => geo('drape' + w + h + folds, () => {
  const g = new THREE.PlaneGeometry(w, h, 48, 8); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const u = (x / w + 0.5) * folds * 2 * PI; const flare = 1 + 0.35 * (0.5 - y / h); p.setZ(i, 0.045 * Math.sin(u) * flare + 0.012 * Math.sin(u * 2.3)); }
  g.computeVertexNormals(); return g;
});
export const Curtains: React.FC<{ p: V3; ry?: number; w: number; h: number; col: string; drop?: number; cw?: number }> = ({ p, ry = 0, w, h, col, drop, cw: cw0 }) => {
  const H = drop ?? h + 0.5, cw = cw0 ?? Math.max(0.35, w * 0.32);
  const m = tm('velvet' + col, ct('velvet', 128, 256, (g, r) => { g.fillStyle = '#E8E8E8'; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.05 * r()})`; g.fillRect(r() * 128, r() * 256, 1, 4 + r() * 8); } }), { color: col, rough: 0.95, side: THREE.DoubleSide, bump: 0.3 });
  const top = h / 2 + 0.22;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Cyl p={[0, top, 0.1]} r0={0.018} h={w + cw * 2 + 0.3} m={tm('cpole', null, { color: '#C8A04A', rough: 0.3, metal: 0.85 })} rot={[0, 0, PI / 2]} />
      {[-1, 1].map((s) => <group key={s}>
        <Cyl p={[s * (w / 2 + cw + 0.17), top, 0.1]} r0={0.035} h={0.06} m={tm('cpole', null, { color: '#C8A04A', rough: 0.3, metal: 0.85 })} rot={[0, 0, PI / 2]} />
        <mesh geometry={drapeGeo(cw, H, 5)} material={m} position={[s * (w / 2 + cw / 2 - 0.04), top - H / 2 - 0.02, 0.1]} castShadow receiveShadow />
        {/* the tie-back */}
        <Box p={[s * (w / 2 + cw / 2 - 0.04), top - H * 0.62, 0.16]} s={[cw * 0.9, 0.05, 0.03]} m={tm('tieback', null, { color: '#C8A04A', rough: 0.5, metal: 0.4 })} />
      </group>)}
      {/* a short pelmet over the top */}
      <Box p={[0, top + 0.08, 0.12]} s={[w + cw * 2 + 0.2, 0.2, 0.05]} m={m} />
    </group>
  );
};

// ---------------------------------------------------------------- furniture and fittings
// a cast-iron radiator under a window (local: centre at the floor against the wall, faces +z)
export const Radiator: React.FC<{ p: V3; ry?: number; n?: number; col?: string }> = ({ p, ry = 0, n = 12, col = '#D8D2C4' }) => {
  const m = tm('radiator' + col, null, { color: col, rough: 0.45, metal: 0.3 });
  const w = n * 0.07;
  return <group position={p} rotation={[0, ry, 0]}>
    {Array.from({ length: n }, (_, i) => <Box key={i} p={[-w / 2 + 0.035 + i * 0.07, 0.42, 0.1]} s={[0.05, 0.6, 0.12]} m={m} />)}
    <Cyl p={[0, 0.16, 0.1]} r0={0.022} h={w} m={m} rot={[0, 0, PI / 2]} /><Cyl p={[0, 0.7, 0.1]} r0={0.022} h={w} m={m} rot={[0, 0, PI / 2]} />
    {[-1, 1].map((s) => <Cyl key={s} p={[s * (w / 2 - 0.02), 0.06, 0.1]} r0={0.02} h={0.12} m={m} />)}
    <Cyl p={[-w / 2 - 0.04, 0.16, 0.1]} r0={0.03} h={0.06} m={tm('radvalve', null, { color: '#C8A04A', rough: 0.3, metal: 0.85 })} rot={[0, 0, PI / 2]} />
  </group>;
};
// a row of books on a shelf: spines of varied height, colour and thickness; the last one leans
const SPINES = ['#7A2A22', '#2A3A5A', '#3A5A3A', '#8A6A3A', '#5A2A4A', '#2A4A4A', '#9A4A2A', '#4A4A5A', '#6A5A2A'];
export const Books: React.FC<{ p: V3; ry?: number; len: number; seed: number; h?: number }> = ({ p, ry = 0, len, seed, h = 0.26 }) => {
  const out: React.ReactNode[] = []; let x = -len / 2, i = 0;
  while (x < len / 2 - 0.05) {
    const th = 0.025 + rnd(seed + i * 3.1) * 0.035, hh = h * (0.72 + rnd(seed + i * 5.3) * 0.28), d = 0.15 + rnd(seed + i) * 0.05;
    const col = SPINES[Math.floor(rnd(seed + i * 7.7) * SPINES.length)];
    const last = x + th > len / 2 - 0.09;
    out.push(<Box key={i} p={[x + th / 2 + (last ? 0.03 : 0), hh / 2, 0]} s={[th, hh, d]} r={[0, 0, last ? -0.32 : 0]} m={tm('bk' + col, ct('spine', 64, 256, (g) => { g.fillStyle = '#EEE'; g.fillRect(0, 0, 64, 256); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 30, 64, 8); g.fillRect(0, 210, 64, 8); g.fillStyle = 'rgba(255,220,120,0.8)'; g.fillRect(14, 60, 36, 10); g.fillRect(14, 180, 36, 6); }), { color: col, rough: 0.7, bump: 0.2 })} />);
    x += th + 0.002; i++;
  }
  return <group position={p} rotation={[0, ry, 0]}>{out}</group>;
};
// a bottle or jar by lathe (kind: wine bottle, squat jar, tall decanter); glass tinted
const latheGeo = (kind: string) => geo('lathe' + kind, () => {
  const P: [number, number][] = kind === 'bottle' ? [[0, 0], [0.035, 0], [0.037, 0.01], [0.037, 0.17], [0.03, 0.21], [0.012, 0.25], [0.012, 0.3], [0.015, 0.31], [0, 0.31]]
    : kind === 'decanter' ? [[0, 0], [0.06, 0], [0.075, 0.05], [0.07, 0.12], [0.03, 0.18], [0.016, 0.23], [0.025, 0.25], [0, 0.25]]
      : [[0, 0], [0.045, 0], [0.05, 0.02], [0.05, 0.1], [0.04, 0.115], [0.042, 0.13], [0, 0.13]];
  return new THREE.LatheGeometry(P.map(([a, b]) => new THREE.Vector2(a, b)), 24);
});
export const Bottle: React.FC<{ p: V3; kind?: 'bottle' | 'jar' | 'decanter'; col?: string; s?: number }> = ({ p, kind = 'bottle', col = '#3A6A3A', s = 1 }) => (
  <mesh position={p} scale={s} geometry={latheGeo(kind)} castShadow material={tm('glassB' + col, null, { color: col, rough: 0.08, metal: 0.1, transparent: true, opacity: 0.82 })} />
);
// a wall shelf on two brackets, dressed with books and glass
export const WallShelf: React.FC<{ p: V3; ry?: number; w?: number; seed: number; col?: string }> = ({ p, ry = 0, w = 1.0, seed, col = '#4A2E1C' }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0, 0.12]} s={[w, 0.03, 0.24]} m={woodM(col)} />
    {[-1, 1].map((s) => <Box key={s} p={[s * (w / 2 - 0.08), -0.08, 0.06]} s={[0.025, 0.16, 0.12]} m={woodM(col)} />)}
    <Books p={[-w * 0.2, 0.015, 0.12]} len={w * 0.55} seed={seed} h={0.22} />
    <Bottle p={[w * 0.18, 0.015, 0.12]} col="#5A3A1A" />
    <Bottle p={[w * 0.3, 0.015, 0.1]} kind="jar" col="#A8C8C0" />
    <Bottle p={[w * 0.4, 0.015, 0.14]} col="#2A4A2A" s={0.85} />
  </group>
);
// a potted plant: a terracotta pot, a dark soil disc and a fan of leaves (each a curved, pointed blade)
const leafGeo = geo('leafBlade', () => {
  const g = new THREE.PlaneGeometry(0.09, 0.42, 4, 10); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + 0.21; const v = y / 0.42; p.setX(i, x * Math.sin(Math.min(1, v * 1.15) * PI) * 1.1); p.setY(i, y); p.setZ(i, 0.14 * v * v + Math.abs(x) * 0.4); }
  g.computeVertexNormals(); return g;
});
export const Plant: React.FC<{ p: V3; s?: number; seed?: number; pot?: string; leaf?: string }> = ({ p, s = 1, seed = 1, pot = '#B05A34', leaf = '#3E7A3A' }) => {
  const lm = tm('leaf' + leaf, null, { color: leaf, rough: 0.55, side: THREE.DoubleSide });
  const lm2 = tm('leaf' + leaf + 'd', null, { color: new THREE.Color(leaf).multiplyScalar(0.72).getStyle(), rough: 0.55, side: THREE.DoubleSide });
  return <group position={p} scale={s}>
    <Cyl p={[0, 0.13, 0]} r0={0.11} r1={0.15} h={0.26} m={tm('pot' + pot, null, { color: pot, rough: 0.85 })} seg={24} />
    <Cyl p={[0, 0.27, 0]} r0={0.16} h={0.03} m={tm('pot' + pot, null, { color: pot, rough: 0.85 })} seg={24} />
    <Cyl p={[0, 0.275, 0]} r0={0.14} h={0.01} m={tm('soil', null, { color: '#2A1E14', rough: 1 })} />
    {Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * PI * 2 + rnd(seed + i) * 0.5, tilt = 0.25 + rnd(seed + i * 2.7) * 0.75, sc = 0.7 + rnd(seed + i * 4.1) * 0.6;
      return <group key={i} position={[0, 0.28, 0]} rotation={[0, a, 0]}><mesh geometry={leafGeo} material={i % 3 ? lm : lm2} rotation={[tilt, 0, 0]} scale={sc} castShadow /></group>;
    })}
  </group>;
};
// a mantel or wall clock: a wooden case, a cream dial with hour marks and hands
export const Clock: React.FC<{ p: V3; ry?: number; r?: number; hh?: number }> = ({ p, ry = 0, r = 0.12, hh = 10.2 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cyl p={[0, 0, 0]} r0={r * 1.18} h={0.06} m={woodM('#4A2A18')} rot={[PI / 2, 0, 0]} seg={32} />
    <mesh position={[0, 0, 0.031]}><circleGeometry args={[r, 40]} /><meshStandardMaterial roughness={0.6} map={ct('dial', 256, 256, (g) => { g.fillStyle = '#F4ECD8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#2A2018'; g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; g.lineWidth = i % 3 ? 3 : 7; g.beginPath(); g.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.lineTo(128 + Math.sin(a) * 84, 128 - Math.cos(a) * 84); g.stroke(); } })} /></mesh>
    <Box p={[Math.sin((hh / 12) * PI * 2) * r * 0.25, Math.cos((hh / 12) * PI * 2) * r * 0.25, 0.04]} s={[0.012, r * 0.55, 0.004]} r={[0, 0, -(hh / 12) * PI * 2]} m={tm('hand', null, { color: '#1A1410', rough: 0.4 })} />
    <Box p={[Math.sin((hh % 1) * PI * 2) * r * 0.38, Math.cos((hh % 1) * PI * 2) * r * 0.38, 0.042]} s={[0.008, r * 0.8, 0.004]} r={[0, 0, -(hh % 1) * PI * 2]} m={tm('hand', null, { color: '#1A1410', rough: 0.4 })} />
  </group>
);
// a mirror in a gilt frame (it reflects only a soft grey-blue sheen: a cheap trick that reads as glass)
export const Mirror: React.FC<{ p: V3; ry?: number; w: number; h: number; frame?: string }> = ({ p, ry = 0, w, h, frame = '#B8902E' }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0, 0]} s={[w + 0.1, h + 0.1, 0.04]} m={tm('gilt' + frame, null, { color: frame, rough: 0.35, metal: 0.8 })} />
    <mesh position={[0, 0, 0.022]}><planeGeometry args={[w, h]} /><meshStandardMaterial color="#8A98A8" roughness={0.05} metalness={0.9} /></mesh>
  </group>
);
// a bentwood coat stand with a hat and a coat
export const CoatStand: React.FC<{ p: V3; coat?: string; hat?: string }> = ({ p, coat = '#3A3A44', hat = '#2A2420' }) => (
  <group position={p}>
    <Cyl p={[0, 0.9, 0]} r0={0.025} h={1.8} m={woodM('#3A2416')} />
    {[0, 1, 2, 3].map((i) => <Box key={i} p={[Math.cos(i * PI / 2) * 0.2, 0.04, Math.sin(i * PI / 2) * 0.2]} s={[0.42, 0.03, 0.03]} r={[0, i * PI / 2, 0]} m={woodM('#3A2416')} />)}
    {[0, 1, 2, 3].map((i) => <Box key={'h' + i} p={[Math.cos(i * PI / 2 + 0.4) * 0.1, 1.72, Math.sin(i * PI / 2 + 0.4) * 0.1]} s={[0.18, 0.025, 0.025]} r={[0, -(i * PI / 2 + 0.4), 0.5]} m={woodM('#3A2416')} />)}
    <Box p={[0.06, 1.3, 0.08]} s={[0.36, 0.75, 0.14]} r={[0.05, 0.3, 0.04]} m={tm('coat' + coat, null, { color: coat, rough: 0.95 })} />
    <group position={[-0.08, 1.82, 0.02]}>
      <Cyl p={[0, 0, 0]} r0={0.17} h={0.015} m={tm('hat' + hat, null, { color: hat, rough: 0.8 })} />
      <Cyl p={[0, 0.07, 0]} r0={0.09} r1={0.1} h={0.13} m={tm('hat' + hat, null, { color: hat, rough: 0.8 })} />
    </group>
  </group>
);
// a black candlestick telephone of the 1940s
export const Phone: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => {
  const m = tm('bakelite', null, { color: '#141414', rough: 0.25, metal: 0.1 });
  return <group position={p} rotation={[0, ry, 0]}>
    <Cyl p={[0, 0.015, 0]} r0={0.06} r1={0.07} h={0.03} m={m} />
    <Cyl p={[0, 0.14, 0]} r0={0.014} h={0.24} m={m} />
    <Cyl p={[0, 0.27, 0.02]} r0={0.032} r1={0.024} h={0.05} m={m} rot={[PI / 2.6, 0, 0]} />
    <Cyl p={[0.07, 0.17, 0]} r0={0.014} h={0.1} m={m} />
    <Box p={[0.07, 0.11, 0]} s={[0.012, 0.03, 0.012]} m={tm('cbrass', null, { color: '#C8A04A', rough: 0.3, metal: 0.85 })} />
  </group>;
};
// a desk typewriter: a body, the keys in rows, the platen with a sheet
export const Typewriter: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => {
  const m = tm('typeM', null, { color: '#1E1E20', rough: 0.35, metal: 0.4 });
  return <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.05, 0]} s={[0.34, 0.1, 0.3]} m={m} />
    <Box p={[0, 0.12, -0.08]} s={[0.36, 0.06, 0.1]} m={m} />
    <Cyl p={[0, 0.17, -0.1]} r0={0.025} h={0.4} m={tm('platen', null, { color: '#0A0A0A', rough: 0.6 })} rot={[0, 0, PI / 2]} />
    <mesh position={[0, 0.27, -0.12]} rotation={[-0.25, 0, 0]}><planeGeometry args={[0.2, 0.22]} /><meshStandardMaterial color="#F2ECDC" roughness={0.9} side={THREE.DoubleSide} /></mesh>
    {[0, 1, 2].map((rw) => Array.from({ length: 9 }, (_, k) => <Cyl key={rw + '_' + k} p={[-0.13 + k * 0.032 + rw * 0.01, 0.105 + rw * 0.012, 0.11 - rw * 0.035]} r0={0.011} h={0.008} m={tm('key', null, { color: '#E8E2D0', rough: 0.4 })} />))}
  </group>;
};
// a stack of closed books lying flat
export const BookPile: React.FC<{ p: V3; n: number; seed: number; ry?: number }> = ({ p, n, seed, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>{Array.from({ length: n }, (_, i) => {
    const w = 0.2 + rnd(seed + i) * 0.06, d = 0.14 + rnd(seed + i * 2) * 0.04, h = 0.03 + rnd(seed + i * 3) * 0.02;
    return <Box key={i} p={[0.01 * Math.sin(i * 2), i * 0.045 + h / 2, 0.01 * Math.cos(i * 3)]} s={[w, h, d]} r={[0, 0.25 * Math.sin(i * 1.7 + seed), 0]} m={tm('bp' + (i % 4), null, { color: SPINES[(i + seed) % SPINES.length], rough: 0.7 })} />;
  })}</group>
);
// an exposed pipe run along a wall (workshop, corridor service runs)
export const Pipe: React.FC<{ a: V3; len: number; dir: 'x' | 'z'; r?: number; col?: string }> = ({ a, len, dir, r = 0.03, col = '#4A4440' }) => (
  <group>
    <Cyl p={a} r0={r} h={len} m={tm('pipe' + col, null, { color: col, rough: 0.5, metal: 0.6 })} rot={dir === 'x' ? [0, 0, PI / 2] : [PI / 2, 0, 0]} />
    {Array.from({ length: Math.floor(len / 0.9) }, (_, i) => { const u = -len / 2 + 0.45 + i * 0.9; return <Cyl key={i} p={dir === 'x' ? [a[0] + u, a[1], a[2]] : [a[0], a[1], a[2] + u]} r0={r * 1.35} h={0.04} m={tm('pipe' + col, null, { color: col, rough: 0.5, metal: 0.6 })} rot={dir === 'x' ? [0, 0, PI / 2] : [PI / 2, 0, 0]} />; })}
  </group>
);
// a stack of paper reams in brown wrapping
export const Reams: React.FC<{ p: V3; n: number; ry?: number }> = ({ p, n, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>{Array.from({ length: n }, (_, i) => <group key={i}>
    <Box p={[0.01 * Math.sin(i * 2.3), 0.03 + i * 0.062, 0.01 * Math.cos(i * 1.3)]} s={[0.3, 0.06, 0.22]} m={tm('ream', null, { color: '#B08A5A', rough: 0.95 })} r={[0, 0.08 * Math.sin(i * 3.1), 0]} />
    <Box p={[0.01 * Math.sin(i * 2.3), 0.03 + i * 0.062, 0.01 * Math.cos(i * 1.3)]} s={[0.06, 0.062, 0.222]} m={tm('reamBand', null, { color: '#E8E0D0', rough: 0.9 })} r={[0, 0.08 * Math.sin(i * 3.1), 0]} />
  </group>)}</group>
);
// an ink tin and a bucket (print shop clutter)
export const Tin: React.FC<{ p: V3; col?: string; r?: number; h?: number }> = ({ p, col = '#2A2A30', r = 0.07, h = 0.12 }) => (
  <group position={p}><Cyl p={[0, h / 2, 0]} r0={r} h={h} m={tm('tin' + col, null, { color: col, rough: 0.4, metal: 0.6 })} /><Cyl p={[0, h + 0.004, 0]} r0={r * 1.02} h={0.01} m={tm('tinlid', null, { color: '#8A8478', rough: 0.35, metal: 0.8 })} /></group>
);
