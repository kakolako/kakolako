// The cast on one sheet: npx remotion still src/CastSheet.tsx Cast out/cast.jpg
import React, { useEffect, useRef } from 'react';
import { AbsoluteFill, Composition, registerRoot } from 'remotion';
import { drawChar, setLook, CharSpec } from './draw';
import * as C from './chars';
const LIST: [string, CharSpec][] = [['Planner', C.PLANNER], ['Partner', C.PARTNER], ['Admiral', C.ADMIRAL], ['Staff 1', C.STAFF1], ['Staff 2', C.STAFF2], ['Staff 3', C.STAFF3], ['Major', C.MAJOR], ['Fisher', C.FISHER], ['Agent', C.AGENT], ['Spanish', C.SPANISH], ['Attache', C.ATTACHE], ['General', C.GENERAL], ['Sub 1', C.SUB1], ['Captain', C.CAPTAIN], ['Gent 1', C.GENT1], ['Gent 2', C.GENT2]];
const X = 448, Y = 576;
const Cell: React.FC<{ s: CharSpec; name: string }> = ({ s, name }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { setLook('locked', false); const g = ref.current!.getContext('2d')!; g.save(); g.translate(96, 112); drawChar(g, { ...s, eyes: s.eyes === 'shut' ? 'shut' : 'half', mouth: s.eyes === 'shut' ? 'line' : 'smirk', propR: s === C.PLANNER ? 'pipe' : s === C.ADMIRAL ? 'teacup' : s === C.AGENT ? 'binos' : undefined, armR: s === C.PLANNER || s === C.ADMIRAL ? 1.2 : 0.3, bendR: 60 }); g.restore(); }, [s]);
  return <div style={{ width: X, textAlign: 'center', fontFamily: 'sans-serif', fontWeight: 900, fontSize: 26, color: '#2a221a' }}><canvas ref={ref} width={X} height={Y} /><div>{name}</div></div>;
};
const Cast: React.FC = () => <AbsoluteFill style={{ background: '#CFC4B0', display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }}>{LIST.map(([n, s]) => <Cell key={n} s={s} name={n} />)}</AbsoluteFill>;
registerRoot(() => <Composition id="Cast" component={Cast} durationInFrames={1} fps={30} width={448 * 8} height={620 * 2} />);
