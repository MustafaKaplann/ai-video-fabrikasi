// s04_kanal_evi (7.90-9.10) : night, a canal in 1637. A tall narrow brick canal house with a stepped gable and warm lit
// windows (the one dominant light, with a street lantern), darker neighbours, the canal in front with rippling reflections,
// mooring posts in the foreground. On the front door hangs a big kraft tag: SATILIK / 1 lale soğanı (the joke of the card
// before: "Fiyatı: bir ev."). The camera pushes across the water to the door. VO "Alıcı ile satıcı" (8.26-9.1).
// 2.5D: painted cards in depth (parallax + lens blur); reflections are mirrored copies of the cards under a rippling water card.
import * as THREE from 'three';
import { card, lerp, clamp01, smoother, ramp, rng, mix } from '/engine/src/layer.js';
import { PAL, FONTS, glowTex, hangTag, setCam } from '/engine/src/kit.js';
import { paintHouse, houseHeight, lanternPaint, treePaint, bollardPaint } from './_kanal_ev.js';

const WL = -1.2;                 // water level (the quay is y = 0)
const QE = 4.2;                  // far quay edge (z)
let S = null;

// the row: hero in the middle (door at x = -1.05), neighbours darker
const HERO = { W: 5.4, He: 10.2, Ht: 13.9, gable: 'step', steps: 4, topW: 1.2, brick: '#6e2a1e', trim: '#d9ccae', seed: 11,
  floors: [[.55, 3.9, 2, [0]], [3.9, 6.9, 3], [6.9, 9.6, 3]], winW: 1.05,
  lit: (f, i) => ({ '0,1': 1, '1,0': .9, '1,1': 1, '1,2': .7, '2,1': .85 })[f + ',' + i] || 0,
  gableWins: [[1.75, 10.6, .8, 1.1, .55], [3.65, 10.6, .8, 1.1, 0]], hoist: [2.7, 12.95],
  door: { x: 1.65, w: 1.2, h: 2.35 }, cellar: [3.9], lamp: [-1.2, 1.8], frame: '#ece2cc', vase: true };
const ROW = [
  { x: -14.6, z: -.35, s: { W: 5.0, He: 8.6, Ht: 12.2, gable: 'step', steps: 3, brick: '#3e2420', trim: '#9c947e', seed: 21, floors: [[.55, 3.4, 2], [3.4, 6.0, 2], [6.0, 8.3, 2]], lit: (f, i) => f === 1 && i === 0 ? .45 : 0, dark: .6 } },
  { x: -9.8, z: -.15, s: { W: 5.0, He: 9.4, Ht: 13.4, gable: 'neck', topW: 1.9, brick: '#4a2a22', trim: '#b2a88e', seed: 22, floors: [[.55, 3.6, 2], [3.6, 6.4, 2], [6.4, 9.1, 2]], lit: () => 0, door: { x: 1.3, w: 1.1, h: 2.2 }, dark: .5 } },
  { x: -5.0, z: -.05, s: { W: 4.6, He: 9.0, Ht: 13.2, gable: 'spout', topW: 1.5, brick: '#3f2a22', trim: '#b7ad94', seed: 23, floors: [[.55, 3.6, 2], [3.6, 6.4, 2], [6.4, 8.8, 2]], lit: (f, i) => f === 2 && i === 1 ? .5 : 0, door: { x: 1.2, w: 1.1, h: 2.2 }, dark: .42, shutter: '#2a3a30', shutter2: '#7a2a22' } },
  { x: 0, z: 0, s: HERO, hero: true },
  { x: 5.7, z: -.1, s: { W: 6.0, He: 7.6, Ht: 10.7, gable: 'step', steps: 3, topW: 1.6, brick: '#5a2a22', trim: '#c2b69a', seed: 24, floors: [[.55, 3.7, 3], [3.7, 7.3, 3]], lit: (f, i) => f === 0 && i === 2 ? .6 : 0, door: { x: 1.4, w: 1.15, h: 2.25 }, dark: .4 } },
  { x: 11.3, z: -.25, s: { W: 5.2, He: 9.8, Ht: 13.9, gable: 'spout', topW: 1.7, brick: '#40261e', trim: '#a89e86', seed: 25, floors: [[.55, 3.7, 2], [3.7, 6.7, 2], [6.7, 9.5, 2]], lit: () => 0, dark: .55 } },
  { x: 16.6, z: -.4, s: { W: 5.4, He: 8.8, Ht: 12.6, gable: 'step', steps: 4, brick: '#36221e', trim: '#8e8672', seed: 26, floors: [[.55, 3.5, 2], [3.5, 6.2, 2], [6.2, 8.6, 2]], lit: (f, i) => f === 1 && i === 1 ? .35 : 0, dark: .62 } },
];
const DOOR = [HERO.door.x - HERO.W / 2, .55 + 1.2];   // world x, y of the door's middle

