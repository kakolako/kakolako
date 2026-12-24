// The channel's hidden fox (the LanternFox logo: orange fox, white muzzle, lantern). One per film, small, standing still, half behind
// something, never pointed out. Reusable: <HiddenFox p={feet} cam={camera} h={height in metres} />, in the parent's coordinates.
import React from 'react';
import * as THREE from 'three';
import type { V3 } from './cues';
import { tm } from './tex3';
import { ct } from './tex2';
const HEAD = 'M262,318 L222,150 L352,236 Q400,224 448,236 L578,150 L538,318 Q610,372 596,438 L626,470 L572,480 Q520,560 400,606 Q280,560 228,480 L174,470 L204,438 Q190,372 262,318Z';
const MUZ = 'M400,606 Q300,566 244,470 Q322,474 400,428 Q478,474 556,470 Q500,566 400,606Z';
const INK = '#160C0E';
const foxTex = () => ct('foxT', 512, 640, (g) => {
  g.clearRect(0, 0, 512, 640); g.lineJoin = 'round'; g.lineCap = 'round';
  const shape = (d: string, f: string, w: number) => { const p = new Path2D(d); g.fillStyle = f; g.fill(p); if (w) { g.strokeStyle = INK; g.lineWidth = w; g.stroke(p); } };
  g.save(); g.scale(0.64, 0.64);   // drawn on an 800 x 1000 sheet, feet at y 985
  shape('M250,960 Q60,990 70,800 Q80,700 160,690 Q150,800 270,850Z', '#E27A34', 18); shape('M70,800 Q80,700 160,690 Q155,740 172,778 Q120,800 70,800Z', '#FCF9F4', 12);
  shape('M300,560 Q220,760 250,975 L550,975 Q580,760 500,560Z', '#E27A34', 18); shape('M335,590 Q400,650 465,590 Q490,760 400,850 Q310,760 335,590Z', '#FCF9F4', 0);
  shape('M320,975 L330,850 M480,975 L470,850', '#E27A34', 12);
  shape(HEAD, '#EC853C', 20); shape('M258,292 L240,196 L318,250Z', '#5A2A16', 0); shape('M542,292 L560,196 L482,250Z', '#5A2A16', 0); shape(MUZ, '#FCF9F4', 11);
  g.fillStyle = INK; for (const x of [322, 478]) { g.beginPath(); g.ellipse(x, 388, 27, 33, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(400, 542, 32, 22, 0, 0, 7); g.fill();
  g.fillStyle = '#FFFFFF'; for (const x of [331, 487]) { g.beginPath(); g.arc(x, 377, 9, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 44; g.beginPath(); g.moveTo(515, 690); g.lineTo(640, 640); g.stroke(); g.strokeStyle = '#E27A34'; g.lineWidth = 22; g.stroke();
  g.translate(650, 665); shape('M-34,-14 H34 V2 H-34Z', '#B87418', 10); shape('M-32,2 L32,2 L42,104 L-42,104Z', '#FFD36E', 12); shape('M-15,24 Q0,46 -4,74 Q16,58 11,34 Q4,46 -15,24Z', '#FFF4C8', 0); shape('M-50,102 H50 V122 H-50Z', '#B87418', 10);
  g.restore();
});
export const HiddenFox: React.FC<{ p: V3; cam: V3; h?: number }> = ({ p, cam, h = 0.95 }) => (
  <mesh position={[p[0], p[1] + h / 2, p[2]]} rotation={[0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0]} material={tm('foxM', foxTex(), { rough: 0.8, noBump: true, alpha: 0.4, side: THREE.DoubleSide })} castShadow>
    <planeGeometry args={[h * 0.8, h]} />
  </mesh>
);
