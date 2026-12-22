// _sokak_set.js : shared pieces for o05_kapi and a01_sokak (chapter 1, Haarlem, winter 1636).
//   skyDome(parent, o)        a sky that follows the camera: elevation gradient, a warm glow toward the sun, optional stars
//   skyCloud(parent, ...)     a thin painted cloud streak on the sky (infinitely far: put it in the dome group)
//   makeSnow(parent, o)       deterministic falling snow (THREE.Points), .update(t, gust)
//   paperMats() / paperMesh() the flying contracts (contractPaint front, plain back, bent a little)
//   walkerCard(parent, spec)  a kukla with an optional cloak hanging behind the egg, front or back view (pose.back)
//   painters: signPaint, interiorPaint, skylinePaint, puffPaint, millSails
// No church towers, spires or crosses anywhere in the skylines (faith-neutral): gables, chimneys, windmills, trees.
import * as THREE from 'three';
import { card, paintTex, rng, mix, lerp, clamp01 } from '/engine/src/layer.js';
import { drawKukla, OUT } from '/engine/src/kukla.js';
import { drawBack } from './_meyhane_sirt.js';
import { contractPaint } from './_meyhane_set.js';

const shade = (c, k) => { const n = parseInt(c.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
function ink(g, w) { g.lineWidth = w; g.strokeStyle = OUT; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
function fillInk(g, fill, w) { g.fillStyle = fill; g.fill(); ink(g, w); }
function lg(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, c]) => gr.addColorStop(k, c)); return gr; }

