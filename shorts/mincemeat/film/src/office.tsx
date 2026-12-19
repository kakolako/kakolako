// The planner's office in the Admiralty (S8-S13, S18-S19): a desk laid out like a man's life; the telegram on a London desk (S23);
// the Spanish naval office in Huelva (S17); the German agent's dark room (S20). References (PRODUCTION_BRIEF.md): the pocket
// litter shown at the IWM and The National Archives (a naval identity card, two love letters and a snapshot, two used theatre
// stubs, a bank's overdraft letter, a briefcase on a chain to a cuff); the Spanish office after Andalusian interiors of the 1940s
// (whitewash, an azulejo dado, terracotta tiles, louvred shutters, a ceiling fan); a 1940s darkroom (red safelight, trays, a copy
// stand). Names on papers are invented (the bank, the theatre); the real man is never named.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, T, OFFICE, DESK, SPOFF, DARK, DESK_Y, ODESK, STAND, P_ID, P_LOVE, P_TIX, P_BANK, P_CASE, P_COAT, P_LETTER, SPDESK, SP_Y, caseX17, BENCH_Y, AGENT20, cutOf, prog, sprog, lerp, rnd, shotNo, add } from './cues';
import { tm, stoneTex, tileTex } from './tex3';
import { ct } from './tex2';
import { parquetTex, plasterTex, walnutTex } from './texkit';
import { Glow, Box, Cyl } from './icekit';
import { Smoke } from './envkit';
import { Beam } from './lookworld';
import { Briefcase, Chain } from './sea';
import { BankersLamp, Hand3, Thread, panelTex, Frame, portraitTex, brassM, goldM } from './rooms';
import { Actor, handWorld } from './cast';
import type { Fx } from './fx';

