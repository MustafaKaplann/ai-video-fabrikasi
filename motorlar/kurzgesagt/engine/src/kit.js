// kit.js : the drawing grammar of the flat-vector explainer look, in plain Canvas 2D.
// The rules it encodes (measured and read off the reference, see STIL_KITABI.md):
//   * no outlines: shapes are told apart by colour alone
//   * every object = one flat fill + a darker crescent on one side + a lighter crescent or pill on the other
//   * shadows are not black: they lean to the scene's ink colour (deep violet or navy); lights lean to its glow colour
//   * corners are round, ends are pills
//   * light is drawn, not simulated: halos, cones and rays are shapes put there on purpose
// World units are pixels of a 1920 x 1080 frame.
export let W = 1920, H = 1080;
export const TAU = Math.PI * 2;
// kadraj: 'dikey' -> 1080 x 1920 (Reels/Shorts). main.js hikâyeyi yüklemeden önce çağırır; hikâyeler W ve H'yi kullanmalı, 1920/1080 yazmamalı.
export function kadraj(k) { if (k === 'dikey') { W = 1080; H = 1920; } else { W = 1920; H = 1080; } }

// ---------------------------------------------------------------- numbers and timing
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp((t - a) / (b - a));           // 0 before a, 1 after b
export const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const eout = x => 1 - Math.pow(1 - clamp(x), 3);
export const ein = x => Math.pow(clamp(x), 3);
export const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const back = (x, s = 1.7) => { x = clamp(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };   // lands with an overshoot
export const pop = (t, t0, d = .34, s = 1.7) => t < t0 ? 0 : back(seg(t, t0, t0 + d), s);                  // 0 -> 1 pop-in
export const wob = (t, f, ph = 0) => Math.sin(t * f * TAU + ph);
export const hash = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
export function rng(seed) {                                         // small seeded generator: the same film every render
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// ---------------------------------------------------------------- colour
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const hex = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * k)); };
export const rgba = (h, a = 1) => { const c = rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
export const pal = { ink: '#1b0f52', glow: '#fff6c9' };             // a scene sets these: where shadows and lights lean
export const dark = (c, k = .32) => mix(c, pal.ink, k);
export const lite = (c, k = .3) => mix(c, pal.glow, k);
export const lin = (g, x0, y0, x1, y1, ...stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => Array.isArray(s) ? gr.addColorStop(s[0], s[1]) : gr.addColorStop(i / (stops.length - 1), s)); return gr; };
export const rad = (g, x, y, r0, r1, ...stops) => { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach((s, i) => Array.isArray(s) ? gr.addColorStop(s[0], s[1]) : gr.addColorStop(i / (stops.length - 1), s)); return gr; };

// ---------------------------------------------------------------- paths (each returns a function that adds one sub-path)
export const P = {
  circle: (x, y, r) => g => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); },
  ellipse: (x, y, rx, ry, rot = 0) => g => { g.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); g.ellipse(x, y, rx, ry, rot, 0, TAU); },
  rrect: (x, y, w, h, r) => g => g.roundRect(x, y, w, h, typeof r === 'number' ? Math.min(r, w / 2, h / 2) : r),
  pill: (x0, y0, x1, y1, w) => g => {                                // a thick line with round ends, as a filled shape
    const a = Math.atan2(y1 - y0, x1 - x0), r = w / 2;
    g.moveTo(x0 + r * Math.cos(a + Math.PI / 2), y0 + r * Math.sin(a + Math.PI / 2));
    g.arc(x0, y0, r, a + Math.PI / 2, a - Math.PI / 2); g.arc(x1, y1, r, a - Math.PI / 2, a + Math.PI / 2); g.closePath();
  },
  poly: (pts, r = 0) => g => {                                        // polygon with rounded corners
    const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const s = m(pts[n - 1], pts[0]); g.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], e = m(p, q); const rr = Array.isArray(r) ? r[i] : r; g.arcTo(p[0], p[1], e[0], e[1], rr); g.lineTo(e[0], e[1]); }
    g.closePath();
  },
  blob: (pts, k = 1) => g => {                                        // smooth closed curve through the points
    const n = pts.length; g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k / 6, p1[1] + (p2[1] - p0[1]) * k / 6, p2[0] - (p3[0] - p1[0]) * k / 6, p2[1] - (p3[1] - p1[1]) * k / 6, p2[0], p2[1]);
    }
    g.closePath();
  },
  curve: (pts, k = 1) => g => {                                       // smooth open curve through the points (for strokes)
    const n = pts.length; g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k / 6, p1[1] + (p2[1] - p0[1]) * k / 6, p2[0] - (p3[0] - p1[0]) * k / 6, p2[1] - (p3[1] - p1[1]) * k / 6, p2[0], p2[1]);
    }
  },
  join: (...ps) => g => ps.forEach(p => p(g)),
};
export const fill = (g, p, style) => { g.beginPath(); p(g); g.fillStyle = style; g.fill(); };
export const stroke = (g, p, style, w, cap = 'round') => { g.beginPath(); p(g); g.strokeStyle = style; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.stroke(); };
export const clipTo = (g, p, fn) => { g.save(); g.beginPath(); p(g); g.clip(); fn(g); g.restore(); };

