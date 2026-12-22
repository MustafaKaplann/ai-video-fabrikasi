// kit.js : the shared pieces of the money-story style. Painters (g, w, h) for textures, 2D overlay pieces drawn in
// 1920 x 1080 space after the post pass, and timing helpers. Every shot of every story uses these, so the look holds.
//
// Our own signs (NOT the reference channel's):
//   * hero glow = warm amber (#ffb648 .. #ffe2a0), never green
//   * typed cards = Segoe Print Bold, cream on black
//   * name label = a torn cream paper strip with a red wax seal (not a dark box with a coloured line)
//   * hang tag = kraft paper tag on a string
//   * chapter card = small amber "1. BÖLÜM" + big cream title, appears at once
import { lerp, clamp01, ease, smoother, ramp, rng, mix } from './layer.js';
export { lerp, clamp01, ease, smoother, ramp, rng, mix };

export const FONTS = { card: "'Segoe Print'", script: "'Segoe Script'", ink: "'Ink Free'", ui: 'Bahnschrift', serif: 'Georgia', book: "'Bookman Old Style'" };
export async function loadFonts() {
  await Promise.all(["700 64px 'Segoe Print'", "400 64px 'Segoe Print'", "700 64px 'Segoe Script'", "400 64px 'Ink Free'", '700 64px Bahnschrift', '400 64px Bahnschrift',
    '700 64px Georgia', "700 64px 'Bookman Old Style'"].map(f => document.fonts.load(f, 'ĞğŞşİıÇçÖöÜüÂâ')));
}
export const PAL = {
  amber: '#ffb648', amberHot: '#ffe2a0', amberDeep: '#e07a1c', tulip: '#d8453a', tulipDark: '#8e2420',
  night: '#141a2e', nightDeep: '#0b0e1a', ink: '#1b1411', paper: '#eadcbe', paperDark: '#c9b58e', kraft: '#c49a62',
  wood: '#5a3a24', woodDark: '#33200f', candle: '#ffcf7a', cream: '#f3ead8', steel: '#3a4458', screen: '#ffd08a',
};

// ---------------------------------------------------------------- texture painters
// aged paper: base colour, fibres, soft stains, darker edges
export function paperTex(g, w, h, { seed = 1, base = PAL.paper, edge = .35, stains = 6, lines = 0 } = {}) {
  const R = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < stains; i++) {
    const x = R() * w, y = R() * h, r = (.08 + R() * .25) * Math.max(w, h), gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(120,80,30,${.05 + R() * .06})`); gr.addColorStop(1, 'rgba(120,80,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
  g.strokeStyle = 'rgba(90,60,30,.06)'; g.lineWidth = Math.max(1, w / 900);
  for (let i = 0; i < 160; i++) { const x = R() * w, y = R() * h, l = (5 + R() * 30) * w / 1000; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * (R() - .5), y + l * (R() - .5)); g.stroke(); }
  if (lines) { g.strokeStyle = 'rgba(60,40,20,.12)'; for (let i = 1; i < lines; i++) { g.beginPath(); g.moveTo(w * .06, h * i / lines); g.lineTo(w * .94, h * i / lines); g.stroke(); } }
  const ev = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .75);
  ev.addColorStop(0, 'rgba(80,45,15,0)'); ev.addColorStop(1, `rgba(80,45,15,${edge})`); g.fillStyle = ev; g.fillRect(0, 0, w, h);
}
// radial glow (use as an additive card; colour above 1 via material.color.setScalar for bloom)
export function glowTex(g, w, h, rgb = '255,182,72', core = .22) {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.min(w, h) / 2);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(core, `rgba(${rgb},.55)`); gr.addColorStop(.6, `rgba(${rgb},.12)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
// planks / table wood
export function woodTex(g, w, h, { seed = 2, base = PAL.wood, planks = 5, vertical = false } = {}) {
  const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  const n = planks, L = vertical ? w : h;
  for (let i = 0; i < n; i++) {
    const a = i / n * L, b = (i + 1) / n * L, k = .9 + R() * .2;
    g.fillStyle = mix(base, k > 1 ? '#8a5a34' : '#24140a', Math.abs(k - 1) * 1.6);
    vertical ? g.fillRect(a, 0, b - a, h) : g.fillRect(0, a, w, b - a);
    g.strokeStyle = 'rgba(20,10,4,.25)'; g.lineWidth = Math.max(1, L / 400);
    for (let j = 0; j < 6; j++) { g.beginPath(); const o = a + (b - a) * (.15 + .7 * R()); vertical ? (g.moveTo(o, 0), g.bezierCurveTo(o + 6, h * .3, o - 6, h * .6, o + 3, h)) : (g.moveTo(0, o), g.bezierCurveTo(w * .3, o + 6, w * .6, o - 6, w, o + 3)); g.stroke(); }
    g.fillStyle = 'rgba(10,5,2,.45)'; vertical ? g.fillRect(b - L / 300, 0, L / 300, h) : g.fillRect(0, b - L / 300, w, L / 300);
  }
}
// blackboard with an optional chalk text (Ink Free)
export function chalkTex(g, w, h, text = '', { size = .28, col = '#f2efe6' } = {}) {
  g.fillStyle = '#20261f'; g.fillRect(0, 0, w, h);
  const R = rng(4); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(230,230,220,${R() * .05})`; g.beginPath(); g.ellipse(R() * w, R() * h, w * .2 * R(), h * .05, R(), 0, 7); g.fill(); }
  g.strokeStyle = '#5a3a24'; g.lineWidth = h * .06; g.strokeRect(0, 0, w, h);
  if (text) { g.fillStyle = col; g.font = `400 ${h * size}px ${FONTS.ink}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2); }
}

