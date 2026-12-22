// s08a_el_degistirme (14.70-15.90) : "Ve o kâğıt el değiştirdikçe". The sealed contract passes fast through five hands along a
// tavern table, left to right (sleeves: ochre, black + lace, blue, red, plum; skin tones vary). Each handoff attaches / updates
// a kraft hang tag with a bigger (illustrative) price: 100 -> 300 -> 900 -> 2.000 florin. The camera slides right with the paper.
import { card } from '/engine/src/layer.js';
import { setCam, woodTex, glowTex, paperTex, hangTag, PAL, FONTS, smoother, ramp, clamp01, lerp, rng } from '/engine/src/kit.js';
import { arm, candlestick, flat, orbit, toScreen, OUT, shade, SKINS } from './_belge_eller.js';
import { SEN, senetPaint, inkTulip, sealPaint } from './_belge_senet.js';

const T = [.08, .34, .60, .86];                       // handoffs: hand i (1..4) grabs at T[i-1]
const PRICES = ['100', '300', '900', '2.000'];
const PW = .7, PH = PW * SEN.H / SEN.W, PY = .16;    // the paper (held above the table)
const HANDS = [                                        // side: -1 = from the far side (top), +1 = near side (bottom)
  { side: -1, col: '#b07a2a', skin: '#f9e6d4', lace: false, cuff: '#efe6d2', yaw: .32 },
  { side: 1, col: '#1e1a22', skin: '#d4a984', lace: true, yaw: -.28 },
  { side: -1, col: '#2c4a7a', skin: '#f6ece2', lace: true, yaw: -.2 },
  { side: 1, col: '#9a2a24', skin: '#ead0b4', lace: false, cuff: '#efe6d2', yaw: .3 },
  { side: -1, col: '#4a3048', skin: '#f0d6bc', lace: true, yaw: .18 },
];
const AW = .8, AH = 2.4, S = .3;                       // arm card size, hand size (world)
let PAPER, PSHAD, ARMS = [], CANDLES = [], candleT = 0;

export const CUES = T.map(t => ({ t, k: 'kagit' }));

// paper centre x over time: steady pass, hand-offs at the midpoints, eases out after the last one
export function paperX(t) {
  const v = .9 / .26;
  if (t <= T[3]) return -1.35 + v * (t - T[0]);
  const d = t - T[3], a = 7.2; return 1.35 + v * d - .5 * a * d * d;
}
const paperRot = t => .06 * Math.sin(t * 7.5) - .04;

function stand(G, w, h, draw, base, tilt, opts = {}) {
  const m = card(G, w, h, draw, { px: opts.px ?? 300, order: opts.order ?? 30 });
  m.rotation.set(-tilt, 0, 0, 'YXZ'); m.position.set(base[0], h / 2 * Math.cos(tilt), base[1] - h / 2 * Math.sin(tilt));
  return m;
}

