---
name: para-stili
description: Kâğıt kuklalı para hikâyesi stilinde 16:9 film üretir (karanlık açılış, sahne başına tek sıcak ışık, durmayan kamera, siyah ekranda harf harf yazılan kartlar, 3D setlerde düz 2D kukla kartlar; Paper Billions kanalının görünümünden ölçülerek kuruldu). three.js ve Canvas 2D kullanır, kareleri tek tek yakalar. Kullanıcı "bu stille şu konuda bir video yap", "para hikâyesi animasyonu", "kâğıt kukla stili", "Paper Billions tarzı" ya da "para-stili motoruna yeni hikâye" istediğinde kullan.
---

# para-stili

Bu depo bir stil paketi: çizim motoru, ölçülmüş bir stil kitabı, 88,6 saniyelik bir örnek film ve en küçük çalışan bir şablon.
Kullanıcı bir konu verir, sen filmi kurarsın.

Bu dosyadaki iş sırasını izle: dosya sözleşmeleri ve tuzaklar da burada. Stilin kuralları `STIL_KITABI.md` içinde; çizmeye
başlamadan önce onu baştan sona oku.

## Dosyalar

| yol | ne |
|---|---|
| `engine/src/layer.js` | 3D dünyada boyalı kartlar (`card`, `quad`, `paintTex`) ve yardımcılar (`lerp`, `smoother`, `ramp`, `rng`, `mix`, `vgrad`, `rrect`) |
| `engine/src/kit.js` | stilin ortak parçaları: `PAL`, `FONTS`, boyacılar, yazı kartı, bölüm kartı, isim etiketi, ipli etiket, kamera yardımcıları |
| `engine/src/kukla.js` | kukla kadrosu: `CAST`, `extra`, `drawKukla`, `kuklaCard`, `talk`, `blink`, `armTo`, `fingers` |
| `engine/src/post.js` | son kat: odak bulanıklığı, parıltı, renk, vinyet, gren, hızlı kaydırma bulanıklığı |
| `engine/src/camera.js` | anahtar kareli kamera yolu (`CamPath`); örnek film kullanmıyor |
| `engine/src/main.js` | hikâyeyi yükler, `window.render(t)` ile tek bir kare çizer |
| `engine/render.mjs` | kare kare render: kareleri tarayıcıdan alır, ffmpeg'e verir |
| `engine/serve.mjs` | yerel sunucu, canlı önizleme |
| `engine/audio/mix.py` | ses: satırları yerleştirir, efektleri sentezler, hikâyenin müziğini çağırır, ses yüksekliğini ayarlar |
| `stories/_sablon/` | en küçük çalışan hikâye (9,2 sn): tek set, iki kukla, bir yazı kartı, bir bölüm kartı. **Yeni film buradan başlar.** |
| `stories/laleden-yapay-zekaya/` | örnek film (88,6 sn, 44 sahne dosyası). Setler, kuklalar ve hareket için buradan ödünç al. |
| `STIL_KITABI.md` | stilin kuralları, ölçülmüş sayılarıyla |
| `olcumler/` | Paper Billions'ın üç videosunun ve örnek filmin ölçüleri (`README.md` + `veri/`) |
| `analiz/` | Crayon Capital, Paper Billions ve benzer kanalların içerik analizi: konu, başlık, metin |
| `referans-kareler/` | Paper Billions'tan 12 kare, kaynaklarıyla. Dil için bak; kopyalama. |

## Kurulum

- Node 18 ya da üstü, Google Chrome (başka yerdeyse `CHROME_PATH`), ffmpeg, Python 3 ve numpy (`pip install -r requirements.txt`).
- ffmpeg'in `rubberband` filtresi olmalı: skeçteki karakter seslerinin perdesini o kaydırıyor (`ffmpeg -filters | grep rubberband`).
  Filtre yoksa ya "full" bir ffmpeg kur ya da `voice/ses.json` içinde `"ayri_sesler": true` yap: o zaman perde kaydırılmaz.
- `cd engine && npm install`
- Yazı tipleri Windows'un. macOS ve Linux'ta başka yazı tipi görünür (bkz. `STIL_KITABI.md`, "Yazı tipleri").

## Video üretmek: iş sırası

1. **Konu.** Bu stil gerçek bir kişinin ya da olayın para hikâyesini anlatıyor: tanınan bir isim, bir para mekanizması, bir
   yükseliş ya da düşüş. Eskimeyen konu sıcak gündemden uzun yaşar (`analiz/README.md`). Kullanıcı konuyu verir.
