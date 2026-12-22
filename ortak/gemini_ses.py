import sys
for _a in (sys.stdout, sys.stderr):
    try: _a.reconfigure(encoding="utf-8")
    except Exception: pass
# gemini_ses.py — metni Gemini TTS ile seslendirir (24 kHz mono wav).
#   Tek dosya : python gemini_ses.py <metin.txt> <cikti.wav> --ses tr-erkek [--uslup "sakin, merakli"]
#   Satır satır: python gemini_ses.py --satirlar <satirlar.json> <klasor/> --ses tr-erkek [--kim anlatici=tr-erkek,sen=tr-kadin]
# --ses: ortak/sesler.json'daki ayar adı (tr-erkek, tr-kadin, en-kadin, en-erkek) ya da doğrudan Gemini ses kimliği.
# --uslup metne eklenmez, ayrı bir alanda gider (eski uçta model yönergeyi sesli okuyordu).
# Anahtar ortak/anahtar.py ile bulunur (ortam, Windows kullanıcı ortamı ya da fabrika .env); hiçbir zaman yazdırılmaz.
import sys, os, json, base64, wave, time, argparse, urllib.request, urllib.error
from pathlib import Path

KOK = Path(__file__).resolve().parent
AYAR = json.load(open(KOK / 'sesler.json', encoding='utf-8'))
MODEL = 'gemini-3.8-flash-tts'

def anahtar():
    sys.path.insert(0, str(Path(__file__).resolve().parent)); import anahtar as A
    return A.gerekli()

def ses_kimligi(ad):
    return AYAR[ad]['ses'] if ad in AYAR and not ad.startswith('_') else ad

def istek(url, govde, k):
    req = urllib.request.Request(url, json.dumps(govde).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': k})
    return json.load(urllib.request.urlopen(req, timeout=240))

def seslendir(metin, cikti, ses, uslup=None, model=MODEL):
    k = anahtar(); vid = ses_kimligi(ses)
    parca = {'type': 'text', 'text': metin.strip()}
    if uslup: parca['annotations'] = [{'type': 'speech_metadata', 'style': uslup}]
    govde = {'model': model, 'input': [{'type': 'user_input', 'content': [parca]}],
             'response_format': {'type': 'audio'}, 'generation_config': {'speech_config': [{'voice': vid}]}}
    for deneme in range(4):
        try:
            r = istek('https://generativelanguage.googleapis.com/v1beta/interactions', govde, k); break
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='replace')
            if e.code == 429 and deneme < 3 and 'PerDay' not in msg and 'per day' not in msg.lower():
                time.sleep(20 * (deneme + 1)); continue
            if e.code == 429: sys.exit('Gemini kotası doldu (429). Bir süre sonra tekrar dene ya da ücretli plana geç.')
            sys.exit(f'HTTP {e.code}: {msg[:600]}')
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
