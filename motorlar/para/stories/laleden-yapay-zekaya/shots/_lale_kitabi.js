// _lale_kitabi.js : shared pieces of o01 (the merchant's garden) and o02 (the painter's room / the tulip book).
//   * flamedTulip(g, x, y, s, o)   the chapter's hero flower: cream-white petals, feathered red flames (#d8453a -> #9a1f1a)
//                                  from the base to the tips along the veins. o.wc = watercolour (book pages), else ink cartoon.
//   * tulipPlant(g, x, y, o)        stem + two broad leaves + the head (o.stem, o.s)
//   * pagePaint(g, w, h, P, o)      one tulip-book page: aged paper, ruled border, a watercolour tulip, its name in handwriting
//   * kuklaCardX(...)               kukla.js kuklaCard + an `after(g, pose)` painter in the figure's body space (hats, chains)
//   * handAt(m, P, cam, pose)       screen-true hand target: where world point P is seen on the puppet card plane, in R units
//   * plane / box                   opaque painted planes and boxes (they write depth, so they occlude)
import * as THREE from 'three';
import { card, paintTex, rng, mix, lerp, clamp01 } from '/engine/src/layer.js';
import { FONTS } from '/engine/src/kit.js';
import { drawKukla, OUT, LW } from '/engine/src/kukla.js';

export const INK = '#1b1411';
export const FLAME = { red: '#d8453a', deep: '#9a1f1a' };
export const SUN = '255,196,118';                    // golden rim light
export const DAY = '255,236,200';                    // window daylight rim

