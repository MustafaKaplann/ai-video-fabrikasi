// engine/gizemli-kasaba.js — "gizemli-kasaba" tarzi: el kamerali gizem komedisi (2B canvas)
// Karakter cizimi, yuz ifadeleri, adimli (12 cizim/sn) zaman ve el yazisi harfleri.
import { makeRng, clamp01, lerp, ease2D } from './tarih.js';
export { makeRng, clamp01, lerp, ease2D };

export const INK = '#1d1216';
export const KASABA = {
  ten: '#f0bd97', tenGolge: '#d5946f', burun: '#e59a7c', sac: '#2b2230', sacIsik: '#574663', kas: '#43303f',
  ust: '#e9b12f', ustGolge: '#bd7f22', ustIsik: '#f7d263',
  pantolon: '#3d4a63', bot: '#7d3a33', botGolge: '#5a2729', kayis: '#6b3f35', karton: '#c99c63', kartonGolge: '#a2743f',
};

/** Kisiler: renk + ozellik. sacTip: daginik|yazma|kisa, ust: yagmurluk|hirka, boy: yetiskin icin ek govde (px) */
export const KISILER = {
  tuna: { ...KASABA, sacTip: 'daginik', ustTip: 'yagmurluk', fener: true, boy: 0, kafaOlcek: 1 },
  pervin: { ...KASABA, ten: '#ecba95', tenGolge: '#cf9069', burun: '#df9478', sac: '#b9b1ae', kas: '#8d817f', sacTip: 'yazma', yazma: '#f1e4cd', yazmaGolge: '#cdb594', desen: '#b8433f',
    ustTip: 'hirka', ust: '#8f4150', ustGolge: '#672c40', ustIsik: '#b25f68', gomlek: '#ead9bd', etek: '#3f5b50', etekGolge: '#2b4140', terlik: '#c98a3d', gozluk: true, fener: false, boy: 78, kafaOlcek: 0.95 },
};
/** Yeni kisi: var olan birinden turet. Ornek: yeniKisi('tuna', { sacTip: 'kisa', biyik: true, ust: '#4d6a8a', ... }) */
export const yeniKisi = (temel, degisen = {}) => ({ ...KISILER[temel], ...degisen });
let A = KISILER.tuna; // o an cizilen kisi

/** Pozdan poza oyunculuk: surekli zamani saniyede fps cizime yuvarlar. */
export const adim = (t, fps = 12) => Math.floor(t * fps + 1e-4) / fps;
export const kare = (t, a, b, fn = ease2D.outBack) => fn(clamp01((t - a) / (b - a)));

export function sekil(ctx, yol, { dolgu, golge = null, golgeYol = null, cizgi = 6, murekkep = INK } = {}) {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); yol(ctx);
  if (dolgu) { ctx.fillStyle = dolgu; ctx.fill(); }
  if (golge && golgeYol) {
    ctx.save(); ctx.clip(); ctx.beginPath(); golgeYol(ctx); ctx.fillStyle = golge; ctx.fill(); ctx.restore();
    ctx.beginPath(); yol(ctx);
  }
  if (cizgi > 0) { ctx.strokeStyle = murekkep; ctx.lineWidth = cizgi; ctx.stroke(); }
  ctx.restore();
}

export function el(ctx, x, y, aci = 0, poz = 'yumruk') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  const S = { dolgu: A.ten, cizgi: 5 };
  if (poz === 'acik') {
    for (const [a, u] of [[-0.55, 44], [0, 50], [0.55, 44]]) {
      ctx.save(); ctx.rotate(a);
      sekil(ctx, (c) => c.roundRect(-10, -u, 20, u, 10), S); ctx.restore();
    }
    ctx.save(); ctx.rotate(1.7); sekil(ctx, (c) => c.roundRect(-10, -38, 20, 38, 10), S); ctx.restore();
    sekil(ctx, (c) => c.ellipse(0, 0, 25, 24, 0, 0, 7), { dolgu: A.ten, cizgi: 0 });
    ctx.beginPath(); ctx.arc(0, 0, 25, 0.5, 2.7); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  } else {
    sekil(ctx, (c) => c.roundRect(-27, -22, 54, 46, 20), S);
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    for (const dx of [-9, 9]) { ctx.beginPath(); ctx.moveTo(dx, -20); ctx.lineTo(dx, -2); ctx.stroke(); }
  }
  ctx.restore();
}