export async function setup(ctx, G) {
  // long tavern table with three candle pools
  const pools = [[-2.1, -.95], [.25, -1.0], [2.7, -.9]];
  flat(card(G, 11, 5, (g, w, h) => {
    const k = w / 11; woodTex(g, w, h, { seed: 31, base: '#4e2e16', planks: 6 });
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, w, h);
    for (const [x, z] of pools) { const cx = (x + 5.5) * k, cy = (z + 2.5) * k, gr = g.createRadialGradient(cx, cy, 0, cx, cy, 2.2 * k); gr.addColorStop(0, 'rgba(255,190,110,.45)'); gr.addColorStop(.4, 'rgba(255,150,70,.14)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    const ed = g.createLinearGradient(0, 0, 0, h); ed.addColorStop(0, 'rgba(0,0,0,.5)'); ed.addColorStop(.25, 'rgba(0,0,0,0)'); ed.addColorStop(.8, 'rgba(0,0,0,0)'); ed.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = ed; g.fillRect(0, 0, w, h);
  }, { px: 110, pos: [.3, 0, 0], order: 1 }));
  // flat clutter: coins, tulip pictures, plates with bread, pipes, a ledger
  const R = rng(77);
  const flats = [
    ['coins', -2.6, .62, .1], ['pic', -1.7, -.85, .3], ['plate', -1.0, .9, 0], ['pipe', -.25, -.8, -.4], ['coins', .45, .7, .4], ['pic', -.4, .95, -.2],
    ['ledger', 1.05, -.9, -.15], ['pic', 2.05, .85, -.25], ['plate', 3.0, -.8, 0], ['coins', 3.4, .7, -.3], ['pipe', -3.0, -.75, .5], ['pic', 3.8, -1.1, .2], ['coins', 1.4, .75, .2],
  ];
  for (const [kind, x, z, rot] of flats) {
    const size = { coins: [.4, .3], pic: [.5, .64], plate: [.6, .6], pipe: [.55, .18], ledger: [.8, .6] }[kind];
    const m = flat(card(G, size[0], size[1], (g, w, h) => paintFlat(g, w, h, kind, R), { px: 300, pos: [x, .002, z], order: 3 })); m.rotation.z = rot;
  }
  // standing props: candlesticks (with glow) and tankards
  for (const [x, z] of pools) {
    const c = stand(G, .36, .95, (g, w, h) => candlestick(g, w, h, candleT, { stem: .55, candleH: .22 }), [x, z - .2], .35, { px: 260 }); CANDLES.push(c);
    const gl = card(G, 2.0, 2.0, (g, w, h) => glowTex(g, w, h, '255,182,90', .08), { px: 64, pos: [x, .76, z - .5], add: true, order: 60 }); gl.material.color.setScalar(.85);
    const g2 = card(G, .3, .3, (g, w, h) => glowTex(g, w, h, '255,230,170', .3), { px: 100, pos: [x, .8, z - .48], add: true, order: 61 }); g2.material.color.setScalar(1.4);
  }
  const tank = (g, w, h) => {
    const x0 = w * .16, x1 = w * .7, y0 = h * .2, y1 = h * .96;
    g.lineWidth = w * .1; g.strokeStyle = OUT; g.beginPath(); g.moveTo(x1, y0 + h * .12); g.bezierCurveTo(w * .98, y0 + h * .12, w * .98, y1 - h * .25, x1, y1 - h * .2); g.stroke(); g.strokeStyle = '#8a8c90'; g.lineWidth = w * .05; g.stroke();
    const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#4a4c52'); gr.addColorStop(.3, '#b8bcc4'); gr.addColorStop(1, '#3a3c42');
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 - w * .03, y1); g.lineTo(x1 + w * .03, y1); g.lineTo(x1, y0); g.closePath(); g.fillStyle = gr; g.fill(); g.lineWidth = w * .04; g.strokeStyle = OUT; g.stroke();
    g.beginPath(); g.ellipse((x0 + x1) / 2, y0, (x1 - x0) / 2 + w * .02, h * .07, 0, 0, 7); g.fillStyle = '#e8d8b0'; g.fill(); g.stroke();
  };
  for (const [x, z] of [[-1.3, -1.05], [1.6, -1.1], [-2.5, .95], [.95, 1.05], [3.3, 1.0], [-.55, -1.25], [2.2, 1.2]]) stand(G, .3, .4, tank, [x, z], .4, { px: 300 });
  // the contract (small, sealed) + its shadow on the table
  PSHAD = flat(card(G, PW * 1.15, PH * 1.12, (g, w, h) => { g.filter = `blur(${w * .05}px)`; g.fillStyle = 'rgba(10,5,2,.6)'; g.fillRect(w * .1, h * .08, w * .8, h * .84); g.filter = 'none'; }, { px: 160, pos: [0, .003, 0], order: 5 }));
  PAPER = flat(card(G, PW, PH, (g, w, h) => senetPaint(g, w, h, { seed: 3, written: true, under: 1, seal: true, light: [.2, -.2] }), { px: 900, pos: [0, PY, 0], order: 20 }));
  // five arms, each as two flat cards (open / holding)
  HANDS.forEach((hd, i) => {
    const paintArm = (pose) => (g, w, h) => {
      const k = w / AW, W = [w / 2, h * .3], A = [w / 2 + (hd.side < 0 ? .08 : -.08) * k, h * 1.02];
      arm(g, A, W, { col: hd.col, skin: hd.skin, lace: hd.lace, cuff: hd.cuff, s: S * k, w: S * k * .62, pose, folds: 3, taper: 1.3 });
    };
    const mk = (pose) => flat(card(G, AW, AH, paintArm(pose), { px: 260, order: 24 }));
    // soft shadow of the arm on the table
    const shadow = flat(card(G, AW, AH, (g, w, h) => {
      const off = document.createElement('canvas'); off.width = w; off.height = h; const o = off.getContext('2d');
      paintArm('open')(o, w, h); o.globalCompositeOperation = 'source-in'; o.fillStyle = '#000'; o.fillRect(0, 0, w, h);
      g.filter = `blur(${w * .04}px)`; g.globalAlpha = .5; g.drawImage(off, 0, 0); g.filter = 'none'; g.globalAlpha = 1;
    }, { px: 100, order: 6 }));
    ARMS.push({ open: mk('open'), hold: mk('pinch'), shadow, ...hd });
  });
}

