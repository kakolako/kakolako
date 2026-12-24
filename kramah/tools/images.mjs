// Priprema fotografije: node tools/images.mjs <mapa s izvornicima>
// Izvornici do 1200 px širine kopiraju se bez ponovnog komprimiranja.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { all } from '../content/photos.js';

const root = path.resolve(import.meta.dirname, '..');
const src = process.argv[2];
if (!src) { console.error('Navedi mapu s izvornicima.'); process.exit(1); }
const out = path.join(root, 'public/img');
await fs.mkdir(out, { recursive: true });

const found = new Map();
for (const e of await fs.readdir(src, { recursive: true })) {
  if (e.endsWith('.webp')) found.set(path.basename(e, '.webp'), path.join(src, e));
}
const meta = {};
const queue = [...all];
async function worker() {
  for (let p; (p = queue.shift());) {
    const file = found.get(p.file);
    if (!file) throw new Error('Nema izvornika: ' + p.file);
    const { width, height } = await sharp(file).metadata();
    const big = Math.min(width, 1400);
    if (width <= 1200) await fs.copyFile(file, `${out}/${p.name}.webp`);
    else await sharp(file).resize({ width: big }).webp({ quality: 84, effort: 6 }).toFile(`${out}/${p.name}.webp`);
    await sharp(file).resize({ width: Math.min(560, width), withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toFile(`${out}/${p.name}-s.webp`);
    const { data } = await sharp(file).resize(1, 1, { fit: 'cover' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    meta[p.name] = { w: big, h: Math.round((height * big) / width), c: '#' + [...data].map((v) => v.toString(16).padStart(2, '0')).join('') };
  }
}
await Promise.all([worker(), worker(), worker(), worker()]);
const sorted = Object.fromEntries(Object.keys(meta).sort().map((k) => [k, meta[k]]));
await fs.writeFile(path.join(root, 'content/photo-meta.json'), JSON.stringify(sorted, null, 1) + '\n');
console.log(Object.keys(meta).length, 'fotografija');
