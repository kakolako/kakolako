// THE FIVE ROOMS. studio: the attic with the easel, a north window, the oven, an old canvas on a table. hoard: a dark store of
// crated loot, torch beams. hall: a panelled hall with the buyer's new painting on an easel. office: the interrogation room.
// museum: a long gallery wall with the paintings in gold frames under picture lights. Every light here is seen in the shot.
import React from 'react';
import * as THREE from 'three';
import { V3, T, STUDIO, HOARD, HALL, OFFICE, MUSEUM, K_, EASEL, OVEN, CRATE, DESK, WALLZ, HANG, shotNo, cutOf, prog, sprog, palIdOf } from './cues';
import { tm, gm, stoneTex } from './tex3';
import { ct, plankTex, glowTex } from './tex2';
import { Box, Cyl, Glow, Bulb, Crate, woodM } from './icekit';
import { Beam } from './lookworld';
import { paintingTex, paintingAspect } from './paintings';
import type { Fx } from './fx';
import { Skirting, Cornice, Radiator, WallShelf, Plant, Clock, BookPile, CoatStand, Rail } from './dress';

const PI = Math.PI;
// ---------------------------------------------------------------- materials
const plaster = (c: string) => tm('plaster' + c, ct('plaster', 512, 512, (g, r) => { g.fillStyle = '#B0A898'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'; g.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 6); } }, { repeat: [1, 1] }), { color: c, rough: 0.9, rep: [3, 2], bump: 0.6 });
const floorM = (c = '#7A5A3A', rep: [number, number] = [4, 14]) => tm('floor' + c + rep, plankTex('plankF', '#B08A60'), { color: c, rough: 0.7, rep, bump: 0.8 });
const stoneM = () => tm('hoardstone', stoneTex('hoard', '#8A8478'), { color: '#8A8478', rough: 0.95, rep: [3, 1.5], bump: 2.4 });
const panelM = () => tm('panel', plankTex('panelW', '#6A3E22', 512, 256), { color: '#8A5232', rough: 0.55, rep: [2, 3], bump: 0.8 });
const goldM = () => tm('gold', null, { color: '#C89A3A', rough: 0.32, metal: 0.85 });
const ironM = () => tm('iron', null, { color: '#2E2C2A', rough: 0.55, metal: 0.6 });
const canvasBackM = () => tm('cvback', null, { color: '#C8B894', rough: 0.9 });
const paintM = (k: string, p = 1) => {
  const tex = paintingTex(k, p);
  return tm('pm' + k + Math.round(p * 8), tex, { rough: 0.55, emissive: '#ffffff', emi: 0, noBump: false, bump: 0.5 });
};

// a painting: canvas with its picture, a gold frame (or bare on a stretcher), facing +z of its group
export const Painting: React.FC<{ p: V3; k: string; w: number; yaw?: number; prog?: number; frame?: boolean; tilt?: number }> = ({ p, k, w, yaw = 0, prog: pr = 1, frame = true, tilt = 0 }) => {
  const h = w * paintingAspect(k), f = 0.07;
  const m = paintM(k, pr);
  m.emissiveMap = m.map; m.emissiveIntensity = 0.18;
  return (
    <group position={p} rotation={[tilt, yaw, 0]}>
      <mesh material={m} position={[0, 0, 0.012]}><planeGeometry args={[w, h]} /></mesh>
      <Box p={[0, 0, -0.01]} s={[w, h, 0.03]} m={canvasBackM()} />
      {frame && <>
        <Box p={[0, h / 2 + f / 2, 0.02]} s={[w + 2 * f, f, 0.06]} m={goldM()} />
        <Box p={[0, -h / 2 - f / 2, 0.02]} s={[w + 2 * f, f, 0.06]} m={goldM()} />
        <Box p={[-w / 2 - f / 2, 0, 0.02]} s={[f, h, 0.06]} m={goldM()} />
        <Box p={[w / 2 + f / 2, 0, 0.02]} s={[f, h, 0.06]} m={goldM()} />
      </>}
    </group>
  );
};
// an empty gold frame (the Bible scene nobody had found)
const EmptyFrame: React.FC<{ p: V3; w: number; h: number }> = ({ p, w, h }) => {
  const f = 0.08;
  return <group position={p}>
    <Box p={[0, h / 2 + f / 2, 0.03]} s={[w + 2 * f, f, 0.06]} m={goldM()} /><Box p={[0, -h / 2 - f / 2, 0.03]} s={[w + 2 * f, f, 0.06]} m={goldM()} />
    <Box p={[-w / 2 - f / 2, 0, 0.03]} s={[f, h, 0.06]} m={goldM()} /><Box p={[w / 2 + f / 2, 0, 0.03]} s={[f, h, 0.06]} m={goldM()} />
    <mesh position={[0, 0, 0.012]}><planeGeometry args={[w * 0.5, h * 0.6]} /><meshBasicMaterial transparent map={ct('qmark', 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.font = '900 220px "Open Sans", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(120,96,60,0.55)'; g.fillText('?', 128, 140); })} /></mesh>
  </group>;
};
// a three-legged studio easel with its canvas
const Easel: React.FC<{ p: V3; yaw: number; k: string; prog: number }> = ({ p, yaw, k, prog: pr }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Box p={[-0.36, 0.95, -0.05]} s={[0.05, 1.95, 0.05]} m={woodM('#8A6038')} r={[0.08, 0, 0.1]} />
    <Box p={[0.36, 0.95, -0.05]} s={[0.05, 1.95, 0.05]} m={woodM('#8A6038')} r={[0.08, 0, -0.1]} />
    <Box p={[0, 0.85, -0.42]} s={[0.05, 1.8, 0.05]} m={woodM('#8A6038')} r={[-0.38, 0, 0]} />
    <Box p={[0, 0.9, 0.02]} s={[0.9, 0.05, 0.08]} m={woodM('#7A5030')} />
    <Painting p={[0, 1.36, 0.0]} k={k} w={0.9} prog={pr} frame={false} tilt={-0.06} />
  </group>
);

// ---------------------------------------------------------------------------------------------- studio
const Oven: React.FC<{ p: V3; t: number; cam: V3; hot: number }> = ({ p, t, cam, hot }) => {
  const fl = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.1);
  return (
    <group position={p}>
      <Box p={[0, 0.55, 0]} s={[1.1, 1.1, 0.8]} m={ironM()} />
      <Box p={[0, 1.12, 0]} s={[1.18, 0.06, 0.88]} m={ironM()} />
      <Cyl p={[0.3, 2.0, -0.2]} r0={0.09} h={1.8} m={ironM()} />
      {/* the open mouth: an orange glow, a canvas on the rack */}
      <mesh position={[0, 0.6, 0.405]}><planeGeometry args={[0.78, 0.6]} /><meshStandardMaterial color="#2A0E04" emissive="#FF7A20" emissiveIntensity={1.4 * hot * fl} toneMapped={false} /></mesh>
      <mesh position={[0, 0.56, 0.41]} rotation={[-0.25, 0, 0]}><planeGeometry args={[0.62, 0.42]} /><meshStandardMaterial map={paintingTex('emmaus')} emissive="#FF9A50" emissiveIntensity={0.35 * hot} /></mesh>
      <Box p={[0, 0.98, 0.43]} s={[0.84, 0.06, 0.04]} m={ironM()} />
      <Box p={[-0.58, 0.6, 0.62]} s={[0.04, 0.62, 0.4]} m={ironM()} r={[0, -0.9, 0]} />
      <Glow p={[0, 0.62, 0.6]} s={1.6} col="#FF8A30" o={0.55 * hot * fl} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />
    </group>
  );
};
export const Studio: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const S = STUDIO, n = shotNo(t), night = palIdOf(t) === 'night';
  const x = (a: number, y: number, z: number) => K_(S, a, y, z);
  // the canvas on the easel: the Bible scene being painted under guard (S1, S2, S13, S14, S24), or the supper scene by night
  const k = n >= 17 && n <= 19 ? 'emmaus' : 'doctors';
  const pr = n <= 2 ? 0.75 : n === 13 ? 0.25 + 0.75 * sprog(t, cutOf(13) + 0.3, cutOf(14) - 0.2) : n === 17 ? 0.6 : 1;
  return (
    <group>
      <Box p={x(0, -0.05, 0)} s={[9.5, 0.1, 8]} m={floorM('#8A6646')} />
      <Box p={x(0, 1.6, -3.05)} s={[9.5, 3.3, 0.1]} m={plaster('#B8A88E')} />
      <Box p={x(-4.6, 1.6, 0)} s={[0.1, 3.3, 8]} m={plaster('#AEA08A')} />
      <Box p={x(4.6, 1.6, 0)} s={[0.1, 3.3, 8]} m={plaster('#AEA08A')} />
      <Box p={x(0, 3.25, 0)} s={[9.5, 0.1, 8]} m={plaster('#8A7E6C')} />
      {[-2.5, 0, 2.5].map((z) => <Box key={z} p={x(0, 3.1, z)} s={[9.4, 0.18, 0.2]} m={woodM('#5A3E26')} />)}
      {/* the north window on the left wall: sky by day, a moonlit blue by night */}
      <group position={x(-4.54, 1.75, -0.8)} rotation={[0, PI / 2, 0]}>
        <mesh><planeGeometry args={[2.2, 1.7]} /><meshBasicMaterial color={night ? '#28345A' : '#DCE8F8'} toneMapped={false} /></mesh>
        {[-0.55, 0.55].map((a) => <Box key={a} p={[a, 0, 0.02]} s={[0.06, 1.7, 0.05]} m={woodM('#D8D0C0')} />)}
        <Box p={[0, 0, 0.02]} s={[2.2, 0.06, 0.05]} m={woodM('#D8D0C0')} />
        <Box p={[0, -0.9, 0.08]} s={[2.4, 0.08, 0.2]} m={woodM('#D8D0C0')} />
      </group>
      <Easel p={x(EASEL.x, 0, EASEL.z)} yaw={EASEL.yaw} k={k} prog={pr} />
      {/* finished canvases stacked against the back wall, a shelf of jars, a small paint table */}
      {[[-3.6, 0.5, -2.85, 0.9], [-3.0, 0.45, -2.8, 0.7], [3.6, 0.55, -2.85, 1.0]].map(([a, y, z, w], i) => <Box key={i} p={x(a, y, z)} s={[w, y * 2, 0.05]} m={canvasBackM()} r={[-0.12, 0, 0]} />)}
      <Box p={x(1.6, 1.9, -2.9)} s={[1.6, 0.05, 0.28]} m={woodM('#6A4A2A')} />
      {[1.0, 1.25, 1.5, 1.8, 2.1].map((a, i) => <Cyl key={i} p={x(a, 2.02, -2.9)} r0={0.06} h={0.18 + (i % 2) * 0.06} m={tm('jar' + i, null, { color: ['#C84A2A', '#2E56A8', '#E8C060', '#5A7A3A', '#E8E0D0'][i], rough: 0.3 })} />)}
      <Box p={x(-0.9, 0.45, -0.4)} s={[0.6, 0.9, 0.5]} m={woodM('#6A4A2A')} />
      <Cyl p={x(-0.9, 0.92, -0.4)} r0={0.2} h={0.02} m={tm('palette', null, { color: '#C8A070', rough: 0.6 })} />
      {[['#C84A2A', -0.98, -0.35], ['#2E56A8', -0.84, -0.44], ['#E8C060', -0.92, -0.5], ['#F4F0E8', -0.8, -0.32]].map(([c, a, z], i) => <Cyl key={i} p={x(a as number, 0.935, z as number)} r0={0.035} h={0.02} m={tm('dab' + c, null, { color: c as string, rough: 0.4 })} />)}
      {/* the work table: an old painting laid on it, half scraped (S18) */}
      <Box p={x(-2.4, 0.78, -1.3)} s={[1.6, 0.06, 1.0]} m={woodM('#6A4A2A')} />
      {[[-3.1, -1.7], [-1.7, -1.7], [-3.1, -0.9], [-1.7, -0.9]].map(([a, z], i) => <Box key={i} p={x(a, 0.38, z)} s={[0.06, 0.76, 0.06]} m={woodM('#5A3E26')} />)}
      <Painting p={x(-2.4, 0.83, -1.3)} k="old" w={0.95} prog={n === 18 ? 0.15 + 0.6 * sprog(t, cutOf(18) + 0.3, cutOf(19) - 0.1) : 0} frame={false} tilt={-PI / 2} />
      <Oven p={x(OVEN.x, 0, OVEN.z)} t={t} cam={cam} hot={night ? 1 : 0.3} />
      {/* v2 dressing: skirting, a shelf of books, a radiator under the window, plants, a clock, a pile of art books */}
      <Skirting a={x(0, 0, -3.0)} len={9.4} dir="x" face={1} col="#4A3420" /><Skirting a={x(-4.55, 0, 0)} len={7.9} dir="z" face={1} col="#4A3420" /><Skirting a={x(4.55, 0, 0)} len={7.9} dir="z" face={-1} col="#4A3420" />
      <WallShelf p={x(-1.5, 1.75, -3.0)} w={1.0} seed={7} />
      <Radiator p={x(-4.5, 0, -0.8)} ry={PI / 2} n={10} col="#C8C0B0" />
      <Plant p={x(-4.45, 0.89, -1.65)} s={0.42} seed={5} pot="#E8E4DC" leaf="#3E8A4A" />
      <Plant p={x(4.15, 0, -1.9)} s={1.1} seed={12} />
      <Clock p={x(0.2, 2.45, -2.99)} r={0.12} hh={4.3} />
      <BookPile p={x(4.2, 0, -0.4)} n={4} seed={3} />
      {/* the hanging lamp */}
      <Bulb p={x(0.0, 2.55, 0.6)} drop={0.6} cam={cam} on={1} />
    </group>
  );
};
export const studioFx = (t: number): Fx[] => {
  const night = palIdOf(t) === 'night', n = shotNo(t);
  return [
    { pos: K_(STUDIO, 0.0, 2.5, 0.6), col: '#FFD8A0', i: night ? 10 : 6, rim: 0.7, shadow: true, cardCol: '#FFDCA8' },
    { pos: K_(STUDIO, -3.8, 1.9, -0.6), col: night ? '#6A7AC0' : '#D8E4FF', i: night ? 3 : 14, rim: 1.0, cardCol: night ? '#8A9AD8' : '#E0E8FF' },
    { pos: K_(STUDIO, OVEN.x, 0.9, OVEN.z + 0.9), col: '#FF8A3A', i: night ? (n === 19 ? 9 : 4) : 1.2, rim: 0.8, cardCol: '#FF9A50' },
  ];
};

