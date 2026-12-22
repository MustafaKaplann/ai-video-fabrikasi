// _belge_senet.js : the tulip contract ("SENET") used by s07 (close-ups) and s08a (passed from hand to hand).
// Paper units: 1.5 wide x 2.0 tall, u right, v down. Painters take k = canvas px per paper unit.
import { paperTex, PAL, FONTS, rng } from '/engine/src/kit.js';
import { tulipMark, OUT, shade } from './_belge_eller.js';

export const SEN = {
  W: 1.5, H: 2.0,
  line: { text: 'Teslim: Yaz 1637', u: .15, v: 1.25, size: .128, under: 'Yaz 1637' },  // the delivery clause (baseline v)
  seal: { u: .75, v: 1.66, r: .09 },
  ink: '#2c1a0e', red: '#b3261e',
};

// fake handwriting: cursive-looking loops along a baseline, words with gaps. x, y = start on the baseline (px), w = line width
export function scribbleLine(g, x, y, w, xh, seed, { col = SEN.ink, lw = xh * .16, alpha = .85 } = {}) {
  const R = rng(seed); g.save(); g.strokeStyle = col; g.globalAlpha = alpha; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  let cx = x;
  while (cx < x + w - xh * 2) {
    const ww = Math.min(x + w - cx, xh * (2.5 + R() * 6)), n = Math.max(2, Math.round(ww / (xh * .95)));
    g.beginPath(); g.moveTo(cx, y);
    for (let i = 0; i < n; i++) {
      const x0 = cx + ww * i / n, x1 = cx + ww * (i + 1) / n, r = R();
      const top = r < .18 ? y - xh * 2.0 : r < .26 ? y + xh * .9 : y - xh * (.75 + R() * .3), d = x1 - x0;
      if (r > .62) { g.quadraticCurveTo(x0 + d * .5, y - xh * (.9 + R() * .3) , x1, y); continue; }
      g.bezierCurveTo(x0 + d * .75, y, x0 + d * 1.05, top, x0 + d * .62, top);
      g.bezierCurveTo(x0 + d * .3, top, x0 + d * .45, y + xh * .1, x1, y);
    }
    g.stroke();
    if (R() < .3) { g.beginPath(); g.arc(cx + ww * (.2 + R() * .6), y - xh * 1.4, lw * .7, 0, 7); g.fillStyle = col; g.fill(); }
    cx += ww + xh * (.9 + R() * .6);
  }
  g.restore();
}

// a flourish signature
export function signature(g, x, y, w, seed, col = SEN.ink) {
  const R = rng(seed); g.save(); g.strokeStyle = col; g.lineWidth = w * .022; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x, y);
  for (let i = 0; i < 6; i++) { const a = x + w * (i + .5) / 6, b = x + w * (i + 1) / 6; g.bezierCurveTo(a, y - w * (.18 + R() * .2), a + w * .1, y + w * .08, b, y - w * .02); }
  g.bezierCurveTo(x + w * 1.1, y - w * .1, x + w * .3, y + w * .14, x - w * .05, y + w * .06);
  g.stroke(); g.restore();
}

// the flamed tulip of the tulip books, ink line + red wash. centre (x, y), s = half height
export function inkTulip(g, x, y, s, { col = SEN.ink, wash = PAL.tulip } = {}) {
  g.save(); g.translate(x, y); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = col; g.lineWidth = s * .05;
  // stem + leaves
  g.beginPath(); g.moveTo(0, -s * .1); g.quadraticCurveTo(s * .08, s * .5, -s * .02, s); g.stroke();
  g.beginPath(); g.moveTo(0, s * .7); g.quadraticCurveTo(-s * .55, s * .45, -s * .42, -s * .05); g.quadraticCurveTo(-s * .25, s * .4, 0, s * .6); g.stroke();
  g.beginPath(); g.moveTo(0, s * .85); g.quadraticCurveTo(s * .5, s * .6, s * .45, s * .2); g.quadraticCurveTo(s * .25, s * .55, 0, s * .75); g.stroke();
  // cup
  const cup = () => { g.beginPath(); g.moveTo(-s * .4, -s * .75); g.quadraticCurveTo(-s * .5, -s * .05, 0, -s * .08); g.quadraticCurveTo(s * .5, -s * .05, s * .4, -s * .75);
    g.lineTo(s * .22, -s * .5); g.lineTo(s * .1, -s * .95); g.lineTo(0, -s * .58); g.lineTo(-s * .1, -s * .95); g.lineTo(-s * .22, -s * .5); g.closePath(); };
  cup(); g.fillStyle = 'rgba(250,240,220,.6)'; g.fill();
  g.save(); cup(); g.clip(); g.strokeStyle = wash; g.globalAlpha = .75; g.lineWidth = s * .07;
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * s * .11, -s * .1); g.quadraticCurveTo(i * s * .16, -s * .5, i * s * .09, -s * 1.0); g.stroke(); }
  g.restore(); cup(); g.strokeStyle = col; g.lineWidth = s * .05; g.stroke();
  g.restore();
}

