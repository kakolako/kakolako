// THE CONTRACT: timing, layout, palettes and the camera. Every other file reads its numbers from here.
// "The Sandwich Heist" (the Antwerp Diamond Centre heist, 15-16 February 2003). Type D, about 67.9 s, 29 shots, seven sets:
//   vault   the vault under the diamond centre: the round three-ton door, walls of safe-deposit boxes, the sensors, the corridor
//           and the stairs down                                                                                    origin x = 0
//   city    Antwerp's diamond district at night: Flemish gables, the diamond centre block, a parked car              origin x = 200
//   office  the office upstairs: desk, lamp, velvet tray, the window on the night street                        origin x = 400
//   lobby   the building lobby: the guard's desk, turnstiles                                                       origin x = 450
//   woods   the woods by the motorway: bare February trees, the road, the dumped bags                             origin x = 600
//   lab     the police lab: evidence table, board                                                                    origin x = 800
//   cell    a prison cell                                                                                             origin x = 850
// In the vault, +z runs out through the door to the corridor and the stairs. Cuts, faces and camera moves are tied to words.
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
export type SetId = 'vault' | 'city' | 'office' | 'lobby' | 'woods' | 'lab' | 'cell';
export type PalId = 'alarm' | 'vault' | 'dark' | 'police' | 'empty' | 'night' | 'office' | 'lobby' | 'wnight' | 'morning' | 'lab' | 'cell';
export const SHOTS: [number, SetId, PalId, string][] = [
  [0, 'vault', 'alarm', 'S1 fly through the open vault door to a box spilling diamonds'],
  [14, 'woods', 'morning', 'S2 macro: the half-eaten salami sandwich in wet leaves'],
  [20, 'city', 'night', 'S3 crane down the night street to the diamond centre'],
  [30, 'vault', 'vault', 'S4 down the stairs to the round steel door'],
  [36, 'office', 'office', 'S5 the man upstairs at his window'],
  [43, 'office', 'office', 'S6 the loupe and the diamond on velvet'],
  [49, 'lobby', 'lobby', 'S7 chatting with the guard'],
  [56, 'vault', 'vault', 'S8 macro: the pen camera in his pocket, rack to the boxes'],
  [68, 'vault', 'dark', 'S9 the crew down the dark stairs'],
  [77, 'vault', 'dark', 'S10 the heat sensor: hairspray'],
  [81, 'vault', 'dark', 'S11 the light sensor: black tape'],
  [86, 'vault', 'dark', 'S12 the camera: a plastic bag'],
  [90, 'vault', 'dark', 'S13 the crew before the door; it swings open'],
  [99, 'vault', 'vault', 'S14 crane over the ransacked vault'],
  [111, 'vault', 'police', 'S15 police tape and camera flashes'],
  [119, 'city', 'night', 'S16 the car boot stuffed with rubbish bags'],
  [131, 'woods', 'wnight', 'S17 the car pulls over; the bags fly into the trees'],
  [148, 'woods', 'wnight', 'S18 the bags split: tapes, envelopes, the sandwich'],
  [155, 'woods', 'morning', 'S19 the landowner and his dog on the path'],
  [168, 'woods', 'morning', 'S20 he finds the bags'],
  [176, 'woods', 'morning', 'S21 he calls the police'],
  [180, 'lab', 'lab', 'S22 detectives lay out receipts'],
  [186, 'lab', 'lab', 'S23 the sandwich in an evidence bag, a swab'],
  [194, 'office', 'office', 'S24 the man upstairs: his smile drops'],
  [200, 'lobby', 'lobby', 'S25 the arrest at the turnstile'],
  [213, 'cell', 'cell', 'S26 the cell door slides shut'],
  [217, 'vault', 'empty', 'S27 the empty vault, one diamond glints'],
  [224, 'vault', 'alarm', 'S28 pull back from the door through the sensors'],
  [230, 'woods', 'morning', 'S29 the landowner bins a crisp packet'],
];
const SHOT_WORDS = SHOTS.map((x) => x[0]);
let CUTS_: number[] | null = null;
export const CUTS = () => (CUTS_ ??= SHOT_WORDS.map((i) => (i === 0 ? 0 : cutAt(s(i) - 0.08))));
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const setOf = (t: number): SetId => SHOTS[shotNo(t) - 1][1];
export const palIdOf = (t: number): PalId => SHOTS[shotNo(t) - 1][2];

