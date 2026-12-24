// THE CONTRACT: timing, layout, palettes, the plane, the car, the truck and the camera. Every other file reads its numbers from here.
// "They painted this plane's tires while it was still in the air" (Las Vegas, 4 Dec 1958 - 7 Feb 1959). Places on one long x axis:
//   air     the Mojave desert with a straight road in it   origin x = 0       (the plane always flies toward +x; its right side is +z)
//   canyon  a desert canyon at first light                 origin x = 4000
//   strip   the casino from outside, 1958                  origin x = 6000
//   floor   the empty casino floor                         origin x = 7000
//   field   the airfield: runway, hangar, record board     origin x = 8000
import words from './words.json';

export const FPS = 60;
export const BASE_FPS = 30;   // the acting, blinks and camera jolts are written on a 30 fps grid
const WD = words as { w: string; s: number; e: number }[];
export const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.15) * FPS) / FPS;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const sprog = (t: number, a: number, b: number) => smooth(prog(t, a, b));
export type V3 = [number, number, number];
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const cutAt = (t: number) => (Math.floor(t * FPS) + 0.5) / FPS;

// ---------- shots ----------
export type SetId = 'air' | 'canyon' | 'strip' | 'floor' | 'field';
export type PalId = 'day' | 'neon' | 'floor' | 'clear' | 'night' | 'predawn' | 'dark' | 'gold' | 'whatif';
export const SHOTS: [number, SetId, PalId, string][] = [
  [0, 'air', 'day', 'S1 flash-forward: a plane metres above a speeding car; a man in the car paints its wheel'],
  [12, 'strip', 'neon', 'S2 back in 1958: a casino with half its sign dead and an empty car park'],
  [15, 'floor', 'floor', 'S3 the empty casino floor, the worried owner'],
  [21, 'floor', 'floor', 'S4 (same take) the slot machine repairman gets up with an idea'],
  [28, 'air', 'clear', 'S5 the little plane with the hotel name flies past'],
  [44, 'field', 'day', 'S6 the airfield: the board says RECORD 50 DAYS'],
  [49, 'field', 'day', 'S7 (same take) three crosses on the board, a smoking plane'],
  [57, 'air', 'day', 'S8 low over the speeding car'],
  [69, 'air', 'day', 'S9 (same take) the brush on the wheel'],
  [75, 'air', 'day', 'S10 (same take) the plane climbs away with its white stripes'],
  [79, 'air', 'clear', 'S11 the open cabin: one flies, one sleeps'],
  [88, 'air', 'clear', 'S12 the truck races underneath, the hose goes up'],
  [102, 'air', 'night', 'S13 day 36: the pilot nods off'],
  [108, 'air', 'night', 'S14 (same take) far out: a plane that nobody flies'],
  [115, 'canyon', 'predawn', 'S15 he wakes up beside a canyon wall'],
  [121, 'air', 'dark', 'S16 day 39: the cabin lamp dies'],
  [128, 'air', 'dark', 'S17 (same take) the hand pump'],
  [135, 'air', 'gold', 'S18 day 50: the record'],
  [141, 'air', 'gold', 'S19 (same take) and on, day after day'],
  [145, 'field', 'clear', 'S20 the landing'],
  [151, 'field', 'clear', 'S21 everyone looks at the wheel'],
  [156, 'field', 'whatif', 'S22 if he had cheated: the wheel hits the runway, the paint is scraped off'],
  [164, 'field', 'clear', 'S23 the real wheel: perfect stripes'],
  [170, 'air', 'gold', 'S24 above the desert'],
  [175, 'air', 'gold', 'S25 (same take) unbeaten'],
  [181, 'air', 'day', 'S26 the frame of S1 again'],
  [194, 'air', 'day', 'S27 (same take) the closing question'],
];
const SHOT_WORDS = SHOTS.map((x) => x[0]);
let CUTS_: number[] | null = null;
export const CUTS = () => (CUTS_ ??= SHOT_WORDS.map((i) => (i === 0 ? 0 : cutAt(s(i) - 0.08))));
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const setOf = (t: number): SetId => SHOTS[shotNo(t) - 1][1];
export const palIdOf = (t: number): PalId => SHOTS[shotNo(t) - 1][2];
export const SOFT = new Set([4, 7, 9, 10, 14, 17, 19, 25, 27]);   // not cuts: the camera flows on
export const takeOf = (n: number): number => (SOFT.has(n) ? takeOf(n - 1) : n);
export const HARD_CUTS = () => CUTS().filter((_, i) => !SOFT.has(i + 1));

