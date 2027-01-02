# papercraft: açılır kâğıt maket dünyası

Basılı kartondan evler, ağaçlar, sokaklar yerden katlanarak yükselir; makro mercek, yumuşak gölge. Mahalle, ev ve şehir anlatımına uygun.

## Sahneyi kur
1. Önce `kaynak/skills/papercraft/SKILL.md`; sonra gerekeni: `references/structures.md`, `motion.md`, `formats.md` (dikey güvenli alan), `look.md`. Görsel çıta: `assets/gallery/`.
2. `yeni` 3B şablonu `sahne/` altına açar: `harness.js`'e dokunma, `sahne/scene.js`'i kendi dünyanla yaz (gelen kır sahnesi yalnız örnektir).
3. Film kurgusu: `H.cue(t, fn)`, `H.setCameraController`, `H.fold`, `H.setOpen`. Kahraman yoksa `setHero` çağırma.
4. Zamanlar: `import Z from './zaman.js'` → `Z.planlar[i].t0`; her planın olayı `H.cue(Z.planlar[i].t0, …)` ile başlar.

## Ses (konuşma fabrikanın; müzik ve efekt karışık)
- **Konuşma yalnız fabrikanın sesiyle** (Gemini ayarları ya da ses kutusu). Reponun seslendirmesi ve TTS yönergeleri geçersizdir.
- **Müzik ve efekt:** fabrikanınkiler ile dört reponunkiler birlikte kullanılır; o videoya hangisi uyuyorsa o seçilir, gerekirse üst üste konur. Seçim rehberi: [rehber/ses.md](../../rehber/ses.md), bütün adlar: `py ortak/repo_ses.py liste`.
  Bu görünüme yakın olanlar: `papercraft:piyano`, `papercraft:arp`; efekt `papercraft:ac-orta`, `ac-buyuk`, `adim-ahsap`.
- Metin `hikaye.json` → `planlar[].metin` içine yazılır (ses etiketleri serbest), `"uslup"` zorunludur. Kurallar: [rehber/ses.md](../../rehber/ses.md).
- Plan alanları: `metin`; `muzik`: tek ad ya da liste, örn. `["umut", "papercraft:piyano", {"ad": "cpp:yayli", "g": 0.6}]`, müziksiz plan `"yok"`; `ortam`: `yagmur`, `ruzgar`, `su`, `ates`, `ugultu`, `makine`; `efekt`: `[{"tur": "vin", "an": 0.2, "g": 1}]` (`an`: plan başından saniye).
  Repo efekti `{"tur": "explainer:pop", "an": 0.5}` diye yazılır. Fabrikanın efektleri: vin, vurus, tik, kagit, kalem, kart, daktilo, gok, patla, yan, ip, ates, harfler. Sözsüz planda `metin` boş, `"sure": 3`.
- `py fabrika.py ses papercraft <ad> --ses tr-kadin` sesi, karışımı (`audio/mix.wav`) ve sahnenin okuyacağı zamanları yazar. **Sahneyi sesten sonra, bu zamanlara göre kur.**

## Akış
```bash
py fabrika.py yeni   papercraft <ad> --kadraj dikey|yatay 
py fabrika.py ses    papercraft <ad> --ses tr-kadin
py fabrika.py render papercraft <ad> --taslak      # yarım boy -> taslaklar/ (ses üretmeden kısa deneme: --sure 5)
py fabrika.py render papercraft <ad>               # final -> ciktilar/
```
Bu bilgisayarda Chrome ile çizilir (tarayıcı paketi explainer motorundan gelir). Kaynak sürümü ve lisans: `KAYNAK.txt`, `LICENSE` (MIT; bildirimi silme).
