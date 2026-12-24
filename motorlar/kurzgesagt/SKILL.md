---
name: kurzgesagt-stili
description: Düz vektör açıklayıcı stilinde 16:9 film üretir (kontursuz şekiller, koyu zeminde elle çizilmiş ışık, açık zeminde düz bilgi kartı; Kurzgesagt – In a Nutshell kanalının görünümünden ölçülerek kuruldu). Yalnızca Canvas 2D kullanır, kareleri tek tek yakalar. Kullanıcı "vektör stilinde video", "Kurzgesagt tarzı açıklayıcı animasyon", "bu stilde bir hook" ya da "kurzgesagt-stili motoruna yeni hikâye" istediğinde kullan.
---

# kurzgesagt-stili

Her şey tek bir 2D tuvale kodla çizilir. Birim, 1920 × 1080'lik karenin pikselidir. Hikâye, verilen saniyenin karesini boyayan bir fonksiyondur: aynı saniye her zaman aynı kareyi verir. Puppeteer her kare için `window.render(t)` çağırır ve PNG'leri ffmpeg'e aktarır. Remotion gerekmez; gerçek zamanlı saat yok.

Stil kopyalanır, karakter kopyalanmaz. Kanalın kuşlarını, ördeklerini ve logosunu çizme; kit'te bilerek yoklar.

## Dosyalar

- `engine/src/main.js`: `stories/<ad>/story.js` dosyasını yükler, `t` saniyesinin karesini çizdirir, üstüne son katı (`finish`) geçer. Yazı tipinin beş kesimini ilk kareden önce yükler.
- `engine/src/kit.js`: çizim dili. Zamanlama, renk, yollar, `solid`, ışık, kamera ve katman, yazı ve etiket, son kat. Tablosu aşağıda.
- `engine/src/figure.js`: insan (`person`, `head`), kedi (`cat`), iki kemikli kol ve bacak çözümü (`ik`).
- `engine/render.mjs`: kare kare yakalama, kontak sayfası, `cues.json`, videoya ses ekleme.
- `engine/serve.mjs`: yerel sunucu ve canlı önizleme.
- `engine/audio/mix.py`: seslendirmeyi yerleştirir, müziği ve efektleri numpy ile sentezler, düzeyi −15 LUFS ve −2,5 dBTP'ye getirir.
- `stories/durmuyorsun/`: örnek. `story.js` kurgudur; her sahne ayrı dosyadadır (`oda.js`, `dunya.js`, `yorunge.js`, `galaksi.js`, `sayac.js`, `sarmal.js`, `baslik.js`). `SCRIPT.md` filmin kâğıt üstündeki hâli, `voice/` seslendirme.
- `stories/_deneme/`: kit'i denemek için küçük bir tezgâh (figürler, etiketler, bir hale). Filmin parçası değil.
- `STIL_KITABI.md`: ölçülmüş kurallar ve kontrol listesi. Çizmeden önce oku.

## Video üretmek

```bash
cd engine
node render.mjs <hikâye> --stills=2,9.5,15              # önce kontak sayfası, her zaman
node render.mjs <hikâye> --cues                         # audio/cues.json: ses işaretleri, satır ve plan zamanları
python audio/mix.py ../stories/<hikâye>                 # ses + müzik + efekt -> audio/mix.wav
node render.mjs <hikâye> --name=<hikâye>_v1             # 1920x1080, story.js içindeki FPS
```

Diğer seçenekler: `--scale=0.5` (taslak), `--from=10 --to=16` (bir parça), `--cols=4`, `--crf=16`. Canlı önizleme: `node serve.mjs`, sonra `/engine/index.html?story=<hikâye>&t=12`.

### İş sırası

