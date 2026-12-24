// The island harbour, dressed four ways: whole (S1, S2, S4-S7), wrecked by night (S13-S14), wrecked by day (S15-S20), and the
// evening of the last crossing (S22-S23). A concrete quay and pier, tiled wooden houses under a cedar hill, two small car ferries.
// Everything is invented in the spirit of Oshima's harbour; no real building or company is shown. No people in the wreckage.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, HARBOR, PIER, HOUSE, QUAY_Y, landY, pathX, rnd, shotNo, clamp, smooth, seaY } from './cues';
import { tm } from './tex3';
import { ct } from './tex2';
import { Box, Cyl, woodM } from './icekit';
import { Gulls } from './lookworld';
import { loft } from './sea';
import { HiddenFox } from './fox';

const PI = Math.PI;
export const wrecked = (t: number) => shotNo(t) >= 13;
const conc = (wet: boolean, rx: number, ry: number) => tm('hbConc' + wet, ct('hbConcT' + wet, 1024, 1024, (g, r) => {
  g.fillStyle = wet ? '#8A8478' : '#AEB0AC'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 160; i++) { const x = r() * 1024, y = r() * 1024, q = 30 + r() * 140; const gr = g.createRadialGradient(x, y, 0, x, y, q); const d = r() < 0.6; gr.addColorStop(0, d ? (wet ? 'rgba(74,58,42,0.42)' : 'rgba(80,84,88,0.22)') : 'rgba(220,222,214,0.2)'); gr.addColorStop(1, 'rgba(120,120,120,0)'); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '50,50,50' : '240,240,235'},${r() * 0.16})`; g.fillRect(r() * 1024, r() * 1024, 1 + r() * 3, 1 + r() * 3); }
  g.strokeStyle = 'rgba(50,50,50,0.4)'; g.lineWidth = 4; for (let i = 0; i <= 1024; i += 256) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
}), { rough: 0.85, bump: 0.5, rep: [rx, ry] });
const tileTex = (c: string) => ct('hbTile' + c, 512, 512, (g, r) => { g.fillStyle = c; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 32) for (let x = 0; x < 512; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, 'rgba(0,0,0,0.38)'); gr.addColorStop(0.4, `rgba(255,255,255,${0.1 + r() * 0.16})`); gr.addColorStop(1, 'rgba(0,0,0,0.3)'); g.fillStyle = gr; g.fillRect(x, y, 32, 32); g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(x, y + 28, 32, 4); } });
const wallTex = (c: string, s: string) => ct('hbWall' + c + s, 512, 512, (g, r) => { g.fillStyle = c; g.fillRect(0, 0, 512, 512); g.fillStyle = s; g.fillRect(0, 270, 512, 242); for (let x = 0; x < 512; x += 26) { g.fillStyle = 'rgba(20,10,0,0.4)'; g.fillRect(x, 270, 3, 242); g.fillStyle = `rgba(255,230,200,${r() * 0.12})`; g.fillRect(x + 3, 270, 23, 242); } g.fillStyle = '#4A3424'; g.fillRect(0, 262, 512, 12); g.fillRect(0, 0, 512, 10); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(60,50,40,${r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 2 + r() * 14); } });
const winTex = (lit: number) => ct('hbWin' + lit, 256, 192, (g) => { const gr = g.createLinearGradient(0, 0, 256, 192); gr.addColorStop(0, lit ? '#FFE0A0' : '#6E8CA0'); gr.addColorStop(0.5, lit ? '#FFC870' : '#B8CCD6'); gr.addColorStop(1, lit ? '#F0A850' : '#4E6A7E'); g.fillStyle = gr; g.fillRect(0, 0, 256, 192); g.strokeStyle = '#E4E2DA'; g.lineWidth = 12; g.strokeRect(6, 6, 244, 180); g.lineWidth = 8; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 192); g.stroke(); });
const roofGeo = (w: number, d: number, h: number) => { // a gabled roof, ridge along x, with deep eaves
  const o = 0.55, x = w / 2 + o, z = d / 2 + o, k = 0.12; const P = [-x, 0, z, x, 0, z, x, h, 0, -x, h, 0, x, 0, -z, -x, 0, -z]; const uv = [0, 0, w, 0, w, 3, 0, 3, w, 0, 0, 0].map((v) => v / 2.2);
  const g = new THREE.BufferGeometry(); const top = [0, 1, 2, 0, 2, 3, 4, 5, 3, 4, 3, 2]; const bot = top.map((i) => i + 6).reverse();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...P, ...P.map((v, i) => (i % 3 === 1 ? v - k : v))], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([...uv, ...uv], 2)); g.setIndex([...top, ...bot, 0, 6, 7, 0, 7, 1, 4, 10, 11, 4, 11, 5]); const q = g.toNonIndexed(); q.computeVertexNormals(); return q;
};
const gableGeo = (d: number, h: number) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, d / 2, 0, 0, -d / 2, 0, h, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0.6, 1, 0.6, 0.5, 1], 2)); g.setIndex([0, 1, 2]); g.computeVertexNormals(); return g; };
const HC = [['#EDE6D6', '#6A4A30'], ['#E4DCCB', '#7A5638'], ['#D8DAD4', '#5A4638'], ['#F0E4CC', '#8A5E3A']], RC = ['#3E5470', '#5A5E66', '#7A4438', '#44605A'];
export const House: React.FC<{ p: V3; w?: number; d?: number; h?: number; yaw?: number; seed: number; two?: boolean; tilt?: V3 }> = ({ p, w = 5, d = 4, h = 2.7, yaw = 0, seed, two = false, tilt = [0, 0, 0] }) => {
  const [wc, sc] = HC[seed % 4], H = two ? h * 1.75 : h;
  const g = useMemo(() => ({ r: roofGeo(w, d, 1.35), g: gableGeo(d, 1.2), l: roofGeo(w * 0.7, 1.3, 0.4) }), [w, d]);
  const wall = tm('hbWallM' + wc, wallTex(wc, sc), { rough: 0.85, bump: 0.5 }), roof = tm('hbRoof' + RC[seed % 4], tileTex(RC[seed % 4]), { rough: 0.45, bump: 1.2, side: THREE.DoubleSide });
  const wn = tm('hbWinM', winTex(0), { rough: 0.35, noBump: true }), frame = woodM('#4A3424');
  return (
    <group position={p} rotation={[tilt[0], yaw + tilt[1], tilt[2]]}>
      <Box p={[0, 0.12, 0]} s={[w + 0.3, 0.24, d + 0.3]} m={conc(false, 1, 1)} />
      <mesh position={[0, 0.2 + H / 2, 0]} material={wall} castShadow receiveShadow><boxGeometry args={[w, H, d]} /></mesh>
      <mesh geometry={g.r} position={[0, 0.2 + H, 0]} material={roof} castShadow receiveShadow />
      {[1, -1].map((q) => <mesh key={q} geometry={g.g} position={[q * (w / 2 - 0.01), 0.2 + H, 0]} material={tm('hbGab' + wc, null, { color: wc, rough: 0.9, side: THREE.DoubleSide })} />)}
      <Box p={[0, 0.2 + H + 1.38, 0]} s={[w + 1.2, 0.16, 0.26]} m={roof} />
      {/* the front (toward the sea, -z): sliding doors, a porch roof, windows */}
      <mesh position={[-w * 0.18, 1.25, -d / 2 - 0.03]} rotation={[0, PI, 0]} material={wn}><planeGeometry args={[1.7, 1.95]} /></mesh>
      <mesh geometry={g.l} position={[-w * 0.18, 2.35, -d / 2 - 0.35]} material={roof} castShadow />
      <mesh position={[w * 0.28, 1.5, -d / 2 - 0.03]} rotation={[0, PI, 0]} material={wn}><planeGeometry args={[1.2, 0.9]} /></mesh>
      {two && [-0.25, 0.25].map((q) => <mesh key={q} position={[q * w, 0.2 + H * 0.76, -d / 2 - 0.03]} rotation={[0, PI, 0]} material={wn}><planeGeometry args={[1.3, 1.0]} /></mesh>)}
      {[1, -1].map((q) => <mesh key={'s' + q} position={[q * (w / 2 + 0.02), 1.55, 0.2]} rotation={[0, (q * PI) / 2, 0]} material={wn}><planeGeometry args={[1.1, 0.9]} /></mesh>)}
      {[-w * 0.18 - 1.0, -w * 0.18 + 1.0].map((x) => <Box key={x} p={[x, 1.2, -d / 2 - 0.85]} s={[0.09, 2.1, 0.09]} m={frame} />)}
      <Box p={[w * 0.4, 0.55, -d / 2 - 0.3]} s={[0.7, 0.55, 0.3]} m={tm('hbAC', null, { color: '#E8E8E2', rough: 0.5 })} />
    </group>
  );
};

// ---------------------------------------------------------------- the ferry
const FB = { L: 15, b: (u: number) => (u > 0 ? 2.3 * Math.pow(Math.max(0, 1 - Math.pow(u, 3)), 0.5) : 2.3 - 0.15 * u * u), d: (u: number) => 1.1 * Math.pow(Math.max(0.05, 1 - Math.pow(Math.max(0, u), 3)), 0.6), top: (u: number) => 1.7 + (u > 0 ? 0.9 * u * u : 0), dw: (u: number) => (u > 0 ? 2.45 * Math.pow(Math.max(0, 1 - Math.pow(u, 3.4)), 0.45) : 2.45 - 0.15 * u * u) };
const ferTex = (rust: boolean) => ct('hbFer' + rust, 1024, 256, (g, r) => { g.fillStyle = '#F0F2EE'; g.fillRect(0, 0, 1024, 256); for (const f of [0, 1]) { const y = (v: number, h: number) => (f ? 256 - v - h : v); g.fillStyle = '#1F8A6A'; g.fillRect(0, y(0, 24), 1024, 24); g.fillRect(0, y(30, 5), 1024, 5); g.fillStyle = '#8E3428'; g.fillRect(0, y(50, 78), 1024, 78); } if (rust) for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 256; const gr = g.createLinearGradient(x, y, x, y + 50); gr.addColorStop(0, `rgba(120,66,30,${0.2 + r() * 0.4})`); gr.addColorStop(1, 'rgba(120,66,30,0)'); g.fillStyle = gr; g.fillRect(x, y, 3 + r() * 16, 50); } for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(60,60,60,${r() * 0.1})`; g.fillRect(r() * 1024, r() * 256, 3 + r() * 30, 1); } });
export const Ferry: React.FC<{ p: V3; r?: V3; broken?: boolean }> = ({ p, r = [0, 0, 0], broken = false }) => {
  const hull = useMemo(() => loft(FB, 50), []); const deck = useMemo(() => { const s = new THREE.Shape(); const N = 30; for (let i = 0; i <= N; i++) { const u = -1 + (2 * i) / N; const x = (u * FB.L) / 2, z = FB.dw(u) * 0.99; if (i) s.lineTo(x, z); else s.moveTo(x, z); } for (let i = N; i >= 0; i--) { const u = -1 + (2 * i) / N; s.lineTo((u * FB.L) / 2, -FB.dw(u) * 0.99); } const g = new THREE.ShapeGeometry(s); g.rotateX(PI / 2); g.scale(1, 1, 1); return g; }, []);
  const m = tm('hbFerM' + broken, ferTex(broken), { rough: 0.45, bump: 0.2 }), white = tm('hbFerW' + broken, null, { color: broken ? '#D8D4C8' : '#F2F4F0', rough: 0.5 }), dk = tm('hbFerD', null, { color: '#4A7A6C', rough: 0.8, side: THREE.DoubleSide }), gl = tm('hbFerG' + broken, null, { color: broken ? '#1E2A32' : '#48687C', rough: 0.4 }), grn = tm('hbFerGr', null, { color: '#1F8A6A', rough: 0.5 });
  return (
    <group position={p} rotation={r}>
      <mesh geometry={hull} material={m} castShadow receiveShadow /><mesh geometry={deck} material={dk} position={[0, 1.5, 0]} receiveShadow />
      <Box p={[-0.8, 2.6, 0]} s={[8.6, 2.0, 3.7]} m={white} /><Box p={[-0.8, 3.66, 0]} s={[9.0, 0.12, 4.1]} m={grn} />
      {Array.from({ length: 8 }, (_, i) => [1, -1].map((q) => <Box key={i + '_' + q} p={[-4.4 + i * 1.03, 2.75, q * 1.86]} s={[0.72, 0.7, 0.05]} m={gl} />))}
      <Box p={[2.0, 4.6, 0]} s={[2.4, 1.7, 3.0]} m={white} /><Box p={[2.0, 5.5, 0]} s={[2.8, 0.1, 3.4]} m={grn} /><Box p={[3.22, 4.85, 0]} s={[0.05, 0.75, 2.6]} m={gl} />{[1, -1].map((q) => <Box key={q} p={[2.1, 4.85, q * 1.51]} s={[1.7, 0.75, 0.05]} m={gl} />)}
      <Cyl p={[-3.2, 4.5, 0]} r0={0.45} r1={0.52} h={1.6} m={grn} /><Cyl p={[-3.2, 5.25, 0]} r0={0.47} h={0.3} m={tm('hbBlk', null, { color: '#24282A', rough: 0.8 })} />
      <Cyl p={[1.6, 6.3, 0]} r0={0.05} h={1.6} m={white} />
      {Array.from({ length: 15 }, (_, i) => [1, -1].map((q) => { const u = -0.9 + (i / 14) * 1.7; return <Cyl key={'r' + i + q} p={[(u * FB.L) / 2, FB.top(u) + 0.35, q * FB.dw(u) * 0.95]} r0={0.025} h={0.8} m={white} seg={6} />; }))}
      {[1, -1].map((q) => <Box key={'rr' + q} p={[-1.2, 2.45, q * 2.3]} s={[10.8, 0.05, 0.05]} m={white} />)}
      {!broken && [[-2, 1.95], [0.6, 1.95], [-2, -1.95], [0.6, -1.95]].map(([x, z], i) => <mesh key={'lr' + i} position={[x, 2.05, z]} material={tm('capRing', null, { color: '#F0562E', rough: 0.5 })}><torusGeometry args={[0.25, 0.08, 8, 20]} /></mesh>)}
    </group>
  );
};

