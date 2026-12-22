// dunya.js : the Earth from space, turning. "Altındaki gezegen dönüyor: saatte bin üç yüz kilometre."
// The globe is a real sphere drawn flat: every land mass is a ring of [longitude, latitude] corners that is projected
// again for every frame, so shapes squeeze toward the limb and slip round the back as the planet turns.
// The next shot (yorunge.js) borrows three things from this file so the cut between them does not show:
//   space() = the far background, globe() = the planet, JOIN / SPACE_OUT = how this shot leaves them.
import * as K from '/engine/src/kit.js';
import { P, fill, stroke, solid, clipTo, rgba, glow, seg, smooth, eout, ein, eio, lerp, hash, TAU, W, H } from '/engine/src/kit.js';

const D = Math.PI / 180;
export const C = {
  space0: '#070628', space1: '#0c2f6a', ocean0: '#2b8cf0', ocean1: '#1668d0', shelf: '#58b0ff', stream: '#6fc0ff',
  land: '#3fe0b5', landD: '#2bc79c', landL: '#93ebc0', ice: '#eaf6ff', iceD: '#b4d0ff', air: '#39d7ff',
  ink: '#1b0f52', pink: '#ff2e88', pinkD: '#c2187a', pinkL: '#ff7fb5', yellow: '#ffd23f', orange: '#ff9a3d', cream: '#fffbc8',
};

