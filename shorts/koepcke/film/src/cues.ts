// THE CONTRACT: timing, layout, palettes and the camera. Every other file reads its numbers from here.
// "She fell three kilometres" (Juliane Koepcke, LANSA flight 508, 24 Dec 1971). About 40 s, 22 shots, three sets:
//   sky     open air: the turboprop, a storm, the row of seats tumbling through cloud                  origin x = -2000
//   cabin   the cabin of the plane, a window seat with a view of the jungle                              origin x = -1000
//   jungle  the rainforest: the crash clearing, a creek that widens into a river, a hut, a canoe    origin x = 2000
// In the jungle the watercourse runs toward -z: a creek at z 40, a stream at z -40, a river at z -110 with a village below.
import words from './words.json';

export const FPS = 60;
// v2: the acting, blinks and camera jolts keep their 30 fps timing in seconds
export const BASE_FPS = 30;
const WD = words as { w: string; s: number; e: number; cut?: boolean }[];
// v2: words dropped from a cut sit on their seam; nothing is triggered by them
const CUTW = new Set(WD.filter((w) => w.cut).flatMap((w) => [w.s, w.e]));
export const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.15) * FPS) / FPS;

// ---------- maths ----------
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const sprog = (t: number, a: number, b: number) => smooth(prog(t, a, b));
export type V3 = [number, number, number];
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const cutAt = (t: number) => (Math.floor(t * FPS) + 0.5) / FPS;
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------- shots ----------
export type SetId = 'sky' | 'cabin' | 'jungle';
export type PalId = 'fall' | 'cruise' | 'cabin' | 'storm' | 'jday' | 'jrain' | 'jmem' | 'jhut' | 'jdusk';
export const SHOTS: [number, SetId, PalId, string][] = [
  [0, 'sky', 'fall', 'S1 the seat row falls through cloud, the girl calm in it'],
  [8, 'sky', 'fall', 'S2 close on her calm face while she falls'],
  [17, 'sky', 'cruise', 'S3 rewind: the turboprop cruising over the jungle'],
  [21, 'cabin', 'cabin', 'S4 in the cabin: she at the window seat'],
  [32, 'sky', 'storm', 'S5 the storm tears the plane apart'],
  [37, 'sky', 'storm', 'S6 the seat row tumbles through the clouds'],
  [44, 'jungle', 'jday', 'S7 she wakes on the jungle floor'],
  [51, 'jungle', 'jday', 'S8 the empty clearing, the seat row alone'],
  [55, 'jungle', 'jday', 'S9 she stands: one shoe'],
  [61, 'jungle', 'jrain', 'S10 days: tally marks on a trunk'],
  [63, 'jungle', 'jrain', 'S11 rain and hunger'],
  [65, 'jungle', 'jrain', 'S12 her arm, a wound (not graphic)'],
  [71, 'jungle', 'jday', 'S13 she stops and remembers'],
  [77, 'jungle', 'jmem', 'S14 memory: her father by a creek'],
  [82, 'jungle', 'jmem', 'S15 the water: a leaf drifting downstream'],
  [85, 'jungle', 'jday', 'S16 aerial: creek, stream, river, village'],
  [93, 'jungle', 'jday', 'S17 she wades along the creek'],
  [99, 'jungle', 'jday', 'S18 she swims the river'],
  [103, 'jungle', 'jhut', 'S19 an empty hut on the bank'],
  [106, 'jungle', 'jhut', 'S20 two men working in the forest find her'],
  [116, 'jungle', 'jhut', 'S21 eleven tally marks on the hut post'],
  [121, 'jungle', 'jdusk', 'S22 the canoe at golden hour, up to the sky'],
];
const SHOT_WORDS = SHOTS.map((x) => x[0]);
let CUTS_: number[] | null = null;
export const CUTS = () => (CUTS_ ??= SHOT_WORDS.map((i) => (i === 0 ? 0 : cutAt(s(i) - 0.08))));
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const setOf = (t: number): SetId => SHOTS[shotNo(t) - 1][1];
export const palIdOf = (t: number): PalId => SHOTS[shotNo(t) - 1][2];

