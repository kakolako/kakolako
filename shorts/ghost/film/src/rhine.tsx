// THE RHINE, March 1945 (references in PRODUCTION_BRIEF.md, section 3): the flat river meadows on the west bank (early spring,
// grass still dun, pollard willows and bare poplars), the river about 150 m wide here, dark and fast; downstream the wrecked
// road bridge (stone piers, steel truss spans fallen into the water); the east bank's levee, a ruined riverside town burning in
// the dark, the enemy's field guns dug in behind the levee. On the west bank the Ghost Army's display: rows of rubber tanks, the
// sound half-tracks, flash pots. Upstream at dawn, the engineers' M2 treadway bridge on pneumatic floats, the real army crossing.
import React from 'react';
import * as THREE from 'three';
import { V3, T, shotNo, clamp, rnd, palIdOf, cutOf, lerp, sprog, RDECOYS, RSPK, OFFI, GUNS, BANK_W, BANK_E, WATER_Y, RBRIDGE_Z, PONT_Z, DECK_Y, bridgeY } from './cues';
import type { Fx } from './fx';
import { tm, stoneTex } from './tex3';
import { ct, puffTex, plankTex, glowTex } from './tex2';
import { Box, Cyl, Glow } from './icekit';
import { Sky, Orb, SkyLook } from './sky';
import { fbm2, makeTerrain, makeGrass, groundTex, buildTree, barkMaterial, rng } from './nature';
import { Sherman, SpeakerTrack, Truck, Jeep } from './vehicles';
import { ART27 } from './cast';

const PI = Math.PI;
const memoK = new Map<string, unknown>();
const memo = <X,>(k: string, f: () => X): X => { if (!memoK.has(k)) memoK.set(k, f()); return memoK.get(k) as X; };

// ---------------------------------------------------------------- the land and the river
const hAt = (x: number, z: number) => {
  const swell = 0.25 * (fbm2(x * 0.02, z * 0.02, 3) - 0.5);
  if (x < BANK_W) { const far = clamp((BANK_W - 60 - x) / 200); return far * (swell * 6 + far * 4); }
  if (x < BANK_W + 8) return lerp(0, -3, clamp((x - BANK_W) / 8) ** 0.8);
  if (x < BANK_E - 8) return -3;
  if (x < BANK_E) return lerp(-3, 0.6, (x - (BANK_E - 8)) / 8);
  if (x < BANK_E + 5) return 0.6 - 0.6 * ((x - BANK_E) / 5) ** 2;
  const far = clamp((x - BANK_E - 60) / 260); return far * (swell * 6 + far * 6);
};
const groundGeo = () => memo('rGround', () => { const g = makeTerrain(1400, 460, (x, z) => hAt(x + 720, z + 60), (x, z, y) => { const X = x + 720, Z = z + 60; const k = 0.88 + 0.24 * fbm2(X * 0.05, Z * 0.05);
  const mud = X > BANK_W - 2 && X < BANK_E + 2 ? 1 : 0; let c = new THREE.Color(0.5 * k, 0.5 * k, 0.32 * k); if (mud) c = new THREE.Color(0.36, 0.3, 0.24); if (X > 860 && X < 1020 && Math.abs(Z - 20) < 220) c.lerp(new THREE.Color(0.42, 0.4, 0.38), 0.6); void y; return c; }); g.translate(720, 0, 60); return g; });
