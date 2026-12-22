// _clusius_set.js : a small corner of the Leiden university garden, 1594, bright sun (g02 bahce + g06 buyutec), the puppet specs
// of Clusius and his gardener, their hand props, and the sky / hedge / wall painters g04 reuses for its blurred backdrop.
//
// World (metres; a kukla of h 1.7 stands ~1.2 tall to the top of its head): ground y 0. The raised tulip bed BED runs along x
// with wooden edging, its soil .2 high, four rows of tulips; the flamed hero tulip stands in the front row at HERO. A second bed
// further back, a gravel path in front, a clipped hedge at z -3.9, the brick garden wall at z -4.5, roofs and trees beyond it,
// the sky far behind. The sun is high on the back left: short shadows fall to the right and a little toward the camera.
import * as THREE from 'three';
import { card, paintTex, rng, mix, lerp, clamp01 } from '/engine/src/layer.js';
import { OUT, LW } from '/engine/src/kukla.js';
import { tulip2D, tulipHead, TCOLS } from './_alevli_lale.js';

export const BED = { x0: -.15, x1: 3.9, z0: -1.05, z1: -.3, h: .2 };
export const BED2 = { x0: -3.6, x1: 5.6, z0: -3.05, z1: -2.4, h: .2 };
export const HEDGE_Z = -3.9, WALL_Z = -4.5;
export const HERO = { x: .26, z: -.4 };                    // the flamed tulip, front row
export const SUN = '255,246,226';

// ---------------------------------------------------------------- puppets (v5 rules come from drawKukla)
// Clusius, 67: very pale, white hair and a full soft white beard, white ruff, long black scholar's gown (no trouser band), no hat
export const CLUSIUS = { skin: '#f8efe4', hair: { style: 'fringe', col: '#e2ded8' }, hat: null, collar: 'ruff', coat: '#2a2630', trim: '#6e6258',
  beard: 'full', beardCol: '#dedad4', brows: 'flat', cheeks: .09 };
// the gardener: cream skin, straw hat, brown jerkin, linen shirt, apron
export const BAHCIVAN = { skin: '#f6e3cf', hair: { style: 'short', col: '#7a5434' }, hat: { style: 'wide', col: '#d8b660', plume: null }, collar: 'shirt',
  shirt: '#efe7d4', coat: '#76502e', apron: '#dccfb0', pants: '#4a3a2c', shoes: '#1d1611', cheeks: .16, brows: 'flat' };

