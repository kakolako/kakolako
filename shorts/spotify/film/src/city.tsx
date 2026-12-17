// Stockholm's old town at night, from the air, in winter: narrow streets of ochre, oxblood and yellow houses with snowy tin
// roofs and chimneys, a copper church spire, a quay on black water, Christmas lights strung across the alleys, snow falling.
// Over it, the hidden mechanism: green arcs jump window to window as one computer hands pieces of a song to a stranger's.
// S24 adds the plain modern server building at the edge, sending out only a thin trickle.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, CITY, SERVER_BLDG, T, prog, rnd, shotNo, clamp } from './cues';
import { tm, gm } from './tex3';
import { glowTex } from './tex2';
import { facadeTex, facadeEmiTex, tinRoofTex, cobblesTex } from './texkit';
import { Actor } from './cast';

const CX = CITY[0];
const SB: V3 = [SERVER_BLDG[0] - CX, 0, SERVER_BLDG[2]];
const QUAY = 1.2;   // street level above the water
const WATER_Z = 12;   // the quay edge; water toward +z

export const cityFx = (t: number): { pos: V3; col: string; i: number; rim?: number; shadow?: boolean; cardCol?: string }[] => {
  const n = shotNo(t);
  return [
    { pos: [CX - 30, 70, 40], col: '#8A9AFF', i: 4200, shadow: true },
    { pos: [CX + 2, 9, -2], col: '#FFB060', i: 260 },
    { pos: [CX - 20, 12, -20], col: '#FFB060', i: 160 + 0 * prog(t, T.computer, T.pieces) },
    { pos: [SERVER_BLDG[0], 18, SERVER_BLDG[2] + 4], col: '#B8D0FF', i: n === 24 ? 260 : 60 },
  ];
};

type Bldg = { x: number; z: number; w: number; d: number; h: number; seed: number; ry: number };
// the street grid: blocks of houses, a little plaza with the church, the server building at the east edge
const buildCity = (): Bldg[] => {
  const out: Bldg[] = [];
  let seed = 1;
  for (let bx = -40; bx <= 52; bx += 14) for (let bz = -50; bz <= 4; bz += 13) {
    const cx = bx, cz = bz;
    if (Math.abs(cx - 0) < 7 && Math.abs(cz + 11) < 6) continue;   // the church plaza
    if (Math.abs(cx - SB[0]) < 8 && Math.abs(cz - SB[2]) < 8) continue;   // the server building's lot
    // each block: a ring of 2-4 narrow houses along each street side
    const nx = 2 + (rnd(seed) < 0.5 ? 1 : 0);
    for (let i = 0; i < nx; i++) for (let j = 0; j < 2; j++) {
      const w = 11 / nx, d = 5;
      const h = 9 + rnd(seed * 3 + i) * 7;
      out.push({ x: cx - 5.5 + w * (i + 0.5), z: cz - 2.5 + j * 5, w: w - 0.15, d, h, seed: seed++ % 6 + 6 * ((seed * 7) % 3), ry: 0 });
    }
  }
  return out;
};