export const takeStart = (t: number) => cutOf(takeOf(shotNo(t)));
export const T = {
  painted: s(1), tires1: s(4), air1: s(11), back: s(12), y58: s(14), strug: s(20), its: s(21), idea: s(27), put: s(28), name: s(30), longer: s(39), ever: s(42),
  record: s(45), fifty: s(47), tried: s(50), three1: s(51), failed: s(54), three2: s(55), low: s(61), car: s(65), paints: s(69), stripes: s(71), why: s(76), tires2: s(78),
  two: s(79), one1: s(84), one2: s(86), sleeps: s(87), twice: s(88), truck: s(92), sends: s(96), hose: s(101), d36: s(102), falls: s(106), asleep: s(107), over: s(109), nobody: s(112),
  wakes: s(116), canyon: s(120), d39: s(121), power: s(124), dies: s(125), heat: s(127), pump: s(130), hand: s(134), d50: s(135), brk: s(138), rec2: s(140), keep: s(143),
  after: s(145), land: s(150), checks: s(153), tires3: s(155), secret: s(157), landing: s(158), scraped: s(161), but: s(164), single: s(168), scratch: s(169),
  they: s(170), ground: s(174), beaten: s(178), thats: s(181), paint2: s(184), air2: s(193), did: s(194), fox: s(198), end: e(198),
};

// ---------- places ----------
export const AIR: V3 = [0, 0, 0], CANY: V3 = [4000, 0, 0], STRIP: V3 = [6000, 0, 0], FLOOR: V3 = [7000, 0, 0], FIELD: V3 = [8000, 0, 0];
export const K_ = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
const nz = (x: number, z: number) => Math.sin(x * 0.031 + 1.3) * Math.sin(z * 0.027 + 0.4) * 0.55 + Math.sin(x * 0.083 + z * 0.061) * 0.25 + Math.sin(x * 0.21 - z * 0.17) * 0.1;
export const desertY = (x: number, z: number) => { const a = Math.abs(z), k = smooth((a - 13) / 45); return k * (2.4 + 5.5 * nz(x, z)) * (0.6 + 0.8 * smooth((a - 60) / 90)); };
// the canyon: a stepped wall on the far side (-z), a deep floor, a far rim behind the camera
export const canyonY = (x: number, z: number) => {
  const edge = -9.5 + 2.6 * Math.sin(x * 0.045 + 0.8) + 1.1 * Math.sin(x * 0.13), d = edge - z;   // > 0 inside the wall
  const step = (u: number) => { const f = u - Math.floor(u); return Math.floor(u) + smooth(f / 0.35); };
  const h = -46 + 62 * clamp(step(clamp((d + 5) / 26) * 7) / 7 + 0.02 * nz(x * 4, z * 5));
  const far = z > 40 ? 46 * smooth((z - 40) / 30) : 0; return h + far + (d > 24 ? 3 * nz(x * 1.4, z * 1.4) : 0);
};

