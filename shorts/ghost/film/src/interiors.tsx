// Four interiors (references in PRODUCTION_BRIEF.md, section 3):
//   tent     the 603rd's workshop: a big ward tent (canvas walls, ridge pole, hurricane lanterns, daylight through the cloth and
//            the open flaps), duckboards; easels with sketches, a decoy canvas with a half-painted star, the designer's drafting
//            board with decoy plans, the sound man's wire recorder and amplifier, the sewing table with fake shoulder patches,
//            the radio desk with a transmitter, a key and a message pad, the map table with unit flags (S3, S7, S8, S11, S13)
//   bunker   a concrete listening post: a slit of night, a caged bulb, a receiver, a field telephone, a pad (S12)
//   cafe     a Norman town square: the café front with its striped awning and lit windows, bistro tables on the cobbles,
//            a lamp post, shutters, a liberation poster (S14)
//   archive  rows of steel shelving and record boxes under a green-shaded lamp (S28)
import React from 'react';
import * as THREE from 'three';
import { V3, T, TENT, BUNKER, CAFE, ARCHIVE, EASEL, DCANVAS, DRAFT, RECORDER, SEW, RADIOD, MAPT, LISTEN, CAFE_T, SPY_T, SHELF, shotNo, clamp, rnd, sprog, cutOf, prog, lerp } from './cues';
import type { Fx } from './fx';
import { tm, canvasTex, stoneTex } from './tex3';
import { ct, plankTex } from './tex2';
import { Box, Cyl, Glow } from './icekit';
import { Sky } from './sky';

const PI = Math.PI;
const memoK = new Map<string, unknown>();
const memo = <X,>(k: string, f: () => X): X => { if (!memoK.has(k)) memoK.set(k, f()); return memoK.get(k) as X; };
const woodM = (c = '#7A5E40') => tm('iWood' + c, plankTex('iPlank' + c, c, 512, 128), { rough: 0.75, bump: 0.8 });
const metalM = (c = '#4E5236') => tm('iMetal' + c, null, { color: c, rough: 0.5, metal: 0.5 });
const paperM = (k: string, draw: (g: CanvasRenderingContext2D, r: () => number) => void, w = 512, h = 512) => tm('iPaper' + k, ct('iPaperT' + k, w, h, draw), { rough: 0.8, bump: 0.2, side: THREE.DoubleSide });
// the hero's sleeve and mitten for the macro shots: OD wool cuff, a dark round mitten
export const Hand: React.FC<{ p: V3; dir: V3; len?: number }> = ({ p, dir, len = 0.5 }) => {
  const d = new THREE.Vector3(...dir).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  return (
    <group>
      <mesh position={[p[0] + d.x * len / 2, p[1] + d.y * len / 2, p[2] + d.z * len / 2]} quaternion={q} material={tm('iSleeve', canvasTex('sleeve', '#5E5C3E'), { rough: 0.95, bump: 1.4 })} castShadow><cylinderGeometry args={[0.05, 0.055, len, 14]} /></mesh>
      <mesh position={p} material={tm('iMitten', null, { color: '#160C0E', rough: 0.6 })} castShadow><sphereGeometry args={[0.045, 14, 12]} /></mesh>
    </group>
  );
};

