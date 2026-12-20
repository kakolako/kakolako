// THE CONTRACT: timing, layout, palettes and the camera. Every other file reads its numbers from here.
// "The Carpenter Who Beat the Stars" (John Harrison and the longitude problem). Type A, about 66 s, 28 shots, five sets:
//   sea    the open sea: a two-deck ship of the 1760s, rocks and surf; storm, moonlight and dawn     origin x = 0
//   shop   Harrison's workshop: a timber-beamed room, a free-standing bench, H1, H3, H4, clocks        origin x = 100
//   hall   the astronomers' octagon room: tall windows, a refractor, a globe, the Board's table        origin x = 200
//   cabin  the great cabin of HMS Deptford: stern windows, the chart table, a hanging lantern          origin x = 300
//   watch  inside the watch: the plate, the wheels, the balance, its spring and the brass-steel curb   origin x = 400
// Cuts, faces and camera moves are tied to words (words.json from the voice take), never to fixed seconds.
import words from './words.json';

export const FPS = 60;
// v2: the acting, blinks and camera jolts keep their 30 fps timing in seconds
export const BASE_FPS = 30;
const WD = words as { w: string; s: number; e: number; cut?: boolean }[];
// v2: words dropped from a cut sit on their seam; nothing is triggered by them
const CUTW = new Set(WD.filter((w) => w.cut).flatMap((w) => [w.s, w.e]));
export const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.15) * FPS) / FPS;   // the last word lands 1.15 s before the end

// ---------- maths ----------
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const sprog = (t: number, a: number, b: number) => smooth(prog(t, a, b));
export type V3 = [number, number, number];
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const cutAt = (t: number) => (Math.floor(t * FPS) + 0.5) / FPS;   // cuts land between frames
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------- shots ----------
export type SetId = 'sea' | 'shop' | 'hall' | 'cabin' | 'watch';
export type PalId = 'storm' | 'moon' | 'dawn' | 'hallN' | 'hallD' | 'shopD' | 'shopN' | 'shopLow' | 'shopDawn' | 'cabinN' | 'cabinD' | 'watch' | 'watchHot';
// [first word, set, palette, what it shows]
export const SHOTS: [number, SetId, PalId, string][] = [
  [0, 'sea', 'storm', 'S1 a ship pitching in a night storm, its stern lanterns swinging'],
  [6, 'hall', 'hallN', 'S2 an astronomer at the great refractor, the Moon in the tall window'],
  [11, 'shop', 'shopN', 'S3 the old carpenter checks his watch (where the story ends)'],
  [17, 'cabin', 'cabinN', 'S4 the master over the chart: east or west? the dividers wander'],
  [31, 'sea', 'storm', 'S5 the bow drives onto the rocks'],
  [35, 'hall', 'hallN', 'S6 the Act on the table: REWARD £20,000, a chest of guineas'],
  [49, 'hall', 'hallN', 'S7 the three judges; crane up to the stars in the windows'],
  [61, 'shop', 'shopD', 'S8 the carpenter disagrees: arms folded, head shake'],
  [64, 'shop', 'shopD', 'S9 a clock in a box, the noon sunbeam, the pin on the chart'],
  [80, 'hall', 'hallN', 'S10 the mocker laughs: a clock? on a rolling ship?'],
  [94, 'shop', 'shopD', 'S11 H1 on its rocking stand, the balances swing, the hands drift'],
  [104, 'shop', 'shopN', 'S12 the wall of almanacs 1740-1759, then H3: NINETEEN years'],
  [109, 'shop', 'shopLow', 'S13 older and poorer: one candle, an empty purse, still filing'],
  [118, 'sea', 'moon', 'S14 1761: the ship sails for Jamaica under the moon'],
  [127, 'cabin', 'cabinN', 'S15 the son holds a clock that fits in one hand'],
  [135, 'cabin', 'cabinN', 'S16 the log: one week, one month, two months'],
  [141, 'cabin', 'cabinD', 'S17 Jamaica in the windows: off by five seconds'],
  [147, 'hall', 'hallN', 'S18 the judges refuse: do it again, take it apart, build two more'],
  [161, 'hall', 'hallN', 'S19 the globe: the Earth turns fifteen degrees every hour'],
  [172, 'cabin', 'cabinN', 'S20 the chart: four minutes = one degree'],
  [183, 'watch', 'watchHot', 'S21 inside the watch: heat makes metal grow'],
  [191, 'watch', 'watch', 'S22 brass joined to steel: the curb bends and pulls back'],
  [204, 'hall', 'hallD', 'S23 at almost eighty: the King tests it himself'],
  [215, 'hall', 'hallD', 'S24 Parliament finally paid'],
  [218, 'sea', 'dawn', 'S25 Cook takes a copy around the world'],
  [229, 'sea', 'dawn', 'S26 Cook on the quarterdeck: our trusty friend'],
  [232, 'hall', 'hallN', 'S27 they looked up at the stars'],
  [238, 'shop', 'shopDawn', 'S28 he looked down at his watch'],
];
const SHOT_WORDS = SHOTS.map((x) => x[0]);
let CUTS_: number[] | null = null;
export const CUTS = () => (CUTS_ ??= SHOT_WORDS.map((i) => (i === 0 ? 0 : cutAt(s(i) - 0.08))));
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const setOf = (t: number): SetId => SHOTS[shotNo(t) - 1][1];
export const palIdOf = (t: number): PalId => SHOTS[shotNo(t) - 1][2];