function kol(ctx, ox, oy, h, parca = 'hepsi') {
  if (!h) return;
  if (parca === 'el') { el(ctx, h.x, h.y, h.aci ?? 0, h.poz); return; }
  const mx = (ox + h.x) / 2 + (h.dirsek?.[0] ?? 0), my = (oy + h.y) / 2 + (h.dirsek?.[1] ?? 40);
  const yol = () => { ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo(mx, my, h.x, h.y); };
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 58; yol(); ctx.stroke();
  ctx.strokeStyle = A.ust; ctx.lineWidth = 47; yol(); ctx.stroke();
  if (parca !== 'kol') el(ctx, h.x, h.y, h.aci ?? 0, h.poz);
}

function goz(ctx, x, y, r, o, kapak, altKapak) {
  sekil(ctx, (c) => c.arc(x, y, r, 0, 7), { dolgu: '#fffdf6', cizgi: 5 });
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 1, 0, 7); ctx.clip();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + o.bak[0] * r * 0.6, y + o.bak[1] * r * 0.6, o.bebek ?? 8.5, 0, 7); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = INK;
  if (kapak > 0.02) {
    const ky = y - r + 2 * r * kapak;
    ctx.fillStyle = A.tenGolge; ctx.fillRect(x - r - 4, y - r - 4, 2 * r + 8, ky - y + r + 4);
    ctx.beginPath(); ctx.moveTo(x - r, ky); ctx.lineTo(x + r, ky); ctx.stroke();
  }
  if (altKapak > 0.02) {
    const ky = y + r - 2 * r * altKapak;
    ctx.fillStyle = A.ten; ctx.fillRect(x - r - 4, ky, 2 * r + 8, 2 * r);
    ctx.beginPath(); ctx.moveTo(x - r, ky); ctx.quadraticCurveTo(x, ky - 7, x + r, ky); ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
}

function agiz(ctx, x, y, { ac = 0, en = 46, kivrim = 0, dis = false } = {}) {
  ctx.lineCap = 'round'; ctx.strokeStyle = INK;
  if (dis) {
    sekil(ctx, (c) => c.roundRect(x - en, y - 15, en * 2, 32, 13), { dolgu: '#fff8ea', cizgi: 5 });
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - en, y); ctx.lineTo(x + en, y);
    for (let i = -1; i <= 1; i++) { ctx.moveTo(x + i * en * 0.5, y - 14); ctx.lineTo(x + i * en * 0.5, y + 16); }
    ctx.stroke(); return;
  }
  if (ac < 0.12) {
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - en * 0.8, y); ctx.quadraticCurveTo(x, y + kivrim, x + en * 0.8, y); ctx.stroke(); return;
  }
  const w = en * (1 - ac * 0.22), h = 14 + ac * 52;
  const yol = (c) => { c.moveTo(x - w, y - 8); c.quadraticCurveTo(x, y - 18, x + w, y - 8); c.bezierCurveTo(x + w, y + h, x - w, y + h, x - w, y - 8); };
  sekil(ctx, yol, { dolgu: '#5a1f28', cizgi: 0 });
  ctx.save(); ctx.beginPath(); yol(ctx); ctx.clip();
  ctx.fillStyle = '#d8696a'; ctx.beginPath(); ctx.ellipse(x, y + h * 0.78, w * 0.62, h * 0.32, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff8ea'; ctx.fillRect(x - w * 0.7, y - 20, w * 1.4, 17); ctx.restore();
  sekil(ctx, yol, { cizgi: 5 });
}

