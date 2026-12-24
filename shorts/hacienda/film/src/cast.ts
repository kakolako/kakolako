// Who stands where, with which face, at time t. One strong face per phrase, changed on its word and held; still between accents.
// Ids carry the take number, so the motion filter never blends poses across a cut. The narrator carries the story: no mouths move.
import { CharSpec, FEET, PX } from './draw';
import { TIMM, COOK, OWNER, PAINTR, DRIVER, PUMPER, JUDGE, CROWD } from './chars';
import { T, V3, shotNo, takeOf, clamp, lerp, cutOf, FLOOR, FIELD, K_, sprog, prog, planeAt, onBoat, carAt, truckAt, SEAT_P, SEAT_C, BoatState } from './cues';

export type Actor = { id: string; spec: CharSpec; pos: V3; facing: 1 | -1; roll?: number; s?: number; noShadow?: boolean; lie?: boolean; air?: boolean; ground?: boolean; pivot?: number; seated?: boolean };

type F = Partial<CharSpec>;
const MOOD: Record<string, F> = {
  calm: { eyes: 'half', mouth: 'line', brow: -0.1, headRot: 0.04, headDY: 1, look: 0 },
  focus: { eyes: 'dot', mouth: 'line', brow: 0.35, headRot: -0.06, headDY: 2, look: 0.5 },
  smug: { eyes: 'half', mouth: 'smirk', brow: 0.25, headRot: -0.1, headDY: -2, look: 0.2 },
  sly: { eyes: 'half', mouth: 'smirk', brow: 0.45, headRot: 0.08, headDY: 1, look: -0.5 },
  grave: { eyes: 'dot', mouth: 'line', brow: 0.5, headRot: 0.05, headDY: 3, look: -0.2 },
  stern: { eyes: 'half', mouth: 'line', brow: 0.55, headRot: -0.04, headDY: 1, look: -0.3 },
  stunned: { eyes: 'ring', mouth: 'o', brow: -0.45, headRot: -0.06, headDY: -4, look: -0.3 },
  sneer: { eyes: 'half', mouth: 'smirk', brow: 0.4, headRot: 0.12, headDY: -3, look: 0.3 },
  hurt: { eyes: 'dot', mouth: 'squiggle', brow: -0.5, headRot: 0.16, headDY: 5, look: -0.3 },
  think: { eyes: 'dot', mouth: 'line', brow: 0.2, headRot: -0.1, headDY: -3, look: 0.5 },
  doubt: { eyes: 'half', mouth: 'squiggle', brow: -0.3, headRot: 0.12, headDY: 2, look: -0.4 },
  joy: { eyes: 'sparkle', mouth: 'grin', brow: -0.4, headRot: -0.12, headDY: -6, look: 0.2 },
  proud: { eyes: 'arc', mouth: 'smile', brow: -0.2, headRot: -0.08, headDY: -3, look: 0.3 },
  warm: { eyes: 'line', mouth: 'smile', brow: -0.2, headRot: 0.1, headDY: 3, look: 0.2 },
  bored: { eyes: 'half', mouth: 'yawn', brow: -0.1, headRot: 0.14, headDY: -2, look: 0.2 },
  tired: { eyes: 'half', mouth: 'squiggle', brow: -0.35, headRot: 0.1, headDY: 5, look: 0.4 },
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
export const walk = (t: number, ph = 0, per = 0.62): F => { const w = Math.sin(((t + ph) / per) * Math.PI); return { legL: 0.05 + 0.26 * w, legR: -0.05 - 0.26 * w, armL: 0.3 - 0.1 * w, armR: 0.3 + 0.1 * w, headDY: 0.6 * Math.abs(w) }; };



type B = NonNullable<BoatState>;
export const pumpAng = (t: number) => (shotNo(t) === 17 ? 0.35 + 0.55 * Math.sin((t - cutOf(17)) * 9) : 0.4);
export function castAt(t: number, cam: V3): Actor[] {
  const n = shotNo(t), out: Actor[] = [], c0 = cutOf(n);
  const id = (x: string) => x + '_' + takeOf(n);
  const b = planeAt(t) as B;
  const aboard = (name: string, x: number, y: number, z: number, s: number, spec: CharSpec, extra: Partial<Actor> = {}) => {
    const p = onBoat(b, x, y, z), yc = Math.atan2(cam[0] - p[0], cam[2] - p[2]), along = Math.cos(b.yaw) * Math.cos(yc) + Math.sin(b.yaw) * Math.sin(yc);
    out.push({ id: id(name), pos: p, facing: 1, s, spec, roll: b.pitch * along * 0.9, pivot: 0, seated: true, ...extra });
  };
  const pilot = (...f: F[]) => aboard('timm', SEAT_P.x, SEAT_P.y, 0.02, 0.86, mix(TIMM, { armR: 1.35, bendR: 25, armL: 0.45, bendL: 60 }, ...f));
  const cook = (roll: number, dy: number, ...f: F[]) => aboard('cook', SEAT_C.x, SEAT_C.y + dy, 0.0, 0.84, mix(COOK, { armL: 0.4, armR: 0.4 }, ...f), { roll });
  const inCar = (f: F, paint: F) => {
    const q = carAt(t)!; const at = (x: number, y: number, z: number): V3 => [q[0] + x, q[1] + y, q[2] + z];
    out.push({ id: id('paint'), pos: at(-0.98, 0.66, 0.1), facing: 1, spec: mix(PAINTR, { armR: 2.05 + 0.13 * Math.sin(t * 9), bendR: 8, armL: 0.9, bendL: 50, lean: 0.05 }, paint, life(t, 0.7, 0.8)), seated: true, pivot: 0 });
    out.push({ id: id('drive'), pos: at(0.28, 0.36, 0.28), facing: 1, s: 0.72, spec: mix(DRIVER, { armL: 1.2, armR: 1.2, bendL: 30, bendR: 30 }, f, life(t, 1.9, 0.6)), seated: true, pivot: 0 });
  };
  const fl = (x: number, z: number): V3 => K_(FLOOR, x, 0, z), fi = (x: number, z: number): V3 => K_(FIELD, x, 0, z);
  switch (n) {
    case 1: case 26: case 27: {
      pilot(n === 27 ? face('warm', { look: 0.2 }) : face('focus', { look: 0.5 }), life(t, 0.3, 0.5));
      inCar(face('stunned', { look: 0.3 }), n === 27 ? beats(t, [[0, 'proud', { look: 0.3 }], [T.fox, 'sly', { look: 0.1 }]]) : face('focus', { look: 0.5 })); break;
    }
    case 3: case 4: { // the owner turns out his pockets; the repairman looks up from the machine
      out.push({ id: id('own'), pos: fl(-0.98, 0.25), facing: 1, spec: mix(OWNER, beats(t, [[0, 'tired', { look: -0.3 }], [T.strug - 0.05, 'hurt', { look: -0.2 }], [T.its, 'doubt', { look: 0.5 }], [T.idea, 'stunned', { look: 0.6 }]]), t < T.its ? { armL: 0.75, armR: 0.75, bendL: 70, bendR: 70 } : { armL: 0.3, armR: 0.5 }, life(t, 0.3, 0.5)) });
      const up = sprog(t, T.its + 0.55, T.idea - 0.25), hop = act(t, T.idea, 0.25, 0.12);
      out.push({ id: id('timm'), pos: fl(0.78, 0.35), facing: 1, spec: mix(TIMM, beats(t, [[0, 'focus', { look: 0.6 }], [T.its + 0.6, 'think', { look: -0.4 }], [T.idea, 'joy', { look: -0.4 }]]), { bodyY: 26 * (1 - up), legBend: undefined, armR: lerp(1.25, 0.4, up), bendR: 40, armL: lerp(0.3, 2.5, clamp(hop)), bendL: 8 }, t < T.idea - 0.3 ? { propR: 'wrench' as CharSpec['propR'] } : {}, life(t, 1.3, 0.5)) });
      break;
    }
    case 5: { pilot(beats(t, [[0, 'proud', { look: 0.4 }], [T.longer, 'joy', { look: 0.3 }]]), t > T.longer - 0.1 && t < T.ever + 0.4 ? { armL: 2.3, bendL: 12 } : {}, life(t, 0.3, 0.5)); break; }
    case 6: case 7: {
      const slump = sprog(t, T.failed - 0.1, T.failed + 0.3);
      out.push({ id: id('timm'), pos: fi(-0.85, 0.7), facing: 1, spec: mix(TIMM, beats(t, [[0, 'focus', { look: -0.6 }], [T.tried, 'grave', { look: -0.4 }], [T.failed, 'hurt', { look: -0.3 }], [T.three2 + 0.35, 'stern', { look: -0.6 }]]), t < T.tried ? { armL: 1.1, bendL: 20 } : { armL: 0.2, armR: 0.2 }, { soot: t > T.tried } as F, { headDY: 5 * slump }, life(t, 0.3, 0.5)) });
      break;
    }
    case 8: case 9: case 10: {
      pilot(face('focus', { look: 0.5 }), life(t, 0.3, 0.5));
      inCar(beats(t, [[0, 'focus', { look: 0.4 }], [T.paints, 'stunned', { look: -0.4 }]]), beats(t, [[0, 'stunned', { look: 0.5 }], [T.paints - 0.1, 'focus', { look: 0.6 }], [T.why - 0.05, 'doubt', { look: 0.3 }]]));
      if (n === 10) { const p = out.find((a) => a.id.startsWith('paint'))!; const k = clamp(act(t, T.why, 0.2, 0.15)); p.spec = { ...p.spec, armL: lerp(0.9, 1.35, k), armR: lerp(2.0, 1.35, k), bendL: 75, bendR: 75 }; }
      break;
    }
    case 11: {
      pilot(face('focus', { look: 0.5 }), life(t, 0.3, 0.5));
      cook(-0.2 * sprog(t, T.two, T.one2), -0.1 * sprog(t, T.two, T.one2), t < T.one2 - 0.25 ? face('tired', { look: -0.3 }) : { eyes: 'shut', mouth: 'smile', brow: -0.2, headRot: -0.22, headDY: 5 + 1.5 * Math.sin(t * 2.4) });
      break;
    }
    case 12: {
      pilot(face('focus', { look: 0.4 }), life(t, 0.3, 0.5));
      aboard('cook', SEAT_C.x + 0.12, SEAT_C.y + 0.02, 0.32, 0.84, mix(COOK, face('focus', { look: 0.3, headDY: 4 }), { armL: 0.55, armR: 0.75, bendL: 10, bendR: 10 }, life(t, 1.4, 0.6)));
      const q = truckAt(t)!; out.push({ id: id('pump'), pos: [q[0] - 0.35, q[1] + 0.9, q[2] + 0.2], facing: 1, s: 0.98, spec: mix(PUMPER, beats(t, [[0, 'focus', { look: 0.2 }], [T.sends, 'proud', { look: 0.2 }]]), { armL: 2.5, armR: 2.3, bendL: 12, bendR: 12, headRot: -0.1 }, life(t, 2.1, 0.8)), seated: true, pivot: 0 });
      break;
    }
    case 13: case 14: { // the head drops in steps, then he is gone
      const nod = 0.35 * sprog(t, T.d36 + 0.6, T.d36 + 1.1) - 0.25 * sprog(t, T.d36 + 1.2, T.d36 + 1.32) + 0.9 * sprog(t, T.asleep - 0.05, T.asleep + 0.3);
      pilot(t < T.d36 + 1.15 ? face('tired', { look: 0.3 }) : t < T.asleep - 0.02 ? { eyes: 'half', mouth: 'line', brow: -0.4 } : { eyes: 'shut', mouth: 'o', brow: -0.2 }, { headRot: 0.32 * nod, headDY: 12 * nod }, t > T.asleep ? { armR: 0.5, bendR: 40, armL: 0.25 } : {}, life(t, 0.3, 0.7));
      cook(-0.2, -0.1, { eyes: 'shut', mouth: 'smile', brow: -0.2, headRot: -0.22, headDY: 5 + 1.5 * Math.sin(t * 2.4) }); break;
    }
    case 15: {
      pilot(t < T.wakes ? { eyes: 'shut', mouth: 'o', brow: -0.2, headRot: 0.28, headDY: 11, armR: 0.5, bendR: 40 } : face('stunned', { look: 0.3, headDY: -8, armR: 1.5, bendR: 10, armL: 1.3, bendL: 30 }), life(t, 0.3, 0.5));
      cook(t < T.wakes + 0.45 ? -0.2 : 0, t < T.wakes + 0.45 ? -0.1 : 0, t < T.wakes + 0.45 ? { eyes: 'shut', mouth: 'smile', headRot: -0.22, headDY: 5 } : face('stunned', { look: 0.4, armL: 1.6, armR: 1.6, bendL: 40, bendR: 40 })); break;
    }
    case 16: case 17: { // breath in the cold; Cook works the pump
      pilot(beats(t, [[0, 'tired', { look: 0.4 }], [T.dies, 'stunned', { look: -0.2 }], [T.heat - 0.2, 'hurt', { look: 0.3 }]]), t > T.heat - 0.2 ? { headDX: 0.8 * Math.sin(t * 40) } as F : {}, life(t, 0.3, 0.5));
      const pk = pumpAng(t);
      cook(0, -0.02, beats(t, [[0, 'calm', { look: 0.4 }], [T.dies, 'stunned', { look: 0.4 }], [cutOf(17), 'stern', { look: 0.5 }]]), n === 17 ? { armR: 0.95 + 0.5 * pk, bendR: 20, lean: 0.05 + 0.04 * Math.sin(pk * 3) } : {}, life(t, 1.7, 0.5)); break;
    }
    case 18: case 19: {
      const up = act(t, T.brk, 0.25, 0.14);
      pilot(beats(t, [[0, 'tired', { look: 0.4 }], [T.brk, 'joy', { look: 0.2 }], [T.keep, 'focus', { look: 0.5 }]]), t < T.keep ? { armL: lerp(0.45, 2.5, clamp(up)), bendL: 10 } : {}, life(t, 0.3, 0.6));
      cook(0, 0, beats(t, [[0, 'tired', { look: 0.4 }], [T.brk + 0.1, 'joy', { look: -0.2 }], [T.keep, 'doubt', { look: 0.4 }]]), t < T.keep ? { armL: lerp(0.4, 2.4, clamp(up)), armR: lerp(0.4, 2.4, clamp(up)), bendL: 10, bendR: 10 } : {}, life(t, 1.7, 0.6)); break;
    }
    case 20: {
      pilot(face('focus', { look: 0.4 }), life(t, 0.3, 0.5)); cook(0, 0, face('stunned', { look: 0.4 }), life(t, 1.7, 0.5));
      [[-4.4, -7.0, 0], [-3.2, -6.6, 1], [-1.9, -7.1, 2], [-0.6, -6.7, 3], [0.8, -7.2, 0]].forEach(([x, z, k], i) => { const w = 0.25 * Math.sin(t * 9 + i * 2); out.push({ id: id('c' + i), pos: fi(x, z), facing: 1, spec: mix(CROWD[k], face('joy', { look: -0.4 }), { armL: 2.4 + w, armR: i % 2 ? 2.4 - w : 0.4, bendL: 10, bendR: 10 }, life(t, i, 0.7)) }); });
      break;
    }
    case 21: case 23: { // everyone round the wheel: down on their knees at the sides, the wheel stays clear
      const close = n === 23, m = (a: string, d: string) => (close && t > T.single - 0.1 ? d : a);
      pilot(face('tired', { look: -0.2 }), life(t, 0.3, 0.5)); cook(0, 0, face(close ? 'proud' : 'tired', { look: 0 }), life(t, 1.7, 0.5));
      const lean = sprog(t, c0, c0 + 0.5);
      out.push({ id: id('j'), pos: fi(4.72, 1.75), facing: 1, spec: mix(JUDGE, face(m('focus', 'stunned'), { look: -0.7 }), { bodyY: 34 * (close ? 1 : lean), headRot: -0.12, armL: 0.95, bendL: 15, armR: 0.4 }, life(t, 0.6, 0.5)) });
      out.push({ id: id('c1'), pos: fi(2.72, 1.8), facing: 1, spec: mix(CROWD[0], face(m('focus', 'joy'), { look: 0.7 }), { bodyY: 30 * (close ? 1 : lean), headRot: 0.12, armR: 0.8, bendR: 30 }, life(t, 2, 0.5)) });
      if (!close) { out.push({ id: id('own'), pos: fi(5.5, 1.1), facing: 1, spec: mix(OWNER, face('hurt', { look: -0.6 }), { armL: 0.9, armR: 0.9, bendL: 95, bendR: 95 }, life(t, 3, 0.5)) }); out.push({ id: id('c2'), pos: fi(1.95, 1.0), facing: 1, spec: mix(CROWD[1], face('think', { look: 0.6 }), { armR: 1.1, bendR: 95 }, life(t, 4, 0.5)) }); }
      break;
    }
    case 22: { pilot({ eyes: 'half', mouth: 'smirk', brow: 0.45, headRot: 0.08, look: -0.5 }, life(t, 0.3, 0.5)); break; }
    case 24: case 25: { pilot(face('proud', { look: 0.3 }), life(t, 0.3, 0.5)); cook(0, 0, face('warm', { look: 0.3 }), t > T.beaten - 0.1 ? { armR: 2.3 + 0.2 * Math.sin(t * 8), bendR: 12 } : {}, life(t, 1.7, 0.5)); break; }
    default: break;
  }
  void prog;
  return out;
}