1. **Metin.** `analiz/script.md` sonundaki reçeteye göre yaz. Satırları `voice/satirlar.json` dosyasına koy. Her sayının dayanağını `SCRIPT.md` içine not et.
2. **Ses: yalnız AI Fabrika ses sistemi.** Bu motor ses üretmez. Fabrika kökünde `py fabrika.py ses kurzgesagt <hikâye>`: `ses-kutusu/`'nda tek ses ya da video dosyası varsa o satırlara bölünür (hızı değişmez), boşsa her satır Gemini ile üretilir. Sonuç `voice/satir/L01.wav` …; her dosyanın süresini ölç.
3. **`story.js`.** `LINES` içine her satırın başladığı saniyeyi, `SHOTS` içine planları yaz. Zamanları kayıt sürelerinden hesapla: plan, satırından yaklaşık 0,4 sn önce başlar; ana sayı çıktıktan sonra yaklaşık 1,6 sn ekranda kalır.
4. **Sahneler, birer birer.** Her sahne kendi dosyasında. Önce birini bitir; ötekiler için model o olsun.
5. **Kareler.** `--stills` ile her vuruşun hemen sonrasına ve her planın ilk ve son karesine bak. Tam boy kareler `out/stills/` içinde; onlara bak, küçük kontak sayfasına değil.
6. **Miks.** `--cues`, sonra `mix.py`. Yazdırdığı satırı oku: düzey, tepe, zeminin 250 Hz altındaki payı.
7. **Render.**
8. **Ölç ve karşılaştır.** Aralıklar `STIL_KITABI.md` ve `analiz/gorsel.md` içinde. Ölçüm araçları paylaşılmıyor, ölçüm verileri `analiz/veri/` içinde. Tanımlar `gorsel.md` içinde ("Nasıl ölçtük") ve stil kitabının 14. bölümünde; aynı tanımla kendi ölçümünü yaz ya da en azından kontrol listesini tam boy karelerde uygula.

## Sahne modülü sözleşmesi

```js
// stories/<hikâye>/story.js
import * as oda from './oda.js';
export const DUR = 40, FPS = 60, NAME = 'hikaye';
export const LINES = [['L01', .7], ['L02', 3.7]];                 // [satır kimliği, başladığı saniye]
const at = id => LINES.find(l => l[0] === id)[1];
export const SHOTS = [{ id: 'oda', m: oda, t0: 0, t1: 5.9, say: ['L01', 'L02'] }];
export const CUES = [];                                            // ses işaretleri: { t, s, n, g, pan, d }
export function frame(g, t, ctx) {
  const s = SHOTS.find(s => t < s.t1) || SHOTS[SHOTS.length - 1];
  return s.m.draw(g, t - s.t0, { dur: s.t1 - s.t0, T: t, fps: ctx.fps, say: s.say.map(id => at(id) - s.t0) });
}
```

```js
// stories/<hikâye>/<sahne>.js
import * as K from '/engine/src/kit.js';
export function draw(g, t, u) {
  K.pal.ink = '#1b0f52'; K.pal.glow = '#fff6c9';                   // her sahne kendi mürekkep ve ışık rengini kurar
  const SAY = u.say[0];                                            // satırın başladığı an, plan saatiyle
  const NUM = SAY + 2.75;                                          // sayının söylendiği an: kayıttan okundu
  const OUT = u.dur - .45, OFF = OUT - .18;                        // çıkış hareketi; etiketler ondan önce gider
  // ... çizim ...
  return { vig: .42, vigColor: '#04021a' };                        // son kat için görünüm
}
```

| Ad | Anlamı |
|---|---|
| `g` | Tuvalin 2D bağlamı; 1920 × 1080 birime ölçeklenmiş gelir |
| `t` | Planın kendi saati: plan başladığından beri geçen saniye |
| `u.dur` | Planın süresi (`t1 − t0`) |
| `u.say` | Planın satırlarının başladığı anlar, plan saatiyle. `u.say[0]` ilk satır |
| `u.T` | Film saati. Kesmede baştan başlamaması gereken şeyler için: yıldızların göz kırpması, kayma |
| `u.fps` | Kare hızı |
| dönen `vig`, `vigColor` | Son katta vinyetin gücü (0 = yok) ve rengi |
| dönen `grain` | Son katta gren (0 = yok). Örnek film kullanmıyor |

Kurallar:

- **Vuruşlar adlı sabittir** ve `u.say` ile `u.dur` üzerinden hesaplanır: `const NUM = u.say[0] + 2.75`. Sahneye çıplak film saniyesi yazma. Ses yeniden kaydedilince yalnızca `story.js` değişir.
- **Kareler arasında durum tutma.** Kontak sayfası saniyeler arasında atlar. Rastgelelik için `rng(seed)` ve `hash(i, j)` kullan; `Math.random` kullanma.
- **`K.pal` ortaktır.** Bütün sahneler aynı nesneyi paylaşır; her `draw` başında `ink` ve `glow` değerlerini kur.
- **`FPS` yaz.** Yazmazsan `main.js` 30 alır.
- `story.js` şunları dışa verir: `DUR`, `FPS`, `NAME`, `LINES`, `SHOTS`, `CUES`, `frame`; istenirse `setup(ctx)`.