// ---------------------------------------------------------------- small paint helpers
export const shade = (c, k) => { const n = parseInt(c.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
export function lg(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, c]) => gr.addColorStop(k, c)); return gr; }
export function rg(g, x, y, r0, r1, stops) { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([k, c]) => gr.addColorStop(k, c)); return gr; }
export function ink(g, w, col = INK) { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
export function fillInk(g, fill, w, col = INK) { g.fillStyle = fill; g.fill(); if (w) ink(g, w, col); }

// opaque painted plane (floor, wall): writes depth
export function plane(parent, w, h, draw, { pos, rot, ppu = 100, order } = {}) {
  const P = paintTex(Math.min(4096, w * ppu), Math.min(4096, h * ppu), draw);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: P.tex, side: THREE.DoubleSide }));
  if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (order != null) m.renderOrder = order;
  m.userData.paint = P; parent.add(m); return m;
}
// opaque box with painted faces { px, nx, py, ny, pz, nz, all }: painters (g, w, h) or colours
export function box(parent, [w, h, d], pos, faces, ppu = 120) {
  const order = ['px', 'nx', 'py', 'ny', 'pz', 'nz'], dims = { px: [d, h], nx: [d, h], py: [w, d], ny: [w, d], pz: [w, h], nz: [w, h] };
  const mats = order.map(k => {
    const f = faces[k] ?? faces.all ?? '#1a120c';
    if (typeof f === 'string') return new THREE.MeshBasicMaterial({ color: new THREE.Color(f) });
    const [a, b] = dims[k]; const P = paintTex(Math.max(8, Math.min(4096, a * ppu)), Math.max(8, Math.min(4096, b * ppu)), f);
    return new THREE.MeshBasicMaterial({ map: P.tex });
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.set(...pos); parent.add(m); return m;
}
// a card standing on a surface: bottom edge at y
export function standee(parent, w, h, draw, { x = 0, y = 0, z = 0, px = 300, order = 30, k = 1, add = false } = {}) {
  const m = card(parent, w, h, draw, { px, order, pos: [x, y + h / 2, z], add }); if (k !== 1) m.material.color.setScalar(k); return m;
}
// a flat card lying on the ground (canvas top = far): soft painted shadows, light pools
export function groundCard(parent, w, d, draw, { x = 0, y = .006, z = 0, px = 60, order = 6, add = false } = {}) {
  const m = card(parent, w, d, draw, { px, order, pos: [x, y, z], rot: [-Math.PI / 2, 0, 0], add, noDepth: true });
  return m;
}

// ---------------------------------------------------------------- the flamed tulip
// petal in local space: base at (0, 0), tip at (0, -L), half width W (widest a little above the middle, a soft point)
function petalPath(g, L, W) {
  g.beginPath(); g.moveTo(0, 0);
  g.bezierCurveTo(-W * .62, -L * .02, -W * 1.12, -L * .42, -W * .8, -L * .84);
  g.quadraticCurveTo(-W * .4, -L * 1.03, 0, -L);
  g.quadraticCurveTo(W * .4, -L * 1.03, W * .8, -L * .84);
  g.bezierCurveTo(W * 1.12, -L * .42, W * .62, -L * .02, 0, 0);
  g.closePath();
}
const halfW = (v, W) => W * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(clamp01(v), .8))), .55);
// one feathered flame along the vein at lateral position u (-1 .. 1), from v0 to v1 (fractions of the petal length).
// The edge is a smooth wobble (sum of sines) with a few sharp feathers that lean toward the tip; it ends in a fine point.
function flamePath(g, R, L, W, u, v0, v1, wf) {
  const n = 26, A = [], B = [], ph = [R() * 6, R() * 6, R() * 6, R() * 6];
  const at = v => [u * halfW(v, W) * .9, -v * L];
  for (let i = 1; i < n; i++) {
    const t = i / n, v = lerp(v0, v1, t), [x, y] = at(v);
    const env = Math.pow(Math.sin(Math.PI * Math.pow(t, .8)), .9) * (1 - .35 * t);
    const wob = s => .62 + .28 * Math.sin(t * 13 + ph[s]) + .18 * Math.sin(t * 29 + ph[s + 1]);
    const fa = (i % 3 === 1 && R() < .7) ? 1.7 : 1, fb = (i % 3 === 2 && R() < .7) ? 1.7 : 1;   // feathers
    const wA = wf * W * env * wob(0) * fa, wB = wf * W * env * wob(2) * fb;
    A.push([x - wA, y - (fa > 1 ? L * .03 : 0)]); B.push([x + wB, y - (fb > 1 ? L * .03 : 0)]);
  }
  const [x0, y0] = at(v0), [x1, y1] = at(v1);
  g.beginPath(); g.moveTo(x0, y0); for (const p of A) g.lineTo(...p); g.lineTo(x1, y1); for (let i = B.length - 1; i >= 0; i--) g.lineTo(...B[i]); g.closePath();
}
function petal(g, L, W, o, R, { dark = 0, side = 0 } = {}) {
  const wc = !!o.wc, c1 = o.c1 ?? FLAME.red, c2 = o.c2 ?? FLAME.deep, ground = o.ground ?? '#fbf6ea';
  // ground colour: warm cream at the base, near white higher up
  petalPath(g, L, W);
  g.fillStyle = lg(g, 0, 0, 0, -L, [[0, mix(o.base ?? '#e9dfb4', '#000000', dark * .3)], [.25, mix(ground, '#7a5a60', dark * .35)], [1, mix(ground, '#ffffff', .3 - dark * .3)]]);
  g.globalAlpha = wc ? .92 : 1; g.fill(); g.globalAlpha = 1;
  g.save(); petalPath(g, L, W); g.clip();
  if (o.flames !== false) {
    // the flames: a bold one up the midrib, thin feathers on both margins, two thin side flames; all follow the veins
    const F = [[(R() - .5) * .06, .04, .93, .25], [-.9, .12, .97, .16], [.9, .12, .97, .16], [-.5, .26, .88, .09], [.5, .24, .9, .09], [-.24, .46, .84, .05], [.26, .44, .86, .05]];
    if (wc) g.filter = `blur(${Math.max(.5, L * .006)}px)`;
    for (const [u, v0, v1, wf] of F) {
      flamePath(g, R, L, W, u, v0, v1, wf);
      g.fillStyle = lg(g, 0, -v0 * L, 0, -v1 * L, [[0, c2], [.5, mix(c1, c2, .35)], [1, c1]]);
      g.globalAlpha = wc ? .85 : 1; g.fill(); g.globalAlpha = 1;
      if (wc) { g.strokeStyle = 'rgba(110,18,18,.3)'; g.lineWidth = L * .01; g.stroke(); }     // watercolour pools at the edge
    }
    g.filter = 'none';
    // vein lines: a dark core in each flame, faint red threads across the cream
    g.lineCap = 'round';
    for (let u = -.92; u <= .93; u += .184) {
      const core = Math.abs(u) < .1 || Math.abs(Math.abs(u) - .92) < .05;
      g.beginPath(); for (let i = 0; i <= 12; i++) { const v = .06 + i / 12 * (core ? .8 : .7); g.lineTo(u * halfW(v, W) * .9, -v * L); }
      g.strokeStyle = `rgba(${wc ? '120,24,24' : '110,16,16'},${core ? .5 : .16})`; g.lineWidth = L * (core ? .012 : .008); g.stroke();
    }
  }
  // light: lit side bright, the other side a cool shadow; the base darker (inside of the cup)
  const sd = side || -1;
  g.fillStyle = lg(g, -W * sd, 0, W * sd, 0, [[0, 'rgba(255,248,230,.3)'], [.5, 'rgba(255,248,230,0)'], [1, `rgba(70,30,55,${.22 + dark * .2})`]]); g.fillRect(-W * 1.3, -L * 1.1, W * 2.6, L * 1.2);
  g.fillStyle = lg(g, 0, 0, 0, -L * .35, [[0, `rgba(60,40,20,${wc ? .12 : .2})`], [1, 'rgba(60,40,20,0)']]); g.fillRect(-W * 1.3, -L * .4, W * 2.6, L * .42);
  if (dark) { g.fillStyle = `rgba(50,24,40,${dark * .35})`; g.fillRect(-W * 1.3, -L * 1.1, W * 2.6, L * 1.2); }
  g.restore();
  petalPath(g, L, W);
  if (wc) ink(g, L * .01, 'rgba(90,50,30,.55)'); else ink(g, L * (o.inkW ?? .026));
}
// the cup: two inner petals behind, two side petals, one big front petal. (x, y) = top of the stem, s = cup height
export function flamedTulip(g, x, y, s, o = {}) {
  const R = rng(o.seed ?? 7), open = o.open ?? .25, lean = o.lean ?? 0, side = o.light ?? -1;
  g.save(); g.translate(x, y); g.rotate(lean);
  // receptacle
  g.beginPath(); g.ellipse(0, -s * .02, s * .12, s * .08, 0, 0, 7); fillInk(g, o.wc ? '#7f9c62' : '#6f8f52', o.wc ? 0 : s * .022);
  const P = (bx, by, ang, L, W, opt) => { g.save(); g.translate(bx * s, by * s); g.rotate(ang); petal(g, L * s, W * s, o, R, opt); g.restore(); };
  P(-.09, -.02, -.08 - open * .1, .97, .27, { dark: .55, side });
  P(.09, -.02, .08 + open * .1, .97, .27, { dark: .55, side });
  P(-.12, 0, -.2 - open * .28, 1.0, .3, { dark: .18, side });
  P(.12, 0, .2 + open * .28, 1.0, .3, { dark: .18, side });
  P(0, .015, 0, 1.03, .34, { side });
  g.restore();
}
// a broad tulip leaf from (x, y), growing along ang (0 = up), bending sideways (bend -1 .. 1)
export function tulipLeaf(g, x, y, len, wid, ang, bend, o = {}) {
  g.save(); g.translate(x, y); g.rotate(ang);
  const b = bend * len;
  const path = () => { g.beginPath(); g.moveTo(-wid * .45, 0); g.bezierCurveTo(-wid * .95, -len * .35, -wid * .4 + b * .25, -len * .78, b * .42, -len);
    g.bezierCurveTo(wid * .3 + b * .25, -len * .74, wid * .95, -len * .35, wid * .45, 0); g.closePath(); };
  path(); g.fillStyle = lg(g, -wid, 0, wid, 0, [[0, o.wc ? '#9ab07c' : '#8aa66c'], [.55, o.wc ? '#6f8f5a' : '#5f8048'], [1, o.wc ? '#4f6e44' : '#3f5a34']]);
  g.globalAlpha = o.wc ? .88 : 1; g.fill(); g.globalAlpha = 1;
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(b * .1, -len * .55, b * .4, -len * .97); g.strokeStyle = o.wc ? 'rgba(200,220,170,.55)' : 'rgba(210,230,170,.5)'; g.lineWidth = wid * .07; g.stroke();
  path(); if (o.wc) ink(g, len * .006, 'rgba(60,70,40,.5)'); else ink(g, o.inkW ?? len * .016);
  g.restore();
}
// whole plant: leaves at the ground (x, y), stem up to the head. o: { stem, s (cup height), lean (whole stem), seed, wc, open }
export function tulipPlant(g, x, y, o = {}) {
  const st = o.stem ?? 300, s = o.s ?? 100, lean = o.lean ?? 0, wc = !!o.wc, iw = o.inkW;
  const hx = x + Math.sin(lean) * st, hy = y - Math.cos(lean) * st;
  tulipLeaf(g, x - s * .05, y, st * .62, s * .42, -.42, -.35, { wc, inkW: iw });
  // stem
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.sin(lean) * st * .3 + s * .06, y - st * .55, hx, hy);
  if (!wc) { g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = s * .13; g.stroke(); }
  g.strokeStyle = wc ? 'rgba(110,145,80,.9)' : '#6f9a50'; g.lineWidth = s * (wc ? .07 : .075); g.stroke();
  tulipLeaf(g, x + s * .05, y, st * .5, s * .38, .5, .45, { wc, inkW: iw });
  flamedTulip(g, hx, hy, s, { ...o, lean: lean * 1.3 });
}

