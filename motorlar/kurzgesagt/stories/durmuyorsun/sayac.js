// sayac.js : the one bright scene of the film. A flat infographic card on cream: a counter runs at the Sun's speed
// through the galaxy (230 km every second) while the sofa slides along a track and leaves "where you started" behind.
// Flat mode: fills are dead flat, no glow, no vignette. Tone-on-tone shapes keep the cream ground from being empty.
// It also exports the small sofa with "you" on it (sofaRide) and its speed lines: the title card flies the same sofa.
import * as K from '/engine/src/kit.js';
import { P, fill, stroke, solid, dark, lite, mix, rgba, layer, wob, seg, smooth, eout, lerp, hash, pop, TAU } from '/engine/src/kit.js';
import { person } from '/engine/src/figure.js';

const C = {
  cream: '#fffbc8', t1: '#fbf2a8', t2: '#f6e88a', t3: '#f6c962', t4: '#e9b23e', hi: '#fffbea',   // the ground and its tones
  ink: '#2a1470', violet: '#7b4dff', violet2: '#4c3ad0', pink: '#ff2e88', mint: '#3fe0b5', yellow: '#ffd23f',
};

// ---------------------------------------------------------------- the sofa with you on it (shared with baslik.js)
// Drawn in the figure's own units (head = 100 wide). (x, y) is the ground under the middle of the sofa.
export const SOFA = { fill: '#e8336d', dk: '#9c1c66', lt: '#ff6a8f', foot: '#3a1470', ground: 296, half: 293 };   // ground: how far the feet stand below the neck base; half: half the width
const YOU = { top: '#3fe0b5', skin: '#ff8f8f', hair: '#2a1470', bottom: '#4b5bff', shoe: '#e9e4ff' };
// o = { x, y, s, t, wind 0..1 (hair and hood blown back), up 0..1 (the head lifts from the phone), tilt, look, blink, brow, mouth }
export function sofaRide(g, o) {
  const { x, y, s = 1, t = 0, wind = 0, up = 1, tilt = 0, look = [.6, -.2], blink = 0, brow = 0, mouth = 'small' } = o, S = SOFA;
  const fl = i => wob(t, 2.1 + i * .43, i * 1.7) * wind;                       // flutter of whatever the wind has hold of
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s); g.translate(0, -S.ground);   // from here the origin is the neck base
  // sofa: back, two cushions, seat, base, two arms, feet
  solid(g, P.rrect(-248, -50, 496, 280, 56), { fill: S.dk, dark: [0, 10, dark(S.dk, .25)] });
  for (const cx of [-224, 4]) solid(g, P.rrect(cx, -28, 220, 193, 41), { fill: S.fill, dark: [9, 9, mix(S.fill, S.dk, .6)], lite: [-5, -6, S.lt], gloss: [[cx + 36, -8, cx + 112, -11, 8, .26]] });
  solid(g, P.rrect(-230, 132, 460, 88, 32), { fill: lite(S.fill, .08), dark: [0, 9, mix(S.fill, S.dk, .5)], lite: [0, -6, S.lt] });
  solid(g, P.rrect(-246, 194, 492, 85, 29), { fill: mix(S.fill, S.dk, .35), dark: [0, 9, S.dk], lite: [0, -4, mix(S.fill, S.lt, .3)] });
  for (const ax of [-293, 206]) solid(g, P.rrect(ax, 62, 87, 220, 41), { fill: S.fill, dark: [8, 8, mix(S.fill, S.dk, .6)], lite: [-5, -6, S.lt], gloss: [[ax + 24, 78, ax + 60, 78, 8, .3]] });
  fill(g, P.rrect(-231, 277, 32, 19, [0, 0, 7, 7]), S.foot); fill(g, P.rrect(199, 277, 32, 19, [0, 0, 7, 7]), S.foot);
  // the hood, blown back: a pointed tail behind the head
  if (wind > 0) fill(g, P.poly([[-22, -44], [-70 - 48 * wind + 8 * fl(1), -20 + 11 * fl(2)], [-22, 20]], [18, 5, 18]), dark(YOU.top, .26));
  // you: the same person as in the room, phone in hand
  const breath = .5 + .5 * wob(t, .23), bob = wob(t, .23) * 1.5, ht = lerp(.07, -.04 - .05 * wind, up), hdy = lerp(12, -8, up);
  const phone = g => { g.rotate(-.18 + up * .25); solid(g, P.rrect(-45, -70, 50, 86, 11), { fill: '#2a1f92', dark: [5, 5, '#1b0f52'], lite: [-3, -3, '#39d7ff'] }); fill(g, P.circle(-20, -54, 5), '#4c3ad0'); };
  person(g, { x: 0, y: bob, s: 1, c: YOU,
    pose: { sit: true, hood: true, breath, handL: [-21, 126 + up * 36], handR: [26, 118 + up * 36], holdR: phone, footL: [-58, 282], footR: [50, 282] },
    head: { look: [lerp(.1, look[0], up), lerp(.85, look[1], up)], blink, brow, mouth, hair: 'short', tilt: ht, dy: hdy, light: [-.6, -1] } });
  // hair, blown back: three tufts in the head's own space
  if (wind > 0) {
    g.save(); g.translate(0, bob - 2 - breath * 2.5 + hdy); g.rotate(ht);
    [[-38, -106, 42, 17], [-46, -90, 50, 18], [-26, -119, 32, 14]].forEach(([bx, by, L, wd], i) =>
      fill(g, P.poly([[bx + 10, by - wd / 2], [bx - L * wind + 5 * fl(i + 4), by - 9 + 5 * fl(i + 7)], [bx + 10, by + wd / 2]], [3, 4, 3]), YOU.hair));
    g.restore();
  }
  g.restore();
}
// speed lines: pills that shoot back from the sofa and shrink to nothing. (x, y, s) as for sofaRide; k 0..1 switches them on.
export function speedLines(g, x, y, s, t, k, cols, n = 9) {
  if (k <= 0) return;
  for (let i = 0; i < n; i++) {
    const u = (t * (1.5 + 1.2 * hash(i, 1)) + hash(i, 2)) % 1;                 // one line's life, 0 -> 1, over and over
    const yy = y - s * (34 + 340 * (i + .5) / n), xx = x - s * (SOFA.half + 36 + u * 440);
    const len = s * (90 + 200 * hash(i, 3)) * (1 - u) * k, w = s * (22 * (1 - u) + 5) * k;
    fill(g, P.pill(xx - len, yy, xx, yy, w), cols[i % cols.length]);
  }
}