export const T = {
  fell: s(1), sky: s(7), lived: s(9), father: s(15), rewind: s(17), year: s(19),
  seventeen: s(23), plane: s(26), jungle: s(30), storm: s(33), tore: s(34), apart: s(36),
  strapped: s(40), woke: s(45), floor: s(50), gone: s(54), but: s(55), easy: s(59),
  days: s(61), rain: s(63), hunger: s(64), wound: s(67), then: s(71), stopped: s(73), remembered: s(75),
  her: s(77), follow: s(82), water: s(84), streams: s(85), rivers: s(89), people: s(92),
  so: s(93), wading: s(97), swimming: s(99), hut: s(105), men: s(109), found: s(114), eleven: s(116), fall: s(120),
  closer: s(121), sentence: s(127), home: s(130), end: e(130),
};

// ---------- the places ----------
export const SKY: V3 = [-2000, 0, 0], CABIN: V3 = [-1000, 0, 0], JUN: V3 = [2000, 0, 0];
export const J = (x: number, y: number, z: number): V3 => [JUN[0] + x, y, z];
export const K_ = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
// the watercourse (jungle coordinates, x relative to JUN): the centre line, the width, the flow toward -z
export const WZ0 = 46, WZ1 = -150;
export const creekX = (z: number) => 3 + 2.4 * Math.sin(z * 0.09 + 0.5) + (z < -70 ? (-70 - z) * 0.02 : 0);
export const creekW = (z: number) => z > 20 ? 0.9 : z > -50 ? lerp(0.9, 3.4, (20 - z) / 70) : z > -120 ? lerp(3.4, 15, (-50 - z) / 70) : 15;
export const HUT = { x: 12, z: -104 };   // the hut on the bank of the river (relative x)
// where the girl is in each part of the walk: along the bank, then wading, then swimming (z only, flows -z)
export const girlWalkZ = (t: number) => {
  if (t < s(61)) return 14;
  return 14 - 1.2 * (t - s(61));      // slow trudge in the rain
};

