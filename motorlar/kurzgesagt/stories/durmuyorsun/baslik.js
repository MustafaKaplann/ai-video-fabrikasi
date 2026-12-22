// baslik.js : the title card. Glow mode: a night that runs from deep navy down to violet, stars streaking sideways,
// the sofa flying as the emblem and the title arriving letter by letter. Nothing on it ever comes to rest: that is
// the film's whole point. The sofa and its speed lines are the ones from the counter scene (sayac.js).
import * as K from '/engine/src/kit.js';
import { P, fill, stroke, glow, beam, rays, rgba, mix, layer, wob, seg, smooth, eout, back, pop, hash, W, H } from '/engine/src/kit.js';
import { sofaRide, speedLines, SOFA } from './sayac.js';

const C = { top: '#07062a', mid: '#1b1568', low: '#4c3ad0', cream: '#fffbc8', cyan: '#39d7ff', blue: '#2f6bff', pink: '#ff2e88', violet: '#7b4dff', yellow: '#ffd23f' };
const EX = 960, EY = 286;                            // the middle of the emblem
const Y1 = 556, Y2 = 704, S1 = 84, S2 = 150;         // the two lines of the title: where they sit and how big they are
const STAG = .04, FLY = .34, FROM = 110;             // letters leave 0.04 s apart, fly for 0.34 s, from 110 px to the left (further and they cross the ones that have landed)
const DRIFT = 12;                                    // px a second: the landed title keeps sliding to the right

