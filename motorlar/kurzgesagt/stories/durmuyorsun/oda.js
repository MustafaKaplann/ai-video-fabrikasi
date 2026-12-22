// oda.js : the room at night. Three shots use it: the opening ("you are sitting still"), the return ("nothing stands
// still") and the close-up of the face. Everything is built from the kit's grammar: flat fill, one dark band, one light
// band, pills for highlights, light drawn as shapes. Background things are tone on tone so the eye stays on the sofa.
import * as K from '/engine/src/kit.js';
import { P, fill, stroke, solid, clipTo, dark, lite, mix, rgba, glow, beam, layer, wob, seg, smooth, eio, eout, lerp, hash, TAU } from '/engine/src/kit.js';
import { person, cat } from '/engine/src/figure.js';

export const C = {
  wall: '#100d47', floor: '#0c0a3a', rug: '#c9502e', rug2: '#e8703a', moonlit: '#12356e',
  sofa: '#e8336d', sofaD: '#9c1c66', sofaL: '#ff6a8f', frame: '#2b2496', ghost: '#231d7c', ghost2: '#2d2690',
  lamp: '#ffd23f', warm: '#ffb347', cyan: '#39d7ff', moon: '#fffbc8', leaf: '#0f3f7a', leaf2: '#15559a', mint: '#3fe0b5',
};

const CLK = 830;                                                       // where the wall clock hangs (x)

// the view through the window: sky, moon, stars, a skyline. shift = how far the stars have slid (0 in the opening).
function sky(g, t, streak) {
  g.fillStyle = K.lin(g, 0, 150, 0, 600, '#082a66', [.6, '#0f4a9a'], '#1a7ab8'); g.fillRect(1330, 150, 380, 450);
  const r = K.rng(5);
  for (let i = 0; i < 16; i++) {
    const x = 1330 + r() * 380, y = 160 + r() * 300, s = 1.2 + 2.4 * r() * r(), tw = .55 + .45 * Math.sin(t * (1 + r() * 2) + r() * 9), len = streak * (40 + 120 * r());
    g.globalAlpha = (.5 + .5 * r()) * tw; g.strokeStyle = g.fillStyle = i % 5 ? '#ffffff' : '#9fe6ff';
    if (len > 2) { g.lineWidth = s * 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - len, y + len * .22); g.stroke(); }
    else { g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
  }
  g.globalAlpha = 1;
  glow(g, MOON[0], MOON[1], 120, C.moon, .6);
  solid(g, P.circle(MOON[0], MOON[1], MOON[2]), { fill: C.moon, dark: [9, 7, '#e3d6a8'] });
  fill(g, P.circle(1600, 250, 7), '#ecdfb0'); fill(g, P.circle(1626, 276, 5), '#ecdfb0');
  // skyline: three tones of the same blue, a few windows lit
  const b = [[1330, 470, 70], [1392, 430, 54], [1440, 500, 80], [1512, 452, 62], [1568, 520, 60], [1622, 478, 88]];
  b.forEach(([x, y, w], i) => { fill(g, P.rrect(x, y, w, 200, [8, 8, 0, 0]), i % 2 ? '#0d3a78' : '#0a2c60'); for (let k = 0; k < 4; k++) if (hash(i, k) > .62) fill(g, P.rrect(x + 10 + (k % 2) * (w - 34), y + 16 + (k >> 1) * 30, 12, 12, 3), hash(k, i) > (.5 + .3 * Math.sin(t * .7 + k)) ? '#ffd23f' : '#1a5aa8'); });
}

