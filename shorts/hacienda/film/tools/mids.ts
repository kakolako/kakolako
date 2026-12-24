import { CUTS, DURATION, FPS } from '../src/cues';
const c = CUTS(); const out: number[] = [];
for (let i = 0; i < c.length; i++) { const a = c[i], b = i + 1 < c.length ? c[i + 1] : DURATION; out.push(Math.round(((a + b) / 2) * FPS)); }
console.log(out.join(' '));