### Sahneler nasıl birleşir

Birleşme bir **durum** olarak yazılır: bırakan sahnenin son karesi ile alan sahnenin ilk karesi aynı şeyi gösterir. Örnek filmdeki yedi bağlantı:

| Bağlantı | Bırakan sahnenin sonu | Alan sahnenin başı |
|---|---|---|
| `oda` → `dunya` | Son 0,7 sn: mercek pencereden Ay'a uçar. Ay'ın kreminden bir daire büyür; son kare düz krem | İlk kare düz krem. Krem 0,36 sn'de tek bir pencere ışığının üstüne kapanan daire olur; mercek o ışığa 14 kat yakından başlar, 0,5 sn'de geri çekilir |
| `dunya` → `yorunge` | Son 0,45 sn: Dünya `JOIN` üstünde durur (x 1240, y 560, yarıçap 36) | `JOIN` değerini içe aktarır; Dünya aynı yerde, aynı boyda, mercek 6 kat yakın |
| `yorunge` → `galaksi` | Son 0,45 sn: mercek 50 kat geri çekilir; Güneş karenin ortasında tek parlak nokta | Aynı nokta karenin ortasında; mercek 7,5 kat yakından geri çekilir. Önceki sahnenin göğü ilk 0,34 sn üstte kalıp incelir |
| `galaksi` → `sayac` | Son 0,4 sn: krem bir daire kareyi kaplar; son kareler düz krem | İlk kareler düz krem; parçalar sonra zıplayarak gelir |
| `sayac` → `sarmal` | Son 0,3 sn: kartın parçaları küçülüp kaybolur, kanepe sağdan çıkar; son kare düz krem | İlk kare düz krem; krem 0,4 sn'de bir işaretin üstüne kapanan daire olur |
| `sarmal` → `oda2` | Son 0,4 sn: mercek Dünya'ya dalar, ışığı kareyi kaplar; son kare düz, çok açık mavi (`#eaf6ff`) | Aynı renkte örtü 0,32 sn'de dağılır |
| `oda2` → `baslik` | Sert kesme | |

- **Ortak durumu tek yerde tut, içe aktar.** `dunya.js` uzayı (`space`), gezegeni (`globe`) ve çıkış durumunu (`JOIN`, `SPACE_OUT`, `POOL`) dışa verir; `yorunge.js` aynılarını kullanır. Kesme bu yüzden görünmez. `yorunge.js` de bıraktığı göğü dışa verir (`endSpace`); `galaksi.js` onu ilk karelerinde kullanır.
- **Aynı geçiş aynı biçimde.** Krem bağlantılar tek bir şekli kullanır: bir noktadan büyüyen ya da bir noktaya kapanan krem bir daire. `dunya.js`, `galaksi.js` ve `sarmal.js` içinde dairenin sarı bir kenarı var.
- **Çıkış hareketi kısa:** planın son 0,3–0,7 saniyesi. Etiketler ondan 0,14–0,18 sn önce gider.
- **Komşu sahneyi görmeden yazabilmek için** durumu sayıyla yaz: "son kare düz krem", "Dünya küçük, ortanın sağında, şu koordinatta".
- Akan geçiş referansta azınlıkta (bkz. `STIL_KITABI.md`, bölüm 2). Sert kesme için hiçbir hazırlık gerekmez.

### İşaretler mix.py'ye nasıl ulaşır

1. `story.js` her görsel olay için `CUES` dizisine bir kayıt ekler: `{ t, s, n, g, pan, d }`. Zamanı satırdan hesapla: `cue(at('L04') + 2.75, 'sayi', { pan: .2 })`.
2. `main.js` bunları `LINES` ve `SHOTS` ile birlikte sayfaya koyar.
3. `render.mjs` her çalıştığında `stories/<hikâye>/audio/cues.json` dosyasını baştan yazar: `{ DUR, cues, lines, shots }`. `--cues` ile yalnızca bunu yapıp çıkar.
4. `mix.py` dosyayı okur: `lines` ile satırları yerleştirir, `shots` ile müziğin bölümlerini kurar, `cues` içindeki her kayıt için bir ses sentezler.

