// _harita_cizim.js : the old paper map of s13 (our own design). Equidistant conic projection (standard parallels 40N / 56N,
// central meridian 17E): parallels curve like on a 17th-century print. Ink coastlines, water-lining in the sea, pale ink wash,
// hand-drawn rivers and hills, a compass rose in the Black Sea, Turkish sea names, a degree border. No modern borders.
import { rng, mix } from '/engine/src/layer.js';
import { paperTex, FONTS } from '/engine/src/kit.js';
import { LAND } from './_harita_veri.js';

const D = Math.PI / 180, P1 = 40 * D, P2 = 56 * D;
const NC = (Math.cos(P1) - Math.cos(P2)) / (P2 - P1), GC = Math.cos(P1) / NC + P1, L0 = 17;
// map frame in projected degrees
export const FX0 = -19, FX1 = 19, FY0 = -63.5, FY1 = -38.5;
export function proj(lon, lat) { const r = GC - lat * D, th = NC * (lon - L0) * D; return [r * Math.sin(th) / D, -r * Math.cos(th) / D]; }
// lon/lat -> u, v in 0..1 (v = 0 is the north edge)
export function uv(lon, lat) { const [x, y] = proj(lon, lat); return [(x - FX0) / (FX1 - FX0), (FY1 - y) / (FY1 - FY0)]; }
export const ASPECT = (FX1 - FX0) / (FY1 - FY0);

const INK = '#2a1d12', SEA_INK = '42,58,66';
export const CITIES = {
  ist: [28.98, 41.02], vie: [16.37, 48.21], lei: [4.49, 52.16],
};
// small context towns (faint italic names)
const TOWNS = [['Edirne', 26.56, 41.68, 1], ['Belgrad', 20.46, 44.82, 1], ['Buda', 19.04, 47.50, 1], ['Prag', 14.42, 50.08, -1], ['Venedik', 12.33, 45.44, -1],
  ['Roma', 12.5, 41.9, 1], ['Köln', 6.96, 50.94, 1], ['Londra', -0.12, 51.5, -1], ['Paris', 2.35, 48.86, 1], ['Atina', 23.73, 37.98, 1], ['Frankfurt', 8.68, 50.11, 1]];

