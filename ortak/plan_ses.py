# plan_ses.py — belgesel motorunun sesi: hikaye.json'daki plan metinleri -> voice/parca/*.wav + voice/zaman.json
#   python plan_ses.py <hikaye klasörü> --kadraj dikey|yatay --ses tr-erkek [--uslup "..."] [--dosya kayit.wav]
# Metin ~130 kelimelik parçalar hâlinde seslendirilir (tek nefeste uzun metin sesi bozar, satır satır istek kotayı bitirir).
# Üretilen parça metninin özetiyle saklanır: kota biterse aynı komut kaldığı yerden sürer, yalnız değişen parça yeniden okutulur.
import sys, json, hashlib, argparse, subprocess, wave
from pathlib import Path
for a in (sys.stdout, sys.stderr): a.reconfigure(encoding='utf-8')
sys.path.insert(0, str(Path(__file__).resolve().parent)); from etiket import kelimeler, temizle
AZAMI_DIKEY = 30.0                # kural: dikey (Shorts) video 30 saniyeyi geçmez
UZUN = (600, 900)                 # yatay (YouTube) hedefi: 10-15 dakika
PARCA = 130
p = argparse.ArgumentParser(); p.add_argument('hikaye'); p.add_argument('--kadraj', default='yatay'); p.add_argument('--ses', default='tr-erkek'); p.add_argument('--uslup'); p.add_argument('--dosya'); p.add_argument('--serbest', action='store_true', help='süre sınırı yok (cpp-3d, papercraft, explainer, pixelcore)'); a = p.parse_args()
if a.serbest: AZAMI_DIKEY = 600.0; UZUN = (0, 1e9)
S = Path(a.hikaye).resolve(); H = json.load(open(S / 'hikaye.json', encoding='utf-8')); P = H['planlar']; V = S / 'voice'; (V / 'parca').mkdir(parents=True, exist_ok=True); Y = H.get('yerel') or {}; dil = Y.get('whisper', 'turkish')
if not P: sys.exit('hikaye.json boş: önce planları yaz.')
n = [len(kelimeler(q.get('metin') or '')) for q in P]; sessiz = [float(q.get('sure', 7 if q['tip'] == 'bolum' else 3)) if not k else 0 for q, k in zip(P, n)]; top = sum(n); hiz = Y.get('hiz', 1.9); a.uslup = a.uslup or H.get('uslup')
if not top: sys.exit('Hiçbir planda "metin" yok.')
if not a.dosya and not a.uslup: sys.exit('Üslup zorunlu: hikaye.json\'a "uslup" yaz ya da --uslup ver (rehber/ses.md).')
if not a.dosya:                   # fısıltı istisnadır: üsluba yazılınca bütün metin fısıldanıyor
    if any(x in a.uslup.casefold() for x in ('fısıl', 'alçak ses', 'whisper')): sys.exit('Üslupta fısıltı/alçak ses isteme: bütün metin fısıldanır. Normal konuşma sesi tarif et; gereken tek sözde <whispering> kullan.')
    fis, sinir = sum((q.get('metin') or '').count('<whispering>') for q in P), max(1, top // 300)
    if fis > sinir: sys.exit(f'Fazla fısıltı: {fis} <whispering> var, bu metinde en çok {sinir} olabilir. Yalnız sır ya da tehdit taşıyan sözde bırak.')
print(f'{len(P)} plan, {top} kelime; tahmini süre {top / hiz + sum(sessiz):.0f} sn', flush=True)
if a.kadraj == 'dikey' and not a.dosya and top / (hiz * 1.25) + sum(sessiz) > AZAMI_DIKEY: sys.exit(f'Dikey video 30 saniyeyi geçemez: bu metin en hızlı okumada bile sığmaz. Yaklaşık {int((AZAMI_DIKEY - 1.5 - sum(sessiz)) * hiz)} kelimeye indir (Gemini çağrılmadı).')
# parçalar: sessiz planda (bölüm kartı) mutlaka bölünür
G, g = [], []
for i, k in enumerate(n):
    if not k: G += [g] if g else []; g = []; continue
    if g and sum(n[j] for j in g) + k > PARCA: G.append(g); g = []
    g.append(i)
G += [g] if g else []
def sure(f):
    with wave.open(str(f)) as w: return w.getnframes() / w.getframerate()
from kelime_saat import Saat
if a.dosya:                       # hazır kayıt: hız değişmez; bütün kayıt hizalanır, parçalar içinden gösterilir
    kay = V / 'kaynak'; kay.mkdir(exist_ok=True); w = kay / '_tum.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.dosya, '-ac', '1', '-ar', '48000', str(w)], check=True)
    K = Saat().hizala(w, ' '.join(temizle(P[i]['metin']) for g in G for i in g), dil)['words']; parca, x = [], 0
    for g in G: m = sum(n[i] for i in g); parca.append(('kaynak/_tum.wav', K[x:x + m])); x += m
else:
    from gemini_ses import seslendir
    dos = []
    for no, g in enumerate(G, 1):
        metin = ' '.join(P[i]['metin'].strip() for i in g); f = V / 'parca' / (hashlib.sha1(json.dumps([metin, a.ses, a.uslup]).encode()).hexdigest()[:14] + '.wav'); dos.append((f, metin))
        if f.exists(): print(f'parça {no}/{len(G)}: hazır'); continue
        print(f'parça {no}/{len(G)}: {len(kelimeler(metin))} kelime okutuluyor', flush=True); gec = f.with_suffix('.tmp.wav'); seslendir(metin, gec, a.ses, a.uslup); gec.replace(f)
    parca, saat = [], None
    for f, metin in dos:
        j = f.with_suffix('.json')
        if not j.exists(): saat = saat or Saat(); j.write_text(json.dumps(saat.hizala(f, temizle(metin), dil), ensure_ascii=False), encoding='utf-8')
        if a.kadraj == 'dikey':       # Shorts: uzun sessizlikler kısaltılır, konuşmanın hızı değişmez
            k = f.with_name(f.stem + '_kisa.wav'); kj = k.with_suffix('.json')
            if not kj.exists():
                subprocess.run([sys.executable, str(Path(__file__).with_name('bosluk_kes.py')), str(f), str(j), str(k)], check=True)
                saat = saat or Saat(); kj.write_text(json.dumps(saat.hizala(k, temizle(metin), dil), ensure_ascii=False), encoding='utf-8')
            f, j = k, kj
        parca.append((f'parca/{f.name}', json.load(open(j, encoding='utf-8'))['words']))
    for f in (V / 'parca').iterdir():
        if f.stem.removesuffix('_kisa') not in {d.stem for d, _ in dos}: f.unlink()   # metni değişen eski parçalar
# zaman çizelgesi
kare = lambda t: round(t * 30) / 30
T = [None] * len(P); sesler = []; t = 0.0; gi = 0; i = 0
while i < len(P):
    if not n[i]: T[i] = dict(t0=kare(t), t1=kare(t + sessiz[i]), kelimeler=[]); t = T[i]['t1']; i += 1; continue
    f, K = parca[gi]; g = G[gi]; gi += 1; kes = max(0, K[0]['start'] - .10); bas = t + (.25 if i == 0 else .12); son = K[-1]['end'] + .18; of = bas - kes; sesler.append(dict(dosya=f, t=round(bas, 3), kes=round(kes, 3), sure=round(son - kes, 3))); x = 0
    for j, q in enumerate(g):
        kk = K[x:x + n[q]]; x += n[q]; b = t if j == 0 else T[g[j - 1]]['t1']; e = kare(max(K[x]['start'] - .10, kk[-1]['end'] - .05) + of) if x < len(K) else kare(kk[-1]['end'] + of + .30)
        T[q] = dict(t0=kare(b), t1=max(e, kare(b) + 1 / 30), kelimeler=[dict(w=w['word'], s=round(w['start'] + of - b, 3), e=round(w['end'] + of - b, 3)) for w in kk])
    t = T[g[-1]]['t1']; i = g[-1] + 1
pay = float(H.get('bitis', .5 if a.kadraj == 'dikey' else 1.5)); T[-1]['t1'] = kare(T[-1]['t1'] + pay); D = T[-1]['t1']
if a.kadraj == 'dikey' and D > AZAMI_DIKEY: (V / 'zaman.json').unlink(missing_ok=True); sys.exit(f'SÜRE AŞILDI: {D:.1f} sn. Dikey video 30 saniyeyi geçemez. Yaklaşık {int((D - AZAMI_DIKEY) * top / max(D - sum(sessiz) - pay, 1)) + 2} kelime çıkar ve yeniden çalıştır (sesi hızlandırma).')
json.dump(dict(DUR=D, planlar=T, sesler=sesler), open(V / 'zaman.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'Toplam {D:.1f} sn ({D / 60:.1f} dk), {len(sesler)} ses parçası')
if a.kadraj == 'yatay' and not UZUN[0] <= D <= UZUN[1]: print(f'UYARI: yatay hedefi 10-15 dakika; bu video {D / 60:.1f} dk. Deneme ya da kısa istek değilse metni {"uzat" if D < UZUN[0] else "kısalt"}.')
for i, z in enumerate(T):
    d = z['t1'] - z['t0']
    if d > 11: print(f'UYARI: {i + 1}. plan {d:.1f} sn, uzun; ikiye böl.')
    elif d < 1.4: print(f'UYARI: {i + 1}. plan {d:.1f} sn, çok kısa; komşusuyla birleştir.')
