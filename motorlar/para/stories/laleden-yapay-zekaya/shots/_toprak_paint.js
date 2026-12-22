// _toprak_paint.js : painters for s06_toprak (winter ground in cross-section, the bulb asleep in it).
// Every painter works in world units through a mapper M = { X(x), Y(y), S(v) } so the layers line up across cards.
import { rng, mix, lerp, clamp01 } from '/engine/src/layer.js';
import { PAL, hangTag, bulbPaint } from '/engine/src/kit.js';

export const SURF = 1.75;                                   // snow top on the cut face (world y)
export const BULB = { x: .3, y: -.75, s: 2.1 };             // bulb card centre + size (world)
export const BODY = { x: .3, y: -.86 };                     // centre of the bulb's body (for the halo)
export const OUTL = '#120c08';

// mapper for a card whose top-left corner is world (x0, y1), p px per unit
export const mapper = (x0, y1, p) => ({ X: x => (x - x0) * p, Y: y => (y1 - y) * p, S: v => v * p });

// ------------------------------------------------------------------ boundaries of the cut face (world)
export const yTop = x => SURF + .03 * Math.sin(1.7 * x + 1) + .02 * Math.sin(4.1 * x + 2) + .09 * Math.exp(-(((x + 3.1) / .45) ** 2)) + .05 * Math.exp(-(((x - 2.9) / .35) ** 2)) + .035 * Math.exp(-(((x - .55) / .25) ** 2));
const ySnow = x => SURF - .3 + .045 * Math.sin(2.3 * x) + .025 * Math.sin(5.7 * x + .4);
const yFroz = x => .86 + .09 * Math.sin(.9 * x + .3) + .045 * Math.sin(2.6 * x + 1.2);
const yMid = x => -.35 + .12 * Math.sin(.7 * x + 2) + .05 * Math.sin(2.1 * x + .5);
const yDeep = x => -1.95 + .14 * Math.sin(.6 * x + 1.1) + .06 * Math.sin(1.9 * x + 2.2);

function band(g, M, x0, x1, fa, fb) {      // closed path between two boundary functions (fa above, fb below)
  g.beginPath(); const n = 160;
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); g.lineTo(M.X(x), M.Y(fa(x))); }
  for (let i = n; i >= 0; i--) { const x = lerp(x0, x1, i / n); g.lineTo(M.X(x), M.Y(fb(x))); }
  g.closePath();
}
function line(g, M, x0, x1, f, dy = 0) { g.beginPath(); const n = 160; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); g.lineTo(M.X(x), M.Y(f(x) + dy)); } }

// a pebble: irregular rounded polygon, gradient fill, dark outline, a cold top light and a warm rim toward the bulb
function pebble(g, M, R, x, y, r, { base, warm = 0 } = {}) {
  const n = 9, pts = [], rot = R() * 6.28, sq = .62 + R() * .3;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = r * (.85 + R() * .25); pts.push([Math.cos(a + rot) * rr, Math.sin(a + rot) * rr * sq]); }
  const X = M.X(x), Y = M.Y(y), S = M.S(1);
  g.beginPath();
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (!i) g.moveTo(X + mx * S, Y - my * S); g.quadraticCurveTo(X + q[0] * S, Y - q[1] * S, X + ((q[0] + pts[(i + 2) % n][0]) / 2) * S, Y - ((q[1] + pts[(i + 2) % n][1]) / 2) * S); }
  g.closePath();
  const gr = g.createRadialGradient(X - r * S * .3, Y - r * S * .4, r * S * .1, X, Y, r * S * 1.2);
  gr.addColorStop(0, mix(base, '#8f877c', .28)); gr.addColorStop(1, mix(base, '#0e0a08', .55)); g.fillStyle = gr; g.fill();
  g.lineWidth = Math.max(1.5, r * S * .16); g.strokeStyle = OUTL; g.stroke();
  // warm rim toward the bulb
  if (warm > .02) {
    const a = Math.atan2(BODY.y - y, BODY.x - x);
    g.save(); g.clip();
    const hx = X + Math.cos(a) * r * S * .75, hy = Y - Math.sin(a) * r * S * .75;
    const wg = g.createRadialGradient(hx, hy, 0, hx, hy, r * S * .9); wg.addColorStop(0, `rgba(255,178,90,${.85 * warm})`); wg.addColorStop(1, 'rgba(255,150,60,0)');
    g.fillStyle = wg; g.fillRect(X - r * S * 2, Y - r * S * 2, r * S * 4, r * S * 4); g.restore();
  }
  g.fillStyle = 'rgba(200,210,230,.09)'; g.beginPath(); g.ellipse(X - r * S * .3, Y - r * S * .3, r * S * .22, r * S * .1, -.4, 0, 7); g.fill();
}

