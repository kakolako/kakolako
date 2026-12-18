// THE ICE SHEET over Camp Century (references: Signal Corps aerials of the camp, 1960-61; Camp Century site photos; NASA's 2024
// UAVSAR flight; NSIDC melt-season photos): flat white to every horizon, wind-carved sastrugi, the vent stacks and antenna masts
// that were all you could see of the camp, the plywood portal hut over the access shaft, a flag, a tracked snow tractor, drums.
// Six moods: dusk (S1), moonlight (S11), blizzard (S17), the ice river from high up (S21), a clear day with the radar plane
// (S23), and summer melt, decades later, with the camp gone under (S26).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, STACKS, MASTS, PORTAL, FLAG, SNOCAT, GRID_Y, palIdOf, shotNo, clamp, planeAt, rnd, PLANE_V } from './cues';
import { Actor } from './cast';
import type { Fx } from './fx';
import { Sky, Orb, SkyLook } from './sky';
import { fbm2, makeTerrain } from './nature';
import { tm } from './tex3';
import { ct } from './tex2';
import { boardTex } from './tex2';
import { snowTex, snowM, hutM, paintM, steelM, blackM, rubberM, woodM, glassM, Box, Cyl, Glow, Stack, Mast, Drum, Crate, Flakes } from './icekit';

// ---------------------------------------------------------------- light
const SUN: Record<string, V3> = { dusk: [-0.55, 0.11, -0.83], moon: [0.42, 0.42, -0.8], blizzard: [0.2, 0.9, -0.3], flow: [-0.62, 0.16, -0.77], day: [0.35, 0.55, -0.55], summer: [0.55, 0.62, -0.42] };
export const surfaceFx = (t: number): Fx[] => {
  const pal = palIdOf(t);
  if (pal === 'dusk') return [{ dir: SUN.dusk, at: [0, 0, -14], box: 46, col: '#FFAE78', i: 2.6, rim: 3, shadow: true }];
  if (pal === 'moon') return [{ dir: SUN.moon, at: [0, 0, -14], box: 40, col: '#A0B0FF', i: 1.1, rim: 2, shadow: true }];
  if (pal === 'blizzard') return [
    { dir: SUN.blizzard, at: [13, 0, 9], box: 14, col: '#C8D0F0', i: 0.9, rim: 0, shadow: true },
    { pos: [SNOCAT[0] - 2.1, 1.3, SNOCAT[2] + 0.5], col: '#FFD8A0', i: 40, rim: 3, cardCol: '#FFE8C8' },
    { pos: [PORTAL[0] + 0.8, 2.8, PORTAL[2] + 2.75], col: '#FFC070', i: 8, rim: 2 },
  ];
  if (pal === 'flow') return [{ dir: SUN.flow, at: [0, 0, -300], box: 400, col: '#FFC890', i: 2.6, rim: 0, shadow: false }];
  if (pal === 'day') { const p = planeAt(t); return [{ dir: SUN.day, at: [p[0], 0, p[2]], box: 90, col: '#FFF4E8', i: 3.0, rim: 0, shadow: true }]; }
  return [{ dir: SUN.summer, at: [0, 0, -2], box: 14, col: '#FFE8C8', i: 3.0, rim: 0, shadow: true }];
};
const SKIES: Record<string, SkyLook> = {
  dusk: { zen: '#2E2C78', hor: '#FF9A6A', low: '#C88A9A', cloud: '#6A4A7A', cloudLit: '#FFB888', glow: '#FFB070', ld: SUN.dusk, cover: 0.32, stars: 0.12 },
  moon: { zen: '#060C2C', hor: '#24306A', low: '#1A2250', cloud: '#1C2250', cloudLit: '#8A98D8', glow: '#5A6AC0', ld: SUN.moon, cover: 0.18, stars: 1.0 },
  blizzard: { zen: '#6A72A0', hor: '#8A92B8', low: '#7A82A8', cloud: '#7A82A8', cloudLit: '#A8B0D0', glow: '#A0A8D0', ld: SUN.blizzard, cover: 0.9, stars: 0 },
  flow: { zen: '#3A4AB0', hor: '#FFC8A0', low: '#C8A8B8', cloud: '#8A80B8', cloudLit: '#FFE0C0', glow: '#FFC080', ld: SUN.flow, cover: 0.26, stars: 0 },
  day: { zen: '#1E4ED0', hor: '#A8C8F8', low: '#C8D8F8', cloud: '#C8D4F0', cloudLit: '#FFFFFF', glow: '#FFF0D8', ld: SUN.day, cover: 0.2, stars: 0 },
  summer: { zen: '#2A5AD8', hor: '#B8D0F8', low: '#D0DCF8', cloud: '#C8D0E8', cloudLit: '#FFFFFF', glow: '#FFF0D0', ld: SUN.summer, cover: 0.3, stars: 0 },
};

