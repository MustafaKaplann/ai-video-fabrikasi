// post.js : referansların filmsi görünümü. Sıra: sahne (HDR) -> hale (bloom, 5 kademe; kızıl hale) -> kenarda renk saçılması ->
// renk (ezik, yeşile çalan gölge; turuncu parlaklık) -> köşe karartma -> gren -> film titremesi.
import * as THREE from 'three';
const V = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const ADD = `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform float k; void main(){ vec3 c = texture2D(t, vUv).rgb; if(!(c.r+c.g+c.b < 1e5)) c = vec3(0.); gl_FragColor = vec4(c * k, 1.); }`;
const BRIGHT = `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float esik;
void main(){ vec3 c = vec3(0.); for(int x=-1;x<=1;x+=2) for(int y=-1;y<=1;y+=2) c += min(texture2D(t, vUv + px*vec2(x,y)).rgb, vec3(8.)); c *= .25;
 float m = max(c.r,max(c.g,c.b)); gl_FragColor = vec4(c * smoothstep(esik*.6, esik*1.5, m), 1.); }`;
const BLUR = `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform vec2 d;
void main(){ vec3 c = texture2D(t,vUv).rgb*.227; c += (texture2D(t,vUv+d*1.3846).rgb+texture2D(t,vUv-d*1.3846).rgb)*.3162; c += (texture2D(t,vUv+d*3.2308).rgb+texture2D(t,vUv-d*3.2308).rgb)*.0703; gl_FragColor = vec4(c,1.); }`;
const FINAL = `precision highp float; varying vec2 vUv; uniform sampler2D t,b0,b1,b2,b3,b4; uniform vec2 res;
uniform float ton,karis; uniform float bloom,vig,vigR,ca,gren,seed,fade,flash,sat,kon,poz; uniform vec3 golge,isik,flashRenk; uniform vec2 kay,ileri;
float g3(vec3 p){ p=fract(p*vec3(.1031,.11369,.13787)); p+=dot(p,p.yzx+19.19); return fract((p.x+p.y)*p.z); }
vec3 al(vec2 u){ u=clamp(u,.001,.999);
  if(abs(ileri.x)+abs(ileri.y) < 1e-4) return texture2D(t,u).rgb;
  vec3 s=vec3(0.); for(int i=0;i<24;i++){ float k=float(i)/23.-.5; vec2 o = ileri.x*(u-.5)*k + vec2(0.,ileri.y*k); s+=texture2D(t,clamp(u+o,.001,.999)).rgb; } return s/24.; }
void main(){ vec2 u = vUv + kay; vec2 q = u-.5; float r2 = dot(q,q);
  vec2 o = q * r2 * ca;                                   // kenara doğru büyüyen renk saçılması
  vec3 c = vec3(al(u+o).r, al(u).g, al(u-o).b);
  vec3 b = texture2D(b0,u).rgb*.35 + texture2D(b1,u).rgb*.45 + texture2D(b2,u).rgb*.6 + texture2D(b3,u).rgb*.7*vec3(1.1,.9,.8) + texture2D(b4,u).rgb*.8*vec3(1.2,.8,.65);
  c += b*bloom; c *= poz;
  float mx=max(c.r,max(c.g,c.b))+1e-5; vec3 tk=1.-exp(-c*1.25), th=c/mx*(1.-exp(-mx*1.25)); c = mix(tk, th, .60*(1.-smoothstep(1.6,5.,mx)));   // omuz: turuncu sarıya kaymaz, yalnız çok parlak beyazlaşır
  float l = dot(c,vec3(.2126,.7152,.0722)); c = mix(vec3(l),c,sat);
  c = mix(c, c*c*(3.-2.*c), kon);
  vec2 a=q; if(res.x>res.y) a.x*=res.x/res.y*.8; else { a.x*=.95; a.y*=.92; } c *= 1.-vig*smoothstep(vigR*.3,vigR,length(a));
  c = c*isik + golge*(1.-c)*(1.-c);                       // gölge rengi
  if(abs(ton)>.001){ float co=cos(ton),si=sin(ton); vec3 k=vec3(.57735); float y0=dot(c,vec3(.2126,.7152,.0722)); vec3 d=c*co+cross(k,c)*si+k*dot(k,c)*(1.-co); d=max(d,0.); d*=(y0+.01)/(dot(d,vec3(.2126,.7152,.0722))+.01); c=mix(c,min(d,1.),karis); }   // palet: ton döndürme, parlaklık korunur
  c = mix(c,flashRenk,flash); c *= 1.-fade;
  vec2 gp=floor(gl_FragCoord.xy); float n = g3(vec3(gp,seed))+g3(vec3(gp+91.,seed+7.))-1.; c += n*gren*(.35+sqrt(max(l,0.)))*(1.-fade*.7);
  gl_FragColor = vec4(clamp(c,0.,1.),1.); }`;
