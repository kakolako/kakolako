// THE FIELD (references in PRODUCTION_BRIEF.md, section 3): a Norman bocage pasture in late summer 1944. Small fields boxed by
// hedgerows on earth banks (oak, hazel and hawthorn masses on a bank about a metre high), a five-bar field gate, a sunken lane
// beyond the west hedge. In the field: the decoy park (inflatable Shermans in rows, some under garnished nets on poles), the
// compressor pumping up a decoy, the sound half-track, one real tank of a tank battalion; to the south the unit's camp (M1934
// pyramidal tents in rows, trucks, a jeep, the unit sign). Far layers: more hedged fields in a patchwork of pasture, stubble
// and plough, a farm, a village church spire in the haze. Dawn mist, a clear day, a night under the moon with gun flashes.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, shotNo, clamp, rnd, palIdOf, cutOf, lerp, sprog, prog, DECOYS, INF, COMP, SPK, SPK_YAW, SPK_HORN, REAL, REAL_YAW, DEC5, CARRY_Z, carryX, SIGN, LIFT, liftZ, ROLL, TRUCK20, GATE, LANE_X, HEDGE, DURATION } from './cues';
import type { Fx } from './fx';
import type { Actor } from './cast';
import { LIFT_Y, rideZ, RIDE_X, BIKE18, bikeFall, ART20, TOSS, TRUCK_GO, truck20X, handWorld } from './cast';
import { tm } from './tex3';
import { ct, glowTex, puffTex } from './tex2';
import { canvasTex } from './tex3';
import { Box, Cyl, Glow } from './icekit';
import { Sky, Orb, SkyLook } from './sky';
import { fbm2, makeTerrain, makeGrass, groundTex, buildTree, TreeP, leafMaterial, coreMaterial, barkMaterial, FOLIAGE, rng, BuiltTree } from './nature';
import { Sherman, CamoNet, Truck, SpeakerTrack, Jeep, Compressor, Bike, decoyPaint } from './vehicles';

const PI = Math.PI;
const S = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const memoK = new Map<string, unknown>();
const memo = <X,>(k: string, f: () => X): X => { if (!memoK.has(k)) memoK.set(k, f()); return memoK.get(k) as X; };

// ---------------------------------------------------------------- the land
// flat inside the field and the lane (people stand at y 0); swells beyond, low hills far out
const BOX = { x0: -60, x1: 52, z0: -64, z1: 60 };
const hAt = (x: number, z: number) => {
  const dx = Math.max(BOX.x0 - x, x - BOX.x1, 0), dz = Math.max(BOX.z0 - z, z - BOX.z1, 0), d = Math.hypot(dx, dz);
  if (d <= 0) return 0;
  return (fbm2(x * 0.008 + 3, z * 0.008, 4) - 0.45) * 9 * S(0, 90, d) + Math.pow(fbm2(x * 0.0025 + 7, z * 0.0025 + 1, 3), 1.4) * 42 * S(160, 520, d);
};
// the patchwork: each far field a pasture, a stubble field or plough, by a hash of its cell
const cellCol = (x: number, z: number) => {
  const cx = Math.floor((x + 13) / 92), cz = Math.floor((z + 7) / 78), h = rnd(cx * 31.7 + cz * 7.3);
  return h < 0.55 ? new THREE.Color(0.36, 0.5, 0.2) : h < 0.8 ? new THREE.Color(0.72, 0.6, 0.32) : h < 0.92 ? new THREE.Color(0.42, 0.3, 0.2) : new THREE.Color(0.3, 0.44, 0.18);
};
const groundGeo = () => memo('fGround', () => makeTerrain(900, 420, hAt, (x, z, y) => {
  const inField = x > HEDGE.w && x < HEDGE.e && z > HEDGE.n && z < HEDGE.s;
  const k = 0.9 + 0.22 * fbm2(x * 0.07, z * 0.07) + 0.1 * fbm2(x * 0.6, z * 0.6, 2);
  let c = inField || (x > -57 && x < -44) ? new THREE.Color(0.42 * k, 0.56 * k, 0.24 * k) : cellCol(x, z).multiplyScalar(k);
  // the camp is trodden: paler, browner paths between the tents
  if (inField && z > 14) c.lerp(new THREE.Color(0.5, 0.46, 0.3), 0.35 * S(0.45, 0.75, fbm2(x * 0.3, z * 0.3, 2)));
  // the lane: two dirt ruts with grass down the middle
  const lx = Math.abs(x - LANE_X);
  if (x > -57 && x < -44 && lx < 1.6) { const rut = Math.exp(-Math.pow((lx - 0.75) / 0.32, 2)); c.lerp(new THREE.Color(0.46, 0.36, 0.26), clamp(rut * 1.2)); }
  // the gate gap: worn to earth by hooves and wheels
  const g = Math.hypot((x - GATE[0]) / 2.2, (z - GATE[2]) / 2.4); if (g < 1) c.lerp(new THREE.Color(0.44, 0.36, 0.26), (1 - g) * 0.7);
  return c.offsetHSL(0, 0, y * 0.002);
}));
const groundM = () => memo('fGroundM', () => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, map: groundTex('#E4ECD8', ['#B8C8A0', '#F8FFE8', '#C8D8B0', '#A8B890', '#FFFFF0', '#C8B890'], 5, 160) });
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `vec4 sampledDiffuseColor = texture2D(map, vMapUv);
    sampledDiffuseColor = mix(sampledDiffuseColor, vec4(0.78, 0.82, 0.7, 1.0), smoothstep(40.0, 200.0, length(vViewPosition)));
    diffuseColor *= sampledDiffuseColor;`); };
  return m;
});

