// _bahce_set.js : the walled university garden in Leiden, 1594 (one 3D toon set for g01_bahce: genis, acilis, solma, kis).
//
// World (units ~ metres, a standing kukla is h 1.75): ground y 0. Garden inside brick walls x in [-13, 13], z in [-14, 11]
// (front wall z 11 is the one the establishing camera cranes over). A 2.8 wide main path runs along z at x 0, a cross path
// at z ~ -1.1; 48 raised beds (1.25 x 4.5, soil top y .2, low wooden edging) in four quarters. Behind the back wall the
// gabled university building (step gables, many small-paned windows, slate roof) at z -22; trees and two neighbour houses
// beyond the side walls; a painted land strip with windmills and a painted sky far away. No towers, spires or crosses.
//
// Look: everything opaque is merged per material into vertex-coloured MeshToonMaterial meshes (3-step ramp) with one
// inverted-hull outline each; the hull width grows with distance (about constant pixels) and is capped in world units.
// The renderer has no shadow maps, so the sun's shadows are ANALYTIC: every toon material here traces its pixel toward the
// sun against the four walls (boxes) and the tree crowns (spheres) and dims the sun term (gardenShadow below).
// Tulips, leaves, stems and herbs are InstancedMeshes, posed every frame (sway, opening, wilting) by setTulip / setHerb.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { card, paintTex, rng, mix, lerp, clamp01, smoother } from '/engine/src/layer.js';
import { FONTS } from '/engine/src/kit.js';

export const WALL = { x: 13, zF: 11, zB: -14, h: 2.4, t: .45, cap: .16 };
export const SOIL = .2, EDGE = .27;
export const BED_W = 1.25, BED_L = 4.5;
export const BED_X = [2.025, 3.825, 5.625, 7.425, 9.225, 11.025];   // |x| of bed centres (6 columns each side of the main path)
export const BED_Z = [[4.95, 9.45], [-.15, 4.35], [-6.6, -2.1], [-11.7, -7.2]];   // z ranges of the four bed rows
export const NAMES = ['Admirael', 'Gouda', 'Viceroy', 'Semper Augustus'];

const hx = c => { const n = parseInt(c.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const mul = (c, k) => c.map(v => v * k);
export const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- materials
export function toonRamp() {
  const t = new THREE.DataTexture(new Uint8Array([95, 172, 255]), 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
}
// shared uniforms of the analytic sun shadow
export const SH = {
  uSun: { value: new THREE.Vector3(-.45, 1.25, .55).normalize() },
  uBoxMin: { value: [0, 1, 2, 3].map(() => new THREE.Vector3(1e3, 1e3, 1e3)) },
  uBoxMax: { value: [0, 1, 2, 3].map(() => new THREE.Vector3(1e3 + 1, 1e3 + 1, 1e3 + 1)) },
  uSph: { value: [0, 1, 2, 3, 4, 5, 6, 7].map(() => new THREE.Vector4(0, -1e3, 0, 0)) },
  uShadowK: { value: 1 },
};
const SHADOW_GLSL = `
uniform vec3 uSun; uniform vec3 uBoxMin[4]; uniform vec3 uBoxMax[4]; uniform vec4 uSph[8]; uniform float uShadowK;
varying vec3 vGW;
float gardenShadow(vec3 p) {
  if (uShadowK <= 0.0) return 1.0;
  vec3 d = uSun; vec3 inv = 1.0 / d; float occ = 0.0;
  p += d * 0.02;
  for (int i = 0; i < 4; i++) {
    vec3 t0 = (uBoxMin[i] - p) * inv, t1 = (uBoxMax[i] - p) * inv;
    vec3 tn = min(t0, t1), tf = max(t0, t1);
    float a = max(max(tn.x, tn.y), max(tn.z, 0.0)), b = min(min(tf.x, tf.y), tf.z);
    occ = max(occ, smoothstep(0.0, 0.09, b - a));
  }
  for (int i = 0; i < 8; i++) {
    vec4 s = uSph[i];
    if (s.w > 0.0) {
      vec3 oc = s.xyz - p; float tc = dot(oc, d);
      if (tc > 0.0) { float h2 = dot(oc, oc) - tc * tc; float r2 = s.w * s.w; occ = max(occ, smoothstep(0.0, r2 * 0.35, r2 - h2) * 0.8); }
    }
  }
  return 1.0 - occ * uShadowK;
}
`;
const LIGHTS_SH = THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',
  'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= gSh;');
function shadowed(mat) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, SH);
    sh.vertexShader = 'varying vec3 vGW;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 gW = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        gW = instanceMatrix * gW;
      #endif
      vGW = (modelMatrix * gW).xyz;`);
    sh.fragmentShader = SHADOW_GLSL + sh.fragmentShader.replace('#include <lights_fragment_begin>', 'float gSh = gardenShadow(vGW);\n' + LIGHTS_SH)
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n if (any(isnan(gl_FragColor)) || any(isinf(gl_FragColor))) gl_FragColor = vec4(diffuseColor.rgb * 0.7, 1.0);');
  };
  mat.customProgramCacheKey = () => 'bahce-sh';
  return mat;
}
export function toon(opts = {}, ramp) { return shadowed(new THREE.MeshToonMaterial({ gradientMap: ramp, ...opts })); }
// inverted hull: width = k * view depth, capped at mx world units (keeps about the same pixel width near and far)
export function hullMat(k = .0021, mx = .045, col = '#1b1411') {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { k: { value: k }, mx: { value: mx }, col: { value: new THREE.Color(col) } },
    vertexShader: `uniform float k; uniform float mx;
      void main() {
        vec4 p = vec4(position, 1.0); vec3 n = normal;
        #ifdef USE_INSTANCING
          p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
        #endif
        vec4 w = modelMatrix * p; n = normalize(mat3(modelMatrix) * n);
        float d = -(viewMatrix * w).z;
        w.xyz += n * min(k * d, mx);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `uniform vec3 col; void main() { gl_FragColor = vec4(col, 1.0); }` });
}

// ---------------------------------------------------------------- merged parts
function worldUV(g, s) {
  const P = g.attributes.position, N = g.attributes.normal, uv = new Float32Array(P.count * 2);
  for (let i = 0; i < P.count; i++) {
    const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), nz = Math.abs(N.getZ(i));
    let u, v;
    if (ny >= nx && ny >= nz) { u = P.getX(i); v = P.getZ(i); } else if (nx >= nz) { u = P.getZ(i); v = P.getY(i); } else { u = P.getX(i); v = P.getY(i); }
    uv[i * 2] = u / s; uv[i * 2 + 1] = v / s;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}
