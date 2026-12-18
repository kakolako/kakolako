// Two hut interiors (references: Camp Century barracks and office photos, 1960-61; US Army steel double bunks, OD wool blankets,
// footlockers; 1950s government offices: steel desk, green-shaded lamp, four-drawer filing cabinet, rotary phone).
//   bunk   the top bunk under a plank ceiling that bows lower as the ice above pushes the hut down (S12)
//   office the ICEWORM folder on the desk, the map of Greenland, the tunnel grid lighting up (S8); locked away for 30 years (S19)
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, BK, UPPER_Y, DESK, DESK_TOP, OFFICE, palIdOf, shotNo, clamp, cutOf } from './cues';
import { Actor } from './cast';
import type { Fx } from './fx';
import { tm } from './tex3';
import { ct } from './tex2';
import { liveTex } from './draw';
import { hutM, boardsM, paintM, steelM, blackM, woodM, cableM, glassM, Box, Cyl, Glow, Flakes } from './icekit';

// ================================================================ the bunk room
const LAMP_B: V3 = [BK.x0 + 0.5, BK.h - 0.32, -1.88];
export const bunkFx = (_t: number): Fx[] => [
  { pos: [LAMP_B[0] + 0.05, LAMP_B[1] - 0.1, LAMP_B[2] + 0.12], col: '#FFB860', i: 1.3, rim: 3, shadow: true, cardCol: '#FFE0B8' },
  { pos: [BK.x1 - 0.4, 2.0, 1.6], col: '#7A80F0', i: 0.3, rim: 1 },
];
// how far the ceiling has come down over the bunk (S12): a little at first, more on "lower"
const sagAt = (t: number) => (shotNo(t) === 12 ? 0.12 + 0.2 * clamp((t - cutOf(12)) / (T.lower + 0.3 - cutOf(12))) : 0.12);
const Ceiling: React.FC<{ sag: number }> = ({ sag }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(BK.x1 - BK.x0, BK.z1 - BK.z0, 36, 36), []);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) + (BK.x0 + BK.x1) / 2, z = -pos.getY(i); const d = Math.exp(-((x - (BK.x0 + 1.05)) ** 2) / 1.1 - ((z + 1.45) ** 2) / 0.9); pos.setZ(i, -sag * d * (BK.h - UPPER_Y - 0.3) / 0.32); }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return <mesh geometry={geo} position={[(BK.x0 + BK.x1) / 2, BK.h, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow castShadow><meshStandardMaterial map={ceilTex()} bumpMap={ceilTex()} bumpScale={0.8} roughness={0.75} side={THREE.DoubleSide} /></mesh>;
};
const ceilTex = () => ct('bunkCeil', 1024, 1024, (g, r) => {
  for (let i = 0; i < 12; i++) { const k = 0.82 + r() * 0.2; g.fillStyle = `rgb(${Math.round(168 * k)},${Math.round(140 * k)},${Math.round(104 * k)})`; g.fillRect(i * 86, 0, 86, 1024); g.fillStyle = '#2A1E14'; g.fillRect(i * 86, 0, 3, 1024); for (let q = 0; q < 14; q++) { g.fillStyle = 'rgba(60,40,20,0.18)'; g.fillRect(i * 86 + 4 + r() * 78, 0, 1, 1024); } }
  g.strokeStyle = '#1A120C'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { let x = 300 + r() * 300, y = 300 + r() * 300; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 80; y += (r() - 0.5) * 80; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 30; i++) { const x = 380 + (r() - 0.5) * 300, y = 560 + (r() - 0.5) * 300, rr = 20 + r() * 50; const q = g.createRadialGradient(x, y, 0, x, y, rr); q.addColorStop(0, 'rgba(230,240,255,0.5)'); q.addColorStop(1, 'rgba(230,240,255,0)'); g.fillStyle = q; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }   // frost where the cold gets in
});
const blanketTex = () => ct('blanket', 512, 256, (g, r) => {
  g.fillStyle = '#5A5E3A'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,30,20' : '140,140,100'},0.18)`; g.fillRect(r() * 512, r() * 256, 2, 1); }
  g.fillStyle = '#E8E2D0'; g.fillRect(0, 70, 512, 10); g.fillStyle = '#2A2A20'; g.font = '900 40px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText('U S', 256, 170);
});
const Bed: React.FC<{ x0: number; x1: number; z0: number; z1: number }> = ({ x0, x1, z0, z1 }) => {
  const fr = paintM('#4A5040', 1, 1, 0.5), xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, W = x1 - x0, D = z0 - z1;
  return (
    <group>
      {[[x0, z0], [x0, z1], [x1, z0], [x1, z1]].map(([x, z], i) => <Box key={i} p={[x, 0.95, z]} s={[0.05, 1.9, 0.05]} m={fr} />)}
      {[0.32, UPPER_Y - 0.12].map((y) => <group key={y}>
        <Box p={[xc, y, z0]} s={[W, 0.05, 0.04]} m={fr} /><Box p={[xc, y, z1]} s={[W, 0.05, 0.04]} m={fr} />
        <Box p={[xc, y + 0.08, zc]} s={[W - 0.05, 0.12, D - 0.05]} m={tm('mattress', null, { color: '#C8C0A8', rough: 0.9 })} />
        <mesh position={[xc + 0.1, y + 0.15, zc]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[W - 0.3, D + 0.04]} /><meshStandardMaterial map={blanketTex()} roughness={0.95} /></mesh>
        <Box p={[x0 + 0.25, y + 0.2, zc]} s={[0.35, 0.1, D - 0.15]} m={tm('pillow', null, { color: '#EDE8DC', rough: 0.9 })} />
      </group>)}
      {[1.0, 1.25].map((y) => <Box key={y} p={[x1 + 0.02, y, zc]} s={[0.03, 0.03, D]} m={fr} />)}
    </group>
  );
};
export const Bunk: React.FC<{ t: number; cam: V3; actors?: Actor[] }> = ({ t, cam }) => {
  const sag = sagAt(t), wall = hutM('#8A9A7A', 2, 1), xc = (BK.x0 + BK.x1) / 2;
  return (
    <group>
      <mesh material={boardsM(2, 2)} rotation={[-Math.PI / 2, 0, 0]} position={[xc, 0, 0]} receiveShadow><planeGeometry args={[BK.x1 - BK.x0, BK.z1 - BK.z0]} /></mesh>
      <mesh material={wall} position={[xc, BK.h / 2, BK.z0]} receiveShadow><planeGeometry args={[BK.x1 - BK.x0, BK.h]} /></mesh>
      <mesh material={wall} position={[BK.x0, BK.h / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[BK.z1 - BK.z0, BK.h]} /></mesh>
      <mesh material={wall} position={[BK.x1, BK.h / 2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[BK.z1 - BK.z0, BK.h]} /></mesh>
      <Ceiling sag={sag} />
      {/* the ceiling joists, bowing with it; a split one */}
      {[-1.4, -0.7, 0, 0.7, 1.4].map((z, i) => { const d = Math.exp(-((z + 1.45) ** 2) / 0.9); return <Box key={z} p={[xc, BK.h - 0.06 - sag * d * 0.9 * 0.5, z]} s={[BK.x1 - BK.x0, 0.12, 0.08]} r={[0, 0, (i === 0 ? 0.08 : 0.02) * sag * 3]} m={woodM('#6A5034')} />; })}
      <Bed x0={BK.x0 + 0.2} x1={BK.x0 + 2.2} z0={-1.1} z1={-1.95} />
      {/* the clip-on lamp on the top bunk's post */}
      <group position={LAMP_B}>
        <Cyl p={[0, 0, 0]} r0={0.07} r1={0.03} h={0.14} rot={[-0.6, 0, 0.2]} m={tm('bunkLamp', null, { color: '#3A4A3A', rough: 0.4, metal: 0.6, side: THREE.DoubleSide })} />
        <mesh position={[0.03, -0.06, -0.04]}><sphereGeometry args={[0.035, 12, 8]} /><meshStandardMaterial color="#FFE0A0" emissive="#FFB050" emissiveIntensity={8} toneMapped={false} /></mesh>
        <Glow p={[0.03, -0.06, 0.04]} s={0.4} col="#FFB060" o={0.45} cam={[cam[0] - LAMP_B[0], cam[1] - LAMP_B[1], cam[2] - LAMP_B[2]]} />
        <mesh material={cableM()} position={[0.25, 0.1, -0.02]} rotation={[0, 0, 1.3]}><cylinderGeometry args={[0.006, 0.006, 0.5, 4]} /></mesh>
      </group>
      {/* a footlocker, boots under the bunk, a shelf with a mess tin and a radio, a photo from home tucked in the frame */}
      <Box p={[BK.x0 + 1.2, 0.2, -0.6]} s={[0.8, 0.4, 0.45]} m={paintM('#4A5A3A', 1, 1, 0.2)} />
      <Box p={[BK.x0 + 1.2, 0.41, -0.6]} s={[0.82, 0.03, 0.47]} m={woodM('#3A3020')} />
      {[0.3, 0.55].map((dx) => <Box key={dx} p={[BK.x0 + 1.9 + dx * 0.4, 0.12, -1.5]} s={[0.14, 0.24, 0.3]} m={tm('bunnyBoot', null, { color: '#EDEBE4', rough: 0.4 })} />)}
      <Box p={[BK.x0 + 2.8, 1.6, BK.z0 + 0.15]} s={[0.9, 0.03, 0.28]} m={woodM('#6A5034')} />
      <Box p={[BK.x0 + 2.6, 1.72, BK.z0 + 0.15]} s={[0.3, 0.2, 0.16]} m={paintM('#3A3A36', 1, 1, 0.3)} />
      <Cyl p={[BK.x0 + 3.0, 1.66, BK.z0 + 0.15]} r0={0.07} h={0.08} m={steelM()} />
      <mesh position={[BK.x0 + 1.6, UPPER_Y + 0.35, -1.08]}><planeGeometry args={[0.1, 0.13]} /><meshStandardMaterial map={ct('photoHome', 128, 160, (g) => { g.fillStyle = '#F4EEDC'; g.fillRect(0, 0, 128, 160); g.fillStyle = '#8A9AB8'; g.fillRect(8, 8, 112, 112); g.fillStyle = '#3A3A30'; g.beginPath(); g.arc(64, 60, 22, 0, 7); g.fill(); g.fillRect(40, 80, 48, 40); })} roughness={0.5} /></mesh>
      {/* frost and dust shaken down from the bowing ceiling */}
      <Flakes c={[BK.x0 + 1.1, 1.9, -1.4]} r={[0.8, 0.5, 0.4]} n={50} t={t} cam={cam} fall={0.25} s={0.012} o={0.7} />
    </group>
  );
};

// ================================================================ the secret room
const LAMP_O: V3 = [DESK[0] + 0.55, DESK_TOP + 0.4, DESK[2] - 0.2];
const CAB: V3 = [OFFICE[0] + 1.25, 0, -1.55];
export const officeFx = (t: number): Fx[] => {
  const old = palIdOf(t) === 'officeOld', dim = old ? 1 - 0.5 * clamp((t - T.thirty) / 0.8) : 1;
  return [
    { pos: [LAMP_O[0] - 0.05, LAMP_O[1] - 0.04, LAMP_O[2] + 0.1], col: '#FFC070', i: 2.2 * dim, rim: 2, shadow: true },
    { pos: [OFFICE[0] - 1.4, 2.0, 1.4], col: '#6A70E0', i: 0.9, rim: 1 },
  ];
};
// the folder's map: Greenland, the camp, and the Iceworm grid lighting up line by line (k = 0..1)
const ICE_LINES = 26;
const mapTex = (k: number) => liveTex('icewormMap' + Math.round(k * ICE_LINES), 768, 1024, (g) => {
  g.fillStyle = '#EEE6CE'; g.fillRect(0, 0, 768, 1024);
  g.fillStyle = '#B8CCE0'; g.fillRect(0, 0, 768, 1024);
  // Greenland, roughly: an ice-white mass with a ragged coast
  g.fillStyle = '#F6F4EE'; g.strokeStyle = '#4A5A6A'; g.lineWidth = 3; g.beginPath();
  const pts: [number, number][] = [[300, 60], [430, 40], [560, 90], [640, 200], [610, 330], [660, 420], [600, 560], [560, 700], [470, 830], [400, 960], [350, 900], [300, 760], [240, 640], [180, 520], [200, 400], [150, 300], [210, 180]];
  pts.forEach(([x, y], i) => { const jx = Math.sin(i * 7.3) * 10, jy = Math.cos(i * 3.1) * 8; if (i) g.lineTo(x + jx, y + jy); else g.moveTo(x, y); }); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(70,90,110,0.25)'; g.lineWidth = 1; for (let x = 0; x < 768; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); } for (let y = 0; y < 1024; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(768, y); g.stroke(); }
  // the planned grid: long missile trenches in a herringbone, drawn in red as the narration names them
  const n = Math.round(k * ICE_LINES);
  g.lineCap = 'round';
  for (let i = 0; i < ICE_LINES; i++) { const y = 220 + i * 22, x0 = 260 + (i % 2) * 30, x1 = 520 - (i % 3) * 25;
    g.strokeStyle = i < n ? '#C8262E' : 'rgba(120,120,120,0.25)'; g.lineWidth = i < n ? 4 : 2; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y + 14); g.stroke(); }
  g.strokeStyle = n > 0 ? '#C8262E' : 'rgba(120,120,120,0.25)'; g.lineWidth = 5; g.beginPath(); g.moveTo(390, 200); g.lineTo(400, 220 + ICE_LINES * 22); g.stroke();
  g.fillStyle = '#1A1A1A'; g.beginPath(); g.arc(300, 210, 9, 0, 7); g.fill(); g.font = '800 26px "Courier New", monospace'; g.fillText('CAMP CENTURY', 110, 190);
  g.font = '900 40px "Courier New", monospace'; g.fillStyle = '#2A2A2A'; g.fillText('PROJECT ICEWORM', 200, 1000);
});
const folderTex = (stamp: number) => ct('folder' + stamp, 768, 1024, (g, r) => {
  g.fillStyle = '#D8B878'; g.fillRect(0, 0, 768, 1024);
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,90,40' : '255,240,200'},0.12)`; g.fillRect(r() * 768, r() * 1024, 2, 2); }
  g.fillStyle = '#2A2218'; g.font = '900 64px "Courier New", monospace'; g.textAlign = 'center'; g.fillText('PROJECT ICEWORM', 384, 300);
  g.font = '700 34px "Courier New", monospace'; g.fillText('U.S. ARMY  -  1960', 384, 360);
  g.save(); g.translate(384, 600); g.rotate(-0.12); g.strokeStyle = '#B8262E'; g.lineWidth = 10; g.strokeRect(-280, -70, 560, 140); g.fillStyle = '#B8262E'; g.font = '900 92px "Courier New", monospace'; g.fillText('TOP SECRET', 0, 32); g.restore();
  if (stamp) { g.save(); g.translate(384, 820); g.rotate(0.08); g.strokeStyle = '#2A3A8A'; g.lineWidth = 8; g.strokeRect(-260, -55, 520, 110); g.fillStyle = '#2A3A8A'; g.font = '900 64px "Courier New", monospace'; g.fillText('CLOSED  1967', 0, 22); g.restore(); }
});
const Folder: React.FC<{ p: V3; open: number; k: number; stamp: number; r?: number }> = ({ p, open, k, stamp, r = 0 }) => (
  <group position={p} rotation={[0, r, 0]}>
    <Box p={[0, 0.004, 0]} s={[0.24, 0.008, 0.31]} m={tm('folderBack', null, { color: '#C8A868', rough: 0.85 })} cast={false} />
    <mesh position={[0, 0.0095, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.22, 0.29]} /><meshStandardMaterial map={mapTex(k)} roughness={0.8} /></mesh>
    {/* the cover hinges on its left edge and opens to the left */}
    <group position={[-0.12, 0.012, 0]} rotation={[0, 0, open * Math.PI * 0.98]}>
      <mesh position={[0.12, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow><planeGeometry args={[0.24, 0.31]} /><meshStandardMaterial map={folderTex(stamp)} roughness={0.85} /></mesh>
      <mesh position={[0.12, -0.001, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.24, 0.31]} /><meshStandardMaterial color="#D2B070" roughness={0.85} /></mesh>
    </group>
  </group>
);
const calYearTex = (y: number) => ct('calYear' + y, 256, 340, (g) => {
  g.fillStyle = '#F2EEE2'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#B8262E'; g.font = '900 72px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText(String(y), 128, 120);
  g.fillStyle = '#2A2A2A'; g.font = '700 26px "Open Sans", Arial'; g.fillText('JANUARY', 128, 168); g.font = '600 18px "Open Sans", Arial'; for (let i = 0; i < 31; i++) g.fillText(String(i + 1), 34 + (i % 7) * 32, 206 + Math.floor(i / 7) * 28);
});
export const Office: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const n = shotNo(t), old = n === 19, O = OFFICE;
  const open = n === 8 ? clamp((t - cutOf(8) - 0.15) / 0.45) : 0;
  const k = n === 8 ? clamp((t - T.four + 0.1) / (T.tunnels + 0.4 - T.four)) : 1;
  // S19: the stamp comes down, the folder goes into the drawer, the drawer slams, the years roll over
  const stampDown = old ? clamp((t - cutOf(19) - 0.2) / 0.15) - clamp((t - cutOf(19) - 0.5) / 0.15) : 0;
  const stamped = old && t > cutOf(19) + 0.35 ? 1 : 0;
  const lift = old ? clamp((t - T.stays + 0.1) / 0.35) : 0, slam = old ? clamp((t - T.secret2 - 0.05) / 0.18) : 0;
  const drawerZ = old ? 0.42 * (1 - slam) : 0;
  const year = old ? Math.round(1967 + 30 * clamp((t - T.thirty + 0.05) / 0.9) ** 1.6) : 1960;
  const fp: V3 = old ? [DESK[0] + lift * 1.15, DESK_TOP + 0.01 + lift * (1 - lift) * 1.2 + lift * 0.3, DESK[2] + 0.05 - lift * 0.55] : [DESK[0] + 0.12, DESK_TOP + 0.002, DESK[2] + 0.06];
  const steel = paintM('#6A7268', 1, 1, 0.45), wall = hutM('#9AA088', 2, 1);
  return (
    <group>
      <mesh material={tm('officeFloor', ct('linoleum', 512, 512, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#5A5A50' : '#8A8270'; g.fillRect(i * 64, j * 64, 64, 64); } }, { repeat: [1, 1] }), { rough: 0.35, rep: [3, 3], bump: 0.2 })} rotation={[-Math.PI / 2, 0, 0]} position={[O[0], 0, 0]} receiveShadow><planeGeometry args={[4, 4]} /></mesh>
      <mesh material={wall} position={[O[0], 1.25, -2]} receiveShadow><planeGeometry args={[4, 2.5]} /></mesh>
      <mesh material={wall} position={[O[0] - 2, 1.25, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[4, 2.5]} /></mesh>
      <mesh material={wall} position={[O[0] + 2, 1.25, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[4, 2.5]} /></mesh>
      <mesh material={boardsM(2, 2)} position={[O[0], 2.5, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[4, 4]} /></mesh>
      {/* the steel desk: top, two pedestals, a modesty panel */}
      <Box p={[DESK[0], DESK_TOP - 0.02, DESK[2]]} s={[1.5, 0.04, 0.78]} m={steel} />
      <mesh position={[DESK[0], DESK_TOP + 0.001, DESK[2]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1.44, 0.72]} /><meshStandardMaterial color="#3A4A3A" roughness={0.6} /></mesh>
      {[-0.52, 0.52].map((x) => <group key={x}><Box p={[DESK[0] + x, (DESK_TOP - 0.04) / 2, DESK[2]]} s={[0.42, DESK_TOP - 0.04, 0.72]} m={steel} />
        {[0.15, 0.4, 0.6].map((y) => <Box key={y} p={[DESK[0] + x, y, DESK[2] + 0.365]} s={[0.36, 0.005, 0.01]} m={blackM()} cast={false} />)}</group>)}
      {/* the lamp, the phone, an ashtray, a typed sheet, a pencil */}
      <group position={LAMP_O}>
        <Cyl p={[0, -0.38, 0]} r0={0.07} h={0.03} m={tm('brassO', null, { color: '#C8A050', rough: 0.3, metal: 0.9 })} />
        <Cyl p={[0, -0.2, 0]} r0={0.012} h={0.36} m={tm('brassO', null, { color: '#C8A050', rough: 0.3, metal: 0.9 })} />
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.34, 20, 1, true, 0, Math.PI]} /><meshStandardMaterial color="#1E6A3A" emissive="#2A8A4A" emissiveIntensity={0.35} roughness={0.2} side={THREE.DoubleSide} transparent opacity={0.92} /></mesh>
        <mesh position={[0, -0.03, 0]}><cylinderGeometry args={[0.02, 0.02, 0.28, 10]} /><meshStandardMaterial color="#FFF0D0" emissive="#FFD090" emissiveIntensity={old ? 3 : 6} toneMapped={false} /></mesh>
        <Glow p={[0, -0.06, 0.03]} s={0.6} col="#FFC070" o={old ? 0.3 : 0.5} cam={[cam[0] - LAMP_O[0], cam[1] - LAMP_O[1], cam[2] - LAMP_O[2]]} />
      </group>
      <group position={[DESK[0] - 0.5, DESK_TOP, DESK[2] - 0.12]}>
        <Box p={[0, 0.04, 0]} s={[0.2, 0.08, 0.24]} m={blackM()} />
        <Cyl p={[0, 0.085, 0.03]} r0={0.07} h={0.01} m={tm('dial', null, { color: '#D8D4C8', rough: 0.4 })} />
        <mesh material={blackM()} position={[0, 0.13, -0.02]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.025, 0.16, 4, 10]} /></mesh>
      </group>
      <Cyl p={[DESK[0] + 0.42, DESK_TOP + 0.015, DESK[2] + 0.18]} r0={0.06} h={0.03} m={glassM('#B8C8D8')} />
      <mesh position={[DESK[0] + 0.3, DESK_TOP + 0.003, DESK[2] + 0.02]} rotation={[-Math.PI / 2, 0, 0.2]}><planeGeometry args={[0.21, 0.29]} /><meshStandardMaterial map={ct('memo', 256, 352, (g) => { g.fillStyle = '#F4F2EA'; g.fillRect(0, 0, 256, 352); g.fillStyle = '#2A2A2A'; for (let i = 0; i < 18; i++) g.fillRect(24, 40 + i * 16, 140 + ((i * 37) % 70), 4); g.fillStyle = '#B8262E'; g.font = '900 22px "Courier New"'; g.fillText('SECRET', 140, 26); })} roughness={0.8} /></mesh>
      <Cyl p={[DESK[0] + 0.15, DESK_TOP + 0.006, DESK[2] + 0.28]} r0={0.004} h={0.17} rot={[0, 0.4, Math.PI / 2]} m={tm('pencil', null, { color: '#E8B830', rough: 0.5 })} />
      {/* the folder: open on the map (S8), stamped and carried to the drawer (S19) */}
      <Folder p={fp} open={old ? 0 : open} k={k} stamp={stamped} r={old ? -lift * 0.6 : 0} />
      {old && stampDown > 0 && <group position={[DESK[0] + 0.02, DESK_TOP + 0.02 + 0.25 * (1 - stampDown), DESK[2] + 0.12]}>
        <Box p={[0, 0, 0]} s={[0.12, 0.03, 0.06]} m={blackM()} /><Cyl p={[0, 0.08, 0]} r0={0.018} h={0.12} m={woodM('#6A4A2A')} /><mesh material={woodM('#6A4A2A')} position={[0, 0.16, 0]}><sphereGeometry args={[0.035, 12, 8]} /></mesh>
      </group>}
      {/* the four-drawer filing cabinet; its top drawer opens and slams shut */}
      <group position={CAB}>
        <Box p={[0, 0.66, 0]} s={[0.47, 1.32, 0.7]} m={steel} />
        {[0.18, 0.5, 0.82].map((y) => <group key={y}><Box p={[0, y, 0.352]} s={[0.43, 0.3, 0.01]} m={steel} /><Box p={[0, y + 0.08, 0.362]} s={[0.12, 0.02, 0.02]} m={tm('chromeH', null, { color: '#C8C8CC', rough: 0.2, metal: 1 })} /></group>)}
        <group position={[0, 1.14, 0.0 + drawerZ]}>
          <Box p={[0, 0, 0.352]} s={[0.43, 0.3, 0.01]} m={steel} />
          <Box p={[0, 0.08, 0.362]} s={[0.12, 0.02, 0.02]} m={tm('chromeH', null, { color: '#C8C8CC', rough: 0.2, metal: 1 })} />
          <mesh position={[0, -0.03, 0.36]}><planeGeometry args={[0.08, 0.04]} /><meshStandardMaterial map={ct('drawerTag', 128, 64, (g) => { g.fillStyle = '#F4F0E4'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#2A2A2A'; g.font = '900 22px "Courier New"'; g.textAlign = 'center'; g.fillText('ICEWORM', 64, 40); })} /></mesh>
          {drawerZ > 0.02 && <><Box p={[-0.2, 0, 0.17]} s={[0.01, 0.26, 0.34]} m={steel} /><Box p={[0.2, 0, 0.17]} s={[0.01, 0.26, 0.34]} m={steel} /><Box p={[0, -0.13, 0.17]} s={[0.4, 0.01, 0.34]} m={steel} /></>}
        </group>
      </group>
      {/* the wall: Greenland's map, the calendar */}
      <mesh position={[O[0] - 0.4, 1.65, -1.98]}><planeGeometry args={[0.9, 1.2]} /><meshStandardMaterial map={mapTex(1)} roughness={0.7} /></mesh>
      <mesh position={[O[0] + 0.75, 1.75, -1.98]}><planeGeometry args={[0.32, 0.42]} /><meshStandardMaterial map={calYearTex(year)} roughness={0.7} /></mesh>
      {/* the dust of thirty years, in the lamp's light */}
      {old && t > T.thirty && <Flakes c={[DESK[0] + 0.5, 1.2, DESK[2] + 0.2]} r={[0.8, 0.6, 0.6]} n={60} t={t} cam={cam} fall={0.05} s={0.01} o={0.6} col="#FFE8C0" />}
    </group>
  );
};