// ================================================================ the workshop tent (x 197-203, z -7 to +7, ridge 3.6 m)
const TW = 3, TL = 7, WALLH = 1.8, RIDGE = 3.6;
const canvasIn = () => tm('iTentIn', canvasTex('tentIn', '#9A9468'), { rough: 0.95, bump: 0.8, side: THREE.DoubleSide, emissive: '#FFE8B0', emi: 0.06, rep: [3, 2] });
const sketchTex = (k: number) => ct('iSketch' + k, 384, 512, (g, r) => {
  g.fillStyle = '#F2ECDC'; g.fillRect(0, 0, 384, 512); g.strokeStyle = '#3A3430'; g.lineCap = 'round';
  if (k === 0) { // a soldier's sketch of the bocage: a hedge, a tank under a net, a church spire
    g.lineWidth = 2; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(40 + i * 11, 220 + Math.sin(i) * 10, 14 + r() * 8, PI, 0); g.stroke(); }
    g.lineWidth = 3; g.strokeRect(110, 300, 150, 50); g.beginPath(); g.moveTo(150, 300); g.lineTo(170, 270); g.lineTo(230, 270); g.lineTo(240, 300); g.stroke(); g.beginPath(); g.moveTo(240, 285); g.lineTo(320, 280); g.stroke();
    for (let i = 0; i < 40; i++) { g.lineWidth = 1; g.beginPath(); g.moveTo(90 + r() * 200, 260 + r() * 30); g.lineTo(90 + r() * 200, 260 + r() * 100); g.stroke(); }
    g.beginPath(); g.moveTo(300, 210); g.lineTo(310, 120); g.lineTo(320, 210); g.stroke();
    g.fillStyle = '#C8282E'; g.fillRect(118, 308, 16, 14);
  } else { // a watercolour: a farm, the sky washed blue
    const gr = g.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, '#8AB0D8'); gr.addColorStop(1, '#F2ECDC'); g.fillStyle = gr; g.fillRect(20, 20, 344, 300);
    g.fillStyle = '#7A9A50'; g.fillRect(20, 300, 344, 180); g.fillStyle = '#B8A890'; g.fillRect(120, 230, 120, 80); g.fillStyle = '#5A4E58'; g.beginPath(); g.moveTo(110, 232); g.lineTo(180, 190); g.lineTo(250, 232); g.fill();
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(60,90,40,0.6)'; g.beginPath(); g.arc(40 + i * 45, 300, 30, PI, 0); g.fill(); }
  }
  g.fillStyle = '#3A3430'; g.font = 'italic 18px Georgia'; g.fillText(k === 0 ? 'Normandy, Aug. 44' : 'Brittany 44', 200, 490);
});
const Easel: React.FC<{ p: V3; yaw: number; k: number }> = ({ p, yaw, k }) => {
  const w = woodM('#8A6A48');
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      {[-0.32, 0.32].map((x) => <Box key={x} p={[x, 0.85, 0.05]} s={[0.035, 1.75, 0.035]} r={[0.08, 0, x > 0 ? -0.08 : 0.08]} m={w} />)}
      <Box p={[0, 0.8, -0.32]} s={[0.035, 1.7, 0.035]} r={[-0.3, 0, 0]} m={w} />
      <Box p={[0, 0.78, 0.12]} s={[0.75, 0.04, 0.06]} m={w} />
      <group position={[0, 1.22, 0.11]} rotation={[-0.08, 0, 0]}>
        <Box p={[0, 0, -0.012]} s={[0.62, 0.8, 0.02]} m={woodM('#C8B898')} />
        <mesh position={[0, 0, 0.0]}><planeGeometry args={[0.58, 0.76]} /><meshStandardMaterial map={sketchTex(k)} roughness={0.8} /></mesh>
      </group>
    </group>
  );
};
const decoyPlanTex = () => ct('iPlan', 768, 512, (g) => {
  g.fillStyle = '#2A4A7A'; g.fillRect(0, 0, 768, 512); g.strokeStyle = 'rgba(230,240,255,0.25)'; g.lineWidth = 1; for (let x = 0; x < 768; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); } for (let y = 0; y < 512; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(768, y); g.stroke(); }
  g.strokeStyle = '#EEF4FF'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(80, 330); g.lineTo(640, 330); g.lineTo(600, 250); g.lineTo(130, 250); g.closePath(); g.stroke();   // hull
  g.beginPath(); g.ellipse(340, 215, 120, 45, 0, 0, PI * 2); g.stroke(); g.beginPath(); g.moveTo(450, 210); g.lineTo(700, 200); g.stroke();   // turret and gun
  for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(150 + i * 85, 360, 32, 0, PI * 2); g.stroke(); }
  g.setLineDash([8, 6]); g.beginPath(); g.moveTo(80, 400); g.lineTo(640, 400); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#EEF4FF'; g.font = '700 22px "Courier New", monospace'; g.fillText('TANK, M4, DUMMY, PNEUMATIC', 40, 50); g.font = '18px "Courier New", monospace'; g.fillText("19' 2\"", 330, 425); g.fillText('WT. 93 LB INFLATED', 40, 480); g.fillText('VALVE', 60, 300); g.fillText('SHEET 2 OF 6', 560, 480);
});
const patchTex = () => ct('iPatch', 256, 256, (g) => {   // an invented divisional patch: an olive shield, a gold 7, a red bar
  g.clearRect(0, 0, 256, 256); g.fillStyle = '#4E5236'; g.beginPath(); g.moveTo(28, 30); g.lineTo(228, 30); g.lineTo(228, 150); g.quadraticCurveTo(228, 220, 128, 245); g.quadraticCurveTo(28, 220, 28, 150); g.closePath(); g.fill();
  g.strokeStyle = '#E8C040'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#C8282E'; g.fillRect(28, 70, 200, 26); g.fillStyle = '#E8C040'; g.font = '900 120px Georgia'; g.textAlign = 'center'; g.fillText('7', 128, 205);
});
const mapTex = () => ct('iMap2', 1024, 640, (g, r) => {
  // a period 1:25,000 style sheet: cream paper, tinted field parcels, dark woods, red-brown villages, the river, roads, contours
  g.fillStyle = '#EFE6CC'; g.fillRect(0, 0, 1024, 640);
  const tints = ['#D8E2B0', '#E4E0B0', '#CBD9A0', '#E8D8A8', '#D2DCA8', '#DCE6BC'];
  for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 640, w = 34 + r() * 70, h = 24 + r() * 52; g.fillStyle = tints[Math.floor(r() * tints.length)]; g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.5); g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(70,110,50,0.8)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); g.restore(); }   // hedged parcels
  for (let i = 0; i < 9; i++) { const x = r() * 1024, y = r() * 560; g.fillStyle = 'rgba(60,110,60,0.85)'; g.beginPath(); for (let a = 0; a < 6.3; a += 0.5) { const rr = 30 + r() * 30; g.lineTo(x + Math.cos(a) * rr * 1.4, y + Math.sin(a) * rr); } g.closePath(); g.fill(); g.fillStyle = '#2E5A2E'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(x + (r() - 0.5) * 70, y + (r() - 0.5) * 40, 3, 0, 7); g.fill(); } }   // woods
  g.strokeStyle = 'rgba(160,110,60,0.55)'; g.lineWidth = 1.2; for (let k = 0; k < 12; k++) { g.beginPath(); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 60 + k * 46 + 18 * Math.sin(x * 0.01 + k)); g.stroke(); }   // contours
  g.strokeStyle = '#2E6AB8'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 520); g.bezierCurveTo(260, 470, 420, 600, 640, 520); g.bezierCurveTo(820, 460, 900, 560, 1024, 500); g.stroke();
  g.strokeStyle = '#8AB8E8'; g.lineWidth = 6; g.stroke();   // the river, a pale centre line
  g.strokeStyle = '#7A2A1A'; g.lineWidth = 9; g.beginPath(); g.moveTo(80, 0); g.lineTo(300, 300); g.lineTo(620, 330); g.lineTo(1024, 120); g.stroke(); g.beginPath(); g.moveTo(300, 300); g.lineTo(260, 640); g.stroke();
  g.strokeStyle = '#E8A040'; g.lineWidth = 4; g.beginPath(); g.moveTo(80, 0); g.lineTo(300, 300); g.lineTo(620, 330); g.lineTo(1024, 120); g.stroke(); g.beginPath(); g.moveTo(300, 300); g.lineTo(260, 640); g.stroke();   // main roads
  for (const [x, y] of [[300, 300], [620, 330], [150, 120], [880, 180], [430, 560]]) { g.fillStyle = '#8A3A2A'; for (let k = 0; k < 9; k++) g.fillRect(x - 24 + r() * 44, y - 16 + r() * 30, 9 + r() * 6, 8 + r() * 6); }   // villages
  g.fillStyle = '#2A2014'; g.font = '700 30px Georgia'; g.fillText('SECTOR B', 40, 52); g.font = 'italic 22px Georgia'; g.fillText('St-Aubin', 326, 286); g.fillText('Les Forges', 640, 318); g.fillText('Bois Noir', 150, 98);
  g.strokeStyle = '#1A1A1A'; g.lineWidth = 3; g.strokeRect(6, 6, 1012, 628);
  for (const [x, y] of [[560, 180], [700, 260], [820, 200], [420, 420], [880, 380], [620, 420]]) { g.strokeStyle = '#C82828'; g.setLineDash([12, 7]); g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 52, 34, 0, 0, PI * 2); g.stroke(); g.setLineDash([]); }   // the empty fields to fill with a fake army
});
// the flags on the map: [u, v] on the 1.6 x 1.0 map, each drops in on its beat
const FLAGS: [number, number, string][] = [[0.547, 0.281, '#C8282E'], [0.684, 0.406, '#2A4AA8'], [0.801, 0.312, '#E8C040'], [0.41, 0.656, '#2A6A3A'], [0.859, 0.594, '#C8282E'], [0.605, 0.656, '#E8E4DA']];
const MapFlag: React.FC<{ p: V3; col: string; drop: number }> = ({ p, col, drop }) => (
  <group position={[p[0], p[1] + 0.35 * (1 - drop) * (1 - drop), p[2]]} rotation={[0, 0.5, 0]}>
    <Cyl p={[0, 0.09, 0]} r0={0.005} h={0.18} m={tm('iPin', null, { color: '#C8CCD0', rough: 0.3, metal: 0.8 })} />
    <Cyl p={[0, 0.185, 0]} r0={0.009} h={0.012} m={tm('iPinHead', null, { color: '#2A2A2A', rough: 0.4, metal: 0.6 })} />
    <mesh position={[0.05, 0.15, 0]} material={tm('iFlag' + col, null, { color: col, rough: 0.6, side: THREE.DoubleSide })} castShadow><planeGeometry args={[0.1, 0.064]} /></mesh>
    <mesh position={[0.05, 0.15, 0.001]}><planeGeometry args={[0.07, 0.02]} /><meshBasicMaterial color={col === '#E8E4DA' ? '#2A2A2A' : '#FFFFFF'} transparent opacity={0.85} /></mesh>
    <mesh position={[0, -0.0005 + 0.35 * (1 - drop) * (1 - drop) * -1 + 0.001, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.012 + 0.01 * drop, 10]} /><meshBasicMaterial color="#1A0E38" transparent opacity={0.35 * drop} depthWrite={false} /></mesh>
  </group>
);
const Lantern: React.FC<{ p: V3; cam: V3; on?: number }> = ({ p, cam, on = 1 }) => (
  <group position={p}>
    <Cyl p={[0, 0.16, 0]} r0={0.004} h={0.3} m={tm('iWire', null, { color: '#2A2620', rough: 0.5, metal: 0.6 })} />
    <Cyl p={[0, -0.02, 0]} r0={0.07} r1={0.05} h={0.05} m={metalM('#3A3E2A')} />
    <mesh position={[0, -0.12, 0]}><sphereGeometry args={[0.06, 14, 10]} /><meshStandardMaterial color="#FFE0A0" emissive="#FFB050" emissiveIntensity={5 * on} toneMapped={false} transparent opacity={0.9} /></mesh>
    {[0, 1, 2, 3].map((i) => <Box key={i} p={[Math.cos(i * PI / 2) * 0.07, -0.12, Math.sin(i * PI / 2) * 0.07]} s={[0.008, 0.16, 0.008]} m={metalM('#3A3E2A')} cast={false} />)}
    <Cyl p={[0, -0.24, 0]} r0={0.08} h={0.05} m={metalM('#5A5E40')} />
    <Glow p={[0, -0.12, 0]} s={0.9} col="#FFB060" o={0.55 * on} cam={[cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]]} />
  </group>
);
const LANTERNS: V3[] = [[TENT[0] - 0.2, 2.9, 3.0], [TENT[0] + 0.3, 2.9, -1.0], [TENT[0] - 0.3, 2.9, -4.8]];
export const tentFx = (t: number): Fx[] => {
  const n = shotNo(t);
  const near = n === 3 ? LANTERNS[0] : n === 7 ? LANTERNS[1] : n === 8 ? LANTERNS[2] : n === 11 ? LANTERNS[2] : LANTERNS[1];
  const L: Fx[] = [
    { pos: [near[0], near[1] - 0.2, near[2]], col: '#FFB868', i: 6, rim: 2.2, shadow: true, cardCol: '#FFD0A0' },
    { pos: [TENT[0], 1.6, 7.6], col: '#C8D8FF', i: 9, rim: 1.0 },   // daylight through the open flaps
  ];
  if (n === 11) L.unshift({ pos: [RADIOD[0] - 0.05, 1.05, RADIOD[2] - 0.55], col: '#FFA040', i: 1.6, rim: 1.8, cardCol: '#FFC080' });   // the dial
  if (n === 13) L.unshift({ pos: [SEW[0] + 0.4, 1.5, SEW[2] + 0.3], col: '#FFC070', i: 2.4, rim: 1.5, shadow: true });
  return L;
};
const Tent: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const n = shotNo(t), O = TENT;
  const cin = canvasIn();
  const roof = memo('iRoof', () => { const g = new THREE.BufferGeometry(); const v: number[] = []; for (const s of [1, -1]) v.push(s * TW, WALLH, -TL, 0, RIDGE, -TL, 0, RIDGE, TL, s * TW, WALLH, -TL, 0, RIDGE, TL, s * TW, WALLH, TL); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const uv: number[] = []; for (let i = 0; i < v.length / 3; i++) uv.push(v[i * 3 + 2] * 0.3, v[i * 3 + 1] * 0.5); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; });
  const gable = memo('iGable', () => { const s = new THREE.Shape(); s.moveTo(-TW, 0); s.lineTo(TW, 0); s.lineTo(TW, WALLH); s.lineTo(0, RIDGE); s.lineTo(-TW, WALLH); s.closePath(); return new THREE.ShapeGeometry(s); });
  const flagDrop = (k: number) => n === 8 ? sprog(t, cutOf(8) + 0.15 + k * 0.28, cutOf(8) + 0.4 + k * 0.28) : n > 8 ? 1 : 0;
  const tap = n === 11 && t > cutOf(11) + 0.25 ? Math.max(0, Math.sin((t - cutOf(11)) * 22)) : 0;
  const stitch = n === 13 ? (t - cutOf(13)) : 0, ny = 0.92 + 0.05 * Math.abs(Math.sin(stitch * 7)), pull = Math.sin(stitch * 7);
  return (
    <group>
      {/* the field outside the flaps (S3 looks in from it) */}
      <Sky t={t} cam={cam} look={{ zen: '#3A6AD0', hor: '#C8DCF0', low: '#A8B8C8', cloud: '#D8DEE8', cloudLit: '#FFFFFF', glow: '#FFF0D0', ld: [0.62, 0.58, 0.28], cover: 0.3, stars: 0 }} />
      <mesh position={[O[0], -0.01, 0]} rotation={[-PI / 2, 0, 0]} material={tm('iTrodden', ct('iTroddenT', 512, 512, (g, r) => { g.fillStyle = '#5A6A3A'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4000; i++) { g.fillStyle = ['#4A5A2A', '#6A7A4A', '#6A5A3A', '#8A9A5A'][Math.floor(r() * 4)]; g.fillRect(r() * 512, r() * 512, 3, 6); } }), { rough: 1, rep: [12, 12], bump: 1 })} receiveShadow><planeGeometry args={[60, 60]} /></mesh>
      {/* the duckboard floor */}
      {Array.from({ length: 14 }, (_, k) => <Box key={k} p={[O[0], 0.03, -6.5 + k * 1.0]} s={[5.6, 0.04, 0.9]} m={tm('iDuck', plankTex('iDuckT', '#8A7050', 512, 128), { rough: 0.8, bump: 1.2, rep: [4, 1] })} />)}
      {/* walls, roof, the back gable, the front gable with the flaps open */}
      {[1, -1].map((s) => <mesh key={s} position={[O[0] + s * TW, WALLH / 2, 0]} rotation={[0, -s * PI / 2, 0]} material={cin} receiveShadow castShadow><planeGeometry args={[TL * 2, WALLH]} /></mesh>)}
      <mesh geometry={roof} position={[O[0], 0, 0]} material={cin} receiveShadow castShadow />
      <mesh geometry={gable} position={[O[0], 0, -TL]} material={cin} receiveShadow />
      {[1, -1].map((s) => <group key={'g' + s}><mesh position={[O[0] + s * 2.1, 1.2, TL]} material={cin}><planeGeometry args={[1.8, 2.4]} /></mesh>
        <mesh position={[O[0] + s * 1.0, 1.4, TL + 0.25]} rotation={[0, s * 0.9, 0]} material={cin}><planeGeometry args={[0.6, 2.6]} /></mesh></group>)}
      <mesh position={[O[0], WALLH + 0.85, TL]} material={cin}><shapeGeometry args={[(() => { const s = new THREE.Shape(); s.moveTo(-TW, 0); s.lineTo(TW, 0); s.lineTo(0, RIDGE - WALLH); s.closePath(); return s; })()]} /></mesh>
      {/* the ridge pole, uprights, the lantern wires */}
      <Cyl p={[O[0], RIDGE - 0.06, 0]} r0={0.05} h={TL * 2} m={woodM('#6A5038')} rot={[PI / 2, 0, 0]} />
      {[-6.5, 0, 6.5].map((z) => <Cyl key={z} p={[O[0], RIDGE / 2, z]} r0={0.05} h={RIDGE} m={woodM('#6A5038')} />)}
      {LANTERNS.map((p, i) => <Lantern key={i} p={p} cam={cam} />)}
      {/* S3: easels near the entrance, a paint table */}
      <Easel p={[EASEL[0] + 0.78, 0, EASEL[2] - 0.32]} yaw={-0.35} k={0} />
      <Easel p={[O[0] - 1.6, 0, 0.15]} yaw={0.4} k={1} />
      <group position={[EASEL[0] - 0.95, 0, EASEL[2] - 0.6]}>
        <Box p={[0, 0.72, 0]} s={[0.9, 0.04, 0.55]} m={woodM('#7A5E40')} />{[[-0.4, -0.24], [0.4, -0.24], [-0.4, 0.24], [0.4, 0.24]].map(([x, z], i) => <Box key={i} p={[x, 0.36, z]} s={[0.04, 0.72, 0.04]} m={woodM('#7A5E40')} />)}
        {['#C8282E', '#E8C040', '#2A4AA8', '#E8E4DA', '#3A5A2A'].map((c, i) => <Cyl key={c} p={[-0.3 + i * 0.13, 0.79, -0.1 + (i % 2) * 0.12]} r0={0.04} h={0.1} m={tm('iTin' + c, null, { color: c, rough: 0.3, metal: 0.3 })} />)}
        <Box p={[0.2, 0.75, 0.12]} s={[0.3, 0.01, 0.2]} m={tm('iPalette', ct('iPaletteT', 128, 128, (g) => { g.fillStyle = '#C8A878'; g.fillRect(0, 0, 128, 128); for (const [c, x, y] of [['#C8282E', 30, 30], ['#E8C040', 70, 25], ['#2A4AA8', 100, 50], ['#3A5A2A', 40, 80]] as [string, number, number][]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); } }), { rough: 0.4 })} />
      </group>
      {/* S7, right wall: the decoy canvas on its frame, a white star half painted */}
      <group position={[O[0] + 2.75, 0, DCANVAS[2]]}>
        <Box p={[0, 1.25, 0]} s={[0.06, 1.6, 1.9]} m={woodM('#8A6A48')} />
        <mesh position={[-0.035, 1.25, 0]} rotation={[0, -PI / 2, 0]}><planeGeometry args={[1.8, 1.5]} /><meshStandardMaterial map={ct('iDecoyCanvas', 512, 512, (g, r) => { g.fillStyle = '#5E6040'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(30,32,20,0.3)'; g.lineWidth = 3; const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + (r() - 0.5) * 20); g.stroke(); }
          g.fillStyle = '#ECE8DA'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + (k * PI) / 5, rr = k % 2 ? 60 : 150; const x = 256 + Math.cos(a) * rr, y = 256 + Math.sin(a) * rr; if (k === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.closePath(); g.save(); g.clip(); g.fillRect(0, 0, 330, 512); g.restore();
          g.strokeStyle = '#ECE8DA'; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); for (let k = 0; k <= 10; k++) { const a = -PI / 2 + (k * PI) / 5, rr = k % 2 ? 60 : 150; const x = 256 + Math.cos(a) * rr, y = 256 + Math.sin(a) * rr; if (k === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); })} roughness={0.6} /></mesh>
        <Cyl p={[-0.25, 0.08, 0.7]} r0={0.1} h={0.16} m={tm('iTinW', null, { color: '#ECE8DA', rough: 0.3, metal: 0.3 })} />
      </group>
      {/* the drafting board with the decoy plans, a T-square, a lamp */}
      <group position={[O[0] + 2.45, 0, DRAFT[2]]}>
        <Box p={[0, 0.98, 0]} s={[0.75, 0.03, 1.1]} r={[0, 0, 0.35]} m={woodM('#B89868')} />
        <group position={[0, 0.98, 0]} rotation={[0, 0, 0.35]}><mesh position={[0, 0.0165, 0]} rotation={[-PI / 2, 0, -PI / 2]}><planeGeometry args={[1.0, 0.66]} /><meshStandardMaterial map={decoyPlanTex()} roughness={0.7} /></mesh></group>
        {[[-0.3, -0.5], [-0.3, 0.5], [0.3, -0.5], [0.3, 0.5]].map(([x, z], i) => <Box key={i} p={[x, 0.45, z]} s={[0.04, 0.9, 0.04]} m={woodM('#6A5038')} />)}
        <Box p={[-0.1, 1.06, 0.2]} s={[0.02, 0.01, 0.8]} r={[0, 0, 0.35]} m={woodM('#C8A060')} />
      </group>
      {/* the sound man's table: a wire recorder with two spools, an amplifier with glowing valves, a microphone */}
      <group position={[O[0] + 2.45, 0, RECORDER[2]]}>
        <Box p={[0, 0.74, 0]} s={[0.7, 0.04, 1.3]} m={woodM('#7A5E40')} />{[[-0.3, -0.6], [0.3, -0.6], [-0.3, 0.6], [0.3, 0.6]].map(([x, z], i) => <Box key={i} p={[x, 0.37, z]} s={[0.04, 0.74, 0.04]} m={woodM('#7A5E40')} />)}
        <Box p={[0, 0.88, -0.3]} s={[0.4, 0.24, 0.5]} m={tm('iRec', null, { color: '#4A4030', rough: 0.5, metal: 0.3 })} />
        {[-0.42, -0.18].map((z) => <Cyl key={z} p={[0, 1.02, z]} r0={0.08} h={0.03} m={tm('iSpool', null, { color: '#B8BCC0', rough: 0.25, metal: 0.9 })} rot={[0, 0, 0]} />)}
        <Box p={[0.05, 0.92, 0.3]} s={[0.35, 0.32, 0.45]} m={metalM('#3A3E2A')} />
        {[0.15, 0.28, 0.41].map((z) => <mesh key={z} position={[0.05, 1.12, z]}><cylinderGeometry args={[0.025, 0.025, 0.08, 10]} /><meshStandardMaterial color="#FFC080" emissive="#FF8A30" emissiveIntensity={3} toneMapped={false} transparent opacity={0.85} /></mesh>)}
        <Cyl p={[-0.2, 0.9, 0.0]} r0={0.012} h={0.3} m={metalM('#2A2A24')} />
      </group>
      {/* S13, left wall: the sewing table; a jacket sleeve with the new patch half stitched on */}
      <group position={[SEW[0], 0, SEW[2]]}>
        <Box p={[0, 0.83, 0]} s={[0.7, 0.04, 1.2]} m={woodM('#8A6A48')} />{[[-0.3, -0.55], [0.3, -0.55], [-0.3, 0.55], [0.3, 0.55]].map(([x, z], i) => <Box key={i} p={[x, 0.41, z]} s={[0.04, 0.82, 0.04]} m={woodM('#8A6A48')} />)}
        <mesh position={[0.02, 0.865, 0.0]} rotation={[-PI / 2, 0, 0.2]} material={tm('iJacket', canvasTex('jacket', '#5E5C3E'), { rough: 0.95, bump: 1.6 })} receiveShadow><planeGeometry args={[0.36, 0.7]} /></mesh>
        <mesh position={[0.01, 0.868, 0.0]} rotation={[-PI / 2, 0, 0.2]}><planeGeometry args={[0.09, 0.11]} /><meshStandardMaterial map={patchTex()} transparent alphaTest={0.3} roughness={0.8} /></mesh>
        {[[0.18, 0.3], [0.2, 0.42], [0.12, 0.36]].map(([x, z], i) => <mesh key={i} position={[x, 0.857, z]} rotation={[-PI / 2, 0, i]}><planeGeometry args={[0.07, 0.085]} /><meshStandardMaterial map={patchTex()} transparent alphaTest={0.3} roughness={0.8} /></mesh>)}
        <Cyl p={[-0.2, 0.88, 0.35]} r0={0.025} h={0.05} m={tm('iThread', null, { color: '#E8C040', rough: 0.7 })} />
        <Cyl p={[-0.26, 0.88, 0.42]} r0={0.025} h={0.05} m={tm('iThreadR', null, { color: '#C8282E', rough: 0.7 })} />
        <Box p={[-0.22, 0.87, -0.35]} s={[0.12, 0.04, 0.08]} m={tm('iScis', null, { color: '#B8BCC0', rough: 0.25, metal: 0.9 })} />
      </group>
      {n === 13 && <group>
        {/* the needle going in and out of the patch's edge, the gold thread pulled tight */}
        <Hand p={[SEW[0] + 0.0, ny + 0.035, SEW[2] + 0.04]} dir={[-0.75, 0.45, 0.25]} len={0.6} />
        <Cyl p={[SEW[0] + 0.012, ny - 0.03, SEW[2] + 0.03]} r0={0.0012} h={0.075} m={tm('iNeedle', null, { color: '#E8ECF0', rough: 0.15, metal: 1 })} rot={[0.2, 0, -0.3]} />
        <mesh position={[SEW[0] + 0.0, lerp(0.87, ny, 0.5) + 0.01, SEW[2] + 0.02]} rotation={[0.3 + 0.2 * pull, 0, -0.8]}><cylinderGeometry args={[0.0008, 0.0008, Math.max(0.02, ny - 0.86), 4]} /><meshStandardMaterial color="#E8C040" roughness={0.6} /></mesh>
      </group>}
      {/* S11, left wall: the radio desk: a transmitter with a glowing dial, a key, a pad, a lamp */}
      <group position={[RADIOD[0], 0, RADIOD[2]]}>
        <Box p={[0, 0.74, 0]} s={[0.7, 0.04, 1.3]} m={woodM('#7A5E40')} />
        <Box p={[0, 0.37, -0.62]} s={[0.66, 0.72, 0.03]} m={woodM('#7A5E40')} /><Box p={[0, 0.37, 0.62]} s={[0.66, 0.72, 0.03]} m={woodM('#7A5E40')} />
        <Box p={[0.32, 0.4, 0]} s={[0.03, 0.62, 1.25]} m={woodM('#6A5038')} />
        <group position={[-0.05, 0.98, -0.5]}>
          <Box p={[0, 0, 0]} s={[0.44, 0.44, 0.42]} m={metalM('#4A4E36')} />
          <mesh position={[0.225, 0.05, 0]} rotation={[0, PI / 2, 0]}><circleGeometry args={[0.07, 24]} /><meshStandardMaterial color="#FFD090" emissive="#FF9A40" emissiveIntensity={2.4} toneMapped={false} /></mesh>
          {[[-0.12, -0.1], [0.0, -0.12], [0.12, -0.1]].map(([z, y], i) => <Cyl key={i} p={[0.235, y, z]} r0={0.025} h={0.03} m={metalM('#1A1A16')} rot={[0, 0, PI / 2]} />)}
          <Box p={[0.226, 0.17, 0]} s={[0.005, 0.04, 0.3]} m={tm('iLabel', null, { color: '#E8E4D0', rough: 0.6 })} />
        </group>
        <group position={[-0.1, 0.765, 0.08]}>
          <Box p={[0, 0, 0]} s={[0.1, 0.012, 0.06]} m={metalM('#2A2A24')} />
          <Box p={[0.01, 0.022 - 0.008 * tap, 0]} s={[0.09, 0.006, 0.012]} r={[0, 0, 0.06 * tap]} m={tm('iBrassK', null, { color: '#C8A050', rough: 0.3, metal: 0.9 })} />
          <Cyl p={[0.05, 0.03 - 0.008 * tap, 0]} r0={0.012} h={0.012} m={metalM('#1A1A16')} />
        </group>
        <mesh position={[0.1, 0.762, 0.3]} rotation={[-PI / 2, 0, 0.15]}><planeGeometry args={[0.15, 0.21]} /><meshStandardMaterial map={ct('iPad', 256, 360, (g) => { g.fillStyle = '#F4F0E4'; g.fillRect(0, 0, 256, 360); g.fillStyle = '#2A2A2A'; g.font = '700 22px "Courier New"'; g.fillText('MSG 0417', 20, 40); g.font = '18px "Courier New"'; ['TO 6 ARMD DIV', 'MOVE CC/B TO', 'GRID 4371', 'AT 0300 HRS', '-- ACK --'].forEach((s, i) => g.fillText(s, 20, 90 + i * 40)); })} roughness={0.8} /></mesh>
        <Cyl p={[0.05, 0.76, 0.45]} r0={0.004} h={0.13} m={tm('iPencil', null, { color: '#E8C040', rough: 0.5 })} rot={[PI / 2, 0, 0.6]} />
      </group>
      {/* S8: the map table at the back */}
      <group position={[MAPT[0], 0, MAPT[2]]}>
        <Box p={[0, 0.9, 0]} s={[1.75, 0.04, 1.15]} m={woodM('#7A5E40')} />{[[-0.8, -0.5], [0.8, -0.5], [-0.8, 0.5], [0.8, 0.5]].map(([x, z], i) => <Box key={i} p={[x, 0.45, z]} s={[0.05, 0.9, 0.05]} m={woodM('#7A5E40')} />)}
        <mesh position={[0, 0.921, 0]} rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1.6, 1.0]} /><meshStandardMaterial map={mapTex()} roughness={0.75} /></mesh>
        {FLAGS.map(([u, v, col], k) => { const d = flagDrop(k); return d > 0 && <MapFlag key={k} p={[-0.8 + u * 1.6, 0.922, -0.5 + v * 1.0]} col={col} drop={d} />; })}
        <Box p={[0.62, 0.935, 0.38]} s={[0.2, 0.025, 0.14]} m={tm('iCompass', null, { color: '#2A2A24', rough: 0.4, metal: 0.4 })} />
        <Cyl p={[-0.65, 0.93, 0.4]} r0={0.035} h={0.02} m={tm('iMug', null, { color: '#8A8A70', rough: 0.4, metal: 0.4 })} />
        <Box p={[-0.5, 0.935, -0.4]} s={[0.16, 0.03, 0.2]} m={tm('iFlagBox', null, { color: '#6A5038', rough: 0.7 })} />
      </group>
      {/* clutter: crates of paint, a rolled decoy, a helmet on a crate, jerrycans */}
      {[[O[0] - 2.4, 5.5], [O[0] - 2.5, 4.7], [O[0] + 2.4, 5.4]].map(([x, z], i) => <Box key={i} p={[x, 0.25 + (i === 1 ? 0.5 : 0), z]} s={[0.6, 0.5, 0.5]} r={[0, i * 0.3, 0]} m={tm('iCrate', ct('iCrateT', 256, 256, (g) => { g.fillStyle = '#7A6A48'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(0,0,0,0.3)'; for (let y = 0; y < 256; y += 64) g.fillRect(0, y, 256, 3); g.fillStyle = '#1A1A14'; g.font = '700 30px Arial'; g.fillText('PAINT OD', 50, 120); g.fillText('5 GAL', 80, 170); }), { rough: 0.85, bump: 0.8 })} />)}
      <mesh position={[O[0] - 2.35, 0.25, 6.2]} rotation={[0, 0.2, PI / 2]} material={tm('iRolled', null, { color: '#5E6040', rough: 0.55 })} castShadow><cylinderGeometry args={[0.25, 0.25, 1.4, 16]} /></mesh>
    </group>
  );
};

// ================================================================ the bunker
const concreteM = () => tm('iConcrete', stoneTex('concrete', '#8A8A84'), { rough: 0.95, bump: 2.0, rep: [2, 2] });
export const bunkerFx = (_t: number): Fx[] => [
  { pos: [BUNKER[0] + 0.15, 1.9, -0.9], col: '#FFC878', i: 4.5, rim: 2.2, shadow: false, cardCol: '#FFD8A8' },
  { pos: [BUNKER[0] - 1.2, 1.6, -2.0], col: '#6A7AE8', i: 1.4, rim: 1.6 },
];
const Bunker: React.FC<{ cam: V3 }> = ({ cam }) => {
  const O = BUNKER, cm = concreteM();
  return (
    <group>
      <mesh position={[O[0], 0, 0]} rotation={[-PI / 2, 0, 0]} material={cm} receiveShadow><planeGeometry args={[5, 6]} /></mesh>
      <mesh position={[O[0], 2.4, 0]} rotation={[PI / 2, 0, 0]} material={cm}><planeGeometry args={[5, 6]} /></mesh>
      {/* the back wall with the embrasure: a slit of night sky, a far burning glow */}
      <group position={[O[0], 0, -2.2]}>
        <mesh position={[-1.4, 1.2, 0]} material={cm} receiveShadow><planeGeometry args={[2.2, 2.4]} /></mesh>
        <mesh position={[1.6, 1.2, 0]} material={cm} receiveShadow><planeGeometry args={[1.8, 2.4]} /></mesh>
        <mesh position={[0.15, 0.7, 0]} material={cm}><planeGeometry args={[1.1, 1.4]} /></mesh>
        <mesh position={[0.15, 2.05, 0]} material={cm}><planeGeometry args={[1.1, 0.7]} /></mesh>
        <mesh position={[0.15, 1.55, -0.3]}><planeGeometry args={[1.1, 0.3]} /><meshStandardMaterial color="#1A2050" emissive="#2A3A8A" emissiveIntensity={0.8} /></mesh>
        <Box p={[0.15, 1.55, -0.15]} s={[1.1, 0.02, 0.3]} m={cm} /><Box p={[0.15, 1.4, -0.15]} s={[1.1, 0.02, 0.3]} m={cm} />
      </group>
      {[1, -1].map((s) => <mesh key={s} position={[O[0] + s * 2.5, 1.2, 0]} rotation={[0, -s * PI / 2, 0]} material={cm} receiveShadow><planeGeometry args={[6, 2.4]} /></mesh>)}
      {/* the table, the receiver, the telephone, the caged bulb */}
      <group position={[O[0], 0, LISTEN[2] + 0.5]}>
        <Box p={[0, 0.74, 0]} s={[1.3, 0.05, 0.7]} m={woodM('#6A5038')} />{[[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]].map(([x, z], i) => <Box key={i} p={[x, 0.37, z]} s={[0.05, 0.74, 0.05]} m={woodM('#6A5038')} />)}
        <Box p={[0, 0.37, 0.34]} s={[1.25, 0.6, 0.02]} m={woodM('#5A4430')} />
        <group position={[-0.42, 0.93, -0.12]}><Box p={[0, 0, 0]} s={[0.4, 0.32, 0.3]} m={metalM('#5A5E52')} />
          <mesh position={[0, 0.03, 0.152]}><planeGeometry args={[0.18, 0.08]} /><meshStandardMaterial color="#FFD890" emissive="#FFA040" emissiveIntensity={2} toneMapped={false} /></mesh>
          {[-0.12, 0.12].map((x) => <Cyl key={x} p={[x, -0.08, 0.16]} r0={0.025} h={0.03} m={metalM('#1A1A16')} rot={[PI / 2, 0, 0]} />)}</group>
        <group position={[0.45, 0.86, -0.05]}><Box p={[0, 0, 0]} s={[0.2, 0.18, 0.24]} m={tm('iPhone', null, { color: '#3A3A30', rough: 0.4 })} /><Box p={[0, 0.12, 0]} s={[0.05, 0.05, 0.24]} r={[0, 0, 0.2]} m={tm('iPhoneH', null, { color: '#1A1A16', rough: 0.3 })} /></group>
        <mesh position={[0.05, 0.768, 0.08]} rotation={[-PI / 2, 0, -0.1]}><planeGeometry args={[0.21, 0.28]} /><meshStandardMaterial map={ct('iPadDE', 256, 340, (g) => { g.fillStyle = '#EEE8D8'; g.fillRect(0, 0, 256, 340); g.strokeStyle = '#9AA8C8'; for (let y = 40; y < 340; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } g.fillStyle = '#2A2A3A'; g.font = 'italic 20px Georgia'; ['6. Panzer-?', 'Raum 4371', '0300 Uhr', 'Bewegung!'].forEach((s, i) => g.fillText(s, 20, 60 + i * 48)); })} roughness={0.8} /></mesh>
      </group>
      <group position={[O[0] + 0.15, 2.4, -0.9]}>
        <Cyl p={[0, -0.2, 0]} r0={0.006} h={0.4} m={metalM('#1A1A16')} />
        <mesh position={[0, -0.45, 0]}><sphereGeometry args={[0.05, 12, 10]} /><meshStandardMaterial color="#FFE8B0" emissive="#FFC070" emissiveIntensity={6} toneMapped={false} /></mesh>
        {[0, 1, 2, 3].map((i) => <Box key={i} p={[Math.cos(i * 1.57) * 0.06, -0.45, Math.sin(i * 1.57) * 0.06]} s={[0.005, 0.13, 0.005]} m={metalM('#1A1A16')} cast={false} />)}
        <Glow p={[0, -0.45, 0]} s={0.8} col="#FFB860" o={0.55} cam={[cam[0] - O[0] - 0.15, cam[1] - 2.4, cam[2] + 0.9]} />
      </group>
      {/* a helmet on a hook (plain, no insignia), a coat, a map pinned to the wall, a cable run */}
      <group position={[O[0] + 1.8, 1.6, -2.15]}><mesh scale={[1, 0.75, 1.1]} material={metalM('#5A5E52')} castShadow><sphereGeometry args={[0.17, 16, 10, 0, PI * 2, 0, PI / 2]} /></mesh></group>
      <mesh position={[O[0] - 1.3, 1.5, -2.18]}><planeGeometry args={[0.9, 0.65]} /><meshStandardMaterial map={mapTex()} roughness={0.8} /></mesh>
      <Box p={[O[0] - 2.4, 2.2, 0]} s={[0.03, 0.03, 5.6]} m={metalM('#1A1A16')} />
    </group>
  );
};

// ================================================================ the café on the square
export const cafeFx = (_t: number): Fx[] => [
  { dir: [0.6, 0.34, 0.5], at: [CAFE[0], 0, -1], box: 7, col: '#FFD8A8', i: 3.0, rim: 1.2, shadow: true, cardCol: '#FFE0C0' },
  { pos: [CAFE[0] + 1.0, 1.6, -4.6], col: '#FFB860', i: 3.0, rim: 1.6 },   // the café's lamp, inside the window
];
const cobbleTex = () => ct('iCobble', 1024, 1024, (g, r) => { g.fillStyle = '#5A5450'; g.fillRect(0, 0, 1024, 1024); for (let y = 0; y < 1024; y += 40) for (let x = (y / 40) % 2 ? -20 : 0; x < 1024; x += 40) { const k = 0.8 + r() * 0.4; g.fillStyle = `rgb(${Math.round(150 * k)},${Math.round(140 * k)},${Math.round(128 * k)})`; g.beginPath(); g.ellipse(x + 20, y + 20, 17, 16, r(), 0, 7); g.fill(); } });
const facadeTex = () => ct('iFacade', 1024, 1024, (g, r) => { g.fillStyle = '#D8CCB0'; g.fillRect(0, 0, 1024, 1024); for (let y = 0; y < 1024; y += 48) for (let x = (y / 48) % 2 ? -60 : 0; x < 1024; x += 120) { g.fillStyle = `rgba(${r() < 0.5 ? '120,100,70' : '250,240,220'},0.18)`; g.fillRect(x + 2, y + 2, 116, 44); } for (let i = 0; i < 20; i++) { g.fillStyle = 'rgba(90,80,60,0.12)'; g.fillRect(r() * 1024, r() * 1024, 4, 80 + r() * 200); } });
const Bistro: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl p={[0, 0.72, 0]} r0={0.32} h={0.025} m={tm('iMarble', null, { color: '#E8E4DA', rough: 0.25 })} />
    <Cyl p={[0, 0.36, 0]} r0={0.025} h={0.72} m={metalM('#2A2A24')} />
    <Cyl p={[0, 0.015, 0]} r0={0.2} h={0.03} m={metalM('#2A2A24')} />
  </group>
);
const Chair: React.FC<{ p: V3; yaw: number }> = ({ p, yaw }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Box p={[0, 0.45, 0]} s={[0.4, 0.03, 0.4]} m={tm('iCane', null, { color: '#B89868', rough: 0.7, bump: 0.5 })} />
    {[[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].map(([x, z], i) => <Cyl key={i} p={[x, 0.225, z]} r0={0.012} h={0.45} m={metalM('#2A2A24')} />)}
    <Box p={[0, 0.72, -0.19]} s={[0.4, 0.5, 0.02]} m={tm('iCane', null, { color: '#B89868', rough: 0.7, bump: 0.5 })} />
  </group>
);
const Cafe: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const O = CAFE;
  return (
    <group>
      <Sky t={t} cam={cam} look={{ zen: '#3A6AD0', hor: '#F0D8C0', low: '#C8B8A8', cloud: '#E0DCE0', cloudLit: '#FFF4E0', glow: '#FFD8A8', ld: [0.6, 0.34, 0.5], cover: 0.3, stars: 0 }} />
      <mesh position={[O[0], 0, 4]} rotation={[-PI / 2, 0, 0]} material={tm('iCobbleM', cobbleTex(), { rough: 0.7, bump: 2.4, rep: [10, 10] })} receiveShadow><planeGeometry args={[60, 40]} /></mesh>
      {/* the café front: stone, shop window with a lit interior, the door, a striped awning, the painted sign, shutters above */}
      <group position={[O[0], 0, -4.2]}>
        <mesh position={[0, 4, 0]} material={tm('iFacadeM', facadeTex(), { rough: 0.9, bump: 1.2 })} receiveShadow><planeGeometry args={[14, 8]} /></mesh>
        {[-1.6, 1.8].map((x) => <group key={x} position={[x, 1.3, 0.02]}><mesh><planeGeometry args={[2.2, 1.8]} /><meshStandardMaterial color="#5A3A20" emissive="#FFA850" emissiveIntensity={0.9} roughness={0.15} metalness={0.3} /></mesh>
          {[[0, 0.93, 2.3, 0.08], [0, -0.93, 2.3, 0.08], [-1.12, 0, 0.08, 1.9], [1.12, 0, 0.08, 1.9], [0, 0, 0.05, 1.8]].map(([a, b, w, h], k) => <Box key={k} p={[a, b, 0.03]} s={[w, h, 0.06]} m={tm('iShopFrame', null, { color: '#2A4A3A', rough: 0.5 })} />)}</group>)}
        <mesh position={[0.1, 1.1, 0.02]}><planeGeometry args={[0.9, 2.2]} /><meshStandardMaterial color="#2A4A3A" roughness={0.5} /></mesh>
        <mesh position={[0, 2.75, 0.04]}><planeGeometry args={[5.5, 0.55]} /><meshStandardMaterial map={ct('iCafeSign', 1024, 112, (g) => { g.fillStyle = '#2A4A3A'; g.fillRect(0, 0, 1024, 112); g.fillStyle = '#E8C878'; g.font = '700 70px Georgia'; g.textAlign = 'center'; g.fillText('CAFÉ DU COMMERCE', 512, 82); })} roughness={0.5} /></mesh>
        <mesh position={[0, 2.25, 0.75]} rotation={[0.5, 0, 0]}><planeGeometry args={[6, 1.6]} /><meshStandardMaterial map={ct('iAwning', 512, 128, (g) => { for (let x = 0; x < 512; x += 64) { g.fillStyle = '#B8262E'; g.fillRect(x, 0, 32, 128); g.fillStyle = '#F2EEE4'; g.fillRect(x + 32, 0, 32, 128); } })} roughness={0.8} side={THREE.DoubleSide} /></mesh>
        {[-2.5, -0.8, 0.9, 2.6].map((x) => <group key={x} position={[x, 4.6, 0.02]}><mesh><planeGeometry args={[0.9, 1.5]} /><meshStandardMaterial color="#3A3A40" roughness={0.2} metalness={0.3} /></mesh>{[-0.6, 0.6].map((s) => <mesh key={s} position={[s, 0, 0.03]}><planeGeometry args={[0.42, 1.55]} /><meshStandardMaterial color="#5A7A8A" roughness={0.6} /></mesh>)}</group>)}
        {/* a liberation poster on the wall */}
        <mesh position={[4.2, 1.6, 0.03]}><planeGeometry args={[0.8, 1.1]} /><meshStandardMaterial map={ct('iPoster', 256, 352, (g) => { g.fillStyle = '#F2ECD8'; g.fillRect(0, 0, 256, 352); g.fillStyle = '#2A3A8A'; g.fillRect(0, 0, 85, 352); g.fillStyle = '#C8262E'; g.fillRect(171, 0, 85, 352); g.fillStyle = '#1A1A1A'; g.font = '900 34px Georgia'; g.textAlign = 'center'; g.fillText('VIVE', 128, 140); g.fillText('LA', 128, 180); g.fillText('FRANCE', 128, 220); g.font = '700 22px Georgia'; g.fillText('LIBRE', 128, 260); })} roughness={0.8} /></mesh>
      </group>
      {/* the terrace: the ghosts' table and the spy's */}
      <Bistro p={[CAFE_T[0], 0, CAFE_T[2] + 0.1]} />
      <Chair p={[CAFE_T[0] - 0.55, 0, CAFE_T[2] - 0.5]} yaw={0.3} /><Chair p={[CAFE_T[0] + 0.55, 0, CAFE_T[2] - 0.35]} yaw={-0.3} />
      {[[-0.1, 0.06], [0.12, -0.05]].map(([x, z], i) => <group key={i} position={[CAFE_T[0] + x, 0.745, CAFE_T[2] + 0.1 + z]}><Cyl p={[0, 0.04, 0]} r0={0.03} r1={0.04} h={0.08} m={tm('iGlass', null, { color: '#E8C070', rough: 0.1, transparent: true, opacity: 0.75 })} /></group>)}
      <Cyl p={[CAFE_T[0] + 0.02, 0.76, CAFE_T[2] + 0.22]} r0={0.06} h={0.012} m={tm('iSaucer', null, { color: '#F4F0E8', rough: 0.3 })} />
      <Bistro p={[SPY_T[0], 0, SPY_T[2] + 0.45]} /><Chair p={[SPY_T[0], 0, SPY_T[2] - 0.4]} yaw={0} />
      <Bistro p={[O[0] - 2.6, 0, -2.4]} /><Chair p={[O[0] - 2.9, 0, -2.8]} yaw={0.5} /><Chair p={[O[0] - 2.2, 0, -2.0]} yaw={2.5} />
      {/* a lamp post, a bicycle against the wall, the far side of the square */}
      <group position={[O[0] - 3.8, 0, 0.6]}><Cyl p={[0, 1.8, 0]} r0={0.06} r1={0.04} h={3.6} m={metalM('#2A3A30')} /><Box p={[0, 3.7, 0]} s={[0.28, 0.4, 0.28]} m={tm('iLampHead', null, { color: '#F4ECD0', rough: 0.3, emissive: '#FFE0A0', emi: 0.2 })} /></group>
      {[[O[0] - 8, 8, 0.2], [O[0] + 2, 12, -0.1], [O[0] + 10, 7, 0.3]].map(([x, z, r], i) => <group key={i} position={[x, 0, z]} rotation={[0, PI + r, 0]}><mesh position={[0, 5, 0]} material={tm('iFacadeM2', facadeTex(), { rough: 0.9, bump: 1.2, color: ['#E8D8C8', '#C8D0D8', '#E0C8B0'][i] })}><planeGeometry args={[9, 10]} /></mesh><mesh position={[0, 10.5, -1]} rotation={[0.6, 0, 0]}><planeGeometry args={[9, 3]} /><meshStandardMaterial color="#4A4E58" roughness={0.6} side={THREE.DoubleSide} /></mesh></group>)}
    </group>
  );
};

// ================================================================ the archive
export const archiveFx = (_t: number): Fx[] => [
  { pos: [ARCHIVE[0] + 0.2, 2.35, -0.3], col: '#FFD8A0', i: 4, rim: 2, shadow: true, cardCol: '#FFE0B8' },
  { pos: [ARCHIVE[0] - 1.5, 2.0, 1.5], col: '#7A88E0', i: 1.2, rim: 1 },
];
const boxTex = (k: number, secret: boolean) => ct('iBox' + k + secret, 256, 192, (g, r) => {
  g.fillStyle = ['#B8A07A', '#A89070', '#C0A880'][k % 3]; g.fillRect(0, 0, 256, 192); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 200; i++) g.fillRect(r() * 256, r() * 192, 2, 2);
  g.fillStyle = '#F4F0E4'; g.fillRect(40, 30, 176, 60); g.fillStyle = '#2A2A2A'; g.font = '700 18px "Courier New"'; g.textAlign = 'center'; g.fillText(secret ? '23RD HQ SP TRPS' : ['ORD. 1944', 'SIG. 1945', 'ENG. 1944', 'QM 1945'][k % 4], 128, 58); g.font = '14px "Courier New"'; g.fillText(secret ? '1944 - 1945' : 'BOX ' + (100 + k), 128, 80);
  if (secret) { g.save(); g.translate(128, 140); g.rotate(-0.12); g.strokeStyle = '#B8202A'; g.lineWidth = 5; g.strokeRect(-80, -26, 160, 50); g.fillStyle = '#B8202A'; g.font = '900 40px Arial'; g.fillText('SECRET', 0, 14); g.restore(); }
});
const Archive: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const O = ARCHIVE, steel = tm('iShelf', null, { color: '#6A6E68', rough: 0.45, metal: 0.6 });
  const push = sprog(t, T.stayed, T.stayed + 0.5);
  const sz = lerp(SHELF[2] + 0.38, SHELF[2], push);
  return (
    <group>
      <mesh position={[O[0], 0, 0]} rotation={[-PI / 2, 0, 0]} material={tm('iLino', ct('iLinoT', 512, 512, (g, r) => { g.fillStyle = '#5A5048'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},0.05)`; g.fillRect(r() * 512, r() * 512, 4, 4); } g.strokeStyle = 'rgba(0,0,0,0.2)'; for (let x = 0; x < 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(512, x); g.stroke(); } }), { rough: 0.35, rep: [4, 4], bump: 0.3 })} receiveShadow><planeGeometry args={[8, 8]} /></mesh>
      <mesh position={[O[0], 1.5, -3.5]} material={tm('iArchWall', null, { color: '#8A8478', rough: 0.9 })}><planeGeometry args={[8, 3]} /></mesh>
      {/* the shelving: three bays deep into the dark, boxes on every shelf */}
      {[0, -1.6, -3.0].map((dz, row) => <group key={row} position={[O[0], 0, SHELF[2] + dz]}>
        {[-1.6, -0.55, 0.5, 1.55].map((x) => <Box key={x} p={[x, 1.2, 0]} s={[0.04, 2.4, 0.5]} m={steel} />)}
        {[0.1, 0.62, 1.12, 1.62, 2.12].map((y) => <Box key={y} p={[0, y, 0]} s={[3.2, 0.025, 0.5]} m={steel} />)}
        {[0.1, 0.62, 1.12, 1.62, 2.12].flatMap((y, yi) => Array.from({ length: 6 }, (_, k) => { const x = -1.35 + k * 0.52; if (row === 0 && yi === 2 && k === 2) return null; return <group key={yi + '_' + k} position={[x, y + 0.17, 0.02]}><Box p={[0, 0, 0]} s={[0.46, 0.32, 0.44]} m={tm('iBoxM' + ((k + yi + row) % 3), null, { color: ['#B8A07A', '#A89070', '#C0A880'][(k + yi + row) % 3], rough: 0.9 })} /><mesh position={[0, 0, 0.222]}><planeGeometry args={[0.46, 0.32]} /><meshStandardMaterial map={boxTex(k + yi * 6 + row, false)} roughness={0.9} /></mesh></group>; }))}
      </group>)}
      {/* the hero box, sliding into its gap */}
      <group position={[O[0] - 1.35 + 2 * 0.52, 1.12 + 0.17, sz + 0.02]}>
        <Box p={[0, 0, 0]} s={[0.46, 0.32, 0.44]} m={tm('iBoxHero', null, { color: '#C0A880', rough: 0.9 })} />
        <mesh position={[0, 0, 0.222]}><planeGeometry args={[0.46, 0.32]} /><meshStandardMaterial map={boxTex(7, true)} roughness={0.9} /></mesh>
      </group>
      {/* the green-shaded lamp on its cord, dust in the beam */}
      <group position={[O[0] + 0.2, 2.6, -0.3]}>
        <Cyl p={[0, 0.2, 0]} r0={0.006} h={0.4} m={metalM('#1A1A16')} />
        <mesh position={[0, -0.05, 0]} material={tm('iShadeG', null, { color: '#2A5A3A', rough: 0.35, metal: 0.4, side: THREE.DoubleSide })}><coneGeometry args={[0.22, 0.16, 24, 1, true]} /></mesh>
        <mesh position={[0, -0.1, 0]}><sphereGeometry args={[0.045, 12, 10]} /><meshStandardMaterial color="#FFF0C8" emissive="#FFD090" emissiveIntensity={6} toneMapped={false} /></mesh>
        <Glow p={[0, -0.12, 0]} s={0.7} col="#FFD090" o={0.5} cam={[cam[0] - O[0] - 0.2, cam[1] - 2.6, cam[2] + 0.3]} />
      </group>
      {Array.from({ length: 40 }, (_, k) => { const a = rnd(k * 3.3), y = 0.6 + ((rnd(k * 1.1) + t * 0.03) % 1) * 1.8; return <mesh key={'d' + k} position={[O[0] + 0.2 + (a - 0.5) * 0.9, y, -0.3 + (rnd(k * 7) - 0.5) * 0.9]}><sphereGeometry args={[0.003, 4, 3]} /><meshBasicMaterial color="#FFF0D0" transparent opacity={0.6} /></mesh>; })}
      {void prog}{void clamp}
    </group>
  );
};

export const Interiors: React.FC<{ t: number; cam: V3; set: string }> = ({ t, cam, set }) => (
  set === 'tent' ? <Tent t={t} cam={cam} /> : set === 'bunker' ? <Bunker cam={cam} /> : set === 'cafe' ? <Cafe t={t} cam={cam} /> : <Archive t={t} cam={cam} />
);
export const interiorFx = (t: number, set: string): Fx[] => (set === 'tent' ? tentFx(t) : set === 'bunker' ? bunkerFx(t) : set === 'cafe' ? cafeFx(t) : archiveFx(t));
