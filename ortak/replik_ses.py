# replik_ses.py — çok sesli çöp adam: replikler.json -> voice/voice.wav + script.txt + konusma.js
#   python replik_ses.py <proje klasörü>     (fabrika.py ses cop-adam <ad> çağırır; replikler.json varsa)
# replikler.json: [{"kim": "ev-sahibi", "text": "...", "bosluk": 0.25}, ...]   kim = ortak/sesler.json ya da yerel.json'daki ses ayarı
# Ses tutarlılığı: bir karakterin bu videodaki bütün replikleri TEK istekte, ayardaki sabit üslupla okutulur ve sonra bölünür
#   (ayrı isteklerde aynı ses başka biri gibi çıkabiliyor). Replik başına duygu, metnin içindeki ses etiketleriyle verilir.
# "referans" yazılı ayarda okunan sesin perdesi onaylanmış kayıtla karşılaştırılır; belirgin sapma yazılır.
import sys, json, hashlib, subprocess, wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
for a in (sys.stdout, sys.stderr): a.reconfigure(encoding='utf-8')
ORTAK = Path(__file__).resolve().parent; sys.path.insert(0, str(ORTAK))
from etiket import kelimeler, temizle
import gemini_ses as G

SR = 24000; HEDEF_DB = -20.0; SAPMA = 0.15
ARA = 20            # iki replik arasında en az 200 ms sessizlik: daha kısası kelime içindeki bir "k" ya da "p" olabilir
BEKLE = 'her satırdan sonra tam bir saniye sus'