// ---------------------------------------------------------------- the snow surface
const height = (x: number, z: number) => {
  const sas = 0.09 * Math.sin(x * 1.3 + 2.2 * fbm2(x * 0.05, z * 0.05)) * fbm2(x * 0.2, z * 0.6, 3);   // sastrugi, ridged across the wind
  return sas + 0.25 * (fbm2(x * 0.02 + 7, z * 0.02 - 3, 3) - 0.5);
};
const snowGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => (g ??= makeTerrain(260, 360, height, (x, z, y) => {
  const k = 0.94 + 0.06 * fbm2(x * 0.08, z * 0.08) + y * 0.2; return new THREE.Color(k * 0.97, k * 0.97, k);
})); })();
const terrSnowM = () => tm('surfSnow', snowTex(), { rough: 0.6, rep: [90, 90], bump: 0.5, vc: true, color: '#F6F8FF' });

// the camp's tunnel grid in plan (S1 x-ray, S23 swath): Main Street along -z under x = 0, side trenches off it
export const GRID: [V3, V3][] = (() => {
  const L: [V3, V3][] = [[[0, 0, 6], [0, 0, -64]]];
  for (let k = 0; k < 10; k++) { const z = -2 - k * 6.4, s = k % 2 ? 1 : -1, len = 10 + (k % 3) * 5; L.push([[0, 0, z], [s * len, 0, z]]); if (k % 3 === 0) L.push([[0, 0, z - 2.6], [-s * (len - 4), 0, z - 2.6]]); }
  L.push([[-14, 0, -18], [-14, 0, -40]], [[15, 0, -8], [15, 0, -30]]);
  return L;
})();
const GridGlow: React.FC<{ o: number; y: number; at?: V3; s?: number; col?: string }> = ({ o, y, at = [0, 0, 0], s = 1, col = '#7AF0FF' }) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }), []);
  m.color.set(col); m.opacity = o;
  return (
    <group position={[at[0], y, at[2]]} scale={[s, 1, s]}>
      {GRID.map(([a, b], i) => { const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz);
        return <group key={i}>
          <mesh material={m} position={[(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2]} rotation={[-Math.PI / 2, 0, -Math.atan2(dz, dx)]} renderOrder={9}><planeGeometry args={[L + (i === 0 ? 1.2 : 0.7), i === 0 ? 1.4 : 0.9]} /></mesh>
          <mesh material={m} position={[(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2]} rotation={[-Math.PI / 2, 0, -Math.atan2(dz, dx)]} renderOrder={9}><planeGeometry args={[L + 2.4, i === 0 ? 3.6 : 2.4]} /></mesh>
        </group>; })}
    </group>
  );
};

