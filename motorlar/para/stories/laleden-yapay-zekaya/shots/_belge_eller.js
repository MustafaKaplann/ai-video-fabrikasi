// _belge_eller.js : hands, sleeves and desk props in the puppet language (thick dark outline OUT, mitten hands,
// soft gradient fills), shared by s05 / s07 / s08a / s17. All painters work in canvas pixels.
import * as THREE from 'three';
import { OUT } from '/engine/src/kukla.js';
import { rng, mix, clamp01, lerp, FONTS } from '/engine/src/kit.js';

// v5 (after comparing with the reference: "a character's arm is just a black line"): close-up arms are drawn as
// one thick black line with stick fingers too. LINE_HANDS = false brings back the v4 sleeves + mitten hands
export const LINE_HANDS = true;
const INK = '#1b1411';
export function lineArm(g, A, B, lw) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = lw;
  const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], d = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [-(B[1] - A[1]) / (d || 1), (B[0] - A[0]) / (d || 1)];
  g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(m[0] + n[0] * d * .06, m[1] + n[1] * d * .06, ...B); g.stroke(); g.restore();
}
// stick fingers at wrist (x, y) pointing along ang; s = hand length px (same meaning as mitten's s)
export function stickHand(g, x, y, ang, s, { pose = 'open', flip = false, noThumb = false, thumbOnly = false } = {}) {
  g.save(); g.translate(x, y); g.rotate(ang); if (flip) g.scale(1, -1); g.scale(s, s);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = .1;
  const st = (...p) => { g.beginPath(); g.moveTo(0, 0); if (p.length === 4) g.quadraticCurveTo(...p); else g.lineTo(...p); g.stroke(); };
  const thumb = () => pose === 'open' ? st(.2, -.38) : st(.3, -.32, .5, -.3);
  if (!thumbOnly) {
    if (pose === 'grip') for (const yy of [-.1, .04, .18]) st(.5, yy - .3, .64, yy);            // fingers round a handle at x ~ .62
    else if (pose === 'pinch') { st(.6, .02); st(.55, .14); }                                    // under a sheet edge
    else for (const a of [-.36, -.12, .12, .36]) st(Math.cos(a) * .52, Math.sin(a) * .52);      // open
  }
  if (!noThumb || thumbOnly) thumb();
  g.restore();
}

export { OUT };
export const SKINS = ['#f9e6d4', '#ead0b4', '#f6ece2', '#d4a984', '#f0d6bc', '#a9785a'];
export const LACE = '#f4efe4';
export function shade(c, k) { const n = parseInt(c.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); }

