// The coder's office: one room of an old Stockholm flat turned startup, 2006-2008, a winter night. Oak herringbone parquet,
// ochre plaster, a white casement window with the snowy roofs opposite, a cast-iron radiator, a birch desk with a beige CRT,
// a desk lamp, energy-drink cans and a pizza box; a beige PC tower with a side window; a whiteboard of crossed-out names, a wall
// calendar, a Billy bookcase with CDs, a rag rug. Visible lights: the desk lamp, the CRT, the paper pendant, the window.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, OFF, OFF_W, DESK, DESK_TOP, MONITOR, CHAIR, TOWER_PC, LAMP_DESK, BOARD, CALENDAR, DOOR, SIDE_TABLE, T, clamp, prog, rnd, palIdOf, shotNo, s as ws } from './cues';
import { tm, gm } from './tex3';
import { glowTex } from './tex2';
import { parquetTex, plasterTex, nightViewTex, whiteboardTex, calendarTex, crtTex, posterTex, rugTex, cashTex } from './texkit';
import { Actor } from './cast';
import { Motes } from './lookworld';

const X0 = OFF[0];
const WIN = { x0: X0 - 1.05, x1: X0 + 0.95, y0: 0.88, y1: 2.38 };
const cardTex = new Map<string, THREE.CanvasTexture>();
const liveCanvas = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  let t = cardTex.get(key);
  if (!t) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; cardTex.set(key, t); if (cardTex.size > 60) { const k0 = cardTex.keys().next().value as string; cardTex.get(k0)!.dispose(); cardTex.delete(k0); } }
  return t;
};
// the stopwatch's LCD
const watchTex = (v: number) => liveCanvas('watch' + v.toFixed(2), 256, 128, (g) => {
  g.fillStyle = '#B8C8A8'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#1A2018'; g.font = '800 78px Mono, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(v.toFixed(2), 128, 70); g.font = '800 18px Inter, sans-serif'; g.fillText('SEC', 220, 112); g.fillText('LAP', 36, 22);
});

// which screen the CRT shows, and how far along
const screenOf = (t: number): { mode: 'code' | 'files' | 'player' | 'stopwatch'; k: number } => {
  const n = shotNo(t);
  if (n === 8) return { mode: 'files', k: prog(t, T.test - 0.2, T.pirateSites + 0.4) };
  if (n === 18) return t < T.launched ? { mode: 'code', k: t } : { mode: 'player', k: 0 };
  if (n === 22) return { mode: 'stopwatch', k: prog(t, T.quarter - 0.25, T.quarter + 1.2) };
  if (n >= 21) return { mode: 'player', k: 0 };
  return { mode: 'code', k: Math.floor(t * 2) / 2 };
};

export const offFx = (t: number): { pos: V3; col: string; i: number; rim?: number; shadow?: boolean; cardCol?: string }[] => {
  const pal = palIdOf(t), n = shotNo(t), sc = screenOf(t);
  const crtCol = sc.mode === 'player' || sc.mode === 'stopwatch' ? '#5AFF9A' : '#9AB8FF';
  const crtI = n === 18 && t >= T.launched ? 0.8 * (1 + 0.3 * Math.exp(-(t - T.launched) * 4)) : 0.6;
  const win: { pos: V3; col: string; i: number; rim: number } = pal === 'dawn' ? { pos: [X0 - 0.05, 1.7, -3.9], col: '#FFB0C8', i: 5, rim: 3 } : { pos: [X0 - 0.05, 1.7, -3.9], col: '#7A88FF', i: 5, rim: 3 };
  if (pal === 'dark') return [
    { pos: [MONITOR[0] - 0.15, 1.4, MONITOR[2] - 0.6], col: crtCol, i: crtI * 0.8, shadow: true, cardCol: '#D8E8FF' },
    win,
    { pos: [TOWER_PC[0] + 0.15, 0.35, TOWER_PC[2]], col: '#3CFF8A', i: n === 21 ? 0.3 : 0.1 },
  ];
  return [
    { pos: [LAMP_DESK[0] + 0.1, DESK_TOP + 0.42, LAMP_DESK[2] + 0.08], col: '#FFC27A', i: pal === 'dawn' ? 0.9 : 1.8, shadow: true, cardCol: '#FFE8CC' },
    { pos: [MONITOR[0] - 0.15, 1.4, MONITOR[2] - 0.6], col: crtCol, i: crtI, cardCol: '#D8E8FF' },
    win,
    { pos: [X0 + 0.6, 2.25, -0.7], col: '#FFD8A0', i: pal === 'dawn' ? 0.8 : 1.6 },
  ];
};