// drop zero-area triangles and repair zero normals (a zero normal is a NaN pixel in the toon shader: a black dot with a bloom halo)
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _cc = new THREE.Vector3(), _n = new THREE.Vector3();
function clean(g) {
  const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, keep = [];
  for (let t = 0; t + 2 < P.count; t += 3) {
    _a.fromBufferAttribute(P, t); _b.fromBufferAttribute(P, t + 1).sub(_a); _cc.fromBufferAttribute(P, t + 2).sub(_a);
    _n.crossVectors(_b, _cc); const ar = _n.length(); if (ar < 1e-7) continue; _n.divideScalar(ar);
    for (let k = 0; k < 3; k++) { const L = Math.hypot(N.getX(t + k), N.getY(t + k), N.getZ(t + k)); if (!(L > .5)) N.setXYZ(t + k, _n.x, _n.y, _n.z); else N.setXYZ(t + k, N.getX(t + k) / L, N.getY(t + k) / L, N.getZ(t + k) / L); }
    keep.push(t);
  }
  if (keep.length * 3 === P.count) return g;
  const out = new THREE.BufferGeometry();
  for (const [name, A] of [['position', P], ['normal', N], ['uv', U]]) { if (!A) continue; const sz = A.itemSize, arr = new Float32Array(keep.length * 3 * sz);
    keep.forEach((t, i) => { for (let k = 0; k < 3 * sz; k++) arr[i * 3 * sz + k] = A.array[t * sz + k]; }); out.setAttribute(name, new THREE.BufferAttribute(arr, sz)); }
  return out;
}
class Parts {
  constructor() { this.b = {}; this.hull = []; }
  add(geo, col, { mat = 'solid', hull = true, m = null, at = null, uv = 0 } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (m) g.applyMatrix4(m);
    if (at) g.translate(...at);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    g = clean(g);
    if (uv) worldUV(g, uv);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.clearGroups();
    const P = g.attributes.position, n = P.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.set(typeof col === 'function' ? col(P.getX(i), P.getY(i), P.getZ(i)) : col, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    (this.b[mat] ??= []).push(g);
    if (hull) { const p = new THREE.BufferGeometry(); p.setAttribute('position', P.clone()); const mv = mergeVertices(p, 1e-3); mv.computeVertexNormals(); this.hull.push(mv.toNonIndexed()); }
  }
  box(w, h, d, at, col, o = {}) { this.add(new THREE.BoxGeometry(w, h, d), col, { ...o, at }); }
  build(parent, mats, hullM) {
    const out = {};
    for (const k in this.b) { const me = new THREE.Mesh(mergeGeometries(this.b[k]), mats[k]); me.frustumCulled = false; parent.add(me); out[k] = me; }
    if (this.hull.length && hullM) { out.hull = new THREE.Mesh(mergeGeometries(this.hull), hullM); out.hull.frustumCulled = false; parent.add(out.hull); }
    return out;
  }
}

// ---------------------------------------------------------------- texture painters (tiling)
function dots(g, w, h, n, seed, fn) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = R() * w, y = R() * h, a = fn(R);
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { if (Math.abs(x + ox - w / 2) > w * .5 + a.r * 2 || Math.abs(y + oy - h / 2) > h * .5 + a.r * 2) continue;
      g.fillStyle = a.c; g.beginPath(); g.ellipse(x + ox, y + oy, a.r, a.r * a.e, a.rot, 0, 7); g.fill(); }
  }
}
function gravelPaint(g, w, h) {
  g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, h);
  dots(g, w, h, 900, 21, R => ({ r: (1.5 + R() * 3) * w / 512, e: .7 + R() * .3, rot: R() * 3, c: R() < .55 ? `rgba(150,128,98,${.25 + R() * .3})` : R() < .7 ? `rgba(110,100,92,${.25 + R() * .2})` : `rgba(255,252,244,${.5 + R() * .4})` }));
  dots(g, w, h, 2200, 22, R => ({ r: (.8 + R() * 1.2) * w / 512, e: 1, rot: 0, c: R() < .6 ? `rgba(130,110,85,${.2 + R() * .25})` : `rgba(255,255,250,${.35 + R() * .3})` }));
}
function soilPaint(g, w, h) {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  dots(g, w, h, 700, 31, R => ({ r: (3 + R() * 7) * w / 512, e: .6 + R() * .4, rot: R() * 3, c: R() < .6 ? `rgba(60,35,20,${.12 + R() * .2})` : `rgba(255,235,210,${.08 + R() * .12})` }));
  dots(g, w, h, 1600, 32, R => ({ r: (1 + R() * 2) * w / 512, e: 1, rot: 0, c: R() < .5 ? `rgba(40,25,15,${.25 + R() * .25})` : `rgba(255,240,220,${.15 + R() * .2})` }));
}
function grassPaint(g, w, h) {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  dots(g, w, h, 1400, 41, R => ({ r: (2 + R() * 5) * w / 512, e: .4 + R() * .4, rot: R() * 3, c: R() < .55 ? `rgba(40,70,20,${.1 + R() * .15})` : `rgba(255,255,200,${.08 + R() * .12})` }));
}
function snowPatchPaint(g, w, h) {
  g.clearRect(0, 0, w, h);
  dots(g, w, h, 26, 71, R => ({ r: (8 + R() * 18) * w / 512, e: .3 + R() * .4, rot: R() * 3, c: '#ffffff' }));
  dots(g, w, h, 260, 72, R => ({ r: (1.5 + R() * 4) * w / 512, e: .6 + R() * .4, rot: R() * 3, c: '#ffffff' }));
}
function brickPaint(g, w, h) {
  const rows = 8, bw = w / 4, rh = h / rows, R = rng(51);
  g.fillStyle = '#e6dccd'; g.fillRect(0, 0, w, h);                 // mortar
  for (let r = 0; r < rows; r++) for (let i = -1; i < 5; i++) {
    const x = i * bw + (r % 2) * bw / 2, k = .9 + R() * .14;
    g.fillStyle = `rgb(${Math.round(255 * k)},${Math.round(250 * k)},${Math.round(246 * k)})`; g.fillRect(x + w / 128, r * rh + h / 128, bw - w / 64, rh - h / 64);
  }
}
function tilePaint(g, w, h) {
  const rows = 8, R = rng(61); g.fillStyle = '#d0ccc8'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < rows; r++) for (let i = -1; i < 7; i++) {
    const tw = w / 6, x = i * tw + (r % 2) * tw / 2, y = r * h / rows, k = .9 + R() * .12;
    g.fillStyle = `rgb(${Math.round(255 * k)},${Math.round(253 * k)},${Math.round(250 * k)})`; g.beginPath(); g.roundRect(x + 2, y + 1, tw - 4, h / rows - 3, [0, 0, tw * .3, tw * .3]); g.fill();
  }
}
// leaded cross window: glass with many small panes above, red shutters below (Dutch, around 1600)
function windowPaint(g, w, h) {
  const f = w * .09;
  g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, h);
  const gx = f, gy = f, gw = w - 2 * f, gh = h - 2 * f, split = gy + gh * .56;
  const gr = g.createLinearGradient(0, gy, w * .3, split); gr.addColorStop(0, '#c4d8e8'); gr.addColorStop(.45, '#7d97b4'); gr.addColorStop(1, '#3e4e68');
  for (const [x0] of [[gx], [w / 2 + f * .3]]) { g.fillStyle = gr; g.fillRect(x0, gy, gw / 2 - f * .3, split - gy - f * .3); }
  // lead lines (small panes)
  g.strokeStyle = 'rgba(40,46,60,.85)'; g.lineWidth = w * .014;
  for (let x = gx; x <= w - f; x += gw / 8) { g.beginPath(); g.moveTo(x, gy); g.lineTo(x, split); g.stroke(); }
  for (let y = gy; y <= split; y += (split - gy) / 7) { g.beginPath(); g.moveTo(gx, y); g.lineTo(w - f, y); g.stroke(); }
  // reflection streak
  g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(gx + gw * .1, split); g.lineTo(gx + gw * .32, gy); g.lineTo(gx + gw * .45, gy); g.lineTo(gx + gw * .23, split); g.fill();
  // shutters below
  for (const x0 of [gx, w / 2 + f * .3]) {
    const sw = gw / 2 - f * .3, sy = split + f * .3, sh = h - f - sy;
    g.fillStyle = '#a3342a'; g.fillRect(x0, sy, sw, sh);
    g.lineWidth = w * .022; g.strokeStyle = '#efe6d2'; g.strokeRect(x0 + sw * .16, sy + sh * .14, sw * .68, sh * .72);   // a plain panel (no X: faith-neutral)
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x0, sy + sh * .9, sw, sh * .1);
  }
  // frame + cross
  g.fillStyle = '#efe6d2'; g.fillRect(w / 2 - f * .3, 0, f * .6, h); g.fillRect(0, split - f * .3, w, f * .6);
  g.strokeStyle = '#1b1411'; g.lineWidth = w * .035; g.strokeRect(w * .0175, h * .0175 * w / h, w - w * .035, h - h * .035 * w / h);
}
function stakePaint(name) {
  return (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d9c49a'); gr.addColorStop(1, '#b89a6c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const R = rng(name.length * 13); g.strokeStyle = 'rgba(90,60,30,.25)'; g.lineWidth = h * .02;
    for (let i = 0; i < 7; i++) { const y = R() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + h * .05, w * .6, y - h * .05, w, y + h * .02); g.stroke(); }
    g.strokeStyle = '#1b1411'; g.lineWidth = h * .07; g.strokeRect(0, 0, w, h);
    g.fillStyle = '#2a1a10'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = h * .5; g.font = `700 ${fs}px ${FONTS.script}`; const tw = g.measureText(name).width; if (tw > w * .86) { fs *= w * .86 / tw; g.font = `700 ${fs}px ${FONTS.script}`; }
    g.fillText(name, w / 2, h * .54);
  };
}

