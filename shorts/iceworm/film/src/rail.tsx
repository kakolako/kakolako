// The missile train tunnel (Project Iceworm plan, 1960: some 600 "Iceman" two-stage missiles riding on trains through
// trenches cut in the ice, so no one could know where they were; references: the Army's Iceworm study drawings, Camp
// Century's own rail-less trench construction photos (Swiss Peter snow millers, corrugated arches), period flatcars).
// The missiles here are invented stand-ins: plain white bodies, black roll bands, no markings beyond a stencil.
//   S9  low along the rails, missile cars receding into the dark
//   S14 the rails start to bend, sleepers twisting, a car leaning
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, RL, RAIL_G, palIdOf, shotNo, clamp, cutOf, camAt } from './cues';
import type { Fx } from './fx';
import { tm } from './tex3';
import { ct } from './tex2';
import { firnM, corrM, paintM, steelM, blackM, woodM, cableM, Box, Cyl, Glow, Flakes, archBandGeo } from './icekit';

const CX = (RL.x0 + RL.x1) / 2;
const LAMPS: V3[] = Array.from({ length: 18 }, (_, i) => [i % 2 ? RL.x1 - 0.18 : RL.x0 + 0.18, RL.wallH - 0.1, 4 - i * 8] as V3);
const CARS = [-12, -28, -44, -60, -76, -92];   // car centres (z)
const CAR_L = 14.5, DECK = 1.05;

// how far the rails have been pushed out of line (S14): grows with the shot, strongest deeper in
const bendAt = (t: number) => (shotNo(t) === 14 ? 0.1 + 0.75 * clamp((t - cutOf(14)) / (T.bend + 0.6 - cutOf(14))) : 0);
const railDx = (z: number, b: number) => b * Math.sin(z * 0.21 + 0.6) * clamp((3 - z) / 5) + b * 0.4 * Math.sin(z * 0.53) * clamp((-4 - z) / 10);
const railDy = (z: number, b: number) => b * 0.25 * Math.max(0, Math.sin(z * 0.33 + 1.2)) * clamp((-2 - z) / 8);

export const railFx = (t: number): Fx[] => {
  const c = camAt(t);
  const near = [...LAMPS].sort((a, b) => Math.hypot(a[0] - c.p[0], a[2] - c.p[2] + 4) - Math.hypot(b[0] - c.p[0], b[2] - c.p[2] + 4));
  const fx: Fx[] = near.slice(0, 3).map((p, i) => ({ pos: [p[0] + (p[0] < CX ? 0.2 : -0.2), p[1] - 0.15, p[2]] as V3, col: '#FFB860', i: 7, rim: 2.5, shadow: i === 0, cardCol: '#FFE0B8' }));
  fx.push({ pos: [CX, 1.6, c.p[2] - 30], col: '#5A6AE0', i: 3 });   // the cold of the tunnel ahead
  return fx;
};

