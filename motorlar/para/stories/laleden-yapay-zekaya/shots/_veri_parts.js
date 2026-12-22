// _veri_parts.js : the dark data centre of s09 (pull-back) and s16 (aisle + chip). Rows of racks with perforated fronts,
// amber status LEDs that blink deterministically (never green), cable trays and cables overhead, raised floor tiles,
// cold blue-steel haze (our own per-material fog). The warm chip is the one hero light.
//   buildDataCenter(G, { half, z0, z1, hz, labels, rowPrefix }) -> { update(t), racks, ledAt }
import * as THREE from 'three';
import { card, paintTex, rng, lerp, clamp01 } from '/engine/src/layer.js';
import { FONTS } from '/engine/src/kit.js';
import { toon, flat, ink, INK, glowCard, faceCam } from './_fanus_parts.js';

export const RACK = { w: .6, h: 2.05, d: 1.0 };
const LED_ON = new THREE.Color('#ffb040'), LED_HOT = new THREE.Color('#ffd27a'), LED_OFF = new THREE.Color('#2a1a0c'), LED_COLD = new THREE.Color('#9fc0ff');

// ---------------------------------------------------------------- textures
function rackFront(g, w, h, seed) {
  const R = rng(seed);
  g.fillStyle = '#1a2130'; g.fillRect(0, 0, w, h);
  const m = w * .07, top = h * .035, bot = h * .03;
  // what sits behind the perforated door: server units of different heights
  let y = top + h * .02;
  while (y < h - bot - h * .03) {
    const u = h * (.022 + .022 * Math.floor(R() * 3));
    g.fillStyle = R() < .5 ? '#3a465e' : '#2e384e'; g.fillRect(m, y, w - 2 * m, u - 3);
    g.fillStyle = 'rgba(170,190,220,.18)'; g.fillRect(m, y, w - 2 * m, 3);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(m, y + u - 5, w - 2 * m, 2);
    y += u;
  }
  // perforation: a dense dot grid (dark holes), lighter frame around
  g.fillStyle = 'rgba(6,8,14,.62)';
  const sp = w * .032, r = sp * .3;
  for (let yy = top + sp; yy < h - bot - sp * .5; yy += sp * .87) for (let xx = m + sp * .5 + ((Math.round(yy / sp) % 2) * sp * .5); xx < w - m - sp * .3; xx += sp) { g.beginPath(); g.arc(xx, yy, r, 0, 7); g.fill(); }
  // door frame, handle, vents at the top
  g.strokeStyle = '#4e5a74'; g.lineWidth = m * .55; g.strokeRect(m * .5, top * .5, w - m, h - top * .5 - bot * .5);
  g.fillStyle = '#58637a'; g.beginPath(); g.roundRect(w - m * 1.35, h * .42, m * .5, h * .14, m * .2); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#0c1018'; for (let i = 0; i < 6; i++) g.fillRect(w * .2 + i * w * .1, top * .25, w * .05, top * .45);
  // ink border
  g.strokeStyle = INK; g.lineWidth = w * .03; g.strokeRect(0, 0, w, h);
}
function rackSide(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#262e3e'); gr.addColorStop(1, '#161b26');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
  g.strokeStyle = INK; g.lineWidth = w * .02; g.strokeRect(0, 0, w, h);
}
function rackTop(g, w, h) {
  g.fillStyle = '#1e2534'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#0e121a'; for (let i = 0; i < 4; i++) g.fillRect(w * .15, h * (.15 + i * .2), w * .7, h * .08);
  g.strokeStyle = INK; g.lineWidth = w * .04; g.strokeRect(0, 0, w, h);
}
function floorTiles(g, w, h) {
  // 2 x 2 raised floor tiles of .6 units; the second column perforated (cold aisle)
  const t = w / 2;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const x = i * t, y = j * t, gr = g.createLinearGradient(x, y, x + t, y + t);
    gr.addColorStop(0, '#2a3142'); gr.addColorStop(1, '#1f2533'); g.fillStyle = gr; g.fillRect(x, y, t, t);
    if ((i + j) % 2 === 0) { g.fillStyle = 'rgba(5,7,12,.7)'; const s = t / 14; for (let a = 1; a < 14; a++) for (let b = 1; b < 14; b++) { g.beginPath(); g.arc(x + a * s, y + b * s, s * .22, 0, 7); g.fill(); } }
    g.strokeStyle = '#0b0e15'; g.lineWidth = 6; g.strokeRect(x + 3, y + 3, t - 6, t - 6);
    g.strokeStyle = 'rgba(140,160,190,.10)'; g.lineWidth = 2; g.strokeRect(x + 8, y + 8, t - 16, t - 16);
  }
}
function trayTex(g, w, h) {
  g.fillStyle = '#2c3444'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#151a24'; for (let i = 0; i < 16; i++) g.fillRect(i * w / 16, 0, w / 16 * .25, h);
  g.strokeStyle = INK; g.lineWidth = h * .12; g.strokeRect(0, 0, w, h);
}
function labelPaint(text) {
  return (g, w, h) => {
    g.fillStyle = '#d9dde4'; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, h * .15); g.fill();
    g.strokeStyle = INK; g.lineWidth = h * .08; g.stroke();
    g.fillStyle = '#1b2230'; g.font = `700 ${h * .62}px ${FONTS.ui}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h * .54);
  };
}

let TEX = null;
function textures() {
  if (TEX) return TEX;
  TEX = { fronts: [11, 23, 37, 51].map(s => paintTex(384, 1312, (g, w, h) => rackFront(g, w, h, s)).tex),
    side: paintTex(320, 640, rackSide).tex, top: paintTex(192, 320, rackTop).tex, tray: paintTex(512, 64, trayTex).tex };
  const fl = paintTex(512, 512, floorTiles); fl.tex.wrapS = fl.tex.wrapT = THREE.RepeatWrapping; TEX.floor = fl.tex;
  TEX.tray.wrapS = THREE.RepeatWrapping;
  return TEX;
}

// a cable hanging between two points with a sag
function sagCurve(a, b, sag, n = 8) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const k = i / n, p = new THREE.Vector3().lerpVectors(a, b, k); p.y -= sag * 4 * k * (1 - k); pts.push(p); }
  return new THREE.CatmullRomCurve3(pts);
}

// buildDataCenter: two rows of racks facing an aisle along -Z. half = half width of the aisle (to the rack fronts),
// racks from z0 down to z1. skip: [{side, i}] racks left out (an open slot). Returns update(t) for the LEDs.
export function buildDataCenter(G, { half = .8, z0 = 1, z1 = -10, hz, labels = true, rowL = 'A', rowR = 'B', seed = 1, skip = [], ceiling = 3.0 } = {}) {
  const tx = textures(), R = rng(seed), D = { racks: [], leds: [] };
  const n = Math.floor((z0 - z1) / RACK.w);
  const side = toon('#ffffff', { map: tx.side, hz }), top = toon('#ffffff', { map: tx.top, hz });
  const fronts = tx.fronts.map(t => toon('#ffffff', { map: t, hz }));
  const geo = new THREE.BoxGeometry(RACK.d, RACK.h, RACK.w);
  // light: cool ambient + a cool top light; the aisle reads blue-steel
  const amb = new THREE.AmbientLight('#4a5c7e', 2.2); G.add(amb);
  const dl = new THREE.DirectionalLight('#9fb4d8', 1.3); dl.position.set(.4, 3, 1.2); G.add(dl);
  D.amb = amb; D.dl = dl;
  for (const sd of [-1, 1]) for (let i = 0; i < n; i++) {
    if (skip.some(s => s.side === sd && s.i === i)) continue;
    const z = z0 - (i + .5) * RACK.w, x = sd * (half + RACK.d / 2);
    const f = fronts[Math.floor(R() * 4)];
    // box faces: +x, -x, +y, -y, +z, -z. The front looks into the aisle (toward x = 0)
    const mats = sd < 0 ? [f, side, top, side, side, side] : [side, f, top, side, side, side];
    const m = new THREE.Mesh(geo, mats); m.position.set(x, RACK.h / 2, z); G.add(m); ink(m, 2.5, { hz });
    D.racks.push({ m, side: sd, i, z, x });
    if (labels) {
      const L = card(G, .2, .06, labelPaint(`${sd < 0 ? rowL : rowR}-${String(i + 1).padStart(2, '0')}`), { px: 800, order: 2 });
      L.position.set(sd * (half - .004), RACK.h - .07, z); L.rotation.y = -sd * Math.PI / 2; L.material.color.setScalar(.75);
    }
    // LEDs: two per server unit on the left edge of the front, some single
    const cnt = 9 + Math.floor(R() * 6);
    for (let k = 0; k < cnt; k++) {
      const yy = .18 + (k + R() * .3) / cnt * (RACK.h - .4), dz = (-.22 + R() * .06) * -sd;
      D.leds.push({ p: new THREE.Vector3(sd * (half - .006), yy, z + dz), sd, rate: .6 + R() * 5.5, ph: R(), duty: .25 + R() * .6, kind: R() < .22 ? 2 : R() < .55 ? 1 : 0, cold: R() < .06, seed: Math.floor(R() * 1e6) });
      if (R() < .6) D.leds.push({ p: new THREE.Vector3(sd * (half - .006), yy, z + dz + .05 * -sd), sd, rate: 3 + R() * 9, ph: R(), duty: .5, kind: 1, cold: false, seed: Math.floor(R() * 1e6) });
    }
  }
  // LEDs as one instanced mesh of small emissive quads
  const lg = new THREE.PlaneGeometry(.03, .014);
  const lm = flat('#ffffff', { hz, side: THREE.DoubleSide });
  const L = new THREE.InstancedMesh(lg, lm, D.leds.length), M = new THREE.Matrix4(), q = new THREE.Quaternion();
  D.leds.forEach((l, i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -l.sd * Math.PI / 2); M.compose(l.p, q, new THREE.Vector3(1, 1, 1)); L.setMatrixAt(i, M); L.setColorAt(i, LED_OFF); });
  L.renderOrder = 3; G.add(L); D.ledMesh = L;
  // floor, ceiling, far wall
  const fm = toon('#ffffff', { map: tx.floor, hz }); tx.floor.repeat.set(20, 40);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 48), fm); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (z0 + z1) / 2); G.add(floor);
  tx.floor.offset.set(0, 0);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(24, 48), flat('#0c1018', { hz })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, ceiling, (z0 + z1) / 2); G.add(ceil);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 8), flat('#101624', { hz })); wall.position.set(0, 3, z1 - 1.5); G.add(wall);
  // outer racks behind each row (backs, darker), so the rows have depth from a high camera
  // cable trays over each row and across the aisle, cables in them, drops into rack tops
  const trayM = toon('#ffffff', { map: tx.tray, hz }), cab = toon('#15181f', { hz }), cab2 = toon('#2b3a56', { hz }), duct = toon('#b8862e', { hz });
  const len = z0 - z1 + 2, ty = RACK.h + .45;
  for (const sd of [-1, 1]) {
    const tr = new THREE.Mesh(new THREE.BoxGeometry(.42, .05, len), trayM); tr.position.set(sd * (half + .32), ty, (z0 + z1) / 2); G.add(tr); ink(tr, 2, { hz });
    for (let c = 0; c < 4; c++) {
      const xx = sd * (half + .18 + c * .08), cm = c === 2 ? cab2 : cab;
      const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(xx, ty + .045, z0 + 1), new THREE.Vector3(xx, ty + .045, z1 - 1)), 1, .022, 6), cm); G.add(t);
    }
    // a muted ochre fibre duct over the outer side
    const dct = new THREE.Mesh(new THREE.BoxGeometry(.16, .1, len), duct); dct.position.set(sd * (half + .78), ty + .22, (z0 + z1) / 2); G.add(dct); ink(dct, 2, { hz });
    // drops: bundles from the tray down into every other rack top
    for (let i = 0; i < n; i += 2) {
      const z = z0 - (i + .5) * RACK.w, xx = sd * (half + .35);
      for (let c = 0; c < 3; c++) {
        const a = new THREE.Vector3(xx + c * .035 * sd, ty, z + (c - 1) * .04), b = new THREE.Vector3(xx + c * .035 * sd + sd * .05, RACK.h, z + (c - 1) * .05);
        const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, new THREE.Vector3((a.x + b.x) / 2 + sd * .04, (a.y + b.y) / 2, a.z), b]), 4, .014, 5), c === 1 ? cab2 : cab); G.add(t);
      }
    }
  }
  // ladder bridges across the aisle with sagging cables
  for (let z = z0 - 1.2; z > z1; z -= 2.4) {
    const br = new THREE.Mesh(new THREE.BoxGeometry(2 * half + .6, .04, .3), trayM); br.position.set(0, ty + .02, z); G.add(br); ink(br, 2, { hz });
    for (let c = 0; c < 3; c++) {
      const t = new THREE.Mesh(new THREE.TubeGeometry(sagCurve(new THREE.Vector3(-half - .3, ty + .06, z - .08 + c * .08), new THREE.Vector3(half + .3, ty + .06, z - .1 + c * .09), .05 + c * .03, 10), 16, .02, 6), c === 1 ? cab2 : cab); G.add(t);
    }
  }
  // dim cold strip lights along the aisle
  for (let z = z0 - .6; z > z1; z -= 2.4) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(.08, .03, 1.3), flat('#a9bddc', { hz })); s.position.set(0, ceiling - .02, z); s.material.color.multiplyScalar(.85); G.add(s);
  }
  // haze sheets: very soft cold layers across the aisle (they give the volume a depth)
  D.haze = [];
  for (let z = z0 - 1.5; z > z1; z -= 2.2) {
    const c = card(G, 2 * half + 2.4, 3.4, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * .62, 0, w / 2, h * .62, w * .55); gr.addColorStop(0, 'rgba(120,150,200,.05)'); gr.addColorStop(1, 'rgba(120,150,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { add: true, px: 40, order: 6 });
    c.position.set(0, 1.6, z); D.haze.push(c);
  }
  // blink: steady, slow pulse, or busy flicker (deterministic hash of the time slot)
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h & 0xffff) / 65536; };
  const col = new THREE.Color();
  D.update = (t, gain = 1) => {
    D.leds.forEach((l, i) => {
      let on;
      if (l.kind === 0) on = 1;
      else if (l.kind === 1) on = hash(l.seed, Math.floor(t * l.rate * 2 + l.ph * 7)) < l.duty ? 1 : .08;
      else on = ((t * l.rate * .4 + l.ph) % 1) < l.duty ? 1 : .1;
      if (l.cold) col.copy(LED_COLD).multiplyScalar(on * 1.6 * gain);
      else col.copy(LED_ON).lerp(LED_HOT, .3).multiplyScalar(on * 2.6 * gain);
      if (on < .5) col.lerp(LED_OFF, .5);
      L.setColorAt(i, col);
    });
    L.instanceColor.needsUpdate = true;
  };
  return D;
}

// a pulled-out server tray: dark PCB with gold traces, RAM rows, capacitors. origin = front centre of the tray, it extends along -X
let PCB = null;
function pcbTex() {
  if (PCB) return PCB;
  PCB = paintTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#141a26'; g.fillRect(0, 0, w, h);
    const R = rng(77);
    g.strokeStyle = 'rgba(201,160,80,.55)'; g.lineWidth = 3; g.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) { if (R() < .5) x += (R() - .5) * 300; else y += (R() - .5) * 300; g.lineTo(x, y); }
      g.stroke(); g.fillStyle = 'rgba(201,160,80,.8)'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
    }
    g.fillStyle = 'rgba(220,225,235,.5)'; g.font = `700 22px ${FONTS.ui}`; g.fillText('TLP-26  REV B', 40, h - 40);
    g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(0, 0, w, h);
  }).tex;
  return PCB;
}
export function buildTray(G, { hz, depth = .75, width = .52 } = {}) {
  const grp = new THREE.Group(); G.add(grp);
  const steel = toon('#4a5468', { hz }), pcb = toon('#ffffff', { map: pcbTex(), hz });
  const pan = new THREE.Mesh(new THREE.BoxGeometry(depth, .03, width), steel); pan.position.set(-depth / 2, 0, 0); grp.add(pan); ink(pan, 2.5, { hz });
  const board = new THREE.Mesh(new THREE.BoxGeometry(depth * .92, .012, width * .9), [steel, steel, pcb, steel, steel, steel]); board.position.set(-depth / 2, .021, 0); grp.add(board);
  // front handle
  const hdl = new THREE.Mesh(new THREE.BoxGeometry(.03, .04, width * .7), toon('#7a8598', { hz })); hdl.position.set(.02, .02, 0); grp.add(hdl); ink(hdl, 2, { hz });
  // RAM sticks either side of the chip
  const ram = toon('#121820', { hz }), ramG = toon('#5e4a24', { hz });
  for (const sz of [1]) for (let i = 0; i < 6; i++) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(depth * .42, .045, .012), ram); r.position.set(-depth * .55, .05, sz * (width * .24 + i * .028)); grp.add(r); ink(r, 1.5, { hz });
    const c = new THREE.Mesh(new THREE.BoxGeometry(depth * .42, .006, .013), ramG); c.position.set(-depth * .55, .075, sz * (width * .24 + i * .028)); grp.add(c);
  }
  // capacitors and a few small chips
  const cap = toon('#2e3442', { hz }), capT = toon('#8c96a8', { hz }), R = rng(5);
  for (let i = 0; i < 10; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .03, 10), cap); c.position.set(-depth * (.1 + R() * .2), .042, (R() - .5) * width * .7); grp.add(c); ink(c, 1.2, { hz }); const t = new THREE.Mesh(new THREE.CylinderGeometry(.0115, .0115, .003, 10), capT); t.position.copy(c.position); t.position.y += .016; grp.add(t); }
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.05, .008, .05), toon('#22262e', { hz })); c.position.set(-depth * (.82 + (i % 2) * .08), .03, (i < 2 ? -1 : 1) * width * .2); grp.add(c); ink(c, 1.2, { hz }); }
  grp.userData = { chipPos: new THREE.Vector3(-depth * .55, .027, 0) };
  return grp;
}

// an open rack on the right-hand row (sd = +1): interior visible, the door swung into the aisle away from +Z,
// a server tray pulled out into the aisle. Returns { tray, chipWorld } ; zc = the rack centre, half = aisle half width
function rackInside(g, w, h) {
  g.fillStyle = '#07090e'; g.fillRect(0, 0, w, h);
  const R = rng(91); let y = h * .04;
  while (y < h * .96) {
    const u = h * (.022 + .022 * Math.floor(R() * 3));
    const gr = g.createLinearGradient(0, y, 0, y + u); gr.addColorStop(0, '#2e3648'); gr.addColorStop(1, '#1a1f2c'); g.fillStyle = gr; g.fillRect(w * .08, y + 2, w * .84, u - 4);
    g.fillStyle = 'rgba(8,10,16,.55)'; for (let k = 0; k < 9; k++) g.fillRect(w * (.34 + k * .06), y + u * .38, w * .03, u * .24);
    if (R() < .7) { g.fillStyle = '#ffb040'; g.fillRect(w * .14, y + u * .4, w * .03, u * .2); }
    y += u;
  }
  g.fillStyle = '#3a4458'; g.fillRect(0, 0, w * .07, h); g.fillRect(w * .93, 0, w * .07, h);
  g.strokeStyle = INK; g.lineWidth = w * .03; g.strokeRect(0, 0, w, h);
}
export function buildOpenRack(G, { half = .85, zc = -6.9, hz, open = 2.95 } = {}) {
  const tx = textures();
  const side = toon('#ffffff', { map: tx.side, hz }), top = toon('#ffffff', { map: tx.top, hz });
  const inside = toon('#ffffff', { map: paintTex(384, 1312, rackInside).tex, hz });
  const body = new THREE.Mesh(new THREE.BoxGeometry(RACK.d, RACK.h, RACK.w), [side, inside, top, side, side, side]);
  body.position.set(half + RACK.d / 2, RACK.h / 2, zc); G.add(body); ink(body, 2.5, { hz });
  // the door: hinged at the back edge (-Z), swung open into the aisle
  const piv = new THREE.Group(); piv.position.set(half, 0, zc - RACK.w / 2); piv.rotation.y = -open; G.add(piv);
  const df = toon('#ffffff', { map: tx.fronts[1], hz });
  const door = new THREE.Mesh(new THREE.BoxGeometry(.025, RACK.h * .98, RACK.w * .97), [df, df, side, side, side, side]); door.position.set(-.0125, RACK.h / 2, RACK.w * .485); piv.add(door); ink(door, 2.5, { hz });
  // the tray, pulled out into the aisle at chest height
  const tray = buildTray(G, { hz, depth: .72, width: .5 }); tray.rotation.y = Math.PI; tray.position.set(half - .5, 1.12, zc);
  const cp = tray.userData.chipPos; const chipWorld = new THREE.Vector3(half - .5 - cp.x, 1.12 + cp.y, zc);
  return { body, door: piv, tray, chipWorld };
}