// ---------------------------------------------------------------- sleeve: a tapered tube from A (body side) to B (wrist)
export function sleeve(g, A, B, wa, wb, col, { ow = 6, folds = 2, light = -1 } = {}) {
  if (LINE_HANDS) { lineArm(g, A, B, wb * .24); return; }
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], wm = (wa + wb) / 2 * 1.08;
  g.beginPath();
  g.moveTo(A[0] + nx * wa / 2, A[1] + ny * wa / 2);
  g.quadraticCurveTo(M[0] + nx * wm / 2, M[1] + ny * wm / 2, B[0] + nx * wb / 2, B[1] + ny * wb / 2);
  g.lineTo(B[0] - nx * wb / 2, B[1] - ny * wb / 2);
  g.quadraticCurveTo(M[0] - nx * wm / 2, M[1] - ny * wm / 2, A[0] - nx * wa / 2, A[1] - ny * wa / 2);
  g.closePath();
  const gr = g.createLinearGradient(M[0] + nx * wm / 2 * light, M[1] + ny * wm / 2 * light, M[0] - nx * wm / 2 * light, M[1] - ny * wm / 2 * light);
  gr.addColorStop(0, shade(col, 1.35)); gr.addColorStop(.45, col); gr.addColorStop(1, shade(col, .62));
  g.fillStyle = gr; g.fill();
  g.lineJoin = 'round'; g.lineWidth = ow; g.strokeStyle = OUT; g.stroke();
  // folds: soft darker creases across the sleeve
  g.save(); g.clip();
  g.strokeStyle = shade(col, .55); g.lineWidth = ow * .55; g.lineCap = 'round';
  for (let i = 0; i < folds; i++) {
    const k = .35 + i * .28, c = [lerp(A[0], B[0], k), lerp(A[1], B[1], k)], w = lerp(wa, wb, k) * .42;
    g.beginPath(); g.moveTo(c[0] + nx * w, c[1] + ny * w); g.quadraticCurveTo(c[0] + dx / L * w * .35, c[1] + dy / L * w * .35, c[0] - nx * w * .2, c[1] - ny * w * .2); g.stroke();
  }
  g.restore();
}
// lace cuff at the wrist B, the arm pointing along ang (radians). w = sleeve width at the wrist
export function laceCuff(g, B, ang, w, { ow = 5, col = LACE, len = .7, flare = 1.6, n = 5 } = {}) {
  if (LINE_HANDS) return;
  g.save(); g.translate(B[0], B[1]); g.rotate(ang); g.lineJoin = 'round';
  const l = w * len, h0 = w * .5, h1 = w * .5 * flare, x0 = -l * .35, x1 = l * .45;
  // ruffle: band from inside the sleeve, flaring out, with round scallops on the hand side
  g.beginPath(); g.moveTo(x0, -h0); g.quadraticCurveTo(l * .1, -h0 * 1.05, x1, -h1);
  for (let i = 0; i < n; i++) { const ya = -h1 + 2 * h1 * i / n, yb = -h1 + 2 * h1 * (i + 1) / n, r = (yb - ya) / 2; g.arc(x1 - r * .2, (ya + yb) / 2, r, -Math.PI / 2, Math.PI / 2); }
  g.quadraticCurveTo(l * .1, h0 * 1.05, x0, h0); g.closePath();
  const gr = g.createLinearGradient(0, -h1, 0, h1); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.55, col); gr.addColorStop(1, shade(col, .74));
  g.fillStyle = gr; g.fill(); g.lineWidth = ow * .85; g.strokeStyle = OUT; g.stroke();
  // pleats + lace holes
  g.save(); g.clip(); g.strokeStyle = 'rgba(27,20,17,.32)'; g.lineWidth = ow * .4; g.lineCap = 'round';
  for (let i = 1; i < n; i++) { const y = -h1 + 2 * h1 * i / n; g.beginPath(); g.moveTo(x0 + l * .15, y * h0 / h1 * .9); g.lineTo(x1 - l * .02, y); g.stroke(); }
  g.fillStyle = 'rgba(27,20,17,.25)'; for (let i = 0; i < n; i++) { const y = -h1 + 2 * h1 * (i + .5) / n; g.beginPath(); g.arc(x1 + l * .05, y, ow * .32, 0, 7); g.fill(); }
  g.restore(); g.restore();
}
// plain cuff (no lace): a folded band
export function plainCuff(g, B, ang, w, col, { ow = 5 } = {}) {
  if (LINE_HANDS) return;
  g.save(); g.translate(B[0], B[1]); g.rotate(ang);
  const l = w * .32, h = w * .56;
  g.beginPath(); g.roundRect(-l * .5, -h, l * 1.1, h * 2, l * .25);
  g.fillStyle = col; g.fill(); g.lineWidth = ow * .8; g.strokeStyle = OUT; g.stroke();
  g.restore();
}

