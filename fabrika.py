# fabrika.py — AI Fabrika: on video motorunu tek komuttan çalıştırır.
#
#   py fabrika.py stiller                          motorları ve çöp adamın iç tarzlarını listeler
#   py fabrika.py sesler                           motora bağlı Gemini seslerini listeler
#   py fabrika.py yeni   <stil> <ad> [--tarz roblox] [--sure 60]
#   py fabrika.py ses    <stil> <ad> --ses tr-erkek [--uslup "..."] [--kim anlatici=tr-erkek,sen=tr-kadin]
#   py fabrika.py ses    <stil> <ad> --dosya kendi_sesim.wav      (Gemini yerine hazır ses; hızı değiştirilmez)
#     --dosya verilmezse ses-kutusu/kendi-sesim/ ve ses-kutusu/viral/ klasörlerine bakılır: tek ses ya da video varsa onun sesi kullanılır; boşsa Gemini.
#   py fabrika.py kutu                             ses kutusunda ne var, ona göre ne yapılmalı (konu sorulur mu)
#   py fabrika.py render <stil> <ad> [--taslak]   taslak -> taslaklar/, final -> ciktilar/
#     cpp-3d, papercraft, explainer, pixelcore: --sure 5 ile sessiz kısa deneme (ses üretmeden sahneye bakmak için)
#   py fabrika.py kur                              ilk kurulum: motor paketleri (npm) ve Python paketleri
#   py fabrika.py anahtar [--yapistir]             Gemini API anahtarı ekler (gizli sorar; --yapistir: standart girdiden)
#     Birden fazla anahtar eklenebilir; biri biterse ya da hata verirse sıradakine geçilir. --liste: durumları, --sil N: N. anahtarı siler
#   py fabrika.py kontrol                          araçları, paketleri ve Gemini anahtarını denetler
#   py fabrika.py olc    <video.mp4>               ses yüksekliğini yerelde ölçer (ffmpeg, CPU)
#   py fabrika.py izle   <video.mp4> [--soru "..."]  taslağı Gemini API'ye izletir (video Google'a gider)
#   py fabrika.py kare   <video.mp4> <saniye> [--cevre 0.15]   o anın karesi (ve isterse öncesi/sonrası), yerelde
#   py fabrika.py guncelle [--kontrol]            GitHub'daki fabrikanın yeni sürümünü alır (hikâyelere, çıktılara, .env'e dokunmaz)
#
# Motorlar motorlar/<stil>/ altında, kendi hâlleriyle durur; her motorun SKILL.md'si o motorun kuralıdır.
# Taslaklar taslaklar/<stil>-<ad>.mp4, final videolar ciktilar/<stil>-<ad>.mp4 olarak taşınır;
# motor klasöründe kopyası kalmaz (aynı videodan iki tane olmaz).
import os, sys, json, shutil, argparse, subprocess
from pathlib import Path

for _akis in (sys.stdout, sys.stderr):
    try: _akis.reconfigure(encoding='utf-8')
    except Exception: pass

KOK = Path(__file__).resolve().parent
ORTAK = KOK / 'ortak'
SESLER = json.load(open(ORTAK / 'sesler.json', encoding='utf-8'))
YEREL = json.load(open(ORTAK / 'yerel.json', encoding='utf-8')) if (ORTAK / 'yerel.json').exists() else {}   # bu bilgisayara özel ek diller ve sesler
SESLER.update(YEREL.get('sesler', {}))

sys.path.insert(0, str(ORTAK)); import ek_motor as EK
STILLER = {
    'yumurta':    {'tur': 'kelime', 'ad': 'Yumurta kafalı karakterler, 3B dünya (dikey Shorts)'},
    'para':       {'tur': 'satir',  'ad': 'Para hikâyesi, kâğıt kukla kartlar (yatay)'},
    'kurzgesagt': {'tur': 'satir',  'ad': 'Düz vektör, parıltılı bilim anlatımı (yatay)'},
    'siluet':     {'tur': 'satir',  'ad': 'Silüet çöp adamlar, katmanlı 3B dünya, "What If" (yatay)'},
    'cop-adam':   {'tur': 'cop',    'ad': 'Çöp adam Shorts; iç tarzlar: cop-adam, roblox, minecraft, tarih, gizemli-kasaba'},
    'belgesel':   {'tur': 'plan',   'ad': 'Karanlık belgesel; dikey Shorts (en çok 30 sn) ya da yatay YouTube (10-15 dk)'},
    **{s: {'tur': 'ek', 'ad': f'{ad} (dikey ya da yatay)'} for s, ad in EK.MOTORLAR.items()},
}
COP_TARZLAR = ['cop-adam', 'roblox', 'minecraft', 'tarih', 'gizemli-kasaba']
SES_KUTUSU = KOK / 'ses-kutusu'
KUTULAR = {   # dosyanın durduğu klasör işin türünü belirler
    'kendi-sesim': 'Kullanıcının kendi sesi: KONUYU SOR, sonra videoyu bu sesle yap (rehber/ses.md).',
    'viral': 'Viral kayıt: KONU SORMA; kaydı incele, klipte ne oluyorsa onu canlandır, senaryoyu değiştirme; küfür seste kalır, altyazıda yıldızlanır (rehber/kayittan-video.md).',
}
SES_UZANTI = {'.wav', '.mp3', '.m4a', '.aac', '.ogg', '.flac', '.opus'}
VIDEO_UZANTI = {'.mp4', '.mov', '.mkv', '.webm', '.avi', '.m4v', '.wmv', '.flv', '.mpg', '.mpeg', '.3gp', '.ts', '.mts'}   # yalnız sesi ayrılıp kullanılır
sys.path.insert(0, str(ORTAK)); import anahtar as ANAHTAR
from etiket import temizle as etiketsiz, kelimeler as etiketsiz_kelimeler


