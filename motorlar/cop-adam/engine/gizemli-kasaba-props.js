// engine/gizemli-kasaba-props.js — sisli orman, kuyu, isik ve el kamerasi gorunumu
import { INK, sekil, makeRng, clamp01, lerp } from './gizemli-kasaba.js';

const onbellek = new Map();
function katman(ad, w, h, ciz) {
  if (!onbellek.has(ad)) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; ciz(g, w, h); onbellek.set(ad, c); }
  return onbellek.get(ad);
}

/** Sulu boya dokusu: secili sekil icine yari saydam firca izleri */
function firca(g, yol, taban, renkler, [x, y, w, h], n, rng, { boy = 120, en = 26, dik = false, alfa = 0.16 } = {}) {
  g.save(); g.beginPath(); yol(g); g.fillStyle = taban; g.fill(); g.clip();
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alfa * (0.4 + rng()); g.strokeStyle = renkler[(rng() * renkler.length) | 0]; g.lineWidth = en * (0.4 + rng());
    const a = x + rng() * w, b = y + rng() * h, u = boy * (0.4 + rng());
    g.beginPath(); g.moveTo(a, b); dik ? g.quadraticCurveTo(a + (rng() - 0.5) * 30, b + u / 2, a + (rng() - 0.5) * 24, b + u) : g.quadraticCurveTo(a + u / 2, b + (rng() - 0.5) * 24, a + u, b + (rng() - 0.5) * 16); g.stroke();
  }
  g.restore();
}

function govde(g, x, w, y0, y1, renk, tonlar, rng, { kontur = 0, kok = 40, dal = 0 } = {}) {
  const k = (rng() - 0.5) * w * 0.5;
  const yol = (c) => {
    c.moveTo(x - w * 0.42, y0); c.bezierCurveTo(x - w * 0.5 + k, y0 + (y1 - y0) * 0.4, x - w * 0.4, y1 - 220, x - w / 2 - kok, y1);
    c.quadraticCurveTo(x, y1 + 26, x + w / 2 + kok, y1); c.bezierCurveTo(x + w * 0.4, y1 - 220, x + w * 0.5 + k, y0 + (y1 - y0) * 0.4, x + w * 0.42, y0); c.closePath();
  };
  if (dal) for (let i = 0; i < dal; i++) {
    const s = rng() < 0.5 ? -1 : 1, by = y0 + (y1 - y0) * (0.12 + rng() * 0.42), u = w * (0.7 + rng() * 1.1);
    const bx = x + s * w * 0.3, ux = x + s * (w * 0.4 + u), uy = by - 40 - rng() * 50, kl = w * 0.09;
    g.beginPath(); g.moveTo(bx, by - kl); g.quadraticCurveTo(x + s * (w * 0.4 + u * 0.5), by - kl * 0.2, ux, uy); g.quadraticCurveTo(x + s * (w * 0.4 + u * 0.55), by + kl * 1.6, bx, by + kl * 1.4); g.closePath();
    g.fillStyle = renk; g.fill(); if (kontur) { g.strokeStyle = '#2e1a1e'; g.lineWidth = kontur; g.stroke(); }
  }
  firca(g, yol, renk, tonlar, [x - w, y0, w * 2, y1 - y0], Math.round(w * 0.9), rng, { boy: 260, en: w * 0.13, dik: true, alfa: 0.2 });
  if (kontur) {
    g.strokeStyle = '#2e1a1e'; g.lineWidth = kontur; g.beginPath(); yol(g); g.stroke();
    g.lineWidth = kontur * 0.7; g.globalAlpha = 0.6;
    for (let i = 0; i < w / 14; i++) { const a = x + (rng() - 0.5) * w * 0.66, b = y0 + rng() * (y1 - y0 - 240), u = 60 + rng() * 150; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + (rng() - 0.5) * 22, b + u / 2, a, b + u); g.stroke(); }
    g.globalAlpha = 1;
  }
}
function cam(g, x, y, boy, en, renk) {
  g.fillStyle = renk; g.beginPath(); g.moveTo(x, y - boy);
  const n = 7; for (let i = 1; i <= n; i++) { const w = (en / 2) * (i / n), yy = y - boy + (boy * i) / n; g.lineTo(x + w, yy); g.lineTo(x + w * 0.62, yy - 8); }
  for (let i = n; i >= 1; i--) { const w = (en / 2) * (i / n), yy = y - boy + (boy * i) / n; g.lineTo(x - w * 0.62, yy - 8); g.lineTo(x - w, yy); }
  g.closePath(); g.fill();
}
function cali(g, x, y, r, renk, tonlar, rng, kontur) {
  const p = []; for (let i = 0; i <= 9; i++) { const a = Math.PI + (Math.PI * i) / 9; p.push([x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * (0.75 + rng() * 0.35)]); }
  const yol = (c) => { c.moveTo(p[0][0], y + 12); for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [d, e] = p[i]; c.quadraticCurveTo((a + d) / 2, Math.min(b, e) - r * 0.22, d, e); } c.lineTo(p[9][0], y + 12); c.closePath(); };
  firca(g, yol, renk, tonlar, [x - r * 1.4, y - r, r * 2.8, r], 40, rng, { boy: 40, en: 18 });
  if (kontur) { g.strokeStyle = '#2e2420'; g.lineWidth = kontur; g.beginPath(); yol(g); g.stroke(); }
}
function mantar(g, x, y, s) {
  sekil(g, (c) => c.roundRect(x - 9 * s, y - 34 * s, 18 * s, 36 * s, 6 * s), { dolgu: '#e6d3b4', cizgi: 4 });
  sekil(g, (c) => { c.moveTo(x - 32 * s, y - 28 * s); c.bezierCurveTo(x - 30 * s, y - 78 * s, x + 30 * s, y - 78 * s, x + 32 * s, y - 28 * s); c.closePath(); }, { dolgu: '#a8433b', cizgi: 4 });
  g.fillStyle = '#f0dfc0'; for (const [a, b, r] of [[-12, -46, 6], [9, -54, 5], [16, -38, 4]]) { g.beginPath(); g.arc(x + a * s, y + b * s, r * s, 0, 7); g.fill(); }
}

