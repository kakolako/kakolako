// The pirate site's server hall (a Stockholm hosting company's room, 2006). Two rows of 42U racks face a perforated cold aisle;
// cable trays overhead, a CRAC unit and the door at the far end. Raid (S1): ceiling lights off, the police's torches and a blue
// strobe from the street through the door, servers pulled out of the racks and stacked on a cart. After (S14-S15): the tubes on,
// new servers going in, the LEDs waking row by row, the console counting users.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, RACK, rackZ, SRV_CEIL, SRV_WALL_X, SRV_BACK, CART, T, clamp, rnd, palIdOf, shotNo, prog } from './cues';
import { tm, gm } from './tex3';
import { glowTex } from './tex2';
import { floorTileTex, rackFrontTex, blockWallTex, counterTex, RACK_LAYOUT } from './texkit';
import { Actor, handWorld } from './cast';
import { Motes, Beam } from './lookworld';

const U = RACK.h / 42.5;
// every rack in both rows: side -1 = left row (front faces +x), +1 = right row (front faces -x)
const RACKS: { side: -1 | 1; i: number; seed: number }[] = [];
for (const side of [-1, 1] as const) for (let i = 0; i < RACK.n; i++) RACKS.push({ side, i, seed: (side + 2) * 31 + i });
const rackFrontX = (side: number) => side * RACK.x;

// the LEDs: three per server (power, disk, network) on the bezel; colour and blink by hash, everything a function of t
type Led = { p: V3; col: THREE.Color; rate: number; ph: number; row: number; kind: number };
const LEDS: Led[] = (() => {
  const out: Led[] = [];
  for (const r of RACKS) {
    for (const [u0, sz, kind] of RACK_LAYOUT(r.seed)) {
      if (kind < 0) continue;
      const y = (u0 - 1 + sz * 0.5) * U + 0.03;
      for (let k = 0; k < 3; k++) {
        const zLocal = -RACK.w / 2 + 0.06 + k * 0.022 + (k === 2 ? 0.38 : 0);
        const x = rackFrontX(r.side) - r.side * 0.004, z = rackZ(r.i) + zLocal * -r.side;
        const c = k === 0 ? '#3CFF6A' : k === 1 ? (rnd(r.seed + u0) < 0.5 ? '#FFB43A' : '#3CFF6A') : '#4A9AFF';
        out.push({ p: [x, y, z], col: new THREE.Color(c), rate: 2 + rnd(r.seed * 3 + u0 + k) * 9, ph: rnd(r.seed + u0 * 7 + k) * 10, row: r.i, kind: k });
      }
    }
  }
  return out;
})();
const Leds: React.FC<{ t: number; awake: (row: number) => number }> = ({ t, awake }) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.004, 0.006, 0.006), new THREE.MeshBasicMaterial({ toneMapped: false }), LEDS.length);
    const o = new THREE.Object3D(); LEDS.forEach((l, i) => { o.position.set(...l.p); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.frustumCulled = false; return m;
  }, []);
  const c = new THREE.Color();
  LEDS.forEach((l, i) => {
    const on = l.kind === 0 ? 1 : (Math.sin(t * l.rate + l.ph) + Math.sin(t * l.rate * 2.3 + l.ph * 1.7)) > 0.2 ? 1 : 0.08;
    c.copy(l.col).multiplyScalar(6 * on * awake(l.row)); mesh.setColorAt(i, c);
  });
  mesh.instanceColor!.needsUpdate = true;
  return <primitive object={mesh} />;
};

