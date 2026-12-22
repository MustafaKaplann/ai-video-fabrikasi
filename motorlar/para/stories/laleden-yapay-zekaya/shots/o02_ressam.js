// o02_ressam : one room, two shots.
//  default  o02 (69.00-71.00, 2.0 s) MID, WINDOW DAYLIGHT (spring). A painter (beret, paint-smudged smock) sits at a carpeted
//           table and paints the flamed tulip in watercolour into an open tulip book on a writing slope; the real tulip
//           stands in a glass vase in the beam of the tall leaded window. Each brush stroke lays a red flame on the page.
//           Pinned studies, pigment jars, brush jar, rinse glass, mussel-shell paint dishes, easel. Camera: a slow creep
//           (about .9 %/s zoom, .7 % of the width per second of slide). VO "...resmini yaptırıyor." (to 70.17)
//  katalog  o07 (78.30-80.20, 1.9 s) MID, WARM WINDOW LIGHT, winter outside (frost on the panes, snow on the roofs). The
//           seller turns a page of the finished book for the buyer: "Viceroy" lands on the left and "Semper Augustus" is
//           revealed on the right. The buyer lights up, the seller is sly. Tag "1636 · KIŞ". Calm push in.
//           VO D07a "Bin altı yüz otuz altı kışında," (78.41-80.23)
import * as THREE from 'three';
import { card, lerp, clamp01, smoother, ramp, rng } from '/engine/src/layer.js';
import { setCam, hangTag, glowTex } from '/engine/src/kit.js';
import { CAST, blink, OUT } from '/engine/src/kukla.js';
import { kuklaCardX, headSpace, plane, box, standee, flamedTulip, tulipLeaf, PAGES, paperPaint, pageArt, pageName, pagePaint,
  handAt, worldOf, DAY, openPalm, pinch, STROKE, INK, lg, ink, fillInk } from './_lale_kitabi.js';
import * as O from './_ressam_oda.js';

