// _kanal_3d.js : low-poly toon canal houses for s15. Everything opaque is merged into ONE vertex-coloured MeshToonMaterial
// mesh (3-step gradient map) with ONE inverted-hull outline mesh; lit glass is ONE vertex-coloured MeshBasicMaterial mesh with
// colours above 1 (bloom). The hero house's facade is built separately on a pivot (hinged at its left edge) so it can swing
// open like a dollhouse, revealing an empty interior. buildRow(..., { mirror: true }) builds the same row for the reflection:
// the caller flips it (scale.y = -1 about the water line) and the materials wobble in x (ripples).
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const WL = -1.2, QE = 4.2, DEPTH = 9;
const hex = c => { const n = parseInt(c.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const mul = (c, k) => c.map(v => v * k);

export function toonRamp() {
  const t = new THREE.DataTexture(new Uint8Array([90, 165, 255]), 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
}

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
  }
  box(w, h, d, at, col, o) { this.add(new THREE.BoxGeometry(w, h, d), col, { ...o, at }); }
}

// materials (a mirror set wobbles in x with height, like ripples)
export function makeMats(mirror = false) {
  const U = { uTime: { value: 0 } };
  const wob = (sh) => {
    if (!mirror) return;
    sh.uniforms.uTime = U.uTime;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x += .07 * sin(transformed.y * 2.6 + uTime * 2.2) + .035 * sin(transformed.y * 7.1 - uTime * 3.4);');
  };
  const ramp = toonRamp();
  const solid = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }); solid.onBeforeCompile = wob;
  const glow = new THREE.MeshBasicMaterial({ vertexColors: true }); glow.onBeforeCompile = wob;
  const hull = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { thick: { value: .028 }, uTime: U.uTime, col: { value: new THREE.Color('#0d0a0c') } },
    vertexShader: `uniform float thick; uniform float uTime; void main(){ vec3 p = position + normal * thick; ${mirror ? 'p.x += .07 * sin(p.y * 2.6 + uTime * 2.2) + .035 * sin(p.y * 7.1 - uTime * 3.4);' : ''} gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform vec3 col; void main(){ gl_FragColor = vec4(col, 1.0); }` });
  if (mirror) { solid.color.setScalar(.95); glow.color.setScalar(1.1); }
  return { solid, glow, hull, U };
}
function meshes(P, M, parent) {
  const out = {};
  if (P.solid.length) { out.solid = new THREE.Mesh(mergeGeometries(P.solid), M.solid); parent.add(out.solid); }
  if (P.hull.length) { out.hull = new THREE.Mesh(mergeGeometries(P.hull), M.hull); parent.add(out.hull); }
  if (P.glow.length) { out.glow = new THREE.Mesh(mergeGeometries(P.glow), M.glow); parent.add(out.glow); }
  return out;
}

// ---------------------------------------------------------------- facade outline
function facadeShape(s) {
  const { W, He, Ht } = s, S = new THREE.Shape(); S.moveTo(0, 0); S.lineTo(0, He);
  const pts = [];
  if (s.gable === 'step') {
    const n = s.steps || 4, tw = s.topW || 1.2, rise = (Ht - He) / n, run = (W - tw) / 2 / n;
    for (let i = 1; i <= n; i++) pts.push([run * (i - 1), He + rise * i], [run * i, He + rise * i]);
  } else if (s.gable === 'bell') {
    const tw = s.topW || 1.9, ins = (W - tw) / 2;
    S.bezierCurveTo(ins * .9, He + .1, ins * .1, He + 1.3, ins, He + 1.5); S.lineTo(ins, Ht - .9); S.quadraticCurveTo(ins + .05, Ht - .1, W / 2, Ht);
    S.quadraticCurveTo(W - ins - .05, Ht - .1, W - ins, Ht - .9); S.lineTo(W - ins, He + 1.5); S.bezierCurveTo(W - ins * .1, He + 1.3, W - ins * .9, He + .1, W, He);
    S.lineTo(W, 0); S.lineTo(0, 0); return S;
  } else if (s.gable === 'neck') {
    const tw = s.topW || 1.9, ins = (W - tw) / 2;
    pts.push([ins * .25, He + .3], [ins * .6, He + .85], [ins, He + 1.1], [ins, Ht - .5], [W / 2, Ht]);
    for (const [x, y] of pts) S.lineTo(x, y);
    for (const [x, y] of pts.slice(0, -1).reverse()) S.lineTo(W - x, y);
    S.lineTo(W, He); S.lineTo(W, 0); S.lineTo(0, 0); return S;
  } else if (s.gable === 'spout') {
    const tw = s.topW || 1.6, ins = (W - tw) / 2;
    pts.push([ins * .55, He + .5], [ins, He + .85], [ins, Ht - .7], [W / 2 - .4, Ht - .1], [W / 2 - .4, Ht]);
  } else { pts.push([0, Ht]); }
  for (const [x, y] of pts) S.lineTo(x, y);
  for (const [x, y] of pts.slice().reverse()) S.lineTo(W - x, y);
  S.lineTo(W, He); S.lineTo(W, 0); S.lineTo(0, 0);
  return S;
}

