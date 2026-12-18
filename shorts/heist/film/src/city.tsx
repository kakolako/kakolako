// Antwerp's diamond quarter at night (references in PRODUCTION_BRIEF.md): a narrow street of wet setts between Flemish
// brick houses with stepped and bell gables, shopfronts with roll shutters, and the diamond centre, a 1970s block of concrete
// bands and dark glass with a lit lobby, bollards and a camera pole in front. Sodium lamps on wall brackets. The getaway car
// parked at the kerb (S16, its tailgate up, bin bags inside).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, CITY, CTY, CENTRE, CAR, shotNo, rnd, sprog } from './cues';
import type { Fx } from './fx';
import { tm } from './tex3';
import { ct } from './tex2';
import { Box, Cyl, Glow } from './icekit';
import { Sky } from './sky';
import { Car } from './car';

const PI = Math.PI;
const X0 = CITY[0] - CTY.w / 2, X1 = CITY[0] + CTY.w / 2;   // the kerb lines
const shadeC = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };

// ---------------------------------------------------------------- textures
const settsTex = () => ct('cSetts', 1024, 1024, (g, r) => {
  g.fillStyle = '#2A2830'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 32) for (let x = (y / 32) % 2 ? 22 : 0; x < 1024; x += 44) { const k = 0.75 + r() * 0.5; g.fillStyle = shadeC('#5A5660', k); g.beginPath(); g.roundRect(x + 2, y + 2, 40, 28, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 6, y + 5, 30, 4); }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(10,10,20,0.35)'; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 30 + r() * 90, 12 + r() * 30, r() * 3, 0, 7); g.fill(); }   // puddles (darker, glossier)
});
const paveTex = () => ct('cPave', 512, 512, (g, r) => {
  g.fillStyle = '#5A5862'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) { g.fillStyle = shadeC('#6E6C76', 0.85 + r() * 0.3); g.fillRect(x + 2, y + 2, 60, 60); }
  for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.15})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
