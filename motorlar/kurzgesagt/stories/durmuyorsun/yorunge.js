// yorunge.js : the Earth racing round the Sun. "O gezegen Güneş'in çevresinde koşuyor: saatte yüz yedi bin kilometre."
// The shot begins where dunya.js ends (a small Earth right of the middle, the lens still flying back) and ends with
// the Sun shrinking to one bright dot in the middle of the frame. The background and the planet come from dunya.js.
import * as K from '/engine/src/kit.js';
import { P, fill, stroke, solid, clipTo, mix, rgba, glow, seg, smooth, eout, ein, lerp, hash, clamp, TAU, W, H } from '/engine/src/kit.js';
import { space, globe, JOIN, SPACE_OUT, POOL, C } from './dunya.js';

const D = Math.PI / 180;
// ---- the world, in px of the frame when the lens is at rest
const SUN = { x: 200, y: 500, r: 320 };                               // on the left third, partly off-frame
const LEAN = -.245, FLAT = .3;                                        // every orbit is the same tilted ellipse: its lean (rad) and how flat it is
const A_EARTH = 1700, R_EARTH = 30;                                   // the Earth's orbit (half its long axis) and the Earth's radius
// the inner planets: a = half the long axis, f0 = where it is when the shot begins (degrees), w = degrees a second, r = radius
const MERCURY = { a: 560, f0: -20, w: 34, r: 9, c: '#b9aaff' }, VENUS = { a: 930, f0: 40, w: 13, r: 14, c: '#ffc070' };
const F0 = 8, F1 = 64;                                                // the Earth's run this shot, in degrees along its orbit (0 = the point nearest to us)
const Z_IN = 6, Z_OUT = .02;                                          // the lens starts 6 times closer and ends 50 times further out
const GROW = Math.log(JOIN.r / R_EARTH) / Math.log(Z_IN);             // close up, small things grow only this much: at Z_IN the Earth is JOIN.r
// a point of an orbit: a = half the long axis, f = degrees from the nearest point, growing the way the planets run
const on = (a, f) => { const x = a * Math.sin(f * D), y = a * FLAT * Math.cos(f * D), c = Math.cos(LEAN), s = Math.sin(LEAN); return [SUN.x + x * c - y * s, SUN.y + x * s + y * c]; };
const nearSide = f => Math.cos(f * D) > 0;                            // the half of an orbit that passes in front of the Sun

