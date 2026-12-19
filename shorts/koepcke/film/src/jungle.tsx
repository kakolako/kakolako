// THE JUNGLE (Peruvian lowland rainforest, December). A flat, trodden corridor along the water so people stand at y 0, hills far out;
// tall straight-trunked trees with their crowns high up, a dense green understory, a creek that widens into a stream and a river,
// the crash clearing with the wrecked seat row, a palm-roofed hut on stilts, a dugout canoe, a village down the river.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, JUN, J, camAt, CUTS, shotNo, palIdOf, palette, cutOf, creekX, creekW, WZ0, WZ1, HUT, clamp, lerp, rnd, sprog, prog, DURATION } from './cues';
import { fbm2, makeTerrain, groundTex, buildTree, TreeP, leafMaterial, coreMaterial, barkMaterial, FOLIAGE, rng, BuiltTree } from './nature';
import { Sky, SkyLook } from './sky';
import { Bush } from './envkit';
import { Beam, Motes, Clouds } from './lookworld';
import { tm, gm } from './tex3';
import { ct, glowTex, puffTex } from './tex2';
import { Box, Cyl } from './icekit';
import { WADE, handWorld } from './cast';
import type { Fx } from './fx';
import type { Actor } from './cast';

const PI = Math.PI;
const S = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const memoK = new Map<string, unknown>();
const memo = <X,>(k: string, f: () => X): X => { if (!memoK.has(k)) memoK.set(k, f()); return memoK.get(k) as X; };

// ---------------------------------------------------------------- the land (x is relative to JUN)
const hAt = (x: number, z: number) => {
  const d = Math.abs(x - creekX(z)), flat = S(26, 80, d);
  const far = z < WZ1 + 5 ? S(0, 60, WZ1 + 5 - z) : 0;   // beyond the river's end the land rises
  return ((fbm2(x * 0.012 + 3, z * 0.012, 4) - 0.45) * 22 * flat + Math.pow(fbm2(x * 0.004 + 7, z * 0.004 + 1, 3), 1.4) * 70 * S(120, 380, d) + far * 4);
};
const ZOFF = -60;   // the ground mesh sits at z = ZOFF, so its local z is the world z minus ZOFF
const groundGeo = () => memo('jGround', () => makeTerrain(760, 300, (x, zl) => hAt(x, zl + ZOFF), (x, zl, y) => {
  const z = zl + ZOFF;
  const k = 0.82 + 0.28 * fbm2(x * 0.09, z * 0.09) + 0.12 * fbm2(x * 0.7, z * 0.7, 2);
  const c = new THREE.Color(0.22 * k, 0.34 * k, 0.14 * k);
  const d = Math.abs(x - creekX(z)), w = creekW(z);
  // bare earth round the water and in the crash clearing; leaf litter brown elsewhere
  const bank = S(w / 2 + 3.5, w / 2 + 0.2, d); c.lerp(new THREE.Color(0.42, 0.34, 0.22), bank * 0.75);
  const clr = S(5.5, 1.2, Math.hypot(x, z)); c.lerp(new THREE.Color(0.36, 0.28, 0.18), clr * 0.7);
  c.lerp(new THREE.Color(0.3, 0.26, 0.16), 0.3 * S(0.45, 0.7, fbm2(x * 0.25, z * 0.25, 2)));
  return c.offsetHSL(0, 0, y * 0.0012);
}));
const groundM = () => memo('jGroundM', () => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, map: groundTex('#B8C8A0', ['#6A7A50', '#9AAA7A', '#5A4A32', '#7A6A44'], 5, 150) });
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `vec4 sampledDiffuseColor = texture2D(map, vMapUv);
    sampledDiffuseColor = mix(sampledDiffuseColor, vec4(0.62, 0.7, 0.58, 1.0), smoothstep(60.0, 260.0, length(vViewPosition)));
    diffuseColor *= sampledDiffuseColor;`); };
  return m;
});

