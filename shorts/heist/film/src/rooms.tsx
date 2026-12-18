// Four interiors (references in PRODUCTION_BRIEF.md):
//   office  the rented office upstairs, 2003: a teak desk with a green leather pad, a brass desk lamp, a velvet tray of
//           stones beside folded diamond papers ("briefkes"), tweezers and a carat scale, a beige CRT computer, a filing
//           cabinet, venetian blinds on the night street (S5, S6, S24)
//   lobby   the diamond centre's lobby: polished stone floor, the guard's desk with CCTV monitors, three stainless tripod
//           turnstiles, lift doors and the building's lettering (S7, S25)
//   lab     the police lab: an evidence table under a lamp, receipts in a row, VHS tapes, envelopes, a brown evidence bag,
//           the sandwich in a sealed bag with a red label, a corkboard of photos and string (S22, S23)
//   cell    a prison cell: painted block walls, a steel bunk, a high barred window with moonlight, a sliding barred gate
import React from 'react';
import * as THREE from 'three';
import { V3, T, OFFICE, LOBBY, LAB, CELL, GDESK, TURN, shotNo, clamp, rnd, sprog, cutOf } from './cues';
import type { Fx } from './fx';
import { tm } from './tex3';
import { ct } from './tex2';
import { Box, Cyl, Glow } from './icekit';
import { nightViewTex, calendarTex } from './texkit';
import { binBagM } from './car';
import { Sandwich } from './woods';

const PI = Math.PI;
const sh = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
const wallTex = (base: string, kind: 'paper' | 'paint' | 'block') => ct('rWall' + base + kind, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  if (kind === 'paper') { for (let x = 0; x < 1024; x += 96) { g.fillStyle = sh(base, 0.92); g.fillRect(x, 0, 36, 1024); } for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(40,30,20,${r() * 0.06})`; g.fillRect(r() * 1024, r() * 1024, 2, 2); } }
  if (kind === 'paint') { for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.05})`; g.fillRect(r() * 1024, r() * 1024, 3, 3); } }
  if (kind === 'block') {
    for (let y = 0; y < 1024; y += 64) for (let x = (y / 64) % 2 ? -64 : 0; x < 1024; x += 128) { g.fillStyle = sh(base, 0.9 + r() * 0.15); g.fillRect(x + 3, y + 3, 122, 58); }
    g.fillStyle = 'rgba(30,30,40,0.35)'; for (let k = 0; k < 4; k++) { const x = 140 + k * 160, y = 640; for (let j = 0; j < 4; j++) g.fillRect(x + j * 14, y, 4, 60); g.fillRect(x - 4, y + 28, 60, 4); }   // tally scratches
  }
});
const Room: React.FC<{ o: V3; w: number; d: number; h: number; wall: THREE.Material; floor: THREE.Material; ceil?: string; skirt?: string }> = ({ o, w, d, h, wall, floor, ceil = '#D8D4CA', skirt }) => (
  <group>
    <mesh position={[o[0], 0, o[2]]} rotation={[-PI / 2, 0, 0]} material={floor} receiveShadow><planeGeometry args={[w, d]} /></mesh>
    {([[0, -d / 2, 0, w], [-w / 2, 0, PI / 2, d], [w / 2, 0, -PI / 2, d], [0, d / 2, PI, w]] as [number, number, number, number][]).map(([x, z, ry, L], i) => <group key={i}>
      <mesh position={[o[0] + x, h / 2, o[2] + z]} rotation={[0, ry, 0]} material={wall} receiveShadow><planeGeometry args={[L, h]} /></mesh>
      {skirt && <mesh position={[o[0] + x * 0.997, 0.06, o[2] + z * 0.997]} rotation={[0, ry, 0]} material={tm('rSkirt' + skirt, null, { color: skirt, rough: 0.5 })}><boxGeometry args={[L, 0.12, 0.02]} /></mesh>}
    </group>)}
    <mesh position={[o[0], h, o[2]]} rotation={[PI / 2, 0, 0]} material={tm('rCeil' + ceil, null, { color: ceil, rough: 0.9 })}><planeGeometry args={[w, d]} /></mesh>
  </group>
);
const brass = () => tm('rBrass', null, { color: '#C8A050', rough: 0.3, metal: 0.9 });
const steelT = () => tm('rSteelT', null, { color: '#D8DCE4', rough: 0.2, metal: 1 });
const barM = () => tm('rBar', null, { color: '#3A3C44', rough: 0.4, metal: 0.7 });

