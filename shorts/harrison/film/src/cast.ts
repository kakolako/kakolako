// Who stands where, with which face, at time t.
// ACTING.md: one strong face per phrase, changed on its word and held, with a head tilt.
// LOOK_MOTION.md: dead still between accents; every action is a slow wind-up, a short fast move, then a hold (act()).
// Ids carry the shot number, so the motion filter never blends poses across a cut. The narrator carries the story; a mouth
// moves only on a quoted line that character "says" (the narrator voices it), with talk().
import { CharSpec, FEET, PX } from './draw';
import { HARRISON_Y, HARRISON_M, HARRISON_O, HARRISON_COURT, WILLIAM, MOCKER, JUDGE, ASTRO3, KING, COOK, MASTER, TAR } from './chars';
import { T, V3, shotNo, clamp, lerp, HAR, HAR_SIDE, SHOP, HALL, CABIN, COOK_AT, shipWorld, s as ws, e as we } from './cues';

export type Actor = { id: string; spec: CharSpec; pos: V3; facing: 1 | -1; roll?: number; s?: number; noShadow?: boolean; lie?: boolean; air?: boolean; ground?: boolean; pivot?: number; deck?: 'boat' | 'gallery'; seated?: boolean };

type F = Partial<CharSpec>;
const MOOD: Record<string, F> = {
  smug: { eyes: 'half', mouth: 'smirk', brow: 0.25, headRot: -0.16, headDY: -2, look: 0.45, turn: 0.15 },
  proud: { eyes: 'half', mouth: 'grin', brow: -0.25, headRot: 0.22, headDY: -4, look: 0.25, lean: -0.04 },
  devious: { eyes: 'half', mouth: 'teeth', brow: 0.55, headRot: -0.12, headDY: 5, look: 0.1, turn: -0.05, lean: 0.12 },
  gloat: { eyes: 'arc', mouth: 'open', brow: -0.2, headRot: -0.28, headDY: -6 },
  worried: { eyes: 'dot', mouth: 'line', brow: -0.45, headRot: 0.14, headDY: 4, look: -0.85, turn: -0.3 },
  alarm: { eyes: 'ring', mouth: 'o', brow: -0.4, headRot: -0.1, headDY: -4, look: -0.8, turn: -0.25, lean: -0.05 },
  gulp: { eyes: 'dot', mouth: 'squiggle', brow: -0.55, headRot: 0.12, headDY: 6 },
  rage: { eyes: 'half', mouth: 'teeth', brow: 0.65, headRot: -0.22, headDY: 3, sq: -0.04 },
  brave: { eyes: 'half', mouth: 'line', brow: 0.4, headRot: -0.2, headDY: -5, look: 0.3 },
  defeated: { eyes: 'half', mouth: 'line', brow: -0.55, headRot: 0.26, headDY: 8, lean: 0.06 },
  beaming: { eyes: 'dot', mouth: 'grin', brow: -0.35, headRot: -0.14, headDY: -3, look: 0.35, turn: 0.15, blush: true },
  belly: { eyes: 'shut', mouth: 'open', brow: -0.3, headRot: -0.22, headDY: -5, blush: true },
  suspicion: { eyes: 'dot', mouth: 'line', brow: 0.15, headRot: -0.04, headDY: 0, look: 0.85, turn: 0.35 },
  scowl: { eyes: 'half', mouth: 'squiggle', brow: 0.6, headRot: 0.16, headDY: 5, look: 0.8, turn: 0.3 },
  intent: { eyes: 'half', mouth: 'line', brow: 0.5, headRot: 0.05, headDY: 3, look: 0.0 },
  puzzled: { eyes: 'dot', mouth: 'squiggle', brow: -0.45, headRot: 0.2, headDY: 4, look: 0 },
  bored: { eyes: 'line', mouth: 'line', brow: -0.1, headRot: 0.16, headDY: 3, look: 0 },
  grumble: { eyes: 'half', mouth: 'squiggle', brow: 0.35, headRot: 0.18, headDY: 4, look: -0.3 },
  // this film: the warm, quiet look of a man who knew all along; eyes up in wonder
  content: { eyes: 'arc', mouth: 'smile', brow: -0.2, headRot: 0.1, headDY: 5, look: 0 },
  awe: { eyes: 'dot', mouth: 'o', brow: -0.35, headRot: -0.06, headDY: -8, look: 0 },
};
const face = (m: string, extra: F = {}): F => ({ ...MOOD[m], ...extra });
// breathing only: a 1 px rise every ~3 s, nothing else (LOOK_MOTION rule 1)
const life = (t: number, ph: number, k = 1): F => ({ __life: true, headDY: k * 1.0 * Math.sin(t * 2.1 + ph) } as F);
const mix = (base: CharSpec, ...fs: F[]): CharSpec => {
  const out = { ...base } as Record<string, unknown>;
  const adds: F[] = [];
  for (const f of fs) { if ((f as Record<string, unknown>).__life) { adds.push(f); continue; } for (const [k, v] of Object.entries(f)) out[k] = v; }
  for (const f of adds) for (const [k, v] of Object.entries(f)) if (k !== '__life') out[k] = ((out[k] as number | undefined) ?? 0) + (v as number);
  return out as CharSpec;
};
// the face that is current at t: [start time, mood, extra]
const beats = (t: number, list: [number, string, F?][]): F => { let cur: F = {}; for (const [a, m, x] of list) if (t >= a) cur = face(m, x ?? {}); return cur; };
const ease = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
// act(t, at, wind, hit): an eased wind-up back to -0.18 over `wind` s ending at `at`, then a fast eased-out move to 1 in `hit` s
export const act = (t: number, at: number, wind = 0.3, hit = 0.14) => t < at - wind ? 0 : t < at ? -0.18 * ease((t - (at - wind)) / wind) : -0.18 + 1.18 * (1 - (1 - clamp((t - at) / hit)) ** 3);
// a quoted line: a new mouth every 2 frames from five drawings, closed about every 5th, only between a and b
const TALK = ['open', 'line', 'o', 'open', 'smile', 'line', 'open', 'o'] as const;
const talk = (t: number, a: number, b: number): F => (t >= a && t < b ? { mouth: TALK[Math.floor((t - a) * 15) % TALK.length] } : {});
// a laugh you can see: the body bounces 3 px on a 5-frame beat
const bounce = (t: number, a: number, b: number, k = 3): F => (t >= a && t < b ? { bodyY: -k * Math.abs(Math.sin((t - a) * Math.PI * 6)) } : {});

