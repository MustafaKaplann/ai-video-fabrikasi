// _fanus_parts.js : the shared 3D pieces of the dome shots (s02, s09, s19) and the chip (s09, s16).
// Low-poly toon language: MeshToonMaterial with a 3-step gradient, flat colours, a screen-space inverted-hull ink line
// (constant px width at any distance), glass drawn with a fresnel/streak shader, emissive glows above 1 for the bloom.
//   initParts(ctx)                      once per module setup (screen size for the ink width)
//   toon(color, opts), ink(mesh, px), makeHaze()
//   buildBulb(), buildDome(), buildCushion(), buildPlinth(), buildChip(), glowCard()
//   buildTavern(G, opts)                the 1637 table + props + painted tavern behind (s02, s09, s19)
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { card, paintTex, rng, lerp, clamp01, smoother, mix } from '/engine/src/layer.js';
import { PAL, FONTS, glowTex, woodTex, chipPaint, hangTag } from '/engine/src/kit.js';
import { kuklaCard, extra, blink, talk } from '/engine/src/kukla.js';

export const INK = '#1b1411';
const SCR = { W: 1920, H: 1080, S: 1 };
export function initParts(ctx) { SCR.W = ctx.W; SCR.H = ctx.H; SCR.S = ctx.S; }

// ---------------------------------------------------------------- toon + haze
let GRAD = null;
export function toonGrad() {
  if (!GRAD) {
    GRAD = new THREE.DataTexture(new Uint8Array([40, 150, 255]), 3, 1, THREE.RedFormat);
    GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.generateMipmaps = false; GRAD.needsUpdate = true;
  }
  return GRAD;
}
// haze (our own fog: scene.fog is shared by every shot, so it is injected per material). k = amount, d = density per unit
export function makeHaze(col = '#18202f', d = .1, k = 0) { return { col: { value: new THREE.Color(col) }, d: { value: d }, k: { value: k } }; }
const NOHAZE = makeHaze('#000000', 0, 0);
// toon material. o.hz = haze uniforms, o.inner = {value: Color} light from inside (strongest where the surface faces us),
// o.rim = {value: Color} a fresnel edge (velvet, steel)
export function toon(color, o = {}) {
  const { hz = NOHAZE, inner = null, rim = null, noPoint = false, ...rest } = o;
  const m = new THREE.MeshToonMaterial({ color, gradientMap: toonGrad(), ...rest });
  const key = 'tz' + (inner ? 'i' : '') + (rim ? 'r' : '') + (noPoint ? 'n' : '');
  m.onBeforeCompile = sh => {
    sh.uniforms.hzCol = hz.col; sh.uniforms.hzD = hz.d; sh.uniforms.hzK = hz.k;
    if (inner) sh.uniforms.uInner = inner;
    if (rim) sh.uniforms.uRim = rim;
    let add = '';
    if (inner) add += 'outgoingLight += uInner * pow(max(dot(normal, normalize(vViewPosition)), 0.0), 1.4);\n';
    if (rim) add += 'outgoingLight += uRim * pow(1.0 - max(dot(normal, normalize(vViewPosition)), 0.0), 2.2);\n';
    add += 'outgoingLight = mix(outgoingLight, hzCol, hzK * (1.0 - exp(-hzD * length(vViewPosition))));\n';
    sh.fragmentShader = 'uniform vec3 hzCol; uniform float hzD; uniform float hzK;\n' + (inner ? 'uniform vec3 uInner;\n' : '') + (rim ? 'uniform vec3 uRim;\n' : '')
      + sh.fragmentShader.replace('#include <opaque_fragment>', add + '#include <opaque_fragment>');
    // noPoint: the glowing object ignores point lights (its own light sits inside it)
    if (noPoint) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )', '#if 0'));
  };
  m.customProgramCacheKey = () => key;
  return m;
}
// flat unlit colour (cards, emitters) that still takes the haze
export function flat(color, o = {}) {
  const { hz = NOHAZE, ...rest } = o;
  const m = new THREE.MeshBasicMaterial({ color, ...rest });
  m.onBeforeCompile = sh => {
    sh.uniforms.hzCol = hz.col; sh.uniforms.hzD = hz.d; sh.uniforms.hzK = hz.k;
    sh.vertexShader = 'varying vec3 vHzP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvHzP = mvPosition.xyz;');
    sh.fragmentShader = 'uniform vec3 hzCol; uniform float hzD; uniform float hzK; varying vec3 vHzP;\n'
      + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, hzCol, hzK * (1.0 - exp(-hzD * length(vHzP))));\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'flatHz';
  return m;
}

// ---------------------------------------------------------------- ink: screen-space inverted hull
const HULL_V = `
attribute vec3 onormal;
uniform float uPx; uniform vec2 uRes;
varying vec3 vP;
void main(){
  vec4 p = vec4(position, 1.0); vec3 n = onormal;
  #ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  vec4 mv = modelViewMatrix * p; vP = mv.xyz;
  vec4 clip = projectionMatrix * mv;
  vec2 d = (normalMatrix * n).xy;
  float l = length(d);
  if (l > 1e-5) clip.xy += d / l * uPx * 2.0 / uRes * clip.w;
  gl_Position = clip;
}`;
const HULL_F = `
uniform vec3 uCol; uniform vec3 hzCol; uniform float hzD; uniform float hzK; varying vec3 vP;
void main(){ gl_FragColor = vec4(mix(uCol, hzCol, hzK * (1.0 - exp(-hzD * length(vP)))), 1.0); }`;
// outline normals: averaged over every vertex at the same position, so a box's hull does not crack at the corners
export function outlineNormals(geo) {
  if (geo.getAttribute('onormal')) return geo;
  if (!geo.getAttribute('normal')) geo.computeVertexNormals();
  const p = geo.getAttribute('position'), n = geo.getAttribute('normal'), N = p.count, acc = new Map(), keys = new Array(N);
  for (let i = 0; i < N; i++) {
    const k = Math.round(p.getX(i) * 2e3) + '_' + Math.round(p.getY(i) * 2e3) + '_' + Math.round(p.getZ(i) * 2e3); keys[i] = k;
    let a = acc.get(k); if (!a) acc.set(k, a = [0, 0, 0]);
    a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i);
  }
  const o = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const a = acc.get(keys[i]), l = Math.hypot(a[0], a[1], a[2]) || 1; o[i * 3] = a[0] / l; o[i * 3 + 1] = a[1] / l; o[i * 3 + 2] = a[2] / l; }
  geo.setAttribute('onormal', new THREE.BufferAttribute(o, 3));
  return geo;
}
export function hullMat(px = 3, col = INK, hz = NOHAZE) {
  return new THREE.ShaderMaterial({ vertexShader: HULL_V, fragmentShader: HULL_F, side: THREE.BackSide,
    uniforms: { uPx: { value: px * SCR.S }, uRes: { value: new THREE.Vector2(SCR.W, SCR.H) }, uCol: { value: new THREE.Color(col) }, hzCol: hz.col, hzD: hz.d, hzK: hz.k } });
}
export function ink(mesh, px = 3, o = {}) {
  outlineNormals(mesh.geometry);
  const mat = hullMat(px, o.col ?? INK, o.hz ?? NOHAZE);
  const h = mesh.isInstancedMesh ? new THREE.InstancedMesh(mesh.geometry, mat, mesh.count) : new THREE.Mesh(mesh.geometry, mat);
  if (mesh.isInstancedMesh) h.instanceMatrix = mesh.instanceMatrix;
  h.frustumCulled = false; h.renderOrder = mesh.renderOrder;
  mesh.add(h); mesh.userData.hull = h;
  return h;
}
// a toon mesh with its ink line
export function tmesh(parent, geo, mat, { pos, rot, scale, px = 3, hz, order } = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (scale) m.scale.set(...(Array.isArray(scale) ? scale : [scale, scale, scale]));
  if (order != null) m.renderOrder = order;
  if (px > 0) ink(m, px, { hz });
  parent.add(m); return m;
}

