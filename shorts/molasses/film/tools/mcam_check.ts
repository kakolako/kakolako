// npx tsx tools/mcam_check.ts: every frame, the lens (plus 6 cm) must be in open air: above the ground and the flood,
// outside the tank, the buildings and the tenement fronts; inside the room in the office, the court and on the sill
import { camAt, setOf, DURATION, FPS, TANK, TR, TH, TEN_X, HOUSE, SHED, waveAt, shotNo, OFFICE, COURT, SILL } from '../src/cues';
import { floodH } from '../src/street';
const bad: string[] = [];
const inBox = (x: number, y: number, z: number, x0: number, x1: number, z0: number, z1: number, h: number, m: number) =>
  x > Math.min(x0, x1) - m && x < Math.max(x0, x1) + m && z > Math.min(z0, z1) - m && z < Math.max(z0, z1) + m && y < h + m;
for (let f = 0; f < Math.round(DURATION * FPS); f++) {
  const t = (f + 0.5) / FPS, set = setOf(t), [x, y, z] = camAt(t).p, m = 0.06, n = shotNo(t);
  const why: string[] = [];
  if (set === 'street') {
    if (y < m) why.push('ground');
    const W = waveAt(t); if (W && y < floodH(x, z, W) + m) why.push('flood ' + floodH(x, z, W).toFixed(2));
    if (n !== 30 && Math.hypot(x - TANK[0], z - TANK[2]) < TR + m && y < TH + 2) why.push('tank');
    if (x < TEN_X + m) why.push('tenements');
    if (inBox(x, y, z, HOUSE.x0, HOUSE.x1, HOUSE.z0, HOUSE.z1, HOUSE.h + 2.6, m)) why.push('house');
    if (inBox(x, y, z, SHED.x0, SHED.x1, SHED.z0, SHED.z1, SHED.h, m)) why.push('shed');
    if (inBox(x, y, z, 9, 16, -78.25, -85.75, 16.2, m)) why.push('block');
    if (inBox(x, y, z, 9, 16, -2, -10, 9, m)) why.push('firehouse');
  } else {
    const o = set === 'office' ? OFFICE : set === 'court' ? COURT : SILL;
    if (y < (set === 'sill' ? -0.05 : m) || Math.abs(x - o[0]) > 3 || Math.abs(z - o[2]) > 3) why.push(set);
  }
  if (why.length) bad.push(`${f} S${n} ${why.join(',')} [${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}]`);
}
console.log(bad.length ? `FLAGGED ${bad.length}\n` + bad.slice(0, 40).join('\n') : 'CLEAN');