// word anchors used by the acting and props
export const T = {
  lost: s(3), astronomers: s(7), moon: s(10), carpenter: s(12), checked: s(14), watch: s(16),
  east: s(26), west: s(28), hit: s(33), rocks: s(34),
  offered: s(37), twenty: s(38), pounds: s(40), fortune: s(42), fix: s(47),
  judges: s(51), sure: s(54), stars: s(60), disagreed: s(63), carry: s(64), box: s(69), compare: s(70), sun: s(74), position: s(79),
  laughed: s(82), clockQ: s(84), rolling: s(87), wrong: s(91), dinner: s(93), right: s(99), giant: s(101), drifted: s(103), nineteen: s(107), years: s(108),
  older: s(112), poorer: s(114), kept: s(116), building: s(117),
  then: s(118), y1761: s(120), son: s(123), jamaica: s(126), clock2: s(129), hand: s(134),
  week: s(135), month: s(137), two: s(139), off: s(143), five: s(145), seconds: s(146),
  judges2: s(148), pay: s(151), doAgain: s(152), apart: s(155), build: s(158), more: s(160),
  missed: s(164), earth: s(166), fifteen: s(168), hour: s(171), four: s(173), degree: s(179), map: s(182),
  heat: s(184), grow: s(187), drift: s(190), joined: s(193), brass: s(194), steel: s(196), stretches: s(198), pulls: s(201), back: s(203),
  eighty: s(206), begged: s(208), king: s(210), tested: s(212), himself: s(214), parliament: s(215), paid: s(217),
  cook: s(219), copy: s(222), world: s(225), trusty: s(230), friend: s(231),
  looked: s(233), up: s(234), stars2: s(237), down: s(240), watch2: s(243),
};

