// Who stands where, with which face, at time t.
// ACTING.md: one strong face per phrase, changed on its word and held, with a head tilt.
// LOOK_MOTION.md: dead still between accents; every action is a slow wind-up, a short fast move, then a hold (act()).
// Ids carry the shot number, so the motion filter never blends poses across a cut. The narrator carries the story; a mouth
// moves only on a quoted line that character "says" (the narrator voices it), with talk().
import { CharSpec, FEET, PX } from './draw';
import { BOSSMAN, BOSSKIT, CREW1, CREW2, CREW3, GUARD, FARMER, DET1, DET2, PRISONER } from './chars';
import { T, V3, shotNo, clamp, lerp, cutOf, OFFICE, LOBBY, WOODS, LAB, CELL, CITY, DUMP, BIN, stairY } from './cues';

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
// a steady walk: legs swing about 17 degrees each way on a step every `per` s; the body never lifts (LOOK_MOTION rule 5)
const walk = (t: number, ph = 0, per = 0.5): F => { const w = Math.sin(((t + ph) / per) * Math.PI); return { legL: 0.05 + 0.3 * w, legR: -0.05 - 0.3 * w, armL: 0.3 - 0.12 * w, armR: 0.3 + 0.12 * w, headDY: 0.6 * Math.abs(w) }; };

