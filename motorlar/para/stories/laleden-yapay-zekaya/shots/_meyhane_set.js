// _meyhane_set.js : the 1637 Haarlem tavern back room shared by s01 (cold open), s11 (skit) and s12 (split, left panel).
// Also exports the prop painters and hand props the auction (s18) reuses.
//
// World (units ~ metres, a standing kukla is h 1.75): floor y 0, back wall z -3.0, long table along x in [-2.7, 2.7],
// z in [-.55, .45], top at y .5. Back row behind the table at z ~ -1.0 (faces the camera), second row standing at z -1.75,
// foreground bench at z 1.4 (people seen from behind). Beams at y 2.5. The warm light lives at x ~ .3 (bulb + candles).
//
// Structure (floor, walls, beams, table, benches) = opaque meshes, so they occlude correctly; props and people = cards.
import * as THREE from 'three';
import { card, paintTex, rng, mix, lerp, clamp01 } from '/engine/src/layer.js';
import { PAL, FONTS, glowTex, candlePaint, bulbPaint, chalkTex, hangTag } from '/engine/src/kit.js';
import { kuklaCard, CAST, extra, armTo, blink, OUT, LW } from '/engine/src/kukla.js';
import { backCard } from './_meyhane_sirt.js';

export const TABLE = { x0: -2.7, x1: 2.7, z0: -.55, z1: .45, top: .5 };
export const WARM = '255,178,96';

// ---------------------------------------------------------------- small helpers
const shade = (c, k) => { const n = parseInt(c.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
function ink(g, w) { g.lineWidth = w; g.strokeStyle = OUT; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
function fillInk(g, fill, w) { g.fillStyle = fill; g.fill(); ink(g, w); }
function lg(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, c]) => gr.addColorStop(k, c)); return gr; }

// opaque box with painted faces. faces: { px, py, nx, ny, pz, nz } painters (g, w, h) or colours
export function box(parent, [w, h, d], pos, faces, ppu = 120) {
  const order = ['px', 'nx', 'py', 'ny', 'pz', 'nz'], dims = { px: [d, h], nx: [d, h], py: [w, d], ny: [w, d], pz: [w, h], nz: [w, h] };
  const mats = order.map(k => {
    const f = faces[k] ?? faces.all ?? '#1a120c';
    if (typeof f === 'string') return new THREE.MeshBasicMaterial({ color: new THREE.Color(f) });
    const [a, b] = dims[k]; const P = paintTex(Math.max(8, Math.min(4096, a * ppu)), Math.max(8, Math.min(4096, b * ppu)), f);
    return new THREE.MeshBasicMaterial({ map: P.tex });
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.set(...pos); parent.add(m); return m;
}
// a flat opaque painted plane (floor / ceiling / wall)
export function plane(parent, w, h, draw, { pos, rot, ppu = 100 } = {}) {
  const P = paintTex(Math.min(4096, w * ppu), Math.min(4096, h * ppu), draw);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: P.tex, side: THREE.DoubleSide }));
  if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); parent.add(m); return m;
}
// a prop card that stands on a surface: bottom edge at y
export function prop(parent, w, h, draw, { x = 0, y = 0, z = 0, px = 300, order = 30, k = 1 } = {}) {
  const m = card(parent, w, h, draw, { px, order, pos: [x, y + h / 2, z] }); if (k !== 1) m.material.color.setScalar(k); return m;
}
// light falloff multiplier around the warm centre (for darkening far cards)
export function falloff(x, y, z, c = [.3, 1.0, -.7], r = 2.4, lo = .42) { const d = Math.hypot(x - c[0], (y - c[1]) * 1.4, (z - c[2]) * .8); return lo + (1 - lo) * Math.exp(-((d / r) ** 2)); }

// world position of a kukla card's hand (follows engine kukla.js: armTo + lean + bob)
export function handWorld(m, spec, pose, side = 'R') {
  const h = m.userData.h, Rw = h / 7.2, sit = !!pose.sit, top = -2.95 + (sit ? .25 : 0), hipY = sit ? -1.05 : -1.3, bw = spec.bodyW ?? 1;
  const sh = side === 'L' ? [-.68 * bw, top + .2] : [.68 * bw, top + .2];
  const T = (side === 'L' ? pose.handL : pose.handR) ?? (side === 'L' ? [-.95 * bw, hipY + .1] : [.95 * bw, hipY + .1]);
  const { H } = armTo(sh, T, .85, .8, 1);
  const l = pose.lean ?? 0, u = H[0], v = H[1] + (pose.bob ?? 0);
  const rx = u * Math.cos(l) - v * Math.sin(l), ry = u * Math.sin(l) + v * Math.cos(l);
  const feetY = m.position.y - h / 2 + .35 * h / 7.2;
  return new THREE.Vector3(m.position.x + rx * Rw, feetY - ry * Rw, m.position.z);
}

