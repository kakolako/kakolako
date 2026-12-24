import { impressum as rows } from '../../content/site.js';
import { btn, mark, footer } from './parts.js';

export const impressum = (ctx) => `
<main id="main" tabindex="-1">
<section class="ph0 ph0-i2"><h1 class="d0" data-slide><span class="l">Impressum</span></h1></section>
<section class="im"><dl>${rows.filter((r) => r[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
</main>
${footer(ctx)}
`;

export const notFound = (ctx) => `
<main id="main" tabindex="-1">
<section class="nf">${mark('nf-m')}<h1 class="d1">Ova stranica ne postoji</h1><p>Adresa je možda promijenjena ili pogrešno upisana.</p>${btn('Na naslovnicu', `href="${ctx.href('/')}"`, 'btn-l')}</section>
</main>
${footer(ctx)}
`;