// ---------------------------------------------------------------- pieces
const sleeperM = () => woodM('#4A3A2A');
const Track: React.FC<{ b: number }> = ({ b }) => {
  const N = 110, z0 = RL.z0 - 0.5, dz = 0.62;
  const railM = tm('railSteel3', null, { color: '#D8D0C8', rough: 0.3, metal: 0.25 });
  return (
    <group>
      {[-1, 1].map((k) => Array.from({ length: 90 }, (_, i) => { const za = z0 - i, zb = za - 1, xa = CX + k * RAIL_G / 2 + railDx(za, b), xb = CX + k * RAIL_G / 2 + railDx(zb, b), ya = 0.2 + railDy(za, b), yb = 0.2 + railDy(zb, b);
        const L = Math.hypot(xb - xa, yb - ya, 1), yaw = Math.atan2(xb - xa, zb - za), pit = Math.atan2(yb - ya, Math.hypot(xb - xa, 1));
        return <group key={k + '_' + i} position={[(xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2]} rotation={[pit, yaw, 0, 'YXZ']}>
          <Box p={[0, 0.125, 0]} s={[0.065, 0.04, L + 0.01]} m={railM} /><Box p={[0, 0.06, 0]} s={[0.016, 0.1, L + 0.01]} m={railM} /><Box p={[0, 0.006, 0]} s={[0.13, 0.012, L + 0.01]} m={railM} cast={false} /></group>; }))}
      {Array.from({ length: N }, (_, i) => { const z = z0 - 0.3 - i * dz, dx = railDx(z, b), dy = railDy(z, b), tw = b * 0.6 * Math.sin(z * 0.7) * clamp((-2 - z) / 8);
        return <Box key={i} p={[CX + dx, 0.1 + dy * 0.6, z]} s={[2.5, 0.16, 0.22]} r={[0, tw, dy * 0.8]} m={sleeperM()} />; })}
    </group>
  );
};
// a missile (invented, period-plausible): a white two-stage body, black roll bands, a nose cone, four fins, in cradles
const Missile: React.FC<{ len: number }> = ({ len }) => {
  const w = tm('missileWhite', null, { color: '#ECEDEA', rough: 0.35, metal: 0.2 }), k = tm('missileBlack', null, { color: '#1E1E20', rough: 0.4, metal: 0.3 });
  const R = 0.55, body = len - 2.4;
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      <Cyl p={[0, 0, 0]} r0={R} h={body} m={w} seg={36} />
      <mesh material={w} position={[0, body / 2 + 1.1, 0]} castShadow><coneGeometry args={[R, 2.2, 36]} /></mesh>
      <Cyl p={[0, body / 2 + 0.06, 0]} r0={R + 0.005} h={0.12} m={k} seg={36} />
      {[-body / 2 + 0.6, -body / 2 + 3.5, body / 2 - 2.2].map((y) => <Cyl key={y} p={[0, y, 0]} r0={R + 0.004} h={0.28} m={k} seg={36} />)}
      <Cyl p={[0, -body / 2 - 0.25, 0]} r0={R * 0.8} r1={R} h={0.5} m={k} seg={24} />
      {[0, 1, 2, 3].map((i) => <mesh key={i} material={w} position={[Math.cos(i * Math.PI / 2 + Math.PI / 4) * (R + 0.25), -body / 2 + 0.5, Math.sin(i * Math.PI / 2 + Math.PI / 4) * (R + 0.25)]} rotation={[0, -(i * Math.PI / 2 + Math.PI / 4), 0]} castShadow><boxGeometry args={[0.5, 1.0, 0.03]} /></mesh>)}
      <mesh position={[R + 0.003, 0.5, 0]} rotation={[0, Math.PI / 2, Math.PI / 2]}><planeGeometry args={[2.2, 0.36]} /><meshStandardMaterial transparent map={ct('missileStencil', 512, 96, (g) => { g.clearRect(0, 0, 512, 96); g.fillStyle = 'rgba(20,20,24,0.85)'; g.font = '900 64px "Courier New", monospace'; g.textAlign = 'center'; g.fillText('U.S. ARMY', 256, 70); })} roughness={0.4} /></mesh>
    </group>
  );
};
// a flatcar: deck, side sills, stake pockets, two trucks with wheels on the rails, couplers; the missile in two cradles
const Car: React.FC<{ z: number; b: number; lean: number }> = ({ z, b, lean }) => {
  const dx = railDx(z, b), dy = railDy(z, b), yaw = (railDx(z - 3, b) - railDx(z + 3, b)) / 6;
  const fr = paintM('#3A3E3A', 1, 1, 0.5), wh = tm('wheel', null, { color: '#3A3634', rough: 0.4, metal: 0.8 });
  return (
    <group position={[CX + dx, dy, z]} rotation={[0, -yaw, lean]}>
      <Box p={[0, DECK - 0.06, 0]} s={[2.6, 0.12, CAR_L]} m={woodM('#5A4A36')} />
      {[-1, 1].map((k) => <Box key={k} p={[k * 1.28, DECK - 0.2, 0]} s={[0.12, 0.3, CAR_L]} m={fr} />)}
      <Box p={[0, DECK - 0.34, 0]} s={[0.4, 0.3, CAR_L]} m={fr} />
      {[-1, 1].map((e) => <group key={e} position={[0, 0, e * (CAR_L / 2 - 2.0)]}>
        <Box p={[0, 0.62, 0]} s={[2.2, 0.22, 2.4]} m={fr} />
        {[-0.9, 0.9].map((wz) => [-1, 1].map((k) => <mesh key={wz + '_' + k} material={wh} position={[k * RAIL_G / 2, 0.39, wz]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.42, 0.42, 0.12, 24]} /></mesh>))}
        {[-0.9, 0.9].map((wz) => <Cyl key={wz} p={[0, 0.39, wz]} r0={0.06} h={RAIL_G + 0.1} rot={[0, 0, Math.PI / 2]} m={steelM()} seg={8} />)}
      </group>)}
      {[-1, 1].map((e) => <Box key={e} p={[0, DECK - 0.25, e * (CAR_L / 2 + 0.25)]} s={[0.3, 0.2, 0.5]} m={blackM()} />)}
      {[-4.5, 4.0].map((cz) => <group key={cz}><Box p={[0, DECK + 0.15, cz]} s={[1.6, 0.3, 0.4]} m={paintM('#5A6A3A', 1, 1, 0.3)} /><mesh material={paintM('#5A6A3A', 1, 1, 0.3)} position={[0, DECK + 0.62, cz]} rotation={[0, 0, 0]}><torusGeometry args={[0.6, 0.05, 6, 24, Math.PI]} /></mesh></group>)}
      <group position={[0, DECK + 0.86, 0.6]}><Missile len={12.5} /></group>
      {/* tie-down straps over the body */}
      {[-4.5, 4.0].map((cz) => <mesh key={cz} material={tm('strap', null, { color: '#C8A040', rough: 0.8 })} position={[0, DECK + 0.86, cz]} rotation={[0, 0, 0]}><torusGeometry args={[0.575, 0.02, 4, 24, Math.PI]} /></mesh>)}
    </group>
  );
};