// ================================================================ the office upstairs
const OD: V3 = [OFFICE[0] + 0.2, 0, -0.55], TOP = 0.76;   // the desk centre
const OLAMP: V3 = [OFFICE[0] + 0.78, TOP + 0.42, -0.75];
export const officeFx = (t: number): Fx[] => {
  const L: Fx[] = [
    { pos: [OLAMP[0] - 0.12, OLAMP[1] - 0.06, OLAMP[2] + 0.1], col: '#FFC070', i: 2.0, rim: 2.2, shadow: true, cardCol: '#FFDCA8' },
    { pos: [OFFICE[0] - 1.0, 1.6, -2.0], col: '#7A88E8', i: 2.2, rim: 2.5 },   // the window: the night street
  ];
  if (shotNo(t) === 24) L.push({ pos: [OFFICE[0] - 0.6, 1.4, -1.9], col: '#4A6AFF', i: 2.2 * Math.abs(Math.sin(t * 3.2)), rim: 1.2 });   // a police car's blue light outside
  return L;
};
const pcScreen = () => ct('rPcScreen', 512, 384, (g) => { g.fillStyle = '#0E2A6A'; g.fillRect(0, 0, 512, 384); g.fillStyle = '#C8C8C8'; g.fillRect(0, 352, 512, 32); g.fillStyle = '#2A8A3A'; g.fillRect(4, 356, 70, 24); g.fillStyle = '#FFFFFF'; g.font = '800 16px Arial'; g.fillText('start', 16, 374); g.fillStyle = '#E8E4D8'; g.fillRect(70, 60, 360, 220); g.fillStyle = '#1A3A9A'; g.fillRect(70, 60, 360, 24); g.fillStyle = '#FFFFFF'; g.fillText('Stock list — 02/2003', 80, 78); g.fillStyle = '#1A1A1A'; g.font = '600 14px "Courier New", monospace'; ['RD 1.02 F VS1  4.250', 'RD 0.71 G VS2  2.900', 'PR 1.50 E VVS2 9.700', 'OV 0.55 H SI1  1.650', 'RD 2.01 D IF  38.000'].forEach((l, i) => g.fillText(l, 84, 112 + i * 30)); });
const papersTex = () => ct('rBriefke', 256, 256, (g) => { g.fillStyle = '#F6F2EA'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#C8C0B0'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 86); g.lineTo(256, 86); g.moveTo(0, 172); g.lineTo(256, 172); g.stroke(); g.fillStyle = '#1A3A8A'; g.font = 'italic 700 26px Georgia'; g.fillText('1.02 ct  F VS1', 30, 130); });
const blindsTex = () => ct('rBlinds', 256, 512, (g) => { g.clearRect(0, 0, 256, 512); for (let y = 0; y < 512; y += 22) { g.fillStyle = '#D8D4C8'; g.fillRect(0, y, 256, 12); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, y + 11, 256, 2); } g.fillStyle = '#C8C4B8'; g.fillRect(60, 0, 3, 512); g.fillRect(190, 0, 3, 512); });
export const Stones: React.FC<{ c: V3; n: number; r: number; seed: number }> = ({ c, n, r, seed }) => (
  <group>{Array.from({ length: n }, (_, k) => { const a = rnd(seed + k * 3.1) * PI * 2, d = Math.sqrt(rnd(seed + k * 1.7)) * r; return <mesh key={k} position={[c[0] + Math.cos(a) * d, c[1] + 0.006, c[2] + Math.sin(a) * d * 0.7]} rotation={[rnd(k) * 3, rnd(k * 5) * 3, 0]} scale={[1, 0.7, 1]} material={tm('rDiamond', null, { color: '#F4FAFF', rough: 0.02, metal: 0.4, emissive: '#BFE0FF', emi: 0.8, env: 3 })}><octahedronGeometry args={[0.005 + 0.004 * rnd(k * 7)]} /></mesh>; })}</group>
);
const teakM = () => tm('rTeak', ct('rTeakTex', 512, 512, (g, r) => { g.fillStyle = '#7A4A2A'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 140; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '40,20,8' : '200,140,90'},${0.06 + r() * 0.1})`; g.lineWidth = 1 + r() * 3; const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + (r() - 0.5) * 20, 340, y + (r() - 0.5) * 20, 512, y); g.stroke(); } }), { rough: 0.3, bump: 0.4 });
export const Office: React.FC<{ t: number; cam: V3 }> = ({ cam }) => {
  const O = OFFICE, teak = teakM();
  return (
    <group>
      <Room o={[O[0], 0, 0]} w={4.2} d={4.6} h={2.75} wall={tm('rOffWall', wallTex('#C8B890', 'paper'), { rough: 0.8, rep: [3, 2], bump: 0.4 })} floor={tm('rOffCarpet', ct('rCarpet', 512, 512, (g, r) => { g.fillStyle = '#4A3A4A'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,240,255'},${r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 2, 2); } }), { rough: 0.95, rep: [4, 4], bump: 0.8 })} skirt="#3A2A1E" />
      {/* the window behind the desk: the night street, a blind half down, the frame, sill and radiator */}
      <group position={[O[0] - 0.7, 1.55, -2.29]}>
        <mesh><planeGeometry args={[1.3, 1.4]} /><meshStandardMaterial map={nightViewTex('night')} emissiveMap={nightViewTex('night')} emissive="#FFFFFF" emissiveIntensity={0.9} roughness={0.2} /></mesh>
        <mesh position={[0, 0.25, 0.03]}><planeGeometry args={[1.3, 0.9]} /><meshStandardMaterial map={blindsTex()} transparent alphaTest={0.3} roughness={0.6} side={THREE.DoubleSide} /></mesh>
        {[[0, 0.72, 1.42, 0.06], [0, -0.72, 1.42, 0.06], [-0.68, 0, 0.06, 1.5], [0.68, 0, 0.06, 1.5], [0, 0, 0.04, 1.4]].map(([x, y, w, h], k) => <Box key={k} p={[x, y, 0.03]} s={[w, h, 0.07]} m={tm('rFrame', null, { color: '#E8E4DA', rough: 0.4 })} />)}
        <Box p={[0, -0.78, 0.1]} s={[1.5, 0.05, 0.22]} m={tm('rSill', null, { color: '#D8D0C0', rough: 0.5 })} />
        <Box p={[0, -0.95, 0.12]} s={[1.2, 0.3, 0.08]} m={tm('rRadiator', null, { color: '#E8E4DA', rough: 0.4, metal: 0.3 })} />
      </group>
      {/* the desk */}
      <Box p={[OD[0], TOP - 0.02, OD[2]]} s={[1.7, 0.04, 0.85]} m={teak} />
      <Box p={[OD[0], TOP / 2, OD[2] - 0.38]} s={[1.6, TOP - 0.06, 0.03]} m={teak} />
      {[-0.6, 0.6].map((x) => <group key={x}><Box p={[OD[0] + x, (TOP - 0.04) / 2, OD[2]]} s={[0.46, TOP - 0.04, 0.8]} m={teak} />{[0.15, 0.38, 0.6].map((y) => <Box key={y} p={[OD[0] + x, y, OD[2] + 0.405]} s={[0.12, 0.015, 0.015]} m={brass()} cast={false} />)}</group>)}
      <mesh position={[OD[0] - 0.05, TOP + 0.002, OD[2] + 0.05]} rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[0.9, 0.5]} /><meshStandardMaterial color="#1E4A30" roughness={0.6} /></mesh>
      {/* the velvet tray of stones, the folded papers, the tweezers, the carat scale */}
      <Box p={[OD[0] - 0.05, TOP + 0.012, OD[2] + 0.1]} s={[0.36, 0.02, 0.24]} m={tm('rVelvet', null, { color: '#0E0C14', rough: 0.95 })} />
      <Stones c={[OD[0] - 0.05, TOP + 0.022, OD[2] + 0.1]} n={36} r={0.1} seed={3} />
      {[0, 1, 2].map((k) => <mesh key={k} position={[OD[0] - 0.42 + k * 0.02, TOP + 0.004 + k * 0.004, OD[2] + 0.12 - k * 0.03]} rotation={[-PI / 2, 0, 0.3 - k * 0.2]}><planeGeometry args={[0.13, 0.09]} /><meshStandardMaterial map={papersTex()} roughness={0.7} /></mesh>)}
      <Box p={[OD[0] + 0.22, TOP + 0.006, OD[2] + 0.18]} s={[0.15, 0.006, 0.008]} r={[0, 0.4, 0]} m={steelT()} cast={false} />
      <group position={[OD[0] + 0.38, TOP, OD[2] - 0.05]}><Box p={[0, 0.02, 0]} s={[0.16, 0.04, 0.12]} m={tm('rScale', null, { color: '#2A2A2E', rough: 0.3 })} /><Cyl p={[0, 0.045, 0]} r0={0.04} h={0.008} m={steelT()} /><mesh position={[0, 0.03, 0.061]}><planeGeometry args={[0.08, 0.02]} /><meshStandardMaterial color="#8AE0A0" emissive="#40FF80" emissiveIntensity={1.5} toneMapped={false} /></mesh></group>
      {/* the brass desk lamp */}
      <group position={OLAMP}>
        <Cyl p={[0, -0.4, 0]} r0={0.08} h={0.03} m={brass()} />
        <mesh position={[0.05, -0.22, 0.04]} rotation={[0.2, 0, -0.25]} material={brass()}><cylinderGeometry args={[0.012, 0.012, 0.38, 8]} /></mesh>
        <mesh position={[-0.06, 0, 0.06]} rotation={[0.3, 0, 0.9]} material={tm('rLampShade', null, { color: '#1E4A30', rough: 0.3, metal: 0.3, side: THREE.DoubleSide })}><coneGeometry args={[0.1, 0.16, 20, 1, true]} /></mesh>
        <mesh position={[-0.1, -0.04, 0.08]}><sphereGeometry args={[0.03, 12, 8]} /><meshStandardMaterial color="#FFF0D0" emissive="#FFD090" emissiveIntensity={6} toneMapped={false} /></mesh>
        <Glow p={[-0.1, -0.06, 0.08]} s={0.55} col="#FFC070" o={0.5} cam={[cam[0] - OLAMP[0], cam[1] - OLAMP[1], cam[2] - OLAMP[2]]} />
      </group>
      {/* the beige CRT and keyboard, a phone */}
      <group position={[OD[0] - 0.62, TOP, OD[2] - 0.15]} rotation={[0, 0.35, 0]}>
        <Box p={[0, 0.2, -0.05]} s={[0.4, 0.36, 0.38]} m={tm('rBeige', null, { color: '#D8D0BC', rough: 0.5 })} />
        <mesh position={[0, 0.21, 0.145]}><planeGeometry args={[0.3, 0.23]} /><meshStandardMaterial map={pcScreen()} emissiveMap={pcScreen()} emissive="#FFFFFF" emissiveIntensity={1.1} roughness={0.15} /></mesh>
        <Box p={[0, 0.015, 0.32]} s={[0.42, 0.025, 0.15]} m={tm('rBeige', null, { color: '#D8D0BC', rough: 0.5 })} />
      </group>
      <Box p={[OD[0] + 0.62, TOP + 0.04, OD[2] + 0.22]} s={[0.2, 0.07, 0.2]} m={tm('rPhone', null, { color: '#2A2A2E', rough: 0.4 })} />
      {/* the chair, the filing cabinet, the calendar, a print, the coat stand */}
      <group position={[OD[0], 0, OD[2] - 0.75]}><Box p={[0, 0.47, 0]} s={[0.5, 0.08, 0.48]} m={tm('rChair', null, { color: '#1A1A1E', rough: 0.45 })} /><Box p={[0, 0.85, -0.22]} s={[0.48, 0.7, 0.08]} m={tm('rChair', null, { color: '#1A1A1E', rough: 0.45 })} /><Cyl p={[0, 0.24, 0]} r0={0.03} h={0.44} m={steelT()} /></group>
      <group position={[O[0] + 1.75, 0, -1.9]}><Box p={[0, 0.66, 0]} s={[0.47, 1.32, 0.6]} m={tm('rCabinet', null, { color: '#8A8E94', rough: 0.4, metal: 0.5 })} />{[0.28, 0.66, 1.04].map((y) => <Box key={y} p={[0, y, 0.305]} s={[0.16, 0.025, 0.02]} m={steelT()} cast={false} />)}<Box p={[0, 1.36, 0]} s={[0.3, 0.1, 0.25]} m={tm('rBinder', null, { color: '#8A1E2A', rough: 0.6 })} /></group>
      <mesh position={[O[0] + 0.8, 1.75, -2.29]}><planeGeometry args={[0.34, 0.48]} /><meshStandardMaterial map={calendarTex(2003, 0)} roughness={0.7} /></mesh>
      <mesh position={[O[0] - 2.09, 1.6, -0.4]} rotation={[0, PI / 2, 0]}><planeGeometry args={[0.7, 0.5]} /><meshStandardMaterial map={ct('rPrint', 256, 180, (g) => { g.fillStyle = '#3A2A1E'; g.fillRect(0, 0, 256, 180); const gr = g.createLinearGradient(0, 10, 0, 170); gr.addColorStop(0, '#E8C890'); gr.addColorStop(1, '#6A8AB8'); g.fillStyle = gr; g.fillRect(12, 12, 232, 156); g.fillStyle = '#2A3A5A'; g.fillRect(12, 120, 232, 48); g.fillStyle = '#1A1A2A'; for (let k = 0; k < 6; k++) g.fillRect(30 + k * 34, 70 - (k % 3) * 14, 20, 60 + (k % 3) * 14); })} roughness={0.5} /></mesh>
      <group position={[O[0] - 1.7, 0, -1.8]}><Cyl p={[0, 0.9, 0]} r0={0.025} h={1.8} m={tm('rStand', null, { color: '#2A1E14', rough: 0.4 })} /><mesh position={[0, 1.4, 0.05]} material={tm('rCoat', null, { color: '#2A2C34', rough: 0.85 })}><cylinderGeometry args={[0.12, 0.2, 0.8, 12]} /></mesh></group>
    </group>
  );
};

// ================================================================ the lobby
const lobbyFloor = () => tm('rLobbyFloor', ct('rMarble', 1024, 1024, (g, r) => {
  for (let y = 0; y < 1024; y += 256) for (let x = 0; x < 1024; x += 256) {
    const d = ((x + y) / 256) % 2; g.fillStyle = d ? '#2A2830' : '#C8C0B4'; g.fillRect(x, y, 256, 256);
    for (let i = 0; i < 30; i++) { g.strokeStyle = d ? 'rgba(200,190,180,0.2)' : 'rgba(80,70,60,0.18)'; g.lineWidth = 1 + r() * 2; g.beginPath(); let px = x + r() * 256, py = y + r() * 256; g.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.4) * 60; py += (r() - 0.5) * 40; g.lineTo(px, py); } g.stroke(); }
  }
  g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 2; for (let k = 0; k <= 1024; k += 256) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 1024); g.moveTo(0, k); g.lineTo(1024, k); g.stroke(); }
}), { rough: 0.15, rep: [4, 4], bump: 0.15, env: 1.6 });
const cctvTex = (k: number) => ct('rCctv' + k, 256, 192, (g, r) => { g.fillStyle = '#0A1A12'; g.fillRect(0, 0, 256, 192); g.fillStyle = 'rgba(150,220,170,0.5)'; for (let i = 0; i < 6; i++) g.fillRect(20 + r() * 180, 40 + r() * 120, 20 + r() * 50, 4 + r() * 30); g.strokeStyle = 'rgba(150,220,170,0.6)'; g.lineWidth = 2; g.strokeRect(30, 30, 196, 132); g.fillStyle = '#C8FFD8'; g.font = '700 14px "Courier New"'; g.fillText('CAM ' + (k + 1) + '  14/02/03', 8, 182); for (let y = 0; y < 192; y += 3) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, y, 256, 1); } });
const stainless = () => tm('rStainless', null, { color: '#C8CCD4', rough: 0.2, metal: 1, env: 1.5 });
const Turnstile: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.5, 0]} s={[0.28, 1.0, 0.7]} m={stainless()} />
    <mesh position={[0, 1.005, 0]}><boxGeometry args={[0.24, 0.01, 0.5]} /><meshStandardMaterial color="#1A1A22" roughness={0.2} /></mesh>
    <mesh position={[0.08, 1.012, 0.18]}><boxGeometry args={[0.05, 0.01, 0.05]} /><meshStandardMaterial color="#30FF60" emissive="#30FF60" emissiveIntensity={3} toneMapped={false} /></mesh>
    {/* the three arms on their hub, one held level across the lane */}
    <group position={[0.16, 0.85, 0]} rotation={[0, 0, -0.62]}>
      <mesh rotation={[0, 0, PI / 2]} material={stainless()}><cylinderGeometry args={[0.05, 0.05, 0.08, 16]} /></mesh>
      {[0, 1, 2].map((k) => <group key={k} rotation={[(k / 3) * PI * 2, 0, 0]}><mesh position={[0.05, 0.25, 0]} material={stainless()}><cylinderGeometry args={[0.018, 0.018, 0.5, 10]} /></mesh></group>)}
    </group>
  </group>
);
export const lobbyFx = (t: number): Fx[] => [
  { pos: [LOBBY[0] + 0.5, 2.9, -0.8], col: '#FFE0B8', i: 9, rim: 1.6, shadow: true, cardCol: '#FFF0D8' },   // the downlights
  { pos: [LOBBY[0] + 1.6, 1.2, -2.6], col: '#A0FFC0', i: 0.8, rim: 1.2 },                                   // the CCTV glow on the guard
  { pos: [LOBBY[0] - 1.6, 2.2, 3.5], col: '#8A9AFF', i: 3, rim: 2.5 },                                      // the night through the glass doors
  ...(shotNo(t) === 25 && t > T.arrested ? [{ pos: [LOBBY[0] - 1.0, 1.6, 4.2] as V3, col: '#3A5AFF', i: 4 * Math.abs(Math.sin(t * 7)), rim: 2 }] : []),
];
export const Lobby: React.FC<{ t: number; cam: V3 }> = ({ cam }) => {
  const L = LOBBY;
  return (
    <group>
      <Room o={[L[0], 0, 0.5]} w={8} d={9} h={3.4} wall={tm('rLobbyWall', wallTex('#B8B0A0', 'paint'), { rough: 0.5, rep: [3, 2], bump: 0.2 })} floor={lobbyFloor()} ceil="#E8E4DC" skirt="#2A2830" />
      {/* the back wall: stone cladding, the building's lettering, two lift doors */}
      <mesh position={[L[0], 1.7, -3.98]}><planeGeometry args={[8, 3.4]} /><meshStandardMaterial color="#8A7E70" roughness={0.35} /></mesh>
      <mesh position={[L[0] - 1.2, 2.85, -3.95]}><planeGeometry args={[3.2, 0.32]} /><meshStandardMaterial map={ct('rLobbyName', 1024, 100, (g) => { g.fillStyle = '#8A7E70'; g.fillRect(0, 0, 1024, 100); g.fillStyle = '#E8D8A8'; g.font = '700 70px Georgia, serif'; g.textAlign = 'center'; g.fillText('DIAMOND CENTRE', 512, 76); })} metalness={0.6} roughness={0.3} /></mesh>
      {[-2.2, -0.2].map((x) => <group key={x} position={[L[0] + x, 0, -3.94]}><Box p={[0, 1.1, 0]} s={[1.1, 2.2, 0.04]} m={tm('rLift', null, { color: '#B8BCC4', rough: 0.25, metal: 1, env: 1.4 })} /><Box p={[0, 1.1, 0.025]} s={[0.01, 2.2, 0.01]} m={tm('rLiftGap', null, { color: '#1A1A1A' })} cast={false} /><Box p={[0, 2.35, 0.02]} s={[1.3, 0.3, 0.04]} m={tm('rLiftHead', null, { color: '#2A2830', rough: 0.4 })} /><mesh position={[0, 2.35, 0.045]}><planeGeometry args={[0.3, 0.12]} /><meshStandardMaterial color="#FF6020" emissive="#FF5010" emissiveIntensity={2} toneMapped={false} /></mesh></group>)}
      {/* the guard's desk: a walnut front, a stone top, the bank of CCTV monitors, a logbook, a radio */}
      <group position={GDESK}>
        <Box p={[0, 0.55, 0.25]} s={[1.6, 1.1, 0.08]} m={tm('rWalnut', null, { color: '#5A3A24', rough: 0.35, bump: 0.3 })} />
        <Box p={[0, 1.12, 0.1]} s={[1.7, 0.05, 0.5]} m={tm('rDeskTop', null, { color: '#2A2830', rough: 0.15, env: 1.4 })} />
        <Box p={[0, 0.75, -0.2]} s={[1.6, 0.04, 0.6]} m={tm('rWalnut', null, { color: '#5A3A24', rough: 0.35, bump: 0.3 })} />
        {[[-0.45, 1.0], [0.0, 1.0], [0.45, 1.0], [-0.22, 1.32], [0.22, 1.32]].map(([x, y], k) => <group key={k} position={[x, y - 0.1, -0.35]} rotation={[0, PI, 0]}><Box p={[0, 0, 0]} s={[0.4, 0.3, 0.3]} m={tm('rMonitor', null, { color: '#2A2A2E', rough: 0.5 })} /><mesh position={[0, 0, 0.151]}><planeGeometry args={[0.34, 0.25]} /><meshStandardMaterial map={cctvTex(k)} emissiveMap={cctvTex(k)} emissive="#FFFFFF" emissiveIntensity={1.4} roughness={0.15} /></mesh></group>)}
        <Box p={[-0.5, 1.16, 0.15]} s={[0.3, 0.03, 0.22]} r={[0, 0.2, 0]} m={tm('rLogbook', null, { color: '#1E2A5A', rough: 0.6 })} />
        <Box p={[0.6, 1.2, 0.18]} s={[0.06, 0.14, 0.04]} m={tm('rRadio', null, { color: '#1A1A1E', rough: 0.4 })} />
        <mesh position={[0, 0.65, 0.295]}><planeGeometry args={[0.6, 0.12]} /><meshStandardMaterial map={ct('rSecPlate', 512, 100, (g) => { g.fillStyle = '#C8A860'; g.fillRect(0, 0, 512, 100); g.fillStyle = '#1A1A1A'; g.font = '800 54px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText('SECURITY', 256, 72); })} metalness={0.8} roughness={0.25} /></mesh>
      </group>
      {/* the turnstiles in a row, with a glass gate */}
      {TURN.xs.map((x, k) => <Turnstile key={k} p={[x + 0.35, 0, TURN.z]} />)}
      <Box p={[TURN.xs[0] - 0.4, 0.55, TURN.z]} s={[0.02, 1.1, 0.7]} m={tm('rGlassGate', null, { color: '#C8E0FF', rough: 0.05, transparent: true, opacity: 0.25 })} cast={false} />
      {/* the glass entrance behind the lens; planters; downlights */}
      <mesh position={[L[0], 1.6, 4.98]} rotation={[0, PI, 0]}><planeGeometry args={[6, 3.2]} /><meshStandardMaterial map={nightViewTex('night')} emissiveMap={nightViewTex('night')} emissive="#FFFFFF" emissiveIntensity={0.7} roughness={0.1} /></mesh>
      {[-2, 0, 2].map((x) => <Box key={x} p={[L[0] + x, 1.6, 4.95]} s={[0.08, 3.2, 0.08]} m={tm('rDoorFrame', null, { color: '#2A2C32', rough: 0.3, metal: 0.7 })} />)}
      {[[-3.4, -3.2], [3.4, -3.2], [-3.4, 4.2]].map(([x, z], k) => <group key={k} position={[L[0] + x, 0, z]}><Cyl p={[0, 0.3, 0]} r0={0.28} r1={0.32} h={0.6} m={tm('rPlanter', null, { color: '#2A2830', rough: 0.3 })} /><mesh position={[0, 1.05, 0]} material={tm('rPlant', null, { color: '#2E5A30', rough: 0.7 })}><icosahedronGeometry args={[0.5, 1]} /></mesh></group>)}
      {[[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.8], [1.5, 1.8], [0, 0.2]].map(([x, z], k) => <group key={k} position={[L[0] + x, 3.39, z]}><mesh rotation={[PI / 2, 0, 0]}><circleGeometry args={[0.09, 20]} /><meshStandardMaterial color="#FFF4E0" emissive="#FFE8C0" emissiveIntensity={5} toneMapped={false} /></mesh><Glow p={[0, -0.03, 0]} s={0.5} col="#FFE0B0" o={0.35} cam={[cam[0] - L[0] - x, cam[1] - 3.39, cam[2] - z]} /></group>)}
    </group>
  );
};

// ================================================================ the police lab
const LT = { x: LAB[0], z: -0.7, top: 0.92 };
export const labFx = (t: number): Fx[] => [
  { pos: [LAB[0] + 0.25, 1.85, -0.55], col: '#F4F0FF', i: shotNo(t) === 23 ? 2.2 : 6, rim: 2, shadow: true, cardCol: '#F8F6FF' },   // the lamp over the table
  { pos: [LAB[0] - 1.6, 2.4, -1.8], col: '#9AA8FF', i: 2.5, rim: 1.6 },                                     // the strip light at the back
];
const receiptTex = (k: number) => ct('rReceipt' + k, 128, 320, (g, r) => { g.fillStyle = '#F6F4EE'; g.fillRect(0, 0, 128, 320); g.fillStyle = '#3A3A44'; g.font = '700 12px "Courier New"'; g.textAlign = 'center'; g.fillText(['SUPERMARKT', 'NACHTWINKEL', 'TANKSTATION', 'DOE-HET-ZELF'][k % 4], 64, 24); g.font = '500 10px "Courier New"'; g.textAlign = 'left'; for (let i = 0; i < 12; i++) g.fillText((['BROOD', 'SALAMI', 'COLA', 'TAPE', 'BATT AA', 'KOFFIE', 'HAARLAK'][Math.floor(r() * 7)]).padEnd(10, ' ') + (1 + r() * 8).toFixed(2), 10, 50 + i * 18); g.font = '700 11px "Courier New"'; g.fillText('14/02/2003 17:4' + k, 10, 290); for (let y = 0; y < 320; y += 7) { g.fillStyle = 'rgba(0,0,0,0.03)'; g.fillRect(0, y, 128, 1); } });
const evidenceLabel = () => ct('rEvLabel', 256, 128, (g) => { g.fillStyle = '#E8202A'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#FFFFFF'; g.font = '900 40px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText('BEWIJS', 128, 56); g.font = '700 22px "Open Sans", Arial'; g.fillText('EVIDENCE  #17', 128, 96); });
const corkTex = () => ct('rCork', 1024, 768, (g, r) => {
  g.fillStyle = '#B88A5A'; g.fillRect(0, 0, 1024, 768); for (let i = 0; i < 8000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,60,30' : '220,180,130'},${0.2 + r() * 0.3})`; g.fillRect(r() * 1024, r() * 768, 2, 2); }
  const pins: [number, number][] = [];
  const pic = (x: number, y: number, w: number, h: number, kind: number) => {
    g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.1); g.fillStyle = '#F4F2EC'; g.fillRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 26);
    const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, ['#6A6A7A', '#4A5A3A', '#3A3A4A', '#8A7A6A', '#2A2A3A'][kind]); gr.addColorStop(1, '#1A1A22'); g.fillStyle = gr; g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle = 'rgba(255,255,255,0.4)'; if (kind === 0) g.fillRect(-w / 2 + 10, -10, w - 20, 40); if (kind === 1) for (let k = 0; k < 5; k++) g.fillRect(-w / 2 + 10 + k * 26, -h / 2 + 10, 8, h - 20); if (kind === 2) { g.beginPath(); g.arc(0, 0, h * 0.35, 0, 7); g.fill(); } if (kind === 3) { g.fillRect(-20, -h / 2 + 10, 40, 40); g.fillRect(-30, -h / 2 + 50, 60, h - 60); }
    g.restore(); pins.push([x, y - h / 2 - 2]);
  };
  pic(200, 200, 220, 150, 2); pic(520, 160, 180, 130, 1); pic(820, 230, 200, 150, 0); pic(330, 520, 180, 220, 3); pic(700, 540, 240, 160, 4);
  g.strokeStyle = '#D0202A'; g.lineWidth = 4; const link = (a: number, b: number) => { g.beginPath(); g.moveTo(pins[a][0], pins[a][1]); g.lineTo(pins[b][0], pins[b][1]); g.stroke(); }; link(0, 1); link(1, 2); link(0, 3); link(3, 4); link(2, 4);
  for (const [x, y] of pins) { g.fillStyle = '#D0202A'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  g.fillStyle = '#1A1A1A'; g.font = '700 30px "Open Sans", Arial'; g.fillText('E19 ?', 470, 340); g.fillText('KLUIS -2', 60, 400);
});
export const Lab: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const B = LAB, n = shotNo(t);
  const laid = n === 22 ? 1 + Math.floor(clamp((t - cutOf(22)) / 1.0) * 4.99) : 5;
  return (
    <group>
      <Room o={[B[0], 0, 0]} w={5} d={5} h={2.8} wall={tm('rLabWall', wallTex('#A8B4B8', 'paint'), { rough: 0.6, rep: [2, 1], bump: 0.3 })} floor={tm('rLabFloor', ct('rLino', 512, 512, (g, r) => { g.fillStyle = '#7A8278'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.08})`; g.fillRect(r() * 512, r() * 512, 3, 2); } g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; for (let k = 0; k <= 512; k += 128) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); } }), { rough: 0.3, rep: [4, 4], bump: 0.3, env: 1.2 })} skirt="#3A3E44" />
      {/* the evidence table: white laminate on steel legs, brown paper laid out */}
      <Box p={[LT.x, LT.top - 0.02, LT.z]} s={[1.9, 0.04, 0.95]} m={tm('rLabTop', null, { color: '#ECEAE4', rough: 0.35 })} />
      {[[-0.88, -0.42], [0.88, -0.42], [-0.88, 0.42], [0.88, 0.42]].map(([x, z]) => <Box key={x + '' + z} p={[LT.x + x, LT.top / 2, LT.z + z]} s={[0.05, LT.top, 0.05]} m={tm('rLabLeg', null, { color: '#8A8E94', rough: 0.3, metal: 0.7 })} />)}
      <mesh position={[LT.x, LT.top + 0.002, LT.z]} rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1.7, 0.8]} /><meshStandardMaterial color="#B89A70" roughness={0.9} /></mesh>
      {/* receipts in a row, laid one by one in S22 */}
      {Array.from({ length: Math.min(5, laid) }, (_, k) => <mesh key={k} position={[LT.x - 0.65 + k * 0.17, LT.top + 0.005, LT.z + 0.18]} rotation={[-PI / 2, 0, (rnd(k) - 0.5) * 0.15]}><planeGeometry args={[0.08, 0.2]} /><meshStandardMaterial map={receiptTex(k)} roughness={0.6} /></mesh>)}
      {/* VHS tapes, envelopes, a brown evidence bag, the sandwich in its sealed bag with the red label */}
      {[0, 1, 2].map((k) => <group key={k} position={[LT.x - 0.55 + k * 0.08, LT.top + 0.015 + k * 0.026, LT.z - 0.22]} rotation={[0, 0.2 - k * 0.15, 0]}><Box p={[0, 0, 0]} s={[0.19, 0.025, 0.1]} m={tm('rVhs', null, { color: '#1A1A1E', rough: 0.35 })} /><mesh position={[0, 0.0131, 0]} rotation={[-PI / 2, 0, 0]}><planeGeometry args={[0.12, 0.06]} /><meshStandardMaterial color="#F4F0E4" roughness={0.6} /></mesh></group>)}
      {[0, 1].map((k) => <mesh key={k} position={[LT.x + 0.45 + k * 0.05, LT.top + 0.006 + k * 0.002, LT.z - 0.25]} rotation={[-PI / 2, 0, 0.3 - k * 0.5]}><planeGeometry args={[0.22, 0.11]} /><meshStandardMaterial color={k ? '#D8B878' : '#F4F0E8'} roughness={0.7} /></mesh>)}
      <Box p={[LT.x + 0.75, LT.top + 0.12, LT.z - 0.15]} s={[0.22, 0.24, 0.13]} m={tm('rPaperBag', null, { color: '#A88050', rough: 0.85, bump: 0.6 })} />
      <group position={[LT.x + 0.1, LT.top + 0.01, LT.z]}>
        <Sandwich p={[0, 0, 0]} s={0.85} yaw={0.4} />
        <mesh position={[0, 0.07, 0]} rotation={[-PI / 2, 0, 0.4]} material={tm('rEvBag', null, { color: '#E8F0F4', rough: 0.15, transparent: true, opacity: 0.3, env: 1.8, side: THREE.DoubleSide })}><planeGeometry args={[0.34, 0.26]} /></mesh>
        <mesh position={[0, 0.072, -0.12]} rotation={[-PI / 2, 0, 0.4]}><planeGeometry args={[0.34, 0.014]} /><meshStandardMaterial color="#E8202A" roughness={0.5} /></mesh>
        <mesh position={[0.07, 0.074, 0.08]} rotation={[-PI / 2, 0, 0.4]}><planeGeometry args={[0.12, 0.06]} /><meshStandardMaterial map={evidenceLabel()} roughness={0.5} /></mesh>
      </group>
      {/* the lamp over the table */}
      <group position={[LAB[0] + 0.25, 1.85, -0.55]}>
        <mesh material={tm('rLabShade', null, { color: '#D8DCE4', rough: 0.3, metal: 0.6, side: THREE.DoubleSide })}><coneGeometry args={[0.22, 0.2, 24, 1, true]} /></mesh>
        <mesh position={[0, -0.06, 0]} rotation={[PI / 2, 0, 0]}><circleGeometry args={[0.18, 24]} /><meshStandardMaterial color="#FFFFFF" emissive="#F4F4FF" emissiveIntensity={4} toneMapped={false} side={THREE.DoubleSide} /></mesh>
        <Box p={[0, 0.5, 0]} s={[0.025, 1.0, 0.025]} m={tm('rLabLeg', null, { color: '#8A8E94', rough: 0.3, metal: 0.7 })} />
        <Glow p={[0, -0.1, 0]} s={0.8} col="#E8ECFF" o={0.35} cam={[cam[0] - LAB[0] - 0.25, cam[1] - 1.85, cam[2] + 0.55]} />
      </group>
      {/* the corkboard, a shelf of boxes, a strip light */}
      <mesh position={[LAB[0] - 0.3, 1.55, -2.48]}><planeGeometry args={[1.6, 1.2]} /><meshStandardMaterial map={corkTex()} roughness={0.85} /></mesh>
      <Box p={[LAB[0] - 0.3, 1.55, -2.49]} s={[1.7, 1.3, 0.02]} m={tm('rCorkFrame', null, { color: '#6A4A2A', rough: 0.5 })} />
      <group position={[LAB[0] + 1.8, 0, -2.2]}>{[0.4, 1.0, 1.6].map((y) => <group key={y}><Box p={[0, y, 0]} s={[1.0, 0.03, 0.4]} m={tm('rShelf', null, { color: '#8A8E94', rough: 0.4, metal: 0.6 })} />{[-0.3, 0.05, 0.35].map((x, k) => <Box key={x} p={[x, y + 0.13, 0]} s={[0.28, 0.22, 0.32]} m={tm('rBox' + k, null, { color: ['#C8A878', '#B89868', '#D8B888'][k], rough: 0.85, bump: 0.4 })} />)}</group>)}</group>
      <Box p={[LAB[0] - 1.6, 2.75, -1.8]} s={[0.2, 0.06, 1.2]} m={tm('rStrip', null, { color: '#F4F8FF', emissive: '#E8F0FF', emi: 3 })} />
      {[0, 1].map((k) => <mesh key={k} position={[LAB[0] - 1.9 + k * 0.5, 0.3, 1.2 - k * 0.3]} scale={[1, 0.95, 0.85]} material={binBagM()} castShadow><sphereGeometry args={[0.32, 18, 12]} /></mesh>)}
    </group>
  );
};

// ================================================================ the cell
export const cellFx = (_t: number): Fx[] => [
  { pos: [CELL[0], 2.35, -1.2], col: '#E8ECFF', i: 3.5, rim: 1.5, shadow: true, cardCol: '#E8ECFF' },   // the caged ceiling lamp
  { pos: [CELL[0] + 0.3, 2.0, -2.2], col: '#7A8AFF', i: 2.5, rim: 2.5 },                                // the moonlight through the bars
];
export const Cell: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const C = CELL, slide = shotNo(t) === 26 ? sprog(t, T.ten + 0.05, T.ten + 0.38) : 1;
  return (
    <group>
      <Room o={[C[0], 0, -1.25]} w={2.6} d={2.6} h={2.6} wall={tm('rCellWall', wallTex('#8A9488', 'block'), { rough: 0.7, rep: [2, 2], bump: 0.6 })} floor={tm('rCellFloor', ct('rCellFl', 512, 512, (g, r) => { g.fillStyle = '#5A5A5E'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 2, 2); } }), { rough: 0.5, rep: [2, 2], bump: 0.6, env: 1.1 })} skirt="#2A2A2E" />
      <group position={[C[0] + 0.3, 2.0, -2.54]}>
        <mesh><planeGeometry args={[0.6, 0.4]} /><meshStandardMaterial color="#3A4A8A" emissive="#4A5AAA" emissiveIntensity={1.4} /></mesh>
        {[-0.2, -0.07, 0.07, 0.2].map((x) => <Box key={x} p={[x, 0, 0.03]} s={[0.025, 0.42, 0.025]} m={barM()} />)}
      </group>
      <group position={[C[0] - 0.85, 0, -1.6]}><Box p={[0, 0.45, 0]} s={[0.75, 0.05, 1.9]} m={tm('rBunk', null, { color: '#8A8E94', rough: 0.4, metal: 0.6 })} /><Box p={[0, 0.52, 0]} s={[0.7, 0.1, 1.85]} m={tm('rBlanket', null, { color: '#5A5E66', rough: 0.95, bump: 0.6 })} /><Box p={[0, 0.6, -0.8]} s={[0.5, 0.1, 0.3]} m={tm('rPillow', null, { color: '#D8D8D0', rough: 0.9 })} />{[-0.85, 0.85].map((z) => <Box key={z} p={[0.3, 0.22, z]} s={[0.04, 0.44, 0.04]} m={tm('rBunk', null, { color: '#8A8E94', rough: 0.4, metal: 0.6 })} />)}</group>
      <Box p={[C[0] + 0.95, 0.38, -2.2]} s={[0.45, 0.76, 0.35]} m={steelT()} />
      <Box p={[C[0] + 0.95, 1.4, -2.45]} s={[0.5, 0.03, 0.18]} m={tm('rShelfC', null, { color: '#8A8E94', rough: 0.4, metal: 0.6 })} />
      <Cyl p={[C[0] + 0.85, 1.46, -2.45]} r0={0.04} h={0.09} m={tm('rCup', null, { color: '#E8E4DA', rough: 0.4 })} />
      <group position={[C[0], 2.56, -1.2]}><mesh><sphereGeometry args={[0.1, 14, 8, 0, PI * 2, 0, PI / 2]} /><meshStandardMaterial color="#FFFFFF" emissive="#F0F4FF" emissiveIntensity={4} toneMapped={false} side={THREE.DoubleSide} /></mesh><Glow p={[0, -0.05, 0]} s={0.7} col="#E8ECFF" o={0.4} cam={[cam[0] - C[0], cam[1] - 2.56, cam[2] + 1.2]} /></group>
      {/* the barred gate: a fixed head rail and a sliding gate that closes from the left */}
      <Box p={[C[0], 2.4, -0.06]} s={[2.6, 0.12, 0.1]} m={barM()} />
      <group position={[C[0] - 1.25 + 1.25 * slide, 0, -0.04]}>
        {Array.from({ length: 9 }, (_, k) => <Cyl key={k} p={[-0.6 + k * 0.15, 1.15, 0]} r0={0.018} h={2.3} m={barM()} />)}
        {[0.25, 1.15, 2.2].map((y) => <Box key={y} p={[0, y, 0]} s={[1.3, 0.05, 0.04]} m={barM()} />)}
        <Box p={[0.6, 1.1, 0.04]} s={[0.12, 0.2, 0.06]} m={tm('rLock', null, { color: '#2A2C32', rough: 0.4, metal: 0.6 })} />
      </group>
      {Array.from({ length: 5 }, (_, k) => <Cyl key={'f' + k} p={[C[0] + 0.7 + k * 0.15, 1.15, -0.06]} r0={0.018} h={2.3} m={barM()} />)}
    </group>
  );
};