| `s` | Ses | Ek alan |
|---|---|---|
| `gecis` | Akan geçiş: 0,62 sn'lik hava sesi, geçişten 0,32 sn önce başlar | |
| `kesme` | Sert kesme: kısa hava sesi ve alçak bir vuruş | |
| `etiket` | Etiket zıplaması: kısa, yukarı bükülen ses | `n` büyüdükçe incelir |
| `sayi` | Ana sayı: alçak vuruş, pop ve ince bir çınlama | |
| `tik` | Sayaç tıkı | `n` büyüdükçe incelir |
| `saat` | Duvar saati | |
| `bayrak` | Hedefe varış: iki çınlama ve vuruş | |
| `baslik` | Başlık: ağır alçak vuruş ve hava sesi | |
| `harf` | Başlığın her harfi | `n` harf sırası |
| `ucus` | Büyük bir şeyin geçişi: uzun hava sesi | `d` süre |

`g` her seste kazançtır (varsayılan 1). `pan` −1 (sol) … 1 (sağ); yalnızca `etiket`, `sayi`, `tik` ve `harf` kullanır.

- **Tanımadığı ad ses çıkarmaz, hata da vermez.** Yeni bir ses istiyorsan `mix.py` içine yeni bir dal ekle.
- **Müzik bu filme bağlı.** `mix.py` müziği kurarken şu plan adlarını arar: `oda`, `dunya`, `yorunge`, `galaksi`, `sayac`, `sarmal`, `oda2`, `baslik`; ayrıca `L06` satırını. Yeni filmde müzik bölümünü kendi planlarına göre yeniden yaz; yoksa program hata verip durur.
- **`cues.json` elle düzenlenmez;** her render üstüne yazar. Tempo, düzey ve zemin farkı için varsayılanlar `mix.py` içinde: 100 vuruş/dk, −15 LUFS, −2,5 dBTP, 11,5 dB.
- Satır dosyaları `voice/satir/<kimlik>.wav`. Örneklerde başta 0,08 sn, sonda 0,25 sn boşluk var.

## Kit API'si

Hepsi `engine/src/kit.js` içinden. Sahne dosyaları `import * as K` ile ya da adıyla alır.

**Sayı ve zamanlama**

| Ad | Ne yapar |
|---|---|
| `W`, `H`, `TAU` | 1920, 1080, 2π |
| `clamp(x, a = 0, b = 1)` | `x`'i aralığa sıkıştırır |
| `lerp(a, b, k)` | `a`'dan `b`'ye doğrusal geçiş |
| `seg(t, a, b)` | `a`'dan önce 0, `b`'den sonra 1, arada doğrusal. Her vuruşun temeli |
| `smooth(x)` | Yumuşak başlar, yumuşak biter |
| `eout(x)`, `ein(x)`, `eio(x)` | Hızlı başlayıp yavaşlar; yavaş başlayıp hızlanır; ikisi birden |
| `back(x, s = 1.7)` | Hedefi biraz aşar, sonra yerine oturur |
| `pop(t, t0, d = .34, s = 1.7)` | `t0` anında başlayan 0 → 1 zıplama |
| `wob(t, f, ph = 0)` | Saniyede `f` kez salınan sinüs, −1 … 1 |
| `hash(i, j = 0)` | İki sayıdan her zaman aynı çıkan 0 … 1 değeri |
| `rng(seed)` | Tohumlu rastgele üreteç: her render aynı film |

**Renk**

| Ad | Ne yapar |
|---|---|
| `rgb(hex)`, `hex([r, g, b])` | Renk ile sayı dizisi arasında çevirir |
| `mix(a, b, k)` | İki rengi karıştırır |
| `rgba(hex, a)` | Saydamlık ekler |
| `pal` | `{ ink, glow }`: gölgelerin ve ışıkların yaslandığı iki renk. Sahne kurar |
| `dark(c, k = .32)` | Rengi mürekkebe doğru karıştırır: gölge tonu |
| `lite(c, k = .3)` | Rengi ışığa doğru karıştırır: ışık tonu |
| `lin(g, x0, y0, x1, y1, ...duraklar)` | Doğrusal geçiş. Durak bir renk ya da `[konum, renk]` |
| `rad(g, x, y, r0, r1, ...duraklar)` | Dairesel geçiş |

