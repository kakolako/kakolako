// node tools/run-ts.mjs tools/cam_check.ts -> every frame where the camera (or a point 6 cm round it) is outside a room or inside
// a solid: the server hall's racks, the office desk / CRT / walls, the boardroom table / walls, the city's houses.
import { camAt, FPS, DURATION, CUTS, setOf, V3, OFF_W, BRD_W, TABLE, MONITOR, DESK, DESK_TOP, RACK, SRV_CEIL, SRV_WALL_X, SRV_BACK } from '../src/cues';

const inside = ([x, y, z]: V3, t: number): string | null => {
  const set = setOf(t);
  if (set === 'srv') {
    if (y < 0.05 || y > SRV_CEIL - 0.05) return 'floor/ceiling';
    if (Math.abs(x) > SRV_WALL_X - 0.05 || z < SRV_BACK + 0.05) return 'wall';
    if (Math.abs(x) > RACK.x - RACK.w / 2 - 0.02 && Math.abs(x) < RACK.x + RACK.w / 2 && z < RACK.z0 + 0.02 && z > RACK.z0 - RACK.dz * RACK.n && y < RACK.h) return 'rack';
    return null;
  }
  if (set === 'off') {
    const W = OFF_W;
    if (y < 0.05 || y > W.h - 0.05 || x < W.x0 + 0.05 || x > W.x1 - 0.05 || z < W.zb + 0.05 || z > W.zf - 0.05) return 'room shell';
    if (Math.abs(x - DESK[0]) < 0.75 && Math.abs(z - DESK[2]) < 0.375 && y < DESK_TOP + 0.01) return 'desk';
    if (Math.abs(x - MONITOR[0]) < 0.22 && z > MONITOR[2] - 0.1 && z < MONITOR[2] + 0.48 && y > MONITOR[1] && y < MONITOR[1] + 0.48) return 'CRT';
    return null;
  }
  if (set === 'brd') {
    const W = BRD_W;
    if (y < 0.05 || y > W.h - 0.05 || x < W.x0 + 0.05 || x > W.x1 - 0.05 || z < W.zb + 0.05 || z > W.zf - 0.05) return 'room shell';
    if (x > TABLE.x0 && x < TABLE.x1 && z < TABLE.z0 && z > TABLE.z1 && y < TABLE.y + 0.01) return 'table';
    return null;
  }
  return y < 3 ? 'city ground' : null;
};
const R = 0.06, n = Math.round(DURATION * FPS), cuts = CUTS(), bad: { f: number; what: string; shot: number }[] = [];
for (let f = 0; f < n; f++) {
  const t = (f + 0.5) / FPS, { p } = camAt(t);
  for (const [dx, dy, dz] of [[0, 0, 0], [R, 0, 0], [-R, 0, 0], [0, R, 0], [0, -R, 0], [0, 0, R], [0, 0, -R]]) {
    const w = inside([p[0] + dx, p[1] + dy, p[2] + dz], t);
    if (w) { let shot = 1; for (let i = 0; i < cuts.length; i++) if (t >= cuts[i]) shot = i + 1; bad.push({ f, what: w, shot }); break; }
  }
}
const by = new Map<string, number[]>();
for (const b of bad) { const k = `S${b.shot} ${b.what}`; by.set(k, [...(by.get(k) ?? []), b.f]); }
console.log(bad.length ? [...by].map(([k, fs]) => `${k}: frames ${fs[0]}-${fs[fs.length - 1]} (${fs.length})`).join('\n') : 'cam_check: camera clear in every frame');
