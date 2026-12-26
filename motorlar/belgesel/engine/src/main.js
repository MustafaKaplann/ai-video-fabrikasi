// main.js : hikaye.json + voice/zaman.json -> window.render(t). Her kare yalnız t'nin fonksiyonudur.
import * as THREE from 'three';
import { Post } from './post.js';
import { Akis } from './akis.js';
THREE.ColorManagement.enabled = false;
const q = new URLSearchParams(location.search), DIKEY = q.get('kadraj') === 'dikey';
const SCALE = +(q.get('scale') || 1), cift = v => Math.round(v * SCALE / 2) * 2, W = cift(DIKEY ? 1080 : 1920), H = cift(DIKEY ? 1920 : 1080), ORNEK = +(q.get('ornek') || 1);
globalThis.__CW = W; globalThis.__CH = H;
const canvas = document.getElementById('gl'); canvas.width = W; canvas.height = H; canvas.id = 'out'; if (DIKEY) canvas.style.cssText = 'width:auto;height:100vh;margin:auto';
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
try {
  const base = `/stories/${q.get('story')}/`, al = async f => { const r = await fetch(base + f); if (!r.ok) throw new Error(`${f} yok (önce: fabrika.py ses)`); return r.json(); };
  const [hikaye, zaman] = await Promise.all([al('hikaye.json'), al('voice/zaman.json')]);
  const ozel = hikaye.ozel ? await import(base + 'ozel.js') : {};
  const akis = new Akis({ hikaye, zaman, ozel, DIKEY, W, H }), post = new Post(renderer, W, H);
  window.render = t => {
    post.begin(); let look;                               // ORNEK > 1: perde açıklığı içinde alt kareler ortalanır (gerçek hareket bulanıklığı)
    for (let i = 0; i < ORNEK; i++) { look = akis.kare(t, ORNEK > 1 ? (i / ORNEK) * .5 / akis.FPS : 0); post.add(look.scene, look.cam, 1 / ORNEK, look.bg); }
    post.finish(look, look.tl);
  };
  window.__meta = { DUR: akis.DUR, FPS: akis.FPS, NAME: q.get('story'), W, H, CUES: akis.isaretler(), PLANLAR: akis.planlar.map(p => ({ no: p.no, tip: p.tip, t0: p.t0, t1: p.t1, muzik: p.muzik, ton: p.bolumNo })), KART: akis.planlar.filter(p => p.tip === 'bolum').map(p => p.t0) };
  window.__ready = true;
  if (q.has('t')) window.render(+q.get('t'));
  else if (!q.has('capture')) { const t0 = performance.now(); const loop = () => { window.render(((performance.now() - t0) / 1000) % akis.DUR); requestAnimationFrame(loop); }; loop(); }
} catch (e) { window.__hata = e.message || String(e); console.error(window.__hata); }