// one rack: a steel frame (posts, top, bottom), side panels, the server faces, vertical cable managers with patch cables
const Rack: React.FC<{ side: -1 | 1; i: number; seed: number; raided: boolean }> = ({ side, i, seed, raided }) => {
  const steel = tm('rackSteel', null, { color: '#16161A', rough: 0.5, metal: 0.6 });
  const face = useMemo(() => new THREE.MeshStandardMaterial({ map: rackFrontTex(seed, raided), roughness: 0.55, metalness: 0.35, bumpMap: rackFrontTex(seed, raided), bumpScale: 1.2 }), [seed, raided]);
  const z = rackZ(i), xf = rackFrontX(side), xc = xf + side * RACK.d / 2;
  const cab = ['#2A6AD8', '#E8C83A', '#D83A3A', '#3AA85A', '#E8E8E8'];
  return (
    <group>
      {/* frame: four posts, top and plinth */}
      {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b], k) => <mesh key={k} material={steel} position={[xc + a * (RACK.d / 2 - 0.02), RACK.h / 2, z + b * (RACK.w / 2 - 0.02)]} castShadow receiveShadow><boxGeometry args={[0.04, RACK.h, 0.04]} /></mesh>)}
      <mesh material={steel} position={[xc, RACK.h + 0.03, z]} castShadow receiveShadow><boxGeometry args={[RACK.d, 0.06, RACK.w]} /></mesh>
      <mesh material={steel} position={[xc, 0.04, z]} receiveShadow><boxGeometry args={[RACK.d, 0.08, RACK.w]} /></mesh>
      <mesh material={steel} position={[xc + side * 0.02, RACK.h / 2, z]} receiveShadow><boxGeometry args={[RACK.d - 0.06, RACK.h, RACK.w - 0.06]} /></mesh>
      {/* the server faces */}
      <mesh material={face} position={[xf - side * 0.001, RACK.h / 2 + 0.01, z]} rotation={[0, side < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[RACK.w - 0.06, RACK.h - 0.02]} /></mesh>
      {/* the vertical cable manager on one side, with a bundle of patch cables dropping in loops */}
      <mesh material={steel} position={[xf + side * 0.04, RACK.h / 2, z + RACK.w / 2 - 0.035]} castShadow><boxGeometry args={[0.08, RACK.h, 0.05]} /></mesh>
      {Array.from({ length: 7 }, (_, k) => {
        const y = 0.25 + k * 0.26 + rnd(seed + k) * 0.08, col = cab[Math.floor(rnd(seed * 3 + k) * cab.length)];
        const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(xf - side * 0.01, y, z - 0.05 + rnd(k) * 0.1), new THREE.Vector3(xf - side * 0.06, y - 0.05, z + 0.12), new THREE.Vector3(xf - side * 0.02, y - 0.02, z + RACK.w / 2 - 0.04), new THREE.Vector3(xf + side * 0.02, y + 0.2, z + RACK.w / 2 - 0.03)]);
        return <mesh key={'c' + k} position={[0, 0, 0]} castShadow material={tm('cable' + col, null, { color: col, rough: 0.45 })}><tubeGeometry args={[curve, 16, 0.0045 + rnd(k + seed) * 0.002, 5, false]} /></mesh>;
      })}
      {/* the rack's label */}
      <mesh position={[xf - side * 0.002, RACK.h + 0.08, z]} rotation={[0, side < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}><planeGeometry args={[0.16, 0.05]} /><meshBasicMaterial color="#F4F0E0" /></mesh>
    </group>
  );
};

// a 2U server lying on the cart or on the floor (pulled in the raid)
const LooseServer: React.FC<{ p: V3; r?: number; seed: number }> = ({ p, r = 0, seed }) => (
  <group position={p} rotation={[0, r, 0]}>
    <mesh castShadow receiveShadow material={tm('srvBox' + (seed % 2), null, { color: seed % 2 ? '#2C2E34' : '#C8CACE', rough: 0.45, metal: 0.5 })}><boxGeometry args={[0.44, 0.088, 0.7]} /></mesh>
    <mesh position={[0, 0, 0.351]} material={tm('srvBez', null, { color: '#1A1A1E', rough: 0.4, metal: 0.3 })}><boxGeometry args={[0.43, 0.08, 0.004]} /></mesh>
    <mesh position={[0.16, 0.0, 0.354]}><planeGeometry args={[0.06, 0.012]} /><meshBasicMaterial color="#F4F0E0" /></mesh>
  </group>
);

