// Hero objects shared by the sets, modelled from the references in PRODUCTION_BRIEF.md (section 2):
// - H4 (RMG ZAA0037; completed 1759): a large silver pair-cased watch, about 13 cm across and 1.45 kg; a white enamel dial
//   (102 mm) with black Roman hours, an outer minute ring with Arabic fives, an ornate black floral scroll in the centre,
//   blued-steel hour and minute hands with open loops, a centre seconds hand that steps five times a second; a pendant and a
//   bow at twelve. K1 (Kendall's copy, Cook's "trusty friend") looks almost the same, so the same model plays it.
// - H1 (RMG ZAA0034; 1730-35): brass and bronze, about 63 cm each way: a silvered front plate with four small dials (hours,
//   minutes, seconds, days) round a cartouche; two big bar ("dumbbell") balances with brass balls, swinging in opposite
//   directions, linked by crossed wires; helical springs; wooden wheels inside the frame.
// - H3 (RMG ZAA0036; 1740-59): a tall brass frame carrying two large circular balances linked at the top, the dial at the
//   front, in a glazed table case hung in gimbals (Thomas King's portrait shows it behind Harrison).
// - Brass candlesticks and a tin-and-horn lantern of the period (V&A metalwork; RMG ship's lanterns).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, rnd } from './cues';
import { ct, glowTex } from './tex2';
import { tm, brassTex } from './tex3';

// ---------------------------------------------------------------- materials
export const silverM = () => tm('silver', null, { color: '#D8DCE2', rough: 0.22, metal: 1.0 });
export const brassM = () => tm('brassH', brassTex(), { color: '#E0B460', rough: 0.3, metal: 0.95 });
export const brassDkM = () => tm('brassDkH', brassTex(), { color: '#A8822E', rough: 0.4, metal: 0.9 });
export const bluedM = () => tm('blued', null, { color: '#22305E', rough: 0.25, metal: 0.9 });
export const steelM = () => tm('steelH', null, { color: '#9AA0AA', rough: 0.3, metal: 0.95 });

