// Three places outside ordinary space.
//   cut    the glacier in section (S20, S22): a cliff of firn and blue ice cut open, the tunnel a hole in it with the
//          street's huts and bulbs inside; the layers sag into the hole and squeeze it shut (references: firn-core strata
//          photos; the Camp Century trench-closure measurements in Clark 1965 / Abele; the cut-and-cover trench drawings)
//   radar  the ice sheet made of glass (S24): the camp's grid glowing 100 ft down, the radar's internal layers above it
//          (references: NASA Operation IceBridge 2010 radar image of Camp Century; the camp plan of 1960)
//   cave   the crushed tunnel today (S25): ribs flattened, drums and debris frozen into the ice, one thin crack of light
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, CUT, RADAR, CAVE, SEC, shotNo, clamp, cutOf, smooth, rnd } from './cues';
import type { Fx } from './fx';
import { tm, gm } from './tex3';
import { ct } from './tex2';
import { liveTex } from './draw';
import { snowM, iceM, corrM, hutM, boardsM, steelM, woodM, cableM, Box, Cyl, Glow, Flakes, Drum, Stack } from './icekit';

// ================================================================ the section
// how far the ice has closed in (0 open, 1 nearly shut): a little already in S20, then the squeeze in S22
const squeezeAt = (t: number) => (shotNo(t) === 22 ? 0.12 + 0.83 * smooth(clamp((t - T.weight) / (T.shut + 0.5 - T.weight))) : 0.1);
// the tunnel's outline at squeeze k, counter-clockwise from the floor's left end (local x, y; floor at SEC.floor)
const profile = (k: number): [number, number][] => {
  const yf = SEC.floor + 0.6 * k, hw = (SEC.w / 2) * (1 - 0.52 * k), yw = yf + SEC.wallH * (1 - 0.62 * k), rv = SEC.r * (1 - 0.66 * k), bow = 0.12 * k;
  const pts: [number, number][] = [[-hw, yf], [hw, yf]];
  for (let i = 1; i <= 6; i++) { const u = i / 6; pts.push([hw - bow * Math.sin(u * Math.PI), yf + (yw - yf) * u]); }
  for (let i = 1; i < 24; i++) { const a = (i / 24) * Math.PI; pts.push([Math.cos(a) * hw, yw + Math.sin(a) * rv * (1 - 0.15 * k * Math.sin(a * 2) ** 2)]); }
  for (let i = 0; i < 6; i++) { const u = 1 - i / 6; pts.push([-hw + bow * Math.sin(u * Math.PI), yf + (yw - yf) * u]); }
  return pts;
};
// the strata: layers of firn and blue ice, each sagging toward the tunnel by k
const strataTex = (q: number) => liveTex('strata' + q, 1024, 512, (g) => {
  const k = q / 12, W = 1024, H = 512, sx = W / 120, sy = H / 60;   // canvas px per metre; x -60..60, y 0..-60
  const grad = g.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, '#F2F4FA'); grad.addColorStop(0.06, '#D6E2F2'); grad.addColorStop(0.3, '#8EB4E2'); grad.addColorStop(0.65, '#4A82CC'); grad.addColorStop(1, '#1E4A9A');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // the layers sag toward the hole, more the closer they are to it
  const sag = (x: number, d: number) => k * 2.4 * Math.exp(-(x * x) / (26 + 30 * k)) * Math.exp(-Math.abs(d + 7) / 7) * (d > -7 ? -1 : 0.5);
  for (let i = 0; i < 40; i++) {
    const d = -0.8 - i * 1.45 - 0.35 * Math.sin(i * 2.3), th = 0.18 + 0.5 * rnd(i * 5), dark = i % 3 === 1;
    g.beginPath();
    for (let px = 0; px <= W; px += 6) { const x = px / sx - 60, y = d + sag(x, d) + 0.18 * Math.sin(x * 0.27 + i); g.lineTo(px, -y * sy); }
    g.strokeStyle = dark ? `rgba(20,44,100,${0.35 + 0.25 * rnd(i)})` : `rgba(240,248,255,${0.45 + 0.3 * rnd(i + 9)})`; g.lineWidth = th * sy; g.stroke();
    if (i % 4 === 0) { g.strokeStyle = 'rgba(70,60,70,0.35)'; g.lineWidth = 0.08 * sy; g.stroke(); }   // a dust layer: a dark summer
  }
  for (let i = 0; i < 900; i++) { const x = rnd(i * 3 + 1) * W, y = rnd(i * 3 + 2) * H; g.fillStyle = `rgba(255,255,255,${0.2 + 0.4 * rnd(i)})`; g.beginPath(); g.arc(x, y, 0.6 + 1.6 * rnd(i * 7), 0, 7); g.fill(); }
  // the squeeze: white fracture lines radiating from the hole's edge
  if (k > 0.15) { g.strokeStyle = `rgba(250,252,255,${0.8 * k})`; g.lineWidth = 1.6; for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2 + rnd(i) * 0.2, r0 = 4.2 + 0.6 * rnd(i); let x = Math.cos(a) * r0, y = -6 + Math.sin(a) * r0 * 0.9; g.beginPath(); g.moveTo((60 + x) * sx, -y * sy); for (let j = 0; j < 5; j++) { x += Math.cos(a + (rnd(i * 7 + j) - 0.5)) * (0.5 + 0.8 * k); y += Math.sin(a + (rnd(i * 5 + j) - 0.5)) * (0.5 + 0.8 * k); g.lineTo((60 + x) * sx, -y * sy); } g.stroke(); } }
});
const Face: React.FC<{ k: number }> = ({ k }) => {
  const q = Math.round(k * 12);
  const geo = useMemo(() => {
    const sh = new THREE.Shape([new THREE.Vector2(-60, -60), new THREE.Vector2(60, -60), new THREE.Vector2(60, 0), new THREE.Vector2(-60, 0)]);
    sh.holes.push(new THREE.Path(profile(q / 12).map(([x, y]) => new THREE.Vector2(x, y))));
    const g = new THREE.ShapeGeometry(sh, 24);
    const uv = g.attributes.uv as THREE.BufferAttribute, p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + 60) / 120, -p.getY(i) / 60);
    return g;
  }, [q]);
  const tex = strataTex(q);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial map={tex} bumpMap={tex} bumpScale={1.2} roughness={0.35} emissive="#1E4AA8" emissiveIntensity={0.3} /></mesh>;
};
// the tunnel inside: the profile lofted 40 m back, corrugated steel, a plank floor, huts and bulbs, squeezing with k
const Tunnel: React.FC<{ k: number; cam: V3 }> = ({ k, cam }) => {
  const q = Math.round(k * 24);
  const geo = useMemo(() => {
    const pr = profile(q / 24).slice(1), N = pr.length, Z = 40, nz = 20, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i < N; i++) { pos.push(pr[i][0], pr[i][1], -(j / nz) * Z); uv.push(i / 4, (j / nz) * Z); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i, b = a + N; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }, [q]);
  const kk = q / 24, yf = SEC.floor + 0.6 * kk, hw = (SEC.w / 2) * (1 - 0.52 * kk), hs = 1 - 0.55 * kk;
  return (
    <group>
      <mesh geometry={geo} material={corrM(1, 1)} receiveShadow />
      <mesh material={boardsM(2, 10)} position={[0, yf + 0.01, -20]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[hw * 2, 40]} /></mesh>
      {/* huts along the left, squashed by the closing ice */}
      {[-3, -11, -19, -27].map((z, i) => <group key={z} position={[-hw + 0.25 + (1.75 * (1 - kk)) , yf, z]} scale={[1 - 0.45 * kk, hs, 1]} rotation={[0, 0, kk * 0.06 * (i % 2 ? 1 : -1)]}>
        <Box p={[0, 1.5, -3]} s={[3.5, 3.0, 6.2]} m={hutM(['#7A8A6A', '#B8A888', '#6A7A8A', '#8A8A6A'][i], 2, 1)} />
        <mesh position={[1.76, 1.5, -1.6]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.8, 0.6]} /><meshStandardMaterial color="#FFD890" emissive="#FFB050" emissiveIntensity={2.2 * (1 - kk * 0.7)} toneMapped={false} /></mesh>
        <mesh position={[1.76, 1.0, -4.0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.9, 2.0]} /><meshStandardMaterial color="#4A3A2A" roughness={0.7} /></mesh>
      </group>)}
      {/* a walkway, drums, bulbs on drops; the lights dimming as it closes */}
      {[-2, -9, -16, -23, -30].map((z) => { const y = yf + SEC.wallH * hs + SEC.r * (1 - 0.66 * kk) * 0.8; return <group key={z} position={[1.2 * (1 - kk), y, z]}>
        <mesh material={cableM()} position={[0, 0.3, 0]}><cylinderGeometry args={[0.01, 0.01, 0.6, 4]} /></mesh>
        <mesh><sphereGeometry args={[0.07, 12, 8]} /><meshStandardMaterial color="#FFE8B0" emissive="#FFC070" emissiveIntensity={6 * (1 - 0.6 * kk)} toneMapped={false} /></mesh>
        <Glow p={[0, 0, 0]} s={1.4} col="#FFB860" o={0.5 * (1 - 0.5 * kk)} cam={[cam[0] - CUT[0] - 1.2 * (1 - kk), cam[1] - y, cam[2] - z]} />
      </group>; })}
      {[-6, -14].map((z, i) => <Drum key={z} p={[hw - 0.5, yf, z]} dent={kk * (i + 1) * 0.5} />)}
    </group>
  );
};
export const cutFx = (t: number): Fx[] => {
  const k = squeezeAt(t);
  return [
    { dir: [0.45, 0.62, 0.65], at: [CUT[0], -8, 0], box: 34, col: '#E8F0FF', i: 1.25, rim: 0, shadow: true },
    { pos: [CUT[0] + 0.8, SEC.floor + 2.6, -1.5], col: '#FFB860', i: 14 * (1 - 0.6 * k), rim: 2 },
    { pos: [CUT[0], -30, 8], col: '#3A80FF', i: 40 },
  ];
};
export const Cut: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const k = squeezeAt(t), lc: V3 = [cam[0] - CUT[0], cam[1] - CUT[1], cam[2] - CUT[2]];
  return (
    <group position={CUT}>
      <Face k={k} />
      <Tunnel k={k} cam={lc} />
      {/* the ice sheet's top: snow back to the horizon, a lip of drift over the cut, the vents of the street below */}
      <mesh material={snowM(30)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -200]} receiveShadow><planeGeometry args={[1200, 400]} /></mesh>
      <mesh material={snowM(10)} position={[0, -0.25, 0.25]} rotation={[0, 0, Math.PI / 2]} receiveShadow><cylinderGeometry args={[0.5, 0.5, 120, 12, 1, false, 0, Math.PI]} /></mesh>
      {[[-1.5, -6], [1.8, -14], [-1.0, -24]].map(([x, z], i) => <Stack key={i} p={[x, 0, z]} h={2.6} t={t} cam={lc} seed={i} />)}
      {/* the block's sides fading into the ice sheet; the bedrock far below in the dark */}
      <mesh position={[0, -60, -40]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[120, 80]} /><meshStandardMaterial color="#2A2A3A" roughness={0.9} /></mesh>
      {/* frost glitter drifting across the face */}
      <Flakes c={[0, -5, 3]} r={[12, 8, 2]} n={90} t={t} cam={lc} fall={0.25} s={0.05} o={0.6} />
    </group>
  );
};