// ================================================================ the map
// Friendly blobs, not coastlines. Degrees: longitude east of Greenwich, latitude north of the equator.
const LAND_RAW = [
  // Europe + Asia + Arabia + India in one piece
  [[-9, 37], [-9, 43], [-2, 48], [4, 52], [8, 56], [6, 60], [12, 66], [24, 70], [40, 67], [55, 69], [72, 72], [90, 75], [110, 74], [130, 72], [150, 70], [170, 68], [178, 64], [165, 60], [156, 54], [142, 52], [138, 46], [130, 42], [122, 38], [121, 30], [116, 23], [108, 20], [107, 11], [102, 10], [99, 16], [94, 17], [90, 22], [86, 21], [80, 14], [77, 8], [73, 17], [67, 24], [58, 25], [59.5, 22], [55, 17], [45, 12.5], [43.5, 13], [41.5, 18], [38.5, 23], [36, 28], [35, 32], [36, 36], [32, 36.2], [28, 36.5], [26.5, 38.5], [23.5, 38], [21, 39.5], [17, 42.5], [12.5, 44.5], [8, 44], [3, 43], [0, 39.5], [-5, 36.5]],
  // Africa
  [[-17, 15], [-16, 22], [-10, 29], [-6, 35], [3, 37], [10, 37], [11, 33.5], [20, 31], [25, 32], [32.5, 31], [35, 24], [37.5, 18], [42.5, 11.5], [51, 11.5], [47, 3], [41, -3], [40, -11], [36, -19], [33, -26], [27, -34], [20, -35], [17, -29], [13, -20], [13, -9], [9, -1], [9, 4], [3, 6], [-5, 5], [-11, 7], [-16, 11]],
  // Australia
  [[114, -23], [121, -18], [130, -12.5], [136.5, -12.5], [137, -16], [141.5, -11.5], [146, -19], [153, -27], [150, -36.5], [144, -38.5], [136, -35], [130, -32], [123, -34], [116, -35]],
  // North America, South America
  [[-166, 61], [-156, 71], [-125, 71], [-95, 72], [-82, 68], [-78, 62], [-64, 60], [-56, 52], [-66, 45], [-75, 38], [-81, 31], [-81, 26], [-88, 30], [-97, 27], [-97, 19], [-89, 17], [-83, 10], [-78, 8], [-86, 12], [-96, 16], [-106, 21], [-114, 30], [-118, 34], [-124, 41], [-125, 49], [-134, 57], [-150, 60], [-160, 56]],
  [[-78, 8], [-72, 12], [-62, 10.5], [-52, 5], [-50, 0], [-36, -6], [-38, -15], [-41, -22], [-48, -27], [-54, -34], [-58, -39], [-65, -45], [-68, -53], [-73, -52], [-74, -42], [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-78, 2]],
  // islands
  [[49.5, -12.5], [50.5, -17], [47.5, -25], [44, -23], [44.5, -17], [47, -14]],                                  // Madagascar
  [[80, 9.5], [82, 7.5], [80.8, 6], [79.7, 8]],                                                                  // Sri Lanka
  [[95.5, 5.5], [100, 2], [104, -2], [106, -5.5], [103.5, -5], [99.5, -1], [96.5, 2.5]],                         // Sumatra
  [[109, 1.5], [113, 6], [117.5, 5], [118, 0], [115.5, -3.5], [111, -3]],                                        // Borneo
  [[105.5, -6.3], [110, -6.6], [114.5, -7.6], [114, -8.6], [109, -8], [105.5, -7.4]],                            // Java
  [[131, -1], [137, -2], [144, -4.5], [150, -9.5], [144, -8.5], [138, -7.5], [133, -4]],                         // New Guinea
  [[120.5, 18], [122.5, 17], [125.5, 10], [126, 6.5], [123, 7.5], [121, 13]],                                    // Philippines
  [[130, 31.5], [135, 34], [140, 35.5], [142, 39.5], [144, 43.5], [141, 44.5], [139, 39], [135.5, 36], [131, 34]], // Japan
  [[-5.5, 50], [1, 51], [0.5, 53.5], [-2, 57.5], [-6, 58], [-4.5, 54]], [[-10, 52], [-6.3, 52.3], [-6, 55], [-9.5, 54.5]],   // Britain, Ireland
  [[-24, 65], [-18, 66.5], [-14, 65], [-18, 63.4], [-23, 64]],                                                   // Iceland
  [[173, -35], [178, -38], [175.5, -41], [171, -45], [167, -46], [170, -42]],                                    // New Zealand
];
const SEA_RAW = [[[29, 43.6], [32, 45.8], [36.5, 45.6], [40.5, 43.2], [37, 42], [32, 42.1]]];                                                                    // the Black Sea
const WHITE_RAW = [[[-45, 60], [-51, 66], [-56, 74], [-62, 78], [-42, 83], [-22, 81], [-19, 73], [-25, 69], [-36, 65.5]]];                                        // Greenland
// the "darker band" inside the land: forests and mountains one step down, deserts one step up
const SHADE_RAW = [
  [[62, 58], [85, 64], [112, 66], [135, 62], [128, 55], [100, 53], [74, 52]], [[4, 47], [14, 51.5], [26, 50], [22, 45.5], [11, 45]], [[10, 4], [22, 5], [30, -3], [27, -11], [15, -9]],
  [[75, 22], [83, 23], [80, 14], [77, 12]], [[100, 28], [112, 30], [118, 26], [108, 21], [100, 20]], [[-72, 2], [-58, 4], [-50, -3], [-55, -13], [-68, -11]], [[-125, 58], [-100, 62], [-75, 55], [-80, 46], [-100, 48], [-120, 50]],
];
const PALE_RAW = [
  [[-12, 22], [-2, 31], [14, 30], [30, 27], [32, 19], [18, 14], [0, 15], [-13, 17]], [[40, 27], [47, 29], [55, 22], [50, 17], [43, 18]], [[60, 44], [78, 47], [100, 46], [108, 40], [92, 37], [70, 38]],
  [[119, -23], [130, -19], [140, -23], [138, -30], [125, -30]], [[17, -20], [25, -19], [27, -27], [20, -30]],
];
// clouds: [longitude, latitude, width in degrees, own speed in degrees a second (they outrun the ground or fall behind)]
const CLOUDS = [[8, 53, 16, 3], [50, 27, 12, -2], [24, 8, 18, 4], [62, -12, 14, 3], [86, 36, 20, 5], [104, 4, 12, 2], [128, 50, 16, 4], [-22, 30, 18, 3], [-34, -6, 14, -2], [4, -29, 16, 4],
  [76, -36, 20, 3], [150, -20, 12, 5], [-60, 46, 16, 4], [-92, 10, 14, 3], [170, 30, 18, 4], [-130, -25, 16, 2], [34, 63, 12, 5], [-12, -48, 22, 3], [112, 22, 12, 4], [-150, 40, 18, 3]];
