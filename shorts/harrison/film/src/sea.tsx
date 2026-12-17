// The open sea. References (logged in PRODUCTION_BRIEF.md): the RMG draughts and models of 50-gun two-deckers of the 1750s-60s
// (HMS Deptford's class: two gun decks, a quarterdeck and forecastle, ochre sides with black wales, a lion figurehead, a carved and
// glazed stern with quarter galleries and three stern lanterns) and of the Whitby collier HMS Resolution (1771, one deck, bluff bows,
// a plain counter, 12 small guns). The ship is lofted from cross-sections at metre scale; the sea is a swell patch under the camera
// with whitecaps in the storm and a glitter path under the Moon or the sun; the sky is one shader (clouds, stars, the dawn glow).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V3, T, palIdOf, shotNo, shipAt, shipWorld, clamp, rnd, ROCKS, QD_Y } from './cues';
import { tm } from './tex3';
import { ct, glowTex } from './tex2';
import { Rock } from './envkit';
import { Actor, handWorld } from './cast';
import { H4 } from './heroes';

export type Fx = { pos: V3; col: string; i: number; rim?: number; shadow?: boolean; cardCol?: string };

// ---------------------------------------------------------------- the two ships
type Cfg = { L: number; B: number; keel: number; deck: number; qd: number; fc: number; rail: number; masts: [number, number, number]; ports: number[][]; two: boolean };
const D2: Cfg = { L: 36, B: 5.4, keel: -4.6, deck: 4.4, qd: 6.4, fc: 6.0, rail: 1.1, masts: [10.4, 0.2, -9.6], ports: [[1.55, 11, 2.55], [3.45, 12, 2.4], [5.35, 4, 2.0]], two: true };
const D1: Cfg = { L: 32, B: 4.7, keel: -4.0, deck: 3.6, qd: QD_Y, fc: 5.0, rail: 1.0, masts: [10.2, 0.6, -8.0], ports: [[2.55, 6, 3.4], [4.6, 2, 2.2]], two: false };
const cfgOf = (decks: 1 | 2) => (decks === 2 ? D2 : D1);

const sstep = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
// half-breadth of the hull at station u (-1 stern .. +1 stem) and height y (m above the waterline)
const hb = (c: Cfg, u: number, y: number) => {
  const below = y < 0;
  let f = 1;
  if (u > 0.18) { const k = (u - 0.18) / 0.82; f = below ? Math.max(0, 1 - Math.pow(k, 1.55)) : Math.sqrt(Math.max(0, 1 - k * k)); }   // bluff, rounded bow
  if (u < -0.3) { const k = (-0.3 - u) / 0.7; const run = Math.max(0, 1 - Math.pow(k, 1.35)), upper = 1 - 0.42 * Math.pow(k, 1.6); f = run + (upper - run) * sstep(-2.6, 0.4, y); }
  const sec = below ? Math.max(0, 1 - Math.pow(-y / -c.keel, lerpN(2.6, 1.25, Math.abs(u)))) : 1 - 0.13 * Math.pow(y / (c.qd + c.rail), 1.4);
  return Math.max(0.12, c.B * f * sec);
};
const lerpN = (a: number, b: number, u: number) => a + (b - a) * clamp(u);
// the top of the side (the rail), rising at the ends, stepped up at the quarterdeck and forecastle
const topY = (c: Cfg, u: number) => c.deck + c.rail + 0.55 * u * u + (c.qd - c.deck) * (1 - sstep(-0.42, -0.3, u)) + (c.fc - c.deck) * sstep(0.6, 0.7, u);
// the walking surface under the rail
const floorY = (c: Cfg, u: number) => (u < -0.35 ? c.qd : u > 0.65 ? c.fc : c.deck);

const hullTex = (c: Cfg) => ct('hull' + c.L, 2048, 512, (g, r) => {
  // x: stern (0) to stem (2048) over L; y: 512 px over keel .. top (qd + rail + 1)
  const Y0 = c.keel, Y1 = c.qd + c.rail + 1.0, py = (y: number) => 512 - ((y - Y0) / (Y1 - Y0)) * 512, px = (x: number) => ((x + c.L / 2) / c.L) * 2048;
  g.fillStyle = '#D6CDB6'; g.fillRect(0, 0, 2048, 512);                                                  // white stuff below the water
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(90,96,70,${0.05 + r() * 0.12})`; g.fillRect(r() * 2048, py(-0.2) + r() * 60, 2 + r() * 30, 2 + r() * 5); }   // weed at the waterline
  const band = (y0: number, y1: number, col: string) => { g.fillStyle = col; g.fillRect(0, py(y1), 2048, py(y0) - py(y1)); };
  band(0.05, c.qd + c.rail + 1, '#C99A4A');                                                             // ochre sides
  band(-0.15, 0.25, '#1A1614');                                                                         // the black boot-top at the waterline
  for (const [y0, y1] of c.two ? [[0.55, 1.05], [2.35, 2.75], [4.25, 4.6]] : [[0.7, 1.25], [3.3, 3.6]]) band(y0, y1, '#1C1816');   // the wales
  band(c.deck + c.rail - 0.25, c.qd + c.rail + 1, '#1E2440');                                           // blue-black upper works
  g.fillStyle = '#E0B850'; g.fillRect(0, py(c.deck + c.rail - 0.25), 2048, 4); g.fillRect(0, py(c.qd + c.rail - 0.1), 2048, 3);   // gilt mouldings
  // plank seams and grain
  for (let y = Y0; y < Y1; y += 0.28) { g.fillStyle = 'rgba(30,20,10,0.22)'; g.fillRect(0, py(y), 2048, 1.2); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,28,14' : '255,240,210'},${0.05 + r() * 0.07})`; g.fillRect(r() * 2048, r() * 512, 4 + r() * 22, 1); }
  // the gun ports: closed lids, black frames, hinges
  for (const [y, n, gap] of c.ports) {
    const h = c.two ? 0.82 : 0.66, w = h * 1.05;
    for (let i = 0; i < n; i++) {
      const x = -((n - 1) * gap) / 2 + i * gap + (c.two ? 0.6 : 0.4);
      g.fillStyle = '#141010'; g.fillRect(px(x - w / 2 - 0.08), py(y + h / 2 + 0.08), px(w + 0.16) - px(0), py(0) - py(h + 0.16));
      g.fillStyle = '#B88A40'; g.fillRect(px(x - w / 2), py(y + h / 2), px(w) - px(0), py(0) - py(h));
      g.fillStyle = '#2A2018'; g.fillRect(px(x - w / 2), py(y + h / 2 - 0.12), px(w) - px(0), 3); g.fillRect(px(x - w / 2), py(y + h / 2 - 0.5), px(w) - px(0), 3);
    }
  }
  // the channels' chain plates (dark diagonals under the masts)
  for (const m of c.masts) for (let i = 0; i < 6; i++) { const x = m - 1.6 + i * 0.6; g.strokeStyle = '#141010'; g.lineWidth = 3; g.beginPath(); g.moveTo(px(x), py(c.deck + 0.6)); g.lineTo(px(x - 0.2), py(c.deck - 1.4)); g.stroke(); }
}, { repeat: [1, 1] });
const innerTex = () => ct('bulwarkIn', 512, 128, (g, r) => { g.fillStyle = '#8E3224'; g.fillRect(0, 0, 512, 128); for (let y = 0; y < 128; y += 16) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, y, 512, 1.5); } for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.08})`; g.fillRect(r() * 512, r() * 128, 10, 1); } });
const deckTex = () => ct('shipDeck', 1024, 256, (g, r) => {
  g.fillStyle = '#B49A72'; g.fillRect(0, 0, 1024, 256);
  for (let y = 0; y < 256; y += 16) { g.fillStyle = 'rgba(40,26,12,0.55)'; g.fillRect(0, y, 1024, 1.6); let x = r() * 200; while (x < 1024) { g.fillRect(x, y, 1.4, 16); x += 180 + r() * 160; } }
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '70,50,30' : '235,220,190'},${0.06 + r() * 0.08})`; g.fillRect(r() * 1024, r() * 256, 6 + r() * 30, 1); }
}, { repeat: [1, 1] });
const sternTex = (c: Cfg) => ct('stern' + c.L, 512, 512, (g) => {
  g.fillStyle = '#1E2440'; g.fillRect(0, 0, 512, 512);
  const rows = c.two ? [[300, 6], [170, 6]] : [[250, 5]];
  for (const [y, n] of rows) for (let i = 0; i < n; i++) { const x = 60 + i * (392 / (n - 1)); g.fillStyle = '#E0B850'; g.fillRect(x - 26, y - 38, 52, 76); g.fillStyle = '#2A1A10'; g.fillRect(x - 21, y - 33, 42, 66); }
  g.strokeStyle = '#E0B850'; g.lineWidth = 6; g.beginPath(); g.moveTo(20, 110); g.quadraticCurveTo(256, 60, 492, 110); g.stroke();
  for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(40 + i * 54, 92, 12, 0, 7); g.stroke(); }
  g.fillStyle = '#C99A4A'; g.fillRect(0, 400, 512, 112);
}, { repeat: [1, 1] });
// the lit glass of the stern windows (a separate emissive layer)
const sternGlow = (c: Cfg) => ct('sternGlow' + c.L, 512, 512, (g) => {
  g.fillStyle = '#000000'; g.fillRect(0, 0, 512, 512);
  const rows = c.two ? [[300, 6], [170, 6]] : [[250, 5]];
  for (const [y, n] of rows) for (let i = 0; i < n; i++) { const x = 60 + i * (392 / (n - 1)); const gr = g.createLinearGradient(0, y - 33, 0, y + 33); gr.addColorStop(0, '#FFC870'); gr.addColorStop(1, '#E08030'); g.fillStyle = gr; g.fillRect(x - 21, y - 33, 42, 66); g.fillStyle = '#2A1A10'; g.fillRect(x - 1.5, y - 33, 3, 66); g.fillRect(x - 21, y - 2, 42, 3); }
});

