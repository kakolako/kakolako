// THE SIX SETS of the Cicero short. Every light the cast takes is seen in its shot (LOCKED LIGHT): the room's table lamp and
// window, the residence fire and window (day) or the green desk lamp (night), the bathroom sconce and frosted window, the
// office desk lamp and blinds, the print shop's caged bulbs, the corridor's sconces and moonlit windows, the watchman's lantern.
// No real logos, no insignia, no Nazi symbols anywhere. The banknotes are generic white "fivers" (black script on white paper).
import React from 'react';
import * as THREE from 'three';
import { V3, T, ROOM, WORKSHOP, RESIDENCE, OFFICE, CORRIDOR, BATH, K_, BED, TABLE, DESK, SDESK, DOOR, TUB, STAND, PRESS, shotNo, cutOf, sprog, prog, palIdOf, rnd, clamp } from './cues';
import { tm, stoneTex } from './tex3';
import { ct, plankTex } from './tex2';
import { Box, Cyl, Glow, Bulb, woodM } from './icekit';
import { Painting } from './rooms';
import { wallpaperM, Skirting, Cornice, Rail, Curtains, Radiator, WallShelf, Bottle, Plant, Clock, Mirror, CoatStand, Phone, Typewriter, BookPile, Pipe, Reams, Tin } from './dress';
import type { Fx } from './fx';