// ---------------------------------------------------------------- hand props (drawn in R units at the hand)
// v5: hands are stick fingers like the arms (thin black lines, the reference look); skin is kept in the signature, unused.
// .hand = true tells kukla.js not to add its default fingers.
const STROKE = (g, pts, w = LW * .8) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = OUT; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q); g.stroke(); };
// two fingers up (index + middle), slightly spread; ang = direction (radians, 0 = up)
export function twoFingers(skin, ang = 0, curl = 0) {
  const f = (g, x, y) => {
    g.save(); g.translate(x, y); g.rotate(ang);
    for (const [a, L] of [[-.16, .42 * (1 - curl * .5)], [.16, .44 * (1 - curl * .5)]]) STROKE(g, [[0, 0], [Math.sin(a) * L, -Math.cos(a) * L]]);
    STROKE(g, [[0, 0], [-.14, .02]]);
    g.restore();
  };
  f.key = 'two' + ang.toFixed(2) + curl.toFixed(2); f.hand = true; return f;
}
// one finger up (wagging)
export function oneFinger(skin, ang = 0) {
  const f = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(ang); STROKE(g, [[0, 0], [0, -.42]]); STROKE(g, [[0, 0], [-.12, .03]]); STROKE(g, [[0, 0], [.1, .05]]); g.restore(); };
  f.key = 'one' + ang.toFixed(2); f.hand = true; return f;
}
// open hand: four fingers fanned + thumb (grand gesture)
export function openHand(skin, ang = 0, spread = 1) {
  const f = (g, x, y) => {
    g.save(); g.translate(x, y); g.rotate(ang);
    for (let i = 0; i < 4; i++) { const a = (-.42 + i * .28) * spread; STROKE(g, [[0, 0], [Math.sin(a) * .3, -Math.cos(a) * .3]]); }
    const a = -1.35 * spread; STROKE(g, [[0, 0], [Math.sin(a) * .22, -Math.cos(a) * .22]]);
    g.restore();
  };
  f.key = 'open' + ang.toFixed(2) + spread.toFixed(2); f.hand = true; return f;
}
// leather coin purse hanging from the hand (drawstring in the fist), a coin or two showing
export function pursePaint(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  // gathered neck above the fist
  g.beginPath(); g.moveTo(-.14, .02); g.lineTo(-.24, -.26); g.lineTo(-.13, -.2); g.lineTo(-.06, -.3); g.lineTo(.02, -.2); g.lineTo(.1, -.31); g.lineTo(.15, -.2); g.lineTo(.25, -.26); g.lineTo(.14, .02); g.closePath();
  fillInk(g, '#8a5a2c', .055);
  // the sack: round, heavy at the bottom
  g.beginPath(); g.moveTo(-.1, .08); g.bezierCurveTo(-.55, .18, -.6, .86, 0, .86); g.bezierCurveTo(.6, .86, .55, .18, .1, .08); g.closePath();
  fillInk(g, lg(g, -.45, .1, .45, .86, [[0, '#b8844a'], [.55, '#86552a'], [1, '#4e2e14']]), .065);
  g.strokeStyle = 'rgba(50,25,8,.45)'; g.lineWidth = .03; for (const k of [-.18, .02, .2]) { g.beginPath(); g.moveTo(k * .5, .14); g.quadraticCurveTo(k * 1.3, .5, k, .8); g.stroke(); }
  g.fillStyle = 'rgba(255,226,170,.4)'; g.beginPath(); g.ellipse(-.22, .45, .07, .16, .25, 0, 7); g.fill();
  // drawstring ends hanging with knots
  g.strokeStyle = '#2e1a0a'; g.lineWidth = .035;
  for (const [dx, L] of [[-.08, .38], [.06, .3]]) { g.beginPath(); g.moveTo(dx, .08); g.quadraticCurveTo(dx - .12, .2, dx - .1, L); g.stroke(); g.fillStyle = '#2e1a0a'; g.beginPath(); g.arc(dx - .1, L, .035, 0, 7); g.fill(); }
  g.restore();
}
export const purse = (() => { const f = (g, x, y) => pursePaint(g, x, y); f.key = 'purse'; return f; })();
// pewter tankard (held by the handle side); also used as a table prop painter in R-ish units
export function tankardAt(g, x, y, s = 1, warm = .6) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(.28, -.42); g.bezierCurveTo(.62, -.4, .62, .05, .3, .12); g.lineWidth = .11; g.strokeStyle = OUT; g.stroke(); g.lineWidth = .06; g.strokeStyle = '#7d8488'; g.stroke();
  g.beginPath(); g.moveTo(-.3, -.5); g.lineTo(.3, -.5); g.lineTo(.34, .3); g.quadraticCurveTo(0, .36, -.34, .3); g.closePath();
  fillInk(g, lg(g, -.34, 0, .34, 0, [[0, mix('#c8ccce', '#ffd9a0', warm * .5)], [.45, '#8a9094'], [1, '#4a5054']]), .06);
  g.strokeStyle = 'rgba(30,30,34,.5)'; g.lineWidth = .03; for (const yy of [-.3, .18]) { g.beginPath(); g.moveTo(-.31, yy); g.lineTo(.32, yy); g.stroke(); }
  g.beginPath(); g.ellipse(0, -.52, .33, .08, 0, 0, 7); fillInk(g, '#9aa0a4', .05);
  g.beginPath(); g.moveTo(.2, -.58); g.lineTo(.36, -.72); g.lineTo(.42, -.62); g.closePath(); fillInk(g, '#8a9094', .04);
  g.restore();
}
export const tankard = (() => { const f = (g, x, y) => tankardAt(g, x + .2, y - .42, .95); f.key = 'tank'; return f; })();
// rag in the fist
export const rag = (() => { const f = (g, x, y) => { g.beginPath(); g.moveTo(x - .22, y - .12); g.quadraticCurveTo(x - .05, y - .3, x + .24, y - .1); g.quadraticCurveTo(x + .3, y + .2, x + .1, y + .42); g.quadraticCurveTo(x - .05, y + .25, x - .2, y + .38); g.quadraticCurveTo(x - .3, y + .1, x - .22, y - .12); fillInk(g, '#e8e0cc', .06); g.strokeStyle = 'rgba(120,100,70,.5)'; g.lineWidth = .03; g.beginPath(); g.moveTo(x - .1, y); g.lineTo(x + .1, y + .3); g.stroke(); }; f.key = 'rag'; return f; })();
// the contract: small aged paper with handwriting lines and a red seal; rot in radians, w x h in R
export function contractPaint(g, x, y, { w = 1.25, h = 1.6, rot = 0, curl = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2, -h / 2 + curl * .05); g.quadraticCurveTo(w / 2 + .04, 0, w / 2, h / 2); g.lineTo(-w / 2, h / 2); g.quadraticCurveTo(-w / 2 - .03, 0, -w / 2, -h / 2); g.closePath();
  fillInk(g, lg(g, 0, -h / 2, 0, h / 2, [[0, '#f2e6c6'], [1, '#d8c294']]), .06);
  g.strokeStyle = 'rgba(60,40,20,.75)'; g.lineWidth = .032;
  const R = rng(5);
  for (let i = 0; i < 6; i++) { const yy = -h / 2 + .24 + i * .19, len = w * (i === 0 ? .5 : i === 5 ? .45 : .78); g.beginPath(); g.moveTo(-w / 2 + .14, yy); for (let s = 1; s <= 10; s++) g.lineTo(-w / 2 + .14 + len * s / 10, yy + (R() - .5) * .05 - (s % 2) * .025); g.stroke(); }
  g.beginPath(); g.arc(w / 2 - .26, h / 2 - .26, .13, 0, 7); fillInk(g, '#b02a22', .035);
  g.restore();
}
// held by its lower corner: side -1 = the paper sits to the left of the hand (left hand), +1 to the right
export function contract(rot = 0, side = -1) { const f = (g, x, y) => contractPaint(g, x + side * .5, y - .62, { rot }); f.key = 'con' + side + rot.toFixed(2); return f; }

