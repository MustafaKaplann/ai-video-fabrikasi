// _kanal_ev.js : painted Dutch canal-house facades (front elevations) for s04. Metres in, pixels out.
// A facade = brick body with a stepped / spout / neck gable, cream stone bands, red-and-cream relieving arches over
// cross windows (leaded upper lights, shutters), iron wall anchors, a hoist beam, a raised front door with a lit fanlight.
// layer 'body' = the whole facade; layer 'emit' = only the lit glass (an additive card on top, colour > 1 for bloom).
import { rng, mix } from '/engine/src/layer.js';

const INK = '#1b1411';
// spec: { W, He (eave), Ht (gable top), gable: 'step'|'spout'|'neck', steps, brick, trim, floors: [[y0, y1, n]],
//         lit: (floor, i) => 0..1, door: { x, w, h } | null, dark (0..1 night veil), seed, lamp: [x, y] (warm wash), hoist }
export function houseHeight(spec) { return spec.Ht + .9; }
export function paintHouse(g, w, h, spec, layer = 'body') {
  const k = w / spec.W, X = m => m * k, Y = m => h - m * k, R = rng(spec.seed || 1);
  const { W, He, Ht } = spec, emit = layer === 'emit';
  g.lineJoin = 'round'; g.lineCap = 'round';
  // ---------- silhouette
  const sil = () => {
    g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(0), Y(He));
    const side = (dir) => {   // dir 1 = left side going up, -1 = right side going down (mirrored)
      const pts = [];
      if (spec.gable === 'step') {
        const n = spec.steps || 4, topW = spec.topW || 1.15, rise = (Ht - He) / (n + .35);
        for (let i = 1; i <= n; i++) { const ins = (W - topW) / 2 * i / n; pts.push([ins - (W - topW) / 2 / n, He + rise * i], [ins, He + rise * i]); }
        pts.push([(W - topW) / 2, Ht]);
      } else if (spec.gable === 'spout') {
        const nw = spec.topW || 1.6, ins = (W - nw) / 2;
        pts.push([ins * .55, He + .55], [ins, He + .9], [ins, Ht - .75], [W / 2 - .42, Ht - .1], [W / 2 - .42, Ht]);
      } else {   // neck: shoulders + a vertical neck + a small pediment
        const nw = spec.topW || 1.9, ins = (W - nw) / 2;
        pts.push([ins * .15, He + .35], [ins * .5, He + .95], [ins, He + 1.25], [ins, Ht - .55], [ins - .12, Ht - .55], [W / 2, Ht]);
      }
      return pts;
    };
    const L = side(1); for (const [x, y] of L) g.lineTo(X(x), Y(y));
    const Rr = L.slice().reverse().map(([x, y]) => [W - x, y]);
    if (spec.gable === 'neck') Rr.shift();   // apex shared
    for (const [x, y] of Rr) g.lineTo(X(x), Y(y));
    g.lineTo(X(W), Y(He)); g.lineTo(X(W), Y(0)); g.closePath();
  };
  // ---------- body
  if (!emit) {
    sil(); const bg = g.createLinearGradient(0, Y(Ht), 0, Y(0));
    bg.addColorStop(0, mix(spec.brick, '#120c14', .35)); bg.addColorStop(.55, spec.brick); bg.addColorStop(1, mix(spec.brick, '#2a1410', .25)); g.fillStyle = bg; g.fill();
    g.save(); sil(); g.clip();
    // brick courses and a few odd bricks
    g.strokeStyle = 'rgba(15,8,6,.16)'; g.lineWidth = Math.max(1, k * .018);
    for (let y = .15, r = 0; y < Ht; y += .15, r++) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(w, Y(y)); g.stroke();
      for (let x = (r % 2) * .23; x < W; x += .46) { g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x), Y(y - .15)); g.stroke(); } }
    for (let i = 0; i < W * Ht * 5; i++) { const x = R() * W, y = R() * Ht; g.fillStyle = R() < .5 ? 'rgba(255,200,160,.07)' : 'rgba(0,0,0,.12)'; g.fillRect(X(x), Y(y + .07), .44 * k, .07 * k); }
    // stone bands at the floor lines + a band at the eave
    for (const [y0] of spec.floors.slice(1)) band(g, X, Y, 0, W, y0 - .08, .16, spec.trim, k);
    band(g, X, Y, 0, W, He - .1, .2, spec.trim, k);
    if (spec.plinth !== false) { g.fillStyle = mix(spec.trim, '#3a3430', .45); g.fillRect(X(0), Y(.55), w, .55 * k); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = k * .02; g.strokeRect(X(0), Y(.55), w, .55 * k); }
    g.restore();
    // gable copings (stone caps on the steps) and the finial
    if (spec.gable === 'step') {
      const n = spec.steps || 4, topW = spec.topW || 1.15, rise = (Ht - He) / (n + .35);
      for (let i = 1; i <= n; i++) { const ins = (W - topW) / 2 * i / n, prev = ins - (W - topW) / 2 / n;
        for (const sd of [0, 1]) { const x0 = sd ? W - ins - .08 : prev - .08; cap(g, X, Y, x0, He + rise * i, ins - prev + .16, spec.trim, k); } }
      cap(g, X, Y, (W - topW) / 2 - .08, Ht, topW + .16, spec.trim, k);
      finial(g, X, Y, W / 2, Ht + .14, k, spec.trim);
    } else if (spec.gable === 'spout') {
      const nw = spec.topW || 1.6; g.strokeStyle = spec.trim; g.lineWidth = k * .14; g.beginPath(); g.moveTo(X(W / 2 - nw / 2), Y(Ht - .75)); g.lineTo(X(W / 2 - .42), Y(Ht - .1)); g.moveTo(X(W / 2 + nw / 2), Y(Ht - .75)); g.lineTo(X(W / 2 + .42), Y(Ht - .1)); g.stroke();
      cap(g, X, Y, W / 2 - .55, Ht - .04, 1.1, spec.trim, k);
    } else {
      cap(g, X, Y, W / 2 - .75, Ht - .02, 1.5, spec.trim, k); finial(g, X, Y, W / 2, Ht + .1, k, spec.trim);
      // scroll shoulders
      for (const sd of [-1, 1]) { const cx = sd < 0 ? (W - (spec.topW || 1.9)) / 2 - .05 : W - (W - (spec.topW || 1.9)) / 2 + .05; g.strokeStyle = spec.trim; g.lineWidth = k * .09; g.beginPath();
        for (let a = 0; a < 9; a++) { const t = a / 8, r = .3 * (1 - t * .75), an = sd * (t * 4.4 + .4); g.lineTo(X(cx + sd * -.05 + Math.cos(an) * r * sd), Y(He + .8 + Math.sin(an) * r * sd)); } g.stroke(); }
    }
    // wall anchors (iron scrolls) at the floor lines
    g.strokeStyle = '#0c0a0a'; g.lineWidth = k * .06;
    for (const [y0] of spec.floors.slice(1)) for (const x of [.35, W - .35]) { g.beginPath(); g.moveTo(X(x), Y(y0 + .35)); g.bezierCurveTo(X(x + .18), Y(y0 + .2), X(x - .18), Y(y0 - .1), X(x), Y(y0 - .3)); g.stroke(); }
  }
  // ---------- windows
  const lit = spec.lit || (() => 0);
  spec.floors.forEach(([y0, y1, n, skip], f) => {
    const ww = spec.winW || Math.min(1.15, (W - .6) / n - .45), wh = (y1 - y0) * .62, wy = y0 + (y1 - y0) * .2;
    for (let i = 0; i < n; i++) {
      if (skip && skip.includes(i)) continue;
      const cx = W / n * (i + .5); const L = lit(f, i);
      crossWindow(g, X, Y, cx - ww / 2, wy, ww, wh, L, k, spec, emit, R);
    }
  });
  // gable windows
  for (const [cx, y, ww, wh, L] of (spec.gableWins || [])) crossWindow(g, X, Y, cx - ww / 2, y, ww, wh, L, k, spec, emit, R, true);
  // ---------- door
  if (spec.door) {
    const { x, w: dw, h: dh } = spec.door, sill = .55;
    if (!emit) {
      // stone frame + cornice
      g.fillStyle = spec.trim; g.fillRect(X(x - dw / 2 - .16), Y(sill + dh + .62), (dw + .32) * k, (dh + .62) * k);
      g.strokeStyle = INK; g.lineWidth = k * .035; g.strokeRect(X(x - dw / 2 - .16), Y(sill + dh + .62), (dw + .32) * k, (dh + .62) * k);
      g.fillRect(X(x - dw / 2 - .3), Y(sill + dh + .78), (dw + .6) * k, .16 * k); g.strokeRect(X(x - dw / 2 - .3), Y(sill + dh + .78), (dw + .6) * k, .16 * k);
    }
    // fanlight (lit)
    const fy = sill + dh + .08, fh = .46;
    const fg = g.createLinearGradient(0, Y(fy + fh), 0, Y(fy)); fg.addColorStop(0, '#ffe3a6'); fg.addColorStop(1, '#f2a446');
    g.fillStyle = fg; g.fillRect(X(x - dw / 2), Y(fy + fh), dw * k, fh * k);
    g.strokeStyle = emit ? 'rgba(60,30,10,.9)' : INK; g.lineWidth = k * .035;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(X(x), Y(fy)); g.lineTo(X(x - dw / 2 + dw * i / 6), Y(fy + fh)); g.stroke(); }
    if (!emit) {
      g.strokeRect(X(x - dw / 2), Y(fy + fh), dw * k, fh * k);
      // the double door
      const dg = g.createLinearGradient(X(x - dw / 2), 0, X(x + dw / 2), 0); dg.addColorStop(0, '#2c1a14'); dg.addColorStop(.5, spec.doorCol || '#4a1c16'); dg.addColorStop(1, '#24140f');
      g.fillStyle = dg; g.fillRect(X(x - dw / 2), Y(sill + dh), dw * k, dh * k); g.strokeRect(X(x - dw / 2), Y(sill + dh), dw * k, dh * k);
      g.beginPath(); g.moveTo(X(x), Y(sill + dh)); g.lineTo(X(x), Y(sill)); g.stroke();
      for (const sd of [-1, 1]) for (const [py, ph] of [[.25, .75], [1.15, 1.0]]) {
        const px = sd < 0 ? x - dw / 2 + .12 : x + .12, pw = dw / 2 - .24;
        g.fillStyle = 'rgba(255,190,140,.07)'; g.fillRect(X(px), Y(sill + py + ph), pw * k, ph * k); g.strokeStyle = 'rgba(10,5,4,.7)'; g.lineWidth = k * .025; g.strokeRect(X(px), Y(sill + py + ph), pw * k, ph * k);
      }
      // brass knocker + handle
      g.fillStyle = '#d6a64a'; g.strokeStyle = INK; g.lineWidth = k * .02; g.beginPath(); g.arc(X(x - .22), Y(sill + 1.45), .07 * k, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.arc(X(x + .22), Y(sill + 1.45), .07 * k, 0, 7); g.fill(); g.stroke();
      // stoop: three stone steps
      for (let i = 0; i < 3; i++) { const sw = dw + .9 - i * .2, sy = i * sill / 3; g.fillStyle = mix(spec.trim, '#5a5048', .25 + i * .05); g.fillRect(X(x - sw / 2), Y(sy + sill / 3), sw * k, sill / 3 * k); g.strokeStyle = INK; g.lineWidth = k * .025; g.strokeRect(X(x - sw / 2), Y(sy + sill / 3), sw * k, sill / 3 * k); }
    }
  }
  // cellar windows (barred)
  if (!emit) for (const cx of (spec.cellar || [])) { g.fillStyle = '#0e0c10'; g.fillRect(X(cx - .4), Y(.48), .8 * k, .34 * k); g.strokeStyle = '#3a3430'; g.lineWidth = k * .04; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(X(cx - .4 + .16 * i), Y(.48)); g.lineTo(X(cx - .4 + .16 * i), Y(.14)); g.stroke(); } g.strokeStyle = INK; g.strokeRect(X(cx - .4), Y(.48), .8 * k, .34 * k); }
  // hoist beam + attic doors
  if (!emit && spec.hoist) {
    const [hx, hy] = spec.hoist;
    g.fillStyle = '#2a1c12'; g.fillRect(X(hx - .36), Y(hy - .2), .72 * k, 1.05 * k); g.strokeStyle = INK; g.lineWidth = k * .03; g.strokeRect(X(hx - .36), Y(hy - .2), .72 * k, 1.05 * k);
    g.beginPath(); g.moveTo(X(hx), Y(hy - .2)); g.lineTo(X(hx), Y(hy - 1.25)); g.stroke();
    g.fillStyle = '#1a120c'; g.fillRect(X(hx - .12), Y(hy + .2), .24 * k, .22 * k);
    g.strokeStyle = '#1a120c'; g.lineWidth = k * .045; g.beginPath(); g.moveTo(X(hx), Y(hy)); g.lineTo(X(hx), Y(hy - .5)); g.arc(X(hx + .07), Y(hy - .5), .07 * k, Math.PI, 0, true); g.stroke();
  }
  // ---------- night veil (neighbours sit darker) + the lamp's warm wash, then the outline
  if (!emit) {
    g.save(); sil(); g.clip();
    if (spec.lamp) { const [lx, ly] = spec.lamp, lg = g.createRadialGradient(X(lx), Y(ly), 0, X(lx), Y(ly), 6 * k); lg.addColorStop(0, 'rgba(255,170,80,.34)'); lg.addColorStop(.5, 'rgba(255,150,60,.12)'); lg.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = lg; g.fillRect(0, 0, w, h); }
    if (spec.dark) { g.fillStyle = `rgba(10,14,32,${spec.dark})`; g.fillRect(0, 0, w, h); }
    const tg = g.createLinearGradient(0, Y(Ht), 0, Y(He * .5)); tg.addColorStop(0, 'rgba(8,10,24,.45)'); tg.addColorStop(1, 'rgba(8,10,24,0)'); g.fillStyle = tg; g.fillRect(0, 0, w, h);
    g.restore();
    sil(); g.strokeStyle = INK; g.lineWidth = k * .07; g.stroke();
  }
}
function band(g, X, Y, x0, x1, y, hh, col, k) {
  g.fillStyle = col; g.fillRect(X(x0), Y(y + hh), (x1 - x0) * k, hh * k);
  g.strokeStyle = 'rgba(20,12,8,.55)'; g.lineWidth = k * .018; g.strokeRect(X(x0), Y(y + hh), (x1 - x0) * k, hh * k);
}
function cap(g, X, Y, x0, y, cw, col, k) { g.fillStyle = col; g.fillRect(X(x0), Y(y + .12), cw * k, .14 * k); g.strokeStyle = INK; g.lineWidth = k * .03; g.strokeRect(X(x0), Y(y + .12), cw * k, .14 * k); }
function finial(g, X, Y, x, y, k, col) { g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = k * .03; g.fillRect(X(x - .14), Y(y + .3), .28 * k, .3 * k); g.strokeRect(X(x - .14), Y(y + .3), .28 * k, .3 * k); g.beginPath(); g.arc(X(x), Y(y + .48), .16 * k, 0, 7); g.fill(); g.stroke(); }
// a cross window: cream frame, mullion + transom, leaded upper lights, lower lights with shutters (open when lit)
function crossWindow(g, X, Y, x, y, ww, wh, L, k, spec, emit, R, small) {
  const tY = y + wh * .64;
  const glass = (gx, gy, gw, gh) => {
    if (L > 0) {
      const gg = g.createLinearGradient(0, Y(gy + gh), 0, Y(gy)); gg.addColorStop(0, mix('#b8742e', '#f2b860', L)); gg.addColorStop(1, mix('#7a4418', '#c07030', L));
      g.globalAlpha = emit ? L * .8 : 1; g.fillStyle = gg; g.fillRect(X(gx), Y(gy + gh), gw * k, gh * k); g.globalAlpha = 1;
    } else if (!emit) {
      const gg = g.createLinearGradient(0, Y(gy + gh), 0, Y(gy)); gg.addColorStop(0, '#2a3248'); gg.addColorStop(1, '#141826'); g.fillStyle = gg; g.fillRect(X(gx), Y(gy + gh), gw * k, gh * k);
      g.fillStyle = 'rgba(160,180,220,.12)'; g.beginPath(); g.moveTo(X(gx + gw * .15), Y(gy + gh)); g.lineTo(X(gx + gw * .45), Y(gy + gh)); g.lineTo(X(gx + gw * .1), Y(gy + gh * .3)); g.closePath(); g.fill();
    }
    if (emit && L <= 0) return;
    // leaded diamonds
    g.save(); g.beginPath(); g.rect(X(gx), Y(gy + gh), gw * k, gh * k); g.clip();
    g.strokeStyle = L > 0 ? 'rgba(70,35,10,.55)' : 'rgba(0,0,0,.4)'; g.lineWidth = Math.max(1, k * .012); const d = .17;
    for (let s = -gh; s < gw + gh; s += d) { g.beginPath(); g.moveTo(X(gx + s), Y(gy)); g.lineTo(X(gx + s + gh), Y(gy + gh)); g.stroke(); g.beginPath(); g.moveTo(X(gx + s), Y(gy + gh)); g.lineTo(X(gx + s + gh), Y(gy)); g.stroke(); }
    g.restore();
  };
  const f = .07, half = (ww - 3 * f) / 2;
  if (!emit) {
    // relieving arch above: alternating red and cream voussoirs + keystone
    if (!small) {
      const ax = x + ww / 2, ay = y + wh + .08, r0 = ww / 2 + .1, r1 = r0 + .26, n = 9;
      for (let i = 0; i < n; i++) { const a0 = Math.PI + i / n * Math.PI, a1 = Math.PI + (i + 1) / n * Math.PI;
        g.beginPath(); g.arc(X(ax), Y(ay), r1 * k, a0, a1); g.arc(X(ax), Y(ay), r0 * k, a1, a0, true); g.closePath();
        g.fillStyle = i === (n - 1) / 2 ? spec.trim : (i % 2 ? spec.trim : mix(spec.brick, '#a04030', .35)); g.fill(); g.strokeStyle = 'rgba(20,12,8,.6)'; g.lineWidth = k * .015; g.stroke(); }
      g.fillStyle = mix(spec.brick, '#1a0e0a', .3); g.beginPath(); g.arc(X(ax), Y(ay), r0 * k, Math.PI, 0); g.closePath(); g.fill();
    }
    g.fillStyle = spec.frame || '#e9dfc8'; g.fillRect(X(x), Y(y + wh), ww * k, wh * k);
    g.fillStyle = spec.trim; g.fillRect(X(x - .08), Y(y), (ww + .16) * k, .1 * k);   // sill
  }
  glass(x + f, tY + f / 2, half, y + wh - f - tY - f / 2);
  glass(x + 2 * f + half, tY + f / 2, half, y + wh - f - tY - f / 2);
  glass(x + f, y + f, half, tY - y - f * 1.5);
  glass(x + 2 * f + half, y + f, half, tY - y - f * 1.5);
  if (L > 0 && !emit) {   // inside: a curtain on one side, a lamp-lit wall, sometimes a vase of tulips on the sill
    const sd = R() < .5 ? 0 : 1, cx0 = sd ? x + ww - f - half * .42 : x + f;
    g.fillStyle = 'rgba(90,20,14,.55)'; g.beginPath(); g.moveTo(X(cx0), Y(y + wh - f)); g.lineTo(X(cx0 + half * .42), Y(y + wh - f)); g.quadraticCurveTo(X(cx0 + half * (sd ? .1 : .32)), Y(y + wh * .55), X(cx0 + half * (sd ? 0 : .42)), Y(y + f)); g.lineTo(X(cx0 + (sd ? half * .42 : 0)), Y(y + f)); g.closePath(); g.fill();
    if (spec.vase && R() < .7) { const vx = x + ww * (sd ? .32 : .68), vy = y + f;
      g.fillStyle = 'rgba(40,16,8,.85)'; g.beginPath(); g.moveTo(X(vx - .1), Y(vy)); g.quadraticCurveTo(X(vx - .16), Y(vy + .2), X(vx - .06), Y(vy + .32)); g.lineTo(X(vx + .06), Y(vy + .32)); g.quadraticCurveTo(X(vx + .16), Y(vy + .2), X(vx + .1), Y(vy)); g.fill();
      g.strokeStyle = 'rgba(40,16,8,.85)'; g.lineWidth = k * .02; for (const [dx, hh] of [[-.12, .5], [0, .62], [.11, .52]]) { g.beginPath(); g.moveTo(X(vx), Y(vy + .3)); g.quadraticCurveTo(X(vx + dx * .5), Y(vy + hh * .7), X(vx + dx), Y(vy + hh)); g.stroke(); g.beginPath(); g.ellipse(X(vx + dx), Y(vy + hh + .05), .045 * k, .07 * k, 0, 0, 7); g.fillStyle = 'rgba(40,16,8,.85)'; g.fill(); } }
  }
  if (!emit) {
    g.strokeStyle = INK; g.lineWidth = k * .035; g.strokeRect(X(x), Y(y + wh), ww * k, wh * k);
    // shutters on the lower lights: closed when dark, folded open (beside the window) when lit
    const sh = (sx, sw, open) => { const sy = y + f * .5, shh = tY - y - f;
      g.fillStyle = spec.shutter || '#2f4a3c'; g.fillRect(X(sx), Y(sy + shh), sw * k, shh * k);
      g.save(); g.beginPath(); g.rect(X(sx), Y(sy + shh), sw * k, shh * k); g.clip(); g.fillStyle = spec.shutter2 || '#a33a2a';
      for (let s = -shh; s < sw + shh; s += .2) { g.beginPath(); g.moveTo(X(sx + s), Y(sy)); g.lineTo(X(sx + s + .1), Y(sy)); g.lineTo(X(sx + s + .1 + shh * .6), Y(sy + shh)); g.lineTo(X(sx + s + shh * .6), Y(sy + shh)); g.closePath(); g.fill(); }
      g.restore(); g.fillStyle = 'rgba(8,10,24,.25)'; g.fillRect(X(sx), Y(sy + shh), sw * k, shh * k);
      g.strokeStyle = INK; g.lineWidth = k * .03; g.strokeRect(X(sx), Y(sy + shh), sw * k, shh * k); };
    if (!small) {
      if (L > 0) { sh(x - half - .04, half, 1); sh(x + ww + .04, half, 1); }
      else { sh(x + f * .6, half + f * .4, 0); sh(x + ww / 2 + f * .1, half + f * .4, 0); }
    }
  }
}

