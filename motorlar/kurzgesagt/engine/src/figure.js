// figure.js : people (and a cat) in the flat-vector look.
// Read off the reference: a big rounded head, hair as one solid shape, eyes as dark ovals set wide apart, short thick
// brows, cheeks as soft ovals, no nose line (at most a small darker pill), limbs as pills with no outline, mitten hands.
// Skin is not skin-coloured: it takes a colour from the scene's palette, with a shadow that leans to the ink colour.
// A figure is drawn in its own units: the head is 100 wide, the origin is the base of the neck.
import { P, fill, stroke, solid, clipTo, mix, rgba, dark, lite, TAU, clamp } from './kit.js';

export const SKIN = { skin: '#ff8f8f', hair: '#2a1470', top: '#3fe0b5', bottom: '#4b5bff', shoe: '#1b0f52', cheek: '#ff4f8b', eye: '#2a0f5c' };

// two-bone arm or leg: where the elbow (knee) goes for a root, a target and two lengths. bend = +1 or -1 picks the side.
export function ik(ax, ay, bx, by, l1, l2, bend = 1) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); const m = l1 + l2 - .01;
  if (d > m) { bx = ax + dx * m / d; by = ay + dy * m / d; dx = bx - ax; dy = by - ay; d = m; }
  d = Math.max(d, Math.abs(l1 - l2) + .01);
  const a = Math.atan2(dy, dx), c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), e = a + bend * Math.acos(c);
  return { ex: ax + l1 * Math.cos(e), ey: ay + l1 * Math.sin(e), hx: bx, hy: by };
}
// a limb: one bent pill. The bend is a curve, not a corner.
function limb(g, ax, ay, j, w, c) { stroke(g, q => { q.moveTo(ax, ay); q.quadraticCurveTo(j.ex, j.ey, j.hx, j.hy); }, c, w); }

// head: o = { c (palette), look [x, y] in -1..1, blink 0..1 (1 = shut), mouth 'smile' | 'flat' | 'o' | 'open' | 'small',
//             brow -1..1 (above 0 = raised with the inner ends up: surprised; below 0 = lowered, inner ends down: cross), hair 'short' | 'bob' | 'bun' | 'none', tilt (rad), light [dx, dy] }
export function head(g, x, y, o = {}) {
  const c = { ...SKIN, ...(o.c || {}) }, look = o.look || [0, 0], blink = o.blink || 0, brow = o.brow || 0, L = o.light || [-1, -1];
  g.save(); g.translate(x, y); g.rotate(o.tilt || 0);
  const hw = 100, hh = 104, top = -hh - 4;                           // the head sits just above the neck base
  const hp = P.rrect(-hw / 2, top, hw, hh, 44);
  if (o.hair === 'bob') fill(g, P.rrect(-hw / 2 - 12, top - 10, hw + 24, hh + 22, 52), c.hair);
  if (o.hair === 'bun') fill(g, P.circle(0, top - 14, 26), c.hair);
  fill(g, P.circle(-hw / 2 - 2, top + hh * .56, 13), dark(c.skin, .16)); fill(g, P.circle(hw / 2 + 2, top + hh * .56, 13), dark(c.skin, .16));
  solid(g, hp, { fill: c.skin, dark: [-L[0] * 9, -L[1] * 9, dark(c.skin, .2)], lite: [L[0] * 5, L[1] * 5, lite(c.skin, .28)] });
  if (o.hair !== 'none') {                                            // one solid cap: fringe inside the head, tufts above it
    const k = o.hair === 'bob' ? 1 : 0;
    clipTo(g, P.rrect(-hw / 2 - 1, top - 1, hw + 2, hh + 2, 45), q => fill(q, P.blob([[-70, top - 20], [70, top - 20], [62, top + 30 + k * 10], [30, top + 22], [8, top + 30], [-18, top + 20], [-40, top + 30], [-62, top + 34 + k * 10]]), c.hair));
    fill(g, P.blob([[-50, top + 14], [-40, top - 12], [-8, top - 20], [26, top - 16], [50, top + 4], [52, top + 22], [20, top + 6], [-20, top + 4]]), c.hair);
    fill(g, P.pill(-14, top - 10, -4, top - 26, 12), c.hair); fill(g, P.pill(8, top - 12, 22, top - 22, 11), c.hair);
    clipTo(g, P.blob([[-50, top + 14], [-40, top - 12], [-8, top - 20], [26, top - 16], [50, top + 4], [52, top + 22], [20, top + 6], [-20, top + 4]]), q => fill(q, P.pill(-30, top - 4, 6, top - 12, 9), lite(c.hair, .22)));
  }
  const ey = top + hh * .56, ex = 23, lx = look[0] * 5, ly = look[1] * 4;
  clipTo(g, hp, q => { fill(q, P.ellipse(-ex - 12, ey + 21, 13, 8), rgba(c.cheek, .42)); fill(q, P.ellipse(ex + 12, ey + 21, 13, 8), rgba(c.cheek, .42)); });   // cheeks stay inside the jaw
  for (const s of [-1, 1]) {
    const open = 1 - blink;
    if (open > .12) {
      fill(g, P.ellipse(s * ex + lx, ey + ly, 9.5, 11.5 * open), c.eye);
      if (open > .5) fill(g, P.circle(s * ex + lx + 3, ey + ly - 4, 2.8), '#ffffff');
    } else stroke(g, q => { q.moveTo(s * ex - 9 + lx, ey + ly); q.quadraticCurveTo(s * ex + lx, ey + ly + 5, s * ex + 9 + lx, ey + ly); }, c.eye, 4.5);
    stroke(g, q => { q.moveTo(s * ex - 10, ey - 21 - brow * 5 - s * brow * 2.5); q.lineTo(s * ex + 10, ey - 21 - brow * 5 + s * brow * 2.5); }, c.hair, 6.5);
  }
  const my = top + hh * .83, m = o.mouth || 'smile', mc = mix(c.skin, '#7a0f3c', .72);
  if (m === 'smile') stroke(g, q => { q.moveTo(-11, my - 2); q.quadraticCurveTo(0, my + 8, 11, my - 2); }, mc, 5);
  else if (m === 'flat') stroke(g, q => { q.moveTo(-8, my); q.lineTo(8, my); }, mc, 5);
  else if (m === 'small') fill(g, P.ellipse(0, my, 5, 3.6), mc);
  else if (m === 'o') fill(g, P.ellipse(0, my + 1, 6.5, 8), mc);
  else if (m === 'open') { fill(g, P.rrect(-11, my - 5, 22, 13, [3, 3, 9, 9]), mc); fill(g, P.rrect(-7, my + 3, 14, 5, 4), '#ff6f9d'); }
  g.restore();
}