**Yollar ve boyama.** `P.*` bir alt yol ekleyen fonksiyon döndürür.

| Ad | Ne yapar |
|---|---|
| `P.circle(x, y, r)` | Daire |
| `P.ellipse(x, y, rx, ry, rot = 0)` | Elips |
| `P.rrect(x, y, w, h, r)` | Yuvarlak köşeli dikdörtgen. `r` tek sayı ya da dört köşe için dizi |
| `P.pill(x0, y0, x1, y1, w)` | Hap: uçları yuvarlak kalın çizgi, dolu şekil olarak |
| `P.poly(pts, r = 0)` | Köşeleri yuvarlatılmış çokgen. `r` tek sayı ya da köşe başına dizi |
| `P.blob(pts, k = 1)` | Noktalardan geçen kapalı, yumuşak eğri |
| `P.curve(pts, k = 1)` | Noktalardan geçen açık eğri (çizgi için) |
| `P.join(...yollar)` | Birkaç yolu tek yolda toplar |
| `fill(g, p, stil)` | Yolu doldurur |
| `stroke(g, p, stil, w, cap = 'round')` | Yolu yuvarlak uçlu çizgiyle çizer |
| `clipTo(g, p, fn)` | `fn` içindeki çizimi yolun içine kırpar |
| `solid(g, p, o)` | Ev stilinde tek nesne. `o.fill` dolgu; `o.dark`, `o.lite`, `o.rim`: `[dx, dy, renk]`, bandın baktığı yön; `o.sheen`: `[x, y, r, renk, a]`; `o.gloss`: `[[x0, y0, x1, y1, w, a, renk], …]` hap parlamalar; `o.inner`: şeklin içine kırpılarak çizilen ek; `o.base`: dolgu geçişse bant renklerinin hesaplanacağı renk |

**Işık**

| Ad | Ne yapar |
|---|---|
| `glow(g, x, y, r, c, a = 1, op = 'screen')` | Hale: kaynağın çevresine taşan, kenara doğru sönen ışık |
| `beam(g, x0, y0, w0, x1, y1, w1, c, a = .5, op = 'screen')` | Koni: `(x0, y0)` noktasından `(x1, y1)` noktasına genişleyen ışık |
| `rays(g, x, y, r0, r1, n, c, a = .12, rot = 0, op = 'screen')` | Merkezin çevresinde `n` ışın dilimi |
| `backdrop(g, ...duraklar)` | Kareyi yukarıdan aşağı bir geçişle doldurur |
| `vignette(g, a = .35, c = '#05021a', r0 = .45, r1 = 1.02)` | Köşeleri karartır. Sahnenin içinde, parlak öznenin altına çizmek için |

**Sahneyi dolduran küçük şeyler**

| Ad | Ne yapar |
|---|---|
| `stars(g, seed, n, t, box, cols, size = 1)` | Göz kırpan yıldızlar |
| `motes(g, seed, n, t, box, c, a = .5, size = 3, drift = [6, -10])` | Süzülen toz: ekranda hiçbir şey donuk kalmaz |
| `sparkle(g, x, y, r, c = '#ffffff', a = 1, rot = 0)` | Dört köşeli parıltı |

**Kamera**

| Ad | Ne yapar |
|---|---|
| `new Cam(x, y, z, r)`, `cam.set(x, y, z = 1, r = 0)` | Baktığı nokta, zoom, dönüş. Her karede `set` ile kur |
| `cam.apply(g, par = 1)` | Kamera dönüşümünü uygular |
| `layer(g, cam, par, fn, blur = 0, alpha = 1)` | `fn` içindeki çizimi kameradan geçirir. `par` 1: bakılan düzlem; küçükse uzak, büyükse yakın. `blur`: netlik dışı (1080 yükseklikteki piksel) |

**Yazı**

