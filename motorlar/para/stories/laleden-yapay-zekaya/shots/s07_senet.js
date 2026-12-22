// s07_senet : the contract on a candle-lit table.
//   'yazi'  (11.75-13.20) a hand with a quill writes the delivery clause "Teslim: Yaz 1637" stroke by stroke, then a red-ink underline
//   'muhur' (13.20-14.70) closer: a hand brings a brass stamp down onto red wax (impact tl .65), the wax spreads, the stamp lifts:
//                        our tulip emboss. Camera kick on impact (6 frames), slow push.
import { card } from '/engine/src/layer.js';
import { setCam, woodTex, glowTex, paperTex, PAL, FONTS, smoother, ramp, clamp01, lerp, rng } from '/engine/src/kit.js';
import { quill, mitten, laceCuff, sleeve, stampPaint, candlestick, shade, OUT, flat, billboard, orbit, LACE } from './_belge_eller.js';
import { SEN, senetPaint, paintClause, paintUnderline, sealPaint, inkTulip } from './_belge_senet.js';

const P = (u, v, y = 0) => [u - SEN.W / 2, y, v - SEN.H / 2];   // paper point -> world
const SEAL = P(SEN.seal.u, SEN.seal.v, .004);
const WRITE0 = .12, WRITE1 = 1.12, UND0 = 1.12, UND1 = 1.4, HIT = .65;
let INK, QUILL, QSHAD, WAX, STAMP, SSHAD, FLAME, GLOW, candleT = 0, inkKey = '', waxKey = '';
const INKK = 1100, INKBOX = { u0: .06, v0: 1.0, w: 1.38, h: .45 };
let clauseW = 1;

export const CUES = [
  { t: WRITE0, k: 'kalem', dur: WRITE1 - WRITE0, v: 'yazi' },
  { t: UND0 + .02, k: 'kalem', dur: .22, v: 'yazi' },
  { t: HIT, k: 'muhur', v: 'muhur' },
];

// a card standing on the table, leaning back by tilt (rad); base = [x, z]
function stand(G, w, h, draw, base, tilt, opts = {}) {
  const m = card(G, w, h, draw, { px: opts.px ?? 400, order: opts.order ?? 20 });
  m.rotation.set(-tilt, opts.yaw ?? 0, 0, 'YXZ');
  m.position.set(base[0], h / 2 * Math.cos(tilt), base[1] - h / 2 * Math.sin(tilt));
  return m;
}

