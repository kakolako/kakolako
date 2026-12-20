// THE CONTRACT: timing, layout, palettes and the camera. Every other file reads its numbers from here.
// "He had to prove he was a fraud" (the Vermeer forger, Netherlands 1945-47). About 52 s, 24 shots, five sets:
//   studio   the painter's attic: easel, window, the oven, guards and a witness               origin x = 0
//   hoard    Goering's stored loot: crates in a dark store, torch beams                        origin x = -1000
//   hall     a rich panelled hall: the buyer admires his new "Vermeer"                         origin x = -2000
//   office   the interrogation room: desk, lamp, pin board                                     origin x = 1000
//   museum   a gallery: the famous girl, the prized supper scene, the painter's own work       origin x = 2000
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
export type SetId = 'studio' | 'hoard' | 'hall' | 'office' | 'museum';
export type PalId = 'studio' | 'night' | 'hoard' | 'hall' | 'office' | 'museum' | 'past' | 'hero';
export const SHOTS: [number, SetId, PalId, string][] = [
  [0, 'studio', 'studio', 'S1 flash-forward: he paints a "Vermeer" under guard, a witness taking notes'],
  [5, 'studio', 'studio', 'S2 close on his sly face, brush up'],
  [13, 'hoard', 'hoard', 'S3 back in 1945: torch beams sweep a dark store full of crates'],
  [17, 'hoard', 'hoard', 'S4 soldiers open a crate: a lost Vermeer'],
  [28, 'museum', 'museum', 'S5 the girl with the pearl earring on a museum wall'],
  [40, 'museum', 'museum', 'S6 a few small paintings: fewer than forty exist'],
  [44, 'office', 'office', 'S7 an officer slaps a file on the desk: the painter\'s photo'],
  [50, 'office', 'office', 'S8 the painter under the lamp; the officer looms'],
  [60, 'office', 'office', 'S9 close on the painter: calm, then smug'],
  [69, 'office', 'office', 'S10 the officers stunned'],
  [72, 'museum', 'museum', 'S11 the prized supper scene in the Rotterdam museum, admired'],
  [82, 'office', 'office', 'S12 the officers laugh'],
  [85, 'studio', 'studio', 'S13 under guard he paints a brand-new one'],
  [98, 'studio', 'studio', 'S14 the new painting; a question'],
  [103, 'museum', 'past', 'S15 years earlier: critics sneer at his own painting'],
  [111, 'museum', 'past', 'S16 the top expert before an empty frame: Bible scenes nobody found'],
  [127, 'studio', 'night', 'S17 night: he paints the supper scene'],
  [131, 'studio', 'night', 'S18 he scrapes an old painting off its canvas'],
  [137, 'studio', 'night', 'S19 the canvas bakes in his oven'],
  [149, 'museum', 'museum', 'S20 the expert studies the supper scene with a loupe'],
  [155, 'museum', 'museum', 'S21 the expert overjoyed'],
  [161, 'hall', 'hall', 'S22 Goering admires his forgery'],
  [165, 'museum', 'hero', 'S23 the crowd cheers the painter'],
  [169, 'studio', 'studio', 'S24 back in the studio: the finished painting, he winks'],
];
const SHOT_WORDS = SHOTS.map((x) => x[0]);
let CUTS_: number[] | null = null;
export const CUTS = () => (CUTS_ ??= SHOT_WORDS.map((i) => (i === 0 ? 0 : cutAt(s(i) - 0.08))));
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);
export const setOf = (t: number): SetId => SHOTS[shotNo(t) - 1][1];
export const palIdOf = (t: number): PalId => SHOTS[shotNo(t) - 1][2];

export const T = {
  escape: s(1), death: s(3), prove: s(8), fraud: s(12), back: s(13), goering: s(19), allies: s(23), find: s(24), lost: s(26), vermeer: s(27),
  painting: s(29), girl: s(35), pearl: s(38), fewer: s(40), forty: s(42), traced: s(45), painter: s(49), selling: s(50), treasure: s(53),
  nazis: s(56), meanDeath: s(59), but: s(60), says: s(62), didnt: s(64), painted: s(70), and: s(72), prized: s(74), rotterdam: s(78),
  mine: s(80), nobody: s(82), so: s(85), guard: s(87), witnesses: s(92), paints: s(94), brandNew: s(96), how: s(98), fool: s(101),
  critics: s(103), worthless: s(110), expert: s(114), bible: s(119), none: s(122), found: s(126), soPainted: s(127), one: s(130),
  over: s(133), canvases: s(136), baked: s(138), oven: s(142), age: s(144), hours: s(148), experts: s(150), fake: s(154), proof: s(157),
  right: s(160), forgery: s(164), holland: s(165), hero: s(168), proving: s(170), fraud2: s(174), saved: s(175), life: s(177), end: e(177),
};

