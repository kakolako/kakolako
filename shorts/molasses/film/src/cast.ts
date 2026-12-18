// Who stands where, with which face, at time t.
// ACTING.md: one strong face per phrase, changed on its word and held, with a head tilt.
// LOOK_MOTION.md: dead still between accents; every action is a slow wind-up, a short fast move, then a hold (act()).
// Ids carry the shot number, so the motion filter never blends poses across a cut. The narrator carries the story; a mouth
// moves only on a quoted line that character "says" (the narrator voices it), with talk().
import { CharSpec, FEET, PX } from './draw';
import { KID, KID2, KID3, BOSS, WORKER, PAINTER, DOCK, DOCK2, JUDGE, LAWYER, RESCUER, OLDKID } from './chars';
import { T, V3, shotNo, clamp, lerp, cutOf, OFFICE, COURT, SEAM, TR, tankPt } from './cues';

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

// a spot on the ground at the tank's foot, `out` metres outside the wall, `da` radians round from the street-facing seam
const at = (da: number, out: number, y = 0): V3 => tankPt(SEAM + da, y, TR + out);
// a run: a step every 4 frames, a little head bob, arms pumping
const run = (t: number, ph = 0): F => { const w = Math.sin(((t + ph) / 0.27) * Math.PI); return { legL: 0.05 + 0.5 * w, legR: -0.05 - 0.5 * w, armL: 0.9 - 0.5 * w, armR: 0.9 + 0.5 * w, bendL: 60, bendR: 60, headDY: 1.5 * Math.abs(w), lean: -0.05 }; };

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t);
  const out: Actor[] = [];
  const id = (x: string) => x + '_' + n;
  const c0 = cutOf(n);
  switch (n) {
    case 3: { // "Imagine it's January. You're a kid in Boston,": walking up the sidewalk, curious; he looks round at us on "kid"
      out.push({ id: id('kid'), pos: [-6.0, 0, 1.6 - 0.8 * (t - c0)], facing: -1, s: 0.78,
        spec: mix(KID, beats(t, [[0, 'intent', { look: -0.4 }], [T.kid, 'beaming', { look: 0.2 }], [T.boston, 'puzzled', { look: -0.6, turn: -0.2 }]]), walk(t, 0.1, 0.45), life(t, 0.3)) });
      break;
    }
    case 4: { // over the kid's shoulder: he stops and looks up at the tank
      out.push({ id: id('kid'), pos: [-4.75, 0, -0.55], facing: 1, s: 0.78, spec: mix(KID, { back: true, armL: 0.25, armR: 0.25, headDY: -4 }) });
      out.push({ id: id('mom'), pos: [-6.6, 0, -9], facing: 1, spec: mix(KID2, face('bored', { look: 0.4 }), walk(t, 0.3, 0.5), life(t, 0.8)) });
      break;
    }
    case 6: { // "The company says it's perfectly safe.": the boss pats the tank twice, proud; smug on "safe"
      const pat = act(t, T.company + 0.1, 0.25, 0.1) - clamp((t - T.company - 0.35) / 0.2) + act(t, T.safe, 0.22, 0.1) * (t > T.safe - 0.25 ? 1 : 0);
      out.push({ id: id('boss'), pos: at(0.12, 0.85), facing: -1, spec: mix(BOSS, beats(t, [[0, 'proud', { look: -0.4 }], [T.safe, 'smug', { look: 0.3 }]]),
        { armL: 1.6 + 0.25 * clamp(pat, -0.2, 1), bendL: 35, armR: 0.35 }, life(t, 0.4)) });
      break;
    }
    case 7: { // the kid under the seam, a stick held up to the drip; he looks up
      out.push({ id: id('kid'), pos: at(-0.02, 0.6), facing: 1, s: 0.78, spec: mix(KID, beats(t, [[0, 'intent', { look: 0.3, headDY: -4 }], [T.scoop, 'beaming', { look: 0.3 }]]),
        { armR: 2.4, bendR: 20, propR: 'stick', armL: 0.3 }, life(t, 0.3)) });
      break;
    }
    case 8: { // "the sweet drips for free candy.": three kids with molasses on sticks; the hero grins on "candy"
      out.push({ id: id('kid'), pos: at(-0.1, 1.7), facing: 1, s: 0.78, spec: mix(KID, beats(t, [[0, 'beaming'], [T.candy, 'belly']]), { armR: 1.5, bendR: 60, propR: 'stick', armL: 0.3 }, life(t, 0.3)) });
      out.push({ id: id('k2'), pos: at(-0.05, 2.1), facing: -1, s: 0.74, spec: mix(KID2, face('content'), { armL: 1.5, bendL: 60, propL: 'stick', armR: 0.3 }, life(t, 0.7)) });
      out.push({ id: id('k3'), pos: at(-0.15, 2.3), facing: 1, s: 0.72, spec: mix(KID3, face('beaming', { look: -0.4 }), { armR: 1.4, bendR: 60, propR: 'stick', armL: 0.3 }, life(t, 1.1)) });
      break;
    }
    case 9: { // dock hands by the pump
      out.push({ id: id('d1'), pos: [40.5, 0, -47], facing: -1, s: 1, spec: mix(DOCK, face('bored', { look: -0.5 }), { armL: 1.2, armR: 1.2, bendL: 40, bendR: 40 }, life(t, 0.2)) });
      out.push({ id: id('d2'), pos: [39.2, 0, -52], facing: 1, s: 1, spec: mix(DOCK2, face('worried', { look: -0.6 }), life(t, 0.8)) });
      break;
    }
    case 11: { // two painters on the scaffold, rollers up
      const roll = Math.sin(t * 6);
      out.push({ id: id('p1'), pos: at(0.235, 0.95, 5.5), facing: 1, s: 1, spec: mix(PAINTER, face('bored', { look: 0.7 }), { armR: 2.5 + 0.2 * roll, bendR: 20, armL: 0.3 }, life(t, 0.3)) });
      out.push({ id: id('p2'), pos: at(0.31, 0.95, 5.5), facing: -1, s: 1, spec: mix(PAINTER, face('grumble', { look: -0.6 }), { armL: 2.5 - 0.2 * roll, bendL: 20, armR: 0.3 }, life(t, 0.9)) });
      break;
    }
    case 13: { // "One worker is so scared he checks the tank every night.": the lantern held out, an ear to the steel
      out.push({ id: id('wk'), pos: at(0.0, 0.7), facing: 1, spec: mix(WORKER, beats(t, [[0, 'worried', { look: 0.8 }], [T.scared, 'gulp', { look: 0.85, sweat: true }], [T.checks, 'suspicion', { look: 0.9, turn: 0.3 }]]),
        { armL: 1.25, bendL: 50, propL: 'lamp', armR: 1.5, bendR: 30, lean: 0.12 }, life(t, 0.2)) });
      break;
    }
    case 14: { // "He warns his boss, and his boss just waves him off.": cap in hands before the desk; the boss behind it
      out.push({ id: id('wk'), pos: [OFFICE[0] - 0.55, 0, 0.55], facing: 1, spec: mix(WORKER, { back: true, armL: 0.9, armR: 0.9, bendL: 60, bendR: 60, hat: 'none', headDY: 3 }) });
      const wave = t > T.waves - 0.2 ? Math.sin((t - T.waves) * 14) * clamp((T.off + 0.3 - t) / 0.3) : 0;
      out.push({ id: id('boss'), pos: [OFFICE[0] + 0.15, 0, -1.5], facing: -1, spec: mix(BOSS, { hat: 'none', hairStyle: 'slick', hairCol: '#2A2420' },
        beats(t, [[0, 'bored', { look: -0.3 }], [T.boss, 'suspicion', { look: -0.4 }], [T.waves, 'smug', { look: -0.3 }]]),
        { armR: lerp(0.3, 1.9, act(t, T.waves - 0.05, 0.25, 0.12)) + 0.25 * wave, bendR: 40, armL: 0.3 }, life(t, 0.4)) });
      break;
    }
    case 15: { // "Relax. It's only molasses.": the smirk, a lazy wave of the hand
      out.push({ id: id('boss'), pos: [OFFICE[0] + 0.1, 0, -1.5], facing: -1, spec: mix(BOSS, { hat: 'none', hairStyle: 'slick', hairCol: '#2A2420' },
        beats(t, [[0, 'smug', { look: -0.1 }], [T.only, 'devious', { look: 0.0 }]]), talk(t, T.relax, T.molE),
        { armR: 1.7 + 0.15 * Math.sin((t - c0) * 9), bendR: 40, armL: 0.3 }, life(t, 0.4)) });
      break;
    }
    case 17: { // two men on the thawing street open their coats
      out.push({ id: id('d1'), pos: [-1.5, 0, -36], facing: 1, spec: mix(DOCK, face('puzzled', { look: 0.5 }), { armL: 1.0, armR: 1.0, bendL: 60, bendR: 60 }, life(t, 0.3)) });
      out.push({ id: id('d2'), pos: [2.0, 0, -41], facing: -1, spec: mix(DOCK2, face('content', { look: -0.4 }), { armL: 0.3, armR: 1.2, bendR: 50 }, life(t, 0.9)) });
      break;
    }
    case 18: { // "at lunchtime the rivets start popping like gunshots.": two men on crates with their bread; shock on "rivets"
      out.push({ id: id('l1'), pos: at(-0.07, 3.2, 0.42), facing: 1, seated: true, spec: mix(DOCK, beats(t, [[0, 'content', { look: 0.4 }], [T.rivets, 'alarm', { look: 0.9, turn: 0.3 }]]),
        { armR: t < T.rivets ? 1.3 : 1.6, bendR: 70, propR: 'loaf', armL: 0.3, legL: 1.2, legR: 1.0, legBend: 40 }, life(t, 0.2)) });
      out.push({ id: id('l2'), pos: at(0.06, 3.4, 0.42), facing: -1, seated: true, spec: mix(DOCK2, beats(t, [[0, 'bored', { look: -0.4 }], [T.rivets + 0.15, 'alarm', { look: 0.9 }]]),
        { armL: 1.2, bendL: 70, armR: 0.3, legL: 1.0, legR: 1.2, legBend: 40 }, life(t, 0.7)) });
      break;
    }
    case 20: { // people running down the sidewalk ahead of the wave
      for (const [k, x, z0, sp] of [[0, -6.0, -4, DOCK], [1, -5.2, -9, DOCK2], [2, -6.4, -13, KID2]] as [number, number, number, typeof KID][]) {
        out.push({ id: id('r' + k), pos: [x, 0, z0 + 5.2 * (t - c0)], facing: -1, s: k === 2 ? 0.78 : 1, spec: mix(sp, face('alarm', { look: 0.3 }), run(t, k * 0.1), life(t, k)) });
      }
      break;
    }
    case 21: { // "faster than you can run,": the kid running at the lens, terrified
      out.push({ id: id('kid'), pos: [-1.4, 0, 8 + 5.2 * (t - c0)], facing: 1, s: 0.78, spec: mix(KID, face('alarm', { look: 0.0, turn: 0 }), { mouth: 'open' }, run(t)) });
      break;
    }
    case 27: { // dusk: rescuers waist-deep with lanterns
      out.push({ id: id('r1'), pos: [0.5, 0, -12], facing: 1, spec: mix(RESCUER, face('defeated', { look: 0.4 }), { armR: 1.4, bendR: 40, propR: 'lamp', armL: 0.3 }, life(t, 0.2)) });
      out.push({ id: id('r2'), pos: [3.5, 0, -17], facing: -1, spec: mix(RESCUER, face('worried', { look: -0.4 }), { armL: 1.0, bendL: 50, armR: 1.0, bendR: 50 }, life(t, 0.7)) });
      out.push({ id: id('r3'), pos: [-2.5, 0, -22], facing: 1, spec: mix(RESCUER, face('defeated', { look: 0.3 }), { armR: 1.4, bendR: 40, propR: 'lamp' }, life(t, 1.2)) });
      break;
    }
    case 28: { // "In court, the company blames anarchists with a bomb.": the lawyer holds up the drawing, smug
      out.push({ id: id('law'), pos: [COURT[0] - 0.35, 0, -0.35], facing: 1, spec: mix(LAWYER, beats(t, [[0, 'intent', { look: 0.4 }], [T.anarchists, 'devious', { look: 0.3 }], [T.bomb, 'gloat', { look: 0.3 }]]),
        { armR: lerp(0.4, 2.0, act(t, T.blames, 0.25, 0.14)), bendR: 30, armL: 0.35 }, life(t, 0.3)) });
      break;
    }
    case 29: { // "The judge blames the tank.": the judge raises the gavel and brings it down on "tank"
      const up = act(t, T.judge - 0.1, 0.25, 0.14), down = clamp((t - T.tank3 + 0.04) / 0.08);
      out.push({ id: id('jdg'), pos: [COURT[0], 0.75, -2.9], facing: 1, spec: mix(JUDGE, beats(t, [[0, 'intent', { look: 0.0 }], [T.judge, 'scowl', { look: 0.0, turn: 0 }]]),
        { armR: lerp(0.6, 2.6, up) - 1.5 * down, bendR: 30, propR: 'gavel', armL: 0.4 }, life(t, 0.3)) });
      break;
    }
    case 30: { // "the street still smelled sweet.": the old kid in the same red cap, eyes shut, smelling the air; kids with ice cream
      out.push({ id: id('old'), pos: [-5.3, 0, -0.7], facing: 1, spec: mix(OLDKID, beats(t, [[0, 'content', { look: 0.3 }], [T.smelled, 'content', { eyes: 'shut', headDY: -6, headRot: -0.12 }]]), life(t, 0.3)) });
      out.push({ id: id('k2'), pos: [-2.4, 0, -7.5], facing: -1, s: 0.74, spec: mix(KID2, face('beaming', { look: -0.3 }), { armL: 1.4, bendL: 60, propL: 'cup' }, life(t, 0.7)) });
      out.push({ id: id('k3'), pos: [-1.4, 0, -9.0], facing: 1, s: 0.72, spec: mix(KID3, face('content'), { armR: 1.4, bendR: 60, propR: 'cup' }, life(t, 1.2)) });
      break;
    }
  }
  return out;
}
export const _c = [lerp, KID3, JUDGE];