const groundM = () => memo('rGroundM', () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, map: groundTex('#E8E4D0', ['#B8B090', '#D8D0A8', '#A89870', '#C8C0A0', '#8A8A60'], 11, 200) }); m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `vec4 sampledDiffuseColor = texture2D(map, vMapUv); sampledDiffuseColor = mix(sampledDiffuseColor, vec4(0.8, 0.78, 0.68, 1.0), smoothstep(40.0, 200.0, length(vViewPosition))); diffuseColor *= sampledDiffuseColor;`); }; return m; });
// the water: a dark mirror (the light kit's floor pass reflects the banks, the bridge, the sky), wind ripples in the bump
const rippleTex = () => ct('rRipple', 512, 512, (g, r) => { g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1400; i++) { const x = r() * 512, y = r() * 512, w = 20 + r() * 60; g.strokeStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.12 + r() * 0.2})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 3, x + w, y); g.stroke(); } }, { repeat: [1, 1] });
const waterM = (night: boolean) => memo('rWaterM' + night, () => { const tx = rippleTex().clone(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(60, 160); tx.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ color: night ? '#0E1626' : '#3A4A58', roughness: 0.12, metalness: 0.2, bumpMap: tx, bumpScale: 0.6, envMapIntensity: 1.2 }); m.name = 'rhWater'; return m; });
const Water: React.FC<{ night: boolean }> = ({ night }) => (
  <mesh position={[(BANK_W + BANK_E) / 2, WATER_Y, 60]} rotation={[-PI / 2, 0, 0]} material={waterM(night)} receiveShadow><planeGeometry args={[BANK_E - BANK_W + 6, 1400]} /></mesh>
);
// the light on the water: the moon's (or the sun's) glitter path, a column of soft sparks from the light toward the lens
const Glitter: React.FC<{ cam: V3; dir: V3; col: string; o: number }> = ({ cam, dir, col, o }) => {
  const az = Math.atan2(dir[0], dir[2]);
  return <group>{Array.from({ length: 90 }, (_, k) => { const d = 20 + Math.pow(rnd(k * 1.9), 1.6) * 260, lat = (rnd(k * 4.1) - 0.5) * (4 + d * 0.06); const x = cam[0] + Math.sin(az) * d + Math.cos(az) * lat, z = cam[2] + Math.cos(az) * d - Math.sin(az) * lat;
    if (x < BANK_W + 2 || x > BANK_E - 2) return null; const s = 0.5 + d * 0.02;
    return <mesh key={k} position={[x, WATER_Y + 0.02, z]} rotation={[-PI / 2, 0, az + PI / 2]} renderOrder={4}><planeGeometry args={[s * 3, s * 0.35]} /><meshBasicMaterial map={glowTex()} color={col} transparent opacity={o * (0.4 + 0.6 * rnd(k * 7)) * clamp(Math.atan2(cam[1] - WATER_Y, d) / 0.4) ** 1.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>; })}</group>;
};

// ---------------------------------------------------------------- grass (dun, early spring) near the lenses
const sector = (cam: V3, look: V3, half: number, r0: number, r1: number, pw = 1.4) => { const yaw = Math.atan2(look[0] - cam[0], look[2] - cam[2]); return (r: () => number): [number, number] => { const d = r0 + (r1 - r0) * Math.pow(r(), pw), a = yaw + (r() - 0.5) * 2 * half; return [cam[0] + Math.sin(a) * d, cam[2] + Math.cos(a) * d]; }; };
const GR: Record<number, { c: V3; l: V3; half: number; r1: number; n: number; shadow?: boolean }> = {
  23: { c: [628.4, 1.1, 9.8], l: [624.6, 1.9, 5.0], half: 0.9, r1: 16, n: 50000, shadow: false },
  24: { c: [642.2, 1.2, -8.6], l: [636.9, 2.6, -16.4], half: 0.7, r1: 14, n: 40000, shadow: false },
  25: { c: [818.6, 1.75, 6.0], l: [700, 2.6, 2.0], half: 0.6, r1: 12, n: 30000, shadow: false },
  26: { c: [636, 1.5, 284], l: [700, 0.2, 302], half: 0.6, r1: 10, n: 40000 },
  27: { c: [631.7, 1.4, 288.7], l: [636, 1.0, 294], half: 0.8, r1: 12, n: 50000 },
};
const grassFor = (n: number) => memo('rGrass' + n, () => { const g = GR[n]; if (!g) return [] as THREE.Object3D[]; const base = { yAt: hAt, w: [0.014, 0.026] as [number, number], hue: [0.12, 0.2] as [number, number], sat: [0.35, 0.6] as [number, number], lig: [0.3, 0.48] as [number, number], dry: 0.4, shadow: g.shadow ?? true };
  const ok = (pl: (r: () => number) => [number, number]) => (r: () => number) => { const p = pl(r); return (p[0] < BANK_W + 1.5 || p[0] > BANK_E + 0.5) && !(Math.abs(p[1] - PONT_Z) < 1.6 && p[0] > BANK_W - 8 && p[0] < BANK_W + 1) ? p : null; };
  return [makeGrass({ ...base, n: g.n, seed: n * 5, place: ok(sector(g.c, g.l, g.half, 0.4, g.r1)), h: [0.12, 0.42], tuft: [20, 0.08] }), makeGrass({ ...base, n: Math.round(g.n * 0.3), seed: n * 5 + 1, place: ok(sector(g.c, g.l, g.half, 0.4, g.r1 * 1.4)), h: [0.04, 0.1] })]; });

// ---------------------------------------------------------------- bare trees: poplar rows and pollard willows by the water
const treeGeo = (kind: 'poplar' | 'willow' | 'oak', v: number) => memo('rTree' + kind + v, () => buildTree({ seed: 7 + v * 13 + (kind === 'poplar' ? 100 : kind === 'willow' ? 200 : 0), trunkH: kind === 'poplar' ? 9 : kind === 'willow' ? 1.8 : 5, trunkR: kind === 'poplar' ? 0.3 : kind === 'willow' ? 0.4 : 0.38, limbs: kind === 'willow' ? 9 : 5, depth: kind === 'willow' ? 2 : 4, lenK: kind === 'poplar' ? 0.55 : 0.7, spread: kind === 'poplar' ? [0.25, 0.3, 0.3, 0.3] : kind === 'willow' ? [0.5, 0.4] : [0.9, 0.8, 0.75, 0.7], up: kind === 'poplar' ? 0.6 : 0.35, wobble: 0.3, leafR: [0.01, 0.02], cardsPerM2: 0, card: 0.1, leafCol: [[0.1, 0.3, 0.3]], flare: 0.6, minY: 99 }).wood);
const barkM = () => memo('rBark', () => barkMaterial('#5A5448', '#2A2620', '#8A8478', 4));
const TREES: { p: V3; kind: 'poplar' | 'willow' | 'oak'; s: number; k: number }[] = (() => { const L: { p: V3; kind: 'poplar' | 'willow' | 'oak'; s: number; k: number }[] = []; let k = 0;
  for (let z = -400; z < 520; z += 14 + rnd(z) * 10) { k++; L.push({ p: [585 + rnd(k) * 6, 0, z], kind: 'poplar', s: 0.9 + rnd(k * 2) * 0.3, k }); }
  for (let z = -380; z < 520; z += 22 + rnd(z * 3) * 14) { k++; if (Math.abs(z - PONT_Z) < 12 || Math.abs(z) < 50) continue; L.push({ p: [BANK_W - 2.5 - rnd(k) * 3, 0, z], kind: 'willow', s: 0.9 + rnd(k * 5) * 0.4, k }); }
  for (let z = -380; z < 520; z += 18 + rnd(z * 7) * 12) { k++; if (Math.abs(z - PONT_Z) < 14) continue; L.push({ p: [BANK_E + 8 + rnd(k) * 6, 0, z], kind: rnd(k * 9) < 0.5 ? 'willow' : 'oak', s: 0.9 + rnd(k * 3) * 0.3, k }); }
  return L; })();
const Trees: React.FC<{ cam: V3 }> = ({ cam }) => (
  <group>{TREES.filter((tr) => Math.hypot(tr.p[0] - cam[0], tr.p[2] - cam[2]) < 420).map((tr) => <mesh key={tr.k} geometry={treeGeo(tr.kind, tr.k % 4)} material={barkM()} position={[tr.p[0], hAt(tr.p[0], tr.p[2]), tr.p[2]]} scale={tr.s} rotation={[0, rnd(tr.k) * 6, 0]} castShadow receiveShadow />)}</group>
);

// ---------------------------------------------------------------- the wrecked road bridge downstream
const steelM = () => tm('rSteel', null, { color: '#4A4440', rough: 0.6, metal: 0.6 });
const truss = (len: number) => memo('rTruss' + len, () => { const parts: THREE.BufferGeometry[] = []; const bar = (a: V3, b: V3, r = 0.18) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = d.length(); const g = new THREE.BoxGeometry(r, L, r); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); parts.push(g); };
  const n = 8, h = 7, w = 4.5; for (const s of [-w, w]) { bar([0, 0, s], [len, 0, s], 0.35); bar([0, h * 0.4, s], [len / 2, h, s], 0.3); bar([len / 2, h, s], [len, h * 0.4, s], 0.3); for (let i = 1; i < n; i++) { const x = (i / n) * len, y = h * (0.4 + 0.6 * (1 - Math.abs(i / n - 0.5) * 2)); bar([x, 0, s], [x, y, s]); bar([x, 0, s], [x + len / n, h * (0.4 + 0.6 * (1 - Math.abs((i + 1) / n - 0.5) * 2)), s], 0.14); } }
  for (let i = 0; i <= n; i++) bar([(i / n) * len, 0, -w], [(i / n) * len, 0, w], 0.25);
  const pos: number[] = [], nor: number[] = [], idx: number[] = []; let off = 0; for (const g of parts) { const p = g.attributes.position as THREE.BufferAttribute, nn = g.attributes.normal as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(nn.getX(i), nn.getY(i), nn.getZ(i)); } for (let i = 0; i < g.index!.count; i++) idx.push(g.index!.getX(i) + off); off += p.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g; });