def calistir(komut, cwd):
    print('>', ' '.join(str(c) for c in komut), f'   [{Path(cwd).name}]', flush=True)
    r = subprocess.run([str(c) for c in komut], cwd=str(cwd), shell=(sys.platform == 'win32' and komut[0] in ('npx', 'npm')))
    if r.returncode: sys.exit(f'Komut başarısız oldu (çıkış {r.returncode}).')


def motor(stil):
    if stil not in STILLER: sys.exit(f'Bilinmeyen stil: {stil}. Seçenekler: {", ".join(STILLER)}')
    return KOK / 'motorlar' / stil


def hikaye(stil, ad):
    m = motor(stil)
    d = m / 'projects' / ad if stil == 'cop-adam' else m / 'stories' / ad
    return m, d


def ses_dili(ses):
    return SESLER.get(ses, {}).get('dil', 'tr')


def py():
    return sys.executable


def k_stiller(a):
    for s, v in STILLER.items(): print(f'{s:<11} {v["ad"]}')


def k_sesler(a):
    for s, v in SESLER.items():
        if not s.startswith('_'): print(f'{s:<9} {v["ses"]:<22} {v["tarif"]}')


YATAY_MOTORLAR = ('para', 'kurzgesagt', 'siluet', 'belgesel', *EK.MOTORLAR)   # hem yatay hem dikey çıkar; hangisi olacağını kullanıcıya SOR


def kadraj_oku(stil, d):
    if stil not in YATAY_MOTORLAR: return 'dikey'
    f = d / 'kadraj.txt'
    return f.read_text(encoding='utf-8').strip() if f.exists() else 'yatay'


def k_yeni(a):
    m, d = hikaye(a.stil, a.ad)
    if d.exists(): sys.exit(f'Zaten var: {d}')
    if a.stil in YATAY_MOTORLAR and a.kadraj not in ('dikey', 'yatay'):
        sys.exit(f'{a.stil} hem yatay (1920x1080) hem dikey (1080x1920) çıkar.\n'
                 'Kullanıcıya sor: "Dikey mi yapalım, yatay mı?" Sonra: --kadraj dikey  ya da  --kadraj yatay')
    if a.stil == 'cop-adam':
        tarz = a.tarz or 'cop-adam'
        if tarz not in COP_TARZLAR: sys.exit(f'Bilinmeyen tarz: {tarz}. Seçenekler: {", ".join(COP_TARZLAR)}')
        return calistir(['node', '.agents/skills/cop-adam-short/scripts/new-short.mjs', a.ad, a.sure, '--style', tarz], m)
    if a.stil == 'belgesel': return yeni_belgesel(a, m, d)
    if a.stil in EK.MOTORLAR: return EK.yeni(a.stil, d, a.kadraj, a.ornek)
    sablon = {'para': '_sablon', 'kurzgesagt': '_deneme'}.get(a.stil)
    if sablon: shutil.copytree(m / 'stories' / sablon, d)
    (d / 'voice').mkdir(parents=True, exist_ok=True)
    if STILLER[a.stil]['tur'] == 'satir' and not (d / 'voice' / 'satirlar.json').exists():
        (d / 'voice' / 'satirlar.json').write_text('[]\n', encoding='utf-8')
    if a.stil in YATAY_MOTORLAR:
        (d / 'kadraj.txt').write_text(a.kadraj + '\n', encoding='utf-8')
        print(f'Kadraj: {a.kadraj}' + (' (1080x1920; story.js yerleşimi ctx.DIKEY / W,H ile dikeye göre yazılmalı)' if a.kadraj == 'dikey' else ' (1920x1080)'))
    print(f'Oluşturuldu: {d}\nSıradaki: {m / "SKILL.md"} kurallarına göre metni ve story.js dosyasını yaz.')