// a root: wiggly tapering stroke, outlined, with side branches
function root(g, M, R, x, y, len, ang, w, depth, col, warmAt) {
  const pts = [[x, y]]; let a = ang, px = x, py = y; const n = 10;
  for (let i = 0; i < n; i++) { a += (R() - .5) * .5; px += Math.cos(a) * len / n; py += Math.sin(a) * len / n; pts.push([px, py]); }
  const seg = (lw, c) => { g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < n; i++) { g.lineWidth = Math.max(1, M.S(lw * (1 - i / n * .8))); g.beginPath(); g.moveTo(M.X(pts[i][0]), M.Y(pts[i][1])); g.lineTo(M.X(pts[i + 1][0]), M.Y(pts[i + 1][1])); g.stroke(); } };
  seg(w * 1.9, 'rgba(10,6,4,.85)');
  const wm = warmAt ? clamp01(1 - Math.hypot(x - BODY.x, y - BODY.y) / 2.2) : 0;
  seg(w, mix(col, '#ffc27a', wm * .6));
  if (depth > 0) for (let i = 2; i < n - 1; i += 2 + Math.floor(R() * 2)) if (R() < .7) root(g, M, R, pts[i][0], pts[i][1], len * (.25 + R() * .3), a + (R() < .5 ? -1 : 1) * (.5 + R() * .7), w * .55, depth - 1, col, warmAt);
}

