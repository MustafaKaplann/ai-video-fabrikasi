// s15_kanal_evleri (37.20-39.55) : REAL 3D. A row of low-poly toon canal houses at night (stepped, bell, neck, spout and
// cornice gables; dark brick reds, browns, a green-grey), warm emissive windows, lanterns, the canal with a rippling
// mirrored reflection. The camera slides low along the row; on "Gerçekte ne olduğunu göreceğiz." (37.64-39.36) one house's
// facade swings open like a dollhouse (hinged on its left edge, ~38.2-39.0): the house is empty, just one glowing tulip bulb
// on the floorboards.
import * as THREE from 'three';
import { card, paintTex, lerp, clamp01, smoother, ramp, rng } from '/engine/src/layer.js';
import { glowTex, bulbPaint, setCam } from '/engine/src/kit.js';
import { buildRow, buildQuay, WL, QE } from './_kanal_3d.js';

// the opening is tied to the voice, so its times are counted from T_REF = 37.50 (absolute) whatever the shot start is
const T_REF = 37.50, T_OPEN0 = .66, T_OPEN1 = 1.52;            // the facade swings 38.16 -> 39.02
export const CUES = s => [{ t: +(T_REF + T_OPEN0 - .02 - s.t0).toFixed(3), k: 'kapi' }, { t: +(T_REF + T_OPEN0 + .45 - s.t0).toFixed(3), k: 'parilti' }];

const L1 = (a) => (f, i) => a[f + ',' + i] || 0;
const SPECS = [
  { W: 5.2, He: 8.4, Ht: 12.0, gable: 'step', steps: 4, brick: '#5e2a22', floors: [[.6, 3.2, 2], [3.2, 5.8, 2], [5.8, 8.2, 2]], lit: L1({ '1,0': 1, '2,1': .8 }), door: { x: 1.3, w: 1.1, h: 2.1 } },
  { W: 4.6, He: 9.2, Ht: 13.0, gable: 'bell', brick: '#4e3426', floors: [[.6, 3.4, 2], [3.4, 6.3, 2], [6.3, 9.0, 2]], lit: L1({ '0,1': .9 }), door: { x: 1.2, w: 1.05, h: 2.1 }, shutter: '#3a2a20' },
  { W: 6.0, He: 10.0, Ht: 10.6, gable: 'flat', brick: '#3c4a44', trim: '#cfc6ae', floors: [[.6, 3.6, 3], [3.6, 6.8, 3], [6.8, 9.8, 3]], lit: L1({ '1,1': 1, '1,2': .9, '2,0': .7 }), door: { x: 1.4, w: 1.1, h: 2.2 }, shutter: '#5a2a22', shutter2: '#2a3a30' },
  { W: 5.0, He: 9.0, Ht: 12.8, gable: 'neck', brick: '#6a2a20', floors: [[.6, 3.5, 2], [3.5, 6.3, 2], [6.3, 8.8, 2]], lit: L1({ '0,1': 1, '2,0': .8 }), door: { x: 1.25, w: 1.1, h: 2.1 } },
  { W: 4.8, He: 8.0, Ht: 11.6, gable: 'step', steps: 3, topW: 1.3, brick: '#5a3a28', floors: [[.6, 3.3, 2], [3.3, 5.8, 2], [5.8, 7.8, 2]], lit: L1({ '1,1': .85 }), door: { x: 1.2, w: 1.05, h: 2.0 } },
  // HERO (index 5): only the ground floor glows (the bulb), the rest is dark
  { W: 5.6, He: 9.6, Ht: 13.4, gable: 'step', steps: 4, topW: 1.2, brick: '#7a3426', floors: [[.6, 3.9, 2, [0]], [3.9, 6.9, 3], [6.9, 9.4, 3]], lit: L1({ '0,1': 1 }), door: { x: 1.5, w: 1.2, h: 2.3 }, hoist: [2.8, 12.4], gableWins: [[2.8, 10.2, .8, 1.05, 0]], doorCol: '#3a1a16' },
  { W: 5.4, He: 9.4, Ht: 13.2, gable: 'bell', brick: '#34323a', trim: '#c8bea4', floors: [[.6, 3.5, 2], [3.5, 6.5, 2], [6.5, 9.2, 2]], lit: L1({ '0,0': .9, '1,1': 1 }), door: { x: 4.0, w: 1.1, h: 2.2 } },
  { W: 4.6, He: 8.8, Ht: 12.6, gable: 'spout', brick: '#5e2a22', floors: [[.6, 3.4, 2], [3.4, 6.2, 2], [6.2, 8.6, 2]], lit: L1({ '2,1': .8 }), door: { x: 1.2, w: 1.05, h: 2.1 } },
  { W: 6.0, He: 7.6, Ht: 10.8, gable: 'step', steps: 3, topW: 1.6, brick: '#4e3426', floors: [[.6, 3.6, 3], [3.6, 7.4, 3]], lit: L1({ '0,2': 1, '1,0': .7 }), door: { x: 1.5, w: 1.15, h: 2.2 } },
  { W: 5.0, He: 9.6, Ht: 13.4, gable: 'neck', brick: '#3c4a44', trim: '#cfc6ae', floors: [[.6, 3.6, 2], [3.6, 6.6, 2], [6.6, 9.4, 2]], lit: L1({ '1,0': .9 }), door: { x: 1.25, w: 1.1, h: 2.2 } },
  { W: 5.2, He: 10.2, Ht: 10.8, gable: 'flat', brick: '#6a4a30', floors: [[.6, 3.6, 2], [3.6, 6.8, 2], [6.8, 10, 2]], lit: L1({ '0,0': 1, '2,1': .8 }), door: { x: 3.9, w: 1.1, h: 2.2 } },
  { W: 4.8, He: 8.6, Ht: 12.4, gable: 'step', steps: 4, brick: '#5e2a22', floors: [[.6, 3.3, 2], [3.3, 5.9, 2], [5.9, 8.4, 2]], lit: L1({ '1,1': .9 }), door: { x: 1.2, w: 1.05, h: 2.1 } },
];
const HERO = 5;
let S = null;

