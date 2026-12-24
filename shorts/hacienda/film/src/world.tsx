// The places. Desert: a straight road, dunes, mesas, sagebrush, joshua trees, telephone poles that whip past. Canyon: a stepped red wall.
// Strip: an invented 1950s casino front with a half-dead sign. Floor: its empty slot machine row. Field: runway, hangar, record board.
// All invented in the spirit of Las Vegas in 1958; the hotel's name appears in plain lettering only on the plane.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, AIR, CANY, STRIP, FLOOR, FIELD, T, desertY, canyonY, rnd, shotNo, clamp, smooth, lerp, palIdOf } from './cues';
import { tm } from './tex3';
import { ct } from './tex2';
import { Box, Cyl, Glow, Drum, Crate, woodM } from './icekit';
import { Car } from './plane';
import { HiddenFox } from './fox';
const PI = Math.PI;
const sand = () => ct('wSand', 1024, 1024, (g, r) => { g.fillStyle = '#EFE6D6'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 1024, q = 40 + r() * 160, gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, r() < 0.5 ? 'rgba(170,140,100,0.3)' : 'rgba(255,250,236,0.35)'); gr.addColorStop(1, 'rgba(200,180,150,0)'); g.fillStyle = gr; g.fillRect(x - q, y - q, 2 * q, 2 * q); } for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.6 ? '110,80,50' : '255,250,240'},${r() * 0.3})`; const q = 1 + r() * 3; g.fillRect(r() * 1024, r() * 1024, q, q); } for (let i = 0; i < 70; i++) { g.strokeStyle = 'rgba(120,90,60,0.16)'; g.lineWidth = 2; g.beginPath(); let x = r() * 1024, y = r() * 1024; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += 20 + r() * 20; y += (r() - 0.5) * 18; g.lineTo(x, y); } g.stroke(); } });
const grid = (f: (x: number, z: number) => number, xs: number[], zs: number[], col: (x: number, y: number, z: number, c: THREE.Color, i: number) => void, uvk = 0.09, vy = 0) => {
  const P: number[] = [], C: number[] = [], U: number[] = [], I: number[] = [], c = new THREE.Color(), n = xs.length;
  zs.forEach((z, j) => xs.forEach((x, i) => { const y = f(x, z); P.push(x, y, z); U.push(x * uvk, (z - y * vy) * uvk); col(x, y, z, c, i * 31 + j * 17); C.push(c.r, c.g, c.b); }));
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + n; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
};
const span = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const D = new THREE.Color();
const inst = (geo: THREE.BufferGeometry, mat: THREE.Material, list: { p: V3; s: V3; r: number; c: string }[]) => { const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(), c = new THREE.Color(); list.forEach((q, i) => { o.position.set(...q.p); o.scale.set(...q.s); o.rotation.set(0, q.r, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(q.c)); }); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; return m; };
const merge = (parts: THREE.BufferGeometry[]) => { const q = parts.map((g) => (g.index ? g.toNonIndexed() : g)), n = q.reduce((a, g) => a + g.attributes.position.count, 0), P = new Float32Array(n * 3); let o = 0; for (const g of q) { P.set(g.attributes.position.array as Float32Array, o); o += g.attributes.position.count * 3; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
const sageGeo = () => merge(Array.from({ length: 7 }, (_, i) => { const g = new THREE.IcosahedronGeometry(0.34 + rnd(i) * 0.14, 1); const p = g.attributes.position as THREE.BufferAttribute; for (let k = 0; k < p.count; k++) { const q = 0.8 + 0.45 * rnd(Math.round(p.getX(k) * 50) + Math.round(p.getY(k) * 70) * 3 + i); p.setXYZ(k, p.getX(k) * q, p.getY(k) * q * 0.8, p.getZ(k) * q); } g.translate((rnd(i * 3) - 0.5) * 0.7, 0.22 + rnd(i * 5) * 0.2, (rnd(i * 7) - 0.5) * 0.7); return g; }));
const joshuaGeo = () => { const parts: THREE.BufferGeometry[] = []; const limb = (a: V3, b: V3, r: number) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r * 0.8, r, d.length(), 7); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); parts.push(g); };
  const tuft = (c: V3) => { for (let i = 0; i < 16; i++) { const g = new THREE.ConeGeometry(0.05, 0.62, 4); g.translate(0, 0.38, 0); g.rotateX(0.3 + rnd(i * 3) * 1.5); g.rotateY(i * 2.4); g.translate(...c); parts.push(g); } };
  limb([0, 0, 0], [0.1, 1.9, 0], 0.2); limb([0.1, 1.8, 0], [-0.7, 2.9, 0.2], 0.14); limb([0.1, 1.8, 0], [0.8, 2.7, -0.3], 0.14); limb([0.8, 2.7, -0.3], [0.7, 3.6, 0], 0.12); limb([0.1, 1.9, 0], [0.1, 3.3, 0.5], 0.13); limb([-0.7, 2.9, 0.2], [-1.2, 3.5, 0], 0.1); for (const c of [[-1.2, 3.5, 0], [0.7, 3.6, 0], [0.1, 3.3, 0.5], [-0.7, 2.95, 0.2], [0.95, 2.75, -0.35]] as V3[]) tuft(c); return merge(parts); };
const mesaGeo = (seed: number) => { const g = new THREE.CylinderGeometry(1, 1.5, 1, 48, 14, false), p = g.attributes.position as THREE.BufferAttribute; const C: number[] = [], c = new THREE.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), R = Math.hypot(x, z); const e = 1 + 0.16 * Math.sin(a * 3 + seed) + 0.09 * Math.sin(a * 7 + seed * 2) + 0.05 * Math.sin(a * 17), v = y + 0.5, st = v > 0.42 ? 1 / (1.5 - v * 0.5) * 0.98 : 1; const k = R > 0.01 ? e * st : 1; p.setXYZ(i, x * k, y, z * k); const b = Math.floor(v * 9 + 0.25 * Math.sin(a * 5)); c.set(['#C07A4C', '#D29468', '#B4683E', '#DCA878', '#A85E3A'][((b % 5) + 5) % 5]); if (v < 0.36) c.lerp(D.set('#D8B080'), 0.55); C.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; };
const roadTex = () => ct('wRoad', 1024, 512, (g, r) => { g.fillStyle = '#6E6A68'; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,30,32' : '180,174,166'},${r() * 0.28})`; g.fillRect(r() * 1024, r() * 512, 1 + r() * 3, 1 + r() * 3); } for (const y of [150, 362]) { const gr = g.createLinearGradient(0, y - 46, 0, y + 46); gr.addColorStop(0, 'rgba(30,28,30,0)'); gr.addColorStop(0.5, 'rgba(30,28,30,0.3)'); gr.addColorStop(1, 'rgba(30,28,30,0)'); g.fillStyle = gr; g.fillRect(0, y - 46, 1024, 92); } g.fillStyle = '#F2C23A'; g.fillRect(0, 249, 560, 14); g.fillStyle = '#EDE8DC'; g.fillRect(0, 18, 1024, 9); g.fillRect(0, 485, 1024, 9); });
const roadM = (rx: number) => tm('wRoadM' + rx, roadTex(), { rough: 0.9, rep: [rx, 1], bump: 0.4 });
const sandM = () => tm('wSandM', sand(), { rough: 0.97, vc: true, rep: [1, 1], bump: 0.5 });
const plantM = (() => { let m: THREE.MeshStandardMaterial | null = null; return () => (m ??= new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.95, flatShading: true })); })();