// ---------------------------------------------------------------- sky
// o: { zen, mid, low, hor, gnd, sun: [x, y, z], sunCol, sunK, horK, bands: [low, mid, zen] (elevation of each colour) }
export function skyDome(parent, o) {
  const grp = new THREE.Group(); parent.add(grp);
  const U = {
    zen: { value: new THREE.Color(o.zen) }, mid: { value: new THREE.Color(o.mid) }, low: { value: new THREE.Color(o.low) },
    hor: { value: new THREE.Color(o.hor) }, gnd: { value: new THREE.Color(o.gnd ?? o.low) },
    sunDir: { value: new THREE.Vector3(...o.sun).normalize() }, sunCol: { value: new THREE.Color(o.sunCol ?? '#ffd8a0') },
    sunK: { value: o.sunK ?? 1 }, horK: { value: o.horK ?? .4 }, bands: { value: new THREE.Vector3(...(o.bands ?? [.1, .32, .75])) },
    lobes: { value: new THREE.Vector3(...(o.lobes ?? [5, 36, 300])) }, lobeW: { value: new THREE.Vector3(...(o.lobeW ?? [.22, .4, .45])) },
  };
  const mat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 zen, mid, low, hor, gnd, sunCol, sunDir, bands, lobes, lobeW; uniform float sunK, horK;
      varying vec3 vD;
      void main(){
        vec3 d = normalize(vD); float e = d.y;
        vec3 c = mix(hor, low, smoothstep(0.0, bands.x, e));
        c = mix(c, mid, smoothstep(bands.x * 0.7, bands.y, e));
        c = mix(c, zen, smoothstep(bands.y, bands.z, e));
        vec2 hz = normalize(d.xz + vec2(1e-5)); vec2 sz = normalize(sunDir.xz + vec2(1e-5));
        float az = max(dot(hz, sz), 0.0);
        c += hor * horK * pow(az, 3.0) * (1.0 - smoothstep(0.0, bands.y, e));
        float s = max(dot(d, sunDir), 0.0);
        c += sunCol * sunK * (pow(s, lobes.x) * lobeW.x + pow(s, lobes.y) * lobeW.y + pow(s, lobes.z) * lobeW.z);
        c = mix(c, gnd, smoothstep(0.0, -0.1, e));
        gl_FragColor = vec4(c, 1.0);
      }` });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 32), mat); dome.renderOrder = -20; dome.frustumCulled = false; grp.add(dome);
  grp.userData.U = U;
  return grp;
}
// a few faint stars high in the sky (dusk): Points on the dome, opacity set by the caller
export function skyStars(grp, { n = 150, seed = 21, minEl = .32 } = {}) {
  const R = rng(seed), pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const az = R() * Math.PI * 2, el = minEl + (1 - minEl) * Math.pow(R(), .7) * 1.2; const ce = Math.cos(Math.min(el, 1.5)); pos.set([Math.cos(az) * ce * 380, Math.sin(Math.min(el, 1.5)) * 380, Math.sin(az) * ce * 380], i * 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ size: 2.4, sizeAttenuation: false, map: dotTex(), transparent: true, depthWrite: false, color: new THREE.Color('#fff4e0'), opacity: .6 });
  const p = new THREE.Points(geo, mat); p.renderOrder = -19; p.frustumCulled = false; grp.add(p); return p;
}
// a thin cloud streak on the sky: az / el in radians (az 0 = -z, positive to the right), w / h angular size (radians)
export function skyCloud(grp, { az = 0, el = .1, w = .5, h = .06, seed = 1, top = '#8a6a9a', bot = '#ffb48a', a = .8, rollTilt = 0 } = {}) {
  const D = 360, W = 2 * D * Math.tan(w / 2), H = 2 * D * Math.tan(h / 2);
  const m = card(grp, W, H, (g, cw, ch) => cloudPaint(g, cw, ch, { seed, top, bot, a }), { px: 1400 / W, noDepth: true, order: -18 });
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  m.position.copy(dir.multiplyScalar(D)); m.lookAt(0, 0, 0); m.rotateZ(rollTilt);
  return m;
}
export function cloudPaint(g, w, h, { seed = 1, top = '#8a6a9a', bot = '#ffb48a', a = .8, puffs = 26 } = {}) {
  const R = rng(seed);
  for (let i = 0; i < puffs; i++) {
    const k = i / (puffs - 1), x = w * (.08 + .84 * k + (R() - .5) * .06), y = h * (.5 + (R() - .5) * .3), rx = w * (.05 + R() * .08), ry = h * (.16 + R() * .2);
    const env = Math.sin(Math.PI * (.08 + .84 * k));
    const gr = g.createRadialGradient(x, y - ry * .2, 0, x, y, rx);
    gr.addColorStop(0, hexA(mix(top, bot, .35), a * env)); gr.addColorStop(.6, hexA(top, a * .5 * env)); gr.addColorStop(1, hexA(top, 0));
    g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rx, 0, 7); g.fill(); g.restore();
  }
  // lit underside: a thin warm line along the bottom
  g.save(); g.globalCompositeOperation = 'source-atop';
  g.fillStyle = lg(g, 0, h * .35, 0, h * .85, [[0, hexA(bot, 0)], [1, hexA(bot, .85)]]); g.fillRect(0, 0, w, h); g.restore();
}
const hexA = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a)).toFixed(3)})`; };

let DOT = null;
export function dotTex() {
  if (DOT) return DOT;
  DOT = paintTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }).tex;
  return DOT;
}

