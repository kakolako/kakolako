// THE VEHICLES (references in PRODUCTION_BRIEF.md, section 2). Each faces +x (nose toward +x), origin on the ground at the
// middle of the footprint, metres.
// - M4 Sherman (US Army TM 9-731B; Wikipedia "M4 Sherman"; the Patton Museum M4A1): 5.84 m long, 2.62 m wide, 2.74 m high.
//   Welded upper hull with the 56-degree glacis, the three-piece bolted final-drive housing at the nose, VVSS suspension (three
//   bogies a side, two 20-inch road wheels each, a return roller on top), the drive sprocket at the front and the idler at the
//   back, rubber-block tracks 42 cm wide; the cast turret with its rounded bustle, the M34 gun mount and mantlet, the 75 mm M3
//   gun, the commander's split hatch and a .50 calibre MG on its pintle; driver's and co-driver's hatches with periscopes,
//   headlight brush guards, the engine deck grilles; the white allied star in a circle on the hull sides and turret.
// - The inflatable M4 decoy (ghostarmy.org, Curtis collection; National WWII Museum; Slate "The Ghost Army"): rubberized
//   canvas over an inflatable tube skeleton, 93 lb inflated; the same silhouette, but soft: rounded edges, seams and tie
//   points, the suspension and tracks painted on a canvas skirt, a fat soft gun tube. Convincing from a quarter mile.
// - GMC CCKW 2.5-ton truck (TM 9-801): 6.9 m long, 2.24 m wide; the long hood, the closed cab, the cargo bed with its canvas
//   tilt on five bows, three axles, duals at the back.
// - M3 half-track (TM 9-710) with the 3132nd Signal Service Company's sound rig: armoured body, the louvred radiator armour,
//   front wheels and the rear track unit; a big multi-cell loudspeaker horn on a turntable in the back (500 W, heard 15 miles).
// - Willys MB jeep; a gasoline air compressor on a two-wheel trailer; a French roadster bicycle.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from './cues';
import { tm } from './tex3';
import { ct } from './tex2';
import { Box, Cyl } from './icekit';
import { rng } from './nature';

const PI = Math.PI;
const G = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => { let g = G.get(k); if (!g) { g = f(); G.set(k, g); } return g; };

// ---------------------------------------------------------------- textures
// olive drab enamel on steel: a matte mottle, dust gathering low, scuffs and chips, rain streaks
const odTex = (base: string, key: string) => ct('od_' + key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 1024, rr = 40 + r() * 160; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, r() < 0.5 ? 'rgba(20,24,8,0.22)' : 'rgba(200,200,150,0.14)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${r() < 0.6 ? '30,26,14' : '220,210,170'},${0.08 + r() * 0.16})`; g.lineWidth = 1 + r() * 1.6; const x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 18, y + r() * 120); g.stroke(); }   // streaks
  for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,54,46,0.7)' : 'rgba(150,140,110,0.5)'; g.fillRect(r() * 1024, r() * 1024, 1 + r() * 4, 1 + r() * 3); }   // chips
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,250,220'},${r() * 0.06})`; g.fillRect(r() * 1024, r() * 1024, 2, 2); }
});
// rubberized canvas, painted OD: a fine weave, glued seams with tie points, the sheen catches the light
const rubberTex = () => ct('decoyRubber', 1024, 1024, (g, r) => {
  g.fillStyle = '#5A5C3A'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 3) { g.fillStyle = y % 6 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,230,0.04)'; g.fillRect(0, y, 1024, 1.5); }
  for (let x = 0; x < 1024; x += 3) { g.fillStyle = x % 6 ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,230,0.03)'; g.fillRect(x, 0, 1.5, 1024); }
  for (const x of [0, 256, 512, 768]) { g.fillStyle = 'rgba(20,20,8,0.45)'; g.fillRect(x, 0, 5, 1024); g.fillStyle = 'rgba(255,250,210,0.22)'; g.fillRect(x + 6, 0, 3, 1024); for (let y = 30; y < 1024; y += 120) { g.fillStyle = '#2A2A1A'; g.beginPath(); g.arc(x + 3, y, 4, 0, 7); g.fill(); } }   // seams, tie points
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = r() * 1024, rr = 50 + r() * 140; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, r() < 0.5 ? 'rgba(20,24,8,0.2)' : 'rgba(220,220,170,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 140; i++) { g.strokeStyle = 'rgba(20,20,10,0.25)'; g.lineWidth = 1.5; const x = r() * 1024, y = r() * 1024, a = r() * 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30 + 10, x + Math.cos(a) * 60, y + Math.sin(a) * 60); g.stroke(); }   // creases
});
// the allied white star in a circle (the decoys carried the same markings)
const starTex = (circle: boolean) => ct('allyStar' + circle, 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.translate(128, 128);
  g.fillStyle = '#ECEAE0';
  if (circle) { g.strokeStyle = '#ECEAE0'; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 112, 0, 7); g.stroke(); }
  const R = circle ? 100 : 120, r2 = R * 0.382;
  g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, rr = i % 2 ? r2 : R; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill();
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(0,0,0,0.6)'; g.beginPath(); g.arc(Math.sin(i * 7.1) * 100, Math.cos(i * 3.3) * 100, 2 + (i % 4), 0, 7); g.fill(); }   // worn paint
});
// track links: rubber blocks with steel end connectors and the centre guide
const trackTex = (painted: boolean) => ct('track' + painted, 512, 128, (g, r) => {
  g.fillStyle = painted ? '#4A4A30' : '#2A2826'; g.fillRect(0, 0, 512, 128);
  for (let x = 0; x < 512; x += 32) {
    g.fillStyle = painted ? '#2E2E22' : '#1A1918'; g.fillRect(x + 2, 6, 26, 116);
    g.fillStyle = painted ? '#6A6A48' : '#5A5650'; g.fillRect(x + 2, 4, 26, 12); g.fillRect(x + 2, 112, 26, 12); g.fillRect(x + 11, 56, 8, 16);
    if (!painted) { g.fillStyle = 'rgba(140,90,50,0.45)'; g.fillRect(x + 3, 5, 24, 4); g.fillStyle = 'rgba(200,190,170,0.35)'; g.fillRect(x + 4, 18, 22, 2); }
  }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,70,46' : '40,34,26'},${0.3 + r() * 0.4})`; g.beginPath(); g.arc(r() * 512, r() * 128, 1 + r() * 4, 0, 7); g.fill(); }   // caked mud
});
// the decoy's painted suspension: road wheels, bogies and the return rollers painted on its canvas skirt
const skirtTex = () => ct('decoySkirt', 1024, 256, (g) => {
  g.fillStyle = '#4C4E32'; g.fillRect(0, 0, 1024, 256);
  for (let y = 0; y < 256; y += 3) { g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(0, y, 1024, 1.5); }
  const wheel = (x: number, y: number, rr: number) => { g.fillStyle = '#1E1E18'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); g.fillStyle = '#5E6040'; g.beginPath(); g.arc(x, y, rr * 0.72, 0, 7); g.fill(); g.strokeStyle = '#3A3A26'; g.lineWidth = 3; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(k) * rr * 0.68, y + Math.sin(k) * rr * 0.68); g.stroke(); } g.fillStyle = '#2A2A1E'; g.beginPath(); g.arc(x, y, rr * 0.18, 0, 7); g.fill(); };
  for (const bx of [240, 512, 784]) { wheel(bx - 66, 170, 54); wheel(bx + 66, 170, 54); g.fillStyle = '#34362A'; g.fillRect(bx - 40, 120, 80, 40); wheel(bx + 30, 50, 18); }
  wheel(950, 120, 60); wheel(70, 140, 48);
});

