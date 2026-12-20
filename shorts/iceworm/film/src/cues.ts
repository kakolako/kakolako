// THE CONTRACT: timing, layout, palettes and the camera. Every other file reads its numbers from here.
// "The City the Ice Ate" (Camp Century / Project Iceworm). Type B, about 66 s, 26 shots, nine sets:
//   surface  the Greenland ice sheet over the camp: vent stacks, masts, the entrance hut, the snow tractor     origin x = 0
//   street   Main Street: the trench, its steel arch, the huts, the shaft at the north end                    origin x = 100
//   bunk     a bunk room inside a hut                                                                         origin x = 130
//   reactor  the PM-2A reactor room                                                                           origin x = 160
//   rail     the missile rail tunnel (Iceworm's plan; dramatized)                                             origin x = 190
//   office   the secret room: the ICEWORM folder                                                              origin x = 300
//   cut      the glacier in section                                                                           origin x = 400
//   radar    the radar picture: the grid 100 ft under the ice                                                 origin x = 500
//   cave     the crushed tunnel today, the waste                                                              origin x = 560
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
export type SetId = 'surface' | 'street' | 'bunk' | 'reactor' | 'rail' | 'office' | 'cut' | 'radar' | 'cave';
export type PalId = 'dusk' | 'moon' | 'blizzard' | 'flow' | 'day' | 'summer' | 'street' | 'shaft' | 'bunk' | 'reactor' | 'reactorOut' | 'rail' | 'office' | 'officeOld' | 'cut' | 'radar' | 'cave';
// [first word, set, palette, what it shows]
export const SHOTS: [number, SetId, PalId, string][] = [
  [0, 'surface', 'dusk', 'S1 the ice sheet at dusk: vent stacks; on "inside" the tunnel grid shows through the snow'],
  [10, 'street', 'street', 'S2 Main Street: a crack runs across the ice wall, frost falls'],
  [16, 'street', 'shaft', 'S3 the soldier climbs down the shaft ladder out of the blizzard'],
  [25, 'street', 'street', 'S4 fly-through along Main Street'],
  [33, 'street', 'street', 'S5 CINEMA, CHAPEL, BARBER'],
  [40, 'reactor', 'reactor', 'S6 the reactor room: the panel, the technician, the vessel'],
  [48, 'street', 'street', 'S7 the camp sign, the engineer with an ice core'],
  [54, 'office', 'office', 'S8 the ICEWORM folder: the tunnel grid lights up on the map'],
  [64, 'rail', 'rail', 'S9 the rail tunnel: missiles on cars'],
  [72, 'street', 'street', 'S10 the engineer knocks on the ice wall: ice is perfect'],
  [78, 'surface', 'moon', 'S11 crane up from the snow: nothing to see from the sky'],
  [84, 'bunk', 'bunk', 'S12 the ceiling over your bunk is a little lower'],
  [96, 'street', 'street', 'S13 the doorways are a little narrower'],
  [102, 'rail', 'rail', 'S14 the rails start to bend'],
  [112, 'street', 'street', 'S15 cut the walls back; weeks later, again'],
  [127, 'street', 'street', 'S16 the sergeant laughs, the wall bulges behind him'],
  [137, 'surface', 'blizzard', 'S17 the Army gives up: the flag comes down, the men walk to the snow tractor'],
  [146, 'reactor', 'reactorOut', 'S18 they pull out the reactor'],
  [154, 'office', 'officeOld', 'S19 the folder stamped and locked away for thirty years'],
  [163, 'cut', 'cut', 'S20 the glacier in section: the tunnel inside'],
  [171, 'surface', 'flow', 'S21 the ice sheet flows like a river'],
  [179, 'cut', 'cut', 'S22 the ice creeps in and squeezes the tunnel shut'],
  [196, 'surface', 'day', 'S23 the radar plane over the ice'],
  [205, 'radar', 'radar', 'S24 the radar picture: the city 100 feet down'],
  [218, 'cave', 'cave', 'S25 the waste in the crushed tunnel'],
  [227, 'surface', 'summer', 'S26 forever is melting'],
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
  inside: s(7), glacier: s(9), eating: s(14), y1960: s(18), soldier: s(22), greenland: s(24), home: s(26), tunnel: s(29), ice0: s(32),
  cinema: s(35), chapel: s(37), barber: s(39), nuclear: s(42), reactor: s(43), humming: s(44), hall: s(47),
  science: s(52), station: s(53), secret: s(58), four: s(59), km: s(61), tunnels: s(63), six: s(65), missiles: s(68), find: s(71),
  ice: s(72), perfect: s(74), engineers: s(76), say: s(77), cold: s(78), solid: s(79), invisible: s(80), sky: s(83),
  wrong: s(86), ceiling: s(88), bunk: s(91), lower: s(95), doorways: s(97), narrower: s(101), rails: s(104), train: s(108), bend: s(111),
  cut1: s(114), walls: s(116), back: s(117), weeks: s(121), cut2: s(124), again: s(126),
  sergeant: s(128), laughs: s(130), itsIce: s(131), kid: s(133), ice2: s(134), move: s(136), moveE: e(136),
  winters: s(140), army: s(143), gives: s(144), up: s(145), pull: s(147), reactor2: s(150), walk: s(152), away: s(153),
  stays: s(158), secret2: s(159), thirty: s(161), years: s(162),
  missed: s(166), glacier2: s(168), rock: s(170), river: s(173), flowing: s(174), see: s(178),
  weight: s(182), creeps: s(185), hole: s(188), dig: s(190), squeezes: s(193), shut: s(195),
  decades: s(196), nasa: s(199), plane: s(200), radar: s(204), found: s(206), city: s(208), hundred: s(213), feet: s(214), under: s(215),
  left: s(219), waste: s(221), buried: s(225), forever: s(226), but: s(227), melting: s(230),
};

