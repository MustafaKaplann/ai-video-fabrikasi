// s18_muzayede : THE SILENT AUCTION (46.40-50.00). An inn back room set as an auction hall, Haarlem, February 1637.
// Rows of seated bidders seen from behind, the auctioneer at a lectern raising the bulb (its glow weak, uneasy),
// a wall clock (a 1637 lantern clock: one hand, a swinging foliot, no pendulum yet), cold blue window light + one warm lamp.
//   VO "Bir açık artırma." 46.65-47.78 (rel .25-1.38)   "Ve kimse teklif vermiyor." 48.04-49.21 (rel 1.64-2.81)
//   No hand rises; one bidder slowly lowers a half-raised hand; people look away. Near-still creep toward the auctioneer (fov -.45 %/s).
import * as THREE from 'three';
import { card, rng, mix } from '/engine/src/layer.js';
import { setCam, camLerp, bulbPaint, glowTex, FONTS, lerp, clamp01, smoother, ramp } from '/engine/src/kit.js';
import { kuklaCard, CAST, extra, talk, blink, OUT } from '/engine/src/kukla.js';
import { box, plane, prop, handWorld, plasterWall, floorPaint, woodFace, windowPaint, tagCard, candleStick, falloff } from './_meyhane_set.js';
import { backCard } from './_meyhane_sirt.js';

let auc, bulb, bulbGlow, lampGlow, lamp, clockHand, foliot, shaft, tag, bidders = [], side = [];
const AUC = [0, .3, -2.05], BULB = .38, DAIS = .3;
const COLD = '150,180,235', WARMC = '255,176,96';

const lg = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, c]) => gr.addColorStop(k, c)); return gr; };
function fillInk(g, f, w) { g.fillStyle = f; g.fill(); g.lineWidth = w; g.strokeStyle = OUT; g.lineJoin = 'round'; g.stroke(); }

