// Başlıksız Chrome'da çalışır (ortak/repo_ses.py açar): repoların kendi enstrüman ve efektlerini istenen adlarla üretir, WAV olarak geri yollar.
// Müzik: bütün katmanlar aynı akoru ve vuruşu çalar (belgesel karıştırıcısının düzeni), bu yüzden üst üste binince uyarlar.
import { playVoice, playSynth, startSynthLoop, noteFreq } from '/motorlar/pixelcore/kaynak/skills/pixelcore/assets/engine/audio/synth.js';
import { renderScoreOffline } from '/motorlar/papercraft/kaynak/skills/papercraft/assets/lib/paper-music.js';
import { synthFlap, synthStep, flapParams } from '/motorlar/papercraft/kaynak/skills/papercraft/assets/lib/paper-sound.js';
import * as C from './cpp_enstruman.js';
const SR = 48000, J = await (await fetch('/is.json')).json(), D = J.sure, B = J.vurus, N = Math.ceil(D * SR);
async function yolla(ad, kanallar) {
  const L = kanallar[0], Rr = kanallar[1] || L, f = new Float32Array(L.length * 2); for (let i = 0; i < L.length; i++) { f[2 * i] = L[i]; f[2 * i + 1] = Rr[i]; }
  const r = await fetch('/al/' + encodeURIComponent(ad), { method: 'POST', body: f.buffer }); if (!r.ok) throw new Error('yollanamadı: ' + ad);
}
const kanal = b => [b.getChannelData(0), b.getChannelData(b.numberOfChannels > 1 ? 1 : 0)];
const midi = m => 440 * 2 ** ((m - 69) / 12);
// ---- müzik katmanları: o = {t, d, b (bas), a:[üç nota], i (kaçıncı ölçü)}
const PAPER = {
  piyano: (o, n) => { n.push({ t: o.t, midi: o.b + 12, vel: .22, pan: -.2 }); o.a.forEach((m, k) => n.push({ t: o.t + .028 * k, midi: m, vel: .15, pan: -.2 + k * .14 })); const e = o.i % 2 ? [[1.5, 1], [2, 2], [3, 0]] : [[1, 2], [2.5, 1]]; for (const [q, k] of e) n.push({ t: o.t + q * B, midi: o.a[k] + 12, vel: .24, pan: .15 }); },
  arp: (o, n) => [0, 1, 2, 1, 0, 1, 2, 1].forEach((k, q) => n.push({ kind: 'harp', t: o.t + q * B / 2, midi: o.a[k] + (q > 3 ? 24 : 12), vel: .14, pan: q % 2 ? .3 : -.3 })),
  can: (o, n) => { n.push({ kind: 'bell', t: o.t, midi: o.a[2] + 12, vel: .12, pan: .2 }); if (o.i % 2) n.push({ kind: 'bell', t: o.t + 2.5 * B, midi: o.a[1] + 24, vel: .07, pan: -.25 }); },
};
const PIKSEL = {
  pad: (o, c) => o.a.forEach(m => c('pad', midi(m), o.t, 4 * B - .1, 1)),
  org: (o, c) => o.a.forEach(m => c('organ', midi(m), o.t, 4 * B - .1, .8)),
  bas: (o, c) => [0, 1.5, 2, 3.5].forEach(q => c('bass', midi(o.b), o.t + q * B, .28, 1)),
  arpej: (o, c) => [0, 1, 2, 1, 0, 2, 1, 2].forEach((k, q) => c('pluck', midi(o.a[k] + 12), o.t + q * B / 2, .2, 1)),
  can: (o, c) => [0, 2].forEach(q => c('bell', midi(o.a[q ? 1 : 2] + 12), o.t + q * B, .1, .8)),
  davul: (o, c) => { [0, 2].forEach(q => c('kick', 0, o.t + q * B, .25, .8)); [1, 3].forEach(q => c('clap', 0, o.t + q * B, .14, .5)); for (let q = 0; q < 8; q++) c('hat', 0, o.t + q * B / 2, .05, q % 2 ? .5 : .3); },
};
const CPP = {      // {ses üretici, t, g}
  yayli: (o, c) => { c('y0' + o.b, () => C.yayli(4 * B + .25, o.b + 12, 0, o.b), o.t, 1, -.3); o.a.forEach((m, k) => c('y' + m, () => C.yayli(4 * B + .25, m, 1, m), o.t, .62, -.1 + k * .25)); },
  flut: (o, c) => (o.i % 2 ? [[0, 1.5, 2], [1.5, .5, 1], [2, 2, 0]] : [[0, 2, 0], [2, 1, 1], [3, 1, 2]]).forEach(([q, u, k]) => c('f' + (o.a[k] + 12) + u, () => C.flut(u * B - .03, o.a[k] + 12, k + 5), o.t + q * B, .8, .25)),
  telli: (o, c) => [[0, o.b + 12], [1, o.a[0]], [1.5, o.a[1]], [2, o.a[2]], [3, o.a[1]], [3.5, o.a[2]]].forEach(([q, m]) => c('t' + m, () => C.telli(1.6, m, m < 55, m), o.t + q * B, .8, q % 2 ? .3 : -.2)),
  davul: (o, c) => [[0, 73.42, 1, 1], [1.5, 116.54, .6, .4], [2, 73.42, .9, .7], [3, 116.54, .6, .45], [3.5, 116.54, .6, .3]].forEach(([q, f, s, g]) => c('d' + f + s, () => C.davul(f, s, f | 0), o.t + q * B, g, f > 90 ? .3 : -.15)),
};
const depo = new Map(), nota = (k, u) => { if (!depo.has(k)) depo.set(k, u()); return depo.get(k); };
async function muzik(tam, olcu) {
  const [repo, ad] = tam.split(':');
  if (repo === 'papercraft') { const n = []; for (const o of olcu) PAPER[ad](o, n); return kanal(await renderScoreOffline({ notes: n, fadeIn: .02, fadeOut: .1 }, D, { sampleRate: SR })); }
  if (repo === 'pixelcore') { const x = new OfflineAudioContext(2, N, SR); for (const o of olcu) PIKSEL[ad](o, (v, f, t, len, g) => { if (t < D - .05) playVoice(x, x.destination, v, f, { when: t, len, gain: g }); }); return kanal(await x.startRendering()); }
  const L = new Float32Array(N), Rr = new Float32Array(N);
  for (const o of olcu) CPP[ad](o, (k, u, t, g, pan) => { const s = nota(k, u), i0 = Math.round(t * SR), l = g * Math.sqrt(.5 * (1 - .88 * pan)), r = g * Math.sqrt(.5 * (1 + .88 * pan)); for (let j = 0; j < s.length && i0 + j < N; j++) { L[i0 + j] += s[j] * l; Rr[i0 + j] += s[j] * r; } });
  return [L, Rr];
}
async function efekt(tam, no) {
  const [repo, ad] = tam.split(':'), s = no + 1;
  if (repo === 'pixelcore') { const x = new OfflineAudioContext(2, SR * 3, SR); playSynth(x, x.destination, ad, { pitch: [1, .94, 1.07][no] }); return kanal(await x.startRendering()); }
  if (repo === 'cpp') return [ad === 'davul' ? C.davul(73.42, 1, s) : ad === 'tahta' ? C.tahta([420, 380, 460][no], s) : ad === 'altin' ? C.metal([900, 840, 980][no], true, s) : C.metal([620, 580, 680][no], false, s)];
  if (ad.startsWith('adim-')) return [synthStep({ surface: { cim: 'grass', yol: 'path', ahsap: 'wood', su: 'water' }[ad.slice(5)], foot: no % 2, seed: s, sr: SR }).buf];
  const size = { kucuk: .15, orta: .5, buyuk: 1 }[ad.split('-')[1]] ?? .5, up = !ad.startsWith('kapan'), P = flapParams({ size, up, seed: s }); return [synthFlap({ size, up, pitch: P.pitch, dur: P.dur, seed: P.synthSeed, sr: SR })];
}
async function ortam(ad, sure) { const x = new OfflineAudioContext(2, Math.ceil(sure * SR), SR); startSynthLoop(x, x.destination, ad); return kanal(await x.startRendering()); }
try {
  for (const m of J.muzik) await yolla('m_' + m.ad.replace(':', '_'), await muzik(m.ad, m.olcu));
  for (const e of J.efekt) for (let k = 0; k < 3; k++) await yolla(`e_${e.replace(':', '_')}_${k}`, await efekt(e, k));
  for (const o of J.ortam) await yolla('o_' + o.no, await ortam(o.id, o.sure));
  await fetch('/bitti', { method: 'POST', body: '' });
} catch (e) { await fetch('/hata', { method: 'POST', body: String(e && e.stack || e) }); }
