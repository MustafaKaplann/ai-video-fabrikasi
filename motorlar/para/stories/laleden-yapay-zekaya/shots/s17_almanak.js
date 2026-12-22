// s17_almanak (43.35-46.40) : "Ama önce: Şubat, bin altı yüz otuz yedi." / "Haarlem."
// A 1637 almanac lies open on a desk by a winter window (cold blue light, snow) and a candle. A gust from the open casement
// flips the pages (3D hinged pages that bend), they settle at tl ~1.05 on the ŞUBAT 1637 page: big period hand, a woodcut tulip,
// the day grid (1 Feb 1637 was a Sunday). The camera pushes onto the page; at tl ~2.58 a kraft tag "HAARLEM" swings into frame.
import * as THREE from 'three';
import { card } from '/engine/src/layer.js';
import { setCam, camLerp, woodTex, glowTex, paperTex, hangTag, PAL, FONTS, smoother, ramp, clamp01, lerp, rng } from '/engine/src/kit.js';
import { candlestick, quill, flat, orbit, billboard, OUT, shade } from './_belge_eller.js';
import { scribbleLine, inkTulip } from './_belge_senet.js';

const PW = .86, PD = 1.16;                 // page width (x, spine -> edge) and depth (z)
const BOOK = [0, 0, .12];                  // spine centre on the desk
const BASEY = .05;                         // top of the page blocks
const FLIPS = [[.06, .32], [.19, .33], [.32, .34], [.45, .36], [.57, .38], [.70, .35]];   // [start, duration]
const STOP = .70 + .35;                    // last page lands (44.40)
const TAG = 2.56;                          // HAARLEM swings in
const NU = 24;
let PAGES = [], FLAME, GLOW, SNOW, CURT, FLAKES, candleT = 0, gustK = 0, snowT = 0, flakeKey = -1;

export const CUES = [{ t: .02, k: 'ruzgar' }, ...FLIPS.filter((f, i) => i % 2 === 0).map(([s]) => ({ t: +(s + .04).toFixed(2), k: 'kagit' })), { t: STOP, k: 'kagit' }, { t: TAG - .02, k: 'kagit' }];

const gust = tl => smoother(ramp(tl, 0, .25)) * (1 - smoother(ramp(tl, .95, 1.6)));

function stand(G, w, h, draw, base, tilt, opts = {}) {
  const m = card(G, w, h, draw, { px: opts.px ?? 300, order: opts.order ?? 30 });
  m.rotation.set(-tilt, 0, 0, 'YXZ'); m.position.set(base[0], h / 2 * Math.cos(tilt), base[1] - h / 2 * Math.sin(tilt));
  return m;
}