// ---------------------------------------------------------------- hedgerows: an earth bank, a dense mass of hazel and hawthorn,
// oaks standing out of it. Lines: [x0, z0, x1, z1, gaps]
type Line = [number, number, number, number, [number, number][]];
const LINES: Line[] = [
  [HEDGE.w, -120, HEDGE.w, 160, [[GATE[2] - 1.9, GATE[2] + 1.9]]],
  [-57.5, -120, -57.5, 160, []],
  [HEDGE.e, -120, HEDGE.e, 160, []],
  [HEDGE.w, HEDGE.n, HEDGE.e, HEDGE.n, []],
  [HEDGE.w, HEDGE.s, HEDGE.e, HEDGE.s, []],
];
// the far hedges: a loose grid round the field out to 420 m
const FAR: Line[] = (() => { const L: Line[] = []; for (const x of [-150, -240, -330, 140, 230, 320]) L.push([x + rnd(x) * 20, -420, x + rnd(x + 1) * 20, 420, []]); for (const z of [-150, -230, -320, -410, 140, 220, 300, 390]) L.push([-420, z + rnd(z) * 18, 420, z + rnd(z + 3) * 18, []]); L.push([-57.5, -120, 46, -120, []], [-57.5, 160, 46, 160, []]); return L; })();
const vertexAO = (g: THREE.BufferGeometry) => { const p = g.attributes.position as THREE.BufferAttribute; const c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = 0.5 + 0.5 * clamp((p.getY(i) + 1) / 2); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const hedgeM = () => memo('fHedgeM', () => coreMaterial(FOLIAGE.summer, [0.4, 0.7, 0.3], 3, 9));
const hedgeFarM = () => memo('fHedgeFarM', () => coreMaterial(FOLIAGE.overcast, [0.4, 0.7, 0.3], 5, 14));
const bankM = () => memo('fBankM', () => new THREE.MeshStandardMaterial({ map: groundTex('#8A9A6A', ['#6A5A3A', '#9AAA7A', '#5A6A3A', '#7A6A4A'], 9, 1), roughness: 1, color: '#B8C0A0' }));
const blobs = (lines: Line[], step: number, rr: [number, number], hh: [number, number], seed: number, key: string) => memo(key, () => {
  const M: THREE.Matrix4[] = []; const r = rng(seed);
  for (const [x0, z0, x1, z1, gaps] of lines) {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / step);
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = lerp(x0, x1, u), z = lerp(z0, z1, u);
      if (gaps.some(([a, b]) => (x0 === x1 ? z : x) > a - rr[1] * 0.6 && (x0 === x1 ? z : x) < b + rr[1] * 0.6)) continue;
      const base = hAt(x, z) + 0.9;
      for (let k = 0; k < 2; k++) {
        const s = rr[0] + r() * (rr[1] - rr[0]), y = base + hh[0] + r() * (hh[1] - hh[0]);
        const ox = (r() - 0.5) * 1.0, oz = (r() - 0.5) * 1.0;
        M.push(new THREE.Matrix4().compose(new THREE.Vector3(x + (x0 === x1 ? ox * 0.6 : ox), y, z + (z0 === z1 ? oz * 0.6 : oz)), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3)), new THREE.Vector3(s * (1 + r() * 0.3), s * (0.8 + r() * 0.4), s * (1 + r() * 0.3))));
      }
    }
  }
  const g = vertexAO(new THREE.IcosahedronGeometry(1, 2));
  const im = new THREE.InstancedMesh(g, key.includes('Far') ? hedgeFarM() : hedgeM(), M.length);
  M.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = !key.includes('Far'); im.receiveShadow = true; im.frustumCulled = false;
  return im;
});
const bankGeo = (line: Line, key: string) => memo('bank' + key, () => {
  const [x0, z0, x1, z1, gaps] = line;
  const sh = new THREE.Shape(); sh.moveTo(-1.4, -0.3); sh.lineTo(-1.25, 0.15); sh.quadraticCurveTo(-0.8, 0.95, 0, 1.0); sh.quadraticCurveTo(0.8, 0.95, 1.25, 0.15); sh.lineTo(1.4, -0.3); sh.lineTo(-1.4, -0.3);
  const L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0);
  const segs: [number, number][] = []; let a = 0; const along = (v: number) => (x0 === x1 ? (v - z0) / (z1 - z0) : (v - x0) / (x1 - x0)) * L;
  for (const [g0, g1] of gaps) { const s0 = Math.min(along(g0), along(g1)), s1 = Math.max(along(g0), along(g1)); segs.push([a, s0]); a = s1; } segs.push([a, L]);
  const gs = segs.map(([s0, s1]) => { const g = new THREE.ExtrudeGeometry(sh, { depth: s1 - s0, bevelEnabled: false, steps: Math.ceil((s1 - s0) / 2) }); g.rotateY(PI / 2); g.translate(s0, 0, 0); return g; });
  const g = gs.length === 1 ? gs[0] : mergeG(gs);
  g.rotateY(-ang); g.translate(x0, 0, z0);
  // follow the land
  const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + hAt(p.getX(i), p.getZ(i)));
  // planar UVs so the earth texture tiles at about 2 m
  const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) * 0.5, p.getY(i) * 0.5);
  g.computeVertexNormals(); return g;
});
const mergeG = (gs: THREE.BufferGeometry[]) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = []; let off = 0;
  for (const g0 of gs) { const g = g0.index ? g0 : g0; const p = g.attributes.position as THREE.BufferAttribute, u = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); uv.push(u.getX(i), u.getY(i)); } if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + off); else for (let i = 0; i < p.count; i++) idx.push(i + off); off += p.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
};
// oaks along the hedges: a few full trees near the lens, round far trees everywhere else
const OAK: TreeP = { seed: 11, trunkH: 4.2, trunkR: 0.45, limbs: 6, minY: 0.92, depth: 3, lenK: 0.72, spread: [0.72, 0.6, 0.55], up: 0.16, wobble: 0.22, trunkWobble: 0.04,
  leafR: [1.0, 1.5], cardsPerM2: 9, card: 0.42, flare: 0.8, midClusters: true, fill: 22, coreK: 0.8, cardOut: 0.55, leafCol: FOLIAGE.summer.leaf };
const farOak = (seed: number, s: number): TreeP => ({ ...OAK, seed, trunkH: 3.4 * s, trunkR: 0.32 * s, limbs: 4, depth: 2, lenK: 0.75, leafR: [1.5 * s, 2.1 * s], cardsPerM2: 2.2, card: 0.9 * s, midClusters: false, fill: 8, coreK: 0.85 });
const trees = () => memo('fTrees', () => ({ near: [buildTree({ ...OAK, seed: 11 }), buildTree({ ...OAK, seed: 23, trunkH: 4.8 })], far: [buildTree(farOak(31, 1)), buildTree(farOak(43, 1.2)), buildTree(farOak(57, 0.9))] }));
const leafM = () => memo('fLeafM', () => leafMaterial('oak', FOLIAGE.summer, [0.4, 0.7, 0.3]));
const leafFarM = () => memo('fLeafFarM', () => leafMaterial('round', FOLIAGE.summer, [0.4, 0.7, 0.3]));
const treeCoreM = () => memo('fCoreM', () => coreMaterial(FOLIAGE.summer, [0.4, 0.7, 0.3], 3, 9));
const barkM = () => memo('fBarkM', () => barkMaterial('#5A5048', '#2A221E', '#8A8076', 3));
const TREE_AT: { p: V3; s: number; near: boolean; seed: number }[] = (() => {
  const L: { p: V3; s: number; near: boolean; seed: number }[] = [];
  let k = 0;
  for (const [x0, z0, x1, z1, gaps] of [...LINES, ...FAR]) {
    const Ln = Math.hypot(x1 - x0, z1 - z0), step = LINES.some((l) => l[0] === x0 && l[1] === z0) ? 13 : 24;
    for (let d = 6; d < Ln; d += step * (0.7 + 0.6 * rnd(k * 1.3))) {
      const u = d / Ln, x = lerp(x0, x1, u), z = lerp(z0, z1, u); k++;
      if (gaps.some(([a, b]) => z > a - 3 && z < b + 3 && x0 === x1)) continue;
      if (Math.abs(x) > 430 || Math.abs(z) > 430) continue;
      L.push({ p: [x, hAt(x, z) + 0.7, z], s: 0.85 + 0.4 * rnd(k * 2.7), near: false, seed: k });
    }
  }
  // the hero oaks: by the gate (S16-S18), over the lane (S15), behind the decoy park (S1, S21)
  L.push({ p: [GATE[0] + 0.2, 0.7, GATE[2] + 6.5], s: 1.1, near: true, seed: 1 }, { p: [GATE[0] + 0.1, 0.7, GATE[2] - 8], s: 1.0, near: true, seed: 2 }, { p: [-57.3, 0.7, 6], s: 1.15, near: true, seed: 3 }, { p: [-8, 0.7, HEDGE.n], s: 1.2, near: true, seed: 4 }, { p: [20, 0.7, HEDGE.n - 0.3], s: 1.05, near: true, seed: 5 });
  return L;
})();
const Trees: React.FC<{ cam: V3 }> = ({ cam }) => {
  const tr = trees();
  return <group>{TREE_AT.filter((a) => Math.hypot(a.p[0] - cam[0], a.p[2] - cam[2]) < (a.near ? 160 : 520)).map((a) => {
    const b: BuiltTree = a.near ? tr.near[a.seed % 2] : tr.far[a.seed % 3];
    return <group key={a.seed + (a.near ? 'n' : 'f')} position={a.p} scale={a.s} rotation={[0, rnd(a.seed) * 6, 0]}>
      <mesh geometry={b.cores} material={treeCoreM()} castShadow receiveShadow />
      <mesh geometry={b.wood} material={barkM()} castShadow receiveShadow />
      <mesh geometry={b.leaves} material={a.near ? leafM() : leafFarM()} castShadow={a.near || Math.hypot(a.p[0] - cam[0], a.p[2] - cam[2]) < 90} receiveShadow />
    </group>;
  })}</group>;
};
const Hedges: React.FC = () => (
  <group>
    {LINES.map((l, i) => <mesh key={i} geometry={bankGeo(l, 'L' + i)} material={bankM()} castShadow receiveShadow />)}
    <primitive object={blobs(LINES, 1.1, [0.75, 1.3], [0.2, 1.9], 7, 'hedgeNear')} />
    <primitive object={blobs(FAR, 3.2, [1.4, 2.2], [0.0, 1.6], 9, 'hedgeFar')} />
  </group>
);

