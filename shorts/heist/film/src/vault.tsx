// The vault under the diamond centre (references in PRODUCTION_BRIEF.md): two floors down a concrete stair, a cream corridor
// (the antechamber) with the heat/motion sensor on its ceiling, the light sensor on its wall and a camera high in the corner;
// then the round steel door, 45 cm thick, with its combination dial, key plate and locking bolts, hung on a hinge arm in a
// 55 cm front wall; inside, a room lined with safe-deposit boxes (three banks of 80: brushed steel doors, two keyholes, a number),
// a steel inspection table, fluorescent tubes, a terrazzo floor.
// States follow the story: the door shut, then swinging open on "studied"; hairspray on the heat sensor, tape on the light
// sensor, a bag on the camera, each staying once done; the boxes ransacked from S14 (123 of 160 forced, doors hanging,
// drawers and their contents on the floor); police tape and evidence markers after the police come.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, VR, COR, STAIRS, DOOR, WALLF, HS, LS, CAMR, TABLE, shotNo, clamp, rnd, palIdOf, sprog, cutOf } from './cues';
import type { Fx } from './fx';
import type { Actor } from './cast';
import { tm, gm } from './tex3';
import { ct, glowTex, starTex } from './tex2';
import { Box, Cyl, Glow } from './icekit';
import { Beam } from './lookworld';

const PI = Math.PI;
const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };

