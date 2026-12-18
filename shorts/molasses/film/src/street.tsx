// Commercial Street, North End, January 1919 (references in PRODUCTION_BRIEF.md): granite setts, brick tenements with shops,
// the Atlantic Avenue El overhead on riveted steel columns, the molasses tank (50 ft tall, 90 ft across) on the harbour side
// beside the El, a frame house, a freight shed, a five-storey block, the pump house and the tanker at the quay.
// The flood is a height field (waveAt in cues.ts) with glossy syrup, debris riding it, and frost creeping over it as it cools.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, clamp, lerp, smooth, shotNo, cutOf, palIdOf, palette, waveAt, WaveState, TANK, TR, TH, SEAM, tankPt, EL, TEN_X, HOUSE, SHED, PIER_X, SHIP, SAFE_SIGN, rnd, camAt } from './cues';
import type { Actor } from './cast';
import type { Fx } from './fx';
import { tm, gm } from './tex3';
import { ct, glowTex } from './tex2';
import { fbm2 } from './nature';
import { Box, Cyl, Glow, Flakes, glassM, woodM, blackM } from './icekit';
import { Barrel, Crate } from './envkit';
import { Sky, Orb, SkyLook } from './sky';
import { horseTex } from './props';
import { tankTex, settsTex, flagsTex, brickFrontTex, clapTex, corrIronTex, elSteelTex, quayTex, carTex, safeTex, thermoTex } from './mtex';

const PI = Math.PI;
// three.js measures a cylinder's theta from +z toward +x; our angles run from +x toward +z
const th = (a: number) => PI / 2 - a;
const segArgs = (a0: number, a1: number) => [th(a1), a1 - a0] as const;

// ---------------------------------------------------------------- story state per shot
const season = (t: number) => { const p = palIdOf(t); return p === 'summer' ? 'summer' : p === 'warm' || p === 'flow' || p === 'cool' || p === 'dusk' || p === 'hook' ? 'thaw' : 'winter'; };
type TankState = { kind: 'grey' | 'leaky' | 'brown'; edge: number | null; bulge: number; burst: number; gone: boolean };
const tankState = (t: number): TankState => {
  const n = shotNo(t), c0 = cutOf(n);
  if (n === 30) return { kind: 'brown', edge: null, bulge: 0, burst: 0, gone: true };
  if (n <= 2 || n >= 20) return { kind: 'brown', edge: null, bulge: 0, burst: 1, gone: false };
  if (n === 19) return { kind: 'brown', edge: null, bulge: 0.4 * clamp((t - c0) / 0.4), burst: clamp((t - T.splits - 0.05) / 1.1), gone: false };
  if (n <= 8) return { kind: 'grey', edge: null, bulge: 0, burst: 0, gone: false };
  if (n === 9) return { kind: 'grey', edge: null, bulge: 0.25 + 0.35 * Math.max(0, Math.sin((t - T.groans) * 3.1)) * clamp((t - T.groans + 0.3) / 0.3), burst: 0, gone: false };
  if (n === 10) return { kind: 'leaky', edge: null, bulge: 0, burst: 0, gone: false };
  if (n === 11) return { kind: 'leaky', edge: SEAM + lerp(0.34, 0.17, clamp((t - c0) / (cutOf(12) - c0))), bulge: 0, burst: 0, gone: false };
  if (n === 12) return { kind: 'leaky', edge: t > T.nobody + 0.15 ? SEAM - 0.4 : SEAM + lerp(0.13, -0.02, clamp((t - c0) / 0.6)), bulge: 0, burst: 0, gone: false };
  return { kind: 'brown', edge: null, bulge: 0, burst: 0, gone: false };
};
// the El after the wave hit it: girders bowed down and west near the tank
const elBendAt = (t: number) => { const n = shotNo(t); return n === 22 ? smooth((t - cutOf(22) - 0.25) / 1.4) : n === 1 || n === 2 || (n >= 23 && n <= 29) ? 1 : 0; };
const bendDy = (z: number, B: number) => -B * 2.1 * Math.exp(-((z + 58) ** 2) / 90);
const bendDx = (z: number, B: number) => -B * 0.9 * Math.exp(-((z + 58) ** 2) / 90);

// ---------------------------------------------------------------- lights
const SUN_BOX: Partial<Record<number, number>> = { 1: 70, 5: 40, 9: 50, 12: 50, 16: 40, 19: 60, 20: 45, 21: 30, 22: 40, 23: 40, 25: 80, 27: 45 };
export const streetFx = (t: number): Fx[] => {
  const pal = palette(t), n = shotNo(t), c = camAt(t), p = palIdOf(t);
  const out: Fx[] = [{ dir: pal.sun, at: c.l, box: SUN_BOX[n] ?? 22, col: pal.sunCol, i: pal.sunI, cardI: pal.sunI * 0.9, rim: p === 'hook' || p === 'flow' || p === 'dusk' ? 3 : 0.6, shadow: true }];
  if (n === 13) { const h = tankPt(SEAM - 0.05, 1.25, TR + 0.95); out.push({ pos: h, col: '#FFB050', i: 2.2, rim: 1.5, cardI: 0.35, shadow: false, cardCol: '#FFE0B0' }); }
  if (n === 27) { out.push({ pos: [1.0, 1.6, -11.6], col: '#FFB050', i: 6, rim: 3 }); out.push({ pos: [-2.0, 1.6, -21.6], col: '#FFB050', i: 6, rim: 2 }); }
  if (n === 9 || n === 16) out.push({ pos: [34.6, 3.0, -49], col: '#FFC070', i: 8, rim: 1 });
  return out;
};
const SKY: Record<string, SkyLook> = {
  hook: { zen: '#3A62C8', hor: '#C8C8E0', low: '#8A8098', cloud: '#B8B8D0', cloudLit: '#FFF0E0', glow: '#FFD8A0', ld: [-0.35, 0.42, -0.84], cover: 0.35, stars: 0 },
  winter: { zen: '#3A6AD0', hor: '#D0D8F0', low: '#9A98B0', cloud: '#C0C4DC', cloudLit: '#FFF4E8', glow: '#FFE0B0', ld: [0.55, 0.4, 0.73], cover: 0.3, stars: 0 },
  grey: { zen: '#7A82A8', hor: '#B8BCD0', low: '#8A8AA0', cloud: '#9A9EB8', cloudLit: '#D8DAE8', glow: '#D0D0E0', ld: [0.3, 0.8, 0.5], cover: 0.85, stars: 0 },
  night: { zen: '#0A1030', hor: '#2A3060', low: '#141838', cloud: '#2A3058', cloudLit: '#6A78B8', glow: '#8A98E0', ld: [-0.4, 0.6, 0.7], cover: 0.25, stars: 1 },
  warm: { zen: '#3A6AE0', hor: '#D8DCF0', low: '#A8A0B0', cloud: '#D0D0E8', cloudLit: '#FFF8E8', glow: '#FFE0A8', ld: [0.45, 0.55, 0.7], cover: 0.3, stars: 0 },
  flow: { zen: '#4A6AD0', hor: '#F0D8B8', low: '#A88A78', cloud: '#E0C8B0', cloudLit: '#FFF0D0', glow: '#FFC870', ld: [-0.2, 0.32, -0.93], cover: 0.25, stars: 0 },
  cool: { zen: '#4A72D8', hor: '#D8DCF0', low: '#A0A0B8', cloud: '#C8CCE0', cloudLit: '#FFF4EC', glow: '#FFE8D0', ld: [0.5, 0.42, 0.75], cover: 0.35, stars: 0 },
  dusk: { zen: '#3A3A8A', hor: '#F08A5A', low: '#6A4060', cloud: '#7A5078', cloudLit: '#FFB080', glow: '#FF9A60', ld: [-0.7, 0.14, -0.7], cover: 0.4, stars: 0.2 },
  summer: { zen: '#2A62E0', hor: '#C8DCF4', low: '#A8B0A0', cloud: '#E0E8F4', cloudLit: '#FFFFFF', glow: '#FFF0C8', ld: [0.3, 0.75, 0.6], cover: 0.35, stars: 0 },
};

