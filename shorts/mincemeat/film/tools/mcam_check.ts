// npx tsx tools/mcam_check.ts -> per shot: the camera's worst clearance from the floor, the water, the ground and the walls of
// its set, every frame. A negative number means the lens is inside something.
import { camAt, FPS, DURATION, shotNo, setOf, swell, MEET, MAPR, OFFICE, DESK, SPOFF, DARK, LONDON, HARB, GRAVE, GREECE, SICILY, QUAY_Y, FACADE_Z, WALL_Z, DESK_Y, MAP_Y } from '../src/cues';
import { landH } from '../src/land';
import { beachY } from '../src/cast';
type Box = { x: [number, number]; z: [number, number]; h: number };
const ROOM: Record<string, Box> = {
  meet: { x: [MEET[0] - 3.0, MEET[0] + 3.0], z: [-5.6, 6.2], h: 4.4 },
  map: { x: [MAPR[0] - 3.5, MAPR[0] + 3.5], z: [-3.0, 3.5], h: 3.4 },
  office: { x: [OFFICE[0] - 2.3, OFFICE[0] + 2.6], z: [-3.0, 2.6], h: 3.2 },
  spoffice: { x: [SPOFF[0] - 2.6, SPOFF[0] + 2.6], z: [-2.4, 4.2], h: 3.6 },
  dark: { x: [DARK[0] - 1.8, DARK[0] + 1.8], z: [-1.6, 3.0], h: 3.0 },
};
const worst: Record<number, { set: string; c: number; f: number; what: string }> = {};
for (let f = 0; f < Math.round(DURATION * FPS); f++) {
  const t = f / FPS, n = shotNo(t), set = setOf(t), p = (camAt(t) as any).p as number[];
  const cl: [number, string][] = [];
  const R = ROOM[set];
  if (R) cl.push([p[1], 'floor'], [R.h - p[1], 'ceiling'], [p[0] - R.x[0], 'wall -x'], [R.x[1] - p[0], 'wall +x'], [p[2] - R.z[0], 'wall -z'], [R.z[1] - p[2], 'wall +z']);
  if (set === 'map') { const over = Math.abs(p[0] - MAPR[0]) < 1.3 && Math.abs(p[2] - MAPR[2]) < 0.84; if (over) cl.push([p[1] - MAP_Y, 'map']); }
  if (set === 'office' || set === 'desk') { const D = set === 'desk' ? DESK : [280, 0, -1.2]; if (Math.abs(p[0] - D[0]) < 0.85 && Math.abs(p[2] - D[2]) < 0.48) cl.push([p[1] - DESK_Y, 'desk']); }
  if (set === 'sea') cl.push([p[1] - swell(p[0], p[2], t, 0.11) - 0.12, 'water']);
  if (set === 'london') cl.push([p[1], 'pavement'], [p[2] + 0.9, 'facade']);
  if (set === 'harbour') cl.push([p[1] - QUAY_Y, 'quay'], [FACADE_Z - p[2], 'facade']);
  if (set === 'grave') { cl.push([p[1], 'ground']); if (Math.abs(p[2] - WALL_Z) < 0.3) cl.push([p[1] - 2.35, 'wall top']); }
  if (set === 'greece') cl.push([p[1] - landH(p[0], p[2]) - 0.15, 'ground']);
  if (set === 'sicily') cl.push([p[1] - Math.max(beachY(p[2]), swell(p[0], p[2], t, 0.2)) - 0.15, 'sand/water']);
  for (const [c, what] of cl) { const w = worst[n]; if (!w || c < w.c) worst[n] = { set, c, f, what }; }
}
let bad = 0;
for (const [n, w] of Object.entries(worst)) { const flag = w.c < 0.05 ? '  <-- CHECK' : ''; if (flag) bad++; console.log(`S${n} ${w.set.padEnd(8)} worst ${w.c.toFixed(2)} m (${w.what}, frame ${w.f})${flag}`); }
console.log(bad ? `${bad} shot(s) to check` : 'CLEAN');
