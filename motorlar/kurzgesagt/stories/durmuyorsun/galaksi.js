// galaksi.js : the Milky Way, seen at a tilt. The bright dot the last scene ended on (the Sun) shrinks into one point of
// a spiral built from a few thousand dots; a pin says "Buradasın", an arc shows which way the Sun is going and the
// number lands under it. The shot ends when a cream circle grows out of the pin and takes the whole frame (the next
// scene is a card on that cream).
// How the disc is built, back to front: soft glow -> tone-on-tone disc -> arm ribbons and dust lanes (flat shapes that
// make the arms traceable) -> the dots -> bright knots -> the layered core. The dots alone would read as confetti.
import * as K from '/engine/src/kit.js';
import { P, fill, stroke, solid, glow, layer, rgba, lerp, seg, smooth, eout, ein, pop, wob, TAU, W, H } from '/engine/src/kit.js';
import { endSpace } from './yorunge.js';

const C = {
  space0: '#070628', space1: '#14105a', ink: '#1b0f52', violet: '#7b4dff', violet2: '#4c3ad0', violet3: '#2a1f92',
  pink: '#ff2e88', pinkD: '#c2187a', pinkL: '#ff7fb5', cyan: '#39d7ff', cream: '#fffbc8', yellow: '#ffd23f', sun: '#fff6c9', orange: '#ff9a3d', coral: '#ff6a4d',
  mint: '#3fe0b5', mintD: '#12b08a',
};

// ---------------------------------------------------------------- the disc
// R = radius in px of the wide view; tilt = how flat we see it; roll = how the long axis leans; spin = rad / s
// (negative = anticlockwise on screen, so a point on the near side travels to the right).
const GAL = { x: 960, y: 520, R: 750, tilt: .46, roll: .15, spin: -.055 };
const ARM = { n: 2, rho0: .1, b: .26 };                             // two main arms, r = rho0 * e^(b * angle): logarithmic
const SUN = { rho: .58, a0: 1.62 };                                 // where the Sun sits: radius (0..1) and angle at t = 0
const armA = (k, rho) => k * TAU / ARM.n + Math.log(rho / ARM.rho0) / ARM.b;   // angle of arm k at radius rho
const ROT0 = SUN.a0 - armA(0, SUN.rho);                             // turn the disc so that arm 0 runs through the Sun
const CR = Math.cos(GAL.roll), SR = Math.sin(GAL.roll);
// a point of the disc (radius in px, angle in the disc's plane) -> world. flat = how much the tilt squashes it
const proj = (r, a, flat = GAL.tilt) => { const x = r * Math.cos(a), y = r * Math.sin(a) * flat; return [GAL.x + x * CR - y * SR, GAL.y + x * SR + y * CR]; };