// ---------------------------------------------------------------- snow
// box: [x0, x1, y0, y1, z0, z1]. update(t, gust) where gust(x, y, z, t, out) adds a displacement to out = [dx, dy, dz].
export function makeSnow(parent, { n = 1500, box = [-10, 10, 0, 12, -2, 12], seed = 7, size = .06, col = '#eef2ff', opacity = .85, fall = [.45, .95], drift = .35 } = {}) {
  const R = rng(seed), B = new Float32Array(n * 7);
  for (let i = 0; i < n; i++) B.set([R(), R(), R(), lerp(fall[0], fall[1], R()), R() * 6.283, .4 + R() * .9, .6 + R() * .8], i * 7);
  const geo = new THREE.BufferGeometry(); const P = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const mat = new THREE.PointsMaterial({ size, map: dotTex(), transparent: true, depthWrite: false, color: new THREE.Color(col), opacity, sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 60; parent.add(pts);
  const [x0, x1, y0, y1, z0, z1] = box, W = x1 - x0, H = y1 - y0, D = z1 - z0, o = [0, 0, 0];
  const wrap = (v, a, L) => a + (((v - a) % L) + L) % L;
  return { pts, mat, update(t, gust) {
    for (let i = 0; i < n; i++) {
      const b = i * 7, sp = B[b + 3], ph = B[b + 4], am = B[b + 5] * drift, fr = B[b + 6];
      let x = x0 + B[b] * W + Math.sin(t * fr + ph) * am + t * .12, y = y0 + B[b + 1] * H - t * sp, z = z0 + B[b + 2] * D + Math.cos(t * fr * .8 + ph) * am * .6;
      x = wrap(x, x0, W); y = wrap(y, y0, H); z = wrap(z, z0, D);
      if (gust) { o[0] = o[1] = o[2] = 0; gust(x, y, z, t, o, i); x += o[0]; y += o[1]; z += o[2]; }
      P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
    }
    geo.attributes.position.needsUpdate = true;
  } };
}

// ---------------------------------------------------------------- the flying contracts
// front: the film's contract (cream paper, handwriting lines, red seal); back: plain paper with the ink showing through
export function paperMats() {
  const PW = .42, PH = .54, ppu = 800;
  const front = paintTex(PW * ppu, PH * ppu, (g, w, h) => { g.save(); g.translate(w / 2, h / 2); const s = w / 1.36; g.scale(s, s); contractPaint(g, 0, 0, { w: 1.25, h: 1.6 }); g.restore(); });
  const back = paintTex(PW * ppu, PH * ppu, (g, w, h) => {
    g.save(); g.translate(w / 2, h / 2); const s = w / 1.36; g.scale(-s, s);
    contractPaint(g, 0, 0, { w: 1.25, h: 1.6 });
    g.fillStyle = 'rgba(226,212,178,.82)'; g.beginPath(); g.rect(-.6, -.78, 1.2, 1.56); g.fill();   // the writing only shows through
    g.restore();
  });
  const mk = (P, side) => new THREE.MeshBasicMaterial({ map: P.tex, alphaTest: .5, side, transparent: false });
  return { front: mk(front, THREE.FrontSide), back: mk(back, THREE.BackSide), PW, PH };
}
// a sheet: PlaneGeometry bent along x (bend > 0 = a soft U), front + back meshes in a group
const GEOS = {};
export function paperMesh(parent, M, bend = .05) {
  const key = bend.toFixed(3);
  if (!GEOS[key]) {
    const g = new THREE.PlaneGeometry(M.PW, M.PH, 8, 3), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (M.PW / 2), v = p.getY(i) / (M.PH / 2); p.setZ(i, bend * (u * u - .4) * M.PW + bend * .3 * v * v * M.PH * .3); }
    g.computeVertexNormals(); GEOS[key] = g;
  }
  const grp = new THREE.Group();
  const f = new THREE.Mesh(GEOS[key], M.front.clone()), b = new THREE.Mesh(GEOS[key], M.back.clone());
  f.renderOrder = b.renderOrder = 55; grp.add(f, b); grp.userData.mats = [f.material, b.material]; parent.add(grp);
  return grp;
}

// ---------------------------------------------------------------- walkers in cloaks
// the cloak hangs from the shoulders behind the egg, wider than the body; it sways with the walk phase
function drawCloak(g, P, x, y, R, col, back) {
  g.save(); g.translate(x, y); g.scale(R, R); g.rotate(P.lean ?? 0); g.translate(0, P.bob ?? 0);
  const w = P.walk, sw = w != null ? Math.sin(w) * .12 : 0, fl = w != null ? Math.sin(w * 2 + .7) * .05 : 0;
  const top = -3.42, hem = -.82;
  const path = () => {
    g.beginPath(); g.moveTo(-.6, top);
    g.bezierCurveTo(-1.08, top + .25, -1.32 + sw * .3, -1.9, -1.46 + sw, hem + fl);
    g.quadraticCurveTo(-.75 + sw * .6, hem - .14, sw * .4, hem + .02 - fl);
    g.quadraticCurveTo(.75 + sw * .6, hem - .14, 1.46 + sw, hem - fl);
    g.bezierCurveTo(1.32 + sw * .3, -1.9, 1.08, top + .25, .6, top); g.closePath();
  };
  path(); fillInk(g, lg(g, -1.3, top, 1.3, hem, [[0, shade(col, 1.25)], [.55, col], [1, shade(col, .7)]]), .075);
  g.save(); path(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = .05;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .95, -2.6); g.quadraticCurveTo(s * 1.15 + sw * .4, -1.7, s * 1.2 + sw, hem + .1); g.stroke(); }
  g.restore();
  if (back) { g.beginPath(); g.moveTo(-.9, -3.3); g.quadraticCurveTo(0, -3.0, .9, -3.3); g.lineWidth = .06; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke(); }
  g.restore();
}
// the cloak over the back (drawn AFTER drawBack, below the head)
function drawCloakOver(g, P, x, y, R, col) {
  g.save(); g.translate(x, y); g.scale(R, R); g.rotate(P.lean ?? 0); g.translate(0, P.bob ?? 0);
  const w = P.walk, sw = w != null ? Math.sin(w) * .1 : 0;
  g.beginPath(); g.moveTo(-.78, -3.12); g.bezierCurveTo(-1.2, -2.6, -1.32 + sw * .3, -1.7, -1.4 + sw, -.86);
  g.quadraticCurveTo(0, -.7, 1.4 + sw, -.86); g.bezierCurveTo(1.32 + sw * .3, -1.7, 1.2, -2.6, .78, -3.12); g.quadraticCurveTo(0, -3.32, -.78, -3.12); g.closePath();
  fillInk(g, lg(g, -1.3, -3.2, 1.3, -.8, [[0, shade(col, 1.2)], [.55, col], [1, shade(col, .72)]]), .075);
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .05;
  for (const s of [-.45, .45]) { g.beginPath(); g.moveTo(s * .8, -2.9); g.quadraticCurveTo(s * 1.1, -1.8, s * 1.4 + sw * .5, -.95); g.stroke(); }
  g.restore();
}
// a kukla card (same placement as engine kuklaCard: pos = feet) with an optional cloak. pose.back = seen from behind.
export function walkerCard(parent, spec, { h = 1.75, px = 300, order = 22, cloak = null, pos = [0, 0, 0], wide = 1.1 } = {}) {
  const w = h * wide, R = h * px / 7.2;
  let last = '';
  const paint = (g, W, H, pose = {}) => {
    const x = W / 2, y = H - R * .35;
    if (pose.back) { drawBack(g, spec, pose, x, y, R); if (cloak) drawCloakOver(g, pose, x, y, R, cloak); if (pose.backHead) pose.backHead(g, x, y, R); }
    else { if (cloak) drawCloak(g, pose, x, y, R, cloak, false); drawKukla(g, spec, pose, x, y, R); }
  };
  const m = card(parent, w, h, paint, { px, order, alphaTest: .5 });
  const lift = h / 2 - .35 * h / 7.2;
  m.position.set(pos[0], pos[1] + lift, pos[2]);
  m.userData.lift = lift;
  m.setPose = (pose) => {
    const key = JSON.stringify(pose, (k, v) => typeof v === 'function' ? (v.key || 'f') : typeof v === 'number' ? Math.round(v * 200) / 200 : v);
    if (key === last) return; last = key; m.userData.paint.redraw(pose);
  };
  m.setFeet = (x, y, z) => m.position.set(x, y + lift, z);
  return m;
}
// the back view draws the hat brim + crown again over the cloak collar (drawBack paints the head first)
export function hatBack(spec) {
  const T = spec.hat; if (!T) return null;
  const f = (g, x, y, R) => {
    g.save(); g.translate(x, y); g.scale(R, R); const hy = -4.05;
    if (T.style === 'wide') { g.beginPath(); g.ellipse(0, hy - .8, 1.7, .36, -.06, 0, 7); fillInk(g, T.col, .075); g.beginPath(); g.moveTo(-.72, hy - .86); g.quadraticCurveTo(-.7, hy - 1.75, 0, hy - 1.72); g.quadraticCurveTo(.7, hy - 1.75, .72, hy - .86); g.closePath(); fillInk(g, shade(T.col, 1.1), .075); }
    else if (T.style === 'capotain') { g.beginPath(); g.moveTo(-.62, hy - .78); g.lineTo(-.48, hy - 2.0); g.quadraticCurveTo(0, hy - 2.12, .48, hy - 2.0); g.lineTo(.62, hy - .78); g.closePath(); fillInk(g, T.col, .075); g.beginPath(); g.ellipse(0, hy - .78, 1.42, .3, 0, 0, 7); fillInk(g, T.col, .075); }
    g.restore();
  };
  f.key = 'hb'; return f;
}

