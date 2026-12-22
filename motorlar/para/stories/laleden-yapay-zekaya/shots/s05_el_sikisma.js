// s05_el_sikisma (9.10-10.30) : two-shot close-up across a candle-lit tavern table. The buyer (left) and the seller (right)
// shake hands over the table on "el sıkıştı" (hands meet at tl .15, pumps .2-.75), both smiling. Name labels left / lower right.
// Last .25 s: the camera dives down past the table edge toward the floor (story.js adds the vertical smear into s06 soil).
import { card } from '/engine/src/layer.js';
import { kuklaCard, CAST, extra, blink, armTo, LW } from '/engine/src/kukla.js';
import { setCam, camLerp, nameLabel, woodTex, glowTex, paperTex, PAL, smoother, ramp, clamp01, lerp, rng, mix } from '/engine/src/kit.js';
import { clasp2, mitten, laceCuff, candlestick, shade, OUT, flat } from './_belge_eller.js';

const TOP = .474;                 // table top height (world)
const ZK = -.55;                  // plane of the two puppets
const KH = 1.75, RW = KH / 7.2;   // puppet card height, head radius in world units
const XB = -.52, XS = .52;        // buyer / seller feet x
const U = .26;                    // hand size in world units
const YC = .63;                   // clasp centre height
const ALICI = { ...CAST.alici, cuffs: true }, SATICI = { ...CAST.satici };
let K = {}, CL, CAN, GLOW, GLOW2, PATRONS = [], candleT = 0;

export const CUES = [{ t: .15, k: 'el' }];