// ---------------------------------------------------------------- the water: a ribbon along the watercourse, with a muddy bank edge
const ribbon = (half: (z: number) => number, y: number, step = 1.5) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const n = Math.floor((WZ0 - WZ1) / step);
  for (let i = 0; i <= n; i++) {
    const z = WZ0 - i * step, cx = creekX(z), h = half(z);
    pos.push(cx - h, y, z, cx + h, y, z); uv.push(0, i * step * 0.25, 1, i * step * 0.25);
    if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const waterTex = () => ct('jwater', 256, 512, (g, r) => {
  g.fillStyle = '#35564F'; g.fillRect(0, 0, 256, 512);   // a lowland tributary: dark green-teal with sky glints in it
  for (let i = 0; i < 200; i++) { g.strokeStyle = `rgba(${r() < 0.55 ? '210,235,230' : '15,35,30'},${0.1 + r() * 0.2})`; g.lineWidth = 1 + r() * 3; const x = r() * 256, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 20, y + 10, x - 20, y + 30, x + 6, y + 60); g.stroke(); }
}, { repeat: [1, 1] });
const Water: React.FC<{ t: number }> = ({ t }) => {
  const wg = useMemo(() => memo('jWater', () => ribbon((z) => creekW(z) / 2, 0.02)), []);
  const bank = useMemo(() => memo('jBank', () => ribbon((z) => creekW(z) / 2 + 0.55, 0.012)), []);
  const m = useMemo(() => { const x = new THREE.MeshStandardMaterial({ map: waterTex(), color: '#78BDB0', roughness: 0.4, metalness: 0.0, transparent: true, opacity: 0.95, envMapIntensity: 0.6, emissive: '#2A7468', emissiveIntensity: 0.6 }); return x; }, []);
  m.map!.wrapS = m.map!.wrapT = THREE.RepeatWrapping; m.map!.offset.y = -t * 0.12;
  return <group position={[JUN[0], 0, 0]}>
    <mesh geometry={bank} receiveShadow><meshStandardMaterial color="#3A2C1E" roughness={1} /></mesh>
    <mesh geometry={wg} material={m} receiveShadow renderOrder={1} />
  </group>;
};
// rings round a wader's legs, a wake behind a swimmer, a drifting leaf (S15)
const Ripples: React.FC<{ actors: Actor[]; t: number }> = ({ actors, t }) => (
  <group>{actors.filter((a) => a.pos[1] < -0.1).map((a) => [0, 1, 2].map((k) => {
    const u = ((t * 0.7 + k / 3) % 1), r = 0.3 + u * 1.1;
    return <mesh key={a.id + k} position={[a.pos[0], 0.035, a.pos[2]]} rotation={[-PI / 2, 0, 0]} scale={[r, r * 0.7, 1]} renderOrder={2}>
      <ringGeometry args={[0.92, 1, 28]} /><meshBasicMaterial color="#E8E4D0" transparent opacity={0.45 * (1 - u)} depthWrite={false} fog={false} /></mesh>;
  }))}</group>
);
const Leaf: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t); if (n !== 15) return null;
  const z = 18.9 - (t - cutOf(15)) * 3.3;
  return <group position={[JUN[0], 0, 0]}>
    <mesh position={[creekX(z) + 0.02, 0.05, z]} rotation={[-PI / 2 + 0.1, 0, 0.6 + t * 0.7]} renderOrder={3}><planeGeometry args={[0.6, 0.3]} /><meshStandardMaterial color="#79AE2E" roughness={0.6} side={THREE.DoubleSide} emissive="#2A4A10" emissiveIntensity={0.4} /></mesh>
    {[[0.45, 1.1], [0.9, 1.8], [-0.2, 2.6]].map(([dx, dz], i) => <mesh key={i} position={[creekX(z + dz) + dx * 0.3, 0.04, z + dz]} rotation={[-PI / 2, 0, i + t * 0.4]} renderOrder={3}><planeGeometry args={[0.2, 0.1]} /><meshStandardMaterial color="#8A7A38" roughness={0.7} side={THREE.DoubleSide} /></mesh>)}
  </group>;
};
// glints sliding down the water: sky sparkles that tell the eye it flows
const Glints: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: glowTex(), color: '#F4FFF8', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.7 }), []);
  const cz = cam[2];
  return <group>{Array.from({ length: 60 }, (_, i) => {
    const span = 70, z0 = cz + 18 - ((((i * 7.31 + rnd(i) * 40) + t * (0.9 + rnd(i + 3) * 0.8)) % span) + span) % span;
    if (z0 > WZ0 || z0 < WZ1) return null;
    const w = creekW(z0), x = creekX(z0) + (rnd(i + 9) - 0.5) * w * 0.8, tw = 0.5 + 0.5 * Math.sin(t * 6 + i * 2.3);
    return <mesh key={i} position={[JUN[0] + x, 0.045, z0]} rotation={[-PI / 2, 0, 0]} scale={[0.5 + rnd(i + 1) * 0.6, 0.12, 1]} material={mat} renderOrder={3} visible={tw > 0.35}><planeGeometry args={[1, 1]} /></mesh>;
  })}</group>;
};

