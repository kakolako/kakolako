// Local fonts (the render browser has no network): Inter for captions and signs, Caveat for handwriting, JetBrains Mono for screens.
import { staticFile, delayRender, continueRender } from 'remotion';
const LIST: [string, string, string][] = [
  ['Inter', 'inter-latin-700-normal.woff2', '700'], ['Inter', 'inter-latin-900-normal.woff2', '900'],
  ['Caveat', 'caveat-latin-700-normal.woff2', '700'],
  ['Mono', 'jetbrains-mono-latin-500-normal.woff2', '500'], ['Mono', 'jetbrains-mono-latin-800-normal.woff2', '800'],
];
let started = false;
export const loadFonts = () => {
  if (started) return; started = true;
  const h = delayRender('local fonts');
  Promise.all(LIST.map(([fam, file, w]) => new FontFace(fam, `url(${staticFile('fonts/' + file)})`, { weight: w }).load().then((f) => { document.fonts.add(f); })))
    .then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
};