const brickTex = (base: string, seed: number) => ct('cBrick' + base + seed, 512, 512, (g, r) => {
  g.fillStyle = shadeC(base, 0.62); g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < 512; x += 32) { g.fillStyle = shadeC(base, 0.78 + r() * 0.4); g.fillRect(x + 1, y + 1, 30, 14); }
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(20,20,30,${0.05 + r() * 0.1})`; g.fillRect(r() * 512, 0, 6 + r() * 30, 512); }   // rain streaks
});
// a narrow house front: stone-dressed windows (a few lit), a shopfront with a roll shutter or a lit window at the street
const houseTex = (seed: number, floors: number, shop: number) => ct('cHouse' + seed + floors + shop, 512, 1024, (g, r) => {
  const H = 1024, fh = (H - 200) / floors;
  g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 512, H);
  for (let fl = 0; fl < floors; fl++) for (let c = 0; c < 2; c++) {
    const x = 90 + c * 220, y = 40 + fl * fh, w = 110, h = fh * 0.62, lit = rnd(seed * 31 + fl * 7 + c) < 0.35;
    g.fillStyle = '#D8D0BC'; g.fillRect(x - 10, y - 12, w + 20, h + 26);   // stone dressings
    g.fillStyle = lit ? (rnd(seed + fl + c * 3) < 0.7 ? '#FFC46A' : '#C8D8FF') : '#12142A'; g.fillRect(x, y, w, h);
    if (lit) { g.fillStyle = 'rgba(255,240,210,0.55)'; g.fillRect(x + 6, y + 6, w - 12, h * 0.35); g.fillStyle = 'rgba(120,60,30,0.6)'; g.fillRect(x, y, 18, h); g.fillRect(x + w - 18, y, 18, h); }   // curtains
    g.fillStyle = '#E8E2D2'; g.fillRect(x + w / 2 - 3, y, 6, h); g.fillRect(x, y + h * 0.35, w, 5);
  }
  // ground floor
  if (shop === 1) { g.fillStyle = '#5A5C66'; g.fillRect(40, H - 190, 432, 190); g.strokeStyle = '#3A3C44'; g.lineWidth = 3; for (let y = H - 186; y < H; y += 9) { g.beginPath(); g.moveTo(42, y); g.lineTo(470, y); g.stroke(); } g.fillStyle = '#1A1A22'; g.fillRect(40, H - 236, 432, 40); g.fillStyle = '#E8C060'; g.font = '800 30px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText(['DIAMANTSLIJPERIJ', 'JUWELEN · BIJOUX', 'GOLD & DIAMONDS', 'DIAMOND TOOLS'][seed % 4], 256, H - 205); }
  else if (shop === 2) { g.fillStyle = '#FFD890'; g.fillRect(50, H - 200, 300, 170); g.fillStyle = 'rgba(80,40,20,0.5)'; for (let k = 0; k < 6; k++) g.fillRect(70 + k * 48, H - 120, 30, 60); g.fillStyle = '#2A1A12'; g.fillRect(380, H - 210, 90, 210); g.fillStyle = '#1A1A22'; g.fillRect(40, H - 246, 432, 40); g.fillStyle = '#FFFFFF'; g.font = '800 28px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText(['CAFÉ', 'FRITUUR', 'BAKKERIJ'][seed % 3], 256, H - 216); }
  else { g.fillStyle = '#2A1A12'; g.fillRect(190, H - 230, 130, 230); g.fillStyle = '#C8A050'; g.beginPath(); g.arc(300, H - 110, 6, 0, 7); g.fill(); g.fillStyle = '#12142A'; g.fillRect(60, H - 200, 100, 140); g.fillRect(350, H - 200, 100, 140); }
});
const houseEmi = (seed: number, floors: number, shop: number) => ct('cHouseE' + seed + floors + shop, 512, 1024, (g) => {
  const H = 1024, fh = (H - 200) / floors; g.fillStyle = '#000'; g.fillRect(0, 0, 512, H);
  for (let fl = 0; fl < floors; fl++) for (let c = 0; c < 2; c++) { const x = 90 + c * 220, y = 40 + fl * fh, w = 110, h = fh * 0.62; if (rnd(seed * 31 + fl * 7 + c) < 0.35) { g.fillStyle = rnd(seed + fl + c * 3) < 0.7 ? '#FFB050' : '#90A8FF'; g.fillRect(x + 18, y, w - 36, h); } }
  if (shop === 2) { g.fillStyle = '#FFC070'; g.fillRect(50, H - 200, 300, 170); }
  if (shop === 1) { g.fillStyle = '#C89030'; g.fillRect(60, H - 232, 392, 32); }
});
const centreTex = () => ct('cCentre', 1024, 2048, (g, r) => {
  g.fillStyle = '#8A8478'; g.fillRect(0, 0, 1024, 2048);
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,36,30' : '220,214,200'},${0.05 + r() * 0.08})`; g.fillRect(r() * 1024, r() * 2048, 2 + r() * 4, 2 + r() * 4); }
  for (let fl = 0; fl < 7; fl++) { const y = 80 + fl * 250; g.fillStyle = '#10141E'; g.fillRect(0, y, 1024, 150); for (let x = 0; x < 1024; x += 128) { g.fillStyle = '#6A6E76'; g.fillRect(x, y, 8, 150); } for (let x = 0; x < 1024; x += 128) if (rnd(fl * 9 + x) < 0.25) { g.fillStyle = '#9AB0E0'; g.fillRect(x + 12, y + 8, 108, 134); } }
});
const centreEmi = () => ct('cCentreE', 1024, 2048, (g) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 2048);
  for (let fl = 0; fl < 7; fl++) { const y = 80 + fl * 250; for (let x = 0; x < 1024; x += 128) if (rnd(fl * 9 + x) < 0.25) { g.fillStyle = '#7A90C8'; g.fillRect(x + 12, y + 8, 108, 134); } }
});
const signTex = () => ct('cCentreSign', 1024, 160, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 160); g.fillStyle = '#FFFFFF'; g.font = '800 92px "Open Sans", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DIAMOND CENTRE', 512, 84); });

const brickM = (base: string, seed: number) => tm('cBrickM' + base + seed, brickTex(base, seed), { rough: 0.8, rep: [3, 6], bump: 1.0 });