// ---------------------------------------------------------------- the five-bar gate: oak posts, five rails and a diagonal brace,
// iron hinges and a hasp, a puddle of churned earth in front
const oakW = () => tm('gateOak', ct('gateOakT', 256, 64, (g, r) => { g.fillStyle = '#8A7A62'; g.fillRect(0, 0, 256, 64); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '60,50,40' : '200,190,170'},0.4)`; g.lineWidth = 1; const y = r() * 64; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + (r() - 0.5) * 8, 170, y + (r() - 0.5) * 8, 256, y); g.stroke(); } for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(90,110,60,0.35)'; g.beginPath(); g.ellipse(r() * 256, r() * 64, 10 + r() * 20, 4, 0, 0, 7); g.fill(); } }), { rough: 0.9, bump: 1.4 });
const FieldGate: React.FC = () => {
  const w = 3.6, z0 = GATE[2] - w / 2;
  return (
    <group position={[GATE[0], 0, 0]}>
      {[z0 - 0.12, z0 + w + 0.12].map((z, i) => <Box key={i} p={[0, 0.72, z]} s={[0.22, 1.44, 0.22]} m={oakW()} />)}
      {[0.22, 0.46, 0.7, 0.94, 1.15].map((y) => <Box key={y} p={[0, y, z0 + w / 2]} s={[0.06, 0.09, w]} m={oakW()} />)}
      <Box p={[0, 0.68, z0 + w / 2]} s={[0.05, 0.08, Math.hypot(w, 0.93)]} r={[Math.atan2(0.93, w), 0, 0]} m={oakW()} />
      <Box p={[0, 0.68, z0 + 0.05]} s={[0.05, 1.1, 0.08]} m={oakW()} />
      <Box p={[0, 0.68, z0 + w - 0.05]} s={[0.07, 1.1, 0.1]} m={oakW()} />
      {[0.3, 1.05].map((y) => <Box key={'h' + y} p={[0, y, z0 + 0.1]} s={[0.08, 0.05, 0.3]} m={tm('gateIron', null, { color: '#2A2420', rough: 0.6, metal: 0.6 })} />)}
      <mesh position={[-1.0, 0.012, GATE[2]]} rotation={[-PI / 2, 0, 0.3]}><circleGeometry args={[0.9, 20]} /><meshStandardMaterial color="#3A3028" roughness={0.15} metalness={0.1} transparent opacity={0.8} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- the camp: M1934 pyramidal tents (16 ft square, a centre pole,
// a short wall), guy ropes to pegs, a door flap tied back; trucks and a jeep; the unit sign; a water trailer and fuel cans
const tentM = () => tm('tentM', canvasTex('tent', '#6E6C4A'), { rough: 0.9, bump: 1.2, side: THREE.DoubleSide });
const tentGeo = () => memo('tentGeo', () => {
  const h = 2.45, w = 2.45, wall = 0.9, top = 3.4; const v: number[] = [];
  const q = (a: V3, b: V3, c: V3) => v.push(...a, ...b, ...c);
  const C: [number, number][] = [[-w, -w], [w, -w], [w, w], [-w, w]];
  for (let i = 0; i < 4; i++) { const [ax, az] = C[i], [bx, bz] = C[(i + 1) % 4]; q([ax, 0, az], [bx, 0, bz], [bx, wall, bz]); q([ax, 0, az], [bx, wall, bz], [ax, wall, az]); q([ax, wall, az], [bx, wall, bz], [0, top, 0]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
  const p = g.attributes.position as THREE.BufferAttribute, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + p.getZ(i)) * 0.4; uv[i * 2 + 1] = p.getY(i) * 0.4; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  void h; return g;
});
const Tent: React.FC<{ p: V3; yaw?: number; seed?: number }> = ({ p, yaw = 0, seed = 0 }) => {
  const rope = tm('ropeM', null, { color: '#A8986A', rough: 0.9 }), peg = tm('pegM', null, { color: '#6A5A40', rough: 0.9 });
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <mesh geometry={tentGeo()} material={tentM()} castShadow receiveShadow />
      {/* the door: a dark triangle with the flaps tied back */}
      <mesh position={[0, 0.85, 2.46]}><planeGeometry args={[1.1, 1.7]} /><meshStandardMaterial color="#1A1810" roughness={1} /></mesh>
      {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.95, 2.5]} rotation={[0, x * 0.6, 0]} material={tentM()}><planeGeometry args={[0.45, 1.6]} /></mesh>)}
      <Cyl p={[0, 3.55, 0]} r0={0.025} h={0.4} m={peg} />
      {/* guy ropes from the wall corners and mid-sides to pegs */}
      {Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * PI * 2 + PI / 4, c = k % 2 === 0, r0 = c ? 2.45 * 1.41 : 2.45, x0 = Math.cos(a) * r0, z0 = Math.sin(a) * r0, x1 = Math.cos(a) * (r0 + 1.3), z1 = Math.sin(a) * (r0 + 1.3);
        const L = Math.hypot(1.3, 0.9); return <group key={k}><mesh position={[(x0 + x1) / 2, 0.45, (z0 + z1) / 2]} rotation={[0, -a, Math.atan2(0.9, 1.3)]} material={rope}><boxGeometry args={[L, 0.012, 0.012]} /></mesh><Cyl p={[x1, 0.1, z1]} r0={0.02} h={0.2} m={peg} /></group>; })}
      {rnd(seed) < 0.5 && <group position={[1.6, 0, 2.9]}>{[0, 0.36].map((x) => <Box key={x} p={[x, 0.24, 0]} s={[0.17, 0.47, 0.34]} m={tm('jerryM', null, { color: '#4E5236', rough: 0.6, metal: 0.3 })} />)}</group>}
    </group>
  );
};
const TENTS: [number, number, number][] = (() => { const L: [number, number, number][] = []; for (const z of [24, 34, 44]) for (let x = -26; x <= 30; x += 9.5) { if (z === 24 && Math.abs(x - 3) < 4) continue; L.push([x + (rnd(x * z) - 0.5) * 0.8, z, PI + (rnd(x + z) - 0.5) * 0.1]); } return L; })();
const signTex = () => ct('campSign', 1024, 384, (g) => {
  g.fillStyle = '#ECE8DA'; g.fillRect(0, 0, 1024, 384); g.strokeStyle = '#1A1A16'; g.lineWidth = 14; g.strokeRect(14, 14, 996, 356);
  g.fillStyle = '#1A1A16'; g.textAlign = 'center'; g.font = '900 92px "Open Sans", Arial'; g.fillText('23RD HQ', 512, 120); g.font = '900 74px "Open Sans", Arial'; g.fillText('SPECIAL TROOPS', 512, 210);
  g.fillStyle = '#A8201E'; g.font = '800 54px "Open Sans", Arial'; g.fillText('RESTRICTED AREA', 512, 300); g.fillStyle = '#1A1A16'; g.font = '700 34px "Open Sans", Arial'; g.fillText('NO ADMITTANCE', 512, 348);
});
const Camp: React.FC<{ cam: V3 }> = ({ cam }) => (
  <group>
    {TENTS.filter(([x, z]) => Math.hypot(x - cam[0], z - cam[2]) < 140).map(([x, z, yaw], i) => <Tent key={i} p={[x, 0, z]} yaw={yaw} seed={i} />)}
    <Truck p={[-17, 0, 18.6]} yaw={0.05} /><Truck p={[-9, 0, 19.2]} yaw={-0.04} /><Truck p={[15, 0, 18.8]} yaw={PI + 0.03} /><Truck p={[23.5, 0, 19.4]} yaw={PI - 0.05} />
    <Jeep p={[8.2, 0, 18.4]} yaw={0.4} />
    {/* the unit sign on two posts, facing the field */}
    <group position={SIGN}>
      {[-1.15, 1.15].map((x) => <Box key={x} p={[x, 1.1, 0.02]} s={[0.12, 2.2, 0.12]} m={tm('signPost', null, { color: '#7A6A52', rough: 0.9, bump: 1 })} />)}
      <Box p={[0, 1.65, 0]} s={[2.5, 0.95, 0.05]} m={tm('signBack', null, { color: '#6A5E48', rough: 0.9 })} />
      <mesh position={[0, 1.65, -0.027]} rotation={[0, PI, 0]}><planeGeometry args={[2.42, 0.88]} /><meshStandardMaterial map={signTex()} roughness={0.75} /></mesh>
    </group>
    {/* a water trailer, a stack of crates, the latrine screen, a flagless pole */}
    <group position={[-3.2, 0, 19.5]}><Cyl p={[0, 0.85, 0]} r0={0.55} h={1.6} m={tm('waterM', null, { color: '#4E5236', rough: 0.6, metal: 0.3 })} rot={[0, 0, PI / 2]} /><Box p={[0, 0.3, 0]} s={[1.8, 0.12, 0.9]} m={tm('htDk', null, { color: '#2E3020', rough: 0.7, metal: 0.3 })} /></group>
    {[[11, 22.4], [11.7, 22.5], [11.3, 22.4]].map(([x, z], i) => <Box key={i} p={[x, 0.25 + (i === 2 ? 0.5 : 0), z]} s={[0.6, 0.5, 0.45]} r={[0, i * 0.2, 0]} m={tm('crateM', ct('crateT', 256, 256, (g, r) => { g.fillStyle = '#7A6A48'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 64) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, y, 256, 3); } g.fillStyle = 'rgba(30,30,20,0.8)'; g.font = '700 34px Arial'; g.fillText('U.S.', 90, 140); void r; }), { rough: 0.85, bump: 0.8 })} />)}
  </group>
);

// ---------------------------------------------------------------- grass: blades near each shot's lens, placed in its view
const sector = (cam: V3, look: V3, half: number, r0: number, r1: number, pw = 1.6) => { const yaw = Math.atan2(look[0] - cam[0], look[2] - cam[2]); return (r: () => number): [number, number] => { const d = r0 + (r1 - r0) * Math.pow(r(), pw), a = yaw + (r() - 0.5) * 2 * half; return [cam[0] + Math.sin(a) * d, cam[2] + Math.cos(a) * d]; }; };
const patchy = (pl: (r: () => number) => [number, number] | null, k: number, th: number) => (r: () => number): [number, number] | null => { const p = pl(r); if (!p) return null; return fbm2(p[0] * k + 7.1, p[1] * k - 3.3, 3) > th ? p : null; };
// no grass on the banks, the lane's ruts, under the tents and the trucks
const clear = (x: number, z: number, pressed: boolean) => {
  if (x < HEDGE.w + 1.3 && x > HEDGE.w - 1.3 && !(z > GATE[2] - 1.9 && z < GATE[2] + 1.9)) return false;
  if (x < -56.2) return false;
  if (x > -57 && x < -44) { const lx = Math.abs(x - LANE_X); if (lx > 0.35 && lx < 1.3) return false; }
  if (x > HEDGE.e - 1.3) return false;
  if (z < HEDGE.n + 1.3 || z > HEDGE.s - 1.3) return false;
  if (pressed && inDecoy(x, z)) return false;
  return true;
};
const inDecoy = (x: number, z: number) => DECOYS.some(([dx, dz, yaw]) => { const rx = x - dx, rz = z - dz, c = Math.cos(yaw), s = Math.sin(yaw); const lx = rx * c - rz * s, lz = rx * s + rz * c; return Math.abs(lx) < 2.95 && Math.abs(lz) < 1.35; });
type GSpec = { c: V3; l: V3; half: number; r0?: number; r1: number; n: number; shadow?: boolean; mid?: number; midN?: number; box?: [number, number, number, number, number]; pressed?: boolean; dry?: number };
const GR: Record<number, GSpec> = {
  1: { c: [-9.2, 0.5, 10.2], l: [-2.4, 1.9, -6], half: 0.6, r1: 14, n: 70000, mid: 45, midN: 60000 },
  2: { c: [8.6, 1.15, -0.6], l: [18, 1, -7.5], half: 0.85, r1: 10, n: 50000, mid: 26, midN: 30000 },
  4: { c: [-7.4, 0.42, 12.9], l: [-11.2, 2.2, 6.6], half: 0.65, r1: 9, n: 50000, mid: 22, midN: 20000 },
  5: { c: [-10.9, 1.45, 13.1], l: [-8.3, 1.25, 9.5], half: 0.65, r1: 7, n: 40000, mid: 18, midN: 20000 },
  6: { c: [4.6, 1.45, 10.4], l: [3, 1.9, 16.5], half: 0.8, r1: 8, n: 30000, box: [-30, 32, 12, 50, 45000], dry: 0.25 },
  9: { c: [9.4, 0.62, -0.8], l: [10.6, 1.25, -5.6], half: 0.65, r1: 7, n: 50000, mid: 18, midN: 20000 },
  10: { c: [19, 2.9, -7], l: [22, 2, -9], half: 1.6, r1: 9, n: 25000, shadow: false, box: [0, 32, -22, 16, 50000] },
  15: { c: [LANE_X + 0.6, 1.25, -5], l: [LANE_X, 1.15, 8], half: 0.55, r1: 28, n: 45000 },
  16: { c: [-46.7, 1.6, -13.6], l: [-35.5, 2.1, -11.8], half: 0.4, r0: 2.6, r1: 20, n: 50000 },
  17: { c: [-37.9, 1.0, -8.9], l: [-35.6, 1.85, -12.2], half: 0.65, r1: 9, n: 45000, mid: 20, midN: 15000 },
  18: { c: [-48.9, 1.75, -15.9], l: [-36, 1.7, -12.6], half: 0.4, r0: 4.0, r1: 20, n: 45000 },
  19: { c: [-12, 4.2, 4.5], l: [4, 1.0, -30], half: 0.7, r1: 40, n: 70000, shadow: false },
  20: { c: [10.8, 1.35, 11.4], l: [4.6, 0.7, 5.4], half: 0.75, r1: 12, n: 50000, mid: 30, midN: 25000 },
  21: { c: [1.5, 2.6, 12.5], l: [-2, 3.2, -100], half: 0.55, r1: 40, n: 60000, shadow: false },
  29: { c: [-1.4, 0.42, -12.6], l: [0.3, 0.05, -19], half: 0.75, r1: 10, n: 50000, pressed: true, box: [-36, 36, -56, -8, 90000] },
};
const grassFor = (n: number) => memo('grass' + n, () => {
  const g = GR[n]; if (!g) return [] as THREE.Object3D[];
  const out: THREE.Object3D[] = [];
  const ok = (pl: (r: () => number) => [number, number] | null) => (r: () => number) => { const p = pl(r); return p && clear(p[0], p[1], !!g.pressed) ? p : null; };
  const base = { yAt: hAt, w: [0.014, 0.026] as [number, number], hue: [0.2, 0.27] as [number, number], sat: [0.55, 0.85] as [number, number], lig: [0.3, 0.46] as [number, number], dry: g.dry ?? 0.06, shadow: g.shadow ?? true };
  out.push(makeGrass({ ...base, n: g.n, seed: n * 7 + 1, place: ok(patchy(sector(g.c, g.l, g.half, g.r0 ?? 0.45, g.r1, 1.3), 1.3, 0.42)), h: [0.14, 0.46], tuft: [22, 0.08] }));
  out.push(makeGrass({ ...base, n: Math.round(g.n * 0.35), seed: n * 7 + 2, place: ok(sector(g.c, g.l, g.half, g.r0 ?? 0.45, g.r1 * 1.4, 1.3)), h: [0.05, 0.12] }));
  if (g.mid) out.push(makeGrass({ ...base, n: g.midN ?? 30000, seed: n * 7 + 3, place: ok(patchy(sector(g.c, g.l, g.half * 0.9, g.r1, g.mid, 1.4), 0.5, 0.45)), h: [0.14, 0.34], w: [0.03, 0.05], tuft: [16, 0.12], shadow: false }));
  if (g.box) { const [x0, x1, z0, z1, k] = g.box; out.push(makeGrass({ ...base, n: k, seed: n * 7 + 4, place: ok(patchy((r) => [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0)], 0.6, 0.4)), h: [0.1, 0.3], w: [0.03, 0.05], tuft: [14, 0.12], shadow: false })); }
  return out;
});
const Grass: React.FC<{ n: number }> = ({ n }) => <group>{grassFor(n).map((o, i) => <primitive key={i} object={o} />)}</group>;
// clover and buttercups in the near pasture
const flowersFor = (n: number) => memo('flw' + n, () => { const g = GR[n]; if (!g || n === 10 || n === 19 || n === 21) return null; const r = rng(n * 13); const pts: [number, number][] = []; const pl = sector(g.c, g.l, g.half, 0.5, Math.min(g.r1, 12), 1.3); while (pts.length < 220) { const p = pl(r); if (clear(p[0], p[1], !!g.pressed)) pts.push(p); }
  const geo = new THREE.CircleGeometry(0.5, 7); geo.rotateX(-PI / 2); const m = new THREE.MeshStandardMaterial({ color: '#F2D23A', roughness: 0.6, side: THREE.DoubleSide }); const im = new THREE.InstancedMesh(geo, m, pts.length); const ob = new THREE.Object3D();
  pts.forEach(([x, z], i) => { ob.position.set(x, 0.08 + r() * 0.24, z); ob.rotation.set((r() - 0.5) * 0.5, r() * 6, 0); const s = 0.025 * (0.6 + r() * 0.8); ob.scale.set(s, s, s); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix); if (i % 3 === 0) im.setColorAt(i, new THREE.Color('#F4F0E8')); }); im.receiveShadow = true; return im; });

// ---------------------------------------------------------------- mist: soft sheets lying in the low ground at dawn and first light
const Mist: React.FC<{ t: number; cam: V3; col: string; o: number }> = ({ t, cam, col, o }) => (
  <group>{Array.from({ length: 14 }, (_, k) => { const x = cam[0] + (rnd(k * 3.1) - 0.5) * 90 + t * 0.25, z = cam[2] - 10 - rnd(k * 5.3) * 110; return <mesh key={k} position={[x, 0.4 + rnd(k) * 1.4, z]} rotation={[-PI / 2, 0, rnd(k * 7) * 6]} renderOrder={3}>
    <planeGeometry args={[30 + rnd(k * 2) * 30, 18 + rnd(k * 4) * 16]} /><meshBasicMaterial map={puffTex()} color={col} transparent opacity={o * (0.5 + 0.5 * rnd(k * 9))} depthWrite={false} fog={false} /></mesh>; })}</group>
);
// the far layer: a farm and the village church spire in the haze
const Village: React.FC = () => {
  const stone = tm('vStone', null, { color: '#B8AE98', rough: 0.95 }), slate = tm('vSlate', null, { color: '#4A4E58', rough: 0.6 });
  return (
    <group>
      <group position={[-70, hAt(-70, -390), -390]}>
        <Box p={[0, 7, 0]} s={[8, 14, 22]} m={stone} /><Box p={[0, 24, -8]} s={[6, 20, 6]} m={stone} />
        <mesh position={[0, 42, -8]} material={slate}><coneGeometry args={[4.2, 18, 8]} /></mesh>
        <mesh position={[0, 16, 0]} rotation={[0, 0, 0]} material={slate}><coneGeometry args={[7, 6, 4]} /></mesh>
        {[[-22, 10], [16, -4], [-14, -26], [24, 18], [-30, -10]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Box p={[0, 3.5, 0]} s={[9, 7, 7]} m={stone} /><mesh position={[0, 9, 0]} rotation={[0, PI / 4, 0]} material={slate}><coneGeometry args={[7, 4, 4]} /></mesh></group>)}
      </group>
      <group position={[180, hAt(180, -210), -210]} rotation={[0, 0.4, 0]}>
        <Box p={[0, 3.5, 0]} s={[16, 7, 7]} m={stone} /><mesh position={[0, 9, 0]} rotation={[0, PI / 4, 0]} scale={[1.6, 1, 0.75]} material={slate}><coneGeometry args={[7, 4, 4]} /></mesh>
        <Box p={[14, 3, 4]} s={[9, 6, 10]} m={tm('vBarn', null, { color: '#8A6A50', rough: 0.95 })} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- the decoy park and the shot-specific action
// S5: the half-pumped decoy's soft barrel, draped from the mantlet over the glacis to the sergeant's hand. He squeezes it on
// "BALLOONS" and the tip slips out and falls (eased in, like gravity), then hangs off the nose and stays (no wobble).
const LimpGun: React.FC<{ t: number; actors: Actor[]; cam: V3 }> = ({ t, actors, cam }) => {
  const a = actors.find((x) => x.id.startsWith('sg'));
  const hand: V3 = a ? handWorld(a, cam, 'R', 0.06) : [-7.86, 0.88, 9.58];
  const u = clamp((t - (T.BALLOONS + 0.02)) / 0.24), f = u * u;            // the fall
  const z = DEC5[2];
  const tip: V3 = [lerp(hand[0] + 0.04, -7.9, f), lerp(hand[1] + 0.02, 0.32, f), lerp(hand[2], z + 0.05, f)];
  const pts: V3[] = [[-5.885, 1.8, z], [-6.3, 1.72, z], [-6.78, 1.6, z], [-7.3, lerp(1.34, 1.27, f), z], [lerp(-7.62, -7.74, f), lerp(1.12, 1.06, f), lerp(z - 0.01, z, f)], tip];
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 48, 0.078, 14, false), [pts.map((q) => q.join(',')).join(';')]);
  const m = decoyPaint();
  return (
    <group>
      <mesh geometry={g} material={m} castShadow receiveShadow />
      {/* the soft muzzle cap at the tip */}
      <mesh position={tip} material={m} castShadow><sphereGeometry args={[0.082, 14, 10]} /></mesh>
    </group>
  );
};

// the rolled-up skin (S20): a deflated decoy lying flat, rolled from its nose into a fat cylinder
const skinM = () => tm('skinM', ct('skinT', 256, 256, (g, r) => { g.fillStyle = '#5E6040'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '30,32,20' : '140,140,100'},0.45)`; g.lineWidth = 2 + r() * 3; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 20, y + (r() - 0.5) * 40, x + 40, y + (r() - 0.5) * 40, x + 70, y); g.stroke(); } }), { rough: 0.55, bump: 1.6, side: THREE.DoubleSide });
const RollSkin: React.FC<{ t: number; actors: Actor[]; cam: V3 }> = ({ t, actors, cam }) => {
  const tz = TOSS(); const a = actors.find((x) => x.id.startsWith('art'));
  const k = sprog(t, cutOf(20), tz.lift - 0.05);               // how far rolled
  const rr = 0.12 + 0.2 * Math.sqrt(k), x0 = 9.2, xEnd = ART20[0] + 0.75;
  const xr = lerp(x0, xEnd, k);
  let p: V3 = [xr, rr, ROLL[2]], rot = (x0 - xr) / rr, up = 0;
  if (t >= tz.lift - 0.05 && a) { const hL = handWorld(a, cam, 'L'), hR = handWorld(a, cam, 'R'); const hp: V3 = [(hL[0] + hR[0]) / 2, (hL[1] + hR[1]) / 2 + 0.12, (hL[2] + hR[2]) / 2]; up = 1;
    if (t < tz.throw) p = hp;
    else { const u = clamp((t - tz.throw) / (tz.land - tz.throw)), bx = truck20X(t) + 1.3, by = 1.42, bz = TRUCK20[2]; p = [lerp(hp[0], bx, u), lerp(hp[1], by, u) + 1.1 * 4 * u * (1 - u), lerp(hp[2], bz, u)]; rot += u * 4; if (u >= 1) p = [bx, by, bz]; } }
  return (
    <group>
      {/* the flat remainder, shrinking as it rolls up */}
      {k < 0.98 && <mesh position={[(xr + x0 + 3.0) / 2 + (x0 - xr) * 0, 0.02, ROLL[2]]} rotation={[-PI / 2, 0, 0]} scale={[1 - k * 0.95, 1, 1]} material={skinM()} receiveShadow><planeGeometry args={[x0 + 3.0 - xr, 2.4, 12, 4]} /></mesh>}
      <group position={p} rotation={[up ? 0.2 : 0, up ? 0.6 : 0, -rot]}>
        <mesh rotation={[PI / 2, 0, 0]} material={skinM()} castShadow><cylinderGeometry args={[rr, rr, 2.35, 18]} /></mesh>
        {[1, -1].map((s) => <mesh key={s} position={[0, 0, s * 1.18]} material={skinM()}><circleGeometry args={[rr, 18]} /></mesh>)}
        {[0.6, -0.6].map((z) => <mesh key={'s' + z} position={[0, 0, z]} rotation={[PI / 2, 0, 0]} material={tm('strapM', null, { color: '#2A2620', rough: 0.7 })}><torusGeometry args={[rr + 0.01, 0.012, 6, 20]} /></mesh>)}
      </group>
    </group>
  );
};
// gun flashes beyond the horizon (S21): a pulse every few tenths of a second at a different place
const FLASH_T = Array.from({ length: 22 }, (_, k) => [cutOf(21) + 0.05 + k * 0.115 + rnd(k * 2.3) * 0.08, -160 + rnd(k * 5.1) * 300, -420 - rnd(k * 1.7) * 220] as [number, number, number]);
export const flashAt = (t: number) => { let f = 0; for (const [a] of FLASH_T) { const u = t - a; if (u >= 0 && u < 0.35) f = Math.max(f, Math.exp(-u * 12)); } return f; };
const Flashes: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => (
  <group>{FLASH_T.map(([a, x, z], k) => { const u = t - a; if (u < 0 || u > 0.35) return null; const o = Math.exp(-u * 12); return <group key={k}>
    <Glow p={[x, 16 + rnd(k) * 10, z]} s={170 + rnd(k * 3) * 90} col="#FFA050" o={0.85 * o} cam={cam} />
    <Glow p={[x, 9, z]} s={60} col="#FFE0A0" o={o} cam={cam} /></group>; })}
    {/* the front never quite goes dark: a low band of far fires along the horizon between the flashes */}
    {Array.from({ length: 7 }, (_, k) => { const x = -220 + k * 70 + rnd(k * 6.1) * 30, z = -520 - rnd(k * 2.9) * 120, fl = 0.75 + 0.25 * Math.sin(t * (5 + k) + k); return <Glow key={'em' + k} p={[x, 10, z]} s={110} col="#FF6A28" o={0.4 * fl} cam={cam} />; })}</group>
);

