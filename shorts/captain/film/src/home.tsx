// The captain's living room: tatami, a low table, paper screens with the harbour light behind them, a chest with the radio on it,
// a round paper lamp that swings when the ground moves, family pictures, a cup shelf that rattles.
import React from 'react';
import * as THREE from 'three';
import { V3, HOME, quake, T, rnd, clamp } from './cues';
import { tm } from './tex3';
import { ct } from './tex2';
import { Box, Cyl, woodM } from './icekit';
import { sunflowerTex } from './sea';
import type { Fx } from './fx';
const PI = Math.PI;
const tatami = () => ct('hmTat', 512, 512, (g, r) => { g.fillStyle = '#C4BC82'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 4) { g.fillStyle = `rgba(${r() < 0.5 ? '90,84,40' : '240,236,190'},${0.1 + r() * 0.14})`; g.fillRect(0, y, 512, 2); } g.fillStyle = '#2E4A3A'; g.fillRect(0, 0, 512, 16); g.fillRect(0, 496, 512, 16); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, 5, 512); });
const shoji = () => ct('hmShoji', 512, 640, (g) => { const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#FFF9EA'); gr.addColorStop(1, '#F0DDB8'); g.fillStyle = gr; g.fillRect(0, 0, 512, 640); g.fillStyle = '#7A5636'; for (let i = 0; i <= 4; i++) g.fillRect(i * 125, 0, 12, 640); for (let i = 0; i <= 6; i++) g.fillRect(0, i * 90, 512, 9); g.fillRect(0, 548, 512, 92); g.fillStyle = '#8E6844'; g.fillRect(16, 560, 480, 68); });
const wall = () => ct('hmWall', 512, 512, (g, r) => { g.fillStyle = '#D2BE94'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,90,50' : '250,236,200'},${r() * 0.16})`; g.fillRect(r() * 512, r() * 512, 2, 2 + r() * 3); } });
const photo = (k: number) => ct('hmPh' + k, 256, 192, (g) => { const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, ['#A8D0E8', '#F0D0A0', '#B8D8B8'][k]); gr.addColorStop(1, ['#3A7A9A', '#C88A58', '#5A8A5A'][k]); g.fillStyle = gr; g.fillRect(0, 0, 256, 192); if (k === 0) { g.fillStyle = '#F4F2EA'; g.beginPath(); g.moveTo(50, 120); g.lineTo(210, 112); g.lineTo(186, 148); g.lineTo(70, 148); g.fill(); g.fillRect(110, 84, 50, 34); g.fillStyle = '#1E62B0'; g.fillRect(52, 118, 156, 6); } else for (let i = 0; i < 3; i++) { g.fillStyle = '#F4EBDC'; g.beginPath(); g.arc(70 + i * 58, 92 + (i === 1 ? -8 : 6), 24, 0, 7); g.fill(); g.fillStyle = ['#C84A4A', '#3A5A9A', '#E0A83A'][i]; g.fillRect(46 + i * 58, 120, 48, 72); } });
export const homeFx = (t: number): Fx[] => { const q = quake(t), sw = 0.42 * q * Math.sin(t * 7.5); return [
  { pos: [HOME[0] + sw * 0.8, 2.55, HOME[2] + 0.7], col: '#FFDCAC', i: 8, rim: 0.9, shadow: true },
  { pos: [HOME[0] - 2.0, 1.7, HOME[2] + 0.6], col: '#E8F0FF', i: 5, rim: 1.6 },
]; };
export const Home: React.FC<{ t: number }> = ({ t }) => {
  const q = quake(t), j = (k: number, a = 0.03) => a * q * Math.sin(t * (38 + k * 5) + k * 2), sw = 0.24 * q * Math.sin(t * 7.5);
  const w = woodM('#6A4428'), lw = woodM('#A87848'), wl = tm('hmWallM', wall(), { rough: 0.95, bump: 0.3, rep: [2, 1] });
  const sh = tm('hmShojiM', shoji(), { rough: 0.9, noBump: true, emissive: '#FFF2D8', emi: 0.5, emiMap: true });
  // a cup walks off the shelf and drops on "shakes"
  const fall = clamp(t - T.shakes - 0.15, 0, 9), fy = Math.max(0.08, 1.62 - 4.9 * fall * fall);
  return (
    <group position={HOME}>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0, 0.6]} material={tm('hmTatM', tatami(), { rough: 0.95, bump: 0.5, rep: [3, 6] })} receiveShadow><planeGeometry args={[6.4, 6.4]} /></mesh>
      <mesh position={[0, 1.6, -2.1]} material={wl} receiveShadow><planeGeometry args={[6.4, 3.2]} /></mesh>
      <mesh position={[-3.0, 1.6, 0.6]} rotation={[0, PI / 2, 0]} material={wl} receiveShadow><planeGeometry args={[6.4, 3.2]} /></mesh>
      <mesh position={[3.0, 1.6, 0.6]} rotation={[0, -PI / 2, 0]} material={wl} receiveShadow><planeGeometry args={[6.4, 3.2]} /></mesh>
      <mesh position={[0, 3.2, 0.6]} rotation={[PI / 2, 0, 0]} material={tm('hmCeil', null, { color: '#9A7248', rough: 0.9 })}><planeGeometry args={[6.4, 6.4]} /></mesh>
      {[-1.7, -0.6, 0.5, 1.6].map((z) => <Box key={z} p={[0, 3.12, z]} s={[6.4, 0.12, 0.1]} m={w} />)}
      {/* posts and beams; the paper screens on the right of the back wall */}
      {[-2.95, -0.05, 2.95].map((x) => <Box key={x} p={[x, 1.6, -2.03]} s={[0.14, 3.2, 0.14]} m={w} />)}
      <Box p={[0, 2.25, -2.03]} s={[6.2, 0.13, 0.15]} m={w} /><Box p={[0, 0.05, -2.03]} s={[6.2, 0.1, 0.13]} m={w} />
      {[0.74, 2.16].map((x, i) => <mesh key={x} position={[x + j(i, 0.012), 1.13, -2.0 + i * 0.03]} material={sh}><planeGeometry args={[1.44, 2.1]} /></mesh>)}
      {/* the chest, the radio, a vase; pictures over it */}
      <group position={[-1.45 + j(1, 0.012), 0, -1.72]}>
        <Box p={[0, 0.5, 0]} s={[1.7, 1.0, 0.5]} m={w} />
        {[0.27, 0.58, 0.86].map((y, i) => [-0.42, 0.42].map((x) => <group key={y + '_' + x}><Box p={[x, y, 0.26]} s={[0.78, i === 2 ? 0.2 : 0.27, 0.03]} m={lw} /><Cyl p={[x, y, 0.29]} r0={0.03} h={0.03} rot={[PI / 2, 0, 0]} m={tm('hmBr', null, { color: '#2A2622', rough: 0.4, metal: 0.7 })} seg={10} /></group>))}
        <group position={[0.36, 1.0 + Math.abs(j(3, 0.02)), 0.04]} rotation={[0, 0.12, j(4, 0.03)]}>
          <Box p={[0, 0.2, 0]} s={[0.66, 0.38, 0.2]} m={tm('hmRad', null, { color: '#B83A2C', rough: 0.35 })} />
          <Cyl p={[-0.17, 0.2, 0.105]} r0={0.13} h={0.02} rot={[PI / 2, 0, 0]} m={tm('hmSpk', null, { color: '#23211F', rough: 0.8 })} />
          {[0.05, 0.09].map((r0) => <mesh key={r0} position={[-0.17, 0.2, 0.12]} material={tm('capSteel', null, { color: '#C4CCD0', rough: 0.3, metal: 0.75 })}><torusGeometry args={[r0, 0.006, 6, 24]} /></mesh>)}
          <Box p={[0.15, 0.28, 0.105]} s={[0.27, 0.09, 0.02]} m={tm('hmDial', null, { color: '#FFE8B0', rough: 0.3, emissive: '#FFC860', emi: 1.4 })} />
          <Box p={[0.12 + 0.02 * Math.sin(t), 0.28, 0.12]} s={[0.012, 0.08, 0.01]} m={tm('hmNeedle', null, { color: '#C82A1A' })} />
          {[0.07, 0.17, 0.26].map((x) => <Cyl key={x} p={[x, 0.13, 0.11]} r0={0.032} h={0.03} rot={[PI / 2, 0, 0]} m={tm('capSteel', null, { color: '#C4CCD0', rough: 0.3, metal: 0.75 })} seg={14} />)}
          <Cyl p={[0.3, 0.72, 0]} r0={0.008} h={0.75} rot={[0, 0, -0.3]} m={tm('capSteel', null, { color: '#C4CCD0', rough: 0.3, metal: 0.75 })} seg={6} />
          <Box p={[0, 0.43, 0]} s={[0.4, 0.03, 0.04]} m={tm('hmSpk', null, { color: '#23211F', rough: 0.8 })} />
        </group>
        <group position={[-0.5, 1.0, 0.02]} rotation={[0, 0, j(6, 0.07)]}><Cyl p={[0, 0.16, 0]} r0={0.07} r1={0.1} h={0.32} m={tm('hmVase', null, { color: '#2E6A9A', rough: 0.2 })} />
          <mesh position={[0.03, 0.62, 0.02]} material={tm('capFlower', sunflowerTex(), { rough: 0.5, noBump: true, alpha: 0.4, side: THREE.DoubleSide })}><planeGeometry args={[0.36, 0.36]} /></mesh><Cyl p={[0.01, 0.4, 0]} r0={0.012} h={0.3} m={tm('hmStem', null, { color: '#4A7A3A' })} seg={6} /></group>
      </group>
      {[[-2.15, 0], [-1.45, 1], [-0.75, 2]].map(([x, k]) => <group key={k} position={[x, 1.98 + 0.06 * (k % 2), -2.05]} rotation={[0, 0, j(k + 7, 0.09)]}><Box p={[0, 0, 0]} s={[0.56, 0.44, 0.03]} m={w} /><mesh position={[0, 0, 0.022]} material={tm('hmPhM' + k, photo(k), { rough: 0.3, noBump: true })}><planeGeometry args={[0.48, 0.36]} /></mesh></group>)}
      {/* a shelf of cups on the left wall; one falls */}
      <Box p={[-2.86, 1.5, -0.6]} s={[0.26, 0.05, 1.5]} m={lw} />
      {[-1.15, -0.85, -0.55, -0.2].map((z, i) => <Cyl key={z} p={[-2.86, 1.6 + Math.abs(j(i, 0.03)), z]} r0={0.06} r1={0.045} h={0.13} m={tm('hmCup' + (i % 2), null, { color: i % 2 ? '#E8E0D0' : '#4A7A9A', rough: 0.25 })} seg={16} />)}
      {/* the low table: tea, a bowl of oranges */}
      <group position={[1.15 + j(8, 0.015), 0, 0.35]}>
        <Box p={[0, 0.37, 0]} s={[1.5, 0.07, 0.9]} m={lw} />{[-0.62, 0.62].map((x) => [-0.34, 0.34].map((z) => <Box key={x + '_' + z} p={[x, 0.17, z]} s={[0.08, 0.34, 0.08]} m={w} />))}
        {[[-0.45, 0.1], [0.1, -0.22], [0.5, 0.16]].map(([x, z], i) => <Cyl key={i} p={[x + j(i + 9, 0.02), 0.46 + Math.abs(j(i, 0.03)), z]} r0={0.055} r1={0.04} h={0.11} m={tm('hmCup' + (i % 2), null, { color: i % 2 ? '#E8E0D0' : '#4A7A9A', rough: 0.25 })} seg={16} />)}
        <Cyl p={[0.05, 0.45, 0.2]} r0={0.2} r1={0.1} h={0.1} m={tm('hmBowl', null, { color: '#8A3A2A', rough: 0.3 })} />{[0, 1, 2, 3].map((i) => <mesh key={i} position={[0.05 + 0.08 * Math.cos(i * 1.6), 0.55 + (i === 3 ? 0.08 : 0), 0.2 + 0.08 * Math.sin(i * 1.6)]} material={tm('hmOr', null, { color: '#F08A20', rough: 0.55 })} castShadow><sphereGeometry args={[0.07, 14, 12]} /></mesh>)}
      </group>
      {[[0.25, 1.05, '#B84A4A'], [2.1, 0.6, '#3A5A8A']].map(([x, z, c]) => <Box key={x} p={[x as number, 0.05, z as number]} s={[0.55, 0.1, 0.55]} m={tm('hmCush' + c, null, { color: c as string, rough: 0.95 })} />)}
      <Cyl p={[-0.95, fy, -0.9]} r0={0.06} r1={0.045} h={0.13} rot={[fall * 5, 0, fall * 3]} m={tm('hmCup1', null, { color: '#E8E0D0', rough: 0.25 })} seg={16} />
      {/* the round paper lamp on its cord */}
      <group position={[0, 3.15, -0.3]} rotation={[sw * 0.4, 0, sw]}><Cyl p={[0, -0.25, 0]} r0={0.012} h={0.5} m={tm('hmSpk', null, { color: '#23211F', rough: 0.8 })} seg={6} /><mesh position={[0, -0.72, 0]} scale={[1, 0.82, 1]} material={tm('hmLamp', null, { color: '#FFF0D0', emissive: '#FFDCA0', emi: 1.25, rough: 0.9 })}><sphereGeometry args={[0.3, 28, 20]} /></mesh>{[-0.14, -0.05, 0.05, 0.14].map((y) => <mesh key={y} position={[0, -0.72 + y, 0]} rotation={[PI / 2, 0, 0]} material={lw}><torusGeometry args={[Math.sqrt(Math.max(0.01, 0.092 - (y / 0.82) ** 2)), 0.006, 6, 40]} /></mesh>)}</group>
      {/* dust shaken from the beams */}
      {q > 0.05 && Array.from({ length: 26 }, (_, i) => { const u = (t * 0.8 + rnd(i)) % 1; return <mesh key={'d' + i} position={[(rnd(i * 3) - 0.5) * 4, 3.05 - u * 2.2, -1.9 + rnd(i * 5) * 1.1]} material={tm('hmDust', null, { color: '#E8D8B0', transparent: true, opacity: 0.55 })}><sphereGeometry args={[0.012 + rnd(i * 7) * 0.014, 6, 5]} /></mesh>; })}
    </group>
  );
};