const lofted = (c: Cfg) => {
  const NU = 90, NV = 30;
  const side = (s: 1 | -1, inner: boolean) => {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= NU; i++) {
      const u = -1 + (2 * i) / NU, x = (u * c.L) / 2, top = topY(c, u), bot = inner ? floorY(c, u) : c.keel;
      for (let j = 0; j <= NV; j++) {
        const y = bot + ((top - bot) * j) / NV;
        const w = hb(c, u, y) * (inner ? 0.965 : 1) - (inner ? 0.06 : 0);
        pos.push(x, y, s * w); uv.push((x + c.L / 2) / c.L, (y - c.keel) / (c.qd + c.rail + 1 - c.keel));
      }
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
      const a = i * (NV + 1) + j, b = a + NV + 1;
      if ((s > 0) !== inner) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const hull = mergeGeometries([side(1, false), side(-1, false)])!;
  const inner = mergeGeometries([side(1, true), side(-1, true)])!;
  // the transom: the section outline at the stern, from the counter up to the taffrail
  const ys: number[] = []; for (let y = -1.2; y <= topY(c, -1) + 0.001; y += 0.2) ys.push(y);
  const sh = new THREE.Shape(); ys.forEach((y, i) => (i ? sh.lineTo(hb(c, -1, y), y) : sh.moveTo(hb(c, -1, y), y))); [...ys].reverse().forEach((y) => sh.lineTo(-hb(c, -1, y), y)); sh.closePath();
  const transom = new THREE.ShapeGeometry(sh, 4);
  { const p = transom.attributes.position as THREE.BufferAttribute, uvA = transom.attributes.uv as THREE.BufferAttribute; const W = hb(c, -1, 0) * 1.05, ty = topY(c, -1); for (let i = 0; i < p.count; i++) uvA.setXY(i, 0.5 + p.getX(i) / (2 * W), (p.getY(i) + 1.2) / (ty + 1.2)); }
  // the decks: the outline under the rail at each walking level
  const deckShape = (u0: number, u1: number, y: number) => {
    const s2 = new THREE.Shape(), N = 40, pts: [number, number][] = [];
    for (let i = 0; i <= N; i++) { const u = u0 + ((u1 - u0) * i) / N; pts.push([(u * c.L) / 2, hb(c, u, y) * 0.965 - 0.06]); }
    pts.forEach(([x, z], i) => (i ? s2.lineTo(x, z) : s2.moveTo(x, z))); [...pts].reverse().forEach(([x, z]) => s2.lineTo(x, -z)); s2.closePath();
    const g = new THREE.ShapeGeometry(s2, 2); g.rotateX(Math.PI / 2); g.translate(0, y, 0);
    const p = g.attributes.position as THREE.BufferAttribute, uvA = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uvA.setXY(i, p.getX(i) / 8, p.getZ(i) / 4); return g;
  };
  const decks = mergeGeometries([deckShape(-0.35, 0.65, c.deck), deckShape(-0.995, -0.35, c.qd), deckShape(0.65, 0.985, c.fc)])!;
  return { hull, inner, transom, decks };
};

// rope, spar and mast geometry: cylinders between points, merged into one mesh per material
const cyl = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1 = r0, seg = 6) => {
  const d = b.clone().sub(a), len = d.length(); const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1, false);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const m = a.clone().add(b).multiplyScalar(0.5); g.translate(m.x, m.y, m.z); return g;
};
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Spars = { masts: THREE.BufferGeometry; ropes: THREE.BufferGeometry; furled: THREE.BufferGeometry; tops: THREE.BufferGeometry; sails: { geo: THREE.BufferGeometry; key: string }[] };
const rigOf = (c: Cfg, set: 'storm' | 'full') => {
  const masts: THREE.BufferGeometry[] = [], ropes: THREE.BufferGeometry[] = [], furled: THREE.BufferGeometry[] = [], tops: THREE.BufferGeometry[] = [];
  const sails: { geo: THREE.BufferGeometry; key: string }[] = [];
  const k = c.L / 36;
  const H = [[15.5, 10, 5.5], [17.5, 11, 6.2], [12.5, 7.5, 3.8]].map((a) => a.map((x) => x * k));   // lower mast, topmast, topgallant above the deck
  const Y = [[19.5, 14.5, 9.5], [22, 16, 10.5], [0, 10.5, 6.5]].map((a) => a.map((x) => x * k));     // course, topsail, t'gallant yard spans
  c.masts.forEach((mx, mi) => {
    const base = floorY(c, (mx * 2) / c.L), foot = Math.min(c.deck, base) - 1.5;
    const h1 = base + H[mi][0], h2 = h1 + H[mi][1], h3 = h2 + H[mi][2];
    masts.push(cyl(v(mx, foot, 0), v(mx, h1 + 0.9, 0), 0.38 * k, 0.3 * k, 12), cyl(v(mx + 0.05, h1 - 1.2, 0), v(mx + 0.05, h2 + 0.6, 0), 0.22 * k, 0.17 * k, 10), cyl(v(mx + 0.05, h2 - 0.8, 0), v(mx + 0.05, h3 + 1.2, 0), 0.12 * k, 0.07 * k, 8));
    // the top (a platform at the lower masthead) and the crosstrees at the topmast head
    const tg = new THREE.CylinderGeometry(2.0 * k, 2.0 * k, 0.12, 20, 1, false, 0, Math.PI); tg.rotateY(-Math.PI / 2); tg.translate(mx - 0.2, h1 - 0.15, 0); tops.push(tg);
    tops.push(cyl(v(mx, h2 - 0.2, -1.3 * k), v(mx, h2 - 0.2, 1.3 * k), 0.06), cyl(v(mx - 0.6, h2 - 0.2, 0), v(mx + 0.6, h2 - 0.2, 0), 0.06));
    // yards: course (not on the mizzen), topsail, t'gallant
    const yy = [h1 - 1.5, h2 - 1.3, h3 - 0.8];
    yy.forEach((y, yi) => { const sp = Y[mi][yi]; if (!sp) return; masts.push(cyl(v(mx + 0.4, y, -sp / 2), v(mx + 0.4, y, 0), 0.06, 0.16 * k * (1 - yi * 0.25), 8), cyl(v(mx + 0.4, y, 0), v(mx + 0.4, y, sp / 2), 0.16 * k * (1 - yi * 0.25), 0.06, 8)); });
    // shrouds and ratlines down to the channels, topmast shrouds to the top's rim, backstays aft
    for (const s of [-1, 1]) {
      const cz = s * (hb(c, (mx * 2) / c.L, c.deck + 0.8) + 0.45);
      const feet: THREE.Vector3[] = [];
      for (let i = 0; i < 5; i++) { const fx = mx - 1.0 * k - i * 0.62 * k, a = v(fx, c.deck + 0.9, cz), b = v(mx, h1 - 0.4, s * 0.35); feet.push(a); ropes.push(cyl(a, b, 0.035)); }
      for (let r = 1; r < 26; r++) { const u = r / 27; const a = feet[0].clone().lerp(v(mx, h1 - 0.4, s * 0.35), u), b = feet[4].clone().lerp(v(mx, h1 - 0.4, s * 0.35), u); ropes.push(cyl(a, b, 0.014, 0.014, 4)); }
      for (let i = 0; i < 3; i++) ropes.push(cyl(v(mx - 0.4 - i * 0.5, h1 - 0.1, s * 1.8 * k), v(mx + 0.05, h2 - 0.3, s * 0.2), 0.026));
      ropes.push(cyl(v(mx - 5.5 * k, c.deck + 0.9, cz), v(mx + 0.05, h2 + 0.1, s * 0.15), 0.035), cyl(v(mx - 6.6 * k, c.deck + 0.9, cz), v(mx + 0.05, h3 + 0.4, s * 0.1), 0.025));
      // the yard's lifts and braces (a few, enough to read)
      yy.forEach((y, yi) => { const sp = Y[mi][yi]; if (!sp) return; ropes.push(cyl(v(mx + 0.4, y, s * sp / 2), v(mx + 0.1, y + 3 * k, s * 0.2), 0.018), cyl(v(mx + 0.4, y, s * sp / 2), v(mx - 7 * k, c.deck + 1.2, s * (c.B - 0.6)), 0.018)); });
    }
    // sails
    yy.forEach((y, yi) => {
      const sp = Y[mi][yi]; if (!sp) return;
      const below = yi === 0 ? c.deck + 3.2 : yy[yi - 1] + 0.4;
      const reefed = set === 'storm';
      if (reefed && !(yi === 1 && mi < 2)) { const f = cyl(v(mx + 0.62, y + 0.12, -sp * 0.46), v(mx + 0.62, y + 0.12, sp * 0.46), 0.24 * k, 0.24 * k, 10); furled.push(f); return; }
      const top = y, bot = reefed ? y - (y - below) * 0.45 : below, wTop = sp * 0.94, wBot = yi === 0 ? sp * 1.0 : Math.min(sp * 1.18, Y[mi][yi - 1] * 0.94);
      sails.push({ geo: sailGeo(mx + 0.62, top, bot, wTop, wBot, (reefed ? 0.6 : 1.25) * k), key: 's' + mi + yi });
      if (reefed) furled.push(cyl(v(mx + 0.62, top + 0.1, -sp * 0.46), v(mx + 0.62, top + 0.1, sp * 0.46), 0.14 * k, 0.14 * k, 8));
    });
  });
  // the bowsprit and jib-boom, the stays forward, the spanker gaff aft
  const bx = c.L / 2 - 0.6, by = c.fc + 0.3;
  const bs = v(bx + 11 * k, by + 5.2 * k, 0), jb = v(bx + 18 * k, by + 8.4 * k, 0);
  masts.push(cyl(v(bx - 3, by - 1.2, 0), bs, 0.36 * k, 0.24 * k, 10), cyl(v(bx + 8 * k, by + 3.8 * k, 0), jb, 0.13 * k, 0.07 * k, 8));
  const [fm, mm, zm] = c.masts, f1 = floorY(c, (fm * 2) / c.L) + H[0][0], f2 = f1 + H[0][1], m1 = floorY(c, (mm * 2) / c.L) + H[1][0], m2 = m1 + H[1][1], z1 = floorY(c, (zm * 2) / c.L) + H[2][0];
  ropes.push(cyl(v(fm, f1 - 0.3, 0), v(bx + 3, by + 1.4, 0), 0.07), cyl(v(fm + 0.05, f2, 0), bs, 0.045), cyl(v(fm + 0.05, f2 + H[0][2] * 0.8, 0), jb, 0.03));
  ropes.push(cyl(v(mm, m1 - 0.3, 0), v(fm - 0.6, c.fc + 0.6, 0), 0.07), cyl(v(mm + 0.05, m2, 0), v(fm, f1 + 0.2, 0), 0.045), cyl(v(zm, z1 - 0.3, 0), v(mm - 0.5, c.deck + 1.0, 0), 0.05));
  // martingale and bobstay under the bowsprit
  ropes.push(cyl(bs, v(bx + 1.2, 0.6, 0), 0.04), cyl(jb, v(bx + 11 * k, by + 2.6 * k, 0), 0.025));
  const gaffA = v(zm - 0.3, z1 - 1.0, 0), gaffB = v(zm - 9 * k, z1 + 1.6 * k, 0), boomA = v(zm - 0.3, c.qd + 3.0, 0), boomB = v(zm - 10.5 * k, c.qd + 3.2, 0);
  masts.push(cyl(gaffA, gaffB, 0.1 * k, 0.07 * k, 8), cyl(boomA, boomB, 0.12 * k, 0.09 * k, 8));
  if (set === 'full') {
    sails.push({ geo: triSail(v(fm + 0.1, f2 - 1, 0), bs.clone().add(v(-0.6, 0.3, 0)), v(fm + 3.2 * k, c.fc + 2.0, 0), 0.5), key: 'jib1' });
    sails.push({ geo: triSail(v(fm + 0.1, f2 + H[0][2] * 0.7, 0), jb.clone().add(v(-0.8, 0.2, 0)), bs.clone().add(v(-2.2, -0.2, 0)), 0.45), key: 'jib2' });
    sails.push({ geo: quadSail(gaffA, gaffB, boomB, boomA, 0.5), key: 'spanker' });
  } else furled.push(cyl(gaffA.clone().add(v(0, -0.2, 0)), gaffB.clone().add(v(0, -0.2, 0)), 0.16 * k, 0.12 * k, 8));
  return { masts: mergeGeometries(masts)!, ropes: mergeGeometries(ropes)!, furled: furled.length ? mergeGeometries(furled)! : new THREE.BufferGeometry(), tops: mergeGeometries(tops)!, sails } as Spars;
};
// a square sail hanging under its yard: wider at the foot, bellied forward (the wind is from astern)
const sailGeo = (x: number, top: number, bot: number, wTop: number, wBot: number, belly: number) => {
  const g = new THREE.PlaneGeometry(1, 1, 14, 12); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const s = p.getX(i) + 0.5, t = p.getY(i) + 0.5, w = wBot + (wTop - wBot) * t, y = bot + (top - bot) * t;
    const z = (s - 0.5) * w, b = belly * Math.sin(Math.PI * s) * Math.sin(Math.PI * (0.15 + 0.85 * (1 - t)) * 0.9);
    p.setXYZ(i, x + b, y + 0.12 * Math.sin(Math.PI * s) * (1 - t), z);
  }
  g.computeVertexNormals(); return g;
};
const triSail = (a: THREE.Vector3, b: THREE.Vector3, c2: THREE.Vector3, belly: number) => {
  const N = 10, pos: number[] = [], idx: number[] = [], uv: number[] = [];
  const n = b.clone().sub(a).cross(c2.clone().sub(a)).normalize();
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N - i; j++) { const u = i / N, w = j / N; const q = a.clone().multiplyScalar(1 - u - w).add(b.clone().multiplyScalar(u)).add(c2.clone().multiplyScalar(w)); q.add(n.clone().multiplyScalar(belly * 4 * u * w * (1 - u - w) * 3)); pos.push(q.x, q.y, q.z); uv.push(u, w); }
  let k0 = 0; const row = (i: number) => { let s = 0; for (let r = 0; r < i; r++) s += N - r + 1; return s; };
  for (let i = 0; i < N; i++) for (let j = 0; j < N - i; j++) { const a0 = row(i) + j, b0 = row(i + 1) + j; idx.push(a0, b0, a0 + 1); if (j < N - i - 1) idx.push(b0, b0 + 1, a0 + 1); k0++; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const quadSail = (a: THREE.Vector3, b: THREE.Vector3, c2: THREE.Vector3, d: THREE.Vector3, belly: number) => {
  const g = new THREE.PlaneGeometry(1, 1, 10, 10); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const s = p.getX(i) + 0.5, t = p.getY(i) + 0.5; const top = a.clone().lerp(b, s), bot = d.clone().lerp(c2, s), q = bot.lerp(top, t); q.z += belly * Math.sin(Math.PI * s) * Math.sin(Math.PI * t); p.setXYZ(i, q.x, q.y, q.z); }
  g.computeVertexNormals(); return g;
};
const canvasTex = () => ct('sailcloth', 256, 256, (g, r) => {
  g.fillStyle = '#EEE4CC'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 18) { g.fillStyle = 'rgba(120,100,70,0.28)'; g.fillRect(x, 0, 1.5, 256); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '150,130,100' : '255,255,245'},${r() * 0.12})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 5, 1); }
  g.fillStyle = 'rgba(120,100,70,0.35)'; for (const y of [60, 110]) for (let x = 6; x < 256; x += 12) g.fillRect(x, y, 2, 6);   // reef points
}, { repeat: [1, 1] });

