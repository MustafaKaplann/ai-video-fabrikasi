// Laleden yapay zekâya : the 88.6 s sample film of the money-story style (16:9, 30 fps).
// 0 - 23.1 hook (Paper Billions' measured skeleton: cold open, typed card 1, one picture per sentence, typed card 2)
// 23.1 - 53.6 continuation (skit, split screen, map, card 3, 3D, date, the silent auction, chapter card)
// 53.6 - 86.6 chapter 1 opens in DAYLIGHT (v5: a night-only film felt too dark): 1594 Leiden garden in sun, the flamed
//             tulip + card 4, the merchant's golden-hour garden, the painter, the garden in winter, the tulip book + card 5,
//             a Haarlem street at dusk, and the wind that gives the trade its name
//
// Each shot is a module in shots/<mod>.js:
//   export async function setup(ctx, G)          build into the THREE.Group G (hidden unless the shot is on screen)
//   export function frame(tl, ctx, G, info)       set ctx.cam for local time tl (s from shot start), return a post look
//   export function overlay(g, tl, ctx, info)     optional 2D on top (1920 x 1080 space): labels, tags, captions
//   export const CUES = [{ t, k }]                optional sound cues, t relative to the shot start (see audio/mix.py)
// info = { id, mod, t0, t1, dur, v (variant), t (absolute time), prev, next }
// One module may serve several shots (variants), e.g. s01_meyhane 'genis' and 'orta'.
import * as THREE from 'three';
import { typeCard, chapterCard, typeTimes, loadFonts, ramp, clamp01 } from '/engine/src/kit.js';
// v6 (2026-12-05): the final narration (Google AI Studio, one narrator). The shots stay on the old 86.6 s timeline; zaman.js (written by
// a one-off voice-fitting script, not included) maps film time -> old time, so where the new voice needs more room the film plays a little slower.
import { NEW_DUR, LINES as VLINES, oldOf, newOf } from './zaman.js';

export const NAME = 'laleden_yapay_zekaya'; export const FPS = 30;
export const SHOTS = [
  { id: 's01a', mod: 's01_meyhane', t0: 0.00, t1: 2.30, v: 'genis' },
  { id: 's01b', mod: 's01_meyhane', t0: 2.30, t1: 3.75, v: 'orta', calm: .15 },
  { id: 's02', mod: 's02_fanus', t0: 3.75, t1: 6.05 },
  { id: 's03', mod: 'kart', t0: 6.05, t1: 7.90, text: 'Fiyatı: bir ev.', start: .05, yaz: 1.35 },
  { id: 's04', mod: 's04_kanal_evi', t0: 7.90, t1: 9.10 },
  { id: 's05', mod: 's05_el_sikisma', t0: 9.10, t1: 10.30, calm: .25 },
  { id: 's06', mod: 's06_toprak', t0: 10.30, t1: 11.75, in: 'dive' },
  { id: 's07a', mod: 's07_senet', t0: 11.75, t1: 13.20, v: 'yazi' },
  { id: 's07b', mod: 's07_senet', t0: 13.20, t1: 14.70, v: 'muhur', calm: .12 },
  { id: 's08a', mod: 's08a_el_degistirme', t0: 14.70, t1: 15.90 },
  { id: 's08b', mod: 's08b_vazolar', t0: 15.90, t1: 17.50 },
  { id: 's09', mod: 's09_fanus_cip', t0: 17.50, t1: 20.80 },
  { id: 's10', mod: 'kart', t0: 20.80, t1: 22.90, text: 'Bu sefer adı: yapay zekâ.', start: .08, yaz: 1.45 },
  { id: 's11', mod: 's11_skec', t0: 22.90, t1: 26.35 },
  { id: 's12', mod: 's12_bolunmus', t0: 26.35, t1: 29.65 },
  { id: 's13a', mod: 's13_harita', t0: 29.65, t1: 32.60, v: 'a', in: 'whip' },
  { id: 's13b', mod: 's13_harita', t0: 32.60, t1: 35.05, v: 'b' },
  { id: 's14', mod: 'kart', t0: 35.05, t1: 37.20, text: 'Hikâyenin büyük kısmı abartı.', start: .08, yaz: 1.5, size: 96 },
  { id: 's15', mod: 's15_kanal_evleri', t0: 37.20, t1: 39.55 },
  { id: 's16a', mod: 's16_veri_merkezi', t0: 39.55, t1: 41.40, v: 'koridor' },
  { id: 's16b', mod: 's16_veri_merkezi', t0: 41.40, t1: 43.35, v: 'cip' },
  { id: 's17', mod: 's17_almanak', t0: 43.35, t1: 46.40 },
  { id: 's18', mod: 's18_muzayede', t0: 46.40, t1: 50.00 },
  { id: 's19', mod: 's19_sonen_isik', t0: 50.00, t1: 51.40 },
  { id: 's20', mod: 'bolum', t0: 51.40, t1: 53.60, num: '1. BÖLÜM', title: 'Rüzgâr Ticareti' },
  // ---- v5 chapter 1: day -> mid light -> dusk
  { id: 'g01', mod: 'g01_bahce', t0: 53.60, t1: 56.10, v: 'genis' },
  { id: 'g02', mod: 'g02_clusius', t0: 56.10, t1: 58.40, v: 'bahce' },
  { id: 'g03', mod: 'g01_bahce', t0: 58.40, t1: 60.25, v: 'acilis' },
  { id: 'g04', mod: 'g04_alevli', t0: 60.25, t1: 62.25 },
  { id: 'g05', mod: 'kart', t0: 62.25, t1: 64.15, text: 'Sebebi: bir virüs.', start: .05, yaz: 1.2 },
  { id: 'g06', mod: 'g02_clusius', t0: 64.15, t1: 66.40, v: 'buyutec' },
  { id: 'o01', mod: 'o01_tuccar', t0: 66.40, t1: 69.00, in: 'whip' },
  { id: 'o02', mod: 'o02_ressam', t0: 69.00, t1: 71.00 },
  { id: 'o03', mod: 'g01_bahce', t0: 71.00, t1: 72.75, v: 'solma' },
  { id: 'o04', mod: 'g01_bahce', t0: 72.75, t1: 74.75, v: 'kis' },
  { id: 'o05', mod: 'o05_kapi', t0: 74.75, t1: 76.40 },
  { id: 'o06', mod: 'kart', t0: 76.40, t1: 78.30, text: 'Gördüğü: bir resim.', start: .06, yaz: 1.25 },
  { id: 'o07', mod: 'o02_ressam', t0: 78.30, t1: 80.20, v: 'katalog' },
  { id: 'a01', mod: 'a01_sokak', t0: 80.20, t1: 83.00, in: 'whip' },
  { id: 'a02', mod: 'a01_sokak', t0: 83.00, t1: 86.60, v: 'ruzgar' },
];
export const OLD_DUR = 86.6;
export const DUR = NEW_DUR;   // 88.6 s with the AI Studio voice
// voice: [phrase id, file start (s, film time)]. Files are voice/satir/<id>.wav (the narration cut into phrases).
export const LINES = VLINES;
export const CUES = [];
// quiet stretch for the master (s from, s to, dB): the chapter card, the reference's only quiet place
export const QUIET = [[newOf(51.3), newOf(53.6), -7]];

