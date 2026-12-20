// THE CONTRACT: timing, layout, palettes and the camera. Every other file reads its numbers from here.
// "He sold the Nazis Britain's biggest secrets for a fortune" (Cicero, Ankara 1943-44). About 49 s, 18 shots, six sets:
//   room       the valet's rented room: an iron bed heaped with white fivers, a table, a lamp, a night window   origin x = 0
//   workshop   the camp print shop: a flatbed press, sheets of notes drying on lines, prisoners at work          origin x = -1000
//   residence  the ambassador's panelled study: fireplace, desk, the black dispatch box, the door and coat hook  origin x = -2000
//   office     a desk office dressed three ways: the German embassy (cash), Berlin (stamps, map), a bank counter  origin x = 1000
//   corridor   a long embassy corridor at night: portraits, doors, tall windows (the secretary, the watchman)    origin x = 2000
//   bath       the ambassador's tiled bathroom: claw-foot tub, steam, a marble wash stand                        origin x = 3000
import words from './words.json';

export const FPS = 60;
// the acting, blinks and camera jolts were written on a 30 fps grid; they keep that timing in seconds whatever FPS is
export const BASE_FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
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
export type SetId = 'room' | 'workshop' | 'residence' | 'office' | 'corridor' | 'bath';
export type PalId = 'roomNight' | 'workshop' | 'residence' | 'study' | 'bath' | 'embassy' | 'berlin' | 'bank' | 'corridor' | 'watch';
export const SHOTS: [number, SetId, PalId, string][] = [
  [0, 'room', 'roomNight', 'S1 flash-forward: the valet on his bed, fanning a fortune in white fivers'],
  [10, 'room', 'roomNight', 'S2 close on him: the grin, then the catch'],
  [14, 'residence', 'residence', 'S3 back in 1943: the ambassador\'s panelled study, fire lit'],
  [18, 'residence', 'residence', 'S4 the ambassador hires the new valet: a bow'],
  [27, 'bath', 'bath', 'S5 the valet runs the bath, and listens'],
  [33, 'bath', 'bath', 'S6 the ambassador soaks; the valet presses his keys into wax'],
  [44, 'residence', 'study', 'S7 night: the valet photographs the secret papers from the black box'],
  [52, 'office', 'embassy', 'S8 the German embassy: film for stacks of white fivers'],
  [65, 'office', 'berlin', 'S9 Berlin: two officials doubt it: a trap'],
  [76, 'office', 'berlin', 'S10 close: OVERLORD on paper after paper'],
  [88, 'office', 'berlin', 'S11 the file goes into the drawer'],
  [92, 'corridor', 'corridor', 'S12 the secretary runs down the corridor with her case'],
  [103, 'residence', 'study', 'S13 the valet hangs up the white jacket and walks out'],
  [108, 'room', 'roomNight', 'S14 rich: lying back on the notes; or so he thinks'],
  [114, 'workshop', 'workshop', 'S15 after the war, the truth: prisoners forging pounds on a press'],
  [129, 'workshop', 'workshop', 'S16 (v2: no cut) the print-shop dolly goes on past the press to the stacks of forged notes'],
  [136, 'corridor', 'watch', 'S17 years later: a night watchman with a lantern and a letter'],
  [148, 'room', 'roomNight', 'S18 closer: the same room; the fivers slide out of his hand'],
];
const SHOT_WORDS = SHOTS.map((x) => x[0]);
let CUTS_: number[] | null = null;
export const CUTS = () => (CUTS_ ??= SHOT_WORDS.map((i) => (i === 0 ? 0 : cutAt(s(i) - 0.08))));
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const setOf = (t: number): SetId => SHOTS[shotNo(t) - 1][1];
export const palIdOf = (t: number): PalId => SHOTS[shotNo(t) - 1][2];
// v2 (owner, 20 Dec 2026: fewer cuts): these shot starts are NOT cuts; the camera flows on from the shot before in one take.
// The shot numbers stay (acting beats and set dressing are keyed to them), but the cast keeps one id per take.
export const SOFT = new Set([2, 4, 10, 16]);
export const takeOf = (n: number): number => (SOFT.has(n) ? takeOf(n - 1) : n);
export const HARD_CUTS = () => CUTS().filter((_, i) => !SOFT.has(i + 1));