function cobblePaint(g, w, h) {
  g.fillStyle = '#5a544e'; g.fillRect(0, 0, w, h);
  const R = rng(12); for (let i = 0; i < 700; i++) { const x = R() * w, y = R() * h, r = w / 40 * (.6 + R() * .4); g.fillStyle = `rgba(${R() < .5 ? '120,112,104' : '40,36,34'},${.5 + R() * .4})`; g.beginPath(); g.ellipse(x, y, r, r * .8, R() * 3, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,18,16,.6)'; g.lineWidth = w / 200; g.stroke(); }
}
function ripplePaint(g, w, h) {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  const R = rng(31); g.lineCap = 'round';
  for (let i = 0; i < 520; i++) { const y = R() * h, x = R() * w, L = w * (.02 + R() * .06); g.strokeStyle = `rgba(${R() < .4 ? '200,215,255' : '70,85,120'},${.35 + R() * .4})`; g.lineWidth = h / 260 * (1 + R()); g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y); g.stroke(); }
}
function skyPaint(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05070f'); gr.addColorStop(.5, '#121c38'); gr.addColorStop(1, '#2a3860'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const R = rng(9); for (let i = 0; i < 380; i++) { g.fillStyle = `rgba(230,235,255,${.2 + R() * .55})`; g.beginPath(); g.arc(R() * w, R() * h * .75, (R() < .1 ? 1.8 : 1) * w / 2600, 0, 7); g.fill(); }
  const mx = w * .3, my = h * .3, mr = w * .012;
  const mg = g.createRadialGradient(mx, my, 0, mx, my, mr * 10); mg.addColorStop(0, 'rgba(200,215,255,.35)'); mg.addColorStop(1, 'rgba(200,215,255,0)'); g.fillStyle = mg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e8ebf4'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
}
function skylinePaint(g, w, h) {
  const R = rng(4); g.fillStyle = '#161f3a';
  let x = 0; while (x < w) { const bw = w * (.02 + R() * .025), bh = h * (.3 + R() * .45); g.beginPath(); g.moveTo(x, h); g.lineTo(x, h - bh); g.lineTo(x + bw / 2, h - bh - bw * .6); g.lineTo(x + bw, h - bh); g.lineTo(x + bw, h); g.fill(); x += bw; }
  const mx = w * .78, my = h * .2; g.beginPath(); g.moveTo(mx - w * .01, h); g.lineTo(mx - w * .006, my); g.lineTo(mx + w * .006, my); g.lineTo(mx + w * .01, h); g.fill();
  g.strokeStyle = '#161f3a'; g.lineWidth = w * .003; for (let i = 0; i < 4; i++) { const a = .3 + i * Math.PI / 2; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a) * w * .035, my + Math.sin(a) * w * .035); g.stroke(); }
}