// crescent: the part of shape p that a copy of p, pushed away by (dx, dy), does not cover. This is the hard-edged
// shadow (or light) band that follows the contour. Call it inside a clip of p.
function crescent(g, p, dx, dy, c) {
  g.beginPath(); g.rect(-9000, -9000, 18000, 18000);
  g.save(); g.translate(-dx, -dy); p(g); g.restore();
  g.fillStyle = c; g.fill('evenodd');
}
// solid: one object in the house style.
//   fill   colour or gradient
//   dark   [dx, dy, colour]   shadow band on the side (dx, dy) points to        (default colour: dark(fill))
//   lite   [dx, dy, colour]   light band on the side (dx, dy) points to         (default colour: lite(fill))
//   rim    [dx, dy, colour]   a thin second light, usually another hue
//   sheen  [x, y, r, colour, alpha]   soft round light inside the shape
//   gloss  [[x0, y0, x1, y1, w, alpha, colour], ...]   pill highlights
//   inner  g => {}            anything else to draw clipped to the shape
// The bands are cut with an even-odd fill, so p must not overlap itself: a shape built from overlapping sub-paths gets
// holes in its bands. Draw such parts as separate solids.
export function solid(g, p, o) {
  fill(g, p, o.fill);
  if (!(o.dark || o.lite || o.rim || o.sheen || o.gloss || o.inner)) return;
  const base = typeof o.fill === 'string' ? o.fill : (o.base || '#888888');
  g.save(); g.beginPath(); p(g); g.clip();
  if (o.sheen) { const [x, y, r, c, a = .5] = o.sheen; g.fillStyle = rad(g, x, y, 0, r, rgba(c, a), [.55, rgba(c, a * .35)], rgba(c, 0)); g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  if (o.dark) crescent(g, p, o.dark[0], o.dark[1], o.dark[2] || dark(base));
  if (o.lite) crescent(g, p, o.lite[0], o.lite[1], o.lite[2] || lite(base));
  if (o.rim) crescent(g, p, o.rim[0], o.rim[1], o.rim[2] || lite(base, .6));
  if (o.inner) o.inner(g);
  for (const [x0, y0, x1, y1, w, a = .8, c = '#ffffff'] of o.gloss || []) fill(g, P.pill(x0, y0, x1, y1, w), rgba(c, a));
  g.restore();
}

// ---------------------------------------------------------------- light
const FALL = [[0, 1], [.12, .74], [.3, .4], [.5, .17], [.72, .05], [1, 0]];
export function glow(g, x, y, r, c, a = 1, op = 'screen') {            // a halo: light that spills round a source
  const gr = g.createRadialGradient(x, y, 0, x, y, r); for (const [s, k] of FALL) gr.addColorStop(s, rgba(c, a * k));
  g.save(); g.globalCompositeOperation = op; g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
}
export function beam(g, x0, y0, w0, x1, y1, w1, c, a = .5, op = 'screen') {    // a cone of light from (x0, y0) down to (x1, y1)
  const ang = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, cx = Math.cos(ang), sy = Math.sin(ang);
  g.save(); g.globalCompositeOperation = op; g.beginPath();
  g.moveTo(x0 - cx * w0 / 2, y0 - sy * w0 / 2); g.lineTo(x0 + cx * w0 / 2, y0 + sy * w0 / 2); g.lineTo(x1 + cx * w1 / 2, y1 + sy * w1 / 2); g.lineTo(x1 - cx * w1 / 2, y1 - sy * w1 / 2); g.closePath();
  g.fillStyle = lin(g, x0, y0, x1, y1, rgba(c, a), [.6, rgba(c, a * .45)], rgba(c, 0)); g.fill(); g.restore();
}
export function rays(g, x, y, r0, r1, n, c, a = .12, rot = 0, op = 'screen') {  // wedges of light round a centre
  g.save(); g.globalCompositeOperation = op; g.fillStyle = rad(g, x, y, r0, r1, rgba(c, a), rgba(c, 0));
  for (let i = 0; i < n; i++) { const a0 = rot + i * TAU / n, w = TAU / n * (.28 + .16 * hash(i, 3)); g.beginPath(); g.moveTo(x + r0 * Math.cos(a0), y + r0 * Math.sin(a0)); g.arc(x, y, r1, a0 - w / 2, a0 + w / 2); g.closePath(); g.fill(); }
  g.restore();
}
export function backdrop(g, ...stops) { g.fillStyle = lin(g, 0, 0, 0, H, ...stops); g.fillRect(0, 0, W, H); }
export function vignette(g, a = .35, c = '#05021a', r0 = .45, r1 = 1.02) {
  const R = Math.hypot(W, H) / 2; g.fillStyle = rad(g, W / 2, H / 2, R * r0, R * r1, rgba(c, 0), rgba(c, a)); g.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- small things that fill a scene
export function stars(g, seed, n, t, box = [0, 0, W, H], cols = ['#ffffff', '#bfe8ff', '#ffd9f2'], size = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = box[0] + r() * box[2], y = box[1] + r() * box[3], s = (.8 + 2.6 * r() * r()) * size, ph = r() * TAU, f = .15 + r() * .5, c = cols[i % cols.length];
    const tw = .55 + .45 * Math.sin(t * f * TAU + ph);
    g.globalAlpha = (.35 + .65 * r()) * tw; g.fillStyle = c; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}
export function motes(g, seed, n, t, box, c, a = .5, size = 3, drift = [6, -10]) {   // dust that floats: nothing on screen is frozen
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const ph = r() * TAU, sp = .4 + r() * .9, s = size * (.4 + r());
    const x = box[0] + ((r() * box[2] + t * drift[0] * sp) % box[2] + box[2]) % box[2] + Math.sin(t * .4 * sp + ph) * 14;
    const y = box[1] + ((r() * box[3] + t * drift[1] * sp) % box[3] + box[3]) % box[3] + Math.cos(t * .33 * sp + ph) * 10;
    g.globalAlpha = a * (.4 + .6 * r()) * (.6 + .4 * Math.sin(t * .8 * sp + ph)); g.fillStyle = c; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}
export function sparkle(g, x, y, r, c = '#ffffff', a = 1, rot = 0) {    // four-point star
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha *= a; g.fillStyle = c; g.beginPath();
  for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * .22 : r, an = i * Math.PI / 4; g.lineTo(rr * Math.cos(an), rr * Math.sin(an)); }
  g.closePath(); g.fill(); g.restore();
}

// ---------------------------------------------------------------- camera: one flat world, layers that slide at different speeds
export class Cam {
  constructor(x = W / 2, y = H / 2, z = 1, r = 0) { this.x = x; this.y = y; this.z = z; this.r = r; }
  set(x, y, z = 1, r = 0) { this.x = x; this.y = y; this.z = z; this.r = r; return this; }
  // par: 1 = the plane the camera looks at; below 1 = further away (moves and grows less); above 1 = nearer
  apply(g, par = 1) {
    const z = Math.pow(this.z, par);
    g.translate(W / 2, H / 2); g.rotate(this.r); g.scale(z, z); g.translate(-(W / 2 + (this.x - W / 2) * par), -(H / 2 + (this.y - H / 2) * par));
  }
}
let scratch = null;
// draws fn through the camera at a parallax depth; blur > 0 puts the layer out of focus (px at 1080 high)
export function layer(g, cam, par, fn, blur = 0, alpha = 1) {
  if (blur < .4 && alpha >= 1) { g.save(); cam.apply(g, par); fn(g); g.restore(); return; }
  const cv = g.canvas;
  if (!scratch || scratch.width !== cv.width) { scratch = document.createElement('canvas'); scratch.width = cv.width; scratch.height = cv.height; }
  const s = scratch.getContext('2d'); s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, cv.width, cv.height);
  s.setTransform(g.getTransform()); s.save(); cam.apply(s, par); fn(s); s.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha; if (blur >= .4) g.filter = `blur(${blur * cv.height / H}px)`; g.drawImage(scratch, 0, 0); g.restore();
}