def yeni_belgesel(a, m, d):
    diller = ['tr', *YEREL.get('diller', {})]
    if a.dil is None and len(diller) > 1: sys.exit(f'Dil seçilmedi. Kullanıcıya sor, sonra --dil {"|".join(diller)}')
    dil = a.dil or 'tr'
    if dil not in diller: sys.exit(f'Bu dil yok: {dil}. Seçenekler: {", ".join(diller)}')
    kaynak = m / 'stories' / a.kaynak / 'hikaye.json' if a.kaynak else m / 'sablon' / f'{a.kadraj}.json'
    if not kaynak.exists(): sys.exit(f'Kaynak hikâye yok: {kaynak}')
    h = json.load(open(kaynak, encoding='utf-8')); h.pop('yerel', None); h['dil'] = dil
    if dil != 'tr': h['yerel'] = YEREL['diller'][dil]
    (d / 'voice').mkdir(parents=True); (d / 'kadraj.txt').write_text(a.kadraj + '\n', encoding='utf-8')
    (d / 'hikaye.json').write_text(json.dumps(h, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'Kadraj: {a.kadraj}, dil: {dil}. ' + ('Süre kuralı: en çok 30 saniye (~50 kelime).' if a.kadraj == 'dikey' else 'Süre hedefi: 10-15 dakika (~1100-1700 kelime, 100-170 plan).'))
    print(f'Oluşturuldu: {d / "hikaye.json"}\nSıradaki: {m / "SKILL.md"} kurallarına göre planları yaz' + ('; kopyalanan metni seçilen dile çevir.' if a.kaynak else '.'))


def ses_var_mi(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', str(f)],
                       capture_output=True, text=True)
    return r.returncode == 0 and bool(r.stdout.strip())


def videodan_ses(src, d):
    # Videonun ses kanalını olduğu gibi (hız ve düzey değişmeden) wav'a ayırır; görüntü kullanılmaz.
    if not ses_var_mi(src): sys.exit(f'Bu videoda ses yok (ya da dosya bozuk): {src}')
    wav = d / 'voice' / 'kaynak' / f'{src.stem}_ses.wav'; wav.parent.mkdir(parents=True, exist_ok=True)
    calistir(['ffmpeg', '-v', 'error', '-y', '-i', src, '-map', '0:a:0', '-vn', wav], KOK)
    print(f'Videonun sesi ayrıldı: {wav}')
    return wav


def kutudakiler():
    # (kutu adı, dosya) listesi. Klasöre konmayıp ses-kutusu/ köküne bırakılan dosya 'kendi-sesim' sayılır.
    def tara(yer): return sorted(f for f in yer.glob('*') if f.is_file() and f.suffix.lower() in SES_UZANTI | VIDEO_UZANTI)
    return [('kendi-sesim', f) for f in tara(SES_KUTUSU)] + [(ad, f) for ad in KUTULAR for f in tara(SES_KUTUSU / ad)]


def k_kutu(a):
    l = kutudakiler()
    for ad, f in l: print(f'{f.relative_to(KOK).as_posix()}\n  -> {KUTULAR[ad]}' + ('' if ses_var_mi(f) else '\n  UYARI: dosyada ses yok ya da dosya bozuk.'))
    if not l: print('Ses kutusu boş: konuyu kullanıcıdan al, ses Gemini ile üretilir.')
    if len(l) > 1: print('Birden fazla dosya var: hangisinin kullanılacağını kullanıcıya sor, sonra ses komutuna --dosya "<yol>" ver.')


def k_ses(a):
    m, d = hikaye(a.stil, a.ad)
    if not d.exists(): sys.exit(f'Hikâye yok: {d}  (önce: py fabrika.py yeni {a.stil} {a.ad})')
    a.ses = a.ses or (json.load(open(d / 'hikaye.json', encoding='utf-8')).get('yerel', {}).get('ses') if a.stil == 'belgesel' or a.stil in EK.MOTORLAR else None) or 'tr-erkek'
    gs = [py(), ORTAK / 'gemini_ses.py']
    ek = ['--ses', a.ses] + (['--uslup', a.uslup] if a.uslup else [])
    tur = STILLER[a.stil]['tur']
    if not a.dosya and not a.gemini:
        kutu = kutudakiler()
        if len(kutu) > 1:
            sys.exit('ses-kutusu\'nda birden fazla ses/video dosyası var: ' + ', '.join(f.relative_to(KOK).as_posix() for _, f in kutu) +
                     '\nKullanıcıya hangisini kullanacağını sor, sonra: --dosya "<yol>"')
        if kutu: a.dosya = str(kutu[0][1])
        else: print('ses-kutusu boş: ses Gemini ile üretilecek.')
    if a.dosya and SES_KUTUSU in (src := Path(a.dosya).resolve()).parents and src.exists():
        # Kutudan alınan dosya hikâyeye taşınır ki sonraki videoya karışmasın
        if not ses_var_mi(src): sys.exit(f'ses-kutusu\'ndaki dosyada ses yok (ya da dosya bozuk): {src.name}\nKullanıcıya söyle; dosya kutuda bırakıldı. Gemini istenirse: --gemini')
        hedef = d / 'voice' / 'kaynak'; hedef.mkdir(parents=True, exist_ok=True)
        yeni = hedef / src.name; shutil.move(str(src), yeni)
        print(f'ses-kutusu\'ndaki dosya kullanılıyor: {src.name} (taşındı: {yeni})')
        a.dosya = str(yeni)
    if a.dosya: return hazir_ses(a, m, d, tur)
    if tur == 'plan': return calistir([py(), ORTAK / 'plan_ses.py', d, '--kadraj', kadraj_oku(a.stil, d)] + ek, KOK)
    if tur == 'ek': calistir([py(), ORTAK / 'plan_ses.py', d, '--serbest', '--kadraj', kadraj_oku(a.stil, d)] + ek, KOK); return EK.ses_sonrasi(d)
    if tur == 'satir':
        calistir(gs + [d / 'voice' / 'satirlar.json', d / 'voice' / 'satir', '--satirlar'] + ek + (['--kim', a.kim] if a.kim else []), KOK)
        print('Satır sesleri hazır. Planların süresini gerçek seslere göre ayarla, sonra render.')
    elif tur == 'kelime':
        v = d / 'voice'; dil = {'tr': 'turkish', 'en': 'english'}[ses_dili(a.ses)]
        calistir(gs + [v / 'script.txt', v / 'ham.wav'] + ek, KOK)
        calistir([py(), ORTAK / 'kelime_saat.py', v / 'ham.wav', v / 'script.txt', v / 'ham_kelimeler.json', dil], KOK)
        calistir([py(), ORTAK / 'bosluk_kes.py', v / 'ham.wav', v / 'ham_kelimeler.json', v / 'voice.wav'], KOK)
        calistir([py(), ORTAK / 'zarf.py', v / 'voice.wav', v / 'env.json'], KOK)
        calistir([py(), ORTAK / 'kelime_saat.py', v / 'voice.wav', v / 'script.txt', v / 'words.json', dil], KOK)
        print('voice.wav, words.json ve env.json hazır. İlk kelimenin süresine bak (uzunsa model fazladan konuşmuştur).')
    else:
        s = d / 'voice'; s.mkdir(exist_ok=True)
        if (d / 'replikler.json').exists(): calistir([py(), ORTAK / 'replik_ses.py', d], KOK)   # çok sesli: her karakter kendi sesiyle
        else: calistir(gs + [d / 'script.txt', s / 'voice.wav'] + ek, KOK)
        calistir(['node', '.agents/skills/cop-adam-short/scripts/ses-hizala.mjs', '--project', f'projects/{a.ad}',
                  '--custom-audio', s / 'voice.wav', '--script', temiz_metin(d)], m)
        print('assets/voice.mp3 ve altyazılar hazır.')


def temiz_metin(d):
    # çöp adamın altyazısı bu metinden çıkar: ses etiketleri (<sigh> ...) ayıklanır
    f = d / 'voice' / 'script_altyazi.txt'; f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(etiketsiz((d / 'script.txt').read_text(encoding='utf-8')) + '\n', encoding='utf-8'); return f


def hazir_ses(a, m, d, tur):
    src = Path(a.dosya).resolve()
    if not src.exists(): sys.exit(f'Ses dosyası yok: {src}')
    if src.suffix.lower() in VIDEO_UZANTI: src = videodan_ses(src, d)
    if tur == 'plan': return calistir([py(), ORTAK / 'plan_ses.py', d, '--kadraj', kadraj_oku(a.stil, d), '--dosya', src], KOK)
    if tur == 'ek': calistir([py(), ORTAK / 'plan_ses.py', d, '--serbest', '--kadraj', kadraj_oku(a.stil, d), '--dosya', src], KOK); return EK.ses_sonrasi(d)
    dil = {'tr': 'turkish', 'en': 'english'}[a.dil]
    if tur == 'kelime':
        v = d / 'voice'; v.mkdir(exist_ok=True)
        calistir(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '24000', v / 'voice.wav'], KOK)
        calistir([py(), ORTAK / 'zarf.py', v / 'voice.wav', v / 'env.json'], KOK)
        calistir([py(), ORTAK / 'kelime_saat.py', v / 'voice.wav', v / 'script.txt', v / 'words.json', dil], KOK)
        print('Hazır ses kullanıldı (boşluk kesme ve hızlandırma yapılmadı).')
    elif tur == 'cop':
        calistir(['node', '.agents/skills/cop-adam-short/scripts/ses-hizala.mjs', '--project', f'projects/{a.ad}', '--custom-audio', src, '--script', temiz_metin(d)], m)
    else:
        satir_bol(src, d, dil)


