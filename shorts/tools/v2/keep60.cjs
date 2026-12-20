// run in <project>/film: the frames of the 60 fps film to keep for the 45 s cut (the dropped shots of short/plan.json removed)
const C = require(process.cwd() + '/voice/cues.json'), p = require(process.cwd() + '/../short/plan.json');
const N = Math.round(C.duration * C.fps), F = (t) => Math.min(N, Math.ceil(t * C.fps - 1e-6));
const drop = new Set(p.dropped_shots), keep = []; let cur = null;
C.cuts.forEach((c, i) => { const a = F(c), b = i + 1 < C.cuts.length ? F(C.cuts[i + 1]) : N; if (drop.has(i + 1)) return;
  if (cur && cur[1] === a) cur[1] = b; else { cur = [a, b]; keep.push(cur); } });
const old = p.keep_frames.map(([x, y]) => [x === 0 ? 0 : 2 * x + 60, 2 * y + 60]);
const want = Math.round((p.new_duration + 1) * 60); let kk = keep.reduce((s, [a, b]) => s + b - a, 0); if (kk > want && kk - want < 30) keep[keep.length - 1][1] -= kk - want;
const kept = keep.reduce((s, [a, b]) => s + b - a, 0);
if (Math.abs(kept / 60 - (p.new_duration + 1)) > 0.05) throw new Error('kept ' + kept / 60 + ' vs ' + (p.new_duration + 1));
console.log(keep.map((r) => r.join('-')).join(' '));
