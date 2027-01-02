# Stiller: hangi motor, hangi iş

| Stil | Görünüm | Kadraj | FPS | Örnek hikâye (süre) | En uygun iş |
|---|---|---|---|---|---|
| **yumurta** | Yumurta kafalı 2B karakterler, boyalı 3B dünya, mürekkep çizgi | **Dikey 1080×1920** | 30 | `is-odasi` (39 sn), `pisa-kulesi` (26,7 sn) | Tarih anekdotu, "bunu biliyor muydun", kısa hikâye Shorts |
| **para** | Kâğıt kukla kartlar, sıcak ışıklı 3B setler | Yatay ya da dikey (sor) | 30 | `laleden-yapay-zekaya` (88,6 sn) | Para, ekonomi, balon/kriz hikâyeleri, kısa skeç |
| **kurzgesagt** | Düz vektör, parıltı ve gradyan, kontursuz | Yatay ya da dikey (sor) | 60 | `durmuyorsun` (40 sn) | Bilim anlatımı, ölçek ve sayı oyunları, uzay |
| **siluet** | Silüet çöp adamlar, katmanlı 3B dünya, sinema bandı | Yatay ya da dikey (sor) | 24 | `uykusuz` (40 sn) | "Ya ... olsaydı?" (What If) açılışları, düşünce deneyi |
| **cop-adam** | 3B cel-shaded çöp adam (ve iç tarzlar) | **Dikey 1080×1920** | 30 | `hicbir-sey-yapmayan-kaptan` (76 sn) | Komik hikâye, benzetmeyle anlatım, hızlı kurgu Shorts |
| **belgesel** | Kızıl gökyüzü, dev nesneler, silüetler, sayaç, belge, bölüm kartı | Yatay ya da dikey (sor) | 30 | `ampul-karteli` (29,4 sn) | Şirket, icat ve skandal hikâyeleri. Dikey en çok 30 sn, yatay 10-15 dk |
| **explainer** | 133 hazır stil: 3B telefon, uygulama gezintisi, harita, kesit, tipografi | Yatay ya da dikey (sor) | 30 | yok | Uygulama ve ürün tanıtımı, anlatım videosu |
| **papercraft** | Katlanarak yükselen kâğıt maket dünya, makro mercek | Yatay ya da dikey (sor) | 30 | yok | Mahalle, ev, şehir; sıcak marka filmi |
| **cpp-3d** (işlemciyle çizer) | C++ ile çizilen 3B; 630 görünüm, güçlü ışık ve yansıma | Yatay ya da dikey (sor) | 30 | yok | Sinema havasında kısa, sözü az film |
| **pixelcore** | Işıklı, katmanlı piksel sanatı | Yatay ya da dikey (sor) | 30 | yok | Oyun havası, nostalji, döngü |

Çöp adamın iç tarzları (`py fabrika.py yeni cop-adam <ad> --tarz <tarz>`):
`cop-adam` (varsayılan), `roblox` (bloklu plastik karakterler, tek kelimelik sarı altyazı), `minecraft` (voksel dünya),
`tarih` (el çizimi 2B, kademeli açılan altyazı), `gizemli-kasaba` (el kameralı 2B gizem komedisi; Tuna ve Pervin Hala). Aynı hikâyeyi başka tarza taşımak: yeni proje aç, ses ve altyazı
dosyalarını kopyala, `scene.js`'i hedef tarzın API'siyle yeniden yaz.

## Kadraj

- **yumurta, cop-adam:** yalnız dikey 1080×1920. Kadraj sorusu sorma.
- **para, kurzgesagt, siluet, belgesel, cpp-3d, papercraft, explainer, pixelcore:** yatay 1920×1080 ya da dikey 1080×1920. Kullanıcı söylemediyse **"Dikey mi yapalım, yatay
  mı?"** diye sor, sonra `py fabrika.py yeni <stil> <ad> --kadraj dikey|yatay`. Seçim hikâyenin `kadraj.txt` dosyasına
  yazılır, `render` onu okur (`render.mjs --kadraj=dikey`).
- Dikey hikâyede yerleşimi dikeye göre kur: kurzgesagt'ta kit'in `W`, `H` değerleri (dikeyde 1080, 1920), para ve siluet'te
  `ctx.BW`, `ctx.BH`, `ctx.DIKEY`. `1920`, `1080`, `960` gibi sabit sayılar yazma. Örnek hikâyeler yatay düzene göre
  yazıldı; dikey çıkarılınca kenarları kırpılır, dikey için örnek alınmaz.
- Doğrulandı (2026-12-22): üç motor `--kadraj=dikey` ile hatasız 1080×1920 kare üretti (para, kurzgesagt, siluet örnek
  hikâyelerinden pafta).

## Render süreleri (bu bilgisayarda ölçüldü, 2026-12-22)

| Stil | Video | Taslak (`--taslak`, yarım boy) |
|---|---|---|
| yumurta | 26,7 sn | 74 sn |
| para | 88,6 sn | 130 sn (üç render aynı anda çalışırken) |
| kurzgesagt | 40 sn, 60 fps | 107 sn (üç render aynı anda çalışırken) |
| siluet | 40 sn, 24 fps | 33 sn (üç render aynı anda çalışırken) |
| cop-adam | 76 sn | 92 sn (5 işçi, GPU) |
| belgesel | 29,4 sn dikey | 44 sn (2026-12-26) |

Final (tam boy) yaklaşık 2–4 katı sürer. Bu makinede üç render aynı anda sorunsuz çalıştı; Whisper ile render'ı aynı
anda çalıştırma (bellek).

## Hikâye nereye yazılır

| Stil | Klasör | Ana dosyalar |
|---|---|---|
| yumurta | `motorlar/yumurta/stories/<ad>/` | `story.js`, `SCRIPT.md`, `voice/script.txt` |
| para | `motorlar/para/stories/<ad>/` | `story.js`, `shots/*.js`, `voice/satirlar.json` (şablon: `stories/_sablon`) |
| kurzgesagt | `motorlar/kurzgesagt/stories/<ad>/` | `story.js`, `voice/satirlar.json` (iskelet: `stories/_deneme`) |
| siluet | `motorlar/siluet/stories/<ad>/` | `story.js`, `voice/satirlar.json` (örnek: `stories/uykusuz`) |
| cop-adam | `motorlar/cop-adam/projects/<ad>/` | `script.txt`, `scene.js`, `index.html` |
| belgesel | `motorlar/belgesel/stories/<ad>/` | `hikaye.json` (metin + planlar; şablon `sablon/`), `SCRIPT.md` |

İlk hikâyende motorun örnek hikâyesini aç ve oradan kopyala: en hızlı öğrenme yolu bu.