// the dots, made once from a seed: the same galaxy in every render
const DOTS = (() => {
  const r = K.rng(230), bell = () => (r() + r() + r() - 1.5) / 1.5, out = [];
  const pick = list => { let p = r(); for (const [c, w] of list) if ((p -= w) <= 0) return c; return list[0][0]; };
  const NEAR_CORE = [[C.cream, .46], [C.yellow, .26], ['#ffffff', .12], ['#ff9ec4', .16]];
  const INNER_EDGE = [[C.pink, .48], ['#ff8fc0', .14], [C.cream, .18], [C.violet, .2]];        // young stars: pink
  const SPINE = [[C.cyan, .4], [C.cream, .24], ['#bfe8ff', .16], [C.pink, .1], ['#b9a2ff', .1]];
  const OUTER_EDGE = [['#8a6bff', .42], [C.cyan, .34], [C.cream, .12], [C.pink, .12]];
  for (let i = 0; i < 1500; i++) {                                    // stars on the arms (a quarter on two fainter arms in between)
    const minor = r() < .26, k = Math.floor(r() * ARM.n) + (minor ? .5 : 0);
    const rho = minor ? lerp(.3, .9, r()) : lerp(.1, 1, Math.pow(r(), 1.25));
    const e = bell(), wid = minor ? .016 + .034 * rho : .02 + .075 * rho;
    const c = rho < .26 ? pick(NEAR_CORE) : e < -.3 ? pick(INNER_EDGE) : e > .35 ? pick(OUTER_EDGE) : pick(SPINE);
    const pill = r() < .2;
    out.push({ rho: rho + e * wid, a: armA(k, rho) + bell() * .035, s: (.9 + 2.4 * r() * r()) * (1.3 - .5 * rho) * (minor ? .8 : 1), c,
      al: (.5 + .5 * r()) * (1 - .4 * rho * rho) * (minor ? .75 : 1), len: pill ? 5 + 11 * r() : 0, ph: r() * TAU, f: .6 + 2.4 * r(), flat: GAL.tilt });
  }
  for (let i = 0; i < 520; i++) {                                     // the field between the arms: faint, violet and blue
    const rho = Math.sqrt(r()) * 1.03, a = r() * TAU, keep = r() < Math.exp(-rho * 1.7), c = ['#6f5cf0', '#4c3ad0', '#8a7bff', '#5b8cff'][i % 4];
    const s = .8 + 1.5 * r(), al = .4 + .45 * r(), ph = r() * TAU, f = .6 + 2 * r();
    if (keep) out.push({ rho, a, s, c, al, len: 0, ph, f, flat: GAL.tilt });
  }
  for (let i = 0; i < 460; i++) {                                     // the bulge: a ball of old stars, so the tilt squashes it less
    const rho = .23 * Math.pow(r(), 1.5), a = r() * TAU;
    out.push({ rho, a, s: 1 + 2.2 * r() * r(), c: pick(NEAR_CORE), al: .6 + .4 * r(), len: 0, ph: r() * TAU, f: .6 + 2 * r(), flat: .68 });
  }
  return out.sort((p, q) => p.c < q.c ? -1 : p.c > q.c ? 1 : 0);      // one fillStyle change per colour
})();
// bright knots along the two main arms: the "this is a place" marks of the disc
const KNOTS = (() => {
  const r = K.rng(31), out = [];
  for (let i = 0; i < 26; i++) { const rho = lerp(.22, .96, r()); out.push({ rho: rho - .02 - .03 * r(), a: armA(i % 2, rho) + (r() - .5) * .08, s: 4 + 4.5 * r(), c: i % 3 ? C.pink : C.cyan, ph: r() * TAU }); }
  return out;
})();
// a ribbon that follows arm k from radius a to b. w0 = half width, off = slide toward the core (-) or away (+); both in
// parts of R. It swells after the start and tapers to a point: that taper is what makes it read as an arm.
function band(k, a, b, w0, off = 0, n = 64) {
  const outer = [], inner = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, rho = lerp(a, b, u), ang = armA(k, rho), grow = .4 + .6 * rho, hw = w0 * Math.pow(Math.sin(Math.PI * Math.pow(u, .62)), 1.05) * grow, mid = rho + off * grow;
    outer.push([(mid + hw) * GAL.R * Math.cos(ang), (mid + hw) * GAL.R * Math.sin(ang)]); inner.push([(mid - hw) * GAL.R * Math.cos(ang), (mid - hw) * GAL.R * Math.sin(ang)]);
  }
  const pts = outer.concat(inner.reverse());
  return g => { g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); };
}
const BANDS = [];
for (const k of [.5, 1.5]) BANDS.push([band(k, .26, 1, .075), C.violet3, .5], [band(k, .3, .94, .034), C.violet2, .5], [band(k, .34, .88, .011), '#8a6bff', .5]);
for (const k of [0, 1]) BANDS.push([band(k, .1, 1.08, .17), C.violet3, .6], [band(k, .1, 1.04, .095), C.violet2, .62], [band(k, .1, .96, .04), '#8a6bff', .6],
  [band(k, .14, .88, .013, -.045), C.pink, .6], [band(k, .3, 1, .01, .05), C.cyan, .4], [band(k, .16, .94, .017, -.118), '#120c50', .55]);   // last: the dust lane

