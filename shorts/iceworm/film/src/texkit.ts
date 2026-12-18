// Canvas textures for this film (drawn once, cached). References are logged in PRODUCTION_BRIEF.md.
// server hall: perforated raised-floor tiles, 1U/2U server bezels, cable bundles, painted block walls
// office: oak parquet, painted plaster, the night view, whiteboard, wall calendar, CRT screens, posters, a rag rug
// boardroom: walnut, carpet, gold records, dusk skyline, slides
// city: old-town facades with lit windows, black tin roofs with snow
import * as THREE from 'three';
import { ct } from './tex2';

const speck = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, cols: string[], s0 = 1, s1 = 3, a0 = 0.1, a1 = 0.4) => {
  for (let i = 0; i < n; i++) { g.globalAlpha = a0 + r() * (a1 - a0); g.fillStyle = cols[i % cols.length]; const s = s0 + r() * (s1 - s0); g.fillRect(r() * w, r() * h, s, s * (0.5 + r())); }
  g.globalAlpha = 1;
};
const blot = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, cols: string[], rad: [number, number], a = 0.2) => {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rr = rad[0] + r() * (rad[1] - rad[0]); const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, cols[i % cols.length]); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  g.globalAlpha = 1;
};
const F = (w: string, px: number, fam = 'Inter') => `${w} ${px}px ${fam}, Arial, sans-serif`;

