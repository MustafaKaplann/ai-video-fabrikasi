// s01_meyhane : COLD OPEN. A crowded 1637 Haarlem tavern back room at night. The seller lifts the glowing tulip bulb at
// the head of the long table, the buyer leans in with his coin purse, the crowd leans toward the light.
//   'genis' (0.00-2.30) wide, slow push + drift right. VO "Bin altı yüz otuz yedi, Hollanda." (0.32-1.96)
//   'orta'  (2.30-3.75) medium on seller + buyer, faster push. VO "Bir meyhanede bir adam, bir lale soğanı satıyor."
import * as THREE from 'three';
import { card } from '/engine/src/layer.js';
import { setCam, camLerp, bulbPaint, glowTex, lerp, clamp01, smoother, ramp } from '/engine/src/kit.js';
import { kuklaCard, CAST, extra, talk, blink } from '/engine/src/kukla.js';
import { buildTavern, addExtra, tickTavern, crowdPose, handWorld, purse, tagCard, falloff, WARM } from './_meyhane_set.js';

let S, seller, buyer, waiter, bulb, bulbGlow, bulbHalo, tag;
const SELLER = [.3, 0, -1.1], BUYER = [1.36, 0, -.9];
const BULB = .43;                                   // bulb card size (world)

export async function setup(ctx, G) {
  S = buildTavern(G, { lx: .3, fg: false });
  // the crowd: a broken line. Seated back row, a standing second row, the waiter with a jug behind them
  for (const [x, z, sd] of [[-1.95, -1.0, 11], [-1.02, -.95, 4], [2.3, -.98, 9]]) addExtra(S, sd, { x, z, sit: true, h: 1.72 + (sd % 3) * .03 });
  for (const [x, z, sd] of [[-.42, -1.92, 6], [1.92, -1.78, 3], [2.8, -1.62, 13]]) addExtra(S, sd, { x, z, sit: false, h: 1.72 + (sd % 2) * .05, order: 18 });
  waiter = kuklaCard(G, CAST.garson, { h: 1.74, pos: [-1.5, 0, -1.85], order: 18, px: 360 });
  // heroes
  seller = kuklaCard(G, CAST.satici, { h: 1.8, pos: SELLER, order: 21, px: 760 });
  buyer = kuklaCard(G, CAST.alici, { h: 1.74, pos: BUYER, order: 21, px: 760 });
  // the bulb: painted card (pushed above 1 for bloom) + a small additive glow in front + a big halo BEHIND the seller
  bulb = card(G, BULB, BULB, (g, w, h, glow = 1) => bulbPaint(g, w, h, { glow }), { px: 900, order: 33, pos: [0, 0, 0] });
  bulbGlow = card(G, .62, .62, (g, w, h) => glowTex(g, w, h, '255,186,90', .1), { px: 160, add: true, order: 41, pos: [0, 0, 0] });
  bulbHalo = card(G, 2.8, 2.8, (g, w, h) => glowTex(g, w, h, '255,150,60', .05), { px: 50, add: true, order: 15, pos: [0, 0, 0] });
  // hanging kraft tag from the middle beam
  tag = tagCard(G, 'HOLLANDA · 1637', { w: 1.12, h: .78, pos: [-1.3, 2.4, -.2], px: 560 });
}

// seller / buyer poses over the whole shot pair (T = seconds since 0.00, both variants share one clock)
function heroPoses(T) {
  // the lift: chest -> beside the head (0.15-0.85 s); in 'orta' he holds it up beside his face
  const up = smoother(ramp(T, .12, .85));
  const sway = Math.sin(T * 1.7) * .03;
  const sp = {
    handR: [lerp(.95, 1.95, up), lerp(-2.25, -3.75, up) + sway], handL: [-1.08, -1.72],
    smile: lerp(.35, .65, up), brow: -.35, bend: -1, look: [lerp(.2, .75, ramp(T, 1.6, 2.6)), lerp(-.1, -.35, up) + .2 * ramp(T, 1.6, 2.6)],
    blink: blink(T, 3), lean: .02 * Math.sin(T * 1.1) - .03 * up, bob: Math.sin(T * 2.3) * .02, tilt: -.05 * up + .04 * ramp(T, 2.4, 3.2),
    light: { side: 1, col: WARM, k: .55 * (.5 + .5 * up) },
  };
  if (T > 2.3) Object.assign(sp, { handR: [1.95 + Math.sin(T * 2) * .03, -3.62 + Math.sin(T * 1.6) * .04], smile: .72, look: [.8, .05] });
  const lean = lerp(-.04, -.14, smoother(ramp(T, .2, 1.4)));
  const wide = T > 2.55;
  const bp = {
    sit: true, lean: lean + Math.sin(T * 1.9) * .01, bob: Math.sin(T * 2.6 + 1) * .02, bend: -1,
    handL: [lerp(-.95, -1.55, smoother(ramp(T, .3, 1.2))), lerp(-2.4, -2.95, smoother(ramp(T, .3, 1.2)))], holdL: purse,
    handR: [.85, -2.0],
    look: [-.85, lerp(-.2, -.75, smoother(ramp(T, .2, 1.0)))], smile: wide ? .1 : .45, mouth: wide ? .35 + .05 * Math.sin(T * 6) : 0,
    wide, brow: wide ? .7 : .25, blink: wide ? 0 : blink(T, 8), light: { side: -1, col: WARM, k: .6 },
  };
  return { sp, bp, up };
}