// ---- the painter: paint-smudged smock, falling collar, a soft dark beret (drawn on top), short hair, moustache
const PAINTER = { skin: '#f6e8da', hair: { style: 'short', col: '#6a4a30' }, hat: null, collar: 'flat', coat: '#cdbf9f', trim: null, pants: '#4a3a30', moustache: '#6a4a30', cheeks: .08 };
function painterAfter(g, p) {
  const dy = p.sit ? .25 : 0;
  // paint smudges on the smock
  for (const [x, y, r, c] of [[-.45, -2.0, .07, '#c8382c'], [-.3, -1.75, .05, '#5a8a3a'], [.38, -2.2, .06, '#c89a40'], [.5, -1.9, .045, '#2a4a9a'], [-.55, -2.35, .04, '#c8382c'], [.2, -1.6, .05, '#c8382c']]) {
    g.fillStyle = c; g.globalAlpha = .75; g.beginPath(); g.ellipse(x, y + dy, r * 1.3, r, .5, 0, 7); g.fill(); g.globalAlpha = 1; }
  g.save(); const hy = headSpace(g, p);
  g.beginPath(); g.ellipse(.12, hy - .78, 1.12, .42, -.16, 0, 7);
  const gr = g.createLinearGradient(-1, hy - 1.2, 1.2, hy - .4); gr.addColorStop(0, '#5a3a4a'); gr.addColorStop(1, '#2a1a24'); g.fillStyle = gr; g.fill(); g.lineWidth = .075; g.strokeStyle = OUT; g.stroke();
  g.beginPath(); g.moveTo(.05, hy - 1.18); g.lineTo(.12, hy - 1.38); g.lineWidth = .1; g.stroke();
  g.fillStyle = 'rgba(255,230,200,.25)'; g.beginPath(); g.ellipse(-.35, hy - .95, .4, .1, -.2, 0, 7); g.fill();
  g.restore();
}
// brush in the fist: handle up and back, ferrule, a red-loaded tip down-left. Tip at (-.32, .32) from the hand.
const BRUSH_TIP = [-.32, .32];
function brushProp(load = 1) {
  const f = (g, x, y) => {
    g.save(); g.translate(x, y); g.lineCap = 'round';
    g.strokeStyle = OUT; g.lineWidth = .12; g.beginPath(); g.moveTo(-.06, .06); g.lineTo(.46, -.46); g.stroke(); g.strokeStyle = '#a8743a'; g.lineWidth = .06; g.stroke();
    g.strokeStyle = OUT; g.lineWidth = .11; g.beginPath(); g.moveTo(-.06, .06); g.lineTo(-.15, .15); g.stroke(); g.strokeStyle = '#d0c8b8'; g.lineWidth = .06; g.stroke();
    g.beginPath(); g.moveTo(-.13, .1); g.quadraticCurveTo(-.3, .22, -.33, .33); g.quadraticCurveTo(-.22, .3, -.1, .13); g.closePath(); g.fillStyle = load > .5 ? '#c8382c' : '#7a4a3a'; g.fill(); g.lineWidth = .025; g.strokeStyle = OUT; g.stroke();
    STROKE(g, [[0, 0], [-.14, -.08], [-.04, -.12]]); STROKE(g, [[0, 0], [.06, -.16]]); STROKE(g, [[0, 0], [.16, .02]]);
    g.restore();
  };
  f.key = 'brush' + (load > .5 ? 1 : 0); f.hand = true; return f;
}
// a mussel shell of red paint held in the other hand
const shellProp = (() => { const f = (g, x, y) => { g.save(); g.translate(x + .05, y - .02); g.beginPath(); g.moveTo(-.3, 0); g.bezierCurveTo(-.3, -.16, .12, -.18, .3, -.03); g.quadraticCurveTo(.18, .1, -.3, 0); g.closePath(); g.fillStyle = '#4a4a60'; g.fill(); g.lineWidth = .03; g.strokeStyle = OUT; g.stroke();
  g.beginPath(); g.ellipse(0, -.04, .2, .06, 0, 0, 7); g.fillStyle = '#c8382c'; g.fill(); g.restore(); STROKE(g, [[x, y], [x - .1, y - .12]]); STROKE(g, [[x, y], [x + .12, y - .1]]); }; f.key = 'shell'; f.hand = true; return f; })();

// ---- strokes on the right page (u, v: fractions, v from the top): along the petals from the base to the tips
const PRE = [[[.47, .35], [.42, .16]], [[.44, .32], [.39, .2]]];                       // done before the shot (left petal)
const STROKES = [[.02, .24, [.53, .35], [.53, .13]], [.34, .56, [.58, .35], [.63, .16]], [1.02, 1.24, [.61, .32], [.67, .2]],
  [1.34, 1.56, [.51, .33], [.555, .14]], [1.66, 1.9, [.45, .3], [.4, .17]]];
const GLANCE = [.62, .98];                                                                // he looks at the real tulip

let S;
const BOOK = { x: .08, y: .6, z: .02, tilt: -.68, pw: .36, ph: .48 };

function cutTulipPaint(g, w, h) {
  const x = w * .46, y = h, st = h * .64, s = h * .3;
  tulipLeaf(g, x + w * .02, y - h * .06, h * .42, s * .42, -.5, -.25, { inkW: s * .02 });
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * .05, y - st * .5, x + w * .06, y - st); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = s * .12; g.stroke(); g.strokeStyle = '#6f9a50'; g.lineWidth = s * .07; g.stroke();
  flamedTulip(g, x + w * .06, y - st, s, { seed: 7, open: .38, inkW: .024 });
}