// stars that streak sideways: a bright head and a tail that fades behind it. Called three times, for three depths.
function streaks(g, t, seed, n, speed, len, size, a) {
  const r = K.rng(seed), span = W + 700;
  for (let i = 0; i < n; i++) {
    const y = r() * H, sp = speed * (.6 + .8 * r()), x = ((r() * span - t * sp) % span + span) % span - 350, l = len * (.5 + r()), s = size * (.6 + .9 * r() * r());
    const c = ['#ffffff', '#bfe8ff', '#ffd9f2'][i % 3], al = a * (.45 + .55 * r()) * (.72 + .28 * Math.sin(t * (1 + 2 * r()) + r() * 9));
    g.fillStyle = K.lin(g, x, 0, x + l, 0, rgba(c, al * .8), rgba(c, 0)); g.beginPath(); P.pill(x, y, x + l, y, s * 1.7)(g); g.fill();
    fill(g, P.circle(x, y, s), rgba(c, al));
  }
}
// tone on tone: wide orbits round the emblem, each with a small world on it, and soft bands that flow along the bottom
function tone(g, t) {
  [[250, 34], [400, -24], [580, 18], [790, -13]].forEach(([R, sp], i) => {
    g.save(); g.setLineDash([R * .42, R * .2]); g.lineDashOffset = -t * sp; stroke(g, P.circle(EX, EY, R), rgba(C.violet, .19 - i * .025), 10 - i * 1.5); g.restore();
    const a = i * 2.3 + .6 + t * sp / R; fill(g, P.circle(EX + R * Math.cos(a), EY + R * Math.sin(a), 10 + 3 * i), rgba('#9a86ff', .5));
  });
  for (let j = 0; j < 3; j++) {
    g.beginPath(); g.moveTo(-200, H + 200);
    for (let x = -200; x <= W + 200; x += 24) g.lineTo(x, 930 + j * 42 - 36 * Math.sin((x + t * (40 + 30 * j)) * .0042 + j * 2) - 15 * Math.sin((x + t * (70 + 40 * j)) * .011 + j));
    g.lineTo(W + 200, H + 200); g.closePath(); g.fillStyle = rgba('#9a86ff', .12); g.fill();
  }
}
// the emblem: the sofa in flight. A trail of light, sparkles shed behind it, speed lines, hair and hood blown back.
function emblem(g, t, EMB) {
  const k = pop(t, EMB, .38, 1.9); if (k <= 0) return;
  const slide = (eout(seg(t, EMB, EMB + .45)) - 1) * 240;                      // it arrives from the left, already at speed
  const s = .54, x = EX + 54 + slide + 7 * wob(t, .31, 1.3), y = EY + 120 + 9 * wob(t, .55), cy = y - 160 * s, bx = x - SOFA.half * s;   // cy: mid height, bx: the back edge
  g.save(); g.translate(x, cy); g.scale(k, k); g.translate(-x, -cy);
  glow(g, x, cy, 380, C.pink, .3); glow(g, bx - 110, cy + 10, 300, C.cyan, .3);
  beam(g, bx + 60, cy + 8, 168, bx - 660, cy + 8 + 28 * wob(t, .4), 26, C.violet, .62);        // three cones, one inside the other
  beam(g, bx + 60, cy + 12, 112, bx - 500, cy + 12 + 19 * wob(t, .5, 1), 12, C.cyan, .6);
  beam(g, bx + 60, cy + 16, 54, bx - 330, cy + 16 + 11 * wob(t, .6, 2), 5, C.cream, .8);
  for (let i = 0; i < 9; i++) {
    const u = (t * (.6 + .5 * hash(i, 1)) + hash(i, 2)) % 1;
    K.sparkle(g, bx - 30 - u * 560, cy + (hash(i, 3) - .5) * 150 * (1 - .5 * u) + 8 * wob(t, .7, i), 20 * (1 - u) * (.6 + .6 * hash(i, 4)), i % 3 ? '#ffffff' : C.yellow, 1, t * 1.5 + i);
  }
  speedLines(g, x, y, s, t, 1, ['#ffffff', C.cyan, C.pink, C.cream]);
  sofaRide(g, { x, y, s, t, wind: 1, up: 1, tilt: -.07 + .02 * wob(t, .55, .8), look: [.8, -.2], blink: (t + .9) % 2.1 > 1.98 ? 1 : 0, brow: .7, mouth: 'open' });
  g.restore();
}
// one line of the title. Every letter flies in from the left, overshoots a little and lands; once home it keeps a
// small bob of its own. Returns the width of the line.
function flyLine(g, s, cx, y, t, t0, o) {
  const { size, ls, col, shade } = o, ch = [...s];
  g.save(); g.font = `800 ${size}px ${K.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const ws = ch.map(c => g.measureText(c).width), kern = ch.map((c, i) => i < ch.length - 1 ? g.measureText(c + ch[i + 1]).width - ws[i] - ws[i + 1] : 0);   // the font's own pair kerning
  const total = ws.reduce((a, b) => a + b, 0) + kern.reduce((a, b) => a + b, 0) + ls * (ch.length - 1);
  let x = cx - total / 2;
  ch.forEach((c, i) => {
    const ti = t0 + i * STAG, home = x + ws[i] / 2; x += ws[i] + ls + kern[i];
    if (t < ti) return;
    const at = tt => home - (1 - back(seg(tt, ti, ti + FLY), 1.5)) * FROM;      // where the letter is at time tt
    const px = at(t), py = y + size * .03 * smooth(seg(t, ti + FLY * .7, ti + FLY + .3)) * Math.sin(t * 2.6 + i * .8);
    g.globalAlpha = seg(t, ti, ti + .05);
    g.fillStyle = shade; g.fillText(c, px, py + size * .055);
    g.fillStyle = col; g.fillText(c, px, py);
  });
  g.restore(); return total;
}
// the underline: small pills that march to the right for ever, with a bright pulse running through them
function rule(g, t, x0, x1, y, T) {
  const STEP = 46, n = Math.floor((x1 - x0) / STEP), span = n * STEP, pulse = x0 + (t * 420) % (span + 500) - 150;
  for (let i = 0; i < n; i++) {
    const d = (i * STEP + t * 110) % span, x = x0 + d, k = pop(t, T + d / span * .3, .3) * smooth(Math.min(d, span - d) / 70); if (k <= 0) continue;
    const hot = Math.exp(-Math.pow((x - pulse) / 95, 2));
    fill(g, P.pill(x - 12 * k, y, x + 12 * k, y, (9 + 6 * hot) * k), mix(i % 4 ? C.pink : C.cyan, C.cream, hot * .85));
  }
}

// shot 8: the emblem is there from the first frame, the title lands by 1.2 s and the narrator reads it out (L10, placed
// by story.js). The beats count from the shot's first frame, not from the line. The card keeps moving to the end of the film.
const cam = new K.Cam();
export function draw(g, t, u) {
  // ---- the beats (they count from the shot's first frame; the spoken title is timed in story.js to land with the last letter)
  const EMB = -.1;                                   // the emblem is already popping in on the first frame after the cut
  const HIC = .28;                                   // the first letter of "HİÇ" leaves
  const MAIN = .42;                                  // the first letter of "DURMUYORSUN" leaves
  const LANDED = MAIN + 10 * STAG + FLY;             // its last letter is home: 1.16 s
  const RULE = LANDED - .3;                          // the underline rolls out under the letters as they land
  K.pal.ink = '#1b0f52'; K.pal.glow = '#fffbc8';
  const tx = 960 + DRIFT * (t - u.dur / 2);          // the title's middle: it crosses the centre half-way through the shot

  cam.set(960, 520, 1 + .016 * t);                   // a slow push in for the whole shot
  K.backdrop(g, C.top, [.55, C.mid], C.low);
  layer(g, cam, .3, g => streaks(g, t, 11, 72, 26, 24, 1.9, .9));              // far stars: slow, short tails
  layer(g, cam, .55, g => tone(g, t));
  layer(g, cam, .7, g => streaks(g, t, 12, 36, 95, 90, 2.3, .9));               // nearer: faster, longer
  layer(g, cam, 1, g => {
    glow(g, EX, EY, 600, '#4b5bff', .42); rays(g, EX, EY, 150, 800, 14, C.violet, .1, t * .05);   // the centre is lit
    glow(g, 960, Y2 - 20, 820, C.violet, .22);
    emblem(g, t, EMB);
    flyLine(g, K.trUp('hiç'), tx, Y1, t, HIC, { size: S1, ls: 36, col: C.cyan, shade: C.blue });
    const w = flyLine(g, K.trUp('durmuyorsun'), tx, Y2, t, MAIN, { size: S2, ls: 14, col: C.cream, shade: C.pink });
    rule(g, t, tx - w / 2 + 6, tx + w / 2, Y2 + S2 * .5 + 36, RULE);
    for (const [dx, dy, r, ph] of [[-w / 2 - 44, -70, 22, 0], [w / 2 + 40, 44, 17, 2], [w / 2 + 6, -96, 12, 4]]) K.sparkle(g, tx + dx, Y2 + dy, r * pop(t, LANDED + ph * .04, .3) * (.65 + .35 * wob(t, .7, ph)), C.cream, 1, t * .6 + ph);
  });
  layer(g, cam, 1.5, g => streaks(g, t, 13, 7, 560, 320, 5, .5));               // close to the lens: a few long ones
  return { vig: .42, vigColor: '#04021a' };
}
