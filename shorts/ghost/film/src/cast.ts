// Who stands where, with which face, at time t.
// ACTING.md: one strong face per phrase, changed on its word and held, with a head tilt.
// LOOK_MOTION.md: dead still between accents; every action is a slow wind-up, a short fast move, then a hold (act()).
// Ids carry the shot number, so the motion filter never blends poses across a cut. The narrator carries the story; a mouth
// moves only on a quoted line that character "says" (the narrator voices it), with talk().
import { CharSpec, FEET, PX } from './draw';
import { ARTIST, GI1, GI2, GI3, DESIGNER, SOUND, RADIO, SARGE, TANKER2, FARMER1, FARMER2, SPY, LISTENER, OFFICER } from './chars';
import { T, V3, shotNo, clamp, lerp, cutOf, carryX, CARRY_Z, SARGE_AT, EASEL, DCANVAS, DRAFT, RECORDER, RADIOD, LISTEN, CAFE_T, SPY_T, LANE_X, LIFT, liftZ, SHELF, OFFI, PONT_WALK, bridgeY } from './cues';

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


// ---------- shared paths (the set reads these too) ----------
// S15: the farmers cycle north up the lane toward the lens (bike yaw PI/2 points the bike at -z)
export const rideZ = (t: number, k: 0 | 1) => (k === 0 ? 9.2 : 10.9) - 2.75 * (t - cutOf(15));
export const RIDE_X: [number, number] = [LANE_X - 0.45, LANE_X + 0.55];
// S16-S18: the four carriers under the rubber Sherman (its nose toward -z), the artist at the near rear corner
export const LIFT_Y = 2.13;
// each stands just outside a track, under its outer edge, so the hull's bottom edge rests on the four helmets from any side
export const carrierPos = (t: number): [string, V3][] => { const z = liftZ(t); return [['art', [LIFT[0] - 1.4, 0, z + 1.6]], ['g1', [LIFT[0] - 1.4, 0, z - 1.6]], ['g2', [LIFT[0] + 1.4, 0, z + 1.6]], ['g3', [LIFT[0] + 1.4, 0, z - 1.6]]]; };
// S18: the second farmer's bike, held by the bars, goes over on "strong"
export const BIKE18: V3 = [-46.1, 0, -14.65];
export const bikeFall = (t: number) => { const u = clamp((t - (T.strong + 0.08)) / 0.32); return 0.08 + 1.42 * u * u; };
// S20: the rolled-up skin: on the ground, rolling toward the artist; up in his hands on "up"; tossed into the truck bed
export const ART20: V3 = [3.6, 0, 6.3];
export const TOSS = () => ({ lift: T.up - 0.12, throw: T.up + 0.2, land: T.up + 0.62 });
export const TRUCK_GO = () => T.drove + 0.12;
export const truck20X = (t: number) => { const u = Math.max(0, t - TRUCK_GO()); return -1.2 - 1.6 * u * u; };
// S27: the artist sketches the crossing on the bank
export const ART27: V3 = [634.2, 0, 291.4];