export async function setup(ctx, G) {
  S = { G, both: [], ressam: [], kat: [] };
  const add = (arr, m) => { arr.push(m); return m; };
  // ---- room shell: floor (checker marble), back wall, window (two glasses), curtain
  const F = { x0: -4, x1: 4, z0: -1.7, z1: 3.2 };
  plane(G, F.x1 - F.x0, F.z1 - F.z0, (g, w, h) => O.floorPaint(g, w, h, F), { pos: [0, 0, (F.z0 + F.z1) / 2], rot: [-Math.PI / 2, 0, 0], ppu: 150 });
  const WW = 7, WH = 3.2, M = (w, h) => ({ X: x => (x + WW / 2) * w / WW, Y: y => h - y * h / WH, S: v => v * w / WW });
  plane(G, WW, WH, (g, w, h) => O.wallPaint(g, w, h, M(w, h)), { pos: [0, WH / 2, O.WALLZ], ppu: 380 });
  const gy = (O.WIN.y0 + O.WIN.y1) / 2, gh = O.WIN.y1 - O.WIN.y0;
  S.glassSpring = add(S.ressam, card(G, O.WIN.w, gh, (g, w, h) => O.glassPaint(g, w, h, {}), { px: 320, order: 3, pos: [O.WIN.x, gy, O.WALLZ + .02] }));
  S.glassWinter = add(S.kat, card(G, O.WIN.w, gh, (g, w, h) => O.glassPaint(g, w, h, { winter: true }), { px: 320, order: 3, pos: [O.WIN.x, gy, O.WALLZ + .02] }));
  S.glassSpring.material.color.setScalar(1.0); S.glassWinter.material.color.setScalar(.96);
  S.snow = add(S.kat, card(G, O.WIN.w * .96, gh * .96, (g, w, h, t = 0) => O.snowPaint(g, w, h, t), { px: 130, order: 3, pos: [O.WIN.x, gy, O.WALLZ + .03] }));
  standee(G, .5, 2.35, O.curtainPaint, { x: O.WIN.x + .66, y: .38, z: O.WALLZ + .1, px: 260, order: 4 });
  standee(G, .9, 1.75, O.easelPaint, { x: 2.15, z: -1.15, px: 260, order: 5, k: .72 });
  // ---- the beam (additive) and the motes in it
  const BC = { x0: -2.3, x1: 1.0, y0: .3, y1: 2.8, z: -.98 };
  const fx = x => (x - BC.x0) / (BC.x1 - BC.x0), fy = y => (BC.y1 - y) / (BC.y1 - BC.y0);
  const top = [fx(-1.72), fx(-.92), fy(2.3), fy(.82)], bot = [fx(-1.1), fx(.42), fy(.4)];
  const beam = card(G, BC.x1 - BC.x0, BC.y1 - BC.y0, (g, w, h) => O.beamPaint(g, w, h, { top, bot, cols: 2 }), { px: 110, add: true, order: 8, pos: [(BC.x0 + BC.x1) / 2, (BC.y0 + BC.y1) / 2, BC.z] });
  beam.material.color.setScalar(.7); S.beam = beam;
  const poly = [[top[0], top[2]], [top[1], top[2]], [bot[1], bot[2]], [bot[0], bot[2]], [top[0], top[3]]];
  S.motes = card(G, BC.x1 - BC.x0, BC.y1 - BC.y0, (g, w, h, t = 0) => O.motesPaint(g, w, h, t, poly), { px: 150, add: true, order: 9, pos: [(BC.x0 + BC.x1) / 2, (BC.y0 + BC.y1) / 2, BC.z + .3] });
  // ---- the table: carpet top (light patch + object shadows per variant), hanging front with fringe
  const T = O.TABLE, tw = T.x1 - T.x0, td = T.z1 - T.z0, tcx = (T.x0 + T.x1) / 2, tcz = (T.z0 + T.z1) / 2;
  const tops = {
    ressam: [[-.62, -.12, .09, .25], [1.12, .05, .08, .3], [.5, .28, .05, .12], [.08, -.05, .38, .3]],
    kat: [[-.98, .02, .08, .25], [-.28, .24, .05, .14], [.56, .24, .05, .14], [1.15, -.1, .05, .3], [.08, -.05, .38, .3]],
  };
  S.tableR = add(S.ressam, box(G, [tw, .06, td], [tcx, O.TOP - .03, tcz], { py: (g, w, h) => O.tableTopPaint(g, w, h, { shadows: tops.ressam }), all: '#3a1410' }, 320));
  S.tableK = add(S.kat, box(G, [tw, .06, td], [tcx, O.TOP - .03, tcz], { py: (g, w, h) => O.tableTopPaint(g, w, h, { shadows: tops.kat, light: .9 }), all: '#3a1410' }, 320));
  plane(G, tw + .1, O.TOP - .06, O.carpetFrontPaint, { pos: [tcx, (O.TOP + .06) / 2, T.z1 + .012], ppu: 300 });
  // ---- the book on its writing slope: boards, two pages (a shallow V), a ledge; the turning leaf (katalog)
  const bookG = new THREE.Object3D(); bookG.position.set(BOOK.x, BOOK.y, BOOK.z); bookG.rotation.x = BOOK.tilt; G.add(bookG); S.book = bookG;
  box(G, [.84, .06, .34], [BOOK.x, O.TOP + .03, BOOK.z - .16], { pz: '#3a2414', py: '#4a301c', all: '#24160c' });
  const { pw, ph } = BOOK;
  card(bookG, pw * 2 + .07, ph + .05, (g, w, h) => {
    g.fillStyle = '#4a2416'; g.beginPath(); g.roundRect(0, 0, w, h, w * .02); g.fill();
    g.strokeStyle = '#c8a050'; g.lineWidth = w * .006; g.strokeRect(w * .015, h * .02, w * .97, h * .96);
    g.fillStyle = '#e8dcc0'; g.fillRect(w * .03, h * .035, w * .94, h * .93); g.strokeStyle = 'rgba(120,90,50,.6)'; g.lineWidth = 1; for (let i = 1; i < 5; i++) g.strokeRect(w * .03 + i, h * .035 + i, w * .94 - 2 * i, h * .93 - 2 * i);
    g.strokeStyle = INK; g.lineWidth = w * .006; g.beginPath(); g.roundRect(0, 0, w, h, w * .02); g.stroke();
  }, { px: 700, order: 31, pos: [0, ph / 2, -.012] });
  const pivL = new THREE.Object3D(); pivL.rotation.y = .12; bookG.add(pivL);
  const pivR = new THREE.Object3D(); pivR.rotation.y = -.12; bookG.add(pivR);
  card(pivL, pw, ph, (g, w, h) => pagePaint(g, w, h, PAGES.admirael, { side: 'L' }), { px: 1000, order: 32, pos: [-pw / 2, ph / 2, 0] });
  // right page: o02 = the painting in progress (repainted from cached layers), katalog = the finished Semper Augustus
  const PWp = Math.round(pw * 1000), PHp = Math.round(ph * 1000);
  const mk = (fn) => { const c = document.createElement('canvas'); c.width = PWp; c.height = PHp; fn(c.getContext('2d'), PWp, PHp); return c; };
  S.pg = { paper: mk((g, w, h) => { paperPaint(g, w, h, { side: 'R', seed: PAGES.semper.seed }); pageName(g, w, h, PAGES.semper); }),
    base: mk((g, w, h) => pageArt(g, w, h, PAGES.semper, { layer: 'base' })), full: mk((g, w, h) => pageArt(g, w, h, PAGES.semper)),
    mask: mk(() => {}), tmp: mk(() => {}), done: mk((g, w, h) => pagePaint(g, w, h, PAGES.semper, { side: 'R' })) };
  S.pageR = card(pivR, pw, ph, (g, w, h, mode = 'done', tl = 0) => paintRight(g, w, h, mode, tl), { px: 1000, order: 32, pos: [pw / 2, ph / 2, 0] });
  S.pageMode = '';
  S.pivR = pivR;
  // the turning leaf: front = Gouda (lies on the right), back = Viceroy (lands on the left)
  const leaf = new THREE.Object3D(); leaf.position.z = .004; bookG.add(leaf); S.leaf = leaf; S.kat.push(leaf);
  const lf = card(leaf, pw, ph, (g, w, h) => pagePaint(g, w, h, PAGES.gouda, { side: 'R' }), { px: 900, order: 34, pos: [pw / 2, ph / 2, 0] });
  const lb = card(leaf, pw, ph, (g, w, h) => pagePaint(g, w, h, PAGES.viceroy, { side: 'L' }), { px: 900, order: 34, pos: [pw / 2, ph / 2, -.001], rot: [0, Math.PI, 0] });
  lf.material.side = THREE.FrontSide; lb.material.side = THREE.FrontSide; S.leafCards = [lf, lb];
  // a warm glow over the revealed page (katalog)
  S.pageGlow = card(pivR, pw * 1.6, ph * 1.4, (g, w, h) => glowTex(g, w, h, '255,214,150', .3), { px: 90, add: true, order: 36, pos: [pw / 2, ph / 2, .02] });
  S.kat.push(S.pageGlow);
  // ---- o02 props: vase + the real tulip (in the beam), brush jar, rinse glass, mussel shells, chair
  S.ressam.push(standee(G, .22, .28, O.vasePaint, { x: -.64, y: O.TOP, z: -.1, px: 900, order: 30 }));
  const tp = new THREE.Object3D(); tp.position.set(-.64, O.TOP + .24, -.11); G.add(tp); S.vaseTulip = tp; S.ressam.push(tp);
  card(tp, .42, .6, cutTulipPaint, { px: 1100, order: 29, pos: [0, .3, 0] });
  S.tulipGlow = card(G, .6, .6, (g, w, h) => glowTex(g, w, h, '255,220,160', .2), { px: 80, add: true, order: 33, pos: [-.6, 1.08, -.06] });
  S.ressam.push(S.tulipGlow);
  S.ressam.push(standee(G, .22, .5, O.brushJarPaint, { x: 1.18, y: O.TOP, z: .06, px: 700, order: 45 }));
  S.ressam.push(standee(G, .1, .13, O.rinseGlassPaint, { x: .5, y: O.TOP, z: .3, px: 900, order: 45 }));
  S.ressam.push(standee(G, .4, .1, O.shellsPaint, { x: .9, y: O.TOP - .005, z: .3, px: 900, order: 45 }));
  S.ressam.push(standee(G, .62, 1.18, O.chairPaint, { x: .8, y: 0, z: -.9, px: 400, order: 18, k: .75 }));
  // ---- katalog props: pewter jug, two roemers, an unlit candle, a coin purse
  S.kat.push(standee(G, .22, .32, O.jugPaint, { x: -.98, y: O.TOP, z: .02, px: 700, order: 30 }));
  S.kat.push(standee(G, .1, .17, O.roemerPaint, { x: -.42, y: O.TOP, z: .26, px: 900, order: 45 }));
  S.kat.push(standee(G, .1, .17, O.roemerPaint, { x: .6, y: O.TOP, z: .26, px: 900, order: 45 }));
  S.kat.push(standee(G, .12, .34, O.candleUnlitPaint, { x: 1.2, y: O.TOP, z: -.1, px: 700, order: 45 }));
  // ---- people (seated: lifted .1 so the egg shows above the table)
  S.painter = add(S.ressam, kuklaCardX(G, PAINTER, { h: 1.8, pos: [.8, .1, -.66], order: 40, px: 780 }, painterAfter));
  S.buyer = add(S.kat, kuklaCardX(G, CAST.alici, { h: 1.76, pos: [-.66, .1, -.66], order: 40, px: 780 }));
  S.seller = add(S.kat, kuklaCardX(G, CAST.satici, { h: 1.82, pos: [.84, .1, -.66], order: 40, px: 780 }));
  S.buyerGlow = add(S.kat, card(G, .8, .8, (g, w, h) => glowTex(g, w, h, '255,206,140', .25), { px: 80, add: true, order: 41, pos: [-.62, 1.1, -.6] }));
}

