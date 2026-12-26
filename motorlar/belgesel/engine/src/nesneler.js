// nesneler.js : kahraman nesneler. Hepsi yarıçapı ~1 olan bir grup döndürür: g.ayar(t, guc) ışığını ve hareketini kurar.
import * as THREE from 'three';
import * as P from './parcalar.js';
const { lerp } = P;
// 100x100 kutuda çizilmiş siluetler (SVG yolu, "evenodd"). Yeni konu için hikâyede doğrudan yol da verilebilir: "nesne": {"yol": "M..."}
export const SIMGE = {
  elmas: 'M22 18H78L97 42L50 94L3 42ZM26 24L13 40H31L38 24ZM44 24L37 40H63L56 24ZM62 24L69 40H87L74 24ZM14 46L42 79L31 46ZM37 46L50 84L63 46ZM69 46L58 79L86 46Z',
  varil: 'M20 6H80V14H77V32H81V38H77V62H81V68H77V86H80V94H20V86H23V68H19V62H23V38H19V32H23V14H20ZM50 34C42 46 38 51 38 57A12 12 0 0 0 62 57C62 51 58 46 50 34Z',
  tac: 'M8 26L28 50L50 14L72 50L92 26L84 78H16ZM16 83H84V92H16ZM50 58L43 66L50 74L57 66Z',
  simsek: 'M58 4L18 56H44L36 96L82 38H54Z',
  kilit: 'M30 44V30A20 20 0 0 1 70 30V44H80V94H20V44ZM39 44H61V30A11 11 0 0 0 39 30ZM50 58A7 7 0 0 0 46 71V82H54V71A7 7 0 0 0 50 58Z',
  bina: 'M12 96V38H34V96ZM38 96V8H66V96ZM70 96V52H90V96ZM17 46H22V54H17ZM25 46H30V54H25ZM17 60H22V68H17ZM25 60H30V68H25ZM17 74H22V82H17ZM25 74H30V82H25ZM44 16H49V24H44ZM55 16H60V24H55ZM44 30H49V38H44ZM55 30H60V38H55ZM44 44H49V52H44ZM55 44H60V52H55ZM44 58H49V66H44ZM55 58H60V66H55ZM44 72H49V80H44ZM55 72H60V80H55ZM75 60H79V67H75ZM82 60H86V67H82ZM75 74H79V81H75ZM82 74H86V81H82Z',
  telefon: 'M30 4H70A7 7 0 0 1 77 11V89A7 7 0 0 1 70 96H30A7 7 0 0 1 23 89V11A7 7 0 0 1 30 4ZM29 15V80H71V15ZM50 84A4 4 0 0 0 50 92A4 4 0 0 0 50 84Z',
  goz: 'M2 50C20 20 80 20 98 50C80 80 20 80 2 50ZM50 32A18 18 0 0 0 50 68A18 18 0 0 0 50 32ZM50 42A8 8 0 0 1 50 58A8 8 0 0 1 50 42Z',
  ucak: 'M50 4C54 4 57 10 57 18V38L96 62V70L57 58V80L68 89V94L50 89L32 94V89L43 80V58L4 70V62L43 38V18C43 10 46 4 50 4Z',
  terazi: 'M47 8H53V18L86 24V29H84L95 58A14 11 0 0 1 67 58L78 29L53 24V84H70V92H30V84H47V24L22 29L33 58A14 11 0 0 1 5 58L16 29H14V24L47 18ZM19 35L10 57H28ZM81 35L72 57H90Z',
};
// üst üste katmanlarla kabartma: arkası koyu, önü metal; hafifçe döner
function kabartma(p, ciz, o) {
  const G = new THREE.Group(); if (o.pos) G.position.set(...o.pos); if (o.s) G.scale.setScalar(o.s); p.add(G); const g = new THREE.Group(); G.add(g); const n = 14, ord = o.order ?? 0, L = [];
  const hale = P.kart(G, 9, 9, `uniform float g; void main(){ float r=length(vUv-.5)*2.; gl_FragColor=vec4(vec3(1.25,.34,.08)*(exp(-r*r*9.)*.55+exp(-r*4.)*.25)*g*smoothstep(1.,.5,r),1.); }`, { g: 1 }, { add: true, order: ord });
  for (let i = 0; i < n; i++) { const on = i === n - 1, k = i / (n - 1); const m = P.boya(g, 2.3, 2.3, (c, W, H) => { c.translate(W / 2, H / 2); c.scale(W / 2.3, H / 2.3); ciz(c, on, k); }, { ppu: 420, order: ord + 1 + i * .02, renk: on ? [1, 1, 1] : [.62 * (.25 + k), .17 * (.25 + k), .05 * (.25 + k)] }); m.position.z = (k - 1) * .30; L.push(m); }
  G.hale = hale; G.ayar = (t, guc = 1) => { g.rotation.y = Math.sin(t * .42 + (o.faz ?? 0)) * .42 - .12; g.rotation.x = Math.sin(t * .3) * .05; hale.u.g.value = guc; L.at(-1).material.color.setScalar(.30 + .75 * guc); L.slice(0, -1).forEach((m, i) => { const k = .15 + i / n; m.material.color.setRGB(.95 * k * (.2 + guc), .26 * k * (.2 + guc), .07 * k * (.2 + guc)); }); };
  return G;
}
const metal = (c, y0, y1) => { const q = c.createLinearGradient(-.6, y0, .5, y1); q.addColorStop(0, '#6d4a36'); q.addColorStop(.35, '#2a1a14'); q.addColorStop(.62, '#120b09'); q.addColorStop(1, '#3a1710'); return q; };
const simge = (p, yol, o) => { const Y = new Path2D(); Y.addPath(new Path2D(yol), new DOMMatrix([.02, 0, 0, .02, -1, -1])); return kabartma(p, (c, on) => { c.fillStyle = on ? metal(c, -1, 1) : '#fff'; c.fill(Y, 'evenodd'); if (on) { c.strokeStyle = 'rgba(255,150,80,.85)'; c.lineWidth = .014; c.stroke(Y); c.save(); c.clip(Y, 'evenodd'); c.strokeStyle = 'rgba(255,205,150,.35)'; c.lineWidth = .05; c.translate(.012, .02); c.stroke(Y); c.restore(); } }, o); };
const sikke = (p, harf, o) => kabartma(p, (c, on) => { c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fillStyle = on ? metal(c, -1, 1) : '#fff'; c.fill(); if (!on) return; c.strokeStyle = 'rgba(255,165,90,.9)'; c.lineWidth = .02; c.stroke(); c.beginPath(); c.arc(0, 0, .84, 0, 7); c.strokeStyle = 'rgba(255,190,130,.45)'; c.lineWidth = .03; c.stroke(); for (let i = 0; i < 72; i++) { const a = i / 72 * 6.283; c.beginPath(); c.moveTo(Math.cos(a) * .89, Math.sin(a) * .89); c.lineTo(Math.cos(a) * .96, Math.sin(a) * .96); c.strokeStyle = 'rgba(255,170,100,.4)'; c.lineWidth = .018; c.stroke(); } c.font = '700 1.15px "Times New Roman"'; c.save(); c.scale(.01, .01); c.font = `700 ${harf.length > 1 ? 70 : 118}px "Times New Roman"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0c0605'; c.fillText(harf, 3, 9); c.fillStyle = '#c9814f'; c.fillText(harf, 0, 5); c.restore(); }, o);
const kure = (p, o) => { const G = new THREE.Group(); if (o.pos) G.position.set(...o.pos); if (o.s) G.scale.setScalar(o.s); p.add(G);
  const m = P.kart(G, 4.6, 4.6, `uniform float g; void main(){ vec2 q=(vUv-.5)*4.6; float r=length(q); if(r>1.){ float a=exp(-(r-1.)*5.)*.75; gl_FragColor=vec4(vec3(1.2,.34,.09)*a*g,a*.5*g*smoothstep(2.3,1.5,r)); return; } vec3 n=vec3(q,sqrt(1.-r*r)); float s=T*.16; vec3 w=vec3(n.x*cos(s)+n.z*sin(s),n.y*.96-n.z*.28,n.z*cos(s)-n.x*sin(s)); float lat=asin(clamp(w.y,-1.,1.)),lon=atan(w.x,w.z); vec2 iz=abs(fract(vec2(lon,lat)*12./6.2832*1.5)-.5); float c=smoothstep(.485,.5,max(iz.x,iz.y)); float is=max(dot(n,normalize(vec3(-.6,.7,.35))),0.); float f=pow(1.-n.z,2.4); vec2 h=floor(vec2(lon*14.,lat*14.)); float nk=step(.86,h21(h))*smoothstep(.35,.1,length(fract(vec2(lon*14.,lat*14.))-.5)); vec3 k=vec3(.035,.018,.014)+vec3(.30,.13,.07)*is*(.4+.7*fbm(w*3.)); k+=vec3(1.3,.40,.10)*(f*1.2+c*.35*(.3+is)+nk*1.6*(.5+.5*sin(T*2.+h.x*3.)))*g; gl_FragColor=vec4(k,smoothstep(1.,.99,r)); }`, { g: 1 }, { order: (o.order ?? 0) + 1 });
  G.ayar = (t, guc = 1) => { m.u.g.value = guc; }; return G; };
export function nesne(p, ad, o = {}) {
  if (ad && typeof ad === 'object') return ad.yol ? simge(p, ad.yol, o) : sikke(p, ad.harf || '$', o);
  if (!ad || ad === 'ampul') { const A = P.ampul(p, { koyu: .9, ...o }), kur = A.ayar; A.ayar = (t, guc = 1, ex) => kur(t, guc, ex ?? { cev: [.35 + .3 * guc, .12 + .22 * guc, .06 + .18 * guc] }); return A; }
  if (ad === 'kure') return kure(p, o); if (ad === 'sikke') return sikke(p, '$', o); if (SIMGE[ad]) return simge(p, SIMGE[ad], o);
  throw new Error(`bilinmeyen nesne "${ad}". Seçenekler: ampul, kure, sikke, ${Object.keys(SIMGE).join(', ')}, ya da {"harf":"₺"} / {"yol":"M..."}`);
}