2. **Olgular.** Her rakamı, tarihi ve alıntıyı web'de kaynağıyla kontrol et. Emin olunamayana "anlatılana göre" de. Bilinen
   hikâyeler çoğu zaman abartılıdır. Sonucu hikâye klasörüne `KAYNAKLAR.md` olarak yaz (örnek: `stories/laleden-yapay-zekaya/KAYNAKLAR.md`).
3. **Metin.** Açılışı `STIL_KITABI.md` "Kurgu" bölümündeki iskelete göre yaz:
   - İlk iki saniyede selamsız bir sahne: kişi, parlayan nesne, tuhaflık.
   - İlk sekiz saniyede 1. yazı kartı.
   - 22–33. saniyelerde iki üç replikli bir skeç.
   - 42–49. saniyelerde bölüm kartı.
   - Türkçede 20 saniyeye 40–50 kelime sığar.
   - Her cümleye bir resim düşün: plan başına 1–3 saniye.
   - Kullanıcı metni verdiyse kelimesine dokunma; önerini ayrıca söyle.
4. **Satır tablosu.** Metni cümlelere böl: `voice/satirlar.json`. Örnek satır:
   `{ "id": "L01a", "kim": "anlatici", "text": "Bin altı yüz otuz yedi, Hollanda." }`
   - Uzun cümleyi iki satıra böl (`L01a`, `L01b`).
   - Skeç replikleri için `kim` alanına karakteri yaz: `alici`, `satici`…
   - Karakterin perdesi `voice/ses.json` içinde: `{ "ayri_sesler": false, "perde": { "alici": 1.19, "satici": 0.84 } }`.
     Sayı, anlatıcının sesine uygulanan perde çarpanı. Dosya yoksa herkes anlatıcının perdesiyle konuşur. Şablonda bu dosya
     yok; skeç yazınca ekle (örnek: `stories/laleden-yapay-zekaya/voice/ses.json`).
5. **Hikâye klasörü.** `stories/_sablon/` klasörünü `stories/<ad>/` olarak kopyala. `story.js` içindeki `SHOTS` tablosunu
   metne göre yaz (aşağıdaki "Hikâye dosyası"). Ses yoksa satır sürelerini tahmin et (Türkçe anlatım ~2,3 kelime/sn) ve
   planları bu sürelere göre kur.
6. **Sahneler.** Her plan bir sahne modülü: `shots/<mod>.js` (aşağıdaki "Sahne modülü"). Birden çok planın paylaştığı set
   `shots/_<ad>_set.js` gibi bir yardımcı dosyada durur. Önce örnek filmde benzer bir sahne ara ve oradan başla.
7. **Bak.** Her plan için başından, ortasından ve sonundan kare al (`engine/` klasöründe):
   `node render.mjs <ad> --stills=1.2,2.0,2.9 --cols=3`
   Kontak sayfası `stories/<ad>/out/stills.jpg`, tam boy kareler `out/stills/` içinde. Kareleri aç ve **gerçekten bak**:
   - kuklalar, eller, tutulan nesneler doğru mu?
   - yazı okunuyor mu?
   - kamera duruyor mu?
   - ışık tek ve sıcak mı?
   Sonra `STIL_KITABI.md` sonundaki listeyi uygula.
8. **Ses: yalnız AI Fabrika ses sistemi.** Bu motor ses üretmez. Fabrika kökünde `py fabrika.py ses para <hikâye>`:
   `ses-kutusu/`'nda tek ses ya da video dosyası varsa o satırlara bölünür (hızı değişmez), boşsa her satır Gemini ile üretilir. Her satır `voice/satir/<id>.wav` dosyası olur.
   - `story.js` içinde `LINES` dizisine her satırın başladığı saniyeyi yaz: `[['L01a', 0.30], ['L01b', 2.45], …]`.
   - Planların süresini gerçek sese göre kaydır.
   - Klonlanmış ya da başkasına ait bir ses kullanma.
9. **Müzik.** Örnek filmin müziği `stories/laleden-yapay-zekaya/audio/muzik.py`. Plan adlarına ve zamanlara göre yazıldı.
   Yeni filmde `audio/muzik.py` dosyasını kendi bölümlerine göre yeniden yaz ya da hiç koyma; `mix.py` müziksiz de çalışır.
   Müzik `build(L, cfg)` fonksiyonunda numpy ile sentezlenir.
