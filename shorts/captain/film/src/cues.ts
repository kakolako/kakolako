// THE CONTRACT: timing, layout, palettes, the waves, the boat and the camera. Every other file reads its numbers from here.
// "He Ran Toward the Tsunami" (Oshima, Kesennuma, 11 March 2011). About 55 s, 23 shots, four places on one long x axis:
//   sea     the open sea with the tsunami in it          origin x = 0
//   harbor  the island harbour: quay, pier, houses, hill origin x = 1000  (whole / wrecked at night / wrecked by day / at the end)
//   chart   the island seen from high above, like a model origin x = 2000
//   home    the captain's living room                    origin x = 3000
// The sea is at y = 0 everywhere; out to sea is -z.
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
export type SetId = 'sea' | 'harbor' | 'chart' | 'home';
export type PalId = 'storm' | 'day' | 'home' | 'climb' | 'night' | 'wreckNight' | 'dawn' | 'chart' | 'clear' | 'gold';
export const SHOTS: [number, SetId, PalId, string][] = [
  [0, 'harbor', 'storm', 'S1 flash-forward: people run up the quay toward us; behind them one little boat drives at the wave'],
  [9, 'harbor', 'day', 'S2 back in 2011: the island harbour, whole and quiet'],
  [12, 'home', 'home', 'S3 the living room shakes; the radio warns'],
  [23, 'harbor', 'day', 'S4 he sends his daughter and grandkids up the hill path'],
  [32, 'harbor', 'day', 'S5 (same take) he runs the other way, down to the pier'],
  [38, 'harbor', 'day', 'S6 the boat leaves the pier, straight out'],
  [47, 'harbor', 'day', 'S7 from the hill the family watches the tiny boat go'],
  [52, 'sea', 'storm', 'S8 at the wheel he sees it: the wave'],
  [69, 'sea', 'storm', 'S9 close: he talks to his boat, a hand on the wheel'],
  [81, 'sea', 'climb', 'S10 full throttle: the climb, side on'],
  [86, 'sea', 'climb', 'S11 (same take) the second wave, the third'],
  [91, 'sea', 'night', 'S12 night: a flat dark sea, one lamp, he made it'],
  [96, 'harbor', 'wreckNight', 'S13 by lantern: only the foundation of his house is left'],
  [103, 'harbor', 'wreckNight', 'S14 (same take) the dark village and the wrecked ferries'],
  [112, 'harbor', 'dawn', 'S15 dawn: the islanders on the quay, looking at an empty sea'],
  [119, 'harbor', 'dawn', 'S16 (same take) close on the captain'],
  [125, 'chart', 'chart', 'S17 the island from above: safe on the hill; or the one link to the mainland'],
  [144, 'harbor', 'clear', 'S18 the only boat left, at the pier between the wrecks'],
  [153, 'sea', 'clear', 'S19 crossing after crossing with people and supplies'],
  [161, 'harbor', 'clear', 'S20 an old woman has no money; he waves her aboard'],
  [166, 'chart', 'chart', 'S21 day 1 to 14: the little boat, back and forth'],
  [176, 'harbor', 'gold', 'S22 evening: the boat comes home to the quay'],
  [183, 'harbor', 'gold', 'S23 (same take) the people on the quay; the frame of S1 again'],
];
const SHOT_WORDS = SHOTS.map((x) => x[0]);
let CUTS_: number[] | null = null;
export const CUTS = () => (CUTS_ ??= SHOT_WORDS.map((i) => (i === 0 ? 0 : cutAt(s(i) - 0.08))));
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const setOf = (t: number): SetId => SHOTS[shotNo(t) - 1][1];
export const palIdOf = (t: number): PalId => SHOTS[shotNo(t) - 1][2];
export const SOFT = new Set([5, 11, 16, 23]);   // not cuts: the camera flows on
export const takeOf = (n: number): number => (SOFT.has(n) ? takeOf(n - 1) : n);
export const HARD_CUTS = () => CUTS().filter((_, i) => !SOFT.has(i + 1));

