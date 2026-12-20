// THE CONTRACT: timing, layout, palettes and the camera. Every other file reads its numbers from here.
// "The Dead Spy" (Operation Mincemeat, 1943). Type A, about 66.5 s, 26 shots, twelve sets:
//   sea       the open sea off Huelva: dawn (the body), night (the submarine), dawn (the fisherman)       origin x = 0
//   meet      an Admiralty meeting room: panelling, a long table, green-shaded lamps                       origin x = 200
//   map       the map room: a big Mediterranean map table; grey-lit, the same room is the German map room   origin x = 240
//   office    the planners' basement office: the desk laid out with a fake life                            origin x = 280
//   desk      a desk with a telegram and a cigar                                                           origin x = 320
//   london    a London street at night in the rain: a terrace doorway, a gas lamp                          origin x = 400
//   harbour   Huelva's waterfront before dawn: whitewashed houses, a balcony, fishing boats                origin x = 600
//   spoffice  the Spanish naval office: shutters, a ceiling fan                                           origin x = 800
//   dark      a dark room: a red safelight, a kettle, a copy camera                                        origin x = 840
//   greece    a Greek mountain road: dry hills, olives, a column of tanks (no markings)                    origin x = 1000
//   sicily    a beach in Sicily at sunrise: landing craft                                                 origin x = 1300
//   grave     the cemetery in Huelva: white walls, cypresses, the sea below                               origin x = 1600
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
export const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// ---------- shots ----------
export type SetId = 'sea' | 'meet' | 'map' | 'office' | 'desk' | 'london' | 'harbour' | 'spoffice' | 'dark' | 'greece' | 'sicily' | 'grave';
export type PalId = 'dawn' | 'meet' | 'map' | 'office' | 'macro' | 'rain' | 'moon' | 'predawn' | 'fishdawn' | 'spain' | 'dark' | 'gmap' | 'greece' | 'desk' | 'sicily' | 'grave';
export const SHOTS: [number, SetId, PalId, string][] = [
  [0, 'sea', 'dawn', 'S1 dawn sea: the major floats in his life jacket, the briefcase on its chain; push in to his calm face'],
  [8, 'meet', 'meet', 'S2 over the admiral: the two planners stand at the end of the long table with the folder'],
  [12, 'meet', 'meet', 'S3 the admiral splutters his tea; whip round: the table laughs, the planners deadpan'],
  [22, 'map', 'map', 'S4 top-down on the map: the hand pushes landing craft from Tunisia toward Sicily'],
  [31, 'map', 'map', 'S5 the big red arrow at Sicily; rise to show Sicily between Africa and Italy'],
  [43, 'map', 'map', 'S6 macro: the planner\'s hand moves the flag from Sicily to Greece'],
  [50, 'london', 'rain', 'S7 a London doorway at night in the rain: blanket, tin cup, boots; legs and umbrellas pass'],
  [64, 'office', 'office', 'S8 the stamp hits the identity card; the uniform on its hanger; the desk laid out like a life'],
  [77, 'office', 'macro', 'S9 macro: love letters and the fiancee\'s photo'],
  [85, 'office', 'macro', 'S10 macro: two torn theatre tickets'],
  [91, 'office', 'office', 'S11 the bank letter with its red OVERDRAFT stamp; the planner smirks'],
  [101, 'office', 'macro', 'S12 the chain cuff snaps shut; TOP SECRET envelopes slide into the briefcase'],
  [113, 'office', 'macro', 'S13 the typed letter: GREECE; the lamp light slides across'],
  [123, 'sea', 'moon', 'S14 moonlit sea: the submarine surfaced, the men bareheaded on the casing, the major drifting away'],
  [136, 'harbour', 'predawn', 'S15 Huelva before dawn: the German agent on his balcony lowers his binoculars'],
  [144, 'sea', 'fishdawn', 'S16 dawn: the fisherman leans over the side of his boat'],
  [150, 'spoffice', 'spain', 'S17 the Spanish officer slides the briefcase across the desk to the British attache'],
  [162, 'office', 'office', 'S18 macro on the unbroken seal; rack to the planner\'s worried face'],
  [168, 'office', 'macro', 'S19 the magnifying glass over the flap'],
  [174, 'dark', 'dark', 'S20 the dark room: the agent steams the envelope open, photographs the letter, reseals it'],
  [183, 'map', 'gmap', 'S21 the German map room: the general slams pins into Greece and Sardinia'],
  [192, 'greece', 'greece', 'S22 a Greek mountain road: tanks roll past a signpost'],
  [196, 'desk', 'desk', 'S23 the telegram by the smoking cigar'],
  [206, 'sicily', 'sicily', 'S24 sunrise, Sicily: the ramps drop, soldiers wade ashore'],
  [220, 'grave', 'grave', 'S25 the cemetery in Huelva: a simple grave with flowers'],
  [231, 'grave', 'grave', 'S26 crane up from the grave over the white wall to the sea at sunrise'],
];
const SHOT_WORDS = SHOTS.map((x) => x[0]);
let CUTS_: number[] | null = null;
export const CUTS = () => (CUTS_ ??= SHOT_WORDS.map((i) => (i === 0 ? 0 : cutAt(s(i) - 0.06))));
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const setOf = (t: number): SetId => SHOTS[shotNo(t) - 1][1];
export const palIdOf = (t: number): PalId => SHOTS[shotNo(t) - 1][2];

