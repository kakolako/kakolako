import { home as c } from '../../content/home.js';
import { t, esc, photo, photoInfo, mark, word, icon, crosses, btn, footer, next } from './parts.js';

const lines = (a, cls = 'l') => a.map((x) => `<span class="${cls}">${t(x)}</span>`).join(' ');

export default (ctx) => `
<main id="main" tabindex="-1">

<section class="hero" data-hero-section>
  <p class="hero-w" data-rise>${t(c.welcome)}</p>
  <div class="hero-p" data-hero data-tone="dark">
    <h1 class="hero-t">${lines(c.title)}</h1>
  </div>
  <div class="hero-f"><div class="xs" aria-hidden="true"><i class="x"></i><i class="x"></i></div><a class="hero-s" href="#radimo" data-to="#vise">Istražite</a><div class="xs" aria-hidden="true"><i class="x"></i><i class="x"></i></div></div>
</section>

<section class="reel" id="vise" data-reel>
  <h2 class="d1 reel-t" data-slide>${lines(c.reel.title)}</h2>
  <div class="reel-r">
    <div class="reel-th" data-reel-thumb></div>
    <div class="reel-c">
      <p data-rise>${t(c.reel.text)}</p>
      ${btn('Naša priča', 'href="#prica" data-to="#prica"')}
    </div>
  </div>
  <div class="reel-st" data-reel-stage>
    <div class="reel-sk">
      ${crosses(5)}
      <div class="reel-fu" data-tone="dark" data-reel-full data-photos="${esc(JSON.stringify(c.reel.photos))}">
        <div class="strip" aria-hidden="true">${c.reel.photos.slice(0, 5).map((p) => photo(ctx, p, { sizes: '30vw', alt: '' })).join('')}</div>
      </div>
      <p class="reel-w" data-reel-words><span>${t(c.reel.words[0])}</span>${mark('reel-m')}<span>${t(c.reel.words[1])}</span></p>
      ${crosses(5)}
    </div>
  </div>
</section>

<section class="svc" id="radimo" data-bg="mint" data-svc>
  <div class="sec-h">
    <h2 class="d1" data-rise="chars">${t(c.services.title)}</h2>
    <p data-rise>${t(c.services.text)}</p>
  </div>
  <div class="svc-g">
    <div class="svc-m"><div class="svc-f" data-svc-frame>${c.services.items.map((s) => photo(ctx, s.photo, { sizes: '(min-width:900px) 34vw, 90vw' })).join('')}</div></div>
    <ol class="svc-l">${c.services.items.map((s) => `
      <li class="svc-i" data-svc-item>
        <figure class="svc-ph">${photo(ctx, s.photo, { sizes: '90vw' })}</figure>
        <h3>${t(s.title)}</h3>
        <p>${t(s.text)}</p>
        ${btn('Više', `href="${ctx.href(s.path)}" aria-label="Više: ${esc(s.title)}"`)}
      </li>`).join('')}
    </ol>
  </div>
</section>

<div class="works-w" data-works>
<section class="works" id="radovi">
  <div class="sec-h">
    <h2 class="d1" data-rise="chars">${t(c.works.title)}</h2>
    <p data-rise>${t(c.works.text)}</p>
  </div>
  <ul class="works-g">${c.works.items.map((w) => `
    <li class="wk"><a href="${ctx.href(w.path)}">
      <figure class="ph" data-gl="img">${photo(ctx, w.photo, { sizes: '(min-width:900px) 44vw, 92vw' })}</figure>
      <span class="wk-k">${esc(w.kind)}</span>
      <span class="wk-n"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M8.500 3.500 13 8l-4.500 4.500"/></svg><span>${t(w.name)}</span></span>
    </a></li>`).join('')}
  </ul>
  <div class="works-m">
    ${btn('Radna odjeća', `href="${ctx.href('/radna-odjeca/')}"`)}
    ${btn('Jastuci i zavjese', `href="${ctx.href('/jastuci-i-zavjese-po-mjeri/')}"`)}
    ${btn('Promo materijali', `href="${ctx.href('/promo-materijali/')}"`)}
  </div>
</section>
</div>

<section class="story" id="prica" data-story>
  <div class="story-s" data-story-stage>
    <div class="story-0" data-story-intro>
      <h2 class="d1">${t(c.story.title)}</h2>
      <div class="story-m" data-story-mark>${mark('story-mark')}</div>
      <div class="story-x">${c.story.intro.map((p) => `<p>${t(p)}</p>`).join('')}</div>
    </div>
    <div class="who who-k" data-who><strong>Kruno</strong><p>${t(c.story.kruno)}</p></div>
    <div class="who who-m" data-who><strong>Marijana</strong><p>${t(c.story.marijana)}</p></div>
    <div class="story-1" data-story-name>${word('story-word')}${c.story.together.map((p) => `<p>${t(p)}</p>`).join('')}</div>
    <div class="story-2" data-story-values>
      <p class="story-l">${t(c.story.lead)}</p>
      <ul>${c.story.values.map((v) => `<li>${t(v)}</li>`).join('')}</ul>
    </div>
  </div>
</section>

<div class="why-w" data-why>
<section class="why" id="zasto">
  <h2 class="d1 why-t" data-rise="chars">${t(c.why.title)}</h2>
  <p class="why-s" data-words>${t(c.why.statement)}</p>
  <ul class="why-g" data-cards>${c.why.items.map((w, i) => `
    <li class="card card-${i}"><div class="card-i" data-draw>${icon(w.icon)}</div><h3>${t(w.title)}</h3><p>${t(w.text)}</p></li>`).join('')}
  </ul>
  <p class="why-c" data-words>${t(c.why.closing)}</p>
</section>
</div>

<section class="cta" data-bg="mint" data-cta>
  ${crosses(5)}
  <p class="cta-l" data-rise>${t(c.cta.lead)}</p>
  <h2 class="cta-t"><a href="${ctx.href('/kontaktiraj-nas/')}" aria-label="Kontaktirajte nas"><span class="l">${t(c.cta.title[0])}</span><span class="l">${t(c.cta.title[1])} <svg viewBox="0 0 80 60" aria-hidden="true"><path d="M4 30h70M50 6l24 24-24 24"/></svg></span></a></h2>
  ${crosses(5)}
</section>
</main>
${footer(ctx)}
${next(ctx, 'home')}
`;