// ---------------------------------------------------------------------------------------------- hoard
// where the soldiers' torches point: they sweep the crates, then both find the open crate
const torchAim = (t: number, k: number): V3 => {
  const n = shotNo(t);
  if (n === 3) { const u = t - cutOf(3); return K_(HOARD, (k ? 1.4 : -1.2) + Math.sin(u * 1.6 + k * 2) * 1.6, 0.9 + 0.3 * Math.sin(u * 1.1 + k), -3.5); }
  return K_(HOARD, CRATE.x + (k ? 0.12 : -0.1), 1.1, CRATE.z);
};
export const torchFrom = (t: number, k: number): V3 => (shotNo(t) === 3 ? K_(HOARD, k ? 1.2 : -0.4, 1.3, 1.3 - 0.5 * (t - cutOf(3))) : K_(HOARD, k ? 1.5 : -0.5, 1.25, -2.3));
export const Hoard: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const H = HOARD;
  const x = (a: number, y: number, z: number) => K_(H, a, y, z);
  const open = sprog(t, T.find - 0.3, T.find + 0.4);
  return (
    <group>
      <Box p={x(0, -0.05, -1)} s={[7, 0.1, 16]} m={tm('hfloor', stoneTex('hfl', '#6A645A'), { color: '#6A645A', rough: 0.95, rep: [3, 6], bump: 1.4 })} />
      <Box p={x(-3.3, 1.6, -1)} s={[0.3, 3.4, 16]} m={stoneM()} />
      <Box p={x(3.3, 1.6, -1)} s={[0.3, 3.4, 16]} m={stoneM()} />
      <Box p={x(0, 1.6, -6.5)} s={[7, 3.4, 0.3]} m={stoneM()} />
      <Box p={x(0, 3.3, -1)} s={[7, 0.2, 16]} m={stoneM()} />
      {/* crates down both walls, frames leaning against them */}
      {[-5.6, -4.2, -2.0, -0.6, 1.0].map((z, i) => <group key={i}>
        <Crate p={x(-2.6, 0, z)} s={[1.1, 0.9, 1.0]} r={0.05 * i} txt={'No ' + (112 + i * 7)} />
        <Crate p={x(-2.5, 0.9, z + 0.1)} s={[0.9, 0.7, 0.8]} r={-0.08} />
        <Crate p={x(2.6, 0, z + 0.3)} s={[1.1, 1.0, 1.0]} r={-0.04 * i} txt={'No ' + (64 + i * 11)} />
        {i % 2 === 0 && <Crate p={x(2.55, 1.0, z + 0.3)} s={[0.9, 0.7, 0.9]} r={0.1} />}
      </group>)}
      {[[-1.9, -5.0, 0.4], [1.9, -3.0, -0.4], [-1.9, 0.0, 0.5]].map(([a, z, yw], i) => <group key={i} position={x(a, 0.55, z)} rotation={[-0.12, yw, 0]}><Box p={[0, 0, 0]} s={[0.9, 1.1, 0.06]} m={goldM()} /><Box p={[0, 0, 0.035]} s={[0.76, 0.96, 0.01]} m={tm('dkp' + i, null, { color: ['#3A2A1A', '#2A3A2A', '#4A3020'][i], rough: 0.6 })} /></group>)}
      {/* the open crate and the painting in it */}
      <group position={x(CRATE.x, 0, CRATE.z)}>
        <Box p={[0, 0.4, -0.25]} s={[1.3, 0.8, 0.06]} m={woodM('#8A6E48')} />
        <Box p={[-0.62, 0.4, 0]} s={[0.06, 0.8, 0.55]} m={woodM('#8A6E48')} />
        <Box p={[0.62, 0.4, 0]} s={[0.06, 0.8, 0.55]} m={woodM('#8A6E48')} />
        <Box p={[0, 0.25, 0.25]} s={[1.3, 0.5, 0.06]} m={woodM('#8A6E48')} />
        <Painting p={[0, 0.78, -0.05]} k="adult" w={1.0} tilt={-0.12} />
        {/* the lid, prised off and leaning */}
        <Box p={[0.9 + 0.3 * open, 0.6 - 0.1 * open, 0.4]} s={[0.06, 1.2, 0.6]} m={woodM('#7A5E3A')} r={[0, 0.4, -0.2 - 0.25 * open]} />
      </group>
      {/* the torch beams, with dust in them */}
      {[0, 1].map((k) => <Beam key={k} from={torchFrom(t, k)} to={torchAim(t, k)} w={0.7} col="#FFF0C8" o={0.18} />)}
      <Bulb p={x(0, 3.0, -4.5)} drop={0.3} cam={cam} on={0.25} />
    </group>
  );
};
export const hoardFx = (t: number): Fx[] => [
  { pos: torchAim(t, 0).map((v, i) => v + (torchFrom(t, 0)[i] - v) * 0.6) as V3, col: '#FFF0C8', i: 5, rim: 0.9, shadow: true, cardCol: '#FFF0D0' },
  { pos: torchAim(t, 1).map((v, i) => v + (torchFrom(t, 1)[i] - v) * 0.6) as V3, col: '#FFF0C8', i: 4, rim: 0.8, cardCol: '#FFF0D0' },
  { pos: K_(HOARD, 0, 2.7, -4.5), col: '#B8C8FF', i: 1.2, rim: 0.5, cardCol: '#C8D4FF' },
  { pos: K_(HOARD, 0.3, 1.8, 1.2), col: '#C8D4F0', i: 2.5, rim: 0.2, cardCol: '#D0DCF8' },
];

