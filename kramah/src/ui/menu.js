import gsap from 'gsap';
import { $, $$, env } from '../env.js';

export function menu(app) {
  const root = $('#menu'), btn = $('#menu-btn'), panels = $$('.menu-nav,.menu-card', root), links = $$('.menu-nav li', root);
  let open = false, tl;
  const set = (v, focus = true) => {
    if (v === open) return;
    open = v; btn.setAttribute('aria-expanded', v);
    app.lock(v);
    tl?.kill();
    const d = env.reduced ? 0.01 : 1;
    tl = gsap.timeline({ onComplete: () => { if (!v) root.hidden = true; } });
    if (v) {
      root.hidden = false;
      tl.fromTo('.menu-bg', { opacity: 0 }, { opacity: 1, duration: 0.5 * d }, 0)
        .fromTo(panels, { yPercent: -18, y: -30, rotation: 5, opacity: 0, transformOrigin: '100% 0%' }, { yPercent: 0, y: 0, rotation: 0, opacity: 1, duration: 0.85 * d, ease: 'expo.out', stagger: 0.07 }, 0.02)
        .fromTo(links, { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 * d, ease: 'expo.out', stagger: 0.045 }, 0.12);
      if (focus) $('a', root).focus({ preventScroll: true });
    } else {
      tl.to('.menu-bg', { opacity: 0, duration: 0.35 * d }, 0)
        .to(panels, { y: -40, rotation: 3, opacity: 0, duration: 0.35 * d, ease: 'power2.in', stagger: { each: 0.04, from: 'end' } }, 0);
      if (focus) btn.focus({ preventScroll: true });
    }
  };
  btn.addEventListener('click', () => set(!open));
  $('[data-close]', root).addEventListener('click', () => set(false));
  addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') set(false);
    if (e.key === 'Tab') { // keep focus between the button and the panel
      const f = [btn, ...$$('a', root)], i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  return { close: () => set(false, false), current(key) { $$('.menu-nav a', root).forEach((l) => (l.dataset.key === key ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'))); } };
}
