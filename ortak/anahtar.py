# anahtar.py — Gemini API anahtarlarını bulur, dener ve kaydeder. Anahtar hiçbir zaman ekrana yazdırılmaz.
# Birden fazla anahtar olabilir (.env: GEMINI_API_KEY, GEMINI_API_KEY_2, ...). Biri biterse ya da hata verirse sıradaki kullanılır.
# Arama sırası: fabrika kökündeki .env dosyası -> GEMINI_API_KEY ortam değişkeni -> (Windows) kullanıcı ortamı.
import json, os, re, sys, urllib.error, urllib.request
from pathlib import Path

KOK = Path(__file__).resolve().parents[1]
ENV = KOK / '.env'
ALMA = 'https://aistudio.google.com/apikey'


SATIR = re.compile(r'\s*GEMINI_API_KEY(?:_(\d+))?\s*=(.*)')


def _env_dosyasi():
    # .env'deki anahtarlar, numara sırasıyla ve tekrarsız
    if not ENV.exists(): return []
    bulunan = []
    for satir in ENV.read_text(encoding='utf-8').splitlines():
        e = SATIR.fullmatch(satir)
        if e and (k := e[2].strip().strip('"').strip("'")): bulunan.append((int(e[1] or 1), k))
    return list(dict.fromkeys(k for _, k in sorted(bulunan, key=lambda x: x[0])))


def hepsi():
    # Fabrikaya kaydedilen anahtarlar (.env) önce gelir: kullanıcı onları bilerek girdi. Ortamdaki anahtar yalnız .env boşsa kullanılır.
    k = _env_dosyasi()
    if k: return k
    k = os.environ.get('GEMINI_API_KEY')
    if not k and os.name == 'nt':
        try:
            import winreg
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, 'Environment') as h: k = winreg.QueryValueEx(h, 'GEMINI_API_KEY')[0]
        except OSError: k = None
    return [k] if k else []


def oku():
    return next(iter(hepsi()), None)


_elenen = set()   # bu çalıştırmada biten ya da geçersiz çıkan anahtarlar


def kalanlar():
    # (numara, anahtar) listesi: hâlâ denenebilecek anahtarlar, sırayla
    gerekli()
    return [(no, k) for no, k in enumerate(hepsi(), 1) if k not in _elenen]


def ele(k):
    _elenen.add(k)


def hata_turu(kod, govde):
    # 'bitti': günlük kota doldu · 'gecersiz': anahtar reddedildi · 'bekle': dakikalık sınır ya da sunucu hatası · 'istek': isteğin kendisi hatalı
    if kod == 429: return 'bitti' if 'PerDay' in govde or 'per day' in govde.lower() else 'bekle'
    if kod in (401, 403) or 'API_KEY_INVALID' in govde or 'API key expired' in govde: return 'gecersiz'
    return 'bekle' if kod >= 500 else 'istek'


NEDEN = {'bitti': 'günlük kotası doldu', 'gecersiz': 'geçersiz ya da yetkisiz', 'bekle': 'şu an sınırda ya da sunucu yoğun'}


def gerekli():
    k = oku()
    if not k:
        sys.exit('Gemini API anahtarı yok.\n'
                 f'1) Ücretsiz anahtar al: {ALMA}\n'
                 '2) Kaydet: "py fabrika.py anahtar" (anahtarı gizli sorar) ya da Windows\'ta "Anahtar Gir.cmd" dosyasına çift tıkla.\n'
                 '   Ajanına yapıştırdıysan ajan şunu çalıştırır: py fabrika.py anahtar --yapistir (anahtarı standart girdiden okur).')
    return k


def dene(k):
    # Model listesini ister: anahtarın geçerli olduğunu gösterir, ses ya da video kotası harcamaz.
    try:
        urllib.request.urlopen(f'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1&key={k}', timeout=30)
        return True, ''
    except urllib.error.HTTPError as e:
        return False, f'HTTP {e.code} (anahtar geçersiz ya da Gemini API bu hesapta kapalı)'
    except OSError as e:
        return False, f'bağlantı kurulamadı: {e.__class__.__name__}'


def _yaz(anahtarlar):
    satirlar = [s for s in (ENV.read_text(encoding='utf-8').splitlines() if ENV.exists() else []) if not SATIR.fullmatch(s)]
    satirlar += [f'GEMINI_API_KEY{"" if i == 1 else f"_{i}"}={k}' for i, k in enumerate(anahtarlar, 1)]
    ENV.write_text('\n'.join(satirlar) + '\n', encoding='utf-8')
    try: os.chmod(ENV, 0o600)
    except OSError: pass


def kaydet(k):
    # Listeye ekler (öncekilerin yerine geçmez); anahtarın numarasını döndürür.
    l = _env_dosyasi()
    if k not in l: l.append(k); _yaz(l)
    return l.index(k) + 1


def sil(no):
    l = _env_dosyasi()
    if not 1 <= no <= len(l): return False
    del l[no - 1]; _yaz(l); return True