// ---------------------------------------------------------------- set painters
export function plasterWall(g, w, h, { lx = .3, ly = 1.3, W = 14, Hh = 3.4, warm = 1, cold = 0, seed = 3, posts = [-4.4, -1.05, 3.35] } = {}) {
  const X = x => (x + W / 2) / W * w, Y = y => (1 - y / Hh) * h, u = w / W;
  g.fillStyle = lg(g, 0, 0, 0, h, [[0, '#120c0a'], [.5, '#241812'], [1, '#1a110c']]); g.fillRect(0, 0, w, h);
  const R = rng(seed);
  for (let i = 0; i < 40; i++) { const x = R() * w, y = R() * h * .75, r = (.2 + R() * .7) * u; g.fillStyle = `rgba(${R() < .5 ? '70,50,35' : '20,12,8'},${.06 + R() * .08})`; g.beginPath(); g.ellipse(x, y, r * 1.6, r, R() * 3, 0, 7); g.fill(); }
  // warm pool from the table light
  if (warm > 0) { const gr = g.createRadialGradient(X(lx), Y(ly), 0, X(lx), Y(ly), 2.8 * u); gr.addColorStop(0, `rgba(196,128,70,${.75 * warm})`); gr.addColorStop(.3, `rgba(150,90,48,${.38 * warm})`); gr.addColorStop(.75, `rgba(90,50,25,${.08 * warm})`); gr.addColorStop(1, 'rgba(90,50,25,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  if (cold > 0) { g.fillStyle = `rgba(40,60,100,${.25 * cold})`; g.fillRect(0, 0, w, h); }
  // wainscot below 1.0
  const wy = Y(1.0);
  g.fillStyle = '#1e130c'; g.fillRect(0, wy, w, h - wy);
  for (let x = 0; x < w; x += .42 * u) { g.fillStyle = `rgba(${R() < .5 ? '60,38,22' : '12,8,5'},.45)`; g.fillRect(x, wy, .4 * u, h - wy); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + .4 * u, wy, .02 * u, h - wy); }
  if (warm > 0) { const gr = g.createRadialGradient(X(lx), wy, 0, X(lx), wy, 2.6 * u); gr.addColorStop(0, `rgba(170,100,50,${.45 * warm})`); gr.addColorStop(1, 'rgba(170,100,50,0)'); g.fillStyle = gr; g.fillRect(0, wy, w, h - wy); }
  g.fillStyle = '#2c1c10'; g.fillRect(0, wy - .06 * u, w, .09 * u); g.fillStyle = OUT; g.fillRect(0, wy + .03 * u, w, .015 * u); g.fillRect(0, wy - .06 * u, w, .015 * u);
  // timber posts + top rail
  g.fillStyle = '#20140b';
  for (const px of posts) { g.fillRect(X(px) - .11 * u, 0, .22 * u, h); g.fillStyle = 'rgba(255,190,120,.06)'; g.fillRect(X(px) - .11 * u, 0, .05 * u, h); g.fillStyle = '#20140b'; }
  g.fillRect(0, Y(2.42), w, .14 * u);
  g.fillStyle = OUT; for (const px of posts) { g.fillRect(X(px) - .12 * u, 0, .02 * u, h); g.fillRect(X(px) + .1 * u, 0, .02 * u, h); }
  // corner fall-off
  const ev = g.createRadialGradient(X(lx), Y(ly), 1.2 * u, X(lx), Y(ly), 6 * u); ev.addColorStop(0, 'rgba(0,0,0,0)'); ev.addColorStop(.6, 'rgba(8,10,22,.35)'); ev.addColorStop(1, 'rgba(8,10,24,.7)'); g.fillStyle = ev; g.fillRect(0, 0, w, h);
}
export function floorPaint(g, w, h, { lx = .3, lz = -.6, W = 14, D = 8, z0 = -3.1, warm = 1, tableShadow = true, cold = 0 } = {}) {
  // canvas x = world x, canvas y = world z (top of canvas = far)
  const X = x => (x + W / 2) / W * w, Z = z => (z - z0) / D * h, u = w / W;
  g.fillStyle = '#140d08'; g.fillRect(0, 0, w, h);
  const R = rng(9);
  for (let x = 0, i = 0; x < w; x += .34 * u, i++) { g.fillStyle = mix('#24170e', '#3a2616', R()); g.fillRect(x, 0, .33 * u, h); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x + .33 * u, 0, .012 * u, h); for (let z = R() * 2 * u; z < h; z += (1.6 + R() * 1.4) * u) g.fillRect(x, z, .33 * u, .01 * u); }
  if (warm > 0) { const gr = g.createRadialGradient(X(lx), Z(lz), 0, X(lx), Z(lz), 3.6 * u); gr.addColorStop(0, `rgba(190,120,60,${.5 * warm})`); gr.addColorStop(1, 'rgba(190,120,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  if (cold) { g.fillStyle = `rgba(30,45,80,${cold * .35})`; g.fillRect(0, 0, w, h); }
  if (tableShadow) { g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.roundRect(X(TABLE.x0 - .05), Z(TABLE.z0 - .05), (TABLE.x1 - TABLE.x0 + .1) * u, (TABLE.z1 - TABLE.z0 + .25) * u, .2 * u); g.fill(); }
  const ev = g.createRadialGradient(X(lx), Z(lz), 1 * u, X(lx), Z(lz), 7 * u); ev.addColorStop(0, 'rgba(0,0,0,0)'); ev.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = ev; g.fillRect(0, 0, w, h);
}
// dark wood face with an ink edge and a warm side
export function woodFace(base = '#3a2414', { grain = 6, edge = true, warmTop = 0, planks = 1, vertical = false, seed = 4 } = {}) {
  return (g, w, h) => {
    const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    const L = vertical ? w : h;
    for (let p = 0; p < planks; p++) {
      const a = p / planks * L, b = (p + 1) / planks * L; g.fillStyle = `rgba(${R() < .5 ? '90,60,35' : '10,5,2'},${.15 + R() * .15})`; vertical ? g.fillRect(a, 0, b - a, h) : g.fillRect(0, a, w, b - a);
      g.strokeStyle = 'rgba(10,5,2,.35)'; g.lineWidth = Math.max(1, Math.min(w, h) * .012);
      for (let j = 0; j < grain; j++) { const o = a + (b - a) * (.1 + .8 * R()); g.beginPath(); if (vertical) { g.moveTo(o, 0); g.bezierCurveTo(o + 4, h * .3, o - 4, h * .6, o + 2, h); } else { g.moveTo(0, o); g.bezierCurveTo(w * .3, o + 3, w * .6, o - 3, w, o + 2); } g.stroke(); }
      if (planks > 1) { g.fillStyle = 'rgba(0,0,0,.6)'; vertical ? g.fillRect(b - 2, 0, 3, h) : g.fillRect(0, b - 2, w, 3); }
    }
    if (warmTop) { g.fillStyle = lg(g, 0, 0, 0, h, [[0, `rgba(255,180,110,${warmTop})`], [1, 'rgba(255,180,110,0)']]); g.fillRect(0, 0, w, h); }
    if (edge) { const e = Math.max(2, Math.min(w, h) * .04); g.strokeStyle = OUT; g.lineWidth = e; g.strokeRect(e / 2, e / 2, w - e, h - e); }
  };
}
function tableTop(g, w, h) {
  // canvas x = world x, canvas y = world z (top = far edge)
  const R = rng(12); g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h);
  const n = 4; for (let i = 0; i < n; i++) { const a = i / n * h, b = (i + 1) / n * h; g.fillStyle = mix('#4a2e18', '#6e4a2c', R()); g.fillRect(0, a, w, b - a); g.strokeStyle = 'rgba(20,10,4,.3)'; g.lineWidth = 2; for (let j = 0; j < 7; j++) { const o = a + (b - a) * (.1 + .8 * R()); g.beginPath(); g.moveTo(0, o); g.bezierCurveTo(w * .3, o + 5, w * .6, o - 5, w, o + 3); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, b - 3, w, 4); }
  // warm light pool + rings from mugs + knife marks
  const gr = g.createRadialGradient(w * (3.0 / 5.4), h * .45, 0, w * (3.0 / 5.4), h * .45, w * .45); gr.addColorStop(0, 'rgba(255,190,110,.42)'); gr.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(30,15,5,.3)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(R() * w, R() * h, 18 + R() * 10, 10 + R() * 5, 0, 0, 7); g.stroke(); }
  for (let i = 0; i < 14; i++) { const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 60, y + (R() - .5) * 10); g.stroke(); }
  const ev = g.createLinearGradient(0, 0, w, 0); ev.addColorStop(0, 'rgba(0,0,0,.55)'); ev.addColorStop(.3, 'rgba(0,0,0,0)'); ev.addColorStop(.75, 'rgba(0,0,0,0)'); ev.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = ev; g.fillRect(0, 0, w, h);
  g.strokeStyle = OUT; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
}
export function windowPaint(g, w, h, { seed = 1, moon = 0, warmRefl = .5, snow = true } = {}) {
  const R = rng(seed), f = w * .09;
  // frame
  g.beginPath(); g.roundRect(0, 0, w, h, w * .03); fillInk(g, '#2a1a0e', w * .02);
  // glass: night gradient
  const gx = f, gy = f, gw = w - f * 2, gh = h - f * 2.2;
  g.save(); g.beginPath(); g.rect(gx, gy, gw, gh); g.clip();
  g.fillStyle = lg(g, 0, gy, 0, gy + gh, [[0, '#24406e'], [.6, '#152848'], [1, '#0c1830']]); g.fillRect(gx, gy, gw, gh);
  if (moon) { const mg = g.createRadialGradient(gx + gw * .75, gy + gh * .2, 0, gx + gw * .75, gy + gh * .2, gw * .7); mg.addColorStop(0, `rgba(170,200,255,${.55 * moon})`); mg.addColorStop(1, 'rgba(170,200,255,0)'); g.fillStyle = mg; g.fillRect(gx, gy, gw, gh); }
  // houses across the street: stepped gable silhouettes
  g.fillStyle = '#0a1224';
  const base = gy + gh; let x = gx - gw * .1;
  while (x < gx + gw) { const bw = gw * (.32 + R() * .2), bh = gh * (.35 + R() * .2); g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - bh); const st = 3; for (let s = 0; s < st; s++) { g.lineTo(x + bw * (s + .5) / (st * 2), base - bh - gh * .07 * s); g.lineTo(x + bw * (s + 1) / (st * 2), base - bh - gh * .07 * s); g.lineTo(x + bw * (s + 1) / (st * 2), base - bh - gh * .07 * (s + 1)); } g.lineTo(x + bw / 2, base - bh - gh * .07 * st - gh * .04); for (let s = st; s > 0; s--) { g.lineTo(x + bw - bw * s / (st * 2), base - bh - gh * .07 * s); g.lineTo(x + bw - bw * s / (st * 2), base - bh - gh * .07 * (s - 1)); } g.lineTo(x + bw, base - bh); g.lineTo(x + bw, base); g.closePath(); g.fill(); if (R() < .7) { g.fillStyle = 'rgba(255,190,100,.75)'; g.fillRect(x + bw * .4, base - bh * .55, bw * .12, bh * .14); g.fillStyle = '#0a1224'; } x += bw * 1.02; }
  if (snow) { g.fillStyle = 'rgba(220,230,255,.5)'; for (let i = 0; i < 22; i++) { g.beginPath(); g.arc(gx + R() * gw, gy + R() * gh, w * (.006 + R() * .008), 0, 7); g.fill(); } }
  // leaded diamonds
  g.strokeStyle = '#0b0b10'; g.lineWidth = w * .016; const dd = gw / 3.2;
  for (let i = -6; i < 10; i++) { g.beginPath(); g.moveTo(gx + i * dd, gy); g.lineTo(gx + i * dd + gh * .8, gy + gh); g.stroke(); g.beginPath(); g.moveTo(gx + i * dd, gy); g.lineTo(gx + i * dd - gh * .8, gy + gh); g.stroke(); }
  // a few panes catch the room light
  for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(255,190,120,${.08 * warmRefl + R() * .06 * warmRefl})`; g.beginPath(); const cx = gx + R() * gw, cy = gy + R() * gh; g.moveTo(cx, cy - dd * .4); g.lineTo(cx + dd * .25, cy); g.lineTo(cx, cy + dd * .4); g.lineTo(cx - dd * .25, cy); g.closePath(); g.fill(); }
  g.restore();
  // mullion + transom
  g.fillStyle = '#2a1a0e'; g.fillRect(w / 2 - f * .3, gy, f * .6, gh); g.fillRect(gx, gy + gh * .42, gw, f * .5);
  g.strokeStyle = OUT; g.lineWidth = w * .012; g.strokeRect(gx, gy, gw, gh); g.strokeRect(w / 2 - f * .3, gy, f * .6, gh); g.strokeRect(gx, gy + gh * .42, gw, f * .5);
  // sill
  g.beginPath(); g.rect(-w * .0, h - f * 1.3, w, f * 1.3); fillInk(g, lg(g, 0, h - f * 1.3, 0, h, [[0, '#6a4428'], [1, '#2a180c']]), w * .02);
}
export function barrelStack(g, w, h, { warm = .5 } = {}) {
  // two lying barrels on a cradle + one on top, round heads facing us
  const head = (cx, cy, r) => {
    g.beginPath(); g.arc(cx, cy, r, 0, 7); fillInk(g, lg(g, cx - r, cy - r, cx + r, cy + r, [[0, mix('#7a5030', '#c08048', warm * .5)], [1, '#3a2212']]), r * .06);
    g.save(); g.beginPath(); g.arc(cx, cy, r * .86, 0, 7); g.clip(); g.strokeStyle = 'rgba(30,15,5,.6)'; g.lineWidth = r * .03; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(cx + i * r * .21, cy - r); g.lineTo(cx + i * r * .21, cy + r); g.stroke(); } g.restore();
    g.beginPath(); g.arc(cx, cy, r * .86, 0, 7); g.lineWidth = r * .1; g.strokeStyle = '#2a2a2e'; g.stroke(); g.lineWidth = r * .03; g.strokeStyle = OUT; g.stroke();
    g.beginPath(); g.arc(cx, cy, r * .97, 0, 7); g.lineWidth = r * .05; g.strokeStyle = '#3a3a40'; g.stroke();
    // tap
    g.beginPath(); g.rect(cx - r * .07, cy + r * .35, r * .14, r * .3); fillInk(g, '#8a6a3a', r * .03); g.beginPath(); g.rect(cx - r * .14, cy + r * .4, r * .28, r * .08); fillInk(g, '#6a4a2a', r * .025);
  };
  const r = w * .25;
  // cradle
  g.beginPath(); g.rect(w * .02, h - h * .1, w * .96, h * .08); fillInk(g, '#2a1a0e', w * .012);
  head(w * .27, h - h * .1 - r * .98, r); head(w * .73, h - h * .1 - r * .98, r); head(w * .5, h - h * .1 - r * 2.62, r * .96);
}
export function shelfPaint(g, w, h, { seed = 2, warm = .4 } = {}) {
  // a plank on two brackets: stoneware jugs, pewter plates standing, a candle stub, onions
  const R = rng(seed), py = h * .78;
  const jug = (cx, by, s, col) => {
    g.beginPath(); g.moveTo(cx - s * .18, by - s * 1.0); g.lineTo(cx + s * .18, by - s * 1.0); g.lineTo(cx + s * .14, by - s * .8); g.bezierCurveTo(cx + s * .55, by - s * .7, cx + s * .5, by, cx + s * .2, by); g.lineTo(cx - s * .2, by); g.bezierCurveTo(cx - s * .5, by, cx - s * .55, by - s * .7, cx - s * .14, by - s * .8); g.closePath();
    fillInk(g, lg(g, cx - s * .5, 0, cx + s * .5, 0, [[0, shade(col, 1.25)], [.5, col], [1, shade(col, .6)]]), s * .05);
    g.beginPath(); g.moveTo(cx + s * .15, by - s * .9); g.bezierCurveTo(cx + s * .55, by - s * .95, cx + s * .6, by - s * .55, cx + s * .38, by - s * .45); g.lineWidth = s * .09; g.strokeStyle = OUT; g.stroke(); g.lineWidth = s * .05; g.strokeStyle = col; g.stroke();
    g.fillStyle = 'rgba(240,220,180,.25)'; g.beginPath(); g.ellipse(cx - s * .2, by - s * .45, s * .06, s * .2, .2, 0, 7); g.fill();
  };
  const plate = (cx, by, r) => { g.beginPath(); g.ellipse(cx, by - r, r * .9, r, 0, 0, 7); fillInk(g, lg(g, cx - r, 0, cx + r, 0, [[0, '#b8bcc0'], [1, '#5a6064']]), r * .06); g.beginPath(); g.ellipse(cx, by - r, r * .6, r * .67, 0, 0, 7); g.strokeStyle = 'rgba(30,30,30,.4)'; g.lineWidth = r * .04; g.stroke(); };
  plate(w * .2, py, h * .3); plate(w * .38, py, h * .26);
  jug(w * .56, py, h * .55, '#8a7a62'); jug(w * .74, py, h * .42, '#6a4a32'); jug(w * .88, py, h * .3, '#9a8a6a');
  g.beginPath(); g.rect(0, py, w, h * .09); fillInk(g, lg(g, 0, py, 0, py + h * .09, [[0, '#6a4428'], [1, '#2a180c']]), h * .02);
  for (const bx of [w * .12, w * .85]) { g.beginPath(); g.moveTo(bx, py + h * .09); g.lineTo(bx, h * .99); g.lineTo(bx + h * .1, py + h * .09); g.closePath(); fillInk(g, '#2a180c', h * .015); }
  if (warm) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = lg(g, 0, 0, w, 0, [[0, `rgba(255,170,90,0)`], [1, `rgba(255,170,90,${warm * .25})`]]); g.fillRect(0, 0, w, h); g.restore(); }
}
export function chalkboardPaint(g, w, h) {
  chalkTex(g, w, h, '');
  g.fillStyle = 'rgba(240,236,224,.85)'; g.strokeStyle = 'rgba(240,236,224,.85)'; g.lineWidth = h * .018; g.lineCap = 'round';
  g.textBaseline = 'middle'; g.textAlign = 'left';
  g.font = `400 ${h * .13}px ${FONTS.ink}`; g.fillText('Gouda', w * .1, h * .22); g.fillText('Admirael', w * .1, h * .44); g.fillText('Witte Croonen', w * .1, h * .66);
  const tally = (x, y, n) => { for (let i = 0; i < n; i++) { const k = i % 5, gx = x + Math.floor(i / 5) * h * .14; if (k < 4) { g.beginPath(); g.moveTo(gx + k * h * .025, y - h * .05); g.lineTo(gx + k * h * .025, y + h * .05); g.stroke(); } else { g.beginPath(); g.moveTo(gx - h * .01, y + h * .04); g.lineTo(gx + h * .09, y - h * .04); g.stroke(); } } };
  tally(w * .62, h * .22, 7); tally(w * .62, h * .44, 4); tally(w * .72, h * .66, 9);
  // tulip doodle bottom right
  const tx = w * .86, ty = h * .84, s = h * .1;
  g.beginPath(); g.moveTo(tx, ty + s * 1.2); g.lineTo(tx, ty); g.stroke();
  g.beginPath(); g.moveTo(tx - s * .5, ty - s * .2); g.quadraticCurveTo(tx - s * .55, ty - s * 1, tx - s * .2, ty - s * .9); g.lineTo(tx, ty - s * .4); g.lineTo(tx + s * .2, ty - s * .9); g.quadraticCurveTo(tx + s * .55, ty - s * 1, tx + s * .5, ty - s * .2); g.quadraticCurveTo(tx, ty + s * .2, tx - s * .5, ty - s * .2); g.stroke();
}
function onionString(g, w, h) {
  g.strokeStyle = '#a88a5a'; g.lineWidth = w * .04; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h * .95); g.stroke();
  const R = rng(7);
  for (let i = 0; i < 7; i++) { const cy = h * (.16 + i * .115), cx = w / 2 + (i % 2 ? 1 : -1) * w * .17, r = w * (.2 + R() * .05);
    g.beginPath(); g.moveTo(cx, cy - r * 1.3); g.quadraticCurveTo(cx + r * 1.2, cy - r * .2, cx + r * .5, cy + r * .8); g.quadraticCurveTo(cx, cy + r * 1, cx - r * .5, cy + r * .8); g.quadraticCurveTo(cx - r * 1.2, cy - r * .2, cx, cy - r * 1.3);
    fillInk(g, lg(g, cx - r, cy - r, cx + r, cy + r, [[0, '#d8a060'], [1, '#7a4420']]), w * .035); }
}
// stoneware beard-jug (Bartmann), table size
function bartmann(g, w, h) {
  const cx = w / 2, by = h * .97, s = h;
  g.beginPath(); g.moveTo(cx - s * .1, by - s * .92); g.lineTo(cx + s * .1, by - s * .92); g.lineTo(cx + s * .09, by - s * .72); g.bezierCurveTo(cx + s * .42, by - s * .66, cx + s * .4, by - s * .05, cx + s * .16, by); g.lineTo(cx - s * .16, by); g.bezierCurveTo(cx - s * .4, by - s * .05, cx - s * .42, by - s * .66, cx - s * .09, by - s * .72); g.closePath();
  fillInk(g, lg(g, cx - s * .4, 0, cx + s * .4, 0, [[0, '#c8a070'], [.45, '#8a6038'], [1, '#3e2814']]), s * .03);
  g.fillStyle = 'rgba(60,35,15,.5)'; for (let i = 0; i < 40; i++) { const R = rng(i + 3); g.beginPath(); g.arc(cx + (R() - .5) * s * .6, by - R() * s * .65, s * .006, 0, 7); g.fill(); }
  g.beginPath(); g.ellipse(cx, by - s * .62, s * .07, s * .08, 0, 0, 7); fillInk(g, '#b08a5a', s * .015);
  g.beginPath(); g.moveTo(cx + s * .09, by - s * .85); g.bezierCurveTo(cx + s * .34, by - s * .88, cx + s * .36, by - s * .58, cx + s * .22, by - s * .5); g.lineWidth = s * .05; g.strokeStyle = OUT; g.stroke(); g.lineWidth = s * .028; g.strokeStyle = '#8a6038'; g.stroke();
  g.fillStyle = 'rgba(255,230,190,.35)'; g.beginPath(); g.ellipse(cx - s * .17, by - s * .38, s * .03, s * .12, .15, 0, 7); g.fill();
}
function cheeseBoard(g, w, h) {
  // wooden board, a cheese wheel with a wedge out, a loaf, a knife
  g.beginPath(); g.ellipse(w / 2, h * .78, w * .46, h * .17, 0, 0, 7); fillInk(g, '#6a4428', h * .03);
  const cx = w * .36, cy = h * .58, r = w * .2;
  g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, -.5, Math.PI * 1.75); g.closePath(); g.save(); g.scale(1, 1); fillInk(g, lg(g, 0, cy - r, 0, cy + r, [[0, '#f3c85a'], [1, '#c88a20']]), h * .03); g.restore();
  g.beginPath(); g.rect(cx - r, cy, r * 2, r * .35); fillInk(g, '#d89a30', h * .025);
  g.beginPath(); g.ellipse(w * .72, h * .6, w * .17, h * .16, -.1, 0, 7); fillInk(g, lg(g, 0, h * .44, 0, h * .76, [[0, '#d89a50'], [1, '#8a5424']]), h * .03);
  g.strokeStyle = 'rgba(60,30,10,.6)'; g.lineWidth = h * .02; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(w * (.64 + i * .06), h * .5); g.lineTo(w * (.62 + i * .06), h * .62); g.stroke(); }
}
function platePaint(g, w, h, { food = 'herring' } = {}) {
  const cx = w / 2, cy = h * .62;
  g.beginPath(); g.ellipse(cx, cy, w * .47, h * .3, 0, 0, 7); fillInk(g, lg(g, 0, cy - h * .3, 0, cy + h * .3, [[0, '#c8ccd0'], [1, '#5a6064']]), h * .04);
  g.beginPath(); g.ellipse(cx, cy, w * .33, h * .19, 0, 0, 7); g.fillStyle = 'rgba(40,40,44,.25)'; g.fill();
  if (food === 'herring') {
    g.beginPath(); g.moveTo(cx - w * .3, cy - h * .02); g.quadraticCurveTo(cx, cy - h * .2, cx + w * .22, cy - h * .04); g.lineTo(cx + w * .34, cy - h * .16); g.lineTo(cx + w * .32, cy + h * .08); g.lineTo(cx + w * .22, cy + h * .02); g.quadraticCurveTo(cx, cy + h * .14, cx - w * .3, cy - h * .02);
    fillInk(g, lg(g, 0, cy - h * .15, 0, cy + h * .1, [[0, '#8aa0b0'], [1, '#d8dce0']]), h * .035);
    g.fillStyle = OUT; g.beginPath(); g.arc(cx - w * .22, cy - h * .03, h * .025, 0, 7); g.fill();
    g.strokeStyle = '#e8e0f0'; g.lineWidth = h * .03; for (const dx of [-.12, .08]) { g.beginPath(); g.ellipse(cx + w * dx, cy + h * .12, w * .06, h * .04, 0, 0, 7); g.stroke(); }
  } else {
    g.beginPath(); g.ellipse(cx - w * .05, cy - h * .06, w * .22, h * .17, -.1, 0, 7); fillInk(g, lg(g, 0, cy - h * .25, 0, cy + h * .1, [[0, '#d89a50'], [1, '#8a5424']]), h * .035);
    g.strokeStyle = 'rgba(60,30,10,.6)'; g.lineWidth = h * .03; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(cx + w * (-.15 + i * .1), cy - h * .18); g.lineTo(cx + w * (-.17 + i * .1), cy - h * .02); g.stroke(); }
    g.beginPath(); g.moveTo(cx + w * .1, cy + h * .1); g.lineTo(cx + w * .42, cy - h * .05); g.lineWidth = h * .05; g.strokeStyle = OUT; g.stroke(); g.lineWidth = h * .025; g.strokeStyle = '#c8ccd0'; g.stroke();
  }
}
function inkQuill(g, w, h) {
  const cx = w * .35, by = h * .96;
  g.beginPath(); g.moveTo(cx - w * .2, by); g.lineTo(cx - w * .16, by - h * .3); g.quadraticCurveTo(cx, by - h * .36, cx + w * .16, by - h * .3); g.lineTo(cx + w * .2, by); g.closePath(); fillInk(g, lg(g, cx - w * .2, 0, cx + w * .2, 0, [[0, '#6a6e72'], [1, '#26282c']]), w * .025);
  g.beginPath(); g.ellipse(cx, by - h * .3, w * .1, h * .03, 0, 0, 7); fillInk(g, '#111', w * .02);
  // quill feather
  g.beginPath(); g.moveTo(cx + w * .02, by - h * .32); g.quadraticCurveTo(cx + w * .3, by - h * .7, cx + w * .55, by - h * .97); g.quadraticCurveTo(cx + w * .3, by - h * .75, cx + w * .7, by - h * .9); g.quadraticCurveTo(cx + w * .4, by - h * .55, cx + w * .02, by - h * .32); fillInk(g, '#eae4d6', w * .02);
}
function coinsPaint(g, w, h) {
  const coin = (cx, cy, r) => { g.beginPath(); g.ellipse(cx, cy, r, r * .45, 0, 0, 7); fillInk(g, lg(g, cx - r, cy, cx + r, cy, [[0, '#ffe08a'], [1, '#b07a20']]), r * .12); };
  for (let i = 0; i < 5; i++) { g.beginPath(); g.rect(w * .3 - h * .2, h * .85 - i * h * .1 - h * .1, h * .4, h * .1); fillInk(g, '#d0a040', h * .02); }
  coin(w * .3, h * .85 - 5 * h * .1, h * .2); coin(w * .68, h * .82, h * .16); coin(w * .85, h * .9, h * .13);
}
function pipesPaint(g, w, h) {
  for (const [y, a] of [[h * .6, -.05], [h * .8, .04]]) { g.save(); g.translate(w * .5, y); g.rotate(a); g.beginPath(); g.moveTo(-w * .45, 0); g.lineTo(w * .3, -h * .04); g.lineWidth = h * .1; g.strokeStyle = OUT; g.stroke(); g.lineWidth = h * .055; g.strokeStyle = '#ece6d8'; g.stroke(); g.beginPath(); g.ellipse(w * .36, -h * .12, w * .06, h * .16, .3, 0, 7); fillInk(g, '#e6dfd0', h * .03); g.restore(); }
}
// candlestick in a pewter holder (dynamic: flame flickers with t)
export function candleStick(height = .3, seed = 1) {
  return (g, w, h, t = 0) => {
    const bx = w / 2, by = h * .985;
    g.beginPath(); g.ellipse(bx, by - h * .03, w * .42, h * .03, 0, 0, 7); fillInk(g, '#8a9094', w * .04);
    g.beginPath(); g.rect(bx - w * .07, by - h * .3, w * .14, h * .27); fillInk(g, lg(g, bx - w * .07, 0, bx + w * .07, 0, [[0, '#c0c6ca'], [1, '#5a6064']]), w * .035);
    g.beginPath(); g.ellipse(bx, by - h * .3, w * .3, h * .025, 0, 0, 7); fillInk(g, '#9aa0a4', w * .035);
    candlePaint(g, w, h * .7, t + seed * 1.7);
  };
}
export function lanternPaint(g, w, h) {
  const cx = w / 2;
  g.beginPath(); g.arc(cx, h * .06, w * .1, 0, 7); g.lineWidth = w * .035; g.strokeStyle = OUT; g.stroke();
  g.beginPath(); g.moveTo(cx - w * .22, h * .22); g.lineTo(cx, h * .1); g.lineTo(cx + w * .22, h * .22); g.closePath(); fillInk(g, '#2a2a2e', w * .03);
  g.beginPath(); g.rect(cx - w * .3, h * .22, w * .6, h * .06); fillInk(g, '#3a3a40', w * .03);
  const gy = h * .28, gh = h * .52;
  const gr = g.createRadialGradient(cx, gy + gh * .55, 0, cx, gy + gh * .55, w * .4); gr.addColorStop(0, '#fff2c0'); gr.addColorStop(.4, '#ffc060'); gr.addColorStop(1, '#a85a18');
  g.beginPath(); g.rect(cx - w * .27, gy, w * .54, gh); g.fillStyle = gr; g.fill();
  g.fillStyle = '#f4ecd8'; g.fillRect(cx - w * .045, gy + gh * .62, w * .09, gh * .34); g.fillStyle = '#fffbe8'; g.beginPath(); g.ellipse(cx, gy + gh * .5, w * .05, gh * .1, 0, 0, 7); g.fill();
  g.strokeStyle = '#1e1e22'; g.lineWidth = w * .05; for (const x of [-.27, 0, .27]) { g.beginPath(); g.moveTo(cx + x * w, gy); g.lineTo(cx + x * w, gy + gh); g.stroke(); }
  g.beginPath(); g.rect(cx - w * .27, gy, w * .54, gh); ink(g, w * .035);
  g.beginPath(); g.rect(cx - w * .32, gy + gh, w * .64, h * .07); fillInk(g, '#3a3a40', w * .03);
  g.beginPath(); g.moveTo(cx - w * .12, gy + gh + h * .07); g.lineTo(cx, h * .98); g.lineTo(cx + w * .12, gy + gh + h * .07); g.closePath(); fillInk(g, '#2a2a2e', w * .03);
}
// the hanging kraft tag: string from the top-centre of the card (the pivot) down to the tag
export function tagCard(parent, text, { w = 1.15, h = .62, pos, order = 45, px = 420, sub = '' } = {}) {
  const pivot = new THREE.Object3D(); pivot.position.set(...pos); parent.add(pivot);
  const tw = .9, th = .55, cxK = .52, axK = cxK - tw * .38;        // fractions of the card size
  const c = card(pivot, w, h, (g, W, H) => {
    g.font = `700 100px ${FONTS.ink}`; const m = g.measureText(text).width; const size = Math.min(H * th * .5, 100 * W * tw * .72 / m);
    hangTag(g, text, W * cxK, H - H * th / 2 - H * .04, { w: W * tw, h: H * th, rot: 0, ax: W * axK, ay: 0, size, sub });
  }, { px, order, pos: [(.5 - axK) * w, -h / 2, 0] });
  pivot.userData.card = c; return pivot;
}

export function stoolPaint(g, w, h) {
  g.beginPath(); g.ellipse(w / 2, h * .12, w * .46, h * .08, 0, 0, 7); fillInk(g, '#5a3a22', w * .04);
  for (const x of [.2, .5, .8]) { g.beginPath(); g.moveTo(w * x, h * .16); g.lineTo(w * (x + (x - .5) * .3), h * .98); g.lineWidth = w * .09; g.strokeStyle = OUT; g.stroke(); g.lineWidth = w * .05; g.strokeStyle = '#3a2414'; g.stroke(); }
}
// ---------------------------------------------------------------- the build
// opts: { lx (light x), crowd: true/false, fg: true/false (foreground backs), warm }
export function buildTavern(G, opts = {}) {
  const lx = opts.lx ?? .3, S = { G, chars: {}, extras: [], backs: [], candles: [], glows: [], props: {} };
  // floor + ceiling + back wall (opaque)
  plane(G, 14, 8, (g, w, h) => floorPaint(g, w, h, { lx }), { pos: [0, 0, -3.1 + 4], rot: [-Math.PI / 2, 0, 0], ppu: 110 });
  plane(G, 14, 8, (g, w, h) => { g.fillStyle = '#0c0807'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w * (lx + 7) / 14, h * .45, 0, w * (lx + 7) / 14, h * .45, w * .25); gr.addColorStop(0, 'rgba(120,70,35,.6)'); gr.addColorStop(1, 'rgba(120,70,35,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { pos: [0, 2.72, .9], rot: [Math.PI / 2, 0, 0], ppu: 30 });
  plane(G, 14, 3.4, (g, w, h) => plasterWall(g, w, h, { lx, ly: 1.25 }), { pos: [0, 1.7, -3.0], ppu: 150 });
  // side walls far out (catch wide framings)
  for (const s of [-1, 1]) plane(G, 8, 3.4, (g, w, h) => plasterWall(g, w, h, { lx: s * 3, warm: .25, seed: 5 + s, posts: [-2, 2] }), { pos: [s * 7, 1.7, 1], rot: [0, -s * Math.PI / 2, 0], ppu: 40 });
  // beams across the room + posts
  const beamFace = woodFace('#2e1c0e', { grain: 5, planks: 1 });
  for (const z of [-2.45, -.2, 2.05]) box(G, [14.2, .2, .26], [0, 2.5, z], { pz: beamFace, ny: woodFace('#3a2412', { grain: 4, warmTop: z > -1 ? .12 : 0 }), nz: '#140c06', py: '#0c0805' }, 60);
  box(G, [.24, 2.5, .24], [-4.1, 1.25, -2.45], { all: woodFace('#24160c', { vertical: true }) }, 60);
  box(G, [.24, 2.5, .24], [4.3, 1.25, -2.45], { all: woodFace('#24160c', { vertical: true }) }, 60);
  // windows, chalkboard, shelf, barrels, onions
  const win1 = card(G, .82, 1.02, (g, w, h) => windowPaint(g, w, h, { seed: 2, moon: 1 }), { px: 260, order: 4, pos: [-1.75, 1.72, -2.96] });
  const win2 = card(G, .82, 1.02, (g, w, h) => windowPaint(g, w, h, { seed: 5, moon: .4 }), { px: 260, order: 4, pos: [2.35, 1.72, -2.96] });
  win1.material.color.setScalar(1.05); win2.material.color.setScalar(1.05);
  const chalk = card(G, 1.05, .76, chalkboardPaint, { px: 360, order: 4, pos: [3.5, 1.6, -2.95] }); chalk.material.color.setScalar(.8);
  const shelf = card(G, 1.5, .62, (g, w, h) => shelfPaint(g, w, h, { warm: .5 }), { px: 260, order: 4, pos: [-3.15, 1.95, -2.93] }); shelf.material.color.setScalar(.72);
  const barrels = card(G, 1.3, 1.2, (g, w, h) => barrelStack(g, w, h, { warm: .4 }), { px: 220, order: 6, pos: [-3.25, .6, -2.65] }); barrels.material.color.setScalar(.62);
  const onions = card(G, .26, .78, onionString, { px: 260, order: 7, pos: [3.0, 2.0, -2.35] }); onions.material.color.setScalar(.6);
  S.props.windows = [win1, win2];

  // the table (opaque): top slab, front + side edges, turned legs, stretcher
  const T = TABLE, tw = T.x1 - T.x0, td = T.z1 - T.z0, tcx = (T.x0 + T.x1) / 2, tcz = (T.z0 + T.z1) / 2;
  box(G, [tw, .07, td], [tcx, T.top - .035, tcz], { py: tableTop, pz: woodFace('#4a2e18', { grain: 2, warmTop: .25 }), nz: '#1a0f08', px: woodFace('#3a2414'), nx: woodFace('#3a2414'), ny: '#120a05' }, 220);
  box(G, [tw - .2, .12, td - .2], [tcx, T.top - .13, tcz], { pz: woodFace('#2a1a0e', { grain: 2 }), all: '#120a05' }, 120);
  const leg = woodFace('#2a1a0e', { vertical: true, grain: 2 });
  for (const x of [T.x0 + .18, T.x1 - .18]) for (const z of [T.z0 + .14, T.z1 - .14]) box(G, [.1, T.top - .19, .1], [x, (T.top - .19) / 2, z], { all: leg }, 120);
  box(G, [tw - .4, .06, .06], [tcx, .14, tcz], { all: '#1e1209' }, 60);
  S.table = T;

  // table props (cards standing on the top)
  const top = T.top;
  const tank = (x, z, k = 1, s = .17) => prop(G, s * .95, s * 1.15, (g, w, h) => tankardAt(g, w * .44, h * .55, w * .95, .8), { x, y: top - .005, z, px: 520, order: 30, k });
  S.props.mugs = [tank(-2.2, .12, .55), tank(-1.42, -.22, .7), tank(-.86, .22, .85), tank(.98, .16, .95), tank(1.82, -.18, .75), tank(2.36, .12, .55)];
  S.props.jug = prop(G, .2, .34, bartmann, { x: -1.12, y: top - .005, z: -.16, px: 420, k: .85 });
  S.props.cheese = prop(G, .5, .22, cheeseBoard, { x: -1.65, y: top - .02, z: .25, px: 380, k: .75 });
  S.props.ink = prop(G, .2, .26, inkQuill, { x: -.5, y: top - .005, z: -.28, px: 420, k: .9 });
  S.props.coins = prop(G, .2, .12, coinsPaint, { x: 1.42, y: top - .005, z: .2, px: 500 });
  S.props.plates = [prop(G, .36, .16, (g, w, h) => platePaint(g, w, h, { food: 'herring' }), { x: 1.98, y: top - .02, z: .24, px: 500, k: .8 }),
    prop(G, .34, .16, (g, w, h) => platePaint(g, w, h, { food: 'bread' }), { x: -.9, y: top - .02, z: -.1, px: 500, k: .9 }),
    prop(G, .3, .14, (g, w, h) => platePaint(g, w, h, { food: 'herring' }), { x: -2.35, y: top - .02, z: -.25, px: 500, k: .55 })];
  S.props.pipes = prop(G, .4, .09, pipesPaint, { x: -.45, y: top - .01, z: .3, px: 380, k: .95 });
  S.props.paper = prop(G, .3, .07, (g, w, h) => { g.save(); g.translate(w / 2, h * .55); g.scale(1, .32); contractPaint(g, 0, 0, { w: w * .8, h: w * .62, rot: .15 }); g.restore(); }, { x: .36, y: top - .002, z: .12, px: 600 });
  // candle cluster (dynamic) + hanging lantern
  const cl = [[-.18, -.08, .34, 1], [-.02, -.16, .42, 2], [.12, -.04, .3, 3]];
  for (const [x, z, hh, sd] of cl) { const c = card(G, .15, hh, candleStick(hh, sd), { px: 420, order: 31, pos: [x, top + hh / 2 - .005, z] }); c.userData.seed = sd; S.candles.push(c); }
  const chain = card(G, .03, .5, (g, w, h) => { g.strokeStyle = '#1a1a1e'; g.lineWidth = w * .5; for (let y = 0; y < h; y += w * 1.6) { g.beginPath(); g.ellipse(w / 2, y + w * .8, w * .25, w * .7, 0, 0, 7); g.stroke(); } }, { px: 300, order: 31, pos: [opts.lanternX ?? .98, 2.19, -.2] });
  S.props.lantern = card(G, .26, .42, lanternPaint, { px: 520, order: 31, pos: [opts.lanternX ?? .98, 1.74, -.2] });
  S.props.lantern.material.color.setScalar(1.15);
  const glow = (pos, size, k, rgb = '255,176,80', order = 40) => { const m = card(G, size, size, (g, w, h) => glowTex(g, w, h, rgb, .16), { px: 60, add: true, order, pos }); m.material.color.setScalar(k); m.userData.k = k; S.glows.push(m); return m; };
  S.candleGlow = glow([-.03, top + .4, -.1], .75, .5);
  S.candleHalo = glow([-.03, top + .45, -1.3], 2.2, .3, '255,160,70', 12);
  S.lanternGlow = glow([opts.lanternX ?? .98, 1.72, -.18], 1.1, .35);
  S.roomGlow = glow([lx, 1.2, -1.4], 5.5, .16, '255,150,70', 12);

  // bench in the foreground for the backs (opaque)
  const bz = opts.benchZ ?? 1.42;
  if (opts.fg !== false) box(G, [5.6, .07, .34], [.1, .3, bz], { py: woodFace('#4a2e18', { grain: 3 }), pz: woodFace('#2a1a0e'), all: '#140c06' }, 120),
    box(G, [5.4, .3, .06], [.1, .15, bz + .08], { pz: woodFace('#1e120a', { grain: 2 }), all: '#140c06' }, 80);
  S.lx = lx;
  return S;
}

// a seated / standing crowd extra behind the table, facing the camera
export function addExtra(S, seed, { x, z, sit = true, h = 1.72, px = 340, order = 20, period = 1637 } = {}) {
  const spec = extra(seed, period);
  const m = kuklaCard(S.G, spec, { h, pos: [x, 0, z], order, px });
  m.userData.spec = spec; m.userData.base = { x, z, sit, seed }; S.extras.push(m); return m;
}
export function addBack(S, spec, { x, z, sit = true, h = 1.74, px = 300, order = 50 } = {}) {
  const m = backCard(S.G, spec, { h, pos: [x, sit ? .36 - 1.05 * h / 7.2 : 0, z], order, px });
  m.userData.spec = spec; m.userData.base = { x, z, sit }; S.backs.push(m); return m;
}
// per-frame life for the set: candles flicker, glows breathe
export function tickTavern(S, t) {
  for (const c of S.candles) c.userData.paint.redraw(t);
  const fl = 1 + .06 * Math.sin(t * 13.1) + .04 * Math.sin(t * 29.7 + 1.3);
  S.candleGlow.material.color.setScalar(S.candleGlow.userData.k * fl);
  S.lanternGlow.material.color.setScalar(S.lanternGlow.userData.k * (1 + .05 * Math.sin(t * 11.3 + 2)));
}
// the crowd pose: lean toward the light, look at it, murmur, blink, sway
export function crowdPose(m, t, { tx = .3, lookY = .25, lean = .07, murmur = 0, light = .8, eyes, extraPose } = {}) {
  const b = m.userData.base, sd = b.seed ?? 1, dir = Math.sign(tx - b.x) || 1;
  const p = {
    sit: b.sit, lean: dir * lean * (.7 + .3 * Math.sin(sd)) + Math.sin(t * 1.3 + sd) * .012,
    bob: Math.sin(t * 2.1 + sd * 1.7) * .025, look: [dir * Math.min(1, Math.abs(tx - b.x) * .9), lookY],
    blink: blink(t, sd + 3), smile: .25 + .15 * Math.sin(sd * 3),
    mouth: murmur ? murmur * Math.max(0, Math.sin(t * (9 + sd) + sd * 2)) * .5 : 0,
    light: { side: dir, col: WARM, k: light }, handL: [-.9, -1.75], handR: [.9, -1.75],
  };
  if (eyes) p.eyes = eyes;
  return extraPose ? { ...p, ...extraPose } : p;
}
