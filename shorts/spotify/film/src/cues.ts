// THE CONTRACT: timing, layout, palettes and the camera. Every other file reads its numbers from here.
// "The App That Ran on Pirates" (how Spotify started). Type A, about 63 s, 25 shots, four sets:
//   srv  the pirate site's server hall (raided, then growing)          origin x = 0
//   off  the coder's small Stockholm office, 2006-2008, winter night   origin x = 100
//   brd  a record label boardroom at dusk, gold records on the wall    origin x = 200
//   city Stockholm old-town rooftops at night, seen from above         origin x = 400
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
export type SetId = 'srv' | 'off' | 'brd' | 'city';
export type PalId = 'raid' | 'grow' | 'night' | 'dark' | 'dawn' | 'dusk' | 'cityN';
// [first word, set, palette, what it shows]
export const SHOTS: [number, SetId, PalId, string][] = [
  [0, 'srv', 'raid', 'S1 police in the server aisle, torch beams, pulling a server'],
  [10, 'off', 'night', 'S2 the little office, swoop in through the room: two guys, one desk'],
  [21, 'off', 'night', 'S3 the coder, 23, hoodie, headphones, close'],
  [28, 'brd', 'dusk', 'S4 the bosses laugh at the far end of the table'],
  [37, 'brd', 'dusk', 'S5 the coder at the screen, pitching'],
  [41, 'brd', 'dusk', 'S6 the slides: every song / instantly / free / legal'],
  [50, 'brd', 'dusk', 'S7 the head boss: one rule. punch on STOLEN'],
  [61, 'off', 'night', 'S8 over the shoulder into the screen: files off pirate sites'],
  [76, 'brd', 'dusk', 'S9 a boss smirks: the Pirate Bay in a suit'],
  [88, 'off', 'night', 'S10 the whiteboard of crossed-out names'],
  [94, 'off', 'night', 'S11 the partner shouts from the door, the coder in headphones'],
  [105, 'off', 'night', 'S12 the board: SPOTIFY'],
  [106, 'off', 'dark', 'S13 two years: the calendar flips, the cash pile shrinks'],
  [119, 'srv', 'grow', 'S14 the pirate site grows: new racks light up row by row'],
  [130, 'srv', 'grow', 'S15 the user counter: 1, 2, 2.7 million'],
  [140, 'brd', 'dusk', 'S16 the CD tower topples'],
  [144, 'brd', 'dusk', 'S17 the boss caves: the contract slides across'],
  [156, 'off', 'night', 'S18 launch: Enter, the screen goes green, out the window'],
  [162, 'brd', 'dusk', 'S19 four labels, one cake, an 18% slice'],
  [172, 'brd', 'dusk', 'S20 the price: a small pile of euros'],
  [179, 'off', 'dark', 'S21 the part nobody saw: into the PC tower'],
  [185, 'off', 'dark', 'S22 a quarter of a second; STILL a pirate'],
  [199, 'city', 'cityN', 'S23 the city: computers hand song pieces to strangers'],
  [211, 'city', 'cityN', 'S24 fewer than nine percent from the server building'],
  [223, 'off', 'dawn', 'S25 dawn: the pirates never lost'],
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
  raided: s(1), pirate: s(4), twentythree: s(27), laughed: s(31), insane: s(40), every: s(41), instantly: s(45), free: s(47), legal: s(49),
  rule: s(55), stolen: s(59), test: s(67), grabbed: s(71), pirateSites: s(74), smirked: s(79), suit: s(87), accident: s(93),
  shouted: s(96), misheard: s(103), spotify: s(105), years: s(108), stalled: s(112), burning: s(118), raid: s(122), die: s(127), grew: s(129),
  m1: s(130), m2: s(134), m27: s(136), cd: s(140), collapsing: s(143), caved: s(147), fine: s(148), take: s(149), slice: s(155),
  launched: s(161), four: s(163), eighteen: s(167), euros: s(174), nobody: s(183), quarter: s(189), still: s(196), computer: s(200),
  pieces: s(203), strangers: s(207), torrent: s(210), nine: s(213), servers: s(222), never: s(225), rent: s(231),
};