export async function setup(ctx, G) {
  // back wall: plaster + panelling, shelf of jugs, a leaded window with night blue, a lantern
  card(G, 8, 4.6, (g, w, h) => {
    const k = w / 8, R = rng(51);
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#1c120c'); bg.addColorStop(.55, '#3a2416'); bg.addColorStop(1, '#22140c'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    // beams
    g.fillStyle = '#1a0f08'; g.fillRect(0, 0, w, h * .07); for (const x of [.9, 3.6, 6.4]) g.fillRect(x * k, 0, .22 * k, h);
    // window (left) with leaded diamond panes, night blue
    const wx = 1.5 * k, wy = .7 * k, ww = 1.3 * k, wh = 1.5 * k;
    const wg = g.createLinearGradient(0, wy, 0, wy + wh); wg.addColorStop(0, '#1c2a4a'); wg.addColorStop(1, '#0e1628'); g.fillStyle = wg; g.fillRect(wx, wy, ww, wh);
    g.strokeStyle = '#0a0806'; g.lineWidth = k * .025; g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip();
    for (let i = -8; i < 10; i++) { g.beginPath(); g.moveTo(wx + i * ww / 6, wy); g.lineTo(wx + i * ww / 6 + wh, wy + wh); g.moveTo(wx + i * ww / 6, wy); g.lineTo(wx + i * ww / 6 - wh, wy + wh); g.stroke(); }
    g.fillStyle = 'rgba(160,190,230,.25)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(wx + R() * ww, wy + R() * wh, k * .012, 0, 7); g.fill(); }
    g.restore(); g.strokeStyle = '#120a05'; g.lineWidth = k * .1; g.strokeRect(wx, wy, ww, wh); g.fillStyle = '#2a1a0e'; g.fillRect(wx - k * .1, wy + wh, ww + k * .2, k * .1);
    // shelf with jugs and tankards (right)
    const sy = 1.25 * k; g.fillStyle = '#2a170b'; g.fillRect(4.4 * k, sy, 3.2 * k, .08 * k);
    for (let i = 0; i < 9; i++) {
      const x = (4.55 + i * .34) * k, hh = (.22 + R() * .25) * k, c = ['#5a4a3a', '#7a5a3a', '#3a3a40', '#6a3a24', '#8a7a5a'][i % 5];
      g.fillStyle = c; g.beginPath(); g.roundRect(x - .1 * k, sy - hh, .2 * k, hh, .05 * k); g.fill();
      g.fillStyle = 'rgba(255,200,140,.18)'; g.fillRect(x - .07 * k, sy - hh + .03 * k, .03 * k, hh * .7);
    }
    // wainscot panels
    g.fillStyle = '#24150b'; g.fillRect(0, h * .58, w, h * .42);
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = k * .03; for (let x = 0; x < 8; x += .8) g.strokeRect((x + .08) * k, h * .62, .64 * k, h * .3);
    g.fillStyle = '#3a2414'; g.fillRect(0, h * .575, w, k * .06);
    // warm wash where the candle and lantern light the wall
    for (const [x, y, r, a] of [[4, 2.4, 2.6, .35], [6.2, 1.0, 1.2, .3]]) { const gr = g.createRadialGradient(x * k, y * k, 0, x * k, y * k, r * k); gr.addColorStop(0, `rgba(255,170,80,${a})`); gr.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    // lantern
    g.fillStyle = '#120a05'; g.fillRect(6.17 * k, .3 * k, .06 * k, .5 * k);
    g.fillStyle = '#ffcf7a'; g.beginPath(); g.roundRect(6.05 * k, .8 * k, .3 * k, .4 * k, .05 * k); g.fill(); g.strokeStyle = '#120a05'; g.lineWidth = k * .04; g.stroke();
  }, { px: 110, pos: [0, 1.2, -2.8], order: 0 }).material.color.setScalar(.72);
  const lg = card(G, 1.4, 1.4, (g, w, h) => glowTex(g, w, h, '255,180,90', .15), { px: 64, pos: [2.2, 1.95, -2.75], add: true, order: 1 }); lg.material.color.setScalar(.9);
  // background patrons at another table (soft, out of focus)
  for (const [i, x] of [[0, -1.75], [1, 1.85]]) {
    const p = kuklaCard(G, extra(i * 3 + 2), { h: KH, pos: [x, -.05, -1.9], order: 2, px: 200 }); p.material.color.setScalar(.45); PATRONS.push(p);
  }
  card(G, 1.6, .45, (g, w, h) => { woodTex(g, w, h, { seed: 7, base: '#3a2414', planks: 2 }); }, { px: 120, pos: [-1.75, .38, -1.6], order: 3 });
  card(G, 1.6, .45, (g, w, h) => { woodTex(g, w, h, { seed: 8, base: '#3a2414', planks: 2 }); }, { px: 120, pos: [1.85, .38, -1.6], order: 3 });
  // floor
  flat(card(G, 8, 5, (g, w, h) => { woodTex(g, w, h, { seed: 3, base: '#1e120a', planks: 9, vertical: true }); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,.1)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { px: 60, pos: [0, 0, 0], order: 1 }));
  // table: back part (behind the puppets) and front part, planks along x
  const tablePaint = (z0, z1) => (g, w, h) => {
    const k = h / (z1 - z0);
    woodTex(g, w, h, { seed: 11, base: '#5a361c', planks: Math.max(1, Math.round((z1 - z0) / .22)) });
    // candle light pool on the wood (centre x = 0, z = -.75)
    const cx = w / 2, cz = (-.75 - z0) * k, gr = g.createRadialGradient(cx, cz, 0, cx, cz, 1.6 * k);
    gr.addColorStop(0, 'rgba(255,190,110,.35)'); gr.addColorStop(.5, 'rgba(255,150,70,.1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const ed = g.createLinearGradient(0, 0, w, 0); ed.addColorStop(0, 'rgba(0,0,0,.55)'); ed.addColorStop(.3, 'rgba(0,0,0,0)'); ed.addColorStop(.7, 'rgba(0,0,0,0)'); ed.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = ed; g.fillRect(0, 0, w, h);
  };
  flat(card(G, 3.4, .5, tablePaint(-1.05, -.55), { px: 240, pos: [0, TOP, -.8], order: 4 }));
  // candle between them (behind the hands): stick + glow
  CAN = card(G, .26, .62, (g, w, h) => candlestick(g, w, h, candleT), { px: 600, pos: [0, TOP + .31 - .009, -.8], order: 6 });
  GLOW = card(G, 1.0, 1.0, (g, w, h) => glowTex(g, w, h, '255,186,96', .08), { px: 96, pos: [0, .98, -.76], add: true, order: 40 });
  GLOW2 = card(G, .2, .2, (g, w, h) => glowTex(g, w, h, '255,226,160', .3), { px: 120, pos: [0, .985, -.75], add: true, order: 41 });
  // the two puppets (hi-res cards for the close-up)
  K.b = kuklaCard(G, ALICI, { h: KH, pos: [XB, 0, ZK], order: 10, px: 760 });
  K.s = kuklaCard(G, SATICI, { h: KH, pos: [XS, 0, ZK], order: 10, px: 760 });
  // hands card (repainted per frame), same plane as the puppets
  CL = card(G, 1.0, .6, () => {}, { px: 900, pos: [0, YC, ZK + .004], order: 12 });
  // table front part + apron
  flat(card(G, 3.4, 1.05, tablePaint(-.55, .5), { px: 240, pos: [0, TOP, -.025], order: 15 }));
  card(G, 3.4, TOP, (g, w, h) => {
    woodTex(g, w, h, { seed: 12, base: '#2e1a0c', planks: 1 });
    g.fillStyle = '#6a4224'; g.fillRect(0, 0, w, h * .14); g.fillStyle = 'rgba(255,200,130,.25)'; g.fillRect(0, 0, w, h * .03);
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(.14, 'rgba(0,0,0,.2)'); gr.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = gr; g.fillRect(0, h * .14, w, h * .86);
  }, { px: 200, pos: [0, TOP / 2, .5], order: 16 });
  // props on the table
  const tankard = (seed) => (g, w, h) => {
    const x0 = w * .18, x1 = w * .72, y0 = h * .18, y1 = h * .96;
    g.lineWidth = w * .04; g.strokeStyle = OUT; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x1, y0 + h * .12); g.bezierCurveTo(w * .98, y0 + h * .12, w * .98, y1 - h * .25, x1, y1 - h * .2); g.lineWidth = w * .1; g.stroke(); g.strokeStyle = '#8a8c90'; g.lineWidth = w * .05; g.stroke();
    const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#4a4c52'); gr.addColorStop(.3, '#b8bcc4'); gr.addColorStop(.55, '#7a7e86'); gr.addColorStop(1, '#3a3c42');
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 - w * .03, y1); g.lineTo(x1 + w * .03, y1); g.lineTo(x1, y0); g.closePath(); g.fillStyle = gr; g.fill(); g.lineWidth = w * .04; g.strokeStyle = OUT; g.stroke();
    g.beginPath(); g.ellipse((x0 + x1) / 2, y0, (x1 - x0) / 2 + w * .02, h * .05, 0, 0, 7); g.fillStyle = '#e8d8b0'; g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,200,120,.35)'; g.fillRect(x0 + w * .05, y0 + h * .08, w * .04, (y1 - y0) * .75);
    g.strokeStyle = 'rgba(27,20,17,.5)'; g.lineWidth = w * .02; for (const yy of [.35, .85]) { g.beginPath(); g.moveTo(x0, h * yy); g.lineTo(x1, h * yy); g.stroke(); }
  };
  card(G, .2, .26, tankard(1), { px: 500, pos: [-.95, TOP + .13 - .01, .05], order: 20 });
  card(G, .2, .26, tankard(2), { px: 500, pos: [1.0, TOP + .13 - .01, -.05], order: 20 });
  // coins (flat) on the buyer side, a tulip picture (flat) on the seller side
  flat(card(G, .3, .2, (g, w, h) => {
    const R = rng(5);
    for (let i = 0; i < 7; i++) { const x = w * (.2 + R() * .6), y = h * (.25 + R() * .5), r = w * .1; g.beginPath(); g.ellipse(x, y, r, r * .9, 0, 0, 7); const gr = g.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(1, '#a07020'); g.fillStyle = gr; g.fill(); g.lineWidth = w * .012; g.strokeStyle = OUT; g.stroke(); }
  }, { px: 600, pos: [-.48, TOP + .003, .15], order: 18 }));
  const tulipPic = card(G, .34, .44, (g, w, h) => {
    paperTex(g, w, h, { seed: 9, edge: .3, stains: 3 }); g.strokeStyle = 'rgba(60,40,20,.6)'; g.lineWidth = w * .015; g.strokeRect(w * .08, h * .06, w * .84, h * .88);
    // a flamed tulip
    const cx = w / 2, cy = h * .4, s = w * .2;
    g.strokeStyle = '#3a6a2a'; g.lineWidth = w * .03; g.beginPath(); g.moveTo(cx, cy + s); g.quadraticCurveTo(cx + s * .2, cy + s * 2, cx, h * .88); g.stroke();
    g.fillStyle = '#4a7a32'; g.beginPath(); g.ellipse(cx - s * .5, h * .7, s * .22, s * .7, -.5, 0, 7); g.fill();
    g.beginPath(); g.moveTo(cx - s, cy - s * .2); g.quadraticCurveTo(cx - s * 1.05, cy + s * 1.1, cx, cy + s * 1.05); g.quadraticCurveTo(cx + s * 1.05, cy + s * 1.1, cx + s, cy - s * .2);
    g.lineTo(cx + s * .5, cy - s * .9); g.lineTo(cx + s * .15, cy - s * .2); g.lineTo(cx, cy - s * 1.1); g.lineTo(cx - s * .15, cy - s * .2); g.lineTo(cx - s * .5, cy - s * .9); g.closePath();
    g.fillStyle = '#f4ecd8'; g.fill(); g.save(); g.clip(); g.strokeStyle = PAL.tulip; g.lineWidth = w * .03; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(cx + i * s * .28, cy + s); g.quadraticCurveTo(cx + i * s * .4, cy, cx + i * s * .2, cy - s); g.stroke(); } g.restore();
    g.lineWidth = w * .012; g.strokeStyle = '#3a2414'; g.stroke();
  }, { px: 500, pos: [.5, TOP + .003, .18], order: 18 });
  flat(tulipPic); tulipPic.rotation.z = -.18;
  // clay pipe (flat)
  flat(card(G, .34, .12, (g, w, h) => {
    g.lineCap = 'round'; g.strokeStyle = OUT; g.lineWidth = h * .22; g.beginPath(); g.moveTo(w * .05, h * .6); g.lineTo(w * .78, h * .5); g.stroke(); g.strokeStyle = '#ece4d4'; g.lineWidth = h * .12; g.stroke();
    g.beginPath(); g.ellipse(w * .84, h * .45, w * .08, h * .3, 0, 0, 7); g.fillStyle = '#ece4d4'; g.fill(); g.lineWidth = h * .06; g.strokeStyle = OUT; g.stroke();
  }, { px: 500, pos: [.95, TOP + .003, .32], order: 18 })).rotation.z = .3;
}