const Facades: React.FC<{ b: Bldg[]; on: number }> = ({ b, on }) => {
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const mats = useMemo(() => {
    const m = new Map<number, THREE.MeshStandardMaterial>();
    for (const bb of b) if (!m.has(bb.seed)) {
      const tex = facadeTex(bb.seed), emi = facadeEmiTex(bb.seed);
      m.set(bb.seed, new THREE.MeshStandardMaterial({ map: tex, emissiveMap: emi, emissive: new THREE.Color('#FFFFFF'), emissiveIntensity: 2.2, roughness: 0.85, bumpMap: tex, bumpScale: 0.6 }));
    }
    return m;
  }, [b]);
  const top = tm('flatTop', null, { color: '#3A3440', rough: 0.9 });
  for (const m of mats.values()) m.emissiveIntensity = 1.0 + on * 0.5;
  return (
    <group>
      {b.map((bb, i) => {
        const fm = mats.get(bb.seed)!;
        return <mesh key={i} geometry={geo} position={[bb.x, QUAY + bb.h / 2, bb.z]} scale={[bb.w, bb.h, bb.d]} material={[fm, fm, top, top, fm, fm]} castShadow receiveShadow />;
      })}
    </group>
  );
};
// gable roofs (triangular prisms along x) under snow, a chimney or two with a wisp of smoke-glow
const Roofs: React.FC<{ b: Bldg[] }> = ({ b }) => {
  const geo = useMemo(() => { const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 3, 1); g.rotateZ(Math.PI / 2); g.rotateX(-Math.PI / 2); return g; }, []);
  const roof = useMemo(() => tm('tinroof', tinRoofTex(), { rough: 0.6, bump: 0.8 }), []);
  const brick = tm('chimney', null, { color: '#8A3A2A', rough: 0.9 });
  return (
    <group>
      {b.map((bb, i) => {
        const rh = 2.2 + rnd(i + 50) * 1.2;
        return (
          <group key={i}>
            <mesh geometry={geo} material={roof} position={[bb.x, QUAY + bb.h + rh * 0.25, bb.z]} scale={[bb.w + 0.3, rh * 1.33, bb.d * 1.16]} castShadow receiveShadow />
            {rnd(i + 70) < 0.6 && <mesh material={brick} position={[bb.x + (rnd(i + 90) - 0.5) * bb.w * 0.6, QUAY + bb.h + rh * 0.6, bb.z + (rnd(i + 91) - 0.5) * 1.5]} castShadow><boxGeometry args={[0.7, 1.6, 0.7]} /></mesh>}
          </group>
        );
      })}
    </group>
  );
};
// the church: a square ochre tower, a clock, a green copper spire with a gold ball
const Church: React.FC = () => {
  const ochre = tm('churchOchre', null, { color: '#C88A48', rough: 0.85 });
  const copper = tm('copper', null, { color: '#5A9A84', rough: 0.5, metal: 0.4 });
  return (
    <group position={[0, QUAY, -11]}>
      <mesh material={ochre} position={[0, 11, 0]} castShadow receiveShadow><boxGeometry args={[5, 22, 5]} /></mesh>
      <mesh material={tm('churchBody', null, { color: '#B87A40', rough: 0.85 })} position={[0, 7, 5]} castShadow receiveShadow><boxGeometry args={[7, 14, 9]} /></mesh>
      <mesh material={tm('tinroof', tinRoofTex(), { rough: 0.6, bump: 0.8 })} position={[0, 15.6, 5]} rotation={[0, 0, 0]} scale={[7.6, 4, 10]} castShadow><cylinderGeometry args={[0.5, 0.5, 1, 3, 1]} /></mesh>
      <mesh material={copper} position={[0, 22.6, 0]} castShadow><boxGeometry args={[5.4, 1.2, 5.4]} /></mesh>
      <mesh material={copper} position={[0, 30, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[3.4, 14, 4]} /></mesh>
      <mesh position={[0, 37.4, 0]}><sphereGeometry args={[0.4, 12, 10]} /><meshStandardMaterial color="#FFD86A" metalness={1} roughness={0.2} emissive="#FFB040" emissiveIntensity={1} /></mesh>
      {[0, 1, 2, 3].map((k) => <group key={k} rotation={[0, (k * Math.PI) / 2, 0]}><mesh position={[0, 18, 2.52]}><circleGeometry args={[1.3, 32]} /><meshStandardMaterial color="#F4EAD0" emissive="#FFD890" emissiveIntensity={0.8} /></mesh>
        <mesh position={[0.3, 18.3, 2.54]} rotation={[0, 0, -0.9]}><planeGeometry args={[0.14, 1.0]} /><meshBasicMaterial color="#1A1A1A" /></mesh><mesh position={[-0.25, 17.85, 2.54]} rotation={[0, 0, 1.2]}><planeGeometry args={[0.16, 0.7]} /><meshBasicMaterial color="#1A1A1A" /></mesh>
        {[-1.2, 1.2].map((x) => <mesh key={x} position={[x, 13, 2.52]}><planeGeometry args={[0.9, 3]} /><meshStandardMaterial color="#2A1A12" emissive="#FFB060" emissiveIntensity={0.6} /></mesh>)}</group>)}
    </group>
  );
};
// the server building: plain concrete, ribbon windows lit cold blue-white, roof plant and an antenna mast with a red light
const ServerBldg: React.FC<{ t: number }> = ({ t }) => {
  const conc = tm('concrete', null, { color: '#7A7C86', rough: 0.8 });
  return (
    <group position={[SB[0], QUAY, SB[2]]}>
      <mesh material={conc} position={[0, 7, 0]} castShadow receiveShadow><boxGeometry args={[12, 14, 11]} /></mesh>
      {Array.from({ length: 5 }, (_, f) => [0, 1, 2, 3].map((side) => (
        <group key={f + '_' + side} rotation={[0, (side * Math.PI) / 2, 0]}>
          <mesh position={[0, 2 + f * 2.6, (side % 2 ? 6 : 5.5) + 0.02]}><planeGeometry args={[side % 2 ? 9.6 : 10.6, 0.9]} /><meshStandardMaterial color="#0A1020" emissive="#B8D8FF" emissiveIntensity={1.2 + 0.4 * Math.sin(f * 2 + side)} /></mesh>
        </group>
      )))}
      <mesh material={tm('plant', null, { color: '#5A5C66', rough: 0.6, metal: 0.4 })} position={[-2.5, 14.8, -1]} castShadow><boxGeometry args={[4, 1.6, 3]} /></mesh>
      <mesh material={tm('plant', null, { color: '#5A5C66', rough: 0.6, metal: 0.4 })} position={[3, 14.6, 2]} castShadow><boxGeometry args={[3, 1.2, 2.4]} /></mesh>
      <mesh position={[3.5, 19, -3]}><cylinderGeometry args={[0.12, 0.2, 9, 6]} /><meshStandardMaterial color="#B8BCC4" metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[3.5, 23.6, -3]}><sphereGeometry args={[0.3, 10, 8]} /><meshStandardMaterial color="#FF2A2A" emissive="#FF2A2A" emissiveIntensity={Math.sin(t * 3) > 0 ? 12 : 1} /></mesh>
      <mesh position={[0, 14.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[11.6, 10.6]} /><meshStandardMaterial color="#E8ECF4" roughness={0.7} /></mesh>
    </group>
  );
};
// green arcs: window to window, pieces of songs travelling along them
type Arc = { a: V3; b: V3; curve: THREE.QuadraticBezierCurve3; t0: number; srv: boolean };
const makeArcs = (b: Bldg[]): Arc[] => {
  const arcs: Arc[] = [];
  const pick = (k: number): V3 => { const bb = b[Math.floor(rnd(k) * b.length)]; return [bb.x + (rnd(k + 1) - 0.5) * bb.w * 0.7, QUAY + 2 + rnd(k + 2) * (bb.h - 3), bb.z + bb.d / 2 + 0.05]; };
  let k = 11;
  while (arcs.length < 46) {
    const a = pick(k), bb = pick(k + 5); k += 13;
    const d = Math.hypot(a[0] - bb[0], a[2] - bb[2]);
    if (d < 8 || d > 34) continue;
    if (Math.abs(a[0]) > 44 || Math.abs(bb[0]) > 44 || a[2] < -44 || bb[2] < -44) continue;
    const mid = new THREE.Vector3((a[0] + bb[0]) / 2, Math.max(a[1], bb[1]) + 6 + d * 0.35, (a[2] + bb[2]) / 2);
    arcs.push({ a, b: bb, curve: new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), mid, new THREE.Vector3(...bb)), t0: arcs.length * 0.075, srv: false });
  }
  // the server building's trickle: three arcs only
  for (let i = 0; i < 3; i++) {
    const a: V3 = [SB[0] - 4 + i * 2, QUAY + 12, SB[2] + 5.6], tb = b.filter((x) => Math.abs(x.x - SB[0]) < 26 && Math.abs(x.x - SB[0]) > 10)[i * 3 + 2];
    const bb: V3 = [tb.x, QUAY + tb.h * 0.6, tb.z + tb.d / 2];
    const mid = new THREE.Vector3((a[0] + bb[0]) / 2, Math.max(a[1], bb[1]) + 10, (a[2] + bb[2]) / 2);
    arcs.push({ a, b: bb, curve: new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), mid, new THREE.Vector3(...bb)), t0: 0.4 + i * 0.3, srv: true });
  }
  return arcs;
};
const Arcs: React.FC<{ t: number; arcs: Arc[] }> = ({ t, arcs }) => {
  const n = shotNo(t);
  const geos = useMemo(() => arcs.map((a) => [new THREE.TubeGeometry(a.curve, 48, a.srv ? 0.05 : 0.09, 6, false), new THREE.TubeGeometry(a.curve, 48, a.srv ? 0.18 : 0.38, 6, false)]), [arcs]);
  const pieces = useMemo(() => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.55, 0.12), new THREE.MeshBasicMaterial({ color: '#C8FFD8', toneMapped: false }), arcs.length * 3); m.frustumCulled = false; return m; }, [arcs]);
  const core = useMemo(() => new THREE.MeshBasicMaterial({ color: '#5AFF9A', toneMapped: false, transparent: true }), []);
  const halo = useMemo(() => new THREE.MeshBasicMaterial({ color: '#1DB954', toneMapped: false, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }), []);
  const srvCore = useMemo(() => new THREE.MeshBasicMaterial({ color: '#B8D8FF', toneMapped: false, transparent: true }), []);
  // S23: arcs draw on from "Your computer" to "strangers"; S24: all up, the trickle from the server building added
  const t0 = n === 23 ? T.computer - 0.1 : -99;
  const o = new THREE.Object3D();
  let pi = 0;
  const els = arcs.map((a, i) => {
    const show = a.srv ? (n === 24 ? 1 : 0) : 1;
    const k = n === 23 ? clamp((t - t0 - a.t0 * 0.9) / 0.5, 0, 1) : 1;
    const draw = show * k;
    const [g1, g2] = geos[i];
    const cnt = g1.index!.count, cnt2 = g2.index!.count;
    g1.setDrawRange(0, Math.floor((draw * cnt) / 36) * 36); g2.setDrawRange(0, Math.floor((draw * cnt2) / 36) * 36);
    for (let p = 0; p < 3; p++) {
      const ok = draw >= 1 && (!a.srv || p === 0);
      const u = ok ? ((t * (a.srv ? 0.25 : 0.45) + p / 3 + rnd(i) * 0.5) % 1) : 0;
      const pt = a.curve.getPoint(u);
      o.position.copy(pt); o.lookAt(pt.x, pt.y, pt.z + 10); o.rotation.z = t * 2 + i; o.scale.setScalar(ok ? (a.srv ? 0.7 : 1) : 0); o.updateMatrix(); pieces.setMatrixAt(pi++, o.matrix);
    }
    return draw > 0 ? <group key={i}><mesh geometry={g1} material={a.srv ? srvCore : core} /><mesh geometry={g2} material={halo} /></group> : null;
  });
  pieces.instanceMatrix.needsUpdate = true;
  return <group>{els}<primitive object={pieces} />{/* window flashes where an arc lands */}
    {arcs.map((a, i) => { const k = n === 23 ? clamp((t - t0 - a.t0 * 0.9) / 0.5, 0, 1) : (a.srv && n !== 24 ? 0 : 1); return k > 0 ? <group key={'f' + i}><mesh position={a.a} material={gm('winFlash', glowTex(), '#5AFF9A', 0.5)}><planeGeometry args={[2.4, 2.4]} /></mesh><mesh position={a.b} material={gm('winFlash', glowTex(), '#5AFF9A', 0.5 * k)}><planeGeometry args={[2.4, 2.4]} /></mesh></group> : null; })}
  </group>;
};
// Christmas lights strung across the alleys, and street lamps
const Lights: React.FC<{ b: Bldg[] }> = ({ b }) => {
  const mesh = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let bx = -40; bx <= 52; bx += 14) for (let bz = -50; bz <= 4; bz += 13) {
      if (rnd(bx * 3 + bz) < 0.35) continue;
      const x0 = bx + 5.5, x1 = bx + 8.5, z = bz + (rnd(bx + bz) - 0.5) * 6, y = QUAY + 5 + rnd(bx - bz) * 2;
      for (let s = 0; s <= 12; s++) { const u = s / 12; pts.push(new THREE.Vector3(x0 + (x1 - x0) * u, y - Math.sin(u * Math.PI) * 0.8, z)); }
      const z0 = bz + 2.5, z1 = bz + 10.5, x = bx + (rnd(bx * 2 + bz) - 0.5) * 8, y2 = QUAY + 4.5 + rnd(bx + bz * 2) * 2;
      for (let s = 0; s <= 20; s++) { const u = s / 20; pts.push(new THREE.Vector3(x, y2 - Math.sin(u * Math.PI) * 1.0, z0 + (z1 - z0) * u)); }
    }
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 6, 5), new THREE.MeshBasicMaterial({ color: '#FFD890', toneMapped: false }), pts.length);
    const o = new THREE.Object3D(); pts.forEach((p, i) => { o.position.copy(p); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.instanceMatrix.needsUpdate = true; return m;
  }, []);
  void b;
  return <primitive object={mesh} />;
};
const Snow: React.FC<{ t: number }> = ({ t }) => {
  const mesh = useMemo(() => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 5, 4), new THREE.MeshBasicMaterial({ color: '#F4F6FF', transparent: true, opacity: 0.85 }), 1600); m.frustumCulled = false; return m; }, []);
  const o = new THREE.Object3D();
  for (let i = 0; i < 1600; i++) {
    const x = -50 + rnd(i) * 110, z = -50 + rnd(i + 3) * 100, y = 60 - ((t * (2 + rnd(i + 5) * 1.5) + rnd(i + 7) * 60) % 60);
    o.position.set(x + Math.sin(t * 0.7 + i) * 0.6, y, z); o.scale.setScalar(0.6 + rnd(i + 9) * 0.9); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

export const City: React.FC<{ t: number; cam: V3; actors?: Actor[] }> = ({ t }) => {
  const b = useMemo(buildCity, []);
  const arcs = useMemo(() => makeArcs(b), [b]);
  const cob = useMemo(() => tm('cobbles', cobblesTex(), { rough: 0.8, rep: [30, 20], bump: 0.8 }), []);
  return (
    <group position={CITY}>
      {/* black water with the quay; the reflection comes from LightPost's mirror on 'canal' */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, WATER_Z + 60]} material={tm('canal', null, { color: '#0A0E1E', rough: 0.08, metal: 0.3 })} receiveShadow><planeGeometry args={[400, 120]} /></mesh>
      <mesh material={cob} rotation={[-Math.PI / 2, 0, 0]} position={[6, QUAY, -24]} receiveShadow><planeGeometry args={[140, 72]} /></mesh>
      <mesh material={tm('quayStone', null, { color: '#4A4652', rough: 0.85 })} position={[6, QUAY / 2, WATER_Z]} receiveShadow><boxGeometry args={[140, QUAY, 0.6]} /></mesh>
      <mesh material={tm('quaySnow', null, { color: '#E8ECF4', rough: 0.7 })} position={[6, QUAY + 0.02, WATER_Z - 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[140, 4]} /></mesh>
      {/* quay lamps reflected in the water */}
      {Array.from({ length: 12 }, (_, i) => <group key={i} position={[-44 + i * 9, QUAY, WATER_Z - 1]}><mesh position={[0, 2, 0]}><cylinderGeometry args={[0.07, 0.1, 4, 6]} /><meshStandardMaterial color="#1A1A20" /></mesh><mesh position={[0, 4.1, 0]}><sphereGeometry args={[0.28, 12, 10]} /><meshStandardMaterial color="#FFF0D0" emissive="#FFC070" emissiveIntensity={10} /></mesh><mesh position={[0, 4.1, 0.3]} material={gm('lampG', glowTex(), '#FFB060', 0.5)}><planeGeometry args={[3, 3]} /></mesh></group>)}
      {/* two boats moored, cabin windows lit */}
      {[[-14, 17], [20, 19]].map(([x, z], i) => <group key={i} position={[x, 0.3, z]} rotation={[0, 0.1 - i * 0.2, 0]}><mesh scale={[1, 0.5, 0.3]} castShadow material={tm('hull' + i, null, { color: i ? '#1E2A4A' : '#E8E4DA', rough: 0.4 })}><sphereGeometry args={[5, 20, 10]} /></mesh><mesh position={[0.5, 1.6, 0]} material={tm('cabin', null, { color: '#F4F0E6', rough: 0.5 })} castShadow><boxGeometry args={[4, 1.4, 2]} /></mesh>{[-1, 0, 1].map((k) => <mesh key={k} position={[0.5 + k * 1.2, 1.7, 1.01]}><planeGeometry args={[0.7, 0.5]} /><meshStandardMaterial color="#FFC46A" emissive="#FFC46A" emissiveIntensity={4} /></mesh>)}</group>)}
      <Facades b={b} on={prog(t, T.computer, T.pieces)} />
      <Roofs b={b} />
      <Church />
      <ServerBldg t={t} />
      <Lights b={b} />
      <Arcs t={t} arcs={arcs} />
      <Snow t={t} />
    </group>
  );
};