export const T = {
  y1943: s(1), britain: s(2), best: s(3), spy: s(4), already: s(6), dead: s(7),
  plan: s(9), insane: s(11), CORPSE: s(13), carrying: s(14), fake: s(15), secrets: s(16), hitler: s(17), never: s(19), buy: s(20),
  you: s(22), allies: s(25), invade: s(29), sicily: s(30), obvious: s(35), anyone: s(36), fool: s(39), guess: s(41),
  so: s(43), needed: s(45), looking: s(47), somewhere: s(48), elsewhere: s(49),
  found: s(51), homeless: s(53), died: s(57), alone: s(58), london: s(60), nobody: s(61), claimed: s(62),
  gave: s(66), name: s(70), uniform: s(72), whole: s(75), life: s(76),
  love: s(77), fiancee: s(81), exist: s(84), used: s(85), tickets: s(86), theatre: s(90),
  angry: s(92), letter: s(93), bank: s(96), money: s(98), owed: s(100),
  chained: s(102), wrist: s(105), briefcase: s(107), secret: s(109), letters: s(110), generals: s(112),
  real: s(114), target: s(115), greece: s(117), sicily2: s(118), trick: s(122),
  night: s(124), april: s(126), submarine: s(128), slipped: s(129), sea: s(133), spain: s(135),
  neutral: s(138), full: s(140), german: s(142), spies: s(143),
  fisherman: s(145), foundHim: s(146), dawn: s(149),
  two: s(151), weeks: s(152), spain2: s(154), handed: s(155), back: s(158), british: s(161),
  still: s(162), sealed: s(163), had: s(164), nobody2: s(165), read: s(166),
  then: s(168), checked: s(171), letters2: s(173), opened: s(177), read2: s(178), carefully: s(180), sealed2: s(181),
  hitler2: s(183), fell: s(184), sent: s(188), tanks: s(189), troops: s(191), greece2: s(193), sardinia: s(195),
  message: s(197), churchill: s(199), fish: s(201), swallowed: s(203), bait: s(205),
  july: s(207), landed: s(210), sicily3: s(212), took: s(214), island: s(216), days: s(219),
  buried: s(222), spain3: s(224), name2: s(227), his: s(230),
  nobody3: s(231), noticed: s(232), alive: s(234), dead2: s(235), fooled: s(237), hitler3: s(238), end: e(238),
};

// ---------- the places ----------
export const SEA: V3 = [0, 0, 0], MEET: V3 = [200, 0, 0], MAPR: V3 = [240, 0, 0], OFFICE: V3 = [280, 0, 0], DESK: V3 = [320, 0, 0];
export const LONDON: V3 = [400, 0, 0], HARB: V3 = [600, 0, 0], SPOFF: V3 = [800, 0, 0], DARK: V3 = [840, 0, 0];
export const GREECE: V3 = [1000, 0, 0], SICILY: V3 = [1300, 0, 0], GRAVE: V3 = [1600, 0, 0];
export const WATER_Y = 0;
// the swell, the same sum of sines as the water shader (sea.tsx), so floating things ride it
export const swell = (x: number, z: number, t: number, amp: number) =>
  amp * (1.0 * Math.sin(x * 0.135 + z * 0.06 + 1.15 * t) + 0.55 * Math.sin(-x * 0.09 + z * 0.24 + 1.6 * t + 1.3) + 0.3 * Math.sin(x * 0.4 + z * 0.31 + 2.4 * t + 2.1) + 0.16 * Math.sin(-x * 0.55 + z * 0.62 + 3.1 * t + 4.0));