// ---------------------------------------------------------------- hand props (R units at the hand; black line fingers, never skin)
const STROKE = (g, pts, w = LW * .8) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = OUT; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q); g.stroke(); };
const rod = (g, a, b, col, w) => { g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.strokeStyle = OUT; g.lineWidth = w + .09; g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
// fingers closed around a rod running along angle ang (three short wraps + a thumb)
function grip(g, x, y, ang) {
  const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c;
  for (const o of [-.1, 0, .1]) STROKE(g, [[x + c * o - nx * .13, y + s * o - ny * .13], [x + c * o + nx * .1, y + s * o + ny * .1]], LW * .75);
  STROKE(g, [[x - c * .12, y - s * .12], [x - c * .2 - nx * .08, y - s * .2 - ny * .08]], LW * .7);
}
// the walking stick: the fist at the hand, the tip on the ground (feet line y = 0 corrected for lean and bob), a knob on top
export function stick(lean = 0, bob = 0, foot = -1.55) {
  const f = (g, x, y) => {
    const fy = -foot * Math.tan(lean) - bob - .02;
    const dx = foot - x, dy = fy - y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const top = [x - ux * .42, y - uy * .42];
    rod(g, top, [foot, fy], '#7c5430', .11);
    g.strokeStyle = 'rgba(255,225,170,.45)'; g.lineWidth = .03; g.beginPath(); g.moveTo(top[0] - uy * .02, top[1] + ux * .02); g.lineTo(foot - uy * .02, fy + ux * .02); g.stroke();
    g.beginPath(); g.ellipse(top[0], top[1], .12, .1, 0, 0, 7); g.fillStyle = '#5e3c20'; g.fill(); g.lineWidth = .06; g.strokeStyle = OUT; g.stroke();
    g.beginPath(); g.rect(foot - .06, fy - .1, .12, .1); g.fillStyle = '#9a9a92'; g.fill(); g.lineWidth = .04; g.stroke();
    grip(g, x, y, Math.atan2(uy, ux));
  };
  f.key = 'stick' + lean.toFixed(3) + bob.toFixed(3) + foot.toFixed(2); f.hand = true; return f;
}
// pointing hand: index finger straight along ang (0 = right, + = down), the other fingers curled, a thumb
export function pointer(ang = 0, curl = 0) {
  const f = (g, x, y) => {
    g.save(); g.translate(x, y); g.rotate(ang);
    STROKE(g, [[0, 0], [.44 * (1 - curl * .5), 0]]);
    STROKE(g, [[0, 0], [.13, .06], [.12, .14]], LW * .75); STROKE(g, [[0, 0], [.08, .09], [.04, .17]], LW * .75);
    STROKE(g, [[0, 0], [.06, -.12], [.15, -.15]], LW * .7);
    g.restore();
  };
  f.key = 'pt' + ang.toFixed(2) + curl.toFixed(2); f.hand = true; return f;
}
// hand lens: wooden handle along ang from the fist, brass rim, glass with a magnified flamed petal inside (mag 0..1)
export function lens(ang = -.6, mag = 1, tremble = 0) {
  const f = (g, x, y) => {
    const c = Math.cos(ang), s = Math.sin(ang), r = .5;
    const hb = [x - c * .12, y - s * .12], he = [x + c * .52, y + s * .52], cx = x + c * (.52 + r), cy = y + s * (.52 + r);
    rod(g, hb, he, '#4e301a', .13);
    // glass
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip();
    g.fillStyle = 'rgba(214,232,240,.22)'; g.fillRect(cx - r, cy - r, r * 2, r * 2);
    if (mag > 0) {
      // the flamed tulip head, magnified, over a soft leafy blur
      g.globalAlpha = mag;
      const bg = g.createLinearGradient(cx, cy - r, cx, cy + r); bg.addColorStop(0, '#cfe0b8'); bg.addColorStop(1, '#7fa860'); g.fillStyle = bg; g.fillRect(cx - r, cy - r, r * 2, r * 2);
      g.save(); g.translate(cx + .02, cy + r * .78); g.rotate(.04);
      g.beginPath(); g.moveTo(-.035, 0); g.lineTo(-.035, r); g.lineTo(.035, r); g.lineTo(.035, 0); g.fillStyle = '#6f9a48'; g.fill(); g.lineWidth = .03; g.strokeStyle = OUT; g.stroke();
      tulipHead(g, r * 1.25, { flamed: true, open: .62, seed: 21, lw: .035 });
      g.restore();
      g.globalAlpha = 1;
    }
    // glass sheen
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .05; g.beginPath(); g.arc(cx, cy, r * .72, Math.PI * 1.08, Math.PI * 1.42); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(cx - r * .35, cy - r * .42, .07, .035, -.6, 0, 7); g.fill();
    g.restore();
    // brass rim
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.lineWidth = .17; g.strokeStyle = OUT; g.stroke(); g.lineWidth = .09; g.strokeStyle = '#c9a050'; g.stroke();
    g.lineWidth = .025; g.strokeStyle = 'rgba(255,240,190,.8)'; g.beginPath(); g.arc(cx, cy, r, Math.PI * .95, Math.PI * 1.45); g.stroke();
    // collar where the handle meets the rim
    const kx = x + c * .52, ky = y + s * .52; g.beginPath(); g.ellipse(kx, ky, .07, .05, ang, 0, 7); g.fillStyle = '#c9a050'; g.fill(); g.lineWidth = .04; g.strokeStyle = OUT; g.stroke();
    grip(g, x, y, ang);
  };
  f.key = 'lens' + ang.toFixed(2) + mag.toFixed(2); f.hand = true; f.lensAt = ang; return f;
}
// hand trowel: wooden handle in the fist, a pointed iron blade along ang
export function trowel(ang = 1.2) {
  const f = (g, x, y) => {
    const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c;
    rod(g, [x - c * .2, y - s * .2], [x + c * .18, y + s * .18], '#8a5c30', .12);
    const b0 = [x + c * .22, y + s * .22], tip = [x + c * .78, y + s * .78];
    g.beginPath(); g.moveTo(b0[0] + nx * .16, b0[1] + ny * .16); g.quadraticCurveTo(b0[0] + c * .35 + nx * .2, b0[1] + s * .35 + ny * .2, tip[0], tip[1]);
    g.quadraticCurveTo(b0[0] + c * .35 - nx * .2, b0[1] + s * .35 - ny * .2, b0[0] - nx * .16, b0[1] - ny * .16); g.closePath();
    const gr = g.createLinearGradient(b0[0] + nx * .2, b0[1] + ny * .2, b0[0] - nx * .2, b0[1] - ny * .2); gr.addColorStop(0, '#c4c8c8'); gr.addColorStop(1, '#6a7072');
    g.fillStyle = gr; g.fill(); g.lineWidth = .05; g.strokeStyle = OUT; g.stroke();
    g.fillStyle = 'rgba(90,60,30,.55)'; g.beginPath(); g.ellipse(tip[0] - c * .1, tip[1] - s * .1, .1, .06, ang, 0, 7); g.fill();   // soil on the tip
    grip(g, x, y, ang);
  };
  f.key = 'trw' + ang.toFixed(2); f.hand = true; return f;
}

// ---------------------------------------------------------------- painters
const lgr = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, c]) => gr.addColorStop(k, c)); return gr; };
function ink(g, w) { g.lineWidth = w; g.strokeStyle = OUT; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
function fillInk(g, fill, w) { g.fillStyle = fill; g.fill(); if (w) ink(g, w); }

// sky: clear blue, a warm haze where the sun is (upper left, no disc), soft cumulus. sun = [fx, fy] in 0..1 of the canvas
export function skyPaint(g, w, h, { sun = [.1, .05], clouds = 7, seed = 3 } = {}) {
  g.fillStyle = lgr(g, 0, 0, 0, h, [[0, '#5f9ad0'], [.5, '#8fbfe6'], [.85, '#cfe2ee'], [1, '#e9efe9']]); g.fillRect(0, 0, w, h);
  const sx = sun[0] * w, sy = sun[1] * h, sg = g.createRadialGradient(sx, sy, 0, sx, sy, w * .55);
  sg.addColorStop(0, 'rgba(255,248,228,.95)'); sg.addColorStop(.15, 'rgba(255,240,210,.55)'); sg.addColorStop(.5, 'rgba(255,236,205,.15)'); sg.addColorStop(1, 'rgba(255,236,205,0)');
  g.fillStyle = sg; g.fillRect(0, 0, w, h);
  const R = rng(seed);
  for (let c = 0; c < clouds; c++) {
    const cx = (.08 + .86 * R()) * w, cy = (.18 + .42 * R()) * h, cw = (.08 + .1 * R()) * w, ch = cw * (.32 + .1 * R());
    const puffs = [];
    for (let i = 0; i < 9; i++) { const k = i / 8; puffs.push([cx + (k - .5) * cw * 1.6, cy - Math.sin(k * Math.PI) * ch * (.5 + .5 * R()), ch * (.45 + .45 * Math.sin(k * Math.PI) + .2 * R())]); }
    g.save(); g.beginPath(); for (const [x, y, r] of puffs) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.rect(cx - cw * .9, cy - ch * .1, cw * 1.8, ch * .35);
    g.fillStyle = lgr(g, 0, cy - ch * 1.6, 0, cy + ch * .3, [[0, '#ffffff'], [.6, '#f6f7f6'], [1, '#d5e0ea']]); g.fill();
    g.restore();
  }
}
// the brick wall with a stone coping, a sunlit top, ivy patches. W x H world (canvas = W*ppu x H*ppu)
export function wallPaint(g, w, h, { W = 22, H = 2.1, seed = 4 } = {}) {
  const u = w / W, R = rng(seed), bh = .085 * u, bw = .24 * u;
  g.fillStyle = '#d7c3a4'; g.fillRect(0, 0, w, h);
  for (let r = 0, y = .14 * u; y < h; r++, y += bh) for (let x = -(r % 2) * bw / 2; x < w; x += bw) {
    g.fillStyle = mix(mix('#c06c48', '#a0583c', R()), '#d89a68', R() * .25); g.fillRect(x + u * .008, y + u * .008, bw - u * .016, bh - u * .016);
  }
  g.fillStyle = lgr(g, 0, 0, 0, h, [[0, 'rgba(255,236,200,.28)'], [.5, 'rgba(255,236,200,0)'], [1, 'rgba(40,20,10,.25)']]); g.fillRect(0, 0, w, h);
  // ivy patches
  for (let i = 0; i < 9; i++) { const x = R() * w, y = (.3 + R() * .5) * h, s = (.15 + R() * .25) * u; for (let k = 0; k < 40; k++) { g.fillStyle = mix('#3e6a2c', '#7aa24a', R()); g.beginPath(); g.ellipse(x + (R() - .5) * s * 3, y + (R() - .3) * s * 2.2, s * .16, s * .11, R() * 3, 0, 7); g.fill(); } }
  // coping
  g.beginPath(); g.rect(-2, 0, w + 4, .14 * u); fillInk(g, lgr(g, 0, 0, 0, .14 * u, [[0, '#ece4d2'], [1, '#b8ab94']]), u * .018);
  g.fillStyle = 'rgba(60,40,25,.35)'; g.fillRect(0, .14 * u, w, .03 * u);
}
// clipped hedge, W x H world: leafy, lit on top, a wavy outlined silhouette
export function hedgePaint(g, w, h, { W = 22, H = 1.5, top = .12, seed = 6 } = {}) {
  const u = w / W, R = rng(seed), y0 = top * h;
  g.beginPath(); g.moveTo(0, h); g.lineTo(0, y0);
  for (let x = 0; x <= w; x += u * .12) g.lineTo(x, y0 + Math.sin(x / u * 3.1) * u * .02 + (R() - .5) * u * .03);
  g.lineTo(w, h); g.closePath();
  g.fillStyle = lgr(g, 0, y0, 0, h, [[0, '#86b452'], [.3, '#64983f'], [1, '#3c6a2e']]); g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 2600; i++) {
    const x = R() * w, y = y0 + Math.pow(R(), 1.15) * (h - y0), k = 1 - (y - y0) / (h - y0);
    g.fillStyle = R() < .5 ? mix('#4a7c34', '#a2cc68', k * R()) : mix('#36602a', '#6a9c44', k);
    g.beginPath(); g.ellipse(x, y, u * (.03 + R() * .03), u * (.02 + R() * .02), R() * 3, 0, 7); g.fill();
  }
  g.fillStyle = lgr(g, 0, h * .7, 0, h, [[0, 'rgba(20,35,15,0)'], [1, 'rgba(20,35,15,.3)']]); g.fillRect(0, 0, w, h);
  g.restore();
  g.beginPath(); g.moveTo(0, y0); for (let x = 0; x <= w; x += u * .12) g.lineTo(x, y0 + Math.sin(x / u * 3.1) * u * .02); ink(g, u * .018);
}
// beyond the wall: tree crowns, two step-gabled brick houses, a far windmill (no towers, no spires)
export function beyondPaint(g, w, h, { W = 30, H = 6, seed = 8 } = {}) {
  const u = w / W, R = rng(seed), base = h;
  const crown = (x, y, r, col) => { g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr = r * (.75 + .25 * R()); g.moveTo(x + Math.cos(a) * r * .55 + rr, y + Math.sin(a) * r * .45); g.arc(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .45, rr, 0, 7); }
    g.fillStyle = lgr(g, 0, y - r * 1.4, 0, y + r, [[0, mix(col, '#c8e090', .35)], [1, mix(col, '#1e3a1a', .3)]]); g.fill(); };
  // windmill, far right, hazy
  const mx = w * .82, my = base - 3.1 * u;
  g.globalAlpha = .55; g.fillStyle = '#8fa2a8';
  g.beginPath(); g.moveTo(mx - .35 * u, base); g.lineTo(mx - .2 * u, my); g.lineTo(mx + .2 * u, my); g.lineTo(mx + .35 * u, base); g.fill();
  g.beginPath(); g.moveTo(mx - .25 * u, my); g.lineTo(mx, my - .3 * u); g.lineTo(mx + .25 * u, my); g.fill();
  g.strokeStyle = '#8fa2a8'; g.lineWidth = .06 * u; for (const a of [.5, 2.07, 3.64, 5.21]) { g.beginPath(); g.moveTo(mx, my - .1 * u); g.lineTo(mx + Math.cos(a) * 1.2 * u, my - .1 * u + Math.sin(a) * 1.2 * u); g.stroke(); }
  g.globalAlpha = 1;
  // houses: step gables in brick, tiled roofs
  for (const [hx, hw, hh] of [[.2, 2.8, 2.4], [.58, 2.4, 2.0]]) {
    const x0 = hx * w, wd = hw * u, ht = hh * u, top = base - ht, st = 4;
    g.beginPath(); g.moveTo(x0, base); g.lineTo(x0, top + ht * .45);
    for (let s = 0; s < st; s++) { const sx = x0 + wd * s / (st * 2), sy = top + ht * .45 - ht * .55 * s / st; g.lineTo(sx, sy - ht * .55 / st); g.lineTo(sx + wd / (st * 2), sy - ht * .55 / st); }
    g.lineTo(x0 + wd / 2, top - ht * .04);
    for (let s = st - 1; s >= 0; s--) { const sx = x0 + wd - wd * s / (st * 2), sy = top + ht * .45 - ht * .55 * s / st; g.lineTo(sx - wd / (st * 2), sy - ht * .55 / st); g.lineTo(sx, sy - ht * .55 / st); }
    g.lineTo(x0 + wd, top + ht * .45); g.lineTo(x0 + wd, base); g.closePath();
    fillInk(g, lgr(g, x0, 0, x0 + wd, 0, [[0, '#c9805a'], [1, '#9a5638']]), u * .03);
    g.fillStyle = '#f0e6d0'; for (const [wx, wy] of [[.3, .62], [.6, .62], [.45, .35]]) { g.beginPath(); g.rect(x0 + wd * wx, base - ht * (1 - wy), wd * .12, ht * .14); fillInk(g, '#3a4a5a', u * .02); }
  }
  // tree crowns in front of the houses
  for (let i = 0; i < 12; i++) { if (R() < .3) { R(); R(); R(); continue; }
    const x = (i + R() * .6) / 12 * w, r = (.45 + R() * .35) * u, cy = base - (.25 + R() * .55) * u - r;
    g.beginPath(); g.rect(x - .05 * u, cy, .1 * u, base - cy); fillInk(g, '#5a4028', u * .02);
    crown(x, cy, r, R() < .5 ? '#4f7a3a' : '#5f8a40'); }
}
// gravel path / ground: canvas x = world x, canvas y = world z (top = far). Lawn strip along the hedge.
function groundPaint(g, w, h, { X0, Z0, W, D }) {
  const u = w / W, X = x => (x - X0) * u, Z = z => (z - Z0) * u, R = rng(11);
  g.fillStyle = '#ddd0b2'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { g.fillStyle = mix(mix('#bfb092', '#efe6d0', R()), '#9a8a70', R() * .3); g.beginPath(); g.ellipse(R() * w, R() * h, u * (.008 + R() * .012), u * (.006 + R() * .008), R() * 3, 0, 7); g.fill(); }
  // lawn under the hedge
  g.fillStyle = lgr(g, 0, Z(HEDGE_Z - .5), 0, Z(-3.25), [[0, '#4f7a34'], [.8, '#6f9a48'], [1, '#86ad5a']]); g.fillRect(0, 0, w, Z(-3.25));
  for (let i = 0; i < 1400; i++) { const x = R() * w, z = R() * Z(-3.25); g.strokeStyle = mix('#3e6a2c', '#9cc468', R()); g.lineWidth = u * .008; g.beginPath(); g.moveTo(x, z); g.lineTo(x + (R() - .5) * u * .03, z - u * .04); g.stroke(); }
  // shadows of the beds (sun back left: shadows fall right and toward us)
  g.fillStyle = 'rgba(60,45,25,.32)';
  for (const B of [BED, BED2]) { g.beginPath(); g.moveTo(X(B.x0 + .1), Z(B.z1)); g.lineTo(X(B.x1), Z(B.z1)); g.lineTo(X(B.x1 + .14), Z(B.z1 + .1)); g.lineTo(X(B.x0 + .24), Z(B.z1 + .1)); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(X(B.x1), Z(B.z0)); g.lineTo(X(B.x1 + .14), Z(B.z0 + .1)); g.lineTo(X(B.x1 + .14), Z(B.z1 + .1)); g.lineTo(X(B.x1), Z(B.z1)); g.closePath(); g.fill(); }
  // light dapple + soft vignette toward the far edges
  const ev = g.createRadialGradient(X(.6), Z(-.2), u * 1.5, X(.6), Z(-.2), u * 9); ev.addColorStop(0, 'rgba(255,245,220,.12)'); ev.addColorStop(1, 'rgba(70,55,35,.3)'); g.fillStyle = ev; g.fillRect(0, 0, w, h);
}
// wooden edging (front / side of a raised bed): two planks, grain, nail heads, ink edges
function plankFace(g, w, h) {
  const R = rng(Math.round(w)); g.fillStyle = lgr(g, 0, 0, 0, h, [[0, '#b08050'], [1, '#7a5030']]); g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(60,35,15,.35)'; g.lineWidth = Math.max(1, h * .02);
  for (let i = 0; i < 10; i++) { const y = h * (.1 + .8 * R()); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + h * .04, w * .6, y - h * .04, w, y + h * .02); g.stroke(); }
  g.fillStyle = 'rgba(40,22,10,.6)'; g.fillRect(0, h * .48, w, Math.max(2, h * .03));
  g.fillStyle = 'rgba(255,230,180,.25)'; g.fillRect(0, 0, w, h * .08);
  for (let x = h * .3; x < w; x += h * 3.2) { g.fillStyle = '#3a3230'; for (const y of [.24, .74]) { g.beginPath(); g.arc(x, h * y, h * .045, 0, 7); g.fill(); } }
  const e = Math.max(2, h * .05); g.strokeStyle = OUT; g.lineWidth = e; g.strokeRect(e / 2, e / 2, w - e, h - e);
}
function soilTop(g, w, h) {
  const R = rng(17), rim = Math.min(w, h) * .06;
  g.fillStyle = '#6a4a30'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { g.fillStyle = mix('#4a3220', '#9a7450', R()); g.beginPath(); g.ellipse(R() * w, R() * h, 2 + R() * 6, 1.5 + R() * 4, R() * 3, 0, 7); g.fill(); }
  g.fillStyle = lgr(g, 0, 0, 0, h, [[0, 'rgba(255,230,190,.12)'], [1, 'rgba(0,0,0,.1)']]); g.fillRect(0, 0, w, h);
  // the plank rim around the soil
  g.fillStyle = '#a87a4a'; g.fillRect(0, 0, w, rim); g.fillRect(0, h - rim, w, rim); g.fillRect(0, 0, rim, h); g.fillRect(w - rim, 0, rim, h);
  g.strokeStyle = OUT; g.lineWidth = rim * .25; g.strokeRect(rim * .12, rim * .12, w - rim * .24, h - rim * .24); g.strokeRect(rim, rim, w - rim * 2, h - rim * 2);
}
// a row of tulip plants on a card: W world wide, plants of height ~ht, foot at the card bottom
function rowPaint(g, w, h, { W, seed, n, ht = .3, cols, flamedAt = [], skip = [], open = [.25, .7], linePx = 3 }) {
  const u = w / W, R = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = (i + .5 + (R() - .5) * .5) / n * w; if (skip.some(([a, b]) => x / u > a && x / u < b)) { R(); R(); R(); R(); continue; }
    const fl = flamedAt.includes(i), col = cols[Math.floor(R() * cols.length)], s = u * ht * (.85 + .3 * R());
    tulip2D(g, x, h - u * .02, s, { col, flamed: fl, open: lerp(open[0], open[1], R()), seed: seed * 7 + i, lean: (R() - .5) * .25, stem: .66 + R() * .1, hh: .24, linePx, leaves: 2 });
  }
}