// ---------- the places ----------
export const SEA: V3 = [0, 0, 0], SHOP: V3 = [100, 0, 0], HALL: V3 = [200, 0, 0], CABIN: V3 = [300, 0, 0], WATCH: V3 = [400, 0, 0];
// shop: 6 x 5 m, low beams; the window in the LEFT wall (sun from the left), a free-standing bench in the middle of the room,
// Harrison behind it facing the lens; tools, the chart and a long-case clock on the back wall
export const SHOP_W = { x0: 97, x1: 103, zb: -3.5, zf: 1.5, h: 2.9 };
export const SHOP_WIN = { z0: -1.25, z1: 0.15, y0: 1.0, y1: 2.3 };        // in the left wall (x = SHOP_W.x0)
export const BENCH: V3 = [100.2, 0, -1.85];                                // bench centre; 2.4 x 0.8, top at BENCH_TOP
export const BENCH_TOP = 0.88;
export const HAR: V3 = [100.2, 0, -2.6];                                   // Harrison's place behind the bench
export const HAR_SIDE: V3 = [101.72, 0, -2.05];                            // at the bench's right end, beside H3 (the watch shots)
export const H1_POS: V3 = [98.45, 0, -2.35];                               // H1 on its rocking stand, left of the bench
export const H3_POS: V3 = [101.05, BENCH_TOP, -1.8];                       // H3 in its gimballed table case, on the bench
export const H4_BENCH: V3 = [100.62, BENCH_TOP, -1.58];
export const CHART_SHOP: V3 = [101.35, 1.72, -3.47];                       // the sea chart pinned to the back wall
export const ALMANACS = { x: 102.97, z0: -2.9, z1: -0.2, y0: 0.95, y1: 2.15 };   // the wall of almanac sheets, right wall
export const NOON: V3 = [98.95, 0, -0.55];                                 // the brass noon line in the floor (the sunbeam lands here)
// hall: an octagon, apothem 4.6 m, 6.2 m high; tall windows in the back three faces; the Board's table in the middle
export const HALL_A = 4.6, HALL_H = 6.2;
export const TABLE: V3 = [200, 0, -1.4];                                   // 2.6 x 1.0, green baize, top at TABLE_TOP
export const TABLE_TOP = 0.78;
export const SCOPE: V3 = [198.1, 0, -3.25];                                // the refractor's tripod foot
export const GLOBE: V3 = [202.25, 0, -2.35];                               // the terrestrial globe's stand
export const GLOBE_C: V3 = [202.25, 1.12, -2.35], GLOBE_R = 0.34;
export const MOON_DIR: V3 = [-0.18, 0.5, -1];                              // the Moon, seen through the back window
// cabin: the great cabin, stern windows across the back (z -3.0), low beams
export const CAB_W = { x0: 296.6, x1: 303.4, zb: -3.0, zf: 1.4, h: 2.2 };
export const CTABLE: V3 = [300, 0, -1.5];                                 // 1.7 x 0.95, top at CTABLE_TOP
export const CTABLE_TOP = 0.76;
export const LANTERN: V3 = [299.3, 2.12, -1.35];               // high over the log end, clear of every face
export const LOGBOOK: V3 = [299.5, CTABLE_TOP, -1.25];
export const WATCHBOX: V3 = [300.42, CTABLE_TOP, -1.3];
// watch: the movement at 1:40 scale: the pillar plate is the floor; the balance (radius 1.25) turns over its spring
export const BAL: V3 = [400, 1.25, -2.6], BAL_R = 1.25;
export const CURB_A: V3 = [397.9, 0.62, -1.3], CURB_B: V3 = [399.55, 0.62, -2.05];
// sea: the ship sails toward +x; the rocks lie ahead of her bow in S5
export const SHIP_L = 38;
export const ROCKS: V3 = [34, 0, -22];
// where the ship is, per shot: position of the waterline centre, heading (rad, 0 = bow toward +x), pitch, roll
export const shipAt = (t: number): { p: V3; yaw: number; pitch: number; roll: number; decks: 1 | 2 } => {
  const n = shotNo(t), pal = palIdOf(t);
  const storm = pal === 'storm', k = storm ? 1 : pal === 'moon' ? 0.25 : 0.32;
  const pitch = k * (0.07 * Math.sin(t * 1.3) + 0.03 * Math.sin(t * 2.1 + 1)), roll = k * (0.09 * Math.sin(t * 0.9 + 0.5) + 0.03 * Math.sin(t * 1.7));
  const heave = k * (0.5 * Math.sin(t * 1.1) + 0.2 * Math.sin(t * 1.9 + 2));
  if (n === 5) { // she drives onto the rocks: running, then stopped dead on the word, bow up, heeled over
    const hitT = T.rocks + 0.06, u = clamp((t - (hitT - 1.0)) / 1.0), x = 13.6 - 6 * (1 - u) * (1 - u) * 0 - (1 - u) * 5.5;
    const after = clamp((t - hitT) / 0.25);
    return { p: [x, heave * 0.4 + after * 0.6, -22], yaw: 0, pitch: pitch * 0.4 - after * 0.07, roll: roll * 0.4 + after * 0.12, decks: 2 };
  }
  if (n === 26) return { p: [0, heave * 0.35, -20], yaw: 0, pitch: pitch * 0.5, roll: roll * 0.5, decks: 1 };   // on her deck: the lens rides with her
  if (n >= 25) return { p: [lerp(-4, 4, prog(t, cutOf(25), cutOf(26))), heave * 0.5, -20], yaw: 0, pitch, roll, decks: 1 };
  return { p: [n === 14 ? lerp(-6, 4, prog(t, cutOf(14), cutOf(15))) : lerp(-2, 2, prog(t, 0, 1.3)), heave, -20], yaw: 0, pitch, roll, decks: 2 };
};

// a point given in the ship's own frame (x toward the bow, y up from the waterline, z to starboard... the camera's side) to the world:
// roll about x, then pitch about z, then yaw about y, then the ship's position (three.js Euler order 'YZX' does the same)
export const shipWorld = (q: V3, t: number): V3 => {
  const sh = shipAt(t);
  const cr = Math.cos(sh.roll), sr = Math.sin(sh.roll), cp = Math.cos(sh.pitch), sp = Math.sin(sh.pitch), cy = Math.cos(sh.yaw), sy = Math.sin(sh.yaw);
  const y1 = q[1] * cr - q[2] * sr, z1 = q[1] * sr + q[2] * cr;
  const x2 = q[0] * cp - y1 * sp, y2 = q[0] * sp + y1 * cp;
  return [sh.p[0] + x2 * cy + z1 * sy, sh.p[1] + y2, sh.p[2] - x2 * sy + z1 * cy];
};
// the quarterdeck, where Cook stands in S26 (ship frame)
export const QD_Y = 5.6;
export const COOK_AT: V3 = [-12.2, QD_Y, -0.3];