// ---------------------------------------------------------------------------------------------- hall
export const Hall: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const x = (a: number, y: number, z: number) => K_(HALL, a, y, z);
  const fl = 0.9 + 0.1 * Math.sin(t * 9);
  return (
    <group>
      <Box p={x(0, -0.05, 0)} s={[8, 0.1, 8]} m={floorM('#6A3A22', [3, 8])} />
      <Box p={x(0, -0.0, 0.4)} s={[3.0, 0.02, 4.0]} m={tm('carpet', null, { color: '#7A1E22', rough: 0.95 })} />
      <Box p={x(0, 1.7, -2.6)} s={[8, 3.6, 0.1]} m={panelM()} />
      <Box p={x(-3.4, 1.7, 0)} s={[0.1, 3.6, 8]} m={panelM()} />
      <Box p={x(3.4, 1.7, 0)} s={[0.1, 3.6, 8]} m={panelM()} />
      {/* paintings on the panelling, a fireplace glowing */}
      <Painting p={x(-1.8, 2.0, -2.52)} k="small3" w={0.8} />
      <Painting p={x(2.0, 2.0, -2.52)} k="small1" w={0.7} />
      <Box p={x(-3.3, 0.55, -0.6)} s={[0.3, 1.1, 1.4]} m={tm('marble', null, { color: '#D8D0C0', rough: 0.35 })} />
      <mesh position={x(-3.14, 0.4, -0.6)} rotation={[0, PI / 2, 0]}><planeGeometry args={[0.9, 0.6]} /><meshStandardMaterial color="#2A0E04" emissive="#FF7A20" emissiveIntensity={1.6 * fl} toneMapped={false} /></mesh>
      <Glow p={x(-3.0, 0.45, -0.6)} s={1.8} col="#FF8A30" o={0.5 * fl} cam={cam} />
      {/* the new painting on a gilt easel */}
      <group position={x(0.3, 0, 0)} rotation={[0, -0.25, 0]}>
        <Box p={[-0.42, 0.75, -0.05]} s={[0.06, 1.5, 0.06]} m={goldM()} r={[0.08, 0, 0.1]} />
        <Box p={[0.42, 0.75, -0.05]} s={[0.06, 1.5, 0.06]} m={goldM()} r={[0.08, 0, -0.1]} />
        <Box p={[0, 0.75, 0.03]} s={[1.0, 0.05, 0.1]} m={goldM()} />
        <Painting p={[0, 1.25, 0]} k="adult" w={1.0} tilt={-0.08} />
      </group>
      {/* the chandelier */}
      {[0, 1, 2, 3, 4, 5].map((i) => <Glow key={i} p={x(0.3 + 0.4 * Math.cos(i), 2.9, 0.6 + 0.4 * Math.sin(i))} s={0.45} col="#FFD890" o={0.7} cam={cam} />)}
      <Cyl p={x(0.3, 3.2, 0.6)} r0={0.02} h={0.6} m={goldM()} />
    </group>
  );
};
export const hallFx = (): Fx[] => [
  { pos: K_(HALL, 0.3, 2.8, 0.6), col: '#FFD8A0', i: 9, rim: 0.7, shadow: true, cardCol: '#FFDCA8' },
  { pos: K_(HALL, -2.8, 0.6, -0.6), col: '#FF8A3A', i: 5, rim: 1.0, cardCol: '#FF9A50' },
];

