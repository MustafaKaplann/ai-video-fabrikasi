// sarmal.js : the Sun does not circle in place. It flies on, and the planets that circle it draw corkscrews behind it.
// Far behind, a dashed ring marks "Başladığın yer"; the whole shot long it falls away toward the corner. That is the
// narrator's sentence as one picture: the place you started from is gone.
// The depth is a drawn perspective kept in one function, place(): a thing the Sun passed `age` seconds ago shrinks and
// slides toward a vanishing point beyond the lower left corner. A planet's trail is its orbit fed through place(), cut
// where it goes behind the Sun's path: the far half is drawn dark and first, the near half bright and last.
import * as K from '/engine/src/kit.js';
import { P, fill, stroke, solid, glow, layer, rgba, mix, lerp, seg, smooth, ein, pop, wob, clamp, TAU, W, H } from '/engine/src/kit.js';
import { globe } from './dunya.js';

const C = {
  space0: '#06102e', space1: '#0b3566', ink: '#1b0f52', violet: '#7b4dff', violet2: '#4c3ad0', pink: '#ff2e88', cyan: '#39d7ff',
  cream: '#fffbc8', yellow: '#ffd23f', sun: '#fff6c9', orange: '#ff9a3d', coral: '#ff6a4d', mint: '#3fe0b5', mintD: '#12b08a', bloom: '#eaf6ff',
};

// ---------------------------------------------------------------- the drawn perspective
const SUN = { x: 1240, y: 400, r: 46 };                              // where the Sun rides in the frame
const VAN = { x: -160, y: 1100 };                                    // everything left behind shrinks toward this point
const FAR = Math.hypot(SUN.x - VAN.x, SUN.y - VAN.y);
const DIR = [(SUN.x - VAN.x) / FAR, (SUN.y - VAN.y) / FAR];          // the way the Sun flies: up and to the right
const SIDE = [-DIR[1], DIR[0]];                                      // across its path
const HALF = 2.4;                                                    // seconds until a thing left behind is half its size
const SPEED = FAR / HALF;                                            // so the Sun covers this many px a second, measured where it is
const FORE = .52;                                                    // we see the orbits at a slant: how flat they look
const FADE = 5;                                                      // a trail is gone after this many HALFs
// o = the Sun now; a thing passed `age` seconds ago, `lat` px to the side of the path, `dep` px toward us -> [x, y, scale]
function place(o, age, lat = 0, dep = 0) {
  const s = 1 / (1 + (SPEED * age - FORE * dep) / FAR), back = FAR * (1 - s);
  return [o[0] - DIR[0] * back + SIDE[0] * lat * s, o[1] - DIR[1] * back + SIDE[1] * lat * s, s];
}
// a colour that is strongest at the Sun and gone FADE half-lives behind it: what every trail is painted with
function fade(g, o, c, a = 1) {
  const gr = g.createLinearGradient(o[0], o[1], o[0] - DIR[0] * FAR, o[1] - DIR[1] * FAR);
  for (const f of [0, .2, .38, .52, .63, .72, .79, FADE / (1 + FADE)]) { const U = f / (1 - f); gr.addColorStop(f, rgba(c, a * Math.pow(clamp(1 - U / FADE), 1.2))); }
  return gr;
}

