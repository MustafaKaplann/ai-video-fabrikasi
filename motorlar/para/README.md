# para-stili

Kâğıt kuklalı para hikâyesi stili: 16:9 animasyon, three.js ve Canvas 2D ile.

- Film karanlık açılıyor. Her sahnede tek bir sıcak ışık var, çoğu sahnenin merkezinde parlayan bir nesne.
- Karakterler yuvarlak kafalı, çizgi kollu kâğıt kuklalar. 3D setlerin içinde bile düz kart olarak duruyorlar.
- Kamera hiç durmuyor. Siyah ekranda anlatılan cümlenin vurucu kısmı harf harf yazılıyor.
- Her kare, verilen saniyenin fonksiyonu; render kare kare alınıyor. Remotion gerekmiyor.

Görünümün kaynağı **Paper Billions** kanalı. Kanalın en çok izlenen üç videosu kare kare ölçüldü; stil kitabındaki her kural
bu ölçülerden birine dayanıyor.

Örnek film: **Laleden yapay zekâya.** 88,6 saniye. 1637'deki lale çılgınlığını anlatıyor ve aynı soruyu bugüne taşıyor:
yapay zekâ da bir balon mu? Kaynak kodu `stories/laleden-yapay-zekaya/`, bitmiş hâli `ornek/laleden-yapay-zekaya.mp4`.

## Claude ile kullanmak

Claude Code'a bu deponun linkini ver ve ne istediğini yaz:

> Bu stille şu konuda bir video yap: …

Claude depoyu indirir, `SKILL.md` ve `STIL_KITABI.md` dosyalarını okur. Olguları kaynaklarıyla kontrol eder, metni yazar, satır
tablosunu çıkarır ve sahneleri kurar. Ses AI Fabrika'nın ses sisteminden gelir (`py fabrika.py ses para <hikâye>`).

## Hızlı başlangıç

| Gereken | Ne için |
|---|---|
| Node 18 ya da üstü | `render.mjs` ve `serve.mjs` |
| Google Chrome | Kareleri çizen tarayıcı |
| ffmpeg | Kareleri videoya çevirir, sesi karıştırır. Komut satırından çağrılabilmeli. Skeçteki karakter seslerinin perdesi için `rubberband` filtresi gerekir. |
| Python 3 ve numpy | Ses miksi (`pip install -r requirements.txt`) |

```bash
cd engine
npm install
node render.mjs laleden-yapay-zekaya --stills=1,7,19,25,31,41,48,57,68,84 --cols=5
node render.mjs laleden-yapay-zekaya --cues
python audio/mix.py ../stories/laleden-yapay-zekaya
node render.mjs laleden-yapay-zekaya --name=laleden_v1
```

Sırayla:

1. **`npm install`** tarayıcıyı süren `puppeteer-core` ve `three` paketlerini kurar.
2. **`--stills`** seçtiğin saniyelerin karelerini alır. Kontak sayfası `stories/laleden-yapay-zekaya/out/stills.jpg`, tam boy
   kareler `out/stills/` içinde. Önce buna bak.
3. **`--cues`** ses işaretlerini ve satır zamanlarını `audio/cues.json` dosyasına yazar.
4. **`mix.py`** satırları yerleştirir, müziği ve efektleri numpy ile sentezler, `audio/mix.wav` dosyasını yazar.
5. **`--name`** filmi render eder: 1920 × 1080, 30 kare/sn, 88,6 saniye. Çıktı `out/laleden_v1.mp4`. `audio/mix.wav` varsa
   ses eklenir, yoksa film sessiz çıkar.

### Seçenekler

| Seçenek | Ne yapar |
|---|---|
| `--stills=1,5.5,12` | Film yerine bu saniyelerin kontak sayfasını üretir |
| `--cols=4` | Kontak sayfasının sütun sayısı (varsayılan 3) |
| `--name=…` | Çıktının adı. Filmde uzantısız (`--name=deneme`), kontak sayfasında uzantılı (`--name=oda.jpg`) |
| `--scale=0.5` | Yarı boyutta taslak |
| `--from=10 --to=16` | Filmin yalnızca bir parçası |
| `--crf=16` | Video kalitesi (varsayılan 16; büyüdükçe dosya küçülür) |
| `--cues` | Yalnızca `cues.json` yazar ve çıkar |

### Canlı önizleme

```bash
node serve.mjs
```

Komut bir adres yazar: `http://127.0.0.1:8123/engine/index.html?story=laleden-yapay-zekaya`. Tarayıcıda açınca film döngüde
oynar.

- `&t=22` filmi 22. saniyede dondurur.
- `&scale=0.5` tuvali yarıya küçültür.
- Başka bir kapı için: `node serve.mjs 9000`.

### Takılırsa

- **Chrome bulunamıyor:** `render.mjs` Chrome'u Windows, Linux ve macOS'un standart kurulum yollarında arar. Seninki başka
  yerdeyse yolunu `CHROME_PATH` ortam değişkenine yaz.
- **`mix.py` "rubberband" hatası veriyor:** ffmpeg'inde bu filtre yok. "full" bir ffmpeg kur ya da
  `stories/<hikâye>/voice/ses.json` içinde `"ayri_sesler": true` yap: karakterler o zaman anlatıcının perdesiyle konuşur.
- **Film sessiz çıktı:** `audio/mix.wav` yok. Önce 3. ve 4. adımı çalıştır.
- **Yazılar farklı görünüyor:** kit Windows'un yazı tiplerini kullanıyor (Segoe Print, Segoe Script, Ink Free, Bahnschrift).
  macOS ve Linux'ta yerlerine başka yazı tipleri gelir. Kendi yazı tipini `engine/src/kit.js` içindeki `FONTS` ile seç.

