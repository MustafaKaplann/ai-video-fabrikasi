// s09_fanus_cip (17.50 - 20.80): THE HOOK'S SIGNATURE SHOT.
//   A 0 - 1.6   the dome on the 1637 table, the camera pushes slowly into the glowing bulb  (VO "Yaklaşık dört yüz yıl sonra,")
//   1.62 - 1.93 the glow floods the screen (warm flood + flash, peak at SW = the swap), clears by 19.43: ~0.31 s
//   B SW - 3.3  the SAME dome on a steel pedestal holds our AI chip; the camera pulls back and reveals a dark data centre
//               (cold blue-steel racks, amber LEDs, haze), the chip the one warm light   (VO "aynı ışık yine yanıyor.")
import * as THREE from 'three';
import { setCam, lerp, smoother, clamp01, ramp } from '/engine/src/kit.js';
import { initParts, buildTavern, buildBulbDome, buildDome, buildPlinth, buildChip, toon, ink, makeHaze, glowCard, faceCam } from './_fanus_parts.js';
import { buildDataCenter } from './_veri_parts.js';

const SW = 1.785;                    // the swap, at the flash peak (between frames 19.267 and 19.300)
const F0 = 1.62, F1 = 1.93;          // flood rises from F0 (19.12) to SW (19.285), clears by F1 (19.43)
export const CUES = [{ t: 1.55, k: 'parilti' }, { t: 2.02, k: 'cam' }];
const BX = 60;                       // set B sits far away so the two sets' point lights never mix
let A, B, TA, DA, dB, chip, DC, hzB, chipC, spill, flood;

export async function setup(ctx, G) {
  initParts(ctx);
  // ---- set A: the tavern
  A = new THREE.Group(); G.add(A);
  TA = buildTavern(A, {});
  DA = buildBulbDome(A, { gapAz: -.75 });
  // the flood: a warm additive sheet just in front of the lens (both sides of the swap share it, so the peak is one cream)
  flood = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffd49a', transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false }));
  flood.renderOrder = 999; flood.frustumCulled = false; G.add(flood);
  // ---- set B: the data centre
  B = new THREE.Group(); B.position.x = BX; G.add(B);
  hzB = makeHaze('#141b2a', .11, .9);
  DC = buildDataCenter(B, { half: 1.3, z0: 2.6, z1: -12.4, hz: hzB, seed: 9, rowL: 'C', rowR: 'D' });
  // the steel pedestal
  const steel = toon('#5c6678', { rim: { value: new THREE.Color('#a8bcd8').multiplyScalar(.3) }, hz: hzB });
  const col = new THREE.Mesh(new THREE.BoxGeometry(.5, 1.0, .5), steel); col.position.y = .5; B.add(col); ink(col, 3, { hz: hzB });
  const capT = new THREE.Mesh(new THREE.BoxGeometry(.6, .04, .6), steel); capT.position.y = 1.02; B.add(capT); ink(capT, 3, { hz: hzB });
  const foot = new THREE.Mesh(new THREE.BoxGeometry(.62, .05, .62), steel); foot.position.y = .025; B.add(foot); ink(foot, 3, { hz: hzB });
  const plB = buildPlinth({ col: '#1a1d24', steel: true, hz: hzB }); plB.position.y = 1.04; B.add(plB);
  dB = buildDome({ hz: hzB }); dB.position.y = 1.04 + plB.userData.top - .004; B.add(dB);
  // a small black wedge riser: the chip lies on it at 40 degrees, its face toward +Z and up
  const blk = toon('#16181e', { rim: { value: new THREE.Color('#8fa4c8').multiplyScalar(.35) }, hz: hzB });
  const y0 = 1.04 + plB.userData.top, cs = .24, tilt = .7;
  const base = new THREE.Mesh(new THREE.BoxGeometry(.3, .035, .3), blk); base.position.set(0, y0 + .0175, -.02); B.add(base); ink(base, 2.5, { hz: hzB });
  const c = Math.cos(tilt) * cs * .5, h = Math.sin(tilt) * cs;
  const tri = new THREE.Shape([new THREE.Vector2(c, 0), new THREE.Vector2(-c, 0), new THREE.Vector2(-c, h)]);
  const wg = new THREE.ExtrudeGeometry(tri, { depth: cs * .86, bevelEnabled: false }); wg.translate(0, 0, -cs * .43); wg.rotateY(-Math.PI / 2);
  const wedge = new THREE.Mesh(wg, blk); wedge.position.set(0, y0 + .035, -.02); B.add(wedge); ink(wedge, 2.5, { hz: hzB });
  chip = buildChip({ size: cs, hz: hzB });
  chip.rotation.x = tilt; chip.position.set(0, y0 + .035 + h / 2 + .004, -.02); B.add(chip);
  chipC = new THREE.Vector3(BX, y0 + .035 + h / 2 + .03, .0);
  // the warm spill of the chip on the racks and floor (broad, soft)
  spill = new THREE.PointLight('#ffa848', 0, 7, 1); spill.position.set(0, y0 + .3, .3); B.add(spill);
}