// ---------------------------------------------------------------- painters
// tavern sign: oxblood board, cream border, a golden flamed tulip beside a pewter tankard (a picture sign, no text)
export function signPaint(g, w, h) {
  const m = w * .05;
  g.beginPath(); g.roundRect(m, m, w - 2 * m, h - 2 * m, w * .05); fillInk(g, lg(g, 0, 0, 0, h, [[0, '#7a2a22'], [1, '#4a1612']]), w * .025);
  g.beginPath(); g.roundRect(m * 2.2, m * 2.2, w - 4.4 * m, h - 4.4 * m, w * .035); g.lineWidth = w * .018; g.strokeStyle = '#e8d6a8'; g.stroke();
  // tulip
  const tx = w * .36, ty = h * .5, s = h * .3;
  g.strokeStyle = '#3a6a32'; g.lineWidth = s * .12; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx, ty + s * 1.05); g.quadraticCurveTo(tx - s * .05, ty + s * .4, tx, ty); g.stroke();
  g.fillStyle = '#4e7a3a'; g.beginPath(); g.moveTo(tx, ty + s * .95); g.quadraticCurveTo(tx - s * .7, ty + s * .5, tx - s * .55, ty + s * .1); g.quadraticCurveTo(tx - s * .2, ty + s * .55, tx, ty + s * .95); g.fill(); g.lineWidth = s * .05; g.strokeStyle = OUT; g.stroke();
  g.beginPath(); g.moveTo(tx - s * .5, ty - s * .05); g.quadraticCurveTo(tx - s * .6, ty - s * .75, tx - s * .25, ty - s * .72); g.lineTo(tx, ty - s * .35); g.lineTo(tx + s * .25, ty - s * .72); g.quadraticCurveTo(tx + s * .6, ty - s * .75, tx + s * .5, ty - s * .05); g.quadraticCurveTo(tx, ty + s * .3, tx - s * .5, ty - s * .05); g.closePath();
  fillInk(g, lg(g, 0, ty - s * .8, 0, ty + s * .2, [[0, '#ffe6a0'], [1, '#d8a040']]), s * .06);
  g.strokeStyle = '#c0302a'; g.lineWidth = s * .07; for (const dx of [-.22, 0, .22]) { g.beginPath(); g.moveTo(tx + s * dx * .6, ty + s * .05); g.quadraticCurveTo(tx + s * dx, ty - s * .3, tx + s * dx * 1.2, ty - s * .6); g.stroke(); }
  // tankard
  const kx = w * .67, ky = h * .56, k = h * .28;
  g.beginPath(); g.moveTo(kx + k * .3, ky - k * .55); g.bezierCurveTo(kx + k * .78, ky - k * .5, kx + k * .78, ky + k * .1, kx + k * .32, ky + k * .2); g.lineWidth = k * .16; g.strokeStyle = OUT; g.stroke(); g.lineWidth = k * .08; g.strokeStyle = '#a8b0b4'; g.stroke();
  g.beginPath(); g.moveTo(kx - k * .38, ky - k * .62); g.lineTo(kx + k * .38, ky - k * .62); g.lineTo(kx + k * .42, ky + k * .45); g.quadraticCurveTo(kx, ky + k * .52, kx - k * .42, ky + k * .45); g.closePath();
  fillInk(g, lg(g, kx - k * .4, 0, kx + k * .4, 0, [[0, '#d8dcde'], [.5, '#9aa0a4'], [1, '#5a6064']]), k * .07);
  g.beginPath(); g.ellipse(kx, ky - k * .66, k * .4, k * .1, 0, 0, 7); fillInk(g, '#f2ead6', k * .05);
  // two iron rings at the top
  g.lineWidth = w * .015; g.strokeStyle = '#141014'; for (const x of [w * .22, w * .78]) { g.beginPath(); g.arc(x, m * .9, w * .025, 0, 7); g.stroke(); }
}
// the warm room seen through the open tavern door: lit plaster, timber, a table with a candle, bidders' silhouettes, papers
export function interiorPaint(g, w, h) {
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#6a3818'], [.45, '#b8682c'], [1, '#4a2410']]); g.fillRect(0, 0, w, h);
  const gr = g.createRadialGradient(w * .5, h * .5, 0, w * .5, h * .5, w * .55); gr.addColorStop(0, 'rgba(255,214,140,.85)'); gr.addColorStop(.5, 'rgba(255,170,80,.35)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(40,18,6,.85)'; for (const x of [.12, .88]) g.fillRect(w * x - w * .03, 0, w * .06, h);
  g.fillRect(0, h * .1, w, h * .035);
  // silhouettes of drinkers at the table (heads + hats), the table edge, a candle
  g.fillStyle = 'rgba(52,24,10,.92)';
  const head = (x, y, r, hat) => { g.beginPath(); g.arc(w * x, h * y, w * r, 0, 7); g.fill(); g.beginPath(); g.ellipse(w * x, h * y + w * r * 2.1, w * r * 1.05, w * r * 1.5, 0, 0, 7); g.fill(); if (hat) { g.beginPath(); g.ellipse(w * x, h * y - w * r * .75, w * r * 1.65, w * r * .35, 0, 0, 7); g.fill(); g.fillRect(w * x - w * r * .7, h * y - w * r * 1.7, w * r * 1.4, w * r); } };
  head(.27, .44, .085, true); head(.7, .42, .09, true); head(.5, .5, .075, false);
  g.fillStyle = lg(g, 0, h * .62, 0, h * .7, [[0, '#8a5228'], [1, '#3a1c0c']]); g.fillRect(0, h * .62, w, h * .07);
  g.fillStyle = 'rgba(30,14,5,.9)'; g.fillRect(0, h * .69, w, h * .31);
  g.fillStyle = '#f2e6c6'; g.save(); g.translate(w * .4, h * .63); g.rotate(-.12); g.fillRect(-w * .08, -h * .012, w * .16, h * .024); g.restore();
  g.fillStyle = '#f4ecd8'; g.fillRect(w * .56, h * .53, w * .03, h * .09);
  const fg = g.createRadialGradient(w * .575, h * .51, 0, w * .575, h * .51, w * .12); fg.addColorStop(0, 'rgba(255,250,220,1)'); fg.addColorStop(.3, 'rgba(255,210,120,.6)'); fg.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = fg; g.fillRect(0, 0, w, h);
}
// a distant skyline band (silhouettes of gables + chimneys), optional warm windows, a pale snow edge along the roofs,
// windmill bodies at given x fractions (their sails are separate rotating cards)
export function skylinePaint(g, w, h, { seed = 4, col = '#2a2240', edge = 'rgba(200,190,230,.35)', lit = .25, mills = [], millH = .5, base = 1, minH = .35, maxH = .7, haze = null } = {}) {
  const R = rng(seed); g.fillStyle = col;
  const tops = [];
  let x = -w * .01;
  while (x < w) {
    const bw = w * (.018 + R() * .022), bh = h * (minH + R() * (maxH - minH)), kind = R();
    g.beginPath(); g.moveTo(x, h * base); g.lineTo(x, h - bh);
    if (kind < .45) { const st = 3; for (let s = 0; s < st; s++) { const y0 = h - bh - s * bw * .2; g.lineTo(x + bw * s / 6, y0); g.lineTo(x + bw * s / 6, y0 - bw * .2); } g.lineTo(x + bw / 2 - bw * .06, h - bh - bw * .6); g.lineTo(x + bw / 2 + bw * .06, h - bh - bw * .6); for (let s = st - 1; s >= 0; s--) { const y0 = h - bh - s * bw * .2; g.lineTo(x + bw - bw * s / 6, y0 - bw * .2); g.lineTo(x + bw - bw * s / 6, y0); } }
    else if (kind < .75) { g.lineTo(x + bw * .5, h - bh - bw * .55); }
    else { g.lineTo(x + bw * .25, h - bh - bw * .2); g.lineTo(x + bw * .25, h - bh - bw * .55); g.lineTo(x + bw * .75, h - bh - bw * .55); g.lineTo(x + bw * .75, h - bh - bw * .2); }
    g.lineTo(x + bw, h - bh); g.lineTo(x + bw, h * base); g.closePath(); g.fill();
    if (R() < .5) g.fillRect(x + bw * (.2 + R() * .5), h - bh - bw * .55, bw * .1, bw * .5);       // chimney
    tops.push([x, bw, bh]);
    x += bw * (.97 + R() * .05);
  }
  // pale snow edge on the roof lines (a light stroke on the top contour)
  if (edge) { g.save(); g.globalCompositeOperation = 'source-atop'; g.strokeStyle = edge; g.lineWidth = Math.max(1.5, h * .012); for (const [x0, bw, bh] of tops) { g.beginPath(); g.moveTo(x0, h - bh + 1); g.lineTo(x0 + bw, h - bh + 1); g.stroke(); } g.restore(); }
  // windmill bodies (tapered tower, cap); their sails are separate cards
  for (const mx of mills) {
    const cx = w * mx, mb = h * base, mh = h * (millH ?? .5), bw = w * .022;
    g.fillStyle = col; g.beginPath(); g.moveTo(cx - bw, mb); g.lineTo(cx - bw * .55, mb - mh); g.lineTo(cx + bw * .55, mb - mh); g.lineTo(cx + bw, mb); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(cx - bw * .8, mb - mh); g.lineTo(cx - bw * .6, mb - mh - bw * .5); g.lineTo(cx + bw * .7, mb - mh - bw * .45); g.lineTo(cx + bw * .85, mb - mh); g.closePath(); g.fill();
    g.fillRect(cx - bw * 1.7, mb - mh * .4, bw * 3.4, Math.max(2, h * .012));   // the stage
  }
  // a few warm windows
  if (lit > 0) for (const [x0, bw, bh] of tops) { const n = Math.floor(R() * 3); for (let j = 0; j < n; j++) if (R() < lit * 2) { g.fillStyle = `rgba(255,${170 + Math.floor(R() * 40)},90,${.6 + R() * .35})`; g.fillRect(x0 + bw * (.2 + R() * .55), h - bh * (.25 + R() * .55), bw * .12, bw * .16); } }
  if (haze) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = lg(g, 0, 0, 0, h, haze); g.fillRect(0, 0, w, h); g.restore(); }
}
// windmill sails: four lattice sails around the hub (centre of the card)
export function millSails(g, w, h, col = '#2a2240') {
  const cx = w / 2, cy = h / 2, L = w * .48, sw = w * .1;
  g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < 4; i++) {
    g.save(); g.translate(cx, cy); g.rotate(i * Math.PI / 2 + Math.PI / 4);
    g.lineWidth = w * .035; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L); g.stroke();
    g.globalAlpha = .45; g.fillRect(w * .01, -L, sw, L * .8); g.globalAlpha = 1;
    g.lineWidth = w * .014; g.strokeRect(w * .01, -L, sw, L * .8);
    for (let k = 1; k < 7; k++) { g.beginPath(); g.moveTo(0, -L * .2 - k * L * .1); g.lineTo(w * .01 + sw, -L * .2 - k * L * .1); g.stroke(); }
    g.restore();
  }
  g.beginPath(); g.arc(cx, cy, w * .045, 0, 7); g.fill();
}
// a breath puff: a few soft white blobs (alpha comes from the card opacity)
export function puffPaint(g, w, h) {
  const R = rng(3);
  for (let i = 0; i < 9; i++) {
    const x = w * (.3 + R() * .4), y = h * (.3 + R() * .4), r = w * (.14 + R() * .14);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(252,253,255,.8)'); gr.addColorStop(.55, 'rgba(244,248,255,.38)'); gr.addColorStop(1, 'rgba(240,246,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
}
// chimney smoke: a soft vertical plume (alpha from the card opacity), wider at the top
export function smokePaint(g, w, h, { col = '150,140,175' } = {}) {
  const R = rng(11);
  for (let i = 0; i < 26; i++) {
    const k = i / 25, y = h * (1 - k * .92), x = w * (.5 + Math.sin(k * 5.5) * .12 * k + (R() - .5) * .06), r = w * (.08 + .3 * k);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${.3 * (1 - k * .7)})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
}
export { clamp01, lerp };
