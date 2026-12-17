// The cast on one sheet: npx remotion still src/CastSheet.tsx Cast out/cast.jpg
import React, { useEffect, useRef } from 'react';
import { AbsoluteFill, Composition, registerRoot } from 'remotion';
import { drawChar, setLook, CharSpec } from './draw';
import * as C from './chars';
const LIST: [string, CharSpec][] = [['Harrison young', C.HARRISON_Y], ['Harrison grey', C.HARRISON_M], ['Harrison old', C.HARRISON_O], ['Harrison at court', C.HARRISON_COURT],
  ['William', C.WILLIAM], ['Mocker', C.MOCKER], ['Judge', C.JUDGE], ['Astronomer 3', C.ASTRO3], ['King', C.KING], ['Cook', C.COOK], ['Master', C.MASTER], ['Tar', C.TAR], ['Tar 2', C.TAR2]];
const X = 448, Y = 576;
const Cell: React.FC<{ s: CharSpec; name: string }> = ({ s, name }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { setLook('locked', false); const g = ref.current!.getContext('2d')!; g.save(); g.translate(96, 112); drawChar(g, { ...s, eyes: 'half', mouth: 'smirk' }); g.restore(); }, [s]);
  return <div style={{ width: X, textAlign: 'center', fontFamily: 'sans-serif', fontWeight: 900, fontSize: 26, color: '#2a221a' }}><canvas ref={ref} width={X} height={Y} /><div>{name}</div></div>;
};
const Cast: React.FC = () => <AbsoluteFill style={{ background: '#CFC4B0', display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }}>{LIST.map(([n, s]) => <Cell key={n} s={s} name={n} />)}</AbsoluteFill>;
registerRoot(() => <Composition id="Cast" component={Cast} durationInFrames={1} fps={30} width={448 * 7} height={620 * 2} />);
