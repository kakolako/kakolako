// The Admiralty: the board room where the plan is laughed at (S2-S3) and the basement map room (S4-S6), which becomes the German
// map room for S21. References (PRODUCTION_BRIEF.md): the Old Admiralty Board Room (Historic England DP150096: oak panelling,
// the wind dial over the fireplace in a carved surround, portraits, a long table); the Cabinet War Rooms' map room (IWM: cream
// walls over a dark dado, pipes on the ceiling, enamel pendant lamps over the table, pins and coloured markers, clocks, phones);
// Wren plotters' rakes on the plotting tables; wartime anti-blast tape crossed on the windows.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, MEET, MAPR, TABLE_Y, MAP_Y, MAP_W, MAP_D, G_SICILY, G_GREECE, G_SARDINIA, G_TUNIS, cutOf, prog, sprog, lerp, rnd, shotNo, clamp, palIdOf, add } from './cues';
import { tm, stoneTex } from './tex3';
import { ct, glowTex, plankTex } from './tex2';
import { parquetTex, carpetTex, walnutTex, plasterTex } from './texkit';
import { Glow, Box, Cyl } from './icekit';
import { Smoke } from './envkit';
import { mapTex } from './mapart';
import type { Fx } from './fx';

const PI = Math.PI;
// ---------------------------------------------------------------- shared pieces
// the panelling: raised fields in oak, a dado rail and a skirting, as one texture repeated along the wall
export const panelTex = (base = '#6A4428') => ct('panel' + base, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { g.globalAlpha = 0.06 + r() * 0.08; g.strokeStyle = r() < 0.5 ? '#2A1A10' : '#A87A50'; g.lineWidth = 1 + r() * 3; g.beginPath(); const y = r() * 1024; g.moveTo(0, y); g.bezierCurveTo(300, y + (r() - 0.5) * 40, 700, y + (r() - 0.5) * 40, 1024, y + (r() - 0.5) * 30); g.stroke(); }
  g.globalAlpha = 1;
  for (const [x, y, w, h] of [[60, 80, 400, 560], [564, 80, 400, 560], [60, 720, 400, 220], [564, 720, 400, 220]]) {
    g.fillStyle = 'rgba(0,0,0,0.32)'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,220,170,0.1)'; g.fillRect(x + 14, y + 14, w - 28, h - 28);
    g.strokeStyle = 'rgba(255,220,170,0.25)'; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, w - 4, h - 4); g.strokeStyle = 'rgba(0,0,0,0.45)'; g.strokeRect(x + 16, y + 16, w - 32, h - 32);
  }
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 668, 1024, 26); g.fillStyle = 'rgba(255,220,170,0.18)'; g.fillRect(0, 668, 1024, 6);
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, 968, 1024, 56);
});
// a generic oil portrait: a sitter in a dark coat against a brown ground (no real person)
export const portraitTex = (k: number) => ct('portrait' + k, 384, 512, (g, r) => {
  const gr = g.createRadialGradient(190, 200, 30, 190, 260, 360); gr.addColorStop(0, k % 2 ? '#7A5A3A' : '#5A4A3A'); gr.addColorStop(1, '#1E140E'); g.fillStyle = gr; g.fillRect(0, 0, 384, 512);
  g.fillStyle = k % 3 ? '#141A2A' : '#2A1A14'; g.beginPath(); g.moveTo(40, 512); g.bezierCurveTo(60, 330, 120, 300, 192, 300); g.bezierCurveTo(264, 300, 324, 330, 344, 512); g.fill();
  if (k % 3) { g.fillStyle = '#C8A050'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(160 + (i % 2) * 64, 380 + Math.floor(i / 2) * 50, 6, 0, 7); g.fill(); } g.fillRect(70, 470, 60, 8); g.fillRect(254, 470, 60, 8); }
  g.fillStyle = '#EAE2D2'; g.beginPath(); g.moveTo(170, 300); g.lineTo(192, 350); g.lineTo(214, 300); g.fill();
  g.fillStyle = '#D8B8A0'; g.beginPath(); g.ellipse(192, 230, 52, 66, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(120,70,50,0.35)'; g.beginPath(); g.ellipse(208, 240, 30, 50, 0, 0, 7); g.fill();
  g.fillStyle = k % 2 ? '#E8E4DC' : '#3A2A20'; g.beginPath(); g.ellipse(192, 176, 58, 30, 0, PI, 0); g.fill();
  for (let i = 0; i < 1600; i++) { g.globalAlpha = 0.05; g.fillStyle = r() < 0.5 ? '#000' : '#FFF'; g.fillRect(r() * 384, r() * 512, 2 + r() * 8, 1 + r() * 3); }
  g.globalAlpha = 0.18; g.strokeStyle = '#000'; for (let i = 0; i < 90; i++) { g.lineWidth = 1; g.beginPath(); const x = r() * 384, y = r() * 512; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 30); g.stroke(); }
  g.globalAlpha = 1;
});
export const goldM = () => tm('rmGold', null, { color: '#C8A050', rough: 0.3, metal: 0.9 });
export const brassM = () => tm('rmBrass', null, { color: '#C8A060', rough: 0.25, metal: 0.95 });
export const Frame: React.FC<{ p: V3; w: number; h: number; tex: THREE.Texture; yaw?: number }> = ({ p, w, h, tex, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <mesh material={goldM()} castShadow><boxGeometry args={[w + 0.14, h + 0.14, 0.06]} /></mesh>
    <mesh position={[0, 0, 0.034]} material={tm('rmFrameIn', null, { color: '#8A6A30', rough: 0.4, metal: 0.7 })}><boxGeometry args={[w + 0.04, h + 0.04, 0.01]} /></mesh>
    <mesh position={[0, 0, 0.041]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.55} /></mesh>
  </group>
);
// a banker's lamp: a brass stem and foot, a green glass shade glowing at its rim, the bulb lit underneath
export const BankersLamp: React.FC<{ p: V3; cam: V3; yaw?: number; on?: number }> = ({ p, cam, yaw = 0, on = 1 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.012, 0]} material={brassM()} castShadow><boxGeometry args={[0.22, 0.024, 0.13]} /></mesh>
    <mesh position={[0, 0.17, -0.03]} material={brassM()} castShadow><cylinderGeometry args={[0.009, 0.011, 0.32, 10]} /></mesh>
    <mesh position={[0, 0.34, 0.0]} rotation={[0, 0, PI / 2]} material={tm('rmLampShade', null, { color: '#1E6A3A', rough: 0.15, metal: 0.1, emissive: '#2A8A4A', emi: 0.35 * on })} castShadow>
      <cylinderGeometry args={[0.085, 0.085, 0.3, 24, 1, true, 0, PI]} />
    </mesh>
    <mesh position={[0, 0.322, 0.0]} material={tm('rmBulb', null, { color: '#FFF0D0', emissive: '#FFD8A0', emi: 6 * on })}><boxGeometry args={[0.18, 0.03, 0.03]} /></mesh>
    <Glow p={[0, 0.3, 0]} s={0.5} col="#FFD8A0" o={0.5 * on} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />
  </group>
);
// a hand reaching into a close shot: a sleeve, a cuff (with gold lace rings on a naval officer's sleeve) and the dark mitten
export const Hand3: React.FC<{ p: V3; dir: V3; len?: number; sleeve: string; rings?: number; r?: number }> = ({ p, dir, len = 0.5, sleeve, rings = 0, r = 0.042 }) => {
  const d = new THREE.Vector3(...dir).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  const at = (k: number): V3 => [p[0] + d.x * k, p[1] + d.y * k, p[2] + d.z * k];
  return (
    <group>
      <mesh position={at(len / 2 + 0.03)} quaternion={q} material={tm('rmSleeve' + sleeve, ct('sleeveT' + sleeve, 128, 128, (g, rr) => { g.fillStyle = sleeve; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 700; i++) { g.globalAlpha = 0.12; g.fillStyle = rr() < 0.5 ? '#000' : '#fff'; g.fillRect(rr() * 128, rr() * 128, 2, 1); } g.globalAlpha = 1; }), { rough: 0.9, bump: 1.2 })} castShadow>
        <cylinderGeometry args={[r * 1.25, r * 1.4, len, 16]} />
      </mesh>
      {Array.from({ length: rings }, (_, i) => <mesh key={i} position={at(0.06 + i * 0.022)} quaternion={q} material={goldM()}><cylinderGeometry args={[r * 1.29, r * 1.29, 0.011, 16]} /></mesh>)}
      <mesh position={at(0.012)} quaternion={q} material={tm('rmCuffShirt', null, { color: '#F2EEE6', rough: 0.7 })}><cylinderGeometry args={[r * 1.05, r * 1.1, 0.02, 14]} /></mesh>
      <mesh position={p} material={tm('rmMitten', null, { color: '#160C0E', rough: 0.6 })} castShadow><sphereGeometry args={[r, 16, 12]} /></mesh>
    </group>
  );
};
// a cigarette or cigar smoke thread rising from a point
export const Thread: React.FC<{ p: V3; t: number; cam: V3; s?: number; o?: number }> = ({ p, t, cam, s = 0.05, o = 0.35 }) => <Smoke p={p} t={t} cam={cam} n={7} s={s} rise={0.18} col="#D8D4E0" o={o} wind={0.03} />;