/** Kafa: merkez (0,0), yaricap ~150. o: yon(-1..1), bak[x,y], kapak, altKapak, kas[sol,sag], kasAci, agiz{}, lamba */
export function kafaCiz(ctx, o = {}) {
  const f = (o.yon ?? 0), K = A;
  const oz = { bak: [0, 0], kapak: 0, altKapak: 0, kas: [0, 0], kasAci: 0, ...o };
  // arka sac: tek yone savrulan daginik tutamlar
  const as = (o.asagi ?? 0) * 26;
  const tutam = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i += 2) c.quadraticCurveTo(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]); c.closePath(); };
  if (K.sacTip === 'daginik') {
    sekil(ctx, (c) => tutam(c, [[-150, 56], [-172, 30], [-190, 34], [-172, 4], [-166, -14], [-186, -30], [-206, -28], [-178, -66], [-160, -84], [-176, -112], [-194, -118], [-150, -146], [-120, -150], [-122, -178], [-140, -196],
    [-84, -196], [-48, -172], [-36, -206], [-52, -230], [10, -222], [36, -176], [62, -196], [62, -216], [104, -184], [112, -142], [140, -146], [154, -160], [168, -116], [156, -84], [180, -78], [198, -86], [192, -44], [164, -18], [178, 6], [188, 8], [172, 38], [150, 56]]), { dolgu: K.sac, cizgi: 6 });
  } else if (K.sacTip === 'yazma') {
    sekil(ctx, (c) => { c.moveTo(-40, 150); c.bezierCurveTo(-190, 150, -186, 40, -178, -30); c.bezierCurveTo(-176, -210, 176, -210, 178, -30); c.bezierCurveTo(186, 40, 190, 150, 40, 150); c.closePath(); },
      { dolgu: K.yazma, golge: K.yazmaGolge, cizgi: 6, golgeYol: (c) => { c.moveTo(126, -190); c.bezierCurveTo(150, -40, 150, 90, 60, 170); c.lineTo(240, 170); c.lineTo(240, -190); c.closePath(); } });
  } else {
    sekil(ctx, (c) => tutam(c, [[-158, 20], [-176, -168], [-20, -176], [30, -206], [70, -170], [180, -150], [158, 20]]), { dolgu: K.sac, cizgi: 6 });
  }
  if (K.sacTip !== 'yazma')
  for (const s of [-1, 1]) {
    sekil(ctx, (c) => c.ellipse(s * 150 - f * 16, 26, 27, 33, 0, 0, 7), { dolgu: K.ten, cizgi: 6 });
    ctx.beginPath(); ctx.arc(s * 152 - f * 16, 28, 13, s > 0 ? -1.2 : 1.9, s > 0 ? 1.4 : 4.4); ctx.strokeStyle = K.tenGolge; ctx.lineWidth = 5; ctx.stroke();
  }
  const yuz = (c) => { c.moveTo(-146, -20); c.bezierCurveTo(-150, -150, 150, -150, 146, -20); c.bezierCurveTo(156, 92, 88, 142, 0, 142); c.bezierCurveTo(-88, 142, -156, 92, -146, -20); };
  sekil(ctx, yuz, { dolgu: K.ten, golge: K.tenGolge, cizgi: 6, golgeYol: (c) => { c.moveTo(112, -150); c.bezierCurveTo(118, 40, 106, 96, 20, 150); c.lineTo(200, 170); c.lineTo(200, -150); c.closePath(); } });
  // yanak
  ctx.fillStyle = 'rgba(222,108,88,0.28)';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 92 + f * 34, 62, 26, 16, 0, 0, 7); ctx.fill(); }
  // kahkul
  ctx.save(); ctx.beginPath(); yuz(ctx); ctx.clip();
  ctx.translate(f * 18, as);
  if (K.sacTip === 'daginik')
  sekil(ctx, (c) => { c.moveTo(-220, 6); c.lineTo(-138, 4); c.quadraticCurveTo(-134, -40, -104, -74); c.quadraticCurveTo(-92, -62, -78, -60); c.quadraticCurveTo(-76, -84, -50, -98); c.quadraticCurveTo(-36, -78, -14, -76); c.quadraticCurveTo(-8, -96, 26, -100);
    c.quadraticCurveTo(48, -78, 76, -72); c.quadraticCurveTo(76, -86, 92, -88); c.quadraticCurveTo(126, -48, 134, 4); c.lineTo(220, 6); c.lineTo(220, -260); c.lineTo(-220, -260); c.closePath(); }, { dolgu: K.sac, cizgi: 6 });
  else if (K.sacTip === 'kisa') sekil(ctx, (c) => { c.moveTo(-220, 0); c.lineTo(-138, -6); c.quadraticCurveTo(-130, -78, -60, -92); c.quadraticCurveTo(30, -70, 104, -86); c.quadraticCurveTo(130, -50, 138, -6); c.lineTo(220, 0); c.lineTo(220, -260); c.lineTo(-220, -260); c.closePath(); }, { dolgu: K.sac, cizgi: 6 });
  else {
    sekil(ctx, (c) => { c.moveTo(-150, -20); c.quadraticCurveTo(-70, -60, 0, -112); c.quadraticCurveTo(70, -60, 150, -20); c.lineTo(150, -260); c.lineTo(-150, -260); c.closePath(); }, { dolgu: K.sac, cizgi: 5 });
    sekil(ctx, (c) => { c.moveTo(-240, 10); c.quadraticCurveTo(-134, -98, 0, -106); c.quadraticCurveTo(134, -98, 240, 10); c.lineTo(240, -260); c.lineTo(-240, -260); c.closePath(); }, { dolgu: K.yazma, cizgi: 6 });
  }
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(-200, -40, 400, 260); ctx.clip(); ctx.beginPath(); yuz(ctx); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  if (K.sacTip !== 'yazma') { ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, 400, 134); ctx.clip(); ctx.beginPath(); yuz(ctx); ctx.strokeStyle = K.sac; ctx.lineWidth = 14; ctx.stroke(); ctx.restore(); }
  if (K.sacTip === 'yazma') {
    for (const [a, b] of [[-118, -112], [-62, -150], [0, -128], [62, -152], [118, -114], [-160, -44], [162, -46], [-160, 40]]) {
      ctx.fillStyle = K.desen; for (let q = 0; q < 5; q++) { ctx.beginPath(); ctx.arc(a + Math.cos(q * 1.257) * 8, b + as * 0.5 + Math.sin(q * 1.257) * 8, 5, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#e8b53c'; ctx.beginPath(); ctx.arc(a, b + as * 0.5, 4, 0, 7); ctx.fill();
    }
    ctx.fillStyle = K.desen; for (let q = -5; q <= 5; q++) { ctx.beginPath(); ctx.arc(f * 18 + q * 24, -100 + Math.pow(Math.abs(q) / 5, 1.8) * 62 + as, 5.5, 0, 7); ctx.fill(); }
  }
  if (K.sacTip === 'daginik') {
    ctx.strokeStyle = K.sacIsik; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (const [a, b, c1, d] of [[-104, -164, -84, -146], [-22, -204, -2, -168], [72, -188, 82, -160]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c1, d); ctx.stroke(); }
  }
  if (K.fener) {
  ctx.save(); ctx.translate(0, -16 + as * 0.8);
  // alin feneri
  sekil(ctx, (c) => { c.moveTo(-152, -58); c.quadraticCurveTo(0, -136, 152, -58); c.lineTo(150, -84); c.quadraticCurveTo(0, -164, -150, -84); c.closePath(); }, { dolgu: K.kayis, cizgi: 5 });
  sekil(ctx, (c) => c.ellipse(f * 46, -112, 41, 37, 0, 0, 7), { dolgu: '#59606c', cizgi: 6 });
  sekil(ctx, (c) => c.ellipse(f * 50, -111, 27, 24, 0, 0, 7), { dolgu: o.lamba === false ? '#8d99a0' : '#fff6c4', cizgi: 4 });
  ctx.restore();
  }
  // gozler
  const ex = f * 40, ey = 8 + as, r = 50;
  goz(ctx, -r + 2 + ex, ey, r, oz, oz.kapak, oz.altKapak); goz(ctx, r - 2 + ex, ey, r, oz, oz.kapakSag ?? oz.kapak, oz.altKapak);
  if (K.gozluk) {
    ctx.strokeStyle = '#6a4a35'; ctx.lineWidth = 9;
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(ex + k * 52, ey + 2, 53, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ex + k * 105, ey); ctx.lineTo(k * 146, ey - 12); ctx.stroke(); }
  }
  // kaslar
  ctx.strokeStyle = K.kas; ctx.lineWidth = 14; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    const ky = -54 - (K.gozluk ? 14 : 0) + as - (s < 0 ? oz.kas[0] : oz.kas[1]) * 18, a = oz.kasAci * s;
    ctx.beginPath(); ctx.moveTo(s * 82 + ex, ky - a * 18); ctx.quadraticCurveTo(s * 54 + ex, ky - 8, s * 24 + ex, ky + a * 18); ctx.stroke();
  }
  // burun ve agiz
  sekil(ctx, (c) => c.ellipse(f * 62, 56 + as, 26, 21, 0, 0, 7), { dolgu: K.burun, cizgi: 5 });
  ctx.fillStyle = 'rgba(255,240,220,.55)'; ctx.beginPath(); ctx.ellipse(f * 62 - 8, 49 + as, 7, 5, 0, 0, 7); ctx.fill();
  if (K.gozluk) { ctx.strokeStyle = K.tenGolge; ctx.lineWidth = 5; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(f * 44 + k * 62, 96 + as, 22, k > 0 ? 2.2 : -0.9, k > 0 ? 4 : 0.9); ctx.stroke(); } }
  if (K.biyik) sekil(ctx, (c) => { const m = f * 50, y0 = 78 + as; c.moveTo(m, y0 - 6); c.quadraticCurveTo(m + 50, y0 - 14, m + 74, y0 + 20); c.quadraticCurveTo(m + 34, y0 + 26, m, y0 + 10); c.quadraticCurveTo(m - 34, y0 + 26, m - 74, y0 + 20); c.quadraticCurveTo(m - 50, y0 - 14, m, y0 - 6); }, { dolgu: K.sac, cizgi: 5 });
  agiz(ctx, f * 44, (K.biyik ? 112 : 100) + as * 0.55, oz.agiz);
}