| Ad | Ne yapar |
|---|---|
| `FONT` | `'Poppins'` |
| `trUp(s)` | Türkçe büyük harf: `i` → `İ` |
| `num(v, d = 0)` | Türkçe sayı biçimi: `107.000`, `1,5` |
| `text(g, s, x, y, o)` | Yazı. `o`: `size` 48, `weight` 700, `fill`, `align` `'center'`, `base` `'middle'`, `italic`, `ls` (harf aralığı), `alpha`. Genişliği döndürür |
| `tag(g, s, x, y, o)` | Renkli ad plakası. `o`: `size` 34, `bg` `'#ff2e88'`, `fg`, `k` (0 … 1 zıplama), `tip` `'r'` ya da `'l'` (ok ucu), `align`, `weight` 700. Genişliği döndürür |

**Son kat**

| Ad | Ne yapar |
|---|---|
| `finish(g, look, frame)` | `main.js` her karenin sonunda çağırır: `look.vig`, `look.vigColor`, `look.grain`. Sahne çağırmaz |

**Figürler** (`engine/src/figure.js`). Figür kendi biriminde çizilir: kafa 100 genişliğinde, başlangıç noktası boyun tabanı.

| Ad | Ne yapar |
|---|---|
| `SKIN` | Varsayılan palet: `skin`, `hair`, `top`, `bottom`, `shoe`, `cheek`, `eye` |
| `person(g, o)` | İnsan. `o`: `x`, `y` (boyun tabanı), `s` (ölçek), `c` (palet), `pose`, `head` |
| `pose` | `sit`, `lean`, `handL`, `handR`, `footL`, `footR` (hedef noktalar), `bendL`, `bendR` (dirseğin yönü), `hood`, `breath` 0 … 1, `holdL`, `holdR` (ele çizilen eşya) |
| `head(g, x, y, o)` | Kafa. `o`: `c`, `look` `[x, y]` −1 … 1, `blink` 0 … 1, `mouth`, `brow` −1 … 1, `hair`, `tilt`, `light` `[dx, dy]`. `person` içinde ayrıca `dx`, `dy` |
| `cat(g, o)` | Kedi. `o`: `x`, `y` (gövdenin altındaki yer), `s`, `c`, `eye`, `tail`, `look`, `ear`, `blink` |
| `ik(ax, ay, bx, by, l1, l2, bend = 1)` | İki kemikli çözüm: kök, hedef ve iki uzunluk verilince dirseğin yeri |

## Sayılarla stil

Referansın dört kancasından (ilk 60 sn). Hepsi ve filmin tamamı için olanlar `STIL_KITABI.md` içinde.

- 1920 × 1080, 60 kare/sn. Saniyelerin %93–97'sinde hareket var; karelerin %23–27'si bir öncekinin aynısı.
- Kamera zamanın %31–47'sinde sabit. İtme ortanca saniyede %7,4–12,6.
- 10 saniyede 0,17–1,33 sert kesme, 0,17–0,50 akan geçiş. İki değişim arası ortanca 5,9–11,8 sn.
- Kontur yok: koyu ince çizgi piksellerin %0,03–0,14'ü.
- Karoların %26–41'inden kenar geçiyor; gerisi sakin alan.
- En yaygın dört renk karenin %43–74'ü. Karenin %90'ı 14–38 renk kutusuna sığıyor.
- Bir karede 24 ton diliminden 3–5'i. Mor ailesi %40–64.
- Koyu mod (üç kanca): çok koyu piksel %32–36, köşe parlaklığı merkezin 0,32–0,48'i, kenarsız karoların %24–46'sı geçişli.
- Açık mod (k02 kancası): çok koyu piksel %0,4, köşe / merkez 1,24, geçişli karo %1,0.
- Ses: −14,8 ile −16,2 LUFS; zemin sesin 11–12 dB altında; zemin gücünün %79–85'i 250 Hz altında; müzik ses susunca yükselmiyor.
- Metin: kancada saniyede 2,2–2,5 İngilizce kelime, %11–24 sözsüz, en çok bir soru, 0–4 sayı.

## Zor yoldan öğrenilen kurallar

