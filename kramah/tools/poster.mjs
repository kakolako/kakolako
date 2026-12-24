// Renders the still images that stand in for the live cloth:
//   public/img-ui/hero.webp  shown in the hero when WebGL is not available
//   public/img-ui/og.jpg     preview picture when the site is shared (1200 x 630)
// Needs a running local server (npm run dev) and Playwright: node tools/poster.mjs [url]
import { createRequire } from 'node:module';
import path from 'node:path';
import sharp from 'sharp';

const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.argv[2] || 'http://localhost:5173/';
const out = path.resolve(import.meta.dirname, '../public/img-ui');
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function shoot(width, height, css) {
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 })).newPage();
  await page.goto(url + '?dpr=1');
  await page.waitForFunction(() => document.querySelector('#loader').classList.contains('off'));
  await page.addStyleTag({ content: `.hero{padding:0!important}.hero-p{position:fixed!important;inset:0;margin:0!important;border-radius:0!important;min-height:0!important}.hero-w,.hero-f,.top{display:none!important}${css}` });
  await page.waitForTimeout(3200);
  const png = await page.screenshot();
  await page.close();
  return png;
}
await sharp(await shoot(1600, 760, '.hero-t{display:none}')).webp({ quality: 82 }).toFile(path.join(out, 'hero.webp'));
await sharp(await shoot(1200, 630, '.hero-t{font-size:80px!important}')).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(out, 'og.jpg'));
await browser.close();
console.log('hero.webp, og.jpg');
