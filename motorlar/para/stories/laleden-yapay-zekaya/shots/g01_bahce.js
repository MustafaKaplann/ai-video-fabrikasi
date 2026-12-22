// g01_bahce : the walled university garden in Leiden, 1594. One 3D toon set (shots/_bahce_set.js), four variants:
//   genis  g01 53.60-56.10  DAY   establishing: the camera cranes down and pushes over the front wall into the garden;
//                                 tulip beds in rows, the gabled university building, a gardener far away, birds;
//                                 kraft hang tag "LEIDEN · 1594" (D01 "Bin beş yüz doksan dört, Leiden.")
//   acilis g03 58.40-60.25  DAY   low glide along one red bed while the buds open in time-lapse ("...ilk laleleri açtırıyor.")
//   solma  o03 71.00-72.75  DAY -> MID  high corner view, a slow creep; fast time-lapse: petals drop, stems bend and sink,
//                                 leaves yellow, crowns turn and thin, the sun goes grey ("Ama lale yılda birkaç hafta açıyor.")
//   kis    o04 72.75-74.75  MID   overcast winter: bare dark beds with handwritten name stakes, snow on walls / paths /
//                                 edges, bare trees, flakes; a slow slide along the stakes ("Kışın bahçede yalnızca toprak var.")
import * as THREE from 'three';
import { card, lerp, clamp01, smoother, ramp } from '/engine/src/layer.js';
import { setCam, camLerp, hangTag, FONTS } from '/engine/src/kit.js';
import { kuklaCard, blink, OUT } from '/engine/src/kukla.js';
import { buildGarden, buildPlants, setTulip, setHerb, buildStakes, birdPaint, SH, hash, SOIL } from './_bahce_set.js';

export const CUES = [{ t: .22, k: 'kagit', v: 'genis' }, { t: .05, k: 'saat', v: 'solma' }, { t: .1, k: 'ruzgar', v: 'kis' }];

const HERO_BED = 18;            // front-right quarter, first column, bed z -.15 .. 4.35 (x 2.025): the acilis bed
let S = null, T = null;

// the gardener: rust jerkin, pale apron, wide brown hat (v5 puppet: egg body, line arms, stick fingers)
const GARDENER = { skin: '#f6e6d4', hair: { style: 'short', col: '#6a4a2a' }, hat: { style: 'wide', col: '#7a5a36', plume: null }, collar: 'flat',
  coat: '#a8562e', trim: '#d8b878', pants: '#4a3a2a', shoes: '#1d1611', apron: '#e6dcc0', brows: 'flat', cheeks: .12 };
// spade held in front: the shaft runs from above the left hand through the right hand down to the blade on the ground
function spade(g, x, y) {
  const top = [x - .55, y - 1.0], bot = [x + .3, y + 1.25], ang = Math.atan2(bot[1] - top[1], bot[0] - top[0]);
  g.save(); g.lineCap = 'round';
  g.strokeStyle = OUT; g.lineWidth = .2; g.beginPath(); g.moveTo(...top); g.lineTo(...bot); g.stroke();
  g.strokeStyle = '#a87a48'; g.lineWidth = .11; g.beginPath(); g.moveTo(...top); g.lineTo(...bot); g.stroke();
  g.translate(...bot); g.rotate(ang - Math.PI / 2);
  g.beginPath(); g.moveTo(-.2, 0); g.lineTo(.2, 0); g.lineTo(.2, .42); g.quadraticCurveTo(0, .58, -.2, .42); g.closePath();
  g.fillStyle = '#9aa3a8'; g.fill(); g.strokeStyle = OUT; g.lineWidth = .07; g.stroke();
  g.restore();
}
spade.key = 'spade';

