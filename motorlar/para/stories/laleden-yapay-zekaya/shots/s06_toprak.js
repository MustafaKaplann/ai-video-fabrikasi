// s06_toprak (10.30-11.75) : "Ama soğan hâlâ topraktaydı."
// We dive in from above the snow (story.js adds the vertical smear for the first .16 s), sink through the surface and
// settle on a cross-section of winter ground: night sky strip, snow, a frozen garden edge (fence, dead stalk), a kraft
// tag on a stake that reads "TESLİM: YAZ", and under it, deep in the dark soil, the bulb asleep with a soft amber halo.
// 2.5D: sky (z -16) / snow field lying flat / far marker stakes / flakes / fence, stalk, stake, tag / the cut face (z 0)
//       / halo + bulb / dark foreground clods (z 2.6, out of focus).
import * as THREE from 'three';
import { card, paintTex, clamp01, ramp, smoother } from '/engine/src/layer.js';
import { setCam, glowTex } from '/engine/src/kit.js';
import { mapper, paintCut, paintSky, paintField, paintFence, paintStalk, paintStake, paintTag, paintFarStake, paintFlake, paintClods, bulbPaint, SURF, BULB, BODY } from './_toprak_paint.js';

let halo, core, bulb, sky, stalk, tag, flakes = [];
const FL = 44;

export async function setup(ctx, G) {
  // far backdrop (sky + horizon); spans x [-22, 22], y [-3, 19]
  sky = card(G, 44, 22, (g, w, h) => paintSky(g, w, h, mapper(-22, 19, 36)), { px: 36, pos: [0, 8, -16], order: 0 });
  // the snow field behind the cut, lying flat (canvas top = far)
  card(G, 26, 13, (g, w, h) => paintField(g, w, h, 13, 26), { px: 50, pos: [0, SURF - .03, -6.5], rot: [-Math.PI / 2, 0, 0], order: 1 });
  // far marker stakes: other sold bulbs
  for (const [x, z] of [[-1.9, -2.6], [3.7, -4.3], [-4.5, -5.8], [1.6, -7.5]]) card(G, .9, 1.0, paintFarStake, { px: 120, pos: [x + .15, SURF - .03 + .5, z], order: 2 });
  // flakes
  const ft = paintTex(32, 32, paintFlake);
  const fm = new THREE.MeshBasicMaterial({ map: ft.tex, transparent: true, depthWrite: false });
  const fd = new THREE.MeshBasicMaterial({ map: ft.tex, alphaTest: .5, colorWrite: false });
  const fg = new THREE.PlaneGeometry(1, 1);
  for (let i = 0; i < FL; i++) { const m = new THREE.Mesh(fg, fm); m.userData.depthMat = fd; m.renderOrder = 3; G.add(m); flakes.push(m); }
  // fence (x [-6.3, -2.55], y [1.66, 2.95]) just behind the cut plane, so its buried part on the cut face lines up
  card(G, 3.75, 1.29, (g, w, h) => paintFence(g, w, h, mapper(-6.3, 2.95, 200)), { px: 200, pos: [-4.425, 2.305, -.02], order: 4 });
  // dead stalk, pivot at its base
  stalk = new THREE.Group(); stalk.position.set(2.9, SURF - .06, -.03); G.add(stalk);
  card(stalk, 1.1, 1.4, (g, w, h) => paintStalk(g, w, h, mapper(-.5, 1.35, 200)), { px: 200, pos: [.05, .65, 0], order: 5 });
  // marker stake + the tag (pivot at the knot)
  card(G, .3, 1.06, (g, w, h) => paintStake(g, w, h, mapper(.4, 2.7, 300), .55, 2.62), { px: 300, pos: [.55, 2.17, -.01], order: 6 });
  tag = new THREE.Group(); tag.position.set(.55, 2.52, 0); G.add(tag);
  card(tag, 1.95, 1.0, (g, w, h) => paintTag(g, w, h, 300, 'TESLİM: YAZ'), { px: 300, pos: [1.95 / 2 - .08, -(1.0 / 2 - .06), 0], order: 7 });
  // the cut face: x [-6.4, 6.4], y [-3.5, 1.95]
  card(G, 12.8, 5.45, (g, w, h) => paintCut(g, w, h, mapper(-6.4, 1.95, 200), -6.4, 6.4), { px: 200, pos: [0, -.775, 0], order: 8 });
  // the bulb, asleep: dim glow, an amber halo in the dark earth that breathes slowly
  halo = card(G, 5.2, 5.2, (g, w, h) => glowTex(g, w, h, '255,150,60', .12), { px: 40, pos: [BODY.x, BODY.y, .02], add: true, order: 9 });
  bulb = card(G, BULB.s, BULB.s, (g, w, h) => bulbPaint(g, w, h, { glow: .35 }), { px: 300, pos: [BULB.x, BULB.y, .04], order: 10 });
  core = card(G, 1.7, 1.9, (g, w, h) => glowTex(g, w, h, '255,196,120', .3), { px: 80, pos: [BODY.x - .05, BODY.y + .05, .06], add: true, order: 11 });
  // foreground clods (out of focus), frame the bottom corners as we sink
  card(G, 2.4, 1.5, (g, w, h) => paintClods(g, w, h, -1), { px: 90, pos: [-3.25, -1.75, 2.6], order: 12 });
  card(G, 2.4, 1.5, (g, w, h) => paintClods(g, w, h, 1), { px: 90, pos: [3.85, -1.8, 2.6], order: 12 });
}

