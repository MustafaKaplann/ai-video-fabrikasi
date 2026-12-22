// _tuccar_bahce.js : painters for o01, a rich merchant's walled town garden in Haarlem, golden afternoon (spring, tulip time).
// Sun: low, from the LEFT and a little in front of the camera, so faces toward us are lit, the left sides glow, and long
// soft shadows run to the right and away (+x, -z). Shadows are painted (ground texture + flat shadow cards).
// World: ground y = 0. Subjects near z = 0. Garden wall right at x = 3.8, back wall z = -10.2, house back facade z = -10.
import { rng, mix, lerp, clamp01 } from '/engine/src/layer.js';
import { INK, lg, rg, ink, fillInk, shade } from './_lale_kitabi.js';

export const SHDIR = [.88, -.47];                     // shadow direction on the ground (x, z), unit-ish
export const SHLEN = 2.1;                             // shadow length / object height (low sun)
const SHCOL = '58,36,58';                             // shadow tint (warm violet: golden light, cool shade)

// ---------------------------------------------------------------- sky + far town
export function skyPaint(g, w, h, M) {
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#7c9fbd'], [.3, '#a9b9c0'], [.55, '#e6cf9e'], [.72, '#f6c47a'], [1, '#f0a85e']]); g.fillRect(0, 0, w, h);
  // the sun: low on the left, off the frame; a big soft warm bloom (no disc)
  const sx = M.X(-34), sy = M.Y(5);
  g.fillStyle = rg(g, sx, sy, 0, w * .5, [[0, 'rgba(255,250,225,1)'], [.1, 'rgba(255,232,170,.75)'], [.35, 'rgba(255,205,130,.3)'], [1, 'rgba(255,190,110,0)']]); g.fillRect(0, 0, w, h);
  // clouds: long soft banks, lit gold from below-left, lilac on top
  const R = rng(4);
  for (let i = 0; i < 16; i++) {
    const cx = R() * w, cy = M.Y(8 + R() * 11), cw = w * (.06 + R() * .12), ch = cw * (.12 + R() * .08);
    for (let j = 0; j < 7; j++) {
      const x = cx + (j - 3) * cw * .28 + (R() - .5) * cw * .2, y = cy + (R() - .5) * ch * .6, r = ch * (.7 + R() * .6);
      g.fillStyle = rg(g, x, y + r * .3, 0, r * 1.4, [[0, 'rgba(255,232,196,.5)'], [.6, 'rgba(250,214,176,.25)'], [1, 'rgba(250,214,176,0)']]);
      g.beginPath(); g.ellipse(x, y, r * 1.6, r, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(150,140,170,.12)'; g.beginPath(); g.ellipse(x + r * .3, y - r * .35, r * 1.3, r * .5, 0, 0, 7); g.fill();
    }
  }
}
function gableHouse(g, X, Y, x0, W, He, Ht, type, brick, trim, R, lit = 1) {
  const pts = [[x0, 0], [x0, He]];
  if (type === 'step') { const n = 4, tw = W * .22, rise = (Ht - He) / (n + .3); for (let i = 1; i <= n; i++) { const ins = (W - tw) / 2 * i / n; pts.push([x0 + ins - (W - tw) / 2 / n, He + rise * i], [x0 + ins, He + rise * i]); } pts.push([x0 + (W - tw) / 2, Ht], [x0 + (W + tw) / 2, Ht]); for (let i = n; i >= 1; i--) { const ins = (W - tw) / 2 * i / n; pts.push([x0 + W - ins, He + rise * i], [x0 + W - ins + (W - tw) / 2 / n, He + rise * i]); } }
  else if (type === 'bell') { pts.push([x0 + W * .12, He + (Ht - He) * .35], [x0 + W * .3, He + (Ht - He) * .7], [x0 + W * .36, Ht - .3], [x0 + W / 2, Ht], [x0 + W * .64, Ht - .3], [x0 + W * .7, He + (Ht - He) * .7], [x0 + W * .88, He + (Ht - He) * .35]); }
  else pts.push([x0 + W / 2, Ht]);
  pts.push([x0 + W, He], [x0 + W, 0]);
  g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.closePath();
  g.fillStyle = lg(g, X(x0), 0, X(x0 + W), 0, [[0, mix(brick, '#ffd9a0', .35 * lit)], [1, mix(brick, '#5a3040', .25)]]); g.fill();
  g.save(); g.clip();
  g.fillStyle = 'rgba(40,20,20,.18)'; for (let y = .9; y < Ht; y += 1.6) for (let x = x0 + .5; x < x0 + W - .4; x += 1.1) g.fillRect(X(x), Y(y + .9), (X(.5) - X(0)), (X(.9) - X(0)));
  g.fillStyle = `rgba(255,230,170,${.25 * lit})`; for (let y = .9; y < Ht; y += 1.6) for (let x = x0 + .5; x < x0 + W - .4; x += 1.1) if (R() < .35) g.fillRect(X(x), Y(y + .9), (X(.5) - X(0)), (X(.9) - X(0)) * .5);
  g.restore();
  g.lineWidth = (X(1) - X(0)) * .05; g.strokeStyle = 'rgba(40,24,24,.55)'; g.stroke();
}
// far town beyond the garden walls: gabled houses + chimneys + tree crowns, hazy in the golden air (no towers)
export function farTownPaint(g, w, h, M) {
  const R = rng(12);
  const cols = ['#b0705a', '#9a6a5a', '#b88a6a', '#a05a48', '#8a6a62'];
  let x = -20;
  while (x < 20) { const W = 3 + R() * 2.4, He = 4 + R() * 2.6, Ht = He + 1.8 + R() * 1.6; const t = ['step', 'bell', 'step', 'plain'][Math.floor(R() * 4)];
    gableHouse(g, M.X, M.Y, x, W, He, Ht, t, cols[Math.floor(R() * cols.length)], '#e0d0b0', R, .8);
    if (R() < .6) { g.fillStyle = '#6a4a44'; g.fillRect(M.X(x + W * .75), M.Y(Ht - .2), M.S(.35), M.S(.9)); }
    x += W + .05; }
  // haze toward the horizon
  g.fillStyle = lg(g, 0, M.Y(9), 0, M.Y(0), [[0, 'rgba(246,206,150,.15)'], [1, 'rgba(246,206,150,.55)']]); g.fillRect(0, 0, w, h);
}
// a tree crown: clustered leaf blobs, gold on the left, shade on the right; trunk
export function treePaint(g, w, h, { seed = 3, trunk = true, k = 1 } = {}) {
  const R = rng(seed), cx = w / 2, base = h * .98;
  if (trunk) { g.beginPath(); g.moveTo(cx - w * .04, base); g.quadraticCurveTo(cx - w * .02, h * .6, cx - w * .01, h * .45); g.lineTo(cx + w * .03, h * .45); g.quadraticCurveTo(cx + w * .03, h * .62, cx + w * .06, base); g.closePath(); fillInk(g, lg(g, cx - w * .05, 0, cx + w * .06, 0, [[0, '#8a6a48'], [1, '#3a2a22']]), w * .01); }
  const blobs = [];
  for (let i = 0; i < 46; i++) { const a = R() * 7, rr = Math.sqrt(R()); blobs.push([cx + Math.cos(a) * rr * w * .36, h * .32 + Math.sin(a) * rr * h * .24, w * (.07 + R() * .07)]); }
  blobs.sort((a, b) => a[1] - b[1]);
  for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#2e4a2a'; g.fill(); }
  for (const [x, y, r] of blobs) {
    const lit = clamp01(.5 - (x - cx) / (w * .7));
    g.beginPath(); g.arc(x, y, r * .92, 0, 7);
    g.fillStyle = rg(g, x - r * .4, y - r * .4, r * .1, r * 1.1, [[0, mix('#a8b04e', '#ffd27a', lit * .45 * k)], [.6, mix('#5e7a36', '#a89a40', lit * .3 * k)], [1, '#33502c']]); g.fill();
  }
  g.strokeStyle = 'rgba(20,30,15,.5)'; g.lineWidth = w * .004; for (const [x, y, r] of blobs.slice(-14)) { g.beginPath(); g.arc(x, y, r * .92, Math.PI * .1, Math.PI * .8); g.stroke(); }
}

// ---------------------------------------------------------------- the merchant's house: back facade with a step gable
export const HOUSE = { W: 5.6, He: 3.9, Ht: 6.15, door: 1.45 };
export function facadePaint(g, w, h) {
  const { W, He, Ht } = HOUSE, k = w / W, X = m => m * k, Y = m => h - m * k, R = rng(21);
  const n = 4, tw = 1.05, rise = (Ht - He) / (n + .35);
  const sil = () => { g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(0), Y(He));
    for (let i = 1; i <= n; i++) { const ins = (W - tw) / 2 * i / n; g.lineTo(X(ins - (W - tw) / 2 / n), Y(He + rise * i)); g.lineTo(X(ins), Y(He + rise * i)); }
    g.lineTo(X((W - tw) / 2), Y(Ht)); g.lineTo(X((W + tw) / 2), Y(Ht));
    for (let i = n; i >= 1; i--) { const ins = (W - tw) / 2 * i / n; g.lineTo(X(W - ins), Y(He + rise * i)); g.lineTo(X(W - ins + (W - tw) / 2 / n), Y(He + rise * i)); }
    g.lineTo(X(W), Y(He)); g.lineTo(X(W), Y(0)); g.closePath(); };
  // brick in golden side light: warm on the left, cooler to the right
  sil(); g.fillStyle = lg(g, 0, 0, w, 0, [[0, '#d98458'], [.5, '#bc5e40'], [1, '#93473a']]); g.fill();
  g.save(); sil(); g.clip();
  g.strokeStyle = 'rgba(70,28,18,.2)'; g.lineWidth = Math.max(1, k * .016);
  for (let y = .14, r = 0; y < Ht; y += .14, r++) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(w, Y(y)); g.stroke(); for (let x = (r % 2) * .21; x < W; x += .42) { g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x), Y(y - .14)); g.stroke(); } }
  for (let i = 0; i < 520; i++) { const x = R() * W, y = Math.floor(R() * Ht / .14) * .14; g.fillStyle = R() < .5 ? 'rgba(255,210,160,.1)' : 'rgba(60,20,20,.1)'; g.fillRect(X(x), Y(y + .14), .4 * k, .13 * k); }
  // stone bands + plinth
  const band = (y, hh) => { g.fillStyle = lg(g, 0, 0, w, 0, [[0, '#f6e6c4'], [1, '#c9b48e']]); g.fillRect(0, Y(y + hh), w, hh * k); g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = k * .015; g.strokeRect(-2, Y(y + hh), w + 4, hh * k); };
  band(2.05, .14); band(He - .12, .18); g.fillStyle = '#8a7e72'; g.fillRect(0, Y(.45), w, .45 * k); g.fillStyle = 'rgba(255,230,190,.2)'; g.fillRect(0, Y(.45), w * .5, .45 * k);
  g.restore();
  // a cross window: stone frame, leaded upper lights (gold glints), shutters below; reveal shadow to the right
  const win = (cx, y0, ww, wh, shut = true) => {
    const x0 = cx - ww / 2;
    g.fillStyle = 'rgba(60,24,30,.35)'; g.beginPath(); g.moveTo(X(x0 + ww), Y(y0 + wh)); g.lineTo(X(x0 + ww + .22), Y(y0 + wh - .1)); g.lineTo(X(x0 + ww + .22), Y(y0 - .1)); g.lineTo(X(x0 + ww), Y(y0)); g.fill();
    // relieving arch
    g.save(); g.beginPath(); g.arc(X(cx), Y(y0 + wh), ww / 2 * k + .2 * k, Math.PI, 0); g.lineWidth = .18 * k;
    for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(X(cx), Y(y0 + wh), ww / 2 * k + .1 * k, Math.PI + i * Math.PI / 9, Math.PI + (i + 1) * Math.PI / 9); g.strokeStyle = i % 2 ? '#f0dcb8' : '#b04a34'; g.stroke(); }
    g.restore();
    g.fillStyle = '#efe2c4'; g.fillRect(X(x0 - .08), Y(y0 + wh + .06), (ww + .16) * k, (wh + .12) * k);
    const gx = X(x0), gy = Y(y0 + wh), gw = ww * k, gh = wh * k;
    g.fillStyle = lg(g, gx, gy, gx + gw, gy + gh, [[0, '#ffe7b0'], [.35, '#c9a46a'], [.6, '#3a4658'], [1, '#26303e']]); g.fillRect(gx, gy, gw, gh);
    // leading: small diamonds in the upper half
    g.save(); g.beginPath(); g.rect(gx, gy, gw, gh * .45); g.clip(); g.strokeStyle = 'rgba(30,24,20,.7)'; g.lineWidth = k * .012; const d = .14 * k;
    for (let i = -10; i < 20; i++) { g.beginPath(); g.moveTo(gx + i * d, gy); g.lineTo(gx + i * d + gh, gy + gh); g.stroke(); g.beginPath(); g.moveTo(gx + i * d, gy); g.lineTo(gx + i * d - gh, gy + gh); g.stroke(); }
    g.restore();
    if (shut) for (const sd of [0, 1]) { const sx = gx + sd * gw / 2, sy = gy + gh * .5; g.fillStyle = lg(g, sx, 0, sx + gw / 2, 0, [[0, '#4f7a52'], [1, '#2f4e38']]); g.fillRect(sx, sy, gw / 2, gh * .5);
      g.strokeStyle = '#e9d9b6'; g.lineWidth = k * .03; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + gw / 2, sy + gh * .5); g.moveTo(sx + gw / 2, sy); g.lineTo(sx, sy + gh * .5); g.stroke(); }
    g.fillStyle = '#efe2c4'; g.fillRect(gx + gw / 2 - .04 * k, gy, .08 * k, gh); g.fillRect(gx, gy + gh * .45, gw, .07 * k);
    g.strokeStyle = INK; g.lineWidth = k * .03; g.strokeRect(X(x0 - .08), Y(y0 + wh + .06), (ww + .16) * k, (wh + .12) * k); g.strokeRect(gx, gy, gw, gh);
    g.fillStyle = 'rgba(255,248,220,.55)'; g.beginPath(); g.moveTo(gx + gw * .08, gy + gh * .05); g.lineTo(gx + gw * .3, gy + gh * .05); g.lineTo(gx + gw * .08, gy + gh * .3); g.fill();
  };
  win(.85, .8, .85, 1.05); win(4.75, .8, .85, 1.05);
  win(.85, 2.45, .8, 1.05); win(2.8, 2.45, .8, 1.05); win(4.75, 2.45, .8, 1.05);
  win(W / 2, He + .35, .62, .8, false);
  // hoist doors + beam in the gable top
  g.fillStyle = '#3a5a40'; g.fillRect(X(W / 2 - .24), Y(Ht - .2), .48 * k, .5 * k); g.strokeStyle = INK; g.lineWidth = k * .03; g.strokeRect(X(W / 2 - .24), Y(Ht - .2), .48 * k, .5 * k);
  // the garden door: stone frame, cornice, green double door, fanlight, three steps
  const dx = HOUSE.door * 1.95, dw = 1.0, dh = 1.75;
  g.fillStyle = '#efe2c4'; g.fillRect(X(dx - dw / 2 - .14), Y(.42 + dh + .55), (dw + .28) * k, (dh + .55) * k); g.fillRect(X(dx - dw / 2 - .26), Y(.42 + dh + .7), (dw + .52) * k, .15 * k);
  g.strokeStyle = INK; g.lineWidth = k * .03; g.strokeRect(X(dx - dw / 2 - .14), Y(.42 + dh + .55), (dw + .28) * k, (dh + .55) * k); g.strokeRect(X(dx - dw / 2 - .26), Y(.42 + dh + .7), (dw + .52) * k, .15 * k);
  g.fillStyle = lg(g, 0, Y(.42 + dh + .45), 0, Y(.42 + dh), [[0, '#ffe2a8'], [1, '#c98a4a']]); g.fillRect(X(dx - dw / 2), Y(.42 + dh + .42), dw * k, .4 * k);
  g.fillStyle = lg(g, X(dx - dw / 2), 0, X(dx + dw / 2), 0, [[0, '#4a7450'], [1, '#2a4632']]); g.fillRect(X(dx - dw / 2), Y(.42 + dh), dw * k, dh * k);
  g.strokeRect(X(dx - dw / 2), Y(.42 + dh), dw * k, dh * k); g.beginPath(); g.moveTo(X(dx), Y(.42 + dh)); g.lineTo(X(dx), Y(.42)); g.stroke();
  for (const sd of [-1, 1]) for (const [py, ph] of [[.2, .55], [.9, .75]]) { const px = sd < 0 ? dx - dw / 2 + .1 : dx + .1; g.strokeStyle = 'rgba(15,25,15,.6)'; g.lineWidth = k * .02; g.strokeRect(X(px), Y(.42 + py + ph), (dw / 2 - .2) * k, ph * k); }
  g.fillStyle = '#e0b04a'; g.beginPath(); g.arc(X(dx - .16), Y(.42 + 1.0), .05 * k, 0, 7); g.arc(X(dx + .16), Y(.42 + 1.0), .05 * k, 0, 7); g.fill();
  for (let i = 0; i < 3; i++) { const sw = dw + .9 - i * .22, sy = i * .14; g.fillStyle = mix('#d8ccb4', '#8a8070', i * .15); g.fillRect(X(dx - sw / 2), Y(sy + .14), sw * k, .14 * k); g.strokeStyle = INK; g.lineWidth = k * .02; g.strokeRect(X(dx - sw / 2), Y(sy + .14), sw * k, .14 * k); }
  // climbing rose beside the door (pink + cream blooms)
  g.strokeStyle = '#4a3a24'; g.lineWidth = k * .03; g.beginPath(); g.moveTo(X(dx + .8), Y(0)); g.bezierCurveTo(X(dx + .9), Y(1), X(dx + .6), Y(1.8), X(dx + .75), Y(2.6)); g.stroke();
  for (let i = 0; i < 60; i++) { const t = R(), x = dx + .75 + Math.sin(t * 9) * .25 + (R() - .5) * .3, y = t * 2.6; g.fillStyle = R() < .6 ? '#4e7038' : '#6a8a44'; g.beginPath(); g.ellipse(X(x), Y(y), .09 * k, .055 * k, R() * 3, 0, 7); g.fill(); if (R() < .3) { g.fillStyle = R() < .5 ? '#f2b8b8' : '#f8e8d0'; g.beginPath(); g.arc(X(x + .04), Y(y + .04), .055 * k, 0, 7); g.fill(); } }
  // gable caps + finial, iron wall anchors
  g.fillStyle = '#efe2c4'; g.strokeStyle = INK; g.lineWidth = k * .025;
  for (let i = 1; i <= n; i++) { const ins = (W - tw) / 2 * i / n, prev = ins - (W - tw) / 2 / n; for (const x0 of [prev - .06, W - ins - .06]) { g.fillRect(X(x0), Y(He + rise * i + .1), (ins - prev + .12) * k, .12 * k); g.strokeRect(X(x0), Y(He + rise * i + .1), (ins - prev + .12) * k, .12 * k); } }
  g.fillRect(X((W - tw) / 2 - .06), Y(Ht + .1), (tw + .12) * k, .12 * k); g.strokeRect(X((W - tw) / 2 - .06), Y(Ht + .1), (tw + .12) * k, .12 * k);
  g.beginPath(); g.arc(X(W / 2), Y(Ht + .28), .14 * k, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#1e1614'; g.lineWidth = k * .05; for (const x of [.3, W - .3]) for (const y of [2.15, He]) { g.beginPath(); g.moveTo(X(x), Y(y + .3)); g.bezierCurveTo(X(x + .16), Y(y + .15), X(x - .16), Y(y - .1), X(x), Y(y - .28)); g.stroke(); }
  // light: dappled shade of a tree on the right part, warm wash on the left
  g.save(); sil(); g.clip();
  for (let i = 0; i < 26; i++) { const x = W * (.62 + R() * .45), y = R() * He * 1.1, r = (.25 + R() * .45) * k; g.fillStyle = `rgba(${SHCOL},${.12 + R() * .1})`; g.beginPath(); g.ellipse(X(x), Y(y), r * 1.4, r, R() * 3, 0, 7); g.fill(); }
  g.fillStyle = lg(g, 0, 0, w, 0, [[0, 'rgba(255,214,140,.22)'], [.45, 'rgba(255,214,140,0)']]); g.fillRect(0, 0, w, h);
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, 'rgba(255,220,160,.12)'], [.6, 'rgba(255,220,160,0)']]); g.fillRect(0, 0, w, h);
  g.restore();
  sil(); ink(g, k * .06);
}