function lecternPaint(g, w, h) {
  // slanted top with an open ledger, a panelled front, a turned base
  g.beginPath(); g.moveTo(w * .04, h * .16); g.lineTo(w * .96, h * .1); g.lineTo(w * .92, h * .24); g.lineTo(w * .08, h * .28); g.closePath(); fillInk(g, lg(g, 0, 0, 0, h * .3, [[0, '#8a5a34'], [1, '#4a2e18']]), w * .02);
  g.beginPath(); g.moveTo(w * .16, h * .24); g.lineTo(w * .14, h * .12); g.quadraticCurveTo(w * .32, h * .08, w * .5, h * .12); g.quadraticCurveTo(w * .68, h * .07, w * .86, h * .1); g.lineTo(w * .85, h * .21); g.closePath(); fillInk(g, '#efe4c6', w * .012);
  g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = w * .006; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(w * .2, h * (.15 + i * .022)); g.lineTo(w * .45, h * (.14 + i * .022)); g.stroke(); g.beginPath(); g.moveTo(w * .55, h * (.14 + i * .022)); g.lineTo(w * .8, h * (.13 + i * .022)); g.stroke(); }
  g.beginPath(); g.moveTo(w * .14, h * .27); g.lineTo(w * .86, h * .25); g.lineTo(w * .8, h * .78); g.lineTo(w * .2, h * .78); g.closePath(); fillInk(g, lg(g, 0, h * .25, w, h * .78, [[0, '#5a3a22'], [1, '#2a180c']]), w * .02);
  g.beginPath(); g.rect(w * .28, h * .36, w * .44, h * .32); g.lineWidth = w * .012; g.strokeStyle = 'rgba(15,8,3,.7)'; g.stroke();
  g.beginPath(); g.moveTo(w * .26, h * .78); g.lineTo(w * .74, h * .78); g.lineTo(w * .66, h * .84); g.lineTo(w * .62, h * .96); g.lineTo(w * .82, h * .985); g.lineTo(w * .18, h * .985); g.lineTo(w * .38, h * .96); g.lineTo(w * .34, h * .84); g.closePath(); fillInk(g, '#3a2414', w * .018);
}
// 1637 lantern clock: brass, bell on top, a single hour hand, a foliot bar (drawn separately) and hanging weights
function clockPaint(g, w, h) {
  const cx = w / 2;
  g.strokeStyle = '#3a3020'; g.lineWidth = w * .015; for (const x of [.4, .6]) { g.beginPath(); g.moveTo(w * x, h * .62); g.lineTo(w * x, h * .9); g.stroke(); }
  for (const [x, y] of [[.4, .9], [.6, .84]]) { g.beginPath(); g.roundRect(w * x - w * .045, h * y, w * .09, h * .09, w * .02); fillInk(g, '#8a7a4a', w * .012); }
  g.beginPath(); g.arc(cx, h * .1, w * .16, Math.PI, 0); g.closePath(); fillInk(g, lg(g, cx - w * .16, 0, cx + w * .16, 0, [[0, '#e0c070'], [1, '#8a6a28']]), w * .015);
  g.beginPath(); g.moveTo(cx, h * .02); g.lineTo(cx, h * .1); g.lineWidth = w * .02; g.strokeStyle = OUT; g.stroke();
  g.beginPath(); g.rect(cx - w * .3, h * .12, w * .6, h * .05); fillInk(g, '#b8963e', w * .014);
  g.beginPath(); g.rect(cx - w * .27, h * .17, w * .54, h * .42); fillInk(g, lg(g, cx - w * .27, 0, cx + w * .27, 0, [[0, '#d8b45a'], [.5, '#b08a38'], [1, '#6a5020']]), w * .016);
  g.beginPath(); g.arc(cx, h * .38, w * .21, 0, 7); fillInk(g, '#efe4c6', w * .014);
  g.fillStyle = '#2a1a10'; g.font = `700 ${w * .06}px ${FONTS.serif}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const rn = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  rn.forEach((r, i) => { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(r, cx + Math.cos(a) * w * .155, h * .38 + Math.sin(a) * w * .155); });
  g.beginPath(); g.rect(cx - w * .3, h * .59, w * .6, h * .04); fillInk(g, '#b8963e', w * .014);
  for (const x of [-.27, .27]) { g.beginPath(); g.moveTo(cx + x * w, h * .63); g.lineTo(cx + x * w, h * .69); g.lineWidth = w * .03; g.strokeStyle = OUT; g.stroke(); }
}
function lampPaint(g, w, h) {
  // a brass oil lamp with a small flame (flame drawn bright, glow card adds the light)
  const cx = w / 2;
  g.beginPath(); g.ellipse(cx, h * .94, w * .32, h * .05, 0, 0, 7); fillInk(g, '#8a6a28', w * .04);
  g.beginPath(); g.rect(cx - w * .05, h * .62, w * .1, h * .3); fillInk(g, '#a8863a', w * .035);
  g.beginPath(); g.ellipse(cx, h * .56, w * .3, h * .1, 0, 0, 7); fillInk(g, lg(g, cx - w * .3, 0, cx + w * .3, 0, [[0, '#f0d080'], [1, '#8a6a28']]), w * .04);
  g.beginPath(); g.moveTo(cx + w * .25, h * .54); g.lineTo(cx + w * .46, h * .48); g.lineTo(cx + w * .44, h * .53); g.closePath(); fillInk(g, '#a8863a', w * .03);
  const fg = g.createRadialGradient(cx + w * .44, h * .38, 0, cx + w * .44, h * .38, h * .14); fg.addColorStop(0, '#fffbe8'); fg.addColorStop(.5, '#ffd27a'); fg.addColorStop(1, 'rgba(255,140,40,0)');
  g.fillStyle = fg; g.beginPath(); g.moveTo(cx + w * .44, h * .5); g.quadraticCurveTo(cx + w * .34, h * .4, cx + w * .45, h * .22); g.quadraticCurveTo(cx + w * .54, h * .4, cx + w * .44, h * .5); g.fill();
}
function benchBack(g, w, h) { g.fillStyle = '#2a1a0e'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,150,200,.12)'; g.fillRect(0, 0, w, h * .25); g.strokeStyle = OUT; g.lineWidth = Math.max(3, h * .08); g.strokeRect(0, 0, w, h); }
function cupboardPaint(g, w, h) {
  g.beginPath(); g.rect(w * .03, h * .02, w * .94, h * .96); fillInk(g, lg(g, 0, 0, w, 0, [[0, '#3a2414'], [1, '#1e120a']]), w * .02);
  for (const [x, y, ww, hh] of [[.1, .08, .37, .4], [.53, .08, .37, .4], [.1, .54, .37, .4], [.53, .54, .37, .4]]) { g.beginPath(); g.rect(w * x, h * y, w * ww, h * hh); g.lineWidth = w * .015; g.strokeStyle = 'rgba(10,5,2,.8)'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.03)'; g.fill(); }
  g.fillStyle = '#b8963e'; for (const y of [.28, .74]) { g.beginPath(); g.arc(w * .47, h * y, w * .02, 0, 7); g.fill(); g.beginPath(); g.arc(w * .53, h * y, w * .02, 0, 7); g.fill(); }
}
function lightShaft(g, w, h) {
  // a cold beam from the window, falling down-left: layered soft polygons (no hard edge)
  g.save(); g.globalCompositeOperation = 'lighter'; g.filter = `blur(${Math.round(w * .02)}px)`;
  for (let i = 0; i < 4; i++) {
    const e = i * .035, a = .1 - i * .018;
    const gr = g.createLinearGradient(w, 0, 0, h); gr.addColorStop(0, `rgba(${COLD},${a * 2.2})`); gr.addColorStop(.55, `rgba(${COLD},${a})`); gr.addColorStop(1, `rgba(${COLD},0)`);
    g.fillStyle = gr; g.beginPath(); g.moveTo(w * (.66 + e), h * .05); g.lineTo(w * (.92 - e), h * .05); g.lineTo(w * (.42 - e), h * .95); g.lineTo(w * (.08 + e), h * .95); g.closePath(); g.fill();
  }
  g.restore();
}
export async function setup(ctx, G) {
  // room
  plane(G, 14, 8, (g, w, h) => floorPaint(g, w, h, { lx: .4, lz: -1.6, warm: .45, tableShadow: false, cold: 1 }), { pos: [0, 0, .9], rot: [-Math.PI / 2, 0, 0], ppu: 100 });
  plane(G, 14, 8, (g, w, h) => { g.fillStyle = '#0a0a0e'; g.fillRect(0, 0, w, h); }, { pos: [0, 2.75, .9], rot: [Math.PI / 2, 0, 0], ppu: 10 });
  plane(G, 14, 3.4, (g, w, h) => plasterWall(g, w, h, { lx: -.05, ly: 1.3, warm: .55, cold: 1, posts: [-2.6, 2.75] }), { pos: [0, 1.7, -3.0], ppu: 150 });
  for (const s of [-1, 1]) plane(G, 8, 3.4, (g, w, h) => plasterWall(g, w, h, { lx: s * 3, warm: .1, cold: 1.3, seed: 6 + s, posts: [-2, 2] }), { pos: [s * 4.6, 1.7, 1], rot: [0, -s * Math.PI / 2, 0], ppu: 40 });
  const beam = woodFace('#24160c', { grain: 5 });
  for (const z of [-2.45, -.4, 1.7]) box(G, [14, .2, .26], [0, 2.5, z], { pz: beam, ny: woodFace('#2e1c0e', { grain: 3 }), all: '#0c0805' }, 60);
  // the tall window (cold), the light shaft, the clock, a cupboard, a dark painting, the dais
  const win = card(G, 1.15, 1.6, (g, w, h) => windowPaint(g, w, h, { seed: 9, moon: 1.4, warmRefl: .1 }), { px: 260, order: 4, pos: [1.55, 1.55, -2.96] }); win.material.color.setScalar(1.2);
  shaft = card(G, 3.4, 2.6, lightShaft, { px: 80, add: true, order: 40, pos: [.7, 1.2, -2.35] }); shaft.material.color.setScalar(.9);
  card(G, .62, 1.0, clockPaint, { px: 420, order: 5, pos: [-1.3, 1.98, -2.94] }).material.color.setScalar(.85);
  foliot = card(G, .34, .06, (g, w, h) => { g.beginPath(); g.moveTo(w * .1, h / 2); g.lineTo(w * .9, h / 2); g.lineWidth = h * .3; g.strokeStyle = OUT; g.stroke(); for (const x of [.1, .9]) { g.beginPath(); g.arc(w * x, h / 2, h * .38, 0, 7); g.fillStyle = '#b8963e'; g.fill(); g.lineWidth = h * .1; g.strokeStyle = OUT; g.stroke(); } }, { px: 500, order: 6, pos: [-1.3, 2.51, -2.93] });
  clockHand = card(G, .03, .24, (g, w, h) => { g.beginPath(); g.moveTo(w / 2, h * .02); g.lineTo(w * .85, h * .45); g.lineTo(w / 2, h * .5); g.lineTo(w * .15, h * .45); g.closePath(); g.fillStyle = '#1b1411'; g.fill(); }, { px: 600, order: 6, pos: [-1.3, 2.1, -2.92] });
  card(G, 1.1, 1.9, cupboardPaint, { px: 200, order: 5, pos: [-3.0, .95, -2.7] }).material.color.setScalar(.6);
  card(G, .8, .6, (g, w, h) => { g.beginPath(); g.rect(0, 0, w, h); g.fillStyle = '#5a4020'; g.fill(); g.fillStyle = '#1e2420'; g.fillRect(w * .08, h * .1, w * .84, h * .8); g.fillStyle = 'rgba(200,170,110,.25)'; g.beginPath(); g.ellipse(w * .5, h * .7, w * .35, h * .08, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(160,180,200,.15)'; g.fillRect(w * .08, h * .1, w * .84, h * .35); g.strokeStyle = OUT; g.lineWidth = w * .02; g.strokeRect(1, 1, w - 2, h - 2); }, { px: 200, order: 5, pos: [3.0, 1.9, -2.94] }).material.color.setScalar(.7);
  box(G, [2.6, DAIS, 1.2], [0, DAIS / 2, -2.2], { py: woodFace('#3a2414', { grain: 3, planks: 3 }), pz: woodFace('#24160c'), all: '#140c06' }, 120);
  // hanging tag
  tag = tagCard(G, 'AÇIK ARTIRMA', { w: 1.05, h: .62, pos: [-.62, 2.38, -2.3], px: 520, sub: 'HAARLEM · ŞUBAT 1637' });
  // the auctioneer behind the lectern, the bulb, the warm lamp
  auc = kuklaCard(G, CAST.muzayedeci, { h: 1.78, pos: AUC, order: 20, px: 700 });
  card(G, .78, .86, lecternPaint, { px: 480, order: 24, pos: [0, .43 + DAIS, -1.72] });
  lamp = card(G, .2, .28, lampPaint, { px: 600, order: 26, pos: [.27, DAIS + .86 * .86 + .1, -1.74] }); lamp.material.color.setScalar(1.1);
  lampGlow = card(G, 1.1, 1.1, (g, w, h) => glowTex(g, w, h, WARMC, .12), { px: 80, add: true, order: 41, pos: [.36, DAIS + .86, -1.6] });
  card(G, 2.6, 2.6, (g, w, h) => glowTex(g, w, h, '255,150,70', .05), { px: 40, add: true, order: 12, pos: [.2, 1.1, -2.6] }).material.color.setScalar(.35);
  bulb = card(G, BULB, BULB, (g, w, h, glow = .5) => bulbPaint(g, w, h, { glow }), { px: 800, order: 30, pos: [0, 0, 0] });
  bulbGlow = card(G, .9, .9, (g, w, h) => glowTex(g, w, h, '255,186,90', .1), { px: 100, add: true, order: 41, pos: [0, 0, 0] });
  // bidders: three rows of benches, seen from behind, an aisle in the middle
  const rows = [
    { z: -.95, xs: [-2.15, -1.4, -.8, .85, 1.55, 2.2], seeds: [3, 12, 7, 19, 33, 8] },
    { z: .05, xs: [-2.35, -1.6, -.82, .82, 1.65, 2.4], seeds: [22, 5, 16, 9, 27, 40] },
    { z: 1.05, xs: [-2.1, -1.3, 1.35, 2.15], seeds: [14, 30, 2, 25] },
  ];
  const R = rng(4);
  for (const row of rows) {
    for (const s of [-1, 1]) box(G, [2.1, .06, .34], [s * 1.6, .34, row.z + .06], { py: woodFace('#3a2414', { grain: 2 }), pz: benchBack, all: '#120a05' }, 120);
    row.xs.forEach((x, i) => {
      const sp = extra(row.seeds[i]);
      if (R() < .35 || (row.z < -.5 && Math.abs(row.xs[i]) < 1)) sp.hat = null;
      const h = 1.72 + R() * .08;
      const m = backCard(G, sp, { h, pos: [x, .37 - 1.05 * h / 7.2, row.z], order: 30 + Math.round(row.z * 4), px: 320 });
      m.userData.base = { x, z: row.z, seed: row.seeds[i], ph: R() * 6 };
      bidders.push(m);
    });
  }
  // two standing at the side walls, facing in (front view): they look away
  for (const [x, z, sd] of [[-2.75, -1.75, 33], [2.75, -1.55, 41]]) { const m = kuklaCard(G, extra(sd), { h: 1.74, pos: [x, 0, z], order: 22, px: 360 }); m.userData.base = { x, z, seed: sd }; side.push(m); }
}

export function frame(tl, ctx, G, info) {
  const t = tl;
  // ---- the auctioneer: calls the lot (silent mouth under the narrator), then the silence; eyes dart, the arm sags
  const call = talk(t, .3, 1.25, 9) * .8;
  const unease = smoother(ramp(t, 1.3, 2.4));
  const sag = smoother(ramp(t, 1.6, 3.6));
  const ap = {
    handR: [lerp(1.7, 1.55, sag), lerp(-4.0, -3.45, sag) + Math.sin(t * 1.7) * .03], handL: [-.95, -2.45], bend: -1,
    look: [unease > .1 ? Math.sin((t - 1.3) * 2.6) * .85 : lerp(-.6, .6, ramp(t, 0, 1.2)), lerp(-.1, .15, unease)],
    brow: lerp(.35, .85, unease), smile: lerp(.45, -.35, unease), mouth: call, blink: blink(t + 46, 6), tilt: -.05 * unease + Math.sin(t * 1.1) * .02,
    bob: Math.sin(t * 2) * .015, lean: .02 * Math.sin(t * .9),
    light: { side: 1, col: WARMC, k: .55 },
  };
  auc.setPose(ap);
  const H = handWorld(auc, CAST.muzayedeci, ap, 'R'), Rw = auc.userData.h / 7.2;
  const glow = lerp(.55, .35, unease) * (1 + .1 * Math.sin(t * 6.3) * Math.sin(t * 2.1));
  bulb.position.set(H.x + .01, H.y + .1 * Rw + .332 * BULB - .02, AUC[2] + .05);
  bulb.rotation.z = -.05 + Math.sin(t * 1.4) * .03;
  bulb.userData.paint.redraw(Math.round(glow * 40) / 40); bulb.material.color.setScalar(1.05 + .2 * glow);
  bulbGlow.position.set(bulb.position.x, bulb.position.y - .02, AUC[2] + .1); bulbGlow.material.color.setScalar(.45 * glow);
  lampGlow.material.color.setScalar(.42 * (1 + .05 * Math.sin(t * 11) + .03 * Math.sin(t * 23)));
  // ---- clock: foliot swings, a beat on each tick (1.6, 2.6); the hour hand sits near IIII
  foliot.rotation.z = .35 * Math.cos(Math.PI * (t - 1.6)) * (Math.abs(Math.cos(Math.PI * (t - 1.6))) ** .3);
  clockHand.rotation.z = -Math.PI * 2 * (4.1 / 12);
  // ---- bidders: a murmur at first (heads bob, small turns to each other), then stillness; people look away
  bidders.forEach((m, i) => {
    const b = m.userData.base, sd = b.seed, toC = -Math.sign(b.x) * .12;
    const away = smoother(ramp(t, 1.75 + (i % 5) * .22, 2.5 + (i % 5) * .22));
    const awayDir = (i % 3 === 0) ? Math.sign(b.x) * .9 : (i % 3 === 1) ? -Math.sign(b.x) * .6 : Math.sign(b.x) * .25;
    const murmur = (1 - smoother(ramp(t, .2, 1.4)));
    const p = {
      sit: true, turn: lerp(toC + murmur * .25 * Math.sin(t * 3 + b.ph), awayDir, away), tilt: (i % 3 === 2 ? .16 * Math.sign(b.x) : 0) * away + Math.sin(t * 1.3 + b.ph) * .015,
      bob: Math.sin(t * 2.2 + b.ph) * .02 * (.4 + murmur), lean: Math.sin(t * .9 + b.ph) * .01,
      light: { side: b.x < 0 ? 1 : -1, col: COLD, k: .5 },
    };
    // the one half-raised hand (row 2, right of the aisle), lowered slowly through the silence
    if (b.x === .82 && b.z === .05) { const dn = smoother(ramp(t, 1.7, 3.3)); p.handR = [lerp(1.2, .98, dn), lerp(-3.75, -1.25, dn)]; p.turn = lerp(.05, -.3, dn); p.tilt = .1 * dn; }
    m.setPose(p);
    const k = falloff(b.x, 1, b.z, [0, 1.1, -1.8], 3.0, .55);
    m.material.color.setScalar(k * (b.z > 1 ? .7 : .85));
  });
  for (const m of side) {
    const b = m.userData.base, away = smoother(ramp(t, 1.9, 2.6)), dir = -Math.sign(b.x);
    m.material.color.setScalar(.62);
    m.setPose({ look: [lerp(dir * .9, -dir * .6, away), lerp(0, .7, away)], tilt: lerp(0, -dir * .1, away), brow: lerp(0, .4, away), smile: lerp(.2, -.15, away),
      blink: blink(t + 46, b.seed), handL: [-.9, -1.5], handR: [.9, -1.5], bob: Math.sin(t * 2 + b.seed) * .015, light: { side: dir, col: COLD, k: .5 } });
  }
  tag.rotation.z = Math.sin(t * 1.6 + .3) * .05;
  tag.userData.card.material.color.setScalar(.85);
  // ---- camera: a near-still creep toward the auctioneer. Fixed position, fov shrinks .45 %/s, aim drifts ~7 px/s, constant speed
  const cam = { pos: [-.07, 1.77, 3.9], look: [.0 + .02 * t, 1.11, -2], fov: 30 * (1 - .0045 * t) };
  setCam(ctx.cam, cam);
  const focus = Math.hypot(cam.pos[0] - AUC[0], cam.pos[1] - 1.2, cam.pos[2] - AUC[2]);
  return { bg: '#05060a', focus, coc: 6, range: 3.2, nearK: 1.5, bloom: .55, bloomAt: .95, vignette: .6, vigSize: .92, sat: .92, contrast: 1.06,
    tint: [.93, .97, 1.08], lift: [.006, .012, .03], grain: .028 };
}

export const CUES = [
  { t: 0, k: 'kalabalik', dur: 1.4 },
  { t: 1.6, k: 'saat' },
  { t: 2.6, k: 'saat' },
];