// the red ensign of 1707-1801 (the first Union in the canton), on the staff over the taffrail; it streams and ripples
const ensignTex = () => ct('ensign1707', 512, 256, (g) => {
  g.fillStyle = '#B01E22'; g.fillRect(0, 0, 512, 256);
  const W = 230, H = 128; g.fillStyle = '#1A2A6A'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 22; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke();
  g.fillStyle = '#FFFFFF'; g.fillRect(W / 2 - 20, 0, 40, H); g.fillRect(0, H / 2 - 20, W, 40);
  g.fillStyle = '#C8202A'; g.fillRect(W / 2 - 12, 0, 24, H); g.fillRect(0, H / 2 - 12, W, 24);
});
const Flag: React.FC<{ p: V3; t: number; w: number; h: number; wind: number }> = ({ p, t, w, h, wind }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(w, h, 16, 6), [w, h]);
  const base = useMemo(() => Float32Array.from((geo.attributes.position as THREE.BufferAttribute).array as Float32Array), [geo]);
  const pa = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pa.count; i++) { const x = base[i * 3] + w / 2, y = base[i * 3 + 1]; const k = x / w; pa.setXYZ(i, x * (1 - 0.06 * k), y - 0.12 * k * k * h, Math.sin(x * 1.7 - t * 7 * wind + y * 0.4) * 0.22 * k * wind + Math.sin(x * 3.1 - t * 11) * 0.06 * k); }
  pa.needsUpdate = true; geo.computeVertexNormals();
  return <mesh geometry={geo} position={p}><meshStandardMaterial map={ensignTex()} side={THREE.DoubleSide} roughness={0.8} /></mesh>;
};
// a stern lantern: a gilt bracket, a six-sided horn lantern with a domed top and a finial
const SternLantern: React.FC<{ p: V3; s?: number; on: number }> = ({ p, s = 1, on }) => {
  const gilt = tm('gilt', null, { color: '#D8A848', rough: 0.35, metal: 0.85 });
  return (
    <group position={p} scale={s}>
      <mesh material={tm('lanternHorn2', null, { color: '#FFE0A0', rough: 0.4, emissive: '#FFB050', emi: 3.2 })} material-emissiveIntensity={3.2 * on}><cylinderGeometry args={[0.32, 0.26, 0.8, 6]} /></mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; return <mesh key={i} material={gilt} position={[Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3]}><boxGeometry args={[0.04, 0.84, 0.04]} /></mesh>; })}
      <mesh material={gilt} position={[0, 0.48, 0]}><sphereGeometry args={[0.36, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh material={gilt} position={[0, 0.92, 0]}><coneGeometry args={[0.08, 0.32, 8]} /></mesh>
      <mesh material={gilt} position={[0, -0.48, 0]}><coneGeometry args={[0.26, 0.24, 6]} /></mesh>
      <mesh material={gilt} position={[0, -0.9, 0]}><cylinderGeometry args={[0.05, 0.05, 0.6, 6]} /></mesh>
      {on > 0 && <sprite scale={[3.2 * on, 3.2 * on, 1]}><spriteMaterial map={glowTex()} color="#FFB060" transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>}
    </group>
  );
};
// the lion figurehead (gilt), leaning out over the cutwater, and the head rails
const Lion: React.FC<{ p: V3; s: number }> = ({ p, s }) => {
  const gilt = tm('gilt', null, { color: '#D8A848', rough: 0.35, metal: 0.85 });
  return (
    <group position={p} rotation={[0, 0, -0.55]} scale={s}>
      <mesh material={gilt} position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.42, 1.2, 6, 12]} /></mesh>
      <mesh material={gilt} position={[0.95, 0.35, 0]} castShadow><sphereGeometry args={[0.46, 16, 12]} /></mesh>
      {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return <mesh key={i} material={gilt} position={[0.82, 0.35 + Math.sin(a) * 0.5, Math.cos(a) * 0.5]} rotation={[a, 0, 0]}><coneGeometry args={[0.13, 0.42, 6]} /></mesh>; })}
      <mesh material={gilt} position={[1.32, 0.28, 0]}><sphereGeometry args={[0.2, 10, 8]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} material={gilt} position={[0.6, -0.45, k * 0.3]} rotation={[0, 0, 0.5]}><capsuleGeometry args={[0.12, 0.6, 4, 8]} /></mesh>)}
    </group>
  );
};
// an anchor hanging from the cathead
const Anchor: React.FC<{ p: V3; r: number; s: number }> = ({ p, r, s }) => {
  const iron = tm('anchorIron', null, { color: '#2A2624', rough: 0.6, metal: 0.6 }), wood = tm('anchorStock', null, { color: '#4A3420', rough: 0.8 });
  return (
    <group position={p} rotation={[0, r, 0.15]} scale={s}>
      <mesh material={iron} position={[0, -1.4, 0]}><cylinderGeometry args={[0.09, 0.11, 2.8, 8]} /></mesh>
      <mesh material={iron} position={[0, -2.8, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.75, 0.1, 8, 20, Math.PI]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} material={iron} position={[0, -2.8 + 0.05, k * 0.75]} rotation={[k * 0.5, 0, 0]}><coneGeometry args={[0.24, 0.42, 3]} /></mesh>)}
      <mesh material={wood} position={[0, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}><boxGeometry args={[0.18, 2.6, 0.2]} /></mesh>
      <mesh material={iron} position={[0, 0.15, 0]}><torusGeometry args={[0.18, 0.04, 6, 12]} /></mesh>
    </group>
  );
};

