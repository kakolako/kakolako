import gsap from 'gsap';
import { $, env, mix } from '../env.js';

const data = JSON.parse($('#data').textContent).sets;
const arrow = (d) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;

/** Photo viewer: the photo grows out of its place in the gallery and returns to it. */
export function lightbox(app) {
  const el = document.createElement('div');
  el.className = 'lb'; el.hidden = true;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Fotografija');
  el.innerHTML = `<div class="lb-bg"></div><figure class="lb-f"></figure><p class="lb-n" aria-live="polite"></p><p class="lb-c"></p>
<button class="lb-b lb-x" type="button" aria-label="Zatvori">${arrow('M3 3l10 10M13 3 3 13')}</button>
<button class="lb-b lb-p" type="button" aria-label="Prethodna fotografija">${arrow('M14 8H3M7.500 3.500 3 8l4.500 4.500')}</button>
<button class="lb-b lb-q" type="button" aria-label="Sljedeća fotografija">${arrow('M2 8h11M8.500 3.500 13 8l-4.500 4.500')}</button>`;
  document.body.append(el);
  const fig = $('.lb-f', el), bg = $('.lb-bg', el), cap = $('.lb-c', el), num = $('.lb-n', el);
  let set, i, img, busy = false, opener;
  const speed = env.reduced ? 0.01 : 1;

  const target = (p) => {
    const m = innerWidth < 900 ? [16, 92, 16, 116] : [innerWidth * 0.05, 40, innerWidth * 0.05, 40];
    const w = innerWidth - m[0] - m[2], h = innerHeight - m[1] - m[3], k = Math.min(w / p.w, h / p.h);
    return { width: p.w * k, height: p.h * k, left: m[0] + (w - p.w * k) / 2, top: m[1] + (h - p.h * k) / 2 };
  };
  const thumb = () => $(`[data-shot="${set}:${i}"] .ph`);
  const make = (p) => {
    const m = new Image(); m.alt = p.a; m.width = p.w; m.height = p.h;
    m.src = `${env.base}img/${p.n}-s.webp`;
    const big = new Image(); big.src = `${env.base}img/${p.n}.webp`; big.decode().then(() => { m.src = big.src; }).catch(() => {});
    return m;
  };
  const text = () => {
    const p = data[set][i];
    num.textContent = `${i + 1} / ${data[set].length}`; cap.textContent = p.c || '';
    for (const d of [1, -1]) new Image().src = `${env.base}img/${data[set][(i + d + data[set].length) % data[set].length].n}.webp`;
  };
  const visible = (r) => r && r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;

  const open = (s, n, from) => {
    if (busy) return;
    set = s; i = n; opener = from; busy = true; app.lock(true);
    const p = data[s][n], r = thumb().getBoundingClientRect();
    img = make(p); fig.replaceChildren(img); el.hidden = false; text();
    app.hidePhoto?.(thumb(), true);
    gsap.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: 0.6 * speed });
    gsap.fromTo([cap, num, ...el.querySelectorAll('.lb-b')], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 * speed, delay: 0.3 * speed, stagger: 0.03 });
    gsap.fromTo(img, { left: r.left, top: r.top, width: r.width, height: r.height }, { ...target(p), duration: 0.95 * speed, ease: 'expo.inOut', onComplete: () => { busy = false; } });
    $('.lb-x', el).focus({ preventScroll: true });
  };
  const close = () => {
    if (busy || el.hidden) return;
    busy = true;
    const t = thumb(), r = t?.getBoundingClientRect(), back = visible(r);
    const end = () => { el.hidden = true; fig.replaceChildren(); busy = false; app.hidePhoto?.(null); app.lock(false); opener?.focus({ preventScroll: true }); };
    if (back) app.hidePhoto?.(t, true);
    gsap.to(bg, { opacity: 0, duration: 0.6 * speed, delay: 0.1 * speed });
    gsap.to([cap, num, ...el.querySelectorAll('.lb-b')], { opacity: 0, duration: 0.25 * speed });
    gsap.to(img, back ? { left: r.left, top: r.top, width: r.width, height: r.height, duration: 0.8 * speed, ease: 'expo.inOut', onComplete: end } : { y: 60, opacity: 0, duration: 0.45 * speed, ease: 'power2.in', onComplete: end });
  };
  const go = (d) => {
    if (busy) return;
    busy = true;
    i = (i + d + data[set].length) % data[set].length;
    const old = img, p = data[set][i];
    img = make(p); gsap.set(img, target(p)); fig.append(img); text();
    app.hidePhoto?.(thumb(), true);
    gsap.to(old, { x: -d * innerWidth * 0.5, rotation: -d * 5, opacity: 0, duration: 0.7 * speed, ease: 'expo.inOut', onComplete: () => old.remove() });
    gsap.fromTo(img, { x: d * innerWidth * 0.5, rotation: d * 5, opacity: 0 }, { x: 0, rotation: 0, opacity: 1, duration: 0.7 * speed, ease: 'expo.inOut', onComplete: () => { busy = false; } });
  };

  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-shot]');
    if (b) { const [s, n] = b.dataset.shot.split(':'); open(s, +n, b); }
  });
  $('.lb-x', el).addEventListener('click', close); bg.addEventListener('click', close);
  $('.lb-p', el).addEventListener('click', () => go(-1)); $('.lb-q', el).addEventListener('click', () => go(1));
  addEventListener('keydown', (e) => {
    if (el.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'Tab') { const f = [...el.querySelectorAll('button')], k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  });
  let sx = null;
  el.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  el.addEventListener('pointerup', (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 50) go(e.clientX < sx ? 1 : -1); sx = null; });
  addEventListener('resize', () => { if (!el.hidden && img) gsap.set(img, target(data[set][i])); });
  return { close, get open() { return !el.hidden; }, mix };
}
