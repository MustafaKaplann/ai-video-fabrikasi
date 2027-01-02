import sys
for _a in (sys.stdout, sys.stderr):
    try: _a.reconfigure(encoding="utf-8")
    except Exception: pass
# gemini_ses.py — metni Gemini TTS ile seslendirir (24 kHz mono wav).
#   Tek dosya : python gemini_ses.py <metin.txt> <cikti.wav> --ses tr-erkek [--uslup "sakin, merakli"]
#   Satır satır: python gemini_ses.py --satirlar <satirlar.json> <klasor/> --ses tr-erkek [--kim anlatici=tr-erkek,sen=tr-kadin]
# --ses: ortak/sesler.json'daki ayar adı (tr-erkek, tr-kadin, en-kadin, en-erkek) ya da doğrudan Gemini ses kimliği.
# --uslup metne eklenmez, ayrı bir alanda gider (eski uçta model yönergeyi sesli okuyordu).
# Anahtarlar ortak/anahtar.py ile bulunur (fabrika .env ya da ortam); hiçbir zaman yazdırılmaz. Biri biterse sıradakine geçilir.
import sys, os, json, base64, wave, time, argparse, urllib.request, urllib.error
from pathlib import Path

KOK = Path(__file__).resolve().parent
AYAR = json.load(open(KOK / 'sesler.json', encoding='utf-8'))
if (KOK / 'yerel.json').exists(): AYAR.update(json.load(open(KOK / 'yerel.json', encoding='utf-8')).get('sesler', {}))   # bu bilgisayara özel ek sesler
MODEL = 'gemini-3.8-flash-tts'

sys.path.insert(0, str(KOK)); import anahtar as A

def ses_kimligi(ad):
    return AYAR[ad]['ses'] if ad in AYAR and not ad.startswith('_') else ad

def istek(url, govde, k):
    req = urllib.request.Request(url, json.dumps(govde).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': k})
    return json.load(urllib.request.urlopen(req, timeout=240))

def anahtarla_iste(url, govde):
    # Anahtarları sırayla dener; hepsi dakikalık sınırdaysa bekleyip baştan başlar.
    for tur in range(4):
        for no, k in A.kalanlar():
            try: return istek(url, govde, k)
            except urllib.error.HTTPError as e:
                msg = e.read().decode(errors='replace'); t = A.hata_turu(e.code, msg)
                if t == 'istek': sys.exit(f'HTTP {e.code}: {msg[:600]}')
                print(f'Gemini anahtarı {no}: {A.NEDEN[t]} (HTTP {e.code}).', flush=True)
                if t != 'bekle': A.ele(k)
        if not A.kalanlar(): sys.exit('Kullanılabilir Gemini anahtarı kalmadı (kota doldu ya da anahtar geçersiz). Kota yenilenince tekrar dene ya da ücretli plana geç.')
        if tur < 3: time.sleep(20 * (tur + 1))
    sys.exit('Gemini şu an cevap vermiyor (dakikalık sınır ya da sunucu yoğunluğu). Bir süre sonra tekrar dene.')

def seslendir(metin, cikti, ses, uslup=None, model=MODEL):
    vid = ses_kimligi(ses); sabit = AYAR.get(ses, {}).get('uslup') if not ses.startswith('_') else None
    uslup = '; '.join(x for x in (sabit, uslup) if x) or None      # karakterin sabit üslubu her videoda aynı kalır
    parca = {'type': 'text', 'text': metin.strip()}
    if uslup: parca['annotations'] = [{'type': 'speech_metadata', 'style': uslup}]
    govde = {'model': model, 'input': [{'type': 'user_input', 'content': [parca]}],
             'response_format': {'type': 'audio'}, 'generation_config': {'speech_config': [{'voice': vid}]}}
    r = anahtarla_iste('https://generativelanguage.googleapis.com/v1beta/interactions', govde)
    ses_parca = None
    if isinstance(r.get('output_audio'), dict): ses_parca = r['output_audio']
    for st in r.get('steps', []):
        if st.get('type') == 'model_output':
            for c in st.get('content', []):
                if c.get('type') == 'audio': ses_parca = c
    if not ses_parca or not ses_parca.get('data'): sys.exit('ses gelmedi: ' + json.dumps(r)[:600])
    raw = base64.b64decode(ses_parca['data'])
    Path(cikti).parent.mkdir(parents=True, exist_ok=True)
    if raw[:4] == b'RIFF': open(cikti, 'wb').write(raw)
    else:
        with wave.open(str(cikti), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(raw)
    with wave.open(str(cikti)) as w: sure = w.getnframes() / w.getframerate()
    sys.path.insert(0, str(Path(__file__).resolve().parent)); from etiket import kelimeler
    kelime = len(kelimeler(metin))
    if kelime and sure > kelime * 0.9 + 2: print(f'UYARI {cikti}: {sure:.1f} sn, {kelime} kelime için uzun; fazladan konuşma olabilir, dinle.')
    print(f'OK {Path(cikti).name}  {vid}  {sure:.2f} sn')
    return sure

def main():
    p = argparse.ArgumentParser()
    p.add_argument('girdi'); p.add_argument('cikti')
    p.add_argument('--satirlar', action='store_true', help='girdi bir satirlar.json, çıktı bir klasör')
    p.add_argument('--ses', default='tr-erkek'); p.add_argument('--uslup'); p.add_argument('--model', default=MODEL)
    p.add_argument('--kim', default='', help='konuşmacı=ses eşleşmesi, örn: anlatici=tr-erkek,sen=tr-kadin')
    a = p.parse_args()
    if not a.satirlar: return seslendir(open(a.girdi, encoding='utf-8').read(), a.cikti, a.ses, a.uslup, a.model)
    eslesme = dict(x.split('=', 1) for x in a.kim.split(',') if '=' in x)
    for L in json.load(open(a.girdi, encoding='utf-8')):
        seslendir(L['text'], Path(a.cikti) / f"{L['id']}.wav", eslesme.get(L.get('kim', 'anlatici'), a.ses), L.get('uslup') or a.uslup, a.model)   # satırın kendi üslubu önce

if __name__ == '__main__': main()
