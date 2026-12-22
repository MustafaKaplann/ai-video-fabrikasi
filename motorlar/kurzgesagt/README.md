# kurzgesagt-stili

16:9 düz vektör açıklayıcı film stili, sade Canvas 2D ile.

- Şekillerin konturu yok; nesneler yalnızca renkle ayrılıyor.
- Koyu zeminde ışık elle çiziliyor: haleler, koniler, ışınlar.
- Açık zeminde düz bir bilgi kartı var: sayaç, yol, etiketler.
- Her kare, verilen saniyenin fonksiyonu. Render kare kare alınıyor. Remotion gerekmiyor.

Görünümün kaynağı **Kurzgesagt – In a Nutshell** kanalı. Kanalın en yeni dört filmi kare kare ölçüldü; stil kitabındaki her kural bu ölçülerden birine dayanıyor.

Örnek hikâye: **Hiç Durmuyorsun.** 40 saniyelik bir hook. Kanepede oturan sen, dönen Dünya, yörünge, galaksi ve tek bir cümle söylenirken 1.000 kilometreyi sayan bir sayaç (`stories/durmuyorsun/`). Bitmiş hâli: `ornek/durmuyorsun.mp4`.

## Hızlı başlangıç

| Gereken | Ne için |
|---|---|
| Node 18 ya da üstü | `render.mjs` ve `serve.mjs` |
| Google Chrome | Kareleri çizen tarayıcı |
| ffmpeg | Kareleri videoya çevirir; ses miksi de kullanır. Komut satırından çağrılabilmeli. |
| Python 3 ve numpy | Ses miksi (`pip install -r requirements.txt`) |

```bash
cd engine
npm install
node render.mjs durmuyorsun --stills=2,9.5,15,20.5,26.6,29,33.6,38.5
node render.mjs durmuyorsun --cues
python audio/mix.py ../stories/durmuyorsun
node render.mjs durmuyorsun --name=durmuyorsun_v1
```

Sırayla:

1. **`npm install`** tarayıcıyı süren `puppeteer-core` paketini kurar.
2. **`--stills`** seçtiğin saniyelerin karelerini alır. Kontak sayfası `stories/durmuyorsun/out/stills.jpg`, tam boy kareler `out/stills/` içinde. Önce buna bak.
3. **`--cues`** ses işaretlerini ve satır zamanlarını `stories/durmuyorsun/audio/cues.json` dosyasına yazar.
4. **`mix.py`** seslendirmeyi yerleştirir, müziği ve efektleri numpy ile sentezler, `audio/mix.wav` dosyasını yazar.
5. **`--name`** filmi render eder: 1920 × 1080, 60 kare/sn, 40 saniye. Çıktı `out/durmuyorsun_v1.mp4`. `audio/mix.wav` varsa ses eklenir, yoksa film sessiz çıkar.

### Seçenekler

| Seçenek | Ne yapar |
|---|---|
| `--stills=1,5.5,12` | Film yerine bu saniyelerin kontak sayfasını üretir |
| `--cols=4` | Kontak sayfasının sütun sayısı (varsayılan 3) |
| `--name=…` | Çıktının adı. Filmde uzantısız yazılır (`--name=deneme`), kontak sayfasında uzantıyla (`--name=oda.jpg`) |
| `--scale=0.5` | Yarı boyutta taslak |
| `--from=10 --to=16` | Filmin yalnızca bir parçası |
| `--crf=16` | Video kalitesi (varsayılan 16; büyüdükçe dosya küçülür) |
| `--cues` | Yalnızca `cues.json` yazar ve çıkar |

### Canlı önizleme

```bash
node serve.mjs
```

Komut bir adres yazar: `http://127.0.0.1:8123/engine/index.html?story=durmuyorsun`. Tarayıcıda açınca film döngüde oynar.

- `&t=22` filmi 22. saniyeden başlatır.
- `&scale=0.5` tuvali yarıya küçültür.
- Başka bir kapı için: `node serve.mjs 9000`.

### Takılırsa

- **Chrome bulunamıyor:** `render.mjs` Chrome'u Windows, Linux ve macOS'un standart kurulum yollarında arar. Seninki başka yerdeyse yolunu `CHROME_PATH` ortam değişkenine yaz ya da dosyanın başındaki `CHROME` listesine ekle.
- **`mix.py` satır dosyası bulamıyor:** `stories/<hikâye>/voice/satir/` içinde `LINES` dizisindeki her kimlik için bir `.wav` olmalı.
- **Film sessiz çıktı:** `audio/mix.wav` yok. Önce 3. ve 4. adımı çalıştır.

Paket Windows'ta geliştirildi ve orada denendi.

## Klasörler