// ---------------------------------------------------------------- the H4 dial
export const h4DialTex = () => ct('h4dial', 1024, 1024, (g) => {
  const C = 512;
  const enamel = g.createRadialGradient(C - 120, C - 140, 40, C, C, 520); enamel.addColorStop(0, '#FFFFFB'); enamel.addColorStop(1, '#EEEAE0');
  g.fillStyle = enamel; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = '#141214'; g.fillStyle = '#141214';
  // minute track: two rings with ticks, Arabic fives outside
  g.lineWidth = 3; for (const r of [470, 432]) { g.beginPath(); g.arc(C, C, r, 0, 7); g.stroke(); }
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; g.lineWidth = i % 5 ? 3 : 7; g.beginPath(); g.moveTo(C + Math.sin(a) * 432, C - Math.cos(a) * 432); g.lineTo(C + Math.sin(a) * 470, C - Math.cos(a) * 470); g.stroke(); }
  g.font = '600 40px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; g.save(); g.translate(C + Math.sin(a) * 494, C - Math.cos(a) * 494); g.rotate(a); g.fillText(String(i * 5), 0, 0); g.restore(); }
  // Roman hours, radial
  const rom = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  g.font = '700 74px Georgia, serif';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.save(); g.translate(C + Math.sin(a) * 372, C - Math.cos(a) * 372); g.rotate(a); g.fillText(rom[i], 0, 0); g.restore(); }
  g.lineWidth = 3; g.beginPath(); g.arc(C, C, 318, 0, 7); g.stroke();
  // the floral scroll in the centre: eight mirrored acanthus scrolls round a small boss
  g.save(); g.translate(C, C);
  for (let k = 0; k < 8; k++) {
    g.save(); g.rotate((k / 8) * Math.PI * 2);
    for (const m of [1, -1]) {
      g.save(); g.scale(m, 1);
      g.beginPath(); g.moveTo(0, -70); g.bezierCurveTo(40, -110, 90, -150, 70, -220); g.bezierCurveTo(60, -250, 20, -250, 22, -222); g.bezierCurveTo(24, -200, 50, -204, 48, -222);
      g.bezierCurveTo(70, -170, 30, -120, 6, -88); g.closePath(); g.fill();
      g.beginPath(); g.ellipse(52, -150, 9, 20, 0.6, 0, 7); g.fill();
      g.beginPath(); g.ellipse(30, -260, 7, 15, -0.4, 0, 7); g.fill();
      g.restore();
    }
    g.restore();
  }
  g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fill(); g.fillStyle = '#F6F2EA'; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.fill();
  g.restore();
  // enamel sheen and a little crazing
  for (let i = 0; i < 90; i++) { g.strokeStyle = 'rgba(120,110,100,0.08)'; g.lineWidth = 1; const x = rnd(i) * 1024, y = rnd(i + 99) * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 * (rnd(i + 7) - 0.5), y + 30 * (rnd(i + 3) - 0.5)); g.stroke(); }
});
const handShapes = () => {
  // hour hand: a stem, an open loop, a spade point
  const hr = new THREE.Shape(); hr.moveTo(-0.0024, -0.006); hr.lineTo(-0.0018, 0.012); hr.absarc(0, 0.019, 0.0068, -Math.PI / 2 - 0.3, Math.PI * 1.5 + 0.3, true);
  hr.lineTo(-0.0016, 0.029); hr.lineTo(-0.005, 0.031); hr.lineTo(0, 0.04); hr.lineTo(0.005, 0.031); hr.lineTo(0.0016, 0.029); hr.lineTo(0.0018, 0.012); hr.lineTo(0.0024, -0.006); hr.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0.019, 0.004, 0, Math.PI * 2, false); hr.holes.push(hole);
  const mn = new THREE.Shape(); mn.moveTo(-0.002, -0.008); mn.lineTo(-0.0013, 0.02); mn.absarc(0, 0.025, 0.0042, -Math.PI / 2 - 0.4, Math.PI * 1.5 + 0.4, true); mn.lineTo(-0.0011, 0.031); mn.lineTo(0, 0.054); mn.lineTo(0.0011, 0.031); mn.lineTo(0.0013, 0.02); mn.lineTo(0.002, -0.008); mn.closePath();
  const h2 = new THREE.Path(); h2.absarc(0, 0.025, 0.0024, 0, Math.PI * 2, false); mn.holes.push(h2);
  const sc = new THREE.Shape(); sc.moveTo(-0.0007, -0.014); sc.lineTo(-0.0005, 0.054); sc.lineTo(0, 0.057); sc.lineTo(0.0005, 0.054); sc.lineTo(0.0007, -0.014); sc.closePath();
  return { hr: new THREE.ShapeGeometry(hr, 12), mn: new THREE.ShapeGeometry(mn, 12), sc: new THREE.ShapeGeometry(sc) };
};
let HANDS: ReturnType<typeof handShapes> | null = null;
// The watch, dial toward its local +z. clockS = time shown, in seconds after 12:00. `glass` adds the crystal.
export const H4: React.FC<{ p: V3; rot?: V3; s?: number; clockS: number; glow?: number }> = ({ p, rot = [0, 0, 0], s = 1, clockS, glow = 0 }) => {
  HANDS ??= handShapes();
  const dial = h4DialTex();
  const sec = Math.floor(clockS * 5) / 5;   // five beats a second
  const aS = -(sec / 60) * Math.PI * 2, aM = -(clockS / 3600) * Math.PI * 2, aH = -(clockS / 43200) * Math.PI * 2;
  const silver = silverM(), blued = bluedM();
  return (
    <group position={p} rotation={rot} scale={s}>
      {/* the outer pair case: a silver drum with a rounded back, a reeded bezel */}
      <mesh material={silver} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.012]} castShadow><cylinderGeometry args={[0.066, 0.064, 0.024, 64]} /></mesh>
      <mesh material={silver} position={[0, 0, -0.024]} scale={[1, 1, 0.28]} castShadow><sphereGeometry args={[0.064, 48, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
      <mesh material={silver} position={[0, 0, 0.0005]}><torusGeometry args={[0.0612, 0.0042, 10, 72]} /></mesh>
      {Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return <mesh key={i} material={silver} position={[Math.cos(a) * 0.0655, Math.sin(a) * 0.0655, -0.012]} rotation={[0, 0, a]}><boxGeometry args={[0.0012, 0.004, 0.022]} /></mesh>; })}
      {/* pendant, crown and bow at twelve */}
      <mesh material={silver} position={[0, 0.071, -0.012]} castShadow><cylinderGeometry args={[0.0065, 0.008, 0.012, 16]} /></mesh>
      <mesh material={silver} position={[0, 0.08, -0.012]}><cylinderGeometry args={[0.0085, 0.0085, 0.006, 20]} /></mesh>
      <mesh material={silver} position={[0, 0.093, -0.012]} rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[0.016, 0.0028, 10, 32, Math.PI * 1.25]} /></mesh>
      {/* the dial and the hands */}
      <mesh position={[0, 0, 0.0003]}><circleGeometry args={[0.058, 64]} /><meshStandardMaterial map={dial} roughness={0.18} metalness={0.0} emissive="#FFF4DC" emissiveIntensity={glow} emissiveMap={dial} /></mesh>
      <mesh geometry={HANDS.hr} material={blued} position={[0, 0, 0.0012]} rotation={[0, 0, aH]} />
      <mesh geometry={HANDS.mn} material={blued} position={[0, 0, 0.0018]} rotation={[0, 0, aM]} />
      <mesh geometry={HANDS.sc} material={blued} position={[0, 0, 0.0024]} rotation={[0, 0, aS]} />
      <mesh material={brassM()} position={[0, 0, 0.003]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.0022, 0.0022, 0.0015, 12]} /></mesh>
      {/* the crystal: a shallow dome */}
      <mesh position={[0, 0, -0.002]} scale={[1, 1, 0.16]}><sphereGeometry args={[0.06, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#F4F8FF" transparent opacity={0.1} roughness={0.02} metalness={0.3} depthWrite={false} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- a candle in a brass candlestick, and a hanging lantern
const flameM = () => tm('flameCore', null, { color: '#FFE6A8', emissive: '#FFB040', emi: 6 });
export const Flame: React.FC<{ p: V3; t: number; s?: number; seed?: number; glowS?: number }> = ({ p, t, s = 1, seed = 1, glowS = 0.5 }) => {
  const fl = 1 + 0.08 * Math.sin(t * 13 + seed) + 0.05 * Math.sin(t * 29 + seed * 3);
  const gm = useMemo(() => new THREE.SpriteMaterial({ map: glowTex(), color: '#FFB050', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), []);
  return (
    <group position={p} scale={s}>
      <mesh material={flameM()} position={[0, 0.016 * fl, 0]} scale={[0.0065, 0.019 * fl, 0.0065]}><sphereGeometry args={[1, 12, 10]} /></mesh>
      <mesh material={tm('flameBlue', null, { color: '#5A7AFF', emissive: '#3A5AFF', emi: 2 })} position={[0, 0.003, 0]} scale={[0.004, 0.004, 0.004]}><sphereGeometry args={[1, 8, 6]} /></mesh>
      <sprite material={gm} position={[0, 0.02, 0]} scale={[glowS * fl, glowS * fl, 1]} />
    </group>
  );
};
export const Candle: React.FC<{ p: V3; t: number; h?: number; seed?: number; stick?: boolean; glowS?: number }> = ({ p, t, h = 0.16, seed = 1, stick = true, glowS }) => {
  const brass = brassM(), wax = tm('wax', null, { color: '#F2E6CC', rough: 0.6, emissive: '#FFB060', emi: 0.25 });
  const prof = useMemo(() => [[0.06, 0], [0.062, 0.008], [0.04, 0.016], [0.016, 0.03], [0.012, 0.09], [0.018, 0.1], [0.012, 0.11], [0.014, 0.15], [0.03, 0.158], [0.026, 0.166], [0.014, 0.168]].map(([x, y]) => new THREE.Vector2(x, y)), []);
  const base = stick ? 0.168 : 0;
  return (
    <group position={p}>
      {stick && <mesh material={brass} castShadow receiveShadow><latheGeometry args={[prof, 32]} /></mesh>}
      <mesh material={wax} position={[0, base + h / 2, 0]} castShadow><cylinderGeometry args={[0.011, 0.012, h, 16]} /></mesh>
      <mesh material={wax} position={[0.006, base + h - 0.02, 0.008]} scale={[0.5, 1.4, 0.5]}><sphereGeometry args={[0.006, 8, 6]} /></mesh>
      <mesh material={tm('wick', null, { color: '#1A1412' })} position={[0, base + h + 0.004, 0]}><cylinderGeometry args={[0.0012, 0.0012, 0.008, 6]} /></mesh>
      <Flame p={[0, base + h + 0.006, 0]} t={t} seed={seed} glowS={glowS} />
    </group>
  );
};
export const Lantern: React.FC<{ p: V3; t: number; swing?: number; on?: number; chain?: number }> = ({ p, t, swing = 0.04, on = 1, chain = 0.3 }) => {
  const tin = tm('lanternTin', null, { color: '#4A4440', rough: 0.45, metal: 0.8 });
  const horn = tm('lanternHorn', null, { color: '#F2D8A0', rough: 0.5, emissive: '#FFB050', emi: 1.4 * on, transparent: true, opacity: 0.85 });
  const a = swing * Math.sin(t * 1.4), b = swing * 0.6 * Math.sin(t * 1.1 + 1);
  return (
    <group position={p}>
      <mesh material={tin} position={[0, chain / 2, 0]}><cylinderGeometry args={[0.004, 0.004, chain, 6]} /></mesh>
      <group rotation={[a, 0, b]}>
        <mesh material={tin} position={[0, -0.01, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.025, 0.004, 8, 16]} /></mesh>
        <mesh material={tin} position={[0, -0.09, 0]} castShadow><coneGeometry args={[0.1, 0.12, 6]} /></mesh>
        {Array.from({ length: 6 }, (_, i) => { const an = (i / 6) * Math.PI * 2; return <mesh key={i} material={tin} position={[Math.cos(an) * 0.088, -0.25, Math.sin(an) * 0.088]}><boxGeometry args={[0.012, 0.22, 0.012]} /></mesh>; })}
        <mesh material={horn} position={[0, -0.25, 0]}><cylinderGeometry args={[0.085, 0.085, 0.2, 6, 1, true]} /></mesh>
        <mesh material={tin} position={[0, -0.37, 0]} castShadow><cylinderGeometry args={[0.1, 0.09, 0.04, 6]} /></mesh>
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} material={tin} position={[Math.cos(i * 0.52) * 0.06, -0.12, Math.sin(i * 0.52) * 0.06]}><cylinderGeometry args={[0.006, 0.006, 0.01, 6]} /></mesh>)}
        {on > 0 && <Flame p={[0, -0.3, 0]} t={t} s={1.3} glowS={0.9 * on} />}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- spoked wheels (brass, or oak with lignum vitae rollers)
const wheelGeo = (r: number, teeth: number, spokes: number, rim = 0.12) => {
  const sh = new THREE.Shape();
  for (let i = 0; i <= teeth * 2; i++) { const a = (i / (teeth * 2)) * Math.PI * 2, rr = i % 2 ? r : r * (1 - 0.06); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y); }
  const ri = r * (1 - rim - 0.06), hub = r * 0.14, sw = Math.PI * 2 / spokes, arm = 0.18;
  for (let k = 0; k < spokes; k++) {
    const a0 = k * sw + arm * sw / 2 + 0.02, a1 = (k + 1) * sw - arm * sw / 2 - 0.02;
    const hole = new THREE.Path(); hole.moveTo(Math.cos(a0) * hub * 1.3, Math.sin(a0) * hub * 1.3);
    hole.absarc(0, 0, ri, a0, a1, false); hole.lineTo(Math.cos(a1) * hub * 1.3, Math.sin(a1) * hub * 1.3); hole.closePath(); sh.holes.push(hole);
  }
  const g = new THREE.ExtrudeGeometry(sh, { depth: r * 0.06, bevelEnabled: true, bevelThickness: r * 0.01, bevelSize: r * 0.008, bevelSegments: 1, curveSegments: 6 });
  g.translate(0, 0, -r * 0.03); return g;
};
const WG = new Map<string, THREE.BufferGeometry>();
export const Wheel: React.FC<{ p: V3; r: number; teeth?: number; spokes?: number; rot?: V3; spin?: number; m?: THREE.Material }> = ({ p, r, teeth = 60, spokes = 4, rot = [0, 0, 0], spin = 0, m }) => {
  const key = r.toFixed(3) + '_' + teeth + '_' + spokes;
  let geo = WG.get(key); if (!geo) { geo = wheelGeo(r, teeth, spokes); WG.set(key, geo); }
  return <group position={p} rotation={rot}><mesh geometry={geo} material={m ?? brassM()} rotation={[0, 0, spin]} castShadow receiveShadow /><mesh material={steelM()} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r * 0.05, r * 0.05, r * 0.3, 12]} /></mesh></group>;
};