export const T = {
  he: s(5), shakes: s(14), radio: s(19), warns: s(21), tsunami: s(22), sends: s(26), uphill: s(31), then: s(32), runs: s(34), into: s(38), boat1: s(41), straight: s(43),
  why: s(47), sees: s(54), wave: s(57), four: s(61), tells: s(70), years: s(74), live: s(77), die: s(79), full: s(81), climbs: s(84),
  c1: s(85) + 0.42, c2: s(88) + 0.42, c3: s(90) + 0.5, dark: s(92), made: s(94), back: s(97), gone: s(102), power: s(104), ferry: s(109), wrecked: s(111),
  three: s(112), trapped: s(115), why2: s(121), hill: s(127), safe: s(131), knew: s(134), lose: s(135), boat2: s(137), cut: s(142), now: s(144), twelve: s(151),
  carries: s(154), trip: s(158), trip2: s(160), cant: s(161), pay: s(162), you: s(163), free: s(165), two: s(167), link: s(172), every: s(176), saving: s(180), he2: s(183), them: s(186), end: e(186),
};

// ---------- places ----------
export const HARBOR: V3 = [1000, 0, 0], CHART: V3 = [2000, 0, 0], HOME: V3 = [3000, 0, 0];
export const K_ = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
export const QUAY_Y = 1.2;
export const PIER = { x: 4.4, w: 2.2, z1: -13 };        // the concrete pier runs out from the quay
export const HOUSE = { x: -4.6, z: 10.4 };              // the captain's house (only its slab after the wave)
// the ground of the harbour village: quay, then a gentle street, then the hill with the zigzag of the path
export const landY = (x: number, z: number) => {
  if (z < 7.5) return QUAY_Y;
  const street = QUAY_Y + 0.7 * smooth((z - 7.5) / 6);
  const h = Math.max(0, z - 14);
  const bump = (1 + 0.22 * Math.sin(x * 0.13 + 0.6) + 0.1 * Math.sin(x * 0.31 + z * 0.12)) * (0.7 + 0.3 * smooth(Math.abs(x) / 14));
  return street + (h * 0.42 * bump) / (1 + h * 0.006);
};
export const pathX = (z: number) => 0.3 + 1.1 * Math.sin(Math.max(0, z - 9) * 0.16);

// ---------- the sea ----------
export const swell = (x: number, z: number, t: number, amp: number) =>
  amp * (Math.sin(x * 0.135 + z * 0.06 + 1.15 * t) + 0.55 * Math.sin(x * -0.09 + z * 0.24 + 1.6 * t + 1.3) + 0.3 * Math.sin(x * 0.4 + z * 0.31 + 2.4 * t + 2.1) + 0.16 * Math.sin(x * -0.55 + z * 0.62 + 3.1 * t + 4.0));
export type Wave = { z: number; h: number; w: number };
const sech2 = (u: number) => { const c = Math.cosh(clamp(u, -12, 12)); return 1 / (c * c); };
// a wave coming toward +z: its front (the +z side) is steeper than its back
export const waveY = (w: Wave, z: number) => { const d = z - w.z; return w.h * sech2(d / (d > 0 ? w.w * 0.8 : w.w * 1.5)); };
export const AMP: Record<PalId, number> = { storm: 0.16, day: 0.05, home: 0, climb: 0.2, night: 0.07, wreckNight: 0.03, dawn: 0.03, chart: 0.012, clear: 0.09, gold: 0.04 };
// boat path in the climb: it drives toward -z at a steady speed, and the waves meet it on their words
export const CLIMB_V = 7;
export const climbZ = (t: number) => -(t - cutOf(10)) * CLIMB_V;
const meet = (tc: number, h: number, w: number, v: number) => (t: number): Wave => ({ z: climbZ(tc) + (t - tc) * v, h, w });
export const wavesAt = (t: number): Wave[] => {
  const n = shotNo(t);
  if (n === 1) return [{ z: lerp(-92, -66, prog(t, 0, cutOf(2))), h: 25, w: 12 }];
  if (n === 7) return [{ z: -190, h: 6, w: 9 }];
  if (n === 8) return [{ z: lerp(-150, -56, Math.pow(prog(t, cutOf(8), cutOf(9)), 0.8)), h: 20, w: 11 }];
  if (n === 9) return [{ z: lerp(-62, -40, prog(t, cutOf(9), cutOf(10))), h: 18, w: 10 }];
  if (n === 10 || n === 11) return [meet(T.c1, 13, 9, 10)(t), meet(T.c2, 14.5, 8.4, 14)(t), meet(T.c3, 14, 8.4, 14)(t)];
  return [];
};
export const seaY = (x: number, z: number, t: number) => swell(x, z, t, AMP[palIdOf(t)]) + wavesAt(t).reduce((a, w) => a + waveY(w, z), 0);

