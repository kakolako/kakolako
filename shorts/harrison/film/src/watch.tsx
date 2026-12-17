// Inside H4, at 1:40. References (logged in PRODUCTION_BRIEF.md): Royal Museums Greenwich's H4 (ZAA0037) photographs of the movement:
// the gilt pillar plate engraved "John Harrison & Son A.D. 1759", pierced and engraved cock and potence, a verge escapement with diamond
// pallets, a plain steel balance over a flat blued spiral spring, and the compensation curb: a riveted brass-and-steel strip whose
// two curb pins embrace the spring's outer coil; as brass grows more than steel the strip bends and the pins shorten the spring.
// The fusee and chain and the mainspring barrel stand at the back. Everything is a function of t.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, palIdOf, shotNo, clamp, BAL, BAL_R, CURB_A, CURB_B, WATCH } from './cues';
import { tm } from './tex3';
import { ct, glowTex } from './tex2';
import { Wheel, Baluster, brassM, steelM, bluedM } from './heroes';
import { Actor } from './cast';

export type Fx = { pos: V3; col: string; i: number; rim?: number; shadow?: boolean; cardCol?: string };
const PC: V3 = [WATCH[0] + 1.0, 0, -2.5];          // the pillar plate's centre
const PLATE_R = 8.2, TOP_Y = 3.7;
const SPRING_Y = 0.74, SPRING_R0 = 0.1, SPRING_R1 = Math.hypot(CURB_B[0] - BAL[0], CURB_B[2] - BAL[2]), TURNS = 9;

// ---------------------------------------------------------------- how hot, how far the curb bends, the balance's swing
const heatOf = (t: number) => (shotNo(t) === 21 ? clamp((t - T.heat) / 0.7) : 0);
const bendOf = (t: number) => {
  if (shotNo(t) !== 22) return 0;
  const up = clamp((t - T.stretches) / 0.55), back = clamp((t - T.pulls) / 0.4);
  return 0.32 * (up * up * (3 - 2 * up)) * (1 - 0.45 * back * back * (3 - 2 * back));
};
// the balance's angle: a slow, magnified swing; hot, it swings slower (the clock drifts)
const phaseOf = (t: number) => { const h = heatOf(t); const f0 = 0.62, f1 = 0.5; const t0 = T.heat; return t < t0 ? f0 * t : f0 * t0 + (t - t0) * (f0 + (f1 - f0) * Math.min(1, h)); };
const balAngle = (t: number) => 2.1 * Math.sin(phaseOf(t) * Math.PI * 2);

