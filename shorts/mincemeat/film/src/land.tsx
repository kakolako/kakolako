// The land: a Greek mountain road where the panzers grind past a signpost (S22) and a Sicilian beach at sunrise where the ramps drop
// (S24). References (PRODUCTION_BRIEF.md): the Panzer IV Ausf. G/H (hull 5.89 x 2.88 m, 2.68 m tall, eight road wheels a side in
// four bogies, four return rollers, front drive sprocket, rear idler, side skirts and turret skirts, the long 7.5 cm gun with its
// double-baffle muzzle brake, dunkelgelb with olive and brown stripes; no markings are shown). The 1st Panzer Division really was
// moved to Greece in June 1943. The LCVP (10.97 x 3.29 m, plywood hull, steel bow ramp, coxswain aft, two .30 gun tubs) as
// photographed at Gela on 10 July 1943, with transports, destroyers and barrage balloons off the beach.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, GREECE, SICILY, SIGNP, tankX, TANK_Z, tankBob, LCVP, swell, rnd, clamp, smooth, cutOf, shotNo } from './cues';
import { beachY } from './cast';
import { tm, stoneTex } from './tex3';
import { ct } from './tex2';
import { Box, Cyl, Glow } from './icekit';
import { OliveTree, Cypress, Bush, Rock, RockPile, Crate, RopeCoil } from './envkit';
import { Grass, Ridges, Clouds } from './lookworld';
import { Water, Sky, Orb, Coast, Spray, SEA_LOOK, SKY_LOOK } from './sea';
import type { Fx } from './fx';

const PI = Math.PI;
const puffTex = () => ct('ldPuff', 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

// ---------------------------------------------------------------- the Panzer IV
// paint: dunkelgelb with soft olive and red-brown bands, dust and chipping; the running gear dusty, the tracks dark steel
const camoTex = () => ct('ldCamo', 1024, 1024, (g, r) => {
  g.fillStyle = '#BCA266'; g.fillRect(0, 0, 1024, 1024);
  const band = (col: string, n: number) => { for (let i = 0; i < n; i++) { g.strokeStyle = col; g.lineWidth = 30 + r() * 50; g.lineCap = 'round'; g.globalAlpha = 0.85; g.beginPath(); let x = r() * 1024, y = r() * 1024; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.3) * 260; y += (r() - 0.5) * 200; g.quadraticCurveTo(x - 60, y + 40 * (r() - 0.5), x, y); } g.stroke(); } };
  band('#6E6E3E', 9); band('#7A4E32', 6);
  g.globalAlpha = 1;
  for (let i = 0; i < 9000; i++) { g.globalAlpha = 0.06; g.fillStyle = r() < 0.5 ? '#3A2E20' : '#F0E0C0'; g.fillRect(r() * 1024, r() * 1024, 1 + r() * 4, 1 + r() * 4); }
  for (let i = 0; i < 160; i++) { g.globalAlpha = 0.3; g.fillStyle = '#4A4038'; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 6, 1 + r() * 3); }
  const dust = g.createLinearGradient(0, 600, 0, 1024); dust.addColorStop(0, 'rgba(200,180,140,0)'); dust.addColorStop(1, 'rgba(200,180,140,0.55)'); g.globalAlpha = 1; g.fillStyle = dust; g.fillRect(0, 0, 1024, 1024);
});
const paint = () => tm('ldPaint', camoTex(), { rough: 0.72, bump: 0.8 });
const paintDark = () => tm('ldPaintD', camoTex(), { rough: 0.8, bump: 0.8, color: '#A8987A' });
const rubber = () => tm('ldRubber', null, { color: '#2A2826', rough: 0.85 });
const steel = () => tm('ldSteel', null, { color: '#4A4440', rough: 0.55, metal: 0.65 });
const dark = () => tm('ldDark', null, { color: '#16140F', rough: 0.6 });