// ---------- the boat: position, heading (0 = bow to +x; PI/2 = bow out to sea), pitch (+ = bow up), roll ----------
export type BoatState = { p: V3; yaw: number; pitch: number; roll: number; speed: number; s?: number } | null;
const OUT = Math.PI / 2;
const ride = (x: number, z: number, yaw: number, t: number, speed: number, dy = 0): BoatState => {
  const c = Math.cos(yaw), sn = -Math.sin(yaw), d = 2.6;   // bow direction in x, z
  const f = seaY(x + c * d, z + sn * d, t), a = seaY(x - c * d, z - sn * d, t), pl = seaY(x - sn, z + c, t), pr = seaY(x + sn, z - c, t);
  return { p: [x, (f + a) / 4 + seaY(x, z, t) / 2 + dy, z], yaw, pitch: Math.atan2(f - a, 2 * d) + 0.05 * clamp(speed / 8), roll: 0.7 * Math.atan2(pl - pr, 2) + 0.025 * Math.sin(t * 1.9), speed };
};
export const BERTH: V3 = [1000 + PIER.x - 2.75, 0, -7.2];   // moored on the pier's near side, bow out
export const boatAt = (t: number): BoatState => {
  const n = shotNo(t), c0 = cutOf(n), dt = t - c0;
  switch (n) {
    case 1: return ride(1000.9, -13 - 7.5 * dt, OUT, t, 8);
    case 2: case 4: case 5: return ride(BERTH[0], BERTH[2], OUT, t, 0);
    case 6: { const u = Math.max(0, t - T.boat1); return ride(BERTH[0], BERTH[2] - 2.6 * u * u - 0.6 * u, OUT, t, Math.min(9, 5.2 * u)); }
    case 7: return ride(1001.2, -52 - 7 * dt, OUT, t, 8);
    case 8: return ride(0, -4 * dt, OUT, t, 5);
    case 9: return ride(0, -2.5 * dt, OUT, t, 3);
    case 10: case 11: { const st = ride(0, climbZ(t), OUT, t, 9); return st; }
    case 12: return ride(0, -0.4 * dt, OUT + 0.9, t, 0.5);
    case 18: case 20: return ride(BERTH[0], BERTH[2], OUT, t, 0);
    case 19: return ride(6 * dt, 0, 0, t, 7);
    case 22: case 23: { const u = sprog(t, cutOf(22) - 0.6, cutOf(23) + 0.9); return ride(1000.6, lerp(-21, -5.2, u), -OUT, t, 5 * (1 - u)); }
    default: return null;
  }
};
// a point given in the boat's own frame (x to the bow, y up, z to starboard), in the world
export const onBoat = (b: NonNullable<BoatState>, x: number, y: number, z: number): V3 => {
  const cp = Math.cos(b.pitch), sp = Math.sin(b.pitch), cr = Math.cos(b.roll), sr = Math.sin(b.roll);
  const y1 = y * cr - z * sr, z1 = y * sr + z * cr;               // roll about the keel
  const x2 = x * cp - y1 * sp, y2 = x * sp + y1 * cp;             // pitch
  const c = Math.cos(b.yaw), s0 = Math.sin(b.yaw);
  return [b.p[0] + x2 * c + z1 * s0, b.p[1] + y2, b.p[2] - x2 * s0 + z1 * c];
};
// the chart: where the island's harbour and the mainland's harbour are, and the little boat between them
export const ISLE: V3 = [2001.7, 0.05, 3.1], MAIN: V3 = [1997.6, 0.05, -6.4];
export const chartBoat = (t: number): { p: V3; yaw: number; s: number } => {
  const n = shotNo(t);
  if (n === 17) { const gone = sprog(t, T.boat2 - 0.05, T.boat2 + 0.5); return { p: [ISLE[0] - 0.55, 0.04 - 0.5 * gone, ISLE[2] - 0.85], yaw: 2.0, s: 0.17 * (1 - 0.6 * gone) }; }
  const L = prog(t, cutOf(21), cutOf(22)) * 6, k = Math.floor(L), f = L - k, u = k % 2 ? 1 - f : f, e0 = smooth(u);
  const a: V3 = [ISLE[0] - 0.55, 0.04, ISLE[2] - 0.85], b: V3 = [MAIN[0] + 0.5, 0.04, MAIN[2] + 0.9];
  const yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]) + (k % 2 ? Math.PI : 0);
  return { p: [lerp(a[0], b[0], e0), 0.04, lerp(a[2], b[2], e0)], yaw, s: 0.17 };
};
// how hard the ground shakes (S2's end to S3)
export const quake = (t: number) => (shotNo(t) === 3 ? sprog(t, T.shakes - 0.35, T.shakes) * (1 - 0.75 * sprog(t, T.radio - 0.3, T.radio + 0.5)) : 0);
// where he runs: from the foot of the path down across the quay to the pier
export const RUN: V3[] = [[1001.4, 0, 8.9], [1002.2, 0, 4.5], [1003.6, 0, 0.8], [1004.2, 0, -5]];
export const runAt = (u: number): V3 => { const k = clamp(u) * (RUN.length - 1), i = Math.min(RUN.length - 2, Math.floor(k)), f = k - i, a = RUN[i], b = RUN[i + 1]; const z = lerp(a[2], b[2], f); return [lerp(a[0], b[0], f), landY(0, z), z]; };