// ---------------------------------------------------------------- textures
const plateTex = () => ct('h4plate', 2048, 2048, (g, r) => {
  g.fillStyle = '#C89A48'; g.fillRect(0, 0, 2048, 2048);
  // perlage: overlapping circles of graining
  for (let y = 0; y < 2048 + 40; y += 44) for (let x = (y / 44) % 2 ? 22 : 0; x < 2048 + 40; x += 44) {
    const gr = g.createRadialGradient(x - 8, y - 8, 2, x, y, 30); gr.addColorStop(0, 'rgba(255,236,180,0.35)'); gr.addColorStop(0.6, 'rgba(200,150,70,0.05)'); gr.addColorStop(1, 'rgba(120,80,30,0.25)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill();
  }
  // engraved foliage scrolls round the rim
  g.strokeStyle = 'rgba(70,40,10,0.75)'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2, R0 = 860, x = 1024 + Math.cos(a) * R0, y = 1024 + Math.sin(a) * R0;
    g.beginPath(); g.arc(x, y, 30, a, a + 4.2); g.stroke(); g.beginPath(); g.arc(x + Math.cos(a + 1.6) * 30, y + Math.sin(a + 1.6) * 30, 14, a + 2, a + 6); g.stroke();
    for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + Math.cos(a + 0.6 + k) * 46, y + Math.sin(a + 0.6 + k) * 46, 14, 5, a + k, 0, 7); g.stroke(); }
  }
  g.lineWidth = 5; g.beginPath(); g.arc(1024, 1024, 960, 0, 7); g.stroke(); g.beginPath(); g.arc(1024, 1024, 770, 0, 7); g.stroke();
  // the signature, engraved
  g.save(); g.translate(1024, 1024); g.fillStyle = 'rgba(60,34,10,0.85)'; g.font = 'italic 700 92px Georgia, serif'; g.textAlign = 'center';
  g.rotate(-0.5); g.fillText('John Harrison & Son', 0, 540); g.font = 'italic 700 70px Georgia, serif'; g.fillText('A.D. 1759', 0, 630); g.restore();
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,60,20' : '255,240,200'},${r() * 0.06})`; g.fillRect(r() * 2048, r() * 2048, 2 + r() * 14, 1); }
});
const cockTex = () => ct('h4cock', 1024, 1024, (g) => {
  g.fillStyle = '#D8AC58'; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(80,46,12,0.85)'; g.lineWidth = 6; g.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; g.beginPath(); g.moveTo(512, 512); g.bezierCurveTo(512 + Math.cos(a) * 160, 512 + Math.sin(a) * 160, 512 + Math.cos(a + 0.6) * 300, 512 + Math.sin(a + 0.6) * 300, 512 + Math.cos(a + 0.3) * 420, 512 + Math.sin(a + 0.3) * 420); g.stroke(); g.beginPath(); g.ellipse(512 + Math.cos(a + 0.35) * 330, 512 + Math.sin(a + 0.35) * 330, 40, 16, a, 0, 7); g.stroke(); }
  g.beginPath(); g.arc(512, 512, 90, 0, 7); g.stroke();
});
const pinionTex = () => ct('pinion', 256, 64, (g) => { g.fillStyle = '#9AA0AA'; g.fillRect(0, 0, 256, 64); for (let x = 0; x < 256; x += 32) { g.fillStyle = '#4A505A'; g.fillRect(x, 0, 6, 64); g.fillStyle = '#E0E6F0'; g.fillRect(x + 8, 0, 3, 64); } }, { repeat: [1, 1] });
const chainTex = () => ct('fuseeChain', 256, 32, (g) => { g.fillStyle = '#1A1C22'; g.fillRect(0, 0, 256, 32); for (let x = 0; x < 256; x += 16) { g.fillStyle = '#7A8290'; g.fillRect(x + 2, 8, 10, 16); g.fillStyle = '#C8D0DC'; g.fillRect(x + 4, 10, 6, 3); } }, { repeat: [1, 1] });