export async function setup(ctx, G) {
  S = buildGarden(G);
  T = buildPlants(S, { hero: HERO_BED });
  S.stakes = buildStakes(S, S.beds.filter(b => b.row === 2 || b.row === 3));
  S.gardener = kuklaCard(G, GARDENER, { h: 1.72, pos: [-3.25, 0, -1.15], px: 240, order: 12 });
  // birds: small flapping cards high over the far wall
  S.birds = [[-14, 15.5, -42, 0], [-11, 14.2, -40, 1.7], [-16.5, 13.6, -44, 3.1]].map(([x, y, z, ph]) => {
    const b = card(G, 1.5, .75, (g, w, h, p) => birdPaint(g, w, h, p ?? 0), { px: 60, pos: [x, y, z], order: 8, noDepth: true });
    b.userData.base = [x, y, z, ph]; return b;
  });
  // snowflakes: soft round points around the winter camera
  const N = 900, pos = new Float32Array(N * 3), R = [];
  for (let i = 0; i < N; i++) R.push([hash(i * 1.7), hash(i * 3.3 + 1), hash(i * 5.9 + 2), hash(i * 7.1 + 3)]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.NoColorSpace;
  S.flakes = new THREE.Points(geo, new THREE.PointsMaterial({ map: tex, size: .06, transparent: true, depthWrite: false, color: '#f6f8fc', sizeAttenuation: true }));
  S.flakes.userData.R = R; S.flakes.frustumCulled = false; S.flakes.renderOrder = 30; G.add(S.flakes);
}

// ---------------------------------------------------------------- helpers
const glide = (u, a = .3) => lerp(smoother(clamp01(u)), clamp01(u), a);          // smootherstep that never fully stops
const mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const C = (h) => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const DAY = { sun: C('#fff0da'), sunI: 2.55, sky: C('#d4e4fa'), gnd: C('#bca47c'), hemiI: 1.5, fillI: 0, grass: C('#93b964'), gravel: [1, 1, 1], soil: [1, 1, 1], hedge: [1, 1, 1], brick: [1, 1, 1] };
const AUT = { sun: C('#e8e2d8'), sunI: .55, sky: C('#c6cdd6'), gnd: C('#a09684'), hemiI: 1.75, fillI: .85, grass: C('#9da677'), gravel: [.97, .98, 1.0], soil: [.84, .82, .82], hedge: [.9, .92, .9], brick: [.95, .95, .97] };
const WIN = { sun: C('#dfe6f0'), sunI: 0, sky: C('#c9d2de'), gnd: C('#9aa0aa'), hemiI: 2.25, fillI: 1.15, grass: C('#e3e8ee'), gravel: [1.1, 1.18, 1.32], soil: [.7, .68, .7], hedge: [.78, .84, .86], brick: [.84, .87, .95] };
function setLight(a, b, k) {
  const L = (f) => Array.isArray(a[f]) ? mixc(a[f], b[f], k) : lerp(a[f], b[f], k);
  S.sun.color.setRGB(...L('sun')); S.sun.intensity = L('sunI');
  S.hemi.color.setRGB(...L('sky')); S.hemi.groundColor.setRGB(...L('gnd')); S.hemi.intensity = L('hemiI');
  S.fill.intensity = L('fillI');
  S.M.grass.color.setRGB(...L('grass')); S.M.gravel.color.setRGB(...L('gravel')); S.M.soil.color.setRGB(...L('soil')); S.M.hedge.color.setRGB(...L('hedge')); S.M.brick.color.setRGB(...L('brick'));
  SH.uShadowK.value = clamp01(S.sun.intensity / 2.55) * .78;
}
function setWorld({ winter = 0, grey = 0, crown = 1, crownTint = 0, plants = true, gardener = false, birds = false }) {
  S.skyGrey.material.opacity = grey; S.landWin.material.opacity = winter;
  for (const m of S.mills) { m.bw.material.opacity = winter; m.sw.material.opacity = winter; }
  S.snow.visible = winter > .5; S.stakes.visible = winter > .5; S.flakes.visible = winter > .5;
  T.setVisible(plants);
  S.gardener.visible = gardener;
  for (const b of S.birds) b.visible = birds;
  for (const tr of S.trees) {
    tr.crown.visible = crown > .02; tr.crown.scale.setScalar(Math.max(.02, crown));
    tr.mat.color.setRGB(lerp(1, 2.1, crownTint), lerp(1, 1.32, crownTint), lerp(1, .5, crownTint));
  }
  SH.uSph.value.forEach((s, i) => { if (S.trees[i]) s.w = 2.3 * S.trees[i].s * (crown > .02 ? crown : 0); });
}
// tulip pose helpers
function bendOf(P, sway) {
  const bx = P.lean * Math.cos(P.leanDir) + sway, bz = P.lean * Math.sin(P.leanDir);
  return { bend: Math.hypot(bx, bz), bendDir: Math.atan2(bz, bx) + Math.PI / 2 };
}
function poseBloom(t, speed = 1) {
  for (let j = 0; j < T.n; j++) {
    const P = T.list[j], sw = .035 * Math.sin(t * 1.7 * speed + P.ph + P.x * .25) + .012 * Math.sin(t * 4.1 * speed + P.ph * 2);
    setTulip(T, j, { ...bendOf(P, sw), open: P.open });
  }
  for (let i = 0; i < T.herbs.length; i++) setHerb(T, i, 1, 0);
  T.commit();
}
function poseOpen(tl) {
  for (let j = 0; j < T.n; j++) {
    const P = T.list[j];
    const s0 = .02 + .5 * P.r + .28 * clamp01((4.35 - P.z) / 4.5) + (P.bed === HERO_BED ? 0 : .15);
    const k = smoother((tl - s0) / .78), kc = smoother((tl - s0 + .2) / .55);
    const sw = .04 * Math.sin(tl * 3.4 + P.ph + P.x * .25) + .015 * Math.sin(tl * 7.3 + P.ph * 2);
    setTulip(T, j, { ...bendOf(P, sw * (.5 + .5 * k)), grow: .8 + .2 * smoother((tl - s0 + .3) / 1.0), open: lerp(-.2, P.open + .06, k), cup: .82 + .18 * k, slim: lerp(.72, 1, k), green: .18 * (1 - kc) });
  }
  for (let i = 0; i < T.herbs.length; i++) setHerb(T, i, .85 + .15 * clamp01(tl / 1.5), 0);
  T.commit();
}
function poseWilt(tl) {
  for (let j = 0; j < T.n; j++) {
    const P = T.list[j];
    const s0 = .1 + .5 * P.r;                                        // this tulip starts to drop its petals
    const b0 = .55 + .42 * P.r2;                                     // its stem starts to bend
    const kb = smoother((tl - b0) / .38), kg = smoother((tl - b0 - .22) / .38);
    const drop = (k) => { const a = s0 + .09 * hash(j * 6 + k); const d = (tl - a) / .28; return d <= 0 ? 0 : d <= 1 ? d : 1 + (tl - a - .28) / .42; };
    const sw = .03 * Math.sin(tl * 4 + P.ph);
    const bb = bendOf(P, sw);
    const yel = smoother((tl - .42 - .4 * P.r2) / .45);
    setTulip(T, j, { bend: bb.bend + 1.35 * kb, bendDir: P.leanDir, grow: 1 - kg, open: lerp(P.open + .5, P.open + .95, smoother((tl - s0 + .25) / .3)), drop, cup: 1,
      yellow: yel, leafDroop: smoother((tl - .6 - .4 * P.r) / .35), leafK: 1 - smoother((tl - 1.0 - .38 * P.r) / .3), gone: tl > 1.72 });
  }
  for (let i = 0; i < T.herbs.length; i++) { const H = T.herbs[i]; setHerb(T, i, 1 - smoother((tl - .6 - .5 * H.r) / .45), smoother((tl - .4 - .3 * H.r) / .4)); }
  T.commit();
}
function faceCam(m, cam) { m.rotation.set(0, Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z), 0); }
function birds(tl, cam, t0) {
  S.birds.forEach((b, i) => {
    const [x, y, z, ph] = b.userData.base, t = tl + t0;
    b.position.set(x + t * 2.6, y + Math.sin(t * 1.3 + ph) * .3, z);
    b.quaternion.copy(cam.quaternion);
    b.userData.paint.redraw(t * 11 + ph);
  });
}

