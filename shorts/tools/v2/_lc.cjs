const fs=require('fs');const p=process.argv[2];const raw=fs.readFileSync(p,'utf8');const crlf=raw.includes('\r\n');let s=raw.replace(/\r\n/g,'\n');
const a=s.indexOf('// a plotting model: a grey wooden landing ship');const b=s.indexOf('const BigArrow');
if(a<0||b<0)throw 'nf';
const NEW=`// a plotting model (v2): a painted landing ship with a shaped, bevelled hull, a deck, a bridge with windows, a funnel,
// a lowered bow ramp, deck crates and a flag
const LC_HULL = (() => { const s = new THREE.Shape(); const L = 0.034, W = 0.012; s.moveTo(-L, -W * 0.75); s.quadraticCurveTo(-L - 0.006, 0, -L, W * 0.75);
  s.lineTo(L - 0.004, W); s.lineTo(L, W * 0.85); s.lineTo(L, -W * 0.85); s.lineTo(L - 0.004, -W); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.0022, bevelThickness: 0.0022, bevelSegments: 3, curveSegments: 10 }); g.rotateX(-PI / 2); return g; })();
const LandingModel: React.FC<{ p: V3; yaw: number; s?: number }> = ({ p, yaw, s = 1.15 }) => {
  const hull = tm('rmModelHull', null, { color: '#7E8892', rough: 0.38, metal: 0.15 });
  const dark = tm('rmModelDark', null, { color: '#4A5058', rough: 0.45 });
  const deck = tm('rmModelDeck', null, { color: '#9A8466', rough: 0.6 });
  const red = tm('rmModelRed', null, { color: '#8A2A22', rough: 0.5 });
  const win = tm('rmModelWin', null, { color: '#1A2026', rough: 0.15, metal: 0.4 });
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={s}>
      <mesh geometry={LC_HULL} position={[0, 0.0022, 0]} material={hull} castShadow receiveShadow />
      <mesh position={[0, 0.0022, 0]} rotation={[-PI / 2, 0, 0]} material={red}><planeGeometry args={[0.07, 0.026]} /></mesh>
      <mesh position={[0.002, 0.0165, 0]} rotation={[-PI / 2, 0, 0]} material={deck} receiveShadow><planeGeometry args={[0.058, 0.02]} /></mesh>
      {/* the bow ramp, lowered a little */}
      <Box p={[0.037, 0.011, 0]} s={[0.004, 0.013, 0.021]} r={[0, 0, -0.35]} m={dark} />
      {/* the bridge: two decks with a row of windows, a mast */}
      <Box p={[-0.02, 0.022, 0]} s={[0.018, 0.011, 0.018]} m={hull} />
      <Box p={[-0.022, 0.03, 0]} s={[0.012, 0.007, 0.014]} m={hull} />
      {[-1, 1].map((k) => <Box key={k} p={[-0.022, 0.031, k * 0.0072]} s={[0.009, 0.0025, 0.0006]} m={win} />)}
      <Box p={[-0.0158, 0.031, 0]} s={[0.0006, 0.0025, 0.01]} m={win} />
      <Cyl p={[-0.028, 0.03, 0.004]} r0={0.0028} h={0.012} m={dark} />
      <Cyl p={[-0.022, 0.042, 0]} r0={0.0006} h={0.02} m={dark} />
      {/* deck cargo: crates and a lorry-shaped block under a tarpaulin */}
      {[[0.006, -0.004], [0.014, 0.004], [0.022, -0.003]].map(([x, z], i) => <Box key={i} p={[x, 0.0195, z]} s={[0.006, 0.005, 0.006]} m={i === 1 ? tm('rmModelTarp', null, { color: '#5A6A3A', rough: 0.8 }) : deck} />)}
      <MapFlag p={[-0.022, 0.034, 0]} col="#2A4AA8" s={0.35} />
    </group>
  );
};
`;
s=s.slice(0,a)+NEW+s.slice(b);
// the rake: a turned handle and a bevelled blade instead of a stick and a block
s=s.replace(`    <Box p={[0, 0.012, 0]} s={[0.012, 0.022, 0.16]} m={rakeM()} />`,`    <Box p={[0, 0.012, 0]} s={[0.014, 0.024, 0.17]} m={rakeM()} />\n    <Box p={[0.0, 0.026, 0]} s={[0.02, 0.006, 0.05]} m={brassM()} />`);
fs.writeFileSync(p,crlf?s.replace(/\n/g,'\r\n'):s);console.log('ok');