// the sea: the major's head at dawn (S1); the submarine and where he drifts from it (S14); the fishing boat (S16)
export const HEAD1: V3 = [0, 0, 0];
export const SUBP: V3 = [22, 0, -18], SUB_YAW = -0.4;           // hull centre; the bow toward +x, three-quarters on to the S14 lens
// he drifts from the casing toward the lens, left of the line of sight, his head ahead
export const DRIFT14 = (t: number): V3 => { const u = prog(t, cutOf(14), cutOf(15)); return [lerp(23.6, 21.65, u), 0, lerp(-12.0, -9.46, u)]; };
export const BOAT: V3 = [-60, 0, 40], BOAT_YAW = 0.12;          // the boat's bow toward +x
export const boatY = (t: number) => swell(BOAT[0], BOAT[2], t, 0.09) * 0.85;
export const boatRoll = (t: number) => 0.035 * Math.sin(t * 1.15 + 0.6), boatPitch = (t: number) => 0.02 * Math.sin(t * 0.9 + 1.9);
export const HEAD16: V3 = [-59.2, 0, 42.05];
// the meeting room: the long table along z, the admiral at its head (-z), the planners at its foot (+z)
export const TABLE_Y = 0.76;
export const ADM: V3 = [200, 0, -3.55];
export const PLAN2: V3 = [199.62, 0, 3.45], PART2: V3 = [200.45, 0, 3.75];
// the map table: 2.4 x 1.48 m, top 0.9; lon -4..30 E, lat 29.5..46 N
export const MAP_Y = 0.906, MAP_W = 2.4, MAP_D = 1.48;
export const geo = (lon: number, lat: number): V3 => [MAPR[0] - MAP_W / 2 + ((lon + 4) / 34) * MAP_W, MAP_Y, MAPR[2] - MAP_D / 2 + ((46 - lat) / 16.5) * MAP_D];
export const G_SICILY = geo(14.1, 37.55), G_GREECE = geo(22.2, 37.55), G_SARDINIA = geo(9.0, 40.0), G_TUNIS = geo(10.2, 36.4), G_BIZERTE = geo(9.4, 36.9);
// the office: the desk (1.5 x 0.75, top 0.76), the planner behind it (-z), the coat stand with the uniform
export const DESK_Y = 0.76;
export const ODESK: V3 = [280, 0, -1.2];
export const PLAN_O: V3 = [279.85, 0, -1.95];
export const STAND: V3 = [281.55, 0, -2.05];
// the props on the desk top
export const P_ID: V3 = [279.55, DESK_Y, -1.02], P_LOVE: V3 = [279.95, DESK_Y, -0.98], P_TIX: V3 = [280.32, DESK_Y, -0.98], P_BANK: V3 = [279.83, DESK_Y, -1.3];
export const P_CASE: V3 = [280.42, DESK_Y, -1.33], P_COAT: V3 = [279.5, DESK_Y, -1.35], P_LETTER: V3 = [280.07, DESK_Y, -1.17];
// London: the terrace fronts at z 0 facing +z, the doorway at x 400, the pavement z 0..3.2, the road beyond
export const DOOR: V3 = [400, 0, -0.55];
export const LAMP_L: V3 = [401.75, 0, 2.85];
// Huelva: the quay edge at z 0 (water below, -z), the street to z 12, the agent's balcony on the house at x 600
export const QUAY_Y = 1.4, FACADE_Z = 12, BALC_Y = 5.0;
export const AGENT15: V3 = [600.1, BALC_Y, 11.62];
// the Spanish office: the desk between the two men
export const SPDESK: V3 = [800, 0, 0], SP_Y = 0.77;
export const SPAN: V3 = [799.36, 0, -0.6], ATT: V3 = [800.66, 0, -0.62];
export const caseX17 = (t: number) => lerp(799.72, 800.3, sprog(t, T.handed - 0.05, T.back + 0.1));
// the dark room: the bench in front of the agent
export const BENCH_Y = 0.9;
export const AGENT20: V3 = [840.0, 0, -0.95];
// the German map room: the general across the table
export const GEN21: V3 = [240.32, 0, -1.2];
// Greece: the road runs along x at z 0; the signpost; the column comes from -x
export const SIGNP: V3 = [1001.6, 0, 2.6];
export const tankX = (t: number, k: number) => 991 - k * 13.5 + 6.2 * (t - cutOf(22));
export const TANK_Z = -0.5;
export const tankBob = (t: number, k: number) => 0.012 * Math.sin(t * 13 + k * 1.7) + 0.006 * Math.sin(t * 21 + k);
// the commander stands in the lead tank's cupola (tank-local x -0.5, the cupola rim 2.62 m up); only head and shoulders show
export const CUPOLA_X = -0.5, CMD_Y = 1.88;
// Sicily: the shore along x at z 0 (sea at -z), the beach rising to +z
export const LCVP: [number, number, number][] = [[1299.6, -11.2, -0.07], [1305.0, -8.5, 0.06], [1309.0, -13.0, -0.1]];
// the cemetery: the grave, the white wall behind it, the sea far below to the -z side
export const GRAVEP: V3 = [1600, 0, -2.2], WALL_Z = -6.2, SEA_DROP = -26;