// ---------------------------------------------------------------- type and labels
export const FONT = 'Poppins';
export const trUp = s => s.toLocaleUpperCase('tr-TR');
export const num = (v, d = 0) => v.toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
export function text(g, s, x, y, o = {}) {
  const { size = 48, weight = 700, fill: f = '#ffffff', align = 'center', base = 'middle', italic = false, ls = 0, alpha = 1 } = o;
  g.save(); g.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = base; g.letterSpacing = ls + 'px';
  g.globalAlpha *= alpha; g.fillStyle = f; g.fillText(s, x, y); const w = g.measureText(s).width; g.restore(); return w;
}
// tag: the small coloured name plate. k = 0..1 pops it in; tip: 'r' | 'l' gives it an arrow end
export function tag(g, s, x, y, o = {}) {
  const { size = 34, bg = '#ff2e88', fg = '#ffffff', k = 1, tip = null, align = 'center', weight = 700, pad = .55, r = .28 } = o;
  if (k <= 0) return 0;
  g.save(); g.font = `${weight} ${size}px ${FONT}`; const tw = g.measureText(s).width, h = size * 1.62, w = tw + size * pad * 2;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  g.translate(x0 + w / 2, y); g.scale(k, k); g.translate(-w / 2, -h / 2);
  g.beginPath();
  if (tip === 'r') { g.moveTo(0, h * r); g.arcTo(0, 0, h * r, 0, h * r); g.lineTo(w, 0); g.lineTo(w + h * .46, h / 2); g.lineTo(w, h); g.arcTo(0, h, 0, h - h * r, h * r); g.closePath(); }
  else if (tip === 'l') { g.moveTo(w, h * r); g.arcTo(w, 0, w - h * r, 0, h * r); g.lineTo(0, 0); g.lineTo(-h * .46, h / 2); g.lineTo(0, h); g.arcTo(w, h, w, h - h * r, h * r); g.closePath(); }
  else g.roundRect(0, 0, w, h, h * r);
  g.fillStyle = bg; g.fill();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + size * .04);
  g.restore(); return w;
}

// ---------------------------------------------------------------- finish: what lies over the whole frame
let grainCv = null;
export function finish(g, look = {}, frame = 0) {
  const { grain = 0, vig = 0, vigColor = '#05021a' } = look;
  if (vig > 0) vignette(g, vig, vigColor);
  if (grain > 0) {
    if (!grainCv) {
      grainCv = document.createElement('canvas'); grainCv.width = grainCv.height = 512; const c = grainCv.getContext('2d'), im = c.createImageData(512, 512), r = rng(7);
      for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 170; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
      c.putImageData(im, 0, 0);
    }
    g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = grain;
    const ox = Math.floor(hash(frame, 1) * 512), oy = Math.floor(hash(frame, 2) * 512);
    for (let y = -oy; y < H; y += 512) for (let x = -ox; x < W; x += 512) g.drawImage(grainCv, x, y);
    g.restore();
  }
}