// person: o = { x, y (neck base), s (scale), c (palette), pose, head {…} }
// pose = { sit (bool), lean (rad), hip [dx, dy] (extra), handL [x, y], handR [x, y] (targets in figure units, origin = neck base),
//          footL [x, y], footR [x, y], hood (bool), bendL, bendR (+1 | -1), breath 0..1, holdL, holdR: g => {} drawn in the hand }
export function person(g, o) {
  const c = { ...SKIN, ...(o.c || {}) }, p = o.pose || {}, s = o.s || 1, br = (p.breath || 0) * 2.5;
  g.save(); g.translate(o.x, o.y); g.scale(s, s); g.rotate(p.lean || 0);
  const sh = 58, hipY = 150, hipW = 40, armW = 32, legW = 42, UA = 74, FA = 70, TH = 96, SHN = 100;
  const sL = [-sh, 26], sR = [sh, 26];
  const hL = p.handL || [-70, 150], hR = p.handR || [70, 150];
  const fL = p.footL || (p.sit ? [-52, hipY + 150] : [-30, hipY + 196]), fR = p.footR || (p.sit ? [44, hipY + 150] : [30, hipY + 196]);
  const kL = p.sit ? { ex: fL[0] + 4, ey: hipY + 26, hx: fL[0], hy: fL[1] } : ik(-hipW, hipY, fL[0], fL[1], TH, SHN, -1);
  const kR = p.sit ? { ex: fR[0] - 4, ey: hipY + 26, hx: fR[0], hy: fR[1] } : ik(hipW, hipY, fR[0], fR[1], TH, SHN, 1);
  const shoe = (f, dir) => fill(g, P.rrect(f[0] - 26 + dir * 8, f[1] - 14, 56, 28, [14, 14, 9, 9]), c.shoe);
  // far arm first, then legs, body, near arm, head
  const aL = ik(sL[0], sL[1], hL[0], hL[1], UA, FA, p.bendL ?? 1), aR = ik(sR[0], sR[1], hR[0], hR[1], UA, FA, p.bendR ?? -1);
  if (p.hood) fill(g, P.blob([[-50, 6], [-36, -34], [0, -46], [36, -34], [50, 6], [30, 30], [-30, 30]]), dark(c.top, .26));
  // legs. Sitting, seen from the front, a leg is two shapes: the shin that hangs from the knee (darker, it is in the
  // body's shadow) and the thigh seen end-on, a short cap that catches the light. Without the cap the figure reads as standing.
  if (p.sit) {
    const KNEE = 58, shinW = 36, kx = (f, hx) => hx + (f[0] - hx) * .75;
    for (const [f, hx, k] of [[fL, -hipW, .34], [fR, hipW, .24]]) stroke(g, q => { q.moveTo(kx(f, hx), hipY + KNEE - 22); q.lineTo(f[0], f[1] - shinW / 2 - 4); }, dark(c.bottom, k), shinW);   // ends inside the shoe
    shoe(fL, -1); shoe(fR, 1);
    fill(g, P.rrect(-hipW - 26, hipY - 14, 2 * hipW + 52, 50, 24), dark(c.bottom, .16));                                    // the lap
    for (const [f, hx] of [[fL, -hipW], [fR, hipW]]) solid(g, P.rrect(kx(f, hx) - 25, hipY - 12, 50, KNEE + 12, [20, 20, 25, 25]), { fill: c.bottom, dark: [0, 9, dark(c.bottom, .16)], lite: [0, -7, lite(c.bottom, .22)] });
  } else { limb(g, -hipW, hipY, kL, legW, dark(c.bottom, .12)); limb(g, hipW, hipY, kR, legW, c.bottom); shoe(fL, -1); shoe(fR, 1); }
  // torso: a rounded trapezoid, wider at the shoulders
  const tp = P.poly([[-sh - 14, 6 - br], [sh + 14, 6 - br], [hipW + 30, hipY + 18], [-hipW - 30, hipY + 18]], [34, 34, 30, 30]);
  solid(g, tp, { fill: c.top, dark: [14, 10, dark(c.top, .22)], lite: [-7, -6, lite(c.top, .22)] });
  fill(g, P.rrect(-20, -16, 40, 40, 14), dark(c.skin, .38));           // neck, in the head's shadow: a step darker than the chin's band
  if (p.hood) {                                                        // the collar the neck sits in, and the two cords
    stroke(g, q => { q.moveTo(-34, 2 - br); q.quadraticCurveTo(0, 50 - br, 34, 2 - br); }, dark(c.top, .2), 15);
    stroke(g, q => { q.moveTo(-10, 36); q.lineTo(-12, 74); }, lite(c.top, .5), 5); stroke(g, q => { q.moveTo(10, 36); q.lineTo(13, 70); }, lite(c.top, .5), 5);
  }
  // arms: a dark band under each one first, or an arm in the torso's colour melts into the torso
  const arm = (sp, a, col) => { g.save(); g.translate(4, 7); limb(g, sp[0], sp[1], a, armW, dark(c.top, .36)); g.restore(); limb(g, sp[0], sp[1], a, armW, col); };
  arm(sL, aL, dark(c.top, .1)); arm(sR, aR, lite(c.top, .05));
  if (p.holdL) { g.save(); g.translate(aL.hx, aL.hy); p.holdL(g); g.restore(); }
  if (p.holdR) { g.save(); g.translate(aR.hx, aR.hy); p.holdR(g); g.restore(); }
  // hands last: mittens that close over the edge of whatever they hold
  for (const a of [aL, aR]) solid(g, P.circle(a.hx, a.hy, 18), { fill: c.skin, dark: [5, 6, dark(c.skin, .2)] });
  head(g, (o.head?.dx || 0), -2 - br + (o.head?.dy || 0), { c, ...(o.head || {}) });
  g.restore();
}

