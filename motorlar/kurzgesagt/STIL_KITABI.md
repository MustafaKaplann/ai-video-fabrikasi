# Vektör stili: stil kitabı

Bu kitap, bu görünümde yeni bir sahne çizmek isteyen bir insan ya da bir model için yazıldı. Her kuralın yanında ölçülmüş sayısı var.

**Sayılar nereden geliyor**

- Referans: Kurzgesagt – In a Nutshell kanalının 17 Kasım 2026'daki en yeni dört videosu (k01–k04).
- Görüntü sayıları `analiz/gorsel.md`, ses sayıları `analiz/ses.md`, metin sayıları `analiz/script.md` içinde. Ham veri `analiz/veri/`.
- **Kanca:** görüntü ölçülerinde videonun ilk 60 saniyesi. Ses ve metin ölçülerinde anlatıcının başlığı okuduğu ana kadar olan kısım (58–118 sn).
- **Film:** videonun mağaza ve sponsor bölümleri dışında kalan tamamı.
- **Aralık:** dört videonun en küçük ve en büyük değeri. Örnek: "kanca %23,0–26,8".
- "Gözle" yazan yerler karelere bakılarak okundu, ölçülmedi.
- Örnek filmin kendi sayıları ve aralık dışında kalan ölçüleri `gorsel.md` içinde, referansın yanında.

Ölçülerin ne demek olduğu bölüm 14'te.

## 1. Kare ve hareket

| Kural | Ölçü | Kit'te |
|---|---|---|
| 1920 × 1080, saniyede 60 kare | Dört videonun dördü | `story.js`: `FPS = 60` |
| 60 kare gerçekten kullanılıyor | "İkişerli" kare (30 kare/sn izi): kanca %0,2–1,7, film %0,1–0,7 | Her kare ayrı çizilir |
| Hiçbir saniye boş geçmiyor | İçinde hareket olan saniye: kanca %93,3–96,7, film %91,8–95,9 | `wob`, `motes`, `stars`: duran sahnede bile bir şey kıpırdar |
| Ama her kare de oynamıyor | Bir öncekiyle aynı kare: kanca %23,0–26,8, film %21,6–31,0 | Hareketler arasında kısa duruşlar bırak |
| Tam donukluk kısa | En uzun donuk an: kanca 2,27–4,12 sn, film 3,38–6,22 sn | |
| Hareket küçük alanda | Kareden kareye değişen piksel, ortalama: kanca %1,85–3,49, film %2,67–2,91 | Zemin durur, nesneler oynar |

- Kit'te yeni bir şey sahneye **zıplayarak** gelir: `pop(t, t0)` 0,34 saniyede 0'dan 1'e çıkar ve hafifçe taşar.
- Bir kare yalnızca saniyenin fonksiyonudur. Aynı saniye her zaman aynı kareyi verir.

## 2. Görüntü nasıl değişir

İki yol var:

- **Sert kesme:** tek karede görüntünün yarısından fazlası değişir.
- **Akan geçiş:** en az 0,1 saniye boyunca her karede görüntünün dörtte birinden fazlası değişir. Hızlı bir mercek hareketi ya da kareyi kaplayan bir şekil.

| Ölçü | Kanca | Film |
|---|---|---|
| Sert kesme, 10 saniyede | 0,17–1,33 | 0,35–1,23 |
| Akan geçiş, 10 saniyede | 0,17–0,50 | 0,14–0,41 |
| Değişimlerin içinde sert kesme payı | %25,0–88,9 | %46,4–84,8 |
| Akan geçişin süresi, ortanca | 0,18–0,49 sn | 0,23–0,30 sn |
| İki değişim arası, ortanca | 5,88–11,78 sn | 5,20–8,67 sn |