// cities: [longitude, latitude, size]. Each becomes a small cluster of warm dots on the night side.
const CITIES = [[0, 51.5, 1], [2.3, 48.9, 1], [-3.7, 40.4, .8], [-7.5, 39.5, .5], [9.5, 45.5, .7], [13.4, 52.5, .8], [21, 52.2, .6], [30.5, 50.5, .7], [37.6, 55.8, 1], [30.3, 59.9, .6], [18, 59.3, .5], [23, 40.5, .5],
  [29, 41, 1], [32.9, 39.9, .7], [27.6, 38.4, .5], [36.5, 32, .6], [31.2, 30, 1], [44.4, 33.3, .7], [51.4, 35.7, .9], [46.7, 24.7, .7], [55.3, 25.2, .6], [41.6, 21.5, .5], [47, 40.5, .5], [39.5, 37.2, .4], [43, 39.5, .4],
  [3, 36.2, .6], [-7.6, 33.2, .6], [10.2, 36.2, .5], [3.4, 7, 1], [-1, 7.5, .5], [-15, 14, .5], [8.5, 12, .6], [32.5, 15.5, .6], [38.7, 9, .6], [36.8, -1.3, .7], [15.3, -4.3, .7], [14.5, -9, .4], [28, -26.2, .9], [19.5, -33, .5], [38, -7, .5],
  [67.5, 25.5, .8], [77.2, 28.6, 1], [74, 19, 1], [79.5, 13, .6], [88.4, 22.6, .8], [90.4, 24, .7], [69.3, 41.3, .6], [83, 55, .5], [100.5, 14, .8], [116.4, 39.9, 1], [120, 31, 1], [113.5, 23.5, .9], [139.5, 35.9, 1], [106.8, -6.7, .7],
  [-46.6, -23.5, 1], [-44, -21.5, .7], [-37, -8, .5], [-58.4, -34.6, .8], [-74, 4.6, .6], [-75, -11, .6], [-74, 40.9, 1], [-87.6, 41.9, .8], [-99, 19.6, .9], [-118, 34.5, .9], [-79.4, 43.7, .6], [150, -33, .7], [145, -36.5, .6], [117, -31.5, .4]];