const W = 1640, H = 2160, OX = -280, OY = -120; // tuvalden buyuk katmanlar: kamera payi
const UZAK = [
  ['orman-gok', 0.1, (g) => {
    const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#8f8a99'); s.addColorStop(0.4, '#c9bcae'); s.addColorStop(0.62, '#ead3a6'); s.addColorStop(1, '#b9a68f');
    g.fillStyle = s; g.fillRect(0, 0, W, H); const r = makeRng(5);
    firca(g, (c) => c.rect(0, 0, W, H), 'rgba(0,0,0,0)', ['#f6e2bb', '#a79db0', '#d9c6b4'], [-100, 0, W, H], 170, r, { boy: 420, en: 90, alfa: 0.1 });
    for (let i = 0; i < 17; i++) cam(g, r() * W, 1370 + r() * 40, 420 + r() * 420, 170 + r() * 90, 'rgba(150,143,155,.55)');
  }],
  ['orman-uzak', 0.28, (g) => { const r = makeRng(11);
    for (let i = 0; i < 12; i++) cam(g, i * 145 + r() * 70, 1450 + r() * 40, 560 + r() * 380, 210 + r() * 80, '#8c838f');
    for (let i = 0; i < 10; i++) govde(g, 40 + i * 172 + r() * 60, 46 + r() * 30, -20, 1480, '#7d717d', ['#948a96', '#6d616e'], r, { kok: 14 }); }],
  ['orman-orta', 0.55, (g) => { const r = makeRng(23);
    for (const [x, w] of [[90, 120], [420, 96], [1190, 110], [1500, 140]]) govde(g, x, w, -20, 1570, '#6e4f55', ['#8a6467', '#573c46', '#94756d'], r, { kok: 34, dal: 3, kontur: 3 });
    for (let i = 0; i < 9; i++) cali(g, 60 + i * 195, 1590 + r() * 20, 80 + r() * 45, '#6d6a4c', ['#87815a', '#55543f'], r, 3); }],
  ['orman-yakin', 1, (g) => { const r = makeRng(41);
    for (const [x, w] of [[300, 250], [1392, 290]]) govde(g, x, w, -20, 1700, '#7b3f38', ['#97544a', '#5b2c31', '#a8675a'], r, { kok: 90, dal: 2, kontur: 6 });
    const zemin = (c) => { c.moveTo(0, 1650); c.bezierCurveTo(400, 1605, 1100, 1615, W, 1660); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); };
    firca(g, zemin, '#75704a', ['#8f8757', '#5b5a3f', '#a3935c'], [0, 1600, W, 560], 260, r, { boy: 150, en: 30, alfa: 0.2 });
    g.strokeStyle = '#3b3027'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 1650); g.bezierCurveTo(400, 1605, 1100, 1615, W, 1660); g.stroke();
    firca(g, (c) => { c.moveTo(700, 1625); c.bezierCurveTo(640, 1760, 380, 1880, 300, H); c.lineTo(1340, H); c.bezierCurveTo(1230, 1880, 990, 1760, 930, 1625); c.closePath(); }, '#a37b59', ['#bd9569', '#835c46'], [250, 1600, 1150, 560], 120, r, { boy: 160, en: 24 });
    for (let i = 0; i < 70; i++) { const x = r() * W, y = 1660 + r() * 420; if (x > 480 && x < 1160) continue; g.strokeStyle = r() < 0.5 ? '#4c4a33' : '#a09858'; g.lineWidth = 5; g.beginPath(); for (const d of [-14, 0, 14]) { g.moveTo(x + d * 0.4, y); g.lineTo(x + d, y - 30 - r() * 16); } g.stroke(); }
    mantar(g, 470, 1736, 1.25); mantar(g, 530, 1752, 0.85); mantar(g, 1180, 1744, 1.1); }],
];