// ---------------------------------------------------------------- keep every low shot's line of sight clear of foliage: sample the
// camera path of each jungle shot and drop bushes (and trunks) lying on the way to what it looks at
const SIGHT: { x: number; z: number }[] = memo('jSight', () => {
  const L: { x: number; z: number }[] = [];
  for (let tt = 0; tt < DURATION; tt += 0.1) {
    const n = shotNo(tt); if (n < 7) continue;
    const c = camAt(tt); if (c.p[1] > 4) continue;
    for (let f = 0; f <= 0.8; f += 0.1) L.push({ x: lerp(c.p[0], c.l[0], f) - JUN[0], z: lerp(c.p[2], c.l[2], f) });
  }
  return L;
});
const inSight = (x: number, z: number, r: number) => SIGHT.some((q) => Math.hypot(q.x - x, q.z - z) < r);

// ---------------------------------------------------------------- the trees: tall straight trunks, crowns high; a few low palms
const TREE: TreeP = { seed: 11, trunkH: 15, trunkR: 0.42, limbs: 5, minY: 0.95, depth: 2, lenK: 0.62, spread: [0.7, 0.6, 0.5], up: 0.3, wobble: 0.1, trunkWobble: 0.02,
  leafR: [2.4, 3.6], cardsPerM2: 5, card: 0.7, flare: 1.1, midClusters: false, fill: 10, coreK: 0.85, cardOut: 0.5, leafCol: FOLIAGE.overcast.leaf };