// ---------------------------------------------------------------- pieces
const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean }> = ({ p, s, m, r = [0, 0, 0], cast = true }) => <mesh position={p} rotation={r} material={m} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>;
const Can: React.FC<{ p: V3; col: string; tilt?: number }> = ({ p, col, tilt = 0 }) => (
  <group position={p} rotation={[0, 0, tilt]}>
    <mesh castShadow material={tm('can' + col, null, { color: col, rough: 0.25, metal: 0.7 })} position={[0, 0.062, 0]}><cylinderGeometry args={[0.033, 0.033, 0.124, 20]} /></mesh>
    <mesh material={tm('canTop', null, { color: '#C8CCD4', rough: 0.2, metal: 0.95 })} position={[0, 0.126, 0]}><cylinderGeometry args={[0.029, 0.033, 0.006, 20]} /></mesh>
    <mesh material={tm('canBand', null, { color: '#E8E8E8', rough: 0.3, metal: 0.6 })} position={[0, 0.07, 0]}><cylinderGeometry args={[0.0335, 0.0335, 0.025, 20]} /></mesh>
  </group>
);
// the beige 17" CRT, its screen facing -z (toward the coder)
const CRT: React.FC<{ t: number }> = ({ t }) => {
  const sc = screenOf(t);
  const tex = crtTex(sc.mode, sc.k);
  const beige = tm('crtBeige', null, { color: '#DCD6C6', rough: 0.55 });
  const boost = shotNo(t) === 18 && t >= T.launched ? 1 + 0.5 * Math.exp(-(t - T.launched) * 3) : 1;
  return (
    <group position={MONITOR} rotation={[0, Math.PI, 0]}>
      <Box p={[0, 0.025, 0]} s={[0.26, 0.05, 0.22]} m={beige} />
      <Box p={[0, 0.06, 0]} s={[0.12, 0.04, 0.1]} m={beige} />
      <Box p={[0, 0.27, -0.13]} s={[0.36, 0.3, 0.3]} m={beige} />
      <mesh position={[0, 0.27, -0.3]} castShadow material={beige}><boxGeometry args={[0.26, 0.22, 0.06]} /></mesh>
      <Box p={[0, 0.28, 0.055]} s={[0.42, 0.38, 0.06]} m={beige} />
      <mesh position={[0, 0.29, 0.0858]}><planeGeometry args={[0.33, 0.25]} /><meshStandardMaterial map={tex} emissiveMap={tex} emissive="#FFFFFF" emissiveIntensity={0.75 * boost} color="#050505" roughness={0.08} metalness={0.1} /></mesh>
      <mesh position={[0, 0.29, 0.087]}><planeGeometry args={[0.35, 0.27]} /><meshStandardMaterial color="#000000" transparent opacity={0.0} /></mesh>
      {/* power LED, brand strip, sticky notes round the bezel */}
      <mesh position={[0.17, 0.11, 0.0862]}><circleGeometry args={[0.005, 10]} /><meshBasicMaterial color="#5AFF7A" toneMapped={false} /></mesh>
      {[[-0.2, 0.42, 0.2, '#FFE45A'], [0.19, 0.4, -0.15, '#FF9AC8'], [0.2, 0.18, 0.1, '#9AE8FF']].map(([x, y, r, c], k) => <mesh key={k} position={[x as number, y as number, 0.0865]} rotation={[0, 0, r as number]}><planeGeometry args={[0.07, 0.07]} /><meshStandardMaterial color={c as string} roughness={0.8} /></mesh>)}
      {/* the back of the set, seen from the room: a vent grille */}
      {Array.from({ length: 8 }, (_, k) => <mesh key={k} position={[0, 0.2 + k * 0.016, -0.331]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.2, 0.006]} /><meshBasicMaterial color="#6A665A" /></mesh>)}
    </group>
  );
};
const DeskLamp: React.FC<{ on: number }> = ({ on }) => {
  const blk = tm('lampBlack', null, { color: '#1A1A1E', rough: 0.35, metal: 0.6 });
  const b: V3 = LAMP_DESK;
  return (
    <group position={b}>
      <mesh material={blk} position={[0, 0.012, 0]} castShadow><cylinderGeometry args={[0.075, 0.08, 0.024, 24]} /></mesh>
      <mesh material={blk} position={[0.02, 0.17, 0.0]} rotation={[0, 0, -0.25]} castShadow><cylinderGeometry args={[0.007, 0.007, 0.32, 8]} /></mesh>
      <mesh material={blk} position={[0.1, 0.36, 0.04]} rotation={[0.4, 0, 1.15]} castShadow><cylinderGeometry args={[0.007, 0.007, 0.26, 8]} /></mesh>
      <group position={[0.12, 0.42, 0.08]} rotation={[0.9, 0.3, 0.2]}>
        <mesh material={tm('lampShade', null, { color: '#1E3A6A', rough: 0.35, metal: 0.5, side: THREE.DoubleSide })} castShadow><coneGeometry args={[0.075, 0.12, 24, 1, true]} /></mesh>
        <mesh position={[0, -0.035, 0]}><sphereGeometry args={[0.026, 16, 12]} /><meshStandardMaterial color="#FFF4E0" emissive="#FFC27A" emissiveIntensity={on * 16} /></mesh>
      </group>
    </group>
  );
};
const Chair: React.FC<{ p: V3 }> = ({ p }) => {
  const blk = tm('chairBlk', null, { color: '#1C1C22', rough: 0.6 }), chrome = tm('chrome', null, { color: '#B8BCC4', rough: 0.2, metal: 0.95 });
  return (
    <group position={p}>
      <Box p={[0, 0.47, 0]} s={[0.48, 0.07, 0.46]} m={blk} />
      <Box p={[0, 0.86, -0.22]} s={[0.44, 0.62, 0.06]} m={blk} r={[-0.12, 0, 0]} />
      <mesh material={chrome} position={[0, 0.28, 0]} castShadow><cylinderGeometry args={[0.025, 0.025, 0.34, 12]} /></mesh>
      {Array.from({ length: 5 }, (_, k) => { const a = (k / 5) * Math.PI * 2; return <group key={k}><Box p={[Math.sin(a) * 0.15, 0.08, Math.cos(a) * 0.15]} s={[0.04, 0.03, 0.3]} m={chrome} r={[0, a, 0]} /><mesh position={[Math.sin(a) * 0.29, 0.03, Math.cos(a) * 0.29]} material={blk}><sphereGeometry args={[0.03, 10, 8]} /></mesh></group>; })}
      {[-1, 1].map((sd) => <Box key={sd} p={[sd * 0.25, 0.64, 0]} s={[0.04, 0.03, 0.3]} m={blk} />)}
    </group>
  );
};
// the beige midi tower with an acrylic side window (facing +x): motherboard, a green-lit fan, RAM, a hard drive, ribbon cables
const Tower: React.FC<{ t: number; inside: number }> = ({ t, inside }) => {
  const beige = tm('towerBeige', null, { color: '#D8D2C0', rough: 0.5 });
  const pcb = tm('pcb', null, { color: '#1E5A3A', rough: 0.5, metal: 0.2 });
  const p = TOWER_PC;
  const spin = t * 30;
  return (
    <group position={p}>
      <Box p={[0, 0.22, 0]} s={[0.2, 0.44, 0.46]} m={beige} />
      <mesh position={[0, 0.3, 0.231]}><planeGeometry args={[0.16, 0.1]} /><meshStandardMaterial color="#C8C2B0" roughness={0.6} /></mesh>
      <mesh position={[0.06, 0.08, 0.231]}><circleGeometry args={[0.006, 10]} /><meshBasicMaterial color="#3CFF6A" toneMapped={false} /></mesh>
      <mesh position={[0.06, 0.06, 0.231]}><circleGeometry args={[0.004, 10]} /><meshBasicMaterial color={Math.sin(t * 13) > 0 ? '#FF8A2A' : '#2A1A0A'} toneMapped={false} /></mesh>
      {/* the side window and the insides */}
      <group position={[0.101, 0.22, 0]}>
        <mesh rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.36, 0.32]} /><meshStandardMaterial color="#0A0E10" roughness={0.9} /></mesh>
        <mesh position={[0.001, 0.01, 0]} rotation={[0, Math.PI / 2, 0]} material={pcb}><planeGeometry args={[0.3, 0.26]} /></mesh>
        {[0, 1, 2].map((k) => <Box key={k} p={[0.012, 0.05, -0.02 + k * 0.014]} s={[0.02, 0.11, 0.004]} m={tm('ram', null, { color: '#2A3A5A', rough: 0.4, metal: 0.5 })} cast={false} />)}
        <Box p={[0.02, -0.06, 0.08]} s={[0.04, 0.07, 0.09]} m={tm('hdd', null, { color: '#8A8E96', rough: 0.3, metal: 0.8 })} cast={false} />
        <Box p={[0.025, 0.11, 0.1]} s={[0.05, 0.08, 0.11]} m={tm('psu', null, { color: '#5A5E66', rough: 0.4, metal: 0.7 })} cast={false} />
        <group position={[0.02, -0.02, -0.08]} rotation={[spin, 0, 0]}>
          <mesh rotation={[0, Math.PI / 2, 0]}><ringGeometry args={[0.035, 0.042, 24]} /><meshBasicMaterial color="#3CFF8A" toneMapped={false} side={THREE.DoubleSide} /></mesh>
          {Array.from({ length: 7 }, (_, k) => <Box key={k} p={[0, Math.sin((k / 7) * 6.28) * 0.018, Math.cos((k / 7) * 6.28) * 0.018]} s={[0.004, 0.03, 0.008]} m={tm('fanBlade', null, { color: '#1A1A1A', rough: 0.5 })} r={[(k / 7) * 6.28, 0, 0]} cast={false} />)}
        </group>
        <mesh position={[0.03, -0.02, 0.02]} rotation={[0.3, 0, 0]}><boxGeometry args={[0.004, 0.18, 0.03]} /><meshStandardMaterial color="#9A9A9A" roughness={0.6} /></mesh>
        {/* the network cable leaving the back, glowing on "STILL a pirate" */}
        <mesh position={[0.06, 0, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.37, 0.33]} /><meshStandardMaterial color="#AFC8D8" transparent opacity={0.12} roughness={0.05} metalness={0.2} /></mesh>
        <pointLight position={[0.04, 0, -0.06]} color="#3CFF8A" intensity={0.03 + inside * 0.07} distance={0.8} decay={2} />
      </group>
    </group>
  );
};
// the stopwatch on the desk (S22)
const Stopwatch: React.FC<{ v: number }> = ({ v }) => (
  <group position={[X0 - 0.38, DESK_TOP, -1.92]} rotation={[-0.15, 0.3, 0]} scale={1.7}>
    <mesh castShadow material={tm('swBody', null, { color: '#C82A2A', rough: 0.35 })} position={[0, 0.03, 0]}><cylinderGeometry args={[0.06, 0.062, 0.03, 32]} /></mesh>
    <mesh position={[0, 0.0455, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.07, 0.035]} /><meshStandardMaterial map={watchTex(v)} emissiveMap={watchTex(v)} emissive="#FFFFFF" emissiveIntensity={0.35} /></mesh>
    <mesh material={tm('chrome', null, { color: '#B8BCC4', rough: 0.2, metal: 0.95 })} position={[0, 0.03, -0.068]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.008, 0.008, 0.016, 10]} /></mesh>
    <mesh material={tm('chrome', null, { color: '#B8BCC4', rough: 0.2, metal: 0.95 })} position={[0, 0.03, -0.085]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.012, 0.003, 6, 16]} /></mesh>
  </group>
);
// a pile of 100-krona notes on the partner's table: shrinking over the two years
const CashPile: React.FC<{ k: number }> = ({ k }) => {
  const m = tm('cash', cashTex(), { rough: 0.8, bump: 0.3 });
  const h = 0.012 + 0.2 * k, edge = tm('cashEdge', null, { color: '#D8DCD0', rough: 0.9 });
  return (
    <group position={[SIDE_TABLE[0], 0.72, SIDE_TABLE[2]]}>
      {[[-0.09, 0.02, 0.1], [0.08, -0.03, -0.15]].map(([x, z, r], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, r, 0]}>
          <mesh castShadow material={edge} position={[0, h / 2, 0]}><boxGeometry args={[0.16, h, 0.08]} /></mesh>
          <mesh material={m} position={[0, h + 0.0005, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.16, 0.08]} /></mesh>
          <mesh position={[0, h * 0.5, 0.0405]}><planeGeometry args={[0.165, Math.min(0.02, h * 0.5)]} /><meshStandardMaterial color="#C8A060" roughness={0.6} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- the room
export const Office: React.FC<{ t: number; cam: V3; actors?: Actor[] }> = ({ t }) => {
  const pal = palIdOf(t), n = shotNo(t);
  const W = OFF_W;
  const floorM = useMemo(() => tm('parquet', parquetTex(), { rough: 0.38, rep: [3, 3], bump: 1.4 }), []);
  const wallM = tm('offWall', plasterTex('#C9A866'), { rough: 0.9, rep: [2, 1], bump: 1.2 });
  const ceilM = tm('offCeil', plasterTex('#EEE8DC'), { rough: 0.95, rep: [2, 2], bump: 0.6 });
  const white = tm('trim', null, { color: '#F2EEE4', rough: 0.55 });
  const birch = tm('birch', null, { color: '#E2C99A', rough: 0.5 });
  const view = nightViewTex(pal === 'dawn' ? 'dawn' : 'night');
  const lampOn = pal === 'dark' ? 0 : pal === 'dawn' ? 0.3 : 1;
  // the board: blank names before S12, the name written during it, kept after
  const named = n < 12 ? 0 : n === 12 ? prog(t, ws(105) - 0.05, ws(105) + 0.5) : 1;
  const wb = whiteboardTex(named);
  // the calendar flips 2006 -> 2007 -> 2008 through "For two years, the big labels stalled"
  const calK = n < 13 ? 0 : n > 13 ? 7 : Math.min(7, Math.floor(prog(t, T.years - 0.2, T.stalled + 0.3) * 8));
  const cal = calendarTex(2006 + Math.floor((calK + 1) / 4), calK % 4);
  const cashK = n < 13 ? 1 : n > 13 ? 0.05 : 1 - 0.95 * prog(t, T.stalled - 0.4, T.burning + 0.5);
  const watch = n === 22 ? Math.min(0.25, 0.25 * prog(t, T.quarter - 0.45, T.quarter + 0.15)) : 0;
  return (
    <group>
      {/* floor, rug, walls, ceiling */}
      <mesh material={floorM} rotation={[-Math.PI / 2, 0, 0]} position={[X0, 0, (W.zb + W.zf) / 2]} receiveShadow><planeGeometry args={[W.x1 - W.x0, W.zf - W.zb]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0.04]} position={[X0, 0.004, -1.7]} receiveShadow><planeGeometry args={[1.6, 2.4]} /><meshStandardMaterial map={rugTex()} roughness={0.95} bumpMap={rugTex()} bumpScale={2} /></mesh>
      <mesh material={wallM} position={[W.x0, W.h / 2, (W.zb + W.zf) / 2]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[W.zf - W.zb, W.h]} /></mesh>
      <mesh material={wallM} position={[W.x1, W.h / 2, (W.zb + W.zf) / 2]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[W.zf - W.zb, W.h]} /></mesh>
      <mesh material={wallM} position={[X0, W.h / 2, W.zf]} rotation={[0, Math.PI, 0]} receiveShadow><planeGeometry args={[W.x1 - W.x0, W.h]} /></mesh>
      {/* back wall, cut round the window and the door */}
      <mesh material={wallM} position={[(W.x0 + WIN.x0) / 2, W.h / 2, W.zb]} receiveShadow><planeGeometry args={[WIN.x0 - W.x0, W.h]} /></mesh>
      <mesh material={wallM} position={[(WIN.x0 + WIN.x1) / 2, WIN.y0 / 2, W.zb]} receiveShadow><planeGeometry args={[WIN.x1 - WIN.x0, WIN.y0]} /></mesh>
      <mesh material={wallM} position={[(WIN.x0 + WIN.x1) / 2, (WIN.y1 + W.h) / 2, W.zb]} receiveShadow><planeGeometry args={[WIN.x1 - WIN.x0, W.h - WIN.y1]} /></mesh>
      <mesh material={wallM} position={[(WIN.x1 + DOOR[0] - 0.45) / 2, W.h / 2, W.zb]} receiveShadow><planeGeometry args={[DOOR[0] - 0.45 - WIN.x1, W.h]} /></mesh>
      <mesh material={wallM} position={[(DOOR[0] + 0.45 + W.x1) / 2, W.h / 2, W.zb]} receiveShadow><planeGeometry args={[W.x1 - DOOR[0] - 0.45, W.h]} /></mesh>
      <mesh material={wallM} position={[DOOR[0], (2.1 + W.h) / 2, W.zb]} receiveShadow><planeGeometry args={[0.9, W.h - 2.1]} /></mesh>
      <mesh material={ceilM} position={[X0, W.h, (W.zb + W.zf) / 2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[W.x1 - W.x0, W.zf - W.zb]} /></mesh>
      {/* skirting and the stucco cornice */}
      {[[W.x0 + 0.01, Math.PI / 2], [W.x1 - 0.01, -Math.PI / 2]].map(([x, r]) => <group key={x}><Box p={[x, 0.06, -0.85]} s={[0.02, 0.12, W.zf - W.zb]} m={white} r={[0, 0, 0]} cast={false} /><Box p={[x, W.h - 0.05, -0.85]} s={[0.08, 0.1, W.zf - W.zb]} m={white} cast={false} />{void r}</group>)}
      <Box p={[X0, W.h - 0.05, W.zb + 0.04]} s={[W.x1 - W.x0, 0.1, 0.08]} m={white} cast={false} />
      {/* the window: deep reveal, white casements with mullions, the view, snow falling outside, a radiator under it */}
      <group>
        <mesh position={[(WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, W.zb - 0.9]}><planeGeometry args={[4.5, 3.6]} /><meshBasicMaterial map={view} toneMapped={false} color={pal === 'dawn' ? '#FFFFFF' : '#C8C8D8'} fog={false} /></mesh>
        {[[WIN.x0, 0], [WIN.x1, 0]].map(([x]) => <Box key={x} p={[x, (WIN.y0 + WIN.y1) / 2, W.zb - 0.12]} s={[0.04, WIN.y1 - WIN.y0, 0.24]} m={wallM} cast={false} />)}
        <Box p={[(WIN.x0 + WIN.x1) / 2, WIN.y1, W.zb - 0.12]} s={[WIN.x1 - WIN.x0, 0.04, 0.24]} m={wallM} cast={false} />
        <Box p={[(WIN.x0 + WIN.x1) / 2, WIN.y0 - 0.02, W.zb + 0.02]} s={[WIN.x1 - WIN.x0 + 0.1, 0.04, 0.32]} m={white} />
        {/* two casements, each 2 x 3 panes */}
        {[0, 1].map((k) => {
          const cx = WIN.x0 + (k + 0.5) * (WIN.x1 - WIN.x0) / 2, w = (WIN.x1 - WIN.x0) / 2, h = WIN.y1 - WIN.y0, cy = (WIN.y0 + WIN.y1) / 2;
          return (
            <group key={k} position={[cx, cy, W.zb - 0.2]}>
              {[-w / 2 + 0.03, w / 2 - 0.03, 0].map((x, i) => <Box key={'v' + i} p={[x, 0, 0]} s={[i < 2 ? 0.06 : 0.025, h, 0.05]} m={white} />)}
              {[-h / 2 + 0.03, h / 2 - 0.03, -h / 6, h / 6].map((y, i) => <Box key={'h' + i} p={[0, y, 0]} s={[w, i < 2 ? 0.06 : 0.025, 0.05]} m={white} />)}
              <mesh position={[0, 0, -0.01]}><planeGeometry args={[w, h]} /><meshStandardMaterial color="#B8C8E8" transparent opacity={0.08} roughness={0.02} metalness={0.3} /></mesh>
            </group>
          );
        })}
        {/* the cast-iron radiator */}
        <group position={[(WIN.x0 + WIN.x1) / 2, 0.12, W.zb + 0.1]}>
          {Array.from({ length: 16 }, (_, k) => <Box key={k} p={[-0.6 + k * 0.08, 0.3, 0]} s={[0.05, 0.6, 0.12]} m={tm('radiator', null, { color: '#E8E4DA', rough: 0.45, metal: 0.2 })} />)}
          <Box p={[0, 0.02, 0]} s={[1.3, 0.04, 0.08]} m={tm('radiator', null, { color: '#E8E4DA', rough: 0.45, metal: 0.2 })} />
        </group>
        {/* a potted plant and an Advent candle-arch on the sill (a Swedish window in winter) */}
        <group position={[WIN.x0 + 0.25, WIN.y0, W.zb - 0.05]}>
          <mesh castShadow material={tm('pot', null, { color: '#B85A3A', rough: 0.8 })} position={[0, 0.06, 0]}><cylinderGeometry args={[0.07, 0.055, 0.12, 16]} /></mesh>
          {Array.from({ length: 9 }, (_, k) => <mesh key={k} castShadow position={[Math.sin(k * 2.4) * 0.05, 0.2 + rnd(k) * 0.1, Math.cos(k * 2.4) * 0.05]} rotation={[Math.sin(k) * 0.6, k, Math.cos(k * 1.3) * 0.6]} material={tm('leaf', null, { color: '#3A7A3A', rough: 0.7, side: THREE.DoubleSide })}><planeGeometry args={[0.06, 0.16]} /></mesh>)}
        </group>
        <group position={[(WIN.x0 + WIN.x1) / 2 + 0.25, WIN.y0, W.zb - 0.06]}>
          <mesh material={tm('arch', null, { color: '#2A2A2E', rough: 0.4, metal: 0.5 })} position={[0, 0.02, 0]}><boxGeometry args={[0.5, 0.04, 0.05]} /></mesh>
          {Array.from({ length: 7 }, (_, k) => { const x = -0.21 + k * 0.07, y = 0.06 + 0.1 * Math.sin(((k + 0.5) / 7) * Math.PI); return <group key={k}><mesh position={[x, y / 2 + 0.02, 0]} material={tm('arch', null, { color: '#2A2A2E', rough: 0.4, metal: 0.5 })}><boxGeometry args={[0.012, y, 0.012]} /></mesh><mesh position={[x, y + 0.05, 0]}><sphereGeometry args={[0.009, 8, 6]} /><meshStandardMaterial color="#FFF0C8" emissive="#FFB050" emissiveIntensity={pal === 'dawn' ? 4 : 14} /></mesh></group>; })}
        </group>
        <Snow t={t} />
      </group>
      {/* the door to the hall, open inward, the hall lit beyond */}
      <group position={[DOOR[0], 0, W.zb]}>
        <mesh position={[0, 1.05, -0.4]}><planeGeometry args={[0.9, 2.1]} /><meshStandardMaterial color="#3A2A1E" emissive="#FFC27A" emissiveIntensity={0.25} /></mesh>
        <Box p={[0, 1.05, -0.2]} s={[0.04, 2.1, 0.4]} m={wallM} cast={false} />
        {[-0.45, 0.45].map((x) => <Box key={x} p={[x, 1.05, 0.02]} s={[0.07, 2.16, 0.04]} m={white} />)}
        <Box p={[0, 2.13, 0.02]} s={[0.97, 0.07, 0.04]} m={white} />
        <group position={[0.43, 0, -0.02]} rotation={[0, 1.9, 0]}>
          <Box p={[-0.43, 1.03, 0]} s={[0.86, 2.06, 0.04]} m={white} />
          {[0.55, 1.45].map((y) => <Box key={y} p={[-0.43, y, 0.022]} s={[0.66, 0.7, 0.01]} m={tm('doorPanel', null, { color: '#E8E4DA', rough: 0.55 })} />)}
          <mesh position={[-0.78, 1.02, 0.04]} material={tm('brass', null, { color: '#C8A040', rough: 0.25, metal: 0.9 })}><sphereGeometry args={[0.025, 12, 8]} /></mesh>
        </group>
      </group>
      {/* the desk, birch, with a drawer unit, and everything on it */}
      <group>
        <Box p={[DESK[0], DESK_TOP - 0.015, DESK[2]]} s={[1.5, 0.03, 0.75]} m={birch} />
        {[[-0.72, -0.34], [0.72, -0.34], [-0.72, 0.34], [0.72, 0.34]].map(([x, z], k) => <Box key={k} p={[DESK[0] + x, (DESK_TOP - 0.03) / 2, DESK[2] + z]} s={[0.04, DESK_TOP - 0.03, 0.04]} m={tm('chrome', null, { color: '#B8BCC4', rough: 0.2, metal: 0.95 })} />)}
        <Box p={[DESK[0] - 0.5, 0.3, DESK[2] + 0.05]} s={[0.4, 0.58, 0.55]} m={birch} />
        {[0.16, 0.34, 0.52].map((y) => <Box key={y} p={[DESK[0] - 0.5, y, DESK[2] - 0.226]} s={[0.36, 0.15, 0.01]} m={tm('birchDk', null, { color: '#D2B888', rough: 0.5 })} />)}
        <CRT t={t} />
        {/* keyboard and mouse on the coder's side */}
        <Box p={[DESK[0] + 0.02, DESK_TOP + 0.012, DESK[2] - 0.22]} s={[0.46, 0.024, 0.16]} m={tm('kbBeige', null, { color: '#D8D2C2', rough: 0.55 })} />
        {Array.from({ length: 5 }, (_, r) => <Box key={r} p={[DESK[0] + 0.02, DESK_TOP + 0.026, DESK[2] - 0.27 + r * 0.025]} s={[0.42, 0.006, 0.018]} m={tm('keys', null, { color: '#ECE8DC', rough: 0.6 })} cast={false} />)}
        <Box p={[DESK[0] + 0.36, DESK_TOP + 0.002, DESK[2] - 0.22]} s={[0.22, 0.004, 0.19]} m={tm('mousepad', null, { color: '#1E3A8A', rough: 0.9 })} cast={false} />
        <mesh position={[DESK[0] + 0.36, DESK_TOP + 0.018, DESK[2] - 0.22]} scale={[1, 0.6, 1.5]} material={tm('kbBeige', null, { color: '#D8D2C2', rough: 0.55 })} castShadow><sphereGeometry args={[0.03, 14, 10]} /></mesh>
        <DeskLamp on={lampOn} />
        {/* energy drinks, a mug, a pizza box, a CD tower, a phone, papers */}
        <Can p={[DESK[0] + 0.58, DESK_TOP, DESK[2] + 0.12]} col="#1A2A9A" />
        <Can p={[DESK[0] + 0.66, DESK_TOP, DESK[2] + 0.02]} col="#1A2A9A" />
        <Can p={[DESK[0] + 0.62, DESK_TOP + 0.033, DESK[2] + 0.24]} col="#C8D02A" tilt={Math.PI / 2} />
        <group position={[DESK[0] - 0.2, DESK_TOP, DESK[2] + 0.22]}>
          <mesh castShadow material={tm('mug', null, { color: '#F4F0E6', rough: 0.3 })} position={[0, 0.05, 0]}><cylinderGeometry args={[0.04, 0.036, 0.1, 20]} /></mesh>
          <mesh material={tm('mug', null, { color: '#F4F0E6', rough: 0.3 })} position={[0.045, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.025, 0.007, 8, 16, Math.PI]} /></mesh>
          <mesh position={[0, 0.098, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.036, 16]} /><meshStandardMaterial color="#2A140A" roughness={0.1} /></mesh>
        </group>
        <group position={[DESK[0] + 0.45, DESK_TOP, DESK[2] + 0.05]} rotation={[0, 0.3, 0]}>
          <Box p={[0, 0.022, 0]} s={[0.36, 0.044, 0.36]} m={tm('pizzaBox', null, { color: '#C8A878', rough: 0.9 })} />
          <mesh position={[0, 0.0445, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.1, 20]} /><meshStandardMaterial color="#B8282A" roughness={0.8} /></mesh>
        </group>
        <group position={[DESK[0] - 0.62, DESK_TOP, DESK[2] + 0.15]}>
          {Array.from({ length: 9 }, (_, k) => <Box key={k} p={[0, 0.006 + k * 0.0105, 0]} s={[0.142, 0.01, 0.125]} m={tm('cdCase' + (k % 3), null, { color: ['#2A2A2E', '#C8282A', '#E8E4D8'][k % 3], rough: 0.2 })} r={[0, rnd(k) * 0.3 - 0.15, 0]} />)}
        </group>
        <Box p={[DESK[0] - 0.42, DESK_TOP + 0.008, DESK[2] - 0.12]} s={[0.05, 0.016, 0.11]} m={tm('nokia', null, { color: '#3A4A6A', rough: 0.3, metal: 0.4 })} r={[0, 0.4, 0]} />
        {Array.from({ length: 4 }, (_, k) => <mesh key={k} position={[DESK[0] - 0.05 + k * 0.03, DESK_TOP + 0.002 + k * 0.001, DESK[2] + 0.28]} rotation={[-Math.PI / 2, 0, 0.2 * k - 0.3]}><planeGeometry args={[0.21, 0.297]} /><meshStandardMaterial color="#F4F2EC" roughness={0.9} /></mesh>)}
        {n === 22 && <Stopwatch v={watch} />}
      </group>
      <Chair p={CHAIR} />
      <Tower t={t} inside={n === 21 || n === 22 ? 1 : 0} />
      {/* the left wall: whiteboard, calendar, a band poster, a Billy bookcase with CDs and books, a guitar */}
      <group>
        <mesh position={BOARD} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[1.8, 1.125]} /><meshStandardMaterial map={wb} roughness={0.6} metalness={0} /></mesh>
        <Box p={[BOARD[0] + 0.04, BOARD[1] - 0.6, BOARD[2]]} s={[0.08, 0.02, 1.6]} m={tm('alu', null, { color: '#B8BCC4', rough: 0.3, metal: 0.8 })} />
        {[['#1E3A8A', -0.3], ['#C8282A', -0.15], ['#12924A', 0.1]].map(([c, z]) => <mesh key={z as number} position={[BOARD[0] + 0.06, BOARD[1] - 0.585, BOARD[2] + (z as number)]} rotation={[0, 0, Math.PI / 2]} material={tm('marker' + c, null, { color: c as string, rough: 0.4 })}><cylinderGeometry args={[0.009, 0.009, 0.13, 10]} /></mesh>)}
        <mesh position={CALENDAR} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.42, 0.59]} /><meshStandardMaterial map={cal} roughness={0.8} /></mesh>
        <mesh position={[W.x0 + 0.012, 1.65, 0.55]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.5, 0.7]} /><meshStandardMaterial map={posterTex('band')} roughness={0.7} /></mesh>
        <group position={[W.x0 + 0.17, 0, 1.15]}>
          <Box p={[0, 1.0, 0]} s={[0.3, 2.0, 0.02]} m={tm('billy', null, { color: '#F0ECE2', rough: 0.6 })} />
          {[0.02, 0.4, 0.78, 1.16, 1.54, 1.98].map((y) => <Box key={y} p={[0, y, -0.39]} s={[0.3, 0.02, 0.78]} m={tm('billy', null, { color: '#F0ECE2', rough: 0.6 })} />)}
          {[0.03, 0.41, 0.79, 1.17, 1.55].map((y, r) => Array.from({ length: 14 }, (_, k) => { const h = 0.18 + rnd(r * 20 + k) * 0.14; return <Box key={y + '_' + k} p={[0.0, y + h / 2 + 0.01, -0.06 - k * 0.05]} s={[0.22, h, 0.04]} m={tm('book' + ((r * 14 + k) % 6), null, { color: ['#8A2A2A', '#2A4A7A', '#D8C8A0', '#2A6A4A', '#E8A040', '#3A3A3A'][(r * 14 + k) % 6], rough: 0.7 })} />; }))}
        </group>
        <group position={[W.x0 + 0.22, 0, 0.25]} rotation={[0, 0.3, -0.12]}>
          <mesh castShadow scale={[1, 1.25, 0.32]} position={[0, 0.32, 0]} material={tm('guitar', null, { color: '#C86A2A', rough: 0.3 })}><sphereGeometry args={[0.18, 20, 14]} /></mesh>
          <Box p={[0, 0.82, 0]} s={[0.05, 0.6, 0.03]} m={tm('neck', null, { color: '#3A2416', rough: 0.4 })} />
        </group>
      </group>
      {/* the right wall: a city map, the partner's table with its chair and the cash */}
      <mesh position={[W.x1 - 0.012, 1.6, -1.2]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.6, 0.84]} /><meshStandardMaterial map={posterTex('map')} roughness={0.7} /></mesh>
      <group position={[SIDE_TABLE[0], 0, SIDE_TABLE[2]]}>
        <Box p={[0, 0.7, 0]} s={[0.7, 0.04, 0.6]} m={tm('tableTop', null, { color: '#E8E4DA', rough: 0.4 })} />
        {[[-0.3, -0.25], [0.3, -0.25], [-0.3, 0.25], [0.3, 0.25]].map(([x, z], k) => <Box key={k} p={[x, 0.34, z]} s={[0.035, 0.68, 0.035]} m={birch} />)}
      </group>
      <CashPile k={cashK} />
      {/* the paper pendant (an IKEA-style rice-paper ball) */}
      <group position={[X0 + 0.6, 2.25, -0.7]}>
        <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.004, 0.004, 0.5, 6]} /><meshStandardMaterial color="#F0F0F0" /></mesh>
        <mesh><sphereGeometry args={[0.2, 24, 18]} /><meshStandardMaterial color="#FFF4E0" emissive="#FFD8A0" emissiveIntensity={pal === 'dark' ? 0.1 : pal === 'dawn' ? 1.2 : 3.2} roughness={0.9} /></mesh>
      </group>
      {pal !== 'dark' && <mesh position={[LAMP_DESK[0] + 0.12, DESK_TOP + 0.003, LAMP_DESK[2] + 0.18]} rotation={[-Math.PI / 2, 0, 0]} material={gm('lampPool', glowTex(), '#FFC27A', 0.35 * lampOn)}><planeGeometry args={[0.7, 0.6]} /></mesh>}
      <Motes t={t} c={[X0, 1.4, -1.6]} r={[1.6, 0.9, 1.4]} n={90} col="#FFE8C0" o={0.28} s={0.004} />
    </group>
  );
};

// snow falling past the window, outside
const Snow: React.FC<{ t: number }> = ({ t }) => {
  const mesh = useMemo(() => {
    const N = 220; const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.008, 5, 4), new THREE.MeshBasicMaterial({ color: '#F4F6FF', fog: false }), N); m.frustumCulled = false; return m;
  }, []);
  const o = new THREE.Object3D();
  for (let i = 0; i < 220; i++) {
    const x = WIN.x0 - 0.3 + rnd(i) * (WIN.x1 - WIN.x0 + 0.6), z = OFF_W.zb - 0.35 - rnd(i + 9) * 0.5;
    const y = WIN.y1 + 0.3 - ((t * (0.18 + rnd(i + 3) * 0.12) + rnd(i + 5) * 2) % 1.9);
    o.position.set(x + 0.04 * Math.sin(t * 1.3 + i), y, z); o.scale.setScalar(0.6 + rnd(i + 7)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
export const _of = [clamp];