// ---------------------------------------------------------------- textures
const terrazzoTex = () => ct('vTerrazzo', 1024, 1024, (g, r) => {
  g.fillStyle = '#6E6A66'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { const c = ['#8E8880', '#4A4644', '#A8A098', '#5E5A54', '#B8B0A4', '#3A3634'][Math.floor(r() * 6)]; g.fillStyle = c; const s = 1.5 + r() * 5; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, s, s * (0.5 + r() * 0.5), r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(200,190,170,0.55)'; g.lineWidth = 3; for (let k = 0; k <= 1024; k += 256) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 1024); g.moveTo(0, k); g.lineTo(1024, k); g.stroke(); }   // brass strips
});
const creamTex = () => ct('vCream', 1024, 1024, (g, r) => {
  g.fillStyle = '#D8CCB0'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,100,70' : '255,250,235'},${0.04 + r() * 0.05})`; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 6, 2 + r() * 6); }
  g.fillStyle = '#7A7468'; g.fillRect(0, 760, 1024, 264); g.fillStyle = '#4A463E'; g.fillRect(0, 752, 1024, 10);   // the grey dado and its line
  for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(40,30,20,0.25)'; g.lineWidth = 1 + r() * 2; const x = r() * 1024; g.beginPath(); g.moveTo(x, 770 + r() * 60); g.lineTo(x + r() * 60, 790 + r() * 200); g.stroke(); }   // scuffs
});
const concreteTex = () => ct('vConc', 1024, 1024, (g, r) => {
  g.fillStyle = '#8A8478'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 12000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,36,30' : '200,194,180'},${0.05 + r() * 0.1})`; g.fillRect(r() * 1024, r() * 1024, 1 + r() * 4, 1 + r() * 4); }
  for (let k = 0; k < 1024; k += 128) { g.fillStyle = 'rgba(30,26,20,0.25)'; g.fillRect(0, k, 1024, 2); }   // shutter lines
});
const steelPanelTex = () => ct('vSteelPanel', 512, 512, (g, r) => {
  g.fillStyle = '#8C9098'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.05})`; g.fillRect(0, y, 512, 1); }   // brushed grain
  g.strokeStyle = '#3A3E46'; g.lineWidth = 4; g.strokeRect(4, 4, 504, 504);
  g.fillStyle = '#4A4E56'; for (const x of [22, 490]) for (let y = 22; y < 512; y += 78) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = '#C8CCD4'; g.beginPath(); g.arc(x - 1.5, y - 1.5, 2, 0, 7); g.fill(); g.fillStyle = '#4A4E56'; }   // rivets
});
// a bank of 10 x 8 safe-deposit doors, 50 x 27.5 cm each; raided ones drawn as dark empty cavities
const BANK_C = 10, BANK_R = 8, BW = 0.5, BH = 0.275, BY0 = 0.36, BZ0 = -2.75;
export const isForced = (wall: number, i: number) => rnd(wall * 997 + i * 13.7) < 0.77;
const bankTex = (wall: number, raided: boolean) => ct('vBank' + wall + raided, 1280, 704, (g, r) => {
  const cw = 128, rh = 88;
  for (let row = 0; row < BANK_R; row++) for (let col = 0; col < BANK_C; col++) {
    const x = col * cw, y = row * rh, i = row * BANK_C + col, num = wall * 80 + (BANK_R - 1 - row) * BANK_C + col + 1;
    if (raided && isForced(wall, i)) {
      g.fillStyle = '#16141A'; g.fillRect(x, y, cw, rh);
      const gr = g.createLinearGradient(x, y, x, y + rh); gr.addColorStop(0, 'rgba(90,90,100,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x + 6, y + 6, cw - 12, 14);
      g.strokeStyle = '#5A5E66'; g.lineWidth = 6; g.strokeRect(x + 3, y + 3, cw - 6, rh - 6);
      g.fillStyle = '#9A9EA6'; g.fillRect(x + 4, y + 30, 6, 22);   // the bent hinge leaf
      continue;
    }
    const base = 140 + Math.floor(r() * 22); g.fillStyle = `rgb(${base},${base + 4},${base + 12})`; g.fillRect(x, y, cw, rh);
    for (let k = 0; k < rh; k += 2) { g.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.05})`; g.fillRect(x, y + k, cw, 1); }
    g.strokeStyle = '#2A2C32'; g.lineWidth = 5; g.strokeRect(x + 2.5, y + 2.5, cw - 5, rh - 5);
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.5; g.strokeRect(x + 7, y + 7, cw - 14, rh - 14);
    for (const kx of [44, 84]) { g.fillStyle = '#C8A860'; g.beginPath(); g.arc(x + kx, y + 46, 9, 0, 7); g.fill(); g.fillStyle = '#2A2014'; g.fillRect(x + kx - 1.5, y + 40, 3, 12); }   // two brass keyholes: the bank's and the client's
    g.fillStyle = '#E8DCB8'; g.fillRect(x + 46, y + 12, 36, 16); g.fillStyle = '#1A1A1A'; g.font = '700 13px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText(String(num), x + 64, y + 25);
    g.fillStyle = '#5A5E66'; g.fillRect(x + 6, y + 22, 5, 14); g.fillRect(x + 6, y + 54, 5, 14);   // hinges
  }
});
const dialTex = () => ct('vDial', 512, 512, (g) => {
  g.translate(256, 256); g.fillStyle = '#1E1E22'; g.beginPath(); g.arc(0, 0, 250, 0, 7); g.fill();
  g.fillStyle = '#D8D4CA'; g.beginPath(); g.arc(0, 0, 236, 0, 7); g.fill();
  g.fillStyle = '#1A1A1A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 34px "Open Sans", Arial';
  for (let k = 0; k < 100; k++) { g.save(); g.rotate((k / 100) * PI * 2); g.fillRect(-1.5, -232, 3, k % 5 ? 14 : 28); if (k % 10 === 0) { g.translate(0, -178); g.rotate(-(k / 100) * PI * 2); g.fillText(String(k), 0, 0); } g.restore(); }
  g.fillStyle = '#2A2A2E'; g.beginPath(); g.arc(0, 0, 110, 0, 7); g.fill(); g.fillStyle = '#5A5A62'; g.beginPath(); g.arc(-20, -24, 60, 0, 7); g.fill();
});
const doorFaceTex = () => ct('vDoorFace', 1024, 1024, (g, r) => {
  g.translate(512, 512); g.fillStyle = '#9EA2AA'; g.beginPath(); g.arc(0, 0, 512, 0, 7); g.fill();
  for (let k = 0; k < 500; k++) { g.strokeStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.06})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.arc(0, 0, r() * 510, 0, 7); g.stroke(); }   // turned (engine-turned) finish
  g.strokeStyle = '#3A3E46'; g.lineWidth = 14; for (const rr of [500, 420, 250]) { g.beginPath(); g.arc(0, 0, rr, 0, 7); g.stroke(); }
  g.fillStyle = '#2A2E36'; g.font = '900 40px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText('TIME LOCK', 0, 330); g.font = '700 26px "Open Sans", Arial'; g.fillText('DO NOT FORCE', 0, 370);
});
const stripeTex = () => ct('vPoliceTape', 1024, 64, (g) => {
  g.fillStyle = '#F2D020'; g.fillRect(0, 0, 1024, 64); g.fillStyle = '#1A1A1A'; g.font = '900 34px "Open Sans", Arial'; g.textBaseline = 'middle';
  for (let x = 10; x < 1024; x += 340) g.fillText('POLITIE  —  DO NOT CROSS', x, 33);
}, { repeat: [1, 1] });
const markerTex = (n: number) => ct('vMarker' + n, 128, 128, (g) => { g.fillStyle = '#F2C820'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#1A1A1A'; g.font = '900 80px "Open Sans", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 64, 68); });

// ---------------------------------------------------------------- materials
const floorM = () => tm('vFloor', terrazzoTex(), { rough: 0.24, rep: [3, 4], bump: 0.25, env: 1.2 });
const creamM = (rx = 2) => tm('vCreamM' + rx, creamTex(), { rough: 0.75, rep: [rx, 1], bump: 0.5 });
const concM = (rx = 2, ry = 2) => tm('vConcM' + rx + ry, concreteTex(), { rough: 0.9, rep: [rx, ry], bump: 1.2 });
const panelM = (rx = 2, ry = 1) => tm('vPanel' + rx + ry, steelPanelTex(), { rough: 0.35, metal: 0.7, rep: [rx, ry], bump: 0.6 });
const doorSteel = () => tm('vDoorSteel', null, { color: '#A4A8B0', rough: 0.28, metal: 0.92 });
const darkSteel = () => tm('vDarkSteel', null, { color: '#4A4E56', rough: 0.35, metal: 0.85 });
const chromeM = () => tm('vChrome', null, { color: '#E8ECF4', rough: 0.12, metal: 1 });
const brassM = () => tm('vBrass', null, { color: '#C8A050', rough: 0.25, metal: 0.9 });
const whiteM = () => tm('vWhitePlastic', null, { color: '#EDEAE2', rough: 0.4 });
const blackP = () => tm('vBlackPlastic', null, { color: '#1C1C20', rough: 0.45 });
const tubeM = (on: number) => tm('vTube' + Math.round(on * 10), null, { color: '#F4F8FF', emissive: '#E8F0FF', emi: 4.5 * on, rough: 0.3 });
const diamondM = () => tm('vDiamond', null, { color: '#F4FAFF', rough: 0.02, metal: 0.4, emissive: '#BFE0FF', emi: 0.9, env: 3 });

// ---------------------------------------------------------------- state
const doorAngle = (t: number) => {
  const n = shotNo(t);
  if (n === 13) return 1.48 * sprog(t, T.studied - 0.05, T.studied + 1.35);
  return [1, 8, 14, 15, 27, 28].includes(n) ? 1.48 : 0;
};
const raided = (t: number) => [14, 15, 27, 28].includes(shotNo(t));
const sprayed = (t: number) => t >= T.hairspray + 0.15;
const taped = (t: number) => t >= T.black + 0.12;
const bagged = (t: number) => t >= T.plastic + 0.2;
const police = (t: number) => [15, 27, 28].includes(shotNo(t));

// ---------------------------------------------------------------- lights
export const vaultFx = (t: number, actors: Actor[], cam: V3): Fx[] => {
  const pal = palIdOf(t), n = shotNo(t);
  const tubeRoom: Fx = { pos: [0.4, 2.55, -0.6], col: '#E4ECFF', i: 7, rim: 1.2, shadow: true, cardCol: '#EEF2FF' };
  const tubeCor: Fx = { pos: [0.2, 2.42, 8.6], col: '#F0F0FF', i: 5, rim: 1.6, shadow: true, cardCol: '#F2F2FF' };
  if (pal === 'alarm') {
    const ph = Math.abs(Math.sin(t * 4.2));
    return [{ pos: [-1.2, 2.3, 6.95], col: '#FF2A2A', i: 1.5 + 11 * ph * ph, rim: 3, shadow: true, cardCol: '#FF5050' }, { ...tubeRoom, i: 2.6 }, { ...tubeCor, i: 1.6 }];
  }
  if (pal === 'dark') {
    // the torches: in the crew's hands, or (S10-S12) a second man's torch from behind the lens
    const L: Fx[] = [];
    for (const a of actors) if ((a.spec as { propR?: string }).propR === 'flashlight') L.push({ pos: [a.pos[0] + 0.25, a.pos[1] + 1.0, a.pos[2] - 0.35], col: '#FFF0C8', i: 2.8, rim: 2.5, shadow: L.length === 0, cardCol: '#FFF4D8' });
    if (n >= 10 && n <= 12) L.push({ pos: [cam[0] + 0.35, cam[1] + 0.15, cam[2] + 0.4], col: '#FFF0C8', i: 6, rim: 2, shadow: true, cardCol: '#FFF4D8' });
    if (n === 13) L.push({ pos: [0.1, 1.4, 5.2], col: '#9AB0FF', i: 3 * sprog(t, T.studied + 0.3, T.studied + 1.3), rim: 2 });
    L.push({ pos: [0, 2.3, 12.8], col: '#6A7AFF', i: 0.8, rim: 0.4 });
    return L.slice(0, 4);
  }
  if (pal === 'police') {
    const flash = [0.3, 1.05, 1.62].reduce((m, d) => Math.max(m, Math.exp(-Math.pow((t - (cutOf(15) + d)) / 0.045, 2))), 0);
    return [tubeCor, { pos: [-0.9, 1.6, 9.0], col: '#FFFFFF', i: 2 + 40 * flash, rim: 2 }, tubeRoom];
  }
  if (pal === 'empty') return [{ pos: [0.0, 2.3, 7.6], col: '#C8D4FF', i: 6, rim: 2, shadow: true, cardCol: '#E0E8FF' }, { pos: [-0.62, 0.35, -1.42], col: '#BFE0FF', i: 0.25 + 0.35 * Math.abs(Math.sin(t * 3.1)) }];
  return [tubeRoom, tubeCor, { pos: [0, 2.5, -2.4], col: '#E4ECFF', i: 3, rim: 0.6 }];
};

// ---------------------------------------------------------------- pieces
// the front wall with its round hole, a steel frame ring lining it
const FrontWall: React.FC = () => {
  const geo = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(COR.x0 - 1.4, 0); s.lineTo(COR.x1 + 1.4, 0); s.lineTo(COR.x1 + 1.4, VR.h + 0.6); s.lineTo(COR.x0 - 1.4, VR.h + 0.6); s.closePath();
    const h = new THREE.Path(); h.absarc(DOOR.c[0], DOOR.c[1], DOOR.r + 0.09, 0, PI * 2, true); s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, { depth: WALLF.z1 - WALLF.z0, bevelEnabled: false, curveSegments: 64 }); g.translate(0, 0, WALLF.z0); return g;
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={concM(3, 2)} receiveShadow castShadow />
      {/* the frame: a thick steel collar inside the hole, a stepped face ring on the corridor side, the threshold plate */}
      <mesh position={[DOOR.c[0], DOOR.c[1], (WALLF.z0 + WALLF.z1) / 2]} rotation={[PI / 2, 0, 0]} material={darkSteel()} receiveShadow><cylinderGeometry args={[DOOR.r + 0.09, DOOR.r + 0.09, WALLF.z1 - WALLF.z0, 64, 1, true]} /></mesh>
      <mesh position={[DOOR.c[0], DOOR.c[1], WALLF.z1 + 0.012]} material={doorSteel()} receiveShadow><ringGeometry args={[DOOR.r + 0.09, DOOR.r + 0.34, 64]} /></mesh>
      <mesh position={[DOOR.c[0], DOOR.c[1], WALLF.z1 + 0.03]} material={darkSteel()}><torusGeometry args={[DOOR.r + 0.34, 0.025, 8, 64]} /></mesh>
      {Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * PI * 2, rr = DOOR.r + 0.22; return <mesh key={k} position={[DOOR.c[0] + Math.cos(a) * rr, DOOR.c[1] + Math.sin(a) * rr, WALLF.z1 + 0.03]} rotation={[PI / 2, 0, 0]} material={chromeM()}><cylinderGeometry args={[0.022, 0.022, 0.03, 10]} /></mesh>; })}
      <mesh position={[DOOR.c[0], DOOR.c[1], WALLF.z0 - 0.012]} rotation={[0, PI, 0]} material={doorSteel()}><ringGeometry args={[DOOR.r + 0.09, DOOR.r + 0.24, 64]} /></mesh>
      {/* the hinge arm and its two knuckles on the frame */}
      {[0.55, 1.85].map((y) => <Cyl key={y} p={[DOOR.hinge + 0.06, y, WALLF.z1 + 0.06]} r0={0.07} h={0.32} m={darkSteel()} />)}
    </group>
  );
};
// the door itself, swinging on the hinge: a thick disc with a stepped edge, the 24 locking bolts on its rim, the dial, the
// three-spoke wheel, the key plate, the back plate with its bolt-work cover
const Door: React.FC<{ a: number; t: number }> = ({ a, t }) => {
  const th = DOOR.th, R = DOOR.r, wheel = a > 0 ? Math.min(1, a / 0.3) * 1.1 : 0;
  const boltOut = a > 0.01 ? 0 : 0.0;
  return (
    <group position={[DOOR.hinge, DOOR.c[1], WALLF.z1]} rotation={[0, a, 0]}>
      <group position={[-DOOR.hinge, 0, 0]}>
        <mesh position={[0, 0, -th / 2]} rotation={[PI / 2, 0, 0]} material={doorSteel()} castShadow receiveShadow><cylinderGeometry args={[R, R, th, 72]} /></mesh>
        <mesh position={[0, 0, -th * 0.18]} rotation={[PI / 2, 0, 0]} material={darkSteel()} castShadow><cylinderGeometry args={[R + 0.035, R + 0.035, 0.09, 72]} /></mesh>
        <mesh position={[0, 0, 0.004]} material={tm('vDoorFaceM', doorFaceTex(), { rough: 0.3, metal: 0.85, bump: 0.3 })} receiveShadow><circleGeometry args={[R - 0.01, 72]} /></mesh>
        {/* the locking bolts round the edge, drawn back when open */}
        {Array.from({ length: 24 }, (_, k) => { const an = (k / 24) * PI * 2, rr = R + 0.03 - boltOut; return <mesh key={k} position={[Math.cos(an) * rr, Math.sin(an) * rr, -th * 0.55]} rotation={[0, 0, an + PI / 2]} material={chromeM()} castShadow><cylinderGeometry args={[0.042, 0.042, 0.1, 14]} /></mesh>; })}
        {/* the combination dial in its bezel */}
        <group position={[-0.34, 0.28, 0.02]}>
          <mesh rotation={[PI / 2, 0, 0]} material={chromeM()}><cylinderGeometry args={[0.15, 0.16, 0.03, 48]} /></mesh>
          <mesh position={[0, 0, 0.018]} rotation={[0, 0, t * 0.4 + 0.6]}><circleGeometry args={[0.13, 48]} /><meshStandardMaterial map={dialTex()} roughness={0.35} metalness={0.3} /></mesh>
          <mesh position={[0, 0.142, 0.02]} material={tm('vDialIdx', null, { color: '#C82A2A', emissive: '#801010', emi: 0.3 })}><boxGeometry args={[0.012, 0.02, 0.01]} /></mesh>
        </group>
        {/* the wheel: hub and three spokes with ball ends */}
        <group position={[0.18, -0.1, 0.09]} rotation={[0, 0, wheel]}>
          <mesh rotation={[PI / 2, 0, 0]} material={chromeM()} castShadow><cylinderGeometry args={[0.07, 0.09, 0.14, 24]} /></mesh>
          {[0, 1, 2].map((k) => { const an = (k / 3) * PI * 2; return <group key={k} rotation={[0, 0, an]}><mesh position={[0, 0.2, 0.05]} material={chromeM()} castShadow><cylinderGeometry args={[0.018, 0.022, 0.34, 12]} /></mesh><mesh position={[0, 0.38, 0.05]} material={chromeM()} castShadow><sphereGeometry args={[0.04, 16, 12]} /></mesh></group>; })}
        </group>
        {/* the key plate (the vault's own key), a maker's plate */}
        <Box p={[-0.34, -0.25, 0.012]} s={[0.12, 0.2, 0.02]} m={brassM()} /><mesh position={[-0.34, -0.25, 0.024]} material={blackP()}><boxGeometry args={[0.012, 0.06, 0.005]} /></mesh>
        <Box p={[0.0, 0.62, 0.01]} s={[0.36, 0.08, 0.012]} m={brassM()} cast={false} />
        {/* the back: bolt-work cover plate and the glass relocker panel */}
        <mesh position={[0, 0, -th - 0.004]} rotation={[0, PI, 0]} material={panelM(1, 1)}><circleGeometry args={[R * 0.82, 48]} /></mesh>
        <mesh position={[0.2, 0.1, -th - 0.01]} rotation={[0, PI, 0]} material={tm('vRelock', null, { color: '#5A7090', rough: 0.1, metal: 0.4, transparent: true, opacity: 0.7 })}><planeGeometry args={[0.44, 0.3]} /></mesh>
        {/* hinge arm to the frame */}
        <Box p={[DOOR.hinge - 0.08, 0.6, -0.05]} s={[0.36, 0.14, 0.12]} m={darkSteel()} /><Box p={[DOOR.hinge - 0.08, -0.6, -0.05]} s={[0.36, 0.14, 0.12]} m={darkSteel()} />
      </group>
    </group>
  );
};