export const T = {
  sold: s(1), nazis: s(3), secrets: s(6), fortune: s(9), then: s(10), catch: s(13), back: s(14), turkey: s(19), amb: s(22), hires: s(23),
  valet: s(26), runs: s(28), bath: s(30), listens: s(32), whileT: s(33), soaks: s(36), presses: s(39), keys: s(41), wax: s(43),
  night: s(44), photographs: s(48), papers: s(51), sells: s(53), germans: s(59), stacks: s(61), pounds: s(64), but: s(65), berlin: s(66),
  tooGood: s(69), trap: s(75), code: s(78), showing: s(81), overlord: s(83), plan: s(85), dday: s(87), ignores: s(90), secretary: s(94),
  runsTo: s(99), americans: s(102), quits: s(105), vanishes: s(107), rich: s(109), or: s(110), thinks: s(113), after: s(114), truth: s(118),
  prisoners: s(122), forge: s(123), camp: s(128), paid: s(130), star: s(132), them: s(135), ended: s(137), watchman: s(141), asking: s(143),
  germany: s(144), pay: s(147), stole: s(149), real: s(151), they2: s(153), paid2: s(154), fakes: s(157), end: e(157),
};

// ---------- the places ----------
export const ROOM: V3 = [0, 0, 0], WORKSHOP: V3 = [-1000, 0, 0], RESIDENCE: V3 = [-2000, 0, 0], OFFICE: V3 = [1000, 0, 0], CORRIDOR: V3 = [2000, 0, 0], BATH: V3 = [3000, 0, 0];
export const K_ = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
// fixed spots (relative to their set origin)
export const BED = { x: -0.6, z: -1.2 };           // the room's iron bed, head against the left wall, long side to the lens
export const TABLE = { x: 1.5, z: -1.6 };          // the room's little table with the lamp
export const DESK = { x: 0.35, z: -0.4 };          // the office desk (all three dressings)
export const SDESK = { x: 1.2, z: -1.0 };          // the ambassador's desk in the residence (the black box on it)
export const DOOR = { x: -2.2, z: -2.55 };         // the residence door, in the back wall
export const TUB = { x: 0.6, z: -1.2 };            // the claw-foot tub, long side to the lens
export const STAND = { x: -1.1, z: -0.6 };         // the marble wash stand by the bathroom door
export const PRESS = { x: 0.0, z: -2.0 };          // the print-shop flatbed press

// ---------- palettes ----------
export type Pal = { hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; level: number; exp: number; bloom: number; fog: string; fogNear: number; fogFar: number; bg: string; sun: V3; sunCol: string; sunI: number };
const P = (o: Partial<Pal>): Pal => ({ hemiTop: '#8A90A8', hemiBot: '#3A2A20', hemi: 0.45, amb: '#FFE8C8', ambI: 0.14, level: 1.08, exp: 1.12, bloom: 0.45, fog: '#1E1810', fogNear: 8, fogFar: 32, bg: '#120E0A', sun: [0, 1, 0], sunCol: '#000000', sunI: 0, ...o });
const PALS: Record<PalId, Pal> = {
  // the rented room by night: a warm table lamp against blue window light (the hue of greed and of the end)
  roomNight: P({ hemiTop: '#4A5680', hemiBot: '#3A2616', hemi: 0.42, amb: '#FFC890', ambI: 0.14, bloom: 0.52, fog: '#16120E', bg: '#0E0C0A' }),
  // the residence by day: polished wood, fire, a tall window of Ankara sky
  residence: P({ hemiTop: '#F0D8A8', hemiBot: '#5A3A20', hemi: 0.55, amb: '#FFE0B0', ambI: 0.2, level: 1.05, exp: 1.1, bloom: 0.48, fog: '#3A2414', bg: '#2A1A10' }),
  // the same study at night: one green desk lamp, the window dark blue
  study: P({ hemiTop: '#3A4A70', hemiBot: '#2A1A10', hemi: 0.34, amb: '#E8D8A0', ambI: 0.1, level: 1.12, exp: 1.16, bloom: 0.55, fog: '#120E0A', fogNear: 6, fogFar: 26, bg: '#0A0806' }),
  bath: P({ hemiTop: '#E0ECF0', hemiBot: '#6A7A80', hemi: 0.6, amb: '#F4F8FF', ambI: 0.2, level: 1.04, exp: 1.08, bloom: 0.5, fog: '#8A9498', fogNear: 4, fogFar: 22, bg: '#4A5458' }),
  embassy: P({ hemiTop: '#9AA088', hemiBot: '#3A3428', hemi: 0.42, amb: '#E8E0C8', ambI: 0.12, level: 1.1, exp: 1.12, bloom: 0.45, fog: '#1E201A', fogNear: 6, fogFar: 26, bg: '#181A14' }),
  // Berlin: cold grey-blue, a hard white lamp
  berlin: P({ hemiTop: '#8A98B0', hemiBot: '#2A2E36', hemi: 0.44, amb: '#D8E0F0', ambI: 0.12, level: 1.1, exp: 1.12, bloom: 0.42, fog: '#14181E', fogNear: 6, fogFar: 26, bg: '#0E1218' }),
  bank: P({ hemiTop: '#E8E4D0', hemiBot: '#5A4A38', hemi: 0.58, amb: '#FFF4E0', ambI: 0.18, level: 1.05, exp: 1.1, bloom: 0.42, fog: '#4A4034', fogNear: 8, fogFar: 32, bg: '#3A3228' }),
  corridor: P({ hemiTop: '#3A4A78', hemiBot: '#2A1E16', hemi: 0.38, amb: '#FFD8A0', ambI: 0.12, level: 1.12, exp: 1.16, bloom: 0.55, fog: '#100E10', fogNear: 6, fogFar: 30, bg: '#0A0A10' }),
  watch: P({ hemiTop: '#2E3A62', hemiBot: '#1A1410', hemi: 0.32, amb: '#FFC880', ambI: 0.1, level: 1.14, exp: 1.18, bloom: 0.6, fog: '#0A0A10', fogNear: 5, fogFar: 24, bg: '#06060A' }),
  workshop: P({ hemiTop: '#6A7468', hemiBot: '#2A2620', hemi: 0.36, amb: '#E8E8D0', ambI: 0.1, level: 1.12, exp: 1.14, bloom: 0.48, fog: '#16181A', fogNear: 5, fogFar: 26, bg: '#0E1012' }),
};
export const palette = (t: number): Pal => PALS[palIdOf(t)];