const PI = Math.PI;
const paperM = (k: string, tex: THREE.Texture, rough = 0.8) => tm('ofP' + k, tex, { rough, bump: 0.15, side: THREE.DoubleSide });
const Paper: React.FC<{ p: V3; w: number; h: number; tex: THREE.Texture; k: string; yaw?: number; lift?: number; bend?: number }> = ({ p, w, h, tex, k, yaw = 0, lift = 0.0015, bend = 0 }) => (
  <group position={[p[0], p[1] + lift, p[2]]} rotation={[0, yaw, 0]}>
    <mesh rotation={[-PI / 2 + bend, 0, 0]} material={paperM(k, tex)} receiveShadow castShadow><planeGeometry args={[w, h]} /></mesh>
  </group>
);
const hand = (g: CanvasRenderingContext2D, r: () => number, x: number, y: number, w: number, lines: number, gap: number, col = '#1E2A5A', lw = 2.2) => {
  g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
  for (let l = 0; l < lines; l++) { let cx = x; const yy = y + l * gap; const end = x + w * (l === lines - 1 ? 0.5 : 0.85 + r() * 0.15); g.beginPath(); g.moveTo(cx, yy);
    while (cx < end) { const s = 5 + r() * 9; g.quadraticCurveTo(cx + s * 0.3, yy - 6 - r() * 6, cx + s * 0.6, yy + (r() - 0.5) * 3); g.quadraticCurveTo(cx + s * 0.8, yy + 4, cx + s, yy); cx += s; if (r() < 0.18) { cx += 7; g.moveTo(cx, yy); } } g.stroke(); }
};
const say = (g: CanvasRenderingContext2D, x: number, y: number, gap: number, ls: string[], size = 15) => { g.fillStyle = '#2A2A30'; g.font = `${size}px "Courier New", monospace`; ls.forEach((l, i) => g.fillText(l, x, y + i * gap)); };
const typed = (g: CanvasRenderingContext2D, r: () => number, x: number, y: number, w: number, lines: number, gap: number, size = 13) => {
  g.fillStyle = '#2A2A30'; g.font = `${size}px "Courier New", monospace`;
  const words = ['the', 'and', 'to', 'of', 'that', 'we', 'have', 'will', 'which', 'should', 'be', 'with', 'their', 'from', 'as', 'it', 'is', 'not', 'our', 'in'];
  for (let l = 0; l < lines; l++) { let s = ''; while (s.length < w / (size * 0.6) - 6) s += words[Math.floor(r() * words.length)] + ' '; g.fillText(l === lines - 1 ? s.slice(0, s.length / 2) : s, x, y + l * gap); }
};
// ---------------------------------------------------------------- the papers of a life
const idTex = (stamped: boolean) => ct('ofID' + stamped, 512, 360, (g, r) => {
  g.fillStyle = '#E8DCC0'; g.fillRect(0, 0, 512, 360); g.strokeStyle = '#6A5A40'; g.lineWidth = 6; g.strokeRect(10, 10, 492, 340);
  g.fillStyle = '#2A2A2A'; g.font = 'bold 26px Georgia, serif'; g.textAlign = 'center'; g.fillText('NAVAL IDENTITY CARD', 256, 52); g.font = '15px Georgia, serif'; g.fillText('ADMIRALTY · ROYAL MARINES', 256, 76);
  // the photograph: a cartoon officer in battledress, head and shoulders
  g.fillStyle = '#8A8478'; g.fillRect(34, 100, 150, 190);
  g.fillStyle = '#5A5040'; g.beginPath(); g.moveTo(44, 290); g.bezierCurveTo(54, 230, 90, 220, 109, 220); g.bezierCurveTo(128, 220, 164, 230, 174, 290); g.fill();
  g.fillStyle = '#F2EEE6'; g.strokeStyle = '#1A1010'; g.lineWidth = 4; g.beginPath(); g.ellipse(109, 170, 50, 56, -0.06, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(84, 160); g.lineTo(100, 158); g.moveTo(118, 158); g.lineTo(134, 160); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(98, 196); g.lineTo(120, 196); g.stroke();
  g.fillStyle = '#3A2A1E'; g.beginPath(); g.ellipse(109, 122, 46, 18, 0, PI, 0); g.fill();
  g.textAlign = 'left'; g.fillStyle = '#2A2A2A'; g.font = '16px Georgia, serif';
  ['Rank', 'Name', 'Date of issue', 'No.'].forEach((s, i) => { g.fillText(s, 206, 128 + i * 46); g.fillRect(206, 136 + i * 46, 270, 1.5); });
  g.font = 'italic 20px Georgia, serif'; g.fillStyle = '#1E2A5A'; g.fillText('Major (A/Capt.) R.M.', 252, 128); hand(g, r, 252, 172, 200, 1, 0, '#1E2A5A', 2.4); g.fillText('2nd Feb. 1943', 320, 220); g.fillText('148 ···', 252, 266);
  g.fillStyle = '#2A2A2A'; g.font = '13px Georgia, serif'; g.fillText('Signature of holder', 206, 320); hand(g, r, 330, 322, 140, 1, 0, '#1A1A1A', 2);
  if (stamped) { g.save(); g.translate(150, 250); g.rotate(-0.22); g.strokeStyle = 'rgba(110,40,140,0.75)'; g.fillStyle = 'rgba(110,40,140,0.75)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke(); g.font = 'bold 15px Georgia, serif'; g.textAlign = 'center'; g.fillText('ADMIRALTY', 0, -12); g.fillText('S.W.1', 0, 8); g.fillText('★', 0, 30); g.restore(); }
});
const loveTex = (k: number) => ct('ofLove' + k, 512, 680, (g, r) => {
  g.fillStyle = k ? '#F2EAF0' : '#F4EEE0'; g.fillRect(0, 0, 512, 680);
  g.fillStyle = '#5A4A6A'; g.font = 'italic 26px Georgia, serif'; g.fillText(k ? 'The Manor House,' : 'Office, Wednesday', 260, 60); g.font = 'italic 34px Georgia, serif'; g.fillText(k ? 'My darling,' : 'Darling,', 40, 130);
  hand(g, r, 40, 190, 430, 14, 32, '#3A2A6A', 2.4);
  g.font = 'italic 30px Georgia, serif'; g.fillStyle = '#3A2A6A'; g.fillText('All my love,', 230, 660 - 40);
});
const photoTex = () => ct('ofPhoto', 360, 460, (g) => {
  // a snapshot of the fiancée in the house style (no real person): bean head, waves of dark hair, a smile, a summer frock
  g.fillStyle = '#F4F0E8'; g.fillRect(0, 0, 360, 460);
  const gr = g.createLinearGradient(0, 20, 0, 390); gr.addColorStop(0, '#9AA8A8'); gr.addColorStop(1, '#5A6A5A'); g.fillStyle = gr; g.fillRect(20, 20, 320, 370);
  g.fillStyle = '#4A5A4A'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(40 + i * 40, 300, 46, PI, 0); g.fill(); }
  g.fillStyle = '#8A6A9A'; g.beginPath(); g.moveTo(100, 390); g.bezierCurveTo(110, 300, 140, 280, 180, 280); g.bezierCurveTo(220, 280, 250, 300, 260, 390); g.fill();
  g.fillStyle = '#F2ECE4'; g.beginPath(); g.moveTo(160, 282); g.lineTo(180, 310); g.lineTo(200, 282); g.fill();
  g.fillStyle = '#FCF8F2'; g.strokeStyle = '#1A1010'; g.lineWidth = 5; g.beginPath(); g.ellipse(180, 200, 66, 74, 0.08, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#2A1A14'; g.beginPath(); g.ellipse(180, 150, 76, 40, 0, PI, 0); g.fill(); g.beginPath(); g.ellipse(118, 200, 22, 56, 0.1, 0, 7); g.fill(); g.beginPath(); g.ellipse(242, 200, 22, 56, -0.1, 0, 7); g.fill();
  g.strokeStyle = '#1A1010'; g.lineWidth = 5; g.beginPath(); g.arc(156, 196, 9, PI * 1.1, PI * 1.9); g.stroke(); g.beginPath(); g.arc(204, 196, 9, PI * 1.1, PI * 1.9); g.stroke();
  g.fillStyle = '#B83A3A'; g.beginPath(); g.ellipse(180, 236, 18, 9, 0, 0, PI); g.fill();
  g.fillStyle = 'rgba(232,140,140,0.5)'; g.beginPath(); g.arc(140, 222, 12, 0, 7); g.fill(); g.beginPath(); g.arc(220, 222, 12, 0, 7); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.06)'; for (let y = 20; y < 390; y += 3) g.fillRect(20, y, 320, 1);
  g.fillStyle = '#5A4A6A'; g.font = 'italic 22px Georgia, serif'; g.fillText('with love', 130, 430);
});
const ticketTex = (k: number) => ct('ofTix' + k, 256, 448, (g, r) => {
  g.fillStyle = k ? '#E8D898' : '#D8E0A8'; g.fillRect(0, 0, 256, 448);
  g.strokeStyle = '#5A4A2A'; g.lineWidth = 3; g.strokeRect(10, 10, 236, 380);
  g.fillStyle = '#3A2A1A'; g.textAlign = 'center'; g.font = 'bold 30px Georgia, serif'; g.fillText('ORION', 128, 62); g.font = 'bold 22px Georgia, serif'; g.fillText('THEATRE', 128, 92);
  g.font = '18px Georgia, serif'; g.fillText('LONDON W.1', 128, 120); g.font = 'bold 38px Georgia, serif'; g.fillText('STALLS', 128, 190);
  g.font = '22px Georgia, serif'; g.fillText(`ROW  F    SEAT  ${k ? 14 : 15}`, 128, 240); g.fillText('22 APRIL 1943', 128, 290); g.font = '16px Georgia, serif'; g.fillText('Evening  ·  6.30', 128, 330);
  // the torn edge: perforations and a ragged bottom
  g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 400, 256, 48); for (let x = 0; x < 256; x += 6) { g.fillStyle = k ? '#E8D898' : '#D8E0A8'; g.fillRect(x, 400, 6, 4 + r() * 18); }
  for (let x = 12; x < 256; x += 14) { g.clearRect(x, 392, 5, 5); }
});
const bankTex = () => ct('ofBank', 512, 724, (g, r) => {
  g.fillStyle = '#F4F0E4'; g.fillRect(0, 0, 512, 724);
  g.fillStyle = '#1E2A4A'; g.textAlign = 'center'; g.font = 'bold 30px Georgia, serif'; g.fillText('THE MERIDIAN BANK', 256, 60); g.font = '15px Georgia, serif'; g.fillText('LIMITED  ·  ESTABLISHED 1821  ·  LONDON, E.C.2', 256, 84); g.fillRect(60, 96, 392, 2);
  g.textAlign = 'left'; g.fillStyle = '#2A2A30'; g.font = '15px "Courier New", monospace'; g.fillText('14th April, 1943.', 320, 136); g.fillText('Dear Sir,', 50, 186);
  say(g, 50, 220, 22, ['We regret to inform you that, in spite', 'of our letter of the 1st March, your', 'account still shows an'], 14);
  g.font = 'bold 16px "Courier New", monospace'; g.fillText('overdraft of £79. 19s. 2d.', 120, 312);
  say(g, 50, 346, 22, ['We must ask you to make arrangements', 'to repay this sum without delay.', 'Should we not hear from you within', 'fourteen days, we shall be obliged', 'to place the matter in other hands.'], 14); g.fillText('Yours faithfully,', 280, 520); hand(g, r, 290, 566, 160, 1, 0, '#1A1A1A', 2.4); g.fillText('Manager.', 320, 600);
  g.save(); g.translate(260, 420); g.rotate(-0.18); g.strokeStyle = 'rgba(200,30,30,0.85)'; g.lineWidth = 6; g.strokeRect(-150, -40, 300, 80); g.strokeRect(-140, -30, 280, 60); g.fillStyle = 'rgba(200,30,30,0.85)'; g.font = 'bold 44px Georgia, serif'; g.textAlign = 'center'; g.fillText('OVERDRAFT', 0, 16); g.restore();
});
const secretEnvTex = (k: number) => ct('ofEnv' + k, 512, 360, (g, r) => {
  g.fillStyle = k ? '#E8DCB8' : '#F0E8D4'; g.fillRect(0, 0, 512, 360); g.strokeStyle = 'rgba(0,0,0,0.15)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 170); g.lineTo(512, 0); g.stroke();
  g.fillStyle = '#B82A22'; g.font = 'bold 30px Georgia, serif'; g.textAlign = 'center'; g.fillText('MOST SECRET', 256, 230); g.font = 'bold 20px Georgia, serif'; g.fillText('PERSONAL', 256, 262);
  g.fillStyle = '#2A2A30'; g.font = 'italic 22px Georgia, serif'; hand(g, r, 160, 306, 200, 1, 0, '#1A1A1A', 2.4);
  g.strokeStyle = '#B82A22'; g.lineWidth = 4; g.strokeRect(120, 196, 272, 78);
});
const letterTex = () => ct('ofLetter', 512, 724, (g, r) => {
  g.fillStyle = '#F4F0E6'; g.fillRect(0, 0, 512, 724);
  g.fillStyle = '#B82A22'; g.font = 'bold 24px Georgia, serif'; g.textAlign = 'center'; g.fillText('MOST SECRET AND PERSONAL', 256, 54);
  g.textAlign = 'left'; g.fillStyle = '#2A2A30'; g.font = '15px "Courier New", monospace'; g.fillText('My dear General,', 50, 110);
  say(g, 50, 146, 23, ['A friend is flying out tomorrow, so I', 'can send you a private word about the', 'plans we discussed in London. There has', 'been a good deal of argument here, but', 'the Chiefs now agree the next blow', 'must fall in the east, and the place', 'we have chosen is'], 14);
  // the line that matters: the real target, in capitals, with the cover target named as the bluff
  g.fillStyle = '#1A1A20'; g.font = 'bold 46px "Courier New", monospace'; g.fillText('GREECE', 150, 342); g.fillRect(150, 352, 168, 3);
  say(g, 50, 392, 23, ['We hope to make the enemy believe we', 'are aiming at another island first,', 'and we have picked, as'], 14);
  g.font = '15px "Courier New", monospace'; g.fillText('...the cover target, SICILY.', 50, 486); say(g, 50, 520, 23, ['Please keep this to yourself. Best of', 'luck to you and to all your men.'], 14);
  g.fillText('Yours ever,', 300, 620); hand(g, r, 300, 664, 150, 1, 0, '#1A1A1A', 2.4);
});
const sealedEnvTex = (zoom: boolean) => ct('ofSealed' + zoom, 512, 360, (g, r) => {
  g.fillStyle = '#E8DCB8'; g.fillRect(0, 0, 512, 360);
  for (let i = 0; i < 400; i++) { g.globalAlpha = 0.05; g.fillStyle = r() < 0.5 ? '#000' : '#fff'; g.fillRect(r() * 512, r() * 360, 3, 1); } g.globalAlpha = 1;
  // the back of the envelope: the flap, the wax seal
  g.fillStyle = 'rgba(0,0,0,0.1)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 190); g.lineTo(512, 0); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(80,60,30,0.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 190); g.lineTo(512, 0); g.stroke();
  if (zoom) { g.strokeStyle = 'rgba(60,40,20,0.85)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(150 + i * 12, 110 + i * 9 + (r() - 0.5) * 3); g.lineTo(160 + i * 12, 116 + i * 9); g.stroke(); } g.fillStyle = 'rgba(160,120,60,0.35)'; g.beginPath(); g.ellipse(200, 150, 40, 10, 0.64, 0, 7); g.fill(); }
  const sg = g.createRadialGradient(256, 190, 4, 256, 190, 46); sg.addColorStop(0, '#E03A2A'); sg.addColorStop(0.7, '#A81E18'); sg.addColorStop(1, '#6A0E0A');
  g.fillStyle = sg; g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * PI * 2, rr = 44 + (r() - 0.5) * 8; g.lineTo(256 + Math.cos(a) * rr, 190 + Math.sin(a) * rr); } g.closePath(); g.fill();
  g.strokeStyle = 'rgba(60,8,6,0.8)'; g.lineWidth = 3; g.beginPath(); g.arc(256, 190, 28, 0, 7); g.stroke(); g.fillStyle = 'rgba(60,8,6,0.8)'; g.font = 'bold 22px Georgia, serif'; g.textAlign = 'center'; g.fillText('★', 256, 198);
});
const telegramTex = () => ct('ofTelegram', 640, 460, (g, r) => {
  g.fillStyle = '#EAD8A8'; g.fillRect(0, 0, 640, 460); g.strokeStyle = '#5A4A2A'; g.lineWidth = 4; g.strokeRect(14, 14, 612, 432);
  g.fillStyle = '#3A2A1A'; g.font = 'bold 30px Georgia, serif'; g.textAlign = 'center'; g.fillText('CYPHER TELEGRAM', 320, 62); g.font = 'bold 18px Georgia, serif'; g.fillStyle = '#B82A22'; g.fillText('MOST SECRET', 320, 92);
  g.fillStyle = '#3A2A1A'; g.font = '15px Georgia, serif'; g.textAlign = 'left'; ['From', 'To', 'Time of origin'].forEach((s, i) => { g.fillText(s, 40, 136 + i * 30); g.fillRect(170, 140 + i * 30, 420, 1); });
  // the message, typed on strips of tape pasted on the form
  const strips = ['MINCEMEAT SWALLOWED', 'ROD LINE AND SINKER'];
  strips.forEach((s, i) => { g.fillStyle = '#F8F4E8'; g.fillRect(70, 252 + i * 70, 500, 50); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(70, 300 + i * 70, 500, 3); g.fillStyle = '#1A1A1E'; g.font = 'bold 34px "Courier New", monospace'; g.fillText(s, 86, 288 + i * 70); });
  for (let i = 0; i < 300; i++) { g.globalAlpha = 0.06; g.fillStyle = r() < 0.5 ? '#000' : '#fff'; g.fillRect(r() * 640, r() * 460, 3, 1); } g.globalAlpha = 1;
});
// the uniform on its hanger (S8): a Royal Marines battledress blouse with its shoulder titles and ribbons, the cap above
const uniformTex = () => ct('ofUniform', 512, 768, (g) => {
  g.clearRect(0, 0, 512, 768);
  g.strokeStyle = '#5A3A20'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(120, 160); g.quadraticCurveTo(256, 110, 392, 160); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(256, 125); g.lineTo(256, 80); g.arc(240, 80, 16, 0, PI, true); g.stroke();
  g.fillStyle = '#7A6A46'; g.strokeStyle = '#160C0E'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(130, 165); g.lineTo(200, 145); g.lineTo(256, 175); g.lineTo(312, 145); g.lineTo(382, 165); g.lineTo(440, 420); g.lineTo(392, 430); g.lineTo(380, 300); g.lineTo(372, 560); g.lineTo(140, 560); g.lineTo(132, 300); g.lineTo(120, 430); g.lineTo(72, 420); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#6A5A3A'; g.fillRect(140, 520, 232, 40); g.strokeRect(140, 520, 232, 40); g.fillStyle = '#C8A050'; g.fillRect(244, 528, 24, 24);
  for (const x of [168, 288]) { g.fillStyle = '#6A5A3A'; g.fillRect(x, 260, 56, 66); g.strokeRect(x, 260, 56, 66); g.beginPath(); g.moveTo(x, 260); g.lineTo(x + 28, 278); g.lineTo(x + 56, 260); g.stroke(); }
  g.fillStyle = '#C8A050'; for (const y of [210, 300, 390, 470]) { g.beginPath(); g.arc(256, y, 7, 0, 7); g.fill(); }
  g.strokeStyle = '#160C0E'; g.lineWidth = 4; g.beginPath(); g.moveTo(256, 175); g.lineTo(256, 520); g.stroke();
  g.fillStyle = '#B82A22'; for (const [x, a] of [[160, -0.3], [352, 0.3]]) { g.save(); g.translate(x, 190); g.rotate(a); g.fillRect(-30, -9, 60, 18); g.fillStyle = '#F2E8D0'; g.font = 'bold 9px Georgia, serif'; g.textAlign = 'center'; g.fillText('ROYAL MARINES', 0, 4); g.restore(); g.fillStyle = '#B82A22'; }
  for (let i = 0; i < 3; i++) { g.fillStyle = ['#2A4AA8', '#C8282E', '#F2E8D0'][i]; g.fillRect(180 + i * 14, 240, 14, 10); }
});
const StampTool: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.012, 0]} s={[0.07, 0.024, 0.05]} m={tm('ofStampWood', walnutTex(), { rough: 0.4, color: '#C89A70' })} />
    <Box p={[0, 0.002, 0]} s={[0.068, 0.006, 0.048]} m={tm('ofStampRubber', null, { color: '#4A1E5A', rough: 0.8 })} />
    <Cyl p={[0, 0.06, 0]} r0={0.012} r1={0.016} h={0.07} m={tm('ofStampWood', walnutTex(), { rough: 0.4, color: '#C89A70' })} />
    <mesh position={[0, 0.105, 0]} material={tm('ofStampKnob', null, { color: '#3A2418', rough: 0.3 })}><sphereGeometry args={[0.024, 14, 10]} /></mesh>
  </group>
);
// the stamp comes down on the card on "name" and lifts away
const stampY = (t: number) => { const at = T.name; if (t < at - 0.3) return 0.16; if (t < at) return lerp(0.16, 0.0, Math.pow(prog(t, at - 0.3, at), 2.2)); if (t < at + 0.25) return 0; return lerp(0, 0.2, sprog(t, at + 0.25, at + 0.6)); };
// the cuff closing on "chained": the free half swings round its hinge
const cuffClose = (t: number) => sprog(t, T.chained - 0.12, T.chained + 0.02);
// the envelopes slide into the open case between "secret" and "generals"
const envIn = (t: number, k: number) => sprog(t, T.secret - 0.1 + k * 0.18, T.letters + 0.25 + k * 0.18);
// the magnifier slides over the flap (S19)
const magAt = (t: number): V3 => { const u = sprog(t, cutOf(19), cutOf(20) - 0.15); return [P_LETTER[0] + lerp(-0.14, -0.015, u), DESK_Y + 0.07, P_LETTER[2] + lerp(0.09, -0.01, u)]; };

