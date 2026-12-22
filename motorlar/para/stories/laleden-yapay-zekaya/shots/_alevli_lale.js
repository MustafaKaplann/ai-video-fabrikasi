// _alevli_lale.js : the flamed ("broken") tulip, hero of chapter 1, shared by g04 (3D macro) and g02/g06 (painted bed).
//   petalW(v)                      petal half-width profile (v 0 = base .. 1 = tip), 0..1
//   paintFlames(g, M, o)           red flames (#9a1f1a .. #d8453a) from the base to the tips along the veins + feathered margins,
//                                  painted in petal space through a mapping M(u, v) -> canvas (u -1..1 across, v 0..1 up)
//   tulip2D(g, x, y, s, o)         a side-view tulip plant, plain or flamed. (x, y) = stem foot, s = px per unit (plant ~1 tall)
//   buildFlamedTulip(parent, o)    the 3D macro flower: 6 curved toon petals carrying painted flames, stamens, stem, leaves.
//                                  .set(k, t) opens it (0 = bud .. 1 = open cup)
import * as THREE from 'three';
import { paintTex, rng, mix, lerp, clamp01 } from '/engine/src/layer.js';
import { OUT } from '/engine/src/kukla.js';

const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
export const petalW = v => v < .58 ? .3 + .7 * Math.sin(v / .58 * Math.PI / 2) : .12 + .88 * Math.sqrt(Math.max(0, 1 - Math.pow((v - .58) / .42, 2.4)));
const leafW = v => Math.max(.06, Math.sin(Math.min(1, v * 1.08) * Math.PI) * (v < .3 ? .75 + v : 1.05 - .1 * v));

