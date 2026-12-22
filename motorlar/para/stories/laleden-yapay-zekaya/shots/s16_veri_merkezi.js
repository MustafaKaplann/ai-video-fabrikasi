// s16_veri_merkezi : today's data centre.
//   'koridor' (39.55 - 41.40) low dolly forward down the aisle between rack rows: amber LEDs blink, cables overhead,
//             cold haze; far down on the right an open rack spills warm light (the chip), a tiny engineer beside it.
//             VO "Ve bugün aynı sorunun,"
//   'cip'     (41.40 - 43.35) closer at that open rack: our chip glows on the pulled-out tray, a kraft tag "YAPAY ZEKÂ"
//             hangs from the tray on a string and swings; the camera pushes in.  VO "neden yapay zekâ için sorulduğunu."
import * as THREE from 'three';
import { card } from '/engine/src/layer.js';
import { setCam, lerp, smoother, clamp01, ramp, hangTag } from '/engine/src/kit.js';
import { kuklaCard, extra, blink } from '/engine/src/kukla.js';
import { initParts, buildChip, makeHaze, glowCard, faceCam } from './_fanus_parts.js';
import { buildDataCenter, buildOpenRack } from './_veri_parts.js';

const HALF = .85, Z0 = 3.0, OPEN_I = 16;            // rack 16 of the right row is the open one
const ZC = Z0 - (OPEN_I + .5) * .6;                 // = -6.9
let DC, OR, chip, hz, spill, eng, tagPiv, CW, warm;

export async function setup(ctx, G) {
  initParts(ctx);
  hz = makeHaze('#141b2a', .1, .9);
  DC = buildDataCenter(G, { half: HALF, z0: Z0, z1: -15, hz, seed: 3, rowL: 'A', rowR: 'B', skip: [{ side: 1, i: OPEN_I }] });
  OR = buildOpenRack(G, { half: HALF, zc: ZC, hz });
  CW = OR.chipWorld;
  chip = buildChip({ size: .15, hz }); chip.position.copy(CW); chip.position.y -= .006; chip.rotation.y = .15; G.add(chip);
  // the warm spill of the chip into the aisle: one broad soft light + a haze glow
  spill = new THREE.PointLight('#ffa848', 1, 7, 1); spill.position.set(CW.x - .75, CW.y + .7, CW.z + .2); G.add(spill);
  warm = glowCard(G, 2.4, '255,166,76', { core: .14, order: 1 }); warm.position.set(CW.x - .3, CW.y + .05, CW.z); warm.material.color.setScalar(.8);
  // a tiny engineer beside the open rack, rim-lit by the chip
  const spec = { ...extra(12, 2026), coat: '#3c4a5e', hair: { style: 'short', col: '#2a2220' }, shirt: '#cfd8e4' };
  eng = kuklaCard(G, spec, { h: 1.72, pos: [-.12, 0, ZC + .4], px: 200, order: 3 }); eng.material.color.setRGB(.5, .5, .56);
  // the kraft tag on a string from the tray handle (the card holds the string and the tag; pivot = the knot)
  tagPiv = new THREE.Group(); tagPiv.position.set(HALF - .5 - .035, 1.12 + .01, ZC + .13); G.add(tagPiv);
  const tg = card(tagPiv, .34, .3, (g, w, h) => hangTag(g, 'YAPAY ZEKÂ', w * .5, h * .68, { w: w * .92, h: w * .44, rot: -.07, ax: w * .14, ay: 1, size: w * .13 }), { px: 1300, order: 7 });
  tg.position.set(.17 - .34 * .14, -.15, 0); tg.material.color.setScalar(.95);
}


const glideK = x => .25 * x + .75 * smoother(x);
export function frame(tl, ctx, G, info) {
  const cam = ctx.cam, k = glideK(clamp01(tl / info.dur)), t = info.t, cip = info.v === 'cip';
  // 1. the camera first: everything that faces the camera below reads THIS frame's camera
  if (cip) {
    // closer: from the aisle, a little above, pushing in on the chip on the tray
    const C = CW, p0 = [C.x - .78, C.y + .4, C.z + 1.12], p1 = [C.x - .6, C.y + .3, C.z + .8];
    setCam(cam, { pos: p0.map((v, i) => lerp(v, p1[i], k)), look: [C.x - .2, C.y - .13, C.z - .05], fov: lerp(36, 33, k) });
  } else {
    // koridor: low dolly forward down the aisle
    setCam(cam, { pos: [lerp(-.12, -.05, k), lerp(.42, .46, k), lerp(2.2, .55, k)], look: [lerp(.12, .1, k), lerp(1.02, .98, k), -9], fov: 42 });
  }
  // 2. animate
  DC.update(t);
  const g = 1.15 + .05 * Math.sin(t * 5.1) + .03 * Math.sin(t * 13.7);
  chip.userData.setGlow(g, cam);
  faceCam(warm, cam);
  // the tag swings gently and faces the aisle
  tagPiv.rotation.set(.05 * Math.sin(t * 1.7), -.45 + .12 * Math.sin(t * 1.3 + .4), .07 * Math.sin(t * 2.2));
  eng.visible = !cip;
  if (!cip) {
    eng.setPose({ look: [.9, .2], blink: blink(t, 4), handR: [1.25, -2.45 + .05 * Math.sin(t * 3)], handL: [-.9, -1.25], tilt: .06, bob: .02 * Math.sin(t * 2.4), smile: .1,
      light: { side: 1, col: '255,176,90', k: .9 } });
    eng.lookAt(cam.position.x, eng.position.y, cam.position.z);
  }
  if (cip) {
    spill.intensity = .3 * g; warm.material.color.setScalar(.25);
    return { bg: '#05070c', focus: cam.position.distanceTo(CW) - .08, coc: 14, range: 1.6, nearK: 1.5, bloom: .9, bloomAt: .95, vignette: .55, grain: .02, sat: 1.03, contrast: 1.05 };
  }
  warm.material.color.setScalar(1.15); spill.intensity = 1.1 * g;
  const fd = cam.position.distanceTo(new THREE.Vector3(.4, 1.1, ZC));
  return { bg: '#05070c', focus: fd, coc: 12, range: 4, nearK: 1.2, bloom: .9, bloomAt: .95, vignette: .55, grain: .02, sat: 1.03, contrast: 1.05 };
}