// room: o = { t, look [x, y], blink, brow, mouth, stir 0..1 (the room starts to feel the motion), streak 0..1 (stars
//             streak past the window), up 0..1 (the head lifts from the phone) }
export function room(g, cam, o) {
  const t = o.t, stir = o.stir || 0, up = o.up || 0;
  K.pal.ink = '#1b0f52'; K.pal.glow = '#fffbc8';
  // ---- far: the wall and what hangs on it
  layer(g, cam, FAR, g => {
    g.fillStyle = C.wall; g.fillRect(-400, -300, 2720, 1160);                              // one flat colour: big quiet areas are part of the look
    // picture frames above the sofa
    solid(g, P.rrect(500, 170, 170, 124, 14), { fill: C.frame, dark: [6, 6, dark(C.frame, .3)] });
    clipTo(g, P.rrect(514, 184, 142, 96, 8), g => { g.fillStyle = K.lin(g, 0, 184, 0, 280, '#3a2bb4', '#6a3fd0'); g.fillRect(514, 184, 142, 96); fill(g, P.circle(620, 216, 15), '#ff8fb0'); fill(g, P.blob([[500, 290], [550, 236], [590, 262], [630, 240], [670, 290]]), '#221a7a'); });
    // clock: the one thing in the room that admits time is passing
    solid(g, P.circle(CLK, 236, 60), { fill: '#3a2bb4', dark: [7, 8, '#2a1f92'], lite: [-4, -5, '#5a48d8'] }); fill(g, P.circle(CLK, 236, 46), '#1f1876');
    for (let i = 0; i < 4; i++) fill(g, P.circle(CLK + 38 * Math.cos(i * TAU / 4), 236 + 38 * Math.sin(i * TAU / 4), 3.6), '#6f5cf0');
    const tick = Math.floor(t) + eout(seg(t % 1, 0, .14)), sa = (tick / 60) * TAU - Math.PI / 2 + 1.1;
    stroke(g, q => { q.moveTo(CLK, 236); q.lineTo(CLK + 20, 236 - 12); }, '#b9aaff', 6); stroke(g, q => { q.moveTo(CLK, 236); q.lineTo(CLK - 8, 236 - 30); }, '#b9aaff', 5);
    stroke(g, q => { q.moveTo(CLK - 9 * Math.cos(sa), 236 - 9 * Math.sin(sa)); q.lineTo(CLK + 36 * Math.cos(sa), 236 + 36 * Math.sin(sa)); }, '#ff5c8a', 3); fill(g, P.circle(CLK, 236, 5), '#ff5c8a');
    // window
    solid(g, P.rrect(1306, 126, 428, 498, 30), { fill: C.frame, dark: [8, 8, dark(C.frame, .32)], lite: [-4, -4, lite(C.frame, .12)] });
    clipTo(g, P.rrect(1330, 150, 380, 450, 14), g => sky(g, t, o.streak || 0));
    fill(g, P.rrect(1512, 150, 16, 450, 0), C.frame); fill(g, P.rrect(1330, 366, 380, 14, 0), C.frame);
    fill(g, P.rrect(1290, 608, 460, 30, 12), lite(C.frame, .1));
    // curtains: pills that breathe
    for (const [x, s, ph] of [[1262, 1, 0], [1778, -1, 1.3]]) for (let i = 0; i < 2; i++) {
      const sw = wob(t, .16, ph + i) * (5 + stir * 26) * s;
      fill(g, P.blob([[x + s * i * 30 - 20, 96], [x + s * i * 30 + 20, 96], [x + s * i * 30 + 22 + sw, 640], [x + s * i * 30 - 22 + sw, 640]], .4), '#3a2bb4');
    }
    fill(g, P.rrect(1210, 80, 620, 26, 13), '#4c3ad0');
  });
  // ---- the plane we look at: floor, lamp, sofa, you, table, cat
  layer(g, cam, 1, g => {
    g.fillStyle = C.floor; g.fillRect(-500, 760, 2920, 700);
    fill(g, P.rrect(-500, 752, 2920, 14, 0), '#1c1670');                                   // skirting line, tone on tone
    fill(g, P.poly([[1330, 770], [1710, 770], [1560, 1090], [1040, 1090]], 0), C.moonlit);    // moonlight from the window lies on the floor as a flat shape
    solid(g, P.ellipse(800, 936, 590, 86), { fill: C.rug, dark: [0, 12, dark(C.rug, .3)] }); fill(g, P.ellipse(800, 930, 470, 56), C.rug2);
    // plant
    const sway = wob(t, .11) * (.03 + stir * .09);
    for (const [a, l, c] of [[-1.9, 250, C.leaf], [-1.2, 290, C.leaf2], [-.75, 230, C.leaf], [-2.4, 210, C.leaf2], [-1.55, 320, C.leaf], [-.4, 170, C.leaf2]]) {
      const aa = a + sway * (1 + l / 300), ex = 96 + Math.cos(aa) * l, ey = 800 + Math.sin(aa) * l, nx = -Math.sin(aa), ny = Math.cos(aa), w = l * .17;
      fill(g, P.blob([[96, 800], [96 + Math.cos(aa) * l * .5 + nx * w, 800 + Math.sin(aa) * l * .5 + ny * w], [ex, ey], [96 + Math.cos(aa) * l * .5 - nx * w, 800 + Math.sin(aa) * l * .5 - ny * w]]), c);
    }
    solid(g, P.poly([[40, 790], [152, 790], [136, 900], [56, 900]], [10, 10, 22, 22]), { fill: '#33299e', dark: [8, 6, '#261f86'], lite: [-4, -4, '#4a3cc0'] });
    // lamp: light is a shape. A cone, a pool on the floor, a halo round the shade.
    const lsw = wob(t, .21) * stir * .05;
    fill(g, P.ellipse(300, 910, 62, 14), '#231c80'); stroke(g, q => { q.moveTo(300, 906); q.lineTo(300, 330); }, '#3a2bb4', 12);
    fill(g, P.ellipse(300, 918, 330, 46), rgba(C.warm, .3));
    beam(g, 300, 336, 150, 300, 930, 640, C.lamp, .2);
    g.save(); g.translate(300, 236); g.rotate(lsw);
    solid(g, P.poly([[-74, 100], [74, 100], [44, 0], [-44, 0]], [14, 14, 18, 18]), { fill: K.lin(g, 0, 0, 0, 100, '#ffb347', '#ffe27a'), base: C.lamp, dark: [-10, 0, '#ff9a3d'], gloss: [[-30, 22, -40, 70, 9, .5]] });
    g.restore();
    glow(g, 300, 330, 250, C.lamp, .5); glow(g, 300, 330, 110, '#fff6c9', .5);
    // sofa
    fill(g, P.ellipse(790, 904, 440, 30), dark(C.rug, .5));                                 // its shadow on the rug
    solid(g, P.rrect(452, 440, 676, 380, 76), { fill: C.sofaD, dark: [0, 14, dark(C.sofaD, .25)] });
    for (const x of [486, 796]) solid(g, P.rrect(x, 470, 298, 262, 56), { fill: C.sofa, dark: [12, 12, mix(C.sofa, C.sofaD, .6)], lite: [-6, -7, C.sofaL], gloss: [[x + 46, 496, x + 150, 492, 10, .22]] });
    solid(g, P.rrect(478, 688, 624, 120, 44), { fill: lite(C.sofa, .08), dark: [0, 12, mix(C.sofa, C.sofaD, .5)], lite: [0, -7, C.sofaL] });
    solid(g, P.rrect(456, 772, 668, 116, 40), { fill: mix(C.sofa, C.sofaD, .35), dark: [0, 12, C.sofaD], lite: [0, -5, mix(C.sofa, C.sofaL, .3)] });
    for (const x of [392, 1070]) solid(g, P.rrect(x, 592, 118, 300, 56), { fill: C.sofa, dark: [10, 10, mix(C.sofa, C.sofaD, .6)], lite: [-6, -8, C.sofaL], gloss: [[x + 30, 612, x + 80, 612, 9, .25]] });
    fill(g, P.rrect(476, 884, 44, 26, [0, 0, 10, 10]), '#3a1470'); fill(g, P.rrect(1060, 884, 44, 26, [0, 0, 10, 10]), '#3a1470');
    // you
    const bob = wob(t, .23) * 1.5, lk = [lerp(.1, o.look?.[0] ?? 0, up), lerp(.85, o.look?.[1] ?? -.5, up)];
    const phone = g => { g.rotate(-.18 + up * .25); solid(g, P.rrect(-45, -70, 50, 86, 11), { fill: '#2a1f92', dark: [5, 5, '#1b0f52'], lite: [-3, -3, C.cyan] }); fill(g, P.circle(-20, -54, 5), '#4c3ad0'); };
    person(g, { x: 790, y: 508 + bob, s: 1.36, c: { top: C.mint, skin: '#ff8f8f', hair: '#2a1470', bottom: '#4b5bff', shoe: '#e9e4ff' },
      pose: { sit: true, hood: true, breath: .5 + .5 * wob(t, .23), handL: [-21, 126 + up * 36], handR: [26, 118 + up * 36], holdR: phone, footL: [-58, 292], footR: [50, 292] },
      head: { look: lk, blink: o.blink || 0, brow: o.brow || 0, mouth: o.mouth || 'small', hair: 'short', tilt: lerp(.07, -.03, up), dy: lerp(12, -8, up), light: [-.6, -1] } });
    glow(g, 808, 600 + up * 54, 230 - up * 90, C.cyan, .34 - up * .16);                      // the phone lights the face and chest
    // side table, mug, steam
    fill(g, P.ellipse(1262, 912, 70, 14), dark(C.rug, .5)); stroke(g, q => { q.moveTo(1262, 906); q.lineTo(1262, 716); }, '#3a2bb4', 14);
    solid(g, P.ellipse(1262, 706, 112, 24), { fill: '#4c3ad0', dark: [0, 8, '#33299e'], lite: [0, -4, '#6f5cf0'] });
    const tea = wob(t, .5) * stir * .16;
    stroke(g, q => { q.arc(1298, 668, 15, -1.2, 1.2); }, '#ff9a3d', 8);
    solid(g, P.rrect(1238, 640, 54, 58, [8, 8, 20, 20]), { fill: '#ffb347', dark: [8, 4, '#ff7f3d'], gloss: [[1250, 652, 1250, 680, 6, .5]] });
    g.save(); g.translate(1265, 643); g.rotate(tea); fill(g, P.ellipse(0, 0, 25, 6), '#7a2f1a'); g.restore();
    for (let i = 0; i < 3; i++) { const u = ((t * .32 + i / 3) % 1), y = 630 - u * 96, a = Math.sin(u * Math.PI) * .34; stroke(g, P.curve([[1254 + i * 11 + wob(t + i, .3) * 5, y + 26], [1262 + i * 11 + wob(t + i, .5, 2) * 9, y + 8], [1256 + i * 11 + wob(t + i, .4, 4) * 9, y - 12]]), rgba('#c9bcff', a), 6); }
    // cat on the rug
    const cb = (t + 1.3) % 4.2 < .14 ? 1 : 0;
    fill(g, P.ellipse(1474, 1002, 96, 12), rgba('#0a0830', .5));
    cat(g, { x: 1470, y: 1000, s: 1.02, c: '#3b55d6', tail: wob(t, .35) * (.6 + stir), look: lerp(-.6, .3, stir), ear: wob(t, 1.2) * stir, blink: stir > .3 ? 0 : cb });
    K.motes(g, 3, 12, t, [120, 340, 380, 540], '#ffe9a8', .5, 3, [4, -9]);
  });
}