// arm geometry for the puppet hands: hand x in R units (relative to that puppet) for a world x
const hx = (xw, foot) => (xw - foot) / RW;
const hy = yw => -yw / RW;

function hands(tl) {
  // approach (0 .. .15), meet, pump (.2 .. .75), settle
  const meet = smoother(ramp(tl, -.12, .15));
  const pumpT = tl - .2, env = pumpT > 0 && pumpT < .58 ? Math.sin(Math.PI * pumpT / .58) : 0;
  const dy = .03 * Math.sin(2 * Math.PI * pumpT / .26) * env;
  const gap = (1 - meet) * .16;
  return { met: tl >= .15, gap, dy, yc: YC + dy - (1 - meet) * .05, env };
}

export function frame(tl, ctx, G, info) {
  const H = hands(tl), t = info.t;
  // puppet poses: near hands go to the clasp wrists
  const wristA = [-U * .6 - H.gap, H.yc], wristB = [U * .6 + H.gap, H.yc];
  const happy = tl > .24 && tl < .9;
  K.b.setPose({ handR: [hx(wristA[0], XB), hy(wristA[1])], holdR: NO_HAND, handL: [-1.0, -1.25], smile: .9, eyes: happy ? 'happy' : undefined, look: [.9, .15], brow: .35,
    blink: blink(t, 3), tilt: .05 + H.dy * 1.2, bob: H.dy * 1.5 / RW * .25, light: { side: 1, col: '255,186,110', k: .55, wash: .85 } });
  K.s.setPose({ handL: [hx(wristB[0], XS), hy(wristB[1])], holdL: NO_HAND, handR: [1.0, -1.25], smile: .75, look: [-.9, .2], brow: -.1,
    blink: blink(t + .9, 5), tilt: -.05 - H.dy * 1.2, bob: H.dy * 1.5 / RW * .25, light: { side: -1, col: '255,186,110', k: .55, wash: .85 } });
  PATRONS.forEach((p, i) => p.setPose({ smile: .3, look: [i ? 1 : -1, .3], blink: blink(t, 7 + i), tilt: Math.sin(t * 1.3 + i * 2) * .04, mouth: i ? 0 : Math.max(0, Math.sin(t * 9)) * .4, light: { side: i ? -1 : 1, col: '255,170,90', k: .5 } }));
  // hands card
  paintHands(CL.userData.paint, tl, H);
  // candle flicker
  candleT = t; CAN.userData.paint.redraw();
  const fl = 1 + .06 * Math.sin(t * 23) + .04 * Math.sin(t * 37 + 1);
  GLOW.material.color.setScalar(.5 * fl); GLOW2.material.color.setScalar(1.2 * fl);
  // camera: slow push, then the dive (accelerating) into the next shot
  // reads as a held shot until the dive: a slow linear creep (~10 px/s) and a ~.5 %/s push
  const a = { pos: [.01, .99, 2.335], look: [.005, .83, ZK], fov: 26.5 }, b = { pos: [.024, .99, 2.317], look: [.019, .83, ZK], fov: 26.5 };
  let c = camLerp(a, b, tl / .93);
  const d = clamp01((tl - .93) / .27), k = d * d;
  // dive: tilt down onto the lit table top and crane in over it (the picture moves up, ends on warm wood -> soil)
  if (d > 0) { const e = Math.pow(d, 1.6); c = { pos: [lerp(c.pos[0], .02, k), lerp(c.pos[1], 1.12, e), lerp(c.pos[2], 1.05, k)], look: [lerp(c.look[0], 0, k), lerp(c.look[1], TOP - .02, e), lerp(c.look[2], -.05, k)], fov: c.fov }; }
  setCam(ctx.cam, c);
  const dist = Math.hypot(c.pos[0], c.pos[1] - .75, c.pos[2] - ZK);
  return { bg: '#0a0706', focus: dist, coc: 7, range: 1.1, nearK: 1.2, bloom: .75, bloomAt: .9, vignette: .55, sat: 1.04, contrast: 1.05, grain: .02 };
}

