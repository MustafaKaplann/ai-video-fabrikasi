// s13_harita (29.65-35.05) : the tulip's road. An old paper map lies on a candle-lit table; the route grows as a TULIP STEM
// (olive ink, leaves) from a little bulb at İSTANBUL to VİYANA and LEİDEN; at each city a bud opens and a kraft tag lands.
// VO: "Lale aslında buralı değildi." (30.06-31.70) / "İstanbul'dan (32.03) Viyana'ya (~32.7), oradan Leiden'e gitti (~33.4-34.31)".
// Two shots with a hard cut: 'a' 29.65-32.60 (whip in from the right: the camera is already sliding east onto Istanbul,
// rises, the stem starts) and 'b' 32.60-35.05 (lower, closer, turned 35 deg: the stem runs away from us to Leiden and the
// camera settles on the LEİDEN · 1593 tag). Everything that grows is driven by ABSOLUTE time, so it is continuous across the cut.
import * as THREE from 'three';
import { paintTex, card, lerp, clamp01, smoother, ramp, rng, mix } from '/engine/src/layer.js';
import { PAL, FONTS, glowTex, woodTex, hangTag, setCam } from '/engine/src/kit.js';
import { paintMap, uv, ASPECT, CITIES } from './_harita_cizim.js';

const MW = 12, MH = MW / ASPECT, TW = 6144, TH = Math.round(TW / ASPECT);
const Y_INK = .004;                                   // ink pieces float this much above the paper
const world = (lon, lat, y = 0) => { const [u, v] = uv(lon, lat); return new THREE.Vector3((u - .5) * MW, y, (v - .5) * MH); };

// timeline (s from T_BASE = 29.65, the start of 'a'; frame() derives it from info.t, so it does not care which variant is on)
const T_BASE = 29.65, T_CUT = 2.95;   // 'b' starts at 32.60
const T_IST_OPEN = .72, T_STEM0 = 1.38, T_MID = 2.38, T_VIE = 3.25, T_LEI = 4.25;
const BLOOM_DUR = .5, TAG_DELAY = .30, TAG_DELAY_VIE = .07;   // Vienna's tag drops as the tip arrives: 'b' moves on soon
const PLANT_IST = [28.3, 41.42];      // the bulb at Istanbul sits just NW of the city dot, on Thrace, so the Bosphorus stays visible
const CUE_T = [
  { t: T_IST_OPEN + TAG_DELAY + .2, k: 'tik' },
  { t: T_STEM0, k: 'kalem', dur: T_LEI - T_STEM0 },          // one pen stroke across the cut: the stem does not stop either
  { t: T_VIE - .05 + TAG_DELAY_VIE + .2, k: 'tik' },
  { t: T_LEI + TAG_DELAY + .2, k: 'tik' },
];
// per shot: the cues that start inside it, relative to its own start
export const CUES = s => { const a = s.t0 - T_BASE, b = s.t1 - T_BASE; return CUE_T.filter(c => c.t >= a - 1e-6 && c.t < b - 1e-6).map(c => ({ ...c, t: +(c.t - a).toFixed(3) })); };

let S = null;   // built state