/**
 * Bir kisiyi cizer. (x,y) ayak hizasi. kisi: KISILER adi ya da yeniKisi() sonucu.
 * kolSol/kolSag: {x,y,aci,poz:'yumruk'|'acik',dirsek:[dx,dy]} ayaga gore; verilmezse yanda sarkar, null ise cizilmez.
 * onEsya(ctx): gogsun onundeki esya (kollar arkasinda, eller onunde kalir). elsiz: elleri sahne kendisi cizer (el()).
 */
export function drawKasabali(ctx, o = {}) {
  const K = typeof o.kisi === 'object' ? o.kisi : KISILER[o.kisi ?? 'tuna'], E = K.boy ?? 0, eski = A;
  A = K;
  o = { kolSol: { x: -140, y: -176 - E * 0.6, dirsek: [-34, 10] }, kolSag: { x: 140, y: -176 - E * 0.6, dirsek: [34, 10] }, ...o };
  const { x = 540, y = 1500, olcek = 1, egil = 0, ez = 0 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek * (1 + ez * 0.6), olcek * (1 - ez));
  const hirka = K.ustTip === 'hirka';
  for (const s of [-1, 1]) {
    if (hirka) { sekil(ctx, (c) => { c.moveTo(s * 44 - 34, 0); c.bezierCurveTo(s * 44 - 34, -44, s * 44 + 34, -44, s * 44 + 34, 0); c.closePath(); }, { dolgu: K.terlik, cizgi: 6 }); continue; }
    sekil(ctx, (c) => c.rect(s * 42 - 19, -135, 38, 105), { dolgu: K.pantolon, cizgi: 6 });
    sekil(ctx, (c) => { c.moveTo(s * 42 - 28, -62); c.lineTo(s * 42 + 28, -62); c.lineTo(s * 42 + 28 + (s > 0 ? 20 : 0), 0); c.lineTo(s * 42 - 28 - (s < 0 ? 20 : 0), 0); c.closePath(); }, { dolgu: K.bot, golge: K.botGolge, golgeYol: (c) => c.rect(-120, -18, 240, 20), cizgi: 6 });
  }
  ctx.translate(0, -120); ctx.rotate(egil); ctx.translate(0, 120);
  if (hirka) sekil(ctx, (c) => { c.moveTo(-104, -210); c.quadraticCurveTo(-134, -110, -142, -30); c.quadraticCurveTo(0, -8, 142, -30); c.quadraticCurveTo(134, -110, 104, -210); c.closePath(); }, { dolgu: K.etek, golge: K.etekGolge, cizgi: 6, golgeYol: (c) => c.rect(62, -220, 120, 230) });
  else sekil(ctx, (c) => c.ellipse(0, -372 - E, 118, 52, 0, 0, 7), { dolgu: K.ustGolge, cizgi: 6 });
  const alt = hirka ? -164 : -112, en = hirka ? 122 : 128, ust = -372 - E;
  sekil(ctx, (c) => { c.moveTo(-74, ust); c.quadraticCurveTo(-104, (ust + alt) / 2 - 8, -en, alt); c.quadraticCurveTo(0, alt + 28, en, alt); c.quadraticCurveTo(104, (ust + alt) / 2 - 8, 74, ust); c.closePath(); },
    { dolgu: K.ust, golge: K.ustGolge, cizgi: 6, golgeYol: (c) => { c.moveTo(48, ust - 8); c.quadraticCurveTo(64, (ust + alt) / 2, 70, alt + 42); c.lineTo(180, alt + 42); c.lineTo(180, ust - 8); c.closePath(); } });
  if (hirka) sekil(ctx, (c) => { c.moveTo(-34, ust); c.quadraticCurveTo(-20, (ust + alt) / 2, -26, alt + 24); c.lineTo(26, alt + 24); c.quadraticCurveTo(20, (ust + alt) / 2, 34, ust); c.closePath(); }, { dolgu: K.gomlek, cizgi: 5 });
  ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  if (!hirka) { ctx.beginPath(); ctx.moveTo(0, ust + 22); ctx.quadraticCurveTo(5, (ust + alt) / 2, 0, alt + 12); ctx.stroke(); }
  for (let i = 0; i < 3; i++) sekil(ctx, (c) => c.arc(hirka ? 42 : 15, ust + 82 + i * ((alt - ust) * 0.25), 8, 0, 7), { dolgu: hirka ? K.gomlek : K.kayis, cizgi: 3.5 });
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 50, alt - 76); ctx.lineTo(s * 96, alt - 70); ctx.stroke(); }
  ctx.fillStyle = K.ustIsik; ctx.beginPath(); ctx.moveTo(-72, ust + 32); ctx.quadraticCurveTo(-92, (ust + alt) / 2, -108, alt - 28); ctx.lineTo(-92, alt - 26); ctx.quadraticCurveTo(-78, (ust + alt) / 2, -60, ust + 32); ctx.fill();
  const kafa = () => { ctx.save(); ctx.translate(o.kafaX ?? 0, -508 - E + (o.kafaY ?? 0)); ctx.rotate(o.kafaEgim ?? 0); ctx.scale(K.kafaOlcek ?? 1, K.kafaOlcek ?? 1); kafaCiz(ctx, o); ctx.restore(); };
  const yaka = () => (hirka
    ? sekil(ctx, (c) => { c.moveTo(-34, ust + 12); c.lineTo(0, ust + 30); c.lineTo(34, ust + 12); c.lineTo(46, ust + 66); c.lineTo(8, ust + 38); c.lineTo(-8, ust + 38); c.lineTo(-46, ust + 66); c.closePath(); }, { dolgu: K.yazma ?? K.gomlek, cizgi: 5 })
    : sekil(ctx, (c) => { c.moveTo(-88, ust + 4); c.quadraticCurveTo(0, ust + 46, 88, ust + 4); c.quadraticCurveTo(66, ust + 54, 0, ust + 60); c.quadraticCurveTo(-66, ust + 54, -88, ust + 4); }, { dolgu: K.ustIsik, cizgi: 5 }));
  const oy = -322 - E, egik = (o.kafaY ?? 0) > 24; // one egilince kafa yakanin ve kollarin onune gecer
  if (egik) { yaka(); const q = o.elsiz ? 'kol' : 'hepsi'; kol(ctx, -84, oy, o.kolSol, q); kol(ctx, 84, oy, o.kolSag, q); kafa(); }
  else {
    kafa(); yaka();
    const p = o.onEsya || o.elsiz ? 'kol' : 'hepsi';
    kol(ctx, -84, oy, o.kolSol, p); kol(ctx, 84, oy, o.kolSag, p);
    if (o.onEsya) { o.onEsya(ctx); if (!o.elsiz) { kol(ctx, 0, 0, o.kolSol, 'el'); kol(ctx, 0, 0, o.kolSag, 'el'); } }
  }
  ctx.restore(); A = eski;
}
export const drawTuna = (ctx, o = {}) => drawKasabali(ctx, { kisi: 'tuna', ...o });
/** Pervin Hala: hicbir seye sasirmaz; kapagi hep yari kapali durur. */
export const drawPervin = (ctx, o = {}) => drawKasabali(ctx, { kisi: 'pervin', kapak: 0.42, kas: [-0.3, -0.3], agiz: { ac: 0, en: 30, kivrim: -5 }, ...o });