// ---------------------------------------------------------------- props (painted, R-free: canvas units)
function wateringCan(g, w, h) {
  const s = h, cx = w * .5, by = h * .96;
  // spout
  g.beginPath(); g.moveTo(cx + s * .2, by - s * .25); g.lineTo(cx + s * .62, by - s * .72); g.lineTo(cx + s * .66, by - s * .66); g.lineTo(cx + s * .26, by - s * .17); g.closePath(); fillInk(g, '#b0703c', s * .022);
  g.beginPath(); g.ellipse(cx + s * .66, by - s * .72, s * .07, s * .045, -.8, 0, 7); fillInk(g, '#c88a4c', s * .02);
  // body
  g.beginPath(); g.moveTo(cx - s * .3, by); g.lineTo(cx - s * .27, by - s * .55); g.quadraticCurveTo(cx, by - s * .62, cx + s * .27, by - s * .55); g.lineTo(cx + s * .3, by); g.closePath();
  fillInk(g, lgr(g, cx - s * .3, 0, cx + s * .3, 0, [[0, '#e0a060'], [.45, '#b8743a'], [1, '#6e3e1c']]), s * .025);
  g.strokeStyle = 'rgba(70,35,10,.55)'; g.lineWidth = s * .02; for (const y of [.15, .42]) { g.beginPath(); g.moveTo(cx - s * .29, by - s * y); g.lineTo(cx + s * .29, by - s * y); g.stroke(); }
  // handle
  g.beginPath(); g.moveTo(cx - s * .22, by - s * .58); g.quadraticCurveTo(cx - s * .05, by - s * .98, cx + s * .2, by - s * .58); g.lineWidth = s * .07; g.strokeStyle = OUT; g.stroke(); g.lineWidth = s * .035; g.strokeStyle = '#b8743a'; g.stroke();
  g.fillStyle = 'rgba(255,235,200,.5)'; g.beginPath(); g.ellipse(cx - s * .16, by - s * .3, s * .03, s * .16, 0, 0, 7); g.fill();
}
function basketPaint(g, w, h) {
  const cx = w / 2, by = h * .95, s = h;
  g.beginPath(); g.moveTo(cx - s * .45, by - s * .5); g.lineTo(cx - s * .36, by); g.lineTo(cx + s * .36, by); g.lineTo(cx + s * .45, by - s * .5); g.closePath();
  fillInk(g, lgr(g, 0, by - s * .5, 0, by, [[0, '#d8b070'], [1, '#9a7038']]), s * .025);
  g.strokeStyle = 'rgba(90,60,25,.6)'; g.lineWidth = s * .014;
  for (let i = 1; i < 6; i++) { const y = by - s * .5 + i * s * .085; g.beginPath(); g.moveTo(cx - s * (.45 - i * .015), y); g.lineTo(cx + s * (.45 - i * .015), y); g.stroke(); }
  for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(cx + i * s * .07, by - s * .5); g.lineTo(cx + i * s * .058, by); g.stroke(); }
  // bulbs heaped on top
  const R = rng(4);
  for (let i = 0; i < 9; i++) { const x = cx + (R() - .5) * s * .7, y = by - s * (.52 + R() * .12), r = s * (.07 + R() * .03);
    g.beginPath(); g.moveTo(x, y - r * 1.5); g.quadraticCurveTo(x + r * 1.2, y - r * .3, x + r * .9, y + r * .6); g.quadraticCurveTo(x, y + r, x - r * .9, y + r * .6); g.quadraticCurveTo(x - r * 1.2, y - r * .3, x, y - r * 1.5);
    fillInk(g, lgr(g, x - r, y - r, x + r, y + r, [[0, '#d8a060'], [1, '#8a5428']]), s * .016); }
  g.beginPath(); g.ellipse(cx, by - s * .5, s * .45, s * .05, 0, 0, 7); g.lineWidth = s * .05; g.strokeStyle = OUT; g.stroke(); g.lineWidth = s * .03; g.strokeStyle = '#c49a58'; g.stroke();
}
function sundialPaint(g, w, h) {
  const cx = w / 2, by = h * .97, s = h;
  g.beginPath(); g.rect(cx - s * .16, by - s * .08, s * .32, s * .08); fillInk(g, '#b8ae9a', s * .02);
  g.beginPath(); g.moveTo(cx - s * .1, by - s * .08); g.lineTo(cx - s * .07, by - s * .7); g.lineTo(cx + s * .07, by - s * .7); g.lineTo(cx + s * .1, by - s * .08); g.closePath();
  fillInk(g, lgr(g, cx - s * .1, 0, cx + s * .1, 0, [[0, '#e6dfd0'], [1, '#a89c86']]), s * .02);
  g.beginPath(); g.ellipse(cx, by - s * .74, s * .24, s * .06, 0, 0, 7); fillInk(g, '#d8d0bc', s * .02);
  g.beginPath(); g.ellipse(cx, by - s * .77, s * .19, s * .045, 0, 0, 7); fillInk(g, '#c9a050', s * .015);
  g.beginPath(); g.moveTo(cx - s * .02, by - s * .77); g.lineTo(cx + s * .1, by - s * .92); g.lineTo(cx + s * .1, by - s * .77); g.closePath(); fillInk(g, '#8a7040', s * .012);
}
function potsPaint(g, w, h) {
  const pot = (cx, by, s) => { g.beginPath(); g.moveTo(cx - s * .5, by - s); g.lineTo(cx - s * .36, by); g.lineTo(cx + s * .36, by); g.lineTo(cx + s * .5, by - s); g.closePath();
    fillInk(g, lgr(g, cx - s * .5, 0, cx + s * .5, 0, [[0, '#e09060'], [1, '#9a4a28']]), s * .06);
    g.beginPath(); g.rect(cx - s * .55, by - s * 1.08, s * 1.1, s * .2); fillInk(g, '#c8744a', s * .05); };
  pot(w * .3, h * .97, h * .4); pot(w * .72, h * .97, h * .36); pot(w * .5, h * .97 - h * .42, h * .34);
}
function spadePaint(g, w, h) {
  const cx = w / 2;
  g.beginPath(); g.moveTo(cx, h * .02); g.lineTo(cx, h * .7); g.lineWidth = w * .2; g.strokeStyle = OUT; g.stroke(); g.lineWidth = w * .11; g.strokeStyle = '#9a6a3a'; g.stroke();
  g.beginPath(); g.moveTo(cx - w * .3, h * .04); g.lineTo(cx + w * .3, h * .04); g.lineWidth = w * .16; g.strokeStyle = OUT; g.stroke(); g.lineWidth = w * .08; g.strokeStyle = '#9a6a3a'; g.stroke();
  g.beginPath(); g.moveTo(cx - w * .34, h * .68); g.lineTo(cx + w * .34, h * .68); g.lineTo(cx + w * .3, h * .98); g.lineTo(cx - w * .3, h * .98); g.closePath(); fillInk(g, lgr(g, 0, 0, w, 0, [[0, '#b8bcbc'], [1, '#5a6064']]), w * .06);
}
function rakePaint(g, w, h) {
  const cx = w * .5;
  g.beginPath(); g.moveTo(cx - w * .1, h * .98); g.lineTo(cx + w * .1, h * .1); g.lineWidth = w * .12; g.strokeStyle = OUT; g.stroke(); g.lineWidth = w * .06; g.strokeStyle = '#a07040'; g.stroke();
  g.beginPath(); g.moveTo(cx - w * .35, h * .08); g.lineTo(cx + w * .55, h * .12); g.lineWidth = w * .12; g.strokeStyle = OUT; g.stroke(); g.lineWidth = w * .06; g.strokeStyle = '#8a5a30'; g.stroke();
  g.lineWidth = w * .035; g.strokeStyle = OUT; for (let i = 0; i < 7; i++) { const x = cx - w * .3 + i * w * .13; g.beginPath(); g.moveTo(x, h * .1); g.lineTo(x - w * .02, h * .18); g.stroke(); }
}
function barrowPaint(g, w, h) {
  const s = h;
  g.beginPath(); g.moveTo(w * .12, h * .22); g.lineTo(w * .78, h * .22); g.lineTo(w * .7, h * .62); g.lineTo(w * .2, h * .62); g.closePath(); fillInk(g, woodGr(g, h), s * .03);
  g.strokeStyle = 'rgba(50,30,12,.5)'; g.lineWidth = s * .02; for (const y of [.35, .48]) { g.beginPath(); g.moveTo(w * .15, h * y); g.lineTo(w * .74, h * y); g.stroke(); }
  g.beginPath(); g.moveTo(w * .7, h * .5); g.lineTo(w * .98, h * .3); g.lineWidth = s * .06; g.strokeStyle = OUT; g.stroke(); g.lineWidth = s * .03; g.strokeStyle = '#8a5a30'; g.stroke();
  g.beginPath(); g.arc(w * .2, h * .74, s * .2, 0, 7); fillInk(g, '#6a4424', s * .03); g.beginPath(); g.arc(w * .2, h * .74, s * .05, 0, 7); fillInk(g, '#3a2414', s * .02);
  g.beginPath(); g.moveTo(w * .62, h * .62); g.lineTo(w * .64, h * .97); g.lineWidth = s * .05; g.strokeStyle = OUT; g.stroke();
}
const woodGr = (g, h) => lgr(g, 0, 0, 0, h, [[0, '#b08050'], [1, '#6e4628']]);
function stakePaint(g, w, h, text) {
  g.beginPath(); g.moveTo(w * .46, h * .4); g.lineTo(w * .54, h * .4); g.lineTo(w * .52, h * .99); g.lineTo(w * .48, h * .99); g.closePath(); fillInk(g, '#a07a4a', w * .03);
  g.beginPath(); g.rect(w * .08, h * .04, w * .84, h * .38); fillInk(g, '#efe7d2', w * .035);
  g.fillStyle = '#3a2a1a'; g.font = `700 ${h * .2}px 'Segoe Script'`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h * .24);
}
function birdPaint(g, w, h) {
  const cx = w * .45, cy = h * .55, s = h * .3;
  g.beginPath(); g.ellipse(cx, cy, s * 1.1, s * .8, -.2, 0, 7); fillInk(g, lgr(g, 0, cy - s, 0, cy + s, [[0, '#9a6a44'], [1, '#d8b890']]), s * .12);
  g.beginPath(); g.arc(cx + s * .9, cy - s * .7, s * .55, 0, 7); fillInk(g, '#8a5a3a', s * .12);
  g.beginPath(); g.moveTo(cx - s * .9, cy - s * .1); g.lineTo(cx - s * 2, cy - s * .6); g.lineTo(cx - s * 1.8, cy + s * .1); g.closePath(); fillInk(g, '#6a4a30', s * .1);
  g.fillStyle = OUT; g.beginPath(); g.arc(cx + s * 1.05, cy - s * .8, s * .1, 0, 7); g.fill();
  g.beginPath(); g.moveTo(cx + s * 1.4, cy - s * .75); g.lineTo(cx + s * 1.75, cy - s * .62); g.lineTo(cx + s * 1.4, cy - s * .55); g.closePath(); fillInk(g, '#d8a040', s * .06);
  g.strokeStyle = OUT; g.lineWidth = s * .08; for (const dx of [-.2, .25]) { g.beginPath(); g.moveTo(cx + s * dx, cy + s * .75); g.lineTo(cx + s * dx, cy + s * 1.25); g.stroke(); }
}
function wingPaint(g, w, h) {
  // cabbage-white wing (hinged at the left edge): cream, a grey tip, one dot, ink edge
  g.beginPath(); g.moveTo(1, h * .55); g.quadraticCurveTo(w * .3, h * .02, w * .95, h * .12); g.quadraticCurveTo(w * 1.0, h * .5, w * .55, h * .72); g.quadraticCurveTo(w * .7, h * .98, w * .3, h * .95); g.quadraticCurveTo(w * .05, h * .8, 1, h * .55); g.closePath();
  fillInk(g, '#f6f2e6', h * .05);
  g.save(); g.clip(); g.fillStyle = '#8a8a90'; g.beginPath(); g.ellipse(w * .9, h * .15, w * .22, h * .14, .4, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#5a5a62'; g.beginPath(); g.arc(w * .55, h * .38, h * .05, 0, 7); g.fill();
}
// soft shadow blob lying on the ground
function shadowPaint(g, w, h) { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(50,38,22,.42)'); gr.addColorStop(.6, 'rgba(50,38,22,.24)'); gr.addColorStop(1, 'rgba(50,38,22,0)'); g.save(); g.scale(1, h / w); g.fillStyle = gr; g.fillRect(0, 0, w, w); g.restore(); }

// ---------------------------------------------------------------- helpers to place things
function plane(parent, w, h, draw, { pos, rot, ppu = 100 } = {}) {
  const P = paintTex(Math.min(4096, w * ppu), Math.min(4096, h * ppu), draw);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: P.tex, side: THREE.DoubleSide }));
  if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); parent.add(m); return m;
}
function box(parent, [w, h, d], pos, faces, ppu = 300) {
  const order = ['px', 'nx', 'py', 'ny', 'pz', 'nz'], dims = { px: [d, h], nx: [d, h], py: [w, d], ny: [w, d], pz: [w, h], nz: [w, h] };
  const mats = order.map(k => { const f = faces[k] ?? faces.all ?? '#5a3a22'; if (typeof f === 'string') return new THREE.MeshBasicMaterial({ color: new THREE.Color(f) });
    const [a, b] = dims[k]; return new THREE.MeshBasicMaterial({ map: paintTex(Math.max(8, Math.min(4096, a * ppu)), Math.max(8, Math.min(4096, b * ppu)), f).tex }); });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.set(...pos); parent.add(m); return m;
}
export function standee(parent, w, h, draw, { x = 0, y = 0, z = 0, px = 300, order = 30, add = false } = {}) { return card(parent, w, h, draw, { px, order, pos: [x, y + h / 2, z], add }); }
export function shadowAt(parent, x, z, w, d, { order = 8, k = 1 } = {}) {
  const m = card(parent, w, d, shadowPaint, { px: 80, order, pos: [x, .004, z], rot: [-Math.PI / 2, 0, 0], noDepth: true }); m.material.opacity = k; return m;
}

