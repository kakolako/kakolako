// Who stands where, with which face, at time t. One strong face per phrase, changed on its word and held; still between accents.
// Ids carry the take number, so the motion filter never blends poses across a cut. The narrator carries the story: no mouths move.
import { CharSpec, FEET, PX } from './draw';
import { CAPTAIN, DAUGHTER, KID1, KID2, GRANNY, FOLK } from './chars';
import { T, V3, shotNo, takeOf, clamp, lerp, cutOf, HARBOR, CHART, HOME, K_, sprog, prog, boatAt, onBoat, HELM, SEATS, landY, pathX, runAt, QUAY_Y, rnd, HOUSE, BoatState } from './cues';
import { isleY } from './isle';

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
const run = (t: number, ph = 0): F => { const w = Math.sin(((t + ph) / 0.27) * Math.PI); return { legL: 0.08 + 0.42 * w, legR: -0.08 - 0.42 * w, armL: 0.5 - 0.35 * w, armR: 0.5 + 0.35 * w, bendL: 70, bendR: 70, lean: 0.14, headDY: 1.5 * Math.abs(w) }; };


// seated: legs folded, hidden by the boat's side
const SEATED = { armL: 0.4, armR: 0.4, legL: 0.5, legR: 0.5, bendL: 80, bendR: 80 } as F;
type B = NonNullable<BoatState>;
export function castAt(t: number, cam: V3): Actor[] {
  const n = shotNo(t), out: Actor[] = [], c0 = cutOf(n);
  const id = (x: string) => x + '_' + takeOf(n);
  const h = (x: number, z: number): V3 => K_(HARBOR, x, landY(x, z), z);
  const b = boatAt(t) as B;
  // on the boat: the card stands on the deck and leans with it, as seen from this camera
  const aboard = (name: string, x: number, y: number, z: number, spec: CharSpec, extra: Partial<Actor> = {}) => {
    const p = onBoat(b, x, y, z), yc = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
    const along = Math.cos(b.yaw) * Math.cos(yc) + Math.sin(b.yaw) * Math.sin(yc);   // the bow's direction across the screen
    out.push({ id: id(name), pos: p, facing: 1, spec, roll: b.pitch * along * 0.9, pivot: 0, noShadow: false, seated: true, ...extra });
  };
  const helm = (left: boolean, ...f: F[]) => aboard('cap', HELM.x, HELM.y, 0, mix(CAPTAIN, left ? { armL: 1.25, bendL: 30, armR: 0.5, bendR: 60 } : { armR: 1.25, bendR: 30, armL: 0.5, bendL: 60 }, ...f, life(t, 0.3, 0.5)));
  const folk = (i: number, x: number, z: number, ...f: F[]) => out.push({ id: id('p' + i), pos: h(x, z), facing: 1, s: 0.93 + 0.09 * rnd(i * 3.7), spec: mix(FOLK[i % FOLK.length], ...f, life(t, i * 1.3, 0.5)) });
  const passengers = (k: number) => SEATS.slice(0, k).forEach(([x, z], i) => { if (i === 3 || i === 6) return aboard('s' + i, x, 0.08, z * 0.86, mix([KID1, KID2][i === 3 ? 0 : 1], SEATED, face(i === 3 ? 'joy' : 'warm', { look: 0.4 }), life(t, i, 0.5)), { s: 0.72 }); aboard('s' + i, x, 0.02, z * 0.86, mix(FOLK[(i * 3 + 1) % FOLK.length], SEATED, face(['warm', 'proud', 'calm'][i % 3], { look: i % 2 ? 0.4 : -0.2 }), life(t, i * 1.7, 0.5)), { s: 0.92 }); });
  switch (n) {
    case 1: { // people run up the quay toward us on both sides; the middle stays open on the boat and the wave
      const L: [number, number][] = [[4.6, 0], [3.0, 6], [1.2, 2], [-0.8, 4], [-2.8, 5], [-4.8, 3]], R: [number, number][] = [[3.6, 1], [1.4, 3], [-0.6, 6], [-2.8, 5], [-5.0, 0], [-7.2, 1], [-9.2, 4]];
      const put = (nm: string, x: number, z: number, k: number, ph: number, lk: number) => { if (z > 9.4) return; const kid = k === 6; out.push({ id: id(nm), pos: h(x, z), facing: 1, s: kid ? 0.72 : 1, spec: mix(kid ? KID2 : FOLK[k], face(ph % 2 ? 'hurt' : 'stunned', { look: lk }), run(t, ph * 0.17)) }); };
      L.forEach(([z0, k], i) => { const z = z0 + 2.4 * t, q = Math.max(0, 2.6 - z); put('l' + i, -0.3 - (i % 2) * 0.6 - q * 1.3, 2.6 - q * 0.35 + Math.max(0, z - 2.6), k, i, 0.4); });
      R.forEach(([z0, k], i) => { const z = z0 + 2.4 * t; put('r' + i, lerp(4.4, 2.15 + (i % 2) * 0.6, clamp((z + 1.5) / 4)), z, k, i + 1, -0.4); });
      helm(true, face('focus'), { back: true } as F);
      break;
    }
    case 2: { // the quiet harbour: he hoses down the quay beside his boat; two neighbours talk
      out.push({ id: id('cap'), pos: h(2.4, 2.0), facing: 1, spec: mix(CAPTAIN, face('proud', { look: -0.3 }), { armR: 0.8, bendR: 50, propR: 'rope' }, life(t, 0.3, 0.5)) });
      folk(3, -3.6, 3.4, face('warm', { look: 0.4 })); folk(1, -2.7, 3.2, face('joy', { look: -0.4 }), { armL: 0.9, bendL: 60 });
      break;
    }
    case 3: { // the shaking room: everyone freezes; the radio; he turns
      const fr = T.shakes - 0.1, r = (x: number, z: number): V3 => K_(HOME, x, 0, z);
      out.push({ id: id('cap'), pos: r(-0.45, -1.0), facing: 1, spec: mix(CAPTAIN, beats(t, [[0, 'calm', { look: 0.4 }], [fr, 'stunned', { look: 0.2 }], [T.radio - 0.1, 'grave', { look: -0.7, headRot: -0.12 }], [T.tsunami, 'stunned', { look: -0.7 }]]), t < fr ? {} : t < T.radio ? { armL: 1.1, armR: 1.1, bendL: 30, bendR: 30, legL: -0.2, legR: 0.2 } : { armL: 1.0, bendL: 60, armR: 0.4 }, life(t, 0.3, 0.4)) });
      out.push({ id: id('dau'), pos: r(0.66, -0.75), facing: 1, spec: mix(DAUGHTER, beats(t, [[0, 'warm', { look: 0.4 }], [fr, 'stunned', { look: -0.3 }], [T.tsunami, 'hurt', { look: -0.6 }]]), t < fr ? {} : { armR: 0.9, bendR: 50, armL: 0.6 }, life(t, 1.3, 0.5)) });
      out.push({ id: id('k1'), pos: r(1.3, -0.45), facing: 1, s: 0.68, spec: mix(KID1, beats(t, [[0, 'joy', { look: 0.3 }], [fr, 'stunned', { look: -0.4 }]]), t < fr ? {} : { armL: 1.4, bendL: 30 }, life(t, 2.3, 0.6)) });
      out.push({ id: id('k2'), pos: r(0.28, -0.3), facing: 1, s: 0.6, spec: mix(KID2, beats(t, [[0, 'calm', { look: -0.3 }], [fr, 'hurt', { look: 0.4 }]]), t < fr ? {} : { armR: 1.3, bendR: 40 }, life(t, 3.1, 0.6)) });
      break;
    }
    case 4: case 5: { // he points them up the path; they run; then he turns and runs for the pier
      const go = Math.max(0, t - T.sends + 0.15), zUp = (o: number) => 10.0 + o + 2.9 * go;
      const up = (name: string, spec: CharSpec, o: number, dx: number, s: number, ph: number) => { const z = zUp(o); if (z < 40) out.push({ id: id(name), pos: h(pathX(z) + dx, z), facing: 1, s, spec: mix(spec, go > 0 ? { back: true } as F : face('hurt', { look: -0.4 }), go > 0 ? run(t, ph) : {}, life(t, ph, 0.4)) }); };
      up('dau', DAUGHTER, 0.9, 0.35, 1, 0.1); up('k1', KID1, 1.7, -0.35, 0.68, 0.23); up('k2', KID2, 0.2, -0.3, 0.6, 0.4);
      const pt = act(t, T.sends - 0.1, 0.3, 0.13), u = prog(t, T.then + 0.12, cutOf(6) + 0.1);
      const p = runAt(u);
      out.push({ id: id('cap'), pos: p, facing: 1, spec: mix(CAPTAIN, beats(t, [[0, 'grave', { look: 0.5 }], [T.uphill, 'stern', { look: 0.6 }], [T.then, 'focus', { look: -0.7 }]]), u > 0 ? run(t) : { armR: lerp(0.4, 2.3, clamp(pt)), bendR: 10, armL: 0.4 }, life(t, 0.3, 0.4)) });
      break;
    }
    case 6: { helm(true, beats(t, [[0, 'focus', { look: -0.4 }], [T.boat1, 'stern', { look: -0.6 }]])); break; }
    case 7: { // from the hill, their backs to us; the daughter turns her head
      const at = (x: number, z: number): V3 => h(x, z);
      out.push({ id: id('dau'), pos: at(-0.95, 35), facing: 1, spec: mix(DAUGHTER, { back: true } as F, { armL: 0.5, armR: 0.9, bendR: 20 }, life(t, 1.3, 0.5)) });
      out.push({ id: id('k1'), pos: at(0.0, 34.8), facing: 1, s: 0.68, spec: mix(KID1, { back: true } as F, { armR: lerp(0.3, 2.2, clamp(act(t, T.why + 0.3, 0.3, 0.15))), bendR: 5 }, life(t, 2.3, 0.6)) });
      out.push({ id: id('k2'), pos: at(-1.85, 34.8), facing: 1, s: 0.6, spec: mix(KID2, { back: true } as F, { armR: 1.2, bendR: 20 }, life(t, 3.1, 0.6)) });
      break;
    }
    case 8: { helm(true, beats(t, [[0, 'focus', { look: -0.5 }], [T.sees, 'stunned', { look: -0.7 }], [T.four, 'grave', { look: -0.7, headDY: -5 }]])); break; }
    case 9: { // he pats the console, talks to her, then sets his jaw
      const pat = 0.12 * Math.max(0, Math.sin((t - T.tells) * 7)) * (t < T.years + 0.3 ? 1 : 0);
      helm(true, beats(t, [[0, 'warm', { look: -0.4 }], [T.live - 0.1, 'stern', { look: -0.6 }], [T.die, 'focus', { look: -0.7 }]]), { armL: 1.15 + pat, bendL: 24 }); break;
    }
    case 10: case 11: { const near = [T.c1, T.c2, T.c3].some((c) => t > c - 0.25 && t < c + 0.3); helm(true, near ? face('stunned', { look: -0.6 }) : face('focus', { look: -0.6 }), { armL: 1.35, bendL: 20, lean: -0.1 }); break; }
    case 12: { helm(false, beats(t, [[0, 'tired', { look: 0.3 }], [T.made, 'warm', { look: 0.3 }]]), { armR: 1.0, bendR: 50, armL: t > T.made ? 2.1 : 0.4, bendL: t > T.made ? 95 : 40 }); break; }
    case 13: case 14: { // by lantern light in front of what was his house
      out.push({ id: id('cap'), pos: h(-3.75, 7.0), facing: 1, spec: mix(CAPTAIN, beats(t, [[0, 'tired', { look: -0.5 }], [T.gone, 'hurt', { look: -0.5 }], [T.ferry - 0.3, 'grave', { look: -0.8 }]]), { armL: 1.0, bendL: 60, propL: 'lantern', armR: 0.25 }, life(t, 0.3, 0.4)) });
      break;
    }
    case 15: case 16: { // the crowd at the edge of the quay
      const P: [number, number, string][] = [[-3.6, 1.2, 'grave'], [-2.7, 2.1, 'hurt'], [-0.1, 1.9, 'tired'], [0.9, 1.1, 'grave'], [1.9, 2.0, 'hurt'], [2.8, 1.3, 'tired'], [-4.6, 2.2, 'tired'], [-3.2, 3.3, 'grave'], [-1.7, 3.4, 'tired'], [0.4, 3.3, 'hurt'], [1.4, 3.5, 'grave'], [3.4, 2.8, 'grave'], [-5.4, 1.2, 'hurt'], [2.6, 4.2, 'tired']];
      P.forEach(([x, z, m], i) => folk(i, x, z, face(m, { look: 0.2 - 0.4 * rnd(i) }), i % 4 === 1 ? { armL: 0.9, bendL: 80, armR: 0.9, bendR: 80 } : {}));
      out.push({ id: id('k1'), pos: h(-0.5, 1.0), facing: 1, s: 0.68, spec: mix(KID1, face('hurt', { look: 0.3 }), life(t, 2, 0.5)) });
      out.unshift({ id: id('cap'), pos: h(-1.25, 0.85), facing: 1, spec: mix(CAPTAIN, beats(t, [[0, 'grave', { look: 0.4 }], [T.why2 - 0.1, 'calm', { look: 0.1, eyes: 'dot', headDY: -2, brow: 0.12 }]]), { armL: 0.25, armR: 0.25 }, life(t, 0.3, 0.5)) });
      break;
    }
    case 17: { // small figures on the hill of the model island
      const at = (x: number, z: number): V3 => K_(CHART, x, isleY(x, z) - 0.01, z), k = 0.66;
      out.push({ id: id('cap'), pos: at(2.5, 5.35), facing: 1, s: k, spec: mix(CAPTAIN, beats(t, [[0, 'calm', { look: 0.4 }], [T.safe - 0.1, 'warm', { look: 0.4 }], [T.knew - 0.35, 'think', { look: -0.6, brow: -0.2 }], [T.lose, 'hurt', { look: -0.7 }]]), { armL: 0.3, armR: 0.5 }, life(t, 0.3, 0.5)) });
      out.push({ id: id('dau'), pos: at(3.02, 5.35), facing: 1, s: k, spec: mix(DAUGHTER, beats(t, [[0, 'warm', { look: -0.3 }], [T.lose, 'hurt', { look: -0.6 }]]), life(t, 1.3, 0.5)) });
      out.push({ id: id('k1'), pos: at(3.4, 5.5), facing: 1, s: k * 0.68, spec: mix(KID1, beats(t, [[0, 'joy', { look: -0.3 }], [T.lose, 'stunned', { look: -0.6 }]]), life(t, 2.3, 0.6)) });
      break;
    }
    case 18: { // he waves them on; the first seats fill
      helm(false, beats(t, [[0, 'calm', { look: 0.4, eyes: 'dot' }], [T.twelve, 'proud', { look: 0.5 }]]), { armR: 1.0, armL: lerp(0.5, 2.2, clamp(act(t, T.twelve - 0.1, 0.3, 0.15))), bendL: 20 });
      passengers(t > T.twelve ? 4 : 2);
      [[3.8, -5.6], [4.4, -4.5], [4.0, -3.4], [4.7, -2.4], [4.2, -1.3]].forEach(([x, z], i) => out.push({ id: id('q' + i), pos: K_(HARBOR, x, QUAY_Y, z), facing: 1, s: 0.96, spec: mix(FOLK[(i + 2) % 7], face(['warm', 'calm', 'proud'][i % 3], { look: -0.4 }), life(t, i, 0.5)) }));
      break;
    }
    case 19: { helm(false, face('proud', { look: 0.5 })); passengers(8); break; }
    case 20: { // an old woman turns out an empty purse; he shakes his head and waves her aboard
      const wv = act(t, T.you, 0.3, 0.14);
      aboard('cap', -0.55, HELM.y, 0.35, mix(CAPTAIN, beats(t, [[0, 'calm', { look: 0.5 }], [T.you - 0.1, 'warm', { look: 0.5 }], [T.free, 'proud', { look: 0.4 }]]), { armR: lerp(0.4, 1.5, clamp(wv)), bendR: lerp(20, 45, clamp(wv)), armL: 0.3 }, life(t, 0.3, 0.5)));
      out.push({ id: id('gran'), pos: K_(HARBOR, 3.75, QUAY_Y, -5.95), facing: 1, s: 0.86, spec: mix(GRANNY, beats(t, [[0, 'hurt', { look: -0.4 }], [T.free - 0.05, 'joy', { look: -0.5 }]]), t < T.free ? { armL: 1.15, bendL: 40, armR: 1.15, bendR: 40 } : { armL: 0.8, bendL: 95, armR: 0.8, bendR: 95 }, life(t, 1.1, 0.5)) });
      out.push({ id: id('q2'), pos: K_(HARBOR, 4.2, QUAY_Y, -9.4), facing: 1, s: 0.97, spec: mix(FOLK[4], face('warm', { look: -0.4 }), life(t, 3, 0.5)) });
      break;
    }
    case 22: case 23: { // the boat comes in to a quay full of people; the lane stays open, as in S1
      helm(false, beats(t, [[0, 'calm', { look: 0.2 }], [T.saving, 'warm', { look: 0.2 }], [T.them, 'proud', { look: 0.1 }]]), { armL: t > T.he2 ? 2.4 : 0.4, bendL: 15 });
const P: [number, number, number][] = [[-0.95, 2.4, 0], [-1.9, 3.1, 1], [-1.35, 4.4, 2], [2.75, 2.2, 3], [3.6, 3.3, 4], [3.05, 4.8, 5], [-2.7, 1.6, 6], [4.4, 1.4, 0], [-0.75, 0.9, 5], [2.5, 0.8, 1]];
      P.forEach(([x, z, k], i) => { const wv = i % 2 === 0, back = i !== 4 && i !== 1; out.push({ id: id('p' + i), pos: h(x, z), facing: 1, s: 0.96, spec: mix(FOLK[k], back ? { back: true } as F : face('joy', { look: i === 1 ? 0.3 : -0.3 }), wv ? { armR: 2.3 + 0.28 * Math.sin(t * 7 + i), bendR: 10 } : { armL: 0.4 }, life(t, i, 0.5)) }); });
      out.push({ id: id('k1'), pos: h(-0.35, 3.3), facing: 1, s: 0.68, spec: mix(KID1, { back: true } as F, { armL: 2.4 + 0.3 * Math.sin(t * 8), armR: 2.4 + 0.3 * Math.sin(t * 8 + 1) }, life(t, 2, 0.6)) });
      out.push({ id: id('dau'), pos: h(2.2, 3.6), facing: 1, spec: mix(DAUGHTER, face('joy', { look: -0.4 }), { armL: 0.8, bendL: 90, armR: 0.8, bendR: 90 }, life(t, 1, 0.5)) });
      break;
    }
    default: break;
  }
  return out;
}
export const lanternAt = (t: number, cam: V3): V3 | null => {
  const n = shotNo(t); if (n !== 13 && n !== 14) return null;
  const a = castAt(t, cam)[0]; return a ? handWorld(a, cam, 'L', 0.3) : null;
};
void HOUSE;