// a box whose top face is smaller than its bottom (turret, glacis): bottom x [bx0, bx1] z +-bz, top x [tx0, tx1] z +-tz, height h
const frustum = (bx0: number, bx1: number, bz: number, tx0: number, tx1: number, tz: number, h: number) => {
  const g = new THREE.BoxGeometry(1, 1, 1); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const top = p.getY(i) > 0, left = p.getX(i) < 0, sz = Math.sign(p.getZ(i)); p.setXYZ(i, top ? (left ? tx0 : tx1) : left ? bx0 : bx1, top ? h : 0, sz * (top ? tz : bz)); }
  g.computeVertexNormals(); return g;
};
// the track: a belt around the wheels (rear road wheel, front road wheel, sprocket, the return rollers, idler), wound counter-clockwise
type Circ = [number, number, number];
const beltPath = (cs: Circ[]) => {
  const n = cs.length, inn: [number, number][] = cs.map(() => [0, 0]), out: [number, number][] = cs.map(() => [0, 0]);
  for (let i = 0; i < n; i++) {
    const A = cs[i], B = cs[(i + 1) % n], dx = B[0] - A[0], dy = B[1] - A[1], D = Math.hypot(dx, dy), ux = dx / D, uy = dy / D, vx = uy, vy = -ux;
    const sp = (A[2] - B[2]) / D, cp = Math.sqrt(1 - sp * sp), nx = cp * vx + sp * ux, ny = cp * vy + sp * uy;
    out[i] = [A[0] + A[2] * nx, A[1] + A[2] * ny]; inn[(i + 1) % n] = [B[0] + B[2] * nx, B[1] + B[2] * ny];
  }
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const C = cs[i]; const a0 = Math.atan2(inn[i][1] - C[1], inn[i][0] - C[0]); let a1 = Math.atan2(out[i][1] - C[1], out[i][0] - C[0]);
    while (a1 < a0) a1 += 2 * PI;
    const k = Math.max(1, Math.ceil((a1 - a0) / 0.14));
    for (let j = 0; j <= k; j++) { const a = a0 + ((a1 - a0) * j) / k; pts.push([C[0] + C[2] * Math.cos(a), C[1] + C[2] * Math.sin(a)]); }
  }
  const cum = [0]; for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1], b = pts[i % pts.length]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  return { pts, cum, L: cum[pts.length] };
};
const WHEELS = [-1.82, -1.28, -0.8, -0.26, 0.22, 0.76, 1.24, 1.78];
const ROLLERS = [-1.75, -0.6, 0.55, 1.7];
const WR = 0.235, SPR: Circ = [2.5, 0.62, 0.33], IDL: Circ = [-2.5, 0.6, 0.3], TH = 0.03, PITCH = 0.14, TRZ = 1.19;
const BELT = beltPath([[WHEELS[0], 0.3, WR + TH], [WHEELS[7], 0.3, WR + TH], [SPR[0], SPR[1], SPR[2] + TH], ...ROLLERS.slice().reverse().map((x) => [x, 0.86, 0.1 + TH] as Circ), [IDL[0], IDL[1], IDL[2] + TH]]);
const beltAt = (s: number): [number, number, number] => {
  const { pts, cum, L } = BELT; s = ((s % L) + L) % L;
  let lo = 0, hi = pts.length; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
  const a = pts[lo], b = pts[(lo + 1) % pts.length], u = (s - cum[lo]) / Math.max(1e-6, cum[lo + 1] - cum[lo]);
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])];
};
const NLINK = Math.floor(BELT.L / PITCH);
const Track: React.FC<{ dist: number; z: number }> = ({ dist, z }) => {
  const im = useMemo(() => {
    const g = new THREE.BoxGeometry(PITCH * 0.86, 0.055, 0.4); const m = tm('ldLink', ct('ldLinkT', 128, 256, (gg, r) => { gg.fillStyle = '#4A443E'; gg.fillRect(0, 0, 128, 256); gg.fillStyle = '#2A2622'; for (let y = 0; y < 256; y += 64) gg.fillRect(10, y + 8, 108, 14); gg.fillStyle = '#6A6258'; gg.fillRect(54, 0, 20, 256); for (let i = 0; i < 400; i++) { gg.globalAlpha = 0.2; gg.fillStyle = r() < 0.5 ? '#8A7A60' : '#1A1814'; gg.fillRect(r() * 128, r() * 256, 3, 3); } gg.globalAlpha = 1; }), { rough: 0.7, metal: 0.5, bump: 1.5 });
    const k = new THREE.InstancedMesh(g, m, NLINK); k.castShadow = true; k.receiveShadow = true; k.frustumCulled = false; return k;
  }, []);
  const o = useMemo(() => new THREE.Object3D(), []);
  for (let i = 0; i < NLINK; i++) { const [x, y, a] = beltAt(i * (BELT.L / NLINK) - dist); o.position.set(x, y, z); o.rotation.set(0, 0, a); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  im.instanceMatrix.needsUpdate = true;
  return <primitive object={im} />;
};
const RoadWheel: React.FC<{ x: number; y: number; r: number; z: number; ang: number; side: number }> = ({ x, y, r, z, ang, side }) => (
  <group position={[x, y, z]} rotation={[0, 0, ang]}>
    <mesh rotation={[PI / 2, 0, 0]} material={rubber()} castShadow><cylinderGeometry args={[r, r, 0.17, 24]} /></mesh>
    <mesh position={[0, 0, side * 0.09]} rotation={[PI / 2, 0, 0]} material={paintDark()}><cylinderGeometry args={[r * 0.8, r * 0.8, 0.02, 24]} /></mesh>
    <mesh position={[0, 0, side * 0.11]} rotation={[PI / 2, 0, 0]} material={paintDark()}><cylinderGeometry args={[r * 0.3, r * 0.34, 0.05, 12]} /></mesh>
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[Math.cos((i * PI) / 4) * r * 0.52, Math.sin((i * PI) / 4) * r * 0.52, side * 0.105]} rotation={[PI / 2, 0, 0]} material={steel()}><cylinderGeometry args={[0.014, 0.014, 0.02, 6]} /></mesh>)}
  </group>
);
const Sprocket: React.FC<{ ang: number; z: number; side: number }> = ({ ang, z, side }) => (
  <group position={[SPR[0], SPR[1], z]} rotation={[0, 0, ang]}>
    {[-0.07, 0.07].map((dz) => <mesh key={dz} position={[0, 0, dz]} rotation={[PI / 2, 0, 0]} material={paintDark()} castShadow><cylinderGeometry args={[SPR[2] - 0.03, SPR[2] - 0.03, 0.04, 20]} /></mesh>)}
    {Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * PI * 2; return <Box key={i} p={[Math.cos(a) * (SPR[2] - 0.01), Math.sin(a) * (SPR[2] - 0.01), 0]} s={[0.05, 0.06, 0.2]} r={[0, 0, a]} m={steel()} />; })}
    <mesh position={[0, 0, side * 0.12]} rotation={[PI / 2, 0, 0]} material={paintDark()}><cylinderGeometry args={[0.12, 0.15, 0.12, 12]} /></mesh>
  </group>
);
const Panzer: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const x = tankX(t, k), dist = x - 980, P = paint();
  const bob = tankBob(t, k), pitch = 0.006 * Math.sin(t * 7.3 + k * 2) + 0.004 * Math.sin(t * 12.1 + k);
  const turretG = useMemo(() => frustum(-1.0, 0.95, 0.88, -0.82, 0.78, 0.7, 0.68), []);
  const glacisG = useMemo(() => frustum(2.5, 2.95, 0.95, 2.5, 2.62, 0.95, 0.55), []);
  return (
    <group position={[x, 0, GREECE[2] + TANK_Z]}>
      {/* running gear, both sides; the hull rides on it */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <Track dist={dist} z={side * TRZ} />
          {WHEELS.map((wx, i) => <RoadWheel key={i} x={wx} y={0.3} r={WR} z={side * TRZ} ang={-dist / WR} side={side} />)}
          {ROLLERS.map((rx, i) => <RoadWheel key={'r' + i} x={rx} y={0.86} r={0.1} z={side * TRZ} ang={-dist / 0.1} side={side} />)}
          <Sprocket ang={-dist / SPR[2]} z={side * TRZ} side={side} />
          <RoadWheel x={IDL[0]} y={IDL[1]} r={IDL[2]} z={side * TRZ} ang={-dist / IDL[2]} side={side} />
          {/* bogie brackets and leaf springs */}
          {[0, 2, 4, 6].map((i) => <group key={'bg' + i}><Box p={[(WHEELS[i] + WHEELS[i + 1]) / 2, 0.42, side * (TRZ - 0.17)]} s={[0.62, 0.14, 0.1]} m={paintDark()} /><Box p={[(WHEELS[i] + WHEELS[i + 1]) / 2, 0.55, side * (TRZ - 0.2)]} s={[0.3, 0.2, 0.12]} m={paintDark()} /></group>)}
        </group>
      ))}
      <group position={[0, bob, 0]} rotation={[0, 0, pitch]}>
        {/* lower hull between the tracks, the superstructure over them, the sloped nose */}
        <Box p={[0, 0.82, 0]} s={[5.1, 0.84, 1.86]} m={P} />
        <mesh geometry={glacisG} position={[0, 0.4, 0]} material={P} castShadow />
        <Box p={[-2.62, 0.84, 0]} s={[0.3, 0.86, 1.86]} m={P} />
        <Box p={[0.05, 1.42, 0]} s={[4.9, 0.36, 2.86]} m={P} />
        {/* the fenders and their front mudguards */}
        {[-1, 1].map((sd) => <group key={sd}><Box p={[0, 1.22, sd * 1.19]} s={[5.2, 0.03, 0.5]} m={P} /><Box p={[2.82, 1.08, sd * 1.19]} s={[0.5, 0.03, 0.48]} r={[0, 0, -0.5]} m={P} /></group>)}
        {/* driver's front plate: the visor and the hull machine gun in its ball */}
        <Box p={[2.48, 1.42, 0]} s={[0.06, 0.38, 1.9]} m={P} />
        <Box p={[2.52, 1.48, 0.45]} s={[0.04, 0.09, 0.3]} m={dark()} />
        <mesh position={[2.53, 1.44, -0.42]} material={paintDark()}><sphereGeometry args={[0.1, 14, 10]} /></mesh>
        <Cyl p={[2.68, 1.44, -0.42]} r0={0.02} h={0.3} rot={[0, 0, PI / 2]} m={dark()} />
        {/* spare track links on the nose plate, a jack and tools, a headlight on the left fender */}
        {Array.from({ length: 6 }, (_, i) => <Box key={'sl' + i} p={[2.74, 0.92, -0.75 + i * 0.3]} s={[0.05, 0.42, 0.13]} r={[0, 0, 0.66]} m={steel()} />)}
        <Cyl p={[2.4, 1.38, 0.95]} r0={0.06} h={0.12} rot={[0, 0, PI / 2]} m={dark()} />
        <Box p={[0.2, 1.27, 1.32]} s={[1.4, 0.05, 0.08]} m={tm('ldWood', null, { color: '#7A5A3A', rough: 0.8 })} />
        <Box p={[-0.9, 1.27, 1.32]} s={[0.9, 0.04, 0.12]} m={steel()} />
        {/* the engine deck: two hatches, grilles; the exhaust muffler across the tail */}
        {[-0.45, 0.45].map((z) => <Box key={z} p={[-1.4, 1.62, z]} s={[1.0, 0.04, 0.7]} m={P} />)}
        {Array.from({ length: 7 }, (_, i) => <Box key={'gr' + i} p={[-2.2, 1.62, -0.6 + i * 0.2]} s={[0.5, 0.02, 0.06]} m={dark()} />)}
        <Cyl p={[-2.85, 0.75, 0]} r0={0.18} h={1.5} rot={[PI / 2, 0, 0]} m={tm('ldRust', null, { color: '#5A3A28', rough: 0.9 })} />
        <Cyl p={[-2.95, 0.98, 0.5]} r0={0.04} h={0.3} m={tm('ldRust', null, { color: '#5A3A28', rough: 0.9 })} />
        {/* side skirts: plates hung from a rail; one is missing, as on many in the photos */}
        {[-1, 1].map((sd) => <group key={'sk' + sd}>
          <Box p={[0.1, 1.48, sd * 1.5]} s={[5.0, 0.04, 0.04]} m={P} />
          {Array.from({ length: 5 }, (_, i) => (sd === 1 && i === 3) ? null : <Box key={i} p={[-1.85 + i * 0.98, 1.02, sd * 1.53]} s={[0.94, 0.94, 0.012]} r={[sd * 0.03 * (i % 2 ? 1 : -1), 0, 0]} m={P} />)}
          {Array.from({ length: 6 }, (_, i) => <Box key={'hk' + i} p={[-2.35 + i * 0.98, 1.47, sd * 1.52]} s={[0.06, 0.08, 0.06]} m={paintDark()} />)}
        </group>)}
        {/* the turret on its ring, slightly forward; the turret skirts around it; the commander's cupola at the back */}
        <group position={[0.25, 1.6, 0]}>
          <Cyl p={[0, 0.04, 0]} r0={0.95} h={0.08} m={paintDark()} />
          <mesh geometry={turretG} position={[0, 0.08, 0]} material={P} castShadow receiveShadow />
          <Box p={[-1.18, 0.4, 0]} s={[0.5, 0.48, 1.3]} m={P} />
          {/* mantlet, the long gun, the double-baffle muzzle brake */}
          <Box p={[1.0, 0.38, 0]} s={[0.2, 0.42, 0.68]} m={P} />
          <Cyl p={[1.25, 0.38, 0]} r0={0.11} r1={0.1} h={0.42} rot={[0, 0, PI / 2]} m={P} />
          <Cyl p={[2.95, 0.38, 0]} r0={0.06} r1={0.052} h={3.2} rot={[0, 0, PI / 2]} m={P} />
          <Cyl p={[4.62, 0.38, 0]} r0={0.1} h={0.36} rot={[0, 0, PI / 2]} m={paintDark()} />
          {[4.5, 4.72].map((bx) => <Box key={bx} p={[bx, 0.38, 0]} s={[0.04, 0.26, 0.3]} m={paintDark()} />)}
          <Cyl p={[1.02, 0.52, 0.22]} r0={0.025} h={0.2} rot={[0, 0, PI / 2]} m={dark()} />
          {/* the turret skirts: a horseshoe of plates standing off the turret; side doors */}
          {[-1, 1].map((sd) => <Box key={'ts' + sd} p={[-0.15, 0.38, sd * 1.12]} s={[1.9, 0.62, 0.012]} r={[sd * 0.04, 0, 0]} m={P} />)}
          <Box p={[-1.5, 0.38, 0]} s={[0.012, 0.62, 2.24]} m={P} />
          {[-1, 1].map((sd) => <Box key={'tb' + sd} p={[-0.15, 0.1, sd * 0.98]} s={[0.06, 0.04, 0.3]} m={paintDark()} />)}
          <Box p={[0.15, 0.4, 0.71]} s={[0.4, 0.42, 0.02]} r={[0.3, 0, 0]} m={paintDark()} />
          {/* the cupola: a drum with vision slits and an open hatch lid */}
          <group position={[-0.75, 0.76, 0]}>
            <Cyl p={[0, 0.13, 0]} r0={0.4} h={0.26} m={P} />
            {Array.from({ length: 5 }, (_, i) => { const a = -PI / 2 + (i - 2) * 0.62; return <Box key={i} p={[Math.cos(a) * -0.4, 0.15, Math.sin(a) * 0.4]} s={[0.04, 0.06, 0.14]} r={[0, -a, 0]} m={dark()} />; })}
            <mesh position={[0, 0.27, 0]} rotation={[-PI / 2, 0, 0]} material={dark()}><ringGeometry args={[0.3, 0.4, 24]} /></mesh>
            <group position={[-0.32, 0.27, 0]} rotation={[0, 0, 1.4]}><Cyl p={[0.32, 0.02, 0]} r0={0.32} h={0.04} m={P} /></group>
          </group>
          <Cyl p={[-0.3, 0.8, -0.5]} r0={0.12} h={0.04} m={paintDark()} />
        </group>
        {/* the radio aerial at the right rear, whipping */}
        <group position={[-2.1, 1.62, 1.05]} rotation={[0.05 * Math.sin(t * 5 + k), 0, -0.15 + 0.06 * Math.sin(t * 6.3 + k)]}><Cyl p={[0, 1.0, 0]} r0={0.006} r1={0.003} h={2.0} m={dark()} /></group>
      </group>
    </group>
  );
};
// the dust off the tracks: puffs born at the tail at their own moment, so they stay where they were thrown up while the tank goes on
const TankDust: React.FC<{ t: number; k: number; cam: V3 }> = ({ t, k, cam }) => {
  const N = 34, LIFE = 2.6;
  const mats = useMemo(() => Array.from({ length: N }, () => new THREE.MeshBasicMaterial({ map: puffTex(), color: '#E0CCA8', transparent: true, depthWrite: false })), []);
  return (
    <group>
      {Array.from({ length: N }, (_, i) => {
        const age = (((t / LIFE) + i / N + k * 0.37) % 1) * LIFE, tb = t - age, side = i % 2 ? 1 : -1;
        const q: V3 = [tankX(tb, k) - 2.7 - age * 0.7 + (rnd(i * 3 + k) - 0.5) * 0.6, 0.25 + age * 0.55 + rnd(i) * 0.2, GREECE[2] + TANK_Z + side * (TRZ + 0.1) + age * 0.55 * (side > 0 ? 1 : 0.3)];
        const yaw = Math.atan2(cam[0] - q[0], cam[2] - q[2]), u = age / LIFE;
        const m = mats[i]; m.opacity = 0.55 * Math.min(1, u * 8) * (1 - u) ** 1.4;
        return <mesh key={i} position={q} rotation={[0, yaw, i * 1.3 + age * 0.3]} material={m} scale={0.9 + age * 1.5} renderOrder={5}><planeGeometry args={[1, 1]} /></mesh>;
      })}
      {/* blue-grey exhaust from the muffler */}
      {Array.from({ length: 8 }, (_, i) => {
        const age = (((t / 1.2) + i / 8) % 1) * 1.2, tb = t - age;
        const q: V3 = [tankX(tb, k) - 3.0 - age * 0.4, 1.05 + age * 0.7, GREECE[2] + TANK_Z + 0.5];
        const yaw = Math.atan2(cam[0] - q[0], cam[2] - q[2]);
        return <mesh key={'ex' + i} position={q} rotation={[0, yaw, i]} scale={0.3 + age * 0.9} renderOrder={5}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={puffTex()} color="#7A7A88" transparent opacity={0.4 * (1 - age / 1.2)} depthWrite={false} /></mesh>;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- the Greek road (the road along x at z -0.5; the slope rising behind)
export const landH = (x: number, z: number) => {
  const zz = z - GREECE[2];
  if (zz > 1.9) return (zz - 1.9) * 0.05 + 0.06 * Math.sin(x * 1.3) * Math.sin(z * 1.7) * Math.min(1, zz - 1.9);
  if (zz > -3.0) return 0;
  const d = -3.0 - zz;
  return d * 0.42 + 0.9 * Math.sin(x * 0.11 + 1) * Math.min(1, d / 6) + 0.35 * Math.sin(x * 0.37 + z * 0.21) * Math.min(1, d / 3);
};
const dirtTex = () => ct('ldDirt', 1024, 512, (g, r) => {
  g.fillStyle = '#C4A882'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 14000; i++) { const v = 0.75 + r() * 0.4; g.globalAlpha = 0.25; g.fillStyle = `rgb(${Math.round(196 * v)},${Math.round(168 * v)},${Math.round(130 * v)})`; g.fillRect(r() * 1024, r() * 512, 1 + r() * 5, 1 + r() * 3); }
  for (const y of [150, 210, 300, 360]) { g.globalAlpha = 0.18; g.fillStyle = '#7A6248'; g.fillRect(0, y, 1024, 22); g.globalAlpha = 0.1; g.fillStyle = '#F0E0C0'; g.fillRect(0, y - 6, 1024, 6); }
  for (let i = 0; i < 260; i++) { g.globalAlpha = 0.5; g.fillStyle = r() < 0.5 ? '#8A7A68' : '#E8DCC8'; g.beginPath(); g.arc(r() * 1024, r() * 512, 1 + r() * 4, 0, 7); g.fill(); }
  g.globalAlpha = 1;
});
const Terrain: React.FC<{ c: V3; w: number; d: number; segX: number; segZ: number; h: (x: number, z: number) => number; m: THREE.Material; name?: string }> = ({ c, w, d, segX, segZ, h, m, name }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, d, segX, segZ); g.rotateX(-PI / 2); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i) + c[0], p.getZ(i) + c[2]));
    g.computeVertexNormals(); return g;
  }, [w, d, segX, segZ, c[0], c[2]]);
  return <mesh geometry={geo} position={[c[0], 0, c[2]]} material={m} receiveShadow name={name} />;
};
const signTex = (txt: string, sub: string, dir: 1 | -1) => ct('ldSign' + txt, 512, 128, (g, r) => {
  g.fillStyle = '#E8E0CC'; g.beginPath(); if (dir > 0) { g.moveTo(0, 6); g.lineTo(440, 6); g.lineTo(508, 64); g.lineTo(440, 122); g.lineTo(0, 122); } else { g.moveTo(512, 6); g.lineTo(72, 6); g.lineTo(4, 64); g.lineTo(72, 122); g.lineTo(512, 122); } g.fill();
  g.strokeStyle = '#2A2420'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#1A1A1A'; g.font = 'bold 56px Georgia, serif'; g.textAlign = 'center'; g.fillText(txt, dir > 0 ? 220 : 292, 82);
  g.font = 'bold 40px Georgia, serif'; g.fillText(sub, dir > 0 ? 410 : 102, 80);
  for (let i = 0; i < 900; i++) { g.globalAlpha = 0.12; g.fillStyle = r() < 0.5 ? '#5A4A3A' : '#FFFFFF'; g.fillRect(r() * 512, r() * 128, 2 + r() * 6, 1 + r() * 2); } g.globalAlpha = 1;
});
const ChapelG: React.FC<{ p: V3; yaw: number }> = ({ p, yaw }) => {
  const lime = tm('ldLime', stoneTex('ldlime', '#F0ECE2'), { rough: 0.9, bump: 0.5 });
  const roof = tm('ldRoof', ct('ldRoofT', 256, 128, (g, r) => { g.fillStyle = '#A85A3A'; g.fillRect(0, 0, 256, 128); for (let y = 0; y < 128; y += 16) for (let x = (y / 16) % 2 ? -8 : 0; x < 256; x += 16) { g.fillStyle = `rgba(${110 + r() * 60},${50 + r() * 30},30,0.8)`; g.beginPath(); g.ellipse(x + 8, y + 8, 7, 8, 0, 0, PI); g.fill(); } }), { rough: 0.7, bump: 1.2 });
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Box p={[0, 1.4, 0]} s={[4.0, 2.8, 2.6]} m={lime} />
      <mesh position={[0, 3.05, 0.68]} rotation={[0.5, 0, 0]} material={roof}><planeGeometry args={[4.2, 1.7]} /></mesh>
      <mesh position={[0, 3.05, -0.68]} rotation={[-0.5, PI, 0]} material={roof}><planeGeometry args={[4.2, 1.7]} /></mesh>
      <Box p={[2.0, 3.6, 0]} s={[0.25, 1.4, 0.8]} m={lime} />
      <mesh position={[2.13, 3.6, 0]} rotation={[0, PI / 2, 0]}><planeGeometry args={[0.36, 0.5]} /><meshStandardMaterial color="#2A2420" /></mesh>
      <Box p={[2.02, 1.0, 0]} s={[0.04, 1.8, 0.9]} m={tm('ldDoor', null, { color: '#5A7A9A', rough: 0.6 })} />
      <Cyl p={[2.06, 4.45, 0]} r0={0.02} h={0.4} m={dark()} /><Box p={[2.06, 4.5, 0]} s={[0.02, 0.02, 0.22]} m={dark()} />
    </group>
  );
};
export const greeceFx = (): Fx[] => [
  { dir: SKY_LOOK.greece.ld, at: [GREECE[0] - 1, 0.8, GREECE[2] - 0.5], box: 9, col: '#FFF0D8', i: 2.8, cardI: 2.4, rim: 0.4, shadow: true, cardCol: '#FFF4E0' },
  { pos: [GREECE[0] + 4, 5, GREECE[2] + 9], col: '#A8C0F0', i: 40, rim: 0.3 },
];
const Greece: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const G = GREECE;
  const ground = useMemo(() => { const m = tm('ldGround', ct('ldGroundT', 1024, 1024, (g, r) => { g.fillStyle = '#A89468'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 16000; i++) { const v = 0.7 + r() * 0.45; g.globalAlpha = 0.3; g.fillStyle = r() < 0.6 ? `rgb(${Math.round(176 * v)},${Math.round(150 * v)},${Math.round(104 * v)})` : `rgb(${Math.round(120 * v)},${Math.round(124 * v)},${Math.round(70 * v)})`; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 6, 1 + r() * 4); } g.globalAlpha = 1; }), { rough: 0.95, bump: 2, rep: [30, 18] }); return m; }, []);
  const road = tm('ldRoad', dirtTex(), { rough: 0.95, bump: 1.6, rep: [12, 1] });
  const wall = tm('ldWall', stoneTex('drystone', '#B8A68A'), { rough: 0.95, bump: 3, rep: [8, 1] });
  const signYaw = Math.atan2(cam[0] - SIGNP[0], cam[2] - SIGNP[2]) * 0 + 0.44;
  const n = shotNo(t), live = n === 22;
  return (
    <group>
      <Sky t={t} cam={cam} look={SKY_LOOK.greece} />
      <Clouds cam={cam} t={t} list={[[G[0] - 120, 70, G[2] - 260, 40], [G[0] - 260, 85, G[2] - 160, 55], [G[0] - 40, 60, G[2] - 320, 35]]} o={0.85} />
      <Ridges c={[G[0] - 60, landH(G[0] - 60, G[2] - 160), G[2] - 160]} yaw={0.6} rows={[{ z: 0, w: 420, h: 55, col: '#8A9AB8' }, { z: -120, w: 600, h: 95, col: '#A8B4CC' }, { z: -260, w: 800, h: 140, col: '#C0C8DA' }]} seed={5} />
      <Terrain c={[G[0] - 10, 0, G[2] - 28]} w={150} d={72} segX={150} segZ={90} h={landH} m={ground} />
      {/* the road, rutted, with wheel and track marks; the verge in front */}
      <mesh position={[G[0] - 10, 0.004, G[2] - 0.55]} rotation={[-PI / 2, 0, 0]} material={road} receiveShadow><planeGeometry args={[150, 4.9]} /></mesh>
      {/* the dry-stone wall behind the road, telegraph poles along it */}
      {Array.from({ length: 16 }, (_, i) => { const x = G[0] - 40 + i * 4; return <mesh key={'w' + i} position={[x + 2, 0.36, G[2] - 3.25]} rotation={[0, (rnd(i) - 0.5) * 0.04, 0]} material={wall} castShadow receiveShadow><boxGeometry args={[4.02, 0.72 + rnd(i * 3) * 0.12, 0.55]} /></mesh>; })}
      {Array.from({ length: 6 }, (_, i) => { const x = G[0] - 34 + i * 12; return <group key={'tp' + i} position={[x, landH(x, G[2] - 4.2), G[2] - 4.2]}><Cyl p={[0, 3.2, 0]} r0={0.09} r1={0.07} h={6.4} m={tm('ldPole', null, { color: '#6A5440', rough: 0.9, bump: 2 })} /><Box p={[0, 6.0, 0]} s={[0.05, 0.08, 1.1]} m={tm('ldPole', null, { color: '#6A5440', rough: 0.9 })} />{[-0.45, 0.45].map((z) => <mesh key={z} position={[0, 6.08, z]} material={tm('ldInsul', null, { color: '#E8E8E0', rough: 0.2 })}><cylinderGeometry args={[0.03, 0.04, 0.08, 8]} /></mesh>)}</group>; })}
      {[-0.45, 0.45].map((z) => Array.from({ length: 5 }, (_, i) => { const x0 = G[0] - 34 + i * 12; const ya = landH(x0, G[2] - 4.2) + 6.1, yb = landH(x0 + 12, G[2] - 4.2) + 6.1; return <mesh key={z + '_' + i} position={[x0 + 6, (ya + yb) / 2 - 0.18, G[2] - 4.2 + z]} rotation={[0, 0, Math.atan2(yb - ya, 12)]} material={dark()}><boxGeometry args={[12, 0.008, 0.008]} /></mesh>; }))}
      {/* the slope behind: terraces of olives, cypresses, scrub, rocks; a white chapel up the hill */}
      {Array.from({ length: 26 }, (_, i) => { const x = G[0] - 44 + (i % 13) * 6.5 + rnd(i) * 2.5, z = G[2] - 7 - Math.floor(i / 13) * 7 - rnd(i * 7) * 2; return <OliveTree key={'ol' + i} p={[x, landH(x, z), z]} s={1.0 + rnd(i * 3) * 0.5} seed={i + 1} t={t} />; })}
      {[[-14, -12, 8], [-9, -15, 9], [8, -13, 7.5], [-24, -18, 9]].map(([x, z, h], i) => <Cypress key={'cy' + i} p={[G[0] + x, landH(G[0] + x, G[2] + z), G[2] + z]} h={h} seed={i + 4} t={t} />)}
      <ChapelG p={[G[0] - 22, landH(G[0] - 22, G[2] - 26), G[2] - 26]} yaw={0.6} />
      <RockPile c={[G[0] - 6, 0, G[2] - 8]} n={26} seed={3} spread={[20, 5]} size={[0.2, 0.7]} col="#B0A48E" keep={(x, z) => z < G[2] - 4} />
      {Array.from({ length: 22 }, (_, i) => { const x = G[0] - 30 + rnd(i * 5) * 50, z = G[2] - 5 - rnd(i * 9) * 12; return <Bush key={'bu' + i} p={[x, landH(x, z), z]} s={0.5 + rnd(i) * 0.5} seed={i + 20} col="#6E7A44" />; })}
      {/* the verge: dry grass, thistles, stones, the signpost */}
      <Grass t={t} c={[G[0] + 0.5, 0, G[2] + 5]} rx={9} rz={3.2} n={4200} seed={7} h={0.34} col="#B8A060" keep={(x, z) => z > G[2] + 2.0 && !(Math.abs(x - SIGNP[0]) < 0.25 && Math.abs(z - SIGNP[2]) < 0.25)} yAt={landH} />
      <Grass t={t} c={[G[0] - 10, 0, G[2] - 3.7]} rx={30} rz={0.45} n={1800} seed={11} h={0.3} col="#A89858" yAt={landH} />
      {Array.from({ length: 12 }, (_, i) => { const x = G[0] - 3 + rnd(i * 4) * 9, z = G[2] + 2.2 + rnd(i * 6) * 4; return <Rock key={'rk' + i} p={[x, landH(x, z), z]} s={[0.12 + rnd(i) * 0.2, 0.08 + rnd(i * 2) * 0.12, 0.12 + rnd(i * 3) * 0.18]} seed={i + 40} col="#B4A890" />; })}
      <group position={[SIGNP[0], landH(SIGNP[0], SIGNP[2]), SIGNP[2]]} rotation={[0, signYaw, 0]}>
        <Box p={[0, 1.15, 0]} s={[0.1, 2.3, 0.1]} m={tm('ldPost', null, { color: '#7A6448', rough: 0.9, bump: 2 })} />
        <mesh position={[0.36, 2.0, 0.055]}><planeGeometry args={[0.95, 0.24]} /><meshStandardMaterial map={signTex('ΑΘΗΝΑΙ', '112', 1)} roughness={0.8} /></mesh>
        <mesh position={[-0.36, 1.68, 0.055]}><planeGeometry args={[0.95, 0.24]} /><meshStandardMaterial map={signTex('ΚΟΡΙΝΘΟΣ', '38', -1)} roughness={0.8} /></mesh>
        <Box p={[0.36, 2.0, 0.02]} s={[0.97, 0.26, 0.04]} m={tm('ldBoard', null, { color: '#8A7458', rough: 0.9 })} />
        <Box p={[-0.36, 1.68, 0.02]} s={[0.97, 0.26, 0.04]} m={tm('ldBoard', null, { color: '#8A7458', rough: 0.9 })} />
      </group>
      {/* the panzers, two in the shot's time, with their dust */}
      {live && [0, 1].map((k) => <group key={k}><Panzer t={t} k={k} /><TankDust t={t} k={k} cam={cam} /></group>)}
      {/* old track marks pressed into the road */}
      {[-1, 1].map((sd) => <mesh key={'tm' + sd} position={[G[0] - 10, 0.006, G[2] + TANK_Z + sd * TRZ]} rotation={[-PI / 2, 0, 0]}><planeGeometry args={[150, 0.4]} /><meshStandardMaterial map={ct('ldTrackMark', 512, 64, (g) => { g.fillStyle = 'rgba(80,60,40,0.0)'; g.clearRect(0, 0, 512, 64); for (let x = 0; x < 512; x += 16) { g.fillStyle = 'rgba(90,70,50,0.35)'; g.fillRect(x, 4, 9, 56); } })} transparent depthWrite={false} roughness={1} /></mesh>)}
    </group>
  );
};