// ---------------------------------------------------------------- sky + far land (painted cards)
function cloud(g, x, y, s, R, { top = '#fffdf6', bot = '#d6e0ec', a = 1 } = {}) {
  const n = 5 + Math.floor(R() * 4), puffs = [];
  for (let i = 0; i < n; i++) { const k = i / (n - 1) - .5; puffs.push([x + k * s * 2.2 + (R() - .5) * s * .3, y - Math.cos(k * 2.6) * s * (.35 + R() * .35), s * (.38 + R() * .3) * (1 - Math.abs(k) * .5)]); }
  g.save(); g.globalAlpha = a; g.beginPath();
  for (const [px, py, r] of puffs) { g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); }
  g.rect(x - s * 1.15, y - s * .3, s * 2.3, s * .3);
  const gr = g.createLinearGradient(0, y - s * 1.1, 0, y); gr.addColorStop(0, top); gr.addColorStop(.6, top); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fill(); g.restore();
}
function skyDay(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3f86cf'); gr.addColorStop(.42, '#79b3e4'); gr.addColorStop(.7, '#b9daf0'); gr.addColorStop(.86, '#eef0e6'); gr.addColorStop(1, '#f4ecd8');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // the sun is out of frame, upper left: a soft warm-white glow, no disc
  const sx = w * .3, sy = h * .02, sg = g.createRadialGradient(sx, sy, 0, sx, sy, w * .22);
  sg.addColorStop(0, 'rgba(255,250,228,.95)'); sg.addColorStop(.25, 'rgba(255,240,205,.5)'); sg.addColorStop(.6, 'rgba(255,236,200,.14)'); sg.addColorStop(1, 'rgba(255,236,200,0)');
  g.fillStyle = sg; g.fillRect(0, 0, w, h);
  const R = rng(77), u = w / 3000;
  for (const [x, y, s] of [[.18, .5, 120], [.4, .42, 150], [.55, .56, 95], [.7, .38, 170], [.86, .52, 110], [.08, .36, 130], [.47, .66, 70], [.62, .7, 60], [.32, .64, 80], [.78, .64, 75], [.96, .44, 120]])
    cloud(g, x * w, y * h, s * u * 1.6, R);
}
function skyGrey(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6f7c8c'); gr.addColorStop(.45, '#95a0ad'); gr.addColorStop(.8, '#bcc3cb'); gr.addColorStop(1, '#cdd1d4');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const R = rng(78), u = w / 3000;
  g.filter = `blur(${Math.round(w / 260)}px)`;
  for (let i = 0; i < 30; i++) { const x = R() * w, y = h * (.2 + R() * .55), s = (90 + R() * 160) * u * 1.6; cloud(g, x, y, s, R, { top: R() < .5 ? '#aab3be' : '#919cab', bot: '#808b9a', a: .45 }); }
  g.filter = 'none';
}
// far land: a meadow strip, hedgerows, tree masses, low farm roofs with step gables (no towers); winter = snow
function farLand(winter) {
  return (g, w, h) => {
    const R = rng(winter ? 88 : 87), base = h * .72;
    const haze = winter ? '#b6bec8' : '#a9c3cf', tree = winter ? '#8b94a0' : '#7c9e8a', tree2 = winter ? '#9aa2ac' : '#94b29a';
    // tree masses (rolling canopies) / bare winter trees
    for (let layer = 0; layer < 2; layer++) {
      g.fillStyle = layer ? tree : tree2;
      for (let x = -20; x < w + 20;) {
        const s = (18 + R() * 30) * w / 2600, y = base - (layer ? 4 : 14) * w / 2600;
        if (!winter) { g.beginPath(); g.arc(x, y - s * .6, s, Math.PI, 0); g.arc(x + s * .9, y - s * .3, s * .7, Math.PI, 0); g.lineTo(x + s * 1.6, y + 2); g.lineTo(x - s, y + 2); g.fill(); }
        else { g.strokeStyle = layer ? '#7d8693' : '#98a0ab'; g.lineWidth = Math.max(1, s * .08); for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (k - 2.5) * s * .25, y - s * (1.1 + R() * .5)); g.stroke(); } g.beginPath(); g.ellipse(x, y - s * .9, s * .8, s * .55, 0, 0, 7); g.globalAlpha = .35; g.fill(); g.globalAlpha = 1; }
        x += s * (1.4 + R() * 1.6);
      }
    }
    // farmhouses with step gables and hay ricks
    for (let i = 0; i < 9; i++) {
      const x = w * (.05 + i * .11 + R() * .04), bw = (34 + R() * 26) * w / 2600, bh = bw * (.55 + R() * .2), y = base + 2;
      g.fillStyle = winter ? '#a7a3a6' : '#b08a7c'; g.fillRect(x, y - bh, bw, bh);
      g.fillStyle = winter ? '#e8ecef' : '#7d6a66';
      g.beginPath(); g.moveTo(x - bw * .05, y - bh); g.lineTo(x + bw * .5, y - bh - bw * .55); g.lineTo(x + bw * 1.05, y - bh); g.fill();
      g.fillStyle = winter ? '#8f8a8f' : '#9c7366'; const st = 3, sw = bw * .32;
      for (let k = 0; k < st; k++) { const kw = sw * (1 - k / st), kh = bh * .18; g.fillRect(x + bw - sw * .2 - kw / 2 + sw * .1, y - bh - kh * (k + 1), kw, kh); }
      g.fillStyle = 'rgba(40,50,60,.35)'; g.fillRect(x + bw * .2, y - bh * .55, bw * .12, bw * .12); g.fillRect(x + bw * .55, y - bh * .55, bw * .12, bw * .12);
    }
    // meadow / snow field, then haze over everything
    const mg = g.createLinearGradient(0, base, 0, h); mg.addColorStop(0, winter ? '#dfe3e6' : '#9cbf74'); mg.addColorStop(1, winter ? '#cfd5da' : '#86ad62');
    g.fillStyle = mg; g.fillRect(0, base, w, h - base);
    g.strokeStyle = winter ? 'rgba(120,128,140,.4)' : 'rgba(70,110,60,.45)'; g.lineWidth = 2 * w / 2600;
    for (let i = 0; i < 14; i++) { const y = base + (h - base) * (.15 + R() * .8); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (R() - .5) * 8); g.stroke(); }
    const hz = g.createLinearGradient(0, h * .3, 0, h); hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(.5, winter ? 'rgba(190,198,206,.35)' : 'rgba(200,222,232,.4)'); hz.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = hz; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  };
}
// windmill body (painted, sails are a separate card)
function millBody(winter) {
  return (g, w, h) => {
    const cx = w / 2, b = h * .98, t = h * .28, bw = w * .34, tw = w * .2;
    g.fillStyle = winter ? '#9a9aa2' : '#8f7f78';
    g.beginPath(); g.moveTo(cx - bw / 2, b); g.lineTo(cx - tw / 2, t); g.lineTo(cx + tw / 2, t); g.lineTo(cx + bw / 2, b); g.fill();
    g.fillStyle = winter ? '#e9edf0' : '#6a5a58'; g.beginPath(); g.moveTo(cx - tw * .62, t + 2); g.quadraticCurveTo(cx, t - h * .16, cx + tw * .62, t + 2); g.fill();
    g.fillStyle = 'rgba(40,40,50,.5)'; g.fillRect(cx - w * .03, b - h * .12, w * .06, h * .12); g.fillRect(cx - w * .025, t + h * .2, w * .05, w * .05);
    g.strokeStyle = winter ? '#8a8a92' : '#7a6a62'; g.lineWidth = w * .02; g.beginPath(); g.moveTo(cx + bw * .4, b); g.lineTo(cx + bw * .9, b - h * .35); g.stroke();
  };
}
function millSails(winter) {
  return (g, w, h) => {
    const cx = w / 2, cy = h / 2, L = w * .48, col = winter ? '#83868f' : '#6e625e';
    g.strokeStyle = col; g.lineWidth = w * .022;
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + ca * L, cy + sa * L); g.stroke();
      g.save(); g.translate(cx, cy); g.rotate(a);
      g.fillStyle = winter ? 'rgba(220,224,230,.75)' : 'rgba(236,226,206,.85)'; g.fillRect(L * .2, 0, L * .78, L * .17);
      g.strokeStyle = col; g.lineWidth = w * .008; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(L * (.2 + i * .13), 0); g.lineTo(L * (.2 + i * .13), L * .17); g.stroke(); } g.strokeRect(L * .2, 0, L * .78, L * .17);
      g.restore();
    }
    g.fillStyle = col; g.beginPath(); g.arc(cx, cy, w * .03, 0, 7); g.fill();
  };
}
// a bird (2D card, flaps): wing phase p in radians
export function birdPaint(g, w, h, p = 0) {
  const cx = w / 2, cy = h * .55, s = w * .42, k = Math.sin(p);
  g.strokeStyle = '#2b2a33'; g.lineWidth = w * .06; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(cx - s, cy - k * s * .55); g.quadraticCurveTo(cx - s * .45, cy - s * .25 - k * s * .3, cx, cy); g.quadraticCurveTo(cx + s * .45, cy - s * .25 - k * s * .3, cx + s, cy - k * s * .55); g.stroke();
  g.fillStyle = '#2b2a33'; g.beginPath(); g.ellipse(cx, cy + w * .02, w * .07, w * .045, 0, 0, 7); g.fill();
}