const trees = () => memo('jTrees', () => [buildTree({ ...TREE, seed: 11 }), buildTree({ ...TREE, seed: 23, trunkH: 19, trunkR: 0.5, leafR: [3, 4.4] }), buildTree({ ...TREE, seed: 37, trunkH: 12, trunkR: 0.34, leafR: [2, 3] })]);
const SUN: V3 = [-0.35, 0.8, 0.45];
const leafM = () => memo('jLeafM', () => leafMaterial('oak', FOLIAGE.overcast, SUN));
const coreM = () => memo('jCoreM', () => coreMaterial(FOLIAGE.overcast, SUN, 3, 9));
const barkM = () => memo('jBarkM', () => barkMaterial('#6A5A48', '#2A2218', '#9A8A70', 3));
const TREE_AT: { p: V3; s: number; v: number; seed: number; yaw: number }[] = (() => {
  const L: { p: V3; s: number; v: number; seed: number; yaw: number }[] = [];
  const r = rng(91);
  for (let k = 0; k < 420; k++) {
    const x = (r() - 0.5) * 110 + 8, z = 55 - r() * 230;
    const d = Math.abs(x - creekX(z)), w = creekW(z);
    if (d < w / 2 + 5.5 || (z < 56 && z > -146 && d < w / 2 + 13)) continue;   // the open bank and the river valley
    if (inSight(x, z, 1.0)) continue;
    if (Math.hypot(x, z) < 5.4) continue;                           // the crash clearing
    if (Math.hypot(x - HUT.x, z - HUT.z) < 8) continue;             // the hut yard
    if (z > 8 && z < 26 && Math.abs(x - creekX(z)) < 9 && d < 6.5) continue;   // the bank where she trudges and her father crouches
    L.push({ p: [x, hAt(x, z), z], s: 0.8 + r() * 0.5, v: Math.floor(r() * 3), seed: k, yaw: r() * 6.3 });
  }
  return L;
})();
const Trees: React.FC<{ cam: V3 }> = ({ cam }) => {
  const tr = trees();
  return <group>{TREE_AT.filter((a) => Math.hypot(a.p[0] - (cam[0] - JUN[0]), a.p[2] - cam[2]) < 62).map((a) => {
    const b: BuiltTree = tr[a.v];
    const near = Math.hypot(a.p[0] - (cam[0] - JUN[0]), a.p[2] - cam[2]) < 26;
    return <group key={a.seed} position={[JUN[0] + a.p[0], a.p[1], a.p[2]]} scale={a.s} rotation={[0, a.yaw, 0]}>
      <mesh geometry={b.cores} material={coreM()} castShadow={near} receiveShadow />
      <mesh geometry={b.wood} material={barkM()} castShadow receiveShadow />
      <mesh geometry={b.leaves} material={leafM()} castShadow={near} receiveShadow />
    </group>;
  })}</group>;
};
// the understory: ferns and broad-leaved shrubs, thick between the trunks
const BUSH_AT: { p: V3; s: number; col: string; seed: number }[] = (() => {
  const L: { p: V3; s: number; col: string; seed: number }[] = [];
  const r = rng(53), cols = ['#3E7A2A', '#4E8A32', '#2E6A22', '#5A9A3A', '#3A6A2A'];
  for (let k = 0; k < 520; k++) {
    const x = (r() - 0.5) * 70 + 6, z = 50 - r() * 210;
    const d = Math.abs(x - creekX(z)), w = creekW(z);
    if (d < w / 2 + 1.2) continue;
    if (Math.hypot(x, z) < 4.2) continue;
    if (Math.hypot(x - HUT.x, z - HUT.z) < 4.5) continue;
    if (z > 8 && z < 26 && d < 4.5) continue;        // her path
    if (z < -20 && z > -90 && d < w / 2 + 2.0) continue;
    if (inSight(x, z, 1.5)) continue;
    L.push({ p: [x, 0, z], s: 0.5 + r() * 0.9, col: cols[k % cols.length], seed: k });
  }
  return L;
})();
const Understory: React.FC<{ cam: V3 }> = ({ cam }) => (
  <group>{BUSH_AT.filter((a) => Math.hypot(a.p[0] - (cam[0] - JUN[0]), a.p[2] - cam[2]) < 34).map((a) => <Bush key={a.seed} p={[JUN[0] + a.p[0], 0, a.p[2]]} s={a.s} seed={a.seed} col={a.col} />)}</group>
);
// fallen logs and buttress roots near the paths give the eye something to travel over
const Logs: React.FC = () => {
  const m = barkM();
  return <group>
    <mesh position={[JUN[0] + 4.2, 0.3, 4.5]} rotation={[0, 0.6, PI / 2]} material={m} castShadow><cylinderGeometry args={[0.28, 0.32, 5.5, 10]} /></mesh>
    <mesh position={[JUN[0] + 6.8, 0.2, 9.5]} rotation={[0, -0.4, PI / 2]} material={m} castShadow><cylinderGeometry args={[0.2, 0.24, 3.4, 10]} /></mesh>
    {/* the tree with the day marks, on the bank where she rests */}
    <mesh position={[JUN[0] + 3.6, 2.5, 13.9]} material={m} castShadow><cylinderGeometry args={[0.34, 0.46, 5, 12]} /></mesh>
  </group>;
};
const tallyTex = (n: number, col: string) => ct('tally' + n + col, 256, 256, (g) => {
  g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round';
  let x = 30; const y0 = 60;
  for (let grp = 0; grp * 5 < n; grp++) {
    const m = Math.min(5, n - grp * 5), yy = y0 + grp * 70;
    for (let i = 0; i < Math.min(4, m); i++) { g.beginPath(); g.moveTo(x + i * 26, yy); g.lineTo(x + i * 26 + 3, yy + 50); g.stroke(); }
    if (m === 5) { g.beginPath(); g.moveTo(x - 10, yy + 40); g.lineTo(x + 100, yy + 8); g.stroke(); }
  }
});
const TallyMarks: React.FC<{ p: V3; yaw: number; n: number; col?: string; s?: number }> = ({ p, yaw, n, col = '#2A1E14', s = 0.34 }) => (
  <mesh position={p} rotation={[0, yaw, 0]} renderOrder={4}><planeGeometry args={[s, s]} /><meshBasicMaterial map={tallyTex(n, col)} transparent opacity={0.92} depthWrite={false} toneMapped={false} /></mesh>
);