// ---------------------------------------------------------------- parts
// geometry rebuilt per frame: keep one per key and dispose the last
const GEO = new Map<string, THREE.BufferGeometry>();
const fresh = <G extends THREE.BufferGeometry>(key: string, g: G) => { const o = GEO.get(key); if (o && o !== g) o.dispose(); GEO.set(key, g); return g; };
// the flat spiral (balance) spring: the inner end turns with the balance, the outer end is held at the curb; hot, it swells
const springGeo = (phi: number, swell: number) => {
  const N = 520, pts: THREE.Vector3[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, r = (SPRING_R0 + (SPRING_R1 - SPRING_R0) * u) * (1 + swell * (0.3 + 0.7 * u));
    const a0 = Math.atan2(CURB_B[2] - BAL[2], CURB_B[0] - BAL[0]);
    const a = a0 - (1 - u) * TURNS * Math.PI * 2 + phi * (1 - u);
    pts.push(new THREE.Vector3(BAL[0] + Math.cos(a) * r, SPRING_Y, BAL[2] + Math.sin(a) * r));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N, 0.014, 5, false);
};
// the compensation curb: two riveted layers (brass outside, steel inside), standing on edge, bent by kappa along its length
const curbGeo = (kappa: number, layer: 0 | 1) => {
  const A = new THREE.Vector2(CURB_A[0], CURB_A[2]), B = new THREE.Vector2(CURB_B[0], CURB_B[2]);
  const len = A.distanceTo(B), d = B.clone().sub(A).normalize(), n = new THREE.Vector2(-d.y, d.x);
  const N = 40, h0 = CURB_A[1] - 0.13, h1 = CURB_A[1] + 0.13, th = 0.075, off = layer === 0 ? th / 2 : -th / 2;
  const pos: number[] = [], idx: number[] = [];
  let p = A.clone(), ang = 0;
  const cs: THREE.Vector2[] = [], ns: THREE.Vector2[] = [];
  for (let i = 0; i <= N; i++) {
    const dir = d.clone().multiplyScalar(Math.cos(ang)).add(n.clone().multiplyScalar(Math.sin(ang))), nn = new THREE.Vector2(-dir.y, dir.x);
    cs.push(p.clone()); ns.push(nn);
    p = p.clone().add(dir.clone().multiplyScalar(len / N)); ang -= kappa / N;   // brass (outside) grows more: it bends toward the steel
  }
  for (let i = 0; i <= N; i++) for (const s of [-1, 1]) for (const y of [h0, h1]) { const q = cs[i].clone().add(ns[i].clone().multiplyScalar(off + (s * th) / 2)); pos.push(q.x, y, q.y); }
  // per station 4 corners: (in,low) (in,high) (out,low) (out,high)
  const at = (i: number, k: number) => i * 4 + k;
  for (let i = 0; i < N; i++) {
    const quad = (a: number, b: number, c: number, e: number) => idx.push(a, b, c, b, e, c);
    quad(at(i, 2), at(i + 1, 2), at(i, 3), at(i + 1, 3));   // outer face
    quad(at(i, 1), at(i + 1, 1), at(i, 0), at(i + 1, 0));   // inner face
    quad(at(i, 3), at(i + 1, 3), at(i, 1), at(i + 1, 1));   // top
    quad(at(i, 0), at(i + 1, 0), at(i, 2), at(i + 1, 2));   // bottom
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const tip = cs[N], tipN = ns[N];
  return { g, tip, tipN };
};

const Balance: React.FC<{ t: number; heat: number }> = ({ t, heat }) => {
  const phi = balAngle(t);
  const steelBal = tm('balSteel', null, { color: '#AEB4BE', rough: 0.25, metal: 0.95, emissive: '#FF6A20', emi: 0 });
  steelBal.emissiveIntensity = heat * 0.35;
  const spring = useMemo(() => tm('balSpring', null, { color: '#2A3A78', rough: 0.25, metal: 0.85, emissive: '#FF5A10', emi: 0 }), []);
  spring.emissiveIntensity = heat * 3.2;
  const sg = useMemo(() => fresh('spring', springGeo(phi, heat * 0.07)), [phi, heat]);
  const sc = 1 + heat * 0.035;
  return (
    <group>
      {/* the staff, its lower pivot in a jewelled potence block on the plate, the upper in the cock */}
      <mesh material={steelM()} position={[BAL[0], 1.2, BAL[2]]}><cylinderGeometry args={[0.045, 0.045, 1.8, 12]} /></mesh>
      <mesh material={brassM()} position={[BAL[0], 0.15, BAL[2]]} castShadow><cylinderGeometry args={[0.32, 0.4, 0.3, 24]} /></mesh>
      <mesh position={[BAL[0], 0.31, BAL[2]]}><sphereGeometry args={[0.09, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#C01828" emissive="#FF2040" emissiveIntensity={0.6} roughness={0.1} /></mesh>
      {/* the wheel: a plain steel rim, three arms, the collet; it swings */}
      <group position={[BAL[0], BAL[1], BAL[2]]} rotation={[0, phi, 0]} scale={[sc, 1, sc]}>
        <mesh material={steelBal} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.65]} castShadow><torusGeometry args={[BAL_R, 0.075, 10, 72]} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} material={steelBal} rotation={[0, (i * Math.PI * 2) / 3, 0]} position={[Math.cos((i * Math.PI * 2) / 3) * BAL_R * 0.5, 0, -Math.sin((i * Math.PI * 2) / 3) * BAL_R * 0.5]} castShadow><boxGeometry args={[BAL_R, 0.06, 0.09]} /></mesh>)}
        <mesh material={brassM()}><cylinderGeometry args={[0.14, 0.14, 0.12, 16]} /></mesh>
        {/* the verge's two pallets on the staff, below the wheel */}
        {[-0.26, -0.44].map((y, i) => <mesh key={y} material={steelM()} position={[0.12, y, 0]} rotation={[0, i * 1.6, 0]}><boxGeometry args={[0.24, 0.07, 0.03]} /></mesh>)}
      </group>
      <mesh geometry={sg} material={spring} castShadow />
      <mesh material={brassM()} position={[BAL[0], SPRING_Y, BAL[2]]}><cylinderGeometry args={[0.1, 0.1, 0.07, 14]} /></mesh>
      {heat > 0.05 && <sprite position={[BAL[0], SPRING_Y + 0.1, BAL[2]]} scale={[3.4 * heat, 1.4 * heat, 1]}><spriteMaterial map={glowTex()} color="#FF7830" transparent opacity={0.55 * heat} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>}
      {/* heat haze: warm motes rising off the spring */}
      {heat > 0.05 && Array.from({ length: 14 }, (_, i) => { const u = ((t * 0.35 + i * 0.071) % 1); const a = i * 2.4; return <sprite key={i} position={[BAL[0] + Math.cos(a) * 0.6, SPRING_Y + 0.1 + u * 1.6, BAL[2] + Math.sin(a) * 0.6]} scale={[0.2, 0.2, 1]}><spriteMaterial map={glowTex()} color="#FFB070" transparent opacity={0.6 * heat * (1 - u)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>; })}
    </group>
  );
};