// the banks: each in a local frame (face in the XY plane looking +z, columns along +x from 0, rows up from BY0)
const BANKS: { wall: number; p: V3; ry: number; plate: string }[] = [
  { wall: 0, p: [VR.x0 + 0.02, 0, BZ0 + BANK_C * BW], ry: PI / 2, plate: 'A' },
  { wall: 1, p: [VR.x1 - 0.02, 0, BZ0], ry: -PI / 2, plate: 'B' },
  { wall: 2, p: [-(BANK_C * BW) / 2, 0, VR.z0 + 0.02], ry: 0, plate: 'C' },
];
const OpenDoors: React.FC<{ wall: number }> = ({ wall }) => {
  const mesh = useMemo(() => {
    const items: THREE.Matrix4[] = [];
    for (let i = 0; i < BANK_C * BANK_R; i++) {
      if (!isForced(wall, i)) continue;
      const row = Math.floor(i / BANK_C), col = i % BANK_C, y = BY0 + (row + 0.5) * BH, hx = col * BW + 0.02;   // hinge on each door's left edge
      const ang = -(0.9 + 1.4 * rnd(i * 3.1 + wall));
      items.push(new THREE.Matrix4().makeTranslation(hx, y, 0.012).multiply(new THREE.Matrix4().makeRotationY(ang)).multiply(new THREE.Matrix4().makeTranslation(BW / 2 - 0.03, 0, 0)).multiply(new THREE.Matrix4().makeRotationZ((rnd(i + 7) - 0.5) * 0.25)));
    }
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(BW - 0.04, BH - 0.02, 0.012), tm('vBoxDoor', bankTex(9, false), { rough: 0.32, metal: 0.75, bump: 0.4 }), items.length);
    items.forEach((m, k) => im.setMatrixAt(k, m)); im.castShadow = true; im.receiveShadow = true; return im;
  }, [wall]);
  return <primitive object={mesh} />;
};
// the floor of the raided vault: pulled drawers, envelopes, papers, empty ring boxes, a few loose stones
const Debris: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const { drawers, papers, rings } = useMemo(() => {
    const dg = new THREE.BoxGeometry(0.42, 0.11, 0.24), pg = new THREE.BoxGeometry(0.22, 0.004, 0.16), rg = new THREE.BoxGeometry(0.07, 0.05, 0.07);
    const dm: THREE.Matrix4[] = [], pm: THREE.Matrix4[] = [], rm: THREE.Matrix4[] = [];
    for (let k = 0; k < 46; k++) { const sx = rnd(k * 5.3) < 0.5 ? -1 : 1, x = sx * (1.3 + 1.3 * rnd(k * 2.1)), z = -2.6 + 5.0 * rnd(k * 1.7 + 3), tilt = rnd(k) < 0.3 ? 0.3 : 0; dm.push(new THREE.Matrix4().makeRotationY(rnd(k * 9.1) * PI).multiply(new THREE.Matrix4().makeRotationZ(tilt)).setPosition(x, 0.055 + tilt * 0.06, z)); }
    for (let k = 0; k < 260; k++) { const x = (rnd(k * 3.3) - 0.5) * 5.4, z = -3 + 8.6 * rnd(k * 7.7 + 1); if (Math.abs(x) < 0.55 && z > 4.4) continue; pm.push(new THREE.Matrix4().makeRotationY(rnd(k * 1.9) * PI * 2).multiply(new THREE.Matrix4().makeRotationX((rnd(k) - 0.5) * 0.12)).setPosition(x, 0.003 + 0.004 * rnd(k + 2), z)); }
    for (let k = 0; k < 40; k++) { const x = (rnd(k * 4.1) - 0.5) * 5, z = -2.8 + 7 * rnd(k * 2.9); rm.push(new THREE.Matrix4().makeRotationY(rnd(k) * PI).setPosition(x, 0.025, z)); }
    const mk = (g: THREE.BufferGeometry, m: THREE.Material, L: THREE.Matrix4[], col?: (k: number) => string) => { const im = new THREE.InstancedMesh(g, m, L.length); L.forEach((x, k) => { im.setMatrixAt(k, x); if (col) im.setColorAt(k, new THREE.Color(col(k))); }); im.castShadow = true; im.receiveShadow = true; return im; };
    return {
      drawers: mk(dg, tm('vDrawer', null, { color: '#9EA2AA', rough: 0.3, metal: 0.8 }), dm),
      papers: mk(pg, tm('vPaper', null, { color: '#FFFFFF', rough: 0.8 }), pm, (k) => ['#F4F0E4', '#E8D8B0', '#FAFAF6', '#D8C08A', '#F0E8D8'][k % 5]),
      rings: mk(rg, tm('vRingBox', null, { color: '#FFFFFF', rough: 0.6 }), rm, (k) => ['#7A1E2A', '#1E2E6A', '#2A1A3A', '#0E3A2A'][k % 4]),
    };
  }, []);
  // the few stones left behind, glinting
  const stones: V3[] = [[-0.62, 0.012, -1.42], [1.2, 0.012, 0.6], [-1.9, 0.012, 2.1], [0.4, 0.012, -2.5], [2.1, 0.012, -1.0]];
  return (
    <group>
      <primitive object={drawers} /><primitive object={papers} /><primitive object={rings} />
      {stones.map((p, k) => <group key={k}><mesh position={p} scale={[1, 0.75, 1]} material={diamondM()}><octahedronGeometry args={[0.012]} /></mesh>
        <Glint p={[p[0], p[1] + 0.01, p[2]]} s={(k === 0 ? 0.32 : 0.12) * (0.6 + 0.4 * Math.abs(Math.sin(t * 2.3 + k * 1.7)))} cam={cam} /></group>)}
    </group>
  );
};
const Glint: React.FC<{ p: V3; s: number; cam: V3; col?: string }> = ({ p, s, cam, col = '#DFF0FF' }) => {
  const yaw = Math.atan2(cam[0] - p[0], cam[2] - p[2]), pitch = Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
  return <group position={p} rotation={[0, yaw, 0]}><mesh rotation={[-pitch, 0, 0]} renderOrder={7}><planeGeometry args={[s, s]} /><primitive object={gm('vglint', starTex(), col, 0.95)} attach="material" /></mesh></group>;
};
// the box on the inspection table, its drawer pulled and spilling stones (S1)
const SpillBox: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const stones = useMemo(() => Array.from({ length: 70 }, (_, k) => { const a = rnd(k * 3.7) * PI * 2, r = Math.sqrt(rnd(k * 1.3)) * (k < 40 ? 0.1 : 0.3); return [TABLE[0] - 0.1 + Math.cos(a) * r + (k < 40 ? 0 : 0.18), 0.905 + (k < 40 ? 0.06 + rnd(k) * 0.03 : 0.004), TABLE[2] + Math.sin(a) * r * 0.8 + 0.05] as V3; }), []);
  return (
    <group>
      <group position={[TABLE[0] - 0.12, 0.905, TABLE[2] + 0.02]} rotation={[0, 0.25, 0]}>
        <Box p={[0, 0.05, 0]} s={[0.46, 0.1, 0.26]} m={tm('vDrawer', null, { color: '#9EA2AA', rough: 0.3, metal: 0.8 })} />
        <Box p={[0, 0.06, 0]} s={[0.42, 0.09, 0.22]} m={tm('vVelvet', null, { color: '#2A0E2A', rough: 0.9 })} cast={false} />
      </group>
      {stones.map((p, k) => <mesh key={k} position={p} rotation={[rnd(k) * 3, rnd(k * 2) * 3, 0]} scale={[1, 0.7, 1]} material={diamondM()}><octahedronGeometry args={[0.014 + 0.01 * rnd(k * 5)]} /></mesh>)}
      {[0, 5, 11, 19, 27, 42, 55].map((k) => <Glint key={k} p={[stones[k][0], stones[k][1] + 0.012, stones[k][2]]} s={0.22 * (0.4 + 0.6 * Math.abs(Math.sin(t * 3 + k)))} cam={cam} />)}
    </group>
  );
};
// fluorescent fittings: a steel trough with a diffuser and two tubes
const Tube: React.FC<{ p: V3; len: number; on: number; cam: V3; rotY?: number }> = ({ p, len, on, cam, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.03, 0]} s={[0.22, 0.05, len]} m={whiteM()} cast={false} />
    {[-0.05, 0.05].map((x) => <mesh key={x} position={[x, -0.01, 0]} rotation={[PI / 2, 0, 0]} material={tubeM(on)}><cylinderGeometry args={[0.016, 0.016, len - 0.08, 10]} /></mesh>)}
    {on > 0 && <Glow p={[0, -0.03, 0]} s={0.9} col="#DDE8FF" o={0.3 * on} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />}
  </group>
);
// the passive-infrared heat/motion sensor: a white dome on a base, the red LED; misted with hairspray later
const HeatSensor: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const s = sprayed(t), led = !s && Math.sin(t * 6) > 0.2;
  const mist = shotNo(t) === 10 ? clamp((t - T.hairspray) / 0.3) * (1 - clamp((t - T.hairspray - 0.9) / 0.5)) : 0;
  return (
    <group position={HS}>
      <Box p={[0, 0.06, 0]} s={[0.12, 0.03, 0.12]} m={whiteM()} />
      <mesh position={[0, 0.02, 0]} rotation={[PI, 0, 0]} material={tm('vPIR' + s, null, { color: s ? '#E8E0C8' : '#F4F2EC', rough: s ? 0.05 : 0.35, env: s ? 2.5 : 1 })}><sphereGeometry args={[0.055, 24, 12, 0, PI * 2, 0, PI / 2]} /></mesh>
      <mesh position={[0.04, 0.03, 0.05]}><sphereGeometry args={[0.006, 8, 6]} /><meshStandardMaterial color={led ? '#FF2020' : '#401010'} emissive="#FF2020" emissiveIntensity={led ? 8 : 0} toneMapped={false} /></mesh>
      {led && <Glow p={[0.04, 0.03, 0.05]} s={0.08} col="#FF3030" o={0.7} cam={[cam[0] - HS[0], cam[1] - HS[1], cam[2] - HS[2]]} />}
      {mist > 0 && Array.from({ length: 14 }, (_, k) => { const u = (t - T.hairspray) * 1.5 + rnd(k) * 0.4; return <Glow key={k} p={[-0.05 + rnd(k * 2) * 0.12, -0.25 + u * 0.18 + rnd(k * 3) * 0.1, (rnd(k * 4) - 0.5) * 0.15]} s={0.12 + 0.12 * rnd(k * 5)} col="#FFFFFF" o={0.25 * mist} cam={[cam[0] - HS[0], cam[1] - HS[1], cam[2] - HS[2]]} />; })}
    </group>
  );
};
// the light sensor: a small grey box with a lens, on the left corridor wall; black tape over it later
const LightSensor: React.FC<{ t: number }> = ({ t }) => (
  <group position={LS} rotation={[0, PI / 2, 0]}>
    <Box p={[0, 0, 0.02]} s={[0.09, 0.12, 0.04]} m={tm('vLSbox', null, { color: '#B8B8B4', rough: 0.4 })} />
    <mesh position={[0, 0.015, 0.042]} rotation={[PI / 2, 0, 0]} material={tm('vLens', null, { color: '#1A2A3A', rough: 0.05, metal: 0.3, env: 2 })}><cylinderGeometry args={[0.016, 0.016, 0.008, 18]} /></mesh>
    <mesh position={[0, -0.035, 0.042]}><boxGeometry args={[0.04, 0.008, 0.002]} /><meshStandardMaterial color="#2A8A3A" emissive="#30FF50" emissiveIntensity={taped(t) ? 0 : 2} toneMapped={false} /></mesh>
    {taped(t) && <group position={[0, 0.01, 0.046]} rotation={[0, 0, 0.18]}><Box p={[0, 0, 0]} s={[0.13, 0.05, 0.004]} m={tm('vGaffer', null, { color: '#16161A', rough: 0.55, bump: 0.2 })} cast={false} /><Box p={[0.055, -0.012, 0.001]} s={[0.03, 0.04, 0.004]} r={[0, 0, 0.5]} m={tm('vGaffer', null, { color: '#16161A', rough: 0.55, bump: 0.2 })} cast={false} /></group>}
  </group>
);
// the CCTV camera on its wall bracket in the corner, looking at the door; a plastic bag over it later
const Camera: React.FC<{ t: number }> = ({ t }) => {
  const drop = shotNo(t) === 12 ? sprog(t, T.plastic - 0.05, T.plastic + 0.25) : bagged(t) ? 1 : 0;
  return (
    <group position={CAMR}>
      <Box p={[0.12, 0.05, 0]} s={[0.04, 0.04, 0.2]} m={darkSteel()} />
      <group rotation={[0.35, PI + 0.35, 0]} position={[0.05, 0, -0.02]}>
        <Box p={[0, 0, 0.12]} s={[0.12, 0.11, 0.3]} m={tm('vCamBody', null, { color: '#D8D6D0', rough: 0.35 })} />
        <Box p={[0, 0.065, 0.14]} s={[0.15, 0.015, 0.36]} m={tm('vCamBody', null, { color: '#D8D6D0', rough: 0.35 })} />
        <mesh position={[0, 0, 0.275]} rotation={[PI / 2, 0, 0]} material={tm('vLens2', null, { color: '#0E1420', rough: 0.05, metal: 0.4, env: 2.5 })}><cylinderGeometry args={[0.035, 0.035, 0.02, 20]} /></mesh>
        <mesh position={[0.045, -0.035, 0.27]}><sphereGeometry args={[0.006, 8, 6]} /><meshStandardMaterial color="#FF2020" emissive="#FF2020" emissiveIntensity={bagged(t) ? 0.4 : 6} toneMapped={false} /></mesh>
      </group>
      {drop > 0 && <mesh position={[0.02, 0.55 - 0.55 * drop, -0.06]} scale={[1, 0.55 + 0.45 * drop, 1]} material={tm('vBag', null, { color: '#E8ECF0', rough: 0.25, transparent: true, opacity: 0.72, side: THREE.DoubleSide, env: 1.6 })}><sphereGeometry args={[0.2, 18, 12, 0, PI * 2, 0, PI * 0.72]} /></mesh>}
    </group>
  );
};
// the red alarm beacon over the door (alarm palette)
const Beacon: React.FC<{ t: number; on: boolean; cam: V3 }> = ({ t, on, cam }) => {
  const p: V3 = [-1.25, 2.44, 6.8], a = t * 4.2;
  return (
    <group position={p}>
      <Cyl p={[0, 0.06, 0]} r0={0.07} h={0.04} m={darkSteel()} />
      <mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.055, 0.06, 0.12, 20]} /><meshStandardMaterial color="#FF3030" emissive="#FF1010" emissiveIntensity={on ? 3 + 4 * Math.abs(Math.sin(a)) : 0.2} transparent opacity={0.85} toneMapped={false} /></mesh>
      {on && <><Glow p={[0, -0.02, 0]} s={0.6} col="#FF3030" o={0.7} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />
        <Beam from={[p[0], p[1] - 0.02, p[2]]} to={[p[0] + Math.cos(a) * 2.2, 0.6, p[2] + Math.sin(a) * 2.2]} w={0.9} col="#FF3030" o={0.22} /></>}
    </group>
  );
};

