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
const DAYS: Record<number, string> = { 2: 'JAPAN, 2011', 15: '3,000 PEOPLE', 18: '12 SEATS' };
// the climb counts its waves; the crossing counts its days
const waveTxt = (t: number) => (t > T.c1 - 0.5 && t < T.c1 + 0.35 ? 'WAVE 1' : t > T.c2 - 0.5 && t < T.c2 + 0.3 ? 'WAVE 2' : t > T.c3 - 0.5 ? 'WAVE 3' : '');
const dayTxt = (t: number) => 'DAY ' + (1 + Math.floor(clamp((t - cutOf(21)) / Math.max(0.1, cutOf(22) - cutOf(21) - 0.35)) * 13));
const DayTag: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t), txt = n === 10 || n === 11 ? waveTxt(t) : n === 21 ? dayTxt(t) : n === 14 ? (t > T.ferry - 0.05 ? 'FERRIES: 0' : '') : n === 18 && t < T.twelve - 0.05 ? '' : DAYS[n]; if (!txt) return null;
  const from = n === 18 ? T.twelve - 0.05 : n === 14 ? T.ferry - 0.05 : cutOf(n), u = clamp((t - from) / 0.12), o = Math.min(1, (cutOf(n + 1) - t) / 0.1 + 0.2);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', opacity: Math.min(1, o), transform: `scale(${0.8 + 0.2 * u})` }}>
      <span style={{ fontFamily: inter.fontFamily, fontWeight: 900, fontSize: 92, letterSpacing: 4, color: '#FFE58A', WebkitTextStroke: '12px #1A120A', paintOrder: 'stroke fill', textShadow: '0 5px 14px rgba(0,0,0,0.5)' }}>{txt}</span>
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