const PI = Math.PI;
// ---------------------------------------------------------------- materials and paper
const plaster = (c: string, rep: [number, number] = [3, 2]) => tm('cplaster' + c + rep, ct('cplaster', 512, 512, (g, r) => { g.fillStyle = '#B0A898'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'; g.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 6); } }, { repeat: [1, 1] }), { color: c, rough: 0.9, rep, bump: 0.6 });
const floorM = (c = '#7A5A3A', rep: [number, number] = [4, 14]) => tm('cfloor' + c + rep, plankTex('plankF', '#B08A60'), { color: c, rough: 0.45, rep, bump: 0.8 });
const panelM = () => tm('cpanel', plankTex('panelW', '#6A3E22', 512, 256), { color: '#8A5232', rough: 0.5, rep: [2, 3], bump: 0.8 });
const stoneM = () => tm('cstone', stoneTex('cstone', '#8A8478'), { color: '#7A766C', rough: 0.95, rep: [3, 1.5], bump: 2.4 });
const brassM = () => tm('cbrass', null, { color: '#C8A04A', rough: 0.3, metal: 0.85 });
const ironM = () => tm('ciron', null, { color: '#2E2C2A', rough: 0.55, metal: 0.6 });
const enamelM = () => tm('cenamel', null, { color: '#F4F2EC', rough: 0.22, metal: 0.05 });
const leatherM = (c: string) => tm('cleather' + c, null, { color: c, rough: 0.55 });
const marbleM = () => tm('cmarble', ct('cmarble', 512, 512, (g, r) => { g.fillStyle = '#E8E4DC'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(120,110,100,0.35)'; for (let i = 0; i < 14; i++) { g.lineWidth = 1 + r() * 2; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.3) * 80; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } }), { rough: 0.25, rep: [1, 1], bump: 0.2 });
const tileM = (a: string, b: string, rep: [number, number]) => tm('ctile' + a + b + rep, ct('ctile' + a + b, 512, 512, (g, r) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 64, j * 64, 64, 64); g.fillStyle = `rgba(255,255,255,${0.04 * r()})`; g.fillRect(i * 64 + 4, j * 64 + 4, 56, 56); } g.strokeStyle = '#8A8478'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); } }), { rough: 0.25, rep, bump: 0.5 });

// the white five-pound note: black script on white paper, printed one side
const fiverDraw = (g: CanvasRenderingContext2D, w: number, h: number, ox = 0, oy = 0) => {
  g.fillStyle = '#F8F4EA'; g.fillRect(ox, oy, w, h);
  g.strokeStyle = '#2A2622'; g.lineWidth = 3; g.strokeRect(ox + 6, oy + 6, w - 12, h - 12);
  g.fillStyle = '#2A2622'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${h * 0.13}px "Open Sans", Arial`; g.fillText('BANK OF ENGLAND', ox + w * 0.56, oy + h * 0.22);
  g.font = `italic 700 ${h * 0.12}px Georgia, serif`; g.fillText('Five Pounds', ox + w * 0.58, oy + h * 0.52);
  g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(ox + w * 0.34, oy + h * (0.68 + k * 0.08)); g.lineTo(ox + w * 0.86, oy + h * (0.68 + k * 0.08)); g.stroke(); }
  g.beginPath(); g.arc(ox + w * 0.16, oy + h * 0.34, h * 0.17, 0, 7); g.stroke();
  g.font = `900 ${h * 0.2}px Georgia, serif`; g.fillText('5', ox + w * 0.16, oy + h * 0.36);
};
export const fiverTex = () => ct('fiver', 384, 224, (g) => fiverDraw(g, 384, 224));
const sheetTex = () => ct('fsheet', 512, 640, (g) => { g.fillStyle = '#F4F0E4'; g.fillRect(0, 0, 512, 640); for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) fiverDraw(g, 236, 140, 14 + i * 248, 16 + j * 156); });
const bundleTex = () => ct('fbundle', 256, 160, (g) => { fiverDraw(g, 256, 160); g.fillStyle = '#C8A060'; g.fillRect(110, 0, 36, 160); g.strokeStyle = '#2A2622'; g.lineWidth = 2; g.strokeRect(110, 0, 36, 160); });
const fiverM = () => tm('fiverM', fiverTex(), { rough: 0.85, side: THREE.DoubleSide });
const bundleM = () => tm('bundleM', bundleTex(), { rough: 0.85 });
const sheetM = () => tm('sheetM', sheetTex(), { rough: 0.85, side: THREE.DoubleSide });
const edgeM = () => tm('noteEdge', null, { color: '#E8E2D0', rough: 0.9 });
// a document: a typed sheet with a heading and a red stamp line
const docTex = (key: string, head: string, stamp?: string, word?: string) => ct('doc' + key, 384, 512, (g, r) => {
  g.fillStyle = '#F2ECDC'; g.fillRect(0, 0, 384, 512);
  g.fillStyle = '#2A2622'; g.font = '900 30px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText(head, 192, 56);
  for (let y = 96; y < 470; y += 22) { const w = 200 + r() * 120; g.fillRect(32, y, w, 7); }
  if (word) { g.fillStyle = '#F2ECDC'; g.fillRect(40, 240, 304, 70); g.fillStyle = '#1A1612'; g.font = '900 52px "Open Sans", Arial'; g.fillText(word, 192, 292); g.strokeStyle = '#C0282A'; g.lineWidth = 6; g.beginPath(); g.ellipse(192, 275, 168, 46, -0.04, 0, 7); g.stroke(); }
  if (stamp) { g.save(); g.translate(250, 440); g.rotate(-0.18); g.strokeStyle = '#B02A2A'; g.lineWidth = 6; g.strokeRect(-110, -34, 220, 68); g.fillStyle = '#B02A2A'; g.font = '900 40px "Open Sans", Arial'; g.fillText(stamp, 0, 14); g.restore(); }
});
const docM = (key: string, head: string, stamp?: string, word?: string) => tm('docm' + key, docTex(key, head, stamp, word), { rough: 0.9 });
const Doc: React.FC<{ p: V3; k: string; head: string; stamp?: string; word?: string; w?: number; rz?: number }> = ({ p, k, head, stamp, word, w = 0.21, rz = 0 }) => (
  <mesh position={p} rotation={[-PI / 2, 0, rz]} receiveShadow material={docM(k, head, stamp, word)}><planeGeometry args={[w, w * 1.333]} /></mesh>
);
// a bundle of notes (paper band round the middle) and a stack of them
const Bundle: React.FC<{ p: V3; r?: number }> = ({ p, r = 0 }) => (
  <group position={p} rotation={[0, r, 0]}>
    <Box p={[0, 0.02, 0]} s={[0.17, 0.04, 0.1]} m={edgeM()} />
    <mesh position={[0, 0.041, 0]} rotation={[-PI / 2, 0, 0]} material={bundleM()}><planeGeometry args={[0.17, 0.1]} /></mesh>
  </group>
);
const BundleStack: React.FC<{ p: V3; n: number; r?: number }> = ({ p, n, r = 0 }) => (
  <group position={p} rotation={[0, r, 0]}>{Array.from({ length: n }, (_, i) => <Bundle key={i} p={[0.004 * Math.sin(i * 2.1), i * 0.042, 0.004 * Math.cos(i * 1.7)]} r={0.05 * Math.sin(i * 3.3)} />)}</group>
);
// loose fivers lying on a surface (deterministic scatter)
const Loose: React.FC<{ c: V3; rx: number; rz: number; n: number; seed: number; y?: (x: number, z: number) => number }> = ({ c, rx, rz, n, seed, y }) => (
  <group>{Array.from({ length: n }, (_, i) => {
    const x = (rnd(seed + i) - 0.5) * 2 * rx, z = (rnd(seed + i * 7.1) - 0.5) * 2 * rz;
    const yy = (y ? y(x, z) : 0) + 0.004 + (i % 5) * 0.0025;
    return <mesh key={i} position={[c[0] + x, c[1] + yy, c[2] + z]} rotation={[-PI / 2 + (rnd(seed + i * 3.3) - 0.5) * 0.12, 0, rnd(seed + i * 5.7) * PI * 2]} material={fiverM()} receiveShadow castShadow><planeGeometry args={[0.16, 0.093]} /></mesh>;
  })}</group>
);
// fivers falling from a hand: each leaves at its own time, rocks down and settles on the floor (no Math.random)
const Falling: React.FC<{ from: V3; t: number; t0: number; n: number; floorY: number; seed: number }> = ({ from, t, t0, n, floorY, seed }) => (
  <group>{Array.from({ length: n }, (_, i) => {
    const start = t0 + i * 0.09, u = t - start;
    if (u < 0) return null;
    const fall = 1.0 * u * 0.9; // a slow paper fall, about 0.9 m/s
    const y = Math.max(floorY + 0.003 + (i % 4) * 0.002, from[1] - fall);
    const landed = y <= floorY + 0.01;
    const drift = Math.min(u, (from[1] - floorY) / 0.9);
    const x = from[0] + (rnd(seed + i) - 0.5) * 0.5 * drift + 0.06 * Math.sin(drift * 4 + i);
    const z = from[2] + (rnd(seed + i * 2.3) - 0.2) * 0.4 * drift;
    const rock = landed ? 0 : 0.6 * Math.sin(u * 5 + i);
    return <mesh key={i} position={[x, y, z]} rotation={[-PI / 2 + rock, 0, rnd(seed + i * 9.1) * PI * 2 + drift]} material={fiverM()} castShadow receiveShadow><planeGeometry args={[0.16, 0.093]} /></mesh>;
  })}</group>
);
const Window: React.FC<{ p: V3; ry: number; w: number; h: number; col: string; lights?: boolean; frame?: string }> = ({ p, ry, w, h, col, lights, frame = '#D8D0C0' }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh><planeGeometry args={[w, h]} /><meshBasicMaterial color={col} toneMapped={false} /></mesh>
    {lights && <mesh position={[0, -h * 0.25, 0.005]}><planeGeometry args={[w, h * 0.5]} /><meshBasicMaterial transparent toneMapped={false} map={ct('cityL', 256, 128, (g, r) => { g.clearRect(0, 0, 256, 128); for (let i = 0; i < 46; i++) { g.fillStyle = r() < 0.7 ? 'rgba(255,200,110,0.9)' : 'rgba(255,240,200,0.8)'; g.fillRect(r() * 256, 40 + r() * 88, 2 + r() * 3, 2 + r() * 2); } g.fillStyle = 'rgba(10,14,30,0.9)'; for (let x = 0; x < 256; x += 18) { const hh = 20 + r() * 40; g.fillRect(x, 128 - hh, 16, hh); } g.fillStyle = 'rgba(10,14,30,0.9)'; g.beginPath(); g.moveTo(150, 128); g.lineTo(190, 50); g.lineTo(230, 128); g.fill(); })} /></mesh>}
    {[-w / 6, w / 6].map((a) => <Box key={a} p={[a, 0, 0.02]} s={[0.05, h, 0.05]} m={woodM(frame)} />)}
    <Box p={[0, 0, 0.02]} s={[w, 0.05, 0.05]} m={woodM(frame)} />
    <Box p={[0, h / 2 + 0.04, 0.03]} s={[w + 0.12, 0.08, 0.08]} m={woodM(frame)} />
    <Box p={[0, -h / 2 - 0.04, 0.08]} s={[w + 0.2, 0.06, 0.2]} m={woodM(frame)} />
  </group>
);
// a wall sconce: brass arm, a glowing tulip shade
const Sconce: React.FC<{ p: V3; ry: number; cam: V3; on?: number }> = ({ p, ry, cam, on = 1 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0, 0.02]} s={[0.08, 0.16, 0.03]} m={brassM()} />
    <Cyl p={[0, 0.02, 0.1]} r0={0.012} h={0.16} m={brassM()} rot={[PI / 2, 0, 0]} />
    <Cyl p={[0, 0.08, 0.17]} r0={0.07} r1={0.04} h={0.11} m={tm('shade' + on, null, { color: '#F4E0B0', rough: 0.6, emissive: '#FFC870', emi: 1.4 * on })} />
    {on > 0 && <Glow p={[0, 0.08, 0.2]} s={0.5} col="#FFC870" o={0.55 * on} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />}
  </group>
);

// ---------------------------------------------------------------------------------------------- room
// the valet's rented room at night: an iron bed heaped with fivers, a table lamp, a window over the dark city
const mattressY = 0.55;
export const Room: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const x = (a: number, y: number, z: number) => K_(ROOM, a, y, z);
  const n = shotNo(t);
  return (
    <group>
      <Box p={x(0, -0.05, 0)} s={[7, 0.1, 7]} m={floorM('#6A4A30', [3, 9])} />
      <Box p={x(-0.3, 0.003, -0.4)} s={[2.6, 0.006, 1.8]} m={tm('rug', ct('rug', 512, 512, (g) => { g.fillStyle = '#7A2A22'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#D8A84A'; g.lineWidth = 14; g.strokeRect(28, 28, 456, 456); g.strokeStyle = '#2A3A5A'; g.lineWidth = 10; g.strokeRect(70, 70, 372, 372); g.fillStyle = '#D8A84A'; for (let i = 0; i < 6; i++) { g.save(); g.translate(256, 256); g.rotate(i * PI / 3); g.beginPath(); g.ellipse(0, 70, 26, 60, 0, 0, 7); g.fill(); g.restore(); } }), { rough: 0.95, bump: 0.6 })} />
      {/* v2: faded teal striped paper (cool walls against the warm lamp), mouldings, curtains, a radiator, a shelf, a clock, a plant */}
      <Box p={x(0, 1.5, -2.6)} s={[7, 3.1, 0.1]} m={wallpaperM('#5E7C74', '#2E4A44', 'stripe', [6, 2.5])} />
      <Box p={x(-2.8, 1.5, 0)} s={[0.1, 3.1, 7]} m={wallpaperM('#5A766E', '#2E4A44', 'stripe', [6, 2.5])} />
      <Box p={x(3.0, 1.5, 0)} s={[0.1, 3.1, 7]} m={wallpaperM('#5A766E', '#2E4A44', 'stripe', [6, 2.5])} />
      <Skirting a={x(-2.75, 0, 0)} len={7} dir="z" face={1} /><Skirting a={x(2.95, 0, 0)} len={7} dir="z" face={-1} />
      <Cornice a={x(0, 2.95, -2.55)} len={7} dir="x" face={1} /><Cornice a={x(-2.75, 2.95, 0)} len={7} dir="z" face={1} /><Cornice a={x(2.95, 2.95, 0)} len={7} dir="z" face={-1} />
      <Curtains p={x(1.4, 1.65, -2.55)} w={1.2} h={1.5} col="#7A1E22" />
      <Radiator p={x(1.4, 0, -2.56)} n={11} col="#C8C0B0" />
      <WallShelf p={x(-0.4, 1.78, -2.55)} w={1.0} seed={21} />
      <Clock p={x(-1.9, 2.25, -2.53)} r={0.13} hh={11.1} />
      <Painting p={x(2.93, 1.8, -1.9)} k="small1" w={0.5} yaw={-PI / 2} />
      <Plant p={x(2.5, 0, -2.15)} s={1.15} seed={3} />
      <CoatStand p={x(2.45, 0, 0.7)} coat="#4A3A2A" />
      <Box p={x(0, 3.0, 0)} s={[7, 0.1, 7]} m={plaster('#6A5A48')} />
      <Box p={x(0, 0.09, -2.53)} s={[7, 0.18, 0.04]} m={woodM('#4A3020')} />
      <Window p={x(1.4, 1.65, -2.54)} ry={0} w={1.2} h={1.5} col="#1E2A52" lights />
      {/* the iron bed: head and foot rails, a striped mattress, a rumpled blanket, the pillow */}
      <group position={x(BED.x, 0, BED.z)}>
        {[-1.0, 1.0].map((a) => <group key={a}>
          {[-0.45, 0.45].map((b) => <Cyl key={b} p={[a, a < 0 ? 0.55 : 0.42, b]} r0={0.022} h={a < 0 ? 1.1 : 0.84} m={ironM()} />)}
          <Cyl p={[a, a < 0 ? 1.08 : 0.82, 0]} r0={0.018} h={0.92} m={ironM()} rot={[PI / 2, 0, 0]} />
          {[-0.27, -0.09, 0.09, 0.27].map((b) => <Cyl key={b} p={[a, a < 0 ? 0.78 : 0.62, b]} r0={0.009} h={a < 0 ? 0.56 : 0.36} m={brassM()} />)}
        </group>)}
        <Box p={[0, 0.36, 0]} s={[2.0, 0.05, 0.92]} m={ironM()} />
        <Box p={[0, 0.46, 0]} s={[1.96, 0.16, 0.88]} m={tm('mattress', ct('mattress', 256, 256, (g) => { g.fillStyle = '#E8E0D0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8A9AB8'; for (let i = 0; i < 256; i += 24) g.fillRect(i, 0, 8, 256); }), { rough: 0.9, rep: [3, 1] })} />
        <Box p={[0.45, 0.555, 0.0]} s={[1.0, 0.03, 0.9]} m={tm('blanket', null, { color: '#5A6A3A', rough: 0.95, bump: 0.6 })} r={[0, 0, 0.02]} />
        <Box p={[-0.82, 0.58, 0]} s={[0.3, 0.1, 0.6]} m={tm('pillow', null, { color: '#F0EAE0', rough: 0.9 })} />
        {/* the suitcase under the bed */}
        <Box p={[0.3, 0.12, -0.05]} s={[0.7, 0.2, 0.45]} m={leatherM('#6A4426')} />
      </group>
      {/* the fortune on the bed: bundles and loose notes */}
      <Loose c={x(BED.x + 0.25, mattressY + 0.04, BED.z)} rx={0.8} rz={0.38} n={60} seed={11} />
      {[[-0.2, 0.18, 3], [0.3, -0.2, 4], [0.65, 0.12, 2], [0.0, -0.15, 2]].map(([a, b, k], i) => <BundleStack key={i} p={x(BED.x + a, mattressY + 0.05, BED.z + b)} n={k} r={i * 0.7} />)}
      <Loose c={x(BED.x + 0.6, 0.0, BED.z + 0.85)} rx={0.5} rz={0.3} n={14} seed={51} />
      {/* the little table, its lamp, a glass and the camera */}
      <group position={x(TABLE.x, 0, TABLE.z)}>
        <Box p={[0, 0.72, 0]} s={[0.8, 0.04, 0.55]} m={woodM('#5A3A22')} />
        {[[-0.35, -0.23], [0.35, -0.23], [-0.35, 0.23], [0.35, 0.23]].map(([a, b], i) => <Box key={i} p={[a, 0.36, b]} s={[0.04, 0.72, 0.04]} m={woodM('#4A3020')} />)}
        <Cyl p={[-0.2, 0.75, -0.08]} r0={0.07} h={0.03} m={brassM()} />
        <Cyl p={[-0.2, 0.95, -0.08]} r0={0.012} h={0.38} m={brassM()} />
        <Cyl p={[-0.2, 1.15, -0.08]} r0={0.17} r1={0.1} h={0.16} m={tm('lampshade', null, { color: '#F0D8A0', rough: 0.7, emissive: '#FFB860', emi: 1.1 })} />
        <Glow p={[-0.2, 1.12, -0.04]} s={0.9} col="#FFC070" o={0.65} cam={[cam[0] - (ROOM[0] + TABLE.x - 0.2), cam[1] - 1.12, cam[2] - (TABLE.z - 0.04)]} />
        <Cyl p={[0.18, 0.8, 0.05]} r0={0.035} h={0.12} m={tm('glass', null, { color: '#C8E0E8', rough: 0.05, transparent: true, opacity: 0.4 })} />
        <Bottle p={[0.3, 0.74, 0.16]} col="#6A3A14" />
        <BundleStack p={[0.15, 0.74, -0.12]} n={n === 18 ? 1 : 3} />
      </group>
      {/* a wardrobe on the right wall, a chair */}
      <Box p={x(2.6, 1.0, -0.6)} s={[0.6, 2.0, 1.1]} m={woodM('#5A3A22')} />
      <Box p={x(2.29, 1.0, -0.6)} s={[0.02, 1.8, 0.02]} m={ironM()} />
      <group position={x(TABLE.x - 0.1, 0, TABLE.z + 0.55)} rotation={[0, 0.4, 0]}>
        <Box p={[0, 0.45, 0]} s={[0.42, 0.04, 0.42]} m={woodM('#5A3E26')} />
        <Box p={[0, 0.78, -0.2]} s={[0.42, 0.6, 0.04]} m={woodM('#5A3E26')} />
        {[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([a, b], i) => <Box key={i} p={[a, 0.22, b]} s={[0.035, 0.45, 0.035]} m={woodM('#4A3020')} />)}
      </group>
      {/* S18: the notes slide from his hand to the floor */}
      {n === 18 && <Falling from={x(BED.x + 0.5, 1.15, BED.z + 0.95)} t={t} t0={T.they2} n={14} floorY={0.0} seed={77} />}
    </group>
  );
};
export const roomFx = (): Fx[] => [
  { pos: K_(ROOM, TABLE.x - 0.2, 1.1, TABLE.z + 0.1), col: '#FFC488', i: 9, rim: 0.9, shadow: true, cardCol: '#FFCC90' },
  { pos: K_(ROOM, 1.4, 1.7, -2.0), col: '#5A6AB8', i: 3, rim: 1.0, cardCol: '#7A8AD8' },
  { pos: K_(ROOM, -0.2, 2.2, 1.6), col: '#FFD8B0', i: 1.6, rim: 0.2, cardCol: '#FFDCB8' },
];

// ---------------------------------------------------------------------------------------------- residence
// the ambassador's panelled study: fire, tall window, the desk with the black dispatch box, the door and its coat hook
export const Residence: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const x = (a: number, y: number, z: number) => K_(RESIDENCE, a, y, z);
  const night = palIdOf(t) === 'study', n = shotNo(t);
  const fl = 0.9 + 0.1 * Math.sin(t * 9);
  const boxOpen = n === 7 ? 1 : 0;
  // S13: the jacket goes onto the hook, the door swings open, then shut behind him
  const doorA = n === 13 ? 0.9 * sprog(t, T.quits + 0.1, T.quits + 0.5) * (1 - sprog(t, T.vanishes + 0.35, T.vanishes + 0.75)) : 0;
  const onHook = n === 13 && t > T.quits - 0.05;
  return (
    <group>
      <Box p={x(0, -0.05, 0)} s={[8, 0.1, 8]} m={floorM('#6A3A22', [3, 8])} />
      <Box p={x(0.2, 0.003, 0.4)} s={[3.2, 0.006, 4.0]} m={tm('carpetR', ct('carpetR', 512, 512, (g) => { g.fillStyle = '#6A1A1E'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#C89A4A'; g.lineWidth = 12; g.strokeRect(24, 24, 464, 464); g.strokeStyle = '#1E2A4A'; g.lineWidth = 8; g.strokeRect(60, 60, 392, 392); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#C89A4A' : '#1E2A4A'; g.beginPath(); g.arc(120 + i * 90, 120 + j * 90, 16, 0, 7); g.fill(); } }), { rough: 0.95, bump: 0.6 })} />
      {/* v2 fix: the back wall has a real doorway, and a dim hall behind it, so the valet walks out instead of through the wall */}
      <Box p={x((-4 + DOOR.x - 0.47) / 2, 1.7, -2.6)} s={[DOOR.x - 0.47 + 4, 3.6, 0.1]} m={panelM()} />
      <Box p={x((4 + DOOR.x + 0.47) / 2, 1.7, -2.6)} s={[4 - DOOR.x - 0.47, 3.6, 0.1]} m={panelM()} />
      <Box p={x(DOOR.x, 2.2 + 0.7, -2.6)} s={[0.94, 1.4, 0.1]} m={panelM()} />
      <group position={x(DOOR.x, 0, DOOR.z - 0.05)}>
        <Box p={[0, -0.05, -1.0]} s={[2.4, 0.1, 2.0]} m={floorM('#5A3A22', [1, 2])} />
        <Box p={[0, 1.4, -2.0]} s={[2.4, 2.8, 0.1]} m={plaster('#6A5A44')} />
        <Box p={[-1.2, 1.4, -1.0]} s={[0.1, 2.8, 2.0]} m={plaster('#6A5A44')} /><Box p={[1.2, 1.4, -1.0]} s={[0.1, 2.8, 2.0]} m={plaster('#6A5A44')} />
        <Box p={[0, 2.8, -1.0]} s={[2.4, 0.1, 2.0]} m={plaster('#5A4A38')} />
        <Painting p={[0.6, 1.6, -1.93]} k="small1" w={0.4} />
      </group>
      <Box p={x(-3.4, 1.7, 0)} s={[0.1, 3.6, 8]} m={panelM()} />
      <Box p={x(3.4, 1.7, 0)} s={[0.1, 3.6, 8]} m={panelM()} />
      <Box p={x(0, 3.5, 0)} s={[8, 0.1, 8]} m={plaster('#D8C8A8')} />
      {[-2.55, 3.35].map((z) => <Box key={z} p={x(0, 3.38, z)} s={[8, 0.14, 0.14]} m={woodM('#5A3420')} />)}
      {/* the tall window on the right wall */}
      <Window p={x(3.34, 1.9, -0.2)} ry={-PI / 2} w={1.4} h={2.1} col={night ? '#18204A' : '#E8F0FF'} lights={night} frame="#E8E0D0" />
      {/* v2: green velvet curtains, a gilt mirror over the fire, a mantel clock, skirting, plants, a side table with a decanter */}
      <Curtains p={x(3.34, 1.9, -0.2)} ry={-PI / 2} w={1.4} h={2.1} col="#1E5A44" />
      <Mirror p={x(-3.33, 2.08, -0.4)} ry={PI / 2} w={0.9} h={0.8} />
      <Clock p={x(-3.12, 1.42, -0.4)} ry={PI / 2} r={0.1} hh={4.3} />
      <Skirting a={x((-4 + DOOR.x - 0.52) / 2, 0, -2.55)} len={DOOR.x - 0.52 + 4} dir="x" face={1} col="#2E1A10" /><Skirting a={x((4 + DOOR.x + 0.52) / 2, 0, -2.55)} len={4 - DOOR.x - 0.52} dir="x" face={1} col="#2E1A10" /><Skirting a={x(-3.35, 0, 0)} len={8} dir="z" face={1} col="#2E1A10" /><Skirting a={x(3.35, 0, 0)} len={8} dir="z" face={-1} col="#2E1A10" />
      <Plant p={x(2.85, 0, 1.45)} s={1.3} seed={8} pot="#2A4A5A" />
      <Plant p={x(-2.95, 0, -2.1)} s={1.05} seed={14} />
      <group position={x(-2.55, 0, 1.45)}>
        <Cyl p={[0, 0.62, 0]} r0={0.24} h={0.04} m={woodM('#4A2A18')} seg={28} /><Cyl p={[0, 0.31, 0]} r0={0.03} h={0.6} m={woodM('#3A2214')} /><Cyl p={[0, 0.02, 0]} r0={0.16} h={0.04} m={woodM('#3A2214')} />
        <Bottle p={[-0.06, 0.64, 0]} kind="decanter" col="#8A4A1A" /><Cyl p={[0.11, 0.68, 0.06]} r0={0.03} h={0.08} m={tm('glass', null, { color: '#C8E0E8', rough: 0.05, transparent: true, opacity: 0.4 })} />
      </group>
      {/* the fireplace on the left wall */}
      <Box p={x(-3.25, 0.6, -0.4)} s={[0.3, 1.2, 1.6]} m={marbleM()} />
      <Box p={x(-3.2, 1.24, -0.4)} s={[0.42, 0.08, 1.8]} m={marbleM()} />
      <mesh position={x(-3.09, 0.42, -0.4)} rotation={[0, PI / 2, 0]}><planeGeometry args={[0.9, 0.6]} /><meshStandardMaterial color="#2A0E04" emissive="#FF7A20" emissiveIntensity={(night ? 0.6 : 1.6) * fl} toneMapped={false} /></mesh>
      <Glow p={x(-2.95, 0.45, -0.4)} s={1.8} col="#FF8A30" o={(night ? 0.25 : 0.5) * fl} cam={cam} />
      <Cyl p={x(-3.2, 1.36, -0.85)} r0={0.05} h={0.18} m={brassM()} /><Cyl p={x(-3.2, 1.36, 0.05)} r0={0.05} h={0.18} m={brassM()} />
      {/* portraits and a landscape on the panelling, a bookcase */}
      <Painting p={x(-0.4, 2.05, -2.52)} k="small3" w={0.8} />
      <Painting p={x(1.9, 2.1, -2.52)} k="small1" w={0.62} />
      <group position={x(2.7, 0, -2.3)}>
        <Box p={[0, 1.1, 0]} s={[1.1, 2.2, 0.4]} m={woodM('#4A2A18')} />
        {[0.35, 0.8, 1.25, 1.7].map((y, i) => <group key={i}>{Array.from({ length: 9 }, (_, k) => <Box key={k} p={[-0.45 + k * 0.11, y + 0.14, 0.12]} s={[0.08, 0.28 - (k % 3) * 0.03, 0.18]} m={tm('book' + ((i + k) % 4), null, { color: ['#7A2A22', '#2A3A5A', '#3A5A3A', '#8A6A3A'][(i + k) % 4], rough: 0.7 })} />)}</group>)}
      </group>
      {/* the door in the back wall, and the coat hook beside it */}
      <group position={x(DOOR.x, 0, DOOR.z)}>
        <Box p={[-0.52, 1.1, 0.02]} s={[0.1, 2.3, 0.12]} m={woodM('#3A2214')} />
        <Box p={[0.52, 1.1, 0.02]} s={[0.1, 2.3, 0.12]} m={woodM('#3A2214')} />
        <Box p={[0, 2.28, 0.02]} s={[1.14, 0.12, 0.12]} m={woodM('#3A2214')} />
        <group position={[-0.47, 0, 0.04]} rotation={[0, -doorA * 1.4, 0]}>
          <Box p={[0.47, 1.1, 0]} s={[0.94, 2.18, 0.05]} m={woodM('#5A3420')} />
          {[0.6, 1.5].map((y) => <Box key={y} p={[0.47, y, 0.03]} s={[0.7, 0.7, 0.02]} m={woodM('#4A2A18')} />)}
          <Cyl p={[0.86, 1.05, 0.05]} r0={0.025} h={0.04} m={brassM()} rot={[PI / 2, 0, 0]} />
        </group>
      </group>
      <group position={x(DOOR.x + 0.9, 1.75, DOOR.z + 0.08)}>
        <Box p={[0, 0, 0]} s={[0.5, 0.08, 0.03]} m={woodM('#3A2214')} />
        {[-0.15, 0.15].map((a) => <Cyl key={a} p={[a, -0.02, 0.06]} r0={0.012} h={0.1} m={brassM()} rot={[PI / 2, 0, 0]} />)}
        {onHook && <group position={[-0.15, -0.36, 0.1]}>
          <Box p={[0, 0, 0]} s={[0.46, 0.62, 0.06]} m={tm('jacketW', null, { color: '#F2EEE2', rough: 0.85 })} r={[0, 0, 0.03]} />
          {[0.12, 0, -0.12].map((y) => [-0.07, 0.07].map((a) => <Cyl key={y + '' + a} p={[a, y, 0.035]} r0={0.014} h={0.01} m={brassM()} rot={[PI / 2, 0, 0]} />))}
        </group>}
      </group>
      {/* the ambassador's desk, its green lamp, the black dispatch box and the papers */}
      <group position={x(SDESK.x, 0, SDESK.z)} rotation={[0, -0.25, 0]}>
        <Box p={[0, 0.74, 0]} s={[1.5, 0.06, 0.8]} m={tm('desktop', null, { color: '#2E3A2A', rough: 0.4 })} />
        <Box p={[0, 0.72, 0]} s={[1.56, 0.04, 0.86]} m={woodM('#4A2A18')} />
        {[-0.62, 0.62].map((a) => <Box key={a} p={[a, 0.36, 0]} s={[0.36, 0.7, 0.78]} m={woodM('#4A2A18')} />)}
        <group position={[0.5, 0.77, -0.2]}>
          <Cyl p={[0, 0.02, 0]} r0={0.08} h={0.03} m={brassM()} />
          <Cyl p={[0, 0.17, 0]} r0={0.012} h={0.3} m={brassM()} />
          <mesh position={[0, 0.34, 0.02]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.07, 0.07, 0.3, 20, 1, true, 0, PI]} /><meshStandardMaterial color="#1E6A3A" emissive="#0A3A1A" side={THREE.DoubleSide} roughness={0.3} /></mesh>
          {night && <Glow p={[0, 0.28, 0.06]} s={0.8} col="#FFE8B0" o={0.7} cam={[cam[0] - (RESIDENCE[0] + SDESK.x + 0.5), cam[1] - 1.05, cam[2] - (SDESK.z - 0.2)]} />}
        </group>
        {/* the black leather dispatch box with brass corners; open at night */}
        <group position={[-0.25, 0.77, -0.12]}>
          <Box p={[0, 0.06, 0]} s={[0.46, 0.12, 0.3]} m={leatherM('#1A1A1C')} />
          {[[-0.22, -0.14], [0.22, -0.14], [-0.22, 0.14], [0.22, 0.14]].map(([a, b], i) => <Box key={i} p={[a, 0.06, b]} s={[0.03, 0.13, 0.03]} m={brassM()} />)}
          <group position={[0, 0.12, -0.15]} rotation={[-1.9 * boxOpen, 0, 0]}><Box p={[0, 0.0, 0.15]} s={[0.46, 0.03, 0.3]} m={leatherM('#1A1A1C')} /></group>
          {boxOpen > 0 && <Doc p={[0, 0.125, 0.02]} k="inbox" head="MOST SECRET" w={0.2} />}
        </group>
        <Phone p={[-0.62, 0.77, -0.25]} ry={0.4} />
        <BookPile p={[-0.6, 0.77, 0.2]} n={3} seed={4} />
        {night && <>
          <Doc p={[0.05, 0.778, 0.15]} k="p1" head="MOST SECRET" rz={0.1} />
          <Doc p={[0.28, 0.779, 0.12]} k="p2" head="MOST SECRET" rz={-0.15} />
        </>}
      </group>
      {!night && <>
        {[0, 1, 2, 3, 4, 5].map((i) => <Glow key={i} p={x(0.3 + 0.4 * Math.cos(i), 3.0, 0.6 + 0.4 * Math.sin(i))} s={0.45} col="#FFD890" o={0.6} cam={cam} />)}
        <Cyl p={x(0.3, 3.3, 0.6)} r0={0.02} h={0.4} m={brassM()} />
      </>}
      {/* the leather armchair by the fire */}
      <group position={x(-2.1, 0, 0.6)} rotation={[0, 1.2, 0]}>
        <Box p={[0, 0.25, 0]} s={[0.8, 0.5, 0.75]} m={leatherM('#5A2A1A')} />
        <Box p={[0, 0.75, -0.32]} s={[0.8, 0.6, 0.14]} m={leatherM('#5A2A1A')} />
        {[-0.36, 0.36].map((a) => <Box key={a} p={[a, 0.58, 0]} s={[0.14, 0.2, 0.75]} m={leatherM('#4A2214')} />)}
      </group>
    </group>
  );
};
export const residenceFx = (t: number): Fx[] => {
  const night = palIdOf(t) === 'study';
  if (night) return [
    { pos: K_(RESIDENCE, SDESK.x + 0.35, 1.15, SDESK.z), col: '#FFE4A8', i: 8, rim: 0.9, shadow: true, cardCol: '#FFE8B0' },
    { pos: K_(RESIDENCE, 2.9, 1.9, -0.2), col: '#4A5AA8', i: 3, rim: 1.0, cardCol: '#6A7AD0' },
    { pos: K_(RESIDENCE, -2.8, 0.6, -0.4), col: '#FF7A30', i: 2, rim: 0.6, cardCol: '#FF9050' },
    { pos: K_(RESIDENCE, DOOR.x, 2.5, DOOR.z - 1.6), col: '#FFD8A0', i: shotNo(t) === 13 ? 3 : 0.5, rim: 0.8, cardCol: '#FFDCA8' },
  ];
  return [
    { pos: K_(RESIDENCE, 0.3, 2.8, 0.6), col: '#FFD8A0', i: 8, rim: 0.6, shadow: true, cardCol: '#FFDCA8' },
    { pos: K_(RESIDENCE, -2.8, 0.6, -0.4), col: '#FF8A3A', i: 5, rim: 1.0, cardCol: '#FF9A50' },
    { pos: K_(RESIDENCE, 2.9, 1.9, -0.2), col: '#E0E8FF', i: 7, rim: 0.9, cardCol: '#E8ECFF' },
  ];
};

// ---------------------------------------------------------------------------------------------- bath
// the tiled bathroom: claw-foot tub (taps running in S5), steam, the marble wash stand with the tin of wax
const ClawTub: React.FC<{ p: V3; t: number; cam: V3; run: number }> = ({ p, t, cam, run }) => (
  <group position={p}>
    {/* the bath: a rolled rim, a deep enamel body, four brass claw feet */}
    <Box p={[0, 0.38, 0]} s={[1.6, 0.5, 0.72]} m={enamelM()} />
    {[-0.8, 0.8].map((a) => <Cyl key={a} p={[a, 0.38, 0]} r0={0.36} h={0.5} m={enamelM()} seg={28} />)}
    <Box p={[0, 0.65, 0]} s={[1.6, 0.06, 0.78]} m={enamelM()} />
    {[-0.8, 0.8].map((a) => <Cyl key={'r' + a} p={[a, 0.65, 0]} r0={0.39} h={0.06} m={enamelM()} seg={28} />)}
    <mesh position={[0, 0.6, 0]} rotation={[-PI / 2, 0, 0]}><planeGeometry args={[1.9, 0.66]} /><meshStandardMaterial color="#A8D0E0" roughness={0.05} metalness={0.1} transparent opacity={0.85} /></mesh>
    {[[-0.85, -0.25], [-0.85, 0.25], [0.85, -0.25], [0.85, 0.25]].map(([a, b], i) => <Cyl key={i} p={[a, 0.07, b]} r0={0.05} r1={0.07} h={0.14} m={brassM()} />)}
    {/* the taps at the right end, and the water running */}
    <Cyl p={[1.12, 0.82, -0.08]} r0={0.02} h={0.34} m={brassM()} />
    <Cyl p={[1.12, 0.82, 0.08]} r0={0.02} h={0.34} m={brassM()} />
    <Cyl p={[1.05, 0.98, 0]} r0={0.025} h={0.2} m={brassM()} rot={[0, 0, PI / 2]} />
    {run > 0 && <Cyl p={[0.96, 0.78, 0]} r0={0.015} h={0.36} m={tm('waterRun', null, { color: '#E0F4FF', rough: 0.05, transparent: true, opacity: 0.6 })} />}
    {/* steam over the water */}
    {[0, 1, 2, 3].map((i) => <Glow key={i} p={[-0.6 + i * 0.4, 0.9 + 0.12 * Math.sin(t * 0.8 + i * 1.7) + i * 0.04, 0.05 * Math.sin(i)]} s={0.9 + 0.1 * i} col="#FFFFFF" o={0.06} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />)}
  </group>
);
export const Bath: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const x = (a: number, y: number, z: number) => K_(BATH, a, y, z);
  const n = shotNo(t);
  return (
    <group>
      <Box p={x(0, -0.05, 0)} s={[5, 0.1, 6]} m={tileM('#E8E4DC', '#2A2A2E', [4, 5])} />
      <Box p={x(0, 0.6, -2.4)} s={[5, 1.2, 0.1]} m={tileM('#F0EEE8', '#E4E0D8', [6, 1.5])} />
      <Box p={x(0, 2.1, -2.4)} s={[5, 1.8, 0.1]} m={plaster('#A8C0B0')} />
      <Box p={x(-2.4, 0.6, 0)} s={[0.1, 1.2, 6]} m={tileM('#F0EEE8', '#E4E0D8', [6, 1.5])} />
      <Box p={x(-2.4, 2.1, 0)} s={[0.1, 1.8, 6]} m={plaster('#A0B8A8')} />
      <Box p={x(2.4, 1.5, 0)} s={[0.1, 3, 6]} m={plaster('#A0B8A8')} />
      <Box p={x(0, 3.0, 0)} s={[5, 0.1, 6]} m={plaster('#D8DCD4')} />
      <Box p={x(0, 1.22, -2.34)} s={[5, 0.05, 0.05]} m={tileM('#2A4A3A', '#2A4A3A', [6, 1])} />
      {/* the frosted window over the bath */}
      <group position={x(0.6, 1.95, -2.34)}>
        <mesh><planeGeometry args={[1.0, 0.9]} /><meshBasicMaterial color="#F4F8FF" toneMapped={false} /></mesh>
        <Box p={[0, 0, 0.02]} s={[0.04, 0.9, 0.04]} m={woodM('#F0F0E8')} /><Box p={[0, 0, 0.02]} s={[1.0, 0.04, 0.04]} m={woodM('#F0F0E8')} />
        <Box p={[0, -0.48, 0.06]} s={[1.12, 0.05, 0.14]} m={woodM('#F0F0E8')} />
      </group>
      <ClawTub p={x(TUB.x, 0, TUB.z)} t={t} cam={cam} run={n === 5 ? 1 : 0} />
      {/* v2: a mirror and a glass shelf of bottles, a fern on the sill, a radiator, a stool with a folded towel */}
      <Mirror p={x(-1.0, 1.95, -2.34)} w={0.6} h={0.7} frame="#C8C0B0" />
      <Box p={x(-1.0, 1.5, -2.27)} s={[0.7, 0.02, 0.14]} m={tm('glassShelf', null, { color: '#D8ECEC', rough: 0.05, transparent: true, opacity: 0.6 })} />
      <Bottle p={x(-1.22, 1.51, -2.27)} kind="jar" col="#E8D8F0" s={0.8} /><Bottle p={x(-1.05, 1.51, -2.27)} col="#3A7A8A" s={0.7} /><Bottle p={x(-0.85, 1.51, -2.27)} kind="decanter" col="#C8E8D8" s={0.6} />
      <Plant p={x(1.0, 1.47, -2.27)} s={0.42} seed={5} pot="#E8E4DC" leaf="#3E8A4A" />
      <Radiator p={x(-2.35, 0, 0.9)} ry={PI / 2} n={10} col="#F0EEE8" />
      <group position={x(2.05, 0, -1.95)}>
        <Cyl p={[0, 0.45, 0]} r0={0.18} h={0.04} m={woodM('#E8E4DC')} seg={24} />
        {[0, 1, 2].map((i) => <Cyl key={i} p={[Math.cos(i * 2.09) * 0.12, 0.22, Math.sin(i * 2.09) * 0.12]} r0={0.015} h={0.45} m={woodM('#E8E4DC')} />)}
        <Box p={[0, 0.5, 0]} s={[0.26, 0.06, 0.2]} m={tm('towelF2', null, { color: '#5E8FB0', rough: 0.95 })} />
      </group>
      {/* towels on a brass rail, a mat */}
      <Cyl p={x(-1.9, 1.1, -2.28)} r0={0.015} h={0.9} m={brassM()} rot={[0, 0, PI / 2]} />
      {[-2.1, -1.7].map((a) => <Box key={a} p={x(a, 0.85, -2.26)} s={[0.3, 0.5, 0.03]} m={tm('towel' + a, ct('towelS', 128, 256, (g) => { g.fillStyle = '#F4EFE2'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#5E8FB0'; g.fillRect(0, 200, 128, 14); g.fillRect(0, 222, 128, 8); }), { rough: 0.95 })} />)}
      <Box p={x(TUB.x - 0.2, 0.005, TUB.z + 0.75)} s={[0.9, 0.01, 0.5]} m={tm('bathmat', null, { color: '#C8D8E0', rough: 0.95 })} />
      {/* the marble wash stand: iron legs, a marble top, the tin of wax, a folded towel, a razor and a shaving brush */}
      <group position={x(STAND.x, 0, STAND.z)}>
        <Box p={[0, 0.86, 0]} s={[0.8, 0.05, 0.5]} m={marbleM()} />
        {[[-0.35, -0.2], [0.35, -0.2], [-0.35, 0.2], [0.35, 0.2]].map(([a, b], i) => <Cyl key={i} p={[a, 0.42, b]} r0={0.018} h={0.84} m={ironM()} />)}
        <Box p={[0, 0.2, 0]} s={[0.72, 0.02, 0.44]} m={ironM()} />
        <Box p={[-0.25, 0.9, 0.05]} s={[0.24, 0.04, 0.2]} m={tm('towelF', null, { color: '#F4EFE2', rough: 0.95 })} />
        <Cyl p={[0.25, 0.9, -0.12]} r0={0.025} h={0.08} m={tm('brushH', null, { color: '#E8E0D0', rough: 0.5 })} />
        <Cyl p={[0.25, 0.96, -0.12]} r0={0.03} r1={0.02} h={0.05} m={tm('bristle', null, { color: '#8A6A4A', rough: 0.9 })} />
        <Box p={[0.08, 0.895, -0.15]} s={[0.12, 0.012, 0.03]} m={tm('razor', null, { color: '#D8DCE0', rough: 0.2, metal: 0.8 })} />
        {/* the dispatch-box keys left with his things: on the stand until the valet picks them up (S6) */}
        {n !== 6 && <Cyl p={[0.0, 0.895, 0.12]} r0={0.03} h={0.01} m={brassM()} />}
      </group>
      {/* the wall sconce and the bathroom door frame */}
      <Sconce p={x(-2.34, 1.75, -1.2)} ry={PI / 2} cam={cam} />
      <Box p={x(-1.6, 1.1, 2.95)} s={[1.0, 2.2, 0.08]} m={woodM('#E8E4DC')} />
    </group>
  );
};
export const bathFx = (): Fx[] => [
  { pos: K_(BATH, 0.6, 2.0, -1.6), col: '#F0F4FF', i: 9, rim: 0.8, shadow: true, cardCol: '#F4F8FF' },
  { pos: K_(BATH, -2.0, 1.75, -1.2), col: '#FFC880', i: 4, rim: 1.0, cardCol: '#FFD090' },
  { pos: K_(BATH, 0.5, 2.0, 2.0), col: '#E8ECF0', i: 3, rim: 0.2, cardCol: '#ECF0F4' },
  // v2 fix: a soft warm fill over the tub, so the bather's face is not lost against the bright window
  { pos: K_(BATH, TUB.x - 0.2, 1.5, TUB.z + 1.1), col: '#FFE8D0', i: 2.2, rim: 0.1, cardCol: '#FFE8D0' },
];

// ---------------------------------------------------------------------------------------------- office
// one desk office, three dressings: the German embassy (film for cash), Berlin (stamps, OVERLORD, the drawer), a bank counter
export const Office: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const x = (a: number, y: number, z: number) => K_(OFFICE, a, y, z);
  const pal = palIdOf(t), n = shotNo(t);
  const wall = pal === 'berlin' ? '#5A626E' : pal === 'bank' ? '#B8A888' : '#5E6A58';
  const wp = pal === 'berlin' ? wallpaperM('#66717E', '#3A4452', 'diamond', [7, 3]) : pal === 'bank' ? wallpaperM('#CDBE96', '#9A8660', 'stripe', [7, 3]) : wallpaperM('#6A7A5A', '#3A4A30', 'damask', [7, 3]);
  void wall;
  const stacks = n === 8 ? Math.round(2 + 4 * sprog(t, T.stacks - 0.4, T.pounds + 0.2)) : 0;
  const stampT = sprog(t, T.trap - 0.12, T.trap + 0.02);
  const drawer = n === 11 ? sprog(t, T.ignores - 0.35, T.ignores - 0.05) * (1 - sprog(t, T.ignores + 0.25, T.ignores + 0.5)) : 0;
  const fileIn = n === 11 ? sprog(t, T.ignores - 0.05, T.ignores + 0.25) : 0;
  return (
    <group>
      <Box p={x(0, -0.05, 0)} s={[7, 0.1, 7]} m={floorM(pal === 'bank' ? '#8A6A44' : '#5A4A3A', [3, 8])} />
      {/* v2: papered walls (Berlin a cold lattice, the embassy an olive damask, the bank a cream stripe), a dado rail, cornice,
          a radiator under the blinds, a coat stand, a plant, a telephone, a typewriter on the cabinets, a shelf, a picture */}
      <Box p={x(0, 1.5, -2.6)} s={[7, 3.1, 0.1]} m={wp} />
      <Box p={x(-3.2, 1.5, 0)} s={[0.1, 3.1, 7]} m={wp} />
      <Box p={x(3.2, 1.5, 0)} s={[0.1, 3.1, 7]} m={wp} />
      <Rail a={x(0, 1.01, -2.51)} len={7} dir="x" face={1} />
      <Cornice a={x(0, 2.95, -2.55)} len={7} dir="x" face={1} /><Cornice a={x(-3.15, 2.95, 0)} len={7} dir="z" face={1} /><Cornice a={x(3.15, 2.95, 0)} len={7} dir="z" face={-1} />
      <Skirting a={x(-3.15, 0, 0)} len={7} dir="z" face={1} /><Skirting a={x(3.15, 0, 0)} len={7} dir="z" face={-1} />
      <Radiator p={x(3.15, 0, -0.6)} ry={-PI / 2} n={12} />
      <CoatStand p={x(-2.6, 0, -1.9)} coat={pal === 'berlin' ? '#3A4048' : '#5A4A36'} />
      <Plant p={x(2.75, 0, 0.95)} s={1.2} seed={11} />
      <Typewriter p={x(1.6, 1.4, -2.25)} ry={0.15} />
      <BookPile p={x(2.2, 1.4, -2.25)} n={4} seed={9} ry={-0.2} />
      <WallShelf p={x(1.9, 2.05, -2.55)} w={1.1} seed={33} />
      <Painting p={x(-3.14, 1.85, 0.3)} k="small3" w={0.6} yaw={PI / 2} />
      <Phone p={x(DESK.x + 0.75, 0.77, DESK.z + 0.18)} ry={-0.5} />
      <Box p={x(0, 3.0, 0)} s={[7, 0.1, 7]} m={plaster('#8A8A80')} />
      <Box p={x(0, 0.5, -2.53)} s={[7, 1.0, 0.04]} m={woodM('#4A3A2A')} />
      {/* the window with blinds */}
      <group position={x(3.14, 1.7, -0.6)} rotation={[0, -PI / 2, 0]}>
        <mesh><planeGeometry args={[1.4, 1.3]} /><meshBasicMaterial color={pal === 'berlin' ? '#C8D4E8' : '#E8ECD8'} toneMapped={false} /></mesh>
        {Array.from({ length: 11 }, (_, i) => <Box key={i} p={[0, -0.6 + i * 0.12, 0.03]} s={[1.45, 0.06, 0.02]} m={tm('slat', null, { color: '#7A7466', rough: 0.6 })} />)}
      </group>
      {/* the back wall: a map of the Channel coast (Berlin), a calendar (embassy), a clock (bank) */}
      {pal === 'berlin' && <group position={x(-0.3, 1.7, -2.52)}>
        <mesh><planeGeometry args={[1.5, 1.0]} /><meshStandardMaterial roughness={0.9} map={ct('chmap', 512, 340, (g) => { g.fillStyle = '#B8C8D0'; g.fillRect(0, 0, 512, 340); g.fillStyle = '#D8C8A0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 0); g.lineTo(512, 70); g.bezierCurveTo(400, 90, 300, 60, 200, 80); g.bezierCurveTo(120, 95, 60, 70, 0, 90); g.fill(); g.beginPath(); g.moveTo(0, 340); g.lineTo(0, 210); g.bezierCurveTo(80, 200, 140, 230, 200, 215); g.bezierCurveTo(240, 205, 250, 180, 300, 190); g.bezierCurveTo(380, 210, 440, 160, 512, 150); g.lineTo(512, 340); g.fill(); g.strokeStyle = '#5A4A3A'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#2A2622'; g.font = '900 26px "Open Sans"'; g.fillText('CALAIS?', 360, 140); g.fillText('?', 230, 250); g.fillStyle = '#B02A2A'; g.beginPath(); g.arc(400, 160, 9, 0, 7); g.fill(); g.beginPath(); g.arc(240, 226, 9, 0, 7); g.fill(); })} /></mesh>
        <Box p={[0, 0, -0.02]} s={[1.58, 1.08, 0.02]} m={woodM('#3A2A1A')} />
      </group>}
      {pal === 'embassy' && <mesh position={x(-0.6, 1.75, -2.52)}><planeGeometry args={[0.4, 0.55]} /><meshStandardMaterial roughness={0.9} map={ct('cal43', 256, 340, (g) => { g.fillStyle = '#F0E8D4'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#2A2622'; g.font = '900 40px "Open Sans"'; g.textAlign = 'center'; g.fillText('1943', 128, 60); g.font = '700 22px "Open Sans"'; g.fillText('NOVEMBER', 128, 100); for (let i = 0; i < 30; i++) g.fillText(String(i + 1), 40 + (i % 7) * 30, 150 + Math.floor(i / 7) * 36); })} /></mesh>}
      {pal === 'bank' && <group position={x(-0.6, 2.0, -2.52)}><Cyl p={[0, 0, 0.03]} r0={0.25} h={0.04} m={woodM('#4A2A18')} rot={[PI / 2, 0, 0]} /><mesh position={[0, 0, 0.055]}><circleGeometry args={[0.21, 32]} /><meshStandardMaterial color="#F4F0E4" /></mesh><Box p={[0, 0.06, 0.07]} s={[0.012, 0.13, 0.005]} m={ironM()} /><Box p={[0.05, 0, 0.07]} s={[0.1, 0.012, 0.005]} m={ironM()} r={[0, 0, 0.5]} /></group>}
      {/* filing cabinets */}
      {[1.6, 2.2].map((a) => <group key={a} position={x(a, 0, -2.25)}><Box p={[0, 0.7, 0]} s={[0.5, 1.4, 0.55]} m={tm('cab', null, { color: '#5A6050', rough: 0.45, metal: 0.4 })} />{[0.3, 0.65, 1.0, 1.3].map((y) => <Box key={y} p={[0, y, 0.28]} s={[0.12, 0.025, 0.02]} m={brassM()} />)}</group>)}
      {/* the desk, its lamp, its drawer */}
      <Box p={x(DESK.x, 0.74, DESK.z)} s={[1.7, 0.06, 0.9]} m={woodM('#5A3A22')} />
      <Box p={x(DESK.x, 0.37, DESK.z - 0.3)} s={[1.6, 0.72, 0.06]} m={woodM('#4A3020')} />
      {[-0.8, 0.8].map((a) => <Box key={a} p={x(DESK.x + a, 0.37, DESK.z)} s={[0.06, 0.72, 0.85]} m={woodM('#4A3020')} />)}
      <group position={x(DESK.x + 0.35, 0.6, DESK.z - 0.2 - 0.32 * drawer)}>
        <Box p={[0, 0, 0]} s={[0.6, 0.14, 0.5]} m={woodM('#5A3A22')} />
        {fileIn > 0 && <Box p={[0, 0.08 + 0.2 * (1 - fileIn), 0.02]} s={[0.36, 0.03, 0.26]} m={tm('folder', null, { color: '#C8A868', rough: 0.9 })} />}
      </group>
      <group position={x(DESK.x + 0.55, 0.77, DESK.z - 0.2)}>
        <Cyl p={[0, 0.02, 0]} r0={0.1} h={0.04} m={ironM()} />
        <Cyl p={[0, 0.22, 0]} r0={0.015} h={0.4} m={ironM()} />
        <mesh position={[-0.08, 0.42, 0.05]} rotation={[0, 0, 0.5]}><coneGeometry args={[0.13, 0.16, 20, 1, true]} /><meshStandardMaterial color={pal === 'berlin' ? '#3A3E44' : '#2E5A3A'} side={THREE.DoubleSide} roughness={0.4} metalness={0.4} /></mesh>
        <Glow p={[-0.12, 0.36, 0.05]} s={0.6} col={pal === 'berlin' ? '#F0F4FF' : '#FFE0A0'} o={0.7} cam={[cam[0] - (OFFICE[0] + DESK.x + 0.55), cam[1] - 0.77, cam[2] - (DESK.z - 0.2)]} />
      </group>
      {/* the embassy: an envelope of photographs, then the stacks of fivers */}
      {pal === 'embassy' && <>
        <Box p={x(DESK.x - 0.45, 0.782, DESK.z + 0.18)} s={[0.26, 0.01, 0.18]} m={tm('envelope', null, { color: '#D8C098', rough: 0.9 })} r={[0, 0.2, 0]} />
        {Array.from({ length: stacks }, (_, i) => <BundleStack key={i} p={x(DESK.x - 0.15 + (i % 3) * 0.2, 0.77, DESK.z + 0.12 - Math.floor(i / 3) * 0.15)} n={3 + (i % 2)} r={0.1 * i} />)}
      </>}
      {/* Berlin: photos spread; a rubber stamp comes down on "trap"; papers that all say OVERLORD (S10) */}
      {pal === 'berlin' && <>
        <Doc p={x(DESK.x - 0.75, 0.779, DESK.z + 0.12)} k="b1" head="ANKARA" stamp={t > T.trap ? 'TRAP?' : undefined} rz={0.12} w={0.24} />
        <Doc p={x(DESK.x - 0.42, 0.78, DESK.z + 0.04)} k="ov1" head="MOST SECRET" word="OVERLORD" rz={-0.06} w={0.24} />
        <Doc p={x(DESK.x - 0.6, 0.781, DESK.z - 0.2)} k="ov2" head="MOST SECRET" word="OVERLORD" rz={0.25} w={0.22} />
        <Doc p={x(DESK.x - 0.18, 0.7805, DESK.z + 0.22)} k="ov3" head="MOST SECRET" word="OVERLORD" rz={-0.3} w={0.22} />
        <group position={x(DESK.x - 0.72, 0.79 + 0.18 * (1 - stampT) * (t < T.trap + 0.3 ? 1 : 0) + (t > T.trap + 0.3 ? 0.12 : 0), DESK.z + 0.12)}>
          <Box p={[0, 0.02, 0]} s={[0.12, 0.03, 0.07]} m={tm('stampBase', null, { color: '#2A1A14', rough: 0.6 })} />
          <Cyl p={[0, 0.08, 0]} r0={0.025} h={0.1} m={woodM('#8A5A30')} />
        </group>
        <Box p={x(DESK.x - 0.95, 0.785, DESK.z + 0.3)} s={[0.14, 0.02, 0.09]} m={tm('inkpad', null, { color: '#3A1A1A', rough: 0.4 })} />
      </>}
      {/* the bank: a brass grille along the front of the counter */}
      {pal === 'bank' && <group position={x(DESK.x, 0.77, DESK.z + 0.46)}>
        {Array.from({ length: 9 }, (_, i) => <Cyl key={i} p={[-0.8 + i * 0.2, 0.25, 0]} r0={0.008} h={0.5} m={brassM()} />)}
        <Box p={[0, 0.5, 0]} s={[1.7, 0.03, 0.03]} m={brassM()} /><Box p={[0, 0.0, 0]} s={[1.7, 0.03, 0.03]} m={brassM()} />
      </group>}
      {/* the chairs */}
      {/* v2 fix: both chairs stand clear of where the cast stands (the valet in front, the officials behind the desk) */}
      {[[-1.45, 0.95, 0.35], [DESK.x - 1.25, DESK.z - 1.15, PI - 0.3]].map(([a, b, r], i) => <group key={i} position={x(a, 0, b)} rotation={[0, r, 0]}>
        <Box p={[0, 0.45, 0]} s={[0.5, 0.05, 0.5]} m={woodM('#5A3E26')} />
        <Box p={[0, 0.8, -0.23]} s={[0.5, 0.7, 0.05]} m={woodM('#5A3E26')} />
        {[[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].map(([c, d], k) => <Box key={k} p={[c, 0.22, d]} s={[0.04, 0.45, 0.04]} m={woodM('#4A3020')} />)}
      </group>)}
      <Bulb p={x(-0.4, 2.6, 0.4)} drop={0.4} cam={cam} on={0.9} />
    </group>
  );
};
export const officeFx = (t: number): Fx[] => {
  const pal = palIdOf(t);
  const lamp = pal === 'berlin' ? '#F0F4FF' : '#FFE8B0';
  return [
    { pos: K_(OFFICE, -0.4, 2.5, 0.4), col: pal === 'berlin' ? '#E8ECF8' : '#FFE0B0', i: 6, rim: 0.6, shadow: true, cardCol: pal === 'berlin' ? '#ECF0FA' : '#FFE4B8' },
    { pos: K_(OFFICE, DESK.x + 0.4, 1.1, DESK.z), col: lamp, i: pal === 'bank' ? 7 : 4, rim: 0.9, cardCol: lamp },
    { pos: K_(OFFICE, 2.6, 1.7, -0.6), col: pal === 'berlin' ? '#C8D4F0' : '#DCE8D0', i: 3, rim: 1.0, cardCol: '#E0ECD8' },
    { pos: K_(OFFICE, -1.8, 1.7, 2.2), col: '#FFE8C8', i: 3, rim: 0.3, cardCol: '#FFECD0' },
  ];
};

// ---------------------------------------------------------------------------------------------- workshop
// the camp print shop: stone walls, a flatbed press with its flywheel, uncut sheets of fivers drying on lines, caged bulbs
export const Workshop: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const x = (a: number, y: number, z: number) => K_(WORKSHOP, a, y, z);
  const wheel = t * 2.2;
  const lines = [-0.6, 0.4, 1.4];
  return (
    <group>
      <Box p={x(0, -0.05, -0.5)} s={[8, 0.1, 9]} m={tm('wsfloor', stoneTex('wsfl', '#6A645A'), { color: '#5E5A52', rough: 0.95, rep: [4, 4], bump: 1.4 })} />
      <Box p={x(-3.6, 1.6, -0.5)} s={[0.3, 3.4, 9]} m={stoneM()} />
      <Box p={x(3.6, 1.6, -0.5)} s={[0.3, 3.4, 9]} m={stoneM()} />
      <Box p={x(0, 1.6, -3.6)} s={[8, 3.4, 0.3]} m={stoneM()} />
      <Box p={x(0, 3.3, -0.5)} s={[8, 0.2, 9]} m={plaster('#5A5A52')} />
      {/* a high barred window: grey daylight */}
      <group position={x(1.8, 2.5, -3.44)}>
        <mesh><planeGeometry args={[1.0, 0.5]} /><meshBasicMaterial color="#B8C4C8" toneMapped={false} /></mesh>
        {[-0.3, -0.1, 0.1, 0.3].map((a) => <Cyl key={a} p={[a, 0, 0.03]} r0={0.012} h={0.5} m={ironM()} />)}
      </group>
      {/* the flatbed press: a heavy iron bed, the platen, the inking roller, a flywheel */}
      <group position={x(PRESS.x, 0, PRESS.z)}>
        <Box p={[0, 0.45, 0]} s={[1.6, 0.9, 0.9]} m={ironM()} />
        <Box p={[0, 0.92, 0]} s={[1.5, 0.05, 0.8]} m={tm('pressBed', null, { color: '#4A4A48', rough: 0.4, metal: 0.7 })} />
        <mesh position={[-0.25, 0.951, 0.0]} rotation={[-PI / 2, 0, 0]} material={sheetM()}><planeGeometry args={[0.5, 0.62]} /></mesh>
        {[-0.75, 0.75].map((a) => <Box key={a} p={[a, 1.35, -0.3]} s={[0.1, 0.9, 0.1]} m={ironM()} />)}
        <Box p={[0, 1.78, -0.3]} s={[1.6, 0.12, 0.14]} m={ironM()} />
        <Cyl p={[0.35, 1.05, -0.05]} r0={0.07} h={1.3} m={tm('roller', null, { color: '#1A1A1A', rough: 0.3, metal: 0.2 })} rot={[0, 0, PI / 2]} />
        <group position={[0.92, 0.75, 0.15]} rotation={[wheel, 0, 0]}>
          <mesh rotation={[0, PI / 2, 0]}><torusGeometry args={[0.42, 0.04, 10, 36]} /><meshStandardMaterial color="#2A2826" roughness={0.5} metalness={0.6} /></mesh>
          {[0, 1, 2, 3, 4, 5].map((k) => <Box key={k} p={[0, 0, 0]} s={[0.03, 0.8, 0.04]} m={ironM()} r={[k * PI / 6, 0, 0]} />)}
        </group>
        <Cyl p={[0.92, 0.75, 0.15]} r0={0.06} h={0.12} m={ironM()} rot={[0, 0, PI / 2]} />
      </group>
      {/* the drying lines, each hung with uncut sheets of fivers */}
      {lines.map((z, li) => <group key={li}>
        <Cyl p={x(0, 2.25, z)} r0={0.006} h={6.8} m={tm('cord', null, { color: '#B8A888', rough: 0.9 })} rot={[0, 0, PI / 2]} />
        {Array.from({ length: 9 }, (_, k) => { const a = -3 + k * 0.72 + (li % 2) * 0.3; const sw = 0.03 * Math.sin(t * 0.9 + k + li); return <group key={k} position={x(a, 2.25, z)} rotation={[sw, 0, 0]}>
          <mesh position={[0, -0.3, 0]} material={sheetM()} castShadow><planeGeometry args={[0.45, 0.56]} /></mesh>
          <Box p={[-0.15, -0.01, 0]} s={[0.03, 0.05, 0.02]} m={woodM('#C8A878')} /><Box p={[0.15, -0.01, 0]} s={[0.03, 0.05, 0.02]} m={woodM('#C8A878')} />
        </group>; })}
      </group>)}
      {/* the work tables: stacks being counted and bundled */}
      {[[-2.4, -2.6], [2.4, -2.4]].map(([a, b], i) => <group key={i} position={x(a, 0, b)}>
        <Box p={[0, 0.8, 0]} s={[1.4, 0.06, 0.7]} m={woodM('#6A5A42')} />
        {[[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]].map(([c, d], k) => <Box key={k} p={[c, 0.4, d]} s={[0.06, 0.8, 0.06]} m={woodM('#5A4A34')} />)}
        {[[-0.4, 0], [-0.15, 0.1], [0.15, -0.05], [0.4, 0.08]].map(([c, d], k) => <BundleStack key={k} p={[c, 0.83, d]} n={2 + ((k + i) % 3)} r={k * 0.3} />)}
      </group>)}
      {/* caged work bulbs */}
      {[[-1.6, -1.0], [1.4, -1.6], [0, 1.0]].map(([a, b], i) => <Bulb key={i} p={x(a, 3.1, b)} drop={0.55} cam={cam} on={1} />)}
      {/* v2: pipes along the stone, reams of paper, ink tins, a shelf of tins on the right wall */}
      <Pipe a={x(0, 2.75, -3.4)} len={7.6} dir="x" /><Pipe a={x(0, 2.55, -3.4)} len={7.6} dir="x" r={0.02} col="#6A4A3A" />
      <Pipe a={x(-3.4, 2.9, -0.5)} len={8.6} dir="z" />
      <Reams p={x(-1.5, 0, -3.1)} n={5} ry={0.2} /><Reams p={x(-1.15, 0, -3.15)} n={3} ry={-0.1} /><Reams p={x(3.05, 0, -0.5)} n={4} ry={0.4} /><Reams p={x(-3.0, 0.7, 0.8)} n={3} ry={0.3} />
      <Tin p={x(1.15, 0, -3.2)} /><Tin p={x(1.33, 0, -3.15)} col="#5A2A1A" /><Tin p={x(0.95, 0, -3.25)} col="#3A3A2A" r={0.12} h={0.3} />
      <group position={x(3.33, 1.55, -1.8)}>
        <Box p={[0, 0, 0]} s={[0.26, 0.03, 1.4]} m={woodM('#6A5A42')} />
        {[-0.5, -0.25, 0.05, 0.3, 0.52].map((z, i) => <Tin key={i} p={[0, 0.015, z]} col={['#2A2A30', '#5A2A1A', '#2A3A4A'][i % 3]} r={0.06} h={0.1 + 0.03 * (i % 2)} />)}
      </group>
      {/* crates of finished notes by the wall */}
      {[[-3.0, 0.8], [-3.0, 1.8], [3.0, 1.2]].map(([a, b], i) => <Box key={i} p={x(a, 0.35, b)} s={[0.8, 0.7, 0.7]} m={woodM('#7A5E3A')} r={[0, 0.1 * i, 0]} />)}
    </group>
  );
};
export const workshopFx = (): Fx[] => [
  { pos: K_(WORKSHOP, -1.6, 2.5, -1.0), col: '#FFE8B8', i: 8, rim: 0.8, shadow: true, cardCol: '#FFECC0' },
  { pos: K_(WORKSHOP, 1.4, 2.5, -1.6), col: '#FFE8B8', i: 6, rim: 0.8, cardCol: '#FFECC0' },
  { pos: K_(WORKSHOP, 1.8, 2.4, -3.0), col: '#B8C8D8', i: 3, rim: 1.0, cardCol: '#C8D4E0' },
  { pos: K_(WORKSHOP, 0, 2.5, 1.0), col: '#FFE8B8', i: 5, rim: 0.4, cardCol: '#FFECC0' },
];

// ---------------------------------------------------------------------------------------------- corridor
// a long embassy corridor at night: portraits, doors, tall moonlit windows, sconces (off for the watchman, who has his lantern)
const CORR_Z = -1.6;
export const Corridor: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const x = (a: number, y: number, z: number) => K_(CORRIDOR, a, y, z);
  const watch = palIdOf(t) === 'watch';
  return (
    <group>
      <Box p={x(0, -0.05, 0)} s={[20, 0.1, 5]} m={floorM('#7A5636', [8, 3])} />
      <Box p={x(0, 0.004, -0.4)} s={[20, 0.006, 1.2]} m={tm('runner', ct('runner', 512, 128, (g) => { g.fillStyle = '#5A1A1E'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#C89A4A'; g.fillRect(0, 10, 512, 8); g.fillRect(0, 110, 512, 8); for (let i = 0; i < 512; i += 64) { g.beginPath(); g.moveTo(i + 32, 34); g.lineTo(i + 52, 64); g.lineTo(i + 32, 94); g.lineTo(i + 12, 64); g.fill(); } }), { rough: 0.95, rep: [8, 1], bump: 0.6 })} />
      {/* v2: deep green damask with a gold motif, a dado rail, a cornice, red curtains at every window, plants */}
      <Box p={x(0, 1.7, CORR_Z - 0.05)} s={[20, 3.4, 0.1]} m={wallpaperM('#3E5A4A', '#B8944A', 'damask', [20, 3])} />
      <Rail a={x(0, 1.01, CORR_Z + 0.03)} len={20} dir="x" face={1} />
      <Cornice a={x(0, 3.35, CORR_Z)} len={20} dir="x" face={1} />
      {[-8, -4, 0, 4, 8].map((a) => <Curtains key={'cu' + a} p={x(a, 1.9, CORR_Z)} w={1.0} h={2.0} col="#7A1E22" cw={0.22} />)}
      {[-5.0, 2.85, 7.0].map((a, i) => <Plant key={'pl' + a} p={x(a, 0, CORR_Z + 0.3)} s={1.1} seed={40 + i} pot="#8A5A3A" />)}
      <Box p={x(0, 0.5, CORR_Z + 0.01)} s={[20, 1.0, 0.04]} m={panelM()} />
      <Box p={x(0, 3.4, 0)} s={[20, 0.1, 5]} m={plaster('#C8B898')} />
      <Box p={x(0, 1.7, 2.6)} s={[20, 3.4, 0.1]} m={plaster('#9A8A6A')} />
      {/* along the wall: windows, doors and portraits in turn */}
      {[-8, -4, 0, 4, 8].map((a) => <Window key={'w' + a} p={x(a, 1.9, CORR_Z)} ry={0} w={1.0} h={2.0} col="#1A2450" lights frame="#E0D8C8" />)}
      {[-6, 2, 6].map((a) => <group key={'d' + a} position={x(a, 0, CORR_Z + 0.02)}>
        <Box p={[0, 1.1, 0]} s={[1.0, 2.2, 0.05]} m={woodM('#4A2A18')} />
        {[-0.52, 0.52].map((b) => <Box key={b} p={[b, 1.15, 0.03]} s={[0.08, 2.35, 0.08]} m={woodM('#3A2214')} />)}
        <Cyl p={[0.38, 1.05, 0.05]} r0={0.025} h={0.04} m={brassM()} rot={[PI / 2, 0, 0]} />
      </group>)}
      {[[-2, 'small1'], [-10, 'small3'], [10, 'small1']].map(([a, k]) => <Painting key={'p' + a} p={x(a as number, 1.85, CORR_Z + 0.04)} k={k as string} w={0.7} />)}
      {[-7, -3, 1, 5, 9].map((a) => <Sconce key={'s' + a} p={x(a, 1.9, CORR_Z + 0.02)} ry={0} cam={cam} on={watch ? 0 : 1} />)}
      {/* a console table with a vase */}
      <group position={x(-1.0, 0, CORR_Z + 0.25)}>
        <Box p={[0, 0.8, 0]} s={[0.9, 0.04, 0.35]} m={woodM('#4A2A18')} />
        {[-0.4, 0.4].map((a) => <Box key={a} p={[a, 0.4, 0]} s={[0.04, 0.8, 0.3]} m={woodM('#3A2214')} />)}
        <Cyl p={[0.1, 0.95, 0]} r0={0.07} r1={0.05} h={0.26} m={tm('vase', null, { color: '#2A4A6A', rough: 0.2 })} />
      </group>
    </group>
  );
};
export const corridorFx = (t: number, lantern: V3 | null): Fx[] => {
  const watch = palIdOf(t) === 'watch';
  if (watch) return [
    { pos: lantern ? [lantern[0] - 0.25, lantern[1] + 0.5, lantern[2] + 0.45] : K_(CORRIDOR, -0.2, 1.4, 0.6), col: '#FFC070', i: 2.2, cardI: 1.6, rim: 0.7, shadow: true, cardCol: '#FFC880' },
    { pos: K_(CORRIDOR, 0, 1.9, CORR_Z + 0.6), col: '#4A5AA8', i: 3, rim: 1.0, cardCol: '#6A7AD0' },
    { pos: K_(CORRIDOR, -4, 1.9, CORR_Z + 0.6), col: '#4A5AA8', i: 2, rim: 0.8, cardCol: '#6A7AD0' },
  ];
  const c = clamp((t - cutOf(12)) / Math.max(0.1, cutOf(13) - cutOf(12)));
  const ax = -3 + 4.8 * c;
  return [
    { pos: K_(CORRIDOR, ax, 2.0, CORR_Z + 0.5), col: '#FFC880', i: 6, rim: 0.9, shadow: true, cardCol: '#FFD090' },
    { pos: K_(CORRIDOR, ax + 2, 1.9, CORR_Z + 0.6), col: '#5A6AB8', i: 3, rim: 1.0, cardCol: '#7A8AD8' },
    { pos: K_(CORRIDOR, ax - 2, 2.0, CORR_Z + 0.5), col: '#FFC880', i: 3, rim: 0.6, cardCol: '#FFD090' },
  ];
};
void prog;