const Curb: React.FC<{ t: number }> = ({ t }) => {
  const k = bendOf(t), n = shotNo(t);
  const hiB = n === 22 ? Math.max(clamp(1 - Math.abs(t - T.brass - 0.25) / 0.35), clamp((t - T.stretches) / 0.3) * (1 - clamp((t - T.pulls) / 0.5)) * 0.6) : 0;
  const hiS = n === 22 ? Math.max(clamp(1 - Math.abs(t - T.steel - 0.25) / 0.35), clamp(1 - Math.abs(t - T.pulls - 0.3) / 0.45)) : 0;
  const brass = useMemo(() => tm('curbBrass', null, { color: '#E8B850', rough: 0.25, metal: 0.95, emissive: '#FFA040', emi: 0 }), []);
  const steel = useMemo(() => tm('curbSteel', null, { color: '#8A96AA', rough: 0.22, metal: 0.95, emissive: '#A8C8FF', emi: 0 }), []);
  brass.emissiveIntensity = hiB * 0.9; steel.emissiveIntensity = hiS * 0.9;
  const G0 = useMemo(() => { const r = curbGeo(k, 0); fresh('curb0', r.g); return r; }, [k]), G1 = useMemo(() => { const r = curbGeo(k, 1); fresh('curb1', r.g); return r; }, [k]);
  const tip = G0.tip, tn = G0.tipN;
  return (
    <group>
      <mesh geometry={G0.g} material={brass} castShadow receiveShadow />
      <mesh geometry={G1.g} material={steel} castShadow receiveShadow />
      {/* rivets along the join */}
      {Array.from({ length: 7 }, (_, i) => { const A = new THREE.Vector2(CURB_A[0], CURB_A[2]), B = new THREE.Vector2(CURB_B[0], CURB_B[2]); const q = A.clone().lerp(B, (i + 0.5) / 7); return <mesh key={i} material={steelM()} position={[q.x, CURB_A[1] + 0.15, q.y]}><cylinderGeometry args={[0.028, 0.028, 0.02, 10]} /></mesh>; })}
      {/* the stud block where the curb is screwed down, with its two screws */}
      <mesh material={brassM()} position={[CURB_A[0] - 0.1, 0.32, CURB_A[2] + 0.04]} castShadow><boxGeometry args={[0.36, 0.64, 0.3]} /></mesh>
      {[-0.08, 0.08].map((dz) => <mesh key={dz} material={bluedM()} position={[CURB_A[0] - 0.1, 0.65, CURB_A[2] + dz]}><cylinderGeometry args={[0.05, 0.05, 0.03, 12]} /></mesh>)}
      {/* the two curb pins at the free end, straddling the spring's outer coil */}
      {[-1, 1].map((s) => <mesh key={s} material={steelM()} position={[tip.x + tn.x * s * 0.04, SPRING_Y - 0.06, tip.y + tn.y * s * 0.04]} castShadow><cylinderGeometry args={[0.018, 0.018, 0.5, 8]} /></mesh>)}
    </group>
  );
};