// ---------- palettes ----------
export type Pal = { hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; level: number; exp: number; bloom: number; fog: string; fogNear: number; fogFar: number; bg: string };
const P = (o: Partial<Pal>): Pal => ({ hemiTop: '#B8C8E0', hemiBot: '#4A4A50', hemi: 0.9, amb: '#E8F0FF', ambI: 0.2, level: 1.1, exp: 1.05, bloom: 0.4, fog: '#9FB0C0', fogNear: 30, fogFar: 260, bg: '#8898A8', ...o });
const PALS: Record<PalId, Pal> = {
  storm: P({ hemiTop: '#9FB6CC', hemiBot: '#34444C', hemi: 0.85, fog: '#7F98A6', fogNear: 40, fogFar: 260, bg: '#6F8894' }),
  climb: P({ hemiTop: '#A8C4D4', hemiBot: '#2E4A50', hemi: 0.95, fog: '#86A2AE', fogNear: 40, fogFar: 240, bg: '#7892A0' }),
  day: P({ hemiTop: '#CFDDF0', hemiBot: '#6A6456', hemi: 0.95, fog: '#C4D2DE', fogNear: 50, fogFar: 330, bg: '#B8C8D6' }),
  home: P({ hemiTop: '#F2DDB8', hemiBot: '#6A4A2C', hemi: 0.6, amb: '#FFE6BC', ambI: 0.2, level: 1.08, exp: 1.08, bloom: 0.45, fog: '#3A2818', fogNear: 10, fogFar: 40, bg: '#2A1C10' }),
  night: P({ hemiTop: '#3C4E88', hemiBot: '#0E1630', hemi: 0.5, amb: '#8FA8FF', ambI: 0.1, level: 1.05, exp: 1.15, bloom: 0.6, fog: '#131C3C', fogNear: 20, fogFar: 200, bg: '#0A1026' }),
  wreckNight: P({ hemiTop: '#42538C', hemiBot: '#121830', hemi: 0.55, amb: '#8FA8FF', ambI: 0.1, level: 1.05, exp: 1.18, bloom: 0.6, fog: '#141C38', fogNear: 14, fogFar: 120, bg: '#0A1024' }),
  dawn: P({ hemiTop: '#D8C4D8', hemiBot: '#5A5068', hemi: 0.85, amb: '#FFE4DC', ambI: 0.18, fog: '#D0B4B8', fogNear: 30, fogFar: 220, bg: '#C8AEB8' }),
  chart: P({ hemiTop: '#D8E8F8', hemiBot: '#5A6A60', hemi: 0.95, fog: '#A8C4D4', fogNear: 30, fogFar: 90, bg: '#9CBCCE' }),
  clear: P({ hemiTop: '#CFE4FF', hemiBot: '#6A6252', hemi: 0.95, fog: '#C4DCEC', fogNear: 60, fogFar: 360, bg: '#B4D2E8' }),
  gold: P({ hemiTop: '#F0CCA8', hemiBot: '#5A4450', hemi: 0.8, amb: '#FFE0B8', ambI: 0.2, fog: '#E8B88C', fogNear: 40, fogFar: 260, bg: '#E0AC84' }),
};
export const palette = (t: number): Pal => PALS[palIdOf(t)];