// ---------------------------------------------------------------- the tulip book
// a page: P = { name, c1, c2, ground, base, seed, open }, o = { side: 'L'|'R' (gutter shadow side), layer: 'all'|'base' }
export const PAGES = {
  admirael: { name: 'Admirael', c1: '#d24a3c', c2: '#8e2420', seed: 3, open: .2 },
  semper: { name: 'Semper Augustus', c1: FLAME.red, c2: FLAME.deep, seed: 7, open: .3 },
  viceroy: { name: 'Viceroy', c1: '#8a4a9a', c2: '#4a2058', seed: 11, open: .25, base: '#e8e0c8' },
  gouda: { name: 'Gouda', c1: '#d85a3a', c2: '#a0301c', ground: '#f6e4a0', base: '#e8c860', seed: 5, open: .15 },
};
export function paperPaint(g, w, h, { side = 'R', seed = 1 } = {}) {
  const R = rng(seed);
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#f4ead2'], [1, '#ecdfc0']]); g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { const x = R() * w, y = R() * h, r = (.15 + R() * .3) * w; g.fillStyle = rg(g, x, y, 0, r, [[0, `rgba(150,110,50,${.04 + R() * .04})`], [1, 'rgba(150,110,50,0)']]); g.fillRect(0, 0, w, h); }
  g.strokeStyle = 'rgba(120,90,50,.06)'; g.lineWidth = Math.max(1, w / 500);
  for (let i = 0; i < 120; i++) { const x = R() * w, y = R() * h, l = (4 + R() * 16) * w / 400; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * (R() - .5), y + l * (R() - .5)); g.stroke(); }
  // gutter shadow (toward the spine) and a darker outer edge
  const gx = side === 'R' ? 0 : w, dir = side === 'R' ? 1 : -1;
  g.fillStyle = lg(g, gx, 0, gx + dir * w * .22, 0, [[0, 'rgba(90,60,30,.42)'], [1, 'rgba(90,60,30,0)']]); g.fillRect(0, 0, w, h);
  const ox = side === 'R' ? w : 0;
  g.fillStyle = lg(g, ox, 0, ox - dir * w * .06, 0, [[0, 'rgba(120,80,40,.25)'], [1, 'rgba(120,80,40,0)']]); g.fillRect(0, 0, w, h);
  // ruled border (two sepia lines)
  g.strokeStyle = 'rgba(110,70,35,.55)'; g.lineWidth = w * .006; g.strokeRect(w * .08, h * .06, w * .84, h * .88);
  g.lineWidth = w * .003; g.strokeRect(w * .095, h * .072, w * .81, h * .856);
}
export function pageArt(g, w, h, P, { layer = 'all' } = {}) {
  const s = h * .25;
  tulipPlant(g, w * .5, h * .79, { stem: h * .42, s, lean: .04, seed: P.seed, wc: true, c1: P.c1, c2: P.c2, ground: P.ground, base: P.base, open: P.open, flames: layer !== 'base' });
}
export function pageName(g, w, h, P, { k = 1 } = {}) {
  if (k <= 0) return;
  g.save(); g.fillStyle = 'rgba(70,38,18,.92)'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = h * .072; g.font = `700 ${size}px ${FONTS.script}`;
  const tw = g.measureText(P.name).width; if (tw > w * .78) { size *= w * .78 / tw; g.font = `700 ${size}px ${FONTS.script}`; }
  if (k < 1) { const tw2 = g.measureText(P.name).width; g.beginPath(); g.rect(w / 2 - tw2 / 2 - 4, 0, (tw2 + 8) * k, h); g.clip(); }
  g.fillText(P.name, w * .5, h * .875);
  g.restore();
}
export function pagePaint(g, w, h, P, o = {}) { paperPaint(g, w, h, { side: o.side ?? 'R', seed: P.seed }); pageArt(g, w, h, P, o); pageName(g, w, h, P); }