// corners -> a smooth closed ring of points (Catmull-Rom), all rings wound the same way so that overlapping pieces add up
function ring(pts, n = 3) {
  const out = [], m = pts.length;
  for (let i = 0; i < m; i++) {
    const a = pts[(i - 1 + m) % m], b = pts[i], c = pts[(i + 1) % m], d = pts[(i + 2) % m];
    for (let k = 0; k < n; k++) { const s = k / n; out.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s * s + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * s * s * s))); }
  }
  const area = out.reduce((s, p, i) => { const q = out[(i + 1) % out.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  return area < 0 ? out.reverse() : out;
}
const within = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const LAND = LAND_RAW.map(r => ring(r)), SEAS = SEA_RAW.map(r => ring(r)), WHITE = WHITE_RAW.map(r => ring(r)), SHADE = SHADE_RAW.map(r => ring(r)), PALE = PALE_RAW.map(r => ring(r));
const onLand = (lon, lat) => LAND.some(r => within(r, lon, lat)) && !SEAS.some(r => within(r, lon, lat));
// polar ice: wavy rings round the poles
const cap = (lat, amp, n) => ring(Array.from({ length: 30 }, (_, i) => [i * 12 - 180, lat + amp * Math.sin(i * 12 * D * n) + amp * .6 * Math.sin(i * 12 * D * (n + 2) + 1)]), 2);
const CAPS = [cap(79, 3, 3), cap(-66, 3, 4)];
// night lights: [lon, lat, size, twinkle speed, twinkle phase, 1 = the cluster's first dot (it carries the halo)]
const LIGHTS = [];
CITIES.forEach(([lon, lat, w], i) => { for (let j = 0, n = 4 + Math.round(w * 5); j < n; j++) { const a = hash(i, j) * TAU, d = j ? (.4 + 1.6 * w) * Math.sqrt(hash(j, i + 50)) : 0, x = lon + d * Math.cos(a) / Math.cos(lat * D), y = lat + d * Math.sin(a); if (onLand(x, y)) LIGHTS.push([x, y, .0025 + .0026 * hash(i + 9, j) + (j ? 0 : .0012), 1 + 3 * hash(j, i), hash(i, j + 7) * TAU, j ? 0 : 1]); } });
// streaks on the ocean, one step lighter than the water: [lon, lat, length]. They show the turning where there is no land.
const STREAMS = [];
for (let i = 0; i < 90; i++) { const lon = -180 + 360 * hash(i, 11), lat = -58 + 116 * hash(i, 12), len = 5 + 9 * hash(i, 13); if (!onLand(lon, lat) && !onLand(lon + len, lat) && !onLand(lon + len / 2, lat)) STREAMS.push([lon, lat, len]); }

// ================================================================ the globe
const TIP = 20 * D, ROLL = .16;                                       // the north pole tips toward us, the axis leans right
const cT = Math.cos(TIP), sT = Math.sin(TIP), cR = Math.cos(ROLL), sR = Math.sin(ROLL);
// viewOf: where a point of the map lands on a disc of radius 1 when the meridian lon0 faces us. z > 0 = on our side.
export const viewOf = lon0 => (lon, lat) => {
  const l = (lon - lon0) * D, p = lat * D, cp = Math.cos(p), x = cp * Math.sin(l), y = Math.sin(p), z = cp * Math.cos(l);
  const v = -(y * cT - z * sT);
  return [x * cR - v * sR, x * sR + v * cR, y * sT + z * cT];
};
// banded: the house shading (flat fill, dark band on one side, light band on the other) for a shape made of several
// pieces that may overlap. kit.solid cuts its bands with the even-odd rule, which would punch holes where pieces overlap.
function banded(g, p, base, dk, [dx, dy], lt, [lx, ly]) {
  const all = () => g.fillRect(-2e4, -2e4, 4e4, 4e4), pushed = (x, y) => { g.save(); g.translate(x, y); g.beginPath(); p(g); g.restore(); };
  g.save(); g.beginPath(); p(g); g.clip();
  g.fillStyle = lt; all();                                             // the whole shape in the light tone ...
  pushed(-lx, -ly); g.clip(); g.fillStyle = dk; all();                 // ... all but a band on the lit side in the dark tone ...
  pushed(-dx, -dy); g.fillStyle = base; g.fill();                      // ... and all but a band on the far side in the fill
  g.restore();
}
// globe: o = { lon: the meridian that faces us (degrees; make it fall and the planet turns west to east),
//              sun: the screen angle the light comes from, night: how far the day reaches (1 = no night in sight,
//              0 = half the disc dark), t: seconds, for clouds and twinkle }
// Returns { at, dark }: at(lon, lat) gives the place on the unit disc, dark(x, y) says how deep that place is in the night.
export function globe(g, cx, cy, R, o = {}) {
  const { lon = 0, sun = 0, night = .3, t = 0 } = o;
  const at = viewOf(lon), X = x => cx + x * R, Y = y => cy + y * R, lx = Math.cos(sun), ly = Math.sin(sun), fine = R > 80;
  const dark = (x, y) => { const a = x * lx + y * ly, b = y * lx - x * ly; return smooth(seg(-night * Math.sqrt(Math.max(0, 1 - b * b)) - a, .01, .13)); };
  if (R < 2.5) { fill(g, P.circle(cx, cy, R), C.ocean0); return { at, dark }; }
  // a ring as it looks from here. Corners that have gone round the back are pushed out to the limb: the land squeezes
  // against the edge, then it is gone.
  const outline = pts => {
    let seen = false;
    const q = pts.map(([a, b]) => { const [x, y, z] = at(a, b); if (z >= 0) { seen = true; return [X(x), Y(y)]; } const n = Math.hypot(x, y) || 1; return [X(x / n), Y(y / n)]; });
    if (!seen) return null;
    return g => { const n = q.length, mid = i => [(q[i][0] + q[(i + 1) % n][0]) / 2, (q[i][1] + q[(i + 1) % n][1]) / 2], s = mid(n - 1); g.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = mid(i); g.quadraticCurveTo(q[i][0], q[i][1], e[0], e[1]); } g.closePath(); };
  };
  const all = list => P.join(...list.map(outline).filter(Boolean));
  const far = [-lx * R * .02, -ly * R * .02], near = [lx * R * .011, ly * R * .011];     // where the dark band and the light band fall
  // the air: a soft halo and two crisp rings, brighter on the lit side
  const side = (c0, c1) => K.lin(g, cx + lx * R, cy + ly * R, cx - lx * R, cy - ly * R, c0, c1);
  glow(g, cx, cy, R * 1.6, C.air, .42);
  fill(g, P.circle(cx, cy, R * 1.055), side(rgba(C.air, .4), rgba(C.air, .1)));
  fill(g, P.circle(cx, cy, R * 1.024), side(rgba('#a6ecff', .6), rgba(C.air, .16)));
  clipTo(g, P.circle(cx, cy, R), g => {
    g.fillStyle = side(C.ocean0, C.ocean1); g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    g.fillStyle = K.rad(g, cx + lx * R * .5, cy + ly * R * .5, 0, R * .95, rgba('#86b8ff', .5), [.6, rgba('#86b8ff', .12)], rgba('#86b8ff', 0)); g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    if (fine) for (const [a, b, len] of STREAMS) { const p = at(a, b), q = at(a + len, b); if (p[2] > .15 && q[2] > .15) stroke(g, c => { c.moveTo(X(p[0]), Y(p[1])); c.lineTo(X(q[0]), Y(q[1])); }, rgba(C.stream, .55), R * .011 * Math.min(p[2], q[2]) + 1); }
    const land = all(LAND);
    if (fine) stroke(g, land, C.shelf, R * .05);                        // shallow water: a lighter band along every coast
    banded(g, land, C.land, C.landD, far, C.landL, near);
    clipTo(g, land, g => { fill(g, all(SHADE), C.landD); fill(g, all(PALE), C.landL); });
    fill(g, all(SEAS), C.ocean0);
    banded(g, all([...WHITE, ...CAPS]), C.ice, C.iceD, far, '#ffffff', near);
    // clouds: pills in three passes (shadow on the ground, grey underside, white top)
    const puff = (a0, a1, b, th, col, ox, oy) => { const p = at(a0, b), q = at(a1, b), z = Math.min(p[2], q[2]); if (z > .12) fill(g, P.pill(X(p[0]) + ox, Y(p[1]) + oy, X(q[0]) + ox, Y(q[1]) + oy, th * D * R * (.4 + .6 * z)), col); };
    for (let pass = fine ? 0 : 1; pass < 3; pass++) for (const [a, b, w, v] of CLOUDS) {
      const c = a + v * t, col = [rgba(C.ink, .22), '#c4d8ff', '#ffffff'][pass], ox = [-lx * R * .03, -lx * R * .008, 0][pass], oy = [-ly * R * .03 + R * .014, -ly * R * .008, 0][pass];
      puff(c - w / 2, c + w / 2, b, 3.4, col, ox, oy); puff(c - w * .1, c + w * .42, b + 2.3, 3, col, ox, oy); puff(c - w * .4, c + w * .12, b - 2.1, 2.6, col, ox, oy);
    }
    // the night: a dark crescent in two steps, leaning to the ink colour
    const shade = n => g => { g.save(); g.translate(cx, cy); g.rotate(sun); g.moveTo(0, R * 1.01); g.arc(0, 0, R * 1.01, Math.PI / 2, 3 * Math.PI / 2); g.ellipse(0, 0, R * Math.abs(n), R * 1.01, 0, 3 * Math.PI / 2, Math.PI / 2, n > 0); g.restore(); };
    fill(g, shade(Math.min(1, night + .09)), rgba(C.ink, .3)); fill(g, shade(night), rgba(C.ink, .7));
    // city lights, only where it is night
    if (fine) for (const [a, b, sz, f, ph, first] of LIGHTS) {
      const [x, y, z] = at(a, b); if (z < .08) continue;
      const k = dark(x, y) * (.72 + .28 * Math.sin(t * f + ph)); if (k < .02) continue;
      if (first) fill(g, P.circle(X(x), Y(y), R * .015 * (.5 + .5 * z)), rgba(C.orange, .2 * k));
      fill(g, P.circle(X(x), Y(y), R * sz * (.55 + .45 * z) + .35), rgba(first ? C.cream : C.yellow, k));
    }
  });
  solid(g, P.circle(cx, cy, R), { fill: 'rgba(0,0,0,0)', rim: [lx * R * .028, ly * R * .028, rgba('#c8f4ff', .78)] });   // thin light rim on the lit side
  return { at, dark };
}

// ================================================================ the far background (shared with yorunge.js)
const FIELD = [-1500, -850, 4920, 2780];                              // wider than the frame: the field closes in as the lens pulls back
const TONES = [['#4c3ad0', .2], ['#b23fc9', .13], ['#2f6bff', .12]];  // nebula tones: violet, magenta, blue, always a step or two off the ground
// [x, y, radius, tone]. The first three sit inside the frame of this shot, the rest wait outside for the wider shots.
const NEBULAE = [[1630, 170, 300, 0], [300, 880, 280, 1], [1570, 950, 210, 2], [-520, 180, 240, 1], [2500, 560, 300, 0], [900, -420, 220, 2], [-380, 1340, 320, 0], [1100, 1620, 240, 1],
  [2700, 1500, 280, 2], [-1350, -520, 380, 0], [3300, 250, 300, 1], [-1450, 900, 300, 2], [2300, -700, 340, 0], [500, 2100, 260, 2]];
function nebula(g, x, y, r, [c, a0], i, T, dim = 1) {                 // three nested blobs that breathe, and a few specks round them
  const a = a0 * dim;
  for (let k = 0; k < 3; k++) {
    const rr = r * [1, .66, .36][k], ox = (hash(i, k) - .5) * r * .3, oy = (hash(k, i + 5) - .5) * r * .3, pts = [];
    // the outline is a circle bent by three slow waves: two, three and five lobes, the last one drifting
    for (let j = 0; j < 16; j++) { const an = j / 16 * TAU, q = rr * (1 + .17 * Math.sin(2 * an + i * 1.7 + k) + .11 * Math.sin(3 * an + i * 2.9 + k * 2) + .06 * Math.sin(5 * an + T * .35 + i + k)); pts.push([x + ox + q * Math.cos(an), y + oy + q * Math.sin(an) * .82]); }
    fill(g, P.blob(pts), rgba(c, a));
  }
  for (let j = 0; j < 7; j++) { const an = hash(i, j + 20) * TAU + T * .025, d = r * (1.05 + .5 * hash(j, i + 30)); fill(g, P.circle(x + d * Math.cos(an), y + d * Math.sin(an) * .8, r * (.025 + .05 * hash(i + j, 3))), rgba(c, a * 1.3)); }
}
// space: T = film time (so twinkle and drift never restart at a cut), far = how far out the lens is (1 = this shot at
// rest; below 1 the field closes in), ox / oy = slide in px. Three depths: nebulae nearest, then big stars, then small ones.
export function space(g, T, far = 1, ox = 0, oy = 0) {
  K.backdrop(g, C.space0, [.55, '#0a1848'], C.space1);
  const depth = (d, fn) => { const s = Math.pow(far, d); g.save(); g.translate(W / 2, H / 2); g.scale(s, s); g.translate(-W / 2 - ox * d, -H / 2 - oy * d); fn(s); g.restore(); };
  const dim = lerp(.45, 1, smooth(seg(far, .5, .66)));                 // far out the nebulae grow quiet and leave the picture to the stars
  depth(1.5, () => NEBULAE.forEach(([x, y, r, tone], i) => nebula(g, x, y, r, TONES[tone], i, T, dim)));
  depth(1, s => K.stars(g, 21, 480, T, FIELD, ['#ffffff', '#bfe8ff', '#ffd9f2', '#c9bcff'], .8 / s));
  depth(1.3, s => {
    K.stars(g, 22, 130, T, FIELD, ['#ffffff', '#9fe6ff'], 1.45 / s);
    const r = K.rng(23);
    for (let i = 0; i < 36; i++) { const x = FIELD[0] + r() * FIELD[2], y = FIELD[1] + r() * FIELD[3], tw = .5 + .5 * Math.sin(T * (1.2 + r() * 2) + r() * 9); K.sparkle(g, x, y, (7 + 9 * r()) * (.55 + .45 * tw) / s, i % 3 ? '#ffffff' : '#9fe6ff', .35 + .6 * tw); }
  });
}

// ================================================================ the shot
const HOME = { lon: 35, lat: 39 };                                    // Türkiye: where "Sen" stands
const R0 = 318, CX0 = 862, CY0 = 562;                                 // the globe at rest: radius and centre (a little left of the middle)
const Z_IN = 14;                                                      // how close the lens starts (times the resting size)
const L0 = -44, L1 = 15;                                              // "Sen" rides from 44° left of the middle to 15° right of it
const SUN_A = .22, NIGHT = .28;                                       // light from the right and a little below; the upper left third is night
// how this shot hands the Earth over: centre, radius, light angle, night. yorunge.js starts from exactly this.
export const JOIN = { x: 1240, y: 560, r: 36, sun: -2.25, night: .45 };
export const POOL = { r: 2.7, c: '#1a7ab8', a: .42 };                   // the pool of blue light the Earth sits in (radius in Earth radii)
const PAR = .08;                                                      // how much the far background follows the globe
export const SPACE_OUT = { far: Math.pow(JOIN.r / R0, .12), ox: -(JOIN.x - CX0) * PAR, oy: -(JOIN.y - CY0) * PAR };

function pin(g, x, y, k, lean) {                                      // the map pin, growing out of its tip
  if (k <= 0) return;
  g.save(); g.translate(x, y); g.rotate(lean); g.scale(k * 1.15, k * 1.15);
  fill(g, P.ellipse(0, 1, 13, 5), rgba(C.ink, .4));
  const drop = c => { c.moveTo(0, 0); c.bezierCurveTo(-7, -15, -21, -27, -21, -48); c.arc(0, -48, 21, Math.PI, 0); c.bezierCurveTo(21, -27, 7, -15, 0, 0); c.closePath(); };
  solid(g, drop, { fill: C.pink, dark: [-7, 3, C.pinkD], lite: [4, -4, C.pinkL], gloss: [[6, -62, 12, -54, 5, .6]] });
  fill(g, P.circle(0, -48, 8.5), '#ffffff');
  g.restore();
}
function popText(g, s, x, y, k, o) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); K.text(g, s, 0, 0, o); g.restore(); }
// a thick arrow along a line of points: orange underside, yellow body, cream top, a rounded head.
// flat = one colour for all of it (the arrow's shadow on the ground).
function arrow(g, pts, w, k, flat) {
  if (pts.length < 2 || k <= 0) return;
  const line = (dy, c, lw) => stroke(g, q => pts.forEach((p, i) => i ? q.lineTo(p[0], p[1] + dy) : q.moveTo(p[0], p[1] + dy)), c, lw);
  line(0, flat || C.orange, w * k);
  if (!flat) { line(-w * .14, C.yellow, w * .72 * k); line(-w * .34, C.cream, w * .2 * k); }
  const e = pts[pts.length - 1], b = pts[Math.max(0, pts.length - 3)], a = Math.atan2(e[1] - b[1], e[0] - b[0]);
  g.save(); g.translate(e[0], e[1]); g.rotate(a); g.scale(k, k);
  const head = P.poly([[w * 1.9, 0], [-w * .35, -w * 1.25], [-w * .35, w * 1.25]], w * .3);
  if (flat) fill(g, head, flat); else solid(g, head, { fill: C.yellow, dark: [0, w * .32, C.orange], lite: [0, -w * .2, C.cream] });
  g.restore();
}

