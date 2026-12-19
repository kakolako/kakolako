// Who stands where, with which face, at time t. One strong face per phrase, changed on its word and held (ACTING.md);
// dead still between accents; every action is a slow wind-up, a short fast move, then a hold (act()).
// Ids carry the shot number, so the motion filter never blends poses across a cut. The narrator carries the story: nobody's mouth moves.
import { CharSpec, FEET, PX } from './draw';
import { GIRL, MOTHER, PAX1, FATHER, MAN1, MAN2 } from './chars';
import { T, V3, shotNo, clamp, lerp, cutOf, SKY, CABIN, JUN, J, K_, creekX, HUT, sprog } from './cues';

export type Actor = { id: string; spec: CharSpec; pos: V3; facing: 1 | -1; roll?: number; s?: number; noShadow?: boolean; lie?: boolean; air?: boolean; ground?: boolean; pivot?: number; seated?: boolean };

type F = Partial<CharSpec>;
const MOOD: Record<string, F> = {
  calm: { eyes: 'half', mouth: 'line', brow: -0.1, headRot: 0.04, headDY: 1, look: 0 },
  numb: { eyes: 'dot', mouth: 'line', brow: -0.3, headRot: 0.1, headDY: 3, look: 0 },
  asleep: { eyes: 'shut', mouth: 'line', brow: -0.2, headRot: 0.12, headDY: 4 },
  dazed: { eyes: 'half', mouth: 'o', brow: -0.35, headRot: 0.14, headDY: 4, look: -0.3 },
  grit: { eyes: 'half', mouth: 'line', brow: 0.45, headRot: -0.06, headDY: 3, look: 0.3 },
  weary: { eyes: 'half', mouth: 'line', brow: -0.45, headRot: 0.2, headDY: 6, look: -0.2 },
  hurt: { eyes: 'dot', mouth: 'squiggle', brow: -0.5, headRot: 0.16, headDY: 5, look: 0 },
  think: { eyes: 'dot', mouth: 'line', brow: 0.2, headRot: -0.1, headDY: -3, look: 0.5 },
  spark: { eyes: 'ring', mouth: 'o', brow: -0.4, headRot: -0.08, headDY: -5, look: 0.2 },
  warm: { eyes: 'arc', mouth: 'smile', brow: -0.2, headRot: 0.1, headDY: 3, look: 0.2 },
  teach: { eyes: 'half', mouth: 'smile', brow: 0.1, headRot: -0.1, headDY: -2, look: 0.4 },
  gentle: { eyes: 'dot', mouth: 'smile', brow: -0.15, headRot: 0.06, headDY: 1, look: 0 },
  relief: { eyes: 'arc', mouth: 'smile', brow: -0.35, headRot: 0.14, headDY: 5, look: 0, blush: true },
  fear: { eyes: 'ring', mouth: 'o', brow: -0.4, headRot: -0.08, headDY: -3, look: -0.6 },
};
const face = (m: string, extra: F = {}): F => ({ ...MOOD[m], ...extra });
const life = (t: number, ph: number, k = 1): F => ({ __life: true, headDY: k * 1.0 * Math.sin(t * 2.1 + ph) } as F);
const mix = (base: CharSpec, ...fs: F[]): CharSpec => {
  const out = { ...base } as Record<string, unknown>;
  const adds: F[] = [];
  for (const f of fs) { if ((f as Record<string, unknown>).__life) { adds.push(f); continue; } for (const [k, v] of Object.entries(f)) out[k] = v; }
  for (const f of adds) for (const [k, v] of Object.entries(f)) if (k !== '__life') out[k] = ((out[k] as number | undefined) ?? 0) + (v as number);
  return out as CharSpec;
};
const beats = (t: number, list: [number, string, F?][]): F => { let cur: F = {}; for (const [a, m, x] of list) if (t >= a) cur = face(m, x ?? {}); return cur; };
const ease = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
export const act = (t: number, at: number, wind = 0.3, hit = 0.14) => t < at - wind ? 0 : t < at ? -0.18 * ease((t - (at - wind)) / wind) : -0.18 + 1.18 * (1 - (1 - clamp((t - at) / hit)) ** 3);