// ---------------------------------------------------------------- mitten hand
// wrist at (x, y), pointing along ang; s = palm length (wrist to fingertip) in px. Thumb on the -y side ("top") unless flip.
// pose: 'open' flat hand | 'grip' fingers closed round something at x ~ .62 s | 'pinch' holding a sheet edge (thumb on top)
export function mitten(g, x, y, ang, s, skin, { pose = 'open', flip = false, ow, noThumb = false, thumbOnly = false, light = 1 } = {}) {
  if (LINE_HANDS) { stickHand(g, x, y, ang, s, { pose, flip, noThumb, thumbOnly }); return; }
  ow = ow ?? s * .085;
  g.save(); g.translate(x, y); g.rotate(ang); if (flip) g.scale(1, -1); g.scale(s, s); const o = ow / s;
  g.lineJoin = 'round'; g.lineCap = 'round';
  const fill = () => { const gr = g.createLinearGradient(0, -.4, .2, .4); gr.addColorStop(0, shade(skin, 1.08)); gr.addColorStop(.55, skin); gr.addColorStop(1, shade(skin, .8)); return gr; };
  const thumb = () => {
    let a, b;
    if (pose === 'grip') { a = [.3, -.22]; b = [.72, -.3]; }
    else if (pose === 'pinch') { a = [.3, -.2]; b = [.66, -.25]; }
    else { a = [.24, -.2]; b = [.56, -.5]; }
    const tw = pose === 'pinch' ? .21 : .25;
    g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.strokeStyle = OUT; g.lineWidth = tw + o * 2; g.stroke();
    g.strokeStyle = shade(skin, 1.04); g.lineWidth = tw; g.stroke();
  };
  if (thumbOnly) { thumb(); g.restore(); return; }
  if (!noThumb && pose === 'open') thumb();
  g.beginPath();
  if (pose === 'grip') { g.moveTo(-.05, -.3); g.lineTo(.48, -.33); g.quadraticCurveTo(.86, -.34, .86, -.02); g.quadraticCurveTo(.86, .32, .5, .31); g.lineTo(-.05, .3); }
  else if (pose === 'pinch') { g.moveTo(-.05, -.3); g.lineTo(.55, -.31); g.quadraticCurveTo(.96, -.3, .95, -.04); g.quadraticCurveTo(.93, .27, .55, .27); g.lineTo(-.05, .3); }
  else { g.moveTo(-.05, -.3); g.lineTo(.55, -.31); g.quadraticCurveTo(1.02, -.3, 1.0, -.02); g.quadraticCurveTo(.98, .27, .55, .27); g.lineTo(-.05, .3); }
  g.closePath(); g.fillStyle = fill(); g.fill(); g.strokeStyle = OUT; g.lineWidth = o; g.stroke();
  // finger separations
  g.strokeStyle = 'rgba(27,20,17,.45)'; g.lineWidth = o * .5;
  if (pose === 'grip') for (const yy of [-.12, .04, .18]) { g.beginPath(); g.moveTo(.62, yy); g.quadraticCurveTo(.76, yy + .02, .84, yy + .05); g.stroke(); }
  else for (const yy of [-.11, .03, .15]) { g.beginPath(); g.moveTo(.6, yy); g.lineTo(.9 - Math.abs(yy) * .3, yy + .01); g.stroke(); }
  // knuckle highlight
  g.fillStyle = 'rgba(255,245,230,.28)'; g.beginPath(); g.ellipse(.38, -.17, .2, .05, 0, 0, 7); g.fill();
  if (!noThumb && pose !== 'open') thumb();
  g.restore();
}

// a whole arm entering from off-frame: sleeve from A to wrist B, cuff, hand. opts: { col, skin, lace, s (hand size), w (wrist width), pose, flip }
export function arm(g, A, B, o) {
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
  const w = o.w ?? o.s * .62, ow = o.ow ?? o.s * .085;
  const H = [B[0] + Math.cos(ang) * w * .18, B[1] + Math.sin(ang) * w * .18];
  sleeve(g, A, LINE_HANDS ? H : B, w * (o.taper ?? 1.35), w, o.col, { ow, folds: o.folds ?? 2, light: o.light ?? -1 });
  if (o.beforeHand) o.beforeHand(H, ang);
  mitten(g, H[0], H[1], ang + (o.handRot ?? 0), o.s, o.skin, { pose: o.pose ?? 'open', flip: o.flip, ow, noThumb: o.noThumb });
  if (o.lace) laceCuff(g, B, ang, w, { ow }); else plainCuff(g, B, ang, w, o.cuff ?? shade(o.col, 1.3), { ow });
  return { H, ang };
}

