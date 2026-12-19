// Who stands where, with which face, at time t.
// ACTING.md: one strong face per phrase, changed on its word and held, with a head tilt.
// LOOK_MOTION.md: dead still between accents; every action is a slow wind-up, a short fast move, then a hold (act()).
// Ids carry the shot number, so the motion filter never blends poses across a cut. The narrator carries the story; a mouth
// moves only on a quoted line that character "says" (the narrator voices it), with talk().
// The dead man is a card laid on its side (rolled about his head), eyes closed, never posed or played for a laugh.
import { CharSpec, FEET, PX } from './draw';
import { PLANNER, PARTNER, ADMIRAL, STAFF1, STAFF2, STAFF3, MAJOR, FISHER, AGENT, SPANISH, ATTACHE, GENERAL, SUB1, SUB2, CAPTAIN, GENT1, GENT2, COMMANDER } from './chars';
import { T, V3, e, shotNo, clamp, lerp, cutOf, swell, HEAD1, HEAD16, DRIFT14, SUBP, SUB_YAW, ADM, PLAN2, PART2, PLAN_O, AGENT15, SPAN, ATT, AGENT20, GEN21, MEET, MAPR, LONDON, BOAT, BOAT_YAW, boatY, SICILY, LCVP, prog, GREECE, tankX, TANK_Z, tankBob, CUPOLA_X, CMD_Y } from './cues';

export type Actor = { id: string; spec: CharSpec; pos: V3; facing: 1 | -1; roll?: number; s?: number; noShadow?: boolean; pivot?: number; seated?: boolean; noContact?: boolean };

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
  defeated: { eyes: 'half', mouth: 'line', brow: -0.55, headRot: 0.26, headDY: 8, lean: 0.06 },
  beaming: { eyes: 'dot', mouth: 'grin', brow: -0.35, headRot: -0.14, headDY: -3, look: 0.35, turn: 0.15, blush: true },
  belly: { eyes: 'shut', mouth: 'open', brow: -0.3, headRot: -0.22, headDY: -5, blush: true },
  suspicion: { eyes: 'dot', mouth: 'line', brow: 0.15, headRot: -0.04, headDY: 0, look: 0.85, turn: 0.35 },
  scowl: { eyes: 'half', mouth: 'squiggle', brow: 0.6, headRot: 0.16, headDY: 5, look: 0.8, turn: 0.3 },
  intent: { eyes: 'half', mouth: 'line', brow: 0.5, headRot: 0.05, headDY: 3, look: 0.0 },
  puzzled: { eyes: 'dot', mouth: 'squiggle', brow: -0.45, headRot: 0.2, headDY: 4, look: 0 },
  bored: { eyes: 'line', mouth: 'line', brow: -0.1, headRot: 0.16, headDY: 3, look: 0 },
  deadpan: { eyes: 'half', mouth: 'line', brow: 0.05, headRot: 0.0, headDY: 1, look: 0 },
  solemn: { eyes: 'line', mouth: 'line', brow: -0.3, headRot: 0.12, headDY: 9, look: 0 },
  // the dead man: eyes closed, calm, the head resting
  rest: { eyes: 'line', mouth: 'line', brow: -0.12, headRot: 0.05, headDY: 0, look: 0 },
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
const beats = (t: number, list: [number, string, F?][]): F => { let cur: F = {}; for (const [a, m, x] of list) if (t >= a) cur = face(m, x ?? {}); return cur; };
const ease = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
// act(t, at, wind, hit): an eased wind-up back to -0.18 over `wind` s ending at `at`, then a fast eased-out move to 1 in `hit` s
export const act = (t: number, at: number, wind = 0.3, hit = 0.14) => t < at - wind ? 0 : t < at ? -0.18 * ease((t - (at - wind)) / wind) : -0.18 + 1.18 * (1 - (1 - clamp((t - at) / hit)) ** 3);
const TALK = ['open', 'line', 'o', 'open', 'smile', 'line', 'open', 'o'] as const;
const talk = (t: number, a: number, b: number): F => (t >= a && t < b ? { mouth: TALK[Math.floor((t - a) * 15) % TALK.length] } : {});
const bounce = (t: number, a: number, b: number, k = 3): F => (t >= a && t < b ? { bodyY: -k * Math.abs(Math.sin((t - a) * Math.PI * 6)) } : {});