export const Desert: React.FC<{ t: number; n: number }> = ({ n }) => {
  const G = useMemo(() => {
    const zs = [...span(-420, -100, 32), ...span(-96, -16, 40), ...span(-13, 13, 6), ...span(16, 96, 30), ...span(110, 240, 10)];
    const g = grid(desertY, span(-260, 760, 340), zs, (x, y, z, c, i) => { const a = Math.abs(z), k = 0.5 + 0.5 * Math.sin(x * 0.05 + z * 0.09); c.set('#E2BE88').lerp(D.set('#CF9C64'), k * 0.6).lerp(D.set('#C2A878'), clamp((a - 30) / 120) * 0.5); if (a < 9) c.lerp(D.set('#D8C09A'), 0.6); c.multiplyScalar(0.93 + rnd(i) * 0.12); });
    const sage: { p: V3; s: V3; r: number; c: string }[] = [], josh: typeof sage = [];
    for (let i = 0; i < 2200; i++) { const x = -160 + rnd(i * 1.3) * 760, side = rnd(i * 2.1) < 0.62 ? -1 : 1, z = side * (6.6 + Math.pow(rnd(i * 3.7), 1.8) * 95); const s = 0.7 + rnd(i * 5) * 0.9; sage.push({ p: [x, desertY(x, z) - 0.05, z], s: [s, s * (0.7 + rnd(i * 7) * 0.4), s], r: i, c: ['#8E9A68', '#7A8A5A', '#A2A070', '#6E8258', '#B0A070'][i % 5] }); }
    for (let i = 0; i < 150; i++) { const x = -160 + rnd(i * 4.3 + 9) * 760, z = -(11 + Math.pow(rnd(i * 6.1 + 2), 1.5) * 80); const s = 0.9 + rnd(i * 8) * 0.7; josh.push({ p: [x, desertY(x, z) - 0.1, z], s: [s, s, s], r: i * 1.7, c: ['#6E7A4A', '#7E8450', '#5E7044'][i % 3] }); }
    const mesas = Array.from({ length: 13 }, (_, i) => ({ x: -260 + i * 84 + rnd(i * 3) * 40, z: -200 - rnd(i * 5) * 130, w: 26 + rnd(i * 7) * 34, h: 26 + rnd(i * 9) * 34, k: i % 4 }));
    return { g, sage: inst(sageGeo(), plantM(), sage), josh: inst(joshuaGeo(), plantM(), josh), mesas, mg: [0, 1, 2, 3].map((k) => mesaGeo(k * 2.3)) };
  }, []);
  const pole = tm('wPole', null, { color: '#7A5A40', rough: 0.95 }), low = [1, 8, 9, 10, 12, 26, 27].includes(n);
  return (
    <group position={AIR}>
      <mesh geometry={G.g} material={sandM()} receiveShadow castShadow />
      <mesh position={[250, 0.02, 0.6]} rotation={[-PI / 2, 0, 0]} material={roadM(86)} receiveShadow><planeGeometry args={[1020, 7.6]} /></mesh>
      <primitive object={G.sage} /><primitive object={G.josh} />
      {G.mesas.map((m, i) => <mesh key={i} geometry={G.mg[m.k]} position={[m.x, m.h / 2 - 4, m.z]} scale={[m.w, m.h, m.w * 0.7]} material={tm('wMesa', null, { rough: 0.95, vc: true })} castShadow />)}
      {low && Array.from({ length: 34 }, (_, i) => { const x = -60 + i * 22; return <group key={i} position={[x, 0, -8.2]}><Cyl p={[0, 3.2, 0]} r0={0.1} r1={0.14} h={6.6} m={pole} seg={8} /><Box p={[0, 5.9, 0]} s={[0.1, 0.12, 1.9]} m={pole} />{[-0.8, 0, 0.8].map((z) => <Cyl key={z} p={[0, 6.05, z]} r0={0.05} h={0.16} m={tm('wIns', null, { color: '#B8D8D0', rough: 0.3 })} seg={8} />)}</group>; })}
      {low && [-0.8, 0.8].map((z) => <mesh key={z} position={[300, 5.75, -8.2 + z]} rotation={[0, 0, PI / 2]} material={tm('wWire', null, { color: '#3A3430' })}><cylinderGeometry args={[0.014, 0.014, 740, 4]} /></mesh>)}
    </group>
  );
};

