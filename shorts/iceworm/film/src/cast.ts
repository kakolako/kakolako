// Who stands where, with which face, at time t.
// ACTING.md: one strong face per phrase, changed on its word and held, with a head tilt.
// LOOK_MOTION.md: dead still between accents; every action is a slow wind-up, a short fast move, then a hold (act()).
// Ids carry the shot number, so the motion filter never blends poses across a cut. The narrator carries the story; a mouth
// moves only on a quoted line that character "says" (the narrator voices it), with talk().
import { CharSpec, FEET, PX } from './draw';
import { SOLDIER, SOLDIER_HOOD, SERGEANT, SERGEANT_HOOD, ENGINEER, TECH, MAN2, MAN2_HOOD } from './chars';
import { T, V3, shotNo, clamp, lerp, cutOf, STREET, BUNK, REACT, SHAFT, UPPER_Y, doorZ, PORTAL, s as ws, e as we } from './cues';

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

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t);
  const out: Actor[] = [];
  const id = (x: string) => x + '_' + n;
  const c0 = cutOf(n), c1 = cutOf(n + 1);
  switch (n) {
    case 3: { // "Imagine it's 1960. You're a soldier in Greenland,": he climbs down the shaft ladder, a rung every half second, and looks down at us on "soldier"
      const k = Math.floor((t - c0) / 0.5), u = clamp(((t - c0) % 0.5) / 0.18);
      const y = Math.max(0.0, 1.55 - 0.3 * (k + (u * u * (3 - 2 * u))));
      const sw = k % 2 ? 1 : -1;
      out.push({ id: id('sol'), pos: [SHAFT.x, y, 7.12], facing: 1, s: 0.95, noShadow: true, seated: true,
        spec: mix(SOLDIER_HOOD, beats(t, [[0, 'intent', { look: 0.1, headDY: 6 }], [T.soldier, 'puzzled', { look: -0.2, headDY: 8 }], [T.greenland, 'worried', { look: 0.3, headDY: 6 }]]),
          { armL: 2.55 + 0.08 * sw, armR: 2.55 - 0.08 * sw, bendL: 24, bendR: 24, legL: 0.05 + 0.18 * sw, legR: -0.05 + 0.18 * sw, legBend: 14 }, life(t, 0.2)) });
      break;
    }
    case 4: { // the fly-through: men going about the street
      out.push({ id: id('eng'), pos: P(STREET, 0.62, -7.6 - 0.9 * (t - c0)), facing: 1, spec: mix(ENGINEER, face('intent', { look: 0.2 }), walk(t, 0.1), life(t, 0.6)) });
      out.push({ id: id('tech'), pos: P(STREET, 0.55, doorZ('MESS') + 0.4), facing: 1, spec: mix(TECH, face('bored', { look: 0.5 }), { armL: 0.25, armR: 0.25 }, life(t, 0.9)) });
      out.push({ id: id('man'), pos: P(STREET, 3.35, -21.5), facing: -1, spec: mix(MAN2, face('intent', { look: -0.4 }), { armR: 1.35, bendR: 40, armL: 0.25 }, life(t, 1.3)) });
      break;
    }
    case 6: { // "and a nuclear reactor humming down the hall.": the technician at his panel, a hand on a switch; content on "humming"
      out.push({ id: id('tech'), pos: P(REACT, 2.55, -3.55), facing: 1, spec: mix(TECH, beats(t, [[0, 'intent', { look: 0.85, turn: 0.3 }], [T.humming, 'content', { look: 0.6, turn: 0.25 }]]),
        { armR: lerp(1.25, 1.45, act(t, T.reactor, 0.25, 0.14)), bendR: 40, armL: 0.3 }, life(t, 0.5)) });
      break;
    }
    case 7: { // "They call it a science station.": the engineer shows off an ice core, both hands; proud on "science", smug on "station"
      const lift = act(t, T.science, 0.25, 0.16);
      out.push({ id: id('eng'), pos: P(STREET, 0.78, 1.05), facing: 1, spec: mix(ENGINEER, beats(t, [[0, 'intent', { look: -0.3 }], [T.science, 'proud', { look: 0.25 }], [T.station, 'smug', { look: 0.4 }]]),
        { armL: lerp(1.0, 1.25, lift), armR: lerp(1.0, 1.25, lift), bendL: 30, bendR: 30 }, life(t, 0.6)) });
      break;
    }
    case 10: { // "Ice is perfect, the engineers say.": he raps the wall twice with his knuckles, smug
      const k1 = act(t, T.perfect - 0.05, 0.22, 0.08), k2 = act(t, T.engineers, 0.2, 0.08);
      const knock = t < T.perfect + 0.12 ? k1 : t < T.engineers - 0.2 ? 1 - clamp((t - T.perfect - 0.12) / 0.15) : k2 > 0 && t > T.engineers + 0.12 ? 1 - clamp((t - T.engineers - 0.12) / 0.15) : k2;
      out.push({ id: id('eng'), pos: P(STREET, 3.32, -14.45), facing: 1, spec: mix(ENGINEER, beats(t, [[0, 'proud', { look: 0.7, turn: 0.25 }], [T.perfect, 'smug', { look: 0.2 }]]),
        { armR: 1.55 + 0.32 * knock, bendR: 40, armL: 0.3 }, life(t, 0.6)) });
      break;
    }
    case 12: { // "But something's wrong. The ceiling over your bunk is a little lower.": lying on the top bunk, eyes on the ceiling
      out.push({ id: id('sol'), pos: P(BUNK, -0.55, -1.52, UPPER_Y + 0.06), facing: 1, s: 0.86, roll: Math.PI / 2, pivot: 0.36, noShadow: true, seated: true,
        spec: mix({ ...SOLDIER, hat: undefined }, beats(t, [[0, 'bored', { look: 0.2 }], [T.wrong, 'suspicion', { look: 0.9, turn: 0.2 }], [T.lower, 'gulp', { look: 0.85 }]]),
          { armL: 0.12, armR: -0.45, bendR: 30, handFront: true, legL: 0.02, legR: -0.02 }, life(t, 0.2)) });
      break;
    }
    case 13: { // "The doorways are a little narrower.": he squeezes out of the warped door, shoulders in, head ducked
      out.push({ id: id('sol'), pos: P(STREET, 0.42, doorZ('MESS')), facing: 1, spec: mix(SOLDIER, beats(t, [[0, 'gulp', { look: 0.3 }], [T.narrower, 'worried', { look: 0.5 }]]),
        { armL: -0.05, armR: 0.05, bendL: 8, bendR: 8, lean: -0.06, headDY: 7, sq: -0.02 }, life(t, 0.2)) });
      break;
    }
    case 15: { // "So you cut the walls back, and a few weeks later, you cut them again.": sawing at the bulge; bored; then again, sweating
      const saw = (t > T.cut1 && t < T.weeks - 0.1) || t > T.cut2 ? Math.sin(t * 38) : 0;
      out.push({ id: id('sol'), pos: P(STREET, 2.95, -29.9), facing: 1, spec: mix(SOLDIER, beats(t, [[0, 'intent', { look: 0.8, turn: 0.3 }], [T.weeks, 'bored', { look: 0.3 }], [T.cut2, 'grumble', { look: 0.8, turn: 0.3, sweat: true }]]),
        { armR: 1.38, bendR: 30, armL: 1.0, bendL: 70, handFront: true, lean: 0.05, bodyX: saw * 0.8 }, life(t, 0.2)) });
      break;
    }
    case 16: { // "Your sergeant just laughs. 'It's ice, kid. Ice doesn't move.'": leaning on the wall, arms folded; over the soldier's shoulder
      out.push({ id: id('sol'), pos: P(STREET, 2.0, -38.45), facing: 1, spec: mix(SOLDIER, { back: true, armL: 0.25, armR: 0.25 }) });
      out.push({ id: id('sgt'), pos: P(STREET, 3.33, -40.35), facing: -1, spec: mix(SERGEANT, beats(t, [[0, 'smug', { look: -0.5 }], [T.laughs, 'belly'], [T.itsIce, 'gloat', { look: -0.55 }], [T.kid, 'smug', { look: -0.6 }], [T.ice2, 'devious', { look: -0.6 }], [T.moveE, 'belly']]),
        talk(t, T.itsIce, T.moveE), bounce(t, T.laughs, T.itsIce), bounce(t, T.moveE, 99),
        { armL: 0.9, armR: 0.9, bendL: 110, bendR: 110, handFront: true, lean: 0.09 }, life(t, 0.1)) });
      break;
    }
    case 17: { // "Then, a few winters later, the Army gives up.": three men trudging from the hut to the tractor, heads down
      const x0 = PORTAL[0] + 1.6 + 1.25 * (t - c0);
      out.push({ id: id('sgt'), pos: [x0 + 1.4, 0, 9.9], facing: 1, spec: mix(SERGEANT_HOOD, face('defeated', { look: 0.5 }), walk(t, 0.25, 0.55), life(t, 0.1)) });
      out.push({ id: id('sol'), pos: [x0, 0, 9.5], facing: 1, spec: mix(SOLDIER_HOOD, beats(t, [[0, 'defeated', { look: 0.4 }], [T.up, 'worried', { look: -0.6, turn: -0.3 }]]), walk(t, 0, 0.55), life(t, 0.2)) });
      out.push({ id: id('man'), pos: [x0 - 1.7, 0, 9.2], facing: 1, spec: mix(MAN2_HOOD, face('defeated', { look: 0.3 }), walk(t, 0.4, 0.55), life(t, 1.3)) });
      break;
    }
    case 18: { // "They pull out the reactor and walk away,": the technician watches the vessel go up; turns away on "walk"
      out.push({ id: id('tech'), pos: P(REACT, 1.25, -5.2), facing: -1, spec: mix(TECH, beats(t, [[0, 'awe', { look: -0.5 }], [T.walk, 'defeated', { look: 0.4 }]]), { armL: 0.25, armR: 0.25 }, life(t, 0.5)) });
      break;
    }
  }
  return out;
}
export const _c = [lerp, ws, we, SERGEANT_HOOD];
