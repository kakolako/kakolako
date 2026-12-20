// v2 engine for an older film: node tools/v2/upgrade_engine.cjs <project>   (run from shorts/)
// 60 fps (acting on the 30 fps grid in seconds), the v2 light kit (grade + ambient occlusion), bevelled boxes and wood grain,
// the dressing kit, captions that skip words dropped from a cut, and no camera jolt on a dropped word.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const P = process.argv[2]; const src = path.join(P, 'film/src'), C = 'cicero/film/src';
const rd = (p) => fs.readFileSync(p, 'utf8'); const crlfOf = (s) => s.includes('\r\n');
function patch(p, pairs) {
  const raw = rd(p); const crlf = crlfOf(raw); let s = raw.replace(/\r\n/g, '\n');
  for (const [a, b] of pairs) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(p + ': ' + n + 'x ' + a.slice(0, 80)); s = s.replace(a, b); }
  fs.writeFileSync(p, crlf ? s.replace(/\n/g, '\r\n') : s);
}
const nm = path.join(P, 'film/node_modules');
if (!fs.existsSync(nm)) cp.execSync(`cmd /c mklink /J "${path.resolve(nm)}" "${path.resolve('cicero/film/node_modules')}"`);
for (const f of ['lightkit.tsx', 'lookmotion.ts', 'dress.tsx']) fs.copyFileSync(path.join(C, f), path.join(src, f));
if (fs.existsSync(path.join(src, 'icekit.tsx'))) fs.copyFileSync(path.join(C, 'icekit.tsx'), path.join(src, 'icekit.tsx'));
const cues = path.join(src, 'cues.ts');
if (!rd(cues).includes('BASE_FPS')) patch(cues, [
  ['export const FPS = 30;', 'export const FPS = 60;\n// v2: the acting, blinks and camera jolts keep their 30 fps timing in seconds\nexport const BASE_FPS = 30;'],
  ['const u = (t - tj - 0.1) * FPS;', 'if (CUTW.has(tj)) continue; const u = (t - tj - 0.1) * BASE_FPS;'],
  ['const WD = words as { w: string; s: number; e: number }[];', 'const WD = words as { w: string; s: number; e: number; cut?: boolean }[];\n// v2: words dropped from a cut sit on their seam; nothing is triggered by them\nconst CUTW = new Set(WD.filter((w) => w.cut).flatMap((w) => [w.s, w.e]));'],
]);
const vid = path.join(src, 'Video.tsx');
if (!rd(vid).includes('!w.cut')) patch(vid, [['const W = words as { w: string; s: number; e: number }[];', 'const W = (words as { w: string; s: number; e: number; cut?: boolean }[]).filter((w) => !w.cut);   // v2: no caption for a word dropped from the cut']]);
const dc = path.join(P, 'film/tools/dump_cues.mjs');
if (fs.existsSync(dc) && !rd(dc).includes('soft:')) { const s = rd(dc); if (s.includes('cuts: C.CUTS(), anchors')) fs.writeFileSync(dc, s.replace('cuts: C.CUTS(), anchors', 'cuts: C.CUTS(), soft: [...(C.SOFT ?? [])], anchors')); }
console.log('engine v2 ok', P);
