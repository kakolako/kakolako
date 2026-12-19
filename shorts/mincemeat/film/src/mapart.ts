// The Mediterranean planning map, painted on a canvas from simplified coastlines (lon/lat), in two editions: the British one
// (S4-S6: buff land, pale sea, hand-lettered names, a squared grid) and the German one (S21: grey-green land, German names).
// The projection matches cues.geo(): lon -4..30, lat 29.5..46 across the table's 2.4 x 1.48 m.
import { ct } from './tex2';

type P = [number, number][];
const EUROPE: P = [[-4, 46], [-4, 36.72], [-2.1, 36.72], [-1.6, 37.3], [-0.6, 37.6], [-0.5, 38.3], [0.2, 38.8], [-0.3, 39.4], [0.0, 40.0], [0.9, 41.0], [2.2, 41.4], [3.2, 41.9], [3.2, 42.4], [3.05, 43.1], [4.0, 43.55], [4.8, 43.35], [6.0, 43.08], [6.9, 43.4], [7.5, 43.78], [8.2, 43.92], [8.8, 44.42], [9.8, 44.08], [10.2, 43.9], [10.5, 42.95], [11.1, 42.4], [11.8, 42.1], [12.5, 41.6], [13.1, 41.25], [13.8, 41.2], [14.3, 40.8], [14.9, 40.25], [15.7, 39.95], [16.05, 39.0], [15.65, 38.2], [16.05, 37.92], [16.55, 38.45], [17.15, 39.0], [17.15, 39.4], [16.55, 39.75], [17.2, 40.45], [17.95, 40.3], [18.5, 40.15], [18.0, 40.65], [17.0, 41.1], [16.0, 41.45], [16.15, 41.9], [15.3, 41.95], [14.7, 42.1], [13.85, 42.9], [13.6, 43.5], [12.6, 44.05], [12.3, 44.6], [12.3, 45.3], [13.1, 45.65], [13.75, 45.65], [13.6, 45.15], [14.3, 45.3], [14.9, 44.9], [15.2, 44.25], [15.95, 43.55], [16.45, 43.5], [17.35, 43.05], [18.1, 42.6], [18.6, 42.35], [19.05, 41.95], [19.45, 41.6], [19.5, 41.1], [19.4, 40.45], [19.95, 39.75], [20.25, 39.45], [20.7, 39.05], [21.1, 38.4], [21.55, 38.15], [21.35, 37.7], [21.65, 37.05], [21.95, 36.75], [22.4, 36.42], [22.55, 36.75], [22.8, 36.55], [23.05, 36.45], [22.95, 36.85], [22.75, 37.5], [23.15, 37.6], [23.4, 37.95], [23.65, 37.75], [24.0, 37.65], [24.05, 38.2], [23.6, 38.45], [23.2, 38.8], [22.85, 38.95], [23.0, 39.25], [22.7, 39.45], [22.65, 40.0], [22.9, 40.55], [23.35, 40.3], [23.7, 40.0], [24.3, 40.2], [23.95, 40.5], [24.4, 40.85], [25.4, 40.9], [26.0, 40.8], [26.65, 40.5], [26.2, 40.05], [26.7, 40.4], [27.5, 40.95], [28.4, 41.05], [29.0, 41.1], [28.1, 41.6], [27.7, 42.0], [27.9, 42.65], [27.6, 43.05], [28.55, 43.75], [28.7, 44.4], [29.65, 45.0], [30, 45.2], [30, 46]];
const ANATOLIA: P = [[30, 41.0], [29.1, 41.0], [28.6, 40.4], [27.5, 40.35], [26.65, 40.25], [26.15, 39.95], [26.2, 39.45], [26.85, 39.0], [26.75, 38.65], [27.2, 38.3], [26.4, 38.25], [27.25, 37.85], [27.3, 37.25], [27.7, 37.0], [28.25, 36.75], [29.0, 36.6], [29.65, 36.2], [30, 36.3]];
const AFRICA: P = [[-4, 29.5], [-4, 35.2], [-2.9, 35.25], [-2.05, 35.1], [-1.15, 35.7], [-0.6, 35.75], [0.2, 36.1], [1.2, 36.55], [2.4, 36.6], [3.1, 36.78], [4.1, 36.9], [5.05, 36.75], [5.8, 36.85], [6.6, 37.0], [7.4, 37.05], [8.0, 36.9], [8.7, 36.95], [9.5, 37.32], [10.25, 37.2], [10.2, 36.82], [10.55, 36.75], [11.05, 37.05], [11.1, 36.85], [10.55, 36.35], [10.65, 35.85], [11.05, 35.25], [10.75, 34.65], [10.1, 34.3], [10.4, 33.95], [10.85, 33.75], [11.15, 33.2], [11.55, 33.15], [12.5, 32.85], [13.2, 32.9], [14.2, 32.55], [15.2, 32.35], [15.6, 31.7], [16.55, 31.2], [17.6, 30.85], [18.6, 30.45], [19.65, 30.5], [20.05, 31.0], [20.05, 31.75], [20.6, 32.55], [21.4, 32.8], [22.55, 32.8], [23.15, 32.4], [24.0, 32.1], [25.15, 31.65], [26.0, 31.55], [27.25, 31.3], [28.4, 31.05], [29.15, 30.85], [29.9, 31.2], [30, 31.25], [30, 29.5]];
const SICILY: P = [[12.43, 37.8], [12.55, 38.12], [12.95, 38.05], [13.35, 38.2], [13.75, 37.97], [14.45, 38.05], [15.1, 38.15], [15.6, 38.28], [15.25, 37.75], [15.1, 37.4], [15.25, 37.1], [15.3, 36.9], [15.1, 36.68], [14.65, 36.75], [14.3, 36.85], [14.2, 37.05], [13.6, 37.15], [13.3, 37.3], [12.9, 37.55], [12.6, 37.6]];
const SARDINIA: P = [[8.2, 40.95], [8.55, 40.85], [9.2, 41.25], [9.6, 41.0], [9.75, 40.6], [9.7, 40.1], [9.65, 39.55], [9.55, 39.15], [9.1, 39.2], [8.85, 38.88], [8.4, 39.05], [8.4, 39.55], [8.55, 40.1], [8.45, 40.6]];
const CORSICA: P = [[9.4, 43.0], [9.55, 42.6], [9.5, 42.0], [9.25, 41.4], [8.85, 41.6], [8.6, 42.1], [8.6, 42.4], [9.0, 42.7], [9.3, 42.7]];
const CRETE: P = [[23.55, 35.6], [24.1, 35.55], [24.6, 35.4], [25.4, 35.35], [26.3, 35.25], [26.1, 35.0], [25.2, 35.0], [24.7, 35.08], [23.85, 35.2], [23.55, 35.3]];
const MALLORCA: P = [[2.35, 39.6], [3.1, 39.9], [3.45, 39.7], [3.25, 39.35], [2.7, 39.45]];
const MENORCA: P = [[3.8, 40.05], [4.3, 39.95], [4.2, 39.82], [3.85, 39.92]];
const IBIZA: P = [[1.25, 39.0], [1.6, 39.1], [1.55, 38.85], [1.3, 38.85]];
const EUBOEA: P = [[22.85, 38.95], [23.6, 38.75], [24.3, 38.3], [24.55, 37.98], [24.1, 38.1], [23.5, 38.5], [22.9, 38.85]];
const DOTS: [number, number, number][] = [[14.45, 35.9, 0.12], [28.0, 36.25, 0.22], [26.3, 39.2, 0.22], [26.0, 38.4, 0.18], [25.45, 37.1, 0.14], [25.2, 37.45, 0.1], [24.45, 37.45, 0.1], [25.35, 36.4, 0.12], [24.95, 37.05, 0.12], [20.7, 38.2, 0.2], [20.0, 39.6, 0.2], [20.7, 38.75, 0.12], [24.6, 40.65, 0.15], [25.85, 40.2, 0.12], [26.95, 37.75, 0.12], [27.2, 36.85, 0.1], [12.0, 36.8, 0.06], [15.0, 38.55, 0.08], [13.0, 40.85, 0.06]];

