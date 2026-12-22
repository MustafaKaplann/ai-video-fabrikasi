// g02_clusius : Carolus Clusius in the Leiden university garden, 1594, bright sun (v5 chapter 1). One set, two variants:
//   bahce   (g02 56.10-58.40) medium two-shot. Clusius, old and lame, leans on his stick and points at the bed; the gardener kneels
//           behind it and loosens the soil with a trowel, then glances up at him. Name label. Voice D02.
//           Camera: the chapter's slow creep: constant speed, ~.8 %/s zoom and ~1.3 % of the width per second of slide.
//   buyutec (g06 64.15-66.40) Clusius bends over the flamed tulip with a hand lens, brows up, puzzled; the gardener behind the bed
//           scratches his head. One tiny aphid sits on the tulip's leaf (the virus's carrier; nobody knew in 1594). Voice D03b / D04.
//           Camera: a gentle push that keeps sliding right, so the whip into o01 continues the move.
// The lens is aimed screen-true: the hand target is solved every frame so the glass sits over the tulip head as the camera sees it.
import * as THREE from 'three';
import { setCam, nameLabel, lerp, clamp01, smoother, ramp } from '/engine/src/kit.js';
import { kuklaCard, blink } from '/engine/src/kukla.js';
import { buildGarden, CLUSIUS, BAHCIVAN, stick, pointer, lens, trowel, shadowAt, flutter, BED, HERO, SUN } from './_clusius_set.js';

let S, clu, gar, cluSh;
const CLU = { bahce: [-.35, 0, .2], buyutec: [-.06, 0, .1] };
const GAR = { bahce: [1.5, -.21, -1.2], buyutec: [1.0, 0, -1.32] };

export async function setup(ctx, G) {
  S = buildGarden(G);
  clu = kuklaCard(G, CLUSIUS, { h: 1.7, pos: CLU.bahce, order: 22, px: 1000 });
  gar = kuklaCard(G, BAHCIVAN, { h: 1.66, pos: GAR.bahce, order: 8, px: 800 });
  cluSh = shadowAt(G, 0, 0, .75, .24, { order: 8 });
}

// where world point P is seen on the puppet card's plane, in the puppet's R units (lean / bob undone)
const _v = new THREE.Vector3(), _d = new THREE.Vector3();
function seenOnCard(m, P, cam, pose) {
  cam.updateMatrixWorld();
  _d.set(...P).sub(cam.position).normalize();
  const k = (m.position.z - cam.position.z) / _d.z; _v.copy(cam.position).addScaledVector(_d, k);
  const h = m.userData.h, Rw = h / 7.2, feetY = m.position.y - h / 2 + .35 * Rw;
  const qx = (_v.x - m.position.x) / Rw, qy = -(_v.y - feetY) / Rw, l = -(pose.lean ?? 0);
  return [qx * Math.cos(l) - qy * Math.sin(l), qx * Math.sin(l) + qy * Math.cos(l) - (pose.bob ?? 0)];
}
const swing = (tl, dur, pad = .55) => smoother((tl + pad) / (dur + 2 * pad));   // eased glide that is still moving at the cuts

