// _sablon : the smallest working story of the money-story style (16:9, 30 fps, 9.2 s). Copy this folder to start a new one:
//   stories/<new-name>/  ->  node render.mjs <new-name> --stills=1,4,6
// It is the sample film's story.js without its voice time map (zaman.js): shots, voice lines and cues all live on one timeline.
//
// Each shot is a module in shots/<mod>.js:
//   export async function setup(ctx, G)          build into the THREE.Group G (hidden unless the shot is on screen)
//   export function frame(tl, ctx, G, info)       set ctx.cam for local time tl (s from shot start), return a post look
//   export function overlay(g, tl, ctx, info)     optional 2D on top (1920 x 1080 space): labels, tags, captions
//   export const CUES = [{ t, k, v }]             optional sound cues, t relative to the shot start (see engine/audio/mix.py)
// info = { id, mod, t0, t1, dur, v (variant), t (absolute time), prev, next }
// Two shot kinds need no module: 'kart' (black typed card) and 'bolum' (chapter card).
import * as THREE from 'three';
import { typeCard, chapterCard, typeTimes, loadFonts, ramp } from '/engine/src/kit.js';

export const NAME = 'sablon'; export const FPS = 30;
export const SHOTS = [
  { id: 'a01', mod: 'oda', t0: 0.00, t1: 3.20, v: 'genis' },
  { id: 'k01', mod: 'kart', t0: 3.20, t1: 5.20, text: 'Fiyatı: bir ev.', start: .05, yaz: 1.3 },
  { id: 'a02', mod: 'oda', t0: 5.20, t1: 7.00, v: 'yakin', in: 'whip' },
  { id: 'b01', mod: 'bolum', t0: 7.00, t1: 9.20, num: '1. BÖLÜM', title: 'Başlık' },
];
export const DUR = 9.2;
// voice: [line id, start (s)]. Files are voice/satir/<id>.wav; who speaks (kim) is in voice/satirlar.json.
// Empty here: the template has no voice. Example: [['L01a', 0.30], ['L01b', 1.90]]
export const LINES = [];
export const CUES = [];
// quiet stretch for the master (s from, s to, dB): the chapter card, the reference's only quiet place
export const QUIET = [[7.0, 9.2, -7]];

const WHIP = .13;               // half length of a whip / dive (s): the reference's flowing transitions last .3-.4 s
const MODS = {}, GROUPS = {};
const DEFAULT_LOOK = { bg: '#000000', bloom: .6, bloomAt: .95, vignette: .5, vigSize: 1, grain: .02, coc: 0, sat: 1, contrast: 1 };

export async function setup(ctx) {
  await loadFonts();
  for (let i = 0; i < SHOTS.length; i++) { SHOTS[i].dur = SHOTS[i].t1 - SHOTS[i].t0; SHOTS[i].prev = SHOTS[i - 1]?.id; SHOTS[i].next = SHOTS[i + 1]?.id; }
  for (const s of SHOTS) {
    if (s.mod === 'kart' || s.mod === 'bolum' || MODS[s.mod]) continue;
    const m = await import(`./shots/${s.mod}.js`);
    const G = new THREE.Group(); G.visible = false; ctx.scene.add(G);
    await m.setup(ctx, G);
    MODS[s.mod] = m; GROUPS[s.mod] = G;
  }
  // sound cues: module cues (relative to each of its shots) + typing ticks + transition swooshes
  for (const s of SHOTS) {
    const m = MODS[s.mod];
    if (m?.CUES) for (const c of (typeof m.CUES === 'function' ? m.CUES(s) : m.CUES)) if (c.v == null || c.v === s.v) CUES.push({ ...c, t: +(s.t0 + c.t).toFixed(3), shot: s.id });
    if (s.mod === 'kart') for (const tt of typeTimes(s.text, { start: s.start, dur: s.yaz })) CUES.push({ t: +(s.t0 + tt).toFixed(3), k: 'yazi', shot: s.id });
    if (s.mod === 'kart' || s.mod === 'bolum') CUES.push({ t: s.t0, k: s.mod === 'bolum' ? 'bolum' : 'kart', shot: s.id });
    if (s.in) CUES.push({ t: +(s.t0 - WHIP).toFixed(3), k: s.in, shot: s.id });
  }
  CUES.sort((a, b) => a.t - b.t);
}

const shotAt = t => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].t0 <= t) i++; return SHOTS[i]; };

export function frame(t, ctx) {
  const s = shotAt(t), tl = t - s.t0;
  for (const k in GROUPS) GROUPS[k].visible = (k === s.mod);
  let look = { ...DEFAULT_LOOK };
  const m = MODS[s.mod];
  if (m) {
    // calm: scale the shot's camera move about its mid-shot pose (1 = as built, .12-.25 = a slow creep that the
    // measurement counts as "still", like the reference's still camera)
    let ref = null;
    if (s.calm != null) {
      m.frame(s.dur / 2, ctx, GROUPS[s.mod], { ...s, t: s.t0 + s.dur / 2 });
      ref = { p: ctx.cam.position.clone(), q: ctx.cam.quaternion.clone(), f: ctx.cam.fov };
    }
    look = { ...look, ...(m.frame(tl, ctx, GROUPS[s.mod], { ...s, t }) || {}) };
    if (ref) {
      const c = ctx.cam, k = s.calm;
      c.position.lerpVectors(ref.p, c.position.clone(), k);
      c.quaternion.copy(ref.q.clone().slerp(c.quaternion, k));
      c.fov = ref.f + (c.fov - ref.f) * k;
    }
  }
  // flowing transitions into the next shot (out) or from the previous one (in)
  const nx = SHOTS[SHOTS.indexOf(s) + 1];
  const tr = (kind, k, dir) => {
    const e = k * k, px = 1100 * k;
    if (kind === 'whip') { look.shift = [dir * e * .45, 0]; look.smear = [px, 0]; }
    if (kind === 'dive') { look.shift = [0, -dir * e * .45]; look.smear = [0, px]; }
  };
  if (nx?.in && t > nx.t0 - WHIP) tr(nx.in, ramp(t, nx.t0 - WHIP, nx.t0), 1);
  if (s.in && tl < WHIP) tr(s.in, 1 - ramp(tl, 0, WHIP), -1);
  // the measured finish of the sample film, applied over every shot: a third of the built vignette, fine grain,
  // 60 % of the lens blur, 80 % saturation (olcumler/README.md, section 10)
  look.vignette = (look.vignette ?? .5) * .35; look.grain = Math.min(look.grain ?? .009, .009);
  look.coc = (look.coc ?? 0) * .6; look.sat = (look.sat ?? 1) * .8;
  return look;
}

export function overlay(g, t, ctx, look) {
  const s = shotAt(t), tl = t - s.t0;
  if (s.mod === 'kart') return typeCard(g, s.text, tl, { start: s.start, dur: s.yaz, size: s.size ?? 112 });
  if (s.mod === 'bolum') return chapterCard(g, s.num, s.title, tl);
  const m = MODS[s.mod];
  if (m?.overlay) m.overlay(g, tl, ctx, { ...s, t });
}