function paintRight(g, w, h, mode, tl) {
  const P = S.pg;
  if (mode === 'done') { g.drawImage(P.done, 0, 0, w, h); return; }
  // painting: paper + the painting without flames + the flames where the brush has been
  g.drawImage(P.paper, 0, 0, w, h); g.drawImage(P.base, 0, 0, w, h);
  const m = P.mask.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, w, h);
  m.lineCap = 'round'; m.lineJoin = 'round'; m.strokeStyle = '#fff'; m.lineWidth = w * .1;
  const seg = (a, b, k) => { m.beginPath(); m.moveTo(a[0] * w, a[1] * h); m.lineTo(lerp(a[0], b[0], k) * w, lerp(a[1], b[1], k) * h); m.stroke(); };
  for (const [a, b] of PRE) seg(a, b, 1);
  for (const [t0, t1, a, b] of STROKES) { const k = clamp01((tl - t0) / (t1 - t0)); if (k > 0) seg(a, b, k); }
  const t = P.tmp.getContext('2d'); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, w, h); t.drawImage(P.full, 0, 0, w, h);
  t.globalCompositeOperation = 'destination-in'; t.filter = 'blur(2px)'; t.drawImage(P.mask, 0, 0); t.filter = 'none'; t.globalCompositeOperation = 'source-over';
  g.drawImage(P.tmp, 0, 0);
}
// the brush tip on the right page at (u, v), lifted `lift` metres off the page
function pagePoint(u, v, lift = 0) { return worldOf(S.pivR, u * BOOK.pw, (1 - v) * BOOK.ph, .004 + lift); }
function brushAt(tl) {
  for (let i = 0; i < STROKES.length; i++) {
    const [t0, t1, a, b] = STROKES[i];
    if (tl < t0) { const prev = i ? STROKES[i - 1] : null; const from = prev ? prev[3] : [.5, .4], pt0 = prev ? prev[1] : -.3; const k = smoother(clamp01((tl - pt0) / (t0 - pt0)));
      return { u: lerp(from[0], a[0], k), v: lerp(from[1], a[1], k), lift: Math.sin(k * Math.PI) * .035 + .002 }; }
    if (tl <= t1) { const k = (tl - t0) / (t1 - t0), e = k * k * (3 - 2 * k); return { u: lerp(a[0], b[0], e), v: lerp(a[1], b[1], e), lift: 0 }; }
  }
  const last = STROKES[STROKES.length - 1], k = clamp01((tl - last[1]) / .3);
  return { u: lerp(last[3][0], .56, k), v: lerp(last[3][1], .3, k), lift: .03 * k };
}

