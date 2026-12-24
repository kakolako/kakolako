const media = (q) => window.matchMedia(q).matches;
const params = new URLSearchParams(location.search);

export const env = {
  reduced: media('(prefers-reduced-motion: reduce)'),
  touch: media('(hover: none), (pointer: coarse)'),
  // ?nogl and ?dpr=2 are for testing
  nogl: params.has('nogl'),
  dpr: +params.get('dpr') || 0,
  base: document.body.dataset.base,
  get small() { return innerWidth < 900; },
};
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const span = (x, a, b) => clamp((x - a) / (b - a));
export const smooth = (x, a = 0, b = 1) => { const t = span(x, a, b); return t * t * (3 - 2 * t); };
/** Frame-rate independent smoothing towards a target. */
export const damp = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-k * dt));
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