export async function setup(ctx, G) {
  // table: dark wood, warm pool from the candle at the top left
  flat(card(G, 7, 6, (g, w, h) => {
    const k = w / 7; woodTex(g, w, h, { seed: 21, base: '#4a2c16', planks: 7 });
    const cx = (-1.35 + 3.5) * k, cy = (-1.25 + 3.5) * k;
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 3.6 * k); gr.addColorStop(0, 'rgba(255,190,110,.4)'); gr.addColorStop(.35, 'rgba(255,150,70,.12)'); gr.addColorStop(1, 'rgba(0,0,0,.55)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, { px: 150, pos: [0, 0, -.5], order: 1 }));
  // tulip catalog page partly under the contract, a folded letter, coins, wax stick, spectacles
  const page = flat(card(G, .9, 1.15, (g, w, h) => {
    paperTex(g, w, h, { seed: 14, base: '#e6d6b2', edge: .4, stains: 4 }); const k = w / .9;
    inkTulip(g, w * .5, h * .42, k * .28); g.fillStyle = SEN.ink; g.font = `700 ${k * .07}px ${FONTS.script}`; g.textAlign = 'center'; g.fillText('Semper Augustus', w / 2, h * .86);
  }, { px: 400, pos: [-1.2, .001, -.45], order: 3 })); page.rotation.z = .22;
  const letter = flat(card(G, .8, .55, (g, w, h) => {
    paperTex(g, w, h, { seed: 15, base: '#e8dab8', edge: .35, stains: 3 });
    g.strokeStyle = 'rgba(90,60,30,.35)'; g.lineWidth = w * .006; g.beginPath(); g.moveTo(0, h * .5); g.lineTo(w, h * .5); g.stroke();
    sealPaint(g, w * .5, h * .5, w * .07, { done: 1, spread: .6, seed: 9 });
  }, { px: 400, pos: [1.15, .001, -1.05], order: 3 })); letter.rotation.z = -.3;
  flat(card(G, .4, .3, (g, w, h) => {
    const R = rng(8); for (let i = 0; i < 6; i++) { const x = w * (.2 + R() * .6), y = h * (.25 + R() * .5), r = w * .09; g.beginPath(); g.ellipse(x, y, r, r * .95, 0, 0, 7); const gr = g.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(1, '#9a6a1c'); g.fillStyle = gr; g.fill(); g.lineWidth = w * .01; g.strokeStyle = OUT; g.stroke(); g.strokeStyle = 'rgba(80,50,10,.5)'; g.beginPath(); g.arc(x, y, r * .65, 0, 7); g.stroke(); }
  }, { px: 500, pos: [-1.15, .002, .62], order: 4 }));
  const stick = flat(card(G, .62, .12, (g, w, h) => {
    g.lineJoin = 'round'; g.beginPath(); g.roundRect(w * .04, h * .2, w * .9, h * .6, h * .15); const gr = g.createLinearGradient(0, h * .2, 0, h * .8); gr.addColorStop(0, '#e0503e'); gr.addColorStop(.5, '#a01c16'); gr.addColorStop(1, '#5a0c0a'); g.fillStyle = gr; g.fill(); g.lineWidth = h * .06; g.strokeStyle = OUT; g.stroke();
    g.fillStyle = '#2a0806'; g.beginPath(); g.roundRect(w * .04, h * .2, w * .07, h * .6, h * .1); g.fill();
  }, { px: 500, pos: [1.0, .002, 1.0], order: 4 })); stick.rotation.z = .5;
  // paper shadow + the contract
  flat(card(G, 1.62, 2.12, (g, w, h) => { g.filter = `blur(${w * .015}px)`; g.fillStyle = 'rgba(10,5,2,.55)'; g.fillRect(w * .05, h * .05, w * .9, h * .9); g.filter = 'none'; }, { px: 120, pos: [.035, .0012, .04], order: 5 }));
  flat(card(G, SEN.W, SEN.H, (g, w, h) => senetPaint(g, w, h, { seed: 3, light: [-.1, -.15] }), { px: 900, pos: [0, .002, 0], order: 6 }));
  // the clause ink (dynamic)
  INK = flat(card(G, INKBOX.w, INKBOX.h, () => {}, { px: INKK, pos: P(INKBOX.u0 + INKBOX.w / 2, INKBOX.v0 + INKBOX.h / 2, .003), order: 8 }));
  // standing props: candle (main light, top left), inkwell, sand pot
  FLAME = stand(G, .42, 1.1, (g, w, h) => candlestick(g, w, h, candleT, { stem: .58, candleH: .2 }), [-1.35, -1.25], .3, { px: 300, order: 20 });
  GLOW = card(G, 2.4, 2.4, (g, w, h) => glowTex(g, w, h, '255,182,90', .08), { px: 64, pos: [-1.35, .86, -1.55], add: true, order: 50 });
  const g2 = card(G, .35, .35, (g, w, h) => glowTex(g, w, h, '255,230,170', .3), { px: 100, pos: [-1.35, .9, -1.53], add: true, order: 51 }); g2.material.color.setScalar(1.5);
  stand(G, .5, .44, (g, w, h) => {
    const cx = w / 2, ow = w * .025; g.lineJoin = 'round';
    const ink = f => { g.fillStyle = f; g.fill(); g.lineWidth = ow; g.strokeStyle = OUT; g.stroke(); };
    const pew = (a, b) => { const gr = g.createLinearGradient(a, 0, b, 0); gr.addColorStop(0, '#3a3c42'); gr.addColorStop(.3, '#b8bcc4'); gr.addColorStop(.6, '#6a6e76'); gr.addColorStop(1, '#2a2c30'); return gr; };
    g.beginPath(); g.moveTo(w * .1, h * .92); g.quadraticCurveTo(w * .06, h * .55, w * .3, h * .45); g.lineTo(w * .7, h * .45); g.quadraticCurveTo(w * .94, h * .55, w * .9, h * .92); g.closePath(); ink(pew(w * .1, w * .9));
    g.beginPath(); g.ellipse(cx, h * .45, w * .26, h * .07, 0, 0, 7); ink(pew(w * .2, w * .8));
    g.beginPath(); g.ellipse(cx, h * .45, w * .13, h * .035, 0, 0, 7); ink('#0c0806');
    quill(g, cx + w * .02, h * .46, -1.25, w * .9, { ow });
  }, [1.15, -.4], .45, { px: 400 });
  stand(G, .26, .34, (g, w, h) => {
    const ow = w * .04; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(w * .2, h * .95); g.lineTo(w * .14, h * .3); g.quadraticCurveTo(w * .5, h * .18, w * .86, h * .3); g.lineTo(w * .8, h * .95); g.closePath();
    const gr = g.createLinearGradient(w * .14, 0, w * .86, 0); gr.addColorStop(0, '#5a3a12'); gr.addColorStop(.35, '#e8c070'); gr.addColorStop(1, '#4a2e0c'); g.fillStyle = gr; g.fill(); g.lineWidth = ow; g.strokeStyle = OUT; g.stroke();
    g.beginPath(); g.ellipse(w * .5, h * .27, w * .36, h * .07, 0, 0, 7); g.fillStyle = '#c89a48'; g.fill(); g.stroke();
    g.fillStyle = '#2a1a08'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w * (.36 + i * .07), h * .27, w * .02, 0, 7); g.fill(); }
  }, [1.25, .5], .45, { px: 400 });

  // quill + writing hand (billboard, painted once). Nib at canvas (.2, .44)
  QSHAD = flat(card(G, .9, .3, (g, w, h) => { g.filter = `blur(${h * .12}px)`; g.fillStyle = 'rgba(20,10,4,.5)'; g.beginPath(); g.ellipse(w * .5, h * .5, w * .38, h * .22, 0, 0, 7); g.fill(); g.filter = 'none'; }, { px: 200, pos: [0, .005, 0], order: 9 }));
  QUILL = card(G, 2.2, 2.2, (g, w, h) => {
    const k = w / 2.2, N = [w * .2, h * .44], a = -1.0, L = .82 * k;
    const grip = [N[0] + Math.cos(a) * L * .24, N[1] + Math.sin(a) * L * .24];
    const ha = -2.5, s = .24 * k, W = [grip[0] - Math.cos(ha) * s * .6, grip[1] - Math.sin(ha) * s * .6];
    sleeve(g, [w * 1.05, h * 1.0], W, s * .9, s * .62, '#3a3450', { ow: s * .085, folds: 2, light: 1 });
    quill(g, N[0], N[1], a, L, { ow: k * .01 });
    mitten(g, W[0], W[1], ha, s, '#f6ece2', { pose: 'grip', flip: true, ow: s * .085 });
    laceCuff(g, W, ha, s * .62, { ow: s * .085 });
  }, { px: 420, order: 30 });
  // seal: wax (flat, dynamic), stamp + hand (billboard, dynamic), stamp shadow
  WAX = flat(card(G, .5, .5, () => {}, { px: 700, pos: SEAL, order: 12 }));
  SSHAD = flat(card(G, .6, .6, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(15,6,2,.7)'); gr.addColorStop(.5, 'rgba(15,6,2,.35)'); gr.addColorStop(1, 'rgba(15,6,2,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { px: 100, pos: SEAL, order: 11 }));
  STAMP = card(G, 1.5, 1.7, () => {}, { px: 520, order: 32 });
  // measure the clause width once (paper units)
  const c = document.createElement('canvas').getContext('2d'); c.font = `700 ${SEN.line.size * 100}px ${FONTS.script}`; clauseW = c.measureText(SEN.line.text).width / 100;
}

function paintInk(p, q) {
  const key = p.toFixed(3) + '|' + q.toFixed(3); if (key === inkKey) return; inkKey = key;
  const Pp = INK.userData.paint, g = Pp.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, Pp.w, Pp.h);
  const ox = -INKBOX.u0 * INKK, oy = -INKBOX.v0 * INKK;
  if (p > 0) paintClause(g, INKK, ox, oy, p);
  if (q > 0) paintUnderline(g, INKK, ox, oy, q);
  Pp.tex.needsUpdate = true;
}

// writing progress with tiny pauses at the colon and the space before the year
function writeP(tl) {
  const x = clamp01((tl - WRITE0) / (WRITE1 - WRITE0));
  return clamp01(x + .012 * Math.sin(x * Math.PI * 6));
}

export function frame(tl, ctx, G, info) {
  const t = info.t, cam = ctx.cam;
  candleT = t; FLAME.userData.paint.redraw();
  const fl = 1 + .06 * Math.sin(t * 23) + .04 * Math.sin(t * 37 + 1); GLOW.material.color.setScalar(.9 * fl);
  const yazi = info.v !== 'muhur';
  let look;
  if (yazi) {
    const p = writeP(tl), q = smoother(ramp(tl, UND0, UND1));
    paintInk(p, q);
    WAX.visible = false; STAMP.visible = false; SSHAD.visible = false; QUILL.visible = true; QSHAD.visible = true;
    // camera: slide right with the writing + push in
    // a slow push on the whole clause (~4.4 %/s), a tiny drift with the quill (~11 px/s)
    const x = clamp01(tl / info.dur);
    const L = [-.03 + .015 * x, 0, .12];
    const pos = orbit(L, 1.66 * Math.pow(1.56 / 1.66, x), .92, -.02);
    setCam(cam, { pos, look: L, fov: 35 });
    // the nib: on the front of the ink, small up/down strokes while writing; lifted before / after
    const base = SEN.line, fu = base.u + clauseW * p, fv = base.v - base.size * .32;
    const wob = Math.sin(tl * 70) * .035 * (tl > WRITE0 && tl < WRITE1 ? 1 : 0);
    const inT = smoother(ramp(tl, -.1, WRITE0)), outT = smoother(ramp(tl, WRITE1, info.dur + .1));
    const N = P(fu + (1 - inT) * -.15 + outT * .35, fv + wob - (1 - inT) * .1 - outT * .25, .004 + (1 - inT) * .12 + outT * .3);
    billboard(QUILL, cam, N, -.66, .132, Math.sin(tl * 9) * .02);
    QSHAD.position.set(N[0] + .38, .0045, N[2] + .1); QSHAD.rotation.z = .55; QSHAD.material.opacity = .9 - (N[1] - .004) * 2;
    look = { focus: Math.hypot(pos[0] - L[0], pos[1] - L[1], pos[2] - L[2]), coc: 7, range: .75, nearK: 1.5 };
  } else {
    paintInk(1, 1);
    QUILL.visible = false; QSHAD.visible = false; WAX.visible = true; STAMP.visible = true; SSHAD.visible = true;
    // stamp height above the wax: hover, press down (accelerating), hold, lift away
    const down = ramp(tl, .08, HIT), lift = smoother(ramp(tl, .95, 1.38));
    const hgt = tl < HIT ? .5 * (1 - down * down) + .02 * (1 - ramp(tl, 0, .08)) : .5 * lift * lift * (3 - 2 * lift) * 1.0;
    const press = tl >= HIT ? Math.exp(-(tl - HIT) * 14) : 0;
    const spread = tl < HIT ? 0 : smoother(clamp01((tl - HIT) / .12));
    // camera: closer push, kick on impact
    const x = clamp01(tl / info.dur), k = .8 * smoother(x) + .2 * x;
    const L = [lerp(-.04, .02, k), .02, lerp(.62, .67, k)];
    const pos = orbit(L, lerp(1.32, 1.02, k), lerp(.8, .9, k), lerp(.08, -.04, k));
    const f = Math.floor((tl - HIT) * 30 + 1e-6);
    if (f >= 0 && f < 6) { const d = (1 - f / 6) * .012 * (f % 2 ? -1 : 1); pos[1] += d; pos[0] += d * .6; }
    setCam(cam, { pos, look: L, fov: 35 });
    paintWax(tl, spread);
    // stamp billboard: base centre on the wax
    const pitch = Math.asin((pos[1] - SEAL[1]) / Math.hypot(pos[0] - SEAL[0], pos[1] - SEAL[1], pos[2] - SEAL[2]));
    paintStamp(pitch, press, tl >= HIT && tl < 1.05 ? spread * (1 - smoother(ramp(tl, .95, 1.05))) : 0);
    billboard(STAMP, cam, [SEAL[0], SEAL[1] + .012 + hgt, SEAL[2]], -.12, -.45);
    SSHAD.position.set(SEAL[0] + hgt * .5, .0042, SEAL[2] + hgt * .35); const ss = .45 + hgt * 1.6; SSHAD.scale.set(ss, ss, 1); SSHAD.material.opacity = clamp01(1 - hgt * 1.3);
    look = { focus: Math.hypot(pos[0] - L[0], pos[1] - L[1], pos[2] - L[2]), coc: 8, range: .6, nearK: 1.5 };
  }
  return { bg: '#080504', bloom: .7, bloomAt: .9, vignette: .6, vigSize: .95, sat: 1.05, contrast: 1.06, grain: .02, ...look };
}

function paintWax(tl, spread) {
  const done = tl > 1.02 ? 1 : 0, glint = tl > 1.1 ? Math.sin(Math.PI * clamp01((tl - 1.1) / .35)) : 0;
  const key = spread.toFixed(3) + done + glint.toFixed(2); if (key === waxKey) return; waxKey = key;
  const Pp = WAX.userData.paint, g = Pp.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, Pp.w, Pp.h);
  const k = Pp.w / .5;
  sealPaint(g, Pp.w / 2, Pp.h / 2, SEN.seal.r * k, { done, spread, glint });
  Pp.tex.needsUpdate = true;
}