// ---------------------------------------------------------------- the board room (x 197-203, z -5.6 to 6.2, ceiling 4.4)
const RX = 3.0, RZ0 = -5.6, RZ1 = 6.2, RH = 4.4;
const windDialTex = () => ct('windDial', 512, 512, (g) => {
  g.fillStyle = '#E8DCC0'; g.fillRect(0, 0, 512, 512);
  // a painted chart of the Channel and the North Sea, with the compass points round it
  g.fillStyle = '#A8C0C8'; g.beginPath(); g.arc(256, 256, 220, 0, 7); g.fill();
  g.fillStyle = '#D8C8A0'; g.beginPath(); g.moveTo(60, 120); g.bezierCurveTo(160, 180, 180, 260, 120, 400); g.lineTo(40, 420); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(330, 70); g.bezierCurveTo(300, 200, 380, 300, 470, 330); g.lineTo(480, 60); g.closePath(); g.fill();
  g.strokeStyle = '#3A2A1A'; g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 220, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke();
  g.fillStyle = '#3A2A1A'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ['N', 'E', 'S', 'W'].forEach((s, i) => { const a = -PI / 2 + (i * PI) / 2; g.fillText(s, 256 + Math.cos(a) * 196, 256 + Math.sin(a) * 196); });
  for (let i = 0; i < 32; i++) { const a = (i * PI) / 16; g.lineWidth = i % 4 ? 2 : 4; g.beginPath(); g.moveTo(256 + Math.cos(a) * 210, 256 + Math.sin(a) * 210); g.lineTo(256 + Math.cos(a) * (i % 4 ? 200 : 186), 256 + Math.sin(a) * (i % 4 ? 200 : 186)); g.stroke(); }
});
const seaBattleTex = () => ct('seaBattle', 768, 480, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 480); gr.addColorStop(0, '#C8B890'); gr.addColorStop(0.55, '#8A7A60'); gr.addColorStop(0.56, '#3A4A50'); gr.addColorStop(1, '#1E2A30'); g.fillStyle = gr; g.fillRect(0, 0, 768, 480);
  for (let i = 0; i < 40; i++) { g.globalAlpha = 0.25; g.fillStyle = '#E8E0D0'; g.beginPath(); g.arc(r() * 768, 150 + r() * 120, 20 + r() * 60, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  for (const [x, s] of [[180, 1], [420, 1.3], [620, 0.8]]) {
    g.fillStyle = '#1A1410'; g.beginPath(); g.moveTo(x - 90 * s, 270); g.lineTo(x + 90 * s, 270); g.lineTo(x + 70 * s, 300); g.lineTo(x - 80 * s, 300); g.fill();
    for (const m of [-40, 0, 40]) { g.fillRect(x + m * s - 2, 120, 4 * s, 150); g.fillStyle = '#E8DCC0'; for (let k = 0; k < 3; k++) g.fillRect(x + m * s - 26 * s, 135 + k * 42, 52 * s, 32); g.fillStyle = '#1A1410'; }
  }
  for (let i = 0; i < 4000; i++) { g.globalAlpha = 0.05; g.fillStyle = r() < 0.5 ? '#000' : '#FFF'; g.fillRect(r() * 768, r() * 480, 3, 1); }
  g.globalAlpha = 1;
});
const windowTex = () => ct('rmWindow', 512, 1024, (g, r) => {
  // a grey London morning past the glass: rooftops, chimneys and a far dome in the haze; anti-blast tape crossed on each pane
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#9AA8C8'); gr.addColorStop(1, '#C8C8D0'); g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
  g.fillStyle = '#8A8CA0'; g.beginPath(); g.moveTo(0, 760); for (let x = 0; x <= 512; x += 32) g.lineTo(x, 700 + (r() * 60 | 0)); g.lineTo(512, 1024); g.lineTo(0, 1024); g.fill();
  g.beginPath(); g.arc(360, 690, 40, PI, 0); g.fill(); g.fillRect(352, 630, 16, 30);
  g.fillStyle = '#7A7C90'; for (let i = 0; i < 9; i++) g.fillRect(20 + i * 56, 720 + r() * 40, 10, 40);
  g.strokeStyle = 'rgba(230,220,190,0.75)'; g.lineWidth = 14;
  for (let row = 0; row < 4; row++) for (let col = 0; col < 2; col++) { const x0 = col * 256, y0 = row * 256; g.beginPath(); g.moveTo(x0 + 20, y0 + 20); g.lineTo(x0 + 236, y0 + 236); g.moveTo(x0 + 236, y0 + 20); g.lineTo(x0 + 20, y0 + 236); g.stroke(); }
});
const Window: React.FC<{ p: V3; yaw: number; w: number; h: number; curtain?: string }> = ({ p, yaw, w, h, curtain = '#5A1E22' }) => {
  const paint = tm('rmWinPaint', null, { color: '#E8E4DA', rough: 0.5 });
  const drape = tm('rmDrape' + curtain, ct('drape' + curtain, 256, 512, (g) => { g.fillStyle = curtain; g.fillRect(0, 0, 256, 512); for (let x = 0; x < 256; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, 'rgba(0,0,0,0.4)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.08)'); gr.addColorStop(1, 'rgba(0,0,0,0.4)'); g.fillStyle = gr; g.fillRect(x, 0, 32, 512); } }), { rough: 0.95, bump: 1 });
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <mesh position={[0, 0, -0.06]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={windowTex()} emissive="#FFFFFF" emissiveMap={windowTex()} emissiveIntensity={1.3} roughness={0.2} /></mesh>
      {[-1, 1].map((s) => <Box key={'j' + s} p={[s * (w / 2 + 0.06), 0, 0]} s={[0.12, h + 0.2, 0.18]} m={paint} />)}
      <Box p={[0, h / 2 + 0.08, 0]} s={[w + 0.24, 0.16, 0.18]} m={paint} /><Box p={[0, -h / 2 - 0.06, 0.06]} s={[w + 0.3, 0.08, 0.3]} m={paint} />
      {/* glazing bars, six over six */}
      {[-1, 0, 1].map((k) => <Box key={'v' + k} p={[(k * w) / 3, 0, -0.04]} s={[0.03, h, 0.04]} m={paint} />)}
      {[-0.25, 0, 0.25].map((k) => <Box key={'h' + k} p={[0, k * h, -0.04]} s={[w, k === 0 ? 0.06 : 0.03, 0.05]} m={paint} />)}
      {[-1, 1].map((s) => <mesh key={'d' + s} position={[s * (w / 2 + 0.05), -0.05, 0.14]} material={drape} castShadow><boxGeometry args={[0.5, h + 0.45, 0.08]} /></mesh>)}
      <Box p={[0, h / 2 + 0.3, 0.14]} s={[w + 1.2, 0.12, 0.12]} m={goldM()} />
    </group>
  );
};
const Chair: React.FC<{ p: V3; yaw: number; big?: boolean }> = ({ p, yaw, big }) => {
  const wood = tm('rmChairWood', walnutTex(), { rough: 0.4, bump: 0.5, color: '#C8A080' });
  const seat = tm('rmChairSeat', ct('chairLeather', 256, 256, (g, r) => { g.fillStyle = '#5A1E1A'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2000; i++) { g.globalAlpha = 0.1; g.fillStyle = r() < 0.5 ? '#000' : '#fff'; g.beginPath(); g.arc(r() * 256, r() * 256, 1, 0, 7); g.fill(); } g.globalAlpha = 1; }), { rough: 0.45, bump: 0.6 });
  const k = big ? 1.2 : 1;
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={[k, 1, k]}>
      <Box p={[0, 0.46, 0]} s={[0.46, 0.07, 0.44]} m={seat} />
      {[[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]].map(([x, z], i) => <Cyl key={i} p={[x, 0.22, z]} r0={0.022} r1={0.018} h={0.44} m={wood} />)}
      <Box p={[0, (big ? 0.95 : 0.85), -0.21]} s={[0.46, big ? 0.9 : 0.72, 0.05]} m={seat} />
      <Box p={[0, big ? 1.42 : 1.23, -0.21]} s={[0.5, 0.06, 0.07]} m={wood} />
      {big && [-1, 1].map((s) => <Box key={s} p={[s * 0.26, 0.68, 0]} s={[0.05, 0.05, 0.42]} m={wood} />)}
    </group>
  );
};
export const meetFx = (t: number): Fx[] => {
  const n = shotNo(t), M = MEET;
  const lamps: Fx[] = [
    { pos: [M[0], 1.08, M[2] - 2.0], col: '#FFD8A0', i: 3.2, cardI: 3.0, rim: 1.6, shadow: true, cardCol: '#FFE6C8' },
    { pos: [M[0], 1.08, M[2] + 2.2], col: '#FFD8A0', i: 3.2, cardI: 3.2, rim: 2.2, shadow: n === 3, cardCol: '#FFE6C8' },
    { pos: [M[0], 0.55, M[2] - 5.15], col: '#FF9A50', i: 4.5, rim: 1.2 },
    { pos: [M[0], 2.4, M[2] + 5.6], col: '#B8C4E8', i: 6, rim: 1 },
  ];
  // the wide after "carrying" sees the whole room: the candles and the window fill lifted so the laughing table reads
  return n === 3 && t > T.carrying ? [lamps[1], { ...lamps[0], i: 5.5, cardI: 3.8 }, lamps[2], { ...lamps[3], i: 13 }] : lamps;
};
const MeetingRoom: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const M = MEET, n = shotNo(t);
  const floor = useMemo(() => { const m = tm('meetFloor', parquetTex(), { rough: 0.32, bump: 0.5, rep: [3, 6] }); m.name = 'meetFloor'; return m; }, []);
  const panel = tm('rmPanel', panelTex(), { rough: 0.5, bump: 0.6, rep: [5, 1] });
  const panelS = tm('rmPanelS', panelTex(), { rough: 0.5, bump: 0.6, rep: [12, 1] });
  const plaster = tm('rmPlaster', plasterTex('#5A6A50'), { rough: 0.9, bump: 0.4, rep: [3, 1] });
  const ceil = tm('rmCeil', plasterTex('#E8E0CC'), { rough: 0.9, bump: 0.3, rep: [2, 4] });
  const top = tm('rmTable', walnutTex(), { rough: 0.22, bump: 0.3, rep: [1, 4], color: '#B87A50' });
  const wood = tm('rmWoodDark', walnutTex(), { rough: 0.35, bump: 0.4, color: '#8A5A38' });
  const marble = tm('rmMarble', stoneTex('marble', '#E8E2D8'), { rough: 0.25, bump: 0.3 });
  const runner = tm('rmRunner', carpetTex(), { rough: 0.95, bump: 0.8, rep: [1, 5] });
  const leather = tm('rmBlotter', null, { color: '#2A4A32', rough: 0.6 });
  const paper = tm('rmPaper', null, { color: '#F2ECDC', rough: 0.8 });
  const china = tm('rmChina', null, { color: '#F8F6F0', rough: 0.2 });
  const glass = tm('rmGlass', null, { color: '#E8F0F4', rough: 0.05, transparent: true, opacity: 0.35, metal: 0.1 });
  const places: [number, number][] = [[-0.42, -1.7], [0.42, -2.25], [0.42, -0.25], [-0.42, 0.35], [-0.42, 1.6], [0.42, 1.4], [-0.42, 2.6], [0.42, 2.6]];
  const fireOn = 0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 7.3);
  return (
    <group>
      {/* floor, runner, ceiling with a plaster cornice */}
      <mesh position={[M[0], 0, (RZ0 + RZ1) / 2]} rotation={[-PI / 2, 0, 0]} material={floor} receiveShadow><planeGeometry args={[RX * 2, RZ1 - RZ0]} /></mesh>
      <mesh position={[M[0], 0.006, 0.3]} rotation={[-PI / 2, 0, 0]} material={runner} receiveShadow><planeGeometry args={[2.2, 9.4]} /></mesh>
      <mesh position={[M[0], RH, (RZ0 + RZ1) / 2]} rotation={[PI / 2, 0, 0]} material={ceil}><planeGeometry args={[RX * 2, RZ1 - RZ0]} /></mesh>
      {/* walls: oak panelling to 2.5 m, green plaster above, a gilt picture rail and cornice */}
      {[-1, 1].map((s) => (
        <group key={'w' + s}>
          <mesh position={[M[0] + s * RX, 1.25, (RZ0 + RZ1) / 2]} rotation={[0, -s * PI / 2, 0]} material={panelS} receiveShadow><planeGeometry args={[RZ1 - RZ0, 2.5]} /></mesh>
          <mesh position={[M[0] + s * RX, 3.45, (RZ0 + RZ1) / 2]} rotation={[0, -s * PI / 2, 0]} material={plaster}><planeGeometry args={[RZ1 - RZ0, 1.9]} /></mesh>
          <Box p={[M[0] + s * (RX - 0.04), 2.52, (RZ0 + RZ1) / 2]} s={[0.08, 0.06, RZ1 - RZ0]} m={goldM()} />
          <Box p={[M[0] + s * (RX - 0.08), RH - 0.12, (RZ0 + RZ1) / 2]} s={[0.16, 0.24, RZ1 - RZ0]} m={ceil} />
        </group>
      ))}
      {[RZ0, RZ1].map((z, i) => (
        <group key={'e' + i}>
          <mesh position={[M[0], 1.25, z]} rotation={[0, i ? PI : 0, 0]} material={panel} receiveShadow><planeGeometry args={[RX * 2, 2.5]} /></mesh>
          <mesh position={[M[0], 3.45, z]} rotation={[0, i ? PI : 0, 0]} material={plaster}><planeGeometry args={[RX * 2, 1.9]} /></mesh>
          <Box p={[M[0], RH - 0.12, z + (i ? -0.08 : 0.08)]} s={[RX * 2, 0.24, 0.16]} m={ceil} />
        </group>
      ))}
      {/* the head wall: the marble fireplace with its coal fire, the clock and candlesticks, the wind dial above in a carved surround */}
      <group position={[M[0], 0, RZ0 + 0.01]}>
        <Box p={[0, 0.62, 0.18]} s={[1.9, 1.24, 0.36]} m={marble} />
        <mesh position={[0, 0.46, 0.361]}><planeGeometry args={[0.9, 0.84]} /><meshStandardMaterial color="#120806" roughness={0.9} /></mesh>
        <Box p={[0, 1.28, 0.24]} s={[2.15, 0.08, 0.5]} m={marble} />
        <group position={[0, 0.22, 0.25]}>
          {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 0.6, 0.04 + rnd(i * 3) * 0.12, (rnd(i * 5) - 0.5) * 0.15]} material={tm('rmCoal' + (i % 3), null, { color: '#1A1410', rough: 0.8, emissive: '#FF5A1A', emi: (i % 3 === 0 ? 2.2 : 0.8) * fireOn })}><dodecahedronGeometry args={[0.05 + rnd(i * 7) * 0.03, 0]} /></mesh>)}
          <Box p={[0, -0.02, 0]} s={[0.7, 0.04, 0.22]} m={tm('rmGrate', null, { color: '#1A1A1A', rough: 0.5, metal: 0.7 })} />
          <Glow p={[0, 0.12, 0.05]} s={0.9} col="#FF7A30" o={0.55 * fireOn} cam={[cam[0] - M[0], cam[1] - 0.22, cam[2] - RZ0 - 0.26]} />
        </group>
        <mesh position={[0, 1.44, 0.3]} material={tm('rmClock', null, { color: '#3A2418', rough: 0.3 })} castShadow><boxGeometry args={[0.32, 0.26, 0.14]} /></mesh>
        <mesh position={[0, 1.46, 0.372]}><circleGeometry args={[0.085, 24]} /><meshStandardMaterial color="#F2ECDC" roughness={0.4} /></mesh>
        {[-0.75, 0.75].map((x, i) => <group key={i}><Cyl p={[x, 1.48, 0.3]} r0={0.04} r1={0.02} h={0.32} m={brassM()} /><Cyl p={[x, 1.7, 0.3]} r0={0.013} h={0.14} m={tm('rmCandle', null, { color: '#F4EEDC', rough: 0.6 })} /></group>)}
        <mesh position={[0, 2.95, 0.04]} material={goldM()} castShadow><torusGeometry args={[0.62, 0.07, 10, 40]} /></mesh>
        <mesh position={[0, 2.95, 0.03]}><circleGeometry args={[0.6, 48]} /><meshStandardMaterial map={windDialTex()} roughness={0.5} /></mesh>
        <group position={[0, 2.95, 0.07]} rotation={[0, 0, -0.6 + 0.04 * Math.sin(t * 0.7)]}><mesh position={[0, 0.25, 0]} material={goldM()}><boxGeometry args={[0.03, 0.5, 0.01]} /></mesh><mesh position={[0, 0.5, 0]} rotation={[0, 0, PI / 4]} material={goldM()}><boxGeometry args={[0.07, 0.07, 0.01]} /></mesh></group>
        {/* the carved surround: garlands of leaves and a crown of shells, gilt */}
        {Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * PI * 2; return <mesh key={'c' + i} position={[Math.cos(a) * 0.78, 2.95 + Math.sin(a) * 0.78, 0.06]} rotation={[0, 0, a]} material={tm('rmCarve', walnutTex(), { color: '#C89A60', rough: 0.4, bump: 1.5 })} castShadow scale={[1, 0.6, 0.5]}><sphereGeometry args={[0.09, 8, 6]} /></mesh>; })}
      </group>
      {/* portraits along the side walls, the sea battle on the far wall between the windows */}
      {[-3.2, 0.4, 3.6].map((z, i) => <Frame key={'pl' + i} p={[M[0] - RX + 0.04, 3.2, z]} w={0.8} h={1.05} tex={portraitTex(i)} yaw={PI / 2} />)}
      {[-3.2, 0.4, 3.6].map((z, i) => <Frame key={'pr' + i} p={[M[0] + RX - 0.04, 3.2, z]} w={0.8} h={1.05} tex={portraitTex(i + 3)} yaw={-PI / 2} />)}
      <Frame p={[M[0], 3.05, RZ1 - 0.04]} w={1.3} h={0.8} tex={seaBattleTex()} yaw={PI} />
      {[-1.9, 1.9].map((x, i) => <Window key={'win' + i} p={[M[0] + x, 2.25, RZ1 - 0.02]} yaw={PI} w={1.1} h={2.5} />)}
      {/* bookcases and a globe along the walls */}
      {[-4.2, -1.4, 2.2].map((z, i) => <group key={'bk' + i} position={[M[0] + RX - 0.22, 0, z]}>
        <Box p={[0, 1.05, 0]} s={[0.4, 2.1, 1.2]} m={wood} />
        {[0.35, 0.8, 1.25, 1.7].map((y, k) => <group key={k}>{Array.from({ length: 14 }, (_, j) => <mesh key={j} position={[-0.06, y + 0.15, -0.52 + j * 0.075]} material={tm('rmBook' + ((i + k + j) % 5), null, { color: ['#5A1E1A', '#1E2A4A', '#2A4A2A', '#6A4A2A', '#3A3A3A'][(i + k + j) % 5], rough: 0.7 })} castShadow><boxGeometry args={[0.28, 0.28 + rnd(i * 31 + k * 7 + j) * 0.06, 0.06]} /></mesh>)}</group>)}
      </group>)}
      {/* the long table: a mahogany top on turned pedestals, blotters, papers, the tea things at the head, carafes, ashtrays */}
      <Box p={[M[0], TABLE_Y - 0.025, 0]} s={[1.25, 0.05, 6.2]} m={top} />
      <Box p={[M[0], TABLE_Y - 0.08, 0]} s={[1.1, 0.07, 6.0]} m={wood} />
      {[-2.4, -0.8, 0.8, 2.4].map((z, i) => <group key={'ped' + i}><Cyl p={[M[0], 0.36, z]} r0={0.09} r1={0.07} h={0.62} m={wood} />{[0, PI / 2, PI, -PI / 2].map((a, k) => <Box key={k} p={[M[0] + Math.sin(a) * 0.2, 0.05, z + Math.cos(a) * 0.2]} s={[0.08, 0.06, 0.32]} r={[0, a, 0]} m={wood} />)}</group>)}
      {places.map(([x, z], i) => (
        <group key={'pc' + i}>
          <Box p={[M[0] + x, TABLE_Y + 0.004, z]} s={[0.36, 0.008, 0.26]} m={leather} />
          <Box p={[M[0] + x + (x > 0 ? -0.02 : 0.02), TABLE_Y + 0.011, z + 0.02]} s={[0.21, 0.004, 0.297]} r={[0, (rnd(i) - 0.5) * 0.3, 0]} m={paper} />
          <Cyl p={[M[0] + x * 0.4, TABLE_Y + 0.06, z - 0.18]} r0={0.03} r1={0.035} h={0.11} m={glass} />
          <Cyl p={[M[0] + x * 1.25, TABLE_Y + 0.006, z + 0.15]} r0={0.004} h={0.17} m={tm('rmPencil', null, { color: '#C8A040', rough: 0.5 })} rot={[PI / 2, (rnd(i * 3) - 0.5), 0]} />
        </group>
      ))}
      {[[-0.15, -0.9], [0.15, 1.0]].map(([x, z], i) => <group key={'ash' + i}><Cyl p={[M[0] + x, TABLE_Y + 0.015, z]} r0={0.07} r1={0.06} h={0.03} m={tm('rmAsh', null, { color: '#4A5A60', rough: 0.22, metal: 0.3 })} /><Cyl p={[M[0] + x + 0.04, TABLE_Y + 0.035, z]} r0={0.005} h={0.07} m={paper} rot={[0, 0, PI / 2 - 0.2]} /><Thread p={[M[0] + x + 0.075, TABLE_Y + 0.045, z]} t={t + i} cam={cam} /></group>)}
      {[[0.0, -0.6], [0.0, 1.9]].map(([x, z], i) => <group key={'caraf' + i}><Cyl p={[M[0] + x, TABLE_Y + 0.12, z]} r0={0.07} r1={0.03} h={0.24} m={glass} /><Cyl p={[M[0] + x, TABLE_Y + 0.06, z]} r0={0.065} r1={0.065} h={0.1} m={tm('rmWater', null, { color: '#C8E0F0', rough: 0.05, transparent: true, opacity: 0.5 })} /></group>)}
      {/* the head of the table: a silver tea tray, the pot, the admiral's saucer and his papers */}
      <group position={[M[0], TABLE_Y, -2.8]}>
        <Box p={[0.32, 0.006, 0.05]} s={[0.42, 0.012, 0.3]} m={tm('rmSilver', null, { color: '#D8DCE0', rough: 0.18, metal: 0.95 })} />
        <mesh position={[0.3, 0.09, 0.05]} material={tm('rmSilver', null, { color: '#D8DCE0', rough: 0.18, metal: 0.95 })} castShadow><sphereGeometry args={[0.085, 18, 14]} /></mesh>
        <Cyl p={[0.4, 0.13, 0.05]} r0={0.012} r1={0.008} h={0.12} m={tm('rmSilver', null, { color: '#D8DCE0', rough: 0.18, metal: 0.95 })} rot={[0, 0, -0.9]} />
        <Cyl p={[0.18, 0.04, 0.1]} r0={0.035} r1={0.03} h={0.06} m={china} /><Cyl p={[0.18, 0.006, 0.1]} r0={0.06} h={0.008} m={china} />
        <Box p={[-0.2, 0.01, 0.12]} s={[0.24, 0.02, 0.32]} r={[0, 0.15, 0]} m={tm('rmFolderBuff', null, { color: '#C8A860', rough: 0.8 })} />
        <Box p={[-0.2, 0.022, 0.12]} s={[0.05, 0.003, 0.33]} r={[0, 0.15, 0]} m={tm('rmFolderRed', null, { color: '#B82A22', rough: 0.8 })} />
      </group>
      {/* the three banker's lamps down the middle; empty chairs and the occupied ones; the admiral's carved chair */}
      {[-2.0, 0.2, 2.2].map((z, i) => <BankersLamp key={'lamp' + i} p={[M[0], TABLE_Y, z]} cam={cam} yaw={PI / 2} />)}
      {[[-0.95, -1.7], [-0.95, 0.35], [-0.95, 1.6], [-0.95, 2.6], [0.95, -2.25], [0.95, -0.25], [0.95, 1.4], [0.95, 2.6]].map(([x, z], i) => <Chair key={'ch' + i} p={[M[0] + x, 0, z]} yaw={x < 0 ? PI / 2 : -PI / 2} />)}
      <Chair p={[M[0], 0, -3.75]} yaw={0} big />
      {/* tea spraying from the admiral's lips on "CORPSE" */}
      {n === 3 && <TeaSpray t={t} at={T.CORPSE - 0.02} p={[M[0], 1.32, -3.3]} />}
    </group>
  );
};
const TeaSpray: React.FC<{ t: number; at: number; p: V3 }> = ({ t, at, p }) => {
  const dt = t - at; if (dt < 0 || dt > 1.2) return null;
  return (
    <group>
      {Array.from({ length: 40 }, (_, i) => {
        const a = (rnd(i * 1.7) - 0.5) * 1.4, sp = 1.2 + rnd(i * 3.3) * 1.4, up = 0.6 + rnd(i * 5.1) * 0.8;
        const x = p[0] + Math.sin(a) * sp * 0.5 * dt, z = p[2] + Math.cos(a) * sp * dt, y = p[1] + up * dt - 4.9 * dt * dt;
        if (y < TABLE_Y + 0.005) return null;
        return <mesh key={i} position={[x, y, z]} material={tm('rmTea', null, { color: '#B8803A', rough: 0.1, transparent: true, opacity: 0.85 })}><sphereGeometry args={[0.006 + rnd(i) * 0.008, 6, 5]} /></mesh>;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- the map room (x 236.5-243.5, z -3 to 3.5, ceiling 3.4)
const MX0 = -3.5, MX1 = 3.5, MZ0 = -3.0, MZ1 = 3.5, MH = 3.4;
const pinM = (c: string) => tm('rmPin' + c, null, { color: c, rough: 0.3, metal: 0.2 });
const MapFlag: React.FC<{ p: V3; col: string; s?: number; lift?: number }> = ({ p, col, s = 1, lift = 0 }) => (
  <group position={[p[0], p[1] + lift, p[2]]} scale={s}>
    <mesh position={[0, 0.045, 0]} material={brassM()} castShadow><cylinderGeometry args={[0.0018, 0.0018, 0.09, 6]} /></mesh>
    <mesh position={[0.016, 0.075, 0]} material={tm('rmFlag' + col, null, { color: col, rough: 0.6, side: THREE.DoubleSide })} castShadow><planeGeometry args={[0.03, 0.022]} /></mesh>
    <mesh position={[0, 0.092, 0]} material={brassM()}><sphereGeometry args={[0.004, 8, 6]} /></mesh>
  </group>
);
// a plotting model (v2): a painted landing ship with a shaped, bevelled hull, a deck, a bridge with windows, a funnel,
// a lowered bow ramp, deck crates and a flag
const LC_HULL = (() => { const s = new THREE.Shape(); const L = 0.034, W = 0.012; s.moveTo(-L, -W * 0.75); s.quadraticCurveTo(-L - 0.006, 0, -L, W * 0.75);
  s.lineTo(L - 0.004, W); s.lineTo(L, W * 0.85); s.lineTo(L, -W * 0.85); s.lineTo(L - 0.004, -W); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.0022, bevelThickness: 0.0022, bevelSegments: 3, curveSegments: 10 }); g.rotateX(-PI / 2); return g; })();
const LandingModel: React.FC<{ p: V3; yaw: number; s?: number }> = ({ p, yaw, s = 1.15 }) => {
  const hull = tm('rmModelHull', null, { color: '#7E8892', rough: 0.38, metal: 0.15 });
  const dark = tm('rmModelDark', null, { color: '#4A5058', rough: 0.45 });
  const deck = tm('rmModelDeck', null, { color: '#9A8466', rough: 0.6 });
  const red = tm('rmModelRed', null, { color: '#8A2A22', rough: 0.5 });
  const win = tm('rmModelWin', null, { color: '#1A2026', rough: 0.15, metal: 0.4 });
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={s}>
      <mesh geometry={LC_HULL} position={[0, 0.0022, 0]} material={hull} castShadow receiveShadow />
      <mesh position={[0, 0.0022, 0]} rotation={[-PI / 2, 0, 0]} material={red}><planeGeometry args={[0.07, 0.026]} /></mesh>
      <mesh position={[0.002, 0.0165, 0]} rotation={[-PI / 2, 0, 0]} material={deck} receiveShadow><planeGeometry args={[0.058, 0.02]} /></mesh>
      {/* the bow ramp, lowered a little */}
      <Box p={[0.037, 0.011, 0]} s={[0.004, 0.013, 0.021]} r={[0, 0, -0.35]} m={dark} />
      {/* the bridge: two decks with a row of windows, a mast */}
      <Box p={[-0.02, 0.022, 0]} s={[0.018, 0.011, 0.018]} m={hull} />
      <Box p={[-0.022, 0.03, 0]} s={[0.012, 0.007, 0.014]} m={hull} />
      {[-1, 1].map((k) => <Box key={k} p={[-0.022, 0.031, k * 0.0072]} s={[0.009, 0.0025, 0.0006]} m={win} />)}
      <Box p={[-0.0158, 0.031, 0]} s={[0.0006, 0.0025, 0.01]} m={win} />
      <Cyl p={[-0.028, 0.03, 0.004]} r0={0.0028} h={0.012} m={dark} />
      <Cyl p={[-0.022, 0.042, 0]} r0={0.0006} h={0.02} m={dark} />
      {/* deck cargo: crates and a lorry-shaped block under a tarpaulin */}
      {[[0.006, -0.004], [0.014, 0.004], [0.022, -0.003]].map(([x, z], i) => <Box key={i} p={[x, 0.0195, z]} s={[0.006, 0.005, 0.006]} m={i === 1 ? tm('rmModelTarp', null, { color: '#5A6A3A', rough: 0.8 }) : deck} />)}
      <MapFlag p={[-0.022, 0.034, 0]} col="#2A4AA8" s={0.35} />
    </group>
  );
};
const BigArrow: React.FC<{ from: V3; to: V3 }> = ({ from, to }) => {
  const dx = to[0] - from[0], dz = to[2] - from[2], len = Math.hypot(dx, dz), yaw = Math.atan2(-dz, dx);
  const shape = useMemo(() => { const s = new THREE.Shape(); const w = 0.022, hw = 0.05, hl = 0.07; s.moveTo(0, -w); s.lineTo(len - hl, -w); s.lineTo(len - hl, -hw); s.lineTo(len, 0); s.lineTo(len - hl, hw); s.lineTo(len - hl, w); s.lineTo(0, w); s.closePath(); return s; }, [len]);
  const geo = useMemo(() => { const g = new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1 }); g.rotateX(-PI / 2); return g; }, [shape]);
  return <mesh geometry={geo} position={[from[0], from[1] + 0.002, from[2]]} rotation={[0, yaw, 0]} material={tm('rmArrow', null, { color: '#C8282E', rough: 0.25 })} castShadow receiveShadow />;
};
const rakeM = () => tm('rmRake', null, { color: '#B88A58', rough: 0.5 });
// the plotter's rake: a long handle and a cross-blade, pushing the models across the map
const Rake: React.FC<{ head: V3; yaw: number }> = ({ head, yaw }) => (
  <group position={head} rotation={[0, yaw, 0]}>
    <Box p={[0, 0.012, 0]} s={[0.014, 0.024, 0.17]} m={rakeM()} />
    <Box p={[0.0, 0.026, 0]} s={[0.02, 0.006, 0.05]} m={brassM()} />
    <mesh position={[0.36, 0.09, 0]} rotation={[0, 0, PI / 2 - 0.22]} material={rakeM()} castShadow><cylinderGeometry args={[0.006, 0.007, 0.74, 8]} /></mesh>
  </group>
);
// the planner's model ships pushed toward Sicily (S4): from off Tunis to south of Sicily
const lcAt = (t: number, k: number): V3 => {
  const u = sprog(t, cutOf(4) + 0.15, cutOf(5) - 0.2);
  const from = add(G_TUNIS, [0.04 + (k - 1) * 0.045, 0, 0.06 + (k % 2) * 0.03]), to = add(G_SICILY, [-0.05 + (k - 1) * 0.045, 0, 0.11 + (k % 2) * 0.025]);
  const p: V3 = [lerp(from[0], to[0], u), MAP_Y, lerp(from[2], to[2], u)];
  return t < cutOf(4) ? from : p;
};
// the flag carried from Sicily to Greece (S6)
const flagAt = (t: number): { p: V3; lift: number } => {
  const a = T.so + 0.25, b = T.somewhere + 0.35, u = sprog(t, a, b);
  const p: V3 = [lerp(G_SICILY[0], G_GREECE[0], u), MAP_Y, lerp(G_SICILY[2] - 0.02, G_GREECE[2] - 0.02, u)];
  const lift = t < a || t > b ? 0 : 0.06 * Math.sin(prog(t, a, b) * PI) + (t < a + 0.12 ? 0.06 * prog(t, a, a + 0.12) : 0);
  return { p, lift: t < cutOf(6) ? 0 : Math.max(0, lift) };
};
// the German pins (S21): in on "tanks" (Greece), then "troops" (Sardinia); the hand slams them and lifts away
const PIN_G: V3[] = [add(G_GREECE, [-0.02, 0, -0.04]), add(G_GREECE, [0.02, 0, 0.01]), add(G_GREECE, [-0.04, 0, 0.03])];
const PIN_S: V3[] = [add(G_SARDINIA, [0.0, 0, -0.03]), add(G_SARDINIA, [0.02, 0, 0.02])];
const slam = (t: number, at: number) => (t < at - 0.25 ? 0.18 : t < at ? 0.18 - 0.03 * Math.sin(prog(t, at - 0.25, at) * PI) * 0 + (0.18 * (1 - prog(t, at - 0.1, at)) - 0.18) + 0.18 : 0);
export const mapFx = (t: number): Fx[] => {
  const german = palIdOf(t) === 'gmap', R = MAPR;
  if (german) return [
    { pos: [R[0] + 0.1, 2.05, R[2] - 0.15], col: '#FFF0D8', i: 4.2, cardI: 3.6, rim: 1.8, shadow: true, cardCol: '#F4F0FF' },
    { pos: [R[0] - 2.6, 2.6, R[2] - 2.6], col: '#A8B8E8', i: 5, rim: 1.2 },
    { pos: [R[0] + 2.2, 1.6, R[2] + 2.0], col: '#C8C8D8', i: 2 },
  ];
  return [
    { pos: [R[0] + 0.05, 1.95, R[2] + 0.1], col: '#FFE0B0', i: 4.0, cardI: 3.4, rim: 1.8, shadow: true, cardCol: '#FFE8C8' },
    { pos: [R[0] - 2.2, 2.2, R[2] - 2.4], col: '#FFD8A0', i: 3, rim: 1.2 },
    { pos: [R[0] + 2.6, 2.4, R[2] + 2.4], col: '#B8C4E8', i: 3 },
  ];
};
const MapRoom: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const R = MAPR, n = shotNo(t), german = palIdOf(t) === 'gmap';
  const wallTop = tm('rmMapWallTop' + german, plasterTex(german ? '#A8A898' : '#D8CCAA'), { rough: 0.9, bump: 0.4, rep: [3, 1] });
  const dado = tm('rmMapDado' + german, plasterTex(german ? '#4A5048' : '#4A3A2A'), { rough: 0.6, bump: 0.3, rep: [3, 1] });
  const floor = tm('rmMapFloor' + german, german ? stoneTex('gfloor', '#6A6A66') : parquetTex(), { rough: german ? 0.8 : 0.4, bump: 0.5, rep: [3, 3] });
  const frame = tm('rmMapFrame', walnutTex(), { rough: 0.35, bump: 0.4, color: german ? '#7A6A5A' : '#A87050' });
  const mapM = tm('rmMap' + german, mapTex(german), { rough: 0.7, bump: 0.05 });
  const pipe = tm('rmPipe', null, { color: german ? '#5A6058' : '#8A7A5A', rough: 0.5, metal: 0.5 });
  const cab = tm('rmCab' + german, null, { color: german ? '#5A6460' : '#5A6A4A', rough: 0.5, metal: 0.4 });
  const lc = [0, 1, 2].map((k) => lcAt(t, k));
  const flag = flagAt(t);
  // the planner's hand: on the rake (S4), on the flag (S6); the general's hand on the pins (S21)
  const rakeHead: V3 = add(lc[1], [0.0, 0, 0.055]);
  const gHand = (() => {
    if (n !== 21) return null;
    const tg = T.tanks, ts = T.troops;
    const tgt = t < (tg + ts) / 2 ? PIN_G[0] : PIN_S[0];
    const at = t < (tg + ts) / 2 ? tg : ts;
    const h = t < at - 0.25 ? 0.2 : t < at - 0.05 ? 0.2 + 0.05 * Math.sin(prog(t, at - 0.25, at - 0.05) * PI / 2) : t < at ? lerp(0.25, 0.035, prog(t, at - 0.05, at)) : t < at + 0.3 ? 0.035 : lerp(0.035, 0.25, sprog(t, at + 0.3, at + 0.55));
    return { p: [tgt[0] + 0.01, MAP_Y + h, tgt[2] - 0.05] as V3 };
  })();
  return (
    <group>
      <mesh position={[R[0], 0, R[2] + (MZ0 + MZ1) / 2]} rotation={[-PI / 2, 0, 0]} material={floor} receiveShadow><planeGeometry args={[MX1 - MX0, MZ1 - MZ0]} /></mesh>
      <mesh position={[R[0], MH, R[2] + (MZ0 + MZ1) / 2]} rotation={[PI / 2, 0, 0]} material={tm('rmMapCeil', plasterTex('#C8C0A8'), { rough: 0.95 })}><planeGeometry args={[MX1 - MX0, MZ1 - MZ0]} /></mesh>
      {[[MX0, 0], [MX1, 0]].map(([x], i) => <group key={'sw' + i}>
        <mesh position={[R[0] + x, 2.3, R[2] + (MZ0 + MZ1) / 2]} rotation={[0, i ? -PI / 2 : PI / 2, 0]} material={wallTop}><planeGeometry args={[MZ1 - MZ0, 2.2]} /></mesh>
        <mesh position={[R[0] + x, 0.6, R[2] + (MZ0 + MZ1) / 2]} rotation={[0, i ? -PI / 2 : PI / 2, 0]} material={dado}><planeGeometry args={[MZ1 - MZ0, 1.2]} /></mesh>
      </group>)}
      {[MZ0, MZ1].map((z, i) => <group key={'ew' + i}>
        <mesh position={[R[0], 2.3, R[2] + z]} rotation={[0, i ? PI : 0, 0]} material={wallTop}><planeGeometry args={[MX1 - MX0, 2.2]} /></mesh>
        <mesh position={[R[0], 0.6, R[2] + z]} rotation={[0, i ? PI : 0, 0]} material={dado}><planeGeometry args={[MX1 - MX0, 1.2]} /></mesh>
      </group>)}
      {/* ceiling pipes and ducts along the room */}
      {[-1.6, -0.9, 1.3].map((x, i) => <Cyl key={'pp' + i} p={[R[0] + x, MH - 0.18 - i * 0.05, R[2] + 0.25]} r0={0.05 + i * 0.02} h={MZ1 - MZ0} m={pipe} rot={[PI / 2, 0, 0]} />)}
      <Box p={[R[0] + 2.4, MH - 0.25, R[2] + 0.25]} s={[0.5, 0.3, MZ1 - MZ0]} m={pipe} />
      {/* the pendant lamp over the table: a wide enamel shade, green outside, white inside, on its rod */}
      <group position={[R[0] + 0.05, 2.0, R[2] + 0.1]}>
        <Cyl p={[0, (MH - 2.0) / 2 + 0.1, 0]} r0={0.01} h={MH - 2.0} m={pipe} />
        <mesh position={[0, 0.08, 0]} material={tm('rmPendant' + german, null, { color: german ? '#3A3E3A' : '#2A5A3A', rough: 0.3, metal: 0.3, side: THREE.DoubleSide })} castShadow><coneGeometry args={[0.42, 0.22, 32, 1, true]} /></mesh>
        <mesh position={[0, 0.06, 0]} material={tm('rmPendantIn', null, { color: '#FFFFFF', rough: 0.5, emissive: '#FFE8C0', emi: 0.6, side: THREE.BackSide })}><coneGeometry args={[0.41, 0.2, 32, 1, true]} /></mesh>
        <mesh position={[0, -0.02, 0]} material={tm('rmPendBulb', null, { color: '#FFF4E0', emissive: '#FFE0B0', emi: 8 })}><sphereGeometry args={[0.05, 14, 12]} /></mesh>
        <Glow p={[0, -0.05, 0]} s={0.8} col="#FFE0B0" o={0.5} cam={[cam[0] - R[0] - 0.05, cam[1] - 2.0, cam[2] - R[2] - 0.1]} />
      </group>
      {/* the map table: a framed top with a raised lip, the map under glass-smooth varnish, turned legs */}
      <Box p={[R[0], MAP_Y - 0.03, R[2]]} s={[MAP_W + 0.24, 0.05, MAP_D + 0.24]} m={frame} />
      {[-1, 1].map((s) => <Box key={'lx' + s} p={[R[0] + s * (MAP_W / 2 + 0.09), MAP_Y + 0.012, R[2]]} s={[0.06, 0.035, MAP_D + 0.24]} m={frame} />)}
      {[-1, 1].map((s) => <Box key={'lz' + s} p={[R[0], MAP_Y + 0.012, R[2] + s * (MAP_D / 2 + 0.09)]} s={[MAP_W + 0.24, 0.035, 0.06]} m={frame} />)}
      <mesh position={[R[0], MAP_Y + 0.001, R[2]]} rotation={[-PI / 2, 0, 0]} material={mapM} receiveShadow><planeGeometry args={[MAP_W, MAP_D]} /></mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Cyl key={'leg' + i} p={[R[0] + a * (MAP_W / 2 - 0.05), (MAP_Y - 0.05) / 2, R[2] + b * (MAP_D / 2 - 0.05)]} r0={0.05} r1={0.04} h={MAP_Y - 0.05} m={frame} />)}
      <Box p={[R[0], 0.12, R[2]]} s={[MAP_W - 0.1, 0.04, 0.06]} m={frame} />
      {/* things on the map: Allied flags in North Africa, dividers, a parallel rule, a pencil, a cup; the German edition has its own pins */}
      {!german && <>
        {[[2.9, 36.6, '#2A4AA8'], [5.7, 36.3, '#2A4AA8'], [8.2, 36.3, '#C8282E'], [9.9, 36.9, '#C8282E'], [14.5, 35.9, '#2A4AA8'], [10.4, 35.6, '#E8C040'], [13.3, 32.8, '#C8282E']].map(([lo, la, c], i) => {
          const g = [MAPR[0] - MAP_W / 2 + (((lo as number) + 4) / 34) * MAP_W, MAP_Y, MAPR[2] - MAP_D / 2 + ((46 - (la as number)) / 16.5) * MAP_D] as V3; return <MapFlag key={'af' + i} p={g} col={c as string} />; })}
        {lc.map((p, k) => <LandingModel key={'lc' + k} p={p} yaw={0.12 + k * 0.08} />)}
        {n >= 5 && <BigArrow from={add(G_TUNIS, [0.02, 0, 0.12])} to={add(G_SICILY, [-0.04, 0, 0.07])} />}
        <MapFlag p={flag.p} col="#C8282E" lift={flag.lift} s={1.2} />
        <group position={[R[0] + 0.85, MAP_Y + 0.004, R[2] + 0.55]} rotation={[0, 0.4, 0]}>
          <Box p={[0, 0, 0]} s={[0.32, 0.006, 0.05]} m={tm('rmRule', null, { color: '#1A1A1A', rough: 0.3 })} /><Box p={[0, 0, 0.08]} s={[0.32, 0.006, 0.05]} m={tm('rmRule', null, { color: '#1A1A1A', rough: 0.3 })} />
          {[-0.1, 0.1].map((x, i) => <Box key={i} p={[x, 0.006, 0.04]} s={[0.012, 0.004, 0.1]} m={brassM()} />)}
        </group>
        <group position={[R[0] - 0.95, MAP_Y + 0.006, R[2] + 0.5]} rotation={[0, -0.5, 0]}>
          {[-1, 1].map((s) => <Box key={s} p={[0, 0, s * 0.02]} s={[0.15, 0.005, 0.006]} r={[0, s * 0.15, 0]} m={tm('rmDivider', null, { color: '#D8DCE0', rough: 0.2, metal: 0.9 })} />)}
        </group>
        <Cyl p={[R[0] - 0.3, MAP_Y + 0.004, R[2] + 0.58]} r0={0.004} h={0.17} m={tm('rmPencil', null, { color: '#C8A040', rough: 0.5 })} rot={[PI / 2, 0.8, 0]} />
        <group position={[R[0] + 1.05, MAP_Y, R[2] - 0.55]}><Cyl p={[0, 0.04, 0]} r0={0.04} r1={0.035} h={0.08} m={tm('rmMug', null, { color: '#F2EEE6', rough: 0.3 })} /><mesh position={[0, 0.079, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.035, 16]} /><meshStandardMaterial color="#4A2A14" roughness={0.15} /></mesh></group>
        {n === 4 && <><Rake head={rakeHead} yaw={-0.3} /><Hand3 p={add(rakeHead, [0.62 * Math.cos(-0.3), 0.27, -0.62 * Math.sin(-0.3) + 0.04])} dir={[0.6, 0.35, 0.35]} len={0.6} sleeve="#1E2238" rings={2} /></>}
        {n === 6 && <Hand3 p={[flag.p[0] + 0.012, MAP_Y + 0.1 + flag.lift, flag.p[2] - 0.01]} dir={[0.3, 0.62, -0.72]} len={0.7} sleeve="#1E2238" rings={2} r={0.034} />}
      </>}
      {german && <>
        {PIN_G.map((p, i) => t > T.tanks + i * 0.04 && <MapFlag key={'pg' + i} p={p} col="#1A1A1A" s={1.3} />)}
        {PIN_S.map((p, i) => t > T.troops + i * 0.04 && <MapFlag key={'ps' + i} p={p} col="#1A1A1A" s={1.3} />)}
        {[[20.5, 41.5], [22.5, 40.6], [24.5, 41.0], [9.3, 42.2], [12.4, 41.9], [14.3, 37.4], [15.0, 37.6], [13.6, 37.8]].map(([lo, la], i) => {
          const g = [MAPR[0] - MAP_W / 2 + ((lo + 4) / 34) * MAP_W, MAP_Y, MAPR[2] - MAP_D / 2 + ((46 - la) / 16.5) * MAP_D] as V3; return <MapFlag key={'gf' + i} p={g} col={i < 4 ? '#8A8A8A' : '#C8C0A0'} />; })}
        {/* a typed order, a magnifier and an ink stamp on the frame's edge */}
        <Box p={[R[0] + 0.75, MAP_Y + 0.004, R[2] + 0.52]} s={[0.21, 0.004, 0.297]} r={[0, 0.2, 0]} m={tm('rmGPaper', ct('gOrder', 256, 360, (g) => { g.fillStyle = '#EEE8D8'; g.fillRect(0, 0, 256, 360); g.fillStyle = '#2A2A2A'; g.font = 'bold 18px monospace'; g.fillText('GEHEIM!', 80, 40); for (let i = 0; i < 18; i++) g.fillRect(30, 70 + i * 15, 120 + (i * 37) % 80, 3); }), { rough: 0.8 })} />
        {gHand && <Hand3 p={gHand.p} dir={[0.25, 0.75, -0.6]} len={0.7} sleeve="#5A5E4E" />}
        {gHand && <MapFlag p={[gHand.p[0] - 0.01, gHand.p[1] - 0.1, gHand.p[2] + 0.05]} col="#1A1A1A" s={1.3} />}
      </>}
      {/* the room round the table: clocks, a wall chart, telephones on a desk, cabinets, a blackboard (British) or a teleprinter (German) */}
      <group position={[R[0], 0, R[2] + MZ0 + 0.02]}>
        <mesh position={[-0.6, 1.9, 0]}><planeGeometry args={[2.6, 1.5]} /><meshStandardMaterial map={german ? mapTex(true) : mapTex(false)} roughness={0.8} color={german ? '#C8C8C0' : '#E8E0D0'} /></mesh>
        <Box p={[-0.6, 1.9, -0.01]} s={[2.7, 1.6, 0.02]} m={frame} />
        {[1.4, 2.2].map((x, i) => <group key={'clk' + i} position={[x, 2.55, 0.03]}><mesh><circleGeometry args={[0.16, 28]} /><meshStandardMaterial color="#F2ECDC" roughness={0.4} /></mesh><mesh position={[0, 0, -0.005]} material={frame}><cylinderGeometry args={[0.18, 0.18, 0.04, 28]} /></mesh>
          <mesh position={[0, 0.05, 0.006]} rotation={[0, 0, -0.8 - i]}><boxGeometry args={[0.012, 0.1, 0.004]} /><meshStandardMaterial color="#1A1A1A" /></mesh><mesh position={[0, 0.03, 0.007]} rotation={[0, 0, 1.6 + i]}><boxGeometry args={[0.014, 0.07, 0.004]} /><meshStandardMaterial color="#1A1A1A" /></mesh></group>)}
        <mesh position={[1.8, 2.25, 0.01]}><planeGeometry args={[0.9, 0.18]} /><meshStandardMaterial map={ct('clkLabel' + german, 256, 52, (g) => { g.fillStyle = '#F2ECDC'; g.fillRect(0, 0, 256, 52); g.fillStyle = '#1A1A1A'; g.font = 'bold 22px Georgia, serif'; g.textAlign = 'center'; g.fillText(german ? 'BERLIN        ROM' : 'G.M.T.     ALGIERS', 128, 34); })} roughness={0.6} /></mesh>
      </group>
      {[-2.7, 2.7].map((x, i) => <group key={'desk' + i} position={[R[0] + x, 0, R[2] - 1.9]}>
        <Box p={[0, 0.74, 0]} s={[1.2, 0.04, 0.6]} m={frame} />{[[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]].map(([a, b], k) => <Box key={k} p={[a, 0.37, b]} s={[0.04, 0.74, 0.04]} m={frame} />)}
        <Box p={[-0.3, 0.8, 0]} s={[0.16, 0.08, 0.2]} m={tm('rmPhone', null, { color: '#141414', rough: 0.25 })} /><Cyl p={[-0.3, 0.86, 0]} r0={0.025} h={0.2} m={tm('rmPhone', null, { color: '#141414', rough: 0.25 })} rot={[PI / 2, 0, 0]} />
        <Box p={[0.25, 0.765, 0.05]} s={[0.21, 0.01, 0.3]} r={[0, 0.3, 0]} m={tm('rmPad', null, { color: '#F2ECDC', rough: 0.8 })} />
        {german && i === 1 && <><Box p={[0.15, 0.88, -0.05]} s={[0.5, 0.24, 0.4]} m={cab} /><Box p={[0.15, 1.02, -0.05]} s={[0.4, 0.04, 0.3]} m={tm('rmTeleP', null, { color: '#EEE8D8', rough: 0.8 })} /></>}
      </group>)}
      {[-3.25, 3.25].map((x, i) => <group key={'cab' + i} position={[R[0] + x, 0, R[2] + 1.2]}><Box p={[0, 0.66, 0]} s={[0.46, 1.32, 0.6]} m={cab} />{[0.3, 0.62, 0.94, 1.22].map((y, k) => <Box key={k} p={[(i ? -1 : 1) * 0.235, y, 0]} s={[0.01, 0.02, 0.12]} m={brassM()} />)}</group>)}
      {!german && <group position={[R[0] + MX1 - 0.02, 1.6, R[2] - 1.2]} rotation={[0, -PI / 2, 0]}><mesh><planeGeometry args={[1.6, 1.0]} /><meshStandardMaterial map={ct('blackboard', 512, 320, (g) => { g.fillStyle = '#1E2A22'; g.fillRect(0, 0, 512, 320); g.strokeStyle = 'rgba(240,240,230,0.8)'; g.fillStyle = 'rgba(240,240,230,0.85)'; g.font = '28px Georgia, serif'; g.fillText('MOST SECRET', 150, 50); g.font = '20px Georgia, serif'; ['moon  -  9/10 July', 'tide  -  0215', 'wind  -  NW 3'].forEach((s, i) => g.fillText(s, 60, 110 + i * 46)); })} roughness={0.9} /></mesh><Box p={[0, 0, -0.02]} s={[1.7, 1.1, 0.03]} m={frame} /></group>}
      {german && <group position={[R[0] + MX1 - 0.02, 2.3, R[2] - 1.2]} rotation={[0, -PI / 2, 0]}><mesh><planeGeometry args={[0.9, 0.5]} /><meshStandardMaterial color="#C8C8B8" emissive="#9AA8C8" emissiveIntensity={0.8} /></mesh><Box p={[0, 0, -0.03]} s={[1.0, 0.6, 0.05]} m={cab} /></group>}
    </group>
  );
};

export const Rooms: React.FC<{ t: number; cam: V3; set: string }> = ({ t, cam, set }) => (set === 'meet' ? <MeetingRoom t={t} cam={cam} /> : <MapRoom t={t} cam={cam} />);
export const roomsFx = (t: number, set: string): Fx[] => (set === 'meet' ? meetFx(t) : mapFx(t));
export const _rm = [clamp, glowTex, plankTex, slam];