// ---------------------------------------------------------------- the Sicilian beach at sunrise (the shoreline at z 1.7; the craft off it)
const sandH = (z: number) => { const zz = z - SICILY[2]; return zz >= -6 ? beachY(z) : -0.9 - Math.min(1.2, (-6 - zz) * 0.12); };
const sandTex = () => ct('ldSand', 1024, 1024, (g, r) => {
  g.fillStyle = '#D8C09A'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 22) { g.globalAlpha = 0.08; g.fillStyle = '#8A7050'; g.beginPath(); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y + 5 * Math.sin(x * 0.03 + y)); g.lineTo(1024, y + 8); g.lineTo(0, y + 8); g.fill(); }
  for (let i = 0; i < 20000; i++) { const v = 0.8 + r() * 0.35; g.globalAlpha = 0.2; g.fillStyle = `rgb(${Math.round(216 * v)},${Math.round(192 * v)},${Math.round(154 * v)})`; g.fillRect(r() * 1024, r() * 1024, 1 + r() * 3, 1 + r() * 3); }
  g.globalAlpha = 1;
});
const grey = () => tm('ldNavy', ct('ldNavyT', 512, 256, (g, r) => { g.fillStyle = '#7C848C'; g.fillRect(0, 0, 512, 256); for (let x = 0; x < 512; x += 64) { g.fillStyle = 'rgba(30,30,40,0.25)'; g.fillRect(x, 0, 3, 256); } for (let i = 0; i < 2500; i++) { g.globalAlpha = 0.1; g.fillStyle = r() < 0.5 ? '#2A2E34' : '#C8D0D8'; g.fillRect(r() * 512, r() * 256, 2 + r() * 8, 1 + r() * 3); } g.globalAlpha = 0.35; g.fillStyle = '#3A4A3A'; g.fillRect(0, 200, 512, 56); g.globalAlpha = 1; }), { rough: 0.7, bump: 1 });
const rampAng = (t: number, k: number) => { const at = T.landed - 0.1 + [0.25, 0, 0.4][k]; const u = clamp((t - at) / 0.38, 0, 1); return -0.12 + 1.3 * u * u; };
const LandingCraft: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const [x, z, yaw] = LCVP[k];
  const grounded = k === 1, G = grey();
  const y = grounded ? 0 : swell(x, z, t, 0.2) * 0.6, roll = (grounded ? 0.008 : 0.025) * Math.sin(1.1 * t + k), pitchA = (grounded ? 0.004 : 0.018) * Math.sin(0.9 * t + k * 2);
  const ang = rampAng(t, k);
  const helmet = tm('ldHelm', null, { color: '#4A5034', rough: 0.75 });
  const K = -0.75;
  return (
    <group position={[x, y, z]} rotation={[pitchA, yaw, roll]}>
      {/* the hull: flat bottom, slab sides, the square stern; the bow is the ramp (toward +z) */}
      <Box p={[0, K + 0.15, -0.3]} s={[3.1, 0.3, 10.2]} m={G} />
      {[-1, 1].map((sd) => <group key={sd}><Box p={[sd * 1.6, K + 0.78, -0.3]} s={[0.1, 1.56, 10.4]} m={G} /><Box p={[sd * 1.66, K + 1.5, -0.3]} s={[0.12, 0.1, 10.5]} m={tm('ldRub', null, { color: '#5A5E62', rough: 0.6 })} /></group>)}
      <Box p={[0, K + 0.78, -5.45]} s={[3.3, 1.56, 0.12]} m={G} />
      {/* the engine housing, the coxswain's station, the two gun tubs with their .30s, a flag staff */}
      <Box p={[0, K + 1.3, -4.4]} s={[2.0, 0.9, 1.8]} m={G} />
      <Box p={[0, K + 1.9, -3.7]} s={[1.2, 0.3, 0.6]} m={G} />
      {[-1, 1].map((sd) => <group key={'gt' + sd} position={[sd * 1.05, K + 1.6, -3.2]}><Cyl p={[0, 0.25, 0]} r0={0.45} h={0.5} m={G} /><Cyl p={[0, 0.65, 0.3]} r0={0.025} h={0.9} rot={[PI / 2, 0, 0]} m={dark()} /><Box p={[0, 0.62, 0]} s={[0.12, 0.14, 0.4]} m={dark()} /></group>)}
      <Cyl p={[0, K + 2.6, -5.3]} r0={0.02} h={1.4} m={dark()} />
      <mesh position={[0.25, K + 3.05, -5.3]}><planeGeometry args={[0.5, 0.3]} /><meshStandardMaterial map={ct('ldFlag', 128, 76, (g) => { for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#F2F0EA' : '#B82A2A'; g.fillRect(0, i * 11, 128, 11); } g.fillStyle = '#2A3A7A'; g.fillRect(0, 0, 56, 44); })} side={THREE.DoubleSide} roughness={0.8} /></mesh>
      {/* the troops waiting in the well: rows of helmets over the gunwale (fewer once the first have gone down the ramp) */}
      {Array.from({ length: 18 }, (_, i) => { const row = Math.floor(i / 3), col = i % 3; if (t > T.landed + 0.25 + (5 - row) * 0.3 && row >= 4) return null; return <mesh key={'h' + i} position={[-0.9 + col * 0.9 + (rnd(i + k * 20) - 0.5) * 0.15, K + 1.62 + (rnd(i * 3) - 0.5) * 0.06, 3.3 - row * 1.05]} material={helmet} castShadow><sphereGeometry args={[0.17, 12, 8, 0, PI * 2, 0, PI / 2]} /></mesh>; })}
      {/* the ramp: a ribbed steel plate hinged at the bottom of the bow, dropping forward */}
      <group position={[0, K + 0.15, 4.85]} rotation={[ang, 0, 0]}>
        <Box p={[0, 0.85, 0]} s={[2.9, 1.7, 0.08]} m={tm('ldRamp', null, { color: '#6A7076', rough: 0.55, metal: 0.4 })} />
        {[0.3, 0.75, 1.2, 1.6].map((yy) => <Box key={yy} p={[0, yy, 0.06]} s={[2.8, 0.06, 0.06]} m={tm('ldRamp', null, { color: '#6A7076', rough: 0.55, metal: 0.4 })} />)}
        {[-1.35, 1.35].map((xx) => <Box key={xx} p={[xx, 0.85, 0.06]} s={[0.08, 1.7, 0.1]} m={tm('ldRamp', null, { color: '#6A7076', rough: 0.55, metal: 0.4 })} />)}
      </group>
      {/* the ramp cables */}
      {[-1, 1].map((sd) => { const top: V3 = [sd * 1.35, K + 0.15 + 1.7 * Math.cos(ang), 4.85 + 1.7 * Math.sin(ang)], base: V3 = [sd * 1.5, K + 1.5, 3.9]; const dx = top[0] - base[0], dy = top[1] - base[1], dz = top[2] - base[2], L = Math.hypot(dx, dy, dz); return <mesh key={'cb' + sd} position={[(top[0] + base[0]) / 2, (top[1] + base[1]) / 2, (top[2] + base[2]) / 2]} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / L, dy / L, dz / L))} material={dark()}><cylinderGeometry args={[0.012, 0.012, L, 4]} /></mesh>; })}
    </group>
  );
};
const rampTip = (k: number, t: number): V3 => { const [x, z] = LCVP[k], a = rampAng(t, k); return [x, -0.6 + 1.7 * Math.cos(a), z + 4.85 + 1.7 * Math.sin(a)]; };
const Warship: React.FC<{ p: V3; L: number; kind: 0 | 1; yaw: number; t: number; cam: V3; fire?: number }> = ({ p, L, kind, yaw, t, cam, fire }) => {
  const m = tm('ldFar', null, { color: '#8A8A98', rough: 0.9 });
  const flash = fire ? Math.max(0, 1 - ((t + fire) % 2.3) / 0.12) : 0;
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Box p={[0, 1.2, 0]} s={[L, 2.4, L * 0.11]} m={m} />
      {kind === 0 ? <>
        <Box p={[L * 0.05, 4.2, 0]} s={[L * 0.25, 3.6, L * 0.08]} m={m} /><Cyl p={[-L * 0.1, 6.5, 0]} r0={L * 0.025} h={4} m={m} /><Cyl p={[L * 0.12, 9, 0]} r0={0.25} h={10} m={m} />
        <Box p={[L * 0.3, 3, 0]} s={[L * 0.12, 1.4, L * 0.06]} m={m} /><Box p={[-L * 0.3, 3, 0]} s={[L * 0.12, 1.4, L * 0.06]} m={m} />
      </> : <>
        <Box p={[0, 5, 0]} s={[L * 0.35, 5, L * 0.1]} m={m} /><Cyl p={[-L * 0.05, 9.5, 0]} r0={L * 0.03} h={5} m={m} /><Cyl p={[L * 0.3, 8, 0]} r0={0.3} h={13} m={m} /><Cyl p={[-L * 0.32, 8, 0]} r0={0.3} h={13} m={m} />
        {/* a barrage balloon on its cable */}
        <mesh position={[0, 42, 0]} scale={[1, 0.42, 0.42]} material={tm('ldBalloon', null, { color: '#A8A8B0', rough: 0.6 })}><sphereGeometry args={[5, 16, 10]} /></mesh>
        <Cyl p={[0, 22, 0]} r0={0.05} h={40} m={m} />
      </>}
      {flash > 0 && <Glow p={[L * 0.38, 3.2, 0]} s={8 + flash * 10} col="#FFD8A0" o={flash} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />}
    </group>
  );
};
export const sicilyFx = (): Fx[] => [
  { dir: SKY_LOOK.sicily.ld, at: [SICILY[0] + 3.5, 0, SICILY[2] - 3], box: 12, col: '#FFD8A8', i: 2.8, cardI: 1.8, rim: 2.6, shadow: true, cardCol: '#FFE6C8' },
  { pos: [SICILY[0] + 3.6, 4, SICILY[2] + 14], col: '#98A4E0', i: 55, rim: 0.2 },
];
const Sicily: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const S = SICILY, live = shotNo(t) === 24;
  const sand = useMemo(() => tm('ldSandM', sandTex(), { rough: 0.95, bump: 1.4, rep: [18, 14] }), []);
  const surge = 0.45 * Math.sin(t * 1.05) + 0.2 * Math.sin(t * 2.3 + 1);
  return (
    <group>
      <Sky t={t} cam={cam} look={SKY_LOOK.sicily} />
      <Orb cam={cam} dir={SKY_LOOK.sicily.ld} col="#FFE2B0" r={9} glow={5} />
      <Clouds cam={cam} t={t} list={[[S[0] - 80, 40, S[2] - 300, 50], [S[0] + 90, 55, S[2] - 280, 40]]} col="#F0C8B0" o={0.7} />
      <Water t={t} cam={cam} look={SEA_LOOK.sicily} y={0} />
      <Coast c={[S[0], 0, S[2]]} yaw={-2.72} w={320} col="#B89AA0" d={500} h={16} seed={7} />
      {/* the beach: sand rising from the water toward us, the wet band, the surf line, the seaweed line */}
      <Terrain c={[S[0] + 3, 0, S[2] + 4]} w={70} d={44} segX={70} segZ={88} h={(_, z) => sandH(z)} m={sand} />
      <mesh position={[S[0] + 3, 0, S[2] + 2.6]} rotation={[-PI / 2 + Math.atan(0.117), 0, 0]}><planeGeometry args={[70, 1.9]} /><meshStandardMaterial color="#8A7458" roughness={0.12} metalness={0.25} transparent opacity={0.55} /></mesh>
      {[0, 1, 2].map((i) => { const zf = S[2] + 1.6 + surge * (1 - i * 0.3) - i * 0.6; return <mesh key={'sf' + i} position={[S[0] + 3, Math.max(0.01, sandH(zf) + 0.015), zf]} rotation={[-PI / 2, 0, 0]} renderOrder={2}><planeGeometry args={[70, 0.32 - i * 0.07]} /><meshBasicMaterial map={ct('ldSurf', 512, 32, (g, r) => { for (let x = 0; x < 512; x++) { g.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * r()})`; g.fillRect(x, 6 + 10 * r(), 1, 6 + 10 * r()); } })} transparent opacity={0.75 - i * 0.2} depthWrite={false} toneMapped={false} /></mesh>; })}
      <mesh position={[S[0] + 3, sandH(S[2] + 3.6) + 0.01, S[2] + 3.6]} rotation={[-PI / 2, 0, 0]}><planeGeometry args={[70, 0.18]} /><meshStandardMaterial color="#4A4A2E" roughness={0.9} transparent opacity={0.6} /></mesh>
      {/* foreground: grass tufts at the edges, a rope, a crate washed up, footprints */}
      <Grass t={t} c={[S[0] + 3.6, 0, S[2] + 8.2]} rx={5} rz={1.6} n={700} seed={21} h={0.4} col="#8A9A58" keep={(x) => Math.abs(x - (S[0] + 3.4)) > 1.6} yAt={(_, z) => sandH(z)} />
      <RopeCoil p={[S[0] + 1.6, sandH(S[2] + 5.2), S[2] + 5.2]} s={0.8} />
      <Crate p={[S[0] + 6.4, sandH(S[2] + 4.6) + 0.22, S[2] + 4.6]} s={0.45} r={0.4} />
      {Array.from({ length: 14 }, (_, i) => { const z = S[2] + 3.2 + i * 0.32; return <mesh key={'fp' + i} position={[S[0] + 2.2 + (i % 2) * 0.22 + i * 0.05, sandH(z) + 0.006, z]} rotation={[-PI / 2, 0, 0.1]}><circleGeometry args={[0.07, 10]} /><meshStandardMaterial color="#9A845E" roughness={1} transparent opacity={0.6} /></mesh>; })}
      {/* the landing craft, their ramps dropping on "landed"; the splash where each ramp hits the water */}
      {live && [0, 1, 2].map((k) => <group key={k}><LandingCraft t={t} k={k as 0 | 1 | 2} /><Spray p={rampTip(k, T.landed + 1)} t={t} at={T.landed + 0.28 + [0.25, 0, 0.4][k]} n={26} up={1.8} spread={1.3} dir={[0, 0, 0.6]} /></group>)}
      {/* the fleet off the beach: transports with barrage balloons, destroyers firing toward the shore; smoke over the headland */}
      {live && <>
        <Warship p={[S[0] - 90, 0, S[2] - 330]} L={120} kind={1} yaw={0.1} t={t} cam={cam} />
        <Warship p={[S[0] + 60, 0, S[2] - 420]} L={140} kind={1} yaw={-0.05} t={t} cam={cam} />
        <Warship p={[S[0] - 10, 0, S[2] - 240]} L={95} kind={0} yaw={0.2} t={t} cam={cam} fire={0.4} />
        <Warship p={[S[0] + 130, 0, S[2] - 290]} L={95} kind={0} yaw={-0.15} t={t} cam={cam} fire={1.5} />
        {[[-150, -260], [-180, -200]].map(([dx, dz], i) => <group key={'sm' + i}>{Array.from({ length: 10 }, (_, j) => { const u = ((t * 0.08 + j / 10) % 1); const q: V3 = [S[0] + dx + u * 30, 4 + u * 55, S[2] + dz]; return <mesh key={j} position={q} rotation={[0, Math.atan2(cam[0] - q[0], cam[2] - q[2]), j]} scale={8 + u * 26}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={puffTex()} color="#5A4A50" transparent opacity={0.5 * Math.sin(u * PI)} depthWrite={false} /></mesh>; })}</group>)}
      </>}
    </group>
  );
};

export const Land: React.FC<{ t: number; cam: V3; set: string }> = ({ t, cam, set }) => (set === 'greece' ? <Greece t={t} cam={cam} /> : <Sicily t={t} cam={cam} />);
export const landFx = (_t: number, set: string): Fx[] => (set === 'greece' ? greeceFx() : sicilyFx());
export const _ld = [smooth, cutOf, Cyl];
