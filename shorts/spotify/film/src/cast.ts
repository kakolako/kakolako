// Who stands where, with which face, at time t.
// ACTING.md: one strong face per phrase, changed on its word and held, with a head tilt.
// LOOK_MOTION.md: dead still between accents; every action is a slow wind-up, a short fast move, then a hold (act()).
// Ids carry the shot number, so the motion filter never blends poses across a cut. The narrator carries the story; a mouth
// moves only on a quoted line that character "says" (the narrator voices it), with talk().
import { CharSpec, FEET, PX } from './draw';
import { CODER, PARTNER, BOSS1, BOSS2, BOSS3, BOSS4, COP, COP2, TECH } from './chars';
import { T, V3, shotNo, clamp, lerp, CHAIR, DOOR, SIDE_TABLE, SRV, OFF, BRD, s as ws, e as we } from './cues';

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
  greedy: { eyes: 'sparkle', mouth: 'grin', brow: -0.35, headRot: 0.24, headDY: -5, blush: true },
  grumble: { eyes: 'half', mouth: 'squiggle', brow: 0.35, headRot: 0.18, headDY: 4, look: -0.3 },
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
const act = (t: number, at: number, wind = 0.3, hit = 0.14) => t < at - wind ? 0 : t < at ? -0.18 * ease((t - (at - wind)) / wind) : -0.18 + 1.18 * (1 - (1 - clamp((t - at) / hit)) ** 3);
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
// the coder in his chair: seated (legs folded forward, drawn by the painter), hips on the seat
const SEAT_Y = 0.0;
const coderSeat = (): V3 => [CHAIR[0], SEAT_Y, CHAIR[2]];
const SEATED: F = { mounted: true, seatDir: 1 };

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t);
  const out: Actor[] = [];
  const id = (x: string) => x + '_' + n;
  switch (n) {
    case 1: { // the raid: one cop yanks a server out of the left rack on "raided", the other sweeps his torch down the aisle
      const yank = act(t, T.raided + 0.1, 0.32, 0.16);
      out.push({ id: id('cop'), pos: P(SRV, -0.38, -2.75), facing: 1, spec: mix(COP, beats(t, [[0, 'intent', { look: -0.7, turn: -0.3 }], [T.raided + 0.1, 'brave', { look: -0.6, turn: -0.25 }]]),
        { armL: lerp(1.55, 1.25, yank), bendL: lerp(10, 40, yank), armR: lerp(1.35, 1.05, yank), bendR: 30, lean: lerp(-0.18, -0.05, yank) }, life(t, 0.2)) });
      out.push({ id: id('cop2'), pos: P(SRV, 0.42, -4.7), facing: 1, spec: mix(COP2, beats(t, [[0, 'suspicion', { look: -0.5 }]]), { armR: 1.35, bendR: 12, armL: 0.25 }, life(t, 1.3)) });
      out.push({ id: id('cop3'), pos: P(SRV, -0.25, -6.9), facing: 1, spec: mix(COP, face('intent', { look: 0.6 }), { armL: 1.1, bendL: 40, armR: 0.3 }, life(t, 2.1)) });
      break;
    }
    case 2: { // "two guys started a company": the coder at the desk, the partner standing by, arms folded, pleased with himself
      out.push({ id: id('coder'), pos: coderSeat(), facing: 1, seated: true, spec: mix(CODER, SEATED, beats(t, [[0, 'intent', { look: 0.1 }]]), { armL: 0.55, armR: 0.5, bendL: 60, bendR: 60 }, life(t, 0.4)) });
      out.push({ id: id('partner'), pos: P(OFF, 1.25, -1.85), facing: 1, spec: mix(PARTNER, beats(t, [[0, 'smug', { look: -0.6, turn: -0.2 }]]), { armL: 0.9, armR: 0.9, bendL: 110, bendR: 110, handFront: true }, life(t, 1.0)) });
      break;
    }
    case 3: { // "one of them was twenty-three": a cocky grin straight down the lens on "twenty-three"
      out.push({ id: id('coder'), pos: coderSeat(), facing: 1, seated: true, spec: mix(CODER, SEATED, beats(t, [[0, 'intent', { look: 0.15 }], [T.twentythree, 'proud', { look: 0.3 }]]), { armL: 0.5, armR: 0.5, bendL: 60, bendR: 60 }, life(t, 0.4)) });
      break;
    }
    case 4: { // "The music bosses laughed him out of the room": four bosses roaring at the table's end, the coder small by the screen
      const L = T.laughed;
      out.push({ id: id('boss1'), pos: P(BRD, 0.0, -6.95), facing: 1, spec: mix(BOSS1, beats(t, [[0, 'smug'], [L, 'belly']]), bounce(t, L, 99), { armL: 0.6, armR: lerp(0.4, 2.3, act(t, L, 0.25, 0.14)), bendR: 70 }, life(t, 0.1)) });
      out.push({ id: id('boss2'), pos: P(BRD, -0.85, -6.7), facing: 1, spec: mix(BOSS2, beats(t, [[0, 'suspicion', { look: -0.4 }], [L + 0.05, 'gloat']]), bounce(t, L + 0.05, 99, 2.5), { armL: 0.4, armR: 0.5 }, life(t, 0.7)) });
      out.push({ id: id('boss3'), pos: P(BRD, 0.88, -6.6), facing: 1, spec: mix(BOSS3, beats(t, [[0, 'smug', { look: -0.6 }], [L + 0.1, 'belly', { headRot: 0.22 }]]), bounce(t, L + 0.1, 99), { armL: lerp(0.3, 1.9, act(t, L + 0.1, 0.25, 0.14)), bendL: 90, armR: 0.35 }, life(t, 1.3)) });
      out.push({ id: id('boss4'), pos: P(BRD, 0.45, -7.35), facing: 1, spec: mix(BOSS4, beats(t, [[0, 'bored'], [L + 0.15, 'gloat', { headRot: 0.24 }]]), bounce(t, L + 0.15, 99, 2), { armL: 0.35, armR: 0.4 }, life(t, 2.0)) });
      out.push({ id: id('coder'), pos: P(BRD, -2.35, -2.55), facing: 1, spec: mix(CODER, beats(t, [[0, 'intent', { look: 0.7 }], [L, 'gulp', { look: 0.7 }]]), { armL: 0.25, armR: 0.25 }, life(t, 0.4)) });
      break;
    }
    case 5: { // "His pitch sounded insane.": he points at the screen, all in; a boss's shoulder soft in front
      const pt = act(t, ws(38), 0.3, 0.14);
      out.push({ id: id('coder'), pos: P(BRD, -2.3, -2.55), facing: 1, spec: mix(CODER, beats(t, [[0, 'brave', { look: -0.5 }], [T.insane, 'beaming', { look: 0.3 }]]), { armL: lerp(0.3, 2.0, pt), bendL: lerp(20, 8, pt), armR: 0.35, lean: -0.05 }, life(t, 0.4)) });
      out.push({ id: id('boss3'), pos: P(BRD, 1.32, -1.75), facing: 1, spec: mix(BOSS3, { back: true }, { armL: 0.3, armR: 0.3 }) });
      out.push({ id: id('boss2'), pos: P(BRD, -1.35, -5.2), facing: 1, spec: mix(BOSS2, beats(t, [[0, 'suspicion', { look: -0.6 }], [T.insane, 'scowl', { look: -0.6 }]]), { armL: 0.9, armR: 0.9, bendL: 110, bendR: 110, handFront: true }, life(t, 0.7)) });
      break;
    }
    case 7: { // "But the labels had one rule. Free music is STOLEN music.": the head boss, cold, then a slam on STOLEN
      const slam = act(t, T.stolen, 0.32, 0.1);
      out.push({ id: id('boss1'), pos: P(BRD, 0.0, -6.95), facing: 1, spec: mix(BOSS1, beats(t, [[0, 'scowl', { look: 0.3 }], [T.rule, 'brave', { look: 0.1 }], [T.stolen, 'rage', { steam: true }]]),
        { armR: lerp(0.4, 1.0, slam), bendR: lerp(20, 50, slam), armL: 0.45, lean: lerp(0, 0.08, slam) }, life(t, 0.1)) });
      break;
    }
    case 8: { // over his shoulder at the screen: the back of his head, headphones on
      out.push({ id: id('coder'), pos: coderSeat(), facing: 1, seated: true, spec: mix(CODER, SEATED, { back: true, phones: 'head', armL: 0.6, armR: 0.6, bendL: 70, bendR: 70 }, life(t, 0.4)) });
      break;
    }
    case 9: { // "One label boss smirked, 'So it's the Pirate Bay... in a suit.'": smirk, then his own line
      out.push({ id: id('boss3'), pos: P(BRD, 1.45, -4.15), facing: 1, spec: mix(BOSS3, beats(t, [[0, 'suspicion', { look: -0.5 }], [T.smirked, 'smug', { look: -0.6 }], [ws(83), 'devious', { look: -0.4 }], [T.suit, 'gloat', { headRot: 0.22 }]]),
        talk(t, ws(80), we(87)), { armL: 0.3, armR: lerp(0.3, 1.7, act(t, ws(85), 0.25, 0.14)), bendR: 90 }, life(t, 1.3)) });
      break;
    }
    case 11: { // "His partner shouted one across the office, and he misheard it.": the partner yells from the door; the coder, headphones on, nods along
      const yell = act(t, T.shouted, 0.25, 0.12);
      out.push({ id: id('partner'), pos: P(OFF, 1.62, -3.12), facing: 1, spec: mix(PARTNER, beats(t, [[0, 'intent', { look: -0.5 }], [T.shouted, 'alarm', { look: -0.6 }]]), talk(t, T.shouted, ws(100) + 0.4),
        { armR: lerp(0.3, 2.4, yell), bendR: lerp(20, 80, yell), armL: 0.35, lean: lerp(0, -0.06, yell) }, life(t, 1.0)) });
      out.push({ id: id('coder'), pos: coderSeat(), facing: 1, seated: true, spec: mix(CODER, SEATED, { phones: 'head' }, beats(t, [[0, 'bored', { look: 0.2 }], [T.misheard, 'beaming', { look: 0.3 }]]),
        { armL: 0.5, armR: lerp(0.5, 1.6, act(t, T.misheard + 0.4, 0.25, 0.14)), bendR: 80, bendL: 60 }, life(t, 0.4)) });
      break;
    }
    case 13: { // "and his partner's money kept burning": at his table, the cash pile shrinking, a sweat drop
      out.push({ id: id('partner'), pos: P(OFF, 1.55, -0.95), facing: 1, spec: mix(PARTNER, beats(t, [[0, 'worried', { look: 0.4, turn: 0.2 }], [T.burning, 'defeated', { sweat: true }]]), { armL: 0.5, armR: 0.5, bendL: 50, bendR: 50 }, life(t, 1.0)) });
      break;
    }
    case 14: { // "the pirate site didn't die. It grew.": a technician slides a fresh server into a rack
      const push = act(t, T.grew, 0.3, 0.18);
      out.push({ id: id('tech'), pos: P(SRV, 0.35, -3.9), facing: 1, spec: mix(TECH, beats(t, [[0, 'intent', { look: 0.7, turn: 0.3 }], [T.grew, 'proud', { look: 0.5 }]]), { armR: lerp(1.25, 1.55, push), bendR: 30, armL: lerp(1.0, 1.3, push), bendL: 50, lean: lerp(0.05, 0.14, push) }, life(t, 0.8)) });
      out.push({ id: id('tech2'), pos: P(SRV, -0.4, -6.2), facing: 1, spec: mix(TECH, { hatCol: '#2E6EC8', headShape: 'egg' }, face('intent', { look: -0.7, turn: -0.3 }), { armL: 1.45, bendL: 25, armR: 1.2, bendR: 40, lean: -0.08 }, life(t, 1.7)) });
      break;
    }
    case 17: { // "Finally, one label caved. 'Fine. Take the songs. We'll take a slice.'": the head boss grumbles; the coder grins at the near end
      out.push({ id: id('boss1'), pos: P(BRD, 0.0, -6.95), facing: 1, spec: mix(BOSS1, beats(t, [[0, 'defeated'], [T.fine, 'grumble'], [T.slice, 'greedy']]), talk(t, T.fine, we(155)),
        { armR: lerp(0.4, 1.35, act(t, T.caved, 0.3, 0.18)), bendR: 40, armL: 0.45, lean: 0.06 }, life(t, 0.1)) });
      out.push({ id: id('coder'), pos: P(BRD, -0.15, -0.3), facing: 1, spec: mix(CODER, beats(t, [[0, 'intent'], [T.slice, 'beaming']]), { armL: 0.3, armR: lerp(0.3, 1.2, act(t, T.slice + 0.15, 0.25, 0.14)), bendR: 40 }, life(t, 0.4)) });
      break;
    }
    case 18: { // "Spotify launched": one hard press on Enter, then he throws his arms up
      const hit = act(t, ws(160), 0.3, 0.08), up = act(t, T.launched + 0.2, 0.25, 0.16);
      out.push({ id: id('coder'), pos: coderSeat(), facing: 1, seated: true, spec: mix(CODER, SEATED, beats(t, [[0, 'intent', { look: 0 }], [T.launched, 'beaming']]),
        { armR: t < T.launched + 0.05 ? lerp(0.55, 0.85, hit) : lerp(0.85, 2.7, up), bendR: t < T.launched + 0.05 ? 60 : 20, armL: lerp(0.5, 2.6, up), bendL: lerp(60, 20, up) }, life(t, 0.4)) });
      break;
    }
    case 19: { // "The four biggest labels got eighteen percent": four bosses round the cake, greedy on "eighteen"
      const E = T.eighteen;
      out.push({ id: id('boss1'), pos: P(BRD, -0.68, -6.85), facing: 1, spec: mix(BOSS1, beats(t, [[0, 'smug'], [E, 'greedy']]), { armR: 0.5, armL: 0.4 }, life(t, 0.1)) });
      out.push({ id: id('boss2'), pos: P(BRD, 0.05, -7.05), facing: 1, spec: mix(BOSS2, beats(t, [[0, 'suspicion'], [E + 0.03, 'greedy', { headRot: -0.24 }]]), { armL: 0.4, armR: 0.4 }, life(t, 0.7)) });
      out.push({ id: id('boss3'), pos: P(BRD, 0.75, -6.9), facing: 1, spec: mix(BOSS3, beats(t, [[0, 'smug', { look: -0.4 }], [E + 0.06, 'greedy']]), { armL: 0.35, armR: 0.5 }, life(t, 1.3)) });
      out.push({ id: id('boss4'), pos: P(BRD, 1.3, -6.25), facing: 1, spec: mix(BOSS4, beats(t, [[0, 'bored'], [E + 0.09, 'greedy', { headRot: -0.2 }]]), { armL: lerp(0.35, 1.2, act(t, E + 0.3, 0.25, 0.14)), bendL: 50, armR: 0.35 }, life(t, 2.0)) });
      break;
    }
    case 22: { // "because it was STILL a pirate": the coder, a slow smug grin
      if (t > T.still - 0.05) out.push({ id: id('coder'), pos: coderSeat(), facing: 1, seated: true, spec: mix(CODER, SEATED, beats(t, [[0, 'smug', { look: 0.4 }], [T.still + 0.4, 'devious', { look: 0.2 }]]), { armL: 0.9, armR: 0.9, bendL: 110, bendR: 110, handFront: true }, life(t, 0.4)) });
      break;
    }
    case 25: { // dawn: "The pirates never lost. They just started paying rent." Headphones on, leaning back, smug
      out.push({ id: id('coder'), pos: coderSeat(), facing: 1, seated: true, spec: mix(CODER, SEATED, { phones: 'head' }, beats(t, [[0, 'bored', { look: 0.1 }], [T.never, 'smug', { look: 0.3 }], [T.rent, 'proud', { look: 0.4 }]]),
        { armL: 2.6, armR: 2.6, bendL: 120, bendR: 120, lean: 0.0 }, life(t, 0.4)) });
      break;
    }
  }
  return out;
}
