# pixelcore: ışıklı piksel sanatı

Katmanlı, canlı ışıklı piksel sahneler; WebGL2. Oyun havası ya da nostaljik kısa film için.

## Sahneyi kur
1. Önce `kaynak/skills/pixelcore/SKILL.md`; kit ve konu araması: `node motorlar/pixelcore/kaynak/skills/pixelcore/scripts/ref.mjs --find "<konu>"`.
2. `yeni` boş bir film sayfası açar (iç boyut dikey 270x480, yatay 480x270; videoda tam 4 katına büyür). Gelen `plan.json` yalnız gri kutudur: kendi planını yaz.
3. `main.js`'teki `T` sürenin kendisidir: `import Z from './zaman.js'` → `Z.sure`, `Z.planlar[i].t0`.
4. Taslak ile final aynı boyuttadır (piksel sanatı küçültülünce bozulur).

## Ses (konuşma fabrikanın; müzik ve efekt karışık)
- **Konuşma yalnız fabrikanın sesiyle** (Gemini ayarları ya da ses kutusu). Reponun seslendirmesi ve TTS yönergeleri geçersizdir.
- **Müzik ve efekt:** fabrikanınkiler ile dört reponunkiler birlikte kullanılır; o videoya hangisi uyuyorsa o seçilir, gerekirse üst üste konur. Seçim rehberi: [rehber/ses.md](../../rehber/ses.md), bütün adlar: `py ortak/repo_ses.py liste`.
  Bu görünüme yakın olanlar: `pixelcore:arpej`, `bas`, `davul`; efekt `pixelcore:pickup`, `jump`, `ui_select`.
- Metin `hikaye.json` → `planlar[].metin` içine yazılır (ses etiketleri serbest), `"uslup"` zorunludur. Kurallar: [rehber/ses.md](../../rehber/ses.md).
- Plan alanları: `metin`; `muzik`: tek ad ya da liste, örn. `["umut", "papercraft:piyano", {"ad": "cpp:yayli", "g": 0.6}]`, müziksiz plan `"yok"`; `ortam`: `yagmur`, `ruzgar`, `su`, `ates`, `ugultu`, `makine`; `efekt`: `[{"tur": "vin", "an": 0.2, "g": 1}]` (`an`: plan başından saniye).
  Repo efekti `{"tur": "explainer:pop", "an": 0.5}` diye yazılır. Fabrikanın efektleri: vin, vurus, tik, kagit, kalem, kart, daktilo, gok, patla, yan, ip, ates, harfler. Sözsüz planda `metin` boş, `"sure": 3`.
- `py fabrika.py ses pixelcore <ad> --ses tr-kadin` sesi, karışımı (`audio/mix.wav`) ve sahnenin okuyacağı zamanları yazar. **Sahneyi sesten sonra, bu zamanlara göre kur.**

## Akış
```bash
py fabrika.py yeni   pixelcore <ad> --kadraj dikey|yatay 
py fabrika.py ses    pixelcore <ad> --ses tr-kadin
py fabrika.py render pixelcore <ad> --taslak      # yarım boy -> taslaklar/ (ses üretmeden kısa deneme: --sure 5)
py fabrika.py render pixelcore <ad>               # final -> ciktilar/
```
Bu bilgisayarda Chrome ile çizilir. Windows'ta Vulkan kullanılır; ekran kartı desteklemiyorsa işlemciyle çizer, çok yavaştır. Kaynak sürümü ve lisans: `KAYNAK.txt`, `LICENSE` (MIT; bildirimi silme).