// where a card's mitten is in the world (draw.ts limb maths: shoulders at body x 90/166, y 220, arm 80 px)
export const handWorld = (a: Actor, cam: V3, side: 'L' | 'R', fwd = 0.03): V3 => {
  const sp = a.spec as unknown as { armL: number; armR: number; bodyY?: number };
  const [hx, hy] = side === 'L' ? [90 + Math.sin(-sp.armL) * 80, 220 + Math.cos(-sp.armL) * 80 + (sp.bodyY ?? 0)] : [166 + Math.sin(sp.armR) * 80, 220 + Math.cos(sp.armR) * 80 + (sp.bodyY ?? 0)];
  return cardPoint(a, cam, hx, hy, fwd);
};
// any body-space point (x 0..256, y 0..432 with the soles at FEET) on a card in the world, with its roll about the pivot
export const cardPoint = (a: Actor, cam: V3, bx: number, by: number, fwd = 0.0): V3 => {
  const yaw = Math.atan2(cam[0] - a.pos[0], cam[2] - a.pos[2]); const s = a.s ?? 1;
  let r = ((bx - 128) / PX) * s, u = ((FEET - by) / PX) * s;
  const ro = a.roll ?? 0;
  if (ro) { const pv = a.pivot ?? 1.0 * s, d = u - pv; [r, u] = [r * Math.cos(ro) - d * Math.sin(ro), r * Math.sin(ro) + d * Math.cos(ro) + pv]; }
  return [a.pos[0] + Math.cos(yaw) * r + Math.sin(yaw) * fwd, a.pos[1] + u, a.pos[2] - Math.sin(yaw) * r + Math.cos(yaw) * fwd];
};
const P = (o: V3, x: number, z: number, y = 0): V3 => [o[0] + x, o[1] + y, o[2] + z];
const walk = (t: number, ph = 0, per = 0.5): F => { const w = Math.sin(((t + ph) / per) * Math.PI); return { legL: 0.05 + 0.3 * w, legR: -0.05 - 0.3 * w, armL: 0.3 - 0.12 * w, armR: 0.3 + 0.12 * w, headDY: 0.6 * Math.abs(w) }; };

// ---------- the dead man, laid on the water ----------
// head height above the soles (body y 112), the pivot of the roll; he floats with his head 0.27 m above the swell
export const HEAD_UP = (FEET - 112) / PX;
export const FLOAT_H = 0.27;
export const majorAt = (head: V3, t: number, amp: number, id: string, s = 1): Actor => {
  const y = swell(head[0], head[2], t, amp) + FLOAT_H * s;
  return { id, pos: [head[0], y - HEAD_UP * s, head[2]], facing: 1, roll: -Math.PI / 2 + 0.03 * Math.sin(t * 0.8), pivot: HEAD_UP * s, s, noShadow: true, noContact: true,
    spec: { ...MAJOR, ...face('rest'), armL: 0.22, bendL: 12, armR: 0.28, bendR: 14, legL: 0.03, legR: -0.06 } };
};
// the S14 sailors stand on the casing just forward of the tower (sub-local x, z; the casing deck 1.3 m above the water)
export const CASING_Y = 1.3;
// world -> submarine-local (the inverse of subWorld), for the overlap check
export const SUB_LOCAL = (p: V3): V3 => { const c = Math.cos(SUB_YAW), s = Math.sin(SUB_YAW), dx = p[0] - SUBP[0], dz = p[2] - SUBP[2]; return [c * dx - s * dz, p[1] - SUBP[1], s * dx + c * dz]; };
export const subWorld = (lx: number, ly: number, lz: number): V3 => { const c = Math.cos(SUB_YAW), s = Math.sin(SUB_YAW); return [SUBP[0] + c * lx + s * lz, SUBP[1] + ly, SUBP[2] - s * lx + c * lz]; };
export const boatWorld = (lx: number, ly: number, lz: number, t = 0): V3 => { const c = Math.cos(BOAT_YAW), s = Math.sin(BOAT_YAW); return [BOAT[0] + c * lx + s * lz, BOAT[1] + ly + boatY(t), BOAT[2] - s * lx + c * lz]; };
// the S7 passers-by, along the pavement; the S24 soldiers wading in from the ramps
export const passer = (t: number, k: 0 | 1): V3 => { const u = t - (T.nobody - 0.15); return k === 0 ? [LONDON[0] - 2.6 + 1.6 * u, 0, 1.55] : [LONDON[0] + 2.9 - 1.5 * (u - 0.25), 0, 2.15]; };
export const wader = (t: number, i: number): V3 => {
  const [x, z0] = [LCVP[i % 3][0] + (i < 3 ? -0.5 : 0.55), LCVP[i % 3][1] + 7.0];
  const u = Math.max(0, t - (T.landed + 0.25 + i * 0.22));
  const z = z0 + 1.05 * u;
  return [x, beachY(z) , z];
};
// the beach profile (sicily.tsx draws the same): sand rises from -0.9 m at z -6 to +0.5 m at z 6
export const beachY = (z: number) => { const zz = z - SICILY[2]; return zz < -6 ? -0.9 : zz > 6 ? 0.5 + (zz - 6) * 0.05 : -0.9 + (zz + 6) / 12 * 1.4; };