// ---------------------------------------------------------------- glass
const GLASS_V = `varying vec3 vN; varying vec3 vV;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`;
const GLASS_F = `
uniform vec3 uTint; uniform vec3 uWarm; uniform float uWarmK; uniform float uBase; uniform float uRim; uniform float uInk; uniform float uHi; uniform float uK; uniform float uCut;
varying vec3 vN; varying vec3 vV;
void main(){
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 v = normalize(vV);
  float c = clamp(dot(n, v), 0.0, 1.0);
  float f = pow(1.0 - c, 2.4);
  vec3 col = mix(uTint, uWarm, clamp(uWarmK * (0.3 + 0.9 * f), 0.0, 1.0));
  float a = uBase + uRim * f;
  // reflections of a tall window, fixed to the view: two vertical streaks and a spot on the shoulder
  float s1 = smoothstep(-0.83, -0.80, n.x) * (1.0 - smoothstep(-0.72, -0.69, n.x)) * smoothstep(-0.6, -0.25, n.y) * (1.0 - smoothstep(0.45, 0.65, n.y));
  float s0 = smoothstep(-0.62, -0.61, n.x) * (1.0 - smoothstep(-0.595, -0.585, n.x)) * smoothstep(-0.45, -0.1, n.y) * (1.0 - smoothstep(0.3, 0.45, n.y));
  float s2 = smoothstep(0.66, 0.68, n.x) * (1.0 - smoothstep(0.71, 0.73, n.x)) * smoothstep(-0.35, 0.05, n.y) * (1.0 - smoothstep(0.35, 0.5, n.y));
  float s3 = smoothstep(0.68, 0.78, n.y) * smoothstep(-0.58, -0.46, n.x) * (1.0 - smoothstep(-0.3, -0.18, n.x));
  float h = max(max(s1, s0 * 0.8), max(s2 * 0.55, s3 * 0.9)) * uHi;
  col = mix(col, vec3(1.0, 0.98, 0.94) * 1.1, h); a = max(a, h * 0.6);
  float k = (1.0 - smoothstep(0.07, 0.19, c)) * uInk;
  col = mix(col, vec3(0.106, 0.078, 0.067), k); a = max(a, k * 0.9);
  a *= uK;
  if (uCut > 0.0 && a < uCut) discard;
  gl_FragColor = vec4(col, a);
}`;
export function glassMat(o = {}) {
  const u = {
    uTint: { value: new THREE.Color(o.tint ?? '#cfe0f0') }, uWarm: { value: new THREE.Color(o.warm ?? '#ffc070') }, uWarmK: { value: o.warmK ?? 0 },
    uBase: { value: o.base ?? .04 }, uRim: { value: o.rim ?? .5 }, uInk: { value: o.ink ?? 1 }, uHi: { value: o.hi ?? .85 }, uK: { value: o.k ?? 1 }, uCut: { value: 0 },
  };
  const m = new THREE.ShaderMaterial({ vertexShader: GLASS_V, fragmentShader: GLASS_F, uniforms: u, transparent: true, depthWrite: false, side: o.side ?? THREE.FrontSide });
  // depth twin: only the solid-looking parts (ink edge, streaks) write depth, so they stay sharp in the lens blur
  const d = new THREE.ShaderMaterial({ vertexShader: GLASS_V, fragmentShader: GLASS_F, uniforms: { ...u, uCut: { value: .4 } }, colorWrite: false, side: o.side ?? THREE.FrontSide });
  return { m, d, u };
}

// ---------------------------------------------------------------- glow card (additive, faces the camera)
let GLOWP = null;
export function glowCard(parent, size, rgb = '255,182,72', { core = .22, k = 1, depthTest = true, order = 5 } = {}) {
  const c = card(parent, size, size, (g, w, h) => glowTex(g, w, h, rgb, core), { add: true, px: 256 / size, order });
  c.material.depthTest = depthTest; c.material.color.setScalar(k);
  c.userData.bill = true;
  return c;
}
const _fq = new THREE.Quaternion();
export function faceCam(obj, cam) { obj.parent.getWorldQuaternion(_fq); obj.quaternion.copy(_fq.invert().multiply(cam.quaternion)); }