// ---------- palettes ----------
export type Pal = { hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; level: number; exp: number; bloom: number; fog: string; fogNear: number; fogFar: number; bg: string };
const IN = (o: Partial<Pal>): Pal => ({ hemiTop: '#5A58C0', hemiBot: '#3A2E28', hemi: 0.4, amb: '#FFD8A8', ambI: 0.08, level: 1.4, exp: 1.25, bloom: 0.45, fog: '#1A1620', fogNear: 8, fogFar: 40, bg: '#120E16', ...o });
const PALS: Record<PalId, Pal> = {
  // dawn at sea: a low gold sun ahead through the haze, the water lilac and gold, violet shade
  dawn: { hemiTop: '#6A78D0', hemiBot: '#5A4A60', hemi: 0.55, amb: '#FFD8B0', ambI: 0.12, level: 0.92, exp: 0.84, bloom: 0.36, fog: '#D8A8A0', fogNear: 60, fogFar: 700, bg: '#D0A8A8' },
  fishdawn: { hemiTop: '#6A7CD8', hemiBot: '#5A4A60', hemi: 0.55, amb: '#FFD8B0', ambI: 0.12, level: 1.0, exp: 1.04, bloom: 0.4, fog: '#E8C0A8', fogNear: 30, fogFar: 460, bg: '#D8B0A8' },
  // the Admiralty: green-shaded lamps on oak panelling, a grey London morning at the tall windows
  meet: IN({ hemiTop: '#5A60C0', hemiBot: '#3A2A22', hemi: 0.42, amb: '#FFD8A8', ambI: 0.09, level: 1.35, exp: 1.22 }),
  map: IN({ hemiTop: '#5A5CC0', hemiBot: '#3A2C24', hemi: 0.4, level: 1.4, exp: 1.25 }),
  office: IN({ hemiTop: '#4A50B8', hemiBot: '#2E2622', hemi: 0.36, amb: '#FFD0A0', ambI: 0.07, level: 1.5, exp: 1.28, bloom: 0.48 }),
  macro: IN({ hemiTop: '#4A50B8', hemiBot: '#2E2622', hemi: 0.36, amb: '#FFD0A0', ambI: 0.07, level: 1.15, exp: 0.98, bloom: 0.28 }),
  desk: IN({ hemiTop: '#4A50B8', hemiBot: '#2E2622', hemi: 0.36, amb: '#FFD0A0', ambI: 0.08, level: 1.45, exp: 1.24, bloom: 0.46 }),
  // London in the rain at night: one gas lamp, wet stone, blue
  rain: { hemiTop: '#2A3480', hemiBot: '#141424', hemi: 0.42, amb: '#8A98FF', ambI: 0.06, level: 1.45, exp: 1.28, bloom: 0.55, fog: '#141A34', fogNear: 6, fogFar: 60, bg: '#0A0E22' },
  // the sea at night: the moon behind the submarine
  moon: { hemiTop: '#2A3890', hemiBot: '#141428', hemi: 0.42, amb: '#8A98FF', ambI: 0.06, level: 1.2, exp: 1.22, bloom: 0.42, fog: '#141A3A', fogNear: 40, fogFar: 520, bg: '#0A0E26' },
  // Huelva before dawn: the blue hour, the harbour lamps still lit, a pink line over the sea
  predawn: { hemiTop: '#4A58B8', hemiBot: '#3A3048', hemi: 0.5, amb: '#C8B8E8', ambI: 0.1, level: 1.2, exp: 1.15, bloom: 0.48, fog: '#5A5A90', fogNear: 30, fogFar: 300, bg: '#4A5090' },
  // the Spanish office: hard sun through the shutters, whitewash, a slow fan
  spain: IN({ hemiTop: '#6A78D8', hemiBot: '#6A5440', hemi: 0.5, amb: '#FFE8C8', ambI: 0.12, level: 1.15, exp: 1.1, bloom: 0.4, fog: '#3A3028', bg: '#2A2420' }),
  // the dark room: one red safelight
  dark: IN({ hemiTop: '#3A2A70', hemiBot: '#1E1414', hemi: 0.3, amb: '#FF8070', ambI: 0.06, level: 1.6, exp: 1.3, bloom: 0.55, fog: '#1A0A0C', bg: '#0E0608' }),
  // the German map room: cold grey light from a high window, one bare lamp
  gmap: IN({ hemiTop: '#5A64A8', hemiBot: '#2A2A2E', hemi: 0.42, amb: '#C8D0E8', ambI: 0.09, level: 1.35, exp: 1.2, bloom: 0.38, fog: '#1A1C22', bg: '#121418' }),
  // Greece: a hard summer afternoon sun, dust, pale sky
  greece: { hemiTop: '#5A80E0', hemiBot: '#8A7458', hemi: 0.6, amb: '#FFF0D8', ambI: 0.1, level: 1.0, exp: 1.02, bloom: 0.36, fog: '#D8D0C0', fogNear: 60, fogFar: 520, bg: '#9AB8E8' },
  // Sicily: sunrise off the sea, gold light on the sand
  sicily: { hemiTop: '#6A7CD8', hemiBot: '#7A6050', hemi: 0.6, amb: '#FFD8B0', ambI: 0.12, level: 1.0, exp: 0.9, bloom: 0.24, fog: '#D8A890', fogNear: 80, fogFar: 900, bg: '#C89888' },
  // the cemetery: early morning, the sun just up over the sea, long cypress shadows on white walls
  grave: { hemiTop: '#7A90E8', hemiBot: '#8A7A70', hemi: 0.8, amb: '#FFE0C0', ambI: 0.12, level: 0.94, exp: 0.82, bloom: 0.32, fog: '#C89484', fogNear: 80, fogFar: 900, bg: '#C8B8C0' },
};
export const palette = (t: number): Pal => PALS[palIdOf(t)];