export const officeFx = (t: number): Fx[] => {
  const O = OFFICE, n = shotNo(t);
  const lamp: Fx = { pos: [O[0] + 0.5, DESK_Y + 0.33, O[2] - 1.5], col: '#FFD8A0', i: 1.8, cardI: 2.2, rim: 1.6, shadow: true, cardCol: '#FFE6C8' };
  const top: Fx = { pos: [O[0] - 0.2, 2.4, O[2] - 0.6], col: '#FFE8C8', i: 4, rim: 1.0, shadow: n !== 13 && n !== 19 };
  if (n === 13 || n === 19) { const sw = n === 13 ? lerp(-0.35, 0.25, sprog(t, cutOf(13), cutOf(14))) : 0; return [{ pos: [P_LETTER[0] + sw, DESK_Y + 0.45, P_LETTER[2] - 0.2], col: '#FFE0B0', i: n === 13 ? 0.3 : 0.55, rim: 1.2, shadow: true }, lamp, n === 13 ? { ...top, i: 2.2 } : top]; }
  if (n === 12) return [lamp, { pos: [P_COAT[0] + 0.1, DESK_Y + 0.4, P_COAT[2] + 0.25], col: '#FFE0B8', i: 0.7, rim: 1.0, shadow: true }, top];
  return [lamp, top, { pos: [O[0] - 2.0, 2.0, O[2] + 0.6], col: '#A8B8E8', i: 3, rim: 1.0 }];
};
const Office: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t, cam, actors }) => {
  const O = OFFICE, n = shotNo(t);
  const floor = useMemo(() => { const m = tm('ofFloor', parquetTex(), { rough: 0.35, bump: 0.5, rep: [2, 2] }); m.name = 'ofFloor'; return m; }, []);
  const panel = tm('ofPanel', panelTex('#5A3A22'), { rough: 0.5, bump: 0.6, rep: [3, 1] });
  const upper = tm('ofUpper', plasterTex('#D8CCAA'), { rough: 0.9, bump: 0.3, rep: [2, 1] });
  const deskTop = tm('ofDeskTop', ct('ofLeatherTop', 512, 256, (g, r) => { g.fillStyle = '#2E4A34'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 4000; i++) { g.globalAlpha = 0.07; g.fillStyle = r() < 0.5 ? '#000' : '#fff'; g.beginPath(); g.arc(r() * 512, r() * 256, 1, 0, 7); g.fill(); } g.globalAlpha = 1; g.strokeStyle = '#C8A050'; g.lineWidth = 3; g.strokeRect(14, 14, 484, 228); g.strokeRect(22, 22, 468, 212); }), { rough: 0.55, bump: 0.4 });
  const wood = tm('ofWood', walnutTex(), { rough: 0.35, bump: 0.4, color: '#A87050' });
  const steel = tm('ofCabinet', null, { color: '#5A6250', rough: 0.45, metal: 0.45 });
  const W0 = -2.3, W1 = 2.6, Z0 = -3.0, Z1 = 2.6, H = 3.2;
  const planner = actors.find((a) => a.id.startsWith('pl'));
  // in S8 the stamp; S12 the cuff and envelopes; S13 the typed letter; S18-S19 the sealed envelope instead of the letter
  const showLetter = n < 18, showSealed = n >= 18;
  const sy = stampY(t);
  return (
    <group>
      <mesh position={[O[0] + (W0 + W1) / 2, 0, O[2] + (Z0 + Z1) / 2]} rotation={[-PI / 2, 0, 0]} material={floor} receiveShadow><planeGeometry args={[W1 - W0, Z1 - Z0]} /></mesh>
      <mesh position={[O[0] + (W0 + W1) / 2, H, O[2] + (Z0 + Z1) / 2]} rotation={[PI / 2, 0, 0]} material={tm('ofCeil', plasterTex('#E8E0CC'), { rough: 0.95 })}><planeGeometry args={[W1 - W0, Z1 - Z0]} /></mesh>
      {[[W0, PI / 2], [W1, -PI / 2]].map(([x, r], i) => <group key={'sw' + i}><mesh position={[O[0] + x, 0.7, O[2] + (Z0 + Z1) / 2]} rotation={[0, r, 0]} material={panel}><planeGeometry args={[Z1 - Z0, 1.4]} /></mesh><mesh position={[O[0] + x, 2.3, O[2] + (Z0 + Z1) / 2]} rotation={[0, r, 0]} material={upper}><planeGeometry args={[Z1 - Z0, 1.8]} /></mesh></group>)}
      {[[Z0, 0], [Z1, PI]].map(([z, r], i) => <group key={'ew' + i}><mesh position={[O[0] + (W0 + W1) / 2, 0.7, O[2] + z]} rotation={[0, r, 0]} material={panel}><planeGeometry args={[W1 - W0, 1.4]} /></mesh><mesh position={[O[0] + (W0 + W1) / 2, 2.3, O[2] + z]} rotation={[0, r, 0]} material={upper}><planeGeometry args={[W1 - W0, 1.8]} /></mesh></group>)}
      {/* the back wall: a chart of the coast of Spain with Huelva ringed, a calendar at April 1943, a clock, a pinboard */}
      <group position={[O[0], 0, O[2] + Z0 + 0.02]}>
        <mesh position={[-0.6, 2.05, 0]}><planeGeometry args={[1.1, 0.8]} /><meshStandardMaterial map={ct('ofChart', 512, 372, (g) => { g.fillStyle = '#C8D8D0'; g.fillRect(0, 0, 512, 372); g.fillStyle = '#E8D8B0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 0); g.lineTo(512, 120); g.bezierCurveTo(400, 150, 330, 170, 260, 200); g.bezierCurveTo(180, 230, 100, 200, 0, 250); g.closePath(); g.fill(); g.strokeStyle = '#4A3A2A'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#2A2018'; g.font = 'bold 26px Georgia, serif'; g.fillText('GULF OF CADIZ', 170, 320); g.font = '18px Georgia, serif'; g.fillText('Huelva', 270, 180); g.strokeStyle = '#C8282E'; g.lineWidth = 4; g.beginPath(); g.arc(262, 205, 22, 0, 7); g.stroke(); g.fillText('Cadiz', 380, 150); g.fillText('Portugal', 40, 120); })} roughness={0.8} /></mesh>
        <Box p={[-0.6, 2.05, -0.01]} s={[1.18, 0.88, 0.02]} m={wood} />
        <mesh position={[0.55, 2.0, 0]}><planeGeometry args={[0.36, 0.5]} /><meshStandardMaterial map={ct('ofCal', 256, 356, (g) => { g.fillStyle = '#F2ECDC'; g.fillRect(0, 0, 256, 356); g.fillStyle = '#B82A22'; g.fillRect(0, 0, 256, 70); g.fillStyle = '#FFF'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center'; g.fillText('APRIL', 128, 46); g.fillStyle = '#2A2A2A'; g.font = '18px Georgia, serif'; g.fillText('1943', 128, 98); g.font = '16px Georgia, serif'; for (let d = 1; d <= 30; d++) { const c = (d + 3) % 7, rw = Math.floor((d + 3) / 7); g.fillText(String(d), 30 + c * 33, 140 + rw * 40); } g.strokeStyle = '#C8282E'; g.lineWidth = 3; g.beginPath(); g.arc(30 + ((19 + 3) % 7) * 33, 134 + Math.floor((19 + 3) / 7) * 40, 15, 0, 7); g.stroke(); })} roughness={0.8} /></mesh>
        <group position={[1.4, 2.4, 0.03]}><mesh><circleGeometry args={[0.15, 28]} /><meshStandardMaterial color="#F2ECDC" roughness={0.4} /></mesh><mesh position={[0, 0, -0.01]} material={wood}><cylinderGeometry args={[0.17, 0.17, 0.04, 28]} /></mesh><mesh position={[0, 0.04, 0.006]} rotation={[0, 0, -2.1]}><boxGeometry args={[0.012, 0.09, 0.004]} /><meshStandardMaterial color="#1A1A1A" /></mesh><mesh position={[0, 0.03, 0.007]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.014, 0.06, 0.004]} /><meshStandardMaterial color="#1A1A1A" /></mesh></group>
        <Box p={[1.35, 1.75, 0.01]} s={[0.7, 0.5, 0.03]} m={tm('ofCork', null, { color: '#A8804A', rough: 0.95, bump: 2 })} />
        {[[1.15, 1.85, 0.1], [1.4, 1.7, -0.1], [1.58, 1.88, 0.06]].map(([x, y, a], i) => <mesh key={i} position={[x, y, 0.03]} rotation={[0, 0, a]}><planeGeometry args={[0.15, 0.11]} /><meshStandardMaterial color={['#F2ECDC', '#E8E0C8', '#F4F0E8'][i]} roughness={0.8} /></mesh>)}
      </group>
      {/* the window on the left wall, blackout blind half down, taped panes */}
      <group position={[O[0] + W0 + 0.02, 1.85, O[2] - 0.4]} rotation={[0, PI / 2, 0]}>
        <mesh position={[0, 0, -0.01]}><planeGeometry args={[1.0, 1.5]} /><meshStandardMaterial color="#8A98B8" emissive="#9AA8C8" emissiveIntensity={0.9} /></mesh>
        <Box p={[0, 0.45, 0.04]} s={[1.08, 0.62, 0.02]} m={tm('ofBlind', null, { color: '#1E1E24', rough: 0.9 })} />
        {[[-0.25, 0], [0.25, 0]].map(([x], i) => <Box key={i} p={[x, -0.25, 0.02]} s={[0.02, 0.9, 0.02]} m={tm('ofSash', null, { color: '#E8E4DA', rough: 0.5 })} />)}
        <Box p={[0, -0.76, 0.06]} s={[1.2, 0.06, 0.16]} m={tm('ofSash', null, { color: '#E8E4DA', rough: 0.5 })} />
      </group>
      {/* filing cabinets, a bookcase, a safe */}
      {[-1.9, -1.4].map((x, i) => <group key={'fc' + i} position={[O[0] + x, 0, O[2] + Z0 + 0.35]}><Box p={[0, 0.66, 0]} s={[0.46, 1.32, 0.6]} m={steel} />{[0.3, 0.62, 0.94, 1.22].map((y, k) => <Box key={k} p={[0, y, 0.305]} s={[0.12, 0.02, 0.01]} m={brassM()} />)}</group>)}
      <group position={[O[0] + W1 - 0.22, 0, O[2] - 0.1]}><Box p={[0, 1.0, 0]} s={[0.4, 2.0, 1.1]} m={wood} />{[0.35, 0.8, 1.25, 1.7].map((y, k) => <group key={k}>{Array.from({ length: 12 }, (_, j) => <mesh key={j} position={[-0.06, y + 0.14, -0.46 + j * 0.08]} castShadow material={tm('ofBook' + ((k + j) % 5), null, { color: ['#5A1E1A', '#1E2A4A', '#2A4A2A', '#6A4A2A', '#3A3A3A'][(k + j) % 5], rough: 0.7 })}><boxGeometry args={[0.28, 0.26 + rnd(k * 7 + j) * 0.06, 0.065]} /></mesh>)}</group>)}</group>
      <Box p={[O[0] + W1 - 0.35, 0.45, O[2] + 1.4]} s={[0.6, 0.9, 0.6]} m={tm('ofSafe', null, { color: '#2A3A30', rough: 0.3, metal: 0.6 })} />
      <Frame p={[O[0] + W1 - 0.04, 2.25, O[2] + 1.3]} w={0.5} h={0.66} tex={portraitTex(7)} yaw={-PI / 2} />
      {/* the coat stand with the uniform on its hanger and the cap on the hook */}
      <group position={STAND}>
        <Cyl p={[0, 0.9, 0]} r0={0.025} r1={0.02} h={1.8} m={wood} />
        {[0, 2.1, 4.2].map((a, i) => <Box key={i} p={[Math.sin(a) * 0.16, 0.03, Math.cos(a) * 0.16]} s={[0.05, 0.04, 0.34]} r={[0, a, 0]} m={wood} />)}
        {[0.6, 2.2, 3.8, 5.3].map((a, i) => <mesh key={'h' + i} position={[Math.sin(a) * 0.08, 1.72, Math.cos(a) * 0.08]} rotation={[0.6 * Math.cos(a), 0, -0.6 * Math.sin(a)]} material={tm('ofHook', null, { color: '#6A5030', rough: 0.55, metal: 0.5 })}><cylinderGeometry args={[0.008, 0.008, 0.16, 6]} /></mesh>)}
        <mesh position={[-0.02, 1.32, 0.12]} rotation={[0, -0.35, 0]}><planeGeometry args={[0.62, 0.93]} /><meshStandardMaterial map={uniformTex()} transparent alphaTest={0.4} roughness={0.85} side={THREE.DoubleSide} /></mesh>
        <group position={[0.02, 1.86, 0.04]} rotation={[0.1, 0.3, 0.05]}>
          <Cyl p={[0, 0.02, 0]} r0={0.1} r1={0.13} h={0.07} m={tm('ofCap', null, { color: '#1E2238', rough: 0.85 })} />
          <Cyl p={[0, -0.01, 0]} r0={0.1} h={0.03} m={tm('ofCapBand', null, { color: '#1A1A1A', rough: 0.5 })} />
          <mesh position={[0, -0.015, 0.1]} rotation={[0.4, 0, 0]} material={tm('ofPeak', null, { color: '#0E0E10', rough: 0.15 })}><cylinderGeometry args={[0.08, 0.08, 0.008, 18, 1, false, -PI / 2, PI]} /></mesh>
          <mesh position={[0, 0.01, 0.105]} material={goldM()}><sphereGeometry args={[0.016, 10, 8]} /></mesh>
        </group>
      </group>
      {/* the desk: a pedestal desk with a leather top, drawers, the green lamp, a blotter, an inkstand, the telephone, a pipe rack */}
      <group position={ODESK}>
        <Box p={[0, DESK_Y - 0.02, 0]} s={[1.5, 0.04, 0.8]} m={wood} />
        <Box p={[0, DESK_Y - 0.0012, 0]} s={[1.36, 0.004, 0.68]} m={deskTop} />
        {[-0.55, 0.55].map((x, i) => <group key={'pd' + i}><Box p={[x, (DESK_Y - 0.04) / 2, 0]} s={[0.4, DESK_Y - 0.04, 0.74]} m={wood} />{[0.15, 0.36, 0.56].map((y, k) => <group key={k}><Box p={[x, y, 0.372]} s={[0.36, 0.17, 0.01]} m={tm('ofDrawer', walnutTex(), { rough: 0.35, color: '#B88060' })} /><Box p={[x, y, 0.382]} s={[0.08, 0.015, 0.012]} m={brassM()} /></group>)}</group>)}
        <BankersLamp p={[0.5, DESK_Y, -0.3]} cam={cam} yaw={0.2} />
        <group position={[-0.5, DESK_Y, -0.28]}><Box p={[0, 0.015, 0]} s={[0.24, 0.03, 0.12]} m={wood} />{[-0.06, 0.06].map((x, i) => <group key={i}><Cyl p={[x, 0.05, 0]} r0={0.025} h={0.04} m={tm('ofInkGlass', null, { color: '#2E3050', rough: 0.22, metal: 0.2 })} /><Cyl p={[x, 0.075, 0]} r0={0.018} h={0.012} m={brassM()} /></group>)}</group>
        <group position={[-0.62, DESK_Y, 0.05]}><Box p={[0, 0.035, 0]} s={[0.15, 0.07, 0.19]} m={tm('ofPhone', null, { color: '#141414', rough: 0.2 })} /><Cyl p={[0, 0.1, 0]} r0={0.022} h={0.19} m={tm('ofPhone', null, { color: '#141414', rough: 0.2 })} rot={[PI / 2, 0, 0]} /></group>
        <Box p={[0.62, DESK_Y + 0.015, -0.05]} s={[0.12, 0.03, 0.24]} m={tm('ofTray', null, { color: '#3A2A1E', rough: 0.4 })} />
      </group>
      {/* the life on the desk */}
      <Paper p={P_ID} w={0.105} h={0.074} tex={idTex(t > T.name + 0.01 || n > 8)} k={'id' + (t > T.name + 0.01 || n > 8)} yaw={0.12} />
      {n === 8 && <><StampTool p={[P_ID[0] + 0.0, DESK_Y + 0.003 + sy, P_ID[2] + 0.0]} /><Hand3 p={[P_ID[0] + 0.012, DESK_Y + 0.15 + sy, P_ID[2] + 0.01]} dir={[0.5, 0.45, 0.6]} len={0.55} sleeve="#1E2238" rings={2} /></>}
      <Paper p={add(P_LOVE, [-0.03, 0, 0.0])} w={0.11} h={0.146} tex={loveTex(0)} k="love0" yaw={-0.22} />
      <Paper p={add(P_LOVE, [0.035, 0, -0.012])} w={0.11} h={0.146} tex={loveTex(1)} k="love1" yaw={0.15} lift={0.0025} />
      <Paper p={add(P_LOVE, [0.005, 0, 0.035])} w={0.068} h={0.087} tex={photoTex()} k="photo" yaw={-0.08} lift={0.0035} />
      <Paper p={add(P_TIX, [-0.02, 0, 0])} w={0.04} h={0.07} tex={ticketTex(0)} k="tix0" yaw={0.3} />
      <Paper p={add(P_TIX, [0.025, 0, 0.01])} w={0.04} h={0.07} tex={ticketTex(1)} k="tix1" yaw={-0.2} lift={0.0025} />
      <Paper p={P_BANK} w={0.15} h={0.212} tex={bankTex()} k="bank" yaw={0.1} />
      {showLetter && <Paper p={P_LETTER} w={0.15} h={0.212} tex={letterTex()} k="letter" yaw={-0.06} lift={0.003} />}
      {showSealed && <Paper p={P_LETTER} w={0.16} h={0.112} tex={sealedEnvTex(false)} k="sealed" yaw={-0.06} lift={0.003} />}
      {showSealed && <mesh position={[P_LETTER[0] + 0.0, DESK_Y + 0.006, P_LETTER[2] - 0.0]} rotation={[-PI / 2, 0, 0]} material={tm('ofWax', null, { color: '#A81E18', rough: 0.25, bump: 0.5 })} castShadow><cylinderGeometry args={[0.014, 0.015, 0.006, 18]} /></mesh>}
      {/* the trench coat's sleeve with the steel cuff, the chain to the case's handle; the case lies open with the envelopes going in */}
      <group position={P_COAT}>
        <mesh position={[-0.14, 0.035, 0]} rotation={[0, 0, PI / 2]} material={tm('ofTrench', ct('ofTrenchT', 256, 256, (g, r) => { g.fillStyle = '#8A8670'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i += 3) { g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(0, i, 256, 1); } for (let i = 0; i < 1600; i++) { g.globalAlpha = 0.08; g.fillStyle = r() < 0.5 ? '#000' : '#fff'; g.fillRect(r() * 256, r() * 256, 2, 1); } g.globalAlpha = 1; }), { rough: 0.9, bump: 1 })} castShadow receiveShadow><cylinderGeometry args={[0.045, 0.052, 0.3, 18]} /></mesh>
        <Box p={[0.0, 0.06, 0]} s={[0.03, 0.012, 0.1]} m={tm('ofTrenchStrap', null, { color: '#7A7660', rough: 0.9 })} />
        <mesh position={[0.012, 0.04, 0]} rotation={[0, PI / 2, 0]} material={tm('cuffSteel', null, { color: '#9A9EA8', rough: 0.3, metal: 0.45 })} castShadow><torusGeometry args={[0.05, 0.006, 8, 24, PI]} /></mesh>
        <group position={[0.012, 0.04, 0]} rotation={[0, PI / 2, 0]}><group rotation={[0, 0, PI - (1 - cuffClose(t)) * 1.6]}><mesh material={tm('cuffSteel', null, { color: '#9A9EA8', rough: 0.3, metal: 0.45 })} castShadow><torusGeometry args={[0.05, 0.006, 8, 24, PI]} /></mesh></group></group>
      </group>
      <Chain a={[P_COAT[0] + 0.015, DESK_Y + 0.012, P_COAT[2] + 0.02]} b={[P_CASE[0] - 0.02, DESK_Y + 0.05, P_CASE[2] - 0.2]} sag={0.0} link={0.022} />
      <Briefcase p={[P_CASE[0], DESK_Y + 0.05, P_CASE[2]]} r={[-PI / 2, 0, PI / 2 * 0 + 0.1]} open={n === 12 ? 1 : 0} />
      {n === 12 && [0, 1].map((k) => { const u = envIn(t, k); return <Paper key={'env' + k} p={[P_CASE[0] + lerp(-0.25, -0.02, u) + k * 0.02, DESK_Y + 0.1 + 0.006 * k + lerp(0.04, 0, u), P_CASE[2] + lerp(0.18, 0.0, u)]} w={0.2} h={0.14} tex={secretEnvTex(k)} k={'senv' + k} yaw={0.1 + k * 0.08} lift={0} />; })}
      {/* the magnifier over the flap (S19), and the planner's pipe smoking in its rack */}
      {n === 19 && (() => { const m = magAt(t); return <group><group position={m}><mesh material={brassM()} castShadow rotation={[PI / 2, 0, 0]}><torusGeometry args={[0.05, 0.005, 8, 32]} /></mesh><mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.002, 0]}><circleGeometry args={[0.049, 32]} /><meshStandardMaterial map={sealedEnvTex(true)} roughness={0.35} emissive="#FFFFFF" emissiveMap={sealedEnvTex(true)} emissiveIntensity={0.25} /></mesh><Cyl p={[0.09, 0.0, 0.04]} r0={0.009} h={0.09} m={tm('ofMagHandle', null, { color: '#2A1A10', rough: 0.4 })} rot={[0, 0, PI / 2 - 0.1]} /></group><Hand3 p={[m[0] + 0.142, m[1] + 0.008, m[2] + 0.045]} dir={[0.7, 0.35, 0.45]} len={0.5} sleeve="#1E2238" rings={2} r={0.026} /></group>; })()}
      {planner && n === 11 && <Thread p={add(handWorld(planner, cam, 'R', 0.05), [0.03, 0.1, 0])} t={t} cam={cam} s={0.05} />}
    </group>
  );
};

// ---------------------------------------------------------------- the telegram desk (S23)
export const deskFx = (): Fx[] => [
  { pos: [DESK[0] + 0.35, DESK_Y + 0.42, DESK[2] - 0.32], col: '#FFD8A0', i: 2.0, rim: 1.6, shadow: true },
  { pos: [DESK[0] - 1.2, 2.2, DESK[2] + 0.8], col: '#A8B4E0', i: 2.0 },
];
const TelegramDesk: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const D = DESK;
  const wood = tm('ofWood', walnutTex(), { rough: 0.35, bump: 0.4, color: '#A87050' });
  const top = tm('dkTop', ct('dkLeather', 512, 512, (g, r) => { g.fillStyle = '#7A1E1A'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 6000; i++) { g.globalAlpha = 0.07; g.fillStyle = r() < 0.5 ? '#000' : '#fff'; g.beginPath(); g.arc(r() * 512, r() * 512, 1, 0, 7); g.fill(); } g.globalAlpha = 1; g.strokeStyle = '#D8B060'; g.lineWidth = 4; g.strokeRect(20, 20, 472, 472); g.lineWidth = 2; g.strokeRect(32, 32, 448, 448); for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(32 + (i * 448) / 40, 32, 4, 0, PI); g.stroke(); } }), { rough: 0.5, bump: 0.5 });
  const glass = tm('dkGlass', null, { color: '#E8F0F4', rough: 0.05, transparent: true, opacity: 0.4, metal: 0.1 });
  return (
    <group>
      <mesh position={[D[0], 0, D[2]]} rotation={[-PI / 2, 0, 0]} material={tm('dkCarpet', null, { color: '#3A2420', rough: 0.95 })}><planeGeometry args={[6, 6]} /></mesh>
      <Box p={[D[0], DESK_Y - 0.025, D[2]]} s={[1.7, 0.05, 0.95]} m={wood} />
      <Box p={[D[0], DESK_Y - 0.0012, D[2]]} s={[1.55, 0.004, 0.8]} m={top} />
      <Paper p={[D[0], DESK_Y, D[2]]} w={0.24} h={0.173} tex={telegramTex()} k="telegram" yaw={0.04} lift={0.004} />
      {/* the cigar on a heavy glass ashtray, smoking; a fountain pen; a tumbler with a finger of whisky; spectacles; a red despatch box */}
      <group position={[D[0] + 0.2, DESK_Y, D[2] - 0.08]}>
        <Cyl p={[0, 0.015, 0]} r0={0.075} r1={0.07} h={0.03} m={glass} />
        <mesh position={[0.02, 0.038, 0]} rotation={[0, 0.3, PI / 2 - 0.05]} material={tm('dkCigar', null, { color: '#5A3A20', rough: 0.85, bump: 1.2 })} castShadow><cylinderGeometry args={[0.009, 0.01, 0.15, 12]} /></mesh>
        <mesh position={[0.09, 0.042, -0.03]} material={tm('dkEmber', null, { color: '#FF7A30', emissive: '#FF5A10', emi: 3 })}><sphereGeometry args={[0.009, 10, 8]} /></mesh>
        <Box p={[0.06, 0.04, -0.018]} s={[0.012, 0.006, 0.012]} m={tm('dkBand', null, { color: '#C8A050', rough: 0.3, metal: 0.6 })} />
        <Smoke p={[0.09, 0.05, -0.03]} t={t} cam={cam} n={9} s={0.06} rise={0.22} col="#E0DCE8" o={0.4} wind={0.04} />
      </group>
      <Cyl p={[D[0] - 0.18, DESK_Y + 0.006, D[2] + 0.12]} r0={0.007} h={0.14} m={tm('dkPen', null, { color: '#1A1A1A', rough: 0.15 })} rot={[PI / 2, 0.5, PI / 2]} />
      <Cyl p={[D[0] - 0.22, DESK_Y + 0.045, D[2] - 0.15]} r0={0.035} r1={0.03} h={0.09} m={glass} />
      <Cyl p={[D[0] - 0.22, DESK_Y + 0.02, D[2] - 0.15]} r0={0.03} h={0.035} m={tm('dkWhisky', null, { color: '#C8802A', rough: 0.05, transparent: true, opacity: 0.75 })} />
      <group position={[D[0] + 0.05, DESK_Y + 0.006, D[2] + 0.16]} rotation={[0, 0.3, 0]}>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.028, 0, 0]} rotation={[-PI / 2, 0, 0]} material={glass}><circleGeometry args={[0.022, 20]} /></mesh>)}<Box p={[0, 0.002, 0]} s={[0.016, 0.003, 0.003]} m={goldM()} /></group>
      <Box p={[D[0] - 0.5, DESK_Y + 0.07, D[2] - 0.2]} s={[0.42, 0.14, 0.28]} r={[0, 0.1, 0]} m={tm('dkRedBox', null, { color: '#A81E1A', rough: 0.4, bump: 0.6 })} />
      <BankersLamp p={[D[0] + 0.45, DESK_Y, D[2] - 0.3]} cam={cam} yaw={-0.3} />
    </group>
  );
};