function paintFlat(g, w, h, kind, R) {
  if (kind === 'coins') {
    for (let i = 0; i < 7; i++) { const x = w * (.18 + R() * .64), y = h * (.2 + R() * .6), r = Math.min(w, h) * .14; g.beginPath(); g.ellipse(x, y, r, r * .95, 0, 0, 7); const gr = g.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(1, '#9a6a1c'); g.fillStyle = gr; g.fill(); g.lineWidth = w * .012; g.strokeStyle = OUT; g.stroke(); }
  } else if (kind === 'pic') {
    paperTex(g, w, h, { seed: 5 + Math.floor(R() * 9), base: '#e8d8b4', edge: .4, stains: 3 }); inkTulip(g, w / 2, h * .48, w * .3, { wash: R() < .5 ? PAL.tulip : '#b0486e' });
  } else if (kind === 'plate') {
    g.beginPath(); g.arc(w / 2, h / 2, w * .44, 0, 7); g.fillStyle = '#8a8c90'; g.fill(); g.lineWidth = w * .02; g.strokeStyle = OUT; g.stroke();
    g.beginPath(); g.arc(w / 2, h / 2, w * .32, 0, 7); g.fillStyle = '#a8acb2'; g.fill();
    g.beginPath(); g.ellipse(w * .48, h * .5, w * .22, h * .14, .4, 0, 7); g.fillStyle = '#c88a48'; g.fill(); g.stroke(); g.strokeStyle = 'rgba(80,40,10,.5)'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(w * (.42 + i * .07), h * .42); g.lineTo(w * (.48 + i * .07), h * .56); g.stroke(); }
  } else if (kind === 'pipe') {
    g.lineCap = 'round'; g.strokeStyle = OUT; g.lineWidth = h * .24; g.beginPath(); g.moveTo(w * .05, h * .55); g.lineTo(w * .8, h * .5); g.stroke(); g.strokeStyle = '#ece4d4'; g.lineWidth = h * .13; g.stroke();
    g.beginPath(); g.ellipse(w * .86, h * .45, w * .08, h * .3, 0, 0, 7); g.fillStyle = '#ece4d4'; g.fill(); g.lineWidth = h * .06; g.strokeStyle = OUT; g.stroke();
  } else if (kind === 'ledger') {
    g.fillStyle = '#5a2a1a'; g.beginPath(); g.roundRect(w * .02, h * .02, w * .96, h * .96, w * .02); g.fill(); g.lineWidth = w * .015; g.strokeStyle = OUT; g.stroke();
    for (const x0 of [.06, .51]) { g.fillStyle = '#e8dab8'; g.fillRect(w * x0, h * .06, w * .43, h * .88); g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = w * .004; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(w * (x0 + .03), h * (.06 + i * .07)); g.lineTo(w * (x0 + .4), h * (.06 + i * .07)); g.stroke(); } }
  }
}

// where hand i is and what it does at time t
function handState(i, t) {
  const hd = ARMS[i], side = hd.side;
  const grab = i === 0 ? -1 : T[i - 1], rel = i < 4 ? T[i] + .04 : 99;
  const edge = tt => [paperX(tt) + (side > 0 ? -.2 : .06), side * PH * .5];
  let P, d = 0, holding = false;
  if (t < grab - .2) { P = edge(grab); d = .38 + .04 * Math.sin(t * 9 + i); }
  else if (t < grab) { const k = smoother(ramp(t, grab - .2, grab)); const a = edge(grab), b = edge(t); P = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; d = .38 * (1 - k); }
  else if (t < rel) { P = edge(t); holding = true; }
  else { P = edge(rel); const k = ramp(t, rel, rel + .3); d = 1.2 * k * k; }
  return { P, d, holding };
}

