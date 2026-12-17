// node tools/render_ranges.mjs <outPrefix> a-b [a-b...]  -> out/<prefix>_<a>.mp4 per range (muted, captions on), one browser
import path from 'node:path';
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia } from '@remotion/renderer';
const [prefix, ...ranges] = process.argv.slice(2);
const root = path.resolve(import.meta.dirname, '..');
const browserExecutable = process.env.BROWSER || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });
const inputProps = { noAudio: true };
const composition = await selectComposition({ serveUrl, id: 'Film', inputProps, chromiumOptions: { gl: 'angle' }, browserExecutable });
for (const r of ranges) {
  const [a, b] = r.split('-').map(Number);
  const outputLocation = path.join(root, 'out', `${prefix}_${String(a).padStart(4, '0')}.mp4`);
  if (fs.existsSync(outputLocation)) { console.log('skip', outputLocation); continue; }
  await renderMedia({ serveUrl, composition, codec: 'h264', crf: 17, frameRange: [a, b], outputLocation: outputLocation + '.part.mp4', inputProps, muted: true, chromiumOptions: { gl: 'angle' }, browserExecutable, concurrency: 1, timeoutInMilliseconds: 180000,
    onProgress: ({ renderedFrames }) => { if (renderedFrames % 20 === 0) console.log(r, renderedFrames); } });
  fs.renameSync(outputLocation + '.part.mp4', outputLocation);
  console.log('wrote', outputLocation);
}
