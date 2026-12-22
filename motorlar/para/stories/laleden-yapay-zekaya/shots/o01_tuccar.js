// o01_tuccar (66.40-69.00, 2.6 s) MID light, GOLDEN AFTERNOON. A rich Haarlem merchant (black, big white ruff, gold chain)
// proudly presents ONE flamed tulip growing in a blue-and-white urn on a stone pedestal; a lady and a gentleman lean in,
// impressed. His walled town garden: the back facade of his step-gabled canal house, a garden pavilion, clipped box
// hedges, a fountain, espaliered pears on the sunlit wall. Low sun from the left: warm rims, long painted shadows.
// story.js whips INTO this shot (content slides left = the camera pans right), so the camera lands already sliding right
// and decelerates, with a slow push. VO D04 "Zengin tüccarlar desenli laleyi bahçesinde sergiliyor, ..." (65.40-70.17).
// Kraft tag "Semper Augustus" on the urn's name stake (overlay, projected from 3D, after the whip).
import * as THREE from 'three';
import { card, lerp, clamp01, smoother, ramp } from '/engine/src/layer.js';
import { setCam, hangTag, glowTex, FONTS } from '/engine/src/kit.js';
import { blink, OUT } from '/engine/src/kukla.js';
import { kuklaCardX, headSpace, plane, standee, groundCard, tulipPlant, SUN, ink, toScreen, openPalm, pointFinger } from './_lale_kitabi.js';
import * as B from './_tuccar_bahce.js';

// ---- the cast
const MERCHANT = { skin: '#f4e4d2', hair: { style: 'long', col: '#5e4636' }, hat: { style: 'capotain', col: '#18151b', band: '#d4aa4a' }, collar: 'ruff',
  coat: '#1f1c24', trim: '#d8b24a', pants: '#17141b', moustache: '#5e4636', beard: 'goatee', bodyW: 1.12, cheeks: .1 };
const LADY = { skin: '#faeee2', hair: { style: 'long', col: '#8a5a32' }, hat: null, collar: 'flat', coat: '#34405a', trim: '#e2c890', pants: '#2a3348', cheeks: .2 };
const GUEST = { skin: '#f3e0cc', hair: { style: 'curly', col: '#3a2618' }, hat: { style: 'wide', col: '#4a3628', plume: '#ecdcb8' }, collar: 'flat',
  coat: '#6a4428', trim: '#d8b870', pants: '#3a2a20', moustache: '#3a2618' };