// ---------------------------------------------------------------- materials
const steelEl = () => tm('elSteel', elSteelTex(), { rough: 0.55, metal: 0.45, rep: [1, 1], bump: 0.6 });
const settsM = (k: 'snow' | 'slush' | 'dry') => tm('setts' + k, settsTex(k), { rough: k === 'slush' ? 0.35 : 0.8, rep: [10, 36], bump: 1.4 });
const snowM = () => tm('snowLump', null, { color: '#F2F4FC', rough: 0.7 });
const syrupM = (frosty: boolean) => {
  const k = 'syrup' + frosty; const hit = (syrupM as unknown as Record<string, THREE.Material>)[k]; if (hit) return hit;
  const m = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', vertexColors: true, roughness: frosty ? 0.55 : 0.12, clearcoat: frosty ? 0.15 : 0.45, clearcoatRoughness: 0.08, metalness: 0, envMapIntensity: 0.3, emissive: new THREE.Color(frosty ? '#000000' : '#5A2206'), emissiveIntensity: 0.4 });
  (syrupM as unknown as Record<string, THREE.Material>)[k] = m; return m;
};

// ---------------------------------------------------------------- the flood
export const floodH = (x: number, z: number, W: NonNullable<WaveState>) => {
  if (x < TEN_X + 0.05) return 0;
  const d = Math.hypot(x - TANK[0], z - TANK[2]), s = W.R - d;
  if (s <= 0) return 0;
  const rise = smooth(s / 2.4), tail = Math.exp(-Math.max(0, s - 1.2) / (0.09 * W.R + 2.5));
  const rip = 0.07 * Math.sin(d * 1.9 - W.R * 1.3) * rise + 0.12 * (fbm2(x * 0.18, z * 0.18, 3) - 0.5) * rise;
  return Math.max(0, rise * (W.base + (W.peak - W.base) * tail) + rip);
};
type Region = { x0: number; x1: number; z0: number; z1: number; res: number };
const REGION: Partial<Record<number, Region>> = {
  1: { x0: TEN_X, x1: 38, z0: -118, z1: 34, res: 0.8 },
  2: { x0: -4.2, x1: 3.2, z0: -5.5, z1: 4.0, res: 0.07 },
  19: { x0: TEN_X, x1: 37, z0: -92, z1: 0, res: 0.5 },
  20: { x0: TEN_X, x1: 30, z0: -78, z1: 20, res: 0.4 },
  21: { x0: TEN_X, x1: 14, z0: -40, z1: 40, res: 0.3 },
  22: { x0: TEN_X, x1: 28, z0: -80, z1: 10, res: 0.45 },
  23: { x0: -5, x1: 12, z0: -34, z1: 24, res: 0.22 },
  25: { x0: TEN_X, x1: 38, z0: -118, z1: 40, res: 0.8 },
  26: { x0: TEN_X, x1: 2.5, z0: -10, z1: 4, res: 0.1 },
  27: { x0: TEN_X, x1: 24, z0: -66, z1: 14, res: 0.5 },
};
const DEEP = new THREE.Color('#4E1E06'), MID = new THREE.Color('#9A4A12'), AMBER = new THREE.Color('#F2A23E'), FROST = new THREE.Color('#C8CCDC'), FROST2 = new THREE.Color('#8A7A80');
const Flood: React.FC<{ W: NonNullable<WaveState>; reg: Region }> = ({ W, reg }) => {
  const nx = Math.round((reg.x1 - reg.x0) / reg.res), nz = Math.round((reg.z1 - reg.z0) / reg.res);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(reg.x1 - reg.x0, reg.z1 - reg.z0, nx, nz); g.rotateX(-PI / 2); g.translate((reg.x0 + reg.x1) / 2, 0, (reg.z0 + reg.z1) / 2);
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); return g;
  }, [reg.x0, reg.x1, reg.z0, reg.z1, nx, nz]);
  const pos = geo.attributes.position as THREE.BufferAttribute, col = geo.attributes.color as THREE.BufferAttribute;
  const cc = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = floodH(x, z, W);
    pos.setY(i, h > 0.004 ? h + 0.01 : -0.05);
    const thin = clamp(1 - h / 0.9), crest = clamp((h - W.base - 0.6) / 4);
    cc.copy(MID).lerp(DEEP, clamp(h / 3)).lerp(AMBER, (thin * 0.55 + crest * 0.25) * W.warm);
    if (W.frost > 0) { const nf = fbm2(x * 0.45 + 3, z * 0.45, 4); const f = smooth((W.frost * 1.25 - nf) / 0.18); cc.lerp(nf > 0.55 ? FROST : FROST2, f * 0.8); }
    col.setXYZ(i, cc.r, cc.g, cc.b);
  }
  pos.needsUpdate = true; col.needsUpdate = true; geo.computeVertexNormals();
  return <mesh geometry={geo} material={syrupM(W.frost > 0.3)} receiveShadow castShadow={false} frustumCulled={false} />;
};
// planks, barrels and a crate riding the flood
const DEBRIS: [number, number, number, number][] = Array.from({ length: 46 }, (_, i) => [lerp(-6.5, 30, rnd(i * 3 + 1)), lerp(-110, 30, rnd(i * 3 + 2)), Math.floor(rnd(i * 3 + 3) * 3), rnd(i * 7) * PI]);
const Debris: React.FC<{ W: NonNullable<WaveState> }> = ({ W }) => (
  <group>{DEBRIS.map(([x, z, k, r], i) => {
    const h = floodH(x, z, W); if (h < 0.3 || Math.hypot(x - TANK[0], z - TANK[2]) < TR + 1) return null;
    const y = h - 0.08;
    return k === 0 ? <Box key={i} p={[x, y, z]} s={[2.4, 0.08, 0.25]} r={[0.08 * Math.sin(i), r, 0.06]} m={woodM('#6A4E32')} />
      : k === 1 ? <Barrel key={i} p={[x, y - 0.15, z]} s={0.9} r={r} lie /> : <Crate key={i} p={[x, y - 0.25, z]} s={0.5} r={r} />;
  })}</group>
);