// ---------------------------------------------------------------- per-variant frames
const LOOK_DAY = { bg: '#cfe3f2', bloom: .3, bloomAt: 1.15, sat: 1.24, contrast: 1.0, vignette: .32, vigSize: 1.15, grain: .012, near: .1, far: 420 };

function genis(tl, ctx, info) {
  const u = tl / (info?.dur || 2.5), k = glide(u, .32);
  const A = { pos: [-2.4, 5.8, 19.5], look: [0.0, 2.4, -9], fov: 41 }, B = { pos: [0.2, 3.35, 8.8], look: [0.4, 2.65, -9], fov: 38.5 };
  const c = camLerp(A, B, k); setCam(ctx.cam, c);
  setWorld({ gardener: true, birds: true }); setLight(DAY, DAY, 0);
  poseBloom(tl + 3);
  // the gardener digs (far away): lean and hands follow a slow spade rhythm
  const ph = tl * 4.2, dig = Math.sin(ph);
  S.gardener.setPose({ lean: .14 + .07 * dig, bob: .05 * Math.max(0, dig), handR: [.72, -1.55 + .12 * dig], handL: [.2, -2.45 + .12 * dig], holdR: spade, look: [.3, .6], blink: blink(tl, 4), smile: .3 });
  faceCam(S.gardener, ctx.cam);
  birds(tl, ctx.cam, 0);
  const focus = ctx.cam.position.distanceTo(new THREE.Vector3(-2, .8, -2));
  return { ...LOOK_DAY, focus, coc: 5, range: 14, nearK: 1.4 };
}
function acilis(tl, ctx, info) {
  const u = tl / (info?.dur || 1.85), k = glide(u, .35);
  const A = { pos: [0.78, .6, 4.75], look: [2.7, .55, 1.6], fov: 35 }, B = { pos: [0.84, .58, 3.05], look: [2.8, .58, -.2], fov: 33.5 };
  const c = camLerp(A, B, k); setCam(ctx.cam, c);
  setWorld({ birds: true }); setLight(DAY, DAY, 0);
  poseOpen(tl);
  birds(tl + 4, ctx.cam, 6);
  const fp = new THREE.Vector3(2.0, .64, lerp(3.0, 1.3, k));
  return { ...LOOK_DAY, focus: ctx.cam.position.distanceTo(fp), coc: 13, range: 1.1, nearK: 1.3 };
}
function solma(tl, ctx, info) {
  // a slow creep (Paper's "still"): about 1 %/s push and a small drift
  const A = { pos: [-8.6, 5.7, 12.4], look: [1.6, .7, -5.2], fov: 40 };
  const c = { pos: A.pos.map((v, i) => v + [.12, -.05, -.1][i] * tl), look: A.look.map((v, i) => v + [.12, -.05, -.1][i] * tl), fov: 40 * Math.pow(.99, tl) };
  setCam(ctx.cam, c);
  const kl = smoother(ramp(tl, .25, 1.6));
  setWorld({ grey: kl * .9, crown: 1 - smoother(ramp(tl, .95, 1.6)) * .98, crownTint: smoother(ramp(tl, .35, 1.1)), birds: tl < .8 });
  setLight(DAY, AUT, kl);
  poseWilt(tl);
  if (tl < .8) birds(tl, ctx.cam, 2);
  const focus = ctx.cam.position.distanceTo(new THREE.Vector3(0, .6, -1));
  return { ...LOOK_DAY, sat: lerp(1.24, 1.06, kl), contrast: lerp(1.05, 1.03, kl), tint: [lerp(1, .97, kl), 1, lerp(1, 1.05, kl)], focus, coc: 4, range: 12, nearK: 1.4 };
}
function kis(tl, ctx, info) {
  const u = tl / (info?.dur || 2.0), k = glide(u, .4);
  const A = { pos: [-6.85, 1.16, -.4], look: [-7.55, 1.5, -6.0], fov: 41 }, B = { pos: [-6.25, 1.14, -.45], look: [-6.95, 1.5, -6.0], fov: 40.2 };
  const c = camLerp(A, B, k); setCam(ctx.cam, c);
  setWorld({ winter: 1, grey: 1, crown: 0, plants: false });
  setLight(WIN, WIN, 0);
  // flakes fall and drift in a box around the camera
  const R = S.flakes.userData.R, p = S.flakes.geometry.attributes.position, t = tl + 2.0;
  for (let i = 0; i < R.length; i++) {
    const [a, b, cc, d] = R[i], sp = .32 + .3 * d, Hh = 4.2;
    const y = ((b * Hh - sp * t) % Hh + Hh) % Hh;
    p.setXYZ(i, -10.5 + a * 8 + .12 * Math.sin(t * (1 + d) + a * 20) + .25 * t, y, -6.2 + cc * 6.0 + .06 * Math.cos(t * 1.3 + b * 9));
  }
  p.needsUpdate = true;
  const focus = ctx.cam.position.distanceTo(new THREE.Vector3(-6.4, .6, -2.4));
  return { bg: '#b8c1cc', bloom: .25, bloomAt: 1.15, sat: 1.08, contrast: 1.04, tint: [.97, 1, 1.05], vignette: .34, vigSize: 1.1, grain: .012, near: .1, far: 420,
    focus, coc: 7, range: 2.6, nearK: 1.3 };
}

export function frame(tl, ctx, G, info) {
  const v = info?.v || 'genis';
  for (const m of S.mills) { const r = (info?.t ?? tl) * .45 + m.ph; m.sl.rotation.z = -r; m.sw.rotation.z = -r; }
  if (v === 'acilis') return acilis(tl, ctx, info);
  if (v === 'solma') return solma(tl, ctx, info);
  if (v === 'kis') return kis(tl, ctx, info);
  return genis(tl, ctx, info);
}

export function overlay(g, tl, ctx, info) {
  if ((info?.v || 'genis') !== 'genis') return;
  // kraft tag drops in on its string at ~.2 s, then swings a little and settles
  const k = smoother(clamp01((tl - .12) / .38));
  if (k <= 0) return;
  const t2 = Math.max(0, tl - .5), sway = .05 * Math.exp(-t2 * 2.2) * Math.sin(t2 * 6.5) + .012 * Math.sin(tl * 1.9);
  const y = lerp(-90, 190, k);
  g.save(); g.globalAlpha = Math.min(1, k * 2);
  hangTag(g, 'LEIDEN · 1594', 350, y, { w: 480, h: 132, rot: -.05 + sway, ax: 270, ay: -20, font: FONTS.ink, size: 52 });
  g.restore();
}