export const Rail: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const b = bendAt(t), wallM = firnM(4, 1), L = RL.z0 - RL.z1, zc = (RL.z0 + RL.z1) / 2;
  const roof = useMemo(() => archBandGeo(CX, RL.wallH, RL.r, RL.z0, RL.z1, RL.r, 32, 1), []);
  const bent = shotNo(t) === 14;
  return (
    <group>
      {/* packed-snow floor with a gravel bed under the track, firn walls, the corrugated arch and its ribs */}
      <mesh material={tm('railSnow', ct('railSnow', 512, 512, (g, r) => { g.fillStyle = '#D8DCE4'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,124,140' : '255,255,255'},0.15)`; g.fillRect(r() * 512, r() * 512, 3, 2); } }), { rough: 0.7, rep: [2, 60], bump: 0.8 })} rotation={[-Math.PI / 2, 0, 0]} position={[CX, 0, zc]} receiveShadow><planeGeometry args={[RL.x1 - RL.x0, L]} /></mesh>
      <mesh material={tm('ballast', ct('ballast', 256, 256, (g, r) => { g.fillStyle = '#4A4846'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const v = 50 + r() * 90; g.fillStyle = `rgb(${v},${v - 4},${v - 8})`; g.beginPath(); g.arc(r() * 256, r() * 256, 2 + r() * 4, 0, 7); g.fill(); } }), { rough: 0.85, rep: [2, 100], bump: 2 })} rotation={[-Math.PI / 2, 0, 0]} position={[CX, 0.012, zc]} receiveShadow><planeGeometry args={[2.9, L]} /></mesh>
      <mesh material={wallM} position={[RL.x0, RL.wallH / 2, zc]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[L, RL.wallH, 60, 3]} /></mesh>
      <mesh material={wallM} position={[RL.x1, RL.wallH / 2, zc]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[L, RL.wallH, 60, 3]} /></mesh>
      <mesh geometry={roof} material={corrM(1, 1)} receiveShadow />
      <mesh material={wallM} position={[CX, 2.5, RL.z0]} rotation={[0, Math.PI, 0]}><planeGeometry args={[RL.x1 - RL.x0, 5]} /></mesh>
      {Array.from({ length: 50 }, (_, i) => <mesh key={i} material={steelM()} position={[CX, RL.wallH, RL.z0 - 0.5 - i * 3]}><torusGeometry args={[RL.r - 0.04, 0.045, 6, 32, Math.PI]} /></mesh>)}
      {/* a cable run along the wall, work lamps in cages */}
      {[-1, 1].map((k) => <Box key={k} p={[k < 0 ? RL.x0 + 0.06 : RL.x1 - 0.06, 1.9 + k * 0.08, zc]} s={[0.03, 0.03, L]} m={cableM()} cast={false} />)}
      {LAMPS.map((p, i) => { const sx = p[0] < CX ? 1 : -1; return <group key={i} position={p}>
        <Box p={[-sx * 0.04, 0, 0]} s={[0.06, 0.2, 0.14]} m={blackM()} />
        <mesh position={[sx * 0.12, -0.06, 0]}><sphereGeometry args={[0.05, 12, 8]} /><meshStandardMaterial color="#FFE8B0" emissive="#FFC870" emissiveIntensity={6} toneMapped={false} /></mesh>
        <mesh position={[sx * 0.12, -0.06, 0]}><sphereGeometry args={[0.085, 8, 6]} /><meshBasicMaterial wireframe color="#1A1A1A" /></mesh>
        <Glow p={[sx * 0.12, -0.06, 0]} s={0.8} col="#FFB860" o={0.55} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />
      </group>; })}
      <Track b={b} />
      {CARS.map((z, i) => <Car key={z} z={z} b={b} lean={bent && i === 0 ? -0.035 * clamp((t - T.train) / 0.8) : bent && i === 1 ? 0.02 * clamp((t - T.train) / 0.8) : 0} />)}
      {/* the bend pops ice chips out of the wall and the floor */}
      {bent && t > T.bend - 0.2 && <Flakes c={[CX + 0.6, 0.5, -10]} r={[1.6, 0.5, 6]} n={50} t={t} cam={cam} fall={0.9} s={0.02} o={0.8} />}
      <Flakes c={[CX, 1.6, -8]} r={[1.8, 1.4, 10]} n={50} t={t} cam={cam} fall={0.12} s={0.012} o={0.4} />
    </group>
  );
};