// ---------------------------------------------------------------- H1: the big sea clock, on its own feet (y = 0 at the base)
const h1DialTex = () => ct('h1dial', 1024, 1024, (g) => {
  const sil = g.createLinearGradient(0, 0, 1024, 1024); sil.addColorStop(0, '#E8E8E6'); sil.addColorStop(1, '#C8C8C4');
  g.fillStyle = sil; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1400; i++) { g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 1; const y = rnd(i) * 1024; g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y + 4); g.stroke(); }
  g.strokeStyle = '#1A1818'; g.fillStyle = '#1A1818'; g.textAlign = 'center'; g.textBaseline = 'middle';
  // four subsidiary dials: hours (top left), minutes (top right), seconds (bottom left), days (bottom right)
  const dials: [number, number, number, string[]][] = [[300, 330, 12, ['XII', 'III', 'VI', 'IX']], [724, 330, 60, ['60', '15', '30', '45']], [300, 720, 60, ['60', '15', '30', '45']], [724, 720, 31, ['31', '8', '16', '24']]];
  for (const [cx, cy, n, lab] of dials) {
    g.lineWidth = 4; for (const r of [175, 140]) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; g.lineWidth = i % Math.max(1, Math.round(n / 12)) ? 2 : 5; g.beginPath(); g.moveTo(cx + Math.sin(a) * 140, cy - Math.cos(a) * 140); g.lineTo(cx + Math.sin(a) * 175, cy - Math.cos(a) * 175); g.stroke(); }
    g.font = '700 38px Georgia, serif'; lab.forEach((t, i) => { const a = (i / 4) * Math.PI * 2; g.fillText(t, cx + Math.sin(a) * 108, cy - Math.cos(a) * 108); });
  }
  // the cartouche in the middle: engraved scrolls and a crown
  g.lineWidth = 3; g.save(); g.translate(512, 525);
  for (const m of [1, -1]) { g.save(); g.scale(m, 1); g.beginPath(); g.moveTo(0, -60); g.bezierCurveTo(60, -80, 90, -20, 50, 10); g.bezierCurveTo(30, 30, 10, 10, 20, -10); g.stroke(); g.beginPath(); g.moveTo(0, 60); g.bezierCurveTo(70, 80, 100, 20, 60, -5); g.stroke(); g.restore(); }
  g.restore();
  g.font = 'italic 700 34px Georgia, serif'; g.fillText('Harrison', 512, 525);
});
// a helical spring between two points (a tube along a helix)
const SPRG = new Map<string, THREE.BufferGeometry>();
const springGeo = (len: number, r: number, turns: number, wire: number) => {
  const k = [len, r, turns, wire].map((v) => v.toFixed(3)).join('_');
  let g = SPRG.get(k);
  if (!g) {
    const n = Math.round(turns * 16), pts: THREE.Vector3[] = [];
    for (let i = 0; i <= n; i++) { const u = i / n, a = u * turns * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, u * len, Math.sin(a) * r)); }
    g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, wire, 6, false); SPRG.set(k, g);
  }
  return g;
};
export const Spring: React.FC<{ a: V3; b: V3; r?: number; turns?: number; wire?: number; m?: THREE.Material }> = ({ a, b, r = 0.012, turns = 10, wire = 0.0022, m }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return <mesh geometry={springGeo(len, r, turns, wire)} material={m ?? steelM()} position={a} quaternion={q} castShadow />;
};
// a turned baluster pillar (lathe profile), height h
const BAL_PROF = [[0.02, 0], [0.02, 0.06], [0.012, 0.08], [0.016, 0.2], [0.022, 0.35], [0.016, 0.5], [0.011, 0.62], [0.018, 0.7], [0.018, 0.76], [0.012, 0.8], [0.012, 0.94], [0.02, 0.96], [0.02, 1]] as const;
export const Baluster: React.FC<{ p: V3; h: number; s?: number; m?: THREE.Material }> = ({ p, h, s = 1, m }) => {
  const pts = useMemo(() => BAL_PROF.map(([x, y]) => new THREE.Vector2(x * s, y * h)), [h, s]);
  return <mesh position={p} material={m ?? brassM()} castShadow receiveShadow><latheGeometry args={[pts, 20]} /></mesh>;
};
// H1 (1730-35): about 0.7 high and 0.8 wide over the balances. An open brass frame on turned pillars; the silvered dial in front;
// behind it two great dumbbell bar balances crossed in an X, swinging in opposite directions, their ends tied by helical springs
// top and bottom; wooden (lignum vitae) and brass wheels inside. y = 0 at the base.
export const H1: React.FC<{ p: V3; t: number; rock?: number; s?: number; yaw?: number; drift?: number }> = ({ p, t, rock = 0, s = 1, yaw = 0, drift = 0 }) => {
  const brass = brassM(), dk = brassDkM(), steel = steelM();
  const oak = tm('h1oak', null, { color: '#7A5430', rough: 0.55 });
  const lig = tm('lignum', null, { color: '#4A3A22', rough: 0.45 });
  const sw = 0.13 * Math.sin(t * 2 * Math.PI * 0.5);   // the balances swing once a second, in opposite directions
  const W = 0.46, H = 0.6, D = 0.38, CY = 0.36, L = 0.36, A0 = 0.68;
  const ends = (k: 1 | -1) => { const a = k * A0 + k * sw; return [[Math.cos(a) * L * k, Math.sin(a) * L * k], [-Math.cos(a) * L * k, -Math.sin(a) * L * k]] as [number, number][]; };
  const e1 = ends(1), e2 = ends(-1), zb = [-0.03, 0.03];
  const hands = (cx: number, cy: number, a: number, len = 0.05) => <group position={[cx, cy, D / 2 + 0.016]} rotation={[0, 0, a]}><mesh material={bluedM()} position={[0, len / 2, 0]}><boxGeometry args={[0.006, len, 0.002]} /></mesh><mesh material={brass} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.006, 0.006, 0.006, 10]} /></mesh></group>;
  return (
    <group position={p} rotation={[0, yaw, rock]} scale={s}>
      {/* the base: an oak board with brass feet, and the bottom plate */}
      <mesh material={oak} position={[0, 0.025, 0]} castShadow receiveShadow><boxGeometry args={[W + 0.14, 0.05, D + 0.1]} /></mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} material={brass} position={[a * (W / 2 + 0.04), 0.012, b * (D / 2 + 0.02)]}><sphereGeometry args={[0.018, 12, 8]} /></mesh>)}
      <mesh material={dk} position={[0, 0.07, 0]} castShadow receiveShadow><boxGeometry args={[W, 0.03, D]} /></mesh>
      <mesh material={dk} position={[0, H, 0]} castShadow receiveShadow><boxGeometry args={[W, 0.025, D]} /></mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Baluster key={i} p={[a * (W / 2 - 0.03), 0.085, b * (D / 2 - 0.03)]} h={H - 0.1} m={brass} />)}
      {/* cross bars and the front frame round the dial */}
      {[0.2, 0.52].map((y) => [-1, 1].map((b) => <mesh key={y + '_' + b} material={brass} position={[0, y, b * (D / 2 - 0.03)]}><boxGeometry args={[W - 0.06, 0.014, 0.01]} /></mesh>))}
      <mesh material={dk} position={[0, CY, D / 2 + 0.004]} castShadow><boxGeometry args={[0.31, 0.31, 0.01]} /></mesh>
      <mesh position={[0, CY, D / 2 + 0.01]}><planeGeometry args={[0.285, 0.285]} /><meshStandardMaterial map={h1DialTex()} roughness={0.38} metalness={0.55} color="#D8D6D0" /></mesh>
      {hands(-0.068, CY + 0.068, -(t * 0.3 + drift * 2))}
      {hands(0.068, CY + 0.068, -(t * 1.2 + drift * 9))}
      {hands(-0.068, CY - 0.068, -Math.floor(t * 2) * 0.105)}
      {hands(0.068, CY - 0.068, -0.6, 0.04)}
      {/* the wheel train inside: lignum-vitae and brass wheels, rollers */}
      {[[-0.12, 0.2, 0.1, 40, 0], [0.12, 0.3, 0.09, 36, 1], [0.0, 0.48, 0.07, 30, 0], [-0.14, 0.46, 0.06, 24, 1], [0.14, 0.14, 0.06, 24, 0]].map(([x, y, r, n, k], i) => <Wheel key={i} p={[x, y, -0.08 + i * 0.04]} r={r} teeth={n} spokes={k ? 4 : 6} spin={t * (i % 2 ? 0.4 : -0.6)} m={k ? brass : lig} />)}
      {[-0.1, 0.1].map((x) => <mesh key={x} material={lig} position={[x, 0.12, -0.12]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 0.03, 20]} /></mesh>)}
      {/* the two bar balances, crossed in an X behind the dial, each on its own arbor */}
      {([[1, zb[0]], [-1, zb[1]]] as [1 | -1, number][]).map(([k, z]) => (
        <group key={k} position={[0, CY, z]} rotation={[0, 0, k * A0 + k * sw]}>
          <mesh material={brass} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.011, 0.011, L * 2, 12]} /></mesh>
          {[-L, L].map((x) => <group key={x} position={[x, 0, 0]}><mesh material={brass} castShadow><sphereGeometry args={[0.055, 28, 20]} /></mesh><mesh material={dk} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.055, 0.004, 6, 28]} /></mesh></group>)}
          <mesh material={steel} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.09, 12]} /></mesh>
          <mesh material={dk} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.012, 20]} /></mesh>
        </group>
      ))}
      {/* the springs tying the upper ends together, and the lower ends */}
      <Spring a={[e1[0][0], CY + e1[0][1], zb[0]]} b={[e2[0][0], CY + e2[0][1], zb[1]]} r={0.013} turns={16} />
      <Spring a={[e1[1][0], CY + e1[1][1], zb[0]]} b={[e2[1][0], CY + e2[1][1], zb[1]]} r={0.013} turns={16} />
    </group>
  );
};