// ------------------------------------------------------------------ the cut face (soil cross-section)
export function paintCut(g, w, h, M, x0, x1) {
  const R = rng(611);
  // soil bands
  const bands = [
    [yTop, yFroz, ['#3d3638', '#2e2626']],
    [yFroz, yMid, ['#33251c', '#291c14']],
    [yMid, yDeep, ['#261a12', '#1c120c']],
    [yDeep, () => -6, ['#170f0a', '#0b0705']],
  ];
  for (const [fa, fb, [c0, c1]] of bands) {
    band(g, M, x0, x1, fa, fb);
    const ya = M.Y(fa(0)), yb = Math.min(h, M.Y(fb(0)));
    const gr = g.createLinearGradient(0, ya, 0, yb); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fill();
  }
  // mottling: soft lighter / darker blobs (gradient fills, not flat)
  for (let i = 0; i < 260; i++) {
    const x = lerp(x0, x1, R()), y = lerp(-3.4, SURF - .3, R()), r = M.S(.15 + R() * .5);
    const light = R() < .45, a = .05 + R() * .07;
    const gr = g.createRadialGradient(M.X(x), M.Y(y), 0, M.X(x), M.Y(y), r);
    gr.addColorStop(0, light ? `rgba(120,90,66,${a})` : `rgba(0,0,0,${a * 1.4})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(M.X(x), M.Y(y), r * 1.6, r * .7, 0, 0, 7); g.fill();
  }
  // strata lines (a light line over a dark line)
  for (const [f, k] of [[yFroz, .9], [yMid, .7], [yDeep, .5]]) {
    line(g, M, x0, x1, f, .012); g.strokeStyle = `rgba(140,110,80,${.16 * k})`; g.lineWidth = M.S(.018); g.stroke();
    line(g, M, x0, x1, f, -.01); g.strokeStyle = `rgba(0,0,0,${.35 * k})`; g.lineWidth = M.S(.022); g.stroke();
  }
  // grains
  for (let i = 0; i < 9000; i++) {
    const x = lerp(x0, x1, R()), y = lerp(-3.4, SURF - .28, R());
    const l = R() < .5; g.fillStyle = l ? `rgba(150,120,95,${.08 + R() * .16})` : `rgba(0,0,0,${.12 + R() * .2})`;
    g.fillRect(M.X(x), M.Y(y), 1 + R() * 2.2, 1 + R() * 2.2);
  }
  // the dug column over the bulb: looser, a touch lighter soil (leads the eye from the tag down to the bulb)
  g.save();
  g.beginPath();
  for (let i = 0; i <= 20; i++) { const k = i / 20, y = lerp(SURF - .25, BULB.y + .45, k); g.lineTo(M.X(BULB.x - .42 - .12 * k + .05 * Math.sin(k * 17)), M.Y(y)); }
  for (let i = 20; i >= 0; i--) { const k = i / 20, y = lerp(SURF - .25, BULB.y + .45, k); g.lineTo(M.X(BULB.x + .45 + .14 * k + .05 * Math.sin(k * 13 + 1)), M.Y(y)); }
  g.closePath();
  const dg = g.createLinearGradient(0, M.Y(SURF), 0, M.Y(BULB.y)); dg.addColorStop(0, 'rgba(110,84,62,.03)'); dg.addColorStop(1, 'rgba(120,88,58,.10)');
  g.fillStyle = dg; g.fill(); g.clip();
  for (let i = 0; i < 40; i++) { const x = BULB.x + (R() - .5) * 1.0, y = lerp(BULB.y + .4, SURF - .3, R()), r = M.S(.012 + R() * .025);
    g.fillStyle = R() < .5 ? 'rgba(95,70,50,.28)' : 'rgba(20,12,8,.3)'; g.beginPath(); g.ellipse(M.X(x), M.Y(y), r * 1.4, r, R() * 3, 0, 7); g.fill(); }
  g.restore();
  // frozen layer: ice needles and lenses
  for (let i = 0; i < 520; i++) {
    const x = lerp(x0, x1, R()), yt = ySnow(x), yb = yFroz(x), k = Math.pow(R(), 1.6), y = lerp(yt, yb, k);
    const l = M.S(.015 + R() * .05) * (1 - k * .6), a = R() * Math.PI;
    g.strokeStyle = `rgba(210,225,250,${(.18 + R() * .4) * (1 - k * .7)})`; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(M.X(x) - Math.cos(a) * l, M.Y(y) - Math.sin(a) * l); g.lineTo(M.X(x) + Math.cos(a) * l, M.Y(y) + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 14; i++) { const x = lerp(x0, x1, R()), y = lerp(ySnow(x) - .08, yFroz(x) + .08, R()), L = M.S(.25 + R() * .5);
    const gr = g.createLinearGradient(M.X(x) - L, 0, M.X(x) + L, 0); gr.addColorStop(0, 'rgba(190,210,240,0)'); gr.addColorStop(.5, 'rgba(190,210,240,.28)'); gr.addColorStop(1, 'rgba(190,210,240,0)');
    g.strokeStyle = gr; g.lineWidth = M.S(.012); g.beginPath(); g.moveTo(M.X(x) - L, M.Y(y)); g.quadraticCurveTo(M.X(x), M.Y(y) - M.S(.03), M.X(x) + L, M.Y(y) + M.S(.01)); g.stroke(); }
  // buried fence post and the marker stake (the cross-section shows what is under the snow)
  const post = (x, wv, yb, c) => { const X0 = M.X(x - wv / 2), X1 = M.X(x + wv / 2), Y0 = M.Y(SURF - .05), Y1 = M.Y(yb);
    const gr = g.createLinearGradient(X0, 0, X1, 0); gr.addColorStop(0, mix(c, '#000000', .55)); gr.addColorStop(.6, c); gr.addColorStop(1, mix(c, '#000000', .35));
    g.fillStyle = gr; g.beginPath(); g.moveTo(X0, Y0); g.lineTo(X0 + M.S(.01), Y1 - M.S(.04)); g.quadraticCurveTo((X0 + X1) / 2, Y1 + M.S(.06), X1 - M.S(.01), Y1 - M.S(.04)); g.lineTo(X1, Y0); g.closePath(); g.fill();
    g.strokeStyle = OUTL; g.lineWidth = M.S(.025); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = M.S(.01); for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(X0 + (X1 - X0) * i / 4, Y0); g.lineTo(X0 + (X1 - X0) * i / 4 + M.S(.01), Y1); g.stroke(); } };
  post(-3.1, .24, .42, '#3e3026');
  post(.55, .07, 1.0, '#7a5c3c');
  // roots: grass roots hanging from the snow line, an old tree root crossing from the left, hair roots under the bulb
  for (let i = 0; i < 26; i++) { const x = lerp(x0 + .3, x1 - .3, R()); if (Math.abs(x - BULB.x) < .55) continue;
    root(g, M, R, x, ySnow(x) - .05, .3 + R() * .8, -Math.PI / 2 + (R() - .5) * .6, .012 + R() * .01, 2, '#8c7356', true); }
  root(g, M, R, -5.4, -1.05, 3.0, .18, .07, 3, '#6e5238', true);
  root(g, M, R, 5.6, -2.2, 2.4, Math.PI - .12, .06, 3, '#5e4632', true);
  root(g, M, R, 2.9, yTop(2.9) - .3, .7, -Math.PI / 2 - .2, .02, 2, '#8c7356', true);   // under the dead stalk
  for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * .2 + (R() - .5) * .1;
    root(g, M, R, BULB.x + (i - 5) * .045, -1.5, .45 + R() * .55, a, .011, 1, '#d9c7a0', true); }
  // pebbles: more and bigger with depth, never on the bulb
  for (let i = 0; i < 95; i++) {
    const x = lerp(x0 + .1, x1 - .1, R()), y = lerp(-3.3, ySnow(x) - .12, Math.pow(R(), .8));
    const d = Math.hypot(x - BODY.x, (y - BODY.y) * .85); if (d < 1.0) continue;
    if (Math.abs(x - .55) < .1 && y > 1) continue;
    const deep = clamp01((.8 - y) / 3.5), r = (.025 + R() * .06) * (1 + deep * 1.6) * (R() < .08 ? 2 : 1);
    const base = ['#4c453f', '#423a33', '#56483a', '#3a373a', '#4e4236', '#5a4a3a'][Math.floor(R() * 6)];
    pebble(g, M, R, x, y, r, { base: mix(base, '#1a120c', deep * .45), warm: clamp01(1 - d / 2.3) });
  }
  // a buried clay shard (density: a set prop), cold and dim
  { const X = M.X(-2.0), Y = M.Y(-2.45), S = M.S(1); g.save(); g.translate(X, Y); g.rotate(.35);
    g.beginPath(); g.moveTo(-.32 * S, -.02 * S); g.quadraticCurveTo(0, -.16 * S, .3 * S, -.05 * S); g.lineTo(.24 * S, .07 * S); g.quadraticCurveTo(0, -.02 * S, -.28 * S, .1 * S); g.closePath();
    const gr = g.createLinearGradient(0, -.16 * S, 0, .1 * S); gr.addColorStop(0, '#7a4a30'); gr.addColorStop(1, '#3e2216'); g.fillStyle = gr; g.fill(); g.lineWidth = .025 * S; g.strokeStyle = OUTL; g.stroke(); g.restore(); }
  // snow: cut face of the snow layer
  band(g, M, x0, x1, yTop, ySnow);
  const sg = g.createLinearGradient(0, M.Y(SURF + .1), 0, M.Y(SURF - .35)); sg.addColorStop(0, '#dfe7f6'); sg.addColorStop(.35, '#b4c2df'); sg.addColorStop(1, '#7486ad');
  g.fillStyle = sg; g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 3; i++) { line(g, M, x0, x1, x => yTop(x) - .08 - i * .07 - .01 * Math.sin(x * 3 + i)); g.strokeStyle = 'rgba(70,90,140,.18)'; g.lineWidth = M.S(.01); g.stroke(); }
  for (let i = 0; i < 260; i++) { const x = lerp(x0, x1, R()), y = lerp(ySnow(x), yTop(x), R()); g.fillStyle = `rgba(255,255,255,${.3 + R() * .6})`; g.fillRect(M.X(x), M.Y(y), 1.5 + R() * 1.5, 1.5 + R() * 1.5); }
  // soft blue shade at the bottom of the snow, against the frozen soil
  line(g, M, x0, x1, ySnow, .03); g.strokeStyle = 'rgba(40,52,90,.45)'; g.lineWidth = M.S(.06); g.stroke();
  g.restore();
  // moonlit lip + dark outline along the top
  line(g, M, x0, x1, yTop, -.025); g.strokeStyle = 'rgba(245,250,255,.85)'; g.lineWidth = M.S(.03); g.stroke();
  line(g, M, x0, x1, yTop); g.strokeStyle = '#18203a'; g.lineWidth = M.S(.018); g.stroke();
  // warm light from the bulb (painted into the soil: the earth around it is lit amber)
  g.save(); g.globalCompositeOperation = 'lighter';
  const wl = g.createRadialGradient(M.X(BODY.x), M.Y(BODY.y), 0, M.X(BODY.x), M.Y(BODY.y), M.S(2.6));
  wl.addColorStop(0, 'rgba(255,150,60,.24)'); wl.addColorStop(.35, 'rgba(220,110,40,.10)'); wl.addColorStop(1, 'rgba(200,90,30,0)');
  g.fillStyle = wl; g.fillRect(0, 0, w, h); g.restore();
  // painted fall-off: deeper and further from the bulb = darker
  const fo = g.createRadialGradient(M.X(BODY.x), M.Y(BODY.y + .3), M.S(1.6), M.X(BODY.x), M.Y(BODY.y + .3), M.S(6.5));
  fo.addColorStop(0, 'rgba(5,3,2,0)'); fo.addColorStop(1, 'rgba(5,3,2,.55)');
  g.save(); band(g, M, x0, x1, ySnow, () => -6); g.clip(); g.fillStyle = fo; g.fillRect(0, 0, w, h); g.restore();
}

// ------------------------------------------------------------------ far backdrop: night sky, moon, horizon with a tavern and a mill
export function paintSky(g, w, h, M) {
  const R = rng(77);
  const gr = g.createLinearGradient(0, M.Y(14), 0, M.Y(-1));
  gr.addColorStop(0, '#05070f'); gr.addColorStop(.55, '#0e1528'); gr.addColorStop(.8, '#1d2944'); gr.addColorStop(.9, '#2a3756'); gr.addColorStop(1, '#2c3a5a');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { const x = R() * w, y = R() * M.Y(2.5), a = .25 + R() * .7, r = R() < .06 ? 2.4 : .9 + R() * .9;
    g.fillStyle = `rgba(235,240,255,${a * (1 - y / M.Y(2.5) * .6)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  // moon + halo (cold, small: the bulb stays the one warm light)
  const mx = M.X(10.4), my = M.Y(7.2), mr = M.S(.5);
  const hg = g.createRadialGradient(mx, my, 0, mx, my, mr * 9); hg.addColorStop(0, 'rgba(170,195,255,.22)'); hg.addColorStop(.3, 'rgba(120,150,220,.07)'); hg.addColorStop(1, 'rgba(80,100,180,0)');
  g.fillStyle = hg; g.fillRect(0, 0, w, h);
  const mg = g.createRadialGradient(mx - mr * .3, my - mr * .3, 0, mx, my, mr); mg.addColorStop(0, '#f6f8ff'); mg.addColorStop(1, '#c9d4ee');
  g.fillStyle = mg; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
  g.fillStyle = 'rgba(150,165,200,.35)'; for (const [dx, dy, r] of [[-.3, .1, .14], [.2, -.25, .1], [.15, .3, .08]]) { g.beginPath(); g.arc(mx + dx * mr, my + dy * mr, r * mr, 0, 7); g.fill(); }
  // far snow field
  const fg = g.createLinearGradient(0, M.Y(2.2), 0, M.Y(-1)); fg.addColorStop(0, '#46557a'); fg.addColorStop(1, '#2b3654');
  g.fillStyle = fg; g.beginPath(); g.moveTo(0, M.Y(2.1)); for (let x = -22; x <= 22; x += .5) g.lineTo(M.X(x), M.Y(2.05 + .12 * Math.sin(x * .4) + .06 * Math.sin(x * 1.3))); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  const sil = '#0c1020';
  // bare tree line
  for (let i = 0; i < 26; i++) { const x = -21 + i * 1.65 + R() * .8; if (x > -8.5 && x < -3.5) continue; const th = .8 + R() * 1.6; tree(g, M, R, x, 2.05, th, sil); }
  // tavern + houses with stepped gables (warm little windows), and a windmill
  const house = (x, wv, hv, steps) => { g.fillStyle = sil; g.beginPath(); g.moveTo(M.X(x - wv / 2), M.Y(2.0)); g.lineTo(M.X(x - wv / 2), M.Y(2 + hv));
    for (let s = 0; s < steps; s++) { const k0 = s / steps, k1 = (s + 1) / steps, xl = lerp(x - wv / 2, x, k1); g.lineTo(M.X(lerp(x - wv / 2, x, k0) + .0), M.Y(2 + hv + (k1) * hv * .7)); g.lineTo(M.X(xl), M.Y(2 + hv + k1 * hv * .7)); }
    for (let s = steps - 1; s >= 0; s--) { const k1 = (s + 1) / steps, k0 = s / steps, xr = lerp(x + wv / 2, x, k1); g.lineTo(M.X(xr), M.Y(2 + hv + k1 * hv * .7)); g.lineTo(M.X(lerp(x + wv / 2, x, k0)), M.Y(2 + hv + k1 * hv * .7)); }
    g.lineTo(M.X(x + wv / 2), M.Y(2 + hv)); g.lineTo(M.X(x + wv / 2), M.Y(2.0)); g.closePath(); g.fill(); };
  house(-7.4, 1.5, 1.1, 3); house(-5.7, 1.2, .9, 3); house(-4.4, 1.0, .75, 2);
  g.fillStyle = sil; g.fillRect(M.X(-8.4), M.Y(2.4), M.S(3.2), M.S(.4));
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [x, y] of [[-7.7, 2.45], [-7.1, 2.45], [-5.8, 2.35], [-4.4, 2.3]]) {
    const wg = g.createRadialGradient(M.X(x), M.Y(y), 0, M.X(x), M.Y(y), M.S(.45)); wg.addColorStop(0, 'rgba(255,190,100,.35)'); wg.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = wg; g.fillRect(M.X(x - .5), M.Y(y + .5), M.S(1), M.S(1));
    g.fillStyle = '#ffcf7a'; g.fillRect(M.X(x - .08), M.Y(y + .1), M.S(.16), M.S(.2)); }
  g.restore();
  // windmill
  const wx = 6.2, wy = 2.0; g.fillStyle = sil; g.beginPath(); g.moveTo(M.X(wx - .45), M.Y(wy)); g.lineTo(M.X(wx - .25), M.Y(wy + 1.5)); g.lineTo(M.X(wx + .25), M.Y(wy + 1.5)); g.lineTo(M.X(wx + .45), M.Y(wy)); g.fill();
  g.beginPath(); g.arc(M.X(wx), M.Y(wy + 1.55), M.S(.3), Math.PI, 0); g.fill();
  g.strokeStyle = sil; g.lineWidth = M.S(.07); for (let k = 0; k < 4; k++) { const a = .5 + k * Math.PI / 2; g.beginPath(); g.moveTo(M.X(wx), M.Y(wy + 1.55)); g.lineTo(M.X(wx + Math.cos(a) * 1.3), M.Y(wy + 1.55 + Math.sin(a) * 1.3)); g.stroke();
    g.save(); g.translate(M.X(wx + Math.cos(a) * .85), M.Y(wy + 1.55 + Math.sin(a) * .85)); g.rotate(-a); g.fillStyle = 'rgba(12,16,32,.85)'; g.fillRect(-M.S(.45), 0, M.S(.9), M.S(.18)); g.restore(); }
}
function tree(g, M, R, x, y, ht, col) {
  g.strokeStyle = col; g.lineCap = 'round';
  const br = (x0, y0, len, a, wv, d) => { const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; g.lineWidth = M.S(wv); g.beginPath(); g.moveTo(M.X(x0), M.Y(y0)); g.lineTo(M.X(x1), M.Y(y1)); g.stroke();
    if (d > 0) { br(x1, y1, len * .7, a + .35 + R() * .3, wv * .62, d - 1); br(x1, y1, len * .7, a - .35 - R() * .3, wv * .62, d - 1); } };
  br(x, y, ht * .45, Math.PI / 2 + (R() - .5) * .1, .09, 4);
}

// ------------------------------------------------------------------ snow field behind the cut (lies flat; canvas top = far)
export function paintField(g, w, h, D, Wd) {      // D = depth (world), Wd = width
  const R = rng(91);
  const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#b9c6e2'); gr.addColorStop(.35, '#7f8fb5'); gr.addColorStop(1, '#3a4769');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // garden beds under snow: soft ridges across, light top / blue shade
  for (let i = 0; i < 9; i++) { const y = h * (1 - (i + .6) / 9.5), th = h * .03 * (1 - i / 12);
    const rg = g.createLinearGradient(0, y - th, 0, y + th); rg.addColorStop(0, 'rgba(235,242,255,.0)'); rg.addColorStop(.45, `rgba(235,242,255,${.35 - i * .03})`); rg.addColorStop(.6, `rgba(50,62,100,${.3 - i * .025})`); rg.addColorStop(1, 'rgba(50,62,100,0)');
    g.fillStyle = rg; g.fillRect(0, y - th, w, th * 2); }
  // sparkle + dry stalks poking through
  for (let i = 0; i < 600; i++) { const y = R() * h, x = R() * w; g.fillStyle = `rgba(255,255,255,${(.2 + R() * .6) * (y / h)})`; g.fillRect(x, y, 1.5, 1.5); }
  g.strokeStyle = 'rgba(40,32,26,.7)'; g.lineWidth = 2;
  for (let i = 0; i < 70; i++) { const y = R() * h, x = R() * w, l = 4 + 10 * (y / h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 4, y - l); g.stroke(); }
}

// ------------------------------------------------------------------ fence: two posts + rails, snow caps (card spans x [-6.2, -2.6], y [1.70, 3.6])
export function paintFence(g, w, h, M) {
  const R = rng(5);
  const wood = (X0, Y0, X1, Y1, vert) => {
    const gr = vert ? g.createLinearGradient(X0, 0, X1, 0) : g.createLinearGradient(0, Y0, 0, Y1);
    gr.addColorStop(0, '#2a2018'); gr.addColorStop(.55, '#4d3d30'); gr.addColorStop(1, '#6e6070');   // right / top side catches the moon
    g.fillStyle = gr; g.fill(); g.strokeStyle = OUTL; g.lineWidth = M.S(.028); g.stroke();
    g.save(); g.clip(); g.strokeStyle = 'rgba(10,6,4,.35)'; g.lineWidth = M.S(.008);
    for (let i = 0; i < 6; i++) { g.beginPath(); if (vert) { const x = lerp(X0, X1, (i + .5) / 6); g.moveTo(x, Y0); g.bezierCurveTo(x + 4, lerp(Y0, Y1, .3), x - 4, lerp(Y0, Y1, .7), x + 2, Y1); } else { const y = lerp(Y0, Y1, (i + .5) / 6); g.moveTo(X0, y); g.bezierCurveTo(lerp(X0, X1, .3), y + 3, lerp(X0, X1, .6), y - 3, X1, y + 1); } g.stroke(); }
    g.restore(); };
  const snowCap = (x0, x1, y, th) => { g.beginPath(); g.moveTo(M.X(x0 - .03), M.Y(y));
    for (let i = 0; i <= 8; i++) { const x = lerp(x0 - .03, x1 + .03, i / 8); g.lineTo(M.X(x), M.Y(y + th * (.55 + .45 * Math.sin(i / 8 * Math.PI)) + .015 * Math.sin(i * 2.3))); }
    g.lineTo(M.X(x1 + .04), M.Y(y - .03)); g.quadraticCurveTo(M.X((x0 + x1) / 2), M.Y(y - .06), M.X(x0 - .04), M.Y(y - .03)); g.closePath();
    const sg = g.createLinearGradient(0, M.Y(y + th), 0, M.Y(y - .05)); sg.addColorStop(0, '#f2f6ff'); sg.addColorStop(1, '#8496c0'); g.fillStyle = sg; g.fill();
    g.strokeStyle = '#18203a'; g.lineWidth = M.S(.016); g.stroke(); };
  // rails (go off the left edge)
  for (const ry of [2.06, 2.38]) { g.beginPath(); g.rect(M.X(-6.3), M.Y(ry + .07), M.X(-3.05) - M.X(-6.3), M.S(.14)); wood(M.X(-6.3), M.Y(ry + .07), M.X(-3.05), M.Y(ry - .07), false); snowCap(-6.3, -3.1, ry + .07, .07); }
  // posts
  for (const [px, top, wv] of [[-5.5, 2.52, .2], [-3.1, 2.6, .24]]) {
    g.beginPath(); g.moveTo(M.X(px - wv / 2), M.Y(1.68)); g.lineTo(M.X(px - wv / 2), M.Y(top - .05)); g.lineTo(M.X(px), M.Y(top + .06)); g.lineTo(M.X(px + wv / 2), M.Y(top - .05)); g.lineTo(M.X(px + wv / 2), M.Y(1.68)); g.closePath();
    wood(M.X(px - wv / 2), M.Y(top), M.X(px + wv / 2), M.Y(1.7), true);
    snowCap(px - wv / 2, px + wv / 2, top - .02, .1);
    // nail
    g.fillStyle = '#7a4a2a'; g.beginPath(); g.arc(M.X(px + .03), M.Y(2.38), M.S(.018), 0, 7); g.fill();
  }
  // snow drift around the post base
  g.beginPath(); g.moveTo(M.X(-3.75), M.Y(1.69)); g.quadraticCurveTo(M.X(-3.35), M.Y(1.92), M.X(-3.1), M.Y(1.9)); g.quadraticCurveTo(M.X(-2.8), M.Y(1.88), M.X(-2.6), M.Y(1.69)); g.closePath();
  const dg = g.createLinearGradient(0, M.Y(1.92), 0, M.Y(1.69)); dg.addColorStop(0, '#e9eff9'); dg.addColorStop(1, '#9fb0d3'); g.fillStyle = dg; g.fill();
  // icicles under the upper rail
  g.fillStyle = 'rgba(220,235,255,.8)'; for (let i = 0; i < 9; i++) { const x = -6 + i * .33 + R() * .1, l = .05 + R() * .12; g.beginPath(); g.moveTo(M.X(x - .015), M.Y(2.31)); g.lineTo(M.X(x), M.Y(2.31 - l * .8)); g.lineTo(M.X(x + .015), M.Y(2.31)); g.fill(); }
}

// ------------------------------------------------------------------ dead stalk: card with its pivot at the bottom centre (local x 0 = stem base)
export function paintStalk(g, w, h, M) {
  const stem = (pts, lw, col) => { g.beginPath(); g.moveTo(M.X(pts[0][0]), M.Y(pts[0][1])); g.bezierCurveTo(M.X(pts[1][0]), M.Y(pts[1][1]), M.X(pts[2][0]), M.Y(pts[2][1]), M.X(pts[3][0]), M.Y(pts[3][1]));
    g.lineCap = 'round'; g.strokeStyle = OUTL; g.lineWidth = M.S(lw * 2.1); g.stroke(); g.strokeStyle = col; g.lineWidth = M.S(lw); g.stroke(); };
  // dry grass blades
  for (const [dx, hh, bend] of [[-.18, .38, -.12], [.14, .3, .15], [.26, .42, .2], [-.3, .26, -.2]]) stem([[dx, 0], [dx, hh * .5], [dx + bend * .5, hh * .9], [dx + bend, hh]], .014, '#8a7550');
  // main stem leaning, nodding seed pod
  const top = [.17, .74];
  stem([[0, 0], [.02, .35], [.09, .62], top], .03, '#9b8458');
  // a dry curled leaf
  g.beginPath(); g.moveTo(M.X(.01), M.Y(.28)); g.quadraticCurveTo(M.X(-.33), M.Y(.46), M.X(-.4), M.Y(.22)); g.quadraticCurveTo(M.X(-.28), M.Y(.34), M.X(.02), M.Y(.35)); g.closePath();
  g.fillStyle = '#6e5a3a'; g.fill(); g.strokeStyle = OUTL; g.lineWidth = M.S(.016); g.stroke();
  // split seed capsule (three valves), frosted
  const cx = M.X(top[0] + .02), cy = M.Y(top[1] + .16), S = M.S(1);
  g.save(); g.translate(cx, cy); g.rotate(.25);
  for (const [a, c] of [[-.45, '#7a6440'], [.45, '#8d7650'], [0, '#a48c5e']]) { g.save(); g.rotate(a);
    g.beginPath(); g.moveTo(0, .16 * S); g.bezierCurveTo(-.11 * S, .06 * S, -.09 * S, -.14 * S, 0, -.2 * S); g.bezierCurveTo(.09 * S, -.14 * S, .11 * S, .06 * S, 0, .16 * S);
    g.fillStyle = c; g.fill(); g.strokeStyle = OUTL; g.lineWidth = .016 * S; g.stroke(); g.restore(); }
  g.fillStyle = 'rgba(235,242,255,.8)'; for (const [x, y] of [[-.05, -.15], [.03, -.18], [.07, -.1], [-.08, -.05]]) { g.beginPath(); g.arc(x * S, y * S, .012 * S, 0, 7); g.fill(); }
  g.restore();
}

// ------------------------------------------------------------------ marker stake (card: x [-.15, .15], y [1.68, 2.72] world)
export function paintStake(g, w, h, M, x = 0, top = 2.62) {
  g.beginPath(); g.moveTo(M.X(x - .035), M.Y(1.66)); g.lineTo(M.X(x - .035), M.Y(top - .02)); g.lineTo(M.X(x + .035), M.Y(top + .03)); g.lineTo(M.X(x + .035), M.Y(1.66)); g.closePath();
  const gr = g.createLinearGradient(M.X(x - .035), 0, M.X(x + .035), 0); gr.addColorStop(0, '#5a4028'); gr.addColorStop(.6, '#9a7a52'); gr.addColorStop(1, '#b8a8a8');
  g.fillStyle = gr; g.fill(); g.strokeStyle = OUTL; g.lineWidth = M.S(.018); g.stroke();
  // string knot
  g.fillStyle = '#e8dcc0'; g.beginPath(); g.ellipse(M.X(x), M.Y(top - .1), M.S(.045), M.S(.022), 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,40,20,.6)'; g.lineWidth = 1.5; g.stroke();
  // snow mound at the base
  g.beginPath(); g.moveTo(M.X(x - .14), M.Y(1.67)); g.quadraticCurveTo(M.X(x), M.Y(1.8), M.X(x + .14), M.Y(1.67)); g.closePath(); g.fillStyle = '#c9d5ec'; g.fill();
}

// the kraft tag on its string. Card local: pivot (knot) at canvas (ax, ay)
export function paintTag(g, w, h, p, text) {
  const ax = .08 * p, ay = .06 * p;
  hangTag(g, text, ax + .95 * p, ay + .5 * p, { w: 1.66 * p, h: .56 * p, rot: -.06, ax, ay, size: .225 * p });
}
// a blank little tag far away (other sold bulbs)
export function paintFarStake(g, w, h, p) {
  const x = w * .3;
  g.fillStyle = '#4a3828'; g.fillRect(x - .03 * p, .1 * p, .06 * p, h - .1 * p); g.strokeStyle = OUTL; g.lineWidth = .012 * p; g.strokeRect(x - .03 * p, .1 * p, .06 * p, h - .1 * p);
  hangTag(g, '', x + .3 * p, .38 * p, { w: .5 * p, h: .22 * p, rot: .1, ax: x, ay: .16 * p, col: '#8a6c48' });
}

// a soft snowflake sprite
export function paintFlake(g, w, h) {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(245,248,255,1)'); gr.addColorStop(.45, 'rgba(235,242,255,.9)'); gr.addColorStop(1, 'rgba(220,230,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}

// foreground clods (dark, out of focus; a warm rim on the side that faces the bulb)
export function paintClods(g, w, h, side) {
  const R = rng(side > 0 ? 31 : 17);
  for (let i = 0; i < 7; i++) {
    const x = (side > 0 ? .25 + R() * .75 : R() * .75) * w, y = (.35 + R() * .7) * h, r = (.12 + R() * .18) * w;
    g.beginPath(); for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI * 2, rr = r * (.8 + .3 * Math.sin(k * 2.1 + i)); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .75); } g.closePath();
    const gr = g.createRadialGradient(x - side * r * .4, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, '#3a2a20'); gr.addColorStop(1, '#0d0805'); g.fillStyle = gr; g.fill();
    g.save(); g.clip(); g.strokeStyle = 'rgba(255,170,90,.35)'; g.lineWidth = r * .12; g.beginPath(); g.arc(x, y, r * .95, side > 0 ? Math.PI * .95 : -Math.PI * .4, side > 0 ? Math.PI * 1.4 : -Math.PI * .05); g.stroke(); g.restore();
  }
}
export { bulbPaint };