export async function setup(ctx, G) {
  S = {};
  // place the row so that the hero's centre is at x = 0
  let x = 0; const xs = SPECS.map(s => { const c = x + s.W / 2; x += s.W; return c; });
  const off = xs[HERO]; const ROW = SPECS.map((s, i) => ({ s, x: xs[i] - off, z: (i * 37 % 5 - 2) * .06 * (i === HERO ? 0 : 1) }));
  S.heroX = 0; S.heroW = SPECS[HERO].W;
  // lights (inside G: they switch off with the shot)
  G.add(new THREE.AmbientLight('#2c3660', 1.4));
  G.add(new THREE.HemisphereLight('#5a6c9c', '#20160e', .9));
  const moon = new THREE.DirectionalLight('#9aaad8', 1.5); moon.position.set(-12, 16, 14); G.add(moon); G.add(moon.target);
  S.lamps = [];
  for (const lx of [-9.6, 7.4, 18.2]) { const l = new THREE.PointLight('#ffb060', 14, 0, 2); l.position.set(lx, 3.3, 1.7); G.add(l); S.lamps.push(l); }
  S.room = new THREE.PointLight('#ffa848', 0, 0, 2); S.room.position.set(0, 1.5, -2.2); G.add(S.room);
  S.room2 = new THREE.PointLight('#ff9a3c', 0, 0, 2); S.room2.position.set(0, 1.2, 1.2); G.add(S.room2);   // spill onto the quay
  // sky + distant roofs (painted cards)
  card(G, 280, 120, skyPaint, { px: 8, pos: [10, 30, -90], order: -2 });
  card(G, 160, 14, skylinePaint, { px: 14, pos: [6, 4, -42], order: -1 });
  // the row + quay, and the mirrored copy for the water
  const R1 = new THREE.Group(); G.add(R1);
  S.A = buildRow(R1, ROW, HERO);
  const cob = paintTex(256, 256, cobblePaint); cob.tex.wrapS = cob.tex.wrapT = THREE.RepeatWrapping; cob.tex.repeat.set(36, 5);
  S.QA = buildQuay(R1, S.A.M, [-9.6, 7.4, 18.2], cob.tex);
  const R2 = new THREE.Group(); R2.scale.y = -1; R2.position.y = 2 * WL; G.add(R2);
  S.B = buildRow(R2, ROW, HERO, { mirror: true });
  S.QB = buildQuay(R2, S.B.M, [-9.6, 7.4, 18.2], cob.tex);
  // lantern glows (additive) + their reflections
  S.glows = [];
  for (const lx of [-9.6, 7.4, 18.2]) {
    const gl = card(G, 2.2, 2.2, (g, w, h) => glowTex(g, w, h, '255,180,90', .14), { px: 50, add: true, pos: [lx, 3.33, 1.35], order: 6 }); gl.material.color.setScalar(1.2); S.glows.push(gl);
    const gm = card(G, 2.2, 3.2, (g, w, h) => glowTex(g, w, h, '255,170,80', .1), { px: 40, add: true, pos: [lx, 2 * WL - 3.33, 1.35], order: 6 }); gm.material.opacity = .55; S.glows.push(gm);
  }
  // water: a dark, half-transparent plane with drifting ripple streaks over the mirrored row
  const rp = paintTex(512, 512, ripplePaint); rp.tex.wrapS = rp.tex.wrapT = THREE.RepeatWrapping; rp.tex.repeat.set(10, 14);
  S.water = new THREE.Mesh(new THREE.PlaneGeometry(140, 70), new THREE.MeshBasicMaterial({ color: '#0b1226', map: rp.tex, transparent: true, opacity: .4, depthWrite: false }));
  S.water.rotation.x = -Math.PI / 2; S.water.position.set(0, WL + .005, QE + 35); S.water.renderOrder = 5; G.add(S.water);
  // the bulb on the floorboards of the hero's ground floor + its glow
  const fx = S.heroX, fz = -3.1;
  S.bulb = card(G, 2.0, 2.0, (g, w, h) => bulbPaint(g, w, h, { glow: 1 }), { px: 300, pos: [fx, .6 + .85, fz], order: 7 }); S.bulb.material.color.setScalar(.98);
  S.bulbGlow = card(G, 3.6, 3.6, (g, w, h) => glowTex(g, w, h, '255,182,72', .12), { px: 50, add: true, pos: [fx, 1.35, fz + .05], order: 8 }); S.bulbGlow.material.color.setScalar(1.25);
  S.floorGlow = card(G, 5.0, 5.0, (g, w, h) => glowTex(g, w, h, '255,160,60', .08), { px: 40, add: true, rot: [-Math.PI / 2, 0, 0], pos: [fx, .62, fz + .3], order: 7 });
}