// ---------------------------------------------------------------- puppets with extras
// same as kukla.js kuklaCard; `after(g, pose)` paints in the body space (feet at 0, units R, lean + bob applied)
export function kuklaCardX(parent, spec, opts = {}, after = null) {
  const h = opts.h ?? 1.8, w = h * (opts.wide ?? .95), px = opts.px ?? 300;
  const R = h * px / 7.2;
  let last = '';
  const paint = (g, W, H, pose) => {
    pose = pose || {}; drawKukla(g, spec, pose, W / 2, H - R * .35, R);
    if (after) { g.save(); g.translate(W / 2, H - R * .35); g.scale(R, R); g.rotate(pose.lean ?? 0); g.translate(0, pose.bob ?? 0); after(g, pose); g.restore(); }
  };
  const m = card(parent, w, h, paint, { px, order: opts.order ?? 20, alphaTest: .5, pos: [0, 0, 0] });
  m.position.set(opts.pos?.[0] ?? 0, (opts.pos?.[1] ?? 0) + h / 2 - .35 * h / 7.2, opts.pos?.[2] ?? 0);
  m.userData.spec = spec;
  m.setPose = (pose) => {
    const key = JSON.stringify(pose, (k, v) => typeof v === 'function' ? (v.key || 'f') : typeof v === 'number' ? Math.round(v * 200) / 200 : v);
    if (key === last) return; last = key; m.userData.paint.redraw(pose);
  };
  return m;
}
// the head group transform of drawKukla (for hats drawn in `after`)
export function headSpace(g, pose) { const top = -2.95 + (pose.sit ? .25 : 0); g.translate(0, top - .1); g.rotate(pose.tilt ?? 0); g.translate(0, -(top - .1)); return -4.05 + (pose.sit ? .25 : 0); }
// where world point P is seen on the card plane of puppet m, as a hand target in R units (lean and bob undone)
const _v = new THREE.Vector3();
export function handAt(m, P, cam, pose = {}) {
  const C = cam.position, zc = m.position.z, k = (zc - C.z) / (P.z - C.z);
  const X = C.x + (P.x - C.x) * k, Y = C.y + (P.y - C.y) * k;
  const h = m.userData.h, Rw = h / 7.2, feetY = m.position.y - h / 2 + .35 * Rw;
  const u = (X - m.position.x) / Rw, v = -(Y - feetY) / Rw, l = pose.lean ?? 0;
  return [u * Math.cos(l) + v * Math.sin(l), -u * Math.sin(l) + v * Math.cos(l) - (pose.bob ?? 0)];
}
export function worldOf(obj, x, y, z = 0) { obj.updateWorldMatrix(true, false); return obj.localToWorld(_v.set(x, y, z)).clone(); }
// project a world point to the 1920 x 1080 overlay space
export function toScreen(P, cam) { cam.updateMatrixWorld(); const q = P.clone().project(cam); return [(q.x + 1) / 2 * 1920, (1 - q.y) / 2 * 1080]; }