export const Vault: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t, cam, actors }) => {
  const n = shotNo(t), pal = palIdOf(t), on = pal === 'dark' ? 0 : pal === 'alarm' ? 0.35 : pal === 'empty' ? 0 : 1;
  const corOn = pal === 'dark' ? 0 : pal === 'alarm' ? 0.35 : 1;
  const rd = raided(t), roomW = VR.x1 - VR.x0, roomD = WALLF.z0 - VR.z0;
  return (
    <group>
      {/* ---------- the vault room ---------- */}
      <mesh position={[0, 0, (VR.z0 + WALLF.z0) / 2]} rotation={[-PI / 2, 0, 0]} material={floorM()} receiveShadow><planeGeometry args={[roomW, roomD]} /></mesh>
      <mesh position={[0, VR.h, (VR.z0 + WALLF.z0) / 2]} rotation={[PI / 2, 0, 0]} material={concM(3, 4)}><planeGeometry args={[roomW, roomD]} /></mesh>
      <mesh position={[0, VR.h / 2, VR.z0]} material={panelM(4, 2)} receiveShadow><planeGeometry args={[roomW, VR.h]} /></mesh>
      {[[VR.x0, PI / 2], [VR.x1, -PI / 2]].map(([x, ry]) => <mesh key={x} position={[x, VR.h / 2, (VR.z0 + WALLF.z0) / 2]} rotation={[0, ry, 0]} material={panelM(5, 2)} receiveShadow><planeGeometry args={[roomD, VR.h]} /></mesh>)}
      {BANKS.map((b) => (
        <group key={b.wall} position={b.p} rotation={[0, b.ry, 0]}>
          {/* a bank of 80 boxes in its frame: plinth, cornice, side posts, the section plate */}
          <mesh position={[(BANK_C * BW) / 2, BY0 + (BANK_R * BH) / 2, 0]} receiveShadow><planeGeometry args={[BANK_C * BW, BANK_R * BH]} /><primitive object={tm('vBankM' + b.wall + rd, bankTex(b.wall, rd), { rough: 0.32, metal: 0.72, bump: 0.6, env: 1.3 })} attach="material" /></mesh>
          <Box p={[(BANK_C * BW) / 2, BY0 / 2, 0.05]} s={[BANK_C * BW + 0.1, BY0, 0.12]} m={darkSteel()} />
          <Box p={[(BANK_C * BW) / 2, BY0 + BANK_R * BH + 0.06, 0.05]} s={[BANK_C * BW + 0.14, 0.12, 0.14]} m={darkSteel()} />
          {[-0.04, BANK_C * BW + 0.04].map((x) => <Box key={x} p={[x, BY0 + (BANK_R * BH) / 2, 0.05]} s={[0.08, BANK_R * BH + 0.1, 0.12]} m={darkSteel()} />)}
          <mesh position={[0.5, BY0 + BANK_R * BH + 0.06, 0.122]}><planeGeometry args={[0.16, 0.08]} /><meshStandardMaterial map={ct('vBankPlate' + b.plate, 80, 40, (g) => { g.fillStyle = '#C8A860'; g.fillRect(0, 0, 80, 40); g.fillStyle = '#1A1A1A'; g.font = '900 30px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText(b.plate, 40, 31); })} roughness={0.3} metalness={0.7} /></mesh>
          {rd && <OpenDoors wall={b.wall} />}
        </group>
      ))}
      {rd && <Debris t={t} cam={cam} />}
      {/* the inspection table: brushed steel top on square legs, a lamp clamp, a chair */}
      <group position={TABLE}>
        <Box p={[0, 0.885, 0]} s={[1.2, 0.04, 0.7]} m={tm('vTableTop', steelPanelTex(), { rough: 0.25, metal: 0.85, bump: 0.2 })} />
        {[[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]].map(([x, z]) => <Box key={x + '' + z} p={[x, 0.44, z]} s={[0.05, 0.88, 0.05]} m={darkSteel()} />)}
        <Box p={[0, 0.2, 0]} s={[1.1, 0.03, 0.6]} m={darkSteel()} />
        {!rd && <group position={[0.9, 0, -0.1]}><Box p={[0, 0.45, 0]} s={[0.42, 0.05, 0.42]} m={tm('vChairSeat', null, { color: '#2A2A30', rough: 0.6 })} /><Box p={[0, 0.75, -0.19]} s={[0.4, 0.55, 0.04]} m={tm('vChairSeat', null, { color: '#2A2A30', rough: 0.6 })} /><Cyl p={[0, 0.22, 0]} r0={0.025} h={0.44} m={chromeM()} /><Cyl p={[0, 0.02, 0]} r0={0.24} r1={0.04} h={0.04} m={chromeM()} /></group>}
        {rd && <Box p={[1.0, 0.05, 0.25]} s={[0.42, 0.05, 0.42]} r={[0, 0.4, PI / 2.2]} m={tm('vChairSeat', null, { color: '#2A2A30', rough: 0.6 })} />}
      </group>
      {n === 1 && <SpillBox t={t} cam={cam} />}
      {n === 10 && <group position={[-0.72, 0, 7.55]}>{/* the crew's aluminium stepladder */}
        {[-0.22, 0.22].map((x) => <Box key={x} p={[x, 0.47, 0.12]} s={[0.04, 0.96, 0.06]} r={[-0.18, 0, 0]} m={tm('vLadder', null, { color: '#C8CCD4', rough: 0.3, metal: 0.9 })} />)}
        {[-0.22, 0.22].map((x) => <Box key={'b' + x} p={[x, 0.45, -0.2]} s={[0.04, 0.92, 0.05]} r={[0.25, 0, 0]} m={tm('vLadder', null, { color: '#C8CCD4', rough: 0.3, metal: 0.9 })} />)}
        {[0.3, 0.62, 0.95].map((y) => <Box key={y} p={[0, y, 0.12 - y * 0.18]} s={[0.46, 0.03, 0.12]} m={tm('vLadder', null, { color: '#C8CCD4', rough: 0.3, metal: 0.9 })} />)}
      </group>}
      {/* the tubes: two rows in the room */}
      {[-1.1, 1.1].map((x) => [-1.6, 1.3, 4.2].map((z) => <Tube key={x + '_' + z} p={[x, VR.h - 0.06, z]} len={1.25} on={on} cam={cam} />))}
      {/* the vault's own front face (inside), with the time-lock box beside the hole */}
      <Box p={[-1.75, 1.6, WALLF.z0 - 0.06]} s={[0.36, 0.28, 0.1]} m={darkSteel()} />
      <mesh position={[-1.75, 1.6, WALLF.z0 - 0.115]} rotation={[0, PI, 0]}><planeGeometry args={[0.26, 0.12]} /><meshStandardMaterial map={ct('vTimeLock', 256, 120, (g) => { g.fillStyle = '#1A1A1E'; g.fillRect(0, 0, 256, 120); for (let k = 0; k < 3; k++) { g.fillStyle = '#E8E4DA'; g.beginPath(); g.arc(46 + k * 82, 60, 34, 0, 7); g.fill(); g.strokeStyle = '#1A1A1A'; g.lineWidth = 4; g.beginPath(); g.moveTo(46 + k * 82, 60); g.lineTo(46 + k * 82 + 20, 40); g.stroke(); } })} roughness={0.3} /></mesh>
      <FrontWall />
      <Door a={doorAngle(t)} t={t} />
      {/* ---------- the corridor (antechamber) ---------- */}
      <mesh position={[0, 0, (WALLF.z1 + COR.z1) / 2]} rotation={[-PI / 2, 0, 0]} material={floorM()} receiveShadow><planeGeometry args={[COR.x1 - COR.x0, COR.z1 - WALLF.z1]} /></mesh>
      <mesh position={[0, COR.h, (WALLF.z1 + COR.z1) / 2]} rotation={[PI / 2, 0, 0]} material={concM(2, 2)}><planeGeometry args={[COR.x1 - COR.x0, COR.z1 - WALLF.z1]} /></mesh>
      {[[COR.x0, 1], [COR.x1, -1]].map(([x, f]) => <mesh key={x} position={[x, COR.h / 2, (WALLF.z1 + STAIRS.z1 + 4) / 2]} rotation={[0, f * PI / 2, 0]} material={creamM(5)} receiveShadow><planeGeometry args={[STAIRS.z1 + 4 - WALLF.z1, COR.h]} /></mesh>)}
      {/* the upper walls of the stairwell (above the corridor ceiling line) */}
      {[[COR.x0, 1], [COR.x1, -1]].map(([x, f]) => <mesh key={'u' + x} position={[x, COR.h + 1.8, (COR.z1 + STAIRS.z1 + 4) / 2]} rotation={[0, f * PI / 2, 0]} material={creamM(2)}><planeGeometry args={[STAIRS.z1 + 4 - COR.z1, 3.6]} /></mesh>)}
      <Tube p={[0, COR.h - 0.06, 8.6]} len={1.25} on={corOn} cam={cam} />
      <Beacon t={t} on={pal === 'alarm'} cam={cam} />
      <HeatSensor t={t} cam={cam} />
      <LightSensor t={t} />
      <Camera t={t} />
      {/* conduit along the ceiling to the sensors, a fire extinguisher, a sign */}
      <Box p={[COR.x0 + 0.06, COR.h - 0.08, 8.2]} s={[0.04, 0.04, 3.5]} m={tm('vConduit', null, { color: '#B8B4A8', rough: 0.5 })} />
      <Box p={[-0.8, COR.h - 0.03, 7.7]} s={[1.9, 0.03, 0.03]} m={tm('vConduit', null, { color: '#B8B4A8', rough: 0.5 })} />
      <group position={[COR.x1 - 0.12, 0, 9.4]}><Cyl p={[0, 0.42, 0]} r0={0.08} h={0.6} m={tm('vExt', null, { color: '#C81E1E', rough: 0.3 })} /><Cyl p={[0, 0.78, 0]} r0={0.03} h={0.1} m={darkSteel()} /><Box p={[0.03, 0.83, 0]} s={[0.1, 0.02, 0.03]} m={blackP()} /></group>
      <mesh position={[COR.x0 + 0.005, 1.6, 8.9]} rotation={[0, PI / 2, 0]}><planeGeometry args={[0.5, 0.3]} /><meshStandardMaterial map={ct('vSign', 512, 300, (g) => { g.fillStyle = '#F2EEE2'; g.fillRect(0, 0, 512, 300); g.fillStyle = '#B8262E'; g.fillRect(0, 0, 512, 80); g.fillStyle = '#FFFFFF'; g.font = '900 52px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText('KLUIS  ·  VAULT', 256, 58); g.fillStyle = '#1A1A1A'; g.font = '700 30px "Open Sans", Arial'; g.fillText('Authorised persons only', 256, 150); g.fillText('Toegang verboden', 256, 200); g.fillText('-2', 256, 260); })} roughness={0.6} /></mesh>
      {/* ---------- the stairs up ---------- */}
      <Stairs />
      {/* the police: tape across the door, yellow evidence tents, a camera tripod */}
      {police(t) && <group>
        {[[0.9, 0.15], [1.35, -0.1]].map(([y, r], k) => <mesh key={k} position={[0, y, WALLF.z1 + 0.42]} rotation={[0, 0, r]}><planeGeometry args={[3.4, 0.075]} /><meshStandardMaterial map={stripeTex()} roughness={0.5} side={THREE.DoubleSide} /></mesh>)}
        {([[-0.9, 8.1, 1], [0.6, 8.9, 2], [-0.3, 9.6, 3], [0.5, 4.5, 4], [-1.4, 2.2, 5], [1.5, -0.5, 6]] as [number, number, number][]).map(([x, z, k]) => <group key={k} position={[x, 0, z]} rotation={[0, rnd(k) * 2 - 1, 0]}>
          {[1, -1].map((f) => <mesh key={f} position={[0, 0.07, f * 0.03]} rotation={[f * 0.42, f > 0 ? 0 : PI, 0]}><planeGeometry args={[0.1, 0.15]} /><meshStandardMaterial map={markerTex(k)} roughness={0.5} side={THREE.DoubleSide} /></mesh>)}
        </group>)}
      </group>}
      {/* torch beams in the dark (the light in each crew hand) */}
      {pal === 'dark' && actors.filter((a) => (a.spec as { propR?: string }).propR === 'flashlight').map((a) => <Beam key={a.id} from={[a.pos[0] + 0.22, a.pos[1] + 0.98, a.pos[2] - 0.1]} to={[a.pos[0] * 0.3, Math.max(0.2, a.pos[1] - 0.3), Math.max(WALLF.z1 + 0.1, a.pos[2] - 3.2)]} w={0.7} col="#FFF0C8" o={0.13} />)}
      {pal === 'dark' && n >= 10 && n <= 12 && <Beam from={[cam[0] + 0.35, cam[1] + 0.15, cam[2] + 0.4]} to={n === 10 ? [HS[0], HS[1] - 0.05, HS[2]] : n === 11 ? [LS[0] + 0.05, LS[1], LS[2]] : [CAMR[0], CAMR[1], CAMR[2]]} w={0.55} col="#FFF0C8" o={0.12} />}
    </group>
  );
};

// concrete stairs: 16 risers, steel nosings, a tube handrail on brackets, the landing and the door to the lobby stair
const Stairs: React.FC = () => {
  const N = 16, run = (STAIRS.z1 - STAIRS.z0) / N, rise = STAIRS.y1 / N;
  return (
    <group>
      {Array.from({ length: N }, (_, k) => <group key={k}>
        <Box p={[0, rise * (k + 0.5), STAIRS.z0 + run * (k + 0.5)]} s={[COR.x1 - COR.x0, rise, run]} m={concM(1, 1)} />
        <Box p={[0, rise * (k + 1) - 0.006, STAIRS.z0 + run * k + 0.02]} s={[COR.x1 - COR.x0 - 0.04, 0.012, 0.04]} m={tm('vNosing', null, { color: '#5A5E66', rough: 0.4, metal: 0.8 })} cast={false} />
      </group>)}
      <Box p={[0, STAIRS.y1 / 2, (STAIRS.z1 + STAIRS.z1 + 4) / 2]} s={[COR.x1 - COR.x0, STAIRS.y1, 4]} m={concM(1, 1)} />
      {/* the stair ceiling: a slope from the corridor up to the landing */}
      <mesh position={[0, COR.h + STAIRS.y1 / 2 + 0.02, (STAIRS.z0 + STAIRS.z1) / 2]} rotation={[PI / 2 + Math.atan2(STAIRS.y1, STAIRS.z1 - STAIRS.z0), 0, 0]} material={concM(1, 2)}><planeGeometry args={[COR.x1 - COR.x0, Math.hypot(STAIRS.y1, STAIRS.z1 - STAIRS.z0) + 0.2]} /></mesh>
      <mesh position={[0, COR.h + STAIRS.y1, STAIRS.z1 + 2]} rotation={[PI / 2, 0, 0]} material={concM(1, 1)}><planeGeometry args={[COR.x1 - COR.x0, 4]} /></mesh>
      {/* the handrail */}
      {(() => { const a = new THREE.Vector3(COR.x1 - 0.1, 0.95, STAIRS.z0), b = new THREE.Vector3(COR.x1 - 0.1, 0.95 + STAIRS.y1, STAIRS.z1); const mid = a.clone().add(b).multiplyScalar(0.5); const len = a.distanceTo(b); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        return <group><mesh position={mid} quaternion={q} material={chromeM()} castShadow><cylinderGeometry args={[0.022, 0.022, len, 12]} /></mesh>
          {[0.15, 0.5, 0.85].map((u) => <Box key={u} p={[COR.x1 - 0.05, 0.95 + STAIRS.y1 * u - 0.05, STAIRS.z0 + (STAIRS.z1 - STAIRS.z0) * u]} s={[0.1, 0.02, 0.02]} m={chromeM()} />)}</group>; })()}
      {/* the steel door at the top (to the lobby stair), a small lit sign */}
      <Box p={[0, STAIRS.y1 + 1.05, STAIRS.z1 + 3.9]} s={[1.0, 2.1, 0.06]} m={tm('vTopDoor', null, { color: '#5A6A7A', rough: 0.4, metal: 0.5 })} />
      <mesh position={[0, STAIRS.y1 + 2.4, STAIRS.z1 + 3.86]} rotation={[0, PI, 0]}><planeGeometry args={[0.4, 0.14]} /><meshStandardMaterial color="#20C060" emissive="#20FF70" emissiveIntensity={2.5} toneMapped={false} /></mesh>
      <Tube p={[0, COR.h + STAIRS.y1 - 0.06, STAIRS.z1 + 1.5]} len={1.0} on={1} cam={[0, 0, 0]} rotY={PI / 2} />
    </group>
  );
};
export const _v = [shade];