// ---------- the places ----------
export const SURF: V3 = [0, 0, 0], STREET: V3 = [100, 0, 0], BUNK: V3 = [130, 0, 0], REACT: V3 = [160, 0, 0], RAIL: V3 = [190, 0, 0];
export const OFFICE: V3 = [300, 0, 0], CUT: V3 = [400, 0, 0], RADAR: V3 = [500, 0, 0], CAVE: V3 = [560, 0, 0];
// the surface: Main Street runs under x = 0 along -z; the vent stacks mark it and the side trenches
export const STACKS: [number, number, number][] = [[-4, -6, 2.6], [4, -10, 3.0], [-4, -18, 2.4], [4, -22, 3.2], [-4, -30, 2.8], [4, -34, 2.5], [-4, -42, 3.1], [4, -46, 2.7], [0, -54, 2.9], [-12, -14, 2.2], [12, -28, 2.4], [-12, -38, 2.6]];
export const MASTS: [number, number, number][] = [[-16, -24, 18], [18, -40, 22], [-22, -60, 16]];
export const PORTAL: V3 = [9, 0, 6];          // the entrance hut over the shaft: 4 (x) x 5 (z), 3.2 high, its door in the +z face
export const FLAG: V3 = [13.2, 0, 11.4];
export const SNOCAT: V3 = [17.5, 0, 8.6];     // the tracked snow tractor, its nose toward -x
export const GRID_Y = -8;                     // the tunnels under the 1960 surface (the x-ray in S1)
// the radar plane (S23): straight and level toward -z, a Gulfstream-class twin jet with the radar pod under its belly
export const PLANE_V = 34;
export const planeAt = (t: number): V3 => [-6, 64, 40 - PLANE_V * (t - s(196))];
// Main Street: a trench 7.9 m wide cut in the firn, walls to WALL_H, a corrugated steel arch of radius ARCH_R on top
export const ST = { x0: 96.05, x1: 103.95, wallH: 3.4, r: 3.95, zN: 8, zF: -82 };
export const archY = (x: number) => ST.wallH + Math.sqrt(Math.max(0, ST.r * ST.r - (x - 100) * (x - 100)));
// the prefab huts along the left side of the street (x 96.6 to 100.1), [z0, z1, sign]; each door in the +x face
export const HUT_X0 = 96.6, HUT_X1 = 100.1, HUT_H = 3.0;
export const HUTS: [number, number, string][] = [
  [4.2, -1.2, 'HQ'], [-1.9, -5.1, 'CINEMA'], [-5.7, -8.9, 'CHAPEL'], [-9.5, -12.7, 'BARBER'], [-13.6, -19.6, 'MESS'],
  [-20.4, -26.4, 'LIBRARY'], [-27.2, -33.2, 'LAB'], [-34.0, -40.0, 'LAUNDRY'], [-40.8, -46.8, 'GYM'], [-47.6, -53.6, 'POST'],
  [-54.4, -60.4, ''], [-61.2, -67.2, ''], [-68.0, -74.0, ''], [-74.8, -80.8, ''],
];
export const doorZ = (name: string) => { const h = HUTS.find((x) => x[2] === name)!; return (h[0] + h[1]) / 2; };
export const SHAFT = { x: 102.0, z: 6.4, w: 2.2, top: 16 };  // the access shaft at the north end, a ladder on its far wall
export const CRACK: V3 = [ST.x1, 2.15, -3.2];                   // S2
export const BULGE_S: V3 = [ST.x1, 1.7, -40.4];                // S16 behind the sergeant
export const TRIM: V3 = [ST.x1, 1.25, -30.2];                  // S15 the soldier cuts the wall back
// the bunk room (a hut interior): 3.6 x 4, the ceiling bowing down over the upper bunk
export const BK = { x0: 128.2, x1: 131.8, z0: -2.0, z1: 2.0, h: 2.5 };
export const UPPER_Y = 1.5;   // the top of the upper bunk's mattress
// the reactor room: an ice trench 8 m wide; the shield tank, the panel along the right wall, the gantry crane
export const RX = { x0: 156, x1: 164, wallH: 3.6, r: 4.0, z0: 5, z1: -16 };
export const VESSEL: V3 = [158.4, 0, -8.5];
export const PANEL = { x: 163.3, z0: -1.6, z1: -5.4 };
// the rail tunnel: 4 m wide, walls to 2.4, an arch of radius 2 on top; standard gauge on sleepers down the middle
export const RL = { x0: 188, x1: 192, wallH: 2.4, r: 2.0, z0: 8, z1: -140 };
export const RAIL_G = 1.435;
// the office: a desk with the folder, a wall map
export const DESK: V3 = [300, 0, -0.9];
export const DESK_TOP = 0.76;
// the glacier section (S20, S22): the cut face at z = 0, the surface at y = 0, the tunnel centred at x = 0, its floor at y = -9
export const SEC = { floor: -9, w: 7.9, wallH: 3.4, r: 3.95 };