function galaxy(g, t, z, lit) {
  const R = GAL.R, rot = ROT0 + GAL.spin * t;
  // in the disc's own plane (so circles come out as tilted ellipses): glow, disc, arms
  g.save(); g.translate(GAL.x, GAL.y); g.rotate(GAL.roll); g.scale(1, GAL.tilt); g.globalAlpha = lit;
  glow(g, 0, 0, R * 1.55, C.violet2, .7); glow(g, 0, 0, R * 1.05, C.violet, .46); glow(g, 0, 0, R * .7, C.pink, .32); glow(g, 0, 0, R * .42, C.yellow, .42);
  g.fillStyle = K.rad(g, 0, 0, R * .2, R * 1.06, rgba('#3a2bb4', .5), [.55, rgba('#231c84', .42)], [.9, rgba('#181268', .3)], rgba('#181268', 0)); g.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2);
  g.rotate(rot);
  for (const [p, c, a] of BANDS) fill(g, p, rgba(c, a));
  g.restore();
  // the dots: placed by hand through proj() so that they stay round
  const zs = Math.pow(z, -.55);                                       // in the opening the lens is close: do not let dots grow into discs
  let col = null;
  for (const d of DOTS) {
    const A = d.a + rot, [x, y] = proj(d.rho * R, A, d.flat), s = d.s * zs;
    if (d.c !== col) g.fillStyle = col = d.c;
    g.globalAlpha = d.al * (.72 + .28 * Math.sin(t * d.f + d.ph)) * lit;
    g.beginPath();
    if (d.len) {                                                      // a short pill lying along the arm
      const tx = ARM.b * Math.cos(A) - Math.sin(A), ty = (ARM.b * Math.sin(A) + Math.cos(A)) * GAL.tilt, l = d.len * zs / 2 / Math.hypot(tx, ty), dx = (tx * CR - ty * SR) * l, dy = (tx * SR + ty * CR) * l;
      P.pill(x - dx, y - dy, x + dx, y + dy, s * 1.7)(g);
    } else g.arc(x, y, s, 0, TAU);
    g.fill();
  }
  g.globalAlpha = lit;
  for (const k of KNOTS) {
    const [x, y] = proj(k.rho * R, k.a + rot), s = k.s * zs * (1 + .12 * Math.sin(t * 1.7 + k.ph));
    glow(g, x, y, s * 5.5, k.c, .55); fill(g, P.circle(x, y, s), k.c); fill(g, P.circle(x - s * .2, y - s * .2, s * .5), K.lite(k.c, .6));
  }
  // the core: hard steps of light (a layered halo), then one soft halo over them
  const br = 1 + wob(t, .22) * .025;
  g.save(); g.translate(GAL.x, GAL.y); g.rotate(GAL.roll); g.scale(1, .66);
  for (const [k, c, a] of [[.25, C.pink, .13], [.2, C.coral, .24], [.158, C.orange, .46], [.116, '#ffb347', .86], [.078, C.yellow, 1], [.046, C.sun, 1], [.02, '#ffffff', 1]]) fill(g, P.circle(0, 0, R * k * br), rgba(c, a));
  g.restore();
  glow(g, GAL.x, GAL.y, R * .46, '#ffcf7a', .5); glow(g, GAL.x, GAL.y, R * .16, '#ffffff', .6);
  g.save(); g.translate(GAL.x, GAL.y); g.rotate(GAL.roll); g.scale(1, .1); glow(g, 0, 0, R * .62, C.sun, .5); g.restore();     // a thin flare along the disc
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- what lies far behind the disc
function clouds(g, t) {                                               // big shapes one step off the ground colour
  const list = [[240, 250, 430, 210, '#0c0a44', 1], [1680, 230, 400, 240, '#100d50', 2], [1540, 930, 500, 220, '#0c0a44', 3], [280, 900, 420, 200, '#120f58', 4], [960, -60, 520, 170, '#100d50', 5], [2260, 620, 330, 300, '#0c0a44', 6], [-330, 560, 330, 300, '#100d50', 7], [960, 1180, 560, 170, '#120f58', 8]];
  for (const [x, y, rx, ry, c, id] of list) {
    const pts = []; for (let i = 0; i < 9; i++) { const a = i * TAU / 9, k = .78 + .34 * K.hash(id, i) + .03 * Math.sin(t * .25 + i + id); pts.push([x + rx * k * Math.cos(a), y + ry * k * Math.sin(a)]); }
    fill(g, P.blob(pts), c);
  }
}
const FAR = [[150, 130, 96, .42, -.5], [470, 50, 54, .5, .7], [1480, 70, 70, .36, .2], [1790, 190, 104, .46, .9], [1850, 640, 60, .5, -.4], [1690, 960, 112, .4, -.25], [1240, 1010, 58, .5, .5],
  [640, 1000, 84, .36, .15], [190, 840, 110, .44, -.8], [70, 470, 62, .5, 1.1], [990, 1090, 50, .4, -.6], [2140, 380, 90, .4, .3], [-230, 250, 84, .46, .6], [-180, 1000, 70, .4, -.2], [2150, 1010, 90, .5, .8], [900, -150, 80, .38, -.3]];