// ---------------------------------------------------------------- the houses
type House = { side: number; z0: number; w: number; h: number; base: string; gable: 'step' | 'bell' | 'flat'; seed: number; shop: number };
const HOUSES: House[] = (() => {
  const L: House[] = []; const cols = ['#8A3A2A', '#9A5A3A', '#6A3A30', '#B8A890', '#7A4A3A', '#A87050', '#D0C8B8', '#5A3A34'];
  for (const side of [-1, 1]) { let z = 30; let k = 0; while (z > -110) { const w = 4.5 + 2.5 * rnd(side * 31 + k), seed = k * 7 + (side > 0 ? 3 : 0);
    if (side > 0 && z - w < CENTRE.z1 - 0.5 && z > CENTRE.z0 + 0.5) { z = CENTRE.z1 - 0.5; k++; continue; }
    if (side > 0 && z > CENTRE.z0 && z - w < CENTRE.z0) { z = CENTRE.z0; continue; }
    L.push({ side, z0: z, w, h: 10 + 6 * rnd(seed * 1.7), base: cols[(seed + k) % cols.length], gable: (['step', 'bell', 'flat', 'step'] as const)[(seed + k) % 4], seed, shop: (seed + k) % 3 }); z -= w; k++; } }
  return L;
})();
const gableShape = (w: number, kind: House['gable']) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0);
  if (kind === 'step') { const n = 5, sw = w / (2 * n + 1); for (let i = 0; i < n; i++) { s.lineTo(-w / 2 + sw * i, 0.9 * (i + 1)); s.lineTo(-w / 2 + sw * (i + 1), 0.9 * (i + 1)); } s.lineTo(-w / 2 + sw * n, 0.9 * (n + 1)); s.lineTo(w / 2 - sw * n, 0.9 * (n + 1)); for (let i = n - 1; i >= 0; i--) { s.lineTo(w / 2 - sw * (i + 1), 0.9 * (i + 1)); s.lineTo(w / 2 - sw * i, 0.9 * (i + 1)); } }
  else if (kind === 'bell') { s.lineTo(-w / 2, 0.4); s.bezierCurveTo(-w / 2, 2.2, -w / 4, 2.4, -w / 6, 3.6); s.lineTo(-w / 6, 4.4); s.quadraticCurveTo(0, 5.0, w / 6, 4.4); s.lineTo(w / 6, 3.6); s.bezierCurveTo(w / 4, 2.4, w / 2, 2.2, w / 2, 0.4); }
  else { s.lineTo(-w / 2, 0.6); s.lineTo(w / 2, 0.6); }
  s.lineTo(w / 2, 0); s.closePath(); return s;
};
const HouseM: React.FC<{ h: House }> = ({ h }) => {
  const x = h.side < 0 ? X0 - 1.9 : X1 + 1.9, zc = h.z0 - h.w / 2, face = h.side < 0 ? 1 : -1;
  const gGeo = useMemo(() => { const g = new THREE.ExtrudeGeometry(gableShape(h.w, h.gable), { depth: 0.3, bevelEnabled: false }); return g; }, [h.w, h.gable]);
  return (
    <group position={[x, 0, zc]}>
      {/* the body (a deep box), the front face with windows, the gable on top, a cornice and a stone plinth */}
      <Box p={[-face * 4, h.h / 2, 0]} s={[8, h.h, h.w - 0.02]} m={brickM(h.base, h.seed)} />
      <mesh position={[face * 0.012, h.h / 2, 0]} rotation={[0, face * PI / 2, 0]}><planeGeometry args={[h.w, h.h]} /><meshStandardMaterial map={houseTex(h.seed, Math.max(2, Math.round(h.h / 3.2) - 1), h.shop)} transparent alphaTest={0.1} emissiveMap={houseEmi(h.seed, Math.max(2, Math.round(h.h / 3.2) - 1), h.shop)} emissive="#FFFFFF" emissiveIntensity={1.4} roughness={0.5} toneMapped /></mesh>
      <mesh geometry={gGeo} position={[0, h.h, 0]} rotation={[0, face * PI / 2, 0]} material={brickM(h.base, h.seed)} castShadow />
      <Box p={[face * 0.06, h.h, 0]} s={[0.16, 0.14, h.w]} m={tm('cStone', null, { color: '#D8D0BC', rough: 0.7, bump: 0.4 })} />
      <Box p={[face * 0.04, 0.25, 0]} s={[0.1, 0.5, h.w]} m={tm('cPlinth', null, { color: '#4A4A52', rough: 0.7 })} />
      {/* a roof behind the gable */}
      <mesh position={[-face * 3.2, h.h + 1.6, 0]} rotation={[0, 0, face * 0.62]} material={tm('cSlate', null, { color: '#2A2C38', rough: 0.6 })}><boxGeometry args={[0.1, 7, h.w - 0.2]} /></mesh>
    </group>
  );
};

