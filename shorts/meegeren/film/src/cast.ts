// Who stands where, with which face, at time t. One strong face per phrase, changed on its word and held (ACTING.md);
// dead still between accents; every action is a slow wind-up, a short fast move, then a hold (act()).
// Ids carry the shot number, so the motion filter never blends poses across a cut. The narrator carries the story: nobody's mouth moves.
import { CharSpec, FEET, PX } from './draw';
import { PAINTER, GUARD1, GUARD2, WITNESS, SOLDIER1, SOLDIER2, OFFICER, OFFICER2, CRITIC1, CRITIC2, EXPERT, BUYER, VISITOR1, VISITOR2, VISITOR3 } from './chars';
import { T, V3, shotNo, clamp, lerp, cutOf, STUDIO, HOARD, HALL, OFFICE, MUSEUM, K_, EASEL, OVEN, CRATE, DESK, WALLZ, HANG, sprog } from './cues';

export type Actor = { id: string; spec: CharSpec; pos: V3; facing: 1 | -1; roll?: number; s?: number; noShadow?: boolean; lie?: boolean; air?: boolean; ground?: boolean; pivot?: number; seated?: boolean };

type F = Partial<CharSpec>;
const MOOD: Record<string, F> = {
  calm: { eyes: 'half', mouth: 'line', brow: -0.1, headRot: 0.04, headDY: 1, look: 0 },
  focus: { eyes: 'dot', mouth: 'line', brow: 0.35, headRot: -0.06, headDY: 2, look: 0.5 },
  smug: { eyes: 'half', mouth: 'smirk', brow: 0.25, headRot: -0.1, headDY: -2, look: 0.2 },
  wink: { eyes: 'wedge', mouth: 'smirk', brow: 0.3, headRot: -0.12, headDY: -3, look: 0 },
  grave: { eyes: 'dot', mouth: 'line', brow: 0.5, headRot: 0.05, headDY: 3, look: -0.2 },
  stern: { eyes: 'half', mouth: 'line', brow: 0.55, headRot: -0.04, headDY: 1, look: -0.3 },
  stunned: { eyes: 'ring', mouth: 'o', brow: -0.45, headRot: -0.06, headDY: -4, look: -0.3 },
  laugh: { eyes: 'arc', mouth: 'laughHold', brow: -0.2, headRot: 0.14, headDY: -2, look: -0.2 },
  sneer: { eyes: 'half', mouth: 'smirk', brow: 0.4, headRot: 0.12, headDY: -3, look: 0.3 },
  hurt: { eyes: 'dot', mouth: 'squiggle', brow: -0.5, headRot: 0.16, headDY: 5, look: -0.3 },
  think: { eyes: 'dot', mouth: 'line', brow: 0.2, headRot: -0.1, headDY: -3, look: 0.5 },
  awe: { eyes: 'ring', mouth: 'o', brow: -0.35, headRot: -0.1, headDY: -5, look: 0.4 },
  joy: { eyes: 'sparkle', mouth: 'grin', brow: -0.4, headRot: -0.12, headDY: -6, look: 0.2 },
  proud: { eyes: 'arc', mouth: 'smile', brow: -0.2, headRot: -0.08, headDY: -3, look: 0.3 },
  cheer: { eyes: 'arc', mouth: 'open', brow: -0.3, headRot: 0.08, headDY: -4, look: 0.3 },
  warm: { eyes: 'arc', mouth: 'smile', brow: -0.2, headRot: 0.1, headDY: 3, look: 0.2 },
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

const SEAT = { armL: 0.5, armR: 0.5, legL: 0.5, legR: 0.5, bendL: 85, bendR: 85 } as F;
// the painting arm: the brush lifted to the canvas, with a small dab on each beat
const dab = (t: number, ph = 0): F => ({ armR: 1.35 + 0.12 * Math.max(0, Math.sin(t * 5 + ph)), bendR: 55, propR: 'brush' as const });

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t);
  const out: Actor[] = [];
  const id = (x: string) => x + '_' + n;
  const c0 = cutOf(n);
  const st = (x: number, z: number): V3 => K_(STUDIO, x, 0, z), ho = (x: number, z: number): V3 => K_(HOARD, x, 0, z);
  const of = (x: number, z: number): V3 => K_(OFFICE, x, 0, z), mu = (x: number, z: number): V3 => K_(MUSEUM, x, 0, z), ha = (x: number, z: number): V3 => K_(HALL, x, 0, z);
  const W = WALLZ, H = HANG;
  const painterAtEasel = (mood: F, extra: F = {}) => out.push({ id: id('painter'), pos: st(EASEL.x - 0.85, EASEL.z + 0.4), facing: 1, spec: mix(PAINTER, mood, dab(t), extra, life(t, 0.3)) });
  const guards = (mood = 'stern') => {
    out.push({ id: id('g1'), pos: st(-1.9, -1.8), facing: 1, spec: mix(GUARD1, face(mood, { look: 0.5 }), { armL: 0.15, armR: 0.15 }, life(t, 1.1, 0.5)) });
    out.push({ id: id('g2'), pos: st(2.1, -2.1), facing: -1, spec: mix(GUARD2, face(mood, { look: 0.4 }), { armL: 0.15, armR: 0.15 }, life(t, 2.2, 0.5)) });
    out.push({ id: id('wit'), pos: st(-1.15, -2.3), facing: 1, spec: mix(WITNESS, face('focus', { look: 0.6 }), { armL: 0.9, bendL: 70, armR: 0.5 }, life(t, 0.7, 0.5)) });
  };
  switch (n) {
    case 1: { painterAtEasel(beats(t, [[0, 'focus'], [T.death, 'smug', { look: -0.2 }]])); guards(); break; }
    case 2: { painterAtEasel(beats(t, [[0, 'smug', { look: -0.6 }], [T.fraud, 'wink', { look: -0.7 }]])); break; }
    case 3: { // two soldiers come in with torches
      const u = t - c0;
      out.push({ id: id('s1'), pos: ho(-0.7, 1.4 - 0.5 * u), facing: -1, spec: mix(SOLDIER1, face('focus', { look: -0.4 }), { armR: 1.4, bendR: 20 }, walk(t, 0, 0.7), { armR: 1.4 }) });
      out.push({ id: id('s2'), pos: ho(1.0, 1.8 - 0.5 * u), facing: 1, spec: mix(SOLDIER2, face('focus', { look: 0.4 }), { armL: 1.4, bendL: 20 }, walk(t, 0.3, 0.7), { armL: 1.4 }) });
      break;
    }
    case 4: { // at the crate: one prises, both stare
      out.push({ id: id('s1'), pos: ho(-0.15, -2.2), facing: 1, spec: mix(SOLDIER1, beats(t, [[0, 'focus', { look: 0.4 }], [T.lost, 'awe', { look: 0.5 }]]), { armR: 1.3, bendR: 20 }, life(t, 0.4)) });
      out.push({ id: id('s2'), pos: ho(1.2, -2.25), facing: -1, spec: mix(SOLDIER2, beats(t, [[0, 'focus', { look: 0.3 }], [T.vermeer, 'stunned', { look: 0.4 }]]), { armL: 1.2, bendL: 20 }, life(t, 1.6)) });
      break;
    }
    case 7: { // the officer slaps the file down
      const s = act(t, T.traced, 0.3, 0.12);
      out.push({ id: id('off'), pos: of(DESK.x + 0.25, DESK.z - 0.75), facing: -1, spec: mix(OFFICER, face('stern', { look: -0.5 }), { armR: lerp(0.3, 1.1, clamp(s)), bendR: 40, lean: 0.06 * clamp(s) }, life(t, 0.6)) });
      break;
    }
    case 8: case 9: case 10: case 12: {
      const pm = n === 8 ? face('grave', { look: 0.4 }) : n === 9 ? beats(t, [[0, 'calm', { look: 0.4 }], [T.says, 'smug', { look: 0.3 }]]) : face('smug', { look: 0.4 });
      out.push({ id: id('painter'), pos: of(-0.75, 0.6), facing: 1, seated: true, spec: mix(PAINTER, pm, SEAT, n === 9 ? { armR: lerp(0.5, 1.0, sprog(t, T.painted - 0.3, T.painted)) } : {}, life(t, 0.3, 0.6)) });
      const om = n === 8 ? 'stern' : n === 10 ? 'stunned' : n === 12 ? 'laugh' : 'stern';
      out.push({ id: id('off'), pos: of(DESK.x + 0.3, DESK.z - 0.75), facing: -1, spec: mix(OFFICER, face(om, { look: -0.5 }), n === 12 ? { armL: 0.9, armR: 0.9, bendL: 70, bendR: 70, lean: 0.08 } : { armL: 0.2, armR: 0.25 }, life(t, 1.4, n === 12 ? 2 : 0.6)) });
      if (n !== 8) out.push({ id: id('off2'), pos: of(1.55, -1.3), facing: -1, spec: mix(OFFICER2, face(om, { look: -0.6 }), n === 12 ? { armL: 1.1, bendL: 80, armR: 0.3, lean: -0.08 } : { armL: 0.2, armR: 0.2 }, life(t, 2.4, n === 12 ? 2 : 0.6)) });
      break;
    }
    case 11: { // visitors admire the supper scene
      out.push({ id: id('v1'), pos: mu(H.emmaus - 0.9, W + 1.4), facing: 1, spec: mix(VISITOR1, face('awe', { look: 0.4, eyes: 'dot' }), { armL: 0.6, bendL: 80 }, life(t, 0.4)) });
      out.push({ id: id('v2'), pos: mu(H.emmaus + 0.9, W + 1.6), facing: -1, spec: mix(VISITOR2, face('proud', { look: 0.4 }), { armR: 1.2, bendR: 30 }, life(t, 1.5)) });
      break;
    }
    case 13: { painterAtEasel(beats(t, [[0, 'focus'], [T.brandNew, 'proud', { look: -0.2 }]])); guards('stern');
      // the witness's face turns to awe as the picture appears
      const w = out.find((a) => a.id.startsWith('wit')); if (w && t > T.brandNew) w.spec = mix(WITNESS, face('awe', { look: 0.6 }), { armL: 0.9, bendL: 70 });
      break; }
    case 14: { out.push({ id: id('painter'), pos: st(EASEL.x - 0.85, EASEL.z + 0.4), facing: 1, spec: mix(PAINTER, face('smug', { look: -0.5 }), { armR: 0.4, armL: 0.3 }, life(t, 0.3)) }); break; }
    case 15: { // the critics sneer; he stands aside, hurt
      out.push({ id: id('c1'), pos: mu(H.own - 0.75, W + 1.3), facing: 1, spec: mix(CRITIC1, beats(t, [[0, 'sneer', { look: 0.4 }], [T.worthless - 0.1, 'laugh']]), { armR: 1.3, bendR: 20, propR: 'pointer' }, life(t, 0.5, 1.5)) });
      out.push({ id: id('c2'), pos: mu(H.own + 0.8, W + 1.2), facing: -1, spec: mix(CRITIC2, beats(t, [[0, 'sneer', { look: -0.4 }], [T.worthless - 0.05, 'laugh']]), { armL: 0.9, bendL: 70 }, life(t, 1.7, 1.5)) });
      out.push({ id: id('painter'), pos: mu(H.own + 2.0, W + 1.9), facing: -1, spec: mix(PAINTER, beats(t, [[0, 'calm', { look: -0.4 }], [T.worthless, 'hurt']]), { armL: 0.15, armR: 0.15 }, life(t, 0.2)) });
      break;
    }
    case 16: { // the expert before the empty frame: he believes; "none" lands as a shrug
      out.push({ id: id('ex'), pos: mu(H.empty - 0.85, W + 1.0), facing: 1, spec: mix(EXPERT, beats(t, [[0, 'think', { look: 0.6 }], [T.bible, 'proud', { look: 0.6 }], [T.none, 'hurt', { look: 0.5 }]]), t > T.none ? { armL: 1.0, armR: 1.0, bendL: 90, bendR: 90 } : { armR: 1.3, bendR: 70, armL: 0.3 }, life(t, 0.8)) });
      break;
    }
    case 17: { painterAtEasel(face('sneer', { look: 0.5 })); break; }
    case 18: { // scraping the old painting off
      out.push({ id: id('painter'), pos: st(-2.4, -2.15), facing: 1, spec: mix(PAINTER, face('focus', { look: 0.2, headDY: 6 }), { armR: 1.0 + 0.25 * Math.sin(t * 7), bendR: 50, propR: 'scraper', lean: 0.1 }, life(t, 0.3)) });
      break;
    }
    case 19: { // at the oven, checking his watch
      out.push({ id: id('painter'), pos: st(OVEN.x - 1.05, OVEN.z + 0.75), facing: 1, spec: mix(PAINTER, beats(t, [[0, 'focus', { look: 0.5 }], [T.hours, 'smug', { look: -0.3 }]]), { armL: 1.2, bendL: 100, propL: 'watch', armR: 0.3 }, life(t, 0.5)) });
      break;
    }
    case 20: { out.push({ id: id('ex'), pos: mu(H.emmaus - 0.55, W + 0.75), facing: 1, spec: mix(EXPERT, face('focus', { look: 0.7, eyes: 'dot' }), { armR: 1.5, bendR: 110, propR: 'loupe', lean: 0.1 }, life(t, 0.5)) }); break; }
    case 21: {
      const up = act(t, T.proof, 0.2, 0.18);
      out.push({ id: id('ex'), pos: mu(H.emmaus - 0.55, W + 0.9), facing: 1, spec: mix(EXPERT, face('joy', { look: 0.3 }), { armL: lerp(0.4, 2.5, clamp(up)), armR: lerp(0.4, 2.5, clamp(up)), bendL: 20, bendR: 20, sq: 0.04 * clamp(up) }, life(t, 0.5, 1.5)) });
      break;
    }
    case 22: { out.push({ id: id('buyer'), pos: ha(-0.3, 0.6), facing: 1, spec: mix(BUYER, beats(t, [[0, 'proud', { look: 0.6 }], [T.forgery, 'joy', { look: 0.6, eyes: 'arc' }]]), { armL: 0.8, bendL: 80, armR: 0.9, bendR: 80 }, life(t, 0.5)) }); break; }
    case 23: { // the crowd cheers him
      out.push({ id: id('painter'), pos: mu(H.emmaus, W + 1.3), facing: 1, spec: mix(PAINTER, face('proud', { look: 0 }), { armR: lerp(0.3, 2.4, sprog(t, T.hero - 0.2, T.hero + 0.1)), bendR: 20 }, life(t, 0.5)) });
      out.push({ id: id('v1'), pos: mu(H.emmaus - 0.72, W + 1.9), facing: 1, spec: mix(VISITOR1, face('cheer'), { armL: 2.3, armR: 2.1, bendL: 20, bendR: 20 }, life(t, 0.2, 2)) });
      out.push({ id: id('v2'), pos: mu(H.emmaus + 0.72, W + 2.0), facing: -1, spec: mix(VISITOR2, face('cheer'), { armR: 2.4, bendR: 30, propL: 'newspaper', armL: 0.8, paperHead: 'DAILY NEWS 1947', paperTxt: 'HE FOOLED/GOERING!' }, life(t, 1.3, 2)) });
      out.push({ id: id('v3'), pos: mu(H.emmaus + 1.15, W + 1.1), facing: -1, spec: mix(VISITOR3, face('cheer'), { armL: 2.2, armR: 2.2, bendL: 30, bendR: 30 }, life(t, 2.1, 2)) });
      break;
    }
    case 24: { // back in the studio: he turns to us and winks on "saved"
      painterAtEasel(beats(t, [[0, 'focus'], [T.saved, 'wink', { look: -0.6 }]]), t > T.saved ? { armR: 0.5, propR: 'brush' as const } : {}); guards(); break;
    }
    default: break;
  }
  return out;
}