// ---------------------------------------------------------------- hero objects (painted)
// tulip bulb: teardrop, papery brown tunic peeled at one side, cream flesh, root plate. glow 0..1 lights it from inside.
export function bulbPaint(g, w, h, { glow = 1, sprout = 0 } = {}) {
  const cx = w / 2, cy = h * .58, s = Math.min(w, h) * .3;
  if (glow > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(cx, cy, 0, cx, cy, s * 1.6); gr.addColorStop(0, `rgba(255,190,90,${.55 * glow})`); gr.addColorStop(.4, `rgba(255,150,50,${.18 * glow})`); gr.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore(); }
  // roots
  g.strokeStyle = '#d9c7a0'; g.lineWidth = s * .05; g.lineCap = 'round';
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(cx + i * s * .1, cy + s * .82); g.quadraticCurveTo(cx + i * s * .16, cy + s * 1.05, cx + i * s * .2 + (i % 2) * s * .05, cy + s * 1.2); g.stroke(); }
  // onion-like: pointed tip, wide shoulders low down, flat root plate
  const body = () => { g.beginPath(); g.moveTo(cx + s * .04, cy - s * 1.42); g.bezierCurveTo(cx + s * .3, cy - s * 1.05, cx + s * 1.18, cy - s * .55, cx + s * 1.1, cy + s * .3); g.quadraticCurveTo(cx + s * .95, cy + s * .86, cx, cy + s * .86); g.quadraticCurveTo(cx - s * .95, cy + s * .86, cx - s * 1.1, cy + s * .3); g.bezierCurveTo(cx - s * 1.18, cy - s * .55, cx - s * .25, cy - s * 1.05, cx + s * .04, cy - s * 1.42); g.closePath(); };
  // flesh (cream, glowing)
  body(); const fg = g.createRadialGradient(cx - s * .3, cy - s * .1, s * .1, cx, cy, s * 1.25);
  fg.addColorStop(0, mix('#f8f0dc', '#fff6de', glow)); fg.addColorStop(1, mix('#dccaa2', '#ffd892', glow * .6)); g.fillStyle = fg; g.fill();
  // papery tunic: covers the right side, torn jagged edge, fibres
  g.save(); body(); g.clip();
  g.beginPath(); g.moveTo(cx - s * .05, cy - s * 1.5);
  for (let i = 0; i <= 10; i++) { const k = i / 10, y = cy - s * 1.45 + k * s * 2.4, x = cx - s * (.1 + .55 * Math.sin(k * Math.PI)) + (i % 2 ? s * .09 : -s * .05); g.lineTo(x, y); }
  g.lineTo(cx + s * 1.3, cy + s * 1.0); g.lineTo(cx + s * 1.3, cy - s * 1.5); g.closePath();
  const tg = g.createLinearGradient(cx - s * .6, cy - s, cx + s, cy + s); tg.addColorStop(0, '#d39a5a'); tg.addColorStop(.45, '#b06a34'); tg.addColorStop(1, '#6e3818'); g.fillStyle = tg; g.fill();
  g.strokeStyle = 'rgba(70,30,8,.4)'; g.lineWidth = s * .025; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(cx + i * s * .16 - s * .05, cy - s * 1.35 + i * s * .06); g.quadraticCurveTo(cx + s * .25 + i * s * .17, cy, cx + i * s * .15, cy + s * .9); g.stroke(); }
  g.strokeStyle = 'rgba(255,225,170,.35)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(cx + s * (.1 + i * .2), cy - s * 1.1 + i * s * .1); g.quadraticCurveTo(cx + s * (.35 + i * .2), cy - s * .1, cx + s * (.2 + i * .18), cy + s * .7); g.stroke(); }
  g.restore();
  // root plate
  g.fillStyle = '#e8dcbc'; g.beginPath(); g.ellipse(cx, cy + s * .84, s * .38, s * .09, 0, 0, 7); g.fill();
  body(); g.lineWidth = s * .07; g.strokeStyle = '#1b1411'; g.stroke();
  // highlight
  g.fillStyle = `rgba(255,250,235,${.35 + .4 * glow})`; g.beginPath(); g.ellipse(cx - s * .45, cy - s * .35, s * .1, s * .3, .3, 0, 7); g.fill();
  if (sprout > 0) { g.strokeStyle = '#6a8a3a'; g.lineWidth = s * .12; g.beginPath(); g.moveTo(cx, cy - s * 1.4); g.quadraticCurveTo(cx + s * .1, cy - s * (1.4 + sprout * .5), cx + s * .05, cy - s * (1.4 + sprout)); g.stroke(); }
}
// our AI chip: dark package, gold pins, an amber die whose circuit lines open like tulip petals (the rhyme of the film)
export function chipPaint(g, w, h, { glow = 1, pins = 14 } = {}) {
  const s = Math.min(w, h) * .36, cx = w / 2, cy = h / 2;
  if (glow > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(cx, cy, 0, cx, cy, s * 1.35); gr.addColorStop(0, `rgba(255,190,90,${.5 * glow})`); gr.addColorStop(.45, `rgba(255,150,50,${.15 * glow})`); gr.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore(); }
  g.fillStyle = '#c9a050'; g.strokeStyle = '#1b1411'; g.lineWidth = s * .02;
  for (let i = 0; i < pins; i++) { const o = -s * .85 + (i + .5) / pins * s * 1.7, pw = s * .07, pl = s * .22;
    for (const [x, y, ww, hh] of [[cx + o - pw / 2, cy - s - pl, pw, pl], [cx + o - pw / 2, cy + s, pw, pl], [cx - s - pl, cy + o - pw / 2, pl, pw], [cx + s, cy + o - pw / 2, pl, pw]]) { g.fillRect(x, y, ww, hh); g.strokeRect(x, y, ww, hh); } }
  g.beginPath(); g.roundRect(cx - s, cy - s, s * 2, s * 2, s * .12); g.fillStyle = '#2a2622'; g.fill(); g.lineWidth = s * .06; g.stroke();
  g.beginPath(); g.roundRect(cx - s * .9, cy - s * .9, s * 1.8, s * 1.8, s * .08); g.strokeStyle = '#4a423a'; g.lineWidth = s * .03; g.stroke();
  const d = s * .55; g.beginPath(); g.roundRect(cx - d, cy - d, d * 2, d * 2, d * .1);
  const dg = g.createRadialGradient(cx, cy, 0, cx, cy, d * 1.4); dg.addColorStop(0, mix('#c88a3a', '#fff0c8', glow)); dg.addColorStop(1, mix('#7a4a1c', '#ffb648', glow)); g.fillStyle = dg; g.fill();
  g.strokeStyle = '#1b1411'; g.lineWidth = s * .04; g.stroke();
  // petal circuit
  g.save(); g.translate(cx, cy); g.strokeStyle = `rgba(120,60,10,${.5 + .2 * (1 - glow)})`; g.lineWidth = s * .018;
  for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(d * .25, -d * .2, d * .3, -d * .7, 0, -d * .85); g.bezierCurveTo(-d * .3, -d * .7, -d * .25, -d * .2, 0, 0); g.stroke(); }
  g.restore();
}
// candle (stick + flicker flame). t drives the flicker. Paint into a card; add a glowTex card behind for the light.
export function candlePaint(g, w, h, t = 0) {
  const cx = w / 2, base = h * .98, cw = w * .22, top = h * .45;
  g.fillStyle = '#efe4c8'; g.beginPath(); g.roundRect(cx - cw / 2, top, cw, base - top, cw * .2); g.fill(); g.strokeStyle = '#1b1411'; g.lineWidth = w * .025; g.stroke();
  g.fillStyle = 'rgba(255,240,200,.6)'; g.fillRect(cx - cw * .35, top + h * .02, cw * .15, (base - top) * .8);
  const fl = 1 + .08 * Math.sin(t * 23) + .05 * Math.sin(t * 37 + 1), sw = Math.sin(t * 5.3) * w * .02;
  const fh = h * .3 * fl, fy = top - h * .02;
  const fg = g.createRadialGradient(cx + sw, fy - fh * .35, 0, cx + sw, fy - fh * .35, fh * .7); fg.addColorStop(0, '#fffbe8'); fg.addColorStop(.5, '#ffd27a'); fg.addColorStop(1, 'rgba(255,140,40,0)');
  g.fillStyle = fg; g.beginPath(); g.moveTo(cx, fy); g.quadraticCurveTo(cx - w * .14, fy - fh * .4, cx + sw, fy - fh); g.quadraticCurveTo(cx + w * .14, fy - fh * .4, cx, fy); g.fill();
}

