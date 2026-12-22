// s08b_vazolar (15.90-17.50) : "... fiyatı yükseldi." Our chart, painted as a still life.
// A night windowsill (cross window, leaded panes, frost, Haarlem roofs in snow). Four glass vases, left to right
// KASIM 1636 .. ŞUBAT 1637 (kraft tags hang from the sill board = the x axis, the board = the baseline). Each tulip
// grows in turn, taller than the last; the last one's bud is our amber hero glow. The camera pulls back to reveal the row.
import * as THREE from 'three';
import { card, paintTex, clamp01, ramp, smoother, lerp } from '/engine/src/layer.js';
import { setCam, glowTex } from '/engine/src/kit.js';
import { VASES, HV, WIN, mapper, paintNight, paintWindow, paintSill, paintBoard, paintRoomWall, paintReveal, paintCurtain, paintInk, paintScroll,
  vaseBack, vaseFront, drawStem, paintMonthTag, paintFlake } from './_vazo_paint.js';

const H0 = 1.0;                                    // all four buds start just over the rims
const HT = [1.30, 1.65, 2.15, 2.85];               // stem tops (sill = 0): the price, rising
const BS = [.17, .185, .2, .235];                  // bud sizes
const GS = [.30, .52, .76, 1.00], GD = [.40, .43, .45, .45];   // grow start / duration (s): ends .70 .95 1.21 1.45
let stems = [], tags = [], halo, core, poolWin, poolSill, flakes = [];

const backOut = x => { if (x <= 0) return 0; if (x >= 1) return 1; const c = 1.1, y = x - 1; return 1 + (c + 1) * y * y * y + c * y * y; };
const grow = (tl, i) => backOut(smoother(ramp(tl, GS[i], GS[i] + GD[i])) * .35 + ramp(tl, GS[i], GS[i] + GD[i]) * .65);
const state = (tl, i) => { const p = grow(tl, i), v = VASES[i];
  return { h: lerp(H0, HT[i], p), leaf: clamp01(.12 + .88 * p), lean: v.lean * (.4 + .6 * p), sway: .018 * Math.sin(tl * 2.2 + i * 1.3) * (.4 + .6 * clamp01(p)), b: lerp(.13, BS[i], clamp01(p)) }; };

export async function setup(ctx, G) {
  card(G, 18, 10, (g, w, h) => paintNight(g, w, h, mapper(-9, 9, 50)), { px: 50, pos: [0, 4, -6], order: 0 });
  // snow falling outside (behind the glass)
  const ft = paintTex(32, 32, paintFlake), fm = new THREE.MeshBasicMaterial({ map: ft.tex, transparent: true, depthWrite: false }), fg = new THREE.PlaneGeometry(1, 1);
  for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(fg, fm); m.renderOrder = 1; G.add(m); flakes.push(m); }
  card(G, 6.9, 4.6, (g, w, h) => paintWindow(g, w, h, mapper(-3.45, 4.6, 170)), { px: 170, pos: [0, 2.3, -1.0], order: 2 });
  poolWin = card(G, 4.4, 4.4, (g, w, h) => glowTex(g, w, h, '255,160,70', .15), { px: 40, pos: [1.95, 2.9, -.97], add: true, order: 2.5 });
  card(G, 1.7, 4.6, (g, w, h) => paintReveal(g, w, h, -1), { px: 60, pos: [-3.45, 2.3, -.15], rot: [0, Math.PI / 2, 0], order: 3 });
  card(G, 1.7, 4.6, (g, w, h) => paintReveal(g, w, h, 1), { px: 60, pos: [3.45, 2.3, -.15], rot: [0, -Math.PI / 2, 0], order: 3 });
  card(G, 6.9, 1.75, (g, w, h) => paintSill(g, w, h, 6.9, 1.75), { px: 180, pos: [0, 0, -.125], rot: [-Math.PI / 2, 0, 0], order: 3 });
  poolSill = card(G, 3.2, 1.7, (g, w, h) => glowTex(g, w, h, '255,160,70', .15), { px: 50, pos: [1.95, .006, -.05], rot: [-Math.PI / 2, 0, 0], add: true, order: 3.5 });
  card(G, 14, 10, (g, w, h) => paintRoomWall(g, w, h, mapper(-7, 6, 50)), { px: 50, pos: [0, 1, .7], order: 4 });
  // props: inkpot + quill (left, back), the rolled contract (right, front)
  card(G, .7, 1.0, (g, w, h) => paintInk(g, w, h, mapper(-.35, 1.0, 300)), { px: 300, pos: [-2.85, .5, -.45], order: 5 });
  // vases
  VASES.forEach((v, i) => {
    card(G, .8, 1.05, (g, w, h) => vaseBack(g, w, h, v, mapper(v.x - .4, 1.0, 420)), { px: 420, pos: [v.x, .475, -.02], order: 6 });
    const M = mapper(v.x - .65, 3.65, 340);
    const s = card(G, 1.3, 3.7, (g, w, h, st) => { if (st) drawStem(g, w, h, v, M, st, i); }, { px: 340, pos: [v.x, 1.8, 0], order: 7, mip: false });
    s.userData.key = ''; stems.push(s);
    card(G, .8, 1.05, (g, w, h) => vaseFront(g, w, h, v, mapper(v.x - .4, 1.0, 420), i === 3 ? .45 : i === 2 ? .25 : 0), { px: 420, pos: [v.x, .475, .02], order: 8 });
  });
  card(G, 1.0, .4, (g, w, h) => paintScroll(g, w, h, mapper(-.5, .4, 360)), { px: 360, pos: [2.9, .2, .25], order: 9 });
  // hero glow (follows the last bud)
  halo = card(G, 2.8, 2.8, (g, w, h) => glowTex(g, w, h, '255,182,72', .18), { px: 50, pos: [0, 0, .05], add: true, order: 10 });
  core = card(G, .7, .8, (g, w, h) => glowTex(g, w, h, '255,200,110', .35), { px: 120, pos: [0, 0, .06], add: true, order: 11 });
  // the baseline: sill board, and the month tags hanging from it
  card(G, 7.6, .2, (g, w, h) => paintBoard(g, w, h, mapper(-3.8, 0, 220)), { px: 220, pos: [0, -.1, .76], order: 12 });
  VASES.forEach((v, i) => {
    const P = new THREE.Group(); P.position.set(v.x - .42, -.06, .78); G.add(P);
    card(P, 1.2, 1.0, (g, w, h) => paintMonthTag(g, w, h, 480, v), { px: 480, pos: [.6 - .12, -(.5 - .05), 0], order: 13 });
    tags.push(P);
  });
  // curtains in the foreground (out of focus): they slide in from the edges as we pull back
  card(G, 2.0, 6.4, (g, w, h) => paintCurtain(g, w, h, -1), { px: 70, pos: [-3.75, 1.3, 2.2], order: 14 });
  card(G, 2.0, 6.4, (g, w, h) => paintCurtain(g, w, h, 1), { px: 70, pos: [3.95, 1.3, 2.2], order: 14 });
}