// --- El yazisi: 4x6 izgarada cizgi harfler (yazi tipi gerektirmez, Turkce buyuk harf + rakam) ---
const HARF = {
  A: '06 20 46|14 34', B: '00 06 36 45 43 33 03|33 42 41 30 00', C: '41 30 10 01 05 16 36 45', D: '00 06 26 44 42 20 00', E: '40 00 06 46|03 33', F: '40 00 06|03 33',
  G: '41 30 10 01 05 16 36 45 43 23', H: '00 06|40 46|03 43', I: '20 26', J: '40 45 36 16 05', K: '00 06|40 03 46', L: '00 06 46', M: '06 00 23 40 46', N: '06 00 46 40',
  O: '10 01 05 16 36 45 41 30 10', P: '06 00 30 41 42 33 03', R: '06 00 30 41 42 33 03|23 46', S: '41 30 10 01 12 34 45 36 16 05', T: '00 40|20 26', U: '00 05 16 36 45 40', V: '00 26 40',
  Y: '00 23 40|23 26', Z: '00 40 06 46', 0: '10 01 05 16 36 45 41 30 10', 1: '11 20 26', 2: '01 10 30 41 42 06 46', 3: '00 40 23 44 45 36 16 05', 4: '36 30 04 44', 5: '40 00 02 32 43 45 36 06',
  6: '40 10 02 05 16 36 45 44 33 13 04', 7: '00 40 16', 8: '10 01 02 13 33 44 45 36 16 05 04 13|33 42 41 30 10', 9: '42 33 13 02 01 10 30 41 43 26', '.': '26 26', ':': '22 22|25 25', '?': '01 10 30 41 42 23 24|26 26', '!': '20 24|26 26', '-': '13 33',
};
const EK = { 'İ': ['I', 'nokta'], 'Ö': ['O', 'iki'], 'Ü': ['U', 'iki'], 'Ş': ['S', 'kuyruk'], 'Ç': ['C', 'kuyruk'], 'Ğ': ['G', 'yay'] };
export function elYazisi(ctx, metin, cx, y, boy, { renk = '#2a1a1a', kalin = boy * 0.13, tohum = 7 } = {}) {
  const b = boy / 6, rng = makeRng(tohum), g = [...metin].map((h) => (h === ' ' ? 3 : 'I.İ1:!'.includes(h) ? 3.4 : 5.5) * b);
  let x = cx - (g.reduce((a, c) => a + c, 0) - 1.3 * b) / 2;
  ctx.save(); ctx.strokeStyle = renk; ctx.fillStyle = renk; ctx.lineWidth = kalin; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  [...metin].forEach((h, i) => {
    const [ana, ek] = EK[h] || [h, null], dar = 'I.İ1:!'.includes(h) ? -b : 0;
    ctx.save(); ctx.translate(x + dar, y + (rng() - 0.5) * b * 0.8); ctx.rotate((rng() - 0.5) * 0.09);
    for (const c of (HARF[ana] || '').split('|')) {
      if (!c) continue; ctx.beginPath();
      c.split(' ').forEach((n, k) => { const px = +n[0] * b + (rng() - 0.5) * b * 0.35, py = +n[1] * b + (rng() - 0.5) * b * 0.35; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      ctx.stroke();
    }
    const nk = (px, py) => { ctx.beginPath(); ctx.arc(px * b, py * b, kalin * 0.62, 0, 7); ctx.fill(); };
    if (ek === 'nokta') nk(2, -1.4); if (ek === 'iki') { nk(1.1, -1.4); nk(2.9, -1.4); }
    if (ek === 'kuyruk') { ctx.beginPath(); ctx.moveTo(2 * b, 6 * b); ctx.lineTo(2.5 * b, 7 * b); ctx.lineTo(1.6 * b, 7.6 * b); ctx.stroke(); }
    if (ek === 'yay') { ctx.beginPath(); ctx.arc(2 * b, -2 * b, 1.1 * b, 0.3, 2.8); ctx.stroke(); }
    ctx.restore(); x += g[i];
  });
  ctx.restore();
}

/** Yirtik karton: merkez (0,0) */
export function drawKarton(ctx, w, h, satirlar) {
  const rng = makeRng(31), p = [];
  for (let i = 0; i <= 12; i++) p.push([-w / 2 + (w * i) / 12, -h / 2 + (rng() - 0.5) * 16]);
  for (let i = 1; i <= 6; i++) p.push([w / 2 + (rng() - 0.5) * 14, -h / 2 + (h * i) / 6]);
  for (let i = 1; i <= 12; i++) p.push([w / 2 - (w * i) / 12, h / 2 + (rng() - 0.5) * 16]);
  for (let i = 1; i < 6; i++) p.push([-w / 2 + (rng() - 0.5) * 14, h / 2 - (h * i) / 6]);
  sekil(ctx, (c) => { p.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); }, { dolgu: KASABA.karton, golge: KASABA.kartonGolge, golgeYol: (c) => c.rect(-w, h / 2 - 26, 2 * w, 60), cizgi: 6 });
  ctx.strokeStyle = 'rgba(120,78,40,.28)'; ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 14, i * h * 0.13); ctx.lineTo(w / 2 - 14, i * h * 0.13 + 4); ctx.stroke(); }
  for (const s of satirlar) elYazisi(ctx, s.metin, 0, s.y, s.boy, { renk: s.renk, tohum: s.metin.length });
}
