// THE CONTRACT: timing, layout, palettes and the camera. Every other file reads its numbers from here.
// "The Wave Made of Syrup" (the Great Molasses Flood, Boston, 15 January 1919). Type B, about 65.6 s, 30 shots, four sets:
//   street  Commercial Street in the North End: cobbles, brick tenements, the Atlantic Avenue El overhead, the molasses tank on
//           the harbour side, the pier and the tanker; the wave (a height field)                                origin x = 0
//   office  the company office: desk, green lamp, ledger, calendar                                              origin x = 300
//   court   the courtroom: the judge's bench, tall windows                                                      origin x = 400
//   sill    a tenement kitchen windowsill: the jar of cold molasses, the spoon standing up                      origin x = 500
// Axes in the street: -z runs north up the street toward the tank, +x east toward the harbour. Cuts, faces and camera moves are
// tied to words (words.json from the voice take), never to fixed seconds.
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
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------- shots ----------
export type SetId = 'street' | 'office' | 'court' | 'sill';
export type PalId = 'hook' | 'winter' | 'grey' | 'night' | 'office' | 'warm' | 'flow' | 'sill' | 'cool' | 'dusk' | 'court' | 'summer';
export const SHOTS: [number, SetId, PalId, string][] = [
  [0, 'street', 'hook', 'S1 aerial: the brown wave rolls down Commercial Street under the El'],
  [10, 'street', 'hook', 'S2 macro: the wave front stiffens on the cobbles round a boot'],
  [17, 'street', 'winter', 'S3 the kid on the snowy street, the El overhead'],
  [25, 'street', 'winter', 'S4 over the kid: the tank fills the end of the street'],
  [33, 'street', 'winter', 'S5 crane up the tank beside the five-storey tenement'],
  [39, 'street', 'winter', 'S6 the boss pats the tank by its SAFE sign'],
  [45, 'street', 'winter', 'S7 drips down a seam, the kid catches one on a stick'],
  [54, 'street', 'winter', 'S8 three kids with molasses lollipops'],
  [60, 'street', 'grey', 'S9 the tanker pumps; the wall bulges and groans'],
  [70, 'street', 'winter', 'S10 the leaks run into a widening puddle'],
  [74, 'street', 'winter', 'S11 painters roll brown over the grey'],
  [85, 'street', 'winter', 'S12 a streak vanishes; pull back: the tank is all brown'],
  [91, 'street', 'night', 'S13 night: the worker with a lantern, his ear to the steel'],
  [102, 'office', 'office', 'S14 the worker before the boss'],
  [113, 'office', 'office', 'S15 Relax. It\'s only molasses.'],
  [117, 'street', 'grey', 'S16 a fresh load: the tanker pipe gushing'],
  [124, 'street', 'warm', 'S17 the thermometer climbs, icicles drip'],
  [129, 'street', 'warm', 'S18 lunch on the crates; the rivets fly'],
  [138, 'street', 'warm', 'S19 the tank splits open'],
  [142, 'street', 'warm', 'S20 the wave, taller than a house, rolls at the lens'],
  [154, 'street', 'warm', 'S21 the chase: the kid runs, the wave behind'],
  [159, 'street', 'warm', 'S22 the El girders bend; the train stops at the edge'],
  [166, 'street', 'flow', 'S23 skimming the warm flow: it runs like water'],
  [177, 'sill', 'sill', 'S24 the cold jar: the spoon stands up'],
  [183, 'street', 'cool', 'S25 aerial: the wave spreads and frosts over'],
  [190, 'street', 'cool', 'S26 close: a wagon wheel and a horse held fast'],
  [198, 'street', 'dusk', 'S27 dusk: rescuers waist-deep under the bent El'],
  [201, 'court', 'court', 'S28 the lawyer and his bomb drawing'],
  [210, 'court', 'court', 'S29 the gavel slams on the photo of the torn tank'],
  [215, 'street', 'summer', 'S30 summer, decades later: the old kid smells the sweet air'],
];
const SHOT_WORDS = SHOTS.map((x) => x[0]);
let CUTS_: number[] | null = null;
export const CUTS = () => (CUTS_ ??= SHOT_WORDS.map((i) => (i === 0 ? 0 : cutAt(s(i) - 0.08))));
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const setOf = (t: number): SetId => SHOTS[shotNo(t) - 1][1];
export const palIdOf = (t: number): PalId => SHOTS[shotNo(t) - 1][2];

