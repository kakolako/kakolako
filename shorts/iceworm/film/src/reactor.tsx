// The PM-2A reactor trench (references: US Army Nuclear Power Program photos of the PM-2A at Camp Century, 1960-64; Alco
// Products' portable plant: the pressure vessel in a water-filled shield tank sunk in the trench floor, the control room
// with its grey console, meters, chart recorders and lamp rows; the plant was taken apart and hauled out in 1964).
//   S6  the shield tank, pipes and the catwalk; the technician at his console, the meters live
//   S18 the reactor vessel goes up on the gantry hook, a red beacon turning; the room going dark behind it
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, RX, VESSEL, PANEL, palIdOf, shotNo, clamp, cutOf, camAt, smooth } from './cues';
import { Actor } from './cast';
import type { Fx } from './fx';
import { tm } from './tex3';
import { ct, boardTex } from './tex2';
import { firnM, corrM, paintM, steelM, blackM, cableM, Box, Cyl, Glow, Flakes, archBandGeo } from './icekit';

const CX = (RX.x0 + RX.x1) / 2;
const TUBES: V3[] = Array.from({ length: 6 }, (_, i) => [CX + (i % 2 ? 1.6 : -1.6), RX.wallH + 2.6, 3 - i * 3.6] as V3);
const BEACON: V3 = [RX.x1 - 0.25, 3.0, -7.0];
const TANK_R = 1.45, TANK_H = 2.5;
// how far the vessel has come up out of its tank (S18)
const liftAt = (t: number) => (shotNo(t) === 18 ? smooth(clamp((t - cutOf(18) - 0.1) / (T.walk + 0.2 - cutOf(18)))) : 0);

export const reactorFx = (t: number): Fx[] => {
  const out = palIdOf(t) === 'reactorOut', c = camAt(t);
  const near = [...TUBES].sort((a, b) => Math.hypot(a[0] - c.l[0], a[2] - c.l[2]) - Math.hypot(b[0] - c.l[0], b[2] - c.l[2]));
  const fx: Fx[] = [];
  if (out) {
    const a = t * 5.2;   // the beacon's turning lamp sweeps the room
    fx.push({ pos: [BEACON[0] - 0.3 + 0.2 * Math.cos(a), BEACON[1], BEACON[2] + 0.2 * Math.sin(a)], col: '#FF3A2A', i: 4 * (0.55 + 0.45 * Math.max(0, Math.cos(a))), rim: 3, cardCol: '#FF8070' });
    fx.push({ pos: [VESSEL[0], 6.6, VESSEL[2]], col: '#D8E4FF', i: 10, rim: 2, shadow: true });
    fx.push({ pos: [CX + 1.6, 4.0, 0], col: '#6A78E8', i: 1.2 });
  } else {
    for (const p of near.slice(0, 2)) fx.push({ pos: [p[0], p[1] - 0.15, p[2]], col: '#E4F0FF', i: 7, rim: 2, shadow: fx.length === 0, cardCol: '#F0F6FF' });
    fx.push({ pos: [PANEL.x - 0.4, 1.35, (PANEL.z0 + PANEL.z1) / 2], col: '#FFB050', i: 1.6, rim: 3, cardCol: '#FFD8A0' });   // the console's lamps
    fx.push({ pos: [VESSEL[0], TANK_H + 0.3, VESSEL[2]], col: '#4AA0FF', i: 2.5 });   // the shield water's blue
  }
  return fx.slice(0, 4);
};