// ---------------------------------------------------------------- the tank
const TankBody: React.FC<{ s: TankState; t: number }> = ({ s, t }) => {
  const mat = tm('tank' + s.kind, tankTex(s.kind), { rough: s.kind === 'brown' ? 0.6 : 0.42, metal: 0.45, bump: 1.2 });
  const brown = tm('tankbrown', tankTex('brown'), { rough: 0.6, metal: 0.4, bump: 1.2 });
  const open = s.burst > 0 ? 0.62 : 0;   // the torn sector either side of the seam
  // the main wall: a cylinder with 128 segments, bulging out at the seam when the tank groans
  const geo = useMemo(() => new THREE.CylinderGeometry(TR, TR, TH, 128, 14, true), []);
  const geoOpen = useMemo(() => new THREE.CylinderGeometry(TR, TR, TH, 112, 1, true, ...segArgs(SEAM + open || SEAM + 0.62, SEAM - 0.62 + 2 * PI)), [open]);
  if (s.bulge > 0 && !s.burst) {
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), r0 = TR;
      let da = a - SEAM; da = Math.atan2(Math.sin(da), Math.cos(da));
      const k = 1 + (s.bulge * 0.42 / r0) * Math.exp(-(da * da) / 0.05) * Math.sin(PI * (y / TH + 0.5)) ** 2;
      p.setXYZ(i, Math.cos(a) * r0 * k, y, Math.sin(a) * r0 * k);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  }
  return (
    <group position={[TANK[0], 0, TANK[2]]}>
      <mesh geometry={s.burst ? geoOpen : geo} position={[0, TH / 2, 0]} material={mat} castShadow receiveShadow />
      {/* the inside, dark and coated */}
      <mesh position={[0, TH / 2, 0]} material={tm('tankIn', null, { color: '#2A1408', rough: 0.25, side: THREE.BackSide })}><cylinderGeometry args={[TR - 0.03, TR - 0.03, TH, 96, 1, true]} /></mesh>
      {/* the paint going on: a brown sector growing round from the far side */}
      {s.edge !== null && <mesh position={[0, TH / 2, 0]} material={brown} castShadow={false} receiveShadow><cylinderGeometry args={[TR + 0.012, TR + 0.012, TH, 128, 1, true, ...segArgs(s.edge, SEAM - 0.4 + 2 * PI)]} /></mesh>}
      {/* the torn panels: hinged at their outer edges, swung out and sagging */}
      {s.burst > 0 && [0, 1, 2, 3, 4, 5].map((k) => {
        const a0 = SEAM - 0.62 + k * 0.2067, a1 = a0 + 0.2067, left = k < 3, ha = left ? a0 : a1;
        const sw = s.burst * (0.9 + 0.25 * (left ? 2 - k : k - 3)) * (left ? 1 : -1);
        const hp: V3 = [Math.cos(ha) * TR, 0, Math.sin(ha) * TR];
        return (
          <group key={k} position={hp} rotation={[0, sw, s.burst * 0.12 * (left ? 1 : -1)]}>
            <mesh position={[-hp[0], TH / 2 - s.burst * (k === 2 || k === 3 ? 2.5 : 0.6), -hp[2]]} material={mat} castShadow receiveShadow><cylinderGeometry args={[TR, TR, TH - (k === 2 || k === 3 ? s.burst * 5 : 0), 10, 1, true, ...segArgs(a0, a1)]} /></mesh>
            <mesh position={[-hp[0], TH / 2 - s.burst * (k === 2 || k === 3 ? 2.5 : 0.6), -hp[2]]} material={tm('tankIn', null, { color: '#2A1408', rough: 0.25, side: THREE.BackSide })}><cylinderGeometry args={[TR - 0.03, TR - 0.03, TH - (k === 2 || k === 3 ? s.burst * 5 : 0), 10, 1, true, ...segArgs(a0, a1)]} /></mesh>
          </group>
        );
      })}
      {/* the syrup inside: full to the brim, falling as it pours out */}
      <mesh position={[0, s.burst ? lerp(TH - 0.6, 0.6, clamp(s.burst * 1.3)) : TH - 0.5, 0]} rotation={[-PI / 2, 0, 0]} material={syrupM(false)}><circleGeometry args={[TR - 0.05, 64]} /></mesh>
      {/* the roof: a shallow cone, a railing, the hatch and a vent */}
      {s.burst < 0.5 ? <>
        <mesh position={[0, TH + 0.7, 0]} material={mat} castShadow receiveShadow><coneGeometry args={[TR + 0.15, 1.4, 96, 1, false]} /></mesh>
        <Box p={[2, TH + 1.15, 1]} s={[1.0, 0.5, 1.0]} m={mat} />
        <Cyl p={[-3, TH + 1.3, -2]} r0={0.3} h={1.4} m={mat} />
        {Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * 2 * PI; return <Cyl key={i} p={[Math.cos(a) * (TR - 0.2), TH + 0.55, Math.sin(a) * (TR - 0.2)]} r0={0.025} h={1.1} m={steelEl()} seg={6} cast={false} />; })}
        <mesh position={[0, TH + 1.1, 0]} rotation={[PI / 2, 0, 0]} material={steelEl()}><torusGeometry args={[TR - 0.2, 0.03, 6, 96]} /></mesh>
      </> : <mesh position={[0, TH - 3, 0]} rotation={[0.5, 0.3, 0.2]} material={mat} castShadow><coneGeometry args={[TR * 0.7, 1.4, 48, 1, true]} /></mesh>}
      {/* the concrete footing */}
      <mesh position={[0, 0.2, 0]} material={tm('footing', null, { color: '#8A8478', rough: 0.9 })} receiveShadow castShadow><cylinderGeometry args={[TR + 0.45, TR + 0.55, 0.4, 96]} /></mesh>
      {/* the ladder up the side, with safety hoops */}
      {s.burst < 1 && <group rotation={[0, th(SEAM + 0.55) - PI / 2, 0]}>
        {[-0.25, 0.25].map((dz) => <Box key={dz} p={[TR + 0.35, TH / 2, dz]} s={[0.06, TH, 0.06]} m={steelEl()} />)}
        {Array.from({ length: Math.floor(TH / 0.32) }, (_, i) => <Box key={i} p={[TR + 0.35, 0.3 + i * 0.32, 0]} s={[0.03, 0.03, 0.5]} m={steelEl()} cast={false} />)}
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[TR + 0.55, 3.2 + i * 1.0, 0]} rotation={[PI / 2, 0, 0]} material={steelEl()}><torusGeometry args={[0.42, 0.02, 4, 16, PI]} /></mesh>)}
      </group>}
    </group>
  );
};
// the SAFE sign on the tank's wall
const Sign: React.FC = () => {
  const a = SEAM + 0.16, p = tankPt(a, 2.3, TR + 0.06);
  return <mesh position={p} rotation={[0, th(a), 0]}><planeGeometry args={[2.4, 1.2]} /><meshStandardMaterial map={safeTex()} roughness={0.5} /></mesh>;
};
// leaks: drops falling from the seam (S7), the puddle at the foot (S10), the drip into a stick
const Drips: React.FC<{ t: number; a: number; y0: number; y1: number; n: number; per: number }> = ({ t, a, y0, y1, n, per }) => (
  <group>{Array.from({ length: n }, (_, i) => {
    const u = (((t + i * per / n) % per) / per), y = lerp(y0, y1, u * u), da = (i % 3 - 1) * 0.004;
    const p = tankPt(a + da, y, TR + 0.05 + 0.04 * u);
    return <mesh key={i} position={p} scale={[1, 1.8 + u, 1]} material={syrupM(false)}><sphereGeometry args={[0.022, 10, 8]} /></mesh>;
  })}</group>
);
const Puddle: React.FC<{ r: number; a: number }> = ({ r, a }) => {
  const geo = useMemo(() => { const s = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const q = (i / 40) * 2 * PI, k = r * (1 + 0.22 * Math.sin(q * 3 + 1) + 0.12 * Math.sin(q * 7)); i ? s.lineTo(Math.cos(q) * k, Math.sin(q) * k * 0.6) : s.moveTo(Math.cos(q) * k, Math.sin(q) * k * 0.6); } return new THREE.ShapeGeometry(s); }, [r]);
  const p = tankPt(a, 0.43, TR + 0.55 + r * 0.6);
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(0.25), 3));
  return <mesh geometry={geo} position={p} rotation={[-PI / 2, 0, -th(a) + PI / 2]} material={tm('puddle', null, { color: '#3A1806', rough: 0.08 })} />;
};
// the rivets shooting out of the seam (S18), in slow motion
const Rivets: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => (
  <group>{Array.from({ length: 22 }, (_, i) => {
    const t0 = T.rivets + 0.08 + i * 0.075, u = (t - t0) * 0.42; if (u < 0) return null;
    const y = 0.8 + rnd(i * 5) * 5.6, a = SEAM + 0.01 * (rnd(i * 11) - 0.5);
    const out = 6 + 4 * rnd(i * 3), side = (rnd(i * 13) - 0.5) * 3;
    const p0 = tankPt(a, y, TR + 0.05), dir = [Math.cos(a), 0, Math.sin(a)], tang = [-Math.sin(a), 0, Math.cos(a)];
    const p: V3 = [p0[0] + (dir[0] * out + tang[0] * side) * u, y + 1.2 * u - 4.9 * u * u, p0[2] + (dir[2] * out + tang[2] * side) * u];
    if (p[1] < 0.03) p[1] = 0.03;
    return <group key={i}>
      <mesh position={p} rotation={[u * 9, u * 7, 0]} material={tm('rivet', null, { color: '#4A4A50', rough: 0.4, metal: 0.8 })} castShadow><cylinderGeometry args={[0.03, 0.03, 0.06, 8]} /></mesh>
      {u < 0.12 && <Glow p={tankPt(a, y, TR + 0.1)} s={0.5} col="#FFD8A0" o={0.6 * (1 - u / 0.12)} cam={cam} />}
      {u < 0.4 && <mesh position={tankPt(a, y, TR + 0.1 + u * 2)} material={syrupM(false)} scale={[1, 1, 1]}><sphereGeometry args={[0.04 + u * 0.15, 8, 6]} /></mesh>}
    </group>;
  })}</group>
);

