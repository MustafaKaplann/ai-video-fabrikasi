# explainer: tanıtım ve anlatım videosu

133 hazır stil (telefon tanıtımı, uygulama gezintisi, harita, 3B kesit, tipografi…). Uygulama ve ürün tanıtımının ilk adayı.

## Sahneyi kur
1. `kaynak/styles/INDEX.md`'den stil seç, `styles/<stil>/STYLE.md`'yi oku. Canlı örnekler: https://doorlessai.github.io/explainer-video/
2. `yeni ... --ornek <stil>` o stilin sahnesini `sahne/index.html` olarak açar. Örneğin metni, markası ve rakamları **tamamen** değiştirilir.
3. Zamanlar: `import Z from "./zaman.js"` → `Z.sure` süre, `Z.planlar[i].t0 / t1`, `kelimeler`. `DURATION`, `SCENES` ve `CAPTIONS` buradan türetilir; elle saniye yazma.
4. Sahne yalnız `t`'ye bağlıdır: `Math.random()` ve `Date.now()` yok. `stage.meta.narration`, `bgm` ve `EVENTS` ses üretmez, silinebilir.
5. Yerleşim ve kural ayrıntısı: `kaynak/skills/explainer-video/SKILL.md`, `references/director-playbook.md`, `references/dual-aspect-qa.md`.
Stiller kanallardan esinlenir; kanal adı, logosu ve karakteri videoya konmaz.

## Ses (konuşma fabrikanın; müzik ve efekt karışık)
- **Konuşma yalnız fabrikanın sesiyle** (Gemini ayarları ya da ses kutusu). Reponun seslendirmesi ve TTS yönergeleri geçersizdir.
- **Müzik ve efekt:** fabrikanınkiler ile dört reponunkiler birlikte kullanılır; o videoya hangisi uyuyorsa o seçilir, gerekirse üst üste konur. Seçim rehberi: [rehber/ses.md](../../rehber/ses.md), bütün adlar: `py ortak/repo_ses.py liste`.
  Bu görünüme yakın olanlar: `explainer:bento_warm` ya da `editorial_pulse`; efekt `explainer:pop`, `whoosh`, `chime`, `click`.
- Metin `hikaye.json` → `planlar[].metin` içine yazılır (ses etiketleri serbest), `"uslup"` zorunludur. Kurallar: [rehber/ses.md](../../rehber/ses.md).
- Plan alanları: `metin`; `muzik`: tek ad ya da liste, örn. `["umut", "papercraft:piyano", {"ad": "cpp:yayli", "g": 0.6}]`, müziksiz plan `"yok"`; `ortam`: `yagmur`, `ruzgar`, `su`, `ates`, `ugultu`, `makine`; `efekt`: `[{"tur": "vin", "an": 0.2, "g": 1}]` (`an`: plan başından saniye).
  Repo efekti `{"tur": "explainer:pop", "an": 0.5}` diye yazılır. Fabrikanın efektleri: vin, vurus, tik, kagit, kalem, kart, daktilo, gok, patla, yan, ip, ates, harfler. Sözsüz planda `metin` boş, `"sure": 3`.
- `py fabrika.py ses explainer <ad> --ses tr-kadin` sesi, karışımı (`audio/mix.wav`) ve sahnenin okuyacağı zamanları yazar. **Sahneyi sesten sonra, bu zamanlara göre kur.**

## Akış
```bash
py fabrika.py yeni   explainer <ad> --kadraj dikey|yatay --ornek iphone-spatial-reel
py fabrika.py ses    explainer <ad> --ses tr-kadin
py fabrika.py render explainer <ad> --taslak      # yarım boy -> taslaklar/ (ses üretmeden kısa deneme: --sure 5)
py fabrika.py render explainer <ad>               # final -> ciktilar/
```
Bu bilgisayarda Chrome ile çizilir. Kaynak sürümü ve lisans: `KAYNAK.txt`, `LICENSE` (MIT; bildirimi silme).