- **Planlar uzun.** İki değişim arasında ortanca 5–12 saniye var. Görüntüyü kesme değil, planın içindeki hareket taşıyor.
- **Sert kesme çoğunlukta.** Film penceresinde dört videonun üçünde değişimlerin dörtte üçü ya da fazlası sert kesme (%75,0, %79,1, %84,8); k01'de %46,4.
- **Akan geçiş kısa:** çeyrek ile yarım saniye arası.
- **Kit'te:** akan geçiş, sahnenin son 0,3–0,7 saniyesindeki hızlı mercek hareketi ya da kareyi kaplayan şekildir. Sonraki sahne aynı durumdan başlar (bkz. `SKILL.md`, "Sahneler nasıl birleşir").
- Örnek film akan geçişi referanstan sık kullanıyor: 7 bağlantının 6'sı böyle tasarlandı. Yeni filmde sert kesmeden çekinme.

## 3. Kamera

| Ölçü | Kanca | Film |
|---|---|---|
| Sabit | %30,8–46,6 | %41,5–44,8 |
| Kayıyor | %30,1–48,0 | %35,0–43,3 |
| İçeri itiyor | %19,8–31,5 | %16,9–25,8 |
| Geri çekiyor | %13,1–34,8 | %18,2–22,3 |
| Zoom hızı, ortanca | saniyede %7,44–12,62 | saniyede %7,44–12,62 |
| Kayma hızı, ortanca | saniyede kare genişliğinin %4,42–9,38'i | %4,42–6,99'u |

Kayma ve zoom aynı anda olabilir; yüzdelerin toplamı bu yüzden 100'ü geçer.

- **Kamera zamanın yarısından fazlasında hareketli.**
- **Hareket görünür olmalı.** Ya dur ya da saniyede %5–7 it. Saniyede %2'lik itme gözle de ölçüyle de "sabit" görünür.
- **Kit'te:** `Cam` tek bir düz dünyaya bakar. `layer(g, cam, par, fn, blur)` katmanı kameradan geçirir: `par` 1'den küçükse katman uzaktadır (az kayar, az büyür), büyükse yakındadır. `blur` katmanı netlik dışına alır.
- Hızlar kaba basamaklarla ölçüldü (bölüm 14). Alan derinliği ölçülmedi.

## 4. İki mod

Kanal iki ayrı görünüm kullanıyor. Üç kanca koyu ağırlıklı (k01, k03, k04), biri açık ağırlıklı (k02).

| Ölçü (kanca) | Koyu, parlayan mod (k01, k03, k04) | Açık, düz mod (k02) |
|---|---|---|
| Zemin | Koyu zeminli kare %72,5–100 | Açık zeminli kare %75,0 |
| Parlaklık, ortanca | 0,089–0,169 | 0,741 |
| En koyu %5 | 0,023–0,048 | 0,243 |
| Çok koyu piksel (0,08 altı) | %31,8–36,4 | %0,4 |
| Köşe / merkez parlaklığı | 0,318–0,478 | 1,237 |
| Kenarsız alanlarda renk geçişi taşıyan karo | %23,5–45,6 | %1,0 |
| En yaygın 4 rengin payı | %43,1–64,4 | %73,5 |
| Karenin %90'ı için renk kutusu | 14–38 | 16 |

Filmlerin tamamında iki mod karışıyor: koyu zeminli kare %42,5–74,9, açık zeminli kare %9,6–39,0.

**Koyu, parlayan mod**
- Zemin düz ve koyu; karenin üçte biri neredeyse siyah.
- Işık şekil olarak çizilir: hale, koni, ışın. Kenarsız alanların dörtte biri ile yarısı arası bir geçiş taşır.
- Köşeler merkezin üçte biri ile yarısı kadar parlak.
- Kit'te: `backdrop` ya da düz dolgu, üstüne `glow`, `beam`, `rays`; sonda düşük bir `vig`.

**Açık, düz mod**
- Zemin açık tek renk. Dolgular dümdüz: geçiş yok, hale yok.
- Vinyet yok: köşeler merkezden koyu değil.
- Dört renk karenin dörtte üçünü kaplar.
- Kit'te: düz zemin, zeminden bir iki ton ötede şekiller, `glow` yok, `vig: 0` (örnek: `sayac.js`).

## 5. Renk