// ---------------------------------------------------------------- the Spanish naval office in Huelva (S17)
const azulejoTex = () => ct('azulejo', 512, 512, (g) => {
  g.fillStyle = '#F4F0E4'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) {
    g.fillStyle = '#2A4A9A'; g.beginPath(); g.arc(x + 64, y + 64, 40, 0, 7); g.fill(); g.fillStyle = '#F4F0E4'; g.beginPath(); g.arc(x + 64, y + 64, 26, 0, 7); g.fill();
    g.fillStyle = '#E8B030'; g.beginPath(); g.arc(x + 64, y + 64, 12, 0, 7); g.fill();
    for (const [cx, cy] of [[x, y], [x + 128, y], [x, y + 128], [x + 128, y + 128]]) { g.fillStyle = '#2A4A9A'; g.beginPath(); g.arc(cx, cy, 22, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(120,110,90,0.5)'; g.lineWidth = 3; g.strokeRect(x, y, 128, 128);
  }
});
export const spainFx = (): Fx[] => [
  { dir: [-0.55, 0.45, -0.7], at: [SPOFF[0], 0.8, SPOFF[2]], box: 3, col: '#FFE8C0', i: 2.8, cardI: 2.6, rim: 2.2, shadow: true, cardCol: '#FFF0D8' },
  { pos: [SPOFF[0] + 0.6, 2.6, SPOFF[2] + 1.8], col: '#FFE0C0', i: 4, rim: 1 },
  { pos: [SPOFF[0] - 1.6, 1.4, SPOFF[2] + 2.4], col: '#A8B8E8', i: 2 },
];
const SpanishOffice: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const S = SPOFF;
  const lime = tm('spLime', plasterTex('#F2EEE4'), { rough: 0.95, bump: 0.6, rep: [2, 1] });
  const tile = tm('spTile', ct('spTerracotta', 512, 512, (g, r) => { g.fillStyle = '#A85A3A'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) { g.fillStyle = `rgba(${150 + r() * 40},${70 + r() * 20},${40 + r() * 20},0.6)`; g.fillRect(x + 2, y + 2, 60, 60); } g.strokeStyle = '#7A3A22'; g.lineWidth = 3; for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } }), { rough: 0.6, bump: 1, rep: [4, 4] });
  const azul = tm('spAzul', azulejoTex(), { rough: 0.2, bump: 0.3, rep: [8, 1] });
  const wood = tm('spWood', walnutTex(), { rough: 0.4, bump: 0.4, color: '#8A5A3A' });
  const shutter = tm('spShutter', ct('spShutterT', 256, 512, (g) => { g.fillStyle = '#3A6A4A'; g.fillRect(0, 0, 256, 512); for (let y = 0; y < 512; y += 18) { g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(0, y, 256, 5); g.fillStyle = 'rgba(255,240,200,0.9)'; g.fillRect(14, y + 7, 228, 3); } }), { rough: 0.6, emissive: '#FFE8C0', emi: 0.9, emiMap: true });
  const W0 = -2.6, W1 = 2.6, Z0 = -2.4, Z1 = 4.2, H = 3.6;
  const cx = caseX17(t);
  const fan = t * 4.2;
  return (
    <group>
      <mesh position={[S[0], 0, S[2] + (Z0 + Z1) / 2]} rotation={[-PI / 2, 0, 0]} material={tile} receiveShadow><planeGeometry args={[W1 - W0, Z1 - Z0]} /></mesh>
      <mesh position={[S[0], H, S[2] + (Z0 + Z1) / 2]} rotation={[PI / 2, 0, 0]} material={lime}><planeGeometry args={[W1 - W0, Z1 - Z0]} /></mesh>
      {[[W0, PI / 2], [W1, -PI / 2]].map(([x, r], i) => <group key={'sw' + i}><mesh position={[S[0] + x, H / 2, S[2] + (Z0 + Z1) / 2]} rotation={[0, r, 0]} material={lime}><planeGeometry args={[Z1 - Z0, H]} /></mesh><mesh position={[S[0] + x + (i ? -0.005 : 0.005), 0.55, S[2] + (Z0 + Z1) / 2]} rotation={[0, r, 0]} material={azul}><planeGeometry args={[Z1 - Z0, 1.1]} /></mesh></group>)}
      <mesh position={[S[0], H / 2, S[2] + Z0]} material={lime}><planeGeometry args={[W1 - W0, H]} /></mesh>
      <mesh position={[S[0], 0.55, S[2] + Z0 + 0.005]} material={azul}><planeGeometry args={[W1 - W0, 1.1]} /></mesh>
      {/* the tall window behind the desk, its louvred shutters almost closed: bars of hard sun on the wall and floor */}
      <group position={[S[0] + 0.9, 1.95, S[2] + Z0 + 0.03]}>
        {[-0.32, 0.32].map((x, i) => <mesh key={i} position={[x, 0, 0]} material={shutter}><planeGeometry args={[0.6, 1.9]} /></mesh>)}
        <Box p={[0, 0, -0.02]} s={[1.4, 2.1, 0.04]} m={tm('spFrame', null, { color: '#E8E2D4', rough: 0.6 })} />
        <Beam from={[0, 0.3, 0.05]} to={[-1.6, -1.95, 2.3]} w={1.0} col="#FFE8C0" o={0.09} />
      </group>
      {Array.from({ length: 9 }, (_, i) => <mesh key={'bar' + i} position={[S[0] + 0.2 - i * 0.05, 0.003, S[2] - 0.6 + i * 0.16]} rotation={[-PI / 2, 0, 0.6]}><planeGeometry args={[1.0, 0.045]} /><meshBasicMaterial color="#FFE0B0" transparent opacity={0.32} depthWrite={false} toneMapped={false} /></mesh>)}
      {/* the ceiling fan turning slowly */}
      <group position={[S[0], H - 0.5, S[2] + 0.6]}>
        <Cyl p={[0, 0.25, 0]} r0={0.015} h={0.5} m={brassM()} /><Cyl p={[0, 0, 0]} r0={0.09} r1={0.12} h={0.14} m={brassM()} />
        {[0, 1, 2, 3].map((k) => <Box key={k} p={[Math.sin(fan + (k * PI) / 2) * 0.42, -0.02, Math.cos(fan + (k * PI) / 2) * 0.42]} s={[0.12, 0.012, 0.66]} r={[0.08, fan + (k * PI) / 2, 0]} m={wood} />)}
      </group>
      {/* the desk, the case sliding across it, papers, a stamp, an inkwell, a telephone, a lamp; a crucifix and a seascape on the wall */}
      <group position={SPDESK}>
        <Box p={[0, SP_Y - 0.025, 0]} s={[1.0, 0.05, 0.7]} m={wood} />
        {[[-0.45, -0.3], [0.45, -0.3], [-0.45, 0.3], [0.45, 0.3]].map(([x, z], i) => <Cyl key={i} p={[x, (SP_Y - 0.05) / 2, z]} r0={0.03} r1={0.025} h={SP_Y - 0.05} m={wood} />)}
        <Box p={[0, SP_Y - 0.1, -0.2]} s={[0.9, 0.12, 0.3]} m={wood} />
        <Paper p={[-0.32, SP_Y, 0.18]} w={0.21} h={0.297} tex={ct('spForm', 256, 362, (g, r) => { g.fillStyle = '#F2ECDC'; g.fillRect(0, 0, 256, 362); g.fillStyle = '#2A2A30'; g.font = 'bold 16px Georgia, serif'; g.fillText('COMANDANCIA DE MARINA', 20, 36); g.font = '13px Georgia, serif'; g.fillText('HUELVA', 100, 56); typed(g, r, 20, 90, 220, 10, 18, 11); })} k="spForm" yaw={0.2} />
        <Cyl p={[0.38, SP_Y + 0.025, -0.18]} r0={0.03} h={0.05} m={tm('spInk', null, { color: '#1E1E30', rough: 0.22 })} />
        <BankersLamp p={[0.3, SP_Y, -0.25]} cam={[cam[0] - SPDESK[0], cam[1], cam[2] - SPDESK[2]]} yaw={-0.4} on={0.4} />
      </group>
      <Briefcase p={[cx, SP_Y + 0.05, SPDESK[2] + 0.05]} r={[-PI / 2, 0, 0.05]} />
      <mesh position={[S[0] - 1.2, 2.3, S[2] + Z0 + 0.02]} material={wood}><boxGeometry args={[0.04, 0.5, 0.03]} /></mesh>
      <mesh position={[S[0] - 1.2, 2.42, S[2] + Z0 + 0.02]} material={wood}><boxGeometry args={[0.26, 0.04, 0.03]} /></mesh>
      <Frame p={[S[0] - 1.9, 2.1, S[2] + Z0 + 0.04]} w={0.7} h={0.5} tex={ct('spSea', 384, 274, (g) => { const gr = g.createLinearGradient(0, 0, 0, 274); gr.addColorStop(0, '#E8D8B0'); gr.addColorStop(0.5, '#C8A880'); gr.addColorStop(0.52, '#4A6A8A'); gr.addColorStop(1, '#2A4A6A'); g.fillStyle = gr; g.fillRect(0, 0, 384, 274); g.fillStyle = '#F2ECDC'; g.beginPath(); g.moveTo(170, 140); g.lineTo(200, 60); g.lineTo(230, 140); g.fill(); g.fillStyle = '#3A2A1A'; g.fillRect(160, 140, 80, 10); })} />
      {/* a filing cabinet, a coat stand with a white cap, a bench along the wall */}
      <Box p={[S[0] + W1 - 0.3, 0.66, S[2] - 1.2]} s={[0.5, 1.32, 0.6]} m={tm('spCab', null, { color: '#5A5A50', rough: 0.45, metal: 0.4 })} />
      <group position={[S[0] - W1 + 0.35, 0, S[2] - 1.6]}><Cyl p={[0, 0.9, 0]} r0={0.02} h={1.8} m={wood} /><Cyl p={[0.0, 1.82, 0.0]} r0={0.11} r1={0.12} h={0.06} m={tm('spCap', null, { color: '#F4F2EC', rough: 0.7 })} /></group>
      <Box p={[S[0] - W1 + 0.25, 0.42, S[2] + 1.6]} s={[0.4, 0.06, 1.6]} m={wood} />
      <Glow p={[S[0] + 0.9, 1.95, S[2] + Z0 + 0.1]} s={1.8} col="#FFE8C0" o={0.35} cam={cam} />
    </group>
  );
};

