// g04_alevli : MACRO, DAY (60.25-62.25). The chapter's hero image: ONE flamed ("broken") tulip opens in time-lapse. Cream-white
// petals carry feathered red flames from the base to the tips; the sun stands behind the flower (upper left), so the petals glow
// where we look through them. Behind: plain tulips of the same bed, the hedge and the sky, all in a soft lens blur; one big
// out-of-focus tulip in the near left corner. Voice D03a "Bazıları alev desenli açıyor." (60.32-61.93).
// The flower is real 3D (_alevli_lale.js): six curved toon petals whose geometry is reshaped every frame (bud -> open cup).
// Camera: a slow orbit to the left around the flower with a push in and a slight rise to look into the opening cup.
import * as THREE from 'three';
import { card, rng, mix, lerp, clamp01 } from '/engine/src/layer.js';
import { setCam, smoother, ramp, glowTex } from '/engine/src/kit.js';
import { buildFlamedTulip, tulip2D, TCOLS } from './_alevli_lale.js';
import { skyPaint, hedgePaint, beyondPaint } from './_clusius_set.js';

let F, sunGlow, sunDir, lights = {};
const SUN0 = new THREE.Vector3(-.55, .55, -.62).normalize(), SUN_W = new THREE.Vector3();   // toward the sun (world); it swings a little (time-lapse)

// a band of blurred background tulips. The card spans W x H world; plants stand on a soil line `foot` world above the card
// bottom, the strip below it is a dense mass of leaves (so the frame bottom is never empty)
function bedBand(g, w, h, { W, foot, seed, n, cols, ht, open = [.4, .9], line = 4 }) {
  const u = w / W, R = rng(seed), sy = h - foot * u;
  g.fillStyle = 'rgba(0,0,0,0)';
  const fg = g.createLinearGradient(0, sy - ht * u * .4, 0, h); fg.addColorStop(0, 'rgba(70,110,50,0)'); fg.addColorStop(.25, '#4f7e3a'); fg.addColorStop(1, '#2c4a24');
  g.fillStyle = fg; g.fillRect(0, sy - ht * u * .4, w, h);
  for (let i = 0; i < n * 9; i++) {
    const x = R() * w, y0 = sy + (h - sy) * R() * 1.1, l = u * ht * (.3 + .45 * R()), a = (R() - .5) * 1.2;
    g.beginPath(); g.moveTo(x - l * .1, y0); g.quadraticCurveTo(x + Math.sin(a) * l * .3 - l * .14, y0 - l * .5, x + Math.sin(a) * l, y0 - l); g.quadraticCurveTo(x + Math.sin(a) * l * .3 + l * .16, y0 - l * .5, x + l * .12, y0);
    g.fillStyle = mix('#3a6a2c', '#94bc62', R() * (1 - .5 * (y0 - sy) / (h - sy + 1))); g.fill();
  }
  for (let i = 0; i < n; i++) {
    const x = (i + .5 + (R() - .5) * .8) / n * w, s = u * ht * (.8 + .4 * R());
    tulip2D(g, x, sy + u * ht * (.3 * R() - .1), s, { col: cols[Math.floor(R() * cols.length)], open: lerp(open[0], open[1], R()), seed: seed * 5 + i, lean: (R() - .5) * .35, stem: .45 + R() * .45, hh: .3 + R() * .06, linePx: line, leaves: 2 });
  }
}