// ---------------------------------------------------------------- the Sherman, real or rubber
const hullGeo = (soft: boolean) => geo('hull' + soft, () => {
  const s = new THREE.Shape();
  s.moveTo(-2.72, 1.1); s.lineTo(2.08, 1.1); s.lineTo(2.62, 1.12); s.lineTo(1.45, 1.92); s.lineTo(-2.32, 1.92); s.lineTo(-2.72, 1.62); s.closePath();
  const w = soft ? 2.2 : 2.36, b = soft ? 0.12 : 0.03;
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: soft ? 5 : 1, curveSegments: 8 });
  g.translate(0, 0, -w / 2); return g;
});
// the cast turret: a lathe with a bustle, stretched front to back
const turretGeo = (soft: boolean) => geo('turret' + soft, () => {
  const pts = [[0.9, 0], [0.94, 0.12], [0.95, 0.3], [0.9, 0.52], [0.78, 0.7], [0.56, 0.82], [0.25, 0.87], [0, 0.88]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, soft ? 28 : 40);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i); const y = p.getY(i), z = p.getZ(i); x = x < 0 ? x * 1.32 : x * 1.02; p.setXYZ(i, x, y * (soft ? 1.05 : 1), z * 0.97); }   // the bustle overhangs at the back
  g.computeVertexNormals(); return g;
});
// one track run: the loop round the sprocket, the bottom run, the idler and the top run over the return rollers
const trackGeo = (soft: boolean) => geo('track' + soft, () => {
  const o = new THREE.Shape();
  o.moveTo(-2.0, 0.0); o.lineTo(1.95, 0.0); o.quadraticCurveTo(2.42, 0.02, 2.68, 0.55); o.quadraticCurveTo(2.75, 0.95, 2.35, 0.98);
  o.lineTo(-2.42, 1.0); o.quadraticCurveTo(-2.78, 0.95, -2.74, 0.48); o.quadraticCurveTo(-2.62, 0.08, -2.0, 0.0);
  const h = new THREE.Path(); h.moveTo(-1.95, 0.08); h.lineTo(1.9, 0.08); h.quadraticCurveTo(2.32, 0.1, 2.58, 0.55); h.quadraticCurveTo(2.62, 0.88, 2.33, 0.9);
  h.lineTo(-2.4, 0.92); h.quadraticCurveTo(-2.68, 0.88, -2.65, 0.5); h.quadraticCurveTo(-2.55, 0.15, -1.95, 0.08); o.holes.push(h);
  const b = soft ? 0.06 : 0.01;
  const g = new THREE.ExtrudeGeometry(o, { depth: 0.42 - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: soft ? 4 : 1, curveSegments: 18 });
  g.translate(0, 0, -(0.42 - 2 * b) / 2);
  // UVs: u along the run (x), v across the track (z), so the links stripe across
  const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); uv.setXY(i, (x + (y > 0.5 ? 0.3 : 0)) * 1.55, (z + 0.21) / 0.42); }
  return g;
});
const sproketGeo = () => geo('sprocket', () => { const s = new THREE.Shape(); const n = 13; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, rr = i % 2 ? 0.3 : 0.34; if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }); g.translate(0, 0, -0.04); return g; });
const wheelTex = () => ct('roadWheel', 256, 256, (g) => { g.fillStyle = '#4E5034'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.strokeStyle = '#2E3020'; g.lineWidth = 10; for (let k = 0; k < 6; k++) { g.save(); g.rotate((k * PI) / 3); g.beginPath(); g.moveTo(30, 0); g.lineTo(100, 0); g.stroke(); g.restore(); } g.fillStyle = '#3A3C28'; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); g.fillStyle = '#6A6C4A'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(Math.cos(k) * 22, Math.sin(k) * 22, 4, 0, 7); g.fill(); } g.strokeStyle = '#2A2C1C'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 112, 0, 7); g.stroke(); });
const RoadWheel: React.FC<{ p: V3; r: number; w: number; m: THREE.Material; tyre: THREE.Material }> = ({ p, r, w, m, tyre }) => (
  <group position={p}>
    <mesh rotation={[PI / 2, 0, 0]} material={tyre} castShadow receiveShadow><cylinderGeometry args={[r, r, w, 24]} /></mesh>
    {[1, -1].map((k) => <mesh key={k} position={[0, 0, k * (w / 2 + 0.002)]} rotation={[0, k > 0 ? 0 : PI, 0]} material={m}><circleGeometry args={[r * 0.8, 24]} /></mesh>)}
  </group>
);