// ---------------------------------------------------------------- server hall
// 600 mm raised-floor tile: grey vinyl top, a 25% perforated grid on the cold-aisle tiles, a dark edge trim
export const floorTileTex = (perf: boolean) => ct('srvTile' + perf, 512, 512, (g, r) => {
  g.fillStyle = '#9A9CA4'; g.fillRect(0, 0, 512, 512);
  blot(g, r, 512, 512, 30, ['rgba(60,60,70,0.4)', 'rgba(230,230,240,0.3)'], [30, 120], 0.25);
  speck(g, r, 512, 512, 6000, ['#6A6C74', '#C8CAD2', '#7E8088'], 1, 2.5, 0.15, 0.4);
  if (perf) { g.fillStyle = '#26262C'; for (let y = 40; y < 480; y += 16) for (let x = 40; x < 480; x += 16) { g.beginPath(); g.arc(x, y, 4.6, 0, 7); g.fill(); } }
  g.strokeStyle = '#3A3A42'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 502);
  g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 2; g.strokeRect(12, 12, 488, 488);
  for (const [x, y] of [[26, 26], [486, 26], [26, 486], [486, 486]]) { g.fillStyle = '#5A5C64'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }   // lift points
}, { repeat: [1, 1] });
// one rack's front: 42 rack units of 1U and 2U servers with drive bays, vents, handles and labels (no LEDs: those are instanced lights)
export const RACK_LAYOUT = (seed: number) => {
  // returns [startU, sizeU, kind] from the bottom; some empty (blanking plates) slots
  const out: [number, number, number][] = []; let u = 1; let k = seed * 7 + 3;
  const rr = () => { k = (k * 16807) % 2147483647; return (k % 1000) / 1000; };
  while (u <= 42) {
    const sz = rr() < 0.55 ? 1 : rr() < 0.8 ? 2 : 4;
    if (u + sz - 1 > 42) break;
    out.push([u, sz, rr() < 0.12 ? -1 : Math.floor(rr() * 4)]); u += sz;
  }
  return out;
};
export const rackFrontTex = (seed: number, raided: boolean) => ct('rackF' + seed + raided, 256, 1024, (g, r) => {
  g.fillStyle = '#121216'; g.fillRect(0, 0, 256, 1024);
  const U = 1024 / 42.5;
  // the rails with their square holes
  for (const x of [0, 236]) { g.fillStyle = '#2A2A30'; g.fillRect(x, 0, 20, 1024); g.fillStyle = '#0A0A0C'; for (let i = 0; i < 128; i++) g.fillRect(x + 6, i * 8 + 2, 8, 4); }
  for (const [u0, sz, kind] of RACK_LAYOUT(seed)) {
    const y = 1024 - (u0 + sz - 1) * U - 8, h = sz * U - 1.5;
    if (raided && r() < 0.35) { g.fillStyle = '#050507'; g.fillRect(20, y, 216, h); g.fillStyle = 'rgba(80,80,90,0.5)'; g.fillRect(24, y + h - 3, 208, 2); continue; }   // a gap: a server pulled out
    if (kind < 0) { g.fillStyle = '#1C1C22'; g.fillRect(20, y, 216, h); g.strokeStyle = 'rgba(255,255,255,0.08)'; g.strokeRect(20.5, y + 0.5, 215, h - 1); continue; }   // blanking plate
    const body = ['#C8CACE', '#2C2E34', '#3A3E46', '#D8D8D4'][kind];
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, body); gr.addColorStop(1, shade(body, 0.8));
    g.fillStyle = gr; g.fillRect(20, y, 216, h);
    g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 1.5; g.strokeRect(20.5, y + 0.5, 215, h - 1);
    // drive bays (hot-swap trays with tiny handles), a vent grille, a label tab, the handles at each end
    const nb = sz >= 2 ? 6 : 4;
    for (let i = 0; i < nb; i++) { const bx = 34 + i * (sz >= 2 ? 22 : 26), bw = sz >= 2 ? 19 : 22; g.fillStyle = kind === 0 || kind === 3 ? '#8A8C92' : '#1A1A1E'; g.fillRect(bx, y + 3, bw, h - 6); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(bx + 2, y + h * 0.45, bw - 4, 2); }
    g.fillStyle = 'rgba(0,0,0,0.55)'; for (let x = 160; x < 222; x += 4) g.fillRect(x, y + 3, 2, h - 6);   // vent slots
    g.fillStyle = '#F0EEE6'; g.fillRect(124, y + h / 2 - 3, 26, 6); g.fillStyle = '#222'; g.font = F('800', 5); g.fillText('SRV-' + (seed * 50 + u0), 125, y + h / 2 + 2);
    for (const x of [22, 226]) { g.fillStyle = shade(body, 0.6); g.fillRect(x, y + 2, 8, h - 4); }
  }
  speck(g, r, 256, 1024, 800, ['#FFFFFF', '#000000'], 1, 2, 0.03, 0.08);
}, { srgb: true });
const shade = (h: string, k: number) => { const n = parseInt(h.slice(1, 7), 16); const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0'); return '#' + c(n >> 16) + c((n >> 8) & 255) + c(n & 255); };
// painted concrete block wall
export const blockWallTex = (base = '#4A4E5E') => ct('block' + base, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 64) for (let x = ((y / 64) % 2) * 128 - 128; x < 1024; x += 256) {
    g.fillStyle = shade(base, 0.92 + r() * 0.16); g.fillRect(x + 3, y + 3, 250, 58);
  }
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 4; for (let y = 0; y <= 1024; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  for (let y = 0; y < 1024; y += 64) for (let x = ((y / 64) % 2) * 128 - 128; x < 1024; x += 256) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); }
  speck(g, r, 1024, 1024, 9000, ['#000', '#FFF'], 1, 3, 0.04, 0.12);
}, { repeat: [1, 1] });
// the user counter on the console monitor (a live texture, redrawn when the number changes)
export const counterTex = (n: number, grow: number) => ct('counter' + n + '_' + Math.round(grow * 20), 640, 480, (g, r) => {
  g.fillStyle = '#04100A'; g.fillRect(0, 0, 640, 480);
  g.fillStyle = 'rgba(40,255,120,0.06)'; for (let y = 0; y < 480; y += 3) g.fillRect(0, y, 640, 1);   // scan lines
  g.fillStyle = '#3CFF8A'; g.font = F('800', 26, 'Mono'); g.textAlign = 'left'; g.fillText('tracker.pid 4412  uptime 00:03:12', 26, 46);
  g.fillStyle = '#2EB86A'; g.font = F('500', 20, 'Mono'); g.fillText('peers connected', 26, 120);
  g.fillStyle = '#B8FFD4'; g.font = F('800', 86, 'Mono'); g.textAlign = 'center'; g.fillText(n.toLocaleString('en-US'), 320, 230);
  g.font = F('800', 34, 'Mono'); g.fillStyle = '#3CFF8A'; g.fillText('USERS', 320, 284);
  // the little climbing graph
  g.strokeStyle = '#3CFF8A'; g.lineWidth = 4; g.beginPath();
  for (let i = 0; i <= 60; i++) { const x = 40 + i * 9.4, k = i / 60; const y = 440 - 120 * Math.pow(k, 1.6) * (0.3 + 0.7 * grow) - 6 * Math.sin(i * 1.7) * (1 - k); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
  g.stroke(); g.fillStyle = 'rgba(60,255,138,0.15)'; g.lineTo(604, 440); g.lineTo(40, 440); g.fill();
  speck(g, r, 640, 480, 600, ['#3CFF8A'], 1, 2, 0.02, 0.08);
}, { srgb: true });

// ---------------------------------------------------------------- office
// oiled oak parquet in a herringbone, slightly worn
export const parquetTex = () => ct('parquet', 1024, 1024, (g, r) => {
  g.fillStyle = '#8A5A34'; g.fillRect(0, 0, 1024, 1024);
  const W = 64, L = 256;
  for (let row = -4; row < 20; row++) for (let col = -2; col < 10; col++) {
    for (const k of [0, 1]) {
      g.save(); const x = col * 2 * W + k * W, y = row * W * 2 + k * W; g.translate(x, y); g.rotate(k ? -Math.PI / 4 : Math.PI / 4);
      const base = 0.78 + r() * 0.34; g.fillStyle = shade('#9A643A', base); g.fillRect(0, 0, L, W - 2);
      g.strokeStyle = `rgba(60,30,10,${0.15 + r() * 0.15})`; g.lineWidth = 1.5; for (let i = 0; i < 8; i++) { const yy = 4 + r() * (W - 8); g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(L * 0.3, yy + (r() - 0.5) * 8, L * 0.6, yy + (r() - 0.5) * 8, L, yy + (r() - 0.5) * 6); g.stroke(); }
      g.strokeStyle = 'rgba(30,14,4,0.65)'; g.lineWidth = 2; g.strokeRect(0, 0, L, W - 2);
      g.restore();
    }
  }
  blot(g, r, 1024, 1024, 40, ['rgba(255,220,170,0.4)', 'rgba(40,20,5,0.5)'], [40, 160], 0.18);
}, { repeat: [1, 1] });
export const plasterTex = (base: string) => ct('plaster' + base, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  blot(g, r, 1024, 1024, 80, [shade(base, 1.08), shade(base, 0.9)], [40, 200], 0.35);
  speck(g, r, 1024, 1024, 14000, [shade(base, 0.8), shade(base, 1.15)], 1, 2.5, 0.08, 0.25);
}, { repeat: [1, 1] });
// the Stockholm night through the office window: snow on the roofs opposite, lit windows, a spire, the sky low and orange-violet
export const nightViewTex = (mode: 'night' | 'dawn') => ct('offView' + mode, 1024, 1024, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 700);
  if (mode === 'night') { sky.addColorStop(0, '#0C1030'); sky.addColorStop(0.6, '#2A2458'); sky.addColorStop(1, '#6A4A6A'); }
  else { sky.addColorStop(0, '#5A6AB8'); sky.addColorStop(0.55, '#E89AB0'); sky.addColorStop(1, '#FFC89A'); }
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 1024);
  if (mode === 'night') speck(g, r, 1024, 420, 160, ['#FFFFFF'], 1, 2.2, 0.3, 0.8);
  // the spire far off
  g.fillStyle = mode === 'night' ? '#141428' : '#5A4A6A'; g.beginPath(); g.moveTo(700, 170); g.lineTo(716, 420); g.lineTo(684, 420); g.closePath(); g.fill(); g.fillRect(672, 420, 56, 200);
  // two rows of facades opposite with pitched black roofs and snow
  const row = (y0: number, h0: number, sc: number, dark: string) => {
    let x = -20;
    while (x < 1044) {
      const w = (90 + r() * 90) * sc, h = h0 + r() * 60 * sc, y = y0 - h;
      const fac = ['#C98A3A', '#B8523A', '#D8B060', '#8A6A9A', '#C8C0A8'][Math.floor(r() * 5)];
      g.fillStyle = mode === 'night' ? shade(fac, 0.3) : shade(fac, 0.75); g.fillRect(x, y, w, 1024 - y);
      g.fillStyle = dark; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + w / 2, y - 40 * sc); g.lineTo(x + w + 4, y); g.closePath(); g.fill();
      g.fillStyle = mode === 'night' ? '#C8CCE8' : '#FFF4F0'; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + w / 2, y - 40 * sc); g.lineTo(x + w + 4, y); g.lineTo(x + w / 2, y - 30 * sc); g.closePath(); g.fill();   // snow on the roof
      for (let wy = y + 22 * sc; wy < 1000; wy += 46 * sc) for (let wx = x + 12 * sc; wx < x + w - 18 * sc; wx += 30 * sc) {
        const lit = r() < (mode === 'night' ? 0.55 : 0.2);
        g.fillStyle = lit ? (r() < 0.8 ? '#FFC870' : '#A8C8FF') : mode === 'night' ? '#1A1830' : '#7A88B8'; g.fillRect(wx, wy, 16 * sc, 26 * sc);
        g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(wx + 7.5 * sc, wy, 1.5, 26 * sc);
      }
      x += w + 2;
    }
  };
  row(560, 140, 0.8, mode === 'night' ? '#101018' : '#3A3448');
  row(860, 260, 1.15, mode === 'night' ? '#0C0C14' : '#2E2A3A');
  // a string of Christmas lights across the street
  g.fillStyle = '#FFD890'; for (let i = 0; i < 40; i++) { const x = i * 26, y = 640 + 30 * Math.sin(i * 0.24); g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); }
});
// whiteboard: the crossed-out name list, and (on "Spotify") the new name written big
export const whiteboardTex = (named: number) => ct('wboard' + Math.round(named * 12), 1024, 640, (g, r) => {
  g.fillStyle = '#F4F4F0'; g.fillRect(0, 0, 1024, 640);
  blot(g, r, 1024, 640, 30, ['rgba(120,130,160,0.35)', 'rgba(200,200,220,0.4)'], [40, 160], 0.3);   // old smears
  g.font = F('700', 46, 'Caveat'); g.fillStyle = '#1E3A8A'; g.textAlign = 'left';
  g.fillText('NAME??', 40, 70);
  const names = ['MusicBox', 'Tunr', 'SoundStream', 'iJukebox', 'PlayMore', 'Strömma', 'BeatCloud'];
  names.forEach((nm, i) => {
    const x = 50 + (i % 2) * 300, y = 140 + Math.floor(i / 2) * 64;
    g.fillStyle = '#1E1E22'; g.font = F('700', 44, 'Caveat'); g.fillText(nm, x, y);
    const w = g.measureText(nm).width; g.strokeStyle = '#C8282A'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 6, y - 12); g.lineTo(x + w + 6, y - 18); g.stroke();
  });
  // arrows, a server sketch, a doodle of a play button
  g.strokeStyle = '#1E3A8A'; g.lineWidth = 4; g.strokeRect(680, 60, 120, 160); for (let y = 80; y < 210; y += 22) { g.beginPath(); g.moveTo(690, y); g.lineTo(790, y); g.stroke(); }
  g.beginPath(); g.moveTo(800, 140); g.lineTo(900, 140); g.lineTo(880, 126); g.moveTo(900, 140); g.lineTo(880, 154); g.stroke();
  g.font = F('700', 34, 'Caveat'); g.fillStyle = '#1E3A8A'; g.fillText('P2P!', 860, 110); g.fillText('< 250 ms', 690, 260);
  // the new name, written stroke by stroke
  if (named > 0) {
    const txt = 'SPOTIFY'; const k = Math.min(txt.length, Math.ceil(named * txt.length));
    g.font = F('700', 150, 'Caveat'); g.fillStyle = '#12924A'; g.textAlign = 'left'; g.fillText(txt.slice(0, k), 220, 560);
    if (named >= 1) { g.strokeStyle = '#12924A'; g.lineWidth = 7; g.beginPath(); g.ellipse(445, 510, 300, 92, -0.03, 0, 7); g.stroke(); }
  }
  g.strokeStyle = '#B8BCC4'; g.lineWidth = 14; g.strokeRect(0, 0, 1024, 640);   // aluminium frame
});
// a wall calendar showing one month of a year (2006, 2007, 2008)
export const calendarTex = (year: number, month: number) => ct('cal' + year + '_' + month, 512, 720, (g, r) => {
  g.fillStyle = '#F6F2E8'; g.fillRect(0, 0, 512, 720);
  // a photo on top: a winter lake
  const ph = g.createLinearGradient(0, 0, 0, 330); ph.addColorStop(0, '#6A8AC8'); ph.addColorStop(1, '#E8E0F0'); g.fillStyle = ph; g.fillRect(24, 24, 464, 300);
  g.fillStyle = '#2A3A4A'; g.beginPath(); g.moveTo(24, 250); for (let x = 24; x <= 488; x += 20) g.lineTo(x, 230 - 30 * Math.sin(x * 0.02) - r() * 20); g.lineTo(488, 324); g.lineTo(24, 324); g.fill();
  g.fillStyle = '#C8102E'; g.font = F('900', 64); g.textAlign = 'center'; g.fillText(String(year), 256, 405);
  g.fillStyle = '#2A2A2A'; g.font = F('800', 34); g.fillText(['JANUARI', 'APRIL', 'JULI', 'OKTOBER'][month % 4], 256, 452);
  g.font = F('700', 22); g.fillStyle = '#4A4A4A';
  for (let i = 0; i < 31; i++) { const c = i % 7, rw = Math.floor(i / 7); g.fillText(String(i + 1), 70 + c * 62, 500 + rw * 44); }
  g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 2; g.strokeRect(1, 1, 510, 718);
  for (let x = 40; x < 480; x += 26) { g.fillStyle = '#9A9A9A'; g.beginPath(); g.arc(x, 10, 4, 0, 7); g.fill(); }   // the wire binding
});
// the CRT screen: a 2006 desktop. mode: 'code' (an editor), 'files' (a list of ripped mp3s downloading), 'player' (the green launch)
export const crtTex = (mode: 'code' | 'files' | 'player' | 'stopwatch', k = 0) => ct('crt' + mode + Math.round(k * 30), 512, 384, (g, r) => {
  g.fillStyle = mode === 'player' ? '#0E1A12' : '#1A1E2A'; g.fillRect(0, 0, 512, 384);
  g.fillStyle = '#2A4A8A'; g.fillRect(0, 0, 512, 22); g.fillStyle = '#FFFFFF'; g.font = F('800', 13); g.textAlign = 'left';
  if (mode === 'code') {
    g.fillText('player.cpp - Visual Studio 2005', 8, 15);
    const L = ['#include "p2p.h"', '', 'void Player::play(Track t) {', '  // ask the swarm first', '  auto peers = swarm.find(t.id);', '  if (peers.size() > 0)', '    stream(peers, t, 0);', '  else', '    stream(server, t, 0);', '  latency_ms = 250;', '}'];
    g.font = F('500', 15, 'Mono'); L.forEach((l, i) => { g.fillStyle = l.startsWith('  //') ? '#6A9A5A' : l.includes('#') ? '#C8A0E0' : '#D8DCE8'; g.fillText(l, 14, 50 + i * 21); });
    g.fillStyle = '#E8E8F0'; g.fillRect(14 + 130 + (k * 400) % 60, 50 + 9 * 21 - 14, 8, 17);
  } else if (mode === 'files') {
    g.fillText('test_player.exe   //  library: /mp3/', 8, 15);
    const F2 = ['01 - Track01 [RIP].mp3', '02 - Hit_Single_320kbps.mp3', '03 - Track03 [scene].mp3', '04 - unknown_artist.mp3', '05 - Summer_Anthem_RIP.mp3', '06 - Track06 [192].mp3', '07 - live_bootleg.mp3', '08 - Track08 [RIP].mp3', '09 - radio_edit.mp3'];
    g.font = F('500', 15, 'Mono');
    F2.forEach((f, i) => {
      const y = 50 + i * 34; const p = Math.min(1, Math.max(0, k * 2.2 - i * 0.14));
      g.fillStyle = i === Math.floor(k * 9) % 9 ? '#2A3A5A' : 'rgba(0,0,0,0)'; g.fillRect(8, y - 18, 496, 28);
      g.fillStyle = '#D8DCE8'; g.fillText(f, 14, y);
      g.fillStyle = '#3A3E4A'; g.fillRect(330, y - 11, 160, 10); g.fillStyle = p >= 1 ? '#3CC86A' : '#E8A83A'; g.fillRect(330, y - 11, 160 * p, 10);
    });
    g.fillStyle = '#E86A5A'; g.font = F('800', 14); g.fillText('source: pirate sites', 330, 372);
  } else if (mode === 'player') {
    g.fillStyle = '#FFFFFF'; g.fillText('Spotify (beta)', 8, 15);
    g.fillStyle = '#1ED760'; g.font = F('900', 56); g.textAlign = 'center'; g.fillText('LIVE', 256, 140);
    g.fillStyle = '#B8F0C8'; g.font = F('800', 20); g.fillText('7 Oct 2008  -  launched', 256, 180);
    g.fillStyle = '#1ED760'; g.beginPath(); g.arc(256, 270, 52, 0, 7); g.fill(); g.fillStyle = '#0E1A12'; g.beginPath(); g.moveTo(240, 244); g.lineTo(240, 296); g.lineTo(282, 270); g.closePath(); g.fill();
  } else {
    g.fillText('Spotify (beta)  -  now playing', 8, 15);
    g.fillStyle = '#1ED760'; g.fillRect(40, 300, 432 * k, 8); g.fillStyle = '#3A3E4A'; g.fillRect(40 + 432 * k, 300, 432 * (1 - k), 8);
    g.fillStyle = '#D8DCE8'; g.font = F('800', 26); g.textAlign = 'center'; g.fillText('Track 1', 256, 200);
  }
  g.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = 0; y < 384; y += 3) g.fillRect(0, y, 512, 1);   // scan lines
  const vg = g.createRadialGradient(256, 192, 120, 256, 192, 330); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = vg; g.fillRect(0, 0, 512, 384);
});
// a band poster and a city map for the office walls
export const posterTex = (kind: 'band' | 'map') => ct('poster' + kind, 512, 720, (g, r) => {
  if (kind === 'band') {
    const gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, '#E8462E'); gr.addColorStop(1, '#3A1A4A'); g.fillStyle = gr; g.fillRect(0, 0, 512, 720);
    g.fillStyle = '#1A0E1A'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(110 + i * 100, 470, 36, 110, 0, 0, 7); g.fill(); g.beginPath(); g.arc(110 + i * 100, 340, 34, 0, 7); g.fill(); }
    g.fillStyle = '#FFE8A8'; g.font = F('900', 76); g.textAlign = 'center'; g.fillText('LIVE', 256, 140); g.font = F('800', 34); g.fillText('STOCKHOLM 2006', 256, 196);
    g.font = F('700', 24); g.fillText('Debaser Medis', 256, 660);
  } else {
    g.fillStyle = '#EDE6D2'; g.fillRect(0, 0, 512, 720); g.fillStyle = '#9EC0D8';
    g.beginPath(); g.moveTo(0, 300); g.bezierCurveTo(140, 260, 280, 380, 512, 320); g.lineTo(512, 420); g.bezierCurveTo(300, 470, 160, 380, 0, 420); g.fill();
    g.strokeStyle = '#B8A888'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(r() * 512, r() * 720); g.lineTo(r() * 512, r() * 720); g.stroke(); }
    g.fillStyle = '#2A2A2A'; g.font = F('900', 40); g.textAlign = 'center'; g.fillText('STOCKHOLM', 256, 80);
  }
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 3; g.strokeRect(1, 1, 510, 718);
});
// a striped rag rug (trasmatta)
export const rugTex = () => ct('rug', 512, 1024, (g, r) => {
  const cols = ['#C8462E', '#E8D8B8', '#2E4E8A', '#E8D8B8', '#3A8A5A', '#E8D8B8'];
  for (let y = 0; y < 1024; y += 8) { g.fillStyle = cols[Math.floor(y / 64) % cols.length]; g.fillRect(0, y, 512, 8); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < 512; x += 6) g.fillRect(x + (y % 16 ? 3 : 0), y, 3, 8); }
  speck(g, r, 512, 1024, 6000, ['#FFFFFF', '#000000'], 1, 2, 0.05, 0.15);
});
// Swedish banknotes (2006: the blue 100-krona and the 500 note) seen from above in a stack
export const cashTex = () => ct('cashTop', 512, 256, (g, r) => {
  g.fillStyle = '#4E7A9E'; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.strokeRect(10, 10, 492, 236);
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.ellipse(380, 128, 70, 90, 0, 0, 7); g.fill();
  g.fillStyle = '#E8F0F8'; g.font = F('900', 64); g.textAlign = 'left'; g.fillText('100', 30, 90); g.font = F('800', 22); g.fillText('SVERIGES RIKSBANK', 30, 220);
  speck(g, r, 512, 256, 2000, ['#2A4A6A', '#FFFFFF'], 1, 2, 0.1, 0.3);
});
export const euroTex = () => ct('euroTop', 512, 256, (g, r) => {
  g.fillStyle = '#5A8A5E'; g.fillRect(0, 0, 512, 256);   // the 100-euro note's green
  g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 2; g.strokeRect(10, 10, 492, 236);
  g.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(300 + i * 30, 128, 60 - i * 6, 0, 7); g.fill(); }
  g.fillStyle = '#F0F8E8'; g.font = F('900', 70); g.textAlign = 'left'; g.fillText('100', 30, 96); g.font = F('900', 46); g.fillText('EURO', 30, 220);
  speck(g, r, 512, 256, 2000, ['#2A4A2A', '#FFFFFF'], 1, 2, 0.1, 0.3);
});