// ---------------------------------------------------------------- the tulip bulb
// profile (r, y) in bulb units, height 1.22: flat root plate, wide shoulders low down, a long pointed tip
const BP = [[.16, 0], [.26, .015], [.35, .04], [.42, .09], [.465, .16], [.48, .24], [.47, .33], [.44, .43], [.395, .54], [.33, .65], [.255, .76], [.18, .87], [.115, .97], [.065, 1.06], [.03, 1.14], [0, 1.22]];
let BPROF = null;
function bulbProfile() {
  if (BPROF) return BPROF;
  const sp = new THREE.SplineCurve(BP.map(([x, y]) => new THREE.Vector2(x, y)));
  const pts = sp.getPoints(56); pts[pts.length - 1].set(0, 1.22);
  for (const p of pts) p.x = Math.max(0, p.x);
  BPROF = [new THREE.Vector2(0, 0), ...pts];
  return BPROF;
}
function profR(y) {
  const P = bulbProfile();
  if (y <= 0) return P[1].x;
  for (let i = 2; i < P.length; i++) if (P[i].y >= y) { const a = P[i - 1], b = P[i]; return lerp(a.x, b.x, (y - a.y) / Math.max(1e-6, b.y - a.y)); }
  return 0;
}
// the peeled gap of the tunic: half widths (radians) of the gap at each row, both edges jagged (a torn paper edge)
const TUN_NY = 46, TUN_NP = 44;
let GAP = null;
function tunicGap() {
  if (GAP) return GAP;
  const R = rng(37), rows = [];
  for (let i = 0; i <= TUN_NY; i++) {
    const v = i / TUN_NY, y = lerp(.015, 1.22, Math.pow(v, .92)), yn = y / 1.22;
    const s = clamp01((yn - .1) / .82), base = s <= 0 || s >= 1 ? 0 : .62 * Math.pow(Math.sin(Math.PI * Math.pow(s, .8)), .75);
    const j = Math.min(1, base * 4);
    const gR = Math.max(0, base + j * ((R() - .5) * .16 + (i % 2 ? .07 : -.05)));
    const gL = Math.max(0, base * .55 + j * ((R() - .5) * .14 + (i % 3 ? .05 : -.07)));
    rows.push({ y, gR, gL, flap: .09 * Math.pow(Math.sin(Math.PI * s), 1.5) * (s > 0 && s < 1 ? 1 : 0) });
  }
  return GAP = rows;
}
function tunicGeometry() {
  const rows = tunicGap(), NP = TUN_NP, pos = [], nor = [], uv = [], idx = [];
  for (let i = 0; i <= TUN_NY; i++) {
    const { y, gR, gL, flap } = rows[i];
    const r = profR(y) * 1.022 + .004, dr = (profR(y + .01) - profR(y - .01)) / .02;
    const a = Math.PI + gR, b = 3 * Math.PI - gL;
    for (let j = 0; j <= NP; j++) {
      const e = j / NP, phi = lerp(a, b, e);
      const curl = flap * Math.pow(Math.max(0, 1 - e / .14), 2) + flap * .35 * Math.pow(Math.max(0, 1 - (1 - e) / .08), 2);
      const rr = r * (1 + curl);
      pos.push(Math.sin(phi) * rr, y, Math.cos(phi) * rr);
      const n = new THREE.Vector3(Math.sin(phi), -dr * 1.022, Math.cos(phi)).normalize();
      nor.push(n.x, n.y, n.z);
      uv.push(phi / (2 * Math.PI), y / 1.22);
    }
  }
  for (let i = 0; i < TUN_NY; i++) for (let j = 0; j < NP; j++) {
    const A = i * (NP + 1) + j, B = A + 1, C = A + NP + 1, D = C + 1;
    idx.push(A, B, C, B, D, C);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  // winding check: the first face's geometric normal must agree with the outward normal
  const p = g.getAttribute('position'), v = k => new THREE.Vector3(p.getX(k), p.getY(k), p.getZ(k));
  const i0 = (TUN_NY >> 1) * (NP + 1) + (NP >> 1), fa = v(i0), fb = v(i0 + 1), fc = v(i0 + NP + 1);
  const fn = new THREE.Vector3().subVectors(fb, fa).cross(new THREE.Vector3().subVectors(fc, fa));
  if (fn.dot(new THREE.Vector3(fa.x, 0, fa.z)) < 0) { const I = g.getIndex().array; for (let k = 0; k < I.length; k += 3) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; } }
  return g;
}
// texture of the papery tunic: ochre to dark brown, fibres, a pale torn fringe with an ink edge along the gap
let TUNTEX = null, FLESHTEX = null;
function tunicTex() {
  if (TUNTEX) return TUNTEX;
  const P = paintTex(2048, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#d8a466'); gr.addColorStop(.25, '#c4864a'); gr.addColorStop(.6, '#a35f2c'); gr.addColorStop(1, '#5e3016');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const R = rng(11);
    // broad streaks around
    for (let i = 0; i < 40; i++) { const x = R() * w, ww = 20 + R() * 90; g.fillStyle = R() < .5 ? `rgba(70,30,10,${.05 + R() * .08})` : `rgba(255,215,150,${.04 + R() * .07})`; g.fillRect(x, 0, ww, h); }
    // fibres: thin wavy vertical lines
    for (let i = 0; i < 260; i++) {
      const x0 = R() * w, dark = R() < .6; g.strokeStyle = dark ? `rgba(60,24,6,${.18 + R() * .3})` : `rgba(255,226,172,${.12 + R() * .22})`; g.lineWidth = dark ? 1.5 + R() * 2.5 : 1 + R() * 1.5;
      const y0 = R() * h * .3, y1 = h - R() * h * .2, wob = (R() - .5) * 18;
      g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + wob, y0 + (y1 - y0) * .33, x0 - wob, y0 + (y1 - y0) * .66, x0 + wob * .5, y1); g.stroke();
    }
    // darker stains near the root plate and a sheen band
    for (let i = 0; i < 12; i++) { const x = R() * w, y = h * (.75 + R() * .25), r = 30 + R() * 90, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, 'rgba(50,20,6,.35)'); s.addColorStop(1, 'rgba(50,20,6,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); }
    // the torn edges of the gap (u = .5 +- g / 2pi), a pale paper fringe then the ink line right at the edge
    const rows = tunicGap();
    for (const side of [1, -1]) {
      const path = () => { g.beginPath(); rows.forEach((rw, i) => { const gg = side > 0 ? rw.gR : rw.gL; const x = (.5 + side * gg / (2 * Math.PI)) * w, y = (1 - rw.y / 1.22) * h; i ? g.lineTo(x, y) : g.moveTo(x, y); }); };
      g.lineJoin = 'round'; g.lineCap = 'round';
      path(); g.strokeStyle = 'rgba(240,206,150,.95)'; g.lineWidth = 44; g.stroke();
      path(); g.strokeStyle = 'rgba(214,168,108,1)'; g.lineWidth = 26; g.stroke();
      path(); g.strokeStyle = INK; g.lineWidth = 11; g.stroke();
    }
  });
  P.tex.wrapS = THREE.RepeatWrapping;
  return TUNTEX = P.tex;
}
function fleshTex() {
  if (FLESHTEX) return FLESHTEX;
  const P = paintTex(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fbf3df'); gr.addColorStop(.6, '#f4e8cb'); gr.addColorStop(1, '#e6d2a8');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const R = rng(5);
    for (let i = 0; i < 70; i++) { const x = R() * w; g.strokeStyle = `rgba(196,160,104,${.12 + R() * .16})`; g.lineWidth = 1 + R() * 2.2; g.beginPath(); g.moveTo(x, h * R() * .15); g.quadraticCurveTo(x + (R() - .5) * 20, h * .5, x + (R() - .5) * 10, h); g.stroke(); }
    for (let i = 0; i < 14; i++) { const x = R() * w; g.strokeStyle = 'rgba(255,255,245,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, h * .1); g.lineTo(x + 4, h * .9); g.stroke(); }
  });
  P.tex.wrapS = THREE.RepeatWrapping;
  return FLESHTEX = P.tex;
}
// buildBulb: a group whose origin is the centre of the root plate; height .36 world units by default.
// The peeled gap faces local -Z (rotate the group so it faces the camera). setGlow(k): 0 dead .. 1 lit .. >1 flooding
export function buildBulb({ height = .4, hz = NOHAZE, px = 3 } = {}) {
  const s = height / 1.22, grp = new THREE.Group(), body = new THREE.Group(); body.scale.setScalar(s); grp.add(body);
  const inner = { value: new THREE.Color(0, 0, 0) };
  const flesh = new THREE.Mesh(new THREE.LatheGeometry(bulbProfile(), 64),
    toon('#ffffff', { map: fleshTex(), emissive: new THREE.Color('#ffb648'), emissiveMap: fleshTex(), inner, hz, noPoint: true }));
  body.add(flesh);
  const tg = tunicGeometry();
  const tunInner = { value: new THREE.Color(0, 0, 0) };
  const tunic = new THREE.Mesh(tg, toon('#ffffff', { map: tunicTex(), emissive: new THREE.Color('#ff9a40'), emissiveIntensity: 0, inner: tunInner, hz, noPoint: true }));
  const tunicBack = new THREE.Mesh(tg, toon('#e2bd86', { side: THREE.BackSide, emissive: new THREE.Color('#ffb648'), emissiveIntensity: 0, hz, noPoint: true }));
  body.add(tunic, tunicBack);
  // the ink: one hull on a lathe of the tunic radius (the flap and torn edges carry their own painted ink)
  const hullProf = bulbProfile().map(p => new THREE.Vector2(p.x * 1.022 + (p.x > 0 ? .004 : 0), p.y));
  const hullGeo = new THREE.LatheGeometry(hullProf, 64);
  const hull = new THREE.Mesh(hullGeo, new THREE.MeshBasicMaterial({ visible: false }));
  body.add(hull); const H = ink(hull, px, { hz });
  // root plate: a pale disc with a ring of root buds, and short wiry roots fanning out
  const plateMat = toon('#d9c59c', { hz, noPoint: true, emissive: new THREE.Color('#ffb648'), emissiveIntensity: 0 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(.2, .17, .035, 28), plateMat); plate.position.y = .008; body.add(plate); ink(plate, px * .7, { hz });
  const budMat = toon('#ece0c0', { hz, noPoint: true, emissive: new THREE.Color('#ffb648'), emissiveIntensity: 0 }), budGeo = new THREE.SphereGeometry(.03, 10, 8), R = rng(21);
  for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2 + R() * .2, b = new THREE.Mesh(budGeo, budMat); b.position.set(Math.sin(a) * .15, -.008, Math.cos(a) * .15); b.scale.set(1, .7, 1); body.add(b); }
  const rootMat = toon('#efe2c0', { hz, noPoint: true, emissive: new THREE.Color('#ffb648'), emissiveIntensity: 0 });
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * Math.PI * 2 + R() * .35, L = .28 + R() * .2, dir = new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), side = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a));
    const c = new THREE.CatmullRomCurve3([0, .33, .66, 1].map(k => dir.clone().multiplyScalar(.12 + L * k).add(side.clone().multiplyScalar(Math.sin(k * 3 + i) * .04 * k)).setY(.03 + .075 * k + .012 * Math.sin(k * 5 + i))));
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 10, .011 - .002 * (i % 3), 5, false), rootMat); body.add(m); ink(m, px * .4, { hz });
  }
  // glow cards: a halo behind (depth-tested, so the bulb hides its middle) and a soft veil in front
  const halo = glowCard(grp, height * 2.6, '255,176,70', { core: .18, order: 4 }); halo.position.y = height * .45;
  const veil = glowCard(grp, height * 1.5, '255,200,120', { core: .3, depthTest: false, order: 9 }); veil.position.y = height * .42;
  const light = new THREE.PointLight('#ffb050', 0, 3, 1.5); light.position.y = height * .5; grp.add(light);
  const amber = new THREE.Color('#ffb648'), hot = new THREE.Color('#ffe2a0');
  grp.userData = {
    flesh, tunic, halo, veil, light, hull: H, height,
    setGlow(k, cam) {
      const e = Math.max(0, k);
      flesh.material.emissiveIntensity = .48 * e;
      inner.value.copy(hot).multiplyScalar(.42 * e);
      tunic.material.emissiveIntensity = .22 * Math.min(e, 1.5); tunInner.value.copy(amber).multiplyScalar(.42 * e);
      tunicBack.material.emissiveIntensity = .5 * Math.min(e, 1.5);
      halo.material.color.setScalar(.6 * e); halo.visible = e > .002; halo.scale.setScalar(1 + .25 * Math.max(0, e - 1));
      veil.material.color.setScalar(.09 * e); veil.visible = e > .002;
      light.intensity = .7 * e;
      rootMat.emissiveIntensity = budMat.emissiveIntensity = plateMat.emissiveIntensity = .3 * Math.min(e, 1.5);
      if (cam) { faceCam(halo, cam); faceCam(veil, cam); }
    },
  };
  return grp;
}