// ---------- the plane: p = the point on the ground plane under the main wheels, wheels' bottoms at y = 0 ----------
export type BoatState = { p: V3; yaw: number; pitch: number; roll: number; speed: number; spin?: number } | null;
export const WHEEL = { x: -0.25, y: 0.4, z: 1.3, r: 0.4 };   // the right main wheel, in the plane's frame
export const GEAR_NOSE = { x: 2.15, y: 0.34 };
const bob = (t: number, a = 1): [number, number, number] => [a * (0.05 * Math.sin(t * 1.7) + 0.03 * Math.sin(t * 3.1 + 1)), a * (0.012 * Math.sin(t * 1.3)), a * (0.02 * Math.sin(t * 1.1 + 0.6))];
const CH_V = 24;   // the speed of the low chase, m/s
export const CHASE_Y = 2.02;
export const planeAt = (t: number): BoatState => {
  const n = shotNo(t), k = takeOf(n), dt = t - cutOf(k), [by, bp, br] = bob(t);
  const st = (x: number, y: number, z = 0, o: Partial<NonNullable<BoatState>> = {}): BoatState => ({ p: [x, y + by, z], yaw: 0, pitch: 0.02 + bp, roll: br, speed: CH_V, ...o });
  switch (k) {
    case 1: return st(20 + CH_V * dt, CHASE_Y, 0);
    case 5: return st(60 + 15 * dt, 26 + 1.2 * dt, 0, { pitch: 0.05 + bp, roll: -0.1 + br });
    case 6: return { p: [FIELD[0] + 2.2, 0, -8.6], yaw: -0.3, pitch: 0.02, roll: 0, speed: 0 };
    case 8: { const u = Math.max(0, t - cutOf(10) - 0.15), up = 1.9 * u * u; return st(120 + CH_V * dt, CHASE_Y + 1.5 * (1 - sprog(t, cutOf(8), T.car)) + up, 0, { pitch: 0.02 + bp + 0.13 * smooth(u / 0.6) }); }
    case 11: return st(40 + 14 * dt, 46, 0);
    case 12: return st(150 + CH_V * dt, 5.0, 0);
    case 13: return st(60 + 14 * dt, 34 - 0.5 * Math.max(0, t - T.over), 0, { roll: br + 0.1 * sprog(t, T.asleep, T.nobody), pitch: bp - 0.03 * sprog(t, T.asleep, T.nobody) });
    case 15: return { p: [CANY[0] - 40 + 15 * dt, 6 + by + 5 * sprog(t, T.wakes + 0.15, cutOf(16)), 0], yaw: 0, pitch: 0.02 + 0.12 * sprog(t, T.wakes + 0.1, T.canyon), roll: 0.12 - 0.3 * sprog(t, T.wakes + 0.1, T.canyon), speed: 24 };
    case 16: return st(200 + 14 * dt, 34, 0);
    case 18: return st(80 + 14 * dt, 30 + 0.7 * dt, 0, { pitch: 0.05 + bp });
    case 20: { const td = T.land + 0.05, u = t - td, v = 15, x = u < 0 ? -3 + v * u : -3 + v * u - 1.6 * u * u; const y = u < 0 ? 0.055 * u * u * 9 + 0.0 : 0; return { p: [FIELD[0] + x, Math.max(0, y), 0], yaw: 0, pitch: u < 0 ? 0.05 + 0.04 * prog(u, -1, 0) : 0.09 * (1 - sprog(u, 0, 0.8)), roll: 0.03 * Math.sin(t * 2) * (u < 0 ? 1 : 0), speed: 14, spin: u > 0 ? (v * u) / WHEEL.r : 0 }; }
    case 21: case 23: return { p: [FIELD[0] + 4, 0, 0], yaw: 0, pitch: 0.0, roll: 0, speed: 0, spin: 0.35 };
    case 22: { const td = T.landing + 0.12, u = t - td, y = u < 0 ? 2.6 * u * u + 0.05 * Math.min(1, -u * 8) : 0.03 * Math.abs(Math.sin(u * 14)) * Math.exp(-u * 3); return { p: [FIELD[0] - 60 + 16 * (t - cutOf(22)), y, 0], yaw: 0, pitch: 0.05, roll: 0, speed: 16, spin: u > 0 ? (16 * u) / WHEEL.r : 0 }; }
    case 24: return st(240 + 15 * dt, 40 + 0.8 * dt, 0, { roll: br - 0.08 });
    case 26: return st(20 + CH_V * dt, CHASE_Y, 0);
    default: return null;
  }
};
export const lowChase = (n: number) => [1, 8, 9, 10, 26, 27].includes(n);
// the car keeps its painter just behind the right wheel
export const PAINTER = { x: -0.98, z: 0.05 };
export const carAt = (t: number): V3 | null => { const n = shotNo(t), b = planeAt(t); if (!lowChase(n) || !b) return null; const lag = n >= 8 && n <= 10 ? 1.0 * (1 - sprog(t, cutOf(8), T.car)) + 0.5 * Math.max(0, t - cutOf(10)) : 0; return [b.p[0] + 0.05 - lag, 0.012 * Math.sin(t * 17), WHEEL.z + 0.12]; };
export const truckAt = (t: number): V3 | null => { const b = planeAt(t); if (shotNo(t) !== 12 || !b) return null; return [b.p[0] - 0.6 - 6 * (1 - sprog(t, cutOf(12) - 0.3, T.truck + 0.35)), 0.015 * Math.sin(t * 15), 1.2]; };
// a point given in the boat's own frame (x to the bow, y up, z to starboard), in the world
export const onBoat = (b: NonNullable<BoatState>, x: number, y: number, z: number): V3 => {
  const cp = Math.cos(b.pitch), sp = Math.sin(b.pitch), cr = Math.cos(b.roll), sr = Math.sin(b.roll);
  const y1 = y * cr - z * sr, z1 = y * sr + z * cr;               // roll about the keel
  const x2 = x * cp - y1 * sp, y2 = x * sp + y1 * cp;             // pitch
  const c = Math.cos(b.yaw), s0 = Math.sin(b.yaw);
  return [b.p[0] + x2 * c + z1 * s0, b.p[1] + y2, b.p[2] - x2 * s0 + z1 * c];
};