// ---------------------------------------------------------------- boardroom
export const walnutTex = () => ct('walnut', 1024, 1024, (g, r) => {
  g.fillStyle = '#4A2A1A'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) {
    const y = r() * 1024, a = 0.08 + r() * 0.2; g.strokeStyle = r() < 0.5 ? `rgba(20,8,4,${a})` : `rgba(140,80,40,${a})`; g.lineWidth = 1 + r() * 3;
    g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + 14 * Math.sin(x * 0.006 + i) + 6 * Math.sin(x * 0.02 + i * 3)); g.stroke();
  }
  blot(g, r, 1024, 1024, 20, ['rgba(120,60,30,0.6)', 'rgba(20,8,4,0.6)'], [60, 240], 0.2);
}, { repeat: [1, 1] });
export const carpetTex = () => ct('carpet', 512, 512, (g, r) => {
  g.fillStyle = '#2A2440'; g.fillRect(0, 0, 512, 512);
  speck(g, r, 512, 512, 30000, ['#3A3458', '#1A1628', '#4A3A6A'], 1, 2, 0.2, 0.5);
  g.strokeStyle = 'rgba(200,170,100,0.15)'; g.lineWidth = 2; for (let i = 0; i < 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
}, { repeat: [1, 1] });
// a framed gold (or platinum) record: the disc, a label, a small plaque
export const goldRecordTex = (plat: boolean, i: number) => ct('gold' + plat + i, 512, 640, (g, r) => {
  g.fillStyle = '#121216'; g.fillRect(0, 0, 512, 640);   // black velvet mount
  const cx = 256, cy = 260, R = 200;
  const gr = g.createRadialGradient(cx - 60, cy - 80, 20, cx, cy, R);
  if (plat) { gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.5, '#C8CCD8'); gr.addColorStop(1, '#7A7E8A'); } else { gr.addColorStop(0, '#FFF4C0'); gr.addColorStop(0.5, '#E8B848'); gr.addColorStop(1, '#8A5A18'); }
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 1; for (let rr = 70; rr < R; rr += 4) { g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.stroke(); }   // grooves
  g.fillStyle = ['#C8282A', '#2A4A9A', '#1E1E22', '#E8E0D0'][i % 4]; g.beginPath(); g.arc(cx, cy, 64, 0, 7); g.fill();
  g.fillStyle = '#121216'; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
  g.fillStyle = '#D8C890'; g.fillRect(156, 500, 200, 70); g.fillStyle = '#2A2010'; g.font = F('800', 20); g.textAlign = 'center'; g.fillText(plat ? 'PLATINUM' : 'GOLD', 256, 532); g.font = F('700', 14); g.fillText('1,000,000 UNITS SOLD', 256, 556);
});
// the slides on the projection screen, one word per beat
export const slideTex = (k: number) => ct('slide' + k, 1024, 576, (g) => {
  g.fillStyle = '#F8F8F4'; g.fillRect(0, 0, 1024, 576);
  g.fillStyle = '#1A1A1A'; g.font = F('900', 40); g.textAlign = 'left'; g.fillText('A music player. For everyone.', 60, 90);
  const W = ['EVERY SONG', 'INSTANTLY', 'FREE', 'LEGAL'];
  W.forEach((w, i) => { if (i < k) { g.fillStyle = i === 3 ? '#12924A' : '#1A1A1A'; g.font = F('900', 78); g.fillText('✓ ' + w, 90, 210 + i * 96); } });
  g.fillStyle = '#9A9A9A'; g.font = F('700', 20); g.fillText('Stockholm, 2006  -  slide 3 of 41', 60, 550);
});
// the dusk skyline outside the boardroom glass
export const skylineTex = () => ct('skyline', 2048, 1024, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 760); sky.addColorStop(0, '#2A2E6A'); sky.addColorStop(0.45, '#8A4A8A'); sky.addColorStop(0.8, '#F08A5A'); sky.addColorStop(1, '#FFC27A'); g.fillStyle = sky; g.fillRect(0, 0, 2048, 1024);
  blot(g, r, 2048, 500, 30, ['rgba(255,160,140,0.5)', 'rgba(120,80,160,0.5)'], [80, 260], 0.35);   // clouds
  let x = -20;
  while (x < 2068) {
    const w = 60 + r() * 140, h = 180 + r() * 380, y = 1024 - h - 120;
    g.fillStyle = shade('#2A2446', 0.8 + r() * 0.4); g.fillRect(x, y, w, h + 200);
    for (let wy = y + 12; wy < 1000; wy += 18) for (let wx = x + 8; wx < x + w - 8; wx += 14) if (r() < 0.32) { g.fillStyle = r() < 0.85 ? '#FFD08A' : '#C8E0FF'; g.fillRect(wx, wy, 6, 9); }
    if (r() < 0.15) { g.fillStyle = '#FF4A4A'; g.beginPath(); g.arc(x + w / 2, y - 6, 4, 0, 7); g.fill(); }
    x += w + 6 + r() * 20;
  }
  g.fillStyle = '#16142A'; g.fillRect(0, 900, 2048, 124);   // the water and the quay
  g.fillStyle = 'rgba(255,200,120,0.35)'; for (let i = 0; i < 300; i++) g.fillRect(r() * 2048, 905 + r() * 110, 10 + r() * 30, 2);
});
// a contract on the table
export const contractTex = () => ct('contract', 512, 704, (g, r) => {
  g.fillStyle = '#FAF8F2'; g.fillRect(0, 0, 512, 704);
  g.fillStyle = '#1A1A1A'; g.font = F('900', 34); g.textAlign = 'center'; g.fillText('LICENSING AGREEMENT', 256, 70);
  g.fillStyle = '#8A8A8A'; for (let i = 0; i < 22; i++) g.fillRect(50, 110 + i * 22, 320 + r() * 90, 6);
  g.strokeStyle = '#1A1A1A'; g.lineWidth = 2; g.beginPath(); g.moveTo(60, 640); g.lineTo(230, 640); g.moveTo(290, 640); g.lineTo(460, 640); g.stroke();
  g.font = F('700', 46, 'Caveat'); g.fillStyle = '#1A2A8A'; g.fillText('J. B.', 145, 630);
});