// where a card's mitten is in the world (the limb maths of draw.ts: shoulders at body x 90/166, y 220, arm 80 px; body x 128 is
// the card centre line, FEET the soles), on the card that faces the camera
export const handWorld = (a: Actor, cam: V3, side: 'L' | 'R', fwd = 0.03): V3 => {
  const sp = a.spec as unknown as { armL: number; armR: number; bodyY?: number };
  const [hx, hy] = side === 'L' ? [90 + Math.sin(-sp.armL) * 80, 220 + Math.cos(-sp.armL) * 80 + (sp.bodyY ?? 0)] : [166 + Math.sin(sp.armR) * 80, 220 + Math.cos(sp.armR) * 80 + (sp.bodyY ?? 0)];
  const yaw = Math.atan2(cam[0] - a.pos[0], cam[2] - a.pos[2]); const s = a.s ?? 1;
  const right = ((hx - 128) / PX) * s, up = ((FEET - hy) / PX) * s;
  return [a.pos[0] + Math.cos(yaw) * right + Math.sin(yaw) * fwd, a.pos[1] + up, a.pos[2] - Math.sin(yaw) * right + Math.cos(yaw) * fwd];
};
const P = (o: V3, x: number, z: number, y = 0): V3 => [o[0] + x, o[1] + y, o[2] + z];
// poses
const WATCH_UP = (k = 0): F => ({ armR: -1.62 - 0.18 * k, bendR: 26, handFront: true, armL: 0.22, bendL: 18 });   // the watch held in front of the chest, right hand
const CLASPED: F = { armR: -0.48, bendR: 30, handFront: true, armL: -0.48, bendL: 30 };                            // hands together at the waist, pleading