// ---------------------------------------------------------------- one facade (in local coordinates, left edge at x = 0, front face z = 0)
function addFacade(P, s, { back = false } = {}) {
  const { W, He, Ht } = s, brick = hex(s.brick), trim = hex(s.trim || '#d6c9aa'), frame = hex('#e8dec8'), plaster = hex('#8a7456');
  const bcol = (x, y, z) => { if (back && z < -.29) return mul(plaster, y < 3.9 ? 1 : .6); const k = Math.min(1, y / Ht); return [brick[0] * (1 - .28 * k), brick[1] * (1 - .28 * k), brick[2] * (1 - .2 * k)]; };
  P.add(new THREE.ExtrudeGeometry(facadeShape(s), { depth: .3, bevelEnabled: false, curveSegments: 6 }), bcol, { at: [0, 0, -.3] });
  // plinth, stone bands, eave band
  P.box(W + .04, .6, .38, [W / 2, .3, -.14], mul(trim, .55));
  for (const [y0] of s.floors.slice(1)) P.box(W + .04, .16, .36, [W / 2, y0, -.13], trim, { hull: false });
  P.box(W + .06, .2, .38, [W / 2, He, -.12], trim, { hull: false });
  // copings / finial / cornice
  if (s.gable === 'step') {
    const n = s.steps || 4, tw = s.topW || 1.2, rise = (Ht - He) / n, run = (W - tw) / 2 / n;
    for (let i = 1; i <= n; i++) for (const sd of [0, 1]) { const x0 = run * (i - 1), x1 = run * i, cx = (x0 + x1) / 2; P.box(run + .14, .14, .42, [sd ? W - cx : cx, He + rise * i + .07, -.15], trim); }
    P.box(tw + .16, .14, .42, [W / 2, Ht + .07, -.15], trim);
    P.add(new THREE.SphereGeometry(.16, 8, 6), trim, { at: [W / 2, Ht + .36, -.15] });
  } else if (s.gable === 'flat') {
    P.box(W + .3, .3, .6, [W / 2, Ht + .15, -.05], trim);
  } else if (s.gable === 'spout') {
    P.box(1.0, .14, .42, [W / 2, Ht + .07, -.15], trim);
  } else {
    P.box(1.2, .14, .42, [W / 2, Ht + .07, -.15], trim);
    P.add(new THREE.SphereGeometry(.14, 8, 6), trim, { at: [W / 2, Ht + .3, -.15] });
  }
  // windows
  const lit = s.lit || (() => 0);
  const backWin = (cx, y, ww, wh, L) => {   // the inside of a window, seen when the front is open
    const pl = new THREE.PlaneGeometry(ww, wh); pl.rotateY(Math.PI);
    P.add(pl, L > 0 ? [1.3, .85, .4] : [.12, .14, .22], { glow: L > 0, at: [cx, y + wh / 2, -.305], hull: false });
    P.box(ww + .16, .1, .12, [cx, y - .05, -.34], hex('#5a3a22'), { hull: false });
  };
  s.floors.forEach(([y0, y1, n, skip], f) => {
    const ww = s.winW || Math.min(1.1, (W - .6) / n - .45), wh = (y1 - y0) * .6, wy = y0 + (y1 - y0) * .2;
    for (let i = 0; i < n; i++) { if (skip && skip.includes(i)) continue; win(P, W / n * (i + .5), wy, ww, wh, lit(f, i), s, frame, trim); if (back) backWin(W / n * (i + .5), wy, ww, wh, lit(f, i)); }
  });
  for (const [cx, y, ww, wh, L] of (s.gableWins || [])) win(P, cx, y, ww, wh, L, s, frame, trim, true);
  // door
  if (s.door) {
    const { x, w, h } = s.door, sill = .6, dcol = hex(s.doorCol || '#2c3a30');
    P.box(w, h, .1, [x, sill + h / 2, -.02], dcol);
    if (back) P.box(w, h, .06, [x, sill + h / 2, -.33], mul(dcol, .8), { hull: false });
    P.box(.06, h, .14, [x, sill + h / 2, .0], mul(dcol, .6), { hull: false });
    P.box(w + .34, .2, .3, [x, sill + h + .58, -.08], trim);
    for (const sd of [-1, 1]) P.box(.16, h + .5, .24, [x + sd * (w / 2 + .08), sill + (h + .5) / 2, -.08], trim);
    P.box(w, .42, .04, [x, sill + h + .25, .01], [1.7, 1.1, .5], { glow: true });
    for (let i = 0; i < 3; i++) P.box(w + .9 - i * .25, .2, .7 - i * .2, [x, .1 + i * .2 - .0, .32 - i * .1], mul(trim, .75 + i * .05));
  }
  if (s.hoist) { const [hx, hy] = s.hoist; P.box(.22, .22, .9, [hx, hy, .3], hex('#2a1c12')); P.box(.7, 1.0, .06, [hx, hy - .8, .0], hex('#3a2a1c')); }
}
function win(P, cx, y, ww, wh, L, s, frame, trim, small) {
  const t = .08, tY = y + wh * .64, z = .0;
  // arch above (cream), frame, glass, mullion + transom, sill
  if (!small) P.add(new THREE.RingGeometry(ww / 2 + .08, ww / 2 + .3, 10, 1, 0, Math.PI), mul(trim, .95), { at: [cx, y + wh + .06, .005], hull: false });
  P.box(ww + .12, wh + .12, .06, [cx, y + wh / 2, .02], frame, { hull: false });
  if (L > 0) P.add(new THREE.PlaneGeometry(ww - .04, wh - .04), (x, yy) => { const k = (yy - y) / wh; return [1.25 + .55 * k * L, .72 + .45 * k * L, .28 + .2 * k]; }, { glow: true, at: [cx, y + wh / 2, .06] });
  else P.add(new THREE.PlaneGeometry(ww - .04, wh - .04), (x, yy) => { const k = (yy - y) / wh; return [.1 + .08 * k, .12 + .09 * k, .2 + .12 * k]; }, { at: [cx, y + wh / 2, .06], hull: false });
  P.box(t, wh, .08, [cx, y + wh / 2, .09], frame, { hull: false });
  P.box(ww, t, .08, [cx, tY, .09], frame, { hull: false });
  P.box(ww + .3, .1, .2, [cx, y - .05, .06], trim, { hull: false });
  // shutters on the lower lights: open beside a lit window, closed over a dark one
  if (!small) {
    const sh = hex(s.shutter || '#2f4436'), sh2 = hex(s.shutter2 || '#8a2e22'), lh = tY - y - .04;
    if (L > 0) for (const sd of [-1, 1]) { P.box(ww / 2, lh, .05, [cx + sd * (ww * .75 + .1), y + lh / 2 + .02, .04], sh); P.box(ww / 2 - .1, .08, .06, [cx + sd * (ww * .75 + .1), y + lh * .5, .06], sh2, { hull: false }); }
    else for (const sd of [-1, 1]) { P.box(ww / 2 - .03, lh, .05, [cx + sd * ww / 4, y + lh / 2 + .02, .1], sh); P.box(ww / 2 - .12, .08, .06, [cx + sd * ww / 4, y + lh * .5, .13], sh2, { hull: false }); }
  }
}