// ---------- the places ----------
export const SRV: V3 = [0, 0, 0], OFF: V3 = [100, 0, 0], BRD: V3 = [200, 0, 0], CITY: V3 = [400, 0, 0];
// server hall: two rows of 42U racks facing a 1.9 m cold aisle along -z; raised floor at y 0, ceiling 3.2
export const RACK = { w: 0.6, h: 2.05, d: 1.07, x: 0.95, z0: -0.35, dz: 0.64, n: 12 };
export const rackZ = (i: number) => RACK.z0 - i * RACK.dz;
export const SRV_CEIL = 3.2, SRV_WALL_X = 3.4, SRV_BACK = -8.9;
export const CART: V3 = [0.42, 0, -1.25];          // the crash cart with the console monitor (the user counter)
// office: a 4.8 x 4.8 m room in an old Stockholm flat, the window in the back wall (z -3.3)
export const OFF_W = { x0: 97.6, x1: 102.4, zb: -3.3, zf: 1.6, h: 2.75 };
export const DESK: V3 = [100, 0, -2.15];           // desk centre on the floor; top at 0.74
export const DESK_TOP = 0.74;
export const MONITOR: V3 = [100.05, DESK_TOP, -1.98];  // the CRT, its screen facing the coder (-z)
export const CHAIR: V3 = [100.02, 0, -2.78];
export const TOWER_PC: V3 = [100.98, 0, -2.2];
export const LAMP_DESK: V3 = [99.42, DESK_TOP, -2.38];
export const BOARD: V3 = [97.62, 1.5, -1.55];      // whiteboard centre on the left wall, facing +x
export const CALENDAR: V3 = [97.63, 1.62, -0.25];
export const DOOR: V3 = [101.62, 0, -3.3];         // the door in the back wall, right of the window
export const CAKE: V3 = [200, 0.76, -5.55];
export const CASH: V3 = [200.18, 0.76, -4.55];
export const SIDE_TABLE: V3 = [101.55, 0, -0.35];   // the partner's table with the cash pile
// boardroom: glass wall at z -8 (dusk city outside), table along z
export const BRD_W = { x0: 196.8, x1: 203.2, zb: -8, zf: 2, h: 3.2 };
export const TABLE = { x0: 199.05, x1: 200.95, z0: -1.1, z1: -6.5, y: 0.76 };
export const SCREEN: V3 = [196.84, 1.72, -3.4];    // projection screen on the left wall, facing +x
export const PENDANTS: V3[] = [[200, 2.15, -2.2], [200, 2.15, -3.85], [200, 2.15, -5.5]];
export const CD_TOWER: V3 = [202.55, 0, -7.15];
// city: old-town blocks in a grid round a canal; the server building at the east end
export const SERVER_BLDG: V3 = [432, 0, -6];