const Ship: React.FC<{ t: number; decks: 1 | 2; set: 'storm' | 'full'; night: boolean; lanterns: number }> = ({ t, decks, set, night, lanterns }) => {
  const c = cfgOf(decks);
  const L = useMemo(() => lofted(c), [c]);
  const R = useMemo(() => rigOf(c, set), [c, set]);
  const hullM = useMemo(() => { const m = tm('hullPaint' + c.L, hullTex(c), { rough: 0.55, bump: 0.6 }); m.side = THREE.FrontSide; return m; }, [c]);
  const inM = tm('bulwarkIn', innerTex(), { rough: 0.7, noBump: true });
  const deckM = tm('shipDeck', deckTex(), { rough: 0.75, bump: 0.5 });
  const sternM = useMemo(() => { const m = new THREE.MeshStandardMaterial({ map: sternTex(c), emissiveMap: sternGlow(c), emissive: new THREE.Color('#FFFFFF'), roughness: 0.5, side: THREE.DoubleSide }); m.name = 'sternM' + c.L; return m; }, [c]);
  sternM.emissiveIntensity = night ? 2.4 : 0.35;
  const spar = tm('spar', null, { color: '#6A4A2A', rough: 0.7 }), black = tm('sparBlack', null, { color: '#1E1A18', rough: 0.6 });
  const rope = tm('rope', null, { color: '#2A2018', rough: 0.9 }), sail = tm('sail', canvasTex(), { rough: 0.85, side: THREE.DoubleSide, noBump: true });
  const furlM = tm('furl', canvasTex(), { color: '#D8CCB0', rough: 0.9, noBump: true });
  const gilt = tm('gilt', null, { color: '#D8A848', rough: 0.35, metal: 0.85 });
  const sx = -c.L / 2, tt = topY(c, -1);
  // the rail caps along both sides (a moulded strip on the top of the side)
  const rails = useMemo(() => [1, -1].map((s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => { const u = -1 + i / 20 * 0.995; return v((u * c.L) / 2, topY(c, u) + 0.06, s * (hb(c, u, topY(c, u)) - 0.04)); })), 120, 0.11, 6, false)), [c]);
  return (
    <group>
      <mesh geometry={L.hull} material={hullM} castShadow receiveShadow />
      <mesh geometry={L.inner} material={inM} receiveShadow />
      <mesh geometry={L.decks} material={deckM} receiveShadow />
      <mesh geometry={L.transom} material={sternM} position={[sx - 0.01, 0, 0]} rotation={[0, -Math.PI / 2, 0]} />
      {rails.map((g, i) => <mesh key={i} geometry={g} material={black} castShadow />)}
      {/* the keel and the stem */}
      <mesh material={black} position={[0, c.keel + 0.15, 0]}><boxGeometry args={[c.L * 0.96, 0.4, 0.3]} /></mesh>
      {/* quarter galleries: glazed boxes on the quarters */}
      {[1, -1].map((s) => (
        <group key={s} position={[sx + 1.5, c.deck + 0.4, s * (hb(c, -0.9, c.deck + 1) + 0.25)]}>
          <mesh material={tm('qgal', null, { color: '#1E2440', rough: 0.5 })} castShadow><boxGeometry args={[2.2, c.two ? 3.4 : 2.0, 0.6]} /></mesh>
          {(c.two ? [0.7, -0.9] : [0.1]).map((y) => <mesh key={y} position={[0, y, s * 0.31]}><planeGeometry args={[1.5, 0.7]} /><meshStandardMaterial color="#2A1A10" emissive="#FFA850" emissiveIntensity={night ? 1.6 : 0.1} side={THREE.DoubleSide} /></mesh>)}
          <mesh material={gilt} position={[0, (c.two ? 1.8 : 1.1), 0]}><sphereGeometry args={[0.55, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        </group>
      ))}
      {/* the break bulkheads under the quarterdeck and the forecastle, with doors */}
      <mesh material={tm('bulkhead', null, { color: '#7A2A20', rough: 0.7 })} position={[-0.35 * c.L / 2, (c.deck + c.qd) / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[2 * hb(c, -0.35, c.deck + 1) - 0.2, c.qd - c.deck]} /></mesh>
      <mesh material={tm('bulkhead', null, { color: '#7A2A20', rough: 0.7 })} position={[0.65 * c.L / 2, (c.deck + c.fc) / 2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[2 * hb(c, 0.65, c.deck + 1) - 0.2, c.fc - c.deck]} /></mesh>
      {/* masts, yards, tops, rigging, sails */}
      <mesh geometry={R.masts} material={spar} castShadow />
      <mesh geometry={R.tops} material={black} castShadow />
      <mesh geometry={R.ropes} material={rope} />
      <mesh geometry={R.furled} material={furlM} castShadow />
      {R.sails.map((s) => <mesh key={s.key} geometry={s.geo} material={sail} castShadow receiveShadow />)}
      {/* the bow: beakhead rails, the lion, the catheads and anchors */}
      <Lion p={[c.L / 2 + 0.9, c.fc - 0.4, 0]} s={c.two ? 1.0 : 0.6} />
      {[1, -1].map((s) => <mesh key={s} material={black} position={[c.L / 2 - 1.6, c.fc + 0.4, s * (hb(c, 0.8, c.fc) + 0.6)]} rotation={[0, s * 0.5, 0]}><boxGeometry args={[0.4, 0.4, 2.2]} /></mesh>)}
      {[1, -1].map((s) => <Anchor key={s} p={[c.L / 2 - 1.4, c.fc + 0.1, s * (hb(c, 0.8, c.fc) + 1.4)]} r={s * 0.3} s={c.two ? 1.0 : 0.8} />)}
      {/* the stern: the taffrail lanterns and the ensign staff */}
      {(c.two ? [-1.9, 0, 1.9] : [0]).map((z, i) => <SternLantern key={i} p={[sx - 0.25, tt + 1.05, z]} s={i === 1 || !c.two ? 1.15 : 0.9} on={lanterns} />)}
      <mesh material={spar} position={[sx - 0.6, tt + 2.6, 0]} rotation={[0, 0, 0.22]}><cylinderGeometry args={[0.07, 0.1, 6.2, 8]} /></mesh>
      <Flag p={[sx - 1.25, tt + 5.0, 0]} t={t} w={c.two ? 7.2 : 5.4} h={c.two ? 3.6 : 2.8} wind={set === 'storm' ? 1.6 : 0.8} />
      {/* deck furniture on the quarterdeck: the double wheel, the binnacle, the skylight, small guns, rope coils, a hen coop */}
      <QuarterDeck c={c} t={t} />
    </group>
  );
};
const QuarterDeck: React.FC<{ c: Cfg; t: number }> = ({ c, t }) => {
  const oak = tm('qdOak', null, { color: '#6A4A2A', rough: 0.6 }), brass = tm('qdBrass', null, { color: '#D0A048', rough: 0.3, metal: 0.9 });
  const gun = tm('gunIron', null, { color: '#1E1C1C', rough: 0.5, metal: 0.6 }), carriage = tm('gunCar', null, { color: '#8A2A1E', rough: 0.7 });
  const y = c.qd, wx = c.two ? -7.2 : -6.3;
  return (
    <group>
      {/* the double wheel on its stand */}
      {[-0.45, 0.45].map((z) => (
        <group key={z} position={[wx, y + 1.25, z]}>
          <mesh material={oak} rotation={[0, 0, t * 0.05]}><torusGeometry args={[0.72, 0.045, 8, 32]} /></mesh>
          {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + t * 0.05; return <mesh key={i} material={oak} position={[Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0]} rotation={[0, 0, a + Math.PI / 2]}><cylinderGeometry args={[0.025, 0.03, i % 5 ? 0.62 : 0.9, 6]} /></mesh>; })}
          <mesh material={brass}><cylinderGeometry args={[0.1, 0.1, 0.12, 12]} /></mesh>
        </group>
      ))}
      <mesh material={oak} position={[wx, y + 1.25, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.08, 0.08, 1.2, 10]} /></mesh>
      {[-0.65, 0.65].map((z) => <mesh key={z} material={oak} position={[wx, y + 0.62, z]} castShadow><boxGeometry args={[0.22, 1.25, 0.14]} /></mesh>)}
      {/* the binnacle, forward of the wheel */}
      <group position={[wx + 1.3, y, 0]}>
        <mesh material={oak} position={[0, 0.55, 0]} castShadow><boxGeometry args={[0.6, 1.1, 0.5]} /></mesh>
        <mesh material={brass} position={[0, 1.15, 0]}><sphereGeometry args={[0.22, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      </group>
      {/* the skylight over the great cabin */}
      <group position={[wx + 2.4, c.two ? y : c.deck, 0]}>
        <mesh material={oak} position={[0, 0.3, 0]} castShadow><boxGeometry args={[1.6, 0.6, 1.4]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[0, 0.75, s * 0.36]} rotation={[s * 0.6, 0, 0]}><boxGeometry args={[1.5, 0.04, 0.85]} /><meshStandardMaterial color="#9AB0C0" roughness={0.1} metalness={0.2} /></mesh>)}
      </group>
      {/* small guns along the rails */}
      {[-13.5, -9.0].map((x) => [1, -1].map((s) => (
        <group key={x + '' + s} position={[x * (c.L / 32), y, s * (hb(c, (x * (c.L / 32) * 2) / c.L, y + 0.5) - 0.9)]} rotation={[0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <mesh material={carriage} position={[0, 0.2, 0]} castShadow><boxGeometry args={[0.5, 0.32, 0.9]} /></mesh>
          {[-0.28, 0.28].map((z) => [-0.32, 0.32].map((xx) => <mesh key={z + '' + xx} material={carriage} position={[xx, 0.1, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.06, 10]} /></mesh>))}
          <mesh material={gun} position={[0, 0.42, 0.25]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.07, 0.11, 1.3, 12]} /></mesh>
        </group>
      )))}
      {/* coiled ropes and a hen coop */}
      {[[-14.4, 1.4], [-14.6, -1.6], [-8.6, 2.0]].map(([x, z], i) => <mesh key={i} position={[x * (c.L / 32), y + 0.06, z]} rotation={[-Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.32, 0.07, 6, 18]} /><meshStandardMaterial color="#8A7050" roughness={0.9} /></mesh>)}
      <group position={[-15.0 * (c.L / 32), y, 0.5]}>
        <mesh material={oak} position={[0, 0.35, 0]} castShadow><boxGeometry args={[0.6, 0.7, 1.8]} /></mesh>
        {Array.from({ length: 7 }, (_, i) => <mesh key={i} material={tm('coopBar', null, { color: '#2A1E14', rough: 0.8 })} position={[0.31, 0.38, -0.75 + i * 0.25]}><boxGeometry args={[0.02, 0.5, 0.03]} /></mesh>)}
      </group>
      {/* the hammock nettings along the quarterdeck rails */}
      {[1, -1].map((s) => <mesh key={s} position={[-c.L / 4 - 1.2, topY(c, -0.7) + 0.32, s * (hb(c, -0.7, topY(c, -0.7)) - 0.15)]} castShadow><boxGeometry args={[c.L * 0.3, 0.5, 0.4]} /><meshStandardMaterial color="#CFC2A0" roughness={0.95} /></mesh>)}
    </group>
  );
};

// ---------------------------------------------------------------- the water
export const _rippleNormal = () => ct('rippleN', 512, 512, (g) => {
  const im = g.createImageData(512, 512), H = (x: number, y: number) => {
    const u = (x / 512) * Math.PI * 2, w = (y / 512) * Math.PI * 2;
    return Math.sin(u * 3 + w * 2) * 0.5 + Math.sin(u * 7 - w * 5 + 1) * 0.3 + Math.sin(u * 13 + w * 11 + 2) * 0.18 + Math.sin(-u * 17 + w * 19 + 4) * 0.1 + Math.sin(u * 29 + w * 23) * 0.06;
  };
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * 6, dy = (H(x, y + 1) - H(x, y - 1)) * 6, l = Math.hypot(dx, dy, 1), i = (y * 512 + x) * 4;
    im.data[i] = (-dx / l * 0.5 + 0.5) * 255; im.data[i + 1] = (-dy / l * 0.5 + 0.5) * 255; im.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}, { srgb: false, repeat: [1, 1] });
type SeaLook = { amp: number; deep: string; sky: string; far: string; glint: string; glintDir: V3; foam: number };
const LOOK: Record<'storm' | 'moon' | 'dawn', SeaLook> = {
  storm: { amp: 0.72, deep: '#0C1430', sky: '#3A4478', far: '#1A2046', glint: '#9AA8E8', glintDir: [0.3, 0.5, -0.8], foam: 1 },
  moon: { amp: 0.26, deep: '#0A1638', sky: '#4A5A9A', far: '#1E2A5A', glint: '#E8ECFF', glintDir: [0.45, 0.32, -0.83], foam: 0.12 },
  dawn: { amp: 0.32, deep: '#24305A', sky: '#E8A890', far: '#C8908A', glint: '#FFD8A0', glintDir: [0.62, 0.08, -0.78], foam: 0.15 },
};
const SEA_VS = `#include <common>
uniform float uT, uAmp; uniform vec2 uC, uShip, uShipAx; uniform float uShipH, uShipL, uShipB; varying float vFar; varying float vCrest; varying vec2 vW;
float sw(vec2 p, float t){
  return 1.0 * sin(dot(p, vec2(0.135, 0.06)) + 1.15 * t) + 0.55 * sin(dot(p, vec2(-0.09, 0.24)) + 1.6 * t + 1.3) + 0.3 * sin(dot(p, vec2(0.4, 0.31)) + 2.4 * t + 2.1) + 0.16 * sin(dot(p, vec2(-0.55, 0.62)) + 3.1 * t + 4.0);
}
float hgt(vec2 p, float t){
  vec2 d = p - uShip; vec2 a = vec2(dot(d, uShipAx), dot(d, vec2(-uShipAx.y, uShipAx.x)));
  float e = length(vec2(a.x / (uShipL * 0.5 + 3.0), a.y / (uShipB + 3.0)));
  float h = sw(p, t) * uAmp;
  return mix(uShipH, h, smoothstep(0.75, 1.35, e));
}`;
const Water: React.FC<{ t: number; cam: V3; look: SeaLook }> = ({ t, cam, look }) => {
  const M = useMemo(() => {
    const n = null;
    const m = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.22, metalness: 0.0 });
    m.name = 'seaWater';
    const U = { uT: { value: 0 }, uAmp: { value: 1 }, uC: { value: new THREE.Vector2() }, uShip: { value: new THREE.Vector2() }, uShipAx: { value: new THREE.Vector2(1, 0) }, uShipH: { value: 0 }, uShipL: { value: 36 }, uShipB: { value: 5 },
      uDeep: { value: new THREE.Color() }, uSky: { value: new THREE.Color() }, uFar: { value: new THREE.Color() }, uGlint: { value: new THREE.Color() }, uGDir: { value: new THREE.Vector3() }, uFoam: { value: 1 } };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', SEA_VS)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec2 wp = position.xz + uC; float fade = 1.0 - smoothstep(140.0, 240.0, length(position.xz));
          float hh = hgt(wp, uT); transformed.y += hh * fade; vFar = smoothstep(60.0, 380.0, length(position.xz)); vCrest = (hh / max(uAmp, 0.001)) * fade; vW = wp;`)
        .replace('#include <beginnormal_vertex>', `vec2 wq = position.xz + uC; float e = 0.6;
          float hx = hgt(wq + vec2(e, 0.0), uT) - hgt(wq - vec2(e, 0.0), uT), hz = hgt(wq + vec2(0.0, e), uT) - hgt(wq - vec2(0.0, e), uT);
          vec3 objectNormal = normalize(vec3(-hx / (2.0 * e), 1.0, -hz / (2.0 * e)));`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uDeep, uSky, uFar, uGlint, uGDir; uniform float uFoam, uT; varying float vFar; varying float vCrest; varying vec2 vW;
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          diffuseColor.rgb = uDeep;`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          {
            // ripples: three octaves of rotated value noise, their slopes tipping the normal; faded with distance so they never alias
            float dist = length(vViewPosition), fadeR = 1.0 - smoothstep(30.0, 140.0, dist);
            vec2 p1 = mat2(0.8, -0.6, 0.6, 0.8) * vW * 0.55 + vec2(uT * 0.35, uT * 0.2), p2 = mat2(0.34, 0.94, -0.94, 0.34) * vW * 1.45 - vec2(uT * 0.5, -uT * 0.3), p3 = mat2(-0.5, 0.87, -0.87, -0.5) * vW * 3.7 + vec2(uT * 0.9, 0.0);
            float e = 0.07;
            float hx = (vn(p1 + vec2(e, 0.0)) - vn(p1 - vec2(e, 0.0))) * 0.55 + (vn(p2 + vec2(e, 0.0)) - vn(p2 - vec2(e, 0.0))) * 0.3 * fadeR + (vn(p3 + vec2(e, 0.0)) - vn(p3 - vec2(e, 0.0))) * 0.15 * fadeR;
            float hz = (vn(p1 + vec2(0.0, e)) - vn(p1 - vec2(0.0, e))) * 0.55 + (vn(p2 + vec2(0.0, e)) - vn(p2 - vec2(0.0, e))) * 0.3 * fadeR + (vn(p3 + vec2(0.0, e)) - vn(p3 - vec2(0.0, e))) * 0.15 * fadeR;
            vec3 pert = (viewMatrix * vec4(-hx * 2.4, 0.0, -hz * 2.4, 0.0)).xyz;
            normal = normalize(normal + pert * (0.35 + 0.65 * (1.0 - smoothstep(60.0, 300.0, dist))));
          }`)
        .replace('#include <opaque_fragment>', `
          vec3 V = normalize(vViewPosition); vec3 Nw = normal;
          float fr = pow(1.0 - clamp(dot(V, Nw), 0.0, 1.0), 4.0);
          outgoingLight = mix(outgoingLight, uSky, clamp(0.06 + fr * 0.8, 0.0, 0.75));
          // the glitter path: the Moon or the sun reflected in the ripples
          vec3 Ld = normalize((viewMatrix * vec4(uGDir, 0.0)).xyz); vec3 Rr = reflect(-V, Nw);
          float dl = max(dot(Rr, Ld), 0.0); float spk = step(0.7, vn(vW * 2.2 + vec2(uT * 1.7, -uT * 1.1)));
          float gl = pow(dl, 26.0) * 0.45 + pow(dl, 180.0) * 5.0 * (0.25 + 0.75 * spk);
          outgoingLight += uGlint * gl;
          // whitecaps on the crests, streaked by the wind
          float n1 = vn(vW * vec2(0.35, 0.9) + vec2(uT * 0.6, 0.0)), n2 = vn(vW * 1.7 + vec2(0.0, uT * 0.9));
          float lace = smoothstep(0.38, 0.62, vn(vW * vec2(4.2, 6.5) + vec2(uT * 0.5, 0.0))) * smoothstep(0.25, 0.55, vn(vW * 11.0 - vec2(0.0, uT * 0.7)));
          float cap = smoothstep(1.25, 1.7, vCrest + n1 * 0.7 - 0.2) * uFoam * smoothstep(0.4, 0.8, n2) * (0.25 + 0.75 * lace);
          float streak = smoothstep(0.72, 0.92, vn(vW * vec2(0.08, 1.4) + 3.0)) * 0.22 * uFoam * smoothstep(0.3, 0.7, n1);
          outgoingLight = mix(outgoingLight, vec3(0.86, 0.9, 0.98) * (0.45 + 0.55 * dot(uSky, vec3(0.33))), clamp(cap + streak * (0.3 + vCrest * 0.4), 0.0, 0.9));
          outgoingLight = mix(outgoingLight, uFar, vFar * 0.7);
          #include <opaque_fragment>`);
    };
    return { m, U, n };
  }, []);
  const cx = Math.round(cam[0] / 6) * 6, cz = Math.round(cam[2] / 6) * 6;
  const sh = shipAt(t), c = cfgOf(sh.decks);
  M.U.uT.value = t; M.U.uAmp.value = look.amp; M.U.uC.value.set(cx, cz);
  M.U.uShip.value.set(sh.p[0], sh.p[2]); M.U.uShipAx.value.set(Math.cos(sh.yaw), -Math.sin(sh.yaw)); M.U.uShipH.value = sh.p[1] * 0.85; M.U.uShipL.value = c.L; M.U.uShipB.value = c.B;
  M.U.uDeep.value.set(look.deep); M.U.uSky.value.set(look.sky); M.U.uFar.value.set(look.far); M.U.uGlint.value.set(look.glint); M.U.uGDir.value.set(...look.glintDir).normalize(); M.U.uFoam.value = look.foam;
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(520, 520, 300, 300); g.rotateX(-Math.PI / 2); return g; }, []);
  return (
    <group>
      <mesh geometry={geo} material={M.m} position={[cx, 0, cz]} receiveShadow />
      <mesh material={M.m} position={[cx, -0.3, cz]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[255, 6000, 64, 1]} /></mesh>
    </group>
  );
};
// foam where the hull meets the water, the bow wave, and the wake streaming astern (all in the ship's frame, at the waterline)
const foamTex = () => ct('shipFoam', 1024, 128, (g, r) => {
  g.clearRect(0, 0, 1024, 128);
  for (let i = 0; i < 3200; i++) { const x = r() * 1024, y = 64 + (r() - 0.5) * 90 * r(); g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.55})`; g.beginPath(); g.ellipse(x, y, 2 + r() * 10, 1 + r() * 3, 0, 0, 7); g.fill(); }
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.6)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = gr; g.fillRect(0, 0, 1024, 128); g.globalCompositeOperation = 'source-over';
}, { repeat: [1, 1] });
const HullFoam: React.FC<{ c: Cfg; t: number; o: number }> = ({ c, t, o }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = []; const N = 80;
    for (let i = 0; i <= N; i++) { const u = -1 + (2 * i) / N; pts.push(v((u * c.L) / 2, 0.05, hb(c, u, 0.05) + 0.2)); }
    for (let i = N; i >= 0; i--) { const u = -1 + (2 * i) / N; pts.push(v((u * c.L) / 2, 0.05, -hb(c, u, 0.05) - 0.2)); }
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    pts.forEach((p, i) => { const out = p.clone().setY(0).normalize().multiplyScalar(1.6); pos.push(p.x - out.x * 0.3, 0.06, p.z - Math.sign(p.z) * 0.3, p.x + out.x, 0.06, p.z + Math.sign(p.z) * 1.6); uv.push(i / 20, 0.15, i / 20, 0.9); });
    for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  }, [c]);
  const tex = useMemo(() => { const x = foamTex().clone(); x.wrapS = THREE.RepeatWrapping; x.needsUpdate = true; return x; }, []);
  tex.offset.x = -t * 0.35;
  return (
    <group>
      <mesh geometry={geo} renderOrder={3}><meshBasicMaterial map={tex} transparent opacity={0.75 * o} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      {/* the wake: two widening trails astern */}
      {[1, -1].map((s) => <mesh key={s} position={[-c.L / 2 - 14, 0.08, s * 2.2]} rotation={[-Math.PI / 2, 0, s * 0.08]} renderOrder={3}><planeGeometry args={[30, 5]} /><meshBasicMaterial map={tex} transparent opacity={0.55 * o} depthWrite={false} /></mesh>)}
    </group>
  );
};

// ---------------------------------------------------------------- the sky: one shader (gradient, clouds, stars, the glow round the light)
const SKY_FS = `uniform vec3 uZen, uHor, uLow, uCloud, uCloudLit, uGlow; uniform vec3 uLd; uniform float uCover, uStars, uT, uFlash; varying vec3 vD;
float hs(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453), b = fract(sin(dot(i + vec2(1, 0), vec2(127.1, 311.7))) * 43758.5453), c = fract(sin(dot(i + vec2(0, 1), vec2(127.1, 311.7))) * 43758.5453), d = fract(sin(dot(i + vec2(1, 1), vec2(127.1, 311.7))) * 43758.5453); return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vD); float el = d.y;
  vec3 col = mix(uHor, uZen, smoothstep(0.0, 0.55, el));
  col = mix(uLow, col, smoothstep(-0.2, 0.03, el));
  float ld = max(dot(d, normalize(uLd)), 0.0);
  col += uGlow * (pow(ld, 8.0) * 0.6 + pow(ld, 64.0) * 1.2) * smoothstep(-0.1, 0.05, el);
  // stars
  vec3 q = floor(d * 380.0); float st = hs(q); float sv = step(0.9975 - 0.002 * uStars, st) * uStars * smoothstep(0.02, 0.2, el);
  col += vec3(0.9, 0.92, 1.0) * sv * (0.6 + 0.8 * hs(q + 1.0));
  // clouds: a deck of fbm over the dome, lit on the side toward the light
  vec2 cp = d.xz / max(el + 0.18, 0.05) * 1.3 + vec2(uT * 0.02, 0.0);
  float cl = fbm(cp * 0.9); float cov = smoothstep(1.0 - uCover, 1.0 - uCover + 0.32, cl) * smoothstep(-0.05, 0.12, el);
  float lit = clamp(fbm(cp * 0.9 + normalize(uLd).xz * 0.12) - cl + 0.5, 0.0, 1.0);
  vec3 cc = mix(uCloud, uCloudLit, pow(lit, 1.6) * (0.4 + 0.6 * pow(ld, 2.0)));
  col = mix(col, cc, cov * 0.92);
  col += vec3(0.75, 0.8, 1.0) * uFlash * (0.4 + cov);
  gl_FragColor = vec4(col, 1.0);
}`;
const SKY_VS = `varying vec3 vD; void main(){ vD = position; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w * 0.99999; }`;
type SkyLook = { zen: string; hor: string; low: string; cloud: string; cloudLit: string; glow: string; ld: V3; cover: number; stars: number };
const SKY: Record<'storm' | 'moon' | 'dawn', SkyLook> = {
  storm: { zen: '#0C1030', hor: '#2A3060', low: '#141A3A', cloud: '#1A1E3A', cloudLit: '#5A64A0', glow: '#3A4890', ld: [0.3, 0.5, -0.8], cover: 0.78, stars: 0.15 },
  moon: { zen: '#0A1238', hor: '#2C3C7A', low: '#1A2454', cloud: '#262E5C', cloudLit: '#A8B4E8', glow: '#5A6AC0', ld: [0.45, 0.32, -0.83], cover: 0.34, stars: 1.0 },
  dawn: { zen: '#4A4C9A', hor: '#F4B088', low: '#C8907A', cloud: '#8A6A8A', cloudLit: '#FFD0A0', glow: '#FFC080', ld: [0.62, 0.08, -0.78], cover: 0.42, stars: 0.08 },
};
const Sky: React.FC<{ t: number; cam: V3; look: SkyLook; flash: number }> = ({ t, cam, look, flash }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uCloud: { value: new THREE.Color() }, uCloudLit: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uLd: { value: new THREE.Vector3() }, uCover: { value: 0.5 }, uStars: { value: 0 }, uT: { value: 0 }, uFlash: { value: 0 } } }), []);
  const u = mat.uniforms;
  // raw sRGB numbers: the light kit converts a custom shader's output from sRGB to linear itself
  const raw = (k: string, hex: string) => (u[k].value as THREE.Color).setHex(parseInt(hex.slice(1), 16), THREE.LinearSRGBColorSpace);
  raw('uZen', look.zen); raw('uHor', look.hor); raw('uLow', look.low); raw('uCloud', look.cloud); raw('uCloudLit', look.cloudLit); raw('uGlow', look.glow);
  (u.uLd.value as THREE.Vector3).set(...look.ld); u.uCover.value = look.cover; u.uStars.value = look.stars; u.uT.value = t; u.uFlash.value = flash;
  return <mesh material={mat} position={cam} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[900, 48, 24]} /></mesh>;
};
// the Moon (S14), or the sun on the horizon (dawn): a disc and a glow far out along the light direction
const Orb: React.FC<{ cam: V3; dir: V3; col: string; r: number; glow: number; tex?: boolean }> = ({ cam, dir, col, r, glow }) => {
  const d = new THREE.Vector3(...dir).normalize().multiplyScalar(800);
  const p: V3 = [cam[0] + d.x, cam[1] + d.y, cam[2] + d.z];
  return (
    <group position={p}>
      <mesh onUpdate={(m) => m.lookAt(...cam)} renderOrder={-9}><circleGeometry args={[r, 48]} /><meshBasicMaterial color={col} fog={false} toneMapped={false} depthWrite={false} /></mesh>
      <sprite scale={[r * glow, r * glow, 1]} renderOrder={-8}><spriteMaterial map={glowTex()} color={col} transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} /></sprite>
    </group>
  );
};
// rain past the lens in the storm: streaks in a box that travels with the camera
const Rain: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const N = 900;
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(0.012, 0.75); return g; }, []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#C8D0F0', transparent: true, opacity: 0.32, depthWrite: false, fog: false }), []);
  const ref = useMemo(() => { const m = new THREE.InstancedMesh(geo, mat, N); m.frustumCulled = false; return m; }, [geo, mat]);
  const o = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const fx = rnd(i * 3.1) * 24 - 12, fz = rnd(i * 7.3) * 24 - 12, speed = 11 + rnd(i) * 4;
    const y = 14 - (((t * speed + rnd(i * 1.7) * 18) % 18));
    o.position.set(cam[0] + fx, cam[1] - 4 + y, cam[2] + fz); o.rotation.set(0, Math.atan2(-fx, -fz), 0.22); o.updateMatrix(); ref.setMatrixAt(i, o.matrix);
  }
  ref.instanceMatrix.needsUpdate = true;
  return <primitive object={ref} renderOrder={5} />;
};
// spray: a burst of droplets thrown up and falling back (S5, on the hit), and the bow's spray as she pitches (storm)
const Spray: React.FC<{ p: V3; t: number; at: number; n: number; up: number; spread: number; dir?: V3 }> = ({ p, t, at, n, up, spread, dir = [0, 0, 0] }) => {
  const mat = useMemo(() => new THREE.SpriteMaterial({ map: glowTex(), color: '#EEF2FF', transparent: true, depthWrite: false, opacity: 0.85 }), []);
  const dt = t - at; if (dt < 0 || dt > 2.4) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(i * 1.3) * Math.PI * 2, s = spread * (0.3 + rnd(i * 2.9) * 0.7), vu = up * (0.5 + rnd(i * 4.1) * 0.6);
        const x = p[0] + (Math.cos(a) * s + dir[0]) * dt, z = p[2] + (Math.sin(a) * s + dir[2]) * dt, y = p[1] + vu * dt - 4.9 * dt * dt;
        if (y < -0.2) return null;
        const sz = (0.12 + rnd(i * 5.7) * 0.42) * (1 + dt * 0.6);
        return <sprite key={i} position={[x, y, z]} scale={[sz, sz, 1]} material={mat} />;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- the lights per shot
const lookOf = (t: number): 'storm' | 'moon' | 'dawn' => { const p = palIdOf(t); return p === 'storm' ? 'storm' : p === 'moon' ? 'moon' : 'dawn'; };
const flashAt = (t: number) => { const n = shotNo(t); if (n !== 1 && n !== 5) return 0; const fl = (at: number) => { const d = t - at; return d < 0 || d > 0.4 ? 0 : (d < 0.05 ? 1 : 0.6 * Math.exp(-(d - 0.05) * 9)) + (d > 0.12 && d < 0.17 ? 0.7 : 0); }; return n === 1 ? fl(0.55) : fl(T.rocks - 0.35); };
export const seaFx = (t: number): Fx[] => {
  const n = shotNo(t), lk = lookOf(t), sh = shipAt(t), c = cfgOf(sh.decks), fl = flashAt(t);
  const lant = shipWorld([-c.L / 2 - 0.4, topY(c, -1) + 1.2, 0], t);
  if (lk === 'storm') {
    if (n === 5) { const bow = shipWorld([c.L / 2 + 2, c.fc + 4, 0], t); return [
      { pos: [bow[0] + 8, bow[1] + 16, bow[2] + 10], col: '#9AA8F0', i: 160 + 2400 * fl, rim: 2.5, shadow: true, cardCol: '#C8D0FF' },
      { pos: [bow[0] - 4, bow[1] - 2, bow[2] + 9], col: '#6878C8', i: 30 },
    ]; }
    return [
      { pos: lant, col: '#FFB060', i: 14, rim: 2.5, shadow: true, cardCol: '#FFE0B8' },
      { pos: [lant[0] - 12, lant[1] + 22, lant[2] + 14], col: '#8A98E8', i: 200 + 3000 * fl, rim: 1.5 },
    ];
  }
  if (lk === 'moon') return [
    { pos: [sh.p[0] + 0.45 * 34, 0.32 * 34 + 4, sh.p[2] - 0.83 * 34], col: '#B8C4FF', i: 900, rim: 2.5, shadow: true, cardCol: '#D8DEFF' },
    { pos: lant, col: '#FFB060', i: 10, rim: 1.5 },
  ];
  // dawn: the low sun off the starboard bow, a violet sky fill from the other side
  const at = n === 26 ? shipWorld([-12, QD_Y + 1.5, 0], t) : sh.p;
  return [
    { pos: [at[0] + 0.62 * 34, at[1] + 0.12 * 34 + 2, at[2] - 0.78 * 34], col: '#FFC890', i: 3600, rim: 3, shadow: true, cardCol: '#FFE6C8' },
    { pos: [at[0] - 18, at[1] + 14, at[2] + 20], col: '#9A90E0', i: 260 },
  ];
};

// ---------------------------------------------------------------- the set
export const Sea: React.FC<{ t: number; cam: V3; actors?: Actor[] }> = ({ t, cam, actors = [] }) => {
  const n = shotNo(t), lk = lookOf(t), sh = shipAt(t), c = cfgOf(sh.decks), fl = flashAt(t);
  const sea = LOOK[lk], sky = SKY[lk];
  const euler = new THREE.Euler(sh.roll, sh.yaw, sh.pitch, 'YZX');
  const bowWorld = shipWorld([c.L / 2 + 1.2, 0.4, 0], t);
  // S26: K1, Kendall's copy of H4, in Cook's right hand at his chest
  const cook = n === 26 ? actors.find((a) => a.id.startsWith('cook')) : undefined;
  const k1 = cook ? (() => { const R = handWorld(cook, cam, 'R', 0.07); const p: V3 = [R[0], R[1] + 0.085, R[2]]; return { p, r: [-0.35, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0] as V3 }; })() : null;
  return (
    <group>
      <Sky t={t} cam={cam} look={sky} flash={fl} />
      {lk === 'moon' && <Orb cam={cam} dir={sky.ld} col="#F2F0E6" r={16} glow={9} />}
      {lk === 'dawn' && <Orb cam={cam} dir={sky.ld} col="#FFE2B0" r={22} glow={14} />}
      {lk === 'storm' && <Orb cam={cam} dir={sky.ld} col="#C8D0FF" r={10} glow={16} />}
      <Water t={t} cam={cam} look={sea} />
      <group position={sh.p} rotation={euler}>
        <Ship t={t} decks={sh.decks} set={lk === 'storm' ? 'storm' : 'full'} night={lk !== 'dawn'} lanterns={lk === 'dawn' ? 0.15 : 1} />
        <HullFoam c={c} t={t} o={lk === 'storm' ? 1 : 0.55} />
      </group>
      {/* the storm: rain at the lens; spray over the bow as she plunges */}
      {lk === 'storm' && <Rain t={t} cam={cam} />}
      {lk === 'storm' && n !== 5 && [0.2, 2.6].map((a, i) => <Spray key={i} p={bowWorld} t={t} at={a} n={120} up={7} spread={3} dir={[2, 0, 0]} />)}
      {n === 5 && <Rocks t={t} />}
      {k1 && <H4 p={k1.p} rot={k1.r} s={1.5} clockS={6 * 3600 + 12 * 60 + t} glow={0.05} />}
      {n === 5 && <Spray p={[bowWorld[0] + 0.5, 1.0, bowWorld[2]]} t={t} at={T.rocks + 0.06} n={260} up={11} spread={5} dir={[1.5, 0, 0]} />}
    </group>
  );
};
// the reef she strikes (S5): dark, wet, jagged rocks, the swell breaking white round them
const Rocks: React.FC<{ t: number }> = ({ t }) => {
  const R: [number, number, number, number, number][] = [
    [ROCKS[0] - 1.6, ROCKS[2], 2.4, 1.6, 1], [ROCKS[0] + 1.8, ROCKS[2] - 2.5, 3.2, 3.4, 2], [ROCKS[0] + 3.5, ROCKS[2] + 2.2, 2.6, 2.2, 3], [ROCKS[0] + 0.6, ROCKS[2] + 4.6, 1.8, 1.2, 4],
    [ROCKS[0] + 5.6, ROCKS[2] - 0.4, 3.6, 4.2, 5], [ROCKS[0] + 6.4, ROCKS[2] + 4.0, 1.4, 0.9, 6], [ROCKS[0] + 4.6, ROCKS[2] + 6.6, 1.6, 1.4, 7], [ROCKS[0] + 7.6, ROCKS[2] + 7.0, 1.1, 0.8, 8],
  ];
  return (
    <group>
      {R.map(([x, z, s, h, seed]) => <Rock key={seed} p={[x, -0.6, z]} s={[s, h, s * 0.8]} seed={seed + 30} col="#2E2A30" r={seed} />)}
      {R.map(([x, z, s, , seed]) => { const u = ((t * 0.5 + seed * 0.23) % 1); return (
        <group key={'f' + seed} position={[x, 0.25, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh renderOrder={3}><ringGeometry args={[s * 0.9, s * 1.25, 24]} /><meshBasicMaterial color="#F2F6FF" transparent opacity={0.6} depthWrite={false} /></mesh>
          <mesh renderOrder={3}><ringGeometry args={[s * (1.2 + u * 0.8), s * (1.3 + u * 0.8), 24]} /><meshBasicMaterial color="#F2F6FF" transparent opacity={0.45 * (1 - u)} depthWrite={false} /></mesh>
        </group>); })}
    </group>
  );
};