// ---------- camera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const O = (o: V3, p: V3): V3 => add(o, p);
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const M = MEET, R = MAPR, F = OFFICE, D = DESK, L = LONDON, H = HARB, S = SPOFF, DK = DARK, GR = GREECE, SI = SICILY, GV = GRAVE;
  const gs = G_SICILY, gg = G_GREECE;
  return [
    // S1 "In 1943, Britain's best spy was already dead.": low over the dawn swell, the major floating; push in to his face on "dead"
    { t: c(1), p: [-2.6, 0.95, 4.4], l: [-0.6, 0.28, 0.0], f: 40, cut: true, ap: 9, fd: 4.6 },
    { t: T.already, p: [-1.2, 0.72, 2.6], l: [-0.25, 0.3, 0.0], f: 38, ap: 11, fd: 2.7 },
    { t: end(1), p: [-1.1, 0.7, 2.4], l: [-0.22, 0.3, 0.0], f: 36, ap: 12, fd: 2.55 },
    // S2 "The plan sounded insane.": over the admiral's shoulder, down the long table to the two planners at its foot
    { t: c(2), p: O(M, [0.22, 1.55, -1.5]), l: O(M, [-0.02, 1.32, 3.4]), f: 40, cut: true, ap: 9, fd: 4.95 },
    { t: end(2), p: O(M, [0.18, 1.5, -1.0]), l: O(M, [-0.02, 1.34, 3.4]), f: 37, ap: 10, fd: 4.45 },
    // S3 "A CORPSE? Carrying fake secrets? Hitler would never buy it.": the admiral splutters; whip round to the foot of the
    // table: the planners deadpan in front, the whole table laughing behind them
    { t: c(3), p: O(M, [0.15, 1.25, -2.15]), l: O(M, [0.0, 1.12, -3.55]), f: 46, cut: true, ap: 13, fd: 1.4 },
    { t: T.carrying - 0.12, p: O(M, [0.12, 1.24, -2.25]), l: O(M, [0.0, 1.12, -3.55]), f: 46, ap: 13, fd: 1.3 },
    { t: T.carrying + 0.3, p: O(M, [0.135, 2.85, 5.95]), l: O(M, [0.095, 0.85, -0.6]), f: 60, ap: 8, fd: 2.85 },
    { t: end(3), p: O(M, [0.115, 2.75, 5.8]), l: O(M, [0.095, 0.85, -0.6]), f: 58, ap: 8, fd: 2.7 },
    // S4 "You see, the Allies were about to invade Sicily,": top-down on the map; the hand pushes the landing craft north
    { t: c(4), p: add(G_TUNIS, [0.12, 0.72, 0.16]), l: add(G_TUNIS, [0.08, 0, -0.04]), f: 46, cut: true, ap: 13, fd: 0.74, r: 0.04 },
    { t: end(4), p: add(gs, [-0.02, 0.62, 0.22]), l: add(gs, [-0.04, 0, 0.0]), f: 44, ap: 14, fd: 0.66, r: 0.0 },
    // S5 "and it was so obvious, anyone but a fool would guess it.": low across the map along the big arrow, then rise until
    // Sicily sits plainly between Africa and Italy
    { t: c(5), p: add(gs, [-0.12, 0.16, 0.62]), l: add(gs, [0.0, 0.02, 0.0]), f: 42, cut: true, ap: 14, fd: 0.62 },
    { t: T.anyone, p: add(gs, [-0.1, 0.5, 0.75]), l: add(gs, [0.0, 0.0, -0.02]), f: 46, ap: 12, fd: 0.85 },
    { t: end(5), p: add(gs, [0.0, 1.5, 0.62]), l: add(gs, [0.0, 0.0, -0.1]), f: 50, ap: 9, fd: 1.6 },
    // S6 "So Britain needed Hitler looking somewhere else.": low across the map; the hand lifts the flag off Sicily and carries
    // it to Greece; the planner soft behind
    { t: c(6), p: add(gs, [0.2, 0.44, 0.52]), l: add(gs, [0.12, 0.0, -0.06]), f: 44, cut: true, ap: 13, fd: 0.7 },
    { t: T.somewhere - 0.2, p: add(gs, [0.34, 0.45, 0.5]), l: add(gs, [0.3, 0.0, -0.06]), f: 44, ap: 13, fd: 0.7 },
    { t: end(6), p: add(gg, [-0.1, 0.44, 0.5]), l: add(gg, [-0.05, 0.0, -0.06]), f: 44, ap: 13, fd: 0.68 },
    // S7 "They found a homeless man who had died alone in London. Nobody claimed him.": rain, a gas lamp; low on the pavement at
    // the empty doorway; legs and umbrellas pass between us and it
    { t: c(7), p: O(L, [-1.2, 1.55, 4.2]), l: O(L, [0.0, 0.7, -0.4]), f: 46, cut: true, ap: 8, fd: 4.6 },
    { t: T.nobody - 0.2, p: O(L, [-0.45, 0.72, 2.9]), l: O(L, [0.0, 0.45, -0.45]), f: 46, ap: 10, fd: 3.4 },
    { t: end(7), p: O(L, [-0.3, 0.6, 2.6]), l: O(L, [0.0, 0.4, -0.5]), f: 44, ap: 11, fd: 3.1 },
    // S8 "So they gave him a new name, a uniform, and a whole life.": the stamp on the card; up to the uniform; along the desk
    { t: c(8), p: add(P_ID, [0.05, 0.34, 0.3]), l: add(P_ID, [0.0, 0.0, -0.02]), f: 42, cut: true, ap: 15, fd: 0.44, near: 0.01 },
    { t: T.uniform - 0.18, p: add(P_ID, [0.06, 0.32, 0.27]), l: add(P_ID, [0.0, 0.0, -0.02]), f: 42, ap: 15, fd: 0.41, near: 0.01 },
    { t: T.uniform + 0.16, p: O(F, [1.0, 1.32, -0.6]), l: [STAND[0], 1.25, STAND[2]], f: 44, ap: 11, fd: 1.6 },
    { t: T.whole - 0.1, p: O(F, [1.05, 1.32, -0.7]), l: [STAND[0], 1.22, STAND[2]], f: 44, ap: 11, fd: 1.5 },
    { t: T.whole + 0.25, p: O(F, [0.95, 1.2, -0.25]), l: O(F, [-0.1, DESK_Y, -1.1]), f: 46, ap: 11, fd: 1.4 },
    { t: end(8), p: O(F, [0.45, 1.24, -0.18]), l: O(F, [-0.35, DESK_Y, -1.1]), f: 46, ap: 11, fd: 1.3 },
    // S9 "Love letters from a fiancee who didn't exist.": macro on the letters and her photo
    { t: c(9), p: add(P_LOVE, [-0.08, 0.3, 0.26]), l: add(P_LOVE, [0.0, 0.0, -0.02]), f: 40, cut: true, ap: 16, fd: 0.4, near: 0.01 },
    { t: end(9), p: add(P_LOVE, [-0.03, 0.24, 0.18]), l: add(P_LOVE, [0.03, 0.0, -0.03]), f: 38, ap: 17, fd: 0.31, near: 0.01 },
    // S10 "Used tickets from a London theatre.": macro on the two torn stubs
    { t: c(10), p: add(P_TIX, [0.1, 0.22, 0.2]), l: add(P_TIX, [0.0, 0.0, 0.0]), f: 38, cut: true, ap: 17, fd: 0.31, near: 0.01 },
    { t: end(10), p: add(P_TIX, [0.04, 0.19, 0.16]), l: add(P_TIX, [0.0, 0.0, -0.01]), f: 36, ap: 18, fd: 0.25, near: 0.01 },
    // S11 "An angry letter from his bank about money he owed.": the letter low in front, the planner behind smirking at it
    { t: c(11), p: add(P_BANK, [0.05, 0.36, 0.22]), l: add(P_BANK, [0.0, 0.0, -0.01]), f: 42, cut: true, ap: 15, fd: 0.42, near: 0.01 },
    { t: T.money - 0.1, p: add(P_BANK, [0.04, 0.33, 0.2]), l: add(P_BANK, [0.0, 0.0, -0.01]), f: 42, ap: 15, fd: 0.39, near: 0.01 },
    { t: T.money + 0.3, p: add(P_BANK, [0.12, 0.5, 1.25]), l: add(P_BANK, [0.0, 0.6, -0.65]), f: 44, ap: 11, fd: 1.9 },
    { t: end(11), p: add(P_BANK, [0.12, 0.5, 1.15]), l: add(P_BANK, [0.0, 0.62, -0.65]), f: 42, ap: 11, fd: 1.8 },
    // S12 "And chained to his wrist, a briefcase with secret letters between generals:": the cuff snaps shut on the sleeve; slide
    // to the open briefcase as the envelopes go in
    { t: c(12), p: add(P_COAT, [0.12, 0.24, 0.24]), l: add(P_COAT, [0.06, 0.0, 0.02]), f: 40, cut: true, ap: 16, fd: 0.33, near: 0.01 },
    { t: T.briefcase - 0.2, p: add(P_COAT, [0.16, 0.25, 0.24]), l: add(P_COAT, [0.12, 0.0, 0.02]), f: 40, ap: 16, fd: 0.33, near: 0.01 },
    { t: T.briefcase + 0.25, p: add(P_CASE, [-0.12, 0.32, 0.36]), l: add(P_CASE, [0.0, 0.05, 0.0]), f: 42, ap: 15, fd: 0.48, near: 0.01 },
    { t: end(12), p: add(P_CASE, [-0.08, 0.3, 0.31]), l: add(P_CASE, [0.0, 0.05, 0.0]), f: 40, ap: 16, fd: 0.42, near: 0.01 },
    // S13 "the real target was Greece. Sicily was just a trick.": the typed letter close; GREECE under the lamp
    { t: c(13), p: add(P_LETTER, [0.0, 0.3, 0.16]), l: add(P_LETTER, [0.0, 0.0, -0.01]), f: 40, cut: true, ap: 8, fd: 0.34, near: 0.01, r: -0.06 },
    { t: end(13), p: add(P_LETTER, [0.02, 0.24, 0.12]), l: add(P_LETTER, [0.02, 0.0, 0.0]), f: 38, ap: 8, fd: 0.27, near: 0.01, r: -0.03 },
    // S14 "One night in April, a submarine slipped him into the sea off Spain.": low on the moonlit swell; the submarine black
    // against the moon, the men bareheaded on the casing, the major drifting toward us
    { t: c(14), p: [18.7, 1.05, -4.6], l: [24.2, 1.45, -13.25], f: 42, cut: true, ap: 6, fd: 8.0 },
    { t: end(14), p: [19.1, 0.95, -5.3], l: [24.0, 1.3, -13.4], f: 40, ap: 6, fd: 7.0 },
    // S15 "Spain was neutral, but full of German spies.": from the street in front of the balcony; the agent lowers his glasses
    { t: c(15), p: O(H, [-1.6, 4.4, 7.8]), l: O(H, [0.1, 5.55, 11.6]), f: 46, cut: true, ap: 9, fd: 4.3 },
    { t: end(15), p: O(H, [-0.75, 4.85, 9.1]), l: O(H, [0.1, 5.75, 11.6]), f: 44, ap: 11, fd: 2.7 },
    // S16 "A fisherman found him at dawn.": low on the water beside the boat: the fisherman over the gunwale, the major below him
    { t: c(16), p: [-61.05, 0.62, 45.6], l: [-59.25, 1.0, 41.0], f: 44, cut: true, ap: 9, fd: 4.6 },
    { t: end(16), p: [-60.3, 0.62, 44.75], l: [-59.0, 1.05, 41.0], f: 44, ap: 10, fd: 3.5 },
    // S17 "But two weeks later, Spain handed the briefcase back to the British,": across the desk; the case slides over
    { t: c(17), p: O(S, [0.0, 1.3, 3.9]), l: O(S, [0.0, 1.05, -0.1]), f: 50, cut: true, ap: 9, fd: 3.9 },
    { t: end(17), p: O(S, [0.06, 1.22, 3.35]), l: O(S, [0.06, 1.0, -0.1]), f: 50, ap: 10, fd: 3.35 },
    // S18 "still sealed. Had nobody read it?": the seal huge in front; rack to the planner's worried face on "Had"
    { t: c(18), p: add(P_LETTER, [0.04, 0.12, 0.28]), l: add(P_LETTER, [0.0, 0.02, 0.0]), f: 44, cut: true, ap: 15, fd: 0.3, near: 0.01 },
    { t: T.had - 0.1, p: add(P_LETTER, [0.04, 0.13, 0.27]), l: add(P_LETTER, [-0.02, 0.18, -0.6]), f: 44, ap: 15, fd: 0.3, near: 0.01 },
    { t: T.had + 0.3, p: add(P_LETTER, [0.1, 0.48, 1.05]), l: add(P_LETTER, [-0.2, 0.58, -0.78]), f: 44, ap: 11, fd: 1.85, near: 0.01 },
    { t: end(18), p: add(P_LETTER, [0.1, 0.48, 0.98]), l: add(P_LETTER, [-0.2, 0.6, -0.78]), f: 42, ap: 11, fd: 1.8, near: 0.01 },
    // S19 "Then the British checked the letters.": the magnifying glass slides over the flap under a bright lamp
    { t: c(19), p: add(P_LETTER, [0.02, 0.48, 0.2]), l: add(P_LETTER, [-0.01, 0.0, 0.0]), f: 40, cut: true, ap: 15, fd: 0.5, near: 0.01 },
    { t: end(19), p: add(P_LETTER, [0.01, 0.42, 0.16]), l: add(P_LETTER, [0.0, 0.0, -0.01]), f: 38, ap: 16, fd: 0.44, near: 0.01 },
    // S20 "They had been opened, read, and carefully sealed again.": the dark room; steam, a flash, the flap pressed shut
    { t: c(20), p: O(DK, [0.35, 1.32, 1.5]), l: O(DK, [-0.05, 1.08, -0.7]), f: 46, cut: true, ap: 10, fd: 2.35 },
    { t: end(20), p: O(DK, [0.18, 1.28, 1.0]), l: O(DK, [-0.05, 1.08, -0.7]), f: 44, ap: 11, fd: 1.85 },
    // S21 "Hitler fell for it. He sent tanks and troops": low across the German map; the pins slam into Greece, then Sardinia
    { t: c(21), p: O(R, [0.55, 1.12, 1.15]), l: O(R, [0.3, 1.1, -1.2]), f: 46, cut: true, ap: 11, fd: 2.4 },
    { t: T.tanks - 0.15, p: O(R, [0.58, 1.08, 1.0]), l: O(R, [0.38, 1.02, -0.9]), f: 46, ap: 11, fd: 1.15 },
    { t: end(21), p: O(R, [0.2, 1.08, 0.95]), l: O(R, [-0.05, 1.0, -0.8]), f: 46, ap: 11, fd: 1.25 },
    // S22 "to Greece and Sardinia.": low by the signpost on a dusty mountain road; the tanks grind past
    { t: c(22), p: O(GR, [3.4, 0.7, 6.4]), l: O(GR, [-3.5, 1.6, -0.5]), f: 48, cut: true, ap: 8, fd: 7.5 },
    { t: end(22), p: O(GR, [3.0, 0.75, 6.0]), l: O(GR, [-1.0, 1.6, -0.5]), f: 48, ap: 8, fd: 6.6 },
    // S23 "A message reached Churchill: the fish had swallowed the bait.": down on the telegram, the cigar smoking beside it
    { t: c(23), p: O(D, [0.18, 1.18, 0.42]), l: O(D, [0.02, DESK_Y, 0.0]), f: 42, cut: true, ap: 14, fd: 0.62, r: 0.05 },
    { t: end(23), p: O(D, [0.06, 1.08, 0.24]), l: O(D, [0.0, DESK_Y, -0.01]), f: 40, ap: 15, fd: 0.42, r: 0.02 },
    // S24 "In July, the Allies landed in Sicily and took the island in thirty-eight days.": sunrise; low at the water's edge,
    // the ramps drop, the soldiers wade ashore toward us
    { t: c(24), p: O(SI, [3.9, 1.0, 4.8]), l: O(SI, [3.9, 1.1, -6.0]), f: 50, cut: true, ap: 5, fd: 9 },
    { t: end(24), p: O(SI, [3.6, 1.5, 6.2]), l: O(SI, [3.9, 0.7, -6.0]), f: 52, ap: 5, fd: 9.5 },
    // S25 "He was buried in Spain under a name that wasn't his.": the grave with its flowers, the headstone soft
    { t: c(25), p: O(GV, [0.9, 0.85, 1.3]), l: O(GV, [0.0, 0.55, -2.4]), f: 44, cut: true, ap: 12, fd: 2.5 },
    { t: end(25), p: O(GV, [0.55, 0.8, 0.7]), l: O(GV, [0.0, 0.55, -2.4]), f: 42, ap: 13, fd: 2.0 },
    // S26 "Nobody noticed him alive. Dead, he fooled Hitler.": crane up from the grave over the white wall to the sea at sunrise
    { t: c(26), p: O(GV, [0.45, 0.85, 0.5]), l: O(GV, [0.0, 0.6, -2.4]), f: 42, cut: true, ap: 13, fd: 1.9 },
    { t: T.dead2, p: O(GV, [0.2, 3.6, -1.0]), l: O(GV, [0.0, 0.5, -30]), f: 46, ap: 8, fd: 20 },
    { t: DURATION, p: O(GV, [0.0, 5.4, -3.4]), l: O(GV, [0.0, -6.0, -80]), f: 48, ap: 6, fd: 60 },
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
const JOLTS: [number, number][] = [[T.CORPSE, 0.008], [T.name, 0.006], [T.chained + 0.1, 0.005], [T.tanks + 0.05, 0.012], [T.troops + 0.05, 0.01], [T.landed + 0.1, 0.01]];
export const camAt = (t: number) => {
  const ks = shotOf(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  let r = gg((k) => k.r ?? 0);
  for (const [tj, a] of JOLTS) { if (CUTW.has(tj)) continue; const u = (t - tj - 0.1) * BASE_FPS; if (u >= 0 && u < 4) { const k = a * (1 - u / 4); l[0] += k * Math.sin(u * 2.7); l[1] += k * Math.cos(u * 3.1); r += k * 0.4 * Math.sin(u * 2.1); } }
  // the open sea: the lens rides the swell a little (S1, S14, S16)
  const n = shotNo(t);
  if (n === 1 || n === 14 || n === 16) { const amp = n === 14 ? 0.1 : 0.07; const b = swell(p[0], p[2], t, amp) * 0.55; p[1] += b; l[1] += b * 0.6; r += 0.012 * Math.sin(t * 0.9 + n); }
  // the tanks shake the ground (S22)
  if (n === 22) { const k = 0.004; l[0] += k * Math.sin(t * 53); l[1] += k * Math.cos(t * 41); }
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r, ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.04 };
};
