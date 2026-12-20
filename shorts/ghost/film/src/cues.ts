// THE CONTRACT: timing, layout, palettes and the camera. Every other file reads its numbers from here.
// "The Ghost Army" (the 23rd Headquarters Special Troops, France and the Rhine, 1944-45). Type A, about 65.5 s, 29 shots, six sets:
//   field    Normandy bocage pasture: the decoy park (rubber Shermans under nets), the camp, the compressor, the speaker
//            half-track, a real tank; the sunken lane with the field gate where the farmers stop             origin x = 0
//   tent     the unit's big workshop tent: easels, a decoy canvas, a drafting board, the sound recorder, the sewing
//            table, the radio desk, the map table                                                              origin x = 200
//   bunker   a German concrete bunker: the listening post                                                        origin x = 300
//   cafe     a French town square: the café terrace                                                            origin x = 400
//   rhine    the Rhine in March 1945: the west bank with the decoys and the sound trucks, the river, the ruined
//            bridge, the far bank with the guns; the pontoon bridge upstream                                   origin x = 600
//   archive  a records archive: shelves of boxes                                                               origin x = 900
// On the field, -z is north (toward the front), the lane runs north-south at x = -50 beyond the west hedge.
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
export type SetId = 'field' | 'tent' | 'bunker' | 'cafe' | 'rhine' | 'archive';
export type PalId = 'dawn' | 'day' | 'morning' | 'night' | 'first' | 'tent' | 'map' | 'radio' | 'bunker' | 'cafe' | 'rnight' | 'rdawn' | 'archive';
export const SHOTS: [number, SetId, PalId, string][] = [
  [0, 'field', 'dawn', 'S1 misty field of tanks; the artist walks by with a whole tank on his head'],
  [8, 'field', 'day', 'S2 a rubber tank swells off the compressor; whip to the speaker horn'],
  [10, 'tent', 'tent', 'S3 into the workshop tent: easels; the artist turns with his brush'],
  [16, 'field', 'day', 'S4 low on two real tankers laughing'],
  [21, 'field', 'day', 'S5 the sergeant squeezes a limp rubber gun barrel'],
  [27, 'field', 'morning', 'S6 crane over the camp from the unit sign'],
  [36, 'tent', 'tent', 'S7 dolly past the painter, the designer, the sound man'],
  [40, 'tent', 'map', 'S8 top-down: unit flags planted on empty fields'],
  [50, 'field', 'day', 'S9 macro: the rubber tank swells; the artist slaps it, it wobbles'],
  [58, 'field', 'night', 'S10 the speaker half-track at night; pull back to the dark country'],
  [70, 'tent', 'radio', 'S11 the radio man taps the key'],
  [76, 'bunker', 'bunker', 'S12 the German listener writes it down'],
  [80, 'tent', 'tent', 'S13 macro: a needle sews a fake patch'],
  [86, 'cafe', 'cafe', 'S14 café terrace: two ghosts talk loudly; the spy lowers his paper'],
  [97, 'field', 'morning', 'S15 two farmers cycle down the lane'],
  [106, 'field', 'morning', 'S16 farmers POV over the gate: four soldiers carry a Sherman overhead'],
  [116, 'field', 'morning', 'S17 the artist under the tank shrugs'],
  [120, 'field', 'morning', 'S18 over the farmers: the artist waves; a bike tips over'],
  [124, 'field', 'night', 'S19 night: rubber tanks rise one after another'],
  [133, 'field', 'first', 'S20 first light: the artist rolls up a tank, tosses it in the truck'],
  [142, 'field', 'night', 'S21 gun flashes on the horizon beyond the decoys'],
  [151, 'rhine', 'rnight', 'S22 aerial down the dark Rhine to the ruined bridge'],
  [162, 'rhine', 'rnight', 'S23 crane up over rows of rubber vehicles'],
  [169, 'rhine', 'rnight', 'S24 the speaker trucks roar; flash pots pop'],
  [178, 'rhine', 'rnight', 'S25 across the river: the officer points, guns fire, shells land on the decoys'],
  [184, 'rhine', 'rdawn', 'S26 the pontoon bridge at dawn: the real army crosses'],
  [197, 'rhine', 'rdawn', 'S27 the ghosts on the bank at sunrise; the artist sketches'],
  [209, 'archive', 'archive', 'S28 a box stamped SECRET slides onto a shelf'],
  [218, 'field', 'dawn', 'S29 the empty field: grass pressed flat in tank shapes; pull back'],
];
const SHOT_WORDS = SHOTS.map((x) => x[0]);
let CUTS_: number[] | null = null;
export const CUTS = () => (CUTS_ ??= SHOT_WORDS.map((i) => (i === 0 ? 0 : cutAt(s(i) - 0.08))));
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const setOf = (t: number): SetId => SHOTS[shotNo(t) - 1][1];
export const palIdOf = (t: number): PalId => SHOTS[shotNo(t) - 1][2];