// the diamond centre: a 1970s block of exposed-aggregate bands and dark glass, set back behind a forecourt with bollards
const Centre: React.FC<{ cam: V3 }> = ({ cam }) => {
  const x = X1 + 2.6, d = 14, zc = (CENTRE.z0 + CENTRE.z1) / 2, len = CENTRE.z0 - CENTRE.z1;
  return (
    <group>
      <Box p={[x + d / 2, CENTRE.h / 2, zc]} s={[d, CENTRE.h, len]} m={tm('cCentreSide', null, { color: '#6E6A62', rough: 0.85 })} />
      <mesh position={[x - 0.01, CENTRE.h / 2 + 2, zc]} rotation={[0, -PI / 2, 0]}><planeGeometry args={[len, CENTRE.h - 4]} /><meshStandardMaterial map={centreTex()} emissiveMap={centreEmi()} emissive="#FFFFFF" emissiveIntensity={1.3} roughness={0.45} metalness={0.2} /></mesh>
      {/* the recessed ground floor: glass lobby, lit, with a canopy */}
      <Box p={[x + 1.2, 2.0, zc]} s={[0.1, 4, len - 4]} m={tm('cLobbyGlass', null, { color: '#FFE0A8', emissive: '#FFC870', emi: 1.4, rough: 0.1 })} />
      <Box p={[x - 0.4, 4.1, zc]} s={[3.2, 0.25, len - 2]} m={tm('cCanopy', null, { color: '#2A2C32', rough: 0.4, metal: 0.6 })} />
      <mesh position={[x - 2.02, 4.1, zc]} rotation={[0, -PI / 2, 0]}><planeGeometry args={[9, 1.4]} /><meshStandardMaterial map={signTex()} emissiveMap={signTex()} emissive="#FFFFFF" emissiveIntensity={2.2} transparent toneMapped={false} /></mesh>
      {/* columns and the forecourt bollards, the camera pole, a police booth */}
      {Array.from({ length: 7 }, (_, k) => <Cyl key={k} p={[x - 0.2, 2.0, CENTRE.z0 - 1.5 - k * ((len - 3) / 6)]} r0={0.22} h={4} m={tm('cColumn', null, { color: '#9A968C', rough: 0.7, bump: 0.4 })} />)}
      {Array.from({ length: 12 }, (_, k) => <group key={'b' + k} position={[X1 + 0.35, 0, CENTRE.z0 - 0.5 - k * 2.2]}><Cyl p={[0, 0.45, 0]} r0={0.11} h={0.9} m={tm('cBollard', null, { color: '#2A2C32', rough: 0.35, metal: 0.6 })} /><Cyl p={[0, 0.8, 0]} r0={0.115} h={0.06} m={tm('cBollardBand', null, { color: '#D8D8D0', rough: 0.3, emissive: '#FFFFFF', emi: 0.3 })} /></group>)}
      <group position={[X1 + 0.6, 0, CENTRE.z0 - 3.5]}><Cyl p={[0, 2.5, 0]} r0={0.07} h={5} m={tm('cPole', null, { color: '#3A3C44', rough: 0.4, metal: 0.6 })} /><Box p={[-0.2, 4.9, 0]} s={[0.36, 0.16, 0.16]} m={tm('cCamH', null, { color: '#E8E6E0', rough: 0.4 })} /><Box p={[-0.2, 4.6, 0.22]} s={[0.3, 0.14, 0.14]} r={[0.3, 0.6, 0]} m={tm('cCamH', null, { color: '#E8E6E0', rough: 0.4 })} /></group>
      <group position={[X1 + 1.0, 0, CENTRE.z1 + 3]}><Box p={[0, 1.25, 0]} s={[1.6, 2.5, 1.6]} m={tm('cBooth', null, { color: '#E8E8EC', rough: 0.4 })} /><Box p={[-0.81, 1.5, 0]} s={[0.02, 0.9, 1.2]} m={tm('cBoothWin', null, { color: '#FFE8B0', emissive: '#FFC870', emi: 1.2 })} cast={false} /><Box p={[0, 2.55, 0]} s={[1.7, 0.1, 1.7]} m={tm('cBoothBand', null, { color: '#1E3A9A', rough: 0.4 })} />
        <Glow p={[-0.9, 1.5, 0]} s={1.8} col="#FFC870" o={0.4} cam={[cam[0] - X1 - 1.0, cam[1], cam[2] - CENTRE.z1 - 3]} /></group>
    </group>
  );
};
// a sodium lamp on a wall bracket
const LAMPS: V3[] = (() => { const L: V3[] = []; for (let k = 0; k < 7; k++) { const z = 22 - k * 17; L.push([k % 2 ? X0 - 1.6 : X1 + 1.6, 5.2, z]); } return L; })();
const Lamp: React.FC<{ p: V3; cam: V3 }> = ({ p, cam }) => {
  const f = p[0] < CITY[0] ? 1 : -1;
  return (
    <group position={p}>
      <Box p={[-f * 0.0, 0, 0]} s={[0.06, 0.06, 0.06]} m={tm('cLampIron', null, { color: '#1A1A1E', rough: 0.5, metal: 0.4 })} />
      <mesh position={[f * 0.45, 0.12, 0]} rotation={[0, 0, f * -0.2]} material={tm('cLampIron', null, { color: '#1A1A1E', rough: 0.5, metal: 0.4 })}><boxGeometry args={[0.9, 0.04, 0.04]} /></mesh>
      <mesh position={[f * 0.9, 0.0, 0]} material={tm('cLampIron', null, { color: '#1A1A1E', rough: 0.5, metal: 0.4 })}><coneGeometry args={[0.22, 0.2, 16, 1, true]} /></mesh>
      <mesh position={[f * 0.9, -0.08, 0]}><sphereGeometry args={[0.08, 12, 8]} /><meshStandardMaterial color="#FFC060" emissive="#FFA030" emissiveIntensity={7} toneMapped={false} /></mesh>
      <Glow p={[f * 0.9, -0.1, 0]} s={1.6} col="#FFA040" o={0.55} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />
    </group>
  );
};