export const MW = 4096, MH = Math.round(4096 * (1.48 / 2.4));
const X = (lon: number) => ((lon + 4) / 34) * MW, Y = (lat: number) => ((46 - lat) / 16.5) * MH;

export const mapTex = (german: boolean) => ct('medMap' + german, MW, MH, (g, r) => {
  const sea = german ? '#9EB0A8' : '#B8D4D0', land = german ? '#C8C4A8' : '#EAD8B0', coast = german ? '#3A4038' : '#4A3A2A', ink = german ? '#2A2E2A' : '#2A2018';
  g.fillStyle = sea; g.fillRect(0, 0, MW, MH);
  // depth shading in the sea: lighter near the coasts (drawn as a blurred land halo)
  const poly = (p: P) => { g.beginPath(); p.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.closePath(); };
  const all = [EUROPE, ANATOLIA, AFRICA, SICILY, SARDINIA, CORSICA, CRETE, MALLORCA, MENORCA, IBIZA, EUBOEA];
  g.save(); g.filter = 'blur(28px)'; g.fillStyle = german ? '#B8C8BC' : '#D0E6E0'; g.strokeStyle = g.fillStyle; g.lineWidth = 60;
  for (const p of all) { poly(p); g.fill(); g.stroke(); } g.restore();
  // the land, with a paper-ish mottle and hill hachures
  for (const p of all) { poly(p); g.fillStyle = land; g.fill(); }
  g.save(); for (const p of all) { poly(p); } g.clip();
  for (let i = 0; i < 2600; i++) { g.globalAlpha = 0.04 + r() * 0.06; g.fillStyle = r() < 0.5 ? (german ? '#8A9070' : '#C8A870') : '#FFFFFF'; const x = r() * MW, y = r() * MH; g.beginPath(); g.arc(x, y, 6 + r() * 40, 0, 7); g.fill(); }
  // mountains: the Alps, the Apennines, the Pindus, the Atlas, Etna, the Sardinian hills, as hachured ridges
  const ridge = (a: [number, number], b: [number, number], n: number) => { g.globalAlpha = 0.35; g.strokeStyle = german ? '#6A6A50' : '#9A7A50'; g.lineWidth = 3; for (let i = 0; i < n; i++) { const u = i / n, lo = a[0] + (b[0] - a[0]) * u, la = a[1] + (b[1] - a[1]) * u; const x = X(lo), y = Y(la); g.beginPath(); g.moveTo(x - 14, y + 10); g.lineTo(x, y - 12); g.lineTo(x + 14, y + 10); g.stroke(); } };
  ridge([6.5, 45.6], [13.5, 46.3], 40); ridge([8.5, 44.3], [16.2, 39.3], 70); ridge([20.4, 41.4], [22.2, 38.6], 30); ridge([-3.5, 33.2], [9.5, 35.6], 70); ridge([14.6, 37.65], [15.1, 37.8], 4); ridge([8.8, 40.6], [9.4, 39.5], 10); ridge([22.0, 37.8], [22.6, 36.9], 8); ridge([16.2, 42.2], [19.8, 42.6], 22);
  g.globalAlpha = 1; g.restore();
  // coastlines, drawn twice: a soft thick line and a crisp ink line
  for (const p of all) { poly(p); g.strokeStyle = coast; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(); }
  for (const p of all) { poly(p); g.strokeStyle = german ? 'rgba(60,70,60,0.25)' : 'rgba(80,110,120,0.35)'; g.lineWidth = 2; g.save(); g.translate(0, 0); g.setLineDash([2, 10]); g.lineWidth = 3; g.restore(); }
  for (const [lo, la, s] of DOTS) { g.beginPath(); g.ellipse(X(lo), Y(la), (s / 34) * MW, (s / 16.5) * MH * 0.6, 0.3, 0, 7); g.fillStyle = land; g.fill(); g.strokeStyle = coast; g.lineWidth = 3; g.stroke(); }
  // the graticule: every two degrees, numbered along the edges
  g.strokeStyle = german ? 'rgba(40,50,40,0.35)' : 'rgba(60,50,40,0.3)'; g.lineWidth = 2;
  g.font = `bold 34px ${german ? 'serif' : 'Georgia, serif'}`; g.fillStyle = ink;
  for (let lo = -2; lo <= 30; lo += 2) { g.beginPath(); g.moveTo(X(lo), 0); g.lineTo(X(lo), MH); g.stroke(); g.fillText(`${Math.abs(lo)}°${lo < 0 ? 'W' : 'E'}`, X(lo) + 6, 40); }
  for (let la = 30; la <= 46; la += 2) { g.beginPath(); g.moveTo(0, Y(la)); g.lineTo(MW, Y(la)); g.stroke(); g.fillText(`${la}°N`, 10, Y(la) - 8); }
  // the names: big hand lettering for countries and islands, small italic for seas
  const lab = (t: string, lo: number, la: number, size: number, rot = 0, italic = false, col = ink, sp = 0.12) => {
    g.save(); g.translate(X(lo), Y(la)); g.rotate(rot); g.fillStyle = col; g.font = `${italic ? 'italic ' : ''}bold ${size}px ${german ? 'serif' : 'Georgia, serif'}`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${size * sp}px`; g.fillText(t, 0, 0); g.restore();
  };
  const N = german
    ? { sic: 'SIZILIEN', sar: 'SARDINIEN', cor: 'KORSIKA', gre: 'GRIECHENLAND', ita: 'ITALIEN', tun: 'TUNESIEN', alg: 'ALGERIEN', lib: 'LIBYEN', spa: 'SPANIEN', fra: 'FRANKREICH', cre: 'KRETA', tur: 'TÜRKEI', sea: 'MITTELMEER', ion: 'Ionisches Meer', aeg: 'Ägäis', tyr: 'Tyrrhenisches Meer', adr: 'Adria', alb: 'ALBANIEN', yug: 'KROATIEN', bul: 'BULGARIEN', egy: 'ÄGYPTEN', bal: 'Balearen' }
    : { sic: 'SICILY', sar: 'SARDINIA', cor: 'CORSICA', gre: 'GREECE', ita: 'ITALY', tun: 'TUNISIA', alg: 'ALGERIA', lib: 'LIBYA', spa: 'SPAIN', fra: 'FRANCE', cre: 'CRETE', tur: 'TURKEY', sea: 'MEDITERRANEAN SEA', ion: 'Ionian Sea', aeg: 'Aegean Sea', tyr: 'Tyrrhenian Sea', adr: 'Adriatic Sea', alb: 'ALBANIA', yug: 'YUGOSLAVIA', bul: 'BULGARIA', egy: 'EGYPT', bal: 'Balearic Is.' };
  lab(N.sic, 14.0, 37.6, 64); lab(N.sar, 9.05, 40.0, 50, -1.45); lab(N.cor, 9.05, 42.2, 36, -1.45);
  lab(N.gre, 21.9, 39.6, 92, -0.25); lab(N.ita, 14.2, 42.4, 96, 0.72); lab(N.tun, 9.3, 33.9, 70, -0.2);
  lab(N.alg, 2.5, 33.0, 80); lab(N.lib, 18.0, 29.9, 80); lab(N.spa, -2.4, 39.6, 70, -0.6); lab(N.fra, 3.3, 45.1, 76); lab(N.cre, 24.85, 35.25, 40);
  lab(N.tur, 28.6, 38.8, 70, -0.15); lab(N.alb, 20.25, 40.9, 34, -1.1); lab(N.yug, 17.5, 44.6, 58, -0.45); lab(N.bul, 25.0, 42.6, 60); lab(N.egy, 27.5, 30.2, 54);
  lab(N.sea, 17.5, 34.4, 66, 0, true, german ? '#3A4A48' : '#2A4A58', 0.35); lab(N.ion, 18.6, 37.0, 46, -0.15, true, german ? '#3A4A48' : '#2A4A58');
  lab(N.aeg, 25.2, 38.4, 42, -1.2, true, german ? '#3A4A48' : '#2A4A58'); lab(N.tyr, 12.1, 39.6, 44, -0.4, true, german ? '#3A4A48' : '#2A4A58'); lab(N.adr, 15.4, 43.1, 40, -0.6, true, german ? '#3A4A48' : '#2A4A58'); lab(N.bal, 2.6, 38.95, 28, 0, true);
  // towns: a dot and a name
  const town = (t: string, lo: number, la: number, dx = 14, dy = -14) => { g.fillStyle = ink; g.beginPath(); g.arc(X(lo), Y(la), 9, 0, 7); g.fill(); g.font = `bold 30px ${german ? 'serif' : 'Georgia, serif'}`; g.textAlign = 'left'; g.fillText(t, X(lo) + dx, Y(la) + dy); };
  town(german ? 'Rom' : 'Rome', 12.5, 41.9); town(german ? 'Neapel' : 'Naples', 14.25, 40.85); town('Palermo', 13.36, 38.12, 14, -18); town('Tunis', 10.18, 36.8, 14, 34); town('Bizerte', 9.87, 37.27, -150, -18);
  town(german ? 'Athen' : 'Athens', 23.73, 37.98); town('Valletta', 14.51, 35.9, 16, 30); town('Cagliari', 9.11, 39.22, 14, 30); town(german ? 'Algier' : 'Algiers', 3.06, 36.75, 14, 32); town('Tripoli', 13.19, 32.89, 14, 32);
  town('Gela', 14.25, 37.07, 10, 34); town('Kalamata', 22.11, 37.04, 14, 30); town(german ? 'Saloniki' : 'Salonika', 22.94, 40.64);
  // a compass rose in the open sea, and the title cartouche
  const cx = X(-1.2), cy = Y(32.6);
  g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 120, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, 104, 0, 7); g.stroke();
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, L = i % 2 ? 80 : 150; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - 0.12) * 26, cy + Math.sin(a - 0.12) * 26); g.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L); g.closePath(); g.fill(); }
  g.font = 'bold 48px Georgia, serif'; g.textAlign = 'center'; g.fillText('N', cx, cy - 166);
  const tx = X(23.5), ty = Y(31.2);
  g.fillStyle = german ? '#D8D4BC' : '#F2E8CC'; g.fillRect(tx - 330, ty - 70, 660, 140); g.strokeStyle = ink; g.lineWidth = 4; g.strokeRect(tx - 330, ty - 70, 660, 140); g.strokeRect(tx - 318, ty - 58, 636, 116);
  g.fillStyle = ink; g.font = 'bold 44px Georgia, serif'; g.fillText(german ? 'LAGEKARTE MITTELMEER' : 'MEDITERRANEAN', tx, ty - 8); g.font = 'italic 28px Georgia, serif'; g.fillText(german ? 'Geheime Kommandosache' : 'Most Secret  ·  1:4,000,000', tx, ty + 36);
  // pencil work: planning marks, a measured route and grease-pencil hatching on the British copy; red front lines on the German one
  g.globalAlpha = 0.55;
  if (!german) {
    g.strokeStyle = '#3A3A3A'; g.lineWidth = 3; g.setLineDash([16, 10]); g.beginPath(); g.moveTo(X(10.6), Y(36.6)); g.lineTo(X(14.2), Y(36.9)); g.stroke(); g.beginPath(); g.moveTo(X(14.6), Y(35.9)); g.lineTo(X(15.2), Y(36.8)); g.stroke(); g.setLineDash([]);
    g.font = 'italic 26px Georgia, serif'; g.fillStyle = '#3A3A3A'; g.textAlign = 'left'; g.fillText('148 nm', X(12.0), Y(36.9) - 14);
  } else {
    g.strokeStyle = '#A82A22'; g.lineWidth = 6; g.beginPath(); g.moveTo(X(19.6), Y(40.4)); g.lineTo(X(21.2), Y(38.2)); g.lineTo(X(21.9), Y(36.6)); g.stroke();
  }
  g.globalAlpha = 1;
  // wear: fold creases, a coffee ring, edge grime
  g.strokeStyle = 'rgba(0,0,0,0.1)'; g.lineWidth = 4; for (const fx of [0.25, 0.5, 0.75]) { g.beginPath(); g.moveTo(fx * MW, 0); g.lineTo(fx * MW, MH); g.stroke(); } g.beginPath(); g.moveTo(0, MH / 2); g.lineTo(MW, MH / 2); g.stroke();
  g.strokeStyle = 'rgba(110,70,30,0.22)'; g.lineWidth = 10; g.beginPath(); g.arc(X(4.0), Y(31.4), 70, 0.4, 5.6); g.stroke();
  const eg = g.createRadialGradient(MW / 2, MH / 2, MH * 0.4, MW / 2, MH / 2, MW * 0.62); eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(60,40,20,0.3)'); g.fillStyle = eg; g.fillRect(0, 0, MW, MH);
});
