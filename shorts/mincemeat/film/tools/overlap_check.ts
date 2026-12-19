// npx tsx tools/overlap_check.ts -> every frame, every actor's FILTERED pose (castLook, what the picture renders): feet on the
// surface their set gives them (room floors, the submarine casing, the boat's deck, the balcony slab, the beach under the surf),
// seated cards on their chairs, the tank commander in his cupola, and nobody standing inside the meeting table or a desk.
// Run it after the picture audit (tools/audit.mjs), which catches arms, held props and card against set.
import { castLook } from '../src/lookmotion';
import { camAt, DURATION, FPS, shotNo, setOf, MEET, ODESK, SPDESK, BALC_Y, HARB, tankX, CUPOLA_X, CMD_Y, tankBob } from '../src/cues';
import { beachY, CASING_Y, boatWorld, SUB_LOCAL } from '../src/cast';

const bad = new Map<string, number[]>(), frames = Math.round(DURATION * FPS);
const issue = (label: string, f: number) => { if (!bad.has(label)) bad.set(label, []); bad.get(label)!.push(f); };
let samples = 0;
const near = (a: number, b: number, e = 0.012) => Math.abs(a - b) <= e;
for (let f = 0; f < frames; f++) {
  const t = f / FPS, cam = camAt(t).p, set = setOf(t), n = shotNo(t);
  for (const a of castLook(t, cam)) {
    samples++; const [x, y, z] = a.pos; const who = `S${n} ${a.id.replace(/_.*$/, '')}`;
    if (a.roll) { if (!a.noContact) issue(who + ' / floating body touches nothing but needs noContact', f); continue; }   // the major in the sea
    if (a.seated) { if (!near(y, -0.42)) issue(who + ' / seated card not on its chair', f); continue; }
    if (['meet', 'map', 'office', 'spoffice', 'dark', 'london'].includes(set)) {
      if (!near(y, 0)) issue(who + ' / feet off the floor', f);
      if (set === 'meet' && Math.abs(x - MEET[0]) < 0.75 && z - MEET[2] > -4.2 && z - MEET[2] < 2.6) issue(who + ' / inside the table', f);
      if (set === 'office' && Math.abs(x - ODESK[0]) < 0.85 && Math.abs(z - ODESK[2]) < 0.6) issue(who + ' / inside the desk', f);
      if (set === 'spoffice' && Math.abs(x - SPDESK[0]) < 0.55 && Math.abs(z - SPDESK[2]) < 0.35) issue(who + ' / inside the desk', f);
      continue;
    }
    if (set === 'sea' && n === 14) { const [lx, , lz] = SUB_LOCAL(a.pos); if (!near(y, CASING_Y)) issue(who + ' / feet off the casing', f); if (Math.abs(lz) > 0.75 || lx < 1.5 || lx > 7.5) issue(who + ' / off the casing deck', f); continue; }
    if (set === 'sea' && n === 16) { if (!near(y, boatWorld(0.6, 0.2, 0.5, t)[1])) issue(who + ' / feet off the boat deck', f); continue; }
    if (set === 'harbour') { if (!near(y, BALC_Y)) issue(who + ' / feet off the balcony', f); if (Math.abs(x - HARB[0]) > 1.35) issue(who + ' / beyond the balcony', f); continue; }
    if (set === 'greece') { if (!a.noContact || !near(x, tankX(t, 0) + CUPOLA_X, 0.02) || !near(y, CMD_Y + tankBob(t, 0), 0.02)) issue(who + ' / not in the cupola', f); continue; }
    if (set === 'sicily') { if (!near(y, beachY(z), 0.03)) issue(who + ' / feet off the sea bed', f); continue; }
    issue(who + ' / no floor rule for set ' + set, f);
  }
}
for (const [label, fs] of bad) console.error(label + ' at frame ' + fs[0] + '..' + fs[fs.length - 1] + ' (' + fs.length + ')');
console.log(frames + ' frames, ' + samples + ' actor poses. ' + (bad.size ? bad.size + ' failures.' : 'CLEAN.'));
if (bad.size) process.exitCode = 1;
