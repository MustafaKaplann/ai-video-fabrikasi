# gemini_izle.py — taslak videoyu Gemini API'ye izletir/dinletir, zaman damgalı bulgu listesi döndürür.
#   py ortak/gemini_izle.py <video> [--soru "..."] [--model gemini-flash-latest]
# Video Google'a gönderilir (kullanıcının kendi API anahtarıyla). Bulgular iddiadır: kaynaktan doğrula.
import sys
for _a in (sys.stdout, sys.stderr):
    try: _a.reconfigure(encoding='utf-8')
    except Exception: pass
import argparse, base64, json, mimetypes, time, urllib.error, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import anahtar as A

API = 'https://generativelanguage.googleapis.com'
MODELLER = ['gemini-flash-latest', 'gemini-3.8-flash', 'gemini-3.5-flash-lite']  # yoğunsa sıradakine geçer
VARSAYILAN = ('Bu kısa bir sosyal medya videosunun taslağı. Videoyu izle ve sesini dinle. Yalnız izleyiciyi koparacak, '
              'anlatımı bozan hataları listele: anlaşılmayan ya da kesik ses, tekrar eden söz, sesle uyuşmayan altyazı, '
              'okunmayan ana yazı, boş ya da donmuş kare, kadraj dışına taşan önemli öğe, nesnelerin iç içe geçmesi. '
              'Küçük estetik ayrıntıları yazma. Her bulgu için bir satır: "mm:ss-mm:ss | tür | ne gördün/duydun". '
              'Sonunda bir cümlelik genel değerlendirme yaz. Türkçe cevap ver.')


class Yogun(Exception): pass


class AnahtarSorunu(Exception): pass   # bu anahtarla olmuyor, sıradakine geç


def hata(e):
    govde = e.read().decode('utf-8', 'replace'); t = A.hata_turu(e.code, govde)
    if t == 'istek': sys.exit(f'Gemini hatası HTTP {e.code}: {govde[:300]}')
    return AnahtarSorunu(f'{A.NEDEN[t]} (HTTP {e.code})')


def istek(url, veri=None, baslik=None, yontem='POST'):
    r = urllib.request.Request(url, data=veri, headers=baslik or {}, method=yontem)
    try:
        return json.load(urllib.request.urlopen(r, timeout=300))
    except urllib.error.HTTPError as e:
        if e.code in (500, 503): raise Yogun(f'yoğun (HTTP {e.code})')
        if e.code == 404: raise Yogun('artık kullanılamıyor')   # model kapanmış: sıradakine geç
        raise hata(e)
    except OSError as e:   # zaman aşımı, kopan bağlantı: aynı modeli bekletme, sıradakine geç
        raise Yogun('5 dakikada cevap vermedi' if 'timed out' in str(e) else f'bağlantı koptu ({e})')


def yukle(k, yol, mime):
    # Büyük dosya: Files API (devam ettirilebilir yükleme), sonra dosya ACTIVE olana kadar bekle.
    boyut = yol.stat().st_size
    bas = urllib.request.Request(f'{API}/upload/v1beta/files?key={k}', method='POST', data=json.dumps({'file': {'display_name': yol.name}}).encode(),
        headers={'X-Goog-Upload-Protocol': 'resumable', 'X-Goog-Upload-Command': 'start', 'X-Goog-Upload-Header-Content-Length': str(boyut),
                 'X-Goog-Upload-Header-Content-Type': mime, 'Content-Type': 'application/json'})
    try: url = urllib.request.urlopen(bas, timeout=120).headers['X-Goog-Upload-URL']
    except urllib.error.HTTPError as e: raise hata(e)
    y = urllib.request.urlopen(urllib.request.Request(url, data=yol.read_bytes(), method='POST',
        headers={'X-Goog-Upload-Command': 'upload, finalize', 'X-Goog-Upload-Offset': '0', 'Content-Length': str(boyut)}), timeout=600)
    f = json.load(y)['file']
    while f.get('state') == 'PROCESSING':
        time.sleep(3); f = json.load(urllib.request.urlopen(f"{API}/v1beta/{f['name']}?key={k}", timeout=60))
    if f.get('state') != 'ACTIVE': sys.exit(f"Video işlenemedi: {f.get('state')}")
    return {'file_data': {'mime_type': mime, 'file_uri': f['uri']}}


def sor(k, yol, mime, soru, modeller):
    # Yüklenen dosya yalnız yükleyen anahtarın projesinde görünür; bu yüzden her anahtar videoyu kendisi gönderir.
    parca = ({'inline_data': {'mime_type': mime, 'data': base64.b64encode(yol.read_bytes()).decode()}}
             if yol.stat().st_size < 18 * 1024 * 1024 else yukle(k, yol, mime))
    govde = {'contents': [{'role': 'user', 'parts': [parca, {'text': soru}]}]}
    for model in modeller:
        for deneme in range(2):
            print(f'{yol.name} Gemini\'ye gönderiliyor ({model})...', flush=True)
            try:
                return istek(f'{API}/v1beta/models/{model}:generateContent?key={k}', json.dumps(govde).encode(), {'Content-Type': 'application/json'})
            except Yogun as e:
                tekrar = deneme == 0 and 'HTTP' in str(e)
                print(f'  {model} {e}; ' + ('10 sn sonra tekrar.' if tekrar else 'sıradaki model.'), flush=True)
                if not tekrar: break
                time.sleep(10)
    raise AnahtarSorunu('modeller şu an cevap vermiyor')


def main():
    p = argparse.ArgumentParser(); p.add_argument('video'); p.add_argument('--soru'); p.add_argument('--model', help='verilmezse sırayla: ' + ', '.join(MODELLER))
    a = p.parse_args()
    yol = Path(a.video).resolve()
    if not yol.exists(): sys.exit(f'Video yok: {yol}')
    mime = mimetypes.guess_type(yol.name)[0] or 'video/mp4'
    cevap = None
    for no, k in A.kalanlar():
        try: cevap = sor(k, yol, mime, a.soru or VARSAYILAN, [a.model] if a.model else MODELLER); break
        except AnahtarSorunu as e: print(f'Gemini anahtarı {no}: {e}.', flush=True)
    if not cevap: sys.exit('Hiçbir Gemini anahtarıyla cevap alınamadı (nedenler yukarıda). Bir süre sonra tekrar dene.')
    metin = ''.join(pp.get('text', '') for c in cevap.get('candidates', []) for pp in c.get('content', {}).get('parts', []))
    if not metin: sys.exit('Gemini boş cevap döndü: ' + json.dumps(cevap)[:300])
    print(metin.strip())
    print('\nNot: Gemini videoyu saniyede birkaç kare izler; 0,25 sn\'den kısa olayları kaçırabilir. Altyazı bulgusunu altyazı '
          'dosyasıyla (words.json / captions.json), görüntü bulgusunu o anın karesiyle doğrula.')


if __name__ == '__main__':
    main()