export function frame(tl, ctx, G, info) {
  const T = info?.dur ?? 1.45;
  // dive: fast downward at the cut, ease-out into a slow sink + a steady push
  const k = clamp01(tl / .95), e = (1 - k) ** 3;
  const cy = .3 + .10 * (T - tl) + 2.6 * e;
  const cz = 8.2 + 1.4 * (T - tl) / T;
  const cx = .3 + .16 * (tl - T) / T;
  setCam(ctx.cam, { pos: [cx, cy, cz], look: [cx, cy - 1.1 * e, 0], fov: 35 });
  // the far backdrop sits 'at infinity': it follows the camera vertically, with the horizon (tavern, mill) just above the snow edge at the end
  const yEdgeEnd = .3 + (SURF - .3) * (8.2 + 16) / 8.2;
  sky.position.y = 8 + (yEdgeEnd - .28 - 2.05) + (cy - .3);
  // life
  const swell = smoother(ramp(tl, .1, .8));
  halo.material.opacity = .36 + .1 * swell + .05 * Math.sin(tl * 3.1);
  core.material.opacity = .08 + .05 * swell + .025 * Math.sin(tl * 3.1 + .4);
  bulb.scale.setScalar(1 + .006 * Math.sin(tl * 3.1 - .6));
  stalk.rotation.z = .035 * Math.sin(tl * 2.3 + .4) + .012 * Math.sin(tl * 5.1);
  tag.rotation.z = .04 * Math.sin(tl * 2.0 + 1) + .01 * Math.sin(tl * 4.7);
  for (let i = 0; i < FL; i++) {
    const a = (i * 0.618034) % 1, b = (i * 0.414214 + .3) % 1, c = (i * 0.732051 + .7) % 1;
    const span = 4.6, y = SURF + .05 + ((b * span - tl * (.28 + .2 * c)) % span + span) % span;
    const m = flakes[i], s = .035 + .03 * c;
    m.position.set(-6 + 12 * a + .08 * Math.sin(tl * 1.3 + i), y, -2.6 + 2.3 * c);
    m.scale.setScalar(s); m.material.opacity = 1;
  }
  return { bg: '#070a12', focus: cz, coc: 6, range: 9, nearK: 2, bloom: .55, bloomAt: .93, vignette: .52, vigSize: 1, grain: .02, sat: 1.0, contrast: 1.04 };
}

export const CUES = [{ t: .16, k: 'tik' }];