export const decoyPaint = () => tm('decoyM', rubberTex(), { rough: 0.5, bump: 0.9, env: 1.3, color: '#FFFFFF' });
export type ShermanP = { p: V3; yaw?: number; rubber?: boolean; inf?: number; wob?: number; droop?: number; star?: boolean; col?: string; dust?: number; hatch?: boolean; lift?: number; tilt?: number; roll?: number; noGun?: boolean };
// inf: 0 = flat on the grass, 1 = full. wob: seconds since a slap (the hull rings and settles). droop: the soft gun bends down.
export const Sherman: React.FC<ShermanP> = ({ p, yaw = 0, rubber = false, inf = 1, wob = -1, droop = 0, star = true, col, lift = 0, tilt = 0, roll = 0, hatch = false, noGun = false }) => {
  const soft = rubber;
  const paint = soft ? tm('decoyM', rubberTex(), { rough: 0.5, bump: 0.9, env: 1.3, color: col ?? '#FFFFFF' }) : tm('shermanM' + (col ?? ''), odTex('#545838', 'sherman'), { rough: 0.72, metal: 0.25, bump: 0.7, color: col ?? '#FFFFFF' });
  const dark = soft ? tm('decoyDk', rubberTex(), { rough: 0.55, bump: 0.8, color: '#8A8A70' }) : tm('shermanDk', odTex('#3E4228', 'shermanDk'), { rough: 0.7, metal: 0.3, bump: 0.6 });
  const steel = tm('shSteel', null, { color: '#3A3A36', rough: 0.45, metal: 0.8 });
  const trackM = tm('track' + soft, trackTex(soft), { rough: soft ? 0.6 : 0.85, bump: soft ? 0.5 : 2.2, metal: soft ? 0 : 0.2, rep: [1, 1] });
  const tyre = tm('shTyre', null, { color: '#1C1C1A', rough: 0.9 });
  const wheelM = tm('shWheel', wheelTex(), { rough: 0.7, metal: 0.25, bump: 0.6 });
  const starM = tm('starM' + soft, starTex(true), { rough: soft ? 0.5 : 0.75, alpha: 0.4, side: THREE.DoubleSide });
  // inflation: the decoy rises from a flat skin; a slap makes it ring and settle (a damped wobble, physics, not acting)
  const sy = soft ? 0.06 + 0.94 * Math.pow(inf, 0.8) : 1;
  const sag = soft ? 1 + 0.06 * (1 - inf) : 1;
  const w = wob >= 0 && wob < 2.2 ? Math.exp(-wob * 2.6) * Math.sin(wob * 22) : 0;
  const sx = sag * (1 + 0.035 * w), sz = sag * (1 - 0.03 * w), syy = sy * (1 - 0.05 * w);
  const gunDroop = soft ? droop + (1 - inf) * 0.9 : 0;
  const turretYaw = 0;
  return (
    <group position={[p[0], p[1] + lift, p[2]]} rotation={[0, yaw, 0]}>
      <group rotation={[roll, 0, tilt]} scale={[sx, syy, sz]}>
        {/* the tracks and running gear, each side */}
        {[1, -1].map((side) => <group key={side} position={[0, 0, side * 1.08]}>
          <mesh geometry={trackGeo(soft)} material={trackM} castShadow receiveShadow />
          {!soft && <>
            {[1.48, 0, -1.48].map((bx) => <group key={bx}>
              <RoadWheel p={[bx + 0.37, 0.3, side * 0.02]} r={0.255} w={0.2} m={wheelM} tyre={tyre} />
              <RoadWheel p={[bx - 0.37, 0.3, side * 0.02]} r={0.255} w={0.2} m={wheelM} tyre={tyre} />
              <Box p={[bx, 0.5, -side * 0.08]} s={[0.78, 0.34, 0.28]} m={dark} />
              <Cyl p={[bx, 0.62, side * 0.02]} r0={0.07} h={0.22} m={steel} rot={[PI / 2, 0, 0]} />
              <Cyl p={[bx - 0.3, 0.92, side * 0.0]} r0={0.09} h={0.16} m={tyre} rot={[PI / 2, 0, 0]} />
              <Box p={[bx - 0.3, 0.8, -side * 0.06]} s={[0.12, 0.24, 0.14]} m={dark} />
            </group>)}
            <mesh geometry={sproketGeo()} position={[2.4, 0.6, side * 0.1]} material={steel} castShadow />
            <mesh geometry={sproketGeo()} position={[2.4, 0.6, -side * 0.1]} material={steel} />
            <Cyl p={[2.4, 0.6, 0]} r0={0.2} h={0.18} m={dark} rot={[PI / 2, 0, 0]} />
            <Cyl p={[-2.52, 0.48, 0]} r0={0.27} h={0.3} m={wheelM} rot={[PI / 2, 0, 0]} />
          </>}
          {soft && <mesh position={[0, 0.5, side * 0.215]} rotation={[0, side > 0 ? 0 : PI, 0]} material={tm('decoySkirtM', skirtTex(), { rough: 0.55, bump: 0.4, side: THREE.DoubleSide })}><planeGeometry args={[5.0, 0.9]} /></mesh>}
        </group>)}
        {/* lower hull between the tracks, the final-drive housing at the nose */}
        <Box p={[-0.1, 0.78, 0]} s={[5.1, 0.66, 1.72]} m={dark} />
        <mesh position={[2.5, 0.92, 0]} rotation={[PI / 2, 0, 0]} material={paint} castShadow receiveShadow><cylinderGeometry args={[soft ? 0.32 : 0.29, soft ? 0.32 : 0.29, soft ? 1.9 : 2.02, 20, 1, false, PI * 0.0, PI * 1.25]} /></mesh>
        {!soft && [-0.66, 0.66].map((z) => <mesh key={z} position={[2.5, 0.92, z]} rotation={[PI / 2, 0, 0]} material={dark}><torusGeometry args={[0.29, 0.025, 6, 20, PI * 1.2]} /></mesh>)}
        {/* the upper hull */}
        <mesh geometry={hullGeo(soft)} material={paint} castShadow receiveShadow />
        {!soft && <>
          {/* driver's and co-driver's hatches with periscopes, on the hull roof */}
          {[0.52, -0.52].map((z) => <group key={z}><Box p={[1.08, 1.945, z]} s={[0.62, 0.05, 0.56]} m={paint} /><Box p={[1.3, 2.0, z]} s={[0.14, 0.1, 0.24]} m={dark} /></group>)}
          {/* headlight brush guards on the glacis, the tow eyes, spare track links */}
          {[0.92, -0.92].map((z) => <group key={z}><mesh position={[2.42, 1.3, z]} rotation={[0, 0, -0.95]} material={steel}><torusGeometry args={[0.13, 0.018, 6, 14, PI]} /></mesh><Cyl p={[2.44, 1.28, z]} r0={0.06} h={0.1} m={tm('shLamp', null, { color: '#C8C8B8', rough: 0.2, metal: 0.6 })} rot={[0, 0, PI / 2]} /></group>)}
          {[-0.3, 0, 0.3].map((z) => <Box key={z} p={[2.06, 1.42, z]} s={[0.04, 0.42, 0.16]} r={[0, 0, -0.93]} m={trackM} />)}
          {/* engine deck grilles and the fuel caps */}
          {[-1.5, -1.95].map((x) => <Box key={x} p={[x, 1.935, 0]} s={[0.36, 0.03, 1.6]} m={tm('shGrille', ct('shGrilleT', 128, 128, (g) => { g.fillStyle = '#2A2C1E'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#56583A'; for (let y = 4; y < 128; y += 10) g.fillRect(0, y, 128, 5); }), { rough: 0.7, metal: 0.3, bump: 1.5 })} />)}
          {/* tools on the sponson: the shovel, the axe, the crowbar */}
          {[1, -1].map((side) => <group key={side} position={[-0.6, 1.62, side * 1.235]}>
            <Box p={[0, 0, 0]} s={[1.3, 0.04, 0.03]} m={tm('shHelve', null, { color: '#8A6A44', rough: 0.8 })} />
            <Box p={[0.72, 0, 0]} s={[0.24, 0.18, 0.02]} m={steel} />
            <Box p={[-0.2, -0.16, 0]} s={[1.4, 0.03, 0.03]} m={steel} />
          </group>)}
        </>}
        {/* the allied star on the hull sides */}
        {star && [1, -1].map((side) => <mesh key={side} position={[-0.55, 1.5, side * (soft ? 1.235 : 1.215)]} rotation={[0, side > 0 ? 0 : PI, 0]} material={starM}><planeGeometry args={[0.7, 0.7]} /></mesh>)}
        {/* the turret */}
        <group position={[-0.25, 1.92, 0]} rotation={[0, turretYaw, 0]}>
          <mesh geometry={turretGeo(soft)} material={paint} castShadow receiveShadow />
          {star && [1, -1].map((side) => <mesh key={side} position={[-0.2, 0.42, side * 0.93]} rotation={[0, side > 0 ? 0 : PI, 0]} material={starM}><planeGeometry args={[0.5, 0.5]} /></mesh>)}
          {/* the mantlet and the gun */}
          <Box p={[0.98, 0.38, 0]} s={[soft ? 0.32 : 0.22, 0.5, 0.82]} m={paint} />
          {!soft && <Box p={[1.1, 0.38, 0]} s={[0.12, 0.34, 0.36]} m={dark} />}
          {!noGun && <group position={[1.12, 0.38, 0]} rotation={[0, 0, -gunDroop * 0.45]}>
            <Cyl p={[0.42, 0, 0]} r0={soft ? 0.085 : 0.06} r1={soft ? 0.08 : 0.055} h={0.84} m={soft ? paint : dark} rot={[0, 0, PI / 2]} />
            <group position={[0.84, 0, 0]} rotation={[0, 0, -gunDroop * 0.65]}>
              <Cyl p={[0.42, 0, 0]} r0={soft ? 0.08 : 0.055} r1={soft ? 0.075 : 0.052} h={0.84} m={soft ? paint : dark} rot={[0, 0, PI / 2]} />
              <group position={[0.84, 0, 0]} rotation={[0, 0, -gunDroop * 0.9]}>
                <Cyl p={[0.36, 0, 0]} r0={soft ? 0.075 : 0.052} r1={soft ? 0.07 : 0.06} h={0.72} m={soft ? paint : dark} rot={[0, 0, PI / 2]} />
                {!soft && <mesh position={[0.73, 0, 0]} rotation={[0, PI / 2, 0]} material={tm('shBore', null, { color: '#050505', rough: 1 })}><circleGeometry args={[0.038, 12]} /></mesh>}
              </group>
            </group>
          </group>}
          {!soft && <>
            {/* the commander's split hatch, open or closed; the loader's hatch; periscopes; the .50 cal on its pintle */}
            <Cyl p={[-0.42, 0.89, -0.32]} r0={0.36} h={0.08} m={paint} />
            {hatch ? <Box p={[-0.42, 1.1, -0.66]} s={[0.6, 0.38, 0.04]} r={[0.25, 0, 0]} m={paint} /> : <Box p={[-0.42, 0.95, -0.32]} s={[0.58, 0.04, 0.58]} m={paint} />}
            {hatch && <Cyl p={[-0.42, 0.93, -0.32]} r0={0.27} h={0.04} m={tm('shHole', null, { color: '#0A0A08', rough: 1 })} />}
            <Box p={[-0.2, 0.9, 0.38]} s={[0.46, 0.05, 0.36]} m={paint} />
            {[[0.35, 0.36], [0.2, -0.1]].map(([x, z], i) => <Box key={i} p={[x, 0.9, z]} s={[0.12, 0.1, 0.18]} m={dark} />)}
            <group position={[-0.1, 0.9, -0.62]}>
              <Cyl p={[0, 0.2, 0]} r0={0.025} h={0.4} m={steel} />
              <Cyl p={[0.35, 0.42, 0]} r0={0.03} h={0.95} m={steel} rot={[0, 0, PI / 2]} />
              <Box p={[0.05, 0.42, 0]} s={[0.34, 0.12, 0.1]} m={steel} />
              <Box p={[0.04, 0.32, -0.08]} s={[0.14, 0.12, 0.08]} m={tm('shAmmo', null, { color: '#4A5030', rough: 0.6, metal: 0.3 })} />
            </group>
          </>}
          {soft && [[-0.6, 0.84, 0.0], [0.3, 0.86, 0.4], [0.3, 0.86, -0.4]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} material={dark}><sphereGeometry args={[0.035, 8, 6]} /></mesh>)}
        </group>
        {/* the decoy's inflation valve and hose stub on the back deck */}
        {soft && <Cyl p={[-2.4, 1.98, 0.6]} r0={0.06} h={0.14} m={tm('decoyValve', null, { color: '#1E1E1A', rough: 0.4, metal: 0.4 })} />}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- the camouflage net, draped over a tank on four poles
// garnish: burlap strips in greens and browns tied into a cord net; the alpha cuts it to a net
const garnishTex = () => ct('garnish', 1024, 1024, (g, r) => {
  g.clearRect(0, 0, 1024, 1024);
  g.strokeStyle = '#2E2A1E'; g.lineWidth = 3; for (let i = 0; i <= 1024; i += 34) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 20, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(1024, i + 20); g.stroke(); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = ['#4E5A2E', '#3A4426', '#6A6A3A', '#5A4A2E', '#2E3820', '#74784A', '#4A3E26'][Math.floor(r() * 7)]; g.save(); g.translate(r() * 1024, r() * 1024); g.rotate(r() * 6); g.beginPath(); g.ellipse(0, 0, 14 + r() * 22, 5 + r() * 7, 0, 0, 7); g.fill(); g.restore(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(0,0,0,0)'; const x = r() * 1024, y = r() * 1024; g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, 6 + r() * 18, 0, 7); g.fillStyle = 'rgba(0,0,0,1)'; g.fill(); g.restore(); }   // holes in the garnish
});
const netGeo = (k: string) => geo('net' + k, () => {
  const W = 8.6, D = 5.6, nx = 64, nz = 42;
  const g = new THREE.PlaneGeometry(W, D, nx, nz); g.rotateX(-PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute; const r = rng(k.length * 31 + 7);
  // the height of the tank under the net (hull 2.0, turret 2.85, the gun), then the cloth falls away to the ground
  const tankH = (x: number, z: number) => { let h = 0; if (Math.abs(x + 0.1) < 2.75 && Math.abs(z) < 1.32) h = 2.02; const tx = (x + 0.25) / 1.05, tz = z / 0.95; if (tx * tx + tz * tz < 1) h = Math.max(h, 1.92 + 0.92 * Math.sqrt(1 - Math.min(1, tx * tx + tz * tz) * 0.6)); if (x > 0.8 && x < 3.3 && Math.abs(z) < 0.2) h = Math.max(h, 2.36); return h; };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    let h = 0; for (let a = 0; a < 12; a++) { const ang = (a / 12) * PI * 2; for (const d of [0, 0.5, 1.0, 1.6]) { const th = tankH(x + Math.cos(ang) * d, z + Math.sin(ang) * d); h = Math.max(h, th - d * 0.95); } }
    const edge = Math.min(W / 2 - Math.abs(x), D / 2 - Math.abs(z));
    const poles = [[-3.9, -2.4], [3.9, -2.4], [-3.9, 2.4], [3.9, 2.4]].some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.4);
    h = Math.max(h, poles ? 1.6 : 0, 0.03 + (edge < 0.3 ? 0 : 0.04));
    h += (r() - 0.5) * 0.06 + 0.06;
    p.setY(i, h);
  }
  g.computeVertexNormals(); return g;
});
export const CamoNet: React.FC<{ p: V3; yaw?: number; k?: string; lift?: number; open?: number }> = ({ p, yaw = 0, k = 'a', lift = 0, open = 1 }) => (
  <group position={[p[0], p[1] + lift, p[2]]} rotation={[0, yaw, 0]} scale={[1, open, 1]}>
    <mesh geometry={netGeo(k)} material={tm('garnishM', garnishTex(), { rough: 0.95, alpha: 0.45, side: THREE.DoubleSide, bump: 1.2 })} castShadow receiveShadow />
    {open > 0.9 && [[-3.9, -2.4], [3.9, -2.4], [-3.9, 2.4], [3.9, 2.4]].map(([x, z], i) => <Cyl key={i} p={[x, 0.82, z]} r0={0.03} h={1.64} m={tm('netPole', null, { color: '#6A5A40', rough: 0.9 })} />)}
  </group>
);

// ---------------------------------------------------------------- GMC CCKW 2.5-ton truck with a canvas tilt
const fenderGeo = () => geo('fender', () => { const s = new THREE.Shape(); s.moveTo(-0.62, 0); s.quadraticCurveTo(-0.6, 0.48, 0, 0.5); s.quadraticCurveTo(0.6, 0.48, 0.62, 0); s.lineTo(0.56, 0); s.quadraticCurveTo(0.54, 0.42, 0, 0.44); s.quadraticCurveTo(-0.54, 0.42, -0.56, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: false, curveSegments: 12 }); g.translate(0, 0, -0.21); return g; });
const tiltGeo = () => geo('tilt', () => { const s = new THREE.Shape(); s.moveTo(-1.12, 0); s.lineTo(-1.12, 0.9); s.quadraticCurveTo(-1.1, 1.3, 0, 1.34); s.quadraticCurveTo(1.1, 1.3, 1.12, 0.9); s.lineTo(1.12, 0); s.lineTo(1.08, 0); s.lineTo(1.08, 0.9); s.quadraticCurveTo(1.06, 1.26, 0, 1.3); s.quadraticCurveTo(-1.06, 1.26, -1.08, 0.9); s.lineTo(-1.08, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 3.7, bevelEnabled: false, curveSegments: 12 }); g.rotateY(PI / 2); g.translate(-1.85, 0, 0); return g; });
const Tyre: React.FC<{ p: V3; r?: number; w?: number; spin?: number }> = ({ p, r = 0.47, w = 0.24, spin = 0 }) => (
  <group position={p} rotation={[0, 0, -spin]}>
    <mesh rotation={[PI / 2, 0, 0]} material={tm('truckTyre', ct('truckTyreT', 256, 64, (g) => { g.fillStyle = '#1C1C1A'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#2E2E2A'; for (let x = 0; x < 256; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 8, 32); g.lineTo(x, 64); g.lineTo(x + 5, 64); g.lineTo(x + 13, 32); g.lineTo(x + 5, 0); g.fill(); } }), { rough: 0.9, bump: 3, rep: [3, 1] })} castShadow receiveShadow><cylinderGeometry args={[r, r, w, 28]} /></mesh>
    {[1, -1].map((k) => <mesh key={k} position={[0, 0, k * (w / 2 + 0.003)]} rotation={[0, k > 0 ? 0 : PI, 0]} material={tm('truckHub', wheelTex(), { rough: 0.6, metal: 0.3, bump: 0.5 })}><circleGeometry args={[r * 0.62, 20]} /></mesh>)}
  </group>
);
export const Truck: React.FC<{ p: V3; yaw?: number; spin?: number; tilt?: boolean; tail?: number; lights?: number }> = ({ p, yaw = 0, spin = 0, tilt = true, tail = 0, lights = 0 }) => {
  const paint = tm('truckM', odTex('#52563A', 'truck'), { rough: 0.75, metal: 0.2, bump: 0.6 }), dark = tm('truckDk', null, { color: '#2E3020', rough: 0.7, metal: 0.3 });
  const canvas = tm('truckTilt', ct('truckTiltT', 512, 512, (g, r) => { g.fillStyle = '#5E5E40'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 2) { g.fillStyle = y % 4 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,230,0.05)'; g.fillRect(0, y, 512, 1); } for (const x of [0, 128, 256, 384]) { g.fillStyle = 'rgba(20,20,10,0.3)'; g.fillRect(x, 0, 4, 512); } for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, rr = 30 + r() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(30,30,14,0.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } }), { rough: 0.95, bump: 1.4, side: THREE.DoubleSide });
  const glass = tm('truckGlass', null, { color: '#2A3440', rough: 0.08, metal: 0.4, env: 1.6 });
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      {/* chassis rails and bumper, the winch */}
      {[0.45, -0.45].map((z) => <Box key={z} p={[0, 0.72, z]} s={[6.6, 0.2, 0.1]} m={dark} />)}
      <Box p={[3.35, 0.75, 0]} s={[0.16, 0.24, 2.1]} m={paint} />
      <Cyl p={[3.32, 0.98, 0]} r0={0.14} h={0.6} m={dark} rot={[PI / 2, 0, 0]} />
      {/* the hood, the grille with its vertical bars, the radiator cap */}
      <Box p={[2.55, 1.28, 0]} s={[1.35, 0.62, 1.05]} m={paint} />
      <Box p={[3.24, 1.2, 0]} s={[0.06, 0.8, 1.0]} m={tm('truckGrille', ct('truckGrilleT', 128, 128, (g) => { g.fillStyle = '#1A1C12'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#52563A'; for (let x = 2; x < 128; x += 9) g.fillRect(x, 0, 4, 128); }), { rough: 0.7, metal: 0.3, bump: 1.5 })} />
      {[0.62, -0.62].map((z) => <group key={z}><mesh geometry={fenderGeo()} position={[2.3, 0.75, z * 1.42]} material={paint} castShadow /><Cyl p={[3.12, 1.42, z * 1.1]} r0={0.1} h={0.1} m={tm('truckLamp', null, { color: '#E8E4D0', rough: 0.2, metal: 0.5, emissive: '#FFE8B0', emi: lights * 4 })} rot={[0, 0, PI / 2]} /></group>)}
      {/* the closed cab, the windscreen in two panes, the doors with a star */}
      <Box p={[1.35, 1.52, 0]} s={[1.05, 1.15, 2.0]} m={paint} />
      <Box p={[1.15, 2.16, 0]} s={[1.3, 0.08, 2.06]} m={paint} />
      {[0.48, -0.48].map((z) => <mesh key={z} position={[1.88, 1.82, z]} rotation={[0, PI / 2, 0]} material={glass}><planeGeometry args={[0.86, 0.48]} /></mesh>)}
      {[1, -1].map((s) => <mesh key={s} position={[1.3, 1.72, s * 1.006]} rotation={[0, s > 0 ? 0 : PI, 0]} material={glass}><planeGeometry args={[0.5, 0.42]} /></mesh>)}
      {[1, -1].map((s) => <mesh key={'st' + s} position={[1.3, 1.25, s * 1.008]} rotation={[0, s > 0 ? 0 : PI, 0]} material={tm('starPlain', starTex(false), { rough: 0.75, alpha: 0.4 })}><planeGeometry args={[0.36, 0.36]} /></mesh>)}
      <mesh position={[2.6, 1.595, 0]} rotation={[-PI / 2, 0, PI / 2]} material={tm('starPlain', starTex(false), { rough: 0.75, alpha: 0.4 })}><planeGeometry args={[0.6, 0.6]} /></mesh>
      {/* the cargo bed: floor, side boards, the tilt on its bows; a tailgate */}
      <Box p={[-1.35, 1.1, 0]} s={[3.8, 0.1, 2.2]} m={paint} />
      {[1.07, -1.07].map((z) => <Box key={z} p={[-1.35, 1.42, z]} s={[3.8, 0.58, 0.06]} m={tm('truckBoards', ct('truckBoardsT', 512, 128, (g, r) => { g.fillStyle = '#4E5236'; g.fillRect(0, 0, 512, 128); for (let y = 0; y < 128; y += 32) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, y, 512, 3); } for (let x = 0; x < 512; x += 64) { g.fillStyle = '#3A3E28'; g.fillRect(x, 0, 6, 128); } for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '220,210,170'},0.1)`; g.fillRect(r() * 512, r() * 128, 3, 2); } }), { rough: 0.8, bump: 1 })} />)}
      {tilt && <mesh geometry={tiltGeo()} position={[-1.35, 1.7, 0]} material={canvas} castShadow receiveShadow />}
      {tilt && <mesh position={[-1.35, 1.7 + 1.32, 0]} material={canvas}><boxGeometry args={[3.7, 0.02, 0.6]} /></mesh>}
      <Box p={[-3.26, 1.42 - 0.3 * tail, 0]} s={[0.06, 0.58, 2.14]} r={[0, 0, -tail * 1.4]} m={paint} />
      {/* fuel tank, spare wheel behind the cab, the axles, the wheels (duals at the back) */}
      <Cyl p={[0.6, 0.72, 0.78]} r0={0.22} h={0.9} m={paint} rot={[0, 0, PI / 2]} />
      <Tyre p={[0.6, 1.25, -0.82]} r={0.42} w={0.22} />
      <Tyre p={[2.3, 0.47, 0.9]} spin={spin} /><Tyre p={[2.3, 0.47, -0.9]} spin={spin} />
      {[-1.15, -2.37].map((x) => <group key={x}>{[0.62, 0.9, -0.62, -0.9].map((z) => <Tyre key={z} p={[x, 0.47, z]} w={0.22} spin={spin} />)}<Box p={[x, 0.5, 0]} s={[0.24, 0.24, 1.3]} m={dark} /></group>)}
      {/* the bumper markings, stencilled white (invented unit codes, as the Ghost Army painted fakes) */}
      <mesh position={[3.435, 0.75, 0]} rotation={[0, PI / 2, 0]} material={tm('bumperTxt', ct('bumperTxtT', 512, 64, (g) => { g.fillStyle = '#52563A'; g.fillRect(0, 0, 512, 64); g.fillStyle = '#E8E6DA'; g.font = '700 40px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText('6A  ▲  47-C', 256, 46); }), { rough: 0.8 })}><planeGeometry args={[2.0, 0.2]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- M3 half-track with the loudspeaker rig
export const SpeakerTrack: React.FC<{ p: V3; yaw?: number; horn?: number; t?: number; lights?: number; blast?: number }> = ({ p, yaw = 0, horn = 0, t = 0, lights = 0, blast = 0 }) => {
  const paint = tm('htM', odTex('#4E5236', 'ht'), { rough: 0.72, metal: 0.25, bump: 0.7 }), dark = tm('htDk', null, { color: '#2E3020', rough: 0.7, metal: 0.3 });
  const trackM = tm('track' + false, trackTex(false), { rough: 0.85, bump: 2.2, metal: 0.2, rep: [1, 1] });
  const shake = blast * 0.004 * Math.sin(t * 90);
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      {/* the rear track units and the front wheels */}
      {[1, -1].map((s) => <group key={s} position={[-1.45, 0, s * 0.82]} scale={[0.55, 0.62, 0.7]}><mesh geometry={trackGeo(false)} material={trackM} castShadow receiveShadow />{[-1.2, -0.4, 0.4, 1.2].map((x) => <RoadWheel key={x} p={[x, 0.32, 0]} r={0.26} w={0.22} m={tm('shWheel', wheelTex(), { rough: 0.7, metal: 0.25, bump: 0.6 })} tyre={tm('shTyre', null, { color: '#1C1C1A', rough: 0.9 })} />)}</group>)}
      <Tyre p={[2.05, 0.46, 0.86]} r={0.46} w={0.26} /><Tyre p={[2.05, 0.46, -0.86]} r={0.46} w={0.26} />
      {[0.66, -0.66].map((z) => <mesh key={z} geometry={fenderGeo()} position={[2.05, 0.78, z * 1.3]} material={paint} castShadow />)}
      {/* the front roller, the louvred radiator armour, the hood */}
      <Cyl p={[3.12, 0.62, 0]} r0={0.2} h={1.5} m={dark} rot={[PI / 2, 0, 0]} />
      <Box p={[2.95, 1.16, 0]} s={[0.08, 0.66, 1.05]} m={tm('htLouvre', ct('htLouvreT', 128, 128, (g) => { g.fillStyle = '#1E2014'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#52563A'; for (let y = 2; y < 128; y += 12) g.fillRect(0, y, 128, 7); }), { rough: 0.7, metal: 0.3, bump: 1.6 })} />
      <Box p={[2.3, 1.22, 0]} s={[1.25, 0.56, 1.1]} m={paint} />
      {/* the armoured body: the cab with its windshield armour flap up, the open rear compartment */}
      <Box p={[0.2, 1.36, 0]} s={[3.5, 0.92, 1.98]} m={paint} />
      <Box p={[1.62, 1.98, 0]} s={[0.06, 0.4, 1.9]} r={[0, 0, 0.55]} m={paint} />
      <Box p={[-0.6, 1.9, 0]} s={[2.2, 0.06, 1.9]} m={dark} />
      {[0.97, -0.97].map((z) => <Box key={z} p={[-0.5, 1.98, z]} s={[2.5, 0.2, 0.05]} m={paint} />)}
      {[1, -1].map((s) => <mesh key={s} position={[0.9, 1.4, s * 0.995]} rotation={[0, s > 0 ? 0 : PI, 0]} material={tm('starPlain', starTex(false), { rough: 0.75, alpha: 0.4 })}><planeGeometry args={[0.5, 0.5]} /></mesh>)}
      {/* the wire recorders and amplifier racks inside, with valves glowing at night */}
      <Box p={[-0.9, 2.25, 0.4]} s={[0.7, 0.6, 0.5]} m={tm('htRack', null, { color: '#3A3A30', rough: 0.5, metal: 0.4 })} />
      {[0, 1, 2].map((i) => <mesh key={i} position={[-0.54, 2.32, 0.25 + i * 0.12]}><sphereGeometry args={[0.025, 8, 6]} /><meshStandardMaterial color="#FFB060" emissive="#FF8A30" emissiveIntensity={lights * 5} toneMapped={false} /></mesh>)}
      {/* the turntable mast and the big horn: four flared cells in a steel frame */}
      <group position={[-1.6, 1.9, 0]} rotation={[0, horn, 0]}>
        <Cyl p={[0, 0.25, 0]} r0={0.12} h={0.5} m={dark} />
        <group position={[0, 0.95 + shake, 0]}>
          <Box p={[0, 0, 0]} s={[0.5, 0.9, 1.3]} m={dark} />
          {[[0.3, 0.3], [0.3, -0.3], [-0.3, 0.3], [-0.3, -0.3]].map(([y, z], i) => <group key={i} position={[0.25, y * 1.0, z * 1.4]}>
            <mesh rotation={[0, 0, -PI / 2]} material={tm('hornM', odTex('#4A4E34', 'horn'), { rough: 0.6, metal: 0.3, bump: 0.5, side: THREE.DoubleSide })} castShadow><cylinderGeometry args={[0.38, 0.08, 1.1, 4, 1, true, PI / 4]} /></mesh>
            <mesh position={[0.0, 0, 0]} rotation={[0, PI / 2, 0]} material={tm('hornIn', null, { color: '#14140E', rough: 0.9 })}><planeGeometry args={[0.16, 0.16]} /></mesh>
            {/* the rolled steel lip round each mouth and the throat's driver cap, so the flare reads even at night */}
            {[[0, 0.265, 0.55, 0.035], [0, -0.265, 0.55, 0.035], [0.265, 0, 0.035, 0.5], [-0.265, 0, 0.035, 0.5]].map(([z, y, w, h], j) => <Box key={j} p={[0.55, y, z]} s={[0.04, h, w]} m={tm('hornLip', null, { color: '#7A7E5C', rough: 0.45, metal: 0.55 })} />)}
            <Cyl p={[0.06, 0, 0]} r0={0.07} h={0.06} m={tm('hornCap', null, { color: '#9A9A88', rough: 0.35, metal: 0.7 })} rot={[0, 0, PI / 2]} />
            <Box p={[0.53, 0, 0]} s={[0.01, 0.5, 0.012]} m={dark} /><Box p={[0.53, 0, 0]} s={[0.01, 0.012, 0.5]} m={dark} />
          </group>)}
          {/* the steel cradle bolted round the four cells */}
          {[0.62, -0.62].map((y) => <Box key={y} p={[0.2, y, 0]} s={[0.9, 0.06, 1.5]} m={tm('hornLip', null, { color: '#7A7E5C', rough: 0.45, metal: 0.55 })} />)}
        </group>
      </group>
      {/* headlights in their guards */}
      {[0.62, -0.62].map((z) => <Cyl key={z} p={[2.92, 1.55, z]} r0={0.09} h={0.1} m={tm('htLamp', null, { color: '#E8E4D0', rough: 0.2, metal: 0.5, emissive: '#FFE8B0', emi: lights * 3 })} rot={[0, 0, PI / 2]} />)}
    </group>
  );
};

// ---------------------------------------------------------------- Willys MB jeep
export const Jeep: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = 0 }) => {
  const paint = tm('jeepM', odTex('#545838', 'jeep'), { rough: 0.72, metal: 0.25, bump: 0.6 }), dark = tm('htDk', null, { color: '#2E3020', rough: 0.7, metal: 0.3 });
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Box p={[0, 0.78, 0]} s={[3.0, 0.5, 1.32]} m={paint} />
      <Box p={[1.15, 1.0, 0]} s={[0.8, 0.2, 1.0]} m={paint} />
      <Box p={[1.56, 0.86, 0]} s={[0.06, 0.5, 1.0]} m={tm('jeepGrille', ct('jeepGrilleT', 128, 64, (g) => { g.fillStyle = '#52563A'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#151610'; for (let x = 8; x < 120; x += 12) g.fillRect(x, 6, 6, 52); }), { rough: 0.7, bump: 1 })} />
      <Box p={[0.6, 1.3, 0]} s={[0.04, 0.42, 1.3]} r={[0, 0, 0.12]} m={tm('jeepGlass', null, { color: '#3A4450', rough: 0.1, metal: 0.4, transparent: true, opacity: 0.6 })} />
      {[0.4, -0.4].map((z) => <Box key={z} p={[-0.3, 1.12, z]} s={[0.45, 0.12, 0.45]} m={tm('jeepSeat', null, { color: '#4A4232', rough: 0.85 })} />)}
      <mesh position={[0.62, 0.79, 0]} rotation={[-PI / 2, 0, PI / 2]} material={tm('starPlain', starTex(false), { rough: 0.75, alpha: 0.4 })}><planeGeometry args={[0.5, 0.5]} /></mesh>
      {[[1.05, 0.68], [1.05, -0.68], [-1.0, 0.68], [-1.0, -0.68]].map(([x, z], i) => <Tyre key={i} p={[x, 0.36, z]} r={0.36} w={0.2} />)}
      <Tyre p={[-1.56, 0.82, 0]} r={0.34} w={0.2} />
      <Box p={[0, 0.5, 0]} s={[2.6, 0.12, 0.9]} m={dark} />
    </group>
  );
};

// ---------------------------------------------------------------- the compressor trailer and its hose
export const Compressor: React.FC<{ p: V3; yaw?: number; t?: number; on?: boolean; hoseTo?: V3 }> = ({ p, yaw = 0, t = 0, on = false, hoseTo }) => {
  const paint = tm('compM', odTex('#5A5E3C', 'comp'), { rough: 0.6, metal: 0.35, bump: 0.5 }), dark = tm('htDk', null, { color: '#2E3020', rough: 0.7, metal: 0.3 });
  const chug = on ? 0.012 * Math.sin(t * 55) : 0;
  const hose = useMemo(() => { if (!hoseTo) return null; const a = new THREE.Vector3(0.55, 0.7, 0.3), b = new THREE.Vector3(...hoseTo); const c = new THREE.CatmullRomCurve3([a, new THREE.Vector3(a.x + 0.6, 0.08, a.z + 0.4), new THREE.Vector3((a.x + b.x) / 2, 0.05, (a.z + b.z) / 2 + 0.3), new THREE.Vector3(b.x - 0.3, 0.06, b.z), b]); return new THREE.TubeGeometry(c, 60, 0.035, 8, false); }, [hoseTo?.[0], hoseTo?.[1], hoseTo?.[2]]);
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <group position={[0, chug, 0]}>
        <Cyl p={[0, 0.72, 0]} r0={0.26} h={1.3} m={paint} rot={[0, 0, PI / 2]} />
        <Box p={[0.1, 1.08, 0]} s={[0.7, 0.42, 0.46]} m={dark} />
        <Cyl p={[-0.4, 1.1, 0.26]} r0={0.2} h={0.05} m={tm('compFly', null, { color: '#2A2A24', rough: 0.4, metal: 0.7 })} rot={[PI / 2, 0, 0]} />
        <Cyl p={[0.3, 1.45, -0.1]} r0={0.04} h={0.3} m={dark} />
        <Cyl p={[0.5, 0.95, 0.2]} r0={0.06} h={0.05} m={tm('compGauge', null, { color: '#F2EEE0', rough: 0.3 })} rot={[PI / 2, 0, 0]} />
      </group>
      <Box p={[0, 0.42, 0]} s={[1.6, 0.08, 0.6]} m={dark} />
      <Box p={[1.2, 0.42, 0]} s={[0.9, 0.06, 0.06]} m={dark} />
      <Tyre p={[0, 0.3, 0.42]} r={0.3} w={0.14} /><Tyre p={[0, 0.3, -0.42]} r={0.3} w={0.14} />
      {hose && <mesh geometry={hose} material={tm('hoseM', null, { color: '#1A1A18', rough: 0.6 })} castShadow />}
    </group>
  );
};

// ---------------------------------------------------------------- a French roadster bicycle (black frame, mudguards, a basket)
export const Bike: React.FC<{ p: V3; yaw?: number; lean?: number; spin?: number; basket?: boolean }> = ({ p, yaw = 0, lean = 0, spin = 0, basket = false }) => {
  const frame = tm('bikeFrame', null, { color: '#1A1A1C', rough: 0.3, metal: 0.6, env: 1.3 }), chrome = tm('bikeChrome', null, { color: '#C8CCD0', rough: 0.2, metal: 0.9 });
  const tube = (a: V3, b: V3, r = 0.018, m = frame) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = d.length(); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} material={m} castShadow><cylinderGeometry args={[r, r, L, 8]} /></mesh>; };
  const wheel = (x: number) => <group position={[x, 0.34, 0]} rotation={[0, 0, -spin]}>
    <mesh material={tm('bikeTyre', null, { color: '#1A1A18', rough: 0.85 })} castShadow><torusGeometry args={[0.33, 0.018, 8, 36]} /></mesh>
    <mesh material={chrome}><torusGeometry args={[0.31, 0.008, 6, 36]} /></mesh>
    {Array.from({ length: 12 }, (_, k) => <mesh key={k} rotation={[0, 0, (k / 12) * PI * 2]} position={[0, 0, 0]} material={chrome}><boxGeometry args={[0.004, 0.6, 0.004]} /></mesh>)}
    <Cyl p={[0, 0, 0]} r0={0.025} h={0.08} m={chrome} rot={[PI / 2, 0, 0]} />
  </group>;
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <group rotation={[lean, 0, 0]}>
        {wheel(0.52)}{wheel(-0.52)}
        {tube([-0.52, 0.34, 0], [-0.1, 0.36, 0])}{tube([-0.52, 0.34, 0], [-0.18, 0.86, 0])}{tube([-0.1, 0.36, 0], [-0.18, 0.86, 0], 0.02)}
        {tube([-0.1, 0.36, 0], [0.38, 0.86, 0], 0.02)}{tube([-0.18, 0.84, 0], [0.38, 0.86, 0], 0.02)}{tube([0.38, 0.86, 0], [0.52, 0.34, 0])}
        {tube([0.38, 0.86, 0], [0.34, 1.02, 0])}{tube([0.3, 1.02, 0.26], [0.3, 1.02, -0.26], 0.012, chrome)}
        {tube([-0.2, 0.86, 0], [-0.22, 0.95, 0])}
        <mesh position={[-0.24, 0.97, 0]} scale={[1.6, 0.4, 0.9]} material={tm('bikeSaddle', null, { color: '#3A2418', rough: 0.6 })} castShadow><sphereGeometry args={[0.08, 12, 8]} /></mesh>
        {[0.52, -0.52].map((x) => <mesh key={x} position={[x, 0.34, 0]} rotation={[0, 0, x > 0 ? 0.3 : 1.4]} material={frame}><torusGeometry args={[0.36, 0.02, 4, 20, PI * 0.9]} /></mesh>)}
        <Cyl p={[-0.1, 0.36, 0.05]} r0={0.08} h={0.01} m={chrome} rot={[PI / 2, 0, 0]} />
        {basket && <Box p={[0.62, 0.9, 0]} s={[0.28, 0.2, 0.34]} m={tm('bikeBasket', ct('bikeBasketT', 128, 128, (g) => { g.fillStyle = '#8A6A3A'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#5A4020'; g.lineWidth = 3; for (let i = 0; i < 128; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(128, i + 4); g.stroke(); } }), { rough: 0.9, bump: 1.5 })} />}
      </group>
    </group>
  );
};