// ---------------------------------------------------------------- the El
const ElStructure: React.FC<{ B: number; t: number }> = ({ B, t }) => {
  const m = steelEl(), cols: number[] = [];
  for (let z = EL.z0; z >= EL.z1; z -= EL.step) cols.push(z);
  const segs: number[] = []; for (let z = EL.z0; z > EL.z1; z -= 2) segs.push(z);
  const ties: number[] = []; for (let z = 34; z > -100; z -= 0.7) ties.push(z);
  const n = shotNo(t);
  return (
    <group>
      {cols.map((z) => { const dy = bendDy(z, B), dx = bendDx(z, B), tilt = B * 0.5 * Math.exp(-((z + 58) ** 2) / 90);
        return <group key={z} position={[0, 0, z]}>
          {[EL.x0, EL.x1].map((x) => <group key={x} position={[x, 0, 0]} rotation={[0, 0, tilt * 0.3]}>
            <Box p={[dx * 0.5, (EL.yb + dy) / 2, 0]} s={[0.45, EL.yb + dy, 0.45]} m={m} />
            <Box p={[0, 0.06, 0]} s={[0.8, 0.12, 0.8]} m={m} />
            {[-1, 1].map((k) => <Box key={k} p={[dx * 0.5 + k * 0.3, EL.yb + dy - 0.5, 0]} s={[0.18, 0.8, 0.4]} r={[0, 0, -k * 0.6]} m={m} />)}
          </group>)}
          {/* the cross girder and the X-bracing between the pair */}
          <Box p={[(EL.x0 + EL.x1) / 2 + dx, EL.yb + dy - 0.15, 0]} s={[EL.x1 - EL.x0 + 0.8, 0.3, 0.35]} m={m} />
          {[1, -1].map((k) => <Box key={k} p={[(EL.x0 + EL.x1) / 2 + dx * 0.7, EL.yb + dy - 1.3, 0]} s={[5.4, 0.08, 0.08]} r={[0, 0, k * 0.42]} m={m} cast={false} />)}
        </group>; })}
      {/* the plate girders, in 2 m pieces so they can bow */}
      {segs.map((z) => { const zm = z - 1, dy = bendDy(zm, B), dx = bendDx(zm, B), sl = (bendDy(z, B) - bendDy(z - 2, B)) / 2;
        return [EL.x0, EL.x1].map((x) => <Box key={z + '_' + x} p={[x + dx, (EL.yb + EL.yt) / 2 + dy, zm]} s={[0.35, EL.yt - EL.yb, 2.03]} r={[-Math.atan(sl), 0, 0]} m={m} />); })}
      {/* ties and rails */}
      {ties.map((z) => <Box key={z} p={[(EL.x0 + EL.x1) / 2 + bendDx(z, B), EL.yt + 0.1 + bendDy(z, B), z]} s={[EL.x1 - EL.x0 + 1.0, 0.18, 0.22]} m={woodM('#4A3A2A')} cast={n !== 3 && n !== 4} />)}
      {[2.75 - 0.72, 2.75 + 0.72, 5.25 - 0.72, 5.25 + 0.72].map((x) => segs.filter((z) => z < 34 && z > -100).map((z) => <Box key={x + '_' + z} p={[x + bendDx(z - 1, B), EL.yt + 0.27 + bendDy(z - 1, B), z - 1]} s={[0.07, 0.14, 2.02]} m={tm('rail', null, { color: '#5A5A60', rough: 0.3, metal: 0.9 })} cast={false} />))}
    </group>
  );
};
const ElCar: React.FC<{ z: number; B: number }> = ({ z, B }) => {
  const tilt = Math.atan((bendDy(z - 7, B) - bendDy(z + 7, B)) / 14);
  return (
    <group position={[5.25 + bendDx(z, B), EL.yt + 0.35 + bendDy(z, B), z]} rotation={[tilt, 0, 0]}>
      <mesh position={[0, 1.7, 0]} castShadow receiveShadow><boxGeometry args={[2.7, 2.6, 14]} /><meshStandardMaterial attach="material-0" map={carTex()} roughness={0.5} /><meshStandardMaterial attach="material-1" map={carTex()} roughness={0.5} /><meshStandardMaterial attach="material-2" color="#2E3A32" /><meshStandardMaterial attach="material-3" color="#1A1A1A" /><meshStandardMaterial attach="material-4" color="#3A5A44" roughness={0.5} /><meshStandardMaterial attach="material-5" color="#3A5A44" roughness={0.5} /></mesh>
      <mesh position={[0, 3.0, 0]} rotation={[0, 0, PI / 2]} scale={[0.25, 1, 1]} material={tm('carRoof', null, { color: '#2A2A2E', rough: 0.6 })} castShadow><cylinderGeometry args={[1.38, 1.38, 14, 20, 1, false, 0, PI]} /></mesh>
      {[-4.8, 4.8].map((dz) => <Box key={dz} p={[0, 0.25, dz]} s={[2.2, 0.5, 2.4]} m={blackM()} />)}
      <mesh position={[0, 2.4, 7.01]}><circleGeometry args={[0.18, 16]} /><meshStandardMaterial color="#FFF0C0" emissive="#FFD080" emissiveIntensity={4} toneMapped={false} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- buildings
type Bld = { z0: number; z1: number; h: number; floors: number; seed: number; esc: boolean };
const ROW: Bld[] = (() => { const out: Bld[] = []; let z = 46, i = 0; while (z > -150) { const w = 7 + rnd(i * 5) * 3.5, fl = rnd(i * 9) < 0.55 ? 5 : 4; out.push({ z0: z, z1: z - w, h: fl * 3.2 + 1.8 + rnd(i * 2) * 0.6, floors: fl, seed: i, esc: rnd(i * 17) < 0.5 }); z -= w; i++; } return out; })();
const Tenements: React.FC<{ sea: string; cam: V3 }> = ({ sea, cam }) => (
  <group>{ROW.map((b) => {
    const w = b.z0 - b.z1, zc = (b.z0 + b.z1) / 2, far = Math.abs(zc - cam[2]) > 140;
    if (far) return null;
    const front = tm('bf' + b.seed + b.floors + sea, brickFrontTex(b.seed, b.floors, sea === 'summer' ? 'summer' : 'winter'), { rough: 0.85, bump: 1.6 });
    const side = tm('bs' + (b.seed % 6), brickFrontTex(b.seed % 6 + 20, b.floors, 'winter'), { rough: 0.9, bump: 1.2, color: '#B8A8A0' });
    return <group key={b.seed}>
      <mesh position={[TEN_X - 6, b.h / 2, zc]} material={side} castShadow receiveShadow><boxGeometry args={[12, b.h, w]} /></mesh>
      <mesh position={[TEN_X + 0.002, b.h / 2, zc]} rotation={[0, PI / 2, 0]} material={front} receiveShadow><planeGeometry args={[w, b.h]} /></mesh>
      <Box p={[TEN_X + 0.25, b.h - 0.35, zc]} s={[0.5, 0.5, w + 0.05]} m={tm('cornice', null, { color: '#5A4A42', rough: 0.7 })} />
      {sea !== 'summer' && <Box p={[TEN_X - 6, b.h + 0.06, zc]} s={[12, 0.12, w]} m={snowM()} cast={false} />}
      {[-2, -8].map((dx) => <Box key={dx} p={[TEN_X + dx, b.h + 0.8, zc + w * 0.3]} s={[0.8, 1.6, 0.8]} m={side} />)}
      {/* an iron fire escape: balconies at each floor, ladders between */}
      {b.esc && Array.from({ length: b.floors - 1 }, (_, f) => { const y = 3.6 + f * 3.2; return <group key={f}>
        <Box p={[TEN_X + 0.7, y, zc]} s={[1.3, 0.06, w * 0.55]} m={tm('escape', null, { color: '#1E1E22', rough: 0.5, metal: 0.6 })} />
        <Box p={[TEN_X + 1.33, y + 0.5, zc]} s={[0.04, 0.04, w * 0.55]} m={tm('escape', null, { color: '#1E1E22', rough: 0.5, metal: 0.6 })} cast={false} />
        {[-1, 1].map((k) => <Box key={k} p={[TEN_X + 1.33, y + 0.25, zc + k * w * 0.27]} s={[0.04, 0.5, 0.04]} m={tm('escape', null, { color: '#1E1E22', rough: 0.5, metal: 0.6 })} cast={false} />)}
        <Box p={[TEN_X + 0.9, y + 1.6, zc + w * 0.18]} s={[0.4, 3.2, 0.05]} r={[0.35, 0, 0]} m={tm('escape', null, { color: '#1E1E22', rough: 0.5, metal: 0.6 })} cast={false} />
        {sea !== 'summer' && <Box p={[TEN_X + 0.7, y + 0.06, zc]} s={[1.2, 0.06, w * 0.5]} m={snowM()} cast={false} />}
      </group>; })}
      {/* a striped awning over every third shop */}
      {b.seed % 3 === 0 && <mesh position={[TEN_X + 0.9, 3.4, zc]} rotation={[0, 0, -0.45]} castShadow receiveShadow><planeGeometry args={[2.0, w * 0.6]} /><meshStandardMaterial side={THREE.DoubleSide} map={ct('awning' + (b.seed % 2), 256, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#E8E0D0' : b.seed % 2 ? '#2E5A3A' : '#8A2A2A'; g.fillRect(0, i * 32, 256, 32); } })} roughness={0.8} /></mesh>}
    </group>;
  })}</group>
);
// the harbour side: the frame house, the freight shed, the five-storey block, the firehouse
const Harbourside: React.FC<{ sea: string; flood: boolean }> = ({ sea, flood }) => {
  const H = HOUSE, S = SHED;
  const clap = tm('clapH', clapTex('#B8A888'), { rough: 0.8, rep: [3, 1], bump: 1 });
  const roofM = tm('roofH', null, { color: sea === 'summer' ? '#4A3A38' : '#E8ECF4', rough: 0.8 });
  const block = tm('block5', brickFrontTex(7, 5, sea === 'summer' ? 'summer' : 'winter'), { rough: 0.85, bump: 1.6 });
  return (
    <group>
      {/* the frame house: two storeys, a gable roof, clapboard */}
      <mesh position={[(H.x0 + H.x1) / 2, H.h / 2, (H.z0 + H.z1) / 2]} material={clap} castShadow receiveShadow><boxGeometry args={[H.x1 - H.x0, H.h, H.z0 - H.z1]} /></mesh>
      <mesh position={[(H.x0 + H.x1) / 2, H.h + 1.3, (H.z0 + H.z1) / 2]} rotation={[PI / 2, 0, 0]} material={roofM} castShadow><cylinderGeometry args={[(H.x1 - H.x0) / 2 + 0.4, (H.x1 - H.x0) / 2 + 0.4, H.z0 - H.z1 + 0.6, 3, 1, false]} /></mesh>
      {[1.8, 5.0].map((y) => [-2.4, 0, 2.4].map((dz) => <group key={y + '_' + dz}><Box p={[H.x0 - 0.02, y, (H.z0 + H.z1) / 2 + dz]} s={[0.05, 1.3, 0.8]} m={tm('winD', null, { color: '#1E2030', rough: 0.15 })} /><Box p={[H.x0 - 0.05, y, (H.z0 + H.z1) / 2 + dz]} s={[0.04, 1.45, 0.95]} m={tm('trim', null, { color: '#E8E0D0', rough: 0.7 })} cast={false} /></group>))}
      {flood ? null : <Box p={[H.x0 - 0.03, 1.1, (H.z0 + H.z1) / 2 - 3.2]} s={[0.06, 2.2, 1.0]} m={woodM('#4A3020')} />}
      {/* the freight shed */}
      <mesh position={[(S.x0 + S.x1) / 2, S.h / 2, (S.z0 + S.z1) / 2]} material={tm('shed', corrIronTex(), { rough: 0.55, metal: 0.4, rep: [4, 1] })} castShadow receiveShadow><boxGeometry args={[S.x1 - S.x0, S.h, S.z0 - S.z1]} /></mesh>
      <Box p={[(S.x0 + S.x1) / 2, S.h + 0.1, (S.z0 + S.z1) / 2]} s={[S.x1 - S.x0 + 0.4, 0.2, S.z0 - S.z1 + 0.4]} m={roofM} />
      <Box p={[S.x0 - 0.02, 1.8, (S.z0 + S.z1) / 2]} s={[0.05, 3.4, 4]} m={woodM('#5A3A28')} />
      {/* the five-storey block beside the tank */}
      <mesh position={[12.5, 8.1, -82]} castShadow receiveShadow><boxGeometry args={[7, 16.2, 7.5]} /><meshStandardMaterial attach="material-0" color="#7A4A3A" /><meshStandardMaterial attach="material-1" map={brickFrontTex(7, 5, 'winter')} roughness={0.85} /><meshStandardMaterial attach="material-2" color={sea === 'summer' ? '#4A3A38' : '#E8ECF4'} /><meshStandardMaterial attach="material-3" color="#3A2A22" /><meshStandardMaterial attach="material-4" map={brickFrontTex(8, 5, 'winter')} roughness={0.85} /><meshStandardMaterial attach="material-5" map={brickFrontTex(9, 5, 'winter')} roughness={0.85} /></mesh>
      <Box p={[8.95, 15.8, -82]} s={[0.5, 0.5, 7.6]} m={tm('cornice', null, { color: '#5A4A42', rough: 0.7 })} />
      <mesh position={[8.99, 8.1, -82]} rotation={[0, -PI / 2, 0]} material={block}><planeGeometry args={[7.5, 16.2]} /></mesh>
      {/* the firehouse: brick, two arched doors */}
      <mesh position={[12.5, 4.5, -6]} material={tm('fireB', brickFrontTex(3, 2, 'winter'), { rough: 0.85, color: '#C8A898' })} castShadow receiveShadow><boxGeometry args={[7, 9, 8]} /></mesh>
      {[-1.9, 1.9].map((dz) => <Box key={dz} p={[8.98, 1.8, -6 + dz]} s={[0.06, 3.4, 2.6]} m={tm('fireDoor', null, { color: '#8A2A22', rough: 0.6 })} />)}
      {sea !== 'summer' && <Box p={[12.5, 9.06, -6]} s={[7, 0.12, 8]} m={snowM()} cast={false} />}
      {/* the yard fence along the street */}
      {Array.from({ length: 22 }, (_, i) => -47 - i * 1.4).filter((z) => z > -78).map((z) => <Box key={z} p={[8.2, 0.9, z]} s={[0.08, 1.8, 0.08]} m={steelEl()} cast={false} />)}
    </group>
  );
};
// the quay, the pump house, the tanker and the pipe to the tank
const Harbour: React.FC<{ t: number; cam: V3; pump: number }> = ({ t, cam, pump }) => {
  const hull = tm('hull', elSteelTex('#1E1E22'), { rough: 0.5, metal: 0.3, rep: [6, 1] });
  const curve = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(SHIP[0] - 3.5, 4.2, SHIP[2] + 2), new THREE.Vector3(39.5, 7.5, -59), new THREE.Vector3(37.2, 13.5, -61), new THREE.Vector3(...tankPt(0.02, TH + 0.6, TR + 0.3))]), []);
  const shake = pump ? 0.02 * Math.sin(t * 40) : 0;
  return (
    <group>
      <mesh position={[420, -1.0, -50]} rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[764, 900]} /><meshStandardMaterial color="#2A3A5A" roughness={0.18} metalness={0.2} envMapIntensity={1.5} /></mesh>
      <mesh position={[PIER_X, -0.7, -50]} rotation={[0, PI / 2, 0]} material={tm('quay', quayTex(), { rough: 0.9, rep: [30, 1] })}><planeGeometry args={[200, 1.5]} /></mesh>
      {/* the far shore: Charlestown's low skyline in the haze */}
      {Array.from({ length: 30 }, (_, i) => <Box key={i} p={[700, 6 + rnd(i) * 10, -400 + i * 30]} s={[20, 12 + rnd(i) * 20, 26]} m={tm('farshore', null, { color: '#6A6A88', rough: 1 })} cast={false} recv={false} />)}
      {/* the pump house */}
      <mesh position={[35, 1.6, -50]} material={tm('pumpB', brickFrontTex(4, 1, 'winter'), { rough: 0.85 })} castShadow receiveShadow><boxGeometry args={[4, 3.2, 4]} /></mesh>
      <mesh position={[34.6, 3.0, -47.95]}><sphereGeometry args={[0.12, 12, 8]} /><meshStandardMaterial color="#FFE0A0" emissive="#FFB050" emissiveIntensity={palIdOf(t) === 'grey' || palIdOf(t) === 'night' ? 6 : 0.5} toneMapped={false} /></mesh>
      {palIdOf(t) === 'grey' && <Glow p={[34.6, 3.0, -47.85]} s={1.2} col="#FFB860" o={0.55} cam={cam} />}
      {/* the tanker: a black steel hull with a red boot-top, a white bridge house, a funnel, two masts */}
      <group position={SHIP}>
        <mesh position={[0, 1.2, 0]} material={hull} castShadow receiveShadow><boxGeometry args={[9, 6.5, 70]} /></mesh>
        <mesh position={[0, -1.2, 0]} material={tm('boot', null, { color: '#8A2A22', rough: 0.6 })}><boxGeometry args={[9.05, 1.2, 70.05]} /></mesh>
        <mesh position={[0, 1.2, -35]} rotation={[PI / 2, 0, 0]} material={hull} castShadow><cylinderGeometry args={[4.5, 4.5, 6.5, 3, 1, false, 0, PI]} /></mesh>
        <Box p={[0, 6.0, -8]} s={[7, 3.2, 8]} m={tm('bridge', null, { color: '#E8E4D8', rough: 0.6 })} />
        <Cyl p={[0, 8.8, 14]} r0={1.3} h={5} m={tm('funnel', null, { color: '#2A2A2E', rough: 0.5 })} />
        <Box p={[0, 10.7, 14]} s={[2.7, 0.8, 2.7]} m={tm('funnelBand', null, { color: '#C8A050', rough: 0.5 })} />
        {[-24, 26].map((z) => <Cyl key={z} p={[0, 12, z]} r0={0.18} h={18} m={woodM('#8A6A4A')} />)}
      </group>
      {/* the pipe and its trestle */}
      <mesh position={[0, shake, 0]} material={tm('pipe', null, { color: '#3A3A3E', rough: 0.5, metal: 0.6 })} castShadow><tubeGeometry args={[curve, 60, 0.28, 10, false]} /></mesh>
      {[[40, 7.2, -59], [38, 11, -60.5]].map(([x, y, z], i) => <Box key={i} p={[x, y / 2, z]} s={[0.3, y, 0.3]} m={woodM('#5A4A3A')} />)}
    </group>
  );
};

// ---------------------------------------------------------------- street furniture
const GasLamp: React.FC<{ p: V3; on: number; cam: V3 }> = ({ p, on, cam }) => (
  <group position={p}>
    <Cyl p={[0, 1.7, 0]} r0={0.07} r1={0.05} h={3.4} m={tm('lampPost', null, { color: '#1E2420', rough: 0.5, metal: 0.5 })} />
    <Box p={[0, 3.55, 0]} s={[0.38, 0.5, 0.38]} m={glassM('#FFE8B0', on * 3)} />
    <mesh position={[0, 3.9, 0]} material={tm('lampPost', null, { color: '#1E2420', rough: 0.5, metal: 0.5 })}><coneGeometry args={[0.32, 0.25, 4]} /></mesh>
    {on > 0 && <Glow p={[0, 3.55, 0]} s={1.6} col="#FFC070" o={0.5 * on} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />}
  </group>
);
const Wagon: React.FC<{ p: V3; t: number }> = ({ p }) => {
  const wm = woodM('#6A4A30');
  return (
    <group position={p}>
      <Box p={[0, 1.05, 0]} s={[1.6, 0.12, 3.2]} m={wm} />
      {[-1, 1].map((k) => <Box key={k} p={[k * 0.78, 1.35, 0]} s={[0.06, 0.5, 3.2]} m={wm} />)}
      {[[-0.9, 1.1], [0.9, 1.1], [-0.9, -1.1], [0.9, -1.1]].map(([x, z], i) => <group key={i} position={[x, 0.62, z]} rotation={[0, PI / 2, 0]}>
        <mesh material={woodM('#4A3020')} rotation={[0, 0, 0]}><torusGeometry args={[0.58, 0.05, 6, 24]} /></mesh>
        {Array.from({ length: 6 }, (_, k) => <Box key={k} p={[0, 0, 0]} s={[1.12, 0.05, 0.05]} r={[0, 0, (k * PI) / 6]} m={woodM('#5A3A24')} cast={false} />)}
        <Cyl p={[0, 0, 0]} r0={0.1} h={0.2} rot={[PI / 2, 0, 0]} m={woodM('#3A2414')} />
      </group>)}
      {[-1, 1].map((k) => <Box key={'sh' + k} p={[k * 0.45, 0.95, -2.6]} s={[0.07, 0.07, 2.2]} m={wm} />)}
      {[0, 1, 2].map((i) => <Barrel key={i} p={[0.3 * (i - 1), 1.11, 0.7 - i * 0.7]} s={0.7} r={i} />)}
    </group>
  );
};
const Horse: React.FC<{ p: V3; cam: V3; ph: number }> = ({ p, cam, ph }) => {
  const side = cam[0] > p[0] ? 1 : -1;
  return <mesh position={[p[0], p[1] + 1.25, p[2]]} rotation={[0, side > 0 ? PI / 2 : -PI / 2, 0]} scale={[side > 0 ? -1 : 1, 1, 1]}><planeGeometry args={[2.7, 2.25]} /><meshStandardMaterial map={horseTex(ph)} transparent alphaTest={0.4} side={THREE.DoubleSide} roughness={0.9} /></mesh>;
};
const Snowbanks: React.FC = () => (
  <group>{Array.from({ length: 70 }, (_, i) => { const z = 38 - i * 2.4 + rnd(i) * 1.2; return <mesh key={i} position={[-5.35 + rnd(i * 3) * 0.3, 0.05, z]} scale={[0.6 + rnd(i * 5) * 0.3, 0.35 + rnd(i * 7) * 0.25, 1.5 + rnd(i * 2)]} material={snowM()} castShadow receiveShadow><sphereGeometry args={[1, 10, 6]} /></mesh>; })}</group>
);
const Poles: React.FC = () => (
  <group>{[20, -5, -30].map((z) => <group key={z}>
    <Cyl p={[8.6, 5, z]} r0={0.14} r1={0.11} h={10} m={woodM('#5A4A3A')} />
    <Box p={[8.6, 9.4, z]} s={[0.12, 0.12, 2.2]} m={woodM('#5A4A3A')} />
  </group>)}
    {[-0.9, -0.3, 0.3, 0.9].map((dz) => <mesh key={dz} position={[8.6, 9.55, -5 + dz]} rotation={[PI / 2, 0, 0]} material={blackM()}><cylinderGeometry args={[0.01, 0.01, 50, 3]} /></mesh>)}
  </group>
);
// the boot stuck fast at the edge of the flood (S2)
const Boot: React.FC<{ p: V3 }> = ({ p }) => {
  const lm = tm('leather', null, { color: '#2A1A12', rough: 0.35 });
  return <group position={p} rotation={[0, 0.5, 0]}>
    <mesh material={lm} position={[0, 0.16, 0]} castShadow><cylinderGeometry args={[0.07, 0.08, 0.32, 14]} /></mesh>
    <mesh material={lm} position={[0, 0.05, 0.09]} scale={[0.85, 0.55, 1.6]} castShadow><sphereGeometry args={[0.08, 14, 10]} /></mesh>
    <mesh material={tm('trouser', null, { color: '#3A3A44', rough: 0.9 })} position={[0, 0.52, 0]} castShadow><cylinderGeometry args={[0.085, 0.08, 0.4, 14]} /></mesh>
  </group>;
};
// the thermometer and the icicles on the awning by it (S17)
const Thermo: React.FC<{ t: number }> = ({ t }) => {
  const k = shotNo(t) === 17 ? smooth((t - cutOf(17) - 0.2) / (T.warm + 0.3 - cutOf(17) - 0.2)) : 1;
  return <mesh position={[TEN_X + 0.05, 1.75, -25]} rotation={[0, PI / 2, 0]}><planeGeometry args={[0.26, 1.02]} /><meshStandardMaterial map={thermoTex(k)} roughness={0.25} metalness={0.1} /></mesh>;
};
const Icicles: React.FC<{ t: number; cam: V3; melt: number }> = ({ t, cam, melt }) => (
  <group>{Array.from({ length: 14 }, (_, i) => { const z = -26.6 - i * 0.22, L = (0.15 + rnd(i) * 0.35) * (1 - 0.4 * melt), p: V3 = [TEN_X + 1.75, 2.55 - L / 2, z];
    const u = ((t * (0.8 + rnd(i * 3))) + rnd(i * 5)) % 1;
    return <group key={i}><mesh position={p} rotation={[PI, 0, 0]} material={tm('icicle', null, { color: '#E0ECFF', rough: 0.05, transparent: true, opacity: 0.75 })}><coneGeometry args={[0.025, L, 6]} /></mesh>
      {melt > 0 && <mesh position={[p[0], 2.55 - L - u * 2.3, z]} material={tm('drop', null, { color: '#E0ECFF', rough: 0.05, transparent: true, opacity: 0.8 })}><sphereGeometry args={[0.012, 6, 4]} /></mesh>}</group>; })}
    <mesh position={[TEN_X + 0.95, 3.0, -28]} rotation={[0, 0, -0.45]} castShadow><planeGeometry args={[2.0, 3.6]} /><meshStandardMaterial side={THREE.DoubleSide} map={ct('awning0', 256, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#E8E0D0' : '#8A2A2A'; g.fillRect(0, i * 32, 256, 32); } })} roughness={0.8} /></mesh>
  </group>
);
// the scaffold plank for the painters (S11) and the roller (S12)
const Scaffold: React.FC = () => {
  const a0 = SEAM + 0.02, a1 = SEAM + 0.3, p0 = tankPt(a0, 5.45, TR + 0.95), p1 = tankPt(a1, 5.45, TR + 0.95);
  const mid: V3 = [(p0[0] + p1[0]) / 2, 5.45, (p0[2] + p1[2]) / 2], len = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]), yaw = Math.atan2(p1[0] - p0[0], p1[2] - p0[2]);
  return <group>
    <Box p={mid} s={[0.5, 0.1, len + 0.6]} r={[0, yaw, 0]} m={woodM('#8A6A48')} />
    {[p0, p1].map((p, i) => <mesh key={i} position={[p[0], (5.5 + TH + 0.6) / 2, p[2]]} material={tm('rope', null, { color: '#C8B890', rough: 0.9 })}><cylinderGeometry args={[0.02, 0.02, TH + 0.6 - 5.5, 5]} /></mesh>)}
    <Cyl p={tankPt(SEAM + 0.14, 5.62, TR + 0.85)} r0={0.16} h={0.22} m={tm('bucket', null, { color: '#5A5A5E', rough: 0.4, metal: 0.6 })} />
  </group>;
};
const Roller: React.FC<{ a: number; y: number }> = ({ a, y }) => {
  const p = tankPt(a, y, TR + 0.07);
  return <group position={p} rotation={[0, th(a), 0]}>
    <mesh rotation={[0, 0, 0]} material={tm('rollerNap', null, { color: '#5A2A14', rough: 0.9 })} castShadow><cylinderGeometry args={[0.06, 0.06, 0.32, 14]} /></mesh>
    <Box p={[0, 0.17, 0.12]} s={[0.02, 0.02, 0.24]} m={blackM()} /><Box p={[0, 0.35, 0.24]} s={[0.03, 0.4, 0.03]} m={woodM('#C8A070')} />
  </group>;
};

// ---------------------------------------------------------------- the set
export const Street: React.FC<{ t: number; cam: V3; actors?: Actor[] }> = ({ t, cam }) => {
  const n = shotNo(t), pid = palIdOf(t), sea = season(t), ts = tankState(t), W = waveAt(t), B = elBendAt(t);
  const sk = SKY[pid] ?? SKY.winter, pal = palette(t);
  const ground: 'snow' | 'slush' | 'dry' = sea === 'winter' ? 'snow' : sea === 'thaw' ? 'slush' : 'dry';
  const reg = REGION[n];
  const carZ = n === 22 ? lerp(-18, -33, smooth((t - cutOf(22)) / (T.railway - cutOf(22)))) : n === 1 || n >= 23 ? -33 : n === 3 || n === 4 ? -10 + 9 * (t - cutOf(n)) : 30;
  return (
    <group>
      <Sky t={t} cam={cam} look={sk} />
      {pid !== 'grey' && <Orb cam={cam} dir={pal.sun} col={pid === 'night' ? '#E8ECFF' : pid === 'dusk' ? '#FF8A50' : '#FFF4D8'} r={pid === 'night' ? 40 : 55} glow={pid === 'night' ? 5 : 7} />}
      {/* the ground: the sidewalk, the curb, the setts, the yard */}
      <mesh position={[TEN_X + 1.2, 0.07, -50]} rotation={[-PI / 2, 0, 0]} material={tm('flags' + ground, flagsTex(ground === 'snow'), { rough: 0.8, rep: [1, 70], bump: 1 })} receiveShadow><planeGeometry args={[2.4, 200]} /></mesh>
      <Box p={[TEN_X + 2.45, 0.07, -50]} s={[0.15, 0.15, 200]} m={tm('curb', null, { color: '#8A8490', rough: 0.8 })} cast={false} />
      <mesh position={[15, 0, -50]} rotation={[-PI / 2, 0, 0]} material={settsM(ground)} receiveShadow><planeGeometry args={[46, 200]} /></mesh>
      {ground === 'snow' && <Snowbanks />}
      <Tenements sea={sea} cam={cam} />
      <Harbourside sea={sea} flood={!!W} />
      <Harbour t={t} cam={cam} pump={n === 9 || n === 16 ? 1 : 0} />
      {!ts.gone && <TankBody s={ts} t={t} />}
      {!ts.gone && ts.burst < 0.3 && n !== 11 && <Sign />}
      {n !== 30 && <ElStructure B={B} t={t} />}
      {n !== 30 && <ElCar z={carZ} B={B} />}
      <Poles />
      {[16, -4, -24, -44, -64, -84].map((z) => <GasLamp key={z} p={[TEN_X + 2.2, 0, z]} on={pid === 'night' || pid === 'dusk' ? 1 : 0} cam={cam} />)}
      {/* a wagon at the curb up the street; in S26 it is the one held in the flood */}
      <Wagon p={n === 26 ? [-3.0, 0, -3.6] : [-4.0, 0, -16]} t={t} />
      {n !== 26 && n !== 30 && <Horse p={[-4.0, 0, -19.4]} cam={cam} ph={0} />}
      {n === 26 && <Horse p={[-3.0, -0.05, -6.6]} cam={cam} ph={1} />}
      {n === 2 && <Boot p={[-0.6, 0, -0.6]} />}
      {(n === 17) && <><Thermo t={t} /><Icicles t={t} cam={cam} melt={clamp((t - T.weather) / 0.6)} /></>}
      {n === 7 && <Drips t={t} a={SEAM - 0.02} y0={2.9} y1={1.3} n={3} per={0.9} />}
      {n === 10 && <><Puddle r={lerp(0.9, 1.9, clamp((t - cutOf(10)) / 1.2))} a={SEAM - 0.03} /><Drips t={t} a={SEAM - 0.01} y0={3.0} y1={0.4} n={6} per={0.7} /><Drips t={t} a={SEAM + 0.05} y0={4.0} y1={0.4} n={6} per={0.8} /></>}
      {(n === 8 || n === 7) && <Puddle r={0.8} a={SEAM - 0.03} />}
      {(n === 11 || n === 12) && <Scaffold />}
      {n === 12 && ts.edge !== null && t < T.nobody + 0.15 && <Roller a={ts.edge - 0.004} y={7.6} />}
      {n === 18 && <><Rivets t={t} cam={cam} /><Crate p={tankPt(SEAM - 0.07, 0, TR + 3.2)} s={0.45} r={0.3} /><Crate p={tankPt(SEAM + 0.06, 0, TR + 3.4)} s={0.45} r={-0.2} /></>}
      {W && reg && <><Flood W={W} reg={reg} /><Debris W={W} /></>}
      {/* the summer street: the El and the tank long gone, a little park where the tank stood */}
      {n === 30 && <group>
        <mesh position={[22, 0.02, -60]} rotation={[-PI / 2, 0, 0]} material={tm('parkGrass', null, { color: '#5A8A3A', rough: 0.9 })} receiveShadow><circleGeometry args={[14, 48]} /></mesh>
        {[[14, -50], [28, -66], [20, -72], [30, -52]].map(([x, z], i) => <group key={i}><Cyl p={[x, 2, z]} r0={0.18} h={4} m={woodM('#4A3A2A')} /><mesh position={[x, 5, z]} material={tm('tree', null, { color: '#3A7A2A', rough: 0.9 })} castShadow><sphereGeometry args={[2.4, 14, 10]} /></mesh></group>)}
      </group>}
      {/* the air: snow flurries in winter, steam off the warm syrup */}
      {sea === 'winter' && pid !== 'night' && <Flakes c={[cam[0], cam[1], cam[2] - 6]} r={[8, 5, 8]} n={160} t={t} cam={cam} fall={0.6} s={0.03} o={0.7} wind={[0.3, 0, 0.1]} />}
      {pid === 'night' && <Flakes c={[cam[0], cam[1], cam[2] - 4]} r={[5, 4, 5]} n={90} t={t} cam={cam} fall={0.5} s={0.025} o={0.6} />}
    </group>
  );
};
export const _st = [gm, glowTex];
