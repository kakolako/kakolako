import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import path from 'node:path';
const b = await chromium.launch(); const d = path.resolve('out');
for (const [f, w, h, o] of [['logo.html', 800, 800, 'Quirkory_logo_800.png'], ['banner.html', 2560, 1440, 'Quirkory_banner_2560x1440.png']]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto('file://' + path.join(d, f)); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(d, o) }); }
await b.close();