**Renk ve ton**
- **Lacivert mor sayılır.** İlk oda sahnesinde mor ailesi %93 çıktı (referans %40–64). Lab'de doygun lacivert mor ailesine girer; mavi ailesi için renkte yeşil olmalı (örnek `#0f3f7a`). Düzeltme: gökyüzü ve bitki mavi-turkuaza, halı turuncuya.
- **Koyu mod gerçekten koyu olmalı.** Piksellerin yalnızca %14'ü 0,08 parlaklığın altındaydı (referans %32–36). Düzeltme: tek, düz, koyu bir duvar rengi (`#100d47`).
- **Vinyet katmanı ve geniş hale ara ton üretir.** Karenin %90'ı için 86 renk kutusu gerekti (referans 14–38). Referansta koyu köşe kompozisyondan geliyor: düz koyu zemin, ortada parlak şey. Düzeltme: odada `vig` 0,14, haleler küçük.
- **Parlak öznenin üstüne vinyet koyma.** Sondaki vinyet Güneş'i grileştirdi. Orada `vig` 0,15'te tutuldu; karanlık, Güneş'ten önce zemine çizildi (`K.vignette(g, .32)`).
- **Sakin alan bırak.** Bütün duvara yayılan süs, içinden kenar geçen karo payını %62'ye çıkardı (referans %26–41).

**Hareket**
- **Saniyede %2'lik itme görünmez.** Karelerin %57'si bir öncekinin aynısı çıktı (referans %23–27). Referans saniyede yaklaşık %7 itiyor. Düzeltme: saniyede yaklaşık %5 itme ve yanında bir kayma (odada 5,2 saniyede 1,00 → 1,22).
- **Yakın mercekte küçük şeyler büyümesin.** Mercek 6–14 kat yakından başlayan sahnelerde noktalar diske dönüşür. Boyutu zoomdan daha yavaş büyüt (`galaksi.js`: `Math.pow(z, -.55)`; `yorunge.js`: `GROW`).
- **Kesmede baştan başlamaması gereken şeye film saatini ver** (`u.T`). İki planın paylaştığı uzay bu sayede kesmede kıpırdamaz.

**Çizim**
- **`solid` üst üste binen yolu deler.** Bantlar çift-tek kuralıyla kesilir; alt yolları örtüşen bir şeklin bantlarında delik açılır. Örtüşen parçaları ayrı `solid` olarak çiz ya da `dunya.js` içindeki `banded` gibi ayrı bir bantlama yaz.
- **Gövdeyle aynı renkteki kol gövdeye karışır.** Kolun altına koyu bir bant çiz (`figure.js`).
- **Oturan figür ayakta gibi okunabilir.** Bacağı iki şekil yap: dizden sarkan koyu baldır ve bize dönük uyluğun ışık alan ucu (`figure.js`).
- **Noktalar tek başına konfeti gibi okunur.** Galaksinin kolları, noktaların altına konan düz şeritlerle izlenebilir oldu.
- **Yan yana iki yuvarlak leke göz gibi okunur.** Güneş'in yüzeyindeki lekeler bu yüzden bilerek düzensiz.
- **Etiket parlak bir şeyin üstüne geliyorsa saklansın.** `sarmal.js` içinde "Sen" etiketi Güneş'in önünden geçerken kapanıp geri açılıyor.
- **Bir renk bütün filmde tek bir anlam taşısın.** Örnek filmde pembe "sen" demek (iğneler, "Sen", "Buradasın"); koyu yazılı sarı plaka bir hız ya da mesafe; mor "başladığın yer"; koyu mor bir kıyas.
- **Başlığın harfleri uzaktan gelmesin.** 110 pikselden uzaktan gelen harf, yerine oturmuş harflerin üstünden geçiyor (`baslik.js`: `FROM`).
- **Mavi sahneden mor sahneye tek karede geçme.** `galaksi.js` önceki sahnenin göğünü ilk 0,34 saniyede inceltiyor; yoksa zemin rengi bir karede değişiyor.
- **Yalnızca tanımlı kesimleri kullan:** 500, 600, 700, 800 ve 700 italik. `main.js` bunları ilk kareden önce yükler; yüklenmemiş bir kesimle yazılan ilk etiketler yedek yazı tipiyle çıkar.
- **Çalışan sayı titrer.** Rakamları eş genişlikte hücrelere yaz (`sayac.js`: `mono`).
- **Yazı tipinde ok işareti yok.** Oku çiz (`sayac.js`: `plate`).
- **Küçük şeye tam boyda bak.** Kontak sayfasının kareleri 640 × 360; ince hata orada görünmez.
- **Telefonda okunmayan yazı yok sayılır.** 1080p'de 30 pikselin altındaki yazı telefonda okunmadı; kıyas etiketi 26'dan 34'e, yol sayıları 22'den 30'a çıktı.
- **Eğik duran yuvarlak tabela büyüteç gibi okunur.** Durak tabelası bu yüzden köşeli.
- **Merceğe yakın bulanık şekil küçük karede leke gibi okunur.** Odanın ön planındaki yapraklar kaldırıldı.
- **Her küçük yıldız bir ayrıntıdır.** Dünya sahnesinde küçük yıldızlar 1.300'den 480'e inince içinden kenar geçen karo payı %37'den %31'e indi (referans %26–41). Derinliği yıldızlar değil, ton üstüne ton bulut şekilleri taşıyor.
- **Geniş planda çok eşya, kareyi kalabalık yapar.** Oda sahnesinde karoların %60'ından kenar geçiyor (referans %26–41); filmin aralık dışında kalan yüzey ölçülerinin asıl nedeni bu. Özneyi büyük göster, eşyayı azalt.

