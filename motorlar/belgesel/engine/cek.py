# cek.py <hikaye klasörü> <cikti.mp4> --kadraj dikey|yatay [--olcek .5] [--ornek 3] [--isci 4]
# Videoyu plan sınırlarından ~20-30 sn'lik parçalara böler, birkaçını aynı anda çeker, birleştirir, sesi ekler.
# Her parça içeriğinin özetiyle saklanır (out/parca/): yarıda kesilirse kaldığı yerden sürer, bir plan değişirse yalnız onun parçası yeniden çekilir.
import sys, json, hashlib, argparse, subprocess, time
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
for a in (sys.stdout, sys.stderr): a.reconfigure(encoding='utf-8')
E = Path(__file__).resolve().parent
p = argparse.ArgumentParser(); p.add_argument('hikaye'); p.add_argument('cikti'); p.add_argument('--kadraj', default='yatay'); p.add_argument('--olcek', type=float, default=1); p.add_argument('--ornek', type=int, default=3); p.add_argument('--isci', type=int, default=4); p.add_argument('--parca', type=float, default=20); a = p.parse_args()
S = Path(a.hikaye).resolve(); H = json.load(open(S / 'hikaye.json', encoding='utf-8')); Z = json.load(open(S / 'voice/zaman.json', encoding='utf-8')); P, T = H['planlar'], Z['planlar']; O = S / 'out' / 'parca'; O.mkdir(parents=True, exist_ok=True)
a.parca = min(a.parca, max(4, Z['DUR'] / a.isci))   # kısa videoda da işçiler boş kalmasın
kod = hashlib.sha1(b''.join(f.read_bytes() for f in sorted((E / 'src').glob('*.js')) + [E / 'render.mjs'] + ([S / 'ozel.js'] if (S / 'ozel.js').exists() else []))).hexdigest()
ust = {k: v for k, v in H.items() if k not in ('planlar', 'baslik')}
grup, g = [], []
for i, z in enumerate(T):
    g.append(i)
    if z['t1'] - T[g[0]]['t0'] >= a.parca or i == len(T) - 1: grup.append(g); g = []
if len(grup) > 1 and T[grup[-1][-1]]['t1'] - T[grup[-1][0]]['t0'] < a.parca / 3: s = grup.pop(); grup[-1] += s
def ozet(g):
    t0 = T[g[0]]['t0']; pal = next((P[j]['palet'] for j in range(g[0], -1, -1) if P[j].get('palet')), None); bol = sum(q['tip'] == 'bolum' for q in P[:g[0]])
    tip = {q['tip'] for q in (P[j] for j in g)}; sira = {x: sum(q['tip'] == x for q in P[:g[0]]) for x in sorted(tip)}
    veri = [kod, ust, a.kadraj, a.olcek, a.ornek, pal, bol, sira, g, g[-1] == len(P) - 1, P[max(g[0] - 1, 0)], P[g[-1] + 1]['tip'] if g[-1] + 1 < len(P) else '', [P[j] for j in g], [[round(T[j]['t0'] - t0, 3), round(T[j]['t1'] - t0, 3), [[k['w'], round(k['s'], 3)] for k in T[j]['kelimeler']]] for j in g]]
    return hashlib.sha1(json.dumps(veri, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:16]
is_, ad = [], []
for g in grup:
    h = ozet(g); ad.append(h); f = O / f'{h}.mp4'
    if not f.exists(): is_.append((h, T[g[0]]['t0'], T[g[-1]]['t1']))
top = sum(y - x for _, x, y in is_); print(f'{len(grup)} parça, {len(is_)} tanesi çekilecek ({top:.0f} sn video)', flush=True); bas = time.time()
def cek(w):
    h, x, y = w; r = subprocess.run(['node', 'render.mjs', S.name, f'--kadraj={a.kadraj}', f'--scale={a.olcek}', f'--ornek={a.ornek}', f'--from={x:.4f}', f'--to={y:.4f}', f'--name=parca/_{h}', '--sessiz', f'--azami={"20M" if a.kadraj == "dikey" else "14M"}', f'--crf={17 if a.kadraj == "dikey" else 19}'], cwd=E, capture_output=True, text=True, encoding='utf-8', errors='replace')
    f = O / f'_{h}.mp4'
    if r.returncode or not f.exists() or 'PAGEERROR' in r.stdout or 'CONSOLE' in r.stdout: return h, (r.stdout + r.stderr)[-900:]
    f.replace(O / f'{h}.mp4'); return h, None
hata = []
with ThreadPoolExecutor(a.isci) as ex:
    for n, q in enumerate(as_completed([ex.submit(cek, w) for w in is_]), 1):
        h, e = q.result(); hata += [e] if e else []; gec = time.time() - bas; print(f'  {n}/{len(is_)}  {gec:.0f} sn  (kalan ~{gec / n * (len(is_) - n):.0f} sn)' + ('  HATA' if e else ''), flush=True)
if hata: print('\n'.join(hata)); sys.exit('Bazı parçalar çekilemedi; hatayı düzeltip aynı komutu çalıştır, biten parçalar yeniden çekilmez.')
L = S / 'out' / 'liste.txt'; L.write_text(''.join(f"file 'parca/{h}.mp4'\n" for h in ad), encoding='utf-8')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(L), '-i', str(S / 'audio/mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', a.cikti], check=True); L.unlink()
for f in O.glob('*.mp4'):
    if f.stem not in ad and (f.stem.startswith('_') or a.olcek == 1): f.unlink()   # final çıkınca eski ve taslak parçalar silinir
print(f'-> {a.cikti}  ({time.time() - bas:.0f} sn)')
