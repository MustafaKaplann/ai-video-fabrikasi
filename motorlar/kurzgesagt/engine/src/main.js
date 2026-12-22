// main.js : loads a story and exposes window.render(t) for frame-exact capture (no Remotion, no realtime clock).
// URL: /engine/index.html?story=durmuyorsun[&scale=0.5]
// A story module exports: DUR, FPS, NAME, LINES, CUES, optional setup(ctx), and frame(g, t, ctx) that paints one frame
// in 1920 x 1080 units and returns a look ({ grain, vig, vigColor }) for the finishing pass.
import { finish, W, H, kadraj } from './kit.js';

const q = new URLSearchParams(location.search);
const STORY = q.get('story') || 'durmuyorsun';
const SCALE = parseFloat(q.get('scale') || '1');
kadraj(q.get('kadraj'));
const out = document.getElementById('out');
out.width = Math.round(W * SCALE); out.height = Math.round(H * SCALE);
const g = out.getContext('2d');

// every weight the kit writes with must be loaded before the first frame, or the first labels come out in a fallback face
await Promise.all(['500', '600', '700', '800', 'italic 700'].map(w => document.fonts.load(`${w} 40px Poppins`, 'Ağış İğne 0123')));
const base = `/stories/${STORY}/`;
const story = await import(base + 'story.js');
const ctx = { W, H, S: SCALE, fps: story.FPS || 30, base };
if (story.setup) await story.setup(ctx);

window.render = t => {
  g.setTransform(SCALE, 0, 0, SCALE, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  const look = story.frame(g, t, ctx) || {};
  g.setTransform(SCALE, 0, 0, SCALE, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  finish(g, look, Math.round(t * ctx.fps));
};
window.__meta = { DUR: story.DUR, FPS: story.FPS || 30, NAME: story.NAME || STORY, W, H, CUES: story.CUES || [], LINES: story.LINES || [],
  SHOTS: (story.SHOTS || []).map(s => ({ id: s.id, t0: s.t0, t1: s.t1 })) };
window.__ready = true;
if (!q.has('capture')) { const t0 = performance.now() - parseFloat(q.get('t') || '0') * 1000; const loop = () => { window.render(((performance.now() - t0) / 1000) % story.DUR); requestAnimationFrame(loop); }; loop(); }