// ---------------------------------------------------------------- the handshake (two hands from left + right meet at (0,0)), u = hand size px
// A = left person's hand (pointing right), B = right person's hand (pointing left). Thumbs on top, A's fingers wrap B.
export function clasp(g, cx, cy, u, skinA, skinB, { ow, squeeze = 0 } = {}) {
  ow = ow ?? u * .085;
  g.save(); g.translate(cx, cy); g.lineJoin = 'round'; g.lineCap = 'round';
  const grad = (skin) => { const gr = g.createLinearGradient(0, -.4 * u, 0, .4 * u); gr.addColorStop(0, shade(skin, 1.08)); gr.addColorStop(.6, skin); gr.addColorStop(1, shade(skin, .78)); return gr; };
  const blob = (pts, fill) => { g.beginPath(); g.moveTo(pts[0][0] * u, pts[0][1] * u); for (let i = 1; i < pts.length; i += 2) g.quadraticCurveTo(pts[i][0] * u, pts[i][1] * u, pts[i + 1][0] * u, pts[i + 1][1] * u); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = ow; g.strokeStyle = OUT; g.stroke(); };
  const cap = (a, b, w, skin) => { g.beginPath(); g.moveTo(a[0] * u, a[1] * u); g.lineTo(b[0] * u, b[1] * u); g.strokeStyle = OUT; g.lineWidth = w * u + ow * 2; g.stroke(); g.strokeStyle = shade(skin, 1.05); g.lineWidth = w * u; g.stroke(); };
  const sq = squeeze * .03;
  // B: the right hand (behind). palm from its wrist at x = .62 to the fingertips under A at x = -.3; fingertips curl below A
  blob([[.66, -.27], [.2, -.3], [-.18, -.22], [-.42, -.12], [-.4, .12], [-.38, .32], [-.12, .34], [.3, .32], [.66, .29]], grad(skinB));
  // B's fingertips peeking below A (three bumps)
  g.strokeStyle = 'rgba(27,20,17,.5)'; g.lineWidth = ow * .55;
  for (const xx of [-.3, -.14, .02]) { g.beginPath(); g.moveTo(xx * u, .2 * u); g.quadraticCurveTo((xx + .02) * u, .3 * u, (xx + .06) * u, .33 * u); g.stroke(); }
  // A's thumb (behind A's palm, sticks up)
  cap([-.2, -.18], [.05, -.42 - sq], .24, skinA);
  // A: the left hand (front). wrist at x = -.62, back of hand toward camera, fingers bend down round B at x ~ .3
  blob([[-.66, -.29], [-.2, -.33], [.12, -.3], [.4, -.27], [.42, .0], [.43, .22], [.22, .25], [-.2, .3], [-.66, .28]], grad(skinA));
  // A's finger lines (curled over B)
  g.strokeStyle = 'rgba(27,20,17,.5)'; g.lineWidth = ow * .55;
  for (const yy of [-.14, -.01, .12]) { g.beginPath(); g.moveTo(.12 * u, yy * u); g.quadraticCurveTo(.32 * u, (yy - .02) * u, .41 * u, (yy + .04) * u); g.stroke(); }
  g.fillStyle = 'rgba(255,245,230,.3)'; g.beginPath(); g.ellipse(-.25 * u, -.18 * u, .2 * u, .05 * u, 0, 0, 7); g.fill();
  // B's thumb lying over A's back
  cap([.36, -.2], [-.02, -.33 + sq], .23, skinB);
  g.restore();
}