const RuinedBridge: React.FC = () => {
  const pier = tm('rPier', stoneTex('pier', '#8A8478'), { rough: 0.9, bump: 2, rep: [2, 3] });
  const piers = [648, 684, 720, 756, 792];
  return (
    <group position={[0, 0, RBRIDGE_Z]}>
      {piers.map((x) => <group key={x}><Box p={[x, -1.5, 0]} s={[5, 9, 12]} m={pier} /><mesh position={[x, -1.5, 6.8]} rotation={[0, PI / 4, 0]} material={pier}><boxGeometry args={[3.5, 9, 3.5]} /></mesh></group>)}
      {/* spans: whole, sagging into the water, broken off */}
      <mesh geometry={truss(36)} material={steelM()} position={[648, 3, 0]} castShadow />
      <mesh geometry={truss(36)} material={steelM()} position={[684, 3, 0]} rotation={[0.04, 0, -0.16]} castShadow />
      <mesh geometry={truss(36)} material={steelM()} position={[722, -2.4, 0]} rotation={[0.1, 0.06, 0.22]} castShadow />
      <mesh geometry={truss(36)} material={steelM()} position={[756, 3, 0]} rotation={[0, 0, -0.08]} castShadow />
      {[650, 790].map((x) => <Box key={'r' + x} p={[x - (x > 700 ? -6 : 6), 0.4, 0]} s={[12, 1.2, 9]} m={pier} />)}
    </group>
  );
};