// gold chain over the black doublet: links on a sag from under the ruff, a medallion at the bottom
function chainAfter(g, p) {
  const dy = p.sit ? .25 : 0, y0 = -2.77 + dy, sag = .6;
  const pt = t => [lerp(-.56, .56, t), y0 + (1 - (2 * t - 1) ** 2) * sag];
  for (let i = 0; i <= 24; i++) { const [x, y] = pt(i / 24); g.beginPath(); g.ellipse(x, y, .058, .036, i % 2 ? .7 : -.7, 0, 7); g.fillStyle = i % 2 ? '#f2c75a' : '#c8962e'; g.fill(); g.lineWidth = .016; g.strokeStyle = OUT; g.stroke(); }
  const my = y0 + sag + .15;
  g.beginPath(); g.arc(0, my, .15, 0, 7); const gr = g.createRadialGradient(-.05, my - .05, .01, 0, my, .16); gr.addColorStop(0, '#fff2b8'); gr.addColorStop(.5, '#e8b440'); gr.addColorStop(1, '#9a6a1c'); g.fillStyle = gr; g.fill(); g.lineWidth = .03; g.strokeStyle = OUT; g.stroke();
  g.beginPath(); g.arc(0, my, .085, 0, 7); g.strokeStyle = 'rgba(120,80,20,.8)'; g.lineWidth = .018; g.stroke();
  g.fillStyle = '#fff8dc'; g.beginPath(); g.arc(-.05, my - .06, .025, 0, 7); g.fill();
}
// a white linen cap with a lace edge, and a pearl string under the falling collar
function ladyAfter(g, p) {
  const dy = p.sit ? .25 : 0;
  g.save(); const hy = headSpace(g, p);
  g.beginPath(); g.moveTo(-1.02, hy - .08); g.bezierCurveTo(-1.08, hy - 1.25, 1.08, hy - 1.25, 1.02, hy - .08); g.quadraticCurveTo(.6, hy - .62, 0, hy - .66); g.quadraticCurveTo(-.6, hy - .62, -1.02, hy - .08); g.closePath();
  g.fillStyle = '#fbf8f0'; g.fill(); g.lineWidth = .06; g.strokeStyle = OUT; g.stroke();
  g.strokeStyle = 'rgba(27,20,17,.35)'; g.lineWidth = .025; g.beginPath(); for (let i = 0; i <= 16; i++) { const t = i / 16, x = lerp(-.95, .95, t), y = hy - .12 - Math.sin(t * Math.PI) * .5 + (i % 2 ? .05 : 0); g.lineTo(x, y); } g.stroke();
  g.restore();
  for (let i = 0; i <= 14; i++) { const t = i / 14, x = lerp(-.42, .42, t), y = -2.42 + dy + (1 - (2 * t - 1) ** 2) * .28; g.beginPath(); g.arc(x, y, .045, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = .012; g.strokeStyle = 'rgba(27,20,17,.6)'; g.stroke(); }
}

let S;
const TUL = [.02, .84, .15];                     // pivot of the tulip card: soil in the urn
const STAKE = [.02 + .11 * .62 / .62 + .008, 1.04, .15];   // top of the name stake (world)

export async function setup(ctx, G) {
  S = { G };
  // ---- far: sky, far town, trees
  const sky = card(G, 70, 34, (g, w, h) => B.skyPaint(g, w, h, { X: m => (m + 35) * w / 70, Y: m => h - (m + 9) * h / 34 }), { px: 26, order: 1, pos: [0, 8, -34] });
  card(G, 44, 10, (g, w, h) => B.farTownPaint(g, w, h, { X: m => (m + 22) * w / 44, Y: m => h - m * h / 10, S: v => v * w / 44 }), { px: 40, order: 2, pos: [0, 5, -16] });
  standee(G, 6.4, 7.6, (g, w, h) => B.treePaint(g, w, h, { seed: 3 }), { x: 6.4, z: -11.6, px: 70, order: 3 });
  standee(G, 5.2, 6.6, (g, w, h) => B.treePaint(g, w, h, { seed: 8 }), { x: -8.2, z: -12.2, px: 70, order: 3 });
  standee(G, 4.2, 5.6, (g, w, h) => B.treePaint(g, w, h, { seed: 5 }), { x: 4.2, z: -11.0, px: 80, order: 3 });
  // ---- the house, walls, pavilion
  standee(G, B.HOUSE.W, 6.6, B.facadePaint, { x: -3.1, z: -10.0, px: 160, order: 4 });
  plane(G, 4.2, 2.4, (g, w, h) => B.backWallPaint(g, w, h, 4.2, 2.4), { pos: [1.7, 1.2, -10.2], ppu: 120 });
  plane(G, 9.7, 2.4, (g, w, h) => B.sideWallPaint(g, w, h, 9.7, 2.4), { pos: [3.8, 1.2, -5.35], rot: [0, -Math.PI / 2, 0], ppu: 110 });
  standee(G, 2.8, 4.7, B.pavilionPaint, { x: 2.1, z: -9.7, px: 150, order: 5 });
  // ---- ground: gravel, lawns inside the hedges, the long shadows of everything static
  const G0 = { x0: -15, x1: 15, z0: -18, z1: 6 };
  const hedges = [[-4.4, -1.0, -1.7, .42], [1.0, 3.6, -1.7, .42], [-5.0, -2.2, -4.2, .5], [.6, 3.6, -4.2, .5], [-5.6, -1.6, -7.6, 1.0], [.4, 3.7, -7.6, 1.0]];
  const shadows = hedges.map(([a, b, z, hh]) => [(a + b) / 2, z, b - a, hh, .42]);
  shadows.push([-3.3, -5.3, 2.0, .9, .35], [-1.95, -4.1, .5, 1.3, .4], [.35, -4.1, .5, 1.3, .4], [-1.15, -1.6, .55, .75, .4], [.75, -1.6, .55, .75, .4], [.02, .12, .4, 1.0, .42], [2.1, -9.6, 2.6, 4.5, .4]);
  const lawns = [[-4.4, -4.0, -1.0, -1.8], [1.0, -4.0, 3.6, -1.8], [-5.6, -7.4, -1.6, -4.4], [.4, -7.4, 3.7, -4.4], [-6, -10, -.4, -7.8, '#6a8a40']];
  plane(G, G0.x1 - G0.x0, G0.z1 - G0.z0, (g, w, h) => B.groundPaint(g, w, h, G0, { lawns, shadows }), { pos: [(G0.x0 + G0.x1) / 2, 0, (G0.z0 + G0.z1) / 2], rot: [-Math.PI / 2, 0, 0], ppu: 70 });
  // ---- hedges, topiary, fountain
  hedges.forEach(([a, b, z, hh], i) => standee(G, b - a, hh, (g, w, h) => B.hedgePaint(g, w, h, { seed: 10 + i, Lw: b - a, Hh: hh }), { x: (a + b) / 2, z, px: 160, order: 14 - Math.floor(-z), k: 1 }));
  for (const [x, z, kind, hh] of [[-1.95, -4.1, 'cone', 1.3], [.35, -4.1, 'cone', 1.3], [-1.15, -1.6, 'ball', .78], [.75, -1.6, 'ball', .78]]) standee(G, hh * .52, hh, (g, w, h) => B.topiaryPaint(g, w, h, { kind, seed: Math.round(x * 10) + 40 }), { x, z, px: 260, order: 14 - Math.floor(-z) + 1 });
  standee(G, 2.2, 1.9, B.fountainPaint, { x: -3.3, z: -5.3, px: 220, order: 9 });
  S.water = standee(G, 2.2, 1.9, (g, w, h) => B.waterPaint(g, w, h, 0), { x: -3.3, z: -5.26, px: 160, order: 10 });
  // golden haze in the air (additive): strongest toward the sun, it lifts the background a little
  const haze = card(G, 26, 9, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h * .3); gr.addColorStop(0, 'rgba(255,196,110,.9)'); gr.addColorStop(.45, 'rgba(255,186,100,.25)'); gr.addColorStop(1, 'rgba(255,186,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.75, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.globalAlpha = .4; g.fillRect(0, 0, w, h); },
    { px: 16, add: true, order: 11, pos: [-1, 3.8, -6.8] });
  haze.material.color.setScalar(.28);
  // ---- the hero: pedestal + urn, the flamed tulip on a pivot (it sways), a warm glow behind its head
  standee(G, .62, 1.1, B.pedestalPaint, { x: .02, z: .12, px: 700, order: 22 });
  S.pedShadow = null;
  const piv = new THREE.Object3D(); piv.position.set(...TUL); G.add(piv); S.tulip = piv;
  card(piv, .66, .86, (g, w, h) => tulipPlant(g, w / 2, h * .985, { stem: h * .6, s: h * .31, seed: 7, open: .32, lean: .02, inkW: .024 }), { px: 1100, order: 24, pos: [0, .4, 0] });
  S.glow = card(G, 1.0, 1.0, (g, w, h) => glowTex(g, w, h, '255,196,110', .2), { px: 80, add: true, order: 23, pos: [.04, 1.45, .1] });
  // ---- people + their long shadows
  S.merchant = kuklaCardX(G, MERCHANT, { h: 1.84, pos: [-.72, 0, .02], order: 25, px: 720 }, chainAfter);
  S.lady = kuklaCardX(G, LADY, { h: 1.62, pos: [1.0, 0, .28], order: 26, px: 720 }, ladyAfter);
  S.guest = kuklaCardX(G, GUEST, { h: 1.76, pos: [1.7, 0, -.3], order: 20, px: 640 });
  const th = Math.atan2(-B.SHDIR[1], B.SHDIR[0]);
  for (const [m, hat] of [[S.merchant, .4], [S.lady, 0], [S.guest, .5]]) {
    const L = m.userData.h * .78 * B.SHLEN, x = m.position.x, z = m.position.z;
    const sh = groundCard(G, L, .62, (g, w, h) => B.personShadow(g, w, h, { hat }), { x: x + B.SHDIR[0] * L / 2, z: z + B.SHDIR[1] * L / 2, px: 90, order: 7 });
    sh.rotation.set(-Math.PI / 2, 0, th);
  }
  // ---- foreground: a rose bush and a box ball in a pot, near the lens (they blur)
  const fg = standee(G, 2.6, .86, (g, w, h) => B.hedgePaint(g, w, h, { seed: 90, Lw: 2.6, Hh: .86 }), { x: -2.75, z: 2.1, px: 120, order: 40 });
  fg.material.color.setScalar(.62);
}

export function frame(tl, ctx, G, info) {
  const T = info.dur ?? 2.6, u = clamp01(tl / T), t = tl;
  // ---- camera: lands from the whip sliding right, decelerates, keeps a slow push (never stops)
  const slide = 1 - Math.pow(1 - u, 2.4);
  const x = lerp(-.86, .14, slide) + .02 * tl;
  const cam = { pos: [x, 1.37 + .03 * u, 4.45 - .1 * smoother(u)], look: [x + .03, 1.25, 0], fov: lerp(35.4, 32.8, smoother(u)) };
  setCam(ctx.cam, cam);
  // ---- life in the set
  B.waterPaint && S.water.userData.paint.redraw(t + 66.4);
  S.tulip.rotation.z = .025 * Math.sin(t * 1.9) + .012 * Math.sin(t * 3.7 + 1);
  S.glow.material.color.setScalar(.5 + .08 * Math.sin(t * 2.3));
  // ---- the merchant: presents with an open palm, chin up; a flourish at .35-.95 s, then proud nods
  const fl = smoother(ramp(t, .3, .95)), nod = Math.sin(clamp01((t - 1.5) / .7) * Math.PI) * .06;
  const mp = {
    lean: -.02 + .015 * Math.sin(t * 1.4), bob: Math.sin(t * 2.2) * .02,
    handR: [lerp(1.6, 2.05, fl), lerp(-2.4, -3.2, fl) + Math.sin(t * 2.6) * .03], holdR: openPalm(lerp(1.0, .55, fl), lerp(.7, 1, fl)), bend: -1,
    handL: [-1.02, -1.78],
    look: [lerp(.9, .55, fl), lerp(.25, -.1, fl)], tilt: -.04 * fl - nod, brow: .15 + .3 * fl, smile: .55 + .3 * fl,
    eyes: t > 1.15 && t < 1.9 ? 'happy' : undefined, blink: blink(t + 66, 2),
    light: { side: -1, col: SUN, k: .95 },
  };
  S.merchant.setPose(mp);
  // ---- the lady: leans in to the flower, hands clasped, brows up, a little "oh"
  const li = smoother(ramp(t, .2, .9)), up = smoother(ramp(t, 1.35, 1.8));
  S.lady.setPose({
    lean: lerp(-.07, -.15, li) + .01 * Math.sin(t * 1.7), bob: Math.sin(t * 2.5 + 1) * .02 - .03 * li,
    handL: [-.34, lerp(-1.95, -2.12, li)], handR: [.32, lerp(-1.95, -2.12, li)], holdL: pointFinger(.5), holdR: pointFinger(-.5),
    look: [lerp(-.95, -.4, up), lerp(.35, -.2, up)], brow: lerp(.4, .95, li), wide: li > .4,
    mouth: .22 * li * (1 - up), smile: lerp(.2, .75, up), blink: blink(t + 66, 6),
    light: { side: -1, col: SUN, k: .9 },
  });
  // ---- the gentleman behind: on his toes, points at the tulip, then strokes his moustache
  const pt = smoother(ramp(t, .55, 1.0));
  S.guest.setPose({
    lean: -.06 - .05 * pt + .01 * Math.sin(t * 1.3 + 2), bob: -.04 * pt + Math.sin(t * 2.1) * .02,
    handR: [lerp(.95, .42, pt), lerp(-1.95, -3.32, pt) + .04 * Math.sin(t * 9) * pt], holdR: pt > .5 ? pointFinger(-.35) : undefined, frontR: pt > .5,
    handL: [-.6, -1.85], look: [-.85, .1], brow: .35 + .5 * pt, wide: pt > .5, smile: .3 + .3 * pt, mouth: .18 * pt,
    blink: blink(t + 66, 9), light: { side: -1, col: SUN, k: .8 },
  });
  // warm the people a touch (golden hour), the gentleman behind a little darker
  S.merchant.material.color.setRGB(1.02, .97, .9); S.lady.material.color.setRGB(1.02, .97, .9); S.guest.material.color.setRGB(.94, .88, .82);
  const focus = Math.hypot(cam.pos[0] - .02, cam.pos[1] - 1.2, cam.pos[2] - .15);
  return { bg: '#e8c48a', focus, coc: 9, range: 3.2, nearK: 1.4, bloom: .5, bloomAt: 1.0, vignette: .55, vigSize: 1.0,
    sat: 1.2, contrast: 1.1, lift: [.02, .012, .03], gain: [.88, .84, .79], tint: [1.03, .99, .92], grain: .02 };
}

export function overlay(g, tl, ctx, info) {
  // the kraft name tag on the urn's stake, projected from 3D (appears after the whip, swings in)
  const k = smoother(ramp(tl, .3, .6)); if (k <= 0) return;
  const [ax, ay] = toScreen(new THREE.Vector3(...STAKE), ctx.cam);
  const sw = Math.sin((tl - .3) * 5.5) * .09 * Math.exp(-(tl - .3) * 2.2);
  g.save(); g.globalAlpha = k;
  hangTag(g, 'Semper Augustus', ax + 100, ay + 215 + (1 - k) * 20, { w: 254, h: 80, rot: -.04 + sw, ax, ay, size: 29 });
  g.restore();
}
