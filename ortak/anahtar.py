# anahtar.py — Gemini API anahtarını bulur, dener ve kaydeder. Anahtar hiçbir zaman ekrana yazdırılmaz.
# Arama sırası: fabrika kökündeki .env dosyası -> GEMINI_API_KEY ortam değişkeni -> (Windows) kullanıcı ortamı.
import json, os, sys, urllib.error, urllib.request
from pathlib import Path

KOK = Path(__file__).resolve().parents[1]
ENV = KOK / '.env'
ALMA = 'https://aistudio.google.com/apikey'


def _env_dosyasi():
    if not ENV.exists(): return None
    for satir in ENV.read_text(encoding='utf-8').splitlines():
        if satir.strip().startswith('GEMINI_API_KEY='):
            return satir.split('=', 1)[1].strip().strip('"').strip("'") or None
    return None


def oku():
    # Fabrikaya kaydedilen anahtar (.env) önce gelir: kullanıcı onu bilerek girdi.
    k = _env_dosyasi() or os.environ.get('GEMINI_API_KEY')
    if not k and os.name == 'nt':
        try:
            import winreg
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, 'Environment') as h: k = winreg.QueryValueEx(h, 'GEMINI_API_KEY')[0]
        except OSError: k = None
    return k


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


def kaydet(k):
    satirlar = [s for s in (ENV.read_text(encoding='utf-8').splitlines() if ENV.exists() else []) if not s.strip().startswith('GEMINI_API_KEY=')]
    ENV.write_text('\n'.join(satirlar + [f'GEMINI_API_KEY={k}']) + '\n', encoding='utf-8')
    try: os.chmod(ENV, 0o600)
    except OSError: pass