export const T = {
  in1944: s(0), america: s(2), fooled: s(3), german: s(5), balloons: s(8), speakers: s(9), art: s(14), students: s(15),
  real: s(16), laughed: s(18), artists: s(21), fighting: s(22), war: s(24), BALLOONS: s(26),
  you: s(27), secret: s(30), eleven: s(33), men: s(35), painters: s(36), designers: s(37), sound: s(38), engineers: s(39),
  job: s(41), army: s(46), didnt: s(48), exist: s(49), tanks: s(51), rubber: s(53), pumped: s(54), air: s(57),
  engines: s(59), recordings: s(61), blasting: s(62), speakers2: s(64), hear: s(67), miles: s(69),
  orders: s(71), fake: s(73), radio: s(74), messages: s(75), sent: s(76), german2: s(78), ears: s(79),
  they: s(80), sewed: s(82), patches: s(85), sat: s(87), french: s(89), cafes: s(90), chatting: s(91), loudly: s(92), wrong: s(95), battle: s(96),
  but: s(97), morning: s(99), story: s(101), two: s(103), farmers: s(105), saw: s(106), four: s(107), lift: s(109), tank: s(112), over: s(113), heads: s(115),
  soldier: s(117), shrugged: s(119), americans: s(120), strong: s(123),
  night: s(124), set: s(128), fakeArmy: s(131), folded: s(134), up: s(136), drove: s(138), away: s(139), sunrise: s(141),
  more: s(142), twenty: s(144), times: s(145), front: s(150),
  then: s(151), march: s(153), y1945: s(154), biggest: s(157), rhine: s(161),
  ghosts: s(163), inflated: s(164), six: s(165), vehicles: s(167), played: s(169), roar: s(171), artillery: s(173), wrongPlace: s(176),
  germans: s(179), aimed: s(180), everything: s(181), few: s(185), real2: s(189), crossed: s(191), river: s(193), little: s(195),
  historians: s(197), saved: s(201), fifteen: s(203), thirty: s(205), thousand: s(206), lives: s(208),
  then2: s(209), stayed: s(213), secret2: s(214), fifty: s(216), years: s(217), ghost: s(219), good: s(223), history: s(225), see: s(227), them: s(228), end: e(228),
};