// ---------------------------------------------------------------- the burning town on the east bank
const Town: React.FC<{ t: number; cam: V3; night: boolean }> = ({ t, cam, night }) => {
  const brick = tm('rBrick', stoneTex('brick', '#8A6A58'), { rough: 0.95, bump: 1.5, rep: [3, 3] }), dark = tm('rRuinDark', null, { color: '#2A2624', rough: 1 });
  return (
    <group>
      {Array.from({ length: 34 }, (_, k) => { const x = 832 + rnd(k * 2.1) * 130, z = -340 + rnd(k * 3.7) * 240, h = 5 + rnd(k * 5.3) * 12, w = 7 + rnd(k) * 8; const broken = rnd(k * 9.1) < 0.6;
        return <group key={k} position={[x, hAt(x, z), z]} rotation={[0, rnd(k * 4.4) * 0.4, 0]}>
          <Box p={[0, h / 2, 0]} s={[w, h, w * 0.8]} m={brick} />
          {broken ? <mesh position={[w * 0.2, h + 1.5, 0]} rotation={[0, 0, 0.5]} material={brick}><boxGeometry args={[w * 0.5, 3, w * 0.8]} /></mesh> : <mesh position={[0, h + 2, 0]} rotation={[0, PI / 4, 0]} material={dark}><coneGeometry args={[w * 0.72, 4, 4]} /></mesh>}
          {[-0.25, 0.25].map((xx) => <mesh key={xx} position={[xx * w, h * 0.6, -w * 0.41]} rotation={[0, PI, 0]}><planeGeometry args={[1, 1.4]} /><meshStandardMaterial color="#1A1210" emissive={night && broken ? '#FF6A20' : '#000000'} emissiveIntensity={night && broken ? 2.5 : 0} toneMapped={!night} /></mesh>)}
        </group>; })}
      {/* the church tower, its spire gone */}
      <group position={[884, hAt(884, -214), -214]}><Box p={[0, 14, 0]} s={[9, 28, 9]} m={brick} /><mesh position={[2, 29.5, 0]} rotation={[0, 0, 0.3]} material={brick}><boxGeometry args={[4, 3, 9]} /></mesh></group>
      {night && [[852, -168], [902, -236], [868, -292], [944, -158]].map(([x, z], i) => { const fl = 0.75 + 0.25 * Math.sin(t * (7 + i) + i * 2); return <group key={i}>
        <Glow p={[x, 8, z]} s={45} col="#FF7A30" o={0.55 * fl} cam={cam} /><Glow p={[x, 4, z]} s={14} col="#FFC070" o={0.8 * fl} cam={cam} />
        {Array.from({ length: 5 }, (_, j) => <mesh key={j} position={[x + j * 2 + t * 1.5 * (j % 2 ? 1 : 0.6), 14 + j * 9 + (t * 2) % 9, z]} rotation={[0, -PI / 2, 0]}><planeGeometry args={[18 + j * 5, 14 + j * 4]} /><meshBasicMaterial map={puffTex()} color="#2A2020" transparent opacity={0.5} depthWrite={false} /></mesh>)}
      </group>; })}
    </group>
  );
};