Paket Windows'ta geliştirildi ve orada denendi.

## Klasörler

| Yol | İçerik |
|---|---|
| `engine/src/kit.js` | Stilin ortak parçaları: renkler, doku boyacıları, parlayan soğan ve çip, yazı kartı, bölüm kartı, isim etiketi, ipli etiket, kamera yardımcıları |
| `engine/src/kukla.js` | Kukla kadrosu: yumurta gövde, çizgi kollar, yüz ifadeleri, konuşma, göz kırpma, sahne ışığını alan yüzler |
| `engine/src/layer.js` | 3D dünyada boyalı kartlar |
| `engine/src/post.js` | Son kat: odak bulanıklığı, parıltı, renk, vinyet, gren, hızlı kaydırma bulanıklığı |
| `engine/src/camera.js` | Anahtar kareli kamera yolu (örnek film kullanmıyor) |
| `engine/src/main.js` | Hikâyeyi yükler, `window.render(t)` ile tek bir kareyi çizer |
| `engine/render.mjs` | Kare kare render |
| `engine/serve.mjs` | Yerel sunucu, canlı önizleme |
| `engine/audio/mix.py` | Satır yerleşimi, sentez efektler, hikâyenin müziği, ses yüksekliği |
| `stories/laleden-yapay-zekaya/` | Örnek film: `story.js` (kurgu), 44 sahne dosyası (`shots/`), `SCRIPT.md` (planlar ve anlatım), `KAYNAKLAR.md` (olgular), `voice/` (39 satır), `audio/muzik.py` (müzik) |
| `stories/_sablon/` | En küçük çalışan hikâye: tek set, iki kukla, bir yazı kartı, bir bölüm kartı. Yeni film buradan başlar. |
| `STIL_KITABI.md` | Stilin kuralları, her biri ölçülmüş sayısıyla |
| `SKILL.md` | Claude için kullanım kılavuzu: iş sırası, dosya sözleşmeleri, kit'in fonksiyonları, öğrenilenler |
| `AGENTS.md` | Depoyu açan yapay zekâ için ilk adımlar |
| `olcumler/` | Ölçüm raporu (`README.md`) ve ham veriler: Paper Billions'ın üç videosu (`veri/stil/`), örnek filmin altı sürümü (`veri/film/`) |
| `analiz/` | Kanal analizleri: Crayon Capital, Paper Billions, benzer kanallar, Türkçe ve diğer diller; konu, başlık, metin, yorumlar |
| `referans-kareler/` | Paper Billions'tan 12 kare, her birinin altında kaynağı |
| `ornek/laleden-yapay-zekaya.mp4` | Örnek filmin bitmiş hâli (720p, sesli) |

## Pakette ne var

- Motor ve kit: yukarıdaki dosyalar.
- Örnek filmin bütün kaynağı: 44 sahne dosyası, 39 ses satırı, müzik, kaynak kontrolü.
- Yeni film için şablon.
- Stil kitabı ve ölçtüğümüz bütün sayılar: referansın üç videosu ve örnek filmin altı sürümü.
- Kanal analizleri. Taklit ve benzer kanalların adları kodlandı.
- 12 referans kare, kaynaklarıyla.
- Örnek filmin bitmiş hâli.

## Pakette ne yok

- **Referans videolar.** Dağıtılmıyor.
- **Ölçüm araçları.** Paylaşılmıyor; ölçüm verileri `olcumler/veri/` içinde.
- **Kanalın karakterleri, haritaları ve grafikleri.** Bilerek kit'e alınmadı. `STIL_KITABI.md` sonunda "Asla alma" listesi var.
- **Yazı tipleri.** Windows'un yazı tipleri; dağıtılamaz.
- **Genel amaçlı müzik.** `muzik.py` bu filmin bölümlerine göre yazıldı. Yeni filmde kendi bölümlerine göre yeniden yazman
  gerekir.
- **Ses üretimi.** Bu motor ses üretmez; ses yalnız AI Fabrika'dan gelir. Depoda örneğin kesilmiş satırları (`voice/satir/`) ve
  zaman haritası (`zaman.js`) var.

Örnek film ölçülerin hepsinde referans aralığında değil. Hangi ölçülerde dışarıda kaldığı ve hangilerini bilerek bıraktığımız
`olcumler/README.md` dosyasının 10. bölümünde yazıyor.

## Yeni film

İş sırası, dosya sözleşmeleri ve kit'in fonksiyonları `SKILL.md` içinde. Çizmeye başlamadan önce `STIL_KITABI.md` dosyasını oku.

## Lisans ve kaynak

- **Kod:** MIT (`LICENSE`).
- **Referans kareler** (`referans-kareler/`): hakları Paper Billions'a ait. Yorum ve öğretim amacıyla, kaynak gösterilerek
  alıntılanıyor; MIT lisansı bu kareleri kapsamaz. Kanal sahibi isterse kaldırırız.
- **Görünümün kaynağı:** Paper Billions. Bu paket kanalın görünümünü ölçerek yeniden kuran bağımsız bir çalışma. Kanalla bir
  bağı yok; kanalın çizimlerini, karakterlerini ya da videolarını içermiyor (referans kareler dışında).
- **Harita verisi:** Natural Earth (kamu malı), sadeleştirilmiş.
- **Örnek seslendirme:** yapay zekâ sesi. Yeni filmde ses AI Fabrika'dan gelir.