const MOON = [1612, 262, 40], FAR = .88;                                // the Moon in the window, and the depth of the layer it is on
// shot 1: "Şu an hiç kıpırdamadan oturuyorsun. Ya da öyle sanıyorsun."  u.say = [start of line 1, start of line 2] (shot time)
const cam = new K.Cam();
export function draw(g, t, u) {
  const [a, b] = u.say, turn = b + .5;                                 // the room wakes up on "öyle sanıyorsun"
  const stir = smooth(seg(t, turn, turn + 1.1)), out = eio(seg(t, u.dur - .7, u.dur - .04));
  // a slow push in, then the lens flies out through the window, straight at the Moon
  const push = smooth(seg(t, -.4, turn + .6));
  const z = lerp(1.0, 1.22, push) * lerp(1, 9, out * out);
  const aim = [K.W / 2 + (MOON[0] - K.W / 2) / FAR, K.H / 2 + (MOON[1] - K.H / 2) / FAR];      // the lens position that puts the Moon (on the far layer) in the middle
  cam.set(lerp(lerp(1070, 900, push), aim[0], out), lerp(lerp(548, 585, push), aim[1], out), z, stir * wob(t, .4) * .006 * (1 - out));
  const bl = (t % 3.1 > 2.96 || (t > turn + .1 && t < turn + .24)) ? 1 : 0;
  room(g, cam, { t, stir, up: smooth(seg(t, turn - .1, turn + .5)), look: [.3, -.55], blink: bl, brow: .7 * stir, mouth: stir > .5 ? 'o' : 'small' });
  // the join to the next scene: a flat cream disc grows out of the Moon until nothing else is left (dunya.js opens on that cream)
  const full = K.ein(seg(t, u.dur - .3, u.dur - 1 / 60));
  if (full > 0) {
    const zf = Math.pow(cam.z, FAR), mx = K.W / 2 + zf * (MOON[0] - (K.W / 2 + (cam.x - K.W / 2) * FAR)), my = K.H / 2 + zf * (MOON[1] - (K.H / 2 + (cam.y - K.H / 2) * FAR));
    g.globalAlpha = seg(full, 0, .25); fill(g, P.circle(mx, my, lerp(MOON[2] * zf, 1180, full)), C.moon); g.globalAlpha = 1;
  }
  return { vig: .14 * (1 - full), vigColor: '#04021a' };
}

