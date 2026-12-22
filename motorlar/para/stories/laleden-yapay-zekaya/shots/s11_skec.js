// s11_skec : SKIT (22.90-26.35), medium two-shot at the same tavern table. The set stays, the gag is in the characters.
// All acting is keyed to ABSOLUTE film time (info.t0 + tl), so a retimed shot start does not move the lip sync.
// Camera reads as still: a slow pan (~8 px/s) and a .35 %/s fov creep, constant speed.
//   K01 buyer  "Bu bir kâğıt mı?"  23.45-24.37  (below: t = absolute - 23.10, so K01 = .35-1.27)   holds the contract up, puzzled, scratches his head
//   K02 seller "Hayır efendim."    24.72-25.46  (rel 1.62-2.36)  wags a finger
//               "Bu bir ev."        25.82-26.21  (rel 2.72-3.11)  grand gesture, both arms open
//   the waiter behind, wiping a mug, stops and raises his brows; the buyer ends dazzled.
import * as THREE from 'three';
import { setCam, camLerp, lerp, clamp01, smoother, ramp } from '/engine/src/kit.js';
import { kuklaCard, CAST, extra, talk, blink } from '/engine/src/kukla.js';
import { buildTavern, addExtra, tickTavern, crowdPose, contract, oneFinger, openHand, tankard, rag, falloff, WARM } from './_meyhane_set.js';

let S, seller, buyer, waiter;
const SELLER = [.02, 0, -1.08], BUYER = [1.5, 0, -.9], WAITER = [.78, 0, -1.9];
const K01 = [.35, 1.05], K02a = [1.62, 2.27], K02b = [2.72, 3.17];   // v6: ends fit the AI Studio phrases (v5: 1.27, 2.36, 3.11)

export async function setup(ctx, G) {
  S = buildTavern(G, { lx: .78, fg: false });
  for (const [x, z, sd] of [[-.85, -1.02, 7], [-1.6, -.98, 4], [2.38, -.97, 9], [2.95, -1.02, 2]]) addExtra(S, sd, { x, z, sit: true, h: 1.72 + (sd % 3) * .03 });
  for (const [x, z, sd] of [[-1.25, -1.8, 5], [2.15, -1.85, 13]]) addExtra(S, sd, { x, z, sit: false, h: 1.74, order: 18 });
  waiter = kuklaCard(G, CAST.garson, { h: 1.74, pos: WAITER, order: 19, px: 700 });
  seller = kuklaCard(G, CAST.satici, { h: 1.8, pos: SELLER, order: 21, px: 800 });
  buyer = kuklaCard(G, CAST.alici, { h: 1.74, pos: BUYER, order: 21, px: 800 });
  S.props.paper.visible = false;                     // the contract is in the buyer's hand now
}

