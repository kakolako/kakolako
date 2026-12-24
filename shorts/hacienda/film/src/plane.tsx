// The little high-wing plane, the convertible and the fuel truck. The plane follows the late-1950s four-seat Cessna in its proportions,
// with the right door off (the real one had a folding door there) and a fat belly tank; the cabin is drawn a little too tall so the
// two men fit. Names are plain lettering, no company mark. The plane flies toward +x; +z is its right side.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, WHEEL, GEAR_NOSE, BoatState, clamp } from './cues';
import { tm } from './tex3';
import { ct } from './tex2';
import { Box, Cyl, Glow, woodM } from './icekit';
const PI = Math.PI;
type Sec = { x: number; y: number; w: number; h: number; n?: number };   // a rounded-box section: centre height, half width, half height
export const tube = (S: Sec[], seg = 40, capA = true, capB = true) => {
  // the winding below is right for sections that run toward -x; sections that run toward +x are turned round at the end
  const P: number[] = [], U: number[] = [], I: number[] = [], L = S.length, flip = S[0].x < S[L - 1].x;
  S.forEach((q, i) => { for (let k = 0; k <= seg; k++) { const a = (k / seg) * 2 * PI, c = Math.cos(a), s = Math.sin(a), e = 2 / (q.n ?? 3); P.push(q.x, q.y + q.h * Math.sign(s) * Math.abs(s) ** e, q.w * Math.sign(c) * Math.abs(c) ** e); U.push(i / (L - 1), k / seg); } });
  for (let i = 0; i < L - 1; i++) for (let k = 0; k < seg; k++) { const a = i * (seg + 1) + k, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const cap = (i: number, f: boolean) => { const o = P.length / 3, q = S[i]; P.push(q.x, q.y, 0); U.push(i / (L - 1), 0.4); for (let k = 0; k < seg; k++) { const a = i * (seg + 1) + k; if (f) I.push(o, a + 1, a); else I.push(o, a, a + 1); } };
  if (capA) cap(0, true); if (capB) cap(L - 1, false); if (flip) for (let i = 0; i < I.length; i += 3) { const q = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = q; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
};
const lerpS = (S: Sec[], n: number): Sec[] => { const o: Sec[] = []; for (let i = 0; i < n; i++) { const u = (i / (n - 1)) * (S.length - 1), k = Math.min(S.length - 2, Math.floor(u)), f = u - k, s = f * f * (3 - 2 * f) * 0.4 + f * 0.6, a = S[k], b = S[k + 1], m = (p: number, q: number) => p + (q - p) * s; o.push({ x: a.x + (b.x - a.x) * f, y: m(a.y, b.y), w: m(a.w, b.w), h: m(a.h, b.h), n: m(a.n ?? 3, b.n ?? 3) }); } return o; };
const RED = '#C8342A', CREAM = '#F6F0E2';
// the tail cone: u runs from the cabin back to the tail; the right side is v near 0 (or 1), the left near 0.5
const tailTex = () => ct('plTail', 2048, 1024, (g, r) => {
  g.fillStyle = CREAM; g.fillRect(0, 0, 2048, 1024);
  const band = (v: number, w: number, c: string) => { g.fillStyle = c; g.fillRect(0, 1024 * (1 - v) - w / 2, 2048, w); };
  for (const v of [-0.075, 0.925, 0.575]) band(v, 74, RED); for (const v of [-0.125, 0.875, 0.625]) band(v, 16, '#E8B030');
  g.fillStyle = '#1E2C54'; g.font = '900 128px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.save(); g.translate(730, 1024 * (1 - 0.055)); g.scale(-1, 1); g.scale(-1, 1); g.restore();
  // the right side seen from +z: forward (+x) is to the right, so u runs right to left: mirror the text in u
  const word = (v: number, up: number) => { g.save(); g.translate(590, 1024 * (1 - v)); g.scale(-1, up); g.fillText('HACIENDA', 0, 0, 900); g.restore(); };
  word(0.045, 1); g.save(); g.translate(590, 1024 * (1 - 0.455)); g.scale(1, -1); g.fillText('HACIENDA', 0, 0, 900); g.restore();
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(90,80,60,${r() * 0.07})`; g.fillRect(r() * 2048, r() * 1024, 4 + r() * 60, 1 + r() * 2); }
  g.strokeStyle = 'rgba(60,60,70,0.25)'; g.lineWidth = 3; for (const x of [330, 760, 1190, 1620]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); }
});
const cowlTex = () => ct('plCowl', 1024, 512, (g) => { g.fillStyle = CREAM; g.fillRect(0, 0, 1024, 512); g.fillStyle = RED; for (const v of [-0.075, 0.925, 0.575]) g.fillRect(0, 512 * (1 - v) - 19, 1024, 38); g.fillStyle = '#E8B030'; for (const v of [-0.125, 0.875, 0.625]) g.fillRect(0, 512 * (1 - v) - 4, 1024, 8); g.fillStyle = '#4A5060'; for (const v of [0.05, 0.45]) for (let i = 0; i < 5; i++) g.fillRect(300 + i * 60, 512 * (1 - v) - 26, 34, 10); g.strokeStyle = 'rgba(60,60,70,0.35)'; g.lineWidth = 3; g.strokeRect(120, -4, 700, 520); });
const wingTex = () => ct('plWing', 1024, 256, (g) => { g.fillStyle = CREAM; g.fillRect(0, 0, 1024, 256); g.fillStyle = RED; g.fillRect(0, 0, 90, 256); g.fillRect(934, 0, 90, 256); g.strokeStyle = 'rgba(60,60,70,0.2)'; g.lineWidth = 2; for (let x = 90; x < 940; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } });
// the tyre: u round the wheel, v across it. paint 0 none .. 1 all four stripes; scraped: the tread worn through
export type Paint = 'none' | 'p1' | 'p2' | 'p3' | 'p4' | 'p5' | 'full' | 'scraped';
const tyreTex = (k: Paint) => ct('plTyre' + k, 2048, 256, (g, r) => {
  g.fillStyle = '#26262A'; g.fillRect(0, 0, 2048, 256); g.fillStyle = '#17171A'; for (let x = 0; x < 2048; x += 32) g.fillRect(x, 96, 8, 64); for (const y of [90, 126, 162]) g.fillRect(0, y, 2048, 5);
  const n = k === 'none' ? 0 : k === 'p1' ? 1 : k === 'p2' ? 2 : k === 'p3' ? 3 : k === 'p4' ? 4 : k === 'p5' ? 5 : 6;
  // u = 0.25 is the top of the wheel; the first stripe is the one the brush reaches
  const at = [0.42, 0.25, 0.085, 0.915, 0.75, 0.585];
  for (let i = 0; i < n; i++) { const x = at[i] * 2048; g.fillStyle = '#FBFAF4'; g.beginPath(); g.moveTo(x - 62, 0); for (let y = 0; y <= 256; y += 16) g.lineTo(x - 62 + (r() - 0.5) * 9, y); for (let y = 256; y >= 0; y -= 16) g.lineTo(x + 62 + (r() - 0.5) * 9, y); g.fill(); g.strokeStyle = 'rgba(190,190,180,0.6)'; g.lineWidth = 2; for (let j = 0; j < 7; j++) { g.beginPath(); const xx = x - 48 + j * 16; g.moveTo(xx, 0); g.lineTo(xx + 3, 256); g.stroke(); } }
  if (k === 'scraped') { g.fillStyle = '#2A2A2E'; for (let i = 0; i < 6; i++) { const x = at[i] * 2048; for (let j = 0; j < 46; j++) { const y = 52 + r() * 150; g.fillRect(x - 74 + r() * 40, y, 30 + r() * 90, 3 + r() * 9); } } }
});
const tyreGeo = (() => { let G: THREE.BufferGeometry | null = null; return () => { if (G) return G; const N = 72, M = 20, P: number[] = [], U: number[] = [], I: number[] = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = (i / N) * 2 * PI, b = -PI * 0.86 + (j / M) * PI * 1.72, r0 = 0.27, rr = 0.13, w = 0.135; const cr = Math.sign(Math.cos(b)) * Math.abs(Math.cos(b)) ** 0.7, cs = Math.sign(Math.sin(b)) * Math.abs(Math.sin(b)) ** 0.8; const R = r0 + rr * cr; P.push(R * Math.cos(a), R * Math.sin(a), w * cs); U.push(i / N, j / M); } for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); return G; }; })();
const steel = () => tm('plSteel', null, { color: '#C4CCD2', rough: 0.62, metal: 0.2 });
const dark = () => tm('plDark', null, { color: '#24262C', rough: 0.7 });
export const Wheel: React.FC<{ p: V3; s?: number; spin?: number; paint?: Paint }> = ({ p, s = 1, spin = 0, paint = 'none' }) => (
  <group position={p} scale={s}><group rotation={[0, 0, -spin]}>
    <mesh geometry={tyreGeo()} material={tm('plTyreM' + paint, tyreTex(paint), { rough: 0.8, bump: 0.6, side: THREE.DoubleSide })} castShadow receiveShadow />
    <Cyl p={[0, 0, 0]} r0={0.185} h={0.19} rot={[PI / 2, 0, 0]} m={steel()} seg={32} /><Cyl p={[0, 0, 0]} r0={0.07} h={0.26} rot={[PI / 2, 0, 0]} m={tm('plHub', null, { color: RED, rough: 0.4 })} seg={20} />
    {Array.from({ length: 6 }, (_, i) => <Cyl key={i} p={[0.125 * Math.cos((i * PI) / 3), 0.125 * Math.sin((i * PI) / 3), 0]} r0={0.022} h={0.22} rot={[PI / 2, 0, 0]} m={dark()} seg={8} />)}
  </group></group>
);
export const wingGeo = () => { // a slab wing: chord along x, span along z, rounded leading edge, square tips slightly tapered
  const P: number[] = [], U: number[] = [], I: number[] = [], Z = [-5.4, -5.2, -2.6, 0, 2.6, 5.2, 5.4], prof: [number, number][] = []; for (let k = 0; k <= 24; k++) { const a = (k / 24) * 2 * PI, c = 0.5 + 0.5 * Math.cos(a), th = 0.2 * Math.sqrt(1 - c + 0.02) * (0.25 + 0.75 * c) * 1.6; prof.push([c, Math.sin(a) >= 0 ? th : -th * 0.45]); }
  Z.forEach((z, i) => { const az = Math.abs(z), ch = az > 2.6 ? 1.62 - ((az - 2.6) / 2.8) * 0.45 : 1.62, k = i === 0 || i === Z.length - 1 ? 0.4 : 1; prof.forEach(([c, y], j) => { P.push(-0.72 + 0.0 + ch * c - (1.62 - ch) * 0.0, 0.028 * az + y * k, z); U.push(i / (Z.length - 1), j / 24); }); });
  for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < 24; j++) { const a = i * 25 + j, b = a + 25; I.push(a, a + 1, b, a + 1, b + 1, b); }
  for (const i of [0, Z.length - 1]) for (let j = 1; j < 23; j++) { const o = i * 25; if (i) I.push(o, o + j, o + j + 1); else I.push(o, o + j + 1, o + j); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
};
const finGeo = () => { const s = new THREE.Shape(); s.moveTo(-3.55, 1.72); s.lineTo(-4.55, 2.95); s.quadraticCurveTo(-4.7, 3.12, -4.95, 3.1); s.lineTo(-5.15, 3.08); s.lineTo(-5.0, 1.45); s.lineTo(-3.55, 1.5); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 2 }); g.translate(0, 0, -0.045); return g; };
const finTex = () => ct('plFin', 64, 64, (g) => { g.fillStyle = RED; g.fillRect(0, 0, 64, 64); });
const Strut: React.FC<{ a: V3; b: V3; r?: number; m: THREE.Material }> = ({ a, b, r = 0.045, m }) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); return <mesh position={A.clone().add(B).multiplyScalar(0.5).toArray()} quaternion={q} material={m} castShadow><cylinderGeometry args={[r, r, d.length(), 12]} /></mesh>; };
export { Strut };

export const Plane: React.FC<{ b: NonNullable<BoatState>; t: number; cam: V3; paint: Paint; prop?: boolean; lamp?: number; pump?: number; mattress?: boolean; others?: boolean }> = ({ b, t, cam, paint, others = false, prop = true, lamp = 0, pump, mattress = true }) => {
  const G = useMemo(() => ({
    tail: tube(lerpS([{ x: -1.35, y: 1.38, w: 0.74, h: 0.82, n: 4 }, { x: -2.6, y: 1.5, w: 0.5, h: 0.58, n: 3 }, { x: -4.0, y: 1.6, w: 0.26, h: 0.34, n: 2.6 }, { x: -5.05, y: 1.64, w: 0.1, h: 0.2, n: 2.2 }], 18), 44),
    cowl: tube(lerpS([{ x: 1.42, y: 1.04, w: 0.74, h: 0.5, n: 4 }, { x: 2.2, y: 1.06, w: 0.64, h: 0.48, n: 3.4 }, { x: 2.78, y: 1.08, w: 0.5, h: 0.4, n: 2.8 }, { x: 2.98, y: 1.1, w: 0.34, h: 0.28, n: 2.4 }], 14), 44),
    belly: tube([{ x: 1.46, y: 0.72, w: 0.74, h: 0.2, n: 4 }, { x: 0, y: 0.7, w: 0.75, h: 0.22, n: 4 }, { x: -1.38, y: 0.74, w: 0.74, h: 0.2, n: 4 }], 40),
    tank: tube(lerpS([{ x: 1.0, y: 0.5, w: 0.08, h: 0.05, n: 2 }, { x: 0.7, y: 0.45, w: 0.42, h: 0.16, n: 2.4 }, { x: -0.8, y: 0.45, w: 0.42, h: 0.16, n: 2.4 }, { x: -1.2, y: 0.52, w: 0.08, h: 0.05, n: 2 }], 12), 30),
    spin: tube(lerpS([{ x: 2.96, y: 1.12, w: 0.17, h: 0.17, n: 2 }, { x: 3.18, y: 1.12, w: 0.12, h: 0.12, n: 2 }, { x: 3.3, y: 1.12, w: 0.02, h: 0.02, n: 2 }], 8), 24), wing: wingGeo(), fin: finGeo(),
  }), []);
  const white = tm('plWhite', null, { color: CREAM, rough: 0.5 }), red = tm('plRed', null, { color: RED, rough: 0.45 }), glass = tm('plGlass', null, { color: '#D4ECF4', rough: 0.25, transparent: true, opacity: 0.16, side: THREE.DoubleSide }); glass.depthWrite = false;
  const inner = tm('plInner', null, { color: '#A88A64', rough: 0.9 }), a = t * 61, pk = pump ?? 0;
  return (
    <group position={b.p} rotation={[0, b.yaw, 0]}><group rotation={[0, 0, b.pitch]}><group rotation={[b.roll, 0, 0]}>
      <mesh geometry={G.tail} material={tm('plTailM', tailTex(), { rough: 0.45, bump: 0.15 })} castShadow receiveShadow />
      <mesh geometry={G.cowl} material={tm('plCowlM', cowlTex(), { rough: 0.45, bump: 0.15 })} castShadow receiveShadow />
      <mesh geometry={G.belly} material={white} castShadow receiveShadow /><mesh geometry={G.tank} material={steel()} castShadow />
      {/* the cabin: floor, far wall with a window, posts, roof, the low sill of the open door */}
      <Box p={[0, 0.88, 0]} s={[2.8, 0.05, 1.4]} m={inner} /><Box p={[0, 1.1, -0.73]} s={[2.8, 0.5, 0.05]} m={white} /><Box p={[0, 2.08, -0.73]} s={[2.8, 0.18, 0.05]} m={white} />
      <Box p={[-1.3, 1.55, 0]} s={[0.05, 1.3, 1.42]} m={inner} />
      {[1.38, 0.05, -1.32].map((x) => <Box key={x} p={[x, 1.6, -0.73]} s={[0.1, 1.1, 0.06]} m={white} />)}
      <Box p={[-1.32, 1.6, 0.72]} s={[0.12, 1.2, 0.07]} m={white} /><Box p={[0.04, 1.03, 0.74]} s={[2.72, 0.3, 0.05]} m={red} /><Box p={[0.04, 1.2, 0.74]} s={[2.72, 0.05, 0.07]} m={white} />
      <Strut a={[1.46, 1.5, 0.72]} b={[0.98, 2.16, 0.72]} r={0.035} m={white} /><Strut a={[1.46, 1.5, -0.72]} b={[0.98, 2.16, -0.72]} r={0.035} m={white} />
      <mesh material={glass} position={[1.22, 1.83, 0]} rotation={[0, PI / 2, 0]}><planeGeometry args={[1.4, 0.8]} /></mesh>
      <mesh material={glass} position={[0.7, 1.68, -0.735]}><planeGeometry args={[1.25, 0.7]} /></mesh><mesh material={glass} position={[-0.63, 1.68, -0.735]}><planeGeometry args={[1.25, 0.7]} /></mesh>
      <Box p={[-0.1, 2.18, 0]} s={[2.5, 0.1, 1.46]} m={white} />
      {/* the panel with dials, a yoke, the mattress, a water jug */}
      <Box p={[1.36, 1.3, 0]} s={[0.1, 0.32, 1.3]} m={tm('plPanel', null, { color: '#5E4636', rough: 0.8 })} /><Box p={[1.43, 1.34, 0]} s={[0.06, 0.4, 1.42]} m={white} />{[-0.45, -0.2, 0.05, 0.3, 0.55].map((z) => <Cyl key={z} p={[1.29, 1.36, z]} r0={0.075} h={0.02} rot={[0, 0, PI / 2]} m={tm('plDial' + (lamp > 0.3), null, { color: '#F4EED8', rough: 0.4, emissive: '#FFE0A0', emi: lamp > 0.3 ? 0.9 : 0 })} seg={20} />)}
      <Strut a={[1.3, 1.24, 0.1]} b={[1.02, 1.24, 0.1]} r={0.022} m={dark()} /><mesh position={[1.02, 1.26, 0.1]} rotation={[0, PI / 2, 0]} material={dark()}><torusGeometry args={[0.13, 0.022, 8, 20, PI * 1.3]} /></mesh>
      {mattress && <><Box p={[-0.68, 0.98, -0.1]} s={[1.15, 0.16, 1.0]} m={tm('plMat', null, { color: '#7A9AC0', rough: 0.95 })} /><Box p={[-1.12, 1.12, -0.1]} s={[0.24, 0.18, 0.6]} m={tm('plPil', null, { color: '#F4EEE2', rough: 0.95 })} /></>}
      {pump !== undefined && <><Cyl p={[-0.12, 1.06, 0.46]} r0={0.08} h={0.34} m={steel()} /><Strut a={[-0.12, 1.22, 0.46]} b={[-0.12 - 0.34 * Math.cos(pk), 1.22 + 0.34 * Math.sin(pk), 0.46]} r={0.022} m={red} /></>}
      {/* the cabin lamp */}
      <Cyl p={[0.0, 2.1, 0.2]} r0={0.09} r1={0.12} h={0.07} m={dark()} /><mesh position={[0, 2.05, 0.2]} material={tm('plLamp' + Math.round(lamp * 4), null, { color: '#FFE4B0', emissive: '#FFC870', emi: lamp * 3, rough: 0.5 })}><sphereGeometry args={[0.07, 16, 12]} /></mesh>{lamp > 0.05 && <Glow p={[0, 2.03, 0.2]} s={0.7} col="#FFC870" o={0.5 * lamp} cam={cam} />}
      {/* wing on top, struts, tail */}
      <mesh geometry={G.wing} position={[-0.06, 2.3, 0]} material={tm('plWingM', wingTex(), { rough: 0.5 })} castShadow receiveShadow />
      {[1, -1].map((q) => <Strut key={q} a={[0.35, 0.95, q * 0.74]} b={[0.1, 2.33, q * 2.55]} r={0.05} m={white} />)}
      <mesh geometry={G.fin} material={tm('plFinM', finTex(), { rough: 0.45 })} castShadow /><Box p={[-4.7, 1.68, 0]} s={[0.85, 0.07, 3.3]} m={white} /><Box p={[-5.02, 1.68, 0]} s={[0.3, 0.075, 3.3]} m={red} />
      {/* wheels */}
      {[1, -1].map((q) => <React.Fragment key={'w' + q}><Strut a={[-0.1, 0.78, q * 0.62]} b={[WHEEL.x, WHEEL.y + 0.02, q * (WHEEL.z - 0.16)]} r={0.06} m={white} /><Wheel p={[WHEEL.x, WHEEL.y, q * WHEEL.z]} spin={b.spin} paint={q > 0 || paint === 'scraped' ? paint : paint === 'none' && !others ? 'none' : 'full'} /></React.Fragment>)}
      <Strut a={[2.1, 0.75, 0]} b={[GEAR_NOSE.x, GEAR_NOSE.y + 0.1, 0]} r={0.05} m={white} /><Wheel p={[GEAR_NOSE.x, GEAR_NOSE.y, 0]} s={0.82} spin={(b.spin ?? 0) * 1.2} paint={paint === 'none' && !others ? 'none' : 'full'} />
      {/* the propeller */}
      <mesh geometry={G.spin} material={red} castShadow />
      {prop ? <><mesh position={[3.06, 1.12, 0]} rotation={[0, PI / 2, 0]} material={tm('plBlur', blurTex(), { rough: 0.6, transparent: true, opacity: 0.55, side: THREE.DoubleSide, noBump: true })}><planeGeometry args={[2.1, 2.1]} /></mesh>{[0, 1].map((k) => <group key={k} position={[3.06, 1.12, 0]} rotation={[a + k * 0.24, 0, 0]}><Box p={[0, 0, 0]} s={[0.03, 1.96, 0.1]} m={tm('plBladeB', null, { color: '#3A3C44', transparent: true, opacity: 0.32 })} cast={false} /></group>)}</>
        : <group position={[3.06, 1.12, 0]} rotation={[0.5, 0, 0]}><Box p={[0, 0, 0]} s={[0.05, 1.96, 0.14]} m={dark()} /></group>}
    </group></group></group>
  );
};
const blurTex = () => ct('plBlurT', 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(60,62,72,0.55)'); gr.addColorStop(0.8, 'rgba(90,92,104,0.3)'); gr.addColorStop(0.9, 'rgba(240,200,70,0.55)'); gr.addColorStop(0.97, 'rgba(240,200,70,0.5)'); gr.addColorStop(1, 'rgba(240,200,70,0)'); g.clearRect(0, 0, 256, 256); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 127, 0, 7); g.fill(); });

// ---------------------------------------------------------------- the car: an open two-tone cruiser, invented, late-1950s fins
const carSide = () => { const s = new THREE.Shape(); s.moveTo(2.55, 0.34); s.lineTo(2.62, 0.72); s.quadraticCurveTo(2.6, 0.92, 2.2, 0.95); s.lineTo(0.95, 1.0); s.lineTo(0.8, 0.94); s.lineTo(-1.35, 0.94); s.lineTo(-1.5, 1.02); s.quadraticCurveTo(-2.2, 1.04, -2.72, 1.24); s.lineTo(-2.62, 0.9); s.lineTo(-2.66, 0.36); s.lineTo(2.55, 0.34); return s; };
export const Car: React.FC<{ p: V3; t: number; col?: string }> = ({ p, t, col = '#2FA8A0' }) => {
  const g = useMemo(() => { const mk = (d: number, z: number) => { const q = new THREE.ExtrudeGeometry(carSide(), { depth: d, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 14 }); q.translate(0, 0, z); return q; }; return { a: mk(0.26, 0.66), b: mk(0.26, -0.92) }; }, []);
  const m = tm('carB' + col, null, { color: col, rough: 0.25, metal: 0.15 }), cr = steel(), w = tm('carW', null, { color: '#F8F4EA', rough: 0.4 }), seat = tm('carS', null, { color: '#E8E0CC', rough: 0.8 }), sp = t * 60;
  return (
    <group position={p}>
      <mesh geometry={g.a} material={m} castShadow receiveShadow /><mesh geometry={g.b} material={m} castShadow receiveShadow />
      <Box p={[1.72, 0.72, 0]} s={[1.75, 0.5, 1.5]} m={m} /><Box p={[-2.1, 0.74, 0]} s={[1.15, 0.52, 1.5]} m={m} /><Box p={[-0.3, 0.42, 0]} s={[3.2, 0.12, 1.5]} m={dark()} />
      <Box p={[0.3, 0.66, 0]} s={[0.7, 0.2, 1.4]} m={seat} /><Box p={[-0.06, 0.86, 0]} s={[0.18, 0.5, 1.4]} m={seat} r={[0, 0, 0.12]} /><Box p={[-1.0, 0.62, 0]} s={[0.8, 0.2, 1.4]} m={seat} /><Box p={[-1.42, 0.84, 0]} s={[0.16, 0.42, 1.4]} m={seat} r={[0, 0, 0.12]} />
      {[1, -1].map((q) => <React.Fragment key={q}><Box p={[0, 0.66, q * 0.99]} s={[4.6, 0.1, 0.03]} m={w} /><Box p={[0, 0.58, q * 1.0]} s={[4.7, 0.03, 0.03]} m={cr} />
        <Cyl p={[2.6, 0.74, q * 0.68]} r0={0.13} h={0.08} rot={[0, 0, PI / 2]} m={tm('carHL', null, { color: '#FFF6DC', emissive: '#FFF0C0', emi: 0.6 })} /><Cyl p={[-2.72, 0.95, q * 0.8]} r0={0.09} h={0.1} rot={[0, 0, PI / 2]} m={tm('carTL', null, { color: '#E8301E', emissive: '#FF2010', emi: 0.8 })} />
        {[1.65, -1.75].map((x) => <group key={x} position={[x, 0.36, q * 0.84]} rotation={[0, 0, -sp]}><Cyl p={[0, 0, 0]} r0={0.36} h={0.24} rot={[PI / 2, 0, 0]} m={tm('carTy', null, { color: '#1E1E20', rough: 0.9 })} seg={32} /><Cyl p={[0, 0, q * 0.005]} r0={0.27} h={0.25} rot={[PI / 2, 0, 0]} m={w} seg={32} /><Cyl p={[0, 0, q * 0.01]} r0={0.18} h={0.29} rot={[PI / 2, 0, 0]} m={cr} seg={24} />{[0, 1, 2].map((i) => <Box key={i} p={[0, 0, q * 0.158]} s={[0.3, 0.03, 0.02]} r={[0, 0, (i * PI) / 3]} m={dark()} />)}</group>)}</React.Fragment>)}
      <Box p={[2.66, 0.44, 0]} s={[0.14, 0.14, 1.9]} m={cr} /><Box p={[-2.72, 0.48, 0]} s={[0.12, 0.14, 1.86]} m={cr} /><Box p={[2.64, 0.64, 0]} s={[0.05, 0.16, 1.0]} m={dark()} />
      <mesh position={[0.98, 1.22, 0]} rotation={[0, PI / 2, 0]} material={tm('carG', null, { color: '#D4ECF4', rough: 0.2, transparent: true, opacity: 0.25, side: THREE.DoubleSide })}><planeGeometry args={[1.5, 0.46]} /></mesh><Box p={[0.98, 1.46, 0]} s={[0.04, 0.04, 1.56]} m={cr} />{[1, -1].map((q) => <Box key={'wp' + q} p={[0.98, 1.22, q * 0.77]} s={[0.04, 0.5, 0.04]} m={cr} />)}
      <mesh position={[0.72, 1.1, 0.36]} rotation={[0, PI / 2, 0]} material={w}><torusGeometry args={[0.18, 0.022, 8, 24]} /></mesh>
      {/* the paint bucket on the boot lid */}
      <Cyl p={[-1.86, 1.12, 0.3]} r0={0.17} r1={0.14} h={0.28} m={cr} /><Cyl p={[-1.86, 1.265, 0.3]} r0={0.155} h={0.02} m={tm('carPaint', null, { color: '#FFFFFF', rough: 0.3 })} />
    </group>
  );
};
// ---------------------------------------------------------------- the truck: a flatbed with a fuel tank and a pump man
const truckTex = () => ct('trT', 1024, 512, (g) => { g.fillStyle = '#E8A22C'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#F8F0DC'; g.fillRect(0, 190, 1024, 130); g.fillStyle = '#8E2A20'; g.font = '900 96px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FUEL', 256, 258); g.fillText('FUEL', 768, 258); });
export const Truck: React.FC<{ p: V3; t: number }> = ({ p, t }) => {
  const g = useMemo(() => ({ cab: tube(lerpS([{ x: 1.0, y: 1.35, w: 0.9, h: 0.75, n: 6 }, { x: 1.7, y: 1.35, w: 0.92, h: 0.76, n: 6 }, { x: 2.2, y: 1.28, w: 0.9, h: 0.68, n: 5 }], 8), 40), hood: tube(lerpS([{ x: 2.15, y: 0.98, w: 0.84, h: 0.42, n: 4 }, { x: 2.9, y: 0.96, w: 0.78, h: 0.38, n: 3.4 }, { x: 3.3, y: 0.92, w: 0.66, h: 0.32, n: 3 }], 8), 40) }), []);
  const red = tm('trR', null, { color: '#B83428', rough: 0.35 }), cr = steel(), gl = tm('trG', null, { color: '#3A4A5A', rough: 0.2 });
  return (
    <group position={p}>
      <mesh geometry={g.cab} material={red} castShadow receiveShadow /><mesh geometry={g.hood} material={red} castShadow receiveShadow />
      {[1, -1].map((q) => <React.Fragment key={q}><Box p={[1.62, 1.68, q * 0.915]} s={[0.72, 0.42, 0.03]} m={gl} /><Cyl p={[3.2, 0.95, q * 0.62]} r0={0.14} h={0.16} rot={[0, 0, PI / 2]} m={tm('carHL', null, { color: '#FFF6DC', emissive: '#FFF0C0', emi: 0.6 })} />
        {[2.7, -1.5, -2.35].map((x) => <group key={x} position={[x, 0.45, q * 0.82]} rotation={[0, 0, -t * 48]}><Cyl p={[0, 0, 0]} r0={0.45} h={0.28} rot={[PI / 2, 0, 0]} m={tm('carTy', null, { color: '#1E1E20', rough: 0.9 })} seg={32} /><Cyl p={[0, 0, q * 0.01]} r0={0.24} h={0.29} rot={[PI / 2, 0, 0]} m={tm('trHub', null, { color: '#E8D8B0', rough: 0.5 })} seg={20} />{[0, 1].map((i) => <Box key={i} p={[0, 0, q * 0.155]} s={[0.4, 0.05, 0.02]} r={[0, 0, (i * PI) / 2]} m={dark()} />)}</group>)}</React.Fragment>)}
      <mesh position={[2.19, 1.68, 0]} rotation={[0, PI / 2, 0]} material={gl}><planeGeometry args={[1.4, 0.44]} /></mesh>
      <Box p={[-0.95, 0.82, 0]} s={[3.8, 0.14, 1.9]} m={woodM('#8A6440')} /><Box p={[0.2, 0.62, 0]} s={[5.6, 0.2, 0.9]} m={dark()} /><Box p={[3.4, 0.6, 0]} s={[0.14, 0.2, 1.8]} m={cr} />
      <Cyl p={[-2.0, 1.42, 0]} r0={0.56} h={1.5} rot={[0, 0, PI / 2]} m={tm('trTank', truckTex(), { rough: 0.4 })} seg={40} />{[-2.77, -1.23].map((x) => <Cyl key={x} p={[x, 1.42, 0]} r0={0.58} h={0.06} rot={[0, 0, PI / 2]} m={cr} seg={40} />)}
      <Box p={[-1.0, 1.12, -0.5]} s={[0.35, 0.5, 0.5]} m={dark()} />
      {[1, -1].map((q) => <Box key={'r' + q} p={[-0.15, 1.35, q * 0.92]} s={[1.9, 0.05, 0.05]} m={cr} />)}
    </group>
  );
};
export const Hose: React.FC<{ a: V3; b: V3; t: number }> = ({ a, b, t }) => { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(...a), new THREE.Vector3(a[0] - 0.45, a[1] + (b[1] - a[1]) * 0.35, a[2] + 0.18 + 0.05 * Math.sin(t * 6)), new THREE.Vector3(b[0] - 0.4, a[1] + (b[1] - a[1]) * 0.75, b[2] + 0.14 + 0.05 * Math.sin(t * 7 + 1)), new THREE.Vector3(...b)]); return <mesh material={tm('hoseM', null, { color: '#2A2A30', rough: 0.7 })} castShadow><tubeGeometry args={[c, 40, 0.055, 10, false]} /></mesh>; };
export const _p = clamp;