// ---------------------------------------------------------------- the planets and their corkscrews
// rho = orbit radius, T = seconds per lap, ph = where on the lap at t = 0, r = size, w = half width of the trail.
// On the lap, angle 0 = out to the side (lower right), a quarter lap on = on our side and ahead of the Sun.
const PLANETS = [                                                    // none comes nearer than the Sun's rim, or it would cross the Sun's face
  { rho: 112, T: .95, ph: 4.1, r: 10, c: C.pink, w: 5 },
  { rho: 164, T: 1.4, ph: 0, r: 19, c: C.cyan, w: 7.5, earth: true },    // T and ph are fitted to the shot in draw()
  { rho: 228, T: 2.3, ph: 2.6, r: 20, c: '#9a7bff', w: 6 },
];
const EARTH = PLANETS[1], N = 320;
const START = 2.64;                                                  // the marked point is this many seconds behind when the shot opens
const DIVE_AT = 1.92;                                                // where on its lap the Earth is when the dive begins: on our side, in the clear
// samples of a planet's trail from the planet (age 0) back; depth > 0 = on our side of the Sun's path
function sample(p, o, t) {
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const age = FADE * HALF * Math.pow(i / N, 1.7), a = p.ph + TAU * (t - age) / p.T, [x, y, s] = place(o, age, p.rho * Math.cos(a), p.rho * Math.sin(a));
    pts.push({ x, y, depth: Math.sin(a), hw: p.w * s * (1 + .32 * Math.sin(a)) });
  }
  for (let i = 0; i <= N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1; pts[i].nx = -(b.y - a.y) / d; pts[i].ny = (b.x - a.x) / d; }
  const runs = []; let i0 = 0;                                        // stretches that stay on one side: [first, last, near?]
  for (let i = 1; i <= N; i++) if (i === N || (pts[i].depth > 0) !== (pts[i0].depth > 0)) { runs.push([i0, i, pts[i0].depth > 0]); i0 = i; }
  return { p, pts, runs };
}
function ribbon(g, pts, i0, i1, m, style) {                           // one stretch as a filled band, m times the trail's width
  g.beginPath();
  for (let i = i0; i <= i1; i++) { const q = pts[i]; g.lineTo(q.x + q.nx * q.hw * m, q.y + q.ny * q.hw * m); }
  for (let i = i1; i >= i0; i--) { const q = pts[i]; g.lineTo(q.x - q.nx * q.hw * m, q.y - q.ny * q.hw * m); }
  g.closePath(); g.fillStyle = style; g.fill();
}
function trails(g, o, set, near) {
  for (const { p, pts, runs } of set) {
    const body = fade(g, o, near ? p.c : mix(p.c, C.space1, p.earth ? .34 : .5), p.earth ? 1 : .92), halo = fade(g, o, p.earth ? C.mint : p.c, p.earth ? .24 : .1), core = fade(g, o, p.earth ? '#e4fcff' : K.lite(p.c, .55), .95);
    for (const [i0, i1, isNear] of runs) {
      if (isNear !== near) continue;
      if (near) { g.save(); g.globalCompositeOperation = 'screen'; ribbon(g, pts, i0, i1, p.earth ? 3.6 : 2.8, halo); ribbon(g, pts, i0, i1, p.earth ? 2.1 : 1.8, halo); g.restore(); }     // a halo in two steps
      ribbon(g, pts, i0, i1, near ? 1 : .8, body);
      if (near) ribbon(g, pts, i0, i1, .34, core);                    // the light band: a thin line down the middle of the near half
    }
  }
}
const home = (g, x, y, r, sun, t) => globe(g, x, y, r, { lon: 35 - 40 * t, sun, night: .3, t });
function ball(g, p, o, t) {                                          // a planet: lit on the side that faces the Sun
  const a = p.ph + TAU * t / p.T, [x, y, s] = place(o, 0, p.rho * Math.cos(a), p.rho * Math.sin(a)), r = p.r * s;
  const d = Math.hypot(o[0] - x, o[1] - y) || 1, lx = (o[0] - x) / d, ly = (o[1] - y) / d;
  if (p.earth) {
    glow(g, x, y, r * 5, C.cyan, .6);
    home(g, x, y, r, Math.atan2(ly, lx), t);                                                      // the same Earth as in the two scenes about it
  } else {
    glow(g, x, y, r * 3.4, p.c, .4);
    solid(g, P.circle(x, y, r), { fill: p.c, dark: [-lx * r * .5, -ly * r * .5, K.dark(p.c, .5)], lite: [lx * r * .26, ly * r * .26, K.lite(p.c, .55)] });
  }
  return [x, y, r];
}

