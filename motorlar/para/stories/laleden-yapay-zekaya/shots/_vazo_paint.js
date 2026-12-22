// _vazo_paint.js : painters for s08b_vazolar (a still life that is secretly a chart: four glass vases on a night
// windowsill, left to right = Kasım 1636 .. Şubat 1637, the tulip in each one taller than the last).
// World: sill top at y = 0, vases at z = 0, the window wall at z = -1, the room wall at z = .7. Painters get a mapper M.
import { rng, mix, lerp, clamp01 } from '/engine/src/layer.js';
import { PAL, FONTS, hangTag } from '/engine/src/kit.js';

export const OUTL = '#141018';
export const HV = .9;                                        // vase height (rims line up: the stems compare)
const sst = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// four vessels: profile r(u) (half width, u = y / HV), water line (u), stem lean, bud look
export const VASES = [
  { x: -1.95, r: u => .19 + .012 * u + .025 * sst(.9, 1, u), wl: .62, lean: -.05, bud: 'red', month: 'KASIM', year: '1636' },
  { x: -.65, r: u => .085 + .2 * Math.exp(-(((u - .25) / .28) ** 2)) + .045 * sst(.88, 1, u), wl: .42, lean: .035, bud: 'red', month: 'ARALIK', year: '1636' },
  { x: .65, r: u => u < .05 ? .17 : .095 + .19 * ((u - .05) / .95) ** 1.6, wl: .6, lean: -.03, bud: 'flame', month: 'OCAK', year: '1637' },
  { x: 1.95, r: u => .165 + .065 * Math.sin(Math.PI * u) ** 1.4 + .035 * sst(.86, 1, u), wl: .62, lean: .06, bud: 'gold', month: 'ŞUBAT', year: '1637' },
];
export const mapper = (x0, y1, p) => ({ X: x => (x - x0) * p, Y: y => (y1 - y) * p, S: v => v * p });

// ------------------------------------------------------------------ night outside: sky, moon glow, Haarlem roofs in snow
export function paintNight(g, w, h, M) {
  const R = rng(23);
  const gr = g.createLinearGradient(0, M.Y(9), 0, M.Y(-1)); gr.addColorStop(0, '#060912'); gr.addColorStop(.55, '#111a33'); gr.addColorStop(.85, '#1f2d52'); gr.addColorStop(1, '#25355c');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 300; i++) { const x = R() * w, y = R() * M.Y(1.5), a = .2 + R() * .7; g.fillStyle = `rgba(230,238,255,${a})`; g.beginPath(); g.arc(x, y, R() < .05 ? 2.2 : .8 + R(), 0, 7); g.fill(); }
  const mx = M.X(-4.6), my = M.Y(5.6), hg = g.createRadialGradient(mx, my, 0, mx, my, M.S(4)); hg.addColorStop(0, 'rgba(180,200,255,.32)'); hg.addColorStop(.25, 'rgba(130,160,230,.1)'); hg.addColorStop(1, 'rgba(90,110,190,0)');
  g.fillStyle = hg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(mx, my, M.S(.42), 0, 7); g.fill();
  // roofs: stepped gables with snow, a few dim warm windows
  const sil = '#0b0f1d';
  let x = -9;
  while (x < 9) {
    const wv = .9 + R() * .9, hv = .6 + R() * 1.3, base = -1, top = .2 + hv, steps = 2 + Math.floor(R() * 3), ridge = top + .5 + R() * .4;
    g.fillStyle = sil; g.beginPath(); g.moveTo(M.X(x), M.Y(base)); g.lineTo(M.X(x), M.Y(top));
    for (let s = 0; s < steps; s++) { const k = (s + 1) / steps; const xl = lerp(x, x + wv / 2 - .1, k), yy = lerp(top, ridge, k); g.lineTo(M.X(xl - wv / steps * .25), M.Y(lerp(top, ridge, s / steps))); g.lineTo(M.X(xl - wv / steps * .25), M.Y(yy)); g.lineTo(M.X(xl), M.Y(yy)); }
    for (let s = steps - 1; s >= 0; s--) { const k = (s + 1) / steps; const xr = lerp(x + wv, x + wv / 2 + .1, k), yy = lerp(top, ridge, k); g.lineTo(M.X(xr), M.Y(yy)); g.lineTo(M.X(xr + wv / steps * .25), M.Y(yy)); g.lineTo(M.X(xr + wv / steps * .25), M.Y(lerp(top, ridge, s / steps))); }
    g.lineTo(M.X(x + wv), M.Y(top)); g.lineTo(M.X(x + wv), M.Y(base)); g.closePath(); g.fill();
    // snow on the steps
    g.strokeStyle = 'rgba(190,205,235,.55)'; g.lineWidth = M.S(.035);
    for (let s = 0; s < steps; s++) { const k = (s + 1) / steps, yy = lerp(top, ridge, k), xl = lerp(x, x + wv / 2 - .1, k), xr = lerp(x + wv, x + wv / 2 + .1, k);
      g.beginPath(); g.moveTo(M.X(xl - wv / steps * .25), M.Y(yy)); g.lineTo(M.X(xl), M.Y(yy)); g.stroke(); g.beginPath(); g.moveTo(M.X(xr), M.Y(yy)); g.lineTo(M.X(xr + wv / steps * .25), M.Y(yy)); g.stroke(); }
    if (R() < .55) { const wx = x + wv * (.3 + R() * .4), wy = top - .35 - R() * .4; g.save(); g.globalCompositeOperation = 'lighter';
      const wg = g.createRadialGradient(M.X(wx), M.Y(wy), 0, M.X(wx), M.Y(wy), M.S(.35)); wg.addColorStop(0, 'rgba(255,180,90,.3)'); wg.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = wg; g.fillRect(M.X(wx - .4), M.Y(wy + .4), M.S(.8), M.S(.8)); g.restore();
      g.fillStyle = '#e8a85a'; g.fillRect(M.X(wx - .06), M.Y(wy + .09), M.S(.12), M.S(.18)); }
    x += wv + .05 + R() * .3;
  }
}