export async function setup(ctx, G) {
  // sky + sun haze (the sun is behind the flower, upper left)
  card(G, 260, 120, (g, w, h) => skyPaint(g, w, h, { sun: [.3, .12], clouds: 8, seed: 5 }), { px: 9, pos: [-20, 28, -90], order: 0 });
  sunGlow = card(G, 70, 70, (g, w, h) => glowTex(g, w, h, '255,240,214', .12), { px: 8, pos: [-30, 24, -80], order: 1, add: true });
  sunGlow.material.color.setScalar(.9);
  // the garden wall and hedge far behind (they melt into the blur)
  card(G, 120, 24, (g, w, h) => { beyondPaint(g, w, h, { W: 30, H: 6, seed: 12 }); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(196,220,236,.42)'; g.fillRect(0, 0, w, h); }, { px: 8, pos: [-38, 7.0, -70], order: 2 });
  card(G, 90, 14, (g, w, h) => { hedgePaint(g, w, h, { W: 90, H: 14, top: .06, seed: 3 }); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(200,222,215,.22)'; g.fillRect(0, 0, w, h); }, { px: 16, pos: [-8, -6.5, -38], order: 3 });
  // sun flecks in the leaves: hard little discs that the lens blur turns into bokeh
  const R = rng(4);
  for (let i = 0; i < 22; i++) {
    const r = .35 + R() * .4, m = card(G, r * 2, r * 2, (g, w, h) => { g.beginPath(); g.arc(w / 2, h / 2, w * .46, 0, 7); g.fillStyle = 'rgba(255,248,222,.9)'; g.fill(); g.lineWidth = w * .06; g.strokeStyle = 'rgba(255,255,240,1)'; g.stroke(); },
      { px: 40, pos: [-32 + R() * 50, -4.6 + R() * 4.2, -37.5], order: 4, add: true });
    m.material.opacity = .18 + .3 * R();
  }
  // background tulip bands (blurred), far to near: [z, width, card bottom y, soil line above the bottom, plant height, count, seed, px]
  const cols = [TCOLS.red, TCOLS.red, TCOLS.yellow, TCOLS.pink, TCOLS.orange, TCOLS.white, TCOLS.red];
  for (const [z, W, y0, foot, ht, n, seed, px] of [[-20, 70, -9, 5.0, 2.4, 52, 41, 22], [-12, 46, -6, 2.9, 1.9, 36, 43, 34], [-7, 30, -4, 1.5, 1.5, 22, 47, 50], [-3.6, 18, -2.8, .7, 1.2, 12, 53, 80]]) {
    const H = foot + ht * 1.6;
    card(G, W, H, (g, w, h) => bedBand(g, w, h, { W, foot, seed, n, cols, ht, line: 1.6, open: [.45, 1] }), { px, pos: [-2.5, y0 + H / 2, z], order: 5 + (-z < 5 ? 3 : -z < 8 ? 2 : -z < 13 ? 1 : 0) });
  }
  // the hero
  F = buildFlamedTulip(G, { seed: 7, stemLen: 2.0 });
  F.root.position.set(0, 0, 0);
  // light: soft sky fill + the sun behind on the upper left + a warm bounce from the front right
  lights.amb = new THREE.AmbientLight('#fff4ea', 1.45); G.add(lights.amb);
  lights.sun = new THREE.DirectionalLight('#fff0d4', 1.35); G.add(lights.sun);
  lights.fill = new THREE.DirectionalLight('#ffe6c8', .7); lights.fill.position.set(5, 1.4, 2.2); G.add(lights.fill);
  sunDir = new THREE.Vector3();
}

export function frame(tl, ctx, G, info) {
  const dur = info.dur ?? 2.0;
  // time-lapse: the bud opens over the whole shot (already cracking at the cut), the head turns a little toward the sun
  const k = lerp(.04, 1, smoother(ramp(tl, -.15, dur - .1)));
  F.set(k, tl);
  F.head.rotation.y = lerp(-.05, .15, k); F.head.rotation.z = .025 * Math.sin(tl * 1.4) - .04 * k; F.head.rotation.x = -.05 * k;
  // the petals green up a little in the bud and clear to cream as they open
  F.U.tint.value.setRGB(lerp(.9, 1, k), lerp(.98, 1, k), lerp(.8, 1, k));
  // camera: orbit left + push + rise (eased; still moving at both cuts)
  const s = smoother((tl + .6) / (dur + 1.2));
  const th = lerp(.24, -.07, s), d = lerp(4.2, 3.15, s), cy = lerp(.62, .92, s), aim = [0, .44 + .04 * s, 0];
  const pos = [Math.sin(th) * d, cy, Math.cos(th) * d];
  const right = [Math.cos(th), 0, -Math.sin(th)], off = -.42;          // aim left of the flower: it sits right of centre
  const look = [aim[0] + right[0] * off, aim[1], aim[2] + right[2] * off];
  setCam(ctx.cam, { pos, look, fov: 30 });
  ctx.cam.updateMatrixWorld();
  // the sun swings a little across the time-lapse (the toon light bands slide over the petals)
  SUN_W.copy(SUN0).applyAxisAngle(new THREE.Vector3(0, 1, 0), lerp(.22, -.18, k)); lights.sun.position.copy(SUN_W).multiplyScalar(10);
  // sun direction in view space for the petal glow
  sunDir.copy(SUN_W).transformDirection(ctx.cam.matrixWorldInverse); F.U.sunV.value.copy(sunDir);
  F.U.trans.value.setRGB(.26, .2, .13).multiplyScalar(lerp(.8, 1.15, k));
  sunGlow.material.opacity = .62 + .06 * Math.sin(tl * 2);
  const focus = Math.hypot(pos[0] - aim[0], pos[1] - aim[1] - .05, pos[2] - aim[2]);
  return { bg: '#a9cde8', focus, coc: 26, range: 6, nearK: 1.4, bloom: .42, bloomAt: 1.08, vignette: .9, vigSize: 1.0,
    sat: 1.2, contrast: 1.06, grain: .02, near: .05, far: 400 };
}

export const CUES = [{ t: .1, k: 'parilti' }];
