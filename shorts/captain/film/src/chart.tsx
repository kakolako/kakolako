// The island from high above, like a model on a table: a wooded island with its harbour, the mainland coast with its town, and the
// dotted line of the crossing between them. The line breaks on "cut off" (S17) and is drawn again by the little boat (S21).
// The shapes are invented; only the idea is real: an island a short boat ride from the mainland, and nothing else joining them.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, CHART, ISLE, MAIN, T, shotNo, cutOf, chartBoat, prog, sprog, rnd, clamp, smooth, lerp } from './cues';
import { tm } from './tex3';
import { Boat } from './sea';
import { isleY, nz } from './isle';
const mainY = (x: number, z: number) => { const shore = -6.6 + 0.5 * Math.sin(x * 0.7 + 0.5) + 0.25 * Math.sin(x * 1.9), k = smooth((shore - z) / 1.0); return -0.25 + k * (0.36 + 1.9 * smooth((shore - z - 0.8) / 6) * (1 + 0.6 * nz(x * 0.5, z * 0.5))); };
const geoOf = (f: (x: number, z: number) => number, x0: number, x1: number, z0: number, z1: number, n: number, m: number) => {
  const P: number[] = [], C: number[] = [], I: number[] = [], c = new THREE.Color(), d = new THREE.Color();
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, j / m), y = f(x, z); P.push(x, y, z); if (y < 0.09) c.set('#E2CFA0'); else c.set('#8CA85A').lerp(d.set('#4E7A44'), clamp((y - 0.15) / 0.5)).lerp(d.set('#8A8A78'), clamp((y - 1.7) / 0.8)); c.multiplyScalar(0.88 + rnd(i * 3 + j * 17) * 0.2); C.push(c.r, c.g, c.b); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
};
const inst = (geo: THREE.BufferGeometry, list: { p: V3; s: V3; r: number; c: string }[]) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.85, flatShading: true }), list.length), o = new THREE.Object3D(), c = new THREE.Color(); list.forEach((q, i) => { o.position.set(...q.p); o.scale.set(...q.s); o.rotation.set(0, q.r, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(q.c)); }); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; return m; };
export const Chart: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const n = shotNo(t), b = chartBoat(t);
  const G = useMemo(() => {
    const isle = geoOf(isleY, -0.8, 6.8, 1.6, 9.6, 120, 126), main = geoOf(mainY, -14, 14, -22, -5.4, 170, 110);
    const trees: { p: V3; s: V3; r: number; c: string }[] = [], houses: typeof trees = [], roofs: typeof trees = [];
    for (let i = 0; i < 2600 && trees.length < 620; i++) { const on = rnd(i * 1.1) < 0.45, x = on ? rnd(i * 2.3) * 7 - 0.5 : (rnd(i * 2.3) - 0.5) * 24, z = on ? 2 + rnd(i * 3.7) * 7.4 : -7.4 - rnd(i * 3.7) * 9, y = on ? isleY(x, z) : mainY(x, z); if (y < 0.24 || (on && Math.hypot(x - 2.75, z - 5.35) < 0.95) || Math.hypot(x + CHART[0] - ISLE[0], z - ISLE[2]) < 1.15 || (!on && Math.hypot(x + CHART[0] - MAIN[0], z - MAIN[2]) < 2.0)) continue; const s = 0.09 + rnd(i * 5) * 0.08; trees.push({ p: [x, y + s * 1.1, z], s: [s, s * 2.6, s], r: i, c: ['#3A6A3E', '#2F5A38', '#4A7A42'][i % 3] }); }
    const put = (cx: number, cz: number, k: number, sp: number, f: (x: number, z: number) => number, sd: number) => { for (let i = 0; i < k; i++) { const x = cx + (rnd(sd + i * 1.3) - 0.5) * sp, z = cz + (rnd(sd + i * 2.7) - 0.5) * sp * 0.6, y = f(x, z); if (y < 0.08) continue; const s = 0.09 + rnd(sd + i * 4) * 0.05, h = 0.1 + rnd(sd + i * 6) * 0.07, r = rnd(i) * 0.6; houses.push({ p: [x, y + h / 2, z], s: [s * 1.5, h, s], r, c: '#F2EADA' }); roofs.push({ p: [x, y + h + 0.035, z], s: [s * 1.2, 0.09, s * 0.95], r: r + Math.PI / 4, c: ['#3E5470', '#A84A34', '#5A5E66'][i % 3] }); } };
    put(ISLE[0] - CHART[0] + 0.5, ISLE[2] + 0.75, 34, 2.0, isleY, 5); put(MAIN[0] - CHART[0] - 0.2, MAIN[2] - 1.2, 90, 5.0, mainY, 91);
    return { isle, main, trees: inst(new THREE.ConeGeometry(1, 1, 7), trees), houses: inst(new THREE.BoxGeometry(1, 1, 1), houses), roofs: inst(new THREE.ConeGeometry(1, 1, 4), roofs) };
  }, []);
  const lm = tm('chLand', null, { rough: 0.95, vc: true });
  // the dotted crossing
  const A: V3 = [ISLE[0] - 0.75 - CHART[0], 0.07, ISLE[2] - 1.2], B: V3 = [MAIN[0] + 0.55 - CHART[0], 0.07, MAIN[2] + 1.1], N = 17;
  const show = n === 17 ? sprog(t, T.knew - 0.15, T.lose) : 1, broke = n === 17 ? sprog(t, T.cut, T.cut + 0.3) : 0;
  const L = n === 21 ? prog(t, cutOf(21), cutOf(22)) : 0;

  return (
    <group>
      <group position={CHART}>
        <mesh geometry={G.isle} material={lm} castShadow receiveShadow /><mesh geometry={G.main} material={lm} castShadow receiveShadow />
        <primitive object={G.trees} /><primitive object={G.houses} /><primitive object={G.roofs} />
        {/* small piers */}
        <mesh position={[ISLE[0] - CHART[0] - 0.25, 0.09, ISLE[2] - 0.55]} material={tm('chPier', null, { color: '#D8D4C8', rough: 0.9 })} castShadow><boxGeometry args={[0.1, 0.07, 0.9]} /></mesh>
        <mesh position={[MAIN[0] - CHART[0] + 0.5, 0.09, MAIN[2] + 0.2]} material={tm('chPier', null, { color: '#D8D4C8', rough: 0.9 })} castShadow><boxGeometry args={[0.14, 0.07, 1.2]} /></mesh>
        {Array.from({ length: N }, (_, i) => { const u = i / (N - 1); if (u > show) return null; const far = broke * (0.35 + rnd(i * 3) * 0.5), x = lerp(A[0], B[0], u), z = lerp(A[2], B[2], u), dx = B[0] - A[0], dz = B[2] - A[2]; return <mesh key={i} position={[x + far * (rnd(i) - 0.5) * 1.6, 0.075 - broke * 0.24 * (0.4 + rnd(i * 7)), z + far * (rnd(i * 5) - 0.5) * 1.2]} rotation={[0, Math.atan2(-dz, dx) + broke * (rnd(i) - 0.5) * 3, 0]} material={tm(broke > 0.02 ? 'chDashR' : 'chDash', null, broke > 0.02 ? { color: '#E8402A', emissive: '#E8301A', emi: 0.7 } : { color: '#FFFFFF', emissive: n === 21 ? '#FFD870' : '#FFFFFF', emi: 0.55 })}><boxGeometry args={[0.36, 0.03, 0.1]} /></mesh>; })}
      </group>
      {b.s > 0.02 && b.p[1] > -0.4 && <Boat b={{ p: b.p, yaw: b.yaw, pitch: 0, roll: 0.05 * Math.sin(t * 5), speed: 0, s: b.s }} t={t} cam={cam} simple cargo={n === 21 && Math.floor(L * 6) % 2 === 1} />}
    </group>
  );
};