// ---------------------------------------------------------------- the card
const KMS = 230;                                    // km a second: the Sun's speed round the galaxy
export const LEAD = .3;                             // the counter starts this long before the sentence does, so the thousandth km lands as the sentence ends
let left = 1;                                       // 1 for most of the shot, 0 on its last frame: how much of every piece is left
const pk = (...a) => pop(...a) * left;              // pop-in times what is left: the card empties itself before the next scene's bare cream
const X0 = 300, TY = 830, PXK = 1.2;                // the track: where it starts, its height, pixels for one km
const KM_PILL = 50, N_PILL = 31;                    // one pill of the track = 50 km
const FLAG_H = 334;                                 // the 1.000 km flag stands this tall: its plate clears the rider's head
const CAM = { x0: 843, x1: 1085, z0: 1.16, z1: 1 }; // a slide to the right after the sofa, pulling out as the distance grows
const kmX = km => X0 + km * PXK;

// mono: text whose digits sit in equal cells, so a running number does not shiver. Returns the width.
function mono(g, s, x, y, o) {
  const { size, weight = 800, fill: f = C.ink, align = 'left', base = 'alphabetic', draw = true } = o;
  g.save(); g.font = `${weight} ${size}px ${K.FONT}`; g.textAlign = 'center'; g.textBaseline = base; g.fillStyle = f;
  const cell = Math.max(...[...'0123456789'].map(c => g.measureText(c).width)) * .95;   // a touch tighter than the widest digit
  const ws = [...s].map(c => c >= '0' && c <= '9' ? cell : g.measureText(c).width), w = ws.reduce((a, b) => a + b, 0);
  let cx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
  if (draw) [...s].forEach((c, i) => { g.fillText(c, cx + ws[i] / 2, y); cx += ws[i]; });
  g.restore(); return w;
}
// plate: a name plate like K.tag that can carry a drawn arrow between words ('>' in parts): the font has no arrow glyph.
function plate(g, parts, x, y, o = {}) {
  const { size = 30, bg = C.violet2, fg = '#ffffff', arrow = fg, k = 1 } = o; if (k <= 0) return 0;
  g.save(); g.font = `700 ${size}px ${K.FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle';
  const AW = size * 1.1, GAP = size * .36, ws = parts.map(p => p === '>' ? AW : g.measureText(p).width);
  const tw = ws.reduce((a, b) => a + b, 0) + GAP * (parts.length - 1), h = size * 1.62, w = tw + size * 1.1;
  g.translate(x, y); g.scale(k, k); fill(g, P.rrect(-w / 2, -h / 2, w, h, h * .28), bg);
  let cx = -tw / 2;
  parts.forEach((p, i) => {
    if (p === '>') stroke(g, q => { q.moveTo(cx + 3, 1); q.lineTo(cx + AW - 4, 1); q.moveTo(cx + AW - 14, -9); q.lineTo(cx + AW - 4, 1); q.lineTo(cx + AW - 14, 11); }, arrow, size * .16);
    else { g.fillStyle = fg; g.fillText(p, cx, size * .04); }
    cx += ws[i] + GAP;
  });
  g.restore(); return w;
}
// a map pin with its tip at (0, 0): one closed path, so the kit can shade it
const pinPath = (r, h) => g => { const d = h - r, a = Math.acos(r / d); g.moveTo(0, 0); g.arc(0, -d, r, Math.PI / 2 + a, Math.PI / 2 - a + TAU); g.closePath(); };
function pin(g, x, y, r, h, k, rot = 0, c = C.violet) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  solid(g, pinPath(r, h), { fill: c, dark: [r * .24, r * .16, dark(c, .3)], lite: [-r * .13, -r * .13, lite(c, .4)] });
  fill(g, P.circle(0, -(h - r), r * .4), C.hi); g.restore();
}
// stopwatch: crown, side button, body, face and one hand that goes round once a second
function stopwatch(g, x, y, r, sec) {
  fill(g, P.rrect(x - r * .2, y - r * 1.42, r * .4, r * .52, r * .12), C.ink);
  g.save(); g.translate(x, y); g.rotate(.78); fill(g, P.rrect(-r * .14, -r * 1.3, r * .28, r * .4, r * .1), C.ink); g.restore();
  solid(g, P.circle(x, y, r), { fill: C.violet, dark: [r * .16, r * .18, C.violet2], lite: [-r * .09, -r * .1, lite(C.violet, .35)] });
  fill(g, P.circle(x, y, r * .7), C.hi);
  for (let i = 0; i < 4; i++) fill(g, P.circle(x + r * .52 * Math.cos(i * TAU / 4), y + r * .52 * Math.sin(i * TAU / 4), r * .06), C.t4);
  const a = sec * TAU - Math.PI / 2;
  fill(g, P.pill(x - r * .12 * Math.cos(a), y - r * .12 * Math.sin(a), x + r * .5 * Math.cos(a), y + r * .5 * Math.sin(a), r * .16), C.pink);
  fill(g, P.circle(x, y, r * .13), C.ink);
}

// ---- the ground: things one or two steps off the cream. Far layer: soft shapes, rings, two orbits (the film so far).
const BLOBS = [[1790, 150, 230], [430, 1030, 220], [1500, 1000, 260], [1030, 560, 150], [2030, 560, 170], [800, 40, 120], [40, 560, 130]];
const RINGS = [[340, 560, 62, 16], [1690, 410, 50, 14], [1150, 990, 56, 14], [1260, 110, 46, 12]];
function ground(g, t, IN) {
  const k = i => pk(t, IN + .45 * hash(i, 9), .38, 1.3);                      // every piece pops at its own moment
  BLOBS.forEach(([x, y, R], i) => {
    const kk = k(i), pts = []; if (kk <= 0) return;
    for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + t * .04 * (i % 2 ? 1 : -1), rr = R * kk * (.84 + .16 * Math.sin(t * .5 + i * 2 + j * 1.9)); pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
    fill(g, P.blob(pts), C.t1);
  });
  [[470, .05, .95], [640, -.04, .7]].forEach(([R, sp, a0], i) => {
    const kk = k(10 + i); if (kk <= 0) return;
    g.save(); g.setLineDash([46, 36]); g.lineDashOffset = -t * 26 * (i ? -1 : 1); stroke(g, P.circle(160, -240, R * kk), C.t1, 11); g.restore();
    const a = a0 + t * sp; fill(g, P.circle(160 + R * kk * Math.cos(a), -240 + R * kk * Math.sin(a), 22 * kk), C.t2); fill(g, P.circle(160 + R * kk * Math.cos(a) - 6, -246 + R * kk * Math.sin(a), 9 * kk), C.t1);
  });
  RINGS.forEach(([x, y, R, w], i) => { const kk = k(20 + i); if (kk > 0) stroke(g, P.circle(x + 10 * wob(t, .07, i), y + 8 * wob(t, .09, i * 2), R * kk * (1 + .05 * wob(t, .2, i))), i % 3 ? C.t1 : C.t2, w * kk); });
}
// ---- nearer layer: dot grids, sparkles, plus signs and little pills
const GRIDS = [[1560, 250], [190, 350]];
function specks(g, t, IN) {
  const k = i => pk(t, IN + .1 + .45 * hash(i, 4), .34, 1.6), r = K.rng(31);
  GRIDS.forEach(([x, y], i) => { const kk = k(i); if (kk > 0) for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) fill(g, P.circle(x + a * 30, y + b * 30, 5 * kk * (.8 + .2 * wob(t, .35, a * .9 + b * .6))), C.t2); });
  for (let i = 0; i < 30; i++) {
    const x = r() * 2060, y = r() * 1080, s = 10 + 15 * r(), ph = r() * TAU, kk = k(10 + i); if (kk <= 0) continue;
    const px = x + 9 * wob(t, .1, ph), py = y + 7 * wob(t, .13, ph + 1);
    if (i % 3 === 0) K.sparkle(g, px, py, s * 1.3 * kk * (.6 + .4 * wob(t, .45, ph)), i % 2 ? C.hi : C.t2, 1, t * .25 + ph);
    else if (i % 3 === 1) { g.save(); g.translate(px, py); g.rotate(t * .3 * (i % 2 ? 1 : -1) + ph); fill(g, P.pill(-s * .6 * kk, 0, s * .6 * kk, 0, 6), C.t2); fill(g, P.pill(0, -s * .6 * kk, 0, s * .6 * kk, 6), C.t2); g.restore(); }
    else { g.save(); g.translate(px, py); g.rotate(ph + wob(t, .12, ph) * .5); fill(g, P.pill(-s * .8 * kk, 0, s * .8 * kk, 0, 9 * kk), i % 2 ? C.t1 : C.t2); g.restore(); }
  }
}

// ---- the track: pills of 50 km. A pill turns violet (and jumps) when the sofa passes over it. A number every 100 km.
function track(g, t, IN, START) {
  for (let i = 0; i < N_PILL; i++) {
    const k = pk(t, IN + .08 + i * .014, .3); if (k <= 0) break;                // the pills roll out from the start
    const xa = kmX(i * KM_PILL), xm = xa + KM_PILL * PXK / 2, half = KM_PILL * PXK / 2 - 18, ti = START + (i + .5) * KM_PILL / KMS;
    const b = seg(t, ti, ti + .3), jump = 1 + .6 * Math.sin(b * Math.PI) * (1 - b);
    solid(g, P.pill(xm - half * k, TY, xm + half * k, TY, 20 * k * (t >= ti ? jump : 1)), t >= ti ? { fill: C.violet, dark: [0, 5, C.violet2] } : { fill: C.t2, dark: [0, 5, C.t3] });
    if (i && i % 2 === 0) fill(g, P.pill(xa, TY + 22, xa, TY + 22 + (i % 10 ? 6 : 12) * k, 6 * k), i % 10 ? C.t3 : C.t4);
    if (i && i % 10 === 0) K.text(g, K.num(i * KM_PILL), xa, TY + 60, { size: 30 * k, weight: 700, fill: '#b98a1e' });
  }
}
// a milestone: a dot on the track that pops when the counter passes it
function dot(g, x, k) { if (k > 0) { fill(g, P.circle(x, TY, 17 * k), C.ink); fill(g, P.circle(x, TY, 9 * k), C.hi); } }
// burst: pills thrown out from a plate, gone in half a second. They fan over the top and the sides, not down into the rider.
function burst(g, x, y, t, T, cols) {
  const N = 13;
  for (let i = 0; i < N; i++) {
    const u = seg(t, T + .03 * hash(i, 5), T + .5 + .2 * hash(i, 6)); if (u <= 0 || u >= 1) continue;
    const a = Math.PI * (.92 + 1.16 * i / (N - 1)) + .12 * (hash(i, 7) - .5), d = eout(u) * (60 + 60 * hash(i, 8)), len = (1 - u) * (36 + 22 * hash(i, 9)), ca = Math.cos(a), sa = Math.sin(a);
    const px = x + ca * (128 + d), py = y + sa * (50 + d);
    fill(g, P.pill(px, py, px + ca * len, py + sa * len, 11 * (1 - u) + 2), cols[i % cols.length]);
  }
}

// ---- the counter, fixed to the screen: label, the big number, stopwatch and speed
function hud(g, t, b) {
  const CX = 960, Y = 318, SIZE = 178, UNIT = 86, GAP = 24;
  // label, with a small pin: the distance is measured from the pin on the track
  let k = pk(t, b.IN + .1);
  if (k > 0) {
    g.save(); g.translate(CX, 122); g.scale(k, k);
    const w = K.text(g, 'Başladığın yerden uzaklık', 20, 0, { size: 40, weight: 600, fill: C.violet2 });
    pin(g, -w / 2 - 6, 19, 12, 38, 1); g.restore();
  }
  // the number. The digits are right-aligned against the unit; the block stays centred, and slides when a digit is added
  k = pk(t, b.IN + .16);
  if (k > 0) {
    const wn = n => mono(g, ['0', '00', '000', '0.000'][n - 1], 0, 0, { size: SIZE, draw: false }), add = km => eout(seg(t, b.START + km / KMS, b.START + km / KMS + .16));
    const wNum = wn(1) + (wn(2) - wn(1)) * add(10) + (wn(3) - wn(2)) * add(100) + (wn(4) - wn(3)) * add(1000);
    const wUnit = mono(g, 'km', 0, 0, { size: UNIT, draw: false }), wAll = wNum + GAP + wUnit;
    const hit = seg(t, b.T1000, b.T1000 + .45), bump = 1 + .13 * Math.sin(hit * Math.PI) * (1 - hit);   // a small jump on 1.000
    g.save(); g.translate(CX, Y - 62); g.scale(k * bump, k * bump); g.translate(-CX, -(Y - 62));
    mono(g, K.num(Math.floor(b.km)), CX - wAll / 2 + wNum, Y, { size: SIZE, align: 'right' });
    mono(g, 'km', CX - wAll / 2 + wNum + GAP, Y, { size: UNIT, fill: C.violet2 });
    const uk = pk(t, b.T1000 + .05, .3); if (uk > 0) fill(g, P.pill(CX - (wAll / 2 - 8) * uk, Y + 36, CX + (wAll / 2 - 8) * uk, Y + 36, 13), C.pink);
    g.restore();
  }
  // stopwatch with the seconds since the sentence began, and the speed
  const R = 29, YR = 432, sec = Math.floor(b.run * 10) / 10, wT = mono(g, '0,0 sn', 0, 0, { size: 50, weight: 700, draw: false });
  g.save(); g.font = `700 32px ${K.FONT}`; const wTag = g.measureText('230 km/sn').width + 32 * 1.1; g.restore();
  const x0 = CX - (2 * R + 18 + wT + 46 + wTag) / 2;
  k = pk(t, b.IN + .24);
  if (k > 0) {
    const mx = x0 + R + 9 + wT / 2; g.save(); g.translate(mx, YR); g.scale(k, k); g.translate(-mx, -YR);
    stopwatch(g, x0 + R, YR, R, b.run); mono(g, K.num(sec, 1) + ' sn', x0 + 2 * R + 18, YR + 3, { size: 50, weight: 700, base: 'middle' }); g.restore();
  }
  K.tag(g, K.num(KMS) + ' km/sn', x0 + 2 * R + 18 + wT + 46 + wTag / 2, YR, { size: 32, bg: C.yellow, fg: C.ink, weight: 800, k: pk(t, b.IN + .32) });
}

// shot 5: "Bu cümle bittiğinde, başladığın yerden bin kilometre uzakta olacaksın."  u.say = [start of the line]
const cam = new K.Cam();
export function draw(g, t, u) {
  // ---- the beats, all on the shot's own clock so they follow the voice when it is recorded again
  const IN = .03;                                    // the first frames are bare cream; from here things pop in
  const START = u.say[0] - LEAD;                     // the counter and the sofa start just before the sentence does
  const T350 = START + 350 / KMS;                    // the counter passes İstanbul → Ankara
  const T1000 = START + 1000 / KMS;                  // ... and the thousand the sentence promised, 4.35 s in
  const LEAVE = u.dur - .3;                          // from here every piece shrinks away and the sofa shoots out of frame
  const PIN = START + .42;                           // the pin drops where the sofa was
  const run = Math.max(0, t - START), km = KMS * run, go = smooth(seg(t, START, START + .3));
  K.pal.ink = '#1b0f52'; K.pal.glow = '#fffbc8';
  const leave = seg(t, LEAVE, u.dur - 2 / 60); left = 1 - leave * leave;

  const kc = t / u.dur;
  cam.set(lerp(CAM.x0, CAM.x1, kc), 540, lerp(CAM.z0, CAM.z1, kc));
  g.fillStyle = C.cream; g.fillRect(0, 0, K.W, K.H);
  layer(g, cam, .45, g => ground(g, t, IN));
  layer(g, cam, .7, g => specks(g, t, IN));
  layer(g, cam, 1, g => {
    // where you started: a pad with a dashed ring that keeps turning, the track, then the name plate and the pin
    let k = pk(t, IN + .02);
    if (k > 0) fill(g, P.ellipse(X0, TY, 132 * k, 34 * k), C.hi);
    track(g, t, IN, START);
    if (k > 0) { g.save(); g.setLineDash([24, 21]); g.lineDashOffset = -t * 38; stroke(g, P.ellipse(X0, TY, 132 * k, 34 * k), C.violet, 9); g.restore(); }
    k = pk(t, IN + .3);
    if (k > 0) { fill(g, P.pill(X0, TY + 46, X0, TY + 46 + 30 * k, 6), C.violet); K.tag(g, 'Başladığın yer', X0, TY + 108, { size: 30, bg: C.violet, k }); }
    pin(g, X0, TY - 3, 30, 106, pk(t, PIN, .36, 2.2), wob(t, .45) * .05);
    // 350 km: as far as İstanbul to Ankara
    k = pk(t, T350, .34, 2);
    if (k > 0) { const x = kmX(350); fill(g, P.pill(x, TY + 24, x, TY + 24 + 52 * k, 6), C.violet2); dot(g, x, k); plate(g, ['İstanbul', '>', 'Ankara · 350 km'], x, TY + 108, { size: 30, bg: C.violet2, arrow: C.mint, k: pk(t, T350 + .08, .34, 2) }); }
    // 1.000 km: a flag behind the sofa, its plate above the rider's head
    k = pk(t, T1000, .36, 2.2);
    const fx = kmX(1000);
    if (k > 0) {
      dot(g, fx, k);
      g.save(); g.translate(fx, TY - 10); g.scale(k, k);
      fill(g, P.pill(0, 0, 0, -FLAG_H, 10), C.ink); fill(g, P.circle(0, -FLAG_H - 5, 11), C.pink);
      g.translate(5, -FLAG_H + 34); g.rotate(wob(t, .9) * .03);
      K.tag(g, K.num(1000) + ' km', 0, 0, { size: 36, bg: C.yellow, fg: C.ink, align: 'left', tip: 'r', weight: 800 }); g.restore();
    }
    // the sofa: it rests on the pad, then lifts a little, leans back and goes, at the counter's own pace
    k = pop(t, IN + .06, .36);
    if (k > 0) {
      const sx = kmX(km) + 1500 * leave * leave, sy = TY - go * (15 + 4 * wob(t, .8)), bl = (t + .4) % 2.3 > 2.18 ? 1 : 0;
      fill(g, P.ellipse(sx, TY + 2, (150 - 26 * go) * k, (12 - 3 * go) * k), rgba(C.ink, .16 * left));
      speedLines(g, sx, sy, .5, t, go, [C.violet, C.pink, C.mint]);
      sofaRide(g, { x: sx, y: sy, s: .5 * k, t, wind: go, up: smooth(seg(t, START - .05, START + .3)), tilt: -.05 * go + .008 * wob(t, .7), look: [.75, -.25], blink: bl, brow: .8 * go, mouth: go > .5 ? 'o' : 'small' });
    }
    burst(g, fx + 122, TY - 10 - FLAG_H + 34, t, T1000, [C.pink, C.violet, C.mint, C.yellow]);
  });
  hud(g, t, { IN, START, T1000, km, run });
  return { vig: 0 };
}