// ---------------------------------------------------------------- the glass dome (bell jar), origin at the bottom of its lip
export function buildDome({ r = .37, wall = .5, top = .84, hz = NOHAZE } = {}) {
  const grp = new THREE.Group(), pts = [];
  pts.push(new THREE.Vector2(r + .022, 0), new THREE.Vector2(r + .02, .012), new THREE.Vector2(r + .006, .022), new THREE.Vector2(r, .04));
  for (let i = 1; i <= 8; i++) pts.push(new THREE.Vector2(r * (1 - .012 * i / 8), .04 + (wall - .04) * i / 8));
  for (let i = 1; i <= 22; i++) { const a = i / 22 * Math.PI / 2; pts.push(new THREE.Vector2(r * .988 * Math.cos(a), wall + (top - wall) * Math.sin(a))); }
  pts[pts.length - 1].x = 0;
  const geo = new THREE.LatheGeometry(pts, 72);
  const front = glassMat({ side: THREE.FrontSide }), back = glassMat({ side: THREE.BackSide, k: .55, hi: .7 });
  const mB = new THREE.Mesh(geo, back.m); mB.renderOrder = 3;
  const mF = new THREE.Mesh(geo, front.m); mF.renderOrder = 8; mF.userData.depthMat = front.d;
  grp.add(mB, mF);
  // the knob: a short neck and a glass ball
  const kp = [new THREE.Vector2(0, top - .01), new THREE.Vector2(.032, top - .005), new THREE.Vector2(.026, top + .03)];
  for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + .55 + i / 14 * (Math.PI - .55); kp.push(new THREE.Vector2(.05 * Math.cos(a), top + .075 + .05 * Math.sin(a))); }
  kp[kp.length - 1].x = 0;
  const knob = glassMat({ base: .22, rim: .6, hi: 1 });
  const mk = new THREE.Mesh(new THREE.LatheGeometry(kp, 32), knob.m); mk.renderOrder = 8; mk.userData.depthMat = knob.d; grp.add(mk);
  grp.userData = { front, back, knob, r, top,
    setWarm(k) { for (const g of [front, back, knob]) g.u.uWarmK.value = k; } };
  return grp;
}

