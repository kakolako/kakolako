import gsap from 'gsap';
import { env, $, $$, clamp, mix, span, smooth, damp } from './env.js';
import { HeroCloth } from './gl/hero.js';
import { Ribbon } from './gl/ribbon.js';
import { Photo, Loom, Woven } from './gl/images.js';
import { Threads } from './gl/threads.js';
import { reveals, fills, slides } from './ui/text.js';

/** Sets up everything that lives inside one page. Returns { update, resize, play, destroy }. */
export function mount(root, app) {
  const { stage, fx } = app;
  const gl = !!stage && !env.reduced;       // WebGL surfaces
  const off = [], updates = [], sizes = [];
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); off.push(() => t.removeEventListener(e, f, o)); };
  const H = () => (stage ? stage.h : innerHeight);

  off.push(reveals(root));
  const text = slides(root); updates.push((h, w) => text.update(h, w)); sizes.push(() => text.resize());
  updates.push(fills(root));
  $$('.d0', root).forEach((h) => h.style.setProperty('--len', Math.max(...$$('.l', h).map((l) => l.textContent.length), 7)));

  // background colour follows the section in the middle of the screen
  const bgs = $$('main>section,main>div', root);
  updates.push((h) => {
    let c = 'paper';
    for (const s of bgs) { const r = s.getBoundingClientRect(); if (r.top < h * 0.58) c = s.dataset.bg || 'paper'; } // stays with the last section behind the footer
    app.bg(c);
  });

  /* ---------- hero ---------- */
  const hero = $('[data-hero]', root);
  let cloth;
  if (hero) {
    if (stage) { cloth = stage.add(new HeroCloth(stage, hero)); if (env.reduced) cloth.u.uSew.value = 1.1; }
    const title = $('.hero-t', hero);
    if (!env.reduced) updates.push((h) => { const p = clamp(scrollY / h); title.style.transform = `translate3d(0,${(p * h * 0.16).toFixed(1)}px,0)`; });
  }

  /* ---------- reel: a thumbnail that stretches into a full panel ---------- */
  const reel = $('[data-reel]', root);
  if (reel) {
    const thumb = $('[data-reel-thumb]', reel), full = $('[data-reel-full]', reel), st = $('[data-reel-stage]', reel), words = $('[data-reel-words]', reel);
    const parts = [...words.children], xs = $$('.xs', reel);
    let p = 1;
    if (gl) {
      updates.push((h) => {
        const a = thumb.getBoundingClientRect(), s = st.getBoundingClientRect();
        // starts when the thumbnail is well in view, ends a little after the stage has locked
        const start = a.top - h * 0.34, dist = (s.top - start) + h * 0.62;
        p = clamp(-start / dist);
        const q = smooth(p, 0.62, 0.98);
        parts[0].style.transform = `translate3d(${(1 - q) * -26}vw,0,0)`; parts[2].style.transform = `translate3d(${(1 - q) * 26}vw,0,0)`;
        parts[1].style.transform = `rotate(${(1 - q) * -120}deg) scale(${0.2 + 0.8 * q})`;
        words.style.opacity = q; xs.forEach((x) => { x.style.opacity = smooth(p, 0.85, 1); });
      });
      stage.add(new Loom(stage, { from: thumb, to: full, names: JSON.parse(full.dataset.photos), progress: () => p, tint: (k) => 1 - smooth(k, 0.3, 0.85), dim: (k) => smooth(k, 0.62, 0.98) }));
      stage.add(new Ribbon(stage, reel, (s) => {
        const o = reel.getBoundingClientRect(), t = $('.reel-t', reel).getBoundingClientRect(), a = thumb.getBoundingClientRect(), b = st.getBoundingClientRect();
        const w = s.w, y = (v) => v - o.top, m = env.small;
        const pts = m ? [
          [-0.2 * w, y(t.top) - 0.3 * w, 0], [0.4 * w, y(t.top) - 0.17 * w, 30], [1.12 * w, y(t.top) - 0.05 * w, 0], [1.28 * w, y(a.top) - 0.42 * w, 0], [0.94 * w, y(a.top) - 0.13 * w, -60], [0.4 * w, y(a.top) - 0.05 * w, -60],
          [-0.01 * w, y(a.top) + 0.16 * w, -60], [0.14 * w, y(a.bottom) + 0.07 * w, -40], [0.6 * w, y(a.bottom) + 0.12 * w, 40], [1.25 * w, y(a.bottom) + 0.02 * w, 0],
        ] : [
          [-0.1 * w, y(t.top) - 0.07 * w, 0], [0.2 * w, y(t.top) - 0.045 * w, 40], [0.55 * w, y(t.top) - 0.075 * w, 0], [0.86 * w, y(t.top) - 0.035 * w, 20], [0.965 * w, y(t.top) + 0.055 * w, 0], [0.84 * w, y(t.bottom) - 0.03 * w, 30],
          [0.6 * w, y(t.bottom) - 0.02 * w, 0], [0.36 * w, y(a.top) - 0.012 * w, -60], [0.1 * w, y(a.top) - 0.03 * w, -70], [0.02 * w, y(a.top) + 0.13 * w, -70], [0.15 * w, y(a.bottom) + 0.04 * w, -40], [0.4 * w, y(a.bottom) + 0.012 * w, 30],
          [0.6 * w, y(a.bottom) + 0.04 * w, 40], [0.8 * w, y(a.bottom) + 0.07 * w, 20], [0.94 * w, y(a.bottom) - 0.01 * w, 0], [1.13 * w, y(a.bottom) + 0.08 * w, 0],
        ];
        void b;
        return { pts, turns: m ? [0.14, 0.55, 0.86] : [0.12, 0.36, 0.6, 0.86], width: m ? 44 : clamp(w * 0.036, 44, 86) };
      }, { lead: 0.8 }));
    }
  }

  /* ---------- the panel on subpages ---------- */
  const strip = $('[data-strip]', root);
  if (strip && gl) stage.add(new Loom(stage, { to: strip, names: JSON.parse(strip.dataset.photos) }));

  // the ribbon curls through the open space beside the page title
  const loop = $('[data-loop]', root);
  if (loop && gl) {
    const sec = loop.closest('section');
    stage.add(new Ribbon(stage, sec, (s) => {
      const o = sec.getBoundingClientRect(), r = loop.getBoundingClientRect(), w = s.w, T = r.top - o.top, h = r.height, m = env.small;
      const P = (a) => a.map(([x, y, z = 0]) => [x * w, T + y * h, z]);
      if (m) {
        const Q = { radna: [[1.25, 0.02], [0.9, 0.2, 20], [0.7, 0.5], [0.78, 0.84, -20], [1.25, 0.9]], promo: [[1.25, -0.2], [0.92, 0.0, 20], [0.68, 0.16], [0.76, 0.42, -20], [1.25, 0.4]],
          interijer: [[1.25, 0.5], [0.92, 0.6, 20], [0.62, 0.74], [0.74, 1.0, -20], [1.25, 1.02]], kontakt: [[1.25, -0.35], [0.92, -0.05, 20], [0.74, 0.4], [0.82, 0.86, -20], [1.25, 0.95]] };
        return { pts: P(Q[loop.dataset.loop] || Q.radna), turns: [0.24, 0.7], width: 36 };
      }
      const K = {
        radna: [[1.12, 0.12], [0.93, 0.2, 20], [0.76, 0.1], [0.6, 0.24, -20], [0.62, 0.6], [0.78, 0.72, 30], [0.87, 0.5, 40], [0.76, 0.34, -30], [0.66, 0.62, -40], [0.8, 0.95], [1.12, 0.84]],
        promo: [[1.12, 0.06], [0.95, 0.13, 20], [0.8, 0.02], [0.665, 0.12, -20], [0.69, 0.38], [0.83, 0.5, 30], [0.96, 0.4, 20], [1.12, 0.52]],
        interijer: [[1.12, 0.26], [0.97, 0.38, 20], [0.82, 0.62], [0.64, 0.63, -20], [0.49, 0.74], [0.52, 0.99, 20], [0.68, 1.04, 30], [0.86, 0.9, 20], [1.12, 0.98]],
        kontakt: [[1.12, -0.12], [0.94, 0.06, 20], [0.78, -0.04], [0.62, 0.2, -20], [0.62, 0.68], [0.77, 0.92, 30], [0.93, 0.74, 20], [1.12, 0.9]],
      };
      return { pts: P(K[loop.dataset.loop] || K.radna), turns: [0.16, 0.5, 0.82], width: clamp(w * 0.034, 42, 82) };
    }, { lead: 1.1 }));
  }

  /* ---------- services ---------- */
  const svc = $('[data-svc]', root);
  if (svc) {
    const items = $$('[data-svc-item]', svc), frame = $('[data-svc-frame]', svc), imgs = $$('img', frame);
    const woven = gl && !env.small ? stage.add(new Woven(stage, frame)) : null;
    let cur = -1;
    updates.push((h) => {
      let best = 0, d = 1e9;
      items.forEach((it, i) => { const r = it.getBoundingClientRect(), k = Math.abs(r.top + r.height / 2 - h * 0.5); if (k < d) { d = k; best = i; } });
      if (best === cur) return;
      cur = best; items.forEach((it, i) => it.classList.toggle('on', i === cur)); imgs.forEach((m, i) => m.classList.toggle('on', i === cur));
      woven?.show(cur);
    });
  }

  /* ---------- photos ---------- */
  const photos = new Map();
  if (gl && !env.touch) $$('[data-gl="img"]', root).forEach((el) => photos.set(el, stage.add(new Photo(stage, el, { parallax: +el.dataset.par || 0, sway: !!el.closest('.rl') }))));
  else if (!env.reduced) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const m = $('img', e.target);
      gsap.fromTo(e.target, { clipPath: 'inset(16% 9% 0% 9% round 16px)', y: 50 }, { clipPath: 'inset(0% 0% 0% 0% round 16px)', y: 0, duration: 1.2, ease: 'expo.out', clearProps: 'clipPath,transform' });
      gsap.fromTo(m, { scale: 1.22 }, { scale: 1, duration: 1.5, ease: 'expo.out', clearProps: 'transform' });
    }), { rootMargin: '0px 0px -6% 0px' });
    $$('.ph', root).forEach((e) => io.observe(e)); off.push(() => io.disconnect());
  }
  app.hidePhoto = (el) => { for (const [k, v] of photos) v.hidden = k === el; if (!photos.size) $$('.g-i .ph', root).forEach((k) => { k.style.visibility = k === el ? 'hidden' : ''; }); };

  // gallery columns drift at different speeds
  $$('[data-cols]', root).forEach((g) => {
    if (env.reduced) return;
    const li = [...g.children];
    updates.push((h) => {
      const r = g.getBoundingClientRect(); if (r.bottom < -h || r.top > h * 2) return;
      const n = env.small ? 2 : 3, p = clamp((h - r.top) / (r.height + h)), amp = Math.min(h * 0.34, r.height * 0.12);
      li.forEach((it, i) => { const c = i % n; it.style.transform = `translate3d(0,${(c === 1 ? amp * (1 - p) : c === 2 ? amp * 0.45 * (1 - p) : 0).toFixed(1)}px,0)`; });
    });
  });

  /* ---------- works hold still while the story arrives ---------- */
  /* ---------- story ---------- */
  const story = $('[data-story]', root), why = $('[data-why]', root);
  if (story && gl && fx) {
    const sticky = $('[data-story-stage]', story), intro = $('[data-story-intro]', story), box = $('.story-mark', story);
    const who = $$('[data-who]', story), name = $('[data-story-name]', story), lead = $('.story-l', story), vals = $$('.story-2 li', story);
    let b, V = 0, total = 0;
    const s = { show: true, zoom: 0, twist: 0, warp: 0, word: 0, wordZ: 0, dim: 0, max: 60, box: null, open: 0 };
    const measure = () => {
      intro.style.transform = ''; const q = sticky.getBoundingClientRect(), r = box.getBoundingClientRect();
      b = { left: r.left, top: r.top - q.top, width: r.width, height: r.height };
      s.box = b; s.max = Math.hypot(stage.w, stage.h) * 0.5 / 10.5;
      total = story.offsetHeight - sticky.offsetHeight; V = H();
      intro.style.transformOrigin = `${b.left + (66 / 94.3) * b.height}px ${b.top + (71 / 94.3) * b.height}px`;
    };
    measure(); sizes.push(measure);
    s.done = (k, dx, dy, rot) => {
      if (s.io > 0.01) intro.style.transform = `translate3d(${dx}px,${dy}px,0) rotate(${rot}rad) scale(${Math.min(k, 6)})`;
    };
    stage.world = new Threads(stage, { el: sticky, mark: box, state: () => s });
    const openLen = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--open')) / 100 * innerHeight;
    let ol = openLen(); sizes.push(() => { ol = openLen(); });
    updates.push(() => {
      const y = -story.getBoundingClientRect().top, L = total - ol; // scroll distance before the curtain opens
      const u = clamp(y / L), at = (a, z) => span(u, a, z);
      const e = at(0.015, 0.17); s.zoom = e * e * (3 - 2 * e);
      const io = 1 - smooth(s.zoom, 0.04, 0.34);
      if (io !== s.io) { s.io = io; intro.style.opacity = io; if (io === 1 || io < 0.01) intro.style.transform = ''; }
      s.twist = at(0.34, 0.56); s.warp = at(0.72, 0.93);
      s.open = clamp((y - L) / ol);
      s.show = s.open < 0.02 || y < L; app.story = y > -10 && s.open < 1 ? (u > 0.1 && s.open < 0.45 ? 'dark' : '') : '';
      who.forEach((w, i) => {
        const a = smooth(u, 0.155 + i * 0.035, 0.215 + i * 0.035), z = smooth(u, 0.345, 0.43);
        w.style.opacity = a * (1 - z);
        w.style.transform = `translate3d(${((1 - a) * (i ? 9 : -9) + z * (i ? -14 : 14)).toFixed(2)}vw,${((1 - a) * 10 - at(0.15, 0.45) * 7).toFixed(2)}vh,0)`;
      });
      const na = smooth(u, 0.43, 0.5), nz = smooth(u, 0.585, 0.635);
      s.word = na * (1 - nz); s.wordZ = nz; s.dim = Math.max(smooth(u, 0.6, 0.66) * (1 - smooth(u, 0.74, 0.82)), env.small ? 0.62 * smooth(u, 0.15, 0.2) * (1 - smooth(u, 0.36, 0.42)) : 0);
      name.style.opacity = s.word; [...name.querySelectorAll('p')].forEach((q, i) => { q.style.transform = `translate3d(${((1 - na) * (i ? 5 : -5)).toFixed(2)}vw,${(-nz * 6).toFixed(2)}vh,0)`; });
      lead.style.opacity = smooth(u, 0.63, 0.66) * (1 - smooth(u, 0.965, 0.99));
      vals.forEach((v, i) => {
        const a = 0.64 + i * 0.083, q = span(u, a, a + 0.112);
        const k = Math.exp(mix(-0.75, i === vals.length - 1 ? 1.7 : 1.9, q ** 1.9));
        v.style.opacity = q <= 0 || q >= 1 ? 0 : smooth(q, 0, 0.2) * (1 - smooth(q, 0.72, 0.98));
        v.style.transform = `translateY(-50%) scale(${k.toFixed(3)})`; v.style.wordSpacing = `${(q * q * 0.55).toFixed(3)}em`;
      });
      // the sheet of threads turns into the curtain, then the curtain opens on the next section
      const cover = smooth(u, 0.9, 0.96), live = cover > 0 && s.open < 1 && y < total + V;
      if (why) why.style.opacity = y > L - V * 0.35 || y < -V ? '' : '0'; // waits behind the curtain
      if (live && !app.leaving) fx.draw('curtain', s.open, { uA: cover }); else if (!app.leaving) fx.hide();
    });
    off.push(() => { fx.hide(); app.story = ''; });
  }

  /* ---------- cards ---------- */
  $$('[data-cards]', root).forEach((g) => {
    if (env.reduced) return;
    const cards = [...g.children];
    updates.push((h) => {
      const r = g.getBoundingClientRect(); if (r.top > h * 1.2 || r.bottom < -100) return;
      cards.forEach((c, i) => {
        const y = env.small ? c.offsetTop - g.offsetTop : 0, p = span(h * 1.02 - (r.top + y), i * 0.07 * h, (0.52 + i * 0.07) * h), e = 1 - (1 - p) ** 3;
        c.style.transform = env.small ? `translate3d(0,${(1 - e) * 60}px,0) rotate(${(1 - e) * 3}deg)` : `translate3d(${(1 - e) * (1 - i) * 24}%,${(1 - e) * 46}vh,0) rotate(${(1 - e) * (i - 1) * 13 + (1 - e) * 4}deg)`;
      });
    });
  });
  const draw = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('drawn'); draw.unobserve(e.target); } }), { rootMargin: '0px 0px -14% 0px' });
  $$('[data-draw]', root).forEach((e) => draw.observe(e)); off.push(() => draw.disconnect());

  /* ---------- hover rows: the colour enters from the side the pointer came from ---------- */
  $$('[data-row]', root).forEach((r) => ['pointerenter', 'pointerleave'].forEach((n) => on(r, n, (e) => { const b = r.getBoundingClientRect(); r.style.setProperty('--o', e.clientY < b.top + b.height / 2 ? '0%' : '100%'); })));

  /* ---------- steps: a running stitch ---------- */
  $$('[data-steps]', root).forEach((sec) => {
    const wrap = $('.sp-w', sec), svg = $('svg', wrap), [base, prog] = $$('path', svg), dots = $$('.sp-i>i', wrap), li = $$('.sp-i', wrap);
    let len = 1, marks = [];
    const layout = () => {
      const o = wrap.getBoundingClientRect(), P = dots.map((d) => { const r = d.getBoundingClientRect(); return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top]; });
      let d;
      if (env.small) d = `M${P[0][0]} ${P[0][1]}L${P.at(-1)[0]} ${P.at(-1)[1]}`;
      else {
        // every arc rises over the text of the step it leaves and drops onto the next dot
        const up = o.width * 0.085; d = `M${-60} ${P[0][1] - up * 0.7}C${-20} ${P[0][1] - up * 1.2} ${P[0][0]} ${P[0][1] - up} ${P[0][0]} ${P[0][1]}`;
        for (let i = 1; i <= P.length; i++) { const a = P[i - 1], z = P[i] || [o.width + 70, a[1] - up * 0.4], dx = z[0] - a[0], hi = Math.min(a[1], z[1]) - up; d += `C${a[0] + dx * 0.06} ${hi - up * 0.35} ${z[0] - (P[i] ? dx * 0.04 : dx * 0.4)} ${hi} ${z[0]} ${z[1]}`; }
      }
      svg.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`); base.setAttribute('d', d); prog.setAttribute('d', d);
      len = prog.getTotalLength();
      marks = P.map(([x, y]) => { let best = 0, m = 1e9; for (let i = 0; i <= 200; i++) { const q = prog.getPointAtLength(len * i / 200), k = (q.x - x) ** 2 + (q.y - y) ** 2; if (k < m) { m = k; best = i / 200; } } return best; });
      prog.style.strokeDasharray = `${len}`;
    };
    layout(); sizes.push(layout);
    let cur = env.reduced ? 1 : 0;
    updates.push((h, w, dt) => {
      const r = wrap.getBoundingClientRect(); if (r.top > h || r.bottom < 0) return;
      const t = env.reduced ? 1 : span(h * 0.82 - r.top, 0, r.height * 0.55 + h * 0.3); cur = damp(cur, t, 6, dt);
      prog.style.strokeDashoffset = len * (1 - cur); li.forEach((l, i) => l.classList.toggle('on', cur >= marks[i] - 0.01));
    });
  });

  /* ---------- curtain rail: vertical scroll moves the photos sideways ---------- */
  $$('[data-rail]', root).forEach((sec) => {
    const track = $('.rl-g', sec), view = $('.rl-v', sec);
    const pinned = () => gl && !env.touch && !env.small;
    let far = 0;
    const layout = () => {
      const p = pinned(); sec.classList.toggle('pinned', p); track.style.transform = '';
      far = p ? track.scrollWidth - document.documentElement.clientWidth : 0; sec.style.height = p ? `${far + H()}px` : '';
    };
    layout(); sizes.push(layout);
    updates.push(() => {
      if (!far) return;
      const y = clamp(-sec.getBoundingClientRect().top, 0, far); track.style.transform = `translate3d(${-y}px,0,0)`;
    });
    on(view, 'focusin', (e) => { // keyboard users: bring the focused photo into view
      if (!far || !e.target.matches(':focus-visible')) return;
      view.scrollLeft = 0; const r = e.target.getBoundingClientRect();
      if (r.left < 0 || r.right > innerWidth) app.scrollTo(scrollY + r.left + r.width / 2 - innerWidth / 2);
    });
  });

  /* ---------- closing section: the ribbon returns ---------- */
  const cta = $('.cta', root);
  if (cta && gl) {
    stage.add(new Ribbon(stage, cta, (s) => {
      const o = cta.getBoundingClientRect(), t = $('.cta-t', cta).getBoundingClientRect(), w = s.w, y = (v) => v - o.top, m = env.small;
      const pts = m
        ? [[1.2 * w, y(t.top) - 0.3 * w, 0], [0.8 * w, y(t.top) - 0.17 * w, 20], [0.3 * w, y(t.top) - 0.15 * w, 0], [-0.07 * w, y(t.top) - 0.02 * w, -40], [-0.08 * w, y(t.bottom) - 0.05 * w, -40], [0.25 * w, y(t.bottom) + 0.09 * w, 0], [0.7 * w, y(t.bottom) + 0.06 * w, 20], [1.3 * w, y(t.bottom) + 0.12 * w, 0]]
        : [[1.12 * w, y(t.top) - 0.06 * w, 0], [0.96 * w, y(t.top) - 0.015 * w, 20], [0.905 * w, y(t.top) + 0.07 * w, 0], [0.82 * w, y(t.top) + 0.15 * w, 20], [0.68 * w, y(t.top) + 0.158 * w, 0], [0.585 * w, y(t.top) + 0.19 * w, -30], [0.6 * w, y(t.top) + 0.25 * w, 0], [0.74 * w, y(t.top) + 0.258 * w, 30], [0.9 * w, y(t.top) + 0.222 * w, 20], [1.12 * w, y(t.top) + 0.27 * w, 0]];
      return { pts, turns: m ? [0.3, 0.7] : [0.2, 0.52, 0.84], width: m ? 44 : clamp(w * 0.036, 44, 86) };
    }, { lead: 0.86 }));
  }

  /* ---------- map ---------- */
  const mapBtn = $('[data-map]', root);
  if (mapBtn) on(mapBtn, 'click', () => {
    const slot = $('[data-map-slot]', root), f = document.createElement('iframe');
    f.src = mapBtn.dataset.map; f.title = 'Karta: KRAMAH tekstil, Ožujska 6, Zagreb'; f.loading = 'lazy'; f.allowFullscreen = true;
    slot.append(f); slot.hidden = false; mapBtn.remove(); app.refresh();
  });

  /* ---------- keep scrolling to the next page ---------- */
  const next = $('[data-next]', root);
  if (next) {
    const bar = $('.next-bar', next), link = $('.next-a', next), moving = [...link.children];
    let pull = 0, shown = 0, ty = null;
    const end = () => scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    const add = (d) => { if (app.leaving || app.locked) return; if (end() && d > 0) pull += d; else if (d < 0) pull = Math.max(0, pull + d * 2); };
    on(window, 'wheel', (e) => add(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -160, 160)), { passive: true });
    on(window, 'touchstart', (e) => { ty = e.touches[0].clientY; }, { passive: true });
    on(window, 'touchmove', (e) => { const y = e.touches[0].clientY; if (ty !== null) add((ty - y) * 3.2); ty = y; }, { passive: true });
    updates.push((h, w, dt) => {
      const r = next.getBoundingClientRect(); if (r.top > h) return;
      if (!env.reduced) moving.forEach((m, i) => { m.style.transform = `translate3d(0,${(clamp(r.top / h) * (22 + i * 5)).toFixed(1)}vh,0)`; });
      if (!end()) pull = 0; else pull = Math.max(0, pull - dt * 260);
      shown = damp(shown, clamp(pull / 1100), 8, dt); bar.style.setProperty('--p', shown.toFixed(3));
      if (pull > 1100 && !app.leaving) { pull = 0; link.click(); }
    });
  }

  return {
    update(dt) { const h = H(), w = document.documentElement.clientWidth; for (const u of updates) u(h, w, dt); },
    resize() { for (const s of sizes) s(); },
    play(delay = 0) {
      text.play(delay);
      if (cloth && !env.reduced) gsap.fromTo(cloth.u.uSew, { value: 0 }, { value: 1.1, duration: 2.8, ease: 'power2.inOut', delay: delay + 0.25 });
      const t = $('.hero-t', root);
      if (t && !env.reduced) gsap.fromTo($$('.l', t), { yPercent: 60, opacity: 0, rotation: 4, transformOrigin: '0% 100%' }, { yPercent: 0, opacity: 1, rotation: 0, duration: 1.3, ease: 'expo.out', stagger: 0.12, delay: delay + 0.1 });
    },
    destroy() { off.forEach((f) => f()); stage?.clearItems(); fx?.hide(); gsap.killTweensOf('*'); },
  };
}