// shot 7: "Evrende durak yok, mola yok, sabit bir nokta yok. Gel, nereye gittiğimize birlikte bakalım."
// The same room; now the stars streak past the window. The three things the sentence denies pop up as badges and are
// swept away at once (a stop, a pause, a fixed point). Then the lens closes in on the face.  u.say = [line 8, line 9]
const cam2 = new K.Cam();
// seconds after line 8 starts, read off the recorded line: when each noun is said (the badge pops) and when its "yok"
// is said (the badge is swept away)
export const NOUN = [.6, 1.55, 2.65], YOK = [1.1, 1.9, 3.35];
const ICON = [
  g => { stroke(g, q => { q.moveTo(0, 12); q.lineTo(0, 44); }, '#2a1470', 9); solid(g, P.rrect(-27, -42, 54, 54, 12), { fill: '#4b5bff', dark: [5, 5, '#3340d0'] }); K.text(g, 'D', 0, -13, { size: 38, weight: 800 }); },   // a bus stop sign
  g => { for (const x of [-15, 15]) solid(g, P.rrect(x - 9, -28, 18, 56, 8), { fill: '#ff2e88', dark: [4, 4, '#c81e78'] }); },                                                                                // a pause
  g => { fill(g, P.poly([[-21, 2], [21, 2], [0, 40]], 5), '#d9483a'); solid(g, P.circle(0, -12, 26), { fill: '#ff6a4d', dark: [6, 5, '#d9483a'] }); fill(g, P.circle(0, -12, 10), '#fffbc8'); },                           // a pin on a map
];
function badge(g, t, i, x, y) {
  const k = K.pop(t, NOUN[i], .26), go = K.ein(seg(t, YOK[i], YOK[i] + .36));
  if (k <= 0 || go >= 1) return;
  const bx = x - go * 1500, rot = -go * 1.1 + wob(t, .9, i) * .04 * (1 - go);
  for (let j = 0; j < 4; j++) { const a = go * (1 - go) * 4 * .8; if (a > .02) stroke(g, q => { q.moveTo(bx + 90 + j * 6, y - 42 + j * 28); q.lineTo(bx + 90 + 260 * go + j * 40, y - 42 + j * 28); }, rgba('#fffbc8', a), 8); }
  g.save(); g.translate(bx, y + (1 - k) * 30); g.rotate(rot); g.scale(k * 1.3, k * 1.3);
  fill(g, P.circle(5, 8, 74), rgba('#04021a', .35));
  solid(g, P.circle(0, 0, 74), { fill: '#fffbc8', dark: [7, 8, '#e6d39a'], lite: [-4, -5, '#ffffff'] });
  ICON[i](g); g.restore();
}
export function draw2(g, t, u) {
  const [a, b] = u.say, k = eio(seg(t, b - .55, b + .75));
  cam2.set(lerp(lerp(1010, 950, smooth(seg(t, 0, b))), 800, k), lerp(560, 392, k), lerp(lerp(1.02, 1.12, smooth(seg(t, 0, b))), 3.3, k), wob(t, .3) * .008);
  const bl = (t % 2.7 > 2.58) ? 1 : 0, hit = YOK.reduce((m, y) => Math.max(m, 1 - Math.abs(t - a - y - .1) / .25), 0);
  room(g, cam2, { t: t + 40, stir: 1, streak: smooth(seg(t, -.2, 1.2)), up: 1, look: [lerp(.9, .1, k), lerp(-.35, -.75, k)], blink: bl, brow: lerp(.3, .9, k) + .3 * Math.max(0, hit), mouth: k > .5 ? 'small' : 'flat' });
  for (let i = 0; i < 3; i++) badge(g, t - a, i, 1085, 262);
  const open = 1 - seg(t, 0, .32);                                     // joins the scene before: its pale bloom clears
  if (open > 0) { g.fillStyle = rgba('#eaf6ff', open * open); g.fillRect(0, 0, K.W, K.H); }
  return { vig: .14, vigColor: '#04021a' };
}
