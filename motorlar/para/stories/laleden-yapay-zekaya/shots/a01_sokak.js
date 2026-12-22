// a01_sokak : Haarlem, winter 1636, DUSK. A snowy street of gabled houses along a frozen canal (3D toon, _sokak_3d.js),
// an orange-to-violet sky (dome), the tavern with a picture sign and a wall lantern.
//   a01 (default, 80.20-83.00) : the whip lands on a camera already sliding right; windows light up one by one; three
//        cloaked puppets walk to the tavern, the door swings open, one goes in; a slow push toward the tavern.
//        Tag "HAARLEM · KIŞ 1636". Voice D07b "pazarlık meyhanelere taşınıyor." then D08 starts.
//   a02 ('ruzgar', 83.00-86.60), the last shot of the film: a gust bangs the door and the upper shutters open and the
//        contracts stream out and up over the snowy roofs into the dusk sky (peak on "rüzgâr ticareti", 84.48-85.48);
//        the camera cranes up with them and ends on the sky. Kraft tag "windhandel · rüzgâr ticareti" for the last ~1.5 s.
import * as THREE from 'three';
import { card, paintTex, quad, lerp, clamp01, smoother, ramp, rng } from '/engine/src/layer.js';
import { glowTex, hangTag, setCam, FONTS } from '/engine/src/kit.js';
import { extra, blink } from '/engine/src/kukla.js';
import { buildStreet, buildQuay, leaf, Parts, meshes, hex, QE, ICE, SNOW } from './_sokak_3d.js';
import { skyDome, skyStars, skyCloud, makeSnow, paperMats, paperMesh, walkerCard, signPaint, interiorPaint, skylinePaint, millSails, smokePaint } from './_sokak_set.js';
import { treePaint } from './_kanal_ev.js';

const A = at => ({ at });
const L1 = a => (f, i) => a[f + ',' + i] ?? 0;
// windows marked A(t) light up at t s after 80.20 (a01's start); a02 sees them all lit
const SPECS = [
  { W: 4.8, He: 8.4, Ht: 12.0, gable: 'step', steps: 4, brick: '#5a3024', floors: [[.6, 3.3, 2], [3.3, 6.0, 2], [6.0, 8.2, 2]], lit: L1({ '0,1': 1, '2,0': A(.2) }), door: { x: 1.2, w: 1.05, h: 2.1 } },
  { W: 5.0, He: 8.6, Ht: 12.2, gable: 'step', steps: 4, brick: '#5e2a22', floors: [[.6, 3.3, 2], [3.3, 6.0, 2], [6.0, 8.4, 2]], lit: L1({ '1,0': A(.1), '2,1': .85 }), door: { x: 1.3, w: 1.1, h: 2.1 } },
  { W: 4.6, He: 9.0, Ht: 12.8, gable: 'bell', brick: '#4e3426', floors: [[.6, 3.4, 2], [3.4, 6.3, 2], [6.3, 8.8, 2]], lit: L1({ '0,1': A(.3), '2,0': A(1.2) }), door: { x: 1.2, w: 1.05, h: 2.1 }, shutter: '#3a2a20' },
  { W: 5.8, He: 9.6, Ht: 10.4, gable: 'flat', brick: '#3c4a44', trim: '#cfc6ae', floors: [[.6, 3.6, 3], [3.6, 6.6, 3], [6.6, 9.4, 3]], lit: L1({ '1,1': A(.5), '2,2': A(1.6), '0,0': 1 }), door: { x: 4.3, w: 1.1, h: 2.2 }, shutter: '#5a2a22', shutter2: '#2a3a30', chimneys: 2 },
  { W: 4.8, He: 8.8, Ht: 12.4, gable: 'neck', brick: '#6a2a20', floors: [[.6, 3.5, 2], [3.5, 6.3, 2], [6.3, 8.6, 2]], lit: L1({ '0,1': A(.75), '2,0': A(1.9), '1,0': .8 }), door: { x: 1.25, w: 1.1, h: 2.1 } },
  // TAVERN: lower and wider; the door hole at local x 1.1 (= world x 0); lit ground floor; the upper floor behind shutters
  { W: 6.4, He: 7.4, Ht: 10.4, gable: 'step', steps: 3, topW: 1.5, brick: '#7a3626', floors: [[.6, 3.7, 3, [0]], [3.7, 7.1, 3]], lit: (f) => f === 0 ? 1 : 'gust',
    door: { x: 1.1, w: 1.25, h: 2.3 }, doorHole: true, gableWins: [[3.2, 8.15, .8, 1.0, A(1.25)]], doorCol: '#3a2418', chimneys: 2 },
  { W: 5.0, He: 9.4, Ht: 13.0, gable: 'step', steps: 4, brick: '#5a3a28', floors: [[.6, 3.5, 2], [3.5, 6.5, 2], [6.5, 9.2, 2]], lit: L1({ '0,0': A(.95), '1,1': A(1.45), '2,0': A(2.3) }), door: { x: 3.7, w: 1.1, h: 2.2 }, hoist: [2.5, 12.0] },
  { W: 5.4, He: 9.2, Ht: 12.8, gable: 'bell', brick: '#34323a', trim: '#c8bea4', floors: [[.6, 3.5, 2], [3.5, 6.4, 2], [6.4, 9.0, 2]], lit: L1({ '0,1': A(1.1), '1,0': A(2.05), '2,1': .8 }), door: { x: 1.3, w: 1.1, h: 2.2 } },
  { W: 4.6, He: 8.8, Ht: 12.6, gable: 'spout', brick: '#5e2a22', floors: [[.6, 3.4, 2], [3.4, 6.2, 2], [6.2, 8.6, 2]], lit: L1({ '1,1': A(1.75), '0,0': .9 }), door: { x: 3.3, w: 1.05, h: 2.1 } },
  { W: 6.0, He: 7.8, Ht: 11.0, gable: 'step', steps: 3, topW: 1.6, brick: '#4e3426', floors: [[.6, 3.6, 3], [3.6, 7.6, 3]], lit: L1({ '0,2': 1, '1,0': A(2.5) }), door: { x: 1.5, w: 1.15, h: 2.2 }, chimneys: 2 },
  { W: 5.0, He: 9.6, Ht: 13.4, gable: 'neck', brick: '#3c4a44', trim: '#cfc6ae', floors: [[.6, 3.6, 2], [3.6, 6.6, 2], [6.6, 9.4, 2]], lit: L1({ '1,0': .9, '0,1': A(2.4) }), door: { x: 1.25, w: 1.1, h: 2.2 } },
  { W: 4.8, He: 8.6, Ht: 12.4, gable: 'step', steps: 4, brick: '#5e2a22', floors: [[.6, 3.3, 2], [3.3, 5.9, 2], [5.9, 8.4, 2]], lit: L1({ '1,1': .9 }), door: { x: 1.2, w: 1.05, h: 2.1 } },
];
const TAV = 5;
const LANTERNS = [-7.4, 7.6, 17.6];
let S = null;

