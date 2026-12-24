import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, delayRender, continueRender, getInputProps } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { loadFonts } from './fonts';
import { Scene } from './Scene';
import { FPS, T, camAt, clamp, shotStart, shotNo, cutOf } from './cues';
import words from './words.json';

loadFonts();
const inter = { fontFamily: 'Inter', waitUntilDone: () => Promise.resolve() };

// one word at a time, just below the middle
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const W = words as { w: string; s: number; e: number }[];
  let i = -1;
  for (let k = 0; k < W.length; k++) { if (W[k].s <= t + 0.02) i = k; else break; }
  if (i < 0) return null;
  const nextS = i + 1 < W.length ? W[i + 1].s : W[i].e + 0.3;
  if (t > Math.min(W[i].e + 0.35, nextS)) return null;
  const pop = Math.min(1, (t - W[i].s + 0.02) / 0.07);
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: 1150, textAlign: 'center' }}>
      <span style={{
        display: 'inline-block', transform: `scale(${0.82 + 0.18 * pop})`,
        fontFamily: inter.fontFamily, fontWeight: 900, fontSize: 66, lineHeight: 1.1, color: '#fff',
        WebkitTextStroke: '11px #000', paintOrder: 'stroke fill', textShadow: '0 4px 12px rgba(0,0,0,0.45)',
      }}>{W[i].w.replace(/["“”]/g, '').replace(/[.,!?:;]+$/, '')}</span>
    </div>
  );
};

// a short tag at the top of the frame on a few shots: the year, the count, the place, the turn, the trick
const tagAt = (t: number): [string, number] | null => {
  const n = shotNo(t), r = (x: string, a: number): [string, number] | null => (t >= a ? [x, a] : null);
  switch (n) {
    case 2: return r('LAS VEGAS, 1958', cutOf(2));
    case 12: return t < T.sends - 0.1 ? r('TWICE A DAY', cutOf(12)) : null;
    case 13: return r('DAY 36', cutOf(13));
    case 14: return t < T.nobody - 0.05 ? (t < T.over + 0.5 ? r('DAY 36', cutOf(13)) : null) : r('PILOTS AWAKE: 0', T.nobody - 0.05);
    case 16: return r('DAY 39', cutOf(16));
    case 18: return t < T.brk ? r('DAY 50', cutOf(18)) : r('NEW RECORD!', T.brk);
    case 19: { const a = cutOf(19), d = 51 + Math.floor(clamp((t - a - 0.1) / Math.max(0.1, cutOf(20) - a - 0.35)) * 13); return r('DAY ' + d, a - 1); }
    case 20: return r('DAY 64', cutOf(20) - 1);
    case 22: return r('IF HE CHEATED', cutOf(22));
    case 25: return r('64 DAYS', cutOf(25));
    default: return null;
  }
};
const DayTag: React.FC<{ t: number }> = ({ t }) => {
  const g = tagAt(t); if (!g) return null; const [txt, from] = g, n = shotNo(t);
  const u = clamp((t - from) / 0.12), o = n === 18 || n === 19 ? 1 : Math.min(1, (cutOf(n + 1) - t) / 0.1 + 0.2);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', opacity: Math.min(1, o), transform: `scale(${0.8 + 0.2 * u})` }}>
      <span style={{ fontFamily: inter.fontFamily, fontWeight: 900, fontSize: txt.length > 13 ? 84 : 92, letterSpacing: 4, color: '#FFE58A', WebkitTextStroke: '12px #1A120A', paintOrder: 'stroke fill', textShadow: '0 5px 14px rgba(0,0,0,0.5)' }}>{txt}</span>
    </div>
  );
};

// white comic speed lines when the camera moves fast
const SpeedLines: React.FC<{ t: number }> = ({ t }) => {
  if (shotStart(t) !== shotStart(t + 1 / FPS) || shotStart(t) !== shotStart(t - 1 / FPS)) return null;
  const a = camAt(t), b = camAt(t + 1 / FPS);
  const v = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]) * FPS;
  const o = clamp((v - 8) / 6) * 0.4;
  if (o <= 0.01) return null;
  const lines = Array.from({ length: 28 }, (_, i) => {
    const an = (i / 28) * Math.PI * 2 + Math.sin(i * 7.3) * 0.1;
    const r0 = 560 + ((i * 97 + Math.floor(t * 20) * 31) % 200), len = 260 + ((i * 53) % 220);
    return <line key={i} x1={540 + Math.cos(an) * r0} y1={960 + Math.sin(an) * r0 * 1.4} x2={540 + Math.cos(an) * (r0 + len)} y2={960 + Math.sin(an) * (r0 + len) * 1.4} stroke="white" strokeWidth={6 + (i % 3) * 3} strokeLinecap="round" />;
  });
  return <svg width={1080} height={1920} style={{ position: 'absolute', opacity: o }}>{lines}</svg>;
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const [handle] = useState(() => delayRender('fonts'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([inter.waitUntilDone(), document.fonts.ready]).then(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  const props = getInputProps() as { noCaptions?: boolean; noAudio?: boolean };
  return (
    <AbsoluteFill style={{ backgroundColor: '#10141c' }}>
      {ready && (
        <ThreeCanvas width={1080} height={1920} dpr={1} gl={{ antialias: false, preserveDrawingBuffer: true }} camera={{ fov: 40, position: [0, 2, 6] }} shadows>
          <Scene t={t} frame={frame} />
        </ThreeCanvas>
      )}
      <DayTag t={t} />
      {!props.noCaptions && <Captions t={t} />}
      {!props.noAudio && <Audio src={staticFile('mix.wav')} />}
    </AbsoluteFill>
  );
};