export function sis(ctx, y, h, alfa, kay, renk = '232,222,214') {
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const x = ((((i * 390 + kay) % 2340) + 2340) % 2340) - 630, rx = 430, ry = h * (0.7 + (i % 3) * 0.2);
    ctx.save(); ctx.translate(x, y + ((i * 53) % 70)); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(${renk},${alfa})`); g.addColorStop(1, `rgba(${renk},0)`);
    ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore();
  }
  ctx.restore();
}

/** El kamerasi: hafif titreme + verilen x,y,zoom,egim */
export function elKamera(t, { x = 0, y = 0, zoom = 1, egim = 0, titreme = 1 } = {}) {
  const s = Math.sin;
  return { zoom, x: x + titreme * (s(t * 1.7) * 7 + s(t * 4.3 + 1) * 3.2), y: y + titreme * (s(t * 2.1 + 2) * 6 + s(t * 5.1) * 2.6), egim: egim + titreme * (s(t * 1.3 + 0.5) * 0.0055) };
}
export function katmandaCiz(ctx, kam, p, fn) {
  ctx.save(); ctx.translate(540, 960); ctx.rotate(kam.egim); const z = 1 + (kam.zoom - 1) * (0.35 + 0.65 * p); ctx.scale(z, z); ctx.translate(-540 - kam.x * p, -960 - kam.y * p); fn(ctx); ctx.restore();
}
export function drawOrman(ctx, kam, t, { bulanik = 0 } = {}) {
  ctx.save(); if (bulanik) ctx.filter = `blur(${bulanik}px)`;
  UZAK.forEach(([ad, p, ciz], i) => {
    katmandaCiz(ctx, kam, p, () => ctx.drawImage(katman(ad, W, H, ciz), OX, OY));
    if (i === 1) katmandaCiz(ctx, kam, 0.4, () => sis(ctx, 1190, 330, 0.5, t * 22));
    if (i === 2) katmandaCiz(ctx, kam, 0.7, () => sis(ctx, 1400, 200, 0.5, -t * 30 + 300));
  });
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(-kam.x * 0.3, 0);
  [[-40, 170, 0.36], [250, 90, 0.24], [540, 210, 0.3]].forEach(([x, w, a], i) => {
    const al = a * (0.85 + 0.15 * Math.sin(t * 0.9 + i * 2)), g = ctx.createLinearGradient(0, 0, 0, 1500);
    g.addColorStop(0, `rgba(255,222,150,${al})`); g.addColorStop(1, 'rgba(255,222,150,0)'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x, -20); ctx.lineTo(x + w, -20); ctx.lineTo(x + w * 2.2 + 430, 1500); ctx.lineTo(x + 330, 1500); ctx.fill();
  });
  ctx.restore();
}

function taslar(g, x0, x1, y0, sira, rng) {
  const tk = ['#8d8587', '#7a7277', '#9c9490', '#6c666d'];
  for (let s = 0; s < sira; s++) {
    let x = x0 - rng() * 50; const h = 74, y = y0 + s * h;
    while (x < x1) { const w = 88 + rng() * 60; sekil(g, (c) => c.roundRect(x, y, w, h, 20), { dolgu: tk[(rng() * 4) | 0], golge: 'rgba(48,36,52,.32)', golgeYol: (c) => { c.rect(x, y + h - 18, w, 20); }, cizgi: 5, murekkep: '#2e2229' }); x += w; }
  }
}
/** Kuyu: agiz merkezi (x,y). arka(): kuyunun arkasindaki karakter; kenar(): arka tas kenarin ustune binenler (eller). */
export function drawKuyu(ctx, x, y, s = 1, { arka = null, kenar = null, isik = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const R = 285, r = 74, agac = '#7a4a39', agacG = '#5a3230';
  if (arka) arka(ctx);
  sekil(ctx, (c) => c.ellipse(0, 0, R, r, 0, 0, 7), { dolgu: '#8d8587', cizgi: 6 });
  sekil(ctx, (c) => c.ellipse(0, 4, R - 50, r - 24, 0, 0, 7), { dolgu: '#191420', cizgi: 5 });
  if (isik) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,232,150,${isik})`; ctx.beginPath(); ctx.ellipse(0, 6, R - 80, r - 32, 0, 0, 7); ctx.fill(); ctx.restore(); }
  if (kenar) kenar(ctx);
  // on duvar
  const duvar = (c) => { c.moveTo(-R, 0); c.bezierCurveTo(-R, r * 1.33, R, r * 1.33, R, 0); c.lineTo(R - 14, 300); c.bezierCurveTo(R - 40, 372, -R + 40, 372, -R + 14, 300); c.closePath(); };
  ctx.save(); ctx.beginPath(); duvar(ctx); ctx.fillStyle = '#7a7277'; ctx.fill(); ctx.clip(); taslar(ctx, -R, R, 6, 5, makeRng(3));
  const g = ctx.createLinearGradient(-R, 0, R, 0); g.addColorStop(0, 'rgba(255,214,140,.16)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,18,40,.5)'); ctx.fillStyle = g; ctx.fillRect(-R, -20, 2 * R, 420);
  ctx.fillStyle = '#6f7a45'; const m = makeRng(9); for (let i = 0; i < 20; i++) { ctx.beginPath(); ctx.ellipse(-R + m() * 2 * R, 322 + m() * 40, 40 + m() * 30, 18 + m() * 14, 0, 0, 7); ctx.fill(); }
  ctx.restore(); sekil(ctx, duvar, { cizgi: 6 });
  sekil(ctx, (c) => { c.ellipse(0, 0, R + 12, r + 10, 0, 0, Math.PI); c.ellipse(0, 4, R - 50, r - 24, 0, Math.PI, 0, true); c.closePath(); }, { dolgu: '#a39b98', cizgi: 6 });
  // direkler ve egri cati
  for (const k of [-1, 1]) sekil(ctx, (c) => { c.moveTo(k * 258 - 21, 12); c.lineTo(k * 240 - 18, -720); c.lineTo(k * 240 + 18, -720); c.lineTo(k * 258 + 21, 12); c.closePath(); }, { dolgu: agac, golge: agacG, golgeYol: (c) => c.rect(k * 250 + 4, -720, 60, 760), cizgi: 6 });
  const rr = makeRng(17);
  for (let i = 0; i < 4; i++) { const yy = -905 + i * 62, w = 190 + i * 62; sekil(ctx, (c) => { c.moveTo(-w + rr() * 12, yy); c.lineTo(w - rr() * 12, yy - 10 + rr() * 16); c.lineTo(w + 34, yy + 70); c.lineTo(-w - 34, yy + 66 + rr() * 12); c.closePath(); }, { dolgu: i % 2 ? '#8a5542' : '#77463a', golge: 'rgba(46,22,30,.35)', golgeYol: (c) => c.rect(-500, yy + 48, 1000, 40), cizgi: 6 }); }
  ctx.restore();
}