export const T = {
  wave: s(4), syrup: s(6), boston: s(9), cold: s(12), glue: s(16),
  imagine: s(17), january: s(19), kid: s(22), street: s(28), towers: s(29), steel: s(31), tank: s(32), five: s(33), stories: s(34), tall: s(35), full: s(36), molasses: s(38),
  company: s(40), safe: s(44), leaks: s(47), scoop: s(52), sweet: s(55), drips: s(56), free: s(58), candy: s(59),
  wrong: s(62), groans: s(65), filled: s(69), leaks2: s(71), worse: s(73), paints: s(81), brown: s(84), nobody: s(86), bleed: s(90),
  worker: s(92), scared: s(95), checks: s(97), night: s(101), warns: s(103), boss: s(105), waves: s(110), off: s(112), relax: s(113), only: s(115), molE: e(116),
  then: s(117), fresh: s(122), load: s(123), weather: s(125), warm: s(128), lunch: s(131), rivets: s(133), popping: s(135), gunshots: s(137),
  splits: s(140), open: s(141), two: s(142), million: s(143), wave2: s(149), taller: s(150), house: s(153), faster: s(154), run: s(158), bending: s(159), steel2: s(161), railway: s(164),
  deadly: s(170), warm2: s(171), water: s(176), cold2: s(178), solid: s(182), spreads: s(185), freezing: s(188), cools: s(190), sets: s(193), catches: s(197),
  twentyone: s(198), die: s(200), court: s(202), blames: s(205), anarchists: s(206), bomb: s(209), judge: s(211), tank3: s(214),
  decades: s(219), hot: s(221), summer: s(222), smelled: s(227), sweet2: s(228),
};

// ---------- the places ----------
export const OFFICE: V3 = [300, 0, 0], COURT: V3 = [400, 0, 0], SILL: V3 = [500, 0, 0];
// the street: cobbles from the tenement fronts (x = -8) to the yard; the tank on the harbour side, the El along the street
export const ST = { x0: -8, x1: 40, z0: 40, z1: -140 };
export const TANK: V3 = [22, 0, -62];
export const TR = 13.7, TH = 15.2;                 // 90 ft across, 50 ft tall (Wikipedia; History.com)
export const SEAM = Math.atan2(22, -18);           // the angle (around the tank, from +x toward +z) of the seam facing the street
export const tankPt = (a: number, y: number, r = TR): V3 => [TANK[0] + Math.cos(a) * r, y, TANK[2] + Math.sin(a) * r];
export const EL = { x0: 1.6, x1: 6.4, yb: 5.9, yt: 7.1, step: 10, z0: 40, z1: -140 };   // two lines of columns, plate girders on top
export const TEN_X = -8;                            // the tenement fronts
export const HOUSE = { x0: 10, x1: 16, z0: -14, z1: -22, h: 7.2 };   // a two-storey frame house on the harbour side (S20 scale)
export const SHED = { x0: 9, x1: 19, z0: -30, z1: -44, h: 4.2 };     // a freight shed
export const PIER_X = 38;                           // the harbour edge; the tanker lies along it
export const SHIP: V3 = [47, 0, -60];
export const SAFE_SIGN: V3 = tankPt(SEAM + 0.16, 2.3, TR + 0.05);

// ---------- the wave ----------
// The flood as a height field over the street: a front of radius R round the tank, a steep face, a tail that settles to a
// sheet. R is set per shot so each shot shows the moment it needs. v about 15 m/s (35 mph, Wikipedia).
export type WaveState = { R: number; peak: number; base: number; frost: number; warm: number } | null;
export const waveAt = (t: number): WaveState => {
  const n = shotNo(t), c0 = cutOf(n);
  const W = (R: number, base = 0.8, frost = 0, warm = 1, pk?: number): WaveState => ({ R, peak: pk ?? Math.max(base + 0.2, 8.5 * Math.pow(14 / Math.max(R, 14), 0.42)), base, frost, warm });
  switch (n) {
    case 1: return W(34 + 9 * (t - c0));
    case 2: return W(63.4 + 2.5 * (1 - Math.exp(-1.2 * (t - c0))), 0.22, clamp((t - T.cold) / 1.2) * 0.7, 0.4, 0.34);
    case 19: return W(TR + 0.2 + 9 * Math.max(0, t - T.splits - 0.25) ** 1.4);
    case 20: return W(22 + 10 * (t - c0));
    case 21: return W(66 + 6 * (t - c0));
    case 22: return W(50 + 6 * (t - c0));
    case 23: return W(54 + 3 * (t - c0), 0.9, 0, 1);
    case 25: return W(95 + 1.5 * (t - c0), 0.9, clamp((t - T.cools + 0.2) / 2.2), 0.2);
    case 26: return W(120, 0.85, 0.6 + 0.4 * clamp((t - T.sets) / 1.2), 0);
    case 27: return W(160, 0.9, 1, 0);
  }
  return null;
};