| Yol | İçerik |
|---|---|
| `engine/src/kit.js` | Çizim dili: zamanlama, renk, yollar, `solid` (dolgu + koyu bant + açık bant), ışık, kamera ve katman, yazı ve etiket, son kat (vinyet, gren) |
| `engine/src/figure.js` | İnsan ve kedi: kafa, yüz ifadeleri, iki kemikli kol ve bacak |
| `engine/src/main.js` | Hikâyeyi yükler, `window.render(t)` ile tek bir kareyi çizer |
| `engine/render.mjs` | Kare kare render: her kareyi tarayıcıdan alır, ffmpeg'e aktarır |
| `engine/serve.mjs` | Küçük yerel sunucu, canlı önizleme |
| `engine/audio/mix.py` | Seslendirme yerleşimi, sentez müzik ve efektler, ses düzeyi |
| `engine/fonts/` | Poppins yazı tipi ve lisansı |
| `stories/durmuyorsun/` | Örnek hikâye: `story.js` (kurgu), her sahne için bir dosya, `SCRIPT.md`, `voice/` |
| `stories/_deneme/` | Kit'i denemek için küçük bir tezgâh: figürler, etiketler, bir hale |
| `STIL_KITABI.md` | Stilin kuralları, her biri ölçülmüş sayısıyla |
| `SKILL.md` | Claude için kullanım kılavuzu: iş sırası, kit'in fonksiyonları, öğrenilenler |
| `AGENTS.md` | Depoyu açan yapay zekâ için ilk adımlar |
| `analiz/` | Dört ölçüm raporu ve özet: `README.md`, `script.md` (metin), `ses.md`, `kanal_konu_baslik.md` (konu ve başlık), `gorsel.md` (görüntü) |
| `analiz/veri/` | Ham ölçüm verileri (JSON): referansın dört videosu ve örnek filmin dört sürümü |
| `ornek/durmuyorsun.mp4` | Örnek filmin bitmiş hâli (720p, sesli) |
| `requirements.txt` | Python paketleri |

Ölçüm raporları ve verileri `analiz/` klasöründe: `analiz/README.md` özet, `analiz/gorsel.md` görüntü ölçümleri (örnek filmin sütunuyla birlikte), `analiz/veri/` ham sayılar.

## Pakette ne var

- Motor ve kit: yukarıdaki dosyalar.
- Örnek hikâyenin bütün kaynağı: 8 plan, 7 sahne dosyası.
- Örnek seslendirme: 10 satır (`voice/satir/L01.wav` … `L10.wav`), yapay zekâ sesi. Yeni hikâyede ses AI Fabrika'dan gelir (`py fabrika.py ses kurzgesagt <hikâye>`).
- Filmin kâğıt üstündeki hâli: `stories/durmuyorsun/SCRIPT.md` (metin, planlar, olgular).
- Poppins yazı tipinin beş kesimi, Türkçe harfleriyle.
- Ölçüm raporları ve ham ölçüm verileri: `analiz/`.
- Örnek filmin bitmiş hâli: `ornek/durmuyorsun.mp4`.

## Pakette ne yok

- **Referans filmler ve kareleri.** Dağıtılmıyor.
- **Kanalın karakterleri ve logosu.** Kuşlar, ördekler ve logo kanala ait; bilerek kit'e alınmadı. Kit'teki insan ve kedi bu paket için çizildi.
- **Ölçüm araçları.** Ölçüm araçları paylaşılmıyor, ölçüm verileri `analiz/veri/` içinde.
- **Miks ve tam kaliteli video.** İkisini de yukarıdaki komutlar üretir (1920 × 1080, 60 kare/sn). `ornek/` içindeki video yalnızca bakmak için, küçültülmüş.
- **Genel amaçlı müzik.** `mix.py` içindeki müzik bu filmin plan adlarına göre yazıldı. Yeni bir filmde o bölümü kendi planlarına göre yeniden yazman gerekir (bkz. `SKILL.md`).
- **Hazır nesne kütüphanesi.** Dünya, Güneş, galaksi, kanepe gibi çizimler kit'te değil, örnek hikâyenin sahne dosyalarında. Oradan alınabilir.
- **Uzun film.** Örnek 40 saniye. Bu paketle daha uzun bir film yapılmadı.

Örnek film ölçülerin hepsinde referans aralığında değil. Hangi ölçülerde dışarıda kaldığı `analiz/gorsel.md` dosyasının sonunda yazıyor.

## Yeni film

İş sırası, sahne dosyasının kuralları ve kit'in fonksiyonları `SKILL.md` içinde. Çizmeye başlamadan önce `STIL_KITABI.md` dosyasını oku.

## Lisans ve kaynak

- **Kod:** MIT (`LICENSE`).
- **Yazı tipi:** Poppins, SIL Open Font License 1.1 (`engine/fonts/OFL.txt`).
- **Görünümün kaynağı:** Kurzgesagt – In a Nutshell (@kurzgesagt). Bu paket kanalın görünümünü ölçerek yeniden kuran bağımsız bir çalışma; kanalla bir bağı yok, kanalın çizimlerini, karakterlerini ya da videolarını içermiyor.
- **Örnek seslendirme:** yapay zekâ sesi. Yeni filmde ses AI Fabrika'dan gelir.