// ---------------------------------------------------------------------------------------------- office
export const Office: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const x = (a: number, y: number, z: number) => K_(OFFICE, a, y, z);
  const slap = sprog(t, T.traced - 0.05, T.traced + 0.12);
  return (
    <group>
      <Box p={x(0, -0.05, 0)} s={[7, 0.1, 7]} m={floorM('#5A4A3A', [3, 8])} />
      <Box p={x(0, 1.5, -2.6)} s={[7, 3.1, 0.1]} m={plaster('#5E6A58')} />
      <Box p={x(-3.2, 1.5, 0)} s={[0.1, 3.1, 7]} m={plaster('#56624F')} />
      <Box p={x(3.2, 1.5, 0)} s={[0.1, 3.1, 7]} m={plaster('#56624F')} />
      <Box p={x(0, 0.5, -2.53)} s={[7, 1.0, 0.04]} m={woodM('#4A3A2A')} />
      {/* the window with blinds: bright slats */}
      <group position={x(3.14, 1.7, -0.6)} rotation={[0, -PI / 2, 0]}>
        <mesh><planeGeometry args={[1.4, 1.3]} /><meshBasicMaterial color="#E8ECD8" toneMapped={false} /></mesh>
        {Array.from({ length: 11 }, (_, i) => <Box key={i} p={[0, -0.6 + i * 0.12, 0.03]} s={[1.45, 0.06, 0.02]} m={tm('slat', null, { color: '#7A7466', rough: 0.6 })} />)}
      </group>
      {/* the pin board: photos and a paper */}
      <Box p={x(0.4, 1.7, -2.52)} s={[1.6, 1.0, 0.04]} m={tm('cork', null, { color: '#A07A4A', rough: 0.95 })} />
      <Painting p={x(0.0, 1.75, -2.48)} k="adult" w={0.5} frame={false} />
      <mesh position={x(0.75, 1.68, -2.48)}><planeGeometry args={[0.36, 0.48]} /><meshStandardMaterial map={ct('dossier', 256, 340, (g) => { g.fillStyle = '#F0E8D4'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#3A3028'; for (let y = 40; y < 320; y += 22) g.fillRect(24, y, 150 + (y % 3) * 20, 6); g.fillStyle = '#B02A2A'; g.font = '900 36px "Open Sans"'; g.fillText('SOLD?', 60, 30); })} roughness={0.9} /></mesh>
      {/* the desk, its lamp, the file */}
      <Box p={x(DESK.x, 0.74, DESK.z)} s={[1.7, 0.06, 0.9]} m={woodM('#5A3A22')} />
      <Box p={x(DESK.x, 0.37, DESK.z - 0.3)} s={[1.6, 0.72, 0.06]} m={woodM('#4A3020')} />
      {[-0.8, 0.8].map((a) => <Box key={a} p={x(DESK.x + a, 0.37, DESK.z)} s={[0.06, 0.72, 0.85]} m={woodM('#4A3020')} />)}
      <group position={x(DESK.x + 0.55, 0.77, DESK.z - 0.2)}>
        <Cyl p={[0, 0.02, 0]} r0={0.1} h={0.04} m={ironM()} />
        <Cyl p={[0, 0.22, 0]} r0={0.015} h={0.4} m={ironM()} />
        <mesh position={[-0.08, 0.42, 0.05]} rotation={[0, 0, 0.5]}><coneGeometry args={[0.13, 0.16, 20, 1, true]} /><meshStandardMaterial color="#2E5A3A" side={THREE.DoubleSide} roughness={0.4} metalness={0.4} /></mesh>
        <Glow p={[-0.12, 0.36, 0.05]} s={0.6} col="#FFE0A0" o={0.7} cam={[cam[0] - (OFFICE[0] + DESK.x + 0.55), cam[1] - 0.77, cam[2] - (DESK.z - 0.2)]} />
      </group>
      <group position={x(DESK.x - 0.15, 0.78 + 0.12 * (1 - slap), DESK.z + 0.1)} rotation={[-PI / 2, 0, 0.15]}>
        <mesh><planeGeometry args={[0.5, 0.36]} /><meshStandardMaterial color="#C8A868" roughness={0.9} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0.08, 0, 0.003]}><planeGeometry args={[0.16, 0.2]} /><meshStandardMaterial map={ct('mugshot', 128, 160, (g) => { g.fillStyle = '#D8D0C0'; g.fillRect(0, 0, 128, 160); g.fillStyle = '#3A2A22'; g.beginPath(); g.ellipse(64, 60, 34, 30, 0, Math.PI, 0); g.fill(); g.fillStyle = '#E8D0B0'; g.beginPath(); g.ellipse(64, 78, 30, 36, 0, 0, 7); g.fill(); g.fillStyle = '#8E2A3C'; g.fillRect(24, 120, 80, 40); g.fillStyle = '#1A1210'; g.fillRect(48, 70, 6, 6); g.fillRect(74, 70, 6, 6); g.fillRect(52, 94, 24, 4); })} /></mesh>
      </group>
      {/* the painter's chair */}
      <group position={x(-0.75, 0, 0.55)}>
        <Box p={[0, 0.45, 0]} s={[0.5, 0.05, 0.5]} m={woodM('#5A3E26')} />
        <Box p={[0, 0.8, -0.23]} s={[0.5, 0.7, 0.05]} m={woodM('#5A3E26')} />
        {[[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].map(([a, z], i) => <Box key={i} p={[a, 0.22, z]} s={[0.04, 0.45, 0.04]} m={woodM('#4A3020')} />)}
      </group>
      {/* v2 dressing: skirting, a radiator under the window, a clock, a filing shelf, a plant and a coat stand in the corners */}
      <Skirting a={x(0, 0, -2.55)} len={6.9} dir="x" face={1} col="#2E241A" /><Skirting a={x(-3.15, 0, 0)} len={6.9} dir="z" face={1} col="#2E241A" /><Skirting a={x(3.15, 0, 0)} len={6.9} dir="z" face={-1} col="#2E241A" />
      <Cornice a={x(0, 3.05, -2.55)} len={6.9} dir="x" face={1} col="#C8CCB8" />
      <Radiator p={x(3.1, 0, -0.6)} ry={-PI / 2} n={9} col="#B8BCA8" />
      <Clock p={x(-1.6, 2.35, -2.53)} r={0.13} hh={9.6} />
      <WallShelf p={x(-2.0, 1.6, -2.55)} w={0.9} seed={31} />
      <Plant p={x(-2.75, 0, -2.15)} s={1.0} seed={9} pot="#6A5A4A" />
      <CoatStand p={x(2.7, 0, -2.15)} coat="#4A4A3A" />
      <Bulb p={x(-0.4, 2.6, 0.4)} drop={0.4} cam={cam} on={0.9} />
    </group>
  );
};
export const officeFx = (): Fx[] => [
  { pos: K_(OFFICE, -0.4, 2.5, 0.4), col: '#FFE0B0', i: 6, rim: 0.6, shadow: true, cardCol: '#FFE4B8' },
  { pos: K_(OFFICE, DESK.x + 0.4, 1.1, DESK.z), col: '#FFE8B0', i: 4, rim: 0.9, cardCol: '#FFE8B8' },
  { pos: K_(OFFICE, 2.6, 1.7, -0.6), col: '#DCE8D0', i: 3, rim: 1.0, cardCol: '#E0ECD8' },
  { pos: K_(OFFICE, -1.8, 1.7, 2.2), col: '#FFE8C8', i: 4, rim: 0.3, cardCol: '#FFECD0' },
];

// ---------------------------------------------------------------------------------------------- museum
const MUSE_HANGS: [string, number, number][] = [['pearl', HANG.pearl, 0.75], ['small1', HANG.small - 1.6, 0.42], ['small2', HANG.small + 0.6, 0.42], ['small4', HANG.small + 2.6, 0.4], ['emmaus', HANG.emmaus, 1.5], ['small3', HANG.emmaus + 2.6, 0.5]];
export const Museum: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const x = (a: number, y: number, z: number) => K_(MUSEUM, a, y, z);
  const past = palIdOf(t) === 'past';
  return (
    <group>
      <Box p={x(1.5, -0.05, 1)} s={[30, 0.1, 9]} m={floorM(past ? '#8A6A44' : '#9A7652', [10, 4])} />
      <Box p={x(1.5, 2.0, WALLZ - 0.06)} s={[30, 4.1, 0.1]} m={plaster(past ? '#B8A07A' : '#D8D0C0')} />
      <Box p={x(1.5, 4.1, 1)} s={[30, 0.1, 9]} m={plaster('#C8C0B0')} />
      <Box p={x(1.5, 0.08, WALLZ + 0.02)} s={[30, 0.16, 0.04]} m={woodM('#5A3E26')} />
      {MUSE_HANGS.map(([k, a, w]) => <group key={k}>
        <Painting p={x(a, k === 'emmaus' ? 1.55 : 1.6, WALLZ)} k={k} w={w} />
        <Box p={x(a, (k === 'emmaus' ? 1.55 : 1.6) + w * 0.62 + 0.16, WALLZ + 0.12)} s={[w * 0.5, 0.04, 0.06]} m={goldM()} />
        <Glow p={x(a, (k === 'emmaus' ? 1.55 : 1.6) + w * 0.62 + 0.1, WALLZ + 0.16)} s={w * 0.9} col="#FFF0D0" o={0.35} cam={cam} />
      </group>)}
      {/* his own painting (only in the past: the critics' show) and the empty frame where the Bible scene should be */}
      {past && <Painting p={x(HANG.own, 1.6, WALLZ)} k="own" w={1.0} />}
      <EmptyFrame p={x(HANG.empty, 1.6, WALLZ)} w={1.0} h={0.85} />
      {/* benches */}
      {[HANG.pearl + 0.4, HANG.emmaus + 0.2].map((a) => <group key={a} position={x(a, 0, WALLZ + 2.6)}>
        <Box p={[0, 0.42, 0]} s={[1.4, 0.08, 0.45]} m={tm('leather', null, { color: '#5A2A22', rough: 0.6 })} />
        {[-0.6, 0.6].map((b) => <Box key={b} p={[b, 0.2, 0]} s={[0.06, 0.4, 0.4]} m={ironM()} />)}
      </group>)}
      {/* ceiling lights */}
      {[-6, -1, 4, 9].map((a) => <Glow key={a} p={x(a, 4.0, 0.6)} s={1.2} col="#FFF4E0" o={0.4} cam={cam} />)}
    </group>
  );
};
export const museumFx = (t: number): Fx[] => {
  const c = shotNo(t);
  const at = c === 5 ? HANG.pearl : c === 6 ? HANG.small : c === 15 ? HANG.own : c === 16 ? HANG.empty : HANG.emmaus;
  const past = palIdOf(t) === 'past';
  return [
    { pos: K_(MUSEUM, at, 3.4, WALLZ + 2.2), col: past ? '#FFE0A8' : '#FFF4E0', i: 12, rim: 0.7, shadow: true, cardCol: past ? '#FFE4B0' : '#FFF4E4' },
    { pos: K_(MUSEUM, at - 3, 2.4, WALLZ + 4.5), col: '#E0E8FF', i: 4, rim: 1.0, cardCol: '#E8ECFF' },
  ];
};
void gm; void glowTex; void prog; void HALL;
