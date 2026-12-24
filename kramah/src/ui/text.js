import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { env, $$, span } from '../env.js';

gsap.registerPlugin(SplitText);

/** Headings and paragraphs rise line by line when they come into view. Returns a disposer. */
export function reveals(root) {
  const items = $$('[data-rise]', root);
  if (env.reduced) { items.forEach((e) => e.classList.add('seen')); return () => {}; }
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); rise(e.target); }
  }, { rootMargin: '0px 0px -9% 0px' });
  items.forEach((e) => io.observe(e));
  return () => io.disconnect();
}

export function rise(el, delay = 0) {
  if (el.classList.contains('seen')) return;
  el.classList.add('seen');
  const kind = el.dataset.rise;
  if (kind === 'block') { gsap.from(el.children, { y: 44, autoAlpha: 0, duration: 1.15, ease: 'expo.out', stagger: 0.1, delay, clearProps: 'all' }); return; }
  const chars = kind === 'chars';
  const s = SplitText.create(el, { type: chars ? 'lines,words,chars' : 'lines,words', mask: 'lines', linesClass: 'ln', aria: 'auto' });
  gsap.from(chars ? s.chars : s.words, {
    yPercent: 130, rotation: chars ? 9 : 5, transformOrigin: '0% 100%', duration: 1.15, ease: 'expo.out', delay,
    stagger: chars ? 0.022 : { amount: Math.min(0.45, 0.028 * s.words.length) }, onComplete: () => s.revert(),
  });
}

/** Statements that fill in word by word while they are read. */
export function fills(root) {
  const items = $$('[data-words]', root).map((el) => {
    el.classList.add('seen');
    if (env.reduced) return null;
    const s = SplitText.create(el, { type: 'words', aria: 'none' });
    gsap.set(s.words, { opacity: 0.16 });
    return { el, words: s.words, last: -1 };
  }).filter(Boolean);
  return (h) => {
    for (const it of items) {
      const r = it.el.getBoundingClientRect();
      if (r.top > h || r.bottom < 0) continue;
      const p = span(h * 0.86 - r.top, 0, r.height + h * 0.3) * (it.words.length + 3);
      if (Math.abs(p - it.last) < 0.01) continue;
      it.last = p;
      it.words.forEach((w, i) => { w.style.opacity = 0.16 + 0.84 * Math.min(1, Math.max(0, (p - i) / 3)); });
    }
  };
}

/** Big title lines that slide against each other with the scroll. */
export function slides(root) {
  const items = $$('[data-slide]', root).map((el) => ({ el, lines: $$('.l', el), first: el.closest('.ph0') !== null }));
  if (!env.reduced) {
    for (const it of items) {
      gsap.set(it.lines, { overflow: 'visible' });
      it.el.setAttribute('aria-label', it.lines.map((l) => l.textContent.trim()).join(' '));
      it.lines.forEach((l) => l.setAttribute('aria-hidden', 'true'));
      it.split = it.lines.map((l) => SplitText.create(l, { type: 'words,chars', aria: 'none' }));
      it.chars = it.split.flatMap((s) => s.chars);
      gsap.set(it.chars, { yPercent: 118, rotation: 10, transformOrigin: '0% 100%', opacity: 0 });
      it.play = (delay = 0) => {
        if (it.done) return; it.done = true;
        gsap.to(it.chars, { yPercent: 0, rotation: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.018, delay });
      };
    }
  }
  return {
    play: (d) => items.forEach((i) => i.first && i.play?.(d)),
    update(h, w) {
      if (env.reduced) return;
      for (const it of items) {
        const r = it.el.getBoundingClientRect();
        if (r.top < h * 0.9 && !it.first) it.play();
        if (r.bottom < -50 || r.top > h) continue;
        const p = it.first ? Math.max(0, scrollY / h) : span(h - r.top, h * 0.2, h * 1.15);
        it.lines.forEach((l, i) => {
          const far = it.first ? w * 0.16 * p * (i % 2 ? -1 : 1) * (env.small ? 0.4 : 1) : i === 0 ? Math.min(w * 0.17, Math.max(0, w * 0.9 - (l._w ??= textWidth(l)))) * p : 0;
          l.style.transform = `translate3d(${far.toFixed(1)}px,0,0)`;
        });
      }
    },
    resize() { for (const it of items) it.lines.forEach((l) => { l._w = undefined; }); },
  };
}
function textWidth(l) { const r = document.createRange(); r.selectNodeContents(l); return r.getBoundingClientRect().width; }
