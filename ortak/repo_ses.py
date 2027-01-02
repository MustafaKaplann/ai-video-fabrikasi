# repo_ses.py — cpp-3d, papercraft, explainer ve pixelcore repolarındaki müzik ve efektleri fabrikanın karışımına katar. Konuşma buradan hiç geçmez.
#   py ortak/repo_ses.py liste            adlar ve ne işe yaradıkları
# JS sesleri başlıksız Chrome'da (ortak/repo-ses/uret.js), explainer'ınkiler numpy ile üretilir. Çıktı: <hikâye>/audio/ek/*.npy
import sys, os, json, math, shutil, subprocess, tempfile, threading, importlib.util, http.server
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent; SR = 48000; B = 60 / 96; BAR = 4 * B     # belgesel karıştırıcısının vuruşu
BIZIM = ('sakin', 'umut', 'karanlik', 'gerilim')
UMUT = [(41, (60, 65, 69)), (36, (60, 64, 67)), (38, (62, 65, 69)), (34, (62, 65, 70))]
YURU = [(38, (62, 65, 69)), (34, (62, 65, 70)), (43, (62, 67, 70)), (33, (61, 64, 69))]
MUZIK = {
    'papercraft:piyano': 'keçeli, sıcak masal piyanosu', 'papercraft:arp': 'hafif arp', 'papercraft:can': 'yumuşak çan, varış anı',
    'pixelcore:pad': 'yumuşak synth zemin', 'pixelcore:org': 'oyun orgu', 'pixelcore:bas': 'synth bas, tempo verir', 'pixelcore:arpej': 'hızlı pırıltılı arpej', 'pixelcore:can': 'dijital çan', 'pixelcore:davul': 'davul, el çırpma, zil',
    'explainer:editorial_pulse': 'nabızlı anlatım zemini', 'explainer:minimal_pad': 'çok sade zemin', 'explainer:cyber_grid': 'teknoloji', 'explainer:docu_drone': 'koyu belgesel uğultusu', 'explainer:bento_warm': 'sıcak ürün tanıtımı', 'explainer:finance_drive': 'kararlı, ileri giden',
    'cpp:yayli': 'yaylı grubu, sinema duygusu', 'cpp:flut': 'ahşap flüt ezgisi', 'cpp:telli': 'parmakla çekilen çello', 'cpp:davul': 'büyük deri davul',
}
EFEKT = {
    'explainer': 'whoosh pop click keystroke marker riser sub_drop chime radar_ping paper_flip data_tick glitch shutter stamp',
    'pixelcore': 'jump land land_hard whoosh hit hurt pickup ignite ui_move ui_select ui_back dash step blip error death splash growl explosion',
    'papercraft': 'ac-kucuk ac-orta ac-buyuk kapan-kucuk kapan-orta kapan-buyuk adim-cim adim-yol adim-ahsap adim-su',
    'cpp': 'tahta altin celik davul',
}
ORTAM = {'ugultu': 'hum', 'makine': 'machine', 'yagmur': 'rain', 'ruzgar': 'wind', 'su': 'water', 'ates': 'fire'}


def ayir(m):
    # planın "muzik" alanı: "umut" | "cpp:yayli" | ["umut", "papercraft:piyano", {"ad": "cpp:flut", "g": 0.6}] | "yok"
    L = [x if isinstance(x, dict) else {'ad': x} for x in (m if isinstance(m, list) else [m or 'umut'])]; temel = [x['ad'] for x in L if x['ad'] in BIZIM]; ek = [(x['ad'], float(x.get('g', 1))) for x in L if x['ad'] not in BIZIM + ('yok',)]
    for ad, _ in ek:
        if ad not in MUZIK: sys.exit(f'Bilinmeyen müzik: {ad}. Liste: py ortak/repo_ses.py liste')
    if len(temel) > 1: sys.exit(f'Bir planda en çok bir fabrika müziği olur: {temel}')
    return (temel[0] if temel else 'yok'), ek