// ---------------------------------------------------------------- page painters (canvas: spine at the LEFT edge for a right page)
const INK = '#2a1a10', RED = '#a8261e';
function pageBase(g, w, h, seed, side) {
  paperTex(g, w, h, { seed, base: '#ecdcb6', edge: .28, stains: 4 });
  // gutter shadow on the spine side
  const gx = side > 0 ? 0 : w, gr = g.createLinearGradient(gx, 0, side > 0 ? w * .16 : w * .84, 0);
  gr.addColorStop(0, 'rgba(70,40,15,.45)'); gr.addColorStop(1, 'rgba(70,40,15,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(60,30,12,.6)'; g.lineWidth = w * .005; const m = w * .08; g.strokeRect(m, m, w - 2 * m, h - 2 * m); g.lineWidth = w * .002; g.strokeRect(m * 1.25, m * 1.25, w - 2.5 * m, h - 2.5 * m);
}
function genericPage(g, w, h, seed, side, title) {
  pageBase(g, w, h, seed, side); const k = w;
  g.fillStyle = INK; g.textAlign = 'center';
  if (title) { g.font = `700 ${k * .1}px ${FONTS.book}`; g.fillText(title, w / 2, k * .2); }
  const R = rng(seed);
  for (let i = 0; i < 11; i++) {
    const y = k * (.3 + i * .075);
    if (i === 4 && R() < .7) { woodcutBox(g, w * .25, y - k * .02, w * .5, k * .22, seed, R() < .5 ? 'sun' : 'mill'); i += 3; continue; }
    scribbleLine(g, k * .14, y, k * .72, k * .018, seed * 13 + i, { col: i % 4 === 0 ? RED : INK });
  }
}
// a woodcut vignette: heavy black frame, hatching
function woodcutBox(g, x, y, w, h, seed, kind) {
  g.save(); g.fillStyle = '#f2e6c8'; g.fillRect(x, y, w, h); g.strokeStyle = '#1a120c'; g.lineWidth = w * .03; g.strokeRect(x, y, w, h);
  g.beginPath(); g.rect(x, y, w, h); g.clip(); g.lineWidth = w * .012; g.lineCap = 'round';
  for (let i = 0; i < 18; i++) { g.beginPath(); g.moveTo(x, y + h * (.55 + i * .03)); g.lineTo(x + w, y + h * (.5 + i * .03)); g.stroke(); }
  if (kind === 'sun') { g.beginPath(); g.arc(x + w * .5, y + h * .4, h * .18, 0, 7); g.fillStyle = '#1a120c'; g.fill(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(x + w * .5 + Math.cos(a) * h * .24, y + h * .4 + Math.sin(a) * h * .24); g.lineTo(x + w * .5 + Math.cos(a) * h * .34, y + h * .4 + Math.sin(a) * h * .34); g.stroke(); } }
  else { g.fillStyle = '#1a120c'; g.fillRect(x + w * .44, y + h * .35, w * .12, h * .4); g.lineWidth = w * .02; for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4; g.beginPath(); g.moveTo(x + w * .5, y + h * .35); g.lineTo(x + w * .5 + Math.cos(a) * h * .3, y + h * .35 + Math.sin(a) * h * .3); g.stroke(); } }
  g.restore();
}
// woodcut tulip: bold black outline, hatched petals, black ground frame
function woodcutTulip(g, x, y, w, h) {
  g.save(); g.fillStyle = '#1a120c'; g.fillRect(x, y, w, h); g.fillStyle = '#f0e2c2'; g.fillRect(x + w * .06, y + h * .06, w * .88, h * .88);
  g.beginPath(); g.rect(x + w * .06, y + h * .06, w * .88, h * .88); g.clip();
  const cx = x + w / 2, s = h * .3, cy = y + h * .4, ink = '#1a120c';
  g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
  // ground hatching
  g.lineWidth = w * .012; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x, y + h * (.84 + i * .03)); g.lineTo(x + w, y + h * (.82 + i * .03)); g.stroke(); }
  // stem + leaves
  g.lineWidth = w * .035; g.beginPath(); g.moveTo(cx, cy + s * .5); g.quadraticCurveTo(cx + s * .08, cy + s * 1.3, cx, y + h * .88); g.stroke();
  for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx, y + h * .85); g.quadraticCurveTo(cx + sd * s * .9, cy + s * 1.2, cx + sd * s * .7, cy + s * .35); g.quadraticCurveTo(cx + sd * s * .35, cy + s * 1.0, cx, y + h * .78); g.closePath(); g.fillStyle = ink; g.fill(); }
  // cup with three petals, hatched
  const cup = () => { g.beginPath(); g.moveTo(cx - s * .75, cy - s * .55); g.quadraticCurveTo(cx - s * .9, cy + s * .55, cx, cy + s * .58); g.quadraticCurveTo(cx + s * .9, cy + s * .55, cx + s * .75, cy - s * .55);
    g.lineTo(cx + s * .4, cy - s * .2); g.lineTo(cx + s * .18, cy - s * .95); g.lineTo(cx, cy - s * .3); g.lineTo(cx - s * .18, cy - s * .95); g.lineTo(cx - s * .4, cy - s * .2); g.closePath(); };
  cup(); g.fillStyle = '#f0e2c2'; g.fill();
  g.save(); cup(); g.clip(); g.lineWidth = w * .014; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(cx + i * s * .14, cy + s * .7); g.quadraticCurveTo(cx + i * s * .2, cy, cx + i * s * .1, cy - s); g.stroke(); } g.restore();
  cup(); g.lineWidth = w * .035; g.stroke();
  g.restore();
}
// the hero page (left side when the book stops): ŞUBAT, 1637, woodcut tulip, day grid. Painted for a LEFT page (spine on the right)
function subatPage(g, w, h) {
  pageBase(g, w, h, 61, -1); const k = w;
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillStyle = INK; g.font = `700 ${k * .175}px ${FONTS.script}`; g.fillText('ŞUBAT', w * .5, k * .3);
  g.fillStyle = RED; g.font = `700 ${k * .135}px ${FONTS.script}`; g.fillText('1637', w * .5, k * .47);
  g.strokeStyle = INK; g.lineWidth = k * .006; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * .26, k * .52); g.bezierCurveTo(w * .4, k * .5, w * .6, k * .55, w * .74, k * .515); g.stroke();
  woodcutTulip(g, w * .33, k * .57, w * .34, k * .36);
  // day grid: Monday first, 1 Feb 1637 = Sunday
  const gx = w * .13, gy = k * 1.0, cw = (w * .74) / 7, ch = k * .052, days = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
  g.font = `700 ${k * .03}px ${FONTS.ui}`; g.fillStyle = RED; days.forEach((d, i) => g.fillText(d, gx + cw * (i + .5), gy));
  g.strokeStyle = 'rgba(42,26,16,.55)'; g.lineWidth = k * .003;
  for (let r = 0; r <= 5; r++) { g.beginPath(); g.moveTo(gx, gy + k * .016 + r * ch); g.lineTo(gx + cw * 7, gy + k * .016 + r * ch); g.stroke(); }
  for (let c = 0; c <= 7; c++) { g.beginPath(); g.moveTo(gx + c * cw, gy + k * .016); g.lineTo(gx + c * cw, gy + k * .016 + 5 * ch); g.stroke(); }
  g.fillStyle = INK; g.font = `700 ${k * .032}px ${FONTS.script}`;
  for (let d = 1; d <= 28; d++) { const i = d + 5, r = Math.floor(i / 7), c = i % 7; g.fillText(String(d), gx + cw * (c + .5), gy + k * .016 + r * ch + ch * .74); }
}
function weatherPage(g, w, h) {
  pageBase(g, w, h, 62, 1); const k = w;
  g.fillStyle = INK; g.textAlign = 'center'; g.font = `700 ${k * .085}px ${FONTS.book}`; g.fillText('HAVA', w / 2, k * .2);
  for (let i = 0; i < 12; i++) {
    const y = k * (.32 + i * .075);
    scribbleLine(g, k * .2, y, k * .62, k * .018, 900 + i, { col: i % 5 === 0 ? RED : INK });
    // snowflake doodle in the margin
    if (i % 2 === 0) { g.save(); g.translate(k * .14, y - k * .012); g.strokeStyle = INK; g.lineWidth = k * .004; for (let a = 0; a < 3; a++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-k * .016, 0); g.lineTo(k * .016, 0); g.stroke(); } g.restore(); }
  }
}
function titlePage(g, w, h) {
  pageBase(g, w, h, 63, -1); const k = w;
  g.fillStyle = INK; g.textAlign = 'center';
  g.font = `700 ${k * .095}px ${FONTS.book}`; g.letterSpacing = `${k * .012}px`; g.fillText('ALMANAK', w / 2, k * .32); g.letterSpacing = '0px';
  g.fillStyle = RED; g.font = `700 ${k * .11}px ${FONTS.script}`; g.fillText('1637', w / 2, k * .48);
  woodcutBox(g, w * .25, k * .58, w * .5, k * .34, 7, 'sun');
  g.fillStyle = INK; g.font = `700 ${k * .045}px ${FONTS.script}`; g.fillText('Haarlem', w / 2, k * 1.06);
}

