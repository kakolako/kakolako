// A framed painting (kept from the previous film's rooms; the Cicero sets are in sets.tsx).
import React from 'react';
import { V3 } from './cues';
import { tm } from './tex3';
import { Box } from './icekit';
import { paintingTex, paintingAspect } from './paintings';

const goldM = () => tm('gold', null, { color: '#C89A3A', rough: 0.32, metal: 0.85 });
const canvasBackM = () => tm('cvback', null, { color: '#C8B894', rough: 0.9 });
const paintM = (k: string, p = 1) => tm('pm' + k + Math.round(p * 8), paintingTex(k, p), { rough: 0.55, emissive: '#ffffff', emi: 0, noBump: false, bump: 0.5 });

// a painting: canvas with its picture, a gold frame (or bare on a stretcher), facing +z of its group
export const Painting: React.FC<{ p: V3; k: string; w: number; yaw?: number; prog?: number; frame?: boolean; tilt?: number }> = ({ p, k, w, yaw = 0, prog: pr = 1, frame = true, tilt = 0 }) => {
  const h = w * paintingAspect(k), f = 0.07;
  const m = paintM(k, pr);
  m.emissiveMap = m.map; m.emissiveIntensity = 0.18;
  return (
    <group position={p} rotation={[tilt, yaw, 0]}>
      <mesh material={m} position={[0, 0, 0.012]}><planeGeometry args={[w, h]} /></mesh>
      <Box p={[0, 0, -0.01]} s={[w, h, 0.03]} m={canvasBackM()} />
      {frame && <>
        <Box p={[0, h / 2 + f / 2, 0.02]} s={[w + 2 * f, f, 0.06]} m={goldM()} />
        <Box p={[0, -h / 2 - f / 2, 0.02]} s={[w + 2 * f, f, 0.06]} m={goldM()} />
        <Box p={[-w / 2 - f / 2, 0, 0.02]} s={[f, h, 0.06]} m={goldM()} />
        <Box p={[w / 2 + f / 2, 0, 0.02]} s={[f, h, 0.06]} m={goldM()} />
      </>}
    </group>
  );
};