// ================================================================ the radar picture
// the camp's plan: Main Street along z, the side trenches branching off it (local, y = -30)
const GRID: [V3, V3][] = (() => {
  const g: [V3, V3][] = [[[0, -30, 12], [0, -30, -42]]];
  for (let i = 0; i < 21; i++) { const z = 9 - i * 2.4, L = 6 + 6 * rnd(i * 3); g.push([[0, -30, z], [(i % 2 ? 1 : -1) * L, -30, z - (i % 2 ? 0 : 0.6)]]); }
  g.push([[-9, -30, -44], [9, -30, -44]]);
  return g;
})();
export const radarFx = (t: number): Fx[] => [
  { dir: [0.4, 0.8, 0.45], at: [RADAR[0], -10, -14], box: 70, col: '#C8DCFF', i: 1.2, rim: 0, shadow: false },
  { pos: [RADAR[0], -28, -14], col: '#3AE8FF', i: 120, rim: 0 },
];
export const Radar: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const on = clamp((t - cutOf(24) - 0.2) / 0.6), sweep = ((t - cutOf(24)) * 14) % 70 - 35;
  const lineM = gm('radarLine', ct('radarLineTex', 64, 64, (g) => { const q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }), '#4AF0FF', 0.95 * on);
  const lc: V3 = [cam[0] - RADAR[0], cam[1] - RADAR[1], cam[2] - RADAR[2]];
  const tagK = clamp((t - T.hundred + 0.2) / 0.4);
  return (
    <group position={RADAR}>
      {/* the glass ice: a translucent block, its top skin of snow, faint internal layers that the radar sees */}
      <mesh position={[0, -40, -14]}><boxGeometry args={[140, 80, 140]} /><meshPhysicalMaterial color="#5A9AE8" transparent opacity={0.22} roughness={0.15} depthWrite={false} side={THREE.BackSide} /></mesh>
      <mesh material={tm('radarSkin', null, { color: '#DDE8FF', rough: 0.5, transparent: true, opacity: 0.32 })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -14]}><planeGeometry args={[140, 140]} /></mesh>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, -4 - i * 3.2 - (i > 6 ? 6 : 0), -14]} renderOrder={2}><planeGeometry args={[140, 140]} /><meshBasicMaterial color={i % 2 ? '#6AB0FF' : '#9AD0FF'} transparent opacity={0.05 + 0.02 * (i % 3)} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>)}
      {/* the city's grid, glowing: each trench a bar of light, Main Street brightest */}
      {GRID.map(([a, b], i) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), ang = Math.atan2(b[0] - a[0], b[2] - a[2]), w = i === 0 ? 1.6 : 0.9, lit = clamp(on * 1.6 - i * 0.04);
        return <group key={i} position={[(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2]} rotation={[0, ang, 0]}>
          <mesh><boxGeometry args={[w * 0.35, 0.35, L]} /><meshStandardMaterial color="#9AF8FF" emissive="#3AE8FF" emissiveIntensity={3.5 * lit} toneMapped={false} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]} material={lineM} renderOrder={4}><planeGeometry args={[w * 2.6, L + w]} /></mesh>
        </group>; })}
      {/* the sweep: a sheet of light passing along the grid, as the plane's radar passes over */}
      <mesh position={[0, -15, sweep - 14]} renderOrder={5}><planeGeometry args={[80, 34]} /><meshBasicMaterial color="#5AE0FF" transparent opacity={0.08 * on} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></mesh>
      {/* the depth line from the surface to the grid and its tag: 100 FT */}
      <mesh position={[11, -15, 4]}><cylinderGeometry args={[0.07, 0.07, 30, 6]} /><meshStandardMaterial color="#FFE070" emissive="#FFC830" emissiveIntensity={2 * tagK} toneMapped={false} transparent opacity={tagK} /></mesh>
      {[0, -30].map((y) => <mesh key={y} position={[11, y, 4]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.2, 0.45, 24]} /><meshStandardMaterial color="#FFE070" emissive="#FFC830" emissiveIntensity={2 * tagK} toneMapped={false} transparent opacity={tagK} side={THREE.DoubleSide} /></mesh>)}
      <group position={[11, -15, 4]} rotation={[0, Math.atan2(lc[0] - 11, lc[2] - 4), 0]}>
        <mesh position={[1.6, 0, 0]}><planeGeometry args={[5.4, 2.0]} /><meshBasicMaterial transparent opacity={tagK} map={ct('tag100', 512, 192, (g) => { g.fillStyle = 'rgba(10,20,40,0.85)'; g.fillRect(0, 0, 512, 192); g.strokeStyle = '#FFD040'; g.lineWidth = 8; g.strokeRect(6, 6, 500, 180); g.fillStyle = '#FFE070'; g.font = '900 120px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText('100 FT', 256, 140); })} toneMapped={false} /></mesh>
      </group>
      <Flakes c={[0, -12, -10]} r={[30, 14, 30]} n={80} t={t} cam={lc} fall={0.05} s={0.18} o={0.35} col="#BFE8FF" />
    </group>
  );
};

// ================================================================ the crushed tunnel today
const CRACK_C: V3 = [-0.4, 1.72, -2.2];
export const caveFx = (t: number): Fx[] => [
  { pos: [CAVE[0] + CRACK_C[0], CRACK_C[1] - 0.2, CRACK_C[2]], col: '#7AB8FF', i: 5 + 0.4 * Math.sin(t * 2), rim: 3, shadow: true, cardCol: '#B8D8FF' },
  { pos: [CAVE[0] + 0.6, 0.8, 1.8], col: '#3A5ACF', i: 0.9 },
];
export const Cave: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const lc: V3 = [cam[0] - CAVE[0], cam[1] - CAVE[1], cam[2] - CAVE[2]];
  // the roof, crushed down unevenly: corrugated sheet bent into a low saddle
  const roof = useMemo(() => {
    const g = new THREE.PlaneGeometry(3.6, 12, 36, 60), p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getY(i); p.setXYZ(i, x, 1.75 - 0.18 * x * x + 0.22 * Math.sin(z * 0.9) * (0.5 + 0.5 * Math.sin(x * 2)) - 0.25 * Math.exp(-((z + 3) ** 2) / 2) + 0.03 * Math.sin(x * 25), -z - 2); }
    g.computeVertexNormals(); return g;
  }, []);
  const wallIce = iceM(2, 1);
  return (
    <group position={CAVE}>
      {/* the floor: old planks lost under ice and frozen meltwater, glossy */}
      <mesh material={tm('caveIce', null, { color: '#8AB0D8', rough: 0.12, metal: 0.1, env: 1.2 })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -2]} receiveShadow><planeGeometry args={[4, 12]} /></mesh>
      <mesh material={boardsM(2, 6)} rotation={[-Math.PI / 2, 0, 0.04]} position={[0.3, 0.005, -2]} receiveShadow><planeGeometry args={[2.2, 12]} /></mesh>
      {/* the walls, closed in: ice, with the hut wall's plywood crushed into it on the left */}
      {[-1, 1].map((s) => <mesh key={s} material={wallIce} position={[s * 1.6, 0.9, -2]} rotation={[0, -s * Math.PI / 2, s * 0.08]} receiveShadow><planeGeometry args={[12, 2.2, 30, 8]} /></mesh>)}
      <mesh material={hutM('#7A8A6A', 2, 1)} position={[-1.45, 0.75, -1.2]} rotation={[0.05, Math.PI / 2 - 0.12, 0.1]} receiveShadow castShadow><boxGeometry args={[4.5, 1.5, 0.06]} /></mesh>
      <mesh geometry={roof} material={corrM(1, 2)} receiveShadow castShadow />
      <mesh material={wallIce} position={[0, 0.9, -8]}><planeGeometry args={[4, 2.4]} /></mesh>
      {/* the flattened ribs, bent and buckled */}
      {[-0.5, -3.5, -6.5].map((z, i) => <mesh key={z} material={steelM()} position={[0, 1.6 - 0.1 * i, z]} rotation={[0, 0, (i - 1) * 0.08]} scale={[1, 0.28, 1]}><torusGeometry args={[1.7, 0.05, 6, 30, Math.PI]} /></mesh>)}
      {/* the waste: drums half-swallowed by the ice, some rusted and split, a stain spreading; pipes, a cable, a crate */}
      <Drum p={[0.75, -0.25, -1.3]} col="#5A4A2E" r={[0.0, 0.4, 0.12]} dent={0.6} />
      <Drum p={[1.05, 0.0, -3.2]} col="#6A3A22" r={[Math.PI / 2 - 0.15, 0.3, 0]} dent={0.9} />
      <Drum p={[-0.6, -0.4, -3.9]} col="#4A5A3A" r={[0.1, 0, -0.15]} dent={0.4} />
      <Drum p={[0.2, -0.5, -5.6]} col="#5A4A2E" r={[0, 1.0, 0.2]} dent={1.0} />
      <mesh position={[0.6, 0.03, -2.6]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.9, 32]} /><meshStandardMaterial color="#2A2018" transparent opacity={0.55} roughness={0.1} /></mesh>
      <Cyl p={[-1.2, 0.35, -2.5]} r0={0.07} h={8} rot={[Math.PI / 2, 0, 0.05]} m={tm('rustPipe', null, { color: '#7A4A2A', rough: 0.8, metal: 0.4 })} />
      <mesh material={cableM()} position={[0.9, 1.25, -2.5]} rotation={[Math.PI / 2, 0, 0.1]}><cylinderGeometry args={[0.02, 0.02, 8, 6]} /></mesh>
      <group position={[-0.7, 0.0, -6.4]} rotation={[0.1, 0.5, -0.2]}><Box p={[0, 0.3, 0]} s={[0.8, 0.6, 0.6]} m={woodM('#5A4630')} /></group>
      <mesh position={[-1.58, 0.85, -2.0]} rotation={[0, Math.PI / 2, 0.06]}><planeGeometry args={[0.42, 0.52]} /><meshStandardMaterial map={ct('caveTrefoil', 256, 320, (g) => { g.fillStyle = '#C8A41E'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#5A1A6A'; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2.094; g.beginPath(); g.moveTo(128, 118); g.arc(128, 118, 90, a - 0.52, a + 0.52); g.fill(); } g.fillStyle = '#C8A41E'; g.beginPath(); g.arc(128, 118, 26, 0, 7); g.fill(); g.fillStyle = '#5A1A6A'; g.beginPath(); g.arc(128, 118, 16, 0, 7); g.fill(); g.fillStyle = '#1A1A1A'; g.font = '900 30px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText('RADIATION', 128, 270); g.fillStyle = 'rgba(200,220,255,0.35)'; g.fillRect(0, 0, 256, 320); })} roughness={0.3} /></mesh>
      {/* the crack: a thin line of daylight through the roof, its glow, a trickle of melt falling from it */}
      <mesh position={CRACK_C} rotation={[Math.PI / 2, 0, 0.3]}><planeGeometry args={[0.06, 2.4]} /><meshStandardMaterial color="#D8ECFF" emissive="#9AD0FF" emissiveIntensity={6} toneMapped={false} side={THREE.DoubleSide} /></mesh>
      <Glow p={CRACK_C} s={2.2} col="#8AC8FF" o={0.5} cam={lc} />
      {Array.from({ length: 4 }, (_, i) => { const ph = ((t * 0.9 + i * 0.25) % 1), y = CRACK_C[1] - 0.05 - ph * ph * 1.6; return <mesh key={i} position={[CRACK_C[0] + 0.1 * (i - 1.5), y, CRACK_C[2] + 0.2 * (i % 2)]}><sphereGeometry args={[0.012, 8, 6]} /><meshStandardMaterial color="#E8F4FF" emissive="#9AD0FF" emissiveIntensity={1.5} transparent opacity={1 - ph} /></mesh>; })}
      <Flakes c={[0, 1.0, -2.5]} r={[1.3, 0.7, 4]} n={70} t={t} cam={lc} fall={0.06} s={0.012} o={0.55} col="#BFE0FF" />
    </group>
  );
};