// ---------------------------------------------------------------- the velvet display cushion (dark red, gold piping, tassels)
export function buildCushion({ w = .38, t = .07, hz = NOHAZE, px = 3 } = {}) {
  const grp = new THREE.Group();
  let g = new THREE.SphereGeometry(1, 56, 28); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g);
  const p = g.getAttribute('position'), pw = 4;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const tt = 1 / Math.sqrt(Math.pow(Math.pow(Math.abs(x), pw) + Math.pow(Math.abs(z), pw), 2 / pw) + y * y);
    let X = x * tt * w / 2, Y = y * tt * t / 2, Z = z * tt * w / 2;
    if (Y > 0) Y -= t * .38 * Math.exp(-(X * X + Z * Z) / (w * w * .05));      // the tuft in the middle
    p.setXYZ(i, X, Y, Z);
  }
  g.computeVertexNormals();
  const vel = toon('#64141c', { rim: { value: new THREE.Color('#d0584c').multiplyScalar(.4) }, hz });
  const body = new THREE.Mesh(g, vel); grp.add(body); ink(body, px, { hz });
  // gold piping along the seam
  const gold = toon('#d1a64e', { hz }), seam = [];
  for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.pow(Math.pow(Math.abs(c), pw) + Math.pow(Math.abs(s), pw), 1 / pw); seam.push(new THREE.Vector3(c * k * w / 2 * 1.005, 0, s * k * w / 2 * 1.005)); }
  const pipe = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seam, true), 120, .007, 6, true), gold); grp.add(pipe);
  // tassels at the corners
  const kc = w / 2 * Math.pow(.5, 1 / pw);
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const knot = new THREE.Mesh(new THREE.SphereGeometry(.013, 10, 8), gold); knot.position.set(sx * kc * 1.04, 0, sz * kc * 1.04); grp.add(knot);
    const tas = new THREE.Mesh(new THREE.ConeGeometry(.014, .045, 8), gold); tas.position.set(sx * kc * 1.08, -.026, sz * kc * 1.08); tas.rotation.set(-sz * .22, 0, sx * .22); grp.add(tas); ink(tas, px * .6, { hz });
  }
  // the button in the tuft
  const btn = new THREE.Mesh(new THREE.SphereGeometry(.012, 10, 8), toon('#5a1218', { hz })); btn.position.y = t / 2 - t * .38 + .002; btn.scale.y = .6; grp.add(btn);
  grp.userData = { top: t / 2 - t * .38 };
  return grp;
}

// ---------------------------------------------------------------- the round plinth under the dome (dark walnut or black steel)
export function buildPlinth({ r = .455, h = .058, col = '#4a2a17', hz = NOHAZE, px = 3, steel = false } = {}) {
  const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(r, 0), new THREE.Vector2(r, h * .5), new THREE.Vector2(r - .012, h * .85), new THREE.Vector2(r - .035, h), new THREE.Vector2(0, h)];
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), toon(col, steel ? { rim: { value: new THREE.Color('#9fb2cc').multiplyScalar(.35) }, hz } : { hz }));
  ink(m, px, { hz });
  m.userData.top = h;
  return m;
}

// ---------------------------------------------------------------- our chip (dark package, gold gull-wing pins, amber die with the petal circuit)
let CHIPTOP = null, CHIPDIE = null;
const _cv = new THREE.Vector3(), _cw = new THREE.Vector3();
function chipTextures() {
  if (CHIPTOP) return;
  // paint the kit's chip big, then crop: the package top (unlit) and the die (lit), so the 3D chip is the same drawing
  const big = (glow) => { const c = document.createElement('canvas'); c.width = c.height = 2048; chipPaint(c.getContext('2d'), 2048, 2048, { glow }); return c; };
  const s = 2048 * .36, d = s * .55, c0 = big(0), c1 = big(1);
  CHIPTOP = paintTex(1024, 1024, (g, w, h) => { g.drawImage(c0, 1024 - s - 6, 1024 - s - 6, 2 * s + 12, 2 * s + 12, 0, 0, w, h); }).tex;
  CHIPDIE = paintTex(1024, 1024, (g, w, h) => {
    g.drawImage(c1, 1024 - d - 14, 1024 - d - 14, 2 * d + 28, 2 * d + 28, 0, 0, w, h);
    // a fine grid of cells over the die (a real die has structure), under the petals
    g.globalCompositeOperation = 'multiply'; g.strokeStyle = 'rgba(200,120,40,.25)'; g.lineWidth = 2;
    for (let i = 1; i < 16; i++) { const x = 40 + i * (w - 80) / 16; g.beginPath(); g.moveTo(x, 40); g.lineTo(x, h - 40); g.stroke(); g.beginPath(); g.moveTo(40, x); g.lineTo(w - 40, x); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
    // redraw the petal circuit crisp on top
    const cx = w / 2, cy = h / 2, dd = w / 2 - 34;
    g.save(); g.translate(cx, cy); g.strokeStyle = 'rgba(110,52,8,.8)'; g.lineWidth = w * .012; g.lineCap = 'round';
    for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(dd * .25, -dd * .2, dd * .3, -dd * .7, 0, -dd * .85); g.bezierCurveTo(-dd * .3, -dd * .7, -dd * .25, -dd * .2, 0, 0); g.stroke(); }
    g.fillStyle = 'rgba(110,52,8,.85)'; g.beginPath(); g.arc(0, 0, w * .018, 0, 7); g.fill();
    g.restore();
  }).tex;
}
// buildChip: origin at the centre of the package bottom; package size `size` world units. setGlow(k)
export function buildChip({ size = .26, hz = NOHAZE, px = 3, light = true } = {}) {
  chipTextures();
  const grp = new THREE.Group(), P = size / 2, th = size * .12;
  const dark = toon('#2a2622', { hz, noPoint: true }), top = toon('#ffffff', { map: CHIPTOP, hz, noPoint: true });
  const pkg = new THREE.Mesh(new THREE.BoxGeometry(size, th, size), [dark, dark, top, dark, dark, dark]); pkg.position.y = th / 2 + size * .02; grp.add(pkg); ink(pkg, px, { hz });
  const dieMat = new THREE.MeshBasicMaterial({ map: CHIPDIE }), dieSide = toon('#6a4a22', { hz, noPoint: true });
  const ds = size * .55 + size * .03;
  const die = new THREE.Mesh(new THREE.BoxGeometry(ds, size * .02, ds), [dieSide, dieSide, dieMat, dieSide, dieSide, dieSide]); die.position.y = th + size * .02 + size * .01; grp.add(die); ink(die, px * .6, { hz });
  // gull-wing pins: out of the package side, then down to the board
  const pins = 14, pw = size * .036, gold = toon('#d4aa52', { emissive: new THREE.Color('#ffb648'), emissiveIntensity: 0, hz, noPoint: true });
  const geoA = new THREE.BoxGeometry(size * .11, size * .016, pw); geoA.translate(size * .055, 0, 0);
  const geoB = new THREE.BoxGeometry(size * .016, size * .07, pw); geoB.translate(0, -size * .035, 0);
  const A = new THREE.InstancedMesh(geoA, gold, pins * 4), B = new THREE.InstancedMesh(geoB, gold, pins * 4), M = new THREE.Matrix4(), q = new THREE.Quaternion();
  let n = 0;
  for (let sd = 0; sd < 4; sd++) for (let i = 0; i < pins; i++) {
    const o = -P * .85 + (i + .5) / pins * P * 1.7, rot = sd * Math.PI / 2;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot);
    const base = new THREE.Vector3(P, size * .075, o).applyQuaternion(q);
    M.compose(base, q, new THREE.Vector3(1, 1, 1)); A.setMatrixAt(n, M);
    const tip = new THREE.Vector3(P + size * .105, size * .075, o).applyQuaternion(q);
    M.compose(tip, q, new THREE.Vector3(1, 1, 1)); B.setMatrixAt(n, M); n++;
  }
  grp.add(A, B); ink(A, px * .5, { hz }); ink(B, px * .5, { hz });
  const halo = glowCard(grp, size * 4.6, '255,176,70', { core: .16, order: 4 }); halo.position.y = th + size * .03;
  const lt = light ? new THREE.PointLight('#ffb050', 0, 3, 1.5) : null; if (lt) { lt.position.y = size * .4; grp.add(lt); }
  grp.userData = { die, halo, light: lt, gold,
    setGlow(k, cam) {
      const e = Math.max(0, k);
      dieMat.color.setScalar(.33 + .5 * e);
      gold.emissiveIntensity = .12 * Math.min(e, 2);
      halo.material.color.setScalar(1.15 * Math.min(e, 2.2)); halo.visible = e > .002; halo.scale.setScalar(1 + .15 * Math.max(0, e - 1));
      if (lt) lt.intensity = .4 * e;
      if (cam) {
        // keep the halo behind the chip along the view ray, so the package hides its middle (no clipped edge across the die)
        grp.updateWorldMatrix(true, false);
        const dw = grp.localToWorld(_cv.set(0, th, 0)), dir = _cw.copy(cam.position).sub(dw).normalize();
        halo.position.copy(grp.worldToLocal(dw.addScaledVector(dir, -size * .9)));
        faceCam(halo, cam);
      }
    } };
  return grp;
}