// ---------------------------------------------------------------- the crash clearing: the wrecked seat row on its side, scraps of skin
const steel = () => tm('jw_steel', null, { color: '#9AA0AA', rough: 0.45, metal: 0.7 });
const seatCloth = () => tm('jw_seat', null, { color: '#2E5C84', rough: 0.9 });
const Wreck: React.FC = () => (
  <group>
    <group position={[JUN[0] - 2.6, 0.5, -1.8]} rotation={[0.12, 0.7, 0.28]}>
      <Box p={[0, 0, 0]} s={[2.9, 0.14, 0.72]} m={seatCloth()} />
      <Box p={[0, 0.55, -0.34]} s={[2.9, 1.05, 0.14]} m={seatCloth()} />
      {[-1.4, 1.4].map((x) => <Box key={x} p={[x, -0.25, -0.1]} s={[0.07, 0.5, 0.5]} m={steel()} />)}
    </group>
    <Box p={[JUN[0] + 3.2, 0.1, -3.4]} s={[2.2, 0.06, 1.1]} m={steel()} r={[0.1, 0.5, 0.18]} />
    <Box p={[JUN[0] - 4.4, 0.08, 2.6]} s={[1.3, 0.06, 0.8]} m={steel()} r={[0.05, -0.3, 0.1]} />
    <Box p={[JUN[0] + 1.8, 0.05, 3.2]} s={[0.5, 0.35, 0.3]} m={tm('jw_bag', null, { color: '#6A3A2A', rough: 0.85 })} r={[0, 0.8, 0]} />
  </group>
);

