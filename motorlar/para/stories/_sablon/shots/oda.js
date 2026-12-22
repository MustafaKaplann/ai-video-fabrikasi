// oda.js : the template's one set. A dark back room, a table, ONE warm glowing object (the hero), two puppets.
// Copy it, rename it and build your own set; the sample film's shots (stories/laleden-yapay-zekaya/shots/) go much further.
//   'genis' : medium-wide two-shot, slow push toward the glow; the seller talks, then the buyer
//   'yakin' : closer on the buyer, slow slide, name label
// World units ~ metres: floor y 0, back wall z -2.4, table top y .5 at z -.29 .. -.91, puppets stand at z -1.05.
// A puppet card of h 1.75 is about 1.25 tall without its hat (head radius = h / 7.2), so tables sit low (the sample: .5).
// Cards do not take three.js lights: the light is PAINTED (a warm falloff on the wall and floor, a rim on the puppets).
import { card, lerp, smoother, clamp01, ramp } from '/engine/src/layer.js';
import { PAL, glowTex, woodTex, paperTex, bulbPaint, candlePaint, nameLabel, hangTag, setCam } from '/engine/src/kit.js';
import { kuklaCard, CAST, talk, blink } from '/engine/src/kukla.js';

export const CUES = [{ t: .1, k: 'parilti', v: 'genis' }];
let A, B, halo, hero;
const GLOW = [0, .76, -.6];          // the hero's centre
const warm = (g, w, h, cx, cy, r, a) => {   // a painted pool of the hero light
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, `rgba(255,182,72,${a})`); gr.addColorStop(1, 'rgba(255,182,72,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
};

export async function setup(ctx, G) {
  // back wall: dark plaster, a warm pool behind the hero, a timber post on each side
  card(G, 10, 4.4, (g, w, h) => {
    paperTex(g, w, h, { seed: 7, base: '#2e221d', edge: .7, stains: 12 });
    warm(g, w, h, w * .5, h * .72, w * .32, .42);
    g.fillStyle = PAL.woodDark; g.fillRect(w * .16, 0, w * .035, h); g.fillRect(w * .8, 0, w * .035, h);
  }, { pos: [0, 2.2, -2.4], px: 110, order: 1 });
  // floor: planks, lit under the table
  card(G, 10, 6, (g, w, h) => {
    woodTex(g, w, h, { seed: 3, base: '#2a1a10', planks: 12, vertical: true });
    warm(g, w, h, w * .5, h * .3, w * .3, .3);
  }, { pos: [0, 0, .2], rot: [-Math.PI / 2, 0, 0], px: 90, order: 0 });
  // the two puppets behind the table (cards are drawn by renderOrder: people above the wall, below the table)
  const lit = side => ({ side, col: '255,182,72', k: .85 });
  A = kuklaCard(G, CAST.satici, { h: 1.75, pos: [-.85, 0, -1.05], order: 20 });
  B = kuklaCard(G, CAST.alici, { h: 1.75, pos: [.85, 0, -1.05], order: 20 });
  A.userData.light = lit(1); B.userData.light = lit(-1);
  // table: top and front
  card(G, 3.2, .62, (g, w, h) => { woodTex(g, w, h, { seed: 5, base: '#5a3a24', planks: 3 }); warm(g, w, h, w * .5, h * .5, w * .3, .5); },
    { pos: [0, .5, -.6], rot: [-Math.PI / 2, 0, 0], px: 200, order: 22 });
  card(G, 3.2, .5, (g, w, h) => { woodTex(g, w, h, { seed: 6, base: '#3a2414', planks: 1 }); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h * .85, w, h * .15); },
    { pos: [0, .25, -.29], px: 200, order: 23 });
  // a candle at the side (a second, weaker light) and the hero: the glowing bulb with an additive halo
  card(G, .22, .5, (g, w, h) => candlePaint(g, w, h, 0), { pos: [-1.2, .75, -.55], px: 400, order: 24 });
  hero = card(G, .42, .5, (g, w, h) => bulbPaint(g, w, h, { glow: 1 }), { pos: GLOW, px: 500, order: 25 });
  hero.material.color.setScalar(1.25);          // above 1 so the bloom picks it up
  halo = card(G, 2.6, 2.6, (g, w, h) => glowTex(g, w, h, '255,182,72', .2), { pos: [GLOW[0], GLOW[1], GLOW[2] - .05], add: true, order: 26 });
}

// camera: a linear share plus smootherstep, so the move never stops
const glide = x => .25 * x + .75 * smoother(x);
export function frame(tl, ctx, G, info) {
  const k = glide(clamp01(tl / info.dur)), t = info.t;
  const yakin = info.v === 'yakin';
  if (yakin) setCam(ctx.cam, { pos: [lerp(1.5, 1.2, k), 1.2, lerp(2.2, 2.05, k)], look: [lerp(.65, .8, k), .95, -1.0], fov: 30 });
  else setCam(ctx.cam, { pos: [lerp(-.25, .05, k), lerp(1.3, 1.22, k), lerp(4.9, 4.1, k)], look: [0, .85, -.8], fov: 32 });
  // the glow swells in, then breathes
  const glow = (yakin ? 1 : lerp(.45, 1, smoother(ramp(tl, 0, .6)))) * (1 + .05 * Math.sin(t * 5.1));
  halo.material.opacity = .75 * glow; hero.material.color.setScalar(.9 + .4 * glow);
  // acting: the seller speaks first, then the buyer (talk = mouth movement while a line plays)
  const aTalk = yakin ? [-1, -1] : [.3, 1.5], bTalk = yakin ? [.25, 1.5] : [1.7, 3.0];
  A.setPose({ mouth: talk(t, info.t0 + aTalk[0], info.t0 + aTalk[1], 1), blink: blink(t, 2), look: [.3, 0], smile: .3, light: A.userData.light, bob: .02 * Math.sin(t * 1.7) });
  B.setPose({ mouth: talk(t, info.t0 + bTalk[0], info.t0 + bTalk[1], 4), blink: blink(t, 5), look: [-.3, 0], brow: .4, light: B.userData.light, bob: .02 * Math.sin(t * 1.9 + 1) });
  return { bg: '#07050a', focus: ctx.cam.position.distanceTo(B.position), coc: 9, range: 2.4, nearK: 1.5, bloom: .85, bloomAt: .95, vignette: .55, grain: .02, sat: 1.04, contrast: 1.04 };
}

export function overlay(g, tl, ctx, info) {
  if (info.v === 'yakin') nameLabel(g, 'Alıcı', 'HAARLEM · 1637', 1180, 840, tl - .2, { side: 'right' });
  else hangTag(g, 'ŞUBAT 1637', 1600, 190, { w: 380, h: 120, ax: 1630, ay: -10, rot: .05 });
}