// the hall line-up behind the table: [mocker, judge, third]
const BOARD: [V3, V3, V3] = [P(HALL, -0.72, -2.3), P(HALL, 0.0, -2.55), P(HALL, 0.72, -2.3)];

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t);
  const out: Actor[] = [];
  const id = (x: string) => x + '_' + n;
  switch (n) {
    case 2: { // "Britain's astronomers studied the Moon": the third astronomer at the refractor's eyepiece, pleased with himself on "Moon"
      out.push({ id: id('astro'), pos: P(HALL, -1.32, -2.9), facing: 1, spec: mix(ASTRO3, beats(t, [[0, 'intent', { look: -0.9, turn: -0.35, eyes: 'line' }], [T.moon, 'smug', { look: -0.6, turn: -0.3 }]]),
        { armL: lerp(1.05, 1.15, act(t, T.moon, 0.25, 0.14)), bendL: 50, armR: 0.3 }, life(t, 0.3)) });
      break;
    }
    case 3: { // "A carpenter just checked his watch.": the old carpenter, the watch already in his hand; a small lift on "checked", a knowing look on "watch"
      out.push({ id: id('har'), pos: HAR_SIDE, facing: 1, spec: mix(HARRISON_O, beats(t, [[0, 'intent', { look: -0.15, headDY: 6 }], [T.watch, 'content', { look: 0.25, headDY: 2, eyes: 'half', mouth: 'smirk' }]]),
        WATCH_UP(act(t, T.checked, 0.25, 0.14)), life(t, 0.4)) });
      break;
    }
    case 4: { // "sailors couldn't tell how far east or west they were": the master at the chart, eyes darting east, then west
      out.push({ id: id('master'), pos: P(CABIN, -0.3, -2.12), facing: 1, spec: mix(MASTER, beats(t, [[0, 'intent', { look: 0.1 }], [T.east, 'suspicion', { look: 0.9, turn: 0.35 }], [T.west, 'suspicion', { look: -0.9, turn: -0.35 }], [ws(30), 'puzzled', { sweat: true }]]),
        { armR: 1.0, bendR: 34, armL: 0.25 }, life(t, 0.8)) });
      break;
    }
    case 6: { // the Act and the gold, no one in frame
      break;
    }
    case 7: { // "But the judges were astronomers, sure the answer was in the stars.": three wigs; all three look up on "stars"
      const S = T.stars;
      out.push({ id: id('mocker'), pos: BOARD[0], facing: 1, spec: mix(MOCKER, beats(t, [[0, 'smug', { look: 0.3 }], [S, 'awe']]), { armL: 0.3, armR: 0.3 }, life(t, 1.3)) });
      out.push({ id: id('judge'), pos: BOARD[1], facing: 1, spec: mix(JUDGE, beats(t, [[0, 'proud', { look: 0 }], [T.sure, 'smug', { look: 0.1 }], [S + 0.04, 'awe']]), { armL: 0.9, armR: 0.9, bendL: 110, bendR: 110, handFront: true }, life(t, 0.1)) });
      out.push({ id: id('astro'), pos: BOARD[2], facing: 1, spec: mix(ASTRO3, beats(t, [[0, 'bored', { look: -0.3 }], [S + 0.08, 'awe']]), { armL: 0.3, armR: 0.3 }, life(t, 0.7)) });
      break;
    }
    case 8: { // "The carpenter disagreed.": young Harrison behind his bench; one raised finger on "disagreed"
      const up = act(t, T.disagreed, 0.28, 0.14);
      out.push({ id: id('har'), pos: HAR, facing: 1, spec: mix(HARRISON_Y, beats(t, [[0, 'intent', { look: 0.2 }], [T.disagreed, 'brave', { look: 0.35 }]]),
        { armR: lerp(0.3, 2.45, up), bendR: lerp(20, 58, up), armL: 0.25 }, life(t, 0.4)) });
      break;
    }
    case 9: { // "Carry London's time in a box": he holds the box clock up; looks to the window on "sun"
      const lift = act(t, T.carry, 0.25, 0.16);
      out.push({ id: id('har'), pos: HAR, facing: 1, spec: mix(HARRISON_Y, beats(t, [[0, 'intent', { look: 0.3 }], [T.box, 'proud', { look: 0.5 }], [T.sun, 'beaming', { look: -0.85, turn: -0.35 }]]),
        { armL: lerp(0.3, 1.85, lift), bendL: lerp(20, 46, lift), armR: 0.25 }, life(t, 0.4)) });
      break;
    }
    case 10: { // "One astronomer laughed, 'A clock? On a rolling ship? It'll be wrong by dinner.'"
      const L = T.laughed;
      out.push({ id: id('mocker'), pos: P(HALL, -0.95, -2.35), facing: 1, spec: mix(MOCKER, beats(t, [[0, 'smug', { look: 0.6 }], [L, 'belly'], [T.clockQ, 'gloat', { look: 0.5 }], [T.rolling, 'devious', { look: 0.6 }], [T.wrong, 'belly']]),
        talk(t, ws(83), we(93)), bounce(t, L, ws(83)), bounce(t, T.wrong, 99),
        { armR: lerp(0.3, -0.55, act(t, L, 0.25, 0.14)), bendR: 40, handFront: true, armL: lerp(0.3, 1.9, act(t, T.clockQ, 0.25, 0.14)), bendL: 70 }, life(t, 1.3)) });
      out.push({ id: id('judge'), pos: P(HALL, -0.2, -2.6), facing: 1, spec: mix(JUDGE, beats(t, [[0, 'smug', { look: -0.6, turn: -0.2 }], [T.wrong + 0.05, 'gloat', { headRot: 0.22 }]]), bounce(t, T.wrong + 0.05, 99, 2), { armL: 0.3, armR: 0.3 }, life(t, 0.1)) });
      break;
    }
    case 11: { // "And at first, they were right. The giant clocks drifted,": greyer now, hand to his chin; a gulp on "drifted"
      out.push({ id: id('har'), pos: P(SHOP, -1.0, -3.1), facing: 1, spec: mix(HARRISON_M, beats(t, [[0, 'intent', { look: -0.5, turn: -0.2 }], [T.drifted, 'gulp', { look: -0.6, sweat: true }]]),
        { armR: lerp(-2.3, -2.45, act(t, T.drifted, 0.25, 0.14)), bendR: 34, handFront: true, armL: 0.25 }, life(t, 0.4)) });
      break;
    }
    case 13: { // "The carpenter got older and poorer, and kept building.": his hair goes white on "older"; head down on "poorer"; back at the file on "kept"
      const file = t > T.kept ? 0.5 + 0.5 * Math.sin((t - T.kept) * Math.PI * 3.2 - Math.PI / 2) : 0;
      out.push({ id: id('har'), pos: HAR, facing: 1, spec: mix(t < T.older ? HARRISON_M : HARRISON_O, beats(t, [[0, 'bored', { look: 0.1 }], [T.older, 'gulp', { look: 0.25 }], [T.poorer, 'defeated'], [T.kept, 'intent', { look: 0.35, headDY: 6 }]]),
        { armR: lerp(1.22, 1.36, file), bendR: 30, armL: 1.18, bendL: 30 }, life(t, 0.4)) });
      break;
    }
    case 15: { // "with a clock that fit in one hand.": William holds it up on "clock"
      const lift = act(t, T.clock2, 0.25, 0.16);
      out.push({ id: id('will'), pos: P(CABIN, 0.05, -2.2), facing: 1, spec: mix(WILLIAM, beats(t, [[0, 'intent', { look: 0.4 }], [T.clock2, 'proud', { look: 0.6, turn: 0.2 }]]),
        { armR: lerp(0.3, 1.72, lift), bendR: lerp(20, 44, lift), armL: 0.25 }, life(t, 0.6)) });
      break;
    }
    case 17: { // "It was off by five seconds.": William beams; the ship's master behind him can't believe it
      out.push({ id: id('will'), pos: P(CABIN, 0.25, -2.2), facing: 1, spec: mix(WILLIAM, beats(t, [[0, 'intent', { look: 0.5 }], [T.five, 'beaming']]), { armR: 1.72, bendR: 44, armL: 0.25 }, life(t, 0.6)) });
      out.push({ id: id('master'), pos: P(CABIN, -0.5, -2.5), facing: 1, spec: mix(MASTER, beats(t, [[0, 'suspicion', { look: 0.8 }], [T.five + 0.1, 'alarm', { look: 0.8, turn: 0.3 }]]), { armL: 0.3, armR: lerp(0.3, 0.9, act(t, T.five + 0.15, 0.25, 0.14)), bendR: 40 }, life(t, 0.8)) });
      break;
    }
    case 18: { // "The judges still wouldn't pay. 'Do it again. Take it apart. Build two more.'": over Harrison's shoulder; the head judge jabs a finger on each order
      const j1 = act(t, T.doAgain, 0.25, 0.12), j2 = act(t, T.apart, 0.22, 0.12), j3 = act(t, T.build, 0.22, 0.12);
      const jab = t < T.apart - 0.22 ? j1 : t < T.build - 0.22 ? 1 - 0.35 * (j2 < 0 ? -j2 : 0) : 1;
      out.push({ id: id('har'), pos: P(HALL, 1.35, -0.25), facing: 1, spec: mix(HARRISON_COURT, { back: true, armL: 0.25, armR: 0.25 }) });
      out.push({ id: id('judge'), pos: BOARD[1], facing: 1, spec: mix(JUDGE, beats(t, [[0, 'scowl', { look: 0.4 }], [T.doAgain, 'grumble', { look: 0.45 }], [T.apart, 'rage', { look: 0.4 }], [T.build, 'devious', { look: 0.45 }]]),
        talk(t, T.doAgain, we(160)), { armR: lerp(0.35, 1.25, jab) + (t > T.build ? 0.25 * act(t, T.build, 0.2, 0.1) : 0), bendR: 30, armL: 0.3 }, life(t, 0.1)) });
      out.push({ id: id('mocker'), pos: BOARD[0], facing: 1, spec: mix(MOCKER, beats(t, [[0, 'smug', { look: 0.6 }], [T.build, 'gloat']]), { armL: 0.9, armR: 0.9, bendL: 110, bendR: 110, handFront: true }, life(t, 1.3)) });
      out.push({ id: id('astro'), pos: BOARD[2], facing: 1, spec: mix(ASTRO3, beats(t, [[0, 'bored', { look: 0.5 }]]), { armL: 0.3, armR: 0.3 }, life(t, 0.7)) });
      break;
    }
    case 23: { // "At almost eighty, he begged the King, who tested it himself.": the King peers at the watch; Harrison, hands clasped
      const lift = act(t, T.tested, 0.25, 0.16);
      out.push({ id: id('king'), pos: P(HALL, -0.5, -2.3), facing: 1, spec: mix(KING, beats(t, [[0, 'bored', { look: 0.6 }], [T.tested, 'suspicion', { look: 0.75, turn: 0.15 }], [T.himself, 'proud', { look: 0.55 }]]),
        { armR: lerp(1.45, 1.95, lift), bendR: 22, handFront: true, armL: 0.3 }, life(t, 0.5)) });
      out.push({ id: id('har'), pos: P(HALL, 0.72, -2.2), facing: 1, spec: mix(HARRISON_COURT, beats(t, [[0, 'bored', { look: -0.4 }], [T.begged, 'worried', { look: -0.85 }], [T.himself, 'worried', { look: -0.6, brow: -0.2 }]]), CLASPED, life(t, 0.4)) });
      break;
    }
    case 24: { // "Parliament finally paid.": the purse on the table; a tired, quiet smile
      out.push({ id: id('har'), pos: P(HALL, 0.62, -2.22), facing: 1, spec: mix(HARRISON_COURT, beats(t, [[0, 'bored', { look: -0.2 }], [T.paid, 'content', { look: -0.15 }]]), { armL: 0.25, armR: 0.3 }, life(t, 0.4)) });
      break;
    }
    case 26: { // "and called it 'our trusty friend.'": Cook on his quarterdeck with K1 at his chest; his own words, with a grin
      const p = shipWorld(COOK_AT, t);
      out.push({ id: id('cook'), pos: p, facing: 1, spec: mix(COOK, beats(t, [[0, 'intent', { look: -0.1, headDY: 5 }], [ws(229), 'proud', { look: 0.4 }], [T.friend, 'beaming', { look: 0.45 }]]),
        talk(t, ws(229), we(231)), WATCH_UP(act(t, ws(229), 0.25, 0.14)), life(t, 0.9)) });
      out.push({ id: id('tar'), pos: shipWorld([-15.6, COOK_AT[1], -1.2], t), facing: 1, spec: mix(TAR, face('intent', { look: -0.6 }), { armL: 1.45, bendL: 30, armR: 1.4, bendR: 30 }, life(t, 1.7)) });
      break;
    }
    case 27: { // "They looked up at the stars.": the three, faces up
      out.push({ id: id('mocker'), pos: BOARD[0], facing: 1, spec: mix(MOCKER, face('awe'), { armL: 0.3, armR: 0.3 }, life(t, 1.3)) });
      out.push({ id: id('judge'), pos: BOARD[1], facing: 1, spec: mix(JUDGE, face('awe', { mouth: 'line' }), { armL: 0.9, armR: 0.9, bendL: 110, bendR: 110, handFront: true }, life(t, 0.1)) });
      out.push({ id: id('astro'), pos: BOARD[2], facing: 1, spec: mix(ASTRO3, face('awe'), { armL: 0.3, armR: 0.3 }, life(t, 0.7)) });
      break;
    }
    case 28: { // "He looked down at his watch.": the old man, first light; head down on "down", a quiet smile on "watch"
      out.push({ id: id('har'), pos: HAR_SIDE, facing: 1, spec: mix(HARRISON_O, beats(t, [[0, 'bored', { look: 0.3, headDY: 0 }], [T.down, 'intent', { look: -0.1, headDY: 8, brow: 0.1 }], [T.watch2, 'content']]), WATCH_UP(0), life(t, 0.4)) });
      break;
    }
  }
  return out;
}
export const _c = [HARRISON_COURT, lerp];