| Kural | Ölçü |
|---|---|
| Renk doygun | Lab kroma, ortanca: kanca 28,5–47,5, film 31,5–48,6. En canlı %10: 54,3–80,5 ve 63,2–78,3 |
| Mor ailesi çoğu yerde en büyük pay | Mor, lacivert, pembe: kanca %39,6–64,4, film %21,1–68,4. Kanca penceresinde dört videonun üçünde, film penceresinde yine üçünde birinci |
| Mavi ve turkuaz | Kanca %6,2–21,0, film %5,6–25,2 |
| Yeşil konuya bağlı | Kanca %0,9–39,7, film %3,4–20,8 |
| Sıcak renk kancada az | Kırmızı, turuncu, sarı: kanca %5,4–12,3. Filmde %6,1–35,3; en yükseği tarih filmi k04 |
| Aynı karede az ton | Renk çemberinin 24 diliminden 3–5'i (kanca ve film) |
| Gri ve siyah alan neredeyse yok | Renkli piksel: kanca %88,2–98,9, film %91,6–99,2 (`veri/gorsel_k0?.json`, `renkli_piksel_pct`) |

- **Gölge siyah değil.** Her gölge sahnenin mürekkep rengine yaslanır (koyu mor ya da lacivert), her ışık sahnenin ışık rengine (gözle). Kit'te `K.pal.ink` ve `K.pal.glow`; `dark(renk, k)` ve `lite(renk, k)` bu ikisine doğru karıştırır.
- **Lacivert mor sayılır.** Ölçü, doygun laciverti mor ailesine koyar. Mavi ailesinden bir renk istiyorsan içinde yeşil olmalı: `#0f3f7a` mavi, `#100d47` mor ailesinde.
- **Bir sahnede 3–5 ton:** zemin ailesi, ana nesnenin rengi, bir vurgu, bir ışık rengi. Arka plandaki şeyler zeminle aynı tondan, bir iki basamak açık ya da koyu ("ton üstüne ton").

## 6. Yüzey

| Kural | Ölçü |
|---|---|
| Kontur yok | Koyu ince çizgi: kanca piksellerin %0,03–0,14'ü, film %0,07–0,18'i |
| Açık ince çizgi de çok az | Kanca %0,03–0,20, film %0,10–0,26 |
| Karenin çoğu sakin | İçinden kenar geçen karo: kanca %26,0–41,2, film %34,1–46,6 |
| Ayrıntı ölçülü | Sert kenar, 1000 piksellik tarama çizgisinde: kanca 19,9–31,7, film 25,7–35,9 |
| Az renk, büyük alan | En yaygın tek renk: kanca %20,2–50,6. En yaygın 4 renk: kanca %43,1–73,5, film %42,7–76,6 |
| Ara ton az | Karenin %90'ı için renk kutusu: kanca 14–38, film 14–40 |
| Geçiş moda bağlı | Kenarsız alanlarda renk geçişi taşıyan karo: kanca %1,0–45,6, film %7,5–45,6 (bkz. bölüm 4) |