export const cityFx = (t: number, cam: V3): Fx[] => {
  const n = shotNo(t);
  // the two lamps nearest the lens, the moon, the lobby glow
  const near = [...LAMPS].sort((a, b) => Math.hypot(a[0] - cam[0], a[2] - cam[2]) - Math.hypot(b[0] - cam[0], b[2] - cam[2]));
  const l = (p: V3): Fx => ({ pos: [p[0] + (p[0] < CITY[0] ? 0.9 : -0.9), p[1] - 0.2, p[2]], col: '#FFA040', i: 26, rim: 3, shadow: true, cardCol: '#FFB860' });
  const L: Fx[] = [l(near[0]), { dir: [-0.35, 0.55, 0.75], at: [CITY[0] + 2, 0, -6], box: n === 16 ? 6 : 26, col: '#8A9CFF', i: 0.5, rim: 1.2, shadow: n === 16 }];
  L.push({ pos: [X1 + 3.6, 2.4, (CENTRE.z0 + CENTRE.z1) / 2], col: '#FFC870', i: 30, rim: 1.5 });
  if (n === 16) L.push({ pos: [CAR[0], 1.25, CAR[2] + 2.1], col: '#FFE8C0', i: 1.2, rim: 1 });   // the boot light
  else L.push(l(near[1]));
  return L;
};