// the escape: a crown wheel on its side, its teeth meeting the pallets; it steps each half swing
const CrownWheel: React.FC<{ t: number }> = ({ t }) => {
  const steps = Math.floor(phaseOf(t) * 2);
  const geo = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const ring = new THREE.CylinderGeometry(0.4, 0.4, 0.1, 48, 1, true); parts.push(ring);
    for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2; const c = new THREE.ConeGeometry(0.05, 0.15, 4); c.translate(0, 0.12, 0); c.rotateY(a); c.translate(Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4); parts.push(c); }
    for (let k = 0; k < 3; k++) { const b = new THREE.BoxGeometry(0.76, 0.05, 0.07); b.rotateY((k * Math.PI) / 3); parts.push(b); }
    return parts.reduce((acc, g) => { acc.push(g.index ? g.toNonIndexed() : g); return acc; }, [] as THREE.BufferGeometry[]);
  }, []);
  return (
    <group position={[BAL[0] + 0.95, 0.6, BAL[2] - 0.05]} rotation={[0, 0, Math.PI / 2]}>
      <group rotation={[0, (steps * Math.PI * 2) / 30, 0]}>{geo.map((g, i) => <mesh key={i} geometry={g} material={brassM()} castShadow />)}</group>
      <mesh material={steelM()}><cylinderGeometry args={[0.04, 0.04, 1.6, 8]} /></mesh>
    </group>
  );
};