// ---- a mirrored copy under the water line with a ripple (custom shader)
const RIPPLE_V = `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const RIPPLE_F = `precision highp float; varying vec2 vUv; varying vec3 vW;
uniform sampler2D map; uniform float t; uniform float amp; uniform vec3 tint; uniform float opacity;
void main(){
  float y = vW.y;
  vec2 uv = vUv;
  uv.x += amp * (sin(y * 7.0 + t * 3.3) * .65 + sin(y * 17.0 - t * 5.1) * .35);
  vec4 c = texture2D(map, uv);
  float band = .72 + .28 * sin(y * 26.0 + t * 2.4 + sin(vW.x * .7) * 2.0);
  gl_FragColor = vec4(c.rgb * tint * band, c.a * opacity);
}`;
function mirror(G, src, { tint = [.42, .48, .62], opacity = 1, add = false, ampM = .09, order = 2 } = {}) {
  const w = src.userData.w, h = src.userData.h;
  const mat = new THREE.ShaderMaterial({ vertexShader: RIPPLE_V, fragmentShader: RIPPLE_F, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { map: { value: src.material.map }, t: { value: 0 }, amp: { value: ampM / w }, tint: { value: new THREE.Vector3(...tint) }, opacity: { value: opacity } } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(src.position.x, 2 * WL - src.position.y, src.position.z); m.scale.y = -1; m.renderOrder = order;
  G.add(m); S.mirrors.push(m); return m;
}

function skyPaint(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#070912'); gr.addColorStop(.55, '#111a33'); gr.addColorStop(.8, '#1c2746'); gr.addColorStop(1, '#202a48');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const R = rng(5);
  for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h * .7, r = (R() < .1 ? 1.8 : 1) * w / 2400; g.fillStyle = `rgba(230,235,255,${.25 + R() * .5})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  // a hazy moon (cool) behind thin clouds, top right
  const mx = w * .66, my = h * .34, mr = w * .016;
  const mg = g.createRadialGradient(mx, my, 0, mx, my, mr * 9); mg.addColorStop(0, 'rgba(200,215,255,.35)'); mg.addColorStop(1, 'rgba(200,215,255,0)'); g.fillStyle = mg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e6e8f2'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
  for (let i = 0; i < 9; i++) { const cx = R() * w, cy = h * (.1 + R() * .35), cw = w * (.08 + R() * .15); g.fillStyle = `rgba(40,52,84,${.25 + R() * .2})`; g.beginPath(); g.ellipse(cx, cy, cw, cw * .09, 0, 0, 7); g.fill(); }
}
function skylinePaint(g, w, h) {   // distant roofs and a windmill, flat dark blue silhouettes
  const R = rng(8); g.fillStyle = '#0f1526';
  let x = 0; while (x < w) { const bw = w * (.025 + R() * .03), bh = h * (.35 + R() * .4); g.beginPath(); g.moveTo(x, h); g.lineTo(x, h - bh); g.lineTo(x + bw / 2, h - bh - bw * .7); g.lineTo(x + bw, h - bh); g.lineTo(x + bw, h); g.fill(); x += bw; }
  // windmill
  const mx = w * .64, my = h * .25; g.beginPath(); g.moveTo(mx - w * .012, h); g.lineTo(mx - w * .008, my); g.lineTo(mx + w * .008, my); g.lineTo(mx + w * .012, h); g.fill();
  g.strokeStyle = '#0f1526'; g.lineWidth = w * .004; for (let i = 0; i < 4; i++) { const a = .5 + i * Math.PI / 2; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a) * w * .045, my + Math.sin(a) * w * .045); g.stroke(); }
}
function quayPaint(g, w, h) {   // cobbles seen from above (z goes down the canvas), lantern and door light pools
  g.fillStyle = '#26221f'; g.fillRect(0, 0, w, h);
  const R = rng(14);
  for (let i = 0; i < 5200; i++) { const x = R() * w, y = R() * h, r = w / 400 * (.6 + R() * .5); g.fillStyle = `rgba(${R() < .5 ? '70,64,60' : '20,18,18'},${.35 + R() * .35})`; g.beginPath(); g.ellipse(x, y, r, r * .8, R() * 3, 0, 7); g.fill(); }
  const pool = (x, y, r, a) => { const gg = g.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, `rgba(255,170,80,${a})`); gg.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gg; g.fillRect(0, 0, w, h); };
  const X = m => (m + 20) / 40 * w, Z = m => m / QE * h;
  pool(X(-3.3), Z(1.1), w * .1, .42); pool(X(DOOR[0]), Z(.4), w * .06, .3); pool(X(1.2), Z(.3), w * .07, .22);
  g.fillStyle = '#4a443e'; g.fillRect(0, h * .94, w, h * .06);   // kerb stones
}
function wallPaint(g, w, h) {   // quay wall: stone blocks, dark, damp at the waterline
  g.fillStyle = '#2a2622'; g.fillRect(0, 0, w, h);
  const R = rng(3); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = h * .03;
  for (let r = 0; r < 3; r++) { const y = h * r / 3; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (r % 2) * w / 80; x < w; x += w / 40) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h / 3); g.stroke(); } }
  const dg = g.createLinearGradient(0, 0, 0, h); dg.addColorStop(0, 'rgba(255,160,80,.08)'); dg.addColorStop(.7, 'rgba(0,0,0,0)'); dg.addColorStop(1, 'rgba(10,20,14,.6)'); g.fillStyle = dg; g.fillRect(0, 0, w, h);
}
function waterPaint(g, w, h) {   // opaque dark water with faint ripple strokes (the card's opacity lets the reflections through)
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1222'); gr.addColorStop(1, '#070a14'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const R = rng(21); g.lineCap = 'round';
  for (let i = 0; i < 900; i++) { const y = R() * h, x = R() * w, L = w * (.01 + R() * .04); g.strokeStyle = `rgba(${R() < .3 ? '120,140,190' : '40,55,90'},${.25 + R() * .3})`; g.lineWidth = h / 900 * (1 + R() * 1.5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y); g.stroke(); }
}
function barrelsPaint(g, w, h) {
  const one = (x, y, s) => { g.fillStyle = '#3a2618'; g.strokeStyle = '#120c08'; g.lineWidth = s * .06; g.beginPath(); g.ellipse(x, y, s * .42, s * .5, 0, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = '#1a120c'; g.lineWidth = s * .05; for (const k of [-.25, .25]) { g.beginPath(); g.ellipse(x, y + k * s, s * .43, s * .07, 0, 0, Math.PI); g.stroke(); }
    g.fillStyle = 'rgba(255,170,90,.12)'; g.beginPath(); g.ellipse(x - s * .18, y - s * .1, s * .08, s * .3, 0, 0, 7); g.fill(); };
  one(w * .3, h * .55, h * .8); one(w * .7, h * .58, h * .78);
}
function pilesPaint(g, w, h) {   // a cluster of wooden mooring piles standing in the water, tied with rope
  const R = rng(4), cols = ['#2a1c14', '#22170f', '#30211a'];
  [[.22, .0, .2], [.5, .08, .24], [.78, .03, .19]].forEach(([x, top, pw], i) => {
    const gx = x * w, gw = pw * w, gy = top * h;
    const gr = g.createLinearGradient(gx - gw / 2, 0, gx + gw / 2, 0); gr.addColorStop(0, '#0e0a08'); gr.addColorStop(.4, cols[i]); gr.addColorStop(1, '#0a0706');
    g.fillStyle = gr; g.beginPath(); g.moveTo(gx - gw / 2, h); g.lineTo(gx - gw / 2, gy + gw * .3); g.quadraticCurveTo(gx, gy - gw * .1, gx + gw / 2, gy + gw * .3); g.lineTo(gx + gw / 2, h); g.closePath(); g.fill();
    g.strokeStyle = '#080605'; g.lineWidth = w * .012; g.stroke();
    g.strokeStyle = 'rgba(255,170,90,.18)'; g.lineWidth = w * .008; g.beginPath(); g.moveTo(gx + gw * .25, gy + gw * .4); g.lineTo(gx + gw * .25, h * .9); g.stroke();
  });
  g.strokeStyle = '#3a2c1c'; g.lineWidth = h * .02; for (const y of [.22, .27]) { g.beginPath(); g.moveTo(w * .13, h * y); g.quadraticCurveTo(w * .5, h * (y + .03), w * .87, h * y); g.stroke(); }
}
function boatPaint(g, w, h) {   // a moored barge seen from the side, dark, a lighter rail and a tarp
  g.fillStyle = '#16100c'; g.strokeStyle = '#080605'; g.lineWidth = h * .03;
  g.beginPath(); g.moveTo(0, h * .38); g.quadraticCurveTo(w * .04, h * .95, w * .16, h); g.lineTo(w * .86, h); g.quadraticCurveTo(w * .97, h * .9, w, h * .35); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#4a3624'; g.fillRect(w * .02, h * .38, w * .96, h * .07);
  g.fillStyle = '#2a2a30'; g.beginPath(); g.moveTo(w * .25, h * .4); g.quadraticCurveTo(w * .45, h * .02, w * .7, h * .4); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,170,90,.2)'; g.lineWidth = h * .02; g.beginPath(); g.moveTo(w * .03, h * .4); g.lineTo(w * .97, h * .38); g.stroke();
}