// ---------- the places ----------
export const STUDIO: V3 = [0, 0, 0], HOARD: V3 = [-1000, 0, 0], HALL: V3 = [-2000, 0, 0], OFFICE: V3 = [1000, 0, 0], MUSEUM: V3 = [2000, 0, 0];
export const K_ = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
// fixed spots (relative to the set origin)
export const EASEL = { x: 0.75, z: -0.55, yaw: -0.35 };   // the studio easel; the canvas faces the lens side (+z), turned a little left
export const OVEN = { x: 2.9, z: -1.9 };
export const CRATE = { x: 0.5, z: -3.2 };
export const DESK = { x: 0.35, z: -0.4 };
// the museum's back wall (z = -2.6) and what hangs on it (x positions)
export const WALLZ = -2.6;
export const HANG = { pearl: -7.0, small: -3.2, emmaus: 1.2, own: 6.4, empty: 10.6 };

// ---------- palettes ----------
export type Pal = { hemiTop: string; hemiBot: string; hemi: number; amb: string; ambI: number; level: number; exp: number; bloom: number; fog: string; fogNear: number; fogFar: number; bg: string; sun: V3; sunCol: string; sunI: number };
const PALS: Record<PalId, Pal> = {
  // the attic studio by day: a big north window, cool sky light, a warm lamp
  studio: { hemiTop: '#C8D4E8', hemiBot: '#6A5440', hemi: 0.55, amb: '#FFF0DC', ambI: 0.18, level: 1.05, exp: 1.1, bloom: 0.38, fog: '#3A3028', fogNear: 10, fogFar: 40, bg: '#2A241E', sun: [-0.8, 0.5, 0.3], sunCol: '#DCE6FF', sunI: 2.4 },
  night: { hemiTop: '#4A5478', hemiBot: '#3A2818', hemi: 0.4, amb: '#FFC890', ambI: 0.14, level: 1.1, exp: 1.15, bloom: 0.5, fog: '#1E1810', fogNear: 8, fogFar: 30, bg: '#120E0A', sun: [-0.8, 0.5, 0.3], sunCol: '#7A8AC8', sunI: 0.5 },
  hoard: { hemiTop: '#4A5468', hemiBot: '#2A241E', hemi: 0.35, amb: '#B8C8E8', ambI: 0.1, level: 1.15, exp: 1.15, bloom: 0.5, fog: '#14161C', fogNear: 4, fogFar: 22, bg: '#0E1014', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  hall: { hemiTop: '#F0D8A8', hemiBot: '#5A3A20', hemi: 0.55, amb: '#FFE0B0', ambI: 0.2, level: 1.05, exp: 1.1, bloom: 0.5, fog: '#3A2414', fogNear: 8, fogFar: 30, bg: '#2A1A10', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  office: { hemiTop: '#8A9A88', hemiBot: '#3A3428', hemi: 0.42, amb: '#E8E0C8', ambI: 0.12, level: 1.1, exp: 1.12, bloom: 0.45, fog: '#1E201A', fogNear: 6, fogFar: 26, bg: '#181A14', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  museum: { hemiTop: '#E8ECF4', hemiBot: '#7A6A58', hemi: 0.62, amb: '#F4F0E8', ambI: 0.2, level: 1.05, exp: 1.08, bloom: 0.36, fog: '#5A5048', fogNear: 14, fogFar: 50, bg: '#3A342E', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  past: { hemiTop: '#E8D0A0', hemiBot: '#6A5030', hemi: 0.58, amb: '#F8E4C0', ambI: 0.2, level: 1.05, exp: 1.08, bloom: 0.42, fog: '#6A5434', fogNear: 12, fogFar: 46, bg: '#4A3A24', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
  hero: { hemiTop: '#FFF0D0', hemiBot: '#8A6A48', hemi: 0.7, amb: '#FFF4E0', ambI: 0.22, level: 1.05, exp: 1.12, bloom: 0.5, fog: '#6A5848', fogNear: 14, fogFar: 50, bg: '#4A3E32', sun: [0, 1, 0], sunCol: '#000000', sunI: 0 },
};
export const palette = (t: number): Pal => PALS[palIdOf(t)];

// ---------- camera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const st = (x: number, y: number, z: number) => K_(STUDIO, x, y, z), ho = (x: number, y: number, z: number) => K_(HOARD, x, y, z);
  const ha = (x: number, y: number, z: number) => K_(HALL, x, y, z), of = (x: number, y: number, z: number) => K_(OFFICE, x, y, z);
  const mu = (x: number, y: number, z: number) => K_(MUSEUM, x, y, z);
  const W = WALLZ, H = HANG;
  return [
    // S1 "To escape a death sentence,": wide on the painter at the easel, guards and a witness behind; a slow push
    { t: c(1), p: st(0.9, 1.55, 4.6), l: st(0.2, 1.15, -0.8), f: 50, cut: true, ap: 7, fd: 5 },
    { t: end(1), p: st(0.7, 1.5, 4.0), l: st(0.2, 1.15, -0.8), f: 48, ap: 7, fd: 4.4 },
    // S2 "he had to prove he was a fraud.": close on his face beside the canvas
    { t: c(2), p: st(-0.55, 1.45, 1.75), l: st(0.0, 1.38, -0.4), f: 44, cut: true, ap: 10, fd: 2.1 },
    { t: end(2), p: st(-0.45, 1.44, 1.45), l: st(0.0, 1.38, -0.4), f: 40, ap: 11, fd: 1.8 },
    // S3 "Back in 1945.": the dark store, torch beams sweeping crates; dolly forward
    { t: c(3), p: ho(0.2, 1.5, 5.5), l: ho(0.2, 1.2, -3), f: 54, cut: true, ap: 6, fd: 7 },
    { t: end(3), p: ho(0.2, 1.45, 4.4), l: ho(0.3, 1.2, -3), f: 52, ap: 6, fd: 6.5 },
    // S4 "Among Goering's stolen art, the Allies find a lost Vermeer:": the soldiers at the open crate; push to the painting
    { t: c(4), p: ho(0.1, 1.5, 1.6), l: ho(0.5, 1.05, -3.0), f: 50, cut: true, ap: 8, fd: 4.6 },
    { t: T.lost, p: ho(0.3, 1.4, 0.4), l: ho(0.5, 1.1, -3.1), f: 46, ap: 9, fd: 3.5 },
    { t: end(4), p: ho(0.45, 1.35, -0.2), l: ho(0.5, 1.15, -3.15), f: 42, ap: 10, fd: 3.0 },
    // S5 "a painting by the Dutch master behind Girl with a Pearl Earring.": the famous girl on a gallery wall; slow push
    { t: c(5), p: mu(H.pearl + 0.4, 1.6, W + 4.2), l: mu(H.pearl, 1.6, W), f: 46, cut: true, ap: 9, fd: 4.2 },
    { t: end(5), p: mu(H.pearl + 0.1, 1.6, W + 2.2), l: mu(H.pearl, 1.62, W), f: 42, ap: 10, fd: 2.2 },
    // S6 "Fewer than forty exist.": a few small paintings far apart along the wall; a slow truck
    { t: c(6), p: mu(H.small - 1.6, 1.55, W + 4.8), l: mu(H.small - 1.0, 1.5, W), f: 54, cut: true, ap: 7, fd: 4.8 },
    { t: end(6), p: mu(H.small + 0.2, 1.55, W + 4.8), l: mu(H.small + 0.8, 1.5, W), f: 54, ap: 7, fd: 4.8 },
    // S7 "It's traced to a Dutch painter.": the desk from the side; the file slapped down, the photo in it
    { t: c(7), p: of(-1.2, 1.7, 2.2), l: of(DESK.x, 0.85, DESK.z), f: 46, cut: true, ap: 9, fd: 3 },
    { t: end(7), p: of(-0.9, 1.6, 1.6), l: of(DESK.x, 0.85, DESK.z), f: 42, ap: 10, fd: 2.4 },
    // S8 "Selling a national treasure to the Nazis could mean death.": the painter in the chair under the lamp, the officer standing
    { t: c(8), p: of(-2.6, 1.35, 3.4), l: of(-0.1, 1.15, 0.0), f: 50, cut: true, ap: 8, fd: 3.6 },
    { t: end(8), p: of(-2.1, 1.3, 2.7), l: of(-0.1, 1.15, 0.0), f: 46, ap: 9, fd: 2.9 },
    // S9 "But he says: I didn't sell them a Vermeer.": close on the painter
    { t: c(9), p: of(-1.6, 1.25, 2.3), l: of(-0.75, 1.18, 0.55), f: 44, cut: true, ap: 11, fd: 2.0 },
    { t: end(9), p: of(-1.45, 1.24, 2.05), l: of(-0.75, 1.18, 0.55), f: 40, ap: 12, fd: 1.7 },
    // S10 "I painted it.": the two officers, stunned
    { t: c(10), p: of(-0.6, 1.55, 2.6), l: of(1.1, 1.35, -0.8), f: 46, cut: true, ap: 9, fd: 3.3 },
    { t: end(10), p: of(-0.5, 1.55, 2.4), l: of(1.1, 1.35, -0.8), f: 44, ap: 9, fd: 3.1 },
    // S11 "And the prized Vermeer in a Rotterdam museum? Mine too.": the supper scene, visitors before it; a slow push
    { t: c(11), p: mu(H.emmaus - 1.2, 1.55, W + 5.4), l: mu(H.emmaus, 1.5, W), f: 52, cut: true, ap: 7, fd: 5.4 },
    { t: end(11), p: mu(H.emmaus - 0.4, 1.55, W + 3.6), l: mu(H.emmaus, 1.55, W), f: 48, ap: 8, fd: 3.6 },
    // S12 "Nobody believes him.": the officers laugh
    { t: c(12), p: of(-0.4, 1.5, 2.3), l: of(1.1, 1.35, -0.8), f: 44, cut: true, ap: 9, fd: 3 },
    { t: end(12), p: of(-0.35, 1.5, 2.15), l: of(1.1, 1.35, -0.8), f: 44, ap: 9, fd: 2.9 },
    // S13 "So, under guard and in front of witnesses, he paints a brand-new one.": the studio wide, a slow arc
    { t: c(13), p: st(-1.6, 1.7, 4.4), l: st(0.2, 1.15, -0.9), f: 52, cut: true, ap: 7, fd: 4.8 },
    { t: end(13), p: st(0.4, 1.6, 4.2), l: st(0.3, 1.15, -0.9), f: 50, ap: 7, fd: 4.6 },
    // S14 "How did he fool everyone?": the new painting, close; he leans in from the side
    { t: c(14), p: st(EASEL.x - 0.5, 1.4, 1.5), l: st(EASEL.x, 1.35, EASEL.z), f: 44, cut: true, ap: 10, fd: 2.0 },
    { t: end(14), p: st(EASEL.x - 0.4, 1.4, 1.2), l: st(EASEL.x, 1.35, EASEL.z), f: 42, ap: 11, fd: 1.7 },
    // S15 "Critics had once called his own paintings worthless.": critics before his painting, he at the side
    { t: c(15), p: mu(H.own - 0.6, 1.5, W + 4.6), l: mu(H.own, 1.3, W + 0.8), f: 52, cut: true, ap: 8, fd: 4 },
    { t: end(15), p: mu(H.own - 0.3, 1.5, W + 3.9), l: mu(H.own, 1.3, W + 0.8), f: 50, ap: 8, fd: 3.4 },
    // S16 "The top Vermeer expert believed Vermeer had painted Bible scenes, though none had ever been found.": the expert at an empty frame
    { t: c(16), p: mu(H.empty - 2.4, 1.5, W + 4.4), l: mu(H.empty - 0.4, 1.4, W + 0.4), f: 50, cut: true, ap: 8, fd: 4.4 },
    { t: end(16), p: mu(H.empty - 1.3, 1.5, W + 3.4), l: mu(H.empty - 0.2, 1.45, W), f: 46, ap: 9, fd: 3.4 },
    // S17 "So he painted one.": night, the lamp, he paints the supper scene
    { t: c(17), p: st(-0.3, 1.5, 2.6), l: st(0.4, 1.25, -0.6), f: 46, cut: true, ap: 9, fd: 3 },
    { t: end(17), p: st(-0.25, 1.48, 2.3), l: st(0.4, 1.25, -0.6), f: 44, ap: 10, fd: 2.7 },
    // S18 "He painted over real three-hundred-year-old canvases,": the table, an old painting being scraped
    { t: c(18), p: st(-2.4, 1.7, 0.9), l: st(-2.4, 0.85, -1.2), f: 46, cut: true, ap: 10, fd: 2.3 },
    { t: end(18), p: st(-2.2, 1.6, 0.6), l: st(-2.4, 0.85, -1.2), f: 44, ap: 11, fd: 2.0 },
    // S19 "then baked them in his oven to age the paint in hours.": the oven, glowing, a canvas inside; he checks his watch
    { t: c(19), p: st(OVEN.x - 2.2, 1.45, OVEN.z + 3.8), l: st(OVEN.x - 0.5, 0.95, OVEN.z), f: 50, cut: true, ap: 8, fd: 3.9 },
    { t: end(19), p: st(OVEN.x - 1.9, 1.4, OVEN.z + 3.3), l: st(OVEN.x - 0.5, 0.95, OVEN.z), f: 48, ap: 9, fd: 3.4 },
    // S20 "The experts didn't see a fake.": the expert, loupe up, nose to the supper scene
    { t: c(20), p: mu(H.emmaus - 2.4, 1.5, W + 3.2), l: mu(H.emmaus - 0.4, 1.4, W + 0.3), f: 46, cut: true, ap: 9, fd: 2.6 },
    { t: end(20), p: mu(H.emmaus - 2.1, 1.5, W + 2.8), l: mu(H.emmaus - 0.4, 1.4, W + 0.3), f: 44, ap: 10, fd: 2.2 },
    // S21 "They saw proof they were right.": he throws up his arms; wider
    { t: c(21), p: mu(H.emmaus - 1.4, 1.45, W + 4.0), l: mu(H.emmaus - 0.4, 1.25, W + 0.4), f: 50, cut: true, ap: 8, fd: 3.6 },
    { t: end(21), p: mu(H.emmaus - 1.2, 1.4, W + 3.6), l: mu(H.emmaus - 0.4, 1.25, W + 0.4), f: 50, ap: 8, fd: 3.3 },
    // S22 "Goering got a forgery.": the panelled hall, he beams at the painting on its easel
    { t: c(22), p: ha(-0.2, 1.45, 3.1), l: ha(0.05, 1.2, 0.2), f: 48, cut: true, ap: 8, fd: 3 },
    { t: end(22), p: ha(-0.15, 1.42, 2.7), l: ha(0.05, 1.2, 0.2), f: 46, ap: 8, fd: 2.6 },
    // S23 "Holland got a hero.": the crowd in the gallery cheering him
    { t: c(23), p: mu(H.emmaus + 0.2, 1.4, W + 5.8), l: mu(H.emmaus, 1.2, W + 1.6), f: 52, cut: true, ap: 7, fd: 4.2 },
    { t: end(23), p: mu(H.emmaus + 0.1, 1.45, W + 5.2), l: mu(H.emmaus, 1.2, W + 1.6), f: 50, ap: 7, fd: 3.6 },
    // S24 "And proving he was a fraud saved his life.": back to the studio; he turns to us and winks; a slow pull back
    { t: c(24), p: st(0.1, 1.42, 1.6), l: st(0.1, 1.3, -0.5), f: 44, cut: true, ap: 10, fd: 1.9 },
    { t: T.saved, p: st(0.4, 1.5, 3.0), l: st(0.2, 1.25, -0.6), f: 48, ap: 8, fd: 3.4 },
    { t: DURATION, p: st(0.8, 1.7, 4.8), l: st(0.2, 1.2, -0.8), f: 50, ap: 7, fd: 5.2 },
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
const JOLTS: [number, number][] = [[T.traced, 0.012], [T.painted, 0.01], [T.mine, 0.01], [T.right, 0.01]];
export const camAt = (t: number) => {
  const ks = shotOf(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  let r = gg((k) => k.r ?? 0);
  for (const [tj, a] of JOLTS) { if (CUTW.has(tj)) continue; const u = (t - tj - 0.1) * BASE_FPS; if (u >= 0 && u < 4) { const k = a * (1 - u / 4); l[0] += k * Math.sin(u * 2.7); l[1] += k * Math.cos(u * 3.1); r += k * 0.4 * Math.sin(u * 2.1); } }
  // the store: a hand-held drift behind the torches
  const n = shotNo(t);
  if (n === 3 || n === 4) { p[1] += 0.01 * Math.sin(t * 2.3); r += 0.008 * Math.sin(t * 1.7); }
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r, ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.04 };
};
