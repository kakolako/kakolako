// The cast on one sheet: npx remotion still src/CastSheet.tsx Cast out/cast.jpg
import React, { useEffect, useRef } from 'react';
import { AbsoluteFill, Composition, registerRoot } from 'remotion';
import { drawChar, setLook, CharSpec } from './draw';
import * as C from './chars';
const LIST: [string, CharSpec][] = [['Artist', C.ARTIST], ['GI 1', C.GI1], ['GI 2', C.GI2], ['GI 3', C.GI3], ['Designer', C.DESIGNER], ['Sound', C.SOUND], ['Radio', C.RADIO], ['Sergeant', C.SARGE], ['Tanker 2', C.TANKER2], ['Farmer 1', C.FARMER1], ['Farmer 2', C.FARMER2], ['Spy', C.SPY], ['Listener', C.LISTENER], ['Officer', C.OFFICER]];
const X = 448, Y = 576;
const Cell: React.FC<{ s: CharSpec; name: string }> = ({ s, name }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { setLook('locked', false); const g = ref.current!.getContext('2d')!; g.save(); g.translate(96, 112); drawChar(g, { ...s, eyes: 'half', mouth: 'smirk' }); g.restore(); }, [s]);
  return <div style={{ width: X, textAlign: 'center', fontFamily: 'sans-serif', fontWeight: 900, fontSize: 26, color: '#2a221a' }}><canvas ref={ref} width={X} height={Y} /><div>{name}</div></div>;
};
const Cast: React.FC = () => <AbsoluteFill style={{ background: '#CFC4B0', display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }}>{LIST.map(([n, s]) => <Cell key={n} s={s} name={n} />)}</AbsoluteFill>;
registerRoot(() => <Composition id="Cast" component={Cast} durationInFrames={1} fps={30} width={448 * 7} height={620 * 2} />);