const strataTex = () => ct('wStrataT', 2048, 2048, (g, r) => { const cs = ['#B85C3C', '#CC7C54', '#A84C36', '#DA9A70', '#9C4634', '#D08A60', '#E4B088', '#B86442']; let y = 0, k = 0; while (y < 2048) { const h = 16 + r() * 74; g.fillStyle = cs[k++ % 8]; g.beginPath(); g.moveTo(0, y - 4); for (let x = 0; x <= 2048; x += 32) g.lineTo(x, y + 5 * Math.sin((x / 2048) * 6.283 * 3 + k) + 3 * Math.sin((x / 2048) * 6.283 * 11 + k * 2)); g.lineTo(2048, y + h + 14); g.lineTo(0, y + h + 14); g.fill(); g.fillStyle = 'rgba(70,24,16,0.28)'; for (let x = 0; x < 2048; x += 8) g.fillRect(x, y + 5 * Math.sin((x / 2048) * 6.283 * 3 + k) + 3 * Math.sin((x / 2048) * 6.283 * 11 + k * 2), 8, 5); y += h; } for (let i = 0; i < 420; i++) { g.strokeStyle = `rgba(80,30,20,${0.12 + r() * 0.2})`; g.lineWidth = 1.5 + r() * 3; let x = r() * 2048, yy = r() * 2048; g.beginPath(); g.moveTo(x, yy); const n = 2 + r() * 5; for (let j = 0; j < n; j++) { x += (r() - 0.5) * 16; yy += 14 + r() * 26; g.lineTo(x, yy); } g.stroke(); } for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '70,30,20' : '255,220,190'},${r() * 0.2})`; g.fillRect(r() * 2048, r() * 2048, 2 + r() * 5, 1 + r() * 3); } });
export const Canyon: React.FC<{ t: number }> = () => {
  const G = useMemo(() => {
    const strata = ['#B4583A', '#C87850', '#A84A34', '#D8946A', '#9A4434', '#CC8258', '#E0A880'];
    const g = grid(canyonY, span(-110, 120, 260), [...span(-170, -40, 26), ...span(-38, 0, 120), ...span(3, 90, 30)], (x, y, z, c, i) => { const b = (y + 46) / 3.4 + 0.5 * Math.sin(x * 0.07), k = Math.floor(b), f = b - k; c.set(strata[((k % 7) + 7) % 7]); if (f > 0.82) c.multiplyScalar(0.8); if (y > 17) c.lerp(D.set('#D8A878'), 0); c.set('#FFFFFF').multiplyScalar(0.92 + rnd(i) * 0.12); }); { const p = g.attributes.position as THREE.BufferAttribute, u = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 46 + 0.02 * Math.sin(p.getZ(i) * 0.4), (p.getY(i) + 48 + 0.5 * Math.sin(p.getX(i) * 0.09)) / 72); }
    const list = Array.from({ length: 260 }, (_, i) => { const x = -100 + rnd(i * 1.7) * 210, z = i % 3 ? -36 - rnd(i * 2.3) * 60 : 2 + rnd(i * 2.9) * 34, s = 0.8 + rnd(i * 5); return { p: [x, canyonY(x, z) - 0.05, z] as V3, s: [s, s, s] as V3, r: i, c: ['#7E8A58', '#96945E', '#6A7C4E'][i % 3] }; });
    return { g, s: inst(sageGeo(), plantM(), list) };
  }, []);
  return <group position={CANY}><mesh geometry={G.g} material={tm('wStrata', strataTex(), { rough: 0.95, vc: true, rep: [1, 1], bump: 0.9 })} castShadow receiveShadow /><primitive object={G.s} /></group>;
};

// ---------------------------------------------------------------- the strip
const stucco = (c: string) => tm('wStuc' + c, ct('wStucT', 512, 512, (g, r) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,70,60' : '255,255,255'},${r() * 0.16})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 1 + r() * 4); } }), { color: c, rough: 0.92, bump: 0.5 });
const letterTex = (ch: string, on: boolean) => ct('wLet' + ch + on, 256, 256, (g) => { g.fillStyle = on ? '#7A1E2A' : '#3A2430'; g.fillRect(0, 0, 256, 256); g.strokeStyle = on ? '#FFD060' : '#5A4450'; g.lineWidth = 10; g.strokeRect(10, 10, 236, 236); g.font = '900 190px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? '#FFF2C0' : '#6A5460'; g.fillText(ch, 128, 140); });
const letterEmi = (ch: string) => ct('wLetE' + ch, 256, 256, (g) => { g.fillStyle = '#200408'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#FFB030'; g.lineWidth = 10; g.strokeRect(10, 10, 236, 236); g.font = '900 190px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFE8A0'; g.fillText(ch, 128, 140); });
const Palm: React.FC<{ p: V3; h: number; t: number; s: number }> = ({ p, h, t, s }) => (
  <group position={p}>{Array.from({ length: 9 }, (_, i) => <Cyl key={i} p={[0.05 * i * Math.sin(s), (i + 0.5) * (h / 9), 0]} r0={0.15 - i * 0.006} r1={0.19 - i * 0.006} h={h / 9 + 0.03} m={tm('wPalmT', null, { color: '#8A6448', rough: 0.95 })} seg={9} />)}
    {Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * 2 * PI + s, d = 0.35 + 0.4 * rnd(i + s * 9); return <group key={'l' + i} position={[0.45 * Math.sin(s), h, 0]} rotation={[0, a, 0]}><group rotation={[0, 0, -d + 0.04 * Math.sin(t * 1.6 + i)]}>{[0, 1, 2, 3].map((k) => <mesh key={k} position={[0.32 + k * 0.5, 0.1 - k * k * 0.075, 0]} rotation={[0.0, 0, -k * 0.27]} material={tm('wLeaf' + (i % 2), null, { color: i % 2 ? '#3E7A4A' : '#4E8E52', rough: 0.8, side: THREE.DoubleSide })} castShadow><planeGeometry args={[0.56, 0.02]} /><primitive attach="geometry" object={leafSeg(k)} /></mesh>)}</group></group>; })}</group>
);
const LS: THREE.BufferGeometry[] = [];
const leafSeg = (k: number) => { if (LS[k]) return LS[k]; const w0 = [0.12, 0.42, 0.4, 0.24][k], w1 = [0.42, 0.4, 0.24, 0.02][k]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.29, -0.09, -w0, -0.29, 0, 0, -0.29, -0.09, w0, 0.29, -0.09, -w1, 0.29, 0, 0, 0.29, -0.09, w1], 3)); g.setIndex([0, 1, 3, 1, 4, 3, 1, 2, 4, 2, 5, 4]); const q = g.toNonIndexed(); q.computeVertexNormals(); LS[k] = q; return q; };
export const Strip: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const c = [cam[0] - STRIP[0], cam[1], cam[2]] as V3, word = 'CASINO', dead = [2, 5], fl = Math.sin(t * 43) * Math.sin(t * 17) > 0.1;
  return (
    <group position={STRIP}>
      <mesh rotation={[-PI / 2, 0, 0]} material={tm('wLot', roadTex(), { color: '#8A7C8C', rough: 0.85, rep: [0.01, 0.01] })} receiveShadow><planeGeometry args={[300, 200]} /></mesh>
      {Array.from({ length: 11 }, (_, i) => <Box key={i} p={[-13 + i * 2.7, 0.012, 7.4]} s={[0.1, 0.01, 4.2]} m={tm('wLine', null, { color: '#D8D0C8', rough: 0.9 })} cast={false} />)}
      {/* the long low building, its canopy and doors */}
      <Box p={[0, 2.1, -5]} s={[24, 4.2, 7]} m={stucco('#E8B8A0')} /><Box p={[0, 4.35, -4.7]} s={[24.6, 0.4, 7.6]} m={stucco('#7A3A44')} />
      {Array.from({ length: 9 }, (_, i) => (i === 4 ? null : <group key={i} position={[-10.4 + i * 2.6, 1.9, -1.48]}><mesh material={tm('wWin' + (i % 3 === 0), null, { color: i % 3 === 0 ? '#FFD890' : '#3A2E48', emissive: i % 3 === 0 ? '#FFB050' : '#000', emi: i % 3 === 0 ? 0.8 : 0, rough: 0.3 })}><planeGeometry args={[1.5, 1.7]} /></mesh><Box p={[0, 0.92, 0.02]} s={[1.75, 0.14, 0.12]} m={stucco('#F4E4D0')} /><Box p={[0, -0.92, 0.02]} s={[1.75, 0.14, 0.12]} m={stucco('#F4E4D0')} /></group>))}
      <Box p={[0.2, 3.3, 0.1]} s={[6.4, 0.35, 3.6]} m={stucco('#F4E4D0')} />{Array.from({ length: 16 }, (_, i) => { const on = (i * 7) % 5 !== 0 && (i * 3) % 7 !== 1; return <mesh key={i} position={[-2.85 + i * 0.41, 3.3, 1.93]} material={tm('wBulb' + on, null, { color: on ? '#FFF0C0' : '#6A5A58', emissive: on ? '#FFC860' : '#000', emi: on ? 2 : 0 })}><sphereGeometry args={[0.07, 10, 8]} /></mesh>; })}
      {[-2.8, 3.2].map((x) => <Cyl key={x} p={[x, 1.55, 1.6]} r0={0.14} h={3.2} m={stucco('#F4E4D0')} />)}
      <mesh position={[0.2, 1.35, -1.47]} material={tm('wDoor', null, { color: '#FFC870', emissive: '#FFA040', emi: 0.55, rough: 0.4 })}><planeGeometry args={[2.6, 2.6]} /></mesh>{[-1.1, 0.2, 1.5].map((x) => <Box key={x} p={[x, 1.35, -1.44]} s={[0.1, 2.7, 0.08]} m={tm('wBr', null, { color: '#8A5A2A', rough: 0.4, metal: 0.4 })} />)}
      {/* the sign: a pylon with six boxes, two of them dead, one flickering */}
      <Box p={[-3.1, 5.2, 0.4]} s={[0.5, 10.4, 0.8]} m={stucco('#5A2A3A')} /><Box p={[-3.1, 10.5, 0.4]} s={[1.9, 0.3, 1.0]} m={stucco('#E8B030')} />
      {word.split('').map((ch, i) => { const on = !dead.includes(i) && (i !== 3 || fl); return <group key={i} position={[-3.1, 9.7 - i * 1.12, 0.92]} rotation={[0, 0, i === 5 ? -0.16 : 0]}><mesh material={tm('wLB' + ch + i + on, letterTex(ch, on), { rough: 0.4, noBump: true, emissive: '#FFFFFF', emi: on ? 1.3 : 0, emiMap: true })} castShadow><boxGeometry args={[1.06, 1.06, 0.3]} /></mesh>{on && <Glow p={[0, 0, 0.3]} s={2.6} col="#FF8A50" o={0.28} cam={[c[0] + 3.1, c[1] - 9.7 + i * 1.12, c[2] - 0.92]} />}</group>; })}
      <Palm p={[-7.2, 0, 1.8]} h={7} t={t} s={1.2} /><Palm p={[5.2, 0, 2.2]} h={6.2} t={t} s={2.6} /><Palm p={[8.6, 0, 0.6]} h={7.6} t={t} s={4} />
      <group position={[3.4, 0, 6.8]} rotation={[0, 1.35, 0]}><Car p={[0, 0, 0]} t={0} col="#C86A5A" /></group>
      {/* a paper blows over the empty car park */}
      <Box p={[-2.4 + (t % 40) * 0.5, 0.25 + 0.2 * Math.abs(Math.sin(t * 3)), 8.4]} s={[0.4, 0.01, 0.3]} r={[t * 3, t * 2, 0.4]} m={tm('wPap', null, { color: '#F0E8D8', side: THREE.DoubleSide })} />
      {[[-14, 2.2], [15, 3], [-19, 1.6], [21, 2.4]].map(([x, h], i) => <Box key={'far' + i} p={[x, h, -30]} s={[7, h * 2, 6]} m={stucco('#6A4A6A')} />)}
    </group>
  );
};
void letterEmi;

// ---------------------------------------------------------------- the floor
const carpet = () => ct('wCarp', 512, 512, (g, r) => { g.fillStyle = '#7A1E2E'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.save(); g.translate(64 + x * 128, 64 + y * 128); g.rotate(PI / 4); g.strokeStyle = '#E0A83A'; g.lineWidth = 7; g.strokeRect(-34, -34, 68, 68); g.fillStyle = '#2E5A6A'; g.fillRect(-18, -18, 36, 36); g.restore(); } for (let i = 0; i < 7000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,220,190'},${r() * 0.14})`; g.fillRect(r() * 512, r() * 512, 2, 2); } });
const paper = () => ct('wPaper', 512, 512, (g) => { for (let x = 0; x < 512; x += 64) { g.fillStyle = (x / 64) % 2 ? '#D89A5A' : '#C8844A'; g.fillRect(x, 0, 64, 512); } g.fillStyle = '#6A3424'; g.fillRect(0, 380, 512, 132); g.fillStyle = '#8A4A30'; for (let x = 10; x < 512; x += 128) g.fillRect(x, 398, 108, 96); g.fillStyle = '#E8B860'; g.fillRect(0, 372, 512, 10); });
const reels = (k: number) => ct('wReel' + k, 256, 128, (g) => { g.fillStyle = '#1A1210'; g.fillRect(0, 0, 256, 128); const S = ['7', '★', '♣', '♦', 'BAR']; for (let i = 0; i < 3; i++) { g.fillStyle = '#FFF8E8'; g.fillRect(12 + i * 80, 12, 72, 104); g.font = '900 ' + (S[(k + i * 2) % 5] === 'BAR' ? 32 : 66) + 'px Inter, "DejaVu Sans"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ['#C8281E', '#E09A20', '#2A7A3A', '#C8281E', '#1E2A6A'][(k + i * 2) % 5]; g.fillText(S[(k + i * 2) % 5], 48 + i * 80, 68); } });
const starT = () => ct('wStarT', 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = '#B8281E'; g.strokeStyle = '#FFF4D0'; g.lineWidth = 14; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, r = i % 2 ? 48 : 112; g.lineTo(128 + r * Math.cos(a), 128 + r * Math.sin(a)); } g.closePath(); g.stroke(); g.fill(); });
export const Slot: React.FC<{ p: V3; k: number; open?: boolean; ry?: number }> = ({ p, k, open = false, ry = 0 }) => {
  const c = ['#C8342A', '#2A7A8A', '#D89A2A', '#5A7A3A'][k % 4], body = tm('wSl' + c, null, { color: c, rough: 0.35 }), cr = tm('plSteel', null, { color: '#C4CCD2', rough: 0.62, metal: 0.2 }), gold = tm('wGold', null, { color: '#E8B848', rough: 0.35, metal: 0.4 }), dk = tm('plDark', null, { color: '#24262C', rough: 0.7 });
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Box p={[0, 0.36, 0]} s={[0.62, 0.72, 0.5]} m={woodM('#5A3424')} /><Box p={[0, 1.08, 0]} s={[0.66, 0.72, 0.5]} m={body} /><Cyl p={[0, 1.44, 0]} r0={0.33} h={0.5} rot={[PI / 2, 0, 0]} m={body} seg={32} />
      <Cyl p={[0, 1.565, 0.02]} r0={0.165} h={0.5} rot={[PI / 2, 0, 0]} m={gold} seg={32} /><mesh position={[0, 1.565, 0.282]} material={tm('wStarM', starT(), { rough: 0.4, noBump: true, alpha: 0.4 })}><planeGeometry args={[0.27, 0.27]} /></mesh>
      {!open && <><mesh position={[0, 1.2, 0.275]} material={tm('wReelM' + k, reels(k), { rough: 0.3, noBump: true, emissive: '#FFF0D0', emi: 0.35, emiMap: true })}><planeGeometry args={[0.52, 0.26]} /></mesh><Box p={[0, 1.2, 0.252]} s={[0.58, 0.32, 0.02]} m={cr} /></>}
      <Box p={[0, 0.82, 0.3]} s={[0.4, 0.08, 0.14]} m={cr} /><Box p={[0, 0.98, 0.255]} s={[0.5, 0.06, 0.02]} m={gold} />
      <Cyl p={[0.38, 1.05, 0]} r0={0.05} h={0.12} rot={[0, 0, PI / 2]} m={cr} /><Cyl p={[0.43, 1.28, 0]} r0={0.02} h={0.46} m={cr} seg={10} /><mesh position={[0.43, 1.54, 0]} material={tm('wKnob', null, { color: '#1E1E22', rough: 0.2 })} castShadow><sphereGeometry args={[0.055, 16, 12]} /></mesh>
      {open && <><Box p={[-0.36, 1.05, 0.44]} s={[0.04, 0.66, 0.4]} m={body} /><Box p={[0, 1.06, 0.27]} s={[0.54, 0.56, 0.02]} m={dk} />{[[-0.14, 1.08, 0.1], [0.1, 0.98, 0.13], [0.02, 1.16, 0.07]].map(([x, y, r0], i) => <mesh key={i} position={[x, y, 0.305]} material={gold}><torusGeometry args={[r0, 0.022, 8, 20]} /></mesh>)}</>}
    </group>
  );
};
export const Floor: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const c = [cam[0] - FLOOR[0], cam[1], cam[2]] as V3;
  return (
    <group position={FLOOR}>
      <mesh rotation={[-PI / 2, 0, 0]} material={tm('wCarpM', carpet(), { rough: 0.97, rep: [5, 5], bump: 0.4 })} receiveShadow><planeGeometry args={[12, 12]} /></mesh>
      <mesh position={[0, 1.8, -2.6]} material={tm('wPaperM', paper(), { rough: 0.85, rep: [5, 1] })} receiveShadow><planeGeometry args={[12, 3.6]} /></mesh>
      <mesh position={[0, 3.6, 0]} rotation={[PI / 2, 0, 0]} material={tm('wCeil', null, { color: '#5A2E28', rough: 0.95 })}><planeGeometry args={[12, 12]} /></mesh>
      {[-3.4, -2.55, -1.7, -0.85, 0, 0.85, 1.7, 2.55, 3.4].map((x, i) => <Slot key={x} p={[x, 0, -1.9]} k={i} />)}
      <Slot p={[1.62, 0, -0.35]} k={0} open ry={-0.35} />
      {/* stools, one knocked over; a sign; the toolbox */}
      {[-2.9, -2.0, -0.3, 0.45].map((x, i) => <group key={x} position={[x, 0, -1.15]}><Cyl p={[0, 0.3, 0]} r0={0.03} h={0.6} m={tm('plSteel', null, { color: '#C4CCD2', rough: 0.62, metal: 0.2 })} /><Cyl p={[0, 0.63, 0]} r0={0.19} h={0.1} m={tm('wStool', null, { color: '#2E6A7A', rough: 0.6 })} /><Cyl p={[0, 0.02, 0]} r0={0.17} h={0.04} m={tm('plSteel', null, { color: '#C4CCD2', rough: 0.62, metal: 0.2 })} />{i < 0 && null}</group>)}
      <Box p={[1.15, 0.14, 0.75]} s={[0.5, 0.24, 0.26]} m={tm('wTool', null, { color: '#B83428', rough: 0.4 })} /><Box p={[1.15, 0.3, 0.75]} s={[0.36, 0.04, 0.05]} m={tm('plDark', null, { color: '#24262C', rough: 0.7 })} />
      {[[-1.0, 0], [1.1, -0.2]].map(([x, z], i) => <group key={i} position={[x, 3.6, z]}><Cyl p={[0, -0.35, 0]} r0={0.012} h={0.7} m={tm('plDark', null, { color: '#24262C', rough: 0.7 })} seg={6} /><Cyl p={[0, -0.78, 0]} r0={0.06} r1={0.3} h={0.22} m={tm('wShade', null, { color: '#2E6A7A', rough: 0.5, side: THREE.DoubleSide })} /><mesh position={[0, -0.86, 0]} material={tm('wBu', null, { color: '#FFF0C8', emissive: '#FFD890', emi: 3 })}><sphereGeometry args={[0.09, 14, 10]} /></mesh><Glow p={[0, -0.9, 0]} s={1.1} col="#FFD080" o={0.4} cam={[c[0] - x, c[1] - 3.6, c[2] - z]} /></group>)}
      {void t}
    </group>
  );
};