// ---------------------------------------------------------------- lights
const LOOK: Record<string, SkyLook> = {
  dawn: { zen: '#4E68C0', hor: '#FFC8A0', low: '#C8A8A0', cloud: '#C8A8C0', cloudLit: '#FFD8B0', glow: '#FFB070', ld: [-0.42, 0.2, -0.88], cover: 0.32, stars: 0 },
  day: { zen: '#2E62D0', hor: '#BCD6F2', low: '#A8B8C8', cloud: '#D8DEE8', cloudLit: '#FFFFFF', glow: '#FFF0D0', ld: [0.62, 0.58, 0.28], cover: 0.36, stars: 0 },
  morning: { zen: '#3264D0', hor: '#C8DCF0', low: '#A8B8C8', cloud: '#D8DCE8', cloudLit: '#FFFCF0', glow: '#FFE8C0', ld: [0.55, 0.42, -0.48], cover: 0.36, stars: 0 },
  night: { zen: '#060A22', hor: '#262C5E', low: '#141630', cloud: '#161A36', cloudLit: '#5A62A0', glow: '#4A5AA8', ld: [-0.3, 0.6, -0.6], cover: 0.3, stars: 0.7 },
  first: { zen: '#323C8A', hor: '#F2A8A0', low: '#6A6080', cloud: '#6E6288', cloudLit: '#FFB8A8', glow: '#FF9A80', ld: [0.72, 0.12, -0.6], cover: 0.36, stars: 0.12 },
};
export const fieldFx = (t: number, cam: V3, actors: Actor[]): Fx[] => {
  const pal = palIdOf(t), n = shotNo(t), lead = actors[0]?.pos;
  const at: V3 = lead ? [lead[0], 0, lead[2]] : [cam[0], 0, cam[2] - 6];
  const box = n === 6 || n === 19 || n === 21 || n === 29 || n === 10 ? 40 : n === 16 || n === 18 ? 14 : 9;
  const sunAt: V3 = n === 6 ? [3, 0, 26] : n === 19 || n === 21 ? [0, 0, -22] : n === 29 ? [0, 0, -24] : n === 10 ? [18, 0, -6] : n === 2 || n === 9 ? [11, 0, -5] : at;
  if (pal === 'night') {
    const fl = n === 21 ? flashAt(t) : 0;
    return [
      { dir: [-0.3, 0.6, -0.6], at: sunAt, box, col: '#9AACFF', i: 0.75, rim: 1.2, shadow: true, cardCol: '#A8B4FF' },
      n === 10 ? { pos: [SPK[0] - 0.6, 2.45, SPK[2] + 0.2], col: '#FF9A50', i: 4, rim: 1.4, cardCol: '#FFB070' }
        : n === 19 ? { pos: [-7.3, 1.25, -16.3], col: '#FF5A3A', i: 6, rim: 1.5, shadow: true, cardCol: '#FF8A60' }
        : { dir: [0.05, 0.15, -1], at: [0, 0, -20], col: '#FFB060', i: 2.2 * fl, rim: 2 * fl },
    ];
  }
  const L = LOOK[pal];
  const p2 = palIdOf(t) === 'dawn' || pal === 'first' ? { pos: [cam[0] + 3, 3, cam[2] + 4] as V3, col: '#8A9AFF', i: 2, rim: 0.3 } : { pos: [cam[0] - 2, 4, cam[2] + 3] as V3, col: '#A8C0FF', i: 1.5, rim: 0.2 };
  const sunI = pal === 'dawn' ? 3.0 : pal === 'first' ? 1.6 : pal === 'morning' ? 3.1 : 3.2;
  const col = pal === 'dawn' ? '#FFC890' : pal === 'first' ? '#FFB8A0' : pal === 'morning' ? '#FFE4C0' : '#FFF0D8';
  return [{ dir: L.ld, at: sunAt, box, col, i: sunI, rim: pal === 'day' ? 0.15 : pal === 'morning' ? 0.5 : 1.4, shadow: true, cardCol: col }, p2];
};

