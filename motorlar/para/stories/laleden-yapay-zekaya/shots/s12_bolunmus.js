// s12_bolunmus : SPLIT SCREEN (26.35-29.65). Two panels side by side with a thin dark gutter, sliding in over .25 s.
//   LEFT  1637: the tavern, the buyer raises two fingers. K03 "O zaman iki tane alayım."  26.50-27.97 (rel .15-1.62)
//   RIGHT 2026: the investor at night, lit by an amber laptop with a rising line; the same words. K04 28.25-29.52 (rel 1.9-3.17)
// Each panel is its own little 2.5D set in its own THREE.Scene, rendered each frame into a render target with its own
// camera (so each panel has a real perspective and its own move); the main camera frames the two panel cards.
// story.js whips into s13 over the last .16 s: the main camera and both panel cameras start panning right at rel 3.05 (29.40).
// Before that the panel cameras read as still (fixed fov, ~3.5 px/s drift).
import * as THREE from 'three';
import { card, paintTex, rng, mix } from '/engine/src/layer.js';
import { setCam, camLerp, hangTag, glowTex, FONTS, PAL, lerp, clamp01, smoother, ramp } from '/engine/src/kit.js';
import { kuklaCard, CAST, extra, talk, blink, OUT } from '/engine/src/kukla.js';
import { buildTavern, addExtra, tickTavern, crowdPose, twoFingers, falloff, box, plane, prop, WARM } from './_meyhane_set.js';

const FW = 16, FH = 9, GUT = .12, OVER = .35, OVR = .6;   // frame in world units at z 0, gutter, overscan (right panel extra)
const D = (FH / 2) / Math.tan(THREE.MathUtils.degToRad(17.5));
const LP = { x0: -FW / 2 - OVER, x1: -GUT / 2 }, RP = { x0: GUT / 2, x1: FW / 2 + OVR };
const PH = FH + OVER * 2, SLIDE = 5.2;                   // panels start half way out
let L, R, panL, panR, buyer, investor, screen, screenGlow, faceGlow, Sv;

function makePanel(ctx, x0, x1) {
  const w = x1 - x0, pxW = Math.round(w / FW * 1920 * ctx.S), pxH = Math.round(PH / FH * 1080 * ctx.S);
  const rt = new THREE.WebGLRenderTarget(pxW, pxH, { type: THREE.HalfFloatType, samples: 4 });
  const scene = new THREE.Scene(), G = new THREE.Group(); scene.add(G);
  const cam = new THREE.PerspectiveCamera(34, w / PH, .05, 200);
  return { rt, scene, G, cam, w, cx: (x0 + x1) / 2 };
}