// ---------- the places ----------
export const FIELD: V3 = [0, 0, 0], TENT: V3 = [200, 0, 0], BUNKER: V3 = [300, 0, 0], CAFE: V3 = [400, 0, 0], RHINE: V3 = [600, 0, 0], ARCHIVE: V3 = [900, 0, 0];
// the field: the hedges (bocage) bound it at x -44 and +46 and z -58; the lane runs at x -50; the gate is in the west hedge
export const HEDGE = { w: -44, e: 46, n: -58, s: 54 };
export const LANE_X = -50.5;
export const GATE: V3 = [-44, 0, -14];
// the decoy park: [x, z, yaw, net]
export const DECOYS: [number, number, number, boolean][] = [
  [-24, -20, 1.45, false], [-12, -21, 1.62, false], [0, -19, 1.5, true], [12, -21, 1.58, false], [24, -20, 1.52, true],
  [-30, -34, 1.55, true], [-18, -33, 1.48, false], [-6, -35, 1.6, true], [6, -33, 1.5, false], [18, -35, 1.55, true], [30, -33, 1.62, false],
  [-24, -47, 1.5, true], [-10, -48, 1.56, true], [4, -47, 1.48, true], [18, -48, 1.6, true], [32, -47, 1.52, true],
];
export const INF: V3 = [12, 0, -6];          // the decoy being pumped up (S2, S9), nose toward +x
export const COMP: V3 = [7.6, 0, -3.2];      // the compressor trailer
export const SPK: V3 = [22, 0, -10];         // the speaker half-track (S2 by day, S10 at night)
export const SPK_YAW = 2.4, SPK_HORN = 1.2;
export const REAL: V3 = [-12, 0, 6];         // a real Sherman of a tank battalion (S4)
export const REAL_YAW = -0.5;
export const DEC5: V3 = [-5.0, 0, 9.6];      // the half-pumped decoy whose gun the sergeant squeezes (S5), facing -x
export const SARGE_AT: V3 = [-8.3, 0, 9.3];
export const CARRY_Z = 2.2;                  // S1: the artist's path across the field (x -4.8 to -1.6)
export const carryX = (t: number) => -4.8 + 1.32 * t;
export const SIGN: V3 = [3, 0, 15.5];        // the camp sign, facing the field (-z)
export const LIFT: V3 = [-35, 0, -14];        // S16-S18: the four carry a decoy across the field, along -z
export const liftZ = (t: number) => (t < cutOf(16) ? -11 : t < cutOf(17) ? lerp(-10.6, -13.6, prog(t, cutOf(16), cutOf(17))) : -13.6);
export const ROLL: V3 = [6, 0, 6];           // S20: the deflated skin being rolled up (its nose at +x)
export const TRUCK20: V3 = [-1.2, 0, 4.6];   // S20: the truck it is tossed into (facing -x, tail toward +x)
// the tent: 6 m wide (x 197-203), 14 m long (z -7 to +7), the entrance at +z; the stations
export const EASEL: V3 = [200.7, 0, 2.6];     // the artist at his easel (S3)
export const DCANVAS: V3 = [201.7, 0, 0.6];   // the decoy canvas being painted (S7)
export const DRAFT: V3 = [201.7, 0, -1.9];    // the designer's drafting board (S7)
export const RECORDER: V3 = [201.7, 0, -4.3]; // the sound man's wire recorder (S7)
export const SEW: V3 = [198.3, 0, -1.4];      // the sewing table (S13)
export const RADIOD: V3 = [198.3, 0, -4.4];   // the radio desk (S11)
export const MAPT: V3 = [200, 0, -5.6];       // the map table (S8), top 0.92
// the bunker, the café, the archive
export const LISTEN: V3 = [300, 0, -1.4];
export const CAFE_T: V3 = [400, 0, -1.0];     // the ghosts' table on the terrace
export const SPY_T: V3 = [401.9, 0, -2.9];    // the spy's table behind
export const SHELF: V3 = [900, 0, -1.2];
// the Rhine: the west bank top at x 640, the water x 644-796 (y -1.2), the far bank from x 800; the ruined bridge downstream
export const BANK_W = 640, BANK_E = 800, WATER_Y = -1.2;
export const RBRIDGE_Z = -150, PONT_Z = 300, PONT_WALK = 298.92;
// the treadway deck height across the pontoon bridge (a ramp off each bank)
export const DECK_Y = -0.42;
export const bridgeY = (x: number) => (x < BANK_W ? 0 : x < BANK_W + 6 ? lerp(0, DECK_Y, (x - BANK_W) / 6) : x < BANK_E - 6 ? DECK_Y : x < BANK_E ? lerp(DECK_Y, 0.4, (x - (BANK_E - 6)) / 6) : 0.4);
export const RDECOYS: [number, number, number][] = (() => { const L: [number, number, number][] = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) L.push([607 + r * 8 + (k % 2) * 1.5, -30 + k * 10 + r * 2.5, Math.PI * 1.0 + (rnd(r * 9 + k) - 0.5) * 0.3]); return L; })();
export const RSPK: V3[] = [[637, 0, -18], [637, 0, 18]];   // the sound half-tracks, along the bank top, horns turned across the river
export const OFFI: V3 = [812.6, 0, 6.55];
export const GUNS: V3[] = [[803.2, 0.35, 5.5], [809.0, 0, 4.3]];