const WHIP = .13;               // half length of a whip / dive (s): Paper's flowing transitions last .3-.4 s (measured, with the camera move around it)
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
  for (const c of CUES) c.t = +newOf(c.t).toFixed(3);          // cue times are built on the old timeline
  CUES.sort((a, b) => a.t - b.t);
}

const shotAt = t => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].t0 <= t) i++; return SHOTS[i]; };

export function frame(tf, ctx) {
  const t = oldOf(tf);            // film time -> the old timeline the shots are built on
  const s = shotAt(t), tl = t - s.t0;
  for (const k in GROUPS) GROUPS[k].visible = (k === s.mod);
  let look = { ...DEFAULT_LOOK };
  const m = MODS[s.mod];
  if (m) {
    // calm: scale the shot's camera move about its mid-shot pose (1 = as built, .15 = a slow drift). v2 measured the
    // first 20 s at 10 % still camera vs Paper's 22-34 %, so a few hook shots creep instead of travelling.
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
  // the measured finish, applied over every shot (v1 measured against the reference: vignette corner/centre .17-.22 vs
  // .33-1.10, grain 2.3 vs 0.9-2.0, gradient fills 81 % vs 31-65 %, warm 39-42 % vs 14-40 %):
  // v2 again: vignette .29 (hook) vs .44-.67, grain 2.7 vs 1.5-1.9, warm 51 % / 41 % vs 4-40 / 14-21, coloured 41 % vs 18-31 (20-50 s)
  // -> a third of the built vignette, finer grain, 60 % of the lens blur, 80 % saturation
  look.vignette = (look.vignette ?? .5) * .35; look.grain = Math.min(look.grain ?? .009, .009);
  look.coc = (look.coc ?? 0) * .6; look.sat = (look.sat ?? 1) * .8;
  return look;
}

export function overlay(g, tf, ctx, look) {
  const t = oldOf(tf);
  const s = shotAt(t), tl = t - s.t0;
  if (s.mod === 'kart') return typeCard(g, s.text, tl, { start: s.start, dur: s.yaz, size: s.size ?? 112 });
  if (s.mod === 'bolum') return chapterCard(g, s.num, s.title, tl);
  const m = MODS[s.mod];
  if (m?.overlay) m.overlay(g, tl, ctx, { ...s, t });
}