// ---------------------------------------------------------------- overlay pieces (1920 x 1080 space, after post)
// typed card: black screen, one line typed in tl in [start, start + dur], then held. Returns the number of visible chars.
const KB = () => globalThis.__KADRAJ || { BW: 1920, BH: 1080 };  // kadraj (main.js)
export function typeCard(g, text, tl, { start = .1, dur = 1.3, size = 112, y = KB().BH / 2, col = '#f3ead8' } = {}) {
  g.fillStyle = '#000'; g.fillRect(0, 0, KB().BW, KB().BH);
  const n = Math.round(clamp01((tl - start) / dur) * text.length);
  g.font = `700 ${size}px ${FONTS.card}`; g.textBaseline = 'middle';
  const full = g.measureText(text).width, x0 = KB().BW / 2 - full / 2;
  g.fillStyle = col; g.textAlign = 'left'; g.fillText(text.slice(0, n), x0, y);
  return n;
}
// times (relative to the card start) at which each character appears: for typing ticks in the mix
export function typeTimes(text, { start = .3, dur = 1.3 } = {}) {
  const out = []; for (let i = 1; i <= text.length; i++) if (text[i - 1] !== ' ') out.push(start + (i - .5) / text.length * dur); return out;
}
// chapter card: appears at once (no typing), small amber number line + big cream title + a hand-drawn underline
export function chapterCard(g, num, title, tl) {
  g.fillStyle = '#000'; g.fillRect(0, 0, KB().BW, KB().BH);
  g.save(); g.translate(KB().BW / 2, KB().BH / 2);          // static: the reference's chapter card does not move
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 44px ${FONTS.ui}`; g.letterSpacing = '12px'; g.fillStyle = PAL.amber; g.fillText(num, 0, -118);
  g.letterSpacing = '0px'; g.font = `700 138px ${FONTS.card}`; g.fillStyle = PAL.cream; g.fillText(title, 0, 10);
  const w = g.measureText(title).width; g.strokeStyle = PAL.amber; g.lineWidth = 5; g.lineCap = 'round';
  g.lineWidth = 6; g.beginPath(); g.moveTo(-w * .42, 112); g.bezierCurveTo(-w * .1, 104, w * .15, 120, w * .42, 108); g.stroke();
  g.restore();
}
// name label: torn cream paper strip + red wax seal. Slides in over .25 s from tl = 0. side: 'left' | 'right'
export function nameLabel(g, name, sub, x, y, tl, { side = 'left', a = 1 } = {}) {
  const k = smoother(clamp01(tl / .28)); if (k <= 0) return;
  g.save(); g.globalAlpha = a * Math.min(1, k * 1.5);
  g.translate(x + (1 - k) * (side === 'left' ? -60 : 60), y); g.rotate(-.025);
  g.font = `700 46px ${FONTS.script}`; const tw = g.measureText(name).width; g.font = `700 21px ${FONTS.ui}`; const sw = g.measureText(sub || '').width + 30;
  const W = Math.max(tw, sw) + 120, H = 104, R = rng(name.length * 7 + 3);
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
  g.beginPath(); g.moveTo(0, 0);
  for (let i = 1; i <= 24; i++) g.lineTo(W * i / 24, (R() - .5) * 6);
  for (let i = 1; i <= 6; i++) g.lineTo(W + (R() - .5) * 10, H * i / 6);
  for (let i = 23; i >= 0; i--) g.lineTo(W * i / 24, H + (R() - .5) * 6);
  g.closePath(); g.fillStyle = '#efe3c6'; g.fill(); g.shadowColor = 'transparent';
  const pg = g.createLinearGradient(0, 0, 0, H); pg.addColorStop(0, 'rgba(255,255,255,.18)'); pg.addColorStop(1, 'rgba(120,80,30,.18)'); g.fillStyle = pg; g.fill();
  // wax seal with a tulip emboss
  g.fillStyle = '#a8231d'; g.beginPath(); for (let i = 0; i <= 18; i++) { const an = i / 18 * Math.PI * 2, r = 34 + (i % 2) * 4; g.lineTo(Math.cos(an) * r, H / 2 + Math.sin(an) * r); } g.fill();
  g.fillStyle = '#7e1712'; g.beginPath(); g.arc(0, H / 2, 25, 0, 7); g.fill();
  g.strokeStyle = '#d9574d'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, H / 2 + 14); g.lineTo(0, H / 2 + 2); g.moveTo(-9, H / 2 - 2); g.quadraticCurveTo(-10, H / 2 - 16, -3, H / 2 - 14); g.lineTo(0, H / 2 - 6); g.lineTo(3, H / 2 - 14); g.quadraticCurveTo(10, H / 2 - 16, 9, H / 2 - 2); g.quadraticCurveTo(0, H / 2 + 4, -9, H / 2 - 2); g.stroke();
  g.textBaseline = 'middle'; g.textAlign = 'left';
  g.fillStyle = '#2a1a10'; g.font = `700 46px ${FONTS.script}`; g.fillText(name, 54, sub ? 40 : H / 2);
  if (sub) { g.fillStyle = '#7a5a3a'; g.font = `700 21px ${FONTS.ui}`; g.letterSpacing = '4px'; g.fillText(sub, 58, 80); g.letterSpacing = '0px'; }
  g.restore();
}
// hang tag: kraft tag on a string from an anchor above. Draw into a texture (g, w, h space) or onto the overlay.
//   x, y = tag centre; ax, ay = where the string is tied (null: no string); rot in radians
export function hangTag(g, text, x, y, { w = 240, h = 120, rot = -.06, ax = null, ay = null, sub = '', col = PAL.kraft, ink = '#2a1a10', font = FONTS.ink, size } = {}) {
  if (ax != null) { g.strokeStyle = '#e8dcc0'; g.lineWidth = Math.max(2, w * .012); g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + x - w / 2) / 2, (ay + y) / 2 + h * .2, x - w * .38 * Math.cos(rot), y - w * .38 * Math.sin(rot)); g.stroke(); }
  g.save(); g.translate(x, y); g.rotate(rot);
  g.beginPath(); g.moveTo(-w / 2 + h * .28, -h / 2); g.lineTo(w / 2, -h / 2); g.lineTo(w / 2, h / 2); g.lineTo(-w / 2 + h * .28, h / 2); g.lineTo(-w / 2, h * .22); g.lineTo(-w / 2, -h * .22); g.closePath();
  g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = w * .05; g.shadowOffsetY = w * .02; g.fillStyle = col; g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(60,35,15,.6)'; g.lineWidth = Math.max(1.5, w * .008); g.stroke();
  g.fillStyle = '#efe3c6'; g.beginPath(); g.arc(-w / 2 + h * .2, 0, h * .09, 0, 7); g.fill(); g.stroke();
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fs = size ?? h * (sub ? .34 : .42); g.font = `700 ${fs}px ${font}`;
  g.fillText(text, w * .07, sub ? -h * .13 : 0);
  if (sub) { g.font = `700 ${h * .2}px ${FONTS.ui}`; g.fillStyle = '#6a4a2a'; g.fillText(sub, w * .07, h * .24); }
  g.restore();
}

// ---------------------------------------------------------------- camera / timing helpers
// glide between two camera states with smootherstep; also a constant drift so a shot never stops
//   setCam(cam, { pos, look, fov }) ; camLerp(a, b, k)
export function setCam(cam, s) { cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(...s.look); if (s.roll) cam.rotateZ(s.roll); cam.fov = s.fov ?? cam.fov; cam.updateProjectionMatrix(); }
export function camLerp(a, b, k) {
  const L = (x, y) => x.map((v, i) => lerp(v, y[i], k));
  return { pos: L(a.pos, b.pos), look: L(a.look, b.look), fov: lerp(a.fov ?? 35, b.fov ?? 35, k), roll: lerp(a.roll ?? 0, b.roll ?? 0, k) };
}
// a held shot that keeps moving: push = fov shrink per second (fraction), drift = world units per second
export function hold(s, tl, { push = 0, drift = [0, 0, 0] } = {}) {
  return { pos: s.pos.map((v, i) => v + drift[i] * tl), look: s.look.map((v, i) => v + drift[i] * tl), fov: (s.fov ?? 35) * Math.pow(1 - push, tl), roll: s.roll ?? 0 };
}