// ---------- palettes ----------
export type Pal = { hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; level: number; exp: number; bloom: number; fog: string; fogNear: number; fogFar: number; bg: string; sun: V3; sunCol: string; sunI: number };
const PALS: Record<PalId, Pal> = {
  // dawn in the bocage: a low gold sun ahead through the mist, long shadows toward the lens, blue-violet shade
  dawn: { hemiTop: '#6A80D8', hemiBot: '#6A5A60', hemi: 0.55, amb: '#FFD8B0', ambI: 0.12, level: 1.0, exp: 1.08, bloom: 0.45, fog: '#D8C0B8', fogNear: 10, fogFar: 150, bg: '#C8B8C8', sun: [-0.42, 0.2, -0.88], sunCol: '#FFC890', sunI: 3.0 },
  // mid-morning: a clear sun from the side, a deep blue sky with fair-weather cumulus
  day: { hemiTop: '#5A80E0', hemiBot: '#5A6A3A', hemi: 0.6, amb: '#FFF0D8', ambI: 0.1, level: 1.0, exp: 1.05, bloom: 0.38, fog: '#B8C8E0', fogNear: 40, fogFar: 320, bg: '#8AB0E8', sun: [0.62, 0.58, 0.28], sunCol: '#FFF0D8', sunI: 3.2 },
  morning: { hemiTop: '#5A82E0', hemiBot: '#5E6A40', hemi: 0.6, amb: '#FFE8D0', ambI: 0.1, level: 1.0, exp: 1.05, bloom: 0.4, fog: '#C8D0E0', fogNear: 30, fogFar: 260, bg: '#94B4E8', sun: [0.55, 0.42, -0.48], sunCol: '#FFE4C0', sunI: 3.1 },
  // night: the moon, cold and high; red work lamps and the half-track's valve glow are the warm lights
  night: { hemiTop: '#2A3890', hemiBot: '#141428', hemi: 0.4, amb: '#8A98FF', ambI: 0.06, level: 1.4, exp: 1.25, bloom: 0.5, fog: '#101634', fogNear: 20, fogFar: 160, bg: '#0A0E26', sun: [-0.3, 0.6, -0.6], sunCol: '#9AACFF', sunI: 0.75 },
  // first light: the sky pinking in the east, everything blue and grey
  first: { hemiTop: '#6A70C8', hemiBot: '#3A3848', hemi: 0.55, amb: '#C8B8E0', ambI: 0.1, level: 1.15, exp: 1.15, bloom: 0.42, fog: '#8A84A8', fogNear: 15, fogFar: 140, bg: '#7A78A8', sun: [0.72, 0.12, -0.6], sunCol: '#FFB8A0', sunI: 1.6 },
  // the workshop tent: hurricane lanterns and daylight through the canvas
  tent: { hemiTop: '#6A64C8', hemiBot: '#4A3A30', hemi: 0.45, amb: '#FFD8A8', ambI: 0.1, level: 1.35, exp: 1.25, bloom: 0.45, fog: '#2A2430', fogNear: 8, fogFar: 30, bg: '#1A1620', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  map: { hemiTop: '#5A58C0', hemiBot: '#3A2E28', hemi: 0.4, amb: '#FFD8A8', ambI: 0.08, level: 1.4, exp: 1.25, bloom: 0.45, fog: '#2A2430', fogNear: 8, fogFar: 30, bg: '#1A1620', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  radio: { hemiTop: '#4A50B8', hemiBot: '#2A2228', hemi: 0.36, amb: '#FFC890', ambI: 0.07, level: 1.5, exp: 1.3, bloom: 0.5, fog: '#1A1620', fogNear: 6, fogFar: 25, bg: '#120E16', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  // the bunker: one caged bulb on concrete, a cold slit of night
  bunker: { hemiTop: '#3A48A8', hemiBot: '#22202A', hemi: 0.38, amb: '#A8B0FF', ambI: 0.07, level: 1.45, exp: 1.28, bloom: 0.45, fog: '#141420', fogNear: 6, fogFar: 22, bg: '#0C0C16', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  // the café: a warm afternoon, the sun low across the square, the café's lamp lit inside
  cafe: { hemiTop: '#6A88E0', hemiBot: '#7A6A58', hemi: 0.58, amb: '#FFE0C0', ambI: 0.12, level: 1.0, exp: 1.08, bloom: 0.4, fog: '#D8C8C0', fogNear: 20, fogFar: 140, bg: '#A8C0E8', sun: [0.6, 0.34, 0.5], sunCol: '#FFD8A8', sunI: 3.0 },
  // the Rhine at night: moonlight on the water, work lights, the flashes
  rnight: { hemiTop: '#2A3890', hemiBot: '#141428', hemi: 0.4, amb: '#8A98FF', ambI: 0.06, level: 1.4, exp: 1.25, bloom: 0.52, fog: '#141A3A', fogNear: 30, fogFar: 420, bg: '#0A0E26', sun: [0.45, 0.5, -0.7], sunCol: '#A0B0FF', sunI: 0.8 },
  // the Rhine at dawn: the sun coming up over the east bank, gold mist on the water
  rdawn: { hemiTop: '#6A7CD8', hemiBot: '#6A5A60', hemi: 0.55, amb: '#FFD0A8', ambI: 0.12, level: 1.0, exp: 1.0, bloom: 0.34, fog: '#E0C0B0', fogNear: 30, fogFar: 380, bg: '#D8B8B8', sun: [0.86, 0.17, 0.12], sunCol: '#FFC080', sunI: 3.0 },
  // the archive: a green-shaded lamp over the shelves
  archive: { hemiTop: '#4A50C0', hemiBot: '#2A2428', hemi: 0.4, amb: '#FFD8A8', ambI: 0.08, level: 1.45, exp: 1.28, bloom: 0.45, fog: '#1A1620', fogNear: 6, fogFar: 22, bg: '#100E16', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
};
export const palette = (t: number): Pal => PALS[palIdOf(t)];

// ---------- camera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const O3 = (o: V3, p: V3): V3 => add(o, p);
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const Tn = TENT, B = BUNKER, C = CAFE, A = ARCHIVE;
  return [
    // S1 "In 1944, America fooled the German army with": low in the dewy grass; the misty field of tanks, push in on the artist
    // walking past with a whole rubber tank balanced on his helmet
    // (from 10 m on a longer lens, so the tank's belly reads as sitting on his helmet, not floating over him)
    { t: c(1), p: [-9.6, 0.75, 13.6], l: [-4.2, 2.25, 2.2], f: 40, cut: true, ap: 8, fd: 12.6 },
    { t: end(1), p: [-6.2, 1.05, 11.2], l: [-1.9, 2.3, 2.2], f: 35, ap: 9, fd: 9.9 },
    // S2 "balloons, loudspeakers": the decoy swelling by the compressor; a whip on "loudspeakers" to the horn on the half-track
    { t: c(2), p: [8.6, 1.15, -0.6], l: [12.2, 1.05, -5.6], f: 56, cut: true, ap: 10, fd: 5.0 },
    { t: T.speakers - 0.14, p: [8.9, 1.2, -1.0], l: [12.4, 1.15, -5.8], f: 56, ap: 10, fd: 5.0 },
    { t: T.speakers + 0.26, p: [9.8, 1.55, -1.9], l: [22.5, 2.8, -8.6], f: 54, ap: 9, fd: 14.0 },
    { t: end(2), p: [10.2, 1.6, -2.3], l: [22.5, 2.85, -8.6], f: 50, ap: 9, fd: 13.6 },
    // S3 "and a bunch of art students": in through the tent flaps to the easels; the artist turns with his brush
    // (to the right of the front upright, through the open flaps, so the pole never crosses the lens)
    { t: c(3), p: O3(Tn, [0.55, 1.55, 9.8]), l: O3(Tn, [0.65, 1.35, 2.2]), f: 58, cut: true, ap: 8, fd: 7.4 },
    { t: end(3), p: O3(Tn, [0.62, 1.48, 5.0]), l: O3(Tn, [0.68, 1.35, 2.5]), f: 54, ap: 12, fd: 2.6 },
    // S4 "Real soldiers laughed at them": low under a real Sherman: the sergeant in the hatch, the second tanker at the track
    { t: c(4), p: [-7.4, 0.42, 12.9], l: [-11.2, 2.2, 6.6], f: 58, cut: true, ap: 8, fd: 7.6 },
    { t: end(4), p: [-7.9, 0.5, 12.1], l: [-11.4, 2.3, 6.4], f: 56, ap: 9, fd: 6.6 },
    // S5 "Artists? Fighting a war with BALLOONS?": on the sergeant holding the limp gun of a half-pumped decoy
    { t: c(5), p: [-10.36, 1.45, 13.12], l: [-8.06, 1.2, 9.48], f: 54, cut: true, ap: 10, fd: 4.3 },
    { t: T.BALLOONS - 0.1, p: [-10.25, 1.44, 12.95], l: [-8.0, 1.15, 9.48], f: 53, ap: 10, fd: 4.1 },
    { t: end(5), p: [-10.14, 1.42, 12.78], l: [-7.98, 1.12, 9.5], f: 52, ap: 11, fd: 3.9 },
    // S6 "You see, this secret unit was eleven hundred men": from the unit sign, crane up over the camp
    { t: c(6), p: [4.6, 1.45, 10.4], l: [3.0, 1.9, 16.5], f: 58, cut: true, ap: 9, fd: 5.3 },
    { t: end(6), p: [8.8, 13.5, 6.4], l: [1.0, 0.0, 33], f: 60, ap: 5, fd: 28 },
    // S7 "painters, designers, sound engineers": a lateral dolly down the tent past the three stations
    // (a hold on each station, a fast slide to the next on its word, so nobody is cut by the frame edge mid-move)
    { t: c(7), p: O3(Tn, [-1.0, 1.4, 1.75]), l: O3(Tn, [1.7, 1.25, 0.6]), f: 56, cut: true, ap: 10, fd: 2.9 },
    { t: T.designers - 0.24, p: O3(Tn, [-0.95, 1.4, 1.55]), l: O3(Tn, [1.7, 1.25, 0.5]), f: 55, ap: 10, fd: 2.8 },
    { t: T.designers + 0.06, p: O3(Tn, [-0.9, 1.4, -0.8]), l: O3(Tn, [1.7, 1.3, -1.9]), f: 56, ap: 10, fd: 2.9 },
    { t: T.sound - 0.22, p: O3(Tn, [-0.88, 1.4, -0.98]), l: O3(Tn, [1.7, 1.3, -2.0]), f: 55, ap: 10, fd: 2.8 },
    { t: T.sound + 0.08, p: O3(Tn, [-0.8, 1.4, -3.25]), l: O3(Tn, [1.7, 1.3, -4.3]), f: 56, ap: 10, fd: 2.8 },
    { t: end(7), p: O3(Tn, [-0.78, 1.42, -3.45]), l: O3(Tn, [1.7, 1.3, -4.35]), f: 53, ap: 10, fd: 2.6 },
    // S8 "Their job was to be an army that didn't exist": straight down on the map table; the flags go in
    { t: c(8), p: O3(Tn, [0.05, 2.5, -5.3]), l: O3(Tn, [0.0, 0.92, -5.62]), f: 52, cut: true, ap: 10, fd: 1.58, r: 0.05 },
    { t: end(8), p: O3(Tn, [0.03, 2.1, -5.4]), l: O3(Tn, [0.0, 0.92, -5.62]), f: 50, ap: 12, fd: 1.2, r: 0.1 },
    // S9 "Their tanks were rubber, pumped up with air": low beside the swelling decoy; the artist slaps it on "air"
    { t: c(9), p: [9.0, 0.62, -0.7], l: [10.3, 1.25, -5.6], f: 52, cut: true, ap: 12, fd: 4.0 },
    { t: end(9), p: [9.1, 0.85, -1.9], l: [10.25, 1.3, -5.4], f: 50, ap: 13, fd: 3.0 },
    // S10 "Their engines were recordings, blasting from speakers you could hear for miles": at night, from the horn's mouth,
    // pull back and up until the half-track is a speck in the dark country
    { t: c(10), p: [19.0, 2.9, -7.0], l: [22.5, 2.85, -8.6], f: 54, cut: true, ap: 9, fd: 3.8 },
    { t: T.blasting + 0.3, p: [15.2, 3.6, -3.4], l: [22.4, 2.2, -9.6], f: 56, ap: 8, fd: 9.2 },
    { t: end(10), p: [2.0, 12.0, 14.0], l: [20.5, 1.0, -14], f: 60, ap: 5, fd: 34 },
    // S11 "Their orders were fake radio messages": close on the radio man at the key, the dial glowing
    { t: c(11), p: O3(Tn, [-0.35, 1.42, -2.55]), l: O3(Tn, [-2.0, 0.95, -4.5]), f: 52, cut: true, ap: 11, fd: 2.6 },
    { t: end(11), p: O3(Tn, [-0.55, 1.36, -2.85]), l: O3(Tn, [-2.0, 0.95, -4.5]), f: 50, ap: 12, fd: 2.2 },
    // S12 "sent for German ears": the listener in the bunker presses his headphones, writes it down
    { t: c(12), p: O3(B, [0.7, 1.35, 1.0]), l: O3(B, [0.0, 1.05, -1.45]), f: 54, cut: true, ap: 11, fd: 2.6 },
    { t: end(12), p: O3(B, [0.45, 1.3, 0.4]), l: O3(B, [0.0, 1.08, -1.45]), f: 52, ap: 12, fd: 2.0 },
    // S13 "They even sewed on fake patches": macro on the needle going through the patch on a sleeve
    // (over the middle of the table, clear of its near legs)
    { t: c(13), p: O3(Tn, [-1.5, 1.2, -1.02]), l: O3(Tn, [-1.69, 0.88, -1.4]), f: 46, cut: true, ap: 16, fd: 0.55, near: 0.01 },
    { t: end(13), p: O3(Tn, [-1.55, 1.12, -1.1]), l: O3(Tn, [-1.69, 0.88, -1.4]), f: 44, ap: 18, fd: 0.44, near: 0.01 },
    // S14 "and sat in French cafés, chatting loudly about the wrong battle": the terrace; push past the two to the spy
    { t: c(14), p: O3(C, [-1.25, 1.3, 2.9]), l: O3(C, [0.3, 1.0, -1.6]), f: 56, cut: true, ap: 9, fd: 4.4 },
    { t: T.loudly + 0.3, p: O3(C, [-1.15, 1.3, 2.55]), l: O3(C, [0.25, 1.0, -1.7]), f: 55, ap: 9, fd: 4.1 },
    { t: T.wrong - 0.05, p: O3(C, [-0.5, 1.3, 1.6]), l: O3(C, [1.3, 1.1, -2.4]), f: 52, ap: 11, fd: 4.3 },
    { t: end(14), p: O3(C, [-0.3, 1.32, 1.2]), l: O3(C, [1.6, 1.15, -2.6]), f: 50, ap: 12, fd: 4.4 },
    // S15 "But one morning, the story goes, two French farmers": in the sunken lane, the farmers cycle toward us
    { t: c(15), p: [LANE_X + 0.6, 1.25, -5.0], l: [LANE_X, 1.15, 8], f: 56, cut: true, ap: 9, fd: 10 },
    { t: end(15), p: [LANE_X + 0.5, 1.3, -6.0], l: [LANE_X, 1.15, 4], f: 54, ap: 10, fd: 7 },
    // S16 "saw four Americans lift a thirty-ton tank over their heads": the farmers' eyes, over the gate into the field
    // (the lens level with the hull's bottom edge, so it reads as resting on the helmets, not hovering over them)
    { t: c(16), p: [-46.7, 2.12, -12.9], l: [-35.5, 2.05, -10.7], f: 50, cut: true, ap: 9, fd: 11.4 },
    { t: end(16), p: [-46.3, 2.14, -13.9], l: [-35.2, 2.1, -13.5], f: 48, ap: 10, fd: 11 },
    // S17 "A soldier just shrugged": low and close on the artist under the front of the tank
    { t: c(17), p: [-38.9, 1.85, -8.8], l: [-36.3, 1.75, -12.2], f: 45, cut: true, ap: 11, fd: 4.2 },
    { t: end(17), p: [-38.6, 1.88, -9.2], l: [-36.3, 1.75, -12.2], f: 43, ap: 12, fd: 3.8 },
    // S18 "Americans are very strong.": over the farmers' shoulders at the gate; the artist waves; a bike goes over
    { t: c(18), p: [-48.9, 2.12, -15.9], l: [-36.0, 1.75, -12.6], f: 50, cut: true, ap: 9, fd: 12.6 },
    { t: end(18), p: [-48.6, 2.12, -15.6], l: [-36.0, 1.7, -12.8], f: 48, ap: 10, fd: 12.4 },
    // S19 "Night after night, they set up a fake army": a slow crane over the decoy park; the tanks rise one after another
    { t: c(19), p: [-12, 4.2, 4.5], l: [4, 1.0, -30], f: 60, cut: true, ap: 6, fd: 24 },
    { t: end(19), p: [-10, 6.4, 1.5], l: [6, 0.8, -32], f: 60, ap: 6, fd: 26 },
    // S20 "then folded it up and drove away before sunrise": the artist rolls the skin up and tosses it in the truck; it drives off
    { t: c(20), p: [10.8, 1.35, 11.4], l: [4.6, 0.7, 5.4], f: 56, cut: true, ap: 9, fd: 8.5 },
    { t: T.drove, p: [10.0, 1.5, 10.6], l: [2.8, 0.9, 5.0], f: 56, ap: 9, fd: 8.5 },
    { t: end(20), p: [9.6, 1.7, 10.2], l: [0.0, 1.0, 4.6], f: 58, ap: 8, fd: 10 },
    // S21 "More than twenty times, often right at the front": over the decoys at night toward the flashing horizon
    { t: c(21), p: [1.5, 2.6, 12.5], l: [-2, 3.2, -100], f: 56, cut: true, ap: 6, fd: 30 },
    { t: end(21), p: [0.5, 4.0, 9.0], l: [-2, 3.0, -100], f: 54, ap: 6, fd: 32 },
    // S22 "Then, in March 1945, came the biggest job: the river Rhine": high over the black river, push down it to the ruined bridge
    // (angled across the river, so the moonlit water, the broken bridge and the burning town on the far bank share the frame)
    { t: c(22), p: [606, 44, 96], l: [748, 0, -120], f: 56, cut: true, ap: 4, fd: 180 },
    { t: end(22), p: [628, 21, 4], l: [760, 0, -150], f: 54, ap: 4, fd: 170 },
    // S23 "The ghosts inflated six hundred vehicles": crane up from one decoy to the rows and rows on the west bank
    { t: c(23), p: [628.4, 1.1, 9.8], l: [624.6, 1.9, 5.0], f: 56, cut: true, ap: 10, fd: 6.2 },
    { t: end(23), p: [650, 24, 30], l: [616, 0, -4], f: 60, ap: 5, fd: 50 },
    // S24 "and played the roar of artillery in the wrong place": the horns roar; flash pots fire along the bank
    { t: c(24), p: [642.2, 1.2, -8.6], l: [636.9, 2.6, -16.4], f: 56, cut: true, ap: 8, fd: 9.6 },
    { t: end(24), p: [641.6, 1.9, -6.6], l: [634.5, 2.2, -15], f: 58, ap: 7, fd: 11 },
    // S25 "The Germans aimed everything at them": behind the officer on the far bank; the guns fire across; the far bank erupts
    { t: c(25), p: [818.6, 1.75, 6.0], l: [700, 2.6, 2.0], f: 50, cut: true, ap: 8, fd: 6.2 },
    { t: end(25), p: [819.2, 1.85, 6.1], l: [640, 2.9, 0.2], f: 46, ap: 8, fd: 6.8 },
    // S26 "A few miles away, the real army crossed the river with little resistance": dawn, the pontoon bridge, tanks crossing
    { t: c(26), p: [636, 1.5, 284], l: [700, 0.2, 302], f: 54, cut: true, ap: 6, fd: 40 },
    { t: end(26), p: [638.5, 2.2, 289], l: [710, 0.0, 302], f: 50, ap: 6, fd: 50 },
    // S27 "Historians estimate the ghosts saved between fifteen and thirty thousand American lives": over the artist's shoulder,
    // sketching the crossing as the sun comes up; pull back to the tired ghosts on the bank
    { t: c(27), p: [631.7, 1.4, 288.7], l: [634.2, 1.2, 291.4], f: 52, cut: true, ap: 12, fd: 3.7 },
    { t: T.thousand - 0.3, p: [630.5, 1.65, 286.9], l: [636, 1.0, 294], f: 54, ap: 9, fd: 6 },
    { t: end(27), p: [629.3, 2.0, 285.0], l: [640, 0.9, 297], f: 56, ap: 7, fd: 9.5 },
    // S28 "Then the whole thing stayed secret for fifty years": the archive; the box slides onto the shelf
    { t: c(28), p: O3(A, [-0.35, 1.5, 2.9]), l: O3(A, [0.3, 1.15, -1.0]), f: 54, cut: true, ap: 10, fd: 3.6 },
    { t: end(28), p: O3(A, [-0.2, 1.45, 2.3]), l: O3(A, [0.28, 1.15, -1.0]), f: 52, ap: 12, fd: 3.1 },
    // S29 "The Ghost Army was so good, even history didn't see them": down in the grass at a pressed tank shape; pull back and
    // up over the empty field
    { t: c(29), p: [-1.6, 1.15, -12.4], l: [0.2, 0.0, -18.6], f: 56, cut: true, ap: 11, fd: 6.6, near: 0.02 },
    { t: T.good, p: [-2.4, 2.6, -8.0], l: [0.0, 0.0, -22], f: 58, ap: 8, fd: 14 },
    { t: DURATION, p: [-4.0, 9.5, 6.0], l: [0.0, 0.0, -26], f: 60, ap: 5, fd: 34 },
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
const JOLTS: [number, number][] = [[T.air, 0.01], [T.heads, 0.012], [T.rhine, 0.012], [T.roar, 0.015], [T.artillery, 0.015], [T.aimed, 0.022], [T.stayed + 0.25, 0.01]];
export const camAt = (t: number) => {
  const ks = shotOf(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  let r = gg((k) => k.r ?? 0);
  for (const [tj, a] of JOLTS) { if (CUTW.has(tj)) continue; const u = (t - tj - 0.1) * BASE_FPS; if (u >= 0 && u < 4) { const k = a * (1 - u / 4); l[0] += k * Math.sin(u * 2.7); l[1] += k * Math.cos(u * 3.1); r += k * 0.4 * Math.sin(u * 2.1); } }
  // the speakers shake the lens a little at night (S10, S24)
  const n = shotNo(t);
  if (n === 24) { const k = 0.004; l[0] += k * Math.sin(t * 61); l[1] += k * Math.cos(t * 47); }
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r, ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.04 };
};
