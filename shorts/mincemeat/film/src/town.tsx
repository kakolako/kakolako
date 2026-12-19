// The towns: a London terrace in the blackout rain (S7), the Huelva waterfront before dawn (S15), and the cemetery in Huelva at
// sunrise (S25-S26). References (PRODUCTION_BRIEF.md): wartime London streets (stuccoed ground floors and stock brick above, black
// area railings, a fanlight over the door, sandbags, kerbs and lamp posts painted with white blackout bands, a red pillar box with a
// gas-detector patch, a SHELTER sign); Huelva's old waterfront (whitewash with ochre trim, green louvred shutters, wrought-iron
// balconies, tiled roofs, palms); the Nuestra Señora de la Soledad cemetery (white walls of niches, cypresses, pale gravel). The
// headstone is left illegible; the sea view from the cemetery is invented for the closing crane.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, LONDON, HARB, GRAVE, DOOR, LAMP_L, BALC_Y, FACADE_Z, QUAY_Y, GRAVEP, WALL_Z, SEA_DROP, rnd, shotNo, clamp } from './cues';
import { tm, stoneTex } from './tex3';
import { ct } from './tex2';
import { plasterTex, cobblesTex } from './texkit';
import { Glow, Box, Cyl } from './icekit';
import { Cypress, Bush, OliveTree, Smoke } from './envkit';
import { Gulls } from './lookworld';
import { Rain, Sky, Orb, Water, SEA_LOOK, SKY_LOOK, Coast } from './sea';
import { brassM } from './rooms';
import type { Fx } from './fx';

const PI = Math.PI;
const iron = () => tm('twIron', null, { color: '#141416', rough: 0.45, metal: 0.6 });
const Railing: React.FC<{ a: V3; b: V3; h?: number; step?: number }> = ({ a, b, h = 1.0, step = 0.12 }) => {
  const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), n = Math.max(2, Math.round(L / step)), yaw = Math.atan2(-dz, dx);
  return (
    <group position={a} rotation={[0, yaw, 0]}>
      {Array.from({ length: n + 1 }, (_, i) => <group key={i}><Cyl p={[(i * L) / n, h / 2, 0]} r0={0.009} h={h} m={iron()} seg={6} /><mesh position={[(i * L) / n, h + 0.035, 0]} material={iron()}><coneGeometry args={[0.018, 0.07, 6]} /></mesh></group>)}
      <Box p={[L / 2, h - 0.06, 0]} s={[L, 0.025, 0.03]} m={iron()} /><Box p={[L / 2, 0.1, 0]} s={[L, 0.025, 0.03]} m={iron()} />
    </group>
  );
};

