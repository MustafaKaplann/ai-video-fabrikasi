// main.js : loads a story and exposes window.render(t) for frame-exact capture (no Remotion, no realtime clock).
// URL: /engine/index.html?story=laleden-yapay-zekaya[&scale=0.5][&t=12.3 (freeze one moment in the browser)]
// Colour: no colour management. A colour painted on a canvas is the colour on screen; blur and bloom run on those values.
import * as THREE from 'three';
import { Post } from './post.js';

THREE.ColorManagement.enabled = false;
const q = new URLSearchParams(location.search);
const STORY = q.get('story') || 'laleden-yapay-zekaya';
const SCALE = parseFloat(q.get('scale') || '1');
// kadraj: ?kadraj=dikey -> 1080 x 1920 (Reels/Shorts), yoksa 1920 x 1080. Hikâye ctx.BW / ctx.BH / ctx.DIKEY ile yerleşimi seçer.
const DIKEY = q.get('kadraj') === 'dikey';
const BW = DIKEY ? 1080 : 1920, BH = DIKEY ? 1920 : 1080;
globalThis.__KADRAJ = { BW, BH, DIKEY };
const W = Math.round(BW * SCALE), H = Math.round(BH * SCALE);

const glc = document.getElementById('gl'), out = document.getElementById('out');
glc.width = W; glc.height = H; out.width = W; out.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
const g = out.getContext('2d');

const base = `/stories/${STORY}/`;
const story = await import(base + 'story.js');
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(35, W / H, .05, 600);
const ctx = { THREE, scene, cam, renderer, W, H, BW, BH, DIKEY, S: SCALE, fps: story.FPS || 30, base };
await story.setup(ctx);
const post = new Post(renderer, W, H);

window.render = (t) => {
  const look = story.frame(t, ctx) || {};
  cam.near = look.near ?? .05; cam.far = look.far ?? 600; cam.updateProjectionMatrix();
  post.render(scene, cam, look, t);
  g.globalAlpha = 1; g.drawImage(glc, 0, 0);
  if (story.overlay) { g.save(); g.scale(W / BW, H / BH); story.overlay(g, t, ctx, look); g.restore(); }
};
window.__meta = { DUR: story.DUR, FPS: story.FPS || 30, NAME: story.NAME || STORY, W, H, CUES: story.CUES || [], LINES: story.LINES || [], SHOTS: story.SHOTS || [], QUIET: story.QUIET || [] };
window.__ready = true;
if (q.has('t')) window.render(+q.get('t'));
else if (!q.has('capture')) { const t0 = performance.now(); const loop = () => { window.render(((performance.now() - t0) / 1000) % story.DUR); requestAnimationFrame(loop); }; loop(); }
