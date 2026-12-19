// npx tsx tools/icam_check.ts: every frame, is the lens (plus 6 cm) inside the open space of its set?
import { camAt, setOf, DURATION, FPS, ST, archY, BK, RX, RL, OFFICE, CUT, CAVE, RADAR, SEC, STREET } from '../src/cues';
const bad: string[] = [];
const arch = (x: number, cx: number, wallH: number, r: number) => wallH + Math.sqrt(Math.max(0, r * r - (x - cx) ** 2));
for (let f = 0; f < Math.round(DURATION * FPS); f++) {
  const t = (f + 0.5) / FPS, set = setOf(t), [x, y, z] = camAt(t).p, m = 0.06;
  let ok = true, why = '';
  if (set === 'street') { ok = x > ST.x0 + m && x < ST.x1 - m && y > m && (y < archY(x) - m || (Math.abs(x - 102) < 1.0 && Math.abs(z - 6.4) < 1.0)); why = 'street'; }
  else if (set === 'bunk') { ok = x > BK.x0 + m && x < BK.x1 - m && z > BK.z0 + m && z < BK.z1 - m && y > m && y < BK.h - 0.45; why = 'bunk'; }
  else if (set === 'reactor') { ok = x > RX.x0 + m && x < RX.x1 - m && z < RX.z0 - m && z > RX.z1 + m && y > m && y < arch(x, 160, RX.wallH, RX.r) - m; why = 'reactor'; }
  else if (set === 'rail') { ok = x > RL.x0 + m && x < RL.x1 - m && y > 0.25 && y < arch(x, 190, RL.wallH, RL.r) - m; why = 'rail'; }
  else if (set === 'office') { ok = Math.abs(x - OFFICE[0]) < 2 - m && Math.abs(z) < 2 - m && y > m && y < 2.5 - m; why = 'office'; }
  else if (set === 'cut') { ok = z > CUT[2] + 0.3 || (Math.abs(x - CUT[0]) < SEC.w / 2 - 0.3 && y > SEC.floor + 0.3); why = 'cut'; }
  else if (set === 'radar') { ok = y > RADAR[1] + 0.3; why = 'radar'; }
  else if (set === 'cave') { ok = Math.abs(x - CAVE[0]) < 1.45 && y > 0.1 && y < 1.4; why = 'cave'; }
  else { ok = y > 0.45; why = 'surface'; }
  if (!ok) bad.push(`${f} ${why} [${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}]`);
}
console.log(bad.length ? `FLAGGED ${bad.length}\n` + bad.slice(0, 40).join('\n') : 'CLEAN');
void STREET;
