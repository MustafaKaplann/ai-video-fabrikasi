# ek_motor.py — cpp-3d, papercraft, explainer ve pixelcore motorlarının fabrika tarafı. fabrika.py buradan çağırır.
# yeni: sahneyi örnekten açar. ses_sonrasi: karışımı ve sahnenin okuyacağı zamanları yazar. ciz: videoyu bu bilgisayarda çizer.
import sys, os, json, shutil, socket, subprocess
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent)); import repo_ses

ORTAK = Path(__file__).resolve().parent; KOK = ORTAK.parent
MOTORLAR = {
    'cpp-3d':     'C++ ile 3B film; 630 hazır görünüm (işlemciyle çizer)',
    'papercraft': 'Açılır kâğıt maket dünyası (three.js)',
    'explainer':  'Tanıtım ve anlatım videosu; 133 hazır stil (three.js ve canvas)',
    'pixelcore':  'Işıklı piksel sanatı (WebGL2)',
}
ORNEK = {'cpp-3d': '600', 'explainer': 'iphone-spatial-reel'}


def kaynak(stil): return KOK / 'motorlar' / stil / 'kaynak'


def oku(f): return json.loads(Path(f).read_text(encoding='utf-8'))


def yeni(stil, d, kadraj, ornek=None):
    s = d / 'sahne'; k = kaynak(stil); ornek = ornek or ORNEK.get(stil)
    (d / 'voice').mkdir(parents=True)
    if stil == 'explainer':
        o = k / 'styles' / ornek / 'demo'
        if not o.exists(): shutil.rmtree(d); sys.exit(f'Böyle bir stil yok: {ornek}. Liste: {k / "styles/INDEX.md"}')
        shutil.copytree(o, s)
    elif stil == 'cpp-3d':
        r = subprocess.run([sys.executable, '-X', 'utf8', str(k / 'skills/code-to-video-cpp/scripts/styles.py'), 'extract', ornek, str(s)])
        if r.returncode: shutil.rmtree(d); sys.exit(f'Stil çıkarılamadı: {ornek}')
    elif stil == 'papercraft':
        a = k / 'skills/papercraft/assets'; shutil.copytree(a / 'templates/popup-3d', s)
        for x in ('lib', 'examples'): shutil.copytree(a / x, s / 'papercraft' / x)
        shutil.copy(a / 'lights.json', s / 'papercraft')
        f = s / 'index.html'; t = f.read_text(encoding='utf-8'); assert t.count('"papercraft/": "../../"') == 1
        f.write_text(t.replace('"papercraft/": "../../"', '"papercraft/": "./papercraft/"'), encoding='utf-8')
    else:
        r = subprocess.run(['node', str(k / 'skills/pixelcore/scripts/new-project.mjs'), str(s), '--kind', 'film', '--size', '270x480' if kadraj == 'dikey' else '480x270'], stdout=subprocess.DEVNULL)
        if r.returncode: shutil.rmtree(d); sys.exit('pixelcore projesi açılamadı.')
    h = {'baslik': '', 'uslup': '', 'fps': 30, 'planlar': [{'tip': 'sahne', 'metin': '', 'muzik': 'umut', 'efekt': []}]}
    (d / 'hikaye.json').write_text(json.dumps(h, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    (d / 'kadraj.txt').write_text(kadraj + '\n', encoding='utf-8')
    print(f'Oluşturuldu: {d}' + (f' (örnek: {ornek})' if ornek else '') + f'\nSıradaki: {k.parent / "SKILL.md"} kurallarına göre metni hikaye.json\'a, sahneyi sahne/ altına yaz.')


def ses_sonrasi(d):
    # Ses hattı bitti: fabrikanın müzik ve efektleri + repolarınki (repo_ses.py), belgesel motorunun karıştırıcısında ve sahnenin okuyacağı zaman dosyaları
    H, Z = oku(d / 'hikaye.json'), oku(d / 'voice/zaman.json'); A = d / 'audio'; A.mkdir(exist_ok=True)
    pl = [dict(t0=z['t0'], t1=z['t1'], ton=0, muzik=repo_ses.ayir(p.get('muzik'))[0]) for p, z in zip(H['planlar'], Z['planlar'])]
    cues = [dict(t=round(z['t0'] + e.get('an', 0), 3), tur=e['tur'], g=e.get('g', 1)) for p, z in zip(H['planlar'], Z['planlar']) for e in p.get('efekt') or []]
    ek = repo_ses.hazirla(d, H['planlar'], Z['planlar'], Z['DUR'])
    (A / 'cues.json').write_text(json.dumps(dict(DUR=Z['DUR'], planlar=pl, cues=cues, kart=[], ek=ek), ensure_ascii=False), encoding='utf-8')
    if subprocess.run([sys.executable, str(KOK / 'motorlar/belgesel/engine/audio/mix.py'), str(d)]).returncode: sys.exit('Ses karışımı başarısız.')
    zaman = dict(sure=Z['DUR'], planlar=Z['planlar']); s = d / 'sahne'
    (s / 'zaman.js').write_text('// fabrika.py ses yazar, elle değiştirme. planlar[i]: t0, t1 (sn), kelimeler [{w, s, e}] (plan başından)\nexport default ' + json.dumps(zaman, ensure_ascii=False) + ';\n', encoding='utf-8')
    if (s / 'src').exists():
        sat = ',\n '.join(f"{{{z['t0']:.4f}, {z['t1']:.4f}}}" for z in Z['planlar'])
        (s / 'zaman.hpp').write_text(f"// fabrika.py ses yazar, elle değiştirme. Planların başlangıç ve bitişi (sn).\n#pragma once\nstruct Plan {{ double t0, t1; }};\ninline constexpr double SURE = {Z['DUR']:.4f};\ninline constexpr Plan PLANLAR[] = {{\n {sat}\n}};\n", encoding='utf-8')
    print('Ses, müzik ve zamanlar hazır: audio/mix.wav, sahne/zaman.js' + (' ve zaman.hpp' if (s / 'src').exists() else '') + '.')


def derleyici():
    # cpp-3d için C++20 derleyicisi: CXX ortam değişkeni, clang++ ya da g++
    return next((y for y in (shutil.which(x) for x in (os.environ.get('CXX'), 'clang++', 'g++') if x) if y), None)


DERLEYICI_YOK = ('C++ derleyicisi yok (yalnız cpp-3d için gerekir). Kullanıcıya sorup kur: Windows: winget install BrechtSanders.WinLibs.POSIX.UCRT, '
                 'macOS: xcode-select --install, Linux: sudo apt install g++. Sonra yeni bir terminal aç.')


def kos(komut, cwd, ek=None):
    r = subprocess.run([str(x) for x in komut], cwd=str(cwd), env={**os.environ, **(ek or {})})
    if r.returncode: sys.exit(f'Render başarısız (çıkış {r.returncode}): {Path(str(komut[0])).name}')


def paralel(isler, cwd, ek=None):
    # isler: komut listeleri; "|" varsa iki süreç boruyla bağlanır. Biri bozulursa hepsi durur.
    ort = {**os.environ, **(ek or {})}; ps = []
    for k in isler:
        k = [str(x) for x in k]
        if '|' in k:
            i = k.index('|'); a = subprocess.Popen(k[:i], cwd=str(cwd), env=ort, stdout=subprocess.PIPE); b = subprocess.Popen(k[i + 1:], cwd=str(cwd), env=ort, stdin=a.stdout); a.stdout.close(); ps += [a, b]
        else: ps.append(subprocess.Popen(k, cwd=str(cwd), env=ort))
    kod = [p.wait() for p in ps]
    if any(kod): sys.exit('Render başarısız: sahnenin hatası yukarıda.')


def bolumler(kare, n):
    n = max(1, min(n, kare // 30 or 1)); s = [round(kare * i / n) for i in range(n + 1)]
    return [(a, b - a) for a, b in zip(s, s[1:])]


def birlestir(parcalar, cikti):
    if len(parcalar) == 1: return shutil.move(str(parcalar[0]), str(cikti))
    l = cikti.with_suffix('.txt'); l.write_text(''.join(f"file '{p.name}'\n" for p in parcalar), encoding='utf-8')
    kos(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', l, '-c', 'copy', cikti], cikti.parent)


def ciz_explainer(d, g, en, boy, fps, kare, taslak, cikti):
    B = bolumler(kare, min(3, max(1, (os.cpu_count() or 2) // 4))); dos = [g / f'p{i}.mp4' for i in range(len(B))]
    paralel([['node', 'core/render/render-video.mjs', d / 'sahne', '--aspect', '9:16' if boy > en else '16:9', '--fps', fps, '--scale', .5 if taslak else 1,
              '--start', a / fps, '--duration', n / fps, '--out', f] for (a, n), f in zip(B, dos)], kaynak('explainer'))
    birlestir(dos, cikti)


def ciz_papercraft(d, g, en, boy, fps, kare, taslak, cikti):
    kos(['node', ORTAK / 'papercraft_ciz.mjs', d / 'sahne', cikti, en, boy, fps, kare], KOK)


def ciz_pixelcore(d, g, en, boy, fps, kare, taslak, cikti):
    # Windows'ta Chrome'un olağan grafik katmanı (Direct3D) bu motorun gölgelendiricilerinde dakikalarca takılıyor: önce Vulkan, olmazsa işlemciyle çizim
    with socket.socket() as s: s.bind(('127.0.0.1', 0)); kapi = str(s.getsockname()[1])
    B = kaynak('pixelcore') / 'skills/pixelcore/scripts'; ort = {**os.environ, 'PX_PORT': kapi, 'CHROME': repo_ses.krom()}
    yollar = [(json.dumps(['--use-angle=vulkan', '--enable-features=Vulkan']), []), ('[]', ['--gpu', 'swiftshader'])] if os.name == 'nt' else [(os.environ.get('FABRIKA_CHROME', '[]'), [])]
    try:
        for i, (bayrak, ek) in enumerate(yollar):
            if i: print('Ekran kartıyla çizilemedi; işlemciyle deneniyor (daha yavaş). Sahnede hata varsa bu da aynı hatayı verir.', flush=True)
            r = subprocess.run(['node', str(B / 'record.mjs'), 'index.html', '--out', str(cikti), '--frames-count', str(kare), '--fps', str(fps), '--size', f'{en}x{boy}', *ek], cwd=str(d / 'sahne'), env={**ort, 'FABRIKA_CHROME': bayrak})
            if r.returncode == 0: return
    finally: subprocess.run(['node', str(B / 'serve.mjs'), '--stop', '--port', kapi], cwd=str(d / 'sahne'), env=ort, capture_output=True)     # arka planda kalan sayfa sunucusu
    sys.exit('Render başarısız: sahnenin hatası yukarıda.')


def ciz_cpp(d, g, en, boy, fps, kare, taslak, cikti):
    # film.cpp sözleşmesi: ./film EN BOY İLK_KARE KARE_SAYISI -> stdout'a RGB24; FILM_FPS ortamda. İşlemciyle çizer.
    s = d / 'sahne'; f = s / 'film.cpp'; cxx = derleyici()
    if not f.exists(): sys.exit(f'{f} yok: önce filmini yaz (motorlar/cpp-3d/SKILL.md). Örneğin görünüşü: {s / "reference.webp"}')
    if not cxx: sys.exit(DERLEYICI_YOK)
    film = g / ('film.exe' if os.name == 'nt' else 'film')
    # Windows: stdout ikili kipte (kareler bozulmasın); AVX kapalı (GCC orada yığını 32 bayta hizalamıyor, program çöküyor); yığın Linux'taki gibi geniş
    win = ['-static', '-include', ORTAK / 'cpp_ikili.hpp', '-mno-avx'] + (['-Wl,--stack,16777216'] if 'g++' in Path(cxx).name.lower().replace('clang++', '') else []) if os.name == 'nt' else []
    kos([cxx, '-std=c++20', '-O3', '-march=native', '-fno-math-errno', '-ffp-contract=fast', '-pthread', *win, '-I', s, f, '-o', film], s)
    B = bolumler(kare, max(1, (os.cpu_count() or 2) - 2)); dos = [g / f'p{i}.mp4' for i in range(len(B))]
    paralel([[film, en, boy, a, n, '|', 'ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{en}x{boy}', '-framerate', fps, '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
              '-c:v', 'libx264', '-threads', 1, '-preset', 'fast', '-crf', 17, '-colorspace', 'bt709', '-color_trc', 'bt709', '-color_primaries', 'bt709', x] for (a, n), x in zip(B, dos)], s, {'FILM_FPS': str(fps)})
    birlestir(dos, cikti)


CIZ = {'explainer': ciz_explainer, 'papercraft': ciz_papercraft, 'pixelcore': ciz_pixelcore, 'cpp-3d': ciz_cpp}


def ciz(stil, ad, d, taslak, kadraj, sure=None):
    # Videoyu çizer, fabrikanın karışımını ekler, dosyanın yolunu döndürür. sure: sessiz kısa deneme (sn)
    H = oku(d / 'hikaye.json'); z = d / 'voice/zaman.json'; mix = d / 'audio/mix.wav'
    if not sure and not (z.exists() and mix.exists()): sys.exit(f'Ses yok: önce py fabrika.py ses {stil} {ad}  (sessiz deneme için: --sure 5)')
    sn = float(sure or oku(z)['DUR']); fps = int(H.get('fps', 30)); en, boy = (1080, 1920) if kadraj == 'dikey' else (1920, 1080)
    if taslak and stil != 'pixelcore': en, boy = en // 2, boy // 2     # piksel sanatı tam sayıyla büyür, küçültülmez
    g = d / 'out/_gecici'; shutil.rmtree(g, ignore_errors=True); g.mkdir(parents=True); ham = g / 'ham.mp4'; son = d / 'out' / f'{ad}.mp4'
    print(f'Çiziliyor: {sn:.1f} sn, {en}x{boy}, {fps} fps, {"SESSİZ deneme" if sure else "sesli"}', flush=True)
    CIZ[stil](d, g, en, boy, fps, round(sn * fps), taslak, ham)
    if sure: shutil.move(str(ham), str(son))
    else: kos(['ffmpeg', '-v', 'error', '-y', '-i', ham, '-i', mix, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', son], d)
    shutil.rmtree(g, ignore_errors=True); return son