// ---------------------------------------------------------------- the airfield
const boardT = (x: number) => ct('wBoard' + x, 1024, 720, (g, r) => { g.fillStyle = '#22483C'; g.fillRect(0, 0, 1024, 720); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(230,240,230,${r() * 0.05})`; g.fillRect(r() * 900, r() * 680, 80 + r() * 260, 10 + r() * 30); } g.fillStyle = '#F4F0E0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 104px Inter'; g.fillText('THE RECORD', 512, 110); g.fillStyle = '#FFD860'; g.font = '900 200px Inter'; g.fillText('50 DAYS', 512, 300); g.strokeStyle = 'rgba(244,240,224,0.7)'; g.lineWidth = 6; g.beginPath(); g.moveTo(80, 432); g.lineTo(944, 432); g.stroke(); for (let i = 0; i < 3; i++) { const X = 250 + i * 262; g.strokeStyle = 'rgba(244,240,224,0.75)'; g.lineWidth = 8; g.strokeRect(X - 84, 482, 168, 168); if (i < x) { g.strokeStyle = '#F0503A'; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(X - 52, 514); g.lineTo(X + 52, 618); g.moveTo(X + 52, 514); g.lineTo(X - 52, 618); g.stroke(); } } });
export const Field: React.FC<{ t: number; cam: V3; paint: number }> = ({ t, cam }) => {
  const n = shotNo(t), c = [cam[0] - FIELD[0], cam[1], cam[2]] as V3, early = n === 6 || n === 7, x = early ? (t > T.three2 + 0.1 ? 3 : t > T.failed ? 2 : t > T.three1 - 0.05 ? 1 : 0) : 0;
  const G = useMemo(() => { const g = grid((a, z) => (Math.abs(z) < 30 ? -0.02 : desertY(a, z) * smooth((Math.abs(z) - 30) / 30)), span(-260, 260, 150), span(-330, 90, 130), (a, y, z, q, i) => { q.set('#DDB884').lerp(D.set('#C89A64'), 0.5 + 0.5 * Math.sin(a * 0.06 + z * 0.08)); q.multiplyScalar(0.93 + rnd(i) * 0.12); void y; }); const sage = Array.from({ length: 320 }, (_, i) => { const a = (rnd(i * 1.3) - 0.5) * 220, z = -24 - Math.pow(rnd(i * 2.7), 1.4) * 90, s = 0.7 + rnd(i * 5) * 0.8; return { p: [a, (z < -30 ? desertY(a, z) * smooth((-z - 30) / 30) : 0) - 0.05, z] as V3, s: [s, s, s] as V3, r: i, c: ['#8E9A68', '#7A8A5A', '#A2A070'][i % 3] }; }); return { g, s: inst(sageGeo(), plantM(), sage), m: [0, 1, 2].map((k) => mesaGeo(k * 1.9 + 1)) }; }, []);
  const wood = woodM('#8A6440'), ws = 0.25 + 0.1 * Math.sin(t * 2.3), what = palIdOf(t) === 'whatif';
  return (
    <group position={FIELD}>
      <mesh geometry={G.g} material={sandM()} receiveShadow />{!what && <primitive object={G.s} />}
      <mesh position={[0, 0.0, 0]} rotation={[-PI / 2, 0, 0]} material={tm('wRunM', runTex(), { rough: 0.9, rep: [18, 1], bump: 0.4 })} receiveShadow><planeGeometry args={[360, 9]} /></mesh>
      {[[-70, -150, 46, 34], [30, -180, 60, 44], [120, -140, 36, 30], [-150, -190, 60, 50]].map(([a, z, w, h], i) => <mesh key={i} geometry={G.m[i % 3]} position={[a, h / 2 - 4, z]} scale={[w, h, w * 0.7]} material={tm('wMesa', null, { rough: 0.95, vc: true })} />)}
      {!what && <>
        {/* the hangar: an arched tin roof, open doors */}
        <group position={[-9.5, 0, -17]}><mesh position={[0, 2.6, 0]} rotation={[PI / 2, 0, 0]} scale={[1, 1, 0.75]} material={tm('wHang', ct('wHangT', 512, 64, (g) => { for (let i = 0; i < 512; i++) { const k = 150 + 60 * Math.sin((i / 512) * 2 * PI * 32); g.fillStyle = `rgb(${k},${k + 6},${k + 10})`; g.fillRect(i, 0, 1, 64); } }), { rough: 0.5, metal: 0.25, side: THREE.DoubleSide })} castShadow><cylinderGeometry args={[6, 6, 11, 48, 1, true, PI / 2, PI]} /></mesh><Box p={[-6, 1.3, 0]} s={[0.12, 2.7, 11]} m={wood} /><Box p={[6, 1.3, 0]} s={[0.12, 2.7, 11]} m={wood} /><Box p={[0, 3.4, -5.4]} s={[12, 6.8, 0.1]} m={tm('wHBack', null, { color: '#4A3A34', rough: 0.95 })} /></group>
        {/* the windsock */}
        <group position={[-3.4, 0, -11]}><Cyl p={[0, 2.6, 0]} r0={0.05} r1={0.07} h={5.2} m={tm('plSteel', null, { color: '#C4CCD2', rough: 0.62, metal: 0.2 })} seg={10} />{[0, 1, 2, 3, 4].map((i) => <Cyl key={i} p={[0.25 + i * 0.36, 5.05 - i * i * 0.03 * (1 + ws), 0]} r0={0.24 - i * 0.03} r1={0.27 - i * 0.03} h={0.37} rot={[0, 0, -PI / 2 - i * 0.06 * (1 + ws)]} m={tm('wSock' + (i % 2), null, { color: i % 2 ? '#F6F0E2' : '#E8602A', rough: 0.9 })} />)}</group>
        <Drum p={[-6.6, 0, -7.2]} col="#3A6A8A" /><Drum p={[-5.9, 0, -7.5]} col="#B8442E" /><Crate p={[-7.6, 0.3, -7.4]} s={[0.7, 0.6, 0.6]} r={0.3} />
      </>}
      {early && <>
        <group position={[-2.55, 0, -0.5]}>{[-1.2, 1.2].map((a) => <Box key={a} p={[a, 1.6, -0.06]} s={[0.14, 3.2, 0.12]} m={wood} />)}<Box p={[0, 2.55, 0]} s={[2.86, 2.06, 0.08]} m={wood} /><mesh position={[0, 2.55, 0.05]} material={tm('wBoardM' + x, boardT(x), { rough: 0.9, noBump: true })} receiveShadow><planeGeometry args={[2.66, 1.87]} /></mesh></group>
        <Drum p={[-3.95, 0, -2.6]} col="#D89A2A" /><Drum p={[-4.6, 0, -2.9]} col="#3A6A8A" />
        {/* the channel's hidden fox: behind the yellow drum by the record board (S6-S7) */}
        <HiddenFox p={[-3.62, 0, -3.1]} cam={c} h={0.95} />
        {/* the engine smokes after the failed tries */}
        {Array.from({ length: 12 }, (_, i) => { const u = (t * 0.45 + i / 12) % 1, k = clamp((t - T.tried + 0.6) / 0.8); return <mesh key={i} position={[lerp(4.6, 3.4, u) + 0.3 * Math.sin(i * 3 + t), 1.6 + u * 3.4, -7.6 + 0.3 * Math.cos(i * 5)]} material={tm('wSmoke' + Math.round((1 - u) * 5), null, { color: '#5A5654', transparent: true, opacity: 0.09 * Math.round((1 - u) * 5), rough: 1 })} scale={(0.18 + u * 0.75) * k}><icosahedronGeometry args={[1, 2]} /></mesh>; })}
      </>}
    </group>
  );
};
const runTex = () => ct('wRunT', 1024, 512, (g, r) => { g.fillStyle = '#7A7674'; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '36,34,36' : '190,184,176'},${r() * 0.25})`; g.fillRect(r() * 1024, r() * 512, 1 + r() * 3, 1 + r() * 3); } g.strokeStyle = 'rgba(40,38,40,0.4)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); let x = r() * 1024, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += 20 + r() * 30; y += (r() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); } g.fillStyle = '#F2EEE2'; g.fillRect(0, 246, 600, 20); g.fillRect(0, 16, 1024, 10); g.fillRect(0, 486, 1024, 10); });