10. **Render.** Komutlar `engine/` klasöründe çalışır. `mix.py`, `LINES` içindeki her satırın `voice/satir/<id>.wav` dosyasını
    ister; biri eksikse durur. Ses gelmeden önce `LINES` boş kalsın: o zaman miks yalnız müzik ve efektlerden oluşur. Miks hiç
    yoksa film sessiz çıkar.
    ```bash
    cd engine
    node render.mjs <ad> --cues                 # audio/cues.json: ses işaretleri ve satır zamanları
    python audio/mix.py ../stories/<ad>          # audio/mix.wav
    node render.mjs <ad> --name=<ad>_v1          # out/<ad>_v1.mp4, 1920×1080, 30 kare/sn, sesli
    ```
    Taslak için `--scale=0.5`, bir parça için `--from=10 --to=16`.

## Hikâye dosyası (`story.js`)

`main.js` hikâyeden şunları okur: `DUR`, `FPS`, `NAME`, `SHOTS`, `LINES`, `CUES`, `QUIET`, `setup(ctx)`, `frame(t, ctx)` → look,
`overlay(g, t, ctx, look)`. Şablondaki `story.js` bunların hepsini yapıyor; çoğu zaman yalnız `NAME` (çıktının varsayılan adı),
`SHOTS`, `DUR` (son planın `t1` değeri), `LINES` ve `QUIET` (bölüm kartının zamanı) değişir.

`SHOTS` içindeki bir planın alanları:

| alan | ne |
|---|---|
| `id` | planın adı (`a01`, `s05`…) |
| `mod` | sahne modülü (`shots/<mod>.js`), ya da `'kart'` (yazı kartı), ya da `'bolum'` (bölüm kartı) |
| `t0`, `t1` | başlangıç ve bitiş (sn) |
| `v` | varyant: bir modül birden çok planda farklı çekim yapabilir (`'genis'`, `'yakin'`) |
| `in` | bu plana akan geçiş: `'whip'` (yana hızlı kaydırma) ya da `'dive'` (aşağı dalış) |
| `calm` | kamerayı planın ortasındaki pozu etrafında yavaşlat: `,12–,25` ölçüde "sabit" sayılan yavaş kayma |
| `text`, `start`, `yaz`, `size` | yazı kartı: metin, yazmaya başlama (sn), yazma süresi (sn), yazı boyu (px, varsayılan 112) |
| `num`, `title` | bölüm kartı: "1. BÖLÜM" satırı ve başlık |

- `LINES`: `[[satır kimliği, başlangıç sn], …]`. Dosya `voice/satir/<id>.wav`.
- `QUIET`: `[[başlangıç, bitiş, dB]]`. Bölüm kartının çevresi, ses ~7 dB düşer.
- Yazı kartında `dur` kullanma: `setup` her planın `dur` alanını plan süresiyle değiştiriyor. Yazma süresi `yaz`.
- Uzun bir kart cümlesi `size: 96` ile yazılır.

Örnek filmin `story.js` dosyası bir şey daha yapıyor. Son ses daha önce kurulmuş zaman çizelgesine sığmadı, bu yüzden film
`zaman.js` ile yer yer biraz yavaş oynuyor (`oldOf`, `newOf`). Yeni filmde buna gerek yok: şablonda zaman haritası yok.

## Sahne modülü (`shots/<mod>.js`)

```js
export async function setup(ctx, G) {}        // her şeyi G grubunun içine kur. ctx = { THREE, scene, cam, renderer, W, H, S, fps, base }
export function frame(tl, ctx, G, info) {}    // tl = planın başından beri geçen sn. info = { id, mod, v, t0, t1, dur, t (mutlak), prev, next }
                                              // her karede kameranın TAMAMINI kur (pos, look, fov), canlandır, bir look {} döndür
export function overlay(g, tl, ctx, info) {}  // isteğe bağlı: son kattan sonra 2D, 1920×1080 birimle (etiketler, isimler)
export const CUES = [{ t, k, v, dur, g }];    // isteğe bağlı ses işaretleri; t planın başına göre, v = yalnız o varyantta
                                              // ya da bir fonksiyon: CUES = info => [...] (planın bilgisine göre)
```

Look alanları (`post.js`):