// ---------------------------------------------------------------- textures
const trefoilTex = (big = false) => ct('trefoil' + big, 256, big ? 320 : 256, (g) => {
  g.fillStyle = '#F2C81E'; g.fillRect(0, 0, 256, big ? 320 : 256); g.strokeStyle = '#1A1A1A'; g.lineWidth = 8; g.strokeRect(6, 6, 244, (big ? 320 : 256) - 12);
  g.fillStyle = '#7A1E8A'; const cx = 128, cy = 118;
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * (2 * Math.PI / 3); g.beginPath(); g.moveTo(cx + Math.cos(a - 0.52) * 26, cy + Math.sin(a - 0.52) * 26); g.arc(cx, cy, 92, a - 0.52, a + 0.52); g.arc(cx, cy, 26, a + 0.52, a - 0.52, true); g.fill(); }
  g.beginPath(); g.arc(cx, cy, 18, 0, 7); g.fill();
  if (big) { g.fillStyle = '#1A1A1A'; g.font = '900 34px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText('RADIATION', 128, 262); g.font = '800 24px "Open Sans", Arial'; g.fillText('AREA', 128, 294); }
});
// the console face: meters, a strip chart, rows of lamps, switches (k = 0..1 lamp phase so it lives)
const consoleTex = (k: number) => ct('console' + k, 1024, 512, (g, r) => {
  g.fillStyle = '#8A948C'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,50,40' : '220,230,220'},0.08)`; g.fillRect(r() * 1024, r() * 512, 2, 2); }
  g.strokeStyle = '#4A544C'; g.lineWidth = 4; for (let x = 0; x < 1024; x += 256) g.strokeRect(x + 4, 4, 248, 504);
  for (let i = 0; i < 8; i++) { const x = 70 + (i % 4) * 120, y = 90 + Math.floor(i / 4) * 150;
    g.fillStyle = '#1A1A1A'; g.fillRect(x - 52, y - 52, 104, 104); g.fillStyle = '#F4EEDC'; g.beginPath(); g.arc(x, y + 20, 56, Math.PI * 1.15, Math.PI * 1.85); g.lineTo(x, y + 20); g.fill();
    g.strokeStyle = '#1A1A1A'; g.lineWidth = 2; for (let q = 0; q <= 10; q++) { const a = Math.PI * (1.15 + 0.07 * q); g.beginPath(); g.moveTo(x + Math.cos(a) * 44, y + 20 + Math.sin(a) * 44); g.lineTo(x + Math.cos(a) * 52, y + 20 + Math.sin(a) * 52); g.stroke(); }
    const a = Math.PI * (1.3 + 0.4 * ((i * 0.37 + k * 0.08) % 1)); g.strokeStyle = '#C8262E'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y + 20); g.lineTo(x + Math.cos(a) * 48, y + 20 + Math.sin(a) * 48); g.stroke(); }
  // the strip-chart recorder
  g.fillStyle = '#1A1A1A'; g.fillRect(560, 40, 200, 220); g.fillStyle = '#F4F0E4'; g.fillRect(572, 52, 176, 196);
  g.strokeStyle = 'rgba(40,120,60,0.4)'; g.lineWidth = 1; for (let x = 572; x < 748; x += 16) { g.beginPath(); g.moveTo(x, 52); g.lineTo(x, 248); g.stroke(); }
  g.strokeStyle = '#2A3AA8'; g.lineWidth = 3; g.beginPath(); for (let y = 52; y < 248; y += 4) g.lineTo(640 + 30 * Math.sin(y * 0.07 + k * 4) + 10 * Math.sin(y * 0.23), y); g.stroke();
  // lamp rows
  const cols = ['#3AE86A', '#FFB030', '#FF3A2A', '#F4F0E4'];
  for (let i = 0; i < 24; i++) { const x = 800 + (i % 6) * 34, y = 70 + Math.floor(i / 6) * 46, on = ((i * 7 + Math.floor(k * 6)) % 5) !== 0; g.fillStyle = '#1A1A1A'; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.fillStyle = on ? cols[i % 4] : '#3A3A36'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); }
  // switches along the bottom
  for (let i = 0; i < 14; i++) { const x = 60 + i * 66; g.fillStyle = '#2A2A2A'; g.fillRect(x - 16, 400, 32, 60); g.fillStyle = '#D8D4C8'; g.fillRect(x - 5, i % 3 ? 384 : 440, 10, 26); g.fillStyle = '#F4F0E4'; g.fillRect(x - 24, 470, 48, 14); }
  g.fillStyle = '#1A1A1A'; g.font = '800 26px "Courier New", monospace'; g.fillText('PM-2A  REACTOR CONTROL', 60, 360);
});
const plateTex = () => boardTex('pm2a', [{ t: 'PM-2A', size: 96, y: 92, col: '#1A1A1A' }, { t: '1500 kW  ·  ALCO', size: 40, y: 160, col: '#2A2A2A' }], { w: 512, h: 200, bg: '#D8D0B8' });