// v5: the handshake in the puppet language: the two black arm lines meet and their stick fingers wrap round each other
// (no skin mittens, no cuffs: in the reference an arm is just a black line). The kukla arms end at the wrists; this card adds
// the fingers at the clasp. A no-op hand prop on the kukla arms hides their default fingers.
export const NO_HAND = (() => { const f = () => {}; f.key = 'nohand'; f.hand = true; return f; })();
function paintHands(P, tl, H) {
  const g = P.g, w = P.w, h = P.h, k = w / 1.0;          // px per world
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2 - (H.yc - YC) * k, u = U * k, lw = LW * RW * k;
  const wa = [-U * .6 - H.gap, H.yc], wb = [U * .6 + H.gap, H.yc];
  const A = [cx + wa[0] * k, cy - (wa[1] - H.yc) * k], B = [cx + wb[0] * k, cy - (wb[1] - H.yc) * k];
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = OUT;
  const line = (pts, wk = 1) => { g.lineWidth = lw * wk; g.beginPath(); g.moveTo(...pts[0]); if (pts.length === 3) g.quadraticCurveTo(...pts[1], ...pts[2]); else g.lineTo(...pts[1]); g.stroke(); };
  // the arms' last stretch, from the wrist into the hand
  if (!H.met) {
    const tilt = (1 - H.gap / .16);
    for (const [W, side, a0] of [[A, 1, -.15 - .2 * tilt], [B, -1, Math.PI + .15 + .2 * tilt]]) {
      for (let i = 0; i < 4; i++) { const a = a0 + side * (-.45 + i * .3); line([W, [W[0] + Math.cos(a) * .42 * u, W[1] + Math.sin(a) * .42 * u]], .75); }
      const at = a0 - side * 1.1; line([W, [W[0] + Math.cos(at) * .3 * u, W[1] + Math.sin(at) * .3 * u]], .75);
    }
  } else {
    const sq = H.env * Math.sin(tl * 20) * .03 * u, y0 = cy - .04 * u + sq, m = [(A[0] + B[0]) / 2, y0];
    // the two arm lines meet in the middle; three short fingers from each side wrap round the other hand
    line([A, [m[0] - .12 * u, y0 + .02 * u]], 1); line([B, [m[0] + .12 * u, y0 + .02 * u]], 1);
    for (let i = 0; i < 3; i++) line([[m[0] - .12 * u, y0 + .02 * u], [m[0] + .02 * u, y0 - (.16 - i * .06) * u], [m[0] + .14 * u, y0 - (.06 - i * .07) * u]], .7);
    line([[m[0] + .12 * u, y0 + .02 * u], [m[0] + .02 * u, y0 - .2 * u], [m[0] - .1 * u, y0 - .17 * u]], .7);
    for (let i = 0; i < 2; i++) line([[m[0] + .12 * u, y0 + .02 * u], [m[0] - .02 * u, y0 + (.12 + i * .05) * u], [m[0] - .14 * u, y0 + (.05 + i * .05) * u]], .7);
  }
  P.tex.needsUpdate = true;
}

export function overlay(g, tl, ctx, info) {
  const out = 1 - smoother(ramp(tl, .98, 1.12));
  nameLabel(g, 'Alıcı', 'HAARLEM · 1637', 96, 86, tl - .05, { a: out });
  nameLabel(g, 'Satıcı', 'ÇİÇEK TÜCCARI', 1440, 862, tl - .25, { side: 'right', a: out });
}
