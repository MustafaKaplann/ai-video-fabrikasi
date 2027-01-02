// cpp-3d-styles'ın film müziği enstrümanları (films/night-shift/film19/revel/instruments.hpp + dsp.hpp, MIT, petergpt), C++'tan
// JavaScript'e aktarıldı: derleyici gerekmesin diye. Formüller aynı; rastgele sayı üreteci 32 bit (xorshift).
// Lisans: motorlar/cpp-3d/LICENSE
const SR = 48000, PI = Math.PI, TAU = 2 * PI, DT = 1 / SR, { exp, sin, cos, abs, min, max, sqrt, pow } = Math;
const sq = x => x * x, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const rise = (a, b, t) => sm((t - a) / (b - a)), zarf = (t, d, a = .02, r = .12) => sm(t / a) * sm((d - t) / r), sine = p => sin(TAU * p);
export const hz = m => 440 * 2 ** ((m - 69) / 12);
class Rng { constructor(s) { this.s = (Math.imul(s + 1, 0x9e3779b1) | 0) || 1; } bits() { let s = this.s; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return this.s = s; }
  noise() { return this.bits() / 2147483648; } unit() { return (this.bits() >>> 0) / 4294967296; } range(a, b) { return a + (b - a) * this.unit(); } }
class Low { constructor(f) { this.a = -Math.expm1(-TAU * min(f, 22000) * DT); this.y = 0; } f(x) { return this.y += this.a * (x - this.y); } }
class High { constructor(f) { this.l = new Low(f); } f(x) { return x - this.l.f(x); } }
class Band { constructor(f, q) { const w = TAU * f * DT, k = sin(w) / (2 * q); this.a = k / (1 + k); this.b = 2 * cos(w) / (1 + k); this.c = (1 - k) / (1 + k); this.z1 = this.z2 = 0; }
  f(x) { const y = this.a * x + this.z1; this.z1 = this.z2 + this.b * y; this.z2 = -this.a * x - this.c * y; return y; } }
class Mode { constructor(f, d, g) { const r = exp(-DT / d); this.a = r * cos(TAU * f * DT); this.b = r * sin(TAU * f * DT); this.g = g; this.x = this.y = 0; }
  f(e) { this.x += e * this.g; const o = this.x; this.x = this.a * o - this.b * this.y; return this.y = this.b * o + this.a * this.y; } }
class Line { constructor(n) { this.b = new Float64Array(n); this.h = 0; } read(d) { const n = this.b.length; let p = this.h - d; while (p < 0) p += n; const i = p | 0; return this.b[i] + (this.b[(i + 1) % n] - this.b[i]) * (p - i); }
  put(v) { this.b[this.h] = v; if (++this.h === this.b.length) this.h = 0; } }
function yaz(sure, fn) { const n = Math.round(sure * SR), o = new Float32Array(n); for (let j = 0; j < n; j++) { const t = j * DT; o[j] = fn(t) * sm(t / .0008) * sm((sure - t) / .002); } return o; }