// ---------------------------------------------------------------- flames in petal space
export function paintFlames(g, M, { seed = 1, flame = 1, feather = 1, dark = 0 } = {}) {
  const R = rng(seed);
  const path = pts => { g.beginPath(); pts.forEach((p, i) => { const q = M(p[0], p[1]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); };
  const vgr = (v0, v1, stops) => { const a = M(0, v0), b = M(0, v1); const gr = g.createLinearGradient(a[0], a[1], b[0], b[1]); stops.forEach(([k, c]) => gr.addColorStop(k, c)); return gr; };
  const spike = (u, v0, v1, du, bend = 0, n = 12) => {
    const L = [], Rr = [];
    for (let i = 0; i <= n; i++) { const k = i / n, v = v0 + (v1 - v0) * k, w = du * Math.pow(1 - k, .75), uc = u + bend * k * k; L.push([uc - w, v]); Rr.push([uc + w, v]); }
    path([...L, ...Rr.reverse()]);
  };
  const c0 = mix('#8a1a16', '#5a0e0c', dark), c1 = mix('#9a1f1a', '#6a1410', dark), c2 = mix('#c2362e', '#8a2420', dark);
  if (flame > 0) {
    // the central flame: overlapping tongues along the veins, tallest in the middle, flickering tops
    const N = 34;
    for (let i = 0; i < N; i++) {
      const u = -.64 + 1.28 * (i + .5) / N + (R() - .5) * .03, c = 1 - Math.abs(u) / .64;
      const top = Math.min(.95, (.2 + .74 * Math.pow(c, .5) * (.66 + .5 * R())) * (.55 + .45 * flame));
      spike(u, .03, top, .045 + .035 * c, (R() - .5) * .08);
      g.fillStyle = vgr(.03, top, [[0, c0], [.35, c1], [.75, c2], [1, 'rgba(216,69,58,.7)']]); g.fill();
    }
    // darker vein streaks inside the flame
    for (let i = 0; i < 22; i++) { const u = (R() - .5) * .9, top = .25 + .55 * R() * (1 - Math.abs(u) * .6); spike(u, .05, top, .012 + R() * .01, (R() - .5) * .05, 8); g.fillStyle = 'rgba(100,14,12,.5)'; g.fill(); }
    // pale veins: the white shows through the flame like a feather
    for (let i = 0; i < 18; i++) { const u = (R() - .5) * 1.0, v0 = .22 + R() * .35; spike(u, v0, Math.min(.95, v0 + .15 + R() * .28), .009, (R() - .5) * .04, 6); g.fillStyle = 'rgba(255,242,228,.4)'; g.fill(); }
  }
  if (feather > 0) for (const s of [-1, 1]) {
    // a thin red margin, then brush marks from the margin inward, leaning down the veins
    path([[s * 1.02, .12], [s * 1.02, 1.01], [s * .9, 1.01], [s * .93, .12]]); g.fillStyle = 'rgba(196,50,42,.9)'; g.fill();
    const M2 = 30;
    for (let j = 0; j < M2; j++) {
      const v = .1 + .88 * (j + R() * .7) / M2, d = (.08 + .3 * R()) * (.35 + .65 * Math.sin(Math.PI * Math.min(1, v * 1.05))) * feather;
      const t = .016 + .012 * R();
      path([[s * 1.03, v + t], [s * 1.03, v - t], [s * (1 - d), v - d * .5]]);
      g.fillStyle = R() < .5 ? c2 : '#a8281f'; g.fill();
    }
  }
}

// ---------------------------------------------------------------- 2D side-view tulip
const PLAIN = { red: '#d8453a', yellow: '#f1c232', white: '#f5f0e4', pink: '#ee93a2', orange: '#ee7a36', purple: '#7e3c6e', cream: '#fbf5ea' };
export const TCOLS = PLAIN;
function shadeHex(c, k) { const n = parseInt(c.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); }

// one petal in a local frame (head base at 0,0, up = -y). a = tilt, bx = base x, L, W half width, cx = x squash (seen at an angle)
function petal2D(g, P, o) {
  const { a, bx, L, W, cx = 1, curv = 0, side = 0, col, shade = 1, flamed, seed, lw, light = 0 } = P;
  const ca = Math.cos(a), sa = Math.sin(a);
  const M = (u, v) => { const x = bx + u * petalW(v) * W * cx - side * curv * v * v, y = -v * L; return [x * ca - y * sa, x * sa + y * ca]; };
  const outline = () => { g.beginPath(); for (let i = 0; i <= 20; i++) { const q = M(-1, i / 20); i ? g.lineTo(...q) : g.moveTo(...q); } for (let i = 20; i >= 0; i--) g.lineTo(...M(1, i / 20)); g.closePath(); };
  outline();
  const base = M(0, 0), tip = M(0, 1), left = M(-1, .6), right = M(1, .6);
  const fg = g.createLinearGradient(base[0], base[1], tip[0], tip[1]);
  if (flamed) { fg.addColorStop(0, shadeHex('#e4e2b8', shade)); fg.addColorStop(.18, shadeHex('#f7f1e2', shade)); fg.addColorStop(1, shadeHex('#fffbf3', shade)); }
  else { fg.addColorStop(0, shadeHex(col, .78 * shade)); fg.addColorStop(.45, shadeHex(col, shade)); fg.addColorStop(1, shadeHex(col, 1.08 * shade)); }
  g.fillStyle = fg; g.fill();
  g.save(); outline(); g.clip();
  if (flamed) paintFlames(g, M, { seed, flame: 1, feather: 1, dark: 1 - shade });
  // cup shading: one side darker (light from the upper left), a soft highlight stripe
  const sg = g.createLinearGradient(left[0], left[1], right[0], right[1]);
  sg.addColorStop(0, 'rgba(255,250,235,.18)'); sg.addColorStop(.45, 'rgba(255,250,235,0)'); sg.addColorStop(1, `rgba(60,20,20,${.16 + .1 * (1 - shade)})`);
  g.fillStyle = sg; g.fillRect(-W * 3, -L * 1.5, W * 6, L * 2);
  if (light > 0) { const tg = g.createRadialGradient(tip[0], tip[1], 0, tip[0], tip[1], L * .7); tg.addColorStop(0, `rgba(255,236,200,${.35 * light})`); tg.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = tg; g.fillRect(-W * 3, -L * 1.5, W * 6, L * 2); }
  g.restore();
  outline(); g.lineWidth = lw; g.strokeStyle = OUT; g.lineJoin = 'round'; g.stroke();
}
// head: hh = cup height. open 0..1. Returns nothing; draws at the current origin (head base), pointing up.
export function tulipHead(g, hh, { col = PLAIN.red, open = .5, flamed = false, seed = 1, lw = .02, light = 0 } = {}) {
  const k = clamp01(open), W = hh * .37;
  const P = [
    { a: -.16 - .5 * k, bx: -.02 * hh, L: hh * .94, W: W * .86, cx: .8, curv: .06 * hh * (1 - k), side: -1, shade: .8, seed: seed + 1 },
    { a: .16 + .5 * k, bx: .02 * hh, L: hh * .94, W: W * .86, cx: .8, curv: .06 * hh * (1 - k), side: 1, shade: .8, seed: seed + 2 },
    { a: -.1 - .42 * k, bx: -.07 * hh, L: hh, W: W * .92, cx: .62, curv: .08 * hh * (1 - k), side: -1, shade: .92, seed: seed + 3 },
    { a: .1 + .42 * k, bx: .07 * hh, L: hh, W: W * .92, cx: .62, curv: .08 * hh * (1 - k), side: 1, shade: .92, seed: seed + 4 },
    { a: (seed % 3 - 1) * .03, bx: 0, L: hh * (1 - .1 * k), W, cx: 1, curv: 0, side: 0, shade: 1, seed: seed + 5 },
  ];
  // inside of the cup (dark) between the back petals when open
  if (k > .2) { g.beginPath(); g.ellipse(0, -hh * .72, W * (.6 + .9 * k), hh * .12 * k, 0, 0, 7); g.fillStyle = flamed ? '#d9cfb0' : shadeHex(col, .55); g.fill(); }
  for (const p of P) petal2D(g, { ...p, col, flamed, lw, light }, {});
}
// a broad leaf from (0,0) along ang (0 = up), bending sideways
function leaf2D(g, len, wid, ang, bend, lw, { col = '#5f8a42', seed = 1 } = {}) {
  const M = (u, v) => { const x = u * leafW(v) * wid + bend * len * v * v * .5, y = -v * len; const ca = Math.cos(ang), sa = Math.sin(ang); return [x * ca - y * sa, x * sa + y * ca]; };
  g.beginPath(); for (let i = 0; i <= 18; i++) { const q = M(-1, i / 18); i ? g.lineTo(...q) : g.moveTo(...q); } for (let i = 18; i >= 0; i--) g.lineTo(...M(1, i / 18)); g.closePath();
  const a = M(-1, .5), b = M(1, .5), gr = g.createLinearGradient(a[0], a[1], b[0], b[1]);
  gr.addColorStop(0, mix(col, '#a8c878', .35)); gr.addColorStop(.5, col); gr.addColorStop(1, mix(col, '#22401e', .45));
  g.fillStyle = gr; g.fill(); g.lineWidth = lw; g.strokeStyle = OUT; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); for (let i = 0; i <= 12; i++) { const q = M(0, i / 12 * .92); i ? g.lineTo(...q) : g.moveTo(...q); } g.strokeStyle = 'rgba(210,230,170,.45)'; g.lineWidth = lw * .5; g.stroke();
}
// whole plant: (x, y) = stem foot at the soil, s = px per unit. o.stem (to the head base), o.hh cup height, o.lean
export function tulip2D(g, x, y, s, o = {}) {
  const { stem = .62, hh = .26, lean = 0, leaves = 2, linePx = 3, seed = 1, leafCol = '#5f8a42' } = o;
  const R = rng(seed * 31 + 7), lw = linePx / s;
  g.save(); g.translate(x, y); g.scale(s, s);
  const hx = lean * stem, hy = -stem;
  // leaves behind the stem
  for (let i = 0; i < leaves; i++) { const sd = i % 2 ? 1 : -1; g.save(); leaf2D(g, stem * (.55 + R() * .25), .07 + R() * .03, sd * (.25 + R() * .3), sd * (.25 + R() * .4), lw, { col: leafCol }); g.restore(); }
  // stem
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(hx * .2, hy * .55, hx, hy);
  g.lineCap = 'round'; g.strokeStyle = OUT; g.lineWidth = .045 + 2 * lw; g.stroke(); g.strokeStyle = '#6f9a48'; g.lineWidth = .045; g.stroke();
  g.strokeStyle = 'rgba(200,230,160,.5)'; g.lineWidth = .012; g.beginPath(); g.moveTo(-.01, 0); g.quadraticCurveTo(hx * .2 - .01, hy * .55, hx - .01, hy + .02); g.stroke();
  g.translate(hx, hy); g.rotate(lean * .5);
  tulipHead(g, hh, { ...o, lw });
  g.restore();
}

// ---------------------------------------------------------------- 3D macro flower
let RAMP = null;
function toonRamp() {
  if (!RAMP) { RAMP = new THREE.DataTexture(new Uint8Array([120, 185, 255]), 3, 1, THREE.RedFormat); RAMP.minFilter = RAMP.magFilter = THREE.NearestFilter; RAMP.generateMipmaps = false; RAMP.needsUpdate = true; }
  return RAMP;
}
// a grid (u across, v along); positions are written by shapePetal / shapeLeaf every frame
function gridGeo(nu, nv) {
  const n = (nu + 1) * (nv + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * (nu + 1) + i; uv[k * 2] = i / nu; uv[k * 2 + 1] = j / nv; }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setIndex(idx);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.userData = { nu, nv }; return geo;
}
// petal shape in its pivot frame: x tangential, y up, z radial out. open = base tilt, bulge = egg curve, flat 0..1 = cross curvature
function shapePetal(geo, { L, W, open, bulge, r0, flat, radial = 1 }) {
  const { nu, nv } = geo.userData, P = geo.attributes.position;
  let y = 0, z = r0; const C = [];
  for (let j = 0; j <= nv; j++) {
    const v = j / nv, phi = open + bulge * (.55 - v) * 2; C.push([z, y, phi]);
    const vm = (j + .5) / nv, pm = open + bulge * (.55 - vm) * 2; z += Math.sin(pm) * L / nv; y += Math.cos(pm) * L / nv;
  }
  for (let j = 0; j <= nv; j++) {
    const v = j / nv, [zc, yc, phi] = C[j], hw = petalW(v) * W;
    let rho = Math.max(.07, zc * radial) * (1 + flat * 1.5) + flat * .12; rho = Math.max(rho, hw / 2.3);
    for (let i = 0; i <= nu; i++) {
      const s = (i / nu * 2 - 1) * hw, a = s / rho, x = rho * Math.sin(a), d = rho * (1 - Math.cos(a));
      P.setXYZ(j * (nu + 1) + i, x, yc - 0 + d * Math.sin(phi), zc * radial - d * Math.cos(phi));
    }
  }
  P.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
}
// leaf: long, V-folded along the midrib, arching outward
function shapeLeaf(geo, { L, W, lean, arch, fold }) {
  const { nu, nv } = geo.userData, P = geo.attributes.position;
  let y = 0, z = 0;
  for (let j = 0; j <= nv; j++) {
    const v = j / nv, phi = lean + arch * v * v, hw = leafW(v) * W;
    for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, x = u * hw * Math.cos(fold), d = Math.abs(u) * hw * Math.sin(fold); P.setXYZ(j * (nu + 1) + i, x, y + d * Math.sin(phi), z - d * Math.cos(phi)); }
    z += Math.sin(phi + arch * (1 / nv)) * L / nv; y += Math.cos(phi + arch * (1 / nv)) * L / nv;
  }
  P.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
}
// painted petal texture in (u, v) space: cream body, flames, sun glow at the tip, ink edges of constant world width
function petalTexture({ seed, W, L, line = .013, TW = 512, TH = 1024 }) {
  return paintTex(TW, TH, (g, w, h) => {
    const M = (u, v) => [(u + 1) / 2 * w, (1 - v) * h];
    const bg = g.createLinearGradient(0, h, 0, 0);
    bg.addColorStop(0, '#dcdca6'); bg.addColorStop(.1, '#f2ead0'); bg.addColorStop(.3, '#fbf2df'); bg.addColorStop(1, '#fff8ea');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    paintFlames(g, M, { seed, flame: 1, feather: 1 });
    // sun through the thin tip
    const tg = g.createRadialGradient(w / 2, h * .05, 0, w / 2, h * .05, h * .55); tg.addColorStop(0, 'rgba(255,236,200,.35)'); tg.addColorStop(1, 'rgba(255,236,200,0)');
    g.fillStyle = tg; g.fillRect(0, 0, w, h);
    // ink edges: u bands whose width keeps a constant world thickness, and the tip
    g.fillStyle = OUT;
    for (const s of [-1, 1]) {
      g.beginPath(); const n = 64;
      for (let j = 0; j <= n; j++) { const v = j / n; g.lineTo(...M(s * 1.01, v)); }
      for (let j = n; j >= 0; j--) { const v = j / n, du = Math.min(.3, line / (petalW(v) * W)); g.lineTo(...M(s * (1 - du), v)); }
      g.closePath(); g.fill();
    }
    g.fillRect(0, 0, w, line * .45 / L * h);
  });
}
function leafTexture({ W, L, line = .016 }) {
  return paintTex(256, 1024, (g, w, h) => {
    const M = (u, v) => [(u + 1) / 2 * w, (1 - v) * h];
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#86ad62'); gr.addColorStop(.5, '#6a9650'); gr.addColorStop(1, '#4c7640');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const R = rng(5); g.strokeStyle = 'rgba(30,60,25,.18)'; g.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const u = (R() - .5) * 1.8; g.beginPath(); g.moveTo(...M(u * .3, 0)); g.lineTo(...M(u, 1)); g.stroke(); }
    g.fillStyle = 'rgba(215,235,180,.55)'; g.fillRect(w / 2 - 3, 0, 6, h);
    g.fillStyle = OUT;
    for (const s of [-1, 1]) { g.beginPath(); const n = 64; for (let j = 0; j <= n; j++) g.lineTo(...M(s * 1.01, j / n)); for (let j = n; j >= 0; j--) { const v = j / n; g.lineTo(...M(s * (1 - Math.min(1, line / (leafW(v) * W))), v)); } g.closePath(); g.fill(); }
    g.fillRect(0, 0, w, line / L * h);
  });
}
// warm light through the petal: strongest where we look at the petal against the sun (the shader adds it on top of the toon light)
function petalMat(tex, U) {
  const m = new THREE.MeshToonMaterial({ map: tex.tex, gradientMap: toonRamp(), side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    sh.uniforms.uSunV = U.sunV; sh.uniforms.uTrans = U.trans; sh.uniforms.uTint = U.tint;
    sh.fragmentShader = 'uniform vec3 uSunV; uniform vec3 uTrans; uniform vec3 uTint;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
      `{ vec3 vd = normalize(vViewPosition); float back = max(dot(-vd, uSunV), 0.0); float fres = 1.0 - abs(dot(normal, vd));
         outgoingLight *= uTint;
         outgoingLight += diffuseColor.rgb * uTrans * (0.25 + 0.75 * back * back) * (0.45 + 1.4 * fres * fres); }
       #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'alevPetal';
  return m;
}
export function toonMat(color, o = {}) { return new THREE.MeshToonMaterial({ color, gradientMap: toonRamp(), ...o }); }
function hullOf(geo, k = .016) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { k: { value: k } },
    vertexShader: 'uniform float k; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * k, 1.0); }',
    fragmentShader: `void main(){ gl_FragColor = vec4(${new THREE.Color(OUT).toArray().map(v => v.toFixed(3)).join(',')}, 1.0); }` });
  return new THREE.Mesh(geo, m);
}

// the 3D flower. Head base at y = 0 of the returned root (stem goes down to y = -stemLen). Units: petal length 1.
export function buildFlamedTulip(parent, { seed = 7, stemLen = 3.2 } = {}) {
  const root = new THREE.Group(); parent.add(root);
  const head = new THREE.Group(); root.add(head);
  const U = { sunV: { value: new THREE.Vector3(0, 0, -1) }, trans: { value: new THREE.Color(.18, .15, .11) }, tint: { value: new THREE.Color(1, 1, 1) } };
  const petals = [];
  for (let i = 0; i < 6; i++) {
    const inner = i % 2 === 1, az = i * Math.PI / 3;
    const W = inner ? .31 : .35, L = inner ? .94 : 1;
    const tex = petalTexture({ seed: seed + i * 13, W, L });
    const geo = gridGeo(12, 24), mesh = new THREE.Mesh(geo, petalMat(tex, U));
    const piv = new THREE.Group(); piv.rotation.y = az; piv.add(mesh); head.add(piv);
    petals.push({ geo, inner, W, L, i });
  }
  // receptacle, stamens, pistil
  const green = toonMat('#86ad52'), anther = toonMat('#2e2030'), fil = toonMat('#e8e4c0'), stig = toonMat('#f0e8a8');
  const rec = new THREE.Mesh(new THREE.SphereGeometry(.11, 16, 10), green); rec.scale.set(1, .75, 1); rec.position.y = .0; head.add(rec);
  const recH = hullOf(rec.geometry, .014); recH.scale.copy(rec.scale); head.add(recH);
  const stam = new THREE.Group(); head.add(stam);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + Math.PI / 6, f = new THREE.Mesh(new THREE.CylinderGeometry(.012, .016, .36, 6), fil);
    f.position.set(Math.sin(a) * .06, .2, Math.cos(a) * .06); f.rotation.set(Math.cos(a) * .12, 0, -Math.sin(a) * .12); stam.add(f);
    const an = new THREE.Mesh(new THREE.CapsuleGeometry(.024, .08, 4, 8), anther); an.position.set(Math.sin(a) * .085, .41, Math.cos(a) * .085); stam.add(an);
  }
  const pis = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .3, 8), toonMat('#b8cc80')); pis.position.y = .17; stam.add(pis);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, s = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), stig); s.position.set(Math.sin(a) * .03, .34, Math.cos(a) * .03); stam.add(s); }
  // stem: a gentle curve down; outline hull
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(.12, -stemLen, .05), new THREE.Vector3(.06, -stemLen * .55, .02), new THREE.Vector3(-.01, -.5, 0), new THREE.Vector3(0, -.02, 0)]);
  const sg = new THREE.TubeGeometry(curve, 40, .052, 10, false), stem = new THREE.Mesh(sg, toonMat('#6f9a48')); root.add(stem);
  root.add(hullOf(sg, .016));
  // two leaves from low on the stem
  const leaves = [];
  for (const [az, lean, arch, L, y0] of [[1.15, .22, .55, 2.4, -stemLen + .2], [-2.0, .3, .7, 2.2, -stemLen + .35]]) {
    const W = .3, tex = leafTexture({ W, L }), geo = gridGeo(6, 28);
    shapeLeaf(geo, { L, W, lean, arch, fold: .5 });
    const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: tex.tex, gradientMap: toonRamp(), side: THREE.DoubleSide }));
    const piv = new THREE.Group(); piv.rotation.y = az; piv.position.set(.1, y0, .04); piv.add(m); root.add(piv); leaves.push(piv);
  }
  const api = {
    root, head, U, stam,
    // k: 0 bud .. 1 open cup; t: seconds (tiny life)
    set(k, t = 0) {
      const ko = sm(k), ki = sm(clamp01((k - .12) / .88));
      for (const p of petals) {
        const kk = p.inner ? ki : ko;
        shapePetal(p.geo, { L: p.L, W: p.W, r0: p.inner ? .03 : .05, radial: p.inner ? .84 : 1,
          open: lerp(p.inner ? -.02 : .03, p.inner ? .42 : .62, kk) + .015 * Math.sin(t * 2.1 + p.i), bulge: lerp(1.0, p.inner ? .55 : .48, kk), flat: lerp(0, .9, kk) });
      }
      stam.scale.setScalar(lerp(.7, 1, ko)); stam.position.y = lerp(-.05, 0, ko);
    },
  };
  api.set(0, 0);
  return api;
}