function farGalaxies(g, t) {                                          // small tilted ellipses, tone on tone: [x, y, radius, flatness, lean]
  FAR.forEach(([x, y, rx, q, rot], i) => {
    g.save(); g.translate(x, y); g.rotate(rot + t * .014 * (i % 2 ? 1 : -1));
    fill(g, P.ellipse(0, 0, rx, rx * q), i % 3 ? '#19136c' : '#161064'); fill(g, P.ellipse(rx * .04, 0, rx * .66, rx * q * .56), '#211a80');
    fill(g, P.ellipse(0, 0, rx * .34, rx * q * .3), '#2f259e'); fill(g, P.ellipse(0, 0, rx * .13, rx * q * .16), '#4a3cc8');
    if (i % 2) for (const sgn of [1, -1]) stroke(g, q_ => q_.ellipse(0, 0, rx * .82, rx * q * .78, 0, sgn > 0 ? .3 : .3 + Math.PI, sgn > 0 ? 1.9 : 1.9 + Math.PI), '#2a2192', Math.max(2, rx * .05));   // a hint of two arms
    g.restore();
  });
}
function sparkles(g, t) {
  const r = K.rng(12);
  for (let i = 0; i < 9; i++) { const x = -200 + r() * 2320, y = -100 + r() * 1280, s = 9 + 12 * r(), ph = r() * TAU, f = .25 + .4 * r(), k = .5 + .5 * Math.sin(t * f * TAU + ph); K.sparkle(g, x, y, s * (.45 + .55 * k), i % 3 ? '#ffffff' : '#bfe8ff', .25 + .6 * k, t * .2 + ph); }
}

// ---------------------------------------------------------------- the marks (drawn in screen px, over the picture)
function pin(g, x, y, k, t) {                                        // stands on (x, y)
  if (k <= 0) return;
  const h = 62, r = 27, b = Math.asin(r / h), body = q => { q.moveTo(0, 0); q.arc(0, -h, r, Math.PI - b, TAU + b); q.closePath(); };
  g.save(); g.translate(x, y - 13); g.scale(k, k); g.rotate(wob(t, .45) * .035);
  solid(g, body, { fill: C.pink, dark: [9, 3, C.pinkD], lite: [-5, -4, C.pinkL] });      // pink = you, in every scene
  solid(g, P.circle(0, -h, 11.5), { fill: C.cream, dark: [3, 3, '#e6d49a'] });
  g.restore();
}
// the Sun's path: the part of its orbit that lies ahead, as a glowing line with an arrow head
function sunPath(g, toScr, aSun, span, k, run) {                    // run = 0..1, where the bead of light is on its way to the tip
  if (span <= .001 || k <= 0) return;
  const dir = Math.sign(GAL.spin), n = 30, pts = [];
  for (let i = 0; i <= n; i++) pts.push(toScr(proj(SUN.rho * GAL.R, aSun + dir * (.085 + span * i / n))));
  const line = P.curve(pts), [x1, y1] = pts[n], [x0, y0] = pts[n - 1], ang = Math.atan2(y1 - y0, x1 - x0);
  g.save(); g.globalCompositeOperation = 'screen'; stroke(g, line, rgba(C.orange, .16), 52 * k); stroke(g, line, rgba(C.yellow, .22), 34 * k); stroke(g, line, rgba(C.orange, .34), 20 * k); g.restore();
  stroke(g, line, C.yellow, 11 * k);
  g.save(); g.translate(-1, -2.6); stroke(g, line, C.sun, 3.4 * k); g.restore();                 // the light band of a line: a thin line on its upper edge
  const at = run * (n - 1), i = Math.floor(at), f = at - i, bx = lerp(pts[i][0], pts[i + 1][0], f), by = lerp(pts[i][1], pts[i + 1][1], f), ba = Math.sin(Math.PI * run) * k;
  glow(g, bx, by, 46, C.sun, .9 * ba); fill(g, P.circle(bx, by, 5.5 * ba), '#ffffff');           // the bead: the line never rests
  g.save(); g.translate(x1, y1); g.rotate(ang); g.scale(k, k);
  glow(g, 12, 0, 60, C.yellow, .5);
  solid(g, P.poly([[36, 0], [-8, -21], [-8, 21]], 5), { fill: C.yellow, dark: [-2, 7, '#ffab3d'], lite: [1, -5, C.sun] });
  g.restore();
}