export function yayli(d, midi, renk = 1, seed = 1) {      // bow: 5 telli yaylı grubu; renk 0 = kalın
  const f = hz(midi), r = new Rng(seed), st = [r.range(0, .03), r.range(0, .045), r.range(0, .067), r.range(.012, .075), r.range(.023, .084)], det = [-9.3, -3.9, 2.1, 7.3, 11.1].map(c => 2 ** (c / 1200)),
    vr = [4.73, 5.19, 4.48, 5.63, 4.91], vp = vr.map(() => r.unit()), pos = [.143, .172, .191, .126, .216], cap = (SR / f * 1.1 | 0) + 40, br = vr.map(() => new Line(cap)), ne = vr.map(() => new Line(cap)), los = [5100, 4830, 5470, 5200, 4980].map(x => new Low(x));
  for (const l of [...br, ...ne]) for (let i = 0; i < cap; i++) l.b[i] = r.noise() * .0001;
  const pr = new Low(27), hair = new Low(4700), top = new Low(renk ? 6400 : 4300), dc = new High(renk ? 120 : 70), b1 = new Band(renk ? 390 : 195, 1.45), b2 = new Band(renk ? 690 : 470, 1.7), b3 = new Band(2080, 1.1), vd = renk ? .0128 : .0091;
  return yaz(d, t => {
    const sw = .83 + .12 * sine(t / (d + .7) - .16) + .045 * sine(.71 * t + .3), e = zarf(t, d, renk ? .16 : .19, .24), vi = rise(.17, .73, t), el = pr.f(r.noise()), yuz = hair.f(r.noise()) * .0017; let v = 0;
    for (let k = 0; k < 5; k++) {
      const per = SR / (f * det[k] * (1 + vd * vi * sine(vr[k] * t + vp[k]) + .0009 * sine(.51 * t + k * .37) + .0005 * sine(1.13 * t + k * .72))) - .8, tb = br[k].read(per * pos[k]), tn = ne[k].read(per * (1 - pos[k])), rb = -.996 * los[k].f(tb), rn = -.9991 * tn;
      const vel = .178 * e * sw * sm((t - st[k]) / .11) * (1 + .1 * el + .06 * sine(t * 1.91 + k * .3)), de = vel - (rb + rn), inj = de * min(1, pow(abs(de) * (3.75 + .15 * k + .18 * sine(.43 * t + k * .4)) + .75, -4)) + yuz * e;
      ne[k].put(clamp(rb + inj, -1.5, 1.5)); br[k].put(clamp(rn + inj, -1.5, 1.5)); v += tb;
    }
    v = dc.f(v); return top.f(.24 * v + .48 * b1.f(v) + .59 * b2.f(v) + .64 * b3.f(v) + hair.f(r.noise()) * (.014 + .026 * exp(-t / .09)) * e) * 1.19 * sm((d - t) / .13);
  });
}
export function flut(d, midi, seed = 5) {
  const f = hz(midi), r = new Rng(seed), air = new Low(5100), br = new Low(17), warm = new Low(2730), edge = new Band(2170, 1.17), tube = new Band(f * 1.97, 3.3), rate = r.range(4.36, 5.52), vib = r.unit(), dil = r.range(.019, .031); let ph = 0;
  return yaz(d, t => {
    const rel = sm((d - t) / min(.146, .29 * d)), lip = rise(.005, .047, t) * rel, el = br.f(r.noise()), p = (.784 + .181 * sin(PI * t / d) + .037 * sine(2.95 * t + vib) + .61 * el) * lip;
    ph += f * (1 + .0038 * rise(.13, .51, t) * sine(rate * t + vib) - .024 * exp(-t / dil) + .0051 * exp(-sq((t - .053) / .021)) + .032 * el - .012 * (1 - rel)) * DT;
    const w = air.f(r.noise()), jet = edge.f(w), agiz = (.49 * jet + .91 * tube.f(w)) * (.26 * exp(-t / .044) + .037 + .036 * (1 - rel)) * zarf(t, d, .012, .049), q = ph + .0017 * jet;
    return warm.f((.81 * sine(q) + (.082 + .161 * p) * sine(2 * q + .019) + (.055 + .061 * p) * sine(3 * q) + .036 * sine(4 * q - .11)) * p) + agiz;
  });
}
export function telli(d, midi, yumusak = true, seed = 9) {     // pluck: parmakla çekilen çello / ince tel
  const f = hz(midi), delay = SR / f - .5, n = Math.ceil(delay) + 5, L = new Float64Array(n), r = new Rng(seed), ex = new Low(yumusak ? 2200 : 5200); let h = 0, on = 0;
  for (let i = 0; i < n; i++) { const p = i / n, k = .219 + .054 * sine(seed * .317), y = p < k ? p / k : (1 - p) / (1 - k); L[i] = yumusak ? (y - .5) * .54 + ex.f(r.noise()) * .143 : ex.f(r.noise()) * .65; }
  const loop = exp(-6.907755 / (f * (yumusak ? 2.6 : 3.4))), body = new Low(yumusak ? 3910 : 5000), dc = new High(35), bridge = new Band(813, 2.1), plate = new Band(221, 3.14), oak = new Band(428, 2.6), fin = new Band(2184, 1.4), soft = new Low(3270);
  return yaz(d, t => {
    let p = h - delay; while (p < 0) p += n; const a = p | 0, w = L[a] + (L[(a + 1) % n] - L[a]) * (p - a); L[h] = loop * .5 * (w + on); on = w; if (++h === n) h = 0;
    const x = dc.f(body.f(w)); return ((.62 * x + .52 * plate.f(x) + .42 * oak.f(x) + .37 * bridge.f(x)) * 2.68 + fin.f(soft.f(r.noise())) * .208 * exp(-t / .018)) * zarf(t, d, .002, .106);
  });
}
export function davul(f, boy = 1, seed = 11) {     // kettle
  const O = [1, 1.5933, 2.1355, 2.2954, 2.6531, 2.9173, 3.5001, 3.5992, 4.0607, 4.3294, 4.7717, 5.1356], r = new Rng(seed), M = O.map((o, i) => { const a = (i === 0 ? 1 : i === 1 ? .5 : .42 / sqrt(i)) * r.range(.9, 1.1); return new Mode(f * o * r.range(.9985, 1.0015), .446 * boy / (1 + .18 * i), a); });
  const mal = new Low(3940), lea = new Low(1420), st = new Band(1880, 1.1), sk = new Band(427, 1.6), d = 2.5 * boy;
  return yaz(d, t => { const c = t < .004 ? sin(PI * t / .004) * DT / .002 : 0; let v = 0; for (const m of M) v += m.f(c); const s = r.noise(); return (v * .535 + (.398 * st.f(s) + .298 * mal.f(s)) * exp(-t / .011) + (.39 * sk.f(s) + .27 * lea.f(s)) * exp(-t / .042)) * sm((d - t) / .1); });
}
export function tahta(f = 420, seed = 13) { const r = new Rng(seed), a = new Mode(f, .12, 1), b = new Mode(f * 2.71, .067, .54), c = new Mode(f * 5.08, .028, .19), s = new Low(2700); let i = 0; return yaz(.68, t => { const e = i++ ? 0 : 1; return (a.f(e) + b.f(e) + c.f(e)) * .49 + s.f(r.noise()) * .04 * exp(-t / .006); }); }
export function metal(f = 900, altin = true, seed = 17) {
  const r = new Rng(seed), O = altin ? [1, 1.463, 2.071, 2.619, 3.798, 4.917, 6.153] : [1, 1.173, 1.618, 2.257, 3.149, 4.108, 5.777], M = O.map((o, k) => new Mode(f * o * r.range(altin ? .994 : .949, altin ? 1.006 : 1.051), (altin ? .16 : .058) / (1 + .22 * k), (altin ? .75 : .48) / pow(k + 1, altin ? .85 : .39))), tap = new Low(6500), con = new High(1000); let i = 0;
  return yaz(altin ? .76 : .39, t => { const e = i++ ? 0 : 1; let v = 0; for (const m of M) v += m.f(e); return .55 * v + con.f(tap.f(r.noise())) * (altin ? .034 : .18) * exp(-t / (altin ? .004 : .011)); });
}