**Bir nesne nasıl boyanır (gözle; kit'in `solid` fonksiyonu)**

1. Tek bir düz dolgu.
2. Bir yanında, kenarı izleyen daha koyu bir bant.
3. Öbür yanında daha açık bir bant ya da hap biçiminde bir parlama.
4. İstenirse içinde yumuşak, yuvarlak bir ışık (`sheen`) ya da ikinci bir ince ışık (`rim`).

- Köşeler yuvarlak, uçlar hap (`P.rrect`, `P.pill`, `P.poly`, `P.blob`).
- Çizgi gerekiyorsa o da bir şekildir: kalın, yuvarlak uçlu. Yörünge gibi ince işaretler küçük haplardan ya da kesik çizgiden yapılır.
- **Sakin alan görünümün parçası.** Duvarın her yerine süs koyma. Karoların en az %59'undan hiç kenar geçmemeli (kanca).

## 7. Işık

- **Işık çizilir, hesaplanmaz** (gözle). Üç şekil var:

| Şekil | Ne | Kit'te |
|---|---|---|
| Hale | Kaynağın çevresine taşan ışık; merkezden kenara söner | `glow(g, x, y, r, renk, a)` |
| Koni | Kaynaktan aşağı inen ışık; lamba, far | `beam(g, x0, y0, w0, x1, y1, w1, renk, a)` |
| Işın | Merkezin çevresinde dilimler; Güneş, başlık | `rays(g, x, y, r0, r1, n, renk, a, rot)` |

- Işığın yere düştüğü yer de düz bir şekildir: zemindeki ay ışığı bir dörtgen, lambanın havuzu bir elips.
- **Köşeler:** koyu modda köşe parlaklığı merkezin 0,318–0,478'i (kanca). Filmde 0,356–0,948.
- **Koyu köşe kompozisyondan gelir:** düz koyu zemin, ortada parlak şey. Kareyi karartan bir vinyet katmanı ve geniş haleler yüzlerce ara ton üretir; renk kutusu sayısı 14–38'in çok üstüne çıkar.
- Kit'te vinyet `draw` fonksiyonunun döndürdüğü `vig` ile gelir. Örnek filmde odada 0,14, uzay sahnelerinde 0,42–0,46, açık kartta 0.
- **Parlak öznenin üstüne vinyet koyma.** Güneş sahnesinde vinyet Güneş'in altına çizilir (`K.vignette`), sondaki `vig` 0,15'te kalır.
- Hale sayısı ve boyutu ölçülmedi.

## 8. Karakterler

Kanalın kendi karakterleri (kuşlar, ördekler) kit'te yok ve olmayacak; onlar kanala ait. Kit'te bu paket için çizilmiş bir insan ve bir kedi var (`engine/src/figure.js`). Aşağıdaki kurallar karelerden gözle okundu, ölçülmedi.

| Parça | Kural | Kit'te (figür birimi: kafa 100 genişliğinde) |
|---|---|---|
| Kafa | Büyük, köşeleri yuvarlak | 100 × 104, köşe yarıçapı 44. Ayakta boy yaklaşık 4,5 kafa |
| Saç | Tek parça düz şekil, üstünde bir parlama hapı | `hair`: `'short'`, `'bob'`, `'bun'`, `'none'` |
| Göz | Koyu oval, birbirinden uzak, içinde beyaz nokta | 9,5 × 11,5; merkezden 23 sağda ve solda. `look`, `blink` |
| Kaş | Kısa, kalın, saç renginde | `brow`: −1 (çatık) … 1 (şaşkın) |
| Yanak | Yumuşak oval, yarı saydam | |
| Burun | Yok | |
| Ağız | Küçük, tek şekil | `mouth`: `'smile'`, `'flat'`, `'small'`, `'o'`, `'open'` |
| Ten | Ten rengi değil; paletten bir renk | Varsayılan `#ff8f8f`. Gölgesi mürekkep rengine yaslanır |
| Gövde | Omuzda geniş, yuvarlak köşeli yamuk | Koyu bant sağ altta, açık bant sol üstte |
| Boyun | Başın gölgesinde | Çenedeki koyu banttan bir basamak daha koyu |
| Kol ve bacak | Kontursuz, tek parça bükülen hap | İki kemikli çözüm (`ik`); dirsek köşe değil, eğri |
| El | Yuvarlak, parmaksız | En son çizilir; tuttuğu şeyin kenarını kapatır. `holdL`, `holdR`: ele bir eşya çizer |

Figürü çizerken öğrenilen üç şey (`figure.js` içindeki notlar):

- **Kolun altına koyu bir bant koy.** Yoksa gövdeyle aynı renkteki kol gövdeye karışır.
- **Oturan figürün bacağı iki şekildir:** dizden sarkan baldır (gövdenin gölgesinde, koyu) ve bize dönük uyluğun ucu (ışık alan kısa bir başlık). Başlık olmazsa figür ayakta gibi okunur.
- **Yanaklar çenenin dışına taşmaz;** kafanın içine kırpılır.

**Oyunculuk** (örnek filmde kullanılanlar):
- Nefes (`breath`), göz kırpma (`blink`), bakış (`look`), kaş, ağız, başın eğimi (`tilt`).
- Tepki iki üç şeyin birlikte değişmesidir: baş kalkar, kaşlar yükselir, ağız `'o'` olur.
- Pozu açıyla değil hedefle ver: `handL`, `handR`, `footL`, `footR` elin ve ayağın gideceği yerdir.

Kedi (`cat`): kuyruk sallar (`tail`), bakar (`look`), kulak oynatır (`ear`), göz kırpar.

Referansta karakterlerin hareketi ölçülmedi.

## 9. Etiket ve yazı

Referansın yazı tipi ve etiket boyutları ölçülmedi. Buradakiler kit'in kararları.

- **Yazı tipi:** Poppins (açık lisanslı). Yüklü kesimler: 500, 600, 700, 800 ve 700 italik. Başka kesim kullanma.
- **Etiket** (`tag`): köşeleri yuvarlak, düz renkli küçük plaka; içinde yazı. İstenirse bir ucu ok gibi sivrilir (`tip`). Zıplayarak gelir (`k`).

| Ne | Boyut (1080p) | Kalınlık |
|---|---|---|
| Ad etiketi ("Sen", "Buradasın", "Başladığın yer") | 30–34 px; uzaklaşan işarette küçülür | 700 |
| Kıyas etiketi ("Yolcu uçağı · 900 km/sa") | 30–34 px | 600–700 |
| Planın ana sayısı ("107.000 km/sa") | 64 px, üç sahnede de aynı | 800 |
| Küçük sayı etiketi (bayrak, sayaçtaki hız) | 32–36 px | 800 |
| Açıklama yazısı ("Türkiye'nin enleminde") | 36 px | 600 |
| Sayaçtaki büyük sayı | 178 px | 800 |
| Başlık | 84 px ve 150 px, iki satır | 800 |

**Bir renk, tek bir anlam.** Örnek filmde etiket rengi bütün sahnelerde aynı şeyi söyler:

| Plaka | Anlam |
|---|---|
| Pembe, beyaz yazı | Sen: "Sen", "Buradasın", iğneler |
| Sarı, koyu yazı | Bir hız ya da mesafe: 1.300 km/sa, 107.000 km/sa, 230 km/sn, 1.000 km |
| Mor, beyaz yazı | Başladığın yer |
| Koyu mor, beyaz yazı | Kıyas: yolcu uçağı, İstanbul → Ankara |

- **Sayı sözle aynı anda gelir.** Etiketin zamanı satırın başladığı andan hesaplanır.
- **Etiket erken gider:** sahneyi bitiren hızlı hareketten hemen önce.
- **Türkçe:** büyük harf için `trUp('hiç')` → `HİÇ`. Sayı için `num(107000)` → `107.000`.
- **Çalışan sayı titremesin:** rakamlar eş genişlikte hücrelere yazılır (`sayac.js` içindeki `mono`).
- **Başlık:** harfler tek tek gelir. Harfin gölgesi bulanık değil: aynı harfin başka renkte, biraz aşağıda duran düz bir kopyası.

## 10. Ses

Sayılar dört kancanın ses kanalından (`analiz/ses.md`).

| Kural | Referans (dört kanca) | `mix.py` |
|---|---|---|
| Hep aynı düzey | −14,8 ile −16,2 LUFS; ses aralığı 1,6–2,9 LU | Hedef −15 LUFS |
| Tepe sınıra dayanmıyor | −2,3 ile −3,1 dBTP | Hedef −2,5 dBTP |
| Zemin sesin altında | 11,0–12,0 dB (ağırlıksız ölçüyle 8,3–9,0 dB) | Müzik ve ortam, sözsüz yerlerde sesin 11,5 dB altına ayarlanır |
| Müzik ses susunca yükselmiyor | Fark çoğunlukla 0–2 dB, en çok 4 dB | Kısma (ducking) yok |
| Zemin alçak frekansta | Gücün %79–85'i 250 Hz altında; 4 kHz üstü %0,5'ten az; merkez 190–250 Hz | Müzik 28–2.600 Hz bandından geçirilir; her çalışmada zeminin 250 Hz altı payı ve merkezi ekrana yazılır |
| Ton minör | k01 G minör, k03 D# minör, k04 E minör; k02 kararsız | E minör |
| Tempo sabit | 93–135 vuruş/dk; iki kancada baştan nabız var, ikisinde sonradan giriyor | 100 vuruş/dk; nabız ikinci planda girer |
| Nota yoğunluğu | Nabızsız bölümde saniyede 0,7–2,3, nabızlıda 5,8–7,5 olay | Sekizlik, sonra on altılık notalar |
| Efektler küçük | Tiz olaylar sayıca çok (%43–59), enerjinin %2–6'sı | Kısa, yumuşak sesler; büyük anların altında alçak bir vuruş |
| Anlatıcı tam ortada | Ses perdesi ortanca 108–127 Hz | Ses ortaya, müzik ve efekt sağa sola yayılır |
| Başlıkta düzey sıçramıyor | Önce 0,7–1,2 sn boşluk; düzey farkı −0,2 ile +0,9 dB; iki saniye içinde alçak bir kabarma | Başlıkta nabız durur; tek sıcak akor ve alçak bir vuruş |

- **Her görsel olayın bir sesi var:** geçiş, etiket, sayı, sayaç tıkı, bayrak, başlık harfleri. Adları `SKILL.md` içinde.
- **Müzik filmle birlikte büyür:** her plan bir katman ekler. Kartta nabız susar, sayaç çalgı olur. Başlıkta nabız durur.
- Müzik ile efekt referansta ayrılamadı; çalgı türü ve yankı ölçülmedi.
- Miks ölçülerle dengelenir; son kararı kulak verir.

## 11. Anlatım

Sayılar dört videonun altyazılarından (`analiz/script.md`). Kelime sayıları İngilizce metne göre.

| Kural | Ölçü |
|---|---|
| Kanca uzun | 58–118 sn |
| İlk cümle kısa; selam, konu adı, kanal adı yok | 6–12 kelime |
| Hız sabit | Kancada saniyede 2,16–2,47 kelime, filmde 2,52–2,54. Konuşurken 2,77–2,99 |
| Sık ve kısa nefes | Sözsüz pay: kancada %11–24, filmde %14,5–15,5. En uzun boşluk 1,4–1,8 sn |
| Soru az | Kanca başına 0–1 |
| Sayı az ama erken | Kanca başına 0–4. İki filmde ilk sayı yaklaşık 10. saniyede |
| Olumsuzlama listesi | Dört kancanın dördünde: "A değil, B değil, C değil" |
| Tek bir dönüş cümlesi | "Ama" ile başlar |
| Kanca davetle biter | "Biz" diliyle; kancanın %84–88'inde başlar |
| Başlık sesli okunur | Öncesinde 1,4–1,8 sn boşluk |
| Cümleler orta boy | Filmde ortanca 13–15 kelime; arada 5 kelimenin altında kısa yumruklar |

- **Hitap konuya göre:** beden filmi "sen", anı filmi "ben", tarih filmi "biz".
- **Film başına tek bir benzetme ailesi.** Kancada kurulur, sona kadar aynı aileden kelime seçilir.
- **Mizah kuru ve kısa:** felaketi anlatan cümlenin ardından iki dört kelimelik düz bir yargı.
- **Bilinmeyen saklanmaz:** "bilmiyoruz" denir, sonra iki üç olasılık sayılır.
- **Filmin içinde "abone ol", "beğen" yok.**
- 40 saniyelik kanca reçetesi `script.md` sonunda. Türkçe kelime bütçesi (60–74 kelime) ölçüm değil, tahmin.

## 12. Filmin paleti

Örnek filmin renkleri. Sahne dosyalarının başındaki `C` nesnelerinden alındı.

| Rol | Renk | Nerede |
|---|---|---|
| Mürekkep (gölgelerin yaslandığı renk) | `#1b0f52` | Bütün sahneler |
| Işık (ışıkların yaslandığı renk) | `#fff6c9`, `#fffbc8` | Bütün sahneler |
| Koyu zemin, oda | `#100d47` duvar, `#0c0a3a` yer | Oda |
| Koyu zemin, uzay (yukarıdan aşağı geçiş) | `#070628` → `#0a1848` → `#0c2f6a` | Dünya, yörünge |
| | `#070628` → `#14105a` | Galaksi |
| | `#06102e` → `#0b3566` | Sarmal |
| Koyu zemin, başlık | `#07062a` → `#1b1568` → `#4c3ad0` | Başlık |
| Açık zemin | `#fffbc8`; tonları `#fbf2a8`, `#f6e88a`, `#f6c962`, `#e9b23e`; parlama `#fffbea` | Sayaç kartı |
| Açık zeminde yazı | `#2a1470` | Sayaç kartı |
| Morlar | `#2a1f92`, `#4c3ad0`, `#7b4dff` | Galaksi kolları, "Başladığın yer" ve kıyas etiketleri |
| Pembe | `#ff2e88` (koyu `#c2187a`, açık `#ff7fb5`) | "Sen" ve "Buradasın" etiketleri, iğneler, başlığın gölgesi |
| Kanepe | `#e8336d` (koyu `#9c1c66`, açık `#ff6a8f`) | Oda, sayaç, başlık |
| Nane yeşili | `#3fe0b5` (koyu `#2bc79c`) | Kara parçaları, kapüşonlu üst |
| Camgöbeği | `#39d7ff` | Atmosfer, telefon ışığı, Dünya'nın izi |
| Mavi | `#2b8cf0`, `#1668d0` okyanus; `#4b5bff` pantolon; `#0f3f7a`, `#15559a` bitki | Dünya, oda |
| Sıcaklar | `#ffd23f` sarı, `#ffb347` kehribar, `#ff9a3d` turuncu, `#ff6a4d` mercan | Sayı etiketleri, lamba, Güneş, galaksinin çekirdeği |
| Halı | `#c9502e`, `#e8703a` | Oda |
| Ten ve saç | `#ff8f8f`, `#2a1470` | Karakter |

- Her sahne başında mürekkep ve ışık rengini kendisi kurar (`K.pal.ink`, `K.pal.glow`).
- Koyu sahnede zeminden bir iki basamak açık morlar "ton üstüne ton" işleri için: çerçeve `#2b2496`, uzaktaki bulutlar `#0c0a44`, `#100d50`, `#120f58`.

## 13. Bir sahneyi teslim etmeden önce

**Kare**
- [ ] `FPS = 60`. Sahne yalnızca `t`'ye bağlı; aynı saniye aynı kareyi veriyor.
- [ ] 1920 × 1080 tam boy bir kareye baktın, küçük kontak sayfasına değil.

**Yüzey ve renk**
- [ ] Hiçbir şeklin konturu yok.
- [ ] Her nesnede düz dolgu, bir koyu bant, bir açık bant ya da parlama var.
- [ ] Gölgeler mürekkep rengine, ışıklar ışık rengine yaslanıyor. Siyah ve gri yok.
- [ ] Karede 3–5 ton var. Mor ailesi karenin üçte ikisini geçmiyor.
- [ ] Mavi olsun dediğin renkte yeşil var.
- [ ] Büyük, düz, sakin alanlar var. Süs her yere yayılmamış.
- [ ] En yaygın dört renk karenin en az %43'ünü kaplıyor.

**Mod**
- [ ] Koyu mod: zemin düz ve koyu, parlak şey ortada, köşeler kendiliğinden koyu. `vig` düşük.
- [ ] Açık mod: `glow` yok, geçiş yok, `vig: 0`.
- [ ] Parlak öznenin üstünde vinyet yok.

**Hareket ve kamera**
- [ ] Sahnenin hiçbir saniyesi tamamen donuk değil.
- [ ] Her şey aynı anda oynamıyor; arada duruşlar var.
- [ ] Kamera ya duruyor ya da görünür biçimde hareket ediyor (saniyede %5–7 itme ya da belirgin bir kayma).

**Yazı ve söz**
- [ ] Etiketler sözle aynı anda geliyor; zamanları `u.say` üzerinden hesaplanmış.
- [ ] Etiketler sahneyi bitiren hareketten önce gidiyor.
- [ ] Türkçe büyük harf `trUp`, sayılar `num` ile yazıldı.

**Bağlantı**
- [ ] Sahnenin ilk karesi önceki sahnenin son karesiyle, son karesi sonrakinin ilk karesiyle eşleşiyor.
- [ ] Her görsel olayın bir ses işareti var.

## 14. Ölçülerin anlamı

| Ölçü | Düz sözle |
|---|---|
| Parlaklık | 0 siyah, 1 beyaz |
| Bir öncekiyle aynı kare | Bir önceki kareden ayırt edilemeyen kare. Yüksekse görüntü sık sık duruyor demektir |
| "İkişerli" kare | İki hareketli kare arasında kalan tek bir tekrar kare. 30 kare/sn ile yapılmış animasyonun izi |
| Sert kesme | Tek karede görüntünün yarısından fazlası değişiyor, öncesi ve sonrası sakin |
| Akan geçiş | En az 0,1 saniye boyunca her karede görüntünün dörtte birinden fazlası değişiyor |
| Sabit, kayıyor, itiyor, çekiyor | Her 0,1 saniyede karenin ne kadar kaydığı ve büyüdüğü ölçülür. İkisi de çok küçükse kamera sabit sayılır |
| Zoom ve kayma hızı | Yalnızca hareketli anların ortancası. Ölçü kaba basamaklı: dört video ve örnek filmde zoom ortancası yalnızca üç değer alıyor (5,89, 7,44, 12,62). "Yaklaşık %7" diye oku |
| Koyu / açık zeminli kare | Karedeki en yaygın renk koyuysa koyu, açıksa açık zeminli |
| Köşe / merkez parlaklığı | Dört köşenin ortalama parlaklığı bölü karenin ortasının parlaklığı. 1'in altı: köşeler koyu |
| Kroma | Lab renk uzayında doygunluk. 0 gri; büyüdükçe renk canlı |
| Renk ailesi | Renkli pikseller ton açısına göre dört aileye ayrılır: sıcak, yeşil, mavi, mor. Doygun lacivert ve pembe mor ailesine girer |
| Ton sayısı | Renk çemberi 24 dilime bölünür. Karede belirgin payı olan dilimlerin sayısı |
| Karo | Kare 48 × 27 karoya bölünür. `gorsel.md` buna 20 piksellik karo diyor; ölçüm yarı boyuttaki karede yapıldığı için 1920 × 1080'de karo 40 pikseldir |
| Sert kenar | Komşu iki piksel arasında rengin birden değişmesi |
| İçinden kenar geçen karo | İçinde en az bir sert kenar olan karo. Düşükse karede sakin alan çok |
| Kenarsız karoda renk geçişi | İçinden kenar geçmeyen bir karoda renk yine de 0,02'den fazla değişiyorsa o karo düz boya değildir: bir geçiş ya da hale taşıyor |
| Koyu ince çizgi (kontur) | İki yanındaki piksellerden belirgin biçimde koyu, ince bir çizginin pikselleri |
| Renk kutusu | Her renk kanalı 16 basamağa yuvarlanır; böylece 4.096 kutu olur. Karenin %90'ını kaplamak için en kalabalık kaç kutu gerektiği sayılır. Az kutu: birkaç düz renk. Çok kutu: çok ara ton |
| En yaygın 4 rengin payı | Aynı kutulardan en kalabalık dördünün kapladığı alan |
| LUFS, LU, dBTP | Algılanan ses düzeyi, düzeyin oynama aralığı, gerçek tepe |