// ------------------------------------------------------------------ the window wall (z = -1): plaster, a cross window, leaded panes, frost
// card spans x [-3.45, 3.45], y [0, 4.6]; panes are left clear so the night card shows through
export const WIN = { x0: -2.95, x1: 2.95, y0: .14, y1: 4.32, mull: .14, trans: 2.95, frame: .16 };
export function paintWindow(g, w, h, M) {
  const R = rng(8);
  // plaster around the opening
  const pg = g.createLinearGradient(0, 0, w, 0); pg.addColorStop(0, '#221c1b'); pg.addColorStop(.5, '#2a2322'); pg.addColorStop(1, '#2e2420');
  g.fillStyle = pg; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 120; i++) { const x = R() * w, y = R() * h, r = M.S(.1 + R() * .3); const gg = g.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, R() < .5 ? 'rgba(90,75,65,.08)' : 'rgba(0,0,0,.12)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gg; g.fillRect(x - r, y - r, r * 2, r * 2); }
  // opening: clear
  const { x0, x1, y0, y1, mull, trans, frame } = WIN;
  g.clearRect(M.X(x0), M.Y(y1), M.S(x1 - x0), M.S(y1 - y0));
  // lights (4 openings of the cross window): faint glass tint, leaded panes, frost
  const lights = [[x0 + frame, -mull / 2, y0 + frame, trans - mull / 2], [mull / 2, x1 - frame, y0 + frame, trans - mull / 2], [x0 + frame, -mull / 2, trans + mull / 2, y1 - frame], [mull / 2, x1 - frame, trans + mull / 2, y1 - frame]];
  lights.forEach(([a, b, c, d], li) => { const fk = li < 2 ? 1 : .45;
    const X0 = M.X(a), X1 = M.X(b), Y0 = M.Y(d), Y1 = M.Y(c);
    g.fillStyle = 'rgba(140,170,220,.07)'; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    // diagonal sheen on the glass
    g.save(); g.beginPath(); g.rect(X0, Y0, X1 - X0, Y1 - Y0); g.clip();
    const sg = g.createLinearGradient(X0, Y0, X1, Y1); sg.addColorStop(.2, 'rgba(200,220,255,0)'); sg.addColorStop(.32, 'rgba(200,220,255,.07)'); sg.addColorStop(.38, 'rgba(200,220,255,0)'); sg.addColorStop(.62, 'rgba(200,220,255,0)'); sg.addColorStop(.66, 'rgba(200,220,255,.05)'); sg.addColorStop(.7, 'rgba(200,220,255,0)');
    g.fillStyle = sg; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    // frost: fern crystals growing from the bottom and the corners
    for (let i = 0; i < 26; i++) { const corner = R(); let sx, sy, ang;
      if (corner < .55) { sx = lerp(X0, X1, R()); sy = Y1; ang = -Math.PI / 2 + (R() - .5) * 1.2; } else if (corner < .78) { sx = X0; sy = lerp(Y0, Y1, .5 + R() * .5); ang = -(R() * .9); } else { sx = X1; sy = lerp(Y0, Y1, .5 + R() * .5); ang = -Math.PI + R() * .9; }
      fern(g, R, sx, sy, ang, M.S(.18 + R() * .45) * (li < 2 ? 1 : .7), 3, fk); }
    const fg = g.createLinearGradient(0, Y1, 0, Y1 - M.S(.7)); fg.addColorStop(0, `rgba(215,230,255,${.35 * fk})`); fg.addColorStop(1, 'rgba(215,230,255,0)'); g.fillStyle = fg; g.fillRect(X0, Y1 - M.S(.7), X1 - X0, M.S(.7));
    g.restore();
    // lead cames: 3 x 4 small panes
    g.strokeStyle = '#0c0a0e'; g.lineWidth = M.S(.022);
    for (let i = 1; i < 3; i++) { const x = lerp(X0, X1, i / 3); g.beginPath(); g.moveTo(x, Y0); g.lineTo(x, Y1); g.stroke(); }
    for (let j = 1; j < 4; j++) { const y = lerp(Y0, Y1, j / 4); g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
    g.strokeStyle = 'rgba(150,160,190,.25)'; g.lineWidth = M.S(.006);
    for (let i = 1; i < 3; i++) { const x = lerp(X0, X1, i / 3) - M.S(.008); g.beginPath(); g.moveTo(x, Y0); g.lineTo(x, Y1); g.stroke(); }
    for (let j = 1; j < 4; j++) { const y = lerp(Y0, Y1, j / 4) - M.S(.008); g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
  });
  // wooden frame + cross (kruiskozijn): gradient, outline, cold edge from the night
  const wood = (a, b, c, d) => { const X0 = M.X(a), X1 = M.X(b), Y0 = M.Y(d), Y1 = M.Y(c);
    const gg = g.createLinearGradient(X0, Y0, X1, Y1); gg.addColorStop(0, '#4a3424'); gg.addColorStop(1, '#2c1d13'); g.fillStyle = gg; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    g.strokeStyle = OUTL; g.lineWidth = M.S(.02); g.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); };
  wood(x0, x0 + frame, y0, y1); wood(x1 - frame, x1, y0, y1); wood(x0, x1, y1 - frame, y1); wood(x0, x1, y0, y0 + frame);
  wood(-mull / 2, mull / 2, y0, y1); wood(x0, x1, trans - mull / 2, trans + mull / 2);
  g.strokeStyle = 'rgba(150,170,220,.35)'; g.lineWidth = M.S(.012);
  for (const x of [x0 + frame, mull / 2]) { g.beginPath(); g.moveTo(M.X(x), M.Y(y1 - frame)); g.lineTo(M.X(x), M.Y(y0 + frame)); g.stroke(); }
  // a little snow lodged on the transom and the bottom rail
  for (const yy of [trans + mull / 2, y0 + frame]) { g.fillStyle = 'rgba(225,235,255,.75)'; g.beginPath(); g.moveTo(M.X(x0 + frame), M.Y(yy));
    for (let i = 0; i <= 30; i++) { const xx = lerp(x0 + frame, x1 - frame, i / 30); if (Math.abs(xx) < mull / 2) { g.lineTo(M.X(xx), M.Y(yy)); continue; } g.lineTo(M.X(xx), M.Y(yy + .025 + .02 * Math.sin(i * 1.7))); }
    g.lineTo(M.X(x1 - frame), M.Y(yy)); g.closePath(); g.fill(); }
  // deep reveal shadow at the top of the opening
  const rs = g.createLinearGradient(0, M.Y(4.6), 0, M.Y(3.6)); rs.addColorStop(0, 'rgba(0,0,0,.6)'); rs.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rs; g.fillRect(0, 0, w, M.Y(3.6));
}
function fern(g, R, x, y, a, L, d, k = 1) {
  const x1 = x + Math.cos(a) * L, y1 = y + Math.sin(a) * L;
  g.strokeStyle = `rgba(220,232,255,${(.16 + d * .07) * k})`; g.lineWidth = Math.max(1, d * .9); g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke();
  if (d > 0) for (let i = 1; i <= 4; i++) { const kk = i / 5, px = lerp(x, x1, kk), py = lerp(y, y1, kk); fern(g, R, px, py, a + .7, L * .35 * (1 - kk * .5), d - 1, k); fern(g, R, px, py, a - .7, L * .35 * (1 - kk * .5), d - 1, k); }
}

// ------------------------------------------------------------------ sill top (flat; canvas top = window side). x [-3.45, 3.45], z [-1, .75]
export function paintSill(g, w, h, Wd, D) {
  const R = rng(41), px = w / Wd;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2a20'); gr.addColorStop(1, '#4a3020'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // boards along x
  for (let i = 0; i < 4; i++) { const y0 = h * i / 4, y1 = h * (i + 1) / 4; g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '120,80,50'},${.06 + R() * .08})`; g.fillRect(0, y0, w, y1 - y0);
    g.strokeStyle = 'rgba(15,8,4,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y1); g.lineTo(w, y1); g.stroke();
    g.strokeStyle = 'rgba(20,10,4,.22)'; g.lineWidth = 1.2; for (let j = 0; j < 7; j++) { const yy = lerp(y0, y1, R()); g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(w * .3, yy + 4, w * .6, yy - 4, w, yy + 2); g.stroke(); } }
  // cold sheen + frost dust near the glass
  const cs = g.createLinearGradient(0, 0, 0, h * .6); cs.addColorStop(0, 'rgba(120,150,215,.32)'); cs.addColorStop(1, 'rgba(120,150,215,0)'); g.fillStyle = cs; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = R() * w, y = Math.pow(R(), 3) * h * .25; g.fillStyle = `rgba(225,235,255,${.2 + R() * .5})`; g.fillRect(x, y, 2, 2); }
  // contact shadows (cast toward us: the light is the window) + a caustic in each
  for (const v of VASES) { const X = (v.x + Wd / 2) * px, Y = (0 + 1) * px, r0 = v.r(0) * px;
    const sg = g.createRadialGradient(X, Y + r0 * .6, 0, X, Y + r0 * .6, r0 * 2.4); sg.addColorStop(0, 'rgba(5,3,2,.6)'); sg.addColorStop(1, 'rgba(5,3,2,0)');
    g.fillStyle = sg; g.beginPath(); g.ellipse(X, Y + r0 * .9, r0 * 1.6, r0 * 1.7, 0, 0, 7); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; const cg = g.createRadialGradient(X + r0 * .2, Y + r0 * 1.1, 0, X + r0 * .2, Y + r0 * 1.1, r0 * .7); cg.addColorStop(0, 'rgba(170,200,255,.35)'); cg.addColorStop(1, 'rgba(170,200,255,0)');
    g.fillStyle = cg; g.beginPath(); g.ellipse(X + r0 * .2, Y + r0 * 1.1, r0 * .8, r0 * .4, 0, 0, 7); g.fill(); g.restore(); }
  // darker toward us (the room)
  const dk = g.createLinearGradient(0, h * .5, 0, h); dk.addColorStop(0, 'rgba(0,0,0,0)'); dk.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = dk; g.fillRect(0, 0, w, h);
}
// front board of the sill (the baseline). x [-3.8, 3.8], y [-.26, 0]
export function paintBoard(g, w, h, M) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7a5434'); gr.addColorStop(.18, '#5a3a24'); gr.addColorStop(1, '#2e1c10');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,220,170,.18)'; g.fillRect(0, 0, w, M.S(.02));
  g.strokeStyle = 'rgba(20,10,4,.3)'; g.lineWidth = 1.5; const R = rng(3);
  for (let j = 0; j < 5; j++) { const y = M.S(.05 + R() * .18); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 3, w * .6, y - 3, w, y + 1); g.stroke(); }
  g.strokeStyle = OUTL; g.lineWidth = M.S(.016); g.strokeRect(0, 0, w, h);
  for (const v of VASES) { const X = M.X(v.x - .42), Y = M.Y(-.06); g.fillStyle = '#1a1210'; g.beginPath(); g.arc(X, Y, M.S(.022), 0, 7); g.fill(); g.fillStyle = 'rgba(255,220,180,.5)'; g.beginPath(); g.arc(X - M.S(.006), Y - M.S(.006), M.S(.008), 0, 7); g.fill(); }
}
// the room wall around the recess (z = .7), with the recess cut out. x [-7, 7], y [-4, 6]
export function paintRoomWall(g, w, h, M) {
  const R = rng(19);
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#1a1514'); gr.addColorStop(.6, '#231b18'); gr.addColorStop(1, '#2a1e18'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * h, r = M.S(.2 + R() * .5); const gg = g.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, R() < .5 ? 'rgba(80,65,55,.07)' : 'rgba(0,0,0,.1)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gg; g.fillRect(x - r, y - r, r * 2, r * 2); }
  // wainscot under the sill
  const wy = -1.0; g.fillStyle = 'rgba(60,38,24,.55)'; g.fillRect(0, M.Y(wy), w, h - M.Y(wy)); g.fillStyle = 'rgba(255,210,160,.08)'; g.fillRect(0, M.Y(wy), w, M.S(.03));
  g.clearRect(M.X(-3.45), M.Y(4.6), M.S(6.9), M.S(4.6));
  g.strokeStyle = OUTL; g.lineWidth = M.S(.03); g.strokeRect(M.X(-3.45), M.Y(4.6), M.S(6.9), M.S(4.6));
}
// recess side wall (plaster), canvas x = depth (0 front .. 1 back); side -1 = left reveal
export function paintReveal(g, w, h, side) {
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#2a2220'); gr.addColorStop(1, side < 0 ? '#1c1718' : '#241c19');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const cg = g.createLinearGradient(side < 0 ? w : 0, 0, side < 0 ? 0 : w, 0); cg.addColorStop(0, 'rgba(110,140,210,.16)'); cg.addColorStop(1, 'rgba(110,140,210,0)'); g.fillStyle = cg; g.fillRect(0, 0, w, h);
  const sh = g.createLinearGradient(0, 0, 0, h * .25); sh.addColorStop(0, 'rgba(0,0,0,.5)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 0, w, h);
}
// heavy curtain with folds and a tie-back (foreground, out of focus). side -1 left
export function paintCurtain(g, w, h, side) {
  const R = rng(side < 0 ? 5 : 9), n = 7;
  const tieY = h * .58, waist = .55;
  const xAt = (k, y) => { const pinch = y > tieY * .3 ? 1 - (1 - waist) * Math.exp(-(((y - tieY) / (h * .22)) ** 2)) : 1; const x = k * w * pinch; return side < 0 ? x : w - x; };
  for (let i = 0; i < n; i++) {
    const k0 = i / n, k1 = (i + 1) / n;
    g.beginPath(); for (let j = 0; j <= 30; j++) { const y = h * j / 30; g.lineTo(xAt(k0, y), y); } for (let j = 30; j >= 0; j--) { const y = h * j / 30; g.lineTo(xAt(k1, y), y); } g.closePath();
    const xa = xAt(k0, h * .2), xb = xAt(k1, h * .2), gr = g.createLinearGradient(xa, 0, xb, 0);
    const light = .55 + R() * .45; gr.addColorStop(0, '#1c0607'); gr.addColorStop(.5, mix('#3a0c0c', '#7a2420', light)); gr.addColorStop(1, '#1c0607');
    g.fillStyle = gr; g.fill();
  }
  // warm sheen on the edge that faces the room light
  const eg = g.createLinearGradient(side < 0 ? xAt(1, 0) - w * .15 : xAt(1, 0) + w * .15, 0, xAt(1, 0), 0); eg.addColorStop(0, 'rgba(255,170,90,0)'); eg.addColorStop(1, 'rgba(255,170,90,.18)');
  g.fillStyle = eg; g.fillRect(0, 0, w, h);
  // tie-back with a gold tassel
  g.strokeStyle = '#b8892e'; g.lineWidth = w * .05; g.beginPath(); g.moveTo(xAt(0, tieY), tieY); g.quadraticCurveTo((xAt(0, tieY) + xAt(1, tieY)) / 2, tieY + h * .03, xAt(1, tieY), tieY); g.stroke();
  const tx = xAt(1, tieY) - side * w * .04; g.fillStyle = '#c99a3a'; g.beginPath(); g.moveTo(tx, tieY); g.lineTo(tx - w * .06, tieY + h * .08); g.lineTo(tx + w * .06, tieY + h * .08); g.closePath(); g.fill();
}

// ------------------------------------------------------------------ props
// inkpot + quill (card x [-.35, .35], y [0, 1.0])
export function paintInk(g, w, h, M) {
  // quill first (behind the pot)
  g.save(); g.translate(M.X(.02), M.Y(.25)); g.rotate(.32);
  const S = M.S(1); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-.1 * S, -.25 * S, -.09 * S, -.6 * S, .01 * S, -.78 * S); g.bezierCurveTo(.08 * S, -.55 * S, .07 * S, -.2 * S, 0, 0);
  const fg = g.createLinearGradient(-.1 * S, 0, .08 * S, 0); fg.addColorStop(0, '#cfc6b4'); fg.addColorStop(1, '#f2ecdf'); g.fillStyle = fg; g.fill(); g.strokeStyle = OUTL; g.lineWidth = .014 * S; g.stroke();
  g.strokeStyle = 'rgba(120,110,95,.6)'; g.lineWidth = .006 * S; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-.02 * S, -.4 * S, .01 * S, -.76 * S); g.stroke();
  for (let i = 1; i < 9; i++) { const y = -i * .08 * S; g.beginPath(); g.moveTo(-.005 * S, y); g.lineTo(-.06 * S, y + .03 * S); g.stroke(); }
  g.restore();
  // pot
  const X = M.X(0), Y0 = M.Y(0), Y1 = M.Y(.24), r = M.S(.16);
  g.beginPath(); g.moveTo(X - r, Y0); g.bezierCurveTo(X - r * 1.15, Y0 - (Y0 - Y1) * .6, X - r * .55, Y1, X - r * .45, Y1); g.lineTo(X + r * .45, Y1); g.bezierCurveTo(X + r * .55, Y1, X + r * 1.15, Y0 - (Y0 - Y1) * .6, X + r, Y0); g.closePath();
  const pg = g.createLinearGradient(X - r, 0, X + r, 0); pg.addColorStop(0, '#0f1420'); pg.addColorStop(.6, '#2a3248'); pg.addColorStop(1, '#4a5a7a'); g.fillStyle = pg; g.fill(); g.strokeStyle = OUTL; g.lineWidth = M.S(.016); g.stroke();
  g.fillStyle = 'rgba(200,220,255,.45)'; g.beginPath(); g.ellipse(X - r * .45, Y0 - (Y0 - Y1) * .5, r * .08, r * .3, 0, 0, 7); g.fill();
  g.fillStyle = '#0a0c12'; g.beginPath(); g.ellipse(X, Y1, r * .45, r * .1, 0, 0, 7); g.fill();
}
// rolled contract with a red wax seal and a ribbon, lying on the sill (card x [-.5, .5], y [0, .4])
export function paintScroll(g, w, h, M) {
  // a flat folded paper under it
  g.beginPath(); g.moveTo(M.X(-.48), M.Y(0)); g.lineTo(M.X(.42), M.Y(0)); g.lineTo(M.X(.36), M.Y(.05)); g.lineTo(M.X(-.42), M.Y(.05)); g.closePath(); g.fillStyle = '#b8a47e'; g.fill(); g.strokeStyle = OUTL; g.lineWidth = M.S(.012); g.stroke();
  const y = .14, r = .09, x0 = -.4, x1 = .38;
  const pg = g.createLinearGradient(0, M.Y(y + r), 0, M.Y(y - r)); pg.addColorStop(0, '#f1e4c6'); pg.addColorStop(.5, '#e2cfa6'); pg.addColorStop(1, '#a88e64');
  g.beginPath(); g.moveTo(M.X(x0), M.Y(y + r)); g.lineTo(M.X(x1), M.Y(y + r)); g.lineTo(M.X(x1), M.Y(y - r)); g.lineTo(M.X(x0), M.Y(y - r)); g.closePath(); g.fillStyle = pg; g.fill(); g.strokeStyle = OUTL; g.lineWidth = M.S(.014); g.stroke();
  // roll end (spiral)
  g.fillStyle = '#e8d8b4'; g.beginPath(); g.ellipse(M.X(x1), M.Y(y), M.S(.035), M.S(r), 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(120,90,50,.7)'; g.lineWidth = M.S(.006); g.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 5, rr = r * (1 - i / 44); g.lineTo(M.X(x1 + Math.cos(a) * rr * .35), M.Y(y + Math.sin(a) * rr)); } g.stroke();
  // ribbon + seal
  g.fillStyle = '#7e1d18'; g.fillRect(M.X(-.06), M.Y(y + r + .005), M.S(.05), M.S(r * 2 + .01));
  g.beginPath(); g.moveTo(M.X(-.04), M.Y(y - r)); g.lineTo(M.X(-.12), M.Y(y - r - .06)); g.lineTo(M.X(-.08), M.Y(y - r - .07)); g.lineTo(M.X(-.03), M.Y(y - r - .02)); g.fill();
  g.fillStyle = '#a8231d'; g.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2, rr = .055 + (i % 2) * .008; g.lineTo(M.X(.02 + Math.cos(a) * rr), M.Y(y + Math.sin(a) * rr)); } g.fill();
  g.fillStyle = '#7e1712'; g.beginPath(); g.arc(M.X(.02), M.Y(y), M.S(.035), 0, 7); g.fill();
  g.fillStyle = 'rgba(255,200,180,.35)'; g.beginPath(); g.arc(M.X(.0), M.Y(y + .02), M.S(.012), 0, 7); g.fill();
  // ink lines visible on the roll
  g.strokeStyle = 'rgba(60,40,20,.35)'; g.lineWidth = M.S(.006); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(M.X(.1), M.Y(y + .04 - i * .035)); g.lineTo(M.X(.32), M.Y(y + .04 - i * .035)); g.stroke(); }
}

// ------------------------------------------------------------------ glass vases
const sil = (v, M, side) => { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([M.X(v.x + side * v.r(u)), M.Y(u * HV)]); } return pts; };
function bodyPath(g, v, M) {
  const L = sil(v, M, -1), Rr = sil(v, M, 1), r0 = v.r(0);
  g.beginPath(); g.moveTo(...L[L.length - 1]); for (let i = L.length - 1; i >= 0; i--) g.lineTo(...L[i]);
  g.ellipse(M.X(v.x), M.Y(0), M.S(r0), M.S(r0 * .2), 0, Math.PI, 0, true);
  for (let i = 0; i < Rr.length; i++) g.lineTo(...Rr[i]);
  const rt = v.r(1); g.ellipse(M.X(v.x), M.Y(HV), M.S(rt), M.S(rt * .2), 0, 0, Math.PI, true);
  g.closePath();
}
// back half: far half of the rim, inner back wall
export function vaseBack(g, w, h, v, M) {
  bodyPath(g, v, M); g.fillStyle = 'rgba(150,180,225,.05)'; g.fill();
  const rt = v.r(1); g.strokeStyle = 'rgba(200,220,250,.45)'; g.lineWidth = M.S(.012); g.beginPath(); g.ellipse(M.X(v.x), M.Y(HV), M.S(rt), M.S(rt * .2), 0, Math.PI, Math.PI * 2); g.stroke();
}
// front: tinted body, water, highlights, rim, outline
export function vaseFront(g, w, h, v, M, warm = 0) {
  const X = M.X(v.x), r = u => M.S(v.r(u)), yw = v.wl * HV;
  g.save(); bodyPath(g, v, M); g.clip();
  // body: clearer in the middle, thicker glass at the silhouette
  const r1 = r(.5), bg = g.createLinearGradient(X - r1 * 1.2, 0, X + r1 * 1.2, 0);
  bg.addColorStop(0, 'rgba(170,200,240,.34)'); bg.addColorStop(.18, 'rgba(170,200,240,.08)'); bg.addColorStop(.6, 'rgba(170,200,240,.04)'); bg.addColorStop(.9, 'rgba(170,200,240,.16)'); bg.addColorStop(1, 'rgba(170,200,240,.36)');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  // water
  const wg = g.createLinearGradient(0, M.Y(yw), 0, M.Y(0)); wg.addColorStop(0, 'rgba(120,170,215,.18)'); wg.addColorStop(1, 'rgba(70,110,160,.32)');
  g.fillStyle = wg; g.fillRect(0, M.Y(yw), w, h);
  const rw = r(v.wl); g.fillStyle = 'rgba(190,220,250,.16)'; g.beginPath(); g.ellipse(X, M.Y(yw), rw, rw * .2, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(225,240,255,.7)'; g.lineWidth = M.S(.01); g.beginPath(); g.ellipse(X, M.Y(yw), rw * .98, rw * .2, 0, 0, Math.PI); g.stroke();
  // warm reflection (the hero bud lights the right flank of its neighbours)
  if (warm > 0) { const rg = g.createLinearGradient(X, 0, X + r1 * 1.1, 0); rg.addColorStop(0, 'rgba(255,180,90,0)'); rg.addColorStop(1, `rgba(255,180,90,${.35 * warm})`); g.fillStyle = rg; g.fillRect(0, 0, w, h); }
  // thick base
  const r0 = r(0); g.fillStyle = 'rgba(200,225,255,.22)'; g.fillRect(0, M.Y(.06), w, M.S(.06));
  g.strokeStyle = 'rgba(230,242,255,.55)'; g.lineWidth = M.S(.008); g.beginPath(); g.ellipse(X, M.Y(.06), r0 * .9, r0 * .18, 0, 0, Math.PI); g.stroke();
  g.restore();
  // highlight streaks: a long sharp one on the left, a soft one on the right
  const streak = (k, a, lw, u0, u1, col) => { g.beginPath(); for (let i = 0; i <= 24; i++) { const u = lerp(u0, u1, i / 24); g.lineTo(X + k * r(u), M.Y(u * HV)); }
    g.strokeStyle = col.replace('A', a); g.lineCap = 'round'; g.lineWidth = M.S(lw); g.stroke(); };
  streak(-.62, .14, .07, .1, .9, 'rgba(235,245,255,A)');
  streak(-.6, .85, .022, .14, .86, 'rgba(250,252,255,A)');
  streak(.7, .35, .014, .2, .7, 'rgba(225,238,255,A)');
  streak(-.86, .5, .008, .05, .95, 'rgba(200,225,255,A)');
  // outline (thin: glass) + bright inner edge
  bodyPath(g, v, M); g.strokeStyle = 'rgba(14,16,28,.9)'; g.lineWidth = M.S(.016); g.stroke();
  // rim: front half bright
  const rt = r(1); g.strokeStyle = 'rgba(235,246,255,.9)'; g.lineWidth = M.S(.016); g.beginPath(); g.ellipse(X, M.Y(HV), rt, rt * .2, 0, 0, Math.PI); g.stroke();
  g.strokeStyle = 'rgba(14,16,28,.8)'; g.lineWidth = M.S(.008); g.beginPath(); g.ellipse(X, M.Y(HV), rt * 1.03, rt * .23, 0, 0, Math.PI * 2); g.stroke();
  // a glint on the rim
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(X - rt * .55, M.Y(HV) + rt * .15, M.S(.02), M.S(.008), -.3, 0, 7); g.fill();
}

// ------------------------------------------------------------------ the tulip in its vase (redrawn every frame)
//  st = { h (stem top above the sill), leaf (0..1 unfurl), lean, sway, bud size b }
export function drawStem(g, w, h, v, M, st, i) {
  const x0 = v.x, yb = .07, yw = v.wl * HV, top = st.h;
  const tx = x0 + st.lean + st.sway * (top - HV) * .6;
  const cx = x0 + st.lean * .25, cy = lerp(yb, top, .55);
  const P = s => { const a = (1 - s) ** 2, b = 2 * (1 - s) * s, c = s * s; return [a * x0 + b * cx + c * tx, a * yb + b * cy + c * top]; };
  const sw = .028;
  // leaves (behind the stem on one side, in front on the other)
  const leaf = (side, front, kl = 1, ya = HV - .14, ka = 1, grow = st.leaf) => {
    if (grow <= .01) return;
    const s0 = (ya - yb) / (top - yb), B = P(Math.max(0, Math.min(1, s0)));
    const L = kl * (.32 + .1 * i) * (.35 + .65 * grow), ang = side * ka * (.12 + .5 * grow) + st.sway * .5;
    const T = [B[0] + Math.sin(ang) * L + side * .06 * st.leaf, B[1] + Math.cos(ang) * L - .08 * st.leaf * L];
    const C = [B[0] + Math.sin(ang * .4) * L * .6, B[1] + Math.cos(ang * .4) * L * .7];
    const lw = L * (.16 + .04 * st.leaf);
    const pt = (s, off) => { const a = (1 - s) ** 2, b = 2 * (1 - s) * s, c = s * s; const px = a * B[0] + b * C[0] + c * T[0], py = a * B[1] + b * C[1] + c * T[1];
      const dx = 2 * (1 - s) * (C[0] - B[0]) + 2 * s * (T[0] - C[0]), dy = 2 * (1 - s) * (C[1] - B[1]) + 2 * s * (T[1] - C[1]), n = Math.hypot(dx, dy) || 1;
      const k = Math.sin(Math.PI * Math.min(1, s * 1.15)) * (s < .1 ? .6 + s * 4 : 1); return [M.X(px - dy / n * off * k), M.Y(py + dx / n * off * k)]; };
    g.beginPath(); for (let j = 0; j <= 20; j++) g.lineTo(...pt(j / 20, lw)); for (let j = 20; j >= 0; j--) g.lineTo(...pt(j / 20, -lw * .7)); g.closePath();
    const lg = g.createLinearGradient(M.X(B[0]), M.Y(B[1]), M.X(T[0]), M.Y(T[1])); lg.addColorStop(0, front ? '#58784a' : '#46613c'); lg.addColorStop(1, front ? '#88a874' : '#6a8a5c');
    g.fillStyle = lg; g.fill(); g.strokeStyle = OUTL; g.lineWidth = M.S(.012); g.stroke();
    g.beginPath(); for (let j = 1; j <= 18; j++) g.lineTo(...pt(j / 20, lw * .12)); g.strokeStyle = 'rgba(200,225,180,.45)'; g.lineWidth = M.S(.006); g.stroke();
  };
  const sd = i % 2 ? 1 : -1;
  leaf(sd, false, 1.12, HV - .12, .7);
  if (top > 1.75) leaf(-sd, false, .7, lerp(HV, top, .42), .75, clamp01((top - 1.75) / .5) * st.leaf);
  // stem: under water it is shifted and fattened (refraction)
  const stemPath = (s0, s1, dx, k) => { g.beginPath(); for (let j = 0; j <= 24; j++) { const p = P(lerp(s0, s1, j / 24)); g.lineTo(M.X(p[0] + dx), M.Y(p[1])); } g.lineCap = 'butt';
    g.strokeStyle = OUTL; g.lineWidth = M.S(sw * k + .016); g.stroke(); g.strokeStyle = '#5f8a45'; g.lineWidth = M.S(sw * k); g.stroke();
    g.strokeStyle = 'rgba(190,225,150,.5)'; g.lineWidth = M.S(sw * k * .25); g.beginPath(); for (let j = 0; j <= 24; j++) { const p = P(lerp(s0, s1, j / 24)); g.lineTo(M.X(p[0] + dx - sw * k * .22), M.Y(p[1])); } g.stroke(); };
  const sw0 = (yw - yb) / (top - yb);
  stemPath(0, Math.min(1, sw0), .03, 1.25);
  if (sw0 < 1) stemPath(sw0, 1, 0, 1);
  // bubbles on the drowned stem
  const R = rng(50 + i); g.strokeStyle = 'rgba(220,240,255,.7)'; g.lineWidth = 1.2;
  for (let j = 0; j < 4; j++) { const p = P(R() * sw0 * .9); g.beginPath(); g.arc(M.X(p[0] + .03 + (R() - .5) * .06), M.Y(p[1]), M.S(.008 + R() * .008), 0, 7); g.stroke(); }
  leaf(-sd, true, .86, HV - .17, 1.25);
  // bud
  const b = st.b, bh = b * 1.5, tang = Math.atan2(tx - cx, top - cy) * .6;
  g.save(); g.translate(M.X(tx), M.Y(top)); g.rotate(tang); const S = M.S(1);
  const petal = (dx, wv, hv, c0, c1, lift) => { g.beginPath(); g.moveTo(dx * S, 0); g.bezierCurveTo((dx - wv * .65) * S, -hv * .15 * S, (dx - wv * .55) * S, -hv * .8 * S, (dx + lift) * S, -hv * S);
    g.bezierCurveTo((dx + wv * .55) * S, -hv * .8 * S, (dx + wv * .65) * S, -hv * .15 * S, dx * S, 0); g.closePath();
    const pg = g.createLinearGradient(-b * S, 0, b * S, -hv * S); pg.addColorStop(0, c1); pg.addColorStop(1, c0); g.fillStyle = pg; g.fill(); g.strokeStyle = OUTL; g.lineWidth = .013 * S; g.stroke(); };
  const pal = { red: ['#e65244', '#8e2420', '#b5302a'], flame: ['#f6ead8', '#c9b49a', '#e6d6c0'], gold: ['#ffd27a', '#d0601a', '#ffb648'] }[v.bud];
  petal(0, b * .95, bh * 1.02, pal[2], pal[1], 0);                       // back petal
  petal(-b * .22, b * .78, bh * .96, pal[0], pal[1], b * .05);           // left front
  petal(b * .22, b * .78, bh * .94, pal[0], pal[1], -b * .05);           // right front
  if (v.bud !== 'red') {    // flames (broken tulips): red feathering on the petals
    g.strokeStyle = v.bud === 'gold' ? 'rgba(200,50,40,.75)' : 'rgba(190,40,40,.85)'; g.lineWidth = .012 * S; g.lineCap = 'round';
    for (let j = -3; j <= 3; j++) { g.beginPath(); g.moveTo(j * b * .1 * S, -bh * .08 * S); g.quadraticCurveTo(j * b * .16 * S, -bh * .5 * S, j * b * .07 * S, -bh * (.82 - Math.abs(j) * .05) * S); g.stroke(); }
  }
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-b * .28 * S, -bh * .5 * S, b * .07 * S, bh * .22 * S, -.15, 0, 7); g.fill();
  g.restore();
}

// kraft month tag hanging from a nail on the board. Card local: nail at canvas (ax, ay)
export function paintMonthTag(g, w, h, p, v) {
  const ax = .12 * p, ay = .05 * p;
  hangTag(g, v.month, ax + .5 * p, ay + .42 * p, { w: .98 * p, h: .5 * p, rot: v.month === 'ŞUBAT' ? .04 : -.04, ax, ay, sub: v.year, size: .19 * p });
}
export function paintFlake(g, w, h) {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(240,246,255,1)'); gr.addColorStop(.5, 'rgba(230,240,255,.8)'); gr.addColorStop(1, 'rgba(220,230,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