// handshake v2: side view, both forearms rise toward the middle. A (left person) is the front hand: its back faces us and its
// four fingers curl over B's palm as stacked bands; both thumbs lie on top and cross. Wrists at (-.6, .06) and (.6, .06) u.
export function clasp2(g, cx, cy, u, skinA, skinB, { ow, squeeze = 0, cuffA = null, cuffB = null, cuffW = null, aA = -.2, lace = true } = {}) {
  ow = ow ?? u * .085;
  const o = ow / u;
  g.save(); g.translate(cx, cy); g.scale(u, u); g.lineJoin = 'round'; g.lineCap = 'round';
  const grad = (skin, k = 1) => { const gr = g.createLinearGradient(0, -.45, 0, .4); gr.addColorStop(0, shade(skin, 1.1 * k)); gr.addColorStop(.55, shade(skin, k)); gr.addColorStop(1, shade(skin, .8 * k)); return gr; };
  const ink = (fill) => { g.fillStyle = fill; g.fill(); g.lineWidth = o; g.strokeStyle = OUT; g.stroke(); };
  const capsule = (x0, y0, x1, y1, r, fill) => {
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
    g.save(); g.translate(x0, y0); g.rotate(a); g.beginPath(); g.moveTo(0, -r); g.lineTo(L, -r); g.arc(L, 0, r, -Math.PI / 2, Math.PI / 2); g.lineTo(0, r); g.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5); g.closePath(); ink(fill); g.restore();
  };
  const frameA = () => { g.translate(-.6, .06); g.rotate(aA); };
  const frameB = () => { g.translate(.6, .06); g.rotate(Math.PI - aA); g.scale(1, -1); };
  const sq = squeeze * .012;
  // 1. B: palm + fingers reaching under A (behind everything)
  g.save(); frameB();
  g.beginPath(); g.moveTo(-.04, -.27); g.quadraticCurveTo(.3, -.34, .55, -.3); g.quadraticCurveTo(1.0, -.26, 1.0, .02); g.quadraticCurveTo(.98, .3, .6, .31); g.quadraticCurveTo(.25, .33, -.04, .27); g.closePath(); ink(grad(skinB, .92));
  g.strokeStyle = 'rgba(27,20,17,.45)'; g.lineWidth = o * .55; for (const yy of [-.1, .05, .18]) { g.beginPath(); g.moveTo(.72, yy); g.lineTo(.96, yy + .02); g.stroke(); }
  g.restore();
  // 2. A's thumb (sits on top of the grip, under B's thumb)
  g.save(); frameA(); capsule(.22, -.24, .66, -.36 - sq, .12, grad(skinA)); g.restore();
  // 3. A: back of the hand
  g.save(); frameA();
  g.beginPath(); g.moveTo(-.04, -.27); g.quadraticCurveTo(.2, -.36, .45, -.33); g.quadraticCurveTo(.66, -.3, .64, -.05); g.lineTo(.64, .15); g.quadraticCurveTo(.62, .33, .4, .32); g.quadraticCurveTo(.15, .33, -.04, .27); g.closePath(); ink(grad(skinA));
  g.fillStyle = 'rgba(255,245,230,.32)'; g.beginPath(); g.ellipse(.25, -.17, .2, .055, 0, 0, 7); g.fill();
  // 4. A's four fingers curled over B: stacked bands with rounded tips
  const tips = [[-.2, .94], [-.06, .98], [.08, .95], [.21, .87]];
  tips.forEach(([yy, x1], i) => capsule(.5, yy + sq * (i - 1.5), x1 - .07, yy + .02 + sq * (i - 1.5), .075, grad(skinA, 1 - i * .02)));
  g.restore();
  // 5. B's thumb across A's knuckles
  g.save(); frameB(); capsule(.2, -.25, .68, -.38 + sq, .12, grad(skinB)); g.restore();
  g.restore();
  // cuffs (canvas px)
  if (cuffA != null) { const B = [cx - .6 * u, cy + .06 * u]; lace ? laceCuff(g, B, cuffA, cuffW, { ow }) : plainCuff(g, B, cuffA, cuffW, LACE, { ow }); }
  if (cuffB != null) { const B = [cx + .6 * u, cy + .06 * u]; lace ? laceCuff(g, B, cuffB, cuffW, { ow }) : plainCuff(g, B, cuffB, cuffW, LACE, { ow }); }
}

// ---------------------------------------------------------------- quill (nib at (0,0), feather up-right along ang), L = length px
export function quill(g, x, y, ang, L, { ow } = {}) {
  ow = ow ?? L * .012;
  g.save(); g.translate(x, y); g.rotate(ang); g.lineJoin = 'round'; g.lineCap = 'round';
  // nib (dark, ink-wet tip)
  g.beginPath(); g.moveTo(0, 0); g.lineTo(L * .1, -L * .018); g.lineTo(L * .1, L * .018); g.closePath(); g.fillStyle = '#2a1c12'; g.fill(); g.lineWidth = ow; g.strokeStyle = OUT; g.stroke();
  g.fillStyle = '#5a4030'; g.beginPath(); g.moveTo(L * .1, -L * .018); g.lineTo(L * .28, -L * .02); g.lineTo(L * .28, L * .02); g.lineTo(L * .1, L * .018); g.closePath(); g.fill(); g.stroke();
  // vane: asymmetric leaf, cream to white, with barbs
  const vane = () => { g.beginPath(); g.moveTo(L * .3, 0); g.bezierCurveTo(L * .45, -L * .14, L * .85, -L * .13, L * 1.0, -L * .02); g.bezierCurveTo(L * .85, L * .07, L * .5, L * .08, L * .3, 0); g.closePath(); };
  vane(); const gr = g.createLinearGradient(L * .3, -L * .12, L * .6, L * .08); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(.6, '#ece2cc'); gr.addColorStop(1, '#c8b896'); g.fillStyle = gr; g.fill();
  g.save(); vane(); g.clip(); g.strokeStyle = 'rgba(120,100,70,.45)'; g.lineWidth = ow * .55;
  for (let i = 0; i < 22; i++) { const k = .32 + i * .031; g.beginPath(); g.moveTo(L * k, 0); g.lineTo(L * (k + .07), -L * .14); g.moveTo(L * k, 0); g.lineTo(L * (k + .05), L * .1); g.stroke(); }
  // notches
  g.strokeStyle = '#f6f0e2'; g.lineWidth = ow * 1.6; for (const k of [.55, .74]) { g.beginPath(); g.moveTo(L * k, -L * .005); g.lineTo(L * (k + .08), -L * .13); g.stroke(); }
  g.restore();
  vane(); g.lineWidth = ow * 1.1; g.strokeStyle = OUT; g.stroke();
  // shaft
  g.beginPath(); g.moveTo(L * .28, 0); g.quadraticCurveTo(L * .65, -L * .012, L * 1.02, -L * .02); g.strokeStyle = '#b8a888'; g.lineWidth = ow * 1.4; g.stroke();
  g.restore();
}