// ---------------------------------------------------------------- camp pieces
// the portal hut over the shaft: plywood on a timber frame, a low pitched roof, snow banked to the eaves, a lamp over the door
const Portal: React.FC<{ cam: V3; lampOn: number; t: number }> = ({ cam, lampOn }) => {
  const P = PORTAL, wall = hutM('#7A8A6A', 2, 1), trim = woodM('#3A3A2E'), sn = snowM(3);
  return (
    <group position={P}>
      <Box p={[0, 1.6, 0]} s={[4, 3.2, 5]} m={wall} />
      {[-1, 1].map((k) => <Box key={k} p={[k * 1.02, 3.55, 0]} s={[2.3, 0.12, 5.4]} r={[0, 0, k * -0.3]} m={tm('roofTar', null, { color: '#2E2A2A', rough: 0.8 })} />)}
      {[-1, 1].map((k) => <mesh key={'rs' + k} material={sn} position={[k * 1.0, 3.66, 0]} rotation={[0, 0, k * -0.3]} scale={[1.1, 0.12, 2.7]}><sphereGeometry args={[1, 16, 8]} /></mesh>)}
      {/* the door, its frame, a step, the lamp and the sign */}
      <Box p={[0.8, 1.05, 2.52]} s={[1.0, 2.1, 0.06]} m={woodM('#5A4A32')} />
      {[-0.55, 0.55].map((x) => <Box key={x} p={[0.8 + x, 1.1, 2.54]} s={[0.1, 2.25, 0.08]} m={trim} />)}
      <Box p={[0.8, 2.25, 2.54]} s={[1.2, 0.1, 0.08]} m={trim} />
      <Cyl p={[0.8, 2.55, 2.66]} r0={0.1} r1={0.18} h={0.14} m={tm('lampShade', null, { color: '#2A3028', rough: 0.4, metal: 0.5 })} />
      <mesh position={[0.8, 2.47, 2.66]}><sphereGeometry args={[0.06, 12, 8]} /><meshStandardMaterial color="#FFE0A0" emissive="#FFB050" emissiveIntensity={8 * lampOn} toneMapped={false} /></mesh>
      {lampOn > 0 && <Glow p={[0.8, 2.45, 2.7]} s={1.6} col="#FFB060" o={0.6 * lampOn} cam={[cam[0] - P[0], cam[1] - P[1], cam[2] - P[2]]} />}
      <mesh position={[-0.9, 2.55, 2.53]}><planeGeometry args={[1.7, 0.5]} /><meshStandardMaterial map={boardTex('portalSign', [{ t: 'CAMP CENTURY', size: 64, y: 70, col: '#F4EEDC' }, { t: 'U.S. ARMY', size: 34, y: 140, col: '#E8C86A' }], { w: 512, h: 180, bg: '#2A3A2A' })} roughness={0.7} /></mesh>
      {/* drifts banked against the walls */}
      {[[2.1, 0, 0, 0.9, 0.9, 2.8], [-2.1, 0, 0.3, 1.0, 1.1, 2.6], [0, 0, -2.6, 2.4, 0.8, 0.9], [-1.4, 0, 2.6, 0.9, 0.5, 0.6]].map(([x, y, z, a, b, c], i) => <mesh key={i} material={sn} position={[x, y, z]} scale={[a, b, c]} castShadow receiveShadow><sphereGeometry args={[1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>)}
    </group>
  );
};
// the flag on its pole; lowered in S17
const flagTex = () => ct('usflag', 760, 400, (g) => {
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#F4F2EC' : '#B22234'; g.fillRect(0, i * 400 / 13, 760, 400 / 13 + 1); }
  g.fillStyle = '#3C3B6E'; g.fillRect(0, 0, 304, 215);
  g.fillStyle = '#F4F2EC'; for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) { const x = 25 + c * 50 + (r % 2 ? 25 : 0), y = 14 + r * 23; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 3.6 : 9; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
});
const Flag: React.FC<{ t: number; lower: number }> = ({ t, lower }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(1.5, 0.8, 16, 6), []);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const x = (i % 17) / 16; pos.setZ(i, x * 0.22 * Math.sin(t * 9 - x * 5) + x * x * 0.1); }
  pos.needsUpdate = true; geo.computeVertexNormals();
  const y = 5.6 - lower * 4.4;
  return (
    <group position={FLAG}>
      <Cyl p={[0, 3.0, 0]} r0={0.05} r1={0.035} h={6} m={steelM()} />
      <mesh material={steelM()} position={[0, 6.05, 0]}><sphereGeometry args={[0.08, 12, 8]} /></mesh>
      <mesh geometry={geo} position={[0.78, y, 0]} castShadow><meshStandardMaterial map={flagTex()} side={THREE.DoubleSide} roughness={0.8} /></mesh>
      <mesh material={tm('halyard', null, { color: '#E8E4D8', rough: 0.9 })} position={[0.04, 3, 0]}><cylinderGeometry args={[0.006, 0.006, 6, 4]} /></mesh>
    </group>
  );
};
// a tracked snow tractor (Tucker Sno-Cat type): four track pontoons, an orange cab with a split windscreen, roof rack, headlights
const SnoCat: React.FC<{ cam: V3; lights: number }> = ({ cam, lights }) => {
  const body = paintM('#D8722A', 1, 1, 0.3), dk = paintM('#3A3A38', 1, 1, 0.4);
  return (
    <group position={SNOCAT}>
      {[[-1.4, -0.85], [-1.4, 0.85], [1.4, -0.85], [1.4, 0.85]].map(([x, z], i) => (
        <group key={i} position={[x, 0.45, z]}>
          <mesh material={rubberM()} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 1]} castShadow><capsuleGeometry args={[0.42, 1.2, 6, 16]} /></mesh>
          {Array.from({ length: 12 }, (_, k) => <Box key={k} p={[-0.95 + k * 0.17, 0.43, 0]} s={[0.05, 0.05, 0.58]} m={steelM()} cast={false} />)}
        </group>
      ))}
      <Box p={[0, 1.0, 0]} s={[3.6, 0.3, 1.6]} m={dk} />
      <Box p={[0.3, 1.75, 0]} s={[3.0, 1.2, 1.9]} m={body} />
      <Box p={[-1.35, 1.45, 0]} s={[0.9, 0.6, 1.8]} m={body} />
      {/* the windscreen and side windows */}
      {[-1, 1].map((k) => <mesh key={k} position={[-1.21, 1.95, k * 0.45]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.8, 0.55]} /><primitive object={glassM('#9AB0D0')} attach="material" /></mesh>)}
      {[-0.5, 0.5, 1.4].map((x) => <mesh key={x} position={[x, 1.95, 0.96]}><planeGeometry args={[0.7, 0.5]} /><primitive object={glassM('#9AB0D0')} attach="material" /></mesh>)}
      <Box p={[0.3, 2.42, 0]} s={[2.6, 0.08, 1.7]} m={steelM()} />
      <Crate p={[0.8, 2.46, 0]} s={[1.1, 0.4, 0.9]} />
      {/* headlights */}
      {[-0.6, 0.6].map((z) => <group key={z} position={[-1.82, 1.5, z]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={dk}><cylinderGeometry args={[0.13, 0.13, 0.12, 16]} /></mesh>
        <mesh position={[-0.065, 0, 0]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[0.11, 16]} /><meshStandardMaterial color="#FFF0D0" emissive="#FFE0A0" emissiveIntensity={10 * lights} toneMapped={false} /></mesh>
        {lights > 0 && <Glow p={[-0.12, 0, 0]} s={2.4} col="#FFD8A0" o={0.75 * lights} cam={[cam[0] - SNOCAT[0] + 1.82, cam[1] - 1.5, cam[2] - SNOCAT[2] - z]} />}
      </group>)}
    </group>
  );
};
// the radar plane: a Gulfstream-class twin jet (T-tail, rear engines, swept wing with winglets), plain white with a blue line,
// no logos; the radar pod under the belly. Nose toward -z.
const Plane: React.FC<{ p: V3 }> = ({ p }) => {
  const white = paintM('#F2F2F0', 1, 1, 0.35), blue = tm('planeBlue', null, { color: '#2A4A9A', rough: 0.35, metal: 0.3 }), grey = paintM('#B8BCC4', 1, 1, 0.4);
  const win = useMemo(() => Array.from({ length: 6 }, (_, i) => -5 + i * 1.55), []);
  return (
    <group position={p} rotation={[0.02, 0, 0.04]}>
      <mesh material={white} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[1.15, 17, 10, 28]} /></mesh>
      <mesh material={white} position={[0, 0.1, -10.2]} rotation={[-Math.PI / 2, 0, 0]} castShadow><coneGeometry args={[1.1, 3.2, 28]} /></mesh>
      <mesh material={white} position={[0, 0.35, 10.8]} rotation={[Math.PI / 2 + 0.12, 0, 0]} castShadow><coneGeometry args={[0.95, 4.4, 24]} /></mesh>
      {/* cheatline */}
      {[-1, 1].map((k) => <Box key={k} p={[k * 1.13, -0.05, 0]} s={[0.03, 0.16, 18]} m={blue} cast={false} />)}
      {/* cockpit and cabin windows (the GIII's big ovals) */}
      {[-1, 1].map((k) => win.map((z) => <mesh key={k + '_' + z} position={[k * 1.14, 0.35, z]} rotation={[0, k * Math.PI / 2, 0]} scale={[1, 1.25, 1]}><circleGeometry args={[0.2, 16]} /><meshStandardMaterial color="#1A2232" roughness={0.1} metalness={0.4} /></mesh>))}
      <mesh position={[0, 0.55, -9.4]} rotation={[-0.9, 0, 0]}><planeGeometry args={[1.6, 0.55]} /><meshStandardMaterial color="#1A2232" roughness={0.1} metalness={0.5} /></mesh>
      {/* wings: swept, with winglets */}
      {[-1, 1].map((k) => (
        <group key={'w' + k} position={[k * 1.0, -0.55, 0.5]} rotation={[0, k * -0.5, k * -0.05]}>
          <Box p={[k * 5.6, 0, 0]} s={[11.2, 0.22, 2.6]} m={white} />
          <Box p={[k * 11.1, 0.75, 0.4]} s={[0.12, 1.6, 1.1]} r={[0.35, 0, 0]} m={white} />
          <Box p={[k * 5.6, -0.13, 0.9]} s={[10, 0.06, 0.5]} m={grey} cast={false} />
        </group>
      ))}
      {/* rear engines on pylons */}
      {[-1, 1].map((k) => (
        <group key={'e' + k} position={[k * 2.15, 0.55, 6.4]}>
          <Box p={[-k * 0.55, 0, 0]} s={[0.9, 0.2, 1.4]} m={white} />
          <mesh material={grey} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.7, 0.62, 4.2, 24]} /></mesh>
          <mesh material={blackM()} position={[0, 0, -2.11]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.6, 24]} /></mesh>
        </group>
      ))}
      {/* T-tail */}
      <Box p={[0, 2.6, 10.4]} s={[0.24, 4.4, 2.8]} r={[-0.5, 0, 0]} m={white} />
      <Box p={[0, 4.6, 11.6]} s={[7.6, 0.18, 1.7]} r={[0, 0, 0]} m={white} />
      <Box p={[0, 3.0, 10.7]} s={[0.26, 0.6, 2.2]} r={[-0.5, 0, 0]} m={blue} cast={false} />
      {/* the radar pod under the belly, and the landing-gear doors */}
      <mesh material={grey} position={[0, -1.45, -0.5]} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.38, 3.6, 6, 18]} /></mesh>
      <Box p={[0, -1.1, -0.5]} s={[0.25, 0.4, 2.6]} m={grey} />
    </group>
  );
};
// the radar's footprint: SAR looks sideways (port side), a fan from the pod down to a lit swath on the ice
const RadarFan: React.FC<{ p: V3; t: number }> = ({ p, t }) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color: '#7AE0FF', transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }), []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const near = -18, far = -64, L = 26;   // swath across x from near to far (relative to the plane), length L along z
    const v = [0, 0, -L * 0.1, 0, 0, L * 0.1, near, -p[1], -L / 2, near, -p[1], L / 2, far, -p[1], -L / 2, far, -p[1], L / 2];
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.setIndex([0, 2, 3, 0, 3, 1, 0, 4, 2, 1, 3, 5, 0, 1, 5, 0, 5, 4]); g.computeVertexNormals(); return g;
  }, [p[1]]);
  const pulse = 0.12 + 0.04 * Math.sin(t * 20);
  m.opacity = pulse;
  return (
    <group position={[p[0], p[1] - 1.5, p[2]]}>
      <mesh geometry={geo} material={m} renderOrder={8} />
      <mesh position={[-41, -p[1] + 1.6, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={8}><planeGeometry args={[46, 26]} /><meshBasicMaterial color="#9AEFFF" transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- the ice river (S21): flow bands and crevasses streaming to the coast
const flowTex = () => ct('flowbands2', 512, 2048, (g, r) => {
  g.clearRect(0, 0, 512, 2048);
  const X = (x0: number, y: number, i: number) => x0 + 26 * Math.sin(y * 0.0031 + i * 0.7) + 10 * Math.sin(y * 0.011 + i);
  // fine flow foliation: long pale and blue streaks
  for (let i = 0; i < 90; i++) { const x0 = r() * 512, w = 1 + r() * 3; g.strokeStyle = r() < 0.55 ? `rgba(70,100,180,${0.25 + r() * 0.25})` : `rgba(255,255,255,${0.35 + r() * 0.3})`; g.lineWidth = w; g.beginPath(); for (let y = 0; y <= 2048; y += 32) g.lineTo(X(x0, y, i), y); g.stroke(); }
  // medial moraines: dark rock-dust stripes the ice carries down like silt in a river
  [120, 205, 300, 392].forEach((x0, i) => { g.strokeStyle = `rgba(58,50,58,${0.7 - i * 0.06})`; g.lineWidth = 9 + (i % 2) * 7; g.lineCap = 'round'; g.beginPath(); for (let y = 0; y <= 2048; y += 32) g.lineTo(X(x0, y, i * 3), y); g.stroke(); g.strokeStyle = 'rgba(40,34,40,0.4)'; g.lineWidth = 3; g.stroke(); });
  // crevasse fields near the edges, where the ice is stretched
  for (let i = 0; i < 46; i++) { const y = r() * 2048, side = r() < 0.5, x0 = side ? 10 + r() * 80 : 420 + r() * 80; for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(20,40,110,${0.55 + r() * 0.3})`; g.lineWidth = 2 + r() * 2.5; g.beginPath(); const yy = y + k * 11; g.moveTo(x0, yy); g.quadraticCurveTo(x0 + 22, yy + (side ? -14 : 14), x0 + 48 + r() * 24, yy + 3); g.stroke(); } }
}, { repeat: [1, 1] });
const FlowBands: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const tx = useMemo(() => { const x = flowTex().clone(); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(1, 1.2); x.needsUpdate = true; return x; }, []);
  tx.offset.y = (t * (0.05 + k * 0.03)) % 1;
  return <mesh position={[0, 1.5 + k * 0.1, -900]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}><planeGeometry args={[250, 1800]} /><meshBasicMaterial map={tx} transparent depthWrite={false} opacity={k ? 0.45 : 1} fog={false} /></mesh>;
};
// the valley walls: ranges of dark rock with snow on every ledge that faces up (a jagged displaced mesh, not cones)
const ridgeGeo = (seed: number) => {
  const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = fbm2(v.x * 2.2 + seed, v.z * 2.2 + v.y * 1.7 - seed, 4), k = 0.7 + 0.75 * n + 0.18 * Math.abs(Math.sin(v.x * 9 + seed) * Math.cos(v.z * 7)); v.multiplyScalar(k); if (v.y < 0) v.y *= 0.3; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  const nr = g.attributes.normal as THREE.BufferAttribute, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const up = nr.getY(i), y = p.getY(i), snow = up > 0.55 - 0.25 * y ? 1 : 0; const c = snow ? [0.93, 0.94, 0.99] : [0.2 + 0.05 * fbm2(i * 0.1, 1), 0.18, 0.21]; col.set(c, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
};
const Ridges: React.FC = () => {
  const geos = useMemo(() => [0, 1, 2, 3].map((k) => ridgeGeo(k * 3.7)), []);
  const rock = tm('nunatak2', null, { color: '#FFFFFF', rough: 0.85, vc: true, bump: 1 });
  const peaks = useMemo(() => Array.from({ length: 40 }, (_, i) => { const side = i % 2 ? 1 : -1, z = -60 - Math.floor(i / 2) * 85 - rnd(i) * 40; return [side * (150 + rnd(i * 3) * 40), z, 30 + rnd(i * 7) * 40, 30 + rnd(i * 5) * 25] as [number, number, number, number]; }), []);
  return <group>{peaks.map(([x, z, h, r], i) => <mesh key={i} geometry={geos[i % 4]} material={rock} position={[x, -6, z]} scale={[r, h, r * 1.7]} rotation={[0, rnd(i * 11) * 3, 0]} castShadow receiveShadow />)}</group>;
};

// ---------------------------------------------------------------- summer melt (S26): streams of blue meltwater into a crack
const STREAM: [number, number][] = [[-16, -34], [-11, -24], [-7, -15], [-3.5, -8], [-1.2, -3.2], [0, 0]];
const streamAt = (u: number): [number, number] => { const k = u * (STREAM.length - 1), i = Math.min(STREAM.length - 2, Math.floor(k)), f = k - i, a = STREAM[Math.max(0, i - 1)], b = STREAM[i], c = STREAM[i + 1], d = STREAM[Math.min(STREAM.length - 1, i + 2)];
  const cr = (p0: number, p1: number, p2: number, p3: number) => 0.5 * (2 * p1 + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f * f * f);
  return [cr(a[0], b[0], c[0], d[0]), cr(a[1], b[1], c[1], d[1])]; };
const waterTex = () => ct('meltwater', 256, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#3A8AD8'); gr.addColorStop(0.5, '#1E5EC0'); gr.addColorStop(1, '#3A8AD8'); g.fillStyle = gr; g.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(220,240,255,${0.15 + r() * 0.4})`; g.lineWidth = 1 + r() * 2; const x = r() * 256, y = r() * 1024; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y + 10, x + (r() - 0.5) * 10, y + 24 + r() * 30); g.stroke(); }
}, { repeat: [1, 1] });
// a jagged slot: a long lens with ragged edges (w = its widest)
const crackGeo = (w: number) => { const sh = new THREE.Shape(); const n = 18; for (let i = 0; i <= n; i++) { const u = i / n, x = (u - 0.5) * 2.6 * (0.8 + w * 0.2), y = w / 2 * Math.sin(Math.PI * u) ** 0.7 * (0.75 + 0.5 * rnd(i * 3 + w * 10)); if (i) sh.lineTo(x, y); else sh.moveTo(x, y); } for (let i = n - 1; i > 0; i--) { const u = i / n, x = (u - 0.5) * 2.6 * (0.8 + w * 0.2), y = -w / 2 * Math.sin(Math.PI * u) ** 0.7 * (0.75 + 0.5 * rnd(i * 7 + w * 10)); sh.lineTo(x, y); } sh.closePath(); return new THREE.ShapeGeometry(sh); };
const Melt: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const N = 90;
  const ribbon = (w: (u: number) => number, y: number) => {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= N; i++) { const u = i / N, [x, z] = streamAt(u), [x2, z2] = streamAt(Math.min(1, u + 0.01)); const dx = x2 - x, dz = z2 - z, L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L, ww = w(u);
      pos.push(x + nx * ww, y + height(x + nx * ww, z + nz * ww), z + nz * ww, x - nx * ww, y + height(x - nx * ww, z - nz * ww), z - nz * ww); uv.push(0, u * 14, 1, u * 14); }
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const geoW = useMemo(() => ribbon((u) => 0.25 + 0.5 * u * (1 - u) * 2.2, 0.075), []);
  const geoB = useMemo(() => ribbon((u) => 0.55 + 0.7 * u * (1 - u) * 2.2, 0.06), []);
    return (
    <group>
      <mesh geometry={geoB} receiveShadow><meshStandardMaterial map={snowTex()} color="#B8D4F4" roughness={0.25} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={geoW} renderOrder={2}><meshStandardMaterial color="#3A86E0" roughness={0.06} metalness={0.0} emissive="#2A6ADE" emissiveIntensity={0.5} transparent opacity={0.92} envMapIntensity={2} side={THREE.DoubleSide} /></mesh>
      {/* the crack the water pours into: a dark-blue slot in the snow, its lips glazed blue ice */}
      <mesh geometry={crackGeo(0.42)} position={[0.15, height(0.15, 0.35) + 0.09, 0.35]} rotation={[-Math.PI / 2, 0, 0.5]} renderOrder={3}><meshBasicMaterial color="#04122E" side={THREE.DoubleSide} /></mesh>
      <mesh geometry={crackGeo(1.0)} position={[0.15, height(0.15, 0.35) + 0.085, 0.35]} rotation={[-Math.PI / 2, 0, 0.5]}><meshStandardMaterial color="#7AB8F0" roughness={0.15} side={THREE.DoubleSide} /></mesh>
      {/* water falling over the lip: drops in a little cascade */}
      {Array.from({ length: 26 }, (_, i) => { const u = ((t * 1.6 + rnd(i)) % 1), x = 0.05 + (rnd(i * 3) - 0.5) * 0.4, z = 0.2 + (rnd(i * 5) - 0.5) * 0.15; return <Glow key={i} p={[x, height(0, 0) + 0.08 - u * u * 0.8, z]} s={0.05 + 0.03 * rnd(i * 7)} col="#CFEFFF" o={0.85 * (1 - u)} cam={cam} />; })}
      {/* puddles, sun glints */}
      {[[-4.6, -10.5, 1.4], [-8.2, -19, 2.0], [-2.2, -5.4, 0.8], [2.6, -7, 1.1]].map(([x, z, r], i) => <mesh key={i} position={[x, height(x, z) + 0.11, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.6, 1]}><circleGeometry args={[r, 32]} /><meshStandardMaterial color="#4A90E0" roughness={0.05} metalness={0.2} envMapIntensity={2} /></mesh>)}
      {Array.from({ length: 8 }, (_, i) => { const [x, z] = streamAt(0.1 + rnd(i * 2) * 0.8); return <Glow key={'g' + i} p={[x, height(x, z) + 0.12, z]} s={0.12 + 0.2 * Math.max(0, Math.sin(t * 6 + i * 2))} col="#FFFFFF" o={0.8} cam={cam} />; })}
      {/* what is left of the camp up here: one rusted pipe, leaning */}
      <group position={[-2.8, height(-2.8, -3.6) - 0.1, -3.6]} rotation={[0.18, 0, -0.12]}>
        <Cyl p={[0, 0.5, 0]} r0={0.16} h={1.2} m={tm('rustPipe', null, { color: '#6A3A22', rough: 0.8, metal: 0.4 })} />
        <mesh material={tm('rustPipe', null, { color: '#6A3A22', rough: 0.8, metal: 0.4 })} position={[0, 1.1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.16, 0.025, 6, 16]} /></mesh>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- the set
export const Surface: React.FC<{ t: number; cam: V3; actors?: Actor[] }> = ({ t, cam }) => {
  const pal = palIdOf(t), n = shotNo(t);
  const camp = pal === 'dusk' || pal === 'moon' || pal === 'blizzard';
  const sky = SKIES[pal];
  const xray = n === 1 ? clamp((t - T.inside + 0.05) / 0.35) : 0;
  const pl = planeAt(t);
  const lower = n === 17 ? clamp((t - T.army) / 1.2) : 0;
  return (
    <group>
      <Sky t={t} cam={cam} look={sky} />
      {pal === 'dusk' && <Orb cam={cam} dir={SUN.dusk} col="#FFC890" r={50} glow={9} />}
      {pal === 'moon' && <Orb cam={cam} dir={SUN.moon} col="#EEF0FF" r={34} glow={7} />}
      {pal === 'flow' && <Orb cam={cam} dir={SUN.flow} col="#FFD8A8" r={46} glow={9} />}
      {/* the snow: a detailed patch round the camp, a flat sheet to the horizon */}
      <mesh geometry={snowGeo()} material={terrSnowM()} position={[0, 0, -20]} receiveShadow castShadow={pal === 'dusk' || pal === 'flow'} />
      <mesh material={snowM(600)} position={[0, -0.06, -1500]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[9000, 9000]} /></mesh>
      {camp && <>
        {STACKS.map(([x, z, h], i) => <Stack key={i} p={[x, 0, z]} h={h} t={t} cam={cam} seed={i} steam={pal === 'blizzard' ? 0 : 1} />)}
        {MASTS.map(([x, z, h], i) => <Mast key={'m' + i} p={[x, 0, z]} h={h} t={t + i} cam={cam} />)}
        <Portal cam={cam} lampOn={pal === 'blizzard' || pal === 'moon' || pal === 'dusk' ? 1 : 0} t={t} />
        <Flag t={t} lower={lower} />
        <SnoCat cam={cam} lights={pal === 'blizzard' ? 1 : 0} />
        {[[5.6, 10.6], [6.3, 11.2], [5.2, 11.6], [6.9, 10.4], [4.6, 10.9]].map(([x, z], i) => <Drum key={'d' + i} p={[x, 0, z]} r={[0, i, 0]} col={i % 2 ? '#5A6A3A' : '#8A2A22'} />)}
        <Drum p={[6.0, 0.88, 11.0]} r={[0, 0.4, 0]} col="#5A6A3A" />
        <Crate p={[12.4, 0, 3.2]} s={[1.2, 0.8, 1.0]} r={0.3} txt="U.S." />
        {/* a buried hut roof and a ventilator hood showing where a side trench runs */}
        <Box p={[-12, 0.25, -26]} s={[3, 0.5, 6]} m={hutM('#6A6E5A', 2, 1)} />
      </>}
      {/* S1: the x-ray: the snow turns glassy and the tunnel grid glows beneath it */}
      {xray > 0 && <>
        <GridGlow o={0.55 * xray} y={GRID_Y} col="#80E8FF" />
        <mesh position={[0, 0.05, -20]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={8}><planeGeometry args={[90, 110]} /><meshBasicMaterial color="#5A80FF" transparent opacity={0.12 * xray} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
      </>}
      {pal === 'blizzard' && <>
        <Flakes c={[cam[0] - 6, cam[1], cam[2] - 6]} r={[9, 4, 9]} n={420} t={t} cam={cam} fall={2.2} wind={[-14, 0, -6]} s={0.06} o={0.8} />
        <Flakes c={[13, 3, 10]} r={[10, 4, 6]} n={300} t={t + 3} cam={cam} fall={2.5} wind={[-16, 0, -4]} s={0.09} o={0.6} />
        {/* drifting spindrift sheets along the ground */}
        {Array.from({ length: 10 }, (_, i) => <Glow key={i} p={[((20 - t * 9 + i * 4) % 22) + 4, 0.25, 8 + (i % 4) * 2]} s={3 + (i % 3)} col="#E8ECF8" o={0.18} cam={cam} />)}
      </>}
      {pal === 'moon' && <Flakes c={[cam[0], cam[1], cam[2] - 4]} r={[6, 4, 6]} n={90} t={t} cam={cam} fall={0.3} s={0.02} o={0.7} />}
      {pal === 'flow' && <>
        <Ridges />
        {[0, 1].map((k) => <FlowBands key={k} k={k} t={t} />)}
      </>}
      {pal === 'day' && <>
        <Plane p={pl} />
        <RadarFan p={pl} t={t} />
        {/* in the swath, the faint ghost of the grid far under the ice */}
        <GridGlow o={0.35 * clamp((t - T.radar + 0.4) / 0.5)} y={0.2} at={[pl[0] - 40, 0, pl[2] + 10 + PLANE_V * 0]} s={0.6} col="#9AF4FF" />
      </>}
      {pal === 'summer' && <Melt t={t} cam={cam} />}
    </group>
  );
};
