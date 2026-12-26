// parcalar.js : karanlık belgesel stilinin yapı taşları. Hazır görsel, doku ya da model yok; hepsi kod.
import * as THREE from 'three';
export const kls = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ara = (t, a, b) => kls((t - a) / (b - a));
export const yum = x => { x = kls(x); return x * x * x * (x * (x * 6 - 15) + 10); };           // yumuşak giriş çıkış
export const cik = (x, p = 4) => 1 - Math.pow(1 - kls(x), p);                                    // hızlı giriş, uzun oturma (referans kamerası)
export const lerp = (a, b, k) => a + (b - a) * k;
export function rng(s = 1) { s >>>= 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// anahtar kareler: [[t, deger|[..], easing?], ...]
export function yol(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const k = (K[i][2] || yum)(ara(t, K[i - 1][0], K[i][0])), a = K[i - 1][1], b = K[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], k)) : lerp(a, b, k); } return K[K.length - 1][1]; }

export const GUR = `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*vn(p); p=p*2.03+vec3(17.1,9.2,3.7); a*=.5; } return s; }
`;
const VS = `varying vec2 vUv; varying vec3 vP; void main(){ vUv=uv; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const uni = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: Array.isArray(v) ? (v.length === 3 ? new THREE.Vector3(...v) : new THREE.Vector2(...v)) : v }]));
const yer = (m, o) => { if (o.pos) m.position.set(...o.pos); if (o.rot) m.rotation.set(...o.rot); m.renderOrder = o.order ?? 0; m.frustumCulled = false; return m; };
export function kart(p, w, h, frag, u = {}, o = {}) {
  const mat = new THREE.ShaderMaterial({ vertexShader: VS, uniforms: uni({ T: 0, ...u }), transparent: true, depthWrite: false, depthTest: o.test ?? false, side: THREE.DoubleSide,
    blending: o.carp ? THREE.MultiplyBlending : o.add ? THREE.AdditiveBlending : THREE.NormalBlending, fragmentShader: `precision highp float; varying vec2 vUv; varying vec3 vP; uniform float T;${GUR}${frag}` });
  const m = yer(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat), o); m.u = mat.uniforms; p.add(m); return m;
}
// ---- gökyüzü: kıvrılan duman bulutları, arkadan aydınlanır; simsek = 0..1 ilk ışık
export const gokyuzu = (p, w, h, o = {}) => kart(p, w, h, `uniform vec3 c0,c1,c2,c3,kizil; uniform vec2 gunes; uniform float simsek,olcek,ufuk,tohum,lekeG;
 float yog(vec2 q){ vec3 r=vec3(q*olcek,T*.05+tohum); vec2 w=vec2(fbm(r+3.1),fbm(r+vec3(5.2,1.3,2.)))-.5; vec3 b=vec3(q*olcek+w*1.15,T*.035+tohum); float k=0.,a=.5; vec3 e=b*2.1; for(int i=0;i<4;i++){ k+=a*(1.-abs(2.*vn(e)-1.)*1.15); e=e*2.1+7.3; a*=.5; } return fbm(b)*.70+k*.36-.01; }
 void main(){ float oran=${(w / h).toFixed(3)}; vec2 q=(vUv-.5)*vec2(oran,1.), g=(gunes-.5)*vec2(oran,1.);
  vec2 yon=normalize(g-q+1e-4); float d=yog(q), d2=yog(q+yon*.022), d3=yog(q+yon*.09); float kenar=clamp((d-d2)*9.+.42,0.,1.), hacim=clamp((d-d3)*4.+.5,0.,1.);
  float uz=length(q-g), par=exp(-uz*uz*5.); float ince=smoothstep(.62,.40,d);
  float k=ince*.55+kenar*.26+hacim*.24+par*.30-.20+ufuk*smoothstep(.62,.18,vUv.y)*.4;
  vec3 c=mix(c0,c1,smoothstep(.10,.42,k)); c=mix(c,c2,smoothstep(.40,.70,k)); c=mix(c,c3,smoothstep(.68,1.05,k));
  float leke=smoothstep(.44,.60,fbm(vec3(q*olcek*.55+9.,tohum+T*.01))); c=mix(c,kizil*(.25+k*1.25),leke*lekeG);
  c+=c3*simsek*(par*1.3+ince*.35)*(.3+kenar); gl_FragColor=vec4(c,1.); }`,
  { c0: [.045, .034, .032], c1: [.24, .13, .10], c2: [.72, .36, .22], c3: [1.35, .98, .72], kizil: [.95, .07, .045], lekeG: .75, gunes: [.5, .5], simsek: 0, olcek: 2.2, ufuk: 0, tohum: 1, ...o.u }, o);
// ---- ateş / patlama
export const ates = (p, w, h, o = {}) => kart(p, w, h, `uniform float guc,tohum,ol; void main(){ vec2 q=vUv; q.x=(q.x-.5)*${(w / h).toFixed(3)}; float y=vUv.y;
  vec3 r=vec3(q.x*ol,q.y*ol*.75-T*1.55,T*.45+tohum); float w1=fbm(r*.8+4.)-.5; float n=fbm(r+vec3(w1*2.8,w1*1.2,0.)); float ince=1.-abs(2.*fbm(r*2.1+vec3(0.,-T*.6,0.))-1.);
  float yan=smoothstep(0.,.34,vUv.x)*smoothstep(1.,.66,vUv.x); float boy=.35+.65*fbm(vec3(q.x*1.3+tohum,T*.5,2.));
  float ip2=pow(ince,3.); float f=n*1.25+ip2*.42-y/max(boy,.05)*.95+.08; f*=yan; f=smoothstep(.34,.86,f)*guc*smoothstep(0.,.05+.16*vn(vec3(q.x*2.3+tohum,T*1.2,5.)),y);
  vec3 c=vec3(1.5,.24,.03)*f+vec3(1.3,.75,.16)*f*f*1.7+vec3(.9,.9,.7)*pow(f,4.)*2.; gl_FragColor=vec4(c*.80,1.); }`, { guc: 1, tohum: 0, ol: 3, ...o.u }, { add: true, ...o });
export const patlama = (p, w, h, o = {}) => kart(p, w, h, `uniform float k,tohum; float kb(vec3 s){ float a=.55,r=0.; for(int i=0;i<5;i++){ r+=a*(1.-pow(abs(2.*vn(s)-1.),.8)); s=s*1.95+vec3(3.1,1.7,T*.05); a*=.52; } return r; }
  float yk(vec2 q){ vec3 s=vec3(q*2.3,tohum+k*.9); float R=.24+.62*k; float r=length(q*vec2(1.,1.15)-vec2(0.,-.12)); return (R-r)/R+(kb(s+fbm(s*.9)*.7)-.62)*1.05; }
  void main(){ vec2 q=(vUv-.5)*2.; float d=yk(q); float a=smoothstep(-.04,.24,d); float L=clamp((d-yk(q+vec2(-.035,.055)))*5.+.55,0.,1.); float isi=clamp(d*.85+L*.55-k*.62+.02,0.,1.);
  vec3 c=mix(vec3(.20,.05,.022),vec3(1.05,.22,.04),smoothstep(.10,.32,isi)); c=mix(c,vec3(1.9,.95,.30),smoothstep(.28,.52,isi)); c=mix(c,vec3(3.2,2.8,2.1),smoothstep(.48,.80,isi)); c*=.55+.6*L;
  a*=smoothstep(1.,.86,max(abs(q.x),abs(q.y)))*smoothstep(1.,.75,k)*step(.001,k); gl_FragColor=vec4(c,a); }`, { k: 0, tohum: 3, ...o.u }, o);
export const sis = (p, w, h, o = {}) => kart(p, w, h, `uniform vec3 renk; uniform float guc,ol,hiz; void main(){ vec2 q=(vUv-.5)*vec2(${(w / h).toFixed(2)},1.); float n=fbm(vec3(q*ol+vec2(T*hiz,0.),T*.06)); n=smoothstep(.32,.75,n);
  float m=smoothstep(0.,.3,vUv.x)*smoothstep(1.,.7,vUv.x)*smoothstep(0.,.4,vUv.y)*smoothstep(1.,.5,vUv.y); gl_FragColor=vec4(renk,n*m*guc); }`, { renk: [.5, .15, .06], guc: .5, ol: 2, hiz: .08, ...o.u }, o);
// ---- boyanmış düz kart (canvas). bul = odak dışı bulanıklık (px)
export function boya(p, w, h, ciz, o = {}) {
  const ppu = Math.min(o.ppu ?? 100, 4096 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.ceil(w * ppu); c.height = Math.ceil(h * ppu); let g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8;
  const m = yer(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: o.test ?? false, side: THREE.DoubleSide, opacity: o.opak ?? 1, color: new THREE.Color(...(o.renk ?? [1, 1, 1])), blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending })), o);
  m.yenile = (...a) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.save(); ciz(g, c.width, c.height, ...a); g.restore();
    if (o.bul) { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; const x = k.getContext('2d'); x.filter = `blur(${o.bul}px)`; x.drawImage(c, 0, 0); g.clearRect(0, 0, c.width, c.height); g.drawImage(k, 0, 0); } tex.needsUpdate = true; };
  if (!o.bekle) m.yenile(); m.tex = tex; m.cv = c; p.add(m); return m;
}
// ---- çizimler
const eri = (g, W, H) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, H * .74, 0, H); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; };
export const cizim = {
  fabrika: (tohum, renk = '#080404', o = {}) => (g, W, H) => { const r = rng(tohum), taban = H * (o.taban ?? .82), [b0, b1] = o.bosluk ?? [9, 9]; const isik = o.isik; let x = -W * .02; g.fillStyle = renk; g.fillRect(0, taban, W, H); o.tepe = [];
    const kut = (x, y, w, h) => { g.fillStyle = renk; g.fillRect(x, y, w, h); if (isik) { const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, isik); q.addColorStop(.18, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x, y, w, h); g.fillStyle = renk; } };
    const baca = (x, a, h) => { g.beginPath(); g.moveTo(x, taban); g.lineTo(x + a * .16, taban - h); g.lineTo(x + a * .84, taban - h); g.lineTo(x + a, taban); g.fill(); g.fillRect(x + a * .06, taban - h - H * .006, a * .88, H * .02); g.fillRect(x + a * .08, taban - h * .8, a * .84, H * .008); if (isik) { g.globalAlpha = .5; kut(x + a * .16, taban - h, a * .68, h); g.globalAlpha = 1; } o.tepe.push([(x + a / 2) / W, 1 - (taban - h) / H]); };
    while (x < W) { const k = r(), u = H * (.05 + r() * .05), orta = x / W > b0 && x / W < b1; const m = orta ? .35 : 1;
      if (k < .17 && !orta) { baca(x, u * .9, H * (.38 + r() * .4)); x += u * 1.1; if (r() < .4) { baca(x, u * .8, H * (.32 + r() * .3)); x += u; } }
      else if (k < .42) { const w = u * (1.6 + r() * 1.6), h = H * (.10 + r() * .22) * m; kut(x, taban - h, w, h + 2); kut(x + w * .12, taban - h - H * .035 * m, w * .3, H * .04); kut(x + w * .6, taban - h - H * .06 * m, w * .08, H * .07); if (o.pencere) { g.fillStyle = o.pencere; for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) if (r() < .32) g.fillRect(x + w * (.08 + a * .15), taban - h + h * (.14 + b * .2), w * .06, h * .07); g.fillStyle = renk; } x += w * (1 + r() * .3); }
      else if (k < .60) { const w = u * (1.4 + r()), h = H * (.10 + r() * .13) * m; g.beginPath(); g.moveTo(x, taban); g.lineTo(x, taban - h); g.quadraticCurveTo(x + w / 2, taban - h * 1.45, x + w, taban - h); g.lineTo(x + w, taban); g.fill(); g.fillRect(x + w, taban - h * .5, u * .7, H * .008); g.fillRect(x + w, taban - h * .8, u * .7, H * .006); x += w + u * .5; }
      else if (k < .74) { const n = 2 + (r() * 3 | 0), h = H * (.09 + r() * .07) * m, bb = u * 1.1; for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(x, taban); g.lineTo(x, taban - h); g.lineTo(x + bb, taban - h * 1.5); g.lineTo(x + bb, taban); g.fill(); x += bb; } }
      else if (k < .84 && !orta) { const h = H * (.26 + r() * .24), a = u * 1.0; g.strokeStyle = renk; g.lineWidth = H * .006; g.beginPath(); const n = 6, L = q => x + a * q * .32, S = q => x + a * (1 - q * .32); for (let i = 0; i < n; i++) { const q = i / n, v = (i + 1) / n; g.moveTo(L(q), taban - h * q); g.lineTo(L(v), taban - h * v); g.lineTo(S(v), taban - h * v); g.lineTo(S(q), taban - h * q); g.lineTo(L(v), taban - h * v); } g.stroke(); x += a * 1.5; }
      else { g.fillRect(x, taban - H * .05 * r(), u * 2, H * .05); x += u * (1.2 + r() * 2.2); } } },
  // açık renkli, ayrıntılı rafineri (bölüm kartı); sis yüzünden bej
  rafineri: (tohum, acik = [196, 158, 118], koyu = [62, 50, 38]) => (g, W, H) => { const r = rng(tohum), T = H * .97; const mix = (k, a = 1) => `rgba(${acik.map((v, i) => Math.round(lerp(koyu[i], v, k))).join(',')},${a})`;
    const silindir = (x, w, h, y = T) => { const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, mix(.12)); q.addColorStop(.3, mix(.95)); q.addColorStop(.55, mix(.55)); q.addColorStop(1, mix(0)); g.fillStyle = q; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h + w * .3); g.quadraticCurveTo(x + w / 2, y - h - w * .25, x + w, y - h + w * .3); g.lineTo(x + w, y); g.fill(); g.strokeStyle = mix(.05, .55); g.lineWidth = Math.max(1, w * .025); for (let i = 1; i < h / w * 1.4; i++) { const yy = y - h + w * .3 + i * w * .7; if (yy > y) break; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); } };
    const kafes = (x, w, h, n) => { g.lineWidth = Math.max(1.2, H * .0032); for (let i = 0; i < n; i++) { const y1 = T - h * i / n, y2 = T - h * (i + 1) / n; g.strokeStyle = mix(.25 + r() * .5); g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y2); g.lineTo(x + w, y2); g.lineTo(x + w, y1); g.moveTo(x, y1); g.lineTo(x + w, y2); g.stroke(); g.fillStyle = mix(.8); g.fillRect(x - w * .08, y2 - H * .004, w * 1.16, H * .006); if (r() < .55) silindir(x + w * (.1 + r() * .35), w * .3, h / n * .85, y1); g.strokeStyle = mix(.9, .7); for (let j = 0; j < 7; j++) { g.beginPath(); g.moveTo(x + w * j / 6, y2); g.lineTo(x + w * j / 6, y2 - H * .016); g.stroke(); } } };
    for (let kat = 0; kat < 3; kat++) { let x = -r() * 60; g.globalAlpha = [.5, .8, 1][kat]; while (x < W) { if (r() < .24) { x += H * (.10 + r() * .28); continue; } const k = r() * (r() < .5 ? .7 : 1), w = H * (.045 + r() * .055) * (1 + kat * .25), ust = [.86, .74, .5][kat]; if (k < .3) { silindir(x, w, H * (.3 + r() * .5) * ust); x += w * 1.1; } else if (k < .7) { const ww = w * 1.7; kafes(x, ww, H * (.35 + r() * .45) * ust, 5 + (r() * 6 | 0)); x += ww * 1.15; } else if (k < .85) { silindir(x, w * .28, H * (.6 + r() * .35) * ust); x += w * .7; } else { silindir(x, w * 2, H * (.14 + r() * .1)); x += w * 2.2; } } }
    g.globalAlpha = 1; g.lineWidth = H * .006; for (let i = 0; i < 4; i++) { const y = T - H * (.02 + i * .016); g.strokeStyle = mix(.3 + r() * .7); g.beginPath(); g.moveTo(0, y); let x = 0; while (x < W) { x += H * (.1 + r() * .4); g.lineTo(x, y); if (r() < .4) { g.lineTo(x, y - H * .05); g.lineTo(x + H * .05, y - H * .05); g.lineTo(x + H * .05, y); } } g.stroke(); } },
  kule: (g, W, H) => { const q = g.createLinearGradient(0, 0, W, 0); q.addColorStop(0, '#1a0806'); q.addColorStop(.12, '#050202'); q.addColorStop(1, '#010000'); g.fillStyle = q; g.beginPath(); g.moveTo(W * .20, H * .04); g.bezierCurveTo(W * .34, H * .30, W * .26, H * .55, W * .0, H * .95); g.lineTo(W, H * .95); g.bezierCurveTo(W * .74, H * .55, W * .66, H * .30, W * .80, H * .04); g.fill(); g.beginPath(); g.ellipse(W / 2, H * .04, W * .30, H * .022, 0, 0, 7); g.fill(); },
  agac: tohum => (g, W, H) => { const r = rng(tohum); g.strokeStyle = g.fillStyle = '#020101'; g.lineCap = 'round'; const yap = (X, Y, R) => { for (let i = 0; i < 70; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * R; g.beginPath(); g.ellipse(X + Math.cos(a) * q * 1.25, Y + Math.sin(a) * q, H * .005 + r() * H * .011, H * .003 + r() * H * .006, r() * 3, 0, 7); g.fill(); } };
    const dal = (x, y, a, l, w) => { if (l < H * .022) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); if (l < H * .075) yap(X, Y, H * .045); const n = r() < .55 ? 3 : 2; for (let i = 0; i < n; i++) dal(X, Y, a + (i - (n - 1) / 2) * .62 + (r() - .5) * .5, l * (.66 + r() * .14), w * .62); }; dal(W * .5, H, -1.57, H * .20, H * .032); },
  zemin: tohum => (g, W, H) => { const r = rng(tohum); g.fillStyle = '#020101'; g.beginPath(); g.moveTo(0, H); let y = H * .3; for (let x = 0; x <= W; x += 14) { y += (r() - .5) * H * .035; y = kls(y, H * .1, H * .42); g.lineTo(x, y); } g.lineTo(W, H); g.fill(); },
  // düz kızıl siluet adam (toplantı masası)
  adam: (o = {}) => (g, W, H) => { const { ten = '#7d0605', ceket = '#8f0807', sac = '#5d0403', yan = 0, tip = 0 } = o, cx = W * .5, k = W; const s = (f, c) => { g.fillStyle = c; g.beginPath(); f(); g.fill(); };
    const q = g.createLinearGradient(0, H * .35, 0, H); q.addColorStop(0, ceket); q.addColorStop(1, '#1c0101');
    s(() => { g.moveTo(cx - k * .10, H * .40); g.bezierCurveTo(cx - k * .2, H * .47, cx - k * .40, H * .46, cx - k * .43, H * .60); g.lineTo(cx - k * .49, H); g.lineTo(cx + k * .49, H); g.lineTo(cx + k * .43, H * .60); g.bezierCurveTo(cx + k * .40, H * .46, cx + k * .2, H * .47, cx + k * .10, H * .40); }, q);
    s(() => { g.moveTo(cx - k * .115, H * .415); g.lineTo(cx + yan * k * .02, H * .80); g.lineTo(cx + k * .115, H * .415); }, '#cfc6c4');
    s(() => { g.moveTo(cx - k * .03, H * .455); g.lineTo(cx + k * .03, H * .455); g.lineTo(cx + k * .02, H * .485); g.lineTo(cx + k * .038, H * .70); g.lineTo(cx, H * .77); g.lineTo(cx - k * .038, H * .70); g.lineTo(cx - k * .02, H * .485); }, '#3a0202');
    for (const e of [-1, 1]) s(() => { g.moveTo(cx + e * k * .10, H * .40); g.lineTo(cx + e * k * .20, H * .50); g.lineTo(cx + e * k * .145, H * .525); g.lineTo(cx + e * k * .19, H * .55); g.lineTo(cx + e * k * .01, H * .83); g.lineTo(cx + e * k * .115, H * .43); }, '#6a0504');
    s(() => { g.moveTo(cx - k * .075, H * .30); g.lineTo(cx - k * .10, H * .42); g.lineTo(cx, H * .455); g.lineTo(cx + k * .10, H * .42); g.lineTo(cx + k * .075, H * .30); }, sac);
    const y0 = yan * k * .03; s(() => { g.moveTo(cx - k * .135 + y0, H * .17); g.bezierCurveTo(cx - k * .15 + y0, H * .29, cx - k * .085 + y0, H * .365, cx + y0 * 1.6, H * .372); g.bezierCurveTo(cx + k * .085 + y0, H * .365, cx + k * .15 + y0, H * .29, cx + k * .135 + y0, H * .17); g.bezierCurveTo(cx + k * .13, H * .05, cx - k * .13, H * .05, cx - k * .135 + y0, H * .17); }, ten);
    if (yan) s(() => { const X = cx + yan * k * .135 + y0; g.moveTo(X - yan * k * .02, H * .19); g.lineTo(X + yan * k * .035, H * .255); g.lineTo(X - yan * k * .015, H * .275); }, ten);
    s(() => g.ellipse(cx - k * .145 + y0, H * .225, k * .02, H * .032, 0, 0, 7), ten); s(() => g.ellipse(cx + k * .145 + y0, H * .225, k * .02, H * .032, 0, 0, 7), ten);
    if (tip === 0) s(() => { g.moveTo(cx - k * .148 + y0, H * .20); g.bezierCurveTo(cx - k * .19, H * .03, cx + k * .19, H * .02, cx + k * .148 + y0, H * .20); g.bezierCurveTo(cx + k * .12, H * .11, cx - k * .02, H * .14, cx - k * .148 + y0, H * .20); }, sac);
    if (tip === 1) { s(() => g.ellipse(cx + y0, H * .115, k * .23, H * .016, 0, 0, 7), sac); s(() => { g.moveTo(cx - k * .14 + y0, H * .115); g.lineTo(cx - k * .13 + y0, -H * .02); g.lineTo(cx + k * .13 + y0, -H * .02); g.lineTo(cx + k * .14 + y0, H * .115); }, sac); }
    if (tip === 2) s(() => { g.moveTo(cx - k * .13 + y0, H * .27); g.bezierCurveTo(cx - k * .12, H * .42, cx + k * .12, H * .42, cx + k * .13 + y0, H * .27); g.bezierCurveTo(cx + k * .05, H * .30, cx - k * .05, H * .30, cx - k * .13 + y0, H * .27); }, sac);  eri(g, W, H); },
  profil: (o = {}) => (g, W, H) => { const { yon = 1, ten = '#7d0605', ceket = '#8f0807', sac = '#5d0403', kel = 0 } = o; g.translate(W / 2, 0); g.scale(yon, 1); const k = W, s = (f, c) => { g.fillStyle = c; g.beginPath(); f(); g.fill(); }; const q = g.createLinearGradient(0, H * .35, 0, H); q.addColorStop(0, ceket); q.addColorStop(1, '#240101');
    s(() => { g.moveTo(-k * .16, H * .37); g.bezierCurveTo(-k * .34, H * .42, -k * .42, H * .52, -k * .42, H * .68); g.lineTo(-k * .40, H); g.lineTo(k * .26, H); g.lineTo(k * .22, H * .62); g.bezierCurveTo(k * .20, H * .50, k * .14, H * .43, k * .03, H * .40); }, q);
    s(() => { g.moveTo(-k * .02, H * .39); g.lineTo(k * .075, H * .405); g.lineTo(k * .20, H * .60); g.lineTo(k * .215, H * .80); g.lineTo(k * .10, H * .62); }, '#cfc6c4'); s(() => { g.moveTo(k * .05, H * .425); g.lineTo(k * .09, H * .42); g.lineTo(k * .20, H * .64); g.lineTo(k * .205, H * .74); g.lineTo(k * .14, H * .62); }, '#3a0202');
    s(() => { g.moveTo(-k * .15, H * .28); g.lineTo(-k * .16, H * .39); g.lineTo(k * .06, H * .42); g.lineTo(k * .05, H * .31); }, sac);
    s(() => { g.moveTo(-k * .15, H * .30); g.bezierCurveTo(-k * .24, H * .18, -k * .16, H * .045, 0, H * .05); g.bezierCurveTo(k * .09, H * .05, k * .125, H * .10, k * .12, H * .155); g.lineTo(k * .118, H * .178); g.lineTo(k * .165, H * .232); g.quadraticCurveTo(k * .165, H * .247, k * .128, H * .25); g.lineTo(k * .137, H * .272); g.lineTo(k * .122, H * .283); g.lineTo(k * .132, H * .30); g.quadraticCurveTo(k * .135, H * .345, k * .08, H * .345); g.lineTo(-k * .02, H * .325); }, ten);
    if (!kel) s(() => { g.moveTo(k * .12, H * .125); g.bezierCurveTo(k * .13, H * .03, -k * .22, 0, -k * .20, H * .19); g.lineTo(-k * .15, H * .30); g.lineTo(-k * .07, H * .22); g.lineTo(-k * .055, H * .14); g.bezierCurveTo(0, H * .145, k * .06, H * .14, k * .12, H * .125); }, sac); s(() => g.ellipse(-k * .045, H * .215, k * .022, H * .03, .2, 0, 7), sac);
    s(() => { g.moveTo(-k * .33, H * .52); g.bezierCurveTo(-k * .42, H * .72, -k * .30, H * .84, -k * .16, H * .85); g.lineTo(k * .38, H * .87); g.lineTo(k * .39, H * .80); g.lineTo(-k * .02, H * .76); g.bezierCurveTo(-k * .10, H * .66, -k * .12, H * .55, -k * .2, H * .50); }, '#5e0504'); s(() => g.ellipse(k * .42, H * .835, k * .055, H * .03, .1, 0, 7), ten);  eri(g, W, H); },
  atolye: (g, W, H) => { const t = H * .94; const ren = (a, b) => { const q = g.createLinearGradient(0, H * .2, 0, t); q.addColorStop(0, a); q.addColorStop(1, b); return q; }; g.fillStyle = ren('#33413a', '#141b17'); g.fillRect(W * .08, H * .46, W * .84, t - H * .46); g.fillStyle = '#4a594f'; g.beginPath(); g.moveTo(W * .04, H * .47); g.lineTo(W * .5, H * .14); g.lineTo(W * .96, H * .47); g.fill(); g.fillStyle = '#25302a'; g.beginPath(); g.moveTo(W * .1, H * .455); g.lineTo(W * .5, H * .175); g.lineTo(W * .9, H * .455); g.fill(); g.strokeStyle = 'rgba(8,12,10,.65)'; g.lineWidth = 2; for (let y = H * .48; y < t; y += H * .022) { g.beginPath(); g.moveTo(W * .08, y); g.lineTo(W * .92, y); g.stroke(); }
    const pen = (x, y, w, h) => { g.fillStyle = '#5b6a5f'; g.fillRect(x - 5, y - 5, w + 10, h + 10); g.fillStyle = '#ffb347'; g.fillRect(x, y, w, h); g.fillStyle = '#2a2a20'; g.fillRect(x + w / 2 - 2, y, 4, h); for (let i = 1; i < 3; i++) g.fillRect(x, y + h * i / 3 - 2, w, 4); }; for (let i = 0; i < 5; i++) if (i !== 2) pen(W * (.13 + i * .165), H * .54, W * .075, H * .13), pen(W * (.13 + i * .165), H * .75, W * .075, H * .12); pen(W * .46, H * .30, W * .08, H * .1); g.fillStyle = '#0b0f0c'; g.fillRect(W * .455, H * .72, W * .09, t - H * .72); g.fillStyle = '#4a594f'; g.fillRect(W * .43, H * .69, W * .14, H * .025); for (const x of [.435, .555]) g.fillRect(W * x, H * .7, W * .012, t - H * .7); },
};
// ---- 3B gövdeler: ışın yürütme (SDF). Kart gibi durur ama gerçek hacmi ve paralaksı vardır.
export function sdf(p, w, h, harita, golgeleme, u = {}, o = {}) {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: uni({ T: 0, px: .002, ...u }),
    vertexShader: `varying vec3 vP; varying vec3 vC; void main(){ vP=position; vC=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `precision highp float; varying vec3 vP; varying vec3 vC; uniform float T,px;${Object.entries(u).map(([k, v]) => `uniform ${Array.isArray(v) ? 'vec' + v.length : 'float'} ${k};`).join('')}${GUR}
     float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
     float kap(vec3 p,vec3 a,vec3 b,float r1,float r2){ vec3 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(r1,r2,h); }
     float elip(vec3 p,vec3 r){ float k0=length(p/r),k1=length(p/(r*r)); return k0*(k0-1.)/k1; }
     float kutu(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
     ${harita}
     vec3 nor(vec3 p){ vec2 e=vec2(.004,0.); return normalize(vec3(M(p+e.xyy).x-M(p-e.xyy).x,M(p+e.yxy).x-M(p-e.yxy).x,M(p+e.yyx).x-M(p-e.yyx).x)); }
     ${golgeleme}
     void main(){ vec3 ro=vC, rd=normalize(vP-vC); float t=max((${(o.on ?? 1.2).toFixed(2)}-ro.z)/rd.z,.02), en=1e3, te=t; bool v=false;
      for(int i=0;i<110;i++){ float d=M(ro+rd*t).x; float e=d/(t*px); if(e<en){ en=e; te=t; } if(d<.0012*t*.3+.0004){ v=true; te=t; break; } t+=d*.75; if(ro.z+rd.z*t<-${(o.on ?? 1.2).toFixed(2)}) break; }
      float a=v?1.:smoothstep(1.2,0.,en); if(a<.004) discard; vec3 q=ro+rd*te; gl_FragColor=vec4(renk(q,nor(q),-rd),a); }` });
  const m = yer(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat), o); m.u = mat.uniforms; p.add(m); return m;
}
// sırtı dönük adam. y=0 baş ortası, omuzlar -1; govde=1 ise kollu, diz üstü boy
export const sirt = (p, o = {}) => sdf(p, o.w ?? 7, o.h ?? 9, `
  vec2 M(vec3 p){ float x=abs(p.x); vec3 a=vec3(x,p.yz);
   float bas=elip(p-vec3(0.,.02,.03),vec3(.345,.45,.40)); bas=smin(bas,elip(p-vec3(0.,-.22,-.05),vec3(.285,.30,.30)),.12);
   float boyun=kap(p,vec3(0.,-.3,0.),vec3(0.,-.85,-.02),.205,.25); bas=smin(bas,elip(p-vec3(.07,.21,.06),vec3(.32,.31,.36)),.10); float kul=elip(a-vec3(.375,-.10,-.02),vec3(.06,.135,.085));
   float ten=smin(smin(bas,boyun,.10),kul,.03);
   float sacB=smoothstep(-.42,-.30,p.y+.06*cos(p.x*9.)); float tel=fbm(vec3((p.x*.95+p.y*.32+.10*sin(p.y*5.))*7.,(p.y-p.x*.4)*1.2,3.)); float sac=bas-.035*sacB-(tel-.5)*.026*sacB*1.9; sac=mix(ten+.02,sac,sacB);
   sac-=.03*sacB*smoothstep(.1,.45,p.y)*(1.-smoothstep(.015,.05,abs(p.x+.14+.1*(p.y-.2))))*-1.;
   vec3 p0=p; p.y-=.24; a.y-=.24;
   float yaka=max(kap(a,vec3(0.,-.66,.0),vec3(0.,-1.25,-.04),.285,.50),p.y+.62-p.z*.12);
   float g=kap(a,vec3(.0,-.98,0.),vec3(.60,-1.22,-.02),.25,.235); g=smin(g,kap(a,vec3(0.,-.80,.02),vec3(.5,-1.08,0.),.20,.16),.14); g=smin(g,elip(p-vec3(0.,-1.80,.0),vec3(.76,1.0,.42)),.16);
   g=smin(g,kap(a,vec3(.68,-1.28,0.),vec3(.93,-2.12,.03),.215,.165),.13); g=smin(g,kap(a,vec3(.93,-2.12,.03),vec3(.90,-3.05,-.16),.165,.125),.06); g=smin(g,elip(p-vec3(0.,-3.0,.0),vec3(.74,1.15,.42)),.3);
   float kum=fbm(vec3(p.x*2.2,p.y*1.2,p.z*2.+4.)); g-=(kum-.5)*.06; g+=.018*exp(-pow(p.x/.012,2.))*step(p.y,-.95)*step(0.,p.z); yaka-=(kum-.5)*.02; g=smin(g,yaka+.012,.10); p=p0;
   float d=min(ten,sac), m=ten<sac?0.:1.; if(yaka<d){d=yaka;m=2.;} if(g<d){d=g;m=2.;} return vec2(d*.85,m); }`, `
  vec3 renk(vec3 p,vec3 n,vec3 v){ float m=M(p).y; float ince=vn(p*90.)*.5+vn(p*vec3(160.,40.,160.))*.5; vec3 al=m<.5?vec3(.13,.085,.06):m<1.5?vec3(.075,.05,.035)*(.35+1.5*pow(fbm(vec3((p.x*.95+p.y*.32+.10*sin(p.y*5.))*19.,(p.y-p.x*.4)*1.6,1.)),1.3)):vec3(.105,.085,.062)*(.6+.75*ince);
   float f=pow(1.-max(dot(n,v),0.),2.6); float ust=max(dot(n,normalize(vec3(-.45,.75,.35))),0.); float ao=clamp(.45+.55*n.y+.3,0.,1.);
   vec3 c=al*(dolgu*(.25+ust*1.6)*ao); c+=kenar*f*(.25+.75*smoothstep(-.5,.8,n.y+n.x*.55))*(.55+.45*ince)*smoothstep(.30,.62,fbm(p*3.+2.)); c+=kenar*al*2.5*max(dot(n,normalize(vec3(sign(p.x)*.9,.4,-.5))),0.); return c; }`,
  { dolgu: [.9, .85, .7], kenar: [1.3, .55, .18], ...o.u }, { on: 1.1, ...o });