// ================================================================ the Sun: bands of colour, and light drawn round it
const FLARES = [[-.95, .11, 0, 1], [.52, .07, 2.1, .7]];              // [angle on the limb, half width, phase, height]
// blobs on the surface: [longitude, latitude, size, stretch]. Uneven on purpose: two round spots side by side read as eyes.
const SPOTS = Array.from({ length: 12 }, (_, i) => [i * 30 + 16 * hash(i, 1), -52 + 104 * hash(i, 2), .035 + .075 * hash(i, 3), 1.3 + hash(i, 4)]);
// sun: lit = 0..1 lets the light come up (the first frames of the shot must look like the last frames of the one before)
function sun(g, x, y, r, T, lit = 1) {
  // light first: three halos and two sets of slowly turning rays. This is what makes it a lamp and not a sticker.
  glow(g, x, y, r * 5, '#ff6a4d', .42 * lit); glow(g, x, y, r * 3.4, '#ff9a3d', .55 * lit); glow(g, x, y, r * 2.2, '#ffd23f', .6 * lit);
  K.rays(g, x, y, r * .9, r * 3.9, 12, '#ffd23f', .13 * lit, T * .05); K.rays(g, x, y, r * .9, r * 2.9, 8, '#ff6a4d', .1 * lit, 1 - T * .035);
  if (r < 12) { fill(g, P.circle(x, y, r), '#fff6c9'); return; }      // far away it is a dot
  const at = (a, k) => [x + r * k * Math.cos(a), y + r * k * Math.sin(a)];
  // an edge that boils: a ring of points whose radius breathes
  const boil = (k, amp, sp, ph, n = 22) => P.blob(Array.from({ length: n }, (_, i) => at(i / n * TAU, k * (1 + amp * Math.sin(i * 2.3 + T * sp + ph) + amp * .6 * Math.sin(i * 1.1 - T * sp * .7 + ph)))));
  fill(g, boil(1.16, .014, .9, 0), rgba('#ff6a4d', .22)); fill(g, boil(1.08, .012, 1.1, 1), rgba('#ff9a3d', .34));      // corona: two see-through rings
  // flares: arches of fire that rise from the limb and breathe, each shedding a few drops
  for (const [a, wd, ph, hi] of FLARES) {
    const h = 1 + hi * (.15 + .05 * Math.sin(T * .9 + ph)), s = at(a - wd, .97), e = at(a + wd, .97), c1 = at(a - wd * 1.1, h + .05), c2 = at(a + wd * .7, h + .08);
    const loop = c => { c.moveTo(s[0], s[1]); c.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], e[0], e[1]); };
    fill(g, loop, rgba('#ff9a3d', .3)); stroke(g, loop, '#ff6a4d', r * .05 * hi); stroke(g, loop, '#ffb347', r * .02 * hi);
    for (let j = 0; j < 3; j++) { const life = (T * .22 + j / 3 + ph) % 1, p = at(a + (j - 1) * wd * .7, 1.1 + .36 * life); fill(g, P.circle(p[0], p[1], r * .026 * (1 - life)), rgba('#ff9a3d', 1 - life)); }
  }
  // the disc, from the rim in: coral, orange, yellow body, pale yellow, cream core
  fill(g, boil(1, .006, 1.2, 2), '#ff6a4d'); fill(g, boil(.955, .006, 1.4, 3), '#ff9a3d');
  fill(g, P.circle(x, y, r * .9), K.rad(g, x, y, r * .25, r * .9, '#ffe36a', '#ffc53a'));
  fill(g, boil(.66, .02, .7, 4, 14), '#ffe57c'); fill(g, boil(.42, .03, .9, 5, 12), '#fff3b8');
  // darker blobs that ride the Sun's own turning: they flatten toward the limb like the land on the Earth
  clipTo(g, P.circle(x, y, r * .9), g => {
    for (const [lon, lat, sz, st] of SPOTS) {
      const l = (lon + T * 5) * D, b = lat * D, z = Math.cos(b) * Math.cos(l); if (z < .12) continue;
      const px = x + r * .9 * Math.cos(b) * Math.sin(l), py = y - r * .9 * Math.sin(b), w = sz * r * st * z, h = sz * r * .8;
      fill(g, P.ellipse(px, py, w, h), rgba('#ff8a2d', .4)); fill(g, P.ellipse(px + w * 1.25, py - h * .7, w * .42, h * .4), rgba('#ff8a2d', .34));
      fill(g, P.pill(px - w * .9, py + h * 1.9, px + w * .5, py + h * 1.9, h * .32), rgba('#fff6c9', .45));
    }
    fill(g, P.pill(x + r * .3, y - r * .66, x + r * .52, y - r * .5, r * .05), rgba('#ffffff', .55)); fill(g, P.circle(x + r * .62, y - r * .38, r * .03), rgba('#ffffff', .55));
  });
  const hot = Math.min(1, lit * 3); glow(g, x, y, r * 1.7, '#fff6c9', .55 * hot); glow(g, x, y, r * .95, '#ffffff', .6 * hot);                                         // the middle burns out to white
}