// ---------- palettes ----------
export type Pal = { hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; level: number; exp: number; bloom: number; fog: string; fogNear: number; fogFar: number; bg: string };
const P = (o: Partial<Pal>): Pal => ({ hemiTop: '#B8C8E0', hemiBot: '#4A4A50', hemi: 0.9, amb: '#E8F0FF', ambI: 0.2, level: 1.1, exp: 1.05, bloom: 0.4, fog: '#9FB0C0', fogNear: 30, fogFar: 260, bg: '#8898A8', ...o });
const PALS: Record<PalId, Pal> = {
  day: P({ hemiTop: '#CFE0F4', hemiBot: '#8A6A48', hemi: 0.95, fog: '#E2D2B8', fogNear: 60, fogFar: 460, bg: '#C8D4DC' }),
  clear: P({ hemiTop: '#CFE4FF', hemiBot: '#8A7050', hemi: 0.95, fog: '#D8DCDC', fogNear: 90, fogFar: 560, bg: '#B4D2E8' }),
  neon: P({ hemiTop: '#6A62B0', hemiBot: '#4A2C48', hemi: 0.75, amb: '#C8A8FF', ambI: 0.14, level: 1.06, exp: 1.12, bloom: 0.6, fog: '#5A3E70', fogNear: 30, fogFar: 200, bg: '#3A2A58' }),
  floor: P({ hemiTop: '#F0CFA8', hemiBot: '#5A2A24', hemi: 0.55, amb: '#FFDDB8', ambI: 0.2, level: 1.08, exp: 1.08, bloom: 0.5, fog: '#2A1412', fogNear: 10, fogFar: 40, bg: '#1C0E0E' }),
  night: P({ hemiTop: '#4A5C9C', hemiBot: '#1A1C30', hemi: 0.55, amb: '#8FA8FF', ambI: 0.12, level: 1.05, exp: 1.18, bloom: 0.6, fog: '#1A2448', fogNear: 40, fogFar: 340, bg: '#0A1026' }),
  dark: P({ hemiTop: '#4A5C9C', hemiBot: '#181C34', hemi: 0.5, amb: '#8FA8FF', ambI: 0.13, level: 1.05, exp: 1.2, bloom: 0.6, fog: '#18224A', fogNear: 40, fogFar: 340, bg: '#0A1026' }),
  predawn: P({ hemiTop: '#B0A4D0', hemiBot: '#6A4048', hemi: 0.85, amb: '#FFDCD0', ambI: 0.18, exp: 1.08, fog: '#C89CA0', fogNear: 40, fogFar: 260, bg: '#B090A8' }),
  gold: P({ hemiTop: '#F4D0A8', hemiBot: '#7A4A40', hemi: 0.85, amb: '#FFE0B8', ambI: 0.2, fog: '#F0BC8C', fogNear: 60, fogFar: 460, bg: '#E8B084' }),
  whatif: P({ hemiTop: '#E0A088', hemiBot: '#50282C', hemi: 0.7, amb: '#FFC8B0', ambI: 0.16, exp: 1.05, bloom: 0.5, fog: '#A85848', fogNear: 14, fogFar: 130, bg: '#8A4038' }),
};
export const palette = (t: number): Pal => PALS[palIdOf(t)];