// ---------------------------------------------------------------- painters
function snowGround(g, w, h) {
  g.fillStyle = '#e4e0f2'; g.fillRect(0, 0, w, h);
  const R = rng(14);
  for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h, r = w * (.04 + R() * .12); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(150,140,190,${.12 + R() * .12})`); gr.addColorStop(1, 'rgba(150,140,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  // cobbles peeking through in trodden places
  for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * h, r = w * .012 * (.6 + R()); g.fillStyle = `rgba(90,80,96,${.18 + R() * .2})`; g.beginPath(); g.ellipse(x, y, r * 1.3, r, R() * 3, 0, 7); g.fill(); }
  // footprints: pairs of small ovals along a few paths
  g.fillStyle = 'rgba(110,100,150,.32)';
  for (let p = 0; p < 4; p++) { let x = R() * w, y = 0; const dx = (R() - .5) * .3; for (let s = 0; y < h; s++) { g.beginPath(); g.ellipse(x + (s % 2 ? w * .012 : -w * .012), y, w * .006, w * .011, dx, 0, 7); g.fill(); y += h * .035; x += dx * h * .035; } }
}
function icePaint(g, w, h) {
  // canvas y = world z (top = near the quay), x = world x
  g.fillStyle = g.createLinearGradient(0, 0, 0, h); g.fillStyle = (() => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a5682'); gr.addColorStop(.4, '#6c6894'); gr.addColorStop(1, '#4c4874'); return gr; })(); g.fillRect(0, 0, w, h);
  const R = rng(23);
  // snow drifts on the ice
  for (let i = 0; i < 120; i++) { const x = R() * w, y = R() * h, rx = w * (.01 + R() * .05), ry = rx * (.25 + R() * .3); const gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, `rgba(214,208,236,${.35 + R() * .4})`); gr.addColorStop(1, 'rgba(214,208,236,0)'); g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rx, 0, 7); g.fill(); g.restore(); }
  // skate marks: long faint curves
  g.strokeStyle = 'rgba(230,226,246,.22)'; g.lineWidth = Math.max(1, w / 1500);
  for (let i = 0; i < 40; i++) { const x = R() * w, y = R() * h, L = w * (.05 + R() * .15); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L * .5, y + (R() - .5) * h * .04, x + L, y + (R() - .5) * h * .02); g.stroke(); }
  // cracks
  g.strokeStyle = 'rgba(30,26,50,.35)'; g.lineWidth = Math.max(1, w / 1800);
  for (let i = 0; i < 18; i++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (R() - .5) * w * .03; y += (R() - .3) * h * .03; g.lineTo(x, y); } g.stroke(); }
}
function lanternPaint(g, w, h) {   // wall lantern: iron cap, warm glass, a bracket arm drawn in the 3D mesh
  const cx = w / 2;
  g.fillStyle = '#16121a'; g.beginPath(); g.moveTo(cx - w * .42, h * .2); g.lineTo(cx, h * .02); g.lineTo(cx + w * .42, h * .2); g.closePath(); g.fill();
  const gy = h * .2, gh = h * .58;
  const gr = g.createLinearGradient(0, gy, 0, gy + gh); gr.addColorStop(0, '#fff4cc'); gr.addColorStop(.5, '#ffc864'); gr.addColorStop(1, '#e88a2c');
  g.fillStyle = gr; g.fillRect(cx - w * .32, gy, w * .64, gh);
  g.strokeStyle = '#16121a'; g.lineWidth = w * .07; g.strokeRect(cx - w * .32, gy, w * .64, gh); g.beginPath(); g.moveTo(cx, gy); g.lineTo(cx, gy + gh); g.stroke();
  g.fillStyle = '#16121a'; g.fillRect(cx - w * .38, gy + gh, w * .76, h * .07); g.beginPath(); g.moveTo(cx - w * .14, gy + gh + h * .07); g.lineTo(cx, h * .99); g.lineTo(cx + w * .14, gy + gh + h * .07); g.fill();
}

// ---------------------------------------------------------------- setup
export async function setup(ctx, G) {
  S = {};
  // lights: violet sky ambient, a low warm sun behind the roofs (left), a cool fill from the camera side
  G.add(new THREE.AmbientLight('#4a4276', 1.1));
  G.add(new THREE.HemisphereLight('#a08ad0', '#3a3048', .8));
  const sun = new THREE.DirectionalLight('#ffa070', 1.3); sun.position.set(-30, 7, -24); G.add(sun); G.add(sun.target);
  const fill = new THREE.DirectionalLight('#8e96d8', .42); fill.position.set(8, 14, 30); G.add(fill); G.add(fill.target);

  // sky dome (follows the camera) + clouds + stars
  S.sky = skyDome(G, { zen: '#1a1c42', mid: '#5e3876', low: '#b85866', hor: '#e88c58', gnd: '#3a3252', sun: [-.42, -.04, -1], sunCol: '#ffa868', sunK: .3, horK: .3, bands: [.26, .6, 1.0] });
  S.stars = skyStars(S.sky, { n: 170, minEl: .3 });
  for (const [az, el, w, h, seed] of [[-.5, .09, .55, .035, 3], [-.15, .16, .7, .04, 5], [.35, .12, .6, .03, 7], [.75, .2, .5, .035, 9], [-.85, .24, .45, .03, 11], [.1, .3, .65, .04, 13]])
    skyCloud(S.sky, { az, el, w, h, seed, top: '#6a4a82', bot: '#ffaa7a', a: .75 });
  // far snowy land + two distant skyline bands (gables, chimneys, two windmills; no towers)
  { const land = quad(G, 500, 200, '#463e62', { pos: [0, -.6, -110] }); land.rotation.x = -Math.PI / 2; land.material.transparent = false; land.material.depthWrite = true; }
  const far = card(G, 200, 24, (g, w, h) => skylinePaint(g, w, h, { seed: 8, col: '#4a3a62', lit: .06, mills: [.3, .72], millH: .5, edge: 'rgba(214,196,236,.4)', minH: .18, maxH: .4 }), { px: 14, pos: [0, -1.2 + 12, -82], order: -6 });
  far.material.depthWrite = false;
  S.sails = [];
  for (const fx of [.3, .72]) {
    const sx = -100 + 200 * fx, hub = -1.2 + 24 * .5 + .3;   // the cap of the mill body in skylinePaint (millH .5)
    const sl = card(G, 15, 15, (g, w, h) => millSails(g, w, h, '#4a3a62'), { px: 40, pos: [sx + .6, hub, -81.6], order: -5 }); sl.material.depthWrite = false; S.sails.push(sl);
  }
  const mid = card(G, 150, 18, (g, w, h) => skylinePaint(g, w, h, { seed: 12, col: '#2c2440', lit: .35, edge: 'rgba(214,196,236,.45)', minH: .35, maxH: .72 }), { px: 18, pos: [0, -1.2 + 9, -34], order: -4 });
  mid.material.depthWrite = false;

  // the street
  let x = 0; const xs = SPECS.map(s => { const c = x + s.W / 2; x += s.W; return c; });
  const off = xs[TAV] - SPECS[TAV].W / 2 + SPECS[TAV].door.x;   // the tavern door at world x = 0
  const ROW = SPECS.map((s, i) => ({ s, x: xs[i] - off, z: i === TAV ? 0 : ((i * 37) % 5 - 2) * .05 }));
  S.row = ROW;
  S.st = buildStreet(G, ROW, TAV);
  const M = S.st.M;
  const snowT = paintTex(512, 512, snowGround); snowT.tex.wrapS = snowT.tex.wrapT = THREE.RepeatWrapping; snowT.tex.repeat.set(12, 2.2);
  S.quay = buildQuay(G, M, { snowTex: snowT.tex, lanterns: LANTERNS, bollards: [-11.5, -4.2, 3.8, 11.2, 21], x0: -45, x1: 50 });
  // ice
  const ice = card(G, 120, 46, icePaint, { px: 14, rot: [-Math.PI / 2, 0, 0], pos: [0, ICE, QE + 23], order: 1 });
  ice.material.transparent = false; ice.material.depthWrite = true; S.ice = ice;

  // ---- the tavern pieces
  const T = S.st.tav, tx0 = T.x0, D = T.door;
  // the warm room behind the door hole + its floor
  S.room = card(G, 2.5, 3.0, interiorPaint, { px: 220, pos: [0, .6 + 1.45, -1.62], order: 2 }); S.room.material.color.setScalar(.92);
  quad(G, 1.3, 1.4, '#5a3016', { pos: [0, .605, -.95] }).rotation.x = -Math.PI / 2;
  // the door leaf: hinged on the left jamb, swings out toward the street
  S.door = leaf(G, M, { w: D.w - .03, h: D.h - .02, d: .08, at: [-D.w / 2 + .015, D.sill + .01, -.06], dir: 1, col: [.34, .2, .13] });
  // shutters of the upper floor (closed in a01, banged open by the gust in a02)
  S.shut = [];
  for (const sh of T.shutters) {
    const cx = tx0 + sh.cx, w = sh.ww / 2 - .02;
    const L = leaf(G, M, { w, h: sh.lh, d: .05, at: [cx - sh.ww / 2, sh.y + .02, .15], dir: 1, col: sh.col, col2: sh.col2, slats: true });
    const R = leaf(G, M, { w, h: sh.lh, d: .05, at: [cx + sh.ww / 2, sh.y + .02, .15], dir: -1, col: sh.col, col2: sh.col2, slats: true });
    S.shut.push({ L, R, cx, y: sh.y + sh.lh * .6 });
  }
  // wall lantern left of the door (iron bracket + painted lantern + glow + light)
  const LP = new Parts();
  LP.box(.06, .06, .52, [-1.05, 2.95, .26], [.07, .06, .08]); LP.box(.06, .5, .06, [-1.05, 2.72, .02], [.07, .06, .08]);
  meshes(LP, M, G);
  S.lantern = card(G, .46, .7, lanternPaint, { px: 400, pos: [-1.05, 2.55, .5], order: 30 }); S.lantern.material.color.setScalar(1.25);
  S.lanGlow = card(G, 2.2, 2.2, (g, w, h) => glowTex(g, w, h, '255,178,90', .12), { px: 50, add: true, pos: [-1.05, 2.58, .55], order: 40 }); S.lanGlow.material.color.setScalar(.9);
  S.lanLight = new THREE.PointLight('#ffae5a', 5, 0, 2); S.lanLight.position.set(-1.05, 2.5, 1.0); G.add(S.lanLight);
  S.doorLight = new THREE.PointLight('#ffa048', 0, 0, 2); S.doorLight.position.set(0, 1.7, .9); G.add(S.doorLight);
  S.roomLight = new THREE.PointLight('#ffa048', 1.6, 0, 2); S.roomLight.position.set(0, 1.9, -.9); G.add(S.roomLight);
  // the hanging sign: an iron arm out of the wall right of the door, the board on a hinge (rotation.x swings it)
  const SP = new Parts();
  SP.box(.06, .06, 1.0, [1.08, 4.3, .5], [.07, .06, .08]); SP.box(.04, .04, .75, [1.08, 4.05, .3], [.07, .06, .08], { m: new THREE.Matrix4().makeRotationX(-.6) });
  meshes(SP, M, G);
  S.signPiv = new THREE.Group(); S.signPiv.position.set(1.08, 4.27, .92); G.add(S.signPiv);
  const chain = card(S.signPiv, .7, .2, (g, w, h) => { g.strokeStyle = '#16121a'; g.lineWidth = w * .02; for (const x of [w * .12, w * .88]) { g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(x, h); g.stroke(); } }, { px: 300, pos: [0, -.1, 0], order: 31 });
  S.sign = card(S.signPiv, 1.0, .66, signPaint, { px: 360, pos: [0, -.53, 0], order: 31 }); S.sign.material.color.setScalar(.88);
  // light pools on the snow: door (grows as it opens), lantern, the lit ground-floor windows; reflections on the ice
  const pool = (x, z, s, k, rgb = '255,170,90') => { const m = card(G, s, s, (g, w, h) => glowTex(g, w, h, rgb, .1), { px: 40, add: true, rot: [-Math.PI / 2, 0, 0], pos: [x, .03, z], order: 8 }); m.material.color.setScalar(k); m.userData.k = k; return m; };
  S.doorPool = pool(0, 1.4, 3.4, 0);
  S.lanPool = pool(-1.05, 1.1, 3.0, .38);
  pool(tx0 + 6.4 / 3 * 1.5, 1.0, 2.6, .3); pool(tx0 + 6.4 / 3 * 2.5, 1.0, 2.6, .3);
  for (const lx of LANTERNS) { pool(lx, QE - .6, 4.2, .42); const r = card(G, 1.4, 9, (g, w, h) => glowTex(g, w, h, '255,160,80', .1), { px: 30, add: true, rot: [-Math.PI / 2, 0, 0], pos: [lx, ICE + .02, QE + 5], order: 8 }); r.material.color.setScalar(.3); }
  S.lamps = LANTERNS.map(lx => { const l = new THREE.PointLight('#ffb060', 7, 0, 2); l.position.set(lx, 3.3, QE); G.add(l); return l; });
  S.lampGlows = LANTERNS.map(lx => { const m = card(G, 2.4, 2.4, (g, w, h) => glowTex(g, w, h, '255,180,90', .14), { px: 50, add: true, pos: [lx, 3.33, QE - .3], order: 40 }); m.material.color.setScalar(1.0); return m; });

  // bare trees on the quay (dark violet silhouettes) away from the tavern
  for (const [tx, sd, hh] of [[-10.2, 5, 8.2], [12.8, 9, 7.6], [24, 13, 8]]) {
    const tr = card(G, hh * .85, hh, (g, w, h) => treePaint(g, w, h, sd, '#221a30'), { px: 70, pos: [tx, hh / 2, QE - 1.0], order: 12 });
    tr.userData.x = tx;
  }

  // chimney smoke (soft plumes): tavern chimneys + two neighbours
  S.smoke = [];
  const ch = S.st.chimneys;
  for (const i of [6, 7, 3, 10]) if (ch[i]) { const [cx, cy, cz] = ch[i]; const m = card(G, 1.8, 4.6, (g, w, h) => smokePaint(g, w, h), { px: 60, pos: [cx, cy + 2.2, cz], order: 7, noDepth: true }); m.material.opacity = .32; m.userData.base = [cx, cy, cz]; m.userData.ph = i * 1.7; S.smoke.push(m); }

  // the walkers in cloaks (front view while walking, back view going in)
  const spec = (seed, coat, hat) => ({ ...extra(seed, 1637), coat, hat });
  S.walk = [
    { m: walkerCard(G, spec(3, '#5a3a28', { style: 'wide', col: '#2a2228', plume: null }), { cloak: '#2e2a40', order: 24, h: 2.2 }), id: 'A' },
    { m: walkerCard(G, spec(8, '#2e3a32', { style: 'capotain', col: '#221c20', band: '#6a5a3a' }), { cloak: '#3a2a26', order: 23, h: 2.2 }), id: 'B' },
    { m: walkerCard(G, spec(14, '#4a3020', { style: 'wide', col: '#3a2a22', plume: '#c84a3a' }), { cloak: '#283040', order: 25, h: 2.2 }), id: 'C' },
    { m: walkerCard(G, spec(21, '#30283a', { style: 'capotain', col: '#221c20', band: '#6a5a3a' }), { cloak: '#3a3244', order: 21, h: 2.1 }), id: 'D' },
  ];
  for (const w of S.walk) w.m.material.color.setRGB(.86, .84, .94);

  // snow: small + big flakes (the big ones near the camera read as soft bokeh)
  S.snowA = makeSnow(G, { n: 3400, box: [-18, 18, -1, 24, -2, 22], seed: 7, size: .075, opacity: .9 });
  S.snowB = makeSnow(G, { n: 320, box: [-10, 12, -1, 20, 3, 20], seed: 9, size: .15, opacity: .55, col: '#f4f2ff' });

  // the contracts (a02)
  const PM = paperMats(); S.papers = [];
  const R = rng(77), N = 56;
  const shutX = S.shut.map(s => s.cx), shutY = S.shut.map(s => s.y);
  for (let i = 0; i < N; i++) {
    const src = i % 7 < 4 ? 'door' : 'win', wi = i % 3;
    const near = i === 5 || i === 19 || i === 33;          // three sheets fly close past the camera
    const grp = paperMesh(G, PM, [.03, .07, .11][i % 3]);
    const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6.28, R() * 6.28, R() * 6.28));
    const ax = new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize();
    const te = .34 + (i / N) * 1.3 + (R() - .5) * .08 + (src === 'win' ? .06 : 0);
    const p = src === 'door'
      ? { o: [(R() - .5) * .7, .95 + R() * 1.0, -.95], v: [(R() - .5) * 1.4, .3 + R() * 1.2, near ? 7.2 : 3.8 + R() * 2.2], lag: .22 }
      : { o: [shutX[wi] + (R() - .5) * .5, shutY[wi] + (R() - .3) * .5, .22], v: [(R() - .5) * 2.4, .5 + R() * 1.6, 1.4 + R() * 1.8], lag: 0 };
    Object.assign(p, { grp, q0, ax, te, src, near, k: 2.1 + R() * .6, L: near ? 2.6 : 3.4 + R() * 1.5, wx: -.3 + R() * 1.6, back: 1.6 + R() * 1.8, a0: .9 + R() * .6,
      fa: .25 + R() * .35, ff: 2.2 + R() * 2.4, fp: R() * 6.28, spin: 3.5 + R() * 6, sc: .85 + R() * .3 });
    grp.visible = false; S.papers.push(p);
  }
  // facade top above x (papers stay in front of the facades until they clear the roofline)
  S.roofAt = (xw) => { for (const r of ROW) if (Math.abs(xw - r.x) <= r.s.W / 2) return r.s.Ht + .6; return 13.5; };
  S.tmpQ = new THREE.Quaternion(); S.tmpV = new THREE.Vector3();
}

// ---------------------------------------------------------------- per frame
const spring = (a, w = 15, d = 7) => a <= 0 ? 0 : 1 - Math.exp(-d * a) * Math.cos(w * a);   // 0 -> 1 with an overshoot (a bang)
function walkPose(ph, dir, t, seed, extra = {}) {
  return { walk: ph, bob: -Math.abs(Math.sin(ph)) * .07, lean: dir * .045, look: [dir * .8, 0], blink: blink(t, seed), smile: .25, ...extra };
}

export function frame(tl, ctx, G, info) {
  const cam = ctx.cam, v = info?.v, T = info?.t ?? (80.2 + tl);
  const ta = T - 80.2;                    // a01 clock: also drives windows, walkers and the door in a02
  const tb = T - 83.0;                    // a02 clock (negative in a01)
  let pos, look, fov, focusP;
  if (v !== 'ruzgar') {
    // a01: the whip lands on a camera already sliding right; it eases out while a slow push toward the tavern runs on
    const u = clamp01(tl / 1.75), kx = 1 - Math.pow(1 - u, 2.2);
    const kz = smoother(ramp(tl, 0, 3.9));                 // still moving at 2.8 s (no stop)
    pos = [lerp(-9.6, .9, kx), lerp(1.3, 1.55, kz), lerp(21.5, 15.0, kz)];
    look = [lerp(-6.4, .7, kx), lerp(6.4, 4.7, kz), 0];
    fov = lerp(48, 43, kz);
    focusP = [0, 1.8, 1.0];
  } else {
    // a02: from the tavern door the camera cranes up with the papers and ends on the sky (still rising at the end)
    const lin = (a, b) => clamp01((tl - a) / (b - a));      // a small linear share: the camera is never still, even on frame 1
    const kc = .88 * smoother(ramp(tl, .1, 4.7)) + .12 * lin(0, 4.7), kz = .8 * smoother(ramp(tl, 0, 4.2)) + .2 * lin(0, 4.2), kl = .9 * smoother(ramp(tl, .25, 4.4)) + .1 * lin(0, 4.4);
    pos = [lerp(1.0, .1, kc), lerp(1.65, 15.5, kc), lerp(8.4, 15.2, kz)];
    look = [lerp(-.1, -1.2, kl), lerp(2.5, 26, kl), lerp(0, -16, kl)];
    fov = lerp(42, 47, kc);
    focusP = [.4, lerp(2.2, 16, kl), lerp(.8, -6, kl)];
  }
  setCam(cam, { pos, look, fov });
  S.sky.position.copy(cam.position);
  // the sky: a warm band reaching up behind the gables in a01; in a02 the dusk deepens as the papers leave (no jump at the cut)
  { const U = S.sky.userData.U, kd = v === 'ruzgar' ? smoother(ramp(tl, .6, 3.6)) : 0;
    U.bands.value.set(lerp(.38, .12, kd), lerp(.8, .4, kd), lerp(1.12, .9, kd)); U.sunK.value = lerp(.32, .24, kd); }
  S.stars.material.opacity = v === 'ruzgar' ? lerp(.35, .8, smoother(ramp(tb, 1.5, 3.6))) : .3;

  // windows light up one by one (a short flicker as the candle catches)
  for (const w of S.st.anim) {
    const k = clamp01((ta - w.at) / .22), fl = k > 0 && k < 1 ? .7 + .3 * Math.sin(ta * 60 + w.x) : 1;
    const on = smoother(k) * fl * w.k;
    w.mesh.material.color.setRGB(lerp(.07, 1, on), lerp(.14, 1, on), lerp(.55, 1, on));
  }
  // lanterns flicker
  const fl = 1 + .05 * Math.sin(T * 17) + .03 * Math.sin(T * 29 + 1);
  for (const l of S.lamps) l.intensity = 7 * fl;
  S.lanLight.intensity = 5 * fl; S.lanGlow.material.color.setScalar(.9 * fl);
  // windmill sails turn slowly; smoke drifts (the gust bends it)
  S.sails.forEach((s, i) => { s.rotation.z = -T * (.35 + i * .08) - i; });
  const gust = v === 'ruzgar' ? smoother(ramp(tb, .12, .5)) * (1 - .35 * smoother(ramp(tb, 2.2, 3.6))) : 0;
  for (const m of S.smoke) { const [cx, cy, cz] = m.userData.base; m.position.set(cx + gust * 1.2, cy + 2.2, cz); m.rotation.set(0, Math.atan2(cam.position.x - cx, cam.position.z - cz), -.06 + .05 * Math.sin(T * .9 + m.userData.ph) - gust * .55); }

  // ---- the door: opens out at 1.15-1.55 (a01) for the first walker; the gust bangs it wide in a02
  const dOpen = smoother(ramp(ta, 1.1, 1.6)) * 1.15;
  const dBang = tb > .26 ? (1.72 - 1.15) * spring(tb - .26, 13, 5) : 0;
  S.door.rotation.y = -(dOpen + dBang + (v === 'ruzgar' ? .03 * Math.sin(tb * 9) * gust : 0));
  const kd = clamp01((dOpen + dBang) / 1.15);
  S.doorLight.intensity = 3.2 * kd * fl; S.doorPool.material.color.setScalar(.38 * kd * fl);
  // shutters: closed in a01, banged open one after another in a02
  S.shut.forEach((s, i) => { const a = tb - (.3 + i * .07); const k = a > 0 ? spring(a, 16, 6) : 0; s.L.rotation.y = -k * (Math.PI - .14); s.R.rotation.y = k * (Math.PI - .14); });
  // the sign sways (a gentle sway at dusk, a hard swing in the gust)
  S.signPiv.rotation.x = .05 * Math.sin(T * 1.7) + (v === 'ruzgar' ? -.75 * gust * (.8 + .2 * Math.sin(tb * 7.5)) * Math.exp(-Math.max(0, tb - 1.2) * .6) : 0);

  // ---- walkers. A: from the right to the door, turns and goes in. B: from the right, still coming. C: from the left. D: far right
  const W = S.walk, faceCam = (m) => { m.rotation.y = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z); };
  const warmRim = (x, z) => { const d = Math.hypot(x, z - .6); return clamp01(1.4 - d * .42); };
  {   // A
    const m = W[0].m, tIn = 1.55;
    if (ta < tIn) {
      const x = lerp(2.3, .06, ta / tIn), ph = (2.3 - x) / 1.3 * 6.283;
      m.setFeet(x, 0, .95); m.setPose(walkPose(ph, -1, ta, 3, { light: { side: -1, col: '255,186,110', k: .55 * warmRim(x, .95) } })); m.material.opacity = 1;
    } else {
      const k = smoother(ramp(ta, tIn, 2.55)), z = lerp(.95, -1.05, k), yf = .6 * smoother(ramp(z, .95, .05)) * 1;
      m.setFeet(.06 * (1 - k), yf, z);
      m.setPose({ back: true, bob: -Math.abs(Math.sin(k * 9)) * .07, light: { side: 0, col: '255,186,110', k: .9 } });
      m.material.opacity = 1 - smoother(ramp(ta, 2.35, 2.75));
    }
    faceCam(m); m.visible = m.material.opacity > .01;
    const kw = smoother(ramp(ta, 1.0, 1.8)); m.material.color.setRGB(lerp(.86, 1.0, kw), lerp(.84, .9, kw), lerp(.94, .78, kw));
  }
  {   // B and C: walk, then stop near the door; in a02 the gust hits them: lean back, hold the hat, look up after the papers
    for (const [i, x0, x1, z, seed, sd, sp] of [[1, 5.6, 1.4, 1.6, 8, -1, 1.2], [2, -4.6, -1.3, 1.4, 14, 1, 1.1]]) {
      const m = W[i].m, dist = Math.abs(x1 - x0), tw = dist / sp;          // walking time
      const xs = lerp(x0, x1, Math.min(1, ta / tw)), ph = Math.abs(xs - x0) / 1.3 * 6.283;
      const walking = ta < tw;
      const g = gust * (i === 1 ? 1 : .9);
      const pose = walking && g < .05 ? walkPose(ph, sd, ta, seed) : { blink: blink(ta, seed), look: [sd * .3, 0], smile: .2 };
      pose.light = { side: -sd, col: '255,186,110', k: .5 * warmRim(xs, z) };
      if (g > 0) Object.assign(pose, { lean: -sd * .18 * g * (1 + .15 * Math.sin(tb * 11 + i)), look: [-sd * .2, -1], brow: .8, wide: true, mouth: .5 * g, smile: -.2,
        handR: sd < 0 ? [1.35, -4.85] : [.95, -1.25], handL: sd > 0 ? [-1.35, -4.85] : [-.95, -1.25], walk: undefined, bob: 0 });
      m.setFeet(xs - sd * .25 * g, 0, z); m.setPose(pose); faceCam(m);
    }
  }
  {   // D: a small figure far right, walking left along the quay
    const m = W[3].m, x = 10.5 - ta * 1.05; m.setFeet(x, 0, 2.7); m.setPose(walkPose((10.5 - x) / 1.3 * 6.283, -1, ta, 21)); faceCam(m);
  }

  // ---- snow (the gust lifts and swirls it in a02)
  const gs = v === 'ruzgar' ? (tb2 => { const a = Math.max(0, tb2 - .2); return a * a / (1 + a); })(tb) : 0;
  const gfun = gs > 0 ? (x, y, z, t, o, i) => { const f = Math.exp(-((x - .5) ** 2) / 40) * Math.exp(-((z - 2) ** 2) / 60); o[1] += gs * 3.2 * f * (.6 + .4 * Math.sin(i)); o[0] += gs * f * (1.6 * Math.sin(y * .6 + i) + .8); o[2] += gs * f * 1.2 * Math.cos(y * .5 + i * .7); } : null;
  S.snowA.update(T - 80, gfun); S.snowB.update(T - 80, gfun);

  // ---- the contracts
  for (const p of S.papers) {
    const a = v === 'ruzgar' ? tb - p.te : -1;
    if (a <= 0) { p.grp.visible = false; continue; }
    p.grp.visible = true;
    const e = (1 - Math.exp(-p.k * a)) / p.k, al = Math.max(0, a - p.lag), fon = Math.min(1, a / .5);
    const x = p.o[0] + p.v[0] * e + p.wx * al * al * .5 + p.fa * Math.sin(p.ff * a + p.fp) * fon;
    const y = p.o[1] + p.v[1] * e + p.L * Math.pow(al, 1.55) + p.fa * .5 * Math.cos(p.ff * 1.3 * a + p.fp) * fon;
    const zf = p.o[2] + p.v[2] * e - p.back * Math.max(0, a - p.a0) ** 2 + p.fa * .6 * Math.cos(p.ff * a + p.fp) * fon;
    const roof = S.roofAt(x), s = clamp01((y - (roof - .9)) / 1.8), floor = lerp(-3, .35, clamp01(a / .45));
    const z = lerp(Math.max(zf, floor), zf, s * s * (3 - 2 * s));
    p.grp.position.set(x, y, z);
    S.tmpQ.setFromAxisAngle(p.ax, p.spin * a * (1 - .25 * clamp01(a / 3)));
    p.grp.quaternion.copy(p.q0).multiply(S.tmpQ);
    const pop = p.src === 'win' ? Math.min(1, .3 + a / .14) : 1;
    p.grp.scale.setScalar(p.sc * pop);
    // light: warm from the room near the door, cool dusk outside, warmer again high up in the sunset light
    const kw = clamp01(1 - (a - .1) / .5), kh = smoother(ramp(y, 7, 16));
    const r = lerp(lerp(.8, 1.0, kh), 1.05, kw), gg = lerp(lerp(.78, .82, kh), .9, kw), b = lerp(lerp(.92, .8, kh), .68, kw);
    for (const mt of p.grp.userData.mats) mt.color.setRGB(r, gg, b);
  }

  // ---- focus + look
  const focus = cam.position.distanceTo(new THREE.Vector3(...focusP));
  const fade = v === 'ruzgar' ? smoother(ramp(tl, 3.32, 3.6)) : 0;
  return { bg: '#120e20', focus, coc: v === 'ruzgar' ? 7 : 8, range: v === 'ruzgar' ? 9 : 7, nearK: 1.5, bloom: .55, bloomAt: .98,
    vignette: .5, vigSize: 1.0, grain: .02, sat: 1.12, contrast: 1.06, near: .1, far: 900, fade };
}

// ---------------------------------------------------------------- overlay: the tags
export function overlay(g, tl, ctx, info) {
  if (info?.v !== 'ruzgar') {
    const k = smoother(ramp(tl, .18, .5)), sw = Math.sin(tl * 2.4) * .045 * (1 - .5 * k) + (1 - k) * .25;
    const text = 'HAARLEM · KIŞ 1636';
    g.save(); g.font = `700 50px ${FONTS.ink}`; const tw = g.measureText(text).width; g.restore();
    const W = tw + 120, H = 104, ax = 150, ay = 0;
    g.save(); g.globalAlpha = Math.min(1, k * 1.4);
    hangTag(g, text, ax + W / 2 - 40, 150 - (1 - k) * 40, { w: W, h: H, rot: -.04 + sw, ax, ay, size: 50 });
    g.restore();
  } else {
    const t0 = 2.08, k = smoother(ramp(tl, t0, t0 + .32)); if (k <= 0) return;
    const a = tl - t0, sw = Math.sin(a * 3.1) * .07 * Math.exp(-a * .6) + (1 - k) * .3;
    const text = 'windhandel', sub = 'rüzgâr ticareti';
    const W = 400, H = 136, ax = 1920 - 360, ay = 0;
    g.save(); g.globalAlpha = Math.min(1, k * 1.4);
    hangTag(g, text, ax + W / 2 - 46, 190 - (1 - k) * 50, { w: W, h: H, rot: .05 + sw, ax, ay, sub: sub.toLocaleUpperCase('tr'), size: 56 });
    g.restore();
  }
}

// ---------------------------------------------------------------- sound
export const CUES = s => s.v === 'ruzgar'
  ? [{ t: .1, k: 'ruzgar', dur: 2.4 }, { t: .28, k: 'kapi' }, { t: .33, k: 'adim' }, { t: .4, k: 'adim' }, { t: .47, k: 'adim' },
     { t: .3, k: 'kalabalik', dur: 1.8, g: 1.3 }, { t: .42, k: 'kagit' }, { t: .66, k: 'kagit' }, { t: .92, k: 'kagit' }, { t: 1.2, k: 'kagit' },
     { t: 1.5, k: 'kagit' }, { t: 1.82, k: 'kagit' }, { t: 2.1, k: 'tik' }, { t: 2.3, k: 'kagit' }]
  : [{ t: .45, k: 'adim' }, { t: .9, k: 'adim' }, { t: 1.12, k: 'kapi' }, { t: 1.25, k: 'kalabalik', dur: 1.5, g: .8 }, { t: 1.35, k: 'adim' },
     { t: 1.8, k: 'adim' }, { t: .3, k: 'tik' }];