**Ses ve söz**
- **Anlatımı tek seferde üret, duraklardan böl.** Ton satırdan satıra değişmiyor. 0,6 sn ve üstündeki duraklardan kes: paragraf arası duraklar 0,7–0,8 sn, iki nokta üst üste durakları 0,5 sn çıktı.
- **`ffmpeg -ss` ile kesme.** Kaydın ikinci yarısındaki satırlar için hata vermeden boş dosya yazdı. `atrim` filtresiyle kes ve her dosyanın süresini kontrol et.
- **Sayının söylendiği anı kayıttan oku.** Satırın ses düzeyi eğrisine bak; tahmin etme. İlk taslaklarda etiketler 0,3–0,5 sn kayıktı.
- **Söylediğin sayıyı kaydın süresiyle sına.** "Bu cümle bittiğinde bin kilometre" cümlesini söylemek 3,9 sn sürüyor; 230 km/sn ile bu 885 km eder, 1.000 km için 4,35 sn gerekir. Sayaç cümleyle aynı anda başlayınca 1.000'e cümle bittikten yarım saniye sonra varıyordu. Şimdi cümleden 0,3 sn önce başlıyor (`sayac.js`: `LEAD`) ve bayrak cümlenin sonunda dikiliyor.
- **İlk müzik fazla bastı.** Zemin gücünün %93'ü 250 Hz'in altındaydı (referans %79–85). `mix.py` bu yüzdeyi her çalışmada yazdırır; bak.
- **Tanımadığı ses adı sessiz kalır.** `CUES` içine yeni bir ad yazdıysan `mix.py` içinde karşılığı olmalı.

**Bağlantılar**
- **Bağlantıyı iki kareyle sına:** bir sahnenin son karesi ile sonrakinin ilk karesini yan yana koy. İlk tam filmde üç bağlantıda tek karede sıçrama vardı; üçü de bu iki kareye bakınca göründü.
- **Düz renge bağlanan sahne kendini boşaltmalı.** Sayaç kartı düz kreme bağlanıyor; parçaları son 0,3 saniyede küçülüp gidiyor (`sayac.js`: `left`, `pk`). Yoksa bütün kart tek karede yok olur.
- **Filmi, sahneleri yazmamış birine kare kare incelet.** Bağımsız inceleme 14 kusur buldu; dördü "mutlaka düzelt" düzeyindeydi ve hiçbiri ölçümlerde görünmüyordu.

**Çalışma biçimi**
- **Sahneler ayrı dosyada, vuruşlar `u.say` ve `u.dur` üzerinden.** Gerçek ses geldiğinde yalnızca `story.js` değişti.
- **Sahneler paralel yazılabilir.** Üç sahne çiftini üç ayrı ajan, tek bir yazılı brifle yazdı. Brifte şunlar vardı: kit, bitmiş bir model sahne, ölçülmüş hedefler, her sahnenin nasıl başlayıp nasıl biteceği. Bağlantılar durum olarak yazıldığı için komşular birbirini görmeden uydu.
- **Sayı tutsa da görüntü tutmayabilir.** Ölçüler aralıkta olsa bile kare referanstan farklı okunabilir; bağımsız kare kare inceleme, ölçümlerin hiçbirinde görünmeyen 14 kusur buldu. Kendi kareni her zaman tam boyda gör.
