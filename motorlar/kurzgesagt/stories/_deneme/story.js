// _deneme : a bench for the kit (not part of the film)
import * as K from '/engine/src/kit.js';
import { person, head, cat } from '/engine/src/figure.js';
export const DUR = 4, FPS = 30, NAME = 'deneme';
export function frame(g, t) {
  K.backdrop(g, '#0d0b40', '#1a1160');
  g.fillStyle = '#fff3c4'; g.fillRect(960, 0, 960, 1080);
  K.pal.ink = '#1b0f52'; K.pal.glow = '#fff6c9';
  person(g, { x: 300, y: 380, s: 1.5, pose: { sit: true, hood: true, handL: [-40, 120], handR: [30, 110], breath: .5 + .5 * Math.sin(t * 2) }, head: { look: [.3, .6], mouth: 'small', hair: 'short' } });
  person(g, { x: 700, y: 330, s: 1.2, c: { top: '#ff6a3d', bottom: '#2f2a8c', skin: '#ffb36b', hair: '#5a1e7a' }, pose: { handL: [-110, 60], handR: [90, 150] }, head: { mouth: 'smile', hair: 'bob', brow: .4 } });
  cat(g, { x: 560, y: 980, s: 1.3, tail: Math.sin(t * 3), look: .4 });
  g.save(); g.translate(1300, 620); g.scale(4, 4); head(g, 0, 0, { look: [0, -.6], mouth: 'o', brow: .8, hair: 'short', blink: t % 2 < .12 ? 1 : 0 }); g.restore();
  person(g, { x: 1700, y: 600, s: .9, c: { skin: '#e84a8f', hair: '#1b0f52', top: '#5fe3c0', bottom: '#5b3fd6' }, pose: { handL: [-80, 20], handR: [80, 20] }, head: { mouth: 'open', hair: 'none', brow: -.6 } });
  K.tag(g, 'Sen', 300, 200, { bg: '#ff2e88' }); K.tag(g, '107.000 km/sa', 1300, 120, { bg: '#2a1470', tip: 'r' });
  K.glow(g, 120, 160, 260, '#ffd35a', .8);
  return { vig: .25 };
}