// ---------------------------------------------------------------- the set
export function buildGarden(G) {
  const S = { props: {} };
  // sky + the world beyond the wall + wall + hedge
  card(G, 120, 46, (g, w, h) => skyPaint(g, w, h, { sun: [.18, .02], clouds: 9 }), { px: 22, pos: [0, 14, -40], order: 0, noDepth: false });
  card(G, 30, 6, (g, w, h) => beyondPaint(g, w, h, { W: 30, H: 6 }), { px: 70, pos: [1, 4.0, -9], order: 1 });
  plane(G, 22, 1.75, (g, w, h) => wallPaint(g, w, h, { W: 22, H: 1.75 }), { pos: [1, .875, WALL_Z], ppu: 110 });
  card(G, 22, 1.3, (g, w, h) => hedgePaint(g, w, h, { W: 22, H: 1.3 }), { px: 110, pos: [1, .65, HEDGE_Z], order: 2 });
  // topiary balls on the hedge line
  for (const x of [-2.2, 4.4]) card(G, .9, 1.9, (g, w, h) => { const cx = w / 2, r = w * .42;
    g.beginPath(); g.rect(cx - w * .05, h * .5, w * .1, h * .5); fillInk(g, '#6a4424', w * .02);
    g.beginPath(); g.arc(cx, h * .36, r, 0, 7); fillInk(g, lgr(g, 0, h * .36 - r, 0, h * .36 + r, [[0, '#86b452'], [1, '#2f5a26']]), w * .025);
    const R = rng(x * 10 + 50); for (let i = 0; i < 160; i++) { const a = R() * 7, rr = r * Math.sqrt(R()) * .95; g.fillStyle = mix('#3b6a2c', '#9cc864', R() * (1 - (Math.sin(a) * rr / r + 1) / 2)); g.beginPath(); g.ellipse(cx + Math.cos(a) * rr, h * .36 + Math.sin(a) * rr, w * .03, w * .02, R() * 3, 0, 7); g.fill(); } },
    { px: 160, pos: [x, .9, HEDGE_Z + .35], order: 3 });
  // a sparrow on the wall coping
  S.bird = card(G, .16, .12, birdPaint, { px: 600, pos: [-.6, 1.81, WALL_Z + .05], order: 3 });
  // ground
  const GW = 26, GD = 18, X0 = -12, Z0 = -WALL_Z * 0 - 4.6;
  plane(G, GW, GD, (g, w, h) => groundPaint(g, w, h, { X0, Z0, W: GW, D: GD }), { pos: [X0 + GW / 2, 0, Z0 + GD / 2], rot: [-Math.PI / 2, 0, 0], ppu: 90 });
  // the raised beds: painted boxes (opaque, they occlude the rows and the kneeling gardener)
  for (const B of [BED, BED2]) {
    const w = B.x1 - B.x0, d = B.z1 - B.z0;
    box(G, [w, B.h, d], [(B.x0 + B.x1) / 2, B.h / 2, (B.z0 + B.z1) / 2], { pz: plankFace, nz: plankFace, px: plankFace, nx: plankFace, py: soilTop, ny: '#3a2818' }, B === BED ? 900 : 200);
  }
  // tulip rows (front bed): front row leaves a gap at the hero; rows further back
  const cA = [TCOLS.red, TCOLS.red, TCOLS.yellow, TCOLS.white, TCOLS.red, TCOLS.pink, TCOLS.orange];
  const rowsA = [
    { z: -.42, seed: 3, n: 15, skip: [[HERO.x - BED.x0 - .14, HERO.x - BED.x0 + .14]], flamedAt: [9] },
    { z: -.6, seed: 5, n: 14, flamedAt: [4] },
    { z: -.78, seed: 8, n: 15, flamedAt: [], skip: [[1.5 - BED.x0 - .2, 1.5 - BED.x0 + .16]] },
    { z: -.95, seed: 12, n: 14, flamedAt: [10], skip: [[1.5 - BED.x0 - .22, 1.5 - BED.x0 + .2]] },
  ];
  S.rows = [];
  rowsA.forEach((r, i) => {
    const W = BED.x1 - BED.x0 - .08, H = .42;
    const m = card(G, W, H, (g, w, h) => rowPaint(g, w, h, { W, seed: r.seed, n: r.n, cols: cA, flamedAt: r.flamedAt, skip: r.skip || [], ht: .3, open: [.3, .75], linePx: 4 }),
      { px: i === 0 ? 900 : 600, pos: [(BED.x0 + BED.x1) / 2, BED.h - .015 + H / 2, r.z], order: 12 - i });
    S.rows.push(m);
  });
  // the hero flamed tulip (its own card: g06 looks at it closely). Foot at the soil, ~.36 tall
  S.hero = card(G, .34, .44, (g, w, h) => {
    const u = w / .34;
    tulip2D(g, w * .5, h - u * .015, u * .36, { flamed: true, open: .62, seed: 21, lean: .04, stem: .66, hh: .27, linePx: 5, leaves: 2 });
    // one tiny aphid on the right leaf (nobody knew in 1594)
    const ax = w * .64, ay = h - u * .088, a = u * .013;
    g.strokeStyle = OUT; g.lineWidth = a * .16; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(ax + k * a * .45, ay + a * .3); g.lineTo(ax + k * a * .75, ay + a * .95); g.stroke(); }
    g.beginPath(); g.moveTo(ax + a * .9, ay - a * .35); g.lineTo(ax + a * 1.5, ay - a * 1.0); g.stroke();
    g.beginPath(); g.ellipse(ax, ay, a, a * .66, -.4, 0, 7); g.fillStyle = '#a6c850'; g.fill(); g.lineWidth = a * .18; g.stroke();
    g.beginPath(); g.arc(ax + a * .85, ay - a * .4, a * .38, 0, 7); g.fillStyle = '#86a83a'; g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,230,.7)'; g.beginPath(); g.ellipse(ax - a * .3, ay - a * .25, a * .3, a * .15, -.4, 0, 7); g.fill();
  }, { px: 2400, pos: [HERO.x, BED.h - .015 + .22, HERO.z], order: 13 });
  // back bed rows (soft in the lens blur)
  const cB = [TCOLS.yellow, TCOLS.red, TCOLS.purple, TCOLS.white, TCOLS.orange, TCOLS.red];
  for (const [z, seed] of [[-2.55, 31], [-2.75, 33], [-2.92, 37]]) {
    const W = BED2.x1 - BED2.x0 - .1, H = .42;
    card(G, W, H, (g, w, h) => rowPaint(g, w, h, { W, seed, n: 34, cols: cB, ht: .3, open: [.3, .8], linePx: 3 }), { px: 240, pos: [(BED2.x0 + BED2.x1) / 2, BED2.h - .015 + H / 2, z], order: 5 });
  }
  // name stakes at the front edge of the bed
  [['Tulipa', 1.2], ['Turcica', 2.6]].forEach(([t, x], i) => standee(G, .16, .2, (g, w, h) => stakePaint(g, w, h, t), { x, y: BED.h - .06, z: -.33, px: 1200, order: 14 }));
  // props on the gravel and around
  S.props.can = standee(G, .36, .32, wateringCan, { x: -1.3, z: .55, px: 800, order: 24 });
  S.props.basket = standee(G, .34, .3, basketPaint, { x: 2.35, z: -.08, px: 700, order: 16 });
  standee(G, .5, .78, sundialPaint, { x: -2.45, z: -1.75, px: 400, order: 9 });
  standee(G, .55, .45, potsPaint, { x: 4.35, z: -1.55, px: 400, order: 9 });
  standee(G, .2, .85, spadePaint, { x: 3.25, y: BED2.h - .2, z: -2.7, px: 400, order: 7 });
  standee(G, .45, 1.15, rakePaint, { x: 2.3, z: -3.75, px: 300, order: 4 });
  standee(G, 1.1, .55, barrowPaint, { x: -3.0, z: -3.45, px: 300, order: 4 });
  // shadows of the props
  shadowAt(G, -1.12, .62, .45, .14); shadowAt(G, 2.48, -.02, .42, .12); shadowAt(G, -2.3, -1.7, .45, .14); shadowAt(G, 4.48, -1.48, .6, .16);
  // a cabbage white butterfly: two wing cards hinged at the body
  const bf = new THREE.Group(); G.add(bf);
  const wl = new THREE.Group(), wr = new THREE.Group(); bf.add(wl, wr);
  const wingL = card(wl, .07, .06, wingPaint, { px: 1400, order: 25, pos: [.035, 0, 0] }); const wingR = card(wr, .07, .06, wingPaint, { px: 1400, order: 25, pos: [.035, 0, 0] });
  wr.rotation.y = Math.PI; wingL.material.side = wingR.material.side = THREE.DoubleSide;
  card(bf, .012, .05, (g, w, h) => { g.beginPath(); g.ellipse(w / 2, h / 2, w * .45, h * .48, 0, 0, 7); fillInk(g, '#3a3036', w * .15); }, { px: 1400, order: 26 });
  S.butterfly = { g: bf, wl, wr };
  return S;
}
// butterfly flutter along a path p(t) -> [x, y, z]
export function flutter(B, t, p) {
  const [x, y, z] = p(t); B.g.position.set(x, y + Math.sin(t * 9) * .02, z);
  const f = Math.sin(t * 38) * .9 + .2; B.wl.rotation.y = f; B.wr.rotation.y = Math.PI - f;
  B.g.rotation.set(-.3, Math.sin(t * 1.3) * .5, Math.sin(t * 2.3) * .15);
}