// the contract. opts: written (paint the delivery clause), under (0..1 of the red underline), seal (paint the pressed seal)
export function senetPaint(g, w, h, { seed = 3, written = false, under = 0, seal = false, light = [.0, .0] } = {}) {
  const k = w / SEN.W;
  paperTex(g, w, h, { seed, base: '#efe2c2', edge: .32, stains: 5 });
  // candle light from one corner, falling off
  const lg = g.createRadialGradient(light[0] * w, light[1] * h, 0, light[0] * w, light[1] * h, Math.hypot(w, h) * 1.05);
  lg.addColorStop(0, 'rgba(255,214,150,.12)'); lg.addColorStop(.6, 'rgba(60,30,10,.05)'); lg.addColorStop(1, 'rgba(40,20,6,.32)'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
  // ruled double border
  g.strokeStyle = 'rgba(70,40,18,.55)'; g.lineWidth = k * .006; g.strokeRect(k * .07, k * .07, w - k * .14, h - k * .14);
  g.lineWidth = k * .003; g.strokeRect(k * .09, k * .09, w - k * .18, h - k * .18);
  // tulip sketch (top left) + heading + place/date
  inkTulip(g, k * .3, k * .3, k * .17);
  g.fillStyle = SEN.ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = `700 ${k * .15}px ${FONTS.book}`; g.letterSpacing = `${k * .03}px`; g.fillText('SENET', w / 2 + k * .02, k * .3); g.letterSpacing = '0px';
  g.strokeStyle = SEN.ink; g.lineWidth = k * .006; g.lineCap = 'round';
  g.beginPath(); g.moveTo(w / 2 - k * .3, k * .35); g.bezierCurveTo(w / 2 - k * .1, k * .32, w / 2 + k * .1, k * .38, w / 2 + k * .3, k * .345); g.stroke();
  g.textAlign = 'right'; g.font = `700 ${k * .068}px ${FONTS.script}`; g.fillText('Haarlem, Ocak 1637', w - k * .14, k * .47);
  // body: fake handwriting
  for (let i = 0; i < 7; i++) { const lw = i === 6 ? .65 : 1.2 - (i % 3 === 2 ? .1 : 0); scribbleLine(g, k * (i === 0 ? .24 : .14), k * (.6 + i * .082), k * lw, k * .026, seed * 31 + i); }
  if (written) paintClause(g, k, 0, 0, 1);
  if (under > 0) paintUnderline(g, k, 0, 0, under);
  // signatures + captions
  signature(g, k * .16, k * 1.8, k * .4, seed + 5); signature(g, k * .96, k * 1.79, k * .38, seed + 9);
  g.fillStyle = 'rgba(44,26,14,.8)'; g.font = `700 ${k * .05}px ${FONTS.script}`; g.textAlign = 'left';
  g.fillText('Alıcı', k * .2, k * 1.9); g.textAlign = 'right'; g.fillText('Satıcı', w - k * .18, k * 1.9);
  g.strokeStyle = 'rgba(44,26,14,.5)'; g.lineWidth = k * .004; g.beginPath(); g.moveTo(k * .14, k * 1.83); g.lineTo(k * .58, k * 1.83); g.moveTo(w - k * .58, k * 1.83); g.lineTo(w - k * .14, k * 1.83); g.stroke();
  if (seal) sealPaint(g, SEN.seal.u * k, SEN.seal.v * k, SEN.seal.r * k, { done: 1, spread: 1 });
}

// the delivery clause, revealed left to right up to p (0..1) with a slanted front. ox, oy = paper origin in px. returns the front point
export function paintClause(g, k, ox, oy, p, { wet = 0 } = {}) {
  const L = SEN.line; g.save();
  g.font = `700 ${k * L.size}px ${FONTS.script}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const x0 = ox + L.u * k, y0 = oy + L.v * k, W = g.measureText(L.text).width;
  const fx = x0 + W * p, sl = k * L.size * .35;
  if (p < 1) { g.beginPath(); g.moveTo(x0 - k * .05, y0 - k * L.size * 1.3); g.lineTo(fx + sl, y0 - k * L.size * 1.3); g.lineTo(fx - sl * .5, y0 + k * L.size * .6); g.lineTo(x0 - k * .05, y0 + k * L.size * .6); g.closePath(); g.clip(); }
  g.fillStyle = wet ? '#140a04' : SEN.ink; g.fillText(L.text, x0, y0);
  g.restore();
  return { x: fx, y: y0 - k * L.size * .3, x0, y0, W };
}
// red underline under "Yaz 1637": two quick strokes, drawn up to q (0..1)
export function paintUnderline(g, k, ox, oy, q) {
  const L = SEN.line; g.save();
  g.font = `700 ${k * L.size}px ${FONTS.script}`;
  const x0 = ox + L.u * k, y0 = oy + L.v * k, xa = x0 + g.measureText(L.text.slice(0, L.text.length - L.under.length)).width - k * .02, xb = x0 + g.measureText(L.text).width + k * .02;
  g.strokeStyle = SEN.red; g.lineCap = 'round'; g.lineJoin = 'round';
  const strokes = [[xa, xb, y0 + k * .05, k * .014], [xa + (xb - xa) * .08, xb - (xb - xa) * .12, y0 + k * .085, k * .01]];
  strokes.forEach(([a, b, y, lw], i) => {
    const qq = Math.max(0, Math.min(1, q * 1.6 - i * .6)); if (qq <= 0) return;
    g.lineWidth = lw; g.beginPath();
    const n = 24; for (let j = 0; j <= Math.round(n * qq); j++) { const t = j / n, x = a + (b - a) * t, yy = y + Math.sin(t * 7 + i) * k * .006 - t * k * .012; j ? g.lineTo(x, yy) : g.moveTo(x, yy); }
    g.stroke();
  });
  g.restore();
}

// red wax: a puddle (done 0) or the pressed seal with a tulip emboss (done 1). spread 0..1 = squeezed out by the stamp
export function sealPaint(g, x, y, r, { done = 0, spread = 0, seed = 4, glint = 0 } = {}) {
  const R = rng(seed), rw = r * (.8 + .68 * spread);
  g.save(); g.translate(x, y); g.lineJoin = 'round';
  // shadow
  g.fillStyle = 'rgba(40,10,5,.35)'; g.beginPath(); g.ellipse(r * .06, r * .1, rw * 1.08, rw * 1.04, 0, 0, 7); g.fill();
  // irregular outer blob
  g.beginPath(); const n = 22, off = []; for (let i = 0; i < n; i++) off.push(1 + (R() - .5) * (.1 + .16 * spread));
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, rr = rw * off[i % n]; i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath();
  const gr = g.createRadialGradient(-rw * .3, -rw * .35, rw * .05, 0, 0, rw * 1.1); gr.addColorStop(0, '#e0544a'); gr.addColorStop(.5, '#b01e18'); gr.addColorStop(1, '#6a0f0c');
  g.fillStyle = gr; g.fill(); g.lineWidth = r * .05; g.strokeStyle = 'rgba(60,8,6,.8)'; g.stroke();
  if (done > 0) {
    // flat stamped disc with a raised rim, tulip emboss (light from top left)
    g.globalAlpha = done;
    g.beginPath(); g.arc(0, 0, r * .98, 0, 7); const dg = g.createRadialGradient(0, 0, r * .2, 0, 0, r); dg.addColorStop(0, '#a01a14'); dg.addColorStop(1, '#8a1410'); g.fillStyle = dg; g.fill();
    g.lineWidth = r * .12; g.strokeStyle = '#c4322a'; g.beginPath(); g.arc(-r * .02, -r * .02, r * .96, Math.PI * .75, Math.PI * 1.9); g.stroke();
    g.strokeStyle = '#5a0a08'; g.beginPath(); g.arc(r * .02, r * .02, r * .96, -Math.PI * .1, Math.PI * .75); g.stroke();
    // dotted border ring
    g.fillStyle = '#6a0e0b'; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * r * .78, Math.sin(a) * r * .78, r * .035, 0, 7); g.fill(); }
    // emboss: dark offset (shadow) then light offset (lit edge), then the face
    g.save(); g.translate(r * .035, r * .045); g.strokeStyle = '#5a0a08'; tulipMark(g, r * .5, { lw: r * .13 }); g.restore();
    g.save(); g.translate(-r * .03, -r * .035); g.strokeStyle = '#f07a6a'; tulipMark(g, r * .5, { lw: r * .1 }); g.restore();
    g.strokeStyle = '#b8241d'; tulipMark(g, r * .5, { lw: r * .085 });
    g.globalAlpha = 1;
  } else {
    // glossy dome highlight
    g.fillStyle = 'rgba(255,190,170,.55)'; g.beginPath(); g.ellipse(-rw * .32, -rw * .38, rw * .28, rw * .13, -.6, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,230,220,.8)'; g.beginPath(); g.arc(-rw * .42, -rw * .42, rw * .06, 0, 7); g.fill();
  }
  if (glint > 0) { g.globalCompositeOperation = 'lighter'; const gg = g.createRadialGradient(-r * .4, -r * .45, 0, -r * .4, -r * .45, r * .5); gg.addColorStop(0, `rgba(255,220,200,${.6 * glint})`); gg.addColorStop(1, 'rgba(255,200,180,0)'); g.fillStyle = gg; g.fillRect(-r, -r, r * 2, r * 2); }
  g.restore();
}
