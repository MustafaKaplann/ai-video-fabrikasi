// o05_kapi (74.75-76.40) : Haarlem, a winter afternoon (cool, soft, a pale sun low behind thin clouds). The buyer (CAST.alici)
// stands in an open garden gate and leans over a small frozen tulip bed: name stakes, bare frozen soil, nothing to see.
// His breath shows as a little puff; light snow. Voice D06a "Alıcı soğanı göremiyor." (75.01-76.37).
// 2.5D: painted cards + painted boxes (_meyhane_set.box) in front of a sky dome. The camera is the film's slow creep
// (about 1 %/s push and a tiny slide: Paper's "still" camera).
import * as THREE from 'three';
import { card, quad, lerp, clamp01, smoother, ramp, rng, mix } from '/engine/src/layer.js';
import { setCam, FONTS } from '/engine/src/kit.js';
import { kuklaCard, CAST, blink, OUT } from '/engine/src/kukla.js';
import { skyDome, skyCloud, makeSnow, puffPaint, skylinePaint, millSails } from './_sokak_set.js';
import { treePaint } from './_kanal_ev.js';
import { box } from './_meyhane_set.js';

let S = null;
const HAZE = '#b4bccb';
function lg(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, c]) => gr.addColorStop(k, c)); return gr; }
function inkPath(g, w) { g.lineWidth = w; g.strokeStyle = OUT; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }

// ---------------------------------------------------------------- painters
// the houses across the lane, softened by the winter air: step and bell gables, snow on every ledge, closed shutters
function laneHouses(g, w, h) {
  const R = rng(31), u = h / 13;          // 13 m tall card
  const Y = m => h - m * u;
  const houses = [[0, 4.6, 8.2, 11.6, '#7a5048', 'step'], [4.6, 4.2, 8.8, 12.2, '#6a5a58', 'bell'], [8.8, 5.0, 7.6, 10.8, '#80544a', 'step'], [13.8, 4.4, 9.0, 12.0, '#5e5a62', 'neck'], [18.2, 5.0, 8.0, 11.4, '#7a4c44', 'step'], [23.2, 4.6, 8.6, 12.4, '#6a5250', 'bell']];
  for (const [x0, W, He, Ht, brick, gab] of houses) {
    const X = m => (x0 + m) * u, col = mix(brick, HAZE, .38);
    const sil = () => {
      g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(0), Y(He));
      if (gab === 'step') { const n = 4, tw = 1.1, rise = (Ht - He) / n, run = (W - tw) / 2 / n; for (let i = 1; i <= n; i++) { g.lineTo(X(run * (i - 1)), Y(He + rise * i)); g.lineTo(X(run * i), Y(He + rise * i)); } for (let i = n; i >= 1; i--) { g.lineTo(X(W - run * i), Y(He + rise * i)); g.lineTo(X(W - run * (i - 1)), Y(He + rise * i)); } }
      else if (gab === 'bell') { const ins = (W - 1.8) / 2; g.bezierCurveTo(X(ins * .9), Y(He + .1), X(ins * .1), Y(He + 1.2), X(ins), Y(He + 1.4)); g.lineTo(X(ins), Y(Ht - .8)); g.quadraticCurveTo(X(W / 2), Y(Ht + .3), X(W - ins), Y(Ht - .8)); g.lineTo(X(W - ins), Y(He + 1.4)); g.bezierCurveTo(X(W - ins * .1), Y(He + 1.2), X(W - ins * .9), Y(He + .1), X(W), Y(He)); }
      else { const ins = (W - 1.8) / 2; g.lineTo(X(ins * .4), Y(He + .6)); g.lineTo(X(ins), Y(He + 1.0)); g.lineTo(X(ins), Y(Ht - .5)); g.lineTo(X(W / 2), Y(Ht)); g.lineTo(X(W - ins), Y(Ht - .5)); g.lineTo(X(W - ins), Y(He + 1.0)); g.lineTo(X(W - ins * .4), Y(He + .6)); }
      g.lineTo(X(W), Y(He)); g.lineTo(X(W), Y(0)); g.closePath();
    };
    sil(); g.fillStyle = lg(g, 0, Y(Ht), 0, Y(0), [[0, mix(col, '#dfe4ec', .25)], [1, mix(col, '#4a4a5a', .12)]]); g.fill();
    g.save(); sil(); g.clip();
    g.strokeStyle = 'rgba(40,30,40,.08)'; g.lineWidth = u * .02; for (let y = .2; y < Ht; y += .2) { g.beginPath(); g.moveTo(X(0), Y(y)); g.lineTo(X(W), Y(y)); g.stroke(); }
    // soft warm light from the low sun on the right side of each facade
    g.fillStyle = lg(g, X(0), 0, X(W), 0, [[0, 'rgba(255,240,215,0)'], [1, 'rgba(255,240,215,.16)']]); g.fillRect(X(0), 0, W * u, h);
    // windows: cream frames, grey-blue glass catching the sky, green shutters closed on some
    const fl = [[.7, 3.2], [3.6, 6.0], [6.2, He - .4]];
    for (const [a, b] of fl) for (const cx of [W * .27, W * .73]) {
      const ww = .9, wh = (b - a) * .62, wy = a + (b - a) * .2;
      g.fillStyle = mix('#e8e2d2', HAZE, .25); g.fillRect(X(cx - ww / 2 - .07), Y(wy + wh + .07), (ww + .14) * u, (wh + .14) * u);
      g.fillStyle = lg(g, 0, Y(wy + wh), 0, Y(wy), [[0, '#9eaabf'], [1, '#56627a']]); g.fillRect(X(cx - ww / 2), Y(wy + wh), ww * u, wh * u);
      g.fillStyle = mix('#e8e2d2', HAZE, .25); g.fillRect(X(cx - .03), Y(wy + wh), .06 * u, wh * u); g.fillRect(X(cx - ww / 2), Y(wy + wh * .64), ww * u, .06 * u);
      if (R() < .45) { g.fillStyle = mix('#3e5a4a', HAZE, .35); g.fillRect(X(cx - ww / 2), Y(wy + wh * .62), ww * u, wh * .62 * u); g.strokeStyle = 'rgba(30,30,30,.35)'; g.lineWidth = u * .025; g.beginPath(); g.moveTo(X(cx), Y(wy + wh * .62)); g.lineTo(X(cx), Y(wy)); g.stroke(); }
      g.fillStyle = '#eef2f8'; g.fillRect(X(cx - ww / 2 - .1), Y(wy + .04), (ww + .2) * u, .08 * u);   // snow on the sill
    }
    // door + stoop
    g.fillStyle = mix('#3a2a22', HAZE, .3); g.fillRect(X(W * .5 - .5), Y(2.6), u, 2.1 * u);
    g.fillStyle = '#e8eef6'; g.fillRect(X(W * .5 - .7), Y(.5), 1.4 * u, .12 * u);
    g.restore();
    // snow caps along the gable outline (a light stroke on the upward-facing edges) + the eave
    g.strokeStyle = '#f2f5fa'; g.lineWidth = u * .14; g.lineCap = 'round';
    if (gab === 'step') { const n = 4, tw = 1.1, rise = (Ht - He) / n, run = (W - tw) / 2 / n; for (let i = 1; i <= n; i++) for (const sd of [0, 1]) { const xa = sd ? W - run * i : run * (i - 1), xb = sd ? W - run * (i - 1) : run * i; g.beginPath(); g.moveTo(X(xa), Y(He + rise * i)); g.lineTo(X(xb), Y(He + rise * i)); g.stroke(); } g.beginPath(); g.moveTo(X(run * 4), Y(Ht)); g.lineTo(X(W - run * 4), Y(Ht)); g.stroke(); }
    else { g.beginPath(); g.moveTo(X(W / 2 - .7), Y(Ht - .2)); g.lineTo(X(W / 2 + .7), Y(Ht - .2)); g.stroke(); }
    g.lineWidth = u * .08; g.beginPath(); g.moveTo(X(0), Y(He)); g.lineTo(X(W), Y(He)); g.stroke();
    sil(); g.strokeStyle = mix(OUT, HAZE, .45); g.lineWidth = u * .05; g.stroke();
  }
  // the lane in front: snow with a trodden track
  g.fillStyle = lg(g, 0, Y(.5), 0, h, [[0, '#cfd6e2'], [1, '#b8c2d2']]); g.fillRect(0, Y(.5), w, .5 * u);
}
// low brick garden wall face (front), snow on the coping is a separate strip
function brickWall(g, w, h, { seed = 4 } = {}) {
  const R = rng(seed);
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#8c5446'], [1, '#6a3c34']]); g.fillRect(0, 0, w, h);
  const bh = h / 9, bw = bh * 2.3;
  for (let r = 0; r * bh < h; r++) for (let x = (r % 2) * -bw / 2; x < w; x += bw) {
    g.fillStyle = `rgba(${R() < .5 ? '255,210,190' : '40,20,20'},${.04 + R() * .08})`; g.fillRect(x + 2, r * bh + 2, bw - 4, bh - 4);
  }
  g.strokeStyle = 'rgba(214,206,200,.5)'; g.lineWidth = Math.max(1.5, bh * .1);
  for (let r = 1; r * bh < h; r++) { g.beginPath(); g.moveTo(0, r * bh); g.lineTo(w, r * bh); g.stroke(); }
  for (let r = 0; r * bh < h; r++) for (let x = (r % 2) * -bw / 2; x < w; x += bw) { g.beginPath(); g.moveTo(x, r * bh); g.lineTo(x, (r + 1) * bh); g.stroke(); }
  // the coping (cream stone) and a soft frost at the foot
  g.fillStyle = '#d8d2c4'; g.fillRect(0, 0, w, bh * 1.1); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, bh * 1.1, w, bh * .25);
  g.fillStyle = lg(g, 0, h * .8, 0, h, [[0, 'rgba(220,228,240,0)'], [1, 'rgba(220,228,240,.55)']]); g.fillRect(0, h * .8, w, h * .2);
  // cool shade toward the left, the low sun warms the right
  g.fillStyle = lg(g, 0, 0, w, 0, [[0, 'rgba(70,80,120,.22)'], [.6, 'rgba(70,80,120,0)'], [1, 'rgba(255,230,200,.12)']]); g.fillRect(0, 0, w, h);
  g.strokeStyle = OUT; g.lineWidth = Math.max(2, h * .02); g.strokeRect(1, 1, w - 2, h - 2);
}
function snowStrip(g, w, h) {   // a soft snow ridge (front view): lumpy top edge, blue shade at the bottom
  const R = rng(9);
  g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .45);
  for (let i = 0; i <= 24; i++) g.lineTo(w * i / 24, h * (.18 + R() * .25));
  g.lineTo(w, h); g.closePath();
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#fbfcff'], [.7, '#e2e8f2'], [1, '#c4cede']]); g.fill();
  g.lineWidth = Math.max(1.5, h * .05); g.strokeStyle = 'rgba(27,20,17,.55)'; g.stroke();
}
// the bed's top: frozen dark soil in rows, frost, thin snow in the furrows, a few dead leaves. canvas y = world z (top = far)
function soilTop(g, w, h) {
  const R = rng(17);
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#3a2c26'], [1, '#2a201c']]); g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const x = R() * w, y = R() * h, r = w * (.004 + R() * .012); g.fillStyle = R() < .5 ? `rgba(90,70,58,${.3 + R() * .4})` : `rgba(16,10,8,${.3 + R() * .4})`; g.beginPath(); g.ellipse(x, y, r * 1.4, r, R() * 3, 0, 7); g.fill(); }
  // furrows across (rows of planted bulbs), with snow lying in them
  for (let k = 1; k < 5; k++) { const y = h * k / 5; g.fillStyle = 'rgba(12,8,6,.35)'; g.fillRect(0, y - h * .02, w, h * .04);
    for (let x = 0; x < w; x += w * .01) { const a = R(); if (a < .75) { g.fillStyle = `rgba(236,242,250,${.5 + R() * .4})`; g.beginPath(); g.ellipse(x, y + (R() - .5) * h * .03, w * (.01 + R() * .02), h * (.008 + R() * .012), 0, 0, 7); g.fill(); } } }
  // frost sparkle
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(230,238,250,${.25 + R() * .45})`; g.fillRect(R() * w, R() * h, 2, 2); }
  // dead leaves
  for (let i = 0; i < 10; i++) { const x = R() * w, y = R() * h, s = w * .018; g.save(); g.translate(x, y); g.rotate(R() * 6); g.beginPath(); g.ellipse(0, 0, s * 1.6, s * .7, 0, 0, 7); g.fillStyle = R() < .5 ? '#7a5030' : '#5a3a20'; g.fill(); g.strokeStyle = 'rgba(20,12,6,.6)'; g.lineWidth = 2; g.stroke(); g.restore(); }
  // snow along the boards
  g.fillStyle = 'rgba(240,244,252,.85)'; for (let x = 0; x < w; x += w * .02) { g.beginPath(); g.ellipse(x, h * .02, w * .02, h * .03, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, h * .985, w * .02, h * .025, 0, 0, 7); g.fill(); }
}
function plankFace(g, w, h, { light = 0 } = {}) {
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#7a5a3e'], [1, '#4a3220']]); g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(30,18,8,.35)'; g.lineWidth = Math.max(1, h * .03); const R = rng(5);
  for (let i = 0; i < 6; i++) { const y = h * (.15 + R() * .7); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 3, w * .6, y - 3, w, y + 2); g.stroke(); }
  g.fillStyle = 'rgba(240,244,252,.9)'; g.fillRect(0, 0, w, h * .14);
  if (light) { g.fillStyle = `rgba(255,236,210,${light})`; g.fillRect(0, 0, w, h); }
  g.strokeStyle = OUT; g.lineWidth = Math.max(2, h * .05); g.strokeRect(1, 1, w - 2, h - 2);
}
// a name stake: a pointed stick with a cream label tied on, the name in handwriting (Ink Free)
function stakePaint(g, w, h, name, rot) {
  const sx = w * .5, top = h * .3;
  g.beginPath(); g.moveTo(sx - w * .035, top); g.lineTo(sx + w * .035, top); g.lineTo(sx + w * .032, h * .985); g.lineTo(sx - w * .032, h * .985); g.closePath();
  g.fillStyle = lg(g, sx - w * .04, 0, sx + w * .04, 0, [[0, '#a07c54'], [1, '#5e4228']]); g.fill(); inkPath(g, w * .012);
  g.fillStyle = '#f4f8fc'; g.beginPath(); g.ellipse(sx, top, w * .05, h * .02, 0, 0, 7); g.fill();   // a pinch of snow on the top
  g.fillStyle = 'rgba(14,10,8,.7)'; g.beginPath(); g.ellipse(sx, h * .985, w * .09, h * .014, 0, 0, 7); g.fill();
  g.save(); g.translate(sx, h * .4); g.rotate(rot);
  const lw = w * .86, lh = h * .2;
  g.strokeStyle = '#8a7a5a'; g.lineWidth = w * .01; g.beginPath(); g.moveTo(-w * .03, -lh * .7); g.lineTo(-lw * .38, -lh * .45); g.stroke();
  g.beginPath(); g.moveTo(-lw / 2, -lh / 2); g.lineTo(lw / 2, -lh / 2); g.lineTo(lw / 2, lh / 2); g.lineTo(-lw / 2, lh / 2); g.closePath();
  g.fillStyle = lg(g, 0, -lh / 2, 0, lh / 2, [[0, '#f2e8d0'], [1, '#d8c8a2']]); g.fill(); inkPath(g, w * .012);
  g.fillStyle = 'rgba(240,246,252,.9)'; g.fillRect(-lw / 2, -lh / 2 - lh * .05, lw, lh * .14);
  g.fillStyle = '#2a1e14'; g.font = `700 ${lh * .5}px ${FONTS.ink}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = name.split('\n'), fs = lh * (lines.length > 1 ? .36 : .5);
  g.font = `700 ${fs}px ${FONTS.ink}`;
  const m = Math.max(...lines.map(l => g.measureText(l).width)); if (m > lw * .86) g.font = `700 ${fs * lw * .86 / m}px ${FONTS.ink}`;
  lines.forEach((l, i) => g.fillText(l, 0, lh * .06 + (i - (lines.length - 1) / 2) * fs * 1.05));
  g.restore();
}
// the garden gate: a wooden picket leaf, weathered green
function gatePaint(g, w, h) {
  const R = rng(2);
  const pick = (x, pw) => { g.beginPath(); g.moveTo(x, h); g.lineTo(x, h * .12); g.lineTo(x + pw / 2, 0); g.lineTo(x + pw, h * .12); g.lineTo(x + pw, h); g.closePath(); g.fillStyle = lg(g, x, 0, x + pw, 0, [[0, '#5e7a68'], [1, '#3e5648']]); g.fill(); inkPath(g, w * .012); };
  const n = 6, pw = w / n * .62; for (let i = 0; i < n; i++) pick(w * (i + .5) / n - pw / 2, pw);
  for (const y of [.3, .78]) { g.beginPath(); g.rect(w * .02, h * y, w * .96, h * .09); g.fillStyle = '#4a6656'; g.fill(); inkPath(g, w * .012); }
  g.beginPath(); g.moveTo(w * .05, h * .82); g.lineTo(w * .95, h * .36); g.lineWidth = w * .05; g.strokeStyle = OUT; g.stroke(); g.lineWidth = w * .03; g.strokeStyle = '#4a6656'; g.stroke();
  g.fillStyle = 'rgba(244,248,252,.9)'; for (let i = 0; i < n; i++) { const x = w * (i + .5) / n; g.beginPath(); g.ellipse(x, h * .1, pw * .4, h * .025, 0, 0, 7); g.fill(); }
  void R;
}
function groundPaint(g, w, h) {   // the garden ground: snow with blue shade, a trodden path from the gate, grass tufts
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#94a0b4'], [1, '#a8b2c4']]); g.fillRect(0, 0, w, h);
  const R = rng(41);
  for (let i = 0; i < 60; i++) { const x = R() * w, y = R() * h, r = w * (.03 + R() * .08); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${R() < .5 ? '235,240,248' : '130,140,170'},${.18 + R() * .2})`); gr.addColorStop(1, 'rgba(200,210,225,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  // trodden path: darker, with footprints (canvas x = world x from -5, y = world z from -.3)
  const X = x => (x + 5) / 10 * w, Z = z => (z + .3) / 6.3 * h;
  g.fillStyle = 'rgba(120,112,118,.35)'; g.beginPath(); g.moveTo(X(-1.05), Z(-.3)); g.quadraticCurveTo(X(-.9), Z(2.5), X(-2.2), Z(6)); g.lineTo(X(-.3), Z(6)); g.quadraticCurveTo(X(-.15), Z(2.4), X(-.25), Z(-.3)); g.closePath(); g.fill();
  g.fillStyle = 'rgba(80,80,100,.35)'; for (let z = 0; z < 6; z += .32) { const xx = lerp(-.62, -1.2, z / 6) + (Math.round(z / .32) % 2 ? .12 : -.12); g.beginPath(); g.ellipse(X(xx), Z(z), w * .006, h * .012, 0, 0, 7); g.fill(); }
  // dry grass tufts poking through
  g.strokeStyle = 'rgba(120,100,60,.6)'; g.lineWidth = 2;
  for (let i = 0; i < 160; i++) { const x = R() * w, y = R() * h; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 8, y - 4 - R() * 8); g.stroke(); } }
}
function shadowPaint(g, w, h) {   // the buyer's soft winter shadow (falls toward the camera-left, away from the low sun)
  const gr = g.createRadialGradient(w * .5, h * .5, 0, w * .5, h * .5, w * .5); gr.addColorStop(0, 'rgba(60,70,110,.32)'); gr.addColorStop(.6, 'rgba(60,70,110,.16)'); gr.addColorStop(1, 'rgba(60,70,110,0)');
  g.save(); g.translate(w / 2, h / 2); g.scale(1, .32); g.translate(-w / 2, -h / 2); g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); g.restore();
}

// ---------------------------------------------------------------- setup
// layout (m): garden wall along z = -.3 with the gate opening x -1.05 .. -.25; the buyer at (-.62, .5) just inside it; the bed
// x .15 .. 2.75, z .95 .. 2.65; lane houses behind the wall on the LEFT (z -8), open sky on the RIGHT over a hedge, a bare tree
// and the low town (z -45, a windmill); the pale sun low on the right (az -.1) behind thin clouds. The camera looks in from the
// front-right, so the wall recedes a little and the bed sits large in the foreground.
const GATE = [-1.05, -.25], BUYER = [-.55, .5], BED = { x: 1.4, z: 1.55, w: 2.5, d: 1.35, h: .24 };
export async function setup(ctx, G) {
  S = {};
  S.sky = skyDome(G, { zen: '#56698c', mid: '#8090aa', low: '#adb4c2', hor: '#cdc6ba', gnd: '#a0a8b8', sun: [-.24, .1, -1], sunCol: '#fff2dc', sunK: 1.0, horK: .18, lobes: [6, 160, 1500], lobeW: [.1, .5, .9], bands: [.07, .3, .8] });
  // thin clouds over the low sun (it glows through them, no hard disc)
  for (const [az, el, w, h, seed, a] of [[-.28, .088, .42, .028, 3, .55], [-.16, .118, .3, .022, 5, .45], [-.36, .15, .5, .04, 7, .55], [-.02, .17, .55, .045, 9, .5], [-.55, .2, .6, .05, 11, .45], [-.08, .07, .4, .03, 13, .5]])
    skyCloud(S.sky, { az, el, w, h, seed, top: '#c0c6d4', bot: '#f6ecda', a });
  // far snowy fields + the low town with a windmill (right side)
  { const f = quad(G, 160, 80, '#c4ccd9', { pos: [10, -.06, -42] }); f.rotation.x = -Math.PI / 2; f.material.transparent = false; f.material.depthWrite = true; }
  const far = card(G, 110, 10, (g, w, h) => skylinePaint(g, w, h, { seed: 5, col: '#8a95aa', lit: 0, mills: [.4], millH: .58, edge: 'rgba(245,248,252,.7)', minH: .22, maxH: .5 }), { px: 22, pos: [12, -.2 + 5, -46], order: -6 });
  far.material.depthWrite = false;
  S.sail = card(G, 7, 7, (g, w, h) => millSails(g, w, h, '#8a95aa'), { px: 60, pos: [12 - 55 + 110 * .4 + .25, -.2 + 10 * .58 + .2, -45.9], order: -5 }); S.sail.material.depthWrite = false;
  // the lane houses behind the wall on the left (cut by the frame top: Haarlem is close)
  const lane = card(G, 12.5, 13, laneHouses, { px: 60, pos: [-8.6, 6.5 - .25, -8.5], order: -3 });
  lane.material.color.setScalar(.86);
  // the lane surface between the wall and the houses
  { const l = quad(G, 30, 8.4, '#c2cad8', { pos: [-4, -.02, -4.5], order: -2 }); l.rotation.x = -Math.PI / 2; }
  // a snowy hedge on the right beyond the wall, a bare tree against the sun glow, one more on the left
  card(G, 11, 1.6, hedgePaint, { px: 90, pos: [6.6, .8, -3.4], order: -1 });
  card(G, 6.4, 7.6, (g, w, h) => treePaint(g, w, h, 6, '#4e4a52'), { px: 80, pos: [-1.2, 3.8, -6.6], order: 1 });
  card(G, 4.6, 5.6, (g, w, h) => treePaint(g, w, h, 12, '#4e4a50'), { px: 90, pos: [-2.9, 2.8, -2.4], order: 2 });
  // garden wall: two runs either side of the gate opening, piers with snow caps and stone balls
  const wallH = 1.05, pL = GATE[0] - .2, pR = GATE[1] + .2;
  const runL = [-11, pL - .2], runR = [pR + .2, 9];
  for (const [x0, x1, seed] of [[...runL, 4], [...runR, 6]]) {
    card(G, x1 - x0, wallH, (g, w, h) => brickWall(g, w, h, { seed }), { px: 160, pos: [(x0 + x1) / 2, wallH / 2, -.3], order: 4 });
    card(G, x1 - x0 + .1, .22, snowStrip, { px: 160, pos: [(x0 + x1) / 2, wallH + .07, -.29], order: 5 });
  }
  const brickFace = (g, w, h) => brickWall(g, w, h, { seed: 8 });
  for (const px of [pL, pR]) {
    box(G, [.4, 1.42, .4], [px, .71, -.3], { pz: brickFace, px: brickFace, nx: brickFace, py: '#dfe4ec', all: '#6a3c34' }, 160);
    box(G, [.5, .1, .5], [px, 1.47, -.3], { all: '#cfc8b8', py: '#f2f5fa' }, 160);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 12), new THREE.MeshBasicMaterial({ color: '#d6d0c2' })); ball.position.set(px, 1.64, -.3); G.add(ball);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.135, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.6), new THREE.MeshBasicMaterial({ color: '#f6f8fc' })); cap.position.set(px, 1.66, -.3); G.add(cap);
  }
  // the open gate leaf: hinged on the left pier, swung into the garden toward the camera-left
  const gp = new THREE.Group(); gp.position.set(GATE[0], 0, -.25); gp.rotation.y = -2.05; G.add(gp);
  card(gp, .8, 1.1, gatePaint, { px: 300, pos: [.4, .58, 0], order: 6 });
  // the garden ground (snow, trodden path)
  const gr = card(G, 10, 6.3, groundPaint, { px: 110, rot: [-Math.PI / 2, 0, 0], pos: [0, 0, -.3 + 3.15], order: 0 });
  gr.material.transparent = false; gr.material.depthWrite = true;
  // the tulip bed: a low plank frame, frozen soil on top (painted boxes)
  S.bed = box(G, [BED.w, BED.h, BED.d], [BED.x, BED.h / 2, BED.z], { py: soilTop, pz: (g, w, h) => plankFace(g, w, h), nx: (g, w, h) => plankFace(g, w, h), px: (g, w, h) => plankFace(g, w, h, { light: .08 }), all: '#2a1e14' }, 200);
  // the name stakes (cards turned toward the camera)
  S.stakes = [];
  for (const [x, z, name, rot, hh] of [[.6, 1.35, 'Gouda', -.08, .62], [1.5, 2.25, 'Admirael', .06, .68], [2.3, 1.55, 'Viceroy', -.05, .6], [1.05, 2.0, 'Semper\nAugustus', .08, .56]]) {
    const m = card(G, hh * .7, hh, (g, w, h) => stakePaint(g, w, h, name, rot), { px: 700, pos: [x, BED.h + hh / 2 - .005, z], order: 14 });
    S.stakes.push(m);
  }
  // the buyer, just inside the gate, and his soft shadow (away from the low sun: toward the camera-left)
  S.buyer = kuklaCard(G, CAST.alici, { h: 1.75, pos: [BUYER[0], 0, BUYER[1]], order: 20, px: 420 });
  S.buyer.material.color.setRGB(.96, .97, 1.0);
  card(G, 1.7, 1.7, shadowPaint, { px: 80, rot: [-Math.PI / 2, 0, -.45], pos: [BUYER[0] - .5, .012, BUYER[1] + .55], order: 3, noDepth: true });
  // two breath puffs
  S.puffs = [0, 1].map(i => { const m = card(G, .42, .32, puffPaint, { px: 300, pos: [0, 0, .6], order: 26, noDepth: true }); m.material.opacity = 0; return m; });
  // light snow
  S.snow = makeSnow(G, { n: 1100, box: [-5, 6, -.5, 4.5, -3, 5.0], seed: 3, size: .032, opacity: .9, fall: [.35, .7], drift: .25 });
  S.snowB = makeSnow(G, { n: 90, box: [-1.5, 4.5, -.2, 3.2, 2.8, 4.8], seed: 5, size: .07, opacity: .5, fall: [.3, .55], drift: .2 });
}
function hedgePaint(g, w, h) {
  const R = rng(19);
  g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .35);
  for (let i = 0; i <= 30; i++) g.lineTo(w * i / 30, h * (.22 + R() * .2));
  g.lineTo(w, h); g.closePath();
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#6e7c72'], [1, '#4a5650']]); g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 260; i++) { const x = R() * w, y = h * (.25 + R() * .7), r = h * (.03 + R() * .05); g.fillStyle = R() < .5 ? 'rgba(40,50,44,.35)' : 'rgba(140,156,146,.25)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (let i = 0; i < 120; i++) { const x = R() * w, y = h * (.2 + R() * .25), r = h * (.04 + R() * .06); g.fillStyle = 'rgba(244,247,252,.85)'; g.beginPath(); g.ellipse(x, y, r * 1.8, r, 0, 0, 7); g.fill(); }
  g.restore();
  g.fillStyle = 'rgba(180,190,206,.25)'; g.fillRect(0, 0, w, h);    // winter air
}

// ---------------------------------------------------------------- per frame
export function frame(tl, ctx, G, info) {
  const cam = ctx.cam, T = info?.t ?? (74.75 + tl);
  // the creep: ~1 %/s push and a slight slide (Paper's "still" camera; never fully stopped)
  const pos = [2.3 - .025 * tl, 1.5 - .006 * tl, 5.55 - .055 * tl], look = [.15 - .02 * tl, .86, .4];
  setCam(cam, { pos, look, fov: 36 });
  S.sky.position.copy(cam.position);
  S.sail.rotation.z = -T * .3;
  // the buyer leans in over the bed and stares at the bare soil; a blink; a small puzzled head tilt: nothing there
  const kin = smoother(ramp(tl, 0, 1.0));
  const lean = lerp(.12, .22, kin);
  const tilt = lerp(.1, .22, kin) - .12 * smoother(ramp(tl, 1.05, 1.6));
  const exhale = Math.max(Math.sin(Math.PI * clamp01((tl - .22) / .3)), Math.sin(Math.PI * clamp01((tl - 1.02) / .3)));
  S.buyer.setPose({
    lean, tilt, look: [1, 1], brow: lerp(.15, .7, smoother(ramp(tl, .7, 1.2))), wide: tl > .75,
    blink: Math.max(blink(tl + 2.2, 4), tl > .92 && tl < 1.07 ? Math.sin((tl - .92) / .15 * Math.PI) : 0),
    mouth: .22 * exhale, smile: -.15,
    handL: [-.58, -1.0], handR: [.7, -.95],
    light: { side: 1, col: '255,238,210', k: .55 },
  });
  // breath puffs from the mouth (lean + tilt move the head about the feet / neck)
  const R = 1.75 / 7.2, mx = BUYER[0] + Math.sin(lean) * 3.6 * R + .1, my = Math.cos(lean) * 3.6 * R - .03;
  [ramp(tl, .32, 1.1), ramp(tl, 1.12, 1.9)].forEach((p, i) => {
    const m = S.puffs[i];
    if (p <= 0 || p >= 1) { m.visible = false; return; }
    m.visible = true; const e = 1 - Math.pow(1 - p, 2);
    m.position.set(mx + .08 + e * .3, my - .04 + e * .1, BUYER[1] + .12);
    m.rotation.y = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z);
    m.scale.setScalar(.5 + e * 1.2); m.material.opacity = Math.pow(Math.sin(Math.PI * p), .55) * .95;
  });
  for (const s of S.stakes) s.rotation.y = Math.atan2(cam.position.x - s.position.x, cam.position.z - s.position.z) * .7;
  S.buyer.rotation.y = Math.atan2(cam.position.x - S.buyer.position.x, cam.position.z - S.buyer.position.z) * .8;
  S.snow.update(T - 70); S.snowB.update(T - 70);
  const focus = cam.position.distanceTo(new THREE.Vector3(.1, .7, 1.2));
  return { bg: '#a8b2c4', focus, coc: 6, range: 3.4, nearK: 1.4, bloom: .35, bloomAt: 1.1, vignette: .6, vigSize: 1.0, grain: .018,
    sat: 1.12, contrast: 1.05, tint: [.97, .99, 1.03], gain: [.94, .94, .96], near: .05, far: 900 };
}

export const CUES = [{ t: .28, k: 'adim' }];