/** Kuyunun icine bakis; goz 0..1 karanliktaki bikkin gozler */
export function drawKuyuIci(ctx, t, { goz = 0, bak = [0, 0], isik = 0.2 } = {}) {
  ctx.fillStyle = '#4b444c'; ctx.fillRect(-100, -100, 1300, 2140);
  const rng = makeRng(77), hal = [[900, '#837b80'], [735, '#665f69'], [590, '#4a4452'], [470, '#322d3d'], [372, '#1f1b2a']];
  for (const [R, renk] of hal) {
    sekil(ctx, (c) => c.arc(540, 930, R, 0, 7), { dolgu: renk, cizgi: 6, murekkep: '#1a131e' });
    const n = Math.round(R / 34); ctx.strokeStyle = '#1a131e'; ctx.lineWidth = 5;
    for (let i = 0; i < n; i++) { const a = ((i + rng() * 0.5) / n) * 6.283; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * R, 930 + Math.sin(a) * R); ctx.lineTo(540 + Math.cos(a) * R * 0.83, 930 + Math.sin(a) * R * 0.83); ctx.stroke(); }
  }
  sekil(ctx, (c) => c.arc(540, 930, 300, 0, 7), { dolgu: '#0d0a14', cizgi: 0 });
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(470, 800, 40, 540, 930, 820); g.addColorStop(0, `rgba(255,226,150,${isik * 0.35})`); g.addColorStop(0.45, `rgba(255,214,140,${isik})`); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.fillRect(-100, -100, 1300, 2140); ctx.restore();
  if (goz > 0.02) for (const k of [-1, 1]) {
    const x = 540 + k * 78, y = 940, r = 66, ac = goz * 0.5;
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); ctx.beginPath(); ctx.rect(x - r, y + r * (0.55 - ac * 2 * 0.62), 2 * r, r * ac * 2.1); ctx.clip();
    ctx.fillStyle = '#f3efc0'; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.fillStyle = '#120d18'; ctx.beginPath(); ctx.arc(x + bak[0] * 26, y + 18 + bak[1] * 16, 11, 0, 7); ctx.fill(); ctx.restore();
    ctx.strokeStyle = '#6d6480'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x - r, y + r * (0.55 - ac * 1.24)); ctx.lineTo(x + r, y + r * (0.55 - ac * 1.24)); ctx.stroke();
  }
}

export function huzme(ctx, x1, y1, x2, y2, w1, w2, alfa = 0.3) {
  const a = Math.atan2(y2 - y1, x2 - x1), u = Math.hypot(x2 - x1, y2 - y1);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(x1, y1); ctx.rotate(a);
  const g = ctx.createLinearGradient(0, 0, u, 0); g.addColorStop(0, `rgba(255,240,180,${alfa})`); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(0, -w1); ctx.lineTo(u, -w2); ctx.lineTo(u, w2); ctx.lineTo(0, w1); ctx.fill(); ctx.restore();
}