export function draw(g, t, u) {
  K.pal.ink = C.ink; K.pal.glow = '#fff6c9';
  // ---- beats, in seconds of this shot. They hang on the shot's length and on the narrator's line, never on bare numbers.
  const SAY = u.say[0];                       // "Altındaki gezegen dönüyor: saatte bin üç yüz kilometre."
  const IN = .5;                              // 0 .. IN: the lens pulls back from the window light until the whole globe is in frame
  const COVER = .36;                          // 0 .. COVER: the cream the room scene ended on closes onto that window light
  const PIN = Math.max(IN, SAY) + .1;         // the "Sen" pin lands as the line begins
  const NUM = SAY + 2.45;                     // "... saatte bin üç yüz kilometre": the arrow, then the number
  const OUT = u.dur - .45;                    // OUT .. end: the lens flies back toward the orbit shot
  const OFF = OUT - .18;                      // labels leave just before that
  const gone = d => 1 - ein(seg(t, OFF + d, OFF + d + .1));

  // ---- the planet turns
  const lon = HOME.lon - lerp(L0, L1, t / u.dur), at = viewOf(lon), hp = at(HOME.lon, HOME.lat);
  // ---- camera: a fast pull-back that eases out, a slow pull while the line is spoken, a fast pull-back that eases in
  const e = eout(seg(t, 0, IN)), k = Math.pow(seg(t, OUT, u.dur), 1.8);
  const Rr = R0 * lerp(1.03, .955, t / u.dur), rest = [CX0 - 7 * t, CY0 - 1.2 * t], s = JOIN.r / Rr, sk = Math.pow(s, k);
  const R = Rr * Math.pow(Z_IN, 1 - e) * sk;
  // opening: the window light starts in the middle of the frame and slides to its place on the globe
  let cx = lerp(W / 2, rest[0] + Rr * hp[0], e) - R * hp[0], cy = lerp(H / 2 + 10, rest[1] + Rr * hp[1], e) - R * hp[1];
  // ending: a plain zoom out about the one point of the frame that puts the Earth on JOIN
  const vx = (JOIN.x - s * rest[0]) / (1 - s), vy = (JOIN.y - s * rest[1]) / (1 - s);
  cx = vx + (cx - vx) * sk; cy = vy + (cy - vy) * sk;
  // on the way out the lens also swings round to the side the Sun will be on in the next shot
  const swing = eio(seg(t, OUT, u.dur)), sun = lerp(SUN_A, JOIN.sun, swing), night = lerp(NIGHT, JOIN.night, swing);

  // ---- far: space, the Moon
  space(g, u.T, Math.pow(R / R0, .12), -(cx - CX0) * PAR, -(cy - CY0) * PAR);
  glow(g, cx, cy, R * POOL.r, POOL.c, POOL.a);                          // the middle of the frame is lit
  const ma = 3.64 + .02 * t, mx = cx + R * 2.1 * Math.cos(ma), my = cy + R * 2.1 * Math.sin(ma), mr = R * .095;
  glow(g, mx, my, mr * 4.5, C.cream, .36);
  solid(g, P.circle(mx, my, mr), { fill: C.cream, dark: [-Math.cos(sun) * mr * .42, -Math.sin(sun) * mr * .42, '#c9b9c0'], lite: [Math.cos(sun) * mr * .14, Math.sin(sun) * mr * .14, '#ffffff'] });
  fill(g, P.circle(mx + mr * .25, my - mr * .3, mr * .2), '#e6d9a8'); fill(g, P.circle(mx + mr * .38, my + mr * .32, mr * .13), '#e6d9a8'); fill(g, P.circle(mx - mr * .1, my + mr * .1, mr * .1), '#e6d9a8');

  // ---- the Earth
  const { dark } = globe(g, cx, cy, R, { lon, sun, night, t });
  const hx = cx + R * hp[0], hy = cy + R * hp[1], dusk = dark(hp[0], hp[1]);  // "Sen": the place on screen, and how dark it is there (0 = day, 1 = night)
  // your window: one warm light. It is the whole picture in the first frames and the pin's foot afterwards.
  const tw = .8 + .2 * Math.sin(t * 9);
  glow(g, hx, hy, R * .075 * tw, C.yellow, .9 * dusk); glow(g, hx, hy, R * .03, '#ffffff', .8 * dusk);
  fill(g, P.circle(hx, hy, R * .0062 + 1), rgba(C.cream, .35 + .65 * dusk));
  K.sparkle(g, hx, hy, R * .034 * tw, '#fff6c9', .9 * dusk * (1 - K.pop(t, PIN, .2, 0)));

  // ---- the arrow along the pin's latitude: it runs ahead of the pin, the way the ground moves
  const grow = eout(seg(t, NUM, NUM + .4)) * gone(.04), a0 = HOME.lon + 9, a1 = a0 + 44 * grow, pts = [];
  for (let i = 0; i <= 16; i++) { const p = at(lerp(a0, a1, i / 16), HOME.lat); if (p[2] > .1) pts.push([cx + R * p[0], cy + R * p[1]]); }
  if (grow > .02) {
    const thick = Math.min(1, grow * 3);
    arrow(g, pts.map(p => [p[0] - R * .012, p[1] + R * .03]), 18, thick, rgba(C.ink, .3));     // its shadow on the ground
    arrow(g, pts.map(p => [p[0], p[1] - R * .02]), 18, thick);
  }
  // ---- the pin and its tag
  const kp = K.pop(t, PIN) * gone(.08), lean = Math.atan2(hp[0], -hp[1]) * .5;
  pin(g, hx, hy, kp, lean);
  K.tag(g, 'Sen', hx + Math.sin(lean) * 66, hy - Math.cos(lean) * 66 - 58, { size: 32, bg: C.pink, k: K.pop(t, PIN + .08) * gone(.06) });
  // ---- the number, to the right of the globe, and what it is the speed of
  const nx = cx + R * 1.26, ny = cy - R * .38;
  K.tag(g, `${K.num(1300)} km/sa`, nx, ny, { size: 64, bg: C.yellow, fg: C.ink, align: 'left', tip: 'l', weight: 800, k: K.pop(t, NUM + .05) * gone(.02) });   // a speed: yellow plate, dark text, in every scene
  popText(g, 'Türkiye’nin enleminde', nx + 6, ny + 88, K.pop(t, NUM + .16) * gone(0), { size: 36, weight: 600, fill: '#d5d6ff', align: 'left' });
  // ---- the join from the room: the frame starts as the flat cream of the Moon; it closes to a point on your window light
  const cover = 1 - smooth(seg(t, 0, COVER));
  if (cover >= 1) { g.fillStyle = C.cream; g.fillRect(0, 0, W, H); }
  else if (cover > 0) {
    const far = Math.max(Math.hypot(hx, hy), Math.hypot(W - hx, hy), Math.hypot(hx, H - hy), Math.hypot(W - hx, H - hy)) + 60, r = far * cover;
    fill(g, P.circle(hx, hy, r + 46 * Math.min(1, cover * 5)), C.yellow); fill(g, P.circle(hx, hy, r), C.cream);          // a yellow lip round the cream, as at every cream join
  }
  return { vig: .42 * (1 - cover), vigColor: '#04021a' };
}