// ---------------------------------------------------------------- the set
export function buildGarden(G) {
  const S = { G };
  const ramp = toonRamp();
  const tex = (draw, px, rep) => { const P = paintTex(px, px, draw); P.tex.wrapS = P.tex.wrapT = THREE.RepeatWrapping; if (rep) P.tex.repeat.set(rep, rep); return P.tex; };
  const T = { gravel: tex(gravelPaint, 512), soil: tex(soilPaint, 512), grass: tex(grassPaint, 512), brick: tex(brickPaint, 256), tile: tex(tilePaint, 256) };
  const win = paintTex(128, 200, windowPaint);
  const M = S.M = {
    solid: toon({ vertexColors: true }, ramp),
    brick: toon({ vertexColors: true, map: T.brick }, ramp),
    roof: toon({ vertexColors: true, map: T.tile }, ramp),
    soil: toon({ vertexColors: true, map: T.soil }, ramp),
    gravel: toon({ vertexColors: true, map: T.gravel }, ramp),
    grass: toon({ map: T.grass }, ramp),
    glass: toon({ vertexColors: true, map: win.tex }, ramp),
    snow: toon({ vertexColors: true }, ramp),
    snowSoil: toon({ vertexColors: true, map: tex(snowPatchPaint, 512), alphaTest: .5 }, ramp),
    hedge: toon({ vertexColors: true }, ramp),
  };
  M.ramp = ramp;
  const HULL = S.hull = hullMat(.0021, .045);
  S.hullThin = hullMat(.0016, .006);

  // ---- lights (inside G)
  S.amb = new THREE.AmbientLight('#ffffff', .1); G.add(S.amb);
  S.hemi = new THREE.HemisphereLight('#d4e4fa', '#b49c76', 1.0); G.add(S.hemi);
  S.sun = new THREE.DirectionalLight('#fff0da', 2.25); S.sun.position.copy(SH.uSun.value).multiplyScalar(50); G.add(S.sun); G.add(S.sun.target);
  S.fill = new THREE.DirectionalLight('#dfe7f2', 0); S.fill.position.set(-10, 30, 25); G.add(S.fill); G.add(S.fill.target);

  // ---- analytic shadow casters: the four walls + tree crowns (filled below)
  const { x: WX, zF, zB, h: WH, t: WT, cap } = WALL;
  const boxes = [[[-WX - WT / 2, 0, zF - WT / 2], [WX + WT / 2, WH + cap, zF + WT / 2]], [[-WX - WT / 2, 0, zB - WT / 2], [WX + WT / 2, WH + cap, zB + WT / 2]],
    [[-WX - WT / 2, 0, zB], [-WX + WT / 2, WH + cap, zF]], [[WX - WT / 2, 0, zB], [WX + WT / 2, WH + cap, zF]]];
  boxes.forEach(([a, b], i) => { SH.uBoxMin.value[i].set(...a); SH.uBoxMax.value[i].set(...b); });

  // ---- sky + far land + windmills (painted cards, unlit)
  S.skyDay = card(G, 560, 210, skyDay, { px: 5.5, pos: [-30, 58, -170], order: -10, noDepth: true });
  S.skyGrey = card(G, 560, 210, skyGrey, { px: 4, pos: [-30, 58, -169.5], order: -9, noDepth: true }); S.skyGrey.material.opacity = 0;
  S.landDay = card(G, 300, 26, farLand(false), { px: 9, pos: [-10, 5.5, -95], order: -8 });
  S.landWin = card(G, 300, 26, farLand(true), { px: 9, pos: [-10, 5.5, -94.8], order: -7 }); S.landWin.material.opacity = 0;
  S.mills = [];
  for (const [x, z, s, ph] of [[-46, -92, 1, .3], [34, -93, .8, 1.4], [-8, -93.5, .62, 2.2]]) {
    const y = 1.2;
    const bd = card(G, 5.5 * s, 11 * s, millBody(false), { px: 40, pos: [x, y + 5.5 * s - 1.5, z], order: -6 });
    const bw = card(G, 5.5 * s, 11 * s, millBody(true), { px: 40, pos: [x, y + 5.5 * s - 1.5, z + .05], order: -5 }); bw.material.opacity = 0;
    const sl = card(G, 13 * s, 13 * s, millSails(false), { px: 40, pos: [x, y + 11 * s * .72 - 1.5, z + .2], order: -4 });
    const sw = card(G, 13 * s, 13 * s, millSails(true), { px: 40, pos: [x, y + 11 * s * .72 - 1.5, z + .25], order: -3 }); sw.material.opacity = 0;
    S.mills.push({ bd, bw, sl, sw, ph });
  }

  // ---- ground: gravel inside the walls, grass outside
  const P = new Parts();
  const gravelCol = hx('#d6c8a8');
  P.add(new THREE.BoxGeometry(2 * WX, .1, zF - zB), gravelCol, { mat: 'gravel', hull: false, at: [0, -.05, (zF + zB) / 2], uv: 2.2 });
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), M.grass); grass.rotation.x = -Math.PI / 2; grass.position.y = -.02;
  T.grass.repeat.set(400 / 3, 400 / 3); M.grass.color.set('#93b964'); G.add(grass); S.grass = grass;

  // ---- walls (brick body, stone coping, pilasters), a gate in the back wall
  const brickCol = hx('#c66a4a'), stone = hx('#e8dcc2'), stoneD = hx('#cfc1a2');
  const wallSeg = (x0, x1, z0, z1) => {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    P.box(w, WH, d, [cx, WH / 2, cz], (x, y) => mul(brickCol, .86 + .14 * Math.min(1, y / WH)), { mat: 'brick', uv: 1 });
    P.box(w + (w > d ? .14 : .2), cap, d + (d > w ? .14 : .2), [cx, WH + cap / 2, cz], stone);
    P.box(w + .06, .32, d + .06, [cx, .16, cz], mul(brickCol, .7), { mat: 'brick', uv: 1, hull: false });
  };
  wallSeg(-WX - WT / 2, WX + WT / 2, zF - WT / 2, zF + WT / 2);
  wallSeg(-WX - WT / 2, -.95, zB - WT / 2, zB + WT / 2); wallSeg(.95, WX + WT / 2, zB - WT / 2, zB + WT / 2);
  wallSeg(-WX - WT / 2, -WX + WT / 2, zB, zF); wallSeg(WX - WT / 2, WX + WT / 2, zB, zF);
  const pil = (x, z) => { P.box(.56, WH + .12, .56, [x, (WH + .12) / 2, z], mul(brickCol, .95), { mat: 'brick', uv: 1 }); P.box(.7, .14, .7, [x, WH + .19, z], stone); P.add(new THREE.SphereGeometry(.17, 8, 6), stone, { at: [x, WH + .4, z] }); };
  for (let x = -WX; x <= WX + .01; x += 3.25) { pil(x, zF); if (Math.abs(x) > 1.5) pil(x, zB); }
  for (let z = zB + 3.125; z < zF - .5; z += 3.125) { pil(-WX, z); pil(WX, z); }
  // gate: stone posts with ball finials, a lintel, closed green doors
  for (const s of [-1, 1]) { P.box(.6, 3.0, .7, [s * 1.25, 1.5, zB], stone); P.box(.76, .16, .86, [s * 1.25, 3.08, zB], stoneD); P.add(new THREE.SphereGeometry(.26, 10, 8), stone, { at: [s * 1.25, 3.42, zB] }); }
  P.box(1.95, .4, .6, [0, 2.75, zB], stone); P.box(2.1, .12, .7, [0, 2.99, zB], stoneD);
  for (const s of [-1, 1]) { P.box(.94, 2.5, .1, [s * .48, 1.25, zB], hx('#3d5a45')); P.box(.7, .08, .12, [s * .48, .7, zB + .03], hx('#2c3f31'), { hull: false }); P.box(.7, .08, .12, [s * .48, 1.9, zB + .03], hx('#2c3f31'), { hull: false }); }

  // ---- beds: soil box with a textured top, wooden edging boards (snow caps in a separate part)
  const SN = new Parts();
  const wood = hx('#b0814e'), soilCol = hx('#94684a'), snowCol = hx('#f4f7fb');
  S.beds = [];
  let bi = 0;
  for (const [z0, z1] of BED_Z) for (const sx of [-1, 1]) for (const ax of BED_X) {
    const x = sx * ax, cz = (z0 + z1) / 2;
    P.box(BED_W - .08, SOIL, BED_L - .08, [x, SOIL / 2, cz], soilCol, { mat: 'soil', hull: false, uv: 1.3 });
    const bt = .06;
    for (const s of [-1, 1]) {
      P.box(bt, EDGE, BED_L, [x + s * (BED_W / 2 - bt / 2), EDGE / 2, cz], (xx, y) => mul(wood, .8 + .2 * y / EDGE));
      P.box(BED_W - 2 * bt, EDGE, bt, [x, EDGE / 2, cz + s * (BED_L / 2 - bt / 2)], (xx, y) => mul(wood, .8 + .2 * y / EDGE));
      SN.box(bt + .03, .035, BED_L + .02, [x + s * (BED_W / 2 - bt / 2), EDGE + .016, cz], snowCol, { mat: 'snow', hull: false });
      SN.box(BED_W, .035, bt + .03, [x, EDGE + .016, cz + s * (BED_L / 2 - bt / 2)], snowCol, { mat: 'snow', hull: false });
    }
    // a few drifts of snow on the soil along the edges
    SN.box(BED_W - .2, .02, .18, [x, SOIL + .01, cz + BED_L / 2 - .2], mul(snowCol, .96), { mat: 'snow', hull: false });
    S.beds.push({ i: bi++, x, z0, z1, cz, sx, col: BED_X.indexOf(ax), row: BED_Z.findIndex(r => r[0] === z0) });
  }
  // patchy snow lying on the soil (winter): one tiling alpha-tested texture in world uv
  for (const bd of S.beds) SN.add(new THREE.PlaneGeometry(BED_W - .1, BED_L - .1).rotateX(-Math.PI / 2), snowCol, { mat: 'snowSoil', hull: false, at: [bd.x, SOIL + .006, bd.cz], uv: 2.6 });
  // snow on walls, copings, pilasters, gate
  const snowSeg = (x0, x1, z0, z1) => SN.box(x1 - x0 + .16, .07, z1 - z0 + .16, [(x0 + x1) / 2, WH + cap + .035, (z0 + z1) / 2], snowCol, { mat: 'snow', hull: false });
  snowSeg(-WX - WT / 2, WX + WT / 2, zF - WT / 2, zF + WT / 2); snowSeg(-WX - WT / 2, -.95, zB - WT / 2, zB + WT / 2); snowSeg(.95, WX + WT / 2, zB - WT / 2, zB + WT / 2);
  snowSeg(-WX - WT / 2, -WX + WT / 2, zB, zF); snowSeg(WX - WT / 2, WX + WT / 2, zB, zF);
  for (let x = -WX; x <= WX + .01; x += 3.25) for (const z of (Math.abs(x) > 1.5 ? [zF, zB] : [zF])) SN.add(new THREE.SphereGeometry(.15, 8, 5, 0, 6.3, 0, 1.4), snowCol, { mat: 'snow', hull: false, at: [x, WH + .45, z] });
  for (let z = zB + 3.125; z < zF - .5; z += 3.125) for (const x of [-WX, WX]) SN.add(new THREE.SphereGeometry(.15, 8, 5, 0, 6.3, 0, 1.4), snowCol, { mat: 'snow', hull: false, at: [x, WH + .45, z] });
  for (const s of [-1, 1]) SN.add(new THREE.SphereGeometry(.24, 10, 6, 0, 6.3, 0, 1.3), snowCol, { mat: 'snow', hull: false, at: [s * 1.25, 3.5, zB] });
  SN.box(2.2, .07, .74, [0, 3.09, zB], snowCol, { mat: 'snow', hull: false });

  // ---- hedges along the side walls, topiary cones + a sundial at the crossing, pots, a bench, a wheelbarrow, cans
  const hedgeCol = (x, y) => mul(hx('#3f7a36'), .82 + .25 * Math.min(1, y / .6));
  for (const s of [-1, 1]) for (const [z0, z1] of [[-12.6, -1.95], [-.3, 10.3]]) {
    P.box(.55, .6, z1 - z0, [s * 12.42, .3, (z0 + z1) / 2], hedgeCol, { mat: 'hedge' });
    SN.box(.6, .05, z1 - z0 + .04, [s * 12.42, .625, (z0 + z1) / 2], snowCol, { mat: 'snow', hull: false });
  }
  for (const [x, z] of [[-1.05, -.4], [1.05, -.4], [-1.05, -1.85], [1.05, -1.85]]) {
    P.add(new THREE.CylinderGeometry(.2, .16, .32, 10), hx('#b8603e'), { at: [x, .16, z] });
    P.add(new THREE.ConeGeometry(.27, .95, 10), (xx, y) => mul(hx('#356e31'), .85 + .3 * (y - .32)), { mat: 'hedge', at: [x, .32 + .475, z] });
    SN.add(new THREE.ConeGeometry(.12, .25, 10), snowCol, { mat: 'snow', hull: false, at: [x, .32 + .85, z] });
  }
  // sundial (stone pedestal + plate + gnomon)
  P.add(new THREE.CylinderGeometry(.32, .38, .14, 12), stoneD, { at: [0, .07, -1.12] });
  P.add(new THREE.CylinderGeometry(.13, .17, .82, 10), stone, { at: [0, .55, -1.12] });
  P.add(new THREE.CylinderGeometry(.3, .26, .08, 14), stone, { at: [0, 1.0, -1.12] });
  P.box(.03, .16, .22, [0, 1.11, -1.12], hx('#5a4a3a'));
  SN.add(new THREE.CylinderGeometry(.3, .3, .03, 14), snowCol, { mat: 'snow', hull: false, at: [0, 1.055, -1.12] });
  // bench against the back wall
  for (const bx of [-6.2, 6.2]) {
    P.box(1.9, .08, .45, [bx, .46, zB + .55], wood); P.box(1.9, .45, .07, [bx, .78, zB + .32], wood);
    for (const s of [-1, 1]) P.box(.08, .46, .4, [bx + s * .85, .23, zB + .55], mul(wood, .7));
    SN.box(1.92, .03, .46, [bx, .515, zB + .55], snowCol, { mat: 'snow', hull: false });
  }
  // wheelbarrow + two watering cans near the gardener (cross path, left)
  const wb = new THREE.Matrix4().makeRotationY(.5).setPosition(-4.15, 0, -1.4);
  const wbp = (geo, col, at, o = {}) => { const m = new THREE.Matrix4().makeTranslation(...at); P.add(geo, col, { m: wb.clone().multiply(m), ...o }); };
  wbp(new THREE.BoxGeometry(.6, .3, .8), hx('#8a6038'), [0, .42, 0]);
  wbp(new THREE.BoxGeometry(.5, .05, .7), mul(hx('#7e573a'), .8), [0, .58, 0], { hull: false });
  wbp(new THREE.CylinderGeometry(.18, .18, .07, 12).rotateZ(Math.PI / 2), hx('#4a3a2a'), [0, .18, .52]);
  for (const s of [-1, 1]) { wbp(new THREE.BoxGeometry(.05, .05, .9), hx('#8a6038'), [s * .24, .42, -.7]); wbp(new THREE.BoxGeometry(.05, .3, .05), hx('#6a4a2a'), [s * .22, .15, -.25]); }
  for (const [x, z] of [[-2.75, -.42], [3.1, -1.9]]) {
    P.add(new THREE.CylinderGeometry(.12, .14, .26, 10), hx('#8f9aa0'), { at: [x, .13, z] });
    P.add(new THREE.CylinderGeometry(.015, .025, .32, 6).rotateZ(-.9), hx('#7f8a90'), { at: [x + .2, .2, z] });
    P.add(new THREE.TorusGeometry(.09, .015, 5, 10, Math.PI), hx('#7f8a90'), { at: [x, .26, z] });
  }

  // ---- the university building behind the back wall (z -22), long brick block, three step-gabled cross gables
  const BZ = -22, BW = 22, BE = 6.6, BR = 10.2, BD = 7;
  const bBrick = hx('#b85a3e'), bStone = hx('#ece2c8'), slate = hx('#66708a');
  P.box(BW, BE, BD, [0, BE / 2, BZ - BD / 2], (x, y) => mul(bBrick, .9 + .1 * y / BE), { mat: 'brick', uv: 1 });
  P.box(BW + .1, .6, BD + .1, [0, .3, BZ - BD / 2], mul(bBrick, .62), { mat: 'brick', uv: 1, hull: false });
  for (const y of [3.3, BE]) P.box(BW + .14, .2, BD + .14, [0, y, BZ - BD / 2], bStone, { hull: false });
  const roofShape = new THREE.Shape(); roofShape.moveTo(-BD / 2 - .35, 0); roofShape.lineTo(0, BR - BE); roofShape.lineTo(BD / 2 + .35, 0); roofShape.lineTo(-BD / 2 - .35, 0);
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: BW + .5, bevelEnabled: false }); roofGeo.rotateY(Math.PI / 2);
  P.add(roofGeo, slate, { mat: 'roof', at: [-BW / 2 - .25, BE, BZ - BD / 2], uv: 1.2 });
  // snow on the main roof: two thin slabs on the slopes
  const slopeA = Math.atan2(BR - BE, BD / 2 + .35), slopeL = Math.hypot(BR - BE, BD / 2 + .35);
  for (const s of [-1, 1]) { const m = new THREE.Matrix4().makeRotationX(s * slopeA).setPosition(0, (BE + BR) / 2 + .1, BZ - BD / 2 + s * (BD / 2 + .35) / 2); SN.add(new THREE.BoxGeometry(BW + .5, .08, slopeL * .98), snowCol, { mat: 'snow', hull: false, m }); }
  // step gables (front walls of the cross gables) + their small roofs
  const gable = (cx, gw, gh, steps) => {
    const S2 = new THREE.Shape(), rise = gh / steps, run = (gw - .9) / 2 / steps; S2.moveTo(-gw / 2, 0);
    for (let i = 1; i <= steps; i++) { S2.lineTo(-gw / 2 + run * (i - 1), rise * i); S2.lineTo(-gw / 2 + run * i, rise * i); }
    for (let i = steps; i >= 1; i--) { S2.lineTo(gw / 2 - run * i, rise * i); S2.lineTo(gw / 2 - run * (i - 1), rise * i); }
    S2.lineTo(gw / 2, 0); S2.lineTo(-gw / 2, 0);
    P.add(new THREE.ExtrudeGeometry(S2, { depth: .35, bevelEnabled: false, curveSegments: 4 }), (x, y) => mul(bBrick, .96 - .12 * (y - BE) / gh), { mat: 'brick', at: [cx, BE, BZ - .3], uv: 1 });
    for (let i = 1; i <= steps; i++) for (const sd of [-1, 1]) { const x0 = -gw / 2 + run * (i - 1); P.box(run + .12, .13, .5, [cx + sd * (x0 + run / 2), BE + rise * i + .06, BZ - .1], bStone); SN.box(run + .14, .06, .52, [cx + sd * (x0 + run / 2), BE + rise * i + .16, BZ - .1], snowCol, { mat: 'snow', hull: false }); }
    P.box(.9 + .14, .13, .5, [cx, BE + gh + .06, BZ - .1], bStone); P.add(new THREE.SphereGeometry(.16, 8, 6), bStone, { at: [cx, BE + gh + .33, BZ - .1] });
    const rs = new THREE.Shape(); rs.moveTo(-gw / 2 + .2, 0); rs.lineTo(0, gh - .5); rs.lineTo(gw / 2 - .2, 0); rs.lineTo(-gw / 2 + .2, 0);
    P.add(new THREE.ExtrudeGeometry(rs, { depth: 3.6, bevelEnabled: false }), slate, { mat: 'roof', at: [cx, BE, BZ - .3 - 3.6], uv: 1.2 });
    return { cx, gw, gh };
  };
  const gables = [gable(-6.8, 4.8, 4.6, 4), gable(0, 5.2, 5.0, 5), gable(6.8, 4.8, 4.6, 4)];
  for (const x of [-8.6, 3.4]) { P.box(.6, 1.6, .6, [x, BR - .2, BZ - BD / 2 + .4], mul(bBrick, .85), { mat: 'brick', uv: 1 }); P.box(.76, .14, .76, [x, BR + .62, BZ - BD / 2 + .4], bStone); SN.box(.78, .06, .78, [x, BR + .72, BZ - BD / 2 + .4], snowCol, { mat: 'snow', hull: false }); }
  // door with a stone surround
  P.box(1.5, 2.6, .12, [0, 1.3 + .3, BZ + .04], hx('#2f4a3a'));
  for (const s of [-1, 1]) P.box(.26, 3.0, .2, [s * .88, 1.5 + .3, BZ + .08], bStone);
  P.box(2.1, .32, .3, [0, 3.0 + .3, BZ + .1], bStone);
  // windows: one merged glass mesh (leaded panes + shutters texture) + stone sills / lintels
  const WIN = [];
  for (let x = -10; x <= 10.01; x += 2) { if (Math.abs(x) > .5) WIN.push([x, 1.05, 1.0, 1.75, BZ + .02]); WIN.push([x, 3.75, 1.0, 1.75, BZ + .02]); }
  for (const g of gables) WIN.push([g.cx, BE + 1.0, .9, 1.4, BZ + .08]);
  // neighbour houses beyond the side walls (gables to the garden) + their windows
  const house = (cx, cz, w, he, gh, col) => {
    P.box(w, he, 6, [cx, he / 2, cz - 3], (x, y) => mul(col, .9 + .1 * y / he), { mat: 'brick', uv: 1 });
    const S2 = new THREE.Shape(), steps = 4, rise = gh / steps, run = (w - 1) / 2 / steps; S2.moveTo(-w / 2, 0);
    for (let i = 1; i <= steps; i++) { S2.lineTo(-w / 2 + run * (i - 1), rise * i); S2.lineTo(-w / 2 + run * i, rise * i); }
    for (let i = steps; i >= 1; i--) { S2.lineTo(w / 2 - run * i, rise * i); S2.lineTo(w / 2 - run * (i - 1), rise * i); }
    S2.lineTo(w / 2, 0); S2.lineTo(-w / 2, 0);
    P.add(new THREE.ExtrudeGeometry(S2, { depth: .3, bevelEnabled: false }), (x, y) => mul(col, .95 - .1 * (y - he) / gh), { mat: 'brick', at: [cx, he, cz - .3], uv: 1 });
    for (let i = 1; i <= steps; i++) for (const sd of [-1, 1]) { const x0 = -w / 2 + run * (i - 1); P.box(run + .1, .12, .42, [cx + sd * (x0 + run / 2), he + rise * i + .06, cz - .12], bStone, { hull: false }); SN.box(run + .12, .05, .44, [cx + sd * (x0 + run / 2), he + rise * i + .14, cz - .12], snowCol, { mat: 'snow', hull: false }); }
    const rs = new THREE.Shape(); rs.moveTo(-w / 2, 0); rs.lineTo(0, gh - .4); rs.lineTo(w / 2, 0); rs.lineTo(-w / 2, 0);
    P.add(new THREE.ExtrudeGeometry(rs, { depth: 5.7, bevelEnabled: false }), mul(slate, 1.05), { mat: 'roof', at: [cx, he, cz - 6], uv: 1.2 });
    for (const s of [-1, 1]) { const a = Math.atan2(gh - .4, w / 2), L = Math.hypot(gh - .4, w / 2); const m = new THREE.Matrix4().makeRotationZ(-s * a).setPosition(cx + s * w / 4, he + (gh - .4) / 2 + .08, cz - 3.15); SN.add(new THREE.BoxGeometry(L, .07, 5.8), snowCol, { mat: 'snow', hull: false, m }); }
    for (const f of [[1.0, 1.6], [3.4, 1.6]]) for (const k of [-1, 1]) WIN.push([cx + k * w * .24, f[0], .9, f[1], cz + .02]);
    WIN.push([cx, he + .7, .8, 1.2, cz + .02]);
  };
  house(-18.6, -6.5, 6, 5.4, 4.2, hx('#8a4a3a'));
  house(18.8, -8.5, 6.4, 6.0, 4.4, hx('#6e5444'));
  house(-25.2, -9.5, 5.4, 5.0, 3.8, hx('#9a6a4a'));
  house(25.6, -3.5, 5.6, 4.8, 3.6, hx('#8a4a3a'));
  const glassCol = [1, 1, 1];
  for (const [x, y, w, h, z] of WIN) {
    P.add(new THREE.PlaneGeometry(w, h), glassCol, { mat: 'glass', hull: false, at: [x, y + h / 2, z] });
    P.box(w + .22, .1, .22, [x, y - .05, z + .06], bStone, { hull: false });
    P.box(w + .3, .16, .16, [x, y + h + .1, z + .04], bStone, { hull: false });
  }

  // ---- trees: trunks + branches (always), crowns (summer, each its own mesh to scale / tint)
  const trunkCol = hx('#5a4634');
  S.trees = [];
  const TREES = [[-15.4, -16.2, 1.0], [15.2, -16.8, 1.1], [-17.2, 2.5, 1.15], [17.4, 3.5, 1.0], [-16.5, 9.5, .95], [9.0, -17.0, .8], [-9.5, -17.2, .85], [21.5, -12.0, 1.0]];
  const R = rng(4242);
  TREES.forEach(([x, z, s], ti) => {
    const H = 4.4 * s;
    P.add(new THREE.CylinderGeometry(.14 * s, .26 * s, H, 7), trunkCol, { at: [x, H / 2, z] });
    // branches: two levels of tapered cylinders, kept inside the crown radius
    const br = (p, dir, len, r, lev) => {
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      const m = new THREE.Matrix4().compose(p.clone().add(dir.clone().normalize().multiplyScalar(len / 2)), q, new THREE.Vector3(1, 1, 1));
      P.add(new THREE.CylinderGeometry(r * .5, r, len, 5), mul(trunkCol, .95), { m, hull: lev > 0 });
      if (lev > 0) { const e = p.clone().add(dir.clone().normalize().multiplyScalar(len)); const nk = lev > 1 ? 3 : 2; for (let k = 0; k < nk; k++) { const d2 = dir.clone().normalize().add(new THREE.Vector3(R() - .5, R() * .6, R() - .5).multiplyScalar(1.3)); br(e, d2, len * .7, r * .5, lev - 1); } }
    };
    for (let k = 0; k < 5; k++) { const a = k * 1.26 + R() * .6; br(new THREE.Vector3(x, H * (.6 + .08 * (k % 3)), z), new THREE.Vector3(Math.cos(a) * .75, 1, Math.sin(a) * .75), 1.45 * s, .12 * s, 3); }
    // crown: 4 puffs
    const CP = new Parts(), cy = H + 1.1 * s, puffs = [[0, 0, 0, 2.1], [-1.1, -.4, .3, 1.5], [1.15, -.3, -.2, 1.55], [.2, .9, -.3, 1.4], [-.3, -.2, 1.1, 1.3]];
    for (const [ox, oy, oz, r] of puffs) CP.add(new THREE.IcosahedronGeometry(r * s, 1), (xx, yy) => mul(hx(ti % 2 ? '#4f8a3c' : '#5d9442'), .78 + .3 * clamp01((yy + r * s) / (2 * r * s))), { at: [ox * s, oy * s, oz * s] });
    const crown = new THREE.Group(); crown.position.set(x, cy, z); G.add(crown);
    const mat = toon({ vertexColors: true, color: '#ffffff' }, ramp);
    const cm = CP.build(crown, { solid: mat }, HULL);
    S.trees.push({ crown, mat, x, z, s });
    if (ti < 8) SH.uSph.value[ti].set(x, cy, z, 2.3 * s);
  });

  // ---- build the merged meshes
  S.parts = P.build(G, M, HULL);
  const sn = SN.build(G, M, null); S.snow = new THREE.Group(); G.add(S.snow); for (const k in sn) S.snow.add(sn[k]);
  S.snow.visible = false;
  S.T = T;
  return S;
}

