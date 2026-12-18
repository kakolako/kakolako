// npx tsx tools/hcam_check.ts: every frame, the lens (plus 6 cm) must be in open air: inside the vault, the corridor, the
// stairs or the door hole; above the setts between the house fronts; above the woods' ground; inside the small rooms
import { camAt, setOf, DURATION, FPS, shotNo, VR, COR, STAIRS, stairY, WALLF, DOOR, CTY, T } from '../src/cues';
import { groundY } from '../src/woods';
const bad: string[] = []; const m = 0.06;
const span: Record<string, number[]> = {};
for (let f = 0; f < Math.round(DURATION * FPS); f++) {
  const t = (f + 0.5) / FPS, set = setOf(t), [x, y, z] = camAt(t).p, n = shotNo(t);
  const s = (span[set] ??= [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]);
  s[0] = Math.min(s[0], x); s[1] = Math.max(s[1], x); s[2] = Math.min(s[2], y); s[3] = Math.max(s[3], y); s[4] = Math.min(s[4], z); s[5] = Math.max(s[5], z);
  const why: string[] = [];
  if (set === 'vault') {
    const inV = x > VR.x0 + m && x < VR.x1 - m && z > VR.z0 + m && z < WALLF.z0 - m && y > m && y < VR.h - m;
    const inC = x > COR.x0 + m && x < COR.x1 - m && z > WALLF.z1 + m && z < COR.z1 && y > m && y < COR.h - m;
    const inS = x > COR.x0 + m && x < COR.x1 - m && z >= COR.z1 && z < STAIRS.z1 && y > stairY(z) + m && y < stairY(z) + 2.6 - m;
    const inL = x > COR.x0 + m && x < COR.x1 - m && z >= STAIRS.z1 && z < STAIRS.z1 + 3.8 && y > STAIRS.y1 + m && y < STAIRS.y1 + COR.h - m;   // the top landing
    const inH = z >= WALLF.z0 - m && z <= WALLF.z1 + m && Math.hypot(x - DOOR.c[0], y - DOOR.c[1]) < DOOR.r - m;
    if (!(inV || inC || inS || inL || inH)) why.push('vault walls');
    if (t > T.studied + 0.5 && x > DOOR.hinge - m - 0.1 && z > 6.5 && z < 6.5 + 2 * DOOR.r + m && y < 2.3) why.push('open door');
  } else if (set === 'city') {
    if (y < m || Math.abs(x - 200) > CTY.w / 2 + 2) why.push('city');
  } else if (set === 'woods') {
    if (y < groundY(x, z) + m) why.push('ground ' + groundY(x, z).toFixed(2));
  } else {
    const o = { office: 400, lobby: 450, lab: 800, cell: 850 }[set as 'office'] ?? 0;
    if (y < m || Math.abs(x - o) > 3.2 || Math.abs(z) > (set === 'lobby' ? 4.8 : 3.5)) why.push(set);
  }
  if (why.length) bad.push(`${f} S${n} ${why.join(',')} [${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}]`);
}
for (const k in span) console.log(k, span[k].map((v) => v.toFixed(2)).join(' '));
console.log(bad.length ? `FLAGGED ${bad.length}\n` + bad.slice(0, 40).join('\n') : 'CLEAN');