export function frame(tl0, ctx, G, info) {
  const cam = ctx.cam;
  const T = info && info.t != null ? info.t : T_REF + tl0;                 // absolute time
  const tl = T - T_REF;                                                    // the opening's clock (negative before 37.50)
  const tc = T - (info?.t0 ?? T_REF);                                      // the camera's clock: from the shot start
  // camera: a low slide to the right along the row (fast in, easing), a slow push toward the hero, then into its room
  // A (0-.7): just above the water, sliding right along the row (gables, lit windows, their reflections)
  // B (.6-2.05): as the front swings open the camera rises a little and pushes in, to look into the room
  const u = clamp01(tc / ((info?.dur) || 2.05));
  const kx = 1 - Math.pow(1 - u, 1.6);
  const kin = smoother(ramp(tl, .45, 2.45)) / smoother(ramp(2.05, .45, 2.45));
  const pos = [lerp(-7.2, 1.8, kx), lerp(-.55, 1.85, kin), lerp(21.5, 20.5, u) - 6.0 * kin];
  const look = [lerp(-3.4, .2, kx), lerp(3.6, 1.5, kin), lerp(0, -2.7, kin)];
  setCam(cam, { pos, look, fov: lerp(47, 33, kin) });
  // the facade swings open on its hinge (a small creak first)
  const ko = smoother(ramp(tl, T_OPEN0, T_OPEN1));
  const creak = .025 * Math.sin(clamp01((tl - T_OPEN0 + .12) / .12) * Math.PI) * (tl < T_OPEN0 ? 1 : 0);
  const ang = -(1.86 * ko + creak);
  S.A.pivot.rotation.y = ang; S.B.pivot.rotation.y = ang;
  // light inside: the bulb shows itself as the front opens
  const kl = smoother(ramp(tl, T_OPEN0 + .1, T_OPEN1 + .1));
  S.room.intensity = 2.5 + 8 * kl; S.room2.intensity = 4 * kl;
  S.bulbGlow.material.opacity = .12 + .32 * kl; S.floorGlow.material.opacity = .12 + .3 * kl;
  // the bulb card faces the camera (around y)
  S.bulb.rotation.y = Math.atan2(cam.position.x - S.bulb.position.x, cam.position.z - S.bulb.position.z);
  S.bulbGlow.quaternion.copy(cam.quaternion);
  // ripples
  S.B.M.U.uTime.value = T;
  S.water.material.map.offset.set(tl * .01, -tl * .05);
  const fl = 1 + .05 * Math.sin(tl * 17) + .03 * Math.sin(tl * 29 + 1);
  for (const l of S.lamps) l.intensity = 14 * fl;
  // focus: the hero facade, then into the room
  const fp = new THREE.Vector3(lerp(-3.5, 0, kin), lerp(4, 1.3, kin), lerp(0, -2.9, kin));
  const focus = cam.position.distanceTo(fp);
  return { bg: '#05070f', focus, coc: 8, range: 6, nearK: 2, bloom: .8, bloomAt: .92, vignette: .55, vigSize: .95, grain: .022, sat: 1.05, contrast: 1.06, near: .1, far: 300 };
}