def oku(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()


def yaz(f, y):
    with wave.open(str(f), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())


def duzey(y):
    # 10 ms'lik karelerin desibeli
    h = SR // 100; n = len(y) // h
    return 20 * np.log10(np.sqrt(np.mean(y[:n * h].reshape(n, h) ** 2, 1)) + 1e-6)


def perde(y):
    # Konuşma perdesinin ortancası (Hz)
    import librosa
    f, sesli, _ = librosa.pyin(y, fmin=60, fmax=400, sr=SR, frame_length=2048, hop_length=480)
    f = f[sesli]; return float(np.median(f)) if len(f) > 10 else 0.0


def kirp(y):
    # baştaki ve sondaki sessizlik (nefes payı kalır)
    d = duzey(y); s = np.flatnonzero(d > np.percentile(d, 95) - 38)
    if not len(s): return y
    h = SR // 100; return y[max(0, (s[0] - 4) * h):(s[-1] + 10) * h]


def bol(y, K, n):
    # Kelime saatlerine göre iki replik arasındaki en uzun sessizliğin ortasından keser
    d = duzey(y); esik = np.percentile(d, 95) - 38; kes = [0]; x = 0
    for k in n[:-1]:
        x += k; a, b = int(K[x - 1]['start'] * 100), max(int(K[x]['end'] * 100), int(K[x - 1]['start'] * 100) + 2); eniyi, i = (0, None), a
        while i < min(b, len(d)):
            if d[i] >= esik: i += 1; continue
            j = i
            while j < min(b, len(d)) and d[j] < esik: j += 1
            if j - i > eniyi[0]: eniyi = (j - i, (i + j) // 2)
            i = j
        if eniyi[0] < ARA: print(f'Replik arası yok: "{K[x - 1]["word"]} | {K[x]["word"]}"'); return None
        kes.append(eniyi[1] * SR // 100)
    if any(b - a < SR // 10 for a, b in zip(kes, kes[1:] + [len(y)])): print('İki replik aynı sessizlikte kesildi; bu kayıt ayrılamıyor.'); return None
    return [kirp(y[a:b]) for a, b in zip(kes, kes[1:] + [len(y)])]


def saat_yukle():
    from kelime_saat import Saat
    return Saat()


def ic_ses(y):
    # İçinden konuşma: aynı ses, hafif yankı ve az tiz; izleyici sesli söylenmediğini anlar
    out = np.concatenate([y, np.zeros(int(.35 * SR), np.float32)]); n = len(y)
    for ms, g in ((55, .38), (110, .26), (190, .16), (290, .09)): k = int(ms * SR / 1000); out[k:k + n] += y * g
    return np.convolve(out, np.ones(4, np.float32) / 4, 'same').astype(np.float32)


def yazi(r): return temizle(r.get('altyazi') or r['text'])


def hazirla(R, k, P):
    a = G.AYAR[k]; oz = hashlib.sha1(json.dumps([[r['text'] for r in R if r['kim'] == k], a['ses'], a['uslup'], G.MODEL]).encode()).hexdigest()[:12]
    return P / f'{k}-{oz}.wav'


def ref_dosya(k):
    r = G.AYAR[k].get('referans'); f = r and (Path(r) if Path(r).is_absolute() else ORTAK.parent / r)
    return f if f and f.exists() else None


def sapma(k, f):
    # Onaylı kayda göre perde farkı (oran); referans yoksa 0
    q = ref_dosya(k); a, b = (perde(oku(f)), perde(oku(q))) if q else (0, 0)
    return a / b - 1 if a and b else 0.0


def okut(R, k, hedef, ara=1):
    # Karakterin bütün replikleri tek istekte
    benim = [r['text'].strip() for r in R if r['kim'] == k]; gec = hedef.with_suffix('.tmp.wav')
    G.seslendir(('\n' + '<long pause> ' * ara + '\n').join(benim), gec, k, BEKLE if len(benim) > 1 else None); gec.replace(hedef)


def degerlendir(R, k, f, saat):
    # (onaylı sesten sapma, replik parçaları ya da None)
    benim = [r for r in R if r['kim'] == k]; y = oku(f); j = f.with_suffix('.json')
    if len(benim) == 1: return sapma(k, f), [kirp(y)]
    if not j.exists(): j.write_text(json.dumps(saat().hizala(str(f), ' '.join(temizle(r['text']) for r in benim)), ensure_ascii=False), encoding='utf-8')
    return sapma(k, f), bol(y, json.load(open(j, encoding='utf-8'))['words'], [len(kelimeler(r['text'])) for r in benim])


def sec(R, k, P, saat):
    # Kayıt iki şartı da sağlamalı: onaylı sese yakın ve replikleri ayrılabiliyor. Sağlamıyorsa 3 kayıt daha alınır, en yakını kalır.
    f = hazirla(R, k, P); isaret = f.with_suffix('.secildi'); s, L = degerlendir(R, k, f, saat)
    if not (L and (abs(s) <= SAPMA or isaret.exists())):
        ek = [f.with_name(f'{f.stem}.ek{i}.wav') for i in range(3)]
        with ThreadPoolExecutor(3) as h: list(h.map(lambda x: x.exists() or okut(R, k, x, 2), ek))
        S = {f: (s, L), **{x: degerlendir(R, k, x, saat) for x in ek}}; uygun = [x for x in S if S[x][1]]
        print(f'{k}: onaylı sesten sapmalar ' + ', '.join(f'{v:+.0%}' + ('' if l else ' (replikler bitişik)') for v, l in S.values()))
        if not uygun: sys.exit(f'{k}: replikler dört kayıtta da ayrılamadı. Metni biraz değiştirip yeniden çalıştır.')
        iyi = min(uygun, key=lambda x: abs(S[x][0])); s, L = S[iyi]
        if iyi != f: iyi.replace(f); f.with_suffix('.json').unlink(missing_ok=True); iyi.with_suffix('.json').replace(f.with_suffix('.json')) if iyi.with_suffix('.json').exists() else None
        isaret.touch()
    for eski in P.glob(f'{k}-*'):
        if eski.stem != f.stem: eski.unlink()
    print(f'{k}: ' + (f'UYARI: onaylı sesten sapmış ({s:+.0%}); dinle, farklıysa {f.stem}* dosyalarını silip yeniden okut.' if abs(s) > SAPMA else f'onaylı sese uygun ({s:+.0%})' if ref_dosya(k) else 'onaylı kayıt yok, karşılaştırılmadı'))
    return L


def main(d):
    d = Path(d).resolve(); R = json.load(open(d / 'replikler.json', encoding='utf-8')); V = d / 'voice'; P = V / 'replik'; P.mkdir(parents=True, exist_ok=True)
    kimler = list(dict.fromkeys(r['kim'] for r in R))
    if yok := [k for k in kimler if k not in G.AYAR or k.startswith('_')]: sys.exit(f'Ses ayarı yok: {", ".join(yok)}. ortak/sesler.json ya da ortak/yerel.json içine ekle.')
    if bos := [k for k in kimler if not G.AYAR[k].get('uslup')]: sys.exit(f'Sabit üslup yok: {", ".join(bos)}. Karakterin ses ayarına "uslup" yaz (her videoda aynı kalsın).')
    if fark := [r['text'] for r in R if r.get('altyazi') and len(r['altyazi'].split()) != len(kelimeler(r['text']))]: sys.exit(f'"altyazi" ile "text" aynı sayıda kelime olmalı: {fark}')
    if len(kimler) > 3: print(f'UYARI: {len(kimler)} konuşan var; kısa videoda 3\'ten fazlası karışır.')
    havuz = ThreadPoolExecutor(1); model = []
    def saat():      # hizalama modeli bir kez, gerekince yüklenir
        if not model: model.append(havuz.submit(saat_yukle))
        return model[0].result()
    eksik = [k for k in kimler if not hazirla(R, k, P).exists()]
    if eksik: model.append(havuz.submit(saat_yukle))      # sesler okutulurken arkada
    with ThreadPoolExecutor(3) as h: list(h.map(lambda k: okut(R, k, hazirla(R, k, P)), eksik))
    parca = {k: iter(sec(R, k, P, saat)) for k in kimler}
    out, K, t = [np.zeros(int(.08 * SR), np.float32)], [], .08
    for i, r in enumerate(R):
        y = next(parca[r['kim']]); dd = duzey(y); ses = dd[dd > np.percentile(dd, 95) - 25]
        y = y * 10 ** ((HEDEF_DB - float(np.mean(ses))) / 20); tepe = np.max(np.abs(y)); y = y * min(1, .95 / tepe)      # sesler arası yükseklik eşitlenir
        if r.get('ic'): y = ic_ses(y); y = y * min(1, .95 / np.max(np.abs(y)))
        if i: b = float(r.get('bosluk', .18)); out.append(np.zeros(int(b * SR), np.float32)); t += int(b * SR) / SR
        K.append(dict(kim=r['kim'], bas=round(t, 3), son=round(t + len(y) / SR, 3), metin=yazi(r), **({'ic': True} if r.get('ic') else {}))); out.append(y); t += len(y) / SR
    yaz(V / 'voice.wav', np.concatenate(out + [np.zeros(int(.2 * SR), np.float32)]))
    (d / 'script.txt').write_text('\n'.join(yazi(r) for r in R) + '\n', encoding='utf-8')
    (d / 'konusma.js').write_text('// fabrika.py ses yazar, elle değiştirme. Kim ne zaman konuşuyor (sn).\nexport const KONUSMA = ' + json.dumps(K, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
    for x in K: print(f'{x["bas"]:6.2f}-{x["son"]:5.2f}  {x["kim"]:<10} {x["metin"]}')
    print(f'{len(R)} replik, {len(kimler)} ses, {t + .2:.1f} sn')


if __name__ == '__main__': main(sys.argv[1])
