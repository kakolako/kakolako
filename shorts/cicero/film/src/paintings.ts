// The paintings, painted on canvases in the channel's flat style (simple shapes, soft light, a dark old-master ground). Not copies:
// each one only suggests its subject so the eye knows which is which.
//   pearl     the girl with the pearl earring (blue and yellow headscarf, a white pearl, a dark ground)
//   adult     the "Vermeer" found among Goering's loot: a Bible scene, two figures and a kneeling woman
//   emmaus    the prized supper scene: three figures at a white table, bread and a jug, a window glow
//   doctors   the one he paints under guard: a boy among bearded elders (p = how far it is painted, 0..1)
//   own       his own work that the critics sneered at: a sweet little deer in a wood
//   old       a dark 17th-century landscape he scrapes off (p = how much is scraped, 0..1)
//   small1-4  little genre scenes (a letter reader, a milkmaid, a street, a lace maker)
import * as THREE from 'three';
import { ct } from './tex2';

type G = CanvasRenderingContext2D;
const L = '#1A120C';
const ground = (g: G, w: number, h: number, a: string, b: string) => {
  const gr = g.createRadialGradient(w * 0.45, h * 0.4, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
  gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, w, h);
};
const varnish = (g: G, w: number, h: number, r: () => number, crack = 0.12) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,220,150,0.10)'); gr.addColorStop(1, 'rgba(60,30,0,0.18)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = `rgba(30,18,8,${crack})`; g.lineWidth = 1;
  for (let i = 0; i < 90; i++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 30; y += (r() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); }
};
const head = (g: G, x: number, y: number, r: number, skin = '#F0D8B8', hair?: string, beard?: string) => {
  if (hair) { g.fillStyle = hair; g.beginPath(); g.ellipse(x, y - r * 0.15, r * 1.08, r * 1.1, 0, 0, 7); g.fill(); }
  g.fillStyle = skin; g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, r * 0.86, r, 0, 0, 7); g.fill(); g.stroke();
  if (beard) { g.fillStyle = beard; g.beginPath(); g.ellipse(x, y + r * 0.7, r * 0.7, r * 0.6, 0, 0, Math.PI); g.fill(); }
  g.fillStyle = L; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.05, r * 0.08, 0, 7); g.arc(x + r * 0.3, y - r * 0.05, r * 0.08, 0, 7); g.fill();
};
const robe = (g: G, x: number, y: number, w: number, h: number, col: string) => {
  g.fillStyle = col; g.strokeStyle = L; g.lineWidth = 3; g.beginPath();
  g.moveTo(x - w * 0.3, y); g.quadraticCurveTo(x - w * 0.6, y + h * 0.5, x - w * 0.5, y + h); g.lineTo(x + w * 0.5, y + h); g.quadraticCurveTo(x + w * 0.6, y + h * 0.5, x + w * 0.3, y); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.moveTo(x + w * 0.05, y + 10); g.quadraticCurveTo(x + w * 0.4, y + h * 0.5, x + w * 0.35, y + h); g.lineTo(x + w * 0.5, y + h); g.quadraticCurveTo(x + w * 0.6, y + h * 0.5, x + w * 0.3, y); g.closePath(); g.fill();
};

