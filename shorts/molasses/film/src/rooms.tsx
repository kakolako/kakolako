// Three interiors (references in PRODUCTION_BRIEF.md):
//   office  a 1919 company office: an oak roll-edge desk, a green-shaded banker's lamp, a ledger, an inkstand, a candlestick
//           telephone, a wall calendar (JANUARY 1919), a sash window on the harbour, wainscot and wallpaper (S14, S15)
//   court   a courtroom of the 1920s: the raised oak bench, the judge's chair, tall windows with blinds, the state seal left
//           out, a photograph of the torn tank on the bench (S28, S29)
//   sill    a tenement kitchen windowsill in January: frost on the pane, a jar of cold molasses, a spoon standing up in it (S24)
import React from 'react';
import * as THREE from 'three';
import { V3, T, OFFICE, COURT, SILL, shotNo, clamp, cutOf } from './cues';
import type { Fx } from './fx';
import { tm } from './tex3';
import { ct } from './tex2';
import { Box, Cyl, Glow, woodM, blackM } from './icekit';
import { shade } from './mtex';

const PI = Math.PI;
const oak = (c = '#7A4E2A') => tm('oak' + c, ct('oakTex' + c, 512, 512, (g, r) => { g.fillStyle = c; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '30,15,5' : '220,170,110'},${0.06 + r() * 0.1})`; g.lineWidth = 1 + r() * 3; const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + (r() - 0.5) * 30, 340, y + (r() - 0.5) * 30, 512, y + (r() - 0.5) * 10); g.stroke(); } }, { repeat: [1, 1] }), { rough: 0.35, bump: 0.6 });
const wallpaper = (base: string) => tm('wp' + base, ct('wpTex' + base, 512, 512, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 64) { g.fillStyle = shade(base, 0.86); g.fillRect(x, 0, 22, 512); } for (let y = 32; y < 512; y += 64) for (let x = 43; x < 512; x += 64) { g.fillStyle = shade(base, 1.15); g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 7, y); g.lineTo(x, y + 10); g.lineTo(x - 7, y); g.fill(); } for (let i = 0; i < 2000; i++) { g.fillStyle = 'rgba(40,30,20,0.06)'; g.fillRect(r() * 512, r() * 512, 2, 2); } }, { repeat: [1, 1] }), { rough: 0.85, rep: [3, 2], bump: 0.4 });
const Room: React.FC<{ o: V3; w: number; d: number; h: number; paper: string; floorC: string; winZ?: boolean }> = ({ o, w, d, h, paper, floorC }) => (
  <group>
    <mesh position={[o[0], 0, o[2]]} rotation={[-PI / 2, 0, 0]} material={tm('floorO' + floorC, ct('boardsF' + floorC, 512, 512, (g, r) => { for (let i = 0; i < 8; i++) { g.fillStyle = shade(floorC, 0.85 + r() * 0.3); g.fillRect(0, i * 64, 512, 64); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(0, i * 64, 512, 3); } }, { repeat: [1, 1] }), { rough: 0.3, rep: [3, 3], bump: 0.4 })} receiveShadow><planeGeometry args={[w, d]} /></mesh>
    {([[0, -d / 2, 0], [-w / 2, 0, PI / 2], [w / 2, 0, -PI / 2], [0, d / 2, PI]] as [number, number, number][]).map(([x, z, ry], i) => <group key={i}>
      <mesh position={[o[0] + x, h / 2 + 0.5, o[2] + z]} rotation={[0, ry, 0]} material={wallpaper(paper)} receiveShadow><planeGeometry args={[i % 2 ? d : w, h - 1]} /></mesh>
      <mesh position={[o[0] + x, 0.5, o[2] + z]} rotation={[0, ry, 0]} material={oak('#4A2E18')} receiveShadow><planeGeometry args={[i % 2 ? d : w, 1.0]} /></mesh>
      <mesh position={[o[0] + x * 0.995, 1.0, o[2] + z * 0.995]} rotation={[0, ry, 0]} material={oak('#3A2414')}><boxGeometry args={[i % 2 ? d : w, 0.06, 0.04]} /></mesh>
    </group>)}
    <mesh position={[o[0], h, o[2]]} rotation={[PI / 2, 0, 0]} material={tm('ceilO', null, { color: '#D8D0C0', rough: 0.9 })}><planeGeometry args={[w, d]} /></mesh>
  </group>
);

// ================================================================ the office
const LAMP: V3 = [OFFICE[0] + 0.55, 1.12, -0.95];
export const officeFx = (_t: number): Fx[] => [
  { pos: [LAMP[0] - 0.05, LAMP[1] - 0.02, LAMP[2] + 0.12], col: '#FFC070', i: 2.4, rim: 2, shadow: true, cardCol: '#FFE0B8' },
  { pos: [OFFICE[0] - 1.6, 2.0, -1.2], col: '#8A90E8', i: 1.6, rim: 2 },   // the grey window
];
const calTex = () => ct('cal1919', 256, 340, (g) => {
  g.fillStyle = '#F2EEE2'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#2A3A6A'; g.font = '900 64px "Open Sans", Arial'; g.textAlign = 'center'; g.fillText('1919', 128, 100);
  g.fillStyle = '#2A2A2A'; g.font = '700 28px "Open Sans", Arial'; g.fillText('JANUARY', 128, 148); g.font = '600 18px "Open Sans", Arial';
  for (let i = 0; i < 31; i++) { const x = 34 + ((i + 3) % 7) * 32, y = 190 + Math.floor((i + 3) / 7) * 28; if (i === 14) { g.strokeStyle = '#B8262E'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 6, 13, 0, 7); g.stroke(); } g.fillText(String(i + 1), x, y); }
});
const ledgerTex = () => ct('ledger', 512, 360, (g) => {
  g.fillStyle = '#F2ECD8'; g.fillRect(0, 0, 512, 360); g.strokeStyle = 'rgba(80,110,160,0.5)'; g.lineWidth = 1; for (let y = 40; y < 360; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = 'rgba(180,40,40,0.6)'; g.beginPath(); g.moveTo(60, 0); g.lineTo(60, 360); g.moveTo(400, 0); g.lineTo(400, 360); g.stroke();
  g.fillStyle = '#1A2A5A'; g.font = 'italic 600 15px Georgia, serif'; for (let i = 0; i < 16; i++) { g.fillText(['Molasses, Cuba', 'Molasses, P. Rico', 'Freight', 'Paint, brown', 'Wages'][i % 5], 70, 54 + i * 18); g.fillText(String(1200 + ((i * 377) % 9000)) + '.00', 410, 54 + i * 18); }
  g.fillStyle = '#B8262E'; g.font = '900 22px Georgia, serif'; g.fillText('TANK No. 1', 200, 28);
});
export const Office: React.FC<{ t: number; cam: V3 }> = ({ cam }) => {
  const O = OFFICE, D: V3 = [O[0] + 0.15, 0, -0.95], top = 0.78;
  return (
    <group>
      <Room o={[O[0], 0, 0]} w={4.4} d={4.4} h={3.1} paper="#5A6A4A" floorC="#6A4A2A" />
      {/* the window behind the boss, grey harbour light, frost in the corners */}
      <group position={[O[0] - 1.1, 1.75, -2.18]}>
        <mesh><planeGeometry args={[1.0, 1.5]} /><meshStandardMaterial color="#B8C0D8" emissive="#8A94C0" emissiveIntensity={1.2} toneMapped={false} /></mesh>
        <Box p={[0, 0, 0.02]} s={[1.1, 0.06, 0.05]} m={oak('#E8E0D0')} /><Box p={[0, 0, 0.02]} s={[0.05, 1.55, 0.05]} m={oak('#E8E0D0')} />
        <Box p={[0, -0.8, 0.06]} s={[1.2, 0.06, 0.15]} m={oak('#E8E0D0')} />
      </group>
      {/* the oak desk: top, pedestals with drawers and brass pulls */}
      <Box p={[D[0], top - 0.025, D[2]]} s={[1.55, 0.05, 0.85]} m={oak()} />
      <mesh position={[D[0], top + 0.002, D[2]]} rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1.2, 0.6]} /><meshStandardMaterial color="#2E4A34" roughness={0.8} /></mesh>
      {[-0.55, 0.55].map((x) => <group key={x}><Box p={[D[0] + x, (top - 0.05) / 2, D[2]]} s={[0.44, top - 0.05, 0.8]} m={oak()} />
        {[0.15, 0.4, 0.62].map((y) => <Box key={y} p={[D[0] + x, y, D[2] + 0.405]} s={[0.06, 0.02, 0.02]} m={tm('brassP', null, { color: '#C8A050', rough: 0.3, metal: 0.9 })} cast={false} />)}</group>)}
      {/* the banker's lamp */}
      <group position={LAMP}>
        <Cyl p={[0, -0.32, 0]} r0={0.08} h={0.03} m={tm('brassO', null, { color: '#C8A050', rough: 0.3, metal: 0.9 })} />
        <Cyl p={[0, -0.17, 0]} r0={0.012} h={0.3} m={tm('brassO', null, { color: '#C8A050', rough: 0.3, metal: 0.9 })} />
        <mesh rotation={[0, 0, PI / 2]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.34, 20, 1, true, 0, PI]} /><meshStandardMaterial color="#1E6A3A" emissive="#2A8A4A" emissiveIntensity={0.35} roughness={0.2} side={THREE.DoubleSide} transparent opacity={0.92} /></mesh>
        <mesh position={[0, -0.03, 0]}><cylinderGeometry args={[0.02, 0.02, 0.28, 10]} /><meshStandardMaterial color="#FFF0D0" emissive="#FFD090" emissiveIntensity={6} toneMapped={false} /></mesh>
        <Glow p={[0, -0.06, 0.03]} s={0.6} col="#FFC070" o={0.5} cam={[cam[0] - LAMP[0], cam[1] - LAMP[1], cam[2] - LAMP[2]]} />
      </group>
      {/* the ledger open, an inkstand, a candlestick telephone, a cigar in a tray */}
      <mesh position={[D[0] - 0.1, top + 0.012, D[2] + 0.12]} rotation={[-PI / 2, 0, 0.1]}><planeGeometry args={[0.5, 0.35]} /><meshStandardMaterial map={ledgerTex()} roughness={0.8} /></mesh>
      <Box p={[D[0] - 0.1, top + 0.006, D[2] + 0.12]} s={[0.52, 0.012, 0.37]} r={[0, 0.1, 0]} m={tm('ledgerCover', null, { color: '#5A1E1E', rough: 0.6 })} />
      <group position={[D[0] - 0.55, top, D[2] - 0.15]}>
        <Cyl p={[0, 0.015, 0]} r0={0.06} h={0.03} m={blackM()} /><Cyl p={[0, 0.17, 0]} r0={0.015} h={0.3} m={blackM()} /><Cyl p={[0, 0.33, 0.02]} r0={0.03} r1={0.04} h={0.05} rot={[0.6, 0, 0]} m={blackM()} />
        <Cyl p={[0.08, 0.2, 0]} r0={0.018} h={0.12} rot={[0, 0, 0.3]} m={blackM()} />
      </group>
      <Box p={[D[0] + 0.25, top + 0.02, D[2] - 0.2]} s={[0.22, 0.04, 0.12]} m={tm('inkstand', null, { color: '#2A1E14', rough: 0.3 })} />
      <Cyl p={[D[0] + 0.35, top + 0.01, D[2] + 0.25]} r0={0.06} h={0.02} m={tm('tray', null, { color: '#B8B8BC', rough: 0.2, metal: 0.9 })} />
      {/* the boss's chair back, a coat stand with his bowler, a safe, the calendar */}
      <Box p={[D[0], 0.95, D[2] - 0.75]} s={[0.6, 0.9, 0.08]} m={tm('chairLeather', null, { color: '#4A1E14', rough: 0.4 })} />
      <group position={[O[0] + 1.6, 0, -1.6]}><Cyl p={[0, 0.9, 0]} r0={0.03} h={1.8} m={oak('#3A2414')} /><mesh position={[0, 1.82, 0]} material={blackM()}><sphereGeometry args={[0.14, 14, 8, 0, PI * 2, 0, PI / 2]} /></mesh><Cyl p={[0, 1.8, 0]} r0={0.2} h={0.02} m={blackM()} /></group>
      <Box p={[O[0] + 1.7, 0.5, -0.4]} s={[0.6, 1.0, 0.6]} m={tm('safeBox', null, { color: '#2A3A2E', rough: 0.4, metal: 0.5 })} />
      <mesh position={[O[0] + 0.6, 1.9, -2.18]}><planeGeometry args={[0.36, 0.48]} /><meshStandardMaterial map={calTex()} roughness={0.7} /></mesh>
      {/* a framed photo of the tank, the company's pride */}
      <mesh position={[O[0] + 1.3, 1.9, -2.18]}><planeGeometry args={[0.5, 0.38]} /><meshStandardMaterial map={ct('tankPhoto', 256, 192, (g) => { g.fillStyle = '#3A2A1E'; g.fillRect(0, 0, 256, 192); g.fillStyle = '#C8B898'; g.fillRect(10, 10, 236, 172); g.fillStyle = '#7A6A5A'; g.fillRect(60, 60, 136, 110); g.beginPath(); g.ellipse(128, 60, 68, 14, 0, 0, 7); g.fill(); g.fillStyle = '#5A4A3A'; g.fillRect(10, 160, 236, 22); })} roughness={0.5} /></mesh>
    </group>
  );
};

// ================================================================ the court
export const courtFx = (_t: number): Fx[] => [
  { pos: [COURT[0] + 2.4, 3.2, -1.0], col: '#E8ECFF', i: 9, rim: 3, shadow: true, cardCol: '#F0F2FF' },   // the tall window
  { pos: [COURT[0] - 1.2, 2.6, -2.0], col: '#FFC890', i: 2.2, rim: 1.5 },                                    // a brass lamp on the bench
];
const bombTex = () => ct('bombDraw', 512, 640, (g) => {
  g.fillStyle = '#F2ECD8'; g.fillRect(0, 0, 512, 640);
  g.fillStyle = '#1A1A1A'; g.beginPath(); g.arc(256, 380, 150, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.arc(200, 320, 40, 0, 7); g.fill();
  g.fillStyle = '#1A1A1A'; g.fillRect(226, 200, 60, 50); g.strokeStyle = '#6A4A2A'; g.lineWidth = 8; g.beginPath(); g.moveTo(256, 200); g.bezierCurveTo(260, 140, 330, 150, 340, 90); g.stroke();
  g.fillStyle = '#E8A020'; for (let i = 0; i < 7; i++) { g.save(); g.translate(342, 86); g.rotate(i * 0.9); g.fillRect(0, -3, 34, 6); g.restore(); }
  g.fillStyle = '#B8262E'; g.font = '900 48px Georgia, serif'; g.textAlign = 'center'; g.fillText('EXHIBIT A', 256, 600);
});
export const tornTex = () => ct('tornPhoto', 512, 384, (g, r) => {
  g.fillStyle = '#E8E0CC'; g.fillRect(0, 0, 512, 384); g.fillStyle = '#9A8E7A'; g.fillRect(16, 16, 480, 352);
  g.fillStyle = '#C8C0B0'; g.fillRect(16, 16, 480, 160);
  g.fillStyle = '#4A3E34'; g.fillRect(16, 260, 480, 108);
  g.fillStyle = '#5A5048'; for (let i = 0; i < 9; i++) { g.save(); g.translate(80 + i * 45, 270); g.rotate(-0.9 + r() * 1.8); g.fillRect(-12, -120, 24, 130); g.restore(); }   // torn plates
  g.strokeStyle = '#2A2420'; g.lineWidth = 10; g.beginPath(); g.moveTo(16, 120); g.lineTo(496, 140); g.stroke(); for (let x = 30; x < 496; x += 60) { g.beginPath(); g.moveTo(x, 122); g.lineTo(x + 6, 260); g.stroke(); }   // the El
  g.fillStyle = '#1A1A1A'; g.font = '700 22px Georgia, serif'; g.textAlign = 'center'; g.fillText('COMMERCIAL ST., JAN. 15, 1919', 256, 360);
});
export const Court: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const C = COURT, n = shotNo(t);
  const benchTop = 1.25;
  return (
    <group>
      <Room o={[C[0], 0, -0.5]} w={6.4} d={6.0} h={4.6} paper="#C8BCA0" floorC="#5A3A22" />
      {/* tall windows on the right wall */}
      {[-2.2, 0.4].map((z) => <group key={z} position={[C[0] + 3.18, 2.6, z]}>
        <mesh rotation={[0, -PI / 2, 0]}><planeGeometry args={[1.2, 2.8]} /><meshStandardMaterial color="#D8E0F8" emissive="#B8C4F0" emissiveIntensity={1.6} toneMapped={false} /></mesh>
        <Box p={[-0.02, 0, 0]} s={[0.06, 2.9, 0.08]} m={oak('#E8E0D0')} /><Box p={[-0.02, 0, 0]} s={[0.06, 0.08, 1.3]} m={oak('#E8E0D0')} />
      </group>)}
      {/* the raised bench: panelled oak, the judge's high-backed chair, a nameplate, the brass lamp */}
      <Box p={[C[0], 0.375, -2.9]} s={[3.4, 0.75, 1.4]} m={oak('#5A3418')} />
      <Box p={[C[0], benchTop / 2 + 0.3, -2.25]} s={[3.2, benchTop + 0.2, 0.12]} m={oak('#6A3E1E')} />
      {[-1.2, -0.4, 0.4, 1.2].map((x) => <Box key={x} p={[C[0] + x, 0.95, -2.18]} s={[0.62, 0.9, 0.03]} m={oak('#5A3418')} cast={false} />)}
      <Box p={[C[0], benchTop + 0.4, -2.45]} s={[3.4, 0.06, 0.6]} m={oak('#4A2A14')} />
      <Box p={[C[0], 2.4, -3.55]} s={[0.9, 1.9, 0.12]} m={tm('chairJ', null, { color: '#4A1414', rough: 0.4 })} />
      <mesh position={[C[0], benchTop + 0.34, -2.14]}><planeGeometry args={[0.8, 0.14]} /><meshStandardMaterial map={ct('nameplate', 512, 96, (g) => { g.fillStyle = '#C8A050'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#2A1A0A'; g.font = '900 44px Georgia, serif'; g.textAlign = 'center'; g.fillText('THE COURT', 256, 64); })} roughness={0.3} metalness={0.6} /></mesh>
      <group position={[C[0] - 1.2, benchTop + 0.43, -2.5]}><Cyl p={[0, 0.2, 0]} r0={0.015} h={0.4} m={tm('brassO', null, { color: '#C8A050', rough: 0.3, metal: 0.9 })} /><mesh position={[0, 0.42, 0]}><sphereGeometry args={[0.09, 14, 10]} /><meshStandardMaterial color="#FFF0D0" emissive="#FFC880" emissiveIntensity={3} toneMapped={false} /></mesh><Glow p={[0, 0.42, 0]} s={0.6} col="#FFC070" o={0.4} cam={[cam[0] - C[0] + 1.2, cam[1] - benchTop - 0.85, cam[2] + 2.5]} /></group>
      {/* the photograph of the torn tank on the bench (S29) and the sound block for the gavel */}
      <mesh position={[C[0] + 0.0, benchTop + 0.432, -2.45]} rotation={[-PI / 2, 0, 0.06]}><planeGeometry args={[0.42, 0.32]} /><meshStandardMaterial map={tornTex()} roughness={0.5} /></mesh>
      <Cyl p={[C[0] + 0.32, benchTop + 0.45, -2.5]} r0={0.07} h={0.04} m={oak('#3A2010')} />
      {/* the witness box, the counsel table, the rail, the gallery benches */}
      <Box p={[C[0] - 1.9, 0.55, -1.2]} s={[1.0, 1.1, 1.0]} m={oak('#5A3418')} />
      <Box p={[C[0] + 0.2, 0.74, 0.5]} s={[2.0, 0.06, 0.8]} m={oak()} />
      {[-0.7, 1.1].map((x) => <Box key={x} p={[C[0] + x, 0.37, 0.5]} s={[0.08, 0.74, 0.7]} m={oak()} />)}
      <Box p={[C[0] + 0.5, 0.76, 0.4]} s={[0.4, 0.04, 0.3]} m={tm('papers', null, { color: '#F2ECD8', rough: 0.8 })} />
      {Array.from({ length: 9 }, (_, i) => <Cyl key={i} p={[C[0] - 3 + i * 0.75, 0.5, 1.4]} r0={0.03} h={1.0} m={oak('#4A2A14')} />)}
      <Box p={[C[0], 1.0, 1.4]} s={[6.2, 0.06, 0.08]} m={oak('#4A2A14')} />
      {/* the lawyer's drawing, held up (S28) */}
      {n === 28 && <Exhibit t={t} />}
    </group>
  );
};
const Exhibit: React.FC<{ t: number }> = ({ t }) => {
  const up = clamp((t - T.blames + 0.05) / 0.3);
  return <group position={[COURT[0] + 0.25, 0.95 + 0.6 * up, -0.2]} rotation={[0, -0.35, 0.04 * (1 - up)]}>
    <mesh castShadow><planeGeometry args={[0.5, 0.62]} /><meshStandardMaterial map={bombTex()} roughness={0.8} side={THREE.DoubleSide} /></mesh>
  </group>;
};

// ================================================================ the windowsill
export const sillFx = (_t: number): Fx[] => [
  { dir: [0.2, 0.5, -0.84], at: SILL, box: 1.2, col: '#D8E4FF', i: 2.2, rim: 3, shadow: true },
  { pos: [SILL[0] - 0.8, 0.5, 0.9], col: '#FFB870', i: 0.25, rim: 0.5 },   // a little of the kitchen's warmth behind
];
const frostTex = () => ct('frostPane', 1024, 1024, (g, r) => {
  g.fillStyle = 'rgba(220,230,255,0)'; g.clearRect(0, 0, 1024, 1024);
  for (let i = 0; i < 900; i++) {
    const edge = r() < 0.75; const x = edge ? (r() < 0.5 ? r() * 260 : 1024 - r() * 260) : r() * 1024, y = edge && r() < 0.5 ? 1024 - r() * 300 : r() * 1024;
    g.strokeStyle = `rgba(240,246,255,${0.15 + r() * 0.35})`; g.lineWidth = 1 + r() * 2; let a = r() * 6.28, L = 10 + r() * 50, px = x, py = y;
    g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 5; k++) { px += Math.cos(a) * L / 5; py += Math.sin(a) * L / 5; g.lineTo(px, py); g.moveTo(px, py); g.lineTo(px + Math.cos(a + 0.8) * 8, py + Math.sin(a + 0.8) * 8); g.moveTo(px, py); a += (r() - 0.5) * 0.5; } g.stroke();
  }
});
export const Sill: React.FC<{ t: number; cam: V3 }> = ({ t }) => {
  const S = SILL, n = shotNo(t), push = n === 24 ? clamp((t - T.cold2 - 0.2) / 0.5) : 0;
  return (
    <group>
      {/* the painted sill, the sash frame, the frosty pane and the snowy roofs outside */}
      <Box p={[S[0], -0.03, S[2]]} s={[1.4, 0.06, 0.5]} m={tm('sillPaint', null, { color: '#E8E2D4', rough: 0.45 })} />
      <Box p={[S[0], -0.4, S[2] + 0.1]} s={[1.4, 0.7, 0.05]} m={tm('wallK', null, { color: '#8A9A88', rough: 0.85 })} />
      <mesh position={[S[0], 0.55, S[2] - 0.22]}><planeGeometry args={[1.2, 1.2]} /><meshStandardMaterial color="#9AAAD8" emissive="#8A9AD0" emissiveIntensity={1.4} toneMapped={false} /></mesh>
      <mesh position={[S[0] - 0.3, 0.12, S[2] - 0.6]}><planeGeometry args={[2.4, 0.4]} /><meshStandardMaterial color="#E8ECF8" emissive="#B8C0E0" emissiveIntensity={0.9} toneMapped={false} /></mesh>
      <mesh position={[S[0], 0.55, S[2] - 0.2]}><planeGeometry args={[1.2, 1.2]} /><meshBasicMaterial map={frostTex()} transparent toneMapped={false} depthWrite={false} /></mesh>
      <Box p={[S[0], 0.55, S[2] - 0.19]} s={[0.04, 1.2, 0.05]} m={tm('sash', null, { color: '#E8E2D4', rough: 0.5 })} /><Box p={[S[0], 0.55, S[2] - 0.19]} s={[1.2, 0.04, 0.05]} m={tm('sash', null, { color: '#E8E2D4', rough: 0.5 })} />
      {/* the jar: glass, a paper label, the syrup inside nearly black, and the spoon standing in it */}
      <group position={[S[0], 0, S[2]]}>
        <mesh position={[0, 0.075, 0]} castShadow><cylinderGeometry args={[0.052, 0.05, 0.15, 32]} /><meshPhysicalMaterial color="#D8E4F0" roughness={0.05} transmission={0.85} thickness={0.01} transparent opacity={0.55} /></mesh>
        <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.046, 0.045, 0.11, 32]} /><meshPhysicalMaterial color="#3A1606" roughness={0.18} clearcoat={1} clearcoatRoughness={0.1} /></mesh>
        <mesh position={[0, 0.116, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.046, 32]} /><meshPhysicalMaterial color="#5A2408" roughness={0.3} clearcoat={0.4} /></mesh>
        <mesh position={[0, 0.07, 0.0]}><cylinderGeometry args={[0.0525, 0.0505, 0.06, 32, 1, true, -0.9, 1.8]} /><meshStandardMaterial map={ct('jarLabel', 256, 128, (g) => { g.fillStyle = '#E8D8A8'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#6A2A14'; g.lineWidth = 6; g.strokeRect(6, 6, 244, 116); g.fillStyle = '#6A2A14'; g.font = '900 34px Georgia, serif'; g.textAlign = 'center'; g.fillText('MOLASSES', 128, 76); })} roughness={0.7} side={THREE.DoubleSide} /></mesh>
        {/* the spoon: in the cold syrup it does not move, even when nudged */}
        <group position={[0.008, 0.115, 0.004]} rotation={[0.1 + 0.015 * Math.sin(push * PI), 0, 0.12]}>
          <Cyl p={[0, 0.07, 0]} r0={0.004} h={0.14} m={tm('silver', null, { color: '#D8D8DC', rough: 0.15, metal: 1 })} />
          <mesh position={[0, 0.145, 0]} scale={[1, 0.3, 1.6]} material={tm('silver', null, { color: '#D8D8DC', rough: 0.15, metal: 1 })}><sphereGeometry args={[0.011, 12, 8]} /></mesh>
        </group>
        <mesh position={[0, 0.162, 0]} castShadow><cylinderGeometry args={[0.054, 0.054, 0.01, 32, 1, true]} /><meshStandardMaterial color="#B8B8BC" metalness={0.8} roughness={0.3} /></mesh>
      </group>
      {/* the jar's lid laid aside, a warm cup further back */}
      <Cyl p={[S[0] + 0.14, 0.006, S[2] + 0.05]} r0={0.056} h={0.012} m={tm('lid', null, { color: '#B8B8BC', rough: 0.3, metal: 0.8 })} />
      <Cyl p={[S[0] - 0.22, 0.045, S[2] + 0.08]} r0={0.04} h={0.09} m={tm('cup', null, { color: '#F2F0E8', rough: 0.2 })} />
    </group>
  );
};
export const _r = [Cyl, woodM];