export const T = {
  thieves: s(0), diamonds: s(13), sandwich: s(19), antwerp: s(23), vault: s(32), untouchable: s(35),
  man: s(38), office: s(41), upstairs: s(42), posed: s(44), dealer: s(48), years: s(50), chatted: s(52), guards: s(55), secretly: s(57), filmed: s(58), pen: s(67),
  february: s(72), crew: s(74), down: s(76), heat: s(78), hairspray: s(80), light: s(82), black: s(84), cameras: s(87), plastic: s(88), door: s(93), studied: s(95), years2: s(98),
  monday: s(100), empty: s(110), police: s(111), century: s(118), problem: s(125), evidence: s(130),
  drove: s(135), town: s(138), dumped: s(140), woods: s(144), highway: s(147), tapes: s(148), envelopes: s(149), half: s(152), sandwich2: s(154),
  next: s(156), morning: s(157), walk: s(167), sick: s(168), trash: s(172), land: s(175), called: s(177), police2: s(179),
  inside: s(180), receipts: s(185), story: s(188), dna: s(190), sandwich3: s(193), pointing: s(194), upstairs2: s(199),
  five: s(200), walked: s(204), building: s(208), arrested: s(211), ten: s(213), prison: s(216), most: s(217), never: s(222), found: s(223),
  beat: s(225), lost: s(231), guy: s(234), hated: s(236), litter: s(237), end: e(237),
};

// ---------- the places ----------
export const VAULT: V3 = [0, 0, 0], CITY: V3 = [200, 0, 0], OFFICE: V3 = [400, 0, 0], LOBBY: V3 = [450, 0, 0], WOODS: V3 = [600, 0, 0], LAB: V3 = [800, 0, 0], CELL: V3 = [850, 0, 0];
// the vault: a room 6 x 9.2 m, 2.8 m high, 80 boxes on each side wall; the door in the +z wall; the corridor (z 6-10) and the stairs up (z 10-14)
export const VR = { x0: -3, x1: 3, z0: -3.2, z1: 6, h: 2.8 };
export const DOOR = { c: [0, 1.2, 6.5] as V3, r: 1.05, hinge: 1.12, th: 0.45 };   // front face at z 6.5; swings out on a hinge at x 1.12
export const WALLF = { z0: 5.95, z1: 6.5 };   // the vault's front wall, 55 cm of steel and concrete
export const COR = { x0: -1.8, x1: 1.8, z0: 6.5, z1: 10, h: 2.6 };
export const STAIRS = { z0: 10, z1: 14.4, y1: 2.8 };
export const stairY = (z: number) => clamp((z - STAIRS.z0) / (STAIRS.z1 - STAIRS.z0)) * STAIRS.y1;
export const HS: V3 = [0, 2.52, 7.7];        // the heat/motion sensor on the corridor ceiling, before the door
export const LS: V3 = [-1.77, 1.95, 7.0];    // the light sensor on the corridor wall beside the door (faces +x)
export const CAMR: V3 = [1.6, 2.3, 9.75];     // the camera high in the corridor corner, watching the door
export const TABLE: V3 = [0, 0, -2.0];       // the inspection table in the middle (top 0.9)
// the city: the street runs along z; the diamond centre on the +x side
export const CTY = { w: 5.6, z0: 30, z1: -110 };
export const CENTRE = { x: 205.6, z0: -8, z1: -34, h: 24 };
export const CAR: V3 = [201.85, 0, -6];        // the getaway car parked at the kerb, facing -z
// the woods: the motorway along z at x 603-612; the bags dumped in the trees at DUMP; the path at x 592.5
export const ROAD = { x0: 603, x1: 612 };
export const DUMP: V3 = [596, 0, -2];
export const BIN: V3 = [593.6, 0, 0.8];
// the lobby
export const GDESK: V3 = [451.6, 0, -1.6];
export const TURN = { z: 0.2, xs: [447.4, 448.4, 449.4] };