// ================================================================ orbits, planets, the trail
// one half of an orbit as a row of small pills, tone on tone; they take the Sun's colour where they come near it and
// creep along the orbit so the row is never still. S = world -> screen, k = size on screen.
function orbitRow(g, S, k, a, near, march, tone, big = 1) {
  const n = Math.round(a / 7.5);
  for (let i = 0; i < n; i++) {
    const f = (i + march) / n * 360; if (nearSide(f) !== near) continue;
    const w = on(a, f), p = S(w); if (p[0] < -30 || p[0] > W + 30 || p[1] < -30 || p[1] > H + 30) continue;
    const q = S(on(a, f + .2)), ang = Math.atan2(q[1] - p[1], q[0] - p[0]), d = Math.hypot(w[0] - SUN.x, w[1] - SUN.y) / SUN.r;
    const depth = (1 + .25 * Math.cos(f * D)) * big * k, len = 3.5 * depth, c = near && d < .98 ? '#ffa23a' : mix(tone, '#ff8a5a', clamp(1.9 - d) * .8);
    fill(g, P.pill(p[0] - Math.cos(ang) * len, p[1] - Math.sin(ang) * len, p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len, 6.4 * depth), c);
  }
}
// an inner planet: lit on the side of the Sun, a dark shape while it crosses the Sun's face
function planet(g, S, k, { a, r, c }, f) {
  const w = on(a, f), p = S(w), front = nearSide(f) && Math.hypot(w[0] - SUN.x, w[1] - SUN.y) < SUN.r * .98, s = S([SUN.x, SUN.y]);
  const an = Math.atan2(s[1] - p[1], s[0] - p[0]), lx = Math.cos(an), ly = Math.sin(an), col = front ? mix(c, '#7a1f6e', .62) : c, rr = r * k * (1 + .2 * Math.cos(f * D));
  if (!front) glow(g, p[0], p[1], rr * 3.2, c, .3);
  solid(g, P.circle(p[0], p[1], rr), { fill: col, dark: [-lx * rr * .55, -ly * rr * .55, K.dark(col, .42)], lite: front ? null : [lx * rr * .2, ly * rr * .2, K.lite(col, .5)] });
}
// a streak of light along a line of points (tail first), widening from nothing to w
function streak(g, pts, w, c0, c1) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = w * Math.pow(i / (n - 1), 1.5) / 2, nx = -(b[1] - a[1]) / d * h, ny = (b[0] - a[0]) / d * h; L.push([pts[i][0] + nx, pts[i][1] + ny]); R.unshift([pts[i][0] - nx, pts[i][1] - ny]); }
  g.save(); g.globalCompositeOperation = 'screen'; g.beginPath(); [...L, ...R].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  g.fillStyle = K.lin(g, pts[0][0], pts[0][1], pts[n - 1][0], pts[n - 1][1], c0, c1); g.fill(); g.restore();
}
// a passenger jet seen from the side, nose to the right, about 90 px long at s = 1
function jet(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  fill(g, P.poly([[2, -4], [16, -4], [-6, -24], [-16, -24]], 3), '#9d92e6');                                              // far wing
  solid(g, P.poly([[-44, -4], [-28, -4], [-36, -27], [-47, -27]], 3), { fill: C.pink, dark: [-4, 0, C.pinkD] });          // tail fin
  solid(g, P.pill(-38, 0, 32, 0, 19), { fill: '#f3f0ff', dark: [0, 6, '#b9aaff'], gloss: [[-26, -5, 18, -5, 2.6, .9]] }); // body
  fill(g, P.poly([[30, -7], [38, -2], [30, -1]], 2), C.air);                                                              // cockpit
  for (let i = 0; i < 7; i++) fill(g, P.circle(-24 + i * 7, -1, 1.8), '#4b5bff');
  fill(g, P.poly([[-46, -1], [-32, -1], [-44, 7], [-52, 7]], 2), '#b9aaff');                                              // tailplane
  solid(g, P.poly([[-2, 2], [16, 2], [-8, 27], [-20, 27]], 3), { fill: '#dcd6ff', dark: [0, 5, '#a99bf0'] });             // near wing
  solid(g, P.pill(0, 12, 10, 12, 8), { fill: '#7b4dff', dark: [0, 3, '#4c3ad0'] });                                       // engine
  g.restore();
}

// the sky exactly as this shot leaves it. galaksi.js keeps it on screen for its first frames and lets it thin out.
let lastDur = 5.38;
export function endSpace(g, T) {
  space(g, T, SPACE_OUT.far * Math.pow(.93 * Z_OUT / Z_IN, .07), SPACE_OUT.ox + 40 + 6 * lastDur, SPACE_OUT.oy - 30 - 2 * lastDur);
  K.vignette(g, .32, '#04021a');
}