// ---------------------------------------------------------------- brass seal stamp, seen from pitch p (radians, 0 = side, PI/2 = top)
// base disc centre at (x, y), disc radius r px. press 0..1 squashes a little.
export function stampPaint(g, x, y, r, p, { ow, press = 0, tall = 2.9 } = {}) {
  ow = ow ?? r * .07;
  const e = Math.sin(p), c = Math.cos(p), H = r * tall * c * (1 - press * .03);
  g.save(); g.translate(x, y); g.lineJoin = 'round';
  const brass = (x0, x1) => { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#6a4a1a'); gr.addColorStop(.22, '#e8c070'); gr.addColorStop(.42, '#fff0b8'); gr.addColorStop(.7, '#b88a38'); gr.addColorStop(1, '#5a3a12'); return gr; };
  const wood = (x0, x1) => { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#2a140a'); gr.addColorStop(.3, '#7a4426'); gr.addColorStop(.5, '#a86a3e'); gr.addColorStop(1, '#2a140a'); return gr; };
  const cyl = (y0, y1, r0, r1, fill) => { // a cylinder/cone from y0 (bottom, radius r0) to y1 (top, r1)
    g.beginPath(); g.ellipse(0, y0, r0, r0 * e, 0, 0, Math.PI); g.lineTo(-r1, y1); g.ellipse(0, y1, r1, r1 * e, 0, Math.PI, 0, true); g.closePath();
    g.fillStyle = fill; g.fill(); g.lineWidth = ow; g.strokeStyle = OUT; g.stroke(); };
  const top = (yy, rr, fill) => { g.beginPath(); g.ellipse(0, yy, rr, rr * e, 0, 0, 7); g.fillStyle = fill; g.fill(); g.lineWidth = ow; g.strokeStyle = OUT; g.stroke(); };
  // base disc
  cyl(0, -r * .32 * c, r, r, brass(-r, r));
  top(-r * .32 * c, r, brass(-r * .6, r * .9));
  // neck cone
  cyl(-r * .32 * c, -r * 1.05 * c, r * .55, r * .26, brass(-r * .55, r * .55));
  // collar ring
  cyl(-r * 1.05 * c, -r * 1.2 * c, r * .4, r * .4, brass(-r * .4, r * .4));
  top(-r * 1.2 * c, r * .4, brass(-r * .3, r * .4));
  // wooden handle: bulb + knob
  g.beginPath();
  const hy0 = -r * 1.2 * c, hy1 = -H;
  g.moveTo(-r * .3, hy0); g.bezierCurveTo(-r * .62, hy0 - r * .4 * c, -r * .2, hy1 + r * .9 * c, -r * .3, hy1 + r * .4 * c);
  g.bezierCurveTo(-r * .42, hy1 - r * .05, r * .42, hy1 - r * .05, r * .3, hy1 + r * .4 * c);
  g.bezierCurveTo(r * .2, hy1 + r * .9 * c, r * .62, hy0 - r * .4 * c, r * .3, hy0); g.closePath();
  g.fillStyle = wood(-r * .55, r * .55); g.fill(); g.lineWidth = ow; g.strokeStyle = OUT; g.stroke();
  g.fillStyle = 'rgba(255,230,190,.3)'; g.beginPath(); g.ellipse(-r * .16, hy1 + r * .7 * c, r * .06, r * .35 * c, 0, 0, 7); g.fill();
  g.restore();
  return { top: y - H, neck: y - r * 1.6 * c };
}

// the tulip motif of our seal (same drawing as the nameLabel seal), centred at (0,0), size = half height
export function tulipMark(g, s, { lw } = {}) {
  g.lineWidth = lw ?? s * .14; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(0, s * 1.0); g.lineTo(0, s * .15);
  g.moveTo(-s * .64, -s * .14); g.quadraticCurveTo(-s * .72, -s * 1.14, -s * .22, -s * 1.0); g.lineTo(0, -s * .43); g.lineTo(s * .22, -s * 1.0);
  g.quadraticCurveTo(s * .72, -s * 1.14, s * .64, -s * .14); g.quadraticCurveTo(0, s * .28, -s * .64, -s * .14);
  g.moveTo(0, s * .7); g.quadraticCurveTo(-s * .45, s * .55, -s * .55, s * .25); g.moveTo(0, s * .78); g.quadraticCurveTo(s * .42, s * .62, s * .5, s * .35);
  g.stroke();
}

// ---------------------------------------------------------------- candle with a flame that can lean in a draught (lean -1..1)
export function candleLean(g, w, h, t, { lean = 0, holder = true, stick = '#efe4c8' } = {}) {
  const cx = w / 2, base = h * .9, cw = w * .2, top = h * .5;
  if (holder) { // brass dish
    g.beginPath(); g.ellipse(cx, base, w * .42, h * .035, 0, 0, 7); const gr = g.createLinearGradient(cx - w * .4, 0, cx + w * .4, 0); gr.addColorStop(0, '#6a4a1a'); gr.addColorStop(.35, '#f0c878'); gr.addColorStop(1, '#5a3a12'); g.fillStyle = gr; g.fill(); g.lineWidth = w * .025; g.strokeStyle = OUT; g.stroke();
  }
  g.fillStyle = stick; g.beginPath(); g.roundRect(cx - cw / 2, top, cw, base - top, cw * .2); g.fill(); g.strokeStyle = OUT; g.lineWidth = w * .025; g.stroke();
  g.fillStyle = 'rgba(255,240,200,.6)'; g.fillRect(cx - cw * .35, top + h * .02, cw * .15, (base - top) * .8);
  // drip
  g.fillStyle = stick; g.beginPath(); g.ellipse(cx + cw * .3, top + h * .05, cw * .12, h * .04, 0, 0, 7); g.fill();
  const fl = 1 + .08 * Math.sin(t * 23) + .05 * Math.sin(t * 37 + 1), sw = Math.sin(t * 5.3) * w * .02 + lean * w * .22;
  const fh = h * .3 * fl * (1 - Math.abs(lean) * .25), fy = top - h * .015;
  g.strokeStyle = '#2a1a10'; g.lineWidth = w * .02; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx + lean * w * .03, fy - h * .02); g.stroke();
  const fg = g.createRadialGradient(cx + sw * .6, fy - fh * .35, 0, cx + sw * .6, fy - fh * .35, fh * .7); fg.addColorStop(0, '#fffbe8'); fg.addColorStop(.5, '#ffd27a'); fg.addColorStop(1, 'rgba(255,140,40,0)');
  g.fillStyle = fg; g.beginPath(); g.moveTo(cx - w * .02, fy); g.quadraticCurveTo(cx - w * .14 + sw * .2, fy - fh * .4, cx + sw, fy - fh); g.quadraticCurveTo(cx + w * .14 + sw * .2, fy - fh * .4, cx + w * .02, fy); g.fill();
}

// a tall brass candlestick: foot at the bottom of the canvas, candle on top, flame leaning in a draught. Returns the flame tip y (px)
export function candlestick(g, w, h, t, { lean = 0, stem = .55, candleH = .22 } = {}) {
  const cx = w / 2, ow = w * .035, foot = h * .985;
  const brass = (x0, x1) => { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#5a3a12'); gr.addColorStop(.3, '#f0c878'); gr.addColorStop(.45, '#fff0c0'); gr.addColorStop(.75, '#b0802e'); gr.addColorStop(1, '#4a2e0c'); return gr; };
  const ink = f => { g.fillStyle = f; g.fill(); g.lineWidth = ow; g.strokeStyle = OUT; g.stroke(); };
  g.lineJoin = 'round';
  const top = foot - h * stem;
  // foot (wide dome), stem with two knops, drip pan
  g.beginPath(); g.moveTo(cx - w * .4, foot); g.quadraticCurveTo(cx - w * .38, foot - h * .06, cx - w * .1, foot - h * .08); g.lineTo(cx + w * .1, foot - h * .08); g.quadraticCurveTo(cx + w * .38, foot - h * .06, cx + w * .4, foot); g.closePath(); ink(brass(cx - w * .4, cx + w * .4));
  g.beginPath(); g.rect(cx - w * .06, top, w * .12, foot - h * .08 - top); ink(brass(cx - w * .06, cx + w * .06));
  for (const k of [.35, .7]) { const y = lerp(top, foot - h * .08, k); g.beginPath(); g.ellipse(cx, y, w * .12, h * .018, 0, 0, 7); ink(brass(cx - w * .12, cx + w * .12)); }
  g.beginPath(); g.ellipse(cx, top, w * .3, h * .022, 0, 0, 7); ink(brass(cx - w * .3, cx + w * .3));
  // candle
  const ch = h * candleH, cw = w * .16, ct = top - ch;
  g.beginPath(); g.roundRect(cx - cw / 2, ct, cw, ch, cw * .2); ink('#efe4c8');
  g.fillStyle = 'rgba(255,240,200,.7)'; g.fillRect(cx - cw * .3, ct + ch * .06, cw * .14, ch * .8);
  g.fillStyle = '#efe4c8'; g.beginPath(); g.ellipse(cx + cw * .32, ct + ch * .12, cw * .14, ch * .1, 0, 0, 7); g.fill();
  // wick + flame
  const fl = 1 + .08 * Math.sin(t * 23) + .05 * Math.sin(t * 37 + 1), sw = Math.sin(t * 5.3) * w * .02 + lean * w * .25;
  const fh = h * .11 * fl * (1 - Math.abs(lean) * .25), fy = ct - h * .006;
  g.strokeStyle = '#2a1a10'; g.lineWidth = w * .025; g.beginPath(); g.moveTo(cx, ct); g.lineTo(cx + lean * w * .04, fy - h * .008); g.stroke();
  const fg = g.createRadialGradient(cx + sw * .6, fy - fh * .35, 0, cx + sw * .6, fy - fh * .35, fh * .75); fg.addColorStop(0, '#fffbe8'); fg.addColorStop(.5, '#ffd27a'); fg.addColorStop(1, 'rgba(255,140,40,0)');
  g.fillStyle = fg; g.beginPath(); g.moveTo(cx - w * .03, fy); g.quadraticCurveTo(cx - w * .18 + sw * .2, fy - fh * .4, cx + sw, fy - fh); g.quadraticCurveTo(cx + w * .18 + sw * .2, fy - fh * .4, cx + w * .03, fy); g.fill();
  return fy - fh * .4;
}

// ---------------------------------------------------------------- 3D helpers
// make a card behave as a solid: writes depth, cut-out at alpha .5
export function solid(m) { m.material.depthWrite = true; m.material.alphaTest = .5; m.material.needsUpdate = true; return m; }
// lay a card flat on a horizontal plane (y up). The card's top edge points to -z.
export function flat(m) { m.rotation.set(-Math.PI / 2, 0, 0); return m; }
// billboard: the card faces the camera; the card-local point (ax, ay) (world units from the card centre) sits at world point P
const _v = new THREE.Vector3();
export function billboard(m, cam, P, ax = 0, ay = 0, roll = 0) {
  m.quaternion.copy(cam.quaternion);
  if (roll) m.rotateZ(roll);
  _v.set(ax, ay, 0).applyQuaternion(m.quaternion);
  m.position.set(P[0] - _v.x, P[1] - _v.y, P[2] - _v.z);
}
// world point -> overlay pixel (1920 x 1080)
const _p = new THREE.Vector3();
export function toScreen(cam, P) { _p.set(...P).project(cam); return [(_p.x + 1) / 2 * 1920, (1 - _p.y) / 2 * 1080, _p.z]; }
// camera from a look point, distance, pitch (down, rad) and yaw (rad, 0 = looking toward -z)
export function orbit(look, dist, pitch, yaw = 0) {
  return [look[0] + Math.sin(yaw) * Math.cos(pitch) * dist, look[1] + Math.sin(pitch) * dist, look[2] + Math.cos(yaw) * Math.cos(pitch) * dist];
}
