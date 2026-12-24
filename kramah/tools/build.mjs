// node tools/build.mjs             -> dist/          (static site, one folder per page)
// node tools/build.mjs --preview   -> dist-preview/  (one index.html with #links, for a shared preview)
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import esbuild from 'esbuild';
import { site } from '../content/site.js';
import { home as homeText } from '../content/home.js';
import { radnaPage, interijerPage, promoPage, kontaktPage } from '../content/pages.js';
import * as sets from '../content/photos.js';
import { sprite, header, loader, esc, photoInfo } from '../src/templates/parts.js';
import homeT from '../src/templates/home.js';
import pageT from '../src/templates/page.js';
import kontaktT from '../src/templates/kontakt.js';
import { impressum, notFound } from '../src/templates/simple.js';

const root = path.resolve(import.meta.dirname, '..');
const preview = process.argv.includes('--preview');
const dev = process.argv.includes('--dev');
const base = preview ? './' : (process.argv.find((a) => a.startsWith('--base='))?.slice(7) || '/');
const out = path.join(root, preview ? 'dist-preview' : 'dist');

const slugOf = { '/': 'o-nama', '/kontaktiraj-nas/': 'kontakt' };
const slug = (p) => slugOf[p] || p.replace(/\//g, '');
const ctx = { base, preview, href: (p) => (preview ? '#' + slug(p) : base + p.slice(1)) };

const pages = [
  { key: 'home', path: '/', title: `${site.name} | ${site.tagline}`, desc: site.description, html: () => homeT(ctx) },
  ...[radnaPage, interijerPage, promoPage].map((p) => ({ key: p.key, path: p.path, title: `${p.title.join(' ')} | ${site.name}`, desc: p.meta, html: () => pageT(ctx, p) })),
  { key: 'kontakt', path: '/kontaktiraj-nas/', title: `Kontakt | ${site.name}`, desc: kontaktPage.meta, html: () => kontaktT(ctx) },
  { key: 'impressum', path: '/impressum/', title: `Impressum | ${site.name}`, desc: `Impressum tvrtke ${site.legal}`, html: () => impressum(ctx) },
];
const lost = { key: '404', path: '/404.html', title: `Stranica nije pronađena | ${site.name}`, desc: '', html: () => notFound(ctx) };

const org = {
  '@context': 'https://schema.org', '@type': 'LocalBusiness', name: site.legal, url: site.url + '/', email: site.email,
  telephone: site.people.map((p) => p.tel), image: site.url + '/img-ui/og.jpg', slogan: site.tagline,
  address: { '@type': 'PostalAddress', streetAddress: site.address.street, postalCode: site.address.zip, addressLocality: site.address.city, addressCountry: 'HR' },
  geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng },
  openingHours: 'Mo-Fr 09:00-15:00', sameAs: [site.instagram, site.facebook],
};

// photo data the lightbox and WebGL panels need at run time
const data = {
  sets: Object.fromEntries(['radna', 'jastuci', 'zavjese', 'promo'].map((k) => [k, sets[k].map((p) => ({
    n: p.name, a: p.alt, c: p.client ? `${p.client}${p.place ? `, ${p.place}` : ''}` : '', w: photoInfo(p.name).w, h: photoInfo(p.name).h,
  }))])),
};

// Set before first paint: hides what will animate in. If the script never starts, everything is shown again.
const boot = `document.documentElement.classList.add('js');window.__safe=setTimeout(function(){document.documentElement.classList.remove('js')},6000)`;

const doc = (p, body, files) => `<!doctype html>
<html lang="hr">
<head>
<meta charset="utf-8">
<title>${esc(p.title)}</title>
${preview ? '<meta name="claude:search" content="Prijedlog nove web stranice za KRAMAH tekstil: naslovnica i podstranice za radnu odjeću, jastuke i zavjese, promo materijale i kontakt. Posjetitelj lista prema dolje kroz animirane tkanine, traku, niti i zavjesu, otvara galerije i kontakt podatke. Svijetla podloga, mint i tamnozelena.">\n' : ''}<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${esc(p.desc)}">
<meta name="theme-color" content="#f4f3f2">
${preview || p.key === '404' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${site.url}${p.path}">
<meta property="og:type" content="website"><meta property="og:locale" content="hr_HR"><meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${site.url}${p.path}"><meta property="og:image" content="${site.url}/img-ui/og.jpg"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(org)}</script>`}
<link rel="icon" href="${base}icons/favicon.ico" sizes="32x32"><link rel="icon" href="${base}icons/favicon-96x96.png" type="image/png" sizes="96x96"><link rel="apple-touch-icon" href="${base}icons/apple-touch-icon.png">
<link rel="preload" href="${base}fonts/outfit-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>${boot}</script>
<link rel="stylesheet" href="${base}${files.css}">
</head>
<body data-page="${p.key}" data-base="${base}">
<a class="skip" href="#main">Preskoči na sadržaj</a>
${sprite}
<canvas id="gl" aria-hidden="true"></canvas>
${header(ctx, p.key)}
<div id="view">${body}</div>
<canvas id="fx" aria-hidden="true"></canvas>
${loader}
<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script type="module" src="${base}${files.js}"></script>
</body>
</html>
`;

await fs.mkdir(out, { recursive: true });
await fs.cp(path.join(root, 'public'), out, { recursive: true });

const result = await esbuild.build({
  absWorkingDir: root,
  entryPoints: { main: 'src/main.js', style: 'src/styles/main.css' },
  outdir: path.join(out, 'assets'), entryNames: '[name]',
  bundle: true, format: 'esm', target: ['es2022', 'safari16'], minify: !dev, metafile: true, legalComments: 'none',
  external: ['../fonts/*', '../img-ui/*'], define: { __PREVIEW__: String(preview) }, logLevel: 'warning',
});
const files = {};
for (const f of Object.keys(result.metafile.outputs)) {
  const rel = path.relative(out, path.join(root, f)).split(path.sep).join('/');
  const v = createHash('sha256').update(await fs.readFile(path.join(root, f))).digest('hex').slice(0, 8);
  if (rel.endsWith('.js')) { files.js = `${rel}?v=${v}`; files.jsPath = rel; }
  if (rel.endsWith('.css')) files.css = `${rel}?v=${v}`;
}

if (preview) {
  const rest = pages.slice(1).map((p) => `<template id="p-${slug(p.path)}" data-key="${p.key}" data-title="${esc(p.title)}">${p.html()}</template>`).join('\n');
  const first = `<template id="p-${slug('/')}" data-key="home" data-title="${esc(pages[0].title)}">${pages[0].html()}</template>`;
  await fs.writeFile(path.join(out, 'index.html'), doc({ ...pages[0], title: 'KRAMAH nova stranica' }, pages[0].html(), files).replace('<script type="application/json"', `${first}\n${rest}\n<script type="application/json"`));
} else {
  for (const p of pages) {
    const dir = path.join(out, p.path);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'index.html'), doc(p, p.html(), files));
  }
  await fs.writeFile(path.join(out, '404.html'), doc(lost, lost.html(), files));
  await fs.writeFile(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${site.url}${p.path}</loc></url>`).join('\n')}\n</urlset>\n`);
  await fs.writeFile(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
}
const size = (await fs.stat(path.join(out, files.jsPath))).size;
console.log(`${preview ? 'preview' : 'site'}: ${pages.length} pages, js ${(size / 1024).toFixed(0)} kB -> ${path.relative(root, out)}/`);