// ---------- camera ----------
// shots whose keys are written relative to the boat; k = how much of the boat's height the eye and the target take
const FOLLOW: Record<number, [number, number]> = { 8: [0.6, 0.6], 9: [0.8, 0.8], 10: [0.6, 0.86], 11: [0.6, 0.86], 12: [0.2, 0.2], 19: [0.4, 0.4] };
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const h = (x: number, y: number, z: number) => K_(HARBOR, x, y, z), m = (x: number, y: number, z: number) => K_(CHART, x, y, z), r = (x: number, y: number, z: number) => K_(HOME, x, y, z);
  const by = (_t: number, x: number, y: number, z: number): V3 => [x, y, z];   // relative to the boat (FOLLOW shots): camAt adds where the boat is
  return [
    // S1: from the street, between two lanes of runners, to the little boat and the wall of water; the push follows "he ran toward it"
    { t: c(1), p: h(0.9, 3.7, 10.5), l: h(0.9, 1.9, -12), f: 56, cut: true, ap: 4, fd: 9 },
    { t: T.he - 0.35, p: h(0.95, 3.6, 8.6), l: h(0.9, 1.7, -14), f: 54, ap: 4, fd: 14 },
    { t: end(1), p: h(1.0, 3.5, -4.6), l: h(0.9, 2.2, -30), f: 46, ap: 3, fd: 26 },
    // S2: the harbour from the water, whole
    { t: c(2), p: h(-7, 5.2, -21), l: h(0.6, 3.4, 8), f: 50, cut: true, ap: 4, fd: 26 },
    { t: end(2), p: h(-4.5, 4.6, -18.5), l: h(0.6, 3.3, 8), f: 48, ap: 4, fd: 24 },
    // S3: the living room
    { t: c(3), p: r(0.9, 1.55, 3.3), l: r(-0.1, 1.25, -1.0), f: 56, cut: true, ap: 5, fd: 3.8 },
    { t: T.radio - 0.1, p: r(0.7, 1.5, 3.0), l: r(-0.1, 1.2, -1.0), f: 54, ap: 5, fd: 3.6 },
    { t: end(3), p: r(0.25, 1.45, 1.75), l: r(-0.45, 1.25, -1.3), f: 50, ap: 7, fd: 2.7 },
    // S4-S5: the foot of the path; then the camera swings round with him to the sea
    { t: c(4), p: h(-3.2, 2.9, 3.6), l: h(1.0, 2.5, 11.5), f: 54, cut: true, ap: 4, fd: 7 },
    { t: T.then - 0.05, p: h(-3.0, 2.9, 3.2), l: h(1.1, 2.4, 10.0), f: 52, ap: 4, fd: 7 },
    { t: T.runs + 0.35, p: h(-2.7, 2.9, 3.0), l: h(2.6, 1.9, 2.4), f: 52, ap: 4, fd: 5.5 },
    { t: end(5), p: h(-2.0, 3.1, 4.6), l: h(3.6, 1.8, -5), f: 52, ap: 4, fd: 9 },
    // S6: from the pier's side: he is at the wheel, and gone
    { t: c(6), p: h(-3.4, 2.5, -4.2), l: h(1.65, 1.5, -7.6), f: 50, cut: true, ap: 4, fd: 6 },
    { t: T.straight, p: h(-2.2, 2.6, -3.0), l: h(1.6, 1.5, -10), f: 50, ap: 4, fd: 8 },
    { t: end(6), p: h(0.2, 3.4, -2.6), l: h(1.6, 1.8, -24), f: 48, ap: 3, fd: 24 },
    // S7: over the family's shoulders, from the hill
    { t: c(7), p: h(-0.7, landY(0, 42) + 1.6, 42), l: h(0.4, 6.4, 0), f: 50, cut: true, ap: 4, fd: 8 },
    { t: end(7), p: h(-0.6, landY(0, 41) + 1.8, 41), l: h(0.7, 6.0, -4), f: 47, ap: 4, fd: 7 },
    // S8: beside him at the wheel; then up and back as the wave lifts out of the horizon
    { t: c(8), p: by(c(8), -3.0, 2.3, 1.6), l: by(c(8), 0.2, 1.8, -1.2), f: 50, cut: true, ap: 6, fd: 3.3 },
    { t: T.wave - 0.35, p: by(T.wave - 0.35, -2.7, 2.3, 2.4), l: by(T.wave - 0.35, 0.2, 1.8, -1.6), f: 48, ap: 6, fd: 3.6 },
    { t: T.wave + 1.0, p: by(T.wave + 1.0, -1.9, 3.7, 8.4), l: by(T.wave + 1.0, 0.0, 4.4, -12), f: 54, ap: 4, fd: 9 },
    { t: end(8), p: by(end(8) - 1e-3, -1.5, 3.4, 7.6), l: by(end(8) - 1e-3, 0.0, 6.2, -16), f: 54, ap: 4, fd: 9 },
    // S9: close, a hand on the wheel
    { t: c(9), p: by(c(9), -2.75, 1.95, 0.7), l: by(c(9), 0.1, 1.55, -0.5), f: 48, cut: true, ap: 7, fd: 2.9 },
    { t: end(9), p: by(end(9) - 1e-3, -2.3, 1.9, 0.6), l: by(end(9) - 1e-3, 0.1, 1.6, -0.5), f: 44, ap: 8, fd: 2.5 },
    // S10-S11: side on, riding up and over with the boat
    { t: c(10), p: by(0, -18, 3.4, 5.5), l: by(0, 0, 2.6, -1.4), f: 50, cut: true, ap: 3, fd: 19 },
    { t: end(11), p: by(0, -14.5, 3.4, 3.2), l: by(0, 0, 2.2, -1.6), f: 50, ap: 3, fd: 15.5 },
    // S12: night, the lamp, a slow drift
    { t: c(12), p: [-4.6, 2.5, 4.8], l: [0.2, 1.4, -0.2], f: 46, cut: true, ap: 6, fd: 6.4 },
    { t: end(12), p: [-3.9, 2.3, 4.0], l: [0.2, 1.4, -0.2], f: 46, ap: 6, fd: 5.4 },
    // S13: the slab where the house stood
    { t: c(13), p: h(-4.7, 2.9, 2.0), l: h(-4.4, 2.05, 9), f: 52, cut: true, ap: 5, fd: 5.2 },
    { t: end(13), p: h(-4.5, 3.0, 2.5), l: h(-4.4, 2.15, 9), f: 50, ap: 5, fd: 4.6 },
    // S14: no lights anywhere; a slow drift along the quay onto the wrecked ferries
    { t: c(14), p: h(2.2, 4.6, 5.2), l: h(-9.6, 3.0, -9), f: 56, cut: true, ap: 4, fd: 17 },
    { t: end(14), p: h(-1.2, 4.0, 3.6), l: h(-8.8, 2.4, -8), f: 55, ap: 4, fd: 13.5 },
    // S15-S16: along the crowd at the edge of the quay; ends close on him
    { t: c(15), p: h(8.6, 4.2, -9), l: h(-0.6, 2.1, 2.0), f: 50, cut: true, ap: 4, fd: 13 },
    { t: T.why2 - 0.4, p: h(2.2, 2.6, -5.4), l: h(-0.9, 2.1, 1.2), f: 48, ap: 5, fd: 7 },
    { t: end(16), p: h(-0.3, 2.45, -2.4), l: h(-1.2, 2.35, 1.0), f: 44, ap: 7, fd: 3.4 },
    // S17: from high above: the hill, then the crossing
    { t: c(17), p: m(3.6, 5.6, 12.6), l: m(2.7, 1.3, 4.9), f: 46, cut: true, ap: 5, fd: 9 },
    { t: T.knew, p: m(3.3, 6.0, 12.9), l: m(2.5, 1.1, 4.5), f: 46, ap: 5, fd: 9.4 },
    { t: T.cut, p: m(2.0, 12.4, 13.6), l: m(0.0, 0.2, -0.6), f: 48, ap: 3, fd: 18 },
    { t: end(17), p: m(1.9, 12.9, 13.8), l: m(0.0, 0.2, -0.7), f: 48, ap: 3, fd: 18 },
    // S18: the only boat left
    { t: c(18), p: h(-5.6, 4.6, -16.5), l: h(1.6, 1.6, -5.5), f: 50, cut: true, ap: 4, fd: 13 },
    { t: end(18), p: h(-2.7, 3.0, -11.6), l: h(1.65, 1.4, -7.0), f: 48, ap: 5, fd: 6.8 },
    // S19: beside the boat on the crossing
    { t: c(19), p: by(c(19), 2.6, 2.6, 7.4), l: by(c(19), -0.2, 1.4, 0), f: 50, cut: true, ap: 4, fd: 7.8 },
    { t: end(19), p: by(end(19) - 1e-3, -1.4, 2.4, 6.6), l: by(end(19) - 1e-3, -0.5, 1.4, 0), f: 50, ap: 4, fd: 6.8 },
    // S20: over the stern: the captain in his boat, the old woman on the pier
    { t: c(20), p: h(0.3, 2.55, -1.7), l: h(2.85, 1.85, -6.4), f: 48, cut: true, ap: 6, fd: 5.3 },
    { t: end(20), p: h(0.55, 2.5, -2.1), l: h(2.85, 1.85, -6.4), f: 46, ap: 6, fd: 4.8 },
    // S21: the crossing from above, day after day
    { t: c(21), p: m(1.2, 11.0, 12.0), l: m(-0.1, 0.2, -1.2), f: 50, cut: true, ap: 3, fd: 16 },
    { t: end(21), p: m(-1.6, 11.6, 11.6), l: m(-0.1, 0.2, -1.4), f: 50, ap: 3, fd: 16 },
    // S22-S23: the boat comes home; the camera pulls back over the people waiting: the frame of S1
    { t: c(22), p: h(0.2, 2.5, -1.4), l: h(0.6, 0.40, -13), f: 46, cut: true, ap: 5, fd: 12 },
    { t: T.he2 - 0.3, p: h(0.7, 2.9, 2.6), l: h(0.8, 0.70, -10), f: 50, ap: 4, fd: 9 },
    { t: T.them + 0.1, p: h(0.9, 3.65, 9.9), l: h(0.9, 1.60, -12), f: 54, ap: 3, fd: 11 },
    { t: DURATION, p: h(0.9, 3.7, 10.5), l: h(0.9, 1.80, -12), f: 54, ap: 3, fd: 11 },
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
const JOLTS: [number, number][] = [[T.shakes, 0.05], [T.shakes + 0.35, 0.05], [T.shakes + 0.7, 0.045], [T.shakes + 1.05, 0.04], [T.shakes + 1.4, 0.03], [T.c1, 0.12], [T.c2, 0.14], [T.c3, 0.14], [T.gone, 0.02], [T.cut, 0.03]];
export const camAt = (t: number) => {
  const ks = shotOf(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  let r = gg((k) => k.r ?? 0);
  { const fo = FOLLOW[shotNo(t)], b = fo ? boatAt(t) : null; if (fo && b) { p[0] += b.p[0]; l[0] += b.p[0]; p[2] += b.p[2]; l[2] += b.p[2]; p[1] += fo[0] * b.p[1]; l[1] += fo[1] * b.p[1]; } }
  for (const [tj, a] of JOLTS) { const u = (t - tj - 0.1) * BASE_FPS; if (u >= 0 && u < 4) { const k = a * (1 - u / 4); l[0] += k * Math.sin(u * 2.7); l[1] += k * Math.cos(u * 3.1); r += k * 0.4 * Math.sin(u * 2.1); } }
  const n = shotNo(t);
  if (n === 10 || n === 11) { const w = seaY(p[0], p[2], t) + 2.0; const d = p[1] - w; p[1] = w + 0.5 * (d + Math.sqrt(d * d + 2)); }
  if (n === 5) { const q = runAt(prog(t, T.then + 0.12, cutOf(6) + 0.1)), k = sprog(t, T.then, T.then + 0.4); l[0] = lerp(l[0], q[0], k); l[2] = lerp(l[2], q[2] - 0.6, k); }
  // hand-held drift at sea and while they run
  if (n <= 1 || n === 8 || n === 9 || n === 4 || n === 5) { p[1] += 0.03 * Math.sin(t * 2.1); r += 0.012 * Math.sin(t * 1.5); }
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r, ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.04 };
};

// where the captain stands and the passengers sit, in the boat's frame
export const HELM = { x: 0.35, y: 0.28 };
export const SEATS: [number, number][] = [[-0.95, -0.82], [-1.55, 0.82], [-2.15, -0.82], [-2.75, 0.8], [-0.95, 0.82], [-1.55, -0.82], [-2.15, 0.82], [-2.75, -0.8]];