| alan | ne |
|---|---|
| `bg` | arka plan rengi |
| `focus` | odak uzaklığı |
| `coc` | odak bulanıklığı, px (0 = kapalı) |
| `range` | netlik derinliği |
| `nearK` | öndeki bulanıklığın katsayısı |
| `bloom` | parıltının gücü |
| `bloomAt` | parıltı eşiği (varsayılan ,9; örnek film ,95) |
| `sat`, `contrast`, `lift`, `gain`, `tint` | renk ayarı |
| `vignette`, `vigSize` | köşe kararması |
| `flash` | 0..1, beyaz |
| `fade` | 0..1, siyah |
| `grain` | gren |
| `near`, `far` | kamera kesme düzlemleri |

Ses işareti türleri (`mix.py` bunları tanır):

| tür | ses |
|---|---|
| `muhur` | mühür darbesi |
| `kagit` | kâğıt |
| `tebesir` | tebeşir |
| `kalem` | tüy kalem (`dur` ver) |
| `saat` | saat tıkırtısı |
| `kapi` | kapı gıcırtısı |
| `cam` | cam çınlaması |
| `parilti` | parıltı kabarması |
| `sonme` | parıltı sönmesi |
| `kalabalik` | kalabalık uğultusu (`dur` ver; `g` gürlük çarpanı, varsayılan 1) |
| `el` | el şaplağı, el sıkışma |
| `adim` | adım |
| `ruzgar` | rüzgâr |
| `tik` | küçük tık |

Yazı kartı tıkırtıları (`yazi`), kartın alçak vuruşu (`kart`) ve `whip` / `dive` geçiş sesleri `story.js` tarafından kendiliğinden
eklenir. Bölüm kartında efekt yok; orada ses `QUIET` ile düşer.

Kurallar:
- **Belirlenimci ol.** `Math.random()` yok, saat yok. `rng(seed)` ve `tl` kullan. Her kare tek başına, herhangi bir sırada
  çizilebilmeli.
- **Hız.** 1080p bir kare ~0,6 saniyenin altında çizilmeli.
  - Büyük tuvalleri her karede yeniden boyama, yalnız küçük değişen kartları boya.
  - `kuklaCard(...).setPose` aynı pozu yeniden boyamaz.
- **Karakterler hep 2D kukla kartı**, 3D setin içinde bile. Ayakta yetişkin `h ≈ 1,75` (kafa yarıçapı h / 7,2, şapkasız boy
  ~1,25); masalar alçak, ~,5.
- **Kartlar three.js ışığı almaz:** ışığı boya. Duvarda ve yerde sıcak bir havuz, kuklada `pose.light` ile renkli kenar.
  3D toon nesneler (`MeshToonMaterial`) ışık alır. O ışıkları `G` içine koy ki planla birlikte kapansın.
- **Renk yönetimi kapalı:** tuvale boyanan renk ekrandaki renktir.
- **Parıltı:** malzeme rengini 1'in üstüne çıkar (`material.color.setScalar(1.3–2)`) ya da toplanır (`add: true`) bir kart kullan.
- **Kart sırası:** saydam kartlar `order` (renderOrder) sırasıyla çizilir. Duvar < kukla < masa < masadaki nesne. Yanlış
  sırada kukla masanın önüne geçer ya da kaybolur.
- **Kukla pozu** (`setPose`):
  - `mouth` 0..1, `smile` −1..1, `blink`, `eyes: 'happy'`, `wide`
  - `look [dx, dy]`, `brow` −1..1, `tilt`, `lean`, `bob`
  - `handL` / `handR [x, y]`: kafa yarıçapı biriminde. Ayak 0, kol kökü −2,45, gövde tepesi −2,95, kafa merkezi −4,05, boştaki el ~[±,95, −1,2].
  - `holdL` / `holdR(g, x, y)`: elde nesne
  - `sit`, `walk` (faz), `noLegs`
  - `light { side: −1 | 0 | 1, col: 'r,g,b', k, wash }`
- **Tutulan nesne siyah çizgiyle çizilir**, ten rengi şekille değil. Kartın varsayılan genişliği `wide: ,95`; kolunu uzatan
  kuklanın nesnesi kenardan kesilirse genişlet.

## Kit API'si (kısa)

