// s02_fanus (3.75 - 5.70): the glass dome on the tavern table, the tulip bulb inside on a velvet cushion, glowing amber.
// The camera half-orbits ~68 degrees around the dome while it pushes in. VO "bir lale soğanı satıyor." / "Anlatılana göre"
import * as THREE from 'three';
import { setCam, lerp, smoother, clamp01, ramp } from '/engine/src/kit.js';
import { initParts, buildTavern, buildBulbDome } from './_fanus_parts.js';

export const CUES = [{ t: .06, k: 'parilti' }];
let T, D;

export async function setup(ctx, G) {
  initParts(ctx);
  T = buildTavern(G, {});
  D = buildBulbDome(G, { gapAz: -.62 });
}

// camera: azimuth -38 -> +30 deg around the dome (x = sin, z = cos), radius 2.6 -> 1.95; a linear share so it never stops
const glide = x => .22 * x + .78 * smoother(x);
export function frame(tl, ctx, G, info) {
  const k = glide(clamp01(tl / info.dur));
  const az = THREE.MathUtils.degToRad(lerp(-38, 30, k)), R = lerp(2.6, 1.95, k), y = lerp(.66, .5, k);
  setCam(ctx.cam, { pos: [Math.sin(az) * R, y, Math.cos(az) * R], look: [lerp(-.03, .02, k), lerp(.4, .33, k), 0], fov: 30 });
  // the glow swells in at the start ('parilti'), then breathes
  const glow = lerp(.55, 1, smoother(ramp(tl, 0, .55))) * (1 + .04 * Math.sin(info.t * 5.1));
  D.setGlow(glow, ctx.cam); D.update(info.t);
  T.update(tl, ctx.cam, info.t);
  return { bg: '#0a0605', focus: ctx.cam.position.distanceTo(D.center), coc: 15, range: 2.0, nearK: 1.5, bloom: .85, bloomAt: .95, vignette: .55, vigSize: 1, grain: .02, sat: 1.04, contrast: 1.04 };
}