// stick-finger hand props (thin black strokes, f.hand = true replaces the default fingers)
const STROKE = (g, pts, w = LW * .8) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = OUT; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q); g.stroke(); };
export function openPalm(ang = 0, spread = 1) {      // presenting hand: four fingers fanned, thumb out
  const f = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(ang); for (let i = 0; i < 4; i++) { const a = (-.5 + i * .3) * spread; STROKE(g, [[0, 0], [Math.sin(a) * .3, -Math.cos(a) * .3]]); } const a = -1.4 * spread; STROKE(g, [[0, 0], [Math.sin(a) * .22, -Math.cos(a) * .22]]); g.restore(); };
  f.key = 'palm' + ang.toFixed(2) + spread.toFixed(2); f.hand = true; return f;
}
export function pointFinger(ang = 0) {               // index finger out along ang (0 = up), two curled
  const f = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(ang); STROKE(g, [[0, 0], [0, -.4]]); STROKE(g, [[0, 0], [-.1, -.08], [-.05, -.13]]); STROKE(g, [[0, 0], [.1, -.06], [.06, -.12]]); g.restore(); };
  f.key = 'pt' + ang.toFixed(2); f.hand = true; return f;
}
export function pinch(ang = 0) {                      // thumb and index nearly touching (holding a page corner)
  const f = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(ang); STROKE(g, [[0, 0], [-.06, -.2], [.02, -.28]]); STROKE(g, [[0, 0], [.1, -.16], [.07, -.26]]); STROKE(g, [[0, 0], [.16, -.06]]); g.restore(); };
  f.key = 'pinch' + ang.toFixed(2); f.hand = true; return f;
}
export { STROKE };
