// MAIN STREET, Camp Century (references: Signal Corps photos 1960-61 and "The Story of Camp Century"; Popular Science; the
// Atomic Heritage Foundation's site history): a trench about 8 m wide milled out of the firn, roofed by a corrugated steel arch
// and buried under snow; prefabricated plywood huts stand inside it with an air gap round them; plank walkways on the packed
// snow; bulbs on drop cables; steam and water pipes and cable runs along the walls; the theater (cinema and chapel), the
// barber, the mess hall, the library; the access shaft with its ladder at the north end.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, ST, archY, HUTS, HUT_X0, HUT_X1, HUT_H, SHAFT, CRACK, BULGE_S, TRIM, doorZ, palIdOf, shotNo, clamp, camAt, cutOf, rnd } from './cues';
import { Actor, handWorld } from './cast';
import type { Fx } from './fx';
import { tm } from './tex3';
import { ct, boardTex } from './tex2';
import { firnM, corrM, hutM, boardsM, paintM, steelM, blackM, woodM, cableM, glassM, Box, Cyl, Glow, Bulb, Drum, Crate, Flakes, iceM } from './icekit';

// ---------------------------------------------------------------- light: the bulbs nearest what the lens looks at
const BULBS: V3[] = Array.from({ length: 24 }, (_, i) => [101.55, 5.7, 6 - i * 3.9] as V3);
export const streetFx = (t: number): Fx[] => {
  const n = shotNo(t), c = camAt(t), pal = palIdOf(t);
  const near = [...BULBS].sort((a, b) => Math.hypot(a[0] - c.l[0], a[2] - c.l[2]) - Math.hypot(b[0] - c.l[0], b[2] - c.l[2]));
  const fl = 1 + 0.02 * Math.sin(t * 13);
  const out: Fx[] = [];
  if (pal === 'shaft') out.push({ pos: [SHAFT.x, 13, SHAFT.z], col: '#B8C8FF', i: 160, rim: 3, shadow: true, cardCol: '#D8E0FF' });
  for (const b of near.slice(0, pal === 'shaft' ? 2 : 3)) out.push({ pos: [b[0], b[1] - 0.05, b[2]], col: '#FFB860', i: 9 * fl, rim: 2.5, shadow: out.length === 0, cardCol: '#FFE0B8' });
  if (n === 5) out.push({ pos: [HUT_X1 + 0.6, 1.2, doorZ('CINEMA') - 0.2], col: '#A8C8FF', i: 2.2 * (0.85 + 0.15 * Math.sin(t * 23)), rim: 1 });   // the projector's flicker through the door
  else out.push({ pos: [ST.x1 - 0.4, 1.4, c.l[2] + 2], col: '#8090FF', i: 1.2 });   // cold bounce off the firn wall
  return out.slice(0, 4);
};