// a train wheel lying flat on its arbor, with its pinion; turning slowly
const Train: React.FC<{ p: V3; r: number; teeth: number; t: number; w: number }> = ({ p, r, teeth, t, w }) => (
  <group>
    <Wheel p={p} r={r} teeth={teeth} spokes={4} rot={[-Math.PI / 2, 0, 0]} spin={t * w} />
    <mesh material={steelM()} position={[p[0], TOP_Y / 2, p[2]]}><cylinderGeometry args={[0.055, 0.055, TOP_Y, 10]} /></mesh>
    <mesh position={[p[0], p[1] + 0.32, p[2]]} rotation={[0, t * w * 3, 0]}><cylinderGeometry args={[r * 0.12, r * 0.12, 0.42, 16]} /><meshStandardMaterial map={pinionTex()} roughness={0.25} metalness={0.9} /></mesh>
    {/* the ruby jewels for the pivots: in the plate and in the top plate above */}
    {[0.02, TOP_Y - 0.02].map((y) => <mesh key={y} position={[p[0], y, p[2]]} rotation={[y > 1 ? Math.PI : 0, 0, 0]}><sphereGeometry args={[0.1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#B01020" emissive="#FF2840" emissiveIntensity={0.9} roughness={0.08} /></mesh>)}
  </group>
);

// the fusee (a grooved cone the chain winds onto) and the mainspring barrel
const Fusee: React.FC<{ t: number }> = ({ t }) => {
  const F: V3 = [WATCH[0] - 4.2, 0, -5.2], Bp: V3 = [WATCH[0] - 0.6, 0, -6.6];
  const cone = useMemo(() => new THREE.LatheGeometry(Array.from({ length: 24 }, (_, i) => { const y = 0.3 + (i / 23) * 2.2; const r = 1.25 - (i / 23) * 0.72; return new THREE.Vector2(r - (i % 2) * 0.05, y); }), 40), []);
  const chain = useMemo(() => { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 300; i++) { const u = i / 300, a = u * Math.PI * 2 * 7, y = 0.4 + u * 1.3, r = 1.27 - (y - 0.3) / 2.2 * 0.72; pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, 0.045, 5, false); }, []);
  const cm = useMemo(() => { const x = chainTex().clone(); x.wrapS = THREE.RepeatWrapping; x.repeat.set(160, 1); x.needsUpdate = true; return tm('fuseeChainM', x, { rough: 0.35, metal: 0.8, noBump: true }); }, []);
  return (
    <group>
      <group position={F} rotation={[0, t * 0.05, 0]}>
        <mesh geometry={cone} material={brassM()} castShadow receiveShadow />
        <mesh geometry={chain} material={cm} castShadow />
        <mesh material={steelM()} position={[0, TOP_Y / 2, 0]}><cylinderGeometry args={[0.08, 0.08, TOP_Y, 10]} /></mesh>
      </group>
      <group position={Bp}>
        <mesh material={brassM()} position={[0, 0.95, 0]} castShadow receiveShadow><cylinderGeometry args={[1.55, 1.55, 1.5, 48]} /></mesh>
        {[0.25, 1.65].map((y) => <mesh key={y} material={brassM()} position={[0, y, 0]}><cylinderGeometry args={[1.62, 1.62, 0.1, 48]} /></mesh>)}
        <mesh material={cm} position={[0, 0.95, 0]}><cylinderGeometry args={[1.58, 1.58, 0.5, 48, 1, true]} /></mesh>
        <mesh material={steelM()} position={[0, TOP_Y / 2, 0]}><cylinderGeometry args={[0.1, 0.1, TOP_Y, 10]} /></mesh>
      </group>
      {/* the chain's straight run from the barrel to the fusee */}
      <mesh material={cm} position={[(F[0] + Bp[0]) / 2 + 0.2, 1.0, (F[2] + Bp[2]) / 2 + 0.9]} rotation={[0, -Math.atan2(Bp[2] - F[2], Bp[0] - F[0]), Math.PI / 2]}><cylinderGeometry args={[0.045, 0.045, 3.3, 6]} /></mesh>
    </group>
  );
};

// the balance cock: a pierced, engraved gilt bridge over the balance, hung from the top plate, with the diamond endstone
const Cock: React.FC<{ glow: number }> = ({ glow }) => {
  const m = useMemo(() => tm('h4cock', cockTex(), { rough: 0.3, metal: 0.9, bump: 0.6 }), []);
  const table = useMemo(() => {
    const sh = new THREE.Shape(); sh.absarc(0, 0, 1.45, 0, Math.PI * 2, false);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2, h = new THREE.Path(); h.absellipse(Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0.28, 0.12, 0, Math.PI * 2, false, a); sh.holes.push(h); }
    const hc = new THREE.Path(); hc.absarc(0, 0, 0.12, 0, Math.PI * 2, true); sh.holes.push(hc);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 32 }); g.rotateX(-Math.PI / 2); return g;
  }, []);
  return (
    <group position={[BAL[0], 2.15, BAL[2]]}>
      <mesh geometry={table} material={m} castShadow />
      {/* the foot: a broad engraved arm rising to the top plate */}
      <mesh material={m} position={[-1.2, 0.8, -0.9]} rotation={[0, 0.65, 0.2]} castShadow><boxGeometry args={[1.0, 1.6, 0.9]} /></mesh>
      {/* the diamond endstone in its chaton: the brightest thing in the watch */}
      <mesh material={brassM()} position={[0, 0.06, 0]}><cylinderGeometry args={[0.16, 0.16, 0.14, 20]} /></mesh>
      <mesh position={[0, 0.02, 0]} rotation={[Math.PI, 0, 0]}><octahedronGeometry args={[0.1, 0]} /><meshStandardMaterial color="#FFFFFF" emissive="#FFF4E0" emissiveIntensity={2.2 * glow} roughness={0.02} metalness={0.2} /></mesh>
      <sprite position={[0, -0.05, 0]} scale={[1.1 * glow, 1.1 * glow, 1]}><spriteMaterial map={glowTex()} color="#FFE8C8" transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>
    </group>
  );
};