// ---------------------------------------------------------------- the German agent's dark room (S20)
const flashAt = (t: number) => { const d = t - (T.read2 + 0.05); return d < 0 || d > 0.35 ? 0 : d < 0.04 ? 1 : Math.exp(-(d - 0.04) * 14); };
export const darkFx = (t: number): Fx[] => [
  { pos: [DARK[0] - 0.55, 1.75, DARK[2] - 1.3], col: '#FF3A2A', i: 2.6, cardI: 2.8, rim: 2.2, shadow: true, cardCol: '#FF8A7A' },
  { pos: [DARK[0] + 0.38, BENCH_Y + 0.55, DARK[2] - 0.35], col: '#F4F4FF', i: 0.01 + 14 * flashAt(t), cardI: 0.01 + 6 * flashAt(t), rim: 2 * flashAt(t) },
  { pos: [DARK[0] + 1.4, 2.0, DARK[2] + 1.4], col: '#5A3A7A', i: 1.2 },
];
const DarkRoom: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t, cam, actors }) => {
  const D = DARK;
  const wall = tm('dkWall', plasterTex('#3A3438'), { rough: 0.95, bump: 0.5, rep: [2, 1] });
  const bench = tm('dkBench', walnutTex(), { rough: 0.6, bump: 0.5, color: '#6A5040' });
  const tray = tm('dkTray', null, { color: '#E8E4DC', rough: 0.2 });
  const agent = actors.find((a) => a.id.startsWith('ag'));
  const fl = flashAt(t);
  const L = agent ? handWorld(agent, cam, 'L', 0.06) : null;
  const holding = t < T.read2 - 0.05;
  const pressed = t > T.sealed2 - 0.1;
  return (
    <group>
      <mesh position={[D[0], 0, D[2]]} rotation={[-PI / 2, 0, 0]} material={tm('dkFloor', stoneTex('dkfloor', '#4A4440'), { rough: 0.8, bump: 1, rep: [2, 2] })} receiveShadow><planeGeometry args={[5, 5]} /></mesh>
      <mesh position={[D[0], 1.5, D[2] - 1.6]} material={wall}><planeGeometry args={[5, 3]} /></mesh>
      {[-1.8, 1.8].map((x, i) => <mesh key={i} position={[D[0] + x, 1.5, D[2]]} rotation={[0, i ? -PI / 2 : PI / 2, 0]} material={wall}><planeGeometry args={[5, 3]} /></mesh>)}
      <mesh position={[D[0], 3.0, D[2]]} rotation={[PI / 2, 0, 0]} material={wall}><planeGeometry args={[5, 5]} /></mesh>
      {/* the safelight: a box lamp with ruby glass on the wall */}
      <group position={[D[0] - 0.55, 1.75, D[2] - 1.55]}>
        <Box p={[0, 0, 0.06]} s={[0.26, 0.2, 0.12]} m={tm('dkLampBox', null, { color: '#1A1A1A', rough: 0.4, metal: 0.4 })} />
        <mesh position={[0, 0, 0.125]}><planeGeometry args={[0.2, 0.14]} /><meshStandardMaterial color="#FF2A1A" emissive="#FF2A1A" emissiveIntensity={5} /></mesh>
        <Glow p={[0, 0, 0.16]} s={0.9} col="#FF3A2A" o={0.6} cam={[cam[0] - (D[0] - 0.55), cam[1] - 1.75, cam[2] - (D[2] - 1.55)]} />
      </group>
      {/* the bench: trays of developer, stop and fix, bottles, a timer, the kettle on its spirit stove, the copy stand */}
      <Box p={[D[0], BENCH_Y - 0.03, D[2] - 0.35]} s={[1.8, 0.06, 0.62]} m={bench} />
      {[[-0.8, -0.6], [0.8, -0.6], [-0.8, -0.1], [0.8, -0.1]].map(([x, z], i) => <Box key={i} p={[D[0] + x, (BENCH_Y - 0.06) / 2, D[2] + z]} s={[0.05, BENCH_Y - 0.06, 0.05]} m={bench} />)}
      {[-0.55, -0.15].map((x, i) => <group key={'tr' + i} position={[D[0] + x + 0.2, BENCH_Y, D[2] - 0.2]}><Box p={[0, 0.02, 0]} s={[0.28, 0.04, 0.2]} m={tray} /><mesh position={[0, 0.035, 0]} rotation={[-PI / 2, 0, 0]}><planeGeometry args={[0.25, 0.17]} /><meshStandardMaterial color="#8A6A5A" roughness={0.05} metalness={0.2} /></mesh></group>)}
      {[[-0.75, -0.55, '#5A3A1A'], [-0.66, -0.58, '#2A2A3A'], [-0.58, -0.54, '#6A5A2A']].map(([x, z, c], i) => <Cyl key={'bt' + i} p={[D[0] + (x as number), BENCH_Y + 0.11, D[2] + (z as number)]} r0={0.035} r1={0.03} h={0.22} m={tm('dkBottle' + i, null, { color: c as string, rough: 0.1, transparent: true, opacity: 0.85 })} />)}
      <group position={[D[0] - 0.6, BENCH_Y, D[2] - 0.35]}>
        <Cyl p={[0, 0.04, 0]} r0={0.06} h={0.08} m={tm('dkStove', null, { color: '#3A3A3A', rough: 0.4, metal: 0.6 })} />
        <mesh position={[0, 0.09, 0]} material={tm('dkFlame', null, { color: '#6A8AFF', emissive: '#4A6AFF', emi: 3, transparent: true, opacity: 0.8 })}><coneGeometry args={[0.02, 0.05, 10]} /></mesh>
        <mesh position={[0, 0.2, 0]} material={tm('dkKettle', null, { color: '#B8BCC0', rough: 0.25, metal: 0.85 })} castShadow><sphereGeometry args={[0.09, 18, 14]} /></mesh>
        <mesh position={[0.1, 0.24, 0]} rotation={[0, 0, -0.9]} material={tm('dkKettle', null, { color: '#B8BCC0', rough: 0.25, metal: 0.85 })}><cylinderGeometry args={[0.008, 0.016, 0.1, 10]} /></mesh>
        <Smoke p={[0.15, 0.28, 0]} t={t} cam={cam} n={10} s={0.08} rise={0.3} col="#FFD8D0" o={0.45} wind={0.08} />
      </group>
      {/* the copy stand: a column, a camera pointing down at the opened letter, a flash reflector that pops on "read" */}
      <group position={[D[0] + 0.38, BENCH_Y, D[2] - 0.38]}>
        <Box p={[0, 0.01, 0]} s={[0.36, 0.02, 0.3]} m={tm('dkBase', null, { color: '#2A2A2A', rough: 0.5 })} />
        <Cyl p={[-0.15, 0.3, -0.1]} r0={0.012} h={0.6} m={tm('dkChrome', null, { color: '#C8CCD4', rough: 0.15, metal: 0.95 })} />
        <Box p={[-0.04, 0.48, -0.05]} s={[0.12, 0.06, 0.08]} m={tm('dkCam', null, { color: '#1A1A1A', rough: 0.35, metal: 0.3 })} />
        <Cyl p={[-0.04, 0.43, -0.05]} r0={0.022} h={0.05} m={tm('dkChrome', null, { color: '#C8CCD4', rough: 0.15, metal: 0.95 })} />
        <mesh position={[0.1, 0.56, -0.08]} rotation={[0.9, 0, -0.5]} material={tm('dkReflector', null, { color: '#E8E8F0', rough: 0.15, metal: 0.9, side: THREE.DoubleSide })}><coneGeometry args={[0.08, 0.05, 20, 1, true]} /></mesh>
        <mesh position={[0.1, 0.55, -0.08]} material={tm('dkBulbF', null, { color: '#FFFFFF', emissive: '#FFFFFF', emi: 0.2 + 30 * fl })}><sphereGeometry args={[0.02, 10, 8]} /></mesh>
        {fl > 0.02 && <Glow p={[0.1, 0.55, -0.06]} s={1.6 * fl + 0.2} col="#FFFFFF" o={0.9 * fl} cam={[cam[0] - D[0] - 0.38, cam[1] - BENCH_Y, cam[2] - D[2] + 0.38]} />}
        {!holding && <Paper p={[-0.04, 0.02, 0.0]} w={0.15} h={0.212} tex={letterTex()} k="dkLetter" yaw={0.05} />}
      </group>
      {/* the envelope: held up in the steam, then lying open beside the stand, then pressed shut under his hands */}
      {holding && L && <Paper p={[L[0] + 0.04, L[1] + 0.04, L[2]]} w={0.16} h={0.112} tex={sealedEnvTex(false)} k="dkEnv" yaw={0.2} bend={1.2} lift={0} />}
      {!holding && <Paper p={[D[0] - 0.05, BENCH_Y, D[2] - 0.3]} w={0.16} h={0.112} tex={sealedEnvTex(false)} k="dkEnvB" yaw={-0.1} bend={pressed ? 0 : 0.0} />}
      {!holding && !pressed && <mesh position={[D[0] - 0.05, BENCH_Y + 0.04, D[2] - 0.35]} rotation={[-0.9, -0.1, 0]} material={paperM('dkFlap', sealedEnvTex(false))}><planeGeometry args={[0.16, 0.07]} /></mesh>}
      {/* prints drying on a line with pegs */}
      <mesh position={[D[0], 2.15, D[2] - 1.2]} rotation={[0, 0, PI / 2]} material={tm('dkLine', null, { color: '#2A2A2A', rough: 0.6 })}><cylinderGeometry args={[0.003, 0.003, 2.6, 6]} /></mesh>
      {[-0.9, -0.5, 0.3, 0.7].map((x, i) => <group key={'pr' + i} position={[D[0] + x, 2.03, D[2] - 1.2]}><mesh><planeGeometry args={[0.18, 0.24]} /><meshStandardMaterial color={['#D8D0C8', '#C8C0B8', '#E0D8D0', '#B8B0A8'][i]} roughness={0.5} side={THREE.DoubleSide} /></mesh><Box p={[0, 0.12, 0]} s={[0.015, 0.04, 0.012]} m={tm('dkPeg', null, { color: '#C8A878', rough: 0.7 })} /></group>)}
      <Box p={[D[0] + 0.8, 1.55, D[2] - 1.5]} s={[0.5, 0.06, 0.2]} m={bench} />
      {[0, 1, 2, 3].map((k) => <Cyl key={'sb' + k} p={[D[0] + 0.62 + k * 0.12, 1.66, D[2] - 1.5]} r0={0.03} h={0.16} m={tm('dkJar' + k, null, { color: ['#6A4A2A', '#2A3A2A', '#4A2A2A', '#3A3A4A'][k], rough: 0.15, transparent: true, opacity: 0.85 })} />)}
    </group>
  );
};

export const Office2: React.FC<{ t: number; cam: V3; set: string; actors: Actor[] }> = ({ t, cam, set, actors }) =>
  set === 'office' ? <Office t={t} cam={cam} actors={actors} /> : set === 'desk' ? <TelegramDesk t={t} cam={cam} /> : set === 'spoffice' ? <SpanishOffice t={t} cam={cam} /> : <DarkRoom t={t} cam={cam} actors={actors} />;
export const office2Fx = (t: number, set: string): Fx[] => (set === 'office' ? officeFx(t) : set === 'desk' ? deskFx() : set === 'spoffice' ? spainFx() : darkFx(t));
export const _of = [tileTex, rnd, AGENT20];