export function frame(tl, ctx, G, info) {
  const t = info.t, cam = ctx.cam;
  candleT = t; for (const c of CANDLES) c.userData.paint.redraw();
  const px = paperX(tl), pr = paperRot(tl);
  PAPER.position.set(px, PY, 0); PAPER.rotation.z = pr;
  PSHAD.position.set(px + .1, .003, .1); PSHAD.rotation.z = pr;
  // arms: lie flat, pointing from their side toward the paper edge; the grab point sits on the paper edge
  ARMS.forEach((a, i) => {
    const st = handState(i, tl), yaw = (a.side < 0 ? Math.PI : 0) + a.yaw;
    const out = [Math.sin(yaw), Math.cos(yaw)];          // direction from the hand back toward the body (x, z)
    for (const m of [a.open, a.hold, a.shadow]) {
      m.visible = m === a.shadow || (m === a.hold) === st.holding;
      m.rotation.set(-Math.PI / 2, yaw, 0, 'YXZ');
      // canvas point of the fingertips-over-the-edge (w/2, h*.3 - .75 S) -> local offset from the card centre
      const ly = AH / 2 - (AH * .3 - .75 * S), gx = st.P[0] + out[0] * st.d, gz = st.P[1] + out[1] * st.d;
      // local +y (canvas up) maps to -out on the table
      m.position.set(gx + out[0] * ly, PY + .012 + i * .001, gz + out[1] * ly);
      if (m === a.shadow) m.position.set(m.position.x + .05, .004, m.position.z + .13);
    }
  });
  // camera: slides right with the paper (a little behind it), high angle, slow push
  const lx = px - .08 + .015 * Math.sin(tl * 2), L = [lx, 0, -.06];
  const pos = orbit(L, lerp(2.48, 2.4, smoother(clamp01(tl / info.dur))), .86, -.04);   // v3: a smaller push (v2 measured 6 %/s, reads as push in a hook that pushed 72 % of the time)
  setCam(cam, { pos, look: L, fov: 34 });
  return { bg: '#080504', focus: Math.hypot(pos[0] - L[0], pos[1] - L[1], pos[2] - L[2]) - .1, coc: 6, range: 1.1, nearK: 1.4, bloom: .7, bloomAt: .9, vignette: .58, sat: 1.05, contrast: 1.06, grain: .02 };
}

export function overlay(g, tl, ctx, info) {
  if (tl < T[0]) return;
  let n = 0; while (n + 1 < T.length && tl >= T[n + 1]) n++;
  const since = tl - T[n];
  // anchor: the paper's right edge, a little below its middle
  const px = paperX(tl), pr = paperRot(tl);
  const ax = px + Math.cos(pr) * PW * .5, az = .08 - Math.sin(pr) * PW * .5;
  const [sx, sy] = toScreen(ctx.cam, [ax, PY, az]);
  // swing: kicked at every update, trails a little to the left while the paper moves right
  let sw = .22;
  for (let i = 0; i <= n; i++) { const d = tl - T[i]; if (d >= 0) sw += .55 * Math.exp(-d * 7) * Math.sin(d * 19); }
  const pop = 1 + .22 * Math.exp(-since * 16) * (since < .3 ? 1 : 0);
  const w = [210, 230, 250, 290][n] * pop, h = [104, 112, 120, 136][n] * pop, Ls = 62;
  const hole = [sx + Math.sin(sw) * Ls, sy + Math.cos(sw) * Ls * .9];
  const rot = sw * .5 - .12;
  const cx = hole[0] + Math.cos(rot) * (w / 2 - h * .2), cy = hole[1] + Math.sin(rot) * (w / 2 - h * .2);
  const first = smoother(clamp01((tl - T[0]) / .1));
  g.save(); g.globalAlpha = first;
  hangTag(g, PRICES[n], cx, cy, { w, h, rot, ax: sx, ay: sy, sub: 'FLORİN', size: h * (n === 3 ? .5 : .52) });
  g.restore();
}
