// A small 2003 European hatchback (no make: the shape only): an extruded side profile with a bevel, glass, four wheels with
// tyres and five-spoke hubcaps, head and tail lights, a Belgian-style plate (red on white, invented number), a hinged tailgate.
// Facing -z (nose toward -z). Origin at the middle of the wheelbase, on the ground.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from './cues';
import { tm } from './tex3';
import { ct } from './tex2';
import { Box } from './icekit';

const PI = Math.PI;
const L = 4.0, W = 1.72;
const bodyGeo = () => {
  // side profile in (z, y), nose at -L/2
  const s = new THREE.Shape();
  s.moveTo(-2.0, 0.32); s.lineTo(-2.02, 0.62); s.quadraticCurveTo(-1.98, 0.8, -1.6, 0.86); s.lineTo(-0.75, 0.95);
  s.quadraticCurveTo(-0.45, 1.38, -0.1, 1.44); s.lineTo(1.35, 1.44); s.quadraticCurveTo(1.85, 1.42, 1.96, 1.2); s.lineTo(2.0, 0.62); s.quadraticCurveTo(2.0, 0.34, 1.9, 0.32);
  s.lineTo(1.6, 0.32); s.absarc(1.28, 0.32, 0.36, 0, PI, false); s.lineTo(-0.92, 0.32); s.absarc(-1.24, 0.32, 0.36, 0, PI, false); s.lineTo(-2.0, 0.32);
  const g = new THREE.ExtrudeGeometry(s, { depth: W - 0.14, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 4, curveSegments: 24 });
  g.translate(0, 0, -(W - 0.14) / 2); g.rotateY(PI / 2);   // x along the car's width, the profile's x along -z
  return g;
};
const glassGeo = (side: number) => {
  const s = new THREE.Shape();
  s.moveTo(-0.68, 0.98); s.quadraticCurveTo(-0.42, 1.34, -0.1, 1.39); s.lineTo(1.3, 1.39); s.quadraticCurveTo(1.72, 1.37, 1.82, 1.18); s.lineTo(1.86, 0.98); s.closePath();
  const g = new THREE.ShapeGeometry(s, 16); g.rotateY(side > 0 ? PI / 2 : -PI / 2); return g;
};
const plateTex = () => ct('carPlate', 256, 56, (g) => { g.fillStyle = '#FBFBF6'; g.fillRect(0, 0, 256, 56); g.strokeStyle = '#B8202A'; g.lineWidth = 4; g.strokeRect(3, 3, 250, 50); g.fillStyle = '#1E3A9A'; g.fillRect(4, 4, 26, 48); g.fillStyle = '#B8202A'; g.font = '900 34px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText('1-KXP-207', 142, 41); });
const hubTex = () => ct('carHub', 128, 128, (g) => { g.fillStyle = '#B8BCC4'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#2A2C30'; for (let k = 0; k < 5; k++) { g.save(); g.translate(64, 64); g.rotate((k / 5) * PI * 2); g.beginPath(); g.moveTo(10, -38); g.quadraticCurveTo(26, -30, 14, -12); g.lineTo(6, -14); g.closePath(); g.fill(); g.restore(); } g.fillStyle = '#5A5E66'; g.beginPath(); g.arc(64, 64, 10, 0, 7); g.fill(); });

const Wheel: React.FC<{ p: V3; side: number; spin: number }> = ({ p, side, spin }) => (
  <group position={p} rotation={[spin, 0, 0]}>
    <mesh rotation={[0, 0, PI / 2]} material={tm('carTyre', null, { color: '#1A1A1C', rough: 0.85 })} castShadow><cylinderGeometry args={[0.31, 0.31, 0.2, 28]} /></mesh>
    <mesh position={[side * 0.101, 0, 0]} rotation={[0, side * PI / 2, 0]}><circleGeometry args={[0.22, 28]} /><meshStandardMaterial map={hubTex()} roughness={0.3} metalness={0.8} /></mesh>
  </group>
);

export const Car: React.FC<{ p: V3; yaw?: number; col?: string; boot?: number; lights?: number; brake?: number; spin?: number; bags?: number }> = ({ p, yaw = 0, col = '#3A4A5E', boot = 0, lights = 1, brake = 0, spin = 0, bags = 0 }) => {
  const geo = useMemo(bodyGeo, []), gl = useMemo(() => glassGeo(1), []), gr = useMemo(() => glassGeo(-1), []);
  const paint = tm('carPaint' + col, null, { color: col, rough: 0.2, metal: 0.55, env: 1.6 });
  const glass = tm('carGlass', null, { color: '#14181E', rough: 0.05, metal: 0.6, env: 2 });
  const trim = tm('carTrim', null, { color: '#1C1C1E', rough: 0.5 });
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <mesh geometry={geo} material={paint} castShadow receiveShadow />
      <mesh geometry={gl} position={[W / 2 + 0.002, 0, 0]} material={glass} />
      <mesh geometry={gr} position={[-W / 2 - 0.002, 0, 0]} material={glass} />
      {/* windscreen */}
      <mesh position={[0, 1.18, -0.42]} rotation={[-0.95, 0, 0]} material={glass}><planeGeometry args={[W - 0.2, 0.62]} /></mesh>
      {/* B-pillar, door seams, handles, mirrors, bumpers, sills */}
      <Box p={[W / 2 + 0.005, 1.17, 0.55]} s={[0.01, 0.42, 0.08]} m={trim} cast={false} /><Box p={[-W / 2 - 0.005, 1.17, 0.55]} s={[0.01, 0.42, 0.08]} m={trim} cast={false} />
      {[1, -1].map((s) => <group key={s}>
        <Box p={[s * (W / 2 + 0.004), 0.68, 0.55]} s={[0.008, 0.55, 0.01]} m={trim} cast={false} />
        <Box p={[s * (W / 2 + 0.012), 0.88, 0.2]} s={[0.02, 0.03, 0.14]} m={trim} cast={false} />
        <Box p={[s * (W / 2 + 0.1), 1.0, -0.62]} s={[0.14, 0.1, 0.06]} m={paint} />
        <Box p={[s * (W / 2 + 0.01), 0.36, 0.02]} s={[0.04, 0.1, 1.7]} m={trim} cast={false} />
      </group>)}
      <Box p={[0, 0.42, -2.03]} s={[W + 0.04, 0.18, 0.12]} m={trim} /><Box p={[0, 0.42, 2.0]} s={[W + 0.04, 0.18, 0.12]} m={trim} />
      {/* grille, headlights, the plate at the front */}
      <Box p={[0, 0.62, -2.06]} s={[0.7, 0.1, 0.02]} m={trim} cast={false} />
      {[1, -1].map((s) => <mesh key={s} position={[s * 0.6, 0.72, -2.02]}><boxGeometry args={[0.36, 0.13, 0.04]} /><meshStandardMaterial color="#E8F0FF" emissive="#FFF4D8" emissiveIntensity={4 * lights} toneMapped={false} /></mesh>)}
      <mesh position={[0, 0.45, -2.1]} rotation={[0, PI, 0]}><planeGeometry args={[0.52, 0.11]} /><meshStandardMaterial map={plateTex()} roughness={0.4} /></mesh>
      {/* the tailgate on its top hinge, the tail lights, the rear plate */}
      <group position={[0, 1.42, 1.9]} rotation={[-1.25 * boot, 0, 0]}>
        <mesh position={[0, -0.5, 0.12]} rotation={[-0.18, 0, 0]} material={paint} castShadow><boxGeometry args={[W - 0.12, 1.0, 0.05]} /></mesh>
        <mesh position={[0, -0.28, 0.16]} rotation={[-0.18, 0, 0]} material={glass}><planeGeometry args={[W - 0.3, 0.42]} /></mesh>
        <mesh position={[0, -0.86, 0.2]} rotation={[-0.18, 0, 0]}><planeGeometry args={[0.52, 0.11]} /><meshStandardMaterial map={plateTex()} roughness={0.4} /></mesh>
      </group>
      {[1, -1].map((s) => <mesh key={s} position={[s * 0.74, 0.86, 2.01]}><boxGeometry args={[0.16, 0.3, 0.04]} /><meshStandardMaterial color="#C81E1E" emissive="#FF1A1A" emissiveIntensity={(1.2 + 4 * brake) * lights} toneMapped={false} /></mesh>)}
      {/* the boot: dark carpet, and the black bin bags stuffed in */}
      {boot > 0 && <Box p={[0, 0.55, 1.45]} s={[W - 0.2, 0.04, 0.8]} m={tm('carCarpet', null, { color: '#1A1A20', rough: 0.95 })} cast={false} />}
      {Array.from({ length: bags }, (_, k) => <mesh key={k} position={[-0.45 + k * 0.45, 0.82 + (k % 2) * 0.12, 1.4 + (k % 2) * 0.12]} scale={[1, 0.85, 0.9]} rotation={[0.2 * k, k, 0]} material={binBagM()} castShadow><sphereGeometry args={[0.3, 18, 12]} /></mesh>)}
      <Wheel p={[W / 2 - 0.08, 0.31, -1.24]} side={1} spin={spin} /><Wheel p={[-W / 2 + 0.08, 0.31, -1.24]} side={-1} spin={spin} />
      <Wheel p={[W / 2 - 0.08, 0.31, 1.28]} side={1} spin={spin} /><Wheel p={[-W / 2 + 0.08, 0.31, 1.28]} side={-1} spin={spin} />
    </group>
  );
};
// a black polythene bin bag: wrinkled, glossy
const bagTex = () => ct('binBagTex', 256, 256, (g, r) => { g.fillStyle = '#202024'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.08 + r() * 0.14})`; g.lineWidth = 1 + r() * 4; g.beginPath(); const x = r() * 256, y = r() * 256; g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 80, y + (r() - 0.5) * 80, x + (r() - 0.5) * 120, y + (r() - 0.5) * 120); g.stroke(); } });
export const binBagM = () => tm('binBag', bagTex(), { rough: 0.22, metal: 0.1, bump: 1.6, env: 1.5, color: '#3A3A40' });
