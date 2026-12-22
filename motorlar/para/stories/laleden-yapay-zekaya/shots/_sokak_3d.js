// _sokak_3d.js : the snowy Haarlem street of a01 / a02 (winter 1636, dusk). Low-poly toon gabled houses in the language of
// _kanal_3d.js (s15): everything opaque is ONE vertex-coloured MeshToonMaterial mesh with ONE inverted-hull outline, static
// lit glass is ONE vertex-coloured MeshBasicMaterial mesh (colours above 1 bloom). New here:
//   * snow on every ledge: copings, bands, sills, cornices, roofs (pale lilac-white, toon shaded)
//   * windows that light up one by one: each animated pane is its own mesh, the caller fades material.color
//   * chimneys on the roofs (smoke cards are added by the caller)
//   * the tavern: a door HOLE (the warm room is a card behind it), the door leaf and the upper shutters on hinges (the gust
//     bangs them open), a hanging sign bracket and a wall lantern (positions returned)
// World: facades at z = 0 (front face), quay y = 0 for z in [0, QE], ice below at y = ICE.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeMats } from './_kanal_3d.js';

export const QE = 4.4, ICE = -.85, DEPTH = 9;
const hex = c => { const n = parseInt(c.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const mul = (c, k) => c.map(v => v * k);
export const SNOW = [.95, .96, 1.0], SNOW_ROOF = [.88, .9, .98];

class Parts {
  constructor() { this.solid = []; this.hull = []; this.glow = []; }
  add(geo, col, { hull = true, glow = false, m = null, at = null } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (m) g.applyMatrix4(m);
    if (at) g.translate(...at);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    g.clearGroups();
    const P = g.attributes.position, n = P.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.set(typeof col === 'function' ? col(P.getX(i), P.getY(i), P.getZ(i)) : col, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    (glow ? this.glow : this.solid).push(g);
    if (hull && !glow) { const p = new THREE.BufferGeometry(); p.setAttribute('position', P.clone()); const mv = mergeVertices(p, 1e-3); mv.computeVertexNormals(); this.hull.push(mv.toNonIndexed()); }
    return g;
  }
  box(w, h, d, at, col, o) { return this.add(new THREE.BoxGeometry(w, h, d), col, { ...o, at }); }
  snow(w, d, at, h = .085) { return this.add(new THREE.BoxGeometry(w, h, d), SNOW, { hull: false, at: [at[0], at[1] + h / 2, at[2]] }); }
  translate(x, y, z) { for (const k of ['solid', 'hull', 'glow']) for (const g of this[k]) g.translate(x, y, z); }
  into(P) { for (const k of ['solid', 'hull', 'glow']) P[k].push(...this[k]); }
}
function meshes(P, M, parent) {
  const out = {};
  if (P.solid.length) { out.solid = new THREE.Mesh(mergeGeometries(P.solid), M.solid); parent.add(out.solid); }
  if (P.hull.length) { out.hull = new THREE.Mesh(mergeGeometries(P.hull), M.hull); parent.add(out.hull); }
  if (P.glow.length) { out.glow = new THREE.Mesh(mergeGeometries(P.glow), M.glow); parent.add(out.glow); }
  return out;
}

// ---------------------------------------------------------------- facade outline (+ a door hole for the tavern)
function facadeShape(s) {
  const { W, He, Ht } = s, S = new THREE.Shape(); S.moveTo(0, 0); S.lineTo(0, He);
  const pts = [];
  const finish = () => {
    if (s.doorHole && s.door) { const { x, w, h } = s.door, sill = .6, H = new THREE.Path(); H.moveTo(x - w / 2, sill); H.lineTo(x + w / 2, sill); H.lineTo(x + w / 2, sill + h); H.lineTo(x - w / 2, sill + h); H.closePath(); S.holes.push(H); }
    return S;
  };
  if (s.gable === 'step') {
    const n = s.steps || 4, tw = s.topW || 1.2, rise = (Ht - He) / n, run = (W - tw) / 2 / n;
    for (let i = 1; i <= n; i++) pts.push([run * (i - 1), He + rise * i], [run * i, He + rise * i]);
  } else if (s.gable === 'bell') {
    const tw = s.topW || 1.9, ins = (W - tw) / 2;
    S.bezierCurveTo(ins * .9, He + .1, ins * .1, He + 1.3, ins, He + 1.5); S.lineTo(ins, Ht - .9); S.quadraticCurveTo(ins + .05, Ht - .1, W / 2, Ht);
    S.quadraticCurveTo(W - ins - .05, Ht - .1, W - ins, Ht - .9); S.lineTo(W - ins, He + 1.5); S.bezierCurveTo(W - ins * .1, He + 1.3, W - ins * .9, He + .1, W, He);
    S.lineTo(W, 0); S.lineTo(0, 0); return finish();
  } else if (s.gable === 'neck') {
    const tw = s.topW || 1.9, ins = (W - tw) / 2;
    pts.push([ins * .25, He + .3], [ins * .6, He + .85], [ins, He + 1.1], [ins, Ht - .5], [W / 2, Ht]);
    for (const [x, y] of pts) S.lineTo(x, y);
    for (const [x, y] of pts.slice(0, -1).reverse()) S.lineTo(W - x, y);
    S.lineTo(W, He); S.lineTo(W, 0); S.lineTo(0, 0); return finish();
  } else if (s.gable === 'spout') {
    const tw = s.topW || 1.6, ins = (W - tw) / 2;
    pts.push([ins * .55, He + .5], [ins, He + .85], [ins, Ht - .7], [W / 2 - .4, Ht - .1], [W / 2 - .4, Ht]);
  } else { pts.push([0, Ht]); }
  for (const [x, y] of pts) S.lineTo(x, y);
  for (const [x, y] of pts.slice().reverse()) S.lineTo(W - x, y);
  S.lineTo(W, He); S.lineTo(W, 0); S.lineTo(0, 0);
  return finish();
}
// the roof ridge height above x (local, 0..W): for placing chimneys
const roofY = (s, x) => s.He + Math.max(0, (s.Ht - s.He - .5)) * (1 - Math.abs(x - s.W / 2) / (s.W / 2));

// ---------------------------------------------------------------- one facade (local: left edge x = 0, front face z = 0)
// o collects: anim [{ geo, at, cx, y, ww, wh }], shutters [{ cx, y, ww, lh }], door { x, w, h, sill }
function addFacade(P, s, o) {
  const { W, He, Ht } = s, brick = hex(s.brick), trim = hex(s.trim || '#d6c9aa'), frame = hex('#e8dec8');
  const bcol = (x, y) => { const k = Math.min(1, y / Ht); return [brick[0] * (1 - .25 * k), brick[1] * (1 - .25 * k), brick[2] * (1 - .15 * k)]; };
  P.add(new THREE.ExtrudeGeometry(facadeShape(s), { depth: .3, bevelEnabled: false, curveSegments: 6 }), bcol, { at: [0, 0, -.3] });
  // plinth, stone bands, eave band (all with snow on top)
  P.box(W + .04, .6, .38, [W / 2, .3, -.14], mul(trim, .55));
  for (const [y0] of s.floors.slice(1)) { P.box(W + .04, .16, .36, [W / 2, y0, -.13], trim, { hull: false }); P.snow(W + .02, .3, [W / 2, y0 + .08, -.1], .06); }
  P.box(W + .06, .2, .38, [W / 2, He, -.12], trim, { hull: false }); P.snow(W + .04, .34, [W / 2, He + .1, -.11], .07);
  // copings / finial / cornice + snow caps
  if (s.gable === 'step') {
    const n = s.steps || 4, tw = s.topW || 1.2, rise = (Ht - He) / n, run = (W - tw) / 2 / n;
    for (let i = 1; i <= n; i++) for (const sd of [0, 1]) { const x0 = run * (i - 1), x1 = run * i, cx = (x0 + x1) / 2, X = sd ? W - cx : cx;
      P.box(run + .14, .14, .42, [X, He + rise * i + .07, -.15], trim); P.snow(run + .2, .46, [X, He + rise * i + .14, -.15], .11); }
    P.box(tw + .16, .14, .42, [W / 2, Ht + .07, -.15], trim); P.snow(tw + .22, .46, [W / 2, Ht + .14, -.15], .12);
    P.add(new THREE.SphereGeometry(.16, 8, 6), trim, { at: [W / 2, Ht + .4, -.15] });
    P.add(new THREE.SphereGeometry(.1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), SNOW, { at: [W / 2, Ht + .5, -.15], hull: false });
  } else if (s.gable === 'flat') {
    P.box(W + .3, .3, .6, [W / 2, Ht + .15, -.05], trim); P.snow(W + .34, .64, [W / 2, Ht + .3, -.05], .13);
  } else if (s.gable === 'spout') {
    P.box(1.0, .14, .42, [W / 2, Ht + .07, -.15], trim); P.snow(1.06, .46, [W / 2, Ht + .14, -.15], .1);
  } else {
    P.box(1.2, .14, .42, [W / 2, Ht + .07, -.15], trim); P.snow(1.26, .46, [W / 2, Ht + .14, -.15], .1);
    P.add(new THREE.SphereGeometry(.14, 8, 6), trim, { at: [W / 2, Ht + .36, -.15] });
  }
  // windows
  const lit = s.lit || (() => 0);
  s.floors.forEach(([y0, y1, n, skip], f) => {
    const ww = s.winW || Math.min(1.1, (W - .6) / n - .45), wh = (y1 - y0) * .6, wy = y0 + (y1 - y0) * .2;
    for (let i = 0; i < n; i++) { if (skip && skip.includes(i)) continue; win(P, W / n * (i + .5), wy, ww, wh, lit(f, i), s, frame, trim, false, o); }
  });
  for (const [cx, y, ww, wh, L] of (s.gableWins || [])) win(P, cx, y, ww, wh, L, s, frame, trim, true, o);
  // door: stone frame, cornice, fanlight, stoop. The leaf is either baked (closed) or left to the caller (tavern: a hinge)
  if (s.door) {
    const { x, w, h } = s.door, sill = .6, dcol = hex(s.doorCol || '#2c3a30');
    if (!s.doorHole) { P.box(w, h, .1, [x, sill + h / 2, -.02], dcol); P.box(.06, h, .14, [x, sill + h / 2, .0], mul(dcol, .6), { hull: false }); }
    else o.door = { x, w, h, sill, col: dcol };
    P.box(w + .34, .2, .3, [x, sill + h + .58, -.08], trim); P.snow(w + .4, .34, [x, sill + h + .68, -.08], .08);
    for (const sd of [-1, 1]) P.box(.16, h + .5, .24, [x + sd * (w / 2 + .08), sill + (h + .5) / 2, -.08], trim);
    P.box(w, .42, .04, [x, sill + h + .25, .01], [1.3, .85, .4], { glow: true });
    for (let i = 0; i < 3; i++) { P.box(w + .9 - i * .25, .2, .7 - i * .2, [x, .1 + i * .2, .32 - i * .1], mul(trim, .75 + i * .05)); P.snow(w + .9 - i * .25 - .1, .16, [x, .2 + i * .2, .62 - i * .2], .04); }
  }
  if (s.hoist) { const [hx, hy] = s.hoist; P.box(.22, .22, .9, [hx, hy, .3], hex('#2a1c12')); P.snow(.24, .9, [hx, hy + .11, .3], .06); P.box(.7, 1.0, .06, [hx, hy - .8, .0], hex('#3a2a1c')); }
  // wall anchors (dark iron S)
  for (const [y0] of s.floors.slice(1)) for (const x of [.35, W - .35]) P.box(.07, .6, .05, [x, y0 + .05, .03], [.06, .05, .05], { hull: false });
}
// glass colour of a lit pane (warm, brighter at the top: values above 1 bloom)
const warm = (y, wh) => (x, yy) => { const k = (yy - y) / wh; return [1.0 + .42 * k, .55 + .34 * k, .2 + .14 * k]; };
function win(P, cx, y, ww, wh, L, s, frame, trim, small, o) {
  const t = .08, tY = y + wh * .64;
  const anim = L && typeof L === 'object', gust = L === 'gust', on = anim || gust || L > 0;
  if (!small) P.add(new THREE.RingGeometry(ww / 2 + .08, ww / 2 + .3, 10, 1, 0, Math.PI), mul(trim, .95), { at: [cx, y + wh + .06, .005], hull: false });
  P.box(ww + .12, wh + .12, .06, [cx, y + wh / 2, .02], frame, { hull: false });
  if (anim) { const T = new Parts(); const g = T.add(new THREE.PlaneGeometry(ww - .04, wh - .04), warm(y, wh), { glow: true, at: [cx, y + wh / 2, .06] }); o.anim.push({ geo: g, at: L.at, cx, y, ww, wh, k: L.k ?? 1 }); }
  else if (on) P.add(new THREE.PlaneGeometry(ww - .04, wh - .04), (x, yy) => warm(y, wh)(x, yy).map(v => v * (gust ? 1 : Math.max(.55, L))), { glow: true, at: [cx, y + wh / 2, .06] });
  else P.add(new THREE.PlaneGeometry(ww - .04, wh - .04), (x, yy) => { const k = (yy - y) / wh; return [.1 + .08 * k, .1 + .08 * k, .2 + .12 * k]; }, { at: [cx, y + wh / 2, .06], hull: false });
  P.box(t, wh, .08, [cx, y + wh / 2, .09], frame, { hull: false });
  P.box(ww, t, .08, [cx, tY, .09], frame, { hull: false });
  P.box(ww + .3, .1, .2, [cx, y - .05, .06], trim, { hull: false });
  P.snow(ww + .32, .24, [cx, y, .07], .07);
  if (small) return;
  const sh = hex(s.shutter || '#2f4436'), sh2 = hex(s.shutter2 || '#8a2e22'), lh = tY - y - .04;
  if (gust) { o.shutters.push({ cx, y, ww, lh, col: sh, col2: sh2 }); return; }
  if (on) for (const sd of [-1, 1]) { P.box(ww / 2, lh, .05, [cx + sd * (ww * .75 + .1), y + lh / 2 + .02, .04], sh); P.box(ww / 2 - .1, .08, .06, [cx + sd * (ww * .75 + .1), y + lh * .5, .06], sh2, { hull: false }); }
  else for (const sd of [-1, 1]) { P.box(ww / 2 - .03, lh, .05, [cx + sd * ww / 4, y + lh / 2 + .02, .1], sh); P.box(ww / 2 - .12, .08, .06, [cx + sd * ww / 4, y + lh * .5, .13], sh2, { hull: false }); }
}

// ---------------------------------------------------------------- the row
// row: [{ s, x (centre), z }], tav = index of the tavern. Returns { M, anim: [{ mesh, at, k }], tav: { x0, z, s, door, shutters }, chimneys }
export function buildStreet(root, row, tav) {
  const M = makeMats(false), P = new Parts();
  const anim = [], chimneys = [];
  let T = null;
  row.forEach((r, idx) => {
    const s = r.s, x0 = r.x - s.W / 2, z = r.z || 0, isTav = idx === tav;
    const o = { anim: [], shutters: [], door: null };
    const F = new Parts(); addFacade(F, s, o); F.translate(x0, 0, z); F.into(P);
    for (const a of o.anim) { a.geo.translate(x0, 0, z); const mesh = new THREE.Mesh(a.geo, new THREE.MeshBasicMaterial({ vertexColors: true })); root.add(mesh); anim.push({ mesh, at: a.at, k: a.k, x: x0 + a.cx, y: a.y, z }); }
    // body behind the facade (the tavern leaves a gap for its warm room behind the door) + a snowy roof
    const gap = isTav ? 1.9 : 0;
    P.box(s.W - .02, s.He, DEPTH - gap, [r.x, s.He / 2, z - .3 - gap - (DEPTH - gap) / 2], mul(hex(s.brick), .62));
    const rh = Math.max(.6, s.Ht - s.He - .5), roof = new THREE.Shape(); roof.moveTo(0, 0); roof.lineTo(s.W / 2, rh); roof.lineTo(s.W, 0); roof.lineTo(0, 0);
    P.add(new THREE.ExtrudeGeometry(roof, { depth: DEPTH - .4, bevelEnabled: false }), SNOW_ROOF, { at: [x0, s.He, z - .3 - DEPTH + .2] });
    // chimneys: one or two, on the ridge line, snow on the cap
    const nC = s.chimneys ?? 1;
    for (let c = 0; c < nC; c++) {
      const lx = s.W * (nC === 1 ? .7 : .28 + c * .44), base = roofY(s, lx), cz = z - 2.2 - c * 3.1;
      P.box(.5, 1.5, .6, [x0 + lx, base + .45, cz], hex('#4a2a22')); P.box(.66, .14, .76, [x0 + lx, base + 1.2, cz], hex('#2a1a16')); P.snow(.68, .78, [x0 + lx, base + 1.27, cz], .1);
      chimneys.push([x0 + lx, base + 1.3, cz]);
    }
    if (isTav) T = { x0, z, s, door: o.door, shutters: o.shutters };
  });
  const out = meshes(P, M, root);
  return { M, ...out, anim, tav: T, chimneys };
}

// a hinged leaf: a pivot group at the hinge (x, y bottom, z), the leaf box hanging from it toward +x (dir 1) or -x (dir -1)
export function leaf(root, M, { w, h, d = .08, at, dir = 1, col, col2, slats = false }) {
  const piv = new THREE.Group(); piv.position.set(...at); root.add(piv);
  const P = new Parts();
  P.box(w, h, d, [dir * w / 2, h / 2, 0], col);
  if (slats) P.box(w - .1, .08, d + .02, [dir * w / 2, h * .5, 0], col2, { hull: false });
  else { for (const yy of [.22, .78]) P.box(w * .78, h * .3, d + .02, [dir * w / 2, h * yy, .0], mul(col, 1.18), { hull: false }); P.add(new THREE.SphereGeometry(.05, 8, 6), [.84, .64, .29], { at: [dir * (w - .12), h * .46, d / 2 + .03], hull: false }); }
  meshes(P, M, piv);
  return piv;
}
// quay (snow top with a painted map), the stone edge down to the ice, bollards, lantern posts with lit glass
export function buildQuay(root, M, { snowTex, lanterns = [], bollards = [], x0 = -40, x1 = 40 } = {}) {
  const P = new Parts();
  for (const x of lanterns) {
    P.add(new THREE.CylinderGeometry(.06, .08, 3.0, 8), hex('#16120f'), { at: [x, 1.5, QE - .5] });
    P.box(.5, .1, .5, [x, 3.0, QE - .5], hex('#16120f'));
    P.add(new THREE.ConeGeometry(.38, .3, 4), hex('#16120f'), { at: [x, 3.75, QE - .5], m: new THREE.Matrix4().makeRotationY(Math.PI / 4) });
    P.add(new THREE.ConeGeometry(.3, .16, 4), SNOW, { at: [x, 3.88, QE - .5], m: new THREE.Matrix4().makeRotationY(Math.PI / 4), hull: false });
    P.box(.36, .52, .36, [x, 3.33, QE - .5], [1.9, 1.25, .55], { glow: true });
  }
  for (const x of bollards) { P.add(new THREE.CylinderGeometry(.16, .2, .7, 10), hex('#1c1a18'), { at: [x, .35, QE - .3] }); P.add(new THREE.SphereGeometry(.17, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), SNOW, { at: [x, .68, QE - .3], hull: false }); }
  const q = meshes(P, M, root);
  const top = new THREE.MeshToonMaterial({ map: snowTex, gradientMap: M.solid.gradientMap });
  const quay = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, QE + 9), top); quay.rotation.x = -Math.PI / 2; quay.position.set((x0 + x1) / 2, 0, (QE - 9) / 2); root.add(quay);
  const W2 = new Parts();
  W2.add(new THREE.PlaneGeometry(x1 - x0, -ICE), (x, y) => { const k = (y - ICE) / -ICE; return [.2 + .08 * k, .18 + .07 * k, .22 + .08 * k]; }, { at: [(x0 + x1) / 2, ICE / 2, QE], hull: false });
  W2.box(x1 - x0, .16, .3, [(x0 + x1) / 2, -.08, QE - .1], hex('#5a5560'));
  W2.snow(x1 - x0, .3, [(x0 + x1) / 2, 0, QE - .08], .05);
  for (let x = x0; x < x1; x += 1.1) W2.box(.03, -ICE - .2, .02, [x, ICE / 2 - .1, QE + .01], [.1, .09, .12], { hull: false });
  const wall = meshes(W2, M, root);
  return { ...q, quay, wall };
}
export { Parts, meshes, hex, mul };