// rivers (lon, lat), hand-placed through the towns they pass
const RIVERS = [
  { w: 1.35, p: [[8.5, 47.95], [10.0, 48.4], [12.1, 49.02], [13.46, 48.57], [14.29, 48.31], [16.37, 48.21], [17.1, 48.14], [17.63, 47.68], [18.74, 47.79], [19.1, 47.7], [19.04, 47.5], [18.9, 46.6], [18.68, 45.99], [19.0, 45.35], [19.85, 45.25], [20.46, 44.82], [21.4, 44.65], [22.4, 44.72], [22.88, 43.99], [23.25, 43.83], [24.9, 43.7], [25.95, 43.85], [27.26, 44.12], [27.95, 44.69], [27.97, 45.27], [28.3, 45.4], [28.8, 45.18], [29.65, 45.15]] }, // Tuna
  { w: 1.3, p: [[9.6, 47.55], [8.6, 47.62], [7.59, 47.56], [7.75, 48.58], [8.2, 49.1], [8.47, 49.49], [8.27, 50.0], [7.6, 50.36], [7.2, 50.65], [6.96, 50.94], [6.77, 51.23], [6.6, 51.6], [6.25, 51.83], [5.9, 51.98], [5.12, 52.09], [4.49, 52.16], [4.4, 52.2]] }, // Ren
  { w: .9, p: [[15.5, 50.75], [15.2, 50.03], [14.47, 50.35], [13.74, 51.05], [12.6, 51.9], [11.63, 52.13], [11.75, 53.0], [10.6, 53.4], [9.99, 53.55], [8.7, 53.87]] },
  { w: .9, p: [[17.6, 49.6], [18.3, 49.85], [17.92, 50.67], [17.03, 51.11], [15.6, 51.9], [14.55, 52.35], [14.55, 53.43], [14.3, 53.9]] },
  { w: .9, p: [[18.9, 49.6], [19.94, 50.06], [21.75, 50.68], [21.4, 51.6], [21.01, 52.23], [19.8, 52.6], [18.6, 53.01], [18.8, 53.6], [18.95, 54.35]] },
  { w: .9, p: [[7.1, 44.7], [7.69, 45.07], [9.0, 45.1], [9.7, 45.05], [10.0, 45.13], [11.5, 45.0], [12.4, 44.95]] },
  { w: .85, p: [[6.15, 46.2], [5.5, 45.9], [4.83, 45.76], [4.89, 44.93], [4.8, 43.95], [4.63, 43.67], [4.7, 43.35]] },
  { w: .8, p: [[4.7, 47.5], [4.07, 48.3], [3.1, 48.5], [2.35, 48.86], [1.1, 49.44], [0.2, 49.48]] },
  { w: .85, p: [[4.2, 44.8], [4.0, 46.0], [3.16, 46.99], [1.9, 47.9], [0.69, 47.39], [-0.55, 47.47], [-1.55, 47.21], [-2.2, 47.28]] },
  { w: .9, p: [[32.05, 54.78], [30.4, 54.5], [30.3, 53.3], [30.4, 52.36], [30.52, 50.45], [31.8, 49.6], [33.42, 49.07], [35.04, 48.46], [35.14, 47.84], [33.8, 47.0], [32.62, 46.64], [31.9, 46.6]] },
  { w: .8, p: [[23.2, 49.4], [25.5, 48.8], [27.5, 48.3], [28.9, 47.2], [30.0, 46.4], [30.3, 46.2]] },
  { w: .7, p: [[-1.9, 51.7], [-1.26, 51.75], [-0.12, 51.5], [0.8, 51.5]] },
  { w: .8, p: [[-4.1, 43.0], [-2.45, 42.47], [-0.88, 41.65], [0.85, 40.72]] },
  { w: .8, p: [[-1.8, 40.4], [-4.02, 39.86], [-6.5, 39.6], [-8.5, 39.2], [-9.1, 38.7]] },
  { w: .75, p: [[37.5, 39.8], [35.0, 39.0], [33.8, 39.6], [34.2, 40.9], [35.9, 41.7]] },
  { w: .7, p: [[31.5, 39.2], [30.4, 40.2], [30.5, 41.15]] },
  { w: .75, p: [[24.75, 42.15], [26.56, 41.68], [26.3, 41.0], [26.0, 40.73]] },
  { w: .8, p: [[24.3, 47.9], [22.1, 48.2], [21.0, 47.2], [20.15, 46.25], [20.3, 45.2]] },
  { w: .8, p: [[14.0, 46.3], [15.98, 45.8], [18.0, 45.1], [20.46, 44.82]] },
  { w: .7, p: [[10.9, 49.9], [9.93, 49.79], [8.68, 50.11], [8.27, 50.0]] },
];
// mountain ranges: polylines + hill count
const HILLS = [
  [16, [[6.0, 44.2], [6.8, 45.3], [7.5, 45.9], [8.5, 46.4], [10, 46.5], [11.5, 46.8], [13, 47.0], [14.5, 47.3], [15.8, 47.6]], 1.15],
  [14, [[17.5, 48.8], [19.5, 49.4], [21.5, 49.3], [23.5, 48.5], [24.8, 47.8], [25.8, 46.8], [26.0, 45.8], [25.0, 45.4], [23.5, 45.3], [22.3, 45.1]], 1],
  [6, [[22.4, 43.6], [23.8, 42.95], [25.3, 42.75], [26.8, 42.75]], .9],
  [3, [[23.8, 41.7], [24.8, 41.6]], .8],
  [12, [[15.4, 44.9], [16.8, 44.0], [18.2, 43.2], [19.6, 42.5], [20.3, 41.7], [20.7, 40.5], [21.2, 39.8], [21.8, 38.8]], .9],
  [10, [[8.8, 44.4], [10.3, 44.2], [11.8, 43.8], [13.2, 42.8], [14.5, 41.8], [15.6, 40.6], [16.1, 39.4]], .85],
  [6, [[-1.5, 43.0], [0.0, 42.75], [1.5, 42.6], [2.8, 42.45]], 1],
  [8, [[29.5, 37.0], [31.5, 36.9], [33.5, 37.1], [35.5, 37.4], [37.5, 37.9]], .9],
  [8, [[33.5, 41.2], [36, 40.9], [38.5, 40.6], [40.5, 40.6], [42, 41]], .85],
  [7, [[39.5, 43.8], [41.5, 43.3], [43.5, 42.8], [45.5, 42.3]], 1.1],
  [5, [[5.8, 58.6], [7.5, 59.2], [9.0, 59.8], [10.5, 60.5]], .9],
  [3, [[-5.8, 56.9], [-4.0, 57.2], [-3.4, 57.5]], .8],
  [3, [[2.4, 45.5], [3.2, 45.0], [3.6, 44.6]], .7],
  [4, [[-6.5, 43.0], [-4, 43.1], [-6, 40.3], [-4, 40.5]], .75],
  [3, [[-3.6, 37.1], [-2.6, 37.15]], .7],
  [4, [[30.5, 40.5], [32.5, 40.6], [31.0, 39.5]], .7],
  [3, [[12.0, 50.4], [13.4, 50.6], [15.0, 50.8]], .65],
];
const SEAS = [
  ['KARADENİZ', 34.6, 43.75, 0, 1.25], ['AKDENİZ', 18.3, 36.6, -.02, 1.35], ['ADRİYATİK', 15.6, 42.75, -.72, .82], ['KUZEY DENİZİ', 3.3, 56.0, .06, 1.05],
  ['EGE', 25.0, 38.9, 0, .8], ['BALTIK', 19.0, 56.2, .25, .85], ['ATLAS OKYANUSU', -8.2, 45.6, -.9, 1.0],
];