// the landowner's path through the woods (x 592.5), walking toward -z at 0.62 m/s in S19
export const farmerZ = (t: number) => 6.6 - 0.62 * (t - cutOf(19));

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t);
  const out: Actor[] = [];
  const id = (x: string) => x + '_' + n;
  const c0 = cutOf(n);
  const O = OFFICE, L = LOBBY, B = LAB, C = CELL, D = DUMP, Y = CITY;
  switch (n) {
    case 5: { // "So one man rented an office upstairs": at his desk by the window, smug; a sly look at us on "upstairs"
      out.push({ id: id('man'), pos: P(O, -0.35, -1.25), facing: 1, spec: mix(BOSSMAN, beats(t, [[0, 'intent', { look: -0.5 }], [T.upstairs, 'smug', { look: 0.3 }]]), { armL: 0.35, armR: 0.35 }, life(t, 0.3)) });
      break;
    }
    case 6: { // "and posed as a diamond dealer.": the loupe up to his eye
      const up = act(t, T.posed - 0.1, 0.3, 0.16);
      out.push({ id: id('man'), pos: P(O, 0.2, -1.05), facing: -1, spec: mix(BOSSMAN, beats(t, [[0, 'intent', { look: 0.2 }], [T.dealer, 'smug', { look: 0.1, eyes: 'half' }]]),
        { armR: lerp(0.5, 2.55, up), bendR: lerp(20, 95, up), propR: 'loupe', armL: 0.35 }, life(t, 0.3)) });
      break;
    }
    case 7: { // "For years he chatted with the guards": leaning on the desk; the guard laughs at his joke
      out.push({ id: id('man'), pos: P(L, 0.55, -0.65), facing: 1, spec: mix(BOSSMAN, beats(t, [[0, 'beaming', { look: 0.4 }], [T.chatted, 'smug', { look: 0.4 }]]), talk(t, T.years, T.chatted + 0.3),
        { armR: 1.15, bendR: 60, armL: 0.3, lean: 0.08 }, life(t, 0.3)) });
      out.push({ id: id('grd'), pos: P(L, 1.75, -2.05), facing: -1, spec: mix(GUARD, beats(t, [[0, 'content', { look: -0.4 }], [T.chatted + 0.15, 'belly']]), bounce(t, T.chatted + 0.15, T.chatted + 1.2, 2.5),
        { armL: 0.5, armR: 0.5 }, life(t, 0.8)) });
      break;
    }
    case 8: { // the pen in his pocket: he stands at the boxes, looking about, innocent
      out.push({ id: id('man'), pos: [2.3, 0, -0.4], facing: -1, spec: mix(BOSSMAN, { penCam: true }, beats(t, [[0, 'bored', { look: -0.3 }], [T.secretly, 'smug', { look: 0.6 }]]), { armL: 0.35, armR: 0.35 }, life(t, 0.3)) });
      break;
    }
    case 9: { // "his crew went down.": four backs down the stairs, torches out
      const k = t - c0;
      const row: [string, typeof CREW1, number, number][] = [['c1', CREW1, -0.45, 11.5], ['c2', CREW2, 0.5, 12.1], ['c3', CREW3, -0.3, 12.7], ['boss', BOSSKIT, 0.45, 13.3]];
      for (const [nm, sp, x, z0] of row) { const z = z0 - 0.75 * k; out.push({ id: id(nm), pos: [x, stairY(z), z], facing: x < 0 ? 1 : -1, spec: mix(sp, { back: true, armR: 1.35, bendR: 25, propR: 'flashlight', armL: 0.3 }, walk(t, z0, 0.55)) }); }
      break;
    }
    case 10: { // "Hairspray.": on a stepladder under the sensor, the can up
      const up = act(t, T.heat, 0.3, 0.14);
      out.push({ id: id('c1'), pos: [-0.72, 0.95, 7.55], facing: 1, spec: mix(CREW1, beats(t, [[0, 'intent', { look: 0.3, headDY: -6 }], [T.hairspray, 'devious', { look: 0.3, headDY: -6 }]]),
        { armR: lerp(0.6, 2.75, up), bendR: 20, propR: 'spray', armL: 0.4, lean: -0.05 }, life(t, 0.2)) });
      break;
    }
    case 11: { // "Black tape.": the hand slaps tape over the light sensor
      const up = act(t, T.black - 0.05, 0.25, 0.12);
      out.push({ id: id('c2'), pos: [-1.15, 0, 6.72], facing: -1, spec: mix(CREW2, beats(t, [[0, 'intent', { look: -0.3 }], [T.black, 'smug', { look: -0.2 }]]),
        { armL: lerp(0.5, 2.15, up), bendL: 30, propL: up < 0.9 ? 'tape' : 'none', armR: 0.4 }, life(t, 0.6)) });
      break;
    }
    case 12: { // "Plastic bags.": up on tiptoe, the bag going over the camera
      const up = act(t, T.plastic - 0.1, 0.25, 0.14);
      out.push({ id: id('c3'), pos: [1.2, 0, 9.4], facing: 1, spec: mix(CREW3, beats(t, [[0, 'intent', { look: 0.4, headDY: -5 }], [T.plastic, 'devious', { look: 0.4, headDY: -5 }]]),
        { armR: lerp(0.6, 2.7, up), bendR: 25, armL: lerp(0.4, 2.5, up), bendL: 25 }, life(t, 1.0)) });
      break;
    }
    case 13: { // "The three-ton steel door?": the crew before it, torches up; they gape as it swings
      const row: [string, typeof CREW1, number, number][] = [['c1', CREW1, -1.2, 7.65], ['c2', CREW2, -0.5, 8.85], ['boss', BOSSKIT, -0.05, 9.45], ['c3', CREW3, 1.0, 9.3]];
      for (const [nm, sp, x, z] of row) out.push({ id: id(nm), pos: [x, 0, z], facing: x < 0 ? 1 : -1, spec: mix(sp, { back: true, armR: 1.4, bendR: 25, propR: 'flashlight', armL: 0.3, headDY: -3 }) });
      break;
    }
    case 15: { // "Police called it the heist of the century.": the detective holds up the paper at the taped door
      out.push({ id: id('det'), pos: [0.2, 0, 7.55], facing: -1, spec: mix(DET1, beats(t, [[0, 'awe', { look: 0.2 }], [T.century, 'gulp', { look: 0.3 }]]),
        { armL: 1.25, bendL: 60, armR: 1.25, bendR: 60, propL: 'newspaper', paperHead: 'DE ANTWERPSE KOERIER', paperTxt: 'HEIST OF THE/CENTURY' } as Partial<typeof DET1>, life(t, 0.4)) });
      break;
    }
    case 16: { // "a bag full of evidence.": shoving the last bag into the boot, glancing round
      const shove = act(t, T.problem, 0.3, 0.14);
      out.push({ id: id('c2'), pos: P(Y, 2.55, -2.75), facing: -1, spec: mix(CREW2, { coat: '#3A3A48', hat: 'cap' }, beats(t, [[0, 'intent', { look: -0.4 }], [T.evidence, 'gulp', { look: 0.7, turn: 0.3 }]]),
        { armL: lerp(0.9, 1.9, shove), bendL: 30, armR: lerp(0.9, 1.7, shove), bendR: 30, lean: 0.15 }, life(t, 0.5)) });
      break;
    }
    case 19: { // "the man who owned those woods went for a walk.": strolling toward us, content
      const z = farmerZ(t);
      out.push({ id: id('frm'), pos: [WOODS[0] - 7.5, 0, z], facing: 1, spec: mix(FARMER, beats(t, [[0, 'content', { look: 0.2 }], [T.walk, 'bored', { look: 0.4 }]]), { propR: 'stick', armR: 0.7, bendR: 30 }, walk(t, 0.1, 0.55)) });
      break;
    }
    case 20: { // "Sick of people dumping trash on his land,": he stops dead at the bags; fury builds
      out.push({ id: id('frm'), pos: P(D, -1.0, 0.45), facing: 1, spec: mix(FARMER, beats(t, [[0, 'puzzled', { look: 0.6 }], [T.sick, 'scowl', { look: 0.6 }], [T.trash, 'rage', { look: 0.5, steam: true } as F]]),
        { propR: 'stick', armR: lerp(0.7, 1.8, act(t, T.trash, 0.3, 0.14)), bendR: 30, armL: 0.4 }, life(t, 0.3)) });
      break;
    }
    case 21: { // "he called the police.": the phone to his ear, jabbing at it
      const jab = Math.max(0, Math.sin((t - c0) * 10)) * clamp((t - c0 - 0.3) / 0.2);
      out.push({ id: id('frm'), pos: P(D, -1.0, 1.3), facing: 1, spec: mix(FARMER, face('rage', { look: 0.2 }), { armL: 2.35, bendL: 110, propL: 'nokia', armR: 1.5 + 0.12 * jab, bendR: 60 }, life(t, 0.3)) });
      break;
    }
    case 22: { // "Inside the bags, detectives found receipts,": laying them out under the lamp
      out.push({ id: id('d2'), pos: P(B, 0.35, -1.55), facing: -1, spec: mix(DET2, beats(t, [[0, 'intent', { look: 0.1, headDY: 4 }], [T.receipts, 'suspicion', { look: 0.5 }]]),
        { armL: 1.35, bendL: 40, armR: 1.35, bendR: 40, lean: 0.12 }, life(t, 0.3)) });
      out.push({ id: id('d1'), pos: P(B, -0.95, -1.35), facing: 1, spec: mix(DET1, beats(t, [[0, 'bored', { look: 0.4 }], [T.receipts, 'suspicion', { look: 0.6 }]]), { armL: 0.6, bendL: 70, armR: 0.6, bendR: 70 }, life(t, 0.8)) });
      break;
    }
    case 23: { // "DNA on the sandwich": the gloved swab over the bag
      const up = act(t, T.dna - 0.1, 0.25, 0.14);
      out.push({ id: id('d2'), pos: P(B, 0.55, -1.45), facing: -1, spec: mix(DET2, beats(t, [[0, 'intent', { look: 0.1, headDY: 5 }], [T.sandwich3, 'smug', { look: 0.4 }]]),
        { armL: lerp(1.0, 1.6, up), bendL: 40, propL: 'swab', armR: 0.4, lean: 0.12 }, life(t, 0.3)) });
      break;
    }
    case 24: { // "pointing straight to the man upstairs.": the loupe down; the smile drops on "upstairs"
      out.push({ id: id('man'), pos: P(O, 0.2, -1.05), facing: -1, spec: mix(BOSSMAN, beats(t, [[0, 'smug', { look: 0.1 }], [T.upstairs2, 'alarm', { look: 0.0, turn: 0 }]]),
        { armR: 1.2, bendR: 70, propR: 'loupe', armL: 0.35 }, life(t, 0.3)) });
      break;
    }
    case 25: { // "he walked back into the building, and they arrested him.": up to the turnstile; the detectives close in
      const z = Math.min(-0.7, -2.6 + 0.85 * (t - c0)), stop = z >= -0.7;
      out.push({ id: id('man'), pos: P(L, -0.7, z), facing: 1, spec: mix(BOSSMAN, beats(t, [[0, 'smug', { look: 0.2 }], [T.arrested, 'alarm', { look: -0.6, turn: -0.2 }]]), stop ? {} : walk(t, 0.2, 0.55), life(t, 0.3)) });
      const s1 = act(t, T.arrested - 0.45, 0.3, 0.3);
      out.push({ id: id('d1'), pos: P(L, lerp(-2.4, -1.55, s1), -0.45), facing: 1, spec: mix(DET1, beats(t, [[0, 'intent', { look: 0.4 }], [T.arrested, 'smug', { look: 0.4 }]]), { armR: lerp(0.4, 1.4, s1), bendR: 40, propR: 'cuffs', armL: 0.35 }, life(t, 0.6)) });
      out.push({ id: id('d2'), pos: P(L, lerp(0.9, 0.2, s1), -0.55), facing: -1, spec: mix(DET2, { outfit: 'suit', coat: '#4A4E5A', glasses: false } as F, beats(t, [[0, 'intent', { look: -0.4 }], [T.arrested, 'scowl', { look: -0.4 }]]), { armL: lerp(0.4, 1.3, s1), bendL: 40, armR: 0.35 }, life(t, 1.0)) });
      break;
    }
    case 26: { // "Ten years in prison.": behind the bars as they slide shut
      out.push({ id: id('man'), pos: P(C, 0, -1.25), facing: 1, spec: mix(PRISONER, beats(t, [[0, 'defeated', { look: 0 }], [T.prison, 'gulp', { look: 0 }]]), { armL: 0.3, armR: 0.3 }, life(t, 0.3)) });
      break;
    }
    case 29: { // "He lost to a guy who hated litter.": he picks a crisp packet off the path and drops it in the bin; content
      const lift = act(t, T.guy, 0.3, 0.2), drop = act(t, T.hated + 0.1, 0.25, 0.14);
      out.push({ id: id('frm'), pos: [BIN[0] - 0.62, 0, BIN[2] + 0.2], facing: 1, spec: mix(FARMER, beats(t, [[0, 'scowl', { look: 0.5, headDY: 6 }], [T.hated, 'content', { look: 0.3 }]]),
        { armR: lerp(lerp(0.3, 1.5, lift), 1.15, drop), bendR: 30, propR: t < T.hated + 0.18 ? 'packet' : 'none', armL: 0.3, propL: 'stick' }, life(t, 0.3)) });
      break;
    }
  }
  return out;
}
export const _c = [CELL];