// ---------------------------------------------------------------- 2026 room painters
const lg = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, c]) => gr.addColorStop(k, c)); return gr; };
function fillInk(g, f, w) { g.fillStyle = f; g.fill(); g.lineWidth = w; g.strokeStyle = OUT; g.lineJoin = 'round'; g.stroke(); }
function modernWall(g, w, h) {
  // canvas = 8 x 3.2 world, x -4..4, y 0..3.2
  const X = x => (x + 4) / 8 * w, Y = y => (1 - y / 3.2) * h, u = w / 8;
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#0c1018'], [.6, '#131a26'], [1, '#0e121a']]); g.fillRect(0, 0, w, h);
  const gr = g.createRadialGradient(X(-.4), Y(.9), 0, X(-.4), Y(.9), 2.2 * u); gr.addColorStop(0, 'rgba(200,120,50,.4)'); gr.addColorStop(.5, 'rgba(160,90,40,.12)'); gr.addColorStop(1, 'rgba(160,90,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // skirting
  g.fillStyle = '#080a10'; g.fillRect(0, Y(.12), w, h - Y(.12));
  // window with blinds (left)
  const wx0 = X(-2.3), wx1 = X(-.55), wy0 = Y(2.45), wy1 = Y(.95);
  g.beginPath(); g.rect(wx0 - .06 * u, wy0 - .06 * u, wx1 - wx0 + .12 * u, wy1 - wy0 + .12 * u); fillInk(g, '#1c2230', .02 * u);
  g.save(); g.beginPath(); g.rect(wx0, wy0, wx1 - wx0, wy1 - wy0); g.clip();
  g.fillStyle = lg(g, 0, wy0, 0, wy1, [[0, '#18284a'], [1, '#0a1226']]); g.fillRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
  const R = rng(31); for (let i = 0; i < 70; i++) { g.fillStyle = R() < .6 ? `rgba(255,196,120,${.3 + R() * .5})` : `rgba(170,200,255,${.2 + R() * .4})`; g.fillRect(wx0 + R() * (wx1 - wx0), wy0 + (wy1 - wy0) * (.35 + R() * .65), .025 * u, .02 * u); }
  for (let y = wy0; y < wy1; y += .085 * u) { g.fillStyle = 'rgba(60,70,92,.88)'; g.fillRect(wx0, y, wx1 - wx0, .052 * u); g.fillStyle = 'rgba(150,160,190,.18)'; g.fillRect(wx0, y, wx1 - wx0, .01 * u); }
  g.restore();
  // a framed print (right): our own abstract, three soft arcs
  const px0 = X(1.0), py0 = Y(2.25), pw = .9 * u, ph = .7 * u;
  g.beginPath(); g.rect(px0, py0, pw, ph); fillInk(g, '#d8d2c4', .02 * u);
  g.save(); g.beginPath(); g.rect(px0 + .06 * u, py0 + .06 * u, pw - .12 * u, ph - .12 * u); g.clip(); g.fillStyle = '#2a3040'; g.fillRect(px0, py0, pw, ph);
  for (const [k, c] of [[.6, '#c86a3a'], [.42, '#e0a050'], [.26, '#f0d8a0']]) { g.beginPath(); g.arc(px0 + pw * .5, py0 + ph * .95, pw * k, Math.PI, 0); g.fillStyle = c; g.fill(); }
  g.restore();
  const ev = g.createRadialGradient(X(-.3), Y(1.1), 1 * u, X(-.3), Y(1.1), 4.4 * u); ev.addColorStop(0, 'rgba(0,0,0,0)'); ev.addColorStop(1, 'rgba(0,0,5,.6)'); g.fillStyle = ev; g.fillRect(0, 0, w, h);
}
// laptop screen: a rising amber line, drawn up to k (0..1)
function screenPaint(g, w, h, k = 1) {
  g.fillStyle = '#0d0a08'; g.fillRect(0, 0, w, h);
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#2a1c0e'], [1, '#100b06']]); g.fillRect(w * .03, h * .04, w * .94, h * .92);
  g.strokeStyle = 'rgba(255,180,90,.12)'; g.lineWidth = Math.max(1, h * .006);
  for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(w * .08, h * (.18 + i * .15)); g.lineTo(w * .94, h * (.18 + i * .15)); g.stroke(); }
  const R = rng(77), N = 40, pts = [];
  for (let i = 0; i <= N; i++) { const x = i / N, base = .1 + .72 * Math.pow(x, 1.7); pts.push([w * (.08 + .86 * x), h * (.86 - (base + (R() - .5) * .09 * (1 - x * .4)) * .72)]); }
  const n = Math.max(2, Math.round(k * N) + 1), P = pts.slice(0, n);
  g.beginPath(); g.moveTo(P[0][0], h * .86); P.forEach(p => g.lineTo(...p)); g.lineTo(P[P.length - 1][0], h * .86); g.closePath();
  g.fillStyle = lg(g, 0, h * .2, 0, h * .86, [[0, 'rgba(255,182,72,.45)'], [1, 'rgba(255,182,72,0)']]); g.fill();
  g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.strokeStyle = '#ffd08a'; g.lineWidth = h * .022; g.lineJoin = 'round'; g.stroke();
  const e = P[P.length - 1]; g.fillStyle = '#fff2d0'; g.beginPath(); g.arc(e[0], e[1], h * .028, 0, 7); g.fill();
  g.fillStyle = '#ffb648'; g.font = `700 ${h * .11}px ${FONTS.ui}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('▲ ' + Math.round(20 + 164 * k) + '%', w * .08, h * .14);
}
function laptopBase(g, w, h) { g.beginPath(); g.moveTo(w * .04, h * .2); g.lineTo(w * .96, h * .2); g.lineTo(w, h * .9); g.lineTo(0, h * .9); g.closePath(); fillInk(g, lg(g, 0, 0, 0, h, [[0, '#4a4e58'], [1, '#22252c']]), h * .05); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(w * .15, h * .35, w * .7, h * .3); }
function mugPaint(g, w, h) {
  g.beginPath(); g.moveTo(w * .14, h * .1); g.lineTo(w * .72, h * .1); g.lineTo(w * .68, h * .95); g.lineTo(w * .18, h * .95); g.closePath(); fillInk(g, lg(g, 0, 0, w, 0, [[0, '#f0ece6'], [1, '#8a8680']]), w * .05);
  g.beginPath(); g.arc(w * .76, h * .45, w * .16, -1.3, 1.3); g.lineWidth = w * .1; g.strokeStyle = OUT; g.stroke(); g.lineWidth = w * .05; g.strokeStyle = '#c8c4be'; g.stroke();
  g.beginPath(); g.ellipse(w * .43, h * .1, w * .29, h * .05, 0, 0, 7); fillInk(g, '#3a2418', w * .035);
}
function phonePaint(g, w, h) { g.beginPath(); g.roundRect(w * .05, h * .2, w * .9, h * .6, h * .12); fillInk(g, '#1a1c22', h * .06); g.fillStyle = 'rgba(255,190,110,.35)'; g.fillRect(w * .15, h * .32, w * .7, h * .36); }
function plantPaint(g, w, h) {
  g.beginPath(); g.moveTo(w * .25, h * .62); g.lineTo(w * .75, h * .62); g.lineTo(w * .68, h * .98); g.lineTo(w * .32, h * .98); g.closePath(); fillInk(g, '#3a3e48', w * .03);
  const R = rng(4); for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (R() - .5) * 1.9, L = h * (.35 + R() * .25); g.save(); g.translate(w / 2, h * .62); g.rotate(a + Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w * .12, -L * .5, 0, -L); g.quadraticCurveTo(-w * .12, -L * .5, 0, 0); fillInk(g, mix('#22382a', '#3a5a3a', R()), w * .025); g.restore(); }
}
function shelfBooks(g, w, h) {
  const R = rng(9); let x = w * .04;
  while (x < w * .9) { const bw = w * (.05 + R() * .05), bh = h * (.55 + R() * .35); g.beginPath(); g.rect(x, h * .92 - bh, bw, bh); fillInk(g, mix('#2a3040', '#6a4a3a', R()), w * .008); x += bw + w * .005; }
  g.beginPath(); g.rect(0, h * .92, w, h * .08); fillInk(g, '#2a2e38', w * .01);
}
function chairBack(g, w, h) { g.beginPath(); g.roundRect(w * .1, h * .05, w * .8, h * .9, w * .2); fillInk(g, lg(g, 0, 0, w, 0, [[0, '#2a2e36'], [1, '#14161c']]), w * .03); }

export async function setup(ctx, G) {
  // ---------------- LEFT: the 1637 tavern, the buyer alone at the table, candles in front
  L = makePanel(ctx, LP.x0, LP.x1);
  Sv = buildTavern(L.G, { lx: .55, fg: false });
  for (const [x, z, sd, sit] of [[-.45, -1.8, 5, false], [1.55, -1.75, 13, false], [-.6, -1.0, 7, true], [1.75, -.98, 9, true]]) addExtra(Sv, sd, { x, z, sit, h: 1.73, order: sit ? 20 : 18 });
  buyer = kuklaCard(L.G, CAST.alici, { h: 1.74, pos: [.62, 0, -.9], order: 21, px: 900 });
  // ---------------- RIGHT: 2026, a dark room at night, the investor at his desk
  R = makePanel(ctx, RP.x0, RP.x1);
  const RG = R.G;
  plane(RG, 8, 3.2, modernWall, { pos: [0, 1.6, -2.6], ppu: 160 });
  plane(RG, 8, 6, (g, w, h) => { g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#0a0c12'], [1, '#161a22']]); g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w * .45, h * .35, 0, w * .45, h * .35, w * .3); gr.addColorStop(0, 'rgba(160,90,40,.25)'); gr.addColorStop(1, 'rgba(160,90,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { pos: [0, 0, .4], rot: [-Math.PI / 2, 0, 0], ppu: 40 });
  card(RG, 1.4, .5, shelfBooks, { px: 260, order: 4, pos: [1.65, 1.15, -2.5] }).material.color.setScalar(.55);
  card(RG, .5, .8, plantPaint, { px: 260, order: 5, pos: [-2.0, .4, -2.2] }).material.color.setScalar(.45);
  card(RG, .9, 1.25, chairBack, { px: 200, order: 15, pos: [.62, .78, -1.2] });
  investor = kuklaCard(RG, CAST.yatirimci, { h: 1.74, pos: [.62, 0, -.95], order: 21, px: 900 });
  // desk (opaque): top + front
  box(RG, [2.9, .06, .9], [.55, .47, -.15], { py: (g, w, h) => { g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#2a2420'], [1, '#3a302a']]); g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w * .3, h * .5, 0, w * .3, h * .5, w * .35); gr.addColorStop(0, 'rgba(255,170,80,.35)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = OUT; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); },
    pz: (g, w, h) => { g.fillStyle = '#1a1614'; g.fillRect(0, 0, w, h); g.strokeStyle = OUT; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); }, all: '#0e0c0a' }, 200);
  box(RG, [2.8, .44, .05], [.55, .22, .27], { pz: (g, w, h) => { g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#1e1a18'], [1, '#0c0a09']]); g.fillRect(0, 0, w, h); g.strokeStyle = OUT; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); }, all: '#0c0a09' }, 120);
  // laptop at the left of the desk, turned toward the investor and us
  const lap = new THREE.Group(); lap.position.set(-.02, .5, .02); lap.rotation.y = .3; RG.add(lap);
  screen = card(lap, .7, .45, (g, w, h, k = 1) => screenPaint(g, w, h, k), { px: 700, order: 30, pos: [0, .245, -.02] });
  screen.rotation.x = -.12; screen.material.color.setScalar(1.3);
  card(lap, .74, .1, laptopBase, { px: 500, order: 31, pos: [0, .03, .06] });
  card(lap, .72, .47, (g, w, h) => { g.beginPath(); g.roundRect(0, 0, w, h, h * .05); g.lineWidth = h * .06; g.strokeStyle = '#2a2d34'; g.stroke(); g.lineWidth = h * .02; g.strokeStyle = OUT; g.stroke(); }, { px: 500, order: 31, pos: [0, .245, -.015] }).rotation.x = -.12;
  screenGlow = card(RG, 1.6, 1.4, (g, w, h) => glowTex(g, w, h, '255,170,80', .12), { px: 80, add: true, order: 40, pos: [-.05, .75, .0] });
  faceGlow = card(RG, 1.4, 1.4, (g, w, h) => glowTex(g, w, h, '255,160,70', .05), { px: 60, add: true, order: 14, pos: [.4, 1.0, -1.3] });
  prop(RG, .12, .14, mugPaint, { x: 1.3, y: .5, z: -.05, px: 600, order: 30, k: .7 });
  prop(RG, .22, .05, phonePaint, { x: .95, y: .5, z: .1, px: 600, order: 30, k: .9 });
  // ---------------- the two panel cards in the main scene
  const mat = rt => new THREE.MeshBasicMaterial({ map: rt.texture, depthWrite: true });
  panL = new THREE.Mesh(new THREE.PlaneGeometry(L.w, PH), mat(L.rt)); G.add(panL);
  panR = new THREE.Mesh(new THREE.PlaneGeometry(R.w, PH), mat(R.rt)); G.add(panR);
}

function renderPanel(ctx, P) {
  const r = ctx.renderer, prev = r.getRenderTarget();
  r.setRenderTarget(P.rt); r.setClearColor(0x000000, 1); r.clear(); r.render(P.scene, P.cam); r.setRenderTarget(prev);
}

export function frame(tl, ctx, G, info) {
  const t = tl, TT = 26.35 + t;
  const slide = 1 - Math.pow(1 - ramp(t, 0, .26), 3);          // ease-out: fast in, settles
  const pan = Math.pow(ramp(t, 3.05, 3.3), 2);            // accelerates into the whip
  // ---------------- left panel: the buyer
  tickTavern(Sv, TT);
  const two = smoother(ramp(t, .72, .95));
  const skin = CAST.alici.skin;
  buyer.setPose({
    sit: true, lean: -.05 + Math.sin(t * 1.7) * .012 - .03 * two, bob: Math.sin(t * 2.5) * .02,
    handR: [lerp(.95, 1.25, two), lerp(-2.0, -4.0, two) + Math.sin(t * 3) * .03 * two], holdR: two > .35 ? twoFingers(skin, .08 + Math.sin(t * 3) * .03, 0) : undefined,
    handL: [-.95, -2.0], look: [-.7, -.05], brow: .55, smile: .7, bend: -1, mouth: talk(t, .15, 1.14, 6), blink: blink(TT, 8), wide: t > .9 && t < 1.3,
    light: { side: -1, col: WARM, k: .6 },
  });
  for (const m of Sv.extras) { const b = m.userData.base, k = falloff(b.x, 1, b.z, [.6, 1.1, -1.0], 2.0, .4); m.material.color.setScalar(k * .85); m.setPose(crowdPose(m, TT, { tx: .62, lean: .05, light: .6 * k, lookY: 0 })); }
  // panel cameras read as still until the whip pan (29.40): fixed position, fixed fov (the two panels zoom about different centres, which reads as extra zoom), aim drifts right ~3.5 px/s
  const creep = tc => ({ fov: 33.5, dx: .006 * tc }), tc = Math.min(t, 3.05), cp = creep(tc);
  const cl = { pos: [.55, 1.19, 2.02], look: [.58 + cp.dx, .99, -1], fov: cp.fov };
  cl.pos[0] += pan * .5; cl.look[0] += pan * .5;
  setCam(L.cam, cl); L.cam.aspect = L.w / PH; L.cam.updateProjectionMatrix();
  // ---------------- right panel: the investor
  const turn = smoother(ramp(t, 1.6, 1.95)), two2 = smoother(ramp(t, 2.42, 2.65));
  const sk = CAST.yatirimci.skin;
  investor.setPose({
    sit: true, lean: lerp(-.04, -.05, turn) + Math.sin(t * 1.5) * .01 - .03 * two2, bob: Math.sin(t * 2.2 + 1) * .015,
    handR: [lerp(.95, 1.25, two2), lerp(-2.0, -4.0, two2) + Math.sin(t * 3) * .03 * two2], holdR: two2 > .35 ? twoFingers(sk, .08 + Math.sin(t * 3) * .03, 0) : undefined,
    handL: [lerp(-1.1, -.95, turn), lerp(-1.95, -2.0, turn)], bend: -1,
    look: [lerp(-1, -.7, turn), lerp(.5, -.05, turn)], brow: lerp(.1, .55, turn), smile: lerp(.25, .7, turn), mouth: talk(t, 1.9, 2.97, 7), blink: blink(TT, 4),
    wide: t > 2.6 && t < 2.95,
    light: { side: -1, col: '255,176,90', k: .85, low: true },
  });
  const sk1 = clamp01(.35 + t / 3.3 * .65);
  screen.userData.paint.redraw(Math.round(sk1 * 60) / 60);
  const fl = 1 + .03 * Math.sin(t * 5.1);
  screenGlow.material.color.setScalar(.55 * fl); faceGlow.material.color.setScalar(.3 * fl);
  const cr = { pos: [.5, 1.19, 2.02], look: [.41 + cp.dx, .99, -1], fov: cp.fov };
  cr.pos[0] += pan * .5; cr.look[0] += pan * .5;
  setCam(R.cam, cr); R.cam.aspect = R.w / PH; R.cam.updateProjectionMatrix();
  renderPanel(ctx, L); renderPanel(ctx, R);
  // ---------------- panels slide in, main camera pans right at the end
  panL.position.set((LP.x0 + LP.x1) / 2 - (1 - slide) * SLIDE, 0, 0);
  panR.position.set((RP.x0 + RP.x1) / 2 + (1 - slide) * SLIDE, 0, 0);
  const mx = pan * 1.1;
  setCam(ctx.cam, { pos: [mx, 0, D], look: [mx, 0, 0], fov: 35 });
  return { bg: '#050407', coc: 0, bloom: .6, bloomAt: .95, vignette: .45, vigSize: 1.05, sat: 1.04, contrast: 1.05, grain: .025, near: 1, far: 100 };
}

export function overlay(g, tl, ctx, info) {
  const slide = 1 - Math.pow(1 - ramp(tl, 0, .26), 3), pan = Math.pow(ramp(tl, 3.05, 3.3), 2) * 1.1 * 120;
  const offL = -(1 - slide) * SLIDE * 120 - pan, offR = (1 - slide) * SLIDE * 120 - pan;
  const sw = Math.sin(tl * 2.3) * .05;
  hangTag(g, '1637', 170 + offL, 128, { w: 250, h: 108, rot: -.05 + sw, ax: 122 + offL, ay: 0 });
  hangTag(g, '2026', 1140 + offR, 128, { w: 250, h: 108, rot: -.05 - sw, ax: 1092 + offR, ay: 0 });
}

export const CUES = [
  { t: .02, k: 'kagit' },
  { t: .8, k: 'tik' },
  { t: 2.5, k: 'tik' },
];