export function castAt(t: number, cam: V3): Actor[] {
  const n = shotNo(t);
  const out: Actor[] = [];
  const id = (x: string) => x + '_' + n;
  const c0 = cutOf(n);
  const garrison = (sp: CharSpec): CharSpec => ({ ...sp, hat: 'garrison', hatCol: '#5A5638' } as CharSpec);
  switch (n) {
    case 1: { // the artist strolls across the misty field balancing a whole rubber Sherman on his helmet, bored; two far ghosts at the decoys
      out.push({ id: id('art'), pos: [carryX(t), 0, CARRY_Z], facing: 1, spec: mix(ARTIST, beats(t, [[0, 'bored', { look: 0.3 }], [T.german, 'smug', { look: 0.5 }]]), walk(t, 0.2, 0.55), { armL: 2.05 + 0.05 * Math.sin(t * 2.2), bendL: 40, armR: 1.95 - 0.05 * Math.sin(t * 2.2), bendR: 40 }) });
      out.push({ id: id('g1'), pos: [7.6, 0, -15.6], facing: -1, spec: mix(GI1, face('intent', { look: -0.4 }), { armL: 1.0, bendL: 40, armR: 1.0, bendR: 40, lean: 0.12 }, life(t, 0.4)) });
      out.push({ id: id('g2'), pos: [-15.4, 0, -16.8], facing: 1, spec: mix(GI2, face('bored', { look: 0.3 }), { armR: 1.3, bendR: 60, armL: 0.3 }, life(t, 0.9)) });
      break;
    }
    case 3: { // "and a bunch of art students": at his easel; he turns with the loaded brush on "art", grinning on "students"
      const turn = act(t, T.art, 0.25, 0.14);
      out.push({ id: id('art'), pos: EASEL, facing: -1, spec: mix(ARTIST, beats(t, [[0, 'intent', { look: 0.7, turn: 0.3 }], [T.art, 'beaming', { look: 0.1 }], [T.students, 'proud', { look: 0.05 }]]),
        { armR: lerp(1.7, 2.3, turn), bendR: lerp(70, 40, turn), propR: 'brush', armL: 0.9, bendL: 60, propL: 'sketchbook' }, life(t, 0.3)) });
      out.push({ id: id('g2'), pos: [199.0, 0, -0.4], facing: 1, spec: mix(garrison(GI2), face('intent', { look: 0.6 }), { armR: 1.9, bendR: 60, propR: 'brush', armL: 0.4 }, life(t, 1.1)) });
      out.push({ id: id('ds'), pos: [201.4, 0, -2.6], facing: -1, spec: mix(DESIGNER, face('bored', { look: -0.3 }), { armL: 1.2, bendL: 60, propL: 'pencil', armR: 0.4 }, life(t, 0.6)) });
      break;
    }
    case 4: { // "Real soldiers laughed at them": the sergeant up in the hatch and the tanker by the tracks crack up on "laughed"
      out.push({ id: id('sg'), pos: [-12.44, 2.02, 5.4], facing: -1, noShadow: true, spec: mix(SARGE, beats(t, [[0, 'smug', { look: -0.4 }], [T.laughed, 'belly']]), bounce(t, T.laughed, T.laughed + 1.4, 2.5),
        { armL: 1.15, bendL: 70, armR: 0.5 }, life(t, 0.2)) });
      out.push({ id: id('t2'), pos: [-11.94, 0, 7.97], facing: 1, spec: mix(TANKER2, beats(t, [[0, 'smug', { look: 0.5 }], [T.laughed + 0.1, 'belly']]), bounce(t, T.laughed + 0.1, T.laughed + 1.4, 3),
        { armR: lerp(0.4, 1.6, act(t, T.laughed + 0.1, 0.25, 0.14)), bendR: 20, armL: 1.5, bendL: 90 }, life(t, 0.7)) });
      break;
    }
    case 5: { // "Artists? Fighting a war with BALLOONS?": he lifts the limp rubber barrel and squeezes it; it flops on "BALLOONS"
      const sq = act(t, T.BALLOONS - 0.05, 0.25, 0.12);
      out.push({ id: id('sg'), pos: SARGE_AT, facing: 1, spec: mix(SARGE, beats(t, [[0, 'smug', { look: 0.4 }], [T.fighting, 'scowl', { look: 0.1 }], [T.BALLOONS, 'gloat', { look: 0.0 }]]), talk(t, T.artists, T.BALLOONS + 0.45),
        { armR: lerp(1.25, 1.05, sq), bendR: lerp(40, 70, sq), armL: 1.15, bendL: 95 }, life(t, 0.2)) });
      break;
    }
    case 6: { // the camp from the sign: a few men about the tents
      const k = t - c0;
      out.push({ id: id('g1'), pos: [-1.8 + 0.9 * k, 0, 21.2], facing: 1, spec: mix(GI1, face('bored', { look: 0.4 }), walk(t, 0.1, 0.55)) });
      out.push({ id: id('g3'), pos: [6.2, 0, 23.4], facing: -1, spec: mix(GI3, face('intent', { look: -0.3 }), { armL: 1.3, bendL: 60, propL: 'mug', armR: 0.3 }, life(t, 0.5)) });
      out.push({ id: id('ds'), pos: [-3.6, 0, 26.6], facing: 1, spec: mix(DESIGNER, face('intent', { look: 0.3 }), { armR: 1.2, bendR: 60, propR: 'sketchbook', armL: 0.3 }, life(t, 0.9)) });
      out.push({ id: id('g2'), pos: [10.5, 0, 19.6], facing: -1, spec: mix(GI2, face('smug', { look: -0.2 }), { armL: 0.35, armR: 0.35 }, life(t, 1.3)) });
      break;
    }
    case 7: { // "painters, designers, sound engineers": each looks up from his work on his word
      out.push({ id: id('art'), pos: DCANVAS, facing: -1, spec: mix(ARTIST, beats(t, [[0, 'intent', { look: 0.8, turn: 0.3 }], [T.painters, 'proud', { look: 0.1 }]]), { armR: 2.2, bendR: 45, propR: 'brush', armL: 0.5 }, life(t, 0.3)) });
      out.push({ id: id('ds'), pos: DRAFT, facing: -1, spec: mix(DESIGNER, beats(t, [[0, 'intent', { look: 0.6, headDY: 5 }], [T.designers, 'smug', { look: 0.1 }]]), { armL: 1.35, bendL: 50, propL: 'pencil', armR: 1.1, bendR: 60, lean: 0.08 }, life(t, 0.6)) });
      out.push({ id: id('sd'), pos: RECORDER, facing: -1, spec: mix(SOUND, beats(t, [[0, 'intent', { look: 0.5 }], [T.sound, 'beaming', { look: 0.1 }]]), { armL: 2.4, bendL: 95, armR: 1.2, bendR: 50, propR: 'disc' }, life(t, 1.0)) });
      break;
    }
    case 9: { // "Their tanks were rubber, pumped up with air": he watches it swell, then slaps its flank on "air"; it wobbles
      const slap = act(t, T.air - 0.06, 0.3, 0.1);
      out.push({ id: id('art'), pos: [9.65, 0, -4.15], facing: 1, spec: mix(ARTIST, beats(t, [[0, 'intent', { look: 0.7, turn: 0.3, headDY: -4 }], [T.pumped, 'smug', { look: 0.6 }], [T.air, 'proud', { look: 0.2 }]]),
        { armR: lerp(0.5, 1.55, slap), bendR: lerp(30, 10, slap), armL: 1.25, bendL: 90 }, life(t, 0.3)) });
      break;
    }
    case 10: { // the sound man beside the half-track, headphones on, checking the level
      out.push({ id: id('sd'), pos: [19.6, 0, -7.6], facing: 1, spec: mix(SOUND, beats(t, [[0, 'intent', { look: 0.6 }], [T.blasting, 'beaming', { look: 0.3 }]]), { armL: 2.5, bendL: 95, armR: 2.5, bendR: 95 }, life(t, 0.4)) });
      break;
    }
    case 11: { // "Their orders were fake radio messages": at the set, tapping the key, a sly look up on "fake"
      const tap = Math.max(0, Math.sin((t - c0) * 22)) * (t > c0 + 0.25 ? 1 : 0);
      out.push({ id: id('rd'), pos: [RADIOD[0] - 0.45, -0.42, RADIOD[2] + 0.12], facing: -1, seated: true, spec: mix(RADIO, beats(t, [[0, 'intent', { look: 0.3, headDY: 4 }], [T.fake, 'smug', { look: 0.2, brow: -0.3 }]]),
        { armR: 1.32 + 0.1 * tap, bendR: 70, armL: 1.15, bendL: 70 }, life(t, 0.3)) });
      break;
    }
    case 12: { // "sent for German ears": the listener presses one headphone and writes it all down
      const wr = Math.sin((t - c0) * 14) * 0.05;
      out.push({ id: id('ls'), pos: [LISTEN[0], -0.42, LISTEN[2] - 0.05], facing: 1, seated: true, spec: mix(LISTENER, beats(t, [[0, 'intent', { look: 0.2 }], [T.ears, 'suspicion', { look: 0.4 }]]),
        { armL: 2.7, bendL: 110, armR: 1.35 + wr, bendR: 60, propR: 'pencil' }, life(t, 0.5)) });
      break;
    }
    case 14: { // "and sat in French cafés, chatting loudly about the wrong battle": two ghosts gab; behind them the spy's paper comes down on "wrong"
      out.push({ id: id('g1'), pos: [CAFE_T[0] - 0.55, -0.42, CAFE_T[2] - 0.45], facing: 1, seated: true, spec: mix(garrison(GI1), beats(t, [[0, 'beaming', { look: 0.6 }], [T.loudly, 'belly']]), talk(t, T.chatting, T.loudly + 0.1),
        bounce(t, T.loudly, T.loudly + 0.7, 2), { armR: lerp(0.9, 2.2, act(t, T.chatting, 0.25, 0.14)), bendR: 40, armL: 1.2, bendL: 70, propL: 'cup' }, life(t, 0.3)) });
      out.push({ id: id('g2'), pos: [CAFE_T[0] + 0.55, -0.42, CAFE_T[2] - 0.3], facing: -1, seated: true, spec: mix(garrison(GI2), beats(t, [[0, 'smug', { look: -0.5 }], [T.loudly, 'gloat']]), talk(t, T.loudly, T.battle + 0.4),
        { armL: lerp(0.6, 1.9, act(t, T.loudly, 0.25, 0.14)), bendL: 50, armR: 0.9, bendR: 60 }, life(t, 0.8)) });
      const down = act(t, T.wrong, 0.3, 0.16);
      out.push({ id: id('spy'), pos: [SPY_T[0], -0.42, SPY_T[2] - 0.35], facing: -1, seated: true, spec: mix(SPY, beats(t, [[0, 'bored', { look: 0 }], [T.wrong + 0.1, 'suspicion', { look: -0.8, turn: -0.3 }]]),
        { armL: lerp(2.05, 1.3, down), bendL: lerp(70, 60, down), armR: lerp(2.05, 1.3, down), bendR: lerp(70, 60, down), propL: 'newspaper', paperHead: 'LA GAZETTE', paperTxt: 'NOUVELLES/DU FRONT' } as F, life(t, 0.5)) });
      break;
    }
    case 15: { // "two French farmers": cycling up the sunken lane toward us, chatting
      const ped = (k: number): F => { const w = Math.sin((t - c0) * 9 + k); return { legL: 0.25 + 0.35 * w, legR: -0.25 + 0.35 * w, bendL: 40, bendR: 40 }; };
      out.push({ id: id('f1'), pos: [RIDE_X[0], 0.26, rideZ(t, 0) + 0.24], facing: 1, spec: mix(FARMER1, face('content', { look: 0.4 }), { armL: 1.05, bendL: 30, armR: 1.05, bendR: 30 }, ped(0), talk(t, T.story + 0.1, T.two - 0.05)) });
      out.push({ id: id('f2'), pos: [RIDE_X[1], 0.26, rideZ(t, 1) + 0.24], facing: -1, spec: mix(FARMER2, beats(t, [[0, 'bored', { look: -0.4 }], [T.farmers, 'belly']]), bounce(t, T.farmers, T.farmers + 0.6, 2), { armL: 1.05, bendL: 30, armR: 1.05, bendR: 30 }, ped(1.7)) });
      break;
    }
    case 16: case 17: case 18: { // the four carry the rubber Sherman on their helmets, arms up for show
      const P4 = carrierPos(t);
      const moving = n < 17 || t < cutOf(17) + 0.01;
      const specs: Record<string, CharSpec> = { art: ARTIST, g1: GI1, g2: GI2, g3: GI3 };
      for (const [nm, pos] of P4) {
        const ph = nm === 'art' ? 0 : nm === 'g1' ? 0.27 : nm === 'g2' ? 0.13 : 0.4;
        let pose: F = { armL: 2.25, bendL: 45, armR: 2.25, bendR: 45 };
        let fc: F = beats(t, [[0, 'bored', { look: 0.2 }], [T.lift, 'smug', { look: 0.3 }]]);
        if (nm === 'art' && n === 17) { // he lets go and shrugs: palms up, eyebrows up
          const sh = act(t, T.shrugged, 0.3, 0.14);
          pose = { armL: lerp(2.25, 1.25, sh), bendL: lerp(45, 100, sh), armR: lerp(2.25, 1.25, sh), bendR: lerp(45, 100, sh) };
          fc = beats(t, [[0, 'bored', { look: 0.6 }], [T.shrugged, 'smug', { look: 0.2, brow: -0.5 }]]);
        }
        if (nm === 'art' && n === 18) { // one hand back on the tank, the other waves at the farmers: "Americans are very strong."
          const wave = Math.sin((t - c0) * 11) * 0.25;
          pose = { armR: 2.25, bendR: 45, armL: 2.45 + wave, bendL: 30 };
          fc = { ...face('beaming', { look: -0.6, turn: -0.3 }), ...talk(t, T.americans, T.strong + 0.38) };
        }
        out.push({ id: id(nm), pos, facing: nm === 'art' || nm === 'g1' ? 1 : -1, spec: mix(specs[nm], fc, moving ? walk(t, ph, 0.6) : {}, pose, moving ? {} : life(t, ph * 7)) });
      }
      if (n === 18) { // the farmers at the gate, from behind: the second drops his bike on "strong"
        out.push({ id: id('f1'), pos: [-45.03, 0, -15.69], facing: 1, spec: mix(FARMER1, { back: true, armL: 0.35, armR: 0.35, headDY: -2 }) });
        const let_ = t > T.strong;
        out.push({ id: id('f2'), pos: [-45.42, 0, -14.18], facing: -1, spec: mix(FARMER2, { back: true, armL: let_ ? lerp(1.1, 2.4, act(t, T.strong, 0.1, 0.14)) : 1.1, bendL: 40, armR: 0.35, headDY: let_ ? -5 : -2 }) });
      }
      break;
    }
    case 19: { // night: the crews at the first row as the tanks rise
      out.push({ id: id('g1'), pos: [-17.6, 0, -15.4], facing: 1, spec: mix(GI1, face('intent', { look: 0.5 }), { armL: 1.0, bendL: 40, armR: 1.0, bendR: 40, lean: 0.15 }, life(t, 0.2)) });
      out.push({ id: id('g2'), pos: [6.4, 0, -15.2], facing: -1, spec: mix(GI2, face('intent', { look: -0.5 }), { armR: 1.4, bendR: 50, armL: 0.4 }, life(t, 0.6)) });
      out.push({ id: id('art'), pos: [-5.6, 0, -15.9], facing: 1, spec: mix(ARTIST, face('smug', { look: 0.3 }), { armL: 0.35, armR: 1.3, bendR: 60, propR: 'brush' }, life(t, 1.0)) });
      break;
    }
    case 20: { // "then folded it up and drove away before sunrise": he rolls the skin up, heaves it into the truck, dusts his hands
      const tz = TOSS(), up = act(t, tz.lift, 0.3, 0.2), thr = act(t, tz.throw, 0.18, 0.12);
      const pose: F = t < tz.throw ? { armL: lerp(0.8, 2.6, up), bendL: lerp(30, 40, up), armR: lerp(0.8, 2.6, up), bendR: lerp(30, 40, up), lean: lerp(0.35, 0.0, up) }
        : { armL: lerp(2.6, 1.6, thr), bendL: 20, armR: lerp(2.6, 1.6, thr), bendR: 20, lean: lerp(0, 0.1, thr) };
      out.push({ id: id('art'), pos: ART20, facing: -1, spec: mix(ARTIST, beats(t, [[0, 'intent', { look: 0.4, headDY: 5 }], [T.up, 'proud', { look: -0.2 }], [tz.land, 'content', { look: -0.7, turn: -0.3 }]]), pose, life(t, 0.3)) });
      break;
    }
    case 24: { // the sound man covers his ears as the horns roar
      const cov = act(t, T.roar - 0.05, 0.25, 0.12);
      out.push({ id: id('sd'), pos: [639.0, 0, -13.2], facing: -1, spec: mix(SOUND, beats(t, [[0, 'beaming', { look: -0.5 }], [T.roar, 'alarm', { look: 0 }], [T.wrongPlace, 'smug', { look: -0.3 }]]), { armL: lerp(0.4, 2.55, cov), bendL: 100, armR: lerp(0.4, 2.55, cov), bendR: 100 }, life(t, 0.4)) });
      break;
    }
    case 25: { // the officer on the far bank points across; the gun crews beyond him
      const pt = act(t, T.aimed - 0.1, 0.3, 0.12);
      out.push({ id: id('of'), pos: OFFI, facing: 1, spec: mix(OFFICER, { back: true, armR: lerp(1.6, 2.05, pt), bendR: lerp(25, 5, pt), armL: 0.35 }) });
      out.push({ id: id('c1'), pos: [809.8, 0, 5.4], facing: 1, spec: mix({ ...LISTENER, phones: undefined } as CharSpec, { back: true, armL: 1.3, bendL: 40, armR: 1.3, bendR: 40, lean: 0.1 }) });
      out.push({ id: id('c2'), pos: [804.6, 0.09, 4.4], facing: -1, spec: mix({ ...LISTENER, phones: undefined, hat: 'peaked' } as CharSpec, { back: true, armR: 2.6, bendR: 40, armL: 0.35 }) });
      break;
    }
    case 26: { // the real army: infantry file across the bridge beside the tanks
      const k = t - c0;
      for (let i = 0; i < 4; i++) { const x = 651 + i * 2.6 + 1.1 * k; out.push({ id: id('w' + i), pos: [x, bridgeY(x), PONT_WALK], facing: 1, spec: mix([GI1, GI2, GI3, GI1][i], { back: false }, face('bored', { look: 0.6 }), walk(t, i * 0.21, 0.55), { armR: 1.4, bendR: 50, propR: 'rifle' }) }); }
      break;
    }
    case 27: { // the artist sketches the crossing as the sun comes up; the tired ghosts on the bank
      const look = beats(t, [[0, 'intent', { look: 0.6, headDY: 4 }], [T.saved, 'content', { look: 0.2 }]]);
      out.push({ id: id('art'), pos: ART27, facing: 1, spec: mix(ARTIST, look, { armL: 1.2, bendL: 70, propL: 'sketchbook', armR: 1.3, bendR: 60, propR: 'pencil' }, life(t, 0.3)) });
      out.push({ id: id('g2'), pos: [637.6, 0, 294.6], facing: -1, spec: mix(GI2, beats(t, [[0, 'bored', { look: 0.5 }], [T.thousand, 'content', { look: 0.3 }]]), { armL: 0.9, bendL: 100, armR: 0.9, bendR: 100 }, life(t, 0.8)) });
      out.push({ id: id('g3'), pos: [635.5, 0, 295.8], facing: 1, spec: mix(GI3, beats(t, [[0, 'belly', { eyes: 'shut', mouth: 'o' }], [T.fifteen, 'bored', { look: 0.4 }]]), { armL: 2.3, bendL: 60, armR: 0.35 }, life(t, 1.2)) });
      out.push({ id: id('ds'), pos: [638.9, 0, 292.4], facing: -1, spec: mix(DESIGNER, face('content', { look: -0.4 }), { armR: 1.2, bendR: 60, propR: 'mug', armL: 0.35 }, life(t, 0.5)) });
      break;
    }
    case 28: { // "Then the whole thing stayed secret": a clerk pushes the box home on the shelf, flat-faced
      const push = act(t, T.stayed, 0.3, 0.3);
      out.push({ id: id('ck'), pos: [SHELF[0] + 0.24, 0, SHELF[2] + 0.32], facing: -1, spec: mix(garrison({ ...RADIO, phones: undefined } as CharSpec), beats(t, [[0, 'bored', { look: -0.6 }], [T.fifty, 'intent', { look: 0.1 }]]), { armL: lerp(1.45, 1.6, push), bendL: 30, armR: 0.35 }, life(t, 0.3)) });
      break;
    }
  }
  // the workshop tent's floor is duckboards 5 cm high (interiors.tsx): stand people on them, not in them
  for (const a of out) if (a.pos[0] > 197.2 && a.pos[0] < 202.8 && Math.abs(a.pos[2]) < 7 && Math.abs(a.pos[1]) < 0.01) a.pos = [a.pos[0], 0.05, a.pos[2]];
  return out;
}