// ---------------------------------------------------------------- walls
// the right garden wall seen along its length (canvas left = far end). lit straight on by the low sun: warm and bright
export function sideWallPaint(g, w, h, Lw, Hw) {
  const k = w / Lw, X = m => m * k, Y = m => h - m * k, R = rng(31);
  g.fillStyle = lg(g, 0, 0, w, 0, [[0, '#c87a52'], [1, '#d8865a']]); g.fillRect(0, Y(Hw - .12), w, (Hw - .12) * k);
  g.strokeStyle = 'rgba(80,32,20,.22)'; g.lineWidth = Math.max(1, k * .012);
  for (let y = .12, r = 0; y < Hw - .1; y += .12, r++) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(w, Y(y)); g.stroke(); for (let x = (r % 2) * .18; x < Lw; x += .36) { g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x), Y(y - .12)); g.stroke(); } }
  for (let i = 0; i < 900; i++) { const x = R() * Lw, y = Math.floor(R() * (Hw - .12) / .12) * .12; g.fillStyle = R() < .5 ? 'rgba(255,220,170,.1)' : 'rgba(80,25,20,.1)'; g.fillRect(X(x), Y(y + .12), .34 * k, .11 * k); }
  // coping
  g.fillStyle = '#e8d8b8'; g.fillRect(0, Y(Hw), w, .14 * k); g.strokeStyle = INK; g.lineWidth = k * .02; g.strokeRect(-2, Y(Hw), w + 4, .14 * k);
  // espaliered pear trees (fans of branches with leaves) and their crisp shadows to the right
  for (const ex of [1.6, 4.4, 7.2]) {
    for (const shadow of [1, 0]) {
      const ox = shadow ? .12 : 0, oy = shadow ? -.05 : 0;
      g.strokeStyle = shadow ? `rgba(${SHCOL},.28)` : '#5a4030'; g.lineWidth = k * .05;
      g.beginPath(); g.moveTo(X(ex + ox), Y(0)); g.lineTo(X(ex + ox), Y(.5 + oy)); g.stroke();
      for (let b = 0; b < 4; b++) { const by = .5 + b * .38; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(X(ex + ox), Y(by + oy)); g.quadraticCurveTo(X(ex + ox + sd * .5), Y(by + .1 + oy), X(ex + ox + sd * (1.05 - b * .12)), Y(by + .3 + oy)); g.stroke(); } }
      if (!shadow) for (let i = 0; i < 110; i++) { const b = Math.floor(R() * 4), sd = R() < .5 ? -1 : 1, t = R(), x = ex + sd * t * (1.05 - b * .12), y = .5 + b * .38 + t * .3 + (R() - .5) * .12;
        g.fillStyle = R() < .5 ? '#6a8a3e' : '#8aa24a'; g.beginPath(); g.ellipse(X(x), Y(y), .07 * k, .04 * k, R() * 3, 0, 7); g.fill(); if (R() < .1) { g.fillStyle = '#d8c060'; g.beginPath(); g.arc(X(x), Y(y - .06), .045 * k, 0, 7); g.fill(); } }
    }
  }
  // ivy at the far end, top
  for (let i = 0; i < 160; i++) { const x = R() * Lw * .35, y = Hw - R() * R() * 1.2; g.fillStyle = R() < .5 ? '#3e5a2e' : '#567a3a'; g.beginPath(); g.ellipse(X(x), Y(y), .09 * k, .06 * k, R() * 3, 0, 7); g.fill(); }
  // distance haze to the far end, ink line under the coping
  g.fillStyle = lg(g, 0, 0, w * .6, 0, [[0, 'rgba(240,200,150,.35)'], [1, 'rgba(240,200,150,0)']]); g.fillRect(0, 0, w, h);
  g.strokeStyle = INK; g.lineWidth = k * .03; g.beginPath(); g.moveTo(0, Y(Hw - .12)); g.lineTo(w, Y(Hw - .12)); g.stroke();
}
// the back wall (faces the camera; raking light from the left)
export function backWallPaint(g, w, h, Lw, Hw) {
  const k = w / Lw, X = m => m * k, Y = m => h - m * k, R = rng(33);
  g.fillStyle = lg(g, 0, 0, w, 0, [[0, '#c07050'], [1, '#a35a44']]); g.fillRect(0, Y(Hw - .12), w, (Hw - .12) * k);
  g.strokeStyle = 'rgba(70,28,18,.2)'; g.lineWidth = Math.max(1, k * .014);
  for (let y = .12, r = 0; y < Hw - .1; y += .12, r++) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(w, Y(y)); g.stroke(); for (let x = (r % 2) * .18; x < Lw; x += .36) { g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x), Y(y - .12)); g.stroke(); } }
  for (let i = 0; i < 700; i++) { const x = R() * Lw, y = Math.floor(R() * (Hw - .12) / .12) * .12; g.fillStyle = R() < .5 ? 'rgba(255,220,170,.09)' : 'rgba(80,25,20,.1)'; g.fillRect(X(x), Y(y + .12), .34 * k, .11 * k); }
  // buttresses (pilasters) every 2.4 m, each casting a soft shadow to the right
  for (let x = .8; x < Lw; x += 2.4) { g.fillStyle = `rgba(${SHCOL},.25)`; g.fillRect(X(x + .3), Y(Hw - .1), .4 * k, (Hw - .1) * k); g.fillStyle = '#d0805a'; g.fillRect(X(x), Y(Hw - .05), .3 * k, (Hw - .05) * k); g.strokeStyle = 'rgba(40,20,15,.6)'; g.lineWidth = k * .02; g.strokeRect(X(x), Y(Hw - .05), .3 * k, (Hw - .05) * k); }
  g.fillStyle = '#e4d2b0'; g.fillRect(0, Y(Hw), w, .14 * k); g.strokeStyle = INK; g.lineWidth = k * .02; g.strokeRect(-2, Y(Hw), w + 4, .14 * k);
  // ivy patches
  for (let i = 0; i < 260; i++) { const cx = [1.5, 5.8, 8.6][i % 3], x = cx + (R() - .5) * 1.6 * R(), y = Hw - R() * R() * 1.6; g.fillStyle = R() < .5 ? '#3e5a2e' : '#5a7e3a'; g.beginPath(); g.ellipse(X(x), Y(y), .1 * k, .065 * k, R() * 3, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = k * .03; g.beginPath(); g.moveTo(0, Y(Hw - .12)); g.lineTo(w, Y(Hw - .12)); g.stroke();
}

// ---------------------------------------------------------------- garden pavilion (octagonal garden house, hipped roof), front view
export function pavilionPaint(g, w, h) {
  const k = w / 2.8, X = m => w / 2 + m * k, Y = m => h - m * k, R = rng(41);
  const Hw = 2.5, fw = .78, sw = .5;           // front face half-width, side face width (foreshortened)
  // side faces (left lit, right shaded) + front face
  const face = (x0, x1, col) => { g.beginPath(); g.rect(X(x0), Y(Hw), (x1 - x0) * k, Hw * k); g.fillStyle = col; g.fill(); ink(g, k * .025); };
  face(-fw - sw, -fw, lg(g, X(-fw - sw), 0, X(-fw), 0, [[0, '#e08a5e'], [1, '#cc7650']]));
  face(fw, fw + sw, lg(g, X(fw), 0, X(fw + sw), 0, [[0, '#8e4a3e'], [1, '#6e3a34']]));
  face(-fw, fw, lg(g, X(-fw), 0, X(fw), 0, [[0, '#d27e56'], [1, '#b0624a']]));
  // quoins + windows (white frames) on every face, a door in front
  g.fillStyle = '#efe2c4'; for (const x of [-fw - sw, -fw, fw, fw + sw]) for (let y = 0; y < Hw; y += .3) g.fillRect(X(x) - .06 * k, Y(y + .15), .12 * k, .15 * k);
  const wnd = (cx, ww, dark) => { g.fillStyle = '#f2ead8'; g.fillRect(X(cx - ww / 2 - .06), Y(2.1), (ww + .12) * k, 1.35 * k); g.fillStyle = dark ? '#2a3240' : lg(g, 0, Y(2.04), 0, Y(.8), [[0, '#ffe0a0'], [.5, '#8a8a8a'], [1, '#3a4250']]); g.fillRect(X(cx - ww / 2), Y(2.04), ww * k, 1.22 * k);
    g.strokeStyle = '#f2ead8'; g.lineWidth = k * .04; g.beginPath(); g.moveTo(X(cx), Y(2.04)); g.lineTo(X(cx), Y(.82)); g.moveTo(X(cx - ww / 2), Y(1.45)); g.lineTo(X(cx + ww / 2), Y(1.45)); g.stroke(); g.strokeStyle = INK; g.lineWidth = k * .02; g.strokeRect(X(cx - ww / 2 - .06), Y(2.1), (ww + .12) * k, 1.35 * k); };
  wnd(-fw - sw / 2, .26, false); wnd(fw + sw / 2, .26, true);
  g.fillStyle = '#f2ead8'; g.fillRect(X(-.36), Y(2.1), .72 * k, 2.1 * k); g.fillStyle = lg(g, X(-.3), 0, X(.3), 0, [[0, '#4a7450'], [1, '#2a4632']]); g.fillRect(X(-.3), Y(1.95), .6 * k, 1.95 * k);
  g.strokeStyle = INK; g.lineWidth = k * .02; g.strokeRect(X(-.3), Y(1.95), .6 * k, 1.95 * k); g.fillStyle = 'rgba(255,230,170,.6)'; g.beginPath(); g.arc(X(0), Y(1.95), .3 * k, Math.PI, 0); g.fill(); g.stroke();
  // cornice
  g.fillStyle = '#efe2c4'; g.fillRect(X(-fw - sw - .1), Y(Hw + .16), (fw + sw + .1) * 2 * k, .18 * k); g.strokeRect(X(-fw - sw - .1), Y(Hw + .16), (fw + sw + .1) * 2 * k, .18 * k);
  // a hipped roof of red pantiles with a small ball on top (v5: no dome and no cross-shaped vane, faith-neutral)
  const dw = fw + sw + .12, db = Hw + .16, dt = Hw + 1.25;
  g.beginPath(); g.moveTo(X(-dw), Y(db)); g.lineTo(X(-.12), Y(dt)); g.lineTo(X(.12), Y(dt)); g.lineTo(X(dw), Y(db)); g.closePath();
  fillInk(g, lg(g, X(-dw), 0, X(dw), 0, [[0, '#d0704a'], [.4, '#a8482e'], [1, '#6a2a1e']]), k * .03);
  g.strokeStyle = 'rgba(40,14,8,.4)'; g.lineWidth = k * .014;
  for (let i = 1; i < 6; i++) { const f = i / 6, y = db + (dt - db) * f, x = dw - (dw - .12) * f; g.beginPath(); g.moveTo(X(-x), Y(y)); g.lineTo(X(x), Y(y)); g.stroke(); }
  g.strokeStyle = 'rgba(255,220,170,.35)'; g.lineWidth = k * .02; g.beginPath(); g.moveTo(X(-dw * .98), Y(db + .02)); g.lineTo(X(-.13), Y(dt - .02)); g.stroke();
  g.beginPath(); g.arc(X(0), Y(dt + .1), .1 * k, 0, 7); fillInk(g, '#e0b04a', k * .02);
}

// ---------------------------------------------------------------- hedges, topiary, fountain, pedestal + pot
// a clipped box hedge (front view): sunlit top + left, shaded right end, leaf speckle
export function hedgePaint(g, w, h, { seed = 1, Lw = 3, Hh = .5 } = {}) {
  const R = rng(seed), k = w / Lw, r = Math.min(.08 * k, h * .2);
  g.beginPath(); g.roundRect(1, h * .04, w - 2, h * .96, [r, r, 2, 2]);
  g.fillStyle = lg(g, 0, 0, w, 0, [[0, '#6e8a3a'], [.15, '#4a6a2e'], [.85, '#3a5626'], [1, '#26381c']]); g.fill();
  g.save(); g.clip();
  for (let i = 0; i < Lw * Hh * 900; i++) { const x = R() * w, y = R() * h, rr = k * (.02 + R() * .025); g.fillStyle = R() < .5 ? 'rgba(20,40,15,.35)' : 'rgba(170,190,80,.25)'; g.beginPath(); g.ellipse(x, y, rr, rr * .7, R() * 3, 0, 7); g.fill(); }
  g.fillStyle = lg(g, 0, 0, 0, h * .3, [[0, 'rgba(255,214,120,.55)'], [1, 'rgba(255,214,120,0)']]); g.fillRect(0, 0, w, h * .3);
  g.fillStyle = lg(g, 0, 0, w * .12, 0, [[0, 'rgba(255,200,110,.35)'], [1, 'rgba(255,200,110,0)']]); g.fillRect(0, 0, w, h);
  g.fillStyle = lg(g, 0, h * .7, 0, h, [[0, 'rgba(20,30,15,0)'], [1, 'rgba(20,30,15,.45)']]); g.fillRect(0, 0, w, h);
  g.restore();
  g.beginPath(); g.roundRect(1, h * .04, w - 2, h * .96, [r, r, 2, 2]); ink(g, Math.max(2, k * .02));
}
// clipped cone (yew) or ball (box) in a terracotta pot
export function topiaryPaint(g, w, h, { kind = 'cone', seed = 2 } = {}) {
  const R = rng(seed), cx = w / 2, ph = h * .22, pw = w * .46;
  // pot
  g.beginPath(); g.moveTo(cx - pw / 2, h - ph); g.lineTo(cx + pw / 2, h - ph); g.lineTo(cx + pw * .38, h - 2); g.lineTo(cx - pw * .38, h - 2); g.closePath(); fillInk(g, lg(g, cx - pw / 2, 0, cx + pw / 2, 0, [[0, '#e09a62'], [.5, '#b8683e'], [1, '#7a3e26']]), w * .02);
  g.beginPath(); g.rect(cx - pw * .56, h - ph - h * .04, pw * 1.12, h * .05); fillInk(g, '#c87a4a', w * .02);
  const top = h * .03, bot = h - ph - h * .03;
  g.beginPath();
  if (kind === 'cone') { g.moveTo(cx, top); g.quadraticCurveTo(cx + w * .2, h * .3, cx + w * .4, bot); g.quadraticCurveTo(cx, bot + h * .03, cx - w * .4, bot); g.quadraticCurveTo(cx - w * .2, h * .3, cx, top); }
  else { g.ellipse(cx, (top + bot) / 2, w * .44, (bot - top) / 2, 0, 0, 7); }
  g.fillStyle = lg(g, cx - w * .4, 0, cx + w * .4, 0, [[0, '#7e9a40'], [.4, '#4e6e30'], [1, '#263a1c']]); g.fill();
  g.save(); g.clip(); for (let i = 0; i < 500; i++) { const x = R() * w, y = R() * h, rr = w * (.015 + R() * .02); g.fillStyle = R() < .5 ? 'rgba(20,40,15,.35)' : 'rgba(190,200,90,.25)'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); } g.restore();
  ink(g, w * .02);
}
// round fountain: stone basin (seen a little from above), a baluster with a bowl; water drawn separately
export function fountainPaint(g, w, h) {
  const cx = w / 2, k = w / 2.2, by = h - .32 * k, rx = 1.0 * k, ry = .22 * k;
  // basin wall
  g.beginPath(); g.moveTo(cx - rx, by - .38 * k); g.lineTo(cx - rx, by); g.ellipse(cx, by, rx, ry, 0, Math.PI, 0, true); g.lineTo(cx + rx, by - .38 * k); g.closePath();
  fillInk(g, lg(g, cx - rx, 0, cx + rx, 0, [[0, '#f2e2c0'], [.5, '#cdbb98'], [1, '#8a7c66']]), k * .025);
  // water surface (sky reflection, gold)
  g.beginPath(); g.ellipse(cx, by - .38 * k, rx, ry, 0, 0, 7); fillInk(g, '#e8dcc0', k * .025);
  g.beginPath(); g.ellipse(cx, by - .38 * k, rx * .9, ry * .78, 0, 0, 7); g.fillStyle = lg(g, cx - rx, 0, cx + rx, 0, [[0, '#f6d49a'], [.4, '#8aa0b0'], [1, '#5a7088']]); g.fill();
  // baluster + bowl
  const cy = by - .38 * k;
  g.beginPath(); g.moveTo(cx - .1 * k, cy); g.quadraticCurveTo(cx - .22 * k, cy - .35 * k, cx - .07 * k, cy - .62 * k); g.lineTo(cx + .07 * k, cy - .62 * k); g.quadraticCurveTo(cx + .22 * k, cy - .35 * k, cx + .1 * k, cy); g.closePath();
  fillInk(g, lg(g, cx - .2 * k, 0, cx + .2 * k, 0, [[0, '#f4e6c6'], [1, '#8a7c66']]), k * .02);
  g.beginPath(); g.moveTo(cx - .42 * k, cy - .66 * k); g.quadraticCurveTo(cx, cy - .45 * k, cx + .42 * k, cy - .66 * k); g.closePath(); fillInk(g, lg(g, cx - .42 * k, 0, cx + .42 * k, 0, [[0, '#f4e6c6'], [1, '#8a7c66']]), k * .02);
  g.beginPath(); g.ellipse(cx, cy - .66 * k, .42 * k, .07 * k, 0, 0, 7); fillInk(g, '#b8c8d0', k * .02);
}
// water: a jet from the bowl and four arcs into the basin, sparkling (t drives the shimmer)
export function waterPaint(g, w, h, t) {
  const cx = w / 2, k = w / 2.2, cy = h - .32 * k - .38 * k, top = cy - .66 * k;
  g.lineCap = 'round';
  for (const [a, col, lw] of [[.07, 'rgba(255,245,225,.55)', .05], [.06, 'rgba(255,255,255,.85)', .02]]) {
    g.strokeStyle = col; g.lineWidth = lw * k;
    g.beginPath(); g.moveTo(cx, top); g.lineTo(cx, top - .5 * k); g.stroke();
    for (const sd of [-1, -.45, .45, 1]) { g.beginPath(); g.moveTo(cx, top - .5 * k); g.quadraticCurveTo(cx + sd * .28 * k, top - .62 * k, cx + sd * .4 * k, top + .02 * k); g.stroke(); }
  }
  const R = rng(Math.floor(t * 12) + 3);
  for (let i = 0; i < 24; i++) { const sd = R() < .5 ? -1 : 1, u = R(), x = cx + sd * u * .42 * k, y = top - .5 * k + (u * u) * .52 * k - .12 * k * Math.sin(u * Math.PI); g.fillStyle = `rgba(255,248,220,${.4 + R() * .6})`; g.beginPath(); g.arc(x, y, (.008 + R() * .012) * k, 0, 7); g.fill(); }
  for (let i = 0; i < 10; i++) { const x = cx + (R() - .5) * 1.6 * k, y = cy + (R() - .5) * .25 * k; g.strokeStyle = `rgba(255,240,200,${.3 + R() * .4})`; g.lineWidth = .012 * k; g.beginPath(); g.ellipse(x, y, (.04 + R() * .06) * k, .012 * k, 0, 0, 7); g.stroke(); }
}
// stone pedestal + a blue-and-white glazed urn (painted flowers and scrolls, no symbols). Pot rim at y = PED.rim
export const PED = { h: .52, pot: .32, w: .46, rim: .84 };
export function pedestalPaint(g, w, h) {
  const k = w / .62, cx = w / 2, Y = m => h - m * k, R = rng(51);
  // pedestal: base block, baluster, top slab
  const stone = (x0, x1) => lg(g, cx + x0 * k, 0, cx + x1 * k, 0, [[0, '#fbefd2'], [.45, '#dccaa4'], [1, '#8e7e66']]);
  g.beginPath(); g.rect(cx - .2 * k, Y(.1), .4 * k, .1 * k); fillInk(g, stone(-.2, .2), k * .012);
  g.beginPath(); g.moveTo(cx - .1 * k, Y(.1)); g.bezierCurveTo(cx - .2 * k, Y(.2), cx - .16 * k, Y(.36), cx - .07 * k, Y(.44)); g.lineTo(cx + .07 * k, Y(.44)); g.bezierCurveTo(cx + .16 * k, Y(.36), cx + .2 * k, Y(.2), cx + .1 * k, Y(.1)); g.closePath(); fillInk(g, stone(-.18, .18), k * .012);
  g.beginPath(); g.rect(cx - .17 * k, Y(.52), .34 * k, .08 * k); fillInk(g, stone(-.17, .17), k * .012);
  // urn
  const rim = PED.rim, b0 = .52;
  const urn = () => { g.beginPath(); g.moveTo(cx - .08 * k, Y(b0)); g.lineTo(cx - .12 * k, Y(b0 + .03)); g.bezierCurveTo(cx - .27 * k, Y(b0 + .1), cx - .27 * k, Y(rim - .1), cx - .2 * k, Y(rim - .03)); g.lineTo(cx - .22 * k, Y(rim));
    g.lineTo(cx + .22 * k, Y(rim)); g.lineTo(cx + .2 * k, Y(rim - .03)); g.bezierCurveTo(cx + .27 * k, Y(rim - .1), cx + .27 * k, Y(b0 + .1), cx + .12 * k, Y(b0 + .03)); g.lineTo(cx + .08 * k, Y(b0)); g.closePath(); };
  urn(); g.fillStyle = lg(g, cx - .27 * k, 0, cx + .27 * k, 0, [[0, '#ffffff'], [.4, '#eef0f2'], [1, '#a8acb8']]); g.fill();
  g.save(); urn(); g.clip();
  g.strokeStyle = '#2a4a9a'; g.fillStyle = '#2a4a9a'; g.lineWidth = k * .008; g.lineCap = 'round';
  g.fillRect(cx - .3 * k, Y(rim - .02), .6 * k, .03 * k); g.fillRect(cx - .3 * k, Y(b0 + .07), .6 * k, .025 * k);
  for (let i = 0; i < 4; i++) { const fx = cx + (-.15 + i * .1) * k, fy = Y(.68 + (i % 2) * .03); g.beginPath(); g.moveTo(fx, fy + .06 * k); g.quadraticCurveTo(fx + .03 * k, fy, fx, fy - .05 * k); g.stroke();
    for (let p = 0; p < 5; p++) { const a = p / 5 * 6.28; g.beginPath(); g.ellipse(fx + Math.cos(a) * .018 * k, fy - .05 * k + Math.sin(a) * .018 * k, .012 * k, .007 * k, a, 0, 7); g.fill(); }
    g.beginPath(); g.ellipse(fx - .02 * k, fy + .02 * k, .02 * k, .008 * k, .6, 0, 7); g.fill(); }
  for (let i = 0; i < 12; i++) { const x = cx + (-.25 + i * .045) * k; g.beginPath(); g.arc(x, Y(b0 + .13), .012 * k, 0, Math.PI); g.stroke(); }
  g.fillStyle = 'rgba(255,240,200,.35)'; g.fillRect(cx - .26 * k, 0, .07 * k, h);
  g.fillStyle = lg(g, cx, 0, cx + .27 * k, 0, [[0, 'rgba(60,40,70,0)'], [1, 'rgba(60,40,70,.3)']]); g.fillRect(cx, 0, .3 * k, h);
  g.restore();
  urn(); ink(g, k * .012);
  // soil top (seen a little from above) + a highlight on the rim
  g.beginPath(); g.ellipse(cx, Y(rim), .22 * k, .035 * k, 0, 0, 7); fillInk(g, '#3a2a1e', k * .01);
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = k * .008; g.beginPath(); g.ellipse(cx, Y(rim) + .004 * k, .21 * k, .03 * k, 0, Math.PI * .55, Math.PI * .95); g.stroke();
  // the name stake (the overlay tag hangs from its top)
  g.beginPath(); g.rect(cx + .11 * k, Y(rim + .2), .016 * k, .22 * k); fillInk(g, '#c8a070', k * .006);
}