// ---------- palettes ----------
export type Pal = { hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; level: number; exp: number; bloom: number; fog: string; fogNear: number; fogFar: number; bg: string };
const PALS: Record<PalId, Pal> = {
  // dusk on the ice sheet: a violet zenith, an orange horizon, the snow pink-lilac, long blue shadows
  dusk: { hemiTop: '#6A6AD8', hemiBot: '#C89890', hemi: 0.7, amb: '#FFC8B0', ambI: 0.14, level: 1.0, exp: 1.2, bloom: 0.4, fog: '#B890B8', fogNear: 60, fogFar: 900, bg: '#3A3070' },
  // a clear polar night: silver-blue snow under the moon
  moon: { hemiTop: '#4A58D0', hemiBot: '#2A2A5A', hemi: 0.6, amb: '#C8D0FF', ambI: 0.16, level: 1.0, exp: 1.3, bloom: 0.42, fog: '#1C2450', fogNear: 30, fogFar: 500, bg: '#0C1230' },
  // the blizzard: grey-blue whiteout, the tractor's headlights the warm thing
  blizzard: { hemiTop: '#7A86C8', hemiBot: '#4A4A70', hemi: 0.75, amb: '#C8D0F0', ambI: 0.16, level: 1.0, exp: 1.2, bloom: 0.42, fog: '#7A82A8', fogNear: 4, fogFar: 46, bg: '#7A82A8' },
  // the ice river from high up: a low golden sun, the flow lines raking
  flow: { hemiTop: '#7A86E0', hemiBot: '#B8A0A8', hemi: 0.7, amb: '#FFE0C0', ambI: 0.16, level: 1.0, exp: 1.15, bloom: 0.38, fog: '#A8A8D0', fogNear: 200, fogFar: 2400, bg: '#6A78C8' },
  // a hard clear Arctic day, April 2024
  day: { hemiTop: '#7A9AF0', hemiBot: '#A8A8C8', hemi: 0.7, amb: '#E0E8FF', ambI: 0.16, level: 1.0, exp: 1.05, bloom: 0.34, fog: '#A8C0F0', fogNear: 150, fogFar: 2600, bg: '#5A86E0' },
  // summer melt: a warm sun, blue meltwater
  summer: { hemiTop: '#6A8AF0', hemiBot: '#C8B8A8', hemi: 0.7, amb: '#FFE8D0', ambI: 0.16, level: 1.0, exp: 1.1, bloom: 0.36, fog: '#B8C8F0', fogNear: 60, fogFar: 1200, bg: '#5A8AE8' },
  // Main Street: warm bulbs under the steel arch, the firn walls cold blue-violet
  street: { hemiTop: '#4A58D0', hemiBot: '#2E2450', hemi: 0.42, amb: '#7A80FF', ambI: 0.06, level: 1.55, exp: 1.3, bloom: 0.42, fog: '#1C1E3E', fogNear: 10, fogFar: 70, bg: '#0E1022' },
  // the shaft: grey-blue daylight falling from the hatch, a warm bulb at the foot
  shaft: { hemiTop: '#6A78D8', hemiBot: '#2E2450', hemi: 0.5, amb: '#9AA0FF', ambI: 0.08, level: 1.5, exp: 1.3, bloom: 0.42, fog: '#262A4A', fogNear: 10, fogFar: 60, bg: '#141830' },
  // the bunk room: one clip-on lamp
  bunk: { hemiTop: '#4A50D0', hemiBot: '#2E2050', hemi: 0.4, amb: '#7A72FF', ambI: 0.06, level: 1.6, exp: 1.3, bloom: 0.42, fog: '#1E1A3A', fogNear: 6, fogFar: 26, bg: '#0E0C20' },
  // the reactor room: cool fluorescent tubes, warm panel lamps
  reactor: { hemiTop: '#5A70D8', hemiBot: '#2E3050', hemi: 0.5, amb: '#9AB0FF', ambI: 0.08, level: 1.45, exp: 1.28, bloom: 0.42, fog: '#1A2240', fogNear: 10, fogFar: 50, bg: '#0E1424' },
  // the reactor coming out: the tubes off, the crane lamps only
  reactorOut: { hemiTop: '#4A50C0', hemiBot: '#2A2048', hemi: 0.38, amb: '#7A80F0', ambI: 0.06, level: 1.55, exp: 1.3, bloom: 0.44, fog: '#161A34', fogNear: 8, fogFar: 44, bg: '#0A0E1C' },
  // the rail tunnel: work lights on stands, the ice glowing blue
  rail: { hemiTop: '#4A60D0', hemiBot: '#26244A', hemi: 0.42, amb: '#80A0FF', ambI: 0.06, level: 1.5, exp: 1.3, bloom: 0.42, fog: '#141C3A', fogNear: 8, fogFar: 70, bg: '#0A0E20' },
  // the secret room: a green-shaded desk lamp
  office: { hemiTop: '#4A50D0', hemiBot: '#2E2050', hemi: 0.4, amb: '#7A72FF', ambI: 0.06, level: 1.6, exp: 1.3, bloom: 0.42, fog: '#1E1A3A', fogNear: 5, fogFar: 22, bg: '#0E0C20' },
  // thirty years: the same room, dimmer and dustier
  officeOld: { hemiTop: '#3A40B0', hemiBot: '#22183E', hemi: 0.34, amb: '#6E66F0', ambI: 0.05, level: 1.6, exp: 1.3, bloom: 0.44, fog: '#16122E', fogNear: 4, fogFar: 20, bg: '#0A0818' },
  // the glacier in section: cold daylight on the face, the ice glowing blue-cyan
  cut: { hemiTop: '#7A90E8', hemiBot: '#3A4A80', hemi: 0.7, amb: '#C8E0FF', ambI: 0.14, level: 1.2, exp: 1.2, bloom: 0.4, fog: '#3A4A80', fogNear: 40, fogFar: 300, bg: '#1A2250' },
  // the radar picture: deep blue ice, the grid glowing
  radar: { hemiTop: '#3A50C0', hemiBot: '#1A1A40', hemi: 0.45, amb: '#80C0FF', ambI: 0.08, level: 1.3, exp: 1.25, bloom: 0.46, fog: '#0E1838', fogNear: 30, fogFar: 260, bg: '#081028' },
  // the crushed tunnel today: dark, a thin blue light through a crack
  cave: { hemiTop: '#3A50C0', hemiBot: '#1A1838', hemi: 0.36, amb: '#80A8FF', ambI: 0.06, level: 1.5, exp: 1.3, bloom: 0.44, fog: '#0E1630', fogNear: 4, fogFar: 26, bg: '#060A18' },
};
export const palette = (t: number): Pal => PALS[palIdOf(t)];