export class Post {
  constructor(r, W, H) {
    Object.assign(this, { r, W, H }); const T = THREE;
    const rt = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, ...o });
    this.sah = rt(W, H, { samples: 4 }); this.acc = rt(W, H, { depthBuffer: false, type: T.FloatType });
    this.B = [2, 4, 8, 16, 40].map(d => { const w = Math.ceil(W / d), h = Math.ceil(H / d); return { w, h, a: rt(w, h, { depthBuffer: false }), b: rt(w, h, { depthBuffer: false }) }; });
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = (f, u, o = {}) => { const m = new T.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, ...o }); const s = new T.Scene(); const me = new T.Mesh(new T.PlaneGeometry(2, 2), m); me.frustumCulled = false; s.add(me); return { u: m.uniforms, s }; };
    const v2 = () => new T.Vector2(), v3 = (a, b, c) => new T.Vector3(a, b, c);
    this.qAdd = quad(ADD, { t: null, k: 1 }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true });
    this.qBr = quad(BRIGHT, { t: null, px: new T.Vector2(1 / W, 1 / H), esik: .8 }); this.qBl = quad(BLUR, { t: null, d: v2() });
    this.qF = quad(FINAL, { t: null, b0: null, b1: null, b2: null, b3: null, b4: null, res: new T.Vector2(W, H), ton: 0, karis: 1, bloom: .6, vig: .8, vigR: .9, ca: .02, gren: .05, seed: 0, fade: 0, flash: 0, sat: 1, kon: .5, poz: 1, golge: v3(0, 0, 0), isik: v3(1, 1, 1), flashRenk: v3(1, .95, .85), kay: v2(), ileri: v2() });
  }
  pass(q, to) { this.r.setRenderTarget(to); this.r.render(q.s, this.cam); }
  begin() { this.r.autoClear = false; this.r.setClearColor(0, 1); this.r.setRenderTarget(this.acc); this.r.clear(); }
  add(scene, cam, k, bg = 0x000000) { const r = this.r; r.setClearColor(bg, 1); r.setRenderTarget(this.sah); r.clear(); r.render(scene, cam); this.qAdd.u.t.value = this.sah.texture; this.qAdd.u.k.value = k; this.pass(this.qAdd, this.acc); }
  finish(L, t) {
    const { B, qBr, qBl, qF } = this; qBr.u.t.value = this.acc.texture; qBr.u.esik.value = L.esik ?? .75; this.pass(qBr, B[0].a);
    B.forEach((b, i) => { const src = i ? B[i - 1].a : b.a; for (let n = 0; n < 2; n++) { qBl.u.t.value = (n || !i ? b.a : src).texture; qBl.u.d.value.set(1 / b.w, 0); this.pass(qBl, b.b); qBl.u.t.value = b.b.texture; qBl.u.d.value.set(0, 1 / b.h); this.pass(qBl, b.a); } });
    const u = qF.u, kare = Math.round(t * 30); u.t.value = this.acc.texture; B.forEach((b, i) => u['b' + i].value = b.a.texture);
    const D = { bloom: .7, vig: .85, vigR: .95, ca: .016, gren: .024, fade: 0, flash: 0, sat: 1, kon: .55, poz: 1, ton: 0, karis: 1 };
    for (const k in D) u[k].value = L[k] ?? D[k];
    u.golge.value.set(...(L.golge ?? [.010, .016, .012])); u.isik.value.set(...(L.isik ?? [1, .97, .9])); u.flashRenk.value.set(...(L.flashRenk ?? [1, .95, .85]));
    u.seed.value = kare % 997; u.kay.value.set(Math.sin(kare * 12.9) * .00035 + (L.kay?.[0] ?? 0), Math.sin(kare * 78.2) * .00045 + (L.kay?.[1] ?? 0)); u.ileri.value.set(...(L.ileri ?? [0, 0]));
    this.pass(qF, null);
  }
}
