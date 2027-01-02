# cpp-3d: C++ ile çizilen 3B film

630 hazır görünüm; ışık, yansıma ve malzeme en güçlü yanı. **İşlemciyle çizer, ekran kartı kullanmaz**: hızı çekirdek sayısı belirler.

## Sahneyi kur
1. Görünüm ara: `py -X utf8 motorlar/cpp-3d/kaynak/styles.py find "small house model"` (arama İngilizce), sonra `show <no>` ve `code <no>`.
2. `yeni ... --ornek <no>` o örneğin C++ kodunu `sahne/` altına çıkarır; `sahne/README.md` hangi işlevin değişeceğini söyler. `reference.webp`'ye bak.
3. Kendi filmini `sahne/film.cpp` olarak yaz (tek dosya, C++20; çalışan en küçük örnek `motorlar/cpp-3d/ornek-film.cpp`). Örneğin başlıkları `#include "src/<no>/film.hpp"` gibi alınabilir.
   **Sözleşme:** `./film EN BOY İLK_KARE KARE_SAYISI` → standart çıktıya sıkışık RGB24 kareler, mesajlar standart hataya; kare hızı `FILM_FPS` ortam değişkeninde.
   Her kare yalnız kendi numarasından hesaplanır (kareler çekirdeklere bölünür; önceki kareye bağlı durum tutma).
4. Zamanlar: `#include "zaman.hpp"` → `SURE`, `PLANLAR[i].t0 / t1` (sn).
5. Örnekler 16:9, 24 fps ve 6 saniyedir. Dikeyde kamerayı `EN < BOY` durumuna göre yeniden kur. `film.cpp` yoksa render durur.
6. `<CoreText>` gibi macOS başlıkları Windows ve Linux'ta derlenmez. Yazı gerekiyorsa kısa tut ya da videoya yazısız sahne kur.
Kural ayrıntısı: `kaynak/skills/code-to-video-cpp/SKILL.md`, `references/filmmaking.md`, `rendering.md`. Oradaki "GPT-6.3-Astra incelemesi" yerine `py fabrika.py izle` kullanılır.

## Ses (konuşma fabrikanın; müzik ve efekt karışık)
- **Konuşma yalnız fabrikanın sesiyle** (Gemini ayarları ya da ses kutusu). Reponun seslendirmesi ve TTS yönergeleri geçersizdir.
- **Müzik ve efekt:** fabrikanınkiler ile dört reponunkiler birlikte kullanılır; o videoya hangisi uyuyorsa o seçilir, gerekirse üst üste konur. Seçim rehberi: [rehber/ses.md](../../rehber/ses.md), bütün adlar: `py ortak/repo_ses.py liste`.
  Bu görünüme yakın olanlar: `cpp:yayli`, `cpp:flut`, `cpp:telli`; efekt `cpp:tahta`, `cpp:altin`, `cpp:davul`.
- Metin `hikaye.json` → `planlar[].metin` içine yazılır (ses etiketleri serbest), `"uslup"` zorunludur. Kurallar: [rehber/ses.md](../../rehber/ses.md).
- Plan alanları: `metin`; `muzik`: tek ad ya da liste, örn. `["umut", "papercraft:piyano", {"ad": "cpp:yayli", "g": 0.6}]`, müziksiz plan `"yok"`; `ortam`: `yagmur`, `ruzgar`, `su`, `ates`, `ugultu`, `makine`; `efekt`: `[{"tur": "vin", "an": 0.2, "g": 1}]` (`an`: plan başından saniye).
  Repo efekti `{"tur": "explainer:pop", "an": 0.5}` diye yazılır. Fabrikanın efektleri: vin, vurus, tik, kagit, kalem, kart, daktilo, gok, patla, yan, ip, ates, harfler. Sözsüz planda `metin` boş, `"sure": 3`.
- `py fabrika.py ses cpp-3d <ad> --ses tr-kadin` sesi, karışımı (`audio/mix.wav`) ve sahnenin okuyacağı zamanları yazar. **Sahneyi sesten sonra, bu zamanlara göre kur.**

## Akış
```bash
py fabrika.py yeni   cpp-3d <ad> --kadraj dikey|yatay --ornek 600
py fabrika.py ses    cpp-3d <ad> --ses tr-kadin
py fabrika.py render cpp-3d <ad> --taslak      # yarım boy -> taslaklar/ (ses üretmeden kısa deneme: --sure 5)
py fabrika.py render cpp-3d <ad>               # final -> ciktilar/
```
Bu bilgisayarda işlemciyle çizilir, yavaştır: önce `--sure 3 --taslak` ile hızı ölç, sonra tamamını çiz. C++20 derleyicisi gerekir (`py fabrika.py kontrol` yazar). Kaynak sürümü ve lisans: `KAYNAK.txt`, `LICENSE` (MIT; bildirimi silme).