// ---------------------------------------------------------------- geometry
// a band of the arch between z0 and z1, from angle a0 to a1 (radians from +x, counter-clockwise, seen looking down -z)
const archGeo = (z0: number, z1: number, a0: number, a1: number, r = ST.r) => {
  const N = Math.max(4, Math.round((a1 - a0) * 24)), pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) { const a = a0 + ((a1 - a0) * i) / N, x = 100 + Math.cos(a) * r, y = ST.wallH + Math.sin(a) * r;
    pos.push(x, y, z0, x, y, z1); uv.push((a * r) / 2.4, z0 / 2.4, (a * r) / 2.4, z1 / 2.4); }
  for (let i = 0; i < N; i++) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const corrTile = () => tm('streetCorr', ct('corrS', 512, 256, (g, r) => {
  for (let x = 0; x < 512; x++) { const k = 0.5 + 0.5 * Math.sin((x / 512) * Math.PI * 2 * 12); const v = Math.round(105 + k * 85); g.fillStyle = `rgb(${v - 4},${v},${v + 12})`; g.fillRect(x, 0, 1, 256); }
  g.fillStyle = 'rgba(30,30,40,0.55)'; g.fillRect(0, 0, 512, 6); for (let x = 8; x < 512; x += 21) { g.fillStyle = '#2A2A34'; g.beginPath(); g.arc(x, 16, 3, 0, 7); g.fill(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.4})`; g.fillRect(r() * 512, r() * 256, 2, 2); }
}, { repeat: [1, 1] }), { rough: 0.42, metal: 0.6, bump: 2.2, side: THREE.DoubleSide, rep: [1, 1] });

// a hut: plywood walls, a flat roof with a frost crust, a door in its +x face with a sign over it, windows lit from inside
const HUT_COLS = ['#7A8A6A', '#B8A888', '#6A7A8A', '#8A8A6A', '#A89A80'];
const Hut: React.FC<{ z0: number; z1: number; name: string; i: number; t: number; cam: V3; warp?: number }> = ({ z0, z1, name, i, t, cam, warp = 0 }) => {
  const L = z0 - z1, zc = (z0 + z1) / 2, D = HUT_X1 - HUT_X0, xc = (HUT_X0 + HUT_X1) / 2;
  const wall = hutM(HUT_COLS[i % HUT_COLS.length], Math.max(1, Math.round(L / 2.4)), 1), trim = woodM('#3A3A30'), door = woodM(name === 'CHAPEL' ? '#6A3A22' : '#4A4A3E');
  const dW = 0.92 - warp * 0.24, dH = 2.0 - warp * 0.14;
  const lit = (k: number) => 0.6 + 0.4 * rnd(i * 13 + k);
  const winZ = name ? [zc + L * 0.32, zc - L * 0.32].filter((z) => Math.abs(z - zc) > 0.9) : [zc + L * 0.2, zc - L * 0.2];
  return (
    <group>
      <Box p={[xc, HUT_H / 2, zc]} s={[D, HUT_H, L]} m={wall} />
      <Box p={[xc, HUT_H + 0.06, zc]} s={[D + 0.2, 0.12, L + 0.2]} m={tm('hutRoof', null, { color: '#3A3A3A', rough: 0.85 })} />
      <Box p={[xc, HUT_H + 0.15, zc]} s={[D, 0.08, L]} m={tm('frostCrust', null, { color: '#E8ECF8', rough: 0.7 })} cast={false} />
      <Box p={[HUT_X1 + 0.02, 0.12, zc]} s={[0.06, 0.24, L]} m={trim} />
      {[z0 - 0.05, z1 + 0.05].map((z) => <Box key={z} p={[HUT_X1 + 0.02, HUT_H / 2, z]} s={[0.08, HUT_H, 0.1]} m={trim} />)}
      {/* windows, lit warm from inside */}
      {winZ.map((z, k) => <group key={k} position={[HUT_X1 + 0.03, 1.65, z]}>
        <Box p={[0, 0, 0]} s={[0.06, 0.78, 0.78]} m={trim} />
        <mesh position={[0.035, 0, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.64, 0.64]} /><meshStandardMaterial color="#FFD8A0" emissive="#FFB060" emissiveIntensity={1.6 * lit(k)} toneMapped={false} /></mesh>
        <Box p={[0.05, 0, 0]} s={[0.02, 0.66, 0.04]} m={trim} cast={false} /><Box p={[0.05, 0, 0]} s={[0.02, 0.04, 0.66]} m={trim} cast={false} />
      </group>)}
      {name && <>
        {/* the door: frame, leaf, kick plate, handle, a step; warped (S13) the frame racks and narrows */}
        <group position={[HUT_X1 + 0.04, 0, zc]} rotation={[warp * 0.06, 0, 0]}>
          <Box p={[0, dH / 2 + 0.12, 0]} s={[0.05, dH, dW]} m={door} />
          <Box p={[0.03, 0.32, 0]} s={[0.02, 0.3, dW - 0.1]} m={steelM()} cast={false} />
          <Cyl p={[0.06, 1.05, -dW / 2 + 0.12]} r0={0.025} h={0.05} rot={[0, 0, Math.PI / 2]} m={steelM()} />
          {[-1, 1].map((k) => <Box key={k} p={[0.03, dH / 2 + 0.12, k * (dW / 2 + 0.05)]} s={[0.1, dH + 0.1, 0.1]} r={[k * warp * 0.05, 0, 0]} m={trim} />)}
          <Box p={[0.03, dH + 0.2, 0]} s={[0.1, 0.1, dW + 0.2]} r={[warp * 0.08, 0, 0]} m={trim} />
        </group>
        <Box p={[HUT_X1 + 0.25, 0.08, zc]} s={[0.45, 0.16, 1.2]} m={woodM('#6A5A44')} />
        <mesh position={[HUT_X1 + 0.06, 2.55, zc]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.5, 0.42]} /><meshStandardMaterial map={signTex(name)} roughness={0.6} /></mesh>
      </>}
      {name === 'CINEMA' && <Cinema zc={zc} t={t} cam={cam} />}
      {name === 'CHAPEL' && <Chapel zc={zc} cam={cam} />}
      {name === 'BARBER' && <Barber zc={zc} t={t} />}
      {name === 'HQ' && <mesh position={[HUT_X1 + 0.07, 2.62, zc]} rotation={[0, Math.PI / 2, 0]} renderOrder={1}><planeGeometry args={[2.6, 0.62]} /><meshStandardMaterial map={campSignTex()} roughness={0.6} /></mesh>}
    </group>
  );
};
const signTex = (name: string) => boardTex('hutsign' + name, [{ t: name, size: 92, y: 66, col: '#F2EEDC' }], { w: 512, h: 144, bg: name === 'CHAPEL' ? '#3A2A4A' : name === 'CINEMA' ? '#7A1E1E' : '#2A3A2A' });
const campSignTex = () => boardTex('campsign', [{ t: 'CAMP CENTURY', size: 92, y: 74, col: '#F4EEDC' }, { t: 'U.S. ARMY POLAR RESEARCH', size: 40, y: 150, col: '#E8C86A' }], { w: 768, h: 190, bg: '#22304A' });
// the cinema: the door ajar, a projector's flicker inside, two posters
const Cinema: React.FC<{ zc: number; t: number; cam: V3 }> = ({ zc, t, cam }) => {
  const f = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7);
  return (
    <group>
      <mesh position={[HUT_X1 + 0.08, 1.12, zc + 0.12]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.34, 1.98]} /><meshStandardMaterial color="#C8D8FF" emissive="#A8C0FF" emissiveIntensity={2.4 * f} toneMapped={false} /></mesh>
      <Glow p={[HUT_X1 + 0.3, 1.2, zc + 0.12]} s={1.8} col="#A8C0FF" o={0.4 * f} cam={cam} />
      {[-1, 1].map((k) => <mesh key={k} position={[HUT_X1 + 0.05, 1.5, zc + k * 1.05]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.5, 0.72]} /><meshStandardMaterial map={posterTex(k)} roughness={0.6} /></mesh>)}
    </group>
  );
};
const posterTex = (k: number) => ct('cinePoster' + k, 256, 368, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 368); gr.addColorStop(0, k > 0 ? '#E8A040' : '#3A6AA8'); gr.addColorStop(1, k > 0 ? '#7A2A1A' : '#1A2A4A'); g.fillStyle = gr; g.fillRect(0, 0, 256, 368);
  g.fillStyle = '#1A1210'; g.beginPath(); g.moveTo(0, 300); g.lineTo(60, 220); g.lineTo(110, 270); g.lineTo(170, 190); g.lineTo(256, 280); g.lineTo(256, 368); g.lineTo(0, 368); g.fill();
  g.fillStyle = '#FFF4D8'; g.font = '900 34px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText(k > 0 ? 'TONIGHT' : 'SATURDAY', 128, 60); g.font = '800 26px "Open Sans", Arial'; g.fillText(k > 0 ? '1900 HRS' : 'DOUBLE BILL', 128, 100);
  g.strokeStyle = '#FFF4D8'; g.lineWidth = 6; g.strokeRect(6, 6, 244, 356);
});
// the chapel: a small cross over the door, a round window with coloured glass
const Chapel: React.FC<{ zc: number; cam: V3 }> = ({ zc, cam }) => (
  <group>
    <Box p={[HUT_X1 + 0.06, 2.92, zc]} s={[0.04, 0.34, 0.06]} m={tm('chapelCross', null, { color: '#E8D8A8', rough: 0.4, metal: 0.6 })} cast={false} />
    <Box p={[HUT_X1 + 0.06, 2.98, zc]} s={[0.04, 0.06, 0.22]} m={tm('chapelCross', null, { color: '#E8D8A8', rough: 0.4, metal: 0.6 })} cast={false} />
    <mesh position={[HUT_X1 + 0.05, 1.7, zc + 0.95]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.26, 24]} /><meshStandardMaterial map={roseTex()} emissive="#FFFFFF" emissiveMap={roseTex()} emissiveIntensity={0.9} toneMapped={false} /></mesh>
    <Glow p={[HUT_X1 + 0.2, 1.7, zc + 0.95]} s={0.9} col="#FFC890" o={0.3} cam={cam} />
  </group>
);
const roseTex = () => ct('rose', 256, 256, (g) => { const c = ['#C83A3A', '#3A5AC8', '#E8C040', '#3A9A5A']; for (let i = 0; i < 12; i++) { g.fillStyle = c[i % 4]; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 128, (i / 12) * 6.283, ((i + 1) / 12) * 6.283); g.fill(); } g.strokeStyle = '#1A1210'; g.lineWidth = 8; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos((i / 12) * 6.283) * 128, 128 + Math.sin((i / 12) * 6.283) * 128); g.stroke(); } g.beginPath(); g.arc(128, 128, 40, 0, 7); g.stroke(); });
// the barber: the striped pole in its glass case, turning
const Barber: React.FC<{ zc: number; t: number }> = ({ zc, t }) => {
  const tex = useMemo(() => { const x = ct('barberpole', 256, 256, (g) => { for (let i = -4; i < 8; i++) { g.fillStyle = ['#C8262E', '#F4F2EC', '#2A4AA8', '#F4F2EC'][((i % 4) + 4) % 4]; g.beginPath(); g.moveTo(i * 48, 0); g.lineTo(i * 48 + 48, 0); g.lineTo(i * 48 + 48 + 128, 256); g.lineTo(i * 48 + 128, 256); g.fill(); } }).clone(); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.needsUpdate = true; return x; }, []);
  tex.offset.y = (t * 0.8) % 1;
  return (
    <group position={[HUT_X1 + 0.18, 1.55, zc - 0.85]}>
      <mesh><cylinderGeometry args={[0.075, 0.075, 0.62, 24]} /><meshStandardMaterial map={tex} roughness={0.3} emissive="#FFFFFF" emissiveMap={tex} emissiveIntensity={0.35} /></mesh>
      <mesh><cylinderGeometry args={[0.09, 0.09, 0.64, 24]} /><primitive object={glassM('#DDE8FF')} attach="material" /></mesh>
      {[-0.34, 0.34].map((y) => <mesh key={y} position={[0, y, 0]} material={tm('chrome', null, { color: '#D8D8DC', rough: 0.15, metal: 1 })}><sphereGeometry args={[0.1, 16, 8]} /></mesh>)}
      <Box p={[-0.12, 0, 0]} s={[0.04, 0.12, 0.06]} m={steelM()} />
    </group>
  );
};
// the access shaft: timber cribbing up through the arch to the hatch, a steel ladder, daylight and snow coming down
const Shaft: React.FC<{ t: number; cam: V3; day: boolean }> = ({ t, cam, day }) => {
  const S = SHAFT, h = S.w / 2, crib = woodM('#6A5238'), y0 = archY(S.x + h) - 0.2;
  return (
    <group>
      {Array.from({ length: Math.ceil((S.top - y0) / 0.6) }, (_, i) => { const y = y0 + i * 0.6 + 0.3; return <group key={i}>
        <Box p={[S.x - h, y, S.z]} s={[0.2, 0.56, S.w + 0.4]} m={crib} /><Box p={[S.x + h, y, S.z]} s={[0.2, 0.56, S.w + 0.4]} m={crib} />
        <Box p={[S.x, y, S.z + h]} s={[S.w + 0.4, 0.56, 0.2]} m={crib} /><Box p={[S.x, y, S.z - h]} s={[S.w + 0.4, 0.56, 0.2]} m={crib} />
      </group>; })}
      {/* the ladder, on the shaft's north wall, down to the floor */}
      {[-0.26, 0.26].map((dx) => <Box key={dx} p={[S.x + dx, S.top / 2, S.z + h - 0.18]} s={[0.05, S.top, 0.08]} m={steelM()} />)}
      {Array.from({ length: Math.floor(S.top / 0.3) }, (_, i) => <Cyl key={i} p={[S.x, 0.25 + i * 0.3, S.z + h - 0.18]} r0={0.016} h={0.52} rot={[0, 0, Math.PI / 2]} m={steelM()} />)}
      {/* the hatch: open, the sky beyond */}
      <mesh position={[S.x, S.top + 0.05, S.z]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[S.w, S.w]} /><meshBasicMaterial color={day ? '#C8D4F4' : '#8A94C8'} toneMapped={false} fog={false} /></mesh>
      <Box p={[S.x + h + 0.4, S.top + 0.6, S.z]} s={[0.08, 1.2, S.w]} r={[0, 0, -0.4]} m={woodM('#4A3A2A')} />
      {day && <><Glow p={[S.x, S.top - 0.5, S.z]} s={5} col="#C8D4FF" o={0.5} cam={cam} />
        <Flakes c={[S.x, S.top / 2 + 2, S.z]} r={[0.95, S.top / 2, 0.95]} n={160} t={t} cam={cam} fall={1.6} s={0.035} o={0.85} /></>}
    </group>
  );
};
// a crack racing across the firn wall (S2): a jagged line drawn on, growing to `k`
const CRACK_PTS: [number, number][] = [[0, 0], [-0.4, 0.15], [-0.75, 0.05], [-1.2, 0.3], [-1.55, 0.18], [-2.0, 0.45], [-2.4, 0.38], [-2.9, 0.62], [-3.3, 0.5], [-3.8, 0.7], [-4.4, 0.66]];
const Crack: React.FC<{ p: V3; k: number; s?: number }> = ({ p, k, s = 1 }) => {
  const m = tm('crackDark', null, { color: '#14183A', rough: 0.9 });
  const n = (CRACK_PTS.length - 1) * k;
  return (
    <group position={p} rotation={[0, -Math.PI / 2, 0]} scale={[s, s, 1]}>
      {CRACK_PTS.slice(0, -1).map((a, i) => { if (i >= n) return null; const b = CRACK_PTS[i + 1], f = Math.min(1, n - i); const ex = a[0] + (b[0] - a[0]) * f, ey = a[1] + (b[1] - a[1]) * f, L = Math.hypot(ex - a[0], ey - a[1]);
        return <group key={i}>
          <mesh material={m} position={[(a[0] + ex) / 2, (a[1] + ey) / 2, 0.01]} rotation={[0, 0, Math.atan2(ey - a[1], ex - a[0])]}><boxGeometry args={[L + 0.03, 0.07 + 0.035 * Math.sin(i * 2), 0.03]} /></mesh>
          {i % 3 === 1 && <mesh material={m} position={[a[0] - 0.05, a[1] - 0.14, 0.01]} rotation={[0, 0, -1.2]}><boxGeometry args={[0.32 * f, 0.016, 0.02]} /></mesh>}
        </group>; })}
    </group>
  );
};
// a bulge of firn pushing out of the wall: a squashed dome, its skin crazed
const Bulge: React.FC<{ p: V3; r: number; out: number; cut?: number }> = ({ p, r, out, cut = 0 }) => (
  <group position={p}>
    <mesh material={firnM(1, 1)} position={[-0.02, 0, 0]} scale={[Math.max(0.01, out * (1 - cut)), r * 0.7, r]} castShadow receiveShadow><sphereGeometry args={[1, 28, 16, Math.PI / 2, Math.PI]} /></mesh>
    {cut > 0 && <mesh material={iceM(1, 1)} position={[-out * (1 - cut) - 0.03, 0, 0]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[r * 0.55 * Math.sqrt(cut), 24]} /></mesh>}
  </group>
);
// the ice core (S7): a 1 m length of firn core, frosted, held in both hands
const Core: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => {
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / L, dy / L, dz / L));
  return <mesh position={mid} quaternion={q} castShadow><cylinderGeometry args={[0.055, 0.055, L + 0.12, 24]} /><meshStandardMaterial map={ct('coreTex', 256, 512, (g, r) => { g.fillStyle = '#E8F0FF'; g.fillRect(0, 0, 256, 512); for (let y = 0; y < 512; y += 6 + r() * 18) { g.fillStyle = `rgba(${r() < 0.5 ? '120,150,220' : '255,255,255'},0.35)`; g.fillRect(0, y, 256, 2 + r() * 4); } })} roughness={0.35} emissive="#8AB0FF" emissiveIntensity={0.08} /></mesh>;
};
// the ice saw (S15): a two-handed chainsaw with a long bar, chips flying where it bites
const Saw: React.FC<{ at: V3; to: V3; on: number; t: number; cam: V3 }> = ({ at, to, on, t, cam }) => {
  const dx = to[0] - at[0], dz = to[2] - at[2], yaw = Math.atan2(-dz, dx);
  return (
    <group>
      <group position={at} rotation={[0, yaw, 0]}>
        <Box p={[0.05, 0, 0]} s={[0.36, 0.22, 0.18]} m={paintM('#D8B830', 1, 1, 0.3)} />
        <Box p={[0.08, 0.15, 0]} s={[0.22, 0.04, 0.04]} m={blackM()} />
        <Box p={[0.55, -0.02, 0]} s={[0.7, 0.08, 0.02]} m={steelM()} />
      </group>
      {on > 0 && Array.from({ length: 22 }, (_, i) => { const u = (t * 2.2 + rnd(i)) % 1; return <Glow key={i} p={[to[0] - 0.1 - u * 0.9 * rnd(i * 3), to[1] + u * 0.6 - u * u * 1.4, to[2] + (rnd(i * 5) - 0.5) * 0.9 * u + u * 0.5]} s={0.06 + 0.04 * rnd(i * 7)} col="#F4F8FF" o={0.9 * on * (1 - u)} cam={cam} />; })}
    </group>
  );
};

// ---------------------------------------------------------------- the set
export const Street: React.FC<{ t: number; cam: V3; actors?: Actor[] }> = ({ t, cam, actors = [] }) => {
  const n = shotNo(t), pal = palIdOf(t);
  const zN = ST.zN, zF = ST.zF, L = zN - zF;
  const sh = SHAFT, aHole0 = Math.acos((sh.x + sh.w / 2 - 100) / ST.r), aHole1 = Math.acos((sh.x - sh.w / 2 - 100) / ST.r);
  const geoA = useMemo(() => archGeo(sh.z - sh.w / 2, zF, 0, Math.PI), []);
  const geoB = useMemo(() => archGeo(zN, sh.z + sh.w / 2, 0, Math.PI), []);
  const geoC1 = useMemo(() => archGeo(sh.z + sh.w / 2, sh.z - sh.w / 2, 0, aHole0), []);
  const geoC2 = useMemo(() => archGeo(sh.z + sh.w / 2, sh.z - sh.w / 2, aHole1, Math.PI), []);
  const corr = corrTile();
  // S2: the crack grows to "eating"; S15: the bulge grows, is cut back on "cut", grows again by "weeks", is cut on "cut" again
  const crackK = n === 2 ? clamp((t - cutOf(2) - 0.15) / (T.eating + 0.1 - cutOf(2) - 0.15)) : n < 2 ? 0 : 1;
  const trimOut = n === 15 ? (t < T.cut1 ? 0.5 : t < T.weeks ? 0.5 : t < T.cut2 ? 0.55 : 0.55) : 0.3;
  const trimCut = n === 15 ? (t < T.cut1 ? 0 : t < T.weeks - 0.15 ? clamp((t - T.cut1) / 0.9) * 0.85 : t < T.cut2 ? 0 : clamp((t - T.cut2) / 0.9) * 0.85) : 0;
  const bulgeS = n === 16 ? 0.25 + 0.3 * clamp((t - cutOf(16)) / (T.moveE - cutOf(16))) : 0.25;
  const eng = actors.find((a) => a.id.startsWith('eng')), sol = actors.find((a) => a.id.startsWith('sol'));
  return (
    <group>
      {/* the floor: packed snow, the plank walkway */}
      <mesh material={tm('streetSnow', null, { color: '#D8DCEA', rough: 0.85 })} rotation={[-Math.PI / 2, 0, 0]} position={[100, 0, (zN + zF) / 2]} receiveShadow><planeGeometry args={[ST.x1 - ST.x0, L]} /></mesh>
      <mesh material={boardsM(1, L / 2.2)} rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[101.55, 0.04, (zN + zF) / 2]} receiveShadow><planeGeometry args={[L, 1.6]} /></mesh>
      {Array.from({ length: Math.floor(L / 1.2) }, (_, i) => <Box key={i} p={[101.55, 0.02, zN - 0.6 - i * 1.2]} s={[1.7, 0.05, 0.12]} m={woodM('#4A3A28')} cast={false} />)}
      {/* the firn walls and the north end */}
      <mesh material={firnM(L / 6, 1)} position={[ST.x1, ST.wallH / 2, (zN + zF) / 2]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[L, ST.wallH + 0.4]} /></mesh>
      <mesh material={firnM(L / 6, 1)} position={[ST.x0, ST.wallH / 2, (zN + zF) / 2]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[L, ST.wallH + 0.4]} /></mesh>
      <mesh material={firnM(2, 2)} position={[100, 4, zN]} rotation={[0, Math.PI, 0]} receiveShadow><planeGeometry args={[ST.x1 - ST.x0, 8]} /></mesh>
      {/* the corrugated arch, with the hole for the shaft, and its bolted ribs */}
      {[geoA, geoB, geoC1, geoC2].map((g, i) => <mesh key={i} geometry={g} material={corr} receiveShadow />)}
      {Array.from({ length: Math.floor(L / 2.4) }, (_, i) => { const z = zN - 0.3 - i * 2.4; if (Math.abs(z - sh.z) < sh.w / 2 + 0.1) return null; return <mesh key={'rib' + i} material={steelM()} position={[100, ST.wallH, z]} rotation={[0, 0, 0]}><torusGeometry args={[ST.r - 0.04, 0.05, 6, 40, Math.PI]} /></mesh>; })}
      {/* the steel base plates where the arch meets the walls */}
      {[ST.x0 + 0.1, ST.x1 - 0.1].map((x) => <Box key={x} p={[x, ST.wallH, (zN + zF) / 2]} s={[0.25, 0.14, L]} m={steelM()} />)}
      {/* services along the right wall: two lagged pipes on brackets, a cable tray, junction boxes, extinguishers */}
      {[2.55, 2.85].map((y, k) => <Cyl key={y} p={[ST.x1 - 0.28 - k * 0.05, y, (zN + zF) / 2]} r0={0.07 + k * 0.02} h={L} rot={[Math.PI / 2, 0, 0]} m={tm('lagging' + k, null, { color: k ? '#C8C0A8' : '#8A8E92', rough: k ? 0.9 : 0.4, metal: k ? 0 : 0.6 })} seg={12} />)}
      <Box p={[ST.x1 - 0.2, 3.2, (zN + zF) / 2]} s={[0.3, 0.04, L]} m={steelM()} />
      {Array.from({ length: Math.floor(L / 3) }, (_, i) => <Box key={'br' + i} p={[ST.x1 - 0.18, 2.75, zN - 1 - i * 3]} s={[0.36, 0.06, 0.06]} m={steelM()} />)}
      {Array.from({ length: 9 }, (_, i) => <group key={'jb' + i} position={[ST.x1 - 0.1, 1.7, -2 - i * 9.3]}>
        <Box p={[0, 0, 0]} s={[0.16, 0.42, 0.32]} m={paintM('#5A6A5A', 1, 1, 0.3)} />
        <Box p={[-0.09, 0.08, 0]} s={[0.02, 0.06, 0.2]} m={blackM()} cast={false} />
        {i % 2 === 0 && <Cyl p={[-0.05, -0.85, 0.5]} r0={0.07} h={0.5} m={paintM('#B8262E', 1, 1, 0.3)} />}
      </group>)}
      {/* drums and crates stored along the wall */}
      {[-7.2, -9.0, -23.8, -44.0, -58].map((z, i) => <Drum key={'dr' + i} p={[ST.x1 - 0.45, 0, z]} r={[0, i, 0]} col={i % 2 ? '#5A6A3A' : '#3A4A6A'} />)}
      {[[-17.6, 0.2, 'U.S.'], [-33.4, -0.2, 'RATIONS'], [-49.5, 0.1, 'U.S.'], [-64, 0, '']].map(([z, r, tx], i) => <Crate key={'cr' + i} p={[ST.x1 - 0.6, 0, z as number]} s={[0.9, 0.7, 0.7]} r={r as number} txt={tx as string} />)}
      {/* the huts */}
      {HUTS.map(([z0, z1, name], i) => <Hut key={i} z0={z0} z1={z1} name={name} i={i} t={t} cam={cam} warp={name === 'MESS' && n === 13 ? 1 : 0} />)}
      {/* bulbs on drop cables, the cable run along the arch crown */}
      {BULBS.map((b, i) => <Bulb key={i} p={b} drop={archY(b[0]) - b[1]} cam={cam} />)}
      <Cyl p={[101.55, archY(101.55) - 0.05, (zN + zF) / 2]} r0={0.015} h={L} rot={[Math.PI / 2, 0, 0]} m={cableM()} seg={6} />
      <Shaft t={t} cam={cam} day={pal === 'shaft'} />
      {/* S2's crack, its frost falling; S15's bulge and the saw; S16's bulge behind the sergeant */}
      <Crack p={CRACK} k={crackK} s={1.5} />
      {n === 2 && t > T.eating && <Flakes c={[CRACK[0] - 0.4, 2.0, CRACK[2] - 2]} r={[0.35, 1.0, 2.2]} n={70} t={t} cam={cam} fall={1.1} s={0.03} o={0.8} />}
      <Bulge p={TRIM} r={0.75} out={trimOut} cut={trimCut} />
      <Bulge p={BULGE_S} r={0.85} out={bulgeS} />
      {n >= 16 && <Crack p={[ST.x1, 2.35, BULGE_S[2] + 1.6]} k={1} s={0.7} />}
      {/* the calendar on its post by the cutting face (S15): March, then April */}
      <group position={[ST.x1 - 0.5, 0, -28.2]}>
        <Box p={[0, 1.2, 0]} s={[0.12, 2.4, 0.12]} m={woodM('#5A4630')} />
        <mesh position={[-0.07, 1.65, 0.12]} rotation={[0, -0.6, 0]}><planeGeometry args={[0.34, 0.48]} /><meshStandardMaterial map={calTex(n === 15 && t > T.weeks ? 1 : 0)} roughness={0.7} /></mesh>
      </group>
      {eng && n === 7 && <Core a={handWorld(eng, cam, 'L', 0.06)} b={handWorld(eng, cam, 'R', 0.06)} />}
      {sol && n === 15 && (() => { const R = handWorld(sol, cam, 'R', 0.1); const on = (t > T.cut1 && t < T.weeks - 0.1) || t > T.cut2 ? 1 : 0; return <Saw at={R} to={[ST.x1 - 0.55 * (1 - trimCut), TRIM[1], TRIM[2]]} on={on} t={t} cam={cam} />; })()}
      {/* fine frost in the air, lit by the bulbs */}
      <Flakes c={[101.8, 2.5, cam[2] - 4]} r={[1.8, 2.2, 5]} n={70} t={t} cam={cam} fall={0.12} s={0.014} o={0.55} />
    </group>
  );
};
const calTex = (k: number) => ct('streetCal' + k, 256, 360, (g) => {
  g.fillStyle = '#F4F0E4'; g.fillRect(0, 0, 256, 360);
  g.fillStyle = '#2A4A7A'; g.fillRect(12, 12, 232, 120);
  g.fillStyle = '#E8ECF8'; g.beginPath(); g.moveTo(12, 132); g.lineTo(80, 70); g.lineTo(130, 110); g.lineTo(190, 50); g.lineTo(244, 120); g.lineTo(244, 132); g.fill();
  g.fillStyle = '#1A1A1A'; g.font = '900 34px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText(k ? 'APRIL 1962' : 'MARCH 1962', 128, 172);
  g.font = '700 18px "Open Sans", Arial'; for (let i = 0; i < 30; i++) g.fillText(String(i + 1), 34 + (i % 7) * 32, 206 + Math.floor(i / 7) * 32);
  g.strokeStyle = '#B8262E'; g.lineWidth = 3; for (let i = 0; i < (k ? 12 : 20); i++) { const x = 34 + (i % 7) * 32, y = 200 + Math.floor(i / 7) * 32; g.beginPath(); g.moveTo(x - 10, y - 12); g.lineTo(x + 10, y + 6); g.stroke(); }
});
