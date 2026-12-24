import gsap from 'gsap';
import Lenis from 'lenis';
import { env, $, $$, clamp, damp } from './env.js';
import { Stage, forgetTextures } from './gl/stage.js';
import { FX } from './gl/fx.js';
import { mount } from './page.js';
import { menu } from './ui/menu.js';
import { lightbox } from './ui/lightbox.js';

const html = document.documentElement, view = $('#view');
const late = !html.classList.contains('js'); // the plain page was already shown while the script was loading
const app = { story: '', leaving: false, locked: false };

if (!env.nogl && !late) {
  try { app.stage = new Stage($('#gl')); app.fx = new FX($('#fx')); } catch (e) { console.info('WebGL nije dostupan, prikazuje se jednostavnija verzija.', e?.message); app.stage = app.fx = null; }
}
if (app.stage && !env.reduced) html.classList.add('fx');
if (!app.stage) html.classList.add('no-gl');

/* ---------- scrolling ---------- */
const lenis = env.reduced ? null : new Lenis({ lerp: 0.105, wheelMultiplier: 1, touchMultiplier: 1.4, autoRaf: false });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
app.lock = (v) => { app.locked = v; if (v) lenis?.stop(); else lenis?.start(); if (!lenis) html.style.overflow = v ? 'clip' : ''; };
app.scrollTo = (t, now) => { if (lenis) lenis.scrollTo(t, { immediate: now, force: true, duration: 1.5 }); else window.scrollTo(0, typeof t === 'number' ? t : t.getBoundingClientRect().top + scrollY); };

/* ---------- colours that depend on where the page is ---------- */
const COL = { paper: '#f4f3f2', mint: '#b4ddc0' };
let bg = '';
app.bg = (c) => { if (c !== bg) { bg = c; html.style.setProperty('--bg', COL[c]); html.classList.toggle('on-mint', c === 'mint'); } };
function tone() {
  const y = 40; let dark = app.story === 'dark';
  for (const e of $$('[data-tone="dark"]', view)) { const r = e.getBoundingClientRect(); if (r.top < y && r.bottom > y) dark = true; }
  html.classList.toggle('on-dark', dark);
}

/* ---------- pages ---------- */
let page;
const ui = { menu: menu(app), box: lightbox(app) };
const slugNow = () => location.hash.slice(1) || 'o-nama';

async function fetchPage(url) {
  if (__PREVIEW__) {
    const t = $(`#p-${CSS.escape(url)}`);
    return t && { html: t.innerHTML, key: t.dataset.key, title: t.dataset.title };
  }
  const r = await fetch(url, { headers: { accept: 'text/html' } });
  if (!r.ok && r.status !== 404) throw new Error(r.status);
  const d = new DOMParser().parseFromString(await r.text(), 'text/html');
  return { html: $('#view', d).innerHTML, key: d.body.dataset.page, title: d.title, desc: $('meta[name=description]', d)?.content, canon: $('link[rel=canonical]', d)?.href };
}

const strands = () => Math.round(clamp(innerWidth / 104, 6, 19));
const weave = (from, to, dur, ease) => new Promise((done) => {
  if (!app.fx || env.reduced) { gsap.fromTo(view, { opacity: from ? 0 : 1 }, { opacity: from ? 1 : 0, duration: 0.25, clearProps: from ? 'opacity' : '', onComplete: done }); return; }
  const o = { p: from }; app.fx.c.classList.add('top-most');
  gsap.to(o, { p: to, duration: dur, ease, onUpdate: () => app.fx.draw('weave', o.p, { uN: strands() }), onComplete: done });
});

// where the visitor was on every page of this visit, so Back returns to the same place
const places = new Map();
let entry = history.state?.k || 0, newest = entry;
history.replaceState({ ...history.state, k: entry }, '');
const newEntry = (url) => { places.set(entry, scrollY); entry = ++newest; history.pushState({ k: entry }, '', url); };

async function go(url, { push = true, top = 0 } = {}) {
  if (app.leaving) return;
  app.leaving = true; ui.menu.close(); app.lock(true);
  try {
    const [p] = await Promise.all([fetchPage(url), weave(0, 1, 1.05, 'power1.inOut')]);
    if (!p) throw new Error('nema stranice');
    if (!__PREVIEW__ && push) newEntry(url);
    page.destroy(); forgetTextures();
    view.innerHTML = p.html; document.body.dataset.page = p.key; document.title = p.title;
    if (!__PREVIEW__) {
      if (p.desc) $('meta[name=description]').content = p.desc;
      if (p.canon) { const c = $('link[rel=canonical]'); if (c) c.href = p.canon; }
    }
    ui.menu.current(p.key);
    window.scrollTo(0, top); lenis?.resize(); lenis?.scrollTo(top, { immediate: true, force: true });
    page = mount(view, app); lenis?.resize(); page.resize(); page.update(0.016); tone();
    await new Promise((r) => setTimeout(r, 120));
    app.lock(false);
    page.play(0.45);
    await weave(1, 2, 1.05, 'power1.inOut');
    $('#main')?.focus({ preventScroll: true });
  } catch (e) {
    if (!__PREVIEW__) { location.href = url; return; }
    app.lock(false);
  }
  app.leaving = false; app.fx?.hide();
}