// ---------------------------------------------------------------- the hill
const landGeo = (mud: boolean) => {
  const nx = 90, nz = 110, X = 130, Z = 150, P: number[] = [], C: number[] = [], I: number[] = [], c = new THREE.Color(), d = new THREE.Color();
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const a = (i / nx) * 2 - 1, x = Math.sign(a) * Math.pow(Math.abs(a), 1.7) * (X / 2), z = 7.45 + Math.pow(j / nz, 1.8) * Z, y = landY(x, z);
    P.push(x, y, z);
    const n = rnd(i * 3.1 + j * 7.7), k = 0.5 + 0.5 * Math.sin(x * 0.4 + z * 0.3) * Math.sin(z * 0.23 - x * 0.17);
    if (z < 14) c.set(mud ? '#7A6650' : '#A8A294'); else c.set('#6E7E48').lerp(d.set('#8A8450'), k).lerp(d.set('#4E6A3C'), clamp((z - 30) / 50) * 0.8);
    if (mud && z >= 14) c.lerp(d.set('#7A6650'), 1 - smooth((z - 15) / 9));
    const pd = Math.abs(x - pathX(z)); if (pd < 1.7 && z > 8) c.lerp(d.set(mud ? '#8E7A62' : '#C8BEA6'), 1 - smooth((pd - 0.9) / 0.8));
    c.multiplyScalar(0.9 + n * 0.18); C.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
};
// cedars: three stacked skirts, instanced
const cedarGeo = () => { const parts: THREE.BufferGeometry[] = []; for (let k = 0; k < 4; k++) { const g = new THREE.ConeGeometry(1.15 - k * 0.24, 1.9 - k * 0.2, 9, 1, true); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const a = Math.atan2(p.getZ(i), p.getX(i)); const q = 1 + 0.16 * Math.sin(a * 5 + k * 2); p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); p.setY(i, p.getY(i) + 0.12 * Math.sin(a * 5 + k)); } g.translate(0, 1.5 + k * 0.95, 0); parts.push(g.toNonIndexed()); }
  const n = parts.reduce((a, g) => a + g.attributes.position.count, 0), P = new Float32Array(n * 3); let o = 0; for (const g of parts) { P.set(g.attributes.position.array as Float32Array, o); o += g.attributes.position.count * 3; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
const Forest: React.FC<{ low: number }> = ({ low }) => {
  const im = useMemo(() => {
    const spots: [number, number][] = []; for (let i = 0; i < 1500 && spots.length < 520; i++) { const x = (rnd(i * 1.7) - 0.5) * 120, z = low + Math.pow(rnd(i * 2.9), 0.9) * 105; if (Math.abs(x - pathX(z)) < 3.4 + (z < 45 ? 2.6 : 0)) continue; if (HOUSES.some((h) => Math.hypot(h[0] - x, h[1] - z) < 6)) continue; spots.push([x, z]); }
    const m = new THREE.InstancedMesh(cedarGeo(), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.95, side: THREE.DoubleSide }), spots.length), o = new THREE.Object3D(), c = new THREE.Color();
    spots.forEach(([x, z], i) => { const s = 1.1 + rnd(i * 5.1) * 1.3; o.position.set(x, landY(x, z) - 0.3, z); o.rotation.set(0, rnd(i) * 6, 0); o.scale.set(s, s * (1 + rnd(i * 3) * 0.4), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(['#355A3A', '#2C4E34', '#41683E', '#4A6A3A'][i % 4]).multiplyScalar(0.8 + rnd(i * 7) * 0.4)); });
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; return m;
  }, [low]);
  return <primitive object={im} />;
};
// low houses (z under 22: gone after the wave) and the ones up the slope
const HOUSES: [number, number, number, boolean][] = [[HOUSE.x, HOUSE.z, 0, false], [6.6, 11.5, 1, true], [12.6, 11.2, 2, false], [-11.4, 11.4, 3, true], [-17.8, 11.6, 1, false], [19, 12, 0, true], [8.2, 18.4, 3, false], [-8.6, 18.6, 2, false], [-15.6, 19.2, 0, true], [15.4, 19, 1, false], [-7.8, 27, 1, false], [8.8, 28, 0, true], [-15, 31, 3, false], [16, 32, 2, false], [-9.5, 40, 0, false], [10.5, 41, 3, false]];
const Pole: React.FC<{ p: V3; tilt?: number }> = ({ p, tilt = 0 }) => <group position={p} rotation={[tilt * 0.6, 0, tilt]}><Cyl p={[0, 3.6, 0]} r0={0.11} r1={0.15} h={7.2} m={tm('hbPole', null, { color: '#9A9890', rough: 0.9 })} seg={10} />{[6.3, 6.9].map((y) => <Box key={y} p={[0, y, 0]} s={[1.7, 0.1, 0.1]} m={woodM('#5A4634')} />)}<Cyl p={[0.32, 5.5, 0]} r0={0.2} h={0.6} m={tm('hbTr', null, { color: '#8A9094', rough: 0.5, metal: 0.4 })} seg={12} /></group>;
const Wire: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => { const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 11 }, (_, i) => { const u = i / 10; return new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 0.9 * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u); })), 20, 0.016, 4, false), []); return <mesh geometry={g} material={tm('hbWire', null, { color: '#26282A', rough: 0.7 })} />; };