// ---------------------------------------------------------------- the 1637 tavern table set (s02, s09, s19)
// the dome stands at the origin on the table top (y = 0). opts: patrons (2D puppets far behind), hz
function tavernWall(g, w, h) {
  // painted for the inside of a cylinder: canvas centre = behind the dome as seen from +Z
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#120b07'); bg.addColorStop(.35, '#2a1a10'); bg.addColorStop(.62, '#3a2414'); bg.addColorStop(1, '#140c07');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const R = rng(9);
  // plaster patches and warm lamp washes
  for (let i = 0; i < 30; i++) { const x = R() * w, y = h * (.25 + R() * .45), r = 40 + R() * 160, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(120,80,45,${.05 + R() * .08})`); s.addColorStop(1, 'rgba(120,80,45,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (const [u, v, r, a] of [[.36, .46, 260, .55], [.5, .4, 300, .35], [.63, .5, 240, .5], [.44, .58, 180, .3], [.72, .42, 200, .35], [.27, .5, 220, .4]]) {
    const x = u * w, y = v * h, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(255,170,80,${a})`); s.addColorStop(.4, `rgba(220,120,50,${a * .35})`); s.addColorStop(1, 'rgba(200,100,40,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // beams: a ceiling beam and posts
  g.fillStyle = '#160d07'; g.fillRect(0, h * .1, w, h * .07);
  g.fillStyle = 'rgba(80,50,28,.5)'; g.fillRect(0, h * .17, w, h * .008);
  for (const u of [.22, .31, .43, .57, .69, .8]) { g.fillStyle = '#1a0f08'; g.fillRect(u * w - 18, h * .1, 36, h * .9); g.fillStyle = 'rgba(110,70,38,.35)'; g.fillRect(u * w - 18, h * .1, 6, h * .9); }
  // shelves with jugs and bottles (left of centre)
  for (const [u, v] of [[.36, .36], [.36, .5]]) {
    g.fillStyle = '#24150b'; g.fillRect(u * w - 120, v * h, 240, 10);
    for (let k = 0; k < 6; k++) { const x = u * w - 100 + k * 40, hh = 30 + R() * 34; g.fillStyle = ['#5a3a22', '#3a4a52', '#6a4a2a', '#2e2a3a'][k % 4]; g.beginPath(); g.roundRect(x - 13, v * h - hh, 26, hh, 8); g.fill(); g.fillRect(x - 5, v * h - hh - 10, 10, 12); }
  }
  // a leaded window with a cold night (right of centre)
  const wx = .62 * w, wy = .26 * h, ww = 150, wh = 200;
  g.fillStyle = '#1c2a44'; g.fillRect(wx, wy, ww, wh);
  const mg = g.createRadialGradient(wx + ww * .7, wy + wh * .3, 0, wx + ww * .7, wy + wh * .3, 120); mg.addColorStop(0, 'rgba(150,180,220,.45)'); mg.addColorStop(1, 'rgba(150,180,220,0)'); g.fillStyle = mg; g.fillRect(wx, wy, ww, wh);
  g.strokeStyle = '#120a06'; g.lineWidth = 3; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(wx + i * ww / 5, wy); g.lineTo(wx + i * ww / 5, wy + wh); g.stroke(); } for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(wx, wy + i * wh / 6); g.lineTo(wx + ww, wy + i * wh / 6); g.stroke(); }
  g.lineWidth = 14; g.strokeRect(wx, wy, ww, wh);
  // hanging pots and a barrel row low down
  for (let k = 0; k < 5; k++) { const x = (.46 + k * .05) * w, y = h * .78; g.fillStyle = '#2a180c'; g.beginPath(); g.ellipse(x, y, 52, 64, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(150,100,50,.35)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 52, y - 30); g.lineTo(x + 52, y - 30); g.moveTo(x - 52, y + 30); g.lineTo(x + 52, y + 30); g.stroke(); }
}
function chalkBoard(g, w, h) {
  g.fillStyle = '#1e241e'; g.fillRect(0, 0, w, h);
  const R = rng(4); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(230,230,220,${R() * .05})`; g.beginPath(); g.ellipse(R() * w, R() * h, w * .2 * R(), h * .05, R(), 0, 7); g.fill(); }
  g.fillStyle = '#f0ece0'; g.textBaseline = 'middle'; g.textAlign = 'left';
  g.font = `400 ${h * .12}px ${FONTS.ink}`;
  const rows = [['ƒ 120', .2, .74], ['ƒ 480', .27, .55], ['ƒ 1.500', .34, .36]];
  for (const [t, x, y] of rows) g.fillText(t, x * w, y * h);
  g.strokeStyle = '#f0ece0'; g.lineWidth = h * .015; g.lineCap = 'round';
  g.beginPath(); g.moveTo(w * .1, h * .86); g.lineTo(w * .2, h * .66); g.lineTo(w * .3, h * .46); g.lineTo(w * .48, h * .24); g.stroke();
  g.beginPath(); g.moveTo(w * .48, h * .24); g.lineTo(w * .43, h * .26); g.moveTo(w * .48, h * .24); g.lineTo(w * .47, h * .3); g.stroke();
  g.font = `700 ${h * .62}px ${FONTS.ink}`; g.textAlign = 'center'; g.fillText('?', w * .76, h * .52);
  g.strokeStyle = '#5a3a24'; g.lineWidth = h * .06; g.strokeRect(0, 0, w, h);
}
function paperNote(g, w, h) {
  g.fillStyle = '#e6d6b2'; g.fillRect(0, 0, w, h);
  const R = rng(3); g.strokeStyle = 'rgba(60,40,20,.55)'; g.lineWidth = h * .012;
  for (let i = 0; i < 9; i++) { const y = h * (.14 + i * .08); g.beginPath(); g.moveTo(w * .1, y); let x = w * .1; while (x < w * (.6 + R() * .3)) { x += w * (.03 + R() * .06); g.lineTo(x, y + (R() - .5) * h * .01); } g.stroke(); }
  g.fillStyle = '#a8231d'; g.beginPath(); g.arc(w * .78, h * .82, h * .1, 0, 7); g.fill(); g.fillStyle = '#7e1712'; g.beginPath(); g.arc(w * .78, h * .82, h * .065, 0, 7); g.fill();
  g.strokeStyle = 'rgba(90,60,30,.5)'; g.lineWidth = h * .02; g.strokeRect(0, 0, w, h);
}
function flamePaint(g, w, h) {
  const cx = w / 2, cy = h * .62;
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, h * .4); gr.addColorStop(0, 'rgba(255,200,120,.7)'); gr.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const fg = g.createRadialGradient(cx, cy, 0, cx, cy, h * .3); fg.addColorStop(0, '#fffbe8'); fg.addColorStop(.5, '#ffd27a'); fg.addColorStop(1, 'rgba(255,140,40,0)');
  g.fillStyle = fg; g.beginPath(); g.moveTo(cx, h * .82); g.quadraticCurveTo(cx - w * .2, h * .6, cx, h * .2); g.quadraticCurveTo(cx + w * .2, h * .6, cx, h * .82); g.fill();
}
export function buildTavern(G, { hz = NOHAZE, patrons = true, px = 3, props = true } = {}) {
  const T = { lights: [], flames: [], bills: [], kuk: [] };
  // the room light: a low warm ambient, a cool moonlight rim from the window side, a warm key from the candles
  const amb = new THREE.AmbientLight('#6a4a34', .55); G.add(amb);
  const key = new THREE.DirectionalLight('#ffc890', .8); key.position.set(-3, 3.5, 2); G.add(key);
  const rim = new THREE.DirectionalLight('#6f86b8', 1.2); rim.position.set(2.5, 2, -3.5); G.add(rim);
  T.amb = amb; T.key = key; T.rim = rim;
  // table top (planks run along x) with a dark edge
  const wt = paintTex(1024, 640, (g, w, h) => { woodTex(g, w, h, { seed: 7, base: '#4c301b', planks: 6 }); const s = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * .6); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = s; g.fillRect(0, 0, w, h); }).tex;
  const edge = toon('#3a2212', { hz });
  const table = new THREE.Mesh(new THREE.BoxGeometry(5.2, .1, 3.4), [edge, edge, toon('#ffffff', { map: wt, hz }), edge, edge, edge]); table.position.y = -.05; G.add(table); ink(table, px, { hz });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon('#1e140c', { hz })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.8; G.add(floor);
  // the painted room around (inside of a cylinder)
  const wall = paintTex(3072, 960, tavernWall);
  wall.tex.wrapS = THREE.RepeatWrapping; wall.tex.repeat.x = -1;
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, 6.4, 64, 1, true), flat('#ffffff', { map: wall.tex, side: THREE.BackSide, hz }));
  cyl.position.y = 2.1 - .8; G.add(cyl);
  const board = card(G, 1.7, 1.1, chalkBoard, { px: 300, pos: [0, 1.25, -6.9], order: 1 }); board.material.color.setScalar(.8);
  // back tables with candles (they become bokeh) and patrons
  const backT = toon('#2a1a0e', { hz });
  for (const [x, z] of [[-2.2, -4.6], [1.9, -4.2], [3.6, -2.4], [-3.8, -2.2]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.4, .08, .8), backT); b.position.set(x, -.06, z); G.add(b);
    const c = glowCard(G, .5, '255,190,100', { core: .12, order: 2 }); c.position.set(x + .2, .2, z); c.material.color.setScalar(1.7); T.bills.push(c);
    const pl = new THREE.PointLight('#ffb060', .5, 3, 1.5); pl.position.set(x + .2, .4, z); G.add(pl);
  }
  if (patrons) {
    const P = [[-4.25, -3.35, 3, 1], [1.6, -4.55, 14, 1], [3.9, -2.9, 5, -1]];   // flanking the dome, never right behind the bulb
    for (const [x, z, seed, side] of P) {
      const k = kuklaCard(G, extra(seed, 1637), { h: 1.72, pos: [x, -.8, z], px: 150, order: 1 });
      k.userData.seed = seed; k.userData.side = side; T.kuk.push(k);
    }
  }
  if (props) {
    // candle in a brass dish (left behind the dome): the key light of the table
    const brass = toon('#b88a3c', { hz, noPoint: true });
    const dish = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(.12, 0), new THREE.Vector2(.13, .02), new THREE.Vector2(.11, .025), new THREE.Vector2(.03, .03), new THREE.Vector2(.03, .07), new THREE.Vector2(0, .07)], 28), brass);
    dish.position.set(-.95, 0, -.6); G.add(dish); ink(dish, px, { hz });
    const cand = new THREE.Mesh(new THREE.CylinderGeometry(.034, .036, .3, 16), toon('#efe2c4', { hz, noPoint: true, emissive: new THREE.Color('#ffcf8a'), emissiveIntensity: .25 })); cand.position.set(-.95, .07 + .15, -.6); G.add(cand); ink(cand, px, { hz });
    const fl = card(G, .14, .22, flamePaint, { add: true, px: 600, order: 6 }); fl.position.set(-.95, .07 + .3 + .07, -.6); fl.material.color.setScalar(1.5); T.flames.push(fl);
    const fg = glowCard(G, .9, '255,180,90', { core: .1, order: 5 }); fg.position.copy(fl.position); fg.material.color.setScalar(.55); T.bills.push(fg);
    const cl = new THREE.PointLight('#ffb468', .9, 4, 1.4); cl.position.copy(fl.position); G.add(cl); T.candle = cl; T.flameLight = cl;
    // a pewter tankard (right behind)
    const pew = toon('#8b94a0', { rim: { value: new THREE.Color('#c0ccdc').multiplyScalar(.25) }, hz });
    const tk = new THREE.Group(); tk.position.set(.95, 0, -.5); G.add(tk);
    const tb = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(.1, 0), new THREE.Vector2(.105, .01), new THREE.Vector2(.09, .03), new THREE.Vector2(.085, .22), new THREE.Vector2(.095, .235), new THREE.Vector2(0, .235)], 24), pew); tk.add(tb); ink(tb, px, { hz });
    const hd = new THREE.Mesh(new THREE.TorusGeometry(.06, .013, 8, 16, Math.PI * 1.1), pew); hd.position.set(.09, .12, 0); hd.rotation.z = -Math.PI * .55; tk.add(hd); ink(hd, px * .7, { hz });
    // coins: a little stack and two loose ones (front right)
    const coin = toon('#d9a441', { hz }), cg = new THREE.CylinderGeometry(.045, .045, .012, 20);
    for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(cg, coin); c.position.set(.62 + (i % 2) * .004, .006 + i * .012, .55); c.rotation.y = i; G.add(c); ink(c, px * .6, { hz }); }
    for (const [x, z] of [[.78, .42], [.5, .7]]) { const c = new THREE.Mesh(cg, coin); c.position.set(x, .006, z); G.add(c); ink(c, px * .6, { hz }); }
    // a sealed note (front left) and an inkwell with a quill
    const note = card(G, .34, .24, paperNote, { px: 600, order: 1 }); note.rotation.set(-Math.PI / 2, 0, .35); note.position.set(-.62, .003, .5); note.material.color.setScalar(.75);
    const iw = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, .08, 16), toon('#1e2430', { rim: { value: new THREE.Color('#7f96c0').multiplyScalar(.4) }, hz })); iw.position.set(-.55, .04, -1.05); G.add(iw); ink(iw, px, { hz });
    const qc = new THREE.CatmullRomCurve3([new THREE.Vector3(-.55, .06, -1.05), new THREE.Vector3(-.48, .2, -1.08), new THREE.Vector3(-.4, .36, -1.12)]);
    const q = new THREE.Mesh(new THREE.TubeGeometry(qc, 8, .006, 5), toon('#e8e0cc', { hz })); G.add(q);
    const fe = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), toon('#ece6d6', { hz })); fe.scale.set(.025, .12, .01); fe.position.set(-.43, .3, -1.105); fe.rotation.z = -.45; G.add(fe); ink(fe, px * .7, { hz });
  }
  T.update = (tl, cam, tAbs = tl) => {
    for (const b of T.bills) faceCam(b, cam);
    for (const f of T.flames) { faceCam(f, cam); const k = 1 + .08 * Math.sin(tAbs * 23) + .05 * Math.sin(tAbs * 37 + 1); f.scale.set(1, k, 1); }
    if (T.candle) T.candle.intensity = .9 * (1 + .06 * Math.sin(tAbs * 19) + .04 * Math.sin(tAbs * 31));
    for (const k of T.kuk) {
      k.rotation.y = Math.atan2(cam.position.x - k.position.x, cam.position.z - k.position.z);
      const sd = k.userData.seed;
      k.setPose({ mouth: talk(tAbs, 0, 99, sd) * .5 * (sd % 2), blink: blink(tAbs, sd), look: [k.userData.side * .5, 0], tilt: .05 * Math.sin(tAbs * 1.3 + sd), bob: .02 * Math.sin(tAbs * 2 + sd), smile: .4,
        light: { side: -k.userData.side, col: '255,180,100', k: .5 } });
    }
  };
  return T;
}

// ---------------------------------------------------------------- the whole display: plinth + cushion + bulb + dome (+ the kraft tag)
// gapAz: the azimuth the peeled patch faces (x = sin, z = cos). Returns { bulb, dome, center, setGlow(k, cam), update(t) }
export function buildBulbDome(G, { hz = NOHAZE, px = 3, tag = true, gapAz = -.6, tagText = 'Satılık', tagSub = '1 LALE SOĞANI', tagAz = .22 } = {}) {
  const plinth = buildPlinth({ hz, px }); G.add(plinth);
  const cush = buildCushion({ hz, px }); cush.position.y = plinth.userData.top + .035; G.add(cush);
  const bulb = buildBulb({ hz, px }); bulb.position.y = plinth.userData.top + .035 + cush.userData.top - .006; bulb.rotation.set(0, gapAz + Math.PI, -.05); G.add(bulb);
  const dome = buildDome({ hz }); dome.position.y = plinth.userData.top - .004; G.add(dome);
  const D = { plinth, cush, bulb, dome, center: new THREE.Vector3(0, bulb.position.y + bulb.userData.height * .45, 0), tagPivot: null };
  if (tag) {
    // the string runs from the knob over the shoulder of the glass; the tag hangs in front, above the bulb
    const y0 = dome.position.y, d = dome.userData, sp = [];
    for (let i = 0; i <= 10; i++) { const a = lerp(1.45, .5, i / 10), rr = d.r * .988 * Math.cos(a) + .008, yy = y0 + .5 + (d.top - .5) * Math.sin(a) + .008; sp.push(new THREE.Vector3(Math.sin(tagAz) * rr, yy, Math.cos(tagAz) * rr)); }
    sp.unshift(new THREE.Vector3(0, y0 + d.top + .03, 0));
    const end = sp[sp.length - 1];
    sp.push(new THREE.Vector3(Math.sin(tagAz) * (d.r + .03), end.y - .04, Math.cos(tagAz) * (d.r + .03)));
    G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), 24, .0032, 5), new THREE.MeshBasicMaterial({ color: '#cbbd9c' })));
    const pv = new THREE.Group(); pv.position.copy(sp[sp.length - 1]); pv.rotation.y = tagAz; G.add(pv);
    const tg = card(pv, .24, .2, (g, w, h) => hangTag(g, tagText, w * .5, h * .6, { w: w * .88, h: w * .44, rot: -.1, sub: tagSub, ax: w * .16, ay: 1 }), { px: 1400, order: 7 });
    tg.position.set(.082, -.1, .012); tg.material.color.setScalar(.92);
    D.tagPivot = pv; D.tagAz = tagAz;
  }
  D.setGlow = (k, cam) => { bulb.userData.setGlow(k, cam); dome.userData.setWarm(.55 * Math.min(k, 1.6)); };
  D.update = (t) => { if (D.tagPivot) D.tagPivot.rotation.set(.04 * Math.sin(t * 1.9), D.tagAz + .18 * Math.sin(t * 1.4 + .5), .06 * Math.sin(t * 2.3)); };
  return D;
}