// ---------------------------------------------------------------- the Sun and its wake
function wake(g, o, t) {
  const back = Math.atan2(-DIR[1], -DIR[0]);
  g.save(); g.globalCompositeOperation = 'screen';                     // light round the head and down the tail, drawn as comet shapes in steps
  for (const [R, reach, c, a] of [[168, 1.5, C.coral, .13], [118, 2.1, C.orange, .2], [80, 2.9, C.yellow, .2]]) {
    const [tx, ty] = place(o, reach * HALF), b = Math.acos(R / Math.hypot(tx - o[0], ty - o[1]));
    fill(g, q => { q.moveTo(tx, ty); q.arc(o[0], o[1], R, back + b, back - b + TAU); q.closePath(); }, K.lin(g, o[0], o[1], tx, ty, rgba(c, a), [.5, rgba(c, a * .7)], rgba(c, 0)));
  }
  g.restore();
  const n = 44;
  // [width in Sun radii, colour, alpha, how far back it reaches (in HALFs), phase of its ripple]
  for (const [k, c, a, reach, ph] of [[.98, C.coral, .62, 2.7, 0], [.76, C.orange, .92, 2.05, 1.7], [.52, C.yellow, 1, 1.5, 3.1], [.25, C.sun, 1, 1, 4.4]]) {
    const L = [], R = []; let end = o;
    for (let i = 0; i <= n; i++) {
      const v = i / n, age = reach * HALF * Math.pow(v, 1.5), [x, y, s] = place(o, age), hw = SUN.r * k * s * Math.pow(1 - v, 1.2), amp = SUN.r * .22 * s * Math.sin(Math.PI * v);
      const l = hw + amp * Math.sin((t - age) * 19 + ph), r = hw + amp * Math.sin((t - age) * 15.5 + ph + 2);      // the ripple belongs to the place, so it streams back
      L.push([x + SIDE[0] * l, y + SIDE[1] * l]); R.push([x - SIDE[0] * r, y - SIDE[1] * r]); end = [x, y];
    }
    const pts = L.concat(R.reverse());
    fill(g, q => { q.moveTo(pts[0][0], pts[0][1]); for (const p of pts) q.lineTo(p[0], p[1]); q.closePath(); }, K.lin(g, o[0], o[1], end[0], end[1], rgba(c, a), [.55, rgba(c, a * .72)], rgba(c, 0)));
  }
  const r = K.rng(64);                                                // sparks torn off the Sun, left behind like everything else
  for (let i = 0; i < 46; i++) {
    const life = .7 + 1.9 * r(), age = (t * (.8 + .5 * r()) + r() * life) % life, lat = (r() - .5) * 2.2 * SUN.r * (1 + age * .9), len = 5 + 14 * r(), c = [C.sun, C.yellow, C.coral][i % 3];
    const [x, y, s] = place(o, age + .08, lat), a = 1 - age / life;
    g.globalAlpha = a * (.5 + .5 * r()); fill(g, P.pill(x, y, x - DIR[0] * len * s, y - DIR[1] * len * s, (2.2 + 3 * r()) * s), c);
  }
  g.globalAlpha = 1;
}
const sunR = t => SUN.r * (1 + .018 * wob(t, 1.3));
function sunFace(g, o, t) {                                          // the ball itself: warm fill, coral band on the trailing side, light on the leading side
  const [x, y] = o, r = sunR(t);
  solid(g, P.circle(x, y, r), { fill: K.rad(g, x + DIR[0] * r * .3, y + DIR[1] * r * .3, 0, r * 1.5, C.sun, [.38, C.yellow], C.orange), base: C.yellow,
    dark: [-DIR[0] * 11, -DIR[1] * 11, C.coral], lite: [DIR[0] * 6, DIR[1] * 6, C.sun], gloss: [[x + 6, y - r * .62, x + r * .5, y - r * .3, 7, .7]] });
}
function sunLight(g, o, t) {                                         // what the Sun throws round itself: two halos and slow rays
  const [x, y] = o;
  glow(g, x, y, 600, C.orange, .3); glow(g, x, y, 310, C.yellow, .42);
  K.rays(g, x, y, sunR(t) * 1.15, 330, 14, C.sun, .11, t * .22);
}
function sun(g, o, t) {
  const [x, y] = o, r = sunR(t), ahead = Math.atan2(DIR[1], DIR[0]);
  for (const [d, a, w] of [[30, .55, 6], [58, .3, 4.5]]) stroke(g, q => q.arc(x, y, r + d + 3 * wob(t, 2.1, d), ahead - .78, ahead + .78), rgba(C.sun, a), w);      // the bow it pushes ahead
  sunFace(g, o, t);
  glow(g, x, y, 140, C.sun, .6);
}