// ---------------------------------------------------------------- the set
// flattened grass where a decoy stood: blades laid over one way, paler, soft-edged (S29)
const pressTex = () => ct('fPress', 256, 128, (g, r) => {
  g.clearRect(0, 0, 256, 128);
  for (let i = 0; i < 2600; i++) { const x = r() * 256, y = r() * 128, e = Math.min(x, 256 - x, y * 2, (128 - y) * 2) / 18; const a = Math.min(1, e) * (0.35 + 0.5 * r());
    g.strokeStyle = `rgba(${200 + r() * 40},${190 + r() * 40},${110 + r() * 40},${a})`; g.lineWidth = 1 + r() * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + r() * 8, y + (r() - 0.5) * 3); g.stroke(); }
});
export const Field: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t, cam, actors }) => {
  const n = shotNo(t), pal = palIdOf(t), night = pal === 'night', L = LOOK[pal];
  const c0 = cutOf(n);
  // the decoy park: present by day; rising one after another at night (S19); deflating at first light (S20); gone at the end (S29)
  const order = DECOYS.map((d, i) => [d[0] + d[1] * 0.3, i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const decoyInf = (i: number) => n === 19 ? sprog(t, c0 + 0.1 + order.indexOf(i) * 0.1, c0 + 0.7 + order.indexOf(i) * 0.1) : n === 20 ? 1 - 0.75 * sprog(t, c0 + order.indexOf(i) * 0.08, c0 + 1.2 + order.indexOf(i) * 0.08) : 1;
  const parkOn = n !== 29 && n !== 15;
  // the decoy being pumped up (S2 partly, S9 to full on "air", and full by S10)
  const infK = n === 1 ? 0.04 : n === 2 ? lerp(0.32, 0.6, prog(t, c0, cutOf(3))) : n === 9 ? lerp(0.58, 1.0, sprog(t, c0, T.air - 0.06)) : 1;
  const wob = n === 9 && t > T.air - 0.06 ? t - (T.air - 0.06) : -1;
  const showLift = n >= 16 && n <= 18;
  const skyFlash = n === 21 ? flashAt(t) * 0.45 : 0;
  return (
    <group>
      <Sky t={t} cam={cam} look={L} flash={skyFlash} />
      {pal === 'dawn' && <Orb cam={cam} dir={L.ld} col="#FFE0B0" r={38} glow={7} />}
      {pal === 'first' && <Orb cam={cam} dir={[0.72, 0.03, -0.6]} col="#FFB890" r={40} glow={6} />}
      {night && <Orb cam={cam} dir={[-0.3, 0.6, -0.6]} col="#E8ECFF" r={26} glow={5} />}
      <mesh geometry={groundGeo()} material={groundM()} receiveShadow />
      <Hedges />
      <Trees cam={cam} />
      <FieldGate />
      <Village />
      <Grass n={n} />
      {flowersFor(n) && <primitive object={flowersFor(n)!} />}
      {(pal === 'dawn' || pal === 'first') && <Mist t={t} cam={cam} col={pal === 'dawn' ? '#FFE8D8' : '#C8C0E0'} o={pal === 'dawn' ? 0.42 : 0.32} />}
      {n === 21 && <Flashes t={t} cam={cam} />}
      {/* the camp to the south */}
      {(n === 6 || n === 20 || n === 4 || n === 5 || n === 1 || n === 10 || n === 21) && <Camp cam={cam} />}
      {/* the decoy park */}
      {parkOn && DECOYS.map(([x, z, yaw, net], i) => { const inf = decoyInf(i); return <group key={i}>
        <Sherman p={[x, 0, z]} yaw={yaw} rubber inf={inf} droop={0.04 + 0.05 * rnd(i)} />
        {net && n !== 19 && n !== 20 && <CamoNet p={[x, 0, z]} yaw={yaw} k={'n' + (i % 3)} />}
      </group>; })}
      {/* the pressed grass where they stood (S29), and the artist's red brush, left behind */}
      {n === 29 && DECOYS.map(([x, z, yaw], i) => <group key={'pr' + i} position={[x, 0.015, z]} rotation={[0, yaw, 0]}>
        {[1.08, -1.08].map((zz) => <mesh key={zz} position={[0, 0.002, zz]} rotation={[-PI / 2, 0, 0]}><planeGeometry args={[5.6, 0.46]} /><meshStandardMaterial map={pressTex()} color="#5A6A2A" roughness={0.9} transparent opacity={0.92} depthWrite={false} /></mesh>)}
        <mesh position={[0, -0.003, 0]} rotation={[-PI / 2, 0, 0]}><planeGeometry args={[5.4, 2.3]} /><meshStandardMaterial map={pressTex()} color="#C8C878" roughness={0.95} transparent opacity={0.62} depthWrite={false} /></mesh>
      </group>)}
      {n === 29 && <group position={[0.1, 0.035, -17.2]} rotation={[0, 0.7, 0.04]}>
        <Cyl p={[0, 0, 0]} r0={0.012} r1={0.009} h={0.26} m={tm('brushHandle', null, { color: '#C8A060', rough: 0.4 })} rot={[0, 0, PI / 2]} />
        <Cyl p={[0.15, 0, 0]} r0={0.014} h={0.04} m={tm('ferrule', null, { color: '#B8BCC0', rough: 0.25, metal: 0.9 })} rot={[0, 0, PI / 2]} />
        <mesh position={[0.2, 0, 0]} rotation={[0, 0, -PI / 2]} material={tm('bristleRed', null, { color: '#C8282E', rough: 0.35 })}><coneGeometry args={[0.016, 0.07, 10]} /></mesh>
        <mesh position={[0.27, -0.03, 0.02]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.03, 12]} /><meshStandardMaterial color="#B8222A" roughness={0.2} /></mesh>
      </group>}
      {/* S1: the artist's load, balanced on his helmet */}
      {n === 1 && <Sherman p={[carryX(t), 0, CARRY_Z]} yaw={0} rubber inf={1} lift={2.12} roll={0.02 * Math.sin(t * 2.2)} droop={0.05} />}
      {/* the pumped decoy, the compressor and its hose */}
      {(n <= 10 || n === 19) && n !== 3 && <Sherman p={INF} yaw={0} rubber inf={infK} wob={wob} droop={n === 9 ? 0.02 : 0.05} />}
      {(n <= 10) && <Compressor p={COMP} yaw={0} t={t} on={n === 2 || n === 9} hoseTo={[INF[0] - 2.65 - COMP[0], 0.45, INF[2] + 0.75 - COMP[2]]} />}
      {/* the sound half-track */}
      {(n <= 10 || n === 19) && <SpeakerTrack p={SPK} yaw={SPK_YAW} horn={SPK_HORN} t={t} lights={night ? 1 : 0} blast={n === 10 ? 1 : 0} />}
      {/* a real tank and the half-pumped decoy whose barrel flops */}
      {(n === 4 || n === 5) && <Sherman p={REAL} yaw={REAL_YAW} hatch />}
      {(n === 4 || n === 5) && <Sherman p={DEC5} yaw={PI} rubber inf={0.72} droop={0.12} noGun={n === 5} />}
      {n === 5 && <LimpGun t={t} actors={actors} cam={cam} />}
      {/* the lane: the farmers' bikes (S15 riding, S18 at the gate) */}
      {n === 15 && [0, 1].map((k) => <Bike key={k} p={[RIDE_X[k], 0, rideZ(t, k as 0 | 1)]} yaw={PI / 2} spin={rideZ(t, k as 0 | 1) / 0.34} basket={k === 0} lean={0.03 * Math.sin(t * 4.5 + k)} />)}
      {(n === 16 || n === 18) && <Bike p={[-45.9, 0, -17.0]} yaw={0.3} lean={-0.22} basket />}
      {n === 18 && <Bike p={BIKE18} yaw={0} lean={-bikeFall(t)} />}
      {/* the four carry a decoy across the field */}
      {showLift && <Sherman p={[LIFT[0], 0, liftZ(t)]} yaw={PI / 2} rubber inf={1} lift={LIFT_Y} droop={0.1} />}
      {/* S20: the last skin rolled up and thrown in the truck, which drives off */}
      {n === 20 && <RollSkin t={t} actors={actors} cam={cam} />}
      {n === 20 && <Truck p={[truck20X(t), 0, TRUCK20[2]]} yaw={PI} spin={Math.max(0, -1.2 - truck20X(t)) / 0.47} tail={t < TRUCK_GO() ? 1 : 1 - clamp((t - TRUCK_GO()) / 0.4)} />}
      {/* the night work lamp at the first row (S19), hooded red */}
      {/* the hooded red work lamp on its stake, beside the artist (not between him and the lens) */}
      {n === 19 && <group position={[-7.3, 0, -16.3]}><Cyl p={[0, 0.65, 0]} r0={0.025} h={1.3} m={tm('lampPole', null, { color: '#3A3A30', rough: 0.7 })} />
        <Cyl p={[0, 1.38, 0]} r0={0.05} r1={0.1} h={0.12} m={tm('lampHood', null, { color: '#2A2A22', rough: 0.6, metal: 0.4 })} />
        <mesh position={[0, 1.3, 0]}><sphereGeometry args={[0.06, 12, 10]} /><meshStandardMaterial color="#FF5A3A" emissive="#FF3A1A" emissiveIntensity={6} toneMapped={false} /></mesh>
        <Glow p={[0, 1.3, 0]} s={0.9} col="#FF5A3A" o={0.55} cam={[cam[0] + 7.3, cam[1], cam[2] + 16.3]} /></group>}
      {void DURATION}
    </group>
  );
};
export const _glow = glowTex;
