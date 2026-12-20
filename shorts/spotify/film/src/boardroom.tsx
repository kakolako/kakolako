// The record label's boardroom, 2006: a long walnut table polished to a mirror, black leather chairs, a navy carpet, walnut
// panelling hung with framed gold and platinum records, a floor-to-ceiling glass wall onto the dusk skyline, a projector and a
// pull-down screen for the pitch, three brass pendants over the table, a spinning CD tower in the corner that falls over.
// Visible lights: the three pendants, the screen, the glass wall.
import React, { useMemo } from 'react';
import { boxGeo } from './bevel';
import * as THREE from 'three';
import { V3, BRD, BRD_W, TABLE, SCREEN, PENDANTS, CD_TOWER, CAKE, CASH, T, prog, rnd, shotNo, clamp, s as ws } from './cues';
import { tm, gm } from './tex3';
import { glowTex } from './tex2';
import { walnutTex, carpetTex, goldRecordTex, slideTex, skylineTex, contractTex, euroTex } from './texkit';
import { Actor } from './cast';
import { Motes } from './lookworld';

const X0 = BRD[0];
const eo = (k: number) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
const eio = (k: number) => { const x = clamp(k, 0, 1); return x * x * (3 - 2 * x); };

export const brdFx = (t: number): { pos: V3; col: string; i: number; rim?: number; shadow?: boolean; cardCol?: string }[] => {
  const n = shotNo(t);
  const scr = n <= 6 ? 1.0 : 0.4;
  return [
    { pos: [X0, PENDANTS[0][1] - 0.15, n === 16 ? -6.2 : PENDANTS[1][2]], col: '#FFC88A', i: 2.6, shadow: true, cardCol: '#FFE8CC' },
    { pos: [BRD_W.x1 - 0.5, 1.7, -4.4], col: '#FF9A6A', i: 4.2, rim: 3 },
    { pos: [SCREEN[0] + 0.5, SCREEN[1], SCREEN[2]], col: '#DDE6FF', i: scr, rim: 1.5 },
    { pos: [X0, PENDANTS[2][1] - 0.15, PENDANTS[2][2]], col: '#FFC88A', i: 1.8 },
  ];
};

const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean }> = ({ p, s, m, r = [0, 0, 0], cast = true }) => <mesh position={p} rotation={r} material={m} castShadow={cast} receiveShadow geometry={boxGeo(s)} />;