// ------------------------------------------------------------------------------------------------ painting
export function paintMap(g, w, h) {
  const P = (lon, lat) => { const [u, v] = uv(lon, lat); return [u * w, v * h]; };
  const S = w / 6144;                         // px scale (designed at 6144 wide)
  const ringsPath = (c) => { c.beginPath(); for (const r of LAND) { r.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); } };
  // 1. paper
  paperTex(g, w, h, { seed: 31, base: '#e8d9b5', edge: .42, stains: 9 });
  // fine fibre noise
  const R = rng(77);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() < .5 ? '110,75,35' : '255,250,235'},${.04 + R() * .05})`; g.fillRect(R() * w, R() * h, (1 + R() * 3) * S, (1 + R() * 3) * S); }
  // 2. sea layer (offscreen): wash, water-lining rings, rhumb lines; then the land is cut out of it
  const sc = document.createElement('canvas'); sc.width = w; sc.height = h; const s = sc.getContext('2d');
  // water-lining first (on the empty canvas): concentric rings outside the coast, fading out
  s.lineJoin = 'round'; s.lineCap = 'round';
  const N = 5, gap = 11 * S, lw = 1.5 * S;
  for (let i = N; i >= 1; i--) {
    ringsPath(s);
    s.globalCompositeOperation = 'source-over'; s.strokeStyle = `rgba(${SEA_INK},${.3 * Math.pow(1 - (i - 1) / N, 1.5) + .03})`; s.lineWidth = 2 * i * gap + lw; s.stroke();
    s.globalCompositeOperation = 'destination-out'; s.strokeStyle = '#000'; s.lineWidth = 2 * i * gap - lw; s.stroke();
  }
  // then, underneath: rhumb lines from the compass rose (portolan style, very faint) and the wash
  s.globalCompositeOperation = 'destination-over';
  const [rx, ry] = P(38.4, 42.75);
  s.lineWidth = 1.6 * S;
  for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2; s.strokeStyle = k % 4 === 0 ? 'rgba(150,60,40,.22)' : 'rgba(42,58,66,.13)'; s.beginPath(); s.moveTo(rx, ry); s.lineTo(rx + Math.cos(a) * w * 1.2, ry + Math.sin(a) * w * 1.2); s.stroke(); }
  const wg = s.createRadialGradient(w * .55, h * .45, 0, w * .55, h * .45, w * .7); wg.addColorStop(0, 'rgba(120,150,150,0)'); wg.addColorStop(1, 'rgba(60,80,90,.16)'); s.fillStyle = wg; s.fillRect(0, 0, w, h);
  s.fillStyle = 'rgba(96,128,132,.30)'; s.fillRect(0, 0, w, h);
  s.globalCompositeOperation = 'source-over';
  // cut the land out
  ringsPath(s); s.globalCompositeOperation = 'destination-out'; s.fillStyle = '#000'; s.fill('nonzero'); s.globalCompositeOperation = 'source-over';
  g.drawImage(sc, 0, 0); sc.width = sc.height = 1;
  // 3. land: a soft ochre band along the coast inside the land (hand-coloured edge)
  g.save(); ringsPath(g); g.clip('nonzero');
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(176,128,60,.20)'; g.lineWidth = 34 * S; ringsPath(g); g.stroke();
  g.strokeStyle = 'rgba(176,128,60,.16)'; g.lineWidth = 14 * S; ringsPath(g); g.stroke();
  g.restore();
  // 4. graticule (every 10 deg), faint
  g.strokeStyle = 'rgba(60,40,20,.16)'; g.lineWidth = 1.5 * S; g.setLineDash([10 * S, 7 * S]);
  for (let lat = 40; lat <= 60; lat += 10) { g.beginPath(); for (let lon = -20; lon <= 50; lon += 1) { const [x, y] = P(lon, lat); lon > -20 ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  for (let lon = -10; lon <= 40; lon += 10) { g.beginPath(); for (let lat = 30; lat <= 64; lat += 1) { const [x, y] = P(lon, lat); lat > 30 ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.setLineDash([]);
  // 5. rivers
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const r of RIVERS) {
    const pts = r.p.map(([lo, la]) => P(lo, la));
    g.strokeStyle = `rgba(${SEA_INK},.62)`; g.lineWidth = 3.0 * S * r.w; smoothLine(g, pts, rng(r.p.length * 13), 2.2 * S); g.stroke();
  }
  // 6. hills
  const hills = [];
  for (const [n, line, sz] of HILLS) {
    const pts = line.map(([lo, la]) => P(lo, la)); const HR = rng(n * 31 + Math.round(pts[0][0]));
    // walk the polyline by length
    const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
    for (let k = 0; k < n * 2; k++) {
      let d = (k + .5) / (n * 2) * tot, i = 0; while (i < L.length - 1 && d > L[i]) { d -= L[i]; i++; }
      const f = Math.min(1, d / L[i]), x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
      hills.push([x + (HR() - .5) * 26 * S, y + (HR() - .5) * 20 * S, (24 + HR() * 16) * S * sz, HR()]);
    }
  }
  hills.sort((a, b) => a[1] - b[1]);
  for (const [x, y, z, r] of hills) hill(g, x, y, z, r, S);
  // 7. coast ink
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.strokeStyle = 'rgba(42,29,18,.30)'; g.lineWidth = 6.5 * S; ringsPath(g); g.stroke();
  g.strokeStyle = 'rgba(42,29,18,.88)'; g.lineWidth = 2.7 * S; ringsPath(g); g.stroke();
  // 8. compass rose
  rose(g, rx, ry, 118 * S, S);
  // 9. sea names
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [t, lo, la, rot, k] of SEAS) {
    const [x, y] = P(lo, la); g.save(); g.translate(x, y); g.rotate(rot);
    g.font = `italic 700 ${Math.round(44 * S * k)}px ${FONTS.serif}`; g.letterSpacing = `${Math.round(12 * S * k)}px`;
    g.fillStyle = `rgba(${SEA_INK},.62)`; g.fillText(t, 0, 0); g.restore();
  }
  g.letterSpacing = '0px';
  // 10. towns (faint) and the three route cities (ink circle + dot)
  for (const [t, lo, la, side] of TOWNS) {
    const [x, y] = P(lo, la);
    g.fillStyle = 'rgba(42,29,18,.55)'; g.beginPath(); g.arc(x, y, 5.5 * S, 0, 7); g.fill();
    g.font = `italic 400 ${Math.round(30 * S)}px ${FONTS.serif}`; g.textAlign = side > 0 ? 'left' : 'right'; g.fillStyle = 'rgba(42,29,18,.5)';
    g.fillText(t, x + side * 12 * S, y - 12 * S);
  }
  for (const k in CITIES) {
    const [x, y] = P(...CITIES[k]);
    g.strokeStyle = INK; g.lineWidth = 3 * S; g.fillStyle = '#efe2c2';
    g.beginPath(); g.arc(x, y, 15 * S, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#a8231d'; g.beginPath(); g.arc(x, y, 7.5 * S, 0, 7); g.fill();
  }
  // 11. border: double rule + a degree band of alternating cells
  const m = 56 * S, b = 22 * S;
  g.strokeStyle = INK; g.lineWidth = 3.2 * S; g.strokeRect(m, m, w - 2 * m, h - 2 * m);
  g.lineWidth = 1.6 * S; g.strokeRect(m + b, m + b, w - 2 * (m + b), h - 2 * (m + b));
  const cell = 96 * S;
  g.fillStyle = 'rgba(42,29,18,.78)';
  for (let x = m, i = 0; x < w - m - 1; x += cell, i++) if (i % 2) { g.fillRect(x, m, Math.min(cell, w - m - x), b); g.fillRect(x, h - m - b, Math.min(cell, w - m - x), b); }
  for (let y = m, i = 0; y < h - m - 1; y += cell, i++) if (i % 2) { g.fillRect(m, y, b, Math.min(cell, h - m - y)); g.fillRect(w - m - b, y, b, Math.min(cell, h - m - y)); }
  // paper beyond the border a little lighter/worn
  const eg = g.createLinearGradient(0, 0, 0, h); eg.addColorStop(0, 'rgba(70,40,15,.10)'); eg.addColorStop(.5, 'rgba(70,40,15,0)'); eg.addColorStop(1, 'rgba(70,40,15,.12)'); g.fillStyle = eg; g.fillRect(0, 0, w, h);
}

// a smooth hand-drawn line through points (midpoint quadratic), with a little wobble
function smoothLine(g, pts, R, wob) {
  const q = pts.map(([x, y], i) => (i === 0 || i === pts.length - 1) ? [x, y] : [x + (R() - .5) * wob, y + (R() - .5) * wob]);
  g.beginPath(); g.moveTo(q[0][0], q[0][1]);
  for (let i = 1; i < q.length - 1; i++) { const mx = (q[i][0] + q[i + 1][0]) / 2, my = (q[i][1] + q[i + 1][1]) / 2; g.quadraticCurveTo(q[i][0], q[i][1], mx, my); }
  g.lineTo(q[q.length - 1][0], q[q.length - 1][1]);
}
// a hill: soft peak, paper fill, ink outline, hatching on the east (shadow) side
function hill(g, x, y, s, r, S) {
  const hw = s * (.75 + r * .3), ht = s * (.62 + r * .25), px = x + (r - .5) * s * .15;
  g.beginPath(); g.moveTo(x - hw, y); g.quadraticCurveTo(px - hw * .35, y - ht * .9, px, y - ht); g.quadraticCurveTo(px + hw * .4, y - ht * .85, x + hw, y);
  g.fillStyle = 'rgba(232,216,178,.95)'; g.fill();
  g.strokeStyle = 'rgba(42,29,18,.78)'; g.lineWidth = 2.2 * S; g.stroke();
  g.save(); g.clip(); g.strokeStyle = 'rgba(42,29,18,.45)'; g.lineWidth = 1.4 * S;
  for (let k = 0; k < 5; k++) { const hx = px + hw * (.12 + k * .17); g.beginPath(); g.moveTo(hx, y - ht * (.85 - k * .14)); g.lineTo(hx + hw * .12, y); g.stroke(); }
  g.restore();
}
// compass rose: 16 points, alternating ink / red, a ring and a fleur-like north mark (an arrow, no symbols)
function rose(g, x, y, r, S) {
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(239,226,194,.85)'; g.beginPath(); g.arc(0, 0, r * .52, 0, 7); g.fill();
  g.strokeStyle = 'rgba(42,29,18,.85)'; g.lineWidth = 2.2 * S; g.beginPath(); g.arc(0, 0, r * .52, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, r * .46, 0, 7); g.stroke();
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2 - Math.PI / 2, L = k % 4 === 0 ? r : k % 2 === 0 ? r * .7 : r * .48, wd = k % 4 === 0 ? r * .13 : r * .09;
    for (const side of [-1, 1]) {
      g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); g.lineTo(Math.cos(a + side * Math.PI / 2) * wd, Math.sin(a + side * Math.PI / 2) * wd); g.closePath();
      g.fillStyle = side > 0 ? (k % 4 === 0 ? '#2a1d12' : k % 2 === 0 ? '#9a2a20' : '#5a4a38') : '#efe2c2'; g.fill();
      g.strokeStyle = 'rgba(42,29,18,.9)'; g.lineWidth = 1.5 * S; g.stroke();
    }
  }
  g.fillStyle = '#a8231d'; g.beginPath(); g.arc(0, 0, r * .07, 0, 7); g.fill();
  g.font = `700 ${Math.round(r * .3)}px ${FONTS.serif}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a1d12'; g.fillText('K', 0, -r * 1.17);
  g.restore();
}