- `kit.js`
  - Renkler: `PAL` (tablo `STIL_KITABI.md` "Renkler" bölümünde), `FONTS`, `loadFonts()`.
  - Boyacılar `(g, w, h, …)`: `paperTex`, `woodTex`, `chalkTex`, `glowTex(g, w, h, 'r,g,b', core)`,
    `bulbPaint(g, w, h, { glow, sprout })`, `chipPaint(g, w, h, { glow, pins })`, `candlePaint(g, w, h, t)`.
  - Kartlar: `typeCard(g, text, tl, { start, dur, size })`, `typeTimes(text, { start, dur })`, `chapterCard(g, num, title, tl)`.
  - Etiketler: `nameLabel(g, ad, alt, x, y, tl, { side })`,
    `hangTag(g, metin, x, y, { w, h, rot, ax, ay, sub, font, size })`.
  - Kamera: `setCam(cam, { pos, look, fov, roll })`, `camLerp(a, b, k)`, `hold(state, tl, { push, drift })`.
- `layer.js`
  - `card(parent, w, h, draw, { px, pos, rot, order, add, opacity, alphaTest, noDepth })`: dünyada boyalı bir düzlem.
    `m.userData.paint.redraw(...)` yeniden boyar.
  - `quad(parent, w, h, renk, { opacity, add })`: düz renkli ucuz düzlem.
  - `paintTex(pxW, pxH, draw)`: yalnız doku.
- `kukla.js`
  - `kuklaCard(parent, spec, { h, pos, order, px, wide, rot })` ve `.setPose(pose)`.
  - `drawKukla(g, spec, pose, x, y, R)`: düz tuvale.
  - `CAST.{ satici, alici, garson, muzayedeci, yatirimci }`, `extra(seed, 1637 | 2026)` (kalabalık).
  - `talk(t, a, b, seed)`, `blink(t, seed)`, `armTo(omuz, hedef)`, `fingers(g, H, açı)`.
  - Yeni karakter yeni bir çizim değil, yeni bir `spec`. Alanlar: `skin`, `hair`, `hat`, `collar`, `coat`, `trim`, `pants`,
    `moustache`, `beard`, `glasses`, `apron`, `cheeks`.

## Zor yoldan öğrenilenler

- **Yazı kartında `dur` kullanma.** İlk sürümde yazı kartın son karesinde bitiyordu, bekleme 0 saniyeydi. Anahtar `yaz`.
- **Uzun kart cümlesi:** parlak piksel payı %4'ü geçerse ölçü onu kart saymıyor. 96 px yeterli.
- **"Sabit kamera" yavaş bir kayma.** Kamerayı durdurma; yavaşlat (`calm`).
- **Hep gece olmasın.** İlk film bütünüyle geceydi; referansta sahnelerin yarısından fazlası aydınlık olan videolar var.
- **Kuklayı referansın yanına koy.** İlk kuklalar kollu ceketli, kulaklı, her biri ayrı kaşlı ve şeftali tenliydi. Kötü
  durmuyordu ama başka bir stildi. Altı düzeltme `STIL_KITABI.md` "Kuklalar" bölümünde.
- **Beyaz yüz mumda parlar.** `pose.light` yüzü sahnenin ışığına boyar (`wash`, varsayılan ,55).
- **Elde tutulan kâğıt kartın kenarından kesildi.** Kartlar artık `wide: ,95`. Kolu uzatan kuklayı ayrıca kontrol et.
- **Sıfır normalli üçgen** lens geçişinde NaN üretip haleli siyah nokta yapıyordu. `post.js` artık bunu süzüyor; yine de
  bozuk geometri yapma.
- **İnanç açısından tarafsız kal.** Bir bahçe köşkünün kubbesi ve haç biçimli rüzgâr gülü sonradan değiştirildi. Her silüeti
  ve çatıyı kubbe, kule ve haç biçimleri için kontrol et.
- **3D sokakta kukla boyu** gerçek ölçekli evlere göre `h 2,2`. İç mekânda 1,75.
- **Bir kareyi kendin aç ve bak.** Sayılar aralıkta olsa bile bir el yanlış yerde, bir yazı kesik olabilir.

## Kullanıcıya

- Kullanıcıya kendi dilinde (çoğunlukla Türkçe) yanıt ver.
- Referans kanalın karakterlerini, haritalarını, grafiklerini, adını ve sloganını kullanma (`STIL_KITABI.md` "Asla alma").
- `referans-kareler/` içindeki kareleri dokunun, arka planın ya da karakterin yerine koyma.