export function frame(tl, ctx, G, info) {
  const v = info.v || 'bahce', t = tl, A = (info.t0 ?? 56.1) + tl;
  clu.position.x = CLU[v][0]; clu.position.z = CLU[v][2];
  gar.position.set(GAR[v][0], GAR[v][1] + 1.66 / 2 - .35 * 1.66 / 7.2, GAR[v][2]);
  cluSh.position.set(CLU[v][0] + .22, .004, CLU[v][2] + .1);
  S.bird.position.y = 1.81 + Math.abs(Math.sin(A * 5.2)) * .03 * (Math.sin(A * 1.3) > .3 ? 1 : 0);
  let cam, focusAt;

  if (v === 'bahce') {
    // ---- Clusius: leans on the stick, raises his pointing hand toward the bed, two small instructive jabs, a nod
    const pt = smoother(ramp(t, -.05, .5));
    const jab = Math.sin(clamp01((t - .85) / 1.0) * Math.PI * 2) * ramp(t, .85, 1.0);
    const lean = -.045 + .01 * Math.sin(t * 1.7), bob = .014 * Math.sin(t * 2.3);
    clu.setPose({
      lean, bob, tilt: .06 + .03 * Math.sin(t * 1.4) + .04 * Math.max(0, jab),
      handL: [-1.25, -1.78], holdL: stick(lean, bob, -1.66),
      handR: [lerp(1.0, 2.15, pt) + jab * .07, lerp(-1.45, -3.15, pt) + jab * .07], holdR: pt > .2 ? pointer(.08 + jab * .06) : undefined,
      look: [lerp(.45, .9, pt), lerp(.1, .42, pt)], brow: .3 + .15 * Math.max(0, jab), smile: .35, blink: blink(A, 4),
      light: { side: -1, col: SUN, k: .35 },
    });
    // ---- gardener: kneels behind the bed, works the soil with the trowel, glances up at Clusius and nods
    const up = smoother(ramp(t, 1.25, 1.55)) * (1 - smoother(ramp(t, 2.05, 2.35)));
    const dig = t * 7.2, dk = 1 - up * .8;
    gar.setPose({
      noLegs: true, lean: .05 + .015 * Math.sin(t * 1.9), bob: .02 * Math.sin(dig) * dk, tilt: lerp(.1, -.06, up),
      handR: [.6 + .16 * Math.cos(dig) * dk, -2.2 + .13 * Math.sin(dig) * dk], holdR: trowel(1.2 + .25 * Math.sin(dig) * dk),
      handL: [-.88, -2.12],
      look: [lerp(-.25, -.95, up), lerp(.75, -.2, up)], brow: lerp(0, .35, up), smile: lerp(.25, .55, up), blink: blink(A, 6),
      light: { side: -1, col: SUN, k: .3 },
    });
    // ---- the butterfly crosses above the bed, right to left
    S.butterfly.g.visible = true;
    flutter(S.butterfly, A, tt => { const k = (tt - 56.1) / 2.3; return [lerp(3.3, 1.9, k), 1.3 + .07 * Math.sin(k * 5), lerp(-.6, -.8, k)]; });
    // ---- camera: constant-speed creep (reads as a still camera)
    cam = { pos: [.42 + .04 * tl, 1.2, 3.15], look: [.42 + .04 * tl, .8, -.6], fov: 30 * (1 - .008 * tl) };
    focusAt = [CLU[v][0], .8, CLU[v][2]];
  } else {
    // ---- camera first (the lens aim depends on it): a gentle push, sliding right into the whip
    const k = swing(tl, info.dur ?? 2.25);
    cam = { pos: [lerp(.42, .58, k), lerp(1.16, 1.08, k), lerp(2.45, 2.08, k)], look: [lerp(.28, .44, k), lerp(.68, .66, k), -.35], fov: lerp(29, 28, k) };
    setCam(ctx.cam, cam);
    // ---- Clusius bends over the flamed tulip, the lens comes up over its head; brows up, a puzzled tilt
    const bend = smoother(ramp(t, -.25, .6)), lift = smoother(ramp(t, -.15, .55)), magK = smoother(ramp(t, .35, .7));
    const puzz = smoother(ramp(t, 1.05, 1.45));
    const lean = lerp(.05, .15, bend) + .006 * Math.sin(t * 1.6), bob = .01 * Math.sin(t * 2.1);
    const base = { lean, bob };
    const head = [HERO.x + .005, BED.h + .3, HERO.z];                     // the tulip head (world)
    const L = seenOnCard(clu, head, ctx.cam, base);
    const ang = lerp(-.35, -.62, lift) + .04 * puzz, reach = .52 + .5;
    const trem = .025 * Math.sin(t * 13) * lift;
    const lensHand = [L[0] - Math.cos(ang) * reach, L[1] - Math.sin(ang) * reach + trem];
    const handR = [lerp(1.05, lensHand[0], lift), lerp(-1.5, lensHand[1], lift)];
    clu.setPose({
      lean, bob, tilt: lerp(.02, .13, bend) - .09 * puzz + .02 * Math.sin(t * 1.3),
      handL: [-1.18, -1.8], holdL: stick(lean, bob, -1.55),
      handR, holdR: lens(ang, magK),
      look: [lerp(.5, .8, bend), lerp(.3, .85, bend) - .25 * puzz], brow: lerp(.2, 1, ramp(t, .3, .6)), wide: t > .45,
      smile: lerp(.25, -.3, ramp(t, .35, .75)), mouth: .14 * smoother(ramp(t, .9, 1.15)), blink: t > .45 ? 0 : blink(A, 4),
      light: { side: -1, col: SUN, k: .18 },
    });
    // ---- gardener behind the bed: scratches under his hat brim, brows knitted, trowel hanging in the other hand
    const sc = smoother(ramp(t, .2, .5)), osc = Math.sin(t * 21) * sc;
    gar.setPose({
      lean: -.03 + .01 * Math.sin(t * 1.7), bob: .012 * Math.sin(t * 2.4), tilt: -.1 * sc + .02 * osc,
      handR: [lerp(.95, .72, sc) + .06 * osc, lerp(-1.55, -4.62, sc) + .05 * Math.sin(t * 21 + 1.3) * sc],
      handL: [-.98, -1.35], holdL: trowel(1.45),
      look: [-.55, .55], brow: lerp(0, -.6, sc), smile: lerp(.2, -.3, sc), blink: blink(A, 6),
      light: { side: -1, col: SUN, k: .3 },
    });
    S.butterfly.g.visible = true;
    flutter(S.butterfly, A, tt => { const k = (tt - 64.15) / 2.25; return [lerp(1.75, 1.35, k), 1.02 + .05 * Math.sin(k * 6), -1.05]; });
    focusAt = [HERO.x - .05, .62, (HERO.z + CLU[v][2]) / 2];
  }
  setCam(ctx.cam, cam);
  const focus = Math.hypot(cam.pos[0] - focusAt[0], cam.pos[1] - focusAt[1], cam.pos[2] - focusAt[2]);
  return { bg: '#9cc6e6', focus, coc: v === 'bahce' ? 11 : 12, range: v === 'bahce' ? 4.5 : 3.2, nearK: 1.5, bloom: .3, bloomAt: 1.15,
    vignette: .8, vigSize: 1.05, sat: 1.18, contrast: 1.0, grain: .02,
    lift: v === 'bahce' ? [.03, .03, .035] : [.05, .05, .056], gain: v === 'bahce' ? [1.04, 1.04, 1.03] : [1.05, 1.05, 1.04] };
}

export function overlay(g, tl, ctx, info) {
  if ((info.v || 'bahce') === 'bahce') nameLabel(g, 'Carolus Clusius', 'BOTANİKÇİ · LEIDEN', 84, 84, tl - .12, { side: 'left' });
}

export const CUES = [{ t: .42, k: 'cam', v: 'buyutec' }];