export function castAt(t: number, cam: V3): Actor[] {
  const n = shotNo(t);
  const out: Actor[] = [];
  const id = (x: string) => x + '_' + n;
  const c0 = cutOf(n);
  switch (n) {
    case 1: { // the major floats at dawn, eyes closed; nothing moves but the sea
      out.push(majorAt(HEAD1, t, 0.11, id('mj')));
      break;
    }
    case 2: case 3: { // the meeting: the admiral at the head, three officers seated along the table, the planners at its foot
      const laugh = n === 3 && t > T.carrying + 0.05;
      const adm = n === 2
        ? { id: id('ad'), pos: [ADM[0] - 0.05, -0.42, ADM[2]] as V3, facing: 1 as const, seated: true, spec: mix(ADMIRAL, { back: true, armL: 0.9, bendL: 70, armR: 0.9, bendR: 70 }) }
        : { id: id('ad'), pos: [ADM[0], -0.42, ADM[2]] as V3, facing: 1 as const, seated: true, spec: mix(ADMIRAL, beats(t, [[0, 'alarm', { look: 0.0, mouth: 'o' }], [T.CORPSE, 'gloat', { look: 0.1 }], [e(21) + 0.05, 'belly']]),
            talk(t, T.CORPSE + 0.05, e(21)), laugh ? bounce(t, T.carrying + 0.05, T.buy + 0.6, 3) : {},
            { armR: lerp(1.25, 1.1, act(t, T.CORPSE, 0.12, 0.08)), bendR: 70, propR: 'teacup', armL: 0.9, bendL: 70 }, life(t, 0.2)) };
      out.push(adm);
      const sit = (nm: string, sp: CharSpec, x: number, z: number, fc: 1 | -1, ph: number, look: number) =>
        out.push({ id: id(nm), pos: [MEET[0] + x, -0.42, MEET[2] + z], facing: fc, seated: true, spec: mix(sp, laugh ? beats(t, [[T.carrying + 0.1 + ph * 0.1, 'belly']]) : face(n === 2 ? 'smug' : 'puzzled', { look }), laugh ? bounce(t, T.carrying + 0.1 + ph * 0.1, T.buy + 0.8, 2.5) : {}, { armL: 0.9, bendL: 70, armR: 0.9, bendR: 70 }, life(t, ph)) });
      sit('s1', STAFF1, -0.78, -1.7, 1, 0.3, 0.6);
      sit('s2', STAFF2, 0.78, -2.25, -1, 0.9, -0.6);
      sit('s3', STAFF3, 0.78, -0.25, -1, 1.4, -0.5);
      sit('s4', { ...STAFF1, hairCol: '#3A2A1E', mustache: false, headShape: 'squircle', headTilt: 0.05, braid: false } as CharSpec, -0.78, 0.35, 1, 0.6, 0.5);
      // the planners: deadpan, the folder held at the chest; his pipe
      out.push({ id: id('pl'), pos: n === 3 ? [PLAN2[0] + 0.07, 0, PLAN2[2] - 0.03] : PLAN2, facing: 1, spec: mix(PLANNER, n === 2 ? face('intent', { look: 0.1 }) : beats(t, [[0, 'deadpan', { look: -0.2 }], [T.hitler, 'smug', { look: 0.1, mouth: 'line' }]]), { armL: 1.15, bendL: 80, propL: 'folder', armR: 1.25, bendR: 70, propR: 'pipe' }, life(t, 0.5)) });
      out.push({ id: id('pa'), pos: n === 3 ? [PART2[0] - 0.07, 0, PART2[2] - 0.03] : PART2, facing: -1, spec: mix(PARTNER, n === 2 ? face('deadpan', { look: -0.3 }) : face('deadpan', { look: -0.4 }), { armL: 0.32, armR: 0.32 }, life(t, 1.1)) });
      break;
    }
    case 6: { // the planner behind the map, soft, a sly look as his hand moves the flag
      out.push({ id: id('pl'), pos: P(MAPR, 0.42, -1.2), facing: -1, spec: mix(PLANNER, beats(t, [[0, 'intent', { look: 0.0, headDY: 6 }], [T.somewhere, 'devious', { look: 0.2 }]]), { armL: 0.32, armR: 1.4, bendR: 40 }, life(t, 0.4)) });
      break;
    }
    case 7: { // "Nobody claimed him": two passers-by hurry along the pavement under umbrellas without a glance at the doorway
      if (t > T.nobody - 0.4) {
        out.push({ id: id('g1'), pos: passer(t, 0), facing: 1, spec: mix(GENT1, face('bored', { look: 0.7 }), walk(t, 0, 0.32), { armR: 2.2, bendR: 60 }) });
        out.push({ id: id('g2'), pos: passer(t, 1), facing: -1, spec: mix(GENT2, face('bored', { look: -0.7 }), walk(t, 0.15, 0.3), { armL: 2.2, bendL: 60 }) });
      }
      break;
    }
    case 8: { // "and a whole life": the planner behind the desk surveys it
      out.push({ id: id('pl'), pos: PLAN_O, facing: 1, spec: mix(PLANNER, beats(t, [[0, 'intent', { look: 0.2, headDY: 7 }], [T.whole, 'proud', { look: 0.1 }]]), { armL: 1.2, bendL: 70, armR: 1.25, bendR: 70, propR: 'pipe' }, life(t, 0.3)) });
      break;
    }
    case 11: { // "An angry letter from his bank about money he owed.": he reads it, then smirks on "money"
      out.push({ id: id('pl'), pos: PLAN_O, facing: 1, spec: mix(PLANNER, beats(t, [[0, 'intent', { look: 0.4, headDY: 7 }], [T.money, 'smug', { look: 0.2 }]]), { armL: 0.9, bendL: 70, armR: 1.3, bendR: 80, propR: 'pipe' }, life(t, 0.3)) });
      break;
    }
    case 14: { // the committal: the men on the casing bareheaded; the captain; the major drifting toward us
      out.push(majorAt(DRIFT14(t), t, 0.16, id('mj'), 1));
      const pose: F = { armL: 0.32, armR: 1.05, bendR: 70, propR: 'capheld' };
      out.push({ id: id('c'), pos: subWorld(2.4, CASING_Y, 0.55), facing: 1, spec: mix(CAPTAIN, face('solemn'), { armL: 0.32, armR: 1.0, bendR: 70, propR: 'book' }, life(t, 0.3)) });
      out.push({ id: id('a'), pos: subWorld(3.6, CASING_Y, 0.6), facing: -1, spec: mix(SUB1, face('solemn'), pose, life(t, 0.9)) });
      out.push({ id: id('b'), pos: subWorld(4.8, CASING_Y, 0.55), facing: -1, spec: mix(SUB2, face('solemn'), pose, life(t, 1.5)) });
      out.push({ id: id('d'), pos: subWorld(6.0, CASING_Y, 0.5), facing: -1, spec: mix({ ...SUB2, hairCol: '#1E1814', mustache: true } as CharSpec, face('solemn'), pose, life(t, 2.1)) });
      break;
    }
    case 15: { // the agent on his balcony, the glasses to his eyes; down on "spies", a cold look out to sea
      const down = act(t, T.spies - 0.1, 0.3, 0.18);
      const up = t < T.spies - 0.1 + 0.05;
      out.push({ id: id('ag'), pos: AGENT15, facing: -1, spec: mix(AGENT, up ? face('intent', { look: 0.3 }) : face('suspicion', { look: -0.85, turn: -0.3 }), up ? { bino: true, armL: 2.7, bendL: 110, armR: 2.7, bendR: 110 } : { armL: lerp(2.7, 1.0, down), bendL: 70, armR: lerp(2.7, 1.0, down), bendR: 70, propR: 'binos' }, life(t, 0.4)) });
      break;
    }
    case 16: { // the fisherman leans over the gunwale; his eyes go wide on "found him"
      out.push(majorAt(HEAD16, t, 0.09, id('mj')));
      out.push({ id: id('fi'), pos: boatWorld(0.6, 0.2, 0.5, t), facing: 1, spec: mix(FISHER, beats(t, [[0, 'puzzled', { look: 0.5, headDY: 7 }], [T.foundHim, 'alarm', { look: 0.4 }]]), { lean: 0.28, armL: 0.95, bendL: 40, armR: 0.95, bendR: 40 }, life(t, 0.6)) });
      break;
    }
    case 17: { // the Spanish officer slides the briefcase over on "handed"; the attache takes it, puzzled
      const push = act(t, T.handed - 0.05, 0.3, 0.3);
      out.push({ id: id('sp'), pos: SPAN, facing: 1, spec: mix(SPANISH, beats(t, [[0, 'deadpan', { look: 0.5 }], [T.handed, 'smug', { look: 0.6 }]]), { armR: lerp(0.9, 1.45, push), bendR: lerp(70, 30, push), armL: 0.32 }, life(t, 0.4)) });
      out.push({ id: id('at'), pos: ATT, facing: -1, spec: mix(ATTACHE, beats(t, [[0, 'worried', { look: -0.5 }], [T.british, 'puzzled', { look: -0.3 }]]), { armL: lerp(0.4, 1.35, act(t, T.back, 0.25, 0.2)), bendL: 40, armR: 0.32 }, life(t, 1.0)) });
      break;
    }
    case 18: { // "Had nobody read it?": the planner behind the desk, worried
      out.push({ id: id('pl'), pos: PLAN_O, facing: 1, spec: mix(PLANNER, beats(t, [[0, 'intent', { look: 0.2, headDY: 6 }], [T.had, 'worried', { look: 0.1, turn: 0 }]]), { armL: 1.2, bendL: 80, armR: 1.2, bendR: 80 }, life(t, 0.3)) });
      break;
    }
    case 20: { // the dark room: the agent holds the envelope in the steam, then presses the flap shut on "sealed"
      const press = act(t, T.sealed2 - 0.1, 0.25, 0.14);
      out.push({ id: id('ag'), pos: AGENT20, facing: 1, spec: mix({ ...AGENT, hat: undefined, hairStyle: 'slick', hairCol: '#2A2018' } as CharSpec, beats(t, [[0, 'intent', { look: -0.4, headDY: 6 }], [T.read2, 'devious', { look: 0.3 }], [T.sealed2, 'smug', { look: 0.0 }]]),
        t < T.read2 ? { armL: 1.25, bendL: 60, armR: 0.95, bendR: 50 } : { armL: lerp(1.0, 1.25, press), bendL: 60, armR: lerp(1.2, 1.05, press), bendR: 80 }, life(t, 0.5)) });
      break;
    }
    case 21: { // the general behind the map: a satisfied look as the pins go in
      out.push({ id: id('gn'), pos: GEN21, facing: -1, spec: mix(GENERAL, beats(t, [[0, 'smug', { look: 0.2, headDY: 4 }], [T.tanks, 'proud', { look: 0.1 }], [T.troops, 'gloat']]), { armL: 0.32, armR: 1.3, bendR: 50 }, life(t, 0.3)) });
      break;
    }
    case 22: { // the lead panzer's commander rides up in his cupola, eyes on the road ahead
      out.push({ id: id('cm'), pos: [tankX(t, 0) + CUPOLA_X, CMD_Y + tankBob(t, 0), GREECE[2] + TANK_Z], facing: 1, s: 0.9, noContact: true, spec: mix(COMMANDER, face('intent', { look: 0.35, headDY: 4 }), { armL: 0.25, armR: 0.25 }, life(t, 0.2)) });
      break;
    }
    case 24: { // the soldiers wade ashore from the ramps, rifles held high
      const SOL: CharSpec[] = [
        { eyes: 'half', mouth: 'line', brow: 0.4, armL: 0.3, armR: 0.3, legL: 0, legR: 0, outfit: 'gi', coat: '#5A5A3C', trousers: '#5A4E3A', accent: '#5E5C3E', hat: 'm1', hatCol: '#4A4E34', headShape: 'round', headTilt: 0.05, bodyShape: 'barrel' } as CharSpec,
        { eyes: 'half', mouth: 'line', brow: 0.4, armL: 0.3, armR: 0.3, legL: 0, legR: 0, outfit: 'tommy', coat: '#7A6A48', trousers: '#6A5C3E', accent: '#7A6A48', hat: 'brodie', hatCol: '#5A5A40', headShape: 'egg', headTilt: -0.05, bodyShape: 'bean' } as CharSpec,
      ];
      for (let i = 0; i < 6; i++) {
        if (t < T.landed + 0.1 + i * 0.22) continue;
        const p = wader(t, i);
        out.push({ id: id('w' + i), pos: p, facing: i % 2 ? -1 : 1, spec: mix({ ...SOL[i % 2], headShape: (['round', 'egg', 'squircle', 'bean'] as const)[i % 4] } as CharSpec, face('intent', { look: 0.1 * (i % 3 - 1) }), walk(t, i * 0.17, 0.42), { armL: 2.1, bendL: 70, armR: 2.1, bendR: 70, propR: 'rifle' }) });
      }
      break;
    }
  }
  return out;
}
export const _c = [prog];