// ---------- camera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const ro = (x: number, y: number, z: number) => K_(ROOM, x, y, z), ws = (x: number, y: number, z: number) => K_(WORKSHOP, x, y, z);
  const re = (x: number, y: number, z: number) => K_(RESIDENCE, x, y, z), of = (x: number, y: number, z: number) => K_(OFFICE, x, y, z);
  const co = (x: number, y: number, z: number) => K_(CORRIDOR, x, y, z), ba = (x: number, y: number, z: number) => K_(BATH, x, y, z);
  return [
    // S1 "He sold the Nazis Britain's biggest secrets for a fortune.": over the heaped bed to the valet fanning notes; a slow push
    { t: c(1), p: ro(0.6, 1.35, 3.1), l: ro(BED.x, 0.85, BED.z), f: 50, cut: true, ap: 8, fd: 3.3 },
    // S2 (v2: same take) "Then came the catch.": the push goes on, rising, into the close on his face
    { t: c(2), p: ro(0.3, 1.35, 1.85), l: ro(BED.x + 0.05, 1.15, BED.z + 0.35), f: 46, ap: 9, fd: 2.3 },
    { t: end(2), p: ro(BED.x + 0.72, 1.5, BED.z + 2.55), l: ro(BED.x + 0.15, 1.3, BED.z + 0.8), f: 44, ap: 12, fd: 1.85 },   // v2: not so tight (owner: no over-zoom)
    // S3 "Back in 1943.": the panelled study, fire lit, the ambassador reading; one long dolly forward that becomes...
    { t: c(3), p: re(1.8, 1.7, 4.4), l: re(-0.6, 1.3, -1.2), f: 54, cut: true, ap: 6, fd: 5.5 },
    // S4 (v2: same take) "In Turkey, the British ambassador hires a new valet.": ...the two-shot; the valet walks in and bows
    { t: c(4), p: re(0.9, 1.55, 3.6), l: re(-0.5, 1.2, -0.6), f: 50, ap: 7, fd: 4.4 },
    { t: end(4), p: re(-0.3, 1.42, 3.1), l: re(-0.5, 1.15, -0.5), f: 48, ap: 8, fd: 3.5 },   // v2: a two-shot that keeps both men whole
    // S5 "He runs the bath, and listens.": the tub and the steam, the valet at the taps; push in
    { t: c(5), p: ba(-0.4, 1.6, 2.9), l: ba(TUB.x + 0.4, 0.95, TUB.z + 0.2), f: 52, cut: true, ap: 8, fd: 3.2 },
    { t: end(5), p: ba(-0.1, 1.5, 2.4), l: ba(TUB.x + 0.5, 1.0, TUB.z + 0.2), f: 48, ap: 9, fd: 2.7 },
    // S6 "While the ambassador soaks, the valet presses his keys into wax.": the wash stand in front, the tub soft behind
    { t: c(6), p: ba(STAND.x - 0.3, 1.55, STAND.z + 2.9), l: ba(STAND.x + 1.0, 1.05, STAND.z - 0.5), f: 54, cut: true, ap: 8, fd: 3.0 },
    { t: T.keys, p: ba(STAND.x - 0.2, 1.5, STAND.z + 2.6), l: ba(STAND.x + 0.7, 1.05, STAND.z - 0.45), f: 50, ap: 9, fd: 2.7 },
    { t: end(6), p: ba(STAND.x - 0.15, 1.48, STAND.z + 2.45), l: ba(STAND.x + 0.6, 1.05, STAND.z - 0.45), f: 48, ap: 9, fd: 2.55 },
    // S7 "Night after night, he photographs the secret papers.": the desk by lamplight, over the box; a slow arc
    { t: c(7), p: re(SDESK.x - 1.9, 1.75, SDESK.z + 3.0), l: re(SDESK.x - 0.1, 1.0, SDESK.z + 0.2), f: 50, cut: true, ap: 8, fd: 3.3 },
    { t: end(7), p: re(SDESK.x - 1.1, 1.7, SDESK.z + 2.7), l: re(SDESK.x - 0.1, 1.0, SDESK.z + 0.2), f: 48, ap: 9, fd: 2.8 },
    // S8 "Then he sells the photos to the Germans, for stacks of British pounds.": the embassy desk from the side; push to the stacks
    { t: c(8), p: of(-0.9, 1.7, 3.3), l: of(DESK.x - 0.3, 1.05, DESK.z), f: 52, cut: true, ap: 8, fd: 3.6 },
    { t: T.stacks, p: of(-0.6, 1.55, 2.4), l: of(DESK.x - 0.1, 0.95, DESK.z), f: 48, ap: 9, fd: 2.7 },
    { t: end(8), p: of(-0.5, 1.5, 2.1), l: of(DESK.x - 0.1, 0.92, DESK.z), f: 46, ap: 10, fd: 2.4 },
    // S9 "But Berlin thinks it's too good to be true. A trap.": two officials over the photos; a stamp on "trap"
    { t: c(9), p: of(1.6, 1.55, 2.7), l: of(0.55, 1.2, -0.6), f: 52, cut: true, ap: 8, fd: 3.2 },
    { t: end(9), p: of(1.3, 1.5, 2.2), l: of(0.55, 1.15, -0.6), f: 50, ap: 9, fd: 2.8 },
    // S10 "Then one code word keeps showing up: Overlord. The plan for D-Day.": top-down on the papers, pushing to the word
    // (v2: same take as S9) the camera cranes up over the officials' shoulders and down onto the papers
    { t: c(10) + 1.0, p: of(DESK.x - 0.45, 1.85, DESK.z + 0.6), l: of(DESK.x - 0.45, 0.78, DESK.z + 0.05), f: 50, ap: 10, fd: 1.15 },
    { t: T.overlord, p: of(DESK.x - 0.4, 1.4, DESK.z + 0.32), l: of(DESK.x - 0.4, 0.78, DESK.z + 0.06), f: 44, ap: 11, fd: 0.68 },
    { t: end(10), p: of(DESK.x - 0.4, 1.3, DESK.z + 0.3), l: of(DESK.x - 0.4, 0.78, DESK.z + 0.06), f: 42, ap: 11, fd: 0.6 },
    // S11 "And Berlin ignores it.": the official shuts the file in the drawer, leans back
    { t: c(11), p: of(-1.2, 1.4, 2.2), l: of(DESK.x + 0.1, 1.0, DESK.z - 0.4), f: 48, cut: true, ap: 9, fd: 2.6 },
    { t: end(11), p: of(-1.05, 1.38, 2.0), l: of(DESK.x + 0.1, 1.0, DESK.z - 0.4), f: 46, ap: 9, fd: 2.4 },
    // S12 "Then a secretary from the German embassy runs to the Americans.": the corridor; a tracking shot beside her
    { t: c(12), p: co(-3.4, 1.45, 2.3), l: co(-2.7, 1.15, -0.5), f: 52, cut: true, ap: 7, fd: 2.9 },
    { t: end(12), p: co(1.2, 1.45, 2.3), l: co(1.9, 1.15, -0.5), f: 52, ap: 7, fd: 2.9 },
    // S13 "The valet quits, and vanishes.": the study door; he hangs up the white jacket and goes
    { t: c(13), p: re(DOOR.x + 1.4, 1.5, DOOR.z + 3.4), l: re(DOOR.x, 1.15, DOOR.z + 0.3), f: 50, cut: true, ap: 8, fd: 3.4 },
    { t: end(13), p: re(DOOR.x + 1.2, 1.5, DOOR.z + 3.0), l: re(DOOR.x, 1.15, DOOR.z + 0.2), f: 48, ap: 8, fd: 3.0 },
    // S14 "He's rich. Or so he thinks.": high over the bed; push to his face on "thinks"
    { t: c(14), p: ro(BED.x + 0.9, 1.9, BED.z + 2.9), l: ro(BED.x + 0.1, 1.2, BED.z + 0.6), f: 50, cut: true, ap: 9, fd: 2.5 },
    { t: T.or, p: ro(BED.x + 0.7, 1.7, BED.z + 2.4), l: ro(BED.x + 0.1, 1.3, BED.z + 0.6), f: 46, ap: 10, fd: 1.95 },
    { t: end(14), p: ro(BED.x + 0.55, 1.6, BED.z + 2.25), l: ro(BED.x + 0.2, 1.4, BED.z + 0.85), f: 44, ap: 11, fd: 1.45 },
    // S15 "After the war, the truth: the Nazis had prisoners forge British pounds in a camp.": the print shop; dolly along the lines of notes
    { t: c(15), p: ws(-2.2, 1.6, 3.4), l: ws(-0.4, 1.3, -1.6), f: 54, cut: true, ap: 7, fd: 4.3 },
    { t: T.prisoners, p: ws(-0.9, 1.45, 2.4), l: ws(PRESS.x, 1.0, PRESS.z), f: 50, ap: 8, fd: 4.3 },
    { t: end(15), p: ws(0.3, 1.35, 1.6), l: ws(PRESS.x + 0.2, 0.95, PRESS.z), f: 46, ap: 9, fd: 3.6 },
    // S16 (v2: same take) "They paid their star spy with them.": the dolly goes on, closing on the press and its fresh sheets
    { t: end(16), p: ws(0.2, 1.55, 2.3), l: ws(PRESS.x - 0.25, 1.2, PRESS.z), f: 50, ap: 8, fd: 4.2 },   // v2: a slow pull back that shows the whole forgery shop
    // S17 "He ended up a night watchman, still asking Germany for his pay.": the dark corridor, his lantern; a slow push
    { t: c(17), p: co(0.5, 1.45, 2.3), l: co(-0.4, 1.15, 0.0), f: 52, cut: true, ap: 8, fd: 2.5 },
    { t: end(17), p: co(0.25, 1.4, 1.9), l: co(-0.4, 1.2, 0.0), f: 48, ap: 9, fd: 2.0 },
    // S18 "He stole the real secrets. They paid him in fakes.": S1 again (the loop), the notes slide away; a slow pull back
    { t: c(18), p: ro(0.25, 1.2, 2.1), l: ro(BED.x, 0.95, BED.z), f: 46, cut: true, ap: 9, fd: 2.3 },
    { t: T.fakes, p: ro(0.5, 1.3, 2.7), l: ro(BED.x, 0.9, BED.z), f: 48, ap: 8, fd: 2.9 },
    { t: DURATION, p: ro(0.6, 1.35, 3.1), l: ro(BED.x, 0.85, BED.z), f: 50, ap: 8, fd: 3.3 },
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
const JOLTS: [number, number][] = [[T.catch, 0.01], [T.trap, 0.014], [T.overlord, 0.01], [T.truth, 0.01], [T.fakes, 0.008]];
export const camAt = (t: number) => {
  const ks = shotOf(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  let r = gg((k) => k.r ?? 0);
  for (const [tj, a] of JOLTS) { const u = (t - tj - 0.1) * BASE_FPS; if (u >= 0 && u < 4) { const k = a * (1 - u / 4); l[0] += k * Math.sin(u * 2.7); l[1] += k * Math.cos(u * 3.1); r += k * 0.4 * Math.sin(u * 2.1); } }
  // the corridor chase: a hand-held drift
  const n = shotNo(t);
  if (n === 12) { p[1] += 0.012 * Math.sin(t * 2.3); r += 0.01 * Math.sin(t * 1.7); }
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r, ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.04 };
};
