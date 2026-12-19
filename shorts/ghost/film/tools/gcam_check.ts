// npx tsx tools/gcam_check.ts -> per shot: the camera's lowest height and its box, to check it never enters the ground,
// the water or a room's walls (the sets' extents are printed beside it for comparison).
import { camAt, FPS, DURATION, shotNo, setOf, WATER_Y } from '../src/cues';
const per: Record<number, { set: string; ymin: number; x: [number, number]; z: [number, number] }> = {};
for (let f = 0; f < Math.round(DURATION * FPS); f++) {
  const t = f / FPS, n = shotNo(t), c: any = camAt(t), p = c.p as number[];
  const r = per[n] ?? (per[n] = { set: setOf(t), ymin: 1e9, x: [1e9, -1e9], z: [1e9, -1e9] });
  r.ymin = Math.min(r.ymin, p[1]); r.x = [Math.min(r.x[0], p[0]), Math.max(r.x[1], p[0])]; r.z = [Math.min(r.z[0], p[2]), Math.max(r.z[1], p[2])];
}
for (const [n, r] of Object.entries(per)) console.log(`S${n} ${r.set.padEnd(8)} ymin ${r.ymin.toFixed(2)}  x ${r.x.map((v) => v.toFixed(2)).join('..')}  z ${r.z.map((v) => v.toFixed(2)).join('..')}${r.set === 'rhine' && r.ymin < WATER_Y + 0.1 ? '  <-- near water' : ''}${r.ymin < 0.1 ? '  <-- LOW' : ''}`);