const draw: Record<string, (g: G, w: number, h: number, r: () => number, p: number) => void> = {
  pearl: (g, w, h, r) => {
    ground(g, w, h, '#2A2A24', '#0A0A08');
    // shoulder and jacket
    g.fillStyle = '#B8963A'; g.strokeStyle = L; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.15, h); g.quadraticCurveTo(w * 0.25, h * 0.68, w * 0.55, h * 0.7); g.quadraticCurveTo(w * 0.85, h * 0.75, w * 0.9, h); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#F4F0E8'; g.beginPath(); g.moveTo(w * 0.42, h * 0.7); g.quadraticCurveTo(w * 0.5, h * 0.78, w * 0.62, h * 0.71); g.lineTo(w * 0.6, h * 0.76); g.quadraticCurveTo(w * 0.5, h * 0.82, w * 0.44, h * 0.76); g.closePath(); g.fill();
    // face, turned three-quarters
    g.fillStyle = '#F2DCC0'; g.beginPath(); g.ellipse(w * 0.5, h * 0.5, w * 0.2, h * 0.19, 0.1, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(120,80,50,0.25)'; g.beginPath(); g.ellipse(w * 0.38, h * 0.52, w * 0.07, h * 0.15, 0.1, 0, 7); g.fill();
    // headscarf: blue band and yellow cloth falling behind
    g.fillStyle = '#E8C060'; g.beginPath(); g.moveTo(w * 0.58, h * 0.32); g.quadraticCurveTo(w * 0.86, h * 0.34, w * 0.8, h * 0.62); g.quadraticCurveTo(w * 0.72, h * 0.52, w * 0.62, h * 0.48); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#2E56A8'; g.beginPath(); g.ellipse(w * 0.52, h * 0.34, w * 0.22, h * 0.09, -0.15, Math.PI, 0); g.lineTo(w * 0.72, h * 0.38); g.quadraticCurveTo(w * 0.5, h * 0.42, w * 0.3, h * 0.38); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#5A86D8'; g.beginPath(); g.ellipse(w * 0.48, h * 0.3, w * 0.12, h * 0.04, -0.15, 0, 7); g.fill();
    // eyes looking at us, parted lips
    g.fillStyle = L; g.beginPath(); g.arc(w * 0.44, h * 0.48, 6, 0, 7); g.arc(w * 0.56, h * 0.47, 6, 0, 7); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(w * 0.445, h * 0.477, 2, 0, 7); g.arc(w * 0.565, h * 0.467, 2, 0, 7); g.fill();
    g.fillStyle = '#C0504A'; g.beginPath(); g.ellipse(w * 0.5, h * 0.6, 14, 6, 0, 0, 7); g.fill();
    // the pearl
    const px = w * 0.4, py = h * 0.62; const pg = g.createRadialGradient(px - 4, py - 5, 1, px, py, 14); pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.5, '#D8D8D0'); pg.addColorStop(1, '#6A6A64');
    g.fillStyle = pg; g.beginPath(); g.ellipse(px, py, 12, 14, 0, 0, 7); g.fill();
  },
  adult: (g, w, h) => {
    ground(g, w, h, '#4A3A28', '#140E08');
    robe(g, w * 0.32, h * 0.38, w * 0.3, h * 0.62, '#8A2A24'); head(g, w * 0.32, h * 0.3, 34, '#E8CCA8', '#5A3A20', '#5A3A20');
    robe(g, w * 0.72, h * 0.36, w * 0.28, h * 0.64, '#3A4A6A'); head(g, w * 0.72, h * 0.28, 32, '#D8B894', '#3A2A18', '#6A5A48');
    // the kneeling woman, head bowed
    g.fillStyle = '#E8DCC0'; g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.ellipse(w * 0.52, h * 0.8, w * 0.16, h * 0.14, 0, 0, 7); g.fill(); g.stroke();
    head(g, w * 0.5, h * 0.62, 26, '#F0D8B8', '#7A5030');
    g.fillStyle = 'rgba(255,230,170,0.25)'; g.beginPath(); g.ellipse(w * 0.5, h * 0.55, w * 0.25, h * 0.2, 0, 0, 7); g.fill();
  },
  emmaus: (g, w, h) => {
    ground(g, w, h, '#4A3A2A', '#120C08');
    // a window glow behind the middle figure
    const wg = g.createRadialGradient(w * 0.5, h * 0.3, 10, w * 0.5, h * 0.3, w * 0.3); wg.addColorStop(0, 'rgba(255,230,170,0.55)'); wg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = wg; g.fillRect(0, 0, w, h);
    robe(g, w * 0.5, h * 0.4, w * 0.3, h * 0.35, '#2E4A7A'); head(g, w * 0.5, h * 0.32, 34, '#F0D8B8', '#6A4426', '#6A4426');
    robe(g, w * 0.2, h * 0.44, w * 0.26, h * 0.32, '#7A5A2A'); head(g, w * 0.2, h * 0.37, 30, '#D8B894', '#3A2A1A', '#4A3A28');
    robe(g, w * 0.82, h * 0.44, w * 0.26, h * 0.32, '#6A2A24'); head(g, w * 0.82, h * 0.37, 30, '#E0C4A0', '#2A1E14');
    // the white table, bread, a jug, a glass
    g.fillStyle = '#F2EEE2'; g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.moveTo(0, h * 0.66); g.lineTo(w, h * 0.66); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 1; i < 6; i++) g.fillRect((w / 6) * i, h * 0.66, 3, h * 0.34);
    g.fillStyle = '#C89048'; g.beginPath(); g.ellipse(w * 0.5, h * 0.66, 40, 16, 0, Math.PI, 0); g.fill(); g.stroke();
    g.fillStyle = '#E8E0D0'; g.beginPath(); g.roundRect(w * 0.66, h * 0.55, 34, 52, 10); g.fill(); g.stroke();
    g.fillStyle = 'rgba(200,220,230,0.6)'; g.beginPath(); g.roundRect(w * 0.3, h * 0.58, 20, 36, 4); g.fill(); g.stroke();
  },
  doctors: (g, w, h, r, p) => {
    ground(g, w, h, '#4A3C2C', '#140E08');
    if (p > 0.1) { robe(g, w * 0.5, h * 0.42, w * 0.24, h * 0.5, '#C83A2A'); head(g, w * 0.5, h * 0.34, 30, '#F0D8B8', '#8A5A30'); }
    if (p > 0.35) { robe(g, w * 0.2, h * 0.45, w * 0.3, h * 0.55, '#3A4A3A'); head(g, w * 0.2, h * 0.36, 34, '#D8B894', '#ECE6DA', '#ECE6DA'); }
    if (p > 0.6) { robe(g, w * 0.8, h * 0.45, w * 0.3, h * 0.55, '#5A4A6A'); head(g, w * 0.8, h * 0.36, 34, '#E0C4A0', '#C8C0B0', '#C8C0B0'); }
    if (p > 0.85) { g.fillStyle = 'rgba(255,230,170,0.22)'; g.beginPath(); g.ellipse(w * 0.5, h * 0.36, w * 0.18, h * 0.12, 0, 0, 7); g.fill(); }
    if (p < 1) { // the unpainted part: bare primed canvas, a pencil sketch
      const x0 = w * (0.12 + 0.88 * Math.min(1, p * 1.1));
      g.fillStyle = '#D8CCAE'; g.fillRect(x0, 0, w - x0, h);
      g.strokeStyle = 'rgba(60,40,20,0.5)'; g.lineWidth = 2; g.beginPath(); g.ellipse(w * 0.8, h * 0.36, 30, 36, 0, 0, 7); g.moveTo(w * 0.65, h); g.lineTo(w * 0.7, h * 0.45); g.lineTo(w * 0.9, h * 0.45); g.lineTo(w * 0.95, h); g.stroke();
    }
  },
  own: (g, w, h, r) => {
    ground(g, w, h, '#8AA070', '#3A4A2A');
    for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${40 + r() * 30},${70 + r() * 40},${30 + r() * 20},0.9)`; g.fillRect(r() * w, 0, 14 + r() * 18, h * 0.8); }
    g.fillStyle = '#6A8A4A'; g.fillRect(0, h * 0.72, w, h * 0.28);
    // the little deer, big-eyed and sweet
    g.fillStyle = '#C8884A'; g.strokeStyle = L; g.lineWidth = 4;
    g.beginPath(); g.ellipse(w * 0.5, h * 0.62, w * 0.18, h * 0.08, 0, 0, 7); g.fill(); g.stroke();
    for (const lx of [0.38, 0.45, 0.56, 0.62]) { g.beginPath(); g.roundRect(w * lx, h * 0.64, 8, h * 0.14, 3); g.fill(); g.stroke(); }
    g.beginPath(); g.ellipse(w * 0.68, h * 0.48, w * 0.08, h * 0.07, 0.3, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(w * 0.64, h * 0.4, 8, 18, -0.4, 0, 7); g.ellipse(w * 0.74, h * 0.4, 8, 18, 0.4, 0, 7); g.fill(); g.stroke();
    g.fillStyle = L; g.beginPath(); g.arc(w * 0.7, h * 0.47, 7, 0, 7); g.fill(); g.fillStyle = '#FFF'; g.beginPath(); g.arc(w * 0.705, h * 0.465, 2.5, 0, 7); g.fill();
    g.fillStyle = '#F4E8D0'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w * (0.42 + i * 0.03), h * (0.6 + (i % 2) * 0.03), 3, 0, 7); g.fill(); }
  },
  old: (g, w, h, r, p) => {
    ground(g, w, h, '#4A4A34', '#1A180E');
    g.fillStyle = '#5A5A3A'; g.beginPath(); g.moveTo(0, h * 0.6); g.quadraticCurveTo(w * 0.4, h * 0.5, w, h * 0.62); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
    g.fillStyle = '#2A2A1A'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(w * (0.2 + i * 0.3), h * 0.45, 40, 60, 0, 0, 7); g.fill(); }
    g.fillStyle = '#6A4A2A'; g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.ellipse(w * 0.55, h * 0.72, 50, 20, 0, 0, 7); g.fill(); g.stroke();
    if (p > 0) { const x1 = w * p; g.fillStyle = '#C8B894'; g.fillRect(0, 0, x1, h);
      g.fillStyle = 'rgba(60,50,30,0.35)'; for (let i = 0; i < 60; i++) g.fillRect(r() * x1, r() * h, 3 + r() * 20, 2);
      g.strokeStyle = 'rgba(30,20,10,0.6)'; g.lineWidth = 2; g.beginPath(); for (let y = 0; y < h; y += 14) { g.moveTo(x1, y); g.lineTo(x1 + 6 * Math.sin(y), y + 14); } g.stroke(); }
  },
  small1: (g, w, h) => { ground(g, w, h, '#B8B0A0', '#4A4438'); g.fillStyle = '#F4F0E0'; g.fillRect(w * 0.1, h * 0.1, w * 0.3, h * 0.5); robe(g, w * 0.55, h * 0.42, w * 0.4, h * 0.58, '#3A5A9A'); head(g, w * 0.55, h * 0.33, 26, '#F0D8B8', '#7A5030'); g.fillStyle = '#F4EEDC'; g.fillRect(w * 0.48, h * 0.5, 30, 22); },
  small2: (g, w, h) => { ground(g, w, h, '#C8C0A8', '#5A5444'); robe(g, w * 0.5, h * 0.4, w * 0.44, h * 0.6, '#E8C860'); g.fillStyle = '#2E56A8'; g.fillRect(w * 0.32, h * 0.62, w * 0.36, h * 0.38); head(g, w * 0.5, h * 0.3, 26, '#F0D8B8', '#F4F0E8'); g.fillStyle = '#B8885A'; g.beginPath(); g.ellipse(w * 0.5, h * 0.66, 20, 10, 0, 0, 7); g.fill(); },
  small3: (g, w, h) => { g.fillStyle = '#B8C8D8'; g.fillRect(0, 0, w, h * 0.35); g.fillStyle = '#A04A3A'; g.fillRect(w * 0.1, h * 0.25, w * 0.8, h * 0.6); g.fillStyle = '#3A2A20'; g.fillRect(w * 0.2, h * 0.55, w * 0.15, h * 0.3); g.fillRect(w * 0.55, h * 0.4, w * 0.15, h * 0.15); g.fillStyle = '#8A8070'; g.fillRect(0, h * 0.85, w, h * 0.15); },
  small4: (g, w, h) => { ground(g, w, h, '#B8A880', '#4A3E2A'); robe(g, w * 0.5, h * 0.45, w * 0.5, h * 0.55, '#E8C860'); head(g, w * 0.5, h * 0.34, 28, '#F0D8B8', '#C8905A'); g.fillStyle = '#E8E0D0'; g.fillRect(w * 0.3, h * 0.72, w * 0.4, h * 0.1); },
};

// one texture per painting (and per 8 steps of progress for the two that change)
export const paintingTex = (k: string, p = 1): THREE.Texture => {
  const q = Math.round(p * 8) / 8;
  const [w, h] = k === 'emmaus' || k === 'adult' || k === 'doctors' ? [640, 560] : k === 'own' || k === 'old' ? [640, 480] : [480, 600];
  return ct('pt_' + k + '_' + q, w, h, (g, r) => { draw[k](g, w, h, r, q); if (k !== 'old' || q < 0.1) varnish(g, w, h, r, k === 'own' ? 0.02 : k === 'doctors' ? 0.05 : 0.14); });
};
export const paintingAspect = (k: string) => (k === 'emmaus' || k === 'adult' || k === 'doctors' ? 560 / 640 : k === 'own' || k === 'old' ? 480 / 640 : 600 / 480);
