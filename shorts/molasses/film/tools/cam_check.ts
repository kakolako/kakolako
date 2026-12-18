// node tools/run-ts.mjs tools/cam_check.ts -> every frame where the camera (or a point 6 cm round it) is outside a room or
// inside a solid: the workshop shell and bench, the octagon room and its table, the cabin and its chart table, the watch's
// plates, and at sea the water and the ship's hull (tested in the ship's own frame, as she pitches and rolls).
import * as THREE from 'three';
import { camAt, FPS, DURATION, CUTS, setOf, shipAt, V3, SHOP_W, BENCH, BENCH_TOP, HALL_A, HALL_H, TABLE, TABLE_TOP, CAB_W, CTABLE, CTABLE_TOP, WATCH } from '../src/cues';

const box = (q: V3, c: V3, hx: number, hz: number, top: number) => Math.abs(q[0] - c[0]) < hx && Math.abs(q[2] - c[2]) < hz && q[1] < top + 0.01;
const shell = (q: V3, W: { x0: number; x1: number; zb: number; zf: number; h: number }) =>
  q[1] < 0.05 || q[1] > W.h - 0.05 || q[0] < W.x0 + 0.05 || q[0] > W.x1 - 0.05 || q[2] < W.zb + 0.05 || q[2] > W.zf - 0.05;
const PC: V3 = [WATCH[0] + 1.0, 0, -2.5], PLATE_R = 8.2, TOP_Y = 3.7;
const SHIP = { 1: { L: 32, B: 4.7, top: 5.6 }, 2: { L: 36, B: 5.4, top: 6.4 } } as const;

const inside = (q: V3, t: number): string | null => {
  const set = setOf(t);
  if (set === 'shop') return shell(q, SHOP_W) ? 'room shell' : box(q, BENCH, 1.2, 0.4, BENCH_TOP) ? 'bench' : null;
  if (set === 'cabin') return shell(q, CAB_W) ? 'room shell' : box(q, CTABLE, 0.85, 0.475, CTABLE_TOP) ? 'chart table' : null;
  if (set === 'hall') {
    const dx = q[0] - TABLE[0], dz = q[2] - TABLE[2];
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; if (dx * Math.sin(a) - dz * Math.cos(a) > HALL_A - 0.3) return 'octagon wall'; }
    if (q[1] < 0.05 || q[1] > HALL_H - 0.05) return 'floor/ceiling';
    return box(q, TABLE, 1.3, 0.5, TABLE_TOP) ? 'table' : null;
  }
  if (set === 'watch') {
    if (Math.hypot(q[0] - PC[0], q[2] - PC[2]) > PLATE_R - 0.05) return 'outside the plates';
    return q[1] < 0.05 || q[1] > TOP_Y - 0.05 ? 'plate' : null;
  }
  // sea: above the swell, and out of the hull
  if (q[1] < 1.3) return 'water';
  const sh = shipAt(t), cfg = SHIP[sh.decks];
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...sh.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(sh.roll, sh.yaw, sh.pitch, 'YZX')), new THREE.Vector3(1, 1, 1));
  const l = new THREE.Vector3(...q).applyMatrix4(m.invert());
  return Math.abs(l.x) < cfg.L / 2 + 0.3 && Math.abs(l.z) < cfg.B / 2 + 0.2 && l.y < cfg.top + 0.3 ? 'ship hull' : null;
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