export function draw(g, t, u) {
  K.pal.ink = C.ink; K.pal.glow = '#fff6c9'; lastDur = u.dur;
  // ---- beats, in seconds of this shot. They hang on the shot's length and on the narrator's line, never on bare numbers.
  const SAY = u.say[0];                       // "O gezegen Güneş'in çevresinde koşuyor: saatte yüz yedi bin kilometre."
  const IN = .5;                              // 0 .. IN: the lens is still flying back, the Sun and the orbits come into view
  const CMP = SAY + 1.4;                      // the passenger jet pops in, bottom right
  const NUM = SAY + 2.75;                     // "... saatte yüz yedi bin kilometre": the number, tied to the Earth
  const OUT = u.dur - .45;                    // OUT .. end: the lens flies back until the Sun is one bright dot
  const OFF = OUT - .18;                      // labels leave just before that
  const gone = d => 1 - ein(seg(t, OFF + d, OFF + d + .1));

  // ---- what runs: the three planets along their orbits (degrees), the pills of the orbit rows creeping after them
  const fm = MERCURY.f0 + MERCURY.w * t, fv = VENUS.f0 + VENUS.w * t, fe = lerp(F0, F1, t / u.dur), march = t * .6, earth = on(A_EARTH, fe);

  // ---- camera: world -> screen. A fast pull-back that eases out, a slow drift the way the Earth runs, a fast pull-back.
  const e = eout(seg(t, 0, IN)), k = Math.pow(seg(t, OUT, u.dur), 1.8);
  const z = lerp(1, .93, t / u.dur) * Math.pow(Z_IN, 1 - e) * Math.pow(Z_OUT, k);
  const rest = [W / 2 + 22 * t, H / 2 - 7 * t];                         // where the lens looks once it has settled
  // opening: the lens first holds the Earth on JOIN (the pull-back goes on round the point it had in the last shot),
  // then lets it slide down to the left while the Sun comes in
  const held = [earth[0] - (JOIN.x - W / 2) / z, earth[1] - (JOIN.y - H / 2) / z], pan = smooth(seg(t, 0, IN + .08));
  const cam = [lerp(held[0], rest[0], pan), lerp(held[1], rest[1], pan)];
  const S = ([x, y]) => [W / 2 + (x - cam[0]) * z, H / 2 + (y - cam[1]) * z];
  const size = z > 1 ? Math.pow(z, GROW) : z;                          // planets, dots and the trail: close up they grow less than the distances do
  const sp = S([SUN.x, SUN.y]), sr = SUN.r * z;

  // ---- far: the same space as the shot before, still closing in and sliding with the lens
  space(g, u.T, SPACE_OUT.far * Math.pow(z / Z_IN, .07), SPACE_OUT.ox + pan * (40 + 6 * t), SPACE_OUT.oy - pan * (30 + 2 * t));
  K.vignette(g, .32, '#04021a');                                        // the corners fall off here, under the Sun: its light must not be dimmed

  // ---- the far halves of the orbits and whatever is on them, then the Sun over them: what passes behind it is hidden
  const rows = near => { g.globalAlpha = smooth(seg(t, 0, .2)); orbitRow(g, S, size, MERCURY.a, near, march, '#3a2fb0'); orbitRow(g, S, size, VENUS.a, near, march, '#352ba8'); orbitRow(g, S, size, A_EARTH, near, march, '#4038c8', 1.2); g.globalAlpha = 1; };
  const inner = near => { if (nearSide(fm) === near) planet(g, S, size, MERCURY, fm); if (nearSide(fv) === near) planet(g, S, size, VENUS, fv); };
  rows(false); inner(false);
  sun(g, sp[0], sp[1], sr, u.T, smooth(seg(t, 0, IN * .9)));
  if (k > 0) { glow(g, sp[0], sp[1], 90 + 60 * k, '#fff6c9', .75 * k); glow(g, sp[0], sp[1], 30, '#ffffff', k); }      // as it shrinks it stays a bright point
  rows(true); inner(true);

  // ---- the Earth, its trail, its Moon
  const E = S(earth), rE = R_EARTH * size, len = 17 * smooth(seg(t, .08, .9));
  if (len > .2) {
    const pts = Array.from({ length: 28 }, (_, i) => S(on(A_EARTH, fe - len * (1 - i / 27))));
    streak(g, pts, rE * 1.9, rgba(C.air, 0), rgba(C.air, .62)); streak(g, pts, rE * .85, rgba('#e8fbff', 0), rgba('#e8fbff', .9));
    // sparks the Earth leaves behind: they stay where they were dropped, spread a little and go out
    for (let i = Math.ceil((fe - len * 1.5) / .9); i * .9 < fe - .3; i++) {
      const age = (fe - i * .9) / (len * 1.5), a = S(on(A_EARTH, i * .9)), b = S(on(A_EARTH, i * .9 + .3)), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, off = (hash(i, 4) - .5) * rE * 3.4 * (.25 + age);
      fill(g, P.circle(a[0] - (b[1] - a[1]) / d * off, a[1] + (b[0] - a[0]) / d * off, (1.4 + 2.6 * hash(i, 5)) * (1 - age) * size + .3), rgba(i % 3 ? '#bff3ff' : '#ffffff', (1 - age) * (.6 + .4 * Math.sin(t * 9 + i))));
    }
  }
  glow(g, E[0], E[1], rE * POOL.r, POOL.c, POOL.a * (1 - pan));        // the blue pool of the last shot fades as its own glow comes up
  glow(g, E[0], E[1], rE * 3.4, C.air, .5 * pan);
  globe(g, E[0], E[1], rE, { lon: 20 - 12 * t, sun: Math.atan2(sp[1] - E[1], sp[0] - E[0]), night: JOIN.night, t });
  const ma = 3.74 + .5 * t, mr = rE * lerp(2.1, 2.5, smooth(seg(t, 0, 1.2))), mp = [E[0] + mr * Math.cos(ma), E[1] + mr * Math.sin(ma) * lerp(1, .62, smooth(seg(t, 0, 1.2)))];
  fill(g, P.circle(mp[0], mp[1], rE * .12), C.cream);

  // ---- dust close to the lens, sliding the other way: the drift is felt even where nothing else is
  K.motes(g, 31, 24, t, [0, 0, W, H], '#ffd9a0', .45 * (1 - k) * smooth(seg(t, 0, IN)), 2.6, [-46, 14]);

  // ---- the number: tied to the Earth by a short leader, it travels with it and never leaves the frame
  const kn = K.pop(t, NUM) * gone(.02), label = `${K.num(107000)} km/sa`, fs = 64;
  if (kn > 0) {
    g.save(); g.font = `800 ${fs}px ${K.FONT}`; const tw = g.measureText(label).width + fs * 1.1; g.restore();
    const tx = clamp(E[0] - 96, 90 + tw / 2, W - 90 - tw / 2), ty = E[1] - 140, lk = K.pop(t, NUM - .06, .2, 0) * gone(0);
    const d = Math.hypot(tx + 60 - E[0], ty + 42 - E[1]), dx = (tx + 60 - E[0]) / d, dy = (ty + 42 - E[1]) / d;
    stroke(g, q => { q.moveTo(E[0] + dx * (rE + 9), E[1] + dy * (rE + 9)); q.lineTo(E[0] + dx * lerp(rE + 9, d, lk), E[1] + dy * lerp(rE + 9, d, lk)); }, rgba('#ffffff', .9), 5);
    K.tag(g, label, tx, ty, { size: fs, bg: C.yellow, fg: C.ink, weight: 800, k: kn });
  }

  // ---- the comparison, small and quiet: a jet crawling along a dotted track while the Earth crosses the frame
  const kj = K.pop(t, CMP) * gone(.06);
  if (kj > 0) {
    const x0 = 1424, x1 = 1796, y = 986, jx = x0 + 34 + 9 * (t - CMP);
    for (let i = 0; i < 20; i++) { const x = lerp(x0, x1, i / 19), ki = K.pop(t, CMP + i * .012, .2) * gone(.06); fill(g, P.circle(x, y, (x < jx - 30 ? 3.6 : 2.8) * ki), x < jx - 30 ? '#8f86ff' : '#4a42c8'); }
    for (let i = 0; i < 3; i++) { const life = (t * .7 + i / 3) % 1; fill(g, P.pill(jx - 50 - life * 34, y - 30, jx - 62 - life * 34, y - 30, 7 * (1 - life)), rgba('#8f86ff', .5 * (1 - life) * kj)); }   // its own little trail
    jet(g, jx, y - 32 + Math.sin(t * 2.4) * 2, .9 * kj);
    K.tag(g, `Yolcu uçağı · ${K.num(900)} km/sa`, (x0 + x1) / 2, y - 100, { size: 34, bg: '#4c3ad0', weight: 600, k: K.pop(t, CMP + .1) * gone(.04) });
  }
  return { vig: .15, vigColor: '#04021a' };
}