// ---------------------------------------------------------------- plants (instanced)
const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
const _qb = new THREE.Quaternion(), _qt = new THREE.Quaternion(), _qk = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _qg = new THREE.Quaternion(), _qx = new THREE.Quaternion();
const _p = new THREE.Vector3(), _top = new THREE.Vector3(), _o = new THREE.Vector3(), _g = new THREE.Vector3(), _ax = new THREE.Vector3(), _sc = new THREE.Vector3(), _m = new THREE.Matrix4(), _c = new THREE.Color();
const HIDE = new THREE.Matrix4().compose(new THREE.Vector3(0, -40, 0), new THREE.Quaternion(), new THREE.Vector3(1e-4, 1e-4, 1e-4));
export const COLS = { red: '#e23c2c', yellow: '#f6c22e', white: '#efe9dc', pink: '#f28aa6', green: '#7fa046' };

export function buildPlants(S, { hero = -1 } = {}) {
  const G = S.G, R = rng(1594), ramp = S.M.ramp;
  const schemes = [['red'], ['yellow'], ['white'], ['red', 'yellow', 'red'], ['red'], ['yellow', 'white', 'yellow'], ['pink'], ['white', 'red', 'white'], ['red'], ['yellow']];
  const tul = [], herbs = [];
  for (const b of S.beds) {
    const herb = b.i !== hero && (b.i * 7 + 3) % 6 === 0;
    b.kind = herb ? 'herb' : 'tulip';
    if (herb) {
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) herbs.push({ x: b.x + (r - 1) * .36 + (R() - .5) * .05, z: b.z0 + .35 + i * (BED_L - .7) / 8 + (R() - .5) * .06, s: .8 + R() * .35, col: ['#5f8f4a', '#7c9a6a', '#4a7a3e'][r], r: R(), bed: b.i });
      continue;
    }
    const sc = b.i === hero ? ['red', 'red', 'red'] : schemes[Math.floor(hash(b.i * 3.1) * schemes.length)];
    b.scheme = sc;
    for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) {
      const col = sc.length === 1 ? sc[0] : sc[r];
      tul.push({ x: b.x + (r - 1) * .37 + (R() - .5) * .06, z: b.z0 + .28 + i * (BED_L - .56) / 10 + (R() - .5) * .07, h: .4 + R() * .1, col: hx(COLS[col]), name: col,
        yaw: R() * 6.283, ph: R() * 6.283, lean: (R() - .5) * .1, leanDir: R() * 6.283, open: .2 + R() * .16, r: R(), r2: R(), bed: b.i, row: r, idx: i });
    }
  }
  const n = tul.length;
  const stemGeo = new THREE.CylinderGeometry(.009, .013, 1, 5, 1); stemGeo.translate(0, .5, 0);
  const leafGeo = new THREE.SphereGeometry(1, 7, 6); leafGeo.scale(.034, .16, .01); leafGeo.translate(0, .16, 0);
  const petalGeo = new THREE.SphereGeometry(1, 9, 7); petalGeo.scale(.038, .06, .015); petalGeo.translate(0, .06, 0);
  const herbGeo = new THREE.IcosahedronGeometry(1, 1); herbGeo.scale(.17, .13, .17);
  const mk = (geo, count, withHull = true) => {
    const m = new THREE.InstancedMesh(geo, toon({ color: '#ffffff' }, ramp), count); m.frustumCulled = false;
    for (let i = 0; i < count; i++) { m.setMatrixAt(i, HIDE); m.setColorAt(i, _c.setRGB(1, 1, 1)); }
    G.add(m);
    if (withHull) { const h = new THREE.InstancedMesh(geo, S.hullThin, count); h.instanceMatrix = m.instanceMatrix; h.frustumCulled = false; G.add(h); m.userData.hull = h; }
    return m;
  };
  const T = { list: tul, herbs, n,
    stem: mk(stemGeo, n, false), leaf: mk(leafGeo, n * 2), petal: mk(petalGeo, n * 6), herb: mk(herbGeo, herbs.length) };
  T.setVisible = v => { for (const k of ['stem', 'leaf', 'petal', 'herb']) { T[k].visible = v; if (T[k].userData.hull) T[k].userData.hull.visible = v; } };
  T.commit = () => { for (const k of ['stem', 'leaf', 'petal', 'herb']) { T[k].instanceMatrix.needsUpdate = true; if (T[k].instanceColor) T[k].instanceColor.needsUpdate = true; } };
  return T;
}