// ---------------------------------------------------------------- pieces
const Railing: React.FC<{ a: V3; b: V3; h?: number; m: THREE.Material }> = ({ a, b, h = 1.0, m }) => {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), ang = Math.atan2(b[0] - a[0], b[2] - a[2]), n = Math.max(2, Math.round(L / 1.1));
  const mid: V3 = [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2];
  return (
    <group>
      {[h, h * 0.5].map((y) => <mesh key={y} material={m} position={[mid[0], mid[1] + y, mid[2]]} rotation={[0, ang, 0]} castShadow><boxGeometry args={[0.04, 0.04, L]} /></mesh>)}
      {Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return <Box key={i} p={[a[0] + (b[0] - a[0]) * u, a[1] + h / 2, a[2] + (b[2] - a[2]) * u]} s={[0.04, h, 0.04]} m={m} />; })}
    </group>
  );
};
const Pipe: React.FC<{ pts: V3[]; r: number; m: THREE.Material }> = ({ pts, r, m }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.05), pts.length * 12, r, 12, false), [pts, r]);
  return <mesh geometry={geo} material={m} castShadow receiveShadow />;
};
const PIPES: V3[][] = [
  [[VESSEL[0] + 1.2, 1.6, VESSEL[2] + 0.6], [VESSEL[0] + 2.2, 1.6, VESSEL[2] + 1.6], [RX.x1 - 0.5, 1.6, VESSEL[2] + 2.0], [RX.x1 - 0.5, 1.6, -16]],
  [[VESSEL[0] + 1.3, 0.9, VESSEL[2] - 0.4], [VESSEL[0] + 2.4, 0.9, VESSEL[2] - 1.2], [RX.x1 - 0.7, 0.9, -11], [RX.x1 - 0.7, 0.9, -16]],
  [[VESSEL[0] - 1.3, 2.2, VESSEL[2]], [RX.x0 + 0.4, 2.2, VESSEL[2]], [RX.x0 + 0.4, 2.2, 4]],
];
// the reactor vessel itself: a tall steel can with a domed head, its bolted flange, control-rod drives on top
const Vessel: React.FC<{ y: number; t: number }> = ({ y }) => {
  const st = tm('vesselSteel', null, { color: '#B8BCC4', rough: 0.28, metal: 0.9 }), dk = tm('vesselDark', null, { color: '#4A4E56', rough: 0.4, metal: 0.7 });
  return (
    <group position={[VESSEL[0], y, VESSEL[2]]}>
      <Cyl p={[0, 1.1, 0]} r0={0.72} h={2.2} m={st} seg={40} />
      <mesh material={st} position={[0, 2.2, 0]} castShadow><sphereGeometry args={[0.72, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Cyl p={[0, 2.18, 0]} r0={0.84} h={0.14} m={dk} seg={40} />
      {Array.from({ length: 24 }, (_, i) => <Cyl key={i} p={[Math.cos(i * 0.2618) * 0.79, 2.28, Math.sin(i * 0.2618) * 0.79]} r0={0.028} h={0.08} m={dk} seg={6} />)}
      {Array.from({ length: 7 }, (_, i) => { const a = i * 0.9, rr = i ? 0.32 : 0; return <Cyl key={i} p={[Math.cos(a) * rr, 2.75, Math.sin(a) * rr]} r0={0.06} h={0.7} m={dk} seg={12} />; })}
      {[-0.3, 0.3].map((x) => <group key={x}><Box p={[x, 3.25, 0]} s={[0.1, 0.3, 0.1]} m={tm('hookYellow', null, { color: '#E8B820', rough: 0.4, metal: 0.4 })} /></group>)}
      <Box p={[0, 3.42, 0]} s={[0.8, 0.1, 0.12]} m={tm('hookYellow', null, { color: '#E8B820', rough: 0.4, metal: 0.4 })} />
      <mesh position={[0, 1.2, 0.73]}><planeGeometry args={[0.5, 0.6]} /><meshStandardMaterial map={trefoilTex(true)} roughness={0.5} /></mesh>
    </group>
  );
};

export const Reactor: React.FC<{ t: number; cam: V3; actors?: Actor[] }> = ({ t, cam }) => {
  const out = palIdOf(t) === 'reactorOut', lift = liftAt(t), vy = 0.25 + lift * 4.2;
  const k1 = (Math.floor(t * 2) % 8) / 8, k2 = (Math.floor(t * 3) % 12) / 12;
  const wallM = firnM(3, 1), gry = paintM('#7A847A', 1, 1, 0.3), yel = tm('rxYellow', null, { color: '#E8B820', rough: 0.45, metal: 0.4 }), grate = tm('grate', ct('grate', 256, 256, (g) => { g.fillStyle = '#2A2C2E'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8A8E92'; for (let i = 0; i < 16; i++) { g.fillRect(i * 16, 0, 5, 256); g.fillRect(0, i * 16, 256, 3); } }, { repeat: [1, 1] }), { rough: 0.4, metal: 0.8, rep: [6, 2], bump: 1 });
  const L = RX.z0 - RX.z1, zc = (RX.z0 + RX.z1) / 2;
  const roof = useMemo(() => archBandGeo(CX, RX.wallH, RX.r, RX.z0, RX.z1, RX.r, 48, 0.5), []);
  const hookX = VESSEL[0], hookY = vy + 3.5;
  return (
    <group>
      {/* the floor: painted concrete pad, polished by boots, the trench's firn walls, the corrugated arch */}
      <mesh material={tm('reactFloor', ct('rxFloor', 512, 512, (g, r) => { g.fillStyle = '#6A7068'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,34,30' : '200,206,198'},0.1)`; g.fillRect(r() * 512, r() * 512, 3, 3); } g.strokeStyle = 'rgba(20,20,20,0.4)'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); }), { rough: 0.32, rep: [4, 10], bump: 0.3 })} rotation={[-Math.PI / 2, 0, 0]} position={[CX, 0, zc]} receiveShadow><planeGeometry args={[RX.x1 - RX.x0, L]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} material={tm('hazard', ct('hazard', 512, 64, (g) => { for (let i = -2; i < 20; i++) { g.fillStyle = i % 2 ? '#1A1A1A' : '#E8B820'; g.beginPath(); g.moveTo(i * 32, 64); g.lineTo(i * 32 + 32, 64); g.lineTo(i * 32 + 64, 0); g.lineTo(i * 32 + 32, 0); g.fill(); } }), { rough: 0.5, rep: [8, 1] })} position={[VESSEL[0] + k * 2.0, 0.003, VESSEL[2]]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow><planeGeometry args={[4.4, 0.16]} /></mesh>)}
      <mesh material={wallM} position={[RX.x0, RX.wallH / 2, zc]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[L, RX.wallH, 20, 4]} /></mesh>
      <mesh material={wallM} position={[RX.x1, RX.wallH / 2, zc]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[L, RX.wallH, 20, 4]} /></mesh>
      <mesh geometry={roof} material={corrM(1, 1)} receiveShadow />
      <mesh material={wallM} position={[CX, 4, RX.z1]} receiveShadow><planeGeometry args={[RX.x1 - RX.x0, 8]} /></mesh>
      <mesh material={wallM} position={[CX, 4, RX.z0]} rotation={[0, Math.PI, 0]} receiveShadow><planeGeometry args={[RX.x1 - RX.x0, 8]} /></mesh>
      {/* steel ribs of the arch */}
      {Array.from({ length: 11 }, (_, i) => { const z = RX.z0 - 0.3 - i * 2; return <mesh key={i} material={steelM()} position={[CX, RX.wallH, z]} rotation={[0, 0, 0]}><torusGeometry args={[RX.r - 0.05, 0.06, 6, 40, Math.PI]} /></mesh>; })}
      {/* fluorescent tube fittings hung from the arch */}
      {TUBES.map((p, i) => <group key={i} position={p}>
        <Box p={[0, 0.06, 0]} s={[0.18, 0.08, 1.3]} m={paintM('#D8D8D0', 1, 1, 0.2)} />
        {[-0.04, 0.04].map((x) => <mesh key={x} position={[x, -0.01, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.016, 0.016, 1.22, 8]} /><meshStandardMaterial color="#F4FAFF" emissive="#E8F2FF" emissiveIntensity={out ? 0.3 : 5} toneMapped={false} /></mesh>)}
        {!out && <Glow p={[0, -0.05, 0]} s={1.6} col="#D8E8FF" o={0.35} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />}
        <mesh material={cableM()} position={[0, 0.6, 0]}><cylinderGeometry args={[0.006, 0.006, 1.1, 4]} /></mesh>
      </group>)}
      {/* the shield tank: a big steel drum sunk in the floor, open water at the top, a catwalk ring and its railing */}
      <group position={[VESSEL[0], 0, VESSEL[2]]}>
        <Cyl p={[0, TANK_H / 2, 0]} r0={TANK_R} h={TANK_H} m={gry} seg={48} />
        {[0.5, 1.3, 2.1].map((y) => <mesh key={y} material={steelM()} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[TANK_R + 0.01, 0.03, 6, 48]} /></mesh>)}
        <mesh position={[0, TANK_H - 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[TANK_R - 0.06, 48]} /><meshStandardMaterial color="#1A5A9A" emissive="#2A80E0" emissiveIntensity={out ? 0.15 : 0.9} roughness={0.05} metalness={0.2} /></mesh>
        <mesh material={grate} position={[0, TANK_H, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[TANK_R - 0.02, TANK_R + 0.75, 48, 1]} /></mesh>
        {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <Box key={i} p={[Math.cos(a) * (TANK_R + 0.72), TANK_H + 0.5, Math.sin(a) * (TANK_R + 0.72)]} s={[0.04, 1.0, 0.04]} m={yel} />; })}
        {[0.5, 1.0].map((y) => <mesh key={y} material={yel} position={[0, TANK_H + y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[TANK_R + 0.72, 0.022, 6, 48]} /></mesh>)}
        {Array.from({ length: 4 }, (_, i) => { const a = (i / 4) * Math.PI * 2 + 0.4; return <Box key={i} p={[Math.cos(a) * (TANK_R + 0.6), TANK_H / 2, Math.sin(a) * (TANK_R + 0.6)]} s={[0.1, TANK_H, 0.1]} m={steelM()} />; })}
        {/* a ladder up to the catwalk, the trefoil signs, the maker's plate */}
        <group position={[TANK_R + 0.8, 0, 0.6]}>{[-0.22, 0.22].map((z) => <Box key={z} p={[0, TANK_H / 2, z]} s={[0.05, TANK_H, 0.05]} m={yel} />)}{Array.from({ length: 8 }, (_, i) => <Box key={i} p={[0, 0.3 + i * 0.3, 0]} s={[0.04, 0.04, 0.44]} m={yel} />)}</group>
        {[0.9, -0.9].map((a) => <mesh key={a} position={[Math.sin(a) * (TANK_R + 0.01), 1.55, Math.cos(a) * (TANK_R + 0.01)]} rotation={[0, a, 0]}><planeGeometry args={[0.42, 0.52]} /><meshStandardMaterial map={trefoilTex(true)} roughness={0.5} /></mesh>)}
        <mesh position={[Math.sin(0.25) * (TANK_R + 0.01), 0.75, Math.cos(0.25) * (TANK_R + 0.01)]} rotation={[0, 0.25, 0]}><planeGeometry args={[0.7, 0.28]} /><meshStandardMaterial map={plateTex()} roughness={0.5} /></mesh>
      </group>
      <Vessel y={vy} t={t} />
      {PIPES.map((p, i) => <Pipe key={i} pts={p} r={i === 2 ? 0.08 : 0.12} m={i === 1 ? paintM('#3A6A9A', 1, 1, 0.5) : paintM('#9A9A8A', 1, 1, 0.5)} />)}
      {/* the gantry crane: two runway beams on the walls, the bridge, the trolley, the hook block and its cables */}
      {[RX.x0 + 0.25, RX.x1 - 0.25].map((x) => <Box key={x} p={[x, 6.2, zc]} s={[0.25, 0.35, L]} m={yel} />)}
      <Box p={[CX, 6.45, VESSEL[2]]} s={[RX.x1 - RX.x0 - 0.3, 0.4, 0.45]} m={yel} />
      <Box p={[hookX, 6.15, VESSEL[2]]} s={[0.7, 0.35, 0.7]} m={paintM('#3A3A36', 1, 1, 0.5)} />
      {[-0.12, 0.12].map((x) => <mesh key={x} material={cableM()} position={[hookX + x, (6.0 + hookY + 0.35) / 2, VESSEL[2]]}><cylinderGeometry args={[0.015, 0.015, 6.0 - hookY - 0.35, 6]} /></mesh>)}
      <Box p={[hookX, hookY + 0.2, VESSEL[2]]} s={[0.4, 0.3, 0.22]} m={yel} />
      {/* the control console along the far wall and its operator's chair */}
      <group position={[PANEL.x, 0, (PANEL.z0 + PANEL.z1) / 2]}>
        <Box p={[0.15, 0.4, 0]} s={[0.6, 0.8, PANEL.z0 - PANEL.z1]} m={paintM('#8A948C', 1, 1, 0.3)} />
        <mesh position={[-0.16, 0.95, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[PANEL.z0 - PANEL.z1, 0.3]} /><meshStandardMaterial map={consoleTex(k1)} emissiveMap={consoleTex(k1)} emissive="#FFFFFF" emissiveIntensity={out ? 0.02 : 0.25} roughness={0.5} /></mesh>
        <Box p={[0.3, 1.55, 0]} s={[0.3, 1.5, PANEL.z0 - PANEL.z1]} m={paintM('#8A948C', 1, 1, 0.3)} />
        <mesh position={[0.14, 1.55, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[PANEL.z0 - PANEL.z1 - 0.1, 1.4]} /><meshStandardMaterial map={consoleTex(k2)} emissiveMap={consoleTex(k2)} emissive="#FFFFFF" emissiveIntensity={out ? 0.03 : 0.4} roughness={0.45} /></mesh>
        <Box p={[0.12, 2.33, 0]} s={[0.4, 0.06, PANEL.z0 - PANEL.z1 + 0.05]} m={paintM('#6A746C', 1, 1, 0.3)} />
      </group>
      {/* clutter: a rolling cart with a Geiger counter, a clipboard, drums, cable reels, a dosimeter board */}
      <Box p={[RX.x1 - 1.0, 0.45, 2.4]} s={[0.8, 0.04, 0.5]} m={steelM()} />
      {[[-0.35, -0.2], [0.35, -0.2], [-0.35, 0.2], [0.35, 0.2]].map(([x, z], i) => <Box key={i} p={[RX.x1 - 1.0 + x, 0.22, 2.4 + z]} s={[0.03, 0.45, 0.03]} m={steelM()} />)}
      <Box p={[RX.x1 - 1.1, 0.55, 2.4]} s={[0.26, 0.16, 0.14]} m={tm('geiger', null, { color: '#C8A030', rough: 0.4, metal: 0.4 })} />
      <mesh position={[RX.x0 + 0.02, 1.6, 1.0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.55, 0.7]} /><meshStandardMaterial map={trefoilTex(true)} roughness={0.5} /></mesh>
      <mesh position={[RX.x0 + 0.02, 1.5, -2.2]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.0, 0.7]} /><meshStandardMaterial map={ct('dosiBoard', 512, 360, (g) => { g.fillStyle = '#6A5034'; g.fillRect(0, 0, 512, 360); for (let i = 0; i < 18; i++) { const x = 30 + (i % 6) * 78, y = 40 + Math.floor(i / 6) * 100; g.fillStyle = '#F2EEDC'; g.fillRect(x, y, 56, 70); g.fillStyle = '#2A2A2A'; g.fillRect(x + 22, y - 14, 12, 40); } })} roughness={0.7} /></mesh>
      {out && <Box p={[BEACON[0] + 0.1, BEACON[1] - 0.12, BEACON[2]]} s={[0.12, 0.08, 0.12]} m={blackM()} />}
      {out && <group position={BEACON}><mesh><sphereGeometry args={[0.09, 14, 10]} /><meshStandardMaterial color="#FF4030" emissive="#FF2A1A" emissiveIntensity={3 + 4 * Math.max(0, Math.cos(t * 5.2))} toneMapped={false} transparent opacity={0.9} /></mesh>
        <Glow p={[0, 0, 0]} s={1.2} col="#FF3A2A" o={0.25 + 0.4 * Math.max(0, Math.cos(t * 5.2))} cam={[cam[0] - BEACON[0], cam[1] - BEACON[1], cam[2] - BEACON[2]]} /></group>}
      {/* the shield water drips off the vessel as it comes up; the air glitters with frost */}
      {out && lift > 0.1 && <Flakes c={[VESSEL[0], vy + 0.6, VESSEL[2]]} r={[0.7, 0.6, 0.7]} n={40} t={t} cam={cam} fall={2.4} s={0.02} o={0.7} col="#BFE0FF" />}
      <Flakes c={[CX, 3.2, -4]} r={[3.5, 2.5, 6]} n={60} t={t} cam={cam} fall={0.15} s={0.012} o={0.45} />
    </group>
  );
};