function paintStamp(pitch, press, lip) {
  const Pp = STAMP.userData.paint, g = Pp.g, w = Pp.w, h = Pp.h, k = w / 1.5;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  const bx = w * (.5 - .12 / 1.5), by = h * (.5 + .45 / 1.7), r = SEN.seal.r * k, e = Math.sin(pitch), c = Math.cos(pitch);
  const tops = stampPaint(g, bx, by, r, pitch, { press, tall: 6.2 });
  // the hand round the handle (from the right), black sleeve with lace (the notary)
  const hy = lerp(by, tops.top, .62), s = r * 1.75;
  const W = [bx + s * .74, hy + s * .02];
  sleeve(g, [w * 1.08, -h * .05], W, s * .95, s * .64, '#1e1a22', { ow: s * .085, light: 1 });
  mitten(g, W[0], W[1], Math.PI + .05, s, '#f0d6bc', { pose: 'grip', flip: true, ow: s * .085 });
  laceCuff(g, W, Math.atan2(W[1] + h * .05, W[0] - w * 1.08), s * .64, { ow: s * .085 });
  // squeezed wax bulging in front of the stamp's foot
  if (lip > 0) {
    const ro = r * (.8 + .68 * lip) * 1.02, ri = r * .97;
    g.beginPath(); g.ellipse(bx, by, ro, ro * e, 0, 0, Math.PI); g.ellipse(bx, by - r * .05 * lip, ri, ri * e, 0, Math.PI, 0, true); g.closePath();
    const gr = g.createLinearGradient(0, by, 0, by + ro * e); gr.addColorStop(0, '#d8483c'); gr.addColorStop(1, '#7a1210'); g.fillStyle = gr; g.fill();
    g.lineWidth = r * .05; g.strokeStyle = 'rgba(60,8,6,.85)'; g.stroke();
    g.strokeStyle = 'rgba(255,200,180,.6)'; g.lineWidth = r * .04; g.beginPath(); g.ellipse(bx, by - r * .02, (ro + ri) / 2, (ro + ri) / 2 * e, 0, Math.PI * .25, Math.PI * .6); g.stroke();
  }
  Pp.tex.needsUpdate = true;
}