// pose one tulip. st = { grow (stem length k), bend, bendDir, open (petal tilt, rad), cup (scale), green (0..1 bud colour),
//   drop(k) -> petal fall progress 0..2 (0 attached, 1 on the soil, 2 gone), leafDroop 0..1, leafK (scale), yellow 0..1, gone }
const GREEN = hx('#7fa046'), STRAW = hx('#b39a5a'), BROWN = hx('#6a4a2a'), STEM = hx('#5f8e3c'), LEAF = hx('#6f9e4a');
export function setTulip(T, j, st) {
  const P = T.list[j];
  if (st.gone) { T.stem.setMatrixAt(j, HIDE); T.leaf.setMatrixAt(2 * j, HIDE); T.leaf.setMatrixAt(2 * j + 1, HIDE); for (let k = 0; k < 6; k++) T.petal.setMatrixAt(6 * j + k, HIDE); return; }
  const yel = st.yellow ?? 0;
  // leaves
  for (let i = 0; i < 2; i++) {
    const lk = st.leafK ?? 1;
    if (lk < .02) { T.leaf.setMatrixAt(2 * j + i, HIDE); continue; }
    _qk.setFromAxisAngle(Y, P.yaw + i * Math.PI + .4); _qx.setFromAxisAngle(X, .36 + i * .08 + (st.leafDroop ?? 0) * 1.05);
    _qa.copy(_qk).multiply(_qx);
    _m.compose(_p.set(P.x, SOIL + .005, P.z), _qa, _sc.set(lk, lk * (.9 + P.r * .25), lk)); T.leaf.setMatrixAt(2 * j + i, _m);
    const lc = yel < .5 ? LEAF.map((v, q) => lerp(v, STRAW[q], yel * 2)) : STRAW.map((v, q) => lerp(v, BROWN[q], (yel - .5) * 2));
    T.leaf.setColorAt(2 * j + i, _c.setRGB(...lc));
  }
  // stem
  const h = P.h * (st.grow ?? 1);
  _ax.set(Math.cos(st.bendDir ?? 0), 0, Math.sin(st.bendDir ?? 0)); _qb.setFromAxisAngle(_ax, st.bend ?? 0);
  if (h < .01) { T.stem.setMatrixAt(j, HIDE); } else {
    _m.compose(_p.set(P.x, SOIL, P.z), _qb, _sc.set(1, h, 1)); T.stem.setMatrixAt(j, _m);
    T.stem.setColorAt(j, _c.setRGB(...STEM.map((v, q) => lerp(v, STRAW[q], yel))));
  }
  _top.set(0, h, 0).applyQuaternion(_qb).add(_p.set(P.x, SOIL, P.z));
  _qt.copy(_qb).multiply(_qk.setFromAxisAngle(Y, P.yaw));
  const cup = st.cup ?? 1, open = st.open ?? P.open, grn = st.green ?? 0;
  for (let k = 0; k < 6; k++) {
    const inner = k < 3, phi = (k % 3) * 2.0944 + (inner ? 0 : 1.0472);
    const d = st.drop ? st.drop(k) : 0;
    if (d >= 2 || cup < .02 || h < .01 && d <= 0) { T.petal.setMatrixAt(6 * j + k, HIDE); continue; }
    _qk.setFromAxisAngle(Y, phi);
    _o.set(0, 0, (inner ? .012 : .02) * cup).applyQuaternion(_qk).applyQuaternion(_qt);
    _qa.copy(_qt).multiply(_qk).multiply(_qx.setFromAxisAngle(X, open + (inner ? -.06 : .04)));
    const s = cup * (inner ? .94 : 1.04), sl = st.slim ?? 1;
    let pc = P.col.map((v, q) => lerp(v, GREEN[q], grn * (inner ? 1 : .85)));
    if (inner) pc = pc.map(v => Math.min(1, v * 1.04 + .02));
    if (d <= 0) { _m.compose(_g.copy(_top).add(_o), _qa, _sc.set(s * sl, s, s * sl)); }
    else {
      // falling (0..1) to the soil beside the stem, lying flat; then (1..2) withering away
      const hh = hash(j * 6 + k), a = P.yaw + phi;
      _g.set(_top.x + Math.sin(a) * (.05 + hh * .09), SOIL + .012, _top.z + Math.cos(a) * (.05 + hh * .09));
      _qg.setFromAxisAngle(Y, a + hh * 2).multiply(_qx.setFromAxisAngle(X, -Math.PI / 2 + .15));
      const f = Math.min(1, d), e = f * f;
      _p.copy(_top).add(_o).lerp(_g, e); _p.x += Math.sin(f * 9 + hh * 6) * .02 * (1 - f); _p.y = Math.max(_p.y, SOIL + .012);
      const q = _qa.clone().slerp(_qg, smoother(f));
      const w = d > 1 ? 1 - smoother(d - 1) : 1;
      _m.compose(_p, q, _sc.set(s * w, s * w, s * (w * .6 + .4)));
      pc = pc.map((v, q2) => lerp(v, BROWN[q2], Math.max(0, d - .7) * .55));
    }
    T.petal.setMatrixAt(6 * j + k, _m);
    T.petal.setColorAt(6 * j + k, _c.setRGB(...pc));
  }
}
export function setHerb(T, i, k = 1, yel = 0) {
  const H = T.herbs[i];
  if (k < .02) { T.herb.setMatrixAt(i, HIDE); return; }
  _qk.setFromAxisAngle(Y, H.r * 6);
  _m.compose(_p.set(H.x, SOIL + .04 * k, H.z), _qk, _sc.set(H.s * k, H.s * k * (.8 + H.r * .5), H.s * k)); T.herb.setMatrixAt(i, _m);
  const c = hx(H.col).map((v, q) => lerp(v, STRAW[q], yel)); T.herb.setColorAt(i, _c.setRGB(...c));
}