// ---------- palettes ----------
export type Pal = { hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; level: number; exp: number; bloom: number; fog: string; fogNear: number; fogFar: number; bg: string; sun: V3; sunCol: string; sunI: number };
const PALS: Record<PalId, Pal> = {
  // the vault with its red alarm lamp swinging round, cold tubes, polished floor
  alarm: { hemiTop: '#4A58C8', hemiBot: '#2A1E3A', hemi: 0.42, amb: '#9AA8FF', ambI: 0.08, level: 1.3, exp: 1.2, bloom: 0.5, fog: '#1A1428', fogNear: 8, fogFar: 40, bg: '#0E0A18', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  // the vault by day: cold fluorescent tubes
  vault: { hemiTop: '#6A7AE0', hemiBot: '#3A3450', hemi: 0.5, amb: '#C8D0FF', ambI: 0.1, level: 1.25, exp: 1.2, bloom: 0.4, fog: '#20203A', fogNear: 10, fogFar: 45, bg: '#12121E', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  // the heist: torches only
  dark: { hemiTop: '#2A3480', hemiBot: '#140E24', hemi: 0.32, amb: '#6A78E0', ambI: 0.05, level: 1.5, exp: 1.3, bloom: 0.5, fog: '#0A0814', fogNear: 6, fogFar: 30, bg: '#06050C', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  police: { hemiTop: '#6A7AE0', hemiBot: '#3A3450', hemi: 0.5, amb: '#C8D0FF', ambI: 0.1, level: 1.25, exp: 1.2, bloom: 0.45, fog: '#20203A', fogNear: 10, fogFar: 45, bg: '#12121E', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  empty: { hemiTop: '#2A3480', hemiBot: '#140E24', hemi: 0.5, amb: '#6A78E0', ambI: 0.14, level: 1.9, exp: 1.3, bloom: 0.55, fog: '#0A0814', fogNear: 4, fogFar: 22, bg: '#06050C', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  // Antwerp at night: sodium lamps, lit shop windows, a deep blue sky
  night: { hemiTop: '#3A48B0', hemiBot: '#2A1E3A', hemi: 0.45, amb: '#9AA8FF', ambI: 0.08, level: 1.3, exp: 1.25, bloom: 0.5, fog: '#1A1E40', fogNear: 30, fogFar: 220, bg: '#0C1230', sun: [-0.3, 0.6, 0.7], sunCol: '#A8B8FF', sunI: 0.6 },
  office: { hemiTop: '#4A50D0', hemiBot: '#2E2050', hemi: 0.4, amb: '#7A72FF', ambI: 0.06, level: 1.5, exp: 1.3, bloom: 0.45, fog: '#1E1A3A', fogNear: 6, fogFar: 22, bg: '#0E0C20', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  lobby: { hemiTop: '#6A70D8', hemiBot: '#3A2C40', hemi: 0.5, amb: '#FFD8B0', ambI: 0.1, level: 1.25, exp: 1.2, bloom: 0.4, fog: '#2A2440', fogNear: 10, fogFar: 40, bg: '#1A1630', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  // the motorway at night: headlights and a far orange glow
  wnight: { hemiTop: '#2A3890', hemiBot: '#141428', hemi: 0.38, amb: '#8A98FF', ambI: 0.06, level: 1.4, exp: 1.25, bloom: 0.5, fog: '#101634', fogNear: 10, fogFar: 90, bg: '#0A0E26', sun: [0.4, 0.55, -0.7], sunCol: '#9AACFF', sunI: 0.7 },
  // a February morning: low gold sun through bare trees, mist, blue shadows
  morning: { hemiTop: '#6A8AE8', hemiBot: '#7A6A70', hemi: 0.58, amb: '#FFE0C0', ambI: 0.14, level: 1.0, exp: 1.1, bloom: 0.42, fog: '#C8C0D8', fogNear: 8, fogFar: 120, bg: '#9AB0E0', sun: [-0.55, 0.3, -0.78], sunCol: '#FFD098', sunI: 3.0 },
  lab: { hemiTop: '#6A80E0', hemiBot: '#3A3450', hemi: 0.5, amb: '#D8E0FF', ambI: 0.1, level: 1.3, exp: 1.22, bloom: 0.4, fog: '#20223A', fogNear: 8, fogFar: 30, bg: '#14141E', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  cell: { hemiTop: '#4A58C0', hemiBot: '#1E1A30', hemi: 0.4, amb: '#A8B0FF', ambI: 0.08, level: 1.4, exp: 1.25, bloom: 0.45, fog: '#141428', fogNear: 6, fogFar: 25, bg: '#0A0A16', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
};
export const palette = (t: number): Pal => PALS[palIdOf(t)];

// ---------- camera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const O3 = (o: V3, p: V3): V3 => add(o, p);
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const O = OFFICE, L = LOBBY, D = DUMP, B = LAB, C = CELL, Y = CITY;
  return [
    // S1 "Thieves beat ten layers of security ... diamonds": from the corridor through the open door to the box on the table
    { t: c(1), p: [0.2, 1.55, 9.6], l: [0, 1.3, 5], f: 60, cut: true, ap: 7, fd: 4 },
    { t: 1.5, p: [0.0, 1.35, 6.4], l: [-0.1, 1.1, 0], f: 60, ap: 7, fd: 5 },
    { t: end(1), p: [-0.25, 1.32, -0.7], l: [-0.1, 0.92, -2.2], f: 52, ap: 12, fd: 1.6 },
    // S2 "and got caught by a sandwich.": a macro push on the sandwich in the leaves
    { t: c(2), p: O3(D, [0.75, 0.32, 0.95]), l: O3(D, [0.15, 0.06, 0.25]), f: 50, cut: true, ap: 16, fd: 1.0, near: 0.01 },
    { t: end(2), p: O3(D, [0.45, 0.2, 0.62]), l: O3(D, [0.15, 0.05, 0.25]), f: 48, ap: 18, fd: 0.55, near: 0.01 },
    // S3 "You see, under Antwerp, the diamond capital of the world,": craning down the night street to the centre
    { t: c(3), p: O3(Y, [-2.4, 15, 18]), l: O3(Y, [4, 7, -22]), f: 58, cut: true, ap: 5, fd: 40 },
    { t: end(3), p: O3(Y, [-1.6, 2.6, 6]), l: O3(Y, [5.2, 4.2, -16]), f: 60, ap: 6, fd: 22 },
    // S4 "sits a vault dealers call untouchable.": down the stairs to the round door
    { t: c(4), p: [0.3, 3.9, 14.0], l: [0, 1.5, 6.2], f: 58, cut: true, ap: 7, fd: 8 },
    { t: end(4), p: [0.15, 1.6, 8.4], l: [0, 1.25, 6.0], f: 56, ap: 8, fd: 2.4 },
    // S5 "So one man rented an office upstairs": in the office, pushing in on him at the window
    { t: c(5), p: O3(O, [0.7, 1.55, 1.9]), l: O3(O, [-0.35, 1.4, -1.4]), f: 56, cut: true, ap: 10, fd: 3.3 },
    { t: end(5), p: O3(O, [0.35, 1.5, 0.9]), l: O3(O, [-0.35, 1.45, -1.4]), f: 54, ap: 12, fd: 2.4 },
    // S6 "and posed as a diamond dealer.": close on the loupe and the stone
    { t: c(6), p: O3(O, [0.35, 1.38, 0.55]), l: O3(O, [0.2, 1.3, -0.85]), f: 50, cut: true, ap: 14, fd: 1.4 },
    { t: end(6), p: O3(O, [0.28, 1.4, 0.25]), l: O3(O, [0.2, 1.35, -0.85]), f: 48, ap: 15, fd: 1.1 },
    // S7 "For years he chatted with the guards": the lobby; he leans on the desk, the guard laughs
    { t: c(7), p: O3(L, [-0.6, 1.5, 3.4]), l: O3(L, [1.2, 1.2, -1.4]), f: 56, cut: true, ap: 9, fd: 4.4 },
    { t: end(7), p: O3(L, [-0.2, 1.48, 2.6]), l: O3(L, [1.2, 1.25, -1.4]), f: 54, ap: 10, fd: 3.6 },
    // S8 "and secretly filmed the vault with a camera hidden in a pen.": the pen in his pocket, rack to the boxes
    { t: c(8), p: [0.7, 1.3, 0.5], l: [2.3, 1.05, -0.4], f: 56, cut: true, ap: 10, fd: 1.85 },
    { t: T.pen - 0.45, p: [1.5, 1.05, 0.15], l: [2.36, 0.97, -0.26], f: 50, ap: 13, fd: 0.95 },
    { t: end(8), p: [1.78, 0.99, 0.02], l: [2.37, 0.95, -0.25], f: 46, ap: 16, fd: 0.65, near: 0.01 },
    // S9 "Then, one weekend in February, his crew went down.": behind the torch beams down the stairs
    { t: c(9), p: [0.2, 4.4, 16.4], l: [0, 1.6, 9], f: 60, cut: true, ap: 8, fd: 4.2 },
    { t: end(9), p: [0.1, 4.0, 15.2], l: [0, 1.0, 7.2], f: 60, ap: 8, fd: 4.0 },
    // S10 "The heat sensor? Hairspray.": up at the sensor; the can comes in and mists it
    { t: c(10), p: [0.6, 1.45, 9.5], l: [-0.25, 2.0, 7.7], f: 58, cut: true, ap: 12, fd: 2.0, near: 0.01 },
    { t: end(10), p: [0.5, 1.55, 9.15], l: [-0.2, 2.1, 7.7], f: 54, ap: 13, fd: 1.7, near: 0.01 },
    // S11 "The light sensor? Black tape.": the sensor on the wall; a hand slaps tape on it
    { t: c(11), p: [-0.15, 1.65, 8.6], l: [-1.45, 1.6, 6.85], f: 56, cut: true, ap: 12, fd: 2.1, near: 0.01 },
    { t: end(11), p: [-0.4, 1.72, 8.25], l: [-1.5, 1.7, 6.85], f: 52, ap: 14, fd: 1.7, near: 0.01 },
    // S12 "The cameras? Plastic bags.": the camera in the corner; a bag drops over it
    { t: c(12), p: [-0.4, 1.45, 7.0], l: [1.2, 1.9, 9.6], f: 58, cut: true, ap: 12, fd: 2.8, near: 0.01 },
    { t: end(12), p: [-0.15, 1.55, 7.45], l: [1.25, 2.0, 9.6], f: 54, ap: 13, fd: 2.4, near: 0.01 },
    // S13 "The three-ton steel door? They'd studied it for years.": low and wide in the corridor; it swings open
    { t: c(13), p: [0.9, 2.45, 11.7], l: [0, 0.95, 6.5], f: 58, cut: true, ap: 7, fd: 5.2 },
    { t: end(13), p: [0.6, 2.4, 11.2], l: [0, 0.95, 5.6], f: 58, ap: 7, fd: 5.0 },
    // S14 "By Monday, 123 of 160 boxes were empty.": a slow crane over the ransacked vault
    { t: c(14), p: [1.7, 2.35, 3.9], l: [-2.6, 0.9, -0.4], f: 64, cut: true, ap: 6, fd: 4.8 },
    { t: end(14), p: [-1.7, 2.35, 3.9], l: [2.6, 0.9, -0.6], f: 64, ap: 6, fd: 4.8 },
    // S15 "Police called it the heist of the century.": the detective with the paper at the taped door, flashes
    { t: c(15), p: [-0.85, 1.4, 9.7], l: [0.1, 1.05, 7.3], f: 58, cut: true, ap: 10, fd: 2.5 },
    { t: end(15), p: [-0.65, 1.3, 9.15], l: [0.15, 1.0, 7.4], f: 56, ap: 11, fd: 1.9 },
    // S16 "But the crew had one last problem: a bag full of evidence.": over the boot of the car
    { t: c(16), p: O3(Y, [3.3, 2.0, -0.4]), l: O3(Y, [1.85, 0.75, -3.8]), f: 56, cut: true, ap: 10, fd: 3.4 },
    { t: end(16), p: O3(Y, [2.95, 1.8, -1.4]), l: O3(Y, [1.85, 0.8, -3.8]), f: 54, ap: 11, fd: 2.4 },
    // S17 "So two of them drove out of town and dumped it in the woods by the highway.": the car pulls over; the bags fly
    { t: c(17), p: [601.5, 1.7, 13], l: [605.5, 0.8, 0], f: 58, cut: true, ap: 7, fd: 12 },
    { t: T.dumped, p: [600.6, 1.5, 6.5], l: [601, 0.7, -2], f: 58, ap: 8, fd: 7 },
    { t: end(17), p: [599.6, 1.35, 4.2], l: [597, 0.4, -2], f: 56, ap: 9, fd: 5 },
    // S18 "Tapes, envelopes, and a half-eaten salami sandwich.": the split bags; the sandwich lands last
    { t: c(18), p: O3(D, [1.3, 0.75, 1.5]), l: O3(D, [0.0, 0.12, 0.1]), f: 52, cut: true, ap: 12, fd: 2.0, near: 0.01 },
    { t: end(18), p: O3(D, [0.7, 0.42, 0.9]), l: O3(D, [0.15, 0.06, 0.25]), f: 50, ap: 15, fd: 0.9, near: 0.01 },
    // S19 "The next morning, the man who owned those woods went for a walk.": walking backward ahead of him on the path
    { t: c(19), p: [592.2, 1.35, 3.2], l: [592.5, 1.2, 9.4], f: 56, cut: true, ap: 9, fd: 5 },
    { t: end(19), p: [592.3, 1.35, 1.4], l: [592.6, 1.2, 6.0], f: 56, ap: 10, fd: 3.6 },
    // S20 "Sick of people dumping trash on his land,": he stops at the bags; the dog sniffs the sandwich
    { t: c(20), p: O3(D, [1.9, 1.0, 2.9]), l: O3(D, [-0.4, 0.75, 0.6]), f: 56, cut: true, ap: 10, fd: 3.2 },
    { t: end(20), p: O3(D, [1.5, 1.05, 2.4]), l: O3(D, [-0.5, 0.85, 0.8]), f: 54, ap: 11, fd: 2.6 },
    // S21 "he called the police.": close on him jabbing the phone
    { t: c(21), p: O3(D, [-0.1, 1.35, 3.2]), l: O3(D, [-1.0, 1.25, 1.3]), f: 54, cut: true, ap: 12, fd: 2.0 },
    { t: end(21), p: O3(D, [-0.3, 1.35, 2.85]), l: O3(D, [-1.0, 1.28, 1.3]), f: 52, ap: 13, fd: 1.7 },
    // S22 "Inside the bags, detectives found receipts,": the evidence table
    { t: c(22), p: O3(B, [1.6, 1.8, 2.0]), l: O3(B, [0, 0.95, -0.7]), f: 56, cut: true, ap: 9, fd: 3.2 },
    { t: end(22), p: O3(B, [1.2, 1.7, 1.5]), l: O3(B, [0, 0.95, -0.7]), f: 54, ap: 10, fd: 2.6 },
    // S23 "and, the story goes, DNA on the sandwich,": the sandwich in the evidence bag, the swab
    { t: c(23), p: O3(B, [0.45, 1.28, -0.1]), l: O3(B, [0.1, 0.94, -0.7]), f: 50, cut: true, ap: 16, fd: 0.75, near: 0.01 },
    { t: end(23), p: O3(B, [0.32, 1.18, -0.3]), l: O3(B, [0.1, 0.94, -0.7]), f: 48, ap: 17, fd: 0.55, near: 0.01 },
    // S24 "pointing straight to the man upstairs.": a fast push in on his face; the smile drops
    { t: c(24), p: O3(O, [0.25, 1.45, 1.5]), l: O3(O, [0.2, 1.45, -0.85]), f: 54, cut: true, ap: 11, fd: 2.4 },
    { t: end(24), p: O3(O, [0.2, 1.47, 0.35]), l: O3(O, [0.2, 1.48, -0.85]), f: 50, ap: 14, fd: 1.2 },
    // S25 "Five days later, he walked back into the building, and they arrested him.": the turnstile, the detectives close in
    { t: c(25), p: O3(L, [0.9, 1.5, 3.8]), l: O3(L, [-0.6, 1.2, -1.2]), f: 56, cut: true, ap: 9, fd: 4.4 },
    { t: end(25), p: O3(L, [0.5, 1.45, 2.8]), l: O3(L, [-0.7, 1.2, -0.2]), f: 54, ap: 10, fd: 3.0 },
    // S26 "Ten years in prison.": the cell door slides shut in front of the lens
    { t: c(26), p: O3(C, [0.0, 1.45, 1.9]), l: O3(C, [0, 1.35, -1.0]), f: 54, cut: true, ap: 10, fd: 2.6 },
    { t: end(26), p: O3(C, [0.0, 1.45, 1.6]), l: O3(C, [0, 1.35, -1.0]), f: 52, ap: 10, fd: 2.4 },
    // S27 "Most of the diamonds were never found.": the empty vault in the dark; one diamond glints
    { t: c(27), p: [1.6, 0.75, 1.6], l: [-0.6, 0.1, -1.6], f: 54, cut: true, ap: 12, fd: 3.6 },
    { t: end(27), p: [1.1, 0.5, 0.5], l: [-0.6, 0.05, -1.6], f: 50, ap: 15, fd: 2.4 },
    // S28 "He beat ten layers of security.": pulling back from the door through the sensors, the alarm turning
    { t: c(28), p: [0.1, 1.25, 6.9], l: [0, 1.0, 3.0], f: 58, cut: true, ap: 9, fd: 3 },
    { t: end(28), p: [0.0, 1.6, 9.8], l: [0, 1.2, 5.5], f: 62, ap: 7, fd: 4.5 },
    // S29 "He lost to a guy who hated litter.": the landowner bins a crisp packet; the dog wags
    { t: c(29), p: [595.2, 1.35, 5.4], l: [593.4, 0.95, 1.0], f: 56, cut: true, ap: 10, fd: 4.4 },
    { t: DURATION, p: [594.9, 1.3, 4.6], l: [593.5, 1.0, 1.0], f: 54, ap: 11, fd: 3.6 },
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
const JOLTS: [number, number][] = [[T.sandwich, 0.02], [T.untouchable, 0.012], [T.door, 0.02], [T.sandwich2, 0.015], [T.arrested, 0.02], [T.ten, 0.025]];
export const camAt = (t: number) => {
  const ks = shotOf(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  let r = gg((k) => k.r ?? 0);
  for (const [tj, a] of JOLTS) { if (CUTW.has(tj)) continue; const u = (t - tj - 0.1) * BASE_FPS; if (u >= 0 && u < 4) { const k = a * (1 - u / 4); l[0] += k * Math.sin(u * 2.7); l[1] += k * Math.cos(u * 3.1); r += k * 0.4 * Math.sin(u * 2.1); } }
  // walking backward ahead of the landowner: a gentle bob
  if (shotNo(t) === 19) { p[1] += 0.012 * Math.sin(t * 7.5); }
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r, ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.04 };
};