// a high-back black leather executive chair, its back to +z (pulled out a little, turned)
const Exec: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => {
  const lth = tm('leather', null, { color: '#16141A', rough: 0.32, metal: 0.05 });
  const chrome = tm('chrome', null, { color: '#B8BCC4', rough: 0.2, metal: 0.95 });
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh material={lth} position={[0, 0.5, 0]} castShadow receiveShadow scale={[1, 0.28, 1]}><sphereGeometry args={[0.28, 20, 12]} /></mesh>
      <mesh material={lth} position={[0, 0.95, 0.24]} rotation={[0.12, 0, 0]} castShadow scale={[1, 1.55, 0.32]}><sphereGeometry args={[0.27, 20, 14]} /></mesh>
      {[0.78, 0.98, 1.18].map((y) => <mesh key={y} position={[0, y, 0.165 + (y - 0.95) * 0.12]} rotation={[0.12, 0, 0]}><boxGeometry args={[0.36, 0.008, 0.01]} /><meshStandardMaterial color="#0A0A0E" roughness={0.6} /></mesh>)}
      {[-1, 1].map((sd) => <group key={sd}><Box p={[sd * 0.27, 0.66, 0.02]} s={[0.05, 0.04, 0.34]} m={lth} /><Box p={[sd * 0.27, 0.58, 0.1]} s={[0.025, 0.16, 0.025]} m={chrome} /></group>)}
      <mesh material={chrome} position={[0, 0.27, 0]}><cylinderGeometry args={[0.03, 0.03, 0.4, 12]} /></mesh>
      {Array.from({ length: 5 }, (_, k) => { const a = (k / 5) * Math.PI * 2 + 0.3; return <group key={k}><Box p={[Math.sin(a) * 0.17, 0.07, Math.cos(a) * 0.17]} s={[0.04, 0.03, 0.34]} m={chrome} r={[0, a, 0]} /><mesh position={[Math.sin(a) * 0.32, 0.03, Math.cos(a) * 0.32]} material={lth}><sphereGeometry args={[0.032, 10, 8]} /></mesh></group>; })}
    </group>
  );
};
// a brass dome pendant with a visible bulb
const Pendant: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, (BRD_W.h - p[1]) / 2, 0]}><cylinderGeometry args={[0.005, 0.005, BRD_W.h - p[1], 6]} /><meshStandardMaterial color="#1A1A1A" /></mesh>
    <mesh material={tm('brassDome', null, { color: '#C89A48', rough: 0.22, metal: 0.95, side: THREE.DoubleSide })} castShadow><sphereGeometry args={[0.22, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <mesh position={[0, -0.005, 0]} rotation={[Math.PI / 2, 0, 0]}><ringGeometry args={[0.0, 0.218, 32]} /><meshStandardMaterial color="#FFF0D8" emissive="#FFC88A" emissiveIntensity={3.2} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, -0.02, 0]}><sphereGeometry args={[0.05, 16, 10]} /><meshStandardMaterial color="#FFF8E8" emissive="#FFD8A0" emissiveIntensity={10} /></mesh>
  </group>
);
// the spinning CD tower: falls over on "collapsing", the jewel cases spill and stay
const CdTower: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  const k = n < 16 ? 0 : n > 16 ? 1 : prog(t, T.cd + 0.25, T.collapsing + 0.25);
  const fall = k < 0.78 ? Math.pow(k / 0.78, 2.2) : 1 - 0.035 * Math.sin((k - 0.78) / 0.22 * Math.PI) * (1 - (k - 0.78) / 0.22);
  const ang = fall * (Math.PI / 2 - 0.05);
  const caseCol = ['#1E1E22', '#C8282A', '#2A4A9A', '#E8D8A0', '#12924A', '#8A2A8A'];
  const H = 1.55;
  const spill = n < 16 ? 0 : n > 16 ? 1 : prog(t, T.collapsing - 0.15, T.collapsing + 0.5);
  return (
    <group position={CD_TOWER}>
      {/* pivot on the front-left foot so it falls toward the room */}
      <group position={[-0.16, 0, 0.16]} rotation={[ang * 0.72, 0, ang * 0.7]}>
        <group position={[0.16, 0, -0.16]}>
          <Box p={[0, 0.03, 0]} s={[0.42, 0.06, 0.42]} m={tm('cdBase', null, { color: '#1A1A1E', rough: 0.4, metal: 0.4 })} />
          <Box p={[0, H / 2, 0]} s={[0.05, H, 0.05]} m={tm('chrome', null, { color: '#B8BCC4', rough: 0.2, metal: 0.95 })} />
          {Array.from({ length: 4 }, (_, side) => (
            <group key={side} rotation={[0, (side * Math.PI) / 2, 0]}>
              <Box p={[0, H / 2 + 0.05, 0.1]} s={[0.15, H - 0.05, 0.004]} m={tm('cdBack', null, { color: '#2A2A30', rough: 0.5, metal: 0.3 })} />
              {Array.from({ length: 26 }, (_, r) => {
                const gone = spill > 0 && rnd(side * 40 + r) < 0.55 * spill;
                return gone ? null : <Box key={r} p={[0, 0.12 + r * 0.054, 0.165]} s={[0.142, 0.01, 0.125]} m={tm('cdCase' + ((side * 26 + r) % 6), null, { color: caseCol[(side * 26 + r) % 6], rough: 0.15, metal: 0.1 })} r={[Math.PI / 2, 0, 0]} />;
              })}
            </group>
          ))}
        </group>
      </group>
      {/* spilled cases on the carpet, landing in a fan toward the camera */}
      {spill > 0 && Array.from({ length: 34 }, (_, i) => {
        const tLand = rnd(i + 3) * 0.6, kk = clamp((spill - tLand) / 0.4, 0, 1); if (kk <= 0) return null;
        const d = 0.25 + rnd(i) * 1.5, a = -1.0 - rnd(i + 7) * 1.4;
        const x = Math.cos(a) * d * eo(kk), z = -Math.sin(a) * d * eo(kk) * 0.9;
        const y = 0.006 + 0.5 * Math.sin(kk * Math.PI) * (1 - kk) + (i % 3) * 0.01;
        return <Box key={i} p={[x - 0.2, y, z + 0.25]} s={[0.142, 0.01, 0.125]} m={tm('cdCase' + (i % 6), null, { color: caseCol[i % 6], rough: 0.15, metal: 0.1 })} r={[0, rnd(i + 11) * 6.28, (1 - kk) * 2]} />;
      })}
      {spill > 0.5 && Array.from({ length: 6 }, (_, i) => (
        <mesh key={'disc' + i} position={[-0.6 - rnd(i + 20) * 0.9, 0.004 + i * 0.001, 0.4 + rnd(i + 30) * 0.9]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.008, 0.06, 32]} /><meshStandardMaterial color="#E8ECF4" metalness={1} roughness={0.12} /></mesh>
      ))}
    </group>
  );
};
// the cake at the head of the table; the 18% slice comes out on "eighteen"
const Cake: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  if (n < 19) return null;
  const out = n > 19 ? 1 : eio(prog(t, T.eighteen - 0.1, T.eighteen + 0.35));
  const SL = 0.18 * Math.PI * 2, st = -Math.PI / 2 - SL / 2;   // the slice points at -z (toward the bosses)
  const sponge = tm('sponge', null, { color: '#F2D8A8', rough: 0.85 }), cream = tm('cream', null, { color: '#FBF6EE', rough: 0.5 });
  const band = tm('cakeBand', null, { color: '#1DB954', rough: 0.35 });
  const Layer: React.FC<{ a0: number; a1: number }> = ({ a0, a1 }) => (
    <group>
      <mesh material={sponge} position={[0, 0.07, 0]} castShadow receiveShadow><cylinderGeometry args={[0.26, 0.26, 0.14, 48, 1, false, a0, a1]} /></mesh>
      <mesh material={band} position={[0, 0.06, 0]}><cylinderGeometry args={[0.262, 0.262, 0.03, 48, 1, true, a0, a1]} /></mesh>
      <mesh material={cream} position={[0, 0.15, 0]} castShadow><cylinderGeometry args={[0.265, 0.265, 0.025, 48, 1, false, a0, a1]} /></mesh>
      {/* cut faces */}
      {[a0, a0 + a1].map((a, i) => <mesh key={i} material={sponge} position={[Math.sin(a) * 0.13, 0.08, Math.cos(a) * 0.13]} rotation={[0, a + Math.PI / 2, 0]}><planeGeometry args={[0.26, 0.16]} /></mesh>)}
    </group>
  );
  return (
    <group position={CAKE}>
      {/* a silver cake stand */}
      <mesh material={tm('silver', null, { color: '#D8DCE4', rough: 0.15, metal: 1 })} position={[0, 0.06, 0]} castShadow><cylinderGeometry args={[0.32, 0.12, 0.03, 40]} /></mesh>
      <mesh material={tm('silver', null, { color: '#D8DCE4', rough: 0.15, metal: 1 })} position={[0, 0.025, 0]}><cylinderGeometry args={[0.04, 0.11, 0.05, 20]} /></mesh>
      <group position={[0, 0.075, 0]}>
        <Layer a0={st + SL} a1={Math.PI * 2 - SL} />
        <group position={[0, out * 0.02, -out * 0.3]}><Layer a0={st} a1={SL} /></group>
        {/* berries on top */}
        {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; if (Math.abs(((a - (st + SL / 2) + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < SL / 2) return null; return <mesh key={i} position={[Math.sin(a) * 0.19, 0.18, Math.cos(a) * 0.19]} castShadow><sphereGeometry args={[0.022, 12, 8]} /><meshStandardMaterial color="#C81E3A" roughness={0.3} /></mesh>; })}
      </group>
      {/* the knife, and a little "18%" flag on the slice */}
      <Box p={[0.34, 0.012, 0.05]} s={[0.25, 0.004, 0.03]} m={tm('silver', null, { color: '#D8DCE4', rough: 0.15, metal: 1 })} r={[0, 0.5, 0]} />
      <group position={[0, 0.27 + out * 0.02, -0.12 - out * 0.3]}>
        <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.003, 0.003, 0.16, 6]} /><meshStandardMaterial color="#D8C8A0" /></mesh>
        <mesh position={[0.045, 0.11, 0]}><planeGeometry args={[0.09, 0.05]} /><meshStandardMaterial map={flagTex()} side={THREE.DoubleSide} roughness={0.7} /></mesh>
      </group>
    </group>
  );
};
let _flag: THREE.CanvasTexture | null = null;
const flagTex = () => {
  if (_flag) return _flag;
  const c = document.createElement('canvas'); c.width = 256; c.height = 140; const g = c.getContext('2d')!;
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 256, 140); g.fillStyle = '#C8282A'; g.font = '900 96px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('18%', 128, 76);
  _flag = new THREE.CanvasTexture(c); _flag.colorSpace = THREE.SRGBColorSpace; return _flag;
};
// the price: a small stack of 100-euro notes, a paper band, a few coins
const Euros: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  if (n < 19) return null;
  const top = tm('euroTop', euroTex(), { rough: 0.8 }), edge = tm('euroEdge', null, { color: '#D8E4D0', rough: 0.9 });
  const drop = n === 20 ? eo(prog(t, ws(172) + 0.1, ws(172) + 0.4)) : 1;
  return (
    <group position={CASH} rotation={[0, 0.35, 0]}>
      <mesh material={edge} position={[0, 0.0045, 0]} castShadow receiveShadow><boxGeometry args={[0.147, 0.009, 0.082]} /></mesh>
      <mesh material={top} position={[0, 0.0092, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.147, 0.082]} /></mesh>
      <mesh position={[0, 0.0048, 0]}><boxGeometry args={[0.03, 0.0098, 0.084]} /><meshStandardMaterial color="#E8D8A8" roughness={0.7} /></mesh>
      {/* one last note fluttering down onto the pile */}
      <mesh material={top} position={[0.015, 0.0102 + (1 - drop) * 0.12, 0.006]} rotation={[-Math.PI / 2 + (1 - drop) * 0.5, 0, 0.25 + (1 - drop) * 0.8]} castShadow><planeGeometry args={[0.147, 0.082]} /></mesh>
      {[[0.11, 0.03], [0.13, -0.02], [0.095, -0.05]].map(([x, z], i) => <mesh key={i} position={[x, 0.002 + i * 0.0025, z]} castShadow material={tm(i === 1 ? 'coinG' : 'coinS', null, { color: i === 1 ? '#D8B048' : '#C8CCD4', rough: 0.25, metal: 1 })}><cylinderGeometry args={[0.0116, 0.0116, 0.0023, 24]} /></mesh>)}
    </group>
  );
};
// the contract sliding down the table to the coder
const Contract: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  if (n !== 17) return null;
  const k = eo(prog(t, T.caved + 0.2, T.take + 0.55));
  const z = -6.15 + k * 5.15, spin = (1 - k) * 0.9;
  return (
    <group position={[X0 - 0.05 * k, TABLE.y + 0.002, z]} rotation={[0, spin, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow><planeGeometry args={[0.21, 0.29]} /><meshStandardMaterial map={contractTex()} roughness={0.85} /></mesh>
      <mesh position={[0.06, 0.006, 0.02]} rotation={[0, 0.5, Math.PI / 2]} castShadow material={tm('pen', null, { color: '#1A1A22', rough: 0.2, metal: 0.6 })}><cylinderGeometry args={[0.005, 0.005, 0.14, 10]} /></mesh>
    </group>
  );
};

export const Boardroom: React.FC<{ t: number; cam: V3; actors?: Actor[] }> = ({ t }) => {
  const n = shotNo(t);
  const W = BRD_W;
  const carpet = useMemo(() => tm('carpet', carpetTex(), { rough: 0.95, rep: [6, 10], bump: 1.5 }), []);
  const walnut = useMemo(() => tm('brdTable', walnutTex(), { rough: 0.12, metal: 0.05, rep: [1, 3] }), []);
  const panel = tm('panel', walnutTex(), { rough: 0.45, rep: [2, 1], bump: 0.6 });
  const dark = tm('brdDark', null, { color: '#1E1612', rough: 0.5 });
  const brass = tm('brass', null, { color: '#C8A040', rough: 0.25, metal: 0.9 });
  // slides: one word per beat in S6, the full list stays up afterwards
  const slideK = n < 6 ? 0 : n > 6 ? 4 : (t >= T.legal ? 4 : t >= T.free ? 3 : t >= T.instantly ? 2 : t >= T.every ? 1 : 0);
  const slide = slideTex(slideK);
  const tw = TABLE.x1 - TABLE.x0, tl = TABLE.z0 - TABLE.z1, tz = (TABLE.z0 + TABLE.z1) / 2;
  return (
    <group>
      {/* carpet, ceiling, walls */}
      <mesh material={carpet} rotation={[-Math.PI / 2, 0, 0]} position={[X0, 0, (W.zb + W.zf) / 2]} receiveShadow><planeGeometry args={[W.x1 - W.x0, W.zf - W.zb]} /></mesh>
      <mesh position={[X0, W.h, (W.zb + W.zf) / 2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[W.x1 - W.x0, W.zf - W.zb]} /><meshStandardMaterial color="#1A1620" roughness={0.9} /></mesh>
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[X0 + (i % 2 ? 2.2 : -2.2), W.h - 0.005, -0.5 - Math.floor(i / 2) * 2]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.06, 16]} /><meshStandardMaterial color="#FFF4E0" emissive="#FFD8A0" emissiveIntensity={4} /></mesh>)}
      {/* back wall: walnut panels, the gold records, a brass logo-less nameplate */}
      <mesh material={panel} position={[X0, W.h / 2, W.zb]} receiveShadow><planeGeometry args={[W.x1 - W.x0, W.h]} /></mesh>
      {Array.from({ length: 7 }, (_, i) => <Box key={i} p={[W.x0 + 0.8 + i * 0.93, W.h / 2, W.zb + 0.015]} s={[0.02, W.h, 0.03]} m={dark} cast={false} />)}
      {Array.from({ length: 5 }, (_, i) => {
        const x = X0 - 2.2 + i * 1.1;
        return (
          <group key={i} position={[x, 1.78, W.zb + 0.04]}>
            <Box p={[0, 0, 0]} s={[0.56, 0.7, 0.04]} m={tm('frame', null, { color: '#0E0E10', rough: 0.3, metal: 0.4 })} />
            <mesh position={[0, 0, 0.022]}><planeGeometry args={[0.5, 0.62]} /><meshStandardMaterial map={goldRecordTex(i === 2, i)} roughness={0.25} metalness={0.35} /></mesh>
            <mesh position={[0, 0, 0.026]}><planeGeometry args={[0.5, 0.62]} /><meshStandardMaterial color="#FFFFFF" transparent opacity={0.05} roughness={0.02} metalness={0.5} /></mesh>
            <mesh position={[0, 0.48, 0.14]} rotation={[0.6, 0, 0]}><cylinderGeometry args={[0.012, 0.03, 0.08, 12]} /><meshStandardMaterial color="#C8A040" metalness={0.9} roughness={0.3} emissive="#FFD8A0" emissiveIntensity={0.6} /></mesh>
          </group>
        );
      })}
      {Array.from({ length: 5 }, (_, i) => <mesh key={'pic' + i} position={[X0 - 2.2 + i * 1.1, 1.78, W.zb + 0.07]} rotation={[0, 0, 0]} material={gm('picGlow', glowTex(), '#FFD8A0', 0.22)}><planeGeometry args={[0.9, 1.1]} /></mesh>)}
      {/* left wall: panelling, the pull-down screen with the slides, a credenza */}
      <mesh material={panel} position={[W.x0, W.h / 2, (W.zb + W.zf) / 2]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[W.zf - W.zb, W.h]} /></mesh>
      <group position={SCREEN}>
        <mesh rotation={[0, Math.PI / 2, 0]} position={[0.03, 0, 0]}><planeGeometry args={[2.3, 1.3]} /><meshStandardMaterial map={slide} emissiveMap={slide} emissive="#FFFFFF" emissiveIntensity={n <= 6 ? 0.28 : 0.12} roughness={0.9} /></mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} position={[0.02, 0, 0]}><planeGeometry args={[2.4, 1.42]} /><meshStandardMaterial color="#0E0E12" roughness={0.8} /></mesh>
        <Box p={[0.06, 0.78, 0]} s={[0.09, 0.09, 2.6]} m={tm('scrCase', null, { color: '#D8D8DC', rough: 0.4, metal: 0.5 })} />
      </group>
      <group position={[W.x0 + 0.25, 0, -6.2]}>
        <Box p={[0, 0.38, 0]} s={[0.45, 0.76, 1.6]} m={panel} />
        {[0, 1, 2].map((i) => <mesh key={i} position={[0.02, 0.76 + 0.11, -0.5 + i * 0.4]} castShadow><cylinderGeometry args={[0.04, 0.035, 0.22, 16]} /><meshStandardMaterial color="#C8E8F0" transparent opacity={0.35} roughness={0.05} /></mesh>)}
        <mesh position={[0.02, 0.76 + 0.13, 0.55]} castShadow><sphereGeometry args={[0.09, 20, 14]} /><meshStandardMaterial color="#E8F4F8" transparent opacity={0.3} roughness={0.05} /></mesh>
      </group>
      {/* right wall: floor-to-ceiling glass on the dusk skyline */}
      <mesh position={[W.x1 + 7, 2.6, -3]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[26, 13]} /><meshBasicMaterial map={skylineTex()} toneMapped={false} fog={false} color="#E8D8E8" /></mesh>
      {Array.from({ length: 6 }, (_, i) => <Box key={i} p={[W.x1, W.h / 2, W.zf - i * 2]} s={[0.08, W.h, 0.07]} m={tm('mullion', null, { color: '#1A1A20', rough: 0.35, metal: 0.7 })} />)}
      <Box p={[W.x1, 0.06, -3]} s={[0.1, 0.12, W.zf - W.zb]} m={tm('mullion', null, { color: '#1A1A20', rough: 0.35, metal: 0.7 })} />
      <Box p={[W.x1, W.h - 0.04, -3]} s={[0.1, 0.08, W.zf - W.zb]} m={tm('mullion', null, { color: '#1A1A20', rough: 0.35, metal: 0.7 })} />
      <mesh position={[W.x1 - 0.01, W.h / 2, -3]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[W.zf - W.zb, W.h]} /><meshStandardMaterial color="#C8C8E8" transparent opacity={0.07} roughness={0.02} metalness={0.6} /></mesh>
      {/* front wall */}
      <mesh material={panel} position={[X0, W.h / 2, W.zf]} rotation={[0, Math.PI, 0]}><planeGeometry args={[W.x1 - W.x0, W.h]} /></mesh>
      {/* the table: a thick walnut slab with a brass inlay, on two dark pedestals */}
      <mesh material={walnut} position={[X0, TABLE.y, tz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[tw, tl]} /></mesh>
      <Box p={[X0, TABLE.y - 0.04, tz]} s={[tw, 0.079, tl]} m={tm('tableEdge', null, { color: '#2A1810', rough: 0.25 })} />
      <mesh position={[X0, TABLE.y + 0.001, tz]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.03, tl - 0.3]} /><meshStandardMaterial color="#C8A040" metalness={0.9} roughness={0.25} /></mesh>
      {[tz + tl * 0.3, tz - tl * 0.3].map((z) => <Box key={z} p={[X0, (TABLE.y - 0.08) / 2, z]} s={[0.6, TABLE.y - 0.08, 0.9]} m={dark} />)}
      {/* places: leather pads, notepads, water glasses; a speakerphone in the middle */}
      {[-1, 1].flatMap((sd) => [-1.8, -3.0, -4.2, -5.4].map((z) => (
        <group key={sd + '_' + z} position={[X0 + sd * 0.62, TABLE.y, z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow><planeGeometry args={[0.36, 0.28]} /><meshStandardMaterial color="#1A1418" roughness={0.45} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, sd * 0.15]} position={[sd * -0.02, 0.004, 0]}><planeGeometry args={[0.15, 0.21]} /><meshStandardMaterial color="#F4ECC8" roughness={0.9} /></mesh>
          <mesh position={[-sd * 0.2, 0.06, -0.1]} castShadow><cylinderGeometry args={[0.033, 0.028, 0.12, 16]} /><meshStandardMaterial color="#D8ECF4" transparent opacity={0.35} roughness={0.03} metalness={0.1} /></mesh>
        </group>
      )))}
      <group position={[X0 + 0.4, TABLE.y, -3.0]}>
        <mesh castShadow material={tm('polycom', null, { color: '#2A2A30', rough: 0.4, metal: 0.3 })} position={[0, 0.02, 0]}><cylinderGeometry args={[0.16, 0.18, 0.04, 3]} /></mesh>
        <mesh position={[0, 0.042, 0]}><circleGeometry args={[0.02, 12]} /><meshBasicMaterial color="#3CFF6A" toneMapped={false} /></mesh>
      </group>
      {/* the projector on the ceiling, a faint beam to the screen */}
      <group position={[X0 - 0.2, W.h - 0.35, -3.4]}>
        <Box p={[0, 0, 0]} s={[0.32, 0.12, 0.28]} m={tm('proj', null, { color: '#D8D8DC', rough: 0.4 })} />
        <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.02, 0.02, 0.32, 8]} /><meshStandardMaterial color="#2A2A30" /></mesh>
        <mesh position={[-0.165, 0, 0]} rotation={[0, 0, Math.PI / 2]}><circleGeometry args={[0.04, 16]} /><meshBasicMaterial color="#E8F0FF" toneMapped={false} /></mesh>
      </group>
      {n <= 6 && <mesh position={[(X0 - 0.36 + SCREEN[0]) / 2, (W.h - 0.35 + SCREEN[1]) / 2, -3.4]} rotation={[0, 0, Math.atan2(W.h - 0.35 - SCREEN[1], X0 - 0.36 - SCREEN[0])]} material={gm('beam', glowTex(), '#C8D8FF', 0.08)}><planeGeometry args={[X0 - 0.36 - SCREEN[0] + 0.4, 0.9]} /></mesh>}
      {/* chairs: pulled out, a few turned */}
      {[[-1.28, -1.75, 0.2], [-1.3, -3.15, -0.1], [-1.25, -4.4, 0.15], [1.3, -2.75, -0.25]].map(([x, z, r], i) => <Exec key={i} p={[X0 + x, 0, z]} ry={(x < 0 ? -Math.PI / 2 : Math.PI / 2) + r} />)}
      {PENDANTS.map((p, i) => <Pendant key={i} p={p} />)}
      {PENDANTS.map((p, i) => <mesh key={'pool' + i} position={[X0, TABLE.y + 0.002, p[2]]} rotation={[-Math.PI / 2, 0, 0]} material={gm('pendPool', glowTex(), '#FFC88A', 0.22)}><planeGeometry args={[1.6, 1.4]} /></mesh>)}
      {/* a tall plant and a brass floor lamp in the corners */}
      <group position={[W.x0 + 0.4, 0, W.zb + 0.45]}>
        <mesh castShadow material={tm('potBlk', null, { color: '#1A1A1E', rough: 0.4 })} position={[0, 0.25, 0]}><cylinderGeometry args={[0.2, 0.16, 0.5, 20]} /></mesh>
        {Array.from({ length: 14 }, (_, k) => <mesh key={k} castShadow position={[Math.sin(k * 2.4) * 0.15, 0.85 + rnd(k) * 0.9, Math.cos(k * 2.4) * 0.15]} rotation={[Math.sin(k) * 0.7, k, Math.cos(k * 1.3) * 0.7]} material={tm('leafBig', null, { color: '#2A6A3A', rough: 0.6, side: THREE.DoubleSide })}><planeGeometry args={[0.16, 0.5]} /></mesh>)}
      </group>
      <group position={[W.x1 - 0.4, 0, W.zf - 0.6]}>
        <mesh material={brass} position={[0, 0.8, 0]}><cylinderGeometry args={[0.012, 0.012, 1.6, 8]} /></mesh>
        <mesh material={brass} position={[0, 0.01, 0]}><cylinderGeometry args={[0.15, 0.15, 0.02, 20]} /></mesh>
        <mesh position={[0, 1.65, 0]}><cylinderGeometry args={[0.12, 0.18, 0.22, 24, 1, true]} /><meshStandardMaterial color="#F4E8D0" emissive="#FFC88A" emissiveIntensity={1.5} side={THREE.DoubleSide} /></mesh>
      </group>
      <CdTower t={t} />
      <Cake t={t} />
      <Euros t={t} />
      <Contract t={t} />
      <Motes t={t} c={[X0, 1.6, -4]} r={[2.6, 1.0, 3.5]} n={110} col="#FFE0B0" o={0.3} s={0.005} />
    </group>
  );
};