const sm = smoother;
export function frame(tl, ctx, G, info) {
  const cam = ctx.cam, inA = tl < SW;
  A.visible = inA; B.visible = !inA;
  let fl = 0, bloom = .85, look;
  if (inA) {
    // push: slow first, then into the light (ease-in), a little orbit so it is never a flat zoom
    const k = clamp01(tl / SW), e = .35 * k + .65 * Math.pow(k, 2.1);
    const az = lerp(.32, .06, e), R = lerp(2.4, .72, e), y = lerp(.62, .32, e);
    const tgt = DA.center;
    setCam(cam, { pos: [Math.sin(az) * R, y, Math.cos(az) * R], look: [lerp(0, tgt.x, e), lerp(.36, tgt.y + .01, e), 0], fov: lerp(30, 21, e) });
    const g = (1 + .04 * Math.sin(info.t * 5.1)) * (1 + 2.6 * Math.pow(sm(ramp(tl, 1.48, SW)), 1.6));
    DA.setGlow(g, cam); DA.update(info.t); TA.update(tl, cam, info.t);
    fl = Math.pow(sm(ramp(tl, F0, SW)), 1.4);
    bloom = lerp(.85, 1.7, sm(ramp(tl, 1.5, SW)));
    look = { bg: '#0a0605', focus: cam.position.distanceTo(tgt), coc: lerp(12, 16, e), range: lerp(2, 1.2, e), nearK: 1.5, vignette: .55, sat: 1.04, contrast: 1.04 };
  } else {
    // pull back: fast under the flash, slowing, never stopping
    const x = clamp01((tl - SW) / (info.dur - SW)), e = .82 * (1 - Math.pow(1 - x, 2.3)) + .18 * x;
    const p0 = [BX, chipC.y + .1, chipC.z + .72], p1 = [BX + .42, 1.64, 2.6];
    const l0 = [BX, chipC.y, chipC.z], l1 = [BX - .03, 1.26, -.5];
    setCam(cam, { pos: p0.map((v, i) => lerp(v, p1[i], e)), look: l0.map((v, i) => lerp(v, l1[i], e)), fov: lerp(22, 30, e) });
    const g = 1.15 + 2.2 * Math.exp(-(tl - SW) * 13) + .05 * Math.sin(info.t * 5.1);
    chip.userData.setGlow(g, cam); dB.userData.setWarm(.45);
    spill.intensity = .6 * g;
    DC.update(info.t, lerp(.6, 1, sm(ramp(tl, SW, SW + .5))));
    fl = 1 - sm(ramp(tl, SW, F1));
    bloom = lerp(1.7, .95, sm(ramp(tl, SW, F1 + .02)));
    hzB.k.value = .9;
    look = { bg: '#05070c', focus: cam.position.distanceTo(chipC), coc: lerp(14, 9, e), range: lerp(1.2, 3.5, e), nearK: 1.4, vignette: .55, sat: 1.02, contrast: 1.05 };
  }
  // flood + flash: cream at the peak on both sides of the cut
  flood.visible = fl > .001;
  if (flood.visible) {
    const fw = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
    flood.position.copy(cam.position).addScaledVector(fw, .3); flood.quaternion.copy(cam.quaternion);
    flood.material.color.set('#ffd49a').multiplyScalar(.62 * fl);
  }
  return { ...look, flash: .58 * Math.pow(fl, 1.3), bloom, bloomAt: .95, grain: .02, vigSize: 1, vignette: lerp(look.vignette, .2, fl) };
}