// ---------------------------------------------------------------- city
// an old-town facade strip: plaster in ochre / oxblood / yellow / pink, two-over-two windows, some lit warm, cornice lines
export const facadeTex = (seed: number) => ct('facade' + seed, 512, 1024, (g, r) => {
  const cols = ['#C98A3A', '#A8402E', '#D8B060', '#C87A6A', '#B8A888', '#8A5A3A'];
  const base = cols[seed % cols.length];
  g.fillStyle = base; g.fillRect(0, 0, 512, 1024);
  blot(g, r, 512, 1024, 30, [shade(base, 1.12), shade(base, 0.85)], [30, 120], 0.3);
  speck(g, r, 512, 1024, 5000, [shade(base, 0.7), shade(base, 1.2)], 1, 2, 0.1, 0.3);
  g.fillStyle = shade(base, 0.72); for (let y = 0; y < 1024; y += 170) g.fillRect(0, y, 512, 8);   // cornices
  for (let fl = 0; fl < 6; fl++) for (let c = 0; c < 4; c++) {
    const x = 40 + c * 120, y = 50 + fl * 170;
    const lit = winLit(seed, fl, c), col = winCol(seed, fl, c);
    g.fillStyle = '#E8E0D0'; g.fillRect(x - 6, y - 6, 72, 112);   // white surrounds
    g.fillStyle = lit ? col : '#1A1C30'; g.fillRect(x, y, 60, 100);
    if (lit) { g.fillStyle = 'rgba(255,240,200,0.5)'; g.fillRect(x + 4, y + 4, 52, 40); }
    g.fillStyle = '#E8E0D0'; g.fillRect(x + 28, y, 4, 100); g.fillRect(x, y + 48, 60, 4);
  }
  g.fillStyle = '#2A1A12'; g.fillRect(200, 900, 110, 124);   // a door at street level
}, { srgb: true });
// emissive mask for the facade's lit windows (same layout as facadeTex: same seed, same random order)
export const facadeEmiTex = (seed: number) => ct('facadeE' + seed, 512, 1024, (g) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, 512, 1024);
  for (let fl = 0; fl < 6; fl++) for (let c = 0; c < 4; c++) if (winLit(seed, fl, c)) { g.fillStyle = winCol(seed, fl, c); g.fillRect(40 + c * 120, 50 + fl * 170, 60, 100); }
  g.fillStyle = '#000'; for (let fl = 0; fl < 6; fl++) for (let c = 0; c < 4; c++) { const x = 40 + c * 120, y = 50 + fl * 170; g.fillRect(x + 28, y, 4, 100); g.fillRect(x, y + 48, 60, 4); }
}, { srgb: true });
const hh = (a: number, b: number, c: number) => { const x = Math.sin(a * 91.7 + b * 47.3 + c * 13.1) * 43758.5453; return x - Math.floor(x); };
export const winLit = (seed: number, fl: number, c: number) => hh(seed, fl, c) < 0.5;
const winCol = (seed: number, fl: number, c: number) => (hh(seed + 7, fl, c) < 0.8 ? '#FFC46A' : '#B8D0FF');
export const tinRoofTex = () => ct('tinroof', 512, 512, (g, r) => {
  g.fillStyle = '#E8ECF4'; g.fillRect(0, 0, 512, 512);   // snow
  blot(g, r, 512, 512, 40, ['rgba(160,170,200,0.5)', 'rgba(255,255,255,0.6)'], [20, 90], 0.4);
  g.fillStyle = 'rgba(30,30,40,0.85)'; for (let x = 0; x < 512; x += 42) { g.fillRect(x, 0, 5, 512); }   // standing seams showing through
  speck(g, r, 512, 512, 3000, ['#A8B0C8', '#FFFFFF'], 1, 3, 0.2, 0.5);
}, { repeat: [1, 1] });
export const cobblesTex = () => ct('cobbles', 512, 512, (g, r) => {
  g.fillStyle = '#5A5660'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 18) for (let x = (y / 18) % 2 ? 9 : 0; x < 512; x += 18) { g.fillStyle = shade('#7A7480', 0.8 + r() * 0.4); g.beginPath(); g.ellipse(x + 9, y + 9, 8, 7.5, r(), 0, 7); g.fill(); }
  g.fillStyle = 'rgba(240,244,255,0.6)'; for (let i = 0; i < 80; i++) { g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 30, 6 + r() * 14, r() * 3, 0, 7); g.fill(); }   // snow patches
}, { repeat: [1, 1] });

export const _tk = [THREE];