// ---------------------------------------------------------------- lights
export const watchFx = (t: number): Fx[] => {
  const hot = palIdOf(t) === 'watchHot', h = heatOf(t);
  return [
    { pos: [BAL[0] + 0.6, 2.0, BAL[2] + 0.6], col: '#FFE8C8', i: 7, rim: 2, shadow: true, cardCol: '#FFF0DC' },
    { pos: [PC[0] + 4.5, 3.0, PC[2] - 5.5], col: '#FFB060', i: 22, rim: 2 },
    hot ? { pos: [BAL[0], SPRING_Y + 0.15, BAL[2]], col: '#FF6A20', i: 1.5 + 4.5 * h } : { pos: [PC[0] - 6, 2.8, PC[2] + 5], col: '#8A90E0', i: 14 },
  ];
};

// ---------------------------------------------------------------- the set
export const Watch: React.FC<{ t: number; cam: V3; actors?: Actor[] }> = ({ t }) => {
  const heat = heatOf(t);
  const plate = useMemo(() => tm('plate', plateTex(), { rough: 0.3, metal: 0.85, bump: 0.5 }), []);
  const top = useMemo(() => tm('topPlate', plateTex(), { color: '#9A7438', rough: 0.4, metal: 0.8, bump: 0.5, side: THREE.DoubleSide }), []);
  const pillarM = brassM();
  return (
    <group>
      {/* the pillar plate (the floor) and the top plate (the ceiling), with the case's dark edge round them */}
      <mesh material={plate} position={[PC[0], 0, PC[2]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[PLATE_R, 96]} /></mesh>
      <mesh material={top} position={[PC[0], TOP_Y, PC[2]]} rotation={[Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[2.3, PLATE_R, 96, 1]} /></mesh>
      <mesh position={[PC[0], TOP_Y / 2, PC[2]]}><cylinderGeometry args={[PLATE_R + 0.2, PLATE_R + 0.2, TOP_Y + 0.4, 96, 1, true]} /><meshStandardMaterial color="#2A2230" roughness={0.6} metalness={0.6} side={THREE.BackSide} /></mesh>
      {/* turned pillars holding the plates apart */}
      {([[PC[0] - 6.2, PC[2] + 2.6], [PC[0] + 5.8, PC[2] - 3.8], [PC[0] + 4.6, PC[2] + 4.1], [PC[0] - 3.2, PC[2] - 6.4]] as [number, number][]).map(([x, z], i) => <Baluster key={i} p={[x, 0, z]} h={TOP_Y} s={16} m={pillarM} />)}
      {/* the train: centre, third and fourth wheels, lying flat at their heights */}
      <Train p={[PC[0] + 3.4, 0.36, PC[2] + 0.4]} r={2.0} teeth={80} t={t} w={0.04} />
      <Train p={[PC[0] + 1.9, 0.58, PC[2] + 2.3]} r={1.4} teeth={64} t={t} w={-0.12} />
      <Train p={[PC[0] + 1.6, 0.98, PC[2] - 2.6]} r={1.05} teeth={56} t={t} w={0.3} />
      <Fusee t={t} />
      <Balance t={t} heat={heat} />
      <CrownWheel t={t} />
      <Curb t={t} />
      <Cock glow={1} />
      {/* the spring's stud, where its outer end is pinned */}
      <mesh material={brassM()} position={[CURB_B[0] - 0.38, 0.4, CURB_B[2] + 0.42]} castShadow><boxGeometry args={[0.22, 0.8, 0.22]} /></mesh>
      {/* motes of oil-lit dust in the gaps */}
      {Array.from({ length: 30 }, (_, i) => { const u = ((t * 0.04 + i * 0.033) % 1); return <sprite key={i} position={[PC[0] - 4 + ((i * 37) % 80) / 10, 0.6 + ((i * 13) % 28) / 10 + u * 0.3, PC[2] - 3 + ((i * 53) % 60) / 10]} scale={[0.05, 0.05, 1]}><spriteMaterial map={glowTex()} color="#FFE0B0" transparent opacity={0.5 * Math.sin(u * Math.PI)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>; })}
    </group>
  );
};