// ---------------------------------------------------------------- winter props: name stakes (painted boards, toon-lit)
export function buildStakes(S, beds) {
  const grp = new THREE.Group(); S.G.add(grp);
  const P = new Parts();
  const wood = hx('#8a6a44'), snowCol = hx('#f4f7fb');
  const boards = [];
  beds.forEach((b, i) => {
    const name = NAMES[i % NAMES.length];
    const x = b.x, z = b.z1 - .32, lean = (hash(i * 5.3) - .5) * .12;
    const m = new THREE.Matrix4().makeRotationZ(lean).setPosition(x, SOIL + .25, z);
    P.add(new THREE.BoxGeometry(.045, .62, .045), wood, { m });
    const bw = .1 + name.length * .042, bh = .17;
    const bm = new THREE.Matrix4().makeRotationZ(lean).multiply(new THREE.Matrix4().makeRotationX(-.12)).setPosition(x - Math.sin(lean) * .3, SOIL + .55, z + .03);
    P.add(new THREE.BoxGeometry(bw, bh, .025), hx('#b89a6c'), { m: bm });
    const tex = paintTex(Math.round(bw * 900), Math.round(bh * 900), stakePaint(name));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), toon({ map: tex.tex }, S.M.ramp));
    face.applyMatrix4(bm); face.translateZ(.0135); grp.add(face);
    // snow on the board top
    const sm = bm.clone().multiply(new THREE.Matrix4().makeTranslation(0, bh / 2 + .012, 0));
    P.add(new THREE.BoxGeometry(bw + .01, .025, .04), snowCol, { mat: 'snow', hull: false, m: sm });
    boards.push(face);
  });
  P.build(grp, S.M, S.hull);
  grp.visible = false;
  return grp;
}