export async function setup(ctx, G) {
  S = { mirrors: [], emits: [] };
  // lights are not needed (all cards). sky + distant roofs
  card(G, 170, 85, skyPaint, { px: 14, pos: [4, 22, -48], order: 0 });
  card(G, 80, 10, skylinePaint, { px: 30, pos: [2, 3.6, -24], order: 1 });
  // the row
  for (const r of ROW) {
    const H = houseHeight(r.s), px = r.hero ? 230 : 110;
    const body = card(G, r.s.W, H, (g, w, h) => paintHouse(g, w, h, r.s, 'body'), { px, pos: [r.x, H / 2, r.z], order: r.hero ? 6 : 5 });
    mirror(G, body, { tint: r.hero ? [.75, .72, .82] : [.55, .58, .72] });
    const anyLit = r.s.door || r.s.lit(0, 0) || [0, 1, 2].some(f => [0, 1, 2].some(i => r.s.lit(f, i) > 0)) || (r.s.gableWins || []).some(q => q[4] > 0);
    if (anyLit) {
      const em = card(G, r.s.W, H, (g, w, h) => paintHouse(g, w, h, r.s, 'emit'), { px, pos: [r.x, H / 2, r.z + .01], add: true, order: 7 });
      em.material.color.setScalar(r.hero ? .75 : .5); S.emits.push(em);
      mirror(G, em, { tint: r.hero ? [1.5, 1.15, .75] : [.9, .7, .45], add: true, ampM: .18, order: 3.6 });
    }
    if (r.hero) S.hero = body;
  }
  // window glow halos on the hero (bloom helpers)
  for (const [x, y, s] of [[1.35, 2.6, 3.2], [-1.8, 5.4, 3.0], [0, 5.4, 3.0], [1.8, 5.4, 2.6], [0, 8.3, 2.6], [DOOR[0], 3.4, 2.2]]) {
    const gl = card(G, s, s, (g, w, h) => glowTex(g, w, h, '255,176,90', .1), { px: 40, add: true, pos: [x, y, .4], order: 8 }); gl.material.opacity = .28;
  }
  // quay, quay wall, water
  card(G, 40, QE, quayPaint, { px: 40, rot: [-Math.PI / 2, 0, 0], pos: [0, 0, QE / 2], order: 4 });
  const wall = card(G, 40, -WL, wallPaint, { px: 40, pos: [0, WL / 2, QE], order: 4 });
  mirror(G, wall, { tint: [.4, .42, .5], order: 2 });
  S.water = card(G, 80, 40, waterPaint, { px: 26, rot: [-Math.PI / 2, 0, 0], pos: [0, WL, QE + 20], order: 3.5 });
  S.water.material.opacity = .42; S.water.material.map.wrapS = S.water.material.map.wrapT = THREE.RepeatWrapping;
  // foreground: mooring piles standing in the water near the camera (they pass out of frame), a moored barge at the quay
  const p1 = card(G, 1.7, 1.9, pilesPaint, { px: 130, pos: [-2.3, WL + .95, 21.2], order: 9 }); mirror(G, p1, { tint: [.35, .35, .45], order: 2 });
  const p2 = card(G, 1.4, 1.7, pilesPaint, { px: 130, pos: [5.0, WL + .85, 17.2], order: 9 }); mirror(G, p2, { tint: [.35, .35, .45], order: 2 });
  const boat = card(G, 6.2, 1.3, boatPaint, { px: 90, pos: [6.6, WL + .45, 5.1], order: 8.5 }); mirror(G, boat, { tint: [.4, .4, .5], order: 2 });
  // far quay props: lantern, bare tree, barrels, bollards
  const lan = card(G, .9, 3.6, (g, w, h) => lanternPaint(g, w, h), { px: 160, pos: [-3.4, 1.8, 1.0], order: 8 });
  mirror(G, lan, { order: 2 });
  S.lanGlow = card(G, 2.6, 2.6, (g, w, h) => glowTex(g, w, h, '255,180,90', .14), { px: 60, add: true, pos: [-3.4, 3.15, 1.05], order: 9 }); S.lanGlow.material.color.setScalar(1.45);
  const lg2 = mirror(G, S.lanGlow, { tint: [1, .8, .5], add: true, ampM: .2, order: 3 }); lg2.material.uniforms.opacity.value = .6;
  const tree = card(G, 7.5, 10, (g, w, h) => treePaint(g, w, h, 5), { px: 70, pos: [5.6, 5, 2.7], order: 8 });
  mirror(G, tree, { tint: [.3, .3, .4], order: 2 });
  card(G, 1.6, .9, barrelsPaint, { px: 160, pos: [3.9, .45, 1.6], order: 8 });
  for (const x of [-6.5, 8.2]) card(G, .45, .7, bollardPaint, { px: 160, pos: [x, .35, QE - .25], order: 8 });
  S.knot = new THREE.Vector3(DOOR[0] - .3, .55 + 2.05, .05);   // a nail high on the left door leaf: the tag's string is tied here
}