// kukla oynatan el: bilek üstte, parmaklar sarkar. b = parmak bükülmesi
export const PARMAK = [[-1.15, -1.62, .55], [-.42, -1.98, .95], [.42, -1.72, 1.05], [1.22, -1.05, .75]];   // parmak uçları (yerel)
export const elUc = (i, t) => { const u = PARMAK[i]; return [u[0], u[1] + Math.sin(t * 1.7 + i * 1.9) * .09, u[2]]; };
export const el = (p, o = {}) => sdf(p, 8.5, 10, `
  vec3 uc(int i){ float s=sin(T*1.7+float(i)*1.9)*.09; vec3 u=i==0?vec3(-1.15,-1.62,.55):i==1?vec3(-.42,-1.98,.95):i==2?vec3(.42,-1.72,1.05):vec3(1.22,-1.05,.75); u.y+=s; return u; }
  vec3 kk(int i){ return i==0?vec3(-.50,-.22,.06):i==1?vec3(-.17,-.34,.10):i==2?vec3(.18,-.30,.10):vec3(.50,-.12,.04); }
  float halka(vec3 p,vec3 c,vec3 y,float R){ vec3 q=p-c; float h=dot(q,y); return length(vec2(length(q-y*h)-R,h))-.016; }
  float hal(vec3 p){ float d=1e3; for(int i=0;i<4;i++){ vec3 u=uc(i), a=kk(i); vec3 b=mix(a,u,.42)+vec3(0.,.17,.30), c=mix(a,u,.74)+vec3(0.,.12,.22); d=min(d,halka(p,mix(c,u,.55),normalize(u-c),.122)); } return d; }
  float ete(vec3 p){ float d=kutu(p-vec3(0.,.42,0.),vec3(.64,.66,.19),.18); d=smin(d,elip(p-vec3(-.40,.50,.12),vec3(.30,.50,.24)),.2);
   for(int i=0;i<4;i++){ vec3 u=uc(i), a=kk(i); vec3 b=mix(a,u,.42)+vec3(0.,.17,.30), c=mix(a,u,.74)+vec3(0.,.12,.22); float r=i==3?.88:1.; float f=kap(p,a,b,.178*r,.150*r); f=smin(f,kap(p,b,c,.150*r,.132*r),.05); f=smin(f,kap(p,c,u,.134*r,.108*r),.04); d=smin(d,f,.10); }
   vec3 b=vec3(-1.05,.30,.42),u=vec3(-1.62,-.02,.62); d=smin(d,smin(kap(p,vec3(-.48,.72,.05),b,.24,.175),kap(p,b,u,.17,.118),.06),.15); d=smin(d,kap(p,vec3(0.,.9,0.),vec3(0.,2.3,-.1),.40,.34),.30);
   for(int i=0;i<4;i++){ float x=i==0?-.40:i==1?-.13:i==2?.14:.39; d-=.022*exp(-pow((p.x-x*(.80+.22*(1.-p.y)))/.045,2.))*smoothstep(.95,.2,p.y)*smoothstep(-.25,.05,p.y); }
   return d-(fbm(p*4.)-.5)*.022; }
  vec2 M(vec3 p){ float d=ete(p); float g=max(length(p.xz-vec2(0.,-.04))-.58,-(p.y-1.62)); float k=max(length(p.xz-vec2(0.,-.04))-.50,-(p.y-1.42)); g-=(fbm(p*vec3(3.,1.5,3.))-.5)*.05; float m=0.; if(k<d){d=k;m=1.;} if(g<d){d=g;m=2.;} float h=hal(p); if(h<d){d=h;m=3.;} return vec2(d*.8,m); }`, `
  vec3 renk(vec3 p,vec3 n,vec3 v){ float m=M(p).y; vec3 L=normalize(isik); float df=max(dot(n,L),0.); float ao=clamp(M(p+n*.22).x/.17,0.,1.); float gol=1.; float t=.06; for(int i=0;i<22;i++){ float d=M(p+L*t).x; gol=min(gol,9.*d/t); t+=clamp(d,.03,.2); if(gol<.02) break; } gol=clamp(gol,0.,1.);
   vec3 al=m<.5?vec3(.58,.66,.64):m<1.5?vec3(.85,.88,.86):m<2.5?vec3(.028,.036,.042):vec3(.50,.58,.58); vec3 c=al*(df*1.55*(.06+.94*gol)+.028)*(.35+.65*ao)*(.88+.2*vn(p*60.)); c+=vec3(.05,.12,.14)*pow(1.-max(dot(n,v),0.),3.)*.8; c+=pow(max(dot(reflect(-L,n),v),0.),20.)*.10*gol; c+=vec3(.95,.27,.05)*alt*max(-n.y,0.)*.30; return c; }`, { alt: 0, isik: [-.75, .75, .55], ...o.u }, { on: 1.6, ...o });