// ---------- camera ----------
// shots whose keys are written in the plane's frame (x forward, z to its right); the number is how much of its height is followed
const FOLLOW: Record<number, number> = { 1: 0, 5: 1, 8: 0, 9: 1, 10: 1, 11: 1, 12: 0, 13: 1, 14: 1, 15: 1, 16: 1, 17: 1, 18: 1, 19: 1, 24: 1, 25: 1, 26: 0, 27: 0, 22: 0 };
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const a = (x: number, y: number, z: number): V3 => [x, y, z];
  const st = (x: number, y: number, z: number) => K_(STRIP, x, y, z), fl = (x: number, y: number, z: number) => K_(FLOOR, x, y, z), fi = (x: number, y: number, z: number) => K_(FIELD, x, y, z);
  return [
    // S1: three quarters from the front: propeller, wheel, painter, car
    { t: 0, p: a(5.4, 2.5, 10.4), l: a(-0.35, 1.75, 0.4), f: 48, cut: true, ap: 4, fd: 9.6 },
    { t: end(1), p: a(3.4, 2.6, 9.0), l: a(-0.75, 1.7, 0.7), f: 44, ap: 5, fd: 8.6 },
    // S2: the casino and its sign
    { t: c(2), p: st(-1.6, 1.7, 17), l: st(0.2, 5.4, 0), f: 54, cut: true, ap: 3, fd: 15 },
    { t: end(2), p: st(-0.9, 1.8, 15.4), l: st(0.2, 5.2, 0), f: 53, ap: 3, fd: 14 },
    // S3-S4: the floor; from the owner over to the repairman
    { t: c(3), p: fl(-0.7, 1.75, 5.9), l: fl(-0.6, 1.25, 0), f: 40, cut: true, ap: 5, fd: 5.6 },
    { t: T.its, p: fl(-0.4, 1.7, 5.4), l: fl(-0.35, 1.25, 0), f: 40, ap: 5, fd: 5.1 },
    { t: T.idea - 0.05, p: fl(0.55, 1.6, 4.5), l: fl(0.72, 1.3, 0), f: 38, ap: 6, fd: 4.2 },
    { t: end(4), p: fl(0.62, 1.6, 4.0), l: fl(0.76, 1.32, 0), f: 37, ap: 6, fd: 3.7 },
    // S5: the plane goes by with the name on its side
    { t: c(5), p: a(2.6, 1.7, 14.6), l: a(-1.0, 1.5, 0), f: 44, cut: true, ap: 4, fd: 14 },
    { t: T.name, p: a(-1.6, 1.8, 12.2), l: a(-1.55, 1.5, 0), f: 42, ap: 4, fd: 11.6 },
    { t: end(5), p: a(-5.5, 2.8, 15.5), l: a(-0.6, 1.5, 0), f: 46, ap: 4, fd: 15.5 },
    // S6-S7: the record board, the tired plane
    { t: c(6), p: fi(-2.0, 1.8, 8.3), l: fi(-2.2, 2.0, 0), f: 47, cut: true, ap: 4, fd: 7.4 },
    { t: T.tried - 0.1, p: fi(-1.95, 1.8, 8.0), l: fi(-2.15, 1.98, 0), f: 47, ap: 4, fd: 8 },
    { t: end(7), p: fi(-1.85, 1.75, 7.6), l: fi(-2.05, 1.95, 0), f: 47, ap: 4, fd: 7.6 },
    // S8-S10: from the road ahead, in to the brush, then the wheel climbs away with its stripes
    { t: c(8), p: a(9.5, 1.9, 5.6), l: a(0, 2.2, 0.6), f: 46, cut: true, ap: 4, fd: 10.5 },
    { t: T.car, p: a(6.0, 2.3, 6.8), l: a(-0.1, 2.0, 0.9), f: 42, ap: 4, fd: 8.4 },
    { t: T.paints + 0.25, p: a(1.5, 2.75, 5.0), l: a(-0.5, 2.2, 1.3), f: 36, ap: 6, fd: 4.2 },
    { t: c(10), p: a(1.1, 2.75, 4.6), l: a(-0.42, 2.25, 1.3), f: 35, ap: 6, fd: 3.8 },
    { t: end(10), p: a(1.5, 2.2, 4.8), l: a(-0.2, 2.4, 1.2), f: 36, ap: 6, fd: 4.1 },
    // S11: into the open cabin
    { t: c(11), p: a(1.6, 1.9, 8.4), l: a(0.0, 1.55, 0), f: 40, cut: true, ap: 4, fd: 8 },
    { t: T.one1, p: a(0.35, 1.75, 6.3), l: a(0.0, 1.5, 0), f: 38, ap: 5, fd: 6 },
    { t: end(11), p: a(0.0, 1.75, 5.9), l: a(-0.1, 1.5, 0), f: 38, ap: 5, fd: 5.6 },
    // S12: beside the road
    { t: c(12), p: a(7.6, 2.0, 13.4), l: a(-1.1, 4.0, 0), f: 48, cut: true, ap: 3, fd: 13 },
    { t: T.sends, p: a(4.2, 3.0, 12.6), l: a(-1.0, 3.8, 0.4), f: 46, ap: 3, fd: 11 },
    { t: end(12), p: a(3.2, 3.2, 12.2), l: a(-1.0, 3.95, 0.4), f: 46, ap: 3, fd: 10 },
    // S13-S14: his face, then far out in the night
    { t: c(13), p: a(1.2, 1.7, 4.6), l: a(0.42, 1.5, 0), f: 34, cut: true, ap: 6, fd: 4.5 },
    { t: T.asleep + 0.25, p: a(0.95, 1.65, 4.1), l: a(0.42, 1.48, 0), f: 33, ap: 6, fd: 4 },
    { t: T.nobody - 0.1, p: a(8.5, 3.2, 17.5), l: a(-0.9, 0.9, -2), f: 44, ap: 3, fd: 18 },
    { t: end(14), p: a(11.5, 4.2, 22.5), l: a(-0.9, 1.0, -4), f: 45, ap: 3, fd: 24 },
    // S15: awake, and the wall is right there
    { t: c(15), p: a(2.4, 1.8, 5.4), l: a(0.35, 1.55, 0), f: 38, cut: true, ap: 5, fd: 5.4 },
    { t: T.wakes + 0.2, p: a(2.4, 1.8, 5.6), l: a(0.35, 1.6, 0), f: 38, ap: 5, fd: 5.6 },
    { t: end(15), p: a(11.5, 3.2, 18.5), l: a(-0.9, 1.4, -2), f: 46, ap: 3, fd: 18 },
    // S16-S17: the lamp, the cold, the pump
    { t: c(16), p: a(1.0, 1.8, 6.4), l: a(0.05, 1.5, 0), f: 38, cut: true, ap: 5, fd: 6 },
    { t: T.dies, p: a(0.7, 1.75, 5.9), l: a(0.0, 1.5, 0), f: 38, ap: 5, fd: 5.6 },
    { t: T.pump, p: a(-0.3, 1.65, 5.1), l: a(-0.42, 1.4, 0), f: 36, ap: 6, fd: 4.9 },
    { t: end(17), p: a(-0.5, 1.6, 4.8), l: a(-0.5, 1.38, 0), f: 36, ap: 6, fd: 4.6 },
    // S18-S19: sunrise; the counter runs on
    { t: c(18), p: a(4.0, 1.7, 12.6), l: a(-1.0, 1.6, 0), f: 42, cut: true, ap: 4, fd: 9 },
    { t: T.rec2, p: a(4.8, 1.9, 13.4), l: a(-0.9, 1.6, 0), f: 42, ap: 4, fd: 13.6 },
    { t: end(19), p: a(8.5, 3.2, 18.5), l: a(-0.7, 1.8, -2), f: 45, ap: 3, fd: 19 },
    // S20: beside the runway
    { t: c(20), p: fi(9.5, 1.5, 9.0), l: fi(-30, 1.7, 0), f: 26, cut: true, ap: 2, fd: 40 },
    { t: T.land - 0.95, p: fi(9.2, 1.5, 9.2), l: fi(-17, 1.3, 0), f: 32, ap: 2, fd: 28 },
    { t: T.land, p: fi(7.0, 1.55, 13.2), l: fi(-3.6, 1.2, 0), f: 44, ap: 3, fd: 13 },
    { t: end(20), p: fi(6.4, 1.6, 13.6), l: fi(0.7, 1.2, 0), f: 45, ap: 3, fd: 11 },
    // S21: everyone round the wheel
    { t: c(21), p: fi(5.6, 1.9, 8.4), l: fi(3.7, 0.95, 1.2), f: 40, cut: true, ap: 4, fd: 7.4 },
    { t: end(21), p: fi(5.0, 1.6, 7.0), l: fi(3.72, 0.8, 1.3), f: 39, ap: 5, fd: 5.9 },
    // S22: if he had landed (the wheel's own frame)
    { t: c(22), p: a(1.5, 0.95, 5.2), l: a(-0.2, 0.7, 1.3), f: 36, cut: true, ap: 6, fd: 4.2 },
    { t: end(22), p: a(1.0, 0.8, 4.3), l: a(-0.25, 0.22, 1.3), f: 38, ap: 6, fd: 3.3 },
    // S23: the real one
    { t: c(23), p: fi(4.8, 0.95, 5.4), l: fi(3.82, 0.5, 1.3), f: 38, cut: true, ap: 5, fd: 4.2 },
    { t: end(23), p: fi(4.65, 0.9, 4.75), l: fi(3.85, 0.42, 1.3), f: 38, ap: 5, fd: 3.6 },
    // S24-S25: high over the desert in the evening
    { t: c(24), p: a(5.6, 0.6, 14.0), l: a(-1.0, 1.4, 0), f: 44, cut: true, ap: 4, fd: 13 },
    { t: end(25), p: a(2.4, 3.2, 17.5), l: a(-0.8, 1.4, 0), f: 44, ap: 3, fd: 18 },
    // S26-S27: S1 the other way round, ending on its first frame
    { t: c(26), p: a(3.4, 2.6, 9.0), l: a(-0.75, 1.7, 0.7), f: 44, cut: true, ap: 5, fd: 7.2 },
    { t: T.did, p: a(5.2, 2.5, 10.2), l: a(-0.4, 1.75, 0.42), f: 48, ap: 4, fd: 9.4 },
    { t: DURATION, p: a(5.4, 2.5, 10.4), l: a(-0.35, 1.75, 0.4), f: 48, ap: 4, fd: 9.6 },
  ];
};
let KEYS: Key[] | null = null;
const keys = () => (KEYS ??= K());
// monotone cubic Hermite through the keys of one shot (eases in and out at the shot ends)
const herm = (ks: Key[], t: number, get: (k: Key) => number) => {
  if (t <= ks[0].t) return get(ks[0]);
  if (t >= ks[ks.length - 1].t) return get(ks[ks.length - 1]);
  let i = 0; while (i < ks.length - 2 && t > ks[i + 1].t) i++;
  const k0 = ks[i], k1 = ks[i + 1], h = k1.t - k0.t, u = (t - k0.t) / h;
  const d = (j: number) => {
    if (j <= 0 || j >= ks.length - 1) return 0;
    const a = (get(ks[j]) - get(ks[j - 1])) / (ks[j].t - ks[j - 1].t), b = (get(ks[j + 1]) - get(ks[j])) / (ks[j + 1].t - ks[j].t);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const m0 = d(i) * h, m1 = d(i + 1) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * get(k0) + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * get(k1) + (u3 - u2) * m1;
};
const shotOf = (t: number) => { const ks = keys(); let a = 0; for (let i = 0; i < ks.length; i++) if (ks[i].cut && ks[i].t <= t) a = i; let b = ks.length; for (let i = a + 1; i < ks.length; i++) { if (ks[i].cut) { b = i; break; } } return ks.slice(a, b); };
export const shotStart = (t: number) => shotOf(t)[0].t;
// a 4-frame impact jolt (the camera shakes)
const JOLTS: [number, number][] = [[T.three2, 0.03], [T.wakes, 0.07], [T.dies, 0.04], [T.landing + 0.12, 0.09], [T.scraped, 0.05], [T.land + 0.05, 0.04]];
export const camAt = (t: number) => {
  const ks = shotOf(t), n = shotNo(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  let r = gg((k) => k.r ?? 0);
  { const b = planeAt(t), fo = FOLLOW[n]; if (fo !== undefined && b) { const y = n === 9 || n === 10 ? b.p[1] - CHASE_Y : fo * b.p[1]; p[0] += b.p[0]; l[0] += b.p[0]; p[1] += y; l[1] += y; } }
  for (const [tj, a] of JOLTS) { const u = (t - tj) * BASE_FPS; if (u >= 0 && u < 4) { const k = a * (1 - u / 4); l[0] += k * Math.sin(u * 2.7); l[1] += k * Math.cos(u * 3.1); r += k * 0.4 * Math.sin(u * 2.1); } }
  if (lowChase(n) || n === 12) { p[1] += 0.02 * Math.sin(t * 5.3) + 0.012 * Math.sin(t * 9.1); r += 0.006 * Math.sin(t * 2.7); }
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r, ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.04 };
};
// where the two men sit in the plane's frame; the open door is on the right side (+z)
export const SEAT_P = { x: 0.62, y: 0.42 }, SEAT_C = { x: -0.62, y: 0.36 };