// ---------- camera ----------
// Keys per shot (cut: true opens a shot). Monotone Hermite through a shot's keys. f = vertical fov (deg), ap = depth-of-field
// aperture (px of blur), fd = focus distance (defaults to the look point).
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const O = (o: V3, p: V3): V3 => add(o, p);
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const st = STREET, bk = BUNK, rx = REACT, rl = RAIL, of = OFFICE, cu = CUT, ra = RADAR, cv = CAVE;
  const dz = { cinema: doorZ('CINEMA'), chapel: doorZ('CHAPEL'), barber: doorZ('BARBER'), mess: doorZ('MESS') };
  const pl0 = planeAt(c(23)), pl1 = planeAt(end(23));
  return [
    // S1 "The US Army hid a nuclear city inside a glacier,": high over the ice at dusk, diving at the vent stacks; the x-ray on "inside"
    { t: c(1), p: [44, 52, 58], l: [0, 0, -18], f: 50, cut: true, ap: 5, fd: 80 },
    { t: T.inside, p: [26, 26, 34], l: [0, -3, -20], f: 52, ap: 5, fd: 48 },
    { t: end(1), p: [16, 12, 20], l: [0, -4, -18], f: 54, ap: 6, fd: 32 },
    // S2 "and the glacier started eating it.": down Main Street to the right-hand wall, the crack racing across it; jolt on "eating"
    { t: c(2), p: O(st, [0.9, 1.7, 3.6]), l: O(st, [3.95, 3.0, -4.2]), f: 56, cut: true, ap: 9, fd: 8.2 },
    { t: T.eating, p: O(st, [1.6, 1.75, 1.0]), l: O(st, [3.95, 3.1, -4.0]), f: 52, ap: 10, fd: 5.8 },
    { t: end(2), p: O(st, [1.9, 1.8, 0.4]), l: O(st, [3.95, 3.15, -3.9]), f: 50, ap: 11, fd: 5.1 },
    // S3 "Imagine it's 1960. You're a soldier in Greenland,": at the foot of the shaft, looking up at him on the ladder, snow falling
    { t: c(3), p: O(st, [1.35, 0.75, 2.4]), l: O(st, [2.0, 3.6, 7.2]), f: 58, cut: true, ap: 10, fd: 5.4 },
    { t: end(3), p: O(st, [1.45, 0.8, 3.1]), l: O(st, [2.0, 2.8, 7.2]), f: 54, ap: 11, fd: 4.7 },
    // S4 "and home is a tunnel under the ice,": a fast dolly down the walkway at head height, the huts streaming past
    { t: c(4), p: O(st, [2.55, 1.75, 3.0]), l: O(st, [1.2, 1.6, -30]), f: 60, cut: true, ap: 7, fd: 9 },
    { t: end(4), p: O(st, [2.4, 1.7, -14.5]), l: O(st, [1.0, 1.5, -50]), f: 58, ap: 7, fd: 9 },
    // S5 "with a cinema, a chapel, a barber,": crabbing past the three doors, one on each word
    { t: c(5), p: O(st, [2.85, 1.6, dz.cinema + 2.4]), l: O(st, [0.1, 1.55, dz.cinema + 0.4]), f: 52, cut: true, ap: 10, fd: 3.0 },
    { t: T.cinema + 0.1, p: O(st, [2.85, 1.6, dz.cinema + 0.35]), l: O(st, [0.1, 1.6, dz.cinema - 0.35]), f: 52, ap: 11, fd: 2.85 },
    { t: T.chapel + 0.1, p: O(st, [2.85, 1.6, dz.chapel + 0.35]), l: O(st, [0.1, 1.6, dz.chapel - 0.35]), f: 52, ap: 11, fd: 2.85 },
    { t: T.barber + 0.1, p: O(st, [2.85, 1.6, dz.barber + 0.35]), l: O(st, [0.1, 1.6, dz.barber - 0.35]), f: 52, ap: 11, fd: 2.85 },
    { t: end(5), p: O(st, [2.85, 1.6, dz.barber - 0.05]), l: O(st, [0.1, 1.6, dz.barber - 0.7]), f: 52, ap: 11, fd: 2.85 },
    // S6 "and a nuclear reactor humming down the hall.": past the shield tank, pushing in on the panel and its technician
    { t: c(6), p: O(rx, [-0.2, 1.75, 3.4]), l: O(rx, [2.6, 1.4, -3.6]), f: 56, cut: true, ap: 9, fd: 7.2 },
    { t: T.humming, p: O(rx, [0.8, 1.65, 0.6]), l: O(rx, [3.0, 1.4, -3.6]), f: 52, ap: 11, fd: 4.6 },
    { t: end(6), p: O(rx, [1.15, 1.6, -0.25]), l: O(rx, [3.05, 1.38, -3.65]), f: 50, ap: 12, fd: 3.8 },
    // S7 "They call it a science station.": the camp's sign over the HQ door, tilting down to the engineer and his ice core
    { t: c(7), p: O(st, [3.0, 2.0, 2.2]), l: O(st, [0.1, 2.75, 2.4]), f: 52, cut: true, ap: 10, fd: 3.0 },
    { t: T.science, p: O(st, [2.95, 1.85, 1.95]), l: O(st, [0.3, 2.2, 1.45]), f: 52, ap: 10, fd: 2.8 },
    { t: end(7), p: O(st, [3.3, 1.5, 1.6]), l: O(st, [0.6, 1.3, 1.2]), f: 50, ap: 12, fd: 2.7 },
    // S8 "The real plan is secret: four thousand kilometres of tunnels,": over the desk, the folder opens, the grid lights up
    { t: c(8), p: O(of, [0.0, 1.85, 0.05]), l: O(of, [0.0, 0.76, -0.88]), f: 50, cut: true, ap: 12, fd: 1.4 },
    { t: T.four, p: O(of, [0.0, 1.62, -0.28]), l: O(of, [0.0, 0.76, -0.9]), f: 50, ap: 13, fd: 1.05 },
    { t: end(8), p: O(of, [0.0, 1.42, -0.42]), l: O(of, [0.0, 0.76, -0.92]), f: 50, ap: 13, fd: 0.83 },
    // S9 "and six hundred nuclear missiles nobody could find.": low along the rails, the missile cars receding into the dark
    { t: c(9), p: O(rl, [0.95, 0.55, 3.0]), l: O(rl, [0.0, 1.0, -30]), f: 56, cut: true, ap: 7, fd: 9 },
    { t: end(9), p: O(rl, [0.85, 0.6, -1.5]), l: O(rl, [0.0, 1.05, -34]), f: 54, ap: 7, fd: 9 },
    // S10 "Ice is perfect, the engineers say.": the engineer knocks on the ice wall, smug
    { t: c(10), p: O(st, [1.55, 1.6, -11.2]), l: O(st, [3.4, 1.45, -14.3]), f: 52, cut: true, ap: 11, fd: 3.5 },
    { t: end(10), p: O(st, [1.85, 1.58, -12.0]), l: O(st, [3.4, 1.45, -14.3]), f: 50, ap: 12, fd: 2.75 },
    // S11 "Cold, solid, invisible from the sky.": from the snow, a crane up into the moonlit sky: nothing to see
    { t: c(11), p: [-1.5, 0.9, 6.0], l: [0, 1.4, -24], f: 58, cut: true, ap: 6, fd: 18 },
    { t: T.invisible, p: [-4, 8, 16], l: [0, 0, -22], f: 54, ap: 5, fd: 40 },
    { t: end(11), p: [-6, 22, 30], l: [0, 0, -20], f: 52, ap: 5, fd: 60 },
    // S12 "But something's wrong. The ceiling over your bunk is a little lower.": beside the upper bunk, the ceiling creeping down
    { t: c(12), p: O(bk, [0.45, 1.85, 1.6]), l: O(bk, [-0.6, 1.75, -1.55]), f: 70, cut: true, ap: 12, fd: 3.0 },
    { t: T.ceiling, p: O(bk, [0.35, 1.85, 1.45]), l: O(bk, [-0.6, 1.8, -1.55]), f: 66, ap: 13, fd: 2.4 },
    { t: end(12), p: O(bk, [0.25, 1.85, 1.3]), l: O(bk, [-0.65, 1.86, -1.55]), f: 62, ap: 14, fd: 3.0 },
    // S13 "The doorways are a little narrower.": square on the warped MESS door, the soldier squeezing out of it
    { t: c(13), p: O(st, [2.95, 1.5, dz.mess + 0.6]), l: O(st, [0.15, 1.35, dz.mess]), f: 52, cut: true, ap: 11, fd: 2.75 },
    { t: end(13), p: O(st, [2.6, 1.45, dz.mess + 0.45]), l: O(st, [0.15, 1.3, dz.mess]), f: 50, ap: 12, fd: 2.4 },
    // S14 "And the rails for the missile train start to bend.": down low on the sleepers, the rails snaking, a car tilting
    { t: c(14), p: O(rl, [0.0, 1.45, 3.0]), l: O(rl, [0.1, 0.2, -12]), f: 52, cut: true, ap: 8, fd: 9 },
    { t: end(14), p: O(rl, [0.0, 1.3, 1.6]), l: O(rl, [0.15, 0.2, -12]), f: 50, ap: 8, fd: 8 },
    // S15 "So you cut the walls back, and a few weeks later, you cut them again.": along the wall, the soldier and his ice saw
    { t: c(15), p: O(st, [1.8, 1.55, -26.0]), l: O(st, [3.3, 1.2, -30.6]), f: 54, cut: true, ap: 11, fd: 4.2 },
    { t: T.weeks, p: O(st, [1.95, 1.55, -26.5]), l: O(st, [3.35, 1.2, -30.6]), f: 52, ap: 11, fd: 3.7 },
    { t: end(15), p: O(st, [2.1, 1.55, -27.1]), l: O(st, [3.4, 1.2, -30.6]), f: 50, ap: 12, fd: 3.2 },
    // S16 "Your sergeant just laughs. 'It's ice, kid. Ice doesn't move.'": over the soldier's shoulder to the sergeant on the wall
    { t: c(16), p: O(st, [1.7, 1.72, -35.4]), l: O(st, [3.2, 1.45, -40.3]), f: 50, cut: true, ap: 11, fd: 5.0 },
    { t: T.move - 0.1, p: O(st, [1.85, 1.7, -36.4]), l: O(st, [3.25, 1.45, -40.3]), f: 48, ap: 12, fd: 4.0 },
    { t: end(16), p: O(st, [1.95, 1.68, -37.0]), l: O(st, [3.3, 1.5, -40.4]), f: 46, ap: 13, fd: 3.5 },
    // S17 "Then, a few winters later, the Army gives up.": the blizzard, the flag coming down, the men trudging to the tractor
    { t: c(17), p: [23.5, 1.7, 22.5], l: [13.5, 2.2, 9.5], f: 54, cut: true, ap: 7, fd: 15 },
    { t: end(17), p: [22.5, 1.75, 21.0], l: [13.8, 2.6, 9.5], f: 52, ap: 7, fd: 14 },
    // S18 "They pull out the reactor and walk away,": low, the vessel's crate rising on the crane hook
    { t: c(18), p: O(rx, [3.0, 0.65, -1.4]), l: O(rx, [-1.6, 2.6, -8.5]), f: 56, cut: true, ap: 9, fd: 8.4 },
    { t: end(18), p: O(rx, [2.8, 0.6, -2.0]), l: O(rx, [-1.6, 4.6, -8.5]), f: 56, ap: 9, fd: 8.0 },
    // S19 "and the real plan stays secret for thirty years.": the stamp, the drawer, the calendar; push into the dark drawer
    { t: c(19), p: O(of, [0.9, 1.35, 0.55]), l: O(of, [0.05, 0.82, -0.85]), f: 52, cut: true, ap: 12, fd: 1.7 },
    { t: T.secret2, p: O(of, [0.75, 1.25, 0.35]), l: O(of, [0.1, 0.7, -0.75]), f: 52, ap: 12, fd: 1.4 },
    { t: end(19), p: O(of, [0.6, 1.12, 0.12]), l: O(of, [0.3, 0.62, -0.62]), f: 50, ap: 13, fd: 1.0 },
    // S20 "Here's what they missed. A glacier isn't rock.": the glacier in section, diving at the tunnel inside it
    { t: c(20), p: O(cu, [6, 6, 46]), l: O(cu, [0, -6, 0]), f: 50, cut: true, ap: 6, fd: 47 },
    { t: end(20), p: O(cu, [2.5, -3, 24]), l: O(cu, [0, -6.5, 0]), f: 50, ap: 7, fd: 24 },
    // S21 "It's a river, flowing too slowly to see.": high above the ice sheet, the flow streaming toward the coast
    { t: c(21), p: [-70, 150, 140], l: [0, 0, -180], f: 50, cut: true, ap: 4, fd: 360 },
    { t: end(21), p: [-50, 135, 100], l: [0, 0, -200], f: 50, ap: 4, fd: 340 },
    // S22 "Under its own weight, the ice creeps into every hole you dig, and slowly squeezes it shut.": slow push on the section
    { t: c(22), p: O(cu, [1.5, -3.0, 22]), l: O(cu, [0, -6.8, 0]), f: 50, cut: true, ap: 7, fd: 22 },
    { t: T.squeezes, p: O(cu, [0.8, -4.6, 15]), l: O(cu, [0, -7.0, 0]), f: 50, ap: 8, fd: 15 },
    { t: end(22), p: O(cu, [0.5, -5.2, 12.5]), l: O(cu, [0, -7.2, 0]), f: 50, ap: 8, fd: 12.5 },
    // S23 "Decades later, a NASA plane flew over with radar,": alongside the plane, its radar fanning down to the ice
    { t: c(23), p: [pl0[0] + 22, pl0[1] + 4, pl0[2] - 10], l: [pl0[0] - 4, pl0[1] - 6, pl0[2] + 2], f: 50, cut: true, ap: 6, fd: 26 },
    { t: end(23), p: [pl1[0] + 20, pl1[1] + 3, pl1[2] - 14], l: [pl1[0] - 6, pl1[1] - 10, pl1[2] - 2], f: 50, ap: 6, fd: 26 },
    // S24 "and found the city still down there, a hundred feet under the ice.": down through the ice to the glowing grid
    { t: c(24), p: O(ra, [34, 30, 46]), l: O(ra, [0, -26, -14]), f: 50, cut: true, ap: 5, fd: 80 },
    { t: T.hundred, p: O(ra, [20, 12, 26]), l: O(ra, [0, -28, -14]), f: 50, ap: 6, fd: 50 },
    { t: end(24), p: O(ra, [16, 6, 20]), l: O(ra, [0, -29, -14]), f: 50, ap: 6, fd: 45 },
    // S25 "They left their waste in the ice, buried forever.": a slow push through the crushed tunnel, barrels in the ice
    { t: c(25), p: O(cv, [0.4, 1.0, 3.2]), l: O(cv, [-0.3, 0.7, -3.0]), f: 58, cut: true, ap: 10, fd: 4.6 },
    { t: end(25), p: O(cv, [0.25, 0.95, 1.6]), l: O(cv, [-0.35, 0.75, -3.0]), f: 56, ap: 11, fd: 3.4 },
    // S26 "But forever is melting.": the summer surface, tilting down along the meltwater to the crack it pours into
    { t: c(26), p: [3.2, 1.7, 7.0], l: [0.4, 0.4, -4.0], f: 56, cut: true, ap: 9, fd: 7 },
    { t: T.melting, p: [2.6, 1.45, 4.8], l: [0.3, 0.0, -0.4], f: 54, ap: 11, fd: 4.6 },
    { t: DURATION, p: [2.4, 1.35, 4.2], l: [0.2, -0.1, 0.0], f: 52, ap: 12, fd: 4.2 },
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
const JOLTS: [number, number][] = [[T.eating, 0.035], [T.inside, 0.012], [T.move, 0.02], [T.shut, 0.03], [T.missiles, 0.012]];
export const camAt = (t: number) => {
  const ks = shotOf(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  let r = gg((k) => k.r ?? 0);
  for (const [tj, a] of JOLTS) { if (CUTW.has(tj)) continue; const u = (t - tj - 0.1) * BASE_FPS; if (u >= 0 && u < 4) { const k = a * (1 - u / 4); l[0] += k * Math.sin(u * 2.7); l[1] += k * Math.cos(u * 3.1); r += k * 0.4 * Math.sin(u * 2.1); } }
  // outdoors in the blizzard the lens is buffeted a little
  if (palIdOf(t) === 'blizzard') { p[1] += 0.03 * Math.sin(t * 7.1); r += 0.006 * Math.sin(t * 5.3); }
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r, ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.04 };
};
