// OPEN AIR and THE CABIN. The sky set: the dome, cloud decks rushing past, the four-engined turboprop (whole, then torn apart on
// "tore"), the row of seats tumbling with the girl strapped in. The cabin: a window seat with the jungle in the window.
import React from 'react';
import * as THREE from 'three';
import { V3, T, SKY, CABIN, K_, shotNo, cutOf, prog, sprog, lerp, clamp, palIdOf, rnd } from './cues';
import { Sky, SkyLook } from './sky';
import { Clouds } from './lookworld';
import { tm, gm } from './tex3';
import { ct, glowTex } from './tex2';
import { Box, Cyl, Glow } from './icekit';
import { rowTumble } from './cast';
import type { Fx } from './fx';

const PI = Math.PI;
const LOOK: Record<string, SkyLook> = {
  fall: { zen: '#2A5AC8', hor: '#CDE0F4', low: '#7C9E78', cloud: '#E2E8F2', cloudLit: '#FFFFFF', glow: '#FFF0D0', ld: [0.4, 0.6, 0.5], cover: 0.5, stars: 0 },
  cruise: { zen: '#2E62D0', hor: '#C4DAF2', low: '#6E9A6E', cloud: '#E2E8F2', cloudLit: '#FFFFFF', glow: '#FFF0D0', ld: [-0.5, 0.5, 0.5], cover: 0.4, stars: 0 },
  storm: { zen: '#232A3E', hor: '#5E6A84', low: '#3A4A44', cloud: '#454E66', cloudLit: '#9AA4C0', glow: '#8A9ADC', ld: [-0.3, 0.5, 0.4], cover: 0.78, stars: 0 },
};
// lightning: sharp pulses with a fast fall-off
const FLASHES = [9.35, 9.6, 9.95, 10.9, 11.55, 12.1];
export const flashAt = (t: number) => { let f = 0; for (const a of FLASHES) { const u = t - a; if (u >= 0 && u < 0.35) f = Math.max(f, Math.exp(-u * 12) * (u < 0.05 ? 1 : 0.7)); } return f; };

const white = () => tm('plane_skin', null, { color: '#E6EAF0', rough: 0.32, metal: 0.55 });
const belly = () => tm('plane_belly', null, { color: '#8A93A0', rough: 0.4, metal: 0.6 });
const stripe = () => tm('plane_stripe', null, { color: '#1E4A9A', rough: 0.4, metal: 0.4 });
const winM = () => tm('plane_win', null, { color: '#0E1620', rough: 0.15, metal: 0.4, emissive: '#FFC878', emi: 0.35 });
const engM = () => tm('plane_eng', null, { color: '#5A6070', rough: 0.35, metal: 0.8 });
const propM = () => gm('prop', glowTex(), '#D8E0F0', 0.28, false);