// ---- ampul: cam + duy + tel. y=0 camın ortası, yarıçap 1
export function ampul(p, o = {}) {
  const g = new THREE.Group(); const ord = o.order ?? 0; if (o.pos) g.position.set(...o.pos); if (o.s) g.scale.setScalar(o.s); p.add(g);
  const prof = []; for (let i = 0; i <= 60; i++) { const k = i / 60; let y, r; if (k < .62) { const a = -Math.PI / 2 + (k / .62) * Math.PI * .72; y = Math.sin(a); r = Math.cos(a); } else { const q = (k - .62) / .38, a = -Math.PI / 2 + Math.PI * .72; y = lerp(Math.sin(a), 1.62, q); r = lerp(Math.cos(a), .43, 1 - Math.pow(1 - q, 2.1)); } prof.push(new THREE.Vector2(Math.max(r, .001), y)); }
  const N = `varying vec3 n,v,q; varying vec3 dn; void main(){ q=position; dn=(modelMatrix*vec4(normal,0.)).xyz; n=normalize(normalMatrix*normal); vec4 e=modelViewMatrix*vec4(position,1.); v=normalize(-e.xyz); gl_Position=projectionMatrix*e; }`;
  const mk = (geo, frag, or, u = {}, ex = {}) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: N, fragmentShader: `precision highp float; varying vec3 n,v,q; uniform float T,isi,is; uniform vec3 cev,tel; uniform float koyu; ${o.kirilma ? 'uniform sampler2D tx; uniform vec4 yz; uniform vec3 yr; varying vec3 dn;' : ''}${GUR}${frag}`, uniforms: uni({ T: 0, isi: 1, is: 0, koyu: o.koyu ?? 0, cev: [.5, .12, .05], tel: [1.6, .62, .16], ...u }), transparent: true, depthWrite: false, ...ex })); m.renderOrder = ord + or; m.frustumCulled = false; g.add(m); return m; };
  const cam = new THREE.LatheGeometry(prof, 96), F = `void main(){ vec3 N=normalize(n); float s=gl_FrontFacing?1.:-1.; N*=s; float f=pow(1.-abs(dot(N,v)),2.4); vec3 r=reflect(-v,N);
    float pen=smoothstep(.30,.36,r.x+r.y*.25)*smoothstep(.66,.60,r.x+r.y*.25)*smoothstep(-.15,-.05,r.y)*smoothstep(.78,.68,r.y); float pen2=smoothstep(-.72,-.66,r.x)*smoothstep(-.52,-.58,r.x)*smoothstep(-.5,-.3,r.y)*smoothstep(.7,.5,r.y);
    float bn=fbm(vec3(r.xy*2.5,T*.1)); vec3 c=cev*(f*1.5+bn*f*1.6)+vec3(1.,.93,.82)*(pen*.55+pen2*.30)*ON*(.35+length(cev)*.6); float ic=exp(-dot(q.xy*vec2(1.2,.95),q.xy*vec2(1.2,.95))*1.4); c+=tel*isi*(ic*.055+f*.20); float kir=is*smoothstep(.35,.75,fbm(q*2.2+7.)+.25*(-q.y)); c*=1.-kir*.6; float al=clamp(f*.35+kir*.8+pen*.1+koyu*(.72+.2*f),0.,.97); KIR gl_FragColor=vec4(c,al); }`;
  const P = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const KR = `{ vec3 rd=normalize(q-cameraPosition); vec3 H=cameraPosition+rd*((yz.z-cameraPosition.z)/rd.z); vec2 e=normalize(dn).xy; float rr=dot(q.xy,q.xy); vec3 t=vec3(0.); for(int i=0;i<3;i++){ float o=.62+float(i)*.055; vec2 p=H.xy*(.95+.05*rr)-e*(o-.45)*rr*.8+vec2(.03*sin(q.y*6.+1.),.025*sin(q.x*7.))*rr; float yan=step(.0,sin(q.x*3.1+q.y*2.3)); p+=vec2(.09,-.11)*(yan-.5)*smoothstep(.10,.55,rr); vec2 u=(p-yz.xy)/vec2(yz.w,yz.w*ORAN)+.5; float a=(u.x<0.||u.x>1.||u.y<0.||u.y>1.)?0.:texture2D(tx,u).a; if(i==0)t.r=a; else if(i==1)t.g=a; else t.b=a; } c+=t*yr*.50*(1.-kir*.4); c+=vec3(.012,.006,.004); al=1.; }`;
  g.arka = mk(cam, F.replace('ON', '.25').replace('KIR', o.kirilma ? KR.replace('ORAN', (o.kirilma.h / o.kirilma.w).toFixed(4)) : ''), 0, o.kirilma ? { yr: o.kirilma.renk } : {}, { side: THREE.BackSide, ...P }); if (o.kirilma) { const k = o.kirilma; g.arka.material.uniforms.tx = { value: k.tex }; g.arka.material.uniforms.yz = { value: new THREE.Vector4(k.x, k.y, k.z, k.w) }; } 
  const metal = `void main(){ vec3 N=normalize(n); float x=N.x; float b=pow(max(1.-abs(x+.45)*2.4,0.),1.6)*1.1+pow(max(1.-abs(x-.72)*5.,0.),1.4)*.6+.08; vec3 c=vec3(.75,.62,.42)*b*(.65+.5*N.y)*(.8+.3*vn(q*30.)); c+=cev*pow(1.-abs(dot(N,v)),2.)*1.1+tel*isi*.12*smoothstep(2.1,1.5,q.y); gl_FragColor=vec4(c*KOY,1.); }`;
  const dp = []; for (let i = 0; i <= 90; i++) { const k = i / 90; dp.push(new THREE.Vector2(.455 + .035 * Math.sin(k * Math.PI * 10) - (k > .93 ? (k - .93) * 3 : 0), 1.55 + k * .78)); } dp.push(new THREE.Vector2(.14, 2.42), new THREE.Vector2(.001, 2.44));
  g.duy = mk(new THREE.LatheGeometry(dp, 72), metal.replace('KOY', '1.'), 3, {}, { depthWrite: false });
  g.boru = mk(new THREE.CylinderGeometry(.07, .16, 1.15, 24), `void main(){ float f=pow(1.-abs(dot(normalize(n),v)),1.5); gl_FragColor=vec4(cev*f*.8+tel*isi*.10*f+vec3(.02),f*.4); }`, 1, {}, P); g.boru.position.y = 1.0;
  const pts = []; for (let i = 0; i <= 260; i++) { const k = i / 260, a = (k - .5) * Math.PI * 1.25, sar = k * Math.PI * 2 * 34; pts.push(new THREE.Vector3(Math.sin(a) * .47 + Math.cos(sar) * .026, .06 - Math.cos(a) * .32 + Math.abs(Math.sin(k * Math.PI * 3)) * .20 + Math.sin(sar) * .026, Math.sin(sar * .5) * .02)); }
  g.tel = mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, .0135, 6), `void main(){ float yan=.75+.35*vn(vec3(q.x*9.,T*7.,1.)); vec3 c=mix(vec3(.05,.03,.025),tel*5.+vec3(1.3,1.,.6)*isi,clamp(isi,0.,1.)); gl_FragColor=vec4(c*mix(1.,yan*isi,step(.01,isi)),1.); }`, 2);
  const A = pts[0], B = pts[260]; for (const q of [A, B]) { const c = new THREE.CatmullRomCurve3([q.clone(), new THREE.Vector3(q.x * .72, .42, 0), new THREE.Vector3(q.x * .13, .62, 0)]); mk(new THREE.TubeGeometry(c, 20, .012, 6), `void main(){ gl_FragColor=vec4(vec3(.10,.08,.06)+tel*isi*.35,1.); }`, 1); }
  g.on = mk(cam, F.replace('ON', '1.').replace('KIR', 'al*=1.-koyu; c+=vec3(1.,.95,.88)*pow(max(dot(r,normalize(vec3(sin(T*.9)*1.6,.55,.75))),0.),60.)*1.6;'), 4, {}, { side: THREE.FrontSide, ...P });
  g.hale = kart(g, 12, 12, `uniform float isi; uniform vec3 tel; void main(){ float r=length(vUv-.5)*2.; float a=exp(-r*r*16.)*.20+exp(-r*4.6)*.20; gl_FragColor=vec4(tel*a*isi*smoothstep(1.,.6,r),1.); }`, { isi: 1, tel: [1.3, .42, .10] }, { add: true, order: ord + 5 });
  g.ayar = (T, isi, ex = {}) => g.traverse(m => { const u = m.material?.uniforms; if (!u) return; if (u.T) u.T.value = T; if (u.isi) u.isi.value = isi; if (u.is) u.is.value = ex.is ?? 0; if (ex.cev && u.cev) u.cev.value.set(...ex.cev); if (ex.tel && u.tel && m !== g.hale) u.tel.value.set(...ex.tel); });
  return g;
}
// ---- kor, toz ve moloz: konum t'nin fonksiyonu
export function kor(p, n, kutu, o = {}) {
  const r = rng(o.tohum ?? 5), a = new Float32Array(n * 3), b = new Float32Array(n * 4); for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) a[i * 3 + j] = r(); for (let j = 0; j < 4; j++) b[i * 4 + j] = r(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('b', new THREE.BufferAttribute(b, 4));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: o.koyu ? THREE.NormalBlending : THREE.AdditiveBlending, uniforms: uni({ T: 0, K: kutu, boy: o.boy ?? .05, Y: Math.min(globalThis.__CW ?? 1920, globalThis.__CH ?? 1080), renk: o.renk ?? [2, .8, .25], hiz: o.hiz ?? .8, guc: 1 }),
    vertexShader: `attribute vec4 b; uniform float T,boy,Y,hiz; uniform vec3 K; varying float a; varying vec2 y; void main(){ vec3 q=position; q.y=fract(q.y+T*hiz*(.4+b.x)/K.y); q.x=fract(q.x+(T*.25*(b.y-.3)+.35*sin(T*(.6+b.z)+b.w*6.))/K.x); vec3 w=(q-.5)*K; vec4 e=modelViewMatrix*vec4(w,1.); gl_Position=projectionMatrix*e; float s=boy*(.35+pow(b.z,4.)*2.4); gl_PointSize=clamp(s*Y*1.2/-e.z,1.,90.); a=smoothstep(0.,.12,q.y)*smoothstep(1.,.8,q.y)*(.45+.55*sin(T*(3.+b.x*6.)+b.y*20.)); y=vec2(cos(b.w*6.+T*b.x*2.),sin(b.w*6.+T*b.x*2.)); }`,
    fragmentShader: `precision highp float; uniform vec3 renk; uniform float guc; varying float a; varying vec2 y; void main(){ vec2 q=gl_PointCoord-.5; ${o.koyu ? 'q=mat2(y.x,-y.y,y.y,y.x)*q; float d=max(abs(q.x)*1.2+abs(q.y)*.5,abs(q.y)*1.5); gl_FragColor=vec4(renk,step(d,.30)*guc);' : 'float d=length(q); gl_FragColor=vec4(renk*smoothstep(.5,.0,d)*a*guc,1.);'} }` }));
  m.renderOrder = o.order ?? 50; m.frustumCulled = false; if (o.pos) m.position.set(...o.pos); m.u = m.material.uniforms; p.add(m); return m;
}
// ---- yazı
export const DAR = 'Bahnschrift, "Arial Narrow", Impact, sans-serif';
const olc = document.createElement('canvas').getContext('2d');
// verilen yükseklikte yazının dünya birimiyle genişliği; sigdir: en fazla enb genişliğe sığan yükseklik
export function yaziGen(metin, yuk, o = {}) { olc.font = `${o.kalin ?? 700} 200px ${o.font ?? '"Times New Roman"'}`; olc.fontStretch = o.dar ? 'condensed' : 'normal'; olc.letterSpacing = `${o.aralik ?? 0}px`; return olc.measureText(metin).width / 200 * yuk; }
export const sigdir = (metin, yuk, enb, o) => yuk * Math.min(1, enb / yaziGen(metin, yuk, o));
export function yazi(p, metin, yuk, o = {}) {      // yuk = harf kutusu yüksekliği (dünya birimi)
  const f = `${o.kalin ?? 700} 200px ${o.font ?? '"Times New Roman"'}`; olc.font = f; olc.fontStretch = o.dar ? 'condensed' : 'normal'; olc.letterSpacing = `${o.aralik ?? 0}px`;
  const gen = olc.measureText(o.kalip ?? metin).width; const w = (gen + 120) / 200 * yuk, h = 1.5 * yuk;
  const m = boya(p, w, h, (g, W, H, s = metin, bul = 0) => { g.scale(W / (gen + 120), H / 300); g.font = f; g.fontStretch = o.dar ? 'condensed' : 'normal'; g.letterSpacing = `${o.aralik ?? 0}px`; g.textAlign = o.sol ? 'left' : 'center'; g.textBaseline = 'middle'; if (bul > .2) g.filter = `blur(${bul}px)`;
    if (o.dolgu) { const q = g.createLinearGradient(0, 60, 0, 240); o.dolgu.forEach((c, i) => q.addColorStop(i / (o.dolgu.length - 1), c)); g.fillStyle = q; } else g.fillStyle = '#fff'; g.fillText(s, o.sol ? 60 : (gen + 120) / 2, 156); }, { ppu: 200 / yuk, ...o }); return m;
}
// harfler karışarak yazılır (referans: isim yazısı)
const HARF = 'ABCDEFGHJKLMNPRSTUVYZabcdefhkmnorstuvyz0123456789';
export const karisik = (s, t, a, hz = 16) => { const n = Math.floor((t - a) * hz); let c = ''; for (let i = 0; i < Math.min(s.length, n + 1); i++) { const kal = n - i; c += kal >= 3 || s[i] === ' ' || s[i] === ',' ? s[i] : HARF[(i * 31 + n * 17 + kal * 7) % HARF.length]; } return n < 0 ? '' : c; };
// ışın saçan yazı: yazının ışığı merkezden dışa akar (referans: MARKETING / SALES)
export function isinYazi(p, metin, yuk, o = {}) {
  const y = yazi(p, metin, yuk, { font: 'Arial', kalin: 700, aralik: 6, renk: [0, 0, 0], ...o, opak: 0 }), w = y.geometry.parameters.width, h = y.geometry.parameters.height;
  const m = kart(p, w * 2.2, h * 4.2, `uniform sampler2D tx; uniform vec2 mrk; uniform vec3 renk; uniform float guc,isin; float al(vec2 u){ vec2 q=(u-.5)*vec2(2.2,4.2)+.5; q.y-=.0; return (q.x<0.||q.x>1.||q.y<0.||q.y>1.)?0.:texture2D(tx,q).a; }
   void main(){ float s=0.; vec2 d=(mrk-vUv); float jit=h21(vUv*917.); for(int i=0;i<60;i++){ float k=(float(i)+jit)/60.; s+=al(vUv+d*k*.72)*exp(-k*2.6); } s/=21.; float tel=.75+.5*vn(vec3(atan(vUv.x-mrk.x,vUv.y-mrk.y)*26.,1.,T*.4)); float kn=smoothstep(0.,.12,vUv.x)*smoothstep(1.,.88,vUv.x)*smoothstep(0.,.1,vUv.y)*smoothstep(1.,.72,vUv.y); float a=al(vUv); vec3 c=renk*s*isin*tel*kn*1.5+renk*vec3(1.15,1.3,1.4)*a*1.5; gl_FragColor=vec4(c*guc,1.); }`,
    { mrk: o.merkez ?? [.5, .18], renk: [1.0, .30, .055], guc: 1, isin: 1 }, { add: true, pos: o.pos, order: o.order ?? 10 }); m.u.tx = { value: y.tex }; m.material.uniforms.tx = m.u.tx; m.material.needsUpdate = true; p.remove(y); m.yw = w; return m;
}
// 3B kalın harf: üst üste katmanlarla derinlik
export function harf3b(p, ch, yuk, o = {}) {
  const g = new THREE.Group(), n = 11; for (let i = 0; i < n; i++) { const on = i === n - 1, k = i / (n - 1); const y = o.yan ?? [1.05, .92, .74]; const m = yazi(g, ch, yuk, { ...o, renk: on ? (o.on ?? [.018, .02, .018]) : y.map(v => v * (.30 + k * .70)), order: 0 }); m.position.set((1 - k) * yuk * (o.sapX ?? .075), -(1 - k) * yuk * .05, (k - 1) * yuk * (o.kal ?? .3)); m.renderOrder = (o.order ?? 0) + i * .01; } p.add(g); return g;
}
export function boru(p, noktalar, r0, r1, o = {}) {  // incelen kablo / dokunaç; her karede güncellenir
  const N = o.n ?? 70, R = 10, pos = new Float32Array((N + 1) * (R + 1) * 3), nr = new Float32Array(pos.length), idx = []; for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = a + R + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nr, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthTest: false, depthWrite: false, uniforms: uni({ renk: o.renk ?? [.02, .012, .01], kenar: o.kenar ?? [.9, .3, .08] }), vertexShader: `varying vec3 n,v; void main(){ n=normalize(normalMatrix*normal); vec4 e=modelViewMatrix*vec4(position,1.); v=normalize(-e.xyz); gl_Position=projectionMatrix*e; }`, fragmentShader: `precision highp float; varying vec3 n,v; uniform vec3 renk,kenar; void main(){ vec3 N=normalize(n); float f=pow(1.-abs(dot(N,v)),2.2); gl_FragColor=vec4(renk+kenar*f*(.3+.7*smoothstep(-.3,.9,N.y)),1.); }` }));
  m.renderOrder = o.order ?? 0; m.frustumCulled = false; p.add(m); const c = new THREE.CatmullRomCurve3(noktalar.map(q => new THREE.Vector3(...q)));
  m.kur = pts => { pts.forEach((q, i) => c.points[i].set(...q)); const t = new THREE.Vector3(), q = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1); for (let i = 0; i <= N; i++) { const k = i / N; c.getPoint(k, q); c.getTangent(k, t); A.crossVectors(t, Z).normalize(); B.crossVectors(t, A).normalize(); const r = lerp(r0, r1, Math.pow(k, .8)); for (let j = 0; j <= R; j++) { const a = j / R * Math.PI * 2, s = (i * (R + 1) + j) * 3, x = Math.cos(a), y = Math.sin(a); for (const [d, l] of [['x', 0], ['y', 1], ['z', 2]]) { const nn = A[d] * x + B[d] * y; nr[s + l] = nn; pos[s + l] = q[d] + nn * r; } } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; m.uc = c.getPoint(1); m.ucT = c.getTangent(1); };
  m.kur(noktalar); return m;
}