// ------------------------------------------------------------------------------------------------ stem path
function buildPath() {
  const W = [PLANT_IST, [26.6, 41.95], [23.9, 42.75], [21.6, 43.85], [19.9, 45.5], [18.3, 47.2], CITIES.vie, [13.6, 49.15], [10.6, 50.0], [8.1, 50.85], [6.2, 51.6], CITIES.lei]
    .map(([lo, la]) => world(lo, la));
  const legEnd = 6;    // index of Vienna
  // Catmull-Rom (centripetal) through the waypoints, dense
  const crv = new THREE.CatmullRomCurve3(W, false, 'centripetal', .5);
  const dense = crv.getSpacedPoints(1400);
  // find the dense index nearest to Vienna to split the legs
  let iv = 0, best = 1e9; dense.forEach((p, i) => { const d = p.distanceTo(W[legEnd]); if (d < best) { best = d; iv = i; } });
  const cum = [0]; for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + dense[i].distanceTo(dense[i - 1]));
  const L1 = cum[iv], L2 = cum[cum.length - 1] - L1;
  // a gentle sway across the line (a stem, not a road): zero at the cities
  const out = dense.map((p, i) => {
    const s = cum[i], leg = s <= L1 ? 0 : 1, f = leg ? (s - L1) / L2 : s / L1;
    const a = i < dense.length - 1 ? dense[i + 1].clone().sub(p) : p.clone().sub(dense[i - 1]); a.y = 0; a.normalize();
    const n = new THREE.Vector3(-a.z, 0, a.x);
    const off = (leg ? .055 : .07) * Math.sin(Math.PI * 2 * (leg ? 1.5 : 2) * f) * Math.sin(Math.PI * f);
    return p.clone().addScaledVector(n, off);
  });
  // resample by length, step .008
  const c2 = [0]; for (let i = 1; i < out.length; i++) c2.push(c2[i - 1] + out[i].distanceTo(out[i - 1]));
  const tot = c2[c2.length - 1], STEP = .008, pts = [], ss = [];
  for (let s = 0, j = 0; s <= tot + 1e-6; s += STEP) { while (j < c2.length - 2 && c2[j + 1] < s) j++; const k = (s - c2[j]) / Math.max(1e-9, c2[j + 1] - c2[j]); pts.push(out[j].clone().lerp(out[j + 1], clamp01(k))); ss.push(s); }
  // leg split on the resampled line
  let jv = 0; best = 1e9; pts.forEach((p, i) => { const d = p.distanceTo(W[legEnd]); if (d < best) { best = d; jv = i; } });
  const dirs = pts.map((p, i) => { const a = (i < pts.length - 1 ? pts[i + 1].clone().sub(p) : p.clone().sub(pts[i - 1])); a.y = 0; return a.normalize(); });
  return { pts, ss, dirs, L1: ss[jv], L: ss[ss.length - 1] };
}
// monotone cubic keys (Fritsch-Carlson): [[t, s], ...] -> [[t, s, v], ...], zero speed at both ends
function mono(pts) {
  const n = pts.length, d = []; for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  return pts.map(([t, s], i) => { if (i === 0 || i === n - 1) return [t, s, 0]; const a = d[i - 1], b = d[i]; return [t, s, a * b <= 0 ? 0 : 2 * a * b / (a + b)]; });
}
// arc length of the tip at time tl: Hermite through (t, s, v) keys
function hermite(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, s0, v0] = keys[i], [t1, s1, v1] = keys[i + 1];
    if (t <= t1) { const h = t1 - t0, u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * s0 + (u3 - 2 * u2 + u) * h * v0 + (-2 * u3 + 3 * u2) * s1 + (u3 - u2) * h * v1; }
  }
  return keys[keys.length - 1][1];
}
// the stem tip: a smooth ease-in on the first leg (slow while "Lale aslında buralı değildi", fast from "İstanbul'dan"),
// then the second leg arrives at Leiden and settles
const TIP_P = 2.6;
function tipS(tl) {
  if (!S) return 0;
  const { L1, L } = S.P;
  if (tl <= T_STEM0) return 0;
  if (tl <= T_VIE) return L1 * Math.pow((tl - T_STEM0) / (T_VIE - T_STEM0), TIP_P);
  return Math.min(L, hermite([[T_VIE, L1, TIP_P * L1 / (T_VIE - T_STEM0)], [T_LEI, L, 0]], tl));
}
function pointAt(s) {
  const P = S.P, i = Math.min(P.pts.length - 2, Math.max(0, Math.floor(s / .008))), k = clamp01((s - P.ss[i]) / .008);
  return { p: P.pts[i].clone().lerp(P.pts[i + 1], k), d: P.dirs[i].clone().lerp(P.dirs[i + 1], k).normalize() };
}

// ------------------------------------------------------------------------------------------------ painters
function ribbonPaint(g, w, h) {   // across the stem: dark ink edges, olive body, a light vein
  const gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, '#22200e'); gr.addColorStop(.17, '#2c2c12'); gr.addColorStop(.22, '#5d6e2a'); gr.addColorStop(.42, '#8a9a46');
  gr.addColorStop(.52, '#7a8a3a'); gr.addColorStop(.78, '#566625'); gr.addColorStop(.83, '#2c2c12'); gr.addColorStop(1, '#22200e');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