export function frame(tl, ctx, G, info) {
  const u = clamp01(tl / 1.2);
  // fast-in, slow-out push in log distance (a perceptually even dolly) that never stops
  const h = (u ** 3 - 2 * u ** 2 + u) * 1.1 + (-2 * u ** 3 + 3 * u ** 2) + (u ** 3 - u ** 2) * .6;
  const z0 = 21.5, z1 = 15.2, z = Math.exp(lerp(Math.log(z0), Math.log(z1), h)), k = (z0 - z) / (z0 - z1);
  const pos = [lerp(1.4, -.4, k), lerp(.4, .5, k), z], look = [lerp(-.3, DOOR[0] + .2, k), lerp(5.3, 2.75, k), 0];
  setCam(ctx.cam, { pos, look, fov: lerp(50, 43, k) });
  S.dist = Math.hypot(pos[0] - S.knot.x, pos[1] - S.knot.y, pos[2] - S.knot.z);
  // water ripples drift, reflections wobble, lamp flicker
  for (const m of S.mirrors) m.material.uniforms.t.value = tl + 7.9;
  S.water.material.map.offset.set(tl * .004, -tl * .03);
  const fl = 1 + .05 * Math.sin(tl * 19) + .03 * Math.sin(tl * 31 + 2);
  S.lanGlow.material.opacity = .85 * fl;
  const focus = Math.hypot(pos[0] - DOOR[0], pos[1] - DOOR[1], pos[2]);
  return { bg: '#070912', focus, coc: 7, range: 9, nearK: 2.2, bloom: .7, bloomAt: .92, vignette: .58, vigSize: .95, grain: .022, sat: 1.04, contrast: 1.05, near: .1, far: 200 };
}