const ACT0 = 23.10;                                  // acting clock origin (absolute s); t below = absolute - ACT0
export function frame(tl, ctx, G, info) {
  const A = (info.t0 ?? 22.9) + tl, t = A - ACT0;      // t is negative for the first .2 s of the shot
  tickTavern(S, A);
  const skinB = CAST.alici.skin, skinS = CAST.satici.skin;
  // ---- buyer: paper up in the left hand, right hand scratches under the hat brim; then turns to the seller; ends dazzled
  const lift = smoother(ramp(t, -.18, .32));
  const turn = smoother(ramp(t, .7, 1.1));            // from the paper to the seller
  const dazzle = smoother(ramp(t, 2.8, 3.1));
  const scratch = ramp(t, .2, .45) * (1 - ramp(t, 1.35, 1.6));
  const wave = Math.sin(t * 7) * .05 * (t < 1.3 ? 1 : 0);
  const bp = {
    sit: true, lean: lerp(-.02, -.09, turn) + Math.sin(t * 1.6) * .01 - .04 * dazzle, bob: Math.sin(t * 2.4) * .02,
    handL: [lerp(-.9, -1.45, lift) - .1 * turn, lerp(-2.0, -3.05, lift) + wave], holdL: contract(lerp(-.25, -.12, turn) + wave * .6),
    handR: scratch > 0 ? [lerp(.95, 1.12, scratch), lerp(-2.1, -4.45, scratch) + Math.sin(t * 22) * .05 * scratch] : [lerp(.9, .75, dazzle), lerp(-2.1, -2.6, dazzle)],
    look: [lerp(-1, -.9, turn), lerp(.2, -.35, turn)], brow: lerp(-.45, .75, ramp(t, .5, .8)) * (1 - dazzle) + .9 * dazzle, tilt: lerp(.14, .06, turn) - .1 * dazzle, bend: -1,
    smile: lerp(-.6, -.45, turn) * (1 - dazzle) + .75 * dazzle, mouth: talk(t, ...K01, 2), blink: blink(t + 23, 8), wide: dazzle > .4 || (t > 1.62 && t < 1.95),
    light: { side: -1, col: WARM, k: .5 },
  };
  if (t > 2.95) bp.eyes = undefined;
  buyer.setPose(bp);
  // ---- seller: sly listen, finger wag on "Hayır efendim", both arms open on "Bu bir ev."
  const wag = ramp(t, 1.45, 1.65) * (1 - ramp(t, 2.4, 2.6));
  const grand = smoother(ramp(t, 2.55, 2.85));
  const sp = {
    lean: .03 * Math.sin(t * 1.2) + lerp(0, .05, wag) - .03 * grand, bob: Math.sin(t * 2.2) * .02,
    handR: grand > 0 ? [lerp(.9, 2.0, grand), lerp(-2.6, -4.0, grand)] : [lerp(.9, 1.35, wag), lerp(-2.2, -3.75, wag)],
    handL: grand > 0 ? [lerp(-.75, -1.95, grand), lerp(-2.0, -3.9, grand)] : [-.75, -2.0],
    holdR: grand > .3 ? openHand(skinS, .55 * grand, grand) : wag > .3 ? oneFinger(skinS, Math.sin(t * 15) * .32 * wag) : undefined,
    holdL: grand > .3 ? openHand(skinS, -.55 * grand, grand) : undefined,
    look: [lerp(.7, .9, wag) * (1 - grand) + .1 * grand, -.1 - .3 * grand], smile: .55 + .2 * grand, brow: -.35 + .5 * grand,
    mouth: talk(t, ...K02a, 4) + talk(t, ...K02b, 5), eyes: t > 2.9 ? 'happy' : undefined, blink: blink(t + 23, 3), tilt: -.08 * grand, bend: -1,
    light: { side: 1, col: WARM, k: .45 },
  };
  seller.setPose(sp);
  // ---- waiter: wipes a mug in circles, stops dead on "Bu bir ev.", brows up, looks at us
  const stop = smoother(ramp(t, 2.75, 2.95));
  const wipeA = t * 9;
  const mugAt = [-.5, -1.95];
  waiter.material.color.setScalar(.82);
  waiter.setPose({
    handL: mugAt, holdL: tankard,
    handR: [lerp(mugAt[0] + .5 + Math.cos(wipeA) * .16, .95, stop), lerp(mugAt[1] - .38 + Math.sin(wipeA) * .14, -1.75, stop)], holdR: rag,
    look: [lerp(.6, 0, stop), lerp(.3, 0, stop)], brow: lerp(0, 1, stop), wide: stop > .5, smile: lerp(.35, -.1, stop),
    blink: stop > .5 ? 0 : blink(t + 23, 5), bob: Math.sin(t * 2) * .02, tilt: .04 * Math.sin(t * 1.3) - .06 * stop,
    light: { side: 0, col: WARM, k: .6 },
  });
  // ---- the crowd watches the two
  for (const m of S.extras) {
    const b = m.userData.base, k = falloff(b.x, 1, b.z, [.75, 1.1, -1.0], 2.2, .45);
    m.material.color.setScalar(k);
    m.setPose(crowdPose(m, t + 23, { tx: .75, lean: .06, light: .8 * k, lookY: -.1, extraPose: t > 2.9 ? { smile: .5, brow: .5 } : undefined }));
  }
  // ---- camera: reads as still. Fixed position; the aim pans left at a constant ~8 px/s and the fov creeps .35 %/s
  const cam = { pos: [.8, 1.29, 2.15], look: [.8 - .013 * tl, .99, -1], fov: 33.6 * (1 - .0035 * tl) };
  setCam(ctx.cam, cam);
  const focus = Math.hypot(cam.pos[0] - .75, cam.pos[1] - 1.05, cam.pos[2] + 1.0);
  return { bg: '#07050a', focus, coc: 7, range: 2.4, nearK: 1.6, bloom: .6, bloomAt: .95, vignette: .55, vigSize: .95, sat: 1.04, contrast: 1.06, grain: .025, lift: [.008, .01, .026] };
}

// cues at ABSOLUTE times, converted to the shot start story.js gives us (CUES may be a function of the shot)
const CUE_ABS = [{ t: 22.98, k: 'kagit' }, { t: 24.05, k: 'kagit' }, { t: 25.72, k: 'el' }];
export const CUES = s => CUE_ABS.map(c => ({ ...c, t: +(c.t - s.t0).toFixed(3) }));