// ---------- palettes ----------
export type Pal = { hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; level: number; exp: number; bloom: number; fog: string; fogNear: number; fogFar: number; bg: string };
const PALS: Record<PalId, Pal> = {
  // the storm: blue-violet night, the stern lanterns the only warm thing
  storm: { hemiTop: '#3A48C0', hemiBot: '#1E1436', hemi: 0.5, amb: '#B4B8F0', ambI: 0.14, level: 0.9, exp: 1.3, bloom: 0.42, fog: '#161A36', fogNear: 20, fogFar: 140, bg: '#0A0C1C' },
  // calm moonlight: silver-blue
  moon: { hemiTop: '#4A58D0', hemiBot: '#22184A', hemi: 0.6, amb: '#C8CCFF', ambI: 0.16, level: 0.9, exp: 1.35, bloom: 0.42, fog: '#1C2246', fogNear: 40, fogFar: 260, bg: '#0C1028' },
  // golden dawn: a warm horizon, a violet zenith
  dawn: { hemiTop: '#7A7CE0', hemiBot: '#5A3A52', hemi: 0.75, amb: '#FFD8B0', ambI: 0.2, level: 1.0, exp: 1.3, bloom: 0.38, fog: '#C8907A', fogNear: 60, fogFar: 420, bg: '#3A2A4A' },
  // the octagon room at night: candles on the table, moonlight through the windows
  hallN: { hemiTop: '#4A50D0', hemiBot: '#2E2050', hemi: 0.42, amb: '#7A72FF', ambI: 0.06, level: 1.55, exp: 1.3, bloom: 0.42, fog: '#1E1A3A', fogNear: 8, fogFar: 40, bg: '#0E0C20' },
  // the King's observatory by day: warm sun through the tall windows
  hallD: { hemiTop: '#8A9AE8', hemiBot: '#6A4A52', hemi: 0.7, amb: '#C8B8F0', ambI: 0.16, level: 1.3, exp: 1.25, bloom: 0.36, fog: '#6A6080', fogNear: 10, fogFar: 60, bg: '#8CA0D0' },
  // the workshop by day: a hard sunbeam through the left window
  shopD: { hemiTop: '#7A84E0', hemiBot: '#4A3048', hemi: 0.6, amb: '#B8A8F0', ambI: 0.12, level: 1.35, exp: 1.25, bloom: 0.38, fog: '#3A3050', fogNear: 8, fogFar: 30, bg: '#6A78A8' },
  // the workshop at night: candles and a lantern
  shopN: { hemiTop: '#4A50D0', hemiBot: '#2E2050', hemi: 0.42, amb: '#7A72FF', ambI: 0.06, level: 1.6, exp: 1.3, bloom: 0.42, fog: '#1E1A3A', fogNear: 6, fogFar: 26, bg: '#0E0C20' },
  // the low point: one candle
  shopLow: { hemiTop: '#3A40B0', hemiBot: '#22183E', hemi: 0.34, amb: '#6E66F0', ambI: 0.05, level: 1.6, exp: 1.3, bloom: 0.44, fog: '#16122E', fogNear: 4, fogFar: 22, bg: '#0A0818' },
  // the closer: first light in the window, the candle still burning
  shopDawn: { hemiTop: '#8A7CE8', hemiBot: '#4A2E62', hemi: 0.6, amb: '#C8A8F0', ambI: 0.14, level: 1.4, exp: 1.3, bloom: 0.38, fog: '#3A2A4E', fogNear: 6, fogFar: 30, bg: '#2A1E3A' },
  // the great cabin at night: the hanging lantern, moonlight on the stern windows
  cabinN: { hemiTop: '#4A50D0', hemiBot: '#2E2050', hemi: 0.42, amb: '#7A72FF', ambI: 0.06, level: 1.6, exp: 1.3, bloom: 0.42, fog: '#1E1A3A', fogNear: 6, fogFar: 30, bg: '#0E0C20' },
  // Jamaica: hard tropical sun through the stern windows
  cabinD: { hemiTop: '#7A9AF0', hemiBot: '#5A4050', hemi: 0.7, amb: '#C8C0F0', ambI: 0.16, level: 1.3, exp: 1.22, bloom: 0.36, fog: '#5A6A90', fogNear: 10, fogFar: 60, bg: '#7AA8E0' },
  // inside the watch: gilt brass in a dark case, a cool fill, warm jewels
  watch: { hemiTop: '#4A58D0', hemiBot: '#3A2450', hemi: 0.5, amb: '#9A90FF', ambI: 0.08, level: 1.4, exp: 1.3, bloom: 0.42, fog: '#1A1430', fogNear: 6, fogFar: 26, bg: '#0C0A18' },
  // the same, heated: orange glow, the metal swelling
  watchHot: { hemiTop: '#6A48A8', hemiBot: '#5A2430', hemi: 0.5, amb: '#FFA080', ambI: 0.1, level: 1.4, exp: 1.3, bloom: 0.46, fog: '#3A1A1E', fogNear: 6, fogFar: 26, bg: '#1C0C0C' },
};
export const palette = (t: number): Pal => PALS[palIdOf(t)];