// the price tag: kit.hangTag in 1920 x 1080 space, tied to the projected door knocker, sized a little with the push
export function overlay(g, tl, ctx, info) {
  const p = S.knot.clone().project(ctx.cam); if (p.z > 1) return;
  const ax = (p.x + 1) / 2 * 1920, ay = (1 - p.y) / 2 * 1080;
  const sc = .86 * Math.pow(15.3 / S.dist, .75);
  const sw = .05 * Math.sin(tl * 3.3 + .7) * Math.exp(-tl * .4) - .02;
  g.save(); g.translate(ax, ay); g.rotate(sw); g.scale(sc, sc);
  const W = 330, H = 182, cx = 112, cy = 150;
  hangTag(g, '', cx, cy, { w: W, h: H, rot: -.07, ax: 0, ay: 0, col: '#bf9258' });
  g.save(); g.translate(cx, cy); g.rotate(-.07); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 40px ${FONTS.ui}`; g.letterSpacing = '7px'; g.fillStyle = '#a8231d'; g.fillText('SATILIK', 26, -38);
  g.letterSpacing = '0px'; g.strokeStyle = 'rgba(168,35,29,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-56, -12); g.lineTo(110, -12); g.stroke();
  g.font = `700 46px ${FONTS.ink}`; g.fillStyle = '#2a1a10'; g.fillText('1 lale soğanı', 22, 32);
  g.restore();
  g.fillStyle = '#c9a050'; g.strokeStyle = '#1b1411'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); g.stroke();
  g.restore();
}