def satir_bol(src, d, dil):
    # Tek ses dosyasını satirlar.json satırlarına böler: kelime saatleri (Whisper) + satırların kelime sayıları.
    v = d / 'voice'; satirlar = json.load(open(v / 'satirlar.json', encoding='utf-8'))
    if not satirlar: sys.exit('voice/satirlar.json boş: önce satırları yaz.')
    tum = v / 'kaynak' / '_tum_metin.txt'; tum.parent.mkdir(parents=True, exist_ok=True)
    tum.write_text('\n'.join(etiketsiz(L['text']) for L in satirlar), encoding='utf-8')
    wav = v / 'kaynak' / '_tum.wav'
    calistir(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '48000', wav], KOK)
    kj = v / 'kaynak' / '_kelimeler.json'
    calistir([py(), ORTAK / 'kelime_saat.py', wav, tum, kj, dil], KOK)
    w = json.load(open(kj, encoding='utf-8'))['words']
    n = [len(etiketsiz_kelimeler(L['text'])) for L in satirlar]
    if sum(n) != len(w): sys.exit(f'Kelime sayısı tutmadı (metin {sum(n)}, ses {len(w)}); satırları sesle karşılaştır.')
    (v / 'satir').mkdir(exist_ok=True); i = 0; onceki = 0.0
    for k, L in enumerate(satirlar):
        bas = max(onceki, w[i]['start'] - .06); son = w[i + n[k] - 1]['end'] + .10
        if k + 1 < len(satirlar): son = min(son, w[i + n[k]]['start'] - .02)
        kirp = 'areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse'  # yalnız sondaki sessizlik
        calistir(['ffmpeg', '-v', 'error', '-y', '-ss', f'{bas:.3f}', '-to', f'{son:.3f}', '-i', wav, '-af', kirp, v / 'satir' / f"{L['id']}.wav"], KOK)
        onceki = son; i += n[k]
    print(f'{len(satirlar)} satır kesildi: voice/satir/. Hız değiştirilmedi; satır araları motorun zamanlamasına göre yeniden kurulur.')


