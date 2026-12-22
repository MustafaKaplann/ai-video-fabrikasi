// s19_sonen_isik (50.00 - 51.40): silence after the failed auction. Extreme close-up of the same bulb in the same dome,
// on the auction's dark wood (a gavel lies in the foreground). Its glow dies over ~1 s with a last flicker, the camera
// pulls back a little, the frame ends nearly dark right before the chapter card.
import * as THREE from 'three';
import { setCam, lerp, smoother, clamp01, ramp } from '/engine/src/kit.js';
import { initParts, buildTavern, buildBulbDome, toon, ink } from './_fanus_parts.js';

export const CUES = [{ t: 0, k: 'sonme' }, { t: 0, k: 'saat' }, { t: 1.0, k: 'saat' }];
let T, D;

export async function setup(ctx, G) {
  initParts(ctx);
  T = buildTavern(G, { patrons: false, props: false });
  T.amb.intensity = .32; T.key.intensity = .35; T.rim.intensity = 1.5;
  D = buildBulbDome(G, { tag: false, gapAz: -.55 });
  // the auctioneer's gavel lying on the wood in front, left
  const wood = toon('#6a3e20'), dark = toon('#2e1a0c');
  const gv = new THREE.Group(); gv.position.set(-.36, 0, .62); gv.rotation.y = .5; G.add(gv);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .16, 18), wood); head.rotation.z = Math.PI / 2; head.position.y = .045; gv.add(head); ink(head, 3);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.048, .048, .014, 18), dark); b.rotation.z = Math.PI / 2; b.position.set(s * .06, .045, 0); gv.add(b); }
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(.012, .015, .34, 10), wood); hd.rotation.x = Math.PI / 2; hd.position.set(0, .02, .17); hd.rotation.z = .06; gv.add(hd); ink(hd, 3);
}

// the dying glow: a falling curve with a sputter and one last flicker
const KEYS = [[0, 1], [.16, .9], [.34, .62], [.42, .27], [.5, .52], [.58, .4], [.72, .16], [.8, .04], [.85, .13], [.91, .015], [1.0, 0]];
function dying(t) {
  if (t <= 0) return 1; if (t >= 1) return 0;
  let i = 0; while (KEYS[i + 1][0] < t) i++;
  const [a, va] = KEYS[i], [b, vb] = KEYS[i + 1];
  return lerp(va, vb, smoother((t - a) / (b - a)));
}

export function frame(tl, ctx, G, info) {
  const k = clamp01(tl / info.dur), e = .3 * k + .7 * smoother(k);
  const az = lerp(-.2, -.08, e), R = lerp(.98, 1.24, e), c = D.center;
  setCam(ctx.cam, { pos: [Math.sin(az) * R, lerp(c.y + .05, c.y + .1, e), Math.cos(az) * R], look: [c.x, c.y + .015, c.z], fov: 26 });
  const g = dying(tl / 1.05);
  D.setGlow(g, ctx.cam);
  T.update(tl, ctx.cam, info.t);
  // the back candles sink too, the frame fades toward black before the chapter card
  return { bg: '#050302', focus: ctx.cam.position.distanceTo(c), coc: 18, range: 1.1, nearK: 1.6,
    bloom: lerp(.35, .9, g), bloomAt: .95, vignette: lerp(.55, .75, k), vigSize: 1, grain: .02, sat: lerp(.85, 1.04, g), contrast: 1.04,
    fade: .93 * smoother(ramp(tl, .95, 1.4)) };
}
