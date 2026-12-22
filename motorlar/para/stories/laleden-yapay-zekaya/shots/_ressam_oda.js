// _ressam_oda.js : painters for o02 (a painter's room in spring: the tulip book is being painted) and o07 (the same room in
// winter: the finished book is shown to a buyer). One tall leaded window in the back wall, LEFT, is the only light: a
// bright beam falls across the room onto the table (Turkish carpet), the rest of the room stays in warm shade.
// World: floor y = 0, back wall z = -1.7, table top y = .55 (x -1.05 .. 1.35, z -.55 .. .45).
import { rng, mix, lerp, clamp01 } from '/engine/src/layer.js';
import { FONTS } from '/engine/src/kit.js';
import { INK, lg, rg, ink, fillInk, shade, tulipPlant, flamedTulip, tulipLeaf, PAGES } from './_lale_kitabi.js';

export const WALLZ = -1.7, TOP = .55;
export const TABLE = { x0: -1.05, x1: 1.35, z0: -.55, z1: .45 };
export const WIN = { x: -1.55, y0: .72, y1: 2.6, w: .96 };          // window opening in the back wall (world)

// ---------------------------------------------------------------- back wall (opaque): plaster in shade, Delft tile skirting,
// pinned tulip studies, a shelf with pigment jars and books, the window recess (the glass is its own card)
export function wallPaint(g, w, h, M, { winter = false } = {}) {
  const { X, Y, S } = M, R = rng(81);
  g.fillStyle = lg(g, 0, 0, w, 0, [[0, '#5e5444'], [.25, '#76685a'], [.55, '#665848'], [1, '#423a30']]); g.fillRect(0, 0, w, h);
  // plaster mottling
  for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h, r = S(.2 + R() * .5); g.fillStyle = `rgba(${R() < .5 ? '255,236,200' : '40,30,20'},${.03 + R() * .04})`; g.beginPath(); g.ellipse(x, y, r * 1.5, r, R() * 3, 0, 7); g.fill(); }
  // bounce light: a warm glow around the window spills on the wall; the ceiling corner falls dark
  g.fillStyle = rg(g, X(WIN.x + .4), Y(1.3), 0, S(2.6), [[0, `rgba(255,${winter ? '214,160' : '226,180'},.32)`], [.5, 'rgba(255,214,160,.1)'], [1, 'rgba(255,214,160,0)']]); g.fillRect(0, 0, w, h);
  g.fillStyle = lg(g, 0, 0, 0, Y(1.6), [[0, 'rgba(20,14,10,.55)'], [1, 'rgba(20,14,10,0)']]); g.fillRect(0, 0, w, Y(1.6));
  // window recess: deep splayed reveal (lit side on the right), dark frame
  const wx0 = X(WIN.x - WIN.w / 2), wx1 = X(WIN.x + WIN.w / 2), wy0 = Y(WIN.y1), wy1 = Y(WIN.y0), rv = S(.16);
  g.beginPath(); g.moveTo(wx0 - rv, wy0 - rv); g.lineTo(wx1 + rv, wy0 - rv); g.lineTo(wx1 + rv, wy1 + rv * .6); g.lineTo(wx0 - rv, wy1 + rv * .6); g.closePath(); fillInk(g, '#4a4034', S(.02));
  g.beginPath(); g.moveTo(wx1, wy0); g.lineTo(wx1 + rv, wy0 - rv); g.lineTo(wx1 + rv, wy1 + rv * .6); g.lineTo(wx1, wy1); g.closePath(); g.fillStyle = lg(g, wx1, 0, wx1 + rv, 0, [[0, '#e8d4ac'], [1, '#a8946e']]); g.fill();
  g.beginPath(); g.moveTo(wx0 - rv, wy1 + rv * .6); g.lineTo(wx1 + rv, wy1 + rv * .6); g.lineTo(wx1, wy1); g.lineTo(wx0, wy1); g.closePath(); g.fillStyle = '#c8b28a'; g.fill(); ink(g, S(.012));
  // Delft tile skirting (blue on white, small flowers and ships? no: flowers + corner motifs only)
  const ty = Y(.3), ts = S(.13);
  for (let x = 0, i = 0; x < w; x += ts, i++) for (let r = 0; r < 2; r++) {
    const y = ty + r * ts; g.fillStyle = mix('#e8e4da', '#8a8478', clamp01(x / w * .9)); g.fillRect(x, y, ts, ts); g.strokeStyle = 'rgba(40,40,50,.35)'; g.lineWidth = S(.006); g.strokeRect(x, y, ts, ts);
    g.strokeStyle = 'rgba(40,70,140,.55)'; g.lineWidth = S(.008); const cx = x + ts / 2, cy = y + ts / 2;
    if ((i + r) % 2) { for (let p = 0; p < 4; p++) { const a = p * Math.PI / 2 + .4; g.beginPath(); g.ellipse(cx + Math.cos(a) * ts * .14, cy + Math.sin(a) * ts * .14, ts * .1, ts * .05, a, 0, 7); g.stroke(); } }
    else { g.beginPath(); g.moveTo(cx, cy + ts * .3); g.quadraticCurveTo(cx + ts * .1, cy, cx, cy - ts * .25); g.stroke(); }
    for (const [ax, ay] of [[x, y], [x + ts, y], [x, y + ts], [x + ts, y + ts]]) { g.beginPath(); g.arc(ax, ay, ts * .1, 0, 7); g.stroke(); }
  }
  g.fillStyle = '#3a2c20'; g.fillRect(0, ty - S(.04), w, S(.04)); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, ty, w, h - ty);
  g.fillStyle = 'rgba(30,20,12,.35)'; g.fillRect(0, ty, w, h);   // the skirting sits in the table's shade
  // pinned studies: watercolour tulips, a leaf, a bulb; brass pins, curled corners, soft shadows
  const sheet = (cx, cy, sw, sh, rot, draw) => {
    g.save(); g.translate(X(cx), Y(cy)); g.rotate(rot);
    g.fillStyle = 'rgba(20,12,6,.35)'; g.fillRect(-S(sw) / 2 + S(.03), -S(sh) / 2 + S(.04), S(sw), S(sh));
    g.beginPath(); g.moveTo(-S(sw) / 2, -S(sh) / 2); g.lineTo(S(sw) / 2, -S(sh) / 2); g.lineTo(S(sw) / 2, S(sh) / 2 - S(.05)); g.lineTo(S(sw) / 2 - S(.05), S(sh) / 2); g.lineTo(-S(sw) / 2, S(sh) / 2); g.closePath();
    g.fillStyle = lg(g, 0, -S(sh) / 2, 0, S(sh) / 2, [[0, '#e6dabe'], [1, '#c8b896']]); g.fill(); ink(g, S(.008), 'rgba(60,40,20,.6)');
    g.save(); g.translate(-S(sw) / 2, -S(sh) / 2); draw(S(sw), S(sh)); g.restore();
    g.beginPath(); g.arc(0, -S(sh) / 2 + S(.03), S(.014), 0, 7); fillInk(g, '#d8b04a', S(.004));
    g.restore();
  };
  const tul = (P) => (sw, sh) => tulipPlant(g, sw * .5, sh * .9, { stem: sh * .48, s: sh * .3, wc: true, seed: P.seed, c1: P.c1, c2: P.c2, ground: P.ground, base: P.base, open: P.open });
  sheet(-.45, 1.72, .34, .44, -.05, tul(PAGES.admirael));
  sheet(.02, 1.86, .3, .38, .04, (sw, sh) => { flamedTulip(g, sw * .5, sh * .72, sh * .5, { wc: true, seed: 9, open: .5 }); });
  sheet(.5, 1.7, .36, .3, -.03, (sw, sh) => { tulipLeaf(g, sw * .2, sh * .9, sh * .8, sw * .16, .9, .2, { wc: true }); tulipLeaf(g, sw * .45, sh * .9, sh * .75, sw * .14, 1.1, -.1, { wc: true }); });
  sheet(.95, 1.9, .28, .34, .06, (sw, sh) => { // a bulb study
    const cx = sw * .5, cy = sh * .55, s = sw * .28; g.strokeStyle = 'rgba(120,90,60,.6)'; g.lineWidth = sw * .01; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(cx + i * s * .12, cy + s * .8); g.lineTo(cx + i * s * .2, cy + s * 1.2); g.stroke(); }
    g.beginPath(); g.moveTo(cx, cy - s * 1.2); g.bezierCurveTo(cx + s * .9, cy - s * .5, cx + s * .9, cy + s * .8, cx, cy + s * .8); g.bezierCurveTo(cx - s * .9, cy + s * .8, cx - s * .9, cy - s * .5, cx, cy - s * 1.2); g.fillStyle = 'rgba(176,110,60,.75)'; g.fill(); ink(g, sw * .008, 'rgba(90,50,30,.6)'); });
  sheet(1.42, 1.66, .3, .4, -.07, tul(PAGES.viceroy));
  // shelf on the right: pigment jars, two books, a mortar
  const sy = Y(2.25), sx0 = X(1.75), sx1 = X(2.9);
  g.fillStyle = 'rgba(15,10,6,.4)'; g.fillRect(sx0 + S(.04), sy + S(.05), sx1 - sx0, S(.06));
  const jar = (x, col, hh) => { const jx = X(x), jw = S(.1), jh = S(hh); g.beginPath(); g.rect(jx - jw / 2, sy - jh, jw, jh); g.fillStyle = 'rgba(200,210,200,.35)'; g.fill(); g.fillStyle = col; g.fillRect(jx - jw / 2 + 2, sy - jh * .62, jw - 4, jh * .62 - 2); ink(g, S(.008)); g.beginPath(); g.rect(jx - jw * .55, sy - jh - S(.025), jw * 1.1, S(.03)); fillInk(g, '#6a5040', S(.006)); };
  jar(1.85, '#b8302a', .16); jar(1.98, '#2a4a9a', .13); jar(2.1, '#d8b040', .15); jar(2.22, '#4a7a3a', .12); jar(2.34, '#e8e4d8', .14);
  for (const [x, wd, hh, col] of [[2.5, .07, .26, '#6a2a22'], [2.58, .06, .24, '#3a4a5a'], [2.66, .08, .28, '#7a5a2a']]) { g.beginPath(); g.rect(X(x), sy - S(hh), S(wd), S(hh)); fillInk(g, col, S(.006)); g.fillStyle = 'rgba(230,200,140,.6)'; g.fillRect(X(x) + S(wd) * .2, sy - S(hh) * .8, S(wd) * .6, S(.015)); }
  g.beginPath(); g.ellipse(X(2.82), sy - S(.05), S(.07), S(.05), 0, 0, 7); fillInk(g, '#9a948a', S(.006));
  g.beginPath(); g.rect(sx0, sy, sx1 - sx0, S(.04)); fillInk(g, '#5a4028', S(.008));
  // the whole right side sits deeper in shade
  g.fillStyle = lg(g, X(1.0), 0, w, 0, [[0, 'rgba(20,14,10,0)'], [1, 'rgba(20,14,10,.5)']]); g.fillRect(0, 0, w, h);
}
// the window glass (its own card, colour > 1 so it blooms). Spring: blue sky, a tree in fresh leaf, step gables across the
// street. Winter: pale sky, snow on roofs, a bare tree, frost ferns in the corners of the panes. Leaded rectangles.
export function glassPaint(g, w, h, { winter = false } = {}) {
  const R = rng(winter ? 92 : 91), k = w / WIN.w, Hh = WIN.y1 - WIN.y0;
  g.fillStyle = winter ? lg(g, 0, 0, 0, h, [[0, '#9fb2c6'], [.55, '#d6dee6'], [1, '#f6dcb0']]) : lg(g, 0, 0, 0, h, [[0, '#9cc4e4'], [.55, '#d8ecf4'], [1, '#fff4dc']]);
  g.fillRect(0, 0, w, h);
  // the low sun glares in the lower left panes
  g.fillStyle = rg(g, w * .15, h * .78, 0, w * .9, [[0, `rgba(255,250,230,${winter ? .8 : .95})`], [.4, `rgba(255,${winter ? '220,170' : '236,190'},.35)`], [1, 'rgba(255,236,190,0)']]); g.fillRect(0, 0, w, h);
  // across the street: step gables (no towers), a tree
  const base = h * .82;
  for (let i = 0; i < 3; i++) { const x0 = w * (-.1 + i * .42), bw = w * .4, bh = h * (.3 + (i % 2) * .08); g.beginPath(); g.moveTo(x0, h); g.lineTo(x0, base - bh); for (let s = 1; s <= 3; s++) { g.lineTo(x0 + bw * s / 8, base - bh - h * .04 * (s - 1)); g.lineTo(x0 + bw * s / 8, base - bh - h * .04 * s); } g.lineTo(x0 + bw / 2, base - bh - h * .15); for (let s = 3; s >= 1; s--) { g.lineTo(x0 + bw - bw * s / 8, base - bh - h * .04 * s); g.lineTo(x0 + bw - bw * s / 8, base - bh - h * .04 * (s - 1)); } g.lineTo(x0 + bw, base - bh); g.lineTo(x0 + bw, h); g.closePath();
    g.fillStyle = winter ? mix('#8a6e6a', '#c8ccd4', .35) : mix('#c08068', '#f0d8c0', .35); g.fill();
    g.fillStyle = 'rgba(80,60,60,.3)'; for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) g.fillRect(x0 + bw * (.25 + c * .36), base - bh + h * (.06 + r * .1), bw * .14, h * .05);
    if (winter) { g.fillStyle = '#fbfbff'; for (let s = 0; s <= 3; s++) { g.fillRect(x0 + bw * s / 8 - 3, base - bh - h * .04 * s - h * .016, bw / 8 + 6, h * .022); g.fillRect(x0 + bw - bw * (s + 1) / 8 - 3, base - bh - h * .04 * s - h * .016, bw / 8 + 6, h * .022); } g.fillRect(x0 + bw / 2 - bw * .08, base - bh - h * .165, bw * .16, h * .02); for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) g.fillRect(x0 + bw * (.25 + c * .36) - 2, base - bh + h * (.06 + r * .1) - h * .008, bw * .14 + 4, h * .01); }
  }
  // tree
  const tx = w * .78, ty = h * .5;
  g.strokeStyle = winter ? 'rgba(70,60,60,.7)' : 'rgba(80,60,40,.7)'; g.lineWidth = w * .02; g.beginPath(); g.moveTo(tx, h); g.lineTo(tx, ty); g.stroke();
  g.lineWidth = w * .008; for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.2, L = w * (.15 + R() * .2); g.beginPath(); g.moveTo(tx, ty + R() * h * .1); g.lineTo(tx + Math.cos(a) * L, ty + Math.sin(a) * L); g.stroke(); }
  if (!winter) for (let i = 0; i < 90; i++) { const a = R() * 7, rr = R() * w * .3; g.fillStyle = R() < .5 ? 'rgba(150,190,90,.85)' : 'rgba(200,220,120,.8)'; g.beginPath(); g.arc(tx + Math.cos(a) * rr, ty - h * .05 + Math.sin(a) * rr * .8, w * .035, 0, 7); g.fill(); }
  else { g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 40; i++) g.fillRect(R() * w, R() * h * .8, w * .008, w * .008); }
  // leaded rectangular quarries, wooden mullion + transom, frost ferns (winter)
  const cols = 4, rows = 9, pw = w / cols, ph = h / rows;
  if (winter) { g.fillStyle = lg(g, 0, h * .9, 0, h, [[0, 'rgba(255,255,255,0)'], [.4, 'rgba(250,252,255,.95)'], [1, '#ffffff']]); g.fillRect(0, h * .9, w, h * .1); }
  if (winter) for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const x = c * pw, y = r * ph; g.fillStyle = lg(g, 0, y + ph * .35, 0, y + ph, [[0, 'rgba(240,246,255,0)'], [1, `rgba(240,246,255,${.35 + r / rows * .4})`]]); g.fillRect(x, y, pw, ph);
    for (const [cx, cy, sx, sy] of [[x, y + ph, 1, -1], [x + pw, y + ph, -1, -1], [x + pw * .5, y + ph, 1, -1]]) {
      const fr = R() * .6 + .6; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = w * .005;
      for (let b = 0; b < 4; b++) { const a = (b / 4) * Math.PI / 2, L = pw * .45 * fr; const ex = cx + sx * Math.cos(a) * L, ey = cy + sy * Math.sin(a) * L; g.beginPath(); g.moveTo(cx, cy); g.lineTo(ex, ey); g.stroke(); for (let j = 1; j < 4; j++) { const px = lerp(cx, ex, j / 4), py = lerp(cy, ey, j / 4), l2 = L * .2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + sx * Math.cos(a + .6) * l2, py + sy * Math.sin(a + .6) * l2); g.moveTo(px, py); g.lineTo(px + sx * Math.cos(a - .6) * l2, py + sy * Math.sin(a - .6) * l2); g.stroke(); } }
      g.fillStyle = rg(g, cx, cy, 0, pw * .5, [[0, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(x, y, pw, ph);
    } }
  g.strokeStyle = 'rgba(40,34,30,.75)'; g.lineWidth = w * .008;
  for (let c = 1; c < cols; c++) { g.beginPath(); g.moveTo(c * pw, 0); g.lineTo(c * pw, h); g.stroke(); }
  for (let r = 1; r < rows; r++) { g.beginPath(); g.moveTo(0, r * ph); g.lineTo(w, r * ph); g.stroke(); }
  g.fillStyle = '#3a2a1c'; g.fillRect(w / 2 - w * .03, 0, w * .06, h); g.fillRect(0, h * .4 - w * .03, w, w * .06);
  g.strokeStyle = INK; g.lineWidth = w * .012; g.strokeRect(w / 2 - w * .03, 0, w * .06, h); g.strokeRect(0, h * .4 - w * .03, w, w * .06); g.strokeRect(0, 0, w, h);
}
// heavy curtain gathered beside the window (deep green velvet, lit edge toward the window)
export function curtainPaint(g, w, h) {
  const R = rng(5);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.bezierCurveTo(w * .9, h * .4, w * .6, h * .6, w * .7, h); g.lineTo(w * .05, h); g.bezierCurveTo(0, h * .6, w * .1, h * .3, 0, 0); g.closePath();
  g.fillStyle = lg(g, 0, 0, w, 0, [[0, '#7a8a5a'], [.2, '#3e5236'], [.6, '#2a3a26'], [1, '#1a241a']]); g.fill();
  g.save(); g.clip(); for (let i = 0; i < 7; i++) { const x = w * (.1 + i * .13 + R() * .04); g.fillStyle = lg(g, x - w * .05, 0, x + w * .05, 0, [[0, 'rgba(0,0,0,0)'], [.5, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(x - w * .05, 0, w * .1, h); } g.restore();
  ink(g, w * .02);
}

// ---------------------------------------------------------------- floor + table (top view: canvas x = world x, y = world z, top = far)
export function floorPaint(g, w, h, F) {
  const { x0, x1, z0, z1 } = F, kx = w / (x1 - x0), kz = h / (z1 - z0), X = x => (x - x0) * kx, Z = z => (z - z0) * kz, R = rng(83);
  const t = .42;
  for (let xi = Math.floor(x0 / t); xi * t < x1; xi++) for (let zi = Math.floor(z0 / t); zi * t < z1; zi++) {
    const dark = (xi + zi) % 2 === 0; g.fillStyle = dark ? mix('#2a2824', '#3a342c', R()) : mix('#c8bca4', '#d8ccb2', R()); g.fillRect(X(xi * t), Z(zi * t), t * kx + 1, t * kz + 1);
    if (!dark) { g.strokeStyle = 'rgba(120,110,100,.25)'; g.lineWidth = kx * .004; g.beginPath(); g.moveTo(X(xi * t + R() * t), Z(zi * t)); g.lineTo(X(xi * t + R() * t), Z(zi * t + t)); g.stroke(); }
  }
  // sun patch from the window (falls forward-right of the window), mullion bars as shadows
  g.save(); g.filter = `blur(${Math.max(2, kx * .04)}px)`;
  const px = -1.25, pz = -.85;
  g.fillStyle = 'rgba(255,214,150,.42)'; g.beginPath(); g.moveTo(X(px - .45), Z(pz - .5)); g.lineTo(X(px + .55), Z(pz - .5)); g.lineTo(X(px + 1.3), Z(pz + 1.0)); g.lineTo(X(px + .3), Z(pz + 1.0)); g.closePath(); g.fill();
  g.restore();
  // shade under / in front of the table, deep shade far right; ink wash toward the room's dark corners
  g.fillStyle = 'rgba(20,12,8,.5)'; g.fillRect(X(TABLE.x0 - .05), Z(TABLE.z0), (TABLE.x1 - TABLE.x0 + .3) * kx, (TABLE.z1 - TABLE.z0 + .35) * kz);
  g.fillStyle = lg(g, X(-1), 0, w, 0, [[0, 'rgba(20,12,8,0)'], [1, 'rgba(20,12,8,.6)']]); g.fillRect(0, 0, w, h);
  g.fillStyle = lg(g, 0, Z(.5), 0, h, [[0, 'rgba(20,12,8,0)'], [1, 'rgba(20,12,8,.55)']]); g.fillRect(0, 0, w, h);
}
// the Turkish carpet on the table top (geometric field + borders), the window's light on its left half
function carpetPattern(g, w, h, R, { k = 1 } = {}) {
  g.fillStyle = '#8e2a22'; g.fillRect(0, 0, w, h);
  const b = Math.min(w, h) * .12;
  g.fillStyle = '#2a3458'; g.fillRect(0, 0, w, b); g.fillRect(0, h - b, w, b);
  g.fillStyle = '#d8b060'; g.fillRect(0, b - b * .12, w, b * .12); g.fillRect(0, h - b, w, b * .12);
  // border: small octagons and diamonds
  for (let x = b * .5; x < w; x += b * 1.1) for (const y of [b * .45, h - b * .55]) { g.fillStyle = '#d8b060'; g.beginPath(); g.moveTo(x, y - b * .3); g.lineTo(x + b * .3, y); g.lineTo(x, y + b * .3); g.lineTo(x - b * .3, y); g.closePath(); g.fill(); g.fillStyle = '#8e2a22'; g.beginPath(); g.arc(x, y, b * .09, 0, 7); g.fill(); }
  // field: rows of stepped lozenges in blue, cream and gold
  const s = b * 1.4;
  for (let y = b * 1.6, r = 0; y < h - b; y += s * .9, r++) for (let x = (r % 2) * s * .5; x < w + s; x += s) {
    g.fillStyle = r % 3 === 0 ? '#2a3458' : r % 3 === 1 ? '#c89a48' : '#e8dcc0';
    g.beginPath(); g.moveTo(x, y - s * .38); g.lineTo(x + s * .25, y - s * .12); g.lineTo(x + s * .38, y); g.lineTo(x + s * .25, y + s * .12); g.lineTo(x, y + s * .38); g.lineTo(x - s * .25, y + s * .12); g.lineTo(x - s * .38, y); g.lineTo(x - s * .25, y - s * .12); g.closePath(); g.fill();
    g.fillStyle = '#8e2a22'; g.beginPath(); g.rect(x - s * .07, y - s * .07, s * .14, s * .14); g.fill();
  }
  // wool texture
  for (let i = 0; i < w * h / 60; i++) { g.fillStyle = R() < .5 ? 'rgba(0,0,0,.08)' : 'rgba(255,230,190,.06)'; g.fillRect(R() * w, R() * h, 2, 2); }
}
export function tableTopPaint(g, w, h, { light = 1, shadows = [] } = {}) {
  const R = rng(85), kx = w / (TABLE.x1 - TABLE.x0), kz = h / (TABLE.z1 - TABLE.z0), X = x => (x - TABLE.x0) * kx, Z = z => (z - TABLE.z0) * kz;
  carpetPattern(g, w, h, R);
  // shade over all, then the window's light: a bright skewed patch on the left half with two mullion shadow bars
  g.fillStyle = 'rgba(20,10,8,.5)'; g.fillRect(0, 0, w, h);
  g.save(); g.filter = `blur(${Math.max(2, kx * .03)}px)`;
  const patch = () => { g.beginPath(); g.moveTo(X(-.95), Z(-.55)); g.lineTo(X(.15), Z(-.55)); g.lineTo(X(.55), Z(.45)); g.lineTo(X(-.45), Z(.45)); g.closePath(); };
  patch(); g.fillStyle = `rgba(255,214,150,${.5 * light})`; g.globalCompositeOperation = 'lighter'; g.fill(); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(30,14,8,.4)'; for (const f of [.48]) { g.beginPath(); g.moveTo(X(lerp(-.95, .15, f) - .03), Z(-.55)); g.lineTo(X(lerp(-.95, .15, f) + .03), Z(-.55)); g.lineTo(X(lerp(-.45, .55, f) + .04), Z(.45)); g.lineTo(X(lerp(-.45, .55, f) - .04), Z(.45)); g.fill(); }
  // object shadows (toward the camera and right: the light comes from the back left)
  for (const [x, z, r, L] of shadows) { g.fillStyle = 'rgba(25,10,8,.45)'; g.beginPath(); g.ellipse(X(x + .35 * L), Z(z + .5 * L), r * kx, L * kz * .6, -.6, 0, 7); g.fill(); }
  g.restore();
  g.fillStyle = lg(g, 0, 0, w, 0, [[0, 'rgba(0,0,0,0)'], [.6, 'rgba(0,0,0,0)'], [1, 'rgba(10,5,4,.4)']]); g.fillRect(0, 0, w, h);
}
// the carpet hanging over the front edge: pattern, vertical folds, a fringe; lit on the left
export function carpetFrontPaint(g, w, h) {
  const R = rng(86);
  carpetPattern(g, w, h * .92, R);
  for (let i = 0; i < 9; i++) { const x = w * (.05 + i * .11 + R() * .03); g.fillStyle = lg(g, x - w * .04, 0, x + w * .04, 0, [[0, 'rgba(0,0,0,0)'], [.5, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(x - w * .04, 0, w * .08, h * .92); }
  g.fillStyle = 'rgba(16,8,6,.66)'; g.fillRect(0, 0, w, h * .92);
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, 'rgba(255,190,130,.16)'], [.12, 'rgba(255,190,130,0)']]); g.fillRect(0, 0, w, h * .92);
  g.fillStyle = lg(g, 0, 0, w, 0, [[0, 'rgba(255,200,140,.08)'], [.4, 'rgba(255,200,140,0)'], [1, 'rgba(0,0,0,.3)']]); g.fillRect(0, 0, w, h * .92);
  g.strokeStyle = '#c8b080'; g.lineWidth = Math.max(1, w * .002); for (let x = 2; x < w; x += w * .006) { g.beginPath(); g.moveTo(x, h * .92); g.lineTo(x + (R() - .5) * 3, h * (.97 + R() * .03)); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = Math.max(2, h * .012); g.beginPath(); g.moveTo(0, h * .92); g.lineTo(w, h * .92); g.stroke();
}

// ---------------------------------------------------------------- props (cards standing on the table, bottom = card bottom)
// glass vase with water; the tulip itself is a separate card so it can sway
export function vasePaint(g, w, h) {
  const cx = w / 2, R = rng(3);
  const body = () => { g.beginPath(); g.moveTo(cx - w * .2, h * .02); g.lineTo(cx + w * .2, h * .02); g.bezierCurveTo(cx + w * .16, h * .3, cx + w * .44, h * .55, cx + w * .36, h * .86); g.quadraticCurveTo(cx + w * .3, h * .98, cx, h * .98); g.quadraticCurveTo(cx - w * .3, h * .98, cx - w * .36, h * .86); g.bezierCurveTo(cx - w * .44, h * .55, cx - w * .16, h * .3, cx - w * .2, h * .02); g.closePath(); };
  body(); g.fillStyle = 'rgba(210,230,225,.28)'; g.fill();
  g.save(); body(); g.clip();
  g.fillStyle = 'rgba(170,200,190,.35)'; g.fillRect(0, h * .45, w, h);                       // water
  g.strokeStyle = 'rgba(100,140,70,.8)'; g.lineWidth = w * .05; g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx + w * .03, h * .96); g.stroke();   // stem in the water
  g.fillStyle = 'rgba(255,250,230,.85)'; g.fillRect(cx - w * .3, h * .12, w * .06, h * .75); g.fillStyle = 'rgba(255,250,230,.4)'; g.fillRect(cx + w * .2, h * .3, w * .04, h * .5);
  g.restore();
  body(); ink(g, w * .022, 'rgba(27,20,17,.9)');
  g.beginPath(); g.ellipse(cx, h * .03, w * .2, h * .02, 0, 0, 7); ink(g, w * .015);
}
// the brush jar: stoneware with brushes of several sizes
export function brushJarPaint(g, w, h) {
  const cx = w / 2, jt = h * .55;
  for (const [a, L, col] of [[-.25, .62, '#8a5a2a'], [-.08, .7, '#c89a5a'], [.1, .66, '#5a3a22'], [.24, .58, '#a8783a'], [0, .52, '#2a1a10']]) {
    const tx = cx + Math.sin(a) * h * L, ty = jt - Math.cos(a) * h * L * .95; g.lineCap = 'round';
    g.strokeStyle = INK; g.lineWidth = w * .07; g.beginPath(); g.moveTo(cx + a * w * .2, jt + h * .1); g.lineTo(tx, ty); g.stroke(); g.strokeStyle = col; g.lineWidth = w * .04; g.stroke();
    g.fillStyle = '#c8c0b0'; g.beginPath(); g.arc(tx, ty, w * .035, 0, 7); g.fill();
  }
  g.beginPath(); g.moveTo(cx - w * .32, jt); g.lineTo(cx + w * .32, jt); g.quadraticCurveTo(cx + w * .4, h * .8, cx + w * .3, h * .98); g.lineTo(cx - w * .3, h * .98); g.quadraticCurveTo(cx - w * .4, h * .8, cx - w * .32, jt); g.closePath();
  fillInk(g, lg(g, cx - w * .4, 0, cx + w * .4, 0, [[0, '#c8b89a'], [.5, '#9a8466'], [1, '#5a4a38']]), w * .03);
  g.strokeStyle = 'rgba(40,60,110,.6)'; g.lineWidth = w * .02; g.beginPath(); g.moveTo(cx - w * .33, h * .72); g.lineTo(cx + w * .33, h * .72); g.stroke();
}
// a glass of rinse water, faintly red
export function rinseGlassPaint(g, w, h) {
  const cx = w / 2;
  g.beginPath(); g.moveTo(cx - w * .36, h * .04); g.lineTo(cx + w * .36, h * .04); g.lineTo(cx + w * .3, h * .97); g.lineTo(cx - w * .3, h * .97); g.closePath();
  g.fillStyle = 'rgba(220,230,230,.3)'; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(210,110,100,.45)'; g.fillRect(0, h * .35, w, h); g.fillStyle = 'rgba(255,250,240,.7)'; g.fillRect(cx - w * .28, h * .1, w * .08, h * .8); g.restore();
  ink(g, w * .035);
  g.beginPath(); g.ellipse(cx, h * .35, w * .33, h * .04, 0, 0, 7); g.strokeStyle = 'rgba(140,60,60,.5)'; g.lineWidth = w * .02; g.stroke();
}
// mussel shells holding pigment (painters used them as dishes): red, white, green, ochre
export function shellsPaint(g, w, h) {
  const shell = (cx, cy, s, col, rot) => { g.save(); g.translate(cx, cy); g.rotate(rot);
    g.beginPath(); g.moveTo(-s, 0); g.bezierCurveTo(-s, -s * .5, s * .4, -s * .55, s, -s * .1); g.quadraticCurveTo(s * .6, s * .3, -s, 0); g.closePath(); fillInk(g, lg(g, -s, 0, s, 0, [[0, '#3a3a50'], [1, '#6a6a80']]), s * .08);
    g.beginPath(); g.ellipse(0, -s * .12, s * .7, s * .22, -.05, 0, 7); g.fillStyle = col; g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-s * .2, -s * .2, s * .2, s * .06, 0, 0, 7); g.fill();
    g.restore(); };
  const s = h * .32; shell(w * .16, h * .7, s, '#c8382c', -.05); shell(w * .4, h * .78, s * .9, '#f2ece0', .08); shell(w * .63, h * .7, s * .85, '#5a8a3a', -.1); shell(w * .85, h * .78, s * .8, '#c89a40', .05);
}
// the painter's Spanish chair: leather back with brass nails, turned posts with finials
export function chairPaint(g, w, h) {
  const k = w / .62;
  for (const sx of [.06, .56]) { g.beginPath(); g.rect(sx * k - .03 * k, h * .05, .06 * k, h * .95); fillInk(g, lg(g, sx * k - .03 * k, 0, sx * k + .03 * k, 0, [[0, '#6a4428'], [1, '#2a1a0e']]), .012 * k); g.beginPath(); g.arc(sx * k, h * .05, .05 * k, 0, 7); fillInk(g, '#7a5030', .012 * k); }
  g.beginPath(); g.rect(.09 * k, h * .14, .44 * k, h * .42); fillInk(g, lg(g, 0, h * .14, 0, h * .56, [[0, '#7a3a22'], [1, '#4a2014']]), .012 * k);
  g.fillStyle = '#d8b04a'; for (let i = 0; i <= 8; i++) for (const y of [h * .15, h * .55]) { g.beginPath(); g.arc(.1 * k + i * .053 * k, y, .01 * k, 0, 7); g.fill(); }
}
// easel with a small flower still life on it (a nod to the Dutch flower painters), seen at an angle
export function easelPaint(g, w, h) {
  const k = w / .9;
  g.strokeStyle = INK; g.lineCap = 'round';
  for (const [a, b] of [[[.1, 1], [.42, .02]], [[.8, 1], [.48, .02]], [[.45, .02], [.55, 1]]]) { g.lineWidth = .05 * k; g.beginPath(); g.moveTo(a[0] * w, a[1] * h); g.lineTo(b[0] * w, b[1] * h); g.stroke(); g.lineWidth = .028 * k; g.strokeStyle = '#6a4a2c'; g.stroke(); g.strokeStyle = INK; }
  const fx = .1 * w, fy = .1 * h, fw = .7 * w, fh = .5 * h;
  g.beginPath(); g.rect(fx, fy, fw, fh); fillInk(g, '#6a4a22', .015 * k);
  g.beginPath(); g.rect(fx + fw * .07, fy + fh * .07, fw * .86, fh * .86); g.fillStyle = lg(g, 0, fy, 0, fy + fh, [[0, '#2a2420'], [1, '#1a1612']]); g.fill();
  // still life: a vase with a bunch of flowers
  const vx = fx + fw / 2, vy = fy + fh * .82; g.beginPath(); g.ellipse(vx, vy - fh * .06, fw * .08, fh * .1, 0, 0, 7); g.fillStyle = '#8a8070'; g.fill();
  const R = rng(9); for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.2, L = fh * (.25 + R() * .3); const x = vx + Math.cos(a) * L, y = vy - fh * .12 + Math.sin(a) * L; g.fillStyle = ['#e8d8c0', '#c84a3a', '#e8b840', '#d8a0a8', '#f4f0e8'][i % 5]; g.beginPath(); g.arc(x, y, fw * .035, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,220,160,.12)'; g.fillRect(fx, fy, fw * .4, fh);
  g.beginPath(); g.rect(.05 * w, fy + fh, .8 * w, .03 * h); fillInk(g, '#6a4a2c', .01 * k);
}
// pewter jug, roemer glasses (green glass, white wine), an unlit candle in a brass stick, a coin purse
export function jugPaint(g, w, h) {
  const cx = w * .45;
  g.beginPath(); g.moveTo(cx + w * .22, h * .2); g.bezierCurveTo(cx + w * .55, h * .2, cx + w * .55, h * .6, cx + w * .25, h * .7); g.lineWidth = w * .1; g.strokeStyle = INK; g.stroke(); g.lineWidth = w * .05; g.strokeStyle = '#7d8488'; g.stroke();
  g.beginPath(); g.moveTo(cx - w * .14, h * .08); g.lineTo(cx + w * .14, h * .08); g.lineTo(cx + w * .2, h * .3); g.bezierCurveTo(cx + w * .36, h * .55, cx + w * .32, h * .95, cx + w * .2, h * .98); g.lineTo(cx - w * .2, h * .98); g.bezierCurveTo(cx - w * .32, h * .95, cx - w * .36, h * .55, cx - w * .2, h * .3); g.closePath();
  fillInk(g, lg(g, cx - w * .34, 0, cx + w * .34, 0, [[0, '#d8dcdc'], [.35, '#9aa0a4'], [1, '#3a4044']]), w * .04);
  g.beginPath(); g.moveTo(cx - w * .16, h * .08); g.lineTo(cx - w * .3, h * .02); g.lineTo(cx - w * .12, h * .14); g.fillStyle = '#9aa0a4'; g.fill(); ink(g, w * .03);
}
export function roemerPaint(g, w, h) {
  const cx = w / 2;
  g.beginPath(); g.moveTo(cx - w * .36, h * .02); g.quadraticCurveTo(cx - w * .46, h * .3, cx - w * .14, h * .45); g.lineTo(cx + w * .14, h * .45); g.quadraticCurveTo(cx + w * .46, h * .3, cx + w * .36, h * .02); g.closePath();
  g.fillStyle = 'rgba(200,210,150,.35)'; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(240,210,120,.6)'; g.fillRect(0, h * .16, w, h); g.restore(); ink(g, w * .035);
  g.beginPath(); g.rect(cx - w * .14, h * .45, w * .28, h * .38); fillInk(g, 'rgba(110,150,80,.75)', w * .035);
  g.fillStyle = 'rgba(150,190,100,.9)'; for (const [x, y] of [[-.06, .52], [.06, .6], [-.05, .7], [.05, .76]]) { g.beginPath(); g.arc(cx + x * w, y * h, w * .04, 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(cx - w * .14, h * .83); g.lineTo(cx - w * .3, h * .98); g.lineTo(cx + w * .3, h * .98); g.lineTo(cx + w * .14, h * .83); g.closePath(); fillInk(g, 'rgba(110,150,80,.75)', w * .03);
  g.fillStyle = 'rgba(255,255,240,.75)'; g.fillRect(cx - w * .3, h * .06, w * .05, h * .3);
}
export function candleUnlitPaint(g, w, h) {
  const cx = w / 2;
  g.beginPath(); g.ellipse(cx, h * .95, w * .42, h * .04, 0, 0, 7); fillInk(g, '#c89a40', w * .04);
  g.beginPath(); g.rect(cx - w * .08, h * .62, w * .16, h * .32); fillInk(g, lg(g, cx - w * .08, 0, cx + w * .08, 0, [[0, '#f0d070'], [1, '#8a6020']]), w * .03);
  g.beginPath(); g.ellipse(cx, h * .62, w * .25, h * .025, 0, 0, 7); fillInk(g, '#d8a848', w * .03);
  g.beginPath(); g.rect(cx - w * .1, h * .05, w * .2, h * .56); fillInk(g, lg(g, cx - w * .1, 0, cx + w * .1, 0, [[0, '#f8f0dc'], [1, '#c8b890']]), w * .03);
  g.strokeStyle = INK; g.lineWidth = w * .03; g.beginPath(); g.moveTo(cx, h * .05); g.lineTo(cx + w * .02, h * .01); g.stroke();
}
// a floating dust card: motes drifting in the beam (additive, repainted per frame; t in seconds)
export function motesPaint(g, w, h, t, poly) {
  const R = rng(7);
  g.save(); g.beginPath(); poly.forEach(([x, y], i) => i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)); g.closePath(); g.clip();
  for (let i = 0; i < 70; i++) {
    const x0 = R(), y0 = R(), sp = .015 + R() * .03, ph = R() * 7;
    const x = ((x0 + Math.sin(t * .4 + ph) * .02 + t * sp * .3) % 1 + 1) % 1, y = ((y0 + t * sp) % 1 + 1) % 1;
    const a = (.35 + .65 * Math.abs(Math.sin(t * 1.7 + ph))) * (R() < .3 ? 1 : .55), r = w * (.0025 + R() * .004);
    g.fillStyle = `rgba(255,236,196,${a})`; g.beginPath(); g.arc(x * w, y * h, r, 0, 7); g.fill();
  }
  g.restore();
}
// the window's beam: one soft shaft per pane column, from the window (top) to the table / floor (bottom). poly points are
// fractions of the card; an additive card with colour > 1 blooms a little
export function beamPaint(g, w, h, { top, bot, cols = 2, k = 1 } = {}) {
  // top = [x0, x1, yTop, yBot] = the window as seen on this card, bot = [x0, x1, y] = where the light lands (fractions)
  g.filter = `blur(${Math.max(2, w * .006)}px)`;
  for (let c = 0; c < cols; c++) {
    const a = c / cols, b = (c + 1) / cols, m = .05;
    const tx0 = lerp(top[0], top[1], a + m), tx1 = lerp(top[0], top[1], b - m), bx0 = lerp(bot[0], bot[1], a + m), bx1 = lerp(bot[0], bot[1], b - m);
    const gr = g.createLinearGradient(0, top[2] * h, 0, bot[2] * h); gr.addColorStop(0, `rgba(255,232,180,${.5 * k})`); gr.addColorStop(.55, `rgba(255,214,150,${.3 * k})`); gr.addColorStop(1, `rgba(255,206,140,${.14 * k})`);
    g.fillStyle = gr; g.beginPath(); g.moveTo(tx0 * w, top[2] * h); g.lineTo(tx1 * w, top[2] * h); g.lineTo(bx1 * w, bot[2] * h); g.lineTo(bx0 * w, bot[2] * h); g.lineTo(tx0 * w, top[3] * h); g.closePath(); g.fill();
  }
  g.filter = 'none';
}

// snow falling outside the winter window (repainted per frame; small)
export function snowPaint(g, w, h, t) {
  const R = rng(17);
  for (let i = 0; i < 46; i++) { const x0 = R(), sp = .12 + R() * .14, ph = R() * 7, r = w * (.006 + R() * .01);
    const y = ((R() + t * sp) % 1) * h * .9, x = (x0 + Math.sin(t * 1.3 + ph) * .03) * w;
    g.fillStyle = `rgba(255,255,255,${.55 + R() * .4})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
}