export function frame(tl, ctx, G, info) {
  const orta = info.v === 'orta', T = orta ? 2.3 + tl : tl;
  tickTavern(S, T);
  const { sp, bp, up } = heroPoses(T);
  seller.setPose(sp); buyer.setPose(bp);
  // bulb rides on the seller's palm (root plate on the top of the mitten)
  const H = handWorld(seller, CAST.satici, sp, 'R'), Rw = seller.userData.h / 7.2;
  const glow = lerp(.85, 1, up) * (1 + .04 * Math.sin(T * 9));
  bulb.position.set(H.x + .01, H.y + .1 * Rw + .332 * BULB - .02, SELLER[2] + .04);
  bulb.rotation.z = -.06 + Math.sin(T * 1.9) * .03;
  bulb.userData.paint.redraw(Math.round(glow * 40) / 40); bulb.material.color.setScalar(1.15 + .25 * up);
  bulbGlow.position.set(bulb.position.x, bulb.position.y - .02, SELLER[2] + .06); bulbGlow.material.color.setScalar((.6 + .45 * up) * (1 + .05 * Math.sin(T * 7)));
  bulbHalo.position.set(bulb.position.x, bulb.position.y, SELLER[2] - .35); bulbHalo.material.color.setScalar(.34 + .26 * up);
  // crowd leans toward the bulb; murmur at the start, hush once it is up
  const hush = 1 - smoother(ramp(T, .4, 1.3));
  for (const m of S.extras) {
    const b = m.userData.base;
    const k = falloff(b.x, 1, b.z, [.3, 1.1, -1.0], 2.6, .5);
    m.material.color.setScalar(k);
    m.setPose(crowdPose(m, T, { tx: bulb.position.x, lean: .03 + .08 * smoother(ramp(T, .1, 1.5)) * (b.sit ? 1 : .8), murmur: hush * .8, light: .9 * k * (.6 + .4 * up), lookY: -.4 * up + .1,
      extraPose: T > 2.3 ? { eyes: (b.seed % 3 === 0) ? 'happy' : undefined, smile: .55 } : undefined }));
  }
  waiter.material.color.setScalar(.72);
  waiter.setPose({ handR: [1.0, -2.3], holdR: (g, x, y) => { /* jug */ g.save(); g.translate(x + .05, y + .05); g.beginPath(); g.moveTo(-.2, -.15); g.lineTo(.2, -.15); g.bezierCurveTo(.5, 0, .45, .7, .15, .75); g.lineTo(-.15, .75); g.bezierCurveTo(-.45, .7, -.5, 0, -.2, -.15); g.fillStyle = '#7a5a3a'; g.fill(); g.lineWidth = .065; g.strokeStyle = '#1b1411'; g.stroke(); g.restore(); },
    handL: [-.9, -1.4], look: [1, -.2 - .3 * up], blink: blink(T, 5), smile: .4, brow: .3 * up, lean: .04 * up, bob: Math.sin(T * 2) * .02, light: { side: 1, col: WARM, k: .5 } });
  // hanging tag swings
  tag.rotation.z = Math.sin(T * 2.1 + .4) * .07 + Math.sin(T * 3.3) * .015;
  tag.userData.card.material.color.setScalar(.95);

  // camera
  let cam, focus;
  if (!orta) {
    const x = clamp01(tl / 2.3), k = x * (1.55 - .55 * x);
    cam = camLerp({ pos: [-.3, 1.72, 4.6], look: [.1, 1.02, -1], fov: 30 }, { pos: [-.02, 1.63, 3.8], look: [.22, 1.04, -1], fov: 27.5 }, k);
    focus = Math.hypot(cam.pos[0] - SELLER[0], cam.pos[1] - 1.1, cam.pos[2] - SELLER[2]);
  } else {
    // push halved after the camera measurement (~20 %/s -> ~8-10 %/s): shorter dolly, smaller fov change, gentler start
    const x = clamp01(tl / 1.45), k = x * (1.2 - .2 * x);
    cam = camLerp({ pos: [.56, 1.36, 2.15], look: [.84, 1.0, -1], fov: 32 }, { pos: [.68, 1.34, 1.88], look: [.87, 1.01, -1], fov: 31.3 }, k);
    focus = Math.hypot(cam.pos[0] - .85, cam.pos[1] - 1.1, cam.pos[2] + 1.0);
  }
  setCam(ctx.cam, cam);
  return { bg: '#07050a', focus, coc: orta ? 9 : 6.5, range: orta ? 1.6 : 2.6, nearK: 1.6, bloom: .6, bloomAt: .95, vignette: .58, vigSize: .95,
    sat: 1.04, contrast: 1.06, grain: .025, lift: [.008, .01, .026] };
}

export const CUES = [
  { t: 0, k: 'kalabalik', dur: 3.75, v: 'genis' },
  { t: .2, k: 'parilti', v: 'genis' },
];