// ---------------------------------------------------------------- H3: the brass frame with two big circular balances, in a glazed gimballed case
export const H3: React.FC<{ p: V3; t: number; s?: number; yaw?: number }> = ({ p, t, s = 1, yaw = 0 }) => {
  const brass = brassM(), dk = brassDkM(), steel = steelM();
  const mah = tm('mahog', null, { color: '#5A2A1A', rough: 0.35 });
  const glass = tm('caseGlass', null, { color: '#E8F0F4', rough: 0.05, metal: 0.2, transparent: true, opacity: 0.12 });
  const sw = 0.6 * Math.sin(t * Math.PI * 2 * 0.5);
  const W = 0.42, H = 0.5, D = 0.3;
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={s}>
      {/* the stand and the gimbal ring */}
      <mesh material={mah} position={[0, 0.02, 0]} castShadow receiveShadow><boxGeometry args={[0.58, 0.04, 0.4]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} material={mah} position={[k * 0.27, 0.3, 0]} castShadow><boxGeometry args={[0.04, 0.56, 0.06]} /></mesh>)}
      <mesh material={brass} position={[0, 0.34, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.26, 0.008, 8, 48]} /></mesh>
      <group position={[0, 0.06, 0]} rotation={[0.02 * Math.sin(t * 0.9), 0, 0.02 * Math.sin(t * 0.7)]}>
        {/* the glazed box */}
        <mesh material={mah} position={[0, 0.02, 0]} castShadow><boxGeometry args={[W + 0.04, 0.03, D + 0.04]} /></mesh>
        <mesh material={mah} position={[0, H + 0.04, 0]} castShadow><boxGeometry args={[W + 0.04, 0.03, D + 0.04]} /></mesh>
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} material={mah} position={[a * (W / 2 + 0.01), H / 2 + 0.03, b * (D / 2 + 0.01)]}><boxGeometry args={[0.02, H, 0.02]} /></mesh>)}
        <mesh material={glass} position={[0, H / 2 + 0.03, D / 2 + 0.012]}><planeGeometry args={[W, H]} /></mesh>
        {/* the movement: front plate with a dial, two big ring balances above, linked by a ribbon */}
        <mesh material={dk} position={[0, 0.2, 0.06]} castShadow><boxGeometry args={[0.3, 0.3, 0.012]} /></mesh>
        <mesh position={[0, 0.2, 0.067]}><planeGeometry args={[0.22, 0.22]} /><meshStandardMaterial map={h1DialTex()} roughness={0.38} metalness={0.55} color="#D8D6D0" /></mesh>
        <mesh material={dk} position={[0, 0.2, -0.06]} castShadow><boxGeometry args={[0.3, 0.3, 0.012]} /></mesh>
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} material={brass} position={[a * 0.13, 0.2, b * 0.0]}><cylinderGeometry args={[0.008, 0.008, 0.13, 8]} /></mesh>)}
        {[-1, 1].map((k) => (
          <group key={k} position={[k * 0.105, 0.45, 0.02]} rotation={[0, 0, k * sw * 0.0]}>
            <group rotation={[0, 0, k * sw]}>
              <mesh material={brass} castShadow><torusGeometry args={[0.095, 0.011, 12, 56]} /></mesh>
              {[0, 1, 2].map((j) => <mesh key={j} material={brass} rotation={[0, 0, j * Math.PI / 3]}><boxGeometry args={[0.19, 0.008, 0.005]} /></mesh>)}
              <mesh material={dk} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.018, 0.018, 0.02, 16]} /></mesh>
            </group>
            <mesh material={steel} position={[0, -0.04, 0]}><cylinderGeometry args={[0.005, 0.005, 0.18, 8]} /></mesh>
          </group>
        ))}
        <mesh material={steel} position={[0, 0.47, 0]}><boxGeometry args={[0.19, 0.003, 0.003]} /></mesh>
        <Wheel p={[0.06, 0.16, 0]} r={0.07} teeth={36} spin={t * 0.4} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- the "box" of the idea: a little travelling clock in a wooden case