/** Kayit cihazi cercevesi: koseler, REC, pil, kenar karartma, ince satirlar */
export function kameraArayuzu(ctx, t, { rec = true, karart = 0.5 } = {}) {
  ctx.save();
  const v = ctx.createRadialGradient(540, 930, 520, 540, 960, 1180); v.addColorStop(0, 'rgba(22,12,24,0)'); v.addColorStop(1, `rgba(22,12,24,${karart})`); ctx.fillStyle = v; ctx.fillRect(0, 0, 1080, 1920);
  ctx.fillStyle = 'rgba(20,10,20,.045)'; for (let y = 0; y < 1920; y += 6) ctx.fillRect(0, y, 1080, 2);
  ctx.strokeStyle = 'rgba(255,255,255,.88)'; ctx.lineWidth = 6; ctx.lineCap = 'square'; ctx.lineJoin = 'miter';
  for (const [x, y, a, b] of [[64, 150, 1, 1], [1016, 150, -1, 1], [64, 1770, 1, -1], [1016, 1770, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x + a * 84, y); ctx.lineTo(x, y); ctx.lineTo(x, y + b * 84); ctx.stroke(); }
  if (rec && t % 1 < 0.62) { ctx.fillStyle = '#e5322d'; ctx.beginPath(); ctx.arc(116, 206, 17, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.font = '900 38px RCBlack, sans-serif'; ctx.textBaseline = 'middle'; ctx.fillText('REC', 146, 208);
  ctx.lineWidth = 5; ctx.strokeRect(882, 188, 78, 38); ctx.fillRect(963, 199, 8, 16); for (let i = 0; i < 2; i++) ctx.fillRect(890 + i * 23, 196, 17, 22);
  ctx.restore();
}

let pzr = null;
/** Bant paraziti: guc 0..1 */
export function parazit(ctx, t, guc = 1) {
  if (guc <= 0) return;
  if (!pzr) { pzr = document.createElement('canvas'); pzr.width = 180; pzr.height = 320; }
  const g = pzr.getContext('2d'), k = Math.floor(t * 24), r = makeRng(900 + k * 17), im = g.createImageData(180, 320);
  for (let y = 0; y < 320; y++) { const bant = r() < 0.12 ? 60 : 0; for (let x = 0; x < 180; x++) { const i = (y * 180 + x) * 4, v = 40 + r() * 165 + bant; im.data[i] = v; im.data[i + 1] = v; im.data[i + 2] = v + 10; im.data[i + 3] = 255; } }
  g.putImageData(im, 0, 0); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = clamp01(guc); ctx.drawImage(pzr, 0, 0, 1080, 1920);
  ctx.globalAlpha = 0.5 * guc; ctx.fillStyle = '#17141c'; for (let i = 0; i < 4; i++) ctx.fillRect(0, r() * 1900, 1080, 14 + r() * 60); ctx.restore();
}

// ------------------------------------------------------------------ gece golu
const GOL = [
  ['gol-gok', 0.08, (g) => { const r = makeRng(61), s = g.createLinearGradient(0, 0, 0, 1250); s.addColorStop(0, '#141c30'); s.addColorStop(0.55, '#2b4666'); s.addColorStop(1, '#6fa0b8'); g.fillStyle = s; g.fillRect(0, 0, W, H);
    firca(g, (c) => c.rect(0, 0, W, 1250), 'rgba(0,0,0,0)', ['#3b5d80', '#1b2740', '#7fb0c4'], [-100, 0, W, 1250], 110, r, { boy: 460, en: 80, alfa: 0.12 });
    g.fillStyle = '#dcecf2'; for (let i = 0; i < 70; i++) { g.globalAlpha = 0.3 + r() * 0.6; g.beginPath(); g.arc(r() * W, r() * 760, 1.5 + r() * 2.6, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = 'rgba(214,234,240,.14)'; g.beginPath(); g.arc(1120, 430, 170, 0, 7); g.fill(); g.fillStyle = '#eef3dc'; g.beginPath(); g.arc(1120, 430, 82, 1.1, 4.4); g.arc(1158, 412, 74, 4.0, 1.42, true); g.closePath(); g.fill(); }],
  ['gol-dag', 0.2, (g) => { const r = makeRng(67); g.fillStyle = '#5b86a0'; g.beginPath(); g.moveTo(0, 1010); for (let x = 0; x <= W; x += 164) g.quadraticCurveTo(x + 82, 900 - r() * 170, x + 164, 990 + r() * 40); g.lineTo(W, 1320); g.lineTo(0, 1320); g.fill();
    for (let i = 0; i < 26; i++) cam(g, i * 66 + r() * 30, 1240, 210 + r() * 170, 100 + r() * 40, '#3f6580'); }],
  ['gol-cam', 0.42, (g) => { const r = makeRng(71); for (let i = 0; i < 17; i++) { const x = i * 100 + r() * 40, k = Math.abs(x - W / 2) / (W / 2); cam(g, x, 1275, 210 + k * 520 + r() * 90, 130 + r() * 60, '#20364c'); }
    const s = g.createLinearGradient(0, 1262, 0, H); s.addColorStop(0, '#6d9db5'); s.addColorStop(0.14, '#3c627f'); s.addColorStop(1, '#15243a'); g.fillStyle = s; g.fillRect(0, 1262, W, H - 1262);
    firca(g, (c) => c.rect(0, 1262, W, H), 'rgba(0,0,0,0)', ['#8fc0d2', '#1a2c45', '#4f7b96'], [-100, 1275, W, 760], 150, r, { boy: 300, en: 12, alfa: 0.22 }); }],
];
/** Gece golu. onde(): su ile iskele arasindaki sey (yaratik). iskele:false ile iskele cizilmez. */
export function drawGeceGolu(ctx, kam, t, { onde = null, iskele = true } = {}) {
  GOL.forEach(([ad, p, ciz], i) => { katmandaCiz(ctx, kam, p, () => ctx.drawImage(katman(ad, W, H, ciz), OX, OY)); if (i === 1) katmandaCiz(ctx, kam, 0.3, () => sis(ctx, 1110, 190, 0.34, t * 20, '176,214,228')); });
  katmandaCiz(ctx, kam, 0.5, () => { ctx.strokeStyle = 'rgba(206,232,238,.42)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; const r = makeRng(83);
    for (let i = 0; i < 20; i++) { const y = 1165 + i * 30, x = 100 + r() * 880 + Math.sin(t * 0.9 + i) * 14, u = 24 + r() * 70; ctx.beginPath(); ctx.moveTo(x - u, y); ctx.lineTo(x + u, y); ctx.stroke(); } });
  if (onde) katmandaCiz(ctx, kam, 0.75, () => onde(ctx));
  katmandaCiz(ctx, kam, 0.8, () => sis(ctx, 1290, 120, 0.26, -t * 34, '176,214,228'));
  if (iskele) katmandaCiz(ctx, kam, 1, () => drawIskele(ctx));
}
export function drawIskele(ctx, y0 = 1500) {
  const r = makeRng(97);
  for (const k of [-1, 1]) sekil(ctx, (c) => c.rect(540 + k * 330 - 26, y0 - 90, 52, 700), { dolgu: '#3b3444', cizgi: 6 });
  for (let i = 0; i < 9; i++) { const y = y0 + i * 62, w = 350 + i * 44; sekil(ctx, (c) => { c.moveTo(540 - w + r() * 16, y); c.lineTo(540 + w - r() * 16, y + r() * 6); c.lineTo(540 + w + 34, y + 56); c.lineTo(540 - w - 34, y + 58); c.closePath(); }, { dolgu: ['#5b4c57', '#4f4350', '#66545c'][i % 3], golge: 'rgba(20,18,36,.35)', golgeYol: (c) => c.rect(-400, y + 40, 2000, 30), cizgi: 6 }); }
}
/** Golden cikan iri yaratik: cik 0..1 yukselme, kapak 0..1, bak [x,y] */
export function drawGolYaratigi(ctx, x, y, s = 1, { cik = 1, kapak = 0.45, bak = [0, 0], t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.rect(-600, -1200, 1200, 1210); ctx.clip(); ctx.translate(0, 470 * (1 - cik));
  const yol = (c) => { c.moveTo(-250, 60); c.bezierCurveTo(-260, -260, -190, -420, 0, -430); c.bezierCurveTo(190, -420, 260, -260, 250, 60); c.closePath(); };
  for (const k of [-1, 1]) sekil(ctx, (c) => { c.moveTo(k * 90, -400); c.quadraticCurveTo(k * 120, -500, k * 190, -520); c.quadraticCurveTo(k * 178, -420, k * 160, -350); c.closePath(); }, { dolgu: '#33505a', cizgi: 6 });
  sekil(ctx, yol, { dolgu: '#3f6468', golge: '#294650', cizgi: 7, golgeYol: (c) => { c.moveTo(90, -440); c.bezierCurveTo(170, -260, 150, -90, 130, 80); c.lineTo(320, 80); c.lineTo(320, -440); c.closePath(); } });
  ctx.fillStyle = '#5b8a78'; for (const [a, b, q] of [[-150, -130, 22], [-110, -60, 14], [-176, -40, 16], [60, -372, 15], [-40, -390, 11]]) { ctx.beginPath(); ctx.ellipse(a, b, q * 1.3, q, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#6f8f4c'; ctx.lineWidth = 13; ctx.lineCap = 'round'; for (const [a, u] of [[-120, 120], [-70, 70], [130, 100]]) { ctx.beginPath(); ctx.moveTo(a, -385); ctx.quadraticCurveTo(a - 22 + Math.sin(t * 2 + a) * 6, -340, a - 8, -385 + u); ctx.stroke(); }
  for (const k of [-1, 1]) { const r = 78, ex = k * 80, ey = -240; sekil(ctx, (c) => c.arc(ex, ey, r, 0, 7), { dolgu: '#f4efbe', cizgi: 6 }); ctx.save(); ctx.beginPath(); ctx.arc(ex, ey, r - 2, 0, 7); ctx.clip();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex + bak[0] * 40, ey + 12 + bak[1] * 34, 13, 0, 7); ctx.fill(); const ky = ey - r + 2 * r * kapak; ctx.fillStyle = '#33525a'; ctx.fillRect(ex - r, ey - r, 2 * r, ky - ey + r); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(ex - r, ky); ctx.lineTo(ex + r, ky); ctx.stroke(); ctx.restore(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-66, -104); ctx.quadraticCurveTo(0, -120, 66, -104); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = 'rgba(214,238,242,.7)'; ctx.lineWidth = 7; if (cik > 0.03) for (const q of [0, 1]) { ctx.beginPath(); ctx.ellipse(0, 8, 270 * Math.min(1, cik + 0.35) + q * 60 + Math.sin(t * 3) * 6, 20 + q * 12, 0, 0, 3.14); ctx.stroke(); } ctx.restore();
}

// ------------------------------------------------------------------ kulube ici
/** Kulube ici: kapi 0..1 acilir (solda), pencerede(ctx): pencereden gorunen sey. gece: disarisi karanlik. */
export function drawKulubeIci(ctx, kam, t, { kapi = 0, pencerede = null, gece = true } = {}) {
  const dis = (g, x, y, w, h) => { const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, gece ? '#1b2942' : '#c9bcae'); s.addColorStop(1, gece ? '#5b88a2' : '#ead3a6'); g.fillStyle = s; g.fillRect(x, y, w, h); const r = makeRng(103); for (let i = 0; i < 7; i++) cam(g, x + r() * w, y + h, h * (0.35 + r() * 0.35), w * 0.3, gece ? '#2a4660' : '#8c838f'); };
  katmandaCiz(ctx, kam, 0.6, () => { ctx.save(); ctx.beginPath(); ctx.rect(560, 520, 420, 420); ctx.rect(20, 470, 420, 1060); ctx.clip(); dis(ctx, 540, 500, 460, 460); dis(ctx, 0, 450, 460, 1090); if (pencerede) { ctx.save(); ctx.beginPath(); ctx.rect(560, 520, 420, 420); ctx.clip(); pencerede(ctx); ctx.restore(); } ctx.restore(); });
  const duvar = katman('kulube', W, H, (g) => {
    const r = makeRng(107);
    for (let i = 0; i < 19; i++) { const y = i * 92; firca(g, (c) => c.rect(0, y, W, 92), ['#8a5a3c', '#7d4f37', '#946343'][i % 3], ['#a57349', '#6b4130', '#b07f52'], [-80, y, W, 92], 34, r, { boy: 300, en: 16, alfa: 0.22 }); g.strokeStyle = '#3a2220'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + (r() - 0.5) * 8); g.stroke(); for (let k = 0; k < 3; k++) { const x = r() * W; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 92); g.stroke(); } }
    firca(g, (c) => c.rect(0, 1650, W, H), '#5e3a30', ['#7a4d3a', '#472a28'], [-80, 1650, W, 510], 90, r, { boy: 420, en: 22, alfa: 0.25 }); g.strokeStyle = '#2c1a1c'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 1650); g.lineTo(W, 1650); g.stroke();
    g.lineWidth = 4; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(W / 2 + i * 120, 1650); g.lineTo(W / 2 + i * 260, H); g.stroke(); }
    // raf: kavanozlar ve kitaplar
    sekil(g, (c) => c.rect(860, 520, 420, 26), { dolgu: '#5b3429', cizgi: 6 }); let x = 880; for (const [w, h, c0] of [[54, 84, '#5f7d63'], [40, 100, '#a8433b'], [34, 92, '#3d4a63'], [58, 70, '#c99c63'], [44, 96, '#7a5a7c'], [62, 78, '#6e8f96']]) { sekil(g, (c) => c.roundRect(x, 520 - h, w, h, 8), { dolgu: c0, golge: 'rgba(40,20,30,.3)', golgeYol: (c) => c.rect(x + w * 0.66, 400, w, 140), cizgi: 5 }); x += w + 8; }
    g.globalCompositeOperation = 'destination-out'; g.fillRect(860 - 0, 660, 360, 360); g.fillRect(330, 610, 350, 1040); g.globalCompositeOperation = 'source-over';
    const cerceve = (a, b, w, h) => { g.strokeStyle = INK; g.lineWidth = 42; g.strokeRect(a, b, w, h); g.strokeStyle = '#6b3f30'; g.lineWidth = 30; g.strokeRect(a, b, w, h); };
    cerceve(860, 660, 360, 360); g.strokeStyle = INK; g.lineWidth = 24; g.beginPath(); g.moveTo(1040, 660); g.lineTo(1040, 1020); g.moveTo(860, 840); g.lineTo(1220, 840); g.stroke(); g.strokeStyle = '#6b3f30'; g.lineWidth = 13; g.stroke();
    sekil(g, (c) => c.rect(826, 1030, 428, 30), { dolgu: '#8a5a3c', cizgi: 6 }); cerceve(330, 610, 350, 1040); g.fillStyle = '#5e3a30'; g.fillRect(352, 1654, 306, 26);
  });
  katmandaCiz(ctx, kam, 1, () => {
    ctx.drawImage(duvar, OX, OY);
    // kapi kanadi: mentese solda
    const g = 350 * (1 - kapi * 0.82), kx = 50; sekil(ctx, (c) => { c.moveTo(kx, 490); c.lineTo(kx + g, 490 + kapi * 46); c.lineTo(kx + g, 1530 + kapi * 60); c.lineTo(kx, 1530); c.closePath(); }, { dolgu: '#6f3f31', golge: 'rgba(40,18,28,.35)', golgeYol: (c) => { c.rect(kx + g * 0.3, 480, g * 0.05, 1120); c.rect(kx + g * 0.64, 480, g * 0.05, 1120); c.rect(kx, 760, g, 14); c.rect(kx, 1260, g, 14); }, cizgi: 7 });
    sekil(ctx, (c) => c.arc(kx + g * 0.86, 1040, 15, 0, 7), { dolgu: '#d9a441', cizgi: 5 });
    // tavan lambasi
    const sal = Math.sin(t * 1.1) * 0.03; ctx.save(); ctx.translate(560, -20); ctx.rotate(sal); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 300); ctx.stroke(); sekil(ctx, (c) => c.ellipse(0, 372, 30, 32, 0, 0, 7), { dolgu: '#ffe9a6', cizgi: 5 }); sekil(ctx, (c) => { c.moveTo(-34, 292); c.lineTo(34, 292); c.lineTo(104, 366); c.lineTo(-104, 366); c.closePath(); }, { dolgu: '#4f7060', golge: '#36504a', golgeYol: (c) => c.rect(30, 280, 90, 100), cizgi: 6 }); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const q = ctx.createRadialGradient(560, 380, 30, 560, 620, 1000); q.addColorStop(0, 'rgba(255,214,130,.5)'); q.addColorStop(0.5, 'rgba(255,186,100,.16)'); q.addColorStop(1, 'rgba(255,180,90,0)'); ctx.fillStyle = q; ctx.fillRect(-300, -200, 1700, 2300); ctx.restore();
  });
}
/** Ondeki masa: ustunde esya(ctx) (masa ustu y=0) */
export function drawMasa(ctx, x, y, w = 760, ustunde = null) {
  ctx.save(); ctx.translate(x, y);
  for (const k of [-1, 1]) sekil(ctx, (c) => c.rect(k * (w / 2 - 62) - 27, 30, 54, 560), { dolgu: '#6b3f30', cizgi: 6 });
  sekil(ctx, (c) => { c.moveTo(-w / 2 + 46, -34); c.lineTo(w / 2 - 46, -34); c.lineTo(w / 2, 34); c.lineTo(-w / 2, 34); c.closePath(); }, { dolgu: '#a8714a', cizgi: 6 });
  sekil(ctx, (c) => c.rect(-w / 2, 34, w, 40), { dolgu: '#7d4f37', cizgi: 6 }); if (ustunde) ustunde(ctx); ctx.restore();
}
/** Ince belli cay bardagi; (x,y) taban ortasi. dolu 0..1 */
export function drawCay(ctx, x, y, s = 1, { t = 0, dolu = 0.8, tabak = true } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (tabak) sekil(ctx, (c) => c.ellipse(0, 3, 46, 12, 0, 0, 7), { dolgu: '#f3ead8', cizgi: 4.5 });
  const bardak = (c) => { c.moveTo(-23, 0); c.bezierCurveTo(-32, -24, -14, -38, -17, -52); c.quadraticCurveTo(-26, -70, -25, -88); c.lineTo(25, -88); c.quadraticCurveTo(26, -70, 17, -52); c.bezierCurveTo(14, -38, 32, -24, 23, 0); c.closePath(); };
  ctx.save(); ctx.beginPath(); bardak(ctx); ctx.fillStyle = 'rgba(238,244,240,.75)'; ctx.fill(); ctx.clip(); ctx.fillStyle = '#b5451f'; ctx.fillRect(-40, -84 * dolu, 80, 90); ctx.fillStyle = 'rgba(255,190,120,.5)'; ctx.fillRect(-15, -84 * dolu, 7, 80); ctx.restore(); sekil(ctx, bardak, { cizgi: 4.5 });
  ctx.strokeStyle = 'rgba(255,248,235,.5)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const k of [-1, 1]) { ctx.beginPath(); for (let i = 0; i <= 8; i++) { const yy = -100 - i * 11, xx = k * 10 + Math.sin(i * 0.8 + t * 3 + k) * 7; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  ctx.restore();
}

let tonK = null;
/** Karakteri ortam isigina boyar (gece mavisi vb.): ciz(ctx) ayri tuvalde cizilir, ustune renk serilir. */
export function tonla(ctx, ciz, { renk = '#1d3a63', alfa = 0.34 } = {}) {
  if (!tonK) { tonK = document.createElement('canvas'); tonK.width = 1080; tonK.height = 1920; }
  const g = tonK.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920); g.save(); g.lineCap = g.lineJoin = 'round'; g.setTransform(ctx.getTransform()); ciz(g); g.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = alfa; g.fillStyle = renk; g.fillRect(0, 0, 1080, 1920); g.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(tonK, 0, 0); ctx.restore();
}
/** Karanlikta yanan alin feneri parlamasi; (x,y) fenerin ekrandaki yeri */
export function fenerIsigi(ctx, x, y, r = 120, guc = 0.8) {
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, `rgba(255,246,196,${guc})`); g.addColorStop(0.25, `rgba(255,232,160,${guc * 0.5})`); g.addColorStop(1, 'rgba(255,226,150,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
