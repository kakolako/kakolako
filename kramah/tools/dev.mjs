// node tools/dev.mjs [--port=5173] [--preview]: builds, serves the folder and rebuilds on every save.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const preview = process.argv.includes('--preview');
const dir = path.join(root, preview ? 'dist-preview' : 'dist');
const port = +(process.argv.find((a) => a.startsWith('--port='))?.slice(7) || 5173);
const build = () => spawnSync(process.execPath, ['tools/build.mjs', '--dev', ...(preview ? ['--preview'] : [])], { cwd: root, stdio: 'inherit' });
const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };

if (!process.argv.includes('--no-build')) build();
http.createServer((q, s) => {
  let p = path.normalize(path.join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!p.startsWith(dir)) return s.writeHead(403).end();
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  const ok = fs.existsSync(p);
  if (!ok) p = path.join(dir, '404.html');
  if (!fs.existsSync(p)) return s.writeHead(404).end();
  s.writeHead(ok ? 200 : 404, { 'content-type': type[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(p).pipe(s);
}).listen(port, () => console.log(`http://localhost:${port}`));

if (!process.argv.includes('--no-watch')) {
  let timer;
  for (const d of ['src', 'content', 'public']) fs.watch(path.join(root, d), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(build, 120); });
}