// ---------------------------------------------------------------- the shot.  u.say = [start of "Güneş de galaksinin içinde ilerliyor: ..."]
const Z_JOIN = 7.5, Z_WIDE = .93, PUSH = 1.055;                      // lens: how close it starts, the wide view, the push in per second
const cam = new K.Cam();
let sky = null;                                                      // a spare canvas for the sky of the last scene
export function draw(g, t, u) {
  K.pal.ink = C.ink; K.pal.glow = C.cream;
  // ---- the beats (all follow the shot's length and the narrator's line)
  const JOIN = .5;                                                    // the pull-back that carries on from the last scene
  const PIN = Math.max(JOIN + .06, u.say[0] + .28);                   // the pin lands on the Sun ("Güneş de ...")
  const ARC = u.say[0] + 1.6, ARC_D = 1.25, ARC_SPAN = 1.02;          // the arc starts to grow; how long it takes; how far it reaches (rad)
  const NUM = u.say[0] + 2.75;                                        // "saniyede iki yüz otuz": the number pops as the phrase begins (read off the recorded line)
  const OUT = u.dur - .4, LEAVE = OUT - .14, END = u.dur - 2 / 60;    // the cream circle starts; pin, tag and arc go first; the frame is all cream

  // ---- camera: starts close on the Sun (the dot is at the frame's centre), eases out to the wide view, then pushes in
  const aSun = SUN.a0 + GAL.spin * t, sunW = proj(SUN.rho * GAL.R, aSun);
  const land = eout(seg(t, 0, JOIN)), zWide = Z_WIDE * Math.pow(PUSH, t), z = zWide * Math.pow(Z_JOIN, 1 - land);
  const aim = lerp(.18, .6, smooth(seg(t, JOIN, u.dur)));              // how far the frame's centre has gone from the core toward the pin
  const cw = [lerp(GAL.x, sunW[0], aim) + wob(t, .06) * 8, lerp(GAL.y, sunW[1], aim) + wob(t, .05, 1) * 5];
  const S = [W / 2 + (sunW[0] - cw[0]) * zWide * land, H / 2 + (sunW[1] - cw[1]) * zWide * land];      // the Sun on screen
  cam.set(sunW[0] - (S[0] - W / 2) / z, sunW[1] - (S[1] - H / 2) / z, z);
  const toScr = ([x, y]) => [W / 2 + (x - cam.x) * z, H / 2 + (y - cam.y) * z];
  const lit = lerp(.2, 1, smooth(seg(t, 0, JOIN * .55)));             // the disc lights up as it comes into view

  K.backdrop(g, C.space0, C.space1);
  // ---- space: three depths, each sliding a little on its own so that the ground is never frozen
  layer(g, cam, .1, g => { g.translate(-t * 4, t * 1.5); K.stars(g, 7, 140, t, [-300, -200, 2520, 1480], ['#ffffff', '#bfe8ff', '#ffd9f2', '#b9a2ff'], 1.15); });
  layer(g, cam, .2, g => { g.save(); g.translate(-t * 7, t * 2.5); clouds(g, t); g.restore(); glow(g, 960, 520, 1250, '#2a1f92', .55); });
  layer(g, cam, .3, g => { g.translate(-t * 11, t * 4); farGalaxies(g, t); K.stars(g, 9, 48, t, [-500, -300, 2920, 1680], ['#ffffff', '#bfe8ff', '#ffd9f2'], 1.7); sparkles(g, t); });
  // ---- the galaxy
  layer(g, cam, 1, g => {
    galaxy(g, t, z, lit);
    const ring = smooth(seg(t, ARC - .25, ARC + .5)) * (1 - seg(t, LEAVE, OUT));               // the whole orbit, hinted in dashes that creep along
    if (ring > 0) {
      const orbit = q => { for (let i = 0; i <= 90; i++) { const p = proj(SUN.rho * GAL.R, i * TAU / 90); i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1]); } };
      g.save(); g.setLineDash([3 / z, 15 / z]); g.lineDashOffset = t * 14 / z; stroke(g, orbit, rgba(C.cream, .34 * ring), 3 / z); g.restore();
    }
  });

  // ---- the join from the last scene: its sky stays over the picture for a moment and thins out, so blue does not flip to violet in one frame
  const old = 1 - smooth(seg(t, 0, .34));
  if (old > 0) { sky ||= new OffscreenCanvas(W, H); endSpace(sky.getContext('2d'), u.T); g.save(); g.globalAlpha = old; g.drawImage(sky, 0, 0, W, H); g.restore(); }

  // ---- the Sun: big and warm on the first frame (the dot we arrive on), then one bright point of the disc
  const [sx, sy] = S, big = 1 - land, gone = 1 - ein(seg(t, LEAVE, LEAVE + .16));
  glow(g, sx, sy, lerp(56, 240, big), C.orange, .8); glow(g, sx, sy, lerp(30, 120, big), C.yellow, .9); glow(g, sx, sy, lerp(18, 60, big), C.sun, .95);
  K.sparkle(g, sx, sy, lerp(15, 34, big) * (1 + .1 * wob(t, .9)), C.sun, .9, t * .35);
  fill(g, P.circle(sx, sy, lerp(5.2, 17, big)), C.sun); fill(g, P.circle(sx, sy, lerp(3.4, 11, big)), '#ffffff');
  const beat = ((t - PIN) % 1.25) / 1.25;                              // a ring that keeps pulsing from the pin's foot
  if (t > PIN + .2 && t < LEAVE) stroke(g, P.ellipse(sx, sy, 12 + 46 * beat, (12 + 46 * beat) * .5), rgba(C.pinkL, .8 * (1 - beat)), 3.5 * (1 - beat) + .5);

  // ---- the marks
  const arcK = eout(seg(t, ARC, ARC + ARC_D)), head = pop(t, ARC, .3) * gone;
  sunPath(g, toScr, aSun, ARC_SPAN * arcK, head, ((t - ARC) * 1.15) % 1);
  pin(g, sx, sy, pop(t, PIN) * gone, t);
  K.tag(g, 'Buradasın', sx - 44, sy - 13 - 62, { size: 34, bg: C.pink, align: 'right', tip: 'r', k: pop(t, PIN + .09) * gone });
  const tip = toScr(proj(SUN.rho * GAL.R, aSun + Math.sign(GAL.spin) * (.085 + ARC_SPAN)));       // where the arrow head ends up
  const goneNum = 1 - ein(seg(t, OUT - .04, OUT + .1));                 // the number stays to the last moment: the circle starts small, at the pin
  K.tag(g, '230 km/sn', tip[0] - 50, tip[1] + 186, { size: 64, weight: 800, bg: C.yellow, fg: C.ink, k: pop(t, NUM, .36) * goneNum });   // a speed: yellow plate, dark text

  // ---- the join to the next scene: a cream circle grows out of the pin until nothing else is left
  const cover = seg(t, OUT, END);
  if (cover >= 1) { g.fillStyle = C.cream; g.fillRect(0, 0, W, H); }
  else if (cover > 0) {
    const far = Math.max(Math.hypot(sx, sy), Math.hypot(W - sx, sy), Math.hypot(sx, H - sy), Math.hypot(W - sx, H - sy)) + 80, r = far * Math.pow(cover, 1.9);
    fill(g, P.circle(sx, sy, r + 46), C.yellow); fill(g, P.circle(sx, sy, r), C.cream);       // a yellow lip leads the cream
  }
  return { vig: .46 * (1 - smooth(cover * 1.5)), vigColor: '#04021a' };
}