// ---------------------------------------------------------------- the row
// specs: [{ x (centre), z, s }], hero = index of the house whose facade opens
export function buildRow(root, specs, heroIdx, { mirror = false } = {}) {
  const M = makeMats(mirror), P = new Parts(), H = new Parts();
  let hero = null;
  specs.forEach((r, idx) => {
    const s = r.s, x0 = r.x - s.W / 2, isHero = idx === heroIdx;
    if (!isHero) {
      const T = new Parts(); addFacade(T, s);
      for (const k of ['solid', 'hull', 'glow']) for (const g of T[k]) { g.translate(x0, 0, r.z || 0); P[k].push(g); }
      // body + roof behind the facade
      P.box(s.W - .02, s.He, DEPTH, [r.x, s.He / 2, (r.z || 0) - .3 - DEPTH / 2], mul(hex(s.brick), .7));
      const roof = new THREE.Shape(); roof.moveTo(0, 0); roof.lineTo(s.W / 2, s.Ht - s.He - .5); roof.lineTo(s.W, 0); roof.lineTo(0, 0);
      P.add(new THREE.ExtrudeGeometry(roof, { depth: DEPTH - .4, bevelEnabled: false }), hex('#25252c'), { at: [x0, s.He, (r.z || 0) - .3 - DEPTH + .2] });
    } else {
      // interior shell (open at the front): side walls, back wall, floors (floorboards on the ground floor), roof
      const W = s.W, D = 6.2, z0 = (r.z || 0) - .3, plaster = hex('#9a8262'), dark = hex('#2e2a34');
      const wallCol = (x, y) => y < 3.9 ? mul(plaster, .75 + .25 * (1 - y / 3.9)) : mul(plaster, .42);
      P.box(.25, s.He, D, [x0 + .125, s.He / 2, z0 - D / 2], wallCol);
      P.box(.25, s.He, D, [x0 + W - .125, s.He / 2, z0 - D / 2], wallCol);
      P.box(W, s.He, .25, [r.x, s.He / 2, z0 - D + .125], wallCol);
      const planks = 9; for (let i = 0; i < planks; i++) { const pw = (W - .5) / planks; P.box(pw - .015, .12, D - .25, [x0 + .25 + pw * (i + .5), .54, z0 - D / 2], mul(hex('#8a5a32'), .82 + .2 * ((i * 7) % 3) / 2), { hull: false }); }
      P.box(W - .5, .5, D - .25, [r.x, .24, z0 - D / 2], hex('#3a2a1c'), { hull: false });
      for (const [y0] of s.floors.slice(1)) P.box(W - .5, .22, D - .25, [r.x, y0, z0 - D / 2], dark);
      P.box(W - .5, .22, D - .25, [r.x, s.He, z0 - D / 2], dark);
      // a skirting board and a beam on the ground floor ceiling
      P.box(W - .5, .14, .06, [r.x, .67, z0 - D + .28], hex('#4a3020'), { hull: false });
      P.box(.22, .22, D - .25, [r.x, 3.75, z0 - D / 2], hex('#4a3020'));
      const roof = new THREE.Shape(); roof.moveTo(0, 0); roof.lineTo(W / 2, s.Ht - s.He - .5); roof.lineTo(W, 0); roof.lineTo(0, 0);
      P.add(new THREE.ExtrudeGeometry(roof, { depth: DEPTH - .4, bevelEnabled: false }), hex('#25252c'), { at: [x0, s.He, z0 - DEPTH + .1] });
      addFacade(H, s, { back: true });
      hero = { x0, z: r.z || 0, s };
    }
  });
  const row = meshes(P, M, root);
  // hero facade on its hinge (left edge)
  const pivot = new THREE.Group(); pivot.position.set(hero.x0, 0, hero.z); root.add(pivot);
  const hm = meshes(H, M, pivot);
  return { M, row, pivot, hero };
}