// ---------------------------------------------------------------- a flipping page: two-sided bent sheet hinged at the spine
function makePage(G, front, back, i) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array((NU + 1) * 2 * 3), uvF = new Float32Array((NU + 1) * 2 * 2), idx = [];
  for (let j = 0; j <= NU; j++) for (let kz = 0; kz < 2; kz++) { const n = j * 2 + kz; uvF[n * 2] = j / NU; uvF[n * 2 + 1] = 1 - kz; }
  for (let j = 0; j < NU; j++) { const a = j * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uvF, 2)); geo.setIndex(idx);
  const tex = (draw) => { const c = document.createElement('canvas'); c.width = 520; c.height = Math.round(520 * PD / PW); draw(c.getContext('2d'), c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t; };
  const mF = new THREE.MeshBasicMaterial({ map: tex(front), side: THREE.FrontSide });
  const mB = new THREE.MeshBasicMaterial({ map: tex(back), side: THREE.BackSide });
  const F = new THREE.Mesh(geo, mF), B = new THREE.Mesh(geo, mB);
  F.position.set(...BOOK); B.position.set(...BOOK); G.add(F); G.add(B);
  return { geo, F, B, i };
}
// mirror helper: paint left-page content so it reads correctly on a page back
const mirrored = draw => (g, w, h) => { g.translate(w, 0); g.scale(-1, 1); draw(g, w, h); };