// ---------------------------------------------------------------- the enemy guns behind the levee (S25): a generic light field
// howitzer: shield, barrel and recuperator on the cradle, two spoked wheels, split trails spread; no markings
const gunM = () => tm('rGun', null, { color: '#5A5E52', rough: 0.6, metal: 0.4 });
const FIRE = () => [T.aimed - 0.02, T.aimed + 0.55, T.everything + 0.15, T.everything + 0.7];
const Gun: React.FC<{ p: V3; t: number; cam: V3; k: number }> = ({ p, t, cam, k }) => {
  const m = gunM(); const fire = FIRE().map((a) => a + k * 0.18); const last = fire.filter((a) => t >= a).pop(); const u = last !== undefined ? t - last : 9;
  const recoil = u < 0.25 ? 0.35 * Math.exp(-u * 14) : 0, flash = u < 0.12 ? 1 - u / 0.12 : 0;
  return (
    <group position={p} rotation={[0, PI, 0]}>
      {/* the gun points toward local +x (west after the turn) */}
      <Box p={[0.3, 1.0, 0]} s={[0.06, 1.3, 2.0]} m={m} />
      <group position={[-0.2 - recoil, 1.05, 0]} rotation={[0, 0, 0.12]}>
        <Cyl p={[1.4, 0, 0]} r0={0.07} r1={0.06} h={2.8} m={m} rot={[0, 0, PI / 2]} />
        <Cyl p={[0.7, -0.16, 0]} r0={0.1} h={1.6} m={m} rot={[0, 0, PI / 2]} />
        <Box p={[-0.3, -0.05, 0]} s={[0.8, 0.32, 0.36]} m={m} />
        <Cyl p={[2.85, 0, 0]} r0={0.1} h={0.25} m={m} rot={[0, 0, PI / 2]} />
        {flash > 0 && <group position={[3.2, 0, 0]}><Glow p={[0, 0, 0]} s={3.5 * flash + 1} col="#FFD090" o={flash} cam={[cam[0] - p[0], cam[1] - p[1] - 1.05, cam[2] - p[2]]} /></group>}
      </group>
      {[1, -1].map((s) => <group key={s} position={[0, 0.65, s * 0.85]}><mesh rotation={[PI / 2, 0, 0]} material={m} castShadow><torusGeometry args={[0.6, 0.06, 8, 24]} /></mesh>{Array.from({ length: 10 }, (_, i) => <Box key={i} p={[0, 0, 0]} s={[0.04, 1.15, 0.04]} r={[0, 0, (i * PI) / 10]} m={m} />)}</group>)}
      {[1, -1].map((s) => <Box key={'tr' + s} p={[-1.6, 0.3, s * 0.6]} s={[3.0, 0.14, 0.14]} r={[0, s * 0.3, 0.12]} m={m} />)}
      {/* the pit: a ring of earth and sandbags */}
      <mesh position={[0, 0.25, 0]} rotation={[-PI / 2, 0, 0]} material={tm('rPitEarth', null, { color: '#4A3E30', rough: 1 })}><ringGeometry args={[2.8, 4, 24]} /></mesh>
      {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * PI * 2; if (Math.cos(a) > 0.6) return null; return <mesh key={'sb' + i} position={[Math.cos(a) * 3.2, 0.22, Math.sin(a) * 3.2]} rotation={[0, -a, 0]} scale={[0.55, 0.22, 0.32]} material={tm('rSandbag', null, { color: '#8A7A5A', rough: 0.95 })} castShadow><sphereGeometry args={[1, 10, 8]} /></mesh>; })}
    </group>
  );
};
// the shells landing among the rubber tanks (S25): fire and dirt and smoke on the far bank, the decoys taking it
const HITS = () => [[618, -8, T.aimed + 0.35], [612, 14, T.aimed + 0.8], [626, 2, T.everything + 0.5], [608, -20, T.everything + 0.9], [622, 26, T.everything + 1.05]] as [number, number, number][];
const Hits: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => (
  <group>{HITS().map(([x, z, a], k) => { const u = t - a; if (u < 0) return null; const f = Math.exp(-u * 6);
    return <group key={k}>
      <Glow p={[x, 3 + u * 4, z]} s={22 * (0.5 + f)} col="#FFA040" o={0.95 * f} cam={cam} />
      <Glow p={[x, 2, z]} s={8} col="#FFF0C0" o={f} cam={cam} />
      {[0, 1, 2].map((j) => <mesh key={j} position={[x + j * 1.5, 3 + u * (3 + j * 2), z]} rotation={[0, PI / 2, 0]}><planeGeometry args={[8 + u * 10 + j * 3, 8 + u * 8]} /><meshBasicMaterial map={puffTex()} color="#3A3430" transparent opacity={clamp(0.7 - u * 0.25)} depthWrite={false} /></mesh>)}
    </group>; })}</group>
);
// the flash pots along the west bank (S24): powder flashes that fake the guns' muzzle flash, on the roar and the artillery
const POTS: [number, number, number][] = [[621.5, -24, 0], [615.5, -4, 0.12], [628.0, 8, 0.05], [619.5, 30, 0.2], [632.5, -30, 0.3], [611, 18, 0.24]];
const potFlash = (t: number, k: number) => { const fires = [T.roar - 0.05, T.artillery - 0.05, T.wrongPlace + 0.05, T.wrongPlace + 0.5]; let f = 0; for (const a of fires) { const u = t - (a + POTS[k][2]); if (u >= 0 && u < 0.4) f = Math.max(f, Math.exp(-u * 9)); } return f; };
const Pots: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => (
  <group>{POTS.map(([x, z], k) => { const f = potFlash(t, k); return <group key={k} position={[x, 0, z]}>
    <Cyl p={[0, 0.15, 0]} r0={0.18} r1={0.22} h={0.3} m={tm('rPot', null, { color: '#3A3A30', rough: 0.6, metal: 0.5 })} />
    {f > 0.02 && <><Glow p={[0, 1.2, 0]} s={9 * f + 2} col="#FFC070" o={f} cam={[cam[0] - x, cam[1], cam[2] - z]} /><Glow p={[0, 0.6, 0]} s={3} col="#FFFFFF" o={f} cam={[cam[0] - x, cam[1], cam[2] - z]} /></>}
  </group>; })}</group>
);