// ---------------------------------------------------------------- space: everything slides against the direction of travel
const slide = (a0, v, t, L) => L / 2 - (((a0 + t * v) % L) + L) % L;     // a place along the path that wraps round
function space(g, t) {
  const r = K.rng(21);
  for (let i = 0; i < 9; i++) {                                       // clouds, one step off the ground colour
    const a = slide(r() * 3600, 34 + 30 * r(), t, 3600), b = (r() - .5) * 1900, x = 960 + DIR[0] * a + SIDE[0] * b, y = 540 + DIR[1] * a + SIDE[1] * b, rx = 300 + 260 * r(), ry = 150 + 120 * r(), c = ['#0c0a44', '#100d50', '#120f58'][i % 3];
    const pts = []; for (let j = 0; j < 9; j++) { const an = j * TAU / 9, k = .78 + .34 * K.hash(i, j); pts.push([x + rx * k * Math.cos(an), y + ry * k * Math.sin(an)]); }
    fill(g, P.blob(pts), c);
  }
  for (let i = 0; i < 15; i++) {                                      // far galaxies, tone on tone
    const a = slide(r() * 3000, 46 + 30 * r(), t, 3000), b = (r() - .5) * 1700, x = 960 + DIR[0] * a + SIDE[0] * b, y = 540 + DIR[1] * a + SIDE[1] * b, rx = 40 + 60 * r(), q = .34 + .2 * r(), rot = r() * TAU;
    g.save(); g.translate(x, y); g.rotate(rot);
    fill(g, P.ellipse(0, 0, rx, rx * q), '#19136c'); fill(g, P.ellipse(rx * .04, 0, rx * .66, rx * q * .56), '#211a80'); fill(g, P.ellipse(0, 0, rx * .34, rx * q * .3), '#2f259e'); fill(g, P.ellipse(0, 0, rx * .13, rx * q * .16), '#4a3cc8');
    g.restore();
  }
}
function streaks(g, t) {                                              // stars as short lines: the nearer, the faster and longer
  const r = K.rng(41), L = 3000;
  for (let i = 0; i < 84; i++) {
    const near = r() * r(), v = lerp(240, 1800, near), b = (r() - .5) * 2500, a = slide(r() * L, v, t, L), len = 8 + v * .055, w = 2.4 + 3.6 * near, al = .4 + .6 * r(), c = ['#ffffff', '#bfe8ff', '#ffd9f2', '#b9a2ff'][i % 4];
    const x = 960 + DIR[0] * a + SIDE[0] * b, y = 540 + DIR[1] * a + SIDE[1] * b;
    g.globalAlpha = al * .6; fill(g, P.pill(x, y, x + DIR[0] * len, y + DIR[1] * len, w), c);
    g.globalAlpha = al; fill(g, P.circle(x, y, w * .62), c);            // the head leads, a little brighter
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- the shot.  u.say = [start of "Ve o noktaya bir daha asla dönmeyeceksin."]
const cam = new K.Cam();
export function draw(g, t, u) {
  K.pal.ink = C.ink; K.pal.glow = C.cream;
  // ---- the beats
  const OPEN = .4;                                                    // the cream of the last scene closes onto the marker
  const MARK = OPEN * .7;                                             // ring and "Başladığın yer" pop as the cream gets there
  const SEN = Math.max(OPEN + .12, u.say[0] + .3);                    // the "Sen" tag pops on the Earth
  const NEVER = u.say[0] + 1.2;                                       // "... asla": from here the marker dims as well as shrinks
  const OUT = u.dur - .4, LEAVE = OUT - .16, END = u.dur - 1 / 60;    // the dive at the Earth; labels go first; the last frame
  const cover = 1 - smooth(seg(t, 0, OPEN));
  if (cover >= 1) { g.fillStyle = C.cream; g.fillRect(0, 0, W, H); return { vig: 0 }; }       // the first frame is the last scene's cream

  // ---- where things are
  const run = seg(t, 0, u.dur), dive = seg(t, OUT, END), gone = 1 - ein(seg(t, LEAVE, LEAVE + .15));
  const o = [SUN.x + 34 * run + 5 * wob(t, .21), SUN.y - 18 * run + 4 * wob(t, .17, 1)];              // the Sun drifts a little ahead of the lens
  // the Earth's lap time is fitted to the shot, so that two things hold whatever the shot's length: START seconds before
  // the shot it was out to the side (the marked point), and when the dive begins it is at DIVE_AT, where we can see it
  const laps = Math.round((START + OUT) / EARTH.T - DIVE_AT / TAU) + DIVE_AT / TAU, lap = (START + OUT) / laps;
  const planets = PLANETS.map(p => p.earth ? { ...p, T: lap, ph: TAU * START / lap } : p), ours = planets.find(p => p.earth);
  const set = planets.map(p => sample(p, o, t));
  const ea = ours.ph + TAU * t / ours.T, earth = place(o, 0, EARTH.rho * Math.cos(ea), EARTH.rho * Math.sin(ea));
  const mark = place(o, t + START, EARTH.rho);                        // the point of the Earth's trail that was "now" before the shot began
  // ---- camera: rides with the Sun, pushes in slowly, and at the end dives at the Earth
  const z0 = lerp(1, 1.12, run), aim = smooth(seg(dive, 0, .75)), z = z0 * (1 + 6.5 * Math.pow(dive, 2.3));
  cam.set(lerp(960 + 26 * run, earth[0], aim), lerp(540 - 12 * run, earth[1], aim), z);
  const toScr = p => [W / 2 + (p[0] - cam.x) * z, H / 2 + (p[1] - cam.y) * z];

  // ---- space
  K.backdrop(g, C.space0, C.space1);
  layer(g, cam, .12, g => { g.translate(-DIR[0] * t * 9, -DIR[1] * t * 9); K.stars(g, 17, 130, t, [-300, -200, 2600, 1560], ['#ffffff', '#bfe8ff', '#ffd9f2', '#b9a2ff'], 1.2); });
  layer(g, cam, .3, g => { space(g, t); glow(g, o[0] - 120, o[1] + 70, 1150, '#2a1f92', .6); });
  layer(g, cam, .7, g => streaks(g, t));
  // ---- the Sun's family
  layer(g, cam, 1, g => {
    // back to front: far halves of the trails, the Sun's light over them (haze = distance), the planets on the far side,
    // the wake and the Sun, then the near halves and the planets on our side
    trails(g, o, set, false);
    sunLight(g, o, t);
    for (const p of planets) if (Math.sin(p.ph + TAU * t / p.T) <= 0) ball(g, p, o, t);
    wake(g, o, t); sun(g, o, t);
    trails(g, o, set, true);
    g.globalAlpha = .8; sunFace(g, o, t); g.globalAlpha = 1;          // glare: a strand that passes in front of the Sun all but burns out on its face
    for (const p of planets) if (Math.sin(p.ph + TAU * t / p.T) > 0) ball(g, p, o, t);
    // "Sen": rides with the Earth, on its right. Once a lap that spot is the Sun's face: there the tag ducks, and pops back after.
    const tx = earth[0] + EARTH.r * earth[2] + 31, toSun = Math.hypot(Math.max(Math.abs(o[0] - tx - 40) - 50, 0), Math.max(Math.abs(o[1] - earth[1]) - 23, 0));
    K.tag(g, 'Sen', tx, earth[1], { size: 32, bg: C.pink, align: 'left', tip: 'l', k: pop(t, SEN) * gone * smooth(seg(toSun, SUN.r - 4, SUN.r + 26)) });
    // "Başladığın yer": a dashed ring round the point, with a faint Earth where the Earth was. It shrinks and dims as it falls behind.
    const [mx, my, ms] = mark, mk = pop(t, MARK) * gone, dim = lerp(1, .5, smooth(seg(t, NEVER, OUT))), mr = 118 * ms;
    if (mk > 0) {
      g.save(); g.translate(mx, my); g.scale(mk, mk); g.globalAlpha = dim;
      fill(g, P.circle(0, 0, mr), rgba(C.violet2, .22));
      g.save(); g.rotate(t * .5); g.setLineDash([mr * .3, mr * .23]); stroke(g, P.circle(0, 0, mr), C.cream, 2 + 6 * ms, 'round'); g.restore();
      fill(g, P.circle(0, 0, 9 + 14 * ms), rgba(C.cyan, .3)); fill(g, P.circle(0, 0, 4 + 9 * ms), '#bff2ff');
      g.restore();
      g.save(); g.globalAlpha = lerp(1, .62, smooth(seg(t, NEVER, OUT)));
      K.tag(g, 'Başladığın yer', mx + mr + 12 + 22 * (.55 + ms), my, { size: 32 * (.55 + ms), bg: C.violet, align: 'left', tip: 'l', k: pop(t, MARK + .08) * gone });
      g.restore();
    }
  });

  // ---- the joins, in screen px
  if (cover > 0) {                                                    // in: the cream is a disc that shrinks to a point on the marker
    const [cx, cy] = toScr(mark), far = Math.max(Math.hypot(cx, cy), Math.hypot(W - cx, cy), Math.hypot(cx, H - cy), Math.hypot(W - cx, H - cy)) + 60, r = far * cover;
    fill(g, P.circle(cx, cy, r + 46 * Math.min(1, cover * 5)), C.yellow); fill(g, P.circle(cx, cy, r), C.cream);       // a yellow lip round the cream, as in the scene before the card
  }
  if (dive > 0) {                                                     // out: the Earth's light takes the frame
    const [ex, ey] = toScr(earth), [sx, sy] = toScr(o);
    glow(g, ex, ey, 260 + 2300 * dive, C.cyan, .9 * dive); glow(g, ex, ey, 160 + 1900 * dive, C.bloom, dive);
    g.fillStyle = rgba(C.bloom, ein(dive)); g.fillRect(0, 0, W, H);                                    // its light pales everything else ...
    home(g, ex, ey, EARTH.r * earth[2] * z, Math.atan2(sy - ey, sx - ex), t);                         // ... the Earth stays in full colour, in screen px so it gains detail as it grows ...
    g.fillStyle = rgba(C.bloom, ein(seg(dive, .55, 1))); g.fillRect(0, 0, W, H);                       // ... and goes last: the frame ends flat, the colour the room scene opens on
  }
  return { vig: .44 * smooth(seg(t, OPEN * .5, OPEN * 1.6)) * (1 - dive), vigColor: '#04021a' };
}