// ---------- palettes ----------
export type Pal = { hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; level: number; exp: number; bloom: number; fog: string; fogNear: number; fogFar: number; bg: string };
const PALS: Record<PalId, Pal> = {
  // the raid: dark hall, blue-violet fill, LEDs and torch beams
  raid: { hemiTop: '#3A48C0', hemiBot: '#1E1436', hemi: 0.42, amb: '#C0B4F0', ambI: 0.12, level: 0.95, exp: 1.25, bloom: 0.42, fog: '#0E1022', fogNear: 4, fogFar: 22, bg: '#06070F' },
  // after the raid: the hall lit by ceiling tubes, cooler and busier
  grow: { hemiTop: '#5258E8', hemiBot: '#2A2052', hemi: 0.55, amb: '#B8B8FF', ambI: 0.12, level: 1.25, exp: 1.3, bloom: 0.38, fog: '#141830', fogNear: 6, fogFar: 26, bg: '#0A0C18' },
  // the office at night: desk lamp + monitor glow, city through the window
  night: { hemiTop: '#5258E8', hemiBot: '#3A2470', hemi: 0.42, amb: '#6E6CFF', ambI: 0.06, level: 1.6, exp: 1.3, bloom: 0.42, fog: '#1A1838', fogNear: 6, fogFar: 30, bg: '#0C0C1C' },
  // the same office later, lamp off: only screens
  dark: { hemiTop: '#3A48C0', hemiBot: '#1E1436', hemi: 0.34, amb: '#6E6CFF', ambI: 0.05, level: 1.3, exp: 1.25, bloom: 0.45, fog: '#120F2A', fogNear: 5, fogFar: 26, bg: '#080814' },
  // dawn in the office: pink window light
  dawn: { hemiTop: '#8A7CE8', hemiBot: '#4A2E62', hemi: 0.62, amb: '#C8A8F0', ambI: 0.16, level: 1.35, exp: 1.35, bloom: 0.38, fog: '#3A2A4E', fogNear: 8, fogFar: 40, bg: '#2A1E3A' },
  // the boardroom at dusk: warm pendants, glossy table, orange-violet city outside
  dusk: { hemiTop: '#5258E8', hemiBot: '#3A2470', hemi: 0.5, amb: '#6E6CFF', ambI: 0.06, level: 1.6, exp: 1.3, bloom: 0.42, fog: '#2A2040', fogNear: 10, fogFar: 60, bg: '#1A1428' },
  // the city from above, night, snow
  cityN: { hemiTop: '#3A48C0', hemiBot: '#1E1436', hemi: 0.55, amb: '#C0B4F0', ambI: 0.14, level: 0.8, exp: 1.35, bloom: 0.42, fog: '#1A1C3A', fogNear: 40, fogFar: 260, bg: '#0C0E22' },
};
export const palette = (t: number): Pal => PALS[palIdOf(t)];