// where a card's mitten is in the world (the limb maths of draw.ts)
export const handWorld = (a: Actor, cam: V3, side: 'L' | 'R', fwd = 0.03): V3 => {
  const sp = a.spec as unknown as { armL: number; armR: number; bodyY?: number };
  const [hx, hy] = side === 'L' ? [90 + Math.sin(-sp.armL) * 80, 220 + Math.cos(-sp.armL) * 80 + (sp.bodyY ?? 0)] : [166 + Math.sin(sp.armR) * 80, 220 + Math.cos(sp.armR) * 80 + (sp.bodyY ?? 0)];
  const yaw = Math.atan2(cam[0] - a.pos[0], cam[2] - a.pos[2]); const s = a.s ?? 1;
  const right = ((hx - 128) / PX) * s, up = ((FEET - hy) / PX) * s;
  return [a.pos[0] + Math.cos(yaw) * right + Math.sin(yaw) * fwd, a.pos[1] + up, a.pos[2] - Math.sin(yaw) * right + Math.cos(yaw) * fwd];
};
const walk = (t: number, ph = 0, per = 0.62): F => { const w = Math.sin(((t + ph) / per) * Math.PI); return { legL: 0.05 + 0.26 * w, legR: -0.05 - 0.26 * w, armL: 0.3 - 0.1 * w, armR: 0.3 + 0.1 * w, headDY: 0.6 * Math.abs(w) }; };