// cat: o = { x, y (floor under the body), s, c (body), eye, tail 0..1 swing, look -1..1, ear 0..1 twitch, blink }
export function cat(g, o) {
  const c = o.c || '#3a2b8f', s = o.s || 1, sw = (o.tail || 0);
  g.save(); g.translate(o.x, o.y); g.scale(s, s);
  stroke(g, q => { q.moveTo(58, -18); q.bezierCurveTo(110, -10, 120 + sw * 22, -70, 96 + sw * 40, -104); }, dark(c, .1), 17);
  solid(g, P.blob([[-62, 0], [-66, -52], [-30, -92], [30, -84], [70, -44], [72, 0]]), { fill: c, dark: [8, 10, dark(c, .22)], lite: [-5, -6, lite(c, .14)] });
  const hx = -44 + (o.look || 0) * 6, hy = -104;
  fill(g, P.poly([[hx - 40, hy - 14], [hx - 30 - (o.ear || 0) * 4, hy - 62], [hx - 4, hy - 30]], 7), c); fill(g, P.poly([[hx + 40, hy - 14], [hx + 30, hy - 62], [hx + 4, hy - 30]], 7), c);
  solid(g, P.rrect(hx - 44, hy - 40, 88, 76, 34), { fill: c, dark: [6, 8, dark(c, .2)], lite: [-4, -5, lite(c, .16)] });
  const open = 1 - (o.blink || 0);
  for (const sd of [-1, 1]) { fill(g, P.ellipse(hx + sd * 19 + (o.look || 0) * 4, hy - 4, 9, 10 * Math.max(.12, open)), o.eye || '#ffe36e'); if (open > .4) fill(g, P.ellipse(hx + sd * 19 + (o.look || 0) * 6, hy - 4, 3.2, 8 * open), '#1b0f52'); }
  fill(g, P.poly([[hx - 5, hy + 10], [hx + 5, hy + 10], [hx, hy + 16]], 2), '#ff7fa8');
  fill(g, P.rrect(-58, -14, 36, 16, 8), lite(c, .1)); fill(g, P.rrect(-14, -14, 36, 16, 8), lite(c, .1));
  g.restore();
}
