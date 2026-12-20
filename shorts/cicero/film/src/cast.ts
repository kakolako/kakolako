// Who stands where, with which face, at time t. One strong face per phrase, changed on its word and held (ACTING.md);
// dead still between accents; every action is a slow wind-up, a short fast move, then a hold (act()).
// Ids carry the shot number, so the motion filter never blends poses across a cut. The narrator carries the story: nobody's mouth moves.
import { CharSpec, FEET, PX } from './draw';
import { VALET, VALET_SUIT, WATCHMAN, AMBASSADOR, AMB_BATH, HANDLER, OFFICIAL1, OFFICIAL2, SECRETARY, PRISONER1, PRISONER2, PRISONER3, CLERK } from './chars';
import { T, V3, shotNo, takeOf, clamp, lerp, cutOf, ROOM, WORKSHOP, RESIDENCE, OFFICE, CORRIDOR, BATH, K_, BED, DESK, SDESK, DOOR, TUB, STAND, PRESS, sprog } from './cues';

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
const walk = (t: number, ph = 0, per = 0.62): F => { const w = Math.sin(((t + ph) / per) * Math.PI); return { legL: 0.05 + 0.26 * w, legR: -0.05 - 0.26 * w, armL: 0.3 - 0.1 * w, armR: 0.3 + 0.1 * w, headDY: 0.6 * Math.abs(w) }; };
const run = (t: number, ph = 0): F => { const w = Math.sin(((t + ph) / 0.27) * Math.PI); return { legL: 0.08 + 0.42 * w, legR: -0.08 - 0.42 * w, armL: 0.5 - 0.35 * w, armR: 0.5 + 0.35 * w, bendL: 70, bendR: 70, lean: 0.14, headDY: 1.5 * Math.abs(w) }; };