export const City: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const n = shotNo(t);
  return (
    <group>
      <Sky t={t} cam={cam} look={{ zen: '#0A0E2A', hor: '#3A3060', low: '#2A2440', cloud: '#1E2040', cloudLit: '#6A6A9A', glow: '#6A5A8A', ld: [-0.35, 0.55, 0.75], cover: 0.45, stars: 0.5 }} />
      {/* the street: wet setts, granite kerbs, pavements; a tram rail pair */}
      <mesh position={[CITY[0], 0, (CTY.z0 + CTY.z1) / 2]} rotation={[-PI / 2, 0, 0]} material={tm('cSettsM', settsTex(), { rough: 0.18, rep: [3, 60], bump: 1.0, env: 1.8 })} receiveShadow><planeGeometry args={[CTY.w, CTY.z0 - CTY.z1]} /></mesh>
      {[-1, 1].map((s) => <group key={s}>
        <Box p={[CITY[0] + s * (CTY.w / 2 + 0.95), 0.07, (CTY.z0 + CTY.z1) / 2]} s={[1.9, 0.14, CTY.z0 - CTY.z1]} m={tm('cPaveM', paveTex(), { rough: 0.35, rep: [2, 70], bump: 0.6, env: 1.3 })} />
        <Box p={[CITY[0] + s * (CTY.w / 2 + 0.06), 0.075, (CTY.z0 + CTY.z1) / 2]} s={[0.14, 0.15, CTY.z0 - CTY.z1]} m={tm('cKerb', null, { color: '#7A7880', rough: 0.4 })} />
      </group>)}
      {[-0.7, 0.7].map((x) => <Box key={x} p={[CITY[0] + x, 0.005, (CTY.z0 + CTY.z1) / 2]} s={[0.07, 0.01, CTY.z0 - CTY.z1]} m={tm('cRail', null, { color: '#B8BCC4', rough: 0.15, metal: 1 })} cast={false} />)}
      {HOUSES.map((h, k) => <HouseM key={k} h={h} />)}
      <Centre cam={cam} />
      {LAMPS.map((p, k) => <Lamp key={k} p={p} cam={cam} />)}
      {/* parked cars and the getaway car; bicycles on a rack; a phone box */}
      <Car p={CAR} col="#3A4A5E" boot={n === 16 ? 1 : 0} lights={n === 16 ? 0.15 : 0} bags={n === 16 ? 4 : 0} />
      <Car p={[CAR[0], 0, CAR[2] - 9]} col="#7A1E22" lights={0} /><Car p={[CITY[0] - 2.2, 0, -26]} yaw={PI} col="#2A2C30" lights={0} /><Car p={[CITY[0] - 2.2, 0, 12]} yaw={PI} col="#C8C4B8" lights={0} />
      {Array.from({ length: 5 }, (_, k) => <group key={k} position={[X0 - 0.6, 0.14, 4 - k * 0.7]} rotation={[0, PI / 2, 0]}>
        {[-0.45, 0.45].map((z) => <mesh key={z} position={[z, 0.34, 0]} material={tm('cTyreB', null, { color: '#1A1A1C', rough: 0.7 })}><torusGeometry args={[0.32, 0.025, 8, 24]} /></mesh>)}
        <mesh position={[0, 0.6, 0]} rotation={[0, 0, 0.2]} material={tm('cFrame' + k, null, { color: ['#C82A2A', '#2A5AC8', '#2A2A2A', '#E8E0C8', '#2A8A4A'][k], rough: 0.3, metal: 0.5 })}><boxGeometry args={[0.9, 0.04, 0.04]} /></mesh>
      </group>)}
      {/* the drizzle catching the lamp light */}
      {Array.from({ length: 160 }, (_, k) => { const x = CITY[0] + (rnd(k) - 0.5) * 8, z = cam[2] - 2 - rnd(k * 2.3) * 22, y = ((rnd(k * 3.1) * 8 - t * 6) % 8 + 8) % 8; return <mesh key={k} position={[x, y, z]}><boxGeometry args={[0.006, 0.22, 0.006]} /><meshBasicMaterial color="#C8C8FF" transparent opacity={0.35} toneMapped={false} /></mesh>; })}
      {n === 16 && sprog(t, T.problem, T.problem + 0.2) >= 0 && null}
    </group>
  );
};