export function frame(tl, ctx, G, info) {
  const kat = info.v === 'katalog', t = tl;
  for (const m of S.ressam) m.visible = !kat;
  for (const m of S.kat) m.visible = kat;
  S.motes.userData.paint.redraw(info.t ?? tl);
  return kat ? frameKatalog(tl, ctx, info) : frameRessam(tl, ctx, info);
}

function frameRessam(tl, ctx, info) {
  // ---- camera: a slow creep (still by Paper's measure): fov -.9 %/s, slide right .02 m/s
  const cam = { pos: [.08 + .02 * tl, 1.2, 2.7], look: [.1 + .02 * tl, .96, -.3], fov: 35 * (1 - .009 * tl) };
  setCam(ctx.cam, cam);
  if (S.pageMode !== 'paint' || true) { S.pageR.userData.paint.redraw('paint', tl); S.pageMode = 'paint'; }
  S.vaseTulip.rotation.z = .012 * Math.sin(tl * 1.3);
  S.tulipGlow.material.color.setScalar(.3 + .04 * Math.sin(tl * 2.1));
  S.beam.material.color.setScalar(.7 + .04 * Math.sin(tl * .9));
  // ---- the painter: brush tip on the page (screen-true), eyes on the page, a glance at the real tulip
  const b = brushAt(tl), glance = smoother(ramp(tl, GLANCE[0], GLANCE[0] + .14)) * (1 - smoother(ramp(tl, GLANCE[1] - .12, GLANCE[1])));
  const pose = { sit: true, lean: -.05 + .012 * Math.sin(tl * 1.5) - .02 * (1 - glance), bob: Math.sin(tl * 2.3) * .015,
    look: [lerp(-.75, -1, glance), lerp(.55, -.15, glance)], brow: lerp(-.25, .2, glance), smile: lerp(.15, .35, glance), tilt: lerp(.1, .04, glance),
    blink: blink(tl + 69, 4), handR: [1.05, -2.05], holdR: shellProp, bend: 1,
    light: { side: -1, col: DAY, k: .95 } };
  const P = pagePoint(b.u, b.v, b.lift), T = handAt(S.painter, P, ctx.cam, pose);
  pose.handL = [T[0] - BRUSH_TIP[0], T[1] - BRUSH_TIP[1]]; pose.holdL = brushProp(1);
  S.painter.setPose(pose); S.painter.material.color.setScalar(.95);
  const focus = Math.hypot(cam.pos[0] - .2, cam.pos[1] - .8, cam.pos[2] + .1);
  return { bg: '#100c09', focus, coc: 10, range: 1.6, nearK: 1.4, bloom: .5, bloomAt: .95, vignette: .65, vigSize: .95,
    sat: 1.18, contrast: 1.08, lift: [.015, .012, .02], gain: [.95, .93, .9], tint: [1.03, 1.0, .95], grain: .02 };
}