// ---------------------------------------------------------------- London in the rain (x 395-406; the facade at z -0.9, the kerb at z 2.6)
const brickTex = () => ct('twBrick', 1024, 1024, (g, r) => {
  g.fillStyle = '#5A4A3A'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 1024; x += 64) { const v = 0.75 + r() * 0.35; g.fillStyle = `rgb(${Math.round(150 * v)},${Math.round(118 * v)},${Math.round(84 * v)})`; g.fillRect(x + 2, y + 2, 60, 28); if (r() < 0.12) { g.fillStyle = 'rgba(20,10,10,0.35)'; g.fillRect(x + 2, y + 2, 60, 28); } }
  for (let i = 0; i < 80; i++) { g.globalAlpha = 0.12; g.fillStyle = '#101018'; g.fillRect(r() * 1024, r() * 1024, 4 + r() * 10, 60 + r() * 300); } g.globalAlpha = 1;
});
const stuccoTex = () => ct('twStucco', 1024, 512, (g, r) => {
  g.fillStyle = '#C8C0B0'; g.fillRect(0, 0, 1024, 512);
  for (let y = 0; y < 512; y += 64) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(0, y, 1024, 5); }
  for (let i = 0; i < 1500; i++) { g.globalAlpha = 0.08; g.fillStyle = r() < 0.5 ? '#3A3A40' : '#FFFFFF'; g.fillRect(r() * 1024, r() * 512, 2 + r() * 14, 1 + r() * 3); }
  for (let i = 0; i < 40; i++) { g.globalAlpha = 0.15; g.fillStyle = '#2A2A30'; g.fillRect(r() * 1024, 0, 3 + r() * 6, 100 + r() * 400); } g.globalAlpha = 1;
});
const flagTex = () => ct('twFlags', 1024, 1024, (g, r) => {
  g.fillStyle = '#5A5A62'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 170) for (let x = (y / 170) % 2 ? -110 : 0; x < 1024; x += 220) { const v = 0.8 + r() * 0.3; g.fillStyle = `rgb(${Math.round(92 * v)},${Math.round(92 * v)},${Math.round(100 * v)})`; g.fillRect(x + 4, y + 4, 212, 162); }
  for (let i = 0; i < 2400; i++) { g.globalAlpha = 0.1; g.fillStyle = r() < 0.5 ? '#1A1A20' : '#B8B8C8'; g.fillRect(r() * 1024, r() * 1024, 2, 2); } g.globalAlpha = 1;
});
export const londonFx = (t: number): Fx[] => [
  { pos: [LAMP_L[0], 3.05, LAMP_L[2]], col: '#FFC880', i: 22, cardI: 12, rim: 2.4, shadow: true, cardCol: '#FFE0B8' },
  { pos: [LONDON[0] + 0.1, 1.4, 0.9], col: '#FFB070', i: 1.4, rim: 0.6 },
  { pos: [LONDON[0] - 3, 6, 6], col: '#6A7AD0', i: 18 + 0 * t, rim: 1.2 },
];
const London: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const L = LONDON;
  const wet = useMemo(() => { const m = tm('twPave', flagTex(), { rough: 0.14, bump: 0.6, rep: [4, 1.5] }); m.name = 'twPave'; return m; }, []);
  const road = useMemo(() => { const m = tm('twRoad', cobblesTex(), { rough: 0.12, bump: 0.8, rep: [6, 2], color: '#6A6A78' }); m.name = 'twRoad'; return m; }, []);
  const brick = tm('twBrickM', brickTex(), { rough: 0.85, bump: 1.4, rep: [3, 2] });
  const stucco = tm('twStuccoM', stuccoTex(), { rough: 0.7, bump: 0.8, rep: [2, 1] });
  const white = tm('twWhite', null, { color: '#E8E4DA', rough: 0.4 });
  const black = tm('twBlackDoor', null, { color: '#0E0E12', rough: 0.2 });
  const sand = tm('twSand', ct('twSandbag', 256, 128, (g, r) => { g.fillStyle = '#8A7A5A'; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 1500; i++) { g.globalAlpha = 0.15; g.fillStyle = r() < 0.5 ? '#3A3020' : '#C8B890'; g.fillRect(r() * 256, r() * 128, 3, 1); } g.globalAlpha = 1; }), { rough: 0.95, bump: 1.5 });
  const FZ = -0.9;
  const win = (x: number, y: number, lit: boolean) => (
    <group key={'w' + x + y} position={[L[0] + x, y, FZ + 0.01]}>
      <mesh><planeGeometry args={[0.9, 1.6]} /><meshStandardMaterial color={lit ? '#FFC880' : '#141822'} emissive={lit ? '#FFB060' : '#000000'} emissiveIntensity={lit ? 1.2 : 0} roughness={0.1} metalness={0.3} /></mesh>
      {lit && <mesh position={[0, 0, 0.005]}><planeGeometry args={[0.86, 1.5]} /><meshStandardMaterial color="#1A1A22" transparent opacity={0.85} /></mesh>}
      {[-0.45, 0.45].map((s) => <Box key={s} p={[s, 0, 0.04]} s={[0.06, 1.7, 0.08]} m={white} />)}<Box p={[0, 0.82, 0.04]} s={[1.0, 0.07, 0.08]} m={white} /><Box p={[0, -0.84, 0.06]} s={[1.05, 0.07, 0.14]} m={white} /><Box p={[0, 0, 0.03]} s={[0.92, 0.04, 0.05]} m={white} /><Box p={[0, 0, 0.03]} s={[0.04, 1.6, 0.05]} m={white} />
    </group>
  );
  return (
    <group>
      <Sky t={t} cam={cam} look={SKY_LOOK.rain} />
      {/* pavement and road, wet and mirror-dark; the kerb with its white blackout bands */}
      <mesh position={[L[0], 0, 0.85]} rotation={[-PI / 2, 0, 0]} material={wet} receiveShadow><planeGeometry args={[14, 3.5]} /></mesh>
      <mesh position={[L[0], -0.14, 6.6]} rotation={[-PI / 2, 0, 0]} material={road} receiveShadow><planeGeometry args={[30, 8]} /></mesh>
      {Array.from({ length: 14 }, (_, i) => <Box key={'kb' + i} p={[L[0] - 7 + i + 0.5, -0.07, 2.65]} s={[0.98, 0.14, 0.2]} m={i % 2 ? white : tm('twKerb', stoneTex('kerb', '#6A6A70'), { rough: 0.3, bump: 1 })} />)}
      {/* puddles that catch the lamp */}
      {[[0.6, 1.9, 0.9], [-1.4, 1.2, 0.6], [2.2, 0.6, 0.5], [-0.3, 4.2, 1.4]].map(([x, z, s], i) => <mesh key={'pd' + i} position={[L[0] + x, z > 2.6 ? -0.135 : 0.004, z]} rotation={[-PI / 2, 0, 0]} scale={[s, s * 0.5, 1]}><circleGeometry args={[0.5, 24]} /><meshStandardMaterial color="#1A1E30" roughness={0.02} metalness={0.9} /></mesh>)}
      {/* the terrace: rusticated stucco ground floor, stock brick above, a cornice; sash windows, one with a crack of light at the blackout */}
      <mesh position={[L[0], 1.75, FZ]} material={stucco} receiveShadow><planeGeometry args={[14, 3.5]} /></mesh>
      <mesh position={[L[0], 6.5, FZ - 0.02]} material={brick} receiveShadow><planeGeometry args={[14, 6]} /></mesh>
      <Box p={[L[0], 3.55, FZ + 0.06]} s={[14, 0.14, 0.14]} m={white} />
      {[-4.4, -2.4, 2.4, 4.4].map((x) => win(x, 1.9, false))}
      {[-4.4, -2.4, 0, 2.4, 4.4].map((x, i) => win(x, 5.0, i === 1))}
      {/* the door: black, panelled, a brass knocker and a fanlight; two steps; pilasters */}
      <group position={DOOR}>
        <mesh position={[0, 1.1, -0.34]} material={black}><planeGeometry args={[1.0, 2.2]} /></mesh>
        {[-0.25, 0.25].map((x) => [0.6, 1.5].map((y) => <Box key={x + '_' + y} p={[x, y, -0.33]} s={[0.36, 0.6, 0.02]} m={tm('twDoorPanel', null, { color: '#16161C', rough: 0.25 })} />))}
        <mesh position={[0, 1.3, -0.31]} material={brassM()} rotation={[PI / 2, 0, 0]}><torusGeometry args={[0.05, 0.01, 6, 14]} /></mesh>
        <mesh position={[0, 2.25, -0.33]}><circleGeometry args={[0.5, 24, 0, PI]} /><meshStandardMaterial color="#2A2A38" emissive="#FFA060" emissiveIntensity={0.15} roughness={0.1} /></mesh>
        {[-0.62, 0.62].map((x, i) => <Box key={i} p={[x, 1.25, -0.25]} s={[0.18, 2.5, 0.22]} m={white} />)}
        <Box p={[0, 2.62, -0.24]} s={[1.5, 0.16, 0.24]} m={white} />
        <Box p={[0, 0.07, -0.05]} s={[1.4, 0.14, 0.62]} m={tm('twStep', stoneTex('step', '#7A7A80'), { rough: 0.35, bump: 1 })} />
        <Box p={[0, 0.2, -0.22]} s={[1.3, 0.12, 0.3]} m={tm('twStep', stoneTex('step', '#7A7A80'), { rough: 0.35, bump: 1 })} />
        {/* what he left: a folded army blanket, a tin cup, a pair of worn boots */}
        <mesh position={[-0.25, 0.3, -0.25]} rotation={[0, 0.2, 0]} material={tm('twBlanket', ct('twBlanketT', 256, 128, (g, r) => { g.fillStyle = '#5A4A3A'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#3A2A20'; g.fillRect(0, 20, 256, 8); g.fillRect(0, 100, 256, 8); for (let i = 0; i < 1200; i++) { g.globalAlpha = 0.12; g.fillStyle = r() < 0.5 ? '#000' : '#C8B898'; g.fillRect(r() * 256, r() * 128, 3, 1); } g.globalAlpha = 1; }), { rough: 0.98, bump: 2 })} castShadow><boxGeometry args={[0.55, 0.09, 0.3]} /></mesh>
        <Cyl p={[0.18, 0.31, -0.2]} r0={0.04} r1={0.035} h={0.09} m={tm('twTin', null, { color: '#8A8A8A', rough: 0.4, metal: 0.8 })} />
        {[0.38, 0.5].map((x, i) => <group key={'bt' + i} position={[x, 0.2, 0.02]} rotation={[0, 0.3 + i * 0.25, i ? 0.35 : 0]}><Box p={[0, 0.06, 0]} s={[0.1, 0.12, 0.28]} m={tm('twBoot', null, { color: '#2A1E16', rough: 0.6 })} /><Box p={[0, 0.16, -0.08]} s={[0.1, 0.16, 0.1]} m={tm('twBoot', null, { color: '#2A1E16', rough: 0.6 })} /></group>)}
      </group>
      {/* sandbags against the stucco, the area railings and the basement well, a SHELTER sign, a pillar box */}
      {Array.from({ length: 10 }, (_, i) => <mesh key={'sb' + i} position={[L[0] + 1.3 + (i % 5) * 0.42 + (Math.floor(i / 5) ? 0.21 : 0), 0.13 + Math.floor(i / 5) * 0.22, FZ + 0.24]} rotation={[0, (rnd(i) - 0.5) * 0.2, 0]} scale={[1, 0.55, 0.6]} material={sand} castShadow><sphereGeometry args={[0.24, 12, 8]} /></mesh>)}
      <Railing a={[L[0] - 5.2, 0, FZ + 0.9]} b={[L[0] - 0.85, 0, FZ + 0.9]} />
      <Railing a={[L[0] + 0.85, 0, FZ + 0.9]} b={[L[0] + 1.1, 0, FZ + 0.9]} />
      <mesh position={[L[0] - 3.0, -0.01, FZ + 0.45]} rotation={[-PI / 2, 0, 0]}><planeGeometry args={[4.3, 0.85]} /><meshStandardMaterial color="#06060A" /></mesh>
      <group position={[L[0] - 1.05, 2.6, FZ + 0.03]}><mesh><planeGeometry args={[0.7, 0.3]} /><meshStandardMaterial map={ct('twShelter', 256, 110, (g) => { g.fillStyle = '#F2ECDC'; g.fillRect(0, 0, 256, 110); g.fillStyle = '#1A1A1A'; g.font = 'bold 50px Georgia, serif'; g.textAlign = 'center'; g.fillText('SHELTER', 128, 62); g.beginPath(); g.moveTo(200, 82); g.lineTo(240, 92); g.lineTo(200, 102); g.fill(); g.fillRect(140, 88, 62, 8); })} roughness={0.6} /></mesh></group>
      <group position={[L[0] + 3.4, 0, 2.2]}>
        <Cyl p={[0, 0.7, 0]} r0={0.24} h={1.4} m={tm('twPillar', null, { color: '#B81E1A', rough: 0.3 })} />
        <mesh position={[0, 1.48, 0]} material={tm('twPillar', null, { color: '#B81E1A', rough: 0.3 })}><sphereGeometry args={[0.26, 18, 10, 0, PI * 2, 0, PI / 2]} /></mesh>
        <mesh position={[0, 1.66, 0]} material={tm('twGasPatch', null, { color: '#C8C040', rough: 0.5 })}><cylinderGeometry args={[0.1, 0.14, 0.04, 16]} /></mesh>
        <Box p={[0, 1.18, 0.235]} s={[0.22, 0.03, 0.02]} m={tm('twSlot', null, { color: '#0A0A0A', rough: 0.5 })} />
      </group>
      {/* the gas lamp, its post painted with white bands for the blackout, the lantern hooded and dimmed */}
      <group position={LAMP_L}>
        <Cyl p={[0, 1.4, 0]} r0={0.06} r1={0.045} h={2.8} m={iron()} />
        {[0.3, 0.7].map((y, i) => <Cyl key={i} p={[0, y, 0]} r0={0.065} h={0.16} m={white} />)}
        <Box p={[0, 2.82, 0]} s={[0.4, 0.04, 0.04]} m={iron()} />
        <mesh position={[0, 3.05, 0]} material={tm('twLampGlass', null, { color: '#FFE0B0', emissive: '#FFB060', emi: 4, transparent: true, opacity: 0.9 })}><cylinderGeometry args={[0.13, 0.09, 0.32, 6]} /></mesh>
        <mesh position={[0, 3.28, 0]} material={iron()}><coneGeometry args={[0.22, 0.16, 6]} /></mesh>
        <Glow p={[0, 3.0, 0]} s={1.8} col="#FFC070" o={0.55} cam={[cam[0] - LAMP_L[0], cam[1] - 3.0, cam[2] - LAMP_L[2]]} />
      </group>
      <Rain t={t} cam={cam} n={1100} o={0.3} />
      {/* splashes on the pavement */}
      {Array.from({ length: 30 }, (_, i) => { const u = (t * 2.2 + rnd(i * 3.1)) % 1; return <mesh key={'sp' + i} position={[L[0] + (rnd(i) - 0.5) * 6, 0.008, -0.4 + rnd(i * 7) * 3]} rotation={[-PI / 2, 0, 0]} scale={0.02 + u * 0.08}><ringGeometry args={[0.8, 1, 12]} /><meshBasicMaterial color="#C8D0F0" transparent opacity={0.5 * (1 - u)} depthWrite={false} /></mesh>; })}
      {/* the open umbrellas of the passers-by are part of their cards; add drips off the window cornice */}
      <Box p={[L[0], 3.62, FZ + 0.12]} s={[14, 0.03, 0.06]} m={white} />
    </group>
  );
};

// ---------------------------------------------------------------- the Huelva waterfront before dawn (the facade at z 12)
const limeTex = (k: number) => ct('twLime' + k, 1024, 1024, (g, r) => {
  g.fillStyle = ['#F2EEE4', '#F0E6D2', '#EEF0EA'][k % 3]; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 3000; i++) { g.globalAlpha = 0.06; g.fillStyle = r() < 0.5 ? '#8A8070' : '#FFFFFF'; g.beginPath(); g.arc(r() * 1024, r() * 1024, 2 + r() * 10, 0, 7); g.fill(); }
  for (let i = 0; i < 30; i++) { g.globalAlpha = 0.12; g.fillStyle = '#6A6050'; g.fillRect(r() * 1024, r() * 1024, 4, 80 + r() * 200); }
  g.globalAlpha = 1; g.fillStyle = k % 2 ? '#D8A040' : '#C8803A'; g.fillRect(0, 980, 1024, 44); g.fillRect(0, 0, 1024, 30);
});
export const harbourFx = (): Fx[] => [
  { pos: [HARB[0] - 2.2, QUAY_Y + 4.1, FACADE_Z - 3.2], col: '#FFC070', i: 14, cardI: 9, rim: 1.0, shadow: true, cardCol: '#FFE0B8' },
  { pos: [HARB[0] + 0.5, BALC_Y + 1.2, FACADE_Z + 0.4], col: '#FFC880', i: 4.5, cardI: 2.5, rim: 2.4, cardCol: '#FFE0B8' },
  { pos: [HARB[0] - 3.2, BALC_Y - 0.6, FACADE_Z - 0.6], col: '#FFB870', i: 6, rim: 1.2 },
  { pos: [HARB[0] - 4, BALC_Y + 3, FACADE_Z - 14], col: '#8A90D8', i: 60, rim: 1.4 },
];
const Huelva: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const H = HARB, FZ = FACADE_Z;
  const shutter = tm('twShutter', ct('twShutterT', 128, 256, (g) => { g.fillStyle = '#2E5A3E'; g.fillRect(0, 0, 128, 256); for (let y = 6; y < 256; y += 12) { g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(4, y, 120, 4); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(4, y + 4, 120, 2); } g.strokeStyle = '#1A3A26'; g.lineWidth = 6; g.strokeRect(3, 3, 122, 250); }), { rough: 0.6, bump: 0.6 });
  const roof = tm('twRoof', ct('twRoofT', 512, 256, (g, r) => { g.fillStyle = '#A8583A'; g.fillRect(0, 0, 512, 256); for (let y = 0; y < 256; y += 24) for (let x = (y / 24) % 2 ? -16 : 0; x < 512; x += 32) { g.fillStyle = `rgba(${120 + r() * 60},${50 + r() * 30},${30},0.8)`; g.beginPath(); g.ellipse(x + 16, y + 12, 15, 12, 0, 0, PI); g.fill(); } }), { rough: 0.7, bump: 1.4 });
  const houses: [number, number, number][] = [[-7.6, 3, 9.2], [-3.9, 1, 11.6], [0, 0, 9.0], [3.8, 2, 10.4], [7.6, 1, 8.4]];
  return (
    <group>
      <Sky t={t} cam={cam} look={SKY_LOOK.predawn} />
      <Water t={t} cam={cam} look={SEA_LOOK.predawn} y={0} />
      {/* the quay and the street along it: stone setts, a kerb, bollards, moored boats in the dark water below */}
      <mesh position={[H[0], QUAY_Y, FZ - 4.5]} rotation={[-PI / 2, 0, 0]} material={tm('twSetts', cobblesTex(), { rough: 0.5, bump: 1, rep: [10, 4], color: '#A8A0A0' })} receiveShadow><planeGeometry args={[30, 9]} /></mesh>
      <Box p={[H[0], QUAY_Y / 2, FZ - 9.05]} s={[30, QUAY_Y, 0.3]} m={tm('twQuay', stoneTex('quay', '#8A8478'), { rough: 0.9, bump: 2, rep: [8, 1] })} />
      {[-6, -2, 2, 6].map((x, i) => <Cyl key={'bo' + i} p={[H[0] + x, QUAY_Y + 0.25, FZ - 8.7]} r0={0.14} r1={0.11} h={0.5} m={iron()} />)}
      {/* the house fronts: whitewash with ochre bands, green shutters, iron balconies, tiled eaves; one balcony is the agent's */}
      {houses.map(([x, k, h], i) => (
        // each house is built facing local +z and turned round to face the quay (world -z)
        <group key={'h' + i} position={[H[0] + x, QUAY_Y, FZ]} rotation={[0, PI, 0]}>
          <mesh position={[0, h / 2, 0]} material={tm('twLimeM' + k, limeTex(k), { rough: 0.9, bump: 0.6 })} receiveShadow><planeGeometry args={[3.7, h]} /></mesh>
          <mesh position={[0, h + 0.25, -0.35]} rotation={[-1.15, 0, 0]} material={roof}><planeGeometry args={[3.9, 1.1]} /></mesh>
          <Box p={[0, h + 0.05, 0.12]} s={[3.8, 0.12, 0.26]} m={tm('twEave', null, { color: '#E8E0D0', rough: 0.7 })} />
          {[1.35, BALC_Y - QUAY_Y + 0.85, BALC_Y - QUAY_Y + 3.65].filter((y) => y < h - 0.8).map((y, f) => [-0.95, 0.95].map((dx, j) => {
            const agentHouse = i === 2 && f === 1, lit = agentHouse || (i * 7 + f * 3 + j) % 5 === 0;
            return (
              <group key={f + '_' + j} position={[dx, y, 0.01]}>
                <mesh><planeGeometry args={[0.8, 1.6]} /><meshStandardMaterial color={lit ? '#FFC880' : '#1A1E2A'} emissive={lit ? '#FFA858' : '#000'} emissiveIntensity={lit ? 1.4 : 0} roughness={0.2} /></mesh>
                {!agentHouse && <><mesh position={[-0.42, 0, 0.03]} rotation={[0, 0.35, 0]} material={shutter}><planeGeometry args={[0.42, 1.6]} /></mesh><mesh position={[0.42, 0, 0.03]} rotation={[0, -0.35, 0]} material={shutter}><planeGeometry args={[0.42, 1.6]} /></mesh></>}
                {agentHouse && <><mesh position={[-0.55, 0, 0.02]} rotation={[0, 1.1, 0]} material={shutter}><planeGeometry args={[0.42, 1.6]} /></mesh><mesh position={[0.55, 0, 0.02]} rotation={[0, -1.1, 0]} material={shutter}><planeGeometry args={[0.42, 1.6]} /></mesh></>}
                <Box p={[0, 0.86, 0.04]} s={[1.0, 0.1, 0.08]} m={tm('twTrim', null, { color: '#D8A040', rough: 0.7 })} />
                {f >= 1 && !(agentHouse && j === 1) && <group position={[agentHouse ? 0.95 : 0, -0.85, 0]}>
                  {(() => { const W = agentHouse ? 3.0 : 1.3; return <>
                    <Box p={[0, -0.04, 0.36]} s={[W, 0.08, 0.72]} m={tm('twBalc', stoneTex('balc', '#D8D0C0'), { rough: 0.8 })} />
                    <Box p={[0, -0.12, 0.66]} s={[W, 0.08, 0.1]} m={tm('twBalcEdge', null, { color: '#C8BCA8', rough: 0.8 })} />
                    <Railing a={[-W / 2 + 0.03, 0, 0.69]} b={[W / 2 - 0.03, 0, 0.69]} h={0.95} step={0.1} />
                    {[-W / 2 + 0.03, W / 2 - 0.03].map((sx) => <Railing key={sx} a={[sx, 0, 0.69]} b={[sx, 0, 0.03]} h={0.95} step={0.1} />)}
                    {!agentHouse && (i + j) % 2 === 0 && [0, 1].map((pp) => <group key={pp} position={[-0.4 + pp * 0.8, 0.09, 0.5]}><Cyl p={[0, 0, 0]} r0={0.08} r1={0.06} h={0.18} m={tm('twPot', null, { color: '#B8603A', rough: 0.8 })} /><Bush p={[0, 0.1, 0]} s={0.18} seed={i + pp + j} col="#3A6A3A" flowers="#D83A4A" /></group>)}
                    {agentHouse && <group position={[1.15, 0.09, 0.45]}><Cyl p={[0, 0, 0]} r0={0.1} r1={0.07} h={0.2} m={tm('twPot', null, { color: '#B8603A', rough: 0.8 })} /><Bush p={[0, 0.12, 0]} s={0.22} seed={31} col="#3A6A3A" flowers="#E8E0F0" /></group>}
                  </>; })()}
                </group>}
              </group>
            );
          }))}
          {/* a lamp on a wall bracket, still lit */}
          {i % 2 === 1 && <group position={[1.7, 2.6, 0.3]}><Box p={[0, 0, -0.15]} s={[0.04, 0.04, 0.35]} m={iron()} /><mesh position={[0, -0.15, 0]} material={tm('twWallLamp', null, { color: '#FFE0B0', emissive: '#FFB060', emi: 3 })}><cylinderGeometry args={[0.07, 0.05, 0.2, 6]} /></mesh><Glow p={[0, -0.15, 0]} s={1.0} col="#FFC070" o={0.5} cam={[-(cam[0] - H[0] - x) - 1.7, cam[1] - QUAY_Y - 2.6, -(cam[2] - FZ) - 0.3]} /></group>}
        </group>
      ))}
      {/* a harbour lamp post on the quay, in front of the agent's balcony */}
      <group position={[H[0] - 2.2, QUAY_Y, FZ - 3.2]}>
        <Cyl p={[0, 1.9, 0]} r0={0.07} r1={0.05} h={3.8} m={iron()} />
        <Cyl p={[0, 0.15, 0]} r0={0.14} h={0.3} m={iron()} />
        <Box p={[0, 3.85, 0]} s={[0.3, 0.05, 0.05]} m={iron()} />
        <mesh position={[0, 4.1, 0]} material={tm('twQuayLamp', null, { color: '#FFE0B0', emissive: '#FFB060', emi: 4, transparent: true, opacity: 0.92 })}><cylinderGeometry args={[0.15, 0.1, 0.36, 6]} /></mesh>
        <mesh position={[0, 4.36, 0]} material={iron()}><coneGeometry args={[0.24, 0.18, 6]} /></mesh>
        <Glow p={[0, 4.1, 0]} s={2.2} col="#FFC070" o={0.6} cam={[cam[0] - (H[0] - 2.2), cam[1] - (QUAY_Y + 4.1), cam[2] - (FZ - 3.2)]} />
      </group>
      {/* the bell tower behind the roofs, palms along the quay, gulls */}
      <group position={[H[0] + 5.5, QUAY_Y, FZ + 9]}>
        <Box p={[0, 7, 0]} s={[2.2, 14, 2.2]} m={tm('twTower', limeTex(1), { rough: 0.9 })} />
        <Box p={[0, 14.6, 0]} s={[2.4, 1.2, 2.4]} m={tm('twTower', limeTex(1), { rough: 0.9 })} />
        <mesh position={[0, 15.9, 0]} material={tm('twTile', null, { color: '#3A6A9A', rough: 0.3 })}><coneGeometry args={[1.4, 1.6, 4]} /></mesh>
        <mesh position={[0, 14.6, 1.21]}><planeGeometry args={[0.8, 0.9]} /><meshStandardMaterial color="#141418" /></mesh>
      </group>
      {[-10, -3.5, 3.5, 10].map((x, i) => <group key={'palm' + i} position={[H[0] + x, QUAY_Y, FZ - 7.5]}>
        <Cyl p={[0, 2.6, 0]} r0={0.16} r1={0.12} h={5.2} m={tm('twPalm', null, { color: '#6A5A44', rough: 0.9, bump: 2 })} />
        {Array.from({ length: 9 }, (_, k) => { const a = (k / 9) * PI * 2; return <mesh key={k} position={[Math.cos(a) * 0.9, 5.15, Math.sin(a) * 0.9]} rotation={[Math.sin(a) * 0.9, -a, Math.cos(a) * 0.9 * 0]} material={tm('twFrond', null, { color: '#2A4A2A', rough: 0.8, side: THREE.DoubleSide })}><planeGeometry args={[1.9, 0.35]} /></mesh>; })}
      </group>)}
      <Gulls t={t} cam={cam} list={[[H[0] - 6, 11, FZ - 4, 0], [H[0] + 4, 13, FZ - 2, 2.1]]} />
    </group>
  );
};

// ---------------------------------------------------------------- the cemetery at sunrise (the grave at z -2.2, the white wall at z -6.2, the sea far below)
export const graveFx = (): Fx[] => [
  { dir: SKY_LOOK.grave.ld, at: [GRAVEP[0], 0.5, GRAVEP[2]], box: 7, col: '#FFD8A8', i: 2.6, cardI: 2.2, rim: 2, shadow: true, cardCol: '#FFE8C8' },
  { pos: [GRAVE[0] + 1.6, 3.2, GRAVE[2] + 3.5], col: '#C8C4F0', i: 26 },
  { pos: [GRAVE[0] - 0.6, 2.2, WALL_Z + 3.2], col: '#E0D8F4', i: 8 },
];
// white marble: a soft warm white with faint grey veins and no joints
const marbleTex = (k: string, base: string) => ct('twMarble' + k, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(120,118,128,0.22)'; g.lineWidth = 1 + r() * 2.5; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k2 = 0; k2 < 8; k2++) { x += (r() - 0.5) * 120; y += 20 + r() * 50; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 3000; i++) { g.globalAlpha = 0.05; g.fillStyle = r() < 0.5 ? '#8A8A90' : '#FFFFFF'; g.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 6); }
  g.globalAlpha = 1;
});
const Cemetery: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const G = GRAVE, n = shotNo(t);
  const marble = tm('twMarbleM', marbleTex('w', '#EEEBE6'), { rough: 0.28, bump: 0.15 });
  const lime = tm('twWallLime', limeTex(0), { rough: 0.9, bump: 0.8, rep: [3, 1] });
  const gravel = tm('twGravel', ct('twGravelT', 512, 512, (g, r) => { g.fillStyle = '#C8BCA8'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { const v = 0.75 + r() * 0.35; g.fillStyle = `rgb(${Math.round(210 * v)},${Math.round(198 * v)},${Math.round(178 * v)})`; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, 7); g.fill(); } }), { rough: 0.95, bump: 2, rep: [8, 8] });
  // niches in the wall: rows of marble plaques, some with flowers in little vases (illegible names)
  const niche = (x: number, y: number, k: number) => (
    <group key={'n' + x + '_' + y} position={[G[0] + x, y, WALL_Z + 0.21]}>
      <mesh material={tm('twPlaque' + (k % 3), marbleTex('p' + (k % 3), ['#E8E4DC', '#DCD6CC', '#F0ECE4'][k % 3]), { rough: 0.35, bump: 0.2 })}><planeGeometry args={[0.62, 0.5]} /></mesh>
      {[0, 1, 2].map((l) => <Box key={l} p={[0, 0.1 - l * 0.08, 0.004]} s={[0.36 - l * 0.08, 0.012, 0.004]} m={tm('twEngrave', null, { color: '#9A9488', rough: 0.6 })} />)}
      {k % 3 === 0 && <group position={[0.2, -0.22, 0.05]}><Cyl p={[0, 0, 0]} r0={0.025} h={0.08} m={brassM()} /><Bush p={[0, 0.06, 0]} s={0.07} seed={k} col="#3A6A3A" flowers={k % 2 ? '#E83A4A' : '#F2E8F0'} /></group>}
    </group>
  );
  return (
    <group>
      <Sky t={t} cam={cam} look={SKY_LOOK.grave} />
      <Orb cam={cam} dir={SKY_LOOK.grave.ld} col="#FFE6B8" r={18} glow={7} />
      <Water t={t} cam={cam} look={SEA_LOOK.grave} y={SEA_DROP} name="graveSea" />
      <Coast c={[G[0], SEA_DROP, G[2]]} yaw={2.6} w={900} col="#C8A8A0" d={600} h={10} seed={4} />
      {/* the ground: pale gravel paths, the plot, a cliff dropping to the sea beyond the wall */}
      <mesh position={[G[0], 0, G[2] + 1]} rotation={[-PI / 2, 0, 0]} material={gravel} receiveShadow><planeGeometry args={[24, 15]} /></mesh>
      <mesh position={[G[0], SEA_DROP / 2, WALL_Z - 1.6]} rotation={[0.18, 0, 0]} material={tm('twCliff', stoneTex('cliff', '#B8A088'), { rough: 0.95, bump: 3, rep: [6, 3] })}><planeGeometry args={[60, -SEA_DROP + 4]} /></mesh>
      <mesh position={[G[0], -0.02, WALL_Z - 0.8]} rotation={[-PI / 2, 0, 0]} material={tm('twScrub', null, { color: '#8A8A5A', rough: 1 })}><planeGeometry args={[60, 1.6]} /></mesh>
      {/* the white wall of niches, capped with tiles */}
      <mesh position={[G[0], 1.1, WALL_Z]} material={lime} receiveShadow castShadow><boxGeometry args={[20, 2.2, 0.4]} /></mesh>
      <Box p={[G[0], 2.26, WALL_Z]} s={[20.2, 0.12, 0.55]} m={tm('twCap', null, { color: '#B8603A', rough: 0.7 })} />
      {Array.from({ length: 24 }, (_, i) => niche(-5.4 + (i % 12) * 0.72 + (i % 12 >= 6 ? 1.2 : 0), 0.62 + Math.floor(i / 12) * 0.62, i))}
      {/* cypresses and a bush or two along the path */}
      {[[-3.4, -4.6, 6.5], [3.2, -4.8, 7.2], [-6.5, -1.0, 6], [6.4, -0.5, 6.8], [-5.0, 3.5, 5.5]].map(([x, z, h], i) => <Cypress key={'cy' + i} p={[G[0] + x, 0, G[2] + z]} h={h} seed={i + 3} t={t} />)}
      <OliveTree p={[G[0] + 5.2, 0, G[2] + 3.8]} s={1.1} seed={9} t={t} />
      {/* the grave: a marble kerb round white chippings, the headstone (its inscription too worn to read), red carnations */}
      <group position={GRAVEP}>
        <Box p={[0, 0.08, 0]} s={[1.0, 0.16, 2.0]} m={marble} />
        <mesh position={[0, 0.165, 0]} rotation={[-PI / 2, 0, 0]} material={tm('twChips', null, { color: '#F4F2EC', rough: 0.8, bump: 2 })}><planeGeometry args={[0.84, 1.84]} /></mesh>
        <group position={[0, 0.16, -0.95]}>
          <Box p={[0, 0.48, 0]} s={[0.78, 0.96, 0.12]} m={marble} />
          <mesh position={[0, 0.96, 0]} material={marble} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.39, 0.39, 0.12, 28, 1, false, -PI / 2, PI]} /></mesh>
          <mesh position={[0, 1.02, 0.062]}><planeGeometry args={[0.07, 0.24]} /><meshStandardMaterial color="#B8B2A8" roughness={0.6} /></mesh>
          <mesh position={[0, 1.04, 0.062]}><planeGeometry args={[0.18, 0.06]} /><meshStandardMaterial color="#B8B2A8" roughness={0.6} /></mesh>
          {[0.72, 0.62, 0.52, 0.4, 0.3].map((y, l) => <Box key={l} p={[0, y, 0.062]} s={[0.5 - (l % 2) * 0.12, 0.02, 0.003]} m={tm('twEngrave', null, { color: '#9A9488', rough: 0.6 })} />)}
        </group>
        {Array.from({ length: 9 }, (_, i) => <group key={'fl' + i} position={[-0.25 + (i % 3) * 0.06 + (rnd(i) - 0.5) * 0.04, 0.2, -0.6 + Math.floor(i / 3) * 0.05]} rotation={[PI / 2 - 0.25, 0, (rnd(i * 3) - 0.5) * 0.6]}>
          <Cyl p={[0, 0, -0.12]} r0={0.003} h={0.26} m={tm('twStem', null, { color: '#3A6A3A', rough: 0.8 })} rot={[PI / 2, 0, 0]} />
          <mesh position={[0, 0.0, 0.01]} material={tm('twCarn', null, { color: '#D82A3A', rough: 0.8, bump: 2 })}><sphereGeometry args={[0.025, 10, 8]} /></mesh>
        </group>)}
        <Cyl p={[0.28, 0.24, -0.7]} r0={0.04} r1={0.035} h={0.16} m={tm('twVase', null, { color: '#D8D4CC', rough: 0.3 })} />
        <Bush p={[0.28, 0.34, -0.7]} s={0.12} seed={12} col="#3A6A3A" flowers="#F2ECE8" />
      </group>
      {/* neighbouring graves */}
      {[[-1.6, -2.4], [1.6, -2.2], [-1.6, 0.6], [1.7, 0.7]].map(([x, z], i) => <group key={'og' + i} position={[G[0] + x, 0, G[2] + z]}><Box p={[0, 0.07, 0]} s={[0.9, 0.14, 1.8]} m={marble} /><Box p={[0, 0.5, -0.85]} s={[0.6, 0.75, 0.1]} m={tm('twOldStone', marbleTex('old', '#D2CCC0'), { rough: 0.6, bump: 0.5 })} /></group>)}
      <Gulls t={t} cam={cam} list={[[G[0] - 8, 4 + (n === 26 ? 2 : 0), G[2] - 14, 0], [G[0] + 6, 6, G[2] - 22, 1.4], [G[0] - 2, 8, G[2] - 30, 2.8]]} />
    </group>
  );
};

export const Town: React.FC<{ t: number; cam: V3; set: string }> = ({ t, cam, set }) => (set === 'london' ? <London t={t} cam={cam} /> : set === 'harbour' ? <Huelva t={t} cam={cam} /> : <Cemetery t={t} cam={cam} />);
export const townFx = (t: number, set: string): Fx[] => (set === 'london' ? londonFx(t) : set === 'harbour' ? harbourFx() : graveFx());
export const _tw = [T, clamp, Smoke, plasterTex];