function leafPaint(g, w, h) {      // a tulip leaf, base at the left, pointing right: broad, slightly wavy, parallel veins
  const m = h / 2, path = () => { g.beginPath(); g.moveTo(4, m); g.bezierCurveTo(w * .25, m - h * .48, w * .62, m - h * .36, w - 4, m - h * .04); g.bezierCurveTo(w * .66, m + h * .22, w * .3, m + h * .4, 4, m); g.closePath(); };
  path(); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#93a452'); gr.addColorStop(.55, '#788a3c'); gr.addColorStop(1, '#5c6c2a'); g.fillStyle = gr; g.fill();
  g.save(); path(); g.clip(); g.strokeStyle = 'rgba(40,46,16,.35)'; g.lineWidth = h * .018;
  for (let k = -2; k <= 2; k++) { if (!k) continue; g.beginPath(); g.moveTo(10, m + k * h * .02); g.quadraticCurveTo(w * .5, m + k * h * .09 - h * .06, w - 20, m - h * .03 + k * h * .01); g.stroke(); }
  g.fillStyle = 'rgba(255,250,220,.18)'; g.beginPath(); g.ellipse(w * .4, m - h * .14, w * .22, h * .06, -.08, 0, 7); g.fill();
  g.restore();
  g.strokeStyle = '#2a2612'; g.lineWidth = h * .045; g.beginPath(); g.moveTo(8, m); g.quadraticCurveTo(w * .5, m - h * .07, w - 14, m - h * .04); g.stroke();
  path(); g.lineWidth = h * .055; g.strokeStyle = '#22200e'; g.stroke();
}
// a bloom on its pedicel: k 0..1 = grow, swell, open. kind 'ist' also has the bulb (with roots) under the pivot.
const BW = 200, BH = 400, BPX = 100, BPY = 250, BWW = .36;   // bloom card: px layout, world width
function bloomPaint(g, w, h, k, kind) {
  const sc = w / BW; g.save(); g.scale(sc, sc);
  const ink = '#22180e', px = BPX, py = BPY;
  if (kind === 'ist') {   // the bulb: an ink drawing, brown wash (drawn a little smaller than the bloom)
    g.save(); g.translate(px, py); g.scale(.74, .74); g.translate(-px, -py);
    g.strokeStyle = ink; g.lineWidth = 2.2; g.lineCap = 'round';
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(px + i * 6, py + 62); g.quadraticCurveTo(px + i * 10, py + 80, px + i * 13 + (i % 2) * 4, py + 96); g.stroke(); }
    const body = () => { g.beginPath(); g.moveTo(px, py - 2); g.bezierCurveTo(px + 16, py + 12, px + 40, py + 26, px + 36, py + 46); g.quadraticCurveTo(px + 30, py + 64, px, py + 64); g.quadraticCurveTo(px - 30, py + 64, px - 36, py + 46); g.bezierCurveTo(px - 40, py + 26, px - 16, py + 12, px, py - 2); g.closePath(); };
    body(); const bg = g.createLinearGradient(px - 36, py, px + 36, py + 64); bg.addColorStop(0, '#d6a868'); bg.addColorStop(.6, '#a8692e'); bg.addColorStop(1, '#7a4418'); g.fillStyle = bg; g.fill();
    g.save(); body(); g.clip(); g.strokeStyle = 'rgba(60,28,8,.45)'; g.lineWidth = 1.6; for (let i = -2; i <= 3; i++) { g.beginPath(); g.moveTo(px + i * 8, py + 4); g.quadraticCurveTo(px + i * 12 + 6, py + 36, px + i * 9, py + 64); g.stroke(); } g.restore();
    body(); g.lineWidth = 3.6; g.strokeStyle = ink; g.stroke();
    g.restore();
  }
  const kp = smoother(ramp(k, 0, .42)), ks = smoother(ramp(k, .22, .62)), ko = smoother(ramp(k, .45, 1));
  // two little leaves at the pivot
  if (kind !== 'ist') for (const sd of [-1, 1]) { const L = 34 * kp; if (L < 1) continue; g.save(); g.translate(px, py); g.rotate(sd * 1.0); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sd * 8, -L * .5, 0, -L); g.quadraticCurveTo(-sd * 8, -L * .5, 0, 0); g.fillStyle = '#7d8e3e'; g.fill(); g.strokeStyle = ink; g.lineWidth = 2.4; g.stroke(); g.restore(); }
  // pedicel
  const L = 118 * kp, tx = px + 6 * kp, ty = py - L;
  if (L > 1) { g.strokeStyle = ink; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px - 8, py - L * .5, tx, ty); g.stroke(); g.strokeStyle = '#7a8a3a'; g.lineWidth = 5; g.stroke(); }
  if (ks > .01) {
    g.save(); g.translate(tx, ty + 4); g.scale(ks, ks);
    const H = 78, Wd = 22 + 26 * ko, red = mix('#7c8a3a', PAL.tulip, clamp01(ks * 1.4 - .1)), dark = mix('#55602a', PAL.tulipDark, clamp01(ks * 1.4 - .1));
    const petal = (cx, rot, wd, ht, c0, c1) => { g.save(); g.translate(cx, 0); g.rotate(rot); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-wd, -ht * .12, -wd * 1.05, -ht * .78, 0, -ht); g.bezierCurveTo(wd * 1.05, -ht * .78, wd, -ht * .12, 0, 0); g.closePath();
      const gr = g.createLinearGradient(0, -ht, 0, 0); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fill(); g.strokeStyle = ink; g.lineWidth = 2.8; g.stroke(); g.restore(); };
    petal(0, 0, Wd * .9, H * 1.02, dark, '#5a1612');                                   // back petal
    petal(-Wd * .32 * ko, -.42 * ko, Wd * .62, H * .95, red, dark);                     // left
    petal(Wd * .32 * ko, .42 * ko, Wd * .62, H * .95, red, dark);                       // right
    petal(0, 0, Wd * .6, H * (.9 - .06 * ko), mix(red, '#ee7a5c', .35 * ko), red);       // front
    g.strokeStyle = 'rgba(255,220,200,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-3, -H * .2); g.quadraticCurveTo(-6, -H * .5, -2, -H * .75); g.stroke();
    // sepals while still a bud
    if (ko < .9) { g.globalAlpha = 1 - ko; g.fillStyle = '#7d8e3e'; g.beginPath(); g.moveTo(-10, 2); g.quadraticCurveTo(-14, -18, -4, -30); g.lineTo(0, 2); g.fill(); g.beginPath(); g.moveTo(10, 2); g.quadraticCurveTo(14, -18, 4, -30); g.lineTo(0, 2); g.fill(); g.globalAlpha = 1; }
    g.restore();
  }
  g.restore();
}
// tag card: a string from the anchor (left middle) to a kraft tag on the right. Returns [w, h, anchorX, anchorY] in px.
function tagLayout(text) {
  const c = document.createElement('canvas').getContext('2d'); c.font = `700 60px ${FONTS.ink}`; const tw = c.measureText(text).width;
  const th = 96, tagW = tw + th * .5 + 50, W = tagW + 120, H = 190;
  return { W, H, tagW, th, ax: 14, ay: H * .62, cx: 120 + tagW / 2 - 10, cy: H * .44 };
}
function tagPaint(text) {
  return (g, w, h) => {
    const L = tagLayout(text), s = w / L.W; g.save(); g.scale(s, s);
    hangTag(g, text, L.cx, L.cy, { w: L.tagW, h: L.th, rot: -.05, ax: L.ax, ay: L.ay, size: 60 });
    g.fillStyle = '#22180e'; g.beginPath(); g.arc(L.ax, L.ay, 6, 0, 7); g.fill();
    g.restore();
  };
}
function vgradTex(g, h) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff0cc'); gr.addColorStop(.25, '#e8cc98'); gr.addColorStop(1, '#6a4a2a'); return gr; }
function flamePaint(g, w, h) {
  const cx = w / 2, by = h * .92, fh = h * .85;
  const gr = g.createRadialGradient(cx, by - fh * .3, 0, cx, by - fh * .35, fh * .6); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(.35, '#ffe2a0'); gr.addColorStop(.75, '#ffb648'); gr.addColorStop(1, 'rgba(224,122,28,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(cx, by); g.bezierCurveTo(cx - w * .42, by - fh * .25, cx - w * .1, by - fh * .7, cx, by - fh); g.bezierCurveTo(cx + w * .1, by - fh * .7, cx + w * .42, by - fh * .25, cx, by); g.fill();
  g.fillStyle = 'rgba(90,120,200,.55)'; g.beginPath(); g.ellipse(cx, by - fh * .06, w * .1, fh * .07, 0, 0, 7); g.fill();
}
function quillPaint(g, w, h) {   // a feather quill, tip at the bottom
  const cx = w / 2;
  g.strokeStyle = '#3a2a1a'; g.lineWidth = w * .03; g.beginPath(); g.moveTo(cx, h * .98); g.quadraticCurveTo(cx + w * .02, h * .5, cx + w * .08, h * .03); g.stroke();
  const vane = (sd) => { g.beginPath(); g.moveTo(cx + w * .005, h * .62); for (let i = 0; i <= 14; i++) { const k = i / 14, y = h * (.62 - k * .58), x = cx + w * .01 + k * w * .07 + sd * w * .36 * Math.sin(Math.PI * Math.pow(k, .8)) * (1 - .15 * (i % 2)); g.lineTo(x, y); } g.lineTo(cx + w * .08, h * .03); g.closePath();
    const gr = g.createLinearGradient(cx, 0, cx + sd * w * .4, 0); gr.addColorStop(0, '#f4ecd8'); gr.addColorStop(1, '#cbbb98'); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(40,28,16,.8)'; g.lineWidth = w * .012; g.stroke(); };
  vane(-1); vane(1);
  g.strokeStyle = 'rgba(90,70,50,.4)'; g.lineWidth = w * .006; for (let i = 0; i < 16; i++) { const y = h * (.58 - i * .034); g.beginPath(); g.moveTo(cx + w * .03, y); g.lineTo(cx - w * .25, y - h * .03); g.moveTo(cx + w * .05, y); g.lineTo(cx + w * .3, y - h * .025); g.stroke(); }
  g.fillStyle = '#14100c'; g.beginPath(); g.moveTo(cx - w * .02, h * .9); g.lineTo(cx + w * .02, h * .9); g.lineTo(cx, h); g.fill();
}
function dividersPaint(g, w, h) {  // brass dividers lying open, hinge at the top
  const hx = w * .5, hy = h * .1;
  const leg = (ex) => { g.beginPath(); g.moveTo(hx - w * .025, hy); g.lineTo(ex, h * .97); g.lineTo(hx + w * .025, hy); g.closePath(); const gr = g.createLinearGradient(hx - 20, 0, hx + 20, 0); gr.addColorStop(0, '#7a5a22'); gr.addColorStop(.5, '#e8c878'); gr.addColorStop(1, '#8a6a2a'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#2a1d12'; g.lineWidth = w * .012; g.stroke(); };
  g.save(); g.shadowColor = 'rgba(30,15,5,.55)'; g.shadowBlur = w * .05; g.shadowOffsetX = w * .03; g.shadowOffsetY = w * .03;
  leg(w * .2); leg(w * .8); g.restore();
  g.fillStyle = '#d8b460'; g.beginPath(); g.arc(hx, hy, w * .07, 0, 7); g.fill(); g.strokeStyle = '#2a1d12'; g.lineWidth = w * .014; g.stroke();
  g.fillStyle = '#5a4018'; g.beginPath(); g.arc(hx, hy, w * .025, 0, 7); g.fill();
}

// ------------------------------------------------------------------------------------------------ setup
export async function setup(ctx, G) {
  const P = buildPath();
  S = { P, G };
  S.keys = mono([[T_STEM0, 0], [T_MID, P.L1 * .13], [T_VIE, P.L1], [T_LEI, P.L]]);
  // the camera's own track along the stem: it trails the tip, lingers at Vienna while the bud opens, then catches up at Leiden
  S.camKeys = mono([[1.85, 0], [3.35, P.L1 * .97], [3.75, P.L1 + (P.L - P.L1) * .1], [4.5, P.L]]);
  // the camera's track along the stem: follow "the tip a moment ago" but hold at Vienna (bud + tag), through a critically
  // damped spring so every hand-over is smooth. Precomputed (deterministic), sampled in frame().
  { const dt = 1 / 600, w = 9, t0 = 1.4, n = Math.ceil((6 - t0) / dt); let x = 0, v = 0; S.camTrack = new Float32Array(n + 1); S.camT0 = t0; S.camDt = dt;
    for (let i = 0; i <= n; i++) { const t = t0 + i * dt, d = Math.min(tipS(t - .08), hermite(S.camKeys, t)); S.camTrack[i] = x; v += (w * w * (d - x) - 2 * w * v) * dt; x += v * dt; } }
  // when does the tip pass arc length s
  S.passT = s => { let lo = T_STEM0, hi = T_LEI + .5; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (tipS(m) < s) lo = m; else hi = m; } return hi; };

  // lights: the candle (one warm source) + a low cool fill so the corners are deep blue-brown, not black
  const candlePos = new THREE.Vector3(4.55, 1.02, -MH / 2 + .62);
  // the candle's own light (hot spot near it) and its broad pool over the route (a high warm key, motivated by the candle)
  S.light = new THREE.PointLight('#ffb060', 7, 0, 2); S.light.position.copy(candlePos).add(new THREE.Vector3(0, .35, .25)); G.add(S.light);
  S.key = new THREE.PointLight('#ffc890', 112, 0, 2); S.key.position.set(1.5, 6.4, -2.3); G.add(S.key);
  G.add(new THREE.AmbientLight('#3a2c34', .9));
  const moon = new THREE.DirectionalLight('#5a6a9a', .5); moon.position.set(-6, 5, 4); G.add(moon); G.add(moon.target);

  // table
  const woodP = paintTex(2048, 1536, (g, w, h) => { woodTex(g, w, h, { seed: 5, base: '#4a2e1a', planks: 7 });
    g.save(); g.translate(w / 2, h / 2); g.scale(1, h / w); const r = g.createRadialGradient(0, 0, 0, 0, 0, w / 2);
    r.addColorStop(0, 'rgba(6,4,6,0)'); r.addColorStop(.5, 'rgba(6,4,6,0)'); r.addColorStop(.85, 'rgba(6,4,6,.85)'); r.addColorStop(1, 'rgba(6,4,6,1)');
    g.fillStyle = r; g.fillRect(-w / 2, -w / 2, w, w); g.restore(); });
  const table = new THREE.Mesh(new THREE.PlaneGeometry(34, 25.5), new THREE.MeshLambertMaterial({ map: woodP.tex }));
  table.rotation.x = -Math.PI / 2; table.position.y = -.02; G.add(table);

  // the map: subdivided plane, corners curl up a little
  const mapP = paintTex(TW, TH, paintMap);
  const geo = new THREE.PlaneGeometry(MW, MH, 120, 80); geo.rotateX(-Math.PI / 2);
  const pa = geo.attributes.position;
  for (let i = 0; i < pa.count; i++) {
    const x = pa.getX(i), z = pa.getZ(i), dx = MW / 2 - Math.abs(x), dz = MH / 2 - Math.abs(z), d = Math.min(dx, dz);
    const edge = Math.pow(clamp01(1 - d / .55), 2.2) * .07, corner = Math.pow(clamp01(1 - (dx + dz) / 1.6), 2) * .22;
    pa.setY(i, edge + corner);
  }
  geo.computeVertexNormals();
  S.map = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: mapP.tex })); G.add(S.map);
  // a soft shadow under the map edge (so the paper sits on the wood)
  const sh = card(G, MW + .5, MH + .5, (g, w, h) => { const r = Math.min(w, h) * .03; g.filter = `blur(${r}px)`; g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(r * 2.2, r * 2.2, w - r * 4.4, h - r * 4.4); }, { px: 40, rot: [-Math.PI / 2, 0, 0], pos: [.08, -.012, .1], noDepth: true });
  sh.renderOrder = -1;

  // stem ribbon (positions rewritten every frame)
  const N = P.pts.length;
  const pos = new Float32Array(N * 2 * 3), uvs = new Float32Array(N * 2 * 2), nor = new Float32Array(N * 2 * 3), idx = [];
  for (let i = 0; i < N; i++) { uvs.set([0, P.ss[i] / .12, 1, P.ss[i] / .12], i * 4); nor.set([0, 1, 0, 0, 1, 0], i * 6); if (i < N - 1) idx.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); rg.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); rg.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); rg.setIndex(idx);
  const ribP = paintTex(64, 16, ribbonPaint); ribP.tex.wrapT = THREE.RepeatWrapping;
  S.stem = new THREE.Mesh(rg, new THREE.MeshLambertMaterial({ map: ribP.tex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  S.stem.frustumCulled = false; S.stem.renderOrder = 2; G.add(S.stem);
  // wet-ink glint at the tip
  S.glint = card(G, .09, .09, (g, w, h) => glowTex(g, w, h, '255,236,190', .2), { px: 400, add: true, rot: [-Math.PI / 2, 0, 0] }); S.glint.renderOrder = 6;

  // leaves along the stem
  const leafP = paintTex(320, 110, leafPaint);
  const LEAVES = [[.14, 1, .5], [.26, -1, .56], [.39, 1, .52], [.52, -1, .58], [.65, 1, .52], [.78, -1, .5], [.89, 1, .42],
    [1.14, -1, .46], [1.29, 1, .52], [1.45, -1, .5], [1.61, 1, .46], [1.76, -1, .4]];   // >1 = second leg
  S.leaves = LEAVES.map(([f, sd, len], i) => {
    const s = f <= 1 ? f * P.L1 : P.L1 + (f - 1) * (P.L - P.L1);
    const { p, d } = pointAt(s);
    const a = Math.atan2(-d.z, d.x) + sd * (.62 + .1 * (i % 3));
    const gm = new THREE.PlaneGeometry(len, len * .36); gm.translate(len / 2, 0, 0); gm.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(gm, new THREE.MeshLambertMaterial({ map: leafP.tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaTest: .02 }));
    m.position.copy(p).setY(Y_INK + .001 * i); m.rotation.y = a; if (sd < 0) m.scale.z = -1;
    m.renderOrder = 3; G.add(m);
    return { m, t: S.passT(s) + .04 };
  });

  // blooms (dynamic canvases) and tags
  const bloomGeo = () => { const gm = new THREE.PlaneGeometry(BWW, BWW * 2); gm.translate(0, BWW - BPY / BH * BWW * 2, 0); gm.rotateX(-Math.PI / 2); return gm; };
  const mk = (kind, ll, t0, text) => {
    const bp = paintTex(BW * 2, BH * 2, (g, w, h, k) => bloomPaint(g, w, h, k ?? 0, kind));
    const m = new THREE.Mesh(bloomGeo(), new THREE.MeshLambertMaterial({ map: bp.tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaTest: .02 }));
    const c = world(...ll); m.position.copy(c).setY(Y_INK + .02); m.renderOrder = 5; G.add(m);
    const L = tagLayout(text), tw = .00125 * L.W, th = tw * L.H / L.W;
    const tp = paintTex(L.W * 2, L.H * 2, tagPaint(text));
    // the string's anchor (ax, ay in canvas px) goes to the local origin, so the tag is tied to the bloom's base
    const tg = new THREE.PlaneGeometry(tw, th); tg.translate(tw / 2 - L.ax / L.W * tw, -(th / 2 - L.ay / L.H * th), 0);
    tg.rotateX(-Math.PI / 2);
    const tm = new THREE.Mesh(tg, new THREE.MeshLambertMaterial({ map: tp.tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaTest: .02 }));
    tm.position.copy(c).add(new THREE.Vector3(.04, Y_INK + .03, .02)); tm.renderOrder = 7; tm.rotation.order = 'YXZ'; G.add(tm);
    return { kind, m, bp, k: -1, t0, tag: tm, tagT: t0 + (kind === 'vie' ? TAG_DELAY_VIE : TAG_DELAY), c };
  };
  S.blooms = [mk('ist', PLANT_IST, T_IST_OPEN, 'İSTANBUL'), mk('vie', CITIES.vie, T_VIE - .05, "VİYANA · 1550'ler"), mk('lei', CITIES.lei, T_LEI - .05, 'LEİDEN · 1593')];

  // ---- props
  // candle: brass dish + wax stick + flame + glow
  const brass = new THREE.MeshLambertMaterial({ color: '#b88a3c', emissive: '#2a1a06' });
  const dish = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.55, 0], [.62, .05], [.6, .1], [.22, .12], [.2, .3], [.28, .34], [.22, .38], [0, .38]].map(([x, y]) => new THREE.Vector2(x, y)), 28), brass);
  dish.position.set(candlePos.x, 0, candlePos.z); G.add(dish);
  const waxP = paintTex(16, 128, (g, w, h) => { g.fillStyle = vgradTex(g, h); g.fillRect(0, 0, w, h); });
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(.13, .14, .44, 20), new THREE.MeshBasicMaterial({ map: waxP.tex }));
  wax.position.set(candlePos.x, .38 + .22, candlePos.z); G.add(wax);
  const drip = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), wax.material); drip.scale.set(1, 2.2, 1); drip.position.set(candlePos.x + .12, .66, candlePos.z + .04); G.add(drip);
  S.flame = card(G, .24, .44, flamePaint, { px: 300, add: true }); S.flame.material.color.setScalar(2.6); S.flame.position.set(candlePos.x, .82 + .17, candlePos.z);
  S.halo = card(G, 2.4, 2.4, (g, w, h) => glowTex(g, w, h, '255,170,80', .12), { px: 80, add: true }); S.halo.material.color.setScalar(1.05); S.halo.position.set(candlePos.x, candlePos.y, candlePos.z);
  dish.position.y = .03;
  S.candlePos = candlePos;
  // inkwell + quill (north-west corner of the table, behind Leiden)
  const inkPos = new THREE.Vector3(1.7, .05, -MH / 2 + .45);
  const well = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.42, 0], [.46, .06], [.46, .3], [.3, .42], [.16, .46], [.17, .52], [0, .52]].map(([x, y]) => new THREE.Vector2(x, y)), 24),
    new THREE.MeshLambertMaterial({ color: '#1c2030', emissive: '#06080e' }));
  well.position.copy(inkPos); G.add(well);
  const q = card(G, .5, 1.5, quillPaint, { px: 300 }); q.position.set(inkPos.x + .2, .5 + .62, inkPos.z); q.rotation.z = -.38;
  q.material = new THREE.MeshLambertMaterial({ map: q.material.map, transparent: true, side: THREE.DoubleSide, alphaTest: .4 });
  // coins near the south-east corner (Anatolia), a small stack and two lying
  const gold = new THREE.MeshLambertMaterial({ color: '#c9a050', emissive: '#2a1a04' });
  const coinG = new THREE.CylinderGeometry(.2, .2, .035, 22);
  const R = rng(9);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(coinG, gold); c.position.set(4.25 + (R() - .5) * .03, .02 + i * .036, 3.0 + (R() - .5) * .03); c.rotation.y = R() * 3; G.add(c); }
  for (const [x, z] of [[3.85, 3.3], [4.75, 2.75]]) { const c = new THREE.Mesh(coinG, gold); c.position.set(x, .02, z); c.rotation.set(.05, 0, .04); G.add(c); }
  // brass dividers lying across Italy / the Tyrrhenian
  const dv = card(G, .9, 1.55, dividersPaint, { px: 300, rot: [-Math.PI / 2, 0, 0] });
  dv.material = new THREE.MeshLambertMaterial({ map: dv.material.map, transparent: true, depthWrite: false, alphaTest: .02 });
  const dvp = world(11.8, 40.6); dv.position.set(dvp.x, .012, dvp.z); dv.rotation.set(-Math.PI / 2, 0, .55); dv.renderOrder = 4;
}