// ---------------------------------------------------------------------------------------------- the airliner
const Fuse: React.FC<{ len: number; from: number; broken?: boolean }> = ({ len, from, broken }) => (
  <group>
    <Cyl p={[from + len / 2, 0, 0]} r0={0.62} h={len} m={white()} rot={[0, 0, PI / 2]} seg={28} />
    <Box p={[from + len / 2, -0.12, 0]} s={[len, 0.04, 1.28]} m={belly()} cast={false} />
    <Box p={[from + len / 2, 0.02, 0.63]} s={[len, 0.07, 0.02]} m={stripe()} cast={false} />
    <Box p={[from + len / 2, 0.02, -0.63]} s={[len, 0.07, 0.02]} m={stripe()} cast={false} />
    {Array.from({ length: Math.floor(len / 0.55) }, (_, i) => { const x = from + 0.4 + i * 0.55; return x < from + len - 0.3 ? <group key={i}><Box p={[x, 0.2, 0.61]} s={[0.2, 0.15, 0.03]} m={winM()} cast={false} /><Box p={[x, 0.2, -0.61]} s={[0.2, 0.15, 0.03]} m={winM()} cast={false} /></group> : null; })}
    {broken && <mesh position={[from + len, 0, 0]} rotation={[0, PI / 2, 0]}><circleGeometry args={[0.6, 20]} /><meshStandardMaterial color="#1A1C22" roughness={0.9} side={THREE.DoubleSide} /></mesh>}
  </group>
);
const Wing: React.FC<{ side: 1 | -1 }> = ({ side }) => (
  <group>
    <Box p={[0.1, -0.1, side * 3.6]} s={[1.5, 0.12, 6.6]} m={white()} r={[0, 0, 0]} />
    {[1.55, 3.4].map((z) => <group key={z} position={[1.0, -0.12, side * z]}>
      <Cyl p={[0, 0, 0]} r0={0.17} h={1.1} m={engM()} rot={[0, 0, PI / 2]} seg={14} />
      <mesh position={[0.62, 0, 0]} rotation={[0, PI / 2, 0]} material={propM()}><circleGeometry args={[0.75, 24]} /></mesh>
    </group>)}
  </group>
);
const Tail: React.FC = () => (
  <group>
    <Box p={[0, 0.7, 0]} s={[0.9, 1.3, 0.08]} m={white()} r={[0, 0, -0.35]} />
    <Box p={[0.1, 0.1, 0]} s={[0.8, 0.07, 3.0]} m={white()} />
  </group>
);
const Airliner: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  // S3: cruising along +x. S5: whole until "tore", then two halves and a wing that tumble away.
  const u = n === 5 ? Math.max(0, t - T.tore) : 0;
  const cruise = n === 3 ? (t - cutOf(3)) * 1.2 : 0;
  const bank = n === 5 ? 0.12 * Math.sin(t * 2.2) + (t < T.tore ? 0 : u * 0.12) : 0.03 * Math.sin(t * 0.9);
  const g = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => ({ position: [SKY[0] + x, y, z] as V3, rotation: [rx, ry, rz] as [number, number, number] });
  if (n === 3 || (n === 5 && u === 0)) {
    return (
      <group position={[SKY[0] + cruise - 1, 0, 0]} rotation={[bank, -0.55, 0]}>
        <Fuse len={9} from={-4.5} />
        <mesh position={[4.5, 0, 0]} scale={[1.1, 1, 1]}><sphereGeometry args={[0.62, 24, 16]} /><primitive object={white()} attach="material" /></mesh>
        <Wing side={1} /><Wing side={-1} />
        <group position={[-4.1, 0.55, 0]}><Tail /></group>
      </group>
    );
  }
  // torn apart: the front section keeps going, the tail drops and spins away, the right wing folds off
  const drift = (a: number) => a * u * u;
  return (
    <group>
      <group {...g(u * 4 - 3 + 1.5, -u * 1.2 - drift(0.6), 0, bank + u * 0.35, u * 0.2, -u * 0.5)}>
        <Fuse len={5.2} from={-1.3} broken />
        <mesh position={[3.9, 0, 0]} scale={[1.1, 1, 1]}><sphereGeometry args={[0.62, 24, 16]} /><primitive object={white()} attach="material" /></mesh>
        <Wing side={-1} />
      </group>
      <group {...g(-u * 3 - 6, -u * 3 - drift(1.5), -u * 0.6, u * 1.6, u * 0.8, u * 1.1)}>
        <Fuse len={3.8} from={-3.8} broken />
        <group position={[-3.8, 0.55, 0]}><Tail /></group>
      </group>
      <group {...g(u * 1.5 - 1.5, -u * 4 - drift(2.4), 3.6 + u * 3, u * 2.6, u * 0.5, u * 1.9)}><Wing side={1} /></group>
      {[0, 1, 2, 3, 4, 5].map((i) => <group key={i} {...g(u * (2 + rnd(i) * 5) - 2, 0.2 + (rnd(i + 3) - 0.6) * u * 6 - drift(1.4), (rnd(i + 6) - 0.5) * u * 8, u * 5 * rnd(i), u * 4 * rnd(i + 1), u * 3)}><Box p={[0, 0, 0]} s={[0.22 + rnd(i + 2) * 0.3, 0.05, 0.3]} m={white()} cast={false} /></group>)}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------- the row of seats, falling
const seatM = () => tm('seat_fab', null, { color: '#2E5C84', rough: 0.85 });
const frameM = () => tm('seat_frame', null, { color: '#8A8F98', rough: 0.4, metal: 0.7 });
const beltM = () => tm('seat_belt', null, { color: '#D8D4C4', rough: 0.7 });
const SeatRow: React.FC<{ t: number }> = ({ t }) => {
  const r = rowTumble(t);
  return (
    <group position={[SKY[0], 0.85, 0]} rotation={[r.rx, r.ry, r.rz]}>
      <group position={[0, -0.85, 0]}>
        <Box p={[0, 0.46, 0.0]} s={[2.9, 0.14, 0.72]} m={seatM()} />
        <Box p={[0, 1.0, -0.34]} s={[2.9, 1.05, 0.14]} m={seatM()} />
        {[-0.97, 0, 0.97].map((x) => <Box key={x} p={[x, 1.62, -0.34]} s={[0.42, 0.2, 0.12]} m={seatM()} />)}
        {[-1.45, -0.485, 0.485, 1.45].map((x) => <Box key={'a' + x} p={[x, 0.62, 0.02]} s={[0.07, 0.07, 0.6]} m={frameM()} />)}
        {[-1.4, 1.4].map((x) => <Box key={'l' + x} p={[x, 0.22, -0.1]} s={[0.07, 0.46, 0.5]} m={frameM()} />)}
        {/* her lap belt across her hips */}
        <Box p={[0, 0.58, 0.3]} s={[0.78, 0.07, 0.04]} m={beltM()} cast={false} />
        {/* a few shards of floor and a bag strap trailing */}
        <Box p={[0, 0.14, 0.0]} s={[3.3, 0.06, 1.0]} m={frameM()} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------- the sky set
export const SkySet: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const n = shotNo(t), pal = palIdOf(t), look = LOOK[pal];
  const storm = pal === 'storm';
  // clouds rushing past on a fall, drifting on the cruise
  const speed = n === 1 || n === 2 ? 34 : n === 6 ? 44 : n === 5 ? 8 : 5;
  const list: [number, number, number, number][] = Array.from({ length: storm ? 26 : 18 }, (_, k) => {
    const y = cam[1] - 70 + ((k * 31.7 + t * speed) % 140);
    const flat = n === 3;     // on the cruise the cloud deck lies below the plane, never across the lens
    return [cam[0] + (rnd(k * 3.1) - 0.5) * 150, flat ? -22 - rnd(k) * 30 : y, cam[2] - 30 - rnd(k * 5.3) * 90, 26 + rnd(k * 2.2) * 34];
  });
  return (
    <group>
      <Sky t={t} cam={cam} look={look} flash={storm ? flashAt(t) * 0.9 : 0} />
      <Clouds cam={cam} t={0} list={list} col={storm ? '#7A849E' : '#FFFFFF'} o={storm ? 0.85 : 0.9} />
      {(n === 3 || n === 5) && <Airliner t={t} n={n} />}
      {(n === 1 || n === 2 || n === 6) && <SeatRow t={t} />}
    </group>
  );
};
export const skyFx = (t: number, cam: V3): Fx[] => {
  const pal = palIdOf(t), fl = flashAt(t);
  const at: V3 = [SKY[0], 0.8, 0];
  if (pal === 'storm') return [
    { dir: [-0.3, 0.5, 0.4], at, box: 14, col: '#B8C4FF', i: 0.9 + 3.2 * fl, rim: 1.0 + 1.4 * fl, cardCol: '#B8C4FF' },
    { pos: [cam[0] - 2, cam[1] + 3, cam[2] + 2], col: '#8A9AE8', i: 0.8 + 3 * fl, rim: 0.6 },
  ];
  return [
    { dir: pal === 'cruise' ? [-0.5, 0.5, 0.5] : [0.4, 0.6, 0.5], at, box: 14, col: '#FFF0D8', i: 3.2, rim: 0.9, cardCol: '#FFF0D8' },
    { pos: [cam[0] - 2, cam[1] + 2, cam[2] + 3], col: '#A8C8FF', i: 1.2, rim: 0.2 },
  ];
};

// ---------------------------------------------------------------------------------------------- the cabin
const wallM = () => tm('cab_wall', null, { color: '#D8D0BC', rough: 0.85 });
const floorM = () => tm('cab_floor', null, { color: '#4A4036', rough: 0.9 });
const ceilM = () => tm('cab_ceil', null, { color: '#E8E2D0', rough: 0.8 });
const cushM = () => tm('cab_seat', null, { color: '#7A3A34', rough: 0.9 });
const windowTex = () => ct('cab_window', 256, 360, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, '#5A8AE0'); gr.addColorStop(0.5, '#BCD4F0'); gr.addColorStop(0.62, '#DCE8F4'); gr.addColorStop(1, '#4E7A4A');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 360);
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * 256, 150 + r() * 80, 30 + r() * 36, 9 + r() * 10, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${30 + r() * 30},${90 + r() * 50},${40 + r() * 30},0.8)`; g.beginPath(); g.arc(r() * 256, 250 + r() * 110, 6 + r() * 14, 0, 7); g.fill(); }
});
const CabSeat: React.FC<{ x: number }> = ({ x }) => (
  <group position={[CABIN[0] + x, 0, 0]}>
    <Box p={[0, 0.5, 0.15]} s={[1.0, 0.14, 0.8]} m={cushM()} />
    <Box p={[0, 1.05, -0.3]} s={[1.0, 1.1, 0.16]} m={cushM()} />
    <Box p={[0, 1.7, -0.3]} s={[0.62, 0.24, 0.14]} m={tm('cab_hr', null, { color: '#E8E4D8', rough: 0.9 })} />
    <Box p={[0, 0.2, 0.0]} s={[0.1, 0.4, 0.4]} m={frameM()} />
  </group>
);
export const CabinSet: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const C = CABIN;
  return (
    <group>
      <Box p={[C[0], -0.05, 0]} s={[3.2, 0.1, 9]} m={floorM()} />
      <Box p={[C[0], 2.25, 0]} s={[3.2, 0.1, 9]} m={ceilM()} />
      <Box p={[C[0] - 1.65, 1.1, 0]} s={[0.1, 2.4, 9]} m={wallM()} />
      <Box p={[C[0] + 1.85, 1.1, 0]} s={[0.1, 2.4, 9]} m={wallM()} />
      <Box p={[C[0], 1.1, -3.6]} s={[3.4, 2.4, 0.1]} m={wallM()} />
      {/* window with the jungle in it */}
      <group position={[C[0] - 1.585, 1.3, 0.1]} rotation={[0, PI / 2, 0]}>
        <mesh><planeGeometry args={[0.46, 0.64]} /><meshBasicMaterial map={windowTex()} toneMapped={false} /></mesh>
        <mesh position={[0, 0, -0.01]}><planeGeometry args={[0.66, 0.84]} /><meshStandardMaterial color="#C8C2B0" roughness={0.8} /></mesh>
      </group>
      {[-0.6, 1.4, 2.8].map((z) => <group key={z} position={[C[0] - 1.585, 1.18, z]} rotation={[0, PI / 2, 0]}><mesh><planeGeometry args={[0.46, 0.64]} /><meshBasicMaterial map={windowTex()} toneMapped={false} /></mesh></group>)}
      {[-1.0, 0.1, 1.2].map((x) => <CabSeat key={x} x={x} />)}
      {/* a second row behind, so the cabin has depth */}
      {[-1.0, 0.1, 1.2].map((x) => <group key={'b' + x} position={[0, 0, -2.2]}><CabSeat x={x} /></group>)}
      {/* overhead bins and the reading lights */}
      <Box p={[C[0] - 1.2, 2.0, 0]} s={[0.8, 0.3, 9]} m={wallM()} />
      <Box p={[C[0] + 1.4, 2.0, 0]} s={[0.8, 0.3, 9]} m={wallM()} />
      {[-1.2, 1.2].map((z) => <Glow key={z} p={[C[0] - 0.1, 2.15, z]} s={0.9} col="#FFE0A8" o={0.6} cam={cam} />)}
    </group>
  );
};
export const cabinFx = (t: number): Fx[] => [
  { pos: [CABIN[0] - 0.2, 2.1, 1.4], col: '#FFE0B0', i: 9, rim: 0.6, cardCol: '#FFE4B8' },
  { pos: [CABIN[0] - 1.1, 1.3, 0.8], col: '#BCD4FF', i: 2.0, rim: 1.0, cardCol: '#BCD4FF' },
];
void K_; void sprog; void prog; void lerp; void clamp;