def krom():
    y = [os.environ.get('CHROME_PATH', ''), 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', os.environ.get('LOCALAPPDATA', '') + '/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
    return next((x for x in y if x and Path(x).is_file()), None) or sys.exit('Google Chrome bulunamadı; CHROME_PATH ver.')


def tarayicida(istek, al):
    import numpy as np
    son = threading.Event(); hata = []
    class S(http.server.SimpleHTTPRequestHandler):
        extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript'}
        def __init__(s, *a): super().__init__(*a, directory=str(KOK))
        def log_message(s, *a): pass
        def yaz(s, b, tur): s.send_response(200); s.send_header('Content-Type', tur); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b)
        def do_GET(s):
            if s.path == '/': return s.yaz(b'<!doctype html><script type="module" src="/ortak/repo-ses/uret.js"></script>', 'text/html')
            if s.path == '/is.json': return s.yaz(json.dumps(istek).encode(), 'application/json')
            if not s.path.startswith(('/ortak/repo-ses/', '/motorlar/')) or not s.path.endswith('.js'): return s.send_error(404)
            super().do_GET()
        def do_POST(s):
            b = s.rfile.read(int(s.headers.get('Content-Length') or 0)); s.yaz(b'', 'text/plain')
            if s.path.startswith('/al/'): al(s.path[4:], np.frombuffer(b, np.float32).reshape(-1, 2).T.copy())
            elif s.path == '/hata': hata.append(b.decode('utf-8', 'replace')); son.set()
            elif s.path == '/bitti': son.set()
    sunucu = http.server.ThreadingHTTPServer(('127.0.0.1', 0), S); threading.Thread(target=sunucu.serve_forever, daemon=True).start()
    prof = tempfile.mkdtemp(prefix='repo-ses-')
    p = subprocess.Popen([krom(), '--headless=new', '--disable-gpu', '--no-first-run', '--mute-audio', f'--user-data-dir={prof}', f'http://127.0.0.1:{sunucu.server_port}/'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try: tamam = son.wait(900)
    finally: p.terminate(); p.wait(20); sunucu.shutdown(); shutil.rmtree(prof, ignore_errors=True)
    if hata or not tamam: sys.exit('Repo sesleri üretilemedi: ' + (hata[0] if hata else '15 dakikada bitmedi'))


def explainer():
    s = importlib.util.spec_from_file_location('synth_audio', KOK / 'motorlar/explainer/kaynak/core/audio/synth_audio.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m


def hazirla(d, planlar, zaman, sure):
    # planlar: hikaye.json planları; zaman: [{t0, t1}]. Dönen: karıştırıcının okuyacağı ek (katmanlar, ortamlar)
    import numpy as np
    H = d / 'audio/ek'; shutil.rmtree(H, ignore_errors=True); olcu, guc, ortam, efekt = {}, {}, [], set()
    coz = [ayir(p.get('muzik')) for p in planlar]
    for i in range(math.ceil((sure - .2) / BAR)):
        t = i * BAR; k = next((k for k, z in enumerate(zaman) if t < z['t1']), len(zaman) - 1); temel, ek = coz[k]
        b, a = (UMUT if (planlar[k].get('hava') or temel) in ('umut', 'yok') else YURU)[i % 4]
        for ad, g in ek: olcu.setdefault(ad, []).append(dict(t=t, i=i, b=b, a=a)); guc.setdefault(ad, []).append((t, g))
    for p in planlar:
        for e in p.get('efekt') or []:
            if ':' in e['tur']:
                r, x = e['tur'].split(':', 1)
                if x not in EFEKT.get(r, '').split(): sys.exit(f"Bilinmeyen efekt: {e['tur']}. Liste: py ortak/repo_ses.py liste")
                efekt.add(e['tur'])
    for p, z in zip(planlar, zaman):
        if p.get('ortam'):
            if p['ortam'] not in ORTAM: sys.exit(f"Bilinmeyen ortam: {p['ortam']} ({', '.join(ORTAM)})")
            ortam.append(dict(no=len(ortam), id=ORTAM[p['ortam']], t=z['t0'], sure=z['t1'] - z['t0']))
    if not (olcu or efekt or ortam): return {}
    H.mkdir(parents=True); al = lambda ad, x: np.save(H / f'{ad}.npy', x.astype(np.float32))
    kendi = {a for a in list(olcu) + list(efekt) if a.startswith('explainer:')}
    if kendi:
        X = explainer(); hzs = lambda o: [440 * 2 ** ((m - 69) / 12) for m in (o['b'] + 12, *o['a'])]
        for ad in kendi:
            _, x = ad.split(':')
            if ad in olcu:
                hep = {o['i']: hzs(o) for o in olcu[ad]}; n = max(hep) + 1; bos = [1.0] * 4; y = X.synth_bgm(x, n * BAR, chords=[hep.get(i, bos) for i in range(n)], bar_dur=BAR).T; acik = np.repeat([1. if i in hep else 0. for i in range(n)], int(BAR * SR))
                al('m_' + ad.replace(':', '_'), y[:, :len(acik)] * acik[:y.shape[1]])
            else:
                for k in range(3): al(f"e_{ad.replace(':', '_')}_{k}", X.synth_sfx(x, seed=42 + k).T)
    js = dict(sure=sure, vurus=B, muzik=[dict(ad=a, olcu=o) for a, o in olcu.items() if a not in kendi], efekt=sorted(efekt - kendi), ortam=ortam)
    if js['muzik'] or js['efekt'] or js['ortam']: tarayicida(js, al)
    return dict(muzik=[dict(dosya='m_' + a.replace(':', '_'), guc=guc[a]) for a in olcu], ortam=[dict(dosya=f"o_{o['no']}", t=o['t']) for o in ortam], olcu=BAR)


if __name__ == '__main__':
    print('MÜZİK (planda "muzik"; fabrikanınkiler: ' + ', '.join(BIZIM) + ', yok)'); [print(f'  {a:28}{x}') for a, x in MUZIK.items()]
    print('EFEKT (planda "efekt" → "tur": "<repo>:<ad>")'); [print(f'  {r}: {x}') for r, x in EFEKT.items()]
    print('ORTAM (planda "ortam", plan boyunca alttan): ' + ', '.join(ORTAM))