// ---------------------------------------------------------------- the ground (top view: canvas x = world x, canvas y = world z, top = far)
export function groundPaint(g, w, h, G0, items) {
  const { x0, x1, z0, z1 } = G0, kx = w / (x1 - x0), kz = h / (z1 - z0), X = x => (x - x0) * kx, Z = z => (z - z0) * kz, R = rng(61);
  // gravel (warm, golden)
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#c8a474'], [1, '#a88858']]); g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const x = R() * w, y = R() * h, r = kx * (.012 + R() * .02); g.fillStyle = R() < .5 ? 'rgba(255,236,200,.35)' : 'rgba(120,90,60,.25)'; g.beginPath(); g.ellipse(x, y, r, r * .6, 0, 0, 7); g.fill(); }
  // lawns / beds inside the hedges
  for (const [ax, az, bx, bz, col] of items.lawns) { g.fillStyle = col ?? '#7a9a48'; g.fillRect(X(ax), Z(az), (bx - ax) * kx, (bz - az) * kz);
    for (let i = 0; i < (bx - ax) * (bz - az) * 60; i++) { g.fillStyle = R() < .5 ? 'rgba(40,70,20,.3)' : 'rgba(200,210,100,.25)'; g.fillRect(X(ax + R() * (bx - ax)), Z(az + R() * (bz - az)), kx * .04, kz * .02); } }
  // long soft shadows: each item [x, z, width (along x), height] throws a parallelogram toward SHDIR
  g.filter = `blur(${Math.max(2, kx * .06)}px)`;
  for (const [x, z, wd, ht, a] of items.shadows) {
    const L = ht * SHLEN, dx = SHDIR[0] * L, dz = SHDIR[1] * L;
    g.fillStyle = `rgba(${SHCOL},${a ?? .4})`; g.beginPath(); g.moveTo(X(x - wd / 2), Z(z)); g.lineTo(X(x + wd / 2), Z(z)); g.lineTo(X(x + wd / 2 + dx), Z(z + dz)); g.lineTo(X(x - wd / 2 + dx * .85), Z(z + dz)); g.closePath(); g.fill();
  }
  g.filter = 'none';
  // the near foreground lies in the shade of a tree behind the camera (soft, dappled edge): the eye goes to the lit middle
  g.filter = `blur(${Math.max(2, kx * .12)}px)`; g.fillStyle = `rgba(${SHCOL},.38)`; g.beginPath(); g.moveTo(0, Z(1.5)); for (let x = x0; x <= x1; x += .5) g.lineTo(X(x), Z(1.3 + .35 * Math.sin(x * 1.7) + .2 * Math.sin(x * 4.1))); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill(); g.filter = 'none';
  // warm low light: brighter toward the sun (left), a darker cool band at the far right corner
  g.fillStyle = lg(g, 0, 0, w, 0, [[0, 'rgba(255,214,140,.25)'], [.5, 'rgba(255,214,140,0)'], [1, 'rgba(60,40,70,.18)']]); g.fillRect(0, 0, w, h);
}
// a person's long shadow on the ground: feet at the left end, head at the far end (card x = along the shadow)
export function personShadow(g, w, h, { hat = .3 } = {}) {
  g.filter = `blur(${Math.max(2, h * .05)}px)`;
  g.fillStyle = `rgba(${SHCOL},.42)`;
  const L = w, cy = h / 2;
  g.beginPath(); g.moveTo(L * .02, cy - h * .06); g.lineTo(L * .25, cy - h * .1); g.lineTo(L * .25, cy + h * .1); g.lineTo(L * .02, cy + h * .06); g.fill();   // legs
  g.beginPath(); g.ellipse(L * .45, cy, L * .23, h * .3, 0, 0, 7); g.fill();          // egg
  g.beginPath(); g.ellipse(L * .76, cy, L * .14, h * .28, 0, 0, 7); g.fill();          // head
  if (hat) { g.beginPath(); g.ellipse(L * .86, cy, L * .03, h * .4, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(L * .93, cy, L * .07 * hat * 2, h * .18, 0, 0, 7); g.fill(); }
  g.filter = 'none';
}
export function blobShadow(g, w, h, a = .4) { g.filter = `blur(${Math.max(2, h * .08)}px)`; g.fillStyle = `rgba(${SHCOL},${a})`; g.beginPath(); g.ellipse(w * .5, h / 2, w * .42, h * .3, 0, 0, 7); g.fill(); g.filter = 'none'; }

// ---------------------------------------------------------------- foreground plants (they blur: the lens is focused on the tulip)
export function roseBushPaint(g, w, h, seed = 71) {
  const R = rng(seed);
  for (let i = 0; i < 70; i++) { const x = w * (.1 + R() * .8), y = h * (.15 + R() * .85), r = w * (.04 + R() * .05); g.fillStyle = R() < .5 ? '#3e5e2a' : '#5a7e36'; g.beginPath(); g.ellipse(x, y, r, r * .7, R() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 12; i++) { const x = w * (.15 + R() * .7), y = h * (.15 + R() * .5), r = w * (.04 + R() * .02); g.fillStyle = R() < .5 ? '#f4c0c0' : '#fbeadb'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(200,110,120,.5)'; g.beginPath(); g.arc(x + r * .2, y + r * .1, r * .45, 0, 7); g.fill(); }
  g.fillStyle = lg(g, 0, 0, w, 0, [[0, 'rgba(255,210,130,.25)'], [1, 'rgba(40,30,40,.2)']]); g.globalCompositeOperation = 'source-atop'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
}
