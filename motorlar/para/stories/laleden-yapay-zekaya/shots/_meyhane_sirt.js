// _meyhane_sirt.js : a kukla seen from BEHIND (same body as engine kukla.js v5: egg torso, line limbs, no ears), for foreground silhouettes in the
// tavern and the rows of bidders in the auction. Units = head radius R, feet at y = 0, hip -1.3, shoulders -2.95, head -4.05.
//   drawBack(g, spec, pose, x, y, R)
//   backCard(parent, spec, { h, pos, order, px }) -> mesh with .setPose(pose)
// pose: sit, lean, bob, tilt, turn (-1..1: head turned to show a cheek + nose on that side), handL / handR (targets),
//       light { side, col, k } (rim on the lit side), noLegs
import { card } from '/engine/src/layer.js';
import { armTo, OUT, LW, fingers, washSkin } from '/engine/src/kukla.js';

const OW = .075;
const shade = (c, k) => { const n = parseInt(c.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
function outlined(g, fill, w = OW) { g.fillStyle = fill; g.fill(); g.lineWidth = w; g.strokeStyle = OUT; g.stroke(); }
function limb(g, pts, col, w = .2) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p);
  g.strokeStyle = OUT; g.lineWidth = w + OW * 2; g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke();
}
function rimFill(g, light, cx, cy, r) {
  if (!light || !light.k) return;
  const lx = cx + (light.side ?? 0) * r * 1.3, ly = cy - (light.side ? .2 : 1.2) * r;
  const gr = g.createRadialGradient(lx, ly, r * .2, lx, ly, r * 1.9);
  gr.addColorStop(0, `rgba(${light.col},${.36 * light.k})`); gr.addColorStop(.55, `rgba(${light.col},${.1 * light.k})`); gr.addColorStop(1, `rgba(${light.col},0)`);
  g.save(); g.clip(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(cx - r * 3, cy - r * 3, r * 6, r * 6); g.restore();
}

export function drawBack(g, S, P = {}, x = 0, y = 0, R = 100) {
  g.save(); g.translate(x, y); g.scale(R, R);
  g.rotate(P.lean ?? 0); g.translate(0, P.bob ?? 0);
  const sit = !!P.sit, hipY = sit ? -1.05 : -1.3, top = -2.95 + (sit ? .25 : 0), dy = sit ? .25 : 0;
  const L = P.light;
  const SK = washSkin(S.skin, L);
  // v5 body (matches engine kukla.js): egg torso, trouser band, thin black line legs and arms, no ears
  const eT = -3.55 + dy, eB = -1.15 + dy, eH = eB - eT, ew = .92, hipY2 = eB - .2 * eH;
  if (!P.noLegs && !sit) { g.lineCap = 'round'; g.strokeStyle = OUT; g.lineWidth = LW; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .34, eB - .12); g.quadraticCurveTo(s * .33, (eB - .18) / 2, s * .34, -.06); g.stroke(); } }
  const coat = () => {
    g.beginPath(); g.moveTo(0, eT);
    g.bezierCurveTo(.58 * ew, eT, ew, eT + .24 * eH, ew, eT + .6 * eH); g.bezierCurveTo(ew, eT + .9 * eH, .62 * ew, eB, 0, eB);
    g.bezierCurveTo(-.62 * ew, eB, -ew, eT + .9 * eH, -ew, eT + .6 * eH); g.bezierCurveTo(-ew, eT + .24 * eH, -.58 * ew, eT, 0, eT); g.closePath();
  };
  coat(); const cg = g.createLinearGradient(0, eT, 0, eB); cg.addColorStop(0, shade(S.coat, 1.1)); cg.addColorStop(1, shade(S.coat, .72)); g.fillStyle = cg; g.fill();
  g.save(); coat(); g.clip(); if (S.pants) { g.fillStyle = S.pants; g.fillRect(-1.2, hipY2, 2.4, eH); g.strokeStyle = OUT; g.lineWidth = .045; g.beginPath(); g.moveTo(-1.2, hipY2); g.lineTo(1.2, hipY2); g.stroke(); } g.restore();
  coat(); rimFill(g, L, 0, (eT + eB) / 2, 1.1);
  coat(); g.lineWidth = OW; g.strokeStyle = OUT; g.stroke();
  // back seam + vent
  g.strokeStyle = 'rgba(20,12,10,.45)'; g.lineWidth = .05; g.beginPath(); g.moveTo(0, top + .3); g.lineTo(0, hipY - .05); g.stroke();
  if (S.apron) { g.strokeStyle = S.apron; g.lineWidth = .09; g.beginPath(); g.moveTo(-.95, -1.95 + dy); g.lineTo(.95, -1.95 + dy); g.stroke(); g.beginPath(); g.moveTo(0, -1.95 + dy); g.lineTo(-.15, -1.55 + dy); g.moveTo(0, -1.95 + dy); g.lineTo(.18, -1.6 + dy); g.stroke(); }
  // arms
  const shL = [-.68, top + .2], shR = [.68, top + .2];
  const hL = P.handL ?? [-.98, hipY + .15], hR = P.handR ?? [.98, hipY + .15];
  const arm = (sh, hand, side) => {
    const { E, H } = armTo(sh, hand, .85, .8, side * (hand[1] < sh[1] ? -1 : 1));
    const root = [side * .74, top + .5], mid = [(root[0] + H[0]) / 2, (root[1] + H[1]) / 2];
    const C = [mid[0] + (E[0] - mid[0]) * 1.15, mid[1] + (E[1] - mid[1]) * 1.15];
    g.lineCap = 'round'; g.strokeStyle = OUT; g.lineWidth = LW; g.beginPath(); g.moveTo(...root); g.quadraticCurveTo(...C, ...H); g.stroke();
    fingers(g, H, Math.atan2(H[1] - C[1], H[0] - C[0]), side);
  };
  const upL = hL[1] < top - .3, upR = hR[1] < top - .3;
  if (!upL) arm(shL, hL, -1); if (!upR) arm(shR, hR, 1);

  // head (tilt around the neck), seen from behind
  g.save(); g.translate(0, top - .1); g.rotate(P.tilt ?? 0); g.translate(0, -(top - .1));
  const hy = -4.05 + dy, H = S.hair || {}, tn = Math.max(-1, Math.min(1, P.turn ?? 0)), ts = Math.sign(tn), ta = Math.abs(tn);
  const hairCol = H.col || '#3a2618', bald = H.style === 'fringe';
  // the skull: skin, then hair cap over it
  const skull = () => { g.beginPath(); g.arc(0, hy, 1, 0, Math.PI * 2); };
  skull(); outlined(g, shade(SK, .95));
  g.save(); skull(); g.clip();
  // cheek showing on the turned side
  if (ta > .05) {
    const cx = ts * (1.25 - ta * .55);
    const sg = g.createRadialGradient(cx, hy + .2, .1, cx, hy + .2, 1.1); sg.addColorStop(0, SK); sg.addColorStop(1, shade(SK, .9));
    g.fillStyle = sg; g.beginPath(); g.arc(cx, hy + .15, 1.0, 0, 7); g.fill();
  }
  // hair: covers the back of the head (shape per style), leaving the nape (and a cheek when turned)
  g.fillStyle = hairCol;
  g.beginPath();
  if (bald) { g.ellipse(0, hy + .25, 1.05, .38, 0, 0, 7); }
  else {
    const low = H.style === 'long' ? hy + 1.3 : H.style === 'curly' ? hy + .85 : hy + .55;
    g.moveTo(-1.1, hy - 1.2); g.lineTo(1.1, hy - 1.2);
    g.lineTo(1.1, low - .1);
    g.quadraticCurveTo(.5, low + .12, 0, low); g.quadraticCurveTo(-.5, low + .12, -1.1, low - .1); g.closePath();
  }
  g.fill();
  // where the head is turned, the hair pulls back from the cheek
  if (ta > .05 && !bald) {
    const cx = ts * (1.25 - ta * .55);
    g.save(); g.globalCompositeOperation = 'source-atop';
    const sg = g.createRadialGradient(cx, hy + .2, .1, cx, hy + .2, 1.1); sg.addColorStop(0, SK); sg.addColorStop(1, shade(SK, .9));
    g.fillStyle = sg; g.beginPath(); g.ellipse(cx, hy + .35, .78, .72, 0, 0, 7); g.fill(); g.restore();
  }
  // hair texture strokes
  if (!bald) {
    // soft sheen on the crown, a darker hairline at the nape, a small whorl
    const sh = g.createRadialGradient(-.3, hy - .5, .05, -.3, hy - .5, .75); sh.addColorStop(0, 'rgba(255,240,220,.22)'); sh.addColorStop(1, 'rgba(255,240,220,0)');
    g.fillStyle = sh; g.beginPath(); g.arc(0, hy, 1, 0, 7); g.fill();
    g.strokeStyle = shade(hairCol, .62); g.lineWidth = .05; g.lineCap = 'round';
    g.beginPath(); g.arc(.12, hy - .45, .16, 0, Math.PI * 1.4); g.stroke();
    g.beginPath(); g.moveTo(-.25, hy - .62); g.quadraticCurveTo(-.5, hy - .35, -.62, hy + .05); g.stroke();
    g.beginPath(); g.moveTo(.42, hy - .5); g.quadraticCurveTo(.62, hy - .25, .66, hy + .1); g.stroke();
  }
  // eye dot + brow on the turned side (only when turned a lot)
  if (ta > .5) {
    const ex = ts * (.66 + .1 * ta), ey = hy - .02;
    g.fillStyle = OUT; g.beginPath(); g.ellipse(ex, ey, .06, .11, 0, 0, 7); g.fill();
    g.strokeStyle = shade(hairCol, .7); g.lineWidth = .07; g.beginPath(); g.moveTo(ex - ts * .1, ey - .25); g.lineTo(ex + ts * .1, ey - .28); g.stroke();
  }
  rimFill(g, L, 0, hy, 1);
  g.restore();
  skull(); g.lineWidth = OW; g.strokeStyle = OUT; g.stroke();
  if (H.style === 'long') { g.beginPath(); g.moveTo(-.95, hy + .3); g.quadraticCurveTo(-1.05, hy + 1.2, -.6, hy + 1.32); g.lineTo(.6, hy + 1.32); g.quadraticCurveTo(1.05, hy + 1.2, .95, hy + .3); g.closePath(); outlined(g, hairCol, .06); }
  // collar from behind (over the nape)
  if (S.collar === 'ruff') {
    const n = 22; g.beginPath();
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, rr = (i % 2 ? .78 : .9); g.lineTo(Math.cos(a) * .95 * rr / .9, top - .08 + Math.sin(a) * .3 * rr / .9); }
    g.closePath(); outlined(g, '#f2ede2', .055);
  } else if (S.collar === 'flat') {
    g.beginPath(); g.moveTo(-.85, top - .02); g.quadraticCurveTo(0, top - .2, .85, top - .02); g.quadraticCurveTo(.75, top + .4, 0, top + .42); g.quadraticCurveTo(-.75, top + .4, -.85, top - .02); outlined(g, '#efe9dc', .05);
  } else if (S.collar === 'shirt') {
    g.beginPath(); g.moveTo(-.45, top + .02); g.quadraticCurveTo(0, top - .14, .45, top + .02); g.lineTo(.4, top + .14); g.quadraticCurveTo(0, top + .02, -.4, top + .14); g.closePath(); outlined(g, S.shirt || '#e8e2d4', .045);
  }
  // hats (symmetric shapes read the same from behind)
  const T = S.hat;
  if (T) {
    if (T.style === 'capotain') {
      g.beginPath(); g.moveTo(-.62, hy - .78); g.lineTo(-.48, hy - 2.0); g.quadraticCurveTo(0, hy - 2.12, .48, hy - 2.0); g.lineTo(.62, hy - .78); g.closePath(); outlined(g, T.col);
      g.fillStyle = T.band; g.beginPath(); g.moveTo(-.61, hy - .82); g.lineTo(-.585, hy - 1.05); g.lineTo(.585, hy - 1.05); g.lineTo(.61, hy - .82); g.closePath(); g.fill();
      g.beginPath(); g.ellipse(0, hy - .78, 1.42, .3, 0, 0, 7); outlined(g, T.col);
    } else if (T.style === 'wide') {
      g.beginPath(); g.moveTo(-.72, hy - .86); g.quadraticCurveTo(-.7, hy - 1.75, 0, hy - 1.72); g.quadraticCurveTo(.7, hy - 1.75, .72, hy - .86); g.closePath(); outlined(g, shade(T.col, 1.1));
      if (T.plume) { g.beginPath(); g.moveTo(-.4, hy - 1.2); g.bezierCurveTo(-1.0, hy - 2.1, -1.7, hy - 1.8, -1.85, hy - 1.15); g.bezierCurveTo(-1.4, hy - 1.5, -.9, hy - 1.45, -.5, hy - 1.0); g.closePath(); outlined(g, T.plume, .05); }
      g.beginPath(); g.ellipse(0, hy - .8, 1.7, .36, .06, 0, 7); outlined(g, T.col);
    } else if (T.style === 'skullcap') {
      g.beginPath(); g.arc(0, hy - .3, .78, Math.PI * 1.08, Math.PI * 1.92); g.closePath(); outlined(g, T.col, .06);
    }
  }
  g.restore();
  if (upL) arm(shL, hL, -1); if (upR) arm(shR, hR, 1);
  g.restore();
}

export function backCard(parent, spec, opts = {}) {
  const h = opts.h ?? 1.75, w = h * (opts.wide ?? .72), px = opts.px ?? 300, R = h * px / 7.2;
  let last = '';
  const m = card(parent, w, h, (g, W, H, pose) => drawBack(g, spec, pose || {}, W / 2, H - R * .35, R), { px, order: opts.order ?? 20, alphaTest: .5 });
  m.position.set(opts.pos?.[0] ?? 0, (opts.pos?.[1] ?? 0) + h / 2 - .35 * h / 7.2, opts.pos?.[2] ?? 0);
  m.setPose = (pose) => { const key = JSON.stringify(pose, (k, v) => typeof v === 'number' ? Math.round(v * 200) / 200 : v); if (key === last) return; last = key; m.userData.paint.redraw(pose); };
  return m;
}