// debris: planks, roof tiles, a few household things; seeded, kept off the lane where people stand
const Debris: React.FC<{ keep: (x: number, z: number) => boolean }> = ({ keep }) => {
  const items = useMemo(() => Array.from({ length: 150 }, (_, i) => { const x = (rnd(i * 1.3) - 0.5) * 34, z = 0.8 + rnd(i * 2.1) * 19; return { x, z, i }; }).filter((q) => keep(q.x, q.z)), []);
  return <group>{items.map(({ x, z, i }) => { const y = landY(x, z), k = i % 6; const col = ['#8A6A48', '#6A5038', '#A88A64', '#5A4A3C'][i % 4];
    if (k < 4) return <Box key={i} p={[x, y + 0.08 + rnd(i) * 0.22, z]} s={[1.2 + rnd(i * 3) * 2.2, 0.07, 0.16 + rnd(i * 5) * 0.12]} r={[rnd(i * 7) * 0.3, rnd(i * 9) * 6, (rnd(i * 11) - 0.5) * 0.5]} m={woodM(col)} />;
    if (k === 4) return <Box key={i} p={[x, y + 0.1, z]} s={[0.9 + rnd(i) * 0.9, 0.06, 0.8]} r={[(rnd(i * 3) - 0.5) * 0.6, rnd(i * 5) * 6, (rnd(i * 7) - 0.5) * 0.6]} m={tm('hbRoof' + RC[i % 3], tileTex(RC[i % 3]), { rough: 0.6, bump: 1.2 })} />;
    return <Box key={i} p={[x, y + 0.16, z]} s={[0.5, 0.36, 0.5]} r={[0.2, rnd(i) * 6, 0.24]} m={tm('hbCr' + (i % 2), null, { color: i % 2 ? '#2E6AA8' : '#C84A32', rough: 0.6 })} />; })}</group>;
};
const NETM = () => tm('hbNet', null, { color: '#2E7A72', rough: 0.95 });

