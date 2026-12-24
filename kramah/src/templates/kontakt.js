import { site } from '../../content/site.js';
import { kontaktPage as p } from '../../content/pages.js';
import { t, btn, crosses, footer, next, socials } from './parts.js';

export default (ctx) => `
<main id="main" tabindex="-1">
<section class="ph0 ph0-k">
  <h1 class="d0" data-slide data-loop="kontakt"><span class="l">Kontakt</span></h1>
  <p class="lead" data-rise>${t(p.lead)}</p>
  <a class="mail" href="mailto:${site.email}"><span>${site.email}</span></a>
</section>
<section class="kt">
  <div class="kt-g">
    ${site.people.map((x, i) => `
    <div class="card card-${i ? 1 : 0} kt-c"><h2>${x.name}</h2><p><a class="ul" href="tel:${x.tel}">${x.phone}</a></p>${i ? `<p><a class="ul" href="${site.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></p>` : ''}</div>`).join('')}
    <div class="card card-2 kt-c"><h2>Radno vrijeme</h2><p>${site.hours.days}<br>${site.hours.time}</p></div>
  </div>
</section>
<section class="kt-m" data-bg="mint">
  ${crosses(5)}
  <h2 class="d1" data-rise="words">${site.address.street}, <br>${site.address.zip} ${site.address.city}</h2>
  <div class="kt-b">${btn('Otvori u Google kartama', `href="${site.maps}" target="_blank" rel="noopener"`, 'btn-l')}${ctx.preview ? '' : '<button class="btn btn-l" type="button" data-map="' + site.mapEmbed.replace(/&/g, '&amp;') + '"><span class="btn-dot" aria-hidden="true"></span><span class="btn-t"><span data-t="Prikaži kartu ovdje">Prikaži kartu ovdje</span></span></button>'}</div>
  <div class="kt-map" data-map-slot hidden></div>
  ${crosses(5)}
</section>
<section class="rw">
  <div class="sec-h"><h2 class="d2" data-rise="words">${t(p.ask.title)}</h2></div>
  <ul class="rw-l">${p.ask.rows.map(([h, x]) => `<li class="rw-i" data-row><h3>${t(h)}</h3><p>${t(x)}</p></li>`).join('')}</ul>
  <div class="kt-s">${socials()}</div>
</section>
</main>
${footer(ctx)}
${next(ctx, 'kontakt')}
`;