// ------------------------------------------------------------------------------------------------ frame
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function camAt(tl) {
  const ist = world(...PLANT_IST), lei = world(...CITIES.lei);
  // A: a low look across the candle-lit map, sliding right (east) under the whip, rising onto Istanbul (bulb, bloom, tag)
  const kA = 1 - Math.pow(1 - clamp01(tl / 1.6), 3);
  const aT = ist.clone().add(V(.32, 0, -.04)), a0 = aT.clone().add(V(-1.15, 0, -.35));
  const tgt = a0.clone().lerp(aT, kA);
  tgt.add(V(-.1, 0, -.05).multiplyScalar(smoother(ramp(tl, 1.3, 2.4))));          // the stem starts: lean toward it
  // B: ride along the stem: trail the tip a little on the first leg, linger at Vienna (its bud and tag), catch up at Leiden
  //    (a soft minimum of "the tip, .15 s ago" and a schedule, so the hand-over has no kink)
  const fi = clamp01((tl - S.camT0) / (S.camTrack.length * S.camDt)) * (S.camTrack.length - 1), i0 = Math.floor(fi), i1 = Math.min(S.camTrack.length - 1, i0 + 1);
  const cp = pointAt(lerp(S.camTrack[i0], S.camTrack[i1], fi - i0));
  const follow = cp.p.clone().add(V(.3, 0, -.07));
  tgt.lerp(follow, smoother(ramp(tl, 1.85, 2.7)));
  // C: Leiden + its tag, still drifting west-north-west
  tgt.add(V(-.3, 0, -.1).multiplyScalar(smoother(ramp(tl, 4.3, 6.4))));
  const dist = lerp(3.35, 2.75, smoother(ramp(tl, 0, 3.6))) - .55 * smoother(ramp(tl, 3.9, 6.2));
  const pitch = (lerp(17, 46, smoother(ramp(tl, .25, 1.95))) - 5 * smoother(ramp(tl, 2.0, 3.0)) + 4 * smoother(ramp(tl, 3.9, 5.4))) * Math.PI / 180;
  const yaw = lerp(-4, 3, smoother(ramp(tl, 0, 5.4))) * Math.PI / 180;
  const f = V(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  const pos = tgt.clone().addScaledVector(f, -dist);
  return { pos, tgt };
}

// 'b': after the cut. Low, from the south-east, looking north-west straight down the road the stem is taking, on a longer
// lens. The tip races in from below to Vienna (its bloom stands up out of the paper, its tag drops), then the camera tilts
// up the road, eases forward and zooms in as the stem runs on to Leiden; it lands at 34.05 on the Leiden bloom and tag and
// then only breathes (a slow push, < 20 px/s). Focus: Vienna, then Leiden.
const B_YAW = -63;                                    // blooms and tags in 'b' turn to face this yaw (text level on screen)
const TB1 = 4.40;                                     // 'b' lands here (34.05)
let BK = null;
function camB(ta) {
  const vie = world(...CITIES.vie), lei = world(...CITIES.lei);
  const SE = V(.843, 0, .534), NE = V(.534, 0, -.843), y = B_YAW * Math.PI / 180, R = V(Math.cos(y), 0, Math.sin(y));
  if (!BK) { BK = mono([[T_CUT, 0], [3.45, .1], [TB1, 1]]); BK[0][2] = .15; }
  const k = ta >= TB1 ? 1 : hermite(BK, ta);                                 // the camera's travel: creeps, then eases in
  const kt = smoother(ramp(ta, 3.28, TB1)), kz = smoother(ramp(ta, 3.2, TB1)), late = Math.max(0, ta - TB1);
  const c1 = lei.clone().addScaledVector(SE, 3.6).addScaledVector(NE, .3).setY(1.5);
  const c0 = c1.clone().addScaledVector(SE, 1.75).setY(1.35);
  const t0 = vie.clone().addScaledVector(R, .42).addScaledVector(SE, .3).setY(.08), t1 = lei.clone().addScaledVector(R, .42).setY(.12);
  const pos = c0.lerp(c1, k), tgt = t0.lerp(t1, kt);
  pos.lerp(tgt, .01 * late); pos.addScaledVector(R, -.004 * late);          // the breath
  const fp = vie.clone().lerp(t1, smoother(ramp(ta, 3.35, 4.2)));
  return { pos, tgt, fov: lerp(40, 25.5, kz), fp };
}

export function frame(tl0, ctx, G, info) {
  const tl = info && info.t != null ? info.t - T_BASE : tl0, vb = info?.v === 'b';
  const cam = ctx.cam, c = vb ? camB(tl) : camAt(tl);
  setCam(cam, { pos: c.pos.toArray(), look: c.tgt.toArray(), fov: c.fov || 34 });
  const P = S.P, sTip = tipS(tl);
  // stem ribbon
  const pa = S.stem.geometry.attributes.position, arr = pa.array, N = P.pts.length;
  const tip = pointAt(sTip);
  for (let i = 0; i < N; i++) {
    const s = P.ss[i];
    let p = P.pts[i], d = P.dirs[i], wd = 0;
    if (s <= sTip) {
      const base = lerp(.064, .042, s / P.L) * (1 + .5 * Math.exp(-s / .06)) * (1 + .12 * Math.sin(s * 9.0));
      wd = base * Math.pow(clamp01((sTip - s) / .16), .55);
    } else { p = tip.p; d = tip.d; }
    const nx = -d.z * wd / 2, nz = d.x * wd / 2;
    arr[i * 6] = p.x + nx; arr[i * 6 + 1] = Y_INK; arr[i * 6 + 2] = p.z + nz;
    arr[i * 6 + 3] = p.x - nx; arr[i * 6 + 4] = Y_INK; arr[i * 6 + 5] = p.z - nz;
  }
  pa.needsUpdate = true;
  const growing = tl > T_STEM0 && tl < T_LEI + .05;
  S.glint.visible = growing; S.glint.position.copy(tip.p).setY(Y_INK + .006);
  S.glint.material.opacity = .5 + .3 * Math.sin(tl * 40);
  // leaves
  for (const L of S.leaves) { const k = smoother(ramp(tl, L.t, L.t + .32)); L.m.visible = k > .001; L.m.scale.x = k; L.m.scale.z = Math.sign(L.m.scale.z) * (.4 + .6 * k); }
  // blooms + tags
  for (const B of S.blooms) {
    const k = clamp01((tl - B.t0) / BLOOM_DUR), kk = Math.round(k * 60) / 60;
    const show = B.kind === 'ist' ? 1 : (tl > B.t0 - .02 ? 1 : 0);
    B.m.visible = !!show; B.m.rotation.order = 'YXZ';
    B.m.rotation.y = vb ? -B_YAW * Math.PI / 180 : 0;                                // in 'b' the flowers face the low camera
    B.m.rotation.x = vb ? .8 * smoother(ramp(k, 0, .55)) : 0;                        // and stand up out of the paper as they grow
    if (kk !== B.k) { B.k = kk; B.bp.redraw(kk); }
    const tk = smoother(ramp(tl, B.tagT, B.tagT + .28));
    B.tag.visible = tk > .001;
    B.tag.scale.setScalar((.55 + .45 * tk) * (vb ? 1.2 : 1));
    B.tag.position.y = Y_INK + .03 + .12 * (1 - tk);
    B.tag.rotation.y = .25 * (1 - tk) + (vb ? -B_YAW * Math.PI / 180 : 0);   // text level on screen
    B.tag.rotation.x = vb ? .38 : 0;                                                // and lifted a little off the paper toward the low camera
    B.tag.material.opacity = Math.min(1, tk * 1.6);
  }
  // candle flicker
  const fl = 1 + .06 * Math.sin(tl * 21) + .04 * Math.sin(tl * 33 + 1.3) + .03 * Math.sin(tl * 7.7);
  S.light.intensity = 7 * fl; S.key.intensity = 112 * (1 + (fl - 1) * .35);
  S.flame.quaternion.copy(cam.quaternion); S.flame.scale.set(1 + .05 * Math.sin(tl * 17), fl, 1);
  S.halo.quaternion.copy(cam.quaternion); S.halo.material.opacity = .7 * fl;
  const focus = c.pos.distanceTo(c.fp || c.tgt);
  return { bg: '#07060a', focus, coc: 9, range: 1.9, nearK: 1.4, bloom: .55, bloomAt: .95, vignette: .62, vigSize: .92, grain: .02, sat: 1.02, contrast: 1.04, near: .05, far: 80 };
}