// ---- the falling seat row (sky set): its motion is shared with the set, so the girl rides in it ----
export const rowTumble = (t: number) => {
  const n = shotNo(t);
  if (n === 6) { const u = t - cutOf(6); return { rx: 0.4 * Math.sin(u * 1.7), rz: 0.35 * Math.sin(u * 1.3 + 1) + u * 0.35, ry: 0.5 * Math.sin(u * 0.9) }; }
  return { rx: 0.05 * Math.sin(t * 1.1), rz: 0.07 * Math.sin(t * 0.8 + 1), ry: 0.1 * Math.sin(t * 0.6) };
};
// the walk along the bank, from the clearing to the creek (S10-S13): a slow trudge toward -z
export const bankZ = (t: number) => clamp(14 - 1.6 * (t - cutOf(10)) , -20, 14);
export const WADE = { z0: -24, z1: -25.6 };

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t);
  const out: Actor[] = [];
  const id = (x: string) => x + '_' + n;
  const c0 = cutOf(n);
  const GIRLY = 0;   // her feet on the ground
  switch (n) {
    case 1: case 2: { // in the falling row: calm, hair streaming
      const r = rowTumble(t);
      out.push({ id: id('girl'), pos: K_(SKY, 0, -0.1, 0.12), facing: 1, seated: true, roll: r.rz * 0.6, pivot: 0.9, noShadow: true,
        spec: mix(GIRL, face('calm', { look: 0.1 }), { armL: 0.5, armR: 0.5, legL: 0.5, legR: 0.5, bendL: 80, bendR: 80 }, life(t, 0.2, 0.6)) });
      break;
    }
    case 4: { // the cabin: she at the window seat, her mother beside her, a man across the aisle
      out.push({ id: id('girl'), pos: K_(CABIN, -1.0, 0, 0.1), facing: 1, seated: true,
        spec: mix(GIRL, beats(t, [[0, 'calm', { look: -0.7 }], [T.plane, 'warm', { look: -0.6 }]]), { armL: 0.5, armR: 0.5, legL: 0.5, legR: 0.5, bendL: 85, bendR: 85 }, life(t, 0.2)) });
      out.push({ id: id('mum'), pos: K_(CABIN, 0.1, 0, 0.1), facing: 1, seated: true,
        spec: mix(MOTHER, face('gentle', { look: -0.3 }), { armL: 0.5, armR: 0.5, legL: 0.5, legR: 0.5, bendL: 85, bendR: 85 }, life(t, 1.4)) });
      out.push({ id: id('pax'), pos: K_(CABIN, 1.2, 0, 0.1), facing: -1, seated: true,
        spec: mix(PAX1, face('numb', { look: 0.2 }), { armL: 0.5, armR: 0.5, legL: 0.5, legR: 0.5, bendL: 85, bendR: 85 }, life(t, 2.6)) });
      break;
    }
    case 6: { // the tumbling row: she is strapped in, eyes wide on "strapped", then shut
      const r = rowTumble(t);
      out.push({ id: id('girl'), pos: K_(SKY, 0, -0.1, 0.12), facing: 1, seated: true, roll: r.rz * 0.6, pivot: 0.9, noShadow: true,
        spec: mix(GIRL, beats(t, [[0, 'fear'], [T.strapped + 0.3, 'calm', { eyes: 'shut' }]]), { armL: 0.5, armR: 0.5, legL: 0.5, legR: 0.5, bendL: 80, bendR: 80 }) });
      break;
    }
    case 7: { // she lies on the jungle floor on her back, eyes shut, then they open on "woke"
      const o = sprog(t, T.woke, T.woke + 0.5);
      out.push({ id: id('girl'), pos: J(-0.1, 0.08, 0), facing: 1, roll: -1.5, pivot: 0.5, noShadow: false, lie: true,
        spec: mix(GIRL, beats(t, [[0, 'asleep'], [T.woke, 'dazed']]), { armL: 0.35 + 0.3 * o, armR: 0.35, legL: 0.1, legR: -0.1, bendL: 20, bendR: 20 }) });
      break;
    }
    case 8: { // still lying, small in the wide; she turns her head
      const o = sprog(t, T.gone - 0.2, T.gone + 0.4);
      out.push({ id: id('girl'), pos: J(0.9, 0.08, 1.6), facing: 1, roll: lerp(-1.5, -1.2, o), pivot: 0.5, lie: true,
        spec: mix(GIRL, face('dazed', { look: -0.6 }), { armL: 0.4, armR: 0.4 }) });
      break;
    }
    case 9: { // she stands, a bare foot and one white sandal, dazed
      const up = act(t, c0 + 0.1, 0.15, 0.3);
      out.push({ id: id('girl'), pos: J(0, GIRLY, 0), facing: 1,
        spec: mix(GIRL, beats(t, [[0, 'dazed'], [T.easy, 'grit', { look: 0.4 }]]), { armL: 0.2 + 0.1 * up, armR: 0.45, legL: 0.05, legR: -0.1, lean: 0.04 }, life(t, 0.3)) });
      break;
    }
    case 10: { // the tally trunk, then she walks on
      const wz = 16.0 - 0.5 * (t - c0);
      out.push({ id: id('girl'), pos: J(5.0, GIRLY, wz), facing: -1,
        spec: mix(GIRL, face('weary'), walk(t, 0, 0.8), { lean: 0.05 }) });
      break;
    }
    case 11: { // rain and hunger: she sits against a root, head down, hugging her knees
      out.push({ id: id('girl'), pos: J(2.2, GIRLY, 12.4), facing: 1, seated: true,
        spec: mix(GIRL, beats(t, [[0, 'weary'], [T.hunger, 'hurt']]), { armL: 0.9, armR: 0.9, bendL: 80, bendR: 80, legL: 0.5, legR: 0.5, lean: 0.12 }, life(t, 0.4, 0.5)) });
      break;
    }
    case 12: { // the arm: raised, a graze on it
      out.push({ id: id('girl'), pos: J(2.2, GIRLY, 12.4), facing: 1, seated: true,
        spec: mix(GIRL, face('hurt'), { armL: 1.5, bendL: 70, armR: 0.8, legL: 0.5, legR: 0.5, bendR: 80 }) });
      break;
    }
    case 13: { // she stops; a thought lands on "remembered"
      out.push({ id: id('girl'), pos: J(2.2, GIRLY, 12.4), facing: 1,
        spec: mix(GIRL, beats(t, [[0, 'weary'], [T.stopped - 0.05, 'numb'], [T.remembered, 'spark']]), { armL: 0.25, armR: 0.25 }, life(t, 0.2)) });
      break;
    }
    case 14: { // the memory: her father crouched by the creek, pointing at the water, the girl listening beside him
      const pt = act(t, T.follow - 0.3, 0.25, 0.25);
      const fx = creekX(22) - 1.9;
      out.push({ id: id('dad'), pos: J(fx, 0, 22.2), facing: 1, seated: true,
        spec: mix(FATHER, beats(t, [[0, 'teach'], [T.her + 0.5, 'gentle']]), { armR: lerp(0.5, 1.9, pt), armL: 0.5, legL: 0.5, legR: 0.5, bendL: 85, bendR: 85 }, life(t, 0.6)) });
      out.push({ id: id('girl'), pos: J(fx + 1.0, 0, 22.0), facing: -1, s: 0.9,
        spec: mix(GIRL, face('warm', { look: -0.5 }), { armL: 0.3, armR: 0.3 }, life(t, 1.9)) });
      break;
    }
    case 17: { // wading down the creek, knee deep
      const wz = WADE.z0 - 1.0 * (t - c0);
      out.push({ id: id('girl'), pos: J(creekX(wz) + 0.1, -0.22, wz), facing: 1,
        spec: mix(GIRL, face('grit', { look: 0 }), walk(t, 0, 0.9), { lean: 0.04 }) });
      break;
    }
    case 18: { // swimming: head and shoulders, arms stroking
      const wz = -79.4 - 0.9 * (t - c0);
      const st = Math.sin((t - c0) * 5.5);
      out.push({ id: id('girl'), pos: J(creekX(wz) + 0.3, -0.18, wz), facing: 1, roll: 1.38 + 0.04 * st, pivot: 0.5,
        spec: mix(GIRL, face('grit', { look: 0.6 }), { armL: 2.4 + 0.5 * st, armR: 2.4 - 0.5 * st, bendL: 30, bendR: 30, legL: 0.1 * st, legR: -0.1 * st }) });
      break;
    }
    case 19: { // she wades out and stumbles up the bank to the hut
      const u = sprog(t, c0, c0 + 0.9);
      const hx = HUT.x - 2.6, bz = HUT.z + 3.4;
      out.push({ id: id('girl'), pos: J(lerp(creekX(HUT.z) + 6, hx, u), lerp(-0.2, 0, u), lerp(HUT.z + 5, bz, u)), facing: 1,
        spec: mix(GIRL, face('weary'), walk(t, 0, 0.8), { lean: 0.1 }) });
      break;
    }
    case 20: { // she sits against the hut post, spent; the men come, a hand held out
      const m = sprog(t, c0 + 0.5, c0 + 1.8);
      out.push({ id: id('girl'), pos: J(HUT.x - 1.4, 0, HUT.z + 1.8), facing: 1, seated: true,
        spec: mix(GIRL, beats(t, [[0, 'weary'], [T.found, 'relief']]), { armL: 0.6, armR: 0.6, legL: 0.5, legR: 0.5, bendL: 80, bendR: 80 }, life(t, 0.4, 0.5)) });
      out.push({ id: id('m1'), pos: J(lerp(HUT.x + 9, HUT.x + 1.4, m), 0, lerp(HUT.z - 4, HUT.z + 0.9, m)), facing: -1,
        spec: mix(MAN1, face('gentle', { look: 0.3 }), walk(t, 0, 0.7)) });
      out.push({ id: id('m2'), pos: J(lerp(HUT.x + 10.4, HUT.x + 2.6, m), 0, lerp(HUT.z - 5.2, HUT.z - 0.2, m)), facing: -1,
        spec: mix(MAN2, face('fear', { eyes: 'dot', look: 0.2 }), walk(t, 0.3, 0.7)) });
      break;
    }
    case 21: { // soft in the background: she, in the arm of one man
      out.push({ id: id('girl'), pos: J(HUT.x + 0.2, 0, HUT.z + 0.4), facing: 1, seated: true,
        spec: mix(GIRL, face('relief'), { armL: 0.6, armR: 0.6, legL: 0.5, legR: 0.5, bendL: 80, bendR: 80 }, life(t, 0.4, 0.5)) });
      break;
    }
    case 22: { // the canoe: she sits in the middle, the men at bow and stern
      const rx = creekX(-118) + 0.9, bob = 0.015 * Math.sin(t * 2.2);
      const cz = -118 - 0.7 * (t - c0);
      out.push({ id: id('m1'), pos: J(rx, -0.1 + bob, cz + 1.7), facing: 1, seated: true, spec: mix(MAN1, face('gentle'), { armL: 0.9, armR: 0.9, legL: 0.5, legR: 0.5, bendL: 80, bendR: 80 }) });
      out.push({ id: id('girl'), pos: J(rx, -0.1 + bob, cz), facing: 1, seated: true,
        spec: mix(GIRL, beats(t, [[0, 'relief'], [T.sentence, 'warm']]), { armL: 0.5, armR: 0.5, legL: 0.5, legR: 0.5, bendL: 80, bendR: 80 }, life(t, 0.3, 0.6)) });
      out.push({ id: id('m2'), pos: J(rx, -0.1 + bob, cz - 1.7), facing: -1, seated: true, spec: mix(MAN2, face('gentle'), { armL: 0.9, armR: 0.9, legL: 0.5, legR: 0.5, bendL: 80, bendR: 80 }) });
      break;
    }
    default: break;
  }
  return out;
}
