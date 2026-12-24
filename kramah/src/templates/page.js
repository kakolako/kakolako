import { home } from '../../content/home.js';
import * as sets from '../../content/photos.js';
import { nav } from '../../content/site.js';
import { t, esc, photo, icon, btn, footer, next } from './parts.js';

const ps = (a) => a.map((x) => `<p>${t(x)}</p>`).join('');
const bg = (b) => (b.bg ? ` data-bg="${b.bg}"` : '');
const iconOf = { radna: 'apron', interijer: 'cushion', promo: 'bag' };
const leadOf = {
  radna: 'Profesionalan izgled i vrhunska udobnost – prilagođene Vašem timu',
  interijer: 'Dodajte osobni pečat svom prostoru jastucima i zavjesama izrađenima po Vašoj mjeri',
  promo: 'Vaše ideje, naš tisak – od zamisli do gotovog proizvoda u kratkom roku, s vrhunskom preciznošću',
};
const setTitle = { radna: 'Radna odjeća', jastuci: 'Jastuci po mjeri', zavjese: 'Zavjese po mjeri', promo: 'Promo materijali' };

const shot = (ctx, p, i, set, sizes) => {
  const cap = p.client ? `${p.client}${p.place ? `, ${p.place}` : ''}` : '';
  return `<li class="g-i"><button type="button" data-shot="${set}:${i}" aria-label="Povećaj fotografiju: ${esc(cap || p.alt)}"><figure class="ph" data-gl="img">${photo(ctx, p.name, { sizes })}</figure></button>${cap ? `<p class="g-c">${esc(p.client)}${p.place ? ` <span>${esc(p.place)}</span>` : ''}</p>` : ''}</li>`;
};

// fills the open end of the last row with an invitation
const tile = (ctx, b, n) => (b.tile ? `<li class="g-t g-t${3 - (n % 3)}${n % 2 ? '' : ' g-t-w'}"><a class="card card-2" href="${ctx.href('/kontaktiraj-nas/')}"><h3>${t(b.tile)}</h3><span class="card-m">Kontaktirajte nas</span></a></li>` : '');

const blocks = {
  statement: (ctx, b) => `
<section class="st"${bg(b)}>
  <h2 class="d2 st-t" data-words>${t(b.title)}</h2>
  <div class="st-x" data-rise="block">${ps(b.text)}</div>
</section>`,

  pair: (ctx, b) => `
<section class="pr"${bg(b)}>${b.items.map((x, i) => `
  <div class="pr-i${i % 2 ? ' pr-r' : ''}">
    <figure class="ph pr-p" data-gl="img" data-par="${i % 2 ? 0.06 : 0.1}">${photo(ctx, x.photo, { sizes: '(min-width:900px) 38vw, 92vw' })}</figure>
    <div class="pr-x"><h2 class="d3" data-rise="words">${t(x.title)}</h2><div data-rise="block">${ps(x.text)}</div></div>
  </div>`).join('')}
</section>`,

  rows: (ctx, b) => `
<section class="rw"${bg(b)}>
  <div class="sec-h"><h2 class="d2" data-rise="words">${t(b.title)}</h2><p data-rise>${t(b.text)}</p></div>
  <ul class="rw-l">${b.rows.map(([h, x]) => `<li class="rw-i" data-row><h3>${t(h)}</h3><p>${t(x)}</p></li>`).join('')}</ul>
  ${b.after ? `<p class="rw-a" data-rise>${t(b.after)}</p>` : ''}
</section>`,

  steps: (ctx, b) => `
<section class="sp"${bg(b)} data-steps>
  <div class="sec-h"><h2 class="d2" data-rise="words">${t(b.title)}</h2><p data-rise>${t(b.text)}</p></div>
  <div class="sp-w">
    <svg class="sp-s" aria-hidden="true" preserveAspectRatio="none"><path class="sp-b"/><path class="sp-p"/></svg>
    <ol class="sp-l">${b.steps.map(([h, x]) => `<li class="sp-i"><i aria-hidden="true"></i><h3>${t(h)}</h3><p>${t(x)}</p></li>`).join('')}</ol>
  </div>
  ${b.after ? `<p class="rw-a" data-rise>${t(b.after)}</p>` : ''}
</section>`,

  grid: (ctx, b) => {
    const list = sets[b.set];
    return `
<section class="gr gr-${b.set}"${bg(b)} aria-label="Galerija: ${setTitle[b.set]}">
  <div class="sec-h"><h2 class="d1" data-rise="chars">${t(b.title)}</h2></div>
  <ul class="gr-g" data-cols>${list.map((p, i) => shot(ctx, p, i, b.set, '(min-width:900px) 29vw, 46vw')).join('')}${tile(ctx, b, list.length)}</ul>
</section>`;
  },

  rail: (ctx, b) => {
    const list = sets[b.set];
    return `
<section class="rl" data-rail aria-label="Galerija: ${setTitle[b.set]}">
  <div class="rl-s">
    <h2 class="d1 rl-t" data-rise="chars">${t(b.title)}</h2>
    <div class="rl-v" tabindex="0" role="group" aria-label="Fotografije zavjesa"><ul class="rl-g">${list.map((p, i) => shot(ctx, p, i, b.set, '(min-width:900px) 26vw, 70vw')).join('')}</ul></div>
  </div>
</section>`;
  },
};

export default (ctx, p) => {
  const others = nav.filter((n) => leadOf[n.key] && n.key !== p.key);
  return `
<main id="main" tabindex="-1">
<section class="ph0">
  <h1 class="d0" data-slide data-loop="${p.key}">${p.title.map((x) => `<span class="l">${t(x)}</span>`).join(' ')}</h1>
  <div class="ph0-r"><div class="ph0-i" data-draw>${icon(iconOf[p.key])}</div><p class="lead" data-rise>${t(p.lead)}</p></div>
  <div class="ph0-s" data-strip data-photos="${esc(JSON.stringify(p.strip))}"><div class="strip" aria-hidden="true">${p.strip.slice(0, 5).map((x) => photo(ctx, x, { sizes: '30vw', alt: '', eager: true })).join('')}</div></div>
</section>
${p.blocks.map((b) => blocks[b.type](ctx, b)).join('\n')}
<section class="end" data-bg="mint" data-cta>
  <h2 class="d1" data-rise="words">${t(p.cta.title)}</h2>
  <div class="end-x"><div data-rise="block">${ps(p.cta.text)}</div>${btn('Kontaktirajte nas', `href="${ctx.href('/kontaktiraj-nas/')}"`, 'btn-l')}</div>
  <ul class="rel">${others.map((n, i) => `<li><a class="card card-${i + 1}" href="${ctx.href(n.path)}"><div class="card-i" data-draw>${icon(iconOf[n.key])}</div><h3>${t(n.label)}</h3><p>${t(leadOf[n.key])}</p><span class="card-m">Više</span></a></li>`).join('')}</ul>
</section>
</main>
${footer(ctx)}
${next(ctx, p.key)}
`;
};
