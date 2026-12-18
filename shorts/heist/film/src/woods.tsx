// The woods by the E19 (references in PRODUCTION_BRIEF.md): a strip of bare February woodland between farmland and the
// motorway, oak and birch trunks with ivy, bramble, a carpet of brown leaf litter, a muddy footpath with a wooden gate and the
// landowner's galvanised bin; beyond a wire fence, the motorway: two carriageways, a steel crash barrier, tall lamp posts.
// Night (S17, S18): the car pulls onto the hard shoulder, the bin bags arc into the trees and split; tapes, envelopes and the
// sandwich spill and stay. Morning (S2, S19-S21, S29): low gold sun through the trunks, mist, the landowner and his terrier.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, WOODS, ROAD, DUMP, BIN, shotNo, clamp, rnd, palIdOf, cutOf, lerp } from './cues';
import type { Fx } from './fx';
import { tm, gm } from './tex3';
import { ct, glowTex } from './tex2';
import { Box, Cyl, Glow } from './icekit';
import { Sky } from './sky';
import { Car, binBagM } from './car';
import { fbm2, makeTerrain, buildTree, barkMaterial } from './nature';
import { farmerZ } from './cast';

const PI = Math.PI;
const W0 = WOODS[0];
// ---------------------------------------------------------------- ground
// flat (y 0) where people stand: along the path, round the dump and the bin, by the road; rolling elsewhere
const flatK = (x: number, z: number) => { const lx = x - W0; const f = Math.min(Math.abs(lx + 7.5) / 1.8, Math.hypot(x - DUMP[0], z - DUMP[2]) / 2.8, Math.hypot(x - BIN[0], z - BIN[2]) / 2.0, Math.max(0, ROAD.x0 - 1.5 - x) / 2.0); return clamp(f - 0.45) / 0.55; };
const hAt = (x: number, z: number) => { const lx = x - W0; if (x > ROAD.x0 - 0.6) return 0; return flatK(x, z) * (0.35 * (fbm2(lx * 0.08 + 3, z * 0.08, 3) - 0.5) + 0.06 * fbm2(lx * 0.9, z * 0.9, 2)); };
export const groundY = (x: number, z: number) => Math.max(-0.2, hAt(x, z));
const litterTex = () => ct('wLitter', 1024, 1024, (g, r) => {
  g.fillStyle = '#4A3424'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { const c = ['#8A5A2E', '#A86E34', '#6A4426', '#C8904A', '#5A3E28', '#7A5A3A', '#3A2A1E'][Math.floor(r() * 7)]; g.fillStyle = c; g.save(); g.translate(r() * 1024, r() * 1024); g.rotate(r() * PI * 2); g.beginPath(); g.ellipse(0, 0, 4 + r() * 9, 2 + r() * 4, 0, 0, 7); g.fill(); g.restore(); }
  for (let i = 0; i < 300; i++) { g.strokeStyle = 'rgba(40,28,18,0.6)'; g.lineWidth = 1 + r() * 2; const x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 60); g.stroke(); }   // twigs
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(80,110,50,0.35)'; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 10 + r() * 30, 6 + r() * 14, r() * 3, 0, 7); g.fill(); }   // moss
});
const groundGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => (g ??= (() => { const geo = makeTerrain(70, 200, (x, z) => hAt(x + W0 - 6, z), (x, z, y) => { const lx = x - 6; const path = Math.exp(-Math.pow((lx + 7.5) / 0.75, 2)); const k = 0.85 + 0.3 * fbm2(x * 0.2, z * 0.2) + y * 0.4; const c = new THREE.Color(k, k * 0.95, k * 0.9); if (path > 0.2) c.lerp(new THREE.Color(0.55, 0.45, 0.38), path * 0.8); return c; }); return geo; })()); })();
// ---------------------------------------------------------------- trees
const TREES: { p: V3; kind: 'oak' | 'birch'; s: number; seed: number }[] = (() => {
  const L: { p: V3; kind: 'oak' | 'birch'; s: number; seed: number }[] = [];
  for (let k = 0; k < 70; k++) { const x = W0 - 30 + 31.5 * rnd(k * 3.1), z = -40 + 60 * rnd(k * 5.7 + 1); if (Math.abs(x - (W0 - 7.5)) < 1.2) continue; if (Math.hypot(x - DUMP[0], z - DUMP[2]) < 2.2) continue; if (Math.abs(x - BIN[0]) < 1.6 && Math.abs(z - BIN[2]) < 2.5) continue; L.push({ p: [x, 0, z], kind: rnd(k * 9.1) < 0.65 ? 'oak' : 'birch', s: 0.8 + 0.5 * rnd(k * 2.2), seed: k }); }
  return L;
})();
const treeGeos = (() => { const C = new Map<string, THREE.BufferGeometry>(); return (kind: 'oak' | 'birch', v: number) => { const key = kind + v; if (!C.has(key)) C.set(key, buildTree({ seed: 11 + v * 7 + (kind === 'birch' ? 50 : 0), trunkH: kind === 'oak' ? 4.5 : 6.5, trunkR: kind === 'oak' ? 0.28 : 0.14, limbs: kind === 'oak' ? 5 : 4, depth: 4, lenK: 0.62, spread: kind === 'oak' ? [0.9, 0.8, 0.75, 0.7] : [0.5, 0.6, 0.6, 0.6], up: kind === 'oak' ? 0.1 : 0.35, wobble: 0.4, leafR: [0.01, 0.02], cardsPerM2: 0, card: 0.1, leafCol: [[0.1, 0.3, 0.3]], flare: 0.6, minY: 99 }).wood); return C.get(key)!; }; })();
const oakBark = () => barkMaterial('#5A5248', '#2A2620', '#8A8478', 3);
const birchBark = () => barkMaterial('#D8D4CC', '#2A2826', '#F4F2EC', 5);
const Trees: React.FC<{ cam: V3 }> = ({ cam }) => (
  <group>{TREES.filter((tr) => Math.hypot(tr.p[0] - cam[0], tr.p[2] - cam[2]) < 70).map((tr) => <group key={tr.seed} position={[tr.p[0], groundY(tr.p[0], tr.p[2]), tr.p[2]]} scale={tr.s} rotation={[0, rnd(tr.seed) * 6, 0]}>
    <mesh geometry={treeGeos(tr.kind, tr.seed % 5)} material={tr.kind === 'oak' ? oakBark() : birchBark()} castShadow receiveShadow />
    {tr.kind === 'oak' && rnd(tr.seed * 4.4) < 0.5 && <mesh position={[0, 1.2, 0]} material={tm('wIvy', null, { color: '#2A4A24', rough: 0.7 })}><cylinderGeometry args={[0.31, 0.34, 2.2, 10, 1, true]} /></mesh>}
  </group>)}</group>
);
// bramble and dead bracken clumps, fallen branches, the leaf drifts
const Undergrowth: React.FC = () => {
  const { br, sticks } = useMemo(() => {
    const bm: THREE.Matrix4[] = [], sm: THREE.Matrix4[] = [];
    for (let k = 0; k < 160; k++) { const x = W0 - 28 + 29 * rnd(k * 2.7), z = -38 + 56 * rnd(k * 4.3); if (Math.abs(x - (W0 - 7.5)) < 1.0 || Math.hypot(x - DUMP[0], z - DUMP[2]) < 1.4 || (Math.abs(x - BIN[0]) < 1.2 && Math.abs(z - BIN[2]) < 1.8)) continue; const s = 0.3 + 0.5 * rnd(k); bm.push(new THREE.Matrix4().compose(new THREE.Vector3(x, groundY(x, z) + s * 0.25, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd(k * 3) * 6, 0)), new THREE.Vector3(s * 1.4, s * 0.7, s))); }
    for (let k = 0; k < 120; k++) { const x = W0 - 28 + 29 * rnd(k * 6.1 + 2), z = -38 + 56 * rnd(k * 1.9 + 7); if (Math.abs(x - (W0 - 7.5)) < 0.9 || Math.hypot(x - DUMP[0], z - DUMP[2]) < 1.0) continue; sm.push(new THREE.Matrix4().compose(new THREE.Vector3(x, groundY(x, z) + 0.03, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.05, rnd(k) * 6, PI / 2)), new THREE.Vector3(1, 0.4 + rnd(k * 2) * 1.4, 1))); }
    const mk = (g: THREE.BufferGeometry, m: THREE.Material, L: THREE.Matrix4[]) => { const im = new THREE.InstancedMesh(g, m, L.length); L.forEach((x, i) => im.setMatrixAt(i, x)); im.castShadow = true; im.receiveShadow = true; return im; };
    return { br: mk(new THREE.IcosahedronGeometry(0.5, 1), tm('wBramble', ct('wBrambleT', 256, 256, (g, r) => { g.fillStyle = '#4A3A2A'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { g.strokeStyle = ['#6A3A2A', '#8A5A3A', '#3A4A2A', '#A87040'][Math.floor(r() * 4)]; g.lineWidth = 1 + r() * 2; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 50, y + (r() - 0.5) * 50); g.stroke(); } }), { rough: 0.95, bump: 2.0 }), bm),
      sticks: mk(new THREE.CylinderGeometry(0.025, 0.04, 1.2, 6), tm('wStick', null, { color: '#4A3A2C', rough: 0.9 }), sm) };
  }, []);
  return <group><primitive object={br} /><primitive object={sticks} /></group>;
};
// ---------------------------------------------------------------- the sandwich: two slices of a white bloomer, salami showing,
// a lettuce frill, a bite out of one corner (exported: the lab uses it)
export const Sandwich: React.FC<{ p: V3; s?: number; yaw?: number; tilt?: number }> = ({ p, s = 1, yaw = 0, tilt = 0 }) => {
  const geo = useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(-0.07, -0.055); sh.lineTo(0.07, -0.055); sh.lineTo(0.07, 0.02); sh.absarc(0.035, 0.03, 0.035, 0, PI / 2, false); sh.lineTo(-0.035, 0.065); sh.absarc(-0.035, 0.03, 0.035, PI / 2, PI, false); sh.lineTo(-0.07, -0.055);
    const bite = new THREE.Path(); bite.absarc(0.075, -0.06, 0.035, 0, PI * 2, true); sh.holes.push(bite);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 12 }); g.rotateX(-PI / 2); return g; }, []);
  const crust = tm('wBread', ct('wBreadT', 128, 128, (g, r) => { g.fillStyle = '#F2E2C0'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '200,170,120' : '255,250,235'},0.6)`; g.beginPath(); g.arc(r() * 128, r() * 128, 1 + r() * 2, 0, 7); g.fill(); } }), { rough: 0.85, bump: 1.2 });
  return (
    <group position={p} rotation={[tilt, yaw, 0]} scale={s}>
      <mesh geometry={geo} position={[0, 0.0, 0]} material={crust} castShadow receiveShadow />
      <mesh position={[0.0, 0.022, -0.005]} rotation={[-PI / 2, 0, 0]} material={tm('wSalami', ct('wSalamiT', 128, 128, (g, r) => { g.fillStyle = '#B83A3A'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 60; i++) { g.fillStyle = '#F4D8C8'; g.beginPath(); g.arc(r() * 128, r() * 128, 2 + r() * 4, 0, 7); g.fill(); } }), { rough: 0.5, bump: 0.6 })}><cylinderGeometry args={[0.062, 0.062, 0.006, 24]} /></mesh>
      {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[-0.07 + k * 0.035, 0.024, 0.058 - (k % 2) * 0.01]} rotation={[0.3, 0, 0]} material={tm('wLettuce', null, { color: '#7AB040', rough: 0.6, side: THREE.DoubleSide })}><circleGeometry args={[0.02, 8]} /></mesh>)}
      <mesh geometry={geo} position={[0, 0.028, 0]} material={crust} castShadow />
    </group>
  );
};
// the spill: tapes, envelopes, papers, the split bags (positions relative to DUMP)
const TAPES: [number, number, number][] = [[-0.35, 0.3, 0.4], [-0.15, 0.55, 1.6], [0.4, -0.25, 2.5], [-0.55, -0.15, 0.9]];
const ENVS: [number, number, number][] = [[0.5, 0.2, 0.3], [0.15, -0.4, 1.2], [-0.6, 0.55, 2.0], [0.65, 0.6, 0.7], [-0.2, -0.6, 2.8]];
const SAND: V3 = [0.15, 0.05, 0.25];
const bagLand = (k: number) => T.dumped + 0.15 + k * 0.5 + 0.75;
const Spill: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const n = shotNo(t), D = DUMP, y0 = (x: number, z: number) => groundY(x, z);
  const after = n >= 18 || n === 2 || n >= 19;
  const out = n === 17 ? 0 : 1, sandIn = n === 18 ? clamp((t - (T.sandwich2 - 0.35)) / 0.3) : after ? 1 : 0;
  return (
    <group>
      {/* the two split bags, slumped */}
      {after && [[-0.15, -0.35, 0], [0.55, -0.6, 1]].map(([x, z, k]) => <group key={k} position={[D[0] + x, y0(D[0] + x, D[2] + z) + 0.17, D[2] + z]} rotation={[0.2, k * 1.3, 0.1]}>
        <mesh scale={[1.25, 0.55, 1.0]} material={binBagM()} castShadow receiveShadow><sphereGeometry args={[0.3, 20, 12]} /></mesh>
        <mesh position={[0.25, 0.02, 0.12]} rotation={[0, 0.4, 0.3]} scale={[0.7, 0.3, 0.6]} material={binBagM()}><sphereGeometry args={[0.25, 14, 8, 0, PI]} /></mesh>
      </group>)}
      {out > 0 && TAPES.map(([x, z, k], i) => { const show = n !== 18 || t > T.tapes + i * 0.08; return show && <group key={i} position={[D[0] + x, y0(D[0] + x, D[2] + z) + 0.014, D[2] + z]} rotation={[0, k, 0.05]}><Box p={[0, 0, 0]} s={[0.19, 0.025, 0.1]} m={tm('wVhs', null, { color: '#1A1A1E', rough: 0.35 })} /><mesh position={[0, 0.0131, 0]} rotation={[-PI / 2, 0, 0]}><planeGeometry args={[0.12, 0.06]} /><meshStandardMaterial color="#F4F0E4" roughness={0.6} /></mesh><mesh position={[0.0, 0.002, -0.0505]} ><planeGeometry args={[0.15, 0.02]} /><meshStandardMaterial color="#1A1A1E" roughness={0.2} /></mesh></group>; })}
      {out > 0 && ENVS.map(([x, z, k], i) => { const show = n !== 18 || t > T.envelopes + i * 0.06; return show && <mesh key={i} position={[D[0] + x, y0(D[0] + x, D[2] + z) + 0.006, D[2] + z]} rotation={[-PI / 2 + 0.06, 0, k]}><planeGeometry args={[0.22, 0.11]} /><meshStandardMaterial color={i % 2 ? '#D8B878' : '#F4F0E8'} roughness={0.75} side={THREE.DoubleSide} /></mesh>; })}
      {sandIn > 0 && <Sandwich p={[D[0] + SAND[0], y0(D[0] + SAND[0], D[2] + SAND[2]) + 0.01 + 0.5 * (1 - sandIn) * (1 - sandIn), D[2] + SAND[2]]} yaw={0.7} tilt={0.12} />}
      {/* wet leaves stuck on the sandwich in the morning */}
      {(n === 2 || n >= 19) && [[0.05, 0.07], [-0.04, -0.02]].map(([x, z], k) => <mesh key={k} position={[D[0] + SAND[0] + x, y0(D[0] + SAND[0], D[2] + SAND[2]) + 0.05, D[2] + SAND[2] + z]} rotation={[-PI / 2 + 0.2, 0, k * 2]}><circleGeometry args={[0.025, 7]} /><meshStandardMaterial color="#A8682E" roughness={0.4} side={THREE.DoubleSide} /></mesh>)}
      {(n === 2 || n >= 19) && <Glow p={[D[0] + SAND[0] + 0.03, y0(D[0], D[2]) + 0.08, D[2] + SAND[2]]} s={0.06} col="#FFF0D0" o={0.3} cam={[cam[0] - D[0], cam[1], cam[2] - D[2]]} />}
    </group>
  );
};
// the bags in flight (S17): two black bags thrown from the car's passenger side in arcs into the trees
const BagsFlying: React.FC<{ t: number; car: V3 }> = ({ t, car }) => (
  <group>{[0, 1].map((k) => { const t0 = T.dumped + 0.15 + k * 0.5, u = clamp((t - t0) / 0.75); if (t < t0) return null; const a: V3 = [car[0] - 0.9, 1.0, car[2] + 0.3 - k * 0.4], b: V3 = [DUMP[0] + [-0.15, 0.55][k], 0.17, DUMP[2] + [-0.35, -0.6][k]];
    const p: V3 = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 2.2 * u * (1 - u) * 2, lerp(a[2], b[2], u)];
    return <mesh key={k} position={p} rotation={[u * 5, u * 3, 0]} scale={u >= 1 ? [1.25, 0.55, 1] : [1, 0.85, 0.9]} material={binBagM()} castShadow><sphereGeometry args={[0.3, 18, 12]} /></mesh>; })}</group>
);
// ---------------------------------------------------------------- the terrier: a wire-haired white-and-tan dog in parts
const Dog: React.FC<{ p: V3; yaw: number; t: number; walk?: number; sniff?: number; wag?: number }> = ({ p, yaw, t, walk = 0, sniff = 0, wag = 1 }) => {
  const white = tm('wDogW', ct('wDogT', 128, 128, (g, r) => { g.fillStyle = '#F2EEE4'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '180,170,150' : '255,255,255'},0.6)`; g.lineWidth = 1; const x = r() * 128, y = r() * 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + r() * 6); g.stroke(); } }), { rough: 0.9, bump: 1.5 });
  const tan = tm('wDogTan', null, { color: '#B8743A', rough: 0.9, bump: 1 }), dark = tm('wDogNose', null, { color: '#1A1414', rough: 0.3 });
  const ph = t * 9;
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <mesh position={[0, 0.24, 0]} scale={[0.15, 0.13, 0.26]} material={white} castShadow><sphereGeometry args={[1, 16, 12]} /></mesh>
      <mesh position={[0, 0.3, 0.08]} scale={[0.1, 0.06, 0.1]} material={tan}><sphereGeometry args={[1, 12, 8]} /></mesh>
      <group position={[0, 0.34 - 0.12 * sniff, -0.24 - 0.05 * sniff]} rotation={[0.6 * sniff, 0, 0]}>
        <mesh scale={[0.09, 0.09, 0.1]} material={white} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
        <mesh position={[0, -0.02, -0.1]} scale={[0.05, 0.045, 0.07]} material={white}><sphereGeometry args={[1, 12, 8]} /></mesh>
        <mesh position={[0, -0.01, -0.165]} material={dark}><sphereGeometry args={[0.018, 10, 8]} /></mesh>
        {[1, -1].map((s) => <mesh key={s} position={[s * 0.065, 0.07, 0.0]} rotation={[0.3, 0, s * 0.5]} material={tan}><coneGeometry args={[0.035, 0.07, 6]} /></mesh>)}
        {[1, -1].map((s) => <mesh key={'e' + s} position={[s * 0.04, 0.025, -0.075]} material={dark}><sphereGeometry args={[0.012, 8, 6]} /></mesh>)}
      </group>
      {[[0.07, -0.16, 0], [-0.07, -0.16, PI], [0.07, 0.16, PI], [-0.07, 0.16, 0]].map(([x, z, o], k) => <mesh key={k} position={[x, 0.1, z]} rotation={[walk * 0.5 * Math.sin(ph + o), 0, 0]} material={white} castShadow><cylinderGeometry args={[0.025, 0.022, 0.2, 8]} /></mesh>)}
      <mesh position={[0, 0.36, 0.25]} rotation={[-0.6, wag * 0.6 * Math.sin(t * 14), 0]} material={white}><cylinderGeometry args={[0.012, 0.02, 0.14, 6]} /></mesh>
    </group>
  );
};
// ---------------------------------------------------------------- the motorway
const roadTex = () => ct('wRoad', 512, 1024, (g, r) => {
  g.fillStyle = '#2E2E34'; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 12000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '200,200,210'},${r() * 0.15})`; g.fillRect(r() * 512, r() * 1024, 2, 2); }
  g.fillStyle = '#E8E8E0'; g.fillRect(30, 0, 8, 1024); g.fillRect(474, 0, 8, 1024); for (let y = 0; y < 1024; y += 256) { g.fillRect(186, y, 8, 120); g.fillRect(318, y, 8, 120); }
});
const Motorway: React.FC<{ t: number; cam: V3; night: boolean }> = ({ cam, night }) => (
  <group>
    <mesh position={[(W0 + ROAD.x0 + W0 + ROAD.x1) / 2 - W0 + W0, 0.01, -10]} rotation={[-PI / 2, 0, 0]} material={tm('wRoadM', roadTex(), { rough: 0.35, rep: [1, 12], bump: 0.4, env: 1.3 })} receiveShadow><planeGeometry args={[ROAD.x1 - ROAD.x0, 160]} /></mesh>
    <mesh position={[ROAD.x0 - 0.6, 0.0, -10]} rotation={[-PI / 2, 0, 0]} material={tm('wVerge', null, { color: '#4A4A30', rough: 0.9 })}><planeGeometry args={[1.4, 160]} /></mesh>
    {/* the crash barrier on its posts, the wire fence */}
    <Box p={[ROAD.x0 - 0.3, 0.6, -10]} s={[0.06, 0.32, 160]} m={tm('wBarrier', null, { color: '#B8BCC4', rough: 0.3, metal: 0.9, env: 1.4 })} />
    {Array.from({ length: 40 }, (_, k) => <Box key={k} p={[ROAD.x0 - 0.24, 0.35, 30 - k * 4]} s={[0.1, 0.7, 0.1]} m={tm('wPost', null, { color: '#8A8E94', rough: 0.4, metal: 0.8 })} />)}
    {Array.from({ length: 30 }, (_, k) => <Cyl key={'f' + k} p={[ROAD.x0 - 1.1, 0.6, 30 - k * 5]} r0={0.04} h={1.2} m={tm('wFencePost', null, { color: '#5A4A3A', rough: 0.9 })} />)}
    {[0.4, 0.75, 1.1].map((y) => <Box key={y} p={[ROAD.x0 - 1.1, y, -10]} s={[0.01, 0.01, 150]} m={tm('wWire', null, { color: '#8A8E94', rough: 0.3, metal: 0.9 })} cast={false} />)}
    {/* the central reservation and the lamps */}
    <Box p={[ROAD.x1 + 0.4, 0.45, -10]} s={[0.4, 0.9, 160]} m={tm('wJersey', null, { color: '#A8A49C', rough: 0.7 })} />
    {Array.from({ length: 5 }, (_, k) => { const z = 25 - k * 35, p: V3 = [ROAD.x1 + 0.4, 12, z]; return <group key={k}><Cyl p={[ROAD.x1 + 0.4, 6, z]} r0={0.1} r1={0.16} h={12} m={tm('wLampPole', null, { color: '#8A8E94', rough: 0.4, metal: 0.8 })} />
      <Box p={[ROAD.x1 - 1.2, 12, z]} s={[3.2, 0.1, 0.1]} m={tm('wLampPole', null, { color: '#8A8E94', rough: 0.4, metal: 0.8 })} />
      <mesh position={[ROAD.x1 - 2.7, 11.9, z]}><boxGeometry args={[0.6, 0.12, 0.25]} /><meshStandardMaterial color="#FFB060" emissive="#FF9030" emissiveIntensity={night ? 6 : 0.2} toneMapped={false} /></mesh>
      {night && <Glow p={[ROAD.x1 - 2.7, 11.8, z]} s={4} col="#FF9A40" o={0.5} cam={[cam[0] - p[0] + 3.1, cam[1] - 11.8, cam[2] - z]} />}</group>; })}
    {/* the far side: flat fields, a farm's lit window, a pylon line */}
    <mesh position={[ROAD.x1 + 60, -0.02, -10]} rotation={[-PI / 2, 0, 0]} material={tm('wField', null, { color: night ? '#2A2E2A' : '#7A7A50', rough: 0.95 })}><planeGeometry args={[110, 200]} /></mesh>
    {[[640, -40], [690, -70], [660, 20]].map(([x, z], k) => <group key={k} position={[x, 0, z]}><Box p={[0, 3, 0]} s={[8, 6, 5]} m={tm('wFarm', null, { color: '#6A4A3A', rough: 0.9 })} /><mesh position={[-4.02, 2.5, 0]} rotation={[0, -PI / 2, 0]}><planeGeometry args={[1, 0.8]} /><meshStandardMaterial color="#FFC870" emissive="#FFB050" emissiveIntensity={night ? 3 : 0} /></mesh></group>)}
  </group>
);
// ---------------------------------------------------------------- the gate, the bin
const Gate: React.FC = () => (
  <group position={[W0 - 8.3, 0, 14]}>
    {[0, 1.6].map((x) => <Box key={x} p={[x, 0.65, 0]} s={[0.14, 1.3, 0.14]} m={tm('wGateWood', null, { color: '#7A6A54', rough: 0.9, bump: 1 })} />)}
    {[0.35, 0.7, 1.05].map((y) => <Box key={y} p={[0.8, y, 0]} s={[1.5, 0.08, 0.05]} m={tm('wGateWood', null, { color: '#7A6A54', rough: 0.9, bump: 1 })} />)}
    <Box p={[0.8, 0.7, 0.01]} s={[1.6, 0.06, 0.04]} r={[0, 0, 0.45]} m={tm('wGateWood', null, { color: '#7A6A54', rough: 0.9, bump: 1 })} />
    <mesh position={[0.8, 1.15, 0.06]}><planeGeometry args={[0.6, 0.22]} /><meshStandardMaterial map={ct('wPrivate', 256, 92, (g) => { g.fillStyle = '#F2EEE2'; g.fillRect(0, 0, 256, 92); g.fillStyle = '#B8262E'; g.font = '900 30px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText('PRIVÉ', 128, 38); g.fillStyle = '#1A1A1A'; g.font = '700 20px "Open Sans", Arial'; g.fillText('Geen afval storten!', 128, 74); })} roughness={0.7} /></mesh>
  </group>
);
const Bin: React.FC = () => (
  <group position={[BIN[0], groundY(BIN[0], BIN[2]), BIN[2]]}>
    <Cyl p={[0, 0.38, 0]} r0={0.24} r1={0.27} h={0.76} m={tm('wBin', null, { color: '#9EA2A8', rough: 0.35, metal: 0.8, bump: 0.6 })} />
    {[0.15, 0.4, 0.65].map((y) => <mesh key={y} position={[0, y, 0]} material={tm('wBinRib', null, { color: '#B8BCC4', rough: 0.3, metal: 0.9 })}><torusGeometry args={[0.245 + y * 0.03, 0.01, 6, 24]} /></mesh>)}
    <Cyl p={[0, 0.79, 0]} r0={0.29} r1={0.25} h={0.05} m={tm('wBin', null, { color: '#9EA2A8', rough: 0.35, metal: 0.8 })} />
    <Box p={[0, 0.84, 0]} s={[0.14, 0.03, 0.03]} m={tm('wBin', null, { color: '#9EA2A8', rough: 0.35, metal: 0.8 })} />
  </group>
);

// ---------------------------------------------------------------- lights
const CARP = (t: number): { p: V3; brake: number; spin: number } => {
  // the car drives up the hard shoulder from far away and stops by the trees at T.drove + 1.4
  const stopAt = T.drove + 1.4, zS = DUMP[2] + 0.5;
  const u = clamp((t - cutOf(17)) / (stopAt - cutOf(17))), z = lerp(-60, zS, 1 - Math.pow(1 - u, 3));
  return { p: [ROAD.x0 + 1.15, 0, z], brake: u > 0.6 && u < 1 ? 1 : u >= 1 ? 0.6 : 0, spin: z * 3.2 };
};
export const woodsFx = (t: number, cam: V3): Fx[] => {
  const pal = palIdOf(t), n = shotNo(t);
  if (pal === 'wnight') {
    const c = CARP(t);
    return [
      { pos: [ROAD.x1 - 2.7, 11.6, n === 17 ? 25 - 35 * Math.round(Math.max(0, -cam[2]) / 35) : -10], col: '#FF9A40', i: 160, rim: 2, shadow: true, cardCol: '#FFB070' },
      { dir: [0.4, 0.55, -0.7], at: [DUMP[0] + 2, 0, DUMP[2]], box: 10, col: '#8A9AFF', i: 0.5, rim: 1, shadow: n === 18 },
      ...(n === 17 ? [{ pos: [c.p[0], 0.9, c.p[2] + 2.3] as V3, col: '#FF2020', i: 1.5 + 4 * c.brake, rim: 1 }, { pos: [c.p[0], 0.8, c.p[2] - 2.6] as V3, col: '#FFF4D8', i: 20, rim: 1 }] : [{ pos: [DUMP[0] + 3, 1.0, DUMP[2] + 2] as V3, col: '#FFE0C0', i: 3, rim: 1.5 }]),
    ];
  }
  return [
    { dir: [-0.55, 0.3, -0.78], at: [cam[0] + (n === 2 ? 0 : -1), 0, cam[2] - 3], box: n === 2 || n === 23 ? 3 : 12, col: '#FFD098', i: 3.0, rim: 1.2, shadow: true, cardCol: '#FFE0B8' },
    { pos: [cam[0] + 2, 3, cam[2] + 3], col: '#9AB0FF', i: 3, rim: 0.4 },
  ];
};

export const Woods: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const n = shotNo(t), night = palIdOf(t) === 'wnight';
  const c = CARP(t), fz = n === 19 ? farmerZ(t) : 0;
  // the dog: trotting ahead of the landowner (S19), sniffing the sandwich (S20-21), by the bin (S29)
  const dog = n === 19 ? { p: [W0 - 7.0, 0, fz - 0.9] as V3, yaw: 0, walk: 1, sniff: 0 } : n === 20 || n === 21 ? { p: [DUMP[0] + SAND[0] + 0.05, 0, DUMP[2] + SAND[2] + 0.42] as V3, yaw: -2.6, walk: 0, sniff: 0.6 + 0.4 * Math.abs(Math.sin(t * 5)) } : n === 29 ? { p: [BIN[0] + 0.25, 0, BIN[2] + 0.75] as V3, yaw: 2.6, walk: 0, sniff: 0 } : null;
  return (
    <group>
      <Sky t={t} cam={cam} look={night ? { zen: '#0A0E2A', hor: '#3A2E50', low: '#2A2440', cloud: '#1E2040', cloudLit: '#5A5A8A', glow: '#8A5A3A', ld: [0.4, 0.55, -0.7], cover: 0.5, stars: 0.4 } : { zen: '#5A7AD8', hor: '#F2C8A0', low: '#C8A890', cloud: '#E8D8E0', cloudLit: '#FFF0D8', glow: '#FFC890', ld: [-0.55, 0.3, -0.78], cover: 0.35, stars: 0 }} />
      <mesh geometry={groundGeo()} position={[W0 - 6, 0, 0]} material={tm('wGround', litterTex(), { rough: 0.85, rep: [14, 14], bump: 1.8, vc: true })} receiveShadow />
      <Trees cam={cam} />
      <Undergrowth />
      {/* the footpath's edge logs, the gate, the bin */}
      <Gate />
      <Bin />
      <Motorway t={t} cam={cam} night={night} />
      {n === 17 && <Car p={c.p} col="#3A4A5E" lights={1} brake={c.brake} spin={c.spin} />}
      {n === 17 && <BagsFlying t={t} car={c.p} />}
      {n !== 17 && <Spill t={t} cam={cam} />}
      {n === 17 && t > bagLand(0) && <Spill t={t} cam={cam} />}
      {/* passing traffic far up the road at night: headlight pairs */}
      {night && [0, 1, 2].map((k) => { const z = 40 - ((t * 28 + k * 37) % 120); return <group key={k} position={[ROAD.x0 + 5.5, 0.7, z]}>{[-0.6, 0.6].map((x) => <mesh key={x} position={[x, 0, 0]}><sphereGeometry args={[0.1, 8, 6]} /><meshStandardMaterial color="#FFF4D8" emissive="#FFF4D8" emissiveIntensity={8} toneMapped={false} /></mesh>)}<Glow p={[0, 0, 0]} s={2.2} col="#FFF0D0" o={0.4} cam={[cam[0] - ROAD.x0 - 5.5, cam[1] - 0.7, cam[2] - z]} /></group>; })}
      {/* the morning mist between the trunks */}
      {!night && Array.from({ length: 22 }, (_, k) => { const p: V3 = [W0 - 26 + 26 * rnd(k * 3.3), 0.6 + rnd(k) * 0.9, cam[2] - 4 - 30 * rnd(k * 1.7)]; const yaw = Math.atan2(cam[0] - p[0], cam[2] - p[2]); return <group key={k} position={p} rotation={[0, yaw, 0]}><mesh renderOrder={5}><planeGeometry args={[7, 2.2]} /><primitive object={gm('wmist', glowTex(), '#FFE8D8', 0.16, false)} attach="material" /></mesh></group>; })}
      {dog && <Dog p={[dog.p[0], groundY(dog.p[0], dog.p[2]), dog.p[2]]} yaw={dog.yaw} t={t} walk={dog.walk} sniff={dog.sniff} />}
    </group>
  );
};