// ---------------------------------------------------------------- small painted props for the canal sets
export function lanternPaint(g, w, h, { glass = 1 } = {}) {   // iron post + lantern head; the post is h tall
  const cx = w / 2, k = w;
  g.strokeStyle = INK; g.fillStyle = '#16120f'; g.lineWidth = w * .03;
  g.fillRect(cx - w * .05, h * .22, w * .1, h * .78);
  g.fillRect(cx - w * .12, h * .94, w * .24, h * .06);
  // head
  const hy = h * .05, hh = h * .16, hw = w * .5;
  g.beginPath(); g.moveTo(cx - hw / 2, hy + hh * .18); g.lineTo(cx + hw / 2, hy + hh * .18); g.lineTo(cx + hw * .36, hy + hh); g.lineTo(cx - hw * .36, hy + hh); g.closePath();
  const gg = g.createLinearGradient(0, hy, 0, hy + hh); gg.addColorStop(0, mix('#5a4a30', '#ffe6b0', glass)); gg.addColorStop(1, mix('#3a2a18', '#ffb04a', glass)); g.fillStyle = gg; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(cx, hy + hh * .18); g.lineTo(cx, hy + hh); g.stroke();
  g.fillStyle = '#16120f'; g.beginPath(); g.moveTo(cx - hw * .62, hy + hh * .2); g.lineTo(cx, hy - hh * .2); g.lineTo(cx + hw * .62, hy + hh * .2); g.closePath(); g.fill();
  g.fillRect(cx - hw * .42, hy + hh, hw * .84, hh * .12);
  g.fillRect(cx - w * .03, hy + hh * 1.1, w * .06, h * .1);
}
// bare winter tree: trunk + recursive branches, dark silhouette
export function treePaint(g, w, h, seed = 3, col = '#0d0c12') {
  const R = rng(seed); g.strokeStyle = col; g.lineCap = 'round';
  const br = (x, y, a, L, wd, d) => {
    if (d > 7 || L < h * .012) return;
    const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L;
    g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .3) * L * .5, y + Math.sin(a + .3) * L * .5, x2, y2); g.stroke();
    const n = d < 2 ? 3 : 2;
    for (let i = 0; i < n; i++) br(x2, y2, a + (R() - .5) * 1.25 + (i - (n - 1) / 2) * .38, L * (.62 + R() * .2), wd * .62, d + 1);
  };
  br(w / 2, h, -Math.PI / 2, h * .32, w * .07, 0);
}
export function bollardPaint(g, w, h) {   // an iron mooring post with a cap
  const gg = g.createLinearGradient(0, 0, w, 0); gg.addColorStop(0, '#141210'); gg.addColorStop(.35, '#3a3632'); gg.addColorStop(1, '#0e0c0a');
  g.fillStyle = gg; g.strokeStyle = INK; g.lineWidth = w * .05;
  g.beginPath(); g.moveTo(w * .22, h); g.lineTo(w * .26, h * .3); g.quadraticCurveTo(w * .5, h * .14, w * .74, h * .3); g.lineTo(w * .78, h); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(w * .5, h * .22, w * .32, h * .08, 0, 0, 7); g.fill(); g.stroke();
}