export const SEAT = { armL: 0.5, armR: 0.5, legL: 0.5, legR: 0.5, bendL: 85, bendR: 85 } as F;
// fanning the notes: the right hand lifts the fan of fivers; a small flick on each beat
const fan = (t: number, ph = 0): F => ({ armR: 1.25 + 0.1 * Math.max(0, Math.sin(t * 4 + ph)), bendR: 45, propR: 'fivers' as const });

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t);
  const out: Actor[] = [];
  const id = (x: string) => x + '_' + takeOf(n);   // v2: one id per take, so a shot without a cut keeps its actors' motion
  const c0 = cutOf(n), c1 = cutOf(n + 1);
  const ro = (x: number, z: number, y = 0): V3 => K_(ROOM, x, y, z), ws = (x: number, z: number): V3 => K_(WORKSHOP, x, 0, z);
  const re = (x: number, z: number): V3 => K_(RESIDENCE, x, 0, z), of = (x: number, z: number): V3 => K_(OFFICE, x, 0, z);
  const co = (x: number, z: number): V3 => K_(CORRIDOR, x, 0, z), ba = (x: number, z: number, y = 0): V3 => K_(BATH, x, y, z);
  // the valet on the edge of his bed
  const onBed = (spec: CharSpec, ...f: F[]) => out.push({ id: id('valet'), pos: ro(BED.x + 0.2, BED.z + 0.85), facing: 1, spec: mix(spec, ...f, life(t, 0.3, 0.6)) });
  switch (n) {
    case 1: { onBed(VALET, beats(t, [[0, 'joy', { look: 0.3 }], [T.secrets, 'smug', { look: 0.4 }], [T.fortune, 'joy', { look: 0.2 }]]), fan(t)); break; }
    case 2: { onBed(VALET, beats(t, [[0, 'joy', { look: 0.3 }], [T.catch, 'stunned', { look: -0.2 }]]), t < T.catch + 0.3 ? fan(t) : { armR: 0.9, bendR: 45, propR: 'fivers' as const }); break; }
    case 3: { // the ambassador in his study, reading, where he will stand for the hiring (v2: one take with S4)
      out.push({ id: id('amb'), pos: re(-1.05, -0.55), facing: 1, spec: mix(AMBASSADOR, face('calm', { look: 0.5 }), { armR: 1.1, bendR: 60, propR: 'paper' }, life(t, 0.8, 0.5)) });
      break;
    }
    case 4: { // the hiring: the valet bows on "valet", the ambassador gives a small nod
      const bow = act(t, T.valet - 0.1, 0.35, 0.18);
      const lower = sprog(t, T.hires - 0.45, T.hires - 0.1);
      out.push({ id: id('amb'), pos: re(-1.05, -0.55), facing: 1, spec: mix(AMBASSADOR, beats(t, [[0, 'calm', { look: 0.5 }], [T.hires, 'smug', { look: 0.5 }]]), { armL: 0.2, armR: lerp(1.1, 0.3, lower), bendR: lerp(60, 20, lower), propR: 'paper' }, life(t, 0.8, 0.5)) });
      // v2: the valet walks in from the right (no cut from S3) and stops before the bow
      const wu = sprog(t, c0 + 0.1, T.valet - 0.45), walking = wu > 0.01 && wu < 0.99;
      out.push({ id: id('valet'), pos: re(lerp(1.15, 0.05, wu), lerp(0.35, -0.45, wu)), facing: -1, spec: mix(VALET, beats(t, [[0, 'calm', { look: -0.4 }], [T.valet, 'smug', { look: -0.6 }]]), { lean: -0.32 * clamp(bow) * (1 - sprog(t, T.valet + 0.6, T.valet + 0.9)), armL: 0.15, armR: 0.5, bendR: 90, propR: 'towel' }, walking ? (({ legL, legR, headDY }) => ({ legL, legR, headDY }))(walk(t, 0, 0.5)) : {}, life(t, 0.3, 0.5)) });
      break;
    }
    case 5: { // the valet turns on the taps, then stops and listens (the face turns toward the door)
      const tap = act(t, T.runs, 0.25, 0.12);
      out.push({ id: id('valet'), pos: ba(TUB.x + 0.95, TUB.z + 0.75), facing: -1, spec: mix(VALET, beats(t, [[0, 'focus', { look: -0.5 }], [T.listens, 'sly', { look: 0.7, headRot: 0.16 }]]), { armL: lerp(0.4, 1.25, clamp(tap)), bendL: 40, armR: 0.25, lean: -0.12 * clamp(tap) }, life(t, 0.3, 0.5)) });
      break;
    }
    case 6: { // the ambassador soaks (sunk in the tub, only head and shoulders over the rim); the valet presses the keys into wax
      out.push({ id: id('amb'), pos: ba(TUB.x - 0.2, TUB.z - 0.05, -0.33), facing: 1, noShadow: true, spec: mix(AMB_BATH, face('warm', { look: 0.3 }), { armL: 0.2, armR: 0.2 }, life(t, 0.8, 0.4)) });
      const press = act(t, T.presses, 0.3, 0.12);
      out.push({ id: id('valet'), pos: ba(STAND.x + 0.02, STAND.z - 0.5), facing: 1, spec: mix(VALET, beats(t, [[0, 'sly', { look: 0.6 }], [T.presses, 'focus', { look: 0.2, headDY: 5 }], [T.wax, 'smug', { look: -0.4 }]]), { armR: 0.95, bendR: 60, propR: 'keys', bodyY: 4 * clamp(press), lean: 0.08 }, life(t, 0.3, 0.4)) });
      break;
    }
    case 7: { // night: the valet leans over the desk and photographs the papers
      out.push({ id: id('valet'), pos: re(SDESK.x - 0.2, SDESK.z + 0.62), facing: 1, spec: mix(VALET, beats(t, [[0, 'focus', { look: 0.4 }], [T.papers, 'sly', { look: -0.5 }]]), { armR: 1.55, bendR: 80, propR: 'camera', armL: 0.9, bendL: 60, lean: 0.28 }, life(t, 0.3, 0.4)) });
      break;
    }
    case 8: { // the German embassy: film over the desk, fivers back across it
      out.push({ id: id('hand'), pos: of(DESK.x + 0.15, DESK.z - 0.78), facing: -1, spec: mix(HANDLER, beats(t, [[0, 'think', { look: -0.4 }], [T.stacks, 'smug', { look: -0.4 }]]), { armL: lerp(0.3, 1.0, sprog(t, T.stacks - 0.3, T.stacks)), bendL: 50, armR: 0.3, lean: 0.1 }, life(t, 1.1, 0.5)) });
      out.push({ id: id('valet'), pos: of(-0.55, 0.55), facing: 1, spec: mix(VALET, beats(t, [[0, 'sly', { look: 0.4 }], [T.stacks, 'joy', { look: 0.3 }]]), { armR: t < T.germans + 0.2 ? 1.2 : 0.5, bendR: 30, propR: t < T.germans + 0.2 ? 'film' : 'none', armL: 0.3 }, life(t, 0.3, 0.5)) });
      break;
    }
    case 9: { // Berlin doubts: one official studies the photos, the other sneers; the stamp comes down on "trap"
      const st = act(t, T.trap, 0.3, 0.1);
      out.push({ id: id('o1'), pos: of(DESK.x - 0.6, DESK.z - 0.8), facing: -1, spec: mix(OFFICIAL1, beats(t, [[0, 'think', { look: 0.6 }], [T.tooGood, 'stern', { look: 0.5 }], [T.trap, 'sneer', { look: 0.3 }]]), { armR: lerp(0.4, 0.95, clamp(st)), bendR: 40, armL: 0.3, lean: 0.12 }, life(t, 1.1, 0.5)) });
      out.push({ id: id('o2'), pos: of(DESK.x + 0.8, DESK.z - 0.6), facing: -1, spec: mix(OFFICIAL2, beats(t, [[0, 'stern', { look: -0.5 }], [T.tooGood, 'sneer', { look: -0.6 }]]), { armL: 0.9, bendL: 80, armR: 0.9, bendR: 80 }, life(t, 2.1, 0.5)) });
      break;
    }
    case 10: { // v2: one take with S9: the officials stay over the desk while the camera cranes down onto the papers
      out.push({ id: id('o1'), pos: of(DESK.x - 0.6, DESK.z - 0.8), facing: -1, spec: mix(OFFICIAL1, beats(t, [[0, 'sneer', { look: 0.3 }], [T.overlord, 'stunned', { look: 0.2, headDY: 6 }]]), { armR: 0.95, bendR: 40, armL: 0.3, lean: 0.12 }, life(t, 1.1, 0.5)) });
      out.push({ id: id('o2'), pos: of(DESK.x + 0.8, DESK.z - 0.6), facing: -1, spec: mix(OFFICIAL2, beats(t, [[0, 'sneer', { look: -0.6 }], [T.overlord, 'think', { look: -0.5, headDY: 6 }]]), { armL: 0.9, bendL: 80, armR: 0.9, bendR: 80 }, life(t, 2.1, 0.5)) });
      break;
    }
    case 11: { // and Berlin ignores it: the file goes in the drawer, a yawn
      out.push({ id: id('o2'), pos: of(DESK.x + 0.4, DESK.z - 0.85), facing: -1, spec: mix(OFFICIAL2, beats(t, [[0, 'stern', { look: 0.5 }], [T.ignores, 'bored', { look: 0.2 }]]), { armR: lerp(0.9, 0.3, sprog(t, T.ignores, T.ignores + 0.25)), bendR: 60, armL: t > T.ignores + 0.2 ? 1.8 : 0.3, bendL: 100, lean: -0.06 }, life(t, 2.1, 0.5)) });
      break;
    }
    case 12: { // the secretary runs down the corridor
      const u = clamp((t - c0) / Math.max(0.1, c1 - c0));
      out.push({ id: id('sec'), pos: co(-3.1 + 4.6 * u, -0.45), facing: 1, spec: mix(SECRETARY, face('grave', { look: 0.5, eyes: 'dot' }), run(t)) });
      break;
    }
    case 13: { // he hangs the white jacket on the hook (from "quits"), goes through the door and is gone
      const walkU = sprog(t, T.quits + 0.25, T.vanishes + 0.4);
      const p0 = re(DOOR.x + 0.95, DOOR.z + 0.6), p1 = re(DOOR.x, DOOR.z + 0.35), p2 = re(DOOR.x, DOOR.z - 0.9);
      const pos: V3 = walkU < 0.6 ? [lerp(p0[0], p1[0], walkU / 0.6), 0, lerp(p0[2], p1[2], walkU / 0.6)] : [p1[0], 0, lerp(p1[2], p2[2], (walkU - 0.6) / 0.4)];
      const moving = walkU > 0.01 && walkU < 0.99;
      out.push({ id: id('valet'), pos, facing: -1, spec: mix(VALET_SUIT, beats(t, [[0, 'calm', { look: 0.4 }], [T.quits, 'sly', { look: 0.6 }]]), t < T.quits - 0.05 ? { armR: 1.7, bendR: 30, propR: 'jacket' } : moving ? walk(t, 0, 0.5) : { armR: 0.3 }, life(t, 0.3, 0.4)) });
      break;
    }
    case 14: { // rich: he flops back on the notes, arms up; "or so he thinks" the face falls into doubt
      const back = act(t, T.rich - 0.05, 0.3, 0.2);
      out.push({ id: id('valet'), pos: ro(BED.x + 0.2, BED.z + 0.85), facing: 1, spec: mix(VALET, beats(t, [[0, 'joy', { look: 0.3 }], [T.or, 'doubt', { look: -0.3 }]]), { lean: -0.12 * clamp(back), armL: lerp(0.5, 2.3, clamp(back)) - (t > T.or ? 1.0 * sprog(t, T.or, T.or + 0.4) : 0), armR: lerp(0.5, 2.3, clamp(back)) - (t > T.or ? 1.0 * sprog(t, T.or, T.or + 0.4) : 0), bendL: 30, bendR: 30, propR: 'fivers' }, life(t, 0.3, 0.6)) });
      break;
    }
    case 15: case 16: { // v2: S16 is the same take as S15 (no cut to the bank) // the print shop: one prisoner works the press, one pegs sheets on the line, one counts at the table
      out.push({ id: id('p1'), pos: ws(PRESS.x - 0.45, PRESS.z + 0.75), facing: 1, spec: mix(PRISONER1, face('grave', { look: 0.4 }), { armR: 1.0 + 0.15 * Math.max(0, Math.sin(t * 3)), bendR: 40, armL: 0.9, bendL: 40, lean: 0.2 }, life(t, 0.3, 0.4)) });
      out.push({ id: id('p2'), pos: ws(1.5, 0.95), facing: -1, spec: mix(PRISONER2, face('tired', { look: 0.5 }), { armL: 2.25, bendL: 25, armR: 2.1, bendR: 25 }, life(t, 1.3, 0.4)) });
      out.push({ id: id('p3'), pos: ws(-2.4, -1.95), facing: 1, spec: mix(PRISONER3, face('focus', { look: 0.5, headDY: 6 }), { armR: 0.9, bendR: 60, armL: 0.8, bendL: 60, lean: 0.22 }, life(t, 2.3, 0.4)) });
      break;
    }
    // (v1's S16 at the bank counter was cut in v2: the print-shop take runs on instead)
    case 17: { // years later: the watchman, lantern in one hand, his letter in the other
      out.push({ id: id('watch'), pos: co(-0.4, 0.0), facing: 1, spec: mix(WATCHMAN, beats(t, [[0, 'tired', { look: 0.5 }], [T.asking, 'hurt', { look: 0.6 }]]), { armL: 0.55, bendL: 50, propL: 'lantern', armR: 1.1, bendR: 70, propR: 'letter' }, life(t, 0.3, 0.4)) });
      break;
    }
    case 18: { // the closer: the same bed; the fan of notes slides out of his hand on "they paid him in fakes"
      onBed(VALET, beats(t, [[0, 'grave', { look: 0.3 }], [T.real, 'smug', { look: 0.3 }], [T.they2, 'hurt', { look: -0.2 }]]), t < T.they2 ? { armR: 1.2, bendR: 45, propR: 'fivers' as const } : { armR: lerp(1.2, 0.4, sprog(t, T.they2, T.they2 + 0.4)), bendR: 45 });
      break;
    }
    default: break;
  }
  return out;
}
export const lanternAt = (t: number, cam: V3): V3 | null => {
  if (shotNo(t) !== 17) return null;
  const a = castAt(t, cam)[0];
  return a ? handWorld(a, cam, 'L', 0.12) : null;
};
void SDESK;