// ---------- palettes ----------
export type Pal = { hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; level: number; exp: number; bloom: number; fog: string; fogNear: number; fogFar: number; bg: string; sun: V3; sunCol: string; sunI: number };
const PALS: Record<PalId, Pal> = {
  // the hook: a low winter noon sun from behind the wave, glinting on its front
  hook: { hemiTop: '#6A88E0', hemiBot: '#8A7A88', hemi: 0.62, amb: '#FFE0C0', ambI: 0.14, level: 1.0, exp: 1.12, bloom: 0.4, fog: '#A8B0D0', fogNear: 60, fogFar: 520, bg: '#6A90E0', sun: [-0.35, 0.42, -0.84], sunCol: '#FFD8A8', sunI: 3.2 },
  // a clear January morning: a low sun from the south-east, cold blue shadows
  winter: { hemiTop: '#7A98E8', hemiBot: '#9A8C9C', hemi: 0.62, amb: '#FFE4C8', ambI: 0.14, level: 1.0, exp: 1.1, bloom: 0.36, fog: '#B8C4E4', fogNear: 60, fogFar: 600, bg: '#7AA0E8', sun: [0.55, 0.4, 0.73], sunCol: '#FFE2B8', sunI: 3.0 },
  // overcast: flat grey-violet light, the pump-house lamp
  grey: { hemiTop: '#8A90B8', hemiBot: '#6A6478', hemi: 0.8, amb: '#D8D8F0', ambI: 0.16, level: 1.0, exp: 1.12, bloom: 0.36, fog: '#9AA0B8', fogNear: 40, fogFar: 400, bg: '#9098B8', sun: [0.3, 0.8, 0.5], sunCol: '#E8E4F0', sunI: 1.4 },
  // night: moonlight and the worker's lantern
  night: { hemiTop: '#3A48B0', hemiBot: '#1E1A3A', hemi: 0.5, amb: '#9AA8FF', ambI: 0.1, level: 1.3, exp: 1.25, bloom: 0.44, fog: '#141A38', fogNear: 20, fogFar: 220, bg: '#0C1230', sun: [-0.4, 0.6, 0.7], sunCol: '#A8B8FF', sunI: 0.9 },
  office: { hemiTop: '#4A50D0', hemiBot: '#2E2050', hemi: 0.4, amb: '#7A72FF', ambI: 0.06, level: 1.6, exp: 1.3, bloom: 0.42, fog: '#1E1A3A', fogNear: 6, fogFar: 22, bg: '#0E0C20', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  // the warm day: the sun out, high and golden, the snow melting
  warm: { hemiTop: '#6A92F0', hemiBot: '#A89080', hemi: 0.62, amb: '#FFE8C8', ambI: 0.14, level: 1.0, exp: 1.08, bloom: 0.38, fog: '#C0C8E8', fogNear: 60, fogFar: 600, bg: '#6A98F0', sun: [0.45, 0.55, 0.7], sunCol: '#FFE0A8', sunI: 3.2 },
  // inside the flow: backlit amber
  flow: { hemiTop: '#6A80D8', hemiBot: '#8A6040', hemi: 0.55, amb: '#FFD8A0', ambI: 0.16, level: 1.0, exp: 1.1, bloom: 0.46, fog: '#C8A080', fogNear: 20, fogFar: 300, bg: '#7A90D8', sun: [-0.2, 0.32, -0.93], sunCol: '#FFC880', sunI: 3.6 },
  // the frosty windowsill: cold blue daylight through the pane
  sill: { hemiTop: '#7A90E8', hemiBot: '#4A4A70', hemi: 0.6, amb: '#D0DCFF', ambI: 0.14, level: 1.2, exp: 1.2, bloom: 0.4, fog: '#3A4470', fogNear: 4, fogFar: 30, bg: '#2A3460', sun: [0.2, 0.5, -0.84], sunCol: '#D8E4FF', sunI: 1.8 },
  // cooling: a paler afternoon light, blue in the shadows
  cool: { hemiTop: '#7A9AF0', hemiBot: '#8A8CA8', hemi: 0.66, amb: '#E0E8FF', ambI: 0.15, level: 1.0, exp: 1.1, bloom: 0.36, fog: '#B8C4E8', fogNear: 60, fogFar: 700, bg: '#7AA0E8', sun: [0.5, 0.42, 0.75], sunCol: '#FFE8D0', sunI: 2.8 },
  // dusk: a red sky, the rescuers' lanterns
  dusk: { hemiTop: '#5A58C0', hemiBot: '#8A4A58', hemi: 0.6, amb: '#FFB890', ambI: 0.12, level: 1.15, exp: 1.2, bloom: 0.44, fog: '#7A5070', fogNear: 30, fogFar: 300, bg: '#5A4890', sun: [-0.7, 0.14, -0.7], sunCol: '#FF9A60', sunI: 2.0 },
  court: { hemiTop: '#6A78D8', hemiBot: '#3A2C48', hemi: 0.5, amb: '#C8C8FF', ambI: 0.1, level: 1.3, exp: 1.25, bloom: 0.4, fog: '#2A2440', fogNear: 10, fogFar: 40, bg: '#1A1630', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  // summer, decades later: warm and green-gold
  summer: { hemiTop: '#5A8AF0', hemiBot: '#B8A070', hemi: 0.66, amb: '#FFF0D0', ambI: 0.15, level: 1.0, exp: 1.08, bloom: 0.38, fog: '#C8D8F0', fogNear: 60, fogFar: 700, bg: '#5A90F0', sun: [0.3, 0.75, 0.6], sunCol: '#FFE8B8', sunI: 3.3 },
};
export const palette = (t: number): Pal => PALS[palIdOf(t)];

// ---------- camera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const O = (o: V3, p: V3): V3 => add(o, p);
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const of = OFFICE, co = COURT, si = SILL;
  const seam = (y: number, r = TR + 0.6, da = 0) => tankPt(SEAM + da, y, r);
  return [
    // S1 "In 1919, a wave of syrup swept through Boston,": above the rooftops, pulling back down the street ahead of the wave
    { t: c(1), p: [-4, 21, -10], l: [8, 2, -36], f: 54, cut: true, ap: 5, fd: 30 },
    { t: end(1), p: [-3, 15, 6], l: [6, 2, -28], f: 56, ap: 5, fd: 32 },
    // S2 "and the cold turned it into glue.": down at the cobbles, the front creeping in round a boot, slowing
    { t: c(2), p: [-1.4, 0.35, 2.6], l: [-0.6, 0.25, -1.0], f: 52, cut: true, ap: 14, fd: 3.0 },
    { t: end(2), p: [-1.1, 0.3, 1.5], l: [-0.6, 0.22, -0.6], f: 50, ap: 16, fd: 1.9 },
    // S3 "Imagine it's January. You're a kid in Boston,": tracking beside the kid on the sidewalk, the El overhead
    { t: c(3), p: [-3.6, 1.0, 6.5], l: [-6.0, 1.0, 1.0], f: 58, cut: true, ap: 10, fd: 5.5 },
    { t: end(3), p: [-3.7, 1.05, 4.4], l: [-6.0, 1.05, -0.6], f: 56, ap: 11, fd: 4.9 },
    // S4 "and over your street towers a steel tank,": over the kid's shoulder, tilting up to the tank
    { t: c(4), p: [-5.2, 1.0, 2.8], l: [-4.6, 1.1, -2], f: 60, cut: true, ap: 9, fd: 3.4 },
    { t: T.towers, p: [-5.0, 1.05, 2.6], l: [4, 5, -40], f: 58, ap: 6, fd: 50 },
    { t: end(4), p: [-4.9, 1.1, 2.4], l: [8, 9, -50], f: 56, ap: 5, fd: 55 },
    // S5 "five stories tall, full of molasses.": a crane up the tank's side beside the tenement, over its roof
    { t: c(5), p: [-2, 1.6, -36], l: [8, 3, -56], f: 58, cut: true, ap: 6, fd: 22 },
    { t: T.full, p: [-1, 12, -38], l: [10, 13, -58], f: 56, ap: 6, fd: 22 },
    { t: end(5), p: [1, 21, -42], l: [16, 14, -60], f: 56, ap: 5, fd: 24 },
    // S6 "The company says it's perfectly safe.": orbiting the boss at the tank by the sign
    { t: c(6), p: seam(1.6, TR + 4.4, 0.35), l: seam(1.6, TR + 0.9, 0.12), f: 52, cut: true, ap: 11, fd: 4.2 },
    { t: end(6), p: seam(1.55, TR + 3.6, 0.0), l: seam(1.6, TR + 0.9, 0.12), f: 50, ap: 12, fd: 3.0 },
    // S7 "It even leaks a little, so you scoop up": down the seam, the drips running, to the kid's stick
    { t: c(7), p: seam(3.0, TR + 2.6, -0.05), l: seam(2.2, TR, -0.02), f: 50, cut: true, ap: 13, fd: 2.4 },
    { t: end(7), p: seam(1.3, TR + 2.4, -0.05), l: seam(1.05, TR + 0.6, -0.02), f: 50, ap: 13, fd: 1.9 },
    // S8 "the sweet drips for free candy.": pushing in on the three kids with their molasses lollipops
    { t: c(8), p: seam(1.1, TR + 5.0, -0.16), l: seam(1.0, TR + 1.7, -0.1), f: 52, cut: true, ap: 11, fd: 3.4 },
    { t: end(8), p: seam(1.05, TR + 3.6, -0.13), l: seam(1.05, TR + 1.7, -0.09), f: 50, ap: 13, fd: 2.0 },
    // S9 "But something's wrong. The tank groans every time it's filled.": the tanker's pipe; push toward the bulging wall
    { t: c(9), p: [44, 6, -34], l: [30, 6, -58], f: 54, cut: true, ap: 6, fd: 28 },
    { t: end(9), p: [39, 5, -42], l: [30, 6, -58], f: 52, ap: 7, fd: 19 },
    // S10 "The leaks get worse.": low along the widening puddle at the foot of the wall
    { t: c(10), p: seam(0.5, TR + 4.0, -0.3), l: seam(0.6, TR + 0.4, 0.0), f: 54, cut: true, ap: 10, fd: 4.2 },
    { t: end(10), p: seam(0.45, TR + 3.6, -0.18), l: seam(0.6, TR + 0.4, 0.05), f: 52, ap: 11, fd: 3.8 },
    // S11 "And instead of fixing them, the company paints the tank brown,": a crane alongside the painters' scaffold
    { t: c(11), p: seam(5.0, TR + 5.0, 0.36), l: seam(6.6, TR + 0.9, 0.24), f: 52, cut: true, ap: 9, fd: 6.4 },
    { t: end(11), p: seam(5.3, TR + 4.4, 0.3), l: seam(6.8, TR + 0.9, 0.22), f: 50, ap: 9, fd: 6.0 },
    // S12 "so nobody can see it bleed.": a macro on a streak going under the roller, then pulling back to the whole brown tank
    { t: c(12), p: seam(7.6, TR + 0.9, 0.06), l: seam(7.6, TR, 0.06), f: 50, cut: true, ap: 14, fd: 0.9 },
    { t: T.nobody, p: seam(7.6, TR + 1.4, 0.06), l: seam(7.6, TR, 0.06), f: 50, ap: 13, fd: 1.4 },
    { t: end(12), p: seam(9, TR + 25, 0.12), l: [TANK[0], 7, TANK[2]], f: 50, ap: 5, fd: 40 },
    // S13 "One worker is so scared he checks the tank every night.": behind him along the base, rounding to his face
    { t: c(13), p: seam(1.6, TR + 3.2, -0.28), l: seam(1.4, TR + 0.8, -0.06), f: 52, cut: true, ap: 11, fd: 4.0 },
    { t: end(13), p: seam(1.5, TR + 3.0, 0.1), l: seam(1.5, TR + 0.9, 0.0), f: 50, ap: 12, fd: 2.3 },
    // S14 "He warns his boss, and his boss just waves him off.": over the worker's shoulder onto the boss at his desk
    { t: c(14), p: O(of, [-0.05, 1.6, 2.5]), l: O(of, [0.15, 1.2, -1.0]), f: 52, cut: true, ap: 12, fd: 2.4 },
    { t: end(14), p: O(of, [-0.1, 1.55, 2.1]), l: O(of, [0.15, 1.25, -1.0]), f: 50, ap: 13, fd: 2.1 },
    // S15 "'Relax. It's only molasses.'": punching in on the boss's smirk
    { t: c(15), p: O(of, [0.15, 1.35, 0.55]), l: O(of, [0.1, 1.42, -1.05]), f: 50, cut: true, ap: 14, fd: 1.6 },
    { t: end(15), p: O(of, [0.12, 1.38, 0.15]), l: O(of, [0.1, 1.45, -1.05]), f: 48, ap: 15, fd: 1.2 },
    // S16 "Then, two days after a fresh load,": down the pipe from the ship to the brim of the tank
    { t: c(16), p: [40, 12, -50], l: [32, 14, -60], f: 52, cut: true, ap: 7, fd: 12 },
    { t: end(16), p: [36, 16, -52], l: [26, 15.6, -60], f: 52, ap: 8, fd: 11 },
    // S17 "the weather turns strangely warm,": rack from the thermometer to the street thawing
    { t: c(17), p: [-6.2, 1.7, -24.2], l: [-7.95, 1.75, -25.0], f: 50, cut: true, ap: 15, fd: 1.9 },
    { t: T.warm, p: [-6.0, 1.7, -24.0], l: [-7.95, 1.8, -25.0], f: 50, ap: 15, fd: 2.1 },
    { t: end(17), p: [-5.6, 1.75, -23.2], l: [0, 1.4, -34], f: 54, ap: 10, fd: 12 },
    // S18 "and at lunchtime the rivets start popping like gunshots.": the lunch crates, the seam behind; push, then slow motion
    { t: c(18), p: seam(1.4, TR + 8.0, -0.005), l: seam(1.3, TR + 2.4, -0.005), f: 56, cut: true, ap: 9, fd: 6.6 },
    { t: end(18), p: seam(1.6, TR + 6.8, -0.005), l: seam(2.5, TR + 0.5, -0.005), f: 54, ap: 9, fd: 5.0 },
    // S19 "The tank splits open.": wide from across the street; a fast pull back, a jolt
    { t: c(19), p: [-4, 6, -22], l: [16, 7, -58], f: 52, cut: true, ap: 5, fd: 42 },
    { t: end(19), p: [-5, 8, -10], l: [14, 6, -56], f: 54, ap: 5, fd: 50 },
    // S20 "Two million gallons roll out in a wave taller than a house,": street level, the wave coming at the lens, the camera backing
    { t: c(20), p: [3.5, 1.6, -8], l: [9, 5, -40], f: 60, cut: true, ap: 6, fd: 26 },
    { t: end(20), p: [3.0, 1.5, 8], l: [8, 5, -24], f: 62, ap: 6, fd: 22 },
    // S21 "faster than you can run,": in front of the running kid, the wave right behind him
    { t: c(21), p: [-1.0, 1.15, 14], l: [-1.4, 1.6, 0], f: 60, cut: true, ap: 9, fd: 6.0 },
    { t: end(21), p: [-1.2, 1.15, 26], l: [-1.6, 1.8, 12], f: 60, ap: 9, fd: 6.0 },
    // S22 "bending the steel of the railway above.": tilting up a buckling column to the girders and the stopped train
    { t: c(22), p: [-2, 2.0, -6], l: [3, 4.0, -24], f: 56, cut: true, ap: 7, fd: 16 },
    { t: end(22), p: [-2.6, 2.6, -4], l: [3, 7.6, -22], f: 56, ap: 7, fd: 17 },
    // S23 "Here's what made it deadly. Warm molasses runs almost like water,": skimming low over the warm flow, into the sun
    { t: c(23), p: [2, 1.4, 18], l: [3, 0.8, -10], f: 58, cut: true, ap: 7, fd: 10 },
    { t: end(23), p: [2.5, 1.15, 6], l: [4, 0.9, -24], f: 58, ap: 7, fd: 10 },
    // S24 "but cold molasses is nearly solid.": an orbit round the jar on the frosty sill
    { t: c(24), p: O(si, [0.32, 0.2, 0.42]), l: O(si, [0.0, 0.08, 0.0]), f: 46, cut: true, ap: 16, fd: 0.55, near: 0.01 },
    { t: end(24), p: O(si, [-0.3, 0.22, 0.42]), l: O(si, [0.0, 0.1, 0.0]), f: 46, ap: 16, fd: 0.55, near: 0.01 },
    // S25 "The wave spreads over the freezing street, cools fast,": high above, craning down as the frost creeps over it
    { t: c(25), p: [-6, 46, 30], l: [10, 0, -30], f: 50, cut: true, ap: 4, fd: 70 },
    { t: end(25), p: [-4, 34, 20], l: [8, 0, -26], f: 50, ap: 4, fd: 55 },
    // S26 "and sets around everyone it catches.": close on the wheel and the horse's legs, pushing in
    { t: c(26), p: [-1.2, 1.3, 2.2], l: [-3.2, 0.9, -3.8], f: 52, cut: true, ap: 12, fd: 6.0 },
    { t: end(26), p: [-1.7, 1.2, 0.6], l: [-3.2, 0.9, -3.8], f: 50, ap: 13, fd: 4.6 },
    // S27 "Twenty-one people die.": dusk, a slow crane up and back over the rescuers and the bent El
    { t: c(27), p: [-3, 2.2, 4], l: [4, 2.5, -24], f: 54, cut: true, ap: 7, fd: 16 },
    { t: end(27), p: [-3.6, 3.4, 7], l: [4, 3.4, -24], f: 54, ap: 7, fd: 18 },
    // S28 "In court, the company blames anarchists with a bomb.": push in on the lawyer's drawing
    { t: c(28), p: O(co, [1.5, 1.55, 2.6]), l: O(co, [0.0, 1.45, -0.4]), f: 52, cut: true, ap: 12, fd: 3.0 },
    { t: end(28), p: O(co, [0.95, 1.5, 1.4]), l: O(co, [0.05, 1.45, -0.3]), f: 50, ap: 13, fd: 1.8 },
    // S29 "The judge blames the tank.": the judge on the bench; punch in on the gavel coming down on the photo
    { t: c(29), p: O(co, [0.0, 1.75, 1.0]), l: O(co, [0.0, 1.9, -2.6]), f: 52, cut: true, ap: 12, fd: 3.4 },
    { t: T.judge + 0.15, p: O(co, [0.0, 1.95, 0.4]), l: O(co, [0.0, 2.0, -2.6]), f: 50, ap: 13, fd: 2.7 },
    { t: end(29), p: O(co, [0.0, 2.0, -0.9]), l: O(co, [0.0, 1.6, -2.4]), f: 50, ap: 15, fd: 1.4 },
    // S30 "They say that for decades, on hot summer days, the street still smelled sweet.": the summer street, craning up to the sky
    { t: c(30), p: [-3.0, 1.4, 4.0], l: [-5.2, 1.35, -0.6], f: 54, cut: true, ap: 11, fd: 4.6 },
    { t: T.smelled, p: [-2.8, 2.4, 5.0], l: [-4.8, 2.6, -1.0], f: 56, ap: 9, fd: 5.4 },
    { t: DURATION, p: [-2.4, 4.2, 7.0], l: [-2.0, 8.5, -8.0], f: 58, ap: 6, fd: 12 },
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
// a 4-frame impact jolt (the camera shakes, the cast stops dead)
const JOLTS: [number, number][] = [[T.splits, 0.04], [T.glue, 0.012], [T.bending, 0.03], [T.rivets, 0.012], [T.judge + 0.25, 0.02]];
export const camAt = (t: number) => {
  const ks = shotOf(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  let r = gg((k) => k.r ?? 0);
  for (const [tj, a] of JOLTS) { if (CUTW.has(tj)) continue; const u = (t - tj - 0.1) * BASE_FPS; if (u >= 0 && u < 4) { const k = a * (1 - u / 4); l[0] += k * Math.sin(u * 2.7); l[1] += k * Math.cos(u * 3.1); r += k * 0.4 * Math.sin(u * 2.1); } }
  // the chase: a running camera bobs
  if (shotNo(t) === 21) { p[1] += 0.035 * Math.abs(Math.sin(t * 9.5)); r += 0.008 * Math.sin(t * 4.7); }
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r, ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.04 };
};