export const Harbor: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const w = wrecked(t), n = shotNo(t), clean = n >= 18;   // the quay is swept clear by the time the boat is working
  const land = useMemo(() => [landGeo(false), landGeo(true)], []);
  const fy = (x: number, z: number) => seaY(HARBOR[0] + x, z, t) * 0.7;
  
  return (
    <group position={HARBOR}>
      <mesh geometry={land[w ? 1 : 0]} material={tm('hbLand', null, { rough: 0.98, vc: true })} receiveShadow />
      {/* the quay, its kerb, the pier on piles */}
      <Box p={[0, QUAY_Y - 2, 3.75]} s={[130, 4, 7.5]} m={conc(w, 22, 1.4)} />
      <Box p={[-28.6, QUAY_Y + 0.09, 0.22]} s={[57, 0.2, 0.4]} m={tm('hbKerb', null, { color: '#E0B83A', rough: 0.8 })} />
      <Box p={[35, QUAY_Y + 0.09, 0.22]} s={[57, 0.2, 0.4]} m={tm('hbKerb', null, { color: '#E0B83A', rough: 0.8 })} />
      <Box p={[PIER.x, QUAY_Y - 0.25, PIER.z1 / 2]} s={[PIER.w, 0.5, -PIER.z1]} m={conc(w, 1, 4)} />
      {[-2, -5, -8, -11, -12.6].map((z) => [-0.85, 0.85].map((x) => <Cyl key={z + '_' + x} p={[PIER.x + x, -0.8, z]} r0={0.17} h={3.4} m={conc(true, 1, 1)} seg={12} />))}
      {[-3, -7, -11].map((z) => <Cyl key={'bo' + z} p={[PIER.x - 0.85, QUAY_Y + 0.16, z]} r0={0.1} r1={0.13} h={0.34} m={tm('hbBol', null, { color: '#2E3236', rough: 0.5, metal: 0.5 })} seg={12} />)}
      {[-3.5, -6.5, -9.5].map((z) => <mesh key={'ty' + z} position={[PIER.x - PIER.w / 2 - 0.08, 0.75, z]} rotation={[0, PI / 2, 0]} material={tm('capRub', null, { color: '#22221F', rough: 0.9 })}><torusGeometry args={[0.24, 0.1, 8, 18]} /></mesh>)}
      <Forest low={w ? 24 : 22} />
      {HOUSES.map(([x, z, sd, two], i) => (w && z < 24 ? null : <House key={i} p={[x, landY(x, z) - 0.15, z]} seed={sd} two={two} w={two ? 5.4 : 5} yaw={(rnd(i * 4) - 0.5) * 0.24} />))}
      {!w && <>
        <Ferry p={[-10, fy(-10, -7), -7.4]} r={[0, PI / 2, 0]} /><Ferry p={[12.5, fy(12, -7), -8.4]} r={[0, PI / 2, 0]} />
        {[[-2.6, 7.9], [9.6, 7.9], [-14.6, 7.9], [21, 7.9]].map(([x, z], i) => <Pole key={i} p={[x, QUAY_Y, z]} />)}
        <Wire a={[-14.6, QUAY_Y + 6.9, 7.9]} b={[-2.6, QUAY_Y + 6.9, 7.9]} /><Wire a={[-2.6, QUAY_Y + 6.9, 7.9]} b={[9.6, QUAY_Y + 6.9, 7.9]} /><Wire a={[9.6, QUAY_Y + 6.9, 7.9]} b={[21, QUAY_Y + 6.9, 7.9]} /><Wire a={[-2.6, QUAY_Y + 6.3, 7.9]} b={[9.6, QUAY_Y + 6.3, 7.9]} />
        {/* nets, floats, fish crates, a drying rack */}
        {[[-4.6, 1.5], [-5.4, 1.9], [6.8, 1.8], [7.6, 1.4]].map(([x, z], i) => <mesh key={'n' + i} position={[x, QUAY_Y + 0.12, z]} scale={[0.9, 0.34, 0.6]} rotation={[0, i, 0]} material={NETM()} castShadow><sphereGeometry args={[1, 18, 10]} /></mesh>)}
        {Array.from({ length: 12 }, (_, i) => <mesh key={'f' + i} position={[(i < 6 ? -5 : 7.2) + (rnd(i) - 0.5) * 1.8, QUAY_Y + 0.42, 1.7 + (rnd(i * 3) - 0.5) * 0.8]} material={tm('hbFl' + (i % 2), null, { color: i % 2 ? '#F08A2A' : '#F2E8D0', rough: 0.5 })} castShadow><sphereGeometry args={[0.13, 12, 10]} /></mesh>)}
        {[[-7.4, 2, 0], [-7.4, 2, 1], [-8.1, 2.1, 0], [9, 2.6, 0], [9, 2.6, 1], [9.8, 2.5, 0]].map(([x, z, k], i) => <Box key={'c' + i} p={[x, QUAY_Y + 0.17 + k * 0.33, z]} s={[0.62, 0.3, 0.44]} r={[0, i * 0.12, 0]} m={tm('hbCr' + (i % 2), null, { color: i % 2 ? '#2E6AA8' : '#C84A32', rough: 0.6 })} />)}
        {n === 2 && <Gulls t={t} cam={[cam[0] - HARBOR[0], cam[1], cam[2]]} list={[[-4, 9, -6, 0], [3, 11, -2, 1.7], [7, 8, -9, 3.1], [-1, 12, 4, 4.4]]} />}
      </>}
      {w && <>
        {/* the ferries: one thrown on her side against the quay, one sunk by the stern past the pier */}
        <group position={[-9.4, 0.6, -9.2]} rotation={[0, PI / 2 + 0.16, 0]}><group rotation={[-0.62, 0, 0.05]}><Ferry p={[0, 0, 0]} broken /></group></group>
        <group position={[-17, -0.9, -19]} rotation={[0, 2.5, 0]}><group rotation={[0.3, 0, 0.3]}><Ferry p={[0, 0, 0]} broken /></group></group>
        <group position={[12.8, -0.6, -7]} rotation={[0, PI / 2 - 0.3, 0]}><group rotation={[0.42, 0, 0.2]}><Ferry p={[0, 0, 0]} broken /></group></group>
        {/* his house: the slab, the stumps of the posts, the doorstep */}
        <group position={[HOUSE.x, landY(HOUSE.x, HOUSE.z) - 0.05, HOUSE.z]}>
          <Box p={[0, 0.14, 0]} s={[5.3, 0.36, 4.3]} m={conc(true, 1, 1)} />
          {[[-2.4, -1.9, 0.7], [-0.8, -1.9, 0.35], [2.4, -1.9, 1.1], [-2.4, 1.9, 1.5], [2.4, 1.9, 0.5], [0.6, 1.9, 0.9]].map(([x, z, h], i) => <Box key={i} p={[x, 0.3 + h / 2, z]} s={[0.14, h, 0.14]} r={[0.06 * i, 0, 0.1 - 0.05 * i]} m={woodM('#6A5038')} />)}
          <Box p={[-0.9, 0.12, -2.5]} s={[1.4, 0.24, 0.6]} m={conc(true, 1, 1)} />
          <Box p={[1.1, 0.42, 0.5]} s={[2.6, 0.1, 0.18]} r={[0.05, 0.5, 0.08]} m={woodM('#8A6A48')} /><Box p={[-1.2, 0.4, 0.9]} s={[1.8, 0.1, 0.18]} r={[0, -0.8, 0.05]} m={woodM('#5A4634')} />
          <mesh position={[0.3, 0.36, -0.9]} rotation={[-PI / 2, 0, 0.3]} material={tm('hbTat', null, { color: '#B8B078', rough: 0.95 })} receiveShadow><planeGeometry args={[1.7, 0.85]} /></mesh>
          <Cyl p={[-1.7, 0.42, -0.6]} r0={0.14} r1={0.11} h={0.2} m={tm('hbPot', null, { color: '#3A6AA8', rough: 0.3 })} />
        </group>
        <Pole p={[9.6, QUAY_Y - 0.2, 7.9]} tilt={0.34} /><Pole p={[-14.6, QUAY_Y - 0.2, 7.9]} tilt={-0.5} />
        <Debris keep={(x, z) => !(clean && z < 7.4) && !(x > 2.6 && x < 6.4 && z < 2) && !(x > -4.6 && x < 4 && z < 4.6) && !(Math.abs(x - pathX(z)) < 1.7 && z > 6) && !(Math.abs(x - HOUSE.x) < 3 && Math.abs(z - HOUSE.z) < 3.2) && !(x > -7 && x < -5 && z < 6.6)} />
        {clean && <>{[[-3.8, 1.6], [-4.6, 1.8], [-4.2, 2.3], [7.4, 2.2], [8.1, 2.0]].map(([x, z], i) => <Box key={'sp' + i} p={[x, QUAY_Y + 0.22, z]} s={[0.62, 0.42, 0.5]} r={[0, i * 0.3, 0]} m={tm('capBox#C89A5E', null, { color: '#C89A5E', rough: 0.9 })} />)}<Box p={[-4.3, QUAY_Y + 0.62, 1.95]} s={[0.6, 0.36, 0.5]} r={[0, 0.5, 0]} m={tm('capBox#C89A5E', null, { color: '#D0A668', rough: 0.9 })} /></>}
      </>}
      {/* the channel's hidden fox: peeks round the corner of the second house while the family leaves (S4-S5) */}
      {(n === 4 || n === 5) && <HiddenFox p={[5.62, landY(5.62, 20.8) - 0.02, 20.8]} cam={[cam[0] - HARBOR[0], cam[1], cam[2]]} h={1.15} />}
      {/* the gangway to the boat */}
      {(n === 18 || n === 20) && <Box p={[PIER.x - 1.45, 1.08, -5.9]} s={[1.5, 0.06, 0.6]} r={[0, 0, 0.16]} m={woodM('#B08A58')} />}
    </group>
  );
};
