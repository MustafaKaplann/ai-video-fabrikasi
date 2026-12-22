// Yansıma : "Ya yansıman bir gün senden önce davransaydı?" A 25-second vertical (1080 x 1920) horror hook in the silhouette
// What-If style. Hook grammar of the style (analiz/script.md): the thing at work (the reflection lags) -> the witness (you)
// -> the number contrast on a dark card (0.1 s vs 1 s) -> the title question.
// The mirror is a hole in the bathroom wall; behind it stands a mirrored copy of the room and the reflection (a Stick),
// so the camera gets real parallax and the lens blur a real depth. "You" are a painted back silhouette in front.
import * as THREE from 'three';
import { card, lerp, clamp01, smoother, ramp, rng, mix } from '/engine/src/layer.js';
import { Stick, joints, armTo } from '/engine/src/stick.js';
import { CamPath } from '/engine/src/camera.js';
import { BARS, tightAt, barCues, tightColor } from '/engine/src/bars.js';

export const NAME = 'yansima'; export const FPS = 24; export const DUR = 25.0;
// voice lines: [id, start s] (voice/satir/*.wav). L05 ("Onun gecikmesi? Tam bir saniye.") is left out to keep the hook under
// 25 s: the card says it ("1 SN" on a hit).
export const LINES = [['L01', .35], ['L02', 4.6], ['L03', 6.9], ['L04', 10.7], ['L06', 16.75], ['L07', 18.2], ['L08', 20.9]];
const SH = [[0, 'kapi'], [2.4, 'lavabo'], [4.6, 'ayna'], [7.7, 'ayna2'], [10.55, 'kart'], [16.45, 'ikili'], [18.1, 'yakin'], [20.7, 'son']];
// tight bars: the reflection's lag at work. 6.3-9.4 (it lifts its hand a second late), 17.95-20.1 (it keeps it up, grins)
const TIGHT = [[6.3, 9.4], [18.1, 20.25]];
export const CUES = [];
const shotAt = t => { let i = 0; while (i + 1 < SH.length && SH[i + 1][0] <= t) i++; return i; };

// the acting, in seconds
const T = { brush: [.5, 4.35], heroUp: [5.2, 5.55], reflUp: [6.3, 6.7], heroDown: [17.2, 17.6], grin: [19.45, 20.05], off: [20.3, 20.7], title: [21.1, 21.85] };
const HERO = { x: -.3, z: -2.3 }, MIRROR_Z = -3, REFL = { x: HERO.x, z: 2 * MIRROR_Z - HERO.z };   // reflection at -3.7
const HOOD = '#3f6f9a', HOOD_D = '#284b6c';

const W = {};
const tintGroup = (grp, col) => grp.traverse(o => { if (o.isMesh && !o.userData.keep && o.material.color) o.material.color.copy(col); });

// the bulb: buzzing dips, a stutter when the reflection lags, a long flicker before it dies, then back on
const DIPS = [[1.75, .07], [1.9, .05], [6.32, .09], [6.5, .06], [6.62, .04], [12.0, 0], [19.77, .08], [19.93, .1], [20.1, .07], [20.77, .06], [20.93, .05]];
function lit(t) {
  if (t >= T.off[0] && t < T.off[1]) return .02;
  let k = 1; for (const [a, d] of DIPS) if (d && t >= a && t < a + d) k = .28;
  return k * (.96 + .04 * Math.sin(t * 61) * Math.sin(t * 17));
}