// ---------------------------------------------------------------- the hut: palm thatch on stilts, a ladder, a post for the day marks
const thatch = () => tm('jh_thatch', ct('jh_thatchT', 256, 256, (g, r) => { g.fillStyle = '#8A7440'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 380; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '50,40,20' : '200,180,110'},${0.2 + r() * 0.4})`; g.lineWidth = 1 + r() * 2; const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 24, 256); g.stroke(); } }), { rough: 1, bump: 1.6, side: THREE.DoubleSide });
const wood = () => tm('jh_wood', null, { color: '#7A5E3C', rough: 0.85, bump: 0.5 });
const Hut: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    {[[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]].map(([x, z], i) => <Cyl key={i} p={[x, 0.6, z]} r0={0.1} h={1.5} m={wood()} />)}
    <Box p={[0, 1.38, 0]} s={[3.5, 0.1, 2.9]} m={wood()} />
    <Box p={[0, 1.9, 1.3]} s={[3.2, 0.9, 0.06]} m={wood()} />
    <Box p={[-1.55, 1.9, 0]} s={[0.06, 0.9, 2.5]} m={wood()} />
    <Box p={[1.55, 1.9, 0]} s={[0.06, 0.9, 2.5]} m={wood()} />
    <mesh position={[0, 2.62, 0]} material={thatch()} castShadow receiveShadow><coneGeometry args={[2.75, 1.5, 4, 1, true]} /></mesh>
    {/* the doorway side faces the water; a ladder up to the floor */}
    <Box p={[-1.0, 0.7, -1.5]} s={[0.07, 1.5, 0.07]} m={wood()} r={[0.3, 0, 0]} /><Box p={[-0.6, 0.7, -1.5]} s={[0.07, 1.5, 0.07]} m={wood()} r={[0.3, 0, 0]} />
    {[0.3, 0.6, 0.9, 1.2].map((y) => <Box key={y} p={[-0.8, y, -1.42 - y * 0.12]} s={[0.5, 0.05, 0.05]} m={wood()} />)}
  </group>
);
// the dugout canoe: a long hollowed log, pointed at both ends
const Canoe: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.42, 0]} scale={[0.72, 0.42, 2.9]} material={tm('canoe', null, { color: '#8A6A44', rough: 0.8, bump: 0.5 })} castShadow receiveShadow><sphereGeometry args={[1, 20, 12, 0, PI * 2, PI / 2, PI / 2]} /></mesh>
    <mesh position={[0, 0.43, 0]} scale={[0.6, 0.3, 2.7]} material={tm('canoe_in', null, { color: '#4A3420', rough: 0.9 })}><sphereGeometry args={[1, 18, 8, 0, PI * 2, 0, PI / 2]} /></mesh>
  </group>
);
// the village down the river: a few thatched roofs and a drift of smoke
const Village: React.FC = () => (
  <group>{[[-4, -142], [-9, -150], [-2, -158], [-12, -138], [7, -146], [-6, -166]].map(([x, z], i) => <group key={i} position={[JUN[0] + creekX(z) + (x < 0 ? -9 : 9) + x * 0.3, 0, z]}>
    <Box p={[0, 0.9, 0]} s={[2.6, 1.8, 2.2]} m={wood()} />
    <mesh position={[0, 2.4, 0]} rotation={[0, PI / 4, 0]} material={thatch()}><coneGeometry args={[2.2, 1.4, 4, 1, true]} /></mesh>
    <mesh position={[0, 4.2, 0]} material={gm('smoke', puffTex(), '#E8E4DC', 0.35, false)} scale={[2.2, 3.2, 1]}><planeGeometry args={[1, 1]} /></mesh>
  </group>)}</group>
);

// the graze on her forearm (S12): a stylised red-brown cut with a pale rim, and a cloud of small flies. Nothing graphic.
const Wound: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t, cam, actors }) => {
  const a = actors.find((q) => q.id.startsWith('girl_12')); if (!a) return null;
  const h = handWorld(a, cam, 'L', 0.05), sh = handWorld({ ...a, spec: { ...a.spec, armL: 0 } } as Actor, cam, 'L', 0.05);
  const m: V3 = [lerp(h[0], sh[0], 0.45), lerp(h[1], sh[1], 0.45), lerp(h[2], sh[2], 0.45)];
  const yaw = Math.atan2(cam[0] - m[0], cam[2] - m[2]);
  return <group>
    <group position={m} rotation={[0, yaw, 0.5]} renderOrder={6}>
      <mesh><planeGeometry args={[0.15, 0.06]} /><meshBasicMaterial color="#F2E8D8" transparent opacity={0.85} depthWrite={false} toneMapped={false} /></mesh>
      <mesh position={[0, 0, 0.002]}><planeGeometry args={[0.11, 0.035]} /><meshBasicMaterial color="#8A2A20" transparent opacity={0.95} depthWrite={false} toneMapped={false} /></mesh>
    </group>
    {Array.from({ length: 16 }, (_, i) => { const u = t * (3 + i * 0.3) + i * 2; return <mesh key={i} position={[m[0] + Math.cos(u) * 0.14 * (1 + i * 0.05), m[1] + 0.1 + 0.07 * Math.sin(u * 1.7 + i), m[2] + Math.sin(u) * 0.1]} rotation={[0, yaw, 0]} renderOrder={7}><planeGeometry args={[0.03, 0.03]} /><meshBasicMaterial color="#1A1612" depthWrite={false} toneMapped={false} /></mesh>; })}
  </group>;
};

// ---------------------------------------------------------------- weather
const Rain: React.FC<{ t: number; cam: V3; k: number }> = ({ t, cam, k }) => {
  const N = 240, geo = useMemo(() => new THREE.PlaneGeometry(0.03, 1.2), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#C8D8D0', transparent: true, opacity: 0.5, depthWrite: false, fog: false, toneMapped: false }), []);
  mat.opacity = 0.55 * k;
  if (k <= 0.01) return null;
  return <group>{Array.from({ length: N }, (_, i) => {
    const x = cam[0] + (rnd(i) - 0.5) * 12, z = cam[2] - 0.8 - rnd(i + 1) * 12;
    const y = cam[1] + 3.2 - ((t * 9 + rnd(i + 2) * 8) % 8);
    return <mesh key={i} position={[x, y, z]} geometry={geo} material={mat} rotation={[0, Math.atan2(cam[0] - x, cam[2] - z), 0.08]} renderOrder={5} />;
  })}</group>;
};
const Mist: React.FC<{ t: number; cam: V3; col: string; o: number }> = ({ t, cam, col, o }) => (
  <group>{Array.from({ length: 10 }, (_, k) => { const x = cam[0] + (rnd(k * 3.1) - 0.5) * 40 + t * 0.2, z = cam[2] - 6 - rnd(k * 5.3) * 40; return <mesh key={k} position={[x, 0.5 + rnd(k) * 1.6, z]} rotation={[-PI / 2, 0, rnd(k * 7) * 6]} renderOrder={4}>
    <planeGeometry args={[14 + rnd(k * 2) * 14, 9 + rnd(k * 4) * 9]} /><meshBasicMaterial map={puffTex()} color={col} transparent opacity={o * (0.5 + 0.5 * rnd(k * 9))} depthWrite={false} fog={false} /></mesh>; })}</group>
);
// slanting shafts through the canopy
const Shafts: React.FC<{ at: V3; col: string; o: number }> = ({ at, col, o }) => (
  <group>{[[-2.4, 0.6], [0.8, -1.8], [3.2, 1.4], [-0.4, 3.2], [-4.2, -2.0]].map(([dx, dz], i) => <Beam key={i} from={[at[0] + dx + 6, 14, at[2] + dz - 5]} to={[at[0] + dx, 0.2, at[2] + dz]} w={1.1 + (i % 3) * 0.7} col={col} o={o * (0.6 + 0.4 * rnd(i))} />)}</group>
);

// ---------------------------------------------------------------- the sky behind the canopy
const LOOK: Record<string, SkyLook> = {
  jday: { zen: '#5A98D8', hor: '#CFE4EE', low: '#7E9A78', cloud: '#E2E8EE', cloudLit: '#FFFFFF', glow: '#FFF0C8', ld: [-0.35, 0.8, 0.45], cover: 0.4, stars: 0 },
  jrain: { zen: '#6A7C86', hor: '#A0B0B0', low: '#6A8272', cloud: '#7E8A94', cloudLit: '#B8C4C8', glow: '#C8D4D0', ld: [-0.3, 0.85, 0.4], cover: 0.9, stars: 0 },
  jmem: { zen: '#78A8D8', hor: '#F4DCA8', low: '#C8B078', cloud: '#E8DCC4', cloudLit: '#FFF0C8', glow: '#FFC878', ld: [-0.6, 0.45, 0.5], cover: 0.35, stars: 0 },
  jhut: { zen: '#4E92D8', hor: '#D4E8F0', low: '#8AAA88', cloud: '#E2E8EE', cloudLit: '#FFFFFF', glow: '#FFF0C8', ld: [-0.5, 0.65, 0.5], cover: 0.4, stars: 0 },
  jdusk: { zen: '#5A6EB0', hor: '#FFB070', low: '#B86A58', cloud: '#B8708A', cloudLit: '#FFC890', glow: '#FFA050', ld: [-0.85, 0.28, -0.4], cover: 0.45, stars: 0.05 },
};
export const rainK = (t: number) => { const n = shotNo(t); return n === 10 || n === 11 || n === 12 ? 1 : n === 13 ? 1 - sprog(t, cutOf(13), cutOf(13) + 1.4) : 0; };

// ---------------------------------------------------------------- the set
export const Jungle: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t, cam, actors }) => {
  const n = shotNo(t), pal = palIdOf(t), rk = rainK(t);
  const lead = actors[0]?.pos ?? cam;
  const sunny = pal === 'jday' || pal === 'jhut' || pal === 'jmem' || pal === 'jdusk';
  const canoeZ = -118 - 0.7 * (t - cutOf(22));
  return (
    <group>
      <Sky t={t} cam={cam} look={LOOK[pal]} />
      {(n === 16 || n === 22) && <Clouds cam={cam} t={t} list={[[cam[0] - 40, 40, cam[2] - 160, 50], [cam[0] + 60, 55, cam[2] - 190, 60], [cam[0] + 10, 36, cam[2] - 230, 70]]} col={pal === 'jdusk' ? '#F0A890' : '#FFFFFF'} o={0.85} />}
      <mesh geometry={groundGeo()} material={groundM()} position={[JUN[0], 0, ZOFF]} receiveShadow />
      <Water t={t} />
      <Trees cam={cam} />
      <Understory cam={cam} />
      <Logs />
      <Wreck />
      <Hut p={[JUN[0] + HUT.x, 0, HUT.z]} />
      <Village />
      {(n === 19 || n === 20 || n === 21) && <Canoe p={[JUN[0] + creekX(HUT.z) + 5.6, -0.2, HUT.z + 4]} yaw={0.35} />}
      {n === 22 && <Canoe p={[JUN[0] + creekX(canoeZ) + 0.9, -0.2, canoeZ]} yaw={0.04} />}
      {/* the marks: three on the trunk on day 3 (S10), eleven on the hut post (S21) */}
      {n === 10 && <TallyMarks p={[JUN[0] + 3.43, 1.4, 13.52]} yaw={-2.72} n={9} col="#F2E2BA" s={0.42} />}
      {(n === 20 || n === 21) && <>
        <Cyl p={[JUN[0] + HUT.x - 0.9, 0.9, HUT.z + 1.5]} r0={0.16} h={1.8} m={wood()} />
        <TallyMarks p={[JUN[0] + HUT.x - 0.9 - 0.12, 1.3, HUT.z + 1.5 + 0.13]} yaw={-0.72} n={11} col="#F2E2BA" s={0.5} />
      </>}
      <Ripples actors={actors} t={t} />
      {n === 12 && <Wound t={t} cam={cam} actors={actors} />}
      <Leaf t={t} />
      {(n === 15 || n === 17 || n === 18 || n === 14 || n === 22 || n === 16 || n === 19) && <Glints t={t} cam={cam} />}
      {rk > 0 && <Rain t={t} cam={cam} k={rk} />}
      {rk > 0 && <Mist t={t} cam={cam} col="#B8C8C0" o={0.2} />}
      {sunny && pal !== 'jdusk' && <Shafts at={[lead[0], 0, lead[2]]} col={pal === 'jmem' ? '#FFD890' : '#FFF0B8'} o={0.16} />}
      {sunny && <Motes t={t} c={[lead[0], 1.4, lead[2]]} r={[3.5, 1.4, 3.5]} n={30} col="#FFF4C0" o={0.6} s={0.03} />}
      {pal === 'jdusk' && <Mist t={t} cam={cam} col="#FFC090" o={0.25} />}
      {pal === 'jmem' && <Mist t={t} cam={cam} col="#FFE8B0" o={0.2} />}
    </group>
  );
};
export const jungleFx = (t: number, cam: V3, actors: Actor[]): Fx[] => {
  const pal = palIdOf(t), P = palette(t), lead = actors[0]?.pos ?? [cam[0], 0, cam[2] - 6];
  const at: V3 = [lead[0], 0, lead[2]];
  const n = shotNo(t);
  const box = n === 16 ? 60 : n === 8 || n === 22 ? 30 : 13;
  const aerialAt: V3 = n === 16 ? J(0, 0, -40) : n === 22 ? J(4, 0, -118) : at;
  return [
    { dir: P.sun, at: n === 16 ? aerialAt : at, box, col: P.sunCol, i: P.sunI, rim: pal === 'jrain' ? 0.3 : 1.0, shadow: true, cardCol: P.sunCol },
    { pos: [cam[0] - 1.5, cam[1] + 2.2, cam[2] + 2.5], col: pal === 'jdusk' ? '#FFB080' : '#B8E0B0', i: pal === 'jrain' ? 1.6 : 1.1, rim: 0.2, cardCol: '#CFE8C0' },
  ];
};
void T; void lerp; void prog; void DURATION; void WADE; void WZ0; void J;