// ---------------------------------------------------------------- the M2 treadway bridge on pneumatic floats (S26, S27)
const floatM = () => tm('rFloat', null, { color: '#2E302A', rough: 0.55, bump: 0.4 });
const treadTex = () => ct('rTread', 256, 64, (g) => { g.fillStyle = '#5A5A52'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#3A3A34'; for (let x = 0; x < 256; x += 16) for (let y = 4; y < 64; y += 14) g.fillRect(x + 4, y, 8, 6); g.fillStyle = '#7A7A70'; g.fillRect(0, 0, 256, 4); g.fillRect(0, 60, 256, 4); });
const Pontoon: React.FC<{ t: number }> = ({ t }) => {
  const tread = tm('rTreadM', treadTex(), { rough: 0.5, metal: 0.6, bump: 1.4, rep: [40, 1] });
  const bob = (x: number) => 0.03 * Math.sin(t * 1.4 + x * 0.2);
  const xs: number[] = []; for (let x = BANK_W + 7; x < BANK_E - 6; x += 4.6) xs.push(x);
  return (
    <group position={[0, 0, PONT_Z]}>
      {xs.map((x) => <group key={x} position={[x, WATER_Y + bob(x), 0]}>
        <mesh rotation={[PI / 2, 0, 0]} scale={[0.8, 1, 0.45]} material={floatM()} castShadow receiveShadow><capsuleGeometry args={[0.9, 3.8, 6, 16]} /></mesh>
        <Box p={[0, 0.62, 0]} s={[0.25, 0.25, 3.6]} m={steelM()} />
      </group>)}
      {/* the two treadways, a ramp off each bank */}
      {[1.08, -1.08].map((z) => <group key={z}>
        <Box p={[(BANK_W + 6 + BANK_E - 6) / 2, DECK_Y - 0.06, z]} s={[BANK_E - BANK_W - 12, 0.12, 0.86]} m={tread} />
        {[[BANK_W, BANK_W + 6, 0, DECK_Y], [BANK_E - 6, BANK_E, DECK_Y, 0.4]].map(([a, b, ya, yb], i) => <Box key={i} p={[(a + b) / 2, (ya + yb) / 2 - 0.06, z]} s={[Math.hypot(b - a, yb - ya), 0.12, 0.86]} r={[0, 0, Math.atan2(yb - ya, b - a)]} m={tread} />)}
        {[-0.45, 0.45].map((e) => <Box key={e} p={[(BANK_W + BANK_E) / 2, DECK_Y + 0.02, z + e]} s={[BANK_E - BANK_W - 12, 0.08, 0.04]} m={steelM()} />)}
      </group>)}
      {/* guide ropes on stanchions */}
      {[2.0, -2.0].map((z) => <group key={'g' + z}>{xs.filter((_, i) => i % 2 === 0).map((x) => <Cyl key={x} p={[x, DECK_Y + 0.5, z]} r0={0.025} h={1.0} m={steelM()} />)}<Box p={[(BANK_W + BANK_E) / 2, DECK_Y + 0.95, z]} s={[BANK_E - BANK_W - 12, 0.02, 0.02]} m={tm('rRope', null, { color: '#8A7A5A', rough: 0.9 })} cast={false} /></group>)}
    </group>
  );
};
const bridgeSign = () => ct('rBridgeSign', 512, 320, (g) => { g.fillStyle = '#ECE8DA'; g.fillRect(0, 0, 512, 320); g.strokeStyle = '#1A1A16'; g.lineWidth = 10; g.strokeRect(8, 8, 496, 304); g.fillStyle = '#1A1A16'; g.textAlign = 'center'; g.font = '900 54px Arial'; g.fillText('TREADWAY BRIDGE', 256, 80); g.font = '800 40px Arial'; g.fillText('ONE WAY', 256, 140); g.fillText('15 M.P.H.', 256, 190); g.fillStyle = '#A8201E'; g.font = '800 34px Arial'; g.fillText('100 YD INTERVAL', 256, 250); g.fillStyle = '#1A1A16'; g.font = '700 26px Arial'; g.fillText('BY ORDER ENGRS', 256, 295); });

// ---------------------------------------------------------------- lights
const LOOK: Record<string, SkyLook> = {
  rnight: { zen: '#060A22', hor: '#2A2C58', low: '#141630', cloud: '#141834', cloudLit: '#5A62A0', glow: '#4A5AA8', ld: [0.45, 0.5, -0.7], cover: 0.35, stars: 0.6 },
  rdawn: { zen: '#4A62C0', hor: '#E8A888', low: '#B89890', cloud: '#B890A0', cloudLit: '#F0B890', glow: '#4A2A14', ld: [0.86, 0.05, 0.12], cover: 0.3, stars: 0 },
};
export const rhineFx = (t: number, cam: V3): Fx[] => {
  const pal = palIdOf(t), n = shotNo(t);
  if (pal === 'rdawn') {
    const at: V3 = n === 27 ? [ART27[0] + 1.5, 0, ART27[2] + 2] : [cam[0] + 14, 0, cam[2] + 6];
    return [{ dir: [0.86, 0.17, 0.12], at, box: n === 27 ? 9 : 30, col: '#FFC080', i: 3.0, rim: 1.6, shadow: true, cardCol: '#FFD0A0' }, { pos: [cam[0] - 4, 4, cam[2] - 3], col: '#8A9AFF', i: 2.4, rim: 0.3 }];
  }
  const L: Fx[] = [{ dir: [0.45, 0.5, -0.7], at: n === 25 ? [810, 0, 4] : n === 24 ? [637, 0, -15] : n === 23 ? [622, 0, 2] : [720, 0, -60], box: n === 22 ? 160 : n === 23 ? 40 : 14, col: '#9AACFF', i: 0.8, rim: 1.2, shadow: true, cardCol: '#A8B4FF' }];
  if (n === 24) { let best = 0, bi = 0; POTS.forEach((_, k) => { const f = potFlash(t, k); if (f > best) { best = f; bi = k; } }); L.push({ pos: [POTS[bi][0], 1.4, POTS[bi][1]], col: '#FFB060', i: 120 * best, rim: 2.5 * best }); L.push({ pos: [RSPK[0][0] - 0.6, 2.4, RSPK[0][2] + 1.6], col: '#FF9A50', i: 3, rim: 1.2 }); }
  if (n === 25) { const fl = FIRE().reduce((m, a) => { const u = t - a; return u >= 0 && u < 0.15 ? Math.max(m, 1 - u / 0.15) : m; }, 0); L.push({ pos: [GUNS[0][0] - 3.4, 1.2, GUNS[0][2]], col: '#FFC070', i: 60 * fl, rim: 2.5 * fl, cardCol: '#FFC890' }); L.push({ dir: [-0.92, 0.25, -0.1], at: [810, 0, 5], col: '#FF8A40', i: 0.6, rim: 1.4 }); }
  if (n === 23) L.push({ pos: [626.6, 1.6, 7.6], col: '#FF5A3A', i: 3, rim: 1.4 });
  if (n === 22) L.push({ dir: [1, 0.15, 0.1], at: [720, 0, -60], col: '#FF8A40', i: 0.4, rim: 0.5 });
  return L;
};

// ---------------------------------------------------------------- the set
export const Rhine: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const n = shotNo(t), pal = palIdOf(t), night = pal === 'rnight', L = LOOK[pal];
  const c0 = cutOf(n);
  // more decoy rows inland, for the crane's reveal of "six hundred"
  const extra: [number, number, number][] = n === 23 || n === 22 ? Array.from({ length: 30 }, (_, k) => [566 + (k % 5) * 8 + (Math.floor(k / 5) % 2) * 2, -40 + Math.floor(k / 5) * 14 + (k % 5) * 1.5, PI + (rnd(k) - 0.5) * 0.3]) : [];
  // the real tanks on the treadway at dawn, nose to tail at intervals, rolling east
  const tanks = n === 26 || n === 27 ? [0, 1, 2].map((k) => { const x = 668 + k * 34 + 2.4 * (t - cutOf(26)); return { x, y: bridgeY(x) }; }) : [];
  const r = rng(3); void r;
  return (
    <group>
      <Sky t={t} cam={cam} look={L} />
      {night ? <Orb cam={cam} dir={[0.45, 0.5, -0.7]} col="#E8ECFF" r={26} glow={5} /> : <Orb cam={cam} dir={[0.86, 0.05, 0.12]} col="#FFB070" r={26} glow={2.6} />}
      <mesh geometry={groundGeo()} material={groundM()} receiveShadow />
      <Water night={night} />
      <Glitter cam={cam} dir={night ? [0.45, 0.5, -0.7] : [0.86, 0.17, 0.12]} col={night ? '#C8D4FF' : '#FFD8A0'} o={night ? 0.45 : 0.7} />
      {GR[n] && grassFor(n).map((o, i) => <primitive key={i} object={o} />)}
      <Trees cam={cam} />
      <RuinedBridge />
      <Town t={t} cam={cam} night={night} />
      {/* the display on the west bank: rubber tanks in rows, sound trucks, flash pots */}
      {n <= 25 && [...RDECOYS, ...extra].map(([x, z, yaw], i) => <Sherman key={i} p={[x, 0, z]} yaw={yaw} rubber inf={1} droop={0.04 + 0.05 * rnd(i)} />)}
      {n <= 25 && RSPK.map((p, i) => <SpeakerTrack key={i} p={p} yaw={PI / 2} horn={-PI / 2} t={t} lights={1} blast={n === 24 ? 1 : 0} />)}
      {n === 24 && <Pots t={t} cam={cam} />}
      {n === 25 && <Hits t={t} cam={cam} />}
      {/* the far bank: the guns in their pits behind the levee */}
      {(n === 25 || n === 22) && GUNS.map((p, k) => <Gun key={k} p={p} t={t} cam={cam} k={k} />)}
      {/* upstream: the treadway bridge, the crossing, the waiting column */}
      {n >= 22 && <Pontoon t={t} />}
      {tanks.map((tk, k) => <Sherman key={'rt' + k} p={[tk.x, tk.y, PONT_Z]} yaw={0} star />)}
      {(n === 26 || n === 27) && <group>
        <Truck p={[618, 0, 296]} yaw={0.1} /><Truck p={[606, 0, 293]} yaw={0.15} /><Jeep p={[628, 0, 305.5]} yaw={-0.4} />
        <group position={[640.6, 0, 303.4]} rotation={[0, -PI / 2 + 0.3, 0]}>{[-0.6, 0.6].map((x) => <Box key={x} p={[x, 0.9, 0]} s={[0.08, 1.8, 0.08]} m={tm('rSignPost', null, { color: '#7A6A52', rough: 0.9 })} />)}<mesh position={[0, 1.45, 0.05]}><planeGeometry args={[1.5, 0.94]} /><meshStandardMaterial map={bridgeSign()} roughness={0.75} /></mesh></group>
        {/* the artist's crate seat, a coffee tin and a ration box by the bank */}
        <Box p={[ART27[0] + 0.8, 0.2, ART27[2] - 0.5]} s={[0.5, 0.4, 0.4]} r={[0, 0.4, 0]} m={tm('rCrate', plankTex('rCrateT', '#7A6A48', 256, 64), { rough: 0.85, bump: 0.8 })} />
        <Cyl p={[ART27[0] + 0.75, 0.47, ART27[2] - 0.45]} r0={0.06} h={0.14} m={tm('rTin', null, { color: '#8A8A70', rough: 0.4, metal: 0.5 })} />
      </group>}
      {/* mist on the water at dawn */}
      {!night && Array.from({ length: 12 }, (_, k) => <mesh key={'m' + k} position={[660 + rnd(k * 3) * 120 + t * 0.4, WATER_Y + 0.6 + rnd(k) * 1.2, 250 + rnd(k * 5) * 120]} rotation={[-PI / 2, 0, rnd(k * 7) * 6]} renderOrder={3}><planeGeometry args={[40, 20]} /><meshBasicMaterial map={puffTex()} color="#FFE8D8" transparent opacity={0.35} depthWrite={false} fog={false} /></mesh>)}
      {void c0}{void sprog}
    </group>
  );
};