function bendPage(P, th, tl) {
  const pos = P.geo.attributes.position.array, i = P.i;
  const yR = BASEY + (6 - i) * .0035, yL = BASEY + (i + 1) * .0035, yh = lerp(yR, yL, th / Math.PI);
  const s = Math.sin(th), lift = gustK * .06 * (th === 0 ? Math.max(0, Math.sin(tl * 13 + i)) : 0) * (i <= 1 ? 1 : 0);
  let X = 0, Y = 0, du = PW / NU;
  for (let j = 0; j <= NU; j++) {
    const u = j / NU, a = th - .85 * s * Math.pow(u, 1.25) + lift * u * 4 * (1 - u);
    if (j > 0) { X += Math.cos(a) * du; Y += Math.sin(a) * du; }
    for (let kz = 0; kz < 2; kz++) { const n = (j * 2 + kz) * 3; pos[n] = X; pos[n + 1] = yh + Math.max(Y, -yh + .002); pos[n + 2] = (kz ? .5 : -.5) * PD; }
  }
  P.geo.attributes.position.needsUpdate = true; P.geo.computeBoundingSphere();
  const shadeK = 1 - .28 * s; P.F.material.color.setScalar(shadeK); P.B.material.color.setScalar(.92 - .25 * s);
}

export async function setup(ctx, G) {
  // back wall with the winter window (right) + snow + curtain
  card(G, 9, 4.2, (g, w, h) => {
    const k = w / 9; const bg = g.createLinearGradient(0, 0, w, 0); bg.addColorStop(0, '#2a1a10'); bg.addColorStop(.6, '#1e1612'); bg.addColorStop(1, '#141420'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h * .72, w, h * .28); g.fillStyle = '#2e1c10'; g.fillRect(0, h * .7, w, k * .06);
    // shelf with jars (left)
    const R = rng(5); g.fillStyle = '#24160c'; g.fillRect(.6 * k, 1.5 * k, 2.4 * k, .06 * k);
    for (let i = 0; i < 7; i++) { const x = (.75 + i * .32) * k, hh = (.2 + R() * .22) * k; g.fillStyle = ['#4a3a2a', '#6a4a2a', '#3a3a42', '#5a2a1a'][i % 4]; g.beginPath(); g.roundRect(x - .1 * k, 1.5 * k - hh, .2 * k, hh, .04 * k); g.fill(); }
    // warm wash from the candle (left), cold wash near the window (right)
    let gr = g.createRadialGradient(3.0 * k, 2.9 * k, 0, 3.0 * k, 2.9 * k, 2.6 * k); gr.addColorStop(0, 'rgba(255,170,80,.28)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    gr = g.createRadialGradient(6.9 * k, 1.8 * k, 0, 6.9 * k, 1.8 * k, 2.4 * k); gr.addColorStop(0, 'rgba(120,160,230,.22)'); gr.addColorStop(1, 'rgba(120,160,230,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, { px: 100, pos: [0, 1.5, -2.6], order: 0 });
  // the view: dusk sky + snowy stepped gables of Haarlem
  card(G, 2.0, 1.6, (g, w, h) => {
    const k = w / 2.0, sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#1a2a52'); sky.addColorStop(.7, '#4a6a9c'); sky.addColorStop(1, '#8aa6cc'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const R = rng(12); let x = -.05 * k;
    while (x < w) {
      const bw = (.28 + R() * .2) * k, bh = (.5 + R() * .35) * k, top = h - bh, steps = 3;
      g.fillStyle = '#18203a'; g.beginPath(); g.moveTo(x, h); g.lineTo(x, top + bw * .5);
      for (let s = 0; s < steps; s++) { const sx = x + bw * (s / steps) * .5, sy = top + bw * .5 * (1 - (s + 1) / steps); g.lineTo(sx, sy + bw * .5 / steps); g.lineTo(sx, sy); g.lineTo(sx + bw * .5 / steps, sy); }
      g.lineTo(x + bw * .5, top - k * .04);
      for (let s = steps - 1; s >= 0; s--) { const sx = x + bw - bw * (s / steps) * .5, sy = top + bw * .5 * (1 - (s + 1) / steps); g.lineTo(sx - bw * .5 / steps, sy); g.lineTo(sx, sy); g.lineTo(sx, sy + bw * .5 / steps); }
      g.lineTo(x + bw, h); g.closePath(); g.fill();
      // snow caps on the steps + a lit window
      g.fillStyle = '#dfe8f6'; for (let s = 0; s < steps; s++) { const sy = top + bw * .5 * (1 - (s + 1) / steps); g.fillRect(x + bw * (s / steps) * .5, sy - k * .012, bw * .5 / steps, k * .018); g.fillRect(x + bw - bw * (s / steps) * .5 - bw * .5 / steps, sy - k * .012, bw * .5 / steps, k * .018); }
      if (R() < .7) { g.fillStyle = '#ffc870'; g.fillRect(x + bw * .4, top + bh * .45, bw * .2, bw * .22); }
      x += bw + k * .01;
    }
    g.fillStyle = 'rgba(230,240,255,.9)'; g.fillRect(0, h - k * .05, w, k * .05);
  }, { px: 160, pos: [1.9, 1.35, -2.5], order: 1 });
  SNOW = card(G, 2.0, 1.6, (g, w, h) => {
    const R = rng(3); g.fillStyle = 'rgba(240,246,255,.9)';
    for (let i = 0; i < 70; i++) { const sp = .25 + R() * .35, y = ((R() + snowT * sp) % 1) * h, x = ((R() - snowT * (.08 + gustK * .7) + 10) % 1) * w, r = (1 + R() * 2.2) * w / 600; g.beginPath(); g.ellipse(x, y, r * (1 + gustK * 2.5), r, 0, 0, 7); g.fill(); }
  }, { px: 150, pos: [1.9, 1.35, -2.48], order: 2 });
  // window frame + leaded panes (right leaf ajar)
  card(G, 2.3, 1.9, (g, w, h) => {
    const k = w / 2.3, fw = .12 * k; g.strokeStyle = '#0e0905'; g.lineWidth = fw; g.strokeRect(fw / 2, fw / 2, w - fw, h - fw);
    g.lineWidth = fw * .7; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h * .38); g.lineTo(w, h * .38); g.stroke();
    g.save(); g.beginPath(); g.rect(fw, fw, w / 2 - fw * 1.3, h - fw * 2); g.clip(); g.strokeStyle = 'rgba(10,8,6,.85)'; g.lineWidth = k * .012;
    for (let i = -10; i < 12; i++) { g.beginPath(); g.moveTo(i * k * .16, 0); g.lineTo(i * k * .16 + h, h); g.moveTo(i * k * .16, 0); g.lineTo(i * k * .16 - h, h); g.stroke(); }
    g.fillStyle = 'rgba(150,180,230,.12)'; g.fillRect(0, 0, w, h); g.restore();
    // open leaf: narrow, swung in
    g.fillStyle = '#20160e'; g.beginPath(); g.moveTo(w * .97, h * .02); g.lineTo(w * .83, h * .1); g.lineTo(w * .83, h * .92); g.lineTo(w * .97, h * .98); g.closePath(); g.fill();
    g.fillStyle = '#2a1e14'; g.fillRect(0, h - fw * 1.4, w, fw * 1.4);
  }, { px: 140, pos: [1.9, 1.35, -2.45], order: 3 });
  const wl = card(G, 3.2, 3.2, (g, w, h) => glowTex(g, w, h, '130,170,240', .05), { px: 50, pos: [1.9, 1.3, -2.3], add: true, order: 4 }); wl.material.color.setScalar(.45);
  CURT = card(G, .8, 2.0, () => {}, { px: 160, pos: [.62, 1.35, -2.35], order: 5 });

  // desk: cold light on the right, warm pool on the left
  flat(card(G, 7, 4.4, (g, w, h) => {
    const k = w / 7; woodTex(g, w, h, { seed: 41, base: '#4a2c16', planks: 6, vertical: false }); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, w, h);
    let gr = g.createRadialGradient(2.3 * k, 1.5 * k, 0, 2.3 * k, 1.5 * k, 2.6 * k); gr.addColorStop(0, 'rgba(255,180,100,.42)'); gr.addColorStop(.5, 'rgba(255,140,60,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    gr = g.createRadialGradient(5.6 * k, .4 * k, 0, 5.6 * k, .4 * k, 2.4 * k); gr.addColorStop(0, 'rgba(120,160,230,.2)'); gr.addColorStop(1, 'rgba(120,160,230,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const ed = g.createLinearGradient(0, 0, 0, h); ed.addColorStop(.75, 'rgba(0,0,0,0)'); ed.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = ed; g.fillRect(0, 0, w, h);
  }, { px: 120, pos: [0, 0, -.6], order: 6 }));
  // flat clutter: a letter, coins, spectacles
  flat(card(G, .7, .5, (g, w, h) => { paperTex(g, w, h, { seed: 22, base: '#e2d2ae', edge: .4, stains: 3 }); for (let i = 0; i < 5; i++) scribbleLine(g, w * .1, h * (.25 + i * .14), w * .8, h * .03, 70 + i); }, { px: 300, pos: [1.35, .002, .35], order: 7 })).rotation.z = -.35;
  flat(card(G, .34, .26, (g, w, h) => { const R = rng(9); for (let i = 0; i < 5; i++) { const x = w * (.2 + R() * .6), y = h * (.25 + R() * .5), r = w * .11; g.beginPath(); g.ellipse(x, y, r, r * .95, 0, 0, 7); const gr = g.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(1, '#9a6a1c'); g.fillStyle = gr; g.fill(); g.lineWidth = w * .012; g.strokeStyle = OUT; g.stroke(); } }, { px: 400, pos: [-1.25, .002, .55], order: 7 }));
  flat(card(G, .42, .16, (g, w, h) => { g.strokeStyle = OUT; g.lineWidth = h * .1; for (const x of [.27, .73]) { g.beginPath(); g.arc(w * x, h * .5, h * .36, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(w * .4, h * .45); g.quadraticCurveTo(w * .5, h * .3, w * .6, h * .45); g.stroke(); g.fillStyle = 'rgba(200,220,255,.18)'; for (const x of [.27, .73]) { g.beginPath(); g.arc(w * x, h * .5, h * .32, 0, 7); g.fill(); } }, { px: 500, pos: [.95, .002, .9], order: 7 })).rotation.z = .25;
  // the almanac: cover + page blocks (static)
  flat(card(G, PW * 2 + .14, PD + .1, (g, w, h) => {
    g.fillStyle = '#4a1e14'; g.beginPath(); g.roundRect(0, 0, w, h, w * .02); g.fill(); g.lineWidth = w * .006; g.strokeStyle = OUT; g.stroke();
    g.strokeStyle = 'rgba(220,170,90,.5)'; g.lineWidth = w * .004; g.strokeRect(w * .02, h * .03, w * .96, h * .94);
  }, { px: 260, pos: [BOOK[0], .006, BOOK[2]], order: 8 }));
  for (const sd of [-1, 1]) {
    // page block edge (stacked lines) + the static bottom page
    flat(card(G, PW, PD, (g, w, h) => {
      g.fillStyle = '#d8c69c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,60,30,.35)'; g.lineWidth = 1;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, h - i * 2.5); g.lineTo(w, h - i * 2.5); g.stroke(); }
    }, { px: 300, pos: [BOOK[0] + sd * PW / 2 + sd * .006, .02, BOOK[2] + .012], order: 9 }));
    flat(card(G, PW, PD, (g, w, h) => sd < 0 ? titlePage(g, w, h) : weatherPage(g, w, h), { px: 520 / PW, pos: [BOOK[0] + sd * PW / 2, BASEY, BOOK[2]], order: 10 }));
  }
  // flipping pages: 1..6 (6's back is the ŞUBAT page)
  const fronts = [(g, w, h) => genericPage(g, w, h, 71, 1, 'OCAK'), (g, w, h) => genericPage(g, w, h, 72, 1), (g, w, h) => genericPage(g, w, h, 73, 1), (g, w, h) => genericPage(g, w, h, 74, 1, 'OCAK'), (g, w, h) => genericPage(g, w, h, 75, 1), (g, w, h) => genericPage(g, w, h, 76, 1)];
  const backs = [(g, w, h) => genericPage(g, w, h, 81, -1), (g, w, h) => genericPage(g, w, h, 82, -1, 'OCAK'), (g, w, h) => genericPage(g, w, h, 83, -1), (g, w, h) => genericPage(g, w, h, 84, -1), (g, w, h) => genericPage(g, w, h, 85, -1), subatPage];
  for (let i = 0; i < 6; i++) PAGES.push(makePage(G, fronts[i], mirrored(backs[i]), i));
  // candle (left), hourglass, inkwell with quill, books
  FLAME = stand(G, .42, 1.15, (g, w, h) => candlestick(g, w, h, candleT, { lean: gustK * -.8, stem: .56, candleH: .22 }), [-1.0, -.62], .25, { px: 280, order: 30 });
  GLOW = card(G, 2.6, 2.6, (g, w, h) => glowTex(g, w, h, '255,182,90', .07), { px: 64, pos: [-1.0, .98, -.87], add: true, order: 60 });
  const g2 = card(G, .32, .32, (g, w, h) => glowTex(g, w, h, '255,230,170', .3), { px: 100, pos: [-1.0, 1.0, -.85], add: true, order: 61 }); g2.material.color.setScalar(1.5);
  // cold light of the leaded window falling across the desk and the right page (the window itself is behind the camera's view)
  const win = flat(card(G, 1.5, 1.7, (g, w, h) => {
    g.fillStyle = 'rgba(130,170,240,.5)'; g.beginPath(); g.moveTo(w * .18, 0); g.lineTo(w, 0); g.lineTo(w * .82, h); g.lineTo(0, h); g.closePath(); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineWidth = w * .035;
    for (const k of [.5]) { g.beginPath(); g.moveTo(w * (.18 + .82 * k), 0); g.lineTo(w * .82 * k, h); g.stroke(); }
    g.beginPath(); g.moveTo(w * .1, h * .42); g.lineTo(w * .92, h * .42); g.stroke();
    g.lineWidth = w * .008; for (let i = -8; i < 12; i++) { g.beginPath(); g.moveTo(w * i * .1, 0); g.lineTo(w * i * .1 + h * .6, h); g.moveTo(w * i * .1, 0); g.lineTo(w * i * .1 - h * .6, h); g.stroke(); }
    g.globalCompositeOperation = 'destination-in'; const gr = g.createRadialGradient(w * .5, h * .5, 0, w * .5, h * .5, w * .7); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, { px: 200, pos: [.7, .06, -.3], add: true, order: 59 })); win.material.opacity = .6;
  // snow blown in by the gust (a soft near layer in front of the book)
  FLAKES = card(G, 1.15, .66, () => {}, { px: 400, add: true, order: 70 });
  stand(G, .36, .56, (g, w, h) => {
    const ow = w * .035; g.lineJoin = 'round'; const wood = '#5a3418';
    g.fillStyle = wood; g.fillRect(w * .05, h * .02, w * .9, h * .08); g.fillRect(w * .05, h * .9, w * .9, h * .08); g.lineWidth = ow; g.strokeStyle = OUT; g.strokeRect(w * .05, h * .02, w * .9, h * .08); g.strokeRect(w * .05, h * .9, w * .9, h * .08);
    g.beginPath(); g.moveTo(w * .18, h * .1); g.quadraticCurveTo(w * .2, h * .42, w * .5, h * .5); g.quadraticCurveTo(w * .2, h * .58, w * .18, h * .9); g.lineTo(w * .82, h * .9); g.quadraticCurveTo(w * .8, h * .58, w * .5, h * .5); g.quadraticCurveTo(w * .8, h * .42, w * .82, h * .1); g.closePath();
    g.fillStyle = 'rgba(200,220,240,.25)'; g.fill(); g.stroke();
    g.fillStyle = '#e8cf9a'; g.beginPath(); g.moveTo(w * .3, h * .9); g.quadraticCurveTo(w * .5, h * .7, w * .7, h * .9); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(w * .32, h * .25); g.quadraticCurveTo(w * .5, h * .3, w * .68, h * .25); g.lineTo(w * .52, h * .47); g.lineTo(w * .48, h * .47); g.closePath(); g.fill();
    g.fillStyle = wood; for (const x of [.1, .86]) { g.fillRect(w * x, h * .1, w * .05, h * .8); }
  }, [-1.75, -1.25], .25, { px: 300 });
  stand(G, .5, .44, (g, w, h) => {
    const cx = w / 2, ow = w * .025; g.lineJoin = 'round';
    const pew = (a, b) => { const gr = g.createLinearGradient(a, 0, b, 0); gr.addColorStop(0, '#3a3c42'); gr.addColorStop(.3, '#b8bcc4'); gr.addColorStop(1, '#2a2c30'); return gr; };
    g.beginPath(); g.moveTo(w * .1, h * .92); g.quadraticCurveTo(w * .06, h * .55, w * .3, h * .45); g.lineTo(w * .7, h * .45); g.quadraticCurveTo(w * .94, h * .55, w * .9, h * .92); g.closePath(); g.fillStyle = pew(w * .1, w * .9); g.fill(); g.lineWidth = ow; g.strokeStyle = OUT; g.stroke();
    g.beginPath(); g.ellipse(cx, h * .45, w * .26, h * .07, 0, 0, 7); g.fillStyle = '#8a8c90'; g.fill(); g.stroke(); g.beginPath(); g.ellipse(cx, h * .45, w * .13, h * .035, 0, 0, 7); g.fillStyle = '#0c0806'; g.fill();
    quill(g, cx + w * .02, h * .46, -1.9, w * .95, { ow });
  }, [-1.55, .05], .3, { px: 380 });
  stand(G, .8, .62, (g, w, h) => {
    const cols = ['#5a2a1a', '#2a3a4a', '#6a4a22', '#3a2a3a']; g.lineJoin = 'round';
    for (let i = 0; i < 4; i++) { const y = h * (.75 - i * .2), x0 = w * (.08 + (i % 2) * .05), bw = w * (.8 - i * .04); g.fillStyle = cols[i]; g.beginPath(); g.roundRect(x0, y, bw, h * .19, h * .02); g.fill(); g.lineWidth = w * .012; g.strokeStyle = OUT; g.stroke(); g.fillStyle = '#e8d8b0'; g.fillRect(x0 + bw * .85, y + h * .03, bw * .1, h * .13); g.fillStyle = 'rgba(220,180,90,.6)'; g.fillRect(x0 + bw * .1, y + h * .08, bw * .5, h * .02); }
  }, [1.55, -1.2], .25, { px: 300 });
}

export function frame(tl, ctx, G, info) {
  const t = info.t, cam = ctx.cam;
  gustK = gust(tl); snowT = t;
  candleT = t; FLAME.userData.paint.redraw(); SNOW.userData.paint.redraw();
  const fl = 1 + .07 * Math.sin(t * 23) + .05 * Math.sin(t * 37 + 1) - gustK * .2 * Math.abs(Math.sin(t * 19)); GLOW.material.color.setScalar(.85 * fl);
  paintCurtain(tl);
  // pages
  PAGES.forEach((P, i) => { const [s, d] = FLIPS[i]; const k = clamp01((tl - s) / d); bendPage(P, Math.PI * (k < 1 ? smoother(k) * .985 + .015 * k : 1), tl); });
  // camera: one steady push (~5.2 %/s) on the open book, the look point fixed (no slide)
  const x = clamp01(tl / info.dur), L = [-.27, .02, .12], dist = 1.88 * Math.pow(1.6 / 1.88, x);
  const c = { pos: orbit(L, dist, .9, -.05), look: L, fov: 34 };
  setCam(cam, c);
  paintFlakes(tl, cam);
  const focus = dist;
  return { bg: '#06070c', focus, coc: 7, range: .8, nearK: 1.3, bloom: .75, bloomAt: .9, vignette: .6, sat: 1.04, contrast: 1.06, grain: .02 };
}

function paintFlakes(tl, cam) {
  const P = FLAKES.userData.paint, k = clamp01(gustK * 1.2) * (1 - smoother(ramp(tl, 1.0, 1.5)));
  FLAKES.visible = k > 0.001; if (!FLAKES.visible) return;
  billboard(FLAKES, cam, [cam.position.x, cam.position.y, cam.position.z], 0, 0);
  FLAKES.translateZ(-.95);
  const f = Math.round(tl * 30); if (f === flakeKey) return; flakeKey = f;
  const g = P.g, w = P.w, h = P.h, R = rng(17); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    const sp = .6 + R() * .8, x = ((R() + 1.4 - tl * sp * 1.1) % 1.4) * w - w * .2, y = (R() * .9 + tl * .12 * sp + Math.sin(tl * 6 + i) * .02) * h, r = (2 + R() * 4) * w / 1000;
    g.fillStyle = `rgba(225,235,255,${(.35 + R() * .45) * k})`; g.beginPath(); g.ellipse(x, y, r * 2.2, r, -.15, 0, 7); g.fill();
  }
  P.tex.needsUpdate = true;
}

function paintCurtain(tl) {
  const P = CURT.userData.paint, g = P.g, w = P.w, h = P.h; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  const b = gustK * (.55 + .25 * Math.sin(tl * 11)), sw = Math.sin(tl * 3.1) * .03;
  g.beginPath(); g.moveTo(w * .45, 0); g.lineTo(w * .95, 0);
  g.bezierCurveTo(w * (.95 + sw), h * .35, w * (.9 - b * .4), h * .7, w * (.85 - b * .75), h * .98);
  g.lineTo(w * (.5 - b * .55), h * .98); g.bezierCurveTo(w * (.45 - b * .3), h * .7, w * .42, h * .35, w * .45, 0); g.closePath();
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#3a1a18'); gr.addColorStop(.5, '#7a3428'); gr.addColorStop(1, '#2a1210'); g.fillStyle = gr; g.fill(); g.lineWidth = w * .03; g.strokeStyle = OUT; g.stroke();
  g.strokeStyle = 'rgba(20,6,4,.5)'; g.lineWidth = w * .02; for (const x of [.58, .7, .82]) { g.beginPath(); g.moveTo(w * x, h * .02); g.quadraticCurveTo(w * (x - b * .3), h * .6, w * (x - b * .6), h * .96); g.stroke(); }
  P.tex.needsUpdate = true;
}

export function overlay(g, tl, ctx, info) {
  if (tl < TAG) return;
  const d = tl - TAG, th = 1.15 * Math.exp(-d * 3.2) * Math.cos(d * 8.5) + .04, L = 300;
  const ax = 1430, ay = -80;
  const hole = [ax + Math.sin(th) * L, ay + Math.cos(th) * L];
  const w = 380, h = 146, rot = -th * .55 + .05;
  const cx = hole[0] + Math.cos(rot) * (w / 2 - h * .2), cy = hole[1] + Math.sin(rot) * (w / 2 - h * .2);
  hangTag(g, 'HAARLEM', cx, cy, { w, h, rot, ax, ay, size: h * .4, font: FONTS.ink });
}