// quay (cobbled top + stone wall), lanterns, bollards: the parts that are not houses
export function buildQuay(root, M, lanterns, cobbleTex) {
  const P = new Parts();
  for (const x of lanterns) {
    P.add(new THREE.CylinderGeometry(.06, .08, 3.0, 8), hex('#16120f'), { at: [x, 1.5, 1.3] });
    P.box(.5, .1, .5, [x, 3.0, 1.3], hex('#16120f'));
    P.add(new THREE.ConeGeometry(.38, .3, 4), hex('#16120f'), { at: [x, 3.75, 1.3], m: new THREE.Matrix4().makeRotationY(Math.PI / 4) });
    P.box(.36, .52, .36, [x, 3.33, 1.3], [1.9, 1.25, .55], { glow: true });
  }
  for (let x = -26; x <= 26; x += 6.5) if (Math.abs(x + 1.7) > 4.2) P.add(new THREE.CylinderGeometry(.16, .2, .7, 10), hex('#1c1a18'), { at: [x + 1.7, .35, QE - .3] });
  const q = meshes(P, M, root);
  // the quay block (own mesh: cobble map)
  const top = new THREE.MeshToonMaterial({ map: cobbleTex, gradientMap: M.solid.gradientMap, color: M.solid.color.clone() }); top.onBeforeCompile = M.solid.onBeforeCompile;
  const quay = new THREE.Mesh(new THREE.PlaneGeometry(90, QE + 9), top); quay.rotation.x = -Math.PI / 2; quay.position.set(0, 0, (QE - 9) / 2); root.add(quay);
  const W2 = new Parts();
  W2.add(new THREE.PlaneGeometry(90, -WL), (x, y) => { const k = (y - WL) / -WL; return [.13 + .07 * k, .12 + .06 * k, .13 + .05 * k]; }, { at: [0, WL / 2, QE], hull: false });
  W2.box(90, .16, .3, [0, -.08, QE - .1], hex('#4a4640'));
  for (let x = -45; x < 45; x += 1.1) W2.box(.03, -WL - .2, .02, [x, WL / 2 - .1, QE + .01], [.06, .06, .07], { hull: false });
  const wall = meshes(W2, M, root);
  return { ...q, quay, wall };
}