// ------------------------------------------------------------------ painters
function tiles(g, w, h, base, grout, seed, { lower = 0, stain = true } = {}) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const s = w / 35, R = rng(seed);                          // 0.2 m tiles on a 7 m wall
  for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { g.fillStyle = mix(base, '#000000', R() * .08); g.fillRect(x + 1, y + 1, s - 2, s - 2); }
  g.fillStyle = grout; for (let x = 0; x <= w; x += s) g.fillRect(x - 1, 0, 2, h); for (let y = 0; y <= h; y += s) g.fillRect(0, y - 1, w, 2);
  if (lower) { g.fillStyle = 'rgba(10,8,25,.28)'; g.fillRect(0, h * (1 - lower), w, h * lower); g.fillStyle = grout; g.fillRect(0, h * (1 - lower) - 4, w, 8); }
  if (stain) for (let i = 0; i < 7; i++) { const x = R() * w, y = R() * h * .6, gr = g.createLinearGradient(0, y, 0, y + h * .4); gr.addColorStop(0, 'rgba(30,25,20,.18)'); gr.addColorStop(1, 'rgba(30,25,20,0)'); g.fillStyle = gr; g.fillRect(x, y, s * (.3 + R() * .6), h * .4); }
}
const glow = (g, w, h, rgb, core) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(core, `rgba(${rgb},.55)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
// a hole in a painted wall: wall spans [x0,x1] x [0,H] world; the hole [hx0,hx1] x [hy0,hy1]
function hole(g, w, h, x0, x1, H, hx0, hx1, hy0, hy1) { const X = x => (x - x0) / (x1 - x0) * w, Y = y => (H - y) / H * h; g.clearRect(X(hx0), Y(hy1), X(hx1) - X(hx0), Y(hy0) - Y(hy1)); }
function door(g, w, h, open) {      // a dark doorway with a door slab standing ajar
  g.fillStyle = '#06050c'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2d2944'; g.fillRect(w * open, 0, w * (1 - open), h); g.fillStyle = '#1e1b30'; g.fillRect(w * open, 0, w * .04, h);
  g.fillStyle = '#8f8aa8'; g.beginPath(); g.arc(w * (open + .1), h * .52, w * .025, 0, 7); g.fill();
}

export async function setup(ctx) {
  const { scene } = ctx;
  await document.fonts.load("900 64px 'Segoe UI Black'"); await document.fonts.load("700 64px Bahnschrift");
  const A = new THREE.Group(); scene.add(A); W.A = A;
  const H = 2.9;
  // ---- behind the glass: the mirrored room (drawn first, the wall paints over it except where the mirror is)
  const RZ = 2 * MIRROR_Z - 1.7;                              // the doorway wall at z = 1.7, mirrored to -7.7
  W.rBack = card(A, 7, H, (g, w, h) => { tiles(g, w, h, '#3c4466', '#262c48', 4, { lower: .3 }); hole(g, w, h, -3.5, 3.5, H, .45, 1.95, 0, 2.15); }, { pos: [0, H / 2, RZ], px: 120, order: 0 });
  W.rHall = card(A, 1.7, 2.3, (g, w, h) => door(g, w, h, .42), { pos: [1.2, 1.15, RZ - .05], px: 160, order: 0 });
  W.rFloor = card(A, 7, 4.8, (g, w, h) => { const s = w / 17; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { g.fillStyle = ((x + y) / s) % 2 < 1 ? '#2f3350' : '#23263d'; g.fillRect(x, y, s, s); } }, { pos: [0, 0, (MIRROR_Z + RZ) / 2], rot: [-Math.PI / 2, 0, 0], px: 60, order: 1 });
  W.rCeil = card(A, 7, 4.8, (g, w, h) => { g.fillStyle = '#17152a'; g.fillRect(0, 0, w, h); }, { pos: [0, H, (MIRROR_Z + RZ) / 2], rot: [Math.PI / 2, 0, 0], px: 20, order: 1 });
  W.rSideL = card(A, 4.8, H, (g, w, h) => tiles(g, w, h, '#353c5c', '#22283f', 9, { lower: .3 }), { pos: [-2.2, H / 2, (MIRROR_Z + RZ) / 2], rot: [0, Math.PI / 2, 0], px: 80, order: 1 });
  W.rSideR = card(A, 4.8, H, (g, w, h) => tiles(g, w, h, '#353c5c', '#22283f', 10, { lower: .3 }), { pos: [2.2, H / 2, (MIRROR_Z + RZ) / 2], rot: [0, -Math.PI / 2, 0], px: 80, order: 1 });
  W.rPool = card(A, 3, 2.2, (g, w, h) => glow(g, w, h, '255,190,130', .1), { pos: [0, 2.0, -3.6], px: 40, add: true, order: 2, opacity: .3 }); W.rPool.userData.keep = true;
  // the reflection: you, facing the glass
  W.refl = new Stick(A, { order: 3, height: 1.75, hood: HOOD, hoodDark: HOOD_D, rimDir: [.25, -1], rim: '#f3c993', px: 520, extra: (g, J, tx, ty, px, sil, when) => brushIn(g, J, tx, ty, px, sil, when) });
  W.refl.at(REFL.x, 0, REFL.z);
  // ---- the room
  W.wall = card(A, 7, H, (g, w, h) => { tiles(g, w, h, '#56608a', '#363d60', 2, { lower: .31 }); hole(g, w, h, -3.5, 3.5, H, -.55, .55, 1.0, 2.4); }, { pos: [0, H / 2, MIRROR_Z], px: 160, order: 5 });
  W.floor = card(A, 7, 4.7, (g, w, h) => { const s = w / 17; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { g.fillStyle = ((x + y) / s) % 2 < 1 ? '#343956' : '#272a43'; g.fillRect(x, y, s, s); } }, { pos: [0, 0, -.65], rot: [-Math.PI / 2, 0, 0], px: 80, order: 4 });
  W.ceil = card(A, 7, 4.7, (g, w, h) => { g.fillStyle = '#1b192f'; g.fillRect(0, 0, w, h); }, { pos: [0, H, -.65], rot: [Math.PI / 2, 0, 0], px: 20, order: 4 });
  W.sideL = card(A, 4.7, H, (g, w, h) => tiles(g, w, h, '#4d5680', '#323858', 7, { lower: .31 }), { pos: [-2.2, H / 2, -.65], rot: [0, Math.PI / 2, 0], px: 80, order: 4 });
  W.sideR = card(A, 4.7, H, (g, w, h) => tiles(g, w, h, '#4d5680', '#323858', 8, { lower: .31 }), { pos: [2.2, H / 2, -.65], rot: [0, -Math.PI / 2, 0], px: 80, order: 4 });
  W.pool = card(A, 3.4, 2.6, (g, w, h) => glow(g, w, h, '255,186,120', .08), { pos: [0, 2.05, MIRROR_Z + .01], px: 40, add: true, order: 6, opacity: .42 }); W.pool.userData.keep = true;
  W.glass = card(A, 1.1, 1.4, (g, w, h) => {
    g.fillStyle = 'rgba(190,205,240,.07)'; g.fillRect(0, 0, w, h);
    for (const [x, a] of [[.18, .1], [.3, .05], [.72, .07]]) { g.save(); g.translate(w * x, 0); g.transform(1, 0, -.5, 1, 0, 0); g.fillStyle = `rgba(230,236,255,${a})`; g.fillRect(0, 0, w * .07, h); g.restore(); }
    const R = rng(21); g.fillStyle = 'rgba(60,50,40,.18)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(R() * w, h * (.75 + R() * .25), R() * 6 + 1, 0, 7); g.fill(); }
  }, { pos: [0, 1.7, MIRROR_Z + .02], px: 500, order: 7 });
  W.frame = card(A, 1.26, 1.56, (g, w, h) => {
    const b = w * .065; g.fillStyle = '#8e93ac'; g.fillRect(0, 0, w, h); g.clearRect(b, b, w - 2 * b, h - 2 * b);
    g.strokeStyle = '#5b5f78'; g.lineWidth = 4; g.strokeRect(b, b, w - 2 * b, h - 2 * b); g.strokeStyle = '#c4c8dc'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6);
    const R = rng(5); g.fillStyle = 'rgba(110,70,40,.5)'; for (let i = 0; i < 18; i++) g.fillRect(R() * w, R() < .5 ? R() * b : h - R() * b, 6, 4);
  }, { pos: [0, 1.7, MIRROR_Z + .03], px: 500, order: 8 });
  W.bulbBase = card(A, .32, .22, (g, w, h) => { g.fillStyle = '#2a2838'; g.fillRect(w * .3, 0, w * .4, h * .55); g.fillStyle = '#6e6a80'; g.fillRect(w * .1, h * .1, w * .8, h * .18); }, { pos: [0, 2.68, MIRROR_Z + .05], px: 500, order: 9 });
  W.bulb = card(A, .16, .2, (g, w, h) => { g.fillStyle = '#fff1d6'; g.beginPath(); g.ellipse(w / 2, h * .55, w * .45, h * .42, 0, 0, 7); g.fill(); }, { pos: [0, 2.53, MIRROR_Z + .06], px: 600, order: 10 }); W.bulb.userData.keep = true;
  W.bulbGlow = card(A, 1.6, 1.6, (g, w, h) => glow(g, w, h, '255,214,160', .06), { pos: [0, 2.53, MIRROR_Z + .07], px: 60, add: true, order: 11, opacity: .7 }); W.bulbGlow.userData.keep = true;
  W.sink = card(A, .92, .3, (g, w, h) => { g.fillStyle = '#c6c8dc'; g.beginPath(); g.roundRect(0, h * .05, w, h * .95, [h * .2, h * .2, h * .9, h * .9]); g.fill(); g.fillStyle = '#9da0b8'; g.fillRect(w * .04, h * .05, w * .92, h * .12); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, h * .6, w, h * .4); }, { pos: [HERO.x + .25, .78, -2.72], px: 500, order: 9 });
  W.ped = card(A, .22, .64, (g, w, h) => { g.fillStyle = '#aeb0c8'; g.fillRect(w * .15, 0, w * .7, h); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(w * .15, 0, w * .2, h); }, { pos: [HERO.x + .25, .32, -2.74], px: 300, order: 9 });
  W.tap = card(A, .16, .16, (g, w, h) => { g.fillStyle = '#7f839c'; g.fillRect(w * .4, h * .2, w * .2, h * .8); g.fillRect(w * .4, h * .2, w * .55, h * .18); }, { pos: [HERO.x + .25, .98, -2.85], px: 500, order: 8 });
  W.cup = card(A, .1, .24, (g, w, h) => { g.fillStyle = '#c95a55'; g.fillRect(w * .1, h * .55, w * .8, h * .45); g.strokeStyle = '#e8e2d0'; g.lineWidth = w * .1; g.beginPath(); g.moveTo(w * .35, h * .6); g.lineTo(w * .25, 0); g.stroke(); g.strokeStyle = '#5fb8a8'; g.beginPath(); g.moveTo(w * .6, h * .6); g.lineTo(w * .75, h * .05); g.stroke(); }, { pos: [HERO.x + .6, .99, -2.82], px: 600, order: 9 });
  // the doorway you look through in the first shot (z = 1.7), with the dark hall around it
  W.hall = card(A, 5, 3.2, (g, w, h) => { g.fillStyle = '#0c0b16'; g.fillRect(0, 0, w, h); hole(g, w, h, -1.3, 3.7, 3.2, .45, 1.95, 0, 2.15); g.fillStyle = '#1a1828'; }, { pos: [1.2, 1.6, 1.7], px: 60, order: 20 });
  W.jamb = card(A, 1.7, 2.3, (g, w, h) => { g.strokeStyle = '#2a2638'; g.lineWidth = w * .06; g.strokeRect(w * .03, h * .03, w * .94, h * 1.2); }, { pos: [1.2, 1.12, 1.68], px: 120, order: 21 });
  // you: a back silhouette in front of the glass (painted each frame; the raised arm and the brush)
  W.hero = card(A, 1.3, 1.45, null, { pos: [HERO.x, 1.38, HERO.z], px: 900, order: 12 });
  // dust in the bulb light
  { const n = 70, pos = new Float32Array(n * 3), R = rng(3); for (let i = 0; i < n; i++) { pos[i * 3] = (R() - .5) * 2.4; pos[i * 3 + 1] = .9 + R() * 1.9; pos[i * 3 + 2] = -2.9 + R() * 2.2; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    W.dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffe6c8', size: .012, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }));
    W.dust.userData.keep = true; W.dust.renderOrder = 30; A.add(W.dust); W.dust0 = pos.slice(); }

  // ---- the number card (x = 2000)
  const C = new THREE.Group(); C.position.set(2000, 0, 0); scene.add(C); W.C = C;
  W.cardBg = card(C, 26, 44, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .45, h * .6); gr.addColorStop(0, '#2a2f58'); gr.addColorStop(.55, '#131733'); gr.addColorStop(1, '#06081a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { pos: [0, 0, -12], px: 30, order: 0 });
  W.lines = card(C, 26, 44, null, { pos: [0, 0, -11], px: 30, order: 1, noDepth: true });
  W.eye = card(C, 7, 4, (g, w, h) => {            // a big eye drawn in the card's style: the thing that sees "late"
    g.fillStyle = '#d6d1c7'; g.beginPath(); g.ellipse(w / 2, h / 2, w * .46, h * .4, 0, 0, 7); g.fill();
    g.fillStyle = '#131733'; g.beginPath(); g.arc(w / 2, h / 2, h * .3, 0, 7); g.fill(); g.fillStyle = '#d6d1c7'; g.beginPath(); g.arc(w * .55, h * .4, h * .07, 0, 7); g.fill();
  }, { pos: [0, 5.2, -8], px: 120, order: 2 });

  const a = (x, y, z) => [x, y, z], c = (x, y, z) => [x + 2000, y, z];
  W.path = new CamPath([
    { t: 0, pos: a(1.2, 1.55, 3.4), look: a(-.1, 1.6, -3), fov: 42, push: 1.2 },
    { t: 2.4, move: 'cut', pos: a(.55, 1.62, .5), look: a(-.12, 1.58, -3), fov: 36, push: 1.0, drift: [-.02, 0, 0] },
    { t: 4.6, move: 'cut', pos: a(1.0, 1.62, .35), look: a(-.18, 1.66, -3.2), fov: 29, push: 1.3 },
    { t: 7.7, move: 'cut', pos: a(-.16, 1.72, -2.5), look: a(-.24, 1.7, -3.7), fov: 42, push: 1.6 },
    { t: 10.55, move: 'cut', pos: c(0, 0, 12), look: c(0, 0, -8), fov: 46, push: 0, drift: [0, .03, 0] },
    { t: 16.45, move: 'cut', pos: a(1.0, 1.62, .35), look: a(-.18, 1.66, -3.2), fov: 29, push: 1.3 },
    { t: 18.1, move: 'cut', pos: a(.1, 1.76, -1.75), look: a(-.2, 1.76, -3.7), fov: 31, push: 2.0 },
    { t: 20.7, move: 'cut', pos: a(.62, 1.62, 1.0), look: a(-.05, 1.62, -3), fov: 40, push: 1.1 },
  ], { fps: FPS });
  W.path.kick(15.3, .5);

  CUES.push({ t: .5, s: 'brush', g: 3.85 }, { t: 1.2, s: 'drip' }, { t: 3.3, s: 'drip' }, { t: 2.4, s: 'cut' }, { t: 4.6, s: 'cut' }, { t: 5.2, s: 'cloth' },
    { t: 6.3, s: 'lag' }, { t: 7.7, s: 'cut' }, { t: 8.9, s: 'drip' }, { t: 10.55, s: 'whoosh' }, { t: 12.9, s: 'tick' }, { t: 15.3, s: 'hit' },
    { t: 16.45, s: 'cut' }, { t: 18.1, s: 'cut' }, { t: 16.45, s: 'heart', g: 3.85 }, { t: 17.2, s: 'cloth' }, { t: 19.45, s: 'screech' }, { t: 20.3, s: 'off' }, { t: 20.7, s: 'on' },
    { t: 21.1, s: 'boom' }, { t: 23.35, s: 'drip' });
  for (const [a2, d] of DIPS) if (d) CUES.push({ t: a2, s: 'flick' });
  CUES.push(...barCues(TIGHT));
  ctx.W = W;
}

// the toothbrush in the reflection's front hand
let brushing = 0;
function brushIn(g, J, tx, ty, px, sil, when) {
  if (when !== 'front' || brushing <= 0) return;
  const h = J.arms[0][2]; g.save(); g.globalAlpha = brushing; g.strokeStyle = sil ? '#000' : '#5fb8a8'; g.lineWidth = .1 * px; g.lineCap = 'round';
  g.beginPath(); g.moveTo(tx(h[0]), ty(h[1])); g.lineTo(tx(h[0] - .42), ty(h[1] + .1)); g.stroke(); g.restore();
}

// arm state: 0 = down, 1 = raised beside the head. Brushing is its own pose (b = 0..1).
const upHero = t => smoother(ramp(t, ...T.heroUp)) * (1 - smoother(ramp(t, ...T.heroDown)));
const upRefl = t => smoother(ramp(t, ...T.reflUp));
const brushK = t => ramp(t, T.brush[0] - .3, T.brush[0]) * (1 - ramp(t, T.brush[1], T.brush[1] + .35));

function paintHero(t, show) {
  const P = W.hero.userData.paint, g = P.g, w = P.w, h = P.h; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  if (!show) { P.tex.needsUpdate = true; return; }
  const k = w / 1.3, X = x => (x + .65) * k, Y = y => (1.45 - y) * k;      // card space: x -.65..65, y 0..1.45 (world y .655..2.105)
  const y0 = .655, hy = 1.56 - y0, ink = '#08070b', rim = tightColor('#f3c993', 0);
  const up = upHero(t), b = brushK(t), scrub = Math.sin(t * 34) * .025 * b;
  // the arm (drawn first: the head covers the brushing hand)
  const sh = [.2, 1.33 - y0];
  const handDown = [.27, .82 - y0], handUp = [.22, 1.76 - y0], handBrush = [.06 + scrub, 1.5 - y0];
  let hand = [lerp(handDown[0], handUp[0], up), lerp(handDown[1], handUp[1], up)];
  hand = [lerp(hand[0], handBrush[0], b), lerp(hand[1], handBrush[1], b)];
  const elbow = [Math.max(sh[0], hand[0]) + .13 * (1 - up * .5) + .08 * b, (sh[1] + hand[1]) / 2 - .04];
  const tube = (pts, wd, col) => { g.strokeStyle = col; g.lineWidth = wd * k; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke(); };
  const body = col => { g.fillStyle = col; g.beginPath(); g.moveTo(X(-.25), Y(0)); g.lineTo(X(-.27), Y(1.18 - y0)); g.quadraticCurveTo(X(-.25), Y(1.36 - y0), X(-.05), Y(1.37 - y0)); g.lineTo(X(.05), Y(1.37 - y0)); g.quadraticCurveTo(X(.25), Y(1.36 - y0), X(.27), Y(1.18 - y0)); g.lineTo(X(.25), Y(0)); g.closePath(); g.fill(); };
  // rim: the whole silhouette shifted up toward the bulb
  g.save(); g.translate(0, -.012 * k); body(rim); tube([sh, elbow, hand], .15, rim); g.fillStyle = rim; g.beginPath(); g.arc(X(0), Y(hy), .2 * k, 0, 7); g.fill(); g.restore();
  tube([sh, elbow, hand], .14, ink); tube([sh, elbow, [lerp(elbow[0], hand[0], .8), lerp(elbow[1], hand[1], .8)]], .12, HOOD_D);
  g.fillStyle = ink; g.beginPath(); g.ellipse(X(hand[0]), Y(hand[1]), .055 * k, .065 * k, 0, 0, 7); g.fill();
  tube([[-.2, 1.33 - y0], [-.27, 1.0 - y0], [-.27, .8 - y0]], .14, ink); tube([[-.2, 1.33 - y0], [-.27, 1.0 - y0], [-.27, .86 - y0]], .12, HOOD_D);
  body(ink); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.translate(0, .01 * k);
  g.fillStyle = HOOD; g.beginPath(); g.moveTo(X(-.235), Y(0)); g.lineTo(X(-.255), Y(1.18 - y0)); g.quadraticCurveTo(X(-.235), Y(1.345 - y0), X(-.05), Y(1.355 - y0)); g.lineTo(X(.05), Y(1.355 - y0)); g.quadraticCurveTo(X(.235), Y(1.345 - y0), X(.255), Y(1.18 - y0)); g.lineTo(X(.235), Y(0)); g.closePath(); g.fill(); g.restore();
  g.fillStyle = HOOD_D; g.beginPath(); g.ellipse(X(0), Y(1.29 - y0), .19 * k, .12 * k, 0, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = .012 * k; g.stroke();   // the hood, from behind
  tube([[0, 1.36 - y0], [0, hy]], .07, ink);
  g.fillStyle = ink; g.beginPath(); g.arc(X(0), Y(hy), .195 * k, 0, 7); g.fill();
  P.tex.needsUpdate = true;
}

export function frame(t, ctx) {
  const { cam } = ctx, name = SH[shotAt(t)][1];
  const inRoom = name !== 'kart';
  W.A.visible = inRoom; W.C.visible = !inRoom;
  const look = { bars: BARS.rest, tight: tightAt(t, TIGHT, FPS), vignette: .66, vigSize: 1, grain: .03, bloom: .6, bloomAt: .78, sat: .82, contrast: 1.04, lift: [.04, .036, .06] };
  W.path.apply(cam, t);
  if (inRoom) {
    const L = lit(t);
    tintGroup(W.A, new THREE.Color('#8f94bc').multiplyScalar(.3 + .7 * L));
    W.bulb.material.color.setScalar(.35 + .9 * L); W.bulbGlow.material.opacity = .75 * L; W.pool.material.opacity = .42 * L; W.rPool.material.opacity = .3 * L;
    W.refl.mesh.material.color.copy(new THREE.Color('#ffffff').lerp(new THREE.Color('#8f94bc'), .3).multiplyScalar(.35 + .65 * L));
    W.hall.visible = W.jamb.visible = name === 'kapi';
    // the reflection: in step while you brush; a second late from 5.2 s; it never lowers its hand; in the last shot it is gone
    const gone = name === 'son';
    W.refl.mesh.visible = !gone;
    if (!gone) {
      const base = { lean: 0, head: 0, legs: [[3, 0], [-3, 0]] }, J = joints(base);
      const b = brushK(t), scrub = Math.sin(t * 34) * .06 * b, up = upRefl(t);
      const mouth = [J.head[0] + .08 + scrub, J.head[1] - .22];
      const down = [8, 4], raise = armTo(base, [J.head[0] + .78, J.head[1] + .55], 1), brush = armTo(base, mouth, 1);
      let a0 = [lerp(down[0], raise[0], up), lerp(down[1], raise[1], up)];
      a0 = [lerp(a0[0], brush[0], b), lerp(a0[1], brush[1], b)];
      brushing = b;
      const grin = smoother(ramp(t, ...T.grin)), blink = t < T.reflUp[0] && ((t + .4) % 2.9) < .12 ? 1 : 0;
      W.refl.set({ ...base, arms: [a0, [-6, -3]], head: lerp(0, -6, grin) }, { look: lerp(-.12, 0, up), expr: grin > .5 ? 'grin' : 'neutral', blink });
    }
    paintHero(t, name !== 'kapi' || true);
    const P0 = W.dust0, p = W.dust.geometry.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) { p[i] = P0[i] + Math.sin(t * .25 + i) * .08; p[i + 1] = P0[i + 1] + Math.sin(t * .19 + i * .7) * .06; }
    W.dust.geometry.attributes.position.needsUpdate = true;
    // focus: on the reflection in the mirror shots, on you in the first shot and the last
    const fwd = cam.getWorldDirection(new THREE.Vector3());
    const at = p3 => Math.max(.5, new THREE.Vector3(...p3).sub(cam.position).dot(fwd));
    const F = { kapi: { p: [HERO.x, 1.5, HERO.z], coc: 9, range: 2.2, nearK: 2 }, lavabo: { p: [REFL.x, 1.55, REFL.z], coc: 11, range: 1.4, nearK: 2.2 },
      ayna: { p: [REFL.x, 1.6, REFL.z], coc: 12, range: 1.1, nearK: 2.4 }, ayna2: { p: [REFL.x, 1.7, REFL.z], coc: 14, range: .8, nearK: 2.6 }, ikili: { p: [REFL.x, 1.6, REFL.z], coc: 12, range: 1.1, nearK: 2.4 },
      yakin: { p: [REFL.x, 1.6, REFL.z], coc: 16, range: .6, nearK: 3 }, son: { p: [0, 1.7, MIRROR_Z], coc: 10, range: 1.8, nearK: 2 } }[name];
    look.focus = at(F.p); look.coc = F.coc; look.range = F.range; look.nearK = F.nearK;
    if (name === 'yakin') { look.fade = t >= T.off[0] ? 1 : 0; look.sat = .74; }
    if (name === 'son') { look.fade = Math.max(1 - ramp(t, 20.7, 20.85), ramp(t, 24.5, 25.0)) * (lit(t) < .1 ? 1 : 1); look.sat = .78; }
    if (L < .5) look.fade = Math.max(look.fade || 0, .35);
  } else {
    drawLines(t);
    W.eye.position.y = 5.2 + Math.sin(t * 1.3) * .08; W.eye.material.opacity = ramp(t, 10.7, 11.2);
    Object.assign(look, { coc: 0, vignette: .72, bloomAt: .7, bloom: .8 });
  }
  return look;
}
function drawLines(t) {
  const P2 = W.lines.userData.paint, g = P2.g, w = P2.w, h = P2.h; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  const R = rng(6); g.strokeStyle = 'rgba(170,185,230,.3)'; g.lineWidth = 2;
  for (let i = 0; i < 60; i++) { const y = R() * h, sp = 30 + R() * 70, L = 50 + R() * 60, x = ((R() * w + t * sp) % (w + L)) - L; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y); g.stroke(); }
  P2.tex.needsUpdate = true;
}

// ------------------------------------------------------------------ 2D overlay (1080 x 1920): clock, the card, the title
const glowText = (g, txt, x, y, size, col = '#ffb45a', blur = 26, a = 1, font = "900 SIZEpx 'Segoe UI Black'") => {
  g.save(); g.globalAlpha = a; g.font = font.replace('SIZE', size); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.shadowColor = col; g.shadowBlur = blur; g.fillStyle = col; g.lineJoin = 'round'; g.lineWidth = size * .07; g.strokeStyle = col;
  g.strokeText(txt, x, y); g.fillText(txt, x, y); g.shadowBlur = 0; g.fillStyle = mix(col, '#ffffff', .3); g.fillText(txt, x, y); g.restore();
};
export function overlay(g, t, ctx, look) {
  const name = SH[shotAt(t)][1], kT = look?.tight ?? 0, dy = (BARS.tight - BARS.rest) * kT;
  // the clock: 03:10, from the first shot until the card
  if (t < 10.55) {
    const a = ramp(t, .3, .8) * (.35 + .65 * lit(t));
    glowText(g, '03:10', 905, 205 + dy, 64, tightColor('#ff6a4a', kT), 24, a);
  }
  if (name === 'kart') {
    const a0 = ramp(t, 10.75, 11.2);
    glowText(g, 'GÖRDÜĞÜNÜ FARK ETMEN', 540, 820, 46, '#e9d9b0', 12, a0);
    const r1 = smoother(ramp(t, 12.9, 13.3)), r2 = smoother(ramp(t, 15.3, 15.6));
    const bar = (y, k, col) => { g.save(); g.globalAlpha = a0; g.fillStyle = 'rgba(233,217,176,.14)'; g.fillRect(110, y, 860, 34); g.shadowColor = col; g.shadowBlur = 22; g.fillStyle = col; g.fillRect(110, y, 860 * k, 34); g.restore(); };
    glowText(g, 'BEYNİN', 540, 950, 40, '#9fb3ff', 10, a0, "700 SIZEpx Bahnschrift"); bar(975, .1 * r1, '#9fb3ff');
    if (r1 > 0) glowText(g, '0,1 SN', 540, 1130, 96, '#9fb3ff', 28, r1);
    glowText(g, 'YANSIMANIN', 540, 1270, 40, '#ffb45a', 10, a0, "700 SIZEpx Bahnschrift"); bar(1295, r2, '#ff6a4a');
    if (r2 > 0) { const sc = 1 + .3 * (1 - r2); g.save(); g.translate(540, 1500); g.scale(sc, sc); glowText(g, '1 SN', 0, 0, 190, '#ff6a4a', 46, r2); g.restore(); }
  }
  if (name === 'son') {
    const a = smoother(ramp(t, ...T.title)) * (1 - ramp(t, 24.5, 24.95)), sp = 1 - smoother(ramp(t, T.title[0], T.title[0] + 1.2));
    if (a > 0) {
      g.save(); g.globalAlpha = a; g.letterSpacing = `${6 + sp * 16}px`;
      glowText(g, 'YA YANSIMAN', 540, 300, 66, '#f6e7cf', 16);
      g.letterSpacing = `${3 + sp * 12}px`;
      glowText(g, 'SENDEN ÖNCE', 540, 430, 104, '#ff7a4f', 34);
      glowText(g, 'DAVRANSAYDI?', 540, 548, 104, '#ff7a4f', 34);
      g.globalAlpha = a * .8; g.fillStyle = '#f6e7cf'; g.fillRect(540 - 300 * a, 586, 600 * a, 3);
      g.restore();
    }
  }
}