function frameKatalog(tl, ctx, info) {
  // ---- camera: calm push in toward the book and the buyer (smootherstep over a longer span: it never stops)
  const e = smoother(clamp01((tl + .4) / 3.2));
  const wx = .22 * Math.pow(ramp(tl, (info.dur ?? 1.9) - .45, (info.dur ?? 1.9) + .1), 2);   // eases into the whip to the next shot (a pan right)
  const cam = { pos: [lerp(.04, -.04, e) + wx, lerp(1.2, 1.15, e), lerp(2.55, 2.25, e)], look: [lerp(.08, .02, e) + wx * 1.6, .96, -.3], fov: lerp(31, 27.5, e) };
  setCam(ctx.cam, cam);
  if (S.pageMode !== 'done') { S.pageR.userData.paint.redraw('done'); S.pageMode = 'done'; }
  S.snow.userData.paint.redraw(info.t ?? tl);
  // ---- the page turn: the seller lifts the right leaf over to the left
  const thAt = tt => smoother(ramp(tt, .2, 1.0)) * (Math.PI - .24), REL = .6;
  const th = thAt(tl);
  S.leaf.rotation.y = -.12 - thAt(REL);
  const relPt = worldOf(S.leaf, BOOK.pw * .97, BOOK.ph * .38, .005);      // where the fingers let go (the leaf near vertical)
  S.leaf.rotation.y = -.12 - th;
  const shadeK = .72 + .28 * Math.abs(Math.cos(th));
  for (const c of S.leafCards) c.material.color.setScalar(shadeK);
  const reveal = smoother(ramp(tl, .8, 1.25));
  S.pageGlow.material.color.setScalar(.05 + .2 * reveal * (1 - .4 * ramp(tl, 1.3, 1.9)));
  // ---- seller (right): pinches the leaf's outer edge and carries it to the vertical, lets go, presents with an open palm
  const sp = { sit: true, lean: -.05 - .05 * (1 - reveal) + .01 * Math.sin(tl * 1.4), bob: Math.sin(tl * 2.1) * .015, bend: 1,
    look: [lerp(-.9, -.8, reveal), lerp(.35, -.05, reveal)], brow: -.45, smile: lerp(.45, .75, reveal), blink: Math.max(.42, blink(tl + 78, 3)),
    tilt: lerp(.02, -.06, reveal), handR: [1.0, -2.0], light: { side: -1, col: DAY, k: .7 } };
  const edge = worldOf(S.leaf, BOOK.pw * .97, BOOK.ph * .38, .005);
  const rest = handAt(S.seller, worldOf(S.pivR, BOOK.pw * 1.02, BOOK.ph * .3, .03), ctx.cam, sp);
  const rel = smoother(ramp(tl, REL, REL + .36));
  if (tl < REL) { sp.handL = handAt(S.seller, edge, ctx.cam, sp); sp.holdL = pinch(-.6); }
  else { const h0 = handAt(S.seller, relPt, ctx.cam, sp); sp.handL = [lerp(h0[0], rest[0] - .1, rel), lerp(h0[1], rest[1] - .25, rel) - .25 * Math.sin(rel * Math.PI)]; sp.holdL = openPalm(lerp(-.6, -1.1, rel), lerp(.6, 1, rel)); }
  S.seller.setPose(sp); S.seller.material.color.setScalar(.9);
  // ---- buyer (left): a hand on the left page corner; then lights up: wide eyes, big smile, hands up beside his face
  const up = smoother(ramp(tl, .95, 1.3));
  const corner = handAt(S.buyer, worldOf(S.book, -BOOK.pw * .9, BOOK.ph * .12, .01), ctx.cam, { lean: .04 });
  const bp = { sit: true, lean: lerp(.04, .09, up) + .01 * Math.sin(tl * 1.7), bob: Math.sin(tl * 2.4 + 1) * .015 - .04 * up, bend: -1,
    look: [lerp(.7, .55, up), lerp(.45, .2, up)], brow: lerp(.1, .95, up), wide: up > .3, smile: lerp(.3, .95, up), mouth: .38 * up,
    blink: up > .2 ? 0 : blink(tl + 78, 8), handL: [-.95, -2.0],
    handR: [lerp(corner[0], 1.25, up), lerp(corner[1], -3.75, up)], holdR: up > .5 ? openPalm(-.2, 1) : undefined, frontR: up > .5,
    light: { side: -1, col: '255,214,150', k: .8 + .6 * up } };
  if (up > .5) { bp.handL = [-1.25, -3.75]; bp.holdL = openPalm(.2, 1); bp.frontL = true; }
  else { bp.handL = [lerp(-.95, -1.25, up * 2), lerp(-2.0, -3.75, up * 2)]; }
  S.buyer.setPose(bp); S.buyer.material.color.setScalar(.95);
  S.buyerGlow.material.color.setScalar(.06 + .22 * up);
  const focus = Math.hypot(cam.pos[0] - .05, cam.pos[1] - .8, cam.pos[2] + .2);
  return { bg: '#100c09', focus, coc: 10, range: 1.5, nearK: 1.4, bloom: .5, bloomAt: .95, vignette: .65, vigSize: .95,
    sat: 1.2, contrast: 1.08, lift: [.016, .012, .022], gain: [.95, .92, .88], tint: [1.05, .99, .92], grain: .02 };
}

export function overlay(g, tl, ctx, info) {
  if (info.v !== 'katalog') return;
  // date tag hanging from the top edge, swings in
  const D = info.dur ?? 1.9, k = smoother(ramp(tl, .12, .45)) * (1 - smoother(ramp(tl, D - .2, D - .08))); if (k <= 0) return;
  const sw = Math.sin((tl - .12) * 5) * .1 * Math.exp(-(tl - .12) * 2.4);
  g.save(); g.globalAlpha = k;
  hangTag(g, '1636', 1000, 150 - (1 - smoother(ramp(tl, .12, .45))) * 60, { w: 236, h: 106, rot: .05 + sw, ax: 950, ay: -10, sub: 'KIŞ', size: 52 });
  g.restore();
}

export const CUES = [{ t: .45, k: 'kagit', v: 'katalog' }];