// ---------- palettes ----------
export type Pal = { hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; level: number; exp: number; bloom: number; fog: string; fogNear: number; fogFar: number; bg: string; sun: V3; sunCol: string; sunI: number };
const PALS: Record<PalId, Pal> = {
  // above a cloud deck in hard sun, the jungle a green haze far below
  fall: { hemiTop: '#8AB4FF', hemiBot: '#6A8A70', hemi: 0.75, amb: '#DDE8FF', ambI: 0.16, level: 1.1, exp: 1.1, bloom: 0.4, fog: '#B8D0F0', fogNear: 60, fogFar: 700, bg: '#7AA8E8', sun: [0.4, 0.8, 0.5], sunCol: '#FFF0D8', sunI: 3.2 },
  cruise: { hemiTop: '#7AA8F0', hemiBot: '#5A8A60', hemi: 0.7, amb: '#DDE8FF', ambI: 0.16, level: 1.1, exp: 1.1, bloom: 0.4, fog: '#B8D4F0', fogNear: 80, fogFar: 900, bg: '#7AA8E8', sun: [-0.5, 0.7, 0.5], sunCol: '#FFF0D8', sunI: 3.0 },
  cabin: { hemiTop: '#B8C0D8', hemiBot: '#6A5A48', hemi: 0.55, amb: '#FFE8C8', ambI: 0.2, level: 1.05, exp: 1.1, bloom: 0.38, fog: '#4A4838', fogNear: 8, fogFar: 40, bg: '#2A2820', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  storm: { hemiTop: '#4A5470', hemiBot: '#2A2E3E', hemi: 0.5, amb: '#9AA8D8', ambI: 0.12, level: 1.2, exp: 1.2, bloom: 0.5, fog: '#3A4258', fogNear: 20, fogFar: 260, bg: '#303850', sun: [-0.3, 0.8, 0.4], sunCol: '#C8D4FF', sunI: 1.1 },
  // the clearing under the canopy: green light, a few warm shafts
  jday: { hemiTop: '#9AC888', hemiBot: '#4A5A38', hemi: 0.62, amb: '#CFE8B0', ambI: 0.16, level: 1.1, exp: 1.12, bloom: 0.42, fog: '#7E9A78', fogNear: 14, fogFar: 150, bg: '#7E9A78', sun: [-0.35, 0.8, 0.45], sunCol: '#FFE8B0', sunI: 3.4 },
  jrain: { hemiTop: '#7A9A88', hemiBot: '#3A4A3A', hemi: 0.5, amb: '#A0B8A8', ambI: 0.14, level: 1.15, exp: 1.12, bloom: 0.4, fog: '#6A8272', fogNear: 8, fogFar: 70, bg: '#5E7466', sun: [-0.3, 0.85, 0.4], sunCol: '#B8D0C8', sunI: 1.0 },
  jmem: { hemiTop: '#F0D8A0', hemiBot: '#8A6A40', hemi: 0.6, amb: '#FFE0B0', ambI: 0.2, level: 1.0, exp: 1.12, bloom: 0.5, fog: '#D8C090', fogNear: 10, fogFar: 90, bg: '#E0C890', sun: [-0.6, 0.45, 0.5], sunCol: '#FFC878', sunI: 3.6 },
  jhut: { hemiTop: '#A8D0C8', hemiBot: '#5A6A48', hemi: 0.62, amb: '#D8E8C0', ambI: 0.16, level: 1.05, exp: 1.12, bloom: 0.42, fog: '#9AB8A4', fogNear: 20, fogFar: 220, bg: '#9AC0D8', sun: [-0.5, 0.65, 0.5], sunCol: '#FFE4B0', sunI: 3.4 },
  jdusk: { hemiTop: '#F0A878', hemiBot: '#5A5A48', hemi: 0.5, amb: '#FFC890', ambI: 0.16, level: 1.0, exp: 1.18, bloom: 0.55, fog: '#E0A070', fogNear: 25, fogFar: 300, bg: '#F0A070', sun: [-0.85, 0.28, -0.4], sunCol: '#FFB070', sunI: 4.0 },
};
export const palette = (t: number): Pal => PALS[palIdOf(t)];

// ---------- camera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const Sk = SKY, Cb = CABIN;
  const z = (x: number, y: number, zz: number): V3 => J(x, y, zz);
  return [
    // S1 "She fell three kilometres out of the sky": a slow orbit round the falling row of seats
    { t: c(1), p: K_(Sk, 3.4, 1.9, 5.0), l: K_(Sk, 0, 1.0, 0), f: 54, cut: true, ap: 6, fd: 6 },
    { t: end(1), p: K_(Sk, 1.6, 1.5, 5.4), l: K_(Sk, 0, 1.15, 0), f: 50, ap: 7, fd: 5.6 },
    // S2 "and lived because of one thing her father said.": close on her calm face
    { t: c(2), p: K_(Sk, 0.9, 1.5, 3.0), l: K_(Sk, 0, 1.42, 0), f: 44, cut: true, ap: 9, fd: 3.0 },
    { t: end(2), p: K_(Sk, 0.35, 1.46, 1.75), l: K_(Sk, 0, 1.42, 0), f: 40, ap: 11, fd: 1.75 },
    // S3 "Rewind to 1971.": the turboprop cruising over the jungle, seen from below and ahead
    { t: c(3), p: K_(Sk, -3, -1.5, 19.5), l: K_(Sk, -0.8, 0.3, 0), f: 50, cut: true, ap: 6, fd: 19 },
    { t: end(3), p: K_(Sk, 0.5, -1.2, 18.5), l: K_(Sk, 0.4, 0.3, 0), f: 50, ap: 6, fd: 18 },
    // S4 "She was seventeen, on a plane over the Peruvian jungle": the cabin, she at the window
    { t: c(4), p: K_(Cb, 0.9, 1.3, 3.8), l: K_(Cb, -0.55, 1.15, 0), f: 50, cut: true, ap: 8, fd: 3.9 },
    { t: end(4), p: K_(Cb, 0.3, 1.28, 3.2), l: K_(Cb, -0.7, 1.15, 0), f: 46, ap: 9, fd: 3.3 },
    // S5 "when a storm tore it apart.": the plane in the storm; it breaks on "tore"
    { t: c(5), p: K_(Sk, -7, 2.2, 14), l: K_(Sk, -1.0, 0.2, 0), f: 54, cut: true, ap: 6, fd: 15 },
    { t: end(5), p: K_(Sk, -5, 1.4, 12), l: K_(Sk, 0.5, -0.4, 0), f: 56, ap: 6, fd: 12 },
    // S6 "She fell still strapped to her seat,": chasing the tumbling row
    { t: c(6), p: K_(Sk, 2.3, 2.9, 4.3), l: K_(Sk, 0, 1.1, 0), f: 56, cut: true, ap: 7, fd: 5.2 },
    { t: end(6), p: K_(Sk, -1.9, 2.0, 4.6), l: K_(Sk, 0, 1.1, 0), f: 54, ap: 7, fd: 5.0 },
    // S7 "and woke up on the jungle floor.": low, her eyes opening
    { t: c(7), p: z(1.9, 0.55, 4.9), l: z(0.1, 0.45, 0.0), f: 50, cut: true, ap: 8, fd: 5.2, near: 0.02 },
    { t: end(7), p: z(1.3, 0.6, 3.8), l: z(0.15, 0.5, 0.0), f: 48, ap: 9, fd: 4.0, near: 0.02 },
    // S8 "Everyone else was gone.": a slow crane up over the empty clearing
    { t: c(8), p: z(6.5, 1.8, 7.5), l: z(0.4, 0.5, 0.0), f: 56, cut: true, ap: 7, fd: 9 },
    { t: end(8), p: z(5.0, 5.2, 8.5), l: z(0.4, 0.4, 0.0), f: 58, ap: 7, fd: 9.5 },
    // S9 "But that was the easy part.": she stands, one bare foot; push in
    { t: c(9), p: z(1.7, 1.15, 3.4), l: z(0, 0.95, 0), f: 52, cut: true, ap: 9, fd: 3.8 },
    { t: end(9), p: z(1.1, 1.2, 2.5), l: z(0, 1.0, 0), f: 48, ap: 10, fd: 2.7 },
    // S10 "Days passed.": tally marks scratched on a trunk; she trudges past it
    { t: c(10), p: z(2.4, 1.35, 11.3), l: z(3.9, 1.3, 14.0), f: 46, cut: true, ap: 10, fd: 3.0, near: 0.02 },
    { t: end(10), p: z(2.6, 1.35, 11.8), l: z(4.0, 1.3, 14.0), f: 44, ap: 11, fd: 2.6, near: 0.02 },
    // S11 "Rain, hunger,": a wide of her trudging, then standing spent
    { t: c(11), p: z(6.0, 1.6, 8.0), l: z(2.8, 1.0, 12.4), f: 54, cut: true, ap: 9, fd: 6 },
    { t: end(11), p: z(5.2, 1.4, 8.8), l: z(2.7, 0.95, 12.2), f: 52, ap: 9, fd: 5 },
    // S12 "and a wound crawling with maggots.": her arm, a graze, a swarm of flies
    { t: c(12), p: z(4.6, 1.3, 9.6), l: z(2.0, 1.15, 12.4), f: 44, cut: true, ap: 10, fd: 3.8, near: 0.02 },
    { t: end(12), p: z(4.1, 1.25, 10.2), l: z(2.0, 1.15, 12.4), f: 40, ap: 11, fd: 3.1, near: 0.02 },
    // S13 "Then she stopped, and remembered something.": push in on her face as the rain clears
    { t: c(13), p: z(3.8, 1.4, 10.4), l: z(2.2, 1.3, 12.4), f: 46, cut: true, ap: 10, fd: 2.8 },
    { t: end(13), p: z(3.0, 1.38, 11.2), l: z(2.2, 1.3, 12.4), f: 40, ap: 12, fd: 1.7 },
    // S14 "Her father had told her:": warm light, her father crouched by the creek
    { t: c(14), p: z(7.4, 1.3, 25.5), l: z(3.4, 0.9, 22.0), f: 50, cut: true, ap: 8, fd: 4.8 },
    { t: end(14), p: z(6.4, 1.25, 24.8), l: z(3.4, 0.9, 22.0), f: 46, ap: 9, fd: 3.9 },
    // S15 "follow the water.": the creek, leaves sailing away; the camera glides low along the water
    { t: c(15), p: z(creekX(22.0) + 0.45, 0.26, 22.0), l: z(creekX(18.6), 0.03, 18.6), f: 52, cut: true, ap: 10, fd: 3.8, near: 0.01 },
    { t: end(15), p: z(creekX(18.2) + 0.45, 0.28, 18.2), l: z(creekX(14.6), 0.03, 14.6), f: 50, ap: 12, fd: 3.8, near: 0.01 },
    // S16 "Streams feed rivers, and rivers lead to people.": a long rise from over the canopy along the water to the village
    { t: c(16), p: z(creekX(30) + 2, 30, 34), l: z(creekX(0), 0, -22), f: 58, cut: true, ap: 5, fd: 45 },
    { t: end(16), p: z(-2, 60, -52), l: z(3, 0, -128), f: 62, ap: 4, fd: 100 },
    // S17 "So she followed it, wading": tracking ahead of her in the creek, looking back at her
    { t: c(17), p: z(creekX(-28.2) + 0.2, 0.95, -28.2), l: z(creekX(-24.4) + 0.1, 0.8, -24.4), f: 54, cut: true, ap: 8, fd: 3.8 },
    { t: end(17), p: z(creekX(-29.8) + 0.5, 0.95, -29.8), l: z(creekX(-25.8) + 0.1, 0.8, -25.8), f: 54, ap: 8, fd: 3.8 },
    // S18 "and swimming,": low on the river, seen from the side as she crosses the frame
    { t: c(18), p: z(creekX(-80) - 4.6, 0.45, -79.2), l: z(creekX(-80) + 0.3, 0.12, -80.3), f: 52, cut: true, ap: 8, fd: 5.0 },
    { t: end(18), p: z(creekX(-80) - 4.3, 0.45, -80.4), l: z(creekX(-80) + 0.3, 0.12, -81.4), f: 50, ap: 8, fd: 4.8 },
    // S19 "until she found an empty hut.": the hut on the bank
    { t: c(19), p: z(HUT.x - 7.0, 1.6, HUT.z + 8.0), l: z(HUT.x, 1.3, HUT.z), f: 54, cut: true, ap: 8, fd: 11 },
    { t: end(19), p: z(HUT.x - 4.6, 1.5, HUT.z + 5.4), l: z(HUT.x, 1.3, HUT.z), f: 52, ap: 8, fd: 7 },
    // S20 "The next day, men working in the forest found her.": the men come out of the trees
    { t: c(20), p: z(HUT.x - 4.2, 1.45, HUT.z + 6.2), l: z(HUT.x + 0.8, 1.1, HUT.z - 0.2), f: 56, cut: true, ap: 9, fd: 7.6 },
    { t: end(20), p: z(HUT.x - 3.0, 1.4, HUT.z + 4.6), l: z(HUT.x + 0.6, 1.1, HUT.z - 0.1), f: 52, ap: 9, fd: 5.6 },
    // S21 "Eleven days after the fall.": the eleven marks on the hut post
    { t: c(21), p: z(HUT.x - 1.9, 1.3, HUT.z + 2.7), l: z(HUT.x - 0.9, 1.3, HUT.z + 1.5), f: 42, cut: true, ap: 12, fd: 1.6, near: 0.01 },
    { t: end(21), p: z(HUT.x - 1.6, 1.3, HUT.z + 2.4), l: z(HUT.x - 0.9, 1.3, HUT.z + 1.5), f: 40, ap: 13, fd: 1.25, near: 0.01 },
    // S22 "She fell three kilometres, and one sentence brought her home.": the canoe at golden hour, up to the sky
    { t: c(22), p: z(-3.4, 1.0, -118.2), l: z(6.4, 0.8, -118.3), f: 58, cut: true, ap: 8, fd: 9.8 },
    { t: DURATION - 1.7, p: z(-3.0, 2.0, -120.5), l: z(6.4, 1.0, -120.7), f: 54, ap: 8, fd: 9.8 },
    { t: DURATION, p: z(-3, 13, -118), l: z(6, 26, -150), f: 56, ap: 6, fd: 40 },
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
const JOLTS: [number, number][] = [[T.tore, 0.03], [T.woke, 0.012], [T.then, 0.01], [T.closer, 0.012]];
export const camAt = (t: number) => {
  const ks = shotOf(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  let r = gg((k) => k.r ?? 0);
  for (const [tj, a] of JOLTS) { if (CUTW.has(tj)) continue; const u = (t - tj - 0.1) * BASE_FPS; if (u >= 0 && u < 4) { const k = a * (1 - u / 4); l[0] += k * Math.sin(u * 2.7); l[1] += k * Math.cos(u * 3.1); r += k * 0.4 * Math.sin(u * 2.1); } }
  // the falls: a hand-held tremble; the storm tumble rolls the lens
  const n = shotNo(t);
  if (n === 1 || n === 2) { p[1] += 0.015 * Math.sin(t * 9); r += 0.012 * Math.sin(t * 2.3); }
  if (n === 5) r += 0.05 * Math.sin(t * 3.1);
  if (n === 6) r += 0.08 * Math.sin(t * 2.6);
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r, ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.04 };
};