const A = { pos: [-.7, .72, 4.85], look: [-.7, .46, 0] };
const B = { pos: [.15, 1.75, 7.9], look: [.12, 1.3, 0] };

export function frame(tl, ctx, G, info) {
  const T = info?.dur ?? 1.6, u = clamp01(tl / T);
  // pull back: smootherstep blended with a little linear so it is already moving on the cut and still moving at the end
  const s0 = smoother(.1), s1 = smoother(.9), k = .8 * (smoother(lerp(.1, .9, u)) - s0) / (s1 - s0) + .2 * u;
  const L = (a, b) => a.map((x, i) => lerp(x, b[i], k));
  const pos = L(A.pos, B.pos), look = L(A.look, B.look);
  setCam(ctx.cam, { pos, look, fov: 35 });
  // the tulips
  let hero = null;
  stems.forEach((s, i) => {
    const st = state(tl, i), key = [st.h, st.leaf, st.sway, st.b].map(x => x.toFixed(4)).join();
    if (key !== s.userData.key) { s.userData.paint.redraw(st); s.userData.key = key; }
    if (i === 3) hero = st;
  });
  // hero glow at the last bud (top of the stem + half a bud), grows with it
  const v = VASES[3], tx = v.x + hero.lean + hero.sway * (hero.h - HV) * .6, by = hero.h + hero.b * .72;
  const gk = .25 + .75 * smoother(ramp(tl, GS[3] + .1, GS[3] + GD[3] + .05)), pulse = 1 + .04 * Math.sin(tl * 5.2);
  halo.position.set(tx, by, .05); halo.material.opacity = .42 * gk * pulse; halo.material.color.setScalar(1.2); halo.scale.setScalar(.7 + .45 * gk);
  core.position.set(tx, by, .06); core.material.opacity = .3 * gk; core.material.color.setScalar(1.15); core.scale.setScalar(.8 + .3 * gk);
  poolWin.position.set(tx, by + .1, -.97); poolWin.material.opacity = .38 * gk;
  poolSill.material.opacity = .45 * gk;
  // tags sway a touch; snow outside
  tags.forEach((P, i) => { P.rotation.z = .02 * Math.sin(tl * 1.9 + i * 1.7); });
  flakes.forEach((m, i) => { const a = (i * .618034) % 1, b = (i * .414214 + .2) % 1, c = (i * .732051 + .5) % 1;
    const span = 4.8, y = -.2 + ((b * span - tl * (.3 + .25 * c)) % span + span) % span;
    m.position.set(-3 + 6 * a + .1 * Math.sin(tl * 1.4 + i), y, -2.2 - 2.4 * c); m.scale.setScalar(.03 + .03 * c); });
  const focus = Math.hypot(pos[0] - v.x * .3, pos[1] - 1.0, pos[2]);
  return { bg: '#06080f', focus, coc: 7, range: 5, nearK: 2, bloom: .65, bloomAt: .92, vignette: .5, vigSize: 1, grain: .02, sat: 1.0, contrast: 1.04 };
}

export const CUES = [...GS.map((s, i) => ({ t: +(s + GD[i]).toFixed(2), k: 'cam' })), { t: 1.12, k: 'parilti' }];