// ---------- camera ----------
// Keys per shot (cut: true opens a shot). Monotone Hermite through a shot's keys. f = vertical fov (deg), ap = depth-of-field
// aperture (px of blur), fd = focus distance (defaults to the look point).
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const O = (o: V3, p: V3): V3 => add(o, p);
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const sh = SHOP, hl = HALL, cb = CABIN, wt = WATCH;
  return [
    // S1 "To find ships lost at sea": low over the swell behind the ship, pushing in on her lit stern as she pitches
    { t: c(1), p: [-40, 3.0, -2], l: [-18, 6.5, -20], f: 56, cut: true, ap: 6, fd: 30 },
    { t: end(1), p: [-33, 3.2, -6.5], l: [-17, 7.2, -20], f: 52, ap: 7, fd: 22 },
    // S2 "Britain's astronomers studied the Moon": the astronomer at the refractor, the Moon in the window behind
    { t: c(2), p: O(hl, [-0.55, 1.35, -0.4]), l: O(hl, [-1.78, 1.85, -3.4]), f: 54, cut: true, ap: 10, fd: 3.0 },
    { t: end(2), p: O(hl, [-0.85, 1.42, -1.05]), l: O(hl, [-1.6, 1.95, -3.4]), f: 50, ap: 11, fd: 2.4 },
    // S3 "A carpenter just checked his watch": close on the old carpenter, the watch at his chest, a slow push
    { t: c(3), p: O(sh, [1.08, 1.46, 0.38]), l: O(sh, [1.68, 1.2, -2.05]), f: 46, cut: true, ap: 13 },
    { t: end(3), p: O(sh, [1.22, 1.42, 0.02]), l: O(sh, [1.68, 1.2, -2.05]), f: 44, ap: 14 },
    // S4 "at sea, sailors couldn't tell how far east or west they were": over the chart, then up to the puzzled master
    { t: c(4), p: O(cb, [0.55, 1.62, 0.05]), l: O(cb, [-0.22, 1.2, -1.95]), f: 50, cut: true, ap: 10, fd: 2.3 },
    { t: T.west, p: O(cb, [0.4, 1.56, -0.15]), l: O(cb, [-0.26, 1.32, -2.05]), f: 48, ap: 11, fd: 2.05 },
    { t: end(4), p: O(cb, [0.25, 1.52, -0.3]), l: O(cb, [-0.28, 1.42, -2.12]), f: 46, ap: 12, fd: 1.9 },
    // S5 "Ships just hit rocks.": low on the rocks, the bow coming straight at us; the jolt on "rocks"
    { t: c(5), p: [49, 3.0, -12.5], l: [29, 4.5, -22], f: 54, cut: true, ap: 6, fd: 19 },
    { t: end(5), p: [48, 3.2, -13.2], l: [31, 4.2, -22], f: 52, ap: 6, fd: 17 },
    // S6 "So Britain offered twenty thousand pounds, a fortune, to anyone who could fix it.": across the table to the Act and the gold
    { t: c(6), p: O(hl, [-0.2, 1.5, -0.45]), l: O(hl, [-0.08, 0.78, -1.3]), f: 46, cut: true, ap: 12 },
    { t: T.fortune - 0.25, p: O(hl, [-0.12, 1.42, -0.6]), l: O(hl, [-0.06, 0.78, -1.3]), f: 44, ap: 12 },
    { t: T.fortune + 0.2, p: O(hl, [0.3, 1.52, -0.8]), l: O(hl, [0.42, 0.82, -1.5]), f: 44, ap: 13 },
    { t: end(6), p: O(hl, [0.34, 1.46, -0.92]), l: O(hl, [0.43, 0.84, -1.5]), f: 42, ap: 14 },
    // S7 "But the judges were astronomers, sure the answer was in the stars.": the three judges, then crane up to the windows
    { t: c(7), p: O(hl, [0.0, 1.45, 1.9]), l: O(hl, [0.0, 1.3, -2.3]), f: 56, cut: true, ap: 9, fd: 4.2 },
    { t: T.sure, p: O(hl, [0.0, 1.5, 1.45]), l: O(hl, [0.0, 1.36, -2.3]), f: 54, ap: 10, fd: 3.75 },
    { t: end(7), p: O(hl, [0.0, 2.5, 0.9]), l: O(hl, [0.0, 4.4, -4.6]), f: 56, ap: 8, fd: 5.0 },
    // S8 "The carpenter disagreed.": young Harrison behind his bench, a slow push
    { t: c(8), p: O(sh, [0.55, 1.5, 0.38]), l: O(sh, [0.22, 1.28, -2.6]), f: 48, cut: true, ap: 12 },
    { t: end(8), p: O(sh, [0.48, 1.48, 0.02]), l: O(sh, [0.21, 1.3, -2.6]), f: 46, ap: 13 },
    // S9 "Carry London's time in a box, compare it with the sun, and you've got your position.": the box clock, the sunbeam, the pin
    { t: c(9), p: O(sh, [0.75, 1.52, 0.42]), l: O(sh, [-0.05, 1.22, -2.6]), f: 48, cut: true, ap: 11 },
    { t: T.compare - 0.12, p: O(sh, [0.62, 1.5, 0.18]), l: O(sh, [-0.1, 1.24, -2.6]), f: 48, ap: 11 },
    { t: T.sun - 0.02, p: O(sh, [1.0, 0.5, 0.6]), l: O(sh, [-2.4, 1.3, -0.45]), f: 56, ap: 8, fd: 2.4 },
    { t: T.position - 0.3, p: O(sh, [0.9, 0.52, 0.5]), l: O(sh, [-2.4, 1.3, -0.48]), f: 55, ap: 8, fd: 2.3 },
    { t: T.position + 0.05, p: O(sh, [1.05, 1.66, -1.2]), l: O(sh, [1.32, 1.72, -3.47]), f: 52, ap: 11 },
    { t: end(9), p: O(sh, [1.2, 1.72, -1.72]), l: O(sh, [1.3, 1.72, -3.47]), f: 52, ap: 11 },
    // S10 "One astronomer laughed, 'A clock? On a rolling ship? It'll be wrong by dinner.'": the mocker, close, the judge soft beside
    { t: c(10), p: O(hl, [-0.6, 1.48, -0.1]), l: O(hl, [-0.98, 1.36, -2.4]), f: 50, cut: true, ap: 12, fd: 2.3 },
    { t: end(10), p: O(hl, [-0.7, 1.48, -0.45]), l: O(hl, [-0.9, 1.4, -2.35]), f: 50, ap: 13, fd: 1.95 },
    // S11 "And at first, they were right. The giant clocks drifted,": H1 rocking on its stand, Harrison grey behind
    { t: c(11), p: O(sh, [-0.55, 1.36, 0.45]), l: O(sh, [-1.25, 1.06, -2.7]), f: 52, cut: true, ap: 11 },
    { t: end(11), p: O(sh, [-0.75, 1.3, 0.0]), l: O(sh, [-1.28, 1.04, -2.7]), f: 50, ap: 12 },
    // S12 "and one took NINETEEN years.": along the wall of almanacs, ending on H3; a punch on NINETEEN
    { t: c(12), p: O(sh, [1.45, 1.52, 0.6]), l: O(sh, [2.97, 1.55, -1.25]), f: 52, cut: true, ap: 10 },
    { t: T.nineteen - 0.05, p: O(sh, [1.5, 1.48, -0.05]), l: O(sh, [2.97, 1.5, -2.1]), f: 52, ap: 10 },
    { t: T.nineteen + 0.15, p: O(sh, [1.25, 1.4, -0.5]), l: O(sh, [1.05, 1.12, -1.8]), f: 48, ap: 13 },
    { t: end(12), p: O(sh, [1.22, 1.38, -0.65]), l: O(sh, [1.05, 1.12, -1.8]), f: 46, ap: 13 },
    // S13 "The carpenter got older and poorer, and kept building.": a slow push on the old man at one candle
    { t: c(13), p: O(sh, [-0.1, 1.48, 0.5]), l: O(sh, [0.2, 1.2, -2.6]), f: 50, cut: true, ap: 11 },
    { t: end(13), p: O(sh, [0.08, 1.42, 0.05]), l: O(sh, [0.2, 1.22, -2.6]), f: 46, ap: 12 },
    // S14 "Then, in seventeen sixty-one, his son sailed to Jamaica": the ship under the moon, the camera rising
    { t: c(14), p: [-34, 3.5, 22], l: [-2, 7, -20], f: 50, cut: true, ap: 5, fd: 50 },
    { t: end(14), p: [-28, 11, 20], l: [2, 6, -20], f: 50, ap: 5, fd: 48 },
    // S15 "with a clock that fit in one hand.": the son holds it up; push to the watch
    { t: c(15), p: O(cb, [0.3, 1.42, 0.25]), l: O(cb, [0.12, 1.36, -2.2]), f: 48, cut: true, ap: 12, fd: 2.4 },
    { t: end(15), p: O(cb, [0.3, 1.4, 0.1]), l: O(cb, [0.19, 1.38, -2.2]), f: 48, ap: 13, fd: 2.25 },
    // S16 "One week. One month. Two months.": the log on the table; a step in on each
    { t: c(16), p: O(cb, [-0.5, 1.32, -0.75]), l: O(cb, [-0.5, 0.77, -1.25]), f: 50, cut: true, ap: 12, fd: 0.74 },
    { t: T.month - 0.02, p: O(cb, [-0.5, 1.26, -0.82]), l: O(cb, [-0.5, 0.77, -1.25]), f: 50, ap: 12, fd: 0.66 },
    { t: T.two - 0.02, p: O(cb, [-0.5, 1.2, -0.88]), l: O(cb, [-0.5, 0.77, -1.25]), f: 50, ap: 12, fd: 0.58 },
    { t: end(16), p: O(cb, [-0.5, 1.14, -0.93]), l: O(cb, [-0.5, 0.77, -1.25]), f: 50, ap: 12, fd: 0.5 },
    // S17 "It was off by five seconds.": the son beaming, Jamaica in the windows
    { t: c(17), p: O(cb, [-0.12, 1.5, 0.75]), l: O(cb, [-0.12, 1.44, -2.3]), f: 54, cut: true, ap: 10, fd: 2.95 },
    { t: T.five - 0.05, p: O(cb, [-0.1, 1.5, 0.7]), l: O(cb, [-0.11, 1.44, -2.3]), f: 54, ap: 10, fd: 2.8 },
    { t: T.five + 0.25, p: O(cb, [-0.09, 1.49, 0.62]), l: O(cb, [-0.1, 1.44, -2.3]), f: 53, ap: 11, fd: 2.6 },
    { t: end(17), p: O(cb, [-0.09, 1.49, 0.6]), l: O(cb, [-0.1, 1.44, -2.3]), f: 53, ap: 11, fd: 2.55 },
    // S18 "The judges still wouldn't pay. 'Do it again. Take it apart. Build two more.'": over Harrison's shoulder at the judge
    { t: c(18), p: O(hl, [1.4, 1.75, 2.3]), l: O(hl, [0.05, 1.35, -2.5]), f: 50, cut: true, ap: 11 },
    { t: T.apart - 0.12, p: O(hl, [1.38, 1.75, 2.2]), l: O(hl, [0.05, 1.33, -2.5]), f: 50, ap: 11 },
    { t: T.apart + 0.12, p: O(hl, [1.3, 1.95, 1.85]), l: O(hl, [0.15, 0.82, -1.25]), f: 46, ap: 12 },
    { t: T.build - 0.12, p: O(hl, [1.28, 1.95, 1.8]), l: O(hl, [0.0, 0.82, -1.2]), f: 46, ap: 12 },
    { t: T.build + 0.35, p: O(hl, [1.3, 1.85, 1.9]), l: O(hl, [0.0, 1.1, -1.8]), f: 48, ap: 12 },
    { t: end(18), p: O(hl, [1.3, 1.82, 1.85]), l: O(hl, [0.0, 1.2, -2.0]), f: 48, ap: 12 },
    // S19 "Here's what they missed. The Earth turns fifteen degrees every hour,": swoop to the globe, it turns
    { t: c(19), p: O(hl, [0.9, 1.75, 0.2]), l: O(hl, [2.25, 1.12, -2.35]), f: 54, cut: true, ap: 10 },
    { t: T.earth, p: O(hl, [1.7, 1.38, -0.92]), l: O(hl, [2.25, 1.1, -2.35]), f: 46, ap: 12 },
    { t: end(19), p: O(hl, [1.78, 1.34, -1.04]), l: O(hl, [2.25, 1.1, -2.35]), f: 44, ap: 13 },
    // S20 "so four minutes of difference is one degree on the map.": down on the chart, the two timekeepers and the dividers
    { t: c(20), p: O(cb, [0.02, 1.4, -0.4]), l: O(cb, [0.0, 0.77, -1.35]), f: 52, cut: true, ap: 12, fd: 1.05 },
    { t: T.degree - 0.25, p: O(cb, [0.01, 1.38, -0.5]), l: O(cb, [0.0, 0.77, -1.38]), f: 52, ap: 12, fd: 1.0 },
    { t: T.degree + 0.2, p: O(cb, [-0.01, 1.32, -0.68]), l: O(cb, [-0.01, 0.77, -1.6]), f: 50, ap: 12, fd: 1.0 },
    { t: end(20), p: O(cb, [-0.01, 1.3, -0.72]), l: O(cb, [-0.01, 0.77, -1.62]), f: 50, ap: 12, fd: 0.98 },
    // S21 "But heat makes metal grow, and clocks drift.": inside the watch, the balance and its spring glowing hot
    { t: c(21), p: O(wt, [1.9, 1.7, 1.2]), l: O(wt, [0.0, 1.1, -2.6]), f: 58, cut: true, ap: 8, fd: 4.4 },
    { t: end(21), p: O(wt, [1.2, 1.45, 0.3]), l: O(wt, [0.0, 1.05, -2.6]), f: 56, ap: 9, fd: 3.1 },
    // S22 "So he joined brass to steel. One stretches, the other pulls it back.": along the bimetal curb
    { t: c(22), p: O(wt, [-2.5, 1.75, -0.35]), l: O(wt, [-0.8, 0.55, -1.8]), f: 50, cut: true, ap: 11 },
    { t: T.stretches, p: O(wt, [-2.0, 1.6, -0.75]), l: O(wt, [-0.7, 0.6, -1.9]), f: 48, ap: 12 },
    { t: end(22), p: O(wt, [-1.75, 1.55, -0.95]), l: O(wt, [-0.62, 0.62, -1.95]), f: 46, ap: 13 },
    // S23 "At almost eighty, he begged the King, who tested it himself.": the King's observatory by day
    { t: c(23), p: O(hl, [0.12, 1.5, 1.5]), l: O(hl, [0.1, 1.3, -2.2]), f: 54, cut: true, ap: 10 },
    { t: T.tested, p: O(hl, [-0.12, 1.45, 0.6]), l: O(hl, [-0.3, 1.35, -2.2]), f: 50, ap: 12 },
    { t: end(23), p: O(hl, [-0.25, 1.42, 0.3]), l: O(hl, [-0.4, 1.38, -2.25]), f: 46, ap: 13 },
    // S24 "Parliament finally paid.": the purse on the table, Harrison's face
    { t: c(24), p: O(hl, [0.88, 1.28, 0.3]), l: O(hl, [0.6, 1.05, -1.7]), f: 50, cut: true, ap: 13, fd: 1.55 },
    { t: T.paid - 0.1, p: O(hl, [0.86, 1.3, 0.18]), l: O(hl, [0.6, 1.1, -1.75]), f: 48, ap: 13, fd: 1.45 },
    { t: T.paid + 0.3, p: O(hl, [0.84, 1.32, 0.08]), l: O(hl, [0.62, 1.22, -1.9]), f: 46, ap: 14, fd: 2.33 },
    { t: end(24), p: O(hl, [0.83, 1.33, 0.02]), l: O(hl, [0.62, 1.25, -1.95]), f: 46, ap: 14, fd: 2.27 },
    // S25 "Captain Cook took a copy around the world": the ship at dawn, broadside, the camera sliding along
    { t: c(25), p: [-26, 4.5, 16], l: [0, 8, -20], f: 50, cut: true, ap: 5, fd: 44 },
    { t: end(25), p: [-16, 6.5, 18], l: [4, 8, -20], f: 50, ap: 5, fd: 42 },
    // S26 "and called it 'our trusty friend.'": Cook on the quarterdeck, the watch in his hand, dawn behind
    // (these two keys are in the SHIP's frame; camAt carries them with her)
    { t: c(26), p: [-8.7, 7.75, 1.0], l: [-12.2, 7.2, -0.3], f: 48, cut: true, ap: 14 },
    { t: end(26), p: [-9.2, 7.7, 0.75], l: [-12.2, 7.25, -0.3], f: 46, ap: 15 },
    // S27 "They looked up at the stars.": the three, faces up, the windows full of stars; tilt up
    { t: c(27), p: O(hl, [0.0, 1.0, 1.5]), l: O(hl, [0.0, 1.9, -2.3]), f: 60, cut: true, ap: 10, fd: 3.9 },
    { t: end(27), p: O(hl, [0.0, 0.95, 1.3]), l: O(hl, [0.0, 2.3, -2.3]), f: 60, ap: 10, fd: 3.7 },
    // S28 "He looked down at his watch.": the old carpenter, the watch in his hands, first light; a slow pull back
    { t: c(28), p: O(sh, [1.12, 1.44, 0.42]), l: O(sh, [1.68, 1.2, -2.05]), f: 44, cut: true, ap: 14 },
    { t: DURATION, p: O(sh, [0.95, 1.62, 0.95]), l: O(sh, [1.45, 1.2, -2.05]), f: 50, ap: 10 },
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
const JOLTS: [number, number][] = [[T.rocks + 0.06, 0.05], [T.nineteen, 0.02], [T.seconds, 0.015], [T.more, 0.015], [T.paid, 0.015]];
export const camAt = (t: number) => {
  const ks = shotOf(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  let r = gg((k) => k.r ?? 0);
  for (const [tj, a] of JOLTS) { if (CUTW.has(tj)) continue; const u = (t - tj - 0.1) * BASE_FPS; if (u >= 0 && u < 4) { const k = a * (1 - u / 4); l[0] += k * Math.sin(u * 2.7); l[1] += k * Math.cos(u * 3.1); r += k * 0.4 * Math.sin(u * 2.1); } }
  // at sea the camera rides the swell a little (a boat-borne lens), more in the storm
  if (shotNo(t) === 26) { const a = shipWorld(p, t), b = shipWorld(l, t); p[0] = a[0]; p[1] = a[1]; p[2] = a[2]; l[0] = b[0]; l[1] = b[1]; l[2] = b[2]; }
  else if (setOf(t) === 'sea') { const k = palIdOf(t) === 'storm' ? 1 : 0.35; p[1] += k * 0.25 * Math.sin(t * 1.2 + 0.4); r += k * 0.025 * Math.sin(t * 0.8); }
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r, ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.04 };
};