export const BoxClock: React.FC<{ p: V3; rot?: V3; t: number }> = ({ p, rot = [0, 0, 0], t }) => {
  const oak = tm('boxOak', null, { color: '#8A5E34', rough: 0.45 });
  return (
    <group position={p} rotation={rot}>
      <mesh material={oak} castShadow><boxGeometry args={[0.2, 0.22, 0.14]} /></mesh>
      <mesh material={oak} position={[0, 0.115, 0]}><boxGeometry args={[0.21, 0.012, 0.15]} /></mesh>
      <mesh material={brassM()} position={[0, 0.14, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.03, 0.004, 6, 14, Math.PI]} /></mesh>
      <mesh material={brassM()} position={[0, 0.01, 0.0705]}><torusGeometry args={[0.068, 0.005, 8, 40]} /></mesh>
      <mesh position={[0, 0.01, 0.071]}><circleGeometry args={[0.066, 40]} /><meshStandardMaterial map={h4DialTex()} roughness={0.25} /></mesh>
      <group position={[0, 0.01, 0.073]}>
        <mesh material={bluedM()} rotation={[0, 0, -t * 0.05 - 1]} position={[0, 0, 0]}><boxGeometry args={[0.004, 0.07, 0.002]} /></mesh>
      </group>
    </group>
  );
};
export const _h = [rnd];