def paket_yeri(st):
    # motorun npm paketlerinin klasörü; pixelcore ve cpp-3d paket istemez, papercraft explainer'ın tarayıcı paketini kullanır
    if st in EK.MOTORLAR: return EK.kaynak(st) if st == 'explainer' else None
    return motor(st) if st == 'cop-adam' else motor(st) / 'engine'


def k_kontrol(a):
    sorun = 0
    def yaz(ok, ad, not_=''):
        nonlocal sorun; sorun += (not ok); print(f'{"tamam" if ok else "EKSİK":<6} {ad:<28} {not_}')
    for arac, arg in [('node', '--version'), ('ffmpeg', '-version'), ('ffprobe', '-version')]:
        try: r = subprocess.run([arac, arg], capture_output=True, text=True); yaz(r.returncode == 0, arac, r.stdout.splitlines()[0][:60])
        except FileNotFoundError: yaz(False, arac, 'kurulu değil')
    for st in STILLER:
        if not (e := paket_yeri(st)): continue
        yaz((e / 'node_modules').exists(), f'{st} paketleri', '' if (e / 'node_modules').exists() else f'cd "{e}" && npm ci --ignore-scripts')
    try: import numpy; yaz(True, 'python numpy', numpy.__version__)
    except ImportError: yaz(False, 'python numpy', 'pip install numpy')
    try: import scipy; yaz(True, 'python scipy', scipy.__version__)
    except ImportError: yaz(False, 'python scipy', 'pip install scipy')
    try: import torch, transformers, librosa; yaz(True, 'whisper (torch/transformers)', 'yumurta, belgesel ve ses-kutusu satır bölme')
    except ImportError: yaz(False, 'whisper (torch/transformers)', 'py fabrika.py kur')
    krom = [os.environ.get('CHROME_PATH', ''), 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
    yaz(any(c and Path(c).exists() for c in krom), 'Google Chrome', 'çöp adam ve cpp-3d dışındaki motorların render\'ı için' if any(c and Path(c).exists() for c in krom) else 'kur ya da yolunu CHROME_PATH ile ver')
    yaz(shutil.which('uvx') is not None, 'uv (uvx)', 'yalnız cop-adam altyazı hizalaması için' if shutil.which('uvx') else 'yalnız cop-adam için: https://docs.astral.sh/uv/')
    print(f'{"tamam" if EK.derleyici() else "yok":<6} {"C++ derleyicisi":<28} ' + (EK.derleyici() or 'isteğe bağlı, yalnız cpp-3d için: ' + EK.DERLEYICI_YOK.split('kur: ')[1]))
    yaz(bool(ANAHTAR.oku()), 'Gemini API anahtarı', f'{len(ANAHTAR.hepsi())} adet (değer yazdırılmaz)' if ANAHTAR.oku() else f'yok: {ANAHTAR.ALMA} adresinden al, sonra: py fabrika.py anahtar')
    print('Hazır.' if not sorun else f'{sorun} eksik var.')


def k_olc(a):
    f = Path(a.video).resolve()
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(f), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    ozet = r[r.rfind('Summary:'):] if 'Summary:' in r else r[-800:]
    ozet = ozet.split('[out#')[0]
    print(ozet.strip())
    print('Hedef (Reels/Shorts/TikTok): I yaklaşık -14 LUFS, True peak -1 dBFS altı.')


def k_izle(a):
    calistir([py(), ORTAK / 'gemini_izle.py', Path(a.video).resolve()] + (['--soru', a.soru] if a.soru else []), KOK)


def k_kare(a):
    v = Path(a.video).resolve(); hedef = KOK / 'taslaklar' / '_kareler'; hedef.mkdir(parents=True, exist_ok=True)
    anlar = [a.an - a.cevre, a.an, a.an + a.cevre] if a.cevre else [a.an]
    for t in anlar:
        f = hedef / f'{v.stem}_{max(t, 0):.2f}.png'
        calistir(['ffmpeg', '-v', 'error', '-y', '-ss', f'{max(t, 0):.3f}', '-i', v, '-frames:v', '1', f], KOK); print(f)


def anahtar_ekle(k):
    ok, neden = ANAHTAR.dene(k)
    if not ok: print(f'Anahtar denenemedi: {neden}. Kaydedilmedi.'); return False
    once = len(ANAHTAR._env_dosyasi()); no = ANAHTAR.kaydet(k); toplam = len(ANAHTAR._env_dosyasi())
    print(f'Bu anahtar zaten kayıtlı ({no}. anahtar).' if toplam == once else
          f'Anahtar çalışıyor ve {no}. sıraya kaydedildi: {ANAHTAR.ENV} (yalnız bu bilgisayarda; .gitignore dışarıda tutar).')
    return True


def k_anahtar(a):
    import getpass
    if a.liste:
        l = ANAHTAR.hepsi()
        for no, k in enumerate(l, 1):
            ok, neden = ANAHTAR.dene(k); print(f'{no}. anahtar: ' + ('geçerli' if ok else neden))
        return print('Kayıtlı anahtar yok.' if not l else 'Sıra bu; biri biterse ya da hata verirse sıradaki kullanılır. (Kalan kota buradan görülmez.)')
    if a.sil is not None:
        if not ANAHTAR.sil(a.sil): sys.exit(f'.env dosyasında {a.sil}. anahtar yok.')
        return print(f'{a.sil}. anahtar silindi; kalanlar yeniden numaralandı.')
    if a.yapistir or not sys.stdin.isatty():
        k = sys.stdin.readline().strip()
        if not k: sys.exit('Anahtar girilmedi.')
        if not anahtar_ekle(k): sys.exit(1)
        return
    print(f'Gemini API anahtarı yoksa ücretsiz al: {ANAHTAR.ALMA}')
    print(f'Kayıtlı anahtar: {len(ANAHTAR._env_dosyasi())}. Yeni anahtar listeye eklenir, eskisini silmez.')
    while k := getpass.getpass('Anahtarı yapıştır (ekranda görünmez) ve Enter; bitirmek için boş Enter: ').strip(): anahtar_ekle(k)


def k_kur(a):
    for st in STILLER:
        if not (e := paket_yeri(st)): continue
        if (e / 'node_modules').exists(): print(f'{st}: paketler zaten kurulu'); continue
        calistir(['npm', 'ci', '--ignore-scripts'], e)
    calistir(['npx', 'hyperframes', 'browser', 'ensure'], motor('cop-adam'))   # çöp adamın render tarayıcısı
    calistir([py(), '-m', 'pip', 'install', '-r', KOK / 'requirements.txt'], KOK)
    print('Kurulum bitti. Sıradaki: py fabrika.py anahtar  (Gemini API anahtarı), sonra py fabrika.py kontrol')


def k_render(a):
    m, d = hikaye(a.stil, a.ad)
    if not d.exists(): sys.exit(f'Hikâye yok: {d}')
    # taslaklar ayrı klasörde (taslaklar/), finaller ayrı (ciktilar/)
    hedef = KOK / ('taslaklar' if a.taslak else 'ciktilar') / a.hesap; hedef.mkdir(parents=True, exist_ok=True)
    son = hedef / f'{a.stil}-{a.ad}.mp4'
    if a.stil in EK.MOTORLAR: kaynak = EK.ciz(a.stil, a.ad, d, a.taslak, kadraj_oku(a.stil, d), a.sure)
    elif a.stil == 'belgesel':
        e = m / 'engine'; kd = kadraj_oku(a.stil, d); z = d / 'voice' / 'zaman.json'
        if not z.exists(): sys.exit(f'Ses yok: önce py fabrika.py ses belgesel {a.ad}')
        sure = json.load(open(z, encoding='utf-8'))['DUR']
        if kd == 'dikey' and sure > 30: sys.exit(f'Dikey video 30 saniyeyi geçemez (bu {sure:.1f} sn). Metni kısalt, sesi yeniden üret.')
        kaynak = d / 'out' / f'{a.ad}.mp4'; kaynak.parent.mkdir(exist_ok=True)
        calistir(['node', 'render.mjs', a.ad, '--cues', f'--kadraj={kd}'], e)
        calistir([py(), 'audio/mix.py', d], e)
        calistir([py(), 'cek.py', d, kaynak, '--kadraj', kd] + (['--olcek', '.5', '--ornek', '1'] if a.taslak else ['--ornek', '3' if kd == 'dikey' else '2']), e)
    elif a.stil == 'cop-adam':
        calistir(['npx', 'hyperframes', 'render', '--quality', 'draft' if a.taslak else 'looks', '-o', 'out-raw.mp4'], d)
        calistir(['node', '.agents/skills/cop-adam-short/scripts/master.mjs', f'projects/{a.ad}/out-raw.mp4', f'projects/{a.ad}/final.mp4'], m)
        kaynak = d / 'final.mp4'
        (d / 'out-raw.mp4').unlink(missing_ok=True)   # ara video: final.mp4'nin işlenmemiş hâli, saklanmaz
    else:
        e = m / 'engine'; ad = a.ad + ('_taslak' if a.taslak else '')
        k = f'--kadraj={kadraj_oku(a.stil, d)}'; print(k)
        calistir(['node', 'render.mjs', a.ad, '--cues', k], e)
        calistir([py(), 'audio/mix.py', f'../stories/{a.ad}'], e)
        calistir(['node', 'render.mjs', a.ad, f'--name={ad}', k] + (['--scale=0.5'] if a.taslak else []), e)
        kaynak = d / 'out' / f'{ad}.mp4'
    if not kaynak.exists(): sys.exit(f'Render çıktısı bulunamadı: {kaynak}')
    shutil.move(str(kaynak), son)   # tek kopya: video motor klasöründe kalmaz, yalnız taslaklar/ ya da ciktilar/ altında
    print(f'Bitti: {son}')


# ---- güncelleme: GitHub'daki fabrika deposundan -------------------------------------------------------------
DEPO = 'https://github.com/MustafaKaplann/ai-video-fabrikasi.git'
DAL = 'main'


def git(*x, zaman=None):
    return subprocess.run(['git', *x], cwd=KOK, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=zaman)


def geride(zaman=15):
    # GitHub'daki fabrikada olup bu kopyada olmayan değişikliklerin sayısı (ağ yoksa None)
    try:
        if git('fetch', '-q', 'origin', DAL, zaman=zaman).returncode: return None
        r = git('rev-list', '--count', f'HEAD..origin/{DAL}')
        return int(r.stdout.strip()) if r.returncode == 0 else None
    except Exception: return None


def guncelleme_haberi():
    # Komutlardan önce, günde en çok bir kez: GitHub'da yeni sürüm varsa söyler (iş durmaz).
    isaret = KOK / '.git' / 'fabrika_son_kontrol'
    if not (KOK / '.git').exists() or not shutil.which('git'): return
    import time
    try:
        if isaret.exists() and time.time() - isaret.stat().st_mtime < 86400: return
        isaret.write_text(str(time.time()), encoding='utf-8')
    except OSError: return
    n = geride()
    if n: print(f'[fabrika] GitHub\'da {n} yeni değişiklik var. Almak için: py fabrika.py guncelle  (ajana "fabrikayı güncelle" demek yeter)\n')


def k_guncelle(a):
    if not shutil.which('git'): sys.exit('git kurulu değil: https://git-scm.com/downloads adresinden kur, sonra tekrar dene.')
    if not (KOK / '.git').exists():
        # ZIP olarak indirilmiş kopya: dosyalara dokunmadan git deposuna çevrilir
        print('Bu kopya ZIP ile indirilmiş; güncellenebilmesi için GitHub deposuna bağlanıyor...')
        git('init', '-q'); git('remote', 'add', 'origin', DEPO)
        if git('fetch', '-q', 'origin', DAL, zaman=300).returncode: sys.exit('GitHub\'a ulaşılamadı; internet bağlantısını kontrol et.')
        git('reset', '-q', '--mixed', f'origin/{DAL}'); git('branch', '-M', DAL); git('branch', f'--set-upstream-to=origin/{DAL}')
        if git('status', '--porcelain', '--untracked-files=no').stdout.strip():
            git('stash', 'push', '-q', '-m', 'guncelle-oncesi-zip-farklari')
            print('ZIP kopyasındaki eski dosyalar yeni sürümle değiştirildi (eski hâlleri: git stash list).')
        print('Fabrika en son sürümde. Paketler değişmiş olabilir: py fabrika.py kur'); return
    n = geride(900)     # büyük güncelleme yavaş internette dakikalar sürebilir
    if n is None: sys.exit('GitHub\'a ulaşılamadı; internet bağlantısını kontrol et.')
    if n == 0: print('Fabrika güncel: GitHub\'da yeni değişiklik yok.'); return
    print(f'GitHub\'da {n} yeni değişiklik:'); print(git('log', '--oneline', f'HEAD..origin/{DAL}').stdout)
    if a.kontrol: print('Almak için: py fabrika.py guncelle'); return
    eski = git('rev-parse', 'HEAD').stdout.strip()
    # Kullanıcının hikâyeleri, çıktıları, ses kutusu ve .env depoda yok: güncelleme onlara dokunmaz.
    r = git('pull', '--rebase', '--autostash', 'origin', DAL)
    if r.returncode:
        git('rebase', '--abort')
        sys.exit('Güncelleme yarıda kaldı: bu bilgisayarda değiştirilmiş fabrika dosyaları GitHub\'daki değişikliklerle çakışıyor.\n'
                 + r.stdout + r.stderr + '\nHiçbir şey değişmedi. Çakışan dosyaları ajana göster.')
    degisen = git('diff', '--name-only', eski, 'HEAD').stdout.split()
    print(f'Güncellendi: {len(degisen)} dosya değişti.')
    if any(Path(f).name in ('requirements.txt', 'package.json', 'package-lock.json') for f in degisen):
        print('Paket listesi değişti; şunu çalıştır: py fabrika.py kur')


def main():
    p = argparse.ArgumentParser(description='AI Fabrika')
    alt = p.add_subparsers(dest='komut', required=True)
    alt.add_parser('stiller').set_defaults(f=k_stiller)
    alt.add_parser('sesler').set_defaults(f=k_sesler)
    y = alt.add_parser('yeni'); y.add_argument('stil'); y.add_argument('ad'); y.add_argument('--tarz'); y.add_argument('--sure', default='60'); y.add_argument('--kadraj', choices=['dikey', 'yatay'], help='yumurta ve cop-adam dışında: kullanıcıya sorulur'); y.add_argument('--ornek', help='explainer stil adı ya da cpp-3d stil numarası: sahne bundan başlar'); y.add_argument('--dil', help='yalnız belgesel'); y.add_argument('--kaynak', help='yalnız belgesel: planları bu hikâyeden kopyala'); y.set_defaults(f=k_yeni)
    s = alt.add_parser('ses'); s.add_argument('stil'); s.add_argument('ad'); s.add_argument('--ses', help='varsayılan: tr-erkek')
    s.add_argument('--uslup'); s.add_argument('--kim'); s.add_argument('--dosya'); s.add_argument('--gemini', action='store_true', help='ses-kutusu\'nu yok say'); s.add_argument('--dil', default='tr', choices=['tr', 'en'])
    s.set_defaults(f=k_ses)
    alt.add_parser('kutu', help='ses kutusunda ne var, ne yapılmalı').set_defaults(f=k_kutu)
    alt.add_parser('kontrol').set_defaults(f=k_kontrol)
    alt.add_parser('kur').set_defaults(f=k_kur)
    an = alt.add_parser('anahtar'); an.add_argument('--yapistir', action='store_true', help='anahtarı standart girdiden oku (ajan için)'); an.add_argument('--liste', action='store_true', help='kayıtlı anahtarların sırası ve durumu (değer gösterilmez)'); an.add_argument('--sil', type=int, metavar='N', help='N. anahtarı sil'); an.set_defaults(f=k_anahtar)
    o = alt.add_parser('olc'); o.add_argument('video'); o.set_defaults(f=k_olc)
    i = alt.add_parser('izle'); i.add_argument('video'); i.add_argument('--soru'); i.set_defaults(f=k_izle)
    kr = alt.add_parser('kare'); kr.add_argument('video'); kr.add_argument('an', type=float); kr.add_argument('--cevre', type=float, default=0); kr.set_defaults(f=k_kare)
    r = alt.add_parser('render'); r.add_argument('stil'); r.add_argument('ad'); r.add_argument('--taslak', action='store_true')
    r.add_argument('--hesap', default=''); r.add_argument('--sure', type=float, help='yalnız cpp-3d, papercraft, explainer, pixelcore: sessiz kısa deneme (sn)'); r.set_defaults(f=k_render)
    g = alt.add_parser('guncelle', help='GitHub\'daki yeni sürümü alır'); g.add_argument('--kontrol', action='store_true', help='yalnız bak, alma'); g.set_defaults(f=k_guncelle)
    a = p.parse_args()
    if a.komut != 'guncelle': guncelleme_haberi()
    a.f(a)


if __name__ == '__main__': main()