document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  const to = a.dataset.to && $(a.dataset.to, view);
  if (to) { e.preventDefault(); ui.menu.close(); app.scrollTo(to); return; }
  if (a.target === '_blank' || a.hasAttribute('download')) return;
  if (__PREVIEW__) {
    const h = a.getAttribute('href'); if (!h?.startsWith('#') || h === '#main') return;
    e.preventDefault(); const s = h.slice(1);
    if (s === slugNow() && document.body.dataset.page) { ui.menu.close(); app.scrollTo(0); return; }
    if (app.leaving) return;
    newEntry(h); go(s);
    return;
  }
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || !u.pathname.startsWith(env.base) || /\.\w+$/.test(u.pathname)) return;
  if (u.pathname === location.pathname) { if (u.hash) return; e.preventDefault(); ui.menu.close(); app.scrollTo(0); return; }
  e.preventDefault(); go(u.href);
});
addEventListener('popstate', (e) => {
  places.set(entry, scrollY); entry = e.state?.k ?? 0;
  const top = places.get(entry) || 0;
  if (__PREVIEW__) go(slugNow(), { top }); else if (location.hash.length < 2) go(location.href, { push: false, top });
});
if (__PREVIEW__) addEventListener('hashchange', () => { const t = $(`#p-${CSS.escape(slugNow())}`); if (t && t.dataset.key !== document.body.dataset.page) go(slugNow()); });

/* ---------- frame ---------- */
let last = 0, lastY = scrollY, vel = 0;
function frame(time) {
  const now = time * 1000, dt = clamp((now - last) / 1000, 0.001, 0.05); last = now;
  lenis?.raf(now);
  const y = scrollY; vel = damp(vel, clamp((y - lastY) / (dt * innerHeight * 3.2), -1, 1), 10, dt); lastY = y;
  if (app.stage) app.stage.vel = env.reduced ? 0 : vel;
  if (app.fx) app.fx.t += dt;
  // going down the header keeps only the mark, going up the full logo returns
  if (y < 120 || vel < -0.02) html.classList.remove('compact'); else if (vel > 0.02) html.classList.add('compact');
  page?.update(dt); tone();
  app.stage?.render(dt);
}

let rw = innerWidth, rh = innerHeight, timer;
app.refresh = () => { lenis?.resize(); app.stage?.resize(); app.fx?.resize(); page?.resize(); };
addEventListener('resize', () => {
  // phone toolbars change only the height: ignore that
  if (env.touch && innerWidth === rw && Math.abs(innerHeight - rh) < 160) return;
  rw = innerWidth; rh = innerHeight; clearTimeout(timer); timer = setTimeout(app.refresh, 120);
});
addEventListener('pointermove', (e) => { if (app.stage && e.pointerType !== 'touch') { app.stage.mouse.x = e.clientX; app.stage.mouse.y = e.clientY; } }, { passive: true });
addEventListener('pointerdown', (e) => { if (app.stage) { app.stage.mouse.x = e.clientX; app.stage.mouse.y = e.clientY; } }, { passive: true });
addEventListener('pointerup', (e) => { if (app.stage && e.pointerType === 'touch') { app.stage.mouse.x = app.stage.mouse.y = -1e4; } }, { passive: true });

/* ---------- start ---------- */
async function start() {
  const bar = $('#loader'), num = $('#loader-n'), o = { p: 0 };
  const show = () => { num.textContent = Math.round(o.p * 100); bar.style.setProperty('--p', o.p); };
  if (__PREVIEW__ && slugNow() !== 'o-nama' && $(`#p-${CSS.escape(slugNow())}`)) {
    const p = await fetchPage(slugNow()); view.innerHTML = p.html; document.body.dataset.page = p.key; ui.menu.current(p.key);
  }
  const wait = [document.fonts.ready, ...$$('img[fetchpriority]', view).slice(0, 5).map((i) => i.decode().catch(() => {}))];
  let n = 0; wait.forEach((w) => w.then(() => { n++; }));
  const quick = env.reduced || !app.fx || late;
  if (!quick) gsap.to(o, { p: 0.86, duration: 1.1, ease: 'power2.inOut', onUpdate: show });
  await Promise.race([Promise.all(wait), new Promise((r) => setTimeout(r, 4000))]);
  page = mount(view, app); page.resize(); app.bg('paper'); page.update(0.016);
  gsap.ticker.lagSmoothing(0); gsap.ticker.add(frame);
  clearTimeout(window.__safe);
  if (quick) { bar.classList.add('off'); page.play(); return; }
  await new Promise((r) => gsap.to(o, { p: 1, duration: 0.55, delay: 0.75, ease: 'power2.inOut', onUpdate: show, onComplete: r }));
  await new Promise((r) => { gsap.timeline({ onComplete: r }).to('.loader-m', { scale: 1.18, opacity: 0, duration: 0.4, ease: 'power2.in' }).to(num, { yPercent: 40, opacity: 0, duration: 0.35, ease: 'power2.in' }, 0); });
  app.fx.c.classList.add('top-most'); app.fx.draw('weave', 1, { uN: strands() });
  gsap.to(bar, { opacity: 0, duration: 0.3, onComplete: () => bar.classList.add('off') });
  page.play(0.5);
  app.leaving = true; await weave(1, 2, 1.15, 'power1.inOut'); app.leaving = false; app.fx.hide();
}
start();
if (env.dpr) window.__app = app;