export const srvFx = (t: number): { pos: V3; col: string; i: number; rim?: number; shadow?: boolean; cardCol?: string }[] => {
  const pal = palIdOf(t);
  if (pal === 'raid') {
    const strobe = 0.5 + 0.5 * Math.sin(t * 9.0);
    return [
      { pos: [0.45, 1.55, -4.35], col: '#F4F0FF', i: 2.0, rim: 2, shadow: true },                   // the torch, a hand's length in front of cop 2
      { pos: [0.0, 1.9, SRV_BACK + 0.6], col: '#3A5AFF', i: 6 * strobe + 0.6, rim: 2 },            // the blue strobe through the door
      { pos: [0.0, 2.65, SRV_BACK + 0.25], col: '#FF2A2A', i: 0.6 },                               // the EXIT sign
    ];
  }
  return [
    { pos: [0.0, SRV_CEIL - 0.1, -1.5], col: '#E8F0FF', i: 9, shadow: true },
    { pos: [0.0, SRV_CEIL - 0.1, -5.0], col: '#E8F0FF', i: 9 },
    { pos: [0.42, 1.25, -1.2], col: '#3CFF8A', i: 0.35 },                                            // the console's glow
  ];
};

export const ServerHall: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t, cam, actors }) => {
  const n = shotNo(t), raid = palIdOf(t) === 'raid';
  const floorM = useMemo(() => { const m = tm('srvFloor', floorTileTex(false), { rough: 0.32, metal: 0.1, rep: [12, 20], bump: 0.8 }); return m; }, []);
  const perfM = useMemo(() => tm('srvFloor', floorTileTex(true), { rough: 0.32, metal: 0.1, rep: [3, 20], bump: 0.8 }), []);
  const wallM = tm('srvWall', blockWallTex('#3E4458'), { rough: 0.85, rep: [3, 1.5], bump: 1.5 });
  const ceilM = tm('srvCeil', null, { color: '#2A2C34', rough: 0.9 });
  const tray = tm('tray', null, { color: '#D8B020', rough: 0.5 });
  // after the raid: rows wake from the far end toward the lens (one row about every 0.12 s from "raid" to "grew")
  const awake = (row: number) => (raid ? (row % 3 === 1 ? 0.25 : 1) : n === 14 ? clamp((t - T.raid - (RACK.n - 1 - row) * 0.12) / 0.06) : 1);
  const tubesOn = raid ? 0 : n === 14 ? clamp((t - T.raid) / 0.12) : 1;
  const torch = actors.find((a) => a.id.startsWith('cop2'));
  const th = torch ? handWorld(torch, cam, 'R', 0.08) : null;
  const users = n === 15 ? (t < T.m2 ? 1000000 + Math.floor(prog(t, T.m1, T.m1 + 0.6) * 37000) : t < T.m27 ? 2000000 + Math.floor(prog(t, T.m2, T.m2 + 0.6) * 21000) : 2700000 + Math.floor(prog(t, T.m27, T.m27 + 1.4) * 4400)) : 812000;
  const cnt = useMemo(() => counterTex(users, n === 15 ? (t < T.m2 ? 0.35 : t < T.m27 ? 0.65 : 1) : 0.2), [users, n === 15 ? (t < T.m2 ? 0 : t < T.m27 ? 1 : 2) : -1]);
  return (
    <group>
      {/* the raised floor: plain tiles under the racks, perforated in the cold aisle */}
      <mesh material={floorM} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -3.5]} receiveShadow><planeGeometry args={[SRV_WALL_X * 2, 12]} /></mesh>
      <mesh material={perfM} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, -3.5]} receiveShadow><planeGeometry args={[1.8, 12]} /></mesh>
      {/* walls and ceiling */}
      <mesh material={wallM} position={[-SRV_WALL_X, SRV_CEIL / 2, -3.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[12, SRV_CEIL]} /></mesh>
      <mesh material={wallM} position={[SRV_WALL_X, SRV_CEIL / 2, -3.5]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[12, SRV_CEIL]} /></mesh>
      <mesh material={wallM} position={[0, SRV_CEIL / 2, SRV_BACK]} receiveShadow><planeGeometry args={[SRV_WALL_X * 2, SRV_CEIL]} /></mesh>
      <mesh material={wallM} position={[0, SRV_CEIL / 2, 2.6]} rotation={[0, Math.PI, 0]}><planeGeometry args={[SRV_WALL_X * 2, SRV_CEIL]} /></mesh>
      <mesh material={ceilM} position={[0, SRV_CEIL, -3.5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[SRV_WALL_X * 2, 12]} /></mesh>
      {/* the door at the far end, open: the street's blue light pours in */}
      <mesh position={[0, 1.05, SRV_BACK + 0.01]}><planeGeometry args={[0.95, 2.1]} /><meshBasicMaterial color={raid ? '#0A1440' : '#14161E'} toneMapped={false} /></mesh>
      <mesh material={tm('doorFrame', null, { color: '#8A8E98', rough: 0.4, metal: 0.6 })} position={[0, 2.13, SRV_BACK + 0.03]}><boxGeometry args={[1.05, 0.06, 0.06]} /></mesh>
      {[-0.5, 0.5].map((x) => <mesh key={x} material={tm('doorFrame', null, { color: '#8A8E98', rough: 0.4, metal: 0.6 })} position={[x, 1.06, SRV_BACK + 0.03]}><boxGeometry args={[0.06, 2.12, 0.06]} /></mesh>)}
      <mesh material={tm('door', null, { color: '#5A5E6A', rough: 0.5, metal: 0.4 })} position={[0.88, 1.05, SRV_BACK + 0.45]} rotation={[0, 1.2, 0]} castShadow><boxGeometry args={[0.92, 2.08, 0.05]} /></mesh>
      {/* EXIT sign */}
      <mesh position={[0, 2.5, SRV_BACK + 0.06]}><boxGeometry args={[0.36, 0.14, 0.05]} /><meshStandardMaterial color="#1A0A0A" emissive="#FF2020" emissiveIntensity={raid ? 5 : 3} /></mesh>
      {/* the CRAC air handler on the back wall, right */}
      <group position={[2.4, 0, SRV_BACK + 0.5]}>
        <mesh castShadow receiveShadow material={tm('crac', null, { color: '#C8CCD2', rough: 0.5, metal: 0.3 })} position={[0, 1.0, 0]}><boxGeometry args={[1.6, 2.0, 0.85]} /></mesh>
        {Array.from({ length: 14 }, (_, k) => <mesh key={k} material={tm('cracSlot', null, { color: '#2A2C30', rough: 0.6 })} position={[0, 0.35 + k * 0.1, 0.43]}><boxGeometry args={[1.4, 0.03, 0.01]} /></mesh>)}
        <mesh position={[0.5, 1.75, 0.431]}><planeGeometry args={[0.24, 0.12]} /><meshStandardMaterial color="#0A1A10" emissive="#3CFF6A" emissiveIntensity={1.5} /></mesh>
      </group>
      {/* fire extinguisher by the door */}
      <group position={[-0.9, 0, SRV_BACK + 0.18]}>
        <mesh castShadow material={tm('ext', null, { color: '#C81E1E', rough: 0.35, metal: 0.2 })} position={[0, 0.32, 0]}><cylinderGeometry args={[0.08, 0.08, 0.6, 20]} /></mesh>
        <mesh material={tm('extTop', null, { color: '#1A1A1A', rough: 0.4, metal: 0.6 })} position={[0, 0.66, 0]}><cylinderGeometry args={[0.03, 0.05, 0.08, 12]} /></mesh>
      </group>
      {/* the racks and their LEDs */}
      {RACKS.map((r) => <Rack key={r.side + '_' + r.i} side={r.side} i={r.i} seed={r.seed} raided={raid && (r.i % 4 === 2 || r.i === 3)} />)}
      <Leds t={t} awake={awake} />
      {/* overhead: yellow fibre trays and black ladder racks over each row, the fluorescent troffers over the aisle */}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh material={tray} position={[sd * 1.45, 2.55, -3.6]} castShadow><boxGeometry args={[0.3, 0.1, 11]} /></mesh>
          <mesh material={tm('ladder', null, { color: '#1A1A1E', rough: 0.5, metal: 0.6 })} position={[sd * 1.45, 2.75, -3.6]} castShadow><boxGeometry args={[0.45, 0.04, 11]} /></mesh>
          {Array.from({ length: 16 }, (_, k) => <mesh key={k} material={tm('cable#1A1A1E', null, { color: '#1A1A22', rough: 0.5 })} position={[sd * 1.45 + (rnd(k + sd) - 0.5) * 0.3, 2.79, -3.6]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 11, 6]} /></mesh>)}
          {/* drops from the tray into the rack tops */}
          {Array.from({ length: RACK.n }, (_, k) => <mesh key={'d' + k} material={tray} position={[sd * 1.42, 2.32, rackZ(k)]}><boxGeometry args={[0.08, 0.36, 0.06]} /></mesh>)}
        </group>
      ))}
      {[-1.2, -3.6, -6.0].map((z) => (
        <group key={z} position={[0, SRV_CEIL - 0.03, z]}>
          <mesh material={tm('troffer', null, { color: '#B8BCC4', rough: 0.4, metal: 0.4 })}><boxGeometry args={[0.62, 0.05, 1.22]} /></mesh>
          <mesh position={[0, -0.03, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.56, 1.16]} /><meshStandardMaterial color="#0A0A0C" emissive="#E8F0FF" emissiveIntensity={tubesOn * 1.3 + 0.02} /></mesh>
        </group>
      ))}
      {/* the crash cart and its console: CRT monitor, keyboard, a coiled VGA cable */}
      <group position={CART}>
        <mesh castShadow receiveShadow material={tm('cart', null, { color: '#3A3E46', rough: 0.5, metal: 0.5 })} position={[0, 0.82, 0]}><boxGeometry args={[0.55, 0.03, 0.45]} /></mesh>
        <mesh castShadow receiveShadow material={tm('cart', null, { color: '#3A3E46', rough: 0.5, metal: 0.5 })} position={[0, 0.25, 0]}><boxGeometry args={[0.55, 0.03, 0.45]} /></mesh>
        {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b], k) => <mesh key={k} castShadow material={tm('cartLeg', null, { color: '#8A8E98', rough: 0.3, metal: 0.8 })} position={[a * 0.25, 0.45, b * 0.2]}><cylinderGeometry args={[0.012, 0.012, 0.8, 8]} /></mesh>)}
        {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b], k) => <mesh key={'w' + k} material={tm('wheel', null, { color: '#1A1A1A', rough: 0.7 })} position={[a * 0.25, 0.04, b * 0.2]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.035, 0.025, 14]} /></mesh>)}
        {/* the monitor faces the aisle entrance (+z) */}
        <group position={[0, 0.84, -0.04]} rotation={[0, -0.25, 0]}>
          <mesh castShadow material={tm('crtBody', null, { color: '#D8D4C8', rough: 0.5 })} position={[0, 0.2, -0.12]}><boxGeometry args={[0.4, 0.34, 0.36]} /></mesh>
          <mesh material={tm('crtBezel', null, { color: '#E4E0D4', rough: 0.45 })} position={[0, 0.2, 0.065]}><boxGeometry args={[0.42, 0.36, 0.03]} /></mesh>
          <mesh position={[0, 0.205, 0.081]}><planeGeometry args={[0.34, 0.26]} /><meshStandardMaterial map={cnt} emissiveMap={cnt} emissive="#FFFFFF" emissiveIntensity={raid ? 0.4 : 1.6} color="#000000" roughness={0.15} /></mesh>
          <mesh material={tm('crtBody', null, { color: '#D8D4C8', rough: 0.5 })} position={[0, 0.02, 0]}><boxGeometry args={[0.2, 0.04, 0.18]} /></mesh>
          <mesh material={tm('kbd', null, { color: '#2A2A2E', rough: 0.6 })} position={[0.02, 0.012, 0.2]} rotation={[0, 0.2, 0]}><boxGeometry args={[0.44, 0.022, 0.15]} /></mesh>
        </group>
      </group>
      {/* the raid: servers pulled and stacked on a flatbed trolley and on the floor, an evidence crate */}
      {raid && (
        <group>
          <group position={[0.35, 0, -6.1]} rotation={[0, 0.25, 0]}>
            <mesh castShadow receiveShadow material={tm('trolley', null, { color: '#2A5AA8', rough: 0.5, metal: 0.3 })} position={[0, 0.16, 0]}><boxGeometry args={[0.6, 0.04, 0.9]} /></mesh>
            {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b], k) => <mesh key={k} material={tm('wheel', null, { color: '#1A1A1A', rough: 0.7 })} position={[a * 0.24, 0.06, b * 0.38]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 0.04, 14]} /></mesh>)}
            <mesh material={tm('trolley', null, { color: '#2A5AA8', rough: 0.5, metal: 0.3 })} position={[0, 0.6, -0.44]}><boxGeometry args={[0.6, 0.9, 0.03]} /></mesh>
            {Array.from({ length: 5 }, (_, k) => <LooseServer key={k} p={[0.02 * Math.sin(k * 3), 0.225 + k * 0.09, 0.02 * Math.cos(k * 2)]} r={0.04 * Math.sin(k * 5)} seed={k} />)}
          </group>
          <LooseServer p={[0.55, 0.044, -2.2]} r={0.4} seed={3} />
          <LooseServer p={[0.6, 0.132, -2.22]} r={0.33} seed={4} />
          <group position={[-0.55, 0, -5.6]}>
            <mesh castShadow receiveShadow material={tm('crate', null, { color: '#5A6A3A', rough: 0.8 })} position={[0, 0.2, 0]}><boxGeometry args={[0.6, 0.4, 0.4]} /></mesh>
            <mesh position={[0, 0.25, 0.201]}><planeGeometry args={[0.32, 0.12]} /><meshBasicMaterial color="#E8E0C8" /></mesh>
          </group>
          {/* police tape across the far end of the aisle */}
          <mesh position={[0, 1.0, -7.6]} rotation={[0, 0, 0.04]}><planeGeometry args={[1.9, 0.07]} /><meshStandardMaterial color="#F0D020" emissive="#F0D020" emissiveIntensity={0.15} side={THREE.DoubleSide} /></mesh>
          {/* the torch: a black aluminium tube in cop 2's right hand, and its beam down the aisle */}
          {th && (
            <group>
              <mesh position={th} rotation={[0, 0, Math.PI / 2 - 0.2]} material={tm('torch', null, { color: '#1A1A1E', rough: 0.35, metal: 0.8 })}><cylinderGeometry args={[0.018, 0.022, 0.22, 12]} /></mesh>
              <mesh position={[th[0] - 0.11, th[1] + 0.02, th[2]]}><circleGeometry args={[0.02, 12]} /><meshBasicMaterial color="#FFFFFF" toneMapped={false} /></mesh>
              <Beam from={[th[0] - 0.1, th[1] + 0.02, th[2]]} to={[-0.95, 0.9, -2.2]} w={0.9} col="#E8F0FF" o={0.16} />
            </group>
          )}
          <Motes t={t} c={[0, 1.3, -3.0]} r={[0.9, 0.8, 2.4]} n={220} col="#E8F0FF" o={0.5} s={0.006} />
        </group>
      )}
      {/* after the raid: a fresh server half slid into a rack by the technician, its rails gleaming */}
      {n === 14 && <LooseServer p={[RACK.x - 0.25 - 0.18 * clamp((t - T.grew) / 0.3), 1.12, rackZ(5)]} r={-Math.PI / 2} seed={9} />}
      {/* the glow pool of each lit troffer on the floor */}
      {tubesOn > 0 && [-1.2, -3.6, -6.0].map((z) => <mesh key={'g' + z} position={[0, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]} material={gm('pool', glowTex(), '#C8D8FF', 0.12 * tubesOn)}><planeGeometry args={[2.4, 3]} /></mesh>)}
    </group>
  );
};