// ---------- camera ----------
// Keys per shot (cut: true opens a shot). Monotone Hermite through a shot's keys. f = vertical fov (deg), ap = depth-of-field
// aperture (px of blur), fd = focus distance (defaults to the look point).
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const O = (o: V3, p: V3): V3 => add(o, p);
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const so = SRV, of = OFF, bd = BRD, cy = CITY;
  return [
    // S1 the raid: low in the cold aisle, LEDs rushing past, pushing in on the cop pulling a server; the torch beam crosses
    { t: c(1), p: O(so, [0.18, 0.42, 1.6]), l: O(so, [-0.3, 1.15, -3.2]), f: 68, cut: true, ap: 12, fd: 4.2 },
    { t: T.pirate, p: O(so, [0.12, 0.62, 0.3]), l: O(so, [-0.45, 1.2, -2.8]), f: 64, ap: 13, fd: 3.0 },
    { t: end(1), p: O(so, [0.05, 0.92, -0.55]), l: O(so, [-0.5, 1.22, -2.7]), f: 58, ap: 15, fd: 2.2 },
    // S2 "That same year, two guys started a company": swoop in from the room's corner, high to desk height
    { t: c(2), p: O(of, [1.7, 2.3, 1.2]), l: O(of, [0.1, 0.95, -2.4]), f: 66, cut: true, ap: 9, fd: 4.0 },
    { t: c(2) + 0.55, p: O(of, [0.9, 1.45, 0.5]), l: O(of, [0.15, 1.0, -2.5]), f: 62, ap: 10, fd: 3.4 },
    { t: end(2), p: O(of, [0.6, 1.3, 0.05]), l: O(of, [0.2, 1.05, -2.55]), f: 60, ap: 10, fd: 3.0 },
    // S3 "one of them was twenty-three": close on the coder over the monitor, the window glowing behind him
    { t: c(3), p: O(of, [-0.42, 1.22, -1.02]), l: O(of, [0.02, 1.12, -2.78]), f: 50, cut: true, ap: 16, fd: 1.8 },
    { t: end(3), p: O(of, [-0.28, 1.18, -1.32]), l: O(of, [0.02, 1.14, -2.78]), f: 46, ap: 17, fd: 1.5 },
    // S4 "The music bosses laughed him out of the room": down the glossy table to the bosses at the far end
    { t: c(4), p: O(bd, [0.25, 1.25, 0.6]), l: O(bd, [0.1, 1.25, -6.2]), f: 54, cut: true, ap: 9, fd: 6.4 },
    { t: end(4), p: O(bd, [0.15, 1.15, -1.2]), l: O(bd, [0.05, 1.3, -6.4]), f: 50, ap: 10, fd: 5.0 },
    // S5 "His pitch sounded insane.": the coder by the screen, past a boss's shoulder
    { t: c(5), p: O(bd, [1.6, 1.35, -0.6]), l: O(bd, [-2.0, 1.25, -2.9]), f: 56, cut: true, ap: 12, fd: 3.4 },
    { t: end(5), p: O(bd, [1.25, 1.3, -1.15]), l: O(bd, [-2.1, 1.3, -3.0]), f: 52, ap: 12, fd: 3.1 },
    // S6 "Every song ever made, instantly, for free, and legal.": the slides, pushing toward the screen, a punch on "legal"
    { t: c(6), p: O(bd, [0.4, 1.6, -1.6]), l: O(bd, [-3.2, 1.72, -3.4]), f: 50, cut: true, ap: 9, fd: 3.9 },
    { t: T.free, p: O(bd, [-0.3, 1.66, -2.4]), l: O(bd, [-3.2, 1.72, -3.4]), f: 48, ap: 9, fd: 3.0 },
    { t: T.legal - 0.02, p: O(bd, [-0.55, 1.68, -2.65]), l: O(bd, [-3.2, 1.72, -3.4]), f: 47, ap: 9, fd: 2.8 },
    { t: T.legal + 0.12, p: O(bd, [-1.25, 1.7, -3.05]), l: O(bd, [-3.2, 1.74, -3.4]), f: 46, ap: 9, fd: 2.0 },
    { t: end(6), p: O(bd, [-1.35, 1.7, -3.1]), l: O(bd, [-3.2, 1.74, -3.4]), f: 46, ap: 9, fd: 1.9 },
    // S7 "But the labels had one rule. Free music is STOLEN music.": the head boss, gold records behind; punch-in on STOLEN
    { t: c(7), p: O(bd, [-0.55, 1.4, -4.6]), l: O(bd, [0.05, 1.42, -6.95]), f: 50, cut: true, ap: 15, fd: 2.4 },
    { t: T.stolen - 0.02, p: O(bd, [-0.42, 1.42, -5.0]), l: O(bd, [0.05, 1.45, -6.95]), f: 48, ap: 15, fd: 2.0 },
    { t: T.stolen + 0.13, p: O(bd, [-0.22, 1.45, -5.62]), l: O(bd, [0.03, 1.47, -6.95]), f: 46, ap: 16, fd: 1.38 },
    { t: end(7), p: O(bd, [-0.2, 1.45, -5.7]), l: O(bd, [0.03, 1.47, -6.95]), f: 46, ap: 16, fd: 1.3 },
    // S8 "his first test version played songs grabbed off pirate sites": over his shoulder, push into the CRT
    { t: c(8), p: O(of, [0.32, 1.3, -3.18]), l: O(of, [0.04, 1.0, -1.98]), f: 56, cut: true, ap: 12, fd: 1.2, near: 0.02 },
    { t: end(8) - 0.4, p: O(of, [0.12, 1.08, -2.52]), l: O(of, [0.05, 1.02, -1.95]), f: 50, ap: 10, fd: 0.58, near: 0.01 },
    { t: end(8), p: O(of, [0.1, 1.07, -2.5]), l: O(of, [0.05, 1.02, -1.95]), f: 48, ap: 10, fd: 0.55, near: 0.01 },
    // S9 "One label boss smirked, 'So it's the Pirate Bay... in a suit.'": the smirking boss, slow push
    { t: c(9), p: O(bd, [1.55, 1.38, -3.0]), l: O(bd, [1.45, 1.4, -4.15]), f: 50, cut: true, ap: 16, fd: 1.2 },
    { t: end(9), p: O(bd, [1.5, 1.4, -3.2]), l: O(bd, [1.45, 1.42, -4.15]), f: 46, ap: 16, fd: 1.0 },
    // S10 "Even the name was an accident.": the whiteboard of crossed-out names, sliding along it
    { t: c(10), p: O(of, [-1.1, 1.5, -0.55]), l: O(of, [-2.38, 1.5, -1.95]), f: 54, cut: true, ap: 12, fd: 1.8 },
    { t: end(10), p: O(of, [-1.05, 1.48, -0.85]), l: O(of, [-2.38, 1.5, -1.45]), f: 52, ap: 12, fd: 1.5 },
    // S11 "His partner shouted one across the office, and he misheard it.": the coder in headphones in front, the partner in the back door
    { t: c(11), p: O(of, [0.3, 1.25, 0.7]), l: O(of, [0.6, 1.25, -3.1]), f: 52, cut: true, ap: 9, fd: 3.6 },
    { t: T.misheard, p: O(of, [0.15, 1.2, -0.75]), l: O(of, [0.1, 1.18, -2.8]), f: 50, ap: 14, fd: 2.0 },
    { t: end(11), p: O(of, [0.08, 1.18, -1.05]), l: O(of, [0.03, 1.16, -2.8]), f: 48, ap: 15, fd: 1.75 },
    // S12 "Spotify.": the board, the new name written big; a fast punch-in
    { t: c(12), p: O(of, [-1.3, 1.3, -1.05]), l: O(of, [-2.38, 1.2, -1.45]), f: 52, cut: true, ap: 12, fd: 1.15 },
    { t: end(12), p: O(of, [-1.5, 1.28, -1.2]), l: O(of, [-2.38, 1.2, -1.45]), f: 50, ap: 12, fd: 0.92 },
    // S13 "For two years, the big labels stalled, and his partner's money kept burning.": the calendar wall, then the partner and the pile
    { t: c(13), p: O(of, [-1.2, 1.55, 0.55]), l: O(of, [-2.38, 1.6, -0.25]), f: 52, cut: true, ap: 12, fd: 1.4 },
    { t: T.stalled, p: O(of, [-0.4, 1.45, 0.9]), l: O(of, [0.6, 1.1, -0.4]), f: 56, ap: 12, fd: 1.6 },
    { t: end(13), p: O(of, [0.35, 1.25, 0.95]), l: O(of, [1.5, 0.95, -0.4]), f: 54, ap: 14, fd: 1.6 },
    // S14 "Then, after the raid, the pirate site didn't die. It grew.": the hall again, crane up as racks light row by row
    { t: c(14), p: O(so, [-0.3, 0.75, 1.0]), l: O(so, [0.0, 1.25, -6.0]), f: 58, cut: true, ap: 9, fd: 4.9 },
    { t: T.grew, p: O(so, [-0.3, 1.6, 1.3]), l: O(so, [0.0, 1.05, -5.0]), f: 60, ap: 9, fd: 5.2 },
    { t: end(14), p: O(so, [-0.3, 2.3, 1.6]), l: O(so, [0.0, 0.9, -5.0]), f: 62, ap: 9, fd: 5.6 },
    // S15 "One million users. Then two. Then two point seven million.": the console monitor, a punch on each number
    { t: c(15), p: O(so, [0.0, 1.35, -0.1]), l: O(so, [0.42, 1.2, -1.28]), f: 52, cut: true, ap: 12, fd: 1.2 },
    { t: T.m2 - 0.02, p: O(so, [0.12, 1.3, -0.45]), l: O(so, [0.42, 1.2, -1.28]), f: 50, ap: 12, fd: 0.9 },
    { t: T.m2 + 0.12, p: O(so, [0.14, 1.29, -0.5]), l: O(so, [0.42, 1.2, -1.28]), f: 50, ap: 12, fd: 0.82 },
    { t: T.m27 - 0.02, p: O(so, [0.18, 1.28, -0.6]), l: O(so, [0.42, 1.2, -1.28]), f: 50, ap: 12, fd: 0.72 },
    { t: T.m27 + 0.12, p: O(so, [0.24, 1.26, -0.72]), l: O(so, [0.42, 1.2, -1.28]), f: 48, ap: 12, fd: 0.6, near: 0.01 },
    { t: end(15), p: O(so, [0.25, 1.26, -0.75]), l: O(so, [0.42, 1.2, -1.28]), f: 48, ap: 12, fd: 0.57, near: 0.01 },
    // S16 "CD sales were collapsing.": the CD tower in the corner topples (low angle)
    { t: c(16), p: O(bd, [1.35, 0.55, -5.3]), l: O(bd, [2.5, 1.0, -7.1]), f: 58, cut: true, ap: 12, fd: 2.3 },
    { t: end(16), p: O(bd, [1.5, 0.45, -5.6]), l: O(bd, [2.55, 0.5, -7.1]), f: 58, ap: 12, fd: 1.9 },
    // S17 "Finally, one label caved. 'Fine. Take the songs. We'll take a slice.'": the contract slides down the table
    { t: c(17), p: O(bd, [-0.6, 1.25, -2.3]), l: O(bd, [0.1, 1.15, -6.6]), f: 52, cut: true, ap: 12, fd: 4.4 },
    { t: T.take, p: O(bd, [-0.45, 1.05, -2.0]), l: O(bd, [0.0, 0.85, -3.6]), f: 54, ap: 14, fd: 1.7 },
    { t: end(17), p: O(bd, [-0.25, 1.15, -1.55]), l: O(bd, [-0.15, 1.1, -0.35]), f: 54, ap: 14, fd: 1.25 },
    // S18 "In two thousand eight, Spotify launched.": Enter on the keyboard, the screen goes green; pull back out through the window
    { t: c(18), p: O(of, [0.12, 1.08, -2.5]), l: O(of, [0.05, 1.02, -1.98]), f: 50, cut: true, ap: 10, fd: 0.55, near: 0.01 },
    { t: T.launched - 0.2, p: O(of, [0.11, 1.08, -2.42]), l: O(of, [0.05, 1.02, -1.98]), f: 50, ap: 10, fd: 0.47, near: 0.01 },
    { t: T.launched + 0.3, p: O(of, [0.3, 1.62, -1.85]), l: O(of, [0.0, 1.1, -2.7]), f: 56, ap: 10, fd: 1.0 },
    { t: end(18), p: O(of, [0.3, 1.7, 0.6]), l: O(of, [0.0, 1.3, -3.0]), f: 62, ap: 8, fd: 3.4 },
    // S19 "The four biggest labels got eighteen percent of the company": the cake at the table's end, four bosses round it
    { t: c(19), p: O(bd, [0.0, 2.15, -2.4]), l: O(bd, [0.0, 1.0, -6.2]), f: 54, cut: true, ap: 9, fd: 3.8 },
    { t: T.eighteen, p: O(bd, [0.0, 1.75, -3.7]), l: O(bd, [0.0, 0.9, -5.6]), f: 50, ap: 12, fd: 2.0 },
    { t: end(19), p: O(bd, [0.0, 1.5, -4.2]), l: O(bd, [0.0, 0.88, -5.55]), f: 50, ap: 13, fd: 1.45 },
    // S20 "for about eight thousand eight hundred euros.": a macro on the little cash pile and the coins
    { t: c(20), p: O(bd, [0.5, 0.98, -3.95]), l: O(bd, [0.18, 0.8, -4.55]), f: 46, cut: true, ap: 12, fd: 0.68, near: 0.01 },
    { t: end(20), p: O(bd, [0.38, 0.93, -4.1]), l: O(bd, [0.18, 0.8, -4.55]), f: 44, ap: 12, fd: 0.5, near: 0.01 },
    // S21 "But here's the part nobody saw.": dark office, push into the PC tower's side window
    { t: c(21), p: O(of, [2.0, 0.6, -1.0]), l: O(of, [0.98, 0.3, -2.2]), f: 56, cut: true, ap: 10, fd: 1.6 },
    { t: end(21), p: O(of, [1.32, 0.38, -1.88]), l: O(of, [0.98, 0.26, -2.2]), f: 54, ap: 10, fd: 0.5, near: 0.01 },
    // S22 "Songs started in a quarter of a second, because it was STILL a pirate.": the stopwatch on the desk, then the coder grinning
    { t: c(22), p: O(of, [-0.42, 1.08, -1.66]), l: O(of, [-0.38, 0.8, -1.92]), f: 46, cut: true, ap: 14, fd: 0.38, near: 0.01 },
    { t: T.still - 0.3, p: O(of, [-0.41, 1.04, -1.7]), l: O(of, [-0.38, 0.8, -1.92]), f: 44, ap: 14, fd: 0.33, near: 0.01 },
    { t: T.still + 0.12, p: O(of, [-0.3, 1.2, -1.25]), l: O(of, [0.02, 1.14, -2.78]), f: 48, ap: 16, fd: 1.6 },
    { t: end(22), p: O(of, [-0.24, 1.19, -1.45]), l: O(of, [0.02, 1.14, -2.78]), f: 46, ap: 16, fd: 1.4 },
    // S23 "Your computer quietly sent pieces of songs to strangers, like a torrent.": over the old-town roofs, arcs window to window
    { t: c(23), p: O(cy, [-26, 34, 40]), l: O(cy, [0, 6, -4]), f: 52, cut: true, ap: 6, fd: 58 },
    { t: end(23), p: O(cy, [-12, 40, 34]), l: O(cy, [4, 4, -6]), f: 50, ap: 6, fd: 52 },
    // S24 "Fewer than nine percent of the music came from Spotify's own servers.": wider, the server building and its thin trickle
    { t: c(24), p: O(cy, [6, 58, 52]), l: O(cy, [18, 2, -8]), f: 48, cut: true, ap: 5, fd: 76 },
    { t: end(24), p: O(cy, [16, 70, 56]), l: O(cy, [16, 0, -8]), f: 48, ap: 5, fd: 85 },
    // S25 "The pirates never lost. They just started paying rent.": dawn in the office, slow pull back from the coder
    { t: c(25), p: O(of, [-0.55, 1.28, -1.45]), l: O(of, [0.02, 1.18, -2.78]), f: 48, cut: true, ap: 15, fd: 1.45 },
    { t: DURATION, p: O(of, [-0.6, 1.5, 0.4]), l: O(of, [0.0, 1.2, -2.9]), f: 58, ap: 10, fd: 3.3 },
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
const JOLTS: [number, number][] = [[T.stolen, 0.035], [T.legal, 0.02], [T.m27, 0.018], [T.launched, 0.02], [T.still, 0.02]];
export const camAt = (t: number) => {
  const ks = shotOf(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  let r = gg((k) => k.r ?? 0);
  for (const [tj, a] of JOLTS) { if (CUTW.has(tj)) continue; const u = (t - tj - 0.1) * BASE_FPS; if (u >= 0 && u < 4) { const k = a * (1 - u / 4); l[0] += k * Math.sin(u * 2.7); l[1] += k * Math.cos(u * 3.1); r += k * 0.4 * Math.sin(u * 2.1); } }
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r, ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.04 };
};
