// akis.js : planları sıraya dizer; sahneyi gerektiğinde kurar, geçince bellekten atar (15 dakikalık video için şart).
import { TIPLER } from './planlar.js';
import { ara, cik, yum } from './parcalar.js';
export const PALET = { kizil: { ton: 0 }, altin: { ton: .20 }, zehir: { ton: 1.35 }, buz: { ton: 2.95, sat: .72 }, mor: { ton: -.95 } };
const sade = w => w.toLocaleLowerCase('tr').replace(/['’`].*$/, '').replace(/[^\p{L}\p{N}]/gu, '');
export class Akis {
  constructor({ hikaye, zaman, ozel, DIKEY, W, H }) {
    this.FPS = hikaye.fps || 30; this.DUR = zaman.DUR; this.D = DIKEY; this.canli = new Map(); this.tipler = { ...TIPLER, ...(ozel.TIPLER || {}) };
    const dil = hikaye.yerel?.kod || 'tr-TR', bolumAdi = hikaye.yerel?.bolum || 'BÖLÜM'; let palet = hikaye.palet || 'kizil', bolumNo = 0, sayac = {};
    if (hikaye.planlar.length !== zaman.planlar.length) throw new Error('hikaye.json ile voice/zaman.json uyuşmuyor: `ses` komutunu yeniden çalıştır');
    this.planlar = hikaye.planlar.map((p, no) => {
      const z = zaman.planlar[no], ad = `${no + 1}. plan (${p.tip})`; if (!this.tipler[p.tip]) throw new Error(`${ad}: bilinmeyen plan tipi. Seçenekler: ${Object.keys(this.tipler).join(', ')}`);
      if (p.palet) palet = p.palet; if (!PALET[palet]) throw new Error(`${ad}: bilinmeyen palet "${palet}". Seçenekler: ${Object.keys(PALET).join(', ')}`); if (p.tip === 'bolum') bolumNo++;
      const sira = sayac[p.tip] = (sayac[p.tip] ?? -1) + 1, d = z.t1 - z.t0;
      const saniye = (deger, vars) => {                    // "kelime", "kelime#2" (ikinci geçişi) ya da saniye
        if (deger == null) return vars; if (typeof deger === 'number') return deger;
        const [k, n] = String(deger).split('#'), a = sade(k), h = z.kelimeler.filter(x => sade(x.w) === a), b = h.length ? h : z.kelimeler.filter(x => sade(x.w).startsWith(a));
        const s = b[(+n || 1) - 1]; if (!s) throw new Error(`${ad}: "${deger}" kelimesi bu planın metninde yok`); return s.s; };
      const an = (ad2, vars) => saniye(p.an?.[ad2], vars);
      return { ...p, no, t0: z.t0, t1: z.t1, d, kelimeler: z.kelimeler, an, saniye, dil, bolumAdi, palet, bolumNo, tohum: p.tohum ?? (no * 7 + 3), sira, D: DIKEY, ayna: p.ayna ?? (sira % 2 === 1), muzik: p.muzik,
        gecis: p.gecis ?? (p.tip === 'bolum' || hikaye.planlar[no + 1]?.tip === 'bolum' ? 'siyah' : no === hikaye.planlar.length - 1 ? 'siyah' : ['dal', 'siyah', 'dal', 'flas'][no % 4]) };
    });
    this.planlar.forEach((p, i) => p.onceki = this.planlar[i - 1]?.gecis);
  }
  bul(t) { return this.planlar.find(p => t < p.t1 - 1e-4) ?? this.planlar.at(-1); }
  kur(p) {
    let k = this.canli.get(p.no); if (k) return k;
    for (const [n, x] of this.canli) { this.at(x); this.canli.delete(n); }
    k = this.tipler[p.tip].kur(p); this.canli.set(p.no, k); return k;
  }
  at(k) { k.scene.traverse(o => { o.geometry?.dispose?.(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); for (const u of Object.values(m.uniforms ?? {})) if (u.value?.isTexture) u.value.dispose(); m.dispose(); } }); }
  kare(t, ek = 0) {
    const p = this.bul(t), k = this.kur(p), tl = t - p.t0 + ek, L = { ...k.kare(tl) }, P = PALET[p.palet]; k.scene.traverse(o => { const u = o.material?.uniforms; if (u?.T) u.T.value = tl; });
    L.scene = k.scene; L.cam = k.cam; L.tl = tl; if (P.ton) { L.ton = P.ton; L.sat = (L.sat ?? 1) * (P.sat ?? 1); }
    // geçişler: dal = içine dalış, flas = turuncu patlama, siyah = kararma
    const son = p.d - tl, ks = p.gecis === 'dal' ? Math.pow(ara(tl, p.d - .34, p.d), 2.2) : 0, kb = p.onceki === 'dal' ? 1 - cik(tl / .55, 3) : 0;
    const f0 = k.cam.userData.fov ??= k.cam.fov; k.cam.fov = f0 * (1 - .42 * ks + .22 * kb); if (this.D) k.cam.fov = Math.min(k.cam.fov, 110); k.cam.updateProjectionMatrix();
    L.ileri = [(L.ileri?.[0] ?? 0) + ks * .34 + kb * .22, L.ileri?.[1] ?? 0];
    if (p.gecis === 'flas') { const q = Math.pow(ara(son, .13, 0), 1.6); if (q > (L.flash ?? 0)) { L.flash = q * .9; L.flashRenk = [1, .75, .42]; } }
    if (p.onceki === 'flas') { const q = Math.exp(-tl * 9) * .85; if (q > (L.flash ?? 0)) { L.flash = q; L.flashRenk = [1, .75, .42]; } }
    if (p.gecis === 'siyah') L.fade = Math.max(L.fade ?? 0, yum(ara(tl, p.d - .30, p.d - .03)));
    if (p.onceki === 'siyah' || p.no === 0) L.fade = Math.max(L.fade ?? 0, 1 - ara(tl, 0, p.no ? .28 : .10));
    return L;
  }
  isaretler() {
    const C = []; for (const p of this.planlar) { const c = (t, tur, g = 1) => { if (t > -1 && t < p.d + .2) C.push({ t: +(p.t0 + t).toFixed(3), tur, g }); };
      if (p.no && p.tip !== 'bolum') { if (p.onceki === 'dal') c(-.5, 'vin', .8); if (p.onceki === 'flas') { c(-.4, 'vin', .7); c(0, 'vurus', .8); } if (p.onceki === 'siyah') c(0, 'vurus', .5); }
      this.tipler[p.tip].isaret?.(p, c); }
    return C.sort((a, b) => a.t - b.t);
  }
}
