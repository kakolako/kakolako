import { site, nav } from '../../content/site.js';
import { all } from '../../content/photos.js';
import { markPoints, wordShapes, icons, bagFront } from './brand.js';
import fs from 'node:fs';

const meta = JSON.parse(fs.readFileSync(new URL('../../content/photo-meta.json', import.meta.url)));
const byName = new Map(all.map((p) => [p.name, p]));

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Keep short Croatian prepositions attached to the next word so lines never end in "i", "u", "s"...
export const t = (s) => esc(s).replace(/(^|[\s(])([aiouskzAIOUSKZ])\s/g, '$1$2&nbsp;').replace(/ – /g, '&nbsp;– ');

/** ctx: { base, preview, href(path) } is created in build.mjs. */
export const photo = (ctx, name, { sizes = '100vw', cls = '', eager = false, alt } = {}) => {
  const m = meta[name]; const p = byName.get(name);
  if (!m || !p) throw new Error('Nepoznata fotografija: ' + name);
  const b = `${ctx.base}img/${name}`;
  return `<img${cls ? ` class="${cls}"` : ''} src="${b}-s.webp" srcset="${b}-s.webp ${Math.min(560, m.w)}w, ${b}.webp ${m.w}w" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt ?? p.alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" style="background-color:${m.c}">`;
};
export const photoInfo = (name) => ({ ...byName.get(name), ...meta[name] });

export const mark = (cls = 'mark') => `<svg class="${cls}" viewBox="0 0 108.23 94.3" aria-hidden="true"><use href="#k-mark"/></svg>`;
export const logo = () => `<svg class="logo-svg" viewBox="0 0 400 94.3" role="img" aria-label="KRAMAH"><use class="lm" href="#k-mark"/><use class="lw" href="#k-word"/></svg>`;
export const word = (cls = 'word') => `<svg class="${cls}" viewBox="134 36 266 41" role="img" aria-label="KRAMAH"><use href="#k-word"/></svg>`;
export const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><polygon id="k-mark" points="${markPoints}"/><g id="k-word">${wordShapes}</g></defs></svg>`;
export const icon = (name) => `<svg class="ico" viewBox="0 0 500 500" aria-hidden="true">${icons[name].map((d) => `<path d="${d}" pathLength="1"/>`).join('')}${name === 'bag' ? bagFront.map((d, i) => `<path d="${d}" pathLength="1"${i === 0 ? ' class="f"' : ''}/>`).join('') : ''}</svg>`;
export const cross = '<i class="x" aria-hidden="true"></i>';
export const crosses = (n) => `<div class="xs" aria-hidden="true">${cross.repeat(n)}</div>`;

export const btn = (label, attrs, cls = '') => `<a class="btn ${cls}" ${attrs}><span class="btn-dot" aria-hidden="true"></span><span class="btn-t"><span data-t="${esc(label)}">${esc(label)}</span></span><svg class="btn-a" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M8.5 3.5 13 8l-4.500 4.500"/></svg></a>`;

const social = [
  ['WhatsApp', site.whatsapp, 'M12 2.500a9.300 9.300 0 0 0-8 14.050L2.700 21.300l4.900-1.280A9.300 9.300 0 1 0 12 2.500Zm-3.300 4.900c.2 0 .4 0 .6.400l.8 1.900c.1.200 0 .400-.1.600l-.6.800c.7 1.400 1.800 2.400 3.200 3.100l.9-1c.2-.2.4-.2.6-.1l1.900.9c.3.100.4.300.3.600-.2 1.200-1.100 1.900-2.200 1.900-3 0-6.900-3.700-6.900-6.900 0-1.200.7-2.200 1.500-2.200Z'],
  ['Instagram', site.instagram, 'M7.500 2.800h9a4.700 4.700 0 0 1 4.700 4.700v9a4.700 4.700 0 0 1-4.700 4.700h-9a4.700 4.700 0 0 1-4.700-4.700v-9a4.700 4.700 0 0 1 4.700-4.700Zm0 1.800a2.900 2.900 0 0 0-2.900 2.900v9a2.900 2.900 0 0 0 2.900 2.900h9a2.900 2.900 0 0 0 2.900-2.900v-9a2.900 2.900 0 0 0-2.900-2.900h-9ZM12 7.600a4.400 4.400 0 1 1 0 8.800 4.400 4.400 0 0 1 0-8.800Zm0 1.800a2.600 2.600 0 1 0 0 5.200 2.600 2.600 0 0 0 0-5.200Zm4.700-3.200a1.100 1.100 0 1 1 0 2.200 1.100 1.100 0 0 1 0-2.200Z'],
  ['Facebook', site.facebook, 'M13.700 21.500v-8h2.800l.4-3.200h-3.200V8.200c0-.9.300-1.600 1.600-1.600H17V3.700c-.3 0-1.300-.1-2.500-.1-2.500 0-4.200 1.500-4.200 4.300v2.400H7.500v3.200h2.800v8h3.400Z'],
  ['Google karte', site.maps, 'M12 2.300a7.200 7.200 0 0 0-7.200 7.200c0 5.200 7.200 12.200 7.200 12.200s7.200-7 7.200-12.200A7.200 7.200 0 0 0 12 2.300Zm0 9.800a2.600 2.600 0 1 1 0-5.200 2.600 2.600 0 0 1 0 5.200Z'],
];
export const socials = () => `<ul class="soc">${social.map(([n, h, d]) => `<li><a href="${h}" target="_blank" rel="noopener" aria-label="${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></a></li>`).join('')}</ul>`;

export const header = (ctx, key) => `
<header class="top" id="top">
  <a class="logo" href="${ctx.href('/')}" aria-label="KRAMAH, naslovnica">${logo()}</a>
  <div class="top-r">
    <a class="pill pill-d" href="${ctx.href('/kontaktiraj-nas/')}"><span class="pill-t"><span data-t="Kontakt">Kontakt</span></span><i aria-hidden="true"></i></a>
    <button class="pill pill-m" id="menu-btn" type="button" aria-label="Izbornik" aria-expanded="false" aria-controls="menu"><span class="pill-t"><span data-t="Zatvori">Izbornik</span></span><span class="dots" aria-hidden="true"><i></i><i></i></span></button>
  </div>
</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Izbornik" hidden>
  <div class="menu-bg" data-close></div>
  <div class="menu-in">
    <nav class="menu-nav" aria-label="Glavni izbornik"><ul>${nav.map((n) => `<li><a href="${ctx.href(n.path)}" data-key="${n.key}"${n.key === key ? ' aria-current="page"' : ''}><span class="m-t"><span data-t="${esc(n.short || n.label)}">${esc(n.short || n.label)}</span></span></a></li>`).join('')}</ul></nav>
    <div class="menu-card">
      <a class="menu-mail" href="mailto:${site.email}">${site.email}</a>
      <p>${site.people.map((p) => `<a href="tel:${p.tel}">${p.phone}</a>`).join('<br>')}</p>
      ${socials()}
    </div>
  </div>
</div>`;

export const footer = (ctx) => `
<footer class="foot" data-tone="dark">
  <div class="foot-g">
    <div class="foot-c">
      <h2 class="foot-h">Lokacija</h2>
      <p><a class="ul" href="${site.maps}" target="_blank" rel="noopener">${site.address.street}<br>${site.address.zip} ${site.address.city}</a></p>
    </div>
    <div class="foot-c">
      <h2 class="foot-h">Radno vrijeme</h2>
      <p>${site.hours.days}<br>${site.hours.time}</p>
    </div>
    <div class="foot-c">
      <h2 class="foot-h">Javite nam se</h2>
      <p><a class="ul" href="mailto:${site.email}">${site.email}</a></p>
      <p>${site.people.map((p) => `${p.name} <a class="ul" href="tel:${p.tel}">${p.phone}</a>`).join('<br>')}</p>
    </div>
    <div class="foot-c foot-nav">
      <h2 class="foot-h">Stranice</h2>
      <ul>${nav.map((n) => `<li><a class="ul" href="${ctx.href(n.path)}">${esc(n.short || n.label)}</a></li>`).join('')}</ul>
    </div>
  </div>
  <div class="foot-b">
    <p>©${new Date().getFullYear()} <a class="ul" href="${ctx.href('/impressum/')}">${site.legal}</a> Sva prava pridržana.</p>
    ${socials()}
  </div>
</footer>`;

/** Full-height block after the footer: scrolling on carries the visitor to the next page. */
export const next = (ctx, key) => {
  const i = nav.findIndex((n) => n.key === key);
  const n = nav[(i + 1) % nav.length];
  return `
<section class="next" data-next data-tone="dark" aria-label="Sljedeća stranica">
  <a class="next-a" href="${ctx.href(n.path)}">
    <span class="next-s">Nastavite dalje</span>
    <span class="next-t">${esc(n.short || n.label)}</span>
    <span class="next-bar" aria-hidden="true"><i></i></span>
  </a>
</section>`;
};

export const loader = `
<div class="loader" id="loader" aria-hidden="true">
  <svg class="loader-m" viewBox="-4 -4 116.23 102.3"><use class="lo-g" href="#k-mark"/><use class="lo-s" href="#k-mark"/></svg>
  <span class="loader-n" id="loader-n">0</span>
</div>`;
